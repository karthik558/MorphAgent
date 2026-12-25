import assert from 'node:assert/strict';

// Run against next dev as well as the static host. Their routing behavior differs.
const origin = process.argv[2] || 'http://localhost:3000';
const base = new URL((process.env.NEXT_PUBLIC_BASE_PATH || '') + '/', origin);
for (const slug of ['chrome/', 'firefox/', 'filters/', 'privacy/', 'credits/']) {
  const response = await fetch(new URL(slug, base));
  assert.equal(response.status, 200, slug);
  assert.match(await response.text(), /<h1>/, slug);
}

for (const slug of ['random-morph-check', 'missing-page/', 'gone/nested/']) {
  const response = await fetch(new URL(slug, base));
  assert.equal(response.status, 404, slug);
  const html = await response.text();
  assert.match(html, /<h1>Page not found<\/h1>/, slug);
  assert.match(html, /name="robots" content="noindex"/, slug);
  assert.doesNotMatch(html, /missing param|generateStaticParams\(\)/, slug);
}
console.log('Guide and credits routes passed, and all missing paths returned the custom 404 at', base.href);
