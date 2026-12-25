/* Shows the website on this computer the way Vercel does: the files of public/, with the redirects and headers of vercel.json.
   Usage: node tools/serve.mjs        then open http://localhost:8130   (another port: node tools/serve.mjs 9000) */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const conf = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')), PUBLIC = path.join(ROOT, conf.outputDirectory);
const KIND = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.mp4': 'video/mp4' };

function answer(req, res) {
  const where = decodeURIComponent(new URL(req.url, 'http://x').pathname), go = conf.redirects.find(r => r.source === where);
  if (go) return res.writeHead(307, { Location: go.destination }).end();
  const file = path.join(PUBLIC, where.endsWith('/') ? where + 'index.html' : where), kind = KIND[path.extname(file)];
  if (!file.startsWith(PUBLIC) || !kind || !fs.existsSync(file)) return res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found: ' + where);
  const head = { 'Content-Type': kind, 'Cache-Control': 'no-cache' }, size = fs.statSync(file).size;
  if (kind.startsWith('text') && /\bbr\b/.test(req.headers['accept-encoding'] || '')) {
    const small = zlib.brotliCompressSync(fs.readFileSync(file), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } });
    return res.writeHead(200, { ...head, 'Content-Encoding': 'br', 'Content-Length': small.length }).end(small);
  }
  /* a film is sent in parts, so that a visitor can jump ahead in it */
  const part = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''), from = part ? +part[1] : 0, to = part && part[2] ? Math.min(+part[2], size - 1) : size - 1;
  if (from > to) return res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
  res.writeHead(part ? 206 : 200, { ...head, 'Accept-Ranges': 'bytes', 'Content-Length': to - from + 1, ...(part && { 'Content-Range': `bytes ${from}-${to}/${size}` }) });
  fs.createReadStream(file, { start: from, end: to }).on('error', () => res.destroy()).pipe(res);
}
export const serve = port => new Promise(ready => { const s = http.createServer(answer).listen(port, '127.0.0.1', () => ready(s)); });

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = +process.argv[2] || 8130; await serve(port); console.log('http://localhost:' + port);
}
