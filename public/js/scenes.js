/* Books by Vakya, motion scenes: shared core.
   Each scene lives in a <section class="mx"> with its own shadow root, so the site's styles and the
   scene's styles never meet. GSAP rules followed (greensock/gsap-skills): ScrollTriggers on top-level
   timelines only, created top to bottom; transforms and opacity only; quickTo for pointer followers. */
(() => {
  const hosts = [...document.querySelectorAll('section.mx')];
  // browsers without declarative shadow DOM: attach the template by hand
  hosts.forEach(h => {
    if (h.shadowRoot) return;
    const t = h.querySelector('template[shadowrootmode]');
    if (t) { h.attachShadow({ mode: 'open' }).appendChild(t.content); t.remove(); }
  });
  const libs = window.gsap && window.ScrollTrigger && window.SplitText && window.ScrambleTextPlugin && window.DrawSVGPlugin && window.MorphSVGPlugin;
  if (!libs) { hosts.forEach(h => h.classList.add('off')); window.MX = { off: true, scene() {}, start() {} }; return; }

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]rm=1/.test(location.search);
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MorphSVGPlugin, ScrambleTextPlugin, CustomEase, CustomWiggle);
  CustomWiggle.create('shake', { wiggles: 11, type: 'easeOut' });
  CustomWiggle.create('rattle', { wiggles: 16, type: 'uniform' });
  CustomWiggle.create('jiggle', { wiggles: 6, type: 'easeOut' });

  const MX = { RM, FINE, masters: {}, state: {}, lenis: null, ready: false, list: [] };
  MX.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  MX.seg = (p, a, b) => MX.clamp((p - a) / (b - a));
  MX.ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  MX.lerp = (a, b, t) => a + (b - a) * t;
  MX.inr = n => Math.round(n).toLocaleString('en-IN') + '.00';
  MX.dir = tl => (RM ? 0 : tl.scrollTrigger ? tl.scrollTrigger.direction : 1); // no bursts or shakes in reduced motion
  MX.scene = (id, fn) => MX.list.push([id, fn]);

  /* the theme's colours, read from the site's own tokens, as "r,g,b" */
  const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(','); };
  MX.col = name => {
    const cs = getComputedStyle(document.documentElement);
    const rgb = cs.getPropertyValue('--' + name + '-rgb').trim();
    if (rgb) return rgb.replace(/\s+/g, '');
    const v = cs.getPropertyValue('--' + name).trim();
    return v.startsWith('#') ? hex(v) : '128,128,128';
  };
  MX.light = () => { const [r, g, b] = MX.col('desk').split(',').map(Number); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > .55; };
  MX.onTheme = fn => document.addEventListener('themechange', () => fn());

  /* one master timeline per scene, normalised to a duration of 1. It follows the scroll, unless the scene is a short
     show of its own (click: true): that one holds nothing, and MX.play runs it */
  MX.master = (host, { onUpdate, click = false } = {}) => {
    const bar = host.shadowRoot.querySelector('.bar');
    const tl = gsap.timeline({
      defaults: { ease: 'none' }, paused: RM || click,
      onUpdate() { if (bar) bar.style.transform = `scaleX(${this.progress()})`; onUpdate && onUpdate(Math.min(1, this.time())); },
      scrollTrigger: RM || click ? undefined : { trigger: host, start: host.id === 'mx-close' ? 'top 66%' : 'top top', end: 'bottom bottom', scrub: .7, invalidateOnRefresh: true }
    });
    MX.masters[host.id] = tl;
    // after a resize the timeline is measured again without telling the scene, so tell it: words and camera must match
    let size = '';
    const fit = () => {
      if (!host.getClientRects().length) return;
      const was = size; size = innerWidth + ' ' + innerHeight;
      if (click && was && was !== size) { const p = tl.progress(); tl.progress(0, true).invalidate().progress(p, true); }
      onUpdate(Math.min(1, tl.time()));
    };
    if (!RM && onUpdate) ScrollTrigger.addEventListener('refresh', () => requestAnimationFrame(fit));
    return tl;
  };
  const stills = [];
  MX.finish = (tl, still = 1) => { tl.set({}, {}, 1); if (RM) stills.push([tl, still]); };

  /* A short show. It rests until the picture, or its button, is clicked; then it plays to the end by itself while the
     page stays free to scroll. A click pauses it, another goes on; out of sight it waits.
     beats: [second, place in the timeline] pairs, joined by a smooth curve that never runs backwards */
  const pace = pts => {
    const n = pts.length - 1, h = [], d = [], m = Array(n + 1).fill(0);
    for (let i = 0; i < n; i++) { h[i] = pts[i + 1][0] - pts[i][0]; d[i] = (pts[i + 1][1] - pts[i][1]) / h[i]; }
    for (let i = 1; i < n; i++) m[i] = 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]);
    return t => {
      let i = 0; while (i < n - 1 && t > pts[i + 1][0]) i++;
      const u = MX.clamp((t - pts[i][0]) / h[i]), v = 1 - u;
      return v * v * (1 + 2 * u) * pts[i][1] + u * v * v * h[i] * m[i] + u * u * (3 - 2 * u) * pts[i + 1][1] - u * u * v * h[i] * m[i + 1];
    };
  };
  const PLAY = '<path d="M6 3.6v12.8L16.4 10z" fill="currentColor"/>', WAIT = '<path d="M5.6 4h3v12h-3zM11.4 4h3v12h-3z" fill="currentColor"/>',
    AGAIN = '<path d="M15.6 7.2A6.2 6.2 0 1 0 16.2 10M15.9 3.4v4h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  MX.play = (host, tl, { thing, open, beats, reopen = true, again }) => {
    if (RM) return;
    const R = host.shadowRoot, stage = R.querySelector('.stage'), btn = document.createElement('button'), place = pace(beats), end = beats[beats.length - 1][0];
    const FACE = { rest: [PLAY, open], on: [WAIT, 'Pause'], held: [PLAY, 'Continue'], end: [AGAIN, 'Play again'] };
    let state, t = 0, seen = false, later;
    const face = () => { btn.innerHTML = `<i aria-hidden="true"><svg viewBox="0 0 20 20">${FACE[state][0]}</svg></i>${FACE[state][1]}`; };
    // the button fades out with its old words, so the new ones never flash
    const set = s => { state = s; host.dataset.play = s; clearTimeout(later); if (s === 'on') later = setTimeout(face, 220); else face(); };
    const press = () => {
      if (state === 'on') { set('held'); return; }
      if (state === 'end') { t = 0; tl.progress(0, true); if (again) again(); }
      set('on');
      // bring the whole picture into view
      const r = stage.getBoundingClientRect(), off = r.top + r.height / 2 - innerHeight / 2;
      if (Math.abs(off) > 4 && MX.lenis) MX.lenis.scrollTo(scrollY + off, { duration: 1, easing: MX.ease });
    };
    btn.type = 'button'; btn.className = 'go'; btn.addEventListener('click', press); stage.append(btn);
    R.addEventListener('click', e => { if (e.target.closest(thing) && (reopen || state !== 'end')) press(); });
    new IntersectionObserver(es => { seen = es[es.length - 1].intersectionRatio >= .35; }, { threshold: [0, .35] }).observe(stage);
    // small steps only: after a long stop (another window, a sleeping laptop) it goes on from where it was
    gsap.ticker.add((now, dt) => {
      if (state !== 'on' || !seen) return;
      t = Math.min(end, t + Math.min(dt, 50) / 1000); tl.progress(place(t));
      if (t === end) set('end');
    });
    set('rest');
  };

  /* is the scene on screen? scenes skip their per-frame work when it is not */
  MX.onScreen = host => { const r = host.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

  /* captions: words rise out of a mask each time the text changes */
  MX.captioner = (el, list) => {
    let cur = null, split = null, tw = null;
    return p => {
      let t = '';
      for (const [a, b, s] of list) if (p >= a && p < b) { t = s; break; }
      if (t === cur) return;
      cur = t;
      if (tw) tw.kill();
      if (split) { split.revert(); split = null; }
      if (!t) { gsap.to(el, { autoAlpha: 0, duration: .25, overwrite: true }); return; }
      el.innerHTML = t;
      gsap.to(el, { autoAlpha: 1, duration: .2, overwrite: true });
      if (RM) return;
      split = SplitText.create(el, { type: 'words', mask: 'words' });
      tw = gsap.from(split.words, { yPercent: 115, duration: .55, stagger: .022, ease: 'power3.out' });
    };
  };

  /* particle canvas: ink drops, splats, dust, shock rings */
  class FX {
    constructor(cv) {
      this.cv = cv; this.c = cv.getContext('2d'); this.p = []; this.dirty = false;
      this.size(); addEventListener('resize', () => this.size());
      gsap.ticker.add((t, dt) => this.tick(dt));
    }
    size() {
      const d = Math.min(devicePixelRatio || 1, 2);
      this.w = this.cv.clientWidth || innerWidth; this.h = this.cv.clientHeight || innerHeight;
      this.cv.width = this.w * d; this.cv.height = this.h * d; this.c.setTransform(d, 0, 0, d, 0, 0);
    }
    add(o) { if (RM) return; this.p.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 1, life: 1, age: 0, r: 2, col: MX.col('ink'), a: 1, ring: 0, wob: 0, seed: Math.random() * 9 }, o)); }
    dust(r, n, col = MX.col('manila-3')) {
      for (let i = 0; i < n; i++) this.add({
        x: r.left + Math.random() * r.width, y: r.top + Math.random() * r.height,
        vx: 20 + Math.random() * 70, vy: -20 - Math.random() * 60, wob: 160, g: -12,
        life: 1.1 + Math.random() * 1.3, r: .8 + Math.random() * 1.8, col, a: .9
      });
    }
    burst(x, y, n, col, speed = 500, g = 300) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.2832, v = speed * (.3 + Math.random() * .7);
        this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: .93, g, life: .5 + Math.random() * .7, r: 1 + Math.random() * 2.8, col, a: .95 });
      }
    }
    tick(dt) {
      const c = this.c;
      if (!this.p.length) { if (this.dirty) { c.clearRect(0, 0, this.w, this.h); this.dirty = false; } return; }
      this.dirty = true; c.clearRect(0, 0, this.w, this.h);
      const s = Math.min(dt, 50) / 1000, off = this.cv.getBoundingClientRect();
      for (let i = this.p.length - 1; i >= 0; i--) {
        const q = this.p[i]; q.age += s;
        if (q.age >= q.life) { this.p.splice(i, 1); continue; }
        q.vx *= q.drag; q.vy = q.vy * q.drag + q.g * s;
        if (q.wob) { q.vx += Math.sin(q.age * 5 + q.seed) * q.wob * s; q.vy += Math.cos(q.age * 4 + q.seed) * q.wob * .5 * s; }
        q.x += q.vx * s; q.y += q.vy * s;
        const k = 1 - q.age / q.life, x = q.x - off.left, y = q.y - off.top;
        if (q.ring) {
          c.strokeStyle = `rgba(${q.col},${q.a * k})`; c.lineWidth = 3.5 * k + .5;
          c.beginPath(); c.arc(x, y, q.r + q.ring * (1 - k * k), 0, 6.2832); c.stroke();
        } else {
          c.fillStyle = `rgba(${q.col},${q.a * k})`;
          c.beginPath(); c.arc(x, y, q.r * (.45 + .55 * k), 0, 6.2832); c.fill();
        }
      }
    }
  }
  MX.FX = FX;

  const pad = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  MX.to = (el, smoothly = true) => {
    const off = el.classList.contains('hero') ? 0 : -pad();
    const lo = off + pad(); // Lenis already leaves the page's scroll-padding free, so it is not taken off twice
    if (MX.lenis) MX.lenis.scrollTo(el, smoothly ? { offset: lo, duration: 1.4 } : { offset: lo, immediate: true, force: true });
    else scrollTo({ top: el.getBoundingClientRect().top + scrollY + off, behavior: smoothly && !RM ? 'smooth' : 'auto' });
  };

  /* jump straight to a point in a scene (for checking frames) */
  MX.go = (id, p = 0) => {
    const tl = MX.masters[id], st = tl && tl.scrollTrigger;
    if (!st) return;
    const y = st.start + (st.end - st.start) * p;
    if (MX.lenis) MX.lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
    ScrollTrigger.update();
    ScrollTrigger.getAll().forEach(t => { const tw = t.getTween && t.getTween(); if (tw) tw.progress(1); });
  };

  function smooth() {
    if (RM) return;
    document.documentElement.style.scrollBehavior = 'auto'; // Lenis does the smoothing now
    const lenis = new Lenis({ lerp: .1, wheelMultiplier: .9 });
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const id = decodeURIComponent(a.getAttribute('href').slice(1));
      const el = id && id !== 'top' ? document.getElementById(id) : null;
      if (id && id !== 'top' && !el) return;
      e.preventDefault();
      if (el) MX.to(el); else lenis.scrollTo(0, { duration: 1.4 });
      history.pushState(null, '', '#' + id);
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    MX.lenis = lenis;
  }

  /* wait for each scene's own stylesheet, or sizes measured at start would be wrong */
  const sheets = () => Promise.all(hosts.map(h => [...h.shadowRoot.querySelectorAll('link[rel=stylesheet]')].map(l => l.sheet ? 0 : new Promise(r => { l.addEventListener('load', r, { once: true }); l.addEventListener('error', r, { once: true }); setTimeout(r, 4000); }))).flat());

  // keep the reader's place on reload: restore it only after every timeline exists
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  addEventListener('pagehide', () => { try { sessionStorage.setItem('mx-y', String(Math.round(scrollY))); } catch (e) {} });

  const built = new Set(), open = h => h.getClientRects().length > 0;
  MX.pages = () => {
    MX.list.forEach(([id, fn]) => { const h = document.getElementById(id); if (!h || !h.shadowRoot || built.has(id) || !open(h)) return; built.add(id); try { fn(h, h.shadowRoot); } catch (e) { console.error('Scene ' + id + ':', e); } });
    stills.splice(0).forEach(([tl, t]) => tl.time(t));
    hosts.forEach(h => { const st = MX.masters[h.id] && MX.masters[h.id].scrollTrigger; if (st) { if (open(h)) st.enable(false, false); else st.disable(false); } });
    if (MX.lenis) MX.lenis.resize();
    ScrollTrigger.refresh();
  };
  /* land at once, without playing a scene on the way */
  MX.settle = () => { ScrollTrigger.update(); ScrollTrigger.getAll().forEach(t => { const tw = t.getTween && t.getTween(); if (tw) tw.progress(1); }); };

  MX.start = async () => {
    await Promise.all([document.fonts ? document.fonts.ready : 0, sheets()]);
    const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    const back = nav && (nav.type === 'reload' || nav.type === 'back_forward');
    let y = 0; try { y = +sessionStorage.getItem('mx-y') || 0; } catch (e) {}
    smooth();
    hosts.forEach(h => { if (RM) h.classList.add('rm'); });
    MX.pages();
    const none = [];
    none.forEach(([id, fn]) => { const h = document.getElementById(id); if (h && h.shadowRoot) { try { fn(h, h.shadowRoot); } catch (e) { console.error('Scene ' + id + ':', e); } } });
    hosts.forEach(h => {
      const skip = h.shadowRoot.querySelector('.skip'), next = h.nextElementSibling;
      if (skip && next) skip.addEventListener('click', () => MX.to(next));
    });
    ScrollTrigger.refresh();
    MX.ready = true;
    VP.land(back ? y : 0);
  };

  window.MX = MX;
  // classic scripts at the end of the body all run before DOMContentLoaded, so every scene has registered by then
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => MX.start()); else setTimeout(() => MX.start());
})();
