/* The menu on a phone, the switch between "by hand" and "with Vakya", and the four steps of the walkthrough. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inr = n => n.toLocaleString('en-IN');

  /* mobile menu */
  const head = document.querySelector('.site-head');
  const menuBtn = document.querySelector('.menu-btn');
  menuBtn.addEventListener('click', () => {
    const open = head.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  document.querySelectorAll('.nav-rail a').forEach(a => a.addEventListener('click', () => {
    head.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false');
  }));

  /* problem: by hand vs with Vakya */
  const segBtns = document.querySelectorAll('#problem .seg button');
  segBtns.forEach(b => b.addEventListener('click', () => {
    segBtns.forEach(x => x.setAttribute('aria-pressed', x === b));
    document.querySelectorAll('#problem [data-pane]').forEach(p => p.hidden = p.dataset.pane !== b.dataset.view);
  }));

  /* walkthrough tabs */
  const tabs = [...document.querySelectorAll('.steps [role=tab]')];
  function select(i, focus) {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tabs[i].focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') select((i + 1) % tabs.length, true);
      if (e.key === 'ArrowLeft') select((i - 1 + tabs.length) % tabs.length, true);
    });
  });
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.go - 1; select(i);
    document.getElementById('workflow').scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});
  }));

  /* step 3: review the held line */
  let approved = false;
  const attach = document.getElementById('rv-attach');
  const approve = document.getElementById('rv-approve');
  attach.addEventListener('click', () => {
    document.getElementById('rv-bill').hidden = false;
    document.getElementById('rv-reason').innerHTML = '<b>Bill attached.</b> Payee, date and amount agree with the bank line. The classification is the CA\'s call.';
    attach.disabled = true; approve.disabled = false; approve.focus();
  });
  approve.addEventListener('click', () => {
    approved = true;
    const line = document.getElementById('rv-line');
    const st = document.getElementById('rv-stamp');
    st.classList.add('ok'); st.innerHTML = 'Approved<small>By CA, 25 Apr</small>';
    line.classList.remove('flip'); void line.offsetWidth; line.classList.add('flip');
    const rs = document.getElementById('rv-reason');
    rs.classList.add('ok'); rs.innerHTML = '<b>Posted.</b> The bill proves the payment and the CA chose the account.';
    document.getElementById('rv-posted').hidden = false;
    approve.disabled = true;
    document.getElementById('pl-rep-v').textContent = '(4,800.00)';
    document.getElementById('pl-pbt').textContent = '15,200.00';
    document.getElementById('pl-note').textContent = 'Every line is proved or approved. Profit before tax is ₹15,200.';
    document.getElementById('pl-note').style.color = 'var(--proved)';
  });

  /* step 4: trace revenue */
  const trace = document.getElementById('trace-btn');
  trace.addEventListener('click', () => {
    const items = [...document.querySelectorAll('#trail li')];
    items.forEach(li => li.classList.remove('on'));
    document.getElementById('pl-rev').classList.add('trace-hit');
    items.forEach((li, k) => setTimeout(() => li.classList.add('on'), reduce ? 0 : 180 + k * 260));
  });

})();
