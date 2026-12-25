import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { base, mozilla, pageMeta, repo, releases, routes } from './site';

const guides = {
  chrome: {
    title: 'How to install MorphAgent on Chrome',
    description:
      'Install the MorphAgent ad blocker and user agent switcher on Chrome, Edge, Brave or Opera from GitHub Releases. Learn how to update your local copy.',
    sections: [
      [
        'Get the latest release',
        'Open GitHub Releases and choose the MorphAgent Chrome package under Assets. Extract it into a permanent folder. Locate manifest.json inside the extracted files. Keep this folder in place while the extension is installed.',
      ],
      [
        'Load the extension',
        'Open chrome://extensions in Chrome, edge://extensions in Edge, brave://extensions in Brave or opera://extensions in Opera. Turn on Developer mode. Click Load unpacked and choose the folder containing manifest.json.',
      ],
      [
        'Start with one site',
        'Pin MorphAgent, open a website and select Content blocking. Try Balanced before using stricter settings. If a login stops working, pause the filters for ten minutes and reload.',
      ],
      [
        'Update the extension',
        'Back up settings, extract the latest release into the same folder and click Reload on the extensions page. Keeping the folder path helps preserve your extension ID. Filter subscriptions update separately.',
      ],
    ],
    action: 'Open GitHub Releases',
    url: releases,
  },
  firefox: {
    title: 'Install MorphAgent in Firefox',
    description:
      'Get the signed MorphAgent extension from Firefox Add-ons. Review permissions, pin the toolbar button and manage automatic updates with Mozilla.',
    sections: [
      [
        'Install from Mozilla',
        'Follow the link below to the MorphAgent listing on Firefox Add-ons. Select Add to Firefox, review the requested permissions and confirm Add.',
      ],
      [
        'Pin the extension',
        'Open the extensions menu in the toolbar. Find MorphAgent, open its settings menu and choose Pin to Toolbar. Open a regular website to try the available profile and blocking controls.',
      ],
      [
        'Manage updates',
        'Open about:addons and select Extensions, then MorphAgent. Check the automatic update setting under Details. Mozilla reviews releases separately, so the Firefox version and available features may differ from Chromium.',
      ],
    ],
    action: 'Add to Firefox',
    url: mozilla,
  },
  filters: {
    title: 'Update ad and tracker filters',
    description:
      'Set up MorphAgent filter updates, choose a refresh schedule, check active rules and recover a website when an ad blocking rule gets in the way.',
    sections: [
      [
        'Choose your coverage',
        'Bundled lists work offline. The optional MorphAgent feed adds advertising and tracking domains. It applies to resources loaded by websites, such as scripts, images and embedded frames.',
      ],
      [
        'Get the latest list',
        'In versions with project subscriptions, open Content blocking → Filter updates → Get filters. Choose Check filters to fetch changes again. Refresh lists checks all enabled subscriptions.',
      ],
      [
        'Set a schedule',
        'Select manual checks, every six hours, daily or weekly in Updates. Downloads go to GitHub without cookies. A malformed list leaves the last working rules in place.',
      ],
      [
        'Troubleshoot a site',
        'Pause filters, reload the page and test the affected feature. Use Inspect site to review blocked requests. In Content blocking → Manage lists, pause individual subscriptions to narrow down the cause.',
      ],
    ],
    action: 'Review the MorphAgent domain list',
    url: repo + '/blob/main/filters/morphagent.txt',
  },
  privacy: {
    title: 'Privacy and browser permissions',
    description:
      'See how MorphAgent uses browser permissions, where settings and activity are stored, and when the extension contacts external services.',
    sections: [
      [
        'Website access',
        'Reading and modifying sites lets MorphAgent apply browser profiles, hide page elements and enforce network rules. Tab access supports per-site controls and request inspection.',
      ],
      [
        'Settings and activity',
        'Preferences and recent activity are stored in browser storage. Some settings can sync through your browser account. Use activity retention controls to shorten or clear the local history. Treat exported settings as private.',
      ],
      [
        'Optional cookie access',
        'Cookie inspection and cleanup request extra permission. The controls target host-only, unpartitioned cookies for the selected site and browser store. Removing login cookies may sign you out.',
      ],
      [
        'External services',
        'Version checks contact GitHub. List updates contact the configured providers. These requests omit credentials. DNS and proxy services you enable may receive browsing data. Browser profiles alone do not hide your IP address.',
      ],
    ],
    action: 'Review the source code',
    url: repo,
  },
};

type GuideName = (typeof routes)[number];

export function guideMetadata(guide: GuideName) {
  const { title, description } = guides[guide];
  return pageMeta(title + ' | MorphAgent', description, guide + '/');
}

export default function Guide({ guide }: { guide: GuideName }) {
  const { title, sections, url, action } = guides[guide];
  return (
    <main className="wrap guide">
      <a className="inline" href={base + '/'}>
        <ArrowLeft /> MorphAgent
      </a>
      <h1>{title}</h1>
      {sections.map(([heading, body]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <p>{body}</p>
        </section>
      ))}
      <a href={url} className="btn">
        {action}
        <ArrowUpRight />
      </a>
    </main>
  );
}
