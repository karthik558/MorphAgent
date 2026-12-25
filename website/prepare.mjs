import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';

copyFileSync('../extension/icons/icon.png', 'public/brand.png');
const licenses = [
  'next/license.md',
  'react/LICENSE',
  'react-dom/LICENSE',
  'lucide-react/LICENSE',
  '@fontsource-variable/inter/LICENSE',
  '@fortawesome/free-brands-svg-icons/LICENSE.txt',
  'typescript/LICENSE.txt',
];
const notices = licenses.map((file) => file + '\n\n' + readFileSync('node_modules/' + file, 'utf8'));
for (const file of ['NOTICE.txt', 'NoCoin-LICENSE.txt']) {
  notices.push(file + '\n\n' + readFileSync('../extension/rules/' + file, 'utf8'));
}
writeFileSync('public/licenses.txt', notices.join('\n\n--------------------\n\n'));
