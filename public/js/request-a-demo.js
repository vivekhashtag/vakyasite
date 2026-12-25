/* Request a Demo. It checks the answers in plain words, sends them to Formspree, and says thank you only when they have really arrived.
   To send the requests somewhere else, change the address in the form's action. Nothing here needs to change. */
(() => {
  const form = document.getElementById('ask-form'); if (!form || !window.fetch || !window.AbortController) return;   // the plain form still works
  const $ = id => document.getElementById(id), paper = form.closest('.ask-paper'), done = paper.querySelector('.ask-done'), fail = form.querySelector('.ask-fail'), btn = form.querySelector('[type=submit]'), words = btn.querySelector('span');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]rm=1/.test(location.search), LIMIT = 20000, SEND = words.textContent;
  const day = month => new Date().toLocaleDateString('en-IN', { day: 'numeric', month, year: 'numeric' });
  $('ask-date').textContent = day('long'); form.noValidate = true;                                     // our own words, not the browser's bubbles

  const box = k => k === 'clients' ? form.querySelector('.ask-n') : $('ask-' + k), val = k => k === 'clients' ? (form.querySelector('[name=clients]:checked') || { value: '' }).value : box(k).value.trim();
  /* what each answer must be: an empty string means it is right */
  const ASKS = {
    name: v => v ? '' : 'Please write your name.',
    firm: v => v ? '' : "Please write your firm's name.",
    city: v => v ? '' : 'Please write your city.',
    email: v => !v ? 'Please write your email, so that we can reply.' : /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v) ? '' : 'This email looks incomplete. Please check it.',
    clients: v => v ? '' : 'Please tick one.',
    phone: v => { const n = v.replace(/\D/g, '').length; return !v || (n >= 7 && n <= 15) ? '' : 'This number looks incomplete. Please check it, or leave it empty.'; }
  };
  const say = (k, text) => { const e = $('ask-e-' + k); if (e.textContent !== text) e.textContent = text; if (text) box(k).setAttribute('aria-invalid', 'true'); else box(k).removeAttribute('aria-invalid'); };
  const tick = k => box(k).closest('.ask-f').classList.toggle('good', !!val(k) && !ASKS[k](val(k)));

  /* while you write, a message only ever goes away; it comes when you leave a line that is not right */
  form.addEventListener('input', e => { const k = e.target.name; if (!ASKS[k]) return; if (!ASKS[k](val(k))) say(k, ''); else box(k).closest('.ask-f').classList.remove('good'); });
  form.addEventListener('change', e => { const k = e.target.name; if (!ASKS[k]) return; tick(k); if (val(k) || k === 'phone') say(k, ASKS[k](val(k))); });
  form.addEventListener('focusout', e => { const k = e.target.name; if (ASKS[k] && k !== 'clients') { tick(k); if (val(k)) say(k, ASKS[k](val(k))); } });
  const note = $('ask-message'), grow = () => { note.style.height = 'auto'; note.style.height = note.scrollHeight + 2 + 'px'; };
  if (!CSS.supports('field-sizing', 'content')) note.addEventListener('input', grow);

  /* bring something under the menu, only if it is not in view */
  const bring = el => { const top = document.querySelector('.nav').getBoundingClientRect().bottom, r = el.getBoundingClientRect(); if (r.top >= top + 6 && (r.bottom <= innerHeight - 6 || r.top < innerHeight * .4)) return;
    const y = Math.max(0, scrollY + r.top - top - 22), m = window.MX && !MX.off && MX.lenis; if (m) { m.resize(); m.scrollTo(y, { duration: .9, force: true }); } else scrollTo({ top: y, behavior: still ? 'instant' : 'smooth' }); };
  const show = k => { (k === 'clients' ? form.querySelector('[name=clients]') : box(k)).focus({ preventScroll: true }); bring(box(k).closest('.ask-f')); };

  const state = on => { form.toggleAttribute('data-sending', on); btn.setAttribute('aria-disabled', on); words.textContent = on ? 'Sending' : SEND; };
  const thank = () => {
    paper.style.minHeight = innerWidth > 620 ? paper.offsetHeight + 'px' : '';
    $('ask-thanks').textContent = 'Thank you, ' + val('name') + '.'; done.querySelector('.ask-to').textContent = val('email'); done.querySelector('small').textContent = day('short');
    form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); bring(paper);
  };
  done.querySelector('.ask-again').addEventListener('click', () => { done.hidden = true; form.hidden = false; paper.style.minHeight = ''; $('ask-name').focus({ preventScroll: true }); bring(paper); });

  let sending = false;
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (sending) return;
    fail.hidden = true;
    const wrong = Object.keys(ASKS).filter(k => { const text = ASKS[k](val(k)); say(k, text); tick(k); return text; });
    if (wrong.length) { show(wrong[0]); return; }
    sending = true; state(true);
    const data = new FormData(form); ['name', 'firm', 'city', 'email', 'phone', 'message'].forEach(k => data.set(k, val(k))); data.set('subject', `Demo request: ${val('firm')}, ${val('city')}`);
    const stop = new AbortController(), late = setTimeout(() => stop.abort(), LIMIT); let res = null, said = null;
    try { res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: stop.signal }); said = await res.json(); } catch (err) { said = { error: String(err) }; }
    clearTimeout(late); sending = false; state(false);
    const no = said.errors || [];
    if (res && res.ok && !said.error && said.ok !== false && !no.length) { thank(); return; }
    console.warn('Request a Demo was not taken:', res ? res.status : 'no answer', JSON.stringify(said));
    const at = no.map(x => x.field).filter(k => ASKS[k]);                                              // it did not like one of the answers
    at.forEach(k => { say(k, k === 'email' ? 'This email was not accepted. Please check it.' : 'This was not accepted. Please check it.'); tick(k); box(k).closest('.ask-f').classList.remove('good'); });
    if (at.length) show(at[0]); else { fail.hidden = false; bring(fail); }
  });
})();
