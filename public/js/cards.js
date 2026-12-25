/* Cards lift a little and carry a soft light that follows the mouse. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = [
    ['.compare', 1], ['.board', 0], ['.flow-wrap', 1], ['.who', 1], ['.frame', 1],
    ['.count', 1], ['.fee', 1], ['.dec-paper', 1]
  ];
  cards.forEach(([sel, lift]) => document.querySelectorAll(sel).forEach(el => {
    const cs = getComputedStyle(el);
    if (cs.position === 'static') el.style.position = 'relative';
    const [r = 0, g = 0, b = 0, a = 1] = (cs.backgroundColor.match(/[\d.]+/g) || []).map(Number), paper = a === 1 && r + g + b > 600;   // solid paper, not a see-through panel: the same boxes in both themes
    const ring = parseFloat(cs.borderTopWidth) === 0;
    el.classList.add('hv'); if (paper) el.classList.add('paper');
    const glow = document.createElement('i'); glow.className = 'hv-glow'; glow.setAttribute('aria-hidden', 'true'); el.appendChild(glow);
    const col = () => getComputedStyle(el).getPropertyValue('--hv-rgb').trim();
    el.addEventListener('pointerenter', () => {
      const c = col();
      el.style.transition = 'transform .35s cubic-bezier(.4,0,.2,1), border-color .35s, box-shadow .35s';
      if (lift && !still) el.style.transform = 'translateY(-5px)';
      if (ring) el.style.boxShadow = `0 0 0 1.5px rgb(${c}), 0 26px 64px -28px rgba(${c},.42)`;
      else { el.style.borderColor = `rgb(${c})`; el.style.boxShadow = `0 26px 64px -28px rgba(${c},.42)`; }
      el.classList.add('on');
    });
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(2) + '%');
      el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(2) + '%');
    }, { passive: true });
    el.addEventListener('pointerleave', () => {
      el.style.transform = ''; el.style.borderColor = ''; el.style.boxShadow = '';
      el.classList.remove('on');
    });
  }));
})();
