'use client';
import { useState } from 'react';
import { Fingerprint, MonitorSmartphone, ShieldCheck } from 'lucide-react';

const features = [
  {
    image: 'shield',
    icon: ShieldCheck,
    title: 'Block ads and trackers',
    body: 'Stop unwanted requests and hide ad spaces. Pause filtering for ten minutes or set stricter rules for a particular site.',
  },
  {
    image: 'device',
    icon: MonitorSmartphone,
    title: 'Switch device profiles',
    body: 'Choose a browser and operating system. Apply a profile to one tab or use it across all your tabs.',
  },
  {
    image: 'identity',
    icon: Fingerprint,
    title: 'Control your fingerprint',
    body: 'Choose which hardware and browser details websites can read, from touch support to graphics capabilities.',
  },
];

export default function Tour() {
  const [index, select] = useState(0);
  const active = features[index];
  return (
    <div className="tour">
      <div role="group" aria-label="Extension previews">
        {features.map(({ icon: Glyph, title, body }, i) => (
          <button
            key={title}
            onClick={() => select(i)}
            aria-pressed={index === i}
            aria-controls="preview"
          >
            <Glyph />
            <span>
              <strong>{title}</strong>
              {body}
            </span>
          </button>
        ))}
      </div>
      <div className="preview" id="preview" aria-live="polite">
        <img
          width="400"
          height="600"
          loading="lazy"
          src={(process.env.NEXT_PUBLIC_BASE_PATH || '') + '/' + active.image + '.png'}
          alt={'MorphAgent popup — ' + active.title}
        />
      </div>
    </div>
  );
}
