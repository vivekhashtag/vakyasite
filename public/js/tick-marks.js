/* The small tick marks beside figures, and the signature that draws itself. */
(() => {
  /* one tooltip for every tick mark, on hover, focus or tap */
  const tip = document.createElement('div');
  tip.className = 'tm-tip'; tip.setAttribute('role', 'tooltip'); tip.id = 'tm-tip'; document.body.append(tip);
  const open = el => {
    tip.textContent = el.dataset.trace; tip.classList.add('on');
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, vw = document.documentElement.clientWidth;
    const x = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, vw - w - 12));
    tip.style.transform = `translate(${x.toFixed(1)}px,${(r.top > h + 90 ? r.top - h - 8 : r.bottom + 8).toFixed(1)}px)`;
  };
  const shut = () => tip.classList.remove('on');
  const of = e => e.target.closest && e.target.closest('.tm');
  document.addEventListener('pointerover', e => { const t = of(e); if (t) open(t); });
  document.addEventListener('pointerout', e => { if (of(e)) { const a = document.activeElement; a && a.matches('.tm:focus-visible') ? open(a) : shut(); } });
  document.addEventListener('focusin', e => { const t = of(e); if (t) open(t); });
  document.addEventListener('focusout', e => { if (of(e)) shut(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
  addEventListener('scroll', shut, { passive: true });
  /* the signature draws itself once, when it is on screen */
  const s = document.getElementById('sign');
  if (s && document.documentElement.classList.contains('js')) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); s.classList.add('in'); } }), { threshold: .55 });
    io.observe(s);
  }
})();
