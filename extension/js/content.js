// content.js - MorphAgent Content & Cosmetic Filter Controller
// Injects stealth settings into MAIN world immediately and coordinates cosmetic/anti-adblock shields.

(function () {
  const api = typeof browser !== 'undefined' ? browser : chrome;

  // Match hostnames at domain boundaries, never arbitrary substrings.
  function matchesSite(hostname, raw) {
    let domain = String(raw || '').trim().toLowerCase().replace(/^\*:\/\//, 'https://');
    try { if (domain.includes('://')) domain = new URL(domain).hostname; } catch { return false; }
    domain = domain.replace(/^\*\./, '').replace(/\/$/, '');
    return !!domain && (hostname === domain || hostname.endsWith('.' + domain));
  }

  // A reload drops this page's extension APIs until the tab itself reloads.
  function extensionAlive() {
    try { return !!(api.runtime && api.runtime.id); } catch { return false; }
  }

  function stopPageWork() {
    consentObserver?.disconnect();
    if (cosmeticObserver) cosmeticObserver.disconnect();
    cosmeticObserver = null;
    clearTimeout(cosmeticTimer);
    clearInterval(videoTimer);
  }

  function notifyExtension(message) {
    if (!extensionAlive()) { stopPageWork(); return; }
    try {
      const pending = api.runtime.sendMessage(message);
      if (pending && typeof pending.catch === 'function') pending.catch(() => {});
    } catch { stopPageWork(); }
  }

  let protectionSettings = {};
  let siteBlocked = false;
  let activeSiteRule = null;
  let cosmeticObserver = null;
  let consentObserver;
  const rejected = new WeakSet();
  function rejectOptionalCookies() {
    // Match specific consent manager controls only. Never click a generic page button.
    const selectors = ['#onetrust-banner-sdk button#onetrust-reject-all-handler',
      '#CybotCookiebotDialog button#CybotCookiebotDialogBodyButtonDecline',
      '#didomi-host button#didomi-notice-disagree-button'];
    function reject() {
      for (const button of document.querySelectorAll(selectors.join(','))) {
        if (button.disabled || rejected.has(button) || button.form || !button.isConnected) continue;
        if (!/^(reject all( cookies)?|decline( all)?|refuse all|deny all|necessary only|use necessary cookies only|disagree and close)$/i.test(button.textContent.trim())) continue;
        rejected.add(button);
        button.click();
        consentObserver?.disconnect();
        return;
      }
    }
    consentObserver = new MutationObserver(reject);
    consentObserver.observe(document,{childList:true,subtree:true});
    const observer = consentObserver;
    setTimeout(() => observer.disconnect(),30000);
    reject();
  }
  let cosmeticTimer = null;
  let videoTimer = null;
  let countedAds = new WeakSet();

  const STEALTH_KEYS = [
    'temporaryExceptions',
    'selectedUA',
    'uaSpoofEnabled',
    'touchSpoofEnabled',
    'maxTouchPoints',
    'jsBlockEnabled',
    'jsProtectEnabled',
    'activeCategory',
    'geoSpoofEnabled',
    'geoCoords',
    'hardwareHarmonizeEnabled',
    'customHardwareCores',
    'customDeviceMemory',
    'customWebglPreset',
    'customScreenPreset',
    'customArch',
    'autoHarmonizeTzEnabled',
    'geoTimezone',
    'geoLocale',
    'adBlockEnabled',
    'adBlockCosmeticEnabled',
    'adBlockAntiAdblockEnabled',
    'adBlockWhitelist',
    'filtersState',
    'siteBlockerMatrix',
    'customFilterRulesText',
    'activeCosmeticLists', 'rejectOptionalCookies',
    'scriptletProtectEnabled',
    'jsonPruneAdEnabled',
    'trackersBlockEnabled',
    'removeTrackingParamsEnabled',
    'hideSearchQueriesEnabled',
    'sendDntGpcEnabled',
    'webrtcPreventLeakEnabled',
    'removeXClientDataEnabled',
    'timingShieldEnabled',
    'mediaQuerySpoofEnabled',
    'preferredColorScheme',
    'webAuthnSpoofEnabled',
    'webAuthnMode',
    'safetyNetSpoofEnabled',
    'peripheralsShieldEnabled',
    'canvasProtectEnabled',
    'webglProtectEnabled',
    'audioProtectEnabled',
    'clientRectsProtectEnabled',
    'fontProtectEnabled',
    'batteryProtectEnabled',
    'mediaDrmProtectEnabled',
    'clipboardProtectEnabled',
    'identityBundle',
    'customCosmeticRules',
    'siteIdentities',
    'tabPersonas'
  ];

  const DEFAULT_TRUE_FLAGS = [
    'uaSpoofEnabled',
    'jsProtectEnabled',
    'hardwareHarmonizeEnabled',
    'timingShieldEnabled',
    'mediaQuerySpoofEnabled',
    'preferredColorScheme',
    'webAuthnSpoofEnabled',
    'safetyNetSpoofEnabled',
    'peripheralsShieldEnabled',
    'canvasProtectEnabled',
    'webglProtectEnabled',
    'audioProtectEnabled',
    'clientRectsProtectEnabled',
    'fontProtectEnabled',
    'batteryProtectEnabled',
    'mediaDrmProtectEnabled',
    'clipboardProtectEnabled',
    'webrtcPreventLeakEnabled',
    'adBlockEnabled',
    'adBlockCosmeticEnabled',
    'adBlockAntiAdblockEnabled',
    'scriptletProtectEnabled',
    'jsonPruneAdEnabled',
    'removeTrackingParamsEnabled'
  ];

  function normalizeDefaults(settings) {
    const out = { ...settings };
    for (const key of DEFAULT_TRUE_FLAGS) {
      if (out[key] === undefined) out[key] = true;
    }
    if (!out.webAuthnMode) out.webAuthnMode = 'harmonized';
    if (!out.preferredColorScheme) out.preferredColorScheme = 'auto';
    if (!out.activeCategory) out.activeCategory = 'desktop';
    return out;
  }

  function applyExplicitHardwareOverrides(settings, rule, isolateGlobalHw = false) {
    if (!settings.identityBundle || typeof settings.identityBundle !== 'object') {
      settings.identityBundle = {};
    }
    if (!isolateGlobalHw) {
      if (settings.customHardwareCores && settings.customHardwareCores !== 'auto') {
        const c = parseInt(settings.customHardwareCores, 10);
        if (!isNaN(c) && c > 0) settings.identityBundle.cores = c;
      }
      if (settings.customDeviceMemory && settings.customDeviceMemory !== 'auto') {
        const m = parseFloat(settings.customDeviceMemory);
        if (!isNaN(m) && m > 0) settings.identityBundle.memory = m;
      }
    }
    if (rule && rule.hardwareCores && rule.hardwareCores !== 'auto') {
      settings.customHardwareCores = rule.hardwareCores;
      settings.identityBundle.cores = parseInt(rule.hardwareCores, 10) || settings.identityBundle.cores;
    }
    if (rule && rule.deviceMemory && rule.deviceMemory !== 'auto') {
      settings.customDeviceMemory = rule.deviceMemory;
      settings.identityBundle.memory = parseFloat(rule.deviceMemory) || settings.identityBundle.memory;
    }
  }

  // Retrieve settings and initialize stealth suite
  try { api.storage.local.get(STEALTH_KEYS).then(async (rawSettings) => {
    const settings = normalizeDefaults(rawSettings);
    const hasPersonas = rawSettings && rawSettings.tabPersonas && Object.keys(rawSettings.tabPersonas).length > 0;
    const personaReply = hasPersonas ? await api.runtime.sendMessage({ type: 'get-my-tab-persona' }).catch(() => null) : null;
    const activePersona = personaReply && personaReply.persona ? personaReply.persona : null;
    return api.storage.sync.get(['blockList', 'whiteList', 'listMode', 'websiteRules', 'siteGroups']).then((syncResult) => {
      const blockList = syncResult.blockList || [];
      const whiteList = syncResult.whiteList || [];
      const listMode = syncResult.listMode || 'blacklist';
      const websiteRules = syncResult.websiteRules || [];
      const siteGroups = syncResult.siteGroups || [];
      const currentHostname = window.location.hostname;

      let inBlacklist = false;
      for (const blockItem of blockList) {
        const pattern = blockItem.website;
        if (matchesSite(currentHostname, pattern)) {
          inBlacklist = true;
          break;
        }
      }

      let inWhitelist = false;
      for (const whiteItem of whiteList) {
        const pattern = whiteItem.website;
        if (matchesSite(currentHostname, pattern)) {
          inWhitelist = true;
          break;
        }
      }

      let shouldSpoof = true;
      if (listMode === 'blacklist' && inBlacklist) {
        shouldSpoof = false;
      } else if (listMode === 'whitelist' && !inWhitelist) {
        shouldSpoof = false;
      }

      siteBlocked = !shouldSpoof || matchesSite(currentHostname, 'proxyium.com');

      if (siteBlocked) {
        settings.uaSpoofEnabled = false;
        settings.touchSpoofEnabled = false;
        settings.jsBlockEnabled = false;
        settings.jsProtectEnabled = false;
        settings.geoSpoofEnabled = false;
        settings.hardwareHarmonizeEnabled = false;
        settings.mediaQuerySpoofEnabled = false;
        settings.timingShieldEnabled = false;
        settings.webAuthnSpoofEnabled = false;
        settings.safetyNetSpoofEnabled = false;
        settings.peripheralsShieldEnabled = false;
      } else {
        const rule = pickSiteRule(websiteRules, siteGroups, currentHostname);
        activeSiteRule = rule;
        if (rule) {
          settings.selectedUA = rule.userAgent || settings.selectedUA;
          if (rule.userAgent) {
            settings.activeCategory = /PlayStation|Xbox|Nintendo/i.test(rule.userAgent) ? 'gaming'
              : /iPad|Tablet/i.test(rule.userAgent) ? 'tablet'
              : /iPhone|Android|Mobile/i.test(rule.userAgent) ? 'mobile'
              : 'desktop';
          }
          settings.uaSpoofEnabled = settings.uaSpoofEnabled !== false && rule.uaSpoofEnabled !== false;
          settings.maxTouchPoints = rule.touchPoints !== undefined ? rule.touchPoints : settings.maxTouchPoints;
          settings.touchSpoofEnabled = rule.touchSpoofEnabled !== undefined ? !!rule.touchSpoofEnabled : settings.touchSpoofEnabled;
          settings.jsBlockEnabled = rule.jsBlocked !== undefined ? !!rule.jsBlocked : !!settings.jsBlockEnabled;
          settings.jsProtectEnabled = rule.jsProtected !== undefined ? !!rule.jsProtected : settings.jsProtectEnabled !== false;
          if (rule.mediaQuerySpoofEnabled !== undefined) settings.mediaQuerySpoofEnabled = !!rule.mediaQuerySpoofEnabled;
          if (rule.timingShieldEnabled !== undefined) settings.timingShieldEnabled = !!rule.timingShieldEnabled;
          settings.geoSpoofEnabled = rule.geoSpoofEnabled !== undefined ? !!rule.geoSpoofEnabled : !!settings.geoSpoofEnabled;
          settings.geoCoords = rule.geoCoords || settings.geoCoords;
          if (rule.identityBundle && typeof rule.identityBundle === 'object') {
            settings.identityBundle = { ...rule.identityBundle };
            if (!rule.hardwareCores || rule.hardwareCores === 'auto') settings.customHardwareCores = null;
            if (!rule.deviceMemory || rule.deviceMemory === 'auto') settings.customDeviceMemory = null;
            settings.customWebglPreset = '';
            settings.customScreenPreset = '';
            settings.customArch = 'auto';
          }
        }
        if (activePersona) {
          if (activePersona.ua) settings.selectedUA = activePersona.ua;
          if (activePersona.category) settings.activeCategory = activePersona.category;
          settings.uaSpoofEnabled = true;
          if (activePersona.identityBundle && typeof activePersona.identityBundle === 'object') {
            settings.identityBundle = { ...activePersona.identityBundle };
            settings.customWebglPreset = '';
            settings.customScreenPreset = '';
            settings.customArch = 'auto';
          }
          settings.customHardwareCores = activePersona.cores ? String(activePersona.cores) : null;
          settings.customDeviceMemory = activePersona.memory ? String(activePersona.memory) : null;
          if (activePersona.geoCoords) {
            settings.geoSpoofEnabled = true;
            settings.geoCoords = activePersona.geoCoords;
          }
          if (activePersona.geoTimezone) settings.geoTimezone = activePersona.geoTimezone;
          if (activePersona.touchPoints !== undefined) {
            settings.touchSpoofEnabled = Number(activePersona.touchPoints) > 0;
            settings.maxTouchPoints = Number(activePersona.touchPoints) || 0;
          }
        }
        const isolateGlobalHw = !!(activePersona || (rule && rule.identityBundle));
        applyExplicitHardwareOverrides(settings, rule, isolateGlobalHw);
        const stable = settings.siteIdentities && settings.siteIdentities[currentHostname];
        const expectedCores = settings.identityBundle && settings.identityBundle.cores;
        const expectedMemory = settings.identityBundle && settings.identityBundle.memory;
        const stableMatches = !isolateGlobalHw && stable && stable.ua === settings.selectedUA
          && (!expectedCores || stable.cores === expectedCores)
          && (!expectedMemory || stable.memory === expectedMemory)
          && (!settings.customWebglPreset)
          && (!settings.customScreenPreset);
        if (stableMatches && settings.identityBundle) {
          settings.identityBundle = {
            ...settings.identityBundle,
            cores: stable.cores,
            memory: stable.memory,
            screen: stable.screen || settings.identityBundle.screen,
            webgl: stable.webgl || settings.identityBundle.webgl,
            webgpu: stable.webgpu || settings.identityBundle.webgpu
          };
        } else if (settings.identityBundle && currentHostname.includes('.')) {
          notifyExtension({
            type: 'remember-identity',
            data: {
              host: currentHostname,
              bundle: {
                ua: settings.selectedUA,
                cores: settings.identityBundle.cores,
                memory: settings.identityBundle.memory,
                screen: settings.identityBundle.screen,
                webgl: settings.identityBundle.webgl,
                webgpu: settings.identityBundle.webgpu
              }
            }
          });
        }
        applyExplicitHardwareOverrides(settings, rule, isolateGlobalHw);
      }

      const exceptions = (settings.temporaryExceptions || []).filter(e => (e.expiresAt === null || e.expiresAt > Date.now()) && matchesSite(currentHostname, e.domain));
      const paused = scope => exceptions.some(e => e.scope === 'all' || e.scope === scope);
      const nativeIdentity = Object.entries(settings.siteBlockerMatrix || {}).some(([site,rule]) =>
        rule?.nativeIdentity && matchesSite(currentHostname,site));
      if (paused('fingerprint') || nativeIdentity) {
        siteBlocked = true;
        for (const key of ['uaSpoofEnabled', 'touchSpoofEnabled', 'jsProtectEnabled', 'geoSpoofEnabled', 'hardwareHarmonizeEnabled', 'mediaQuerySpoofEnabled', 'timingShieldEnabled', 'webAuthnSpoofEnabled', 'safetyNetSpoofEnabled', 'peripheralsShieldEnabled']) {
          settings[key] = false;
        }
      }
      if (paused('scripts')) settings.jsBlockEnabled = false;
      if (paused('filters')) {
        for (const key of ['removeTrackingParamsEnabled', 'hideSearchQueriesEnabled', 'sendDntGpcEnabled']) settings[key] = false;
      }
      applyProtection(settings);

      // Inject initial settings including compiled scriptlets/matrix
      window.dispatchEvent(new CustomEvent('morph-agent-update', { detail: pageSettings() }));
    });
  }).catch(() => { stopPageWork(); });
  } catch { /* Reloading the extension leaves this page without storage until it refreshes. */ }

  function pickSiteRule(rules, groups, hostname) {
    let wildcard = null;
    let specific = null;
    for (const rule of rules || []) {
      const pattern = String(rule.website || '').trim();
      if (pattern === '*') { if (!wildcard) wildcard = rule; continue; }
      if (pattern && matchesSite(hostname, pattern)) { specific = rule; break; }
    }
    if (specific) return specific;
    const group = (groups || []).find(item => (item.websites || []).some(site => matchesSite(hostname, site)));
    if (group) return { userAgent: group.userAgent, touchPoints: group.touchPoints || 0, touchSpoofEnabled: (group.touchPoints || 0) > 0, hardwareCores: group.hardwareCores, deviceMemory: group.deviceMemory, uaSpoofEnabled: true, jsProtected: true };
    return wildcard;
  }

  function stripTrackingParameters() {
    try {
      const url = new URL(window.location.href);
      const engineParams = globalThis.MorphAgentAdBlock && Array.isArray(globalThis.MorphAgentAdBlock.TRACKING_URL_PARAMS)
        ? globalThis.MorphAgentAdBlock.TRACKING_URL_PARAMS
        : [
          'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
          'fbclid', 'gclid', 'gbraid', 'wbraid', 'msclkid', 'mc_eid', 'yclid',
          '_hsenc', '_openstat', 'igshid', 'dclid', 'twclid',
          'wickedid', 'sc_clid', 'matomo_campaign', 'pk_campaign', 'gad_source'
        ];
      let changed = false;
      engineParams.forEach(param => {
        if (url.searchParams.has(param)) {
          url.searchParams.delete(param);
          changed = true;
        }
      });
      if (changed) {
        window.history.replaceState(window.history.state, '', url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '') + url.hash);
      }
    } catch (e) { }
  }

  function pageSettings() {
    const { activeCosmeticLists, customFilterRulesText, customCosmeticRules, temporaryExceptions, ...page } = protectionSettings;
    if ((temporaryExceptions || []).some(e => (e.scope === 'all' || e.scope === 'filters') &&
      (e.expiresAt === null || e.expiresAt > Date.now()) && matchesSite(location.hostname,e.domain))) page.adBlockEnabled = false;
    return JSON.stringify(page);
  }

  function applyProtection(settings) {
    protectionSettings = { ...protectionSettings, ...settings };
    const options = protectionSettings;
    const excluded = (Array.isArray(options.adBlockWhitelist) ? options.adBlockWhitelist : []).some(site => matchesSite(location.hostname, site));
    const paused = (options.temporaryExceptions || []).some(e =>
      (e.scope === 'all' || e.scope === 'filters') && (e.expiresAt === null || e.expiresAt > Date.now()) && matchesSite(location.hostname,e.domain));
    const active = options.adBlockEnabled !== false && !excluded && !paused;
    const engine = globalThis.MorphAgentAdBlock;
    const matrix = options.siteBlockerMatrix?.[location.hostname] || {};
    const hideElements = active && options.adBlockCosmeticEnabled !== false && !matrix.cosmeticDisabled;
    const customSelectors = hideElements && Array.isArray(options.customCosmeticRules)
      ? options.customCosmeticRules.filter(rule => rule && matchesSite(location.hostname, rule.domain) && typeof rule.selector === 'string' && rule.selector.length <= 200 && !/[{}<>\\]|url\s*\(|expression\s*\(/i.test(rule.selector)).map(rule => rule.selector)
      : [];
    const selectors = (active && engine) ? engine.cosmeticSelectors(options, location.hostname).concat(customSelectors) : [];
    const injections = (active && engine && typeof engine.extractPageInjections === 'function')
      ? engine.extractPageInjections(options, location.hostname)
      : { styles: [], scriptlets: [] };
    protectionSettings.__morphInjections = {
      scriptlets: injections.scriptlets || [],
      siteMatrix: (options.siteBlockerMatrix && options.siteBlockerMatrix[location.hostname]) || {}
    };
    const safeStyleRules = (hideElements ? injections.styles || [] : []).filter(s => typeof s === 'string' && s.length <= 400 && !/@import|url\s*\(\s*['"]?https?:/i.test(s));

    consentObserver?.disconnect();
    if (cosmeticObserver) cosmeticObserver.disconnect();
    clearTimeout(cosmeticTimer);
    clearInterval(videoTimer);
    document.getElementById('morph-adblock-styles')?.remove();

    if (active && options.rejectOptionalCookies && window.top === window) rejectOptionalCookies();
    if (active && options.removeTrackingParamsEnabled !== false) stripTrackingParameters();
    if (selectors.length || safeStyleRules.length) {
      const style = document.createElement('style');
      style.id = 'morph-adblock-styles';
      // Independent rules keep an unsupported selector from invalidating the rest.
      const hideCss = selectors.map(selector => `${selector} { display: none !important; }`);
      style.textContent = hideCss.concat(safeStyleRules).join('\n');
      // Keep CSS hiding independent of counting. Retire invalid query groups once.
      const groups = [];
      const probe = document.createDocumentFragment();
      for (let start = 0; start < selectors.length; start += 128) {
        const group = selectors.slice(start, start + 128).join(',');
        try { probe.querySelector(group); groups.push(group); }
        catch {
          const valid = [];
          for (const selector of selectors.slice(start, start + 128)) {
            try { probe.querySelector(selector); valid.push(selector); }
            catch { /* Unsupported in this browser. */ }
          }
          if (valid.length) groups.push(valid.join(','));
        }
      }
      const scan = () => {
        if (!extensionAlive()) { stopPageWork(); return; }
        if (!style.isConnected) (document.head || document.documentElement)?.appendChild(style);
        let count = 0;
        for (const group of groups) {
          for (const element of document.querySelectorAll(group)) {
            if (!countedAds.has(element)) { countedAds.add(element); count++; }
          }
        }
        if (count) notifyExtension({ type: 'log-ad-blocked', data: { domain: location.hostname, count, isTracker: false } });
      };
      scan();
      cosmeticObserver = new MutationObserver(() => {
        clearTimeout(cosmeticTimer);
        cosmeticTimer = setTimeout(scan, 100);
      });
      cosmeticObserver.observe(document, { childList: true, subtree: true });
    }
    if (active && !matrix.scriptletsDisabled && options.adBlockAntiAdblockEnabled !== false && engine.filterEnabled(options.filtersState, 'ads') && matchesSite(location.hostname, 'youtube.com')) {
      const skipAd = () => {
        const player = document.querySelector('#movie_player.ad-showing, #movie_player.ad-interrupting');
        if (!player) return;
        const skip = player.querySelector('.ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-skip-ad-button, .ytp-ad-skip-button-slot button');
        if (skip && !skip.disabled) skip.click();
        const video = player.querySelector('video');
        // Seek only a player explicitly marked as showing an ad. Preserve volume and speed.
        if (video && Number.isFinite(video.duration) && video.duration > 0 && video.currentTime < video.duration) {
          try { video.currentTime = video.duration; } catch { /* Some streams are not seekable. */ }
        }
      };
      skipAd();
      videoTimer = setInterval(skipAd, 500);
    }
  }

  const AD_STORAGE_KEYS = [
    'adBlockEnabled', 'adBlockCosmeticEnabled', 'adBlockAntiAdblockEnabled',
    'adBlockWhitelist', 'filtersState', 'removeTrackingParamsEnabled', 'customCosmeticRules',
    'siteBlockerMatrix', 'customFilterRulesText', 'activeCosmeticLists', 'rejectOptionalCookies', 'temporaryExceptions',
    'scriptletProtectEnabled', 'jsonPruneAdEnabled'
  ];
  const LIVE_STEALTH_KEYS = [
    'selectedUA', 'uaSpoofEnabled', 'jsProtectEnabled', 'hardwareHarmonizeEnabled',
    'customHardwareCores', 'customDeviceMemory', 'customWebglPreset', 'customScreenPreset',
    'customArch', 'identityBundle', 'geoSpoofEnabled', 'geoCoords', 'geoTimezone',
    'geoLocale', 'autoHarmonizeTzEnabled', 'webAuthnSpoofEnabled', 'webAuthnMode',
    'safetyNetSpoofEnabled', 'peripheralsShieldEnabled', 'timingShieldEnabled',
    'mediaQuerySpoofEnabled', 'preferredColorScheme', 'canvasProtectEnabled', 'webglProtectEnabled',
    'audioProtectEnabled', 'clientRectsProtectEnabled', 'fontProtectEnabled',
    'batteryProtectEnabled', 'mediaDrmProtectEnabled', 'clipboardProtectEnabled'
  ];

  try {
    api.storage.onChanged.addListener((changes, area) => {
      try {
        if (!extensionAlive()) { stopPageWork(); return; }
        if (area !== 'local') return;
        const adChanged = AD_STORAGE_KEYS.some(key => key in changes);
        const stealthChanged = LIVE_STEALTH_KEYS.some(key => key in changes);
        if (!adChanged && !stealthChanged) return;

        const updated = {};
        for (const key of AD_STORAGE_KEYS.concat(LIVE_STEALTH_KEYS)) {
          if (key in changes) updated[key] = changes[key].newValue;
        }
        if (adChanged) {
          applyProtection(updated);
          if (!siteBlocked) {
            window.dispatchEvent(new CustomEvent('morph-agent-update', { detail: pageSettings() }));
          }
        } else {
          protectionSettings = { ...protectionSettings, ...updated };
        }
        if (stealthChanged && !siteBlocked) {
          applyExplicitHardwareOverrides(protectionSettings, activeSiteRule);
          window.dispatchEvent(new CustomEvent('morph-agent-update', { detail: pageSettings() }));
        }
      } catch { stopPageWork(); }
    });
  } catch { /* The extension was reloaded before this page could subscribe. */ }

  try {
    if (extensionAlive() && api.runtime.onMessage) {
      api.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.type === 'update-settings' && message.data) {
          window.dispatchEvent(new CustomEvent('morph-agent-update', { detail: JSON.stringify(message.data) }));
        }
        if ((message.type === 'pick-element' || message.type === 'start-element-picker') && window.top === window) {
          startElementPicker();
        }
        if ((message.type === 'zap-element' || message.type === 'start-element-zapper') && window.top === window) {
          startElementZapper();
        }
        if (message.type === 'inspect-dom-items' && window.top === window) {
          const items = [];
          const pushUrl = (type, el) => {
            const raw = el.src || el.href || '';
            if (!raw || !/^https?:/i.test(raw)) return;
            try {
              const u = new URL(raw);
              items.push({ type, host: u.hostname, url: u.href });
            } catch {}
          };
          document.querySelectorAll('script[src]').forEach(el => pushUrl('script', el));
          document.querySelectorAll('iframe[src]').forEach(el => pushUrl('sub_frame', el));
          document.querySelectorAll('img[src]').forEach(el => pushUrl('image', el));
          document.querySelectorAll('video[src], audio[src], source[src]').forEach(el => pushUrl('media', el));
          sendResponse({ host: location.hostname, items: items.slice(0, 80) });
        }
      });
    }
  } catch { /* Messaging is unavailable after an extension reload. */ }

  // Telemetry Bridge: Listen for threats detected by inject.js and forward to background script
  window.addEventListener('morph-threat-detected', (e) => {
    if (e.detail && e.detail.type) {
      notifyExtension({ type: 'log-threat', data: e.detail });
    }
  });


  function selectorFor(element, ignoreEls = []) {
    if (!(element instanceof Element) || ignoreEls.includes(element)) return '';
    if (element.id && /^[A-Za-z][\w-]*$/.test(element.id)) {
      const id = '#' + CSS.escape(element.id);
      try { if (document.querySelectorAll(id).length === 1) return id; } catch { /* Keep walking. */ }
    }
    const parts = [];
    let node = element;
    while (node && node.nodeType === 1 && node !== document.body && parts.length < 4) {
      let part = node.tagName.toLowerCase();
      const classes = [...node.classList].filter(name => /^[A-Za-z][\w-]*$/.test(name)).slice(0, 2);
      if (classes.length) part += classes.map(name => '.' + CSS.escape(name)).join('');
      const parent = node.parentElement;
      if (parent) {
        const siblings = [...parent.children].filter(child => child.tagName === node.tagName);
        if (siblings.length > 1) part += `:nth-of-type(${siblings.indexOf(node) + 1})`;
      }
      parts.unshift(part);
      node = parent;
    }
    return parts.join(' > ');
  }

  function startElementZapper() {
    if (document.getElementById('morph-element-zapper')) return;
    document.getElementById('morph-element-picker')?.remove();
    document.getElementById('morph-element-picker-bar')?.remove();
    const box = document.createElement('div');
    box.id = 'morph-element-zapper';
    box.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:2147483646;border:2px solid #f59e0b;background:rgba(245,158,11,0.18);transition:all 60ms ease;';
    const bar = document.createElement('div');
    bar.id = 'morph-element-zapper-bar';
    bar.style.cssText = 'position:fixed;bottom:14px;right:14px;z-index:2147483647;background:#141418;color:#fff;border:1px solid #f59e0b;border-radius:10px;padding:8px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 10px 28px rgba(0,0,0,0.55);font:600 12px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;';
    const msg = document.createElement('span');
    msg.textContent = 'ZAPPER: Click any element to remove it instantly (Esc to exit)';
    const exitBtn = document.createElement('button');
    exitBtn.type = 'button';
    exitBtn.textContent = 'Exit';
    exitBtn.style.cssText = 'background:#2a2a32;color:#fff;border:1px solid #444;border-radius:6px;padding:3px 9px;cursor:pointer;font:inherit;';
    bar.append(msg, exitBtn);
    document.documentElement.append(box, bar);

    const stop = () => {
      document.removeEventListener('mousemove', move, true);
      document.removeEventListener('click', zap, true);
      document.removeEventListener('keydown', cancel, true);
      box.remove();
      bar.remove();
    };
    exitBtn.addEventListener('click', (e) => { e.stopPropagation(); stop(); });
    const move = event => {
      const target = event.target;
      if (!(target instanceof Element) || bar.contains(target) || target === box || target === document.documentElement || target === document.body) return;
      const rect = target.getBoundingClientRect();
      box.style.left = rect.left + 'px';
      box.style.top = rect.top + 'px';
      box.style.width = rect.width + 'px';
      box.style.height = rect.height + 'px';
    };
    const zap = event => {
      const target = event.target;
      if (bar.contains(target)) return;
      event.preventDefault();
      event.stopPropagation();
      if (target instanceof Element && target !== document.documentElement && target !== document.body) {
        target.style.setProperty('display', 'none', 'important');
        target.style.setProperty('visibility', 'hidden', 'important');
        target.setAttribute('data-morph-zapped', '1');
        notifyExtension({ type: 'log-ad-blocked', data: { domain: location.hostname, count: 1, isTracker: false, category: 'cosmetic' } });
      }
    };
    const cancel = event => { if (event.key === 'Escape') stop(); };
    document.addEventListener('mousemove', move, true);
    document.addEventListener('click', zap, true);
    document.addEventListener('keydown', cancel, true);
  }

  function startElementPicker() {
    if (document.getElementById('morph-element-picker')) return;
    document.getElementById('morph-element-zapper')?.remove();
    document.getElementById('morph-element-zapper-bar')?.remove();
    const box = document.createElement('div');
    box.id = 'morph-element-picker';
    box.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:2147483646;border:2px solid #ff0b2a;background:rgba(255,11,42,0.16);transition:all 50ms ease;';
    const bar = document.createElement('div');
    bar.id = 'morph-element-picker-bar';
    bar.style.cssText = 'position:fixed;bottom:14px;right:14px;z-index:2147483647;width:min(440px,92vw);background:#121318;color:#f5f5f7;border:1px solid #ff0b2a;border-radius:12px;padding:12px;box-shadow:0 14px 36px rgba(0,0,0,0.6);font:12px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;';

    const title = document.createElement('div');
    title.style.cssText = 'font-weight:700;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;';
    const titleText = document.createElement('span');
    titleText.textContent = 'MorphAgent Picker — Click page element to lock';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = 'Esc';
    closeBtn.style.cssText = 'background:#23242c;color:#cbd5e1;border:1px solid #3f3f4a;border-radius:6px;padding:2px 8px;cursor:pointer;font-size:11px;';
    title.append(titleText, closeBtn);

    const input = document.createElement('input');
    input.id = 'morph-picker-selector';
    input.type = 'text';
    input.placeholder = 'Hover and click any element...';
    input.style.cssText = 'width:100%;box-sizing:border-box;background:#0a0b0e;color:#f8fafc;border:1px solid #2e303c;border-radius:7px;padding:7px 9px;font:11.5px ui-monospace,SFMono-Regular,monospace;margin-bottom:8px;';

    const row = document.createElement('div');
    row.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;';
    const mkBtn = (text, bg, border) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.style.cssText = `background:${bg};color:#fff;border:1px solid ${border};border-radius:7px;padding:5px 10px;cursor:pointer;font-weight:600;font-size:11px;`;
      return b;
    };
    const widenBtn = mkBtn('Widen ▲', '#22242e', '#383b4a');
    const narrowBtn = mkBtn('Narrow ▼', '#22242e', '#383b4a');
    const blockSrcBtn = mkBtn('Block Domain', '#2c1820', '#7f1d1d');
    blockSrcBtn.style.display = 'none';
    const previewBtn = mkBtn('Preview', '#22242e', '#383b4a');
    const hideBtn = mkBtn('Hide Element', '#d90429', '#ff2a4b');
    row.append(widenBtn, narrowBtn, previewBtn, blockSrcBtn, hideBtn);

    bar.append(title, input, row);
    document.documentElement.append(box, bar);

    let lockedEl = null;
    let stack = [];
    let detectedSrcHost = '';

    const highlight = (el) => {
      if (!(el instanceof Element) || bar.contains(el) || el === box) return;
      const rect = el.getBoundingClientRect();
      box.style.left = rect.left + 'px';
      box.style.top = rect.top + 'px';
      box.style.width = rect.width + 'px';
      box.style.height = rect.height + 'px';
      input.value = selectorFor(el, [box, bar]);
      const srcEl = el.matches('[src],[href]') ? el : el.querySelector('[src],[href]');
      detectedSrcHost = '';
      if (srcEl) {
        try {
          const u = new URL(srcEl.src || srcEl.href, location.href);
          if (u.hostname && u.hostname !== location.hostname) detectedSrcHost = u.hostname;
        } catch {}
      }
      if (detectedSrcHost) {
        blockSrcBtn.textContent = `Block ${detectedSrcHost}`;
        blockSrcBtn.style.display = 'inline-block';
      } else {
        blockSrcBtn.style.display = 'none';
      }
    };

    let preview;
    function clearPreview() {
      preview?.remove();
      preview = null;
      previewBtn.textContent = 'Preview';
      box.style.visibility = '';
    }
    function checkedSelector() {
      const selector = input.value.trim();
      if (!selector || selector.length > 200 || /[{}<>\\]|url\s*\(|expression\s*\(/i.test(selector)) return;
      try {
        const matches = [...document.querySelectorAll(selector)];
        if (!matches.length || matches.some(el => el.contains(bar) || bar.contains(el) || el === box)) return;
        return selector;
      } catch { return; }
    }
    previewBtn.onclick = () => {
      if (preview) { clearPreview(); return; }
      const selector = checkedSelector();
      if (!selector) { titleText.textContent = 'Select a valid page element first'; return; }
      preview = document.createElement('style');
      preview.textContent = selector + ' {display:none!important}';
      document.documentElement.append(preview);
      previewBtn.textContent = 'Undo preview';
      box.style.visibility = 'hidden';
    };
    input.oninput = clearPreview;
    const stop = () => {
      clearPreview();
      document.removeEventListener('mousemove', move, true);
      document.removeEventListener('click', choose, true);
      document.removeEventListener('keydown', cancel, true);
      box.remove();
      bar.remove();
    };
    closeBtn.addEventListener('click', stop);

    const move = event => {
      if (lockedEl || preview) return;
      const target = event.target;
      if (!(target instanceof Element) || bar.contains(target)) return;
      highlight(target);
    };
    const choose = event => {
      if (bar.contains(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      const target = event.target;
      if (!(target instanceof Element)) return;
      clearPreview();
      lockedEl = target;
      stack = [target];
      titleText.textContent = 'Target Locked — Adjust selector or Hide';
      highlight(target);
    };
    widenBtn.addEventListener('click', () => {
      clearPreview();
      if (lockedEl && lockedEl.parentElement && lockedEl.parentElement !== document.documentElement) {
        lockedEl = lockedEl.parentElement;
        stack.push(lockedEl);
        highlight(lockedEl);
      }
    });
    narrowBtn.addEventListener('click', () => {
      clearPreview();
      if (stack.length > 1) {
        stack.pop();
        lockedEl = stack[stack.length - 1];
        highlight(lockedEl);
      }
    });
    blockSrcBtn.addEventListener('click', () => {
      if (!detectedSrcHost) return;
      notifyExtension({
        type: 'set-item-firewall-rule',
        data: { scopeHost: location.hostname, targetType: 'domain', target: detectedSrcHost, resourceType: '*', action: 'block' }
      });
      if (lockedEl) lockedEl.style.setProperty('display', 'none', 'important');
      stop();
    });
    hideBtn.addEventListener('click', async () => {
      const selector = checkedSelector();
      if (!selector) { titleText.textContent = 'Select a valid page element first'; return; }
      hideBtn.disabled = true;
      try {
        const result = await api.runtime.sendMessage({type:'save-cosmetic-rule',data:{domain:location.hostname,selector}});
        if (!result?.success) throw Error();
        stop();
      } catch {
        titleText.textContent = 'Could not save this rule';
        hideBtn.disabled = false;
      }
    });
    const cancel = event => { if (event.key === 'Escape') stop(); };
    document.addEventListener('mousemove', move, true);
    document.addEventListener('click', choose, true);
    document.addEventListener('keydown', cancel, true);
  }

  // =========================================================================
  // Proxyium Anonymous Web Tunnel Engine
  // =========================================================================
  if (window.location.hostname.includes('proxyium.com')) {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const morphTarget = urlParams.get('morph_url');
      const morphCountry = urlParams.get('morph_country') || 'pl';

      if (morphTarget) {
        let attempts = 0;
        const maxAttempts = 50;

        const executeProxyiumTunnel = () => {
          attempts++;
          const form = document.getElementById('web_proxy_form');
          const input = document.getElementById('unique-form-control');
          const countrySelect = document.getElementById('proxy_country');
          const submitBtn = document.getElementById('unique-btn-blue');

          if (form && input) {
            // Render sleek HUD notification
            if (document.body && !document.getElementById('morph-proxy-tunnel-badge')) {
              const badge = document.createElement('div');
              badge.id = 'morph-proxy-tunnel-badge';
              badge.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);background:#181818;color:#ffffff;border:1px solid #ff0b2a;box-shadow:0 4px 20px rgba(255,11,42,0.4);border-radius:8px;padding:10px 18px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:12px;z-index:9999999;display:flex;align-items:center;gap:10px;pointer-events:none;';
              const dotEl = document.createElement('span');
              dotEl.style.cssText = 'display:inline-block;width:8px;height:8px;background:#ff0b2a;border-radius:50%;box-shadow:0 0 8px #ff0b2a;';
              const labelEl = document.createElement('span');
              labelEl.style.cssText = 'font-weight:700;letter-spacing:0.5px;color:#ff0b2a;';
              labelEl.textContent = 'MORPHAGENT TUNNEL:';
              const targetEl = document.createElement('span');
              targetEl.style.cssText = 'font-weight:600;color:#fff;';
              targetEl.textContent = morphTarget;
              const countryEl = document.createElement('span');
              countryEl.style.cssText = 'color:#10b981;font-weight:600;';
              countryEl.textContent = morphCountry.toUpperCase();
              badge.append(dotEl, labelEl, document.createTextNode(' Connecting anonymously to '), targetEl, document.createTextNode(' via '), countryEl, document.createTextNode(' exit node...'));
              document.body.appendChild(badge);
            }

            input.value = morphTarget;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));

            if (countrySelect && morphCountry) {
              countrySelect.value = morphCountry;
              countrySelect.dispatchEvent(new Event('change', { bubbles: true }));
              const niceOption = document.querySelector(`.nice-select .option[data-value="${morphCountry}"]`);
              if (niceOption) {
                niceOption.click();
              }
            }

            // Clean query parameters from address bar to prevent reload loop
            try {
              const cleanUrl = window.location.origin + window.location.pathname;
              window.history.replaceState({}, document.title, cleanUrl);
            } catch (e) { }

            setTimeout(() => {
              if (submitBtn) {
                submitBtn.click();
              } else {
                form.submit();
              }
            }, 60);
          } else if (attempts < maxAttempts) {
            setTimeout(executeProxyiumTunnel, 60);
          }
        };

        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', executeProxyiumTunnel);
        } else {
          executeProxyiumTunnel();
        }
      }
    } catch (e) {
      console.warn('[MorphAgent] Proxyium auto-tunnel initialization failed:', e);
    }
  }
})();
