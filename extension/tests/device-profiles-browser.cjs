// CHROME_PATH=/path/to/chrome node tests/device-profiles-browser.cjs
const assert = require('node:assert/strict');
const path = require('node:path');
const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
    enableExtensions: [path.resolve(__dirname, '..')]
  });
  try {
    const worker = await browser.waitForTarget(t => t.type() === 'service_worker');
    const origin = 'chrome-extension://' + new URL(worker.url()).hostname;
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewport({ width: 400, height: 600 });
    await page.goto(origin + '/popup.html');
    await page.evaluate(() => chrome.storage.local.set({ uaSpoofEnabled: false, applyScope: 'all' }));
    await page.reload();
    const wait = (fn, ...args) => page.waitForFunction(fn, { timeout: 5000 }, ...args);
    await wait(() => document.querySelector('#custom-ua').disabled);
    assert.equal(await page.$('#device-ua-toggle'), null);
    const toggle = '#ua-spoof-toggle + .toggle-slider';
    assert.equal(await page.$eval('#ua-spoof-toggle', el => el.checked), false);
    await page.click(toggle);
    await wait(() => !document.querySelector('#profile-select-trigger').disabled);
    assert.equal(await page.$eval('#ua-spoof-toggle', el => el.checked), true);

    const current = await page.$eval('#custom-ua', el => el.value);
    assert.match(current, /Windows NT 10.*Chrome\/160\./);
    const name = 'Chrome 96 (Windows 7)';
    await page.type('#profile-search', name);
    await page.click('.profile-search-item');
    const ua = await page.$eval('#custom-ua', el => el.value);
    assert.match(ua, /Windows NT 6\.1.*Chrome\/96\./);
    await wait(async ua => {
      const saved = await chrome.storage.local.get(['selectedUA', 'uaSpoofEnabled']);
      return saved.uaSpoofEnabled && saved.selectedUA === ua;
    }, ua);
    await page.reload();
    await wait(ua => document.querySelector('#custom-ua').value === ua, ua);
    assert.equal(await page.$eval('#profile-select', el => el.selectedOptions[0].textContent), name);
    assert.equal(await page.$eval('#use-current-profile', el => el.innerText), 'Use Chrome 160');
    await page.click('#use-current-profile');
    await wait(async current => (await chrome.storage.local.get('selectedUA')).selectedUA === current, current);
    assert.equal(await page.$eval('#use-current-profile', el => el.hidden), true);
    await page.select('#jump', 'identity');
    await page.click(toggle);
    await wait(async () => (await chrome.storage.local.get('uaSpoofEnabled')).uaSpoofEnabled === false);
    await page.select('#jump', 'device');
    assert.equal(await page.$eval('#ua-spoof-toggle', el => el.checked), false);
    assert.equal(await page.$eval('#custom-ua', el => el.disabled), true);

    await page.setViewport({ width: 1200, height: 800 });
    for (const [url, category, platform, filter, profile] of [
      ['advanced-settings.html#section-rules', '#categorySelect', '#platformSelect', '#browserSelect', '#profileSelect'],
      ['spoof_test.html', '#lab-category-select', '#lab-platform-select', '#lab-browser-select', '#lab-profile-select']
    ]) {
      await page.goto(origin + '/' + url);
      await wait(id => document.querySelector(id).options.length > 1, category);
      if (url === 'spoof_test.html') {
        await wait(id => document.querySelector(id).value === 'desktop', category);
        assert.equal(await page.$eval(platform, el => el.value), 'windows');
      }
      await page.select(category, 'desktop');
      await page.select(platform, 'windows');
      await page.select(filter, 'chrome');
      assert.ok(await page.$eval(profile, (el, name) => [...el.options].some(o => o.textContent === name), name));
    }
    assert.deepEqual(errors, []);
    console.log('PASS: Single Spoof User Agent switch, saved legacy profile, website rules and Lab');
  } finally {
    await browser.close();
  }
})();
