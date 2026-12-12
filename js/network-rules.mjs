// Pure rule builder shared by the MV3 background engine and regression tests.
export function siteDomain(value) {
  const raw = String(value || '').trim().toLowerCase();
  if (raw === '*') return '*';
  let input = raw.replace(/^\*:\/\//, 'https://');
  try {
    if (input.includes('://')) input = new URL(input).hostname;
  } catch { return null; }
  input = input.replace(/^\*\./, '').replace(/\/$/, '');
  return /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(input) ? input : null;
}

export function uaHeaders(ua) {
  const headers = [{ header: 'User-Agent', operation: 'set', value: ua }];
  const chromium = ua.match(/(?:Chrome|Chromium)\/([\d]+)/);
  const edg = ua.match(/EdgA?\/([\d]+)/);
  const opr = ua.match(/OPR\/([\d]+)/);
  const platform = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : 'Linux';
  const brand = edg ? ['Microsoft Edge', edg[1]] : opr ? ['Opera', opr[1]] : chromium ? ['Google Chrome', chromium[1]] : null;
  const ver = (chromium && chromium[1]) || (edg && edg[1]) || (opr && opr[1]) || '';
  const hints = brand && ver ? {
    'Sec-CH-UA': `"Chromium";v="${ver}", "${brand[0]}";v="${brand[1]}"`,
    'Sec-CH-UA-Mobile': /Mobile/.test(ua) ? '?1' : '?0',
    'Sec-CH-UA-Platform': `"${platform}"`
  } : null;
  for (const name of ['Sec-CH-UA', 'Sec-CH-UA-Mobile', 'Sec-CH-UA-Platform']) {
    headers.push(hints ? { header: name, operation: 'set', value: hints[name] } : { header: name, operation: 'remove' });
  }
  for (const name of ['Sec-CH-UA-Arch','Sec-CH-UA-Bitness','Sec-CH-UA-Model','Sec-CH-UA-Platform-Version','Sec-CH-UA-Full-Version','Sec-CH-UA-Full-Version-List','Sec-CH-UA-WoW64','Sec-CH-UA-Form-Factors']) headers.push({header:name, operation:'remove'});
  return headers;
}

// Intersect a site rule with allowlisted subtrees without broadening website access.
function allowedDomains(domain, allowed) {
  if (!allowed) return [domain];
  return [...new Set(allowed.flatMap(item => domain === item || domain.endsWith('.'+item) ? [domain] : item.endsWith('.'+domain) ? [item] : []))];
}

export function withAcceptLanguage(ua, acceptLanguage) {
  const headers = uaHeaders(ua);
  if (typeof acceptLanguage === 'string' && /^[A-Za-z0-9*;=., -]{2,80}$/.test(acceptLanguage)) {
    headers.push({ header: 'Accept-Language', operation: 'set', value: acceptLanguage });
  }
  return headers;
}

export function buildUARules({ enabled, ua, websiteRules = [], blockList = [], whiteList = [], listMode, exclusions = [], acceptLanguage = '' }) {
  if (!enabled || !ua) return [];
  const domains = list => [...new Set(list.map(item => siteDomain(item.website)).filter(Boolean))];
  const excluded = ['proxyium.com', ...exclusions, ...(listMode === 'blacklist' ? domains(blockList) : [])];
  const allowed = listMode === 'whitelist' ? domains(whiteList) : null;
  if (allowed && !allowed.length) return [];
  const siteRules = websiteRules.map(rule => ({ ...rule, domain: siteDomain(rule.website) })).filter(rule => rule.domain);
  const wildcard = siteRules.find(rule => rule.domain === '*');
  const specificRules = siteRules.filter(rule => rule.domain !== '*');
  const baseExcluded = [...excluded];
  excluded.push(...specificRules.filter(rule => rule.uaSpoofEnabled === false).map(rule => rule.domain));
  const condition = {
    excludedRequestDomains: [...new Set(excluded)],
    // DNR excludes main_frame when resourceTypes is omitted.
    resourceTypes: ['main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest', 'ping', 'csp_report', 'media', 'websocket', 'other']
  };
  if (allowed) condition.requestDomains = allowed;
  const baseUA = wildcard && wildcard.uaSpoofEnabled !== false ? (wildcard.userAgent || ua) : ua;
  const rules = [];
  if (!wildcard || wildcard.uaSpoofEnabled !== false) {
    rules.push({ id: 1, priority: 1, action: { type: 'modifyHeaders', requestHeaders: withAcceptLanguage(baseUA, acceptLanguage) }, condition });
  }
  specificRules.forEach((rule, index) => {
    if (rule.uaSpoofEnabled === false) return;
    const requestDomains = allowedDomains(rule.domain, allowed);
    if (!requestDomains.length) return;
    rules.push({ id: 100000 + index, priority: 10000 - index,
      action: { type: 'modifyHeaders', requestHeaders: withAcceptLanguage(rule.userAgent || ua, acceptLanguage) },
      condition: { ...condition, excludedRequestDomains:[...baseExcluded, ...specificRules.slice(0,index).map(site=>site.domain)], requestDomains } });
  });
  return rules;
}

// Response CSP must arrive before parsing; a content-script meta tag is too late.
export function buildScriptRules({ enabled, websiteRules = [], blockList = [], whiteList = [], listMode, exclusions = [] }) {
  const domains = list => [...new Set(list.map(item => siteDomain(item.website)).filter(Boolean))];
  const allowed = listMode === 'whitelist' ? domains(whiteList) : null;
  if (allowed && !allowed.length) return [];
  const excluded = ['proxyium.com', ...exclusions, ...(listMode === 'blacklist' ? domains(blockList) : [])];
  const sites = websiteRules.map(rule => ({...rule, domain: siteDomain(rule.website)})).filter(rule => rule.domain && rule.domain !== '*');
  const wildcard = websiteRules.map(rule => ({...rule, domain: siteDomain(rule.website)})).find(rule => rule.domain === '*');
  const rules = [];
  const makeRule = (id, condition) => ({id, priority: 1, action: {type: 'modifyHeaders', responseHeaders: [
    {header: 'Content-Security-Policy', operation: 'append', value: "script-src 'none'; script-src-elem 'none'; script-src-attr 'none'; worker-src 'none'"}
  ]}, condition: {...condition, resourceTypes: ['main_frame', 'sub_frame']}});
  if (enabled || (wildcard && wildcard.jsBlocked)) rules.push(makeRule(200000, {
    ...(allowed ? {requestDomains: allowed} : {}),
    excludedRequestDomains: [...new Set([...excluded, ...sites.filter(rule => !rule.jsBlocked).map(rule => rule.domain)])]
  }));
  sites.forEach((rule, index) => {
    const requestDomains = allowedDomains(rule.domain, allowed);
    if (!rule.jsBlocked || !requestDomains.length) return;
    // The first matching site rule owns the page, as in content.js.
    const earlier = sites.slice(0, index).map(site => site.domain);
    rules.push(makeRule(200001 + index, {requestDomains, excludedRequestDomains: [...new Set([...excluded, ...earlier])]}));
  });
  return rules;
}

const ALLOW_TYPES = ['sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest', 'ping', 'media', 'websocket', 'other'];

// Lets a paused site load third-party requests and nested iframes that static or dynamic block lists would stop.
export function buildSiteAllowRules(domains = []) {
  return [...new Set(domains.filter(domain => typeof domain === 'string' && (domain === 'localhost' || domain.includes('.'))))]
    .slice(0, 50)
    .flatMap((domain, index) => ([
      {
        id: 300000 + index * 2,
        priority: 1000,
        action: { type: 'allowAllRequests' },
        condition: { requestDomains: [domain], resourceTypes: ['main_frame', 'sub_frame'] }
      },
      {
        id: 300000 + index * 2 + 1,
        priority: 100,
        action: { type: 'allow' },
        condition: { initiatorDomains: [domain], resourceTypes: ALLOW_TYPES }
      }
    ]));
}

// Per-site split-tunnel PAC script generator (routes either includeDomains OR everything except bypassList through proxy)
export function buildProxyPacScript({ protocol = 'socks5', host = '', port = 1080, bypassList = [], includeDomains = [], splitMode = 'all' } = {}) {
  const cleanHost = String(host || '').trim();
  const cleanPort = Number(port);
  if (!cleanHost || !Number.isInteger(cleanPort) || cleanPort < 1 || cleanPort > 65535) return '';
  const directive = protocol === 'socks4' ? `SOCKS ${cleanHost}:${cleanPort}` : protocol === 'socks5' ? `SOCKS5 ${cleanHost}:${cleanPort}` : protocol === 'https' ? `HTTPS ${cleanHost}:${cleanPort}` : `PROXY ${cleanHost}:${cleanPort}`;
  const normalize = list => (Array.isArray(list) ? list : String(list || '').split(','))
    .map(item => siteDomain(String(item || '').trim()))
    .filter(Boolean);
  const bypass = normalize(bypassList);
  const include = normalize(includeDomains);
  const matchExpr = (arrVar) => `function matchHost(h, list) {
    h = String(h || '').toLowerCase();
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      if (d === '*' || h === d || dnsDomainIs(h, '.' + d)) return true;
    }
    return false;
  }`;
  return `function FindProxyForURL(url, host) {
  var bypass = ${JSON.stringify(bypass)};
  var include = ${JSON.stringify(include)};
  var splitMode = ${JSON.stringify(splitMode)};
  ${matchExpr()}
  if (isPlainHostName(host) || shExpMatch(host, '127.*') || host === '::1') return 'DIRECT';
  if (bypass.length && matchHost(host, bypass)) return 'DIRECT';
  if (splitMode === 'include') {
    return (include.length && matchHost(host, include)) ? ${JSON.stringify(directive)} : 'DIRECT';
  }
  return ${JSON.stringify(directive)};
}`;
}

// MV3 Bounce & Tracking Parameter / Link-Shim Redirect Rules
export function buildBounceStripRules(enabled = true) {
  if (!enabled) return [];
  const commonParams = ['fbclid', 'gclid', 'dclid', 'gbraid', 'wbraid', 'mc_cid', 'mc_eid', 'yclid', 'igshid', '_hsenc', '_hsmi', 'mkt_tok', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'si'];
  return [
    {
      id: 450001,
      priority: 40,
      action: {
        type: 'redirect',
        redirect: { transform: { queryTransform: { removeParams: commonParams } } }
      },
      condition: {
        resourceTypes: ['main_frame', 'sub_frame', 'xmlhttprequest'],
        urlFilter: '*'
      }
    }
  ];
}
