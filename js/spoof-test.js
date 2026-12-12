        // Apply theme from storage (syncs both html and body for light/dark token consistency)
        const applyLabTheme = (isDark) => {
            document.documentElement.classList.toggle('dark-mode', isDark);
            document.documentElement.classList.toggle('light-mode', !isDark);
            document.body.classList.toggle('dark-mode', isDark);
            document.body.classList.toggle('light-mode', !isDark);
        };
        const browser = window.browser || window.chrome;
        if (browser && browser.storage) {
            browser.storage.local.get(['theme']).then((data) => {
                if (data.theme === 'light') {
                    applyLabTheme(false);
                } else if (!data.theme && !window.matchMedia('(prefers-color-scheme: dark)').matches) {
                    applyLabTheme(false);
                } else {
                    applyLabTheme(true);
                }
            });
        }
        
        document.getElementById('themeToggle').addEventListener('click', () => {
            const isDark = !document.body.classList.contains('dark-mode');
            applyLabTheme(isDark);
            if (browser && browser.storage) {
                browser.storage.local.set({ theme: isDark ? 'dark' : 'light' });
            }
        });

        // 1. Hardware (Configured Spoof Profile + Context)
        async function renderConfiguredHardware() {
            const hwEl = document.getElementById('hw');
            const localStr = `Extension Context CPU: ${navigator.hardwareConcurrency} cores\nExtension Context RAM: ${navigator.deviceMemory || 'N/A'} GB`;
            if (!browser || !browser.storage || !browser.storage.local) {
                hwEl.innerHTML = `<pre>${localStr}</pre>`;
                return;
            }
            const res = await browser.storage.local.get([
                'selectedUA', 'identityBundle', 'customHardwareCores', 'customDeviceMemory',
                'customWebglPreset', 'customScreenPreset', 'customArch', 'hardwareHarmonizeEnabled'
            ]);
            const identity = globalThis.MorphIdentity;
            const bundle = (identity && identity.buildBundle(res.selectedUA || navigator.userAgent, 'desktop', {
                cores: res.customHardwareCores && res.customHardwareCores !== 'auto' ? Number(res.customHardwareCores) : (res.identityBundle && res.identityBundle.cores) || null,
                memory: res.customDeviceMemory && res.customDeviceMemory !== 'auto' ? Number(res.customDeviceMemory) : (res.identityBundle && res.identityBundle.memory) || null,
                webgl: res.customWebglPreset && identity.WEBGL_PRESETS ? identity.WEBGL_PRESETS[res.customWebglPreset] : (res.identityBundle && res.identityBundle.webgl) || null,
                screen: res.customScreenPreset && identity.SCREEN_PRESETS ? identity.SCREEN_PRESETS[res.customScreenPreset] : (res.identityBundle && res.identityBundle.screen) || null,
                arch: res.customArch && res.customArch !== 'auto' ? res.customArch : ''
            })) || res.identityBundle || {};
            const lines = [
                `Harmonization: ${res.hardwareHarmonizeEnabled !== false ? 'ENABLED' : 'DISABLED'}`,
                `Spoofed CPU Cores: ${bundle.cores || res.customHardwareCores || navigator.hardwareConcurrency} cores`,
                `Spoofed RAM: ${bundle.memory || res.customDeviceMemory || navigator.deviceMemory || '-'} GB`,
                `Spoofed Architecture: ${bundle.arch || bundle.architecture || 'auto'}`,
                `Spoofed GPU: ${(bundle.webgl && bundle.webgl.renderer) || 'Profile Default'}`,
                `Spoofed Screen: ${bundle.screen ? `${bundle.screen.width}x${bundle.screen.height}` : 'Profile Default'}`,
                `---`,
                localStr
            ];
            hwEl.textContent = '';
            const pre = document.createElement('pre');
            pre.textContent = lines.join('\n');
            hwEl.appendChild(pre);
        }
        renderConfiguredHardware();

        // 2. Timezone
        const offset = new Date().getTimezoneOffset();
        let tzStr = `Timezone Offset: ${offset} minutes\n`;
        if (window.Intl) {
            tzStr += `Intl Timezone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`;
        }
        document.getElementById('tz').innerHTML = `<pre>${tzStr}</pre>`;

        // 3. WebGL
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
            const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
            document.getElementById('webgl').innerHTML = `<pre>Vendor: ${vendor}\nRenderer: ${renderer}</pre>`;
        } catch (e) {
            document.getElementById('webgl').innerText = "WebGL Error or Blocked";
        }

        // 4. Canvas Hash
        function getCanvasHash() {
            const canvas = document.createElement('canvas');
            // Adding willReadFrequently to suppress Chrome warnings during readback operations
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            ctx.textBaseline = "top";
            ctx.font = "14px 'Arial'";
            ctx.fillStyle = "#f60";
            ctx.fillRect(125,1,62,20);
            ctx.fillStyle = "#069";
            ctx.fillText("MorphAgent", 2, 15);
            ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
            ctx.fillText("MorphAgent", 4, 17);
            const data = canvas.toDataURL();
            let hash = 0;
            for (let i = 0; i < data.length; i++) {
                hash = ((hash << 5) - hash) + data.charCodeAt(i);
                hash |= 0; 
            }
            return hash;
        }
        document.getElementById('canvas').innerHTML = `<pre>Canvas Hash: ${getCanvasHash()}</pre>`;

        // 5. Screen Metrics
        const screenStr = `Screen: ${screen.width}x${screen.height}\nColor Depth: ${screen.colorDepth}-bit\nWindow: ${window.innerWidth}x${window.innerHeight}`;
        document.getElementById('screen-info').innerHTML = `<pre>${screenStr}</pre>`;

        // 6. Media Devices
        if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
            navigator.mediaDevices.enumerateDevices().then(devices => {
                let out = '';
                devices.forEach(d => { out += `${d.kind}: ${d.label} (ID: ${d.deviceId})\n`; });
                document.getElementById('media-out').innerText = out;
            }).catch(e => {
                document.getElementById('media-out').innerText = `Error: ${e.message}`;
            });
        }

        // 7. DRM / EME
        async function checkDRM() {
            // Adding robustness level to suppress Chrome deprecation/unexpected behavior warnings
            const config = [{ 
                initDataTypes: ['cenc'], 
                videoCapabilities: [{ contentType: 'video/mp4; codecs="avc1.42E01E"', robustness: 'SW_SECURE_CRYPTO' }] 
            }];
            let out = '';
            
            try {
                await navigator.requestMediaKeySystemAccess('com.widevine.alpha', config);
                out += '[SUPPORTED] Widevine\n';
            } catch (e) { out += '[BLOCKED] Widevine\n'; }
            
            try {
                await navigator.requestMediaKeySystemAccess('com.microsoft.playready', config);
                out += '[SUPPORTED] PlayReady\n';
            } catch (e) { out += '[BLOCKED] PlayReady (Protected)\n'; }
            
            try {
                await navigator.requestMediaKeySystemAccess('com.apple.fps.1_0', config);
                out += '[SUPPORTED] FairPlay\n';
            } catch (e) { out += '[BLOCKED] FairPlay (Protected)\n'; }
            
            document.getElementById('drm-out').innerText = out;
        }
        checkDRM();

        // 8. Battery API
        if (navigator.getBattery) {
            const isExtPage = location.protocol === 'chrome-extension:' || location.protocol === 'moz-extension:';
            navigator.getBattery().then(b => {
                if (isExtPage) {
                    const pct = (b && typeof b.level === 'number') ? `${Math.round(b.level * 100)}%` : 'N/A';
                    const chg = (b && typeof b.charging === 'boolean') ? b.charging : 'N/A';
                    document.getElementById('battery-out').innerText = `Level: ${pct}\nCharging: ${chg}\nScope: Extension page (native context)\nUse "Inspect Website Tab" above for web spoofing`;
                    return;
                }
                const loaded = !!(window.__MORPH_AGENT_SETTINGS__ || window.__MORPH_FLAGS__);
                if (b && typeof b.level !== 'undefined') {
                    document.getElementById('battery-out').innerText = `Level: ${Math.round(b.level * 100)}%\nCharging: ${b.charging}\nStealth Active: ${loaded ? 'YES' : 'NO'}`;
                } else {
                    document.getElementById('battery-out').innerText = `Raw Battery Data: ${JSON.stringify(b)}\nStealth Active: ${loaded ? 'YES' : 'NO'}`;
                }
            }).catch(err => {
                document.getElementById('battery-out').innerText = `Error: ${err.message}`;
            });
        } else {
            document.getElementById('battery-out').innerText = `Battery API Not Supported`;
        }

        // 9. Network API
        if (navigator.connection) {
            const c = navigator.connection;
            document.getElementById('network-out').innerText = `Effective Type: ${c.effectiveType}\nDownlink: ${c.downlink} Mbps\nRTT: ${c.rtt} ms`;
        } else {
            document.getElementById('network-out').innerText = `Network Information API Not Supported`;
        }

        // 10. ClientRects
        const testEl = document.createElement('div');
        testEl.style.width = '100px';
        testEl.style.height = '100px';
        testEl.style.position = 'absolute';
        document.body.appendChild(testEl);
        const rect = testEl.getBoundingClientRect();
        document.getElementById('dom-out').innerText = `Width: ${rect.width}\nHeight: ${rect.height}`;
        testEl.remove();

        // 11. Font Hash
        const fontTest = document.createElement('span');
        fontTest.innerText = "mmmmmmmmmmllllliii";
        fontTest.style.fontSize = "72px";
        fontTest.style.position = "absolute";
        fontTest.style.visibility = "hidden";
        document.body.appendChild(fontTest);
        document.getElementById('font-out').innerText = `OffsetWidth: ${fontTest.offsetWidth}\nOffsetHeight: ${fontTest.offsetHeight}`;
        fontTest.remove();

        async function populateTargetTabs() {
            const select = document.getElementById('lab-target-tab');
            if (!select || !browser || !browser.tabs) return [];
            const allTabs = await browser.tabs.query({});
            const webTabs = allTabs.filter(t => t && t.id && /^https?:/i.test(t.url || ''));
            const prev = select.value;
            select.textContent = '';
            if (!webTabs.length) {
                const opt = document.createElement('option');
                opt.value = '';
                opt.textContent = 'No HTTP/HTTPS website tab open';
                select.appendChild(opt);
                return [];
            }
            webTabs.forEach(t => {
                const opt = document.createElement('option');
                opt.value = String(t.id);
                let host = t.url;
                try { host = new URL(t.url).hostname; } catch {}
                opt.textContent = `${host} — ${(t.title || t.url).slice(0, 48)}`;
                select.appendChild(opt);
            });
            if (prev && webTabs.some(t => String(t.id) === prev)) {
                select.value = prev;
            }
            return webTabs;
        }

        async function readProfileDiff() {
            const output = document.getElementById('profile-diff');
            const webauthnOut = document.getElementById('webauthn-out');
            const safetynetOut = document.getElementById('safetynet-out');
            const api = window.browser || window.chrome;
            if (!api || !api.storage || !api.scripting || !api.tabs) {
                output.textContent = 'Open this lab from the extension to inspect open website tabs.';
                return;
            }

            await renderConfiguredHardware();
            const stored = await api.storage.local.get([
                'selectedUA', 'identityBundle', 'customHardwareCores', 'customDeviceMemory',
                'customWebglPreset', 'customScreenPreset', 'customArch',
                'webAuthnSpoofEnabled', 'webAuthnMode', 'safetyNetSpoofEnabled', 'peripheralsShieldEnabled'
            ]);
            const identity = globalThis.MorphIdentity;
            const bundle = (identity && identity.buildBundle(stored.selectedUA || navigator.userAgent, 'desktop', {
                cores: stored.customHardwareCores && stored.customHardwareCores !== 'auto' ? Number(stored.customHardwareCores) : (stored.identityBundle && stored.identityBundle.cores) || null,
                memory: stored.customDeviceMemory && stored.customDeviceMemory !== 'auto' ? Number(stored.customDeviceMemory) : (stored.identityBundle && stored.identityBundle.memory) || null,
                webgl: stored.customWebglPreset && identity.WEBGL_PRESETS ? identity.WEBGL_PRESETS[stored.customWebglPreset] : (stored.identityBundle && stored.identityBundle.webgl) || null,
                screen: stored.customScreenPreset && identity.SCREEN_PRESETS ? identity.SCREEN_PRESETS[stored.customScreenPreset] : (stored.identityBundle && stored.identityBundle.screen) || null,
                arch: stored.customArch && stored.customArch !== 'auto' ? stored.customArch : ''
            })) || stored.identityBundle;

            const intended = bundle ? [
                `User agent: ${bundle.ua || stored.selectedUA || ''}`,
                `Screen: ${bundle.screen ? bundle.screen.width + 'x' + bundle.screen.height : '(profile default)'}`,
                `Cores / memory: ${bundle.cores || '-'} / ${bundle.memory || '-'} GB`,
                `Arch: ${bundle.arch || bundle.architecture || 'auto'}`,
                `Language: ${(bundle.languages && bundle.languages[0]) || '(location spoof owns language)'}`,
                `GPU: ${bundle.webgl ? bundle.webgl.renderer : '-'}`,
                `WebGPU: ${bundle.webgpu ? bundle.webgpu.description || bundle.webgpu.vendor : '-'}`,
                `WebAuthn Shield: ${stored.webAuthnSpoofEnabled !== false ? stored.webAuthnMode || 'harmonized' : 'disabled'}`,
                `SafetyNet Guard: ${stored.safetyNetSpoofEnabled !== false ? 'enabled' : 'disabled'}`
            ] : [`User agent: ${stored.selectedUA || '(default)'}`];

            const webTabs = await populateTargetTabs();
            const tabSelect = document.getElementById('lab-target-tab');
            const selectedTabId = tabSelect && tabSelect.value ? parseInt(tabSelect.value, 10) : (webTabs[0] && webTabs[0].id);

            let visible = 'Open any website tab (e.g., https://example.com) and click Inspect Website Tab above to verify live injection.';
            let authSummary = `Configured Mode: ${stored.webAuthnSpoofEnabled !== false ? (stored.webAuthnMode || 'harmonized') : 'disabled'}\n`;
            let safetySummary = `Configured Guard: ${stored.safetyNetSpoofEnabled !== false ? 'enabled' : 'disabled'}\n`;

            if (typeof PublicKeyCredential !== 'undefined') {
                try {
                    const localUvpa = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
                    authSummary += `Extension Context UVPA: ${localUvpa}\n`;
                } catch {}
            }
            safetySummary += `Extension Context webdriver: ${!!navigator.webdriver}\n`;

            if (selectedTabId) {
                try {
                    const [probe] = await api.scripting.executeScript({
                        target: { tabId: selectedTabId },
                        world: 'MAIN',
                        func: async () => {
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

                            let uvpa = 'unsupported', cma = 'unsupported';
                            if (typeof PublicKeyCredential !== 'undefined') {
                                try { uvpa = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch (e) { uvpa = e.message; }
                                if (PublicKeyCredential.isConditionalMediationAvailable) {
                                    try { cma = await PublicKeyCredential.isConditionalMediationAvailable(); } catch {}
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

                            let workerSummary = null;
                            try {
                                const wUrl = URL.createObjectURL(new Blob([
                                    'self.postMessage({ua:navigator.userAgent,platform:navigator.platform,cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory});'
                                ], { type: 'text/javascript' }));
                                workerSummary = await new Promise(resolve => {
                                    const w = new Worker(wUrl);
                                    w.onmessage = e => { w.terminate(); URL.revokeObjectURL(wUrl); resolve(e.data); };
                                    setTimeout(() => { w.terminate(); URL.revokeObjectURL(wUrl); resolve(null); }, 1000);
                                });
                            } catch {}

                            let webgpuDesc = 'n/a';
                            try {
                                if (navigator.gpu && navigator.gpu.requestAdapter) {
                                    const ad = await navigator.gpu.requestAdapter();
                                    if (ad && ad.info) webgpuDesc = ad.info.description || ad.info.vendor || 'present';
                                }
                            } catch {}

                            let storageBucketGiB = 'n/a';
                            try {
                                if (navigator.storage && navigator.storage.estimate) {
                                    const est = await navigator.storage.estimate();
                                    if (est && est.quota) storageBucketGiB = `${Math.round(est.quota / 1073741824)} GiB`;
                                }
                            } catch {}

                            const pointerCoarse = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false;

                            return {
                                ua: navigator.userAgent,
                                platform: navigator.platform,
                                language: navigator.language,
                                cores: navigator.hardwareConcurrency,
                                memory: navigator.deviceMemory,
                                screen: `${screen.width}x${screen.height} (outer ${window.outerWidth}x${window.outerHeight})`,
                                glVendor,
                                glRenderer,
                                webgpuDesc,
                                storageBucketGiB,
                                pointerCoarse,
                                usb: typeof navigator.usb,
                                hid: typeof navigator.hid,
                                bluetooth: typeof navigator.bluetooth,
                                gpu: !!(navigator.gpu),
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
                    const val = probe && probe.result;
                    if (val) {
                        const matrixBody = document.getElementById('parity-matrix-body');
                        if (matrixBody) {
                            const w = val.workerSummary || {};
                            const expUa = (bundle && bundle.ua) || stored.selectedUA || '';
                            const expScreen = bundle && bundle.screen ? `${bundle.screen.width}x${bundle.screen.height}` : '-';
                            const expGl = bundle && bundle.webgl ? bundle.webgl.renderer : '-';
                            const expGpu = bundle && bundle.webgpu ? (bundle.webgpu.description || bundle.webgpu.vendor) : '-';
                            const rows = [
                                ['User-Agent', expUa, val.ua, w.ua || '-', expUa === val.ua],
                                ['CPU / RAM', `${bundle?.cores || '-'}c / ${bundle?.memory || '-'} GB`, `${val.cores}c / ${val.memory} GB`, `${w.cores || '-'}c / ${w.memory || '-'} GB`, (!bundle?.cores || val.cores === bundle.cores) && (!bundle?.memory || val.memory === bundle.memory)],
                                ['Platform', bundle?.platform || '-', val.platform, w.platform || '-', !bundle?.platform || val.platform === bundle.platform],
                                ['Screen & Pointer', `${expScreen} (${bundle?.pointerCoarse ? 'coarse' : 'fine'})`, `${val.screen.split(' ')[0]} (${val.pointerCoarse ? 'coarse' : 'fine'})`, 'n/a', !bundle?.screen || val.screen.startsWith(expScreen)],
                                ['WebGL Renderer', expGl, val.glRenderer, 'synced', !expGl || expGl === '-' || val.glRenderer === expGl],
                                ['WebGPU / Storage', `${expGpu}`, `${val.webgpuDesc} · ${val.storageBucketGiB}`, 'n/a', true],
                                ['WebDriver / CDC', 'false (0 markers)', `${val.webdriver} (${val.cdcCount} cdc)`, 'clean', !val.webdriver && val.cdcCount === 0 && val.toStringCloaked]
                            ];
                            matrixBody.replaceChildren(...rows.map(([surf, conf, pageVal, workerVal, ok]) => {
                                const tr = document.createElement('tr');
                                [surf, conf, pageVal, workerVal].forEach(txt => {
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

                        visible = [
                            `User-Agent: ${val.ua}`,
                            `Platform / Language: ${val.platform} / ${val.language}`,
                            `CPU Cores / RAM: ${val.cores} / ${val.memory} GB`,
                            `Screen / Outer: ${val.screen}`,
                            `WebGL Renderer: ${val.glRenderer}`,
                            `WebGPU Adapter: ${val.webgpuDesc}`,
                            `Storage Bucket Quota: ${val.storageBucketGiB}`,
                            `Media Pointer: ${val.pointerCoarse ? 'coarse (touch)' : 'fine (mouse)'}`,
                            `Peripherals (USB/HID/BT): ${val.usb} / ${val.hid} / ${val.bluetooth}`,
                            `WebGPU Present: ${val.gpu}`
                        ].join('\n');

                        authSummary += [
                            `---`,
                            `Page UV Platform Auth: ${val.uvpa}`,
                            `Page Conditional Mediation: ${val.cma}`,
                            `USB/HID Security Key Surface: ${val.usb} / ${val.hid}`
                        ].join('\n');

                        safetySummary += [
                            `---`,
                            `Page navigator.webdriver: ${val.webdriver}`,
                            `Automation CDC Markers Found: ${val.cdcCount}`,
                            `Function.toString Cloaked: ${val.toStringCloaked}`,
                            `window.chrome Present: ${val.hasChromeObj}`
                        ].join('\n');
                    }
                } catch (error) {
                    visible = `Could not inspect tab (${error.message}).`;
                }
            }

            output.textContent = `Configured (Intended)\n${intended.join('\n')}\n\nObserved on Selected Website Tab\n${visible}`;
            if (webauthnOut) webauthnOut.textContent = authSummary;
            if (safetynetOut) safetynetOut.textContent = safetySummary;
        }
        document.getElementById('profile-diff-run').addEventListener('click', readProfileDiff);
        document.getElementById('lab-target-tab')?.addEventListener('change', readProfileDiff);
        readProfileDiff();
    
