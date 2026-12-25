/* Packs the whole website into one HTML file, films and photos inside, to send to somebody or to keep.
   The site itself does not need this: visitors get the files in public/.
   Usage: node tools/one-file.mjs        (writes Books-by-Vakya-website.html, about 17 MB, next to the README) */
import fs from 'node:fs';

const PUBLIC = new URL('../public/', import.meta.url), OUT = new URL('../Books-by-Vakya-website.html', import.meta.url);
const KIND = { mp4: 'video/mp4', webp: 'image/webp' };
const text = f => fs.readFileSync(new URL(f, PUBLIC), 'utf8');
const inside = f => `data:${KIND[f.split('.').pop()]};base64,` + fs.readFileSync(new URL(f, PUBLIC)).toString('base64');

const page = text('index.html')
  .replace(/ data-src-1080="[^"]*"/g, '')                              // one size of each wide film is enough here
  .replace(/<link rel="preload"[^>]*href="css\/[^>]*>\n/g, '')
  .replace(/<link rel="stylesheet" href="(css\/[\w-]+\.css)">/g, (_, f) => `<style>\n${text(f)}</style>`)
  .replace(/<script src="(js\/[\w-]+\.js)"><\/script>/g, (_, f) => `<script>\n${text(f)}</script>`)
  .replace(/assets\/[\w./-]+\.(?:mp4|webp)/g, f => inside(f));

const left = page.match(/(?:src|href|poster)="(?:css|js|assets)\/[^"]*"/g);
if (left) throw new Error('Still outside the file: ' + left.join(', '));
fs.writeFileSync(OUT, page);
console.log(`Books-by-Vakya-website.html, ${(Buffer.byteLength(page) / 1048576).toFixed(1)} MB`);
