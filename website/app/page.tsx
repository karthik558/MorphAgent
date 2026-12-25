import Tour from './Tour';
import { ArrowUpRight, ChevronDown, Code2, Download, ListFilter, ShieldCheck } from 'lucide-react';
import {
  faChrome,
  faEdge,
  faFirefoxBrowser,
  faOpera,
  faBrave,
  faGithub,
  type IconDefinition,
} from '@fortawesome/free-brands-svg-icons';
import pkg from '../../package.json';
import Sculpture from './Sculpture';

import { home, mozilla, pageMeta, author, repo, releases, base } from './site';
const { version } = pkg;
const description =
  'Block ads and trackers, switch user agents and customize privacy for each site. Get MorphAgent free for Chrome, Firefox, Edge, Brave and Opera.';
export const metadata = pageMeta('MorphAgent | Free Ad Blocker & User Agent Switcher', description);
const schema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'MorphAgent',
  description,
  url: home,
  applicationCategory: 'BrowserApplication',
  operatingSystem: 'Windows, macOS, Linux',
  softwareVersion: version,
  author: { '@type': 'Person', name: 'Karthik Lal', url: author },
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  installUrl: mozilla,
  downloadUrl: releases,
  image: home + 'share.png',
  sameAs: [repo, mozilla],
};
const browsers: [string, IconDefinition][] = [
  ['Chrome', faChrome],
  ['Firefox', faFirefoxBrowser],
  ['Edge', faEdge],
  ['Brave', faBrave],
  ['Opera', faOpera],
];
function Icon({ brand }: { brand: IconDefinition }) {
  const [w, h, , , d] = brand.icon;
  return (
    <svg aria-hidden="true" width="22" height="22" fill="currentColor" viewBox={'0 0 ' + w + ' ' + h}>
      <path d={String(d)} />
    </svg>
  );
}
function Logo() {
  return (
    <a className="logo" href="#home">
      <img src={base + '/brand.png'} alt="" width="38" height="38" />
      MorphAgent
    </a>
  );
}
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <div className="intro" aria-hidden="true">
        <div className="intro-mark">
          <img src={base + '/brand.png'} width="58" height="58" alt="" fetchPriority="high" />
        </div>
      </div>
      <header id="home">
        <div className="wrap bar">
          <Logo />
          <nav aria-label="Main">
            <a href="#features">Features</a>
            <a href="#filters">Filters</a>
            <a href={base + '/privacy/'}>Privacy</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="actions">
            <a className="source" href={repo} aria-label="MorphAgent on GitHub">
              <Icon brand={faGithub} />
              <span>GitHub</span>
            </a>
            <a className="btn small" href={releases}>
              <Download />
              Download
            </a>
          </div>
        </div>
      </header>
      <main>
        <section className="wrap hero">
          <div className="copy">
            <a className="release" href={releases}>
              <span />v{version}
              <i />
              Free &amp; open source <ArrowUpRight />
            </a>
            <h1>
              Your browser.
              <br />
              <em>Your rules.</em>
            </h1>
            <p>
              Block ads and trackers, switch user agents and control what each site sees. One free
              extension for Chrome and Firefox.
            </p>
            <div className="actions">
              <a className="btn" href={releases}>
                <Download />
                Get for Chrome
              </a>
              <a className="btn secondary" href={mozilla}>
                <Icon brand={faFirefoxBrowser} /> Add to Firefox
              </a>
            </div>
          </div>
          <Sculpture />
        </section>
        <div className="wrap browserLine">
          <span>Works with</span>
          {browsers.map(([name, icon]) => (
            <div key={name}>
              <Icon brand={icon} />
              {name}
            </div>
          ))}
        </div>
        <section className="wrap block" id="features">
          <div className="label">Features</div>
          <h2>Privacy controls for every site.</h2>
          <Tour />
        </section>
        <section className="wrap split" id="filters">
          <div>
            <div className="label">Filter updates</div>
            <h2>
              Fresh filters without
              <br /> a new install.
            </h2>
            <p>
              Get new ad and tracker domains directly from the project on GitHub. Review the list before
              subscribing, then check manually or refresh every six hours, daily or weekly.
            </p>
            <a className="inline" href={repo + '/blob/main/filters/morphagent.txt'}>
              <Code2 /> View the filter list <ArrowUpRight />
            </a>
          </div>
          <div className="panel">
            <h3>
              <ListFilter />
              MorphAgent filters
            </h3>
            <ol>
              {[
                'Open Content blocking in the popup.',
                'Select Filter updates, then Get filters.',
                'Choose a refresh frequency in Updates.',
              ].map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <a className="inline" href={base + '/filters/'}>
              Filter update guide <ArrowUpRight />
            </a>
            <p>
              <ShieldCheck />
              Failed updates keep the last working list.
            </p>
          </div>
        </section>
        <section className="wrap split" id="faq">
          <div>
            <div className="label">FAQ</div>
            <h2>Common questions</h2>
            <a className="inline" href={base + '/chrome/'}>
              Chromium installation guide <ArrowUpRight />
            </a>
            <a className="inline" href={base + '/firefox/'}>
              Firefox installation guide <ArrowUpRight />
            </a>
          </div>
          <div>
            {[
              [
                'Is MorphAgent free?',
                'Yes. MorphAgent is open source under the MIT license. You can review the code and build it yourself on GitHub.',
              ],
              [
                'What leaves my browser?',
                'Version checks contact GitHub. Subscriptions contact the list providers you choose. These checks omit cookies and browsing history. Optional DNS and proxy providers process the traffic you route through them.',
              ],
              [
                'What if a website breaks?',
                'Pause filters for ten minutes and reload the page. If that helps, use the site inspector to review blocked requests and adjust the rules for that site.',
              ],
              [
                'Does changing my identity hide my IP address?',
                'No. A browser profile changes details exposed to sites. It does not change your network address or guarantee anonymity.',
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
