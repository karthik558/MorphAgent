import {
  ArrowLeft,
  ArrowUpRight,
  Globe,
  Layers,
  ListFilter,
  Palette,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { author, base, mozilla, pageMeta, repo } from '../site';

export const metadata = pageMeta(
  'Credits & Open Source Licenses | MorphAgent',
  'Meet the people and projects behind MorphAgent, including Proxyium, EasyList, NoCoin, DNS providers and the open source tools used by the extension and website.',
  'credits/',
);

const groups = [
  {
    title: 'Network services',
    icon: Globe,
    note: 'Proxyium opens links through its web proxy when you choose that option. The other services support search and connection checks.',
    links: [
      ['Proxyium', 'Web proxy', 'https://proxyium.com/'],
      ['DuckDuckGo', 'Search and default proxy destination', 'https://duckduckgo.com/'],
      ['Whoer', 'IP and browser checks', 'https://whoer.net/'],
      ['IPinfo', 'IP address lookup', 'https://ipinfo.io/'],
    ],
  },
  {
    title: 'DNS providers',
    icon: ShieldCheck,
    note: 'MorphAgent offers these providers as optional DNS resolver presets.',
    links: [
      ['AdGuard DNS', 'AdGuard', 'https://adguard-dns.io/'],
      ['1.1.1.1', 'Cloudflare', 'https://one.one.one.one/'],
      ['Quad9', 'Quad9 Foundation', 'https://quad9.net/'],
      ['NextDNS', 'NextDNS', 'https://nextdns.io/'],
      ['CleanBrowsing', 'Family Filter', 'https://cleanbrowsing.org/'],
    ],
  },
  {
    title: 'Bundled filters',
    icon: ListFilter,
    note: 'MorphAgent selects domains, removes duplicates and converts entries into browser rules and an optional update feed.',
    links: [
      ['EasyList & EasyPrivacy', 'The EasyList authors', 'https://easylist.to/'],
      [
        'CC BY-SA 3.0',
        'License for the adapted EasyList data',
        'https://creativecommons.org/licenses/by-sa/3.0/',
      ],
      ['NoCoin', 'Hosh and contributors · MIT', 'https://github.com/hoshsadiq/adblock-nocoin-list'],
      ['Filter notices', 'Source and license details', base + '/licenses.txt'],
    ],
  },
  {
    title: 'Optional subscriptions',
    icon: Layers,
    note: 'These lists come from independent maintainers. MorphAgent downloads a list when you subscribe.',
    links: [
      ['uBlock Origin', 'uAssets filters and privacy lists', 'https://github.com/uBlockOrigin/uAssets'],
      ['AdGuard', 'Base filter', 'https://github.com/AdguardTeam/AdguardFilters'],
      ['HaGeZi', 'Multi PRO blocklist', 'https://github.com/hagezi/dns-blocklists'],
      ['OISD', 'Small blocklist', 'https://oisd.nl/'],
      ['Peter Lowe', 'Ad and tracking servers', 'https://pgl.yoyo.org/adservers/'],
      ['Fanboy', 'Social blocking list', 'https://www.fanboy.co.nz/'],
      [
        'Regional list maintainers',
        'IndianList, EasyList Germany, Liste FR and EasyList China',
        'https://easylist.to/pages/other-supplementary-filter-lists-and-easylist-variants.html',
      ],
    ],
  },
  {
    title: 'Design and development',
    icon: Palette,
    note: 'The extension, filter generator and website use these open source projects.',
    links: [
      ['Chart.js', 'Chart.js contributors · Extension charts', 'https://www.chartjs.org/'],
      ['Inter', 'Rasmus Andersson and the Inter Project authors', 'https://rsms.me/inter/'],
      ['Fontsource', 'Self-hosted typeface packages', 'https://fontsource.org/'],
      ['Lucide & Feather', 'Lucide contributors and Cole Bemis', 'https://lucide.dev/license'],
      ['Font Awesome Free', 'Fonticons, Inc. · Brand icons', 'https://fontawesome.com/license/free'],
      ['Next.js', 'Vercel and contributors', 'https://nextjs.org/'],
      ['React', 'Meta and contributors', 'https://react.dev/'],
      ['TypeScript', 'Microsoft and contributors', 'https://www.typescriptlang.org/'],
      ['tldts', 'Rémi Berson and contributors · Domain parsing', 'https://github.com/remusao/tldts'],
      ['Public Suffix List', 'Community-maintained domain boundaries', 'https://publicsuffix.org/'],
    ],
  },
  {
    title: 'People and distribution',
    icon: Users,
    note: 'Thanks to everyone who reports broken sites, improves filters and tests MorphAgent.',
    links: [
      ['Karthik Lal', 'Creator and maintainer', author],
      ['Contributors', 'MorphAgent on GitHub', repo + '/graphs/contributors'],
      ['GitHub', 'Source hosting, releases and updates', repo],
      ['Mozilla Add-ons', 'Firefox distribution', mozilla],
      ['Chromium', 'Browser extension APIs', 'https://developer.chrome.com/docs/extensions/'],
      ['Puppeteer & Lighthouse', 'Browser testing and site audits', 'https://developer.chrome.com/'],
    ],
  },
] as const;

export default function Credits() {
  return (
    <main className="wrap credits">
      <a className="inline" href={base + '/'}>
        <ArrowLeft /> MorphAgent
      </a>
      <h1>
        Credits <em>&amp; licenses</em>
      </h1>
      <p>Meet the people, services and open source projects that help MorphAgent work.</p>
      <div className="credit-grid">
        {groups.map(({ title, icon: Icon, note, links }) => (
          <section key={title}>
            <h2>
              <Icon aria-hidden="true" />
              {title}
            </h2>
            <p>{note}</p>
            <ul>
              {links.map(([label, detail, url]) => (
                <li key={label}>
                  <a href={url}>
                    <span>
                      <strong>{label}</strong>
                      <small>{detail}</small>
                    </span>
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <a className="inline" href={base + '/licenses.txt'}>
        Read license notices <ArrowUpRight />
      </a>
      <p className="legal">
        Product names and trademarks belong to their respective owners. These acknowledgments do not
        imply sponsorship or endorsement.
      </p>
    </main>
  );
}
