/* Opens the website in a real browser and looks at what a visitor gets: every page in both themes, on a laptop and on a phone,
   the three films, the old addresses, and the form. The form's request is caught on this computer, so nothing is ever sent.
   Once:   npm install --no-save puppeteer-core          (Chrome must be on this computer)
   Usage:  node tests/browser.check.mjs                              the files of this folder
           node tests/browser.check.mjs https://www.vakya.site       the site that is live
   To check less, add one or more of: pages, old, films, form, laptop, phone. */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { serve } from '../tools/serve.mjs';

const args = process.argv.slice(2), live = args.find(a => a.startsWith('http')), among = (all, one) => !args.some(a => all.includes(a)) || args.includes(one);
const part = one => among(['pages', 'old', 'films', 'form'], one), on = one => among(['laptop', 'phone'], one);
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => fs.existsSync(f));
const stop = why => { console.log(why); process.exit(1); };
const puppeteer = await import('puppeteer-core').catch(() => createRequire(import.meta.url)('puppeteer-core')).catch(() => stop('One thing is missing. Run this once, then try again:  npm install --no-save puppeteer-core'));
if (!CHROME) stop('Chrome was not found. Put the full path of its program into the environment variable CHROME and try again.');
const server = live ? null : await serve(0), SITE = live ? live.replace(/\/+$/, '') : 'http://127.0.0.1:' + server.address().port;
const browser = await (puppeteer.default || puppeteer).launch({ executablePath: CHROME, headless: /headless-shell/.test(CHROME) ? 'shell' : true, args: ['--no-first-run', '--mute-audio'] });
const wait = ms => new Promise(r => setTimeout(r, ms)), PAGES = ['home', 'how-it-works', 'proof-and-security', 'pricing', 'team', 'request-a-demo'], LAPTOP = [1366, 700], PHONE = [390, 844];
let wrong = 0; const say = (what, right, seen) => { if (!right) wrong++; console.log((right ? 'ok    ' : 'WRONG ') + what + (right ? '' : '   ' + JSON.stringify(seen))); };

/* a fresh visitor. trouble: what went wrong while they looked. asked: every file that was asked for */
async function visit(path, [width, height], { theme = 'dark', formspree = { ok: true } } = {}) {
  const room = await browser.createBrowserContext(), p = await room.newPage(); Object.assign(p, { trouble: [], asked: [], sent: [], leave: () => room.close() });
  p.on('pageerror', e => p.trouble.push(String(e))); p.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && p.trouble.push(m.text()));
  p.on('response', r => r.status() >= 400 && p.trouble.push(r.status() + ' ' + r.url()));
  await p.setRequestInterception(true);
  p.on('request', async r => {
    p.asked.push(r.url()); if (!r.url().includes('formspree')) return r.continue();
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }; if (r.method() === 'OPTIONS') return r.respond({ status: 200, headers });
    p.sent.push({ to: r.url(), text: r.postData() || await r.fetchPostData() || '' }); r.respond({ status: 200, headers, contentType: 'application/json', body: JSON.stringify(formspree) });
  });
  await p.setViewport({ width, height, isMobile: width < 600, hasTouch: width < 600 }); await p.evaluateOnNewDocument(t => { try { localStorage.setItem('vakya-theme', t); } catch {} }, theme);
  await p.goto(SITE + path, { waitUntil: 'load' }); await p.waitForFunction('window.MX && MX.ready', { timeout: 30000 }); await wait(600); return p;
}
const open = async (p, name) => { await p.evaluate(n => { location.hash = n; }, name); await p.waitForFunction(n => document.documentElement.dataset.page === n, {}, name); await wait(900); };

if (part('pages')) for (const [size, name] of [[LAPTOP, 'laptop'], [PHONE, 'phone']].filter(s => on(s[1]))) for (const theme of ['dark', 'light']) {
  const p = await visit('/?noopen', size, { theme }), seen = [];
  for (const page of PAGES) {
    await open(p, page);
    seen.push(await p.evaluate(async page => {
      const shown = [...document.querySelectorAll('main > section, body > section')].filter(s => s.getClientRects().length), title = shown[0].querySelector('h1, h2, .story'), top = title ? title.getBoundingClientRect().top : 0;
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * .8) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 40)); }        // walk down, so that late pictures load
      const pictures = [...document.images].filter(i => i.getClientRects().length); await Promise.all(pictures.map(i => i.decode().catch(() => {}))); scrollTo({ top: 0, behavior: 'instant' });
      return { page, own: shown.every(s => s.dataset.pg.split(' ').includes(page)), title: top < innerHeight, fits: document.documentElement.scrollWidth <= innerWidth, missing: pictures.filter(i => !i.naturalWidth).map(i => i.alt), pictures: pictures.length };
    }, page));
  }
  say(`${name}, ${theme}: all six pages open, fit the screen and show their pictures`, seen.every(s => s.own && s.title && s.fits && !s.missing.length) && seen.find(s => s.page === 'team').pictures === 8, seen);
  say(`${name}, ${theme}: the theme is right`, await p.evaluate(t => (document.documentElement.dataset.theme || 'dark') === t, theme)); say(`${name}, ${theme}: nothing went wrong`, !p.trouble.length, p.trouble); await p.leave();
}

if (part('old')) for (const [old, page] of [['/product', 'how-it-works'], ['/pricing', 'pricing'], ['/team', 'team'], ['/contact', 'request-a-demo']]) {
  const p = await visit(old, LAPTOP), at = await p.evaluate(() => document.documentElement.dataset.page); say(`the old address ${old} opens ${page}`, at === page, [at, p.url()]); await p.leave();
}

if (part('films')) for (const [size, name, end] of [[LAPTOP, 'laptop', '-16x9.mp4'], [PHONE, 'phone', '-9x16-720.mp4']].filter(s => on(s[1]))) {
  const p = await visit('/?noopen', size); say(`${name}: no film is loaded before a visitor comes near one`, !p.asked.some(u => u.endsWith('.mp4')), p.asked.filter(u => u.endsWith('.mp4')));
  for (const [film, page] of [['story', 'home'], ['chat', 'how-it-works'], ['bill', 'how-it-works']]) {
    if (await p.evaluate(() => document.documentElement.dataset.page) !== page) await open(p, page);
    await p.evaluate(f => document.querySelector(`[data-film=${f}] video`).scrollIntoView({ block: 'center', behavior: 'instant' }), film); await wait(900);
    await p.evaluate(f => document.querySelector(`[data-film=${f}] .film-go`).click(), film);
    const plays = await p.waitForFunction(f => document.querySelector(`[data-film=${f}] video`).currentTime > .4, { timeout: 12000 }, film).then(() => true, () => false);
    const v = await p.evaluate(f => { const v = document.querySelector(`[data-film=${f}] video`); return { from: v.currentSrc.split('/').pop(), at: v.currentTime, wide: v.videoWidth, error: v.error && v.error.message }; }, film);
    say(`${name}: the ${film} film plays, from ${v.from}`, plays && v.from === film + end && v.wide > 0, v);
    if (film === 'story') { const to = await p.evaluate(() => { const b = document.querySelectorAll('[data-film=story] .fm-t')[7]; b.click(); return +b.dataset.t; });
      say(`${name}: a press on a moment jumps there`, await p.waitForFunction(t => { const v = document.querySelector('[data-film=story] video'); return v.currentTime > t && v.currentTime < t + 6 && !v.seeking; }, { timeout: 12000 }, to).then(() => true, () => false), to); }
    await p.evaluate(f => document.querySelector(`[data-film=${f}] video`).pause(), film);
  }
  say(`${name}: nothing went wrong`, !p.trouble.length, p.trouble); await p.leave();
}

if (part('form')) for (const [formspree, name] of [[{ ok: true }, 'taken'], [{ error: 'Form not found' }, 'refused']]) {
  const p = await visit('/?noopen#request-a-demo', LAPTOP, { formspree }), answers = { name: 'Asha Rao', firm: 'Rao and Associates', city: 'Mumbai', email: 'asha@example.com', phone: '98200 00000', message: 'A test on this computer.' };
  for (const [k, v] of Object.entries(answers)) await p.type('#ask-' + k, v); await p.evaluate(() => document.querySelector('#ask-form [value="50 to 100"]').click()); await p.evaluate(() => document.querySelector('#ask-form [type=submit]').click()); await wait(1200);
  const s = await p.evaluate(() => ({ thanks: !document.querySelector('.ask-done').hidden, failed: !document.querySelector('.ask-fail').hidden })), one = p.sent[0] || { to: '', text: '' };
  if (name === 'taken') say('the form sends one request, with every answer, to Formspree', p.sent.length === 1 && one.to === 'https://formspree.io/f/mdawdvbg' && [...Object.values(answers), '50 to 100', 'Demo request: Rao and Associates, Mumbai'].every(t => one.text.includes(t)), p.sent);
  say(`a request that is ${name} ${name === 'taken' ? 'gets a thank you' : 'is told so, and nobody is thanked'}`, s.thanks === (name === 'taken') && s.failed === (name === 'refused'), s); await p.leave();
}

await browser.close(); if (server) server.close(); console.log(wrong ? wrong + ' wrong' : 'All right.'); process.exit(wrong ? 1 : 0);
