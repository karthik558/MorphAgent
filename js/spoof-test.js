document.addEventListener('DOMContentLoaded', () => {
  const api = window.morphApi || window.browser || window.chrome;
  const identity = globalThis.MorphIdentity;
  const profilesData = window.profiles || window.profilesStructured || {};
  const browserTypes = window.browserTypes || {
    all: { name: 'All Browsers', patterns: [] },
    chrome: { name: 'Google Chrome', patterns: ['Chrome', 'CriOS'] },
    firefox: { name: 'Mozilla Firefox', patterns: ['Firefox', 'FxiOS'] },
    safari: { name: 'Safari', patterns: ['Safari'] },
    edge: { name: 'Microsoft Edge', patterns: ['Edg', 'EdgiOS', 'EdgA'] }
  };

  // DOM helpers
  const $ = id => document.getElementById(id);
  const el = {
    themeToggle: $('themeToggle'),
    closeBtn: $('closeBtn'),
    targetTab: $('lab-target-tab'),
    inspectBtn: $('profile-diff-run'),
    openTargetBtn: $('lab-open-target-btn'),
    banner: $('lab-inconsistency-banner'),
    bannerTitle: $('lab-banner-title'),
    bannerDesc: $('lab-banner-desc'),
    bannerPill: $('lab-banner-pill'),
    autofixBtn: $('lab-autofix-btn'),
    applyBtn: $('lab-apply-btn'),
    autoReload: $('lab-auto-reload'),
    statusPill: $('lab-status-pill'),
    categorySelect: $('lab-category-select'),
    platformSelect: $('lab-platform-select'),
    browserSelect: $('lab-browser-select'),
    profileSelect: $('lab-profile-select'),
    customUaInput: $('lab-custom-ua'),
    coresSelect: $('lab-cores-select'),
    memorySelect: $('lab-memory-select'),
    archSelect: $('lab-arch-select'),
    webglSelect: $('lab-webgl-select'),
    screenSelect: $('lab-screen-select'),
    tzSelect: $('lab-tz-select'),
    webauthnSelect: $('lab-webauthn-select'),
    uaEnabled: $('lab-ua-enabled'),
    jsProtectEnabled: $('lab-js-protect-enabled'),
    hwHarmonize: $('lab-hw-harmonize'),
    safetynetEnabled: $('lab-safetynet-enabled'),
    touchSpoof: $('lab-touch-spoof'),
    geoTzEnabled: $('lab-geo-tz-enabled'),
    webglEnabled: $('lab-webgl-enabled'),
    canvasEnabled: $('lab-canvas-enabled'),
    privacyApisEnabled: $('lab-privacy-apis-enabled'),
    parityOverallPill: $('parity-overall-pill'),
    parityBody: $('parity-matrix-body'),
    profileDiff: $('profile-diff'),
    webauthnOut: $('webauthn-out'),
    safetynetOut: $('safetynet-out'),
    hwOut: $('hw'),
    webglOut: $('webgl'),
    tzOut: $('tz'),
    canvasOut: $('canvas'),
    screenOut: $('screen-info'),
    mediaOut: $('media-out'),
    drmOut: $('drm-out'),
    batteryOut: $('battery-out'),
    networkOut: $('network-out'),
    domOut: $('dom-out'),
    fontOut: $('font-out'),
    pills: {
      webauthn: $('pill-webauthn'),
      safetynet: $('pill-safetynet'),
      hw: $('pill-hw'),
      webgl: $('pill-webgl'),
      tz: $('pill-tz'),
      canvas: $('pill-canvas'),
      screen: $('pill-screen'),
      media: $('pill-media'),
      drm: $('pill-drm'),
      battery: $('pill-battery'),
      network: $('pill-network'),
      dom: $('pill-dom'),
      font: $('pill-font')
    }
  };

  // ------------------------------------------
  // Theme & Navigation Chrome
  // ------------------------------------------
  function applyLabTheme(isDark) {
    document.documentElement.classList.toggle('dark-mode', isDark);
    document.documentElement.classList.toggle('light-mode', !isDark);
    document.body.classList.toggle('dark-mode', isDark);
    document.body.classList.toggle('light-mode', !isDark);
  }

  if (api && api.storage && api.storage.local) {
    api.storage.local.get(['theme']).then(data => {
      if (data && data.theme === 'light') applyLabTheme(false);
      else if (data && !data.theme && !window.matchMedia('(prefers-color-scheme: dark)').matches) applyLabTheme(false);
      else applyLabTheme(true);
    }).catch(() => applyLabTheme(true));
  }

  if (el.themeToggle) {
    el.themeToggle.addEventListener('click', () => {
      const isDark = !document.body.classList.contains('dark-mode');
      applyLabTheme(isDark);
      if (api && api.storage && api.storage.local) {
        api.storage.local.set({ theme: isDark ? 'dark' : 'light' }).catch(() => {});
      }
    });
  }

  if (el.closeBtn) {
    el.closeBtn.addEventListener('click', () => window.close());
  }

  const tabButtons = document.querySelectorAll('.sidebar-link[data-lab-tab]');
  const tabSections = document.querySelectorAll('#lab-main-content .settings-section');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      tabSections.forEach(s => s.classList.remove('active-section'));
      btn.classList.add('active');
      const target = $(btn.dataset.labTab);
      if (target) target.classList.add('active-section');
    });
  });

  const TIMEZONE_COORDS = {
    'America/New_York': { lat: 40.7128, lng: -74.0060 },
    'America/Los_Angeles': { lat: 34.0522, lng: -118.2437 },
    'Europe/London': { lat: 51.5074, lng: -0.1278 },
    'Europe/Berlin': { lat: 52.5200, lng: 13.4050 },
    'Asia/Tokyo': { lat: 35.6762, lng: 139.6503 },
    'Asia/Singapore': { lat: 1.3521, lng: 103.8198 },
    'Asia/Kolkata': { lat: 28.6139, lng: 77.2090 },
    'UTC': { lat: 51.4779, lng: 0.0015 }
  };

  if (el.tzSelect && el.geoTzEnabled) {
    el.tzSelect.addEventListener('change', () => {
      if (el.tzSelect.value && el.tzSelect.value !== 'auto') {
        el.geoTzEnabled.checked = true;
      }
    });
    el.geoTzEnabled.addEventListener('change', () => {
      if (!el.geoTzEnabled.checked && el.tzSelect.value !== 'auto') {
        el.tzSelect.value = 'auto';
      }
    });
  }

  // ------------------------------------------
  // Helpers
  // ------------------------------------------
  function setStatus(text, tone = 'muted') {
    if (!el.statusPill) return;
    el.statusPill.textContent = text;
    el.statusPill.className = `parity-pill ${tone}`;
  }

  function setCard(container, text, pillEl, pillText, tone) {
    if (container) {
      if (container.tagName === 'PRE') {
        container.textContent = text;
      } else {
        const pre = container.querySelector('pre') || document.createElement('pre');
        pre.textContent = text;
        if (!pre.parentElement) {
          container.textContent = '';
          container.appendChild(pre);
        }
      }
    }
    if (pillEl) {
      pillEl.textContent = pillText;
      pillEl.className = `parity-pill ${tone}`;
    }
  }

  function inferCategoryFromUa(ua, fallback = 'desktop') {
    const v = String(ua || '');
    if (!v) return fallback || 'desktop';
    if (/PlayStation|Xbox|Nintendo/i.test(v)) return 'gaming';
    if (/iPad|Tablet/i.test(v)) return 'tablet';
    if (/iPhone|Mobile|Android/i.test(v)) return 'mobile';
    return 'desktop';
  }

  function isRealProfileUa(ua) {
    return !!ua && !/HeadlessChrome/i.test(ua);
  }

  function expectedTzFromSettings(stored) {
    if (!stored || !stored.geoSpoofEnabled || stored.autoHarmonizeTzEnabled === false) return null;
    if (stored.geoTimezone && stored.geoTimezone !== 'auto') return stored.geoTimezone;
    const coords = stored.geoCoords || { lat: 40.7128, lng: -74.006 };
    const lat = Number(coords.lat);
    const lng = Number(coords.lng);
    if (lat >= 24 && lat <= 48 && lng >= -85 && lng <= -65) return 'America/New_York';
    if (lat >= 30 && lat <= 50 && lng >= -125 && lng <= -115) return 'America/Los_Angeles';
    if (lat >= 26 && lat <= 50 && lng >= -105 && lng < -85) return 'America/Chicago';
    if (lat >= 49 && lat <= 60 && lng >= -8 && lng <= 2) return 'Europe/London';
    if (lat >= 42 && lat <= 52 && lng >= -5 && lng <= 9) return 'Europe/Paris';
    if (lat >= 47 && lat <= 55 && lng >= 6 && lng <= 15) return 'Europe/Berlin';
    if (lat >= 30 && lat <= 46 && lng >= 128 && lng <= 146) return 'Asia/Tokyo';
    if (lat >= 1 && lat <= 2 && lng >= 103 && lng <= 105) return 'Asia/Singapore';
    if (lat >= -40 && lat <= -25 && lng >= 140 && lng <= 155) return 'Australia/Sydney';
    if (lat >= 22 && lat <= 27 && lng >= 51 && lng <= 57) return 'Asia/Dubai';
    if (lat >= 8 && lat <= 36 && lng >= 68 && lng <= 90) return 'Asia/Kolkata';
    return 'UTC';
  }

  // ------------------------------------------
  // Cascading Profile Catalog Pickers
  // ------------------------------------------
  function populateCategories(selectedCat) {
    if (!el.categorySelect) return;
    const keys = Object.keys(profilesData);
    el.categorySelect.replaceChildren(...keys.map(k => {
      const opt = document.createElement('option');
      opt.value = k;
      opt.textContent = (profilesData[k] && profilesData[k].name) || k;
      return opt;
    }));
    if (selectedCat && keys.includes(selectedCat)) el.categorySelect.value = selectedCat;
    else if (keys.length) el.categorySelect.value = keys[0];
  }

  function populatePlatforms(catKey, selectedPlat) {
    if (!el.platformSelect) return;
    const platforms = (profilesData[catKey] && profilesData[catKey].platforms) || {};
    const keys = Object.keys(platforms);
    el.platformSelect.replaceChildren(...keys.map(k => {
      const opt = document.createElement('option');
      opt.value = k;
      opt.textContent = platforms[k].name || k;
      return opt;
    }));
    if (selectedPlat && keys.includes(selectedPlat)) el.platformSelect.value = selectedPlat;
    else if (keys.length) el.platformSelect.value = keys[0];
  }

  function populateBrowsers(platKey, selectedBrowser) {
    if (!el.browserSelect) return;
    const keys = Object.keys(browserTypes).filter(k => {
      const b = browserTypes[k];
      return !b.platforms || b.platforms.includes('all') || b.platforms.includes(platKey);
    });
    el.browserSelect.replaceChildren(...keys.map(k => {
      const opt = document.createElement('option');
      opt.value = k;
      opt.textContent = browserTypes[k].name || k;
      return opt;
    }));
    if (selectedBrowser && keys.includes(selectedBrowser)) el.browserSelect.value = selectedBrowser;
    else if (keys.length) el.browserSelect.value = keys[0];
  }

  function populateProfiles(catKey, platKey, browserKey, selectedIdx) {
    if (!el.profileSelect) return;
    const plat = profilesData[catKey] && profilesData[catKey].platforms && profilesData[catKey].platforms[platKey];
    const allVariants = (plat && Array.isArray(plat.variants)) ? plat.variants : [];
    const filterDef = browserTypes[browserKey];
    const filtered = allVariants.map((v, idx) => ({ v, idx })).filter(({ v }) => {
      if (!filterDef || !filterDef.patterns || !filterDef.patterns.length) return true;
      return filterDef.patterns.some(pat => String(v.ua || '').includes(pat));
    });
    const list = filtered.length ? filtered : allVariants.map((v, idx) => ({ v, idx }));
    el.profileSelect.replaceChildren(...list.map(({ v, idx }) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = v.name;
      return opt;
    }));
    if (selectedIdx !== undefined && list.some(item => String(item.idx) === String(selectedIdx))) {
      el.profileSelect.value = String(selectedIdx);
    } else if (list.length) {
      el.profileSelect.value = String(list[0].idx);
    }
  }

  function findProfileMatch(ua) {
    if (!ua) return null;
    for (const [catKey, cat] of Object.entries(profilesData)) {
      for (const [platKey, plat] of Object.entries((cat && cat.platforms) || {})) {
        const idx = (plat.variants || []).findIndex(v => v.ua === ua);
        if (idx >= 0) return { catKey, platKey, idx, variant: plat.variants[idx] };
      }
    }
    return null;
  }

  function getSelectedVariant() {
    const catKey = el.categorySelect && el.categorySelect.value;
    const platKey = el.platformSelect && el.platformSelect.value;
    const idx = parseInt((el.profileSelect && el.profileSelect.value) || '0', 10);
    const plat = profilesData[catKey] && profilesData[catKey].platforms && profilesData[catKey].platforms[platKey];
    return (plat && plat.variants && plat.variants[idx]) || null;
  }

  function syncPickerToVariant(syncTouchAndUa = true) {
    const v = getSelectedVariant();
    if (!v) return;
    if (syncTouchAndUa && el.customUaInput) {
      el.customUaInput.value = v.ua || '';
    }
    if (syncTouchAndUa && el.touchSpoof) {
      const isTouch = (v.touchPoints || 0) > 0 || el.categorySelect.value === 'mobile' || el.categorySelect.value === 'tablet';
      el.touchSpoof.checked = isTouch;
    }
  }

  if (el.categorySelect) {
    el.categorySelect.addEventListener('change', () => {
      populatePlatforms(el.categorySelect.value);
      populateBrowsers(el.platformSelect.value, 'all');
      populateProfiles(el.categorySelect.value, el.platformSelect.value, el.browserSelect.value);
      syncPickerToVariant(true);
    });
  }
  if (el.platformSelect) {
    el.platformSelect.addEventListener('change', () => {
      populateBrowsers(el.platformSelect.value, el.browserSelect.value);
      populateProfiles(el.categorySelect.value, el.platformSelect.value, el.browserSelect.value);
      syncPickerToVariant(true);
    });
  }
  if (el.browserSelect) {
    el.browserSelect.addEventListener('change', () => {
      populateProfiles(el.categorySelect.value, el.platformSelect.value, el.browserSelect.value);
      syncPickerToVariant(true);
    });
  }
  if (el.profileSelect) {
    el.profileSelect.addEventListener('change', () => syncPickerToVariant(true));
  }

  // ------------------------------------------
  // Load & Sync Configurator Form State
  // ------------------------------------------
  const CONFIG_KEYS = [
    'selectedUA', 'uaSpoofEnabled', 'jsProtectEnabled', 'activeCategory',
    'hardwareHarmonizeEnabled', 'customHardwareCores', 'customDeviceMemory',
    'customWebglPreset', 'customScreenPreset', 'customArch',
    'touchSpoofEnabled', 'maxTouchPoints',
    'geoSpoofEnabled', 'geoCoords', 'geoTimezone', 'geoLocale', 'autoHarmonizeTzEnabled',
    'webAuthnSpoofEnabled', 'webAuthnMode', 'safetyNetSpoofEnabled', 'peripheralsShieldEnabled',
    'webglProtectEnabled', 'canvasProtectEnabled', 'audioProtectEnabled',
    'batteryProtectEnabled', 'mediaDrmProtectEnabled', 'webrtcPreventLeakEnabled',
    'clientRectsProtectEnabled', 'fontProtectEnabled', 'timingShieldEnabled', 'mediaQuerySpoofEnabled',
    'identityBundle', 'uiState'
  ];

  async function hydrateConfigurator(stored) {
    const s = stored || {};
    const match = findProfileMatch(s.selectedUA);
    const uiCat = match ? match.catKey : (s.uiState && s.uiState.category) || s.activeCategory || 'desktop';
    const uiPlat = match ? match.platKey : (s.uiState && s.uiState.platform) || undefined;
    const uiBrowser = (s.uiState && s.uiState.browserType) || 'all';
    const uiIdx = match ? match.idx : (s.uiState && s.uiState.profileIndex);

    populateCategories(uiCat);
    populatePlatforms(el.categorySelect.value, uiPlat);
    populateBrowsers(el.platformSelect.value, uiBrowser);
    populateProfiles(el.categorySelect.value, el.platformSelect.value, el.browserSelect.value, uiIdx);

    if (el.customUaInput) {
      el.customUaInput.value = s.selectedUA || '';
    }
    if (el.coresSelect) el.coresSelect.value = s.customHardwareCores ? String(s.customHardwareCores) : 'auto';
    if (el.memorySelect) el.memorySelect.value = s.customDeviceMemory ? String(s.customDeviceMemory) : 'auto';
    if (el.archSelect) el.archSelect.value = s.customArch || 'auto';
    if (el.webglSelect) el.webglSelect.value = s.customWebglPreset || '';
    if (el.screenSelect) el.screenSelect.value = s.customScreenPreset || '';
    if (el.tzSelect) el.tzSelect.value = s.geoTimezone || 'auto';
    if (el.webauthnSelect) {
      el.webauthnSelect.value = s.webAuthnSpoofEnabled === false ? 'disabled' : (s.webAuthnMode || 'harmonized');
    }

    if (el.uaEnabled) el.uaEnabled.checked = s.uaSpoofEnabled !== false;
    if (el.jsProtectEnabled) el.jsProtectEnabled.checked = s.jsProtectEnabled !== false;
    if (el.hwHarmonize) el.hwHarmonize.checked = s.hardwareHarmonizeEnabled !== false;
    if (el.safetynetEnabled) el.safetynetEnabled.checked = s.safetyNetSpoofEnabled !== false;
    if (el.touchSpoof) el.touchSpoof.checked = !!s.touchSpoofEnabled;
    if (el.geoTzEnabled) el.geoTzEnabled.checked = !!(s.geoSpoofEnabled && s.autoHarmonizeTzEnabled !== false);
    if (el.webglEnabled) el.webglEnabled.checked = s.webglProtectEnabled !== false;
    if (el.canvasEnabled) el.canvasEnabled.checked = s.canvasProtectEnabled !== false && s.clientRectsProtectEnabled !== false;
    if (el.privacyApisEnabled) {
      el.privacyApisEnabled.checked = s.audioProtectEnabled !== false && s.batteryProtectEnabled !== false && s.mediaDrmProtectEnabled !== false;
    }
  }

  // ------------------------------------------
  // Tab Helpers
  // ------------------------------------------
  async function populateTargetTabs() {
    if (!el.targetTab || !api || !api.tabs) return [];
    const allTabs = await api.tabs.query({});
    const webTabs = (allTabs || []).filter(t => t && t.id && /^https?:/i.test(t.url || ''));
    const prev = el.targetTab.value;
    el.targetTab.textContent = '';
    if (!webTabs.length) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'No HTTP/HTTPS website tab open';
      el.targetTab.appendChild(opt);
      return [];
    }
    webTabs.forEach(t => {
      const opt = document.createElement('option');
      opt.value = String(t.id);
      let host = t.url;
      try { host = new URL(t.url).hostname; } catch {}
      opt.textContent = `${host} — ${(t.title || t.url).slice(0, 48)}`;
      el.targetTab.appendChild(opt);
    });
    if (prev && webTabs.some(t => String(t.id) === prev)) {
      el.targetTab.value = prev;
    } else {
      el.targetTab.value = String(webTabs[0].id);
    }
    return webTabs;
  }

  async function waitForTabReload(tabId, timeoutMs = 4000) {
    if (!api || !api.tabs || !tabId) return;
    await new Promise(resolve => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        try { api.tabs.onUpdated.removeListener(onUpdated); } catch {}
        clearTimeout(timer);
        setTimeout(resolve, 250);
      };
      const onUpdated = (id, info) => {
        if (id === tabId && info.status === 'complete') finish();
      };
      const timer = setTimeout(finish, timeoutMs);
      try { api.tabs.onUpdated.addListener(onUpdated); } catch {}
      try {
        const res = api.tabs.reload(tabId);
        if (res && typeof res.catch === 'function') res.catch(finish);
      } catch {
        finish();
      }
    });
  }

  // ------------------------------------------
  // Apply Spoof Settings / Auto-Fix Inconsistencies
  // ------------------------------------------
  async function applySpoofSettings({ autoFix = false } = {}) {
    if (!api || !api.storage || !api.storage.local) return;
    setStatus(autoFix ? 'Harmonizing...' : 'Applying...', 'muted');

    const stored = await api.storage.local.get(CONFIG_KEYS);
    let finalUA = (el.customUaInput && el.customUaInput.value.trim()) || stored.selectedUA || '';
    let category = (el.categorySelect && el.categorySelect.value) || stored.activeCategory || 'desktop';

    if (autoFix) {
      if (!isRealProfileUa(finalUA)) {
        const variant = getSelectedVariant()
          || (profilesData.desktop && profilesData.desktop.platforms && profilesData.desktop.platforms.windows && profilesData.desktop.platforms.windows.variants && profilesData.desktop.platforms.windows.variants[0]);
        if (variant && variant.ua) finalUA = variant.ua;
      }
      category = inferCategoryFromUa(finalUA, category);
    } else if (!finalUA && (!el.uaEnabled || el.uaEnabled.checked)) {
      const variant = getSelectedVariant();
      if (variant && variant.ua) finalUA = variant.ua;
    }

    if (el.customUaInput && finalUA) el.customUaInput.value = finalUA;

    const uaSpoofEnabled = autoFix ? true : (el.uaEnabled ? el.uaEnabled.checked : true);
    const jsProtectEnabled = autoFix ? true : (el.jsProtectEnabled ? el.jsProtectEnabled.checked : true);
    const hardwareHarmonizeEnabled = autoFix ? true : (el.hwHarmonize ? el.hwHarmonize.checked : true);
    const safetyNetSpoofEnabled = autoFix ? true : (el.safetynetEnabled ? el.safetynetEnabled.checked : true);

    let customHardwareCores = (el.coresSelect && el.coresSelect.value) || 'auto';
    let customDeviceMemory = (el.memorySelect && el.memorySelect.value) || 'auto';
    let customArch = (el.archSelect && el.archSelect.value) || 'auto';
    let customWebglPreset = (el.webglSelect && el.webglSelect.value) || '';
    let customScreenPreset = (el.screenSelect && el.screenSelect.value) || '';

    const isMobileUa = category === 'mobile' || category === 'tablet';
    if (autoFix) {
      // Remove OS / GPU / Screen contradictions when auto-fixing
      if (customArch !== 'auto') {
        const wantsArm = /Android|iPhone|iPad/i.test(finalUA);
        if ((wantsArm && customArch === 'x86') || (/Windows|x86_64|Win64/i.test(finalUA) && customArch === 'arm')) {
          customArch = 'auto';
        }
      }
      if (customWebglPreset) {
        if ((/Windows/i.test(finalUA) && customWebglPreset === 'apple-m5') ||
            (/Macintosh|iPhone|iPad/i.test(finalUA) && /nvidia|amd|adreno|mesa/i.test(customWebglPreset)) ||
            (isMobileUa && /rtx|rx8900/i.test(customWebglPreset))) {
          customWebglPreset = '';
        }
      }
      if (customScreenPreset) {
        if ((category === 'mobile' && !['393x852', '1280x720'].includes(customScreenPreset)) ||
            (category === 'desktop' && customScreenPreset === '393x852')) {
          customScreenPreset = '';
        }
      }
    }

    const webglObj = customWebglPreset && identity && identity.WEBGL_PRESETS ? identity.WEBGL_PRESETS[customWebglPreset] : null;
    const screenObj = customScreenPreset && identity && identity.SCREEN_PRESETS ? identity.SCREEN_PRESETS[customScreenPreset] : null;
    const bundle = (identity && finalUA) ? identity.buildBundle(finalUA, category, {
      cores: customHardwareCores !== 'auto' ? Number(customHardwareCores) : null,
      memory: customDeviceMemory !== 'auto' ? Number(customDeviceMemory) : null,
      webgl: webglObj,
      screen: screenObj,
      arch: customArch !== 'auto' ? customArch : ''
    }) : (stored.identityBundle || {});

    const webauthnModeVal = (el.webauthnSelect && el.webauthnSelect.value) || 'harmonized';
    const webAuthnSpoofEnabled = autoFix ? true : (webauthnModeVal !== 'disabled');
    const webAuthnMode = (autoFix && webauthnModeVal === 'disabled') ? 'harmonized' : (webauthnModeVal === 'disabled' ? 'harmonized' : webauthnModeVal);

    const tzSelected = (el.tzSelect && el.tzSelect.value) || stored.geoTimezone || 'auto';
    const geoTzActive = autoFix
      ? !!(stored.geoSpoofEnabled || (el.geoTzEnabled && el.geoTzEnabled.checked) || (tzSelected && tzSelected !== 'auto'))
      : !!(el.geoTzEnabled && el.geoTzEnabled.checked);
    if (geoTzActive && bundle) {
      bundle.languages = null;
      bundle.acceptLanguage = '';
    }
    const syncedGeoCoords = (geoTzActive && tzSelected !== 'auto' && TIMEZONE_COORDS[tzSelected])
      ? TIMEZONE_COORDS[tzSelected]
      : (stored.geoCoords || { lat: 40.7128, lng: -74.0060 });

    const touchEnabled = autoFix ? isMobileUa : !!(el.touchSpoof && el.touchSpoof.checked);
    const maxTouchPoints = touchEnabled ? 5 : 0;

    const webglProtectEnabled = autoFix ? true : (el.webglEnabled ? el.webglEnabled.checked : true);
    const canvasRects = autoFix ? true : (el.canvasEnabled ? el.canvasEnabled.checked : true);
    const privacyApis = autoFix ? true : (el.privacyApisEnabled ? el.privacyApisEnabled.checked : true);

    const payload = {
      selectedUA: finalUA,
      customUA: finalUA,
      uaSpoofEnabled,
      jsProtectEnabled,
      activeCategory: category,
      hardwareHarmonizeEnabled,
      customHardwareCores: customHardwareCores === 'auto' ? null : customHardwareCores,
      customDeviceMemory: customDeviceMemory === 'auto' ? null : customDeviceMemory,
      customArch,
      customWebglPreset,
      customScreenPreset,
      touchSpoofEnabled: touchEnabled,
      maxTouchPoints,
      geoSpoofEnabled: geoTzActive,
      geoCoords: syncedGeoCoords,
      geoTimezone: tzSelected,
      autoHarmonizeTzEnabled: true,
      webAuthnSpoofEnabled,
      webAuthnMode,
      safetyNetSpoofEnabled,
      peripheralsShieldEnabled: true,
      webglProtectEnabled,
      canvasProtectEnabled: canvasRects,
      clientRectsProtectEnabled: canvasRects,
      fontProtectEnabled: canvasRects,
      audioProtectEnabled: privacyApis,
      batteryProtectEnabled: privacyApis,
      mediaDrmProtectEnabled: privacyApis,
      webrtcPreventLeakEnabled: privacyApis,
      timingShieldEnabled: true,
      mediaQuerySpoofEnabled: true,
      identityBundle: bundle,
      siteIdentities: {},
      uiState: {
        category: el.categorySelect ? el.categorySelect.value : category,
        platform: el.platformSelect ? el.platformSelect.value : '',
        browserType: el.browserSelect ? el.browserSelect.value : 'all',
        profileIndex: el.profileSelect ? Number(el.profileSelect.value) : 0
      }
    };

    try {
      await api.runtime.sendMessage({ type: 'set-settings', data: payload });
    } catch {
      await api.storage.local.set(payload);
    }

    await hydrateConfigurator({ ...stored, ...payload });
    setStatus(autoFix ? 'Harmonized & Saved' : 'Applied', 'pass');

    const selectedTabId = el.targetTab && el.targetTab.value ? parseInt(el.targetTab.value, 10) : 0;
    if (selectedTabId && el.autoReload && el.autoReload.checked) {
      setStatus('Reloading tab...', 'muted');
      await waitForTabReload(selectedTabId);
    }
    await readProfileDiff();
    setStatus(autoFix ? 'Harmonized' : 'Applied', 'pass');
  }

  // ------------------------------------------
  // Live Website Tab Probe + Parity Analysis
  // ------------------------------------------
  async function probeSelectedWebsiteTab(tabId) {
    const [res] = await api.scripting.executeScript({
      target: { tabId },
      world: 'MAIN',
      func: async () => {
        const withTimeout = (promise, fallback, ms = 700) => Promise.race([
          Promise.resolve(promise).catch(() => fallback),
          new Promise(r => setTimeout(() => r(fallback), ms))
        ]);

        // 1. WebGL + WebGPU
        let glVendor = 'n/a', glRenderer = 'n/a';
        try {
          const c = document.createElement('canvas');
          const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
          const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
          if (ext) {
            glVendor = gl.getParameter(ext.UNMASKED_VENDOR_WEBGL);
            glRenderer = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
          }
        } catch {}

        const webgpuInfo = await withTimeout((async () => {
          if (!navigator.gpu || !navigator.gpu.requestAdapter) return { present: false, desc: 'n/a', maxTex: 'n/a' };
          const ad = await navigator.gpu.requestAdapter();
          if (!ad) return { present: false, desc: 'none', maxTex: 'n/a' };
          return {
            present: true,
            desc: (ad.info && (ad.info.description || ad.info.vendor)) || 'present',
            maxTex: (ad.limits && ad.limits.maxTextureDimension2D) || 'n/a'
          };
        })(), { present: !!navigator.gpu, desc: 'timeout', maxTex: 'n/a' }, 700);

        // 2. Canvas 2D Hash
        let canvasHash = 'n/a';
        try {
          const c = document.createElement('canvas');
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.textBaseline = 'top';
          ctx.font = "14px 'Arial'";
          ctx.fillStyle = '#f60';
          ctx.fillRect(125, 1, 62, 20);
          ctx.fillStyle = '#069';
          ctx.fillText('MorphAgent', 2, 15);
          ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
          ctx.fillText('MorphAgent', 4, 17);
          const data = c.toDataURL();
          let hash = 0;
          for (let i = 0; i < data.length; i++) {
            hash = ((hash << 5) - hash) + data.charCodeAt(i);
            hash |= 0;
          }
          canvasHash = String(hash);
        } catch (e) {
          canvasHash = `Error: ${e.message}`;
        }

        // 3. ClientRects & Font Metrics
        let rectStr = 'n/a', fontStr = 'n/a';
        try {
          const box = document.createElement('div');
          box.style.cssText = 'width:100px;height:100px;position:absolute;visibility:hidden;pointer-events:none;';
          document.body.appendChild(box);
          const r = box.getBoundingClientRect();
          rectStr = `Width: ${r.width}\nHeight: ${r.height}`;
          box.remove();

          const sp = document.createElement('span');
          sp.textContent = 'mmmmmmmmmmllllliii';
          sp.style.cssText = "font-size:72px;font-family:'Arial',monospace;position:absolute;visibility:hidden;pointer-events:none;";
          document.body.appendChild(sp);
          fontStr = `OffsetWidth: ${sp.offsetWidth}\nOffsetHeight: ${sp.offsetHeight}`;
          sp.remove();
        } catch {}

        // 4. Media Devices
        const mediaLines = await withTimeout((async () => {
          if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return ['Unsupported'];
          const devs = await navigator.mediaDevices.enumerateDevices();
          return devs.map(d => `${d.kind}: ${d.label || '(unlabeled)'} (ID: ${d.deviceId})`);
        })(), ['Timed out'], 700);

        // 5. DRM / EME
        const drmLines = await withTimeout((async () => {
          if (!navigator.requestMediaKeySystemAccess) return ['DRM API Not Supported'];
          const cfg = [{ initDataTypes: ['cenc'], videoCapabilities: [{ contentType: 'video/mp4; codecs="avc1.42E01E"', robustness: 'SW_SECURE_CRYPTO' }] }];
          const check = async (ks, name) => {
            try { await navigator.requestMediaKeySystemAccess(ks, cfg); return `[SUPPORTED] ${name}`; }
            catch { return `[BLOCKED] ${name}`; }
          };
          return await Promise.all([
            check('com.widevine.alpha', 'Widevine'),
            check('com.microsoft.playready', 'PlayReady'),
            check('com.apple.fps.1_0', 'FairPlay')
          ]);
        })(), ['Timed out'], 900);

        // 6. Battery API
        const battery = await withTimeout((async () => {
          if (!navigator.getBattery) return { supported: false };
          const b = await navigator.getBattery();
          return { supported: true, pct: Math.round((b.level || 0) * 100), charging: !!b.charging };
        })(), { supported: false, timeout: true }, 700);

        // 7. WebAuthn & SafetyNet
        let uvpa = 'unsupported', cma = 'unsupported';
        if (typeof PublicKeyCredential !== 'undefined') {
          uvpa = await withTimeout(PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(), 'error', 600);
          if (PublicKeyCredential.isConditionalMediationAvailable) {
            cma = await withTimeout(PublicKeyCredential.isConditionalMediationAvailable(), 'error', 600);
          }
        }
        const cdcKeys = Object.getOwnPropertyNames(window).concat(Object.getOwnPropertyNames(document))
          .filter(k => /^(?:\$?cdc_|__webdriver|__selenium|__fxdriver|_Selenium_IDE|__nightmare)/i.test(k));
        let toStringCloaked = false;
        try {
          if (navigator.permissions && navigator.permissions.query) {
            toStringCloaked = Function.prototype.toString.call(navigator.permissions.query).includes('[native code]');
          }
        } catch {}

        // 8. Storage quota bucket
        let storageBucketGiB = 'n/a';
        try {
          if (navigator.storage && navigator.storage.estimate) {
            const est = await withTimeout(navigator.storage.estimate(), null, 500);
            if (est && est.quota) storageBucketGiB = `${Math.round(est.quota / 1073741824)} GiB`;
          }
        } catch {}

        // 9. Client Hints high-entropy arch
        let uaDataPlatform = navigator.userAgentData ? navigator.userAgentData.platform : undefined;
        let uaDataArch = 'n/a';
        try {
          if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
            const hi = await withTimeout(navigator.userAgentData.getHighEntropyValues(['architecture', 'platformVersion']), {}, 400);
            if (hi && hi.architecture) uaDataArch = hi.architecture;
          }
        } catch {}

        // 10. Blob Worker Parity Probe (tests both WorkerNavigator, Intl TZ, WebGL)
        const workerSummary = await withTimeout((() => new Promise(resolve => {
          const wUrl = URL.createObjectURL(new Blob([
            `var glR='n/a';try{if(typeof OffscreenCanvas!=='undefined'){var oc=new OffscreenCanvas(1,1);var gl=oc.getContext('webgl');var ext=gl&&gl.getExtension('WEBGL_debug_renderer_info');if(ext)glR=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);}}catch(e){}
             self.postMessage({
               ua: navigator.userAgent,
               platform: navigator.platform,
               cores: navigator.hardwareConcurrency,
               memory: navigator.deviceMemory,
               language: navigator.language,
               tzName: (typeof Intl!=='undefined'&&Intl.DateTimeFormat)?Intl.DateTimeFormat().resolvedOptions().timeZone:'n/a',
               uaDataPlatform: navigator.userAgentData?navigator.userAgentData.platform:undefined,
               glRenderer: glR
             });`
          ], { type: 'text/javascript' }));
          const w = new Worker(wUrl);
          w.onmessage = e => { w.terminate(); try { URL.revokeObjectURL(wUrl); } catch {} resolve(e.data); };
          w.onerror = () => { w.terminate(); try { URL.revokeObjectURL(wUrl); } catch {} resolve(null); };
          setTimeout(() => { w.terminate(); try { URL.revokeObjectURL(wUrl); } catch {} resolve(null); }, 1000);
        }))(), null, 1200);

        const tzName = (window.Intl && Intl.DateTimeFormat) ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'n/a';
        const tzOffset = new Date().getTimezoneOffset();
        const conn = navigator.connection ? {
          effectiveType: navigator.connection.effectiveType,
          downlink: navigator.connection.downlink,
          rtt: navigator.connection.rtt,
          type: navigator.connection.type || 'unknown'
        } : null;

        return {
          morphActive: !!(window.__MORPH_AGENT_SETTINGS__ && Object.keys(window.__MORPH_AGENT_SETTINGS__).length > 0),
          ua: navigator.userAgent,
          platform: navigator.platform,
          uaDataPlatform,
          uaDataArch,
          language: navigator.language,
          languages: navigator.languages ? Array.from(navigator.languages) : [],
          cores: navigator.hardwareConcurrency,
          memory: navigator.deviceMemory,
          touchPoints: navigator.maxTouchPoints,
          screen: `${screen.width}x${screen.height}`,
          screenAvail: `${screen.availWidth}x${screen.availHeight}`,
          screenDepth: screen.colorDepth,
          dpr: window.devicePixelRatio,
          outer: `${window.outerWidth}x${window.outerHeight}`,
          inner: `${window.innerWidth}x${window.innerHeight}`,
          pointerCoarse: window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false,
          glVendor,
          glRenderer,
          webgpu: webgpuInfo,
          storageBucketGiB,
          tzName,
          tzOffset,
          canvasHash,
          rectStr,
          fontStr,
          mediaLines,
          drmLines,
          battery,
          conn,
          usb: typeof navigator.usb,
          hid: typeof navigator.hid,
          bluetooth: typeof navigator.bluetooth,
          webdriver: !!navigator.webdriver,
          hasChromeObj: typeof window.chrome !== 'undefined',
          cdcCount: cdcKeys.length,
          toStringCloaked,
          uvpa,
          cma,
          workerSummary
        };
      }
    });
    return res && res.result;
  }

  function matchesHostPattern(hostname, rawPattern) {
    let dom = String(rawPattern || '').trim().toLowerCase().replace(/^\*:\/\//, 'https://');
    if (!dom) return false;
    try { if (dom.includes('://')) dom = new URL(dom).hostname; } catch { return false; }
    dom = dom.replace(/^\*\./, '').replace(/\/.*$/, '');
    return !!dom && (hostname === dom || hostname.endsWith('.' + dom));
  }

  function resolveEffectiveTabState(selectedTab, storedLocal, syncRes) {
    const base = { ...storedLocal };
    if (!selectedTab || !selectedTab.url) return { effective: base, scopeLabel: 'Global Default' };
    let hostname = '';
    try { hostname = new URL(selectedTab.url).hostname.toLowerCase(); } catch {}
    const listMode = (syncRes && syncRes.listMode) || 'blacklist';
    const blockList = (syncRes && syncRes.blockList) || [];
    const whiteList = (syncRes && syncRes.whiteList) || [];
    const inBlock = blockList.some(b => matchesHostPattern(hostname, b.website));
    const inWhite = whiteList.some(w => matchesHostPattern(hostname, w.website));
    if ((listMode === 'blacklist' && inBlock) || (listMode === 'whitelist' && !inWhite) || matchesHostPattern(hostname, 'proxyium.com')) {
      return {
        effective: {
          ...base,
          uaSpoofEnabled: false,
          jsProtectEnabled: false,
          hardwareHarmonizeEnabled: false,
          geoSpoofEnabled: false,
          safetyNetSpoofEnabled: false,
          webAuthnSpoofEnabled: false
        },
        scopeLabel: `Bypassed Host (${hostname})`
      };
    }

    const personas = (storedLocal && storedLocal.tabPersonas) || {};
    const persona = personas[String(selectedTab.id)];
    const websiteRules = (syncRes && syncRes.websiteRules) || [];
    const siteGroups = (syncRes && syncRes.siteGroups) || [];
    let matchedRule = null;
    let wildcardRule = null;
    for (const r of websiteRules) {
      const p = String(r.website || '').trim();
      if (p === '*') { if (!wildcardRule) wildcardRule = r; continue; }
      if (p && matchesHostPattern(hostname, p)) { matchedRule = r; break; }
    }
    if (!matchedRule) {
      const grp = siteGroups.find(g => (g.websites || []).some(s => matchesHostPattern(hostname, s)));
      if (grp) {
        matchedRule = {
          website: `Group: ${grp.name}`,
          userAgent: grp.userAgent,
          touchPoints: grp.touchPoints || 0,
          touchSpoofEnabled: (grp.touchPoints || 0) > 0,
          hardwareCores: grp.hardwareCores,
          deviceMemory: grp.deviceMemory,
          uaSpoofEnabled: true,
          jsProtected: true
        };
      } else {
        matchedRule = wildcardRule;
      }
    }

    let scopeLabel = 'Global Default';
    if (matchedRule) {
      scopeLabel = `Site Rule (${matchedRule.website})`;
      base.selectedUA = matchedRule.userAgent || base.selectedUA;
      base.uaSpoofEnabled = base.uaSpoofEnabled !== false && matchedRule.uaSpoofEnabled !== false;
      base.activeCategory = matchedRule.userAgent ? inferCategoryFromUa(matchedRule.userAgent, base.activeCategory) : base.activeCategory;
      if (matchedRule.touchPoints !== undefined) base.maxTouchPoints = matchedRule.touchPoints;
      if (matchedRule.touchSpoofEnabled !== undefined) base.touchSpoofEnabled = !!matchedRule.touchSpoofEnabled;
      if (matchedRule.jsProtected !== undefined) base.jsProtectEnabled = !!matchedRule.jsProtected;
      if (matchedRule.geoSpoofEnabled !== undefined) base.geoSpoofEnabled = !!matchedRule.geoSpoofEnabled;
      if (matchedRule.geoCoords) base.geoCoords = matchedRule.geoCoords;
      if (matchedRule.identityBundle && typeof matchedRule.identityBundle === 'object') {
        base.identityBundle = { ...matchedRule.identityBundle };
        base.customWebglPreset = '';
        base.customScreenPreset = '';
        base.customArch = 'auto';
        base.customHardwareCores = (matchedRule.hardwareCores && matchedRule.hardwareCores !== 'auto') ? matchedRule.hardwareCores : null;
        base.customDeviceMemory = (matchedRule.deviceMemory && matchedRule.deviceMemory !== 'auto') ? matchedRule.deviceMemory : null;
      }
    }
    if (persona) {
      scopeLabel = `Tab Persona (#${selectedTab.id})`;
      if (persona.ua) base.selectedUA = persona.ua;
      if (persona.category) base.activeCategory = persona.category;
      base.uaSpoofEnabled = true;
      if (persona.identityBundle && typeof persona.identityBundle === 'object') {
        base.identityBundle = { ...persona.identityBundle };
        base.customWebglPreset = '';
        base.customScreenPreset = '';
        base.customArch = 'auto';
      }
      base.customHardwareCores = persona.cores ? String(persona.cores) : null;
      base.customDeviceMemory = persona.memory ? String(persona.memory) : null;
      if (persona.geoCoords) { base.geoSpoofEnabled = true; base.geoCoords = persona.geoCoords; }
      if (persona.geoTimezone) base.geoTimezone = persona.geoTimezone;
      if (persona.touchPoints !== undefined) {
        base.touchSpoofEnabled = Number(persona.touchPoints) > 0;
        base.maxTouchPoints = Number(persona.touchPoints) || 0;
      }
    }
    return { effective: base, scopeLabel };
  }

  async function readProfileDiff() {
    if (!api || !api.storage || !api.scripting || !api.tabs) {
      setCard(el.profileDiff, 'Open this lab from the MorphAgent extension to inspect live tabs.', null);
      return;
    }

    const stored = await api.storage.local.get(CONFIG_KEYS.concat(['tabPersonas']));
    const syncRes = (api.storage.sync && api.storage.sync.get)
      ? await api.storage.sync.get(['websiteRules', 'blockList', 'whiteList', 'listMode', 'siteGroups']).catch(() => ({}))
      : {};
    await hydrateConfigurator(stored);

    const webTabs = await populateTargetTabs();
    const selectedTabId = el.targetTab && el.targetTab.value ? parseInt(el.targetTab.value, 10) : (webTabs[0] && webTabs[0].id);
    const selectedTabObj = webTabs.find(t => t.id === selectedTabId) || null;
    const { effective, scopeLabel } = resolveEffectiveTabState(selectedTabObj, stored, syncRes);

    const hasConfiguredUa = !!(effective.selectedUA && effective.selectedUA.trim());
    const inferredCat = effective.activeCategory || inferCategoryFromUa(effective.selectedUA, 'desktop');
    const bundle = (identity && hasConfiguredUa) ? identity.buildBundle(effective.selectedUA, inferredCat, {
      cores: effective.customHardwareCores && effective.customHardwareCores !== 'auto' ? Number(effective.customHardwareCores) : (effective.identityBundle && effective.identityBundle.cores) || null,
      memory: effective.customDeviceMemory && effective.customDeviceMemory !== 'auto' ? Number(effective.customDeviceMemory) : (effective.identityBundle && effective.identityBundle.memory) || null,
      webgl: effective.customWebglPreset && identity.WEBGL_PRESETS ? identity.WEBGL_PRESETS[effective.customWebglPreset] : (effective.identityBundle && effective.identityBundle.webgl) || null,
      screen: effective.customScreenPreset && identity.SCREEN_PRESETS ? identity.SCREEN_PRESETS[effective.customScreenPreset] : (effective.identityBundle && effective.identityBundle.screen) || null,
      arch: effective.customArch && effective.customArch !== 'auto' ? effective.customArch : ''
    }) : (effective.identityBundle || null);

    const expUa = hasConfiguredUa ? ((bundle && bundle.ua) || effective.selectedUA) : '';
    const expPlatform = (bundle && bundle.platform) || (identity && expUa ? identity.osPlatformFor(expUa) : '');
    const expScreen = bundle && bundle.screen ? `${bundle.screen.width}x${bundle.screen.height}` : '';
    const expGl = bundle && bundle.webgl ? bundle.webgl.renderer : '';
    const expGpu = bundle && bundle.webgpu ? (bundle.webgpu.description || bundle.webgpu.vendor) : '';
    const expQuotaGiB = bundle && bundle.storageQuotaBytes ? `${Math.round(bundle.storageQuotaBytes / 1073741824)} GiB` : '';
    const expTz = expectedTzFromSettings(effective);
    const expPointer = bundle ? (bundle.pointerCoarse ? 'coarse' : 'fine') : '';

    const intendedLines = [
      `Active Scope: ${scopeLabel}`,
      `UA Spoofing: ${effective.uaSpoofEnabled !== false ? 'ENABLED' : 'DISABLED'}`,
      `Profile UA: ${expUa || '(None selected — click Auto-Fix or choose a profile)'}`,
      `Category / Touch: ${inferredCat} / ${effective.touchSpoofEnabled ? `ON (${effective.maxTouchPoints || 5})` : 'OFF (0)'}`,
      `CPU / RAM / Arch: ${(bundle && bundle.cores) || 'auto'}c / ${(bundle && bundle.memory) || 'auto'} GB / ${(bundle && bundle.arch) || 'auto'}`,
      `Screen / Pointer: ${expScreen || 'profile default'} (${expPointer || 'fine'})`,
      `WebGL / WebGPU: ${expGl || 'profile default'}`,
      `Timezone / Locale: ${expTz || 'native (Geo TZ disabled)'}`,
      `WebAuthn / SafetyNet: ${effective.webAuthnSpoofEnabled !== false ? (effective.webAuthnMode || 'harmonized') : 'disabled'} / ${effective.safetyNetSpoofEnabled !== false ? 'enabled' : 'disabled'}`
    ];

    if (!selectedTabId) {
      const noTabMsg = 'No HTTP/HTTPS website tab open.\nOpen any webpage tab or click "Open Test Tab" above so MorphAgent can probe real injected values rather than extension-context host APIs.';
      Object.entries(el.pills).forEach(([, p]) => {
        if (p) { p.textContent = 'Tab Needed'; p.className = 'parity-pill muted'; }
      });
      setCard(el.hwOut, `Configured Cores/RAM: ${(bundle && bundle.cores) || '-'} / ${(bundle && bundle.memory) || '-'} GB\n${noTabMsg}`, null);
      setCard(el.webglOut, noTabMsg, null);
      setCard(el.tzOut, `Configured TZ: ${expTz || 'native'}\n${noTabMsg}`, null);
      setCard(el.canvasOut, noTabMsg, null);
      setCard(el.screenOut, `Configured Screen: ${expScreen || 'default'}\n${noTabMsg}`, null);
      setCard(el.mediaOut, noTabMsg, null);
      setCard(el.drmOut, noTabMsg, null);
      setCard(el.batteryOut, noTabMsg, null);
      setCard(el.networkOut, noTabMsg, null);
      setCard(el.domOut, noTabMsg, null);
      setCard(el.fontOut, noTabMsg, null);
      setCard(el.webauthnOut, `Configured: ${stored.webAuthnSpoofEnabled !== false ? (stored.webAuthnMode || 'harmonized') : 'disabled'}\n${noTabMsg}`, null);
      setCard(el.safetynetOut, `Configured Guard: ${stored.safetyNetSpoofEnabled !== false ? 'enabled' : 'disabled'}\n${noTabMsg}`, null);

      const preWarnings = [];
      if (!hasConfiguredUa || !isRealProfileUa(expUa)) preWarnings.push('No non-headless User-Agent profile configured');
      if (stored.uaSpoofEnabled === false) preWarnings.push('User-Agent spoofing switch is turned OFF');
      if (el.banner && el.bannerTitle && el.bannerDesc && el.bannerPill) {
        el.banner.className = `lab-top-bar ${preWarnings.length ? 'has-warnings' : ''}`;
        el.bannerTitle.textContent = preWarnings.length ? `${preWarnings.length} configuration issue${preWarnings.length === 1 ? '' : 's'} + no website tab open` : 'Waiting for an open HTTP/HTTPS website tab';
        el.bannerDesc.textContent = preWarnings.length ? `${preWarnings.join(' · ')}. Click "Auto-Fix All" or "Open Test Tab".` : 'Click "Open Test Tab" above to inspect MAIN-world & Worker parity on a real webpage.';
        el.bannerPill.textContent = preWarnings.length ? `${preWarnings.length} Issue${preWarnings.length === 1 ? '' : 's'}` : 'Open Tab';
        el.bannerPill.className = `parity-pill ${preWarnings.length ? 'warn' : 'muted'}`;
      }
      if (el.parityBody) el.parityBody.replaceChildren();
      if (el.profileDiff) el.profileDiff.textContent = `Configured (Intended)\n${intendedLines.join('\n')}\n\n${noTabMsg}`;
      return;
    }

    let val = null;
    try {
      val = await probeSelectedWebsiteTab(selectedTabId);
    } catch (error) {
      if (el.profileDiff) {
        el.profileDiff.textContent = `Configured (Intended)\n${intendedLines.join('\n')}\n\nCould not inspect tab (${error.message}).`;
      }
      setStatus('Tab blocked', 'warn');
      return;
    }
    if (!val) return;

    const w = val.workerSummary || {};
    const contradictions = identity && typeof identity.contradictions === 'function'
      ? identity.contradictions(expUa || val.ua, {
          screen: bundle && bundle.screen,
          touchEnabled: !!effective.touchSpoofEnabled,
          maxTouchPoints: effective.maxTouchPoints,
          languages: val.languages,
          timezone: val.tzName,
          matched: !!expUa
        })
      : [];

    // Populate all 13 live surface probe cards from the selected tab
    const hwMatch = (!bundle?.cores || val.cores === bundle.cores) && (!bundle?.memory || val.memory === bundle.memory) && (!w.cores || w.cores === val.cores) && (!w.memory || w.memory === val.memory);
    setCard(
      el.hwOut,
      [
        `Active Scope: ${scopeLabel}`,
        `Harmonization: ${effective.hardwareHarmonizeEnabled !== false ? 'ENABLED' : 'DISABLED'}`,
        `Page CPU / RAM: ${val.cores} cores / ${val.memory} GB`,
        `Worker CPU / RAM: ${w.cores || 'n/a'} cores / ${w.memory || 'n/a'} GB`,
        `OS Platform (Page / Worker): ${val.platform} / ${w.platform || 'n/a'}`,
        `High-Entropy Arch: ${val.uaDataArch}`,
        `Storage Bucket Quota: ${val.storageBucketGiB} (target ${expQuotaGiB || 'auto'})`,
        `Peripherals (USB/HID/BT): ${val.usb} / ${val.hid} / ${val.bluetooth}`
      ].join('\n'),
      el.pills.hw,
      hwMatch ? 'Matched' : 'Mismatch',
      hwMatch ? 'pass' : 'warn'
    );

    const webglOk = effective.webglProtectEnabled !== false && (!expGl || val.glRenderer === expGl) && (!w.glRenderer || w.glRenderer === 'n/a' || w.glRenderer === val.glRenderer);
    setCard(
      el.webglOut,
      [
        `Vendor: ${val.glVendor}`,
        `Page Renderer: ${val.glRenderer}`,
        `Worker Renderer: ${w.glRenderer || 'n/a'}`,
        `WebGPU Adapter: ${val.webgpu ? val.webgpu.desc : 'n/a'}`,
        `WebGPU MaxTex2D: ${val.webgpu ? val.webgpu.maxTex : 'n/a'}`
      ].join('\n'),
      el.pills.webgl,
      webglOk ? 'Matched' : 'Check',
      webglOk ? 'pass' : 'warn'
    );

    const tzOk = (!expTz || (val.tzName === expTz && (!w.tzName || w.tzName === expTz)));
    setCard(
      el.tzOut,
      [
        `Page Timezone: ${val.tzName} (offset ${val.tzOffset} min)`,
        `Worker Timezone: ${w.tzName || 'n/a'}`,
        `Page Language(s): ${val.language} [${val.languages.join(', ')}]`,
        `Worker Language: ${w.language || 'n/a'}`,
        `Expected Geo TZ: ${expTz || 'native (Geo TZ off)'}`
      ].join('\n'),
      el.pills.tz,
      tzOk ? (expTz ? 'Spoofed' : 'Native') : 'Mismatch',
      tzOk ? 'pass' : 'warn'
    );

    const canvasProtected = effective.jsProtectEnabled !== false && effective.canvasProtectEnabled !== false && val.morphActive;
    setCard(
      el.canvasOut,
      `Live Tab Canvas Hash: ${val.canvasHash}\nNoise Shield: ${canvasProtected ? 'ACTIVE (per-domain sub-pixel jitter)' : 'DISABLED / INACTIVE'}`,
      el.pills.canvas,
      canvasProtected ? 'Protected' : 'Native',
      canvasProtected ? 'pass' : 'warn'
    );

    const screenOk = (!expScreen || val.screen === expScreen) && (!expPointer || (val.pointerCoarse ? 'coarse' : 'fine') === expPointer);
    setCard(
      el.screenOut,
      [
        `Screen: ${val.screen} (avail ${val.screenAvail})`,
        `Color Depth / DPR: ${val.screenDepth}-bit / ${val.dpr}x`,
        `Outer / Inner: ${val.outer} / ${val.inner}`,
        `Media Pointer: ${val.pointerCoarse ? 'coarse (touch)' : 'fine (mouse)'} · maxTouchPoints=${val.touchPoints}`
      ].join('\n'),
      el.pills.screen,
      screenOk ? 'Matched' : 'Mismatch',
      screenOk ? 'pass' : 'warn'
    );

    const mediaProtected = effective.jsProtectEnabled !== false && val.morphActive;
    setCard(
      el.mediaOut,
      val.mediaLines.join('\n'),
      el.pills.media,
      mediaProtected ? 'Normalized' : 'Native',
      mediaProtected ? 'pass' : 'warn'
    );

    const drmProtected = effective.jsProtectEnabled !== false && effective.mediaDrmProtectEnabled !== false && val.morphActive;
    setCard(
      el.drmOut,
      val.drmLines.join('\n'),
      el.pills.drm,
      drmProtected ? 'Filtered' : 'Native',
      drmProtected ? 'pass' : 'warn'
    );

    const batteryOk = !val.battery.supported || (effective.jsProtectEnabled !== false && effective.batteryProtectEnabled !== false && val.battery.pct >= 76 && val.battery.pct <= 85 && !val.battery.charging);
    setCard(
      el.batteryOut,
      val.battery.supported
        ? `Level: ${val.battery.pct}%\nCharging: ${val.battery.charging}\nExpected Spoof: 76–85% (per-domain hash) / charging=false`
        : 'Battery API not exposed or timed out on this origin',
      el.pills.battery,
      batteryOk ? 'Spoofed' : 'Native Leak',
      batteryOk ? 'pass' : 'warn'
    );

    const netProtected = !val.conn || (effective.jsProtectEnabled !== false && effective.webrtcPreventLeakEnabled !== false && val.morphActive);
    setCard(
      el.networkOut,
      val.conn
        ? `Type: ${val.conn.type} · Effective: ${val.conn.effectiveType}\nDownlink: ${val.conn.downlink} Mbps · RTT: ${val.conn.rtt} ms`
        : 'Network Information API Not Supported',
      el.pills.network,
      netProtected ? 'Masked' : 'Native',
      netProtected ? 'pass' : 'warn'
    );

    const rectsOk = effective.jsProtectEnabled !== false && effective.clientRectsProtectEnabled !== false && val.morphActive;
    setCard(
      el.domOut,
      `${val.rectStr}\nSub-pixel Jitter: ${rectsOk ? 'ACTIVE' : 'DISABLED'}`,
      el.pills.dom,
      rectsOk ? 'Protected' : 'Native',
      rectsOk ? 'pass' : 'warn'
    );

    const fontsOk = effective.jsProtectEnabled !== false && effective.fontProtectEnabled !== false && val.morphActive;
    setCard(
      el.fontOut,
      `${val.fontStr}\nProbe Font Guard: ${fontsOk ? 'ACTIVE' : 'DISABLED'}`,
      el.pills.font,
      fontsOk ? 'Protected' : 'Native',
      fontsOk ? 'pass' : 'warn'
    );

    const authExpectedMode = effective.webAuthnSpoofEnabled !== false ? (effective.webAuthnMode || 'harmonized') : 'disabled';
    const authOk = authExpectedMode !== 'disabled' && (authExpectedMode !== 'conceal' || val.uvpa === false);
    setCard(
      el.webauthnOut,
      [
        `Configured Mode: ${authExpectedMode}`,
        `Page UV Platform Auth: ${val.uvpa}`,
        `Page Conditional Mediation: ${val.cma}`,
        `USB / HID / BT Surface: ${val.usb} / ${val.hid} / ${val.bluetooth}`
      ].join('\n'),
      el.pills.webauthn,
      authOk ? authExpectedMode : 'Check',
      authOk ? 'pass' : 'warn'
    );

    const safetyOk = effective.safetyNetSpoofEnabled !== false && !val.webdriver && val.cdcCount === 0 && val.toStringCloaked;
    setCard(
      el.safetynetOut,
      [
        `Configured Guard: ${effective.safetyNetSpoofEnabled !== false ? 'enabled' : 'disabled'}`,
        `Page navigator.webdriver: ${val.webdriver}`,
        `Automation CDC Markers Found: ${val.cdcCount}`,
        `Function.toString Cloaked: ${val.toStringCloaked}`,
        `window.chrome Present: ${val.hasChromeObj}`
      ].join('\n'),
      el.pills.safetynet,
      safetyOk ? 'Hardened' : 'Exposed',
      safetyOk ? 'pass' : 'warn'
    );

    // ------------------------------------------
    // Build Full 9-Surface Parity Diff Table
    // ------------------------------------------
    const expectedAuthState = authExpectedMode === 'conceal' ? 'uvpa: false' : (authExpectedMode === 'harmonized' ? 'harmonized' : 'native');
    const uaOk = effective.uaSpoofEnabled !== false && hasConfiguredUa && isRealProfileUa(expUa) && val.ua === expUa && (!w.ua || w.ua === expUa);
    const platOk = !!expPlatform && val.platform === expPlatform && (!w.platform || w.platform === val.platform);
    const gpuStorageOk = webglOk && (!expQuotaGiB || val.storageBucketGiB === expQuotaGiB) && (!val.webgpu.present || !expGpu || val.webgpu.desc === expGpu);
    const batNetOk = batteryOk && netProtected;
    const secOk = safetyOk && authOk;

    const matrixRows = [
      ['User-Agent', expUa || '(None selected)', val.ua, w.ua || 'n/a', 'DNR Header + MAIN & Worker Getter', uaOk],
      ['CPU / RAM', bundle ? `${bundle.cores}c / ${bundle.memory} GB` : 'auto', `${val.cores}c / ${val.memory} GB`, `${w.cores || '-'}c / ${w.memory || '-'} GB`, 'Navigator + WorkerNavigator', hwMatch],
      ['OS Platform', expPlatform || 'auto', val.platform, w.platform || 'n/a', 'platform + userAgentData CH', platOk],
      ['Screen & Pointer', expScreen ? `${expScreen} (${expPointer})` : 'auto', `${val.screen} (${val.pointerCoarse ? 'coarse' : 'fine'})`, 'n/a', 'Screen + outer + matchMedia', screenOk],
      ['WebGL Renderer', expGl || 'auto', val.glRenderer, w.glRenderer || 'n/a', 'GL1/GL2 + Worker getParameter', webglOk],
      ['WebGPU / Storage', `${expGpu || 'auto'} · ${expQuotaGiB || 'auto'}`, `${val.webgpu.desc} · ${val.storageBucketGiB}`, 'n/a', 'Adapter.info + estimate() bucket', gpuStorageOk],
      ['Timezone & Locale', `${expTz || 'native'} · ${(val.languages && val.languages[0]) || '-'}`, `${val.tzName} · ${val.language}`, `${w.tzName || 'n/a'} · ${w.language || '-'}`, 'Intl + Date + Worker prelude', tzOk],
      ['Battery / Net / DRM', '76-85% false · Masked EME', val.battery.supported ? `${val.battery.pct}% ${val.battery.charging} · ${val.conn ? val.conn.effectiveType : 'n/a'}` : 'masked', 'n/a', 'getBattery + Connection + EME', batNetOk],
      ['WebAuthn / SafetyNet', `${expectedAuthState} · webdriver: false`, `uvpa:${val.uvpa} · wd:${val.webdriver} · cdc:${val.cdcCount}`, 'clean', 'PublicKeyCredential + toString cloak', secOk]
    ];

    if (el.parityBody) {
      el.parityBody.replaceChildren(...matrixRows.map(([surf, conf, pageVal, workerVal, how, ok]) => {
        const tr = document.createElement('tr');
        [surf, conf, pageVal, workerVal, how].forEach(txt => {
          const td = document.createElement('td');
          td.textContent = String(txt || '-');
          td.title = String(txt || '');
          tr.appendChild(td);
        });
        const tdSt = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = `parity-pill ${ok ? 'pass' : 'warn'}`;
        badge.textContent = ok ? 'Pass' : 'Mismatch';
        tdSt.appendChild(badge);
        tr.appendChild(tdSt);
        return tr;
      }));
    }

    const failedNames = matrixRows.filter(([, , , , , ok]) => !ok).map(([name]) => name).concat(contradictions);
    if (el.parityOverallPill) {
      el.parityOverallPill.textContent = failedNames.length ? `${failedNames.length} Mismatch` : `${matrixRows.length}/${matrixRows.length} Pass`;
      el.parityOverallPill.className = `parity-pill ${failedNames.length ? 'warn' : 'pass'}`;
    }

    if (el.banner && el.bannerTitle && el.bannerDesc && el.bannerPill) {
      if (failedNames.length) {
        el.banner.className = 'lab-top-bar has-warnings';
        el.bannerTitle.textContent = `${failedNames.length} inconsistency / leak issue${failedNames.length === 1 ? '' : 's'} detected (${scopeLabel})`;
        el.bannerDesc.textContent = `Issues: ${failedNames.join(', ')}. Click "Auto-Fix All" to synchronize everything.`;
        el.bannerPill.textContent = `${failedNames.length} Issue${failedNames.length === 1 ? '' : 's'}`;
        el.bannerPill.className = 'parity-pill warn';
      } else {
        el.banner.className = 'lab-top-bar all-clean';
        el.bannerTitle.textContent = `All 9 spoof surfaces & Workers are synchronized · ${scopeLabel}`;
        el.bannerDesc.textContent = 'DNR network headers, page MAIN world, Workers, WebAuthn, and SafetyNet match your active profile.';
        el.bannerPill.textContent = 'Synchronized';
        el.bannerPill.className = 'parity-pill pass';
      }
    }

    if (el.profileDiff) {
      el.profileDiff.textContent = [
        'Configured (Intended)',
        ...intendedLines,
        '',
        'Observed on Selected Website Tab & Worker',
        `Page User-Agent: ${val.ua}`,
        `Worker User-Agent: ${w.ua || 'n/a'}`,
        `Platform / High-Entropy Arch: ${val.platform} (Worker: ${w.platform || 'n/a'}) / ${val.uaDataArch}`,
        `CPU Cores / RAM: Page ${val.cores}c ${val.memory}GB · Worker ${w.cores || '-'}c ${w.memory || '-'}GB`,
        `Screen / Pointer: ${val.screen} (outer ${val.outer}, ${val.pointerCoarse ? 'coarse' : 'fine'})`,
        `WebGL / WebGPU: ${val.glRenderer} | ${val.webgpu.desc} · Storage: ${val.storageBucketGiB}`,
        `Timezone / Locale: Page ${val.tzName} · Worker ${w.tzName || 'n/a'} (${val.language})`
      ].join('\n');
    }
  }

  // ------------------------------------------
  // Action Wiring
  // ------------------------------------------
  if (el.inspectBtn) el.inspectBtn.addEventListener('click', readProfileDiff);
  if (el.targetTab) el.targetTab.addEventListener('change', readProfileDiff);
  if (el.applyBtn) el.applyBtn.addEventListener('click', () => applySpoofSettings({ autoFix: false }));
  if (el.autofixBtn) el.autofixBtn.addEventListener('click', () => applySpoofSettings({ autoFix: true }));

  if (el.openTargetBtn) {
    el.openTargetBtn.addEventListener('click', async () => {
      if (!api || !api.tabs || !api.tabs.create) return;
      const tab = await api.tabs.create({ url: 'https://example.com/', active: false });
      await new Promise(resolve => {
        let done = false;
        const finish = () => { if (!done) { done = true; resolve(); } };
        const onUpd = (id, info) => { if (tab && id === tab.id && info.status === 'complete') { api.tabs.onUpdated.removeListener(onUpd); setTimeout(finish, 300); } };
        api.tabs.onUpdated.addListener(onUpd);
        setTimeout(finish, 4000);
      });
      await populateTargetTabs();
      if (tab && tab.id && el.targetTab) el.targetTab.value = String(tab.id);
      await readProfileDiff();
    });
  }

  // Initial load
  readProfileDiff();
});
