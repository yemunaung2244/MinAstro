import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/sw.js', ['sw.js', 'text/javascript']],
  ['/push-sw.js', ['push-sw.js', 'text/javascript']],
  ['/janma.js', ['janma.js', 'text/javascript']],
  ['/astronomy-engine.js', ['astronomy-engine.js', 'text/javascript']],
  ['/myanmar-calendar.js', ['myanmar-calendar.js', 'text/javascript']],
  ['/akha.js', ['akha.js', 'text/javascript']],
  ['/panchang.js', ['panchang.js', 'text/javascript']],
  ['/janma-position.js', ['janma-position.js', 'text/javascript']],
  ['/saved-chart-input.js', ['saved-chart-input.js', 'text/javascript']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/nadika.js', ['nadika.js', 'text/javascript']],
  ['/tripataki.js', ['tripataki.js', 'text/javascript']],
  ['/wish-direction.js', ['wish-direction.js', 'text/javascript']],
  ['/latta.js', ['latta.js', 'text/javascript']],
  ['/dasha-yoga.js', ['dasha-yoga.js', 'text/javascript']],
  ['/jamitra.js', ['jamitra.js', 'text/javascript']],
  ['/meinmamyat.js', ['meinmamyat.js', 'text/javascript']],
  ['/star-information.js', ['star-information.js', 'text/javascript']],
  ['/star-book-extra.js', ['star-book-extra.js', 'text/javascript']],
  ['/star-information.css', ['star-information.css', 'text/css']],
  ['/manifest.webmanifest', ['manifest.webmanifest', 'application/manifest+json']],
  ['/yatra-food.js', ['yatra-food.js', 'text/javascript; charset=utf-8']],
  ['/yatra6.js', ['yatra6.js', 'text/javascript; charset=utf-8']],
  ['/assets/suriya-person.jpg', ['assets/suriya-person.jpg', 'image/jpeg']],
  ['/assets/nakshatra.svg', ['assets/nakshatra.svg', 'image/svg+xml']],
  ['/assets/nakshatra-180.png', ['assets/nakshatra-180.png', 'image/png']],
  ['/assets/nakshatra-192.png', ['assets/nakshatra-192.png', 'image/png']],
  ['/assets/nakshatra-512.png', ['assets/nakshatra-512.png', 'image/png']],
  ['/assets/nakshatra-maskable-192.png', ['assets/nakshatra-maskable-192.png', 'image/png']],  ['/assets/nakshatra-maskable-512.png', ['assets/nakshatra-maskable-512.png', 'image/png']],
]);

const kalanalaTypes = new Map([
  ['.html', 'text/html'],
  ['.css', 'text/css'],
  ['.mjs', 'text/javascript'],
  ['.js', 'text/javascript'],
  ['.json', 'application/json'],
  ['.jpg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
]);

const subAppNames = [
  'all-chakras', 'akadamachakra', 'nakshatra-angaphala', 'satta-kalanala', 'sayar-min-naing',
  'kalanala', 'rahu-kalanala', 'ketula', 'brahma', 'rudra',
  'hidden-chakra', 'kama', 'rikta', 'kumbha', 'chandra',
  'chandra-story', 'janma-nakshatra', 'age-nakshatra', 'vedha-nakshatra', 'suriya-nakshatra', 'tithi-set', 'ravana-samhita', 'tara-9',
];

function resolveSubApp(path) {
  for (const prefix of subAppNames) {
    if (path === `/${prefix}` || path === `/${prefix}/`) {
      return [`${prefix}/index.html`, 'text/html'];
    }
    const match = new RegExp(`^/${prefix}/((?:vendor/)?[a-z0-9._-]+(\\.html|\\.css|\\.mjs|\\.js|\\.json|\\.jpg|\\.png|\\.svg))$`).exec(path);
    if (match) {
      const type = kalanalaTypes.get(match[2]);
      if (type) return [`${prefix}/${match[1]}`, type];
    }
  }
  return null;
}

createServer(async (request, response) => {
  const path = request.url.split('?')[0];
  const book = /^\/assets\/books\/nakshatra-[1-9]\.pdf$/.test(path);
  const cover = /^\/assets\/books\/cover-[1-9]\.jpg$/.test(path);
  const asset = book ? [path.slice(1), 'application/pdf']
    : cover ? [path.slice(1), 'image/jpeg']
    : resolveSubApp(path) ?? assets.get(path);
  if (!asset) {
    response.writeHead(404).end('Not found');
    return;
  }

  try {
    const content = await readFile(new URL(`./dist/${asset[0]}`, import.meta.url));
    response.writeHead(200, { 'Content-Type': `${asset[1]}; charset=utf-8` });
    response.end(content);
  } catch (error) {
    console.error(error);
    response.writeHead(500).end('Unable to read page');
  }
}).listen(4173, '127.0.0.1', () => {
  console.log('နာဒီကာ • http://127.0.0.1:4173');
});
