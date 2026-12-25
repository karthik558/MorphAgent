import { projectFeed, projectDomains } from './project-feed.mjs';
// Only declarative network rules and cosmetic selectors are accepted from remote lists.
export function compileList(text, compile) {
  if (/^\s*<(?:!|[a-z])/i.test(text)) throw Error('The server returned a web page.');
  const lines = text.split(/\r?\n/).map(line => line.trim())
    .filter(line => line && !/^[![]/.test(line) && !/^#(?:\s|$)/.test(line));
  if (/^\s*(?:\{|\[\s*[{"\]])/.test(text) || text.includes('\0')) throw Error('Expected a plain text filter list.');
  const unique = new Set(lines);
  if (!lines.some(line => /##|#@#|^(?:0\.0\.0\.0|127\.0\.0\.1)\s+\S+|^[^\s<>]*[./^|*$][^\s<>]*$/.test(line))) {
    throw Error('No recognizable filter patterns found.');
  }
  const parsed = compile([...unique].join('\n'), {maxRules: 60000});
  // Combine equivalent bare host blocks without widening resource or initiator constraints.
  const groups = new Map(), dnrRules = [];
  for (const rule of parsed.dnrRules) {
    const { urlFilter, resourceTypes, ...other } = rule.condition;
    const host = /^\|\|([a-z0-9-]+(?:\.[a-z0-9-]+)+)\^$/i.exec(urlFilter || '')?.[1];
    if (!host || rule.action.type !== 'block' || Object.keys(other).length) {
      dnrRules.push(rule);
      continue;
    }
    const key = JSON.stringify([rule.priority, resourceTypes]);
    if (!groups.has(key)) groups.set(key, {rule, hosts: new Set()});
    groups.get(key).hosts.add(host.toLowerCase());
  }
  for (const {rule, hosts} of groups.values()) {
    const domains = [...hosts];
    for (let i = 0; i < domains.length; i += 250) {
      dnrRules.push({...rule, condition: {resourceTypes: rule.condition.resourceTypes, requestDomains: domains.slice(i, i + 250)}});
    }
  }
  const cosmetic = parsed.cosmetic.slice(0, 2500);
  const cosmeticExceptions = parsed.cosmeticExceptions.slice(0, 800);
  const network = dnrRules.sort((a,b) => b.priority - a.priority).slice(0, 12000);
  const rulesCount = network.length + cosmetic.length + cosmeticExceptions.length;
  if (!rulesCount) throw Error('No supported filters found.');
  const grouped = parsed.dnrRules.length - dnrRules.length;
  return {
    cache: {dnrRules: network, cosmetic, cosmeticExceptions},
    stats: {rulesCount, grouped, duplicates: lines.length - unique.size,
      skipped: unique.size - grouped - rulesCount, network: network.length, selectors: cosmetic.length}
  };
}

export function selectRules(subs, cache, limit = 14000) {
  const lists = subs.filter(s => s && s.enabled !== false && cache[s.id]?.dnrRules &&
    (!cache[s.id].url || cache[s.id].url === s.url));
  const seen = new Set(), rules = [], sources = [];
  let duplicates = 0, overLimit = 0;
  // Round-robin within each tier so one large subscription cannot starve other lists.
  for (const important of [true, false]) {
    const queues = lists.map(s => cache[s.id].dnrRules.filter(r => (r.priority > 5) === important));
    const length = Math.max(0, ...queues.map(q => q.length));
    for (let i = 0; i < length; i++) {
      queues.forEach((queue, index) => {
        const rule = queue[i];
        if (!rule) return;
        const key = JSON.stringify([rule.priority, rule.action, rule.condition]);
        if (seen.has(key)) { duplicates++; return; }
        seen.add(key);
        if (rules.length >= limit) { overLimit++; return; }
        rules.push(rule);
        sources.push(lists[index].name);
      });
    }
  }
  return {rules, sources, duplicates, overLimit};
}

export async function downloadList(url, compile) {
  const target = new URL(url);
  if (target.username || target.password || (target.protocol !== 'https:' &&
      !(target.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(target.hostname)))) {
    throw Error('Use an HTTPS filter list URL.');
  }
  const response = await fetch(target, {credentials:'omit', referrerPolicy:'no-referrer',
    cache:'no-store', signal:AbortSignal.timeout(15000)});
  if (!response.ok || (target.protocol === 'https:' && !response.url.startsWith('https:'))) {
    throw Error('Filter download failed (HTTP ' + response.status + ').');
  }
  if (/html|json|xml/i.test(response.headers.get('content-type') || '')) throw Error('Expected a plain text filter list.');
  const decoder = new TextDecoder();
  let text = '', bytes = 0;
  const reader = response.body.getReader();
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 8000000) {
      await reader.cancel();
      throw Error('List exceeds the 8 MB download limit.');
    }
    text += decoder.decode(value, {stream:true});
  }
  text += decoder.decode();
  if (target.href === projectFeed.url) {
    const hosts = projectDomains(text);
    const result = compileList(hosts.map(host => '||' + host + '^').join('\n'), compile);
    result.stats.domainCount = hosts.length;
    return result;
  }
  return compileList(text, compile);
}

const alarm = 'refreshFilterLists';
const keys = ['filterSubscriptions','subscriptionCompiledCache'];

export function filterManager(api, rebuild, compile) {
  const store = api.storage.local;
  let queue = Promise.resolve();
  function exclusive(task) {
    const result = queue.then(task);
    queue = result.catch(() => {});
    return result;
  }
  async function change(action, data) {
    const {filterSubscriptions: previous = [], subscriptionCompiledCache: oldCache = {}} = await store.get(keys);
    const adding = action === 'add';
    const url = adding ? new URL(data.url).href : null;
    const current = previous.find(s => adding ? s.url === url : s.id === data.id);
    if (!adding && !current) throw Error('Subscription not found.');
    if (adding && !current && previous.length >= 25) throw Error('Remove a list before adding another.');
    const id = current?.id || (data.id && !(data.id in Object.prototype) && /^[a-z0-9-]+$/i.test(data.id) && !previous.some(s=>s.id===data.id)
      ? data.id : crypto.randomUUID());
    let subscription = current;
    let unchanged = false;
    const cache = {...oldCache};
    if (action === 'remove') {
      delete cache[id];
    } else if (action === 'toggle') {
      subscription = {...current, enabled: !!data.enabled};
    } else {
      const source = current?.url || url;
      const result = await downloadList(source, compile);
      cache[id] = {...result.cache, url: source};
      // Browser storage may return object keys in a different order.
      if (source === projectFeed.url && oldCache[id]?.url === source) {
        const hosts = list => list.dnrRules.map(rule => rule.condition.requestDomains?.join(',')).join(';');
        unchanged = hosts(oldCache[id]) === hosts(cache[id]);
      }
      subscription = {...current, id, url:source, name:String(current?.name || data.name || new URL(source).hostname).slice(0,80),
        enabled: current?.enabled !== false, lastUpdated:Date.now(), ...result.stats};
    }
    // An import or reset while a download was running must win.
    const latest = (await store.get('filterSubscriptions')).filterSubscriptions || [];
    if (JSON.stringify(latest) !== JSON.stringify(previous)) throw Error('Lists changed during refresh. Retry.');
    const next = action === 'remove' ? previous.filter(s => s.id !== id)
      : current ? previous.map(s => s.id === id ? subscription : s) : [...previous, subscription];
    for (const key of Object.keys(cache)) if (!next.some(s=>s.id===key)) delete cache[key];
    await store.set({filterSubscriptions:next, subscriptionCompiledCache:cache});
    try { if (!unchanged) await rebuild(); }
    catch (error) {
      await store.set({filterSubscriptions:previous, subscriptionCompiledCache:oldCache});
      await rebuild();
      throw error;
    }
    return {subscription, unchanged, filterSubscriptions:next};
  }

  let batch;
  function refreshAll() {
    batch ??= exclusive(async () => {
      const {filterSubscriptions = []} = await store.get('filterSubscriptions');
      const failed = [];
      let updated = 0;
      for (const sub of filterSubscriptions) {
        if (sub.enabled === false) continue;
        try { await change('refresh', sub); updated++; }
        catch (error) { failed.push(sub.name + ' — ' + error.message); }
      }
      const listReport = {time:Date.now(), updated, failed};
      await store.set({listReport});
      return listReport;
    }).finally(() => { batch = null; });
    return batch;
  }
  async function schedule() {
    const {listHours, listReport} = await store.get(['listHours','listReport']);
    if (![6,24,168].includes(listHours)) return api.alarms.clear(alarm);
    const period = listHours * 60;
    const existing = await api.alarms.get(alarm);
    if (!listReport?.time && existing?.periodInMinutes === period) return;
    const due = (listReport?.time || Date.now()) + period * 60000;
    await api.alarms.create(alarm, {when:Math.max(Date.now()+60000,due), periodInMinutes:period});
  }
  api.runtime.onInstalled.addListener(schedule);
  api.runtime.onStartup.addListener(schedule);
  api.alarms.onAlarm.addListener(async event => {
    if (event.name === alarm && (await store.get('listHours')).listHours) await refreshAll();
  });
  api.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes.listHours || changes.listReport)) void schedule();
  });
  return {refreshAll, change:(action,data) => exclusive(() => change(action,data))};
}
