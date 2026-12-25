import type { MetadataRoute } from 'next';
import { home, routes } from './site';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: home }, ...[...routes, 'credits'].map((route) => ({ url: home + route + '/' }))];
}
