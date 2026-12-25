// Builds offline Declarative Net Request rules from public ad and tracker lists.
// The extension ships the JSON, so blocking works with no network connection.
const fs = require('node:fs');
const path = require('node:path');

const filterRoot = path.resolve(__dirname, '../../filters');
const { parse } = require('node:module').createRequire(path.join(filterRoot, 'package.json'))('tldts');
const SOURCES = {
  ads: 'https://easylist.to/easylist/easylist.txt',
  trackers: 'https://easylist.to/easylist/easyprivacy.txt',
  miners: 'https://raw.githubusercontent.com/hoshsadiq/adblock-nocoin-list/master/nocoin.txt',
};
const LIMITS = { ads: 18000, trackers: 9000, miners: 2000 };
const NEVER = new Set([
  'google.com',
  'gstatic.com',
  'googleapis.com',
  'youtube.com',
  'ytimg.com',
  'googlevideo.com',
  'googleusercontent.com',
  'facebook.com',
  'fbcdn.net',
  'instagram.com',
  'apple.com',
  'icloud.com',
  'microsoft.com',
  'live.com',
  'office.com',
  'office365.com',
  'windows.net',
  'microsoftonline.com',
  'amazon.com',
  'amazonaws.com',
  'cloudfront.net',
  'github.com',
  'githubusercontent.com',
  'cloudflare.com',
  'wikipedia.org',
  'wikimedia.org',
  'reddit.com',
  'twitter.com',
  'x.com',
  'twimg.com',
  'linkedin.com',
  'yahoo.com',
  'bing.com',
  'mozilla.org',
  'mozilla.com',
]);
const RESOURCE_TYPES = [
  'sub_frame',
  'stylesheet',
  'script',
  'image',
  'font',
  'object',
  'xmlhttprequest',
  'ping',
  'media',
  'websocket',
  'other',
];

async function download(name) {
  const response = await fetch(SOURCES[name], {
    signal: AbortSignal.timeout(45000),
    credentials: 'omit',
  });
  if (!response.ok) throw Error(name + ' download failed: ' + response.status);
  const text = await response.text();
  const title = { ads: 'EasyList', trackers: 'EasyPrivacy', miners: 'NoCoin Filter List' }[name];
  if (!text.includes('! Title: ' + title + '\n') || text.length > 12000000)
    throw Error('Invalid ' + name + ' list');
  return text.split(/\r?\n/);
}

async function main() {
  const { projectDomains } = await import('../js/project-feed.mjs');
  const file = path.join(filterRoot, 'morphagent.txt');
  const start = '! BEGIN GENERATED DOMAINS',
    end = '! END GENERATED DOMAINS';
  const previous = fs.readFileSync(file, 'utf8');
  if (previous.includes(start) !== previous.includes(end)) throw Error('Incomplete feed markers.');
  const manual = previous.includes(start)
    ? previous.slice(0, previous.indexOf(start)).trimEnd() +
      '\n' +
      previous.slice(previous.indexOf(end) + end.length).trim()
    : previous;
  const header =
    manual.trimEnd() +
    '\n' +
    start +
    '\n' +
    '! EasyList and EasyPrivacy by The EasyList authors (https://easylist.to/)\n' +
    '! Extracted and deduplicated by MorphAgent. CC BY-SA 3.0 https://creativecommons.org/licenses/by-sa/3.0/\n';
  const seen = new Set(
    manual
      .split(/\r?\n/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s && !s.startsWith('!')),
  );
  const names = ['miners', 'trackers', 'ads'];
  const sources = await Promise.all(names.map(download));
  // Scoped allow rules cannot be represented by a bare hostname. Omit affected blocks.
  const protectedHosts = new Set(NEVER);
  for (const lines of sources)
    for (const line of lines) {
      const host = /^@@\|\|([a-z0-9.-]+)(?:[\^/$]|$)/i.exec(line)?.[1]?.toLowerCase();
      if (!host) continue;
      const labels = host.split('.');
      while (labels.length > 1) {
        protectedHosts.add(labels.join('.'));
        labels.shift();
      }
    }
  const rules = {},
    extra = { ads: [], trackers: [] };
  const counts = {
    sources: ['EasyList', 'EasyPrivacy', 'NoCoin'],
    generatedAt: new Date().toISOString().slice(0, 10),
  };
  for (const [index, name] of names.entries()) {
    rules[name] = [];
    for (const line of sources[index]) {
      // Never convert a path, site restriction or resource modifier to a universal block.
      const match = /^\|\|([a-z0-9.-]+)\^(\$third-party)?$/i.exec(line);
      if (!match || (match[2] && name !== 'miners')) continue;
      const host = match[1].toLowerCase();
      if (protectedHosts.has(host) || NEVER.has(host.replace(/^www\./, '')) || seen.has(host)) continue;
      const parsed = parse(host, { allowPrivateDomains: true });
      if (!parsed.domain || !parsed.isIcann || parsed.hostname !== host || !/\.[a-z]{2,63}$/.test(host))
        continue;
      seen.add(host);
      if (rules[name].length >= LIMITS[name]) {
        if (name !== 'miners') extra[name].push(host);
        continue;
      }
      rules[name].push({
        id: rules[name].length + 1,
        priority: 1,
        action: { type: 'block' },
        condition: {
          urlFilter: '||' + host + '^',
          resourceTypes: RESOURCE_TYPES,
          ...(match[2] ? { domainType: 'thirdParty' } : {}),
        },
      });
    }
    counts[name] = rules[name].length;
    if (counts[name] < (name === 'miners' ? 80 : LIMITS[name]))
      throw Error('Incomplete ' + name + ' source');
  }
  const extensions = [];
  for (let i = 0; i < Math.max(extra.ads.length, extra.trackers.length); i++) {
    for (const list of Object.values(extra)) if (list[i]) extensions.push(list[i]);
  }
  if (extensions.length < 10000) throw Error('Unexpectedly small feed. Check upstream format.');
  // Leave space for manual edits between regenerations.
  const feed = header + extensions.slice(0, 48000).sort().join('\n') + '\n' + end + '\n';
  counts.total = names.reduce((sum, key) => sum + counts[key], 0);
  const total = projectDomains(feed).length;
  const root = path.resolve(__dirname, '../rules');
  for (const name of names)
    fs.writeFileSync(path.join(root, name + '.json'), JSON.stringify(rules[name]));
  fs.writeFileSync(path.join(root, 'counts.json'), JSON.stringify(counts, null, 2) + '\n');
  fs.writeFileSync(file, feed);
  console.log(counts, total + ' OTA domains');
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
