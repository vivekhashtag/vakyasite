/* The same soft light, painted into the letters. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const R = 170, SKIP = '.still,.two,.pl-stage,.pl-bar,.block,.op,.film,.ask-paper,.tm,.tm-tip,.site-head,svg,button,.btn,.stamp,script,style,noscript,textarea,select,option,.mc b,tr.held td';

  /* which text can take the light: plain text only (no boxes, icons, dots or underlines that use the text colour),
     and not the green proved / copper held status text, which keeps its meaning */
  function setup(el) {
    const cs = getComputedStyle(el);
    let md = '';
    if (el._bad === undefined) el._bad = (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && !el.classList.contains('lt')) ||
      (cs.backgroundImage !== 'none' && !el.classList.contains('lt')) ||
      cs.textDecorationLine !== 'none' || !!el.querySelector('svg,img') ||
      getComputedStyle(el, '::before').content !== 'none' || getComputedStyle(el, '::after').content !== 'none';
    if (!el._bad) {
      const m = (cs.color.match(/[\d.]+/g) || [255, 255, 255]).slice(0, 3).map(v => v / 255);
      const mx = Math.max(...m), mn = Math.min(...m), l = (mx + mn) / 2;
      const sat = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
      if (!(sat > .45 && l > .22 && l < .8)) {
        md = (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) < .5 ? 'l' : 'd';
        el.style.setProperty('--oc', cs.color);
      }
    }
    return (el._lm = md);
  }

  let items = [], dirty = true;
  function collect() {
    const seen = new Set(), list = [];
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.parentElement && /\S/.test(n.nodeValue) && !n.parentElement.closest(SKIP)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    while (tw.nextNode()) seen.add(tw.currentNode.parentElement);
    const sx = scrollX, sy = scrollY;
    seen.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      const md = setup(el);
      if (md) list.push({ el, md, x: r.left + sx, y: r.top + sy, w: r.width, h: r.height });
    });
    items = list; dirty = false;
  }

  const lit = new Set();
  let mx = -1e4, my = -1e4, raf = 0;
  function frame() {
    raf = 0;
    if (dirty) collect();
    const sx = scrollX, sy = scrollY, now = new Set();
    if (mx > -1e3) for (const it of items) {
      const cx = mx + sx, cy = my + sy;
      if (cx < it.x - R - 40 || cx > it.x + it.w + R + 40 || cy < it.y - R - 40 || cy > it.y + it.h + R + 40) continue;
      const r = it.el.getBoundingClientRect();
      if (mx < r.left - R || mx > r.right + R || my < r.top - R || my > r.bottom + R) continue;
      const el = it.el;
      clearTimeout(el._lt);
      el.style.setProperty('--lx', (mx - r.left).toFixed(1) + 'px');
      el.style.setProperty('--ly', (my - r.top).toFixed(1) + 'px');
      el.classList.add('lt', it.md, 'on');
      now.add(el);
    }
    lit.forEach(el => {
      if (now.has(el)) return;
      el.classList.remove('on'); lit.delete(el);
      el._lt = setTimeout(() => el.classList.remove('lt', 'd', 'l'), 420);
    });
    now.forEach(el => lit.add(el));
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; kick(); }, { passive: true });
  document.addEventListener('pointerleave', () => { mx = -1e4; kick(); });
  addEventListener('blur', () => { mx = -1e4; kick(); });
  let st; addEventListener('scroll', () => { kick(); clearTimeout(st); st = setTimeout(() => { dirty = true; kick(); }, 250); }, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { dirty = true; }, 150); });
  addEventListener('click', () => setTimeout(() => { dirty = true; kick(); }, 450));
  addEventListener('load', () => { dirty = true; });
  if (document.fonts) document.fonts.ready.then(() => { dirty = true; });
  /* the other theme has other text colours, so read them again */
  document.addEventListener('themechange', () => {
    document.querySelectorAll('.lt').forEach(el => el.classList.remove('lt', 'd', 'l', 'on'));
    items.forEach(it => it.el.style.removeProperty('--oc'));
    lit.clear(); dirty = true;
  });
})();
