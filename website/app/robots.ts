import type { MetadataRoute } from 'next';
import { home } from './site';
export const dynamic = 'force-static';
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: home + 'sitemap.xml' };
}
