/* What the mouse does (the look is in css/hover.css). Each effect works only while its name is in <html data-fx="...">:
   lamp, papers, proof, marker, sign, pictures, people, buttons. Phones and tablets leave at the first line and keep the page as it is. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const QUIET = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]rm=1/.test(location.search);      // less motion asked for
  const has = name => (root.dataset.fx || '').split(' ').includes(name);
  const mouse = { x: 0, y: 0, here: false };
  if (QUIET) root.classList.add('fx-quiet');
  const el = (tag, cls) => { const e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); return e; };

  /* everything that glides shares one loop, and the loop stops when nothing is left to move */
  const movers = new Set(); let frame = 0, last = 0;
  const run = now => { const dt = Math.min(50, Math.max(1, now - last)); last = now; for (const m of movers) if (!m(dt)) movers.delete(m); frame = movers.size ? requestAnimationFrame(run) : 0; };
  const glide = m => { movers.add(m); if (!frame) { last = performance.now(); frame = requestAnimationFrame(run); } };
  const ease = (dt, ms) => 1 - Math.exp(-dt / ms);

  /* what is under the mouse, told once each time it changes */
  const watchers = [], watch = (name, find, show) => { let was = null; watchers.push((t, calm) => { let now = (t && has(name) && find(t)) || null; if (calm && now !== was) now = null; if (now !== was) { was = now; show(now); } }); };      // calm: only put down, begin nothing
  const look = t => { watchers.forEach(w => w(t)); touch(t); };

  const still = $('.still'), held = $('.held'), settled = () => { const s = window.STEPS && STEPS.what && STEPS.what.tl; return !root.dataset.open && (!s || s.progress() === 1); };

  /* 1 and 6. The lamp, the shadows it throws on the first picture, and that picture's depth */
  const L = { x: 0, y: 0 }, D = { x: 0, y: 0 }, casts = []; let lamp = null, under = null, over = null, dpr = devicePixelRatio || 1;
  if (!QUIET) {
    lamp = el('i', 'fx-lamp'); document.body.append(lamp);
    if (still && held) {
      under = el('div', 'fx-casts b'); over = el('div', 'fx-casts'); still.prepend(under); held.before(over);
      [...$$('.card', still), $('.fold', still), held].forEach((p, i) => { const c = document.createElement('i'); (p === held ? over : under).append(c); casts.push({ p, c, by: p === held ? 1.25 : i < 4 ? .4 : .9, x: 0, y: 0 }); });
    }
  }
  const lay = () => {                                             // where the papers lie, taken when nothing is lifted
    if (!casts.length || !still.clientWidth) return; const o = still.getBoundingClientRect();
    casts.forEach(k => { const r = k.p.getBoundingClientRect(), s = 36; k.x = r.left - o.left + r.width / 2 - D.x * k.by; k.y = r.top - o.top + r.height / 2 - D.y * k.by; Object.assign(k.c.style, { left: k.x - r.width / 2 + s + 'px', top: k.y - r.height / 2 + s + 'px', width: r.width - 2 * s + 'px', height: r.height - 2 * s + 'px' }); });
  };
  const DEEP = 7.5, px = v => Math.round(v * dpr) / dpr;
  const desk = dt => {
    let moving = false; const lit = has('lamp') && mouse.here, k = ease(dt, 95);
    const dx = mouse.x - L.x, dy = mouse.y - L.y; if (Math.abs(dx) + Math.abs(dy) > .3) { L.x += dx * k; L.y += dy * k; moving = true; } else { L.x = mouse.x; L.y = mouse.y; }
    if (lamp) lamp.style.transform = `translate(${L.x.toFixed(1)}px,${L.y.toFixed(1)}px)`;
    if (casts.length && root.dataset.page === 'home') {
      const deep = mouse.here && has('pictures') && settled(), wx = deep ? (.5 - mouse.x / innerWidth) * 2 * DEEP : 0, wy = deep ? (.5 - mouse.y / innerHeight) * DEEP : 0, kd = ease(dt, 210);
      if (Math.abs(wx - D.x) + Math.abs(wy - D.y) > .08) { D.x += (wx - D.x) * kd; D.y += (wy - D.y) * kd; moving = true; } else { D.x = wx; D.y = wy; }
      const at = f => { const x = moving ? D.x * f : px(D.x * f), y = moving ? D.y * f : px(D.y * f); return x || y ? `${x.toFixed(3)}px ${y.toFixed(3)}px` : ''; };
      $('.send', still).style.translate = at(.4); $('.file', still).style.translate = at(.9);
      const h = at(1.25); held.style.transform = h ? `translate(${h.replace(' ', ',')})` : '';
      if (lit) { const o = still.getBoundingClientRect(); if (o.bottom > -60 && o.top < innerHeight + 60) casts.forEach(c => { const x = o.left + c.x - L.x, y = o.top + c.y - L.y, d = Math.hypot(x, y) || 1, far = Math.min(24, 5 + d * .034); c.c.style.transform = `translate(${(x / d * far + D.x * c.by).toFixed(1)}px,${(y / d * far + 5 + D.y * c.by).toFixed(1)}px)`; }); }
    }
    return moving;
  };
  const shine = () => {
    if (lamp) lamp.classList.toggle('on', mouse.here && has('lamp'));
    const cast = mouse.here && has('lamp') && settled(); if (under && under.classList.contains('on') !== cast) { if (cast) lay(); under.classList.toggle('on', cast); over.classList.toggle('on', cast); }
  };
  if (still) new ResizeObserver(() => { dpr = devicePixelRatio || 1; if (!up) lay(); }).observe(still);

  /* 2. Papers lift. A lifted paper stays up while the mouse is anywhere on the place where it lay, so it cannot flutter at its edges. */
  const PAPERS = '.still .card,.still .sh,.held,.sign-paper,.sd-paper,.dec-paper,.count,.fee,.who .node,.fan .sheet';
  let up = null, next = null, soon = 0, bed = null;
  const drop = () => { clearTimeout(soon); next = null; if (up) up.classList.remove('fx-up'); up = bed = null; };
  const on = (x, y) => bed && x > bed.l && x < bed.r && y > bed.t && y < bed.b;
  const raise = p => {
    if (up) drop(); if ((still && still.contains(p) && !settled()) || +getComputedStyle(p).opacity < .45) return;
    const r = p.getBoundingClientRect(); bed = { l: r.left + scrollX - 2, r: r.right + scrollX + 2, t: r.top + scrollY - 2, b: r.bottom + scrollY + 10 };
    up = p; p.classList.add('fx-t', 'fx-up');
  };
  const touch = t => {
    const p = t && !QUIET && has('papers') ? t.closest(PAPERS) : null;
    if (up) { if (p === up) return; if (t && on(mouse.x + scrollX, mouse.y + scrollY) && !(p && up.compareDocumentPosition(p) & 4)) return; drop(); }
    if (p === next) return; clearTimeout(soon); next = p; if (p) soon = setTimeout(() => { next = null; raise(p); }, 45);
  };

  /* 3. Proof on Home: a figure lights the papers it came from, a paper lights the figures it makes */
  if (still) {
    const cards = $$('.card', still), lines = $$('.p-flow path', still), rows = $$('.bs dl > div:not(.gap)', still), of = r => (r.dataset.of || '').split(' ');
    const say = [['.lbl-in', 'Where it came from'], ['.lbl-out', 'What it makes']].map(([s, other]) => { const l = $(s, still), a = document.createElement('span'), b = document.createElement('span'), w = document.createElement('span'); a.textContent = l.textContent; b.textContent = other; b.setAttribute('aria-hidden', 'true'); w.className = 'fx-say'; w.append(a, b); l.replaceChildren(w); return w; });
    const FROM = { 'st-tb': 'bank sale buy last', 'st-pl': 'sale buy', held: 'buy' };
    watch('proof', t => {
      if (!still.contains(t) || !settled()) return null;
      const c = t.closest('.card'), r = t.closest('.bs dl > div:not(.gap)'), s = t.closest('.st-tb,.st-pl,.held');
      return c ? 'c' + cards.indexOf(c) : r ? 'r' + rows.indexOf(r) : s ? 's' + Object.keys(FROM).find(k => s.classList.contains(k)) : null;
    }, key => {
      const kind = key && key[0], card = kind === 'c' ? cards[+key.slice(1)].dataset.k : '', row = kind === 'r' ? rows[+key.slice(1)] : null, total = !!row && row.matches('.tot');
      const papers = card ? [card] : row ? of(row) : kind === 's' ? FROM[key.slice(1)].split(' ') : [];
      cards.forEach((c, i) => { const y = papers.includes(c.dataset.k); c.classList.toggle('on', y); lines[i].classList.toggle('on', y); });
      rows.forEach(r => { r.classList.toggle('on', !!card && of(r).includes(card)); r.classList.toggle('fx-at', r === row || (total && r.matches('.tot'))); });
      still.classList.toggle('fx-some', papers.some(Boolean)); say[0].classList.toggle('fx-other', !card && papers.some(Boolean)); say[1].classList.toggle('fx-other', !!card);
    });
  }
  /* One Line, Proved: one check at a time */
  const grid = $('.mgrid');
  if (grid) watch('proof', t => { const c = t.closest('.mgrid [data-k]'); return c && grid.closest('.match.done') ? c.dataset.k : null; }, k => { grid.classList.toggle('fx-one', !!k); $$('[data-k]', grid).forEach(c => c.classList.toggle('fx-at', c.dataset.k === k)); });
  /* the three questions: what a no sends you */
  const ask = $('.flow-h');
  if (ask) {
    const gates = $$('.gate', ask), why = $$('text', ask).pop(), rest = why.textContent, WORDS = ['no bill', 'amounts differ', 'no rule'], dot = $('.p-held', ask), road = $('mpath', dot); why.classList.add('fx-why');
    const bits = [0, 1, 2].map(i => [gates[i], $('#g-n' + (i + 1), ask), ...$$('text', ask).filter(t => { const x = +t.getAttribute('x'), y = +t.getAttribute('y'), g = +gates[i].getAttribute('x'); return x >= g && x <= g + 168 && y > 60 && y < 200; })]);
    watch('proof', t => { if (!ask.contains(t)) return null; const r = ask.getBoundingClientRect(), x = (mouse.x - r.left) / r.width * 1000, y = (mouse.y - r.top) / r.height * 320; return gates.findIndex(g => x >= +g.getAttribute('x') && x <= +g.getAttribute('x') + 168 && y >= 50 && y <= 232) + 1 || null; }, n => {
      if (n) ask.dataset.at = n; else delete ask.dataset.at;
      bits.forEach((b, i) => b.forEach(e => { e.classList.toggle('fx-at', n === i + 1); e.classList.toggle('fx-off', !!n && n !== i + 1); }));
      road.setAttribute('href', '#g-n' + (n || 1)); if (!QUIET) dot.animate({ opacity: [0, 1] }, { duration: 380, easing: 'ease-out' });      // the dot falls from the question that is touched
      why.textContent = n ? `A no at question ${n} brings the line to you, marked \u201c${WORDS[n - 1]}\u201d.` : rest; if (!QUIET) why.animate({ opacity: [0, 1] }, { duration: 320, easing: 'ease-out' });
    });
  }
  /* the journal: every line has its proof */
  const post = $('#p2 .post');
  if (post) {
    const evs = $$('.ev', post), trs = $$('.jtable tbody tr', post), own = evs.map(e => e.dataset.rows.split(',').map(Number));
    watch('proof', t => { const e = t.closest('.ev'), r = t.closest('.jtable tbody tr'), i = e ? evs.indexOf(e) : r ? own.findIndex(o => o.includes(trs.indexOf(r))) : -1; return i + 1 || null; }, n => {
      evs.forEach((e, i) => e.classList.toggle('fx-off', !!n && i !== n - 1)); trs.forEach((r, i) => r.classList.toggle('fx-at', !!n && own[n - 1].includes(i)));
      let w = -1; const whose = own.flatMap((o, i) => o.map(() => i)); $$('svg.wires > *', post).forEach(p => { if (p.classList.contains('wz')) w++; p.classList.toggle('fx-off', !!n && whose[w] !== n - 1); });
    });
  }
  /* two of the promises point at the invoice beside them */
  const bill = $('#sd-paper'), no = $('.sd-no'), vows = $$('.sd-list > div');
  if (bill && no) { let mine = false; watch('proof', t => { const i = vows.indexOf(t.closest('.sd-list > div')); return i === 2 || i === 3 ? i : null; }, i => {
    no.classList.toggle('fx-lit', i === 2); bill.classList.toggle('fx-ids', i === 3);
    if (i === 3 && bill.dataset.see === 'you') { bill.dataset.see = 'ai'; mine = true; } else if (i !== 3 && mine) { bill.dataset.see = 'you'; mine = false; }
  }); }

  /* 5. The signature: the ink and the nib run together */
  const PEN = '<g transform="rotate(-48) scale(.5)"><path d="M0,0 L26,-7 L30,0 L26,7Z" fill="#EBB54D"/><path d="M2,0 H20" stroke="#7A4F2F" stroke-width="1.6"/><path d="M26,-7.5 L46,-10 V10 L26,7.5Z" fill="#0F3B3C"/><rect x="46" y="-10.500" width="6" height="21" fill="#EBB54D"/><path d="M52,-11 H150 a11,11 0 0 1 0,22 H52Z" fill="#0D6E78"/><rect x="98" y="-11.500" width="5" height="23" fill="#EBB54D"/><path d="M103,-15 h46 a3,3 0 0 1 0,6 h-46z" fill="#EBB54D"/><path d="M56,-6 H146" stroke="#5FB3AE" stroke-width="2.4" stroke-linecap="round" opacity=".7"/></g>';
  let signing = false;
  const sign = paper => {
    const svg = $('.sign-line svg', paper), [name, line] = $$('path', svg); if (signing || QUIET || parseFloat(getComputedStyle(line).strokeDashoffset) > .5) return; signing = true;
    let pen = $('.fx-pen', svg); if (!pen) { pen = document.createElementNS('http://www.w3.org/2000/svg', 'g'); pen.setAttribute('class', 'fx-pen'); pen.innerHTML = PEN; $$('path', pen).forEach(p => { if (p.getAttribute('stroke')) { p.style.stroke = p.getAttribute('stroke'); p.style.strokeWidth = p.getAttribute('stroke-width'); } else { p.style.stroke = 'none'; p.style.fill = p.getAttribute('fill'); } }); svg.append(pen); }
    const ink = [name.animate({ strokeDashoffset: [100.2, 0] }, { duration: 1300, delay: 130, easing: 'cubic-bezier(.4,.12,.35,1)', fill: 'backwards' }), line.animate({ strokeDashoffset: [100.2, 0] }, { duration: 300, delay: 1650, easing: 'cubic-bezier(.3,.3,.3,1)', fill: 'backwards' })], long = [name.getTotalLength(), line.getTotalLength()];
    pen.classList.add('on'); let gone = false;
    glide(() => {
      const [a, b] = ink.map(i => i.effect.getComputedTiming().progress), done = ink.every(i => i.playState === 'finished'), now = ink[1].currentTime || 0; let q;
      if (now < 1430) q = name.getPointAtLength(long[0] * (a || 0));
      else if (now < 1650 && !done) { const h = (now - 1430) / 220, m = h * h * (3 - 2 * h), s = name.getPointAtLength(long[0]), e = line.getPointAtLength(0); q = { x: s.x + (e.x - s.x) * m, y: s.y + (e.y - s.y) * m - 14 * Math.sin(Math.PI * h) }; }
      else q = line.getPointAtLength(long[1] * (done ? 1 : b || 0));
      pen.setAttribute('transform', `translate(${q.x.toFixed(2)} ${q.y.toFixed(2)})`);
      if (done && !gone) { gone = true; pen.classList.remove('on'); setTimeout(() => { signing = false; }, 260); }
      return !done;
    });
  };
  watch('sign', t => t.closest('.sign-paper'), p => p && sign(p));

  /* 6. The line between the two offices follows the mouse; press and drag, a finger and the keyboard work as before */
  const box = $('.two'), bar = box && $('input', box), knob = box && $('.two-k', box);
  if (box && !QUIET) {
    let to = 0, v = null;
    const slide = dt => { if (v === null) return false; v += (to - v) * ease(dt, 85); const there = Math.abs(to - v) < .08; bar.value = there ? to : v; bar.dispatchEvent(new Event('input', { bubbles: true })); if (there) v = null; return !there; };
    box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || !has('pictures')) { v = null; return; } const r = box.getBoundingClientRect(); to = Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)); if (v === null) v = (knob.getBoundingClientRect().left + 1.5 - r.left) / r.width * 100; glide(slide); }, { passive: true });
    box.addEventListener('pointerdown', () => { v = null; });
  }
  /* the squares count the days under the mouse */
  const days = $('.days'), key = $('.facts .key');
  if (days && key) { const all = $$('i', days), rest = key.textContent; watch('pictures', t => { const c = t.closest('.days i'); return c && days.closest('.in') ? all.indexOf(c) + 1 : t === days && days.classList.contains('fx-count') ? +days.dataset.n : null; }, n => {
    if (n) key.style.minHeight = key.offsetHeight + 'px'; else key.style.minHeight = '';
    days.classList.add('fx-t2'); days.classList.toggle('fx-count', !!n); days.dataset.n = n || ''; all.forEach((c, i) => c.classList.toggle('fx-in', !!n && i < n)); key.textContent = n ? `${n} ${n === 1 ? 'day' : 'days'}, ${n * 8} hours. For one client, by hand.` : rest;
  }); }

  /* 8. The menu's double line, and main buttons that lean to the mouse */
  const rail = $('.nav-rail'), ind = $('.nav-ind');
  if (rail && ind) {
    const place = a => { ind.style.opacity = a ? 1 : 0; if (!a) return; const pad = parseFloat(getComputedStyle(a).paddingLeft); ind.style.width = a.offsetWidth - 2 * pad + 'px'; ind.style.transform = `translateX(${a.offsetLeft + pad}px)`; };
    watch('buttons', t => t.closest('.nav-rail a[href^="#"]'), a => place(a || $('.nav-rail a.active')));
  }
  const leans = new Map(); let lean = null;
  const pull = dt => { let moving = false; leans.forEach((s, b) => { let x = 0, y = 0; if (b === lean) { const r = b.getBoundingClientRect(); x = Math.max(-1, Math.min(1, (mouse.x - r.left + s.x - r.width / 2) / (r.width / 2))) * 6; y = Math.max(-1, Math.min(1, (mouse.y - r.top + s.y - r.height / 2) / (r.height / 2))) * 4; }
    const k = ease(dt, 110); s.x += (x - s.x) * k; s.y += (y - s.y) * k; const far = Math.abs(x - s.x) + Math.abs(y - s.y) > .06; if (!far && b !== lean) { b.style.translate = ''; leans.delete(b); } else b.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`; moving = moving || far; }); return moving; };
  if (!QUIET) watch('buttons', t => t.closest('.btn-paper,.btn-ink,.nav-cta'), b => { lean = b; if (b && !leans.has(b)) leans.set(b, { x: 0, y: 0 }); glide(pull); });

  /* the mouse itself */
  const gone = () => { mouse.here = false; look(null); shine(); if (!QUIET) glide(desk); };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || (mouse.here && e.clientX === mouse.x && e.clientY === mouse.y)) return;      // the browser also tells of a move when only the page has scrolled
    const first = !mouse.here; mouse.x = e.clientX; mouse.y = e.clientY; mouse.here = true; root.classList.add('fx-m');
    if (first) { L.x = mouse.x; L.y = mouse.y; }
    if (e.target.closest) look(e.target); shine(); if (!QUIET) { glide(desk); if (lean) glide(pull); }
  }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { root.classList.remove('fx-m'); if (mouse.here) gone(); } }, { passive: true });
  document.addEventListener('pointerleave', gone); root.addEventListener('pointerleave', gone); addEventListener('blur', gone);
  document.addEventListener('vp:leave', () => { look(null); });
  /* scrolling: what has moved away from the mouse is put down; nothing new begins until the mouse moves again */
  let wait = 0;
  addEventListener('scroll', () => { if (wait || !mouse.here) return; wait = setTimeout(() => { wait = 0; const t = document.elementFromPoint(mouse.x, mouse.y); if (up && !up.contains(t) && !on(mouse.x + scrollX, mouse.y + scrollY)) drop(); watchers.forEach(w => w(t, true)); if (!QUIET) glide(desk); }, 90); }, { passive: true });
  /* a paper reached with the Tab key does the same */
  document.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && still && still.contains(e.target)) { watchers.forEach(w => w(e.target)); if (has('papers') && !QUIET) raise(e.target); } });
  document.addEventListener('focusout', e => { if (still && still.contains(e.target)) { watchers.forEach(w => w(null)); drop(); } });
})();
