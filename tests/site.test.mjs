/* Quick checks of the website. They read the files in public/ and need nothing but Node (20 or newer).
   Usage, in the main folder: node --test */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const PUBLIC = new URL('../public/', import.meta.url), read = f => fs.readFileSync(new URL(f, PUBLIC), 'utf8');
const inside = dir => fs.readdirSync(new URL(dir + '/', PUBLIC), { recursive: true }).map(f => dir + '/' + String(f).replaceAll('\\', '/')).filter(f => /\.\w+$/.test(f));
const noNotes = t => t.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, '').replace(/base64,[A-Za-z0-9+/=]+/g, '');
const found = (text, rule) => [...text.matchAll(new RegExp(rule.source, 'gi'))].map(m => text.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' '));     // says where, not only that
const page = read('index.html'), code = [...inside('css'), ...inside('js')], everything = noNotes([page, ...code.map(read)].join('\n'));
const words = noNotes(page.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ''));            // what a visitor can read
const captions = [...page.matchAll(/data:text\/vtt;base64,([A-Za-z0-9+/=]+)/g)].map(m => Buffer.from(m[1], 'base64').toString('utf8'));
const run = file => { const box = {}; box.window = box; vm.createContext(box); vm.runInContext(read(file), box); return box; };
const same = x => JSON.parse(JSON.stringify(x));
const PAGES = ['home', 'how-it-works', 'proof-and-security', 'pricing', 'team', 'request-a-demo'];

/* ---- files and links */
test('every file the site asks for is there, and no file is left over', () => {
  const asked = new Set(everything.match(/\b(?:css|js|assets)\/[\w./-]+\.(?:css|js|webp|mp4)\b/g)), there = [...code, ...inside('assets')];
  assert.deepEqual([...asked].filter(f => !there.includes(f)), [], 'asked for, but missing');
  assert.deepEqual(there.filter(f => !asked.has(f)), [], 'there, but never used');
});
test('every link inside the site has somewhere to go', () => {
  for (const [, id] of page.matchAll(/<a [^>]*href="#([\w-]+)"/g)) assert.ok(PAGES.includes(id) || id === 'top' || page.includes(` id="${id}"`), '#' + id);
});
test('the old addresses of vakya.site open the right page', () => {
  const { redirects, outputDirectory } = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.equal(outputDirectory, 'public'); assert.deepEqual(redirects.map(r => r.source), ['/product', '/pricing', '/team', '/contact']);
  for (const r of redirects) assert.ok(PAGES.includes(r.destination.replace('/#', '')), r.destination);
});

/* ---- words */
test('no long dashes in the words', () => { for (const t of [words, ...captions]) assert.deepEqual(found(t, /[\u2013\u2014]/), []); });
test('no other software or chat app is named', () => {
  for (const t of [everything, ...captions]) assert.deepEqual(found(t, /tally|whats\s?app|\bexcel\b|\bzoho\b|quickbooks|\bAWS\b/), []);
  for (const t of [words, ...captions]) assert.deepEqual(found(t, /\bbusy\b|\bmarg\b/), []);      // two that are also plain words, so only where a visitor reads them
});
test('we never say DPDP compliant, only that a lawyer must check it first', () => {
  assert.deepEqual(found(everything.replace('Are you DPDP compliant?', ''), /DPDP[- ]compliant/), []); assert.ok(page.includes('only after an outside lawyer has checked our work'));
});
test('the strip of due dates stays hidden until a CA has checked the dates', () => assert.ok(/id="ca-year"[^>]*hidden/.test(page)));

/* ---- films */
test('a film loads late, starts only when a visitor presses play, and has a copy for every screen', () => {
  const films = [...page.matchAll(/<figure class="film[^"]*"[^>]*data-film="(\w+)"[\s\S]*?<\/figure>/g)]; assert.deepEqual(films.map(f => f[1]).sort(), ['bill', 'chat', 'story']);
  for (const [all, name] of films) {
    const video = all.match(/<video[^>]*>/)[0];
    for (const a of ['muted', 'playsinline', 'preload="none"', 'data-src-1080=', 'data-src-720=', 'data-tall-720=', 'data-poster=', 'data-tall-poster=']) assert.ok(video.includes(a), name + ': ' + a);
    assert.doesNotMatch(video, /\sautoplay|\ssrc=/, name); assert.equal((all.match(/<track kind="captions"/g) || []).length, 2, name + ': English and Hindi captions');
  }
});

/* ---- Request a Demo */
const ask = page.match(/<section[^>]* id="request-a-demo"[\s\S]*?<\/section>/)[0], form = ask.match(/<form[\s\S]*?<\/form>/)[0], get = (tag, a) => (tag.match(new RegExp(`\\b${a}="([^"]*)"`)) || [])[1];
const fields = [...form.matchAll(/<(?:input|textarea|select)\b[^>]*>/g)].map(m => m[0]).filter(t => !/type="hidden"/.test(t));
test('the form goes to the Formspree address, and asks what it should', () => {
  assert.match(form, /^<form [^>]*action="https:\/\/formspree\.io\/f\/mdawdvbg"/); assert.match(form, /^<form [^>]*method="POST"/i);
  assert.deepEqual([...new Set(fields.map(t => get(t, 'name')))], ['name', 'firm', 'city', 'email', 'clients', 'phone', 'message', '_gotcha']);
  assert.deepEqual([...new Set(fields.filter(t => /\srequired\b/.test(t)).map(t => get(t, 'name')))], ['name', 'firm', 'city', 'email', 'clients']);
});
test('every question has its label, and the trap for robots stays out of everyone else\'s way', () => {
  for (const t of fields) if (!['clients', '_gotcha'].includes(get(t, 'name'))) assert.ok(ask.includes(`<label for="${get(t, 'id')}">`), get(t, 'name'));
  const trap = fields.find(t => get(t, 'name') === '_gotcha'); assert.equal(get(trap, 'tabindex'), '-1'); assert.equal(get(trap, 'autocomplete'), 'off');
});
test('every demo button opens our own form', () => {
  const buttons = [...page.matchAll(/<a [^>]*href="([^"]*)"[^>]*>(?:(?!<\/a>)[\s\S])*?(?:Request a [Dd]emo|Use Books by Vakya)\s*<\/a>/g)].map(m => m[1]);
  assert.ok(buttons.length >= 5, buttons.length); assert.deepEqual(buttons.filter(h => h !== '#request-a-demo'), []);
});

/* ---- colours */
test('every colour of the dark theme has its own value in the light theme', () => {
  const css = read('css/site.css'), tokens = sel => { const i = css.indexOf('\n' + sel + '{'); assert.ok(i > 0, sel); return new Map([...noNotes(css.slice(css.indexOf('{', i) + 1, css.indexOf('\n}', i))).matchAll(/(--[\w-]+):([^;]+);/g)].map(m => [m[1], m[2].trim()])); };
  const dark = tokens(':root'), light = tokens(':root[data-theme="light"]'), own = [...dark].filter(([, v]) => /#[0-9a-f]{3,8}\b|^\d+,\d+,\d+$|^rgba?\(\d/i.test(v)).map(([k]) => k);
  assert.ok(own.length > 40, own.length); assert.deepEqual(own.filter(k => !light.has(k)), []);
});

/* ---- the box that reads a bank line (js/decoder.js): written rules, no server */
const line = t => same(run('js/decoder.js').vakyaDecode(t)), parts = t => line(t).parts.map(p => p.kind), says = t => line(t).verdict;
test('bank lines are read part by part', () => {
  assert.deepEqual(line('NEFT / ARUNA / MS042').parts.map(p => [p.text, p.kind]), [['NEFT', 'mode'], ['ARUNA', 'party'], ['MS042', 'ref']]);
  assert.deepEqual(parts('UPI-SHARMA STATIONERS-sharmastationers@upi-ABCD0001234-412398765432-PAYMENT FROM PHONE'), ['mode', 'party', 'upi', 'ifsc', 'ref', 'purpose']);
  assert.deepEqual(parts('CHQ PAID-000123-RAJ ELECTRO'), ['mode', 'ref', 'party']); assert.deepEqual(parts('NEFT-18-04-2026-RAJ ELECTRO'), ['mode', 'period', 'party']); assert.deepEqual(line('   ').parts, []);
});
test('only a line with its paper on file is proved; every other line says what is missing', () => {
  assert.deepEqual(says('NEFT / ARUNA / MS042'), { status: 'proved', reason: 'Matched to sales invoice MS-042, ₹23,600' }); assert.equal(says('  neft/aruna/ms042 ').status, 'proved');
  assert.deepEqual(says('IMPS / RAJ ELECTRO'), { status: 'held', reason: 'No document for RAJ ELECTRO, ₹4,800' }); assert.equal(says('XQ*77').status, 'unread');
  for (const t of ['NEFT / ARUNA / MS043', 'ACH / GSTPMT / APR26', 'UPI / 1 / A', 'TRF / OWN A/C 1111', '<img src=x onerror=alert(1)>']) assert.notEqual(says(t).status, 'proved', t);
  assert.deepEqual(found(read('js/decoder.js'), /fetch|XMLHttpRequest|sendBeacon/), []);
});

/* ---- the due dates, for the day they are shown */
test('48 due dates in 2026-27, each on a real day, in order', () => {
  const dates = same(run('js/due-dates.js').DUE_DATES).map(d => d.date); assert.equal(dates.length, 48); assert.deepEqual([...dates].sort(), dates);
  for (const d of dates) { assert.equal(new Date(d + 'T00:00:00Z').toISOString().slice(0, 10), d); assert.ok(d >= '2026-04-01' && d <= '2027-03-31', d); }
});
