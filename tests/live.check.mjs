/* Is the live website exactly the one in this folder? It fetches every file from the live address and compares it with the file here, byte by byte.
   Usage:  node tests/live.check.mjs                                  looks at https://www.vakya.site
           node tests/live.check.mjs https://something.vercel.app     looks at another address
   It only reads. It needs nothing installed. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url)), PUBLIC = path.join(ROOT, 'public'), SITE = (process.argv[2] || 'https://www.vakya.site').replace(/\/+$/, '');
const ask = url => fetch(url, { redirect: 'manual', headers: { 'x-vercel-skip-toolbar': '1', 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(60000) });       // without the small toolbar that Vercel adds to a preview
const files = fs.readdirSync(PUBLIC, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => path.relative(PUBLIC, path.join(f.parentPath || f.path, f.name)).split(path.sep).join('/'));
const wrong = [];

const first = await ask(SITE + '/').catch(e => ({ status: 0, why: String(e.cause || e) }));
if (first.status !== 200) {
  const to = first.headers?.get('location') || '';
  console.log(first.status === 0 ? `${SITE} does not answer: ${first.why}` : /vercel\.com/.test(to) || first.status === 401 ? `${SITE} asks for a login, as previews on Vercel usually do. Look at it in your browser, and check https://www.vakya.site once it is live.`
    : `${SITE} answers with ${first.status}${to ? ', and sends visitors to ' + to + '. Check that address instead.' : '.'}`);
  process.exit(1);
}
const one = async file => {
  const here = fs.readFileSync(path.join(PUBLIC, file)), res = await ask(`${SITE}/${file === 'index.html' ? '' : file}`), there = Buffer.from(await res.arrayBuffer());
  if (res.status !== 200) wrong.push(`${file}: not there (${res.status})`); else if (!here.equals(there)) wrong.push(`${file}: different (${here.length} bytes here, ${there.length} there)`);
};
const queue = [...files]; await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) { const f = queue.shift(); await one(f).catch(e => wrong.push(`${f}: ${e.cause || e}`)); } }));
for (const { source, destination } of JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')).redirects) {
  const res = await ask(SITE + source), to = res.headers.get('location') || ''; if (res.status !== 307 || !to.endsWith(destination)) wrong.push(`the old address ${source} should lead to ${destination}, but it answers ${res.status} ${to}`);
}
wrong.sort().forEach(w => console.log('WRONG ' + w));
console.log(wrong.length ? `${SITE} is not the website in this folder: ${wrong.length} wrong.` : `The same. All ${files.length} files on ${SITE} are the ones in this folder, and the old addresses lead to the right pages.`);
process.exitCode = wrong.length ? 1 : 0;
