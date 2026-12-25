// The project feed is intentionally narrower than third-party subscriptions.
export const projectFeed = {
  id: 'morphagent',
  name: 'MorphAgent filters',
  url: 'https://raw.githubusercontent.com/karthik558/MorphAgent/main/filters/morphagent.txt',
};

export function projectDomains(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.shift()?.trim() !== '! MorphAgent domains v1') throw Error('Unrecognized MorphAgent list.');
  const domains = new Set();
  for (const [index, raw] of lines.entries()) {
    const host = raw.trim().toLowerCase();
    if (!host || host.startsWith('!')) continue;
    if (host.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)) {
      throw Error('Invalid filter domain at line ' + (index + 2) + '.');
    }
    domains.add(host);
  }
  if (!domains.size || domains.size > 50000) throw Error('Expected 1–50,000 MorphAgent domains.');
  return [...domains].sort();
}
