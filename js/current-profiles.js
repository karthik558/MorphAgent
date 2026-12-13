// Stable release snapshot, 2026-12-13. Sources: Google Version History, Mozilla
// Product Details, Edge Updates, Apple security releases and the iOS App Store.
// Shared by the profile catalog and background worker.
(() => {
  const versions = {
    chrome: '160.0.8195.19', linux: '159.0.8154.58', android: '160.0.8195.35',
    chromeos: '158.0.8127.135', crios: '159.0.8154.57',
    firefox: '162.0', fxios: '162.0',
    edg: '159.0.4402.55', edga: '158.0.4370.61', edgios: '158.0.4370.61',
    safari: '27.2', appleOS: '27.2.1'
  };
  const major = version => version.split('.')[0];
  const windows = 'Windows NT 10.0; Win64; x64';
  // Chromium reduces the desktop OS and browser tokens in the UA string.
  const mac = 'Macintosh; Intel Mac OS X 10_15_7';
  const linux = 'X11; Linux x86_64';
  const ios = versions.appleOS.replaceAll('.', '_');
  const chromium = (os, version, suffix = ' Safari/537.36') =>
    `Mozilla/5.0 (${os}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major(version)}.0.0.0${suffix}`;
  const firefox = os =>
    `Mozilla/5.0 (${os}; rv:${versions.firefox}) Gecko/20100101 Firefox/${versions.firefox}`;
  const apple = (os, token) => `Mozilla/5.0 (${os}) AppleWebKit/605.1.15 (KHTML, like Gecko) ${token}`;
  const iphone = token => apple(`iPhone; CPU iPhone OS ${ios} like Mac OS X`, `${token} Mobile/15E148 Safari/604.1`);
  const ipad = token => apple(`iPad; CPU OS ${ios} like Mac OS X`, `${token} Mobile/15E148 Safari/604.1`);
  const edge = os => chromium(os, versions.edg) + ` Edg/${major(versions.edg)}.0.0.0`;
  const uas = {
    winChrome: chromium(windows, versions.chrome),
    winFirefox: firefox(windows),
    winEdge: edge(windows),
    macChrome: chromium(mac, versions.chrome),
    macSafari: apple(mac, `Version/${versions.safari} Safari/605.1.15`),
    macFirefox: firefox('Macintosh; Intel Mac OS X 10.15'),
    macEdge: edge(mac),
    iosSafari: iphone(`Version/${versions.safari}`),
    iosChrome: iphone(`CriOS/${versions.crios}`),
    iosFirefox: iphone(`FxiOS/${versions.fxios}`),
    iosEdge: iphone(`EdgiOS/${versions.edgios}`),
    ipadSafari: ipad(`Version/${versions.safari}`),
    ipadChrome: ipad(`CriOS/${versions.crios}`),
    ipadFirefox: ipad(`FxiOS/${versions.fxios}`),
    ipadEdge: ipad(`EdgiOS/${versions.edgios}`),
    androidFirefox: firefox('Android 17; Mobile'),
    tabletFirefox: firefox('Android 16; Tablet'),
    androidEdge: chromium('Linux; Android 10; K', versions.edga, ` Mobile Safari/537.36 EdgA/${versions.edga}`),
    tabletEdge: chromium('Linux; Android 10; K', versions.edga, ` Safari/537.36 EdgA/${versions.edga}`),
    androidChrome: chromium('Linux; Android 10; K', versions.android, ' Mobile Safari/537.36'),
    tabletChrome: chromium('Linux; Android 10; K', versions.android),
    linuxChrome: chromium(linux, versions.linux),
    linuxFirefox: firefox(linux),
    linuxEdge: edge(linux),
    chromeOS: chromium('X11; CrOS x86_64 14541.0.0', versions.chromeos)
  };
  globalThis.MorphCurrent = { versions, uas, major };
})();
