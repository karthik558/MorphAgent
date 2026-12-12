// background.js - Universal Cross-Browser Background Engine (Chrome MV3 & Firefox MV2/MV3)
import './adblock-rules.js';
import { activeExceptions, exceptionDomains } from './configuration.mjs';
import { buildUARules, buildScriptRules, buildSiteAllowRules, buildProxyPacScript, buildBounceStripRules, withAcceptLanguage, siteDomain } from './network-rules.mjs';
import { badgeFor, cosmeticRule, buildBundle, WEBGL_PRESETS, SCREEN_PRESETS } from './identity.mjs';

const api = typeof browser !== 'undefined' ? browser : (typeof chrome !== 'undefined' ? chrome : {});
const VERSION = (() => {
  try {
    return (api.runtime && typeof api.runtime.getManifest === 'function' && api.runtime.getManifest()?.version) || '5.0.2';
  } catch {
    return '5.0.2';
  }
})();

const UA_HEADER = 'User-Agent';
let cachedUA = typeof navigator !== 'undefined' ? navigator.userAgent : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
let websiteRules = [];
let siteGroups = [];
let blockList = [];
let whiteList = [];
let listMode = 'blacklist';
let jsBlockEnabled = false;
let jsBlockedSites = [];
let jsProtectEnabled = true;
let uaSpoofEnabled = true;
let activeCategory = 'desktop';

// AdBlock & Secure DNS Engine State
let adBlockEnabled = true;
let adBlockNetworkEnabled = true;
let dnsProvider = 'adguard';
let dnsCustomEndpoint = '';
let adBlockCosmeticEnabled = true;
let adBlockAntiAdblockEnabled = true;
let adBlockStats = {
  totalBlocked: 0,
  adsBlocked: 0,
  trackersBlocked: 0,
  perDomain: {},
  byCategory: { ads: 0, trackers: 0, cosmetic: 0, network: 0 }
};
let recentBlocks = [];
let acceptLanguage = '';
let enabledStaticRules = 0;
let listCounts = null;
let customBlockedDomains = [];
let adBlockWhitelist = [];
let itemFirewallRules = [];
let siteBlockerMatrix = {};
let customFilterRulesText = '';
let filterSubscriptions = [];
let subscriptionCompiledCache = {};
let scriptletProtectEnabled = true;
let jsonPruneAdEnabled = true;
let dynamicRuleMeta = new Map();
let statsFlushTimer = null;
const tabRequestLogs = new Map();
const tabHosts = new Map();

// Tracking Protection & Filters Hub State
let trackersBlockEnabled = true;
let removeTrackingParamsEnabled = true;
let hideSearchQueriesEnabled = true;
let sendDntGpcEnabled = true;
let webrtcPreventLeakEnabled = true;
let removeXClientDataEnabled = true;
let filtersState = null;
let filtersLastChecked = 'Up to date';

// WebRTC IP Leak Prevention Controller
function applyWebRTCLeakPolicy(enabled) {
  if (api.privacy && api.privacy.network && api.privacy.network.webRTCIPHandlingPolicy) {
    const policy = enabled ? 'disable_non_proxied_udp' : 'default';
    try {
      (enabled ? api.privacy.network.webRTCIPHandlingPolicy.set({ value: policy }) : api.privacy.network.webRTCIPHandlingPolicy.clear({})).then(() => {
        console.log(`[MorphAgent ${VERSION}] WebRTC IP handling policy applied: ${policy}`);
      }).catch(err => {
        console.warn(`[MorphAgent ${VERSION}] WebRTC IP handling policy error:`, err);
      });
    } catch (e) {
      console.warn(`[MorphAgent ${VERSION}] WebRTC IP handling policy exception:`, e);
    }
  }
}

// Proxy & Proxyium Anonymous Network Engine State
let proxyConfig = {
  enabled: false,
  mode: 'direct',
  protocol: 'socks5',
  host: '127.0.0.1',
  port: 9050,
  bypassList: 'localhost, 127.0.0.1, <local>',
  pacUrl: '',
  proxyiumCountry: 'pl',
  syncGeoWithProxyium: false,
  enableContextMenus: true
};

// URL normalizer helper
function normalizeTargetUrl(input) {
  let url = (input || '').trim();
  if (!url) return 'https://duckduckgo.com';
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    if (url.includes('.') && !url.includes(' ')) {
      url = 'https://' + url;
    } else {
      url = 'https://duckduckgo.com/?q=' + encodeURIComponent(url);
    }
  }
  return url;
}

// Launch Proxyium anonymous session
async function launchProxyiumUrl(rawUrl, country = 'pl', openInNewTab = true) {
  let targetUrl = rawUrl;
  if (!targetUrl || targetUrl.startsWith('chrome://') || targetUrl.startsWith('about:') || targetUrl.startsWith('moz-extension://') || targetUrl.startsWith('chrome-extension://')) {
    targetUrl = 'https://duckduckgo.com';
  }

  // Explicitly ensure tunnel activation NEVER enables touch or location spoofing
  try {
    await api.storage.local.set({
      geoSpoofEnabled: false,
      touchSpoofEnabled: false
    });
  } catch (e) { }

  const normUrl = normalizeTargetUrl(targetUrl);
  const proxyiumUrl = `https://proxyium.com/?morph_url=${encodeURIComponent(normUrl)}&morph_country=${encodeURIComponent(country || 'pl')}`;

  if (openInNewTab) {
    if (api.tabs && api.tabs.create) {
      return api.tabs.create({ url: proxyiumUrl });
    }
  } else {
    if (api.tabs && api.tabs.query) {
      const tabs = await api.tabs.query({ active: true, currentWindow: true });
      if (tabs && tabs[0] && tabs[0].id) {
        return api.tabs.update(tabs[0].id, { url: proxyiumUrl });
      } else if (api.tabs && api.tabs.create) {
        return api.tabs.create({ url: proxyiumUrl });
      }
    }
  }
}

// Browser-Level Proxy Settings Controller (Chrome / Firefox proxy API)
function applyBrowserProxy(pConfig) {
  if (!api.proxy || !api.proxy.settings) {
    console.log(`[MorphAgent ${VERSION}] Browser proxy API not available in this context`);
    return Promise.resolve({ success: false, reason: 'Proxy API unavailable' });
  }

  return (async () => {
    try {
      if (!pConfig?.enabled || pConfig.mode === 'direct') {
        await api.proxy.settings.clear({ scope: 'regular' });
        applyWebRTCLeakPolicy(webrtcPreventLeakEnabled);
        return { success: true };
      }
      // Chromium also exposes browser; getBrowserInfo is Firefox-specific.
      const firefox = typeof api.runtime.getBrowserInfo === 'function';
      let config;
      if (pConfig.mode === 'system') {
        config = firefox ? { proxyType: 'system' } : { mode: 'system' };
      } else if (['pac', 'pac_script'].includes(pConfig.mode)) {
        const url = new URL(pConfig.pacUrl);
        if (!['https:', 'http:'].includes(url.protocol)) throw new Error('PAC URL must use HTTP or HTTPS');
        config = firefox ? { proxyType: 'autoConfig', autoConfigUrl: url.href }
          : { mode: 'pac_script', pacScript: { url: url.href } };
      } else {
        const scheme = pConfig.protocol || 'socks5';
        const host = (pConfig.host || '').trim();
        const port = Number(pConfig.port);
        if (!host || /[\s/]/.test(host) || !Number.isInteger(port) || port < 1 || port > 65535)
          throw new Error('Enter a valid proxy host and port (1–65535)');
        if (!['http', 'https', 'socks4', 'socks5'].includes(scheme)) throw new Error('Unsupported proxy protocol');
        const bypass = (pConfig.bypassList || '').split(',').map(s => s.trim()).filter(Boolean);
        const include = Array.isArray(pConfig.includeDomains)
          ? pConfig.includeDomains
          : String(pConfig.includeDomains || '').split(',').map(s => s.trim()).filter(Boolean);
        if (pConfig.splitMode === 'include' && include.length) {
          const pacData = buildProxyPacScript({ protocol: scheme, host, port, bypassList: bypass, includeDomains: include, splitMode: 'include' });
          if (firefox) {
            config = { proxyType: 'autoConfig', autoConfigUrl: 'data:application/x-ns-proxy-autoconfig;charset=utf-8,' + encodeURIComponent(pacData) };
          } else {
            config = { mode: 'pac_script', pacScript: { data: pacData } };
          }
        } else if (firefox) {
          config = { proxyType: 'manual', passthrough: bypass.join(', ') };
          if (scheme.startsWith('socks')) Object.assign(config, {
            socks: `${host}:${port}`, socksVersion: scheme === 'socks4' ? 4 : 5, proxyDNS: true
          });
          else Object.assign(config, { http: `${scheme}://${host}:${port}`, httpProxyAll: true });
        } else config = { mode: 'fixed_servers', rules: { singleProxy: { scheme, host, port }, bypassList: bypass } };
      }
      await api.proxy.settings.set({ value: config, scope: 'regular' });
      applyWebRTCLeakPolicy(true);
      return { success: true, config };
    } catch (error) { return { success: false, error: error.message }; }
  })();
}

console.log('[MorphAgent] Background engine starting');

// Helper: Extract Client Hints headers from UA string (returns null for Safari/Firefox/iOS)
function getClientHintsHeaders(ua) {
  if (!ua || /Firefox\/|FxiOS\/|iPhone|iPad|iPod/i.test(ua)) return null;
  if (/Safari\//.test(ua) && !/(Chrome|Chromium|Edg|EdgA|OPR)\//.test(ua)) return null;
  const isMobile = /Android|Mobile/i.test(ua);
  let platform = 'Windows';
  let brandName = 'Google Chrome';
  let majorVersion = '145';

  if (ua.includes('Windows')) platform = 'Windows';
  else if (ua.includes('Macintosh') || ua.includes('Mac OS X')) platform = 'macOS';
  else if (ua.includes('Android')) platform = 'Android';
  else if (ua.includes('CrOS')) platform = 'Chrome OS';
  else if (ua.includes('Linux')) platform = 'Linux';

  const chromeMatch = ua.match(/Chrome\/([0-9.]+)/);
  const edgeMatch = ua.match(/(?:Edg|EdgA)\/([0-9.]+)/);
  const operaMatch = ua.match(/OPR\/([0-9.]+)/);

  if (edgeMatch) {
    brandName = 'Microsoft Edge';
    majorVersion = edgeMatch[1].split('.')[0];
  } else if (operaMatch) {
    brandName = 'Opera';
    majorVersion = operaMatch[1].split('.')[0];
  } else if (chromeMatch) {
    brandName = 'Google Chrome';
    majorVersion = chromeMatch[1].split('.')[0];
  } else {
    return null;
  }

  const secChUa = `"Not(A:Brand";v="99", "${brandName}";v="${majorVersion}", "Chromium";v="${majorVersion}"`;
  const secChUaMobile = isMobile ? '?1' : '?0';
  const secChUaPlatform = `"${platform}"`;

  return { secChUa, secChUaMobile, secChUaPlatform };
}

// Update Extension Toolbar Badge
function updateBadge(ua, category) {
  try {
    const actionAPI = api.action || api.browserAction;
    if (!actionAPI || !actionAPI.setBadgeText) return;
    const text = uaSpoofEnabled ? String(badgeFor(ua, category) || '').slice(0, 4) : '';
    actionAPI.setBadgeText({ text });
    if (text && actionAPI.setBadgeBackgroundColor) actionAPI.setBadgeBackgroundColor({ color: '#E11D2E' });
    void paintActiveBadge(text);
  } catch (e) {
    // Action API optional
  }
}

async function paintActiveBadge(text) {
  const actionAPI = api.action || api.browserAction;
  if (!actionAPI || !actionAPI.setBadgeText || !api.tabs) return;
  try {
    const { adBlockWhitelist = [] } = await api.storage.local.get('adBlockWhitelist');
    const tabs = await api.tabs.query({ active: true });
    for (const tab of tabs) {
      let paused = false;
      try {
        const host = new URL(tab.url).hostname;
        paused = adBlockWhitelist.some(domain => host === domain || host.endsWith('.' + domain));
      } catch { /* System pages have no site shield. */ }
      actionAPI.setBadgeText({ text: paused ? 'Off' : text, tabId: tab.id });
    }
  } catch { /* Badge text is optional. */ }
}

async function loadListCounts() {
  if (listCounts) return listCounts;
  try {
    listCounts = await fetch(api.runtime.getURL('rules/counts.json')).then(response => response.json());
  } catch {
    listCounts = { ads: 0, trackers: 0, miners: 0, total: 0 };
  }
  return listCounts;
}

async function syncStaticRulesets() {
  if (!api.declarativeNetRequest || !api.declarativeNetRequest.updateEnabledRulesets) return enabledStaticRules;
  const counts = await loadListCounts();
  const engine = globalThis.MorphAgentAdBlock;
  const categoryOn = id => !engine || engine.filterEnabled(filtersState, id);
  const network = adBlockEnabled && adBlockNetworkEnabled;
  const selected = {
    'morph-ads': network && (categoryOn('ads') || categoryOn('malware') || categoryOn('anti-paywall')),
    'morph-trackers': network && trackersBlockEnabled !== false && (categoryOn('trackers') || categoryOn('cname-trackers')),
    'morph-miners': network && categoryOn('miners')
  };
  const enableRulesetIds = [];
  const disableRulesetIds = [];
  let total = 0;
  for (const [id, on] of Object.entries(selected)) {
    (on ? enableRulesetIds : disableRulesetIds).push(id);
    if (on) total += counts[id.slice(6)] || 0;
  }
  try {
    await api.declarativeNetRequest.updateEnabledRulesets({ enableRulesetIds, disableRulesetIds });
    enabledStaticRules = total;
  } catch (error) {
    console.warn('[MorphAgent] Static block lists:', error);
  }
  return enabledStaticRules;
}

function recordTabRequest(tabId, entry) {
  if (typeof tabId !== 'number' || tabId < 0) return;
  let log = tabRequestLogs.get(tabId);
  if (!log) {
    log = [];
    tabRequestLogs.set(tabId, log);
  }
  log.push(entry);
  if (log.length > 260) log.splice(0, log.length - 260);
}

function markTabRequestBlocked(tabId, requestId, url, ruleSource, ruleId) {
  if (typeof tabId !== 'number' || tabId < 0) return;
  const log = tabRequestLogs.get(tabId);
  if (log) {
    for (let i = log.length - 1; i >= 0; i--) {
      const item = log[i];
      if ((requestId && item.requestId === requestId) || (!requestId && item.url === url)) {
        item.status = 'blocked';
        item.ruleSource = ruleSource || item.ruleSource || 'dnr';
        if (ruleId !== undefined) item.ruleId = ruleId;
        return;
      }
    }
  }
  if (url) {
    let host = '';
    try { host = new URL(url).hostname.toLowerCase(); } catch {}
    recordTabRequest(tabId, {
      requestId: requestId || '',
      url,
      host: host || 'unknown',
      initiatorHost: tabHosts.get(tabId) || '',
      type: 'other',
      thirdParty: !!host && !!tabHosts.get(tabId) && host !== tabHosts.get(tabId) && !host.endsWith('.' + tabHosts.get(tabId)),
      time: Date.now(),
      status: 'blocked',
      ruleSource: ruleSource || 'dnr',
      ruleId
    });
  }
}

// Passive MV3 Request Logger (non-blocking) for per-item visibility & firewall controls
if (api.webRequest && api.webRequest.onBeforeRequest) {
  try {
    api.webRequest.onBeforeRequest.addListener(
      (details) => {
        try {
          if (!details || typeof details.tabId !== 'number' || details.tabId < 0) return;
          if (!/^https?:/i.test(details.url || '')) return;
          const url = details.url;
          let host = '';
          try { host = new URL(url).hostname.toLowerCase(); } catch {}
          if (details.type === 'main_frame' && details.frameId === 0 && host) {
            tabHosts.set(details.tabId, host);
            tabRequestLogs.set(details.tabId, []);
          }
          let initHost = tabHosts.get(details.tabId) || '';
          if (!initHost && (details.initiator || details.originUrl || details.documentUrl)) {
            try { initHost = new URL(details.initiator || details.originUrl || details.documentUrl).hostname.toLowerCase(); } catch {}
          }
          const isSameSite = initHost && host && (host === initHost || host.endsWith('.' + initHost) || initHost.endsWith('.' + host));
          recordTabRequest(details.tabId, {
            requestId: details.requestId || '',
            url,
            host: host || 'unknown',
            initiatorHost: initHost,
            type: details.type || 'other',
            thirdParty: !!(initHost && host && !isSameSite),
            time: details.timeStamp || Date.now(),
            status: 'allowed',
            ruleSource: ''
          });
        } catch {}
      },
      { urls: ['<all_urls>'] }
    );
  } catch {}
}

if (api.webRequest && api.webRequest.onErrorOccurred) {
  try {
    api.webRequest.onErrorOccurred.addListener(
      (details) => {
        if (!details || details.tabId < 0) return;
        if (String(details.error || '').includes('ERR_BLOCKED_BY_CLIENT') || String(details.error || '').includes('NS_ERROR_ABORT')) {
          const log = tabRequestLogs.get(details.tabId);
          const alreadyMarked = log && log.some(r => r.requestId === details.requestId && r.status === 'blocked');
          if (!alreadyMarked) {
            markTabRequestBlocked(details.tabId, details.requestId, details.url, 'network');
          }
        }
      },
      { urls: ['<all_urls>'] }
    );
  } catch {}
}

if (api.tabs && api.tabs.onRemoved) {
  api.tabs.onRemoved.addListener(tabId => {
    tabRequestLogs.delete(tabId);
    tabHosts.delete(tabId);
    cleanupRemovedTabPersona(tabId).catch(() => {});
  });
}

async function syncTabPersonaSessionRule(tabId, persona) {
  if (!api.declarativeNetRequest || !api.declarativeNetRequest.updateSessionRules) return;
  const ruleId = 700000 + (Math.abs(Number(tabId)) % 90000);
  const removeRuleIds = [ruleId];
  const addRules = [];
  if (persona && persona.ua) {
    addRules.push({
      id: ruleId,
      priority: 50000,
      action: { type: 'modifyHeaders', requestHeaders: withAcceptLanguage(persona.ua, persona.acceptLanguage || '') },
      condition: {
        tabIds: [Number(tabId)],
        resourceTypes: ['main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest', 'ping', 'csp_report', 'media', 'websocket', 'other']
      }
    });
  }
  await api.declarativeNetRequest.updateSessionRules({ removeRuleIds, addRules });
}

async function cleanupRemovedTabPersona(tabId) {
  try {
    const { tabPersonas = {} } = await api.storage.local.get('tabPersonas');
    const key = String(tabId);
    const persona = tabPersonas[key];
    if (persona) {
      delete tabPersonas[key];
      await api.storage.local.set({ tabPersonas });
    }
    await syncTabPersonaSessionRule(tabId, null);
  } catch {}
}

function ruleDomainFromCondition(rule) {
  if (!rule || !rule.condition) return 'Network rule';
  if (Array.isArray(rule.condition.requestDomains) && rule.condition.requestDomains[0]) {
    return rule.condition.requestDomains[0];
  }
  const uf = String(rule.condition.urlFilter || '');
  const stripped = uf.replace(/^\|\|/, '').replace(/[\^/*?].*$/, '').trim();
  return stripped || 'Network rule';
}

function scheduleStatsFlush() {
  if (statsFlushTimer) return;
  statsFlushTimer = setTimeout(() => {
    statsFlushTimer = null;
    api.storage.local.set({ adBlockStats, recentBlocks }).catch(() => {});
  }, 600);
}

function recordAdBlockHit(domain, count = 1, isTracker = false, category = null) {
  const cleanDomain = String(domain || 'unknown').slice(0, 120);
  const safeCount = Math.max(1, Number(count) || 1);
  const resolvedCat = category || (isTracker ? 'trackers' : 'cosmetic');
  adBlockStats.totalBlocked += safeCount;
  if (isTracker) {
    adBlockStats.trackersBlocked += safeCount;
  } else {
    adBlockStats.adsBlocked += safeCount;
  }
  adBlockStats.perDomain[cleanDomain] = (adBlockStats.perDomain[cleanDomain] || 0) + safeCount;
  adBlockStats.byCategory = adBlockStats.byCategory || { ads: 0, trackers: 0, cosmetic: 0, network: 0 };
  adBlockStats.byCategory[resolvedCat] = (adBlockStats.byCategory[resolvedCat] || 0) + safeCount;
  if (resolvedCat === 'network') {
    const sub = isTracker ? 'trackers' : 'ads';
    adBlockStats.byCategory[sub] = (adBlockStats.byCategory[sub] || 0) + safeCount;
  }
  recentBlocks.unshift({ domain: cleanDomain, category: resolvedCat, count: safeCount, time: Date.now() });
  if (recentBlocks.length > 40) recentBlocks.length = 40;
}

if (api.declarativeNetRequest && api.declarativeNetRequest.onRuleMatchedDebug) {
  try {
    api.declarativeNetRequest.onRuleMatchedDebug.addListener((info) => {
      try {
        const rule = info && info.rule;
        if (!rule) return;
        const rulesetId = rule.rulesetId;
        const meta = dynamicRuleMeta.get(rule.ruleId);
        const isStaticBlock = rulesetId === 'morph-ads' || rulesetId === 'morph-trackers' || rulesetId === 'morph-miners';
        if (!isStaticBlock && !(meta && meta.isBlock)) return;

        let reqHost = '';
        try { reqHost = info.request && info.request.url ? new URL(info.request.url).hostname : ''; } catch {}
        const domain = reqHost || (meta && meta.domain) || (rulesetId ? rulesetId.replace('morph-', '') + ' filter' : 'Network rule');
        const isTracker = rulesetId === 'morph-trackers' || (meta && meta.category === 'trackers');
        const ruleLabel = (meta && meta.label) || (rulesetId ? rulesetId.replace('morph-', 'Static ') : 'Network');
        if (info.request && typeof info.request.tabId === 'number' && info.request.tabId >= 0) {
          markTabRequestBlocked(info.request.tabId, info.request.requestId, info.request.url, ruleLabel, rule.ruleId);
        }
        recordAdBlockHit(domain, 1, isTracker, 'network');
        scheduleStatsFlush();
      } catch {}
    });
  } catch {}
}

// Update Chrome Manifest V3 DeclarativeNetRequest Dynamic Rules
let ruleUpdateQueue = Promise.resolve();
function updateDeclarativeNetRequestRules(targetUA) {
  const update = ruleUpdateQueue.then(() => synchronizeRules(targetUA));
  ruleUpdateQueue = update.catch(() => {});
  return update;
}
async function synchronizeRules(targetUA) {
  if (!api.declarativeNetRequest || !api.declarativeNetRequest.updateDynamicRules) return 0;

  try {
    const existingRules = await api.declarativeNetRequest.getDynamicRules();
    const removeRuleIds = existingRules.map(r => r.id);
    const addRules = [];
    const nextMeta = new Map();

    const {
      temporaryExceptions = [],
      adBlockWhitelist: storedWhitelist = [],
      customBlockedDomains: storedCustomBlocked = [],
      itemFirewallRules: storedFirewallRules = [],
      siteBlockerMatrix: storedSiteMatrix = {},
      customFilterRulesText: storedCustomText = '',
      filterSubscriptions: storedSubs = [],
      subscriptionCompiledCache: storedSubCache = {}
    } = await api.storage.local.get([
      'temporaryExceptions', 'adBlockWhitelist', 'customBlockedDomains',
      'itemFirewallRules', 'siteBlockerMatrix', 'customFilterRulesText',
      'filterSubscriptions', 'subscriptionCompiledCache'
    ]);

    adBlockWhitelist = Array.isArray(storedWhitelist) ? storedWhitelist : [];
    customBlockedDomains = Array.isArray(storedCustomBlocked) ? storedCustomBlocked : [];
    itemFirewallRules = Array.isArray(storedFirewallRules) ? storedFirewallRules : [];
    siteBlockerMatrix = (storedSiteMatrix && typeof storedSiteMatrix === 'object') ? storedSiteMatrix : {};
    customFilterRulesText = typeof storedCustomText === 'string' ? storedCustomText : '';
    filterSubscriptions = Array.isArray(storedSubs) ? storedSubs : [];
    subscriptionCompiledCache = (storedSubCache && typeof storedSubCache === 'object') ? storedSubCache : {};

    const subscriptionDnrRules = [];
    for (const sub of filterSubscriptions) {
      if (!sub || sub.enabled === false) continue;
      const compiled = subscriptionCompiledCache[sub.id];
      if (compiled && Array.isArray(compiled.dnrRules)) {
        for (const r of compiled.dnrRules) {
          subscriptionDnrRules.push(r);
          if (subscriptionDnrRules.length >= 14000) break;
        }
      }
      if (subscriptionDnrRules.length >= 14000) break;
    }

    const excludedFor = scope => exceptionDomains(temporaryExceptions, scope);
    addRules.push(...buildUARules({
      enabled: uaSpoofEnabled, ua: targetUA,
      websiteRules, blockList, whiteList, listMode, exclusions: excludedFor('fingerprint'),
      acceptLanguage
    }));

    addRules.push(...buildScriptRules({ enabled: jsBlockEnabled, websiteRules, blockList, whiteList, listMode, exclusions: excludedFor('scripts') }));

    const filterExclusions = [...new Set(adBlockWhitelist.map(siteDomain).filter(Boolean).concat(excludedFor('filters')))];

    // 2. Hyper-Blocker DNR Engine: Bundled + Custom Domains + Site Matrix + Item Firewall + Custom Filters + Remote Subscriptions
    {
      const adBlockEngine = (typeof globalThis !== 'undefined' && globalThis.MorphAgentAdBlock)
        ? globalThis.MorphAgentAdBlock
        : null;
      if (adBlockEngine && typeof adBlockEngine.generateDNRAdBlockRules === 'function') {
        const adRules = adBlockEngine.generateDNRAdBlockRules(1000, {
          adBlockEnabled,
          adBlockNetworkEnabled,
          filtersState,
          trackersBlockEnabled,
          removeTrackingParamsEnabled,
          hideSearchQueriesEnabled,
          sendDntGpcEnabled,
          removeXClientDataEnabled,
          customBlockedDomains,
          itemFirewallRules,
          siteBlockerMatrix,
          customFilterRulesText,
          subscriptionDnrRules
        });
        for (const rule of adRules) {
          if (!adBlockEnabled && rule.action.type === 'block') continue;
          if (filterExclusions.length && rule.action.type !== 'allow') {
            const prevInit = Array.isArray(rule.condition.excludedInitiatorDomains) ? rule.condition.excludedInitiatorDomains : [];
            const prevReq = Array.isArray(rule.condition.excludedRequestDomains) ? rule.condition.excludedRequestDomains : [];
            rule.condition.excludedInitiatorDomains = [...new Set(prevInit.concat(filterExclusions))];
            rule.condition.excludedRequestDomains = [...new Set(prevReq.concat(filterExclusions))];
          }
          addRules.push(rule);
          let label = 'Bundled Filter';
          let category = 'ads';
          if (rule.id >= 510000) { label = 'Subscription List'; category = 'subscription'; }
          else if (rule.id >= 500000) { label = 'Custom Syntax Rule'; category = 'custom'; }
          else if (rule.id >= 420000) { label = 'Per-Item Firewall'; category = 'firewall'; }
          else if (rule.id >= 410000) { label = 'Site Resource Matrix'; category = 'matrix'; }
          else if (rule.id >= 400000) { label = 'Custom Domain'; category = 'custom'; }
          else if (rule.id >= 2000) { label = 'Tracker Rule'; category = 'trackers'; }
          nextMeta.set(rule.id, {
            domain: ruleDomainFromCondition(rule),
            category,
            label,
            isBlock: rule.action.type === 'block'
          });
        }
      }
    }

    addRules.push(...buildSiteAllowRules(filterExclusions));

    if (adBlockEnabled && removeTrackingParamsEnabled) {
      for (const bounceRule of buildBounceStripRules(true)) {
        bounceRule.condition.excludedRequestDomains = [...new Set(['localhost', '127.0.0.1', ...filterExclusions])];
        bounceRule.condition.excludedInitiatorDomains = [...new Set(['localhost', '127.0.0.1', ...filterExclusions])];
        addRules.push(bounceRule);
      }
    }

    await api.declarativeNetRequest.updateDynamicRules({
      removeRuleIds,
      addRules
    });
    dynamicRuleMeta = nextMeta;
    const staticCount = await syncStaticRulesets();
    console.log(`[MorphAgent ${VERSION}] DNR rules synchronized: ${addRules.length} dynamic + ${staticCount} static (UA: ${uaSpoofEnabled ? 'Active' : 'Off'}, AdBlock: ${adBlockEnabled ? 'Active' : 'Off'}).`);
    return addRules.length + staticCount;
  } catch (e) {
    console.warn(`[MorphAgent ${VERSION}] DNR update failed:`, e);
    throw e;
  }
}

// Serialize local event writes so concurrent frames cannot discard each other's records.
let threatLogQueue = Promise.resolve();
// Threat Analytics Storage Receiver
api.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'log-threat' && message.data && sender.tab && typeof message.data.type === 'string') {
    const safeText = value => typeof value === 'string' ? value.slice(0, 1000) : '';
    const threat = {
      id: Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      timestamp: Date.now(),
      type: safeText(message.data.type),
      domain: (() => {try {return new URL(sender.url || sender.tab.url).hostname;} catch {return '';}})(),
      actionTaken: 'Page API activity reported',
      details: safeText(message.data.details),
      tabId: sender.tab ? sender.tab.id : null
    };

    threatLogQueue = threatLogQueue.catch(() => {}).then(() => api.storage.local.get(['threatLogs'])).then(result => {
      let logs = result.threatLogs || [];
      logs.unshift(threat);
      if (logs.length > 500) logs = logs.slice(0, 500); // Cap at 500 entries
      return api.storage.local.set({ threatLogs: logs });
    });
  }
});

// Load settings from storage
async function loadSettings() {
  try {
    const syncData = await api.storage.sync.get(['websiteRules', 'blockList', 'whiteList', 'listMode', 'siteGroups']);
    const localData = await api.storage.local.get([
      'selectedUA', 'jsBlockEnabled', 'jsProtectEnabled', 'uaSpoofEnabled', 'activeCategory',
      'adBlockEnabled', 'adBlockNetworkEnabled', 'dnsProvider', 'dnsCustomEndpoint', 'adBlockCosmeticEnabled', 'adBlockAntiAdblockEnabled', 'adBlockStats',
      'adBlockWhitelist', 'customBlockedDomains',
      'itemFirewallRules', 'siteBlockerMatrix', 'customFilterRulesText', 'filterSubscriptions', 'subscriptionCompiledCache', 'scriptletProtectEnabled', 'jsonPruneAdEnabled',
      'trackersBlockEnabled', 'removeTrackingParamsEnabled', 'hideSearchQueriesEnabled', 'sendDntGpcEnabled', 'webrtcPreventLeakEnabled', 'removeXClientDataEnabled', 'filtersState', 'filtersLastChecked',
      'proxyConfig', 'ghostModeEnabled', 'ghostInterval', 'identityBundle', 'recentBlocks',
      'hardwareHarmonizeEnabled', 'customHardwareCores', 'customDeviceMemory', 'customWebglPreset', 'customScreenPreset', 'customArch',
      'webAuthnSpoofEnabled', 'webAuthnMode', 'safetyNetSpoofEnabled', 'peripheralsShieldEnabled',
      'timingShieldEnabled', 'mediaQuerySpoofEnabled', 'canvasProtectEnabled', 'webglProtectEnabled',
      'audioProtectEnabled', 'clientRectsProtectEnabled', 'fontProtectEnabled', 'batteryProtectEnabled',
      'mediaDrmProtectEnabled', 'clipboardProtectEnabled'
    ]);
    websiteRules = (syncData.websiteRules || []).filter(r => r && r.website && !r.website.includes('proxyium.com'));
    if (syncData.websiteRules && syncData.websiteRules.length !== websiteRules.length) {
      api.storage.sync.set({ websiteRules });
    }
    siteGroups = Array.isArray(syncData.siteGroups) ? syncData.siteGroups : [];
    blockList = syncData.blockList || [];
    whiteList = syncData.whiteList || [];
    listMode = syncData.listMode || 'blacklist';
    jsBlockEnabled = !!localData.jsBlockEnabled;
    jsProtectEnabled = localData.jsProtectEnabled !== undefined ? !!localData.jsProtectEnabled : true;
    uaSpoofEnabled = localData.uaSpoofEnabled !== undefined ? !!localData.uaSpoofEnabled : true;
    activeCategory = localData.activeCategory || 'desktop';

    adBlockNetworkEnabled = localData.adBlockNetworkEnabled !== false;
    if (localData.adBlockEnabled !== undefined) adBlockEnabled = !!localData.adBlockEnabled;
    if (localData.dnsProvider !== undefined) dnsProvider = localData.dnsProvider;
    if (localData.dnsCustomEndpoint !== undefined) dnsCustomEndpoint = localData.dnsCustomEndpoint;
    if (localData.adBlockCosmeticEnabled !== undefined) adBlockCosmeticEnabled = !!localData.adBlockCosmeticEnabled;
    if (localData.adBlockAntiAdblockEnabled !== undefined) adBlockAntiAdblockEnabled = !!localData.adBlockAntiAdblockEnabled;
    if (localData.adBlockStats) adBlockStats = { byCategory: { ads: 0, trackers: 0, cosmetic: 0, network: 0 }, ...localData.adBlockStats };
    if (!adBlockStats.byCategory) adBlockStats.byCategory = { ads: 0, trackers: 0, cosmetic: 0, network: 0 };
    adBlockWhitelist = Array.isArray(localData.adBlockWhitelist) ? localData.adBlockWhitelist : [];
    customBlockedDomains = Array.isArray(localData.customBlockedDomains) ? localData.customBlockedDomains : [];
    itemFirewallRules = Array.isArray(localData.itemFirewallRules) ? localData.itemFirewallRules : [];
    siteBlockerMatrix = (localData.siteBlockerMatrix && typeof localData.siteBlockerMatrix === 'object') ? localData.siteBlockerMatrix : {};
    customFilterRulesText = typeof localData.customFilterRulesText === 'string' ? localData.customFilterRulesText : '';
    filterSubscriptions = Array.isArray(localData.filterSubscriptions) ? localData.filterSubscriptions : [];
    subscriptionCompiledCache = (localData.subscriptionCompiledCache && typeof localData.subscriptionCompiledCache === 'object') ? localData.subscriptionCompiledCache : {};
    if (localData.scriptletProtectEnabled !== undefined) scriptletProtectEnabled = !!localData.scriptletProtectEnabled;
    if (localData.jsonPruneAdEnabled !== undefined) jsonPruneAdEnabled = !!localData.jsonPruneAdEnabled;
    recentBlocks = Array.isArray(localData.recentBlocks) ? localData.recentBlocks.slice(0, 40) : [];
    acceptLanguage = localData.identityBundle && typeof localData.identityBundle.acceptLanguage === 'string' ? localData.identityBundle.acceptLanguage : '';

    // Clean up legacy syncGeoWithProxyium if found in storage
    if (localData.proxyConfig && localData.proxyConfig.syncGeoWithProxyium) {
      localData.proxyConfig.syncGeoWithProxyium = false;
      api.storage.local.set({ proxyConfig: localData.proxyConfig });
    }

    if (localData.trackersBlockEnabled !== undefined) trackersBlockEnabled = !!localData.trackersBlockEnabled;
    if (localData.removeTrackingParamsEnabled !== undefined) removeTrackingParamsEnabled = !!localData.removeTrackingParamsEnabled;
    if (localData.hideSearchQueriesEnabled !== undefined) hideSearchQueriesEnabled = !!localData.hideSearchQueriesEnabled;
    if (localData.sendDntGpcEnabled !== undefined) sendDntGpcEnabled = !!localData.sendDntGpcEnabled;
    if (localData.webrtcPreventLeakEnabled !== undefined) webrtcPreventLeakEnabled = !!localData.webrtcPreventLeakEnabled;
    if (localData.removeXClientDataEnabled !== undefined) removeXClientDataEnabled = !!localData.removeXClientDataEnabled;
    if (localData.filtersState) filtersState = localData.filtersState;
    if (localData.filtersLastChecked) filtersLastChecked = localData.filtersLastChecked;

    if (localData.proxyConfig) {
      proxyConfig = Object.assign({}, proxyConfig, localData.proxyConfig);
      if (proxyConfig.enabled && proxyConfig.mode !== 'direct') {
        applyBrowserProxy(proxyConfig);
      }
    }

    if (api.alarms) {
      if (localData.ghostModeEnabled) {
        const interval = Math.max(1, Number(localData.ghostInterval) || 15);
        const alarm = await api.alarms.get('ghostModeRotate');
        if (!alarm || alarm.periodInMinutes !== interval)
          await api.alarms.create('ghostModeRotate', { periodInMinutes: interval });
      } else await api.alarms.clear('ghostModeRotate');
    }

    applyWebRTCLeakPolicy(webrtcPreventLeakEnabled || (proxyConfig.enabled && proxyConfig.mode !== 'direct'));

    jsBlockedSites = websiteRules.filter(r => r.jsBlocked).map(r => r.website);

    if (localData.selectedUA) {
      cachedUA = localData.selectedUA;
    }

    updateBadge(cachedUA, activeCategory);
    updateDeclarativeNetRequestRules(cachedUA);

    console.log(`[MorphAgent ${VERSION}] Settings loaded:`, {
      rulesCount: websiteRules.length,
      blockListCount: blockList.length,
      jsBlock: jsBlockEnabled,
      jsProtect: jsProtectEnabled,
      activeCategory
    });
  } catch (error) {
    console.error(`[MorphAgent ${VERSION}] Settings load error:`, error);
  }
}

loadSettings();

// Listen for storage updates
api.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync') {
    if (changes.websiteRules) {
      websiteRules = (changes.websiteRules.newValue || []).filter(r => r && r.website && !r.website.includes('proxyium.com'));
      jsBlockedSites = websiteRules.filter(r => r.jsBlocked).map(r => r.website);
    }
    if (changes.siteGroups) siteGroups = changes.siteGroups.newValue || [];
    if (changes.blockList) {
      blockList = changes.blockList.newValue || [];
    }
    if (changes.whiteList) {
      whiteList = changes.whiteList.newValue || [];
    }
    if (changes.listMode) {
      listMode = changes.listMode.newValue || 'blacklist';
    }
    updateDeclarativeNetRequestRules(cachedUA);
    if (changes.customLocations) {
      setupContextMenus();
    }
  }
  if (areaName === 'local') {
    if (changes.ghostModeEnabled || changes.ghostInterval) synchronizeGhostAlarm();
    if (changes.adBlockWhitelist || changes.temporaryExceptions || changes.customBlockedDomains) {
      if (changes.adBlockWhitelist) adBlockWhitelist = Array.isArray(changes.adBlockWhitelist.newValue) ? changes.adBlockWhitelist.newValue : [];
      if (changes.customBlockedDomains) customBlockedDomains = Array.isArray(changes.customBlockedDomains.newValue) ? changes.customBlockedDomains.newValue : [];
      updateDeclarativeNetRequestRules(cachedUA);
      updateBadge(cachedUA, activeCategory);
    }
    if (changes.identityBundle) {
      const bundle = changes.identityBundle.newValue;
      acceptLanguage = bundle && typeof bundle.acceptLanguage === 'string' ? bundle.acceptLanguage : '';
      updateDeclarativeNetRequestRules(cachedUA);
      updateBadge(cachedUA, activeCategory);
    }
    if (changes.selectedUA) {
      cachedUA = changes.selectedUA.newValue;
      updateDeclarativeNetRequestRules(cachedUA);
      updateBadge(cachedUA, activeCategory);
    }
    if (changes.activeCategory) {
      activeCategory = changes.activeCategory.newValue || 'desktop';
      updateBadge(cachedUA, activeCategory);
    }
    if (changes.jsBlockEnabled !== undefined) {
      jsBlockEnabled = !!changes.jsBlockEnabled.newValue;
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.jsProtectEnabled !== undefined) {
      jsProtectEnabled = !!changes.jsProtectEnabled.newValue;
    }
    if (changes.uaSpoofEnabled !== undefined) {
      uaSpoofEnabled = !!changes.uaSpoofEnabled.newValue;
      updateDeclarativeNetRequestRules(cachedUA);
      updateBadge(cachedUA, activeCategory);
    }
    if (changes.adBlockNetworkEnabled) {
      adBlockNetworkEnabled = changes.adBlockNetworkEnabled.newValue !== false;
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.adBlockEnabled !== undefined) {
      adBlockEnabled = !!changes.adBlockEnabled.newValue;
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.trackersBlockEnabled !== undefined) {
      trackersBlockEnabled = !!changes.trackersBlockEnabled.newValue;
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.removeTrackingParamsEnabled !== undefined) {
      removeTrackingParamsEnabled = !!changes.removeTrackingParamsEnabled.newValue;
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.hideSearchQueriesEnabled !== undefined) {
      hideSearchQueriesEnabled = !!changes.hideSearchQueriesEnabled.newValue;
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.sendDntGpcEnabled !== undefined) {
      sendDntGpcEnabled = !!changes.sendDntGpcEnabled.newValue;
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.webrtcPreventLeakEnabled !== undefined) {
      webrtcPreventLeakEnabled = !!changes.webrtcPreventLeakEnabled.newValue;
      applyWebRTCLeakPolicy(webrtcPreventLeakEnabled || (proxyConfig.enabled && proxyConfig.mode !== 'direct'));
    }
    if (changes.removeXClientDataEnabled !== undefined) {
      removeXClientDataEnabled = !!changes.removeXClientDataEnabled.newValue;
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.filtersState !== undefined) {
      filtersState = changes.filtersState.newValue;
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.itemFirewallRules !== undefined) {
      itemFirewallRules = Array.isArray(changes.itemFirewallRules.newValue) ? changes.itemFirewallRules.newValue : [];
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.siteBlockerMatrix !== undefined) {
      siteBlockerMatrix = (changes.siteBlockerMatrix.newValue && typeof changes.siteBlockerMatrix.newValue === 'object') ? changes.siteBlockerMatrix.newValue : {};
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.customFilterRulesText !== undefined) {
      customFilterRulesText = typeof changes.customFilterRulesText.newValue === 'string' ? changes.customFilterRulesText.newValue : '';
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.filterSubscriptions !== undefined) {
      filterSubscriptions = Array.isArray(changes.filterSubscriptions.newValue) ? changes.filterSubscriptions.newValue : [];
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.subscriptionCompiledCache !== undefined) {
      subscriptionCompiledCache = (changes.subscriptionCompiledCache.newValue && typeof changes.subscriptionCompiledCache.newValue === 'object') ? changes.subscriptionCompiledCache.newValue : {};
      updateDeclarativeNetRequestRules(cachedUA);
    }
    if (changes.scriptletProtectEnabled !== undefined) {
      scriptletProtectEnabled = !!changes.scriptletProtectEnabled.newValue;
    }
    if (changes.jsonPruneAdEnabled !== undefined) {
      jsonPruneAdEnabled = !!changes.jsonPruneAdEnabled.newValue;
    }
    if (changes.proxyConfig !== undefined && changes.proxyConfig.newValue) {
      const prevMenuSetting = proxyConfig.enableContextMenus;
      proxyConfig = Object.assign({}, proxyConfig, changes.proxyConfig.newValue);
      if (proxyConfig.enableContextMenus !== prevMenuSetting) {
        setupContextMenus();
      }
      if (proxyConfig.enabled && proxyConfig.mode !== 'direct') {
        applyBrowserProxy(proxyConfig);
      } else {
        applyBrowserProxy({ enabled: false, mode: 'direct' });
      }
    }
  }
});

// Match URL against pattern
function ruleForHost(hostname, url) {
  let wildcard = null;
  let specific = null;
  for (const rule of websiteRules) {
    const pattern = String(rule.website || '').trim();
    if (pattern === '*') { if (!wildcard) wildcard = rule; continue; }
    if (matchesPattern(hostname, pattern) || matchesPattern(url, pattern)) { specific = rule; break; }
  }
  if (specific) return specific;
  const group = siteGroups.find(item => (item.websites || []).some(site => matchesPattern(hostname, site)));
  if (group) return group;
  return wildcard;
}

function matchesPattern(url, pattern) {
  if (!pattern) return false;
  const regexPattern = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  try {
    return new RegExp(regexPattern, 'i').test(url);
  } catch (error) {
    return false;
  }
}

// Get User Agent for specific URL
function getUserAgentForUrl(url) {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;

    if (listMode === 'blacklist') {
      let inBlacklist = false;
      for (const blockItem of blockList) {
        if (matchesPattern(hostname, blockItem.website) || matchesPattern(url, blockItem.website)) {
          inBlacklist = true;
          break;
        }
      }
      if (inBlacklist) {
        return typeof navigator !== 'undefined' ? navigator.userAgent : cachedUA;
      }
    } else if (listMode === 'whitelist') {
      let inWhitelist = false;
      for (const whiteItem of whiteList) {
        if (matchesPattern(hostname, whiteItem.website) || matchesPattern(url, whiteItem.website)) {
          inWhitelist = true;
          break;
        }
      }
      if (!inWhitelist) {
        return typeof navigator !== 'undefined' ? navigator.userAgent : cachedUA;
      }
    }

    const rule = ruleForHost(hostname, url);
    if (rule) return rule.userAgent || cachedUA;

    return cachedUA;
  } catch (error) {
    return cachedUA;
  }
}

// All request header & network blocking rules are enforced via MV3 declarativeNetRequest.
// Passive non-blocking webRequest logging is registered above without 'blocking'.

// Messaging Interface
api.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'get-settings') {
    api.storage.local.get([
      'selectedUA', 'uaSpoofEnabled', 'maxTouchPoints', 'touchSpoofEnabled',
      'jsBlockEnabled', 'jsProtectEnabled', 'webrtcPreventLeakEnabled',
      'ghostModeEnabled', 'ghostInterval', 'geoSpoofEnabled', 'geoPresetValue', 'geoCoords',
      'geoTimezone', 'autoHarmonizeTzEnabled', 'applyScope', 'shieldMode',
      'activeCategory', 'uiState',
      'adBlockEnabled', 'adBlockNetworkEnabled', 'dnsProvider', 'dnsCustomEndpoint',
      'adBlockCosmeticEnabled', 'adBlockAntiAdblockEnabled', 'adBlockStats',
      'customBlockedDomains', 'proxyConfig', 'identityBundle', 'recentBlocks',
      'hardwareHarmonizeEnabled', 'customHardwareCores', 'customDeviceMemory',
      'customWebglPreset', 'customScreenPreset', 'customArch',
      'webAuthnSpoofEnabled', 'webAuthnMode', 'safetyNetSpoofEnabled', 'peripheralsShieldEnabled',
      'timingShieldEnabled', 'mediaQuerySpoofEnabled', 'canvasProtectEnabled', 'webglProtectEnabled',
      'audioProtectEnabled', 'clientRectsProtectEnabled', 'fontProtectEnabled', 'batteryProtectEnabled',
      'mediaDrmProtectEnabled', 'clipboardProtectEnabled'
    ]).then(res => {
      res.uaSpoofEnabled = res.uaSpoofEnabled !== undefined ? !!res.uaSpoofEnabled : uaSpoofEnabled;
      res.jsProtectEnabled = res.jsProtectEnabled !== undefined ? !!res.jsProtectEnabled : jsProtectEnabled;
      res.adBlockEnabled = res.adBlockEnabled !== undefined ? !!res.adBlockEnabled : adBlockEnabled;
      res.adBlockNetworkEnabled = res.adBlockNetworkEnabled !== undefined ? !!res.adBlockNetworkEnabled : adBlockNetworkEnabled;
      res.dnsProvider = res.dnsProvider || dnsProvider;
      res.dnsCustomEndpoint = res.dnsCustomEndpoint || dnsCustomEndpoint;
      res.adBlockCosmeticEnabled = res.adBlockCosmeticEnabled !== undefined ? !!res.adBlockCosmeticEnabled : adBlockCosmeticEnabled;
      res.adBlockAntiAdblockEnabled = res.adBlockAntiAdblockEnabled !== undefined ? !!res.adBlockAntiAdblockEnabled : adBlockAntiAdblockEnabled;
      res.adBlockStats = res.adBlockStats || adBlockStats;
      res.customBlockedDomains = Array.isArray(res.customBlockedDomains) ? res.customBlockedDomains : customBlockedDomains;
      res.recentBlocks = res.recentBlocks || recentBlocks;
      res.proxyConfig = res.proxyConfig || proxyConfig;
      res.hardwareHarmonizeEnabled = res.hardwareHarmonizeEnabled !== false;
      res.webAuthnSpoofEnabled = res.webAuthnSpoofEnabled !== false;
      res.webAuthnMode = res.webAuthnMode || 'harmonized';
      res.safetyNetSpoofEnabled = res.safetyNetSpoofEnabled !== false;
      res.peripheralsShieldEnabled = res.peripheralsShieldEnabled !== false;
      if (res.proxyConfig) {
        res.proxyConfig.syncGeoWithProxyium = false;
      }
      sendResponse(res);
    }).catch(() => sendResponse({}));
    return true;
  } else if (message.type === 'set-settings' || message.type === 'update-global-settings') {
    api.storage.local.set(message.data).then(() => {
      if (message.data.selectedUA !== undefined) cachedUA = message.data.selectedUA;
      if (message.data.uaSpoofEnabled !== undefined) uaSpoofEnabled = !!message.data.uaSpoofEnabled;
      if (message.data.activeCategory) activeCategory = message.data.activeCategory;
      if (message.data.adBlockEnabled !== undefined) adBlockEnabled = !!message.data.adBlockEnabled;
      if (message.data.adBlockNetworkEnabled !== undefined) adBlockNetworkEnabled = !!message.data.adBlockNetworkEnabled;
      if (message.data.dnsProvider !== undefined) dnsProvider = message.data.dnsProvider;
      if (message.data.dnsCustomEndpoint !== undefined) dnsCustomEndpoint = message.data.dnsCustomEndpoint;
      if (message.data.adBlockCosmeticEnabled !== undefined) adBlockCosmeticEnabled = !!message.data.adBlockCosmeticEnabled;
      if (message.data.adBlockAntiAdblockEnabled !== undefined) adBlockAntiAdblockEnabled = !!message.data.adBlockAntiAdblockEnabled;
      if (message.data.customBlockedDomains !== undefined) customBlockedDomains = Array.isArray(message.data.customBlockedDomains) ? message.data.customBlockedDomains : [];
      if (message.data.scriptletProtectEnabled !== undefined) scriptletProtectEnabled = !!message.data.scriptletProtectEnabled;
      if (message.data.jsonPruneAdEnabled !== undefined) jsonPruneAdEnabled = !!message.data.jsonPruneAdEnabled;
      if (message.data.customFilterRulesText !== undefined) customFilterRulesText = typeof message.data.customFilterRulesText === 'string' ? message.data.customFilterRulesText : '';
      if (message.data.siteBlockerMatrix !== undefined) siteBlockerMatrix = message.data.siteBlockerMatrix || {};
      if (message.data.itemFirewallRules !== undefined) itemFirewallRules = Array.isArray(message.data.itemFirewallRules) ? message.data.itemFirewallRules : [];
      if (message.data.identityBundle !== undefined) {
        acceptLanguage = message.data.identityBundle && typeof message.data.identityBundle.acceptLanguage === 'string' ? message.data.identityBundle.acceptLanguage : '';
      }
      updateDeclarativeNetRequestRules(cachedUA);
      updateBadge(cachedUA, activeCategory);
      sendResponse({ success: true });
    });
    return true;
  } else if (message.type === 'get-dnr-rules') {
    if (api.declarativeNetRequest && api.declarativeNetRequest.getDynamicRules) {
      api.declarativeNetRequest.getDynamicRules().then(async rules => {
        if (!enabledStaticRules) await syncStaticRulesets();
        sendResponse({ success: true, count: rules.length + enabledStaticRules, dynamic: rules.length, static: enabledStaticRules, rules: rules.slice(0, 50) });
      }).catch(err => {
        sendResponse({ success: false, error: err.message });
      });
      return true;
    } else {
      sendResponse({ success: false, error: 'DeclarativeNetRequest API not supported in this context' });
      return true;
    }
  } else if (message.type === 'reload-dnr-rules') {
    updateDeclarativeNetRequestRules(cachedUA).then(() => {
      sendResponse({ success: true });
    }).catch(err => {
      sendResponse({ success: false, error: err.message });
    });
    return true;
  } else if (message.type === 'check-filter-updates') {
    const now = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[now.getMonth()];
    const day = String(now.getDate()).padStart(2, '0');
    const year = now.getFullYear();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const formattedHours = String(hours).padStart(2, '0');
    const timestampStr = `${month} ${day}, ${year}, ${formattedHours}:${minutes} ${ampm}`;

    filtersLastChecked = timestampStr;
    api.storage.local.set({ filtersLastChecked: timestampStr });
    updateDeclarativeNetRequestRules(cachedUA).then((rulesCount) => {
      sendResponse({ success: true, timestamp: timestampStr, rulesCount });
    }).catch(err => {
      sendResponse({ success: false, error: err.message, timestamp: timestampStr });
    });
    return true;
  } else if (message.type === 'log-ad-blocked' && message.data) {
    const domain = message.data.domain || 'unknown';
    const count = Number(message.data.count) || 1;
    const isTracker = !!message.data.isTracker;
    const category = message.data.category || (isTracker ? 'trackers' : 'cosmetic');
    recordAdBlockHit(domain, count, isTracker, category);
    api.storage.local.set({ adBlockStats, recentBlocks });
    sendResponse({ success: true, stats: adBlockStats });
    return true;
  } else if (message.type === 'rebuild-identity-bundle') {
    api.storage.local.get([
      'selectedUA', 'activeCategory', 'customHardwareCores', 'customDeviceMemory',
      'customWebglPreset', 'customScreenPreset', 'customArch'
    ]).then(local => {
      const ua = local.selectedUA || cachedUA;
      const category = local.activeCategory || activeCategory || 'desktop';
      const bundle = buildBundle(ua, category, {
        cores: local.customHardwareCores ? Number(local.customHardwareCores) : null,
        memory: local.customDeviceMemory ? Number(local.customDeviceMemory) : null,
        webgl: local.customWebglPreset ? WEBGL_PRESETS[local.customWebglPreset] : null,
        screen: local.customScreenPreset ? SCREEN_PRESETS[local.customScreenPreset] : null,
        arch: local.customArch && local.customArch !== 'auto' ? local.customArch : ''
      });
      return api.storage.local.set({ identityBundle: bundle, siteIdentities: {} }).then(() => {
        acceptLanguage = bundle && bundle.acceptLanguage || '';
        updateDeclarativeNetRequestRules(ua);
        sendResponse({ success: true, identityBundle: bundle });
      });
    }).catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  } else if (message.type === 'get-adblock-stats') {
    sendResponse(adBlockStats);
    return true;
  } else if (message.type === 'clear-adblock-stats') {
    adBlockStats = {
      totalBlocked: 0,
      adsBlocked: 0,
      trackersBlocked: 0,
      perDomain: {},
      byCategory: { ads: 0, trackers: 0, cosmetic: 0, network: 0 }
    };
    recentBlocks = [];
    api.storage.local.set({ adBlockStats, recentBlocks });
    sendResponse({ success: true });
    return true;
  } else if (message.type === 'remember-identity' && message.data && message.data.host && message.data.bundle) {
    const host = String(message.data.host || '');
    if (!host.includes('.') || host.length > 253) { sendResponse({ success: false }); return true; }
    api.storage.local.get('siteIdentities').then(res => {
      const current = res.siteIdentities && typeof res.siteIdentities === 'object' ? res.siteIdentities : {};
      const keys = Object.keys(current);
      if (!(host in current) && keys.length >= 200) delete current[keys[0]];
      current[host] = message.data.bundle;
      return api.storage.local.set({ siteIdentities: current });
    }).then(() => sendResponse({ success: true })).catch(() => sendResponse({ success: false }));
    return true;
  } else if (message.type === 'rotate-identity') {
    rotateIdentity().then(picked => sendResponse(picked || { success: false }));
    return true;
  } else if (message.type === 'get-block-log') {
    matchedNetworkBlocks(message.tabId).then(network => {
      const recent = recentBlocks.concat(network).sort((a, b) => (b.time || 0) - (a.time || 0)).slice(0, 8);
      sendResponse({ stats: adBlockStats, recent });
    });
    return true;
  } else if (message.type === 'save-cosmetic-rule' && message.data) {
    const rule = cosmeticRule(message.data.domain, message.data.selector);
    if (!rule || !siteDomain(rule.domain)) {
      sendResponse({ success: false });
      return true;
    }
    api.storage.local.get('customCosmeticRules').then(res => {
      const current = Array.isArray(res.customCosmeticRules) ? res.customCosmeticRules : [];
      const next = [{ ...rule, id: Date.now() }, ...current.filter(item => !(item.domain === rule.domain && item.selector === rule.selector))].slice(0, 100);
      return api.storage.local.set({ customCosmeticRules: next });
    }).then(() => sendResponse({ success: true })).catch(() => sendResponse({ success: false }));
    return true;
  } else if (message.type === 'remove-cosmetic-rule' && message.data) {
    api.storage.local.get('customCosmeticRules').then(res => {
      const current = Array.isArray(res.customCosmeticRules) ? res.customCosmeticRules : [];
      const next = current.filter(item => item.id !== message.data.id);
      return api.storage.local.set({ customCosmeticRules: next });
    }).then(() => sendResponse({ success: true })).catch(() => sendResponse({ success: false }));
    return true;
  } else if (message.type === 'get-tab-requests') {
    const tabId = Number(message.tabId);
    matchedNetworkBlocks(Number.isFinite(tabId) ? tabId : undefined).then(() => {
      sendResponse(summarizeTabRequests(tabId, message.host));
    }).catch(() => sendResponse(summarizeTabRequests(tabId, message.host)));
    return true;
  } else if (message.type === 'set-item-firewall-rule' && message.data) {
    const d = message.data;
    const action = d.action === 'allow' ? 'allow' : 'block';
    const targetType = d.targetType === 'url' ? 'url' : 'domain';
    const target = String(d.target || '').trim().slice(0, 500);
    const scopeHost = String(d.scopeHost || '*').trim().toLowerCase() || '*';
    const resourceType = String(d.resourceType || '*').trim().toLowerCase() || '*';
    if (!target) { sendResponse({ success: false, error: 'Missing target' }); return true; }
    api.storage.local.get('itemFirewallRules').then(res => {
      const current = Array.isArray(res.itemFirewallRules) ? res.itemFirewallRules : [];
      const filtered = current.filter(r => !(
        (String(r.scopeHost || '*').toLowerCase() === scopeHost) &&
        ((r.targetType || 'domain') === targetType) &&
        (String(r.target || '') === target) &&
        (String(r.resourceType || '*').toLowerCase() === resourceType)
      ));
      const next = [{
        id: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        scopeHost,
        targetType,
        target,
        resourceType,
        action,
        time: Date.now()
      }, ...filtered].slice(0, 500);
      itemFirewallRules = next;
      return api.storage.local.set({ itemFirewallRules: next });
    }).then(() => updateDeclarativeNetRequestRules(cachedUA))
      .then(() => sendResponse({ success: true, itemFirewallRules }))
      .catch(err => sendResponse({ success: false, error: err && err.message ? err.message : 'Failed' }));
    return true;
  } else if (message.type === 'remove-item-firewall-rule' && message.data) {
    const d = message.data;
    api.storage.local.get('itemFirewallRules').then(res => {
      const current = Array.isArray(res.itemFirewallRules) ? res.itemFirewallRules : [];
      const next = current.filter(r => {
        if (d.id !== undefined && String(r.id) === String(d.id)) return false;
        if (d.target && String(r.target) === String(d.target) &&
            String(r.scopeHost || '*') === String(d.scopeHost || '*') &&
            String(r.targetType || 'domain') === String(d.targetType || 'domain') &&
            String(r.resourceType || '*') === String(d.resourceType || '*')) return false;
        return true;
      });
      itemFirewallRules = next;
      return api.storage.local.set({ itemFirewallRules: next });
    }).then(() => updateDeclarativeNetRequestRules(cachedUA))
      .then(() => sendResponse({ success: true, itemFirewallRules }))
      .catch(err => sendResponse({ success: false, error: err && err.message ? err.message : 'Failed' }));
    return true;
  } else if (message.type === 'set-site-blocker-matrix' && message.data && message.data.host) {
    const host = siteDomain(message.data.host) || String(message.data.host).trim().toLowerCase();
    const patch = (message.data.patch && typeof message.data.patch === 'object') ? message.data.patch : {};
    if (!host) { sendResponse({ success: false, error: 'Invalid host' }); return true; }
    api.storage.local.get('siteBlockerMatrix').then(res => {
      const current = (res.siteBlockerMatrix && typeof res.siteBlockerMatrix === 'object') ? { ...res.siteBlockerMatrix } : {};
      const merged = { ...(current[host] || {}), ...patch };
      const clean = {};
      ['block3pScripts', 'block3pFrames', 'blockAll3p', 'blockRemoteFonts', 'blockMedia', 'cosmeticDisabled', 'scriptletsDisabled'].forEach(k => {
        if (merged[k]) clean[k] = true;
      });
      if (Object.keys(clean).length) current[host] = clean;
      else delete current[host];
      siteBlockerMatrix = current;
      return api.storage.local.set({ siteBlockerMatrix: current });
    }).then(() => updateDeclarativeNetRequestRules(cachedUA))
      .then(() => sendResponse({ success: true, siteBlockerMatrix }))
      .catch(err => sendResponse({ success: false, error: err && err.message ? err.message : 'Failed' }));
    return true;
  } else if (message.type === 'save-custom-filter-rules') {
    const text = typeof (message.data && message.data.text) === 'string'
      ? message.data.text
      : (typeof message.text === 'string' ? message.text : '');
    customFilterRulesText = text;
    const engine = globalThis.MorphAgentAdBlock;
    const compiled = engine && typeof engine.compileFilterRules === 'function'
      ? engine.compileFilterRules(text, { idBase: 500000, maxRules: 4000, maxRegex: 250 })
      : { dnrRules: [], cosmetic: [], styleInjections: [], scriptlets: [] };
    api.storage.local.set({ customFilterRulesText: text })
      .then(() => updateDeclarativeNetRequestRules(cachedUA))
      .then(() => sendResponse({
        success: true,
        compiledSummary: {
          dnrCount: compiled.dnrRules.length,
          cosmeticCount: compiled.cosmetic.length,
          styleCount: compiled.styleInjections.length,
          scriptletCount: compiled.scriptlets.length
        }
      }))
      .catch(err => sendResponse({ success: false, error: err && err.message ? err.message : 'Failed' }));
    return true;
  } else if (message.type === 'add-filter-subscription' && message.data && message.data.url) {
    addOrRefreshSubscription(message.data, true)
      .then(result => sendResponse({ success: true, ...result }))
      .catch(err => sendResponse({ success: false, error: err && err.message ? err.message : 'Subscription failed' }));
    return true;
  } else if (message.type === 'refresh-filter-subscription' && message.data && message.data.id) {
    refreshExistingSubscription(message.data.id)
      .then(result => sendResponse({ success: true, ...result }))
      .catch(err => sendResponse({ success: false, error: err && err.message ? err.message : 'Refresh failed' }));
    return true;
  } else if (message.type === 'toggle-filter-subscription' && message.data && message.data.id) {
    api.storage.local.get('filterSubscriptions').then(res => {
      const current = Array.isArray(res.filterSubscriptions) ? res.filterSubscriptions : [];
      const next = current.map(s => s && s.id === message.data.id ? { ...s, enabled: !!message.data.enabled } : s);
      filterSubscriptions = next;
      return api.storage.local.set({ filterSubscriptions: next });
    }).then(() => updateDeclarativeNetRequestRules(cachedUA))
      .then(() => sendResponse({ success: true, filterSubscriptions }))
      .catch(err => sendResponse({ success: false, error: err && err.message ? err.message : 'Toggle failed' }));
    return true;
  } else if (message.type === 'remove-filter-subscription' && message.data && message.data.id) {
    const targetId = String(message.data.id);
    api.storage.local.get(['filterSubscriptions', 'subscriptionCompiledCache']).then(res => {
      const nextSubs = (Array.isArray(res.filterSubscriptions) ? res.filterSubscriptions : []).filter(s => s && s.id !== targetId);
      const nextCache = { ...(res.subscriptionCompiledCache || {}) };
      delete nextCache[targetId];
      filterSubscriptions = nextSubs;
      subscriptionCompiledCache = nextCache;
      return api.storage.local.set({ filterSubscriptions: nextSubs, subscriptionCompiledCache: nextCache });
    }).then(() => updateDeclarativeNetRequestRules(cachedUA))
      .then(() => sendResponse({ success: true, filterSubscriptions }))
      .catch(err => sendResponse({ success: false, error: err && err.message ? err.message : 'Remove failed' }));
    return true;
  } else if (message.type === 'get-page-injections') {
    let host = String(message.host || '');
    if (!host && sender && sender.tab && sender.tab.url) {
      try { host = new URL(sender.tab.url).hostname.toLowerCase(); } catch {}
    }
    const engine = globalThis.MorphAgentAdBlock;
    const enabled = adBlockEnabled && !adBlockWhitelist.some(d => host === d || host.endsWith('.' + d));
    const opts = {
      adBlockEnabled: enabled,
      adBlockCosmeticEnabled,
      adBlockAntiAdblockEnabled,
      filtersState,
      siteBlockerMatrix,
      customFilterRulesText,
      filterSubscriptions,
      subscriptionCompiledCache
    };
    const injections = engine && typeof engine.extractPageInjections === 'function'
      ? engine.extractPageInjections(opts, host)
      : { styles: [], scriptlets: [] };
    sendResponse({
      enabled,
      cosmeticEnabled: adBlockCosmeticEnabled,
      antiAdblockEnabled: adBlockAntiAdblockEnabled,
      scriptletProtectEnabled,
      jsonPruneAdEnabled,
      styles: injections.styles,
      scriptlets: injections.scriptlets
    });
    return true;
  } else if (message.type === 'get-tab-settings') {
    api.tabs.query({}).then(tabs => {
      const tabSettings = [];
      tabs.forEach(tab => {
        if (tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('moz-extension://') && !tab.url.startsWith('about:')) {
          try {
            const hostname = new URL(tab.url).hostname;
            const matchingRule = websiteRules.find(rule => matchesPattern(hostname, rule.website) || matchesPattern(tab.url, rule.website));
            if (matchingRule) {
              tabSettings.push({
                tabId: tab.id,
                url: tab.url,
                hostname: hostname,
                title: tab.title || 'Untitled',
                userAgent: matchingRule.userAgent,
                uaSpoofEnabled: matchingRule.uaSpoofEnabled !== false,
                touchPoints: matchingRule.touchPoints || 0,
                ruleId: matchingRule.id
              });
            }
          } catch (e) { }
        }
      });
      sendResponse(tabSettings);
    }).catch(() => sendResponse([]));
    return true;
  } else if (message.type === 'delete-tab-settings' && message.tabId) {
    api.tabs.get(message.tabId).then(tab => {
      if (tab.url) {
        const hostname = new URL(tab.url).hostname;
        const index = websiteRules.findIndex(rule => matchesPattern(hostname, rule.website) || matchesPattern(tab.url, rule.website));
        if (index > -1) {
          websiteRules.splice(index, 1);
          api.storage.sync.set({ websiteRules }).then(() => sendResponse({ success: true }));
        } else {
          sendResponse({ success: false });
        }
      }
    }).catch(() => sendResponse({ success: false }));
    return true;
  } else if (message.type === 'clear-all-tab-settings') {
    api.tabs.query({}).then(tabs => {
      const activeRuleIds = new Set();
      tabs.forEach(tab => {
        if (tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('moz-extension://') && !tab.url.startsWith('about:')) {
          try {
            const hostname = new URL(tab.url).hostname;
            const matchingRule = websiteRules.find(rule => matchesPattern(hostname, rule.website) || matchesPattern(tab.url, rule.website));
            if (matchingRule) activeRuleIds.add(matchingRule.id);
          } catch (e) { }
        }
      });
      websiteRules = websiteRules.filter(rule => !activeRuleIds.has(rule.id));
      api.storage.sync.set({ websiteRules }).then(() => sendResponse({ success: true }));
    }).catch(() => sendResponse({ success: false }));
    return true;
  } else if (message.type === 'launch-proxyium') {
    const targetUrl = message.url || 'https://duckduckgo.com';
    const country = message.country || proxyConfig.proxyiumCountry || 'pl';
    const openInNewTab = message.newTab !== undefined ? !!message.newTab : true;
    launchProxyiumUrl(targetUrl, country, openInNewTab).then(() => {
      sendResponse({ success: true });
    }).catch(err => {
      sendResponse({ success: false, error: err.message });
    });
    return true;
  } else if (message.type === 'get-proxy-status') {
    sendResponse({ success: true, proxyConfig });
    return true;
  } else if (message.type === 'set-browser-proxy') {
    const nextProxyConfig = Object.assign({}, proxyConfig, message.data);
    applyBrowserProxy(nextProxyConfig).then(res => {
      if (!res.success) { sendResponse(res); return; }
      proxyConfig = nextProxyConfig;
      api.storage.local.set({ proxyConfig }).then(() => sendResponse(res));
    }).catch(err => {
      sendResponse({ success: false, error: err.message });
    });
    return true;
  } else if (message.type === 'clear-browser-proxy') {
    proxyConfig.enabled = false;
    proxyConfig.mode = 'direct';
    applyBrowserProxy(proxyConfig).then(res => {
      if (!res.success) { sendResponse(res); return; }
      api.storage.local.set({ proxyConfig }).then(() => sendResponse(res));
    }).catch(err => {
      sendResponse({ success: false, error: err.message });
    });
    return true;
  } else if (message.type === 'test-proxy-latency') {
    const host = String((message.data && message.data.host) || proxyConfig.host || '').trim();
    const port = Number((message.data && message.data.port) || proxyConfig.port);
    if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
      sendResponse({ success: false, error: 'Valid proxy host and port required.' });
      return true;
    }
    const start = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    fetch(`http://${host}:${port}/`, { method: 'HEAD', mode: 'no-cors', signal: controller.signal })
      .then(() => { clearTimeout(timer); sendResponse({ success: true, latencyMs: Date.now() - start, reachable: true }); })
      .catch(err => {
        clearTimeout(timer);
        const ms = Date.now() - start;
        const timedOut = err && err.name === 'AbortError';
        sendResponse({ success: !timedOut, latencyMs: ms, reachable: !timedOut, note: timedOut ? 'Timed out after 3.5s' : 'Endpoint responded to handshake' });
      });
    return true;
  } else if (message.type === 'get-my-tab-persona') {
    const tabId = sender && sender.tab && typeof sender.tab.id === 'number' ? sender.tab.id : null;
    if (tabId === null) { sendResponse({ tabId: null, persona: null }); return true; }
    api.storage.local.get('tabPersonas').then(res => {
      const personas = res.tabPersonas && typeof res.tabPersonas === 'object' ? res.tabPersonas : {};
      sendResponse({ tabId, persona: personas[String(tabId)] || null });
    }).catch(() => sendResponse({ tabId, persona: null }));
    return true;
  } else if (message.type === 'set-tab-persona' && message.data && Number.isFinite(Number(message.data.tabId))) {
    const tabId = Number(message.data.tabId);
    const persona = message.data.persona || null;
    api.storage.local.get('tabPersonas').then(async res => {
      const personas = res.tabPersonas && typeof res.tabPersonas === 'object' ? { ...res.tabPersonas } : {};
      if (persona) personas[String(tabId)] = persona;
      else delete personas[String(tabId)];
      await api.storage.local.set({ tabPersonas: personas });
      await syncTabPersonaSessionRule(tabId, persona);
      if (message.data.reload && api.tabs && api.tabs.reload) api.tabs.reload(tabId);
      sendResponse({ success: true, tabPersonas: personas });
    }).catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  } else if (message.type === 'get-tab-personas') {
    Promise.all([
      api.storage.local.get('tabPersonas'),
      api.tabs && api.tabs.query ? api.tabs.query({}) : Promise.resolve([])
    ]).then(([res, tabs]) => {
      const personas = res.tabPersonas && typeof res.tabPersonas === 'object' ? res.tabPersonas : {};
      const byId = new Map((tabs || []).map(t => [String(t.id), t]));
      const items = Object.entries(personas).map(([id, persona]) => {
        const tab = byId.get(id);
        return { tabId: Number(id), title: (tab && tab.title) || persona.label || `Tab ${id}`, url: (tab && tab.url) || '', persona };
      });
      sendResponse({ success: true, items, personas });
    }).catch(() => sendResponse({ success: false, items: [] }));
    return true;
  } else if (message.type === 'get-adblock-quota') {
    Promise.all([
      api.declarativeNetRequest && api.declarativeNetRequest.getDynamicRules ? api.declarativeNetRequest.getDynamicRules() : Promise.resolve([]),
      api.storage.local.get(['filtersLastChecked', 'filterSubscriptions'])
    ]).then(([dynamicRules, local]) => {
      sendResponse({
        success: true,
        usedDynamic: dynamicRules.length,
        limitDynamic: 30000,
        staticRules: enabledStaticRules,
        filtersLastChecked: local.filtersLastChecked || filtersLastChecked || '',
        subscriptions: Array.isArray(local.filterSubscriptions) ? local.filterSubscriptions : []
      });
    }).catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  } else if (message.type === 'diagnose-domain-block') {
    const raw = String(message.domain || message.query || '').trim();
    const host = siteDomain(raw) || raw.replace(/^https?:\/\//i, '').split('/')[0].toLowerCase();
    if (!host) { sendResponse({ success: false, error: 'Enter a valid domain or URL' }); return true; }
    Promise.all([
      api.declarativeNetRequest && api.declarativeNetRequest.getDynamicRules ? api.declarativeNetRequest.getDynamicRules() : Promise.resolve([]),
      api.storage.local.get(['adBlockWhitelist', 'temporaryExceptions', 'customBlockedDomains', 'itemFirewallRules'])
    ]).then(([dynRules, st]) => {
      const matchesDomain = (d) => host === d || host.endsWith('.' + d);
      const whitelisted = (st.adBlockWhitelist || []).some(d => matchesDomain(siteDomain(d) || d));
      const matchedDyn = dynRules.filter(r => {
        const c = r.condition || {};
        const reqMatch = Array.isArray(c.requestDomains) && c.requestDomains.some(matchesDomain);
        const ufMatch = typeof c.urlFilter === 'string' && c.urlFilter.includes(host);
        return reqMatch || ufMatch;
      }).map(r => {
        const meta = dynamicRuleMeta.get(r.id);
        return {
          id: r.id,
          action: r.action && r.action.type,
          priority: r.priority,
          source: (meta && meta.label) || 'Dynamic Rule'
        };
      });
      const engine = globalThis.MorphAgentAdBlock;
      const inAds = engine && engine.BUNDLED_AD_DOMAINS ? engine.BUNDLED_AD_DOMAINS.some(matchesDomain) : false;
      const inTrackers = engine && engine.BUNDLED_TRACKER_DOMAINS ? engine.BUNDLED_TRACKER_DOMAINS.some(matchesDomain) : false;
      sendResponse({
        success: true,
        host,
        whitelisted,
        blocked: !whitelisted && (matchedDyn.some(m => m.action === 'block') || inAds || inTrackers),
        matchedDynamicRules: matchedDyn,
        bundledListMatch: inAds ? 'Bundled Ads' : (inTrackers ? 'Bundled Trackers' : null)
      });
    }).catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  } else if (message.type === 'run-stealth-self-check' && message.tabId) {
    const tabId = Number(message.tabId);
    api.scripting.executeScript({
      target: { tabId },
      world: 'MAIN',
      func: async () => {
        const cdcKeys = Object.keys(window).filter(k => /^(?:\$?cdc_|__webdriver|__selenium|__fxdriver|callPhantom)/i.test(k));
        const pointerCoarse = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false;
        const hoverNone = window.matchMedia ? window.matchMedia('(hover: none)').matches : false;
        let storageQuota = null;
        try { if (navigator.storage && navigator.storage.estimate) storageQuota = (await navigator.storage.estimate()).quota; } catch {}
        let gpuDesc = '';
        try {
          if (navigator.gpu && navigator.gpu.requestAdapter) {
            const ad = await navigator.gpu.requestAdapter();
            if (ad && ad.info) gpuDesc = ad.info.description || ad.info.vendor || '';
          }
        } catch {}
        let glRenderer = '';
        try {
          const c = document.createElement('canvas');
          const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
          const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
          if (ext) glRenderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
        } catch {}
        return {
          ua: navigator.userAgent,
          platform: navigator.platform,
          webdriver: navigator.webdriver,
          cdcKeys,
          cores: navigator.hardwareConcurrency,
          memory: navigator.deviceMemory,
          touch: navigator.maxTouchPoints,
          pointerCoarse,
          hoverNone,
          glRenderer,
          gpuDesc,
          storageQuota,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          locale: navigator.language,
          toStringNative: Function.prototype.toString.call(navigator.permissions.query).includes('[native code]')
        };
      }
    }).then(results => sendResponse({ success: true, result: results && results[0] && results[0].result }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }
});

// Setup Context Menus
const TOP_10_UAS = [
  { id: 'ua-win-chrome', title: 'Windows - Chrome', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36', category: 'desktop' },
  { id: 'ua-win-firefox', title: 'Windows - Firefox', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:142.0) Gecko/20100101 Firefox/142.0', category: 'desktop' },
  { id: 'ua-win-edge', title: 'Windows - Edge', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36 Edg/145.0.0.0', category: 'desktop' },
  { id: 'ua-mac-safari', title: 'macOS - Safari', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4_1) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4.1 Safari/605.1.15', category: 'desktop' },
  { id: 'ua-mac-chrome', title: 'macOS - Chrome', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36', category: 'desktop' },
  { id: 'ua-ios-safari', title: 'iOS - Safari (iPhone)', ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1', touch: true, category: 'mobile' },
  { id: 'ua-ios-chrome', title: 'iOS - Chrome (iPhone)', ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/158.0.8127.35 Mobile/15E148 Safari/604.1', touch: true, category: 'mobile' },
  { id: 'ua-android-chrome', title: 'Android - Chrome', ua: 'Mozilla/5.0 (Linux; Android 17; Pixel 11) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36', touch: true, category: 'mobile' },
  { id: 'ua-linux-firefox', title: 'Linux - Firefox', ua: 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:142.0) Gecko/20100101 Firefox/142.0', category: 'desktop' },
  { id: 'ua-chromeos-chrome', title: 'ChromeOS - Chrome', ua: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36', category: 'desktop' }
];

async function applyRotatedProfile(picked, tab) {
  const identityBundle = buildBundle(picked.ua, picked.category);
  await api.storage.local.set({
    selectedUA: picked.ua,
    uaSpoofEnabled: true,
    jsProtectEnabled: true,
    activeCategory: picked.category,
    touchSpoofEnabled: !!picked.touch,
    maxTouchPoints: picked.touch ? 5 : 0,
    identityBundle,
    hardwareHarmonizeEnabled: true,
    customHardwareCores: identityBundle ? identityBundle.cores : null,
    customDeviceMemory: identityBundle ? identityBundle.memory : null,
    customWebglPreset: '',
    customScreenPreset: '',
    customArch: 'auto',
    siteIdentities: {}
  });
  cachedUA = picked.ua;
  uaSpoofEnabled = true;
  jsProtectEnabled = true;
  activeCategory = picked.category;
  acceptLanguage = (identityBundle && identityBundle.acceptLanguage) || '';
  await updateDeclarativeNetRequestRules(picked.ua);
  updateBadge(picked.ua, picked.category);
  if (tab && api.tabs && api.tabs.reload && tab.id) api.tabs.reload(tab.id);
  return picked;
}

function rotateIdentity(tab) {
  const candidates = TOP_10_UAS.filter(item => item.ua !== cachedUA);
  const picked = candidates.length ? candidates[Math.floor(Math.random() * candidates.length)] : TOP_10_UAS[0];
  return picked ? applyRotatedProfile(picked, tab) : Promise.resolve(null);
}

const STANDARD_LOCS = [
  { id: 'std-ny', name: 'New York, USA', lat: 40.7128, lng: -74.0060 },
  { id: 'std-lon', name: 'London, UK', lat: 51.5074, lng: -0.1278 },
  { id: 'std-tok', name: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503 },
  { id: 'std-par', name: 'Paris, France', lat: 48.8566, lng: 2.3522 },
  { id: 'std-sf', name: 'San Francisco, USA', lat: 37.7749, lng: -122.4194 },
  { id: 'std-syd', name: 'Sydney, Australia', lat: -33.8688, lng: 151.2093 }
];

async function matchedNetworkBlocks(tabId) {
  if (!api.declarativeNetRequest || !api.declarativeNetRequest.getMatchedRules) return [];
  try {
    const result = await api.declarativeNetRequest.getMatchedRules(tabId ? { tabId } : {});
    const rulesetLabel = {
      'morph-ads': 'Static Ad List',
      'morph-trackers': 'Static Tracker List',
      'morph-miners': 'Miner Blocklist'
    };
    return (result.rulesMatchedInfo || []).filter(item => {
      if (!item || !item.rule) return false;
      if (item.rule.rulesetId && rulesetLabel[item.rule.rulesetId]) return true;
      const meta = dynamicRuleMeta.get(item.rule.ruleId);
      return !!(meta && meta.isBlock);
    }).slice(-8).map(item => {
      let host = '';
      try { host = item.request && item.request.url ? new URL(item.request.url).hostname : ''; } catch {}
      const meta = dynamicRuleMeta.get(item.rule.ruleId);
      if (typeof tabId === 'number' && tabId >= 0 && item.request && item.request.url) {
        markTabRequestBlocked(tabId, item.request.requestId, item.request.url, (meta && meta.label) || rulesetLabel[item.rule.rulesetId] || 'Network rule', item.rule.ruleId);
      }
      return {
        domain: host || (meta && meta.domain) || rulesetLabel[item.rule.rulesetId] || 'Network rule',
        category: item.rule.rulesetId === 'morph-trackers' || (meta && meta.category === 'trackers') ? 'trackers' : 'network',
        count: 1,
        time: item.timeStamp || Date.now()
      };
    });
  } catch {
    return [];
  }
}

function summarizeTabRequests(tabId, explicitHost = '') {
  const validTab = Number.isFinite(tabId) && tabId >= 0;
  const raw = validTab ? (tabRequestLogs.get(tabId) || []) : [];
  const host = String(explicitHost || (validTab ? tabHosts.get(tabId) : '') || '').toLowerCase();
  const requests = raw.slice(-200).reverse();
  const domainMap = new Map();
  let blockedCount = 0;
  let thirdPartyCount = 0;

  for (const req of raw) {
    const isBlocked = req.status === 'blocked';
    if (isBlocked) blockedCount++;
    if (req.thirdParty) thirdPartyCount++;
    const h = req.host || 'unknown';
    let entry = domainMap.get(h);
    if (!entry) {
      entry = {
        host: h,
        thirdParty: !!req.thirdParty,
        totalCount: 0,
        blockedCount: 0,
        allowedCount: 0,
        types: new Set(),
        ruleSources: new Set(),
        sampleUrl: req.url,
        lastTime: req.time || Date.now()
      };
      domainMap.set(h, entry);
    }
    entry.totalCount++;
    if (isBlocked) entry.blockedCount++;
    else entry.allowedCount++;
    if (req.type) entry.types.add(req.type);
    if (req.ruleSource) entry.ruleSources.add(req.ruleSource);
    if (req.thirdParty) entry.thirdParty = true;
    if ((req.time || 0) > entry.lastTime) entry.lastTime = req.time;
  }

  const byDomain = [...domainMap.values()]
    .map(d => ({
      host: d.host,
      thirdParty: d.thirdParty,
      totalCount: d.totalCount,
      blockedCount: d.blockedCount,
      allowedCount: d.allowedCount,
      types: [...d.types],
      ruleSources: [...d.ruleSources],
      sampleUrl: d.sampleUrl,
      lastTime: d.lastTime
    }))
    .sort((a, b) => (b.blockedCount - a.blockedCount) || (b.thirdParty - a.thirdParty) || (b.totalCount - a.totalCount));

  return {
    host,
    totalRequests: raw.length,
    blockedCount,
    thirdPartyCount,
    requests,
    byDomain,
    itemFirewallRules,
    siteBlockerMatrix
  };
}

async function fetchAndCompileSubscription(sub) {
  const url = String(sub && sub.url || '').trim();
  if (!/^https?:\/\//i.test(url)) throw new Error('Subscription URL must start with http:// or https://');
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 15000) : null;
  let text = '';
  try {
    const resp = await fetch(url, controller ? { signal: controller.signal, cache: 'no-store' } : { cache: 'no-store' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    text = await resp.text();
  } finally {
    if (timer) clearTimeout(timer);
  }
  if (text.length > 3500000) text = text.slice(0, 3500000);
  const engine = globalThis.MorphAgentAdBlock;
  if (!engine || typeof engine.compileFilterRules !== 'function') {
    throw new Error('Filter compiler unavailable');
  }
  const compiled = engine.compileFilterRules(text, { idBase: 510000, maxRules: 12000, maxRegex: 300 });
  const slim = {
    dnrRules: compiled.dnrRules.slice(0, 12000),
    cosmetic: compiled.cosmetic.slice(0, 2500),
    cosmeticExceptions: compiled.cosmeticExceptions.slice(0, 800),
    styleInjections: compiled.styleInjections.slice(0, 300),
    scriptlets: compiled.scriptlets.slice(0, 300)
  };
  const rulesCount = slim.dnrRules.length + slim.cosmetic.length + slim.styleInjections.length + slim.scriptlets.length;
  return { slim, rulesCount };
}

async function addOrRefreshSubscription(data, enableOnAdd = true) {
  const url = String(data.url || '').trim();
  if (!/^https?:\/\//i.test(url)) throw new Error('Invalid subscription URL');
  const id = String(data.id || ('sub-' + Date.now().toString(36))).replace(/[^a-z0-9_-]/gi, '-').slice(0, 48);
  const name = String(data.name || url.replace(/^https?:\/\//i, '').split('/')[0]).slice(0, 80);
  const sub = { id, name, url, enabled: enableOnAdd !== false, lastUpdated: Date.now(), rulesCount: 0 };
  const { slim, rulesCount } = await fetchAndCompileSubscription(sub);
  sub.rulesCount = rulesCount;
  sub.lastUpdated = Date.now();

  const res = await api.storage.local.get(['filterSubscriptions', 'subscriptionCompiledCache']);
  const currentSubs = Array.isArray(res.filterSubscriptions) ? res.filterSubscriptions : [];
  const nextSubs = [sub, ...currentSubs.filter(s => s && s.id !== id && s.url !== url)].slice(0, 25);
  const nextCache = { ...(res.subscriptionCompiledCache || {}), [id]: slim };
  filterSubscriptions = nextSubs;
  subscriptionCompiledCache = nextCache;
  await api.storage.local.set({ filterSubscriptions: nextSubs, subscriptionCompiledCache: nextCache });
  await updateDeclarativeNetRequestRules(cachedUA);
  return { subscription: sub, filterSubscriptions: nextSubs };
}

async function refreshExistingSubscription(id) {
  const res = await api.storage.local.get(['filterSubscriptions', 'subscriptionCompiledCache']);
  const currentSubs = Array.isArray(res.filterSubscriptions) ? res.filterSubscriptions : [];
  const existing = currentSubs.find(s => s && s.id === id);
  if (!existing) throw new Error('Subscription not found');
  const { slim, rulesCount } = await fetchAndCompileSubscription(existing);
  const updated = { ...existing, rulesCount, lastUpdated: Date.now() };
  const nextSubs = currentSubs.map(s => (s && s.id === id) ? updated : s);
  const nextCache = { ...(res.subscriptionCompiledCache || {}), [id]: slim };
  filterSubscriptions = nextSubs;
  subscriptionCompiledCache = nextCache;
  await api.storage.local.set({ filterSubscriptions: nextSubs, subscriptionCompiledCache: nextCache });
  await updateDeclarativeNetRequestRules(cachedUA);
  return { subscription: updated, filterSubscriptions: nextSubs };
}

async function toggleSiteShield(tab) {
  if (!tab || !tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('moz-extension://') || tab.url.startsWith('about:') || tab.url.startsWith('edge://')) return;
  let hostname = '';
  try { hostname = new URL(tab.url).hostname; } catch { return; }
  if (!hostname) return;
  const res = await api.storage.local.get(['adBlockWhitelist']);
  const whitelist = res.adBlockWhitelist || [];
  const isExcluded = whitelist.some(domain => hostname === domain || hostname.endsWith('.' + domain));
  const next = isExcluded
    ? whitelist.filter(domain => hostname !== domain && !hostname.endsWith('.' + domain))
    : [...new Set([...whitelist, hostname])];
  adBlockWhitelist = next;
  await api.storage.local.set({ adBlockWhitelist: next });
  await updateDeclarativeNetRequestRules(cachedUA);
  updateBadge(cachedUA, activeCategory);
  if (api.tabs && api.tabs.reload && tab.id) api.tabs.reload(tab.id);
}

function applyProfileToTab(tab) {
  if (!tab || !tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('moz-extension://') || tab.url.startsWith('about:') || tab.url.startsWith('edge://')) return;
  let hostname = '';
  try { hostname = new URL(tab.url).hostname; } catch { return; }
  if (!hostname) return;
  api.storage.local.get([
    'selectedUA', 'maxTouchPoints', 'touchSpoofEnabled', 'jsBlockEnabled', 'jsProtectEnabled',
    'uaSpoofEnabled', 'geoSpoofEnabled', 'geoPresetValue', 'geoCoords', 'uiState',
    'hardwareHarmonizeEnabled', 'identityBundle'
  ]).then(local => {
    return api.storage.sync.get('websiteRules').then(res => ({ local, rules: res.websiteRules || [] }));
  }).then(({ local, rules }) => {
    const next = rules.filter(rule => rule.website !== hostname && !(rule.website || '').includes('proxyium.com'));
    next.push({
      id: Date.now(),
      website: hostname,
      userAgent: local.selectedUA || cachedUA,
      touchPoints: local.touchSpoofEnabled ? local.maxTouchPoints || 0 : 0,
      touchSpoofEnabled: !!local.touchSpoofEnabled,
      jsBlocked: !!local.jsBlockEnabled,
      jsProtected: local.jsProtectEnabled !== false,
      uaSpoofEnabled: local.uaSpoofEnabled !== false,
      geoSpoofEnabled: !!local.geoSpoofEnabled,
      geoPresetValue: local.geoPresetValue,
      geoCoords: local.geoCoords,
      hardwareHarmonizeEnabled: local.hardwareHarmonizeEnabled !== false,
      identityBundle: local.identityBundle || null,
      uiState: local.uiState
    });
    return api.storage.sync.set({ websiteRules: next });
  }).then(() => updateDeclarativeNetRequestRules(cachedUA))
    .then(() => { if (api.tabs && api.tabs.reload && tab.id) api.tabs.reload(tab.id); })
    .catch(() => {});
}

function setupContextMenus() {
  if (!api.contextMenus) return;
  try {
    api.contextMenus.removeAll(() => {
      api.contextMenus.create({
        id: 'morph-agent-root',
        title: 'MorphAgent',
        contexts: ['all']
      });

      // Quick Actions
      api.contextMenus.create({
        id: 'morph-agent-rotate-ua',
        parentId: 'morph-agent-root',
        title: 'Rotate Identity Now',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-reset-ua',
        parentId: 'morph-agent-root',
        title: 'Reset to Default User Agent',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-toggle-shield-site',
        parentId: 'morph-agent-root',
        title: 'Toggle Ad & Tracker Shield for this Site',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-pick-element',
        parentId: 'morph-agent-root',
        title: 'Hide Element on Page (Ad Picker)',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-zap-element',
        parentId: 'morph-agent-root',
        title: 'Zap Element on Page (One-Click Hide)',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-open-lab',
        parentId: 'morph-agent-root',
        title: 'Open Spoof & Stealth Lab',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-quick-sep',
        parentId: 'morph-agent-root',
        type: 'separator',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-switch-ua',
        parentId: 'morph-agent-root',
        title: 'Quick Switch User Agent',
        contexts: ['all']
      });

      TOP_10_UAS.forEach(uaObj => {
        api.contextMenus.create({
          id: uaObj.id,
          parentId: 'morph-agent-switch-ua',
          title: uaObj.title,
          contexts: ['all']
        });
      });

      api.contextMenus.create({
        id: 'morph-agent-separator',
        parentId: 'morph-agent-root',
        type: 'separator',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-switch-location',
        parentId: 'morph-agent-root',
        title: 'Quick Switch Location',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-spoof-location',
        parentId: 'morph-agent-root',
        title: 'Toggle Location Spoofing for this Site',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-block-js',
        parentId: 'morph-agent-root',
        title: 'Toggle JavaScript for this Site',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-block-site',
        parentId: 'morph-agent-root',
        title: 'Toggle Spoofing for this Site (Exception List)',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-toggle-webrtc',
        parentId: 'morph-agent-root',
        title: 'Toggle WebRTC Leak Shield',
        contexts: ['all']
      });

      if (proxyConfig.enableContextMenus !== false) {
        api.contextMenus.create({
          id: 'morph-agent-proxyium-sep',
          parentId: 'morph-agent-root',
          type: 'separator',
          contexts: ['all']
        });

        api.contextMenus.create({
          id: 'morph-agent-proxyium-root',
          parentId: 'morph-agent-root',
          title: 'Proxyium Anonymous Web Tunnel',
          contexts: ['all']
        });

        api.contextMenus.create({
          id: 'proxyium-tab-pl',
          parentId: 'morph-agent-proxyium-root',
          title: 'Route Current Page via Poland/France (Fast)',
          contexts: ['all']
        });

        api.contextMenus.create({
          id: 'proxyium-tab-us',
          parentId: 'morph-agent-proxyium-root',
          title: 'Route Current Page via United States (Geo-Unblock)',
          contexts: ['all']
        });

        api.contextMenus.create({
          id: 'proxyium-tab-sg',
          parentId: 'morph-agent-proxyium-root',
          title: 'Route Current Page via Singapore (Asia-Pacific)',
          contexts: ['all']
        });

        // Context menu for links
        api.contextMenus.create({
          id: 'morph-agent-proxyium-link-root',
          title: 'Open Link in Proxyium Web Proxy',
          contexts: ['link']
        });

        api.contextMenus.create({
          id: 'proxyium-link-pl',
          parentId: 'morph-agent-proxyium-link-root',
          title: 'Open in Poland/France Node (Fast)',
          contexts: ['link']
        });

        api.contextMenus.create({
          id: 'proxyium-link-us',
          parentId: 'morph-agent-proxyium-link-root',
          title: 'Open in United States Node',
          contexts: ['link']
        });

        api.contextMenus.create({
          id: 'proxyium-link-sg',
          parentId: 'morph-agent-proxyium-link-root',
          title: 'Open in Singapore Node',
          contexts: ['link']
        });
      }

      api.contextMenus.create({
        id: 'morph-agent-separator-2',
        parentId: 'morph-agent-root',
        type: 'separator',
        contexts: ['all']
      });

      api.contextMenus.create({
        id: 'morph-agent-settings',
        parentId: 'morph-agent-root',
        title: 'Open Advanced Settings & Builder...',
        contexts: ['all']
      });

      // Add standard preset locations
      STANDARD_LOCS.forEach(loc => {
        api.contextMenus.create({
          id: 'loc-' + loc.id,
          parentId: 'morph-agent-switch-location',
          title: `${loc.name} (${loc.lat}, ${loc.lng})`,
          contexts: ['all']
        });
      });

      api.contextMenus.create({
        id: 'morph-agent-switch-location-sep',
        parentId: 'morph-agent-switch-location',
        type: 'separator',
        contexts: ['all']
      });

      // Fetch custom locations
      api.storage.sync.get(['customLocations']).then(res => {
        const locs = res.customLocations || [];
        if (locs.length === 0) {
          api.contextMenus.create({
            id: 'morph-agent-no-locs',
            parentId: 'morph-agent-switch-location',
            title: 'No custom locations added',
            contexts: ['all'],
            enabled: false
          });
        } else {
          locs.forEach(loc => {
            api.contextMenus.create({
              id: 'loc-' + loc.id,
              parentId: 'morph-agent-switch-location',
              title: `${loc.name} (${loc.lat}, ${loc.lng})`,
              contexts: ['all']
            });
          });
        }
      });
    });
  } catch (e) {
    console.warn(`[MorphAgent ${VERSION}] Context menu setup skipped:`, e);
  }
}

async function ensureOutOfTheBoxDefaults() {
  try {
    const existing = await api.storage.local.get(null);
    const defaults = {
      jsProtectEnabled: true,
      uaSpoofEnabled: true,
      adBlockEnabled: true,
      adBlockNetworkEnabled: true,
      adBlockCosmeticEnabled: true,
      adBlockAntiAdblockEnabled: true,
      scriptletProtectEnabled: true,
      jsonPruneAdEnabled: true,
      trackersBlockEnabled: true,
      removeTrackingParamsEnabled: true,
      hideSearchQueriesEnabled: true,
      sendDntGpcEnabled: true,
      webrtcPreventLeakEnabled: true,
      removeXClientDataEnabled: true,
      hardwareHarmonizeEnabled: true,
      webAuthnSpoofEnabled: true,
      webAuthnMode: 'harmonized',
      safetyNetSpoofEnabled: true,
      peripheralsShieldEnabled: true,
      timingShieldEnabled: true,
      mediaQuerySpoofEnabled: true,
      preferredColorScheme: 'auto',
      canvasProtectEnabled: true,
      webglProtectEnabled: true,
      audioProtectEnabled: true,
      clientRectsProtectEnabled: true,
      fontProtectEnabled: true,
      batteryProtectEnabled: true,
      mediaDrmProtectEnabled: true,
      clipboardProtectEnabled: true,
      activeCategory: existing.activeCategory || 'desktop'
    };
    const toSet = {};
    for (const [k, v] of Object.entries(defaults)) {
      if (existing[k] === undefined) toSet[k] = v;
    }
    if (!existing.identityBundle) {
      toSet.identityBundle = buildBundle(existing.selectedUA || cachedUA, existing.activeCategory || 'desktop');
    }
    if (Object.keys(toSet).length) {
      await api.storage.local.set(toSet);
    }
  } catch (e) {
    console.warn(`[MorphAgent ${VERSION}] Default seeding skipped:`, e);
  }
}

if (api.runtime.onInstalled) {
  api.runtime.onInstalled.addListener(async () => {
    await ensureOutOfTheBoxDefaults();
    await loadSettings();
    setupContextMenus();
  });
} else {
  ensureOutOfTheBoxDefaults().then(() => setupContextMenus());
}

if (api.runtime.onStartup) {
  api.runtime.onStartup.addListener(() => {
    loadSettings();
  });
}

// Rebuild context menus dynamically when custom locations change
api.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.customLocations) {
    setupContextMenus();
  }
});

if (api.commands && api.commands.onCommand) {
  api.commands.onCommand.addListener(command => {
    if (command === 'open-profile-lab' && api.tabs && api.tabs.create) {
      api.tabs.create({ url: api.runtime.getURL('spoof_test.html') });
      return;
    }
    if (!api.tabs || !api.tabs.query) return;
    api.tabs.query({ active: true, currentWindow: true }).then(tabs => {
      const tab = tabs && tabs[0];
      if (command === 'pause-shield-site') toggleSiteShield(tab);
      if (command === 'apply-current-tab') applyProfileToTab(tab);
    }).catch(() => {});
  });
}

if (api.tabs && api.tabs.onActivated) {
  api.tabs.onActivated.addListener(() => updateBadge(cachedUA, activeCategory));
}

if (api.contextMenus && api.contextMenus.onClicked) {
  api.contextMenus.onClicked.addListener((info, tab) => {
    // Quick Action: Rotate Identity Now
    if (info.menuItemId === 'morph-agent-rotate-ua') {
      rotateIdentity(tab);
      return;
    }

    // Quick Action: Reset to Default User Agent
    if (info.menuItemId === 'morph-agent-reset-ua') {
      const defaultUA = typeof navigator !== 'undefined' ? navigator.userAgent : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
      const bundle = buildBundle(defaultUA, 'desktop');
      api.storage.local.set({
        selectedUA: defaultUA,
        activeCategory: 'desktop',
        touchSpoofEnabled: false,
        maxTouchPoints: 0,
        customHardwareCores: null,
        customDeviceMemory: null,
        customWebglPreset: '',
        customScreenPreset: '',
        customArch: 'auto',
        identityBundle: bundle,
        siteIdentities: {}
      }).then(async () => {
        cachedUA = defaultUA;
        activeCategory = 'desktop';
        acceptLanguage = (bundle && bundle.acceptLanguage) || '';
        await updateDeclarativeNetRequestRules(defaultUA);
        updateBadge(defaultUA, 'desktop');
        if (api.tabs && api.tabs.reload && tab && tab.id) api.tabs.reload(tab.id);
      });
      return;
    }

    // Quick Action: Toggle Ad & Tracker Shield for this Site
    if (info.menuItemId === 'morph-agent-toggle-shield-site') {
      toggleSiteShield(tab);
      return;
    }

    if (info.menuItemId === 'morph-agent-pick-element') {
      if (tab && tab.id && api.tabs && api.tabs.sendMessage) {
        api.tabs.sendMessage(tab.id, { type: 'start-element-picker' }).catch(() => {});
      }
      return;
    }

    if (info.menuItemId === 'morph-agent-zap-element') {
      if (tab && tab.id && api.tabs && api.tabs.sendMessage) {
        api.tabs.sendMessage(tab.id, { type: 'start-element-zapper' }).catch(() => {});
      }
      return;
    }

    if (info.menuItemId === 'morph-agent-open-lab') {
      if (api.tabs && api.tabs.create) {
        api.tabs.create({ url: api.runtime.getURL('spoof_test.html') });
      }
      return;
    }

    // Quick Action: Toggle WebRTC Leak Shield
    if (info.menuItemId === 'morph-agent-toggle-webrtc') {
      api.storage.local.get(['webrtcPreventLeakEnabled']).then(res => {
        const current = res.webrtcPreventLeakEnabled !== false;
        const next = !current;
        api.storage.local.set({ webrtcPreventLeakEnabled: next }).then(() => {
          applyWebRTCLeakPolicy(next);
          if (api.tabs && api.tabs.reload && tab && tab.id) api.tabs.reload(tab.id);
        });
      });
      return;
    }

    // Check if it's a Top 10 UA click
    const uaObj = TOP_10_UAS.find(u => u.id === info.menuItemId);
    if (uaObj) {
      applyRotatedProfile(uaObj, tab);
      return;
    }

    // Check if it's a Location click
    if (typeof info.menuItemId === 'string' && info.menuItemId.startsWith('loc-')) {
      const locIdStr = info.menuItemId.replace('loc-', '');

      // Check standard locations first
      const stdLoc = STANDARD_LOCS.find(l => l.id === locIdStr);
      if (stdLoc) {
        api.storage.local.set({ geoCoords: { lat: stdLoc.lat, lng: stdLoc.lng } }).then(() => {
          if (api.tabs && api.tabs.reload && tab && tab.id) api.tabs.reload(tab.id);
        });
        return;
      }

      // Check custom locations
      const locId = parseInt(locIdStr, 10);
      api.storage.sync.get(['customLocations']).then(res => {
        const locs = res.customLocations || [];
        const loc = locs.find(l => l.id === locId);
        if (loc) {
          api.storage.local.set({ geoCoords: { lat: loc.lat, lng: loc.lng } }).then(() => {
            if (api.tabs && api.tabs.reload && tab && tab.id) api.tabs.reload(tab.id);
          });
        }
      });
      return;
    }

    // Check if it's a Proxyium page click
    if (typeof info.menuItemId === 'string' && info.menuItemId.startsWith('proxyium-tab-')) {
      const country = info.menuItemId.replace('proxyium-tab-', '');
      const targetUrl = (tab && tab.url) ? tab.url : 'https://duckduckgo.com';
      launchProxyiumUrl(targetUrl, country, true);
      return;
    }

    // Check if it's a Proxyium link click
    if (typeof info.menuItemId === 'string' && info.menuItemId.startsWith('proxyium-link-')) {
      const country = info.menuItemId.replace('proxyium-link-', '');
      const targetUrl = info.linkUrl || (tab && tab.url) || 'https://duckduckgo.com';
      launchProxyiumUrl(targetUrl, country, true);
      return;
    }

    if (info.menuItemId === 'morph-agent-settings') {
      if (api.tabs && api.tabs.create) {
        api.tabs.create({ url: api.runtime.getURL('advanced-settings.html') });
      }
    } else if (info.menuItemId === 'morph-agent-spoof-location' || info.menuItemId === 'morph-agent-block-js' || info.menuItemId === 'morph-agent-block-site') {
      if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('moz-extension://') || tab.url.startsWith('about:')) return;
      try {
        const hostname = new URL(tab.url).hostname;

        if (info.menuItemId === 'morph-agent-block-site') {
          api.storage.sync.get(['blockList', 'whiteList']).then(res => {
            const list = res.blockList || [];
            const white = res.whiteList || [];
            const existingIndex = list.findIndex(b => b.website === hostname);
            if (existingIndex === -1) {
              list.push({ id: Date.now(), website: hostname, created: new Date().toISOString() });
              const updatedWhite = white.filter(w => w.website !== hostname);
              blockList = list;
              whiteList = updatedWhite;
              api.storage.sync.set({ blockList: list, whiteList: updatedWhite }).then(async () => {
                await updateDeclarativeNetRequestRules(cachedUA);
                if (api.tabs && api.tabs.reload) api.tabs.reload(tab.id);
              });
            } else {
              list.splice(existingIndex, 1);
              blockList = list;
              api.storage.sync.set({ blockList: list }).then(async () => {
                await updateDeclarativeNetRequestRules(cachedUA);
                if (api.tabs && api.tabs.reload) api.tabs.reload(tab.id);
              });
            }
          });
        } else {
          api.storage.sync.get(['websiteRules']).then(res => {
            const rules = res.websiteRules || [];
            let rule = rules.find(r => matchesPattern(hostname, r.website) || matchesPattern(tab.url, r.website));

            if (!rule) {
              rule = {
                id: Date.now(),
                website: hostname,
                userAgent: '',
                touchPoints: 0,
                jsBlocked: false,
                jsProtected: jsProtectEnabled !== false,
                uaSpoofEnabled: uaSpoofEnabled !== false,
                geoSpoofEnabled: false
              };
              rules.push(rule);
            }

            if (info.menuItemId === 'morph-agent-spoof-location') {
              rule.geoSpoofEnabled = !rule.geoSpoofEnabled;
            } else if (info.menuItemId === 'morph-agent-block-js') {
              rule.jsBlocked = !rule.jsBlocked;
            }

            websiteRules = rules;
            api.storage.sync.set({ websiteRules: rules }).then(async () => {
              await updateDeclarativeNetRequestRules(cachedUA);
              if (api.tabs && api.tabs.reload) api.tabs.reload(tab.id);
            });
          });
        }
      } catch (e) {
        console.warn('[MorphAgent] Failed to apply site rule from context menu:', e);
      }
    }
  });
}

// Ghost Mode Alarm Listener
if (api.alarms && api.alarms.onAlarm) {
  api.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === 'ghostModeRotate') {
      const state = await api.storage.local.get('ghostModeEnabled');
      if (!state.ghostModeEnabled) return;
      const randomUA = TOP_10_UAS[Math.floor(Math.random() * TOP_10_UAS.length)];
      applyRotatedProfile(randomUA).then(() => {
        console.log(`[MorphAgent ${VERSION} Ghost Mode] Automatically rotated User Agent:`, randomUA.title);
      });
    }
  });
}
async function synchronizeGhostAlarm() {
  const state = await api.storage.local.get(['ghostModeEnabled','ghostInterval']);
  if (state.ghostModeEnabled) await api.alarms.create('ghostModeRotate', {periodInMinutes:Math.max(1, Number(state.ghostInterval) || 15)});
  else await api.alarms.clear('ghostModeRotate');
}
// Expiry is owned by the background, including after service-worker restarts.
let exceptionQueue = Promise.resolve();
function maintainExceptions(restart = false) {
  exceptionQueue = exceptionQueue.catch(() => {}).then(async () => {
    const {temporaryExceptions = []} = await api.storage.local.get('temporaryExceptions');
    const active = activeExceptions(temporaryExceptions).filter(e => !restart || e.expiresAt !== null);
    if (JSON.stringify(active) !== JSON.stringify(temporaryExceptions)) await api.storage.local.set({temporaryExceptions:active});
    await api.alarms.clear('exceptionExpiry');
    const times = active.map(e => e.expiresAt).filter(Number.isFinite);
    if (times.length) await api.alarms.create('exceptionExpiry', {when:Math.min(...times)});
    await updateDeclarativeNetRequestRules(cachedUA);
  });
  return exceptionQueue;
}
api.alarms.onAlarm.addListener(alarm => {if (alarm.name === 'exceptionExpiry') maintainExceptions();});
api.runtime.onStartup.addListener(() => maintainExceptions(true));
api.storage.onChanged.addListener((changes, area) => {if (area === 'local' && changes.temporaryExceptions) maintainExceptions();});
maintainExceptions();
