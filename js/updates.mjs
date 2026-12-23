const repo = 'karthik558/MorphAgent';
export const github = 'https://github.com/' + repo;
export const intervals = new Map([[6, 'Every 6 hours'], [24, 'Daily'], [168, 'Weekly'], [0, 'Manual only']]);
const alarmName = 'checkForUpdates';

export function version(value) {
  if (typeof value !== 'string' || !/^v?\d{1,5}(\.\d{1,5}){2,3}$/.test(value)) return null;
  const numbers = value.replace(/^v/, '').split('.').map(Number);
  return numbers.every(n => n <= 65535) ? numbers.join('.') : null;
}

export function newer(a, b) {
  if (!version(a) || !version(b)) return false;
  const left = version(a).split('.');
  const right = version(b).split('.');
  for (let i = 0; i < 4; i++) {
    const diff = Number(left[i] || 0) - Number(right[i] || 0);
    if (diff) return diff > 0;
  }
  return false;
}

async function readVersion(url, key) {
  const response = await fetch(url, {
    credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error('GitHub unavailable');
  const result = version((await response.json())[key]);
  if (!result) throw new Error('Invalid version');
  return result;
}

export async function checkVersions(previous = {}) {
  const [release, main] = await Promise.allSettled([
    readVersion('https://api.github.com/repos/' + repo + '/releases/latest', 'tag_name'),
    readVersion('https://raw.githubusercontent.com/' + repo + '/main/package.json', 'version')
  ]);
  return {
    release: release.value ?? version(previous.release),
    main: main.value ?? version(previous.main),
    failed: !release.value || !main.value,
    attempted: Date.now()
  };
}

// Settings can check directly, including when the background worker is asleep.
export async function checkForUpdates(api) {
  const { updateStatus } = await api.storage.local.get('updateStatus');
  const result = await checkVersions(updateStatus);
  await api.storage.local.set({ updateStatus: result });
}

export function startUpdates(api) {
  let pending;
  async function schedule() {
    const { updateHours, updateStatus } = await api.storage.local.get(['updateHours', 'updateStatus']);
    const hours = intervals.has(updateHours) ? updateHours : 24;
    if (!hours) return api.alarms.clear(alarmName);
    const due = (updateStatus?.attempted || 0) + hours * 3600000;
    const now = Date.now();
    await api.alarms.create(alarmName, {
      when: due > now ? due : now + hours * 3600000,
      periodInMinutes: hours * 60
    });
    if (due <= now) {
      pending ??= checkForUpdates(api).finally(() => { pending = null; });
      await pending;
    }
  }

  api.runtime.onInstalled.addListener(schedule);
  api.runtime.onStartup.addListener(schedule);
  api.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.updateHours) void schedule();
  });
  api.alarms.onAlarm.addListener(alarm => {
    if (alarm.name === alarmName) void schedule();
  });
}
