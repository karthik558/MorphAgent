import Guide, { guideMetadata } from '../Guide';

export const metadata = guideMetadata('firefox');

export default function Page() {
  return <Guide guide="firefox" />;
}
