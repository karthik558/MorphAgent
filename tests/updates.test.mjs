import test from 'node:test';
import assert from 'node:assert/strict';
import { checkForUpdates, checkVersions, newer, startUpdates, version } from '../js/updates.mjs';

test('only newer stable versions trigger updates', () => {
  assert.equal(newer('v5.10.0', '5.9.1'), true);
  assert.equal(newer('5.0.5.1', '5.0.5'), true);
  assert.equal(newer('v5.0.5', '5.0.5.0'), false);
  assert.equal(newer('4.9.0', '5.0.5'), false);
  for (const value of ['v6.0.0-beta', '5.0.65536', null, 'https://example.com']) {
    assert.equal(version(value), null);
  }
});

test('partial checks keep the last known release and report failure', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.credentials, 'omit');
    return url.includes('api.github.com')
      ? new Response(null, { status: 403 })
      : Response.json({ version: '5.10.0' });
  });
  const result = await checkVersions({ release: '5.9.0' });
  assert.equal(result.release, '5.9.0');
  assert.equal(result.main, '5.10.0');
  assert.equal(result.failed, true);
});

test('startup respects saved checks, manual only clears the alarm, and manual checks still work', async t => {
  const state = { updateStatus: { attempted: Date.now() } };
  const listeners = {};
  const event = key => ({ addListener: fn => { listeners[key] = fn; } });
  let alarm;
  const api = {
    storage: {
      local: { get: async () => state, set: async data => Object.assign(state, data) },
      onChanged: event('change')
    },
    alarms: {
      create: (_, options) => { alarm = options; },
      clear: () => { alarm = null; },
      onAlarm: event('alarm')
    },
    runtime: {
      onStartup: event('startup'), onInstalled: event('install')
    }
  };
  startUpdates(api);
  const requests = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ version: '5.1.0', tag_name: 'v5.1.0' }));
  await listeners.startup();
  assert.equal(alarm.periodInMinutes, 1440);
  assert.equal(requests.mock.callCount(), 0);
  state.updateHours = 0;
  await listeners.startup();
  assert.equal(alarm, null);
  await checkForUpdates(api);
  assert.equal(requests.mock.callCount(), 2);
  assert.equal(state.updateStatus.release, '5.1.0');
  assert.equal(state.updateStatus.failed, false);
  assert.equal(alarm, null);
});
