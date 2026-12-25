/* One player for every film. Files load only when the film is close, and nothing starts until the visitor presses play.
   Captions sit under the picture, so they never cover the evidence. */
function initFilm(fig) {
  const $ = s => fig.querySelector(s), v = $('video'), cap = $('.film-cap'), seek = $('.film-seek'), btn = $('.film-play'), at = n => v.getAttribute(n);
  const idle = cap.textContent, inline = /^data:/.test(at('data-src-720')), tall = matchMedia('(max-width:600px)');
  const remember = l => { try { localStorage.setItem('vakya-film-lang', l); } catch (e) {} };
  let lang = 'en';
  const pick = () => (tall.matches && at('data-tall-720')) || ((innerWidth < 900 || inline) ? at('data-src-720') : at('data-src-1080'));
  const poster = () => { v.poster = (tall.matches && at('data-tall-poster')) || at('data-poster'); };
  const load = () => { const s = pick(); if (at('src') !== s) v.src = s; };
  const track = l => [...v.textTracks].find(t => t.language === (l === 'hi' ? 'hi-Latn' : 'en'));
  const say = () => { const t = track(lang), c = t && t.activeCues && t.activeCues[0]; if (c) cap.textContent = c.text; else if (!fig.classList.contains('on')) cap.textContent = idle; };
  /* a film with a sound track plays with sound when the visitor presses play, unless they have turned it off */
  const snd = $('.film-snd'); let sound = !!snd;
  try { if (snd && localStorage.getItem('vakya-film-sound') === 'off') sound = false; } catch (e) {}
  const showSnd = () => { if (snd) snd.setAttribute('aria-pressed', sound); };
  const setSound = on => { if (!snd) return; sound = on; v.muted = !on; showSnd(); };
  const start = () => { load(); fig.classList.add('on'); v.muted = !sound; const p = v.play();
    return p && p.catch ? p.catch(() => { if (!v.muted) { v.muted = true; sound = false; showSnd(); return v.play().catch(() => {}); } }) : p; };
  const label = () => { btn.textContent = v.paused ? (v.ended ? 'Play again' : 'Play') : 'Pause'; };
  const bar = () => { const d = v.duration || 1, p = v.currentTime / d * 100; seek.value = p * 10; seek.style.setProperty('--p', p + '%'); seek.setAttribute('aria-valuetext', Math.round(v.currentTime) + ' of ' + Math.round(d) + ' seconds'); };
  const api = {
    play: start,
    pause() { v.pause(); },
    setSound,
    setLang(l) {
      lang = l === 'hi' ? 'hi' : 'en'; cap.lang = lang === 'hi' ? 'hi-Latn' : 'en';
      /* hidden still sends the words to our own line; showing is for full screen */
      [...v.textTracks].forEach(t => { t.mode = t === track(lang) ? 'hidden' : 'disabled'; });
      fig.querySelectorAll('.film-lang').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang)); say();
    }
  };
  [...v.textTracks].forEach(t => t.addEventListener('cuechange', say));
  fig.querySelectorAll('track').forEach(t => t.addEventListener('load', say));
  fig.querySelectorAll('.film-lang').forEach(b => b.addEventListener('click', () => { remember(b.dataset.lang); document.querySelectorAll('.film').forEach(f => f.film && f.film.setLang(b.dataset.lang)); }));
  const toggle = () => v.paused ? api.play() : api.pause();
  btn.addEventListener('click', toggle); v.addEventListener('click', toggle);
  $('.film-go').addEventListener('click', () => { api.play(); btn.focus({ preventScroll: true }); });
  seek.addEventListener('input', () => { load(); fig.classList.add('on'); const to = () => { v.currentTime = seek.value / 1000 * v.duration; }; v.readyState ? to() : v.addEventListener('loadedmetadata', to, { once: true }); });
  ['play', 'pause', 'ended'].forEach(e => v.addEventListener(e, label));
  /* a switch over the film: each button jumps to its part, and the pressed one follows the film */
  const chs = [...fig.querySelectorAll('.film-ch')], map = [...fig.querySelectorAll('.fm-t')];
  const here = () => { const t = v.currentTime; map.forEach(b => { if (t >= +b.dataset.t - .05 && t < +b.dataset.u - .05) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); };
  const part = () => { const t = v.currentTime; chs.forEach((b, i) => b.setAttribute('aria-pressed', t >= +b.dataset.t - .05 && (!chs[i + 1] || t < +chs[i + 1].dataset.t - .05))); };
  const mark = () => { const was = chs.map(b => b.getAttribute('aria-pressed')).join(); part(); if (chs.map(b => b.getAttribute('aria-pressed')).join() !== was) fig.querySelector('.film-chs').dispatchEvent(new Event('seg-moved')); here(); };
  /* the films load only when played, so on a first touch play starts the loading and the jump waits for it */
  const jump = t => { load(); fig.classList.add('on'); const go = () => { v.currentTime = t; mark(); }; if (v.readyState) go(); else v.addEventListener('loadedmetadata', go, { once: true }); start(); };
  [...chs, ...map].forEach(b => b.addEventListener('click', () => jump(+b.dataset.t)));
  /* one choice of sound for every film, as with the language */
  if (snd) snd.addEventListener('click', () => { const on = !sound; try { localStorage.setItem('vakya-film-sound', on ? 'on' : 'off'); } catch (e) {} document.querySelectorAll('.film').forEach(f => f.film && f.film.setSound(on)); });
  showSnd();
  ['timeupdate', 'seeked', 'loadedmetadata'].forEach(e => v.addEventListener(e, () => { bar(); say(); if (chs.length || map.length) mark(); }));
  /* turning the phone changes the shape, but never interrupts a film that has started */
  tall.addEventListener('change', () => { poster(); if (!fig.classList.contains('on') && v.hasAttribute('src')) load(); });
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { poster(); load(); near.disconnect(); } }), { rootMargin: '600px' });
    near.observe(fig);
    new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting && !v.paused) v.pause(); })).observe(fig);
  } else { poster(); load(); }
  let saved = 'en'; try { saved = localStorage.getItem('vakya-film-lang') || 'en'; } catch (e) {}
  api.setLang(saved); fig.film = api; return api;
}
document.querySelectorAll('.film').forEach(initFilm);
