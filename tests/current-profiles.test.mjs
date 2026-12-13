import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../js/profiles.js';

const { profiles, filterProfilesByBrowser, findProfileMatch } = catalog;

test('current profiles lead each platform and browser list', () => {
  for (const [category, platform, browser, token] of [
    ['desktop', 'windows', 'chrome', 'Chrome/160.'],
    ['desktop', 'macos', 'chrome', 'Chrome/160.'],
    ['desktop', 'macos', 'safari', 'Version/27.2'],
    ['desktop', 'linux', 'chrome', 'Chrome/159.'],
    ['desktop', 'windows', 'edge', 'Edg/159.'],
    ['mobile', 'ios', 'chrome', 'CriOS/159.'],
    ['mobile', 'ios', 'safari', 'iPhone OS 27_2_1'],
    ['tablet', 'ios', 'safari', 'CPU OS 27_2_1'],
    ['mobile', 'android', 'chrome', 'Chrome/160.'],
    ['tablet', 'android', 'firefox', 'Firefox/162.']
  ]) {
    const variants = profiles[category].platforms[platform].variants;
    const [first] = filterProfilesByBrowser(variants, browser);
    assert.ok(first.ua.includes(token), first.name);
    assert.deepEqual(filterProfilesByBrowser([first], browser === 'chrome' ? 'safari' : 'chrome'), []);
  }
});

test('shared Windows strings respect the saved device category', () => {
  const ua = profiles.desktop.platforms.windows.variants[0].ua;
  assert.equal(findProfileMatch(ua).catKey, 'desktop');
  assert.equal(findProfileMatch(ua, 'tablet').catKey, 'tablet');
  assert.equal(findProfileMatch(ua, 'gaming', 'handheld').platKey, 'handheld');
});
