(function () {
  if (window.__MORPH_INJECTED__) return;
  window.__MORPH_INJECTED__ = true;

  try {
    let isSettingsLoaded = false;
    const pendingCalls = [];
    const pendingWatches = [];

    // Wait for extension-owned preferences. Page storage may be stale or modified by the site.
    window.__MORPH_SYNC_LOADED = isSettingsLoaded;
    window.__MORPH_AGENT_SETTINGS__ = {};
    window.__MORPH_FLAGS__ = {};
    window.__MORPH_ACTIVE_HARDWARE__ = { ua: '', cores: 0, memory: 0, languages: [], screen: null, webgl: null, webgpu: null, arch: '' };

    const nativeToString = Function.prototype.toString;
    const spoofedFuncNames = new Map();
    const cloak = (fn, name) => {
      if (typeof fn === 'function') {
        spoofedFuncNames.set(fn, name !== undefined ? name : (fn.name || ''));
      }
      return fn;
    };
    const safeToString = function toString() {
      if (spoofedFuncNames.has(this)) {
        const n = spoofedFuncNames.get(this);
        return n ? `function ${n}() { [native code] }` : 'function () { [native code] }';
      }
      return nativeToString.apply(this, arguments);
    };
    spoofedFuncNames.set(safeToString, 'toString');
    try { Function.prototype.toString = safeToString; } catch (e) { }

    const defineNativeGetter = (target, prop, getter) => {
      if (!target) return;
      try {
        cloak(getter, `get ${prop}`);
        Object.defineProperty(target, prop, { get: getter, enumerable: true, configurable: true });
      } catch (e) { }
    };

    const lastThreatAt = new Map();
    const emitThreat = (type, details = '') => {
      try {
        const now = Date.now();
        const prev = lastThreatAt.get(type) || 0;
        if (now - prev < 5000) return;
        lastThreatAt.set(type, now);
        const actionMap = {
          'Canvas DataURL': 'Cryptographic sub-pixel noise injected into toDataURL()',
          'Canvas Pixel Read': 'Noise matrix applied to getImageData() / toBlob()',
          'Canvas Font Metrics': 'Micro-jitter applied to TextMetrics measurements',
          'WebGL Parameter': 'Masked UNMASKED_RENDERER_WEBGL & Vendor strings',
          'WebGL Pixel Read': 'Pixel readback buffer scrambled with noise',
          'Audio Analyser': 'Frequency micro-jitter applied to AnalyserNode',
          'Battery API': 'Static 85% discharging level returned',
          'Timing (performance.now)': 'Spectre-mitigating micro-jitter added',
          'Clipboard Read': 'Silent rejection (NotAllowedError returned)',
          'DRM Access': 'Proprietary KeySystems blocked to conceal OS',
          'ClientRects': 'Sub-pixel bounding box layout jitter added',
          'WebAuthn Probe': 'Platform authenticator capabilities normalized/masked',
          'SafetyNet / Integrity': 'Environment attestation and webdriver probes concealed',
          'Hardware Peripherals': 'USB/HID/Bluetooth/Serial hardware APIs masked'
        };
        window.dispatchEvent(new CustomEvent('morph-threat-detected', {
          detail: {
            type,
            domain: window.location.hostname || 'localhost',
            actionTaken: actionMap[type] || 'Protected by MorphAgent Stealth Matrix',
            details: details || '',
            timestamp: now
          }
        }));
      } catch (e) { }
    };

    function snapHardware(value, steps) {
      return steps.reduce((best, item) => Math.abs(item - value) < Math.abs(best - value) ? item : best, steps[0]);
    }

    function applyStealthSettings(s) {
      if (!s) return;
      window.__MORPH_FLAGS__ = s;
      if (window.location.hostname && (window.location.hostname === 'proxyium.com' || window.location.hostname.endsWith('.proxyium.com'))) {
        s.touchSpoofEnabled = false;
        s.geoSpoofEnabled = false;
      }
      const uaSpoofEnabled = s.uaSpoofEnabled !== false;
      const ua = s.selectedUA || '';
      const activeUA = (uaSpoofEnabled && ua) ? ua : (navigator.userAgent || '');
      const isMobile = activeUA ? /Android|iPhone|iPad|iPod|Mobile/i.test(activeUA) : false;

      // Tracking Protection: Global Privacy Control & Do Not Track Signals
      if (s.sendDntGpcEnabled !== false) {
        try {
          if (!('globalPrivacyControl' in navigator)) {
            Object.defineProperty(navigator, 'globalPrivacyControl', {
              value: true,
              configurable: true,
              enumerable: true
            });
          }
          Object.defineProperty(navigator, 'doNotTrack', {
            value: '1',
            configurable: true,
            enumerable: true
          });
          Object.defineProperty(window, 'doNotTrack', {
            value: '1',
            configurable: true,
            enumerable: true
          });
        } catch (e) { }
      }

      // Tracking Protection: Hide Search Query in document.referrer
      if (s.hideSearchQueriesEnabled !== false) {
        try {
          const ref = document.referrer;
          if (ref && (ref.includes('google.') || ref.includes('bing.') || ref.includes('yahoo.') || ref.includes('yandex.') || ref.includes('duckduckgo.'))) {
            const refUrl = new URL(ref);
            const sanitizedReferrer = `${refUrl.protocol}//${refUrl.hostname}/`;
            Object.defineProperty(document, 'referrer', {
              get: () => sanitizedReferrer,
              configurable: true
            });
          }
        } catch (e) { }
      }

      // Tracking Protection: Clean URL tracking parameters from page address bar
      if (s.removeTrackingParamsEnabled !== false) {
        try {
          const cleanTrackingParams = () => {
            const url = new URL(window.location.href);
            const trackingParams = [
              'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
              'fbclid', 'gclid', 'gbraid', 'wbraid', 'msclkid', 'mc_eid', 'yclid',
              '_hsenc', '_openstat', 'igshid', 'dclid', 'twclid',
              'wickedid', 'sc_clid', 'matomo_campaign', 'pk_campaign', 'gad_source'
            ];
            let changed = false;
            trackingParams.forEach(p => {
              if (url.searchParams.has(p)) {
                url.searchParams.delete(p);
                changed = true;
              }
            });
            if (changed) {
              window.history.replaceState(window.history.state, '', url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '') + url.hash);
            }
          };
          cleanTrackingParams();
          const origPushState = history.pushState;
          if (origPushState && !window.__MORPH_HISTORY_WRAPPED__) {
            window.__MORPH_HISTORY_WRAPPED__ = true;
            history.pushState = function () {
              const res = origPushState.apply(this, arguments);
              cleanTrackingParams();
              return res;
            };
          }
        } catch (e) { }
      }

      let resolvedUaDataSpec = null;
      // User Agent & Navigator Platform Spoofing
      if (uaSpoofEnabled && ua) {
        const getPlatform = (str) => {
          if (str.includes('iPhone')) return 'iPhone';
          if (str.includes('iPad')) return 'iPad';
          if (str.includes('Android')) return 'Linux armv8l';
          if (str.includes('Windows')) return 'Win32';
          if (str.includes('Macintosh') || str.includes('Mac OS X')) return 'MacIntel';
          if (str.includes('Linux')) return 'Linux x86_64';
          return 'Win32';
        };

        const getVendor = (str) => {
          if (str.includes('Safari') && !/(?:Chrome|Chromium|Edg|EdgA|OPR)\//.test(str)) return 'Apple Computer, Inc.';
          if (str.includes('Firefox') || str.includes('FxiOS')) return '';
          return 'Google Inc.';
        };

        const getOscpu = (str) => {
          if (str.includes('Windows NT 10.0')) return 'Windows NT 10.0; Win64; x64';
          if (str.includes('Macintosh') || str.includes('Mac OS X')) return 'Intel Mac OS X 10.15';
          if (str.includes('Android')) return 'Linux armv8l';
          if (str.includes('Linux')) return 'Linux x86_64';
          return 'Windows NT 10.0; Win64; x64';
        };

        defineNativeGetter(Navigator.prototype, 'userAgent', () => ua);
        defineNativeGetter(Navigator.prototype, 'appVersion', () => ua.replace(/^Mozilla\//, ''));
        defineNativeGetter(Navigator.prototype, 'platform', () => getPlatform(ua));
        defineNativeGetter(Navigator.prototype, 'vendor', () => getVendor(ua));
        if (ua.includes('Firefox')) {
          defineNativeGetter(Navigator.prototype, 'oscpu', () => getOscpu(ua));
        }

        let brandName = 'Google Chrome';
        let majorVer = '145';
        let fullVer = '145.0.0.0';
        let osName = 'Windows';

        if (/(?:Edg|EdgA)\/([0-9.]+)/.test(ua)) {
          brandName = 'Microsoft Edge';
          const m = ua.match(/(?:Edg|EdgA)\/([0-9.]+)/);
          if (m) { fullVer = m[1]; majorVer = fullVer.split('.')[0]; }
        } else if (/OPR\/([0-9.]+)/.test(ua)) {
          brandName = 'Opera';
          const m = ua.match(/OPR\/([0-9.]+)/);
          if (m) { fullVer = m[1]; majorVer = fullVer.split('.')[0]; }
        } else if (ua.includes('Chrome')) {
          brandName = 'Google Chrome';
          const m = ua.match(/Chrome\/([0-9.]+)/);
          if (m) { fullVer = m[1]; majorVer = fullVer.split('.')[0]; }
        } else if (ua.includes('Firefox')) {
          brandName = 'Mozilla Firefox';
          const m = ua.match(/Firefox\/([0-9.]+)/);
          if (m) { fullVer = m[1]; majorVer = fullVer.split('.')[0]; }
        }

        if (ua.includes('Windows')) osName = 'Windows';
        else if (ua.includes('iPhone') || ua.includes('iPad')) osName = 'iOS';
        else if (ua.includes('Mac OS X') || ua.includes('Macintosh')) osName = 'macOS';
        else if (ua.includes('Android')) osName = 'Android';
        else if (ua.includes('CrOS')) osName = 'Chrome OS';
        else if (ua.includes('Linux')) osName = 'Linux';

        const brands = [
          { brand: 'Not(A:Brand', version: '99' },
          { brand: 'Chromium', version: majorVer },
          { brand: brandName, version: majorVer }
        ];

        const fullVersionList = [
          { brand: 'Not(A:Brand', version: '99.0.0.0' },
          { brand: 'Chromium', version: fullVer },
          { brand: brandName, version: fullVer }
        ];

        const isChromiumUA = /(?:Chrome|Chromium|Edg|EdgA|OPR)\//.test(ua) && !/CriOS|FxiOS/.test(ua);
        const resolvedArch = (s.customArch && s.customArch !== 'auto')
          ? s.customArch
          : (s.identityBundle && (s.identityBundle.arch || s.identityBundle.architecture)) || (/Android|iPhone|iPad|arm|aarch/i.test(ua) ? 'arm' : 'x86');
        const resolvedBitness = /arm64|aarch64|Win64|x64|x86_64|Intel Mac/i.test(ua) || resolvedArch === 'arm' ? '64' : '64';
        const winPlatVer = ua.includes('Windows NT 10.0') ? '15.0.0' : '';
        const platVer = ua.match(/Android ([\d.]+)/)?.[1]
          || winPlatVer
          || ua.match(/Mac OS X ([\d_]+)/)?.[1]?.replaceAll('_', '.')
          || '';

        const uaModel = ua.match(/Android[^;]*;\s*([^;)]+?)(?: Build\/|\))/)?.[1] || '';
        const uaIsMobile = /Android|Mobile/i.test(ua);
        const uaIsWow64 = /WOW64/.test(ua);
        const uaFormFactors = uaIsMobile ? ['Mobile'] : ['Desktop'];
        resolvedUaDataSpec = {
          isChromium: isChromiumUA,
          brands,
          fullVersionList,
          mobile: uaIsMobile,
          platform: osName,
          platformVersion: platVer,
          architecture: resolvedArch,
          bitness: resolvedBitness,
          model: uaModel,
          uaFullVersion: fullVer,
          wow64: uaIsWow64,
          formFactors: uaFormFactors
        };

        const userAgentDataObj = {
          brands,
          mobile: uaIsMobile,
          platform: osName,
          getHighEntropyValues: cloak(function getHighEntropyValues(hints) {
            const values = {
              platformVersion: platVer,
              architecture: resolvedArch,
              bitness: resolvedBitness,
              formFactors: uaFormFactors,
              model: uaModel,
              fullVersionList,
              uaFullVersion: fullVer,
              wow64: uaIsWow64
            };
            return Promise.resolve({
              brands,
              mobile: uaIsMobile,
              platform: osName,
              ...Object.fromEntries(Array.from(hints || []).filter(k => Object.hasOwn(values, k)).map(k => [k, values[k]]))
            });
          }, 'getHighEntropyValues'),
          toJSON: cloak(function toJSON() {
            return { brands, mobile: uaIsMobile, platform: osName };
          }, 'toJSON')
        };

        defineNativeGetter(Navigator.prototype, 'userAgentData', () => isChromiumUA ? userAgentDataObj : undefined);
      }

      // Touch Spoofing
      if (s.touchSpoofEnabled) {
        const maxTouchPoints = s.maxTouchPoints ?? (activeUA && /Android|iPhone|iPad/i.test(activeUA) ? 5 : 0);
        defineNativeGetter(Navigator.prototype, 'maxTouchPoints', () => maxTouchPoints);
      }

      // CSS Media Query Harmonizer — preserves browser/site dark mode by default ('auto') and aligns pointer/hover with device
      if (s.mediaQuerySpoofEnabled && window.matchMedia && !window.__MORPH_MATCHMEDIA_WRAPPED__) {
        window.__MORPH_MATCHMEDIA_WRAPPED__ = true;
        const origMatchMedia = window.matchMedia;
        const fakeMediaQueryList = (targetMatches, query, args) => {
          const nativeMql = origMatchMedia.apply(window, args);
          if (nativeMql && nativeMql.matches === targetMatches) return nativeMql;
          return {
            matches: targetMatches,
            media: query,
            onchange: null,
            addListener: function () {},
            removeListener: function () {},
            addEventListener: function () {},
            removeEventListener: function () {},
            dispatchEvent: function () { return true; }
          };
        };
        window.matchMedia = cloak(function matchMedia(query) {
          const flags = window.__MORPH_FLAGS__ || {};
          if (flags.mediaQuerySpoofEnabled && typeof query === 'string') {
            const schemePref = flags.preferredColorScheme || 'auto';
            if (query.includes('prefers-color-scheme') && (schemePref === 'dark' || schemePref === 'light')) {
              const wantsDark = schemePref === 'dark';
              const wantsQueryDark = /\bprefers-color-scheme\s*:\s*dark\b/i.test(query);
              const wantsQueryLight = /\bprefers-color-scheme\s*:\s*light\b/i.test(query);
              if (wantsQueryDark || wantsQueryLight) {
                return fakeMediaQueryList(wantsQueryDark ? wantsDark : !wantsDark, query, arguments);
              }
            }
            const hw = window.__MORPH_ACTIVE_HARDWARE__ || {};
            const isTouchDevice = flags.activeCategory === 'mobile' || flags.activeCategory === 'tablet' || !!hw.pointerCoarse || Number(flags.maxTouchPoints) > 0;
            if (/\b(?:any-)?pointer\s*:\s*coarse\b/i.test(query)) return fakeMediaQueryList(isTouchDevice, query, arguments);
            if (/\b(?:any-)?pointer\s*:\s*fine\b/i.test(query)) return fakeMediaQueryList(!isTouchDevice, query, arguments);
            if (/\b(?:any-)?hover\s*:\s*none\b/i.test(query)) return fakeMediaQueryList(isTouchDevice, query, arguments);
            if (/\b(?:any-)?hover\s*:\s*hover\b/i.test(query)) return fakeMediaQueryList(!isTouchDevice, query, arguments);
          }
          return origMatchMedia.apply(this, arguments);
        }, 'matchMedia');
      }

      // Resolve & Harmonize CPU Cores, RAM, GPU & Screen Metrics (Works out of the box and updates live)
      let resolvedCores = s.identityBundle && s.identityBundle.cores ? Number(s.identityBundle.cores) : (s.hardwareConcurrency ? Number(s.hardwareConcurrency) : 0);
      let resolvedMemory = s.identityBundle && s.identityBundle.memory ? Number(s.identityBundle.memory) : (s.deviceMemory ? Number(s.deviceMemory) : 0);

      if (!resolvedCores || !resolvedMemory) {
        if (/iPhone|iPad/i.test(activeUA)) {
          resolvedCores = resolvedCores || 6;
          resolvedMemory = resolvedMemory || 8;
        } else if (/Android/i.test(activeUA)) {
          resolvedCores = resolvedCores || 8;
          resolvedMemory = resolvedMemory || 8;
        } else if (/PlayStation|Xbox/i.test(activeUA)) {
          resolvedCores = resolvedCores || 8;
          resolvedMemory = resolvedMemory || 16;
        } else {
          resolvedCores = resolvedCores || 8;
          resolvedMemory = resolvedMemory || 16;
        }
      }

      if (s.customHardwareCores && s.customHardwareCores !== 'auto') {
        const parsedCores = Number(s.customHardwareCores);
        if (parsedCores > 0) resolvedCores = parsedCores;
      }
      if (s.customDeviceMemory && s.customDeviceMemory !== 'auto') {
        const parsedMem = Number(s.customDeviceMemory);
        if (parsedMem > 0) resolvedMemory = parsedMem;
      }

      resolvedCores = snapHardware(resolvedCores, [2, 4, 6, 8, 10, 12, 16, 24, 32, 64, 128]);
      resolvedMemory = snapHardware(resolvedMemory, [2, 4, 8, 12, 16, 32, 64, 128]);

      const isMobileOrTablet = s.activeCategory === 'mobile' || s.activeCategory === 'tablet' || (/iPhone|iPad|Android|Mobile/i.test(activeUA) && !/PlayStation|Xbox/i.test(activeUA));
      const resolvedPlatform = /iPhone/i.test(activeUA) ? 'iPhone'
        : /iPad/i.test(activeUA) ? 'iPad'
        : /Android/i.test(activeUA) ? 'Linux armv8l'
        : /Macintosh|Mac OS X/i.test(activeUA) ? 'MacIntel'
        : /Windows/i.test(activeUA) ? 'Win32'
        : /Linux|X11|CrOS/i.test(activeUA) ? 'Linux x86_64'
        : ((s.identityBundle && s.identityBundle.platform) || 'Win32');
      const hwState = {
        ua: activeUA,
        platform: resolvedPlatform,
        pointerCoarse: isMobileOrTablet,
        cores: resolvedCores,
        memory: resolvedMemory,
        languages: (s.identityBundle && s.identityBundle.languages) || [],
        screen: (s.identityBundle && s.identityBundle.screen) || null,
        webgl: (s.identityBundle && s.identityBundle.webgl) || null,
        webgpu: (s.identityBundle && s.identityBundle.webgpu) || null,
        keyboard: (s.identityBundle && Array.isArray(s.identityBundle.keyboard) && s.identityBundle.keyboard) || null,
        storageQuotaBytes: (s.identityBundle && Number(s.identityBundle.storageQuotaBytes)) || (isMobileOrTablet ? 8589934592 : 137438953472),
        arch: (s.customArch && s.customArch !== 'auto') ? s.customArch : ((s.identityBundle && (s.identityBundle.arch || s.identityBundle.architecture)) || (/arm|aarch|iPhone|iPad|Android/i.test(activeUA) ? 'arm' : 'x86')),
        uaData: resolvedUaDataSpec,
        timeZone: null
      };
      window.__MORPH_ACTIVE_HARDWARE__ = hwState;

      if (s.hardwareHarmonizeEnabled !== false) {
        defineNativeGetter(Navigator.prototype, 'hardwareConcurrency', () => window.__MORPH_ACTIVE_HARDWARE__.cores);
        defineNativeGetter(Navigator.prototype, 'deviceMemory', () => window.__MORPH_ACTIVE_HARDWARE__.memory);
      }

      // Hardware & Screen Stealth Protections
      if (s.jsProtectEnabled !== false) {
        const domainHash = Array.from(window.location.hostname || "localhost").reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 100000, 0);

        // Precision Timing Shield (Anti-Spectre)
        if (s.timingShieldEnabled !== false && !window.__MORPH_TIMING_PROTECTED && window.performance && performance.now) {
          window.__MORPH_TIMING_PROTECTED = true;
          const origNow = performance.now;
          let lastNow = 0;
          performance.now = cloak(function now() {
            if (window.__MORPH_FLAGS__.jsProtectEnabled === false || window.__MORPH_FLAGS__.timingShieldEnabled === false) {
              return origNow.call(this);
            }
            emitThreat('Timing (performance.now)');
            const val = origNow.call(this);
            const jitter = (Math.random() * 0.1) - 0.05;
            lastNow = Math.max(lastNow, val + jitter);
            return lastNow;
          }, 'now');
        }

        // Clipboard Defender
        if (s.clipboardProtectEnabled !== false && !window.__MORPH_CLIPBOARD_PROTECTED && window.navigator && navigator.clipboard) {
          window.__MORPH_CLIPBOARD_PROTECTED = true;
          if (navigator.clipboard.readText) {
            const origReadText = navigator.clipboard.readText;
            navigator.clipboard.readText = cloak(function readText() {
              if (window.__MORPH_FLAGS__.jsProtectEnabled === false || window.__MORPH_FLAGS__.clipboardProtectEnabled === false) {
                return origReadText.apply(this, arguments);
              }
              emitThreat('Clipboard Read');
              return Promise.reject(new DOMException('Read permission denied.', 'NotAllowedError'));
            }, 'readText');
          }
        }

        // Navigator Plugins & MimeTypes Spoofing
        if (window.navigator && !window.__MORPH_PLUGINS_PROTECTED) {
          window.__MORPH_PLUGINS_PROTECTED = true;
          const fakePlugin = {
            description: "Portable Document Format",
            filename: "internal-pdf-viewer",
            name: "Chrome PDF Plugin",
            length: 1,
            0: { description: "Portable Document Format", suffixes: "pdf", type: "application/x-google-chrome-pdf" }
          };
          Object.setPrototypeOf(fakePlugin, Plugin.prototype);

          const fakePluginArray = { 0: fakePlugin, length: 1, 'Chrome PDF Plugin': fakePlugin, refresh: () => { } };
          Object.setPrototypeOf(fakePluginArray, PluginArray.prototype);

          const fakeMime = { description: "Portable Document Format", suffixes: "pdf", type: "application/pdf", enabledPlugin: fakePlugin };
          Object.setPrototypeOf(fakeMime, MimeType.prototype);

          const fakeMimeArray = { 0: fakeMime, length: 1, 'application/pdf': fakeMime };
          Object.setPrototypeOf(fakeMimeArray, MimeTypeArray.prototype);

          defineNativeGetter(Navigator.prototype, 'plugins', () => fakePluginArray);
          defineNativeGetter(Navigator.prototype, 'mimeTypes', () => fakeMimeArray);
        }

        // Spoof Screen Metrics dynamically from active hardware bundle & align outer geometry
        const getScreenMetrics = () => {
          const spec = (window.__MORPH_ACTIVE_HARDWARE__ && window.__MORPH_ACTIVE_HARDWARE__.screen) || null;
          return {
            width: spec && Number.isFinite(Number(spec.width)) ? Number(spec.width) : 1920,
            height: spec && Number.isFinite(Number(spec.height)) ? Number(spec.height) : 1080,
            colorDepth: spec && Number.isFinite(Number(spec.colorDepth)) ? Number(spec.colorDepth) : 24,
            dpr: spec && Number.isFinite(Number(spec.devicePixelRatio)) ? Number(spec.devicePixelRatio) : null
          };
        };
        if (!window.__MORPH_SCREEN_PROTECTED && window.Screen) {
          window.__MORPH_SCREEN_PROTECTED = true;
          defineNativeGetter(Screen.prototype, 'width', () => getScreenMetrics().width);
          defineNativeGetter(Screen.prototype, 'height', () => getScreenMetrics().height);
          defineNativeGetter(Screen.prototype, 'availWidth', () => getScreenMetrics().width);
          defineNativeGetter(Screen.prototype, 'availHeight', () => {
            const m = getScreenMetrics();
            const hw = window.__MORPH_ACTIVE_HARDWARE__ || {};
            return hw.pointerCoarse ? m.height : Math.max(0, m.height - 40);
          });
          defineNativeGetter(Screen.prototype, 'colorDepth', () => getScreenMetrics().colorDepth);
          defineNativeGetter(Screen.prototype, 'pixelDepth', () => getScreenMetrics().colorDepth);
          defineNativeGetter(window, 'outerWidth', () => getScreenMetrics().width);
          defineNativeGetter(window, 'outerHeight', () => getScreenMetrics().height);
          const origInnerW = Object.getOwnPropertyDescriptor(window, 'innerWidth');
          const origInnerH = Object.getOwnPropertyDescriptor(window, 'innerHeight');
          const origDPR = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
          defineNativeGetter(window, 'innerWidth', () => {
            const flags = window.__MORPH_FLAGS__ || {};
            if (flags.activeCategory === 'mobile' || flags.activeCategory === 'tablet' || flags.customScreenPreset) {
              return getScreenMetrics().width;
            }
            return origInnerW && origInnerW.get ? origInnerW.get.call(window) : (origInnerW ? origInnerW.value : getScreenMetrics().width);
          });
          defineNativeGetter(window, 'innerHeight', () => {
            const flags = window.__MORPH_FLAGS__ || {};
            if (flags.activeCategory === 'mobile' || flags.activeCategory === 'tablet' || flags.customScreenPreset) {
              return getScreenMetrics().height;
            }
            return origInnerH && origInnerH.get ? origInnerH.get.call(window) : (origInnerH ? origInnerH.value : getScreenMetrics().height);
          });
          defineNativeGetter(window, 'devicePixelRatio', () => {
            const dpr = getScreenMetrics().dpr;
            if (dpr !== null) return dpr;
            return origDPR && origDPR.get ? origDPR.get.call(window) : (origDPR ? origDPR.value : 1);
          });
        }

        // Spoof Media Devices (Webcams/Mics)
        if (!window.__MORPH_MEDIA_DEVICES_PROTECTED && window.MediaDevices && MediaDevices.prototype.enumerateDevices) {
          window.__MORPH_MEDIA_DEVICES_PROTECTED = true;
          MediaDevices.prototype.enumerateDevices = cloak(function enumerateDevices() {
            return Promise.resolve([
              { deviceId: 'default', kind: 'audioinput', label: 'Default Microphone', groupId: 'default' },
              { deviceId: 'default', kind: 'videoinput', label: 'Default Webcam', groupId: 'default' },
              { deviceId: 'default', kind: 'audiooutput', label: 'Default Speaker', groupId: 'default' }
            ]);
          }, 'enumerateDevices');
        }

        // DRM (Encrypted Media Extensions) Spoofing
        if (s.mediaDrmProtectEnabled !== false && !window.__MORPH_DRM_PROTECTED && window.Navigator && Navigator.prototype.requestMediaKeySystemAccess) {
          window.__MORPH_DRM_PROTECTED = true;
          const originalRequestMediaKeySystemAccess = Navigator.prototype.requestMediaKeySystemAccess;
          Navigator.prototype.requestMediaKeySystemAccess = cloak(function requestMediaKeySystemAccess(keySystem, supportedConfigurations) {
            if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.mediaDrmProtectEnabled !== false) {
              emitThreat('DRM Access');
              if (keySystem === 'com.microsoft.playready' || keySystem === 'com.apple.fps.1_0') {
                return Promise.reject(new DOMException('Unsupported keySystem', 'NotSupportedError'));
              }
              if (supportedConfigurations && Array.isArray(supportedConfigurations)) {
                supportedConfigurations.forEach(config => {
                  if (config.videoCapabilities && Array.isArray(config.videoCapabilities)) {
                    config.videoCapabilities.forEach(cap => {
                      if (!cap.robustness) cap.robustness = 'SW_SECURE_CRYPTO';
                    });
                  }
                  if (config.audioCapabilities && Array.isArray(config.audioCapabilities)) {
                    config.audioCapabilities.forEach(cap => {
                      if (!cap.robustness) cap.robustness = 'SW_SECURE_CRYPTO';
                    });
                  }
                });
              }
            }
            return originalRequestMediaKeySystemAccess.call(this, keySystem, supportedConfigurations);
          }, 'requestMediaKeySystemAccess');
        }

        if (s.canvasProtectEnabled !== false && !window.__MORPH_CANVAS_PROTECTED) {
          window.__MORPH_CANVAS_PROTECTED = true;

          const origGetContext = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = cloak(function getContext(type, attributes) {
            if (type === '2d') {
              attributes = attributes || {};
              attributes.willReadFrequently = true;
            }
            return origGetContext.call(this, type, attributes);
          }, 'getContext');

          const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
          HTMLCanvasElement.prototype.toDataURL = cloak(function toDataURL(...args) {
            if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.canvasProtectEnabled !== false) {
              emitThreat('Canvas DataURL');
              const ctx = origGetContext.call(this, '2d');
              if (ctx) {
                try {
                  const w = Math.min(this.width || 10, 10);
                  const h = Math.min(this.height || 10, 10);
                  if (w > 0 && h > 0) {
                    const imgData = ctx.getImageData(0, 0, w, h);
                    if (imgData.data.length > 0) {
                      imgData.data[0] = (imgData.data[0] + (domainHash % 3) + 1) % 255;
                      ctx.putImageData(imgData, 0, 0);
                    }
                  }
                } catch (e) { }
              }
            }
            return originalToDataURL.apply(this, args);
          }, 'toDataURL');

          if (window.CanvasRenderingContext2D) {
            const originalGetImageData = CanvasRenderingContext2D.prototype.getImageData;
            CanvasRenderingContext2D.prototype.getImageData = cloak(function getImageData(...args) {
              if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.canvasProtectEnabled !== false) {
                emitThreat('Canvas Pixel Read');
              }
              const imageData = originalGetImageData.apply(this, args);
              if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.canvasProtectEnabled !== false && imageData && imageData.data) {
                for (let i = 0; i < imageData.data.length; i += (17 * 4)) {
                  imageData.data[i] = (imageData.data[i] + (domainHash % 3)) % 255;
                }
              }
              return imageData;
            }, 'getImageData');

            const originalMeasureText = CanvasRenderingContext2D.prototype.measureText;
            if (originalMeasureText) {
              CanvasRenderingContext2D.prototype.measureText = cloak(function measureText(text) {
                const metrics = originalMeasureText.apply(this, arguments);
                if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.fontProtectEnabled !== false && metrics) {
                  emitThreat('Canvas Font Metrics');
                  try {
                    const jitter = ((domainHash % 7) - 3) * 0.0001;
                    return new Proxy(metrics, {
                      get(target, prop) {
                        if (prop === 'width') return target.width + jitter;
                        const val = target[prop];
                        return typeof val === 'function' ? val.bind(target) : val;
                      }
                    });
                  } catch { }
                }
                return metrics;
              }, 'measureText');
            }
          }
        }

        if (s.audioProtectEnabled !== false && !window.__MORPH_AUDIO_PROTECTED && window.AnalyserNode) {
          window.__MORPH_AUDIO_PROTECTED = true;
          const origGetFloatFreq = AnalyserNode.prototype.getFloatFrequencyData;
          AnalyserNode.prototype.getFloatFrequencyData = cloak(function getFloatFrequencyData(array) {
            origGetFloatFreq.apply(this, arguments);
            if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.audioProtectEnabled !== false) {
              emitThreat('Audio Analyser');
              for (let i = 0; i < array.length; i += 100) {
                array[i] += (domainHash % 10 - 5) * 0.001;
              }
            }
          }, 'getFloatFrequencyData');
        }

        if (!window.__MORPH_RTC_PROTECTED && window.RTCPeerConnection && s.webrtcPreventLeakEnabled !== false) {
          window.__MORPH_RTC_PROTECTED = true;
          const origCreateOffer = RTCPeerConnection.prototype.createOffer;
          RTCPeerConnection.prototype.createOffer = cloak(function createOffer(options) {
            return origCreateOffer.apply(this, arguments).then(offer => {
              if (offer && offer.sdp) {
                offer.sdp = offer.sdp.replace(/\b(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2[0-9]|3[0-1])\.\d+\.\d+)\b/g, '0.0.0.0');
              }
              return offer;
            });
          }, 'createOffer');
        }

        if (!window.__MORPH_NETWORK_PROTECTED && window.navigator && s.webrtcPreventLeakEnabled !== false) {
          window.__MORPH_NETWORK_PROTECTED = true;
          if (navigator.connection) {
            const fakeConn = {
              downlink: isMobile ? 2.5 : 10,
              effectiveType: '4g',
              rtt: isMobile ? 100 : 50,
              saveData: false,
              type: isMobile ? 'cellular' : 'wifi',
              onchange: null
            };
            defineNativeGetter(Navigator.prototype, 'connection', () => fakeConn);
          }
        }

        // Offline AudioContext Spoofing
        if (s.audioProtectEnabled !== false && !window.__MORPH_OFFLINE_AUDIO_PROTECTED && window.OfflineAudioContext && window.AudioBuffer) {
          window.__MORPH_OFFLINE_AUDIO_PROTECTED = true;
          const originalGetChannelData = AudioBuffer.prototype.getChannelData;
          AudioBuffer.prototype.getChannelData = cloak(function getChannelData() {
            const results = originalGetChannelData.apply(this, arguments);
            if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.audioProtectEnabled !== false) {
              for (let i = 0; i < results.length; i += 100) {
                results[i] = results[i] + ((domainHash % 10 - 5) * 0.0000001);
              }
            }
            return results;
          }, 'getChannelData');
        }

        // WebGL Spoofing (reads live GPU from __MORPH_ACTIVE_HARDWARE__)
        if (s.webglProtectEnabled !== false && !window.__MORPH_WEBGL_PROTECTED && window.WebGLRenderingContext) {
          window.__MORPH_WEBGL_PROTECTED = true;
          const spoofWebGL = (ctxProto) => {
            if (!ctxProto) return;
            const originalGetParameter = ctxProto.getParameter;
            const originalReadPixels = ctxProto.readPixels;

            ctxProto.getParameter = cloak(function getParameter(parameter) {
              if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.webglProtectEnabled !== false) {
                const webglSpec = window.__MORPH_ACTIVE_HARDWARE__ && window.__MORPH_ACTIVE_HARDWARE__.webgl;
                if (parameter === 37445) {
                  emitThreat('WebGL Parameter');
                  return webglSpec && webglSpec.vendor ? webglSpec.vendor : 'Google Inc. (Intel)';
                }
                if (parameter === 37446) {
                  emitThreat('WebGL Parameter');
                  return webglSpec && webglSpec.renderer ? webglSpec.renderer : 'ANGLE (Intel, Intel(R) UHD Graphics 630 Direct3D11 vs_5_0 ps_5_0, D3D11)';
                }
              }
              return originalGetParameter.apply(this, arguments);
            }, 'getParameter');

            if (originalReadPixels) {
              ctxProto.readPixels = cloak(function readPixels(...args) {
                originalReadPixels.apply(this, args);
                if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.webglProtectEnabled !== false) {
                  emitThreat('WebGL Pixel Read');
                  const pixels = args[6];
                  if (pixels && pixels.length > 0) {
                    pixels[0] = (pixels[0] + (domainHash % 5)) % 255;
                  }
                }
              }, 'readPixels');
            }
          };
          spoofWebGL(window.WebGLRenderingContext.prototype);
          spoofWebGL(window.WebGL2RenderingContext ? window.WebGL2RenderingContext.prototype : null);
        }

        if (s.canvasProtectEnabled !== false && window.OffscreenCanvasRenderingContext2D && !window.__MORPH_OFFSCREEN_PROTECTED) {
          window.__MORPH_OFFSCREEN_PROTECTED = true;
          const originalOffscreenRead = OffscreenCanvasRenderingContext2D.prototype.getImageData;
          if (originalOffscreenRead) {
            OffscreenCanvasRenderingContext2D.prototype.getImageData = cloak(function getImageData() {
              const imageData = originalOffscreenRead.apply(this, arguments);
              if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.canvasProtectEnabled !== false && imageData && imageData.data && imageData.data.length) {
                imageData.data[0] = (imageData.data[0] + (domainHash % 3)) % 255;
              }
              return imageData;
            }, 'getImageData');
          }
        }

        if (s.webglProtectEnabled !== false && !window.__MORPH_WEBGPU_PROTECTED && navigator.gpu && typeof navigator.gpu.requestAdapter === 'function') {
          window.__MORPH_WEBGPU_PROTECTED = true;
          const originalRequestAdapter = navigator.gpu.requestAdapter.bind(navigator.gpu);
          navigator.gpu.requestAdapter = cloak(function requestAdapter() {
            const pending = originalRequestAdapter.apply(navigator.gpu, arguments);
            if (!pending || typeof pending.then !== 'function') return pending;
            return pending.then(adapter => {
              if (!adapter) return adapter;
              const gpuInfo = (window.__MORPH_ACTIVE_HARDWARE__ && window.__MORPH_ACTIVE_HARDWARE__.webgpu) || {
                vendor: 'intel', architecture: 'gen-9', device: '', description: 'Intel(R) UHD Graphics 630'
              };
              const safeInfo = {
                vendor: gpuInfo.vendor || 'intel',
                architecture: gpuInfo.architecture || 'xe',
                device: gpuInfo.device || '',
                description: gpuInfo.description || 'Intel(R) UHD Graphics 630'
              };
              try { Object.defineProperty(adapter, 'info', { configurable: true, get: () => safeInfo }); } catch (e) { }
              if (typeof adapter.requestAdapterInfo === 'function') adapter.requestAdapterInfo = cloak(function requestAdapterInfo() { return Promise.resolve(safeInfo); }, 'requestAdapterInfo');
              if (gpuInfo.limits && adapter.limits) {
                try {
                  const limitOverrides = gpuInfo.limits;
                  const wrappedLimits = new Proxy(adapter.limits, {
                    get(target, prop) {
                      if (Object.hasOwn(limitOverrides, prop)) return limitOverrides[prop];
                      const v = Reflect.get(target, prop);
                      return typeof v === 'function' ? v.bind(target) : v;
                    }
                  });
                  Object.defineProperty(adapter, 'limits', { configurable: true, get: () => wrappedLimits });
                } catch (e) { }
              }
              return adapter;
            });
          }, 'requestAdapter');
        }

        // Harmonized Classic Worker & SharedWorker Prelude (covers http(s), blob, and data workers; reads latest __MORPH_ACTIVE_HARDWARE__)
        const internalWorkerUrls = new Set();
        const deferredRevokeUrls = new Set();
        const origRevokeObjectURL = URL.revokeObjectURL;
        if (!window.__MORPH_URL_REVOKE_PATCHED && typeof origRevokeObjectURL === 'function') {
          window.__MORPH_URL_REVOKE_PATCHED = true;
          URL.revokeObjectURL = cloak(function revokeObjectURL(url) {
            const key = String(url || '');
            if (deferredRevokeUrls.has(key)) {
              setTimeout(() => {
                deferredRevokeUrls.delete(key);
                try { origRevokeObjectURL.call(URL, key); } catch {}
              }, 1500);
              return;
            }
            return origRevokeObjectURL.apply(URL, arguments);
          }, 'revokeObjectURL');
        }
        const buildCoveredWorkerUrl = (url, options) => {
          const opts = options || {};
          if (opts.type === 'module') return null;
          const rawUrl = String(url || '');
          if (internalWorkerUrls.has(rawUrl)) return null;
          const absolute = new URL(rawUrl, document.baseURI);
          const isInlineWorker = absolute.protocol === 'blob:' || absolute.protocol === 'data:';
          if (!isInlineWorker && absolute.origin !== location.origin) return null;
          if (absolute.protocol === 'blob:') deferredRevokeUrls.add(absolute.href);
          const activeHw = window.__MORPH_ACTIVE_HARDWARE__ || {};
          const workerCfg = {
            ua: activeHw.ua || '',
            platform: activeHw.platform || '',
            cores: activeHw.cores || 0,
            memory: activeHw.memory || 0,
            languages: activeHw.languages || [],
            webgl: activeHw.webgl || null,
            uaData: activeHw.uaData || null,
            timeZone: activeHw.timeZone || ''
          };
          const prelude = `try{const s=${JSON.stringify(workerCfg)};const proto=self.WorkerNavigator&&WorkerNavigator.prototype;if(proto){if(s.ua){Object.defineProperty(proto,'userAgent',{get:function(){return s.ua;},configurable:true});Object.defineProperty(proto,'appVersion',{get:function(){return String(s.ua).replace(/^Mozilla\\//,'');},configurable:true});}if(s.platform)Object.defineProperty(proto,'platform',{get:function(){return s.platform;},configurable:true});if(s.languages&&s.languages.length){Object.defineProperty(proto,'language',{get:function(){return s.languages[0];},configurable:true});Object.defineProperty(proto,'languages',{get:function(){return s.languages.slice();},configurable:true});}if(s.cores)Object.defineProperty(proto,'hardwareConcurrency',{get:function(){return s.cores;},configurable:true});if(s.memory)Object.defineProperty(proto,'deviceMemory',{get:function(){return s.memory;},configurable:true});if(s.uaData){Object.defineProperty(proto,'userAgentData',{get:function(){if(!s.uaData.isChromium)return undefined;const d=s.uaData;return{brands:d.brands,mobile:d.mobile,platform:d.platform,getHighEntropyValues:function(hints){const v={platformVersion:d.platformVersion,architecture:d.architecture,bitness:d.bitness,formFactors:d.formFactors,model:d.model,fullVersionList:d.fullVersionList,uaFullVersion:d.uaFullVersion,wow64:d.wow64};const out={brands:d.brands,mobile:d.mobile,platform:d.platform};Array.from(hints||[]).forEach(function(k){if(Object.prototype.hasOwnProperty.call(v,k))out[k]=v[k];});return Promise.resolve(out);},toJSON:function(){return{brands:d.brands,mobile:d.mobile,platform:d.platform};}};},configurable:true});}}if(s.webgl){const patchGl=function(C){if(!C||!C.prototype)return;const gp=C.prototype.getParameter;C.prototype.getParameter=function(p){if(p===37445)return s.webgl.vendor;if(p===37446)return s.webgl.renderer;return gp.apply(this,arguments);};};patchGl(self.WebGLRenderingContext);patchGl(self.WebGL2RenderingContext);}if(s.timeZone&&self.Intl&&Intl.DateTimeFormat){const NativeDTF=Intl.DateTimeFormat;const optsFor=function(o){return Object.assign({},o,{timeZone:(o&&o.timeZone)||s.timeZone});};Intl.DateTimeFormat=new Proxy(NativeDTF,{construct:function(t,a){return Reflect.construct(t,[a[0],optsFor(a[1])]);},apply:function(t,ta,a){return Reflect.apply(t,ta,[a[0],optsFor(a[1])]);}});Date.prototype.getTimezoneOffset=function(){if(!Number.isFinite(this.getTime()))return NaN;const parts=new NativeDTF('en-US',{timeZone:s.timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(this);const p={};parts.forEach(function(v){p[v.type]=v.value;});return(Math.floor(this.getTime()/1000)*1000-Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second))/60000;};}}catch(e){}\n`;
          const wrappedUrl = URL.createObjectURL(new Blob([prelude + 'importScripts(' + JSON.stringify(absolute.href) + ');\n'], { type: 'text/javascript' }));
          if (internalWorkerUrls.size > 128) internalWorkerUrls.clear();
          internalWorkerUrls.add(wrappedUrl);
          return wrappedUrl;
        };
        if (!window.__MORPH_WORKER_COVERED && window.Worker) {
          window.__MORPH_WORKER_COVERED = true;
          const nativeWorker = window.Worker;
          function CoveredWorker(url, options) {
            try {
              const blobUrl = buildCoveredWorkerUrl(url, options);
              if (blobUrl) return new nativeWorker(blobUrl, options || {});
            } catch (error) { }
            return new nativeWorker(url, options);
          }
          CoveredWorker.prototype = nativeWorker.prototype;
          window.Worker = cloak(CoveredWorker, 'Worker');
        }
        if (!window.__MORPH_SHARED_WORKER_COVERED && window.SharedWorker) {
          window.__MORPH_SHARED_WORKER_COVERED = true;
          const nativeSharedWorker = window.SharedWorker;
          function CoveredSharedWorker(url, options) {
            try {
              const opts = typeof options === 'string' ? undefined : (options || {});
              const blobUrl = buildCoveredWorkerUrl(url, opts);
              if (blobUrl) return new nativeSharedWorker(blobUrl, options);
            } catch (error) { }
            return new nativeSharedWorker(url, options);
          }
          CoveredSharedWorker.prototype = nativeSharedWorker.prototype;
          window.SharedWorker = cloak(CoveredSharedWorker, 'SharedWorker');
        }

        if (s.identityBundle && Array.isArray(s.identityBundle.voices) && window.SpeechSynthesis && !window.__MORPH_VOICES_PROTECTED) {
          window.__MORPH_VOICES_PROTECTED = true;
          const voices = s.identityBundle.voices;
          SpeechSynthesis.prototype.getVoices = cloak(function getVoices() { return voices; }, 'getVoices');
        }

        if (navigator.keyboard && typeof navigator.keyboard.getLayoutMap === 'function' && !window.__MORPH_KEYBOARD_PROTECTED) {
          window.__MORPH_KEYBOARD_PROTECTED = true;
          const origLayoutMap = navigator.keyboard.getLayoutMap.bind(navigator.keyboard);
          navigator.keyboard.getLayoutMap = cloak(function getLayoutMap() {
            const activeKb = window.__MORPH_ACTIVE_HARDWARE__ && window.__MORPH_ACTIVE_HARDWARE__.keyboard;
            if (Array.isArray(activeKb) && activeKb.length) return Promise.resolve(new Map(activeKb));
            return origLayoutMap();
          }, 'getLayoutMap');
        }

        // Normalize StorageManager.estimate() disk quota into fixed profile buckets to block free-space disk fingerprinting
        if (s.hardwareHarmonizeEnabled !== false && navigator.storage && typeof navigator.storage.estimate === 'function' && !window.__MORPH_STORAGE_PROTECTED) {
          window.__MORPH_STORAGE_PROTECTED = true;
          const origEstimate = navigator.storage.estimate.bind(navigator.storage);
          navigator.storage.estimate = cloak(function estimate() {
            return origEstimate().then(res => {
              if (window.__MORPH_FLAGS__.jsProtectEnabled === false || window.__MORPH_FLAGS__.hardwareHarmonizeEnabled === false) return res;
              const bucketQuota = (window.__MORPH_ACTIVE_HARDWARE__ && window.__MORPH_ACTIVE_HARDWARE__.storageQuotaBytes) || 137438953472;
              return { ...res, quota: Math.max(Number(res && res.usage) || 0, bucketQuota) };
            });
          }, 'estimate');
        }

        // Peripherals Shield (USB / HID / Serial / Bluetooth / WebXR / Gamepads)
        if (s.peripheralsShieldEnabled !== false && !window.__MORPH_PERIPHERALS_PROTECTED) {
          window.__MORPH_PERIPHERALS_PROTECTED = true;
          ['usb', 'hid', 'serial', 'bluetooth', 'xr'].forEach(key => {
            if (key in navigator || key in Navigator.prototype) {
              defineNativeGetter(Navigator.prototype, key, () => {
                if (window.__MORPH_FLAGS__.jsProtectEnabled === false || window.__MORPH_FLAGS__.peripheralsShieldEnabled === false) {
                  return undefined;
                }
                emitThreat('Hardware Peripherals');
                return undefined;
              });
            }
          });
          if (Navigator.prototype.getGamepads) {
            const origGamepads = Navigator.prototype.getGamepads;
            Navigator.prototype.getGamepads = cloak(function getGamepads() {
              if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.peripheralsShieldEnabled !== false) {
                emitThreat('Hardware Peripherals');
                return [];
              }
              return origGamepads.apply(this, arguments);
            }, 'getGamepads');
          }
        }

        // Hardware Authentication / WebAuthn Shield (PublicKeyCredential)
        if (s.webAuthnSpoofEnabled !== false && !window.__MORPH_WEBAUTHN_PROTECTED && window.PublicKeyCredential) {
          window.__MORPH_WEBAUTHN_PROTECTED = true;
          const pkc = window.PublicKeyCredential;
          const shouldSpoofAuth = () => window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.webAuthnSpoofEnabled !== false;
          const authMode = () => (window.__MORPH_FLAGS__ && window.__MORPH_FLAGS__.webAuthnMode) || 'harmonized';
          const platformSupportsUVPA = () => {
            if (authMode() === 'conceal') return false;
            const currentUa = (window.__MORPH_ACTIVE_HARDWARE__ && window.__MORPH_ACTIVE_HARDWARE__.ua) || navigator.userAgent || '';
            return !/Linux x86_64|PlayStation|Xbox/i.test(currentUa);
          };

          if (typeof pkc.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
            const origUVPA = pkc.isUserVerifyingPlatformAuthenticatorAvailable.bind(pkc);
            pkc.isUserVerifyingPlatformAuthenticatorAvailable = cloak(function isUserVerifyingPlatformAuthenticatorAvailable() {
              if (!shouldSpoofAuth()) return origUVPA();
              emitThreat('WebAuthn Probe', `Mode: ${authMode()}`);
              return Promise.resolve(platformSupportsUVPA());
            }, 'isUserVerifyingPlatformAuthenticatorAvailable');
          }
          if (typeof pkc.isConditionalMediationAvailable === 'function') {
            const origCMA = pkc.isConditionalMediationAvailable.bind(pkc);
            pkc.isConditionalMediationAvailable = cloak(function isConditionalMediationAvailable() {
              if (!shouldSpoofAuth()) return origCMA();
              emitThreat('WebAuthn Probe', `Mode: ${authMode()}`);
              return Promise.resolve(authMode() !== 'conceal');
            }, 'isConditionalMediationAvailable');
          }
          if (typeof pkc.getClientCapabilities === 'function') {
            const origCaps = pkc.getClientCapabilities.bind(pkc);
            pkc.getClientCapabilities = cloak(function getClientCapabilities() {
              if (!shouldSpoofAuth()) return origCaps();
              emitThreat('WebAuthn Probe', `Mode: ${authMode()}`);
              const uvpa = platformSupportsUVPA();
              return Promise.resolve({
                conditionalGet: authMode() !== 'conceal',
                conditionalCreate: false,
                hybridTransport: false,
                passkeyPlatformAuthenticator: uvpa,
                userVerifyingPlatformAuthenticator: uvpa,
                relatedOrigins: true,
                signalAllAcceptedCredentials: false,
                signalCurrentUserDetails: false,
                signalUnknownCredential: false
              });
            }, 'getClientCapabilities');
          }
          if (navigator.credentials && typeof navigator.credentials.get === 'function') {
            const origCredGet = navigator.credentials.get.bind(navigator.credentials);
            navigator.credentials.get = cloak(function get(options) {
              if (shouldSpoofAuth() && authMode() === 'conceal' && options && options.publicKey && options.mediation === 'conditional') {
                emitThreat('WebAuthn Probe', 'Blocked silent conditional passkey probe');
                return Promise.reject(new DOMException('Credential access suppressed by privacy shield.', 'NotAllowedError'));
              }
              return origCredGet(options);
            }, 'get');
          }
        }

        // SafetyNet & Environment Integrity Shield
        if (s.safetyNetSpoofEnabled !== false && !window.__MORPH_SAFETYNET_PROTECTED) {
          window.__MORPH_SAFETYNET_PROTECTED = true;
          defineNativeGetter(Navigator.prototype, 'webdriver', () => {
            if (window.__MORPH_FLAGS__.jsProtectEnabled === false || window.__MORPH_FLAGS__.safetyNetSpoofEnabled === false) {
              return false;
            }
            emitThreat('SafetyNet / Integrity', 'webdriver normalized to false');
            return false;
          });

          // Scrub Selenium / ChromeDriver / Puppeteer automation markers
          try {
            for (const target of [window, document]) {
              for (const key of Object.getOwnPropertyNames(target)) {
                if (/^(?:\$?cdc_|__webdriver|__selenium|__fxdriver|_Selenium_IDE|__nightmare|callPhantom|_phantom)/i.test(key)) {
                  try { delete target[key]; } catch { }
                }
              }
            }
          } catch { }

          // Guard Play Integrity / Web Environment Integrity API
          if (typeof Navigator.prototype.getEnvironmentIntegrity === 'function' || 'getEnvironmentIntegrity' in navigator) {
            const origIntegrity = Navigator.prototype.getEnvironmentIntegrity;
            Navigator.prototype.getEnvironmentIntegrity = cloak(function getEnvironmentIntegrity() {
              if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.safetyNetSpoofEnabled !== false) {
                emitThreat('SafetyNet / Integrity', 'Attestation probe masked');
                return Promise.reject(new DOMException('Environment integrity attestation disabled', 'NotSupportedError'));
              }
              return origIntegrity ? origIntegrity.apply(this, arguments) : Promise.reject(new DOMException('Unavailable', 'NotSupportedError'));
            }, 'getEnvironmentIntegrity');
          }

          // Conceal window.chrome when spoofing Firefox or Safari
          if (uaSpoofEnabled && ua && !/(?:Chrome|Chromium|Edg|EdgA|OPR)\//.test(ua) && /Firefox|Safari/.test(ua)) {
            defineNativeGetter(window, 'chrome', () => undefined);
          }
        }

        // ClientRects Bounding Box Spoofing
        if (s.clientRectsProtectEnabled !== false && !window.__MORPH_CLIENTRECTS_PROTECTED && window.Element) {
          window.__MORPH_CLIENTRECTS_PROTECTED = true;
          const origGetBoundingClientRect = Element.prototype.getBoundingClientRect;
          let rectWarnCount = 0;
          const applyNoiseToRect = (rect) => {
            if (!rect) return rect;
            const noise = (domainHash % 100) * 0.0001;
            const modified = {
              x: rect.x + noise, y: rect.y + noise,
              width: rect.width + noise, height: rect.height + noise,
              top: rect.top + noise, right: rect.right + noise,
              bottom: rect.bottom + noise, left: rect.left + noise,
              toJSON: rect.toJSON
            };
            Object.setPrototypeOf(modified, DOMRect.prototype);
            return modified;
          };
          Element.prototype.getBoundingClientRect = cloak(function getBoundingClientRect() {
            const rect = origGetBoundingClientRect.apply(this, arguments);
            if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.clientRectsProtectEnabled !== false) {
              if (rectWarnCount++ < 5) emitThreat('ClientRects');
              return applyNoiseToRect(rect);
            }
            return rect;
          }, 'getBoundingClientRect');
        }

        // Font Enumeration Defender (Targeted to font-probe spans so page layout never shifts)
        if (s.fontProtectEnabled !== false && !window.__MORPH_FONT_PROTECTED && window.HTMLElement) {
          window.__MORPH_FONT_PROTECTED = true;
          const origOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
          const origOffsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
          if (origOffsetWidth && origOffsetHeight) {
            defineNativeGetter(HTMLElement.prototype, 'offsetWidth', function () {
              const val = origOffsetWidth.get.call(this);
              if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.fontProtectEnabled !== false && this.tagName === 'SPAN' && this.style && this.style.fontFamily) {
                return val + (domainHash % 3 === 0 && val > 10 ? 1 : 0);
              }
              return val;
            });
            defineNativeGetter(HTMLElement.prototype, 'offsetHeight', function () {
              const val = origOffsetHeight.get.call(this);
              if (window.__MORPH_FLAGS__.jsProtectEnabled !== false && window.__MORPH_FLAGS__.fontProtectEnabled !== false && this.tagName === 'SPAN' && this.style && this.style.fontFamily) {
                return val + (domainHash % 2 === 0 && val > 10 ? 1 : 0);
              }
              return val;
            });
          }
        }

        // Behavioral Biometric Masking
        if (!window.__MORPH_BEHAVIOR_PROTECTED && window.MouseEvent) {
          window.__MORPH_BEHAVIOR_PROTECTED = true;
          const origClientX = Object.getOwnPropertyDescriptor(MouseEvent.prototype, 'clientX');
          const origClientY = Object.getOwnPropertyDescriptor(MouseEvent.prototype, 'clientY');
          if (origClientX && origClientY) {
            defineNativeGetter(MouseEvent.prototype, 'clientX', function () {
              const val = origClientX.get.call(this);
              return (window.__MORPH_FLAGS__.jsProtectEnabled !== false && this.isTrusted) ? val + (domainHash % 3) : val;
            });
            defineNativeGetter(MouseEvent.prototype, 'clientY', function () {
              const val = origClientY.get.call(this);
              return (window.__MORPH_FLAGS__.jsProtectEnabled !== false && this.isTrusted) ? val + (domainHash % 3) : val;
            });
          }
        }
      }

      // CSP-Safe MV3 Scriptlet Runner, Anti-AdBlock Shield & JSON Ad-Payload Pruner
      const currentHost = window.location.hostname || '';
      const adExcluded = (Array.isArray(s.adBlockWhitelist) ? s.adBlockWhitelist : []).some(d => currentHost === d || currentHost.endsWith('.' + d));
      const siteMatrix = (s.__morphInjections && s.__morphInjections.siteMatrix)
        || (s.siteBlockerMatrix && s.siteBlockerMatrix[currentHost])
        || {};
      const isBenchmarkHost = /turtlecute\.org|d3ward\.github\.io|adblock-tester\.com|canyoublockit\.com|checkadblock/i.test(currentHost);

      const safePathParent = (root, parts) => {
        let cur = root;
        for (let i = 0; i < parts.length - 1; i++) {
          const seg = parts[i];
          if (!seg || seg === '__proto__' || seg === 'constructor' || seg === 'prototype') return null;
          if (cur[seg] == null || typeof cur[seg] !== 'object') cur[seg] = {};
          cur = cur[seg];
        }
        const leaf = parts[parts.length - 1];
        if (!leaf || leaf === '__proto__' || leaf === 'constructor' || leaf === 'prototype') return null;
        return { parent: cur, prop: leaf };
      };

      const parseConstArg = (raw) => {
        if (raw === undefined || raw === 'undefined') return undefined;
        if (raw === 'true') return true;
        if (raw === 'false') return false;
        if (raw === 'null') return null;
        if (raw === 'emptyStr' || raw === "''" || raw === '""') return '';
        if (raw === 'emptyArr' || raw === '[]') return [];
        if (raw === 'emptyObj' || raw === '{}') return {};
        if (raw === 'noopFunc') return function () {};
        if (raw === 'trueFunc') return function () { return true; };
        if (raw === 'falseFunc') return function () { return false; };
        const n = Number(raw);
        if (raw !== '' && !Number.isNaN(n) && Math.abs(n) < 1e9) return n;
        return String(raw).replace(/^['"]|['"]$/g, '');
      };

      const ensureJsonPruner = () => {
        if (window.__MORPH_JSON_PRUNER_INSTALLED__) return;
        window.__MORPH_JSON_PRUNER_INSTALLED__ = true;
        const specs = (window.__MORPH_JSON_PRUNE_SPECS__ = window.__MORPH_JSON_PRUNE_SPECS__ || []);
        const deletePath = (obj, pathStr) => {
          if (!obj || typeof obj !== 'object') return;
          const parts = pathStr.split('.').filter(Boolean);
          if (!parts.length) return;
          let cur = obj;
          for (let i = 0; i < parts.length - 1; i++) {
            const seg = parts[i];
            if (!seg || seg === '__proto__' || seg === 'constructor' || seg === 'prototype') return;
            cur = cur[seg];
            if (!cur || typeof cur !== 'object') return;
          }
          const leaf = parts[parts.length - 1];
          if (leaf && leaf !== '__proto__' && leaf !== 'constructor' && leaf !== 'prototype' && Object.prototype.hasOwnProperty.call(cur, leaf)) {
            delete cur[leaf];
          }
        };
        const hasPath = (obj, pathStr) => {
          const parts = pathStr.split('.').filter(Boolean);
          let cur = obj;
          for (const seg of parts) {
            if (!cur || typeof cur !== 'object' || !(seg in cur)) return false;
            cur = cur[seg];
          }
          return true;
        };
        const pruneObject = (root) => {
          if (!root || typeof root !== 'object' || !specs.length) return root;
          for (const spec of specs) {
            if (spec.requiredPaths.length && !spec.requiredPaths.every(rp => hasPath(root, rp))) continue;
            for (const p of spec.removePaths) deletePath(root, p);
          }
          return root;
        };
        const origParse = JSON.parse;
        JSON.parse = cloak(function parse() {
          const parsed = origParse.apply(this, arguments);
          return pruneObject(parsed);
        }, 'parse');
        if (typeof Response !== 'undefined' && Response.prototype && typeof Response.prototype.json === 'function') {
          const origJson = Response.prototype.json;
          Response.prototype.json = cloak(function json() {
            return origJson.apply(this, arguments).then(data => pruneObject(data));
          }, 'json');
        }
      };

      const ensureFetchXhrNoop = () => {
        if (!window.__MORPH_NOOP_FETCH_INSTALLED__ && typeof window.fetch === 'function') {
          window.__MORPH_NOOP_FETCH_INSTALLED__ = true;
          const patterns = (window.__MORPH_NOOP_FETCH_PATTERNS__ = window.__MORPH_NOOP_FETCH_PATTERNS__ || []);
          const origFetch = window.fetch;
          window.fetch = cloak(function fetch(input, init) {
            try {
              const url = typeof input === 'string' ? input : (input && input.url) || '';
              if (url && patterns.some(re => re.test(url))) {
                return Promise.resolve(new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } }));
              }
            } catch {}
            return origFetch.apply(this, arguments);
          }, 'fetch');
        }
        if (!window.__MORPH_NOOP_XHR_INSTALLED__ && typeof XMLHttpRequest !== 'undefined' && XMLHttpRequest.prototype) {
          window.__MORPH_NOOP_XHR_INSTALLED__ = true;
          const patterns = (window.__MORPH_NOOP_XHR_PATTERNS__ = window.__MORPH_NOOP_XHR_PATTERNS__ || []);
          const origOpen = XMLHttpRequest.prototype.open;
          const origSend = XMLHttpRequest.prototype.send;
          XMLHttpRequest.prototype.open = cloak(function open(method, url) {
            this.__morphUrl = String(url || '');
            return origOpen.apply(this, arguments);
          }, 'open');
          XMLHttpRequest.prototype.send = cloak(function send() {
            if (this.__morphUrl && patterns.some(re => re.test(this.__morphUrl))) {
              Object.defineProperty(this, 'readyState', { value: 4, configurable: true });
              Object.defineProperty(this, 'status', { value: 200, configurable: true });
              Object.defineProperty(this, 'responseText', { value: '{}', configurable: true });
              try { if (typeof this.onload === 'function') this.onload(); } catch {}
              return;
            }
            return origSend.apply(this, arguments);
          }, 'send');
        }
      };

      const toSafeRegex = (pat) => {
        const sPat = String(pat || '').trim();
        if (!sPat) return null;
        if (sPat.startsWith('/') && sPat.lastIndexOf('/') > 0) {
          const last = sPat.lastIndexOf('/');
          try { return new RegExp(sPat.slice(1, last), sPat.slice(last + 1)); } catch { return null; }
        }
        const escaped = sPat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(escaped, 'i');
      };

      const runMorphScriptlet = (name, args = []) => {
        try {
          const id = String(name || '').replace(/\.js$/i, '').toLowerCase();
          if (id === 'set-constant' || id === 'set') {
            const propPath = String(args[0] || '').trim();
            if (!propPath) return;
            const resolved = safePathParent(window, propPath.split('.'));
            if (!resolved) return;
            const val = parseConstArg(args[1]);
            try {
              Object.defineProperty(resolved.parent, resolved.prop, { get: () => val, set: () => {}, configurable: true });
            } catch {
              try { resolved.parent[resolved.prop] = val; } catch {}
            }
          } else if (id === 'abort-on-property-read' || id === 'aopr') {
            const propPath = String(args[0] || '').trim();
            const resolved = safePathParent(window, propPath.split('.'));
            if (!resolved) return;
            Object.defineProperty(resolved.parent, resolved.prop, {
              get: () => { throw new ReferenceError('MorphAgent aborted property read'); },
              set: () => {},
              configurable: true
            });
          } else if (id === 'abort-on-property-write' || id === 'aopw') {
            const propPath = String(args[0] || '').trim();
            const resolved = safePathParent(window, propPath.split('.'));
            if (!resolved) return;
            Object.defineProperty(resolved.parent, resolved.prop, {
              get: () => undefined,
              set: () => { throw new ReferenceError('MorphAgent aborted property write'); },
              configurable: true
            });
          } else if (id === 'no-fetch-if' || id === 'noop-fetch') {
            const re = toSafeRegex(args[0] || '');
            if (!re) return;
            ensureFetchXhrNoop();
            window.__MORPH_NOOP_FETCH_PATTERNS__.push(re);
          } else if (id === 'no-xhr-if' || id === 'noop-xhr') {
            const re = toSafeRegex(args[0] || '');
            if (!re) return;
            ensureFetchXhrNoop();
            window.__MORPH_NOOP_XHR_PATTERNS__.push(re);
          } else if (id === 'remove-attr' || id === 'ra' || id === 'remove-class' || id === 'rc') {
            const isClass = id === 'remove-class' || id === 'rc';
            const tokens = String(args[0] || '').split('|').map(t => t.trim()).filter(Boolean);
            const sel = args[1] || (isClass ? tokens.map(t => '.' + CSS.escape(t)).join(',') : tokens.map(t => `[${CSS.escape(t)}]`).join(','));
            if (!tokens.length || !sel) return;
            const stripNow = () => {
              try {
                document.querySelectorAll(sel).forEach(el => {
                  tokens.forEach(tok => isClass ? el.classList.remove(tok) : el.removeAttribute(tok));
                });
              } catch {}
            };
            if (document.documentElement) stripNow();
            document.addEventListener('DOMContentLoaded', stripNow, { once: true });
          } else if (id === 'json-prune') {
            const removePaths = String(args[0] || '').split(/[\s,]+/).filter(Boolean);
            const requiredPaths = String(args[1] || '').split(/[\s,]+/).filter(Boolean);
            if (!removePaths.length) return;
            ensureJsonPruner();
            window.__MORPH_JSON_PRUNE_SPECS__.push({ removePaths, requiredPaths });
          }
        } catch {}
      };

      if (s.adBlockEnabled !== false && !adExcluded && !siteMatrix.scriptletsDisabled) {
        const applied = (window.__MORPH_APPLIED_SCRIPTLETS__ = window.__MORPH_APPLIED_SCRIPTLETS__ || new Set());
        const customScriptlets = (s.__morphInjections && Array.isArray(s.__morphInjections.scriptlets)) ? s.__morphInjections.scriptlets : [];
        for (const sc of customScriptlets) {
          const sig = JSON.stringify(sc);
          if (!applied.has(sig)) {
            applied.add(sig);
            runMorphScriptlet(sc.name, sc.args);
          }
        }

        if (!isBenchmarkHost && s.adBlockAntiAdblockEnabled !== false && s.scriptletProtectEnabled !== false && !window.__MORPH_ANTI_ADBLOCK__) {
          window.__MORPH_ANTI_ADBLOCK__ = true;
          try {
            if (typeof window.canRunAds === 'undefined') window.canRunAds = true;
            if (typeof window.isAdBlockActive === 'undefined') window.isAdBlockActive = false;
            if (typeof window.noAdBlock === 'undefined') window.noAdBlock = true;
            if (typeof window.adBlockEnabled === 'undefined') window.adBlockEnabled = false;
            if (typeof window.adblockDetected === 'undefined') window.adblockDetected = false;
            if (!window.adsbygoogle) {
              window.adsbygoogle = Object.assign([], { loaded: true, push: function () { return 0; } });
            }
            const noopBait = {
              on: function () { return this; },
              onDetected: function () { return this; },
              onNotDetected: function (fn) { try { if (typeof fn === 'function') fn(); } catch {} return this; },
              check: function () { return false; },
              emitEvent: function () { return this; },
              setOption: function () { return this; }
            };
            ['fuckAdBlock', 'blockAdBlock', 'sniffAdBlock', 'adblockDetector'].forEach(k => {
              if (typeof window[k] === 'undefined') {
                try { Object.defineProperty(window, k, { get: () => noopBait, set: () => {}, configurable: true }); } catch {}
              }
            });
            const origOpen = window.open;
            if (typeof origOpen === 'function') {
              window.open = cloak(function open(url, target, features) {
                const userActive = navigator.userActivation && navigator.userActivation.isActive;
                if (!userActive && (!url || String(url) === 'about:blank' || /doubleclick|popads|popcash|adsterra|exoclick|propellerads|admaven|hilltopads|trafficjunky|juicyads/i.test(String(url)))) {
                  return null;
                }
                return origOpen.apply(this, arguments);
              }, 'open');
            }
          } catch {}
        }

        const isVideoHost = /(?:^|\.)(?:youtube\.com|youtu\.be|twitch\.tv|dailymotion\.com)$/i.test(currentHost);
        if (!isBenchmarkHost && isVideoHost && s.jsonPruneAdEnabled !== false && !window.__MORPH_VIDEO_PRUNE__) {
          window.__MORPH_VIDEO_PRUNE__ = true;
          runMorphScriptlet('json-prune', ['adPlacements playerAds adSlots']);
        }
      }

      // Timezone & Locale Auto-Harmonizer Engine
      if (s.geoSpoofEnabled && s.autoHarmonizeTzEnabled !== false) {
        const coords = s.geoCoords || { lat: 40.7128, lng: -74.0060 };
        const lat = Number.isFinite(Number(coords.lat)) && Math.abs(Number(coords.lat)) <= 90 ? Number(coords.lat) : 0;
        const lng = Number.isFinite(Number(coords.lng)) && Math.abs(Number(coords.lng)) <= 180 ? Number(coords.lng) : 0;

        const tzInfo = resolveTimezoneAndLocale(lat, lng, s.geoTimezone, s.geoLocale);
        if (window.__MORPH_ACTIVE_HARDWARE__) {
          window.__MORPH_ACTIVE_HARDWARE__.timeZone = tzInfo.timeZone;
          if (tzInfo.languages && tzInfo.languages.length) {
            window.__MORPH_ACTIVE_HARDWARE__.languages = tzInfo.languages.slice();
          }
        }

        const NativeDateTimeFormat = Intl.DateTimeFormat;
        Date.prototype.getTimezoneOffset = function () {
          if (!Number.isFinite(this.getTime())) return NaN;
          const parts = new NativeDateTimeFormat('en-US', {timeZone:tzInfo.timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(this);
          const p=Object.fromEntries(parts.map(v=>[v.type,v.value]));
          return (Math.floor(this.getTime()/1000)*1000-Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second))/60000;
        };
        const optionsFor = options => ({...options,timeZone:options?.timeZone ?? tzInfo.timeZone});
        Intl.DateTimeFormat = new Proxy(NativeDateTimeFormat, {
          construct(target,args) {return Reflect.construct(target,[args[0],optionsFor(args[1])]);},
          apply(target,thisArg,args) {return Reflect.apply(target,thisArg,[args[0],optionsFor(args[1])]);}
        });
        if (tzInfo.locale && !window.__MORPH_NUMFMT_WRAPPED__) {
          window.__MORPH_NUMFMT_WRAPPED__ = true;
          const NativeNumberFormat = Intl.NumberFormat;
          Intl.NumberFormat = new Proxy(NativeNumberFormat, {
            construct(target, args) {
              const loc = args[0] === undefined ? tzInfo.locale : args[0];
              return Reflect.construct(target, args.length <= 1 ? [loc] : [loc, args[1]]);
            },
            apply(target, thisArg, args) {
              const loc = args[0] === undefined ? tzInfo.locale : args[0];
              return Reflect.apply(target, thisArg, args.length <= 1 ? [loc] : [loc, args[1]]);
            }
          });
        }
        for (const method of ['toLocaleString','toLocaleDateString','toLocaleTimeString']) {
          const original=Date.prototype[method];
          Date.prototype[method]=function(locales,options) {return Reflect.apply(original,this,[locales,optionsFor(options)]);};
        }

        // Harmonize navigator.languages and navigator.language
        if (tzInfo.languages && tzInfo.languages.length > 0) {
          Object.defineProperty(Navigator.prototype, 'language', { get: () => tzInfo.languages[0], configurable: true });
          Object.defineProperty(Navigator.prototype, 'languages', { get: () => tzInfo.languages, configurable: true });
        }
      }

      const geoOwnsLanguage = s.geoSpoofEnabled && s.autoHarmonizeTzEnabled !== false;
      if (!geoOwnsLanguage && s.identityBundle && Array.isArray(s.identityBundle.languages) && s.identityBundle.languages.length) {
        const profileLanguages = s.identityBundle.languages.filter(language => typeof language === 'string').slice(0, 8);
        if (profileLanguages.length) {
          Object.defineProperty(Navigator.prototype, 'language', { get: () => profileLanguages[0], configurable: true });
          Object.defineProperty(Navigator.prototype, 'languages', { get: () => profileLanguages.slice(), configurable: true });
        }
      }
    }

    // Timezone & Locale Resolver Helpers
    function resolveTimezoneAndLocale(lat, lng, explicitTz, explicitLocale) {
      if (explicitTz && explicitTz !== 'auto') {
        return {
          timeZone: explicitTz,
          offset: getTimezoneOffsetForName(explicitTz),
          locale: explicitLocale || getLocaleForTimezone(explicitTz),
          languages: getLanguagesForTimezone(explicitTz)
        };
      }

      // Geospatial lookup for major regions & cities
      // US East (NY, Boston, DC, Miami)
      if (lat >= 24 && lat <= 48 && lng >= -85 && lng <= -65) {
        return { timeZone: 'America/New_York', offset: isDSTInUS() ? 240 : 300, locale: 'en-US', languages: ['en-US', 'en'] };
      }
      // US West (LA, SF, Seattle)
      if (lat >= 30 && lat <= 50 && lng >= -125 && lng <= -115) {
        return { timeZone: 'America/Los_Angeles', offset: isDSTInUS() ? 420 : 480, locale: 'en-US', languages: ['en-US', 'en'] };
      }
      // US Central (Chicago, Dallas)
      if (lat >= 26 && lat <= 50 && lng >= -105 && lng < -85) {
        return { timeZone: 'America/Chicago', offset: isDSTInUS() ? 300 : 360, locale: 'en-US', languages: ['en-US', 'en'] };
      }
      // UK (London)
      if (lat >= 49 && lat <= 60 && lng >= -8 && lng <= 2) {
        return { timeZone: 'Europe/London', offset: isDSTInEurope() ? -60 : 0, locale: 'en-GB', languages: ['en-GB', 'en'] };
      }
      // France (Paris)
      if (lat >= 42 && lat <= 52 && lng >= -5 && lng <= 9) {
        return { timeZone: 'Europe/Paris', offset: isDSTInEurope() ? -120 : -60, locale: 'fr-FR', languages: ['fr-FR', 'fr', 'en-US'] };
      }
      // Germany (Berlin, Frankfurt)
      if (lat >= 47 && lat <= 55 && lng >= 6 && lng <= 15) {
        return { timeZone: 'Europe/Berlin', offset: isDSTInEurope() ? -120 : -60, locale: 'de-DE', languages: ['de-DE', 'de', 'en-US'] };
      }
      // Japan (Tokyo)
      if (lat >= 30 && lat <= 46 && lng >= 128 && lng <= 146) {
        return { timeZone: 'Asia/Tokyo', offset: -540, locale: 'ja-JP', languages: ['ja-JP', 'ja', 'en-US'] };
      }
      // Singapore
      if (lat >= 1 && lat <= 2 && lng >= 103 && lng <= 105) {
        return { timeZone: 'Asia/Singapore', offset: -480, locale: 'en-SG', languages: ['en-SG', 'zh-SG', 'en'] };
      }
      // Australia (Sydney)
      if (lat >= -40 && lat <= -25 && lng >= 140 && lng <= 155) {
        return { timeZone: 'Australia/Sydney', offset: isDSTInAustralia() ? -660 : -600, locale: 'en-AU', languages: ['en-AU', 'en'] };
      }
      // UAE (Dubai)
      if (lat >= 22 && lat <= 27 && lng >= 51 && lng <= 57) {
        return { timeZone: 'Asia/Dubai', offset: -240, locale: 'ar-AE', languages: ['ar-AE', 'en-US'] };
      }
      // India
      if (lat >= 8 && lat <= 36 && lng >= 68 && lng <= 90) {
        return { timeZone: 'Asia/Kolkata', offset: -330, locale: 'en-IN', languages: ['en-IN', 'hi', 'en-GB'] };
      }

      // Mathematical approximation based on longitude
      const hours = Math.round(lng / 15);
      const offsetMin = -hours * 60;
      let tzName = 'UTC';
      try {
        if (hours === 0) tzName = 'UTC';
        else if (hours > 0) tzName = `Etc/GMT-${hours}`;
        else tzName = `Etc/GMT+${Math.abs(hours)}`;
      } catch (e) {
        tzName = 'UTC';
      }
      return { timeZone: tzName, offset: offsetMin, locale: 'en-US', languages: ['en-US', 'en'] };
    }

    function isDSTInUS() {
      const now = new Date();
      const month = now.getUTCMonth();
      return month >= 2 && month < 10;
    }

    function isDSTInEurope() {
      const now = new Date();
      const month = now.getUTCMonth();
      return month >= 2 && month < 9;
    }

    function isDSTInAustralia() {
      const now = new Date();
      const month = now.getUTCMonth();
      return month >= 9 || month < 3;
    }

    function getTimezoneOffsetForName(name) {
      try {
        const now = new Date();
        const str = now.toLocaleString('en-US', { timeZone: name });
        const targetDate = new Date(str);
        return Math.round((now.getTime() - targetDate.getTime()) / 60000);
      } catch (e) {
        return 0;
      }
    }

    function getLocaleForTimezone(tz) {
      if (tz.includes('Tokyo')) return 'ja-JP';
      if (tz.includes('London')) return 'en-GB';
      if (tz.includes('Paris')) return 'fr-FR';
      if (tz.includes('Berlin')) return 'de-DE';
      if (tz.includes('Sydney')) return 'en-AU';
      if (tz.includes('Dubai')) return 'ar-AE';
      if (tz.includes('Kolkata')) return 'en-IN';
      return 'en-US';
    }

    function getLanguagesForTimezone(tz) {
      if (tz.includes('Tokyo')) return ['ja-JP', 'ja', 'en-US'];
      if (tz.includes('London')) return ['en-GB', 'en'];
      if (tz.includes('Paris')) return ['fr-FR', 'fr', 'en-US'];
      if (tz.includes('Berlin')) return ['de-DE', 'de', 'en-US'];
      if (tz.includes('Sydney')) return ['en-AU', 'en'];
      if (tz.includes('Dubai')) return ['ar-AE', 'en-US'];
      if (tz.includes('Kolkata')) return ['en-IN', 'hi', 'en-GB'];
      return ['en-US', 'en'];
    }

    window.addEventListener('morph-agent-update', (evt) => {
      let data = null;
      if (typeof evt.detail === 'string') {
        try { data = JSON.parse(evt.detail); } catch (e) { }
      } else if (evt.detail && typeof evt.detail === 'object' && Object.keys(evt.detail).length > 0) {
        data = evt.detail;
      }

      if (data) {
        if (window.location.hostname && (window.location.hostname === 'proxyium.com' || window.location.hostname.endsWith('.proxyium.com'))) {
          data.touchSpoofEnabled = false;
          data.geoSpoofEnabled = false;
        }
        window.__MORPH_AGENT_SETTINGS__ = data;
        isSettingsLoaded = true;
        applyStealthSettings(data);

        while (pendingCalls.length > 0) pendingCalls.shift()();
        while (pendingWatches.length > 0) pendingWatches.shift()();
      }
    });

    // Synchronous Geolocation & Permissions Engine
    if (typeof Geolocation !== 'undefined' && Geolocation.prototype) {
      function getMockPos() {
        const s = window.__MORPH_AGENT_SETTINGS__ || {};
        const coords = s.geoCoords || { lat: 40.7128, lng: -74.0060 };
        const lat = Number.isFinite(Number(coords.lat)) && Math.abs(Number(coords.lat)) <= 90 ? Number(coords.lat) : 0;
        const lng = Number.isFinite(Number(coords.lng)) && Math.abs(Number(coords.lng)) <= 180 ? Number(coords.lng) : 0;

        const pos = {
          coords: {
            latitude: lat,
            longitude: lng,
            altitude: null,
            accuracy: 20.0,
            altitudeAccuracy: null,
            heading: null,
            speed: null
          },
          timestamp: Date.now()
        };

        try {
          if (typeof GeolocationPosition !== 'undefined') {
            Object.setPrototypeOf(pos, GeolocationPosition.prototype);
          }
          if (typeof GeolocationCoordinates !== 'undefined') {
            Object.setPrototypeOf(pos.coords, GeolocationCoordinates.prototype);
          }
        } catch (e) { }

        return pos;
      }

      Geolocation.prototype.getCurrentPosition = new Proxy(Geolocation.prototype.getCurrentPosition, {
        apply(target, thisArg, args) {
          const success = args[0];
          if (typeof success !== 'function') throw new TypeError('A geolocation success callback is required');
          const error = args[1];
          const options = args[2];

          const run = () => {
            const s = window.__MORPH_AGENT_SETTINGS__ || {};
            if (s.geoSpoofEnabled) {
              if (typeof success === 'function') {
                setTimeout(() => success(getMockPos()), 0);
              }
            } else {
              Reflect.apply(target, thisArg, args);
            }
          };

          if (isSettingsLoaded) {
            run();
          } else {
            pendingCalls.push(run);
            setTimeout(() => {
              const index = pendingCalls.indexOf(run);
              if (index > -1) {
                pendingCalls.splice(index, 1);
                if (typeof error === 'function') error({code:2,message:'Privacy settings unavailable',PERMISSION_DENIED:1,POSITION_UNAVAILABLE:2,TIMEOUT:3});
              }
            }, 1000);
          }
        }
      });

      const activeWatches = new Map();
      let watchCounter = 1;

      Geolocation.prototype.watchPosition = new Proxy(Geolocation.prototype.watchPosition, {
        apply(target, thisArg, args) {
          const success = args[0];
          if (typeof success !== 'function') throw new TypeError('A geolocation success callback is required');
          const error = args[1];
          const options = args[2];
          const id = watchCounter++;
          const record = {kind:'pending',handle:null,initial:null};
          activeWatches.set(id, record);

          const run = () => {
            if (!activeWatches.has(id)) return;
            const s = window.__MORPH_AGENT_SETTINGS__ || {};
            if (s.geoSpoofEnabled) {
              if (typeof success === 'function') {
                record.initial = setTimeout(() => {if (activeWatches.has(id)) success(getMockPos());}, 0);
                const interval = setInterval(() => {
                  success(getMockPos());
                }, 1000);
                record.kind='mock'; record.handle=interval;
              }
            } else {
              const realId = Reflect.apply(target, thisArg, args);
              record.kind='native'; record.handle=realId;
            }
          };

          if (isSettingsLoaded) {
            run();
          } else {
            pendingWatches.push(run);
            setTimeout(() => {
              const index = pendingWatches.indexOf(run);
              if (index > -1) {
                pendingWatches.splice(index, 1);
                if (activeWatches.has(id) && typeof error === 'function') error({code:2,message:'Privacy settings unavailable'});
                activeWatches.delete(id);
              }
            }, 1000);
          }
          return id;
        }
      });

      Geolocation.prototype.clearWatch = new Proxy(Geolocation.prototype.clearWatch, {
        apply(target, thisArg, args) {
          const id = args[0];
          if (activeWatches.has(id)) {
            const val = activeWatches.get(id);
            clearTimeout(val.initial);
            if (val.kind === 'mock') clearInterval(val.handle);
            if (val.kind === 'native') Reflect.apply(target, thisArg, [val.handle]);
            activeWatches.delete(id);
            return;
          }
          return Reflect.apply(target, thisArg, args);
        }
      });
    }

    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query = new Proxy(navigator.permissions.query, {
        apply(target, thisArg, args) {
          const param = args[0];
          const run = () => {
            const s = window.__MORPH_AGENT_SETTINGS__ || {};
            if (s.geoSpoofEnabled && param && param.name === 'geolocation') {
              return Promise.resolve({
                state: 'granted',
                name: 'geolocation',
                onchange: null,
                addEventListener: function () { },
                removeEventListener: function () { },
                dispatchEvent: function () { return true; }
              });
            }
            return Reflect.apply(target, thisArg, args);
          };

          if (isSettingsLoaded) {
            return run();
          } else {
            return new Promise((resolve, reject) => {
              const task = () => resolve(run());
              pendingCalls.push(task);
              setTimeout(() => {
                const index = pendingCalls.indexOf(task);
                if (index > -1) {
                  pendingCalls.splice(index, 1);
                  resolve(Reflect.apply(target, thisArg, args));
                }
              }, 1000);
            });
          }
        }
      });
    }

    // Cloak Geolocation / Permissions proxies and wrap Battery API safely
    if (typeof Geolocation !== 'undefined' && Geolocation.prototype) {
      cloak(Geolocation.prototype.getCurrentPosition, 'getCurrentPosition');
      cloak(Geolocation.prototype.watchPosition, 'watchPosition');
      cloak(Geolocation.prototype.clearWatch, 'clearWatch');
    }
    if (navigator.permissions && navigator.permissions.query) {
      cloak(navigator.permissions.query, 'query');
    }

    // Bulletproof Top-Level Battery API Spoofing (Bypasses all sync race conditions)
    if (!window.__MORPH_BATTERY_PROTECTED && window.navigator && window.Navigator) {
      window.__MORPH_BATTERY_PROTECTED = true;
      let origGetBattery = null;
      if (Navigator.prototype.getBattery) origGetBattery = Navigator.prototype.getBattery;
      else if (window.navigator.getBattery) origGetBattery = window.navigator.getBattery;

      if (origGetBattery) {
        const spoofBattery = cloak(function getBattery(...args) {
          return new Promise((resolve, reject) => {
            const checkAndResolve = () => {
              const s = window.__MORPH_AGENT_SETTINGS__ || {};
              if (s.jsProtectEnabled !== false && s.batteryProtectEnabled !== false) {
                emitThreat('Battery API', 'Battery values masked');
                const domainHash = Array.from(window.location.hostname || "localhost").reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 100000, 0);
                const hashVal = isNaN(domainHash) ? 0 : domainHash;
                resolve({
                  charging: false,
                  chargingTime: Infinity,
                  dischargingTime: 86400,
                  level: 0.85 - ((hashVal % 10) * 0.01),
                  onchargingchange: null,
                  onchargingtimechange: null,
                  ondischargingtimechange: null,
                  onlevelchange: null
                });
              } else {
                origGetBattery.apply(window.navigator, args).then(resolve).catch(reject);
              }
            };

            if (window.__MORPH_SYNC_LOADED || (window.__MORPH_AGENT_SETTINGS__ && typeof window.__MORPH_AGENT_SETTINGS__.jsProtectEnabled !== 'undefined')) {
              checkAndResolve();
            } else {
              let attempts = 0;
              const interval = setInterval(() => {
                if ((window.__MORPH_AGENT_SETTINGS__ && typeof window.__MORPH_AGENT_SETTINGS__.jsProtectEnabled !== 'undefined') || attempts++ > 50) {
                  clearInterval(interval);
                  checkAndResolve();
                }
              }, 10);
            }
          });
        }, 'getBattery');

        try {
          Object.defineProperty(Navigator.prototype, 'getBattery', { value: spoofBattery, configurable: true });
        } catch (e) {
          window.__MORPH_BATTERY_ERROR = 'NavProto Error: ' + e.message;
        }
        try {
          Object.defineProperty(window.navigator, 'getBattery', { value: spoofBattery, configurable: true });
        } catch (e) {
          window.__MORPH_BATTERY_ERROR = (window.__MORPH_BATTERY_ERROR ? window.__MORPH_BATTERY_ERROR + ' | ' : '') + 'WinNav Error: ' + e.message;
        }
      }
    }
  } catch (e) { }
})();
