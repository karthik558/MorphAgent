import type { Metadata } from 'next';
import '@fontsource-variable/inter/index.css';
import './style.css';

import { ArrowUpRight } from 'lucide-react';
import { base, repo, author } from './site';
export const metadata: Metadata = { icons: { icon: base + '/brand.png' } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer className="wrap bar">
          <a className="logo" href={base + '/'}>
            <img src={base + '/brand.png'} alt="" width="38" height="38" />
            MorphAgent
          </a>
          <a href={author}>
            Made with <span aria-label="love">♥</span> by Karthik
          </a>
          <a href={base + '/privacy/'}>Privacy</a>
          <a href={base + '/credits/'}>Credits</a>
          <a href={repo + '/issues'}>
            Report an issue <ArrowUpRight />
          </a>
          <a href={repo + '/blob/main/LICENSE'}>
            MIT License <ArrowUpRight />
          </a>
        </footer>
      </body>
    </html>
  );
}
