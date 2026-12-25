import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { base, repo } from './site';

export const metadata = { title: 'Page not found | MorphAgent' };

export default function NotFound() {
  return (
    <main className="wrap lost">
      <div className="lost-code" aria-hidden="true">
        4
        <span>
          <img src={base + '/brand.png'} width="92" height="92" alt="" />
        </span>
        4
      </div>
      <h1>Page not found</h1>
      <p>This link may be out of date. Head back to MorphAgent or let us know where you found it.</p>
      <div className="actions">
        <a className="btn" href={base + '/'}>
          <ArrowLeft /> Back to home
        </a>
        <a className="btn secondary" href={repo + '/issues/new'}>
          Report a broken link <ArrowUpRight />
        </a>
      </div>
    </main>
  );
}
