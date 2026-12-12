// Detect true mobile environment (e.g. Firefox Android where popups open in tabs)
const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
if (isMobileDevice) {
  document.documentElement.classList.add('mobile');
}

// Immediately apply cached theme to avoid any visual flash
try {
  const initialTheme = localStorage.getItem('morph_theme') || 'dark';
  document.documentElement.classList.remove('dark-mode', 'light-mode');
  if (document.body) document.body.classList.remove('dark-mode', 'light-mode');
  document.documentElement.classList.add(initialTheme === 'light' ? 'light-mode' : 'dark-mode');
  if (document.body) {
    document.body.classList.add(initialTheme === 'light' ? 'light-mode' : 'dark-mode');
  }
} catch (e) { }

function startPopup() {
  // Cross-browser API adapter
  const browser = window.morphApi || window.browser || window.chrome;

  // DOM Elements
  const themeToggle = document.getElementById('theme-toggle');
  const deviceCards = document.querySelectorAll('.device-card');
  const browserSelect = document.getElementById('browser-select');
  const platformSelect = document.getElementById('platform-select');
  const profileSelect = document.getElementById('profile-select');
  const customUAInput = document.getElementById('custom-ua');
  const touchToggle = document.getElementById('touch-toggle');
  const touchControls = document.getElementById('touch-controls');
  const touchPointsInput = document.getElementById('touch-points');
  const statusMessage = document.getElementById('status');
  const form = document.getElementById('ua-form');
  const resetBtn = document.getElementById('reset-btn');
  const settingsBtn = document.getElementById('settings-btn');
  const jsBlockToggle = document.getElementById('js-block-toggle');
  const jsProtectToggle = document.getElementById('js-protect-toggle');
  const webAuthnSpoofToggle = document.getElementById('webauthn-spoof-toggle');
  const webAuthnControls = document.getElementById('webauthn-controls');
  const webAuthnModeSelect = document.getElementById('webauthn-mode-select');
  const safetyNetSpoofToggle = document.getElementById('safetynet-spoof-toggle');
  const uaSpoofToggle = document.getElementById('ua-spoof-toggle');
  const hwChipCpu = document.getElementById('hw-chip-cpu');
  const hwChipRam = document.getElementById('hw-chip-ram');
  const hwChipGpu = document.getElementById('hw-chip-gpu');
  const hwChipGuard = document.getElementById('hw-chip-guard');
  const geoToggle = document.getElementById('geo-toggle');
  const geoControls = document.getElementById('geo-controls');
  const geoPreset = document.getElementById('geo-preset');
  const customGeoInputs = document.getElementById('custom-geo-inputs');

  // Compact Quick-Jump Nav inside popup header (with live scroll-spy)
  const quickNav = document.getElementById('popup-quick-nav');
  const mainContentEl = document.querySelector('.main-content');
  if (quickNav) {
    const navButtons = Array.from(quickNav.querySelectorAll('.quick-nav-pill'));
    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.jump);
        navButtons.forEach(b => b.classList.toggle('active', b === btn));
        if (target) {
          const parentSec = target.closest('.form-section');
          if (parentSec && parentSec.classList.contains('is-collapsed')) {
            parentSec.classList.remove('is-collapsed');
            const cBtn = parentSec.querySelector('.section-collapse-btn');
            if (cBtn) cBtn.setAttribute('aria-expanded', 'true');
          }
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    if (mainContentEl) {
      const trackedIds = navButtons.map(b => b.dataset.jump);
      let scrollSpyRaf = 0;
      const syncNavOnScroll = () => {
        scrollSpyRaf = 0;
        const containerTop = mainContentEl.getBoundingClientRect().top;
        let currentId = trackedIds[0];
        for (const id of trackedIds) {
          const sec = document.getElementById(id);
          if (sec && (sec.getBoundingClientRect().top - containerTop) <= 84) {
            currentId = id;
          }
        }
        if (mainContentEl.scrollTop + mainContentEl.clientHeight >= mainContentEl.scrollHeight - 12) {
          currentId = trackedIds[trackedIds.length - 1];
        }
        navButtons.forEach(b => b.classList.toggle('active', b.dataset.jump === currentId));
      };
      mainContentEl.addEventListener('scroll', () => {
        if (!scrollSpyRaf) scrollSpyRaf = requestAnimationFrame(syncNavOnScroll);
      }, { passive: true });
    }
  }
  const geoLat = document.getElementById('geo-lat');
  const geoLng = document.getElementById('geo-lng');
  const rtcProtectToggle = document.getElementById('rtc-protect-toggle');
  const ghostModeToggle = document.getElementById('ghost-mode-toggle');
  const ghostControls = document.getElementById('ghost-controls');
  const ghostInterval = document.getElementById('ghost-interval');

  // AdBlock & Secure DNS Elements
  const adblockToggle = document.getElementById('adblock-toggle');
  const dnsProviderSelect = document.getElementById('dns-provider-select');
  const dnsCustomInputWrap = document.getElementById('dns-custom-input-wrap');
  const dnsCustomEndpoint = document.getElementById('dns-custom-endpoint');
  const dnsCurrentLabel = document.getElementById('dns-current-label');

  // Proxy & Proxyium Elements
  const proxyiumNodeSelect = document.getElementById('proxyium-node-select');
  const proxyiumStatusDesc = document.getElementById('proxyium-status-desc');
  const btnProxyiumCurrentTab = document.getElementById('btn-proxyium-current-tab');
  const browserProxyToggle = document.getElementById('browser-proxy-toggle');
  const popupProxySublabel = document.getElementById('popup-proxy-sublabel');

  // New buttons
  const btnCurrentTab = document.getElementById('btn-current-tab');
  const btnAllTabs = document.getElementById('btn-all-tabs');
  const copyUaBtn = document.getElementById('copy-ua-btn');
  const saveIndicator = document.getElementById('save-indicator');
  const saveIndicatorText = document.getElementById('save-indicator-text');
  let currentScope = 'current';

  // Theme Management (Initialized immediately at popup startup)
  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.remove('dark-mode', 'light-mode');
    document.body.classList.remove('dark-mode', 'light-mode');
    document.documentElement.classList.add(isDark ? 'dark-mode' : 'light-mode');
    document.body.classList.add(isDark ? 'dark-mode' : 'light-mode');

    const lightIcon = themeToggle ? themeToggle.querySelector('.light-icon') : null;
    const darkIcon = themeToggle ? themeToggle.querySelector('.dark-icon') : null;

    if (isDark) {
      if (lightIcon) lightIcon.style.display = 'none';
      if (darkIcon) darkIcon.style.display = 'block';
    } else {
      if (lightIcon) lightIcon.style.display = 'block';
      if (darkIcon) darkIcon.style.display = 'none';
    }
  }

  function initTheme() {
    let currentSaved = 'dark';
    try {
      currentSaved = localStorage.getItem('morph_theme') || 'dark';
    } catch (e) { }
    applyTheme(currentSaved);

    if (browser && browser.storage && browser.storage.local) {
      try {
        browser.storage.local.get(['theme'], (data) => {
          const theme = (data && data.theme) ? data.theme : currentSaved;
          applyTheme(theme);
          try { localStorage.setItem('morph_theme', theme); } catch (e) { }
        });
      } catch (err) { }
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isDark = document.body.classList.contains('dark-mode') || document.documentElement.classList.contains('dark-mode');
      const newTheme = isDark ? 'light' : 'dark';
      applyTheme(newTheme);
      try {
        localStorage.setItem('morph_theme', newTheme);
      } catch (err) { }

      if (browser && browser.storage && browser.storage.local) {
        try {
          browser.storage.local.set({ theme: newTheme }, () => {
            if (browser.runtime && browser.runtime.sendMessage) {
              try {
                browser.runtime.sendMessage({
                  type: 'set-settings',
                  data: { theme: newTheme }
                }, () => { });
              } catch (err) { }
            }
          });
        } catch (e) { }
      }
    });
  }

  // Immediately initialize theme
  initTheme();

  function updateUASpoofUIState() {
    const enabled = uaSpoofToggle ? uaSpoofToggle.checked : true;
    if (customUAInput) {
      customUAInput.disabled = !enabled;
      customUAInput.style.opacity = enabled ? '1' : '0.5';
    }
    if (platformSelect) {
      platformSelect.disabled = !enabled;
      platformSelect.style.opacity = enabled ? '1' : '0.5';
    }
    if (browserSelect) {
      browserSelect.disabled = !enabled;
      browserSelect.style.opacity = enabled ? '1' : '0.5';
    }
    if (profileSelect) {
      profileSelect.disabled = !enabled;
      profileSelect.style.opacity = enabled ? '1' : '0.5';
    }
    deviceCards.forEach(card => {
      card.disabled = !enabled;
      card.style.opacity = enabled ? '1' : '0.5';
      const cardCat = card.dataset ? card.dataset.category : card.getAttribute('data-category');
      if (!enabled) {
        card.classList.remove('active');
      } else if (currentCategory && cardCat === currentCategory) {
        card.classList.add('active');
      }
    });

    // Auto-select standard profile if enabling and nothing is populated yet
    if (enabled && (!customUAInput.value || !customUAInput.value.trim())) {
      const cat = currentCategory || 'desktop';
      if (!currentCategory) selectCategory('desktop');
      if (profilesData && profilesData[cat] && profilesData[cat].platforms) {
        const plat = currentPlatform || Object.keys(profilesData[cat].platforms)[0];
        if (plat) {
          currentPlatform = plat;
          if (platformSelect) platformSelect.value = plat;
          updateBrowserOptions();
          populateProfiles(cat, plat, null);
          selectProfile(cat, plat, 0, null);
        }
      }
    }
  }

  if (uaSpoofToggle) {
    uaSpoofToggle.addEventListener('change', updateUASpoofUIState);
  }

  // Scope Selection Handlers
  if (btnCurrentTab && btnAllTabs) {
    btnCurrentTab.addEventListener('click', () => {
      currentScope = 'current';
      btnCurrentTab.classList.add('btn-solid');
      btnCurrentTab.classList.remove('btn-ghost');
      btnAllTabs.classList.add('btn-ghost');
      btnAllTabs.classList.remove('btn-solid');
      if (isInitialized) saveSettings();
    });

    btnAllTabs.addEventListener('click', () => {
      currentScope = 'all';
      btnAllTabs.classList.add('btn-solid');
      btnAllTabs.classList.remove('btn-ghost');
      btnCurrentTab.classList.add('btn-ghost');
      btnCurrentTab.classList.remove('btn-solid');
      if (isInitialized) saveSettings();
    });
  }

  // Copy UA Handler
  if (copyUaBtn && customUAInput) {
    copyUaBtn.addEventListener('click', () => {
      customUAInput.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(customUAInput.value).catch(() => document.execCommand('copy'));
      } else {
        document.execCommand('copy');
      }
      showStatus('User Agent copied to clipboard');

      const originalHTML = copyUaBtn.innerHTML;
      copyUaBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      copyUaBtn.style.borderColor = 'var(--accent-green)';
      setTimeout(() => {
        copyUaBtn.innerHTML = originalHTML;
        copyUaBtn.style.borderColor = '';
      }, 1500);
    });
  }

  // Location Controls Event Listeners
  if (geoToggle && geoControls) {
    geoToggle.addEventListener('change', () => {
      geoControls.classList.toggle('visible', geoToggle.checked);
      geoControls.style.display = geoToggle.checked ? 'block' : 'none';
    });
  }

  let localHardwarePrefs = {
    cores: null,
    memory: null,
    webglPreset: '',
    screenPreset: '',
    arch: 'auto'
  };

  function shortGpuLabel(webgl) {
    const renderer = (webgl && webgl.renderer) ? String(webgl.renderer) : 'Intel UHD 630';
    return renderer
      .replace(/^ANGLE\s*\([^,]+,\s*/i, '')
      .replace(/\s*Direct3D.*$/i, '')
      .replace(/\s*\)\s*$/, '')
      .replace(/NVIDIA\s+GeForce\s+/i, '')
      .replace(/AMD\s+Radeon\s+/i, '')
      .replace(/\(R\)|\(TM\)|Graphics\s*/gi, '')
      .trim()
      .slice(0, 20) || 'Default GPU';
  }

  function updateHardwareStrip(settings = {}) {
    const identity = globalThis.MorphIdentity;
    const ua = (customUAInput && customUAInput.value.trim()) || settings.selectedUA || navigator.userAgent;
    const cat = currentCategory || settings.activeCategory || 'desktop';
    let bundle = settings.identityBundle;
    if (!bundle && identity && ua) {
      bundle = identity.buildBundle(ua, cat, {
        cores: localHardwarePrefs.cores && localHardwarePrefs.cores !== 'auto' ? Number(localHardwarePrefs.cores) : null,
        memory: localHardwarePrefs.memory && localHardwarePrefs.memory !== 'auto' ? Number(localHardwarePrefs.memory) : null,
        webgl: localHardwarePrefs.webglPreset && identity.WEBGL_PRESETS ? identity.WEBGL_PRESETS[localHardwarePrefs.webglPreset] : null,
        screen: localHardwarePrefs.screenPreset && identity.SCREEN_PRESETS ? identity.SCREEN_PRESETS[localHardwarePrefs.screenPreset] : null,
        arch: localHardwarePrefs.arch && localHardwarePrefs.arch !== 'auto' ? localHardwarePrefs.arch : ''
      });
    }
    const cores = (localHardwarePrefs.cores && localHardwarePrefs.cores !== 'auto') ? localHardwarePrefs.cores : (bundle && bundle.cores) || 8;
    const ram = (localHardwarePrefs.memory && localHardwarePrefs.memory !== 'auto') ? localHardwarePrefs.memory : (bundle && bundle.memory) || 16;
    const webgl = (localHardwarePrefs.webglPreset && identity && identity.WEBGL_PRESETS && identity.WEBGL_PRESETS[localHardwarePrefs.webglPreset]) || (bundle && bundle.webgl);
    if (hwChipCpu) hwChipCpu.textContent = `CPU ${cores}c`;
    if (hwChipRam) hwChipRam.textContent = `${ram} GB`;
    if (hwChipGpu) {
      const label = shortGpuLabel(webgl);
      hwChipGpu.textContent = label;
      hwChipGpu.title = (webgl && webgl.renderer) || label;
    }
    if (hwChipGuard) {
      const stealthOn = (jsProtectToggle ? jsProtectToggle.checked : true) && ((safetyNetSpoofToggle ? safetyNetSpoofToggle.checked : true) || (webAuthnSpoofToggle ? webAuthnSpoofToggle.checked : true));
      hwChipGuard.textContent = stealthOn ? 'Integrity On' : 'Stealth Limited';
      hwChipGuard.classList.toggle('off', !stealthOn);
    }
  }

  async function saveBrowserWideControls(event) {
    event.stopPropagation();
    if (ghostControls) ghostControls.style.display = ghostModeToggle.checked ? 'block' : 'none';
    if (webAuthnControls && webAuthnSpoofToggle) webAuthnControls.style.display = webAuthnSpoofToggle.checked ? 'block' : 'none';
    updateHardwareStrip();
    if (!isInitialized) return;
    const interval = Number(ghostInterval.value);
    if (!Number.isInteger(interval) || interval < 1 || interval > 1440) { showStatus('Rotation interval 1–1440m', 'error'); return; }
    try {
      const response = await browser.runtime.sendMessage({ type: 'set-settings', data: {
        webrtcPreventLeakEnabled: rtcProtectToggle.checked,
        ghostModeEnabled: ghostModeToggle.checked,
        ghostInterval: interval,
        webAuthnSpoofEnabled: webAuthnSpoofToggle ? webAuthnSpoofToggle.checked : true,
        webAuthnMode: webAuthnModeSelect ? webAuthnModeSelect.value : 'harmonized',
        safetyNetSpoofEnabled: safetyNetSpoofToggle ? safetyNetSpoofToggle.checked : true
      } });
      showStatus(response?.success ? 'Saved for all sites' : 'Save failed', response?.success ? 'success' : 'error');
    } catch { showStatus('Save failed', 'error'); }
  }
  for (const control of [rtcProtectToggle, ghostModeToggle, ghostInterval, webAuthnSpoofToggle, webAuthnModeSelect, safetyNetSpoofToggle]) {
    control?.addEventListener('change', saveBrowserWideControls);
  }

  if (geoPreset && customGeoInputs && geoLat && geoLng) {
    geoPreset.addEventListener('change', () => {
      const val = geoPreset.value;
      if (val === 'custom') {
        customGeoInputs.classList.add('visible');
        customGeoInputs.style.display = 'flex';
      } else {
        customGeoInputs.classList.remove('visible');
        customGeoInputs.style.display = 'none';
        const parts = val.split(',').map(Number);
        if (parts.length === 2) {
          geoLat.value = parts[0];
          geoLng.value = parts[1];
        }
      }
    });
  }

  // Site exceptions affect both network and cosmetic filtering.
  const siteShieldButton = document.getElementById('site-shield-toggle');
  const shieldRuleStatus = document.getElementById('shield-rule-status');
  const siteMatrixStrip = document.getElementById('site-matrix-strip');
  const popupRuleGlobalEl = document.getElementById('popup-rule-global');
  let shieldHostname = '';
  let popupLogFilter = 'all';

  function syncSiteMatrixUI(siteBlockerMatrix = {}) {
    if (!siteMatrixStrip) return;
    const matrix = (shieldHostname && siteBlockerMatrix && siteBlockerMatrix[shieldHostname]) || {};
    siteMatrixStrip.querySelectorAll('.matrix-chip').forEach(btn => {
      const key = btn.dataset.matrixKey;
      btn.disabled = !shieldHostname;
      btn.classList.toggle('active', !!(key && matrix[key]));
    });
  }

  async function refreshSiteShield() {
    try {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      const url = new URL(tab?.url || '');
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Open a website to manage its protection');
      shieldHostname = url.hostname;
      const { adBlockWhitelist = [], siteBlockerMatrix = {} } = await browser.storage.local.get(['adBlockWhitelist', 'siteBlockerMatrix']);
      const excluded = adBlockWhitelist.some(domain => shieldHostname === domain || shieldHostname.endsWith('.' + domain));
      siteShieldButton.textContent = excluded ? 'Resume on site' : 'Pause on site';
      const siteName = document.getElementById('shield-site-name');
      siteName.textContent = shieldHostname;
      siteName.title = shieldHostname;
      siteShieldButton.setAttribute('aria-label', `${excluded ? 'Resume' : 'Pause'} ad blocking for ${shieldHostname}`);
      siteShieldButton.disabled = false;
      siteShieldButton.dataset.excluded = String(excluded);
      syncSiteMatrixUI(siteBlockerMatrix);
    } catch {
      shieldHostname = '';
      siteShieldButton.textContent = 'Unavailable';
      document.getElementById('shield-site-name').textContent = 'Open a website to use site controls';
      siteShieldButton.disabled = true;
      syncSiteMatrixUI({});
    }
    try {
      const response = await browser.runtime.sendMessage({ type: 'get-dnr-rules' });
      shieldRuleStatus.textContent = response?.success ? `${response.count} network rules active` : 'Network rules unavailable';
    } catch { shieldRuleStatus.textContent = 'Network rules unavailable'; }
    try { await renderBlockLog(); } catch { /* Block history is optional. */ }
  }
  if (siteShieldButton) {
    siteShieldButton.addEventListener('click', async () => {
      siteShieldButton.disabled = true;
      try {
        const { adBlockWhitelist = [] } = await browser.storage.local.get('adBlockWhitelist');
        const resume = siteShieldButton.dataset.excluded === 'true';
        const next = resume ? adBlockWhitelist.filter(domain => shieldHostname !== domain && !shieldHostname.endsWith('.' + domain)) : [...new Set([...adBlockWhitelist, shieldHostname])];
        await browser.storage.local.set({ adBlockWhitelist: next });
        await browser.runtime.sendMessage({ type: 'reload-dnr-rules' });
        await refreshSiteShield();
      } catch { shieldRuleStatus.textContent = 'Could not change site protection. Try again.'; siteShieldButton.disabled = false; }
    });
    refreshSiteShield();
  }

  let forkedProfiles = [];

  const rotateIdentityButton = document.getElementById('rotate-identity-btn');
  if (rotateIdentityButton) {
    rotateIdentityButton.addEventListener('click', async () => {
      if (!browser.runtime) return;
      rotateIdentityButton.disabled = true;
      try {
        await browser.runtime.sendMessage({ type: 'rotate-identity' });
        localHardwarePrefs = { cores: null, memory: null, webglPreset: '', screenPreset: '', arch: 'auto' };
        loadGlobalSettings();
        showStatus('Identity rotated');
      } catch {
        showStatus('Rotation failed', 'error');
      } finally {
        rotateIdentityButton.disabled = false;
      }
    });
  }

  async function renderBlockLog() {
    const ads = document.getElementById('count-ads');
    const trackers = document.getElementById('count-trackers');
    const elements = document.getElementById('count-elements');
    const log = document.getElementById('block-log');
    if (!ads || !log || !browser.runtime) return;
    let tabId = null;
    try {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      tabId = tab && tab.id;
    } catch { /* The popup can open without a normal tab. */ }
    let payload = { stats: {}, recent: [] };
    let reqSummary = { byDomain: [], itemFirewallRules: [], siteBlockerMatrix: {} };
    try {
      const [logRes, reqRes] = await Promise.all([
        browser.runtime.sendMessage({ type: 'get-block-log', tabId }),
        browser.runtime.sendMessage({ type: 'get-tab-requests', tabId, host: shieldHostname })
      ]);
      if (logRes) payload = logRes;
      if (reqRes) reqSummary = reqRes;
    } catch { /* Stats stay at zero. */ }

    if ((!reqSummary.byDomain || !reqSummary.byDomain.length) && tabId) {
      try {
        const domRes = await browser.tabs.sendMessage(tabId, { type: 'inspect-dom-items' });
        if (domRes && Array.isArray(domRes.items) && domRes.items.length) {
          const domMap = new Map();
          for (const it of domRes.items) {
            if (!it.host) continue;
            let e = domMap.get(it.host);
            if (!e) {
              const tp = !!(shieldHostname && it.host !== shieldHostname && !it.host.endsWith('.' + shieldHostname));
              e = { host: it.host, thirdParty: tp, totalCount: 0, blockedCount: 0, allowedCount: 0, types: new Set(), ruleSources: new Set() };
              domMap.set(it.host, e);
            }
            e.totalCount++;
            e.allowedCount++;
            e.types.add(it.type);
          }
          reqSummary.byDomain = [...domMap.values()].map(d => ({ ...d, types: [...d.types], ruleSources: [] }));
        }
      } catch {}
    }

    const stats = payload.stats || {};
    const byCategory = stats.byCategory || {};
    ads.textContent = `Ads ${stats.adsBlocked || 0}`;
    trackers.textContent = `Trackers ${stats.trackersBlocked || 0}`;
    elements.textContent = `Elements ${byCategory.cosmetic || 0}`;
    log.replaceChildren();

    const applyScopeHost = () => (popupRuleGlobalEl && popupRuleGlobalEl.checked) ? '*' : (shieldHostname || '*');

    try {
      const stored = await browser.storage.local.get(['customCosmeticRules', 'customBlockedDomains', 'itemFirewallRules']);
      const fwRules = Array.isArray(stored.itemFirewallRules) ? stored.itemFirewallRules : (reqSummary.itemFirewallRules || []);

      fwRules
        .filter(r => r && (r.scopeHost === '*' || !shieldHostname || r.scopeHost === shieldHostname))
        .slice(0, 6)
        .forEach(rule => {
          const row = document.createElement('div');
          row.className = 'block-log-row';
          const label = document.createElement('span');
          const strong = document.createElement('strong');
          strong.className = rule.action === 'block' ? 'item-badge-blocked' : 'item-badge-allowed';
          strong.textContent = String(rule.action || '').toUpperCase() + ' ';
          const metaText = `${rule.target}${rule.resourceType && rule.resourceType !== '*' ? ' · ' + rule.resourceType : ''}${rule.scopeHost === '*' ? ' (Global)' : ''}`;
          label.append(strong, document.createTextNode(metaText));
          const resetBtn = document.createElement('button');
          resetBtn.type = 'button';
          resetBtn.textContent = 'Reset';
          resetBtn.addEventListener('click', async () => {
            await browser.runtime.sendMessage({ type: 'remove-item-firewall-rule', data: { id: rule.id } });
            await refreshSiteShield();
          });
          row.append(label, resetBtn);
          log.appendChild(row);
        });

      (stored.customBlockedDomains || []).slice(0, 4).forEach(domain => {
        const row = document.createElement('div');
        row.className = 'block-log-row';
        const label = document.createElement('span');
        label.textContent = `${domain} · blocked domain`;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = 'Remove';
        remove.addEventListener('click', async () => {
          const latest = await browser.storage.local.get('customBlockedDomains');
          const next = (latest.customBlockedDomains || []).filter(item => item !== domain);
          await browser.storage.local.set({ customBlockedDomains: next });
          await browser.runtime.sendMessage({ type: 'reload-dnr-rules' });
          await refreshSiteShield();
        });
        row.append(label, remove);
        log.appendChild(row);
      });

      (stored.customCosmeticRules || []).filter(rule => !shieldHostname || rule.domain === shieldHostname).slice(0, 4).forEach(rule => {
        const row = document.createElement('div');
        row.className = 'block-log-row';
        const label = document.createElement('span');
        label.textContent = `${rule.domain} · ${rule.selector}`;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = 'Remove';
        remove.addEventListener('click', async () => {
          await browser.runtime.sendMessage({ type: 'remove-cosmetic-rule', data: { id: rule.id } });
          await renderBlockLog();
        });
        row.append(label, remove);
        log.appendChild(row);
      });
    } catch { /* Saved element rules are optional. */ }

    const domains = (reqSummary.byDomain || []).filter(entry => {
      if (popupLogFilter === 'blocked') return entry.blockedCount > 0;
      if (popupLogFilter === '3p') return entry.thirdParty;
      return true;
    }).slice(0, 14);

    if (domains.length) {
      domains.forEach(entry => {
        const row = document.createElement('div');
        row.className = 'block-log-row';
        const label = document.createElement('span');
        const typesStr = (entry.types || []).slice(0, 2).join(',');
        const tag = entry.blockedCount > 0
          ? `[Blocked ${entry.blockedCount}/${entry.totalCount}]`
          : (entry.thirdParty ? '[3P]' : '[1P]');
        label.textContent = `${entry.host} ${tag}${typesStr ? ' · ' + typesStr : ''}`;
        label.title = entry.sampleUrl || entry.host;
        if (entry.blockedCount > 0) label.classList.add('item-badge-blocked');

        const actions = document.createElement('div');
        actions.className = 'item-actions';

        const blockBtn = document.createElement('button');
        blockBtn.type = 'button';
        blockBtn.className = 'btn-block-item';
        blockBtn.textContent = 'Block';
        blockBtn.title = `Block all requests to ${entry.host}`;
        blockBtn.addEventListener('click', async () => {
          await browser.runtime.sendMessage({
            type: 'set-item-firewall-rule',
            data: { scopeHost: applyScopeHost(), targetType: 'domain', target: entry.host, resourceType: '*', action: 'block' }
          });
          await refreshSiteShield();
        });

        const allowBtn = document.createElement('button');
        allowBtn.type = 'button';
        allowBtn.className = 'btn-allow-item';
        allowBtn.textContent = 'Allow';
        allowBtn.title = `Explicitly allow ${entry.host}`;
        allowBtn.addEventListener('click', async () => {
          await browser.runtime.sendMessage({
            type: 'set-item-firewall-rule',
            data: { scopeHost: applyScopeHost(), targetType: 'domain', target: entry.host, resourceType: '*', action: 'allow' }
          });
          await refreshSiteShield();
        });

        actions.append(blockBtn, allowBtn);
        row.append(label, actions);
        log.appendChild(row);
      });
    } else {
      (payload.recent || []).slice(0, 4).forEach(entry => {
        const row = document.createElement('div');
        row.className = 'block-log-row';
        const label = document.createElement('span');
        label.textContent = `${entry.domain || 'Request'} · ${entry.category || 'block'}`;
        row.appendChild(label);
        if (entry.domain && entry.domain.includes('.')) {
          const allow = document.createElement('button');
          allow.type = 'button';
          allow.className = 'btn-allow-item';
          allow.textContent = 'Allow site';
          allow.addEventListener('click', async () => {
            const stored = await browser.storage.local.get('adBlockWhitelist');
            const adBlockWhitelist = stored.adBlockWhitelist || [];
            await browser.storage.local.set({ adBlockWhitelist: [...new Set([...adBlockWhitelist, entry.domain])] });
            try { await browser.runtime.sendMessage({ type: 'reload-dnr-rules' }); } catch { /* The shield reloads on the next popup open. */ }
            await refreshSiteShield();
          });
          row.appendChild(allow);
        }
        log.appendChild(row);
      });
    }
  }

  if (siteMatrixStrip) {
    siteMatrixStrip.querySelectorAll('.matrix-chip').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!shieldHostname) return;
        const key = btn.dataset.matrixKey;
        const nextVal = !btn.classList.contains('active');
        btn.disabled = true;
        try {
          const res = await browser.runtime.sendMessage({
            type: 'set-site-blocker-matrix',
            data: { host: shieldHostname, patch: { [key]: nextVal } }
          });
          syncSiteMatrixUI(res && res.siteBlockerMatrix ? res.siteBlockerMatrix : {});
          const r = await browser.runtime.sendMessage({ type: 'get-dnr-rules' });
          if (r && r.success && shieldRuleStatus) shieldRuleStatus.textContent = `${r.count} network rules active`;
        } finally {
          btn.disabled = !shieldHostname;
        }
      });
    });
  }

  const popupLogControls = document.getElementById('popup-log-controls');
  if (popupLogControls) {
    popupLogControls.querySelectorAll('.log-filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        popupLogFilter = pill.dataset.logFilter || 'all';
        popupLogControls.querySelectorAll('.log-filter-pill').forEach(p => p.classList.toggle('active', p === pill));
        renderBlockLog();
      });
    });
  }

  const pickElementButton = document.getElementById('pick-element-btn');
  if (pickElementButton) {
    pickElementButton.addEventListener('click', async () => {
      try {
        const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
        if (!tab || !tab.id || !/^https?:/i.test(tab.url || '')) {
          if (shieldRuleStatus) shieldRuleStatus.textContent = 'Open a website to pick an element';
          return;
        }
        await browser.tabs.sendMessage(tab.id, { type: 'pick-element' });
        window.close();
      } catch {
        if (shieldRuleStatus) shieldRuleStatus.textContent = 'Reload the page, then pick an element';
      }
    });
  }

  const zapElementButton = document.getElementById('zap-element-btn');
  if (zapElementButton) {
    zapElementButton.addEventListener('click', async () => {
      try {
        const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
        if (!tab || !tab.id || !/^https?:/i.test(tab.url || '')) {
          if (shieldRuleStatus) shieldRuleStatus.textContent = 'Open a website to zap elements';
          return;
        }
        await browser.tabs.sendMessage(tab.id, { type: 'zap-element' });
        window.close();
      } catch {
        if (shieldRuleStatus) shieldRuleStatus.textContent = 'Reload the page, then zap elements';
      }
    });
  }

  // AdBlock & DNS Event Listeners & Helpers
  function updateDnsUI(providerId) {
    const pid = providerId || 'adguard';
    if (dnsCustomInputWrap) {
      dnsCustomInputWrap.style.display = pid === 'custom' ? 'block' : 'none';
    }
    if (dnsCurrentLabel) {
      if (pid === 'adguard') {
        dnsCurrentLabel.textContent = 'AdGuard DNS · Ad & Threat Shield';
      } else if (pid === 'cloudflare') {
        dnsCurrentLabel.textContent = 'Cloudflare 1.1.1.1 · Ultra-Fast Privacy';
      } else if (pid === 'quad9') {
        dnsCurrentLabel.textContent = 'Quad9 · Malware & Threat Shield';
      } else if (pid === 'nextdns') {
        dnsCurrentLabel.textContent = 'NextDNS · Cloud Firewall';
      } else if (pid === 'cleanbrowsing') {
        dnsCurrentLabel.textContent = 'CleanBrowsing · Family Protected';
      } else if (pid === 'custom') {
        dnsCurrentLabel.textContent = 'Custom DoH Resolver';
      } else {
        dnsCurrentLabel.textContent = 'System Default';
      }
      dnsCurrentLabel.textContent += ' · Browser setup required';
    }
  }

  function applyDnsAndAdblockData(res) {
    const data = res || {};
    if (rtcProtectToggle) rtcProtectToggle.checked = data.webrtcPreventLeakEnabled !== false;
    if (ghostModeToggle) ghostModeToggle.checked = !!data.ghostModeEnabled;
    if (ghostInterval) ghostInterval.value = data.ghostInterval || 15;
    if (ghostControls) ghostControls.style.display = data.ghostModeEnabled ? 'block' : 'none';
    if (adblockToggle) {
      adblockToggle.checked = data.adBlockEnabled !== false;
    }
    const provider = data.dnsProvider || 'adguard';
    if (dnsProviderSelect) {
      dnsProviderSelect.value = provider;
      updateDnsUI(provider);
    }
    if (dnsCustomEndpoint && data.dnsCustomEndpoint) {
      dnsCustomEndpoint.value = data.dnsCustomEndpoint;
    }
  }

  // Load DNS and AdBlock settings on popup startup from storage.local safely
  try {
    if (browser && browser.storage && browser.storage.local) {
      const getReq = browser.storage.local.get(['adBlockEnabled', 'dnsProvider', 'dnsCustomEndpoint', 'webrtcPreventLeakEnabled', 'ghostModeEnabled', 'ghostInterval'], (res) => {
        if (browser.runtime && browser.runtime.lastError) return;
        applyDnsAndAdblockData(res);
      });
      if (getReq && typeof getReq.then === 'function') {
        getReq.then(applyDnsAndAdblockData).catch(() => { });
      }
    }
  } catch (err) {
    console.warn('Error loading DNS and AdBlock settings in popup:', err);
  }

  if (adblockToggle) {
    adblockToggle.addEventListener('change', () => {
      const active = adblockToggle.checked;
      try {
        if (browser && browser.storage && browser.storage.local) {
          browser.storage.local.set({ adBlockEnabled: active }, () => { });
        }
        if (browser && browser.runtime && browser.runtime.sendMessage) {
          const p = browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { adBlockEnabled: active }
          });
          if (p && typeof p.catch === 'function') p.catch(() => { });
        }
        if (typeof showStatus === 'function') {
          showStatus(active ? 'Ad & Tracker Shield enabled' : 'Ad & Tracker Shield paused');
        }
      } catch (e) {
        console.warn('Failed to update adBlock toggle:', e);
      }
    });
  }

  if (dnsProviderSelect) {
    dnsProviderSelect.addEventListener('change', () => {
      const provider = dnsProviderSelect.value || 'adguard';
      updateDnsUI(provider);
      try {
        if (browser && browser.storage && browser.storage.local) {
          browser.storage.local.set({ dnsProvider: provider }, () => { });
        }
        if (browser && browser.runtime && browser.runtime.sendMessage) {
          const p = browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { dnsProvider: provider }
          });
          if (p && typeof p.catch === 'function') p.catch(() => { });
        }
        const optText = (dnsProviderSelect.selectedIndex >= 0 && dnsProviderSelect.options[dnsProviderSelect.selectedIndex])
          ? dnsProviderSelect.options[dnsProviderSelect.selectedIndex].text.split(' (')[0]
          : provider;
        if (typeof showStatus === 'function') {
          showStatus(`DNS preference saved: ${optText}. Configure Secure DNS in your browser.`);
        }
      } catch (e) {
        console.warn('Failed to update dnsProvider select:', e);
      }
    });
  }

  if (dnsCustomEndpoint) {
    dnsCustomEndpoint.addEventListener('input', () => {
      const customUrl = dnsCustomEndpoint.value.trim();
      try {
        if (browser && browser.storage && browser.storage.local) {
          browser.storage.local.set({ dnsCustomEndpoint: customUrl }, () => { });
        }
        if (browser && browser.runtime && browser.runtime.sendMessage) {
          const p = browser.runtime.sendMessage({
            type: 'update-global-settings',
            data: { dnsCustomEndpoint: customUrl }
          });
          if (p && typeof p.catch === 'function') p.catch(() => { });
        }
      } catch (e) { }
    });
  }

  // Node labels mapping
  const proxyiumNodeLabels = {
    pl: 'Poland / France · Zero Footprint',
    us: 'United States · Geo-Unblock Exit',
    sg: 'Singapore · Asia-Pacific Fast Exit'
  };

  function updateProxyiumNodeUI(country) {
    if (proxyiumStatusDesc) {
      proxyiumStatusDesc.textContent = proxyiumNodeLabels[country] || 'Poland / France · Zero Footprint';
    }
    if (proxyiumNodeSelect && country) {
      proxyiumNodeSelect.value = country;
    }
  }

  // Proxy UI update helper
  function updateProxyUI(pConfig) {
    if (pConfig && pConfig.proxyiumCountry) {
      updateProxyiumNodeUI(pConfig.proxyiumCountry);
    }
    if (!popupProxySublabel) return;
    if (pConfig && pConfig.enabled && pConfig.mode !== 'direct') {
      const mode = pConfig.mode === 'pac_script' ? 'PAC Script' : (pConfig.protocol || 'SOCKS5').toUpperCase();
      const host = pConfig.host || '127.0.0.1';
      const port = pConfig.port || 9050;
      popupProxySublabel.textContent = `Active: ${mode} (${host}:${port})`;
      popupProxySublabel.style.color = 'var(--accent-green)';
    } else {
      popupProxySublabel.textContent = 'Direct (No Proxy Active)';
      popupProxySublabel.style.color = 'var(--text-tertiary)';
    }
  }

  // Proxyium Current Tab Tunnel
  if (btnProxyiumCurrentTab) {
    btnProxyiumCurrentTab.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const country = proxyiumNodeSelect ? proxyiumNodeSelect.value : 'pl';

      // Visual feedback on button
      btnProxyiumCurrentTab.classList.add('tunneling');
      btnProxyiumCurrentTab.innerHTML = `
        <div class="tunnel-btn-content">
          <span class="tunnel-spinner"></span>
          <span class="tunnel-btn-label">Connecting Tunnel...</span>
        </div>
      `;

      // Instantly ensure touch and location spoofing are turned OFF
      if (touchToggle) {
        touchToggle.checked = false;
        if (touchControls) touchControls.style.display = 'none';
      }
      if (geoToggle) {
        geoToggle.checked = false;
        if (geoControls) {
          geoControls.classList.remove('visible');
          geoControls.style.display = 'none';
        }
      }
      if (browser && browser.storage && browser.storage.local) {
        browser.storage.local.set({ geoSpoofEnabled: false, touchSpoofEnabled: false });
      }

      function performTunnel(targetUrl) {
        let cleanUrl = targetUrl;
        if (!cleanUrl || cleanUrl.startsWith('chrome://') || cleanUrl.startsWith('about:') || cleanUrl.startsWith('moz-extension://') || cleanUrl.startsWith('chrome-extension://')) {
          cleanUrl = 'https://duckduckgo.com';
        }

        if (typeof showStatus === 'function') {
          showStatus('Tunneling tab via Proxyium...');
        }

        // Try runtime message to background service worker
        let messageDispatched = false;
        if (browser && browser.runtime && browser.runtime.sendMessage) {
          try {
            browser.runtime.sendMessage({
              type: 'launch-proxyium',
              url: cleanUrl,
              country: country,
              newTab: false
            }, () => {
              if (browser.runtime.lastError) {
                console.warn('[MorphAgent] Tunnel message callback:', browser.runtime.lastError.message);
                directTunnelFallback(cleanUrl, country);
              } else {
                setTimeout(() => window.close(), 300);
              }
            });
            messageDispatched = true;
          } catch (err) {
            console.warn('[MorphAgent] runtime.sendMessage threw:', err);
          }
        }

        if (!messageDispatched) {
          directTunnelFallback(cleanUrl, country);
        }
      }

      function directTunnelFallback(url, cty) {
        const dest = `https://proxyium.com/?morph_url=${encodeURIComponent(url)}&morph_country=${encodeURIComponent(cty || 'pl')}`;
        if (browser && browser.tabs && browser.tabs.query) {
          browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs && tabs[0] && tabs[0].id) {
              browser.tabs.update(tabs[0].id, { url: dest });
              setTimeout(() => window.close(), 250);
            } else if (browser.tabs.create) {
              browser.tabs.create({ url: dest });
              setTimeout(() => window.close(), 250);
            } else {
              window.open(dest, '_blank');
            }
          });
        } else {
          window.open(dest, '_blank');
        }
      }

      if (browser && browser.tabs && browser.tabs.query) {
        try {
          browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const activeTab = tabs && tabs[0];
            const currentUrl = activeTab ? activeTab.url : 'https://duckduckgo.com';
            performTunnel(currentUrl);
          });
        } catch (err) {
          performTunnel('https://duckduckgo.com');
        }
      } else {
        performTunnel('https://duckduckgo.com');
      }
    });
  }

  // Proxyium Node Select change
  if (proxyiumNodeSelect) {
    proxyiumNodeSelect.addEventListener('change', (e) => {
      if (e) e.stopPropagation();
      const country = proxyiumNodeSelect.value;
      updateProxyiumNodeUI(country);
      if (browser && browser.storage && browser.storage.local) {
        browser.storage.local.get(['proxyConfig'], (data) => {
          const pConfig = (data && data.proxyConfig) ? data.proxyConfig : {};
          pConfig.proxyiumCountry = country;
          browser.storage.local.set({ proxyConfig: pConfig });
        });
      }
    });
  }

  // Browser Proxy Switcher Toggle
  if (browserProxyToggle) {
    browserProxyToggle.addEventListener('change', (e) => {
      if (e) e.stopPropagation();
      const enabled = browserProxyToggle.checked;
      if (browser && browser.storage && browser.storage.local) {
        browser.storage.local.get(['proxyConfig'], (data) => {
          const pConfig = (data && data.proxyConfig) ? data.proxyConfig : {
            mode: 'manual',
            protocol: 'socks5',
            host: '127.0.0.1',
            port: 9050,
            bypassList: 'localhost, 127.0.0.1, <local>'
          };
          pConfig.enabled = enabled;
          if (enabled && pConfig.mode === 'direct') {
            pConfig.mode = 'manual';
          }
          updateProxyUI(pConfig);
          if (browser.runtime && browser.runtime.sendMessage) {
            try {
              browser.runtime.sendMessage({
                type: 'set-browser-proxy',
                data: pConfig
              }, () => {
                if (typeof showStatus === 'function') {
                  showStatus(enabled ? 'Browser proxy activated' : 'Reverted to direct connection');
                }
              });
            } catch (e) { }
          }
        });
      }
    });
  }

  // Configure Proxy Button -> opens Advanced Settings Proxy Section
  const btnConfigureProxy = document.getElementById('btn-configure-proxy');
  if (btnConfigureProxy) {
    btnConfigureProxy.addEventListener('click', (e) => {
      e.preventDefault();
      if (browser && browser.tabs && browser.tabs.create) {
        browser.tabs.create({ url: browser.runtime.getURL('advanced-settings.html#section-proxy') });
      }
    });
  }

  // State
  let currentCategory = null;
  let currentBrowser = null;
  let currentPlatform = null;
  let selectedProfile = null;
  let isInitialized = false;

  // Set version from manifest
  const manifest = (browser.runtime && browser.runtime.getManifest) ? browser.runtime.getManifest() : { version: '5.0.2' };
  const versionBadge = document.getElementById('version-badge');
  if (versionBadge && manifest.version) {
    versionBadge.textContent = 'v' + manifest.version;
  }

  // Initialize browser types from profiles.js
  const availableBrowserTypes = window.browserTypes || {
    all: { name: 'All Browsers', pattern: '', platforms: ['all'] },
    chrome: { name: 'Google Chrome', pattern: 'Chrome', patterns: ['Chrome', 'CriOS'], platforms: ['all'] },
    firefox: { name: 'Mozilla Firefox', pattern: 'Firefox', patterns: ['Firefox', 'FxiOS'], platforms: ['all'] },
    safari: { name: 'Safari', pattern: 'Safari', patterns: ['Safari'], platforms: ['ios', 'ipad', 'macos'] },
    edge: { name: 'Microsoft Edge', pattern: 'Edg', patterns: ['Edg', 'EdgiOS'], platforms: ['all'] },
    opera: { name: 'Opera', pattern: 'OPR', patterns: ['OPR', 'Opera'], platforms: ['all'] },
    samsung: { name: 'Samsung Internet', pattern: 'SamsungBrowser', patterns: ['SamsungBrowser'], platforms: ['android'] }
  };

  // Use new profiles structure or fall back to legacy
  const profilesData = window.profiles || window.profilesStructured || {};

  // Fallback for profiles if new structure isn't available
  if (typeof profiles === 'undefined' && typeof profilesStructured !== 'undefined') {
    // Use the legacy structured profiles
    window.profiles = profilesStructured;
  }

  async function loadCustomLocations(locations) {
    if (!geoPreset || !browser?.storage?.sync) return;
    const customLocs = locations ?? (await browser.storage.sync.get('customLocations')).customLocations ?? [];
    const selected = geoPreset.value;
    geoPreset.querySelectorAll('option.custom-loc-option').forEach(option => option.remove());
    const customOption = geoPreset.querySelector('option[value="custom"]');
    customLocs.forEach(loc => {
      const option = document.createElement('option');
      option.value = `${loc.lat},${loc.lng}`;
      option.textContent = `${loc.name} (${loc.lat}, ${loc.lng})`;
      option.className = 'custom-loc-option';
      geoPreset.insertBefore(option, customOption);
    });
    if ([...geoPreset.options].some(option => option.value === selected)) {
      geoPreset.value = selected;
    } else {
      // Keep the current coordinate inputs when a saved preset is removed.
      geoPreset.value = 'custom';
      geoPreset.dispatchEvent(new Event('change', {bubbles:true}));
    }
  }

  // Real-time synchronization across popup and open pages
  if (browser && browser.storage && browser.storage.onChanged) {
    browser.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'sync' && changes.customLocations) {
        loadCustomLocations(changes.customLocations.newValue || []).catch(console.warn);
      }
      if (areaName === 'local') {
        if (changes.theme) {
          const updatedTheme = changes.theme.newValue || 'dark';
          applyTheme(updatedTheme);
          try { localStorage.setItem('morph_theme', updatedTheme); } catch (e) { }
        }
        if (changes.dnsProvider && dnsProviderSelect) {
          dnsProviderSelect.value = changes.dnsProvider.newValue;
          updateDnsUI(changes.dnsProvider.newValue);
        }
        if (changes.dnsCustomEndpoint && dnsCustomEndpoint) {
          dnsCustomEndpoint.value = changes.dnsCustomEndpoint.newValue || '';
        }
        if (changes.ghostModeEnabled && ghostModeToggle) {
          ghostModeToggle.checked = !!changes.ghostModeEnabled.newValue;
          ghostControls.style.display = ghostModeToggle.checked ? 'block' : 'none';
        }
        if (changes.ghostInterval && ghostInterval) ghostInterval.value = changes.ghostInterval.newValue || 15;
        if (changes.webrtcPreventLeakEnabled && rtcProtectToggle) rtcProtectToggle.checked = changes.webrtcPreventLeakEnabled.newValue !== false;
        if (changes.webAuthnSpoofEnabled && webAuthnSpoofToggle) {
          webAuthnSpoofToggle.checked = changes.webAuthnSpoofEnabled.newValue !== false;
          if (webAuthnControls) webAuthnControls.style.display = webAuthnSpoofToggle.checked ? 'block' : 'none';
        }
        if (changes.webAuthnMode && webAuthnModeSelect) webAuthnModeSelect.value = changes.webAuthnMode.newValue || 'harmonized';
        if (changes.safetyNetSpoofEnabled && safetyNetSpoofToggle) safetyNetSpoofToggle.checked = changes.safetyNetSpoofEnabled.newValue !== false;
        if (changes.customHardwareCores) localHardwarePrefs.cores = changes.customHardwareCores.newValue;
        if (changes.customDeviceMemory) localHardwarePrefs.memory = changes.customDeviceMemory.newValue;
        if (changes.customWebglPreset) localHardwarePrefs.webglPreset = changes.customWebglPreset.newValue || '';
        if (changes.customScreenPreset) localHardwarePrefs.screenPreset = changes.customScreenPreset.newValue || '';
        if (changes.customArch) localHardwarePrefs.arch = changes.customArch.newValue || 'auto';
        if (changes.identityBundle || changes.customHardwareCores || changes.customDeviceMemory || changes.customWebglPreset || changes.safetyNetSpoofEnabled || changes.webAuthnSpoofEnabled) {
          updateHardwareStrip({ identityBundle: changes.identityBundle ? changes.identityBundle.newValue : undefined });
        }
        if (changes.adBlockEnabled && adblockToggle) {
          adblockToggle.checked = changes.adBlockEnabled.newValue !== false;
        }
        if (changes.proxyConfig) {
          const cfg = changes.proxyConfig.newValue || {};
          if (proxyiumNodeSelect && cfg.proxyiumCountry) {
            proxyiumNodeSelect.value = cfg.proxyiumCountry;
          }
          if (browserProxyToggle) {
            browserProxyToggle.checked = !!cfg.enabled;
          }
          updateProxyUI(cfg);
        }
      }
    });
  }



  // Filter profiles by browser type with multi-pattern support and smart fallback
  function filterProfilesByBrowser(profilesList, browserType) {
    if (!browserType || browserType === 'all') {
      return profilesList;
    }

    const bObj = availableBrowserTypes[browserType];
    if (!bObj) return profilesList;

    const patterns = bObj.patterns || (bObj.pattern ? [bObj.pattern] : []);

    const filtered = profilesList.filter(profile => {
      if (!profile.ua) return false;
      if (browserType === 'safari') {
        return profile.ua.includes('Safari') &&
          !profile.ua.includes('Chrome') &&
          !profile.ua.includes('Edg') &&
          !profile.ua.includes('OPR') &&
          !profile.ua.includes('CriOS');
      }
      return patterns.some(pat => pat && profile.ua.includes(pat));
    });

    if (filtered.length > 0) {
      return filtered;
    }

    // Dynamic adaptation fallback so no dropdown is ever blank!
    return profilesList.map(profile => {
      let newUA = profile.ua;
      if (browserType === 'chrome') {
        if (newUA.includes('iPhone') || newUA.includes('iPad')) {
          newUA = newUA.replace(/Version\/[0-9.]+(\s+Mobile\/[A-Z0-9]+)?\s+Safari\/[0-9.]+/, 'CriOS/158.0.8127.35 Mobile/15E148 Safari/604.1');
        } else {
          newUA = newUA.replace(/Version\/[0-9.]+\s+Safari\/[0-9.]+/, 'Chrome/145.0.0.0 Safari/537.36');
        }
      } else if (browserType === 'firefox') {
        if (newUA.includes('iPhone') || newUA.includes('iPad')) {
          newUA = newUA.replace(/Version\/[0-9.]+(\s+Mobile\/[A-Z0-9]+)?\s+Safari\/[0-9.]+/, 'FxiOS/142.0 Mobile/15E148 Safari/604.1');
        } else {
          newUA = newUA.replace(/Version\/[0-9.]+\s+Safari\/[0-9.]+/, 'Firefox/142.0');
        }
      } else if (browserType === 'edge') {
        if (newUA.includes('iPhone') || newUA.includes('iPad')) {
          newUA = newUA.replace(/Version\/[0-9.]+(\s+Mobile\/[A-Z0-9]+)?\s+Safari\/[0-9.]+/, 'EdgiOS/145.0.3211.55 Mobile/15E148 Safari/604.1');
        } else {
          newUA = newUA.replace(/Version\/[0-9.]+\s+Safari\/[0-9.]+/, 'Chrome/145.0.0.0 Safari/537.36 Edg/145.0.3211.55');
        }
      }
      return {
        ...profile,
        name: profile.name.includes('(') ? profile.name : `${profile.name} (${bObj.name || browserType})`,
        ua: newUA
      };
    });
  }

  // Device Category Selection
  function initDeviceCards() {
    deviceCards.forEach(card => {
      card.addEventListener('click', () => {
        const category = card.dataset ? card.dataset.category : card.getAttribute('data-category');
        selectCategory(category);
        // Keep the visible category, profile and saved UA in agreement.
        if (platformSelect.options.length > 1) {
          platformSelect.selectedIndex = 1;
          platformSelect.dispatchEvent(new Event('change', { bubbles: true }));
          if (profileSelect.options.length > 1) {
            profileSelect.selectedIndex = 1;
            profileSelect.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
      });
    });
  }

  function selectCategory(category) {
    // Update active state
    deviceCards.forEach(card => {
      const cardCat = card.dataset ? card.dataset.category : card.getAttribute('data-category');
      card.classList.toggle('active', cardCat === category);
    });

    currentCategory = category;
    currentPlatform = null; // Reset platform when category changes
    currentBrowser = null; // Reset browser when category changes

    // Populate platforms for this category
    populatePlatforms(category);
  }

  // Platform Management
  function populatePlatforms(category) {
    // Clear existing options
    platformSelect.innerHTML = '<option value="">Select platform...</option>';
    browserSelect.innerHTML = '<option value="">Select browser...</option>';
    profileSelect.innerHTML = '<option value="">Select profile...</option>';

    // Reset current state
    currentPlatform = null;
    currentBrowser = null;

    if (!profilesData[category] || !profilesData[category].platforms) {
      console.warn('No platforms found for category:', category);
      return;
    }

    const platforms = profilesData[category].platforms;

    Object.keys(platforms).forEach(platformKey => {
      const platform = platforms[platformKey];
      const option = document.createElement('option');
      option.value = platformKey;
      option.textContent = platform.name;
      platformSelect.appendChild(option);
    });
  }

  // Update browser options based on selected platform
  function updateBrowserOptions() {
    // Clear existing browser options
    browserSelect.innerHTML = '<option value="">Select browser...</option>';
    profileSelect.innerHTML = '<option value="">Select profile...</option>';

    if (!currentPlatform) {
      return;
    }

    // Add browser options based on current platform
    Object.keys(availableBrowserTypes).forEach(browserKey => {
      const browser = availableBrowserTypes[browserKey];

      // Check if browser should be shown for current platform
      const shouldShow = browser.platforms.includes('all') ||
        browser.platforms.includes(currentPlatform);

      if (shouldShow) {
        const option = document.createElement('option');
        option.value = browserKey;
        option.textContent = browser.name;
        browserSelect.appendChild(option);
      }
    });
  }

  function populateProfiles(category, platform, browserType) {
    // Clear existing options
    profileSelect.innerHTML = '<option value="">Select profile...</option>';

    if (!profilesData[category] || !profilesData[category].platforms[platform]) {
      console.warn('No profiles found for category/platform:', category, platform);
      return;
    }

    let variants = profilesData[category].platforms[platform].variants;

    if (!variants || variants.length === 0) {
      console.warn('No variants found for:', category, platform);
      return;
    }

    // Filter by browser type if selected
    if (browserType && browserType !== 'all') {
      variants = filterProfilesByBrowser(variants, browserType);
    }
    const forks = forkedProfiles.filter(item => item.category === category && item.platform === platform);
    variants = variants.concat(browserType && browserType !== 'all' ? filterProfilesByBrowser(forks, browserType) : forks);

    // Cache active variants list for selectProfile lookup
    profileSelect.activeVariants = variants;

    variants.forEach((profile, index) => {
      const option = document.createElement('option');
      option.value = index;
      option.textContent = profile.name;
      profileSelect.appendChild(option);
    });
  }

  function profilesFor(category, platform, browserType) {
    const base = (profilesData[category] && profilesData[category].platforms[platform] && profilesData[category].platforms[platform].variants) || [];
    const forks = forkedProfiles.filter(item => item.category === category && item.platform === platform);
    const combined = base.concat(forks);
    if (!browserType || browserType === 'all') return combined;
    return filterProfilesByBrowser(combined, browserType);
  }

  function selectProfile(category, platform, index, browserType = null, fallbackUA = '') {
    const numericIndex = typeof index === 'number' ? index : parseInt(index, 10);
    let variants = profileSelect.activeVariants || profilesFor(category, platform, browserType);
    let resolvedIndex = numericIndex;
    let profile = Number.isInteger(resolvedIndex) ? variants[resolvedIndex] : null;
    if (!profile) {
      const full = profilesFor(category, platform, null);
      const fromFull = Number.isInteger(resolvedIndex) ? full[resolvedIndex] : null;
      const wanted = fallbackUA || (customUAInput && customUAInput.value.trim()) || '';
      const byUA = wanted ? (variants.find(item => item.ua === wanted) || full.find(item => item.ua === wanted)) : null;
      profile = fromFull || byUA || null;
      if (!profile) return;
      if (!variants.includes(profile)) {
        currentBrowser = null;
        if (browserSelect) browserSelect.value = 'all';
        populateProfiles(category, platform, null);
        variants = profileSelect.activeVariants || full;
        browserType = null;
      }
      resolvedIndex = variants.findIndex(item => item === profile || (item.name === profile.name && item.ua === profile.ua));
      if (resolvedIndex < 0) return;
      profile = variants[resolvedIndex];
    }

    selectedProfile = { category, platform, index: resolvedIndex, profile, browserType };

    // Update UI
    customUAInput.value = profile.ua;
    const tp = profile.touchPoints || 0;
    touchPointsInput.value = tp;
    if (touchToggle) {
      touchToggle.checked = tp > 0;
      if (touchControls) touchControls.style.display = touchToggle.checked ? 'block' : 'none';
    }

    // Update selects
    platformSelect.value = platform;
    if (browserSelect) {
      browserSelect.value = browserType || 'all';
    }
    profileSelect.value = resolvedIndex;
    updateHardwareStrip({ selectedUA: profile.ua, activeCategory: category });
  }

  function normalizeHost(value) {
    const domain = String(value || '').trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0].replace(/^\*\./, '').replace(/\.$/, '');
    return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain) && !domain.includes('..') ? domain : '';
  }

  // Event Listeners for selects
  platformSelect.addEventListener('change', (e) => {
    const platform = e.target.value;
    currentPlatform = platform;

    if (platform && currentCategory) {
      updateBrowserOptions();
      populateProfiles(currentCategory, platform, currentBrowser || null);
    } else {
      browserSelect.innerHTML = '<option value="">Select browser...</option>';
      profileSelect.innerHTML = '<option value="">Select profile...</option>';
    }
  });

  browserSelect.addEventListener('change', (e) => {
    currentBrowser = e.target.value;

    // Populate profiles with browser filter if category and platform are selected
    if (currentCategory && currentPlatform) {
      populateProfiles(currentCategory, currentPlatform, currentBrowser);
    }
  });

  profileSelect.addEventListener('change', (e) => {
    const index = parseInt(e.target.value);

    if (!isNaN(index) && currentCategory && currentPlatform) {
      selectProfile(currentCategory, currentPlatform, index, currentBrowser);
    }
  });

  // Touch Controls
  function initTouchControls() {
    touchToggle.addEventListener('change', () => {
      const isEnabled = touchToggle.checked;
      touchControls.style.display = isEnabled ? 'block' : 'none';

      if (isEnabled && selectedProfile && selectedProfile.profile.touchPoints !== undefined) {
        touchPointsInput.value = selectedProfile.profile.touchPoints;
      }
    });

    // Initialize touch controls visibility
    touchControls.style.display = touchToggle.checked ? 'block' : 'none';
  }

  // Status Messages
  function showStatus(message, type = 'success') {
    if (saveIndicator && saveIndicatorText) {
      const text = String(message || (type === 'error' ? 'Error' : 'Saved')).trim();
      const shortText = text.length > 26 ? text.slice(0, 23) + '…' : text;
      saveIndicatorText.textContent = shortText;
      saveIndicator.title = text;
      saveIndicator.className = `save-indicator visible ${type}`;

      if (saveIndicator.timeoutId) {
        clearTimeout(saveIndicator.timeoutId);
      }

      saveIndicator.timeoutId = setTimeout(() => {
        saveIndicator.classList.remove('visible');
        saveIndicator.timeoutId = null;
      }, type === 'error' ? 3200 : 2200);
    }
  }

  // Settings Management
  function loadSettings() {
    function proceedWithTab(currentTab) {
      if (currentTab && currentTab.url && currentTab.url.includes('proxyium.com')) {
        // Tab is inside Proxyium tunnel - guarantee touch & location spoofing are OFF
        if (touchToggle) {
          touchToggle.checked = false;
          if (touchControls) touchControls.style.display = 'none';
        }
        if (geoToggle) {
          geoToggle.checked = false;
          if (geoControls) {
            geoControls.classList.remove('visible');
            geoControls.style.display = 'none';
          }
        }
        loadGlobalSettings(true);
        return;
      }

      if (currentTab && currentTab.url && !currentTab.url.startsWith('chrome://') && !currentTab.url.startsWith('moz-extension://') && !currentTab.url.startsWith('about:')) {
        try {
          const url = new URL(currentTab.url);
          const hostname = url.hostname;

          if (browser && browser.storage && browser.storage.sync) {
            browser.storage.sync.get(['websiteRules'], (result) => {
              const websiteRules = (result && result.websiteRules) ? result.websiteRules : [];
              const currentRule = websiteRules.find(rule => rule.website === hostname && !hostname.includes('proxyium.com'));
              if (currentRule) {
                loadTabSpecificSettings(currentRule);
                return;
              }
              loadGlobalSettings();
            });
            return;
          }
        } catch (error) {
          loadGlobalSettings();
          return;
        }
      }
      loadGlobalSettings();
    }

    if (browser && browser.tabs && browser.tabs.query) {
      try {
        browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs && tabs.length > 0) {
            proceedWithTab(tabs[0]);
          } else {
            loadGlobalSettings();
          }
        });
      } catch (e) {
        loadGlobalSettings();
      }
    } else {
      loadGlobalSettings();
    }
  }

  function loadTabSpecificSettings(rule) {
    // Restore full UI state if available
    if (rule.uiState && rule.uiState.category) {
      const { category, platform, browserType, profileIndex } = rule.uiState;
      selectCategory(category);
      if (platform) {
        currentPlatform = platform;
        platformSelect.value = platform;
        updateBrowserOptions();
        if (browserType) {
          currentBrowser = browserType;
          browserSelect.value = browserType;
        }
        populateProfiles(category, platform, browserType || null);
        if (profileIndex !== null && profileIndex !== undefined) {
          selectProfile(category, platform, profileIndex, browserType || null, rule.userAgent || '');
        }
      }
    } else {
      // Fallback: find matching profile by UA string
      let foundProfile = false;

      Object.keys(profilesData).forEach(category => {
        Object.keys(profilesData[category].platforms || {}).forEach(platform => {
          profilesData[category].platforms[platform].variants.forEach((profile, index) => {
            if (!foundProfile && profile.ua === rule.userAgent) {
              selectCategory(category);
              currentPlatform = platform;
              platformSelect.value = platform;
              updateBrowserOptions();
              populateProfiles(category, platform, null);
              selectProfile(category, platform, index, null);
              foundProfile = true;
            }
          });
        });
      });

      if (!foundProfile) {
        customUAInput.value = rule.userAgent || '';
      }
    }

    touchToggle.checked = rule.touchSpoofEnabled !== undefined ? !!rule.touchSpoofEnabled : false;
    touchPointsInput.value = rule.touchPoints || 0;
    touchControls.style.display = touchToggle.checked ? 'block' : 'none';
    jsBlockToggle.checked = !!rule.jsBlocked;
    jsProtectToggle.checked = !!rule.jsProtected;

    if (uaSpoofToggle) {
      uaSpoofToggle.checked = rule.uaSpoofEnabled !== false;
      updateUASpoofUIState();
    }

    if (geoToggle && geoControls) {
      geoToggle.checked = !!rule.geoSpoofEnabled;
      geoControls.classList.toggle('visible', geoToggle.checked);
      geoControls.style.display = geoToggle.checked ? 'block' : 'none';
      if (geoPreset && rule.geoPresetValue) {
        geoPreset.value = [...geoPreset.options].some(option => option.value === rule.geoPresetValue) ? rule.geoPresetValue : 'custom';
        if (customGeoInputs) {
          const isCustom = geoPreset.value === 'custom';
          customGeoInputs.classList.toggle('visible', isCustom);
          customGeoInputs.style.display = isCustom ? 'flex' : 'none';
        }
      }
      if (rule.geoCoords) {
        if (geoLat) geoLat.value = rule.geoCoords.lat;
        if (geoLng) geoLng.value = rule.geoCoords.lng;
      }
    }

    // Set apply scope to current tab since this is a tab-specific rule
    currentScope = 'current';
    btnCurrentTab.classList.add('btn-solid');
    btnCurrentTab.classList.remove('btn-ghost');
    btnAllTabs.classList.add('btn-ghost');
    btnAllTabs.classList.remove('btn-solid');
    isInitialized = true;
  }

  function loadGlobalSettings(isTunnelTab = false) {
    function applyLoadedSettings(settings) {
      if (settings) {
        // Restore full UI state if available
        if (settings.uiState && settings.uiState.category) {
          const { category, platform, browserType, profileIndex } = settings.uiState;
          selectCategory(category);
          if (platform) {
            currentPlatform = platform;
            platformSelect.value = platform;
            updateBrowserOptions();
            if (browserType) {
              currentBrowser = browserType;
              browserSelect.value = browserType;
            }
            populateProfiles(category, platform, browserType || null);
            if (profileIndex !== null && profileIndex !== undefined) {
              selectProfile(category, platform, profileIndex, browserType || null, settings.selectedUA || '');
            }
          }
        } else {
          // Fallback: find matching profile by UA string
          let foundProfile = false;

          Object.keys(profilesData).forEach(category => {
            Object.keys(profilesData[category].platforms || {}).forEach(platform => {
              profilesData[category].platforms[platform].variants.forEach((profile, index) => {
                if (!foundProfile && profile.ua === settings.selectedUA) {
                  selectCategory(category);
                  currentPlatform = platform;
                  platformSelect.value = platform;
                  updateBrowserOptions();
                  populateProfiles(category, platform, null);
                  selectProfile(category, platform, index, null);
                  foundProfile = true;
                }
              });
            });
          });

          if (!foundProfile) {
            customUAInput.value = settings.selectedUA || '';
          }
        }

        if (isTunnelTab) {
          touchToggle.checked = false;
          touchPointsInput.value = 0;
          touchControls.style.display = 'none';
        } else {
          touchToggle.checked = !!settings.touchSpoofEnabled;
          touchPointsInput.value = settings.maxTouchPoints || 0;
          touchControls.style.display = touchToggle.checked ? 'block' : 'none';
        }
        jsBlockToggle.checked = !!settings.jsBlockEnabled;
        jsProtectToggle.checked = settings.jsProtectEnabled !== false;

        localHardwarePrefs = {
          cores: settings.customHardwareCores ?? null,
          memory: settings.customDeviceMemory ?? null,
          webglPreset: settings.customWebglPreset || '',
          screenPreset: settings.customScreenPreset || '',
          arch: settings.customArch || 'auto'
        };

        if (webAuthnSpoofToggle) {
          webAuthnSpoofToggle.checked = settings.webAuthnSpoofEnabled !== false;
          if (webAuthnControls) webAuthnControls.style.display = webAuthnSpoofToggle.checked ? 'block' : 'none';
        }
        if (webAuthnModeSelect) {
          webAuthnModeSelect.value = settings.webAuthnMode === 'conceal' ? 'conceal' : 'harmonized';
        }
        if (safetyNetSpoofToggle) {
          safetyNetSpoofToggle.checked = settings.safetyNetSpoofEnabled !== false;
        }
        updateHardwareStrip(settings);

        if (rtcProtectToggle) rtcProtectToggle.checked = settings.webrtcPreventLeakEnabled !== false;
        if (ghostModeToggle) {
          ghostModeToggle.checked = !!settings.ghostModeEnabled;
          if (ghostControls) ghostControls.style.display = ghostModeToggle.checked ? 'block' : 'none';
          if (ghostInterval) ghostInterval.value = settings.ghostInterval || 15;
        }
        if (uaSpoofToggle) {
          uaSpoofToggle.checked = settings.uaSpoofEnabled !== false;
          updateUASpoofUIState();
        }

        if (geoToggle && geoControls) {
          geoToggle.checked = isTunnelTab ? false : !!settings.geoSpoofEnabled;
          geoControls.classList.toggle('visible', geoToggle.checked);
          geoControls.style.display = geoToggle.checked ? 'block' : 'none';
          if (geoPreset && settings.geoPresetValue) {
            geoPreset.value = [...geoPreset.options].some(option => option.value === settings.geoPresetValue) ? settings.geoPresetValue : 'custom';
            if (customGeoInputs) {
              const isCustom = geoPreset.value === 'custom';
              customGeoInputs.classList.toggle('visible', isCustom);
              customGeoInputs.style.display = isCustom ? 'flex' : 'none';
            }
          }
          if (settings.geoCoords) {
            if (geoLat) geoLat.value = settings.geoCoords.lat;
            if (geoLng) geoLng.value = settings.geoCoords.lng;
          }
        }

        if (adblockToggle) {
          adblockToggle.checked = settings.adBlockEnabled !== false;
        }
        const shieldModeSelect = document.getElementById('shield-mode');
        if (shieldModeSelect) shieldModeSelect.value = settings.shieldMode === 'strict' ? 'strict' : 'balanced';
        if (dnsProviderSelect && settings.dnsProvider) {
          dnsProviderSelect.value = settings.dnsProvider;
          updateDnsUI(settings.dnsProvider);
        }
        if (dnsCustomEndpoint && settings.dnsCustomEndpoint) {
          dnsCustomEndpoint.value = settings.dnsCustomEndpoint;
        }

        if (settings.proxyConfig) {
          if (proxyiumNodeSelect && settings.proxyConfig.proxyiumCountry) {
            proxyiumNodeSelect.value = settings.proxyConfig.proxyiumCountry;
          }
          if (browserProxyToggle) {
            browserProxyToggle.checked = !!settings.proxyConfig.enabled;
          }
          updateProxyUI(settings.proxyConfig);
        }

        const savedScope = settings.applyScope === 'current' ? 'current' : 'all';
        currentScope = savedScope;
        if (savedScope === 'current') {
          btnCurrentTab.classList.add('btn-solid');
          btnCurrentTab.classList.remove('btn-ghost');
          btnAllTabs.classList.add('btn-ghost');
          btnAllTabs.classList.remove('btn-solid');
        } else {
          btnAllTabs.classList.add('btn-solid');
          btnAllTabs.classList.remove('btn-ghost');
          btnCurrentTab.classList.add('btn-ghost');
          btnCurrentTab.classList.remove('btn-solid');
        }
      } else {
        // Set defaults
        selectCategory('desktop');
        if (profilesData && profilesData.desktop && profilesData.desktop.platforms && profilesData.desktop.platforms.windows) {
          currentPlatform = 'windows';
          if (platformSelect) platformSelect.value = 'windows';
          updateBrowserOptions();
          populateProfiles('desktop', 'windows', null);
          selectProfile('desktop', 'windows', 0, null);
        }
        touchToggle.checked = false;
        touchPointsInput.value = 0;
        touchControls.style.display = 'none';
        jsBlockToggle.checked = false;
        jsProtectToggle.checked = true;
        if (webAuthnSpoofToggle) {
          webAuthnSpoofToggle.checked = true;
          if (webAuthnControls) webAuthnControls.style.display = 'block';
        }
        if (webAuthnModeSelect) webAuthnModeSelect.value = 'harmonized';
        if (safetyNetSpoofToggle) safetyNetSpoofToggle.checked = true;
        updateHardwareStrip();
        if (rtcProtectToggle) rtcProtectToggle.checked = true;
        if (ghostModeToggle) {
          ghostModeToggle.checked = false;
          if (ghostControls) ghostControls.style.display = 'none';
          if (ghostInterval) ghostInterval.value = 15;
        }
        if (uaSpoofToggle) {
          uaSpoofToggle.checked = true;
          updateUASpoofUIState();
        }
        if (geoToggle) {
          geoToggle.checked = false;
          if (geoControls) {
            geoControls.classList.remove('visible');
            geoControls.style.display = 'none';
          }
        }

        currentScope = 'current';
        btnCurrentTab.classList.add('btn-solid');
        btnCurrentTab.classList.remove('btn-ghost');
        btnAllTabs.classList.add('btn-ghost');
        btnAllTabs.classList.remove('btn-solid');
      }
      isInitialized = true;
    }

    if (browser && browser.runtime && browser.runtime.sendMessage) {
      try {
        browser.runtime.sendMessage({ type: 'get-settings' }, (settings) => {
          if (browser.runtime && browser.runtime.lastError) {
            console.warn('[MorphAgent] get-settings error:', browser.runtime.lastError.message);
            applyLoadedSettings(null);
            return;
          }
          applyLoadedSettings(settings);
        });
      } catch (err) {
        console.warn('[MorphAgent] loadGlobalSettings exception:', err);
        applyLoadedSettings(null);
      }
    } else {
      applyLoadedSettings(null);
    }
  }

  let setupHardware = null;
  function identitySettings(ua) {
    const identity = globalThis.MorphIdentity;
    if (!identity || !ua) return {};
    const overrides = {
      cores: setupHardware && setupHardware.cores && setupHardware.cores !== 'auto'
        ? Number(setupHardware.cores)
        : (localHardwarePrefs.cores && localHardwarePrefs.cores !== 'auto' ? Number(localHardwarePrefs.cores) : null),
      memory: setupHardware && setupHardware.memory && setupHardware.memory !== 'auto'
        ? Number(setupHardware.memory)
        : (localHardwarePrefs.memory && localHardwarePrefs.memory !== 'auto' ? Number(localHardwarePrefs.memory) : null),
      webgl: localHardwarePrefs.webglPreset && identity.WEBGL_PRESETS ? identity.WEBGL_PRESETS[localHardwarePrefs.webglPreset] : null,
      screen: localHardwarePrefs.screenPreset && identity.SCREEN_PRESETS ? identity.SCREEN_PRESETS[localHardwarePrefs.screenPreset] : null,
      arch: localHardwarePrefs.arch && localHardwarePrefs.arch !== 'auto' ? localHardwarePrefs.arch : ''
    };
    if (!overrides.cores && selectedProfile && selectedProfile.profile && selectedProfile.profile.cores) {
      overrides.cores = selectedProfile.profile.cores;
    }
    if (!overrides.memory && selectedProfile && selectedProfile.profile && selectedProfile.profile.memory) {
      overrides.memory = selectedProfile.profile.memory;
    }
    const bundle = identity.buildBundle(ua, currentCategory || 'desktop', overrides);
    if (!bundle) return {};
    const hardware = {};
    if (setupHardware) {
      hardware.customHardwareCores = setupHardware.cores || 'auto';
      hardware.customDeviceMemory = setupHardware.memory || 'auto';
      setupHardware = null;
    }
    if (geoToggle && geoToggle.checked) {
      bundle.languages = null;
      bundle.acceptLanguage = '';
    }
    return { identityBundle: bundle, ...hardware };
  }

  function saveSettings() {
    const selectedUA = customUAInput.value.trim();
    const maxTouchPoints = parseInt(touchPointsInput.value, 10) || 0;
    const touchSpoofEnabled = touchToggle.checked;
    const jsBlockEnabled = jsBlockToggle.checked;
    const jsProtectEnabled = jsProtectToggle.checked;
    const webrtcPreventLeakEnabled = rtcProtectToggle ? rtcProtectToggle.checked : true;
    const ghostModeEnabled = ghostModeToggle ? ghostModeToggle.checked : false;
    const ghostIntervalVal = ghostInterval ? parseInt(ghostInterval.value, 10) || 15 : 15;
    const uaSpoofEnabled = uaSpoofToggle ? uaSpoofToggle.checked : true;
    const geoSpoofEnabled = geoToggle ? geoToggle.checked : false;
    const geoPresetValue = geoPreset ? geoPreset.value : '40.7128,-74.0060';
    let geoCoords = { lat: 40.7128, lng: -74.0060 };
    if (geoPresetValue && geoPresetValue !== 'custom') {
      const parts = geoPresetValue.split(',').map(Number);
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        geoCoords = { lat: parts[0], lng: parts[1] };
      }
    } else {
      geoCoords = {
        lat: parseFloat(geoLat?.value),
        lng: parseFloat(geoLng?.value)
      };
    }
    if (geoSpoofEnabled && (!Number.isFinite(geoCoords.lat) || !Number.isFinite(geoCoords.lng) || Math.abs(geoCoords.lat) > 90 || Math.abs(geoCoords.lng) > 180)) {
      showStatus('Enter valid latitude (−90 to 90) and longitude (−180 to 180)');
      return;
    }
    const applyScope = currentScope;

    let finalUA = selectedUA;
    if (!finalUA && uaSpoofEnabled) {
      if (selectedProfile && selectedProfile.profile && selectedProfile.profile.ua) {
        finalUA = selectedProfile.profile.ua;
        customUAInput.value = finalUA;
      } else if (profilesData && profilesData.desktop && profilesData.desktop.platforms && profilesData.desktop.platforms.windows) {
        selectCategory('desktop');
        currentPlatform = 'windows';
        if (platformSelect) platformSelect.value = 'windows';
        updateBrowserOptions();
        populateProfiles('desktop', 'windows', null);
        selectProfile('desktop', 'windows', 0, null);
        finalUA = customUAInput.value.trim();
      } else {
        finalUA = navigator ? navigator.userAgent : '';
      }
    }

    function saveGlobally() {
      const settings = {
        selectedUA: finalUA || (navigator ? navigator.userAgent : ''),
        maxTouchPoints,
        touchSpoofEnabled,
        jsBlockEnabled,
        jsProtectEnabled,
        webAuthnSpoofEnabled: webAuthnSpoofToggle ? webAuthnSpoofToggle.checked : true,
        webAuthnMode: webAuthnModeSelect ? webAuthnModeSelect.value : 'harmonized',
        safetyNetSpoofEnabled: safetyNetSpoofToggle ? safetyNetSpoofToggle.checked : true,
        webrtcPreventLeakEnabled,
        ghostModeEnabled,
        ghostInterval: ghostIntervalVal,
        uaSpoofEnabled,
        geoSpoofEnabled,
        geoPresetValue,
        geoCoords,
        applyScope: applyScope === 'current' ? 'current' : 'all',
        adBlockEnabled: adblockToggle ? adblockToggle.checked : true,
        shieldMode: document.getElementById('shield-mode') ? document.getElementById('shield-mode').value : 'balanced',
        dnsProvider: dnsProviderSelect ? dnsProviderSelect.value : 'adguard',
        dnsCustomEndpoint: dnsCustomEndpoint ? dnsCustomEndpoint.value.trim() : '',
        activeCategory: currentCategory || 'desktop',
        siteIdentities: {},
        uiState: {
          category: currentCategory,
          platform: currentPlatform,
          browserType: currentBrowser,
          profileIndex: selectedProfile ? selectedProfile.index : null
        }
      };
      Object.assign(settings, identitySettings(finalUA));
      updateHardwareStrip(settings);

      if (browser && browser.runtime && browser.runtime.sendMessage) {
        try {
          browser.runtime.sendMessage({
            type: 'set-settings',
            data: settings
          }, () => {
            showStatus('Saved');
            document.dispatchEvent(new CustomEvent('morph-popup-scope-updated'));
          });
        } catch (error) {
          showStatus('Saved');
        }
      } else {
        showStatus('Saved');
      }
    }

    if (applyScope === 'current') {
      // Get current tab URL and create a site-specific rule
      if (browser && browser.tabs && browser.tabs.query) {
        browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (!tabs || tabs.length === 0) {
            saveGlobally();
            return;
          }

          const currentTab = tabs[0];

          // If on a non-web / protected / extension page, save globally instead of creating an invalid rule
          if (!currentTab.url || !/^https?:/i.test(currentTab.url) || currentTab.url.includes('proxyium.com')) {
            saveGlobally();
            return;
          }

          let hostname;
          try {
            const url = new URL(currentTab.url);
            hostname = url.hostname;

            if (!hostname) {
              saveGlobally();
              return;
            }
          } catch (error) {
            saveGlobally();
            return;
          }

          // Create site-specific rule preserving per-site hardware/stealth overrides without overwriting global bundle
          const resolvedIdentity = identitySettings(finalUA || (navigator ? navigator.userAgent : ''));
          const rule = {
            id: Date.now(),
            website: hostname,
            userAgent: finalUA || (navigator ? navigator.userAgent : ''),
            touchPoints: touchSpoofEnabled ? maxTouchPoints : 0,
            touchSpoofEnabled: touchSpoofEnabled,
            jsBlocked: jsBlockEnabled,
            jsProtected: jsProtectEnabled,
            uaSpoofEnabled,
            geoSpoofEnabled,
            geoPresetValue,
            geoCoords,
            identityBundle: resolvedIdentity.identityBundle || null,
            uiState: {
              category: currentCategory,
              platform: currentPlatform,
              browserType: currentBrowser,
              profileIndex: selectedProfile ? selectedProfile.index : null
            }
          };

          // Get existing rules and add/update this one
          if (browser && browser.storage && browser.storage.sync) {
            browser.storage.sync.get(['websiteRules'], (result) => {
              let websiteRules = (result && result.websiteRules) ? result.websiteRules : [];

              // Remove existing rule for this website and clean out any bogus proxyium rules
              websiteRules = websiteRules.filter(r => r.website !== hostname && !r.website.includes('proxyium.com'));

              // Add new rule
              websiteRules.push(rule);

              // Save updated rules
              browser.storage.sync.set({ websiteRules }, () => {
                if (browser.storage && browser.storage.local) {
                  try { browser.storage.local.set({ applyScope: 'current' }); } catch {}
                }
                if (browser.runtime && browser.runtime.sendMessage) {
                  try { browser.runtime.sendMessage({ type: 'reload-dnr-rules' }); } catch {}
                }
                document.dispatchEvent(new CustomEvent('morph-popup-scope-updated'));
                showStatus('Saved for site');
              });
            });
          } else {
            showStatus('Saved for site');
          }
        });
      } else {
        saveGlobally();
      }
    } else {
      saveGlobally();
    }
  }

  function resetSettings() {
    // Get default profile (first desktop profile)
    const defaultCategory = 'desktop';
    if (profilesData && profilesData[defaultCategory] && profilesData[defaultCategory].platforms) {
      const platformKeys = Object.keys(profilesData[defaultCategory].platforms);
      if (platformKeys.length > 0) {
        const defaultPlatform = platformKeys[0];
        const platformObj = profilesData[defaultCategory].platforms[defaultPlatform];
        if (platformObj && platformObj.variants && platformObj.variants.length > 0) {
          selectCategory(defaultCategory);
          currentPlatform = defaultPlatform;
          updateBrowserOptions();
          populateProfiles(defaultCategory, defaultPlatform, null);
          selectProfile(defaultCategory, defaultPlatform, 0, null);
        }
      }
    }

    touchToggle.checked = false;
    touchPointsInput.value = 0;
    touchControls.classList.remove('visible');
    touchControls.style.display = 'none';
    if (geoToggle) {
      geoToggle.checked = false;
      if (geoControls) {
        geoControls.classList.remove('visible');
        geoControls.style.display = 'none';
      }
    }
    jsBlockToggle.checked = false;
    jsProtectToggle.checked = true;
    if (webAuthnSpoofToggle) {
      webAuthnSpoofToggle.checked = true;
      if (webAuthnControls) webAuthnControls.style.display = 'block';
    }
    if (webAuthnModeSelect) webAuthnModeSelect.value = 'harmonized';
    if (safetyNetSpoofToggle) safetyNetSpoofToggle.checked = true;
    if (rtcProtectToggle) rtcProtectToggle.checked = true;
    if (ghostModeToggle) {
      ghostModeToggle.checked = false;
      if (ghostControls) ghostControls.style.display = 'none';
      if (ghostInterval) ghostInterval.value = 15;
    }

    localHardwarePrefs = { cores: null, memory: null, webglPreset: '', screenPreset: '', arch: 'auto' };
    const defaultWinVariant = profilesData?.desktop?.platforms?.windows?.variants?.[0];
    const cleanDefaultUA = (defaultWinVariant && defaultWinVariant.ua) || '';
    const resetData = {
      selectedUA: cleanDefaultUA,
      customUA: cleanDefaultUA,
      uaSpoofEnabled: true,
      activeCategory: 'desktop',
      maxTouchPoints: 0,
      touchSpoofEnabled: false,
      jsBlockEnabled: false,
      jsProtectEnabled: true,
      webAuthnSpoofEnabled: true,
      webAuthnMode: 'harmonized',
      safetyNetSpoofEnabled: true,
      peripheralsShieldEnabled: true,
      webrtcPreventLeakEnabled: true,
      ghostModeEnabled: false,
      ghostInterval: 15,
      geoSpoofEnabled: false,
      geoPresetValue: '40.7128,-74.0060',
      geoCoords: { lat: 40.7128, lng: -74.0060 },
      applyScope: 'all',
      identityBundle: (globalThis.MorphIdentity && cleanDefaultUA && globalThis.MorphIdentity.buildBundle(cleanDefaultUA, 'desktop')) || null,
      customHardwareCores: null,
      customDeviceMemory: null,
      customWebglPreset: '',
      customScreenPreset: '',
      customArch: 'auto',
      siteIdentities: {}
    };
    updateHardwareStrip(resetData);

    // Sync default UA input cleanly
    customUAInput.value = cleanDefaultUA;

    if (browser && browser.runtime && browser.runtime.sendMessage) {
      try {
        browser.runtime.sendMessage({
          type: 'set-settings',
          data: resetData
        }, () => {
          showStatus('Settings reset to default');
        });
      } catch (error) {
        console.error('Failed to reset settings:', error);
        showStatus('Failed to reset settings', 'error');
      }
    } else {
      showStatus('Settings reset to default');
    }
  }

  // Advanced Settings
  function openAdvancedSettings(e) {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    const targetUrl = (browser && browser.runtime && browser.runtime.getURL)
      ? browser.runtime.getURL('advanced-settings.html')
      : 'advanced-settings.html';

    // 1. Try native options page
    if (browser && browser.runtime && browser.runtime.openOptionsPage) {
      try {
        browser.runtime.openOptionsPage(() => {
          if (browser.runtime.lastError) {
            fallbackOpenSettings(targetUrl);
          }
        });
        return;
      } catch (err) { }
    }

    fallbackOpenSettings(targetUrl);
  }

  function fallbackOpenSettings(targetUrl) {
    if (browser && browser.tabs && browser.tabs.create) {
      try {
        browser.tabs.create({ url: targetUrl });
        return;
      } catch (err) { }
    }
    try {
      window.open(targetUrl, '_blank');
    } catch (err) {
      window.location.href = targetUrl;
    }
  }

  // Event Listeners
  const NON_PROFILE_FORM_CONTROLS = new Set([
    'domain-block-input', 'shield-mode', 'setup-select', 'dns-provider-select',
    'dns-custom-endpoint', 'adblock-toggle', 'popup-import-file',
    'proxyium-node-select', 'browser-proxy-toggle', 'profile-search', 'popup-rule-global'
  ]);
  form.addEventListener('change', (e) => {
    if (e && e.target && NON_PROFILE_FORM_CONTROLS.has(e.target.id)) return;
    if (isInitialized) {
      saveSettings();
    }
  });

  resetBtn.addEventListener('click', (e) => {
    e.preventDefault();
    resetSettings();
  });

  if (settingsBtn) {
    settingsBtn.addEventListener('click', openAdvancedSettings);
  }

  // Custom UA input changes
  customUAInput.addEventListener('input', () => {
    // Clear profile selection when user types custom UA
    if (customUAInput.value.trim() && selectedProfile) {
      profileSelect.value = '';
      selectedProfile = null;
    }
  });


  // Initialize Extension
  function init() {
    initTheme();

    // Check if profiles data is available
    if (!profilesData || Object.keys(profilesData).length === 0) {
      console.warn('[MorphAgent] Profiles data not available yet');
    } else {
      initDeviceCards();
      initTouchControls();
    }

    // Query active tab and check for threats
    if (browser && browser.tabs && browser.tabs.query) {
      try {
        browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs && tabs[0] && tabs[0].url && !tabs[0].url.startsWith('chrome://')) {
            try {
              const url = new URL(tabs[0].url);
              const hostname = url.hostname;
              const threatBanner = document.getElementById('threat-banner');
              const threatDetails = document.getElementById('threat-details');

              if (browser.storage && browser.storage.local) {
                browser.storage.local.get(['threatLogs'], (res) => {
                  const logs = (res && res.threatLogs) ? res.threatLogs : [];
                  const recentThreats = logs.filter(log => log.domain === hostname && (Date.now() - log.timestamp < 15 * 60 * 1000));
                  if (recentThreats.length > 0 && threatBanner && threatDetails) {
                    threatBanner.style.display = 'flex';
                    const types = [...new Set(recentThreats.map(t => t.type))];
                    threatDetails.textContent = types.slice(0, 3).join(', ') + (types.length > 3 ? '...' : '');

                    // Color code the banner based on volume
                    if (recentThreats.length > 10) {
                      threatBanner.style.backgroundColor = 'rgba(255, 0, 0, 0.15)';
                      threatBanner.style.borderColor = 'rgba(255, 0, 0, 0.4)';
                      threatBanner.querySelector('.threat-text strong').textContent = 'High Threat Detected';
                    }
                  }
                });
              }
            } catch (e) { }
          }
        });
      } catch (e) { }
    }

    // Load saved settings
    setTimeout(async () => {
      try {
        const stored = await browser.storage.local.get('forkedProfiles');
        forkedProfiles = Array.isArray(stored.forkedProfiles) ? stored.forkedProfiles : [];
      } catch { forkedProfiles = []; }
      try { await loadCustomLocations(); } catch (error) { console.warn('Could not load custom locations:', error); }
      loadSettings();
    }, 50);
  }

  const shieldModeSelect = document.getElementById('shield-mode');
  if (shieldModeSelect) {
    shieldModeSelect.addEventListener('change', (e) => {
      e.stopPropagation();
      const strict = shieldModeSelect.value === 'strict';
      browser.storage.local.set({
        shieldMode: strict ? 'strict' : 'balanced',
        filtersState: [
          { id: 'adblocking', subfilters: [{ id: 'ads', enabled: true }] },
          { id: 'privacy', subfilters: [{ id: 'trackers', enabled: true }] },
          { id: 'security', subfilters: [{ id: 'miners', enabled: true }] },
          { id: 'social', subfilters: [{ id: 'social', enabled: strict }] },
          { id: 'annoyances', subfilters: [{ id: 'annoyances', enabled: strict }] },
          { id: 'shared-services', subfilters: [{ id: 'shared-services', enabled: strict }] }
        ]
      }).then(() => {
        if (browser.runtime && browser.runtime.sendMessage) {
          const pending = browser.runtime.sendMessage({ type: 'reload-dnr-rules' });
          if (pending && pending.catch) pending.catch(() => {});
        }
        showStatus(strict ? 'Shield: Strict mode' : 'Shield: Balanced mode');
      }).catch(() => {});
    });
  }

  const setupSelect = document.getElementById('setup-select');
  function fillSetups(list) {
    if (!setupSelect) return;
    setupSelect.innerHTML = '<option value="">Switch setup...</option>';
    (list || []).forEach(item => {
      const option = document.createElement('option');
      option.value = String(item.id);
      const cores = !item.customHardwareCores || item.customHardwareCores === 'auto' ? 'Auto CPU' : `${item.customHardwareCores} cores`;
      const memory = !item.customDeviceMemory || item.customDeviceMemory === 'auto' ? 'Auto RAM' : `${item.customDeviceMemory} GB`;
      option.textContent = `${item.name} · ${cores} · ${memory}`;
      setupSelect.appendChild(option);
    });
  }
  if (browser.storage && browser.storage.local) {
    browser.storage.local.get(['setups', 'seenRelease'], res => {
      fillSetups(res.setups);
      const note = document.getElementById('release-note');
      if (note && res.seenRelease !== '5.0.2') note.hidden = false;
    });
  }
  const dismissRelease = document.getElementById('release-note-dismiss');
  if (dismissRelease) {
    dismissRelease.addEventListener('click', () => {
      const note = document.getElementById('release-note');
      if (note) note.hidden = true;
      browser.storage.local.set({ seenRelease: '5.0.2' });
    });
  }
  if (setupSelect) {
    setupSelect.addEventListener('change', () => {
      const id = setupSelect.value;
      if (!id) return;
      browser.storage.local.get('setups', res => {
        const setup = (res.setups || []).find(item => String(item.id) === id);
        setupSelect.value = '';
        if (!setup) return;
        if (setup.uiState && setup.uiState.category) {
          const { category, platform, browserType, profileIndex } = setup.uiState;
          selectCategory(category);
          if (platform) {
            currentPlatform = platform;
            platformSelect.value = platform;
            updateBrowserOptions();
            if (browserType) { currentBrowser = browserType; browserSelect.value = browserType; }
            populateProfiles(category, platform, browserType || null);
            if (profileIndex !== null && profileIndex !== undefined) selectProfile(category, platform, profileIndex, browserType || null, setup.selectedUA || '');
          }
        }
        if (setup.selectedUA) customUAInput.value = setup.selectedUA;
        if (touchToggle) { touchToggle.checked = !!setup.touchSpoofEnabled; if (touchControls) touchControls.style.display = touchToggle.checked ? 'block' : 'none'; }
        if (touchPointsInput) touchPointsInput.value = setup.maxTouchPoints || 0;
        if (geoToggle) geoToggle.checked = !!setup.geoSpoofEnabled;
        if (adblockToggle) adblockToggle.checked = setup.adBlockEnabled !== false;
        if (shieldModeSelect) shieldModeSelect.value = setup.shieldMode === 'strict' ? 'strict' : 'balanced';
        setupHardware = { cores: setup.customHardwareCores, memory: setup.customDeviceMemory };
        if (isInitialized) saveSettings();
      });
    });
  }

  const domainBlockBtn = document.getElementById('domain-block-btn');
  const domainBlockInput = document.getElementById('domain-block-input');
  if (domainBlockBtn && domainBlockInput) {
    domainBlockBtn.addEventListener('click', async () => {
      const website = normalizeHost(domainBlockInput.value);
      if (!website) { showStatus('Enter a valid domain', 'error'); return; }
      try {
        const stored = await browser.storage.local.get('customBlockedDomains');
        const list = Array.isArray(stored.customBlockedDomains) ? stored.customBlockedDomains : [];
        if (list.includes(website)) { showStatus('Already in blocklist', 'error'); return; }
        if (list.length >= 500) { showStatus('Domain blocklist full', 'error'); return; }
        await browser.storage.local.set({ customBlockedDomains: [website, ...list] });
        if (browser.runtime && browser.runtime.sendMessage) {
          await browser.runtime.sendMessage({ type: 'reload-dnr-rules' }).catch(() => {});
        }
        domainBlockInput.value = '';
        await refreshSiteShield();
        showStatus(`Blocked ${website}`);
      } catch {
        showStatus('Failed to block domain', 'error');
      }
    });
  }

  const popupExport = document.getElementById('popup-export');
  const popupImport = document.getElementById('popup-import');
  const popupImportFile = document.getElementById('popup-import-file');
  if (popupExport) {
    popupExport.addEventListener('click', async () => {
      const { snapshot } = await import('./configuration.mjs');
      const settings = await snapshot(browser);
      settings.exportedAt = new Date().toISOString();
      const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `morphagent-settings-${settings.exportedAt.slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showStatus('Saved');
    });
  }
  if (popupImport && popupImportFile) {
    popupImport.addEventListener('click', () => popupImportFile.click());
    popupImportFile.addEventListener('change', () => {
      const file = popupImportFile.files && popupImportFile.files[0];
      popupImportFile.value = '';
      if (!file) return;
      if (file.size > 1024 * 1024) { showStatus('File is too large'); return; }
      file.text().then(async text => {
        const { applyConfiguration } = await import('./configuration.mjs');
        await applyConfiguration(browser, JSON.parse(text));
        showStatus('Saved');
        loadSettings();
      }).catch(error => showStatus(error.message || 'Import failed'));
    });
  }

  // Start Popup Enhancements: Collapsible Accordions, Profile Search/Pins, Active-Tab Status & Persona Isolation
  function initEnhancedPopupControls() {
    const searchInput = document.getElementById('profile-search');
    const searchResults = document.getElementById('profile-search-results');
    const pinBtn = document.getElementById('pin-profile-btn');
    const pinnedStrip = document.getElementById('pinned-profiles-strip');
    const isolateBtn = document.getElementById('btn-isolate-tab-persona');
    const tabHostEl = document.getElementById('popup-tab-host');
    const tabStateEl = document.getElementById('popup-tab-state');
    const tabJumpBtn = document.getElementById('popup-tab-jump');
    const stealthCountEl = document.getElementById('stealth-active-count');

    const updateStealthCount = () => {
      if (!stealthCountEl) return;
      const ids = ['ua-spoof-toggle', 'touch-toggle', 'js-block-toggle', 'js-protect-toggle', 'webauthn-spoof-toggle', 'safetynet-spoof-toggle', 'geo-toggle', 'rtc-protect-toggle', 'ghost-mode-toggle'];
      const active = ids.filter(id => document.getElementById(id)?.checked).length;
      stealthCountEl.textContent = `${active}/${ids.length} On`;
    };
    updateStealthCount();
    form.addEventListener('change', updateStealthCount);

    // Collapsible sections (persisted in storage.local popupCollapsedGroups)
    const collapseBtns = document.querySelectorAll('.section-collapse-btn[data-collapse]');
    if (browser?.storage?.local) {
      browser.storage.local.get('popupCollapsedGroups', res => {
        const collapsed = (res && res.popupCollapsedGroups && typeof res.popupCollapsedGroups === 'object') ? res.popupCollapsedGroups : {};
        collapseBtns.forEach(btn => {
          const sec = document.getElementById(btn.dataset.collapse);
          const isCollapsed = !!collapsed[btn.dataset.collapse];
          if (sec) sec.classList.toggle('is-collapsed', isCollapsed);
          btn.setAttribute('aria-expanded', String(!isCollapsed));
        });
      });
    }
    collapseBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.collapse;
        const sec = document.getElementById(id);
        if (!sec) return;
        const nextCollapsed = !sec.classList.contains('is-collapsed');
        sec.classList.toggle('is-collapsed', nextCollapsed);
        btn.setAttribute('aria-expanded', String(!nextCollapsed));
        if (browser?.storage?.local) {
          browser.storage.local.get('popupCollapsedGroups', res => {
            const collapsed = (res && res.popupCollapsedGroups && typeof res.popupCollapsedGroups === 'object') ? { ...res.popupCollapsedGroups } : {};
            if (nextCollapsed) collapsed[id] = true;
            else delete collapsed[id];
            browser.storage.local.set({ popupCollapsedGroups: collapsed });
          });
        }
      });
    });

    // Build flat searchable profile index from window.profiles structured catalog
    const flatProfiles = [];
    if (profilesData && typeof profilesData === 'object') {
      Object.entries(profilesData).forEach(([cat, catObj]) => {
        const plats = catObj && catObj.platforms ? catObj.platforms : {};
        Object.entries(plats).forEach(([platKey, platObj]) => {
          const list = Array.isArray(platObj.variants) ? platObj.variants : [];
          list.forEach((p, idx) => {
            const label = p.name || p.title || 'Profile';
            const browserTag = p.browser || (/Firefox|FxiOS/i.test(p.ua || '') ? 'firefox' : /Edg/i.test(p.ua || '') ? 'edge' : /Safari/i.test(p.ua || '') && !/Chrome|CriOS/i.test(p.ua || '') ? 'safari' : 'chrome');
            flatProfiles.push({
              cat,
              plat: platKey,
              platName: platObj.name || platKey,
              title: label,
              browser: browserTag,
              ua: p.ua || '',
              index: idx,
              haystack: `${cat} ${platObj.name || platKey} ${label} ${browserTag} ${p.ua || ''}`.toLowerCase()
            });
          });
        });
      });
    }

    const applySearchItem = (item) => {
      if (!item) return;
      selectCategory(item.cat);
      currentPlatform = item.plat;
      if (platformSelect) platformSelect.value = item.plat;
      updateBrowserOptions();
      const targetBrowser = item.browser || 'all';
      if (browserSelect) {
        currentBrowser = targetBrowser;
        browserSelect.value = targetBrowser;
      }
      populateProfiles(item.cat, item.plat, currentBrowser);
      const filteredIdx = flatProfiles.filter(p => p.cat === item.cat && p.plat === item.plat && (currentBrowser === 'all' || p.browser === currentBrowser))
        .findIndex(p => p.ua === item.ua);
      selectProfile(item.cat, item.plat, filteredIdx >= 0 ? filteredIdx : 0, currentBrowser, item.ua);
      customUAInput.value = item.ua;
      if (isInitialized) saveSettings();
      if (searchResults) searchResults.hidden = true;
      if (searchInput) searchInput.value = '';
      showStatus(`Selected ${item.title}`);
    };

    if (searchInput && searchResults) {
      searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        if (!q) { searchResults.hidden = true; searchResults.replaceChildren(); return; }
        const matches = flatProfiles.filter(item => item.haystack.includes(q)).slice(0, 12);
        searchResults.replaceChildren();
        if (!matches.length) {
          const empty = document.createElement('div');
          empty.className = 'profile-search-item';
          empty.textContent = 'No matching profiles';
          searchResults.appendChild(empty);
        } else {
          matches.forEach(item => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'profile-search-item';
            const left = document.createElement('span');
            left.textContent = item.title;
            const right = document.createElement('small');
            right.textContent = `${item.cat} · ${item.platName}`;
            btn.append(left, right);
            btn.addEventListener('click', () => applySearchItem(item));
            searchResults.appendChild(btn);
          });
        }
        searchResults.hidden = false;
      });
      document.addEventListener('click', (ev) => {
        if (!searchResults.contains(ev.target) && ev.target !== searchInput) searchResults.hidden = true;
      });
    }

    // Pinned favorite profiles strip
    const renderPinned = (pins = []) => {
      if (!pinnedStrip) return;
      pinnedStrip.replaceChildren();
      if (!pins.length) { pinnedStrip.hidden = true; return; }
      pinnedStrip.hidden = false;
      pins.forEach(pin => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'pinned-profile-chip' + (customUAInput.value.trim() === pin.ua ? ' active' : '');
        const label = document.createElement('span');
        label.textContent = pin.label || 'Pinned';
        const unpin = document.createElement('span');
        unpin.className = 'pinned-profile-unpin';
        unpin.textContent = '×';
        unpin.title = 'Unpin';
        unpin.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const next = pins.filter(p => p.ua !== pin.ua);
          browser.storage.local.set({ pinnedProfiles: next }, () => renderPinned(next));
        });
        chip.append(label, unpin);
        chip.addEventListener('click', () => {
          const found = flatProfiles.find(f => f.ua === pin.ua);
          if (found) applySearchItem(found);
          else {
            if (pin.cat) selectCategory(pin.cat);
            customUAInput.value = pin.ua;
            if (isInitialized) saveSettings();
          }
          renderPinned(pins);
        });
        pinnedStrip.appendChild(chip);
      });
    };

    if (browser?.storage?.local) {
      browser.storage.local.get('pinnedProfiles', res => renderPinned((res && Array.isArray(res.pinnedProfiles)) ? res.pinnedProfiles : []));
    }
    if (pinBtn) {
      pinBtn.addEventListener('click', () => {
        const ua = customUAInput.value.trim();
        if (!ua) { showStatus('Select a profile first', 'error'); return; }
        const matched = flatProfiles.find(f => f.ua === ua);
        const label = (matched && matched.title) || (selectedProfile && selectedProfile.title) || ua.slice(0, 22);
        browser.storage.local.get('pinnedProfiles', res => {
          const current = (res && Array.isArray(res.pinnedProfiles)) ? res.pinnedProfiles : [];
          const exists = current.some(p => p.ua === ua);
          const next = exists ? current.filter(p => p.ua !== ua) : [{ label, ua, cat: currentCategory || 'desktop' }, ...current].slice(0, 8);
          browser.storage.local.set({ pinnedProfiles: next }, () => {
            renderPinned(next);
            showStatus(exists ? 'Profile unpinned' : 'Pinned profile');
          });
        });
      });
    }

    // Active-tab live status pill + Tab Persona isolation button
    let activeTabInfo = null;
    const refreshTabStatus = () => {
      if (!browser?.tabs?.query) return;
      browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tab = tabs && tabs[0];
        activeTabInfo = tab || null;
        if (!tab || !tab.url || !/^https?:/i.test(tab.url)) {
          if (tabHostEl) tabHostEl.textContent = 'Browser Page';
          if (tabStateEl) tabStateEl.textContent = 'Global';
          if (isolateBtn) isolateBtn.disabled = true;
          return;
        }
        let hostname = '';
        try { hostname = new URL(tab.url).hostname.toLowerCase(); } catch {}
        if (tabHostEl) tabHostEl.textContent = hostname || 'Active Tab';
        if (isolateBtn) isolateBtn.disabled = false;
        browser.storage.local.get(['tabPersonas'], localRes => {
          const personas = (localRes && localRes.tabPersonas) || {};
          const persona = personas[String(tab.id)];
          if (persona) {
            if (tabStateEl) { tabStateEl.textContent = 'Tab Persona'; tabStateEl.className = 'badge badge-ultimate popup-tab-state'; }
            if (isolateBtn) isolateBtn.textContent = 'Clear Tab Persona';
            return;
          }
          if (isolateBtn) isolateBtn.textContent = 'Isolate This Tab (Persona)';
          browser.storage.sync.get(['websiteRules', 'blockList', 'whiteList', 'listMode'], syncRes => {
            const listMode = syncRes.listMode || 'blacklist';
            const inBlock = (syncRes.blockList || []).some(b => b.website && (hostname === b.website || hostname.endsWith('.' + b.website)));
            const inWhite = (syncRes.whiteList || []).some(w => w.website && (hostname === w.website || hostname.endsWith('.' + w.website)));
            const rule = (syncRes.websiteRules || []).find(r => r.website === '*' || (r.website && (hostname === r.website || hostname.endsWith('.' + r.website))));
            if ((listMode === 'blacklist' && inBlock) || (listMode === 'whitelist' && !inWhite)) {
              if (tabStateEl) { tabStateEl.textContent = 'Bypassed'; tabStateEl.className = 'badge badge-ultimate popup-tab-state'; }
            } else if (rule) {
              if (tabStateEl) { tabStateEl.textContent = `Rule`; tabStateEl.className = 'badge popup-tab-state'; }
            } else {
              if (tabStateEl) { tabStateEl.textContent = 'Global'; tabStateEl.className = 'badge badge-recommended popup-tab-state'; }
            }
          });
        });
      });
    };
    refreshTabStatus();
    document.addEventListener('morph-popup-scope-updated', refreshTabStatus);

    if (tabJumpBtn) {
      tabJumpBtn.addEventListener('click', () => {
        const openRulesForHost = (host) => {
          const cleanHost = String(host || '').trim().toLowerCase();
          const base = browser?.runtime?.getURL ? browser.runtime.getURL('advanced-settings.html') : 'advanced-settings.html';
          const targetUrl = cleanHost
            ? `${base}?site=${encodeURIComponent(cleanHost)}#section-rules`
            : `${base}#section-rules`;
          fallbackOpenSettings(targetUrl);
        };
        if (activeTabInfo && activeTabInfo.url && /^https?:/i.test(activeTabInfo.url)) {
          try {
            openRulesForHost(new URL(activeTabInfo.url).hostname);
            return;
          } catch {}
        }
        if (browser?.tabs?.query) {
          browser.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const tab = tabs && tabs[0];
            let host = '';
            try { if (tab && tab.url && /^https?:/i.test(tab.url)) host = new URL(tab.url).hostname; } catch {}
            openRulesForHost(host);
          });
          return;
        }
        openRulesForHost('');
      });
    }

    if (isolateBtn) {
      isolateBtn.addEventListener('click', async () => {
        if (!activeTabInfo || !activeTabInfo.id) { showStatus('Open an http(s) tab first', 'error'); return; }
        const st = await new Promise(resolve => browser.storage.local.get('tabPersonas', resolve));
        const hasPersona = !!(st && st.tabPersonas && st.tabPersonas[String(activeTabInfo.id)]);
        if (hasPersona) {
          await browser.runtime.sendMessage({ type: 'set-tab-persona', data: { tabId: activeTabInfo.id, persona: null, reload: true } });
          showStatus('Tab persona cleared');
        } else {
          const ua = customUAInput.value.trim();
          const { buildBundle } = await import('./identity.mjs');
          const bundle = buildBundle(ua, currentCategory || 'desktop');
          await browser.runtime.sendMessage({
            type: 'set-tab-persona',
            data: {
              tabId: activeTabInfo.id,
              reload: true,
              persona: {
                ua,
                category: currentCategory || 'desktop',
                label: `${currentCategory || 'desktop'} · ${(selectedProfile && (selectedProfile.name || selectedProfile.title)) || ua.slice(0, 24)}`,
                touchPoints: touchToggle && touchToggle.checked ? (Number(touchPointsInput && touchPointsInput.value) || 0) : 0,
                identityBundle: bundle,
                cores: bundle ? bundle.cores : null,
                memory: bundle ? bundle.memory : null,
                geoCoords: geoToggle && geoToggle.checked ? { lat: Number(geoLat.value) || 0, lng: Number(geoLng.value) || 0 } : null
              }
            }
          });
          showStatus('Isolated persona applied to tab');
        }
        refreshTabStatus();
      });
    }
  }

  // Start the extension
  init();
  initEnhancedPopupControls();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startPopup);
} else {
  startPopup();
}