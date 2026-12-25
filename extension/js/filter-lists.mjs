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
  const parsed = compile([...unique].join('\n'), {maxRules: 80000});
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
  // Favor grouped blocks within a priority tier when the shared rule budget is tight.
  const network = dnrRules.sort((a,b) => b.priority - a.priority ||
    (b.condition.requestDomains?.length || 0) - (a.condition.requestDomains?.length || 0)).slice(0, 12000);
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

// JavaScript regular expressions may use syntax or memory unsupported by browser DNR.
export async function checkRegexRules(result, dnr) {
  const rejected = new Set();
  const expressions = result.cache.dnrRules.filter(r => r.condition.regexFilter);
  for (let i=0;i<expressions.length;i+=24) {
    await Promise.all(expressions.slice(i,i+24).map(async rule=>{
      const {regexFilter:regex,isUrlFilterCaseSensitive:isCaseSensitive=false} = rule.condition;
      try {
        const check = await dnr?.isRegexSupported?.({regex,isCaseSensitive,requireCapturing:false});
        if (!check?.isSupported) rejected.add(rule);
      } catch { rejected.add(rule); }
    }));
  }
  if (rejected.size) {
    result.cache.dnrRules = result.cache.dnrRules.filter(r=>!rejected.has(r));
    result.stats.rulesCount -= rejected.size;
    result.stats.network -= rejected.size;
    result.stats.skipped += rejected.size;
    if (!result.stats.rulesCount) throw Error('This browser does not support any of the downloaded filters.');
  }
  return result;
}

// Keep all presets within storage.local quotas without requesting extra permissions.
async function pack(list) {
  const stream = new Blob([JSON.stringify(list)]).stream().pipeThrough(new CompressionStream('gzip'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let binary = '';
  for (let i=0; i<bytes.length; i+=16384) binary += String.fromCharCode(...bytes.subarray(i,i+16384));
  return {url:list.url,gzip:btoa(binary)};
}

async function unpack(entry) {
  if (!entry?.gzip) return entry; // Previous releases stored plain rule objects.
  const bytes = Uint8Array.from(atob(entry.gzip),c=>c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).json();
}

export async function unpackLists(cache, subs) {
  const entries = await Promise.all(subs.filter(s=>s.enabled!==false).map(async s=>[s.id,await unpack(cache[s.id])]));
  return Object.fromEntries(entries);
}

function listUrl(url) {
  const href = new URL(url).href;
  return href === 'https://small.oisd.nl/adblock' ? 'https://small.oisd.nl/' : href;
}

export async function downloadList(url, compile, dnr) {
  const target = new URL(listUrl(url));
  if (target.username || target.password || (target.protocol !== 'https:' &&
      !(target.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(target.hostname)))) {
    throw Error('Use an HTTPS filter list URL.');
  }
  let response;
  try {
    response = await fetch(target, {credentials:'omit', referrerPolicy:'no-referrer',
      cache:'no-store', signal:AbortSignal.timeout(20000)});
  } catch(error) {
    throw Error(target.hostname + (error.name==='TimeoutError' ? ' timed out. Try again.' : ' could not be reached. Check your connection or DNS settings.'));
  }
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
  return checkRegexRules(compileList(text, compile),dnr);
}

const maxSubscriptions = 25;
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
  async function stage(action, data, previous, oldCache, downloaded) {
    const adding = action === 'add';
    const url = adding ? listUrl(data.url) : null;
    const current = previous.find(s => adding ? listUrl(s.url) === url : s.id === data.id);
    if (!adding && !current) throw Error('Subscription not found.');
    if (adding && !current && previous.length >= maxSubscriptions) throw Error('Remove a list before adding another.');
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
      const source = listUrl(current?.url || url);
      const result = downloaded || await downloadList(source, compile,api.declarativeNetRequest);
      cache[id] = await pack({...result.cache, url: source});
      // Browser storage may return object keys in a different order.
      if (source === projectFeed.url && oldCache[id]?.url === source) {
        const hosts = list => list.dnrRules.map(rule => rule.condition.requestDomains?.join(',')).join(';');
        unchanged = hosts(await unpack(oldCache[id])) === hosts(result.cache);
      }
      subscription = {...current, id, url:source, name:String(current?.name || data.name || new URL(source).hostname).slice(0,80),
        enabled: current?.enabled !== false, lastUpdated:Date.now(), ...result.stats};
    }
    const next = action === 'remove' ? previous.filter(s => s.id !== id)
      : current ? previous.map(s => s.id === id ? subscription : s) : [...previous, subscription];
    return {subscription, unchanged, filterSubscriptions:next, subscriptionCompiledCache:cache};
  }

  async function commit(previous,oldCache,next,cache,unchanged=false) {
    for (const key of Object.keys(cache)) if (!next.some(s=>s.id===key)) delete cache[key];
    // Migrate older uncompressed lists on the next successful write.
    for (const key of Object.keys(cache)) if (!cache[key].gzip) cache[key] = await pack(cache[key]);
    // An import or reset while a download was running must win.
    const latest = (await store.get('filterSubscriptions')).filterSubscriptions || [];
    if (JSON.stringify(latest) !== JSON.stringify(previous)) throw Error('Lists changed during refresh. Retry.');
    try {
      await store.set({filterSubscriptions:next, subscriptionCompiledCache:cache});
    } catch(error) {
      if (/quota/i.test(error.message)) throw Error('Filter storage is full. Remove an unused list and retry.');
      throw error;
    }
    try { if (!unchanged) await rebuild(); }
    catch (error) {
      await store.set({filterSubscriptions:previous, subscriptionCompiledCache:oldCache});
      await rebuild();
      throw error;
    }
  }

  async function change(action,data) {
    const {filterSubscriptions:previous=[],subscriptionCompiledCache:oldCache={}} = await store.get(keys);
    const {subscription,unchanged,filterSubscriptions,subscriptionCompiledCache} = await stage(action,data,previous,oldCache);
    await commit(previous,oldCache,filterSubscriptions,subscriptionCompiledCache,unchanged);
    return {subscription,unchanged,filterSubscriptions};
  }

  // Stage independent downloads first. Apply all successful lists in a single browser transaction.
  async function runBatch(presets) {
    const {filterSubscriptions:previous=[],subscriptionCompiledCache:oldCache={}} = await store.get(keys);
    const targets = presets || previous.filter(sub=>sub.enabled!==false);
    let next=previous,cache=oldCache,updated=0,skipped=0;
    const failed=[];
    const pending = targets.filter(target=>{
      const existing = previous.find(sub=>listUrl(sub.url)===target.url);
      if (presets && existing && (existing.enabled===false || oldCache[existing.id]?.url===target.url)) {
        skipped++;
        return false;
      }
      return true;
    });
    // Limit concurrent work and preserve preset order even on slow connections.
    for (let i=0; i<pending.length;) {
      const slots = maxSubscriptions - next.length;
      const size = presets ? Math.max(1, Math.min(3, slots)) : 3;
      const group = pending.slice(i, i + size);
      i += group.length;
      const downloads = await Promise.allSettled(group.map(async target => {
        if (presets && slots <= 0 && !next.some(sub => listUrl(sub.url) === target.url)) {
          throw Error('Remove a list before adding another.');
        }
        return downloadList(target.url, compile, api.declarativeNetRequest);
      }));
      for(const [index,target] of group.entries()){
        const download=downloads[index];
        try {
          if (download.status==='rejected') throw download.reason;
          const result=await stage(presets?'add':'refresh',target,next,cache,download.value);
          next=result.filterSubscriptions;
          cache=result.subscriptionCompiledCache;
          updated++;
        } catch(error) { failed.push(target.name+' — '+error.message); }
        if (presets) api.runtime.sendMessage?.({
          type:'subscription-progress',name:target.name,position:updated+failed.length,total:pending.length
        }).catch(()=>{ /* The settings tab may have closed. */ });
      }
    }
    if(updated) await commit(previous,oldCache,next,cache);
    return {updated, skipped, failed,filterSubscriptions:next};
  }
  let subscribing,batch;
  function subscribeAll(presets) {
    subscribing ??= exclusive(async()=>{
      const report = await runBatch(presets);
      return {...report,added:report.updated};
    }).finally(()=>{subscribing=null;});
    return subscribing;
  }
  function refreshAll() {
    batch ??= exclusive(async () => {
      const {updated,failed}=await runBatch();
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
  return {refreshAll, subscribeAll, change:(action,data) => exclusive(() => change(action,data))};
}
