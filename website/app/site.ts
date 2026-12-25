import type { Metadata } from 'next';

export const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const home = process.env.SITE_URL
  ? new URL(base + '/', process.env.SITE_URL).href
  : 'https://karthik558.github.io/MorphAgent/';
export const mozilla = 'https://addons.mozilla.org/en-US/firefox/addon/morphagent/';
export const author = 'https://karthiklal.in';
export const repo = 'https://github.com/karthik558/MorphAgent';
export const releases = repo + '/releases/latest';
export const routes = ['chrome', 'firefox', 'filters', 'privacy'] as const;

export function pageMeta(title: string, description: string, path = ''): Metadata {
  const url = home + path;
  const image = home + 'share.png';
  return {
    title,
    description,
    alternates: { canonical: url },
    authors: [{ name: 'Karthik Lal', url: author }],
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      siteName: 'MorphAgent',
      images: [
        { url: image, width: 1200, height: 630, alt: 'MorphAgent browser privacy extension by Karthik' },
      ],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
