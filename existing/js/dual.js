// Relays messages between the two existing-design phones. The receiver slides in and a message travels across,
// the same way as the Share card demo (../dual.html).
(function () {
  const q = id => document.getElementById(id);
  const S = q('sender'), R = q('receiver');
  let installed = true, cur = 'sender', arriving = 0, waiting = [];
  // ?tp=1 runs the booking whose tickets come with a Tap & Play card
  const tp = new URLSearchParams(location.search).get('tp') === '1';
  const narrow = () => matchMedia('(max-width:1019px)').matches, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seg = on => document.querySelectorAll('#app button').forEach(x => x.classList.toggle('on', x.dataset.app === on));

  const fit = () => {
    const st = q('stage'), css = getComputedStyle(st), pad = parseFloat(css.paddingTop) + parseFloat(css.paddingBottom);
    const h = st.clientHeight - pad - (narrow() ? 24 : 30), w = narrow() ? st.clientWidth - 24 : (st.clientWidth - 32 - 96) / 2;
    document.documentElement.style.setProperty('--k', Math.max(0.3, Math.min(1, h / 864, w / 410)));
    placeConn();
  };
  // keep the dotted line level with the middle of the phones
  function placeConn() {
    const c = q('conn'), f = R.parentElement.parentElement.getBoundingClientRect(), r = c.getBoundingClientRect();
    if (f.height && r.height) c.style.setProperty('--cy', (f.top + f.height / 2 - r.top) + 'px');
  }
  function show(w) {
    cur = w;
    q('cS').classList.toggle('on', w === 'sender' || !narrow());
    q('cR').classList.toggle('on', w === 'receiver' || !narrow());
    document.querySelectorAll('.sw button').forEach(b => { const on = b.dataset.w === w; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) b.querySelector('i').classList.remove('show'); });
  }
  const badge = who => { if (narrow() && who !== cur) document.querySelector('.sw [data-w="' + who + '"] i').classList.add('show'); };

  // the receiver phone slides in while the sender makes room
  function revealReceiver() {
    const cS = q('cS'), x0 = cS.getBoundingClientRect().left;
    document.body.classList.remove('solo'); q('cR').classList.add('reveal');
    fit();
    if (narrow() || still()) return;
    const x1 = cS.getBoundingClientRect().left;
    cS.animate([{ transform: 'translateX(' + (x0 - x1) + 'px)' }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  // a message icon travels the dotted line from the sender to the receiver, then it lands on the phone
  const ICONS = {
    msg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4c4.700 0 8.500 3 8.500 6.800S16.700 17.600 12 17.600c-.8 0-1.600-.1-2.300-.3L5.500 19.500l1-3.500C4.900 14.800 3.500 12.900 3.500 10.800 3.500 7 7.300 4 12 4z"/></svg>',
    email: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m4 7 8 6 8-6"/></svg>',
    airdrop: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="1.500" fill="currentColor"/><path d="M8.500 16.500a5 5 0 1 1 7 0M5.600 19.200a9 9 0 1 1 12.800 0"/></svg>'
  };
  function travel(how) {
    placeConn();
    const c = q('conn'), ic = q('cic'), ln = c.querySelector('.ln'), W = c.clientWidth;
    ic.innerHTML = ICONS[how] || ICONS.msg;
    ic.getAnimations().forEach(x => x.cancel());
    ln.classList.add('live');
    ic.animate([
      { transform: 'translateX(0) scale(.6)', opacity: 0 },
      { transform: 'translateX(0) scale(1)', opacity: 1, offset: .1 },
      { transform: 'translateX(' + W + 'px) scale(1)', opacity: 1, offset: .88 },
      { transform: 'translateX(' + W + 'px) scale(1.5)', opacity: 0 }
    ], { duration: 1200, delay: 500, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' }).onfinish = () => ln.classList.remove('live');
  }

  const to = (frame, msg) => frame.contentWindow.postMessage(msg, location.origin);
  // hand a send over to the receiver; on a wide screen it lands when the icon gets there
  function deliver(d) {
    const first = document.body.classList.contains('solo');
    clearTimeout(arriving); waiting = [];
    q('whoR').textContent = d.to || 'Ahmed Nasr';
    to(R, { x: 'pair', t: 'setup', installed });
    if (first) revealReceiver();
    if (narrow() || still()) { to(R, d); badge('receiver'); return; }
    travel(d.how);
    waiting = [d];
    arriving = setTimeout(() => { waiting.forEach(m => to(R, m)); waiting = []; arriving = 0; }, 1600);
  }
  addEventListener('message', e => {
    const d = e.data || {};
    if (e.origin !== location.origin || d.x !== 'pair') return;
    if (d.from === 'sender') {
      if (d.t === 'deliver') deliver(d);
      else if (waiting.length) waiting.push(d);   // e.g. cancelled while the message is still on its way
      else to(R, d);
    } else { to(S, d); badge('sender'); }
  });

  const load = () => {
    clearTimeout(arriving); arriving = 0; waiting = [];
    const t = tp ? '&tp=1' : '';
    S.src = 'index.html?role=sender&pair=1&screen=bookings' + t; R.src = 'index.html?role=receiver&pair=1' + t;
    installed = true; seg('1');
    document.body.classList.add('solo'); q('cR').classList.remove('reveal'); q('whoR').textContent = 'Ahmed Nasr';
    q('cic').getAnimations().forEach(x => x.cancel()); document.querySelector('.conn .ln').classList.remove('live');
    document.querySelectorAll('.sw i').forEach(i => i.classList.remove('show'));
    show('sender'); fit();
  };
  document.querySelectorAll('.sw button').forEach(b => b.addEventListener('click', () => show(b.dataset.w)));
  q('app').addEventListener('click', e => {
    const b = e.target.closest('button[data-app]'); if (!b) return;
    installed = b.dataset.app === '1'; seg(b.dataset.app);
    to(R, { x: 'pair', t: 'setup', installed });
  });
  q('remind').addEventListener('click', () => { to(S, { t: 'existing-jump', screen: 'sremindlock' }); show('sender'); });
  q('reset').addEventListener('click', load);
  addEventListener('resize', () => { show(cur); fit(); });
  addEventListener('load', fit);
  load();
  requestAnimationFrame(fit);
})();
