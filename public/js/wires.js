/* The thin lines that join one thing to another, the sliding marks in the menu and the switches, and the two product screens. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  let uid = 0;
  const box = (el, ref) => { const r = el.getBoundingClientRect(), b = ref.getBoundingClientRect(); return {l: r.left - b.left, r: r.right - b.left, t: r.top - b.top, b: r.bottom - b.top, w: r.width, h: r.height, cx: r.left + r.width / 2 - b.left, cy: r.top + r.height / 2 - b.top}; };
  const f = n => n.toFixed(1);
  const route = (pts, rad) => {
    const p = pts.filter((q, i) => !i || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > .5);
    let d = 'M' + f(p[0][0]) + ' ' + f(p[0][1]);
    for (let i = 1; i < p.length - 1; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i], [x2, y2] = p[i + 1];
      const d1 = Math.hypot(x1 - x0, y1 - y0), d2 = Math.hypot(x2 - x1, y2 - y1), r = Math.min(rad || 10, d1 / 2, d2 / 2);
      d += ' L' + f(x1 - (x1 - x0) / d1 * r) + ' ' + f(y1 - (y1 - y0) / d1 * r) + ' Q' + f(x1) + ' ' + f(y1) + ' ' + f(x1 + (x2 - x1) / d2 * r) + ' ' + f(y1 + (y2 - y1) / d2 * r);
    }
    const q = p[p.length - 1];
    return d + ' L' + f(q[0]) + ' ' + f(q[1]);
  };
  const mk = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
  const layer = host => {
    let s = host.querySelector(':scope > svg.wires');
    if (!s) { s = mk('svg', {class: 'wires', 'aria-hidden': 'true'}); host.append(s); }
    s.replaceChildren(); return s;
  };
  const wire = (svg, d, kind, dur, delay, end, halo) => {
    const id = 'wz' + (++uid);
    if (halo) svg.append(mk('path', {d, class: 'wz-halo'}));
    svg.append(mk('path', {d, id, class: 'wz ' + kind}));
    if (end) svg.append(mk('circle', {cx: f(end[0]), cy: f(end[1]), r: 3.4, class: 'ez ' + kind}));
    if (reduce) return;
    const c = mk('circle', {r: 4, class: 'pz ' + kind});
    const a = mk('animateMotion', {dur: dur + 's', begin: (-delay) + 's', repeatCount: 'indefinite'});
    const m = mk('mpath', {href: '#' + id}); m.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#' + id);
    a.append(m); c.append(a); svg.append(c);
  };

  /* header: the double rule slides to the section you are reading */
  const rail = document.querySelector('.nav-rail');
  const ind = rail && rail.querySelector('.nav-ind');
  const links = rail ? [...rail.querySelectorAll('a[href^="#"]:not(.rail-cta)')] : [];
  const hero = document.querySelector('.hero');
  function placeInd() {
    if (!ind) return;
    const a = links.find(l => l.classList.contains('active'));
    if (!a || !rail.offsetWidth) { ind.style.opacity = 0; return; }
    const px = parseFloat(getComputedStyle(a).paddingLeft) || 0;
    const first = ind.style.opacity !== '1';
    if (first) ind.style.transition = 'none';
    ind.style.width = (a.offsetWidth - 2 * px) + 'px';
    ind.style.transform = 'translateX(' + (a.offsetLeft + px) + 'px)';
    if (first) { void ind.offsetWidth; ind.style.transition = ''; }
    ind.style.opacity = 1;
  }
  if (ind) {
    new MutationObserver(placeInd).observe(rail, {subtree: true, attributes: true, attributeFilter: ['class']});
    addEventListener('scroll', () => {
      
    }, {passive: true});
  }

  /* segmented controls: a thumb that slides */
  const segs = [...document.querySelectorAll('.seg')];
  const placeThumb = seg => {
    const t = seg.querySelector('.thumb'), b = seg.querySelector('button[aria-pressed="true"]');
    if (!t || !b || !b.offsetWidth) return;
    t.style.width = b.offsetWidth + 'px'; t.style.transform = 'translateX(' + b.offsetLeft + 'px)';
  };
  segs.forEach(seg => {
    const t = document.createElement('span'); t.className = 'thumb'; t.setAttribute('aria-hidden', 'true');
    seg.prepend(t); seg.classList.add('thumbed');
    t.style.transition = 'none'; placeThumb(seg); requestAnimationFrame(() => requestAnimationFrame(() => { t.style.transition = ''; }));
    seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => setTimeout(() => placeThumb(seg), 0)));

    seg.addEventListener('seg-moved', () => placeThumb(seg));
  });

  /* walkthrough */
  const stepsEl = document.querySelector('.steps');
  const tabs = [...stepsEl.querySelectorAll('[role=tab]')];
  const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
  const stepState = () => {
    const k = Math.max(0, tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'));
    stepsEl.style.setProperty('--k', k + 1);
    tabs.forEach((t, j) => t.classList.toggle('done', j < k));
  };

  function docs() {
    const host = document.querySelector('#p1 .fan');
    if (!host || !host.offsetWidth) return;
    const svg = layer(host), n = box(host.querySelector('.reader'), host);
    const sheets = [...host.querySelectorAll('.sheet')];
    sheets.forEach((sh, k) => {
      const b = box(sh, host), tx = n.l + n.w * (.22 + .28 * k), by = n.t - 16 - (sheets.length - 1 - k) * 10;
      wire(svg, route([[b.cx, b.cy], [b.cx, by], [tx, by], [tx, n.t]], 10), 'in', 2.4 + k * .35, k * .8, [tx, n.t]);
    });
  }

  function post() {
    const host = document.querySelector('#p2 .post');
    if (!host || !host.offsetWidth) return;
    const svg = layer(host), led = host.querySelector('.ledger'), L = box(led, host);
    const evs = [...host.querySelectorAll('.ev')];
    if (!evs.length || box(evs[0], host).l < L.r) return;
    const rows = [...led.querySelectorAll('tbody tr')];
    evs.forEach((ev, k) => {
      const all = ev.dataset.rows.split(',');
      all.forEach((ri, j) => {
        const E = box(ev, host), R = box(rows[+ri], host);
        const x1 = E.l, y1 = E.cy + (j - (all.length - 1) / 2) * 8, x2 = L.r, y2 = R.cy, mx = (x1 + x2) / 2;
        wire(svg, `M${f(x1)} ${f(y1)} C ${f(mx)} ${f(y1)}, ${f(mx)} ${f(y2)}, ${f(x2)} ${f(y2)}`, 'ok', 1.9, k * .6 + j * .35, [x2, y2]);
      });
    });
  }

  let traced = false;
  function trace() {
    const p = document.getElementById('p4');
    if (!traced || p.hidden) return;
    const svg = layer(p), T = box(p.querySelector('.panel-text'), p), B = box(p.querySelector('.board'), p);
    if (B.l < T.r) return;
    const row = box(document.getElementById('pl-rev'), p), li = p.querySelector('#trail li'), I = box(li.querySelector('i'), p);
    const rg = document.createRange(); rg.selectNodeContents(li.querySelector('span'));
    const ex = Math.min(T.r, rg.getBoundingClientRect().right - p.getBoundingClientRect().left + 16), gx = (T.r + B.l) / 2;
    wire(svg, route([[row.l + 4, row.cy], [gx, row.cy], [gx, I.cy], [ex, I.cy]], 14), 'ok', 2, 0, [ex, I.cy]);
  }
  document.getElementById('trace-btn').addEventListener('click', () => { traced = true; requestAnimationFrame(trace); });

  const review = document.querySelector('.review');
  document.getElementById('rv-attach').addEventListener('click', () => review.classList.add('is-att'));
  document.getElementById('rv-approve').addEventListener('click', () => review.classList.add('is-ok'));

  const mo = new MutationObserver(() => { stepState(); requestAnimationFrame(() => { docs(); post(); trace(); }); });
  panels.forEach(p => mo.observe(p, {attributes: true, attributeFilter: ['hidden']}));
  stepState();

  /* product screens with callouts */
  const shots = [
    {src: 'assets/product-worklist.webp', name: 'Daily worklist',
     alt: 'Daily worklist showing overdue filings, documents to review and clients needing attention.',
     cap: 'The daily worklist: overdue filings, documents to review and unanswered client questions, across every client.',
     notes: [{x: 3.96, y: 56.8, t: 'Filings that are late, and the fee building up.'},
             {x: 3.96, y: 75.4, t: 'Client questions that hold up the month’s close.'},
             {x: 73.5, y: 56.0, t: 'Every client that needs you today, with the reason.'}]},
    {src: 'assets/product-statements.webp', name: 'Financial statements',
     alt: 'Statements workspace showing a profit and loss report with a previous-year comparison.',
     cap: 'Financial statements built from the journal, compared with last year, with the balances behind each ratio.',
     notes: [{x: 57.4, y: 19.7, t: 'Where the close stands, stage by stage.'},
             {x: 62.4, y: 58.0, t: 'Statements built straight from the journal.'},
             {x: 82.6, y: 63.0, t: 'Each line set against the previous year.'}]}
  ];
  const frame = document.querySelector('.frame');
  const crop = frame.querySelector('.crop'), img = document.getElementById('shot');
  const spots = document.getElementById('spots'), notes = document.getElementById('notes');
  let cur = 0, act = 0, auto = !reduce, inView = false, hovering = false;
  function leader() {
    const svg = layer(frame);
    if (innerWidth <= 760 || crop.classList.contains('swap')) return;
    const sp = spots.children[act], nb = notes.querySelectorAll('button > b')[act];
    if (!sp || !nb) return;
    const S = box(sp, frame), B = box(nb, frame), C = box(crop, frame), ym = C.b + Math.max(8, (B.t - C.b) * .45);
    wire(svg, route([[B.cx, B.t - 2], [B.cx, ym], [S.cx, ym], [S.cx, S.b + 3]], 10), 'in', 1.6, 0, null, true);
  }
  function setAct(k) {
    act = k;
    [...spots.children].forEach((s, j) => s.classList.toggle('on', j === k));
    notes.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === k));
    leader();
  }
  function build(i) {
    spots.replaceChildren(); notes.replaceChildren();
    shots[i].notes.forEach((n, k) => {
      const sp = document.createElement('span');
      sp.className = 'spot'; sp.style.left = n.x + '%'; sp.style.top = n.y + '%'; sp.textContent = k + 1;
      sp.addEventListener('click', () => { auto = false; setAct(k); });
      spots.append(sp);
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.innerHTML = '<b>' + (k + 1) + '</b><span></span>'; b.querySelector('span').textContent = n.t;
      b.addEventListener('click', () => { auto = false; setAct(k); });
      b.addEventListener('mouseenter', () => setAct(k));
      li.append(b); notes.append(li);
    });
    frame.classList.add('annotated');
    setAct(0);
  }
  const shotBtns = [...document.querySelectorAll('.shots-tabs button')];
  shotBtns.forEach(btn => btn.addEventListener('click', () => {
    const i = +btn.dataset.shot;
    shotBtns.forEach(x => x.setAttribute('aria-pressed', x === btn));
    if (i === cur) return;
    cur = i; const s = shots[i];
    crop.classList.add('swap'); layer(frame);
    setTimeout(() => {
      let done = false;
      const fin = () => { if (done) return; done = true; crop.classList.remove('swap'); build(i); setTimeout(leader, 480); };
      img.onload = fin; img.src = s.src; img.alt = s.alt;
      document.getElementById('shot-name').textContent = s.name;
      document.getElementById('shot-cap').textContent = s.cap;
      if (img.complete) fin();
      setTimeout(fin, 1200);
    }, reduce ? 0 : 230);
  }));
  build(0);
  notes.addEventListener('mouseleave', () => { hovering = false; });
  frame.addEventListener('mouseenter', () => { hovering = true; });
  frame.addEventListener('mouseleave', () => { hovering = false; });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => {
    inView = e.isIntersecting; if (inView) setTimeout(leader, 1300);
  }), {threshold: .3}).observe(frame);
  setInterval(() => {
    if (auto && inView && !hovering && !document.hidden && !crop.classList.contains('swap')) setAct((act + 1) % shots[cur].notes.length);
  }, 3800);

  /* redraw on layout changes */
  const all = () => { docs(); post(); trace(); leader(); segs.forEach(placeThumb); placeInd(); };
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(all, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
  addEventListener('load', all);
  all();
})();
