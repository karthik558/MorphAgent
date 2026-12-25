const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const createPreview = require('./preview.cjs');
const puppeteer = require('puppeteer');
const root = path.join(__dirname, 'out');
const prefix = process.env.NEXT_PUBLIC_BASE_PATH || '';
(async () => {
  const server = createPreview();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await puppeteer.launch({ headless: true, executablePath: process.env.CHROME_PATH });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    const missing = 'http://127.0.0.1:' + server.address().port + prefix + '/gone/nested/';
    page.on('response', (r) => {
      if (r.url() === missing && r.status() === 404) return;
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.setViewport({ width: 1440, height: 980 });
    await page.goto('http://127.0.0.1:' + server.address().port + prefix + '/', {
      waitUntil: 'networkidle0',
    });
    await page.evaluate(() => document.fonts.ready);
    if (process.env.PREVIEW) {
      await page.setViewport({ width: 1200, height: 630 });
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      );
      // Render a static social card with the website footer credit instead of navigation.
      await page.evaluate(() => {
        const nav = document.querySelector('header nav');
        const actions = document.querySelector('header .actions');
        nav.hidden = actions.hidden = true;
        nav.style.display = actions.style.display = 'none';
        const credit = document.querySelector('footer a[href="https://karthiklal.in"]').cloneNode(true);
        credit.id = 'share-credit';
        credit.style.cssText = 'display:flex;gap:6px;color:#ddd;font-weight:500';
        credit.querySelector('span').style.color = '#ff535a';
        actions.after(credit);
        document.querySelector('.art button').style.visibility = 'hidden';
      });
      await page.screenshot({ path: path.join(process.env.PREVIEW, 'share.png') });
      await page.reload({ waitUntil: 'networkidle0' });
    }
    for (const width of [1440, 1024, 820, 390, 320]) {
      await page.setViewport({ width, height: 940 });
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      );
      const overflow = await page.evaluate(() =>
        document.body.scrollWidth > innerWidth
          ? [...document.querySelectorAll('*')]
              .filter((el) => el.getBoundingClientRect().right > innerWidth + 1)
              .map((el) => el.tagName + '.' + el.className)
          : [],
      );
      assert.deepEqual(overflow, [], 'overflow at ' + width + ' ' + overflow.join(', '));
      if (process.env.PREVIEW && [1440, 390].includes(width))
        await page.screenshot({
          path: path.join(process.env.PREVIEW, 'site-' + width + '.png'),
          fullPage: true,
        });
    }
    const releases = 'https://github.com/karthik558/MorphAgent/releases/latest';
    const mozilla = 'https://addons.mozilla.org/en-US/firefox/addon/morphagent/';
    for (const selector of ['header .btn', '.hero .btn:not(.secondary)']) {
      assert.equal(await page.$eval(selector, (a) => a.href), releases);
    }
    assert.equal(await page.$eval('.hero .secondary', (a) => a.href), mozilla);
    assert.ok(!fs.readdirSync(root, { recursive: true }).some((file) => file.endsWith('.zip')));
    assert.equal(await page.$eval('.intro', (el) => getComputedStyle(el).display), 'none');
    const schema = await page.$eval('script[type="application/ld+json"]', (s) =>
      JSON.parse(s.textContent),
    );
    assert.equal(schema.name, 'MorphAgent');
    assert.equal(schema.downloadUrl, releases);
    assert.equal(schema.installUrl, mozilla);
    await page.click('.tour button:last-child');
    await page.waitForSelector('#preview img[src$="identity.png"]', { timeout: 3000 });
    await page.click('summary');
    assert.ok(await page.$('details[open]'));
    await page.click('[aria-label="Play animation"]');
    await page.waitForSelector('[aria-label="Pause animation"]', { timeout: 3000 });
    const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
    const titles = new Set();
    for (const slug of ['chrome', 'firefox', 'filters', 'privacy', 'credits', '']) {
      await page.goto(
        'http://127.0.0.1:' + server.address().port + prefix + '/' + (slug ? slug + '/' : ''),
        { waitUntil: 'load' },
      );
      assert.ok(!(await page.$('a[download],a[href*="/downloads/"],a[href="#install"]')));
      assert.ok(!/\bzip\b/i.test(await page.$eval('body', (b) => b.innerText)));
      if (slug === 'chrome' || slug === 'firefox') {
        assert.equal(
          await page.$eval('.guide .btn', (a) => a.href),
          slug === 'chrome' ? releases : mozilla,
        );
      }
      const canonical = await page.$eval('link[rel=canonical]', (a) => a.href);
      assert.ok(sitemap.includes('<loc>' + canonical + '</loc>'));
      assert.ok(await page.$('meta[name=description]'));
      assert.equal(await page.$$eval('h1', (hs) => hs.length), 1);
      assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth), slug + ' overflow');
      assert.ok(await page.$('footer a[href="' + prefix + '/credits/"]'));
      if (slug === 'credits') {
        assert.ok(await page.$('a[href="https://proxyium.com/"]'));
        assert.ok(
          await page.$eval('a[href$="licenses.txt"]', async (a) =>
            (await (await fetch(a.href)).text()).includes('Lucide'),
          ),
        );
      }
      titles.add(await page.title());
    }
    assert.equal(titles.size, 6);
    await page.setViewport({ width: 900, height: 600 });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('.intro').getAnimations().length > 0, {
      timeout: 3000,
    });
    if (process.env.PREVIEW) {
      await page.evaluate(() => {
        for (const animation of document.querySelector('.intro').getAnimations({ subtree: true })) {
          animation.pause();
          animation.currentTime = 365;
        }
      });
      await page.screenshot({ path: path.join(process.env.PREVIEW, 'intro.png') });
      await page.evaluate(() =>
        document
          .querySelector('.intro')
          .getAnimations({ subtree: true })
          .forEach((a) => a.play()),
      );
    }
    await page.waitForFunction(
      () => getComputedStyle(document.querySelector('.intro')).visibility === 'hidden',
      { timeout: 3000 },
    );
    assert.ok(!sitemap.includes('/404'));
    for (const width of [1280, 320]) {
      await page.setViewport({ width, height: 820 });
      const response = await page.goto(missing, { waitUntil: 'load' });
      assert.equal(response.status(), 404);
      assert.ok(await page.$('meta[name=robots][content*=noindex]'));
      assert.equal(await page.$eval('h1', (h) => h.innerText), 'Page not found');
      assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
      if (process.env.PREVIEW)
        await page.screenshot({ path: path.join(process.env.PREVIEW, '404-' + width + '.png') });
      await Promise.all([page.waitForNavigation(), page.click('footer a[href$="/credits/"]')]);
      assert.ok(await page.$('.credits'));
      if (process.env.PREVIEW)
        await page.screenshot({ path: path.join(process.env.PREVIEW, 'credits-' + width + '.png') });
    }
    assert.deepEqual(errors, []);
    console.log(
      'Passed HTTP 404, credits, layout, GitHub Releases, Mozilla link, logo intro, guide pages, metadata, FAQ, reduced motion and animation controls.',
    );
  } finally {
    await browser?.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
