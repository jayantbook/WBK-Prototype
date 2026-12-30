// Resell demo (resell-demo.html): the organiser's resale setup drives the reseller and buyer phones (both the existing design).
// The setup is saved in the prototype's own settings (wbk.tu.v1: rtype, rstage, resale), which both phones read.
// Listings and sales go through the shared listings store (RLISTS.MKEY, js/resale-lists.js); this page only watches it
// to move an icon along the dotted line: a listing goes to the buyer, a sale comes back to the reseller.
(function () {
  const q = id => document.getElementById(id);
  const SF = q('seller'), BF = q('buyer'), KEY = 'wbk.tu.v1', MKEY = 'wbk.rsMarket.v1';
  // the phones run the Existing design, or DS3 with ?design=ds3 (the header's Design dropdown, js/demo-pick.js)
  const DS3 = new URLSearchParams(location.search).get('design') === 'ds3';
  const narrow = () => matchMedia('(max-width:1019px)').matches, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const market = () => { try { return JSON.parse(localStorage.getItem(MKEY)) || []; } catch (e) { return []; } };

  // ---------- organiser setup ----------
  // resale open now: automatic opens at 65% sold, "when I open it" follows the switch, never stays closed
  // Minimum effort (rsol, the prototype's sidebar) has no Never: a saved Never counts as Automatically
  const min = c => c.rsol === 'min';
  const isOpen = c => c.rtype === 'def' || (min(c) && c.rtype === 'off') ? c.rstage !== 'low' : c.rtype === 'org' ? c.resale === 'on' : false;
  function save(patch) {
    const was = isOpen(read()), c = Object.assign(read(), patch);
    if (c.rtype === 'def' || c.rtype === 'off') c.resale = isOpen(c) ? 'on' : 'off';
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    paint(); poke();
    if (!was && isOpen(c)) lock();
  }
  // resale just opened: the reseller's phone locks with the push and the email (js/resale-setup.js RSLOCK).
  // Buyers hear later, when the reseller lists tickets (the storage listener below)
  const lock = (f = SF) => { try { f.contentWindow.RSLOCK(); } catch (e) {} };
  // a frame does not get the storage event for a change made by this page in some browsers: tell both phones to redraw
  const poke = () => [SF, BF].forEach(f => { try { if (DS3) { const w = f.contentWindow; if (['rsl', 'rll', 'ubook', 'uev'].includes(w.S.screen)) w.draw(); return; } const inner = f.contentDocument.querySelector('.existing-frame'), w = inner ? inner.contentWindow : f.contentWindow; if (w.EXISTING && ['resales', 'rlists', 'rclosed', 'rprice'].includes(w.EXISTING.S.screen)) w.EXISTING.draw(); } catch (e) {} });
  function paint() {
    const c = read(), open = isOpen(c); if (min(c) && c.rtype === 'off') c.rtype = 'def';
    document.querySelector('.org [data-v="off"][data-k="rtype"]').hidden = min(c);
    document.querySelectorAll('.org [data-k]').forEach(b => { const on = String(c[b.dataset.k]) === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    // tickets sold: Automatically and When I open it (it also sets the sold-out stands)
    q('fDef').hidden = c.rtype === 'off';
    q('fOrg').hidden = c.rtype !== 'org';
    q('bar').style.width = { low: '40%', high: '80%', out: '100%' }[c.rstage] || '40%';
    q('openSw').setAttribute('aria-checked', c.resale === 'on');
    q('openSub').textContent = c.resale === 'on' ? 'Resellers can list tickets now' : 'Resellers can’t list tickets yet';
    const [t, p] = open ? ['Resell is open', 'Resellers can list tickets. Buyers see them when they choose seats.']
      : min(c) ? [c.rtype === 'def' ? 'Resell opens at 65% sold' : 'Resell is closed', (c.rstage || 'low') === 'low' ? 'Resellers can ask to be notified. Buyers can from 65% sold.' : 'Resellers and buyers can ask to be notified.']
      : c.rtype === 'def' ? ['Resell opens at 65% sold', 'Resellers and buyers see that it opens later.']
      : c.rtype === 'org' ? ['Resell is closed', (c.rstage || 'low') === 'low' ? 'Resellers can ask to be notified. Buyers can from 65% sold.' : 'Resellers and buyers can ask to be notified.']
      : ['No resell for this event', 'Resellers see that resell isn’t available.'];
    q('st').classList.toggle('open', open); q('stT').textContent = t; q('stP').textContent = p;
  }
  q('org').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'openSw') return save({ resale: read().resale === 'on' ? 'off' : 'on' });
    if (b.dataset.k) save({ [b.dataset.k]: b.dataset.v });
  });
  // the demo starts from a ticket bought for the event and resale not open yet (it opens by itself at 65% sold)
  const START = { rwhy: 'ev', rtype: 'def', resale: 'off', rstage: 'low', resellAlert: false, buyerAlert: false };   // Automatically, under 65% sold: resell is closed. resellAlert: the "Resell isn’t open yet" sheet starts on Notify me

  // ---------- phones ----------
  const fit = () => {
    const st = q('stage'), css = getComputedStyle(st), pad = parseFloat(css.paddingTop) + parseFloat(css.paddingBottom);
    const h = st.clientHeight - pad - (narrow() ? 24 : 30), w = narrow() ? st.clientWidth - 24 : (st.clientWidth - 388 - 32 - 96) / 2;
    document.documentElement.style.setProperty('--k', Math.max(0.3, Math.min(1, h / 864, w / 410)));
    placeConn();
  };
  function placeConn() {
    const c = q('conn'), f = BF.parentElement.parentElement.getBoundingClientRect(), r = c.getBoundingClientRect();
    if (f.height && r.height) c.style.setProperty('--cy', (f.top + f.height / 2 - r.top) + 'px');
  }
  let cur = 'org';
  function show(w) {
    cur = w;
    [['cO', 'org'], ['cS', 'seller'], ['cB', 'buyer']].forEach(([id, k]) => q(id).classList.toggle('on', w === k || !narrow()));
    document.querySelectorAll('.sw button').forEach(b => { const on = b.dataset.w === w; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) b.querySelector('i').classList.remove('show'); });
    fit();
  }
  const badge = who => { if (narrow() && who !== cur) document.querySelector('.sw [data-w="' + who + '"] i').classList.add('show'); };

  const ICONS = {
    tag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5" fill="currentColor"/></svg>',
    coin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.5h4a1.8 1.8 0 0 1 0 3.5h-3a1.8 1.8 0 0 0 0 3.5h4"/></svg>'
  };
  // the icon runs from the reseller to the buyer (a listing) or back (a sale)
  function travel(kind, back) {
    if (narrow() || still()) return;
    placeConn();
    const c = q('conn'), ic = q('cic'), ln = c.querySelector('.ln'), W = c.clientWidth * (back ? -1 : 1);
    ic.innerHTML = ICONS[kind]; ic.classList.toggle('back', !!back);
    ic.getAnimations().forEach(x => x.cancel());
    ln.classList.add('live');
    ic.animate([
      { transform: 'translateX(0) scale(.6)', opacity: 0 },
      { transform: 'translateX(0) scale(1)', opacity: 1, offset: .1 },
      { transform: 'translateX(' + W + 'px) scale(1)', opacity: 1, offset: .88 },
      { transform: 'translateX(' + W + 'px) scale(1.5)', opacity: 0 }
    ], { duration: 1200, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' }).onfinish = () => ln.classList.remove('live');
  }
  // what changed in the listings store since last time
  let seen = {};
  const snap = () => { const m = {}; market().forEach(x => { m[x.id] = x.sold ? 'sold' : 'on'; }); return m; };
  window.addEventListener('storage', e => {
    if (e.key !== MKEY) { if (e.key === KEY) paint(); return; }
    const now = snap();
    Object.keys(now).forEach(id => {
      if (!seen[id] && now[id] === 'on') { travel('tag'); badge('buyer'); setTimeout(() => lock(BF), 900); }   // the buyer gets the push and the email as the listing arrives
      if (seen[id] === 'on' && now[id] === 'sold') { travel('coin', 1); badge('seller'); }
    });
    seen = now;
  });

  const load = () => {
    try { localStorage.removeItem(MKEY); ['.seller', '.buyer'].forEach(k => localStorage.removeItem('wbk.notif' + k)); } catch (e) {}   // both phones: notifications not asked yet
    seen = {};
    try { const c = Object.assign(read(), START); ['rcap', 'rsx', 'rsBlock'].forEach(k => delete c[k]); c.rlist = (c.rlist || []).filter(l => !(l.ids || []).some(id => /^el/.test(id)));   // the DS3 reseller's demo listings go too
      localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}   // resellers can ask up to 50% more; old Version (rsx) and This ticket (rsBlock) values go
    // both phones start on the webook Homepage (the main prototype page, Existing or DS3 design, Resell tickets)
    const home = who => '../index.html?embed=1&flow=upgrade&sub=resell&design=' + (DS3 ? 'revamped' : 'existing') + '&demo=resell&who=' + who;
    SF.src = home('seller'); BF.src = home('buyer');
    // the demo reseller's and buyer's bookings start empty again
    try { const os = JSON.parse(localStorage.getItem('wbk.ebOrders.v1')) || []; localStorage.setItem('wbk.ebOrders.v1', JSON.stringify(os.filter(o => !o.who))); } catch (e) {}
    q('cic').getAnimations().forEach(x => x.cancel());
    document.querySelectorAll('.sw i').forEach(i => i.classList.remove('show'));
    document.body.classList.add('boot'); paint(); show(narrow() ? 'org' : cur);
    requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('boot')));
  };
  document.querySelectorAll('.sw button').forEach(b => b.addEventListener('click', () => show(b.dataset.w)));
  q('reset').addEventListener('click', load);
  addEventListener('resize', () => { show(cur); });
  addEventListener('load', fit);
  load();
  requestAnimationFrame(fit);
})();
