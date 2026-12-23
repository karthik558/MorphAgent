import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { WEBGPU_TIERS, webgpuFor, osPlatformFor, storageQuotaFor, keyboardLayoutFor, buildBundle, workerPrelude } from '../js/identity.mjs';
import { buildProxyPacScript, buildBounceStripRules } from '../js/network-rules.mjs';
import { validateConfiguration } from '../js/configuration.mjs';

test('identity exports harmonized WebGPU limits, OS platform, keyboard map, quota buckets, and worker prelude', () => {
  const gpu = webgpuFor('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/146.0.0.0', 'nvidia-rtx5090');
  assert.equal(gpu.limits.maxBufferSize, WEBGPU_TIERS.desktopHigh.maxBufferSize);
  assert.equal(osPlatformFor('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)'), 'iPhone');
  assert.equal(osPlatformFor('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4)'), 'MacIntel');
  assert.equal(storageQuotaFor('iPhone', 'mobile'), 8589934592);
  assert.equal(storageQuotaFor('Windows NT 10.0', 'desktop'), 137438953472);
  assert.equal(new Map(keyboardLayoutFor('Windows', 'fr-FR')).get('KeyA'), 'q');

  const bundle = buildBundle('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/146.0.0.0', 'desktop', { cores: 16, memory: 32 });
  assert.equal(bundle.platform, 'Win32');
  assert.equal(bundle.storageQuotaBytes, 137438953472);
  const prelude = workerPrelude(bundle);
  assert.ok(prelude.includes("'platform'"));
  assert.ok(prelude.includes('Win32'));
});

test('buildProxyPacScript generates split include-domain routing and respects bypassList', () => {
  const script = buildProxyPacScript({
    protocol: 'socks5',
    host: '127.0.0.1',
    port: 9050,
    bypassList: 'local.example',
    includeDomains: 'target.example, whoer.net',
    splitMode: 'include'
  });
  const ctx = vm.createContext({
    isPlainHostName: (h) => !h.includes('.'),
    shExpMatch: (str, pat) => new RegExp('^' + pat.replace(/\./g, '\\.').replace(/\*/g, '.*') + '$').test(str),
    dnsDomainIs: (h, suffix) => h.toLowerCase().endsWith(suffix.toLowerCase())
  });
  vm.runInContext(script, ctx);
  assert.equal(ctx.FindProxyForURL('https://target.example/a', 'target.example'), 'SOCKS5 127.0.0.1:9050');
  assert.equal(ctx.FindProxyForURL('https://sub.whoer.net/', 'sub.whoer.net'), 'SOCKS5 127.0.0.1:9050');
  assert.equal(ctx.FindProxyForURL('https://other.example/', 'other.example'), 'DIRECT');
  assert.equal(ctx.FindProxyForURL('http://localhost:8080/', 'localhost'), 'DIRECT');
  assert.equal(ctx.FindProxyForURL('https://local.example/', 'local.example'), 'DIRECT');
});

test('buildBounceStripRules strips common cross-site tracking params cleanly', () => {
  assert.deepEqual(buildBounceStripRules(false), []);
  const rules = buildBounceStripRules(true);
  assert.equal(rules.length, 1);
  assert.equal(rules[0].action.type, 'redirect');
  assert.ok(rules[0].action.redirect.transform.queryTransform.removeParams.includes('fbclid'));
  assert.ok(rules[0].action.redirect.transform.queryTransform.removeParams.includes('utm_source'));
});

test('configuration schema accepts pinnedProfiles, tabPersonas, popupCollapsedGroups, and split proxy fields while rejecting invalid proxy modes', () => {
  const valid = validateConfiguration({
    globalSettings: {
      pinnedProfiles: [{ label: 'Win Chrome', ua: 'Mozilla/5.0 Chrome/146.0', cat: 'desktop' }],
      tabPersonas: { '12': { ua: 'Mozilla/5.0 Chrome/146.0', category: 'desktop' } },
      popupCollapsedGroups: { 'sec-apply': true },
      proxyConfig: {
        enabled: true,
        mode: 'manual',
        protocol: 'socks5',
        host: '127.0.0.1',
        port: 9050,
        splitMode: 'include',
        includeDomains: 'example.com',
        username: 'user1',
        password: 'pw1'
      }
    }
  });
  assert.equal(valid.globalSettings.pinnedProfiles.length, 1);
  assert.equal(valid.globalSettings.proxyConfig.splitMode, 'include');

  assert.throws(() => validateConfiguration({
    globalSettings: {
      proxyConfig: { enabled: true, mode: 'manual', protocol: 'socks5', host: '127.0.0.1', port: 9050, splitMode: 'bad' }
    }
  }), /routing mode/);
});

test('inject.js fixes Android platform typo and wraps blob/data workers cleanly', () => {
  const injectSrc = fs.readFileSync(new URL('../js/inject.js', import.meta.url), 'utf8');
  assert.equal(injectSrc.includes('Linux armv81'), false);
  assert.ok(injectSrc.includes("if (str.includes('Android')) return 'Linux armv8l';"));
  assert.ok(injectSrc.includes('deferredRevokeUrls'));
  assert.ok(injectSrc.includes('WebGL2RenderingContext'));
});

test('popup uses a thin scrollbar, footer uses love icon by Karthik Lal, toggles use red action color, and spoof_test has clean dedicated tabs', () => {
  const popupCss = fs.readFileSync(new URL('../css/popup.css', import.meta.url), 'utf8');
  const refinementsCss = fs.readFileSync(new URL('../css/refinements.css', import.meta.url), 'utf8');
  const advCss = fs.readFileSync(new URL('../css/advanced-settings.css', import.meta.url), 'utf8');
  const popupHtml = fs.readFileSync(new URL('../popup.html', import.meta.url), 'utf8');
  const advHtml = fs.readFileSync(new URL('../advanced-settings.html', import.meta.url), 'utf8');
  const labHtml = fs.readFileSync(new URL('../spoof_test.html', import.meta.url), 'utf8');

  assert.ok(/\.main-content\s*\{[^}]*scrollbar-width: thin;/.test(popupCss));
  assert.ok(popupCss.includes('::-webkit-scrollbar'));
  assert.ok(refinementsCss.includes('input:checked + .toggle-slider { background-color: var(--accent-red); }'));
  assert.equal(advCss.includes('background-color: var(--accent-green);'), false);
  assert.ok(popupHtml.includes('Made with') && popupHtml.includes('heart-icon') && popupHtml.includes('>Karthik Lal</a>'));
  assert.ok(advHtml.includes('Made with') && advHtml.includes('heart-icon') && advHtml.includes('>Karthik Lal</a>'));
  assert.ok(labHtml.includes('Made with') && labHtml.includes('heart-icon') && labHtml.includes('>Karthik Lal</a>'));
  assert.ok(advHtml.includes('href="spoof_test.html"'));
  assert.ok(labHtml.includes('js/select-controls.js'));
  assert.ok(labHtml.includes('js/profiles.js'));
  assert.ok(labHtml.includes('id="lab-autofix-btn"'));
  assert.equal(labHtml.includes('ADVANCED SETTINGS'), false);
  assert.ok(labHtml.includes('data-lab-tab="lab-section-studio"'));
  assert.ok(labHtml.includes('value="conceal"') && !labHtml.includes('value="concealed"'));
});

test('popup Manage prefill, multi-site Website Rules, and Spoof Lab effective scope stay synchronized', () => {
  const popupJs = fs.readFileSync(new URL('../js/popup.js', import.meta.url), 'utf8');
  const advJs = fs.readFileSync(new URL('../js/advanced-settings.js', import.meta.url), 'utf8');
  const labJs = fs.readFileSync(new URL('../js/spoof-test.js', import.meta.url), 'utf8');
  const bgJs = fs.readFileSync(new URL('../js/background.js', import.meta.url), 'utf8');

  assert.ok(popupJs.includes('?site=${encodeURIComponent(cleanHost)}#section-rules'));
  assert.ok(popupJs.includes("settings.applyScope === 'current'"));
  assert.ok(bgJs.includes("'applyScope', 'shieldMode'"));
  assert.equal(popupJs.includes('selectedUA: navigator.userAgent'), false);
  assert.ok(advJs.includes("urlParams.get('site')"));
  assert.ok(advJs.includes('renderRuleSiteChips'));
  assert.ok(labJs.includes('resolveEffectiveTabState'));
  assert.ok(labJs.includes("return 'gaming';"));
});
