/* The Close: at the end of the page the name is ruled in line by line like a ledger page, the peacock
   colours fill it, and a double rule is drawn under it, the way a closed account is ruled off. */
MX.scene('mx-close', (host, R) => {
  const $ = s => R.querySelector(s), ns = 'http://www.w3.org/2000/svg', G = $('#rules'), rules = [];
  for (let y = 40; y < 560; y += 15) {
    const r = document.createElementNS(ns, 'rect');
    r.setAttribute('x', 0); r.setAttribute('y', y); r.setAttribute('width', 1600); r.setAttribute('height', 6); r.setAttribute('fill', 'url(#wmg)');
    G.appendChild(r); rules.push(r);
  }
  const dr = [$('#dr1'), $('#dr2')], tl = MX.master(host);
  gsap.set(rules, { scaleX: 0, transformOrigin: '0% 50%' });
  gsap.set(dr, { drawSVG: '0%' });
  tl.to(rules, { scaleX: 1, duration: .14, ease: 'power2.out', stagger: { amount: .24 } }, .04)
    .to($('#wmfill'), { opacity: 1, duration: .1 }, .4)
    .to(rules, { opacity: 0, duration: .08 }, .46)
    .to(dr[0], { drawSVG: '100%', duration: .09, ease: 'power2.inOut' }, .56)
    .to(dr[1], { drawSVG: '100%', duration: .09, ease: 'power2.inOut' }, .61)
    .fromTo($('.cl-line'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .07 }, .7)
    .fromTo($('.cl-cta'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .07 }, .77);
  MX.finish(tl, 1);
});
