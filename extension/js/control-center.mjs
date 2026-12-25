import { projectFeed } from './project-feed.mjs';
import { snapshot } from './configuration.mjs';
import { encryptSettings, decryptSettings } from './backup.mjs';
import { cleanLink, hostCookies, removeCookie } from './site-data.mjs';

const api = window.morphApi;
const $ = id => document.getElementById(id);
const local = api.storage.local;
function element(tag, text, className = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}
function action(id, status, task) {
  $(id).addEventListener('click', async () => {
    $(id).disabled = true;
    try { await task(); }
    catch (error) { $(status).textContent = error.message; }
    finally { $(id).disabled = false; }
  });
}
function save(blob, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

const dialog = $('settings-search');
function findSettings() {
  const query = $('find-query').value.toLowerCase().trim();
  const results = $('find-results');
  results.replaceChildren();
  const seen = new Set();
  for (const target of document.querySelectorAll('.settings-section :is(h2,h3,.settings-toggle-title,.filter-category-title,.btn,label[for])')) {
    const text = target.textContent.trim().replace(/\s+/g,' ');
    if (!text || seen.has(text) || target.hidden || !text.toLowerCase().includes(query)) continue;
    if (!query && target.tagName !== 'H2') continue;
    seen.add(text);
    const section = target.closest('section');
    const item = element('button',text);
    if (target.tagName !== 'H2') item.append(element('small',section.querySelector('h2').textContent));
    item.onclick = () => {
      dialog.close();
      document.querySelector('[data-target="' + section.id + '"]').click();
      target.closest('.filter-category-card.collapsed')?.querySelector('.filter-disclosure').click();
      target.closest('details')?.setAttribute('open','');
      target.scrollIntoView({block:'center'});
      if (!target.matches('button')) target.tabIndex = -1;
      target.focus({preventScroll:true});
    };
    results.append(item);
  }
  if (!seen.size) results.textContent = 'No matching settings.';
}
$('find-setting').onclick = () => {
  $('find-query').value = '';
  findSettings();
  dialog.showModal();
  $('find-query').focus();
};
$('find-close').onclick = () => dialog.close();
$('find-query').oninput = findSettings;
$('find-query').onkeydown = event => {
  if (event.key === 'Enter') $('find-results').firstElementChild?.click();
  if (event.key === 'ArrowDown') { event.preventDefault(); $('find-results').firstElementChild?.focus(); }
};
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    $('find-setting').click();
  }
});

function showProject(subscriptions = [], message = '') {
  const sub = subscriptions.find(item => item.url === projectFeed.url);
  $('project-fetch').textContent = sub ? 'Check filters' : 'Get filters';
  $('project-state').textContent = !sub ? 'Not subscribed.' :
    [message, sub.enabled === false ? 'Paused in Manage subscriptions' : '',
      sub.domainCount ? sub.domainCount + ' domains' : '',
      sub.lastUpdated ? 'Checked ' + new Date(sub.lastUpdated).toLocaleString() : 'Refresh needed'
    ].filter(Boolean).join(' · ');
}
action('project-fetch','project-state',async () => {
  $('project-state').textContent = 'Checking GitHub…';
  const result = await api.runtime.sendMessage({type:'add-filter-subscription',data:projectFeed});
  if (!result?.success) throw Error((result?.error || 'Download failed.') + ' Existing filters are unchanged.');
  showProject(result.filterSubscriptions, result.unchanged ? 'Up to date' : 'List updated');
});
function reportLists(report) {
  $('lists-result').textContent = report
    ? new Date(report.time).toLocaleString() + ' · ' + report.updated + ' updated · ' + report.failed.length + ' failed. ' +
      (report.failed.length ? 'Previous rules retained. ' + report.failed.join(' · ') : '')
    : 'Choose subscriptions under Content blocking. Automatic refresh is optional.';
}
action('lists-check','lists-result',async () => {
  $('lists-result').textContent = 'Refreshing enabled subscriptions…';
  const result = await api.runtime.sendMessage({type:'refresh-filter-lists'});
  if (!result?.success) throw Error(result?.error || 'Could not refresh lists.');
  reportLists(result);
});
api.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.filterSubscriptions) showProject(changes.filterSubscriptions.newValue);
  if (area === 'local' && changes.listReport) reportLists(changes.listReport.newValue);
});
const preferences = await local.get(['filterSubscriptions','listReport','listHours','rejectOptionalCookies','activityDays']);
showProject(preferences.filterSubscriptions);
reportLists(preferences.listReport);
$('list-hours').value = preferences.listHours || 0;
$('list-hours').onchange = () => local.set({listHours:Number($('list-hours').value)});
$('reject-cookies').checked = !!preferences.rejectOptionalCookies;
$('reject-cookies').onchange = () => local.set({rejectOptionalCookies:$('reject-cookies').checked});
$('log-days').value = preferences.activityDays || 0;
$('log-days').onchange = () => local.set({activityDays:Number($('log-days').value)});

const password = $('backup-password');
action('backup-lock','backup-status',async () => {
  const blob = await encryptSettings(await snapshot(api),password.value);
  save(blob,'morphagent-settings.morph');
  password.value = '';
  $('backup-status').textContent = 'Encrypted backup created.';
});
$('backup-unlock').onclick = () => $('backup-file').click();
$('backup-file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const data = await decryptSettings(file,password.value);
    await window.morphPreviewImport(data);
    password.value = '';
    $('backup-status').textContent = 'Backup opened for review.';
  } catch (error) { $('backup-status').textContent = error.message; }
  finally { event.target.value = ''; }
};
action('backup-report','backup-status',async () => {
  const {usedDynamic, limitDynamic, staticRules, filterHealth, subscriptions} = await api.runtime.sendMessage({type:'get-adblock-quota'});
  const data = {usedDynamic,limitDynamic,staticRules,filterHealth,lists:subscriptions.length,
    simulation:!!api.declarativeNetRequest.testMatchOutcome,sessionStorage:!!api.storage.session};
  save(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),'morphagent-diagnostics.json');
  $('backup-status').textContent = 'Diagnostic report created.';
});

const tabs = $('inspect-tabs');
function clearReport() {
  $('inspect-report').hidden = true;
  $('inspect-state').textContent = 'Choose Inspect site to refresh this report.';
  $('inspect-match').textContent = '';
  $('cookie-list').replaceChildren();
  $('cookie-search').hidden = true;
  $('cookie-status').textContent = '';
  $('cookie-search').value = '';
  $('cookie-search').oninput = null;
}
async function refreshTabs() {
  const previous = tabs.value || new URLSearchParams(location.search).get('inspect');
  const sites = (await api.tabs.query({})).filter(t => /^https?:/.test(t.url || '') && !t.incognito);
  tabs.replaceChildren(...sites.map(t => {
    const host = new URL(t.url).hostname;
    const option = new Option(host + ' · ' + t.title,t.id);
    option.dataset.host = host;
    return option;
  }));
  if (sites.some(t => String(t.id) === previous)) tabs.value = previous;
  clearReport();
  if (!sites.length) $('inspect-state').textContent = 'Open a website in a regular tab, then refresh tabs.';
}
async function selected() {
  if (!tabs.value) throw Error('Select an open website first.');
  const option = tabs.selectedOptions[0];
  const tab = await api.tabs.get(Number(option.value));
  if (option !== tabs.selectedOptions[0] || !tab.url || new URL(tab.url).hostname !== option.dataset.host) {
    clearReport();
    throw Error('The tab changed. Refresh tabs and select the site again.');
  }
  if (!/^https?:/.test(tab.url) || tab.incognito) throw Error('Refresh the website list.');
  return {id:tab.id,url:new URL(tab.url)};
}
tabs.onchange = clearReport;
action('inspect-refresh','inspect-state',refreshTabs);
document.querySelector('[data-target="section-inspector"]').addEventListener('click',refreshTabs);
if (location.hash === '#section-inspector') await refreshTabs();
function row(name, detail) {
  const node = element('div','','inspect-row');
  node.append(element('strong',name),element('span',detail));
  return node;
}
action('inspect-run','inspect-state',async () => {
  clearReport();
  const {id,url} = await selected();
  const data = await api.runtime.sendMessage({type:'get-tab-requests',tabId:id,host:url.hostname});
  const permissions = await api.scripting.executeScript({target:{tabId:id},func: async () =>
    Promise.all(['camera','microphone','geolocation','notifications'].map(async name => {
      try { return name + ' · ' + (await navigator.permissions.query({name})).state; }
      catch { return name + ' · unavailable'; }
    }))}).catch(() => []);
  if (String(id) !== tabs.value || (await selected()).url.href !== url.href) return;
  $('inspect-state').textContent = url.hostname + ' · Recent tab activity only. Browser reporting can be incomplete.';
  $('inspect-counts').replaceChildren(...[['Requests',data.totalRequests],['Blocked',data.blockedCount],['Third-party',data.thirdPartyCount]].map(([name,value]) => {
    const card = element('div','','analytics-card');
    card.append(element('h3',name),element('strong',value,'value'));
    return card;
  }));
  $('inspect-permissions').textContent = permissions[0]?.result?.join('   /   ') || 'Permissions unavailable.';
  $('inspect-hosts').replaceChildren(...data.byDomain.map(d => row(d.host,d.totalCount + ' requests · ' + d.blockedCount + ' blocked')));
  $('inspect-timeline').replaceChildren(...data.requests.map(r => row(new Date(r.time).toLocaleTimeString() + ' · ' + r.host,
    [r.type,r.status,r.ruleSource,r.ruleId].filter(Boolean).join(' · '))));
  $('inspect-report').hidden = false;
});
action('inspect-copy','inspect-state',async () => {
  const {url} = await selected();
  await navigator.clipboard.writeText(cleanLink(url.href,window.TRACKING_URL_PARAMS));
  $('inspect-state').textContent = 'Copied the link without known tracking parameters.';
});
action('inspect-fix','inspect-state',async () => {
  $('tools-url').value = (await selected()).url.hostname;
  document.querySelector('[data-target="section-tools"]').click();
  $('tools-troubleshoot').focus();
});
action('inspect-test','inspect-match',async () => {
  const {url} = await selected();
  const resource = new URL($('inspect-url').value);
  if (!/^https?:$/.test(resource.protocol)) throw Error('Enter an HTTP or HTTPS resource URL.');
  const dnr = api.declarativeNetRequest;
  if (!dnr.testMatchOutcome) throw Error('This browser does not offer rule simulation. Use Test URL rules in Privacy tools.');
  const {matchedRules} = await dnr.testMatchOutcome({url:resource.href,type:$('inspect-type').value,initiator:url.origin});
  const dynamic = matchedRules.filter(r => r.rulesetId === '_dynamic').map(r => r.ruleId);
  const rules = dynamic.length ? await dnr.getDynamicRules({ruleIds:dynamic}) : [];
  $('inspect-match').textContent = matchedRules.map(({ruleId, rulesetId}) => {
    if (rulesetId !== '_dynamic') return rulesetId + ' · rule ' + ruleId;
    const source = ruleId >= 510000 ? 'Subscription' : ruleId >= 500000 ? 'Custom filter'
      : ruleId >= 410000 && ruleId < 430000 ? 'Site rules' : 'Dynamic rule';
    const action = rules.find(rule => rule.id === ruleId)?.action.type;
    return [source, action, 'rule ' + ruleId].filter(Boolean).join(' · ');
  }).join(', ') || 'No matching rules.';
});

async function cookieTarget() {
  if (!await api.permissions.request({permissions:['cookies']})) throw Error('Cookie access was declined.');
  const {id,url} = await selected();
  const store = (await api.cookies.getAllCookieStores()).find(s => s.tabIds.includes(id));
  if (!store) throw Error('This tab’s cookie store is unavailable.');
  return {host:url.hostname,storeId:store.id};
}
action('inspect-cookies','cookie-status',async () => {
  const {host,storeId} = await cookieTarget();
  let cookies = await hostCookies(api,host,storeId);
  const search = $('cookie-search');
  search.hidden = false;
  search.oninput = () => {
    $('cookie-status').textContent = host + ' · ' + cookies.length + ' host-only cookies. Shared and partitioned cookies are excluded.';
    $('cookie-list').replaceChildren(...cookies.filter(c=>c.name.toLowerCase().includes(search.value.toLowerCase())).map(cookie => {
      const item = row(cookie.name,cookie.path + (cookie.session ? ' · Session' : ' · Persistent'));
      const remove = element('button','Delete','btn btn-small btn-danger-outline');
      remove.onclick = async () => {
        if (!confirm('Delete ' + cookie.name + ' for ' + host + '?')) return;
        try {
          await removeCookie(api,cookie);
          cookies = cookies.filter(c=>c!==cookie);
          search.oninput?.();
        } catch(error) { $('cookie-status').textContent = error.message; }
      };
      item.append(remove);
      return item;
    }));
  };
  search.oninput();
});
action('inspect-session','cookie-status',async () => {
  const entry = await cookieTarget();
  const session = api.storage.session;
  if (!session) throw Error('Temporary cleanup is unavailable on this browser.');
  const {cookieSessions = []} = await session.get('cookieSessions');
  const next = cookieSessions.filter(s => s.host !== entry.host || s.storeId !== entry.storeId);
  const arm = next.length === cookieSessions.length;
  if (arm && !confirm('Delete host-only cookies for ' + entry.host + ' when its last tab closes or navigates away? This may sign you out.')) return;
  if (arm) next.push(entry);
  await session.set({cookieSessions:next});
  $('cookie-status').textContent = entry.host + (arm ? ' · Cleanup scheduled for this session. Click again to cancel.' : ' · Cleanup canceled.');
});
