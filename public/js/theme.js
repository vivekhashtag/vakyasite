/* The dark and the light theme, and the glow behind the page. */
(() => {
  const root = document.documentElement, meta = document.querySelector('meta[name="theme-color"]'), btn = document.querySelector('.theme-btn');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]rm=1/.test(location.search);
  const cssv = n => getComputedStyle(root).getPropertyValue(n).trim();

  /* the three-questions boxes flash in the theme's green */
  function paintGates() {
    const line = `rgba(${cssv('--chalk-rgb')},.22)`, ok = cssv('--proved-lt');
    document.querySelectorAll('rect.gate').forEach(r => {
      r.setAttribute('stroke', line);
      const a = r.querySelector('animate');
      if (a) a.setAttribute('values', [line, line, ok, line, line].join(';'));
    });
  }

  /* the glows behind the page walk through the theme's four colours as the reader scrolls down */
  const blobs = [...document.querySelectorAll('.pglow i')];
  const rgb3 = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  let glow = [], gq = 0;
  function walkGlow() {
    const p = scrollY / Math.max(1, root.scrollHeight - innerHeight);
    blobs.forEach((b, k) => {
      const s = ((p + k * .27) % 1) * 4, i = Math.floor(s) % 4, t = s - Math.floor(s), a = glow[i], c = glow[(i + 1) % 4];
      b.style.setProperty('--c', `rgb(${a.map((v, j) => Math.round(v + (c[j] - v) * t)).join(',')})`);
    });
  }
  function paintGlow() { glow = ['--gl-1', '--gl-2', '--gl-3', '--gl-4'].map(n => rgb3(cssv(n))); walkGlow(); }
  addEventListener('scroll', () => { if (!gq) gq = requestAnimationFrame(() => { gq = 0; walkGlow(); }); }, { passive: true });

  /* dark or light. The choice is kept for the next visit, and everything that draws with a colour of its own listens to "themechange" */
  function paint() {
    const says = `Switch to the ${root.dataset.theme === 'light' ? 'dark' : 'light'} theme`;
    btn.setAttribute('aria-label', says); btn.title = says;
    meta.setAttribute('content', cssv('--desk')); paintGates(); paintGlow();
  }
  function set(light) {
    root.classList.add('theming');
    if (light) root.dataset.theme = 'light'; else delete root.dataset.theme;
    paint(); document.dispatchEvent(new Event('themechange'));
    void getComputedStyle(document.body).color; root.classList.remove('theming');
  }
  let want = root.dataset.theme === 'light', turn = 0;
  btn.addEventListener('click', () => {
    const light = want = !want, n = ++turn;
    try { localStorage.setItem('vakya-theme', light ? 'light' : 'dark'); } catch (e) {}
    if (still || !document.startViewTransition) { set(light); return; }
    /* the new theme spreads from the button like light from a lamp, with a soft edge */
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty('--tx', x + 'px'); root.style.setProperty('--ty', y + 'px'); root.classList.add('theme-in');
    const v = document.startViewTransition(() => set(light)); let wave;
    v.ready.then(() => { wave = root.animate({ '--tr': ['0px', far / .62 + 'px'] }, { duration: 720, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both', pseudoElement: '::view-transition-new(root)' }); }).catch(() => {});
    v.finished.catch(() => {}).then(() => { if (wave) wave.cancel(); if (n === turn) root.classList.remove('theme-in'); });
  });
  paint();
})();
