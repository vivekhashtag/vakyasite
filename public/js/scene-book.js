/* The Book Opens: Mira Studio's April as a book. It lies closed until it is clicked. Then it plays by itself: the
   cover swings open, each line is written in ink and proved with a tick, the held bill arrives on chat, the stamp
   lands, the whole year riffles past, and the book shuts and lies down where it was. */
MX.scene('mx-book', (host, R) => {
  const $ = (s, r = R) => r.querySelector(s), $$ = (s, r = R) => [...r.querySelectorAll(s)];
  const { RM, FINE } = MX;
  const stage = $('.stage'), book = $('#book'), cover = $('#cover'), leavesEl = $('#leaves'), shaker = $('.shaker');
  const halfL = $('.half.l', book), base = $('#basePage');
  const chat = $('#chat'), wnib = $('#wnib'), monthbig = $('#monthbig'), ribbon = $('#ribbon');
  const fx = new MX.FX($('#fx'));
  let seed = 11;
  const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * ((seed - 1) / 2147483646); };

  const MONTHS = ['April 2026', 'May 2026', 'June 2026', 'July 2026', 'August 2026', 'September 2026', 'October 2026', 'November 2026', 'December 2026', 'January 2027', 'February 2027', 'March 2027'];
  const SH = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  const TICK = (sw = 3.2) => `<svg class="k" viewBox="0 0 24 24"><path class="tp" d="M4 13 L9.5 18.5 L20.5 6" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const CLOCK = '<svg class="k clk" viewBox="0 0 24 24"><circle class="cf" cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path class="chd" d="M12 7 L12 12.5 L15.5 14.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ROWS = [['03 Apr', 'GST for March, challan', '1,800.00'], ['15 Apr', 'Aruna Textiles, MS-042', '23,600.00'], ['18 Apr', 'Raj Electro: held, no bill', '4,800.00'], ['26 Apr', 'Transfer to own a/c 7702', '50,000.00']];

  function aprHTML(final) {
    const rows = ROWS.map((r, i) => {
      const held = i === 2, txt = held && final ? 'Raj Electro, bill of 25 Apr' : r[1];
      return `<div class="lg-row${held && !final ? ' held' : ''}" data-r="${i}"><span class="w">${r[0]}</span><span class="w${held ? ' htxt' : ''}">${txt}</span><span class="a num amt" data-v="${r[2]}">${final ? r[2] : ''}</span><span class="kw">${held && !final ? CLOCK : TICK()}</span></div>`;
    }).join('');
    return `<div class="pg-in"><div class="pg-h"><b>Mira Studio, April 2026</b><span>Bank book</span></div>
      <div class="lg-row hd"><span>Date</span><span>Entry</span><span class="a">Amount</span><span></span></div>${rows}
      <div class="lg-row tot" data-r="4"><span class="w">30 Apr</span><span class="w">Closing balance</span><span class="a num amt" data-v="79,400.00">${final ? '79,400.00' : ''}</span><span></span><i class="dbl"></i></div></div>
      <div class="stampbox">Matches the bank<br>79,400.00</div>`;
  }
  const bars = () => `<i style="width:${Math.round(rnd(55, 95))}%"></i><i style="width:${Math.round(rnd(60, 100))}%;justify-self:end"></i>`;
  const DAYS = [3, 9, 14, 21, 27];
  const monthFront = i => `<div class="pg-in"><div class="pg-h"><b class="mbig">${MONTHS[i]}</b><span>Bank book</span></div>${DAYS.map(d => `<div class="mp-row"><span>${String(d).padStart(2, '0')} ${SH[i]}</span>${bars()}${TICK(3)}</div>`).join('')}</div><div class="mstamp">Matches the bank</div>`;
  const monthBack = i => `<div class="pg-in"><div class="pg-h"><b>Bank Statement</b><span>${MONTHS[i]}</span></div>${DAYS.map(d => `<div class="mp-row"><span>${String(d).padStart(2, '0')} ${SH[i]}</span>${bars()}<span></span></div>`).join('')}</div>`;
  const yearBack = () => `<div class="pg-in"><div class="pg-h"><b>Mira Studio</b><span>2026-27</span></div></div><div class="yb-c">${TICK(2.4)}<b>Twelve months</b><span>Every line with its proof.</span></div>`;
  base.innerHTML = `<div class="pg-in"><div class="pg-h"><b>Mira Studio, 2026-27</b><span>The year</span></div>${MONTHS.map(m => `<div class="yr-row"><span>${m}</span><i></i>${TICK(3)}</div>`).join('')}</div>`;

  // the live April page sits over the year page; twelve curling leaves sit over both once the riffle starts
  const apr = document.createElement('div'); apr.className = 'page rp'; apr.innerHTML = aprHTML(false); base.after(apr);
  // only the leaves that are turning are cut into strips; a leaf at rest is one flat sheet, and a leaf under another is not drawn
  const N = 12, NS = 0, leaves = [];
  for (let i = 0; i < N; i++) {
    const leaf = document.createElement('div'); leaf.className = 'leaf';
    const front = i === 0 ? aprHTML(true) : monthFront(i), back = i < N - 1 ? monthBack(i + 1) : yearBack();
    const flat = document.createElement('div'); flat.className = 'flat'; flat.innerHTML = `<div class="c fr">${front}<u></u></div><div class="c bk">${back}<u></u></div>`; leaf.appendChild(flat);
    const bend = document.createElement('div'); bend.className = 'bend'; leaf.appendChild(bend);
    let parent = bend; const strips = [];
    for (let k = 0; k < NS; k++) {
      const s = document.createElement('div'); s.className = 'strip';
      s.style.left = k ? '100%' : '0'; s.style.width = k ? '100%' : (100 / NS) + '%';
      s.innerHTML = `<div class="f"><div class="c fr" style="width:${NS * 100}%;left:${-k * 100}%">${front}</div><u></u></div><div class="b"><div class="c bk" style="width:${NS * 100}%;left:${-(NS - 1 - k) * 100}%">${back}</div><u></u></div>`;
      parent.appendChild(s); strips.push(s); parent = s;
    }
    leavesEl.appendChild(leaf);
    leaves.push({ el: leaf, flat, bend, strips: strips.map(el => ({ el, f: el.children[0], b: el.children[1], fs: el.querySelector(':scope > .f > u'), bs: el.querySelector(':scope > .b > u') })), z: (N - i) * .45, lt: -1, lc: -1 });
  }
  // the free edge lifts a little while the sheet turns, and a soft shade runs over it
  function setCurl(L, t, curl) {
    if (L.lt === t && L.lc === curl) return;
    L.lt = t; L.lc = curl;
    const lift = curl * Math.sin(Math.PI * t);
    L.flat.style.transform = `rotateY(${-180 * t}deg) translateZ(${L.z}px) skewY(${(-5.5 * lift).toFixed(2)}deg)`;
    if (!L.shade) L.shade = [...L.flat.querySelectorAll(':scope > .c > u')];
    L.shade.forEach(u => { u.style.opacity = lift.toFixed(3); });
  }

  // a tilt layer, so the cursor can lean the book without fighting the scroll timeline
  const tilt = document.createElement('div'); tilt.className = 'tilt'; book.before(tilt); tilt.append(book);

  // starting states
  const rowsEl = $$('.lg-row[data-r]', apr);
  rowsEl.forEach(r => $$('.w', r).forEach(w => gsap.set(w, { '--wr': 0 })));
  gsap.set($$('.k', apr), { autoAlpha: 0, scale: 2.4, rotation: -25, transformOrigin: '50% 50%' });
  gsap.set($$('.tp', apr), { drawSVG: '0%' });
  const dbl = $('.dbl', apr), stamp = $('.stampbox', apr);
  gsap.set(dbl, { scaleX: 0, transformOrigin: '100% 50%' });
  gsap.set(stamp, { autoAlpha: 0, scale: 3.4, rotation: -28 });
  const heldRow = rowsEl[2], htxt = $('.htxt', heldRow), hand = $('.chd', heldRow), face = $('.cf', heldRow);
  // closed, it lies on the desk in the middle of the picture; it starts from here and comes back here
  const narrow = () => innerWidth < 760;
  const LIE = { xPercent: () => narrow() ? -22.2 : -20.9, y: '3vh', rotationX: 54, rotationZ: -16, scale: () => narrow() ? .8 : .84 };
  gsap.set(book, LIE);
  gsap.set(ribbon, { z: 4, transformOrigin: '50% 0%' });
  if (!RM) gsap.to(ribbon, { rotation: 7, duration: 1.7, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.set(chat, { autoAlpha: 0 });

  const S = { cover: 0, close: 0, chatIn: 0, chatDive: 0, peek: 0 };
  for (let i = 0; i < N; i++) S['l' + i] = 0;
  let lastP = 0;
  const range = document.createRange();

  const W0 = .235, WD = .058, C0 = .545, RES = C0 + .093, ST = .668, R0 = .705, RS = .0118, RD = .03, CL = .872;
  const cap = MX.captioner($('#cap'), [
    [0, .225, "Mira Studio's April, as a book.<small>The bank statement on the left. The books on the right.</small>"],
    [.235, .535, 'Each line is written in ink, then proved with a tick.<small>The one without a bill is held, not guessed.</small>'],
    [.545, .66, 'A week later the bill arrives on chat. The held line posts.'],
    [.66, .705, 'Closing balance, double underlined. It matches the bank.'],
    [.705, .87, 'Then May, then June. The whole year, the same way.'],
    [.87, 1.01, 'Closed, proved, and kept.']
  ]);

  const tl = MX.master(host, { onUpdate: render, click: true });
  tl.to(book, { y: '-4vh', rotationX: 6, rotationZ: 0, scale: 1, duration: .12, ease: 'power2.inOut' }, .02);
  // wide screens show both pages; on a phone the camera pans from the statement to the books
  tl.to(book, { xPercent: () => narrow() ? 25 : 0, duration: .11, ease: 'power2.inOut' }, .085);
  tl.to(book, { xPercent: () => narrow() ? -25 : 0, duration: .03, ease: 'power2.inOut' }, W0 - .03);
  tl.to(S, { cover: 1, duration: .11, ease: 'power2.inOut' }, .085);

  // the nib writes each line, the amount rolls in, and the tick is drawn as one ink stroke
  rowsEl.forEach((r, i) => {
    const a = W0 + i * WD, w = $$('.w', r), amt = $('.amt', r), k = $('.k', r), tp = $('.tp', r);
    tl.to(w[0], { '--wr': 1, duration: .011 }, a);
    tl.to(w[1], { '--wr': 1, duration: .022 }, a + .011);
    tl.to(amt, { scrambleText: { text: amt.dataset.v, chars: '0123456789', speed: .6 }, duration: .013 }, a + .034);
    if (k) {
      tl.to(k, { autoAlpha: 1, scale: 1, rotation: 0, duration: .009, ease: 'back.out(2.4)' }, a + .047);
      if (tp) tl.to(tp, { drawSVG: '100%', duration: .008, ease: 'power1.inOut' }, a + .048);
    }
  });
  tl.to(dbl, { scaleX: 1, duration: .012, ease: 'power2.inOut' }, W0 + 4 * WD + .05);

  // the bill arrives on chat, reads itself out of Hindi, and dives into the held line
  const dv = $$('.deva', chat);
  tl.to(book, { x: () => innerWidth >= 900 ? -innerWidth * .085 : 0, duration: .03, ease: 'power2.inOut' }, C0 - .02);
  // on a phone the year riffle is seen from the spine: both pages, smaller
  tl.to(book, { xPercent: 0, scale: () => narrow() ? .56 : 1, duration: .03, ease: 'power2.inOut' }, R0 - .03);
  tl.to(book, { x: 0, duration: .03, ease: 'power2.inOut' }, RES + .012);
  tl.to(S, { chatIn: 1, duration: .04, ease: 'power3.out' }, C0);
  tl.to(dv[0], { scrambleText: { text: 'Raj Electro', chars: 'upperAndLowerCase', speed: .8 }, duration: .014 }, C0 + .043);
  tl.to(dv[1], { scrambleText: { text: 'Printer repair', chars: 'lowerCase', speed: .8 }, duration: .014 }, C0 + .05);
  tl.to(S, { chatDive: 1, duration: .024, ease: 'power2.in' }, C0 + .068);
  tl.to(hand, { morphSVG: 'M4 13 L9.5 18.5 L20.5 6', strokeWidth: 3.2, duration: .012, ease: 'power2.inOut' }, RES);
  tl.to(face, { scale: 0, opacity: 0, svgOrigin: '12 12', duration: .01 }, RES);
  tl.to(htxt, { scrambleText: { text: 'Raj Electro, bill of 25 Apr', chars: 'lowerCase', speed: .7 }, duration: .016 }, RES);
  tl.to(heldRow, { '--g': 1, duration: .01 }, RES + .004);
  tl.call(() => { if (MX.dir(tl) > 0) splash(heldRow); }, null, RES);

  // the stamp lands, the screen shakes, ink flies
  tl.to(stamp, { autoAlpha: 1, scale: 1, rotation: -8, duration: .014, ease: 'power4.in' }, ST);
  tl.call(() => { if (MX.dir(tl) > 0) impact(); }, null, ST + .014);

  // the whole year riffles past
  tl.to(monthbig, { autoAlpha: 1, duration: .012 }, R0 - .006);
  for (let i = 0; i < N; i++) tl.to(S, { ['l' + i]: 1, duration: RD, ease: 'power1.inOut' }, R0 + i * RS);
  tl.to(monthbig, { autoAlpha: 0, duration: .01 }, R0 + (N - 1) * RS + RD);

  // the book shuts and lies down again
  tl.to(S, { close: 1, duration: .05, ease: 'power2.inOut' }, CL);
  tl.to(book, { xPercent: -25, duration: .05, ease: 'power2.inOut' }, CL);
  tl.to(book, { ...LIE, duration: .076, ease: 'power2.inOut' }, CL + .05);
  MX.finish(tl, .7);

  function impact() {
    const r = stamp.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    gsap.fromTo(shaker, { x: 0, y: 0, rotation: 0 }, { x: 16, y: 10, rotation: .9, duration: .8, ease: 'shake', overwrite: true });
    fx.burst(cx, cy, 54, MX.col('proved'), 640, 320);
    fx.burst(cx, cy, 20, MX.col('ink'), 380, 420);
    fx.add({ x: cx, y: cy, ring: 260, r: 12, life: .75, col: MX.col('proved-lt'), a: .95 });
    fx.add({ x: cx, y: cy, ring: 420, r: 4, life: 1.05, col: '243,220,154', a: .55 });
  }
  function splash(row) {
    const r = row.getBoundingClientRect(), c = MX.col('ink');
    for (let i = 0; i < 26; i++) fx.add({ x: r.left + r.width * (.4 + Math.random() * .5), y: r.top + r.height / 2, vx: rnd(-160, 160), vy: rnd(-320, -60), g: 900, life: rnd(.4, .8), r: rnd(1, 2.6), col: c, a: .85 });
  }

  // the clock's hand ticks round while the line waits for its bill
  let ticking = false;
  gsap.ticker.add(t => {
    const on = !RM && lastP > 0 && lastP < RES && MX.onScreen(host);
    if (on || ticking) gsap.set(hand, { rotation: on ? (t * 140) % 360 : 0, svgOrigin: '12 12.5' });
    ticking = on;
  });

  function render(p) {
    const moved = p !== lastP; lastP = p;
    // the cover and the leaves
    const closing = S.close > 0, ca = closing ? 180 * (1 - S.close) : 180 * S.cover;
    if (ca > 13 && S.peek) { gsap.killTweensOf(S, 'peek'); S.peek = 0; }
    cover.style.transform = `rotateY(${-Math.max(ca, 13 * S.peek)}deg) translateZ(8px)`;
    halfL.style.visibility = ca > 88 ? 'visible' : 'hidden';
    const riff = p >= R0 - .001;
    apr.style.visibility = riff ? 'hidden' : 'visible';
    // the top sheet of the pile on each side, and whatever is turning between them
    let done = -1, next = N; for (let i = 0; i < N; i++) { if (S['l' + i] >= 1) done = i; else if (S['l' + i] <= 0 && next === N) next = i; }
    leaves.forEach((L, i) => {
      const t = S['l' + i], on = riff && (closing ? i === (ca > 90 ? N - 1 : 0) : i === done || i === next || (t > 0 && t < 1));
      L.el.style.visibility = on ? 'visible' : 'hidden';
      if (on) setCurl(L, closing ? ca / 180 : t, closing ? 0 : 1);
    });
    if (riff) {
      let n = 0; for (let i = 0; i < N; i++) if (S['l' + i] >= .42) n++;
      const txt = n >= N ? '2026-27' : MONTHS[n];
      if (monthbig.textContent !== txt) monthbig.textContent = txt;
    }
    // the chat bubble; it and the nib are placed inside the picture, which moves with the page
    const o = stage.getBoundingClientRect(), box = e => { const r = e.getBoundingClientRect(); return new DOMRect(r.x - o.x, r.y - o.y, r.width, r.height); };
    if (S.chatIn > 0 && S.chatDive < 1) {
      const br = box(book), rr = box(heldRow), cw = chat.offsetWidth, chh = chat.offsetHeight;
      const side = br.right + 28 + cw < innerWidth - 12;
      const hx = side ? br.right + 28 : Math.min(innerWidth - cw - 16, br.right - cw * .5), hy = side ? rr.top - chh * .7 : Math.max(96, rr.top - chh - 60);
      const ex = rr.left + rr.width * .55 - cw / 2, ey = rr.top + rr.height / 2 - chh / 2;
      const c = S.chatIn, d = S.chatDive, x0 = innerWidth + 60, y0 = hy + 180;
      let x = MX.lerp(x0, hx, c), y = MX.lerp(y0, hy, c) - Math.sin(c * Math.PI) * 90;
      x = MX.lerp(x, ex, d); y = MX.lerp(y, ey, d) - Math.sin(d * Math.PI) * 70;
      gsap.set(chat, { x, y, rotation: (1 - c) * 16 - d * 10, scale: 1 - .8 * d, autoAlpha: 1 - MX.seg(d, .78, 1) });
    } else gsap.set(chat, { autoAlpha: 0 });
    // the writing nib
    let active = -1, w = 0;
    for (let i = 0; i < rowsEl.length; i++) { const a = W0 + i * WD, q = (p - a) / .033; if (q > 0 && q < 1) { active = i; w = q; break; } }
    if (active >= 0 && !RM) {
      const row = rowsEl[active], r = box(row), ent = $$('.w', row)[1];
      range.selectNodeContents(ent); const tr = box(range);
      const x = MX.lerp(r.left + 4, tr.right, w), y = r.top + r.height * .62 + Math.sin(w * 46) * 2.2;
      gsap.set(wnib, { x, y, opacity: 1 });
      if (moved && Math.random() < .6) fx.add({ x: x + o.x, y: y + o.y, vx: rnd(-40, 40), vy: rnd(-70, -10), g: 600, life: rnd(.35, .7), r: rnd(.8, 2), col: MX.col('ink'), a: .75 });
    } else wnib.style.opacity = 0;
    cap(p);
  }
  render(0);
  // about 20 seconds: slow where there is something to read, quick where the book only moves
  MX.play(host, tl, { thing: '.book', open: 'Open the book',
    beats: [[0, 0], [.3, .02], [2.6, .2], [3, .235], [7.5, .525], [8, .545], [8.9, .588], [10.1, .613], [10.8, .638], [11.9, .665], [12.3, .684], [13.8, .702], [17, .868], [18, .914], [19.6, .99], [19.8, 1]] });

  // the lamp, the foil and the lean follow the cursor; closed, the cover lifts a little under it: this book can be opened
  if (FINE && !RM) {
    const lamp = $('.lamp'), foil = $('#foilH');
    gsap.set(foil, { '--sh': '40%' });
    const tX = gsap.quickTo(tilt, 'rotationY', { duration: 1.1, ease: 'power3' }), tY = gsap.quickTo(tilt, 'rotationX', { duration: 1.1, ease: 'power3' });
    addEventListener('pointermove', e => {
      if (!MX.onScreen(host)) return;
      const mx = e.clientX / innerWidth, my = e.clientY / innerHeight, o = stage.getBoundingClientRect();
      gsap.to(lamp, { '--lx': e.clientX - o.left + 'px', '--ly': e.clientY - o.top + 'px', duration: .5, overwrite: 'auto' });
      gsap.to(foil, { '--sh': (8 + 84 * mx) + '%', duration: .6, overwrite: 'auto' });
      tX((mx - .5) * 12); tY(-(my - .5) * 9);
    }, { passive: true });
    // not while it plays: it must end shut, even with the cursor still on it
    const lift = peek => { if (host.dataset.play !== 'on') gsap.to(S, { peek, duration: .6, ease: 'power3.out', overwrite: 'auto', onUpdate: () => render(lastP) }); };
    [book, $('.go')].forEach(e => { e.addEventListener('pointerenter', () => lift(1)); e.addEventListener('pointerleave', () => lift(0)); });
  }
});
