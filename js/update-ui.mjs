import { checkForUpdates, github, intervals, newer, version } from './updates.mjs';

const api = window.morphApi;
const installed = api.runtime.getManifest().version;
const byId = id => document.getElementById(id);
const alert = byId('update-alert');
const frequency = byId('update-hours');
const button = byId('check-updates');

async function render() {
  const { updateStatus: status = {}, updateHours } = await api.storage.local.get(['updateStatus', 'updateHours']);
  const release = version(status.release);
  const main = version(status.main);
  const published = newer(release, installed);
  const available = published || newer(main, installed);
  const message = published ? 'Update available · v' + release : 'New on main · v' + main;
  if (alert) {
    alert.hidden = !available;
    alert.textContent = published ? 'Update available →' : 'New build on GitHub →';
    return;
  }

  byId('update-dot').hidden = !available;
  frequency.value = intervals.has(updateHours) ? updateHours : 24;
  byId('update-state').textContent = available ? message
    : status.failed ? 'Couldn’t verify the latest version'
    : status.attempted ? 'You’re up to date' : 'No checks yet';
  byId('update-versions').textContent = [
    'Installed v' + installed, release && 'Release v' + release, main && 'Main v' + main
  ].filter(Boolean).join('  ·  ');
  byId('update-time').textContent = status.attempted
    ? (status.failed ? 'Couldn’t reach or verify both GitHub sources. Showing saved versions where available. Last attempt ' : 'Last checked ') +
      new Date(status.attempted).toLocaleString() : '';
  const sourceOnly = available && !published;
  const link = byId('update-link');
  link.href = github + (sourceOnly ? '/tree/main' : '/releases');
  link.textContent = sourceOnly ? 'View source on GitHub ↗' : 'View GitHub releases ↗';
}

if (frequency) {
  for (const [hours, label] of intervals) frequency.add(new Option(label, hours));
  frequency.addEventListener('change', async () => {
    try {
      await api.storage.local.set({updateHours: Number(frequency.value)});
    } catch {
      await render();
      byId('update-state').textContent = 'Couldn’t save the check frequency';
    }
  });
  button.addEventListener('click', async () => {
    button.disabled = true;
    button.textContent = 'Checking…';
    try {
      await checkForUpdates(api);
      await render();
    } catch {
      byId('update-state').textContent = 'Couldn’t access extension storage. Reopen settings and check again.';
    } finally {
      button.disabled = false;
      button.textContent = 'Check now';
    }
  });
}
api.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && (changes.updateStatus || changes.updateHours)) void render();
});
void render();
