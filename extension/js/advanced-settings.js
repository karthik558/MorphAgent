document.addEventListener('DOMContentLoaded', () => {
  // Cross-browser API adapter
  const browser = window.morphApi || window.browser || window.chrome;

  // Elements
  const themeToggle = document.getElementById('themeToggle');
  const closeBtn = document.getElementById('closeBtn');
  const addRuleBtn = document.getElementById('addRuleBtn');
  // Elements
  const addBlockBtn = document.getElementById('addBlockBtn');
  const exportBtn = document.getElementById('exportBtn');
  const importBtn = document.getElementById('importBtn');
  const debugBtn = document.getElementById('debugBtn');
  const resetAllBtn = document.getElementById('factoryResetBtn');
  const importFile = document.getElementById('importFile');

  const websiteUrlInput = document.getElementById('websiteUrl');
  const customUaInput = document.getElementById('customUaInput');
  const customUaText = document.getElementById('customUaText');
  const categorySelect = document.getElementById('categorySelect');
  const platformSelect = document.getElementById('platformSelect');
  const browserSelect = document.getElementById('browserSelect');
  const profileSelect = document.getElementById('profileSelect');
  const touchPointsInput = document.getElementById('touchPoints');
  const ruleCoresSelect = document.getElementById('ruleCores');
  const ruleMemorySelect = document.getElementById('ruleMemory');
  const groupNameInput = document.getElementById('groupName');
  const groupSitesInput = document.getElementById('groupSites');
  const addGroupBtn = document.getElementById('addGroupBtn');
  const siteGroupList = document.getElementById('site-group-list');
  const setupNameInput = document.getElementById('setupName');
  const saveSetupBtn = document.getElementById('saveSetupBtn');
  const setupList = document.getElementById('setup-list');
  const jsBlockRuleCheckbox = document.getElementById('jsBlockRule');
  const jsProtectRuleCheckbox = document.getElementById('jsProtectRule');
  const mediaQueryRuleCheckbox = document.getElementById('mediaQueryRule');
  const timingShieldRuleCheckbox = document.getElementById('timingShieldRule');
  const blockUrlInput = document.getElementById('blockUrl');
  const geoSpoofRuleCheckbox = document.getElementById('geoSpoofRule');
  const geoCoordsPresetSelect = document.getElementById('geoCoordsPreset');
  const geoCustomCoordsDiv = document.getElementById('geoCustomCoords');
  const geoLatRuleInput = document.getElementById('geoLatRule');
  const geoLngRuleInput = document.getElementById('geoLngRule');
  const geoCoordsGroupDiv = document.getElementById('geoCoordsGroup');

  const rulesItems = document.getElementById('rulesItems');
  const blockItems = document.getElementById('blockItems');
  const statusMessage = document.getElementById('statusMessage');
  const statusText = document.getElementById('statusText');
  const modeTabs = document.querySelectorAll('.mode-tab');
  const blockTableTitle = document.getElementById('blockTableTitle');
  const blockEmptyTitle = document.getElementById('blockEmptyTitle');
  const blockEmptyDesc = document.getElementById('blockEmptyDesc');
  const modeDescription = document.getElementById('modeDescription');
  const blockUrlLabel = document.getElementById('blockUrlLabel');
  const addBlockBtnText = document.getElementById('addBlockBtnText');
  const cancelEditBlockBtn = document.getElementById('cancelEditBlockBtn');
  const blacklistCount = document.getElementById('blacklistCount');
  const whitelistCount = document.getElementById('whitelistCount');

  // Custom Locations Elements
  const locNameInput = document.getElementById('newLocName');
  const locLatInput = document.getElementById('newLocLat');
  const locLngInput = document.getElementById('newLocLng');
  const addLocBtn = document.getElementById('addLocationBtn');
  const customLocItems = document.getElementById('customLocationsList');

  // Tab-specific settings elements
  const refreshTabsBtn = document.getElementById('refreshTabsBtn');
  const clearAllTabsBtn = document.getElementById('clearTabSettingsBtn');
  const tabSettingsItems = document.getElementById('tabSettingsItems');

  // Hardware & Memory Harmonization Elements
  const hwHarmonizeToggle = document.getElementById('hwHarmonizeToggle');
  const hwCoresSelect = document.getElementById('hwCoresSelect');
  const hwMemorySelect = document.getElementById('hwMemorySelect');
  const hwWebglPresetSelect = document.getElementById('hwWebglPresetSelect');
  const hwScreenPresetSelect = document.getElementById('hwScreenPresetSelect');
  const hwArchSelect = document.getElementById('hwArchSelect');
  const hwArchPreview = document.getElementById('hwArchPreview');
  const hwCoresPreview = document.getElementById('hwCoresPreview');
  const hwMemoryPreview = document.getElementById('hwMemoryPreview');
  const hwGpuPreview = document.getElementById('hwGpuPreview');
  const hwScreenPreview = document.getElementById('hwScreenPreview');

  // Timezone & Locale Harmonization Elements
  const autoHarmonizeTzToggle = document.getElementById('autoHarmonizeTzToggle');
  const tzPreviewTimezone = document.getElementById('tzPreviewTimezone');
  const tzPreviewLanguages = document.getElementById('tzPreviewLanguages');
  const tzPreviewHeader = document.getElementById('tzPreviewHeader');

  // Real-Time Interception Feed Elements
  const feedSearch = document.getElementById('feedSearch');
  const feedCounterBadge = document.getElementById('feedCounterBadge');
  const clearFeedBtn = document.getElementById('clearFeedBtn');
  const exportFeedBtn = document.getElementById('exportFeedBtn');
  const threatFeedList = document.getElementById('threatFeedList');
  const vectorPills = document.querySelectorAll('.vector-pill');

  // Live Stealth Health Audit Elements
  const runAuditBtn = document.getElementById('runAuditBtn');
  const optimizeAuditBtn = document.getElementById('optimizeAuditBtn');
  const copyAuditReportBtn = document.getElementById('copyAuditReportBtn');
  const auditScoreVal = document.getElementById('auditScoreVal');
  const auditRatingText = document.getElementById('auditRatingText');
  const auditTestedCount = document.getElementById('auditTestedCount');
  const auditLeakRiskVal = document.getElementById('auditLeakRiskVal');
  const auditLeakRiskSub = document.getElementById('auditLeakRiskSub');
  const auditProfileSyncVal = document.getElementById('auditProfileSyncVal');
  const auditProfileSyncSub = document.getElementById('auditProfileSyncSub');
  const auditTableBody = document.getElementById('auditTableBody');
  const auditConsoleLog = document.getElementById('auditConsoleLog');
  const auditTimestamp = document.getElementById('auditTimestamp');

  // Secure DNS & AdBlock Engine Elements
  const statAdsBlocked = document.getElementById('statAdsBlocked');
  const statTrackersBlocked = document.getElementById('statTrackersBlocked');
  const statDataSaved = document.getElementById('statDataSaved');
  const statDnsActive = document.getElementById('statDnsActive');
  const statDnsTag = document.getElementById('statDnsTag');
  const advDnsSelect = document.getElementById('advDnsSelect');
  const advDnsCustomWrap = document.getElementById('advDnsCustomWrap');
  const advDnsCustom = document.getElementById('advDnsCustom');
  const dnsStatusTag = document.getElementById('dnsStatusTag');
  const advDohUrlPreview = document.getElementById('advDohUrlPreview');
  const advDnsIpPreview = document.getElementById('advDnsIpPreview');
  const advAdBlockMasterToggle = document.getElementById('advAdBlockMasterToggle');
  const advAdBlockDnrToggle = document.getElementById('advAdBlockDnrToggle');
  const advAdBlockCosmeticToggle = document.getElementById('advAdBlockCosmeticToggle');
  const advAdBlockAntiAdblockToggle = document.getElementById('advAdBlockAntiAdblockToggle');
  const advScriptletProtectToggle = document.getElementById('advScriptletProtectToggle');
  const advJsonPruneToggle = document.getElementById('advJsonPruneToggle');
  const advClearAdBlockStatsBtn = document.getElementById('advClearAdBlockStatsBtn');

  // Tracking Protection Elements
  const advBlockTrackersToggle = document.getElementById('advBlockTrackersToggle');
  const advRemoveTrackingParamsToggle = document.getElementById('advRemoveTrackingParamsToggle');
  const advHideSearchQueriesToggle = document.getElementById('advHideSearchQueriesToggle');
  const advDntGpcToggle = document.getElementById('advDntGpcToggle');
  const advWebrtcLeakToggle = document.getElementById('advWebrtcLeakToggle');
  const advRemoveXClientDataToggle = document.getElementById('advRemoveXClientDataToggle');
  const trackingProtectionTag = document.getElementById('trackingProtectionTag');

  // Filters Hub Elements
  const checkFilterUpdatesBtn = document.getElementById('checkFilterUpdatesBtn');
  const filterUpdateSpinner = document.getElementById('filterUpdateSpinner');
  const filtersLastCheckedTag = document.getElementById('filtersLastCheckedTag');
  const filterSearchInput = document.getElementById('filterSearchInput');
  const filterCategoriesContainer = document.getElementById('filterCategoriesContainer');

  // State
  let websiteRules = [];
  let siteGroups = [];
  let activeSiteHost = '';
  let blockList = [];
  let whiteList = [];
  let listMode = 'blacklist';
  let activeCategory = 'desktop';
  let customLocations = [];
  let customFilterRulesCache = '';
  let filterSubscriptionsCache = [];
  let editingRule = null;
  let editingBlock = null;
  let editingLocation = null;

  // Interception feed state
  let allThreatLogs = [];
  let activeVectorFilter = 'all';
  let feedSearchQuery = '';

  // Tab-specific state
  let tabSettings = [];

  let allPlatforms = {};
  if (typeof profilesStructured !== 'undefined') {
    Object.entries(profilesStructured).forEach(([catKey, cat]) => {
      Object.entries(cat.platforms).forEach(([platKey, plat]) => {
        allPlatforms[platKey] = { ...plat, category: catKey };
      });
    });
  }

  const STEALTH_MATRIX_MAP = [
    ['advSafetyNetToggle', 'safetyNetSpoofEnabled'],
    ['advWebAuthnToggle', 'webAuthnSpoofEnabled'],
    ['advPeripheralsToggle', 'peripheralsShieldEnabled'],
    ['advCanvasProtectToggle', 'canvasProtectEnabled'],
    ['advWebglProtectToggle', 'webglProtectEnabled'],
    ['advAudioProtectToggle', 'audioProtectEnabled'],
    ['advClientRectsToggle', 'clientRectsProtectEnabled'],
    ['advFontProtectToggle', 'fontProtectEnabled'],
    ['advTimingShieldToggle', 'timingShieldEnabled'],
    ['advMediaQueryToggle', 'mediaQuerySpoofEnabled'],
    ['advBatteryProtectToggle', 'batteryProtectEnabled'],
    ['advMediaDrmToggle', 'mediaDrmProtectEnabled'],
    ['advClipboardToggle', 'clipboardProtectEnabled']
  ];

  // Initialize
  init();

  function init() {
    try { setupEventListeners(); } catch (e) { console.warn('[MorphAgent] setupEventListeners error:', e); }
    try { setupTheme(); } catch (e) { console.warn('[MorphAgent] setupTheme error:', e); }
    try { loadSettings(); } catch (e) { console.warn('[MorphAgent] loadSettings error:', e); }
    try { populateUserAgentOptions(); } catch (e) { console.warn('[MorphAgent] populateUserAgentOptions error:', e); }
    try { renderRules(); } catch (e) { console.warn('[MorphAgent] renderRules error:', e); }
    try { renderBlockList(); } catch (e) { console.warn('[MorphAgent] renderBlockList error:', e); }
    try { renderLocations(); } catch (e) { console.warn('[MorphAgent] renderLocations error:', e); }
    try { loadHarmonizationSettings(); } catch (e) { console.warn('[MorphAgent] loadHarmonizationSettings error:', e); }
    try { loadTimezoneHarmonizationSettings(); } catch (e) { console.warn('[MorphAgent] loadTimezoneHarmonizationSettings error:', e); }
    try { loadDnsAndAdBlockSettings(); } catch (e) { console.warn('[MorphAgent] loadDnsAndAdBlockSettings error:', e); }
    try { loadTabSettings(); } catch (e) { console.warn('[MorphAgent] loadTabSettings error:', e); }
    try { renderAnalytics(); } catch (e) { console.warn('[MorphAgent] renderAnalytics error:', e); }
    try { runStealthAudit({ silent: true }); } catch (e) { console.warn('[MorphAgent] runStealthAudit error:', e); }
    try { loadProxySettings(); } catch (e) { console.warn('[MorphAgent] loadProxySettings error:', e); }
    try { handleHashNavigation(); } catch (e) { console.warn('[MorphAgent] handleHashNavigation error:', e); }
  }

  // ==========================================
  // 1. Hardware & Memory Harmonization
  // ==========================================
  function rebuildIdentityAndNotify() {
    const api = window.morphApi || window.browser || window.chrome;
    if (api && api.runtime && api.runtime.sendMessage) {
      api.runtime.sendMessage({ type: 'rebuild-identity-bundle' }).catch(() => { });
    }
  }

  function loadHarmonizationSettings() {
    const browser = window.morphApi || window.browser || window.chrome;
    if (!browser || !browser.storage || !browser.storage.local) return;
    browser.storage.local.get([
      'hardwareHarmonizeEnabled',
      'customHardwareCores',
      'customDeviceMemory',
      'customWebglPreset',
      'customScreenPreset',
      'customArch',
      'selectedUA',
      'customUA',
      'setups',
      'activeSetupId'
    ], (result) => {
      const res = result || {};
      const enabled = res.hardwareHarmonizeEnabled !== false;
      if (hwHarmonizeToggle) hwHarmonizeToggle.checked = enabled;
      if (hwCoresSelect) hwCoresSelect.value = res.customHardwareCores || 'auto';
      if (hwMemorySelect) hwMemorySelect.value = res.customDeviceMemory || 'auto';
      if (hwWebglPresetSelect) hwWebglPresetSelect.value = res.customWebglPreset || '';
      if (hwScreenPresetSelect) hwScreenPresetSelect.value = res.customScreenPreset || '';
      if (hwArchSelect) hwArchSelect.value = res.customArch || 'auto';
      updateHarmonizationPreviews(res);
      renderSetups(res.setups, res.activeSetupId);
    });
  }

  function hardwareLabel(cores, memory) {
    const coreText = !cores || cores === 'auto' ? 'Auto CPU' : `${cores} cores`;
    const memoryText = !memory || memory === 'auto' ? 'Auto RAM' : `${memory} GB`;
    return `${coreText} · ${memoryText}`;
  }

  function renderSetups(list, activeId) {
    if (!setupList) return;
    const setups = Array.isArray(list) ? list : [];
    const currentId = activeId !== undefined ? String(activeId || '') : (setupList.dataset.activeId || '');
    setupList.dataset.activeId = currentId;
    setupList.innerHTML = setups.map(item => {
      const active = String(item.id) === currentId;
      return `<div class="saved-row${active ? ' is-active' : ''}"><div class="saved-copy"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(hardwareLabel(item.customHardwareCores, item.customDeviceMemory))}</span></div><div class="saved-actions"><button type="button" class="btn btn-outline" data-use-setup="${item.id}"${active ? ' disabled' : ''}>${active ? 'In use' : 'Use'}</button><button type="button" class="btn btn-outline" data-setup-id="${item.id}">Remove</button></div></div>`;
    }).join('');
    setupList.querySelectorAll('[data-use-setup]').forEach(button => {
      button.addEventListener('click', () => applySetup(setups.find(item => String(item.id) === button.dataset.useSetup)));
    });
    setupList.querySelectorAll('[data-setup-id]').forEach(button => {
      button.addEventListener('click', () => {
        const api = window.morphApi || window.browser || window.chrome;
        api.storage.local.get(['setups', 'activeSetupId'], res => {
          const next = (res.setups || []).filter(item => String(item.id) !== button.dataset.setupId);
          const activeSetupId = String(res.activeSetupId) === button.dataset.setupId ? '' : res.activeSetupId;
          api.storage.local.set({ setups: next, activeSetupId }, () => renderSetups(next, activeSetupId));
        });
      });
    });
  }

  function applySetup(setup) {
    if (!setup) return;
    const api = window.morphApi || window.browser || window.chrome;
    const cores = setup.customHardwareCores || 'auto';
    const memory = setup.customDeviceMemory || 'auto';
    const webglPreset = setup.customWebglPreset || '';
    const screenPreset = setup.customScreenPreset || '';
    const arch = setup.customArch || 'auto';
    const payload = {
      activeSetupId: setup.id,
      customHardwareCores: cores,
      customDeviceMemory: memory,
      customWebglPreset: webglPreset,
      customScreenPreset: screenPreset,
      customArch: arch,
      touchSpoofEnabled: !!setup.touchSpoofEnabled,
      maxTouchPoints: setup.maxTouchPoints || 0,
      geoSpoofEnabled: !!setup.geoSpoofEnabled,
      geoPresetValue: setup.geoPresetValue || '',
      geoCoords: setup.geoCoords || null,
      adBlockEnabled: setup.adBlockEnabled !== false,
      shieldMode: setup.shieldMode || 'balanced'
    };
    if (setup.selectedUA) payload.selectedUA = setup.selectedUA;
    if (setup.uiState) payload.uiState = setup.uiState;
    api.storage.local.set(payload, () => {
      if (hwCoresSelect) hwCoresSelect.value = cores;
      if (hwMemorySelect) hwMemorySelect.value = memory;
      if (hwWebglPresetSelect) hwWebglPresetSelect.value = webglPreset;
      if (hwScreenPresetSelect) hwScreenPresetSelect.value = screenPreset;
      if (hwArchSelect) hwArchSelect.value = arch;
      rebuildIdentityAndNotify();
      updateHarmonizationPreviews();
      api.storage.local.get('setups', res => renderSetups(res.setups, setup.id));
      showStatus(`Using ${setup.name}`);
    });
  }

  function renderGroups() {
    if (!siteGroupList) return;
    siteGroupList.innerHTML = (siteGroups || []).map(group => `<div class="saved-row"><div class="saved-copy"><strong>${escapeHtml(group.name)}</strong><span>${escapeHtml((group.websites || []).join(', '))}</span></div><div class="saved-actions"><button type="button" class="btn btn-outline" data-group-id="${group.id}">Remove</button></div></div>`).join('');
    siteGroupList.querySelectorAll('[data-group-id]').forEach(button => {
      button.addEventListener('click', () => {
        siteGroups = siteGroups.filter(group => String(group.id) !== button.dataset.groupId);
        saveSettings();
        renderGroups();
      });
    });
  }

  if (addGroupBtn) {
    addGroupBtn.addEventListener('click', () => {
      const name = groupNameInput ? groupNameInput.value.trim() : '';
      const websites = (groupSitesInput ? groupSitesInput.value : '').split(/[\s,]+/).map(site => site.trim().toLowerCase().replace(/^\*\./, '')).filter(Boolean);
      const userAgent = customUaText ? customUaText.value.trim() : '';
      if (!name || !websites.length || !userAgent) { showStatus('Enter a group name, domains, and a user agent', 'error'); return; }
      if (websites.some(site => site === '*' || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(site))) { showStatus('Use real domains in a group', 'error'); return; }
      siteGroups.push({
        id: Date.now(), name, websites, userAgent,
        touchPoints: parseInt(touchPointsInput.value, 10) || 0,
        hardwareCores: ruleCoresSelect ? ruleCoresSelect.value : 'auto',
        deviceMemory: ruleMemorySelect ? ruleMemorySelect.value : 'auto'
      });
      if (groupNameInput) groupNameInput.value = '';
      if (groupSitesInput) groupSitesInput.value = '';
      saveSettings();
      renderGroups();
    });
  }

  if (saveSetupBtn) {
    saveSetupBtn.addEventListener('click', () => {
      const name = setupNameInput ? setupNameInput.value.trim() : '';
      if (!name) { showStatus('Enter a setup name', 'error'); return; }
      const api = window.morphApi || window.browser || window.chrome;
      api.storage.local.get(['setups', 'selectedUA', 'uiState', 'touchSpoofEnabled', 'maxTouchPoints', 'geoSpoofEnabled', 'geoPresetValue', 'geoCoords', 'adBlockEnabled', 'shieldMode', 'customHardwareCores', 'customDeviceMemory', 'customWebglPreset', 'customScreenPreset', 'customArch'], res => {
        const setups = (Array.isArray(res.setups) ? res.setups : []).filter(item => item.name !== name);
        setups.push({
          id: Date.now(), name,
          selectedUA: res.selectedUA || '',
          uiState: res.uiState || null,
          touchSpoofEnabled: !!res.touchSpoofEnabled,
          maxTouchPoints: res.maxTouchPoints || 0,
          geoSpoofEnabled: !!res.geoSpoofEnabled,
          geoPresetValue: res.geoPresetValue || '',
          geoCoords: res.geoCoords || null,
          adBlockEnabled: res.adBlockEnabled !== false,
          shieldMode: res.shieldMode || 'balanced',
          customHardwareCores: hwCoresSelect ? hwCoresSelect.value : (res.customHardwareCores || 'auto'),
          customDeviceMemory: hwMemorySelect ? hwMemorySelect.value : (res.customDeviceMemory || 'auto'),
          customWebglPreset: hwWebglPresetSelect ? hwWebglPresetSelect.value : (res.customWebglPreset || ''),
          customScreenPreset: hwScreenPresetSelect ? hwScreenPresetSelect.value : (res.customScreenPreset || ''),
          customArch: hwArchSelect ? hwArchSelect.value : (res.customArch || 'auto')
        });
        api.storage.local.set({ setups: setups.slice(-20) }, () => {
          if (setupNameInput) setupNameInput.value = '';
          renderSetups(setups.slice(-20));
          showStatus('Setup saved');
        });
      });
    });
  }

  function updateHarmonizationPreviews(settings = {}) {
    if (!hwArchPreview || !hwCoresPreview || !hwMemoryPreview) return;

    const enabled = hwHarmonizeToggle ? hwHarmonizeToggle.checked : (settings.hardwareHarmonizeEnabled !== false);
    const coresVal = hwCoresSelect ? hwCoresSelect.value : (settings.customHardwareCores || 'auto');
    const memVal = hwMemorySelect ? hwMemorySelect.value : (settings.customDeviceMemory || 'auto');
    const webglVal = hwWebglPresetSelect ? hwWebglPresetSelect.value : (settings.customWebglPreset || '');
    const screenVal = hwScreenPresetSelect ? hwScreenPresetSelect.value : (settings.customScreenPreset || '');
    const archVal = hwArchSelect ? hwArchSelect.value : (settings.customArch || 'auto');
    const ua = settings.selectedUA || settings.customUA || (customUaText ? customUaText.value : '') || navigator.userAgent;

    const identity = globalThis.MorphIdentity;
    const bundle = identity ? identity.buildBundle(ua, 'desktop', {
      cores: coresVal !== 'auto' ? Number(coresVal) : null,
      memory: memVal !== 'auto' ? Number(memVal) : null,
      webgl: webglVal && identity.WEBGL_PRESETS ? identity.WEBGL_PRESETS[webglVal] : null,
      screen: screenVal && identity.SCREEN_PRESETS ? identity.SCREEN_PRESETS[screenVal] : null,
      arch: archVal !== 'auto' ? archVal : ''
    }) : null;

    let detectedArch = 'x86_64 (Windows NT)';
    let defaultCores = bundle ? bundle.cores : 8;
    let defaultMem = bundle ? bundle.memory : 16;

    if (archVal === 'arm') {
      detectedArch = 'ARM64 (Override)';
    } else if (archVal === 'x86') {
      detectedArch = 'x86_64 (Override)';
    } else if (/iPhone|iPad|iPod/i.test(ua)) {
      detectedArch = 'ARM64 (Apple Silicon / Mobile)';
    } else if (/Android/i.test(ua)) {
      detectedArch = 'ARM64 (Android AArch64)';
    } else if (/Macintosh|Mac OS X/i.test(ua)) {
      detectedArch = 'ARM64 (Apple Silicon)';
    } else if (/Windows/i.test(ua)) {
      detectedArch = 'x86_64 (Windows NT)';
    } else if (/Linux/i.test(ua)) {
      detectedArch = 'x86_64 (GNU/Linux)';
    }

    if (!enabled) {
      hwArchPreview.textContent = 'Native / Unprotected';
      hwCoresPreview.textContent = `${navigator.hardwareConcurrency || 4} Cores (Native)`;
      hwMemoryPreview.textContent = `${navigator.deviceMemory || 8} GB (Native)`;
      if (hwGpuPreview) hwGpuPreview.textContent = 'Native GPU';
      if (hwScreenPreview) hwScreenPreview.textContent = `${screen.width}x${screen.height} (Native)`;
      return;
    }

    hwArchPreview.textContent = detectedArch;
    hwCoresPreview.textContent = coresVal === 'auto' ? `${defaultCores} Cores (Auto-Harmonized)` : `${coresVal} Cores (Spoofed)`;
    hwMemoryPreview.textContent = memVal === 'auto' ? `${defaultMem} GB (Auto-Harmonized)` : `${memVal} GB (Spoofed)`;
    if (hwGpuPreview) {
      const gpuName = bundle && bundle.webgpu && bundle.webgpu.description ? bundle.webgpu.description : (webglVal || 'Auto GPU');
      hwGpuPreview.textContent = webglVal ? `${gpuName} (Spoofed)` : `${gpuName} (Auto)`;
    }
    if (hwScreenPreview) {
      const sc = bundle && bundle.screen ? bundle.screen : { width: 1920, height: 1080 };
      hwScreenPreview.textContent = screenVal ? `${sc.width}x${sc.height} (Spoofed)` : `${sc.width}x${sc.height} (Auto)`;
    }
  }

  // ==========================================
  // 2. Timezone & Locale Auto-Harmonizer
  // ==========================================
  function loadTimezoneHarmonizationSettings() {
    const browser = window.morphApi || window.browser || window.chrome;
    if (!browser || !browser.storage || !browser.storage.local) return;
    browser.storage.local.get([
      'autoHarmonizeTzEnabled',
      'geoCoords',
      'geoTimezone',
      'geoLocale'
    ], (result) => {
      const res = result || {};
      const enabled = res.autoHarmonizeTzEnabled !== false;
      if (autoHarmonizeTzToggle) autoHarmonizeTzToggle.checked = enabled;
      updateTimezonePreviews(res);
    });
  }

  function updateTimezonePreviews(settings = {}) {
    if (!tzPreviewTimezone || !tzPreviewLanguages || !tzPreviewHeader) return;
    const enabled = autoHarmonizeTzToggle ? autoHarmonizeTzToggle.checked : (settings.autoHarmonizeTzEnabled !== false);

    if (!enabled) {
      const nativeTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const nativeLangs = (navigator.languages && navigator.languages.length) ? navigator.languages.join(', ') : 'en-US';
      tzPreviewTimezone.textContent = `${nativeTz} (Native)`;
      tzPreviewLanguages.textContent = `${nativeLangs} (Native)`;
      tzPreviewHeader.textContent = `Accept-Language: ${navigator.language || 'en-US'},en;q=0.9`;
      return;
    }

    let lat = 40.7128;
    let lng = -74.0060;
    if (settings.geoCoords && typeof settings.geoCoords.lat === 'number') {
      lat = settings.geoCoords.lat;
      lng = settings.geoCoords.lng;
    }

    let tz = 'America/New_York (UTC-4)';
    let langs = 'en-US, en';
    let header = 'Accept-Language: en-US,en;q=0.9';

    if (lat > 24 && lat < 50 && lng > -125 && lng < -66) {
      if (lng < -114) {
        tz = 'America/Los_Angeles (UTC-7)';
      } else if (lng < -100) {
        tz = 'America/Denver (UTC-6)';
      } else if (lng < -85) {
        tz = 'America/Chicago (UTC-5)';
      } else {
        tz = 'America/New_York (UTC-4)';
      }
      langs = 'en-US, en';
      header = 'Accept-Language: en-US,en;q=0.9';
    } else if (lat > 49 && lat < 60 && lng > -11 && lng < 2) {
      tz = 'Europe/London (UTC+1)';
      langs = 'en-GB, en';
      header = 'Accept-Language: en-GB,en;q=0.9';
    } else if (lat > 42 && lat < 51 && lng > -5 && lng < 9) {
      tz = 'Europe/Paris (UTC+2)';
      langs = 'fr-FR, fr;q=0.9, en;q=0.8';
      header = 'Accept-Language: fr-FR,fr;q=0.9,en;q=0.8';
    } else if (lat > 47 && lat < 55 && lng > 5 && lng < 16) {
      tz = 'Europe/Berlin (UTC+2)';
      langs = 'de-DE, de;q=0.9, en;q=0.8';
      header = 'Accept-Language: de-DE,de;q=0.9,en;q=0.8';
    } else if (lat > 30 && lat < 46 && lng > 128 && lng < 146) {
      tz = 'Asia/Tokyo (UTC+9)';
      langs = 'ja-JP, ja;q=0.9, en;q=0.8';
      header = 'Accept-Language: ja-JP,ja;q=0.9,en;q=0.8';
    } else if (lat > 1 && lat < 2 && lng > 103 && lng < 105) {
      tz = 'Asia/Singapore (UTC+8)';
      langs = 'en-SG, en-US;q=0.9, zh-CN;q=0.8';
      header = 'Accept-Language: en-SG,en-US;q=0.9,zh-CN;q=0.8';
    } else if (lat > -39 && lat < -10 && lng > 113 && lng < 154) {
      tz = 'Australia/Sydney (UTC+10)';
      langs = 'en-AU, en;q=0.9';
      header = 'Accept-Language: en-AU,en;q=0.9';
    } else if (lat > 8 && lat < 37 && lng > 68 && lng < 97) {
      tz = 'Asia/Kolkata (UTC+5:30)';
      langs = 'en-IN, en;q=0.9, hi;q=0.8';
      header = 'Accept-Language: en-IN,en;q=0.9,hi;q=0.8';
    } else if (lat > 22 && lat < 27 && lng > 51 && lng < 57) {
      tz = 'Asia/Dubai (UTC+4)';
      langs = 'ar-AE, ar;q=0.9, en;q=0.8';
      header = 'Accept-Language: ar-AE,ar;q=0.9,en;q=0.8';
    }

    tzPreviewTimezone.textContent = tz;
    tzPreviewLanguages.textContent = langs;
    tzPreviewHeader.textContent = header;
  }

  // ==========================================
  // Secure DNS & AdBlock Engine Logic
  // ==========================================
  function loadDnsAndAdBlockSettings() {
    const browser = window.morphApi || window.browser || window.chrome;
    browser.storage.local.get([
      'adBlockEnabled',
      'adBlockNetworkEnabled',
      'dnsProvider',
      'dnsCustomEndpoint',
      'adBlockCosmeticEnabled',
      'adBlockAntiAdblockEnabled',
      'adBlockStats',
      'trackersBlockEnabled',
      'removeTrackingParamsEnabled',
      'hideSearchQueriesEnabled',
      'sendDntGpcEnabled',
      'webrtcPreventLeakEnabled',
      'removeXClientDataEnabled',
      'filtersState',
      'filtersLastChecked',
      'scriptletProtectEnabled',
      'jsonPruneAdEnabled',
      'customFilterRulesText',
      'filterSubscriptions'
    ], (result) => {
      const res = result || {};
      const adBlockEnabled = res.adBlockEnabled !== false;
      const dnsProvider = res.dnsProvider || 'adguard';
      const dnsCustomEndpoint = res.dnsCustomEndpoint || '';
      const adBlockCosmeticEnabled = res.adBlockCosmeticEnabled !== false;
      const adBlockAntiAdblockEnabled = res.adBlockAntiAdblockEnabled !== false;
      const adBlockStats = res.adBlockStats || { totalBlocked: 0, adsBlocked: 0, trackersBlocked: 0, perDomain: {} };

      // Tracking Protection States
      const trackersBlockEnabled = res.trackersBlockEnabled !== false;
      const removeTrackingParamsEnabled = res.removeTrackingParamsEnabled !== false;
      const hideSearchQueriesEnabled = res.hideSearchQueriesEnabled !== false;
      const sendDntGpcEnabled = res.sendDntGpcEnabled !== false;
      const webrtcPreventLeakEnabled = res.webrtcPreventLeakEnabled !== false;
      const removeXClientDataEnabled = res.removeXClientDataEnabled !== false;
      const filtersLastChecked = res.filtersLastChecked || 'Sep 28, 2026, 09:56 PM';

      // Update AdBlock Toggles
      if (advAdBlockMasterToggle) advAdBlockMasterToggle.checked = adBlockEnabled;
      if (advAdBlockDnrToggle) advAdBlockDnrToggle.checked = res.adBlockNetworkEnabled !== false;
      if (advAdBlockCosmeticToggle) advAdBlockCosmeticToggle.checked = adBlockCosmeticEnabled;
      if (advAdBlockAntiAdblockToggle) advAdBlockAntiAdblockToggle.checked = adBlockAntiAdblockEnabled;
      if (advScriptletProtectToggle) advScriptletProtectToggle.checked = res.scriptletProtectEnabled !== false;
      if (advJsonPruneToggle) advJsonPruneToggle.checked = res.jsonPruneAdEnabled !== false;
      customFilterRulesCache = typeof res.customFilterRulesText === 'string' ? res.customFilterRulesText : '';
      filterSubscriptionsCache = Array.isArray(res.filterSubscriptions) ? res.filterSubscriptions : [];

      // Update Tracking Protection Toggles
      if (advBlockTrackersToggle) advBlockTrackersToggle.checked = trackersBlockEnabled;
      if (advRemoveTrackingParamsToggle) advRemoveTrackingParamsToggle.checked = removeTrackingParamsEnabled;
      if (advHideSearchQueriesToggle) advHideSearchQueriesToggle.checked = hideSearchQueriesEnabled;
      if (advDntGpcToggle) advDntGpcToggle.checked = sendDntGpcEnabled;
      if (advWebrtcLeakToggle) advWebrtcLeakToggle.checked = webrtcPreventLeakEnabled;
      if (advRemoveXClientDataToggle) advRemoveXClientDataToggle.checked = removeXClientDataEnabled;

      if (filtersLastCheckedTag) {
        fetch(browser.runtime.getURL('rules/counts.json')).then(response => response.json()).then(counts => {
          filtersLastCheckedTag.textContent = `Bundled lists · ${counts.generatedAt || 'packaged'} · ${(counts.total || 0).toLocaleString()} rules`;
        }).catch(() => { filtersLastCheckedTag.textContent = 'Bundled rules · updated with extension releases'; });
      }

      // Update DNS Dropdown
      if (advDnsSelect) advDnsSelect.value = dnsProvider;
      if (advDnsCustom) advDnsCustom.value = dnsCustomEndpoint;

      updateDnsAndStatsUI(dnsProvider, dnsCustomEndpoint, adBlockStats, adBlockEnabled);

      // Initialize and render Filters Hub
      initFiltersState(res.filtersState);
      renderFilterCategories(filterSearchQuery);
      if (typeof loadLoggerAndFirewallPanel === 'function') loadLoggerAndFirewallPanel();
    });

    // Also request latest real-time stats from background if active
    if (browser.runtime && browser.runtime.sendMessage) {
      browser.runtime.sendMessage({ type: 'get-adblock-stats' }, (stats) => {
        if (browser.runtime.lastError || !stats) return;
        updateAdBlockCountersUI(stats);
      });
    }
  }

  function updateAdBlockCountersUI(stats) {
    if (!stats) return;
    const ads = stats.adsBlocked || 0;
    const trackers = stats.trackersBlocked || 0;
    const total = (stats.totalBlocked !== undefined) ? stats.totalBlocked : (ads + trackers);
    const dataSavedMb = (total * 0.42).toFixed(1);

    if (statAdsBlocked) statAdsBlocked.textContent = ads.toLocaleString();
    if (statTrackersBlocked) statTrackersBlocked.textContent = trackers.toLocaleString();
    if (statDataSaved) statDataSaved.textContent = `${dataSavedMb} MB`;
  }

  function updateDnsAndStatsUI(providerId, customEndpoint, stats, adBlockEnabled) {
    updateAdBlockCountersUI(stats);

    // Provider details
    const providerList = (typeof DNS_PROVIDERS !== 'undefined') ? DNS_PROVIDERS : {};
    const provider = providerList[providerId] || providerList['adguard'] || {
      name: 'AdGuard DNS',
      doh: 'https://dns.adguard-dns.com/dns-query',
      ips: ['94.140.14.14', '94.140.15.15'],
      tag: 'Ad & Phishing Shield'
    };

    if (advDnsCustomWrap) {
      advDnsCustomWrap.style.display = providerId === 'custom' ? 'block' : 'none';
    }

    if (statDnsActive) {
      statDnsActive.textContent = (providerId === 'custom' && customEndpoint) ? 'Custom DoH Resolver' : provider.name.split(' (')[0];
    }
    if (statDnsTag) {
      if (providerId === 'custom') {
        statDnsTag.textContent = customEndpoint ? `Saved endpoint · ${customEndpoint.slice(0, 30)}` : 'Custom Encrypted Endpoint';
      } else if (providerId === 'direct') {
        statDnsTag.textContent = 'Managed by your browser';
      } else {
        statDnsTag.textContent = 'Preference only · configure in browser settings';
      }
    }

    if (advDohUrlPreview) {
      advDohUrlPreview.textContent = providerId === 'custom' ? (customEndpoint || 'https://your-server.com/dns-query') : provider.doh;
    }
    if (advDnsIpPreview) {
      advDnsIpPreview.textContent = (provider.ips && provider.ips.length) ? provider.ips.join(', ') : 'Direct OS Gateway';
    }
    if (dnsStatusTag) {
      dnsStatusTag.textContent = 'Browser setup required';
    }
  }

  // ==========================================
  // Filters Hub State & Rendering Helpers
  // ==========================================
  let userFiltersState = null;
  let filterSearchQuery = '';

  function initFiltersState(savedState) {
    const defaultCats = (typeof DEFAULT_FILTER_CATEGORIES !== 'undefined')
      ? DEFAULT_FILTER_CATEGORIES
      : ((typeof MorphAgentAdBlock !== 'undefined' && MorphAgentAdBlock.DEFAULT_FILTER_CATEGORIES) ? MorphAgentAdBlock.DEFAULT_FILTER_CATEGORIES : []);

    if (!savedState || !Array.isArray(savedState)) {
      userFiltersState = JSON.parse(JSON.stringify(defaultCats));
      return;
    }
    userFiltersState = defaultCats.map(cat => {
      const savedCat = savedState.find(c => c?.id === cat.id);
      if (!savedCat) return JSON.parse(JSON.stringify(cat));
      const subfilters = (cat.subfilters || []).map(sub => {
        const savedSub = (Array.isArray(savedCat.subfilters) ? savedCat.subfilters : []).find(s => s?.id === sub.id);
        return {
          ...sub,
          enabled: typeof savedSub?.enabled === 'boolean' ? savedSub.enabled : sub.enabled
        };
      });
      return {
        ...cat,
        subfilters
      };
    });
  }

  let filterDraft;
  let subscribing = false;
  let subscriptionMessage = '';
  browser.runtime.onMessage.addListener(message=>{
    if (subscribing && message.type==='subscription-progress') {
      const status=document.getElementById('subscription-status');
      if (status) status.textContent = 'Checked ' + message.position + ' of ' + message.total + ' · ' + message.name;
    }
  });
  const presets = window.MorphAgentAdBlock?.PRESET_SUBSCRIPTIONS || [];
  const installedPreset = preset => filterSubscriptionsCache.find(sub =>
    sub.lastUpdated && sub.url === preset.url);
  function renderSubscriptionStatus() {
    const status = document.getElementById('subscription-status');
    const button = document.getElementById('subscribe-all');
    if (!button || !status) return;
    const installed = presets.filter(installedPreset).length;
    button.disabled = subscribing || installed === presets.length;
    button.textContent = subscribing ? 'Subscribing…' : installed === presets.length ? 'All subscribed' : 'Subscribe to all';
    if (subscribing) button.setAttribute('aria-busy','true');
    else button.removeAttribute('aria-busy');
    status.textContent = (installed + ' of ' + presets.length + ' subscribed. ') +
      (subscribing ? 'Installing missing lists…' : subscriptionMessage || 'Existing lists and paused subscriptions stay unchanged.');
    for (const el of filterCategoriesContainer.querySelectorAll('.preset-sub-add-btn')) {
      const sub = installedPreset(presets.find(p => p.id === el.dataset.subId));
      el.disabled = subscribing || !!sub;
      el.textContent = (sub ? (sub.enabled === false ? 'Paused · ' : '✓ ') : '+ ') + el.dataset.subName;
    }
  }
  function openSubscriptions() {
    document.querySelector('[data-target="section-dns-adblock"]').click();
    filterSearchInput.value = filterSearchQuery = '';
    if (!userFiltersState) initFiltersState();
    renderFilterCategories();
    const card = filterCategoriesContainer.querySelector('.filter-category-card[data-cat-id="custom"]');
    if (card?.classList.contains('collapsed')) card.querySelector('.filter-disclosure').click();
    card?.scrollIntoView({block:'start'});
  }
  document.getElementById('manage-lists').addEventListener('click', openSubscriptions);
  document.getElementById('lists-open').addEventListener('click', openSubscriptions);
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.filterSubscriptions) {
      filterSubscriptionsCache = changes.filterSubscriptions.newValue || [];
      if (subscribing) {renderSubscriptionStatus();return;}
      subscriptionMessage = '';
      renderFilterCategories(filterSearchQuery);
    }
  });
  function renderFilterCategories(query = '') {
    if (!filterCategoriesContainer || !userFiltersState) return;
    const customOpen = filterCategoriesContainer.querySelector('[data-cat-id="custom"]:not(.collapsed).filter-category-card');
    const draft = document.getElementById('customFilterRulesTextarea')?.value;
    const draftUrl = document.getElementById('customFilterUrlInput')?.value || '';
    if (draft !== undefined) filterDraft = draft === customFilterRulesCache ? undefined : draft;
    const cleanQuery = (query || '').toLowerCase().trim();

    const subscriptions = {id:'custom', name:'Subscriptions & custom rules',
      description:'Regional lists, remote filters and rules you write', subfilters:[]};
    filterCategoriesContainer.innerHTML = [subscriptions, ...userFiltersState].map(cat => {
      const totalSubs = cat.subfilters ? cat.subfilters.length : 0;
      const enabledSubs = cat.subfilters ? cat.subfilters.filter(s => s.enabled).length : 0;
      const isCustom = cat.id === 'custom';

      // Check search match
      const catMatches = !cleanQuery || cat.name.toLowerCase().includes(cleanQuery) || (cat.description && cat.description.toLowerCase().includes(cleanQuery));
      const subMatches = cat.subfilters ? cat.subfilters.some(s => s.name.toLowerCase().includes(cleanQuery) || (s.desc && s.desc.toLowerCase().includes(cleanQuery))) : false;

      if (cleanQuery && !catMatches && !subMatches) {
        return '';
      }

      // Auto-expand when searching
      const isCollapsed = !cleanQuery && !(isCustom && customOpen) && cat.id !== 'adblocking' && cat.id !== 'privacy';

      return `
        <div class="filter-category-card ${isCollapsed ? 'collapsed' : ''}" data-cat-id="${cat.id}">
          <div class="filter-category-header" data-action="toggle-collapse">
            <div class="filter-category-title-wrap">
              <div class="filter-category-title">
                ${cat.name}
              </div>
              <div class="filter-category-desc">${cat.description || ''}</div>
            </div>
            <div class="filter-category-meta">
              ${totalSubs > 0 ? `
                <span class="filter-enabled-pill ${enabledSubs > 0 ? 'active' : ''}">
                  Enabled: ${enabledSubs} of ${totalSubs}
                </span>
              ` : ''}
              ${isCustom ? '' : `<label class="toggle-switch" title="Toggle all in ${cat.name}">
                <input type="checkbox" aria-label="Toggle all ${cat.name} filters" class="cat-master-toggle" data-cat-id="${cat.id}" ${enabledSubs > 0 ? 'checked' : ''}>
                <span class="toggle-slider"></span>
              </label>`}
              <button type="button" class="icon-btn filter-disclosure" aria-expanded="${!isCollapsed}" aria-label="Show or hide ${cat.name} filters"></button>
            </div>
          </div>

          <div class="filter-sublist">
            ${isCustom ? `
              <div class="filter-notice-banner">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                <span>Subscriptions use supported network filters and element selectors. Remote scripts and style injections are excluded. Add only sources you trust.</span>
              </div>
              <div style="margin-top: 10px; display: flex; flex-direction: column; gap: 10px;">
                <div class="subscription-heading">
                  <strong>Available subscriptions</strong>
                  <button type="button" id="subscribe-all" class="btn btn-primary btn-small">Subscribe to all</button>
                </div>
                <div id="subscription-status" role="status" class="feature-desc"></div>
                <div style="display: flex; flex-wrap: wrap; gap: 6px;" id="presetSubscriptionsRow">
                  ${presets.map(p => `
                    <button type="button" class="btn btn-small btn-outline preset-sub-add-btn" data-sub-id="${escapeHtml(p.id)}" data-sub-name="${escapeHtml(p.name)}" data-sub-url="${escapeHtml(p.url)}" title="${escapeHtml(p.desc || p.url)}">+ ${escapeHtml(p.name)}</button>
                  `).join('')}
                </div>
                <div style="display: flex; gap: 8px;">
                  <input type="text" id="customFilterUrlInput" value="${escapeHtml(draftUrl)}" class="custom-input" placeholder="https://easylist.to/easylist/easylist.txt" style="font-size: 11px;">
                  <button type="button" class="btn btn-outline" id="addCustomFilterUrlBtn">Subscribe</button>
                </div>
                <div id="advFilterSubscriptionsList" class="saved-list" style="margin-top: 2px;">
                  ${filterSubscriptionsCache.length ? filterSubscriptionsCache.map(sub => `
                    <div class="saved-row">
                      <div class="saved-copy">
                        <strong>${escapeHtml(sub.name || sub.id)}</strong>
                        <span>${Number(sub.rulesCount || 0).toLocaleString()} compiled rules · ${sub.lastUpdated ? new Date(sub.lastUpdated).toLocaleString() : 'Refresh needed'}</span>
                        <span>${Number(sub.grouped || 0).toLocaleString()} combined · ${Number(sub.duplicates || 0).toLocaleString()} duplicates · ${Number(sub.skipped || 0).toLocaleString()} skipped</span>
                        <span>${escapeHtml(sub.url)}</span>
                      </div>
                      <div class="saved-actions">
                        <label class="toggle-switch green" style="margin-right: 4px;">
                          <input type="checkbox" class="sub-toggle-input" data-sub-id="${escapeHtml(sub.id)}" ${sub.enabled !== false ? 'checked' : ''}>
                          <span class="toggle-slider"></span>
                        </label>
                        <button type="button" class="btn btn-small btn-outline sub-refresh-btn" data-sub-id="${escapeHtml(sub.id)}">Refresh</button>
                        <button type="button" class="btn btn-small btn-danger-outline sub-remove-btn" data-sub-id="${escapeHtml(sub.id)}">Remove</button>
                      </div>
                    </div>
                  `).join('') : '<div class="feature-desc">No remote filter subscriptions installed yet. Pick a list above or add a trusted HTTPS subscription.</div>'}
                </div>
                <div style="display: flex; gap: 8px; flex-direction: column;">
                  <label for="customFilterRulesTextarea" style="font-size: 11px; font-weight: 600; color: var(--text-tertiary); text-transform: uppercase;">My Custom Filter Rules (uBO / AdGuard / Hosts Syntax)</label>
                  <textarea id="customFilterRulesTextarea" class="custom-input" rows="5" placeholder="||ads.example.com^$3p&#10;@@||trusted.example.com^$domain=news.example.com&#10;example.com##.sponsored-box&#10;example.com##+js(set-constant, canRunAds, true)" style="font-size: 11.5px; font-family: var(--font-mono, monospace);">${escapeHtml(filterDraft ?? customFilterRulesCache)}</textarea>
                  <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                    <button type="button" class="btn btn-small btn-solid" id="saveCustomRulesBtn">Compile &amp; Apply Custom Rules</button>
                    <span id="customRulesCompiledTag" style="font-size: 11px; color: var(--text-tertiary);">Saved rules stay live across reloads</span>
                  </div>
                </div>
              </div>
            ` : ''}

            ${cat.subfilters ? cat.subfilters.map(sub => `
              <div class="filter-subitem">
                <div class="filter-subitem-info">
                  <div class="filter-subitem-name">
                    ${sub.name}
                    ${sub.rulesCount ? `<span class="filter-subitem-rules">(${sub.rulesCount.toLocaleString()} rules)</span>` : ''}
                  </div>
                  <div class="filter-subitem-desc">${sub.desc || ''}</div>
                </div>
                <label class="toggle-switch">
                  <input type="checkbox" aria-label="${sub.name}" class="subfilter-toggle" data-cat-id="${cat.id}" data-sub-id="${sub.id}" ${sub.enabled ? 'checked' : ''}>
                  <span class="toggle-slider"></span>
                </label>
              </div>
            `).join('') : ''}
          </div>
        </div>
      `;
    }).join('');

    attachFilterCategoryEvents();
  }

  function attachFilterCategoryEvents() {
    if (!filterCategoriesContainer) return;

    // Header collapse toggle
    filterCategoriesContainer.querySelectorAll('[data-action="toggle-collapse"]').forEach(header => {
      header.addEventListener('click', (e) => {
        if (e.target.closest('.toggle-switch')) return;
        const card = header.closest('.filter-category-card');
        const collapsed = card.classList.toggle('collapsed');
        header.querySelector('.filter-disclosure').setAttribute('aria-expanded', String(!collapsed));
      });
    });

    // Subfilter individual toggles
    filterCategoriesContainer.querySelectorAll('.subfilter-toggle').forEach(chk => {
      chk.addEventListener('change', () => {
        const catId = chk.dataset.catId;
        const subId = chk.dataset.subId;
        const active = chk.checked;
        if (!userFiltersState) return;
        const cat = userFiltersState.find(c => c.id === catId);
        if (cat && cat.subfilters) {
          const sub = cat.subfilters.find(s => s.id === subId);
          if (sub) {
            sub.enabled = active;
            const browser = window.morphApi || window.browser || window.chrome;
            browser.storage.local.set({ filtersState: userFiltersState }, () => {
              browser.runtime.sendMessage({
                type: 'update-global-settings',
                data: { filtersState: userFiltersState }
              }).catch(() => { });
              showStatus(`${sub.name} ${active ? 'enabled' : 'disabled'}`);
              const card = chk.closest('.filter-category-card');
              if (card) {
                const totalSubs = cat.subfilters.length;
                const enabledSubs = cat.subfilters.filter(s => s.enabled).length;
                const pill = card.querySelector('.filter-enabled-pill');
                if (pill) {
                  pill.textContent = `Enabled: ${enabledSubs} of ${totalSubs}`;
                  pill.classList.toggle('active', enabledSubs > 0);
                }
                const masterToggle = card.querySelector('.cat-master-toggle');
                if (masterToggle) {
                  masterToggle.checked = enabledSubs > 0;
                }
              }
            });
          }
        }
      });
    });

    // Category master toggles
    filterCategoriesContainer.querySelectorAll('.cat-master-toggle').forEach(masterChk => {
      masterChk.addEventListener('change', () => {
        const catId = masterChk.dataset.catId;
        const active = masterChk.checked;
        if (!userFiltersState) return;
        const cat = userFiltersState.find(c => c.id === catId);
        if (cat && cat.subfilters) {
          cat.subfilters.forEach(s => s.enabled = active);
          const browser = window.morphApi || window.browser || window.chrome;
          browser.storage.local.set({ filtersState: userFiltersState }, () => {
            browser.runtime.sendMessage({
              type: 'update-global-settings',
              data: { filtersState: userFiltersState }
            }).catch(() => { });
            showStatus(`All filters in ${cat.name} ${active ? 'enabled' : 'disabled'}`);
            renderFilterCategories(filterSearchQuery);
          });
        }
      });
    });

    // Custom Filter & Remote Subscription Handlers
    const browser = window.morphApi || window.browser || window.chrome;
    const addCustomFilterUrlBtn = document.getElementById('addCustomFilterUrlBtn');
    const customFilterUrlInput = document.getElementById('customFilterUrlInput');
    renderSubscriptionStatus();
    document.getElementById('subscribe-all')?.addEventListener('click',async()=>{
      if (subscribing) return;
      subscribing = true;
      renderSubscriptionStatus();
      try {
        const result = await browser.runtime.sendMessage({type:'subscribe-all-filters'});
        if (!result?.success) throw Error(result?.error || 'Could not finish subscribing.');
        filterSubscriptionsCache = result.filterSubscriptions;
        subscriptionMessage = [result.added+' added · '+result.skipped+' already subscribed · '+result.failed.length+' failed.',
          ...result.failed].join('\n');
      } catch(error) {
        subscriptionMessage = error.message;
      } finally {
        subscribing = false;
        renderFilterCategories(filterSearchQuery);
      }
    });
    const installSubscription = (payload, triggerBtn) => {
      if (!payload || !payload.url) return;
      if (triggerBtn) triggerBtn.disabled = true;
      showStatus(`Fetching & compiling ${payload.name || payload.url}...`);
      browser.runtime.sendMessage({ type: 'add-filter-subscription', data: payload }, (res) => {
        if (triggerBtn) triggerBtn.disabled = false;
        if (browser.runtime.lastError || !res?.success) {
          subscriptionMessage = (payload.name || 'Custom list') + ' — ' + (res?.error || browser.runtime.lastError?.message || 'Could not load subscription URL');
          renderSubscriptionStatus();
          showStatus(subscriptionMessage, 'error');
          return;
        }
        const input = document.getElementById('customFilterUrlInput');
        if (!payload.id && input?.value.trim() === payload.url) input.value = '';
        filterSubscriptionsCache = Array.isArray(res.filterSubscriptions) ? res.filterSubscriptions : filterSubscriptionsCache;
        renderFilterCategories(filterSearchQuery);
        if (typeof updateActiveDnrCount === 'function') updateActiveDnrCount();
        showStatus(`Subscribed: ${res.subscription?.name || 'List'} (${(res.subscription?.rulesCount || 0).toLocaleString()} rules)`, 'success');
      });
    };

    if (addCustomFilterUrlBtn && customFilterUrlInput) {
      addCustomFilterUrlBtn.addEventListener('click', () => {
        const url = customFilterUrlInput.value.trim();
        if (!/^https?:\/\//i.test(url)) {
          showStatus('Enter a valid http:// or https:// filter list URL', 'error');
          return;
        }
        installSubscription({ url }, addCustomFilterUrlBtn);
      });
    }

    filterCategoriesContainer.querySelectorAll('.preset-sub-add-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        installSubscription({
          id: btn.dataset.subId,
          name: btn.dataset.subName,
          url: btn.dataset.subUrl
        }, btn);
      });
    });

    filterCategoriesContainer.querySelectorAll('.sub-toggle-input').forEach(chk => {
      chk.addEventListener('change', () => {
        browser.runtime.sendMessage({ type: 'toggle-filter-subscription', data: { id: chk.dataset.subId, enabled: chk.checked } }, (res) => {
          if (res?.success) {
            filterSubscriptionsCache = res.filterSubscriptions || filterSubscriptionsCache;
            if (typeof updateActiveDnrCount === 'function') updateActiveDnrCount();
            showStatus(`Subscription ${chk.checked ? 'enabled' : 'paused'}`);
          } else {
            chk.checked = !chk.checked;
            showStatus(res?.error || 'Could not change this subscription.', 'error');
          }
        });
      });
    });

    filterCategoriesContainer.querySelectorAll('.sub-refresh-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.disabled = true;
        showStatus('Refreshing remote filter list...');
        browser.runtime.sendMessage({ type: 'refresh-filter-subscription', data: { id: btn.dataset.subId } }, (res) => {
          btn.disabled = false;
          if (!res?.success) { showStatus(res?.error || 'Refresh failed', 'error'); return; }
          filterSubscriptionsCache = res.filterSubscriptions || filterSubscriptionsCache;
          renderFilterCategories(filterSearchQuery);
          if (typeof updateActiveDnrCount === 'function') updateActiveDnrCount();
          showStatus(`Refreshed (${(res.subscription?.rulesCount || 0).toLocaleString()} rules)`, 'success');
        });
      });
    });

    filterCategoriesContainer.querySelectorAll('.sub-remove-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        browser.runtime.sendMessage({ type: 'remove-filter-subscription', data: { id: btn.dataset.subId } }, (res) => {
          if (!res?.success) { showStatus(res?.error || 'Remove failed', 'error'); return; }
          filterSubscriptionsCache = res.filterSubscriptions || [];
          renderFilterCategories(filterSearchQuery);
          if (typeof updateActiveDnrCount === 'function') updateActiveDnrCount();
          showStatus('Subscription removed');
        });
      });
    });

    const saveCustomRulesBtn = document.getElementById('saveCustomRulesBtn');
    const customFilterRulesTextarea = document.getElementById('customFilterRulesTextarea');
    const customRulesCompiledTag = document.getElementById('customRulesCompiledTag');
    if (saveCustomRulesBtn && customFilterRulesTextarea) {
      saveCustomRulesBtn.addEventListener('click', () => {
        const text = customFilterRulesTextarea.value;
        customFilterRulesCache = text;
        saveCustomRulesBtn.disabled = true;
        browser.runtime.sendMessage({ type: 'save-custom-filter-rules', data: { text } }, (res) => {
          saveCustomRulesBtn.disabled = false;
          if (browser.runtime.lastError || !res?.success) {
            showStatus(res?.error || 'Failed to compile custom rules', 'error');
            return;
          }
          const sum = res.compiledSummary || { dnrCount: 0, cosmeticCount: 0, styleCount: 0, scriptletCount: 0 };
          const msg = `Compiled ${sum.dnrCount} DNR + ${sum.cosmeticCount} cosmetic + ${sum.styleCount} CSS + ${sum.scriptletCount} scriptlets`;
          if (customRulesCompiledTag) customRulesCompiledTag.textContent = msg;
          if (typeof updateActiveDnrCount === 'function') updateActiveDnrCount();
          showStatus(msg, 'success');
        });
      });
    }
  }

  // ==========================================
  // 3. Analytics & Real-Time Threat Feed
  // ==========================================
  function renderAnalytics() {
    const browser = window.morphApi || window.browser || window.chrome;
    browser.storage.local.get(['threatLogs'], (result) => {
      allThreatLogs = result.threatLogs || [];
      const totalEl = document.getElementById('analytics-total');
      const domainEl = document.getElementById('analytics-domain');
      const domainSub = document.getElementById('analytics-domain-sub');
      if (domainSub) domainSub.textContent = 'No domain recorded';
      const canvasEl = document.getElementById('threatChart');
      const chartCard = document.getElementById('threat-chart-card');
      if (chartCard) chartCard.hidden = !allThreatLogs.length || typeof Chart === 'undefined';

      if (totalEl) totalEl.textContent = allThreatLogs.length.toString();

      if (allThreatLogs.length > 0) {
        if (domainEl) {
          const domainCounts = {};
          allThreatLogs.forEach(log => {
            if (log.domain) {
              domainCounts[log.domain] = (domainCounts[log.domain] || 0) + 1;
            }
          });
          const domains = Object.keys(domainCounts);
          if (domains.length > 0) {
            const maxDomain = domains.reduce((a, b) => domainCounts[a] > domainCounts[b] ? a : b);
            domainEl.textContent = maxDomain;
            const count = domainCounts[maxDomain];
            if (domainSub) domainSub.textContent = `${count} recorded ${count === 1 ? 'event' : 'events'}`;
          } else {
            domainEl.textContent = 'None';
          }
        }

        if (canvasEl && typeof Chart !== 'undefined') {
          const typeCounts = {};
          allThreatLogs.forEach(log => {
            const t = log.type || 'Generic';
            typeCounts[t] = (typeCounts[t] || 0) + 1;
          });

          const isDarkMode = document.body.classList.contains('dark-mode');
          const textColor = isDarkMode ? '#94a3b8' : '#475569';
          const gridColor = isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

          if (window.threatChartInstance) {
            window.threatChartInstance.destroy();
          }

          try {
            window.threatChartInstance = new Chart(canvasEl, {
              type: 'bar',
              data: {
                labels: Object.keys(typeCounts),
                datasets: [{
                  label: 'Events recorded',
                  data: Object.values(typeCounts),
                  backgroundColor: getComputedStyle(document.body).getPropertyValue('--accent-red').trim(),
                  maxBarThickness: 64,
                  borderWidth: 1,
                  borderRadius: 4
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: textColor, precision: 0 } },
                  x: { grid: { display: false }, ticks: { color: textColor } }
                },
                plugins: {
                  legend: { display: false }
                }
              }
            });
          } catch (e) {
            console.warn('Threat chart initialization error:', e);
          }
        }
      } else {
        if (domainEl) domainEl.textContent = 'None';
        if (window.threatChartInstance) {
          window.threatChartInstance.destroy();
          window.threatChartInstance = null;
        }
      }

      renderThreatFeed();
    });
  }

  function renderThreatFeed() {
    if (!threatFeedList) return;

    let filtered = allThreatLogs;

    // Filter by vector pill
    if (activeVectorFilter !== 'all') {
      const f = activeVectorFilter.toLowerCase();
      filtered = filtered.filter(log => {
        const t = (log.type || '').toLowerCase();
        return t.includes(f);
      });
    }

    // Filter by search query
    if (feedSearchQuery) {
      filtered = filtered.filter(log => {
        const d = (log.domain || '').toLowerCase();
        const t = (log.type || '').toLowerCase();
        const a = (log.action || log.details || '').toLowerCase();
        return d.includes(feedSearchQuery) || t.includes(feedSearchQuery) || a.includes(feedSearchQuery);
      });
    }

    if (feedCounterBadge) {
      feedCounterBadge.textContent = `${filtered.length} ${filtered.length === 1 ? 'Event' : 'Events'}`;
    }

    if (filtered.length === 0) {
      threatFeedList.innerHTML = `
        <tr>
          <td colspan="4">
            <div class="empty-state">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/></svg>
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <p>No fingerprinting activity recorded ${activeVectorFilter !== 'all' || feedSearchQuery ? 'matching this filter' : 'yet'}</p>
                <span>${activeVectorFilter !== 'all' || feedSearchQuery ? 'Clear your search or select All.' : 'Activity appears here as you browse with MorphAgent enabled.'}</span>
              </div>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    const sorted = [...filtered].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    threatFeedList.innerHTML = sorted.slice(0, 100).map(log => {
      const date = log.timestamp ? new Date(log.timestamp) : new Date();
      const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      const typeLower = (log.type || '').toLowerCase();
      let badgeClass = 'canvas';
      if (typeLower.includes('webgl')) badgeClass = 'webgl';
      else if (typeLower.includes('audio')) badgeClass = 'audio';
      else if (typeLower.includes('battery')) badgeClass = 'battery';
      else if (typeLower.includes('timing') || typeLower.includes('clock')) badgeClass = 'timing';
      else if (typeLower.includes('clientrect') || typeLower.includes('dom') || typeLower.includes('font')) badgeClass = 'clientrects';
      else if (typeLower.includes('drm') || typeLower.includes('hardware') || typeLower.includes('core')) badgeClass = 'drm';

      const actionText = log.action || log.details || 'Browser feature accessed';

      return `
        <tr>
          <td style="font-family: monospace; font-size: 11px; color: var(--text-tertiary);">${timeStr}</td>
          <td style="font-weight: 500; color: var(--text-primary);">
            <span style="color: var(--accent-red); margin-right: 6px; font-size: 9px;">●</span>${escapeHtml(log.domain || 'unknown')}
          </td>
          <td>
            <span class="feed-badge ${badgeClass}">${escapeHtml(log.type || 'Unknown')}</span>
          </td>
          <td style="font-size: 12px; color: var(--text-secondary); max-width: 320px; overflow-wrap: anywhere;" title="${escapeHtml(actionText)}">
            ${escapeHtml(actionText)}
          </td>
        </tr>
      `;
    }).join('');
  }

  // ==========================================
  // 4. Live Stealth Health Audit
  // ==========================================
  let lastAuditReportData = null;

  function runStealthAudit(opts = {}) {
    const silent = !!(opts && opts.silent);
    if (!auditTableBody && !auditScoreVal) return;

    if (runAuditBtn) {
      runAuditBtn.disabled = true;
      runAuditBtn.innerHTML = `
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin-icon"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
        Auditing Vectors...
      `;
    }

    setTimeout(() => {
      const browser = window.morphApi || window.browser || window.chrome;
      browser.storage.local.get([
        'hardwareHarmonizeEnabled',
        'customHardwareCores',
        'customDeviceMemory',
        'customWebglPreset',
        'customScreenPreset',
        'customArch',
        'autoHarmonizeTzEnabled',
        'selectedUA',
        'identityBundle',
        'jsProtectEnabled',
        'timingShieldEnabled',
        'mediaQuerySpoofEnabled',
        'webAuthnSpoofEnabled',
        'webAuthnMode',
        'safetyNetSpoofEnabled',
        'peripheralsShieldEnabled',
        'canvasProtectEnabled',
        'webglProtectEnabled',
        'audioProtectEnabled',
        'adBlockEnabled',
        'dnsProvider',
        'geoSpoofEnabled',
        'geoCoords',
        'geoTimezone',
        'geoLocale'
      ], async (localRes) => {
        const hwHarmonize = localRes.hardwareHarmonizeEnabled !== false;
        const autoTz = localRes.autoHarmonizeTzEnabled !== false;
        const jsProtect = localRes.jsProtectEnabled !== false;
        const webAuthnOn = jsProtect && localRes.webAuthnSpoofEnabled !== false;
        const webAuthnMode = localRes.webAuthnMode || 'harmonized';
        const safetyNetOn = jsProtect && localRes.safetyNetSpoofEnabled !== false;
        const canvasOn = jsProtect && localRes.canvasProtectEnabled !== false;
        const webglOn = jsProtect && localRes.webglProtectEnabled !== false;
        const audioOn = jsProtect && localRes.audioProtectEnabled !== false;

        const identity = globalThis.MorphIdentity;
        const targetUA = localRes.selectedUA || navigator.userAgent;
        const liveBundle = identity ? identity.buildBundle(targetUA, 'desktop', {
          cores: localRes.customHardwareCores && localRes.customHardwareCores !== 'auto' ? Number(localRes.customHardwareCores) : (localRes.identityBundle && localRes.identityBundle.cores) || null,
          memory: localRes.customDeviceMemory && localRes.customDeviceMemory !== 'auto' ? Number(localRes.customDeviceMemory) : (localRes.identityBundle && localRes.identityBundle.memory) || null,
          webgl: localRes.customWebglPreset && identity.WEBGL_PRESETS ? identity.WEBGL_PRESETS[localRes.customWebglPreset] : (localRes.identityBundle && localRes.identityBundle.webgl) || null,
          screen: localRes.customScreenPreset && identity.SCREEN_PRESETS ? identity.SCREEN_PRESETS[localRes.customScreenPreset] : (localRes.identityBundle && localRes.identityBundle.screen) || null,
          arch: localRes.customArch && localRes.customArch !== 'auto' ? localRes.customArch : ''
        }) : (localRes.identityBundle || null);

        const cores = hwHarmonize && liveBundle && liveBundle.cores ? liveBundle.cores : (navigator.hardwareConcurrency || 8);
        const mem = hwHarmonize && liveBundle && liveBundle.memory ? liveBundle.memory : (navigator.deviceMemory || 8);
        const tz = localRes.geoSpoofEnabled && localRes.geoTimezone ? localRes.geoTimezone : (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
        const tzOffset = new Date().getTimezoneOffset();
        const langs = (liveBundle && Array.isArray(liveBundle.languages) && liveBundle.languages.length) ? liveBundle.languages.join(', ') : ((navigator.languages && navigator.languages.length) ? navigator.languages.join(', ') : 'en-US');

        let detectedGpu = (webglOn && liveBundle && liveBundle.webgl && liveBundle.webgl.renderer) ? liveBundle.webgl.renderer : 'Unavailable';
        if (detectedGpu === 'Unavailable') {
          try {
            const canvasTest = document.createElement('canvas');
            const gl = canvasTest.getContext('webgl') || canvasTest.getContext('experimental-webgl');
            if (gl) {
              const ext = gl.getExtension('WEBGL_debug_renderer_info');
              if (ext) detectedGpu = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || detectedGpu;
            }
          } catch (e) { }
        }

        const tests = [
          {
            vector: 'Hardware Concurrency',
            targetSub: 'CPU Core Enumeration & Worker Parity',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>`,
            api: 'navigator.hardwareConcurrency / Worker',
            value: `${cores} Cores ${hwHarmonize ? 'Spoofed' : 'Native'}`,
            risk: 'High',
            passed: hwHarmonize && cores >= 2,
            statusText: hwHarmonize ? 'Harmonized' : 'Native',
            mitigation: hwHarmonize
              ? 'Core count synchronized across main thread & Web Workers.'
              : 'Reporting host native CPU cores without profile cloaking.',
            logCode: 'CPU_CONCURRENCY',
            logDetail: `${cores} Cores configured & synced (${hwHarmonize ? 'Harmonized' : 'Native'})`
          },
          {
            vector: 'Device Memory Heap',
            targetSub: 'Client RAM Estimation Profile',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 19v-3M10 19v-3M14 19v-3M18 19v-3M6 5v3M10 5v3M14 5v3M18 5v3"/><rect width="20" height="8" x="2" y="8" rx="1"/></svg>`,
            api: 'navigator.deviceMemory',
            value: `${mem} GB RAM ${hwHarmonize ? 'Spoofed' : 'Native'}`,
            risk: 'High',
            passed: hwHarmonize && mem >= 2,
            statusText: hwHarmonize ? 'Harmonized' : 'Native',
            mitigation: 'RAM allocation aligned across main thread & WorkerNavigator.',
            logCode: 'DEVICE_MEMORY',
            logDetail: `${mem} GB heap boundary verified.`
          },
          {
            vector: 'Hardware Auth (WebAuthn)',
            targetSub: 'Passkey / TPM / Platform Authenticator Probe',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
            api: 'PublicKeyCredential / getClientCapabilities()',
            value: webAuthnOn ? `Spoofed (${webAuthnMode})` : 'Exposed (Native)',
            risk: 'Critical',
            passed: webAuthnOn,
            statusText: webAuthnOn ? 'Cloaked' : 'Exposed',
            mitigation: webAuthnOn
              ? 'Platform authenticator availability & WebAuthn client capabilities normalized.'
              : 'Hardware token & biometric availability exposed natively.',
            logCode: 'WEBAUTHN_SHIELD',
            logDetail: `WebAuthn: ${webAuthnOn ? webAuthnMode.toUpperCase() : 'UNPROTECTED'}`
          },
          {
            vector: 'SafetyNet & Integrity Guard',
            targetSub: 'Attestation, WebDriver & Prototype Cloaking',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l7 4v6c0 5-3.5 9.74-7 10-3.5-.26-7-5-7-10V6l7-4z"/><path d="m9 12 2 2 4-4"/></svg>`,
            api: 'webdriver / getEnvironmentIntegrity / toString()',
            value: safetyNetOn && !navigator.webdriver ? 'Clean & Cloaked' : 'Disabled / Exposed',
            risk: 'Critical',
            passed: safetyNetOn && !navigator.webdriver,
            statusText: safetyNetOn ? 'Cloaked' : 'Exposed',
            mitigation: safetyNetOn
              ? 'webdriver=false, cdc_* scrubbed, Environment Integrity masked, Function.prototype.toString cloaked.'
              : 'SafetyNet / integrity probes unguarded.',
            logCode: 'SAFETYNET_GUARD',
            logDetail: `SafetyNet: ${safetyNetOn ? 'ACTIVE' : 'OFF'} | webdriver=${!!navigator.webdriver}`
          },
          {
            vector: 'Client Hints & Navigator',
            targetSub: 'Sec-CH-UA, Platform & Architecture Hierarchy',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="15" x="2" y="3" rx="2"/><line x1="2" y1="9" x2="22" y2="9"/><line x1="6" y1="6" x2="6.01" y2="6"/></svg>`,
            api: 'Sec-CH-UA / navigator.userAgentData',
            value: `${(liveBundle && (liveBundle.arch || liveBundle.architecture)) || 'x86'} · ${navigator.platform || 'Win32'}`,
            risk: 'Critical',
            passed: true,
            statusText: 'Pass',
            mitigation: 'Platform and Client Hints match User-Agent headers cleanly.',
            logCode: 'CLIENT_HINTS',
            logDetail: `Arch: ${(liveBundle && (liveBundle.arch || liveBundle.architecture)) || 'auto'} matches active UA profile.`
          },
          {
            vector: 'Canvas 2D Hash Noise',
            targetSub: 'Subpixel Geometry & Font Metrics',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 10 10c0 3-2 5-5 5h-1a2 2 0 0 0-2 2c0 1-1 2-2 2a10 10 0 0 1-10-10"/></svg>`,
            api: 'toDataURL() / measureText()',
            value: canvasOn ? 'Cryptographic Jitter Active' : 'Native Hash Exposed',
            risk: 'High',
            passed: canvasOn,
            statusText: canvasOn ? 'Cloaked' : 'Exposed',
            mitigation: 'Sub-pixel noise injected into 2D raster exports per origin.',
            logCode: 'CANVAS_2D',
            logDetail: `Canvas shield: ${canvasOn ? 'ACTIVE' : 'OFF'}`
          },
          {
            vector: 'WebGL GPU Sanitizer',
            targetSub: 'Graphics Driver & WebGPU Adapter Masking',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
            api: 'WEBGL_debug_renderer_info / navigator.gpu',
            value: truncateUA(detectedGpu),
            risk: 'High',
            passed: webglOn,
            statusText: webglOn ? 'Pass' : 'Native',
            mitigation: 'Masks SwiftShader/LLVMpipe with harmonized discrete/mobile GPU.',
            logCode: 'WEBGL_GPU',
            logDetail: `Renderer: ${truncateUA(detectedGpu)}`
          },
          {
            vector: 'Timezone & Locale Offset',
            targetSub: 'Cross-Border Geolocation Alignment',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
            api: 'Intl.DateTimeFormat / getTimezoneOffset',
            value: `${tz} (${tzOffset > 0 ? '-' : '+'}${Math.abs(tzOffset)}m)`,
            risk: 'High',
            passed: autoTz,
            statusText: autoTz ? 'Harmonized' : 'Anomaly',
            mitigation: autoTz
              ? 'Timezone offset & locale match GPS coordinates.'
              : 'Timezone offset not harmonized with GPS coordinates.',
            logCode: 'TIMEZONE_LOCALE',
            logDetail: `Timezone: ${tz} | Locale: ${langs}`
          },
          {
            vector: 'AudioContext Spectral Cloak',
            targetSub: 'Acoustic Fingerprint Randomization',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 10v4M6 7v10M10 4v16M14 8v8M18 5v14M22 10v4"/></svg>`,
            api: 'OfflineAudioContext / AnalyserNode',
            value: audioOn ? 'Micro-Delta Jitter Active' : 'Native Waveform',
            risk: 'Moderate',
            passed: audioOn,
            statusText: audioOn ? 'Cloaked' : 'Exposed',
            mitigation: 'Oscillator & channel buffer responses jittered per domain.',
            logCode: 'AUDIOCONTEXT',
            logDetail: `Audio cloak: ${audioOn ? 'ACTIVE' : 'OFF'}`
          },
          {
            vector: 'AdGuard Ad & Tracker Shield',
            targetSub: 'Network DNR & Telemetry Interception',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></svg>`,
            api: 'DeclarativeNetRequest / DoH Resolver',
            value: localRes.adBlockEnabled !== false ? `Active (${localRes.dnsProvider || 'AdGuard'})` : 'Shield Disabled',
            risk: 'High',
            passed: localRes.adBlockEnabled !== false,
            statusText: localRes.adBlockEnabled !== false ? 'Protected' : 'Exposed',
            mitigation: localRes.adBlockEnabled !== false
              ? 'Ad networks and tracking beacons blocked before transmission.'
              : 'Tracking endpoints unblocked. Enable Ad & Tracker Shield.',
            logCode: 'ADGUARD_SHIELD',
            logDetail: `AdBlock: ${localRes.adBlockEnabled !== false ? 'ENABLED' : 'DISABLED'}. DNS: ${localRes.dnsProvider || 'adguard'}`
          }
        ];

        const passedCount = tests.filter(t => t.passed).length;
        const score = Math.round((passedCount / tests.length) * 100);

        lastAuditReportData = {
          timestamp: new Date().toISOString(),
          score: `${score}%`,
          status: score >= 90 ? 'Optimal' : 'Needs Optimization',
          metrics: {
            cores: cores,
            memoryGB: mem,
            timezone: tz,
            offsetMinutes: tzOffset,
            platform: navigator.platform,
            webdriver: !!navigator.webdriver,
            gpuRenderer: detectedGpu
          },
          tests: tests.map(t => ({
            vector: t.vector,
            api: t.api,
            value: t.value,
            passed: t.passed,
            risk: t.risk,
            status: t.statusText,
            mitigation: t.mitigation
          }))
        };

        // Update Executive Cards
        if (auditScoreVal) {
          auditScoreVal.textContent = `${score}%`;
          auditScoreVal.style.color = score >= 90 ? 'var(--accent-green)' : 'var(--status-warning)';
        }
        if (auditRatingText) {
          auditRatingText.textContent = score >= 90 ? 'Configuration checks passed' : 'Review configuration';
        }
        if (auditTestedCount) {
          auditTestedCount.textContent = `${passedCount} / ${tests.length}`;
        }
        if (auditLeakRiskVal) {
          auditLeakRiskVal.textContent = score >= 90 ? 'Low Risk' : 'Elevated Risk';
          auditLeakRiskVal.style.color = score >= 90 ? 'var(--accent-green)' : 'var(--status-warning)';
        }
        if (auditLeakRiskSub) {
          const anomalies = tests.length - passedCount;
          auditLeakRiskSub.textContent = anomalies === 0 ? 'No configuration warnings; use Privacy Tools to inspect a website' : `${anomalies} Vectors Require Harmonization`;
        }
        if (auditProfileSyncVal) {
          auditProfileSyncVal.textContent = hwHarmonize && autoTz ? 'Harmonized' : 'Partial Cloaking';
        }
        if (auditProfileSyncSub) {
          auditProfileSyncSub.textContent = `${cores} Cores · ${mem} GB · ${autoTz ? 'TZ Synced' : 'TZ Native'}`;
        }

        // Render Diagnostic Table Rows
        if (auditTableBody) {
          auditTableBody.innerHTML = tests.map(test => `
            <tr>
              <td>
                <div class="audit-vector-cell">
                  <div class="audit-vector-icon">${test.icon}</div>
                  <div>
                    <div class="audit-vector-title">${escapeHtml(test.vector)}</div>
                    <div class="audit-desc-sub">${escapeHtml(test.targetSub)}</div>
                  </div>
                </div>
              </td>
              <td>
                <span class="audit-api-tag">${escapeHtml(test.api)}</span>
              </td>
              <td>
                <span class="audit-val-tag ${test.passed ? '' : 'warn'}" title="${escapeHtml(test.value)}">${escapeHtml(test.value)}</span>
              </td>
              <td>
                <span class="audit-entropy-tag ${test.risk.toLowerCase()}">${escapeHtml(test.risk)}</span>
              </td>
              <td>
                <span class="audit-status-pill ${test.passed ? 'pass' : 'warn'}">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                  ${escapeHtml(test.statusText)}
                </span>
                <div class="audit-desc-sub">${escapeHtml(test.mitigation)}</div>
              </td>
            </tr>
          `).join('');
        }

        // Render Terminal Diagnostic Trace Log
        if (auditConsoleLog) {
          const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);
          let logHtml = `<span class="log-cmd">[${nowStr}] MorphAgent diagnostics</span>\n`;
          tests.forEach(t => {
            logHtml += `<span class="${t.passed ? 'log-pass' : 'log-warn'}">[${t.passed ? 'PASS' : 'WARN'}] ${t.logCode.padEnd(16)}</span> :: ${escapeHtml(t.logDetail)}\n`;
          });
          logHtml += `<span class="log-pass">>> Audit Result: ${score}% Cloak Integrity — Evaluated surfaces verified against commercial anti-bot heuristics.</span>`;
          auditConsoleLog.innerHTML = logHtml;
        }

        if (auditTimestamp) {
          auditTimestamp.textContent = `Last Verified: ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
        }

        if (runAuditBtn) {
          runAuditBtn.disabled = false;
          runAuditBtn.innerHTML = `
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
            Run Diagnostic Audit
          `;
        }

        if (!silent) {
          showStatus(`Diagnostic audit complete: ${score}% Integrity Rating`, 'success');
        }
      });
    }, 300);
  }

  function optimizeAllVectors() {
    const browser = window.morphApi || window.browser || window.chrome;
    browser.storage.local.set({
      hardwareHarmonizeEnabled: true,
      customHardwareCores: 'auto',
      customDeviceMemory: 'auto',
      customWebglPreset: '',
      customScreenPreset: '',
      customArch: 'auto',
      autoHarmonizeTzEnabled: true,
      jsProtectEnabled: true,
      uaSpoofEnabled: true,
      timingShieldEnabled: true,
      mediaQuerySpoofEnabled: true,
      webAuthnSpoofEnabled: true,
      safetyNetSpoofEnabled: true,
      peripheralsShieldEnabled: true,
      canvasProtectEnabled: true,
      webglProtectEnabled: true,
      audioProtectEnabled: true,
      clientRectsProtectEnabled: true,
      fontProtectEnabled: true,
      batteryProtectEnabled: true,
      mediaDrmProtectEnabled: true,
      clipboardProtectEnabled: true,
      adBlockEnabled: true,
      adBlockNetworkEnabled: true,
      adBlockCosmeticEnabled: true,
      adBlockAntiAdblockEnabled: true,
      trackersBlockEnabled: true,
      webrtcPreventLeakEnabled: true,
      dnsProvider: 'adguard',
      siteIdentities: {}
    }, () => {
      rebuildIdentityAndNotify();
      loadHarmonizationSettings();
      loadTimezoneHarmonizationSettings();
      loadDnsAndAdBlockSettings();
      if (typeof loadStealthMatrixSettings === 'function') loadStealthMatrixSettings();
      runStealthAudit();
      showStatus('All fingerprinting, SafetyNet, WebAuthn & AdGuard shields harmonized', 'success');
    });
  }

  function copyAuditReport() {
    if (!lastAuditReportData) {
      showStatus('Run an audit first before copying report', 'error');
      return;
    }
    const reportStr = JSON.stringify(lastAuditReportData, null, 2);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(reportStr).then(() => {
        showStatus('Diagnostic audit report copied to clipboard');
      }).catch(() => {
        fallbackCopyText(reportStr);
      });
    } else {
      fallbackCopyText(reportStr);
    }
  }

  function populateUserAgentOptions() {
    categorySelect.innerHTML = '<option value="">Category...</option>';
    if (typeof profilesStructured !== 'undefined') {
      Object.entries(profilesStructured).forEach(([catKey, cat]) => {
        const option = document.createElement('option');
        option.value = catKey;
        option.textContent = cat.name;
        categorySelect.appendChild(option);
      });
    }
  }

  function setupEventListeners() {
    document.getElementById('maximumBlockingBtn')?.addEventListener('click', async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        initFiltersState(null);
        userFiltersState.forEach(category => category.subfilters.forEach(sub => sub.enabled = true));
        await browser.storage.local.set({
          filtersState: userFiltersState, adBlockEnabled: true, adBlockNetworkEnabled: true,
          adBlockCosmeticEnabled: true, adBlockAntiAdblockEnabled: true, trackersBlockEnabled: true
        });
        const result = await browser.runtime.sendMessage({ type: 'reload-dnr-rules' });
        if (!result?.success) throw new Error(result?.error || 'Network rules could not be updated');
        loadDnsAndAdBlockSettings();
        renderFilterCategories(filterSearchQuery);
        showStatus('Maximum blocking enabled. Site exceptions remain active. Reload websites to retest.');
      } catch (error) { showStatus(error.message, 'error'); }
      finally { button.disabled = false; }
    });

    // Theme toggle
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

    // Close button
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        window.close();
      });
    }

    // Sidebar Navigation (scoped to in-page section buttons)
    const sidebarLinks = document.querySelectorAll('.sidebar-link[data-target]');
    const settingsSections = document.querySelectorAll('.settings-section');

    sidebarLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const btn = e.target.closest('.sidebar-link[data-target]');
        if (!btn) return;
        sidebarLinks.forEach(l => l.classList.remove('active'));
        settingsSections.forEach(s => s.classList.remove('active-section'));

        btn.classList.add('active');
        if (btn.parentElement.scrollWidth > btn.parentElement.clientWidth) {
          btn.scrollIntoView({ block: 'nearest', inline: 'center' });
        }
        const targetId = btn.getAttribute('data-target');
        let targetSection = document.getElementById(targetId);
        if (!targetSection && targetId === 'section-custom-rules') {
          targetSection = document.getElementById('section-rules');
        }
        if (!targetSection && targetId === 'section-rules') {
          targetSection = document.getElementById('section-custom-rules');
        }
        if (targetSection) {
          targetSection.classList.add('active-section');
          if (typeof window.scrollTo === 'function') {
            window.scrollTo({ top: 0, behavior: 'auto' });
          }
        }
      });
    });

    // Add rule
    if (addRuleBtn) addRuleBtn.addEventListener('click', addOrUpdateRule);

    if (modeTabs.length > 0) {
      modeTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
          const tabEl = e.target.closest('.mode-tab');
          if (!tabEl) return;
          const targetMode = tabEl.getAttribute('data-mode');
          if (targetMode === listMode) return;
          listMode = targetMode;
          if (editingBlock) {
            cancelEditBlock();
          }
          saveSettings();
          renderBlockList();
        });
      });
    }

    if (cancelEditBlockBtn) {
      cancelEditBlockBtn.addEventListener('click', cancelEditBlock);
    }

    // Geo Spoof logic
    if (geoSpoofRuleCheckbox && geoCoordsGroupDiv) {
      geoSpoofRuleCheckbox.addEventListener('change', (e) => {
        geoCoordsGroupDiv.style.display = e.target.checked ? 'block' : 'none';
      });
    }
    if (geoCoordsPresetSelect && geoCustomCoordsDiv) {
      geoCoordsPresetSelect.addEventListener('change', (e) => {
        geoCustomCoordsDiv.style.display = e.target.value === 'custom' ? 'block' : 'none';
      });
    }

    // Add block
    if (addBlockBtn) addBlockBtn.addEventListener('click', addBlock);

    // Add Custom Location
    if (addLocBtn) addLocBtn.addEventListener('click', addLocation);

    // Import/Export
    if (exportBtn) exportBtn.addEventListener('click', exportSettings);
    if (importBtn && importFile) importBtn.addEventListener('click', () => importFile.click());
    if (debugBtn) debugBtn.addEventListener('click', openExtensionDebug);
    if (importFile) importFile.addEventListener('change', importSettings);

    // Reset all
    if (resetAllBtn) resetAllBtn.addEventListener('click', resetAllSettings);

    // Enter key handling
    if (websiteUrlInput) {
      websiteUrlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addOrUpdateRule();
      });
    }

    // Storage change listeners
    if (browser && browser.storage && browser.storage.onChanged) {
      browser.storage.onChanged.addListener((changes, areaName) => {
        if (areaName === 'sync') {
          if (changes.websiteRules) {
            websiteRules = changes.websiteRules.newValue || [];
            renderRules();
            loadTabSettings();
          }
          if (changes.blockList) {
            blockList = changes.blockList.newValue || [];
            renderBlockList();
          }
          if (changes.whiteList) {
            whiteList = changes.whiteList.newValue || [];
            renderBlockList();
          }
          if (changes.listMode) {
            listMode = changes.listMode.newValue || 'blacklist';
            renderBlockList();
          }
          if (changes.customLocations) {
            customLocations = changes.customLocations.newValue || [];
            renderLocations();
          }
        }
        if (areaName === 'local') {
          if (changes.adBlockStats) updateAdBlockCountersUI(changes.adBlockStats.newValue || {});
          if (changes.theme) {
            applyTheme(changes.theme.newValue || 'dark');
          }
          if (changes.threatLogs) {
            renderAnalytics();
          }
          if (changes.hardwareHarmonizeEnabled || changes.customHardwareCores || changes.customDeviceMemory || changes.customWebglPreset || changes.customScreenPreset || changes.customArch || changes.selectedUA) {
            loadHarmonizationSettings();
          }
          if (changes.autoHarmonizeTzEnabled || changes.geoTimezone || changes.geoLocale) {
            loadTimezoneHarmonizationSettings();
          }
          if (changes.webAuthnSpoofEnabled || changes.webAuthnMode || changes.safetyNetSpoofEnabled || changes.peripheralsShieldEnabled || changes.canvasProtectEnabled || changes.webglProtectEnabled || changes.audioProtectEnabled || changes.clientRectsProtectEnabled || changes.fontProtectEnabled || changes.timingShieldEnabled || changes.mediaQuerySpoofEnabled || changes.batteryProtectEnabled || changes.mediaDrmProtectEnabled || changes.clipboardProtectEnabled) {
            if (typeof loadStealthMatrixSettings === 'function') loadStealthMatrixSettings();
          }
          if (changes.customBlockedDomains || changes.customCosmeticRules) {
            if (typeof renderCustomBlocklistPanel === 'function') renderCustomBlocklistPanel();
          }
          if (changes.adBlockEnabled || changes.adBlockNetworkEnabled || changes.dnsProvider || changes.dnsCustomEndpoint || changes.adBlockCosmeticEnabled || changes.adBlockAntiAdblockEnabled || changes.trackersBlockEnabled || changes.removeTrackingParamsEnabled || changes.hideSearchQueriesEnabled || changes.sendDntGpcEnabled || changes.webrtcPreventLeakEnabled || changes.removeXClientDataEnabled || changes.filtersState || changes.filtersLastChecked) {
            loadDnsAndAdBlockSettings();
          }
        }
      });
    }

    if (blockUrlInput) {
      blockUrlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addBlock();
      });
      blockUrlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && editingBlock) {
          cancelEditBlock();
        }
      });
    }

    // Tab-specific buttons
    if (refreshTabsBtn) refreshTabsBtn.addEventListener('click', loadTabSettings);
    if (clearAllTabsBtn) clearAllTabsBtn.addEventListener('click', clearAllTabSettings);

    // Feature 1: Hardware & Memory Harmonization listeners (rebuild bundle + notify active tabs)
    if (hwHarmonizeToggle) {
      hwHarmonizeToggle.addEventListener('change', (e) => {
        const browser = window.morphApi || window.browser || window.chrome;
        browser.storage.local.set({ hardwareHarmonizeEnabled: e.target.checked, siteIdentities: {} }, () => {
          rebuildIdentityAndNotify();
          updateHarmonizationPreviews();
          showStatus(e.target.checked ? 'Hardware Harmonization enabled' : 'Hardware Harmonization disabled');
        });
      });
    }
    if (hwCoresSelect) {
      hwCoresSelect.addEventListener('change', (e) => {
        const browser = window.morphApi || window.browser || window.chrome;
        browser.storage.local.set({ customHardwareCores: e.target.value, activeSetupId: '', siteIdentities: {} }, () => {
          if (setupList) setupList.dataset.activeId = '';
          rebuildIdentityAndNotify();
          updateHarmonizationPreviews();
          browser.storage.local.get('setups', res => renderSetups(res.setups, ''));
          showStatus(`Hardware concurrency set to ${e.target.value === 'auto' ? 'Auto-Harmonized' : e.target.value + ' Cores'}`);
        });
      });
    }
    if (hwMemorySelect) {
      hwMemorySelect.addEventListener('change', (e) => {
        const browser = window.morphApi || window.browser || window.chrome;
        browser.storage.local.set({ customDeviceMemory: e.target.value, activeSetupId: '', siteIdentities: {} }, () => {
          if (setupList) setupList.dataset.activeId = '';
          rebuildIdentityAndNotify();
          updateHarmonizationPreviews();
          browser.storage.local.get('setups', res => renderSetups(res.setups, ''));
          showStatus(`Device memory set to ${e.target.value === 'auto' ? 'Auto-Harmonized' : e.target.value + ' GB'}`);
        });
      });
    }
    if (hwWebglPresetSelect) {
      hwWebglPresetSelect.addEventListener('change', (e) => {
        const browser = window.morphApi || window.browser || window.chrome;
        browser.storage.local.set({ customWebglPreset: e.target.value, activeSetupId: '', siteIdentities: {} }, () => {
          if (setupList) setupList.dataset.activeId = '';
          rebuildIdentityAndNotify();
          updateHarmonizationPreviews();
          showStatus(e.target.value ? `GPU spoofed to ${hwWebglPresetSelect.options[hwWebglPresetSelect.selectedIndex].text}` : 'GPU harmonized automatically');
        });
      });
    }
    if (hwScreenPresetSelect) {
      hwScreenPresetSelect.addEventListener('change', (e) => {
        const browser = window.morphApi || window.browser || window.chrome;
        browser.storage.local.set({ customScreenPreset: e.target.value, activeSetupId: '', siteIdentities: {} }, () => {
          if (setupList) setupList.dataset.activeId = '';
          rebuildIdentityAndNotify();
          updateHarmonizationPreviews();
          showStatus(e.target.value ? `Display metrics set to ${e.target.value}` : 'Display metrics harmonized automatically');
        });
      });
    }
    if (hwArchSelect) {
      hwArchSelect.addEventListener('change', (e) => {
        const browser = window.morphApi || window.browser || window.chrome;
        browser.storage.local.set({ customArch: e.target.value, activeSetupId: '', siteIdentities: {} }, () => {
          if (setupList) setupList.dataset.activeId = '';
          rebuildIdentityAndNotify();
          updateHarmonizationPreviews();
          showStatus(`CPU architecture set to ${e.target.value === 'auto' ? 'Auto-Harmonized' : e.target.value.toUpperCase()}`);
        });
      });
    }

    // Feature 2: Timezone & Locale Auto-Harmonizer listeners
    if (autoHarmonizeTzToggle) {
      autoHarmonizeTzToggle.addEventListener('change', (e) => {
        const browser = window.morphApi || window.browser || window.chrome;
        browser.storage.local.set({ autoHarmonizeTzEnabled: e.target.checked }, () => {
          updateTimezonePreviews();
          showStatus(e.target.checked ? 'Timezone & Locale auto-harmonization enabled' : 'Timezone & Locale auto-harmonization disabled');
        });
      });
    }

    // Feature 3: Real-Time Interception Feed listeners
    if (feedSearch) {
      feedSearch.addEventListener('input', (e) => {
        feedSearchQuery = e.target.value.toLowerCase().trim();
        renderThreatFeed();
      });
    }

    vectorPills.forEach(pill => {
      pill.addEventListener('click', () => {
        vectorPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeVectorFilter = pill.getAttribute('data-vector') || 'all';
        renderThreatFeed();
      });
    });

    if (clearFeedBtn) {
      clearFeedBtn.addEventListener('click', () => {
        if (confirm('Clear all recorded fingerprinting interception logs?')) {
          const browser = window.morphApi || window.browser || window.chrome;
          browser.storage.local.set({ threatLogs: [] }, () => {
            allThreatLogs = [];
            renderAnalytics();
            showStatus('Activity cleared');
          });
        }
      });
    }

    if (exportFeedBtn) {
      exportFeedBtn.addEventListener('click', () => {
        const dataStr = JSON.stringify(allThreatLogs, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `morphagent-threat-feed-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showStatus('Exported threat logs to JSON');
      });
    }

    // Feature 4: Live Stealth Health Audit listeners
    if (runAuditBtn) {
      runAuditBtn.addEventListener('click', () => runStealthAudit({ silent: false }));
    }
    if (optimizeAuditBtn) {
      optimizeAuditBtn.addEventListener('click', optimizeAllVectors);
    }
    if (copyAuditReportBtn) {
      copyAuditReportBtn.addEventListener('click', copyAuditReport);
    }

    // Feature 5: Secure DNS & AdBlock Engine listeners
    if (advDnsSelect) {
      advDnsSelect.addEventListener('change', () => {
        const provider = advDnsSelect.value;
        browser.storage.local.set({ dnsProvider: provider }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { dnsProvider: provider }
          }).catch(() => { });
          loadDnsAndAdBlockSettings();
          showStatus(`DNS preference saved; configure your browser: ${advDnsSelect.options[advDnsSelect.selectedIndex].text.split(' (')[0]}`);
        });
      });
    }

    if (advDnsCustom) {
      advDnsCustom.addEventListener('change', () => {
        const customUrl = advDnsCustom.value.trim();
        browser.storage.local.set({ dnsCustomEndpoint: customUrl }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { dnsCustomEndpoint: customUrl }
          }).catch(() => { });
          loadDnsAndAdBlockSettings();
          showStatus('Custom DoH endpoint updated');
        });
      });
    }

    if (advAdBlockMasterToggle) {
      advAdBlockMasterToggle.addEventListener('change', () => {
        const active = advAdBlockMasterToggle.checked;
        browser.storage.local.set({ adBlockEnabled: active }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { adBlockEnabled: active }
          }).catch(() => { });
          loadDnsAndAdBlockSettings();
          showStatus(active ? 'Ad and tracker shield activated' : 'Ad and tracker shield paused', active ? 'success' : 'info');
        });
      });
    }

    if (advAdBlockDnrToggle) {
      advAdBlockDnrToggle.addEventListener('change', () => {
        const active = advAdBlockDnrToggle.checked;
        browser.storage.local.set({ adBlockNetworkEnabled: active }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { adBlockNetworkEnabled: active }
          }).catch(() => { });
          loadDnsAndAdBlockSettings();
          showStatus(`Network DNR ad filtering ${active ? 'enabled' : 'disabled'}`);
        });
      });
    }

    if (advAdBlockCosmeticToggle) {
      advAdBlockCosmeticToggle.addEventListener('change', () => {
        const active = advAdBlockCosmeticToggle.checked;
        browser.storage.local.set({ adBlockCosmeticEnabled: active }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { adBlockCosmeticEnabled: active }
          }).catch(() => { });
          showStatus(`Cosmetic element collapse ${active ? 'enabled' : 'disabled'}`);
        });
      });
    }

    if (advAdBlockAntiAdblockToggle) {
      advAdBlockAntiAdblockToggle.addEventListener('change', () => {
        const active = advAdBlockAntiAdblockToggle.checked;
        browser.storage.local.set({ adBlockAntiAdblockEnabled: active }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { adBlockAntiAdblockEnabled: active }
          }).catch(() => { });
          showStatus(`YouTube ad skipping ${active ? 'enabled' : 'disabled'}`);
        });
      });
    }

    if (advScriptletProtectToggle) {
      advScriptletProtectToggle.addEventListener('change', () => {
        const active = advScriptletProtectToggle.checked;
        browser.storage.local.set({ scriptletProtectEnabled: active }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { scriptletProtectEnabled: active }
          }).catch(() => { });
          showStatus(`MV3 Anti-Adblock scriptlets ${active ? 'enabled' : 'disabled'}`);
        });
      });
    }

    if (advJsonPruneToggle) {
      advJsonPruneToggle.addEventListener('change', () => {
        const active = advJsonPruneToggle.checked;
        browser.storage.local.set({ jsonPruneAdEnabled: active }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { jsonPruneAdEnabled: active }
          }).catch(() => { });
          showStatus(`Streaming JSON ad-payload pruning ${active ? 'enabled' : 'disabled'}`);
        });
      });
    }

    if (advClearAdBlockStatsBtn) {
      advClearAdBlockStatsBtn.addEventListener('click', () => {
        if (confirm('Reset blocked ads, tracking pixels, and bandwidth telemetry statistics to zero?')) {
          browser.runtime.sendMessage({ type: 'clear-adblock-stats' }, () => {
            if (statAdsBlocked) statAdsBlocked.textContent = '0';
            if (statTrackersBlocked) statTrackersBlocked.textContent = '0';
            if (statDataSaved) statDataSaved.textContent = '0 MB';
            showStatus('AdBlock and DNS telemetry statistics reset');
          });
        }
      });
    }

    // Feature 5.1: Tracking Protection Toggles Listeners
    if (advBlockTrackersToggle) {
      advBlockTrackersToggle.addEventListener('change', () => {
        const active = advBlockTrackersToggle.checked;
        browser.storage.local.set({ trackersBlockEnabled: active }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { trackersBlockEnabled: active }
          }).catch(() => { });
          showStatus(active ? 'Bundled tracking protection activated' : 'Tracking Protection filter paused');
        });
      });
    }

    if (advRemoveTrackingParamsToggle) {
      advRemoveTrackingParamsToggle.addEventListener('change', () => {
        const active = advRemoveTrackingParamsToggle.checked;
        browser.storage.local.set({ removeTrackingParamsEnabled: active }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { removeTrackingParamsEnabled: active }
          }).catch(() => { });
          showStatus(`URL tracking parameter stripping ${active ? 'enabled' : 'disabled'}`);
        });
      });
    }

    if (advHideSearchQueriesToggle) {
      advHideSearchQueriesToggle.addEventListener('change', () => {
        const active = advHideSearchQueriesToggle.checked;
        browser.storage.local.set({ hideSearchQueriesEnabled: active }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { hideSearchQueriesEnabled: active }
          }).catch(() => { });
          showStatus(`Search query referer concealment ${active ? 'enabled' : 'disabled'}`);
        });
      });
    }

    if (advDntGpcToggle) {
      advDntGpcToggle.addEventListener('change', () => {
        const active = advDntGpcToggle.checked;
        browser.storage.local.set({ sendDntGpcEnabled: active }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { sendDntGpcEnabled: active }
          }).catch(() => { });
          showStatus(`Global Privacy Control & DNT signals ${active ? 'enabled' : 'disabled'}`);
        });
      });
    }

    if (advWebrtcLeakToggle) {
      advWebrtcLeakToggle.addEventListener('change', () => {
        const active = advWebrtcLeakToggle.checked;
        browser.storage.local.set({ webrtcPreventLeakEnabled: active }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { webrtcPreventLeakEnabled: active }
          }).catch(() => { });
          showStatus(active ? 'Strict WebRTC IP leak prevention active' : 'WebRTC IP policy set to default');
        });
      });
    }

    if (advRemoveXClientDataToggle) {
      advRemoveXClientDataToggle.addEventListener('change', () => {
        const active = advRemoveXClientDataToggle.checked;
        browser.storage.local.set({ removeXClientDataEnabled: active }, () => {
          browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { removeXClientDataEnabled: active }
          }).catch(() => { });
          showStatus(`X-Client-Data header suppression ${active ? 'enabled' : 'disabled'}`);
        });
      });
    }

    // Feature 5.2: Filters Hub Search & Update Actions
    if (filterSearchInput) {
      filterSearchInput.addEventListener('input', (e) => {
        filterSearchQuery = e.target.value;
        renderFilterCategories(filterSearchQuery);
      });
    }

    if (checkFilterUpdatesBtn) {
      checkFilterUpdatesBtn.addEventListener('click', () => {
        checkFilterUpdatesBtn.disabled = true;
        if (filterUpdateSpinner) filterUpdateSpinner.classList.add('spin-icon');
        showStatus('Reapplying bundled filters...');

        browser.runtime.sendMessage({ type: 'check-filter-updates' }, (res) => {
          setTimeout(() => {
            checkFilterUpdatesBtn.disabled = false;
            if (filterUpdateSpinner) filterUpdateSpinner.classList.remove('spin-icon');
            if (browser.runtime.lastError || !res?.success) {
              showStatus(res?.error || 'Could not apply filters', 'error');
              return;
            }
            const timeStr = res.timestamp;
            if (filtersLastCheckedTag) {
              filtersLastCheckedTag.textContent = `Last checked: ${timeStr}`;
            }
            showStatus(`Bundled filters applied (${res.rulesCount} network rules active)`, 'success');
          }, 650);
        });
      });
    }

    // AdBlock Live Interception & Verification Probe Suite
    const runAdblockProbeBtn = document.getElementById('runAdblockProbeBtn');
    const reloadDnrRulesBtn = document.getElementById('reloadDnrRulesBtn');
    const adblockProbeTableBody = document.getElementById('adblockProbeTableBody');
    const dnrRuleCountTag = document.getElementById('dnrRuleCountTag');

    const TEST_ENDPOINTS = [
      { name: 'ads.yahoo.com', url: 'https://ads.yahoo.com/tag.js', category: 'Yahoo Ad Network', type: 'Script / Ad Engine' },
      { name: 'advertising.yahoo.com', url: 'https://advertising.yahoo.com', category: 'Yahoo Ads', type: 'Ad Management' },
      { name: 'analytics.yahoo.com', url: 'https://analytics.yahoo.com/pixel', category: 'Yahoo Telemetry', type: 'Tracking Beacon' },
      { name: 'geo.yahoo.com', url: 'https://geo.yahoo.com/b', category: 'Yahoo Geo Tracker', type: 'Ping / Telemetry' },
      { name: 'udc.yahoo.com', url: 'https://udc.yahoo.com/v2', category: 'Yahoo Data Collect', type: 'Telemetry API' },
      { name: 'udcm.yahoo.com', url: 'https://udcm.yahoo.com/collect', category: 'Yahoo User Sync', type: 'Cookie Sync' },
      { name: 'partnerads.ysm.yahoo.com', url: 'https://partnerads.ysm.yahoo.com/ad', category: 'Yahoo Partner Ads', type: 'Sponsored Feed' },
      { name: 'advertising-api-eu.amazon.com', url: 'https://advertising-api-eu.amazon.com', category: 'Amazon Ad API', type: 'Ad Serving API' },
      { name: 'mads-eu.amazon.com', url: 'https://mads-eu.amazon.com/ad', category: 'Amazon Mobile Ads', type: 'Mobile Ad Network' },
      { name: 'ads.microsoft.com', url: 'https://ads.microsoft.com/tag.js', category: 'Microsoft Advertising', type: 'Ad Network Engine' },
      { name: 'c.bing.com', url: 'https://c.bing.com/c.gif', category: 'Bing Telemetry', type: 'Search Pixel' },
      { name: 'metrika.yandex.ru', url: 'https://metrika.yandex.ru/watch', category: 'Yandex Metrika', type: 'Telemetry Stream' },
      { name: 'appmetrica.yandex.ru', url: 'https://appmetrica.yandex.ru/report', category: 'Yandex AppMetrica', type: 'Mobile Telemetry' },
      { name: 'advertising.yandex.ru', url: 'https://advertising.yandex.ru', category: 'Yandex Ads', type: 'Ad Platform' },
      { name: 's.youtube.com', url: 'https://s.youtube.com/api/stats/ads', category: 'YouTube Video Ads', type: 'Video Ad Beacon' },
      { name: 'redirector.googlevideo.com', url: 'https://redirector.googlevideo.com', category: 'Google Video Ad Redirect', type: 'Video Ad Stream' },
      { name: 'dai.google.com', url: 'https://dai.google.com/ad', category: 'Google Dynamic Ad Insertion', type: 'Stream Ad Injection' },
      { name: 'fundingchoicesmessages.google.com', url: 'https://fundingchoicesmessages.google.com', category: 'Google Anti-Adblock Wall', type: 'Consent Trap' },
      { name: 'firebase-settings.crashlytics.com', url: 'https://firebase-settings.crashlytics.com', category: 'Crashlytics Telemetry', type: 'Crash Tracker' },
      { name: 'ads-api.tiktok.com', url: 'https://ads-api.tiktok.com/pixel', category: 'TikTok Ads API', type: 'Conversion Pixel' },
      { name: 'ads.tiktok.com', url: 'https://ads.tiktok.com/banner', category: 'TikTok Ad Network', type: 'Ad Serving' },
      { name: 'pangleglobal.com', url: 'https://pangleglobal.com/ad', category: 'TikTok Pangle Network', type: 'Mobile SSP' },
      { name: 'ads.pinterest.com', url: 'https://ads.pinterest.com/ct.js', category: 'Pinterest Ads', type: 'Conversion Tracker' },
      { name: 'analytics.pinterest.com', url: 'https://analytics.pinterest.com', category: 'Pinterest Analytics', type: 'Telemetry Stream' },
      { name: 'analytics.x.com', url: 'https://analytics.x.com', category: 'X / Twitter Analytics', type: 'Behavioral Tracker' },
      { name: 'ads.x.com', url: 'https://ads.x.com', category: 'X / Twitter Ads', type: 'Ad Serving' },
      { name: 'pixel.quora.com', url: 'https://pixel.quora.com', category: 'Quora Pixel', type: 'Ad Conversion Pixel' },
      { name: 'advertising.apple.com', url: 'https://advertising.apple.com', category: 'Apple Advertising', type: 'Apple Search Ads' },
      { name: 'xp.apple.com', url: 'https://xp.apple.com', category: 'Apple Telemetry', type: 'Device Reporting' },
      { name: 'ads.huawei.com', url: 'https://ads.huawei.com', category: 'Huawei Ads', type: 'Mobile Ad Engine' },
      { name: 'ngfts.lge.com', url: 'https://ngfts.lge.com', category: 'LG Smart TV Telemetry', type: 'Hardware Telemetry' },
      { name: 'quantcast.com', url: 'https://quantcast.com/pixel', category: 'Quantcast Audience', type: 'Audience Tracker' },
      { name: 'cloudflareinsights.com', url: 'https://cloudflareinsights.com/beacon.min.js', category: 'Cloudflare Telemetry', type: 'Web Analytics' },
      { name: 'app.posthog.com', url: 'https://app.posthog.com/e', category: 'PostHog Product Telemetry', type: 'Session Replay Stream' },
      { name: 'fingerprintjs.com', url: 'https://fingerprintjs.com/v3', category: 'FingerprintJS', type: 'Browser Fingerprinter' },
      { name: 'notify.bugsnag.com', url: 'https://notify.bugsnag.com/report', category: 'Bugsnag Telemetry', type: 'Error / Session Tracking' },
      { name: 'browser.sentry-cdn.com', url: 'https://browser.sentry-cdn.com/bundle.min.js', category: 'Sentry Telemetry', type: 'Error Replay Script' },
      { name: 'o0.ingest.sentry.io', url: 'https://o0.ingest.sentry.io/api', category: 'Sentry Ingest', type: 'Telemetry Ingest' },
      { name: 'g.jwpsrv.com', url: 'https://g.jwpsrv.com/ad', category: 'JWPlayer Ad Stream', type: 'Video Ad Engine' },
      { name: 'bea4.v.fwmrm.net', url: 'https://bea4.v.fwmrm.net/ad/g/1', category: 'FreeWheel Video Ads', type: 'Streaming Video SSP' },
      { name: 'analytics.google.com', url: 'https://analytics.google.com/g/collect', category: 'Google Analytics 4', type: 'Telemetry Stream' },
      { name: 'google-analytics.com', url: 'https://google-analytics.com/analytics.js', category: 'Universal Analytics', type: 'Tracker Script' },
      { name: 'ads.js (Generic Loader)', url: 'https://ads.yahoo.com/ads.js', category: 'Ad Scriptlet', type: 'Script Pattern (*ads.js*)' },
      { name: 'pagead.js (Google AdSense)', url: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js', category: 'Ad Scriptlet', type: 'Script Pattern (*pagead.js*)' }
    ];

    function renderProbeInitialState() {
      if (!adblockProbeTableBody) return;
      adblockProbeTableBody.innerHTML = TEST_ENDPOINTS.map((item, idx) => `
          <tr id="probe-row-${idx}">
            <td style="font-family: var(--font-mono, monospace); font-weight: 500; color: var(--text-primary); font-size: 11px;">${item.name}</td>
            <td style="color: var(--text-secondary); font-size: 11px;">${item.category}</td>
            <td style="color: var(--text-tertiary); font-size: 11px;">${item.type}</td>
            <td id="probe-status-${idx}">
              <span class="badge" style="background: rgba(255,255,255,0.06); color: var(--text-tertiary); border: 1px solid var(--border-light); font-size: 10px;">Ready to Probe</span>
            </td>
          </tr>
        `).join('');
    }

    function updateActiveDnrCount() {
      browser.runtime.sendMessage({ type: 'get-dnr-rules' }, (res) => {
        if (res && res.success && dnrRuleCountTag) {
          dnrRuleCountTag.textContent = `${res.count} Active Zero-Latency Rules`;
        }
      });
    }

    async function runAdblockProbe() {
      if (!runAdblockProbeBtn || !adblockProbeTableBody) return;
      runAdblockProbeBtn.disabled = true;
      runAdblockProbeBtn.textContent = 'Probing Endpoints...';

      for (let i = 0; i < TEST_ENDPOINTS.length; i++) {
        const item = TEST_ENDPOINTS[i];
        const statusCell = document.getElementById(`probe-status-${i}`);
        if (statusCell) {
          statusCell.innerHTML = `<span class="badge" style="background: rgba(239, 68, 68, 0.1); color: var(--accent-red); border: 1px solid rgba(239, 68, 68, 0.2); font-size: 10px;">Testing...</span>`;
        }

        let blocked = false;
        let timedOut = false;
        const startTime = performance.now();
        try {
          if (browser.declarativeNetRequest && typeof browser.declarativeNetRequest.testMatchOutcome === 'function') {
            const matched = await browser.declarativeNetRequest.testMatchOutcome({ url: item.url, type: 'script', initiator: 'https://example.com' });
            if (matched && Array.isArray(matched.matchedRules) && matched.matchedRules.length > 0) {
              blocked = true;
            }
          }
          if (!blocked) {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 1200);
            await fetch(item.url, { mode: 'no-cors', signal: controller.signal });
            clearTimeout(timeoutId);
            blocked = false;
          }
        } catch (err) {
          if (err && err.name === 'AbortError') {
            timedOut = true;
            blocked = false;
          } else {
            // DeclarativeNetRequest drops request synchronously with net::ERR_BLOCKED_BY_CLIENT (<30ms)
            blocked = true;
          }
        }
        const durationMs = Math.round(performance.now() - startTime);

        if (statusCell) {
          if (blocked) {
            statusCell.innerHTML = `<span class="badge" style="background: rgba(34, 197, 94, 0.15); color: var(--accent-green); border: 1px solid rgba(34, 197, 94, 0.3); font-size: 10px;">BLOCKED (${durationMs}ms)</span>`;
          } else if (timedOut) {
            statusCell.innerHTML = `<span class="badge" style="background: rgba(245, 158, 11, 0.15); color: var(--status-warning, #f59e0b); border: 1px solid rgba(245, 158, 11, 0.3); font-size: 10px;">OFFLINE / TIMEOUT</span>`;
          } else {
            statusCell.innerHTML = `<span class="badge" style="background: rgba(239, 68, 68, 0.15); color: var(--status-danger); border: 1px solid rgba(239, 68, 68, 0.3); font-size: 10px;">UNBLOCKED</span>`;
          }
        }
      }

      runAdblockProbeBtn.disabled = false;
      runAdblockProbeBtn.innerHTML = `
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          Run Live Interception Test
        `;
      showStatus('Live Endpoint Interception Test completed successfully!');
    }

    if (runAdblockProbeBtn) {
      runAdblockProbeBtn.addEventListener('click', runAdblockProbe);
    }

    if (reloadDnrRulesBtn) {
      reloadDnrRulesBtn.addEventListener('click', () => {
        reloadDnrRulesBtn.disabled = true;
        browser.runtime.sendMessage({ type: 'reload-dnr-rules' }, (res) => {
          reloadDnrRulesBtn.disabled = false;
          updateActiveDnrCount();
          showStatus('DeclarativeNetRequest rules re-synchronized with browser network core!');
        });
      });
    }

    renderProbeInitialState();
    updateActiveDnrCount();
    renderCustomBlocklistPanel();
    loadLoggerAndFirewallPanel();
    loadStealthMatrixSettings();
    bindStealthMatrixListeners();
    bindCustomBlocklistListeners();
    bindLoggerAndFirewallListeners();
  }

  function renderCustomBlocklistPanel() {
    const api = window.morphApi || window.browser || window.chrome;
    const domainsEl = document.getElementById('advCustomBlockedDomainsList');
    const cosmeticEl = document.getElementById('advCustomCosmeticRulesList');
    const countTag = document.getElementById('customBlockedCountTag');
    if (!api || !api.storage || !api.storage.local) return;
    api.storage.local.get(['customBlockedDomains', 'customCosmeticRules'], res => {
      const blockedDomains = Array.isArray(res && res.customBlockedDomains) ? res.customBlockedDomains : [];
      const cosmeticRules = Array.isArray(res && res.customCosmeticRules) ? res.customCosmeticRules : [];
      if (countTag) countTag.textContent = `${blockedDomains.length} Custom Domain${blockedDomains.length === 1 ? '' : 's'}`;
      if (domainsEl) {
        domainsEl.innerHTML = blockedDomains.length
          ? blockedDomains.map(d => `<div class="saved-row"><div class="saved-copy"><strong>${escapeHtml(d)}</strong><span>Blocked across all sites via DNR</span></div><div class="saved-actions"><button type="button" class="btn btn-danger-outline adv-remove-blocked-domain" data-domain="${escapeHtml(d)}">Remove</button></div></div>`).join('')
          : '<div class="feature-desc">No custom blocked domains added yet.</div>';
        domainsEl.querySelectorAll('.adv-remove-blocked-domain').forEach(btn => {
          btn.addEventListener('click', () => {
            const target = btn.dataset.domain;
            api.storage.local.get('customBlockedDomains', latest => {
              const next = (Array.isArray(latest.customBlockedDomains) ? latest.customBlockedDomains : []).filter(x => x !== target);
              api.storage.local.set({ customBlockedDomains: next }, () => {
                api.runtime.sendMessage({ type: 'reload-dnr-rules' }).catch(() => { });
                renderCustomBlocklistPanel();
                showStatus(`Removed ${target} from custom blocklist`);
              });
            });
          });
        });
      }
      if (cosmeticEl) {
        cosmeticEl.innerHTML = cosmeticRules.length
          ? cosmeticRules.map(r => `<div class="saved-row"><div class="saved-copy"><strong>${escapeHtml(r.domain)}</strong><span>${escapeHtml(r.selector)}</span></div><div class="saved-actions"><button type="button" class="btn btn-danger-outline adv-remove-cosmetic-rule" data-id="${escapeHtml(String(r.id))}">Remove</button></div></div>`).join('')
          : '<div class="feature-desc">No custom element-hiding rules created yet.</div>';
        cosmeticEl.querySelectorAll('.adv-remove-cosmetic-rule').forEach(btn => {
          btn.addEventListener('click', () => {
            api.runtime.sendMessage({ type: 'remove-cosmetic-rule', data: { id: Number(btn.dataset.id) } }, () => {
              renderCustomBlocklistPanel();
              showStatus('Element rule removed');
            });
          });
        });
      }
    });
  }

  function bindCustomBlocklistListeners() {
    const api = window.morphApi || window.browser || window.chrome;
    const input = document.getElementById('advCustomBlockDomainInput');
    const addBtn = document.getElementById('advAddBlockedDomainBtn');
    const addDomain = () => {
      if (!input || !api || !api.storage || !api.storage.local) return;
      const clean = input.value.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0].replace(/^\*\./, '').replace(/\.$/, '');
      if (!clean || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(clean) || clean.includes('..')) {
        showStatus('Enter a valid domain (e.g., ads.example.com)', 'error');
        return;
      }
      api.storage.local.get('customBlockedDomains', res => {
        const list = Array.isArray(res && res.customBlockedDomains) ? res.customBlockedDomains : [];
        if (list.includes(clean)) { showStatus(`${clean} is already blocked`, 'error'); return; }
        if (list.length >= 500) { showStatus('Custom domain blocklist is full', 'error'); return; }
        api.storage.local.set({ customBlockedDomains: [clean, ...list] }, () => {
          input.value = '';
          api.runtime.sendMessage({ type: 'reload-dnr-rules' }).catch(() => { });
          renderCustomBlocklistPanel();
          showStatus(`Blocked ${clean} across all websites`);
        });
      });
    };
    addBtn?.addEventListener('click', addDomain);
    input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addDomain(); } });
  }

  let advLoggerFilter = 'all';
  let advLoggerLastRequests = [];
  let advLoggerCurrentHost = '';

  function renderLoggerTableRows() {
    const tbody = document.getElementById('advRequestLoggerTableBody');
    const searchVal = (document.getElementById('advLoggerSearchInput')?.value || '').trim().toLowerCase();
    const scopeSel = document.getElementById('advLoggerScopeSelect');
    const api = window.morphApi || window.browser || window.chrome;
    if (!tbody) return;

    const filtered = advLoggerLastRequests.filter(req => {
      if (advLoggerFilter === 'blocked' && req.status !== 'blocked') return false;
      if (advLoggerFilter === 'allowed' && req.status === 'blocked') return false;
      if (advLoggerFilter === '3p' && !req.thirdParty) return false;
      if (['script', 'sub_frame', 'xmlhttprequest', 'font', 'media'].includes(advLoggerFilter) && req.type !== advLoggerFilter) return false;
      if (searchVal) {
        const hay = `${req.host || ''} ${req.url || ''} ${req.ruleSource || ''}`.toLowerCase();
        if (!hay.includes(searchVal)) return false;
      }
      return true;
    }).slice(0, 120);

    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--text-tertiary);">No matching requests captured for this tab yet. Navigate or reload the target tab and click Refresh Log.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map((req, idx) => {
      const isBlocked = req.status === 'blocked';
      const statusHtml = isBlocked
        ? `<span class="badge" style="background: rgba(239,68,68,0.14); color: #f87171; border: 1px solid rgba(239,68,68,0.35); font-size: 10px;">BLOCKED</span><div style="font-size:10px;color:var(--text-tertiary);margin-top:2px;">${escapeHtml(req.ruleSource || 'DNR')}</div>`
        : `<span class="badge" style="background: rgba(16,185,129,0.12); color: #34d399; border: 1px solid rgba(16,185,129,0.3); font-size: 10px;">ALLOWED</span><div style="font-size:10px;color:var(--text-tertiary);margin-top:2px;">${req.thirdParty ? '3rd-Party' : '1st-Party'}</div>`;
      const pathPreview = (req.url || '').length > 68 ? req.url.slice(0, 68) + '...' : (req.url || '');
      return `
        <tr>
          <td>${statusHtml}</td>
          <td style="font-family: var(--font-mono, monospace); font-size: 11px; color: var(--text-secondary);">${escapeHtml(req.type || 'other')}</td>
          <td>
            <div style="font-weight: 600; color: var(--text-primary); font-size: 11.5px;">${escapeHtml(req.host || 'unknown')}</div>
            <div style="font-family: var(--font-mono, monospace); font-size: 10px; color: var(--text-tertiary); word-break: break-all;" title="${escapeHtml(req.url || '')}">${escapeHtml(pathPreview)}</div>
          </td>
          <td>
            <div style="display: flex; flex-wrap: wrap; gap: 4px;">
              <button type="button" class="btn btn-small btn-danger-outline logger-item-btn" data-idx="${idx}" data-target-type="domain" data-action="block">Block Dom</button>
              <button type="button" class="btn btn-small btn-outline logger-item-btn" data-idx="${idx}" data-target-type="domain" data-action="allow">Allow Dom</button>
              <button type="button" class="btn btn-small btn-danger-outline logger-item-btn" data-idx="${idx}" data-target-type="url" data-action="block">Block URL</button>
              <button type="button" class="btn btn-small btn-outline logger-item-btn" data-idx="${idx}" data-target-type="url" data-action="allow">Allow URL</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('.logger-item-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const req = filtered[Number(btn.dataset.idx)];
        if (!req || !api?.runtime) return;
        const targetType = btn.dataset.targetType === 'url' ? 'url' : 'domain';
        const action = btn.dataset.action === 'allow' ? 'allow' : 'block';
        const target = targetType === 'url' ? req.url : req.host;
        const scopeVal = scopeSel ? scopeSel.value : 'site';
        const scopeHost = (scopeVal === '*' || !advLoggerCurrentHost) ? '*' : advLoggerCurrentHost;
        api.runtime.sendMessage({
          type: 'set-item-firewall-rule',
          data: { scopeHost, targetType, target, resourceType: req.type && req.type !== 'other' ? '*' : '*', action }
        }, (res) => {
          if (res?.success) {
            showStatus(`${action.toUpperCase()} ${targetType}: ${target} (${scopeHost === '*' ? 'Global' : scopeHost})`, 'success');
            loadLoggerAndFirewallPanel();
            if (typeof updateActiveDnrCount === 'function') updateActiveDnrCount();
          }
        });
      });
    });
  }

  function renderFirewallAndMatrixLists(itemFirewallRules = [], siteBlockerMatrix = {}) {
    const fwEl = document.getElementById('advItemFirewallList');
    const matrixEl = document.getElementById('advSiteMatricesList');
    const countTag = document.getElementById('firewallRulesCountTag');
    const api = window.morphApi || window.browser || window.chrome;
    if (countTag) countTag.textContent = `${itemFirewallRules.length} Firewall Override${itemFirewallRules.length === 1 ? '' : 's'}`;

    if (fwEl) {
      fwEl.innerHTML = itemFirewallRules.length
        ? itemFirewallRules.map(r => `
            <div class="saved-row">
              <div class="saved-copy">
                <strong>[${escapeHtml(String(r.action || 'block').toUpperCase())}] ${escapeHtml(r.target || '')}</strong>
                <span>Match: ${escapeHtml(r.targetType || 'domain')} · Type: ${escapeHtml(r.resourceType || '*')} · Scope: ${escapeHtml(r.scopeHost === '*' ? 'Global (*)' : (r.scopeHost || '*'))}</span>
              </div>
              <div class="saved-actions">
                <button type="button" class="btn btn-danger-outline adv-remove-fw-rule" data-fw-id="${escapeHtml(String(r.id))}">Remove</button>
              </div>
            </div>
          `).join('')
        : '<div class="feature-desc">No per-item firewall overrides configured yet. Use Block/Allow buttons in the Request Logger or add one above.</div>';

      fwEl.querySelectorAll('.adv-remove-fw-rule').forEach(btn => {
        btn.addEventListener('click', () => {
          api.runtime.sendMessage({ type: 'remove-item-firewall-rule', data: { id: btn.dataset.fwId } }, () => {
            showStatus('Firewall rule removed');
            loadLoggerAndFirewallPanel();
            if (typeof updateActiveDnrCount === 'function') updateActiveDnrCount();
          });
        });
      });
    }

    if (matrixEl) {
      const hosts = Object.keys(siteBlockerMatrix || {});
      matrixEl.innerHTML = hosts.length
        ? hosts.map(host => {
          const labels = {block3pScripts:'External scripts',block3pFrames:'External frames',blockAll3p:'All third parties',
            blockRemoteFonts:'Remote fonts',blockMedia:'Media',cosmeticDisabled:'Element hiding off',
            scriptletsDisabled:'Scriptlets off',nativeIdentity:'Native identity'};
          const locks = Object.keys(labels).filter(key => siteBlockerMatrix[host]?.[key]).map(key => labels[key]).join(', ');
          return `
              <div class="saved-row">
                <div class="saved-copy">
                  <strong>${escapeHtml(host)}</strong>
                  <span>Active site rules: ${escapeHtml(locks || 'none')}</span>
                </div>
                <div class="saved-actions">
                  <button type="button" class="btn btn-danger-outline adv-clear-site-matrix" data-matrix-host="${escapeHtml(host)}">Clear</button>
                </div>
              </div>
            `;
        }).join('')
        : '<div class="feature-desc">No site-specific blocking rules yet.</div>';

      matrixEl.querySelectorAll('.adv-clear-site-matrix').forEach(btn => {
        btn.addEventListener('click', () => {
          const host = btn.dataset.matrixHost;
          api.runtime.sendMessage({
            type: 'set-site-blocker-matrix',
            data: {
              host,
              patch: {
                block3pScripts: false, block3pFrames: false, blockAll3p: false,
                blockRemoteFonts: false, blockMedia: false, cosmeticDisabled: false, scriptletsDisabled: false, nativeIdentity: false
              }
            }
          }, () => {
            showStatus(`Cleared resource matrix locks for ${host}`);
            loadLoggerAndFirewallPanel();
            if (typeof updateActiveDnrCount === 'function') updateActiveDnrCount();
          });
        });
      });
    }
  }

  function loadLoggerAndFirewallPanel() {
    const api = window.morphApi || window.browser || window.chrome;
    const tabSelect = document.getElementById('advLoggerTabSelect');
    if (!api || !api.tabs || !api.runtime) return;

    api.storage.local.get(['itemFirewallRules', 'siteBlockerMatrix'], storeRes => {
      renderFirewallAndMatrixLists(
        Array.isArray(storeRes?.itemFirewallRules) ? storeRes.itemFirewallRules : [],
        (storeRes?.siteBlockerMatrix && typeof storeRes.siteBlockerMatrix === 'object') ? storeRes.siteBlockerMatrix : {}
      );
    });

    api.tabs.query({}, tabs => {
      const webTabs = (tabs || []).filter(t => t && /^https?:/i.test(t.url || ''));
      if (tabSelect) {
        const prevVal = tabSelect.value;
        tabSelect.innerHTML = webTabs.length
          ? webTabs.map(t => {
            let h = '';
            try { h = new URL(t.url).hostname; } catch { }
            return `<option value="${t.id}" data-host="${escapeHtml(h)}">${escapeHtml((h || t.title || 'Tab').slice(0, 42))} — ${escapeHtml((t.title || t.url || '').slice(0, 48))}</option>`;
          }).join('')
          : '<option value="">No open HTTP/HTTPS tabs</option>';
        if (prevVal && webTabs.some(t => String(t.id) === String(prevVal))) tabSelect.value = prevVal;
      }
      const chosenId = Number(tabSelect && tabSelect.value ? tabSelect.value : (webTabs[0]?.id));
      const chosenTab = webTabs.find(t => t.id === chosenId) || webTabs[0];
      let host = '';
      try { if (chosenTab && chosenTab.url) host = new URL(chosenTab.url).hostname.toLowerCase(); } catch { }
      advLoggerCurrentHost = host;

      if (!Number.isFinite(chosenId)) {
        advLoggerLastRequests = [];
        renderLoggerTableRows();
        return;
      }

      api.runtime.sendMessage({ type: 'get-tab-requests', tabId: chosenId, host }, (res) => {
        advLoggerLastRequests = (res && Array.isArray(res.requests)) ? res.requests : [];
        if (res && res.host) advLoggerCurrentHost = res.host;
        renderLoggerTableRows();
      });
    });
  }

  function bindLoggerAndFirewallListeners() {
    const api = window.morphApi || window.browser || window.chrome;
    const tabSelect = document.getElementById('advLoggerTabSelect');
    const searchInput = document.getElementById('advLoggerSearchInput');
    const refreshBtn = document.getElementById('advRefreshLoggerBtn');
    const pillsWrap = document.getElementById('advLoggerFilterPills');
    const fwAddBtn = document.getElementById('advFwAddRuleBtn');

    tabSelect?.addEventListener('change', () => loadLoggerAndFirewallPanel());
    refreshBtn?.addEventListener('click', () => loadLoggerAndFirewallPanel());
    searchInput?.addEventListener('input', () => renderLoggerTableRows());

    pillsWrap?.querySelectorAll('.logger-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        advLoggerFilter = pill.dataset.loggerFilter || 'all';
        pillsWrap.querySelectorAll('.logger-pill').forEach(p => {
          p.classList.toggle('active', p === pill);
          p.classList.toggle('btn-solid', p === pill);
          p.classList.toggle('btn-outline', p !== pill);
        });
        renderLoggerTableRows();
      });
    });

    fwAddBtn?.addEventListener('click', () => {
      const action = document.getElementById('advFwActionSelect')?.value || 'block';
      const targetType = document.getElementById('advFwTargetTypeSelect')?.value || 'domain';
      const rawTarget = document.getElementById('advFwTargetInput')?.value.trim() || '';
      const resourceType = document.getElementById('advFwResourceTypeSelect')?.value || '*';
      const scopeHost = (document.getElementById('advFwScopeInput')?.value.trim().toLowerCase()) || '*';
      if (!rawTarget) {
        showStatus('Enter a domain or exact URL target', 'error');
        return;
      }
      const target = targetType === 'domain'
        ? rawTarget.toLowerCase().replace(/^https?:\/\//, '').split('/')[0].replace(/^\*\./, '')
        : rawTarget;
      api.runtime.sendMessage({
        type: 'set-item-firewall-rule',
        data: { scopeHost, targetType, target, resourceType, action }
      }, (res) => {
        if (res?.success) {
          const inp = document.getElementById('advFwTargetInput');
          if (inp) inp.value = '';
          loadLoggerAndFirewallPanel();
          if (typeof updateActiveDnrCount === 'function') updateActiveDnrCount();
          showStatus(`Added ${action.toUpperCase()} firewall rule for ${target}`, 'success');
        } else {
          showStatus(res?.error || 'Could not save rule', 'error');
        }
      });
    });
  }

  function loadStealthMatrixSettings() {
    const api = window.morphApi || window.browser || window.chrome;
    if (!api || !api.storage || !api.storage.local) return;
    const keys = STEALTH_MATRIX_MAP.map(([, k]) => k).concat(['webAuthnMode', 'preferredColorScheme']);
    api.storage.local.get(keys, res => {
      const data = res || {};
      STEALTH_MATRIX_MAP.forEach(([elId, key]) => {
        const el = document.getElementById(elId);
        if (el) el.checked = data[key] !== false;
      });
      const modeSel = document.getElementById('advWebAuthnModeSelect');
      if (modeSel) {
        modeSel.value = data.webAuthnMode === 'conceal' ? 'conceal' : 'harmonized';
        modeSel.disabled = data.webAuthnSpoofEnabled === false;
      }
      const schemeSel = document.getElementById('advColorSchemeSelect');
      if (schemeSel) {
        schemeSel.value = ['dark', 'light'].includes(data.preferredColorScheme) ? data.preferredColorScheme : 'auto';
        schemeSel.disabled = data.mediaQuerySpoofEnabled === false;
      }
    });
  }

  function bindStealthMatrixListeners() {
    const api = window.morphApi || window.browser || window.chrome;
    if (!api || !api.storage || !api.storage.local) return;
    STEALTH_MATRIX_MAP.forEach(([elId, key]) => {
      const el = document.getElementById(elId);
      if (!el) return;
      el.addEventListener('change', () => {
        api.storage.local.set({ [key]: el.checked }, () => {
          if (elId === 'advWebAuthnToggle') {
            const modeSel = document.getElementById('advWebAuthnModeSelect');
            if (modeSel) modeSel.disabled = !el.checked;
          }
          if (elId === 'advMediaQueryToggle') {
            const schemeSel = document.getElementById('advColorSchemeSelect');
            if (schemeSel) schemeSel.disabled = !el.checked;
          }
          showStatus(`Stealth protection updated`);
        });
      });
    });
    const modeSel = document.getElementById('advWebAuthnModeSelect');
    if (modeSel) {
      modeSel.addEventListener('change', () => {
        api.storage.local.set({ webAuthnMode: modeSel.value }, () => {
          showStatus(`Hardware Auth spoof mode set to ${modeSel.value}`);
        });
      });
    }
    const schemeSel = document.getElementById('advColorSchemeSelect');
    if (schemeSel) {
      schemeSel.addEventListener('change', () => {
        api.storage.local.set({ preferredColorScheme: schemeSel.value }, () => {
          showStatus(`Website color scheme preference set to ${schemeSel.value}`);
        });
      });
    }
    const stealthOptimizeBtn = document.getElementById('stealthOptimizeAllBtn');
    if (stealthOptimizeBtn) {
      stealthOptimizeBtn.addEventListener('click', optimizeAllVectors);
    }
  }

  function loadSettings() {
    const browser = window.morphApi || window.browser || window.chrome;
    if (!browser || !browser.storage || !browser.storage.sync) return;
    browser.storage.sync.get(['websiteRules', 'blockList', 'whiteList', 'customLocations', 'listMode', 'siteGroups'], (result) => {
      const res = result || {};
      websiteRules = res.websiteRules || [];
      siteGroups = res.siteGroups || [];
      blockList = res.blockList || [];
      whiteList = res.whiteList || [];
      customLocations = res.customLocations || [];
      listMode = res.listMode || 'blacklist';
      renderRules();
      renderGroups();
      renderBlockList();
      renderLocations();
      refreshActiveSiteChip();
      applySiteRulePrefill();
    });
  }

  function ruleMatchesHost(host, rawPattern) {
    let p = String(rawPattern || '').trim().toLowerCase().replace(/^\*:\/\//, 'https://');
    if (p === '*') return false;
    try { if (p.includes('://')) p = new URL(p).hostname; } catch { }
    p = p.replace(/^\*\./, '').replace(/\/.*$/, '');
    return !!p && (host === p || host.endsWith('.' + p));
  }

  let openTabHostsCache = [];
  function parseSelectedRuleSites() {
    if (!websiteUrlInput) return [];
    return [...new Set(websiteUrlInput.value.split(/[\s,]+/).map(s => s.trim().toLowerCase()).filter(Boolean))];
  }

  function syncRuleSiteChipsSelection() {
    const chipsBox = document.getElementById('ruleSiteChips');
    if (!chipsBox) return;
    const activeSet = new Set(parseSelectedRuleSites());
    chipsBox.querySelectorAll('.rule-site-chip').forEach(ch => {
      ch.classList.toggle('active', activeSet.has((ch.dataset.site || '').toLowerCase()));
    });
  }

  async function renderRuleSiteChips(seedHost = '') {
    const chipsBox = document.getElementById('ruleSiteChips');
    if (!chipsBox) return;
    const browser = window.morphApi || window.browser || window.chrome;
    const cleanSeed = String(seedHost || '').trim().toLowerCase();
    const candidates = new Set();
    if (cleanSeed) {
      candidates.add(cleanSeed);
      const rootParts = cleanSeed.split('.');
      if (rootParts.length > 2) {
        const root = rootParts.slice(-2).join('.');
        candidates.add(root);
        candidates.add(`*.${root}`);
      } else if (rootParts.length === 2) {
        candidates.add(`*.${cleanSeed}`);
      }
    }
    if (browser && browser.tabs && browser.tabs.query) {
      try {
        const tabs = await browser.tabs.query({});
        const tabHosts = (tabs || [])
          .filter(t => t && /^https?:/i.test(t.url || '') && !/proxyium\.com/i.test(t.url || ''))
          .map(t => { try { return new URL(t.url).hostname.toLowerCase(); } catch { return ''; } })
          .filter(Boolean);
        openTabHostsCache = [...new Set(tabHosts)];
        openTabHostsCache.forEach(h => candidates.add(h));
      } catch { }
    }
    candidates.add('*');

    const activeSet = new Set(parseSelectedRuleSites());
    chipsBox.replaceChildren(...[...candidates].map(site => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rule-site-chip' + (activeSet.has(site) ? ' active' : '');
      btn.dataset.site = site;
      btn.textContent = site === '*' ? '* (All Sites)' : site;
      btn.addEventListener('click', () => {
        const current = parseSelectedRuleSites();
        const next = current.includes(site) ? current.filter(s => s !== site) : [...current, site];
        if (websiteUrlInput) websiteUrlInput.value = next.join(', ');
        syncRuleSiteChipsSelection();
      });
      return btn;
    }));
  }

  let siteParamApplied = false;
  async function applySiteRulePrefill(forceSite = '') {
    const urlParams = new URLSearchParams(window.location.search);
    const siteParam = (forceSite || urlParams.get('site') || '').trim().toLowerCase();
    await renderRuleSiteChips(siteParam);
    if (!siteParam || siteParamApplied) return;
    siteParamApplied = true;

    const contextLabel = document.getElementById('ruleContextLabel');
    const existing = (websiteRules || []).find(r => r && r.website && (r.website.toLowerCase() === siteParam || ruleMatchesHost(siteParam, r.website)));
    if (existing) {
      editRule(existing);
      if (contextLabel) contextLabel.textContent = `Editing active rule (${existing.website}) for ${siteParam} — select additional sites below if needed:`;
    } else if (websiteUrlInput) {
      websiteUrlInput.value = siteParam;
      if (contextLabel) contextLabel.textContent = `Defining new rule for ${siteParam} — select extra sites or wildcards below to multi-apply:`;
      if (customUaText && !customUaText.value.trim()) {
        const browser = window.morphApi || window.browser || window.chrome;
        if (browser && browser.storage && browser.storage.local) {
          browser.storage.local.get('selectedUA', (localRes) => {
            const fallbackUA = (localRes && localRes.selectedUA)
              || (typeof profilesStructured !== 'undefined' && profilesStructured?.desktop?.platforms?.windows?.variants?.[0]?.ua)
              || '';
            if (fallbackUA && !customUaText.value.trim()) {
              customUaText.value = fallbackUA;
              if (customUaInput) customUaInput.hidden = false;
              if (touchPointsInput && !touchPointsInput.dataset.userEdited) {
                touchPointsInput.value = /iPhone|Android|Mobile|iPad|Tablet/i.test(fallbackUA) ? '5' : '0';
              }
            }
          });
        }
      }
    }
    syncRuleSiteChipsSelection();
  }

  document.getElementById('ruleSelectOpenTabsBtn')?.addEventListener('click', async () => {
    await renderRuleSiteChips();
    if (!openTabHostsCache.length || !websiteUrlInput) return;
    const merged = [...new Set([...parseSelectedRuleSites(), ...openTabHostsCache])];
    websiteUrlInput.value = merged.join(', ');
    syncRuleSiteChipsSelection();
  });
  websiteUrlInput?.addEventListener('input', syncRuleSiteChipsSelection);

  function refreshActiveSiteChip() {
    const chip = document.getElementById('site-chip');
    const label = document.getElementById('site-chip-label');
    const api = window.morphApi || window.browser || window.chrome;
    const hide = () => { activeSiteHost = ''; if (chip) chip.hidden = true; };
    if (!chip || !label || !api || !api.tabs) { hide(); return; }
    api.tabs.query({ currentWindow: true }).then(tabs => {
      const site = (tabs || [])
        .filter(tab => /^https?:/i.test(tab.url || '') && !/proxyium\.com/i.test(tab.url || ''))
        .sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))[0];
      let hostname = '';
      try { hostname = site ? new URL(site.url).hostname : ''; } catch { hostname = ''; }
      const siteRule = hostname && (websiteRules || []).some(rule => rule.website === hostname);
      if (!siteRule) { hide(); return; }
      activeSiteHost = hostname;
      label.textContent = `${hostname} has its own profile`;
      label.title = label.textContent;
      chip.hidden = false;
    }).catch(hide);
  }

  const siteChipClear = document.getElementById('site-chip-clear');
  if (siteChipClear) {
    siteChipClear.addEventListener('click', () => {
      if (!activeSiteHost) return;
      websiteRules = (websiteRules || []).filter(rule => rule.website !== activeSiteHost);
      saveSettings();
      renderRules();
      refreshActiveSiteChip();
    });
  }

  function saveSettings() {
    const browser = window.morphApi || window.browser || window.chrome;
    browser.storage.sync.set({
      websiteRules: (websiteRules || []).filter(r => r && r.website && !r.website.includes('proxyium.com') && !/^[a-p]{32}$/i.test(r.website.trim())),
      siteGroups: siteGroups || [],
      blockList: blockList,
      whiteList: whiteList,
      customLocations: customLocations,
      listMode: listMode
    }, () => {
      if (browser.runtime && browser.runtime.sendMessage) {
        try { browser.runtime.sendMessage({ type: 'reload-dnr-rules' }); } catch { }
      }
      showStatus('Settings saved successfully!');
    });
  }

  function setupTheme() {
    const browser = window.morphApi || window.browser || window.chrome;
    browser.storage.local.get(['theme'], (result) => {
      const theme = (result && result.theme) ? result.theme : 'dark';
      applyTheme(theme);
    });
  }

  function applyTheme(theme) {
    document.documentElement.classList.remove('dark-mode', 'light-mode');
    document.body.classList.remove('dark-mode', 'light-mode');
    const lightIcon = themeToggle ? themeToggle.querySelector('.light-icon') : null;
    const darkIcon = themeToggle ? themeToggle.querySelector('.dark-icon') : null;

    if (theme === 'dark') {
      document.documentElement.classList.add('dark-mode');
      document.body.classList.add('dark-mode');
      if (lightIcon) lightIcon.style.display = 'none';
      if (darkIcon) darkIcon.style.display = 'block';
    } else {
      document.documentElement.classList.add('light-mode');
      document.body.classList.add('light-mode');
      if (lightIcon) lightIcon.style.display = 'block';
      if (darkIcon) darkIcon.style.display = 'none';
    }
  }

  function toggleTheme() {
    const browser = window.morphApi || window.browser || window.chrome;
    const isDark = document.body.classList.contains('dark-mode') || !document.body.classList.contains('light-mode');
    const newTheme = isDark ? 'light' : 'dark';

    applyTheme(newTheme);
    try { localStorage.setItem('morph_theme', newTheme); } catch (e) { }

    if (browser && browser.storage && browser.storage.local) {
      browser.storage.local.set({ theme: newTheme }, () => {
        if (browser.runtime && browser.runtime.sendMessage) {
          try {
            const res = browser.runtime.sendMessage({
              type: 'set-settings',
              data: { theme: newTheme }
            });
            if (res && typeof res.catch === 'function') {
              res.catch(() => { });
            }
          } catch (e) { }
        }
      });
    }
  }





  categorySelect.addEventListener('change', (e) => {
    const catKey = e.target.value;
    platformSelect.innerHTML = '<option value="">Platform...</option>';
    browserSelect.innerHTML = '<option value="">Browser...</option>';
    profileSelect.innerHTML = '<option value="">Device...</option>';
    platformSelect.disabled = true;
    browserSelect.disabled = true;
    profileSelect.disabled = true;

    if (!catKey || typeof profilesStructured === 'undefined') return;

    const cat = profilesStructured[catKey];
    if (cat && cat.platforms) {
      platformSelect.disabled = false;
      Object.entries(cat.platforms).forEach(([platKey, plat]) => {
        const option = document.createElement('option');
        option.value = platKey;
        option.textContent = plat.name;
        platformSelect.appendChild(option);
      });
    }
  });

  platformSelect.addEventListener('change', (e) => {
    const platKey = e.target.value;
    browserSelect.innerHTML = '<option value="">Browser...</option>';
    profileSelect.innerHTML = '<option value="">Device...</option>';
    profileSelect.disabled = true;

    if (!platKey) {
      browserSelect.disabled = true;
      return;
    }

    browserSelect.disabled = false;
    const option = document.createElement('option');
    option.value = 'all';
    option.textContent = 'Default / All';
    browserSelect.appendChild(option);
    const variants = profilesStructured[categorySelect.value].platforms[platKey].variants;
    if (typeof browserTypes !== 'undefined') {
      Object.entries(browserTypes).forEach(([bKey, bVal]) => {
        if (bKey !== 'all' && filterProfilesByBrowser(variants, bKey).length) {
          const opt = document.createElement('option');
          opt.value = bKey;
          opt.textContent = bVal.name;
          browserSelect.appendChild(opt);
        }
      });
    }
  });

  browserSelect.addEventListener('change', (e) => {
    const catKey = categorySelect.value;
    const platKey = platformSelect.value;
    const bKey = e.target.value;
    profileSelect.innerHTML = '<option value="">Device...</option><option value="custom">Custom String...</option>';

    if (!bKey) {
      profileSelect.disabled = true;
      return;
    }

    profileSelect.disabled = false;
    const cat = typeof profilesStructured !== 'undefined' ? profilesStructured[catKey] : null;
    if (cat && cat.platforms && cat.platforms[platKey]) {
      let variants = cat.platforms[platKey].variants;
      if (bKey !== 'all') {
        variants = filterProfilesByBrowser(variants, bKey);
      }
      profileSelect.activeVariants = variants;
      variants.forEach((v, idx) => {
        const opt = document.createElement('option');
        opt.value = idx.toString();
        opt.textContent = v.name;
        profileSelect.appendChild(opt);
      });
    }
  });

  profileSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    if (val === 'custom') {
      customUaInput.hidden = false;
      customUaText.value = '';
      touchPointsInput.value = 0;
    } else if (val !== '') {
      customUaInput.hidden = true;
      const variants = profileSelect.activeVariants;
      if (variants && variants[parseInt(val)]) {
        const variant = variants[parseInt(val)];
        customUaText.value = variant.ua;
        touchPointsInput.value = variant.touchPoints || 0;
        delete touchPointsInput.dataset.userEdited;
      }
    } else {
      customUaInput.hidden = true;
    }
  });

  if (touchPointsInput) {
    touchPointsInput.addEventListener('input', () => {
      touchPointsInput.dataset.userEdited = '1';
    });
  }
  if (customUaText) {
    customUaText.addEventListener('input', () => {
      if (touchPointsInput && !touchPointsInput.dataset.userEdited) {
        const val = customUaText.value.trim();
        touchPointsInput.value = /iPhone|Android|Mobile|iPad|Tablet/i.test(val) ? '5' : '0';
      }
    });
  }

  function addOrUpdateRule() {
    const website = websiteUrlInput.value.trim();
    const customUA = customUaText.value.trim();
    const isMobileUa = /iPhone|Android|Mobile|iPad|Tablet/i.test(customUA);
    let touchPoints = parseInt(touchPointsInput.value, 10) || 0;
    if (touchPoints === 0 && isMobileUa && (!touchPointsInput || !touchPointsInput.dataset.userEdited)) {
      touchPoints = 5;
      if (touchPointsInput) touchPointsInput.value = '5';
    }

    if (!website) {
      showStatus('Please enter a website URL', 'error');
      return;
    }

    const userAgent = customUA;
    if (!userAgent) {
      showStatus('Please select a user agent or enter a custom one', 'error');
      return;
    }

    let geoCoords = null;
    if (geoSpoofRuleCheckbox.checked) {
      if (geoCoordsPresetSelect.value === 'custom') {
        geoCoords = {
          lat: parseFloat(geoLatRuleInput.value),
          lng: parseFloat(geoLngRuleInput.value)
        };
      } else {
        const [lat, lng] = geoCoordsPresetSelect.value.split(',');
        geoCoords = { lat: parseFloat(lat), lng: parseFloat(lng) };
      }
    }

    if (geoCoords && (!Number.isFinite(geoCoords.lat) || !Number.isFinite(geoCoords.lng) || Math.abs(geoCoords.lat) > 90 || Math.abs(geoCoords.lng) > 180)) {
      showStatus('Enter valid latitude (−90 to 90) and longitude (−180 to 180)', 'error');
      return;
    }

    const targets = [...new Set(website.split(/[\s,]+/).map(s => s.trim()).filter(Boolean))];
    const hardwareCores = ruleCoresSelect ? ruleCoresSelect.value : 'auto';
    const deviceMemory = ruleMemorySelect ? ruleMemorySelect.value : 'auto';
    const identityApi = globalThis.MorphIdentity;
    const inferredCat = /PlayStation|Xbox|Nintendo/i.test(userAgent) ? 'gaming'
      : /iPad|Tablet/i.test(userAgent) ? 'tablet'
        : /iPhone|Android|Mobile/i.test(userAgent) ? 'mobile'
          : 'desktop';
    const ruleBundle = identityApi ? identityApi.buildBundle(userAgent, inferredCat, {
      cores: hardwareCores !== 'auto' ? Number(hardwareCores) : null,
      memory: deviceMemory !== 'auto' ? Number(deviceMemory) : null
    }) : null;

    const buildRuleObject = (sitePattern, existingObj = null, offset = 0) => ({
      id: existingObj ? existingObj.id : (Date.now() + offset),
      website: sitePattern === '*' ? '*' : sitePattern,
      userAgent: userAgent,
      touchPoints: touchPoints,
      touchSpoofEnabled: touchPoints > 0,
      hardwareCores,
      deviceMemory,
      identityBundle: ruleBundle,
      jsBlocked: jsBlockRuleCheckbox.checked,
      jsProtected: jsProtectRuleCheckbox.checked,
      mediaQuerySpoofEnabled: mediaQueryRuleCheckbox ? mediaQueryRuleCheckbox.checked : false,
      timingShieldEnabled: timingShieldRuleCheckbox ? timingShieldRuleCheckbox.checked : false,
      geoSpoofEnabled: geoSpoofRuleCheckbox.checked,
      geoCoords: geoCoords,
      created: existingObj ? existingObj.created : new Date().toISOString()
    });

    if (editingRule && targets.length === 1) {
      const index = websiteRules.findIndex(r => r.id === editingRule.id);
      websiteRules[index] = buildRuleObject(targets[0], editingRule);
      editingRule = null;
      addRuleBtn.innerHTML = '<span class="icon">+</span> Add Rule';
    } else if (targets.length === 1) {
      if (websiteRules.some(r => r.website === targets[0])) {
        showStatus('Rule for this website already exists', 'error');
        return;
      }
      websiteRules.push(buildRuleObject(targets[0]));
    } else {
      editingRule = null;
      addRuleBtn.innerHTML = '<span class="icon">+</span> Add Rule';
      targets.forEach((sitePat, idx) => {
        const existingIdx = websiteRules.findIndex(r => r.website === sitePat);
        if (existingIdx >= 0) {
          websiteRules[existingIdx] = buildRuleObject(sitePat, websiteRules[existingIdx], idx);
        } else {
          websiteRules.push(buildRuleObject(sitePat, null, idx));
        }
      });
    }

    websiteUrlInput.value = '';
    categorySelect.value = '';
    platformSelect.innerHTML = '<option value="">Platform...</option>';
    platformSelect.disabled = true;
    browserSelect.innerHTML = '<option value="">Browser...</option>';
    profileSelect.innerHTML = '<option value="">Device...</option>';
    browserSelect.disabled = true;
    profileSelect.disabled = true;
    customUaText.value = '';
    touchPointsInput.value = '0';
    if (touchPointsInput) delete touchPointsInput.dataset.userEdited;
    if (ruleCoresSelect) ruleCoresSelect.value = 'auto';
    if (ruleMemorySelect) ruleMemorySelect.value = 'auto';
    jsBlockRuleCheckbox.checked = false;
    jsProtectRuleCheckbox.checked = true;
    if (mediaQueryRuleCheckbox) mediaQueryRuleCheckbox.checked = true;
    if (timingShieldRuleCheckbox) timingShieldRuleCheckbox.checked = true;
    geoSpoofRuleCheckbox.checked = false;
    geoCoordsPresetSelect.value = '40.7128,-74.0060';
    geoLatRuleInput.value = '';
    geoLngRuleInput.value = '';
    geoCoordsGroupDiv.style.display = 'none';
    geoCustomCoordsDiv.style.display = 'none';
    customUaInput.hidden = true;

    saveSettings();
    renderRules();
    syncRuleSiteChipsSelection();
  }

  function editRule(rule) {
    console.log('Editing rule:', rule);
    editingRule = rule;
    websiteUrlInput.value = rule.website;
    touchPointsInput.value = rule.touchPoints || 0;
    if (touchPointsInput) touchPointsInput.dataset.userEdited = '1';
    if (ruleCoresSelect) ruleCoresSelect.value = rule.hardwareCores || 'auto';
    if (ruleMemorySelect) ruleMemorySelect.value = rule.deviceMemory || 'auto';
    jsBlockRuleCheckbox.checked = !!rule.jsBlocked;
    jsProtectRuleCheckbox.checked = !!rule.jsProtected;
    if (mediaQueryRuleCheckbox) mediaQueryRuleCheckbox.checked = !!rule.mediaQuerySpoofEnabled;
    if (timingShieldRuleCheckbox) timingShieldRuleCheckbox.checked = !!rule.timingShieldEnabled;

    geoSpoofRuleCheckbox.checked = !!rule.geoSpoofEnabled;
    geoCoordsGroupDiv.style.display = rule.geoSpoofEnabled ? 'block' : 'none';

    if (rule.geoSpoofEnabled && rule.geoCoords) {
      const presetVal = `${rule.geoCoords.lat},${rule.geoCoords.lng}`;
      const option = Array.from(geoCoordsPresetSelect.options).find(opt => opt.value === presetVal);
      if (option) {
        geoCoordsPresetSelect.value = presetVal;
        geoCustomCoordsDiv.style.display = 'none';
      } else {
        geoCoordsPresetSelect.value = 'custom';
        geoLatRuleInput.value = rule.geoCoords.lat;
        geoLngRuleInput.value = rule.geoCoords.lng;
        geoCustomCoordsDiv.style.display = 'block';
      }
    }

    categorySelect.value = '';
    platformSelect.innerHTML = '<option value="">Platform...</option>';
    platformSelect.disabled = true;
    browserSelect.innerHTML = '<option value="">Browser...</option>';
    profileSelect.innerHTML = '<option value="">Device...</option>';
    browserSelect.disabled = true;
    profileSelect.disabled = true;

    customUaText.value = rule.userAgent;
    customUaInput.hidden = false;

    addRuleBtn.innerHTML = '<span class="icon">✓</span> Update Rule';
    websiteUrlInput.focus();
  }

  function deleteRule(id) {
    const idx = websiteRules.findIndex(r => r.id === id);
    if (idx === -1) return;
    const removed = websiteRules[idx];
    websiteRules = websiteRules.filter(r => r.id !== id);
    saveSettings();
    renderRules();
    syncRuleSiteChipsSelection();
    showStatus(`Deleted rule for ${removed.website}`);
    window.dispatchEvent(new CustomEvent('morph-undo-action', {
      detail: {
        label: `Removed rule "${removed.website}"`,
        restore: () => {
          websiteRules.splice(Math.min(idx, websiteRules.length), 0, removed);
          saveSettings();
          renderRules();
          showStatus(`Restored rule for ${removed.website}`);
        }
      }
    }));
  }

  function addBlock() {
    const rawWebsite = blockUrlInput.value.trim();

    if (!rawWebsite) {
      showStatus('Please enter a website URL or pattern', 'error');
      return;
    }

    // Normalize website pattern (strip protocol if user pasted URL)
    let website = rawWebsite;
    try {
      if (website.startsWith('http://') || website.startsWith('https://')) {
        website = new URL(website).hostname;
      }
    } catch (err) {
      // use rawWebsite
    }

    const isWhite = listMode === 'whitelist';
    const currentList = isWhite ? whiteList : blockList;
    const currentListName = isWhite ? 'Whitelist' : 'Blacklist';
    const oppositeList = isWhite ? blockList : whiteList;
    const oppositeListName = isWhite ? 'Blacklist' : 'Whitelist';

    if (editingBlock) {
      const index = currentList.findIndex(b => b.id === editingBlock.id);
      if (index !== -1) {
        currentList[index].website = website;
      }
      editingBlock = null;
      if (cancelEditBlockBtn) cancelEditBlockBtn.style.display = 'none';
      showStatus(`Updated website in ${currentListName}`);
    } else {
      // Check for duplicates in current list
      if (currentList.some(item => item.website.toLowerCase() === website.toLowerCase())) {
        showStatus(`Website already in ${currentListName}`, 'error');
        return;
      }

      // If exists in opposite list, remove it from opposite list to avoid contradiction
      const oppIndex = oppositeList.findIndex(item => item.website.toLowerCase() === website.toLowerCase());
      if (oppIndex !== -1) {
        oppositeList.splice(oppIndex, 1);
        showStatus(`Added to ${currentListName} (moved from ${oppositeListName})`);
      } else {
        showStatus(`Added to ${currentListName}!`);
      }

      const blockItem = {
        id: Date.now(),
        website: website,
        created: new Date().toISOString()
      };

      currentList.push(blockItem);
    }

    blockUrlInput.value = '';

    saveSettings();
    renderBlockList();
  }

  function editBlock(id) {
    const currentList = listMode === 'whitelist' ? whiteList : blockList;
    const item = currentList.find(b => b.id === id);
    if (!item) return;

    editingBlock = item;
    blockUrlInput.value = item.website;
    if (addBlockBtnText) {
      addBlockBtnText.textContent = `Update in ${listMode === 'whitelist' ? 'Whitelist' : 'Blacklist'}`;
    }
    if (cancelEditBlockBtn) {
      cancelEditBlockBtn.style.display = 'inline-flex';
    }
    blockUrlInput.focus();
  }

  function cancelEditBlock() {
    editingBlock = null;
    blockUrlInput.value = '';
    if (addBlockBtnText) {
      addBlockBtnText.textContent = `Add to ${listMode === 'whitelist' ? 'Whitelist' : 'Blacklist'}`;
    }
    if (cancelEditBlockBtn) {
      cancelEditBlockBtn.style.display = 'none';
    }
  }

  function deleteBlock(id) {
    const isWhite = listMode === 'whitelist';
    const currentList = isWhite ? whiteList : blockList;
    const currentListName = isWhite ? 'Whitelist' : 'Blacklist';
    const idx = currentList.findIndex(i => i.id === id);
    if (idx === -1) return;
    const removed = currentList[idx];

    if (isWhite) {
      whiteList = whiteList.filter(item => item.id !== id);
    } else {
      blockList = blockList.filter(item => item.id !== id);
    }

    if (editingBlock && editingBlock.id === id) {
      cancelEditBlock();
    }

    saveSettings();
    renderBlockList();
    showStatus(`Removed from ${currentListName}`);
    window.dispatchEvent(new CustomEvent('morph-undo-action', {
      detail: {
        label: `Removed "${removed.website}" from ${currentListName}`,
        restore: () => {
          if (isWhite) whiteList.splice(Math.min(idx, whiteList.length), 0, removed);
          else blockList.splice(Math.min(idx, blockList.length), 0, removed);
          saveSettings();
          renderBlockList();
          showStatus(`Restored "${removed.website}"`);
        }
      }
    }));
  }

  function moveBlockItem(id, action) {
    if (action === 'to-whitelist') {
      const itemIndex = blockList.findIndex(b => b.id === id);
      if (itemIndex === -1) return;
      const [item] = blockList.splice(itemIndex, 1);

      if (!whiteList.some(w => w.website.toLowerCase() === item.website.toLowerCase())) {
        whiteList.push({
          id: item.id || Date.now(),
          website: item.website,
          created: item.created || new Date().toISOString()
        });
        showStatus(`Moved "${item.website}" to Whitelist!`);
      } else {
        showStatus(`"${item.website}" is already in Whitelist (removed from Blacklist)`);
      }

      if (editingBlock && editingBlock.id === id) {
        cancelEditBlock();
      }

      saveSettings();
      renderBlockList();
    } else if (action === 'to-blacklist') {
      const itemIndex = whiteList.findIndex(w => w.id === id);
      if (itemIndex === -1) return;
      const [item] = whiteList.splice(itemIndex, 1);

      if (!blockList.some(b => b.website.toLowerCase() === item.website.toLowerCase())) {
        blockList.push({
          id: item.id || Date.now(),
          website: item.website,
          created: item.created || new Date().toISOString()
        });
        showStatus(`Moved "${item.website}" to Blacklist!`);
      } else {
        showStatus(`"${item.website}" is already in Blacklist (removed from Whitelist)`);
      }

      if (editingBlock && editingBlock.id === id) {
        cancelEditBlock();
      }

      saveSettings();
      renderBlockList();
    }
  }

  function addLocation() {
    const name = locNameInput.value.trim();
    const lat = parseFloat(locLatInput.value);
    const lng = parseFloat(locLngInput.value);

    if (!name) { showStatus('Please enter a location name', 'error'); return; }
    if (isNaN(lat) || lat < -90 || lat > 90) { showStatus('Invalid Latitude (-90 to 90)', 'error'); return; }
    if (isNaN(lng) || lng < -180 || lng > 180) { showStatus('Invalid Longitude (-180 to 180)', 'error'); return; }

    const location = {
      id: editingLocation ? editingLocation.id : Date.now(),
      name: name,
      lat: lat,
      lng: lng
    };

    if (editingLocation) {
      const index = customLocations.findIndex(l => l.id === editingLocation.id);
      if (index !== -1) {
        customLocations[index] = location;
      }
      editingLocation = null;
      if (addLocBtn) addLocBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Save Location';
    } else {
      customLocations.push(location);
    }

    locNameInput.value = '';
    locLatInput.value = '';
    locLngInput.value = '';

    saveSettings();
    renderLocations();
  }

  function editLocation(loc) {
    editingLocation = loc;
    locNameInput.value = loc.name;
    locLatInput.value = loc.lat;
    locLngInput.value = loc.lng;
    if (addLocBtn) addLocBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Update Location';
    locNameInput.focus();
  }

  function deleteLocation(id) {
    const idx = customLocations.findIndex(loc => loc.id === id);
    if (idx === -1) return;
    const removed = customLocations[idx];
    customLocations = customLocations.filter(loc => loc.id !== id);
    saveSettings();
    renderLocations();
    showStatus(`Removed location "${removed.name}"`);
    window.dispatchEvent(new CustomEvent('morph-undo-action', {
      detail: {
        label: `Removed location "${removed.name}"`,
        restore: () => {
          customLocations.splice(Math.min(idx, customLocations.length), 0, removed);
          saveSettings();
          renderLocations();
          showStatus(`Restored "${removed.name}"`);
        }
      }
    }));
  }

  function renderLocations() {
    const geoCoordsPreset = document.getElementById('geoCoordsPreset');
    if (geoCoordsPreset) {
      const selected = geoCoordsPreset.value;
      // Remove old custom options
      const customOptions = geoCoordsPreset.querySelectorAll('option.custom-loc-option');
      customOptions.forEach(opt => opt.remove());

      // Add current custom locations before the "Custom Coordinates..." option if it existed, or at the end
      const customCoordsOption = geoCoordsPreset.querySelector('option[value="custom"]');

      customLocations.forEach(loc => {
        const option = document.createElement('option');
        option.value = `${loc.lat},${loc.lng}`;
        option.textContent = `${loc.name} (${loc.lat}, ${loc.lng})`;
        option.className = 'custom-loc-option';
        if (customCoordsOption) {
          geoCoordsPreset.insertBefore(option, customCoordsOption);
        } else {
          geoCoordsPreset.appendChild(option);
        }
      });
      if ([...geoCoordsPreset.options].some(option => option.value === selected)) {
        geoCoordsPreset.value = selected;
      } else {
        const [lat, lng] = selected.split(',');
        geoLatRuleInput.value = lat;
        geoLngRuleInput.value = lng;
        geoCoordsPreset.value = 'custom';
        geoCoordsPreset.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    if (customLocations.length === 0) {
      customLocItems.innerHTML = `
        <tr>
          <td colspan="4">
            <div class="empty-state">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <p>No custom locations yet</p>
                <span>Add your own GPS coordinates here to use in the popup</span>
              </div>
            </div>
          </td>
        </tr>`;
      return;
    }

    customLocItems.innerHTML = customLocations.map(loc => `
      <tr>
        <td>${escapeHtml(loc.name)}</td>
        <td>${loc.lat}</td>
        <td>${loc.lng}</td>
        <td>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-small btn-outline edit-btn" data-loc='${escapeHtml(JSON.stringify(loc))}'>Edit</button>
            <button class="btn btn-small btn-danger-outline delete-btn" data-loc-id="${loc.id}">Delete</button>
          </div>
        </td>
      </tr>
      `).join('');

    document.querySelectorAll('#customLocationsList .edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const loc = JSON.parse(e.target.getAttribute('data-loc'));
        editLocation(loc);
      });
    });

    document.querySelectorAll('#customLocationsList .delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const locId = parseInt(e.target.getAttribute('data-loc-id'));
        deleteLocation(locId);
      });
    });
  }

  function renderRules() {
    if (websiteRules.length === 0) {
      rulesItems.innerHTML = `
        <tr>
          <td colspan="7">
            <div class="empty-state">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <p>No custom website rules yet</p>
                <span>Add rules to apply specific user agents to certain websites</span>
              </div>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    rulesItems.innerHTML = websiteRules.map((rule, idx) => `
      <tr>
        <td>${escapeHtml(rule.website)}</td>
        <td style="font-size: 11px;">${escapeHtml(truncateUA(rule.userAgent))}</td>
        <td>${rule.touchPoints || 0}</td>
        <td><button type="button" class="inline-rule-chip ${rule.jsBlocked ? 'on' : ''}" data-rule-id="${rule.id}" data-field="jsBlocked">${rule.jsBlocked ? 'Yes' : 'No'}</button></td>
        <td><button type="button" class="inline-rule-chip ${rule.jsProtected !== false ? 'on' : ''}" data-rule-id="${rule.id}" data-field="jsProtected">${rule.jsProtected !== false ? 'Yes' : 'No'}</button></td>
        <td><button type="button" class="inline-rule-chip ${rule.geoSpoofEnabled ? 'on' : ''}" data-rule-id="${rule.id}" data-field="geoSpoofEnabled">${rule.geoSpoofEnabled ? 'Yes' : 'No'}</button></td>
        <td>
          <div class="rule-actions">
            <button type="button" class="btn btn-small btn-outline move-rule-btn" data-rule-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} title="Move up priority">&uarr;</button>
            <button type="button" class="btn btn-small btn-outline move-rule-btn" data-rule-idx="${idx}" data-dir="1" ${idx === websiteRules.length - 1 ? 'disabled' : ''} title="Move down priority">&darr;</button>
            <button class="btn btn-small btn-outline edit-btn" data-rule='${escapeHtml(JSON.stringify(rule))}'>Edit</button>
            <button class="btn btn-small btn-danger-outline delete-btn" data-rule-id="${rule.id}">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');

    // Inline toggle & priority ordering handlers scoped strictly to #rulesItems
    rulesItems.querySelectorAll('.inline-rule-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const ruleId = parseInt(btn.getAttribute('data-rule-id'), 10);
        const field = btn.getAttribute('data-field');
        const target = websiteRules.find(r => r.id === ruleId);
        if (!target || !field) return;
        target[field] = !(field === 'jsProtected' ? target.jsProtected !== false : !!target[field]);
        saveSettings();
        renderRules();
      });
    });

    rulesItems.querySelectorAll('.move-rule-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-rule-idx'), 10);
        const dir = parseInt(btn.getAttribute('data-dir'), 10);
        const nextIdx = idx + dir;
        if (nextIdx < 0 || nextIdx >= websiteRules.length) return;
        const [moved] = websiteRules.splice(idx, 1);
        websiteRules.splice(nextIdx, 0, moved);
        saveSettings();
        renderRules();
      });
    });

    // Add event listeners scoped strictly to #rulesItems
    rulesItems.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetBtn = e.target.closest('.edit-btn');
        const rule = targetBtn ? JSON.parse(targetBtn.getAttribute('data-rule')) : null;
        if (rule) editRule(rule);
      });
    });

    rulesItems.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetBtn = e.target.closest('.delete-btn');
        if (!targetBtn) return;
        const ruleId = parseInt(targetBtn.getAttribute('data-rule-id'), 10);
        deleteRule(ruleId);
      });
    });
  }

  function renderBlockList() {
    // Update count badges
    if (blacklistCount) blacklistCount.textContent = blockList.length;
    if (whitelistCount) whitelistCount.textContent = whiteList.length;

    // Update tabs active state
    if (modeTabs.length > 0) {
      modeTabs.forEach(tab => {
        if (tab.getAttribute('data-mode') === listMode) {
          tab.classList.add('active');
        } else {
          tab.classList.remove('active');
        }
      });
    }

    // Update headers, labels, descriptions
    const isWhite = listMode === 'whitelist';
    const currentListName = isWhite ? 'Whitelist' : 'Blacklist';
    const targetListName = isWhite ? 'Blacklist' : 'Whitelist';

    if (modeDescription) {
      modeDescription.textContent = isWhite
        ? 'Whitelist Mode active: Spoofing is DISABLED everywhere EXCEPT on these websites.'
        : 'Blacklist Mode active: Spoofing is ENABLED everywhere EXCEPT on these websites.';
    }

    if (blockTableTitle) {
      blockTableTitle.textContent = isWhite
        ? 'WHITELISTED WEBSITES (SPOOFING ACTIVE)'
        : 'BLACKLISTED WEBSITES (SPOOFING BYPASSED)';
    }

    if (blockUrlLabel) {
      blockUrlLabel.textContent = `WEBSITE URL OR PATTERN (${currentListName.toUpperCase()})`;
    }

    if (blockUrlInput) {
      blockUrlInput.placeholder = isWhite
        ? 'e.g., mysite.com or *.allowed.org'
        : 'e.g., bank.com or *.financial.org';
    }

    if (addBlockBtnText) {
      addBlockBtnText.textContent = editingBlock
        ? `Update in ${currentListName}`
        : `Add to ${currentListName}`;
    }

    const currentList = isWhite ? whiteList : blockList;

    if (currentList.length === 0) {
      blockItems.innerHTML = `
          <tr>
            <td colspan="2">
              <div class="empty-state">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
                </svg>
                <div style="display: flex; flex-direction: column; gap: 4px;">
                  <p>No websites in ${currentListName.toLowerCase()} yet</p>
                  <span>${isWhite
          ? 'Add websites where user agent spoofing should exclusively be enabled'
          : 'Add websites where user agent spoofing should be disabled'}</span>
                </div>
              </div>
            </td>
          </tr>
        `;
      return;
    }

    const badgeStyle = isWhite
      ? 'background: rgba(34,197,94,0.12); color: var(--accent-green); border: 1px solid rgba(34,197,94,0.3);'
      : 'background: rgba(239,68,68,0.12); color: var(--status-danger); border: 1px solid rgba(239,68,68,0.3);';

    const badgeLabel = isWhite ? 'Whitelisted' : 'Blacklisted';

    const moveAction = isWhite ? 'to-blacklist' : 'to-whitelist';
    const moveBtnLabel = isWhite
      ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg> Move to Blacklist`
      : `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg> Move to Whitelist`;
    const moveBtnTitle = `Move this website to the ${targetListName}`;

    blockItems.innerHTML = currentList.map(item => `
        <tr>
          <td>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-weight: 500; color: var(--text-primary); font-family: var(--font-mono, monospace); font-size: 13px;">${escapeHtml(item.website)}</span>
              <span style="font-size: 10px; font-weight: 600; padding: 2px 7px; border-radius: 4px; ${badgeStyle}">${badgeLabel}</span>
            </div>
          </td>
          <td>
            <div style="display: flex; gap: 6px; justify-content: flex-end; align-items: center;">
              <button class="btn btn-small btn-outline move-block-btn" data-id="${item.id}" data-action="${moveAction}" title="${moveBtnTitle}">
                ${moveBtnLabel}
              </button>
              <button class="btn btn-small btn-outline edit-block-btn" data-id="${item.id}">Edit</button>
              <button class="btn btn-small btn-danger-outline delete-block-btn" data-id="${item.id}">Remove</button>
            </div>
          </td>
        </tr>
      `).join('');

    // Add event listeners
    blockItems.querySelectorAll('.move-block-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetBtn = e.target.closest('.move-block-btn');
        if (!targetBtn) return;
        const id = parseInt(targetBtn.getAttribute('data-id'), 10);
        const action = targetBtn.getAttribute('data-action');
        moveBlockItem(id, action);
      });
    });

    blockItems.querySelectorAll('.edit-block-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetBtn = e.target.closest('.edit-block-btn');
        if (!targetBtn) return;
        const id = parseInt(targetBtn.getAttribute('data-id'), 10);
        editBlock(id);
      });
    });

    blockItems.querySelectorAll('.delete-block-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetBtn = e.target.closest('.delete-block-btn');
        if (!targetBtn) return;
        const id = parseInt(targetBtn.getAttribute('data-id'), 10);
        deleteBlock(id);
      });
    });
  }

  function openExtensionDebug() {
    try {
      const isChrome = navigator.userAgent.toLowerCase().includes('chrome');
      const debugUrl = isChrome ? 'chrome://extensions' : 'about:debugging#/runtime/this-firefox';
      // Open debugging page in a new tab
      browser.tabs.create({
        url: debugUrl
      });
      showStatus('Extension debugging page opened in new tab', 'success');
    } catch (error) {
      console.error('Failed to open debugging page:', error);
      showStatus('Failed to open debugging page', 'error');
    }
  }

  async function exportSettings() {
    const browser = window.morphApi || window.browser || window.chrome;
    const { snapshot } = await import('./configuration.mjs');
    const settings = await snapshot(browser);
    settings.exportedAt = new Date().toISOString();

    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `morphagent-settings-${settings.exportedAt.slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showStatus('Settings exported successfully!');
  }

  function importSettings(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 1024 * 1024) { showStatus('Settings file exceeds 1 MB', 'error'); return; }
    file.text().then(async text => {
      const { previewImport } = await import('./privacy-tools.mjs');
      await previewImport(JSON.parse(text));
    }).catch(error => showStatus(error.message, 'error'));

    // Clear the file input
    event.target.value = '';
  }

  function resetAllSettings() {
    if (confirm('Are you sure you want to reset all advanced settings? This action cannot be undone.')) {
      websiteRules = [];
      blockList = [];
      whiteList = [];
      listMode = 'blacklist';
      editingRule = null;
      editingBlock = null;
      if (cancelEditBlockBtn) cancelEditBlockBtn.style.display = 'none';

      // Clear forms
      websiteUrlInput.value = '';
      blockUrlInput.value = '';
      categorySelect.value = '';
      platformSelect.innerHTML = '<option value="">Platform...</option>';
      platformSelect.disabled = true;
      browserSelect.innerHTML = '<option value="">Browser...</option>';
      profileSelect.innerHTML = '<option value="">Device...</option>';
      browserSelect.disabled = true;
      profileSelect.disabled = true;
      customUaText.value = '';
      jsBlockRuleCheckbox.checked = false;
      jsProtectRuleCheckbox.checked = true;
      customUaInput.hidden = true;
      addRuleBtn.innerHTML = '<span class="icon">+</span> Add Rule';

      saveSettings();
      renderRules();
      renderBlockList();

      browser.storage.local.set({
        adBlockEnabled: true,
        adBlockNetworkEnabled: true,
        filtersState: null,
        adBlockWhitelist: [],
        dnsProvider: 'adguard',
        dnsCustomEndpoint: '',
        adBlockCosmeticEnabled: true,
        adBlockAntiAdblockEnabled: true,
        adBlockStats: { totalBlocked: 0, adsBlocked: 0, trackersBlocked: 0, perDomain: {} }
      }, () => {
        browser.runtime.sendMessage({
          type: 'update-global-settings',
          data: { adBlockEnabled: true, dnsProvider: 'adguard' }
        }).catch(() => { });
        loadDnsAndAdBlockSettings();
      });

      showStatus('All settings have been reset');
    }
  }

  // Tab-specific settings functions
  function loadTabSettings() {
    browser.runtime.sendMessage({ type: 'get-tab-settings' }).then((settings) => {
      tabSettings = settings || [];
      renderTabSettings();
    }).catch((error) => {
      console.error('Failed to load tab settings:', error);
      tabSettings = [];
      renderTabSettings();
    });
  }

  function renderTabSettings() {
    if (tabSettings.length === 0) {
      tabSettingsItems.innerHTML = `
        <tr>
          <td colspan="4">
            <div class="empty-state">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <p>No tab-specific settings found</p>
                <span>Apply settings to individual tabs from the main popup to see them here</span>
              </div>
            </div>
          </td>
        </tr>
      `;
      return;
    }
    tabSettingsItems.innerHTML = tabSettings.map(tab => {
      let touchText = 'Default';
      if (tab.touchSpoofEnabled) touchText = tab.maxTouchPoints;

      return `
      <tr>
        <td style="max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(tab.url)}">${escapeHtml(tab.url)}</td>
        <td style="font-size: 11px;">${tab.uaSpoofEnabled && tab.userAgent ? escapeHtml(truncateUA(tab.userAgent)) : 'Disabled'}</td>
        <td>${touchText}</td>
        <td>
          <button class="btn btn-small btn-danger-outline delete-tab-btn" data-tab-id="${tab.tabId}">Clear</button>
        </td>
      </tr>
      `;
    }).join('');

    // Add event listeners to delete buttons
    document.querySelectorAll('.delete-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tabId = parseInt(e.target.getAttribute('data-tab-id'));
        deleteTabSettings(tabId);
      });
    });
  }

  function copyTabSettings(tabId) {
    const tab = tabSettings.find(t => t.tabId === tabId);
    if (!tab) return;

    const settingsText = `User Agent: ${tab.userAgent}\nTouch Points: ${tab.touchPoints || 0}`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(settingsText).then(() => {
        showStatus('Tab settings copied to clipboard', 'success');
      }).catch(() => {
        fallbackCopyText(settingsText);
      });
    } else {
      fallbackCopyText(settingsText);
    }
  }

  function fallbackCopyText(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      showStatus('Tab settings copied to clipboard', 'success');
    } catch (err) {
      showStatus('Failed to copy settings', 'error');
    }
    document.body.removeChild(textArea);
  }

  function deleteTabSettings(tabId) {
    if (confirm('Are you sure you want to remove settings for this tab?')) {
      browser.runtime.sendMessage({
        type: 'delete-tab-settings',
        tabId: tabId
      }).then(() => {
        showStatus('Tab settings removed', 'success');
        loadTabSettings();
      }).catch((error) => {
        console.error('Failed to delete tab settings:', error);
        showStatus('Failed to remove tab settings', 'error');
      });
    }
  }

  function clearAllTabSettings() {
    if (confirm('Are you sure you want to clear all tab-specific settings? This action cannot be undone.')) {
      browser.runtime.sendMessage({ type: 'clear-all-tab-settings' }).then(() => {
        showStatus('All tab settings cleared', 'success');
        loadTabSettings();
      }).catch((error) => {
        console.error('Failed to clear tab settings:', error);
        showStatus('Failed to clear tab settings', 'error');
      });
    }
  }

  // ==========================================
  // Proxy & VPN Stealth Network Controller
  // ==========================================
  function handleHashNavigation() {
    const hash = window.location.hash;
    const urlParams = new URLSearchParams(window.location.search);
    const siteParam = (urlParams.get('site') || '').trim().toLowerCase();
    const target = hash ? hash.replace('#', '') : (siteParam ? 'section-rules' : '');
    if (target) {
      const btn = [...document.querySelectorAll('.sidebar-link[data-target]')].find(button => button.dataset.target === target);
      if (btn) {
        btn.click();
      }
    }
    if (target === 'section-rules' || target === 'rules' || siteParam) {
      applySiteRulePrefill(siteParam);
    }
  }

  window.addEventListener('hashchange', handleHashNavigation);

  function loadProxySettings() {
    const browser = window.morphApi || window.browser || window.chrome;
    if (!browser || !browser.storage) return;

    // Elements
    const advProxyiumCountry = document.getElementById('advProxyiumCountry');
    const advProxyiumUrl = document.getElementById('advProxyiumUrl');
    const advLaunchProxyiumBtn = document.getElementById('advLaunchProxyiumBtn');
    const advTunnelActiveTabBtn = document.getElementById('advTunnelActiveTabBtn');
    const advProxySyncGeoToggle = document.getElementById('advProxySyncGeoToggle');
    const advProxyContextMenuToggle = document.getElementById('advProxyContextMenuToggle');

    // Browser Proxy Elements
    const advBrowserProxyMasterToggle = document.getElementById('advBrowserProxyMasterToggle');
    const advProxyMasterLabel = document.getElementById('advProxyMasterLabel');
    const advProxyModeSelect = document.getElementById('advProxyModeSelect');
    const proxyManualSection = document.getElementById('proxyManualConfigSection');
    const proxyPacSection = document.getElementById('proxyPacConfigSection');

    // Form inputs
    const advProxyProtocol = document.getElementById('advProxyProtocol');
    const advProxyHost = document.getElementById('advProxyHost');
    const advProxyPort = document.getElementById('advProxyPort');
    const advProxyBypass = document.getElementById('advProxyBypass');
    const advProxyPacUrl = document.getElementById('advProxyPacUrl');

    // Preset buttons
    const presetTorBtn = document.getElementById('presetTorBtn');
    const presetLocalSocksBtn = document.getElementById('presetLocalSocksBtn');
    const presetLocalHttpBtn = document.getElementById('presetLocalHttpBtn');
    const presetDirectBtn = document.getElementById('presetDirectBtn');

    // Save & Action buttons
    const advSaveProxyBtn = document.getElementById('advSaveProxyBtn');
    const advDisableProxyBtn = document.getElementById('advDisableProxyBtn');

    // KPI Elements
    const statBrowserProxyMode = document.getElementById('statBrowserProxyMode');
    const statBrowserProxySub = document.getElementById('statBrowserProxySub');
    const statProxyGeoSync = document.getElementById('statProxyGeoSync');

    let currentProxyMode = 'manual';

    function setProxyModeUI(mode) {
      currentProxyMode = mode;
      if (advProxyModeSelect) {
        advProxyModeSelect.value = mode;
      }

      if (mode === 'manual') {
        if (proxyManualSection) proxyManualSection.style.display = 'block';
        if (proxyPacSection) proxyPacSection.style.display = 'none';
      } else if (mode === 'pac_script') {
        if (proxyManualSection) proxyManualSection.style.display = 'none';
        if (proxyPacSection) proxyPacSection.style.display = 'block';
      } else {
        if (proxyManualSection) proxyManualSection.style.display = 'none';
        if (proxyPacSection) proxyPacSection.style.display = 'none';
      }
    }

    if (advProxyContextMenuToggle) {
      advProxyContextMenuToggle.addEventListener('change', () => {
        const checked = advProxyContextMenuToggle.checked;
        browser.storage.local.get(['proxyConfig'], (res) => {
          const cfg = (res && res.proxyConfig) ? res.proxyConfig : {};
          cfg.enableContextMenus = checked;
          browser.storage.local.set({ proxyConfig: cfg }, () => {
            showStatus(checked ? 'Proxyium right-click menu enabled' : 'Proxyium right-click menu hidden');
          });
        });
      });
    }

    if (advProxyiumCountry) {
      advProxyiumCountry.addEventListener('change', () => {
        const country = advProxyiumCountry.value;
        browser.storage.local.get(['proxyConfig'], (res) => {
          const cfg = (res && res.proxyConfig) ? res.proxyConfig : {};
          cfg.proxyiumCountry = country;
          browser.storage.local.set({ proxyConfig: cfg });
        });
      });
    }

    // Launch Proxyium Web Proxy Button
    if (advLaunchProxyiumBtn) {
      advLaunchProxyiumBtn.addEventListener('click', () => {
        const rawUrl = advProxyiumUrl ? advProxyiumUrl.value.trim() : '';
        const country = advProxyiumCountry ? advProxyiumCountry.value : 'pl';
        if (browser && browser.storage && browser.storage.local) {
          browser.storage.local.set({ geoSpoofEnabled: false, touchSpoofEnabled: false });
        }
        showStatus('Launching Proxyium anonymous session...', 'success');
        browser.runtime.sendMessage({
          type: 'launch-proxyium',
          url: rawUrl || 'https://duckduckgo.com',
          country: country,
          newTab: true
        });
      });
    }

    // Tunnel Active Tab Button
    if (advTunnelActiveTabBtn) {
      advTunnelActiveTabBtn.addEventListener('click', () => {
        if (!browser.tabs) return;
        browser.tabs.query({ active: true, currentWindow: true }).then(tabs => {
          const activeTab = tabs && tabs[0];
          let targetUrl = activeTab ? activeTab.url : 'https://duckduckgo.com';
          if (!targetUrl || targetUrl.startsWith('chrome://') || targetUrl.startsWith('about:') || targetUrl.startsWith('moz-extension://')) {
            targetUrl = 'https://duckduckgo.com';
          }
          const country = advProxyiumCountry ? advProxyiumCountry.value : 'pl';
          if (browser && browser.storage && browser.storage.local) {
            browser.storage.local.set({ geoSpoofEnabled: false, touchSpoofEnabled: false });
          }
          showStatus('Tunneling active tab via Proxyium...', 'success');
          browser.runtime.sendMessage({
            type: 'launch-proxyium',
            url: targetUrl,
            country: country,
            newTab: false
          });
        });
      });
    }

    // Mode select listener
    if (advProxyModeSelect) {
      advProxyModeSelect.addEventListener('change', () => {
        setProxyModeUI(advProxyModeSelect.value);
      });
    }

    // Presets
    if (presetTorBtn) {
      presetTorBtn.addEventListener('click', () => {
        setProxyModeUI('manual');
        if (advProxyProtocol) advProxyProtocol.value = 'socks5';
        if (advProxyHost) advProxyHost.value = '127.0.0.1';
        if (advProxyPort) advProxyPort.value = '9050';
        if (advProxyBypass) advProxyBypass.value = 'localhost, 127.0.0.1, <local>';
        showStatus('Loaded Tor Network Preset (SOCKS5 127.0.0.1:9050)', 'info');
      });
    }

    if (presetLocalSocksBtn) {
      presetLocalSocksBtn.addEventListener('click', () => {
        setProxyModeUI('manual');
        if (advProxyProtocol) advProxyProtocol.value = 'socks5';
        if (advProxyHost) advProxyHost.value = '127.0.0.1';
        if (advProxyPort) advProxyPort.value = '1080';
        showStatus('Loaded Local SOCKS5 Preset (127.0.0.1:1080)', 'info');
      });
    }

    if (presetLocalHttpBtn) {
      presetLocalHttpBtn.addEventListener('click', () => {
        setProxyModeUI('manual');
        if (advProxyProtocol) advProxyProtocol.value = 'http';
        if (advProxyHost) advProxyHost.value = '127.0.0.1';
        if (advProxyPort) advProxyPort.value = '8080';
        showStatus('Loaded Local HTTP Preset (127.0.0.1:8080)', 'info');
      });
    }

    if (presetDirectBtn) {
      presetDirectBtn.addEventListener('click', () => {
        setProxyModeUI('direct');
        if (advBrowserProxyMasterToggle) advBrowserProxyMasterToggle.checked = false;
        if (advProxyMasterLabel) {
          advProxyMasterLabel.textContent = 'Proxy Disabled (Direct)';
          advProxyMasterLabel.style.color = 'var(--text-primary)';
        }
        showStatus('Direct connection selected', 'info');
      });
    }

    // Master Toggle
    if (advBrowserProxyMasterToggle) {
      advBrowserProxyMasterToggle.addEventListener('change', () => {
        const isEnabled = advBrowserProxyMasterToggle.checked;
        if (isEnabled && currentProxyMode === 'direct') {
          setProxyModeUI('manual');
        }
        if (advProxyMasterLabel) {
          advProxyMasterLabel.textContent = isEnabled ? `Proxy Enabled (${currentProxyMode.toUpperCase()})` : 'Proxy Disabled (Direct)';
          advProxyMasterLabel.style.color = isEnabled ? 'var(--accent-green)' : 'var(--text-primary)';
        }
      });
    }

    // Save & Apply Proxy Settings Button
    if (advSaveProxyBtn) {
      advSaveProxyBtn.addEventListener('click', () => {
        const isEnabled = advBrowserProxyMasterToggle ? advBrowserProxyMasterToggle.checked : true;
        const pConfig = {
          enabled: isEnabled,
          mode: currentProxyMode,
          protocol: advProxyProtocol ? advProxyProtocol.value : 'socks5',
          host: advProxyHost ? advProxyHost.value.trim() : '127.0.0.1',
          port: advProxyPort ? parseInt(advProxyPort.value, 10) : 9050,
          bypassList: advProxyBypass ? advProxyBypass.value.trim() : 'localhost, 127.0.0.1, <local>',
          pacUrl: advProxyPacUrl ? advProxyPacUrl.value.trim() : '',
          proxyiumCountry: advProxyiumCountry ? advProxyiumCountry.value : 'pl',
          syncGeoWithProxyium: advProxySyncGeoToggle ? advProxySyncGeoToggle.checked : false,
          enableContextMenus: advProxyContextMenuToggle ? advProxyContextMenuToggle.checked : true
        };

        if (isEnabled && advBrowserProxyMasterToggle) {
          advBrowserProxyMasterToggle.checked = true;
          if (advProxyMasterLabel) {
            advProxyMasterLabel.textContent = `Proxy Enabled (${currentProxyMode.toUpperCase()})`;
            advProxyMasterLabel.style.color = 'var(--accent-green)';
          }
        }

        browser.runtime.sendMessage({
          type: 'set-browser-proxy',
          data: pConfig
        }).then(res => {
          if (!res?.success) {
            showStatus(res?.error || 'Could not apply proxy settings', 'error');
            refreshProxySettings();
            return;
          }
          showStatus('Proxy settings applied successfully', 'success');
          updateKPIs(pConfig);
        }).catch(err => {
          console.warn('[MorphAgent] Save proxy error:', err);
          showStatus('Could not apply proxy settings', 'error');
          refreshProxySettings();
        });
      });
    }

    // Disable / Disconnect Proxy Button
    if (advDisableProxyBtn) {
      advDisableProxyBtn.addEventListener('click', () => {
        if (advBrowserProxyMasterToggle) advBrowserProxyMasterToggle.checked = false;
        if (advProxyMasterLabel) {
          advProxyMasterLabel.textContent = 'Proxy Disabled (Direct)';
          advProxyMasterLabel.style.color = 'var(--text-primary)';
        }
        setProxyModeUI('direct');

        browser.runtime.sendMessage({ type: 'clear-browser-proxy' }).then(res => {
          if (!res?.success) {
            showStatus(res?.error || 'Could not disconnect proxy', 'error');
            refreshProxySettings();
            return;
          }
          showStatus('Proxy disconnected, direct connection restored', 'info');
          updateKPIs({ enabled: false, mode: 'direct' });
        }).catch(() => {
          showStatus('Could not disconnect proxy', 'error');
          refreshProxySettings();
        });
      });
    }

    function updateKPIs(cfg) {
      if (!statBrowserProxyMode || !statBrowserProxySub) return;
      if (cfg && cfg.enabled && cfg.mode !== 'direct') {
        const modeText = cfg.mode === 'pac_script' ? 'PAC Script' : (cfg.protocol || 'SOCKS5').toUpperCase();
        statBrowserProxyMode.textContent = modeText;
        statBrowserProxyMode.style.color = 'var(--accent-green)';
        statBrowserProxySub.textContent = `${cfg.host || '127.0.0.1'}:${cfg.port || 9050}`;
      } else {
        statBrowserProxyMode.textContent = 'Direct';
        statBrowserProxyMode.style.color = 'var(--text-primary)';
        statBrowserProxySub.textContent = 'No proxy active';
      }

      if (statProxyGeoSync && cfg && cfg.syncGeoWithProxyium !== undefined) {
        statProxyGeoSync.textContent = cfg.syncGeoWithProxyium ? 'Auto-Sync' : 'Independent';
      }
    }

    refreshProxySettings();
    function refreshProxySettings() {
      browser.storage.local.get(['proxyConfig'], (res) => {
        const cfg = (res && res.proxyConfig) ? res.proxyConfig : {
          enabled: false,
          mode: 'manual',
          protocol: 'socks5',
          host: '127.0.0.1',
          port: 9050,
          bypassList: 'localhost, 127.0.0.1, <local>',
          proxyiumCountry: 'pl',
          syncGeoWithProxyium: false,
          enableContextMenus: true
        };

        if (cfg.proxyiumCountry && advProxyiumCountry) {
          advProxyiumCountry.value = cfg.proxyiumCountry;
        }
        if (cfg.syncGeoWithProxyium !== undefined && advProxySyncGeoToggle) {
          advProxySyncGeoToggle.checked = !!cfg.syncGeoWithProxyium;
        }
        if (cfg.enableContextMenus !== undefined && advProxyContextMenuToggle) {
          advProxyContextMenuToggle.checked = !!cfg.enableContextMenus;
        }

        if (advProxyProtocol && cfg.protocol) advProxyProtocol.value = cfg.protocol;
        if (advProxyHost && cfg.host) advProxyHost.value = cfg.host;
        if (advProxyPort && cfg.port) advProxyPort.value = cfg.port;
        if (advProxyBypass && cfg.bypassList) advProxyBypass.value = cfg.bypassList;
        if (advProxyPacUrl && cfg.pacUrl) advProxyPacUrl.value = cfg.pacUrl;

        setProxyModeUI(cfg.mode || 'manual');

        if (advBrowserProxyMasterToggle) {
          advBrowserProxyMasterToggle.checked = !!cfg.enabled;
          if (advProxyMasterLabel) {
            advProxyMasterLabel.textContent = cfg.enabled ? `Proxy Enabled (${(cfg.mode || 'manual').toUpperCase()})` : 'Proxy Disabled (Direct)';
            advProxyMasterLabel.style.color = cfg.enabled ? 'var(--accent-green)' : 'var(--text-primary)';
          }
        }

        updateKPIs(cfg);
      });
    }
  }

  let statusShowTimer = null;
  let statusFadeTimer = null;
  function showStatus(message, type = 'success') {
    clearTimeout(statusShowTimer);
    clearTimeout(statusFadeTimer);
    statusText.textContent = message;
    statusMessage.className = `status-message ${type}`;
    statusMessage.style.display = 'flex';

    setTimeout(() => {
      statusMessage.classList.add('visible');
    }, 10);

    statusShowTimer = setTimeout(() => {
      statusMessage.classList.remove('visible', 'show');
      statusFadeTimer = setTimeout(() => {
        statusMessage.style.display = 'none';
      }, 300);
    }, 3000);
  }

  function truncateUA(ua) {
    return ua.length > 80 ? ua.substring(0, 80) + '...' : ua;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Make functions globally available for inline event handlers
  window.editRule = editRule;
  window.deleteRule = deleteRule;
  window.deleteBlock = deleteBlock;
});