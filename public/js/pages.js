/* Tab by tab, and the pages lie side by side: a page to the right comes in from the right, a page to the left from the left.
   The address remembers the page (#team), so a page can be sent as a link, and the browser's back button works. */
(() => {
  const PAGES = {"home": "Books by Vakya | Books You Can Sign", "how-it-works": "How It Works | Books by Vakya", "proof-and-security": "Proof and Security | Books by Vakya", "pricing": "Pricing | Books by Vakya", "team": "Team | Books by Vakya", "request-a-demo": "Request a Demo | Books by Vakya"}, PARTS = {"p-what": "home", "p-for-me": "home", "story": "home", "mx-close": "home", "p-how": "how-it-works", "problem": "how-it-works", "flow": "how-it-works", "decoder": "how-it-works", "messages": "how-it-works", "mx-book": "how-it-works", "workflow": "how-it-works", "product": "how-it-works", "mx-thread": "proof-and-security", "proof": "proof-and-security", "p-safe": "proof-and-security", "security": "proof-and-security", "p-worth": "pricing", "faq": "pricing", "dpdp": "proof-and-security", "match": "how-it-works"}, SEC = 'security-page', ORDER = Object.keys(PAGES);
  const root = document.documentElement, main = document.getElementById('main'), links = [...document.querySelectorAll('.nav-rail a[href^="#"], .nav-cta')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]rm=1/.test(location.search);
  const mx = () => window.MX && !MX.off && MX.ready ? MX : null, here = () => decodeURIComponent(location.hash.slice(1));
  const pageOf = id => !id || id === 'top' ? 'home' : PAGES[id] ? id : PARTS[id];
  const jump = y => { const m = mx(); if (m && m.lenis) { m.lenis.resize(); m.lenis.scrollTo(y, { immediate: true, force: true }); } else scrollTo({ top: y, behavior: 'instant' }); };
  const tell = (what, page) => document.dispatchEvent(new CustomEvent('vp:' + what, { detail: page }));   // the pictures and the small motion listen to this

  const mark = page => {
    links.forEach(a => { const on = a.getAttribute('href') === '#' + page; a.classList.toggle('active', on && !a.matches('.nav-cta')); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.title = PAGES[page];
  };
  /* swap the page; its scenes are built the first time it opens, because hidden things have no size */
  const swap = page => {
    document.querySelectorAll('video').forEach(v => { if (!v.paused) v.pause(); });
    root.dataset.page = page; mark(page); jump(0);
    const m = mx(); if (m) m.pages();
    tell('open', page);
    dispatchEvent(new Event('resize'));
  };
  /* the open page moves off a little, the new one is set up unseen, then it slides in from its own side */
  const EASE = 'cubic-bezier(.16,.84,.3,1)', sheets = [main, document.getElementById('mx-close')];
  let turn = 0, moving = [];
  const move = (from, to, o) => { const a = sheets.map(e => e.animate([from, to], { fill: 'forwards', ...o })); moving.push(...a); return a[0].finished; };
  const rest = n => { if (n === turn) moving.splice(0).forEach(a => a.cancel()); };
  const show = (page, then = () => {}) => {
    const n = ++turn, was = root.dataset.page;
    if (was === page) {
      if (moving.length) { const now = getComputedStyle(main); mark(page); move({ opacity: now.opacity, transform: now.transform }, { opacity: 1, transform: 'none' }, { duration: 420, easing: EASE }).then(() => rest(n)).catch(() => {}); }   // it was leaving and is wanted again: it comes back from where it is
      then(false); return;
    }
    tell('leave', was);
    if (still || !main.animate) { swap(page); then(true); return; }
    const dir = ORDER.indexOf(page) > ORDER.indexOf(was) ? 1 : -1, now = getComputedStyle(main);
    mark(page);
    move({ opacity: now.opacity, transform: now.transform }, { opacity: 0, transform: `translateX(${-34 * dir}px)` }, { duration: 200, easing: 'ease-in' }).then(() => {
      if (n !== turn) return;                                      // another tab was pressed meanwhile: that one takes over
      swap(page); then(true);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        move({ opacity: 0, transform: `translateX(${60 * dir}px)` }, { opacity: 1, transform: 'none' }, { duration: 660, easing: EASE }).then(() => rest(n)).catch(() => {});
      }));
    }).catch(() => {});
  };
  const place = (id, changed) => {
    const el = PARTS[id] && document.getElementById(id), m = mx();
    if (el) { if (m) m.to(el, !changed); else el.scrollIntoView({ behavior: changed ? 'instant' : 'auto' }); }
    else if (changed) jump(0);
    else if (m && m.lenis) m.lenis.scrollTo(0, { duration: 1 }); else scrollTo(0, 0);
    if (changed && m) m.settle();
    dispatchEvent(new Event('scroll'));
  };

  /* each step in the history keeps its own place on the page */
  let t; const keep = () => { clearTimeout(t); try { history.replaceState({ y: Math.round(scrollY) }, ''); } catch (e) {} };
  addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(keep, 300); }, { passive: true });

  document.addEventListener('click', e => {
    const t = e.composedPath()[0], a = t.closest && t.closest('a[href^="#"]');                 // composedPath: the closing scene keeps its button in a shadow root
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = decodeURIComponent(a.getAttribute('href').slice(1)), page = id === SEC ? null : pageOf(id);
    if (!page) return;
    e.preventDefault(); keep();
    if (here() !== id) history.pushState({ y: 0 }, '', '#' + id);
    show(page, changed => { place(id, changed); if (changed) main.focus({ preventScroll: true }); });
  }, true);
  addEventListener('popstate', e => {
    clearTimeout(t); const id = here(), page = id === SEC ? null : pageOf(id); if (!page) return;
    const y = e.state && e.state.y;
    show(page, changed => { if (y == null) place(id, changed); else { jump(y); const m = mx(); if (m) m.settle(); dispatchEvent(new Event('scroll')); } });
  });

  /* called once by the scenes' core when everything is ready: y is the reader's place before a reload */
  window.VP = { show(page) { if (root.dataset.page !== page) swap(page); }, pageOf, land(y) { const id = here(); if (y) { jump(y); mx() && mx().settle(); } else if (PARTS[id]) place(id, true); setTimeout(() => delete root.dataset.landing, 400); tell('ready', root.dataset.page); } };
  main.tabIndex = -1; mark(root.dataset.page);
  addEventListener('DOMContentLoaded', () => { if (!window.MX || MX.off) { delete root.dataset.open; VP.land(0); } });
})();
