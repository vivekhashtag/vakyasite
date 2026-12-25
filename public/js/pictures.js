(() => {
/* Shared tools for the new pictures. */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]rm=1/.test(location.search);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => (n < 0 ? '\u2212' : '') + Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = n => Math.round(n).toLocaleString('en-IN');
const TALL = matchMedia('(max-width:700px), (max-width:900px) and (orientation:portrait)');   // phones, and tablets held upright: the bigger drawings
const STEPS = window.STEPS = {};                                    // each picture's handle, for checking frames
const LIBS = !!(window.gsap && window.DrawSVGPlugin && window.ScrambleTextPlugin && window.CustomEase);
/* The pictures have their own pace. It is set here and not for the whole page, so the other scenes keep theirs. */
const gsap = LIBS ? (() => {
  const G = window.gsap, D = { ease: 'settle', duration: .7 }, own = v => ({ ...D, ...v });
  return Object.assign(Object.create(G), {
    to: (t, v) => G.to(t, own(v)), from: (t, v) => G.from(t, own(v)), fromTo: (t, a, b) => G.fromTo(t, a, own(b)), quickTo: (t, p, v) => G.quickTo(t, p, own(v)),
    timeline: (v = {}) => G.timeline({ ...v, defaults: own(v.defaults) }),
  });
})() : null;
if (LIBS) {
  gsap.registerPlugin(DrawSVGPlugin, ScrambleTextPlugin, CustomEase);
  CustomEase.create('settle', 'M0,0 C.16,.84 .3,1 1,1');           // quick to arrive, slow to stop
  CustomEase.create('glide', 'M0,0 C.62,.04 .22,1 1,1');            // a sheet of paper pushed across a desk
  CustomEase.create('thump', 'M0,0 C.5,0 .75,.2 .86,1.06 .9,1.1 .95,1 1,1');
}

/* Without the animation library (no internet), a picture told in steps becomes a plain list of its steps. */
function plain(root, steps) {
  ['.pl-stage', '.pl-say', '.pl-bar'].forEach(c => $(c, root).remove());
  const ol = document.createElement('ol'); ol.className = 'pl-plain';
  ol.innerHTML = steps.map(s => `<li><h3>${s.t}</h3><p>${s.s}</p></li>`).join('');
  root.append(ol);
}

/* The website's tabs tell the pictures when to begin. "what" is the top of Home; the others begin when they are first seen. */
const Pages = (() => {
  const root = document.documentElement, first = {}; let home = null, met = false;
  const seen = (el, share, fn) => new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: share }).observe(el);
  document.addEventListener('vp:ready', () => { if (home && root.dataset.page === 'home' && !met) { met = true; if (root.dataset.open) home.in(true); } });
  document.addEventListener('vp:open', e => { if (home && e.detail === 'home' && !met) { met = true; home.in(false); } });
  document.addEventListener('vp:leave', e => { if (home && e.detail === 'home') home.out(); });
  return { on(id, h, el) { if (id === 'what') home = h; else seen(el, .4, h.in); } };
})();
/* people blink and tea steams only while their picture is on screen */
const awake = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)));
$$('.pg').forEach(p => awake.observe(p));

/* A picture drawn at a fixed size and scaled to its stage. pick(w,h) says which size to draw. */
function fitWorld(stage, world, pick, onMode) {
  let mode = null;
  const fit = () => {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    const d = pick(w, h), k = Math.min(w / d.w, h / d.h);
    world.style.width = d.w + 'px'; world.style.height = d.h + 'px';
    world.style.transform = `translate(${(w - d.w * k) / 2}px,${(h - d.h * k) / 2}px) scale(${k})`;
    /* built once the lettering is here, and only while it is on show: if the page was left meanwhile, it is built when it opens again */
    if (d.name !== mode) { mode = d.name; world.dataset.mode = mode; if (onMode) document.fonts.ready.then(() => { if (mode !== d.name) return; if (stage.clientWidth) onMode(d); else mode = null; }); }
  };
  new ResizeObserver(fit).observe(stage); fit();
  return { get mode() { return mode; }, fit };
}

/* A picture told in steps. It plays by itself when it is on screen; press a step to see that step.
   build(mode) returns { tl, marks }, where marks[i] is the second at which step i begins. */
function player(root, steps, build) {
  const cap = $('.pl-t', root), sub = $('.pl-s', root), rail = $('.pl-rail', root), btn = $('.pl-go', root);
  rail.innerHTML = steps.map((s, i) => `<li><button type="button" data-i="${i}" aria-label="Step ${i + 1}: ${s.t}"><i><u></u></i><span>${s.k}</span></button></li>`).join('');
  const bars = $$('u', rail), keys = $$('button', rail);
  const was = steps.map(() => -1);
  let tl = null, marks = [], cur = -1, auto = true, on = false, lock = -1, seek = null, busy = null;
  const rest = i => (marks[i + 1] == null ? tl.duration() : marks[i + 1]) - .01;
  const say = i => {
    if (i === cur) return; const first = cur < 0; cur = i;
    keys.forEach((k, j) => k.toggleAttribute('data-on', j === i)); keys.forEach((k, j) => j === i ? k.setAttribute('aria-current', 'step') : k.removeAttribute('aria-current'));
    if (busy) busy.kill();
    const put = () => { cap.textContent = steps[i].t; sub.textContent = steps[i].s; };
    if (first || RM) { put(); return; }
    busy = gsap.timeline().to([cap, sub], { autoAlpha: 0, y: -8, duration: .16, ease: 'power2.in' }).add(put).fromTo([cap, sub], { y: 12 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .06 });
  };
  const sync = () => {
    const t = tl.time(); let i = 0; while (i + 1 < marks.length && marks[i + 1] <= t + .005) i++;
    say(lock >= 0 ? lock : i);
    bars.forEach((b, j) => { const f = j < i ? 1 : j > i ? 0 : Math.min(1, (t - marks[j]) / (rest(j) - marks[j])); if (f !== was[j]) { was[j] = f; b.style.transform = `scaleX(${f})`; } });
    label();
  };
  const running = () => tl && ((auto && on && !tl.paused()) || !!(seek && seek.isActive()));
  const label = () => { const end = tl && auto && tl.progress() >= .999, w = end ? 'Play again' : running() ? 'Pause' : 'Play'; if (btn.dataset.w !== w) { btn.dataset.w = w; btn.lastChild.textContent = w; btn.dataset.s = w === 'Pause' ? 'pause' : 'play'; } };
  const stop = () => { if (seek) { seek.kill(); seek = null; } lock = -1; if (tl) tl.pause(); };
  const go = i => {
    i = Math.max(0, Math.min(steps.length - 1, i)); auto = false; stop(); lock = i; say(i);
    if (RM) { tl.time(rest(i)); lock = -1; sync(); return; }
    const far = Math.abs(tl.time() - marks[i]);
    seek = gsap.to(tl, { time: marks[i], duration: Math.min(.75, .15 + far * .06), ease: 'power2.inOut', onComplete() { lock = -1; seek = tl.tweenTo(rest(i), { ease: 'none', onComplete() { seek = null; label(); } }); label(); } });
    label();
  };
  const play = () => { auto = true; stop(); if (tl.progress() >= .999) tl.time(0); if (on) tl.play(); label(); };
  btn.addEventListener('click', () => { if (running()) { stop(); auto = false; label(); } else play(); });
  rail.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  root.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur + (e.key === 'ArrowRight' ? 1 : -1)); } });
  /* a swipe on the picture: the next step, or the one before */
  let from = null; const pic = $('.pl-stage', root);
  pic.addEventListener('pointerdown', e => { from = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY }; });
  pic.addEventListener('pointerup', e => { if (!from) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; from = null; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.6) go(cur + (dx < 0 ? 1 : -1)); });
  pic.addEventListener('pointercancel', () => { from = null; });
  new IntersectionObserver(es => { on = es[es.length - 1].isIntersecting; if (!tl) return; if (!on) { if (auto) tl.pause(); } else if (auto && !RM && tl.progress() < .999) tl.play(); label(); }, { threshold: .45 }).observe($('.pl-stage', root));
  return {
    /* build again (first time, or when the screen turns from wide to narrow) and keep the place */
    set(mode) {
      const at = tl ? [cur, tl.time() - (marks[cur] || 0)] : null;
      if (tl) { stop(); tl.revert(); }
      ({ tl, marks } = build(mode)); tl.pause(0); tl.eventCallback('onUpdate', sync); tl.eventCallback('onComplete', label);
      if (at) tl.time(Math.min(rest(at[0]), marks[at[0]] + at[1])); else if (RM) tl.time(rest(0));
      cur = -1; sync(); if (auto && on && !RM) tl.play();
    },
    go, play, stop, at: (i, f = 1) => { auto = false; stop(); tl.time(marks[i] + (rest(i) - marks[i]) * f); sync(); }, get tl() { return tl; }, get marks() { return marks; }
  };
}

/* The people and the office, drawn in code. Every person is drawn around the middle of the head (0,0). */
const LINE = '#3B211A';
const HEAD = 'M-41,-8 C-42,-56 42,-56 41,-8 C41,30 24,54 0,54 C-24,54 -41,30 -41,-8Z';
const st = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;

const EYES = {
  open: `<g class="blink" fill="${LINE}"><circle cx="-17" cy="3" r="4.2"/><circle cx="17" cy="3" r="4.2"/></g>`,
  half: `<g fill="${LINE}"><path d="M-22,3 h10 a5,5 0 0 1 -10,0z"/><path d="M12,3 h10 a5,5 0 0 1 -10,0z"/></g>` + st('M-25,2.5 h15 M10,2.5 h15', LINE, 2.6),
  down: st('M-24,4 q7,5 14,0 M10,4 q7,5 14,0', LINE, 3),
  look: `<g fill="${LINE}"><circle cx="-17" cy="7" r="4"/><circle cx="17" cy="7" r="4"/></g>` + st('M-25,2 q8,-3 15,0 M10,2 q8,-3 15,0', LINE, 2.6),
  happy: st('M-24,6 q7,-9 14,0 M10,6 q7,-9 14,0', LINE, 3.4),
};
const BROWS = {
  calm: 'M-26,-13 q9,-5 17,-1 M9,-14 q9,-4 17,1',
  worry: 'M-27,-10 q9,-7 17,-9 M10,-19 q9,2 17,9',
  stern: 'M-27,-15 q10,-3 18,2 M9,-13 q9,-5 18,-2',
  lift: 'M-26,-17 q9,-6 17,-2 M9,-19 q9,-4 17,2',
};
const MOUTH = {
  smile: st('M-12,30 q12,10 24,0', LINE, 3.2),
  grin: `<path d="M-14,28 q14,4 28,0 q-3,15 -14,15 q-11,0 -14,-15z" fill="#7A2E28"/><path d="M-11,29.5 q11,3 22,0 l-1.5,4 q-9.500,2 -19,0z" fill="#fff"/>`,
  flat: st('M-9,33 h18', LINE, 3.2),
  worry: st('M-10,36 q10,-8 20,0', LINE, 3.2),
  talk: `<ellipse cx="0" cy="33" rx="9" ry="6.500" fill="#7A2E28"/>`,
};
const face = (f, shade) => `${f.bags ? st('M-25,13 q8,5 15,1 M10,14 q8,4 15,-1', shade, 2.6) : ''}${EYES[f.eyes]}${st(BROWS[f.brows], LINE, 4)}${st('M1,8 q6,9 -2,12', shade, 3)}${MOUTH[f.mouth]}`;
const limb = (pts, c, w) => st('M' + pts.map(p => p.join(',')).join(' L'), c, w);
const hand = (x, y, c, r = 15) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const handset = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-10" y="-31" width="20" height="62" rx="6" fill="#0D3237"/><rect x="-6.500" y="-25" width="13" height="46" rx="2.500" fill="#2E6F76"/></g>`;
const torso = h => `M-90,${h} C-94,132 -80,94 -26,82 L26,82 C80,94 94,132 90,${h}Z`;

/* Rohan, the article assistant */
function rohan(o) {
  const skin = '#C98D61', shade = '#A66C45', hair = '#38231C', shirt = '#E5A83C', dark = '#C78829', H = o.stand ? 310 : 220;
  const head = `<g class="${o.nod ? 'nod' : 'sway'}"><g transform="rotate(${o.tilt || 0} 0 50)">
    <circle cx="-42" cy="5" r="9.500" fill="${shade}"/><circle cx="42" cy="5" r="9.500" fill="${shade}"/><path d="${HEAD}" fill="${skin}"/>
    <path d="M-45,4 C-55,-44 -38,-75 2,-77 C46,-79 57,-40 45,4 C43,-10 40,-20 33,-28 C14,-21 -12,-25 -25,-38 C-31,-27 -42,-16 -45,4Z" fill="${hair}"/>
    ${o.messy ? `<path d="M-16,-72 l-9,-17 l19,13z M4,-76 l9,-18 l8,19z M30,-66 l20,-9 l-9,19z" fill="${hair}"/>` : ''}
    ${face(o.face, shade)}
    <g fill="rgba(255,255,255,.16)" stroke="#0D3237" stroke-width="3"><rect x="-32" y="-8" width="28" height="23" rx="9"/><rect x="4" y="-8" width="28" height="23" rx="9"/><path d="M-4,1 q4,-4 8,0 M-32,0 l-9,-2 M32,0 l9,-2" fill="none"/></g></g></g>`;
  const body = `<path d="M-15,36 h30 v52 q-15,14 -30,0z" fill="${shade}"/><path d="${torso(H)}" fill="${shirt}"/>
    <path d="M-27,81 L0,112 L-20,124 L-42,87Z M27,81 L0,112 L20,124 L42,87Z" fill="#F6CE7E"/>${st(`M0,114 V${H}`, dark, 3)}<path d="M-15,82 h30 l-15,29z" fill="${shade}"/>`;
  const L = {
    type: limb([[-80, 122], [-106, 190], [-64, 216]], dark, 34), rest: limb([[-80, 122], [-100, 210], [-92, 300]], dark, 33),
    hold: limb([[-80, 122], [-108, 196], [-70, 168]], dark, 33) + hand(-62, 160, skin),
  }[o.left || 'type'];
  const R = {
    type: limb([[80, 122], [106, 190], [64, 216]], dark, 34), rest: limb([[80, 122], [100, 210], [92, 300]], dark, 33),
    phone: handset(50, 12, 10) + limb([[80, 126], [112, 188], [64, 46]], dark, 32) + hand(57, 22, skin, 16),
    prop: limb([[80, 126], [104, 214], [52, 62]], dark, 34) + hand(44, 40, skin, 18),
    wave: `<g class="wave">${limb([[80, 126], [126, 150], [134, 66]], dark, 32)}${hand(135, 42, skin, 16)}${st('M126,34 l-6,-20 M134,30 l0,-22 M142,32 l7,-19', skin, 8)}${st('M122,48 l-13,-8', skin, 8)}</g>`,
    neck: limb([[80, 126], [118, 176], [56, 66]], dark, 32) + hand(46, 58, skin, 15),
  }[o.right || 'type'];
  const bag = o.bag ? `${st('M-46,90 C-10,150 40,220 78,272', '#7A4A32', 12)}<rect x="58" y="246" width="84" height="76" rx="12" fill="#8E5A3E"/><rect x="58" y="246" width="84" height="30" rx="12" fill="#7A4A32"/>` : '';
  const behind = o.right === 'prop';
  return `<g transform="translate(${o.x} ${o.y})">${body}${bag}${L}${behind ? head + R : (o.right === 'phone' || o.right === 'neck' ? head + R : R + head)}</g>`;
}

/* CA Nandini Rao, the partner */
function nandini(o) {
  const skin = '#BC8056', shade = '#98613D', hair = '#3A2420', saree = '#12727B', deep = '#0C5762', rose = '#C44E6C', gold = '#EBB54D', H = 320;
  const head = `<g class="sway"><circle cx="4" cy="-70" r="21" fill="${hair}"/><circle cx="-42" cy="6" r="9" fill="${shade}"/><circle cx="42" cy="6" r="9" fill="${shade}"/><path d="${HEAD}" fill="${skin}"/>
    <path d="M-46,8 C-56,-42 -36,-68 0,-68 C36,-68 56,-42 46,8 C42,-14 30,-31 6,-39 C-14,-32 -38,-20 -46,8Z" fill="${hair}"/>${st('M8,-64 C26,-56 39,-40 44,-14', '#DDD6CE', 5)}
    <circle cx="0" cy="-15" r="3.400" fill="#B3263F"/>${face(o.face, shade)}<circle cx="-43" cy="20" r="4.500" fill="${gold}"/><circle cx="43" cy="20" r="4.500" fill="${gold}"/></g>`;
  const body = `<path d="M-14,36 h28 v54 q-14,12 -28,0z" fill="${shade}"/><path d="${torso(H)}" fill="${saree}"/>
    <path d="M-26,82 C-80,94 -94,132 -91.500,214 C-52,198 -4,146 20,82 Q0,106 -26,82Z" fill="${rose}"/>${st('M22,84 C-2,148 -50,200 -90,216', gold, 9)}
    ${st('M40,90 C24,160 -20,220 -84,256 M60,98 C50,176 10,240 -60,290', deep, 4)}`;
  const armL = limb([[-80, 122], [-108, 186]], rose, 32), bang = (x, y, r) => st(`M${x - 13},${y} h26`, gold, 5, `transform="rotate(${r} ${x} ${y})"`);
  const arms = o.hold === 'print'
    ? armL + limb([[-108, 190], [-50, 216]], skin, 24) + bang(-78, 210, 120) + limb([[82, 124], [112, 186]], deep, 32) + limb([[112, 190], [66, 206]], skin, 24)
      + `<g transform="translate(8 186) rotate(-4)"><rect x="-62" y="-52" width="124" height="112" rx="4" fill="#fff"/>${st('M-46,-34 h62 M-46,-16 h80 M-46,2 h70 M-46,38 h84', '#B9CFCB', 5)}<ellipse cx="-2" cy="20" rx="54" ry="12" fill="none" stroke="#B4451C" stroke-width="4.500"/>${st('M-36,20 h66', '#3D6662', 5)}</g>` + hand(-52, 218, skin, 14) + hand(68, 204, skin, 14)
    : armL + limb([[-108, 190], [-70, 262]], skin, 24) + bang(-90, 224, 20) + limb([[82, 124], [116, 190]], deep, 32) + limb([[116, 192], [70, 160]], skin, 24) + st('M58,168 L84,112', '#1F3F9A', 8) + st('M84,112 l3,-8', '#EBB54D', 6) + hand(66, 154, skin, 14);
  return `<g transform="translate(${o.x} ${o.y}) scale(${o.s || 1})">${body}${arms}${head}</g>`;
}

/* Mira, the client */
function mira(o) {
  const skin = '#A06845', shade = '#7F4D31', hair = '#33201B', top = '#E9785B', deep = '#CB5E43';
  const curls = [[-50, 22, 20], [-56, -8, 22], [-44, -38, 23], [-18, -58, 24], [14, -60, 24], [42, -42, 23], [56, -12, 22], [52, 20, 20], [-44, 44, 16], [46, 44, 16]];
  return `<g transform="translate(${o.x} ${o.y}) scale(${o.s || 1})"><g fill="${hair}">${curls.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
    <path d="M-14,36 h28 v54 q-14,12 -28,0z" fill="${shade}"/><path d="${torso(260)}" fill="${top}"/><path d="M-27,82 q27,34 54,0 q-8,-4 -13,-6 h-28z" fill="${shade}"/>
    ${limb([[-80, 124], [-104, 214]], deep, 33)}
    <g class="sway"><path d="${HEAD}" fill="${skin}"/><g fill="${hair}"><circle cx="-31" cy="-34" r="15"/><circle cx="-10" cy="-42" r="15"/><circle cx="13" cy="-42" r="15"/><circle cx="33" cy="-32" r="14"/></g>${face(o.face, shade)}
    <circle cx="-43" cy="30" r="8" fill="none" stroke="#EBB54D" stroke-width="3.500"/></g>
    ${o.phone ? handset(50, 12, 10) + limb([[80, 126], [112, 190], [66, 48]], deep, 32) + hand(58, 22, skin, 16) : limb([[80, 124], [104, 214]], deep, 33)}</g>`;
}

const LIGHT = {
  sunset: { a: '#F2A07E', b: '#FBDFB4', wall: '#CFE7E0', low: '#BFDCD4', city: '#B9786F', lit: 0, lamp: 0, orb: '#FFF1CF', desk: '#C08A5A', front: '#A87347', dim: 0 },
  dusk: { a: '#3C7F95', b: '#EBA08A', wall: '#93C1BA', low: '#83B4AD', city: '#3A5F6E', lit: .7, lamp: .6, orb: '#FBDFB4', desk: '#AF7B4F', front: '#93633D', dim: 0 },
  night: { a: '#0C4152', b: '#23707F', wall: '#34757A', low: '#2B676D', city: '#0B333E', lit: 1, lamp: 1, orb: '#E9F4F1', desk: '#93633D', front: '#744B2D', dim: .04 },
  late: { a: '#07303A', b: '#114F5B', wall: '#1C555B', low: '#174A51', city: '#05252D', lit: .45, lamp: 1, orb: '#E9F4F1', desk: '#7F5433', front: '#613D25', dim: .08 },
  off: { a: '#07303A', b: '#14586A', wall: '#1A4E55', low: '#15434A', city: '#05252D', lit: .45, lamp: 0, orb: '#E9F4F1', desk: '#6E4A30', front: '#553622', dim: .1 },
  morning: { a: '#8ECDE6', b: '#E6F5F0', wall: '#DDF0EA', low: '#CCE4DC', city: '#8FB7BB', lit: 0, lamp: 0, orb: '#FFE9A8', desk: '#C6925F', front: '#AE7A4D', dim: 0 },
};
let uid = 0;
const tea = (x, y, full) => `<g transform="translate(${x} ${y})">${full ? `<path d="M-10,-29 h20 l-2.400,27 h-15.200z" fill="#B8692F"/><path d="M-10,-29 h20 l-.5,5 h-19z" fill="#D99A5B"/><g class="steam">${st('M-4,-42 q-5,-7 0,-13 q5,-7 0,-13 M6,-42 q-5,-7 0,-13', 'rgba(255,255,255,.55)', 3)}</g>` : '<path d="M-7.800,-5 h15.600 l-.3,4 h-15z" fill="#B8692F"/>'}<path d="M-12,-35 h24 l-3.500,35 h-17z" fill="rgba(255,255,255,.28)" stroke="rgba(255,255,255,.75)" stroke-width="2.200" stroke-linejoin="round"/></g>`;
function pile(x, y, n) {
  const c = ['#E9D49B', '#FFFFFF', '#86C4B8', '#FFFFFF', '#F0B79E', '#FFFFFF', '#E9D49B', '#CFC2E6'], dx = [0, 5, -4, 7, -2, 4, -7, 2]; let s = '';
  for (let i = 0; i < n; i++) s += `<rect x="${x + dx[i % 8] - 56}" y="${y - 10 - i * 10}" width="${112 - (i % 3) * 5}" height="9" rx="2" fill="${c[i % 8]}" transform="rotate(${[0, -1, 1.2, -.6, .8][i % 5]} ${x} ${y - i * 10})"/>`;
  return s;
}
/* The room. Returns the parts that stay, with light set by CSS variables on the svg. */
function room() {
  const g = 'sky' + (++uid);
  const wins = [[168, 300], [184, 300], [168, 318], [214, 276], [230, 276], [214, 294], [356, 286], [372, 286], [372, 304], [404, 316], [330, 322]];
  return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--a)"/><stop offset="1" style="stop-color:var(--b)"/></linearGradient>
    <clipPath id="c${g}"><rect x="152" y="46" width="276" height="300"/></clipPath><radialGradient id="l${g}" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#FFE2A0" stop-opacity=".75"/><stop offset="1" stop-color="#FFE2A0" stop-opacity="0"/></radialGradient></defs>
    <rect class="t wall" x="-20" y="-20" width="1260" height="520"/><rect class="t low" x="-20" y="404" width="1260" height="90"/>
    <g clip-path="url(#c${g})"><rect x="152" y="46" width="276" height="300" fill="url(#${g})"/><circle class="t orb" cx="384" cy="96" r="20"/>
      <path class="t city" d="M152,346 V284 h44 v-18 h52 v34 h24 v-52 h10 v-14 h26 v14 h14 v30 h20 v-12 h44 v26 h42 v48z"/><g class="t wins">${wins.map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="9"/>`).join('')}</g></g>
    <g fill="none" class="p-frame"><rect x="146" y="40" width="288" height="312" rx="6" stroke-width="12"/><path d="M290,46 V346 M152,140 H428" stroke-width="7"/></g><rect class="sill" x="130" y="350" width="320" height="13" rx="4"/>
    <g transform="translate(70 106)"><circle r="46" fill="#0D6E78"/><circle r="39" fill="#fff"/>${st('M0,-33 v6 M0,33 v-6 M-33,0 h6 M33,0 h-6', '#0D3237', 4)}<g class="hh">${st('M0,4 V-18', '#0D3237', 5.500)}</g><g class="mh">${st('M0,6 V-28', '#0D3237', 3.600)}</g><circle r="4" fill="#B4572A"/></g>
    <g transform="translate(70 226)"><rect x="-36" y="-40" width="72" height="82" rx="6" fill="#fff"/><path d="M-36,-34 a6,6 0 0 1 6,-6 h60 a6,6 0 0 1 6,6 v16 h-72z" fill="#C44E6C"/><text y="-22" text-anchor="middle" class="cal-m">May</text><text y="26" text-anchor="middle" class="cal-d">6</text></g>`;
}
const desk = () => `<rect class="t deskf" x="-20" y="482" width="1260" height="190"/><rect class="t deskt" x="-20" y="466" width="1260" height="20"/>`;
const chair = y => `<rect x="214" y="${y}" width="152" height="210" rx="30" fill="#0E5F69"/><rect x="230" y="${y + 18}" width="120" height="96" rx="18" fill="#147582"/>`;
const laptop = open => open
  ? `<path d="M212,467 L225,374 Q226,364 237,364 H343 Q354,364 355,374 L368,467Z" fill="#D5E4E1"/><path d="M212,467 L225,374 Q226,364 237,364 H343 Q354,364 355,374 L356,381 H224Z" fill="#E6F0EE"/><circle cx="290" cy="418" r="9" fill="#A9C6C1"/><rect x="196" y="461" width="188" height="8" rx="4" fill="#A9C6C1"/>`
  : `<rect x="200" y="456" width="180" height="11" rx="5" fill="#C3D8D4"/>`;
const lamp = g => `<g transform="translate(628 466)">${st('M0,-4 L14,-74 L-26,-128', '#0E5F69', 8)}<rect x="-28" y="-9" width="56" height="10" rx="5" fill="#0E5F69"/><path d="M-60,-112 L-22,-148 L-4,-126 L-42,-92Z" fill="#C44E6C"/><path class="t beam" d="M-60,-108 L-42,-92 L50,0 L-230,0Z" fill="url(#${g})"/></g>`;

/* One picture: who is there, what is on the desk, what the light is. */
function cast(s) {
  const f = (eyes, brows, mouth, bags) => ({ eyes, brows, mouth, bags });
  const R = (x, y, o) => rohan({ x, y, ...o });
  return {
    a1: () => chair(300) + R(290, 246, { right: 'phone', face: f('open', 'worry', 'talk') }),
    a2: () => chair(300) + R(290, 250, { face: f('look', 'worry', 'flat') }),
    a3: () => chair(300) + R(290, 252, { left: 'type', right: 'neck', tilt: 5, messy: true, face: f('half', 'worry', 'worry', true) }),
    a4: () => chair(300) + R(282, 268, { right: 'prop', tilt: 13, nod: true, messy: true, face: f('half', 'worry', 'talk', true) }),
    a5: () => nandini({ x: 214, y: 212, s: .98, hold: 'print', face: f('open', 'stern', 'talk') }) + R(432, 232, { stand: true, left: 'rest', right: 'neck', messy: true, tilt: -3, face: f('half', 'worry', 'worry', true) }),
    b1: () => chair(300) + R(290, 246, { right: 'phone', face: f('open', 'lift', 'smile') }),
    b2: () => chair(300) + R(290, 250, { face: f('open', 'lift', 'smile') }),
    b3: () => chair(300) + R(290, 250, { face: f('open', 'lift', 'grin') }),
    b4: () => R(290, 186, { stand: true, left: 'rest', right: 'wave', bag: true, face: f('happy', 'lift', 'grin') }),
    b5: () => nandini({ x: 204, y: 212, s: .98, hold: 'pen', face: f('happy', 'calm', 'smile') }) + R(432, 232, { stand: true, left: 'rest', right: 'rest', face: f('open', 'lift', 'grin') }),
    gone: () => chair(292) + `<g transform="translate(478 404) rotate(-3)"><rect x="-88" y="-76" width="190" height="140" rx="5" fill="#FFF"/><g class="note"><text x="-72" y="-36">3 lines held.</text><text x="-72" y="0">Clients asked.</text><text x="-72" y="36">Gone home!</text></g></g>`,
  }[s]();
}
const SET = {
  a1: { t: 18.5, l: 'sunset', tea: 1, pile: 5 }, a2: { t: 19.75, l: 'dusk', tea: 2, pile: 9 }, a3: { t: 22 + 1 / 3, l: 'night', tea: 4, pile: 13 }, a4: { t: 25.25, l: 'late', tea: 6, pile: 17 }, a5: { t: 34, l: 'morning', tea: 6, pile: 17, px: 60, cold: 1, noLaptop: 1 },
  b1: { t: 18.5, l: 'sunset', tea: 1, pile: 3 }, b2: { t: 18 + 2 / 3, l: 'sunset', tea: 1, pile: 3 }, b3: { t: 18 + 5 / 6, l: 'sunset', tea: 1, pile: 3 }, b4: { t: 19 + 1 / 12, l: 'sunset', tea: 1, pile: 3, cold: 1, shut: 1 }, b5: { t: 34, l: 'morning', tea: 1, pile: 3 },
  gone: { t: 25.25, l: 'off', tea: 0, pile: 3, cold: 1, shut: 1 },
};
function props(k) {
  const s = SET[k]; let out = pile(s.px || 96, 466, s.pile);
  for (let i = 0; i < s.tea; i++) out += tea(432 + (i % 4) * 34 + (i > 3 ? 14 : 0), i > 3 ? 482 : 466, i === s.tea - 1 && !s.cold);
  return (s.noLaptop ? '' : laptop(!s.shut)) + out;
}
function mount(svg, k) {
  svg.innerHTML = room() + `<g class="p-who"></g>` + desk() + `<g class="props"></g>` + lamp('lsky' + uid) + `<rect class="t dim" x="-20" y="-20" width="1260" height="700"/>`;
  show(svg, k);
}
function show(svg, k) {
  const s = SET[k], L = LIGHT[s.l];
  for (const n in L) svg.style.setProperty('--' + n, L[n]);
  svg.style.setProperty('--hh', s.t * 30 + 'deg'); svg.style.setProperty('--mh', s.t * 360 + 'deg');
  svg.querySelector('.who').innerHTML = cast(k); svg.querySelector('.props').innerHTML = props(k);
  svg.querySelector('.cal-d').textContent = s.t > 24 ? 7 : 6;
}

/* More drawings, in the same hand as the story film. */
const rect = (x, y, w, h, c, r = 0, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${x2}/>`;
const word = (x, y, s, size, c, x2 = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" ${x2}>${s}</text>`;
const KAL = 'font-family="Kalam, cursive"';

/* the wall beside the window: a notice board and a shelf of client files */
function noticeBoard(late) {
  const pin = (x, y) => `<circle cx="${x}" cy="${y}" r="4.500" fill="#B4451C"/>`;
  const slip = (x, y, r, d, t) => `<g transform="translate(${x} ${y}) rotate(${r})">${rect(-24, 0, 48, 56, '#FFE9A8', 2)}${word(0, 28, d, 24, '#7A2E12', 'text-anchor="middle" font-weight="700"')}${word(0, 46, t, 11.5, '#7A2E12', 'text-anchor="middle" font-weight="600"')}${pin(0, 5)}</g>`;
  const frame = rect(700, 70, 196, 176, '#7A4F2F', 6) + rect(709, 79, 178, 158, '#C79763', 2);   // drawn at 700, hung 40 to the left
  if (late) return frame + `<g transform="translate(798 90) rotate(-2)">${rect(-76, 0, 152, 66, '#FFFFFF', 2)}<g ${KAL}>${word(0, 28, 'Wanted: 2 people', 18, '#1F3F9A', 'text-anchor="middle"')}${word(0, 52, 'for 8 weeks only', 17, '#1F3F9A', 'text-anchor="middle"')}</g>${pin(0, 5)}</g>` + slip(742, 170, -5, '7', 'TDS') + slip(798, 172, 3, '11', 'GSTR-1') + slip(854, 169, -2, '20', 'GSTR-3B');
  return frame + `<g transform="translate(798 100) rotate(-1)">${rect(-70, 0, 140, 104, '#FFFFFF', 2)}<g ${KAL}>${word(-56, 32, 'Ask clients for', 17, '#1F3F9A')}${word(-56, 58, '3 bills. Done!', 17, '#1F3F9A')}</g>${st('M-56,82 h70', '#B9CFCB', 5)}${pin(0, 5)}</g>`;
}
function fileShelf(late) {
  const cols = ['#C44E6C', '#E5A83C', '#12727B', '#E9785B', '#7A6BC4', '#2A7A46', '#C78829', '#0D6E78'];
  let s = '';
  [182, 278, 374].forEach((y, r) => {
    let x = 1060;
    for (let i = 0; i < 6; i++) {
      const w = 19, h = late ? 58 + ((i * 7 + r * 5) % 4) * 7 : 72, tilt = late ? [0, -5, 0, 7, 0, 11][(i + r) % 6] : 0, c = cols[(i + r * 3) % 8];
      s += `<g transform="rotate(${tilt} ${x + w / 2} ${y})">${late && i % 2 ? `<path d="M${x + 3},${y - h - 9} l5,-7 l8,5 v14 h-13z" fill="#fff"/>` : ''}${rect(x, y - h, w, h, c, 2)}${rect(x + 4, y - h + 10, w - 8, 20, '#FFFFFF', 1, 'opacity=".85"')}</g>`; x += late ? 21 + (i % 3) * 2 : 21.5;
    }
    s += rect(1046, y, 156, 9, '#7A4F2F', 2);
  });
  return s + (late ? `<g transform="translate(1122 92) rotate(-3)">${rect(-52, 0, 104, 14, '#E9D49B', 2)}${rect(-46, -12, 92, 12, '#FFFFFF', 2)}${rect(-54, -25, 100, 13, '#86C4B8', 2)}</g>` : '');
}
/* what is on the right of the desk: the partner's name and the file that waits for a signature */
function signDesk(late) {
  const plate = `<path d="M1010,466 l8,-34 h150 l8,34z" fill="#7A4F2F"/><path d="M1022,460 l5,-22 h132 l5,22z" fill="#EBB54D"/>${word(1093, 455, 'CA Nandini Rao', 15, '#3B211A', 'text-anchor="middle" font-weight="650"')}`;
  if (late) return plate;
  return plate + `<g transform="translate(866 466)">${rect(-92, -16, 184, 16, '#C44E6C', 3)}${rect(-86, -30, 172, 14, '#FFFFFF', 2)}${rect(-92, -44, 184, 14, '#0D6E78', 3)}${st('M-30,-46 v46', '#B4451C', 5)}<g transform="translate(24 -66) rotate(-2)">${rect(-74, -22, 148, 40, '#DDF0D3', 3)}<g ${KAL}>${word(0, 5, 'Ready for review', 18, '#174D2B', 'text-anchor="middle"')}</g></g></g>`;
}
/* the only one still in the office */
const cat = (x, y) => `<g transform="translate(${x} ${y})"><g class="breathe"><path d="M-66,0 C-74,-34 -40,-58 4,-58 C48,-58 74,-36 70,-8 C69,0 62,0 54,0Z" fill="#D98E4A"/>${st('M10,-57 q-3,14 4,24 M32,-52 q-4,13 2,22 M52,-41 q-5,9 -1,17', '#B86F31', 6)}</g>
  <path d="M-88,-34 l4,-22 l16,12 M-46,-46 l17,-12 l3,22" fill="#D98E4A"/><ellipse cx="-57" cy="-26" rx="33" ry="27" fill="#E5A262"/>${st('M-74,-27 q6,5 12,0 M-52,-27 q6,5 12,0', LINE, 3)}<path d="M-61,-17 h8 l-4,5z" fill="#7A2E28"/>
  ${st('M66,-10 C58,10 -6,6 -30,-3', '#B86F31', 12)}<g class="zed" ${KAL} fill="#CFE7E0">${word(-40, -66, 'z', 22, '#CFE7E0')}${word(-24, -84, 'z', 28, '#CFE7E0')}${word(-4, -106, 'z', 34, '#CFE7E0')}</g></g>`;

/* one office at 11 pm: late = the books are still being done by hand; otherwise everybody has gone home */
function office(svg, late) {
  const L = { ...LIGHT[late ? 'night' : 'off'] }; if (!late) { L.wall = '#1D555C'; L.low = '#184950'; L.dim = 0; }
  for (const n in L) svg.style.setProperty('--' + n, L[n]);
  svg.style.setProperty('--hh', '330deg'); svg.style.setProperty('--mh', '0deg');
  const side = (y, h, cls) => `<rect class="t ${cls}" x="-120" y="${y}" width="1460" height="${h}"/>`;
  const people = late
    ? chair(300) + rohan({ x: 282, y: 268, right: 'prop', tilt: 13, nod: true, messy: true, face: { eyes: 'half', brows: 'worry', mouth: 'worry', bags: true } }) + nandini({ x: 952, y: 214, s: .98, hold: 'print', face: { eyes: 'half', brows: 'worry', mouth: 'flat', bags: true } })
    : chair(292) + `<rect x="876" y="292" width="152" height="210" rx="30" fill="#0E5F69"/><rect x="892" y="310" width="120" height="96" rx="18" fill="#147582"/>`;
  let glasses = ''; for (let i = 0; i < (late ? 6 : 0); i++) glasses += tea(432 + (i % 4) * 34 + (i > 3 ? 14 : 0), i > 3 ? 482 : 466, i === 5);
  const papers = late ? pile(96, 466, 17) : pile(96, 466, 3);
  const loose = late ? `<g transform="translate(776 474)">${rect(-66, -10, 104, 8, '#FFFFFF', 1, 'transform="rotate(-3)"')}${rect(-30, -19, 96, 8, '#F0B79E', 1, 'transform="rotate(4)"')}</g>` : '';
  const note = late ? '' : `<g transform="translate(478 404) rotate(-3)">${rect(-88, -76, 190, 140, '#FFFFFF', 5)}<g class="p-note"><text x="-72" y="-36">3 lines held.</text><text x="-72" y="0">Clients asked.</text><text x="-72" y="36">Gone home!</text></g></g>`;
  const moon = late ? '' : `<path d="M152,346 H428 L640,466 H250Z" fill="#E9F4F1" opacity=".09"/>`;
  svg.innerHTML = side(-60, 560, 'wall') + side(404, 90, 'low') + room().replace('translate(70 106)', 'translate(70 114)') + `<g transform="translate(-40 0)">${noticeBoard(late)}</g>` + fileShelf(late) + `<g class="p-who">${people}</g>` + side(482, 190, 'deskf') + side(466, 20, 'deskt') + moon
    + papers + (late ? laptop(true) : laptop(false) + cat(292, 456)) + glasses + loose + note + signDesk(late) + lamp('lsky' + uid) + `<rect class="t dim" x="-120" y="-60" width="1460" height="760"/>`;
}

/* head and shoulders in a round window, as in the film's cast list */
const bust = who => who === 'mira'
  ? `<rect width="200" height="200" fill="#DCCFEF"/><g transform="translate(100 102) scale(.98)">${mira({ x: 0, y: 0, face: { eyes: 'open', brows: 'lift', mouth: 'grin' } })}</g>`
  : `<rect width="200" height="200" fill="#BFE0DA"/><g transform="translate(100 104) scale(.98)">${nandini({ x: 0, y: 0, hold: 'pen', face: { eyes: 'open', brows: 'calm', mouth: 'smile' } })}</g>`;

/* 1. What is it? The 11 pm opening, which plays by itself, then the papers and the balance sheet. */
(() => {
  const pg = $('#p-what'), root = document.documentElement; if (!pg) return;
  const still = $('.still', pg), flow = $('.p-flow', pg), held = $('.held', pg), late = $$('.late', pg);
  const NAR = ['NEFT / DEV PRINTS / 118', 'UPI / CITY COURIER', 'CHQ 004471 / RENT', 'UPI / SHARMA STATIONERS', 'NACH DR / LOAN EMI', 'NEFT / ARUNA / MS042', 'UPI / OFFICE TEA', 'ACH / GSTPMT / MAR26', 'NEFT / MEHTA AND CO / 311', 'TRF / OWN A/C 7702', 'UPI / PRINT PAPER', 'NEFT / KIRAN TRADERS / 092'];
  const tick = '<svg viewBox="0 0 32 26"><path d="M3 14.5c3 2.2 5.2 4.6 7.2 8.4C14 14 20.5 6.4 29 2.5"/></svg>';
  const op = $('.op', pg); let tl = null, ghost = null;

  /* touch a paper: the figures it makes light up */
  const light = k => { $$('.card', still).forEach((c, i) => { const on = c.dataset.k === k; c.classList.toggle('on', on); $$('path', flow)[i].classList.toggle('on', on); }); $$('[data-of]', still).forEach(d => d.classList.toggle('on', !!k && d.dataset.of.split(' ').includes(k))); };
  $$('.card', still).forEach(c => { c.tabIndex = 0; c.addEventListener('pointerenter', () => light(c.dataset.k)); c.addEventListener('pointerleave', () => light('')); c.addEventListener('focus', () => light(c.dataset.k)); c.addEventListener('blur', () => light('')); });

  /* small dots keep moving from the papers to the file */
  const narrow = matchMedia('(max-width:700px)');
  const lines = () => {
    const n = narrow.matches; flow.setAttribute('viewBox', n ? '0 0 420 48' : '0 0 86 420');
    const d = n ? ['M52,0 C52,30 200,14 200,48', 'M157,0 C157,26 206,20 206,48', 'M263,0 C263,26 214,20 214,48', 'M368,0 C368,30 220,14 220,48'] : ['M0,52 C50,52 40,205 86,205', 'M0,157 C44,157 44,208 86,208', 'M0,263 C44,263 44,212 86,212', 'M0,368 C50,368 40,215 86,215'];
    $$('path', flow).forEach((p, i) => p.setAttribute('d', d[i]));
  };
  lines(); narrow.addEventListener('change', lines);
  if (!LIBS || RM) return;                                          // the finished picture is already on the page
  const drift = gsap.to($$('path', flow), { strokeDashoffset: -90, duration: 6, ease: 'none', repeat: -1 });
  new IntersectionObserver(es => es[es.length - 1].isIntersecting ? drift.play() : drift.pause()).observe(still);

  /* the picture puts itself together once */
  const papers = () => {
    const cards = $$('.card', still), up = narrow.matches;
    return gsap.timeline().from($$('#hero-title .nw i'), { yPercent: 112, duration: .95, stagger: .1 }, 0)
      .from($$('.what-copy > :not(h1)', pg), { autoAlpha: 0, y: 14, duration: .7, stagger: .09 }, .45)
      .from($$('.lbl', still), { autoAlpha: 0, duration: .5, stagger: .5 }, .3)
      .from(cards, { autoAlpha: 0, x: up ? 0 : -46, y: up ? -30 : 0, rotation: i => [-9, 7, -7, 8][i], duration: .8, stagger: .11 }, .3)
      .from(flow, { autoAlpha: 0, duration: .5 }, .95);
  };
  const sheets = () => gsap.timeline()
    .from($('.fold', still), { autoAlpha: 0, y: 60, duration: .8 }, 0)
    .from($$('.file .sh', still), { autoAlpha: 0, y: 70, duration: .85, stagger: .16 }, .3)
    .from($$('.bs dl > div:not(.late):not(.gap)', still), { autoAlpha: 0, x: -10, duration: .42, stagger: .1 }, 1.25)
    .from($('.sig', still), { autoAlpha: 0, duration: .5 }, 1.75);
  const approve = () => gsap.timeline()
    .fromTo($('em', held), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .5, ease: 'glide' }, 0)
    .from($('em path, em use', held), { opacity: 0, duration: .2 }, .35)
    .from(late, { autoAlpha: 0, x: -10, duration: .5, stagger: .12 }, .35)
    .from($$('.strip .ok', still), { autoAlpha: 0, x: 12, duration: .5, stagger: .14 }, .6);

  /* It Is 11 pm. There Are 800 Lines Left. The count falls to 1, and that one line becomes the note on the file. */
  const opening = () => {
    /* the two lines of words are already on the page (index.html), so the site can open with them before anything else is ready */
    root.dataset.open = 'run';
    const cols = innerWidth < 701 ? 1 : innerWidth < 1101 ? 2 : 3, rows = Math.ceil($('.op-lines', op).clientHeight / 32.8) + 1, n = cols * rows, pick = cols < 2 ? Math.floor(rows * .66) : Math.floor(rows * .72) * cols + 1;
    $('.op-lines', op).style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
    $('.op-lines', op).innerHTML = Array.from({ length: n }, (_, i) => `<div class="op-r"><span>${String(1 + Math.floor(i / n * 30)).padStart(2, '0')} Apr</span><span>${i === pick ? 'IMPS / RAJ ELECTRO' : NAR[(i * 5 + Math.floor(i / 3)) % NAR.length]}</span><span>${i === pick ? '4,800.00' : money(240 + (i * 1377) % 38900)}</span>${tick}</div>`).join('');
    const been = $$('.op-say p', op)[1].getAnimations()[0], begin = Math.max(.8, 1.5 - (been && been.currentTime || 0) / 1000);   // the words may have been up for a while
    const r = $$('.op-r', op), num = $('.op-n', op), sw = $$('.sw', op), say = $('.op-say', op), c = { v: 800 }, one = r[pick], t = gsap.timeline();
    const wide = sw.map(s => [s.children[0].offsetWidth, s.children[1].offsetWidth]), nw = num.offsetWidth;
    gsap.set(sw.map(s => s.children[1]), { autoAlpha: 0 }); gsap.set(num, { width: nw });
    num.textContent = '1'; num.style.width = 'auto'; const nw1 = num.offsetWidth; num.textContent = '800'; num.style.width = nw + 'px';
    // the one line that is left, drawn like the note it will become
    ghost = held.cloneNode(true); $('em', ghost).remove(); ghost.style.cssText = 'position:absolute;right:auto;bottom:auto;left:0;top:0;margin:0;visibility:hidden'; op.appendChild(ghost);
    const O = op.getBoundingClientRect(), at = e => { const q = e.getBoundingClientRect(); return { left: q.left - O.left, top: q.top - O.top, width: q.width, height: q.height }; };   // places on the first screen, which the opening lies on
    const to = at(held), gw = ghost.offsetWidth, gh = ghost.offsetHeight, oneR = at(one), sayR = at(say), vis = to.top < O.height - 40;
    const mid = { x: O.width / 2 - gw / 2, y: Math.min(O.height - gh - 30, sayR.top + sayR.height + 26) };
    const end = { x: to.left + to.width / 2 - gw / 2, y: to.top + to.height / 2 - gh / 2 };
    t.from($('.op-lines', op), { autoAlpha: 0, y: 40, duration: 1.1, ease: 'power2.out' }, 0)
      .addLabel('sweep', begin)
      .to(c, { v: 1, duration: 1.15, ease: 'power2.in', onUpdate() { num.textContent = Math.round(c.v); } }, 'sweep')
      .from(r.filter(x => x !== one).map(x => $('path', x)), { drawSVG: 0, duration: .22, stagger: { each: 1.05 / n, from: 'start' }, ease: 'none' }, 'sweep')
      .to(r.filter(x => x !== one), { color: 'rgba(0,0,0,0)', opacity: 0, duration: .45, stagger: 1.05 / n, ease: 'power1.in' }, 'sweep+=.28')
      .set($('path', one), { autoAlpha: 0 }, 0)
      .fromTo(one, { '--hit': 0 }, { '--hit': 1, duration: .3 }, 'sweep+=.7')
      .to(num, { width: nw1, duration: .45, ease: 'glide' }, 'sweep+=1.15')
      .to(sw, { width: i => wide[i][1], duration: .45, ease: 'glide' }, 'sweep+=1.15')
      .to(sw.map(s => s.children[0]), { autoAlpha: 0, y: -14, duration: .2, ease: 'power2.in' }, 'sweep+=1.1')
      .fromTo(sw.map(s => s.children[1]), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .4 }, 'sweep+=1.28')
      .to(one, { autoAlpha: 0, duration: .25 }, 'sweep+=1.35')
      .fromTo(ghost, { autoAlpha: 0, x: oneR.left + oneR.width / 2 - gw / 2, y: oneR.top - gh / 2 + 16, scale: .8 }, { autoAlpha: 1, x: mid.x, y: mid.y, scale: 1.15, duration: .7, ease: 'glide' }, 'sweep+=1.3')
      .addLabel('hero', 'sweep+=2.45')
      .to(say, { autoAlpha: 0, y: '-=46', duration: .45, ease: 'power2.in' }, 'hero-=.1')
      .to([$('.op-veil', op), $('.op-lines', op)], { autoAlpha: 0, duration: .5, ease: 'none' }, 'hero')
      .to(ghost, vis ? { x: end.x, y: end.y, scale: 1, duration: 1.15, ease: 'glide' } : { autoAlpha: 0, y: '+=40', duration: .4 }, 'hero+=.25')
      .set(held, { autoAlpha: 1 }, vis ? 'hero+=1.4' : 'hero+=1.3').set(ghost, { autoAlpha: 0 }, 'hero+=1.42');
    return t;
  };

  /* on a phone the file lies below the first screen: it puts itself together when the reader gets there */
  let hurry = 0, file = null;
  const further = () => {
    file = gsap.timeline({ paused: true }).add(sheets(), 0).add(approve(), 2.65);
    new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); file.play(); } }, { threshold: .15 }).observe($('.file', still));
  };
  const WAKE = ['wheel', 'touchstart', 'keydown', 'pointerdown', 'scroll'];
  const run = first => {
    const low = $('.file', still).getBoundingClientRect().top > innerHeight - 90; let at = 0;
    tl = gsap.timeline({ onComplete: done });
    if (first) { const o = opening(); gsap.set(held, { autoAlpha: 0 }); hurry = o.labels.hero; at = hurry + .15; tl.add(o, 0); WAKE.forEach(e => addEventListener(e, skip, { passive: true })); }
    tl.add(papers(), at);
    if (low) further(); else tl.add(sheets(), at + .45).add(approve(), at + (first ? 3.25 : 3.1));
  };
  /* nobody has to wait: any scroll, tap or key goes straight to the headline */
  const skip = e => { if (e.type === 'scroll' && scrollY < 8) return; WAKE.forEach(e => removeEventListener(e, skip)); if (tl && tl.time() < hurry) gsap.to(tl, { time: hurry, duration: .35, ease: 'power1.in' }); };
  const done = () => { WAKE.forEach(e => removeEventListener(e, skip)); if (ghost) { ghost.remove(); ghost = null; } $('.op-lines', op).textContent = ''; delete root.dataset.open; };
  Pages.on('what', { in: run, out() { if (tl && tl.progress() < 1) { gsap.killTweensOf(tl); tl.progress(1); done(); } if (file) file.progress(1); } });
  STEPS.what = { seek(t) { if (!tl) run(true); tl.pause(); tl.time(t); }, get tl() { return tl; } };
})();

/* 2. Is it for me? The same office at 11 pm, twice. One line to drag. The words under it change as the line passes them. */
(() => {
  const pg = $('#p-for-me'); if (!pg) return;
  const box = $('.two', pg), top = $('.two-b', box), inner = $('.two-b svg', box), knob = $('.two-k', box), input = $('input', box), items = $$('.pain', pg), tags = $$('.two-t', box);
  office($('.two-a svg', box), true); office(inner, false);
  const list = matchMedia('(max-width:700px)');
  const view = () => [$('.two-a svg', box), inner].forEach(s => s.setAttribute('viewBox', TALL.matches ? '6 34 588 456' : '-116 40 1396 450'));
  view(); TALL.addEventListener('change', view);

  /* the front picture sits in a frame that slides right while the picture slides left, so nothing is drawn again */
  const REST = TALL.matches ? 62 : 52, pos = { x: LIBS && !RM ? 86 : REST };         // it rests beside the assistant, never across the face; until it is first seen, it waits near the right edge
  const paint = () => {
    const w = box.clientWidth, x = pos.x / 100 * w;
    top.style.transform = `translateX(${x}px)`; inner.style.transform = `translateX(${-x}px)`; knob.style.transform = `translateX(${x}px)`;
    tags[0].style.opacity = pos.x < 16 ? 0 : 1; tags[1].style.opacity = pos.x > 80 ? 0 : 1;
    items.forEach((it, i) => it.classList.toggle('ok', pos.x < (list.matches ? 84 - i * 17 : (i + .5) * 20)));
  };
  const to = LIBS ? gsap.quickTo(pos, 'x', { duration: RM ? .01 : .22, ease: 'power3.out', onUpdate: paint }) : v => { pos.x = v; paint(); };
  let hint = null;
  input.addEventListener('input', () => { if (hint) { hint.kill(); hint = null; } box.classList.add('used'); to(+input.value); });
  new ResizeObserver(paint).observe(box);
  input.value = REST; paint();

  /* the first time it is seen, the line moves by itself once, to show that it can be dragged */
  if (LIBS && !RM) Pages.on('for-me', { in() {
    if (box.classList.contains('used')) return;
    hint = gsap.timeline({ delay: .35, onComplete() { hint = null; input.value = pos.x; } }).to(pos, { x: 22, duration: 2.1, ease: 'glide', onUpdate: paint }).to(pos, { x: REST, duration: 1.3, ease: 'glide', onUpdate: paint }, '+=.55');
  } }, box);
  STEPS['for-me'] = { seek(x) { if (hint) { hint.kill(); hint = null; } pos.x = x; paint(); } };
})();

/* 3. How does it work? One client, one month: from loose papers to a balance sheet that waits for a signature.
   Every sheet has a place in every step (P). Numbers fly from where they are to where they go, so the picture is the working. */
(() => {
  const pg = $('#p-how'); if (!pg) return;
  const stage = $('.pl-stage', pg), world = $('.month', pg), S = {};
  $$('[data-s]', world).forEach(e => { S[e.dataset.s] = e; });
  $('svg', S.mira).innerHTML = bust('mira'); $('svg', S.you).innerHTML = bust('nandini');
  $$('.roll', world).forEach(r => { r.innerHTML = '<span>' + r.textContent.split('|').map(v => `<i>${v}</i>`).join('') + '</span>'; });

  const STEP = [
    { k: 'Papers', t: 'The Client Sends What They Have.', s: 'A bank statement, a bill, a challan, last year\u2019s file. By email or on chat, in any order.' },
    { k: 'Proof', t: 'Every Line Finds Its Proof.', s: 'Each line is matched to its paper. One payment has no bill, so it is held.' },
    { k: 'Entries', t: 'Every Proof Becomes an Entry.', s: 'Debit, credit and GST are written for you. The held line stays out of the books.' },
    { k: 'Your call', t: 'One Doubt Comes to You.', s: 'The bill comes a week late, in Hindi. It is read and matched. You approve it.' },
    { k: 'Trial balance', t: 'The Trial Balance Builds Itself.', s: 'Last year\u2019s balances, plus every entry. Both sides come to 1,34,200.' },
    { k: 'Final accounts', t: 'Then Come the Final Accounts.', s: 'The profit of 15,200 moves to the balance sheet. Both sides come to 1,29,400.' },
    { k: 'Your sign', t: 'The Last Line Is Yours.', s: 'Nothing is final until you say so. Every figure opens to its proof.' },
  ];
  if (!LIBS) return plain($('#month'), STEP);
  const SIZE = { wide: { name: 'wide', w: 1160, h: 420 }, tall: { name: 'tall', w: 343, h: 500 } };
  /* x, y, size, turn */
  const P = {
    wide: [
      { mira: [6, 116], bank: [220, 94, 1, -2], last: [694, 46, 1, 3], chal: [954, 76, 1, -4], inv: [706, 232, 1, -3], pass: [956, 250, 1, 4] },
      { bank: [170, 56, 1.12], last: [900, 6, 1, 3], chal: [944, 120, 1, -4], inv: [884, 196, 1, -2], pass: [940, 334, 1, 3] },
      { bank: [0, 70, .94], jour: [650, 18] },
      { mira: [62, 108, 1.1], bill: [254, 172, 1.15, -6], ask: [482, 58, 1.2], you: [932, 108, 1.1] },
      { jour: [0, 18], last: [513, 14, .7], tb: [690, 40] },
      { tb: [0, 58, .88], pl: [441, 92], bs: [742, 60, .97] },
      { tb: [196, 44, .8, -6], pl: [752, 22, .95, 5], bs: [390, 84, 1.12], you: [1008, 150] },
    ],
    tall: [
      { mira: [0, 0, .62], bank: [118, 32, .62, -3], chal: [4, 152, .72, -5], last: [180, 278, .74, 3], inv: [4, 286, .8, -3], pass: [176, 408, .82, 3] },
      { bank: [0, 0], last: [0, 360, .62, -3], chal: [96, 392, .62, 2], inv: [186, 350, .62, -2], pass: [226, 440, .6, 3] },
      { bank: [96, 0, .46], jour: [0, 158] },
      { you: [252, 0, .6], ask: [6, 104], mira: [0, 356, .8], bill: [150, 352, 1, -4] },
      { jour: [60, 0, .42], last: [226, 30, .5], tb: [0, 166] },
      { tb: [100, 0, .36], pl: [40, 118, .92], bs: [0, 262] },
      { tb: [120, 20, .55, -5], pl: [150, 56, .78, 4], bs: [0, 214], you: [0, 10, .74] },
    ],
  };

  const build = mode => {
    $$('.fl', world).forEach(g => g.remove());
    const pos = P[mode], tl = gsap.timeline({ paused: true }), marks = [];
    const v = (i, k) => { const p = pos[i][k]; return { x: p[0], y: p[1], scale: p[2] || 1, rotation: p[3] || 0 }; };
    /* the right edge and the middle of something inside a sheet, on the stage, during step i */
    const at = (el, i) => { let x = el.offsetWidth, y = el.offsetHeight / 2, n = el; while (!n.dataset.s) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } const p = v(i, n.dataset.s); return { x: p.x + x * p.scale, y: p.y + y * p.scale, s: p.scale }; };
    const come = (k, i, t, d = .8) => tl.fromTo(S[k], { ...v(i, k), y: v(i, k).y + 44, autoAlpha: 0 }, { ...v(i, k), autoAlpha: 1, duration: d, immediateRender: false }, t);
    const leave = (ks, t, d = .35) => tl.to(ks.map(k => S[k]), { autoAlpha: 0, duration: d, ease: 'power1.in' }, t);
    const shift = (k, i, t) => tl.to(S[k], { ...v(i, k), duration: .95, ease: 'glide' }, t);
    const show = (els, t, gap = .05) => tl.fromTo(els, { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: .32, stagger: gap }, t);
    const tint = (el, t) => tl.fromTo(el, { '--h': 0 }, { '--h': 1, duration: .4, ease: 'power2.out' }, t);
    const roll = (el, n, t) => tl.to($('span', el), { y: -20 * n, duration: .42, ease: 'glide' }, t);
    const fly = (from, to, t, i, text, stay) => {
      const g = document.createElement('b'), a = at(from, i), b = at(to, i), d = .62; g.className = 'fl'; g.textContent = text || to.textContent.trim(); world.appendChild(g);
      gsap.set(g, { xPercent: -100, yPercent: -50, transformOrigin: '100% 50%', x: a.x + 9 * a.s, y: a.y, scale: a.s });
      tl.set(g, { autoAlpha: 1 }, t).to(g, { x: b.x + 9 * b.s, scale: b.s, duration: d, ease: 'power2.inOut' }, t).to(g, { y: b.y, duration: d, ease: 'power3.inOut' }, t).set(g, { autoAlpha: 0 }, t + d);
      if (!stay) tl.fromTo(to, { autoAlpha: 0 }, { autoAlpha: 1, duration: .1 }, t + d - .04);
      return t + d;
    };
    let t = 0;

    /* papers */
    marks.push(t);
    const m = v(0, 'mira');
    tl.fromTo(S.mira, { ...m, scale: m.scale * .8, autoAlpha: 0 }, { ...m, autoAlpha: 1, duration: .6 }, .1);
    ['bank', 'last', 'inv', 'chal', 'pass'].forEach((k, n) => {
      const b = v(0, k), u = .7 + n * .36;
      tl.fromTo(S[k], { x: m.x + 80 * m.scale, y: m.y + 60 * m.scale, scale: .1, rotation: b.rotation * 5 }, { ...b, duration: .95 }, u).fromTo(S[k], { autoAlpha: 0 }, { autoAlpha: 1, duration: .14, ease: 'none' }, u);
    });
    t = 3.9;

    /* proof */
    marks.push(t); leave(['mira'], t); tl.to($$('.p-src', world), { autoAlpha: 0, duration: .25 }, t);
    ['bank', 'last', 'chal', 'inv', 'pass'].forEach(k => shift(k, 1, t));
    [['open', 'last'], ['gst', 'chal'], ['aruna', 'inv'], ['raj'], ['own', 'pass']].forEach(([r, k], n) => {
      const u = t + 1 + n * .8, row = $(`[data-r=${r}]`, S.bank), chip = $('.p-chip', row), c = at(chip, 1);
      if (k) tl.to(S[k], { x: c.x - chip.offsetWidth * c.s, y: c.y - 16, scale: .32, rotation: 0, duration: .55, ease: 'glide' }, u).to(S[k], { autoAlpha: 0, duration: .16 }, u + .42);
      tl.fromTo(chip, { autoAlpha: 0, scale: .6, transformOrigin: '0 50%' }, { autoAlpha: 1, scale: 1, duration: .45, ease: 'back.out(2.2)' }, u + (k ? .46 : .12));
      tint(row, u + (k ? .5 : .08));
    });
    t += 5.5;

    /* entries */
    marks.push(t); shift('bank', 2, t); come('jour', 2, t + .15);
    const line = r => $(`[data-r=${r}] > b`, S.bank), entry = e => $(`[data-e=${e}]`, S.jour), wait = $('.wait', S.jour);
    const words = e => $$('.jr > span, .jr > i', entry(e)), nums = e => $$('.jr > b', entry(e)).filter(b => b.textContent.trim());
    const write = (e, src, u) => { show(words(e), u, .03); nums(e).forEach((b, n) => fly(src, b, u + n * .1, 2)); };
    write('gst', line('gst'), t + 1); write('sale', $('[data-r=aruna] .p-chip', S.bank), t + 1.75); write('aruna', line('aruna'), t + 2.65);
    tl.fromTo(wait, { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: .45 }, t + 3.4).fromTo([...words('raj'), ...nums('raj')], { autoAlpha: 0 }, { autoAlpha: 1, duration: .01, immediateRender: true }, t + 6);
    write('own', line('own'), t + 3.85);
    t += 5.4;

    /* the doubt */
    marks.push(t); leave(['bank', 'jour'], t + .1, .45);
    const w = at(wait, 2), ask = v(3, 'ask'), M = v(3, 'mira'), Y = v(3, 'you'), yes = $('.yes', S.ask), b = at(yes, 3), mid = { x: b.x - yes.offsetWidth / 2 * b.s, y: b.y }, q = $$('.ask-q p', S.ask);
    tl.fromTo(S.ask, { x: w.x - wait.offsetWidth * w.s, y: w.y - 30, scale: .4, autoAlpha: 0 }, { ...ask, autoAlpha: 1, duration: .9, ease: 'glide' }, t);
    come('mira', 3, t + .5); come('you', 3, t + .6);
    tl.fromTo(S.bill, { x: M.x + 70 * M.scale, y: M.y + 60 * M.scale, scale: .12, rotation: -40 }, { ...v(3, 'bill'), duration: .95 }, t + 1.8).fromTo(S.bill, { autoAlpha: 0 }, { autoAlpha: 1, duration: .14, ease: 'none' }, t + 1.8)
      .to(q[0], { autoAlpha: 0, y: -8, duration: .2, ease: 'power1.in' }, t + 2.6).fromTo(q[1], { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .5 }, t + 2.8)
      .fromTo(yes, { opacity: .35 }, { opacity: 1, duration: .4 }, t + 2.9)
      .fromTo($('.tap', world), { x: Y.x + 30 * Y.scale, y: Y.y + 100 * Y.scale, scale: 1, autoAlpha: 0 }, { x: mid.x + 60, y: mid.y + 4, autoAlpha: 1, duration: .85, ease: 'glide' }, t + 3.3)
      .to($('.tap', world), { scale: .7, duration: .14, ease: 'power2.in' }, t + 4.2).to(yes, { scale: .96, duration: .14, ease: 'power2.in' }, t + 4.2)
      .fromTo($('.done', S.ask), { clipPath: 'circle(0% at 68% 50%)' }, { clipPath: 'circle(110% at 68% 50%)', duration: .55, ease: 'power2.out' }, t + 4.36)
      .to($('.tap', world), { scale: 1.9, autoAlpha: 0, duration: .45, ease: 'power2.out' }, t + 4.36)
      .to(S.ask, { backgroundColor: '#EAF4DF', color: '#174D2B', duration: .5, ease: 'none' }, t + 4.45);
    t += 6.1;

    /* trial balance */
    marks.push(t); leave(['mira', 'you', 'bill'], t);
    const home = v(4, 'jour'), rj = (() => { const e = entry('raj'); return { x: home.x + e.offsetLeft * home.scale, y: home.y + e.offsetTop * home.scale }; })();
    tl.set(wait, { autoAlpha: 0 }, t).to(S.ask, { x: rj.x, y: rj.y, scale: .3 * home.scale, autoAlpha: 0, duration: .7, ease: 'glide' }, t);
    come('jour', 4, t + .1, .6); tint(entry('raj'), t + .6); come('tb', 4, t + .3); come('last', 4, t + .55, .6);
    const T = k => $(`[data-t=${k}] .n, [data-t=${k}] .roll`, S.tb), old = k => $(`[data-l=${k}] b`, S.last), name = k => $(`[data-t=${k}] > span`, S.tb);
    const amt = (e, n) => nums(e)[n]; let u = t + 1.35;
    show([name('bank'), name('cap'), name('gst')], u, .08); fly(old('bank'), T('bank'), u, 4, '1,12,400'); fly(old('cap'), T('cap'), u + .1, 4); fly(old('gst'), T('gst'), u + .2, 4, '1,800');
    leave(['last'], u + 1.05);
    u += 1.15; const beat = .58, on = .6;
    fly(amt('gst', 0), T('gst'), u, 4, '1,800', 1); fly(amt('gst', 1), T('bank'), u + .08, 4, '1,800', 1); roll(T('gst'), 1, u + on); roll(T('bank'), 1, u + on + .08); u += beat;
    show(name('sale'), u); fly(amt('sale', 1), T('sale'), u, 4); fly(amt('sale', 2), T('gst'), u + .08, 4, '3,600', 1); roll(T('gst'), 2, u + on + .08); u += beat;
    fly(amt('aruna', 0), T('bank'), u, 4, '23,600', 1); roll(T('bank'), 2, u + on); u += beat;
    show(name('rep'), u); fly(amt('raj', 0), T('rep'), u, 4); fly(amt('raj', 1), T('bank'), u + .08, 4, '4,800', 1); roll(T('bank'), 3, u + on + .08); u += beat;
    show(name('dep'), u); fly(amt('own', 0), T('dep'), u, 4); fly(amt('own', 1), T('bank'), u + .08, 4, '50,000', 1); roll(T('bank'), 4, u + on + .08); u += beat + .75;
    tl.fromTo($('.sum', S.tb), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .45 }, u).fromTo($('.agree', S.tb), { autoAlpha: 0 }, { autoAlpha: 1, duration: .3 }, u + .3);
    t = u + 1.7;

    /* the accounts */
    marks.push(t); leave(['jour'], t); shift('tb', 5, t); come('pl', 5, t + .35); come('bs', 5, t + .5);
    const R = (k, p) => $(`[data-p=${p}]`, S[k]), put = (from, k, p, u, text) => { const r = R(k, p); show($('span', r), u, 0); fly(from, $('b', r), u, 5, text); };
    ['sale', 'rep'].forEach((k, n) => { tint($(`[data-t=${k}]`, S.tb), t + 1.05 + n * .12); put(T(k), 'pl', k, t + 1.2 + n * .16); });
    const pf = R('pl', 'profit'); tl.fromTo(pf, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .45 }, t + 2.15);
    [['cap'], ['gst', '3,600'], ['bank', '79,400'], ['dep']].forEach(([k, x], n) => { tint($(`[data-t=${k}]`, S.tb), t + 2.55 + n * .1); put(T(k), 'bs', k, t + 2.7 + n * .13, x); });
    put($('b', pf), 'bs', 'prof', t + 3.8);
    tl.fromTo($$('.sum', S.bs), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .45 }, t + 4.55);
    t += 6.2;

    /* the signature is left empty */
    marks.push(t); ['tb', 'pl', 'bs'].forEach(k => shift(k, 6, t)); come('you', 6, t + .35);
    tl.fromTo($('.signs', S.bs), { autoAlpha: 0 }, { autoAlpha: 1, duration: .5 }, t + .9).fromTo($('.pen', S.bs), { autoAlpha: 0, x: 90, y: -50, rotation: 22 }, { autoAlpha: 1, x: 0, y: 0, rotation: 0, duration: 1 }, t + 1.1);
    tl.to({}, { duration: .1 }, t + 3.2);
    return { tl, marks };
  };

  const pl = player($('#month'), STEP, build);
  fitWorld(stage, world, () => TALL.matches ? SIZE.tall : SIZE.wide, d => pl.set(d.name));
  STEPS.how = pl;
})();

/* 4. Is it worth it? One lit window is one person who writes up books all year. Move the slider: the building answers. */
(() => {
  const pg = $('#p-worth'); if (!pg) return;
  const svg = $('.block svg', pg), input = $('input', pg), out = { c: $('#w-c'), h: $('#w-h'), p: $('#w-p'), w: $('#w-w') };
  const HOURS = 200, YEAR = 2000;                                   // hours a year for one client; working hours a year for one person
  const X = i => 104 + i * 97, Y = f => 54 + f * 66, tones = ['#7A4F2F', '#5F4A7A', '#2F6A62', '#8A4434'];
  const pane = (i, f, n) => {
    const x = X(i), y = Y(f), c = tones[(i * 2 + f) % 4], lean = (i + f) % 3;
    return `${rect(x, y, 76, 52, '#0C3B44', 3)}<path d="M${x + 6},${y + 46} L${x + 34},${y + 6} h14 L${x + 20},${y + 46}Z" fill="#2B6C75" opacity=".35"/>
      <g class="lit" data-n="${n}"><rect x="${x}" y="${y}" width="76" height="52" rx="3" fill="#FFDF94"/><path d="M${x + 12},${y} h52 v3.5 h-52z" fill="#fff"/><circle cx="${x + (lean === 1 ? 44 : 32)}" cy="${y + 23}" r="8" fill="${c}"/><path d="M${x + (lean === 1 ? 30 : 18)},${y + 45} q2,-14 14,-14 q12,0 14,14z" fill="${c}"/>${rect(x + 4, y + 44, 68, 8, '#A06B3D')}${rect(x + (lean === 1 ? 10 : 50), y + 30, 17, 14, '#fff', 1)}${st(`M${x + (lean === 1 ? 12 : 52)},${y + 34} h13 M${x + (lean === 1 ? 12 : 52)},${y + 39} h13`, '#C78829', 1.6)}</g>
      ${st(`M${x + 38},${y} v52`, '#E9D9BC', 2.5)}${rect(x - 4, y + 52, 84, 5, '#D8C39C', 1)}`;
  };
  /* windows light up floor by floor from the street, not in a straight line */
  const ORDER = [2, 0, 4, 1, 3]; let wins = '';
  for (let f = 0; f < 4; f++) for (let i = 0; i < 5; i++) wins += pane(i, f, (3 - f) * 5 + ORDER.indexOf(i) + 1);
  const star = [[40, 60], [70, 150], [634, 130], [700, 118], [690, 210], [30, 240], [640, 262]].map(([x, y], i) => `<circle class="zed" style="animation-delay:${-i * .6}s" cx="${x}" cy="${y}" r="${1.6 + i % 2}" fill="#E9F4F1"/>`).join('');
  const palm = `<g transform="translate(694 404)">${st('M0,0 C-6,-60 2,-120 -6,-186', '#5A4030', 11)}<g class="sway" style="transform-origin:-6px -186px" fill="#2A7A62"><path d="M-6,-186 C-50,-214 -84,-196 -96,-164 C-66,-184 -36,-182 -6,-186Z"/><path d="M-6,-186 C-40,-236 -72,-240 -96,-226 C-60,-222 -30,-206 -6,-186Z"/><path d="M-6,-186 C-8,-236 14,-258 40,-256 C18,-240 2,-214 -6,-186Z"/><path d="M-6,-186 C34,-222 66,-212 82,-186 C50,-198 24,-194 -6,-186Z"/><path d="M-6,-186 C30,-190 58,-166 60,-132 C40,-160 18,-176 -6,-186Z"/><circle cx="-12" cy="-180" r="8" fill="#8A5A2F"/><circle cx="4" cy="-178" r="8" fill="#A06B3D"/></g></g>`;
  const stall = `<g transform="translate(24 404)">${rect(0, -46, 74, 46, '#B4472C', 2)}<path d="M-8,-74 h90 v14 q-5,9 -11,0 q-6,9 -12,0 q-5,9 -11,0 q-6,9 -12,0 q-5,9 -11,0 q-6,9 -12,0 q-5,9 -11,0 q-6,9 -10,0z" fill="#F4E3BF"/>${st('M2,-60 V-46 M72,-60 V-46', '#7A4F2F', 4)}${rect(-4, -48, 82, 7, '#7A4F2F', 1)}<path d="M16,-48 v-13 h22 v13z M38,-58 h8 l4,-5" fill="#C3D8D4" stroke="#C3D8D4" stroke-width="3"/><g class="steam">${st('M24,-68 q5,-7 0,-14', '#E9F4F1', 2.4)}</g>${word(37, -17, 'Chai', 20, '#fff', 'text-anchor="middle" font-weight="680"')}</g>`;
  const scooter = `<g transform="translate(592 404)"><circle cx="0" cy="-11" r="11" fill="#0B2F36"/><circle cx="58" cy="-11" r="11" fill="#0B2F36"/><circle cx="0" cy="-11" r="4" fill="#C3D8D4"/><circle cx="58" cy="-11" r="4" fill="#C3D8D4"/><path d="M-6,-20 q4,-22 28,-22 h6 q4,16 18,16 l-6,-36 h9 l10,42 -8,8 H8z" fill="#EBB54D"/><path d="M-8,-46 h34 q4,8 -4,9 h-28z" fill="#5A2F24"/>${st('M44,-64 h13', '#0B2F36', 4)}</g>`;
  svg.innerHTML = `<circle cx="664" cy="62" r="24" fill="#E9F4F1"/>${star}
    <path d="M0,404 V286 h44 v-34 h52 v60 h20 V404Z M584,404 V262 h46 v34 h40 v-24 h50 V404Z" fill="#0A343C"/>
    ${rect(76, 26, 544, 14, '#D8C39C', 3)}${rect(84, 40, 528, 364, '#C9A878')}${rect(84, 40, 528, 10, '#A98757')}${rect(84, 336, 528, 68, '#8F6E45')}${wins}
    ${rect(112, 317, 472, 38, '#0F5C49', 5)}${word(348, 343, 'Your Firm, Chartered Accountants', 21, '#FFFFFF', 'text-anchor="middle" font-weight="640"')}
    ${rect(306, 362, 84, 42, '#FFDF94', 2)}${st('M348,362 v42', '#8F6E45', 3)}${rect(140, 364, 118, 40, '#6E5636', 2)}${st('M140,374 h118 M140,384 h118 M140,394 h118', '#5A4629', 2)}${rect(438, 364, 118, 40, '#6E5636', 2)}${st('M438,374 h118 M438,384 h118 M438,394 h118', '#5A4629', 2)}
    ${palm}${rect(-200, 404, 1120, 60, '#0B2F36')}${st('M-40,430 h60 M90,430 h60 M220,430 h60 M350,430 h60 M480,430 h60 M610,430 h60 M740,430 h60', '#3D6A70', 4)}${stall}${scooter}`;

  const lit = $$('.lit', svg).sort((a, b) => a.dataset.n - b.dataset.n); let on = 0;
  const shine = (g, v) => { g.style.opacity = v; }, quick = RM || !LIBS;
  lit.forEach(g => shine(g, 0));
  const light = n => {
    lit.forEach((g, i) => {
      const want = i < n, is = i < on; if (want === is) return; if (LIBS) gsap.killTweensOf(g);
      if (quick) shine(g, want ? 1 : 0);
      else if (want) gsap.timeline({ delay: Math.max(0, i - on) * .06 }).set(g, { opacity: .9 }).set(g, { opacity: .15 }, .06).set(g, { opacity: 1 }, .15).set(g, { opacity: .4 }, .22).set(g, { opacity: 1 }, .3);   // a tube light starting
      else gsap.to(g, { opacity: 0, duration: .18, delay: Math.max(0, on - 1 - i) * .04, ease: 'none' });
    });
    on = n;
  };
  const c = { h: 0 };
  const set = (v, quiet) => {
    const h = v * HOURS, p = h / YEAR; out.c.textContent = v; out.p.textContent = p; out.w.textContent = p === 1 ? 'person' : 'people';
    input.style.setProperty('--f', (v - 10) / 190); input.setAttribute('aria-valuetext', `${v} clients: about ${whole(h)} hours a year, or ${p} ${p === 1 ? 'person' : 'people'} for the full year`);
    if (quick || quiet) { c.h = h; out.h.textContent = whole(h); } else gsap.to(c, { h, duration: .5, ease: 'power2.out', overwrite: true, onUpdate() { out.h.textContent = whole(c.h); } });
    light(p);
  };
  input.addEventListener('input', () => set(+input.value));
  /* the windows light up, and the hours count up from nothing, when the building is first seen */
  if (quick) set(+input.value, true); else { out.h.textContent = '0'; Pages.on('worth', { in() { gsap.delayedCall(.3, () => set(+input.value)); } }, svg); }
  STEPS.worth = { seek(v) { input.value = v; set(v, true); gsap.killTweensOf(lit); lit.forEach((g, i) => gsap.set(g, { opacity: i < v / 10 ? 1 : 0 })); on = v / 10; } };
})();

/* 5. Is it safe? One file, followed through six rooms. The rooms stand in a row and the picture walks along them. */
(() => {
  const pg = $('#p-safe'); if (!pg) return;
  const stage = $('.pl-stage', pg), world = $('.trip', pg), row = $('.rooms', pg), actor = $('.actor', pg), INK = '#0F3B3C', TEAL = '#12727B';
  const base = (wall, low, floor, edge) => rect(0, 0, 1161, 420, wall) + rect(0, 292, 1161, 60, low) + rect(0, 350, 1161, 70, floor) + rect(0, 350, 1161, 8, edge);
  const mid = 'text-anchor="middle"', B = 'font-weight="660"', field = (y, t) => rect(600, y, 156, 36, '#EAF4F1', 6) + word(612, y + 24, t, 17, INK);
  const plant = (x, y) => `<g transform="translate(${x} ${y})"><g class="sway" style="transform-origin:0 -40px" fill="#2A7A62"><path d="M0,-40 C-44,-70 -46,-118 -30,-140 C-12,-112 -2,-80 0,-40Z"/><path d="M0,-40 C-6,-92 12,-140 34,-152 C40,-112 26,-70 0,-40Z" fill="#3C9474"/><path d="M0,-40 C28,-62 60,-66 76,-56 C60,-36 28,-30 0,-40Z"/><path d="M0,-40 C-26,-58 -58,-58 -72,-44 C-54,-28 -26,-28 0,-40Z" fill="#3C9474"/></g><path d="M-26,-42 h52 l-8,42 h-36z" fill="#C44E6C"/></g>`;
  const lock = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${st('M-11,-4 v-9 a11,11 0 0 1 22,0 v9', '#7A5A1E', 5.5)}${rect(-18, -5, 36, 29, '#EBB54D', 5)}<circle cx="0" cy="7" r="4" fill="#7A5A1E"/>${rect(-1.8, 8, 3.6, 9, '#7A5A1E', 1)}</g>`;
  const tree = x => `<g transform="translate(${x} 318)">${rect(-5, -44, 10, 44, '#7A4F2F')}<circle cx="0" cy="-66" r="34" fill="#3C9474"/><circle cx="-20" cy="-50" r="22" fill="#2A7A62"/><circle cx="20" cy="-50" r="22" fill="#2A7A62"/></g>`;

  const ROOMS = [
    /* your desk */
    base('#DDF0EA', '#CCE4DC', '#C6925F', '#D9A876') + rect(84, 56, 190, 176, '#fff', 6) + rect(94, 66, 170, 156, '#BFE3F0', 3) + `<circle cx="222" cy="104" r="20" fill="#FFE9A8"/><path d="M94,222 v-40 q40,-34 84,-6 q46,-26 86,8 v38z" fill="#9FD0B4"/>` + st('M179,66 v156 M94,144 h170', '#fff', 6)
      + plant(306, 352) + rect(900, 206, 190, 9, '#7A4F2F', 2) + ['#C44E6C', '#E5A83C', '#12727B', '#E9785B', '#7A6BC4'].map((c, i) => rect(914 + i * 25, 134, 22, 72, c, 2) + rect(919 + i * 25, 146, 12, 20, '#fff', 1, 'opacity=".85"')).join('') + tea(880, 352, true)
      + `${rect(376, 48, 408, 278, INK, 14)}${rect(390, 62, 380, 250, '#fff', 6)}<path d="M336,326 H824 l12,24 H324z" fill="#C3D8D4"/><path d="M336,326 H824 l3,7 H333z" fill="#A9C4BF"/>` + word(410, 96, 'Send papers', 21, INK, B)
      + `<rect class="drop" x="410" y="112" width="172" height="180" rx="10" fill="#F1F8F6" stroke="${TEAL}" stroke-width="2.4" stroke-dasharray="7 7"/>` + field(112, 'Mira Studio') + field(156, 'April 2026')
      + `<g class="pw"><rect x="600" y="200" width="156" height="36" rx="6" fill="#FFF3E6" stroke="#C4552E" stroke-width="2" stroke-dasharray="6 6"/>${word(612, 224, 'Password', 17, '#A33E1B')}</g><path class="no" d="M596,238 L760,198" fill="none" stroke="#C4552E" stroke-width="5" stroke-linecap="round"/>` + `<g class="never">${word(678, 276, 'We never ask.', 20, '#A33E1B', mid + ' ' + B)}</g>`,
    /* on the road */
    rect(0, 0, 1161, 420, '#CDE9F5') + `<circle cx="1000" cy="86" r="34" fill="#FFE9A8"/><g class="cloud" fill="#fff"><path d="M190,96 a26,26 0 0 1 50,-10 a22,22 0 0 1 36,16 h-90 a14,14 0 0 1 4,-6z"/><path d="M800,130 a22,22 0 0 1 42,-10 a18,18 0 0 1 32,14 h-78 a12,12 0 0 1 4,-4z"/></g><path d="M0,322 V262 Q150,196 320,250 Q470,190 640,246 Q820,188 980,244 Q1080,216 1161,236 V322Z" fill="#A9D8BD"/>`
      + `<g class="trees">${[60, 330, 600, 870, 1140, 1410].map(tree).join('')}</g>` + rect(0, 316, 1161, 104, '#4F7A80') + rect(0, 316, 1161, 7, '#EAF4F1') + `<g class="dash">${st(Array.from({ length: 16 }, (_, i) => `M${i * 100 - 40},376 h54`).join(' '), '#EAF4F1', 6)}</g>`
      + `<g class="van"><ellipse cx="596" cy="346" rx="190" ry="9" fill="#2F5960"/><path d="M414,176 a16,16 0 0 1 16,-16 H674 V318 H414Z" fill="#E9785B"/><path d="M674,196 h56 q8,0 13,7 l31,44 q4,6 4,13 v58 H674Z" fill="#CB5E43"/><path d="M692,212 h36 l27,38 h-63z" fill="#CDE9F5"/>${rect(414, 292, 364, 12, '#A5432B')}${rect(444, 178, 158, 98, '#fff', 8)}${rect(770, 286, 12, 14, '#FFE9A8', 3)}
        ${[482, 712].map(x => `<g class="wheel"><circle cx="${x}" cy="320" r="29" fill="${INK}"/><circle cx="${x}" cy="320" r="13" fill="#C3D8D4"/>${st(`M${x - 11},320 h22 M${x},309 v22`, INK, 3.4)}</g>`).join('')}${lock(640, 226, 1.25)}</g>`,
    /* lockers */
    base('#E6DDF3', '#D9CBEB', '#B59AD3', '#C9B3E1') + Array.from({ length: 30 }, (_, n) => { const x = 100 + (n % 10) * 96, y = 74 + Math.floor(n / 10) * 91; return rect(x + 3, y + 3, 90, 85, '#9C8FCB', 5) + rect(x + 10, y + 10, 76, 71, '#8C7EC0', 3) + `<circle cx="${x + 48}" cy="${y + 58}" r="8" fill="#E6DDF3"/>` + rect(x + 26, y + 20, 44, 16, '#E6DDF3', 2); }).join('')
      + rect(396, 165, 90, 85, '#9C8FCB', 5) + rect(403, 172, 76, 71, '#6656A6', 3) + word(441, 192, 'Another', 16.5, '#fff', mid) + word(441, 210, 'firm', 16.5, '#fff', mid) + lock(441, 228, .52) + rect(675, 165, 90, 85, '#9C8FCB', 5) + rect(682, 172, 76, 71, '#6656A6', 3) + word(720, 192, 'Another', 16.5, '#fff', mid) + word(720, 210, 'firm', 16.5, '#fff', mid) + lock(720, 228, .52)
      + rect(488, 112, 184, 190, '#5A4A8C', 10) + rect(500, 124, 160, 166, '#2F2454', 6) + `<g class="door">${rect(500, 124, 160, 166, '#B9ACE0', 6)}${rect(511, 135, 138, 144, '#A99BD6', 4)}${rect(526, 144, 108, 30, '#fff', 4)}${word(580, 165, 'Your firm', 19, '#3D2F66', mid + ' ' + B)}<g class="dial"><circle cx="580" cy="228" r="34" fill="#EBB54D"/><circle cx="580" cy="228" r="24" fill="#F9E3AE"/>${st('M580,208 v40 M560,228 h40', '#7A5A1E', 5)}</g></g>`
      + st('M500,0 V22 M660,0 V22', '#5A4A8C', 3) + rect(462, 20, 236, 46, '#5A4A8C', 8) + rect(467, 25, 226, 36, '#fff', 5) + word(580, 50, 'Kept in India', 21, INK, mid + ' ' + B),
    /* the reading table */
    base('#FBE6D8', '#F6D7C3', '#C98F6B', '#DBA683') + rect(110, 82, 150, 112, '#fff', 5) + `<path d="M122,182 l38,-52 26,30 18,-16 44,38z" fill="#7CC2B5"/><circle cx="222" cy="112" r="12" fill="#EBB54D"/>` + plant(900, 352) + tea(270, 352, false) + pile(1010, 352, 6)
      + `<g transform="rotate(-1.2 580 200)">${rect(440, 24, 280, 336, '#3A2420', 4, 'opacity=".14" transform="translate(8 10)"')}${rect(440, 24, 280, 336, '#fff', 4)}</g>` + word(464, 66, 'Tax invoice MS-042', 21, INK, B) + st('M464,82 h232', INK, 2.4)
      + [['GSTIN', '27AAAAA0000A1Z5', 116], ['PAN', 'AAAAA0000A', 152], ['Account', '0000 0000 4471', 188]].map(([a, b, y]) => word(464, y, a, 17.5, '#3D6662') + word(696, y, b, 17.5, INK, 'text-anchor="end"') + `<g class="cover">${rect(540, y - 20, 160, 28, INK, 4)}</g>`).join('') + st('M464,212 h232', '#C9DAD6', 2)
      + [['Taxable', '20,000', 244], ['GST', '3,600', 280], ['Total', '23,600', 320]].map(([a, b, y]) => `<rect class="see" x="456" y="${y - 24}" width="248" height="33" rx="4" fill="#D5EBCB"/>` + word(464, y, a, 18.5, '#3D6662') + word(696, y, b, 19.5, INK, 'text-anchor="end" ' + B)).join('')
      + `<g class="lens"><path d="M32,34 L74,80" stroke="#7A4F2F" stroke-width="15" stroke-linecap="round"/><circle r="47" fill="#8FD6CB" fill-opacity=".3" stroke="${TEAL}" stroke-width="9"/><path d="M-28,-14 a32,32 0 0 1 20,-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><g transform="translate(62 66)">${rect(-22, -16, 44, 32, TEAL, 8)}${word(0, 7, 'AI', 20, '#fff', mid + ' font-weight="700"')}</g></g>`,
    /* the register */
    base('#FBF1DA', '#F4E4BE', '#B98A5E', '#CFA377') + rect(120, 60, 160, 120, '#C79763', 5) + rect(128, 68, 144, 104, '#fff', 2) + word(200, 108, 'Please sign', 20, INK, mid + ' ' + B) + word(200, 136, 'the register', 20, INK, mid + ' ' + B) + plant(980, 352) + tea(900, 352, true)
      + `<path d="M356,352 V92 a10,10 0 0 1 10,-10 H794 a10,10 0 0 1 10,10 V352Z" fill="#A3312B"/><path d="M356,352 V92 a10,10 0 0 1 10,-10 h16 V352Z" fill="#7F211D"/>` + st('M369,110 v220', '#F4D9A0', 2.4, 'stroke-dasharray="9 7"') + rect(394, 98, 396, 254, '#FFFDF6', 3) + st('M480,98 V352 M628,98 V352', '#E7A79B', 2)
      + word(408, 126, 'Time', 16.5, '#3D6662') + word(494, 126, 'Who', 16.5, '#3D6662') + word(642, 126, 'What', 16.5, '#3D6662') + st('M394,138 H790', INK, 2)
      + [['10:42', 'Rohan', 'opened'], ['10:58', 'CA Nandini', 'approved'], ['11:20', 'Rohan', 'downloaded']].map(([a, b, c], n) => { const y = 176 + n * 52; return st(`M394,${y + 17} H790`, '#D9CFB4', 1.6) + `<g class="log" ${KAL} font-size="23" fill="#1F3F9A"><text x="406" y="${y}">${a}</text><text x="492" y="${y}">${b}</text><text x="640" y="${y}">${c}</text></g>`; }).join('')
      + `<g class="rub"><g transform="rotate(-14)">${rect(-38, -20, 76, 40, '#E88AA0', 8)}${rect(-38, -20, 30, 40, '#5B8FD0', 8)}${rect(-14, -20, 8, 40, '#fff')}</g></g>`,
    /* the way out */
    base('#DDF0EA', '#CCE4DC', '#C6925F', '#D9A876') + rect(690, 62, 190, 290, '#7A4F2F', 4) + rect(702, 74, 166, 278, '#CDE9F5') + `<circle cx="826" cy="122" r="22" fill="#FFE9A8"/><path d="M702,352 v-70 q42,-30 84,-8 q44,-22 82,6 v72z" fill="#9FD0B4"/><path d="M868,74 l74,-26 v328 l-74,-24z" fill="#A06B3D"/><circle cx="884" cy="218" r="6" fill="#EBB54D"/>` + plant(1050, 352) + rect(120, 80, 160, 118, '#fff', 5) + `<path d="M132,186 l42,-56 28,32 20,-18 46,42z" fill="#7CC2B5"/>`
      + `<g>${rect(384, 40, 124, 104, '#fff', 8)}${rect(384, 40, 124, 28, '#C44E6C', 8)}${rect(384, 56, 124, 12, '#C44E6C')}${word(446, 61, 'Within', 17, '#fff', mid + ' ' + B)}${word(446, 103, '30', 34, INK, mid + ' font-weight="720"')}${word(446, 130, 'days', 19, INK, mid)}</g>`
      + `<g class="strips">${Array.from({ length: 9 }, (_, i) => rect(397 + i * 11.4, 268, 7, 64, '#fff', 1)).join('')}</g><g class="p-copy">${rect(400, 150, 92, 84, '#fff', 3)}${word(446, 184, 'Our', 19, INK, mid)}${word(446, 207, 'copy', 19, INK, mid)}</g><path d="M372,222 h148 a8,8 0 0 1 8,8 v42 h-164 v-42 a8,8 0 0 1 8,-8z" fill="${TEAL}"/>${rect(388, 228, 116, 7, INK, 3)}<circle cx="510" cy="254" r="5" fill="#8BE0A8"/>${st('M376,272 V352 M516,272 V352', TEAL, 8)}`
      + `<g class="carton"><path d="M560,262 h132 v80 h-132z" fill="#C79763"/><path d="M560,262 l-18,-24 h54 l10,24z M692,262 l18,-24 h-54 l-10,24z" fill="#DBB184"/>${rect(576, 226, 40, 40, '#A3312B', 2)}${rect(620, 216, 30, 50, '#fff', 2)}${rect(654, 230, 24, 36, '#E5A83C', 2)}<path d="M560,262 h132 v80 h-132z" fill="#C79763"/>${rect(576, 282, 100, 38, '#fff', 4)}${word(626, 308, 'All yours', 20, INK, mid + ' ' + B)}${st('M548,344 H704', INK, 5)}<circle cx="572" cy="350" r="7" fill="${INK}"/><circle cx="680" cy="350" r="7" fill="${INK}"/></g>`,
  ];
  row.innerHTML = ROOMS.map(r => `<svg viewBox="0 0 1160 420">${r}</svg>`).join('');
  const R = $$('svg', row);

  const STEP = [
    { k: 'You send', t: 'You Send the File. Never a Password.', s: 'There is no box for a GST, income tax or bank password. We never ask.' },
    { k: 'On the way', t: 'It Travels Locked.', s: 'Files are encrypted on the way, and while they are stored.' },
    { k: 'Kept', t: 'It Gets Its Own Locker, in India.', s: 'No other firm can see it. Inside your firm, you choose who opens which client.' },
    { k: 'AI reads', t: 'ID Numbers Are Covered First.', s: 'Full PAN, GSTIN, Aadhaar and account numbers are never sent to an AI model.' },
    { k: 'The register', t: 'Every Look Is Written Down.', s: 'Who opened it, changed it or downloaded it, and when. No one can edit the log, not even us.' },
    { k: 'You leave', t: 'Leave, and It All Goes with You.', s: 'We delete our copy within 30 days, except what the law says to keep.' },
  ];
  if (!LIBS) return plain($('#trip'), STEP);
  const build = mode => {
    const off = mode === 'tall' ? 350 : 0, tl = gsap.timeline({ paused: true }), marks = [], g = (i, s) => $(s, R[i]), gg = (i, s) => $$(s, R[i]);
    const put = (x, y, s = 1) => ({ x: x - off, y, scale: s, xPercent: -50, yPercent: -50 }), lines = $$('i', actor), real = lines.map(l => l.dataset.t);
    const walk = (i, t) => { tl.to(row, { x: -i * 1160 - off, duration: 1.15, ease: 'glide' }, t); };
    let t = 0;
    lines.forEach((l, n) => { l.textContent = real[n]; }); gsap.set(row, { x: -off });

    marks.push(t);
    tl.fromTo(actor, { ...put(300, 236, 1.1), rotation: -9, autoAlpha: 0 }, { autoAlpha: 1, duration: .4 }, .2).to(actor, { ...put(496, 202, 1), rotation: 0, duration: 1, ease: 'glide' }, .8)
      .fromTo(g(0, '.drop'), { fill: '#F1F8F6' }, { fill: '#D5EBCB', duration: .3 }, 1.6)
      .fromTo(g(0, '.no'), { drawSVG: 0 }, { drawSVG: '100%', duration: .4, ease: 'power2.out' }, 2.3).to(g(0, '.pw'), { opacity: .35, duration: .4 }, 2.5).fromTo(g(0, '.never'), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .4 }, 2.7);
    t = 4.2;

    marks.push(t); walk(1, t);
    tl.to(actor, { ...put(523, 227, .72), duration: 1.05, ease: 'glide' }, t).fromTo(gg(1, '.wheel'), { rotation: 0, svgOrigin: i => [482, 712][i] + ' 320' }, { rotation: 1080, duration: 4.4, ease: 'none' }, t).fromTo(g(1, '.dash'), { x: 100 }, { x: -700, duration: 4.4, ease: 'none' }, t)
      .fromTo(g(1, '.trees'), { x: 0 }, { x: -270, duration: 4.4, ease: 'none' }, t).fromTo(g(1, '.cloud'), { x: 20 }, { x: -30, duration: 4.4, ease: 'none' }, t).fromTo([g(1, '.van'), actor.firstElementChild], { y: 0 }, { y: -4, duration: .22, repeat: 13, yoyo: true, ease: 'sine.inOut' }, t + 1.2);
    lines.forEach((l, n) => tl.to(l, { scrambleText: { text: ['x7#Kq92&', 'Lm4%zR8@', 'q!9Tv3$e'][n], chars: '#%&@$!KQXZ479', speed: .6 }, duration: 1, ease: 'none' }, t + 1.1 + n * .12));
    t += 4.4;

    marks.push(t); walk(2, t);
    tl.to(actor, { ...put(580, 207, .86), duration: 1.1, ease: 'glide' }, t).fromTo(g(2, '.door'), { scaleX: .07, transformOrigin: '0% 50%' }, { scaleX: 1, duration: .75, ease: 'power2.inOut' }, t + 1.5).to(actor, { autoAlpha: 0, duration: .12, ease: 'none' }, t + 1.92)
      .fromTo(g(2, '.dial'), { rotation: 0, svgOrigin: '580 228' }, { rotation: 270, duration: .9, ease: 'power2.inOut' }, t + 2.3);
    t += 4.2;

    marks.push(t); walk(3, t); tl.set(actor, { autoAlpha: 0 }, t);
    tl.fromTo(gg(3, '.cover rect'), { scaleX: 0, transformOrigin: '100% 50%' }, { scaleX: 1, duration: .4, stagger: .22, ease: 'glide' }, t + 1.15)
      .fromTo(gg(3, '.see'), { opacity: 0 }, { opacity: 1, duration: .25, stagger: .34 }, t + 3).fromTo(g(3, '.lens'), { x: 800, y: 60, autoAlpha: 0 }, { x: 620, y: 142, autoAlpha: 1, duration: .8, ease: 'glide' }, t + 1.95).to(g(3, '.lens'), { y: 296, duration: 1.2, ease: 'sine.inOut' }, t + 2.75).to(g(3, '.lens'), { x: 778, y: 226, autoAlpha: off ? 0 : 1, duration: .8, ease: 'glide' }, t + 4);
    t += 5.6;

    marks.push(t); walk(4, t);
    gg(4, '.log').forEach((l, n) => tl.fromTo($$('text', l), { autoAlpha: 0 }, { autoAlpha: 1, duration: .12, stagger: .13, ease: 'none' }, t + 1.1 + n * .55));
    tl.fromTo(g(4, '.rub'), { x: 860, y: 90, autoAlpha: 0 }, { x: 560, y: 220, autoAlpha: 1, duration: .6, ease: 'glide' }, t + 2.8).to(g(4, '.rub'), { x: 625, duration: .16, repeat: 5, yoyo: true, ease: 'sine.inOut' }, t + 3.4).to(g(4, '.rub'), { x: off ? 742 : 846, y: off ? 374 : 326, rotation: 40, duration: .6, ease: 'power2.in' }, t + 4.45);
    t += 5.6;

    marks.push(t); walk(5, t);
    tl.fromTo(g(5, '.carton'), { x: 0 }, { x: off ? 44 : 116, duration: 1.3, ease: 'power2.inOut' }, t + 1.3).fromTo(g(5, '.p-copy'), { y: -10, clipPath: 'inset(0% 0% 0% 0%)' }, { y: 78, clipPath: 'inset(0% 0% 95% 0%)', duration: 1.4, ease: 'none' }, t + 2.5).fromTo(gg(5, '.strips rect'), { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: i => .8 + (i * 7 % 5) * .06, duration: 1.4, ease: 'none' }, t + 2.7);
    tl.to({}, { duration: .1 }, t + 5);
    return { tl, marks };
  };
  const pl = player($('#trip'), STEP, build);
  fitWorld(stage, world, () => TALL.matches ? { name: 'tall', w: 460, h: 420 } : { name: 'wide', w: 1160, h: 420 }, d => pl.set(d.name));
  STEPS.safe = pl;
})();

})();
