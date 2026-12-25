/* Numbers that count up, and the four checks in "One Line, Proved." */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const inr = n => Math.round(n).toLocaleString('en-IN');
  const cu = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cu.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), dur = 1600;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = inr(end * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), {threshold: 0.6});
  document.querySelectorAll('[data-count]').forEach(el => { el.textContent = '0' + (el.dataset.suffix || ''); cu.observe(el); });

  const m = document.getElementById('match');
  if (m) {
    let timers = [];
    const run = () => {
      timers.forEach(clearTimeout); timers = [];
      m.classList.remove('done');
      m.querySelectorAll('.hit').forEach(x => x.classList.remove('hit'));
      [1, 2, 3, 4].forEach((k, i) => timers.push(setTimeout(() => m.querySelectorAll('[data-k="' + k + '"]').forEach(x => x.classList.add('hit')), 600 + i * 650)));
      timers.push(setTimeout(() => m.classList.add('done'), 600 + 4 * 650 + 250));
    };
    const mo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { mo.disconnect(); run(); } }), {threshold: 0.35});
    mo.observe(m);
    m.querySelector('.m-replay').addEventListener('click', run);
  }
})();
