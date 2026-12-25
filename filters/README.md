# MorphAgent filter updates

Edit [morphagent.txt](morphagent.txt) to add or remove ad and tracker hosts. Keep the first line intact. Place custom entries before the generated block or after its end marker so the next refresh retains them. Enter one ASCII hostname per line, without a protocol, path, wildcard, port or filter syntax. A host includes all its subdomains. Use narrow domains to avoid breaking unrelated sites. Lines beginning with `!` are comments.

Run `npm test` from the repository root, review the changes and push to `main`. A public copy of the file must exist at [the raw feed URL](https://raw.githubusercontent.com/karthik558/MorphAgent/main/filters/morphagent.txt). GitHub may cache it for several minutes. Filter-only updates require no release, version bump or website deployment.

In the popup, go to **Content blocking → Filter updates → Get filters**. Subsequent checks use **Check filters** or **Refresh lists**. By default checks are manual. Choose six hours, daily or weekly for scheduled refresh of enabled lists. Use **Manage subscriptions** to pause or remove the feed.

The extension downloads data without credentials. The feed blocks matching subresource requests, not top-level site visits. It accepts 1–50,000 distinct domains within 8 MB. Invalid downloads preserve the previous list. The domain count describes the feed contents. Browser quotas, disabled filters and site exceptions can reduce active coverage.

## Refresh the upstream data

From the repository root, run the following commands with Node 22.

```sh
npm ci --prefix filters
npm run filters:update
npm test
npm run build:zips
```

The updater fetches EasyList, EasyPrivacy and NoCoin. It rebuilds the offline rules and generates up to 48,000 additional ad and tracker domains for the OTA file. It skips unsupported conditions, public suffixes and hostnames affected by recognized exceptions. Review changes before committing. Local changes inside the generated block are overwritten. Bundled rule changes require an extension release.

The EasyList and EasyPrivacy extracts are adapted from The EasyList authors (https://easylist.to/) under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). See the [data notices](../extension/rules/NOTICE.txt).
