const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const puppeteer = require('puppeteer');
(async () => {
  const b = await puppeteer.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH,
    enableExtensions: [path.resolve(__dirname, '..')],
  });
  try {
    const target = await b.waitForTarget((t) => t.type() === 'service_worker');
    const origin = 'chrome-extension://' + new URL(target.url()).host;
    const worker = await target.worker();
    const feed = 'https://raw.githubusercontent.com/karthik558/MorphAgent/main/filters/morphagent.txt';
    await worker.evaluate((url) => {
      const original = self.fetch;
      self.fetch = async (input, options) => {
        if (String(input) !== url) return original(input, options);
        if (options?.credentials !== 'omit') throw Error('Feed must omit cookies');
        const response = new Response(self.feedText);
        Object.defineProperty(response, 'url', { value: url });
        return response;
      };
    }, feed);
    const page = await b.newPage();
    page.setDefaultTimeout(6000);
    await page.goto(origin + '/advanced-settings.html#section-updates');
    const refresh = async (body, expected) => {
      await worker.evaluate((body) => {
        self.feedText = body;
      }, body);
      await page.click('#project-fetch');
      await page
        .waitForFunction(
          (expected) =>
            !document.querySelector('#project-fetch').disabled &&
            document.querySelector('#project-state').textContent.includes(expected),
          {},
          expected,
        )
        .catch(async (error) => {
          console.error(
            'Expected',
            expected,
            'received',
            await page.$eval('#project-state', (el) => el.textContent),
          );
          throw error;
        });
    };
    const text = fs.readFileSync(path.resolve(__dirname, '../../filters/morphagent.txt'), 'utf8');
    const hasHost = (host) =>
      page.evaluate(
        async (host) =>
          (await chrome.declarativeNetRequest.getDynamicRules()).some(
            (r) => r.id >= 510000 && r.condition.requestDomains?.includes(host),
          ),
        host,
      );
    await refresh(text, 'List updated');
    await refresh(text, 'Up to date');
    await refresh(text + '\nnew.ad.example\n', 'List updated');
    assert.ok(await hasHost('new.ad.example'));
    await refresh(text + '\ninvalid/path', 'unchanged');
    assert.ok(await hasHost('new.ad.example'));
    await refresh(text, 'List updated');
    assert.ok(!(await hasHost('new.ad.example')));
    assert.equal(
      await page.evaluate(
        async () => (await chrome.storage.local.get('filterSubscriptions')).filterSubscriptions.length,
      ),
      1,
    );
    console.log('Passed project feed install, unchanged, additions, rollback and removal.');
    if (process.env.PREVIEW) {
      const tab = await b.newPage(),
        popup = await b.newPage();
      await tab.setRequestInterception(true);
      tab.on('request', (r) =>
        r.respond({ status: 200, contentType: 'text/html', body: '<title>Example</title>' }),
      );
      await tab.goto('https://example.org/');
      await tab.bringToFront();
      await popup.setViewport({ width: 400, height: 600, deviceScaleFactor: 2 });
      await popup.goto(origin + '/popup.html');
      await popup.waitForFunction(() => !document.querySelector('#site-profile').disabled, {
        polling: 100,
      });
      await popup.bringToFront();
      for (const id of ['device', 'identity', 'shield']) {
        await popup.select('#jump', id);
        await new Promise((resolve) => setTimeout(resolve, 650));
        await popup.screenshot({ path: path.join(process.env.PREVIEW, id + '.png') });
      }
    }
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
