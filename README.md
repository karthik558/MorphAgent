<img src="extension/icons/icon.png" alt="MorphAgent Icon" width="96" height="96" />

# MorphAgent

> **Modern User Agent, Identity Parity & Anti-Fingerprinting Suite for Chrome, Edge, Brave & Firefox**
> Manifest V3 dual-engine browser identity spoofing, Hyper-Blocker filtering, and hardware parity verification.

![Version](https://img.shields.io/badge/version-5.0.5-ef5a5e.svg?style=flat-square)
![Chrome](https://img.shields.io/badge/Chrome-Manifest_V3-1f2937.svg?style=flat-square)
![Firefox](https://img.shields.io/badge/Firefox-Manifest_V3-FF7139.svg?style=flat-square)
![Profiles](https://img.shields.io/badge/profiles-113_devices-1f2937.svg?style=flat-square)
![Static Rules](https://img.shields.io/badge/DNR_rules-27%2C171+-1f2937.svg?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-1f2937.svg?style=flat-square)
[![Release Chrome Extension](https://github.com/karthik558/MorphAgent/actions/workflows/release-chrome.yml/badge.svg)](https://github.com/karthik558/MorphAgent/actions/workflows/release-chrome.yml)

<a href="https://addons.mozilla.org/en-US/firefox/addon/morphagent/" target="_blank">
  <img src="https://img.shields.io/badge/Install_from_Firefox_Add--ons-FF7139?style=for-the-badge&logo=firefox&logoColor=white&labelColor=1A1A1A" alt="Install from Firefox Add-ons" />
</a>

---

## Project layout

- [extension/](extension) contains the browser extension, manifests, scripts, tests and generated ZIPs. The root `package.json` supplies the extension version for builds, GitHub checks and the website.
- [website/](website) contains the Next.js and TypeScript promotional site.
- [filters/](filters) contains the [editable domain list](filters/morphagent.txt). Push changes to `main` to update subscribed installations independently of releases. See [filter instructions](filters/README.md).

**Moving an unpacked installation** — Back up settings before removing the existing installation. Chrome can assign a different extension ID to a new directory. Load the new `extension/` folder and restore settings if needed.

### Website

Use Node 22. From the repository root run `npm ci --prefix website`, then `npm run dev`. Open http://localhost:3000. Chromium links open the [latest GitHub release](https://github.com/karthik558/MorphAgent/releases/latest). Firefox visitors install from Mozilla Add-ons. The website builds independently of extension packaging.

Run `npm run build` to export the complete site to `website/out/`. Serve that directory with a static HTTP host. Canonical URLs, sharing URLs and the sitemap default to https://karthik558.github.io/MorphAgent/. Set `SITE_URL` to the public origin for a custom domain. For GitHub Pages under a project path, build with `SITE_URL=https://karthik558.github.io NEXT_PUBLIC_BASE_PATH=/MorphAgent npm run build`. Publish the export with Pages Actions or a static host that serves `_next/` assets. The site makes no analytics requests.

Run `npm --prefix website run preview` after the build to check the static export at http://127.0.0.1:3817/ including [credits](http://127.0.0.1:3817/credits/) and [missing pages](http://127.0.0.1:3817/missing/). Configure your host to serve `404.html` with HTTP status 404 for unknown paths. GitHub Pages supports this automatically.

## Screenshots

### Extension Popup Interface (400 × 600)

<table>
  <tr>
    <th align="left">Device &amp; Profile (Dark)</th>
    <th align="left">Device &amp; Profile (Light)</th>
    <th align="left">Privacy &amp; Hardware Stealth</th>
  </tr>
  <tr>
    <td align="left"><img src="docs/screenshots/popup-device-dark.png" alt="MorphAgent Popup Device Dark Mode" width="260" /></td>
    <td align="left"><img src="docs/screenshots/popup-device-light.png" alt="MorphAgent Popup Device Light Mode" width="260" /></td>
    <td align="left"><img src="docs/screenshots/popup-stealth-dark.png" alt="MorphAgent Popup Privacy and Hardware Stealth Controls" width="260" /></td>
  </tr>
</table>

<table>
  <tr>
    <th align="left">Hyper-Blocker Shield &amp; Firewall</th>
    <th align="left">Proxyium Tunnel, Proxy &amp; Scope</th>
  </tr>
  <tr>
    <td align="left"><img src="docs/screenshots/popup-shield-dark.png" alt="MorphAgent Popup Hyper-Blocker Shield Controls" width="320" /></td>
    <td align="left"><img src="docs/screenshots/popup-network-scope-dark.png" alt="MorphAgent Popup Proxyium Network and Scope Controls" width="320" /></td>
  </tr>
</table>

---

### Spoof &amp; Stealth Lab (`spoof_test.html`)

<table>
  <tr>
    <th colspan="2" align="left">Spoof Configurator &amp; 9-Surface Parity Table (Synchronized 9/9 Pass)</th>
  </tr>
  <tr>
    <td colspan="2" align="left"><img src="docs/screenshots/spoof-lab-configurator.png" alt="MorphAgent Spoof Configurator and 9-Surface Parity Table" width="840" /></td>
  </tr>
  <tr>
    <th align="left">Live Surface Probes</th>
    <th align="left">4-Layer Spoof Architecture &amp; Diff</th>
  </tr>
  <tr>
    <td align="left"><img src="docs/screenshots/spoof-lab-probes.png" alt="MorphAgent Spoof Lab Live Surface Probes" width="420" /></td>
    <td align="left"><img src="docs/screenshots/spoof-lab-architecture.png" alt="MorphAgent Spoof Architecture and Raw Diff" width="420" /></td>
  </tr>
</table>

---

### Advanced Settings Dashboard (`advanced-settings.html`)

<table>
  <tr>
    <th align="left">Threat Analytics (Dark Mode)</th>
    <th align="left">Threat Analytics (Light Mode)</th>
  </tr>
  <tr>
    <td align="left"><img src="docs/screenshots/advanced-analytics-dark.png" alt="Threat Analytics Dashboard Dark Mode" width="420" /></td>
    <td align="left"><img src="docs/screenshots/advanced-analytics-light.png" alt="Threat Analytics Dashboard Light Mode" width="420" /></td>
  </tr>
  <tr>
    <th align="left">Stealth Health Audit</th>
    <th align="left">Secure DNS &amp; Hyper-Blocker Engine</th>
  </tr>
  <tr>
    <td align="left"><img src="docs/screenshots/advanced-health-audit.png" alt="Stealth Health Audit Matrix" width="420" /></td>
    <td align="left"><img src="docs/screenshots/advanced-dns-adblock.png" alt="Secure DNS and Hyper-Blocker Engine" width="420" /></td>
  </tr>
  <tr>
    <th align="left">Stealth &amp; Integrity Matrix</th>
    <th align="left">Proxy &amp; VPN Stealth Network</th>
  </tr>
  <tr>
    <td align="left"><img src="docs/screenshots/advanced-stealth-matrix.png" alt="Stealth and Integrity Matrix" width="420" /></td>
    <td align="left"><img src="docs/screenshots/advanced-proxy-network.png" alt="Proxy and VPN Stealth Network" width="420" /></td>
  </tr>
  <tr>
    <th align="left">Website-Specific Rules &amp; Multi-Site Chips</th>
    <th align="left">Custom Locations &amp; Timezone Harmonizer</th>
  </tr>
  <tr>
    <td align="left"><img src="docs/screenshots/advanced-website-rules.png" alt="Website-Specific Rules with Multi-Site Selection Chips" width="420" /></td>
    <td align="left"><img src="docs/screenshots/advanced-locations.png" alt="Custom Locations and Timezone Auto-Harmonizer" width="420" /></td>
  </tr>
  <tr>
    <th colspan="2" align="left">Privacy Tools (URL Tester, Exceptions, Presets &amp; Troubleshooting)</th>
  </tr>
  <tr>
    <td colspan="2" align="left"><img src="docs/screenshots/advanced-privacy-tools.png" alt="Privacy Tools Console" width="640" /></td>
  </tr>
</table>

---

## Overview

MorphAgent is a Manifest V3 browser identity, anti-fingerprinting, and network filtering extension engineered for **Chromium** (Chrome, Edge, Brave, Opera, Vivaldi) and **Firefox**. It combines zero-latency HTTP header modification (`declarativeNetRequest`), **113 curated device profiles** (`53` Mobile, `15` Tablet, `33` Desktop, `12` Gaming), synchronized `MAIN`-world and Web Worker spoofing, a configurable **27,171-rule** DNR + custom firewall blocker, and live tab diagnostics in **Spoof & Stealth Lab**.

---

## Site controls and filter updates

- In **Content blocking**, choose a site profile or pause filtering for ten minutes. Strict blocks external scripts and frames. Maximum blocks third-party resources and can interfere with sign-in or payments. Banking uses the browser's native identity. Choosing a preset replaces the site's resource switches. Reload the tab to apply changes to requests that already ran.
- Use **Advanced Settings → Content blocking → Manage lists** to add trusted HTTPS sources, including regional lists. The browser contacts each provider without cookies. Downloads are limited to 8 MB. MorphAgent accepts a subset of network filters and cosmetic selectors and discards remote scriptlets and style injections. Each source can supply up to 12,000 network rules and 2,500 hiding selectors. Enabled lists share 14,000 network rules. Check **Filter health** for skipped rules and the last rebuild time.
- **Updates** offers manual, six-hourly, daily or weekly list refreshes. Manual is the default. Failed refreshes keep the previous rules. The GitHub version check runs separately. Bundled rules and device profiles ship with the extension.
- Use **Inspect site** for recent requests, permissions, a clean link and rule simulation where the browser supports it. Request counts can be incomplete. Cookie tools request optional browser cookie access and only manage unpartitioned, host-only cookies in the selected store. Cleanup after the last matching tab closes is session-only and cannot guarantee removal on browser exit.
- **Reject optional cookies** is off by default. It recognizes a limited set of English rejection buttons on OneTrust, Cookiebot and Didomi banners. Activity history can be limited to 1, 7 or 30 days, capped at 500 events, or turned off.
- Press **Ctrl+K** or **⌘K** in settings to search. **Backup** can create a password-protected settings file and preview a restore. Keep the password safe. Subscription downloads and browser cookies are excluded. Refresh imported lists to populate their rules. A separate diagnostics export includes rule counts and browser capabilities.

## What's New in Version 5.0.5

1. **Manage &amp; Multi-Site Website Rules**:
   - Clicking **Manage** on any site from the popup opens **Website-Specific Rules** with the active hostname pre-filled (`?site=<host>#section-rules`), active User-Agent pre-populated, JS/Media/Timing shields enabled by default, and clickable multi-site chips (`example.com`, `*.example.com`, open HTTP/HTTPS tabs, and `*`) to apply or update rules across multiple targets at once.
2. **Popup and settings navigation**
   - Scroll through the popup or use **Jump to** to reach a section. Apply a profile to this tab or all tabs directly below the profile selector.
   - Open **Advanced Settings → Updates** to check now or choose every six hours, daily (default), weekly, or manual only. Checks read the latest GitHub release tag and the version in `package.json` on `main`. GitHub receives these requests without cookies or browsing history. Check results and frequency stay on this device.
   - Bump the package version when pushing an update. A higher version on `main` appears as a source change. Publishing a higher stable release (for example `v5.1.0`) shows an update link in the popup. Installation is manual.
3. **Spoof &amp; Stealth Lab &amp; Scope Parity**:
   - Dedicated 3-tab Lab (**Spoof Configurator**, **Live Surface Probes**, **Spoof Architecture**) with **Auto-Fix All**, scope-aware evaluation (**Global Default**, **Site Rule**, **Tab Persona**, **Bypassed Host**), and 9-surface parity verification across HTTP headers, `MAIN`-world DOM, and `Worker` / `SharedWorker` (`classic`, `blob:`, `data:`).
4. **Hyper-Blocker &amp; Per-Item Firewall**:
   - Per-tab live request logger, exact-domain and exact-URL Allow/Block overrides, per-site resource matrix (`3P Scripts`, `3P Frames`, `All 3P`, `Remote Fonts`, `Media`, `Cosmetics`, `Scriptlets`), custom uBO/AdGuard filter syntax compiler, remote subscriptions, CNAME/Malware/Anti-Paywall/Beacon groups, streaming JSON ad-payload pruning, interactive element picker, and 1-click zapper.
5. **Hardware Auth &amp; SafetyNet Guards**:
   - WebAuthn (`PublicKeyCredential`) `harmonized` / `conceal` / `native` modes, SafetyNet / Environment Integrity defenses (`navigator.webdriver = false`, `cdc_*` marker scrubbing, `Function.prototype.toString` cloaking), WebGPU adapter/limit alignment, deterministic storage quota buckets, and CSS `prefers-color-scheme` preservation (`Auto` / `Dark` / `Light`).

---

## Core Architecture &amp; Capabilities

### 1. 4-Layer Identity Spoofing Engine
1. **HTTP Headers (MV3 `declarativeNetRequest`)**: Rewrites `User-Agent`, `Sec-CH-UA*`, and `Accept-Language` before requests leave the browser, omitting fabricated Chromium client hints on Safari/Firefox identities and suppressing high-entropy headers while spoofing.
2. **Page `MAIN`-World Guards (`extension/js/inject.js`)**: Cloaks `navigator`, `navigator.userAgentData.getHighEntropyValues()`, `screen`, `outerWidth`/`outerHeight`, `matchMedia('(pointer: ...)')`, `WebGL` 1/2 (`UNMASKED_VENDOR_WEBGL`, `UNMASKED_RENDERER_WEBGL`), `WebGPU`, `StorageManager.estimate()`, `Canvas 2D`/`OffscreenCanvas`, `AudioContext`, `ClientRects`, font metrics, `getBattery()` (`76%–85%` deterministic discharging), `DRM` (`requestMediaKeySystemAccess`), clipboard read guard, `performance.now()` timing shield, and `Intl.DateTimeFormat` / `Date` timezone alignment.
3. **Classic, `blob:` &amp; `data:` Web Workers**: Wraps `Worker` and `SharedWorker` scripts with a synchronized prelude so worker `userAgent`, `platform`, `hardwareConcurrency`, `deviceMemory`, `userAgentData`, `WebGL`, and timezone match the page.
4. **Hardware Auth, Peripherals &amp; Integrity**: Masks `navigator.webdriver`, strips ChromeDriver `cdc_*` variables, isolates `USB`/`HID`/`Serial`/`Bluetooth`/`XR`/`Gamepad` probing, and controls WebAuthn platform-authenticator availability.

### 2. Multi-Scope Identity Management
- **Global Default**: Applied across all regular websites when `All Tabs` is active.
- **Website Rules &amp; Site Groups (`chrome.storage.sync`)**: Per-domain or wildcard (`*.example.com`, `*`) rules override global hardware, touch, script blocking, and geo settings; **Site Groups** share one identity across related domains.
- **Tab Personas**: Isolate a single browser tab with its own independent User-Agent and hardware persona (`Isolate This Tab (Persona)`).
- **Access Control (Blacklist / Whitelist)**: Bypass spoofing on sensitive domains (such as banking portals) or restrict spoofing exclusively to whitelisted origins.

### 3. Hyper-Blocker, Custom Filters &amp; Secure DNS
- **27,171 Static MV3 DNR Rules**: Backed by bundled EasyList (`18,000` ads), EasyPrivacy (`9,000` trackers), and NoCoin (`171` miners), plus granular category toggles (`Ads`, `Trackers`, `Cryptominers`, `CNAME Trackers`, `Malware/Phishing`, `Anti-Paywall`, `Beacon Shield`, `Social Widgets`, `Cookie/Newsletter Notices`).
- **Per-Item Firewall &amp; Site Matrix**: Block or allow individual third-party domains directly from the popup request log or lock down resource classes per hostname (`*`, script, sub_frame, font, media, cosmetic, scriptlets).
- **Filter Compiler &amp; Subscriptions (`extension/js/network-rules.mjs`)**: Compiles uBO/AdGuard rules, `/etc/hosts` lists, `$removeparam`, bounce-tracking query strippers, exception rules, CSS/style cosmetics, and CSP-safe scriptlets into bounded DNR &amp; cosmetic rules.
- **DoH Provider Reference**: Stores saved DNS-over-HTTPS provider references (`AdGuard DNS`, `Cloudflare 1.1.1.1`, `Quad9`, `NextDNS`, `CleanBrowsing`, `Direct OS`, `Custom`). Configure Secure DNS in your browser settings if you want the OS/browser resolver itself changed.

### 4. Proxyium Web Tunnel, Native Proxy &amp; Geo-Timezone Sync
- **Proxyium Web Proxy**: One-click tunneling through Poland/France, United States, or Singapore exit nodes directly from the popup, Advanced Settings, or right-click context menu.
- **Native Browser Proxy (`chrome.proxy`)**: Configure `Direct`, `Manual` (Tor `SOCKS5 127.0.0.1:9050`, local SOCKS5/SOCKS4/HTTP presets), or `PAC` script modes, including split include-domain routing and bypass lists paired with WebRTC IP leak protection.
- **GPS Geolocation &amp; Timezone Auto-Harmonizer**: Saved **Custom Locations** (`Tokyo`, `Zurich`, `New York`, or user coordinates) work across both the popup and Advanced Settings, automatically aligning IANA timezone offsets, DST transitions, `navigator.languages`, and `Accept-Language`.

---

## Keyboard Shortcuts &amp; Context Menus

### Keyboard Shortcuts (`extension/manifest.json`)
| Shortcut | Action |
| :--- | :--- |
| `Alt+Shift+M` | Apply the active MorphAgent profile as a rule for the current site |
| `Alt+Shift+P` | Pause or resume the Ad &amp; Tracker Shield on the current site |
| `Alt+Shift+L` | Open **Spoof &amp; Stealth Lab** (`spoof_test.html`) |

### Right-Click Context Menu (`MorphAgent`)
- **Identity &amp; Lab**: `Rotate Identity Now`, `Reset to Default User Agent`, `Quick Switch User Agent` (10 presets), `Quick Switch Location` (custom saved locations), `Open Spoof &amp; Stealth Lab`
- **Shield &amp; Page Controls**: `Toggle Ad &amp; Tracker Shield for this Site`, `Hide Element on Page (Ad Picker)`, `Zap Element on Page (One-Click Hide)`, `Toggle JavaScript for this Site`, `Toggle Location Spoofing for this Site`, `Toggle Spoofing for this Site (Exception List)`, `Toggle WebRTC Leak Shield`
- **Proxyium Web Tunnel**: Route the active page or clicked link through `Poland/France`, `United States`, or `Singapore` exit nodes

---

## Installation

### Chromium Browsers (Chrome, Edge, Brave, Opera, Vivaldi)

1. Clone this repository:
   ```bash
   git clone https://github.com/karthik558/MorphAgent.git
   cd MorphAgent
   ```
2. Generate the Chrome Manifest V3 configuration (or build the release archive):
   ```bash
   npm run build:chrome
   ```
3. Open your browser extensions page (`chrome://extensions/`, `edge://extensions/`, or `brave://extensions/`).
4. Enable **Developer mode** and click **Load unpacked**, then select the `MorphAgent/extension` directory.

### Mozilla Firefox

**Option 1: Firefox Add-ons Store**
Install from [addons.mozilla.org/en-US/firefox/addon/morphagent/](https://addons.mozilla.org/en-US/firefox/addon/morphagent/).

**Option 2: Temporary Add-on / Local Build**
1. Package for Firefox:
   ```bash
   npm run build:firefox
   ```
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on...** and select `extension/morph-agent-firefox.zip` (or run `npm run manifest:firefox` first to load `manifest.json` directly, then `npm run manifest:chrome` to restore Chrome's manifest).

---

## Build, Validation &amp; Testing

MorphAgent uses Manifest V3 on both Chrome (Chrome 111+ module service worker) and Firefox (Firefox 128+ module event page). Grant host permissions (`<all_urls>`) so DNR header/blocking rules and page protections operate cleanly.

### Build both packages

From the repository root run `npm run build:zips` with Node 22 and the system `zip` command. This rebuilds both manifests and writes `extension/morph-agent-chrome.zip` and `extension/morph-agent-firefox.zip`. The Firefox archive is a local test or submission package. Mozilla handles signing and distribution separately. The Chrome release workflow still publishes only the Chromium archive.

### Build Commands
```bash
npm run build:manifest    # Generate manifest.chrome.json, manifest.firefox.json, and Chrome manifest.json
npm run build:chrome      # Build manifests and create isolated morph-agent-chrome.zip
npm run build:firefox     # Build manifests and create isolated morph-agent-firefox.zip
npm run manifest:chrome   # Set manifest.json to Chrome target
npm run manifest:firefox  # Set manifest.json to Firefox target
```

### Automated Test Suites
```bash
# Unit, MV3 DNR, CSP compliance, rule compiler, schema, and UI parity checks
npm test

# Chromium E2E suites use temporary profiles and locally installed Chrome.
npm install --no-save --package-lock=false --ignore-scripts puppeteer@25.5.0
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node extension/tests/adblock-browser.cjs
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node extension/tests/features-browser.cjs
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node extension/tests/custom-locations-browser.cjs
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node extension/tests/device-profiles-browser.cjs
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node extension/tests/control-center-browser.cjs
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node extension/tests/project-feed-browser.cjs
# After the website build, use the same NEXT_PUBLIC_BASE_PATH if configured.
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node website/check.cjs
```

- **[extension/tests/](extension/tests)**: Verifies MV3 manifests (no blocking `webRequest` listeners, zero CSP-blocked inline scripts/handlers), DNR header &amp; filter compilation, validated import/export &amp; timed exception expiry, Chrome DNR `net::ERR_BLOCKED_BY_CLIENT` blocking, request logger/firewall/matrix controls, live `MAIN`-world + Worker parity, and custom location CRUD persistence.
- **Note on test boundaries**: The Chromium Puppeteer suites validate against isolated Chromium profiles and local HTTP fixtures; external Proxyium exit nodes, live third-party websites, and Firefox runtime execution are outside local E2E certification.

---

## Privacy Tools &amp; Operational Notes

Open **Advanced Settings → Privacy Tools** for built-in diagnostic workflows:
1. **URL Rule Tester**: Previews effective network User-Agent, JavaScript blocking, matching site rules, conflicts, and active filter flags.
2. **Protection Health**: Audits host permissions, DNR rule counts, proxy ownership, WebRTC policy, and the Ghost Mode alarm.
3. **Temporary Exceptions &amp; Guided Troubleshooting**: Pause `all`, `scripts`, `filters`, or `fingerprint` protections for 10 minutes, 1 hour, or session lifetime, or step through isolated troubleshooting trials.
4. **Named Presets &amp; Validated JSON Import/Export**: Save up to 30 local presets, preview diffs before importing JSON backups, and undo the last applied configuration with automatic rollback.

### Protection Correctness &amp; Known Limitations
- **DoH &amp; Network IP**: DNS provider preferences do not rewrite the browser's native Secure DNS setting; configure DoH inside browser settings or use a browser/system proxy for IP changes.
- **Early Script &amp; CSP Behavior**: Strict site CSP policies can restrict content scripts, while full JS blocking uses response CSP before parsing (requiring a page reload after toggling).
- **Strict Shield Trade-offs**: Enabling **Strict service blocking** or **Maximum blocking** blocks shared social/video embeds, consent managers, and affiliate redirects, which may break logins, playback, or checkout flows; use per-site pause or the **Access Control** blacklist where needed (recommended for banking/financial portals).
- **Zero-Fallback Geolocation**: If geo settings fail to load, `geolocation` fails closed with `POSITION_UNAVAILABLE` rather than leaking host GPS coordinates; canceling `watchPosition` clears queued mock callbacks.

---

## License &amp; Author

Licensed under the [MIT License](LICENSE).

Developed by **Karthik Lal** ([@karthik558](https://github.com/karthik558)) — *Made with ❤️ for developers and privacy testers.*
