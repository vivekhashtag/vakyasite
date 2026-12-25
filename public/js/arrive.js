/* The header while you scroll, how each part arrives on the screen, and the questions that open and close. */
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const head = document.querySelector('.site-head');
  const scene = document.querySelector('.scene');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY, max = root.scrollHeight - innerHeight;
      head.classList.toggle('scrolled', y > 24);
      head.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
      const hy = y - (scene ? scene.closest('.hero').offsetTop : 0);
      if (!rm && scene && innerWidth > 1100 && hy > -innerHeight && hy < innerHeight * 1.3) scene.style.translate = '0 ' + (Math.max(0, hy) * 0.12).toFixed(1) + 'px';
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, {passive: true}); onScroll();

  const rail = document.querySelector('.nav-rail');
  const glow = rail.querySelector('.nav-glow');
  const links = [...rail.querySelectorAll('a[href^="#"]:not(.rail-cta)')];
  links.forEach(a => a.addEventListener('mouseenter', () => {
    glow.style.width = a.offsetWidth + 'px';
    glow.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    glow.style.opacity = 1;
  }));
  rail.addEventListener('mouseleave', () => { glow.style.opacity = 0; });
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), {rootMargin: '-45% 0px -50% 0px'});
  

  if (rm || !('IntersectionObserver' in window)) return;
  root.classList.add('js');
  document.querySelectorAll('h2.display, .story').forEach(h => {
    let i = 0;
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/([ \t\r\n]+)/).forEach(t => { // a non-breaking space keeps its two words together
          if (!t) return;
          if (/^[ \t\r\n]+$/.test(t)) { f.append(' '); return; }
          const w = document.createElement('span'); w.className = 'w';
          const sp = document.createElement('span'); sp.textContent = t; sp.style.setProperty('--i', i++);
          w.append(sp); f.append(w);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
    walk(h); h.classList.add('rh');
  });
  /* How things arrive (css/pages.css): words rise, lines are ruled, paper is put down, rows follow one another, photos are uncovered.
     Each thing does it once, when it is first seen. This runs only when motion is wanted. */
  document.documentElement.dataset.arm = '';                       // no transitions while the starting places are taken
  const all = s => [...document.querySelectorAll(s)].filter(el => !el.closest('.pg, .panel'));
  const give = (cls, s) => all(s).forEach(el => {
    const kin = [...el.parentElement.children].filter(x => x.matches(s));
    el.classList.add(cls); el.style.setProperty('--d', Math.min(4, Math.max(0, kin.indexOf(el))) * .09 + 's');
  });
  give('rv', '.section .copy, .section .lede, .story-sub, .facts > div, .steps, .shots-tabs, .people-h, .experts, .cta-side');
  give('lay', '.compare, .fee, .count, .dec-paper, .sd-paper, .sign-paper, .ask-paper');
  give('face', '.people .person, .experts .person');
  give('rows', '.sd-list, .faq, .fee-l ul, .tside ul');
  give('tee', '.taccount');
  give('ruled', '.section-rule, .nx');
  document.querySelectorAll('.rows, .byhand ol, .withv').forEach(l => [...l.children].forEach((c, i) => c.style.setProperty('--n', i)));
  document.querySelectorAll('.byhand .cost').forEach(c => c.style.setProperty('--n', 6));
  void document.body.offsetHeight;                                  // every starting place is taken now, with no motion
  delete document.documentElement.dataset.arm;
  const see = (s, share, edge) => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: `0px 0px ${edge}% 0px`, threshold: share });
    document.querySelectorAll(s).forEach(el => io.observe(el));
  };
  see('.rv, .rh, .wr, .face', .08, -10);
  see('.lay, .rows', .14, -6);
  see('.ask-paper', 0, 0);                                         // the form comes in as soon as any of it can be seen
  see('.tee', .3, 0);
  see('.ruled', 0, -8);
  const cmp = document.querySelector('.compare'); if (cmp) cmp.querySelector('.seg').addEventListener('click', () => cmp.classList.add('used'), true);

  /* a question opens and closes softly; the page below it follows */
  const faq = document.querySelector('.faq');
  if (faq && faq.animate) faq.addEventListener('click', e => {
    const sum = e.target.closest('summary'); if (!sum) return;
    e.preventDefault();
    const d = sum.parentElement, now = d.offsetHeight, opening = !d.open || d._closing; let to;
    if (d._run) d._run.cancel();
    if (opening) { d.open = true; d._closing = false; to = d.offsetHeight; } else { d._closing = true; to = sum.offsetHeight + (now - d.clientHeight); }
    sum.querySelector('svg').style.transform = opening ? '' : 'none';
    d._run = d.animate({ height: [now + 'px', to + 'px'] }, { duration: opening ? 480 : 340, easing: 'cubic-bezier(.16,.84,.3,1)' });
    const text = d.querySelector('p'); if (opening) text.animate({ opacity: [0, 1], transform: ['translateY(-6px)', 'none'] }, { duration: 520, easing: 'ease-out' });
    d._run.onfinish = () => { d._run = null; if (d._closing) { d.open = false; d._closing = false; } sum.querySelector('svg').style.transform = ''; if (window.ScrollTrigger) ScrollTrigger.refresh(); };
  });
})();
