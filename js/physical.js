/* Top-up physical card flow (Cashless; Figma Cashless 2.0 "Top-up Physical cards", node 1570:198034).
   Own file, loaded after wallet.js. A physical card is set up like the digital Tap & Play card for BLVD World:
   it holds Play Passes and cash, and topping up uses the SAME screens as the digital card (Add Play Pass, Add cash with bonus
   tiers, Confirm & Pay, Processing, Play Pass added / Cash added). Passes are not sold per date and are never called packages.
   New here: the card number step (scan the QR or type 16 digits), the Physical card page, and the Profile hook
   (the "Have a physical card?" row, data-act="px_start"). While the Physical card page is open the app's card list is swapped
   for the physical card (S.cards = [physical card]) so the existing screens work on it; the real list is restored on exit. */
(function () {
'use strict';
const PXS = ['pxscan', 'pxcard'];
const FLOW_SCR = ['rides', 'cash', 'vcashpg', 'pay', 'processing', 'failed', 'done'];
const CARD_NO = '1234 5678 9000 0001', LAST4 = '0001';
let PX, PC, tmr = 0;
const newPC = () => { const zone = S.cards && S.cards[0] ? S.cards[0].zone : 0; return { id: 99, last4: LAST4, name: 'JAYANT SHARMA', zone, cash: 300, rides: [], wallet: false, active: true, log: [], pkg: pkgAt(zone) }; };
const reset = () => { clearTimeout(tmr); PX = { num: '', cam: 'on', keys: false, ver: false }; PC = null; };
reset();
const sar = (n, px = 14) => `<span class="sar">${ic('sar', px)}${n}</span>`;
const fmtNum = d => (d.replace(/(\d{4})(?=\d)/g, '$1 - '));
const svg = (d, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const camI = s => svg('<path d="M14.5 4h-5L8 6H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>', s);
const torchI = s => svg('<path d="M18 6V4H6v2l2 3v11h8V9z"/><path d="M12 12v3M3 3l18 18"/>', s);
const infoI = () => ic('info', 20);
const goto = s => { S.screen = s; S.sheet = null; draw(); };

// ---- physical card swap: existing screens read S.cards / cur(), so give them the physical card ----
function enterPhys() {
  if (S.phys) return;
  if (PC && PC.pkg !== pkgAt(PC.zone)) PC = null;   // the card setup moved into or out of Packages + Cash: start from a clean card
  PC = PC || newPC();
  S._cards = S.cards; S._cur = S.cur; S._zc = S.zc; S._tab = S.tab;
  S.phys = true; S.cards = [PC]; S.cur = 0; S.zc = -1; S.tab = 'active';
}
function exitPhys() {
  if (!S.phys) return;
  S.cards = S._cards; S.cur = S._cur; S.zc = S._zc; S.tab = S._tab || 'active';
  S.phys = false; S.homeToast = null;
}
const toProfile = () => { clearTimeout(tmr); exitPhys(); S.stack = ['discover']; S.screen = 'profile'; S.sheet = null; S.draft = blank(); draw(); };
const toCard = () => { S.stack = ['profile']; S.draft = blank(); S.vcashMode = null; S.homeToast = null; goto('pxcard'); };

const keys = act => `<div class="px-keys" role="group" aria-label="Number pad">${[['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ']].map(([k, l]) => `<button data-act="${act}" data-k="${k}">${k}<small>${l}</small></button>`).join('')}<span></span><button data-act="${act}" data-k="0">0</button><button class="fn" data-act="${act}" data-k="back" aria-label="Delete">${svg('<path d="M21 5H9l-6 7 6 7h12z"/><path d="m13 9 4 6m0-6-4 6"/>', 26)}</button></div>`;

SCREENS.pxscan = function () {
  const n = PX.num, full = n.length === 16;
  const head = hdr({ lead: 'back', two: 1, center: true, title: 'Physical Card', sub: 'Enter your card details', trail: 1 });
  const field = `<button class="px-in" data-act="px_field" aria-label="Enter card number"><span class="v ${n ? (PX.keys ? 'cur' : '') : 'ph'} ${!n && PX.keys ? 'cur0' : ''}">${n ? fmtNum(n) : (PX.keys ? '0000 - 0000 - 0000 - 0000' : 'Enter card number')}</span><span class="go ${full ? 'on' : ''}" data-act="${full ? 'px_verify' : 'noop'}">${ic('arrow', 22)}</span></button>`;
  const hint = `<div class="px-hint">${infoI()}<span>16-digit number on the back of your card</span></div>`;
  let top;
  if (PX.keys) top = `<div class="px-cam small" aria-hidden="true"><i class="br a"></i><i class="br b"></i><i class="br c"></i><i class="br d"></i><div class="mid"><span class="ico">${ic('qr', 28)}</span><span>Scan the QR code on your card</span></div></div><div class="px-or">OR</div><div class="px-lab">Enter card number</div>`;
  else if (PX.cam === 'denied') top = `<div class="px-deny"><div class="halo"><i>${camI(28)}</i></div><div class="h22">Camera access needed</div><div class="t15 sec">To scan your card’s QR code, allow camera access for webook in your phone’s Settings.</div><button class="btn" style="width:100%" data-act="toast" data-m="Opens iPhone Settings in the real app">Open Settings</button></div><div class="px-or">OR</div>`;
  else top = `<button class="px-cam on" data-act="px_scan" aria-label="Scan the QR code. Tap to simulate a scan"><span class="img"></span><i class="br a"></i><i class="br b"></i><i class="br c"></i><i class="br d"></i><span class="ln"></span></button><div class="px-camcap">Scan the QR code on your card</div><div class="px-torch" aria-hidden="true">${torchI(24)}</div><div class="px-sp"></div><div class="px-or">OR</div>`;
  const ver = PX.ver ? `<div class="px-ver"><div class="box"><div class="spin"><svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke-width="5.33"><circle cx="32" cy="32" r="24" stroke="var(--content-primary)" stroke-opacity=".3"/><path d="M32 8a24 24 0 0 1 24 24" stroke="var(--content-primary)" stroke-linecap="round"/></svg></div><div class="h22">Verifying your card…</div><div class="t15 sec">This usually takes a few seconds</div></div></div>` : '';
  return `${head}<div class="body px-sb ${PX.keys ? 'px-body-k' : ''}">${top}${field}${hint}</div>${PX.keys ? keys('px_k') : ''}${ver}`;
};

// ---- Physical card page: balances like the digital card (Play Passes + cash), then the same offers as My cards ----
SCREENS.pxcard = function () {
  const c = PC || (PC = newPC()), live = livePasses(c), PV = pk(true);
  const passOffer = q => FR(q)
    ? `<button class="m2-oc" data-act="buy" data-q="${q}" aria-label="${vdName(q)}, ${q} rides plus ${freeTxt(FR(q))}, SAR ${PV[q].p}"><span class="k">${vdName(q)}</span><b>${ic('sar', 16)}${PV[q].p}</b><span class="g">Get ${q} <em>+ ${freeTxt(FR(q))}</em></span></button>`
    : `<button class="m2-oc" data-act="buy" data-q="${q}" aria-label="${q} rides, SAR ${PV[q].p}"><span class="k">${isPkg() ? 'Rides package' : 'Rides ' + PASS_NAME}</span><b>${ic('sar', 16)}${PV[q].p}</b><span class="g">Get <em>${q} rides</em></span></button>`;
  const cashOffer = a => `<button class="m2-oc" data-act="cash" data-v="${a}" aria-label="Add SAR ${a}, get SAR ${bonusFor(a)} bonus"><span class="k">Add cash</span><b>${ic('sar', 16)}${a}</b><span class="g">Get <em>${ic('sar', 14)}${bonusFor(a)} bonus</em></span></button>`;
  const showCash = !cashOnly(), showPass = !cashOnly();
  return `${hdr({ lead: 'back', title: 'Physical card' })}
  <div class="body" style="padding-bottom:40px">
    <div class="px-panel"><div class="logo"><img src="assets/blvd-logo.svg" alt="blvdworld"></div>
      <div class="r"><small>Card number</small><b>${CARD_NO}</b></div>
      ${showPass ? `<div class="r"><small>${isPkg() ? 'Rides balance' : PASS_NAME + 'es'}</small><b>${isPkg() ? totalRides(c) : live.length}</b></div>` : ''}
      <div class="r"><small>Cash balance</small><b>${sar(c.cash, 14)}</b></div></div>
    ${showPass ? `<div class="px-sec"><div class="h18">${isPkg() ? 'Add rides package' : 'Add a ' + PASS_NAME}</div><button class="lnk" data-act="seeall">See all${ic('chevR', 16)}</button></div>
    <div class="px-offers"><div class="m2o-r">${[10, 5].map(passOffer).join('')}</div></div>` : ''}
    <div class="px-sec" style="padding-top:${showPass ? 36 : 16}px"><div class="h18">Add cash balance</div></div>
    ${bonusOn() ? `<div class="px-offers" style="padding-bottom:16px"><div class="m2o-r">${[300, 200, 100].map(cashOffer).join('')}</div></div>` : ''}
    <button class="px-in" data-act="cash" data-v="0" aria-label="Enter amount"><span class="v ph">Enter amount</span><span class="go">${ic('arrow', 22)}</span></button>
  </div>`;
};

// Existing flow screens, worded for the physical card (same layout and rules as the digital card)
const word = h => h
  .split('Tap &amp; Play card').join('Physical card')
  .split('Digital card · Use instantly').join('Added to your physical card')
  .split('<div class="vd">Digital card</div>').join('<div class="vd">Added to your physical card</div>')
  .split('Show its QR at each ride.').join('Tap your physical card at each ride.')
  .split('Show your QR at the ride entrance.').join('Tap your physical card at the ride entrance.')
  .split('Show its QR at the venue.').join('Tap your physical card at the venue.')
  .split('Show your QR at the venue.').join('Tap your physical card at the venue.');
FLOW_SCR.forEach(k => { const o = SCREENS[k]; if (!o) return; SCREENS[k] = function () { const h = o.apply(this, arguments); return S.phys ? word(h) : h; }; });

// ---- card number step ----
function verify() {
  PX.ver = true; draw();
  clearTimeout(tmr); tmr = setTimeout(() => { if (S.screen !== 'pxscan') return; PX.ver = false; PX.num = ''; enterPhys(); S.stack = ['profile']; goto('pxcard'); }, 1800);
}

const prevVI = window.venueIntercept;
window.venueIntercept = function (a, el) {
  const mine = PXS.includes(S.screen);
  const inFlow = S.phys && FLOW_SCR.includes(S.screen);
  if (!/^px_/.test(a) && !(mine && (a === 'back' || a === 'close')) && !(inFlow && (a === 'close' || a === 'finish'))) return prevVI ? prevVI(a, el) : false;
  const d = el.dataset;
  switch (a) {
    case 'back': case 'close':
      if (inFlow) { toCard(); return true; }
      if (S.screen === 'pxscan') { if (PX.keys && a === 'back') { PX.keys = false; draw(); } else { PX.ver = false; clearTimeout(tmr); back(); } return true; }
      toProfile(); return true;
    case 'finish': toCard(); return true;
    case 'px_start': reset(); S.stack.push(S.screen); S.screen = 'pxscan'; draw(); return true;
    case 'px_scan': PX.num = '1234456778900002'; verify(); return true;
    case 'px_field': PX.keys = true; draw(); return true;
    case 'px_k': { const k = d.k; PX.num = k === 'back' ? PX.num.slice(0, -1) : (PX.num + k).slice(0, 16); draw(); return true; }
    case 'px_verify': verify(); return true;
  }
  return false;
};

// ---- Flow dropdown ----
const px = fn => () => { S = fresh(); S.draft = blank(); reset(); S.stack = ['discover', 'profile']; fn(); draw(); };
const inCard = fn => () => { enterPhys(); S.stack = ['profile']; fn(); };
const FD = {
  'Physical card · Scan the card': ['Camera is on: tap the viewfinder to simulate a scan', () => { S.screen = 'pxscan'; }],
  'Physical card · Camera access needed': ['Camera not allowed: type the number instead', () => { PX.cam = 'denied'; S.screen = 'pxscan'; }],
  'Physical card · Type the card number': ['16 digits on the number pad', () => { PX.num = '1234456778900002'; PX.keys = true; S.screen = 'pxscan'; }],
  'Physical card · Verifying card': ['Checking the card, then opens it', () => { PX.num = '1234456778900002'; PX.keys = true; S.screen = 'pxscan'; setTimeout(verify, 0); }],
  'Physical card · My physical card': ['Balances, Play Pass offers and Add cash', inCard(() => { S.screen = 'pxcard'; })],
  'Physical card · My physical card · with passes': ['Card that already has Play Passes and cash', inCard(() => { PC.cash = 500; PC.rides.push(sharedRides(PC.zone)); S.screen = 'pxcard'; })],
  'Physical card · Add Play Pass': ['Same page as the digital card', inCard(() => { S.draft = blank(); S.screen = 'rides'; })],
  'Physical card · Add Play Pass · selected': ['One pass picked: summary and Continue', inCard(() => { const n = blank(); n.q5 = 1; S.draft = n; S.screen = 'rides'; })],
  'Physical card · Confirm & Pay (Play Pass)': ['Order summary, what you get, payment method', inCard(() => { const n = blank(); n.q5 = 1; S.draft = n; S.screen = 'pay'; })],
  'Physical card · Add cash': ['Choose an amount with bonus tiers, or Other amount', inCard(() => { const n = blank(); n.tab = 'cash'; S.draft = n; S.vcd = 0; S.vkeys = false; S.vother = false; S.vcashMode = 'card'; S.screen = 'vcashpg'; })],
  'Physical card · Confirm & Pay (cash)': ['Cash with bonus, then pay', inCard(() => { const n = blank(); n.tab = 'cash'; n.amount = 200; S.draft = n; S.screen = 'pay'; })],
  'Physical card · Processing': ['Confirming payment, then Play Pass added', inCard(() => { const n = blank(); n.q5 = 1; S.draft = n; S.screen = 'pay'; setTimeout(() => pay(), 0); })],
  'Physical card · Play Pass added': ['Order and invoice', inCard(() => { const n = blank(); n.q5 = 1; S.draft = n; S.screen = 'done'; })],
  'Physical card · Cash added': ['Order and invoice', inCard(() => { const n = blank(); n.tab = 'cash'; n.amount = 200; S.draft = n; S.screen = 'done'; })],
};
Object.keys(FD).forEach(k => { FLOW_DESC[k] = FD[k][0]; if (window.PAGE_INFO) PAGE_INFO[k] = ['You are on', k.replace('Physical card · ', ''), FD[k][0] + '.']; });
FLOWS.push(['Top-up physical card', Object.keys(FD).map(k => [k, px(FD[k][1])])]);
if (typeof syncFlows !== 'undefined') syncFlows.last = null;
if (typeof renderFlows === 'function') renderFlows();
})();
