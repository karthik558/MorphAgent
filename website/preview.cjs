// Mirror a static host that serves the exported error document with HTTP 404.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const root = path.join(__dirname, 'out');
const prefix = process.env.NEXT_PUBLIC_BASE_PATH || '';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};
function createPreview() {
  return http.createServer((req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (pathname.includes('\0')) throw Error();
    } catch {
      return res.writeHead(400).end();
    }
    const file = path.resolve(root, '.' + pathname.slice(prefix.length));
    const inside =
      pathname.startsWith(prefix + '/') && (file === root || file.startsWith(root + path.sep));
    const candidate =
      inside && fs.statSync(file, { throwIfNoEntry: false })?.isDirectory()
        ? path.join(file, 'index.html')
        : file;
    const found = inside && fs.statSync(candidate, { throwIfNoEntry: false })?.isFile();
    const source = found ? candidate : path.join(root, '404.html');
    res.statusCode = found ? 200 : 404;
    res.setHeader('content-type', types[path.extname(source)] || 'application/octet-stream');
    fs.createReadStream(source)
      .on('error', () => res.destroy())
      .pipe(res);
  });
}
module.exports = createPreview;
if (require.main === module)
  createPreview().listen(3817, '127.0.0.1', () =>
    console.log('Preview at http://127.0.0.1:3817' + prefix + '/'),
  );
