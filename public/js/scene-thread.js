/* The Thread: a card from the books stands still until it is clicked. Then a camera flies by itself through 3D space
   along one thread, from a number in the books back to its paper, and pulls back to the whole web. At the end,
   pointing at a line of the books lights its threads. */
MX.scene('mx-thread', (host, R) => {
  const $ = (s, r = R) => r.querySelector(s), $$ = (s, r = R) => [...r.querySelectorAll(s)];
  const { RM } = MX;
  const cv = $('#th'), ctx = cv.getContext('2d'), stage = $('.stage');
  const POS = { st: [-560, -230, 0], jr: [150, -70, 520], iv: [-600, 110, 1040], bk: [10, 300, 1560], ch: [-1300, -560, 700], rb: [980, -600, 820], ct: [1180, 250, 1200], da: [-1400, 700, 1480] };
  const N3 = {};
  for (const k in POS) N3[k] = { el: $('#n_' + k), p: POS[k], side: ['ch', 'rb', 'ct', 'da'].includes(k) };

  // a world-space anchor on a line inside a node
  const A = (k, sel, ax = 1, ay = .5) => {
    const n = N3[k], el = sel ? $(sel, n.el) : n.el; let x = 0, y = 0, e = el;
    while (e && e !== n.el) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return [n.p[0] + x + el.offsetWidth * ax, n.p[1] + y + el.offsetHeight * ay, n.p[2]];
  };
  const S3 = { web: 0 };
  const E = [
    { a: ['st', '[data-a=sales] .hl', 1, .5], b: ['jr', '[data-a=sales] .hl', 0, .5], na: 'st', nb: 'jr', t0: .085, t1: .2, off: .285, story: 1, knot: 'k0', key: 'sales' },
    { a: ['jr', '[data-a=total] b', 1, .5], b: ['iv', '[data-a=total] .hl', 1, .5], na: 'jr', nb: 'iv', t0: .3, t1: .41, off: .495, story: 1, knot: 'k1', key: 'sales' },
    { a: ['iv', 'h4', 1, .5], b: ['bk', '[data-a=l15] .hl', .5, 0], na: 'iv', nb: 'bk', t0: .52, t1: .63, off: .715, story: 1, knot: 'k2', key: 'sales' },
    { a: ['st', '[data-a=gstc]', 1, .5], b: ['iv', '[data-a=gst]', 1, .5], na: 'st', nb: 'iv', key: 'gstc' },
    { a: ['st', '[data-a=rep]', 1, .5], b: ['rb', '.ln b', 0, .5], na: 'st', nb: 'rb', key: 'rep' },
    { a: ['rb', null, 1, .7], b: ['ct', null, 0, .5], na: 'rb', nb: 'ct', key: 'rep' },
    { a: ['st', '[data-a=rep]', 1, .5], b: ['bk', '[data-a=l18]', 0, .5], na: 'st', nb: 'bk', key: 'rep' },
    { a: ['st', '[data-a=gstp]', 0, .5], b: ['ch', '.ln b', 1, .5], na: 'st', nb: 'ch', key: 'gstp' },
    { a: ['ch', null, .5, 1], b: ['bk', '[data-a=l03]', 0, .5], na: 'ch', nb: 'bk', key: 'gstp' },
    { a: ['st', '[data-a=dep]', 0, .5], b: ['da', '.ln b', 0, .5], na: 'st', nb: 'da', key: 'dep' },
    { a: ['da', null, 1, .3], b: ['bk', '[data-a=l26]', 0, .5], na: 'da', nb: 'bk', key: 'dep' },
    { a: ['st', '[data-a=bank]', 1, .5], b: ['bk', 'h4', 1, .5], na: 'st', nb: 'bk', key: 'bank' }
  ];
  // anchors are measured from the cards' real layout, so measure again whenever the layout can change
  const anchor = () => E.forEach(e => { e.A = A(...e.a); e.B = A(...e.b); });
  E.forEach((e, i) => { e.dr = 0; e.tight = e.story ? 0 : .6; e.vib0 = 0; e.ph = (i * .37) % 1; e.sp = .7 + (i % 3) * .2; });
  const KEYS = ['sales', 'gstc', 'rep', 'gstp', 'dep', 'bank'];

  // camera shots are worked out from each card's real size: the card fills a set share of the screen
  // W and H are the picture's own size; the cards keep clear of the menu above and the words below
  let CAM = [], cam = [0, 0, -800], P = 0, FOC = 1000, W = 1, H = 1;
  const room = () => { const top = 96, foot = H - (W < 760 ? 196 : 172); return { h: foot - top, up: H / 2 - (top + foot) / 2 }; };
  const shot = (k, f, dz = 0) => {
    const n = N3[k], w = n.el.offsetWidth, h = n.el.offsetHeight, narrow = W < 760;
    const m = room(), s = Math.min((narrow ? .9 : f) * W / w, .58 * H / h, .94 * m.h / h), d = FOC / s;
    return [n.p[0] + w / 2, n.p[1] + h / 2 + m.up / s, n.p[2] - d + dz];
  };
  const wide = () => {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const k in N3) { const n = N3[k]; x0 = Math.min(x0, n.p[0]); y0 = Math.min(y0, n.p[1]); x1 = Math.max(x1, n.p[0] + n.el.offsetWidth); y1 = Math.max(y1, n.p[1] + n.el.offsetHeight); }
    const zc = 750, m = room(), s = Math.min(.92 * W / (x1 - x0), .98 * m.h / (y1 - y0));
    return [(x0 + x1) / 2, (y0 + y1) / 2 + m.up / s, zc - FOC / s];
  };
  const buildCam = () => {
    const st = shot('st', .5), jr = shot('jr', .46), iv = shot('iv', .46), bk = shot('bk', .5), w = wide();
    CAM = [[0, ...st], [.07, st[0], st[1], st[2] + 40], [.2, ...jr], [.29, jr[0], jr[1], jr[2] + 30], [.42, ...iv], [.5, iv[0], iv[1], iv[2] + 30], [.63, ...bk], [.71, bk[0], bk[1], bk[2] + 25], [.86, ...w], [1, w[0], w[1], w[2] - 60]];
  };
  const camAt = p => {
    let i = 0; while (i < CAM.length - 2 && p > CAM[i + 1][0]) i++;
    const a = CAM[i], b = CAM[i + 1], t = MX.ease(MX.seg(p, a[0], b[0]));
    return [MX.lerp(a[1], b[1], t), MX.lerp(a[2], b[2], t), MX.lerp(a[3], b[3], t)];
  };
  const proj = (x, y, z) => { const d = z - cam[2], s = FOC / Math.max(d, 1); return { x: W / 2 + (x - cam[0]) * s, y: H / 2 + (y - cam[1]) * s, s, d }; };

  // thread colours: light gold in the dark theme, deep brass in the light one
  let TC;
  const readTheme = () => {
    TC = MX.light()
      ? { glow: '142,100,32', core: '110,72,18', head: '#8E6420', pulse: '142,100,32', alpha: .6 }
      : { glow: '243,220,154', core: '255,240,200', head: '#FFF6DA', pulse: '255,250,230', alpha: .22 };
  };
  readTheme(); MX.onTheme(readTheme);

  // the number shivers as the thread is pulled out of it
  const sp = SplitText.create($('[data-a=sales] .hl', N3.st.el), { type: 'chars' });

  const cap = MX.captioner($('#cap'), [
    [0, .07, 'Pick any number in the books.'],
    [.07, .27, 'Pull it. Sales of 20,000.00 leads to its journal entry.'],
    [.27, .48, 'The entry leads to the invoice it came from.<small>20,000 of sales and 3,600 of GST make the 23,600 billed.</small>'],
    [.48, .72, 'The invoice leads to the money in the bank.<small>MS042 is right there in the narration.</small>'],
    [.72, 1.01, 'Every number has a thread to its proof.<small>When someone asks why, you have the answer.</small>']
  ]);
  const knots = { k0: $('#k0'), k1: $('#k1'), k2: $('#k2') };
  const knotText = { k0: 'Sales matches the entry', k1: '20,000 + 1,800 + 1,800 = 23,600', k2: 'Invoice number is in the narration' };
  Object.values(knots).forEach(k => { k.textContent = ''; gsap.set(k, { scale: .4, transformOrigin: '0% 100%' }); });
  let hot = null, hovering = false, lastPtr = 0;

  const resize = () => {
    if (!stage.clientWidth) return;                                // its page is closed
    W = stage.clientWidth; H = stage.clientHeight;
    const d = Math.min(devicePixelRatio || 1, 2); cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    FOC = Math.min(W, H * 1.6) * .85; anchor(); buildCam();
  };
  resize(); addEventListener('resize', () => { resize(); draw(performance.now()); });

  const tl = MX.master(host, { onUpdate: p => { P = p; draw(performance.now()); }, click: true });
  tl.to(sp.chars, { y: -5, rotation: 8, duration: .03, ease: 'jiggle', stagger: .002 }, .05);
  E.forEach((e, i) => {
    if (e.story) {
      tl.to(e, { dr: 1, duration: e.t1 - e.t0, ease: 'power1.inOut' }, e.t0);
      tl.to(e, { tight: 1, duration: .02, ease: 'power2.out' }, e.t1 - .005);
      tl.call(() => { if (MX.dir(tl) > 0) e.vib0 = performance.now(); }, null, e.t1 + .012);
      const k = knots[e.knot];
      tl.to(k, { autoAlpha: 1, scale: 1, duration: .014, ease: 'back.out(3)' }, e.t1);
      tl.to(k, { scrambleText: { text: knotText[e.knot], chars: '0123456789+=', speed: .7 }, duration: .02 }, e.t1);
      tl.to(k, { autoAlpha: 0, duration: .02 }, e.off);            // the tick leaves with its paper
    } else tl.to(e, { dr: 1, duration: .05, ease: 'power2.inOut' }, .745 + (i - 3) * .011);
  });
  tl.to(S3, { web: 1, duration: .06, ease: 'power2.inOut' }, .72);
  MX.finish(tl, 1);
  MX.state.thread = S3;

  // pointing at a line of the books lights its threads; otherwise a spotlight walks the lines
  const point = e => {
    if (S3.web < .95) return;
    lastPtr = performance.now(); let best = null, bd = 70;
    KEYS.forEach(k => {
      const r = $(`[data-k=${k}]`, N3.st.el).getBoundingClientRect();
      const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
      if (d < bd) { bd = d; best = k; }
    });
    hovering = !!best; if (best) hot = best;
  };
  for (const on of ['pointermove', 'pointerdown']) stage.addEventListener(on, point, { passive: true });
  // at rest nothing moves, so nothing is drawn
  gsap.ticker.add(() => { if (!RM && P > 0 && MX.onScreen(host)) draw(performance.now()); });

  function curvePts(e, upto, now) {
    const [ax, ay, az] = e.A, [bx, by, bz] = e.B, L = Math.hypot(bx - ax, by - ay, bz - az);
    let sag = L * (e.story ? .2 * (1 - e.tight) + .03 : .06);
    if (e.vib0) { const tt = (now - e.vib0) / 1000; if (tt < 2.6) sag += 28 * Math.exp(-3 * tt) * Math.sin(tt * 26); }
    const mx = (ax + bx) / 2, my = (ay + by) / 2 + sag, mz = (az + bz) / 2;
    const cx = 2 * mx - (ax + bx) / 2, cy = 2 * my - (ay + by) / 2, cz = 2 * mz - (az + bz) / 2;
    const out = [], n = 34;
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * upto, v = 1 - u;
      const q = proj(v * v * ax + 2 * v * u * cx + u * u * bx, v * v * ay + 2 * v * u * cy + u * u * by, v * v * az + 2 * v * u * cz + u * u * bz);
      if (q.d > 40) out.push(q);
    }
    return out;
  }
  function stroke(pts, w, col) { if (pts.length < 2) return; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke(); }

  function draw(now) {
    cam = camAt(P);
    const web = S3.web >= .95;
    if (web && (!hovering || now - lastPtr > 3000)) hot = KEYS[Math.floor((RM ? 0 : now) / 2400) % KEYS.length];
    const hotNodes = new Set(); if (web) E.forEach(e => { if (e.key === hot) { hotNodes.add(e.na); hotNodes.add(e.nb); } });
    $$('.ln[data-k]', N3.st.el).forEach(l => { l.classList.toggle('dim', S3.web < .5 && l.dataset.k !== 'sales'); l.classList.toggle('hot', web && l.dataset.k === hot); });
    for (const k in N3) {
      const n = N3[k], q = proj(n.p[0], n.p[1], n.p[2]), vis = n.side ? S3.web : k === 'st' ? 1 : MX.seg(P, .03, .13);   // at rest one card stands alone
      if (q.d < 30 || vis <= 0) { n.el.style.visibility = 'hidden'; continue; }
      const fog = MX.clamp((q.d - 110) / 260) * MX.clamp(1 - (q.d - 5200) / 1500);
      n.el.style.visibility = 'visible';
      n.el.style.opacity = (fog * vis * (web && !hotNodes.has(k) ? .4 : 1)).toFixed(3);
      n.el.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) scale(${q.s.toFixed(4)})`;
      n.el.style.zIndex = String(100000 - (q.d | 0));
    }
    // each knot sits just right of the card it ties to, level with the line; if there is no room, above the card
    E.filter(e => e.story).forEach(e => {
      const n = N3[e.nb], k = knots[e.knot], q = proj(...e.B), o = proj(n.p[0], n.p[1], n.p[2]);
      const right = o.x + n.el.offsetWidth * o.s + 14, kw = k.offsetWidth;
      if (right + kw < W - 10) gsap.set(k, { x: right, y: q.y - k.offsetHeight / 2 });
      else gsap.set(k, { x: MX.clamp(o.x + n.el.offsetWidth * o.s / 2 - kw / 2, 10, W - kw - 10), y: Math.max(96, o.y - k.offsetHeight - 12) });
    });
    // the threads
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    E.forEach(e => {
      if (e.dr <= 0) return;
      const pts = curvePts(e, e.dr, now);
      const on = !web || e.key === hot, m = on ? 1 : .2, w = web && on ? 1.4 : 1;
      ctx.shadowColor = `rgba(${TC.glow},.9)`; ctx.shadowBlur = 16 * m;
      stroke(pts, 6 * w, `rgba(${TC.glow},${TC.alpha * m})`);
      ctx.shadowBlur = 0;
      stroke(pts, 2.1 * w, `rgba(${TC.core},${.95 * m})`);
      // the needle at the leading end while drawing
      if (e.dr < 1 && pts.length) { const h = pts[pts.length - 1]; ctx.fillStyle = TC.head; ctx.beginPath(); ctx.arc(h.x, h.y, 4.5, 0, 6.2832); ctx.fill(); }
      // light pulses run from the number back to the paper
      if (!RM && e.dr >= .999 && pts.length > 2) for (let j = 0; j < 2; j++) {
        const u = ((now / 1000) * .32 * e.sp + e.ph + j * .5) % 1, q = pts[Math.min(pts.length - 1, Math.round(u * (pts.length - 1)))];
        const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, 11 * w);
        g.addColorStop(0, `rgba(${TC.pulse},${.95 * m})`); g.addColorStop(1, `rgba(${TC.glow},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, 11 * w, 0, 6.2832); ctx.fill();
      }
    });
    cap(P);
  }
  draw(performance.now());
  // about 17 seconds: time to read each paper, then the web stays for the reader to point at
  MX.play(host, tl, { thing: '.n3', open: 'Follow this number', reopen: false,
    again: () => gsap.fromTo([cv, $('.w3')], { opacity: 0 }, { opacity: 1, duration: .6 }),
    beats: [[0, 0], [.6, .07], [4.1, .27], [9.7, .48], [13.9, .72], [16.9, 1]] });
});
