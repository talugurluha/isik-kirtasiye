/* Siteyi yorum sistemiyle birlikte bu bilgisayarda denemek için: npm run yerel */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join, normalize, extname} from 'node:path';
import {BlobsServer} from '@netlify/blobs/server';

const kok = import.meta.dirname, PORT = +process.env.PORT || 4173;
const blobs = new BlobsServer({directory: join(kok, '.yerel-veri'), token: 'yerel'});
const {port} = await blobs.start();
const url = `http://localhost:${port}`;
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({edgeURL: url, uncachedEdgeURL: url, siteID: 'yerel', token: 'yerel'})).toString('base64');

const fn = await Promise.all(['yorumlar', 'yorum-gonder', 'yorum-yonet'].map(f => import(`./netlify/functions/${f}.mjs`)));
const tur = {'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp4': 'video/mp4'};
createServer(async (q, s) => {
  try {
    const u = new URL(q.url, `http://localhost:${PORT}`);
    const f = fn.find(m => m.config.path === u.pathname && [].concat(m.config.method).includes(q.method));
    if (f) {
      const parca = []; for await (const c of q) parca.push(c);
      const r = await f.default(new Request(u, {method: q.method, headers: q.headers, body: q.method === 'GET' ? undefined : Buffer.concat(parca)}));
      s.writeHead(r.status, Object.fromEntries(r.headers)); return s.end(await r.text());
    }
    const yol = normalize(decodeURIComponent(u.pathname)).replace(/^[\\/]+/, '') || 'index.html';
    if (yol.startsWith('..')) throw 0;
    const veri = await readFile(join(kok, 'site', yol));
    s.writeHead(200, {'content-type': tur[extname(yol)] || 'application/octet-stream', 'cache-control': 'no-store'}); s.end(veri);
  } catch (e) { if (e && e.code !== 'ENOENT') console.error(e); s.writeHead(404); s.end('Bulunamadı'); }
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
