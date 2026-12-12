import test from 'node:test';
import assert from 'node:assert/strict';
import engine from '../js/adblock-rules.js';
import { buildBundle, WEBGL_PRESETS, SCREEN_PRESETS } from '../js/identity.mjs';
import { validateConfiguration } from '../js/configuration.mjs';
import { buildSiteAllowRules, uaHeaders } from '../js/network-rules.mjs';
const {
  DEFAULT_FILTER_CATEGORIES: defaults,
  generateDNRAdBlockRules: rules,
  cosmeticSelectors,
  filterEnabled,
  compileFilterRules,
  buildItemFirewallRules,
  extractPageInjections
} = engine;
const state = (id, enabled) => defaults.map(cat => ({ ...cat, subfilters: cat.subfilters.map(sub => ({ ...sub, enabled: sub.id === id ? enabled : sub.enabled })) }));
const blocked = (options, domain) => rules(1000, options).some(rule => rule.action.type === 'block' && rule.condition.urlFilter === `||${domain}^`);

test('each advertised bundled filter controls actual rules or selectors', () => {
  for (const category of defaults) for (const sub of category.subfilters) {
    const enabled = { filtersState: state(sub.id, true) };
    const disabled = { filtersState: state(sub.id, false) };
    const enabledCount = rules(1000, enabled).length + cosmeticSelectors(enabled).length;
    const disabledCount = rules(1000, disabled).length + cosmeticSelectors(disabled).length;
    assert.equal(enabledCount - disabledCount, sub.rulesCount, sub.id);
  }
});
test('ads and trackers have independent switches under the shield master', () => {
  assert.ok(blocked({trackersBlockEnabled: false}, 'doubleclick.net'));
  assert.ok(!blocked({trackersBlockEnabled: false}, 'google-analytics.com'));
  assert.ok(!blocked({filtersState: state('ads', false)}, 'doubleclick.net'));
  assert.ok(blocked({filtersState: state('ads', false)}, 'google-analytics.com'));
  assert.ok(rules(1000, {adBlockEnabled: false}).every(rule => rule.action.type !== 'block'));
  assert.ok(rules(1000, {adBlockEnabled: false}).some(rule => rule.id === 52));
});
test('cosmetic filters obey master, category and optional widget settings', () => {
  assert.deepEqual(cosmeticSelectors({adBlockEnabled: false}), []);
  assert.deepEqual(cosmeticSelectors({adBlockCosmeticEnabled: false}), []);
  assert.ok(!cosmeticSelectors().includes('.cookie-banner'));
  assert.ok(cosmeticSelectors({filtersState: state('annoyances', true)}).includes('.cookie-banner'));
  assert.ok(cosmeticSelectors({}, 'www.google.com').includes('#tads'));
  assert.ok(!cosmeticSelectors({}, 'www.google.com.evil.test').includes('#tads'));
  assert.ok(!cosmeticSelectors({filtersState: state('ads', false)}, 'www.google.com').includes('#tads'));
});
test('network rules have unique IDs and shared services can be allowed', () => {
  const all = rules();
  assert.equal(new Set(all.map(rule => rule.id)).size, all.length);
  for (const domain of ['redirector.googlevideo.com', 'graph.facebook.com', 'i.instagram.com', 'ssl.p.jwpcdn.com']) assert.ok(!blocked({filtersState:state('shared-services',false)}, domain));
  assert.ok(!all.some(rule => rule.condition.urlFilter === '*/banners/*'));
});
test('legacy reference catalogs and malformed saved state use bundled defaults', () => {
  assert.equal(filterEnabled([{id:'adblocking',subfilters:[{id:'adguard_base',enabled:false}]}], 'ads'), true);
  assert.equal(filterEnabled([null, {subfilters:null}], 'social'), false);
});

test('network switch leaves cosmetic filtering and privacy headers available', () => {
  const options = {adBlockNetworkEnabled: false};
  assert.ok(rules(1000, options).every(rule => rule.action.type !== 'block'));
  assert.ok(rules(1000, options).some(rule => rule.id === 52));
  assert.ok(cosmeticSelectors(options).includes('.ad-banner'));
});

const scriptBlocked = (url, options = {}) => rules(1000, options).some(rule => rule.action.type === 'block' && rule.condition.resourceTypes.includes('script') && rule.condition.regexFilter && new RegExp(rule.condition.regexFilter, 'i').test(url));
test('reported ad hosts and mining domain are included, without blocking cloud parents', () => {
  for (const host of ['ads.reddit.com','ads-dev.pinterest.com','advertising.twitter.com','ads.facebook.com','affiliationjs.s3.amazonaws.com','ads.google.com','crypto-loot.org']) assert.ok(blocked({},host),host);
  assert.ok(!blocked({},'s3.amazonaws.com'));
  assert.ok(!blocked({filtersState:state('miners',false)},'crypto-loot.org'));
});
test('ad scripts compile to bounded MV3 script rules controlled by the ads switches', () => {
  for (const url of ['https://example.com/ads.js','https://example.com/js/widget/ads.js?v=1','https://example.com/js/pagead.js','https://example.com/ads/index.js','https://example.com/ad/add.js?x=1']) {
    assert.ok(scriptBlocked(url),url);
    for (const options of [{adBlockEnabled:false},{adBlockNetworkEnabled:false},{filtersState:state('ads',false)}]) assert.ok(!scriptBlocked(url,options));
  }
  for (const url of ['https://example.com/index.js','https://example.com/add.js','https://example.com/downloads.js','https://example.com/ads.json','https://example.com/app.js?file=/ads.js','https://example.com/ads.js/helper.js']) assert.ok(!scriptBlocked(url),url);
});
test('strict services default to blocking and can be explicitly disabled', () => {
  for (const host of ['redirector.googlevideo.com','graph.facebook.com','graph.instagram.com','i.instagram.com','ssl.p.jwpcdn.com']) {
    assert.ok(blocked({},host));
    assert.ok(!blocked({filtersState:state('shared-services',false)},host));
    assert.ok(blocked({filtersState:state('shared-services',true)},host),host);
    assert.ok(!blocked({adBlockEnabled:false,filtersState:state('shared-services',true)},host));
  }
});

test('filter catalog exposes each switch exactly once with a boolean default', () => {
  const switches = defaults.flatMap(category => category.subfilters);
  assert.equal(new Set(switches.map(sub => sub.id)).size, switches.length);
  assert.ok(switches.every(sub => typeof sub.enabled === 'boolean' && !sub.subfilters));
});

test('ad-named banner downloads are blocked without matching generic images', () => {
  const matching = url => rules().filter(r => r.action.type === 'block' && r.condition.regexFilter && new RegExp(r.condition.regexFilter,'i').test(url));
  for (const ext of ['png','gif','swf']) {
    const found = matching(`https://example.com/banners/pr_advertising_ads_banner.${ext}?v=1`);
    assert.equal(found.length,1);
    assert.ok(found[0].condition.resourceTypes.includes('xmlhttprequest'));
  }
  for (const path of ['/banners/header.png','/photos/photo.jpg','/image.png?name=ad_banner.png']) assert.equal(matching('https://example.com'+path).length,0);
});
test('new tracking, video ad and strict service domains follow their owning switches', () => {
  for (const domain of ['connatix.com','fwmrm.net','imasdk.googleapis.com']) {
    assert.ok(blocked({},domain));assert.ok(!blocked({filtersState:state('ads',false)},domain));
  }
  for (const domain of ['bat.bing.com','posthog.com','logx.optimizely.com']) {
    assert.ok(blocked({},domain));assert.ok(!blocked({trackersBlockEnabled:false},domain));
  }
  for (const domain of ['linksynergy.com','consent.cookiebot.com','sdk.privacy-center.org']) {
    assert.ok(blocked({},domain));assert.ok(!blocked({filtersState:state('shared-services',false)},domain));
  }
});

test('expanded ad and telemetry coverage respects independent filter controls', () => {
  for (const domain of ['admob.googleapis.com','ads.tritondigital.com','adsrvr.org','adtago.s3.amazonaws.com']) {
    assert.ok(blocked({},domain));
    assert.ok(!blocked({filtersState:state('ads',false)},domain));
    assert.ok(blocked({trackersBlockEnabled:false},domain));
  }
  for (const domain of ['cdn.mxpnl.com','sstats.adobe.com','va.vercel-scripts.com','stats.wp.com']) {
    assert.ok(blocked({},domain));
    assert.ok(!blocked({trackersBlockEnabled:false},domain));
    assert.ok(blocked({filtersState:state('ads',false)},domain));
  }
  for (const host of ['facebook.com','www.facebook.com','spotify.com','vid.vidyard.com','redditstatic.com','s3.amazonaws.com','ebay.es','imdb.com','itch.io','wayfair.com']) assert.ok(!blocked({},host),host);
});
test('local analytics and advertisement scripts have bounded paths and category ownership', () => {
  for (const path of ['/analytics.js','/js/analytics.min.js?v=1']) {
    const url='https://example.com'+path;
    assert.ok(scriptBlocked(url));
    assert.ok(!scriptBlocked(url,{trackersBlockEnabled:false}));
    assert.ok(!scriptBlocked(url,{adBlockEnabled:false}));
    assert.ok(!scriptBlocked(url,{adBlockNetworkEnabled:false}));
    assert.ok(scriptBlocked(url,{filtersState:state('ads',false)}));
  }
  assert.ok(scriptBlocked('https://example.com/js/advertisement.js'));
  assert.ok(!scriptBlocked('https://example.com/js/advertisement.js',{filtersState:state('ads',false)}));
  for(const path of ['/analytics.json','/myanalytics.js','/app.js?file=/analytics.js','/analytics.js/helper.js']) assert.ok(!scriptBlocked('https://example.com'+path),path);
});

test('customBlockedDomains emits high-priority DNR block rules and respects adBlockEnabled', () => {
  const customRules = rules(1000, { customBlockedDomains: ['tracker.test.org', 'https://ads.example.net/foo'] });
  assert.ok(customRules.some(r => r.action.type === 'block' && r.condition.urlFilter === '||tracker.test.org^'));
  assert.ok(customRules.some(r => r.action.type === 'block' && r.condition.urlFilter === '||ads.example.net^'));
  const offRules = rules(1000, { adBlockEnabled: false, customBlockedDomains: ['tracker.test.org'] });
  assert.ok(!offRules.some(r => r.condition.urlFilter === '||tracker.test.org^'));
});

test('identity bundle honors explicit CPU cores, RAM, GPU, screen, and arch overrides', () => {
  const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36';
  const bundle = buildBundle(ua, 'desktop', {
    cores: 16,
    memory: 12,
    webgl: WEBGL_PRESETS['nvidia-rtx5090'],
    screen: SCREEN_PRESETS['2560x1440'],
    arch: 'arm'
  });
  assert.equal(bundle.cores, 16);
  assert.equal(bundle.memory, 12);
  assert.equal(bundle.arch, 'arm');
  assert.match(bundle.webgl.renderer, /RTX 5090/);
  assert.equal(bundle.screen.width, 2560);
  assert.equal(bundle.screen.height, 1440);
  assert.equal(bundle.webgpu.vendor, 'nvidia');
});

test('configuration validation, site allow rules, and CH headers cover edge cases', () => {
  const valid = validateConfiguration({ globalSettings: { customBlockedDomains: ['bad.example'], webAuthnMode: 'conceal', customHardwareCores: '12', preferredColorScheme: 'auto' } });
  assert.deepEqual(valid.globalSettings.customBlockedDomains, ['bad.example']);
  assert.throws(() => validateConfiguration({ globalSettings: { webAuthnMode: 'invalid-mode' } }));
  assert.throws(() => validateConfiguration({ globalSettings: { preferredColorScheme: 'sepia' } }));
  assert.throws(() => validateConfiguration({ globalSettings: { customBlockedDomains: 'not-an-array' } }));
  const allowRules = buildSiteAllowRules(['127.0.0.1', 'example.com']);
  assert.ok(allowRules.some(r => r.action.type === 'allowAllRequests' && r.condition.requestDomains?.includes('127.0.0.1')));
  assert.ok(allowRules.some(r => r.action.type === 'allow' && r.condition.initiatorDomains?.includes('example.com')));
  assert.ok(uaHeaders('Mozilla/5.0 (Linux; Android 17) AppleWebKit/537.36 EdgA/145.0 Mobile').some(h => h.header === 'Sec-CH-UA' && h.value?.includes('Microsoft Edge')));
});

test('hyper-blocker new filter groups (cname-trackers, malware, anti-paywall, beacon-shield) toggle cleanly', () => {
  assert.ok(blocked({ trackersBlockEnabled: true, filtersState: state('cname-trackers', true) }, 'omtrdc.net'));
  assert.ok(!blocked({ trackersBlockEnabled: false, filtersState: state('cname-trackers', true) }, 'omtrdc.net'));
  assert.ok(!blocked({ filtersState: state('cname-trackers', false) }, 'omtrdc.net'));
  assert.ok(blocked({ filtersState: state('malware', true) }, 'monetag.com'));
  assert.ok(!blocked({ filtersState: state('malware', false) }, 'monetag.com'));
  const beaconEnabled = rules(1000, { trackersBlockEnabled: true, filtersState: state('beacon-shield', true) });
  assert.ok(beaconEnabled.some(r => r.action.type === 'block' && r.condition.domainType === 'thirdParty' && r.condition.resourceTypes?.includes('ping')));
  assert.ok(cosmeticSelectors({ filtersState: state('anti-paywall', true) }).includes('.tp-modal'));
  assert.ok(!cosmeticSelectors({ filtersState: state('anti-paywall', false) }).includes('.tp-modal'));
});

test('compileFilterRules parses uBO, AdGuard, hosts, removeparam, allow, cosmetic, style and scriptlets', () => {
  const syntax = [
    '! Comment line',
    '# Hash comment',
    '||ad.example.com^$3p,script',
    '@@||good.example.com^$domain=news.example.com',
    '0.0.0.0 sinkhole.example.org',
    '||track.example.net^$removeparam=fb_ref',
    'news.example.com##.promo-banner',
    'news.example.com#@#.ad-banner',
    'news.example.com#$#.paywall-blur { filter: none !important; }',
    'news.example.com##+js(set-constant, canRunAds, true)'
  ].join('\n');
  const compiled = compileFilterRules(syntax, { idBase: 500000 });
  const adRule = compiled.dnrRules.find(r => r.condition.urlFilter === '||ad.example.com^');
  assert.equal(adRule.action.type, 'block');
  assert.equal(adRule.condition.domainType, 'thirdParty');
  assert.deepEqual(adRule.condition.resourceTypes, ['script']);

  const allowRule = compiled.dnrRules.find(r => r.condition.urlFilter === '||good.example.com^');
  assert.equal(allowRule.action.type, 'allow');
  assert.deepEqual(allowRule.condition.initiatorDomains, ['news.example.com']);
  assert.ok(allowRule.priority > adRule.priority);

  const sinkhole = compiled.dnrRules.find(r => r.condition.urlFilter === '||sinkhole.example.org^');
  assert.equal(sinkhole.action.type, 'block');

  const removeParamRule = compiled.dnrRules.find(r => r.action.type === 'redirect');
  assert.deepEqual(removeParamRule.action.redirect.transform.queryTransform.removeParams, ['fb_ref']);

  assert.equal(compiled.cosmetic.length, 1);
  assert.equal(compiled.cosmetic[0].selector, '.promo-banner');
  assert.equal(compiled.cosmeticExceptions.length, 1);
  assert.equal(compiled.cosmeticExceptions[0].selector, '.ad-banner');
  assert.equal(compiled.styleInjections.length, 1);
  assert.equal(compiled.scriptlets.length, 1);
  assert.equal(compiled.scriptlets[0].name, 'set-constant');
  assert.deepEqual(compiled.scriptlets[0].args, ['canRunAds', 'true']);

  const siteSelectors = cosmeticSelectors({ customFilterRulesText: syntax }, 'news.example.com');
  assert.ok(siteSelectors.includes('.promo-banner'));
  assert.ok(!siteSelectors.includes('.ad-banner'));

  const inj = extractPageInjections({ customFilterRulesText: syntax }, 'news.example.com');
  assert.equal(inj.styles.length, 1);
  assert.equal(inj.scriptlets.length, 1);
});

test('buildItemFirewallRules & siteBlockerMatrix enforce exact precedence and matrix locks', () => {
  const fwRules = [
    { scopeHost: '*', targetType: 'domain', target: 'cdn.example.com', resourceType: '*', action: 'block' },
    { scopeHost: 'docs.example.com', targetType: 'domain', target: 'cdn.example.com', resourceType: 'script', action: 'allow' },
    { scopeHost: 'docs.example.com', targetType: 'url', target: 'https://api.example.com/pixel?a=1', resourceType: 'xmlhttprequest', action: 'block' }
  ];
  const matrix = { 'strict.example.com': { block3pScripts: true, cosmeticDisabled: true } };
  const built = buildItemFirewallRules(fwRules, matrix);
  const matrixRule = built.find(r => r.condition.initiatorDomains?.includes('strict.example.com'));
  assert.equal(matrixRule.condition.domainType, 'thirdParty');
  assert.deepEqual(matrixRule.condition.resourceTypes, ['script']);

  const globalBlock = built.find(r => r.action.type === 'block' && r.condition.urlFilter === '||cdn.example.com^');
  const siteAllow = built.find(r => r.action.type === 'allow' && r.condition.urlFilter === '||cdn.example.com^');
  const urlBlock = built.find(r => r.action.type === 'block' && r.condition.urlFilter === '|https://api.example.com/pixel?a=1');
  assert.ok(globalBlock);
  assert.ok(urlBlock);
  assert.ok(siteAllow.priority > globalBlock.priority);
  assert.ok(siteAllow.condition.initiatorDomains.includes('docs.example.com'));
  assert.deepEqual(cosmeticSelectors({ siteBlockerMatrix: matrix }, 'strict.example.com'), []);
});
