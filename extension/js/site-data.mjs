export function cleanLink(input, parameters) {
  const url = new URL(input);
  if (!['http:','https:'].includes(url.protocol) || url.username || url.password) throw Error('Choose a public web link.');
  const names = new Set(parameters);
  const query = url.search.slice(1).split('&').filter(part => {
    const name = new URLSearchParams(part).keys().next().value?.toLowerCase();
    return !name?.startsWith('utm_') && !names.has(name);
  });
  url.search = query.join('&');
  return url.href;
}

export function retainedEvents(logs, days, now = Date.now()) {
  if (days === -1) return [];
  return logs.filter(event => !days || event.timestamp > now - days * 86400000).slice(0,500);
}

export async function hostCookies(api, host, storeId) {
  const cookies = await api.cookies.getAll({domain:host, storeId});
  return cookies.filter(cookie => cookie.hostOnly && cookie.domain === host && !cookie.partitionKey);
}

export async function removeCookie(api, cookie) {
  const url = (cookie.secure ? 'https://' : 'http://') + cookie.domain + cookie.path;
  const details = {url, name:cookie.name, storeId:cookie.storeId};
  const match = await api.cookies.get(details);
  if (match?.partitionKey || !match?.hostOnly || match.domain !== cookie.domain || match.path !== cookie.path) {
    throw Error('Cookie changed or shadowed by another path. Refresh the list.');
  }
  if (!await api.cookies.remove(details)) throw Error('Cookie could not be removed.');
}

// Only host-only cookies in the explicitly selected cookie store are eligible.
export function watchCookieSessions(api) {
  let queue = Promise.resolve();
  function check() {
    queue = queue.catch(() => {}).then(async () => {
      const session = api.storage.session;
      if (!session) return;
      const {cookieSessions = []} = await session.get('cookieSessions');
      if (!cookieSessions.length || !api.cookies) return;
      const tabs = await api.tabs.query({});
      const stores = await api.cookies.getAllCookieStores();
      const remaining = [];
      for (const entry of cookieSessions) {
        const ids = stores.find(store => store.id === entry.storeId)?.tabIds;
        if (!ids || !entry.host) continue;
        if (tabs.some(tab => ids.includes(tab.id) && /^https?:/.test(tab.url) && new URL(tab.url).hostname === entry.host)) {
          remaining.push(entry);
          continue;
        }
        const cookies = await hostCookies(api, entry.host, entry.storeId);
        for (const cookie of cookies.sort((a,b) => b.path.length-a.path.length)) {
          await removeCookie(api, cookie).catch(() => {});
        }
      }
      if (remaining.length !== cookieSessions.length) await session.set({cookieSessions:remaining});
    }).catch(() => { /* Permission or cookie store may have been revoked. */ });
  }
  api.tabs.onRemoved.addListener(check);
  api.tabs.onUpdated.addListener((id, changes) => { if (changes.url) check(); });
}
