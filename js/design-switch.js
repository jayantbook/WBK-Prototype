// Sidebar switch under Flow: "Existing" (the current app, from Figma) or "Revamped" (this prototype).
// Existing screens live in existing/ with their own CSS and run in a frame over the phone, so neither design can restyle the other.
(function () {
  const q = new URLSearchParams(location.search);
  if (q.get('embed') || q.get('role')) return;   // phones inside the two-phone demo keep the revamped design
  const flow = document.querySelector('#side .flow-pick'), phone = document.getElementById('phone');
  if (!flow || !phone) return;
  const KEY = 'wbk.design';

  const pick = document.createElement('div'); pick.className = 'in-sw design-pick';
  pick.innerHTML = '<span class="in-k">Design</span><div class="seg" role="group" aria-label="Design"><button type="button" data-design="revamped">DS3</button><button type="button" data-design="existing">Existing</button></div>';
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
  const isBk = () => flowSel && flowSel.value === 'upgrade';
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
  // Existing design, Resell tickets: the Resale switch of the DS3 Config (hidden here), so the existing Resell button can show both states
  const rsBox = document.createElement('div'); rsBox.className = 'in-sw xcard-pick'; rsBox.hidden = true;
  rsBox.innerHTML = '<span class="in-k">Resale</span><div class="seg" role="group" aria-label="Resale"><button type="button" data-xrs="off">Disabled</button><button type="button" data-xrs="on">Enabled</button></div>';
  cardBox.after(rsBox);
  const showRs = () => {
    let v = 'off'; try { v = (JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}).resale === 'on' ? 'on' : 'off'; } catch (e) {}
    rsBox.querySelectorAll('button').forEach(b => { const on = b.dataset.xrs === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  };
  rsBox.addEventListener('click', e => { const b = e.target.closest('button[data-xrs]'); if (!b || b.classList.contains('on')) return; const t = document.querySelector('#uPanel .seg[data-k="resale"] button[data-v="' + b.dataset.xrs + '"]'); if (t) { t.click(); showRs(); } });
  cardBox.addEventListener('click', e => { const b = e.target.closest('button[data-xcard]'); if (!b || b.classList.contains('on')) return; const t = document.querySelector('#uPanel .seg[data-k="cardSend"] button[data-v="' + b.dataset.xcard + '"]'); if (t) { t.click(); showCard(); } });

  let frame = null, design = 'revamped';
  // Bookings is still on the iPhone / webook home, so the existing booking screens are not up yet
  let bkHome = true, byTab = false;   // every Bookings sub flow starts on the webook home page
  const exHome = () => design === 'existing' && (isWl() || (isBk() && bkHome));
  const atHome = () => !frame && typeof S !== 'undefined' && ['vhome', 'discover'].includes(S.screen);
  const tp = () => isBk() && sub === 'sendtp';
  // Send and Resell use the plain booking; only Ticket Upgrades loads the upgrade one (?up=1)
  let exScreen = 'details';   // 'bookings' while the Bookings tab of the bottom bar is being opened
  const exSrc = () => 'existing/index.html' + (!isBk() ? '' : (sub === 'sendtp' ? '?tp=1&' : sub === 'send' || sub === 'resell' ? '?' : '?up=1&') + 'screen=' + exScreen);
  const showSub = () => { fillSubs(); subBox.hidden = !isBk() && !isWl(); };
  // take the revamped phone to the start of the chosen sub-flow
  const goRevamped = () => { if (design === 'revamped' && isBk() && window.uSubflow) window.uSubflow(sub); };
  // Cashless has no existing version: it is always revamped and the Design switch is hidden
  const revampedOnly = () => !!flowSel && flowSel.value === 'cashless';   // Resell has both designs too
  let wanted = 'revamped';
  function apply(v) {
    introAfter = null;
    phone.querySelectorAll('.existing-frame.sheet').forEach(f => f.remove());
    wanted = v === 'existing' ? 'existing' : 'revamped';
    design = revampedOnly() ? 'revamped' : wanted;
    pick.hidden = revampedOnly();
    cardBox.hidden = !(design === 'existing' && tp()); showCard();
    rsBox.hidden = !(design === 'existing' && isBk() && sub === 'resell'); showRs();
    document.body.dataset.design = isWl() ? 'revamped' : design;
    document.body.dataset.sub = sub;   // the home booking card shows for Ticket Upgrades only
    document.body.dataset.pdesign = isWl() ? design : exHome() ? 'existing' : '';   // Profile, and the existing home under Bookings
    pick.querySelectorAll('button[data-design]').forEach(b => { const on = b.dataset.design === design; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (design === 'existing' && !isWl() && !(isBk() && bkHome)) {
      if (!frame) { frame = document.createElement('iframe'); frame.className = 'existing-frame'; frame.title = 'Existing design'; frame.src = exSrc(); }
      phone.appendChild(frame);
    } else if (frame) { frame.remove(); frame = null; }
    showSub();
    // Wallet: Existing = the Figma version, Revamped = the redesign (the wallet's own versions, so its Version switch is hidden)
    if (isWl()) { const b = document.querySelector('#side [data-wv="' + (design === 'existing' ? 'v1' : 'v2') + '"]'); if (b) b.click(); }
    try { localStorage.setItem(KEY, wanted); } catch (e) {}   // the choice is kept for the other flows
  }
  // the two-phone demo button opens the matching design (the Flow picker also writes this link, so it is decided at click time)
  const dl = document.querySelector('.demo-link');
  if (dl) dl.addEventListener('click', e => { if (design === 'revamped' && isBk() && sub === 'send') { e.preventDefault(); window.open('dual.html?flow=tickets&card=0', '_blank', 'noopener'); return; } if (design === 'existing' && !isWl()) { e.preventDefault(); window.open('existing/dual.html' + (tp() ? '?tp=1' : ''), '_blank', 'noopener'); } });
  pick.addEventListener('click', e => { const b = e.target.closest('button[data-design]'); if (!b || b.dataset.design === design) return; const home = atHome(); bkHome = isBk() || home; apply(b.dataset.design); if (isBk()) goHome(); else if (home) draw(); else if (isWl()) openProfile(); });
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
  // a sidebar setting the existing screens read when they load: reload their frame after it changes
  document.addEventListener('click', e => { if (e.target.closest('.seg[data-k="cardSend"] button')) setTimeout(() => { if (frame) frame.src = exSrc(); }, 60); });
  const reset = document.getElementById('reset'); if (reset) reset.addEventListener('click', () => { if (frame) frame.src = exSrc(); });

  // ---- Profile flow: opens the profile page directly, with the bottom bar of the chosen design ----
  const svg = d => '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  function profileNav(active = 'Me') {
    if (design === 'existing') {   // current app: five tabs (styles: existing/profile-nav.css)
      return '<nav class="xnav" aria-label="Main">' + [['Discover', '<path d="m3 11 9-8 9 8v10h-6v-6H9v6H3z"/>'], ['Chat', '<path d="M21 12a9 9 0 0 1-13 8l-5 1 1.5-4A9 9 0 1 1 21 12z"/>'], ['Resell', '<path d="M4 9h15l-4-4M20 15H5l4 4"/>'], ['Bookings', active === 'Bookings' ? '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M4 5h16a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5V7a2 2 0 0 1 2-2zM15 7.1a.9.9 0 0 1 .9.9v.8a.9.9 0 0 1-1.8 0v-.8a.9.9 0 0 1 .9-.9zM15 10.7a.9.9 0 0 1 .9.9v.8a.9.9 0 0 1-1.8 0v-.8a.9.9 0 0 1 .9-.9zM15 14.3a.9.9 0 0 1 .9.9v.8a.9.9 0 0 1-1.8 0v-.8a.9.9 0 0 1 .9-.9z"/>' : '<path d="M4 5h16a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5V7a2 2 0 0 1 2-2z"/><path d="M15 8.5v1M15 11.5v1M15 14.5v1"/>'], ['Me', '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="10" r="3"/><path d="M6 19c1.5-3 10.5-3 12 0"/>']]
        .map(([l, d]) => '<button class="' + (l === active ? 'on' : '') + '" data-act="' + (l === 'Chat' || l === 'Resell' ? 'tabtoast' : 'noop') + '" data-m="' + l + '">' + (l === active ? '<svg class="wave" width="68" height="9" viewBox="0 0 68 9" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 7 8 2l7 5 7-5 7 5 7-5 7 5 7-5 7 5 7-5 3 3"/></svg>' : '') + svg(d) + '<span>' + l + '</span></button>').join('') + '</nav>';
    }
    // revamped: the floating bar and AI button used on the other revamped screens
    const tab = (ico, l) => '<button class="dtab" data-act="tabtoast" data-m="' + l + '">' + ic(ico, 24) + '<span>' + l + '</span></button>';
    return '<div class="dsc-foot"><div class="dtabs">' + tab('tdiscover', 'Discover') + tab('tticket', 'Bookings') + tab('tchat', 'Chat') + tab('tresale', 'Resale') + '</div><button class="dfab" data-act="tabtoast" data-m="Ask Webook AI" aria-label="Ask Webook AI"><img src="assets/ic-sparkle.png" alt="" width="24" height="24"></button></div>';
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
  // the existing homepage is the same home screen with the existing bottom bar (the revamped bar is hidden by CSS)
  if (typeof SCREENS !== 'undefined' && SCREENS.discover) {
    const home = SCREENS.discover;
    SCREENS.discover = function () {
      const h = home.apply(this, arguments);
      return exHome() ? h + profileNav('Discover') : h;
    };
  }
  let landing = 'profile';
  function openProfile() {
    setTimeout(() => {   // after the flow picker's own handlers have run
      const to = landing; landing = 'profile';
      if (!isWl() || typeof S === 'undefined' || typeof draw !== 'function') return;
      S.stack = to === 'profile' ? ['discover'] : []; S.sheet = null; S.screen = to; draw();
    }, 60);
  }

  // ---- existing bottom bar: Discover = home page, Me = profile, Bookings = bookings page ----
  const setFlow = v => { flowSel.value = v; if (flowSel._refresh) flowSel._refresh(); byTab = true; flowSel.dispatchEvent(new Event('change')); byTab = false; };
  function openTab(tab) {
    if (design !== 'existing') return;
    if (tab === 'Bookings') { exScreen = 'bookings'; setFlow('upgrade'); exScreen = 'details'; return; }
    if (tab === 'Discover' && isBk()) { bkHome = true; apply(wanted); goHome(); return; }   // inside Bookings the home page is the existing home, not the Wallet flow
    landing = tab === 'Me' ? 'profile' : 'discover';
    if (isWl()) openProfile(); else setFlow('wallet');
  }
  phone.addEventListener('click', e => {
    const b = e.target.closest('.xnav button'); if (!b || !['Discover', 'Bookings', 'Me'].includes(b.dataset.m)) return;
    if (!b.classList.contains('on')) openTab(b.dataset.m);
  });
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
