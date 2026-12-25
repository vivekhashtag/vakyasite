/* The security section's switch, and the security page that opens over the site. */
(() => {
  const paper = document.getElementById('sd-paper'), see = [...document.querySelectorAll('#security button[data-see]')];
  const show = v => {
    paper.dataset.see = v; see.forEach(b => b.setAttribute('aria-pressed', b.dataset.see === v));
    paper.querySelectorAll('.sd-id').forEach(s => { s.children[0].setAttribute('aria-hidden', v === 'ai'); s.children[1].hidden = v !== 'ai'; });
  };
  see.forEach(b => b.addEventListener('click', () => show(b.dataset.see))); show('ai');

  const d = document.getElementById('security-page'), HASH = '#security-page', lenis = () => window.MX && window.MX.lenis;
  const open = () => { if (d.open) return; d.showModal(); d.scrollTop = 0; const l = lenis(); if (l) l.stop(); };
  document.querySelectorAll('a[href="' + HASH + '"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(); }));
  document.getElementById('secp-x').addEventListener('click', () => d.close());
  d.addEventListener('close', () => { const l = lenis(); if (l) l.start(); if (location.hash === HASH) history.replaceState(null, '', location.pathname + location.search); });
  if (location.hash === HASH) open();
  addEventListener('hashchange', () => { if (location.hash === HASH) open(); });
})();
