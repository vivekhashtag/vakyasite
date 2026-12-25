/* The box where a visitor tries a bank line. The rules are in decoder.js. */
(() => {
  const box = document.getElementById('decoder'); if (!box) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const input = box.querySelector('#dec-in'), list = box.querySelector('.dec-parts'), end = box.querySelector('.dec-end');
  const stamp = end.querySelector('.stamp'), reason = end.querySelector('.dec-why'), extra = end.querySelector('.dec-extra');
  const chips = [...box.querySelectorAll('.dec-chips button')];
  const STAMP = { proved: ['Proved', 'On file'], held: ['Held for CA', 'Not posted'], unread: ['Not read', 'Goes to the CA'] };
  let timers = [];
  function show(text, sample) {
    timers.forEach(clearTimeout); timers = [];
    const r = window.vakyaDecode(text);
    chips.forEach(c => c.setAttribute('aria-pressed', String(sample && c.textContent === text)));
    list.replaceChildren(...r.parts.map(p => {
      const li = document.createElement('li'); li.dataset.k = p.kind;
      const t = document.createElement('b'), l = document.createElement('span');
      t.textContent = p.text; l.textContent = p.label; li.append(t, l); return li;
    }));
    const none = !r.parts.length;
    end.dataset.s = none ? 'empty' : r.verdict.status;
    stamp.hidden = none;
    if (!none) { stamp.firstChild.data = STAMP[r.verdict.status][0]; stamp.querySelector('small').textContent = STAMP[r.verdict.status][1]; }
    reason.textContent = r.verdict.reason + (none || /[.]$/.test(r.verdict.reason) ? '' : '.');
    extra.textContent = none ? '' : sample ? (r.verdict.status === 'proved' ? "From the sample client's April file." : 'Held lines never reach the books until a person clears them.')
      : 'You pasted this line without its bills, so nothing is proved yet. We would ask for them, not guess.';
    const lis = [...list.children];
    list.classList.remove('run'); end.classList.remove('run');
    if (still) { lis.forEach(x => x.classList.add('in')); end.classList.add('in'); return; }
    end.classList.remove('in');
    lis.forEach((x, i) => timers.push(setTimeout(() => x.classList.add('in'), 60 + i * 170)));
    timers.push(setTimeout(() => end.classList.add('in'), 160 + lis.length * 170));
  }
  chips.forEach(c => c.addEventListener('click', () => { input.value = ''; show(c.textContent, true); }));
  let wait; input.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => show(input.value, false), 220); });
  box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); clearTimeout(wait); show(input.value, false); });
  /* start on the held line: it is the honest one */
  const first = chips.find(c => c.textContent === 'IMPS / RAJ ELECTRO') || chips[0];
  if ('IntersectionObserver' in window && !still) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); show(first.textContent, true); } }), { threshold: .3 });
    io.observe(box.querySelector('.dec-paper'));
  } else show(first.textContent, true);
})();
