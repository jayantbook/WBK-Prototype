// Sidebar switch under Flow: "Existing" (the current app, from Figma) or "Revamped" (this prototype).
// Existing screens live in existing/ with their own CSS and run in a frame over the phone, so neither design can restyle the other.
(function () {
  const q = new URLSearchParams(location.search);
  // phones inside the two-phone demos keep the revamped design; the resell demo's phones (demo=resell) run the Existing design like the main page
  const DEMO = q.get('demo') === 'resell';
  if ((q.get('embed') && !DEMO) || q.get('role')) return;
  if (DEMO) document.documentElement.classList.add('rs-demo', 'rs-' + (q.get('who') || 'seller'));   // rs-buyer: Sara's profile picture   // css/resale-setup.css: the phone fills the demo's own phone frame
  const flow = document.querySelector('#side .flow-pick'), phone = document.getElementById('phone');
  if (!flow || !phone) return;
  const KEY = 'wbk.design';

  const pick = document.createElement('div'); pick.className = 'in-sw design-pick';
  pick.innerHTML = '<span class="in-k">Booking page design</span><div class="seg" role="group" aria-label="Booking page design"><button type="button" data-design="revamped">DS3</button><button type="button" data-design="existing">Existing</button></div>';
  flow.after(pick);
  const look = document.getElementById('uLook'); if (look) pick.appendChild(look);   // ticket header, style and colours sit in the Design card
  // Bookings sub-flows, in the same card as Flow
  const SUBS = [['upgrade', 'Ticket Upgrades'], ['send', 'Send tickets'], ['sendtp', 'Send tickets with Tap & Play card'], ['resell', 'Resell tickets']], SKEY = 'wbk.bk.sub';
  const subBox = document.createElement('div'); subBox.className = 'sub-pick';
  subBox.innerHTML = '<span class="in-k">Sub flow</span><select id="subSel" aria-label="Sub flow">' + SUBS.map(([v, l]) => '<option value="' + v + '">' + l.replace('&', '&amp;') + '</option>').join('') + '</select>';
  flow.appendChild(subBox);
  const subSel = subBox.querySelector('select'), flowSel = document.getElementById('flowSel');
  let sub = 'upgrade'; try { sub = q.get('sub') || localStorage.getItem(SKEY) || 'upgrade'; } catch (e) { sub = q.get('sub') || 'upgrade'; }
  if (!SUBS.some(s => s[0] === sub)) sub = 'upgrade';
  subSel.value = sub; if (window.enhanceSelect) window.enhanceSelect(subSel);
  const isHv = () => !!flowSel && flowSel.value === 'home';   // Homepage V2: the Bookings pages in DS3, without the Bookings settings
  const isBk = () => flowSel && (flowSel.value === 'upgrade' || isHv());
  // Profile has its own sub-flow list; the dropdown shows the list that belongs to the selected flow
  const WSUBS = [['wallet', 'Wallet']];
  const isWl = () => flowSel && flowSel.value === 'wallet';
  let listFor = 'upgrade';
  const fillSubs = () => {
    const key = isWl() ? 'wallet' : 'upgrade';
    if (key === listFor) return;
    listFor = key;
    subSel.replaceChildren(...(key === 'wallet' ? WSUBS : SUBS).map(([v, l]) => new Option(l, v)));
    subSel.value = key === 'wallet' ? 'wallet' : sub;
    if (subSel._refresh) subSel._refresh();
  };

  // "Send Tap & Play card" for the Existing design: its sidebar hides the DS3 settings, so the same choice is offered under Design.
  // A click here presses the matching (hidden) DS3 setting, so both designs share one saved value.
  const cardBox = document.createElement('div'); cardBox.className = 'in-sw xcard-pick'; cardBox.hidden = true;
  cardBox.innerHTML = '<span class="in-k">Send Tap &amp; Play card</span><div class="seg" role="group" aria-label="Send Tap &amp; Play card"><button type="button" data-xcard="optional">Optional</button><button type="button" data-xcard="included">Included</button></div>';
  pick.after(cardBox);
  const showCard = () => {
    let v = 'optional'; try { v = (JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}).cardSend === 'included' ? 'included' : 'optional'; } catch (e) {}
    cardBox.querySelectorAll('button').forEach(b => { const on = b.dataset.xcard === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  };
  // Existing design, Resell tickets: the resale setup stays in #uPanel on the right, as in DS3 (css/resale-setup.css shows it there)
  cardBox.addEventListener('click', e => { const b = e.target.closest('button[data-xcard]'); if (!b || b.classList.contains('on')) return; const t = document.querySelector('#uPanel .seg[data-k="cardSend"] button[data-v="' + b.dataset.xcard + '"]'); if (t) { t.click(); showCard(); } });

  let frame = null, design = 'revamped';
  // Bookings is still on the iPhone / webook home, so the existing booking screens are not up yet
  let bkHome = true, byTab = false;   // every Bookings sub flow starts on the webook home page
  const exHome = () => design === 'existing' && (isWl() || (isBk() && bkHome));
  const atHome = () => !frame && typeof S !== 'undefined' && ['vhome', 'discover'].includes(S.screen);
  const tp = () => isBk() && !isHv() && sub === 'sendtp';
  // Send and Resell use the plain booking; only Ticket Upgrades loads the upgrade one (?up=1)
  let exScreen = 'details';   // 'bookings' while the Bookings tab of the bottom bar is being opened
  const exSrc = () => 'existing/index.html' + (!isBk() ? '' : (sub === 'sendtp' ? '?tp=1&' : sub === 'resell' ? '?rs=1&' : sub === 'send' ? '?' : '?up=1&') + 'screen=' + exScreen) + (DEMO ? '&demo=resell&who=' + (q.get('who') || '') : '');
  const showSub = () => { fillSubs(); subBox.hidden = (!isBk() && !isWl()) || isHv(); };
  // take the revamped phone to the start of the chosen sub-flow
  const goRevamped = () => { if (design === 'revamped' && isBk() && window.uSubflow) window.uSubflow(isHv() ? 'upgrade' : sub); };
  // Cashless has no existing version: it is always revamped and the Design switch is hidden
  const revampedOnly = () => !!flowSel && (flowSel.value === 'cashless' || isHv());   // Resell has both designs too
  let wanted = 'revamped';
  function apply(v) {
    introAfter = null;
    phone.querySelectorAll('.existing-frame.sheet').forEach(f => f.remove());
    wanted = v === 'existing' ? 'existing' : 'revamped';
    design = revampedOnly() ? 'revamped' : wanted;
    pick.hidden = revampedOnly();
    cardBox.hidden = !(design === 'existing' && tp()); showCard();
    document.body.dataset.design = isWl() ? 'revamped' : design;
    document.body.dataset.sub = isHv() ? 'upgrade' : sub;   // the home booking card shows for Ticket Upgrades only
    document.body.dataset.pdesign = isWl() ? design : '';   // Profile only: the home is always DS3 (the existing home is gone, Dec 2026)
    pick.querySelectorAll('button[data-design]').forEach(b => { const on = b.dataset.design === design; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (design === 'existing' && !isWl() && !(isBk() && bkHome)) {
      if (!frame) { frame = document.createElement('iframe'); frame.className = 'existing-frame'; frame.title = 'Existing design'; frame.src = exSrc(); }
      phone.appendChild(frame);
    } else if (frame) { frame.remove(); frame = null; }
    showSub();
    // Wallet: Existing = the Figma version, Revamped = the redesign (the wallet's own versions, so its Version switch is hidden)
    if (isWl()) { const b = document.querySelector('#side [data-wv="' + (design === 'existing' ? 'v1' : 'v2') + '"]'); if (b) b.click(); }
    if (!DEMO) try { localStorage.setItem(KEY, wanted); } catch (e) {}   // the choice is kept for the other flows
  }
  // the two-phone demo button opens the matching design (the Flow picker also writes this link, so it is decided at click time)
  const dl = document.querySelector('.demo-link');
  if (dl) dl.addEventListener('click', e => { if (isBk() && sub === 'resell') { e.preventDefault(); window.open('existing/resell-demo.html', '_blank', 'noopener'); return; }   // Resell: organiser, reseller and buyer
    if (design === 'revamped' && isBk() && sub === 'send') { e.preventDefault(); window.open('dual.html?flow=tickets&card=0', '_blank', 'noopener'); return; } if (design === 'existing' && !isWl()) { e.preventDefault(); window.open('existing/dual.html' + (tp() ? '?tp=1' : ''), '_blank', 'noopener'); } });
  // switching design inside the Bookings or Resell tab stays there: the other design opens on that tab's page
  const TAB_PAGE = { Bookings: { existing: 'bookings', revamped: 'ubook' }, Resell: { existing: 'resales', revamped: 'rsl' } };
  const curTab = () => { const w = frame ? frame.contentWindow : window; return isBk() && w && TAB_PAGE[w.TB_TAB] ? w.TB_TAB : null; };
  function switchInTab(tab, v) {
    if (v === 'existing') { bkHome = false; exScreen = TAB_PAGE[tab].existing; apply(v); if (frame) frame.src = exSrc(); exScreen = 'details'; return; }
    bkHome = true; apply(v); if (typeof S === 'undefined' || typeof draw !== 'function') return;
    S.stack = []; S.sheet = null; S.screen = TAB_PAGE[tab].revamped; draw(); const sc = document.querySelector('#screen .body'); if (sc) sc.scrollTop = 0;
  }
  pick.addEventListener('click', e => { const b = e.target.closest('button[data-design]'); if (!b || b.dataset.design === design) return; const tab = curTab(); if (tab) { switchInTab(tab, b.dataset.design); return; } const home = atHome(); bkHome = isBk() || home; apply(b.dataset.design); if (isBk()) goHome(); else if (home) draw(); else if (isWl()) openProfile(); });
  subSel.addEventListener('change', () => { if (!isBk()) return; sub = subSel.value; try { localStorage.setItem(SKEY, sub); } catch (e) {} bkHome = true; if (frame) frame.src = exSrc(); apply(wanted); goHome(); });
  if (flowSel) flowSel.addEventListener('change', () => {
    bkHome = !byTab; apply(wanted); showSub(); if (frame) frame.src = exSrc();
    if (!byTab) goHome(); else if (isWl()) openProfile();
  });
  // a flow starts on the iPhone home screen; every Bookings sub flow starts on the webook app home (its card is there)
  function goHome() {
    setTimeout(() => {   // after the flow picker's own handlers have run
      if (typeof S === 'undefined' || typeof draw !== 'function') return;
      VFROMHOME = true; S.stack = []; S.sheet = null; S.screen = isBk() ? 'discover' : 'vhome'; draw();
    }, 80);
  }
  // The sidebar's "Confirmation screen" switch only matters on the buy journey that starts on an event page (EDP):
  // the event page, tickets, payment and the confirmation, in either design. Everywhere else it is hidden.
  const BUY_SCREENS = ['eedp', 'etk', 'etpay', 'etproc', 'etfail', 'etdone'];
  const onBuyJourney = () => {
    if (frame) { const w = frame.contentWindow, X = w && w.EXISTING; return !!X && (!!X.S.rlEdp || !!X.S.eb || !!w.document.querySelector('.revcard')); }
    return typeof S !== 'undefined' && (BUY_SCREENS.includes(S.screen) || (S.screen === 'rll' && !!(S.rlEdp || S.eb)));
  };
  const syncConf = () => { const s = document.querySelector('#side .seg[data-k="confv"]'), row = s && s.closest('.in-sw'); if (row) row.style.display = onBuyJourney() ? '' : 'none'; };
  let confQ = 0; const confSoon = () => { if (!confQ) confQ = setTimeout(() => { confQ = 0; syncConf(); }, 0); };
  const watched = new WeakSet();
  const watchFrame = () => { if (!frame || watched.has(frame)) return; watched.add(frame);
    const hook = () => { try { new MutationObserver(confSoon).observe(frame.contentDocument.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) {} confSoon(); };
    frame.addEventListener('load', hook); };
  new MutationObserver(() => { watchFrame(); confSoon(); }).observe(phone, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });   // screens can change by class only
  const side = document.getElementById('side'); if (side) new MutationObserver(confSoon).observe(side, { childList: true, subtree: true });   // the panel redraws its switches
  confSoon();
  // a sidebar setting the existing screens read when they load: reload their frame after it changes
  document.addEventListener('click', e => { if (e.target.closest('.seg[data-k="cardSend"] button')) setTimeout(() => { if (frame) frame.src = exSrc(); }, 60); });
  const reset = document.getElementById('reset'); if (reset) reset.addEventListener('click', () => { if (frame) frame.src = exSrc(); });

  // ---- Profile flow: opens the profile page directly, with the bottom bar of the chosen design ----
  const svg = d => '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  function profileNav(active = 'Me') {
    return TABBAR('', { acts: { Chat: 'tabtoast', Resell: 'tabtoast', Discover: 'tabtoast', Bookings: 'tabtoast' } });   // js/tabbar.js, both designs (Profile is no tab of its own)
  }
  if (typeof SCREENS !== 'undefined' && SCREENS.profile) {
    const base = SCREENS.profile;
    SCREENS.profile = function () {
      // the wallet section follows the wallet version of the design (tiles = existing, list = revamped); the bottom bar does too
      const h = base.apply(this, arguments);
      if (isWl() && design !== 'existing') return h;   // the DS3 profile page has no bottom bar
      return isWl() ? h.replace('class="body pfbody" style="padding-bottom:40px"', 'class="body pfbody" style="padding-bottom:128px"') + profileNav() : h;
    };
  }
  // The home page is always DS3, with the DS3 bottom bar, whichever design is picked (the existing home is gone, Dec 2026).
  // With Existing picked, its Bookings and Resell tabs open the existing Bookings and Resell screens.
  phone.addEventListener('click', e => {
    if (design !== 'existing' || typeof S === 'undefined' || S.screen !== 'discover') return;
    const b = e.target.closest('.dsc-foot .dtab'); if (!b) return;
    const tab = b.dataset.m === 'Resell' ? 'Resell' : b.dataset.m === 'Bookings' || b.dataset.act === 'u_bookings' ? 'Bookings' : null; if (!tab) return;
    e.preventDefault(); e.stopPropagation(); openTab(tab);
  }, true);
  // Resell, Existing design: the home page's Elissa card opens the event page in the Existing design (not the DS3 one), so the buy
  // journey stays there; Back on that event page comes home again (existing/js/resell.js, edp=)
  phone.addEventListener('click', e => {
    if (design !== 'existing' || !(DEMO || (isBk() && sub === 'resell')) || typeof S === 'undefined' || S.screen !== 'discover') return;
    const b = e.target.closest('[data-act="rl_edphome"]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    bkHome = false; exScreen = 'resales&edp=' + (b.dataset.id || 'elissa'); apply(wanted); if (frame) frame.src = exSrc(); exScreen = 'details';
  }, true);
  window.WBK_HOME = () => { bkHome = true; apply(wanted); goHome(); };
  if (DEMO) {
    // the lock screen's notifications (js/resale-setup.js rsopen): the event page, or the Resell tab
    // DS3 phones (resell demo ?design=ds3): the same places in the DS3 screens (js/resale-setup.js rsl, rll; upgrades.js ubook)
    const dsOpen = (to, id = 'elissa') => { S.stack = []; S.sheet = null; S.e = null; S.eb = null;
      if (to === 'Resell' || to === 'Bookings' || to === 'booking') S.screen = to === 'Resell' ? 'rsl' : 'ubook';
      else Object.assign(S, { rlId: id, rlTab: 'detail', rlMore: false, rlBuy: null, rlEdp: to === 'edp', rlAbout: false, rlFaq: false, rlFrom: to === 'edp' ? 'discover' : null, screen: 'rll' });
      if (to === 'lists' && window.EBUY && EBUY.newPick() && window.RS_TOPICK) return RS_TOPICK(id, 'rsl');   // the lists are on the seat selection
      draw(); if (to === 'booking' && window.RS_OPENBOOK) RS_OPENBOOK(); const sc = document.querySelector('#screen .body, #screen .rll'); if (sc) sc.scrollTop = 0; };
    // the reseller's newest Elissa booking (the resale-open notification and email open its tickets)
    const sellerNo = () => { const o = window.EBUY && EBUY.orders().find(d => d.ev === 'elissa' && d.who === 'seller'); return o ? o.no : ''; };
    window.WBK_OPEN = (to, id) => { if (design !== 'existing') return dsOpen(to, id || 'elissa');   // id: the event (default Elissa)
      if (to === 'booking') { const no = sellerNo(); if (!no) return openTab('Bookings'); bkHome = false; exScreen = 'bookings&bk=' + no; setFlow('upgrade'); exScreen = 'details'; return; }
      if (to !== 'edp' && to !== 'lists') return openTab(to); bkHome = false; exScreen = 'resales&' + (to === 'lists' ? 'rl' : 'edp') + '=' + (id || 'elissa'); apply(wanted); if (frame) frame.src = exSrc(); exScreen = 'details'; };
  }
  let landing = 'profile';
  function openProfile() {
    setTimeout(() => {   // after the flow picker's own handlers have run
      const to = landing; landing = 'profile';
      if (!isWl() || typeof S === 'undefined' || typeof draw !== 'function') return;
      S.stack = to === 'profile' ? ['discover'] : []; S.sheet = null; S.screen = to; draw();
    }, 60);
  }

  // ---- existing bottom bar: Discover = home page, Me = profile, Bookings = bookings page, Resell = resell page ----
  const setFlow = v => { flowSel.value = v; if (flowSel._refresh) flowSel._refresh(); byTab = true; flowSel.dispatchEvent(new Event('change')); byTab = false; };
  function openTab(tab) {
    if (design !== 'existing') return;
    if (tab === 'Bookings' || tab === 'Resell') { exScreen = tab === 'Resell' ? 'resales' : 'bookings'; setFlow('upgrade'); exScreen = 'details'; return; }
    if (tab === 'Discover' && isBk()) { bkHome = true; apply(wanted); goHome(); return; }   // inside Bookings the home page is the existing home, not the Wallet flow
    landing = tab === 'Me' ? 'profile' : 'discover';
    if (isWl()) openProfile(); else setFlow('wallet');
  }
  // Existing design, profile page: the shared bar's Discover, Bookings and Resell open those parts of the existing app
  phone.addEventListener('click', e => {
    if (design !== 'existing' || typeof S === 'undefined' || S.screen !== 'profile') return;
    const b = e.target.closest('.dsc-foot .dtab'); if (!b || !['Discover', 'Bookings', 'Resell'].includes(b.dataset.m)) return;
    e.preventDefault(); e.stopPropagation(); openTab(b.dataset.m);
  }, true);
  // upgrade sheet over the homepage: the existing design's own sheet, in a see-through frame
  let sheet = null;
  const closeSheet = () => { if (sheet) { sheet.remove(); sheet = null; } };
  function openHomeSheet() {
    closeSheet();
    sheet = document.createElement('iframe'); sheet.className = 'existing-frame sheet'; sheet.title = 'Upgrade your tickets'; sheet.src = 'existing/index.html?up=1&screen=upsheet';
    phone.appendChild(sheet);
  }
  addEventListener('message', e => {
    if (!sheet || e.source !== sheet.contentWindow || e.origin !== location.origin || !e.data || e.data.t !== 'existing-sheet') return;
    closeSheet();
    if (e.data.go) openBooking('upselect');
  });
  const openBooking = screen => {
    sub = 'upgrade'; try { localStorage.setItem(SKEY, sub); } catch (err) {}
    exScreen = screen; listFor = ''; setFlow('upgrade'); exScreen = 'details';
  };
  // the explainer before the ticket choice is the DS3 sheet (SHEETS.uintro), shown once per session over the Existing screens; its button carries on into the Existing flow
  let introAfter = null;
  const showIntro = after => { window.__exIntroSeen = true; introAfter = after; S.sheet = 'uintro'; draw(); };
  phone.addEventListener('click', e => {
    const b = e.target.closest('#sheet-wrap [data-act="u_intro_go"]');
    if (!b || !introAfter || design !== 'existing') return;
    e.preventDefault(); e.stopPropagation();
    const go = introAfter; introAfter = null; S.sheet = null; draw(); go();
  }, true);
  // the booking card on the existing home opens the existing booking; its upgrade card explains first, then the ticket picker
  phone.addEventListener('click', e => {
    if (!exHome() || S.screen !== 'discover') return;
    if (isBk() && e.target.closest('.dsc-nav [data-act="profile"]')) { e.preventDefault(); e.stopPropagation(); openTab('Me'); return; }
    const b = e.target.closest('.u-hz [data-act]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (sub !== 'upgrade') { bkHome = false; apply(wanted); return; }   // the send flows open their own existing booking
    if (b.dataset.act === 'u_mytix') openBooking('details'); else if (window.__exIntroSeen) openBooking('upselect'); else showIntro(() => openBooking('upselect'));
  }, true);
  addEventListener('message', e => {   // the same bar on the existing bookings screens
    if (frame && e.source === frame.contentWindow && e.origin === location.origin && e.data && e.data.t === 'existing-tab') openTab(e.data.tab);
    if (frame && e.source === frame.contentWindow && e.origin === location.origin && e.data && e.data.t === 'existing-intro') showIntro(() => frame && frame.contentWindow.EXISTING.go('upselect', { upSel: [] }));
  });

  // share links: ?design=existing or ?design=revamped
  let saved = 'revamped'; try { saved = localStorage.getItem(KEY) || 'revamped'; } catch (e) {}
  apply(q.get('design') || saved);
  if (isWl()) openProfile();
  if (isBk()) goHome();   // share links (?flow=upgrade&sub=send) also start on the home page
})();

// With room for two columns the Config box (upgrade or Cashless; only one shows at a time) sits at the top of the right one;
// on narrower screens, where the columns merge, it goes back to its place in the sidebar.
(() => {
  const boxes = ['#uPanel', '.cfg-sec[data-sec="config"]'].map(sel => ({ sel, el: null, mark: document.createComment('config') }));
  const place = () => {
    const intro = document.getElementById('intro'), side = document.getElementById('side');
    if (!intro || !side) return;
    const wide = !side.classList.contains('merged');
    boxes.forEach(b => {
      const p = b.el || (b.el = document.querySelector(b.sel)); if (!p) return;
      if (wide && p.parentNode !== intro) { p.before(b.mark); intro.prepend(p); }
      else if (!wide && p.parentNode === intro && b.mark.parentNode) b.mark.replaceWith(p);
    });
  };
  place(); addEventListener('resize', place);   // runs after placeIntro (app.js), which decides whether the columns merge
})();
