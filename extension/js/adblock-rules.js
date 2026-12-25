// adblock-rules.js - MorphAgent 5.2.0
// Universal High-Efficiency Ad, Tracker, Telemetry & DNS Rule Engine
// Bundled network and cosmetic rules for MV3 DeclarativeNetRequest

(function (root, factory) {
  const mod = factory();
  if (root) {
    root.MorphAgentAdBlock = mod;
    root.DNS_PROVIDERS = mod.DNS_PROVIDERS;
    root.AD_TRACKER_DOMAINS = mod.AD_TRACKER_DOMAINS;
    root.COSMETIC_AD_SELECTORS = mod.COSMETIC_AD_SELECTORS;
    root.SCRIPT_BLOCK_PATTERNS = mod.SCRIPT_BLOCK_PATTERNS;
    root.DEFAULT_FILTER_CATEGORIES = mod.DEFAULT_FILTER_CATEGORIES;
    root.TRACKING_URL_PARAMS = mod.TRACKING_URL_PARAMS;
    root.SEARCH_ENGINE_DOMAINS = mod.SEARCH_ENGINE_DOMAINS;
    root.generateDNRAdBlockRules = mod.generateDNRAdBlockRules;
  }
  if (typeof exports === 'object' && typeof module !== 'undefined') {
    module.exports = mod;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {

  // DNS Resolver Profiles
  const DNS_PROVIDERS = {
    adguard: {
      id: 'adguard',
      name: 'AdGuard DNS (Ad & Threat Shield)',
      doh: 'https://dns.adguard-dns.com/dns-query',
      ips: ['94.140.14.14', '94.140.15.15'],
      tag: 'Ad & Phishing Shield',
      description: 'Cryptographically blocks ads, telemetry, phishing, and scam domains at DNS resolution.'
    },
    cloudflare: {
      id: 'cloudflare',
      name: 'Cloudflare 1.1.1.1 (Ultra-Fast Privacy)',
      doh: 'https://cloudflare-dns.com/dns-query',
      ips: ['1.1.1.1', '1.0.0.1'],
      tag: 'Ultra-Fast Privacy',
      description: 'Pioneer in consumer privacy. Zero-logging policy with DNSSEC encryption and extreme speed.'
    },
    quad9: {
      id: 'quad9',
      name: 'Quad9 (Malware & Botnet Shield)',
      doh: 'https://dns.quad9.net/dns-query',
      ips: ['9.9.9.9', '149.112.112.112'],
      tag: 'Malware Defense',
      description: 'Threat intelligence matrix maintained with global CERTs blocking botnets, ransomware & spyware.'
    },
    nextdns: {
      id: 'nextdns',
      name: 'NextDNS (Cloud Firewall)',
      doh: 'https://dns.nextdns.io',
      ips: ['45.90.28.0', '45.90.30.0'],
      tag: 'Next-Gen Firewall',
      description: 'Cloud-based DNS shield providing deep telemetry prevention and CNAME uncloaking defense.'
    },
    cleanbrowsing: {
      id: 'cleanbrowsing',
      name: 'CleanBrowsing (Family Safe)',
      doh: 'https://doh.cleanbrowsing.org/doh/family-filter/',
      ips: ['185.228.168.168', '185.228.169.168'],
      tag: 'Family Safe',
      description: 'Family protection filter blocking adult content, phishing domains, and malicious proxy networks.'
    },
    direct: {
      id: 'direct',
      name: 'System Default (Direct)',
      doh: '',
      ips: [],
      tag: 'Standard DNS',
      description: 'Resolves domains via your local operating system network settings.'
    },
    custom: {
      id: 'custom',
      name: 'Custom DoH Endpoint',
      doh: '',
      ips: [],
      tag: 'User Defined',
      description: 'Route through your private Pi-hole, AdGuard Home, or personal DoH resolver endpoint.'
    }
  };

  // Bundled Ad, Tracking, Telemetry & Fingerprinting Domain List
  const AD_TRACKER_DOMAINS = [
    // Dedicated advertising hosts (domain rules also cover their subdomains).
    'ads.reddit.com',
    'connatix.com',
    'fls-na.amazon.com',
    'ad.mail.ru',
    'target.my.com',
    'tags.crwdcntrl.net',
    'trackcmp.net',
    'fwmrm.net',
    'imasdk.googleapis.com',
    'bat.bing.com',
    'posthog.com',
    'logx.optimizely.com',
    'ads-dev.pinterest.com',
    'advertising.twitter.com',
    'ads.facebook.com',
    'affiliationjs.s3.amazonaws.com',
    'ads.google.com',
    'hotjar-analytics.com',
    'crypto-loot.org',
    // --- Google Ads, DoubleClick, Syndication & Telemetry ---
    'doubleclick.net',
    'googlesyndication.com',
    'googleadservices.com',
    'google-analytics.com',
    'analytics.google.com',
    'click.googleanalytics.com',
    'ssl.google-analytics.com',
    'googletagmanager.com',
    'googletagservices.com',
    'tagmanager.google.com',
    'pagead2.googlesyndication.com',
    'adservice.google.com',
    'adservice.google.de',
    'adservice.google.co.uk',
    'adservice.google.ca',
    'partnerad.l.google.com',
    'stats.g.doubleclick.net',
    'admob.com',
    '2mdn.net',
    'invitemedia.com',
    'dai.google.com',
    'fundingchoicesmessages.google.com',
    'firebase-settings.crashlytics.com',
    's.youtube.com',

    // --- Microsoft & Bing Ads ---
    'ads.microsoft.com',
    'c.bing.com',

    // --- Yahoo Ads, Gemini, UDCM & Telemetry ---
    'ads.yahoo.com',
    'advertising.yahoo.com',
    'analytics.yahoo.com',
    'geo.yahoo.com',
    'udc.yahoo.com',
    'udcm.yahoo.com',
    'analytics.query.yahoo.com',
    'partnerads.ysm.yahoo.com',
    'log.fc.yahoo.com',
    'gemini.yahoo.com',
    'adtech.yahooinc.com',

    // --- Yandex Ads, AppMetrica, AdFox & Telemetry ---
    'extmaps-api.yandex.net',
    'appmetrica.yandex.ru',
    'adfstat.yandex.ru',
    'metrika.yandex.ru',
    'advertising.yandex.ru',
    'offerwall.yandex.net',
    'adfox.yandex.ru',
    'mc.yandex.ru',
    'an.yandex.ru',
    'ymatuhin.ru',

    // --- Amazon Advertising & Cloud Marketing ---
    'amazon-adsystem.com',
    'aax.amazon-adsystem.com',
    'c.amazon-adsystem.com',
    'fls-na.amazon-adsystem.com',
    'z-na.amazon-adsystem.com',
    'advertising-api-eu.amazon.com',
    'mads-eu.amazon.com',

    // --- Facebook / Meta & Instagram Tracking ---
    'connect.facebook.net',
    'pixel.facebook.com',
    'an.facebook.com',
    'tr.facebook.com',

    // --- TikTok / ByteDance Ad & Telemetry Network ---
    'ads-api.tiktok.com',
    'analytics.tiktok.com',
    'ads-sg.tiktok.com',
    'analytics-sg.tiktok.com',
    'business-api.tiktok.com',
    'ads.tiktok.com',
    'log.byteoversea.com',
    'byteoversea.com',
    'pangleglobal.com',

    // --- Pinterest Ads & Trackers ---
    'ads.pinterest.com',
    'analytics.pinterest.com',
    'widgets.pinterest.com',
    'log.pinterest.com',
    'trk.pinterest.com',
    'ct.pinterest.com',

    // --- Sentry & Bugsnag Error/Telemetry Trackers ---
    'sentry-cdn.com',
    'browser.sentry-cdn.com',
    'js.sentry-cdn.com',
    'sessions.bugsnag.com',
    'app.getsentry.com',
    'api.bugsnag.com',
    'app.bugsnag.com',
    'notify.bugsnag.com',
    'bugsnag.com',
    'o0.ingest.sentry.io',
    'd2wy8f7a9ursnm.cloudfront.net',

    // --- Major Social Media Ad Tracking Networks (X/Twitter, LinkedIn, Quora, Tumblr, VK) ---
    'analytics.twitter.com',
    'ads-twitter.com',
    'static.ads-twitter.com',
    'analytics.x.com',
    'ads.x.com',
    'px.ads.linkedin.com',
    'snap.licdn.com',
    'tr.snapchat.com',
    'sc-static.net',
    'pixel.quora.com',
    'qevents.quora.com',
    'px.srvcs.tumblr.com',
    'ads.vk.com',
    'alb.reddit.com',
    'events.redditmedia.com',

    // --- Apple & Hardware Device Ad Platforms ---
    'advertising.apple.com',
    'xp.apple.com',
    'ads.huawei.com',
    'ngfts.lge.com',

    // --- Video Ad Serving, Streaming & In-Stream Networks ---
    'g.jwpsrv.com',
    'bea4.v.fwmrm.net',
    '2975c.v.fwmrm.net',
    'smartclip.com',
    'ironsource.mobi',

    // --- Major Programmatic Ad Exchanges, SSPs & DSPs ---
    'criteo.com',
    'criteo.net',
    'static.criteo.net',
    'adnxs.com',
    'ib.adnxs.com',
    'rubiconproject.com',
    'fastlane.rubiconproject.com',
    'pubmatic.com',
    'ads.pubmatic.com',
    'openx.net',
    'casalemedia.com',
    'media.net',
    'thetradedesk.com',
    'advertising.com',
    'yieldmo.com',
    'bidswitch.net',
    'smartadserver.com',
    'sonobi.com',
    'triplelift.com',
    'sharethrough.com',
    'indexexchange.com',
    'sovrn.com',
    'lijit.com',
    'adform.net',
    'flashtalking.com',
    'serving-sys.com',
    'serving-sys.net',
    'moatads.com',
    'iasds01.com',
    'teads.tv',
    'spotxchange.com',
    'spotx.tv',
    'tremorhub.com',
    'unrulymedia.com',
    'contextweb.com',
    'stickyadstv.com',
    'conversantmedia.com',
    'exponential.com',
    'adroll.com',
    'adblade.com',
    'chitika.com',
    'buysellads.com',
    'carbonads.net',
    'gumgum.com',
    'kargo.com',
    'e-planning.net',
    'seedtag.com',
    'infolinks.com',
    'yieldoptimizer.com',
    'undertone.com',
    'adtechus.com',
    'appier.net',
    'beeswax.com',
    'zemanta.com',
    'mediavine.com',
    'raptive.com',
    'adthrive.com',
    'monetizemore.com',
    'playwire.com',
    'setupad.com',

    // --- Native Ads & Clickbait Recommendation Engines ---
    'taboola.com',
    'taboolasyndication.com',
    'outbrain.com',
    'outbrainimg.com',
    'revcontent.com',
    'content.ad',
    'mgid.com',
    'nativo.com',
    'zergnet.com',
    'dianomi.com',
    'plista.com',
    'strossle.com',
    'adkeeper.com',
    'engageya.com',

    // --- Behavioral Analytics, Session Recording, Fingerprinting & Product Intelligence ---
    'scorecardresearch.com',
    'quantserve.com',
    'quantcount.com',
    'quantcast.com',
    'cloudflareinsights.com',
    'hotjar.com',
    'hotjar.io',
    'clarity.ms',
    'segment.io',
    'segment.com',
    'mixpanel.com',
    'amplitude.com',
    'chartbeat.com',
    'newrelic.com',
    'nr-data.net',
    'crazyegg.com',
    'mouseflow.com',
    'fullstory.com',
    'inspectlet.com',
    'logrocket.com',
    'cdn.lr-ingest.com',
    'r.lr-ingest.com',
    'heap.io',
    'heapanalytics.com',
    'luckyorange.com',
    'branch.io',
    'appsflyer.com',
    'adjust.com',
    'kochava.com',
    'singular.net',
    'app.posthog.com',
    'eu.posthog.com',
    'rudderstack.com',
    'snowplowanalytics.com',
    'fingerprintjs.com',
    'clientstream.launchdarkly.com',
    'cdn.dynamicyield.com',
    'statcounter.com',
    'histats.com',
    'woopra.com',
    'kissmetrics.com',
    'clicky.com',

    // --- Mobile Ad Networks & Video Interstitial Engines ---
    'inmobi.com',
    'ironsrc.com',
    'unityads.unity3d.com',
    'chartboost.com',
    'vungle.com',
    'applovin.com',
    'liftoff.io',
    'mintegral.com',
    'pangle-ads.com',
    'byteoversea.com',
    'adcolony.com',
    'fyber.com',
    'smaato.net',
    'tapjoy.com',
    'startapp.com',

    // --- Aggressive Popups, Pop-unders, Push Spam & Malvertising ---
    'popads.net',
    'propellerads.com',
    'popcash.net',
    'exoclick.com',
    'trafficjunky.com',
    'adsterra.com',
    'clickadu.com',
    'zeropark.com',
    'ad-maven.com',
    'richaudience.com',
    'hilltopads.com',
    'juicyads.com',
    'trafficfactory.biz',
    'plugrush.com',
    'ero-advertising.com',
    'adxxx.info',
    'rtmark.net',
    'wigetmedia.com',
    'bidvertiser.com',
    'yllix.com',
    'clarium.global',

    // --- In-Browser Cryptominers & Coin Hijackers ---
    'coinhive.com',
    'crypto-loot.com',
    'webminepool.com',
    'jsecoin.com',
    'minr.pw',
    'coin-have.com',
    'authedmine.com',
    'mineralt.io',

    // --- Affiliate, Redirect, Email & Marketing Trackers ---
    'zenaps.com',
    'redirect.viglink.com',
    'cdn.viglink.com',
    'api.viglink.com',
    'click.mailchimp.com',
    'widget.intercom.io',
    'static.klaviyo.com'
  ];

  // Legacy webRequest patterns. MV3 uses the bounded script conditions below.
  const SCRIPT_BLOCK_PATTERNS = [
    '*ads.js*',
    '*pagead.js*',
    '*/ads.js*',
    '*/pagead.js*',
    '*ads.js',
    '*pagead.js',
    '*/ads.js',
    '*/pagead.js',
    '*/pagead/js/adsbygoogle.js*',
    '*/pagead2.googlesyndication.com/*',
    '*/fbevents.js*',
    '*/prebid*.js*',
    '*/analytics.js*',
    '*/gtag/js*',
    '*/gtm.js*',
    '*/show_ads*.js*',
    '*/adview*.js*',
    '*/advert*.js*',
    '*/popunder*.js*',
    '*/hotjar-*.js*',
    '*/clarity.ms/tag*',
    '*ymatuhin.ru*',
    '*sentry-cdn.com*',
    '*bugsnag*.js*',
    '*pr_advertising*',
    '*/banners/pr_advertising*',
    '*advertising_ads_banner*',
  ];

  // CSS Selectors for Bundled Cosmetic Element Hiding
  const COSMETIC_AD_SELECTORS = [
    // Standard Google / AdSense / DFP Units
    '.adsbygoogle',
    '.banner_ad',
    '.banner-728x90',
    '#ad-300x250',
    '#ad-leaderboard',
    '[id^="google_ads_"]',
    '[id^="div-gpt-ad"]',
    '[id*="google_ads"]',
    '.google-ad',
    'div[data-google-query-id]',
    'div[id^="dfp-ad-"]',

    // Benchmark & Test Suite Ad Selectors (turtlecute, d3ward, adblock-tester, etc.)
    '#cts_test',
    '#ad_ctd',
    '[id="cts_test"]',
    '[id="ad_ctd"]',
    '.adbox.banner_ads.adsbox',
    '.adbox',
    '.banner_ads',
    '.textads',
    '.text-ad',
    '.text-ads',
    '[class*="banner_ads"]',
    '[class*="textads"]',
    '[class*="adbox"]',
    'div[data-ads]',
    '[data-ads]',
    '[id^="yandex_rtb_"]',
    '#yandex_rtb_R-A-491776-1',
    'img[src*="pr_advertising"]',
    'img[src*="/banners/"]',
    'object[data*="pr_advertising"]',
    'object[data*="/banners/"]',
    'embed[src*="pr_advertising"]',
    'embed[src*="/banners/"]',

    // Standard Ad Containers, Banners & Wrappers
    '.ad-banner',
    '.ad-container',
    '.adsbox',
    '.ad-slot',
    '.ad-wrapper',
    '.ad_slot',
    '.ad-placeholder',
    '.advertisement',
    '.sponsored-post',
    '.sponsor-badge',
    '[data-ad-slot]',
    '[data-ad-client]',
    '[data-ad-unit]',
    '[data-ad-name]',
    '[data-native-ad]',
    '.ad_unit',
    '.ad_container',
    '.ad-header',
    '.ad-sidebar',
    '.ad-footer',
    '.ads-holder',
    '.advert',
    '.ad-zone',
    'ins.adsbygoogle',
    '.pub_300x250',
    '.pub_728x90',
    '#adbanner',
    '.ad-label',

    // Recommendation & Native Content Feed Ads
    '.taboola-ad',
    '.outbrain-ad',
    '#rc-widget',
    '.revcontent-ad',
    '.mgid-widget',
    'div[class*="sponsored-content"]',
    'div[class*="promoted-content"]',
    'aside[class*="ad-"]',
    'section[class*="advert"]',

    // YouTube Video & Grid Ads
    'ytd-promoted-video-renderer',
    'ytd-display-ad-renderer',
    'ytd-banner-promo-renderer',
    'ytd-statement-banner-renderer',
    'ytd-in-feed-ad-layout-renderer',
    'ytd-ad-slot-renderer',
    'ytd-promoted-sparkles-web-renderer',
    'ytd-merch-shelf-renderer',
    'ytd-companion-ad-renderer',
    'ytd-brand-video-singleton-renderer',
    'ytd-action-companion-ad-renderer',
    'ytd-player-legacy-desktop-watch-ads-renderer',
    'ytd-promoted-sparkles-text-search-renderer',
    'ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-ads"]',
    '#masthead-ad',
    'ytd-rich-item-renderer:has(.ytd-ad-slot-renderer)',
    'ytd-rich-item-renderer:has(#ad-badge)',
    'ytd-rich-section-renderer:has(.ytd-ad-slot-renderer)',
    '.ytp-ad-overlay-container',
    '.ytp-ad-message-container',
    '.ytp-ad-player-overlay',
    '.ytp-ad-module',
    '.ytp-ad-text',
    '.ytp-ad-preview-container',
    '#player-ads',

    // Search & Social Promoted Content
    '#tvcap',
    '#rhsads',
    '.commercial-unit-desktop-top',
    '.pla-unit',
    '.uEierd',
    'shreddit-ad-post',
    'faceplate-tracker[noun="ad"]',
    '[data-testid="ad-slot"]',
    'amp-ad',
    'amp-sticky-ad',

    // Sticky, Floating & Popup Ad Elements
    '.popup-ad',
    '.floating-ad',
    '.bottom-ad',
    '.sticky-ad',
    '[class*="floating-banner"]',
    '[class*="bottom-sticky-ad"]',

    // Third-Party Ad / Tracking IFrames
    'iframe[src*="doubleclick"]',
    'iframe[src*="googlesyndication"]',
    'iframe[src*="adnxs"]',
    'iframe[src*="criteo"]',
    'iframe[src*="amazon-adsystem"]',
    'iframe[src*="taboola"]',
    'iframe[src*="outbrain"]'
  ];

  // Social Element Cosmetic Selectors
  const COSMETIC_SOCIAL_SELECTORS = [
    '.fb-like',
    '.fb-share-button',
    '.twitter-share-button',
    '.twitter-follow-button',
    '.linkedin-share-button',
    '.pinterest-save-button',
    'iframe[src*="platform.twitter.com/widgets"]',
    'iframe[src*="facebook.com/plugins/like"]',
    'iframe[src*="facebook.com/plugins/share"]',
    '.social-share-buttons',
    '.share-bar',
    '.social-icons-wrapper',
    '[class*="social-share"]',
    '[class*="share-widget"]'
  ];

  // Annoyances & Cookie Banner Cosmetic Selectors
  const COSMETIC_ANNOYANCE_SELECTORS = [
    '#onetrust-consent-sdk',
    '#onetrust-banner-sdk',
    '.cookie-banner',
    '.cookie-notice',
    '.cookie-consent',
    '.consent-modal',
    '#cookie-law-info-bar',
    '#cookie-notice',
    '.qc-cmp2-container',
    '#didomi-host',
    '.newsletter-popup',
    '.newsletter-modal',
    '.subscribe-popup',
    '.popup-overlay',
    'div[class*="cookie-popup"]',
    'div[class*="consent-banner"]',
    '[id*="sp_message_container"]',
    '.evidon-banner',
    '#CybotCookiebotDialog',
    '.cc-window',
    '.osano-cm-window',
    'ytd-enforcement-message-view-model',
    'tp-yt-paper-dialog:has(ytd-enforcement-message-view-model)',
    '#consent-bump-v2'
  ];

  // Stripped Tracking Parameters from URLs
  const TRACKING_URL_PARAMS = [
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
    'utm_name', 'utm_reader', 'utm_viz_id', 'utm_pubreferrer', 'utm_swu',
    'fbclid', 'fb_action_ids', 'fb_action_types', 'fb_source', 'gclid', 'gclsrc', 'gbraid', 'wbraid',
    'msclkid', 'mc_eid', 'mc_cid', 'yclid', 'ysclid', 'ttclid', 's_kwcid', 'ef_id', 'dclid', 'twclid',
    'li_fat_id', 'rb_clickid', 'sclid', 'vero_id', 'vero_conv', 'oly_enc_id', 'oly_anon_id',
    'wickedid', 'sc_clid', 'matomo_campaign', 'pk_campaign', 'gad_source', 'mkt_tok',
    '__hsfp', '__hstc', '__hssc', '_hsenc', '_hsmi', '_openstat', 'igshid', 'igsh', 'si',
    '_ga', '_gl', 'spm', 'scm', 'algo_expid', 'btsid', 'nr_email_referer'
  ];

  // Search Engine Referer Protection Domains
  const SEARCH_ENGINE_DOMAINS = [
    'google.com', 'www.google.com', 'bing.com', 'www.bing.com',
    'yahoo.com', 'search.yahoo.com', 'yandex.ru', 'yandex.com',
    'duckduckgo.com', 'baidu.com'
  ];

  // Each visible switch owns a real bundled group, not a remote subscription.
  const TRACKER_DOMAINS = AD_TRACKER_DOMAINS.filter(domain =>
    /analytics|tracking|telemetry|metrics|metrika|sentry|bugsnag|hotjar|clarity|segment|mixpanel|amplitude|chartbeat|newrelic|nr-data|mouseflow|fullstory|logrocket|posthog|fingerprint|scorecard|quantserve|quantcount|statcounter|heapanalytics|google.*tagmanager|bat[.]bing[.]com|logx[.]optimizely[.]com|crwdcntrl|trackcmp/.test(domain));
  const MINER_DOMAINS = ['coinhive.com', 'crypto-loot.com', 'crypto-loot.org', 'webminepool.com', 'jsecoin.com', 'minr.pw', 'coin-have.com', 'authedmine.com', 'mineralt.io'];
  const AD_DOMAINS = [...new Set(AD_TRACKER_DOMAINS)].filter(domain => !TRACKER_DOMAINS.includes(domain) && !MINER_DOMAINS.includes(domain));
  // Match script path components, never filenames embedded in query strings.
  // Generic app filenames are only blocked inside an explicit ad directory.
  const AD_SCRIPT_CONDITIONS = [
    { regexFilter: '^https?://[^/?#]+/([^?#]*/)?(ads|pagead|adsbygoogle|show_ads|advertisement)([.]min)?[.]js([?#]|$)', resourceTypes: ['script'] },
    { regexFilter: '^https?://[^/?#]+/([^?#]*/)?(ad|ads|advertising|pagead)/([^?#]*/)?(index|add)([.]min)?[.]js([?#]|$)', resourceTypes: ['script'] },
    // Ad endpoints on shared content hosts: retain normal playback and assets.
    ...['||wl.spotify.com/adtrack^', '||vid.vidyard.com/ads^', '||redditstatic.com/ads^'].map(urlFilter => ({ urlFilter, resourceTypes: ['script', 'image', 'xmlhttprequest', 'ping', 'media', 'other'] })),
    // Ad-named banner assets, including fetch probes and legacy Flash files.
    ...['pr_advertising_ads_banner', 'advertising_ads_banner', 'ad_banner', 'ads_banner'].map(name => ({
      regexFilter: `^https?://[^?#]+/${name}[.](png|gif|jpg|jpeg|webp|avif|swf)([?#]|$)`,
      resourceTypes: ['image', 'object', 'xmlhttprequest', 'other']
    }))
  ];
  const FILTER_GROUPS = {
    ads: {
      domains: [
        // WHOX pool hosts also present as unconditional host rules in EasyList/EasyPrivacy (2026-11-14).
        'a-mo.net', 'a-mx.com', 'ad-delivery.net',
        'ad-srv.net', 'adiquity.com', 'adkernel.com',
        'admedo.com', 'admission.net', 'adreadytractions.com',
        'adsafety.net', 'adviva.net', 'aimatch.com',
        'ampxchange.com', 'awltovhc.com', 'bizographics.com',
        'browsiprod.com', 'clickagy.com', 'convertexperiments.com',
        'creativecdn.com', 'ebuzzing.com', 'exdynsrv.com',
        'fksnk.com', 'goutee.top', 'greystripe.com',
        'hilltopads.net', 'hotwords.com', 'htlbid.com',
        'iprom.net', 'js7k.com', 'ligatus.com',
        'lzjl.com', 'maxbounty.com', 'ml314.com',
        'msads.net', 'peer39.net', 'perfectmarket.com',
        'pointroll.com', 'polarmobile.com', 'precisionclick.com',
        'pro-market.net', 'prosperent.com', 'qnsr.com',
        'qwtag.com', 'radiusmarketing.com', 'rlcdn.com',
        'securedvisit.com', 'smilewanted.com', 'sparkstudios.com',
        'sportradarserving.com', 'stackadapt.com', 'technoratimedia.com',
        'yieldbuild.com', 'yieldlab.net', 'zatnoh.com',
        ...AD_DOMAINS, 'adtago.s3.amazonaws.com', 'analyticsengine.s3.amazonaws.com',
        'analytics.s3.amazonaws.com', 'advice-ads.s3.amazonaws.com', 'analytics.microsoft.com',
        'bingads.microsoft.com', 'adsdk.microsoft.com', 'msadsscale.microsoft.com',
        'adserver.yahoo.com', 'beap-bc.yahoo.com', 'app.ssp.yahoo.com',
        'js-sec.indexww.com', 'app.adjust.net', 'app.adjust.world',
        'cdn-settings.appsflyersdk.com', 'inapps.appsflyersdk.com', 'mediation.unity3d.com',
        'collect.analytics.unity3d.com', 'init.supersonicads.com', 'outcome-ssp.supersonicads.com',
        'sdk-events.inner-active.mobi', 'cdn2.inner-active.mobi', 'ads.nexage.com',
        'net.rayjump.com', 'setting.rayjump.com', 'detect.rayjump.com',
        'i.l.inmobicdn.net', 'bs.yandex.ru', 'adsdk.yandex.ru',
        'hm.baidu.com', 'eclick.baidu.com', 'cpro.baidu.com',
        'pos.baidu.com', 'dup.baidustatic.com', 'mobads.baidu.com',
        'nsclick.baidu.com', 'cpro.baidustatic.com', 'tajs.qq.com',
        'pingjs.qq.com', 'e.qq.com', 'acjs.aliyun.com',
        'atanx.alicdn.com', 'beacon.qq.com', 'gdt.qq.com',
        'dorangesource.alicdn.com', 'adcr.naver.com', 'wcs.naver.net',
        'adimg3.search.naver.net', 'display.ad.daum.net', 'track.tiara.daum.net',
        'app-tracking-gfa-collector.naver.com', 'event.impression-neo.naver.com', 'cafe-ads-api.daum.net',
        'adtimaserver.vn', 'top-fwz1.mail.ru', 'rs.mail.ru',
        'vk-ads.com', 'ads.iheart.com', 'ads.soundcloud.com',
        'ads.deezer.com', 'ads.tritondigital.com', 'synchroscript.adswizz.com',
        'adsserver.megaphone.fm', 'ads.freewheel.tv', 'api.content-ad.net',
        's.ntv.io', '3lift.com', 'edge.supersonicads.com',
        'admob.googleapis.com', 'adsrvr.org'
      ], selectors: COSMETIC_AD_SELECTORS, conditions: AD_SCRIPT_CONDITIONS
    },
    trackers: {
      domains: [
        // WHOX pool hosts also present as unconditional host rules in EasyList/EasyPrivacy (2026-11-14).
        'adrtx.net', 'ambiguousafternoon.com', 'awarealley.com',
        'bagbeam.com', 'bleachbubble.com', 'bluekai.com',
        'bounceexchange.com', 'bustlingbook.com', 'cautiouscherries.com',
        'celestialspectra.com', 'childlikecrowd.com', 'circlelevel.com',
        'cleanhaircut.com', 'colossalcoat.com', 'combcattle.com',
        'conditioncrush.com', 'crimsonmeadow.com', 'cutechin.com',
        'damagedadvice.com', 'delicatecascade.com', 'dq95d35.com',
        'ethereallagoon.com', 'farmergoldfish.com', 'farsnails.com',
        'fcmatch.youtube.com', 'fearlessfaucet.com', 'floors.dev',
        'flutteringfireman.com', 'futuristicframe.com', 'fuzzybasketball.com',
        'giddycoat.com', 'giraffepiano.com', 'gondolagnome.com',
        'handyfireman.com', 'haplessland.com', 'hsadspixel.net',
        'hystericalcloth.com', 'inconclusiveaction.com', 'lovelydrum.com',
        'marketspiders.com', 'mdhv.io', 'mentorsticks.com',
        'nappyneck.com', 'oafishchance.com', 'optimallimit.com',
        'pleasantpump.com', 'politeplanes.com', 'puffypurpose.com',
        'railwayreason.com', 'rebelswing.com', 'reconditerespect.com',
        'rehabilitatereason.com', 's-onetag.com', 'serv1swork.com',
        'shrillspoon.com', 'skisofa.com', 'slinksuggestion.com',
        'soggysponge.com', 'songsterritory.com', 'spookyexchange.com',
        'stereoproxy.com', 'swankysquare.com', 'teenytinyshirt.com',
        'tncid.app', 'trackersimulator.org', 'unablehope.com',
        'unwieldyplastic.com', 'voraciousgrip.com', 'wantingwindow.com',
        'zlp6s.pw',
        ...new Set(TRACKER_DOMAINS), 'assets.adobedtm.com', 'dpm.demdex.net',
        'fast.demdex.net', 'cm.everesttech.net', 'adobedc.demdex.net',
        'sstats.adobe.com', 'events.segmentapis.com', 'cdn.mxpnl.com',
        'upload.luckyorange.net', 'cs.luckyorange.net', 'settings.luckyorange.net',
        'plausible.io', 'matomo.cloud', 'stats.wp.com',
        'analytics.facebook.com', 'mon.tiktokv.com', 'analytics.us.tiktok.com',
        'log.tiktokv.com', 'xlog.tiktokv.com', 'xlog-va.tiktokv.com',
        'ads-api.twitter.com', 'ads.linkedin.com', 'analytics.pointdrive.linkedin.com',
        'events.reddit.com', 'pixel.reddit.com', 'pixel.redditmedia.com',
        'tracker.redditmedia.com', 'ads.snapchat.com', 'adsapi.snapchat.com',
        'app-analytics.snapchat.com', 'q.quora.com', 'ads-api.nextdoor.com',
        'pixel.nextdoor.com', 'tracking.nextdoor.com', 'us-tracking.nextdoor.com',
        'sentry.io', 'browser-intake-datadoghq.com', 'browser-intake-datadoghq.eu',
        'api.rollbar.com', 'browser-intake-us5-datadoghq.com', 'api.raygun.io',
        'cdn.logrocket.io', 'api.ad.xiaomi.com', 'data.mistat.xiaomi.com',
        'data.mistat.india.xiaomi.com', 'data.mistat.rus.xiaomi.com', 'sdkconfig.ad.xiaomi.com',
        'sdkconfig.ad.intl.xiaomi.com', 'tracking.rus.miui.com', 'tracking.miui.com',
        'adv.sec.intl.miui.com', 'samsungads.com', 'smetrics.samsung.com',
        'nmetrics.samsung.com', 'samsung-com.112.2o7.net', 'analytics-api.samsunghealthcn.com',
        'log-config.samsungacr.com', 'ads.samsung.com', 'analytics.bigdata.samsung.com',
        'metrics.data.hicloud.com', 'metrics2.data.hicloud.com', 'logservice.hicloud.com',
        'logservice1.hicloud.com', 'logbak.hicloud.com', 'adsfs.oppomobile.com',
        'adx.ads.oppomobile.com', 'ck.ads.oppomobile.com', 'data.ads.oppomobile.com',
        'iot-eu-logser.realme.com', 'bdapi-ads.realmemobile.com', 'click.oneplus.cn',
        'iadsdk.apple.com', 'api-adservices.apple.com', 'metrics.icloud.com',
        'metrics.mzstatic.com', 'books-analytics-events.apple.com', 'weather-analytics-events.apple.com',
        'notes-analytics-events.apple.com', 'securemetrics.apple.com', 'news-events.apple.com',
        'stocks-analytics-events.apple.com', 'ads.roku.com', 'scribe.logs.roku.com',
        'pixel.web.roku.com', 'us.info.lgsmartad.com', 'ad.lgappstv.com',
        'tvinteractive.tv', 'tags.bluekai.com', 'id5-sync.com',
        'cdn.imrworldwide.com', 'idsync.rlcdn.com', 'aa.agkn.com',
        'pixel.tapad.com', 'idsync.drawbrid.ge', 'va.vercel-scripts.com',
        'c.go-mpulse.net', 'www.fastly-insights.com', 'cdn.quantummetric.com',
        'lux.speedcurve.com'
      ], selectors: [], conditions: [
        ...['||vk.com/rtrg^', '||facebook.com/tr^', '||s.pinimg.com/ct/core.js^'].map(urlFilter => ({ urlFilter, resourceTypes: ['script', 'image', 'xmlhttprequest', 'ping', 'other'] })),
        { regexFilter: '^https?://[^/?#]+/([^?#]*/)?analytics([.]min)?[.]js([?#]|$)', resourceTypes: ['script'] }
      ]
    },
    miners: { domains: MINER_DOMAINS, selectors: [] },
    social: { domains: [], selectors: COSMETIC_SOCIAL_SELECTORS },
    'shared-services': {
      domains: [
        'redirector.googlevideo.com', 'graph.facebook.com', 'graph.instagram.com',
        'i.instagram.com', 'ssl.p.jwpcdn.com', 'linksynergy.com',
        'skimresources.com', 'bnc.lt', 'dpbolvw.net',
        'awin1.com', 'impactradius-event.com', 'anrdoezrs.net',
        'tkqlhce.com', 'sdk.privacy-center.org', 'app.usercentrics.eu',
        'geolocation.onetrust.com', 'cdn.privacy-mgmt.com', 'consent.trustarc.com',
        'cdn.cookielaw.org', 'privacyportal.onetrust.com', 'cookiebot.com', 'consent.cookiebot.com',
        'cmp.osano.com', 'shareasale.com', 'prf.hn',
        't.pepperjamnetwork.com', 'go.redirectingat.com', 'cdn.optimizely.com',
        'api.optimizely.com', 'cdn.onesignal.com', 'api.onesignal.com',
        'customer.io', 'www.cj.com', 'www.zanox-affiliate.de',
        'ad.zanox.com', 'tradedoubler.com', 'track.webgains.com',
        'track.webgains.org', 't.myvisualiq.net', 'www.emjcd.com',
        'impact.com', 'cookie-cdn.cookiepro.com', 'smetrics.onetrust.com',
        'quantcast.mgr.consensu.org', 'sourcepoint.mgr.consensu.org', 'api.privacy-center.org'
      ], selectors: []
    },
    annoyances: { domains: [], selectors: COSMETIC_ANNOYANCE_SELECTORS },
    'cname-trackers': {
      domains: [
        'eulerian.net', 'omtrdc.net', 'at-o.net', 'wt-eu02.net', 'dnsdelegation.io',
        'pardot.com', 'mktoresp.com', 'hs-analytics.net', 'hs-scripts.com', 'hsforms.net',
        'hscta.net', 'hs-banner.com', 'app.link', 'permutive.com', 'crwdcntrl.net',
        'bluecava.com', 'agkn.com', 'exelator.com', 'demdex.net', 'krxd.net',
        'adsymptotic.com', 'pippio.com', 'tapad.com', 'rlcdn.com'
      ].filter(d => !AD_TRACKER_DOMAINS.includes(d)), selectors: []
    },
    'beacon-shield': {
      domains: [], selectors: [], conditions: [
        { domainType: 'thirdParty', resourceTypes: ['ping', 'csp_report'] }
      ]
    },
    malware: {
      domains: [
        'coinimp.com', 'crypto-webminer.com', 'pushwoosh.com', 'gravitec.net', 'webpushs.com',
        'monetag.com', 'onclickalgo.com', 'realsrv.com', 'trafficstars.com', 'pushground.com',
        'propush.me', 'adcash.com', 'adspyglass.com', 'adskeeper.com', 'linkvertise.com',
        'adf.ly', 'ouo.io', 'shrinkme.io', 'losPollos.com', 'pushame.com'
      ].map(d => d.toLowerCase()), selectors: []
    },
    'anti-paywall': {
      domains: [
        'getadmiral.com', 'blockadblock.com', 'fuckadblock.com', 'piano.io',
        'tinypass.com', 'pelcro.com', 'zephr.com', 'poool.fr', 'evolok.net'
      ], selectors: [
        '.tp-modal', '.tp-backdrop', '.pn-boilerplate-wrapper', '.paywall-overlay',
        '.fc-ab-root', '.admiral-modal', 'div[class*="adblock-wall"]', 'div[id*="adblock-modal"]'
      ]
    },
    'search-ai-clean': {
      domains: [], selectors: [
        '[aria-label="Sponsored"]', '[data-testid="promoted-badge"]',
        'ytd-reel-shelf-renderer', 'ytd-rich-shelf-renderer[is-shorts]',
        '.smartbanner', 'div[class*="app-install-banner"]'
      ]
    }
  };
  const DEFAULT_FILTER_CATEGORIES = [
    {
      id: 'adblocking', name: 'Ad blocking', description: 'Bundled ad domains, anti-adblock & page elements', subfilters: [
        { id: 'ads', name: 'Ads and sponsored content', desc: 'Network ads and cosmetic filters, including Google and YouTube ad elements', enabled: true },
        { id: 'anti-paywall', name: 'Anti-AdBlock & Paywall Defusal', desc: 'Blocks Admiral, BlockAdBlock, Piano/Tinypass & nagwall modal overlays', enabled: true }
      ]
    },
    {
      id: 'privacy', name: 'Privacy', description: 'Bundled analytics, CNAME cloaking & telemetry beacons', subfilters: [
        { id: 'trackers', name: 'Analytics and trackers', desc: 'Known tracking domains; also requires Block trackers above', enabled: true },
        { id: 'cname-trackers', name: 'CNAME Cloaked & Marketing Trackers', desc: 'Blocks HubSpot, Adobe, Marketo, Pardot, Permutive & stealth attribution hubs', enabled: true },
        { id: 'beacon-shield', name: 'Third-Party Ping & Beacon Shield', desc: 'Drops third-party navigator.sendBeacon(), ping & CSP tracking telemetry globally', enabled: true }
      ]
    },
    {
      id: 'security', name: 'Security', description: 'Bundled malware, scam, popunder & mining protection', subfilters: [
        { id: 'miners', name: 'Cryptomining domains', desc: 'Blocks known in-browser mining services', enabled: true },
        { id: 'malware', name: 'Malvertising, Scam Popups & Push Spam', desc: 'Blocks rogue push networks, redirect traps, and malvertising exchanges', enabled: true }
      ]
    },
    {
      id: 'social', name: 'Social widgets', description: 'Optional page element hiding', subfilters: [
        { id: 'social', name: 'Social sharing widgets', desc: 'Hide embedded Like and Share widgets', enabled: false }
      ]
    },
    {
      id: 'shared-services', name: 'Strict service blocking', description: 'Blocks shared video/social APIs, affiliate redirects and consent services; may break site features', subfilters: [
        { id: 'shared-services', name: 'Block shared, affiliate and consent services', desc: 'Maximum host blocking. May break playback, login, shopping links and consent dialogs. Disable this group or pause the site if needed.', enabled: true }
      ]
    },
    {
      id: 'annoyances', name: 'Annoyances', description: 'Optional page clutter & AI/Shorts noise hiding', subfilters: [
        { id: 'annoyances', name: 'Cookie notices and newsletter popups', desc: 'Hides notices without granting consent; some pages may remain locked', enabled: false },
        { id: 'search-ai-clean', name: 'Promoted Feeds, Shorts & App Banners', desc: 'Hides YouTube Shorts shelves, search Sponsored badges, and install prompts', enabled: false }
      ]
    }
  ];

  const PRESET_SUBSCRIPTIONS = [
    { id: 'indian', name: 'IndianList', url: 'https://easylist-downloads.adblockplus.org/indianlist.txt', desc: 'Regional filters for Indian websites' },
    { id: 'german', name: 'EasyList Germany', url: 'https://easylist-downloads.adblockplus.org/easylistgermany.txt', desc: 'German-language websites' },
    { id: 'french', name: 'Liste FR', url: 'https://easylist-downloads.adblockplus.org/liste_fr.txt', desc: 'French-language websites' },
    { id: 'chinese', name: 'EasyList China', url: 'https://easylist-downloads.adblockplus.org/easylistchina.txt', desc: 'Chinese-language websites' },
    { id: 'social', name: 'Fanboy Social', url: 'https://secure.fanboy.co.nz/fanboy-social.txt', desc: 'Social sharing widgets' },

    { id: 'ubo-filters', name: 'uBlock Origin Filters', url: 'https://ublockorigin.github.io/uAssetsCDN/filters/filters.min.txt', desc: 'Core uBO network, popup, and anti-adblock rules' },
    { id: 'ubo-privacy', name: 'uBlock Origin Privacy', url: 'https://ublockorigin.github.io/uAssetsCDN/filters/privacy.min.txt', desc: 'uBO telemetry, beacon, and tracking parameter defenses' },
    { id: 'adguard-base', name: 'AdGuard Base Filter', url: 'https://filters.adtidy.org/extension/chromium/filters/2.txt', desc: 'Comprehensive AdGuard English + global ad & scriptlet rules' },
    { id: 'hagezi-pro', name: 'HaGeZi Multi PRO Blocklist', url: 'https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/adblock/pro.txt', desc: 'Aggressive multi-threat ads, tracking, native telemetry & scam blocklist' },
    { id: 'oisd-small', name: 'OISD Domain Blocklist (Compact)', url: 'https://small.oisd.nl/', desc: 'Low-breakage high-coverage domain blocklist' },
    { id: 'peter-lowe', name: 'Peter Lowe Ad & Tracking Servers', url: 'https://pgl.yoyo.org/adservers/serverlist.php?hostformat=adblockplus&showintro=0&mimetype=plaintext', desc: 'Classic lightweight ad and tracking host server list' }
  ];

  // Ensure every domain in new groups is disjoint from earlier groups so subfilter counts stay exact.
  (() => {
    const used = new Set();
    for (const [id, group] of Object.entries(FILTER_GROUPS)) {
      if (['ads', 'trackers', 'miners', 'shared-services'].includes(id)) {
        for (const d of group.domains) used.add(d);
      }
    }
    for (const [id, group] of Object.entries(FILTER_GROUPS)) {
      if (!['ads', 'trackers', 'miners', 'shared-services'].includes(id)) {
        group.domains = group.domains.filter(d => {
          if (used.has(d)) return false;
          used.add(d);
          return true;
        });
      }
    }
  })();

  const ALL_RESOURCE_TYPES = [
    'main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font',
    'object', 'xmlhttprequest', 'ping', 'csp_report', 'media', 'websocket', 'other'
  ];
  const SUBRESOURCE_TYPES = ALL_RESOURCE_TYPES.filter(t => t !== 'main_frame');

  const OPTION_TYPE_MAP = {
    script: 'script',
    image: 'image',
    stylesheet: 'stylesheet',
    css: 'stylesheet',
    font: 'font',
    xmlhttprequest: 'xmlhttprequest',
    xhr: 'xmlhttprequest',
    subdocument: 'sub_frame',
    sub_frame: 'sub_frame',
    frame: 'sub_frame',
    media: 'media',
    websocket: 'websocket',
    ping: 'ping',
    beacon: 'ping',
    object: 'object',
    'csp_report': 'csp_report',
    other: 'other',
    document: 'main_frame',
    main_frame: 'main_frame'
  };

  function cleanHostToken(raw) {
    const d = String(raw || '').trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0].replace(/^\*\./, '').replace(/\.$/, '');
    return /^[a-z0-9.-]+$/.test(d) && !d.includes('..') ? d : '';
  }

  function domainMatchesList(hostname, domains = [], excluded = []) {
    const host = String(hostname || '').toLowerCase();
    const matchesOne = d => host === d || host.endsWith('.' + d);
    if (excluded.some(matchesOne)) return false;
    if (!domains.length) return true;
    return domains.some(matchesOne);
  }

  // Compiles uBlock Origin / AdGuard / Hosts filter syntax into MV3 DNR rules + cosmetic/style/scriptlet specs.
  function compileFilterRules(text = '', options = {}) {
    const startId = options.startId || options.idBase || 500000;
    const maxRules = options.maxRules ?? 4000;
    const priorityOffset = options.priorityOffset || 0;
    const dnrRules = [];
    const cosmetic = [];
    const cosmeticExceptions = [];
    const styleInjections = [];
    const scriptlets = [];
    let nextId = startId;

    const lines = String(text || '').split(/\r?\n/);
    for (let raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith('!') || line.startsWith('[')) continue;

      // 1. Cosmetic / Scriptlet / Style Injection Rules
      const scriptletMatch = line.match(/^(.*?)#@?\+js\((.+)\)$/) || line.match(/^(.*?)##\+js\((.+)\)$/);
      if (scriptletMatch && !line.includes('#@+js(')) {
        const domPart = scriptletMatch[1].trim();
        const inner = scriptletMatch[2].split(',').map(s => s.trim());
        const name = inner[0];
        if (!name) continue;
        const domains = [];
        const excludedDomains = [];
        if (domPart) {
          for (const tok of domPart.split(',')) {
            const clean = tok.trim().toLowerCase();
            if (!clean) continue;
            if (clean.startsWith('~')) { const h = cleanHostToken(clean.slice(1)); if (h) excludedDomains.push(h); }
            else { const h = cleanHostToken(clean); if (h) domains.push(h); }
          }
        }
        scriptlets.push({ domains, excludedDomains, name, args: inner.slice(1) });
        continue;
      }

      const styleMatch = line.match(/^(.*?)#\$#(.+)$/);
      if (styleMatch) {
        const domPart = styleMatch[1].trim();
        const css = styleMatch[2].trim();
        if (!css || css.length > 500 || /[<>]|expression\s*\(|@import/i.test(css)) continue;
        const domains = [], excludedDomains = [];
        if (domPart) {
          for (const tok of domPart.split(',')) {
            const clean = tok.trim().toLowerCase();
            if (clean.startsWith('~')) { const h = cleanHostToken(clean.slice(1)); if (h) excludedDomains.push(h); }
            else { const h = cleanHostToken(clean); if (h) domains.push(h); }
          }
        }
        styleInjections.push({ domains, excludedDomains, css });
        continue;
      }

      const cosmeticMatch = line.match(/^(.*?)(#@#|##)(.+)$/);
      if (cosmeticMatch) {
        const domPart = cosmeticMatch[1].trim();
        if (domPart && domPart.split(',').some(d => !/^~?[a-z0-9.-]+$/i.test(d.trim()) || !cleanHostToken(d.trim().replace(/^~/, '')))) continue;
        const isException = cosmeticMatch[2] === '#@#';
        const selector = cosmeticMatch[3].trim();
        if (!selector || selector.length > 300 || /[{}<>\\\n]|url\s*\(|expression\s*\(/i.test(selector)) continue;
        const domains = [], excludedDomains = [];
        if (domPart) {
          for (const tok of domPart.split(',')) {
            const clean = tok.trim().toLowerCase();
            if (!clean) continue;
            if (clean.startsWith('~')) { const h = cleanHostToken(clean.slice(1)); if (h) excludedDomains.push(h); }
            else { const h = cleanHostToken(clean); if (h) domains.push(h); }
          }
        }
        (isException ? cosmeticExceptions : cosmetic).push({ domains, excludedDomains, selector });
        continue;
      }

      if (dnrRules.length >= maxRules || line.startsWith('#') || /#(?:@?\+js|@?\?#|@?%#)/.test(line)) continue;

      // 2. Hosts syntax: 0.0.0.0 bad.com / 127.0.0.1 bad.com
      const hostsMatch = line.match(/^(?:0\.0\.0\.0|127\.0\.0\.1)\s+([^\s#]+)/);
      if (hostsMatch) {
        const host = cleanHostToken(hostsMatch[1]);
        if (host && host.includes('.') && host !== 'localhost') {
          dnrRules.push({
            id: nextId++,
            priority: 4 + priorityOffset,
            action: { type: 'block' },
            condition: { urlFilter: `||${host}^`, resourceTypes: SUBRESOURCE_TYPES }
          });
        }
        continue;
      }

      // 3. Network rules: [@@]<pattern>[$options]
      const isAllow = line.startsWith('@@');
      const body = isAllow ? line.slice(2) : line;
      let pattern = body;
      let optStr = '';
      const dollarIdx = body.lastIndexOf('$');
      if (dollarIdx > 0 && !body.endsWith('/')) {
        pattern = body.slice(0, dollarIdx);
        optStr = body.slice(dollarIdx + 1);
      }

      if (!pattern || pattern.length > 512 || pattern.startsWith('||*')) continue;

      const condition = {};
      const includeTypes = new Set();
      const excludeTypes = new Set();
      let important = false;
      let removeParams = null;
      let unsupported = false;

      if (optStr) {
        for (const rawOpt of optStr.split(',')) {
          const opt = rawOpt.trim();
          if (!opt) continue;
          const lower = opt.toLowerCase();
          if (lower === 'important') { important = true; continue; }
          if (lower === 'third-party' || lower === '3p' || lower === '~first-party' || lower === '~1p') { condition.domainType = 'thirdParty'; continue; }
          if (lower === 'first-party' || lower === '1p' || lower === '~third-party' || lower === '~3p') { condition.domainType = 'firstParty'; continue; }
          if (lower.startsWith('domain=')) {
            const init = [], exclInit = [];
            for (const dTok of opt.slice(7).split('|')) {
              const dt = dTok.trim().toLowerCase();
              if (!/^~?[a-z0-9.-]+$/.test(dt) || !cleanHostToken(dt.replace(/^~/, ''))) { unsupported = true; break; }
              if (dt.startsWith('~')) { const h = cleanHostToken(dt.slice(1)); if (h) exclInit.push(h); }
              else { const h = cleanHostToken(dt); if (h) init.push(h); }
            }
            if (!init.length && !exclInit.length) unsupported = true;
            if (init.length) condition.initiatorDomains = init;
            if (exclInit.length) condition.excludedInitiatorDomains = exclInit;
            continue;
          }
          if (lower.startsWith('removeparam=')) {
            const param = opt.slice(12).trim();
            if (param && /^[A-Za-z0-9_.-]+$/.test(param)) {
              removeParams = removeParams || [];
              removeParams.push(param);
            } else unsupported = true;
            continue;
          }
          if (lower.startsWith('~') && OPTION_TYPE_MAP[lower.slice(1)]) {
            excludeTypes.add(OPTION_TYPE_MAP[lower.slice(1)]);
            continue;
          }
          if (OPTION_TYPE_MAP[lower]) {
            includeTypes.add(OPTION_TYPE_MAP[lower]);
            continue;
          }
          if (lower === 'match-case') { condition.isUrlFilterCaseSensitive = true; continue; }
          if (lower === 'all') { ALL_RESOURCE_TYPES.forEach(t => includeTypes.add(t)); continue; }
          // Ignoring an unknown modifier would turn a narrow filter into a broad block.
          unsupported = true;
          break;
        }
      }
      if (unsupported || (removeParams && isAllow)) continue;

      if (includeTypes.size > 0) {
        condition.resourceTypes = [...includeTypes].filter(t => !excludeTypes.has(t));
      } else if (excludeTypes.size > 0) {
        condition.resourceTypes = SUBRESOURCE_TYPES.filter(t => !excludeTypes.has(t));
      } else {
        condition.resourceTypes = SUBRESOURCE_TYPES;
      }
      if (!condition.resourceTypes.length) continue;

      // Pattern normalization (must be ASCII urlFilter or valid regexFilter for Chrome MV3)
      if (!/^[\x20-\x7E]+$/.test(pattern)) continue;
      if (pattern.startsWith('/') && pattern.endsWith('/') && pattern.length > 2) {
        const rx = pattern.slice(1, -1);
        if (rx.length > 1000) continue;
        try { new RegExp(rx); } catch { continue; }
        condition.regexFilter = rx;
      } else {
        condition.urlFilter = pattern;
      }

      if (removeParams && removeParams.length && !isAllow) {
        condition.resourceTypes = ['main_frame', 'sub_frame', 'xmlhttprequest'];
        dnrRules.push({
          id: nextId++,
          priority: 15 + priorityOffset,
          action: { type: 'redirect', redirect: { transform: { queryTransform: { removeParams } } } },
          condition
        });
      } else {
        dnrRules.push({
          id: nextId++,
          priority: (isAllow ? (important ? 32 : 22) : (important ? 24 : 5)) + priorityOffset,
          action: { type: isAllow ? 'allow' : 'block' },
          condition
        });
      }
    }

    return { dnrRules, cosmetic, cosmeticExceptions, styleInjections, scriptlets };
  }

  function buildItemFirewallRules(firewallRules = [], siteMatrix = {}, options = {}) {
    if (options.adBlockEnabled === false || options.adBlockNetworkEnabled === false) return [];
    const rules = [];
    let matrixId = options.matrixStartId || 410000;
    const MAX_MATRIX_ID = 419999;

    // 1. Per-site & Global Resource-Type Blocker Matrix (3P Scripts, 3P Frames, All 3P, Fonts, Media)
    if (siteMatrix && typeof siteMatrix === 'object') {
      const entries = Object.entries(siteMatrix);
      for (const [siteKey, cfg] of entries) {
        if (!cfg || typeof cfg !== 'object' || matrixId >= MAX_MATRIX_ID) continue;
        const cleanSite = siteKey === '*' ? '*' : cleanHostToken(siteKey);
        if (!cleanSite) continue;
        const isGlobal = cleanSite === '*';
        const baseCond = isGlobal ? {} : { initiatorDomains: [cleanSite] };
        const basePriority = isGlobal ? 7 : 11;

        if (cfg.block3pAll || cfg.blockAll3p) {
          rules.push({
            id: matrixId++,
            priority: basePriority,
            action: { type: 'block' },
            condition: { ...baseCond, domainType: 'thirdParty', resourceTypes: SUBRESOURCE_TYPES }
          });
        } else {
          if (cfg.block3pScripts && matrixId < MAX_MATRIX_ID) {
            rules.push({
              id: matrixId++,
              priority: basePriority,
              action: { type: 'block' },
              condition: { ...baseCond, domainType: 'thirdParty', resourceTypes: ['script'] }
            });
          }
          if (cfg.block3pFrames && matrixId < MAX_MATRIX_ID) {
            rules.push({
              id: matrixId++,
              priority: basePriority,
              action: { type: 'block' },
              condition: { ...baseCond, domainType: 'thirdParty', resourceTypes: ['sub_frame'] }
            });
          }
        }
        if (cfg.blockRemoteFonts && matrixId < MAX_MATRIX_ID) {
          rules.push({
            id: matrixId++,
            priority: basePriority,
            action: { type: 'block' },
            condition: { ...baseCond, domainType: 'thirdParty', resourceTypes: ['font'] }
          });
        }
        if (cfg.blockMedia && matrixId < MAX_MATRIX_ID) {
          rules.push({
            id: matrixId++,
            priority: basePriority,
            action: { type: 'block' },
            condition: { ...baseCond, resourceTypes: ['media'] }
          });
        }
      }
    }

    // 2. Pinpoint Per-Item Firewall Rules (domain OR exact URL, optional resourceTypes, site OR global)
    let itemId = options.itemStartId || 420000;
    const MAX_ITEM_ID = 449999;
    const seenKeys = new Set();
    for (const item of Array.isArray(firewallRules) ? firewallRules : []) {
      if (itemId >= MAX_ITEM_ID) break;
      if (!item || !['block', 'allow'].includes(item.action)) continue;
      const pattern = String(item.pattern !== undefined ? item.pattern : (item.target || '')).trim();
      if (!pattern || !/^[\x20-\x7E]+$/.test(pattern) || pattern.length > 512) continue;
      const rawSite = item.site !== undefined ? item.site : item.scopeHost;
      const site = !rawSite || rawSite === '*' ? '*' : cleanHostToken(rawSite);
      if (!site) continue;
      const matchType = item.matchType || item.targetType || 'domain';
      const rawSingleType = item.resourceType && item.resourceType !== '*' ? [item.resourceType] : [];
      const rawTypes = (Array.isArray(item.resourceTypes) && item.resourceTypes.length) ? item.resourceTypes : rawSingleType;
      const types = rawTypes.length
        ? rawTypes.filter(t => ALL_RESOURCE_TYPES.includes(t))
        : SUBRESOURCE_TYPES;
      if (!types.length) continue;

      const dedupeKey = `${item.action}|${matchType}|${pattern}|${site}|${types.join(',')}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      const condition = { resourceTypes: types };
      if (matchType === 'url') {
        condition.urlFilter = `|${pattern}`;
      } else {
        const cleanDomain = cleanHostToken(pattern);
        if (!cleanDomain) continue;
        condition.urlFilter = `||${cleanDomain}^`;
      }
      if (site !== '*') {
        condition.initiatorDomains = [site];
      }

      // Priority hierarchy: site-allow (40) > global-allow (32) > site-block (18) > global-block (12) > bundled (2)
      const priority = item.action === 'allow'
        ? (site === '*' ? 32 : 40)
        : (site === '*' ? 12 : 18);

      rules.push({
        id: itemId++,
        priority,
        action: { type: item.action },
        condition
      });
    }

    return rules;
  }
  for (const cat of DEFAULT_FILTER_CATEGORIES) for (const sub of cat.subfilters) {
    const group = FILTER_GROUPS[sub.id];
    sub.rulesCount = group.domains.length + group.selectors.length + (group.conditions?.length || 0);
  }
  function filterEnabled(state, id) {
    const defaults = DEFAULT_FILTER_CATEGORIES.flatMap(cat => cat.subfilters);
    const saved = Array.isArray(state) ? state.flatMap(cat => Array.isArray(cat?.subfilters) ? cat.subfilters : []).find(sub => sub?.id === id) : null;
    return typeof saved?.enabled === 'boolean' ? saved.enabled : defaults.find(sub => sub.id === id)?.enabled === true;
  }
  function cosmeticSelectors(options = {}, hostname = '') {
    if (options.adBlockEnabled === false || options.adBlockCosmeticEnabled === false) return [];
    const matrix = options.siteBlockerMatrix && typeof options.siteBlockerMatrix === 'object' ? options.siteBlockerMatrix : {};
    if (matrix['*']?.cosmeticDisabled || (hostname && matrix[hostname]?.cosmeticDisabled)) return [];

    const selectorSet = new Set(
      Object.entries(FILTER_GROUPS).flatMap(([id, group]) => filterEnabled(options.filtersState, id) ? group.selectors : [])
    );
    if (filterEnabled(options.filtersState, 'ads') && /^(www\.)?google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(hostname)) {
      ['#tads', '#tadsb', '#bottomads', '[data-text-ad]', '[data-sponsored]'].forEach(s => selectorSet.add(s));
    }

    const customTexts = [];
    if (typeof options.customFilterRulesText === 'string' && options.customFilterRulesText.trim()) {
      customTexts.push(options.customFilterRulesText);
    }
    const exceptions = new Set();
    for (const sub of options.activeCosmeticLists || options.filterSubscriptions || []) {
      if (sub && sub.enabled !== false && Array.isArray(sub.cosmetic)) {
        for (const rule of sub.cosmetic) {
          if (domainMatchesList(hostname, rule.domains, rule.excludedDomains)) selectorSet.add(rule.selector);
        }
        for (const exc of sub.cosmeticExceptions || []) {
          if (domainMatchesList(hostname, exc.domains, exc.excludedDomains)) exceptions.add(exc.selector);
        }
      }
    }
    for (const selector of exceptions) selectorSet.delete(selector);
    for (const txt of customTexts) {
      const parsed = compileFilterRules(txt, { maxRules: 0 });
      for (const rule of parsed.cosmetic) {
        if (domainMatchesList(hostname, rule.domains, rule.excludedDomains)) selectorSet.add(rule.selector);
      }
      for (const exc of parsed.cosmeticExceptions) {
        if (domainMatchesList(hostname, exc.domains, exc.excludedDomains)) selectorSet.delete(exc.selector);
      }
    }

    return [...selectorSet];
  }

  function extractPageInjections(options = {}, hostname = '') {
    const styles = [];
    const scriptlets = [];
    const addParsed = (parsed) => {
      for (const st of parsed.styleInjections || []) {
        if (domainMatchesList(hostname, st.domains, st.excludedDomains)) styles.push(st.css);
      }
      for (const sc of parsed.scriptlets || []) {
        if (domainMatchesList(hostname, sc.domains, sc.excludedDomains)) scriptlets.push({ name: sc.name, args: sc.args });
      }
    };
    if (typeof options.customFilterRulesText === 'string' && options.customFilterRulesText.trim()) {
      addParsed(compileFilterRules(options.customFilterRulesText, { maxRules: 0 }));
    }
    if (Array.isArray(options.filterSubscriptions)) {
      for (const sub of options.filterSubscriptions) {
        if (sub && sub.enabled !== false) addParsed(sub);
      }
    }
    return { styles, scriptlets };
  }

  // Generate DeclarativeNetRequest Dynamic Rules for Native MV3 Interception
  function generateDNRAdBlockRules(baseId = 1000, options = {}) {
    const rules = [];
    const resourceTypes = [
      'main_frame',
      'sub_frame',
      'stylesheet',
      'script',
      'image',
      'font',
      'object',
      'xmlhttprequest',
      'ping',
      'csp_report',
      'media',
      'websocket',
      'other'
    ];

    // Tracking Protection Option 1: Remove tracking parameters from URLs (DNR ID: 50)
    if (options.removeTrackingParamsEnabled !== false) {
      rules.push({
        id: 50,
        priority: 2,
        action: {
          type: 'redirect',
          redirect: {
            transform: {
              queryTransform: {
                removeParams: TRACKING_URL_PARAMS
              }
            }
          }
        },
        condition: {
          urlFilter: '*',
          resourceTypes: ['main_frame', 'sub_frame']
        }
      });
    }

    // Tracking Protection Option 2: Hide search queries from destination referer (DNR ID: 51)
    if (options.hideSearchQueriesEnabled !== false) {
      rules.push({
        id: 51,
        priority: 2,
        action: {
          type: 'modifyHeaders',
          requestHeaders: [
            { header: 'Referer', operation: 'remove' }
          ]
        },
        condition: {
          initiatorDomains: SEARCH_ENGINE_DOMAINS,
          resourceTypes: ['main_frame', 'sub_frame']
        }
      });
    }

    // Tracking Protection Option 3: Send Global Privacy Control & Do Not Track headers (DNR ID: 52)
    if (options.sendDntGpcEnabled !== false) {
      rules.push({
        id: 52,
        priority: 1,
        action: {
          type: 'modifyHeaders',
          requestHeaders: [
            { header: 'Sec-GPC', operation: 'set', value: '1' },
            { header: 'DNT', operation: 'set', value: '1' }
          ]
        },
        condition: {
          urlFilter: '*',
          resourceTypes: ['main_frame', 'sub_frame', 'xmlhttprequest', 'script', 'other']
        }
      });
    }

    // Tracking Protection Option 4: Remove X-Client-Data header from Google / YouTube (DNR IDs: 53, 54)
    if (options.removeXClientDataEnabled !== false) {
      rules.push({
        id: 53,
        priority: 2,
        action: {
          type: 'modifyHeaders',
          requestHeaders: [
            { header: 'X-Client-Data', operation: 'remove' }
          ]
        },
        condition: {
          urlFilter: '||google.',
          resourceTypes: resourceTypes
        }
      });
      rules.push({
        id: 54,
        priority: 2,
        action: {
          type: 'modifyHeaders',
          requestHeaders: [
            { header: 'X-Client-Data', operation: 'remove' }
          ]
        },
        condition: {
          urlFilter: '||youtube.',
          resourceTypes: resourceTypes
        }
      });
    }

    let id = baseId;
    for (const [name, group] of Object.entries(FILTER_GROUPS)) {
      if (options.adBlockEnabled === false || options.adBlockNetworkEnabled === false || !filterEnabled(options.filtersState, name)) continue;
      if ((name === 'trackers' || name === 'cname-trackers' || name === 'beacon-shield') && options.trackersBlockEnabled === false) continue;
      for (const domain of group.domains) rules.push({
        id: id++, priority: 2, action: { type: 'block' },
        condition: { urlFilter: `||${domain}^`, resourceTypes }
      });
      for (const condition of group.conditions || []) rules.push({
        id: id++, priority: 2, action: { type: 'block' }, condition: { ...condition }
      });
    }

    if (options.adBlockEnabled !== false && options.adBlockNetworkEnabled !== false && Array.isArray(options.customBlockedDomains)) {
      const seenCustom = new Set();
      let customId = 400000;
      for (const rawDomain of options.customBlockedDomains) {
        const domain = cleanHostToken(rawDomain);
        if (!domain || seenCustom.has(domain)) continue;
        seenCustom.add(domain);
        rules.push({
          id: customId++,
          priority: 5,
          action: { type: 'block' },
          condition: { urlFilter: `||${domain}^`, resourceTypes }
        });
        if (customId >= 400500) break;
      }
    }

    // Per-site Blocker Matrix + Per-Item Firewall Rules (410000..449999)
    rules.push(...buildItemFirewallRules(options.itemFirewallRules, options.siteBlockerMatrix, options));

    // Custom User Filter Rules Text (500000+) & Remote Subscriptions (510000+)
    if (options.adBlockEnabled !== false && options.adBlockNetworkEnabled !== false) {
      if (typeof options.customFilterRulesText === 'string' && options.customFilterRulesText.trim()) {
        const compiled = compileFilterRules(options.customFilterRulesText, { startId: 500000, maxRules: 4000 });
        rules.push(...compiled.dnrRules);
      }
      if (Array.isArray(options.subscriptionDnrRules) && options.subscriptionDnrRules.length) {
        // Assign unique sequential IDs from 510000..524999 to stay safely inside Chrome MV3 limits
        let subId = 510000;
        let regexUsed = rules.filter(r => r.condition && r.condition.regexFilter).length;
        for (const [index, r] of options.subscriptionDnrRules.entries()) {
          if (subId >= 525000) break;
          if (r.condition && r.condition.regexFilter) {
            if (regexUsed >= 900) continue;
            regexUsed++;
          }
          rules.push({ ...r, id: subId++, ...(options.subscriptionSources ? { source: options.subscriptionSources[index] } : {}) });
        }
      }
    }

    return rules;
  }

  return {
    filterEnabled,
    cosmeticSelectors,
    extractPageInjections,
    compileFilterRules,
    buildItemFirewallRules,
    domainMatchesList,
    FILTER_GROUPS,
    DNS_PROVIDERS,
    PRESET_SUBSCRIPTIONS,
    AD_TRACKER_DOMAINS,
    SCRIPT_BLOCK_PATTERNS,
    COSMETIC_AD_SELECTORS,
    COSMETIC_SOCIAL_SELECTORS,
    COSMETIC_ANNOYANCE_SELECTORS,
    TRACKING_URL_PARAMS,
    SEARCH_ENGINE_DOMAINS,
    DEFAULT_FILTER_CATEGORIES,
    generateDNRAdBlockRules
  };
});
