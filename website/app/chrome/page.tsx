import Guide, { guideMetadata } from '../Guide';

export const metadata = guideMetadata('chrome');

export default function Page() {
  return <Guide guide="chrome" />;
}
