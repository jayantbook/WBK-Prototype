// EXISTING design: resell tickets, started from the Resell button on a ticket (preview carousel).
// Built from the existing screens' own parts: the ticket picker sheet, the bottom sheet, the confirmation page.
// Resale open or not follows the Resale switch of the sidebar (saved in localStorage by the prototype).
// Steps: Select tickets > Set your price > Review listing > Listed. A listed ticket shows a tag and Remove listing.
// Loads after existing.js and before receiver.js, which starts the page.
(function () {
'use strict';
const X = window.EXISTING, { V, ON, ic, nav, ticket, draw, go, sar, toast } = X;
const S = () => X.S;
// Resale setup (sidebar, js/resale-setup.js): rtype = def / org / off (event type), rwhy = ev / gift / resale / refund
// (ticket reason). URL params override the saved values.
const QS = new URLSearchParams(location.search);
const cfg = () => { let c = {}; try { c = JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}; } catch (e) {} ['resale', 'rtype', 'rwhy', 'rstage', 'rsol'].forEach(k => { if (QS.get(k)) c[k] = QS.get(k); }); return c; };
const RX = () => { const c = cfg(); const min = c.rsol === 'min'; return { t: min && c.rtype === 'off' ? 'def' : c.rtype || 'def', why: c.rwhy || 'ev', on: c.resale === 'on', min }; };   // min: the Minimum effort solution, one sheet with the possible reasons (sidebar Solution). It has no Never: a saved Never counts as Automatically
// the ticket can be listed: resale is open for the event (type 1 past X% or type 2 turned on), never for type 3, and the
// ticket was bought for the event (not a gift, a resale buy or under refund)
const DEMO = QS.get('demo') === 'resell', BUYER = QS.get('who') === 'buyer';
// whose orders these are: the resell demo's two people keep their own bookings, apart from the main prototype's
const WHO = DEMO ? (BUYER ? 'buyer' : 'seller') : '';
// resale open for the event, whatever the ticket (the buyer side)
const evOpen = () => { const r = RX(); return r.on && r.t !== 'off'; };
const open = () => evOpen() && RX().why === 'ev';

const BASE = 210.75;   // price paid per ticket in this booking
const ALLP = [['same', 1, 'Same price', 'Sells fastest'], ['x125', 1.25, '25% more', ''], ['x15', 1.5, '50% more', '']];
// the organiser's highest resale price (resell demo setup, rcap): 1 = face value only, 1.25, 1.5 (default)
const capOf = () => +cfg().rcap || 1.5;
const prices = () => { const l = ALLP.filter(x => x[1] <= capOf() + 1e-9).map(x => x.slice()); if (l.length > 1) l[l.length - 1][3] = 'Highest allowed'; return l; };
const PRICES = { find: f => prices().find(f) };
const baseOf = () => { const t = S().tickets.find(x => picked().includes(x.seat)) || sellable()[0]; return t && t.price ? t.price : BASE; };   // what was paid per ticket
const each = p => Math.round(baseOf() * (PRICES.find(x => x[0] === p) || ALLP[0])[1] * 100) / 100;
// a reseller asks more than they paid: what they make over that, for the tickets being listed
const profitRow = (p, n) => { const d = (each(p) - baseOf()) * n; return d > 0 ? `<div class="rs-profit"><span>Your profit</span><b>+${money(d)}</b></div>` : ''; };
const money = v => '<span class="rs-m">' + sar + v.toFixed(2) + '</span>';   // symbol and amount stay on one line
const tix = n => n + (n === 1 ? ' ticket' : ' tickets');
const picked = () => S().rsSel || [];
const typeOf = seat => X.catOf(S().tickets.find(t => t.seat === seat));
const sellable = () => X.left();
// ---- the shared listings store (RLISTS.market): a listing reaches buyers on the Resell tab, a sale comes back here ----
const SELLER = 'Jayant S.';
const ordinal = l => l.length === 1 ? 'Seat ' + l[0] : 'Seats ' + l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
function publish(seats, each) {
  const evKey = X.EVENT.rl || (QS.get('rs') ? 'tribute' : ''), ev = RLISTS.EV[evKey]; if (!ev) return '';
  const tk = S().tickets.filter(t => seats.includes(t.seat)), t = tk[0], name = (t.catName || X.catOf(t)).toLowerCase();
  const z = ev.zones.find(x => x[2].toLowerCase() === name) || ev.zones[0];
  const where = t.blk ? `Block ${t.blk}, Row ${t.row}, ${ordinal(tk.map(x => x.seatNo || x.seat).sort((m, n) => m - n))}` : ev.list ? '' : `${ordinal(tk.map(x => x.seat))}`;
  return RLISTS.list({ tk: tk.map(x => ({ type: x.catName || z[2], code: x.cat || z[0][0], section: x.blk || X.catOf(x), row: x.row || '', seat: x.seatNo || x.seat, price: each })), ev: evKey, code: z[0], zone: z[1], label: t.blk || X.catOf(t), section: 'Section ' + (t.catName || z[2]).toUpperCase(), n: tk.length, each, price: Math.round(each * tk.length * 100) / 100, where, seller: SELLER, book: X.EVENT.order || '' }).id;
}
// a buyer paid for one of this phone's listings: its tickets leave the booking (as a sent ticket does) and the seller is told
function sales() {
  const m = RLISTS.market(); let hit = null;
  X.allBookings().forEach(b => b.tickets.forEach(t => { const x = t.mid && m.find(y => y.id === t.mid);
    if (x && x.sold && t.st !== 'gone') { t.st = 'gone'; t.sold = x.sold; t.soldTo = x.buyer; t.soldFor = x.each; delete t.listed; hit = { x, ev: b.event.name }; } }));
  if (!hit) return;
  if (['preview', 'rsel', 'rprice', 'rrev', 'rremove', 'rdone'].includes(S().screen)) go(X.left().length ? 'details' : 'bookings'); else draw();
  toast(`${tix(hit.x.n)} sold`, `${hit.ev} · you get ${money(hit.x.price)}`);
}
window.addEventListener('storage', e => { if (e.key === RLISTS.MKEY) sales(); if (e.key === RLISTS.MKEY && ['resales', 'rlists'].includes(S().screen)) draw();
  // the resale setup changed (the organiser in the resell demo, the sidebar): redraw whatever page is open, keeping its scroll
  if (e.key === 'wbk.tu.v1' && S().screen !== 'rclosed') { const sc = document.querySelector('.scroll, .ebk, .rll'), y = sc ? sc.scrollTop : 0; draw(); const n = document.querySelector('.scroll, .ebk, .rll'); if (n) n.scrollTop = y; } });   // still yours, not sent, not already listed
const grab = '<div class="grab"></div>';

// 1. Select tickets: the Send picker, worded for resale
V.rsel = () => {
  const list = sellable(), n = picked().length;
  return `<div class="sheet">${grab}${nav('Resell tickets', { close: 1, act: 'rs-back' })}
    <div class="scroll"><p class="rs-intro">Choose the tickets to list for resell. One ticket type per listing.</p>
    ${[...new Set(list.map(X.catOf))].map(c => { const of = list.filter(t => X.catOf(t) === c), all = of.every(t => picked().includes(t.seat));
      return `<div class="grp"><div class="grp-h">${of[0].catName || c}<button data-a="rs-all" data-c="${c}">${all ? 'Deselect all' : 'Select all'}</button></div>${of.map(t => ticket(t, { pick: 1, picked: picked().includes(t.seat), act: 'rs-pick' })).join('')}</div>`; }).join('')}</div>
    <div class="actions">${n ? `<h3 aria-live="polite">Resell ${tix(n)}</h3><button class="btn pink" data-a="rs-price">Continue</button>` : '<p class="hint">Select tickets to proceed</p>'}</div></div>`;
};

// 2. Set your price: three fixed prices, capped at 50% more than paid
V.rprice = () => {
  const n = picked().length, p = prices().some(x => x[0] === S().rsP) ? S().rsP : 'same';
  return `<div class="sheet">${grab}${nav('Set your price', { act: 'rs-sel' })}
    <div class="scroll"><div class="pad" style="padding-bottom:16px"><div class="h24">Price per ticket</div>
      <p class="rs-sub">You paid ${money(baseOf())} per ticket. ${capOf() > 1 ? `You can ask up to ${Math.round((capOf() - 1) * 100)}% more.` : 'The organiser allows resell at the price you paid.'}</p>
      <div class="rs-opts" role="radiogroup" aria-label="Price per ticket">${prices().map(([k, , l, tag]) => `<button class="rs-opt${k === p ? ' on' : ''}" role="radio" aria-checked="${k === p}" data-a="rs-p" data-k="${k}"><span class="rs-dot" aria-hidden="true"></span><span class="rs-ol"><b>${l}</b>${tag ? `<small>${tag}</small>` : ''}</span><b class="rs-pr">${money(each(k))}</b></button>`).join('')}</div></div></div>
    <div class="actions">${profitRow(p, n)}<div class="rs-tot"><span>You get for ${tix(n)}</span><b>${money(each(p) * n)}</b></div><button class="btn pink" data-a="rs-review">Continue</button></div></div>`;
};

// 3. Review listing: what is listed, at what price, and the agreement
V.rrev = () => {
  const s = S(), n = picked().length, p = s.rsP || 'same';
  return `<div class="sheet">${grab}${nav('Review listing', { act: 'rs-price' })}
    <div class="scroll"><div class="pad" style="padding-bottom:16px"><div class="h24">List ${tix(n)} for resell</div>
      <div class="card" style="margin-inline:0">${X.evRowWhen()}<h4>Tickets (${n})</h4>${X.seatLines(picked().slice().sort(), [])}
        <div class="rs-rows"><div><span>Price per ticket</span><b>${money(each(p))}</b></div><div class="rs-get"><span>You get when ${n === 1 ? 'it sells' : 'they sell'}</span><b>${money(each(p) * n)}</b></div>${profitRow(p, n)}</div></div>
      <div class="warn"><div class="m">${ic.warn}<span>Once a buyer pays, the ${n === 1 ? 'ticket moves' : 'tickets move'} to them and your QR stops working. You can remove the listing any time before ${n === 1 ? 'it sells' : 'they sell'}.</span></div><button class="a" data-a="rs-agree" role="checkbox" aria-checked="${!!s.rsAgree}"><span class="box${s.rsAgree ? ' on' : ''}">${s.rsAgree ? ic.check : ''}</span>I understand and agree</button></div></div></div>
    <div class="foot"><button class="btn pink" data-a="rs-list" ${s.rsAgree ? '' : 'aria-disabled="true"'}>${s.rsBusy ? '<span class="dots"><i></i><i></i><i></i></span>' : 'List for resell'}</button></div></div>`;
};

// 4. Listed: the same confirmation page as Tickets sent
V.rdone = () => {
  const seats = S().rsDone || [], n = seats.length;
  return `<div class="sheet">${grab}${nav('', { close: 1, help: 1, act: 'details' })}
    <div class="scroll"><div class="ok">${ic.checkBig}</div><h1 class="title">${n === 1 ? 'Ticket listed for resell' : tix(n) + ' listed for resell'}</h1><p class="subt">We’ll tell you when ${n === 1 ? 'it sells' : 'they sell'}</p>
      <div class="card">${X.evRowWhen()}<h4>Tickets (${n})</h4>${X.seatLines(seats, [])}<div class="rs-rows"><div class="rs-get"><span>You get when ${n === 1 ? 'it sells' : 'they sell'}</span><b>${money(each(S().rsP || 'same') * n)}</b></div></div></div>
      <p class="note">${n === 1 ? 'It stays' : 'They stay'} in your booking with a Listed for resell tag. You can remove the listing any time before ${n === 1 ? 'it sells' : 'they sell'}.</p></div>
    <div class="foot"><button class="btn light" data-a="rs-share">Share listing</button><button class="btn" data-a="details">Back to booking</button></div></div>`;
};

// bottom sheets over the ticket: resale not open yet, and remove a listing
const bsheet = (title, text, yes, yesL, no, noL) => `<div class="dim"><div class="bs" role="dialog" aria-labelledby="rsT">${grab}<div class="ico">${ic.warnBig}</div><h3 id="rsT">${title}</h3><p>${text}</p>
  <div class="foot"><button class="btn ${yes === 'rs-notify' ? 'pink' : 'light'}" data-a="${yes}">${yesL}</button><button class="btn" data-a="${no}">${noL}</button></div></div></div>`;
// why the ticket can't be listed: only the real reason, with the action that fits it (Docs/resale-availability-spec.md)
const bsheetL = (title, text, btns, cls) => `<div class="dim"><div class="bs${cls ? ' ' + cls : ''}" role="dialog" aria-labelledby="rsT">${grab}<div class="ico">${ic.warnBig}</div><h3 id="rsT">${title}</h3><p>${text}</p>
  <div class="foot">${btns.map(([a, l, pink], i) => `<button class="btn${pink === 'on' ? ' al-btn al-on' : pink ? ' pink' : i ? '' : ' light'}${a === 'rs-notify' && pink !== 'on' ? ' al-btn' : ''}" data-a="${a}"${a === 'rs-notify' ? ` aria-pressed="${pink === 'on'}"` : ''}>${l}</button>`).join('')}</div></div></div>`;   // as the other sheets: main button first, the second one plain
const NOT_NOW = ['rs-back', 'Not now'], GOT = ['rs-back', 'Got it'];
// Notify me / Alert on: the same alert as DS3 (resellAlert in wbk.tu.v1). Tap Notify me: it turns into Alert on (pink border, dark pink fill,
// pink filled bell; css/event-buy.css), then the sheet closes. Reopened: Alert on alone (tap to turn it off); tap outside the sheet to close it
const alertOn = () => !!cfg().resellAlert;
// the buyer's own alert, "tell me if resale opens" (seat map, Resell lists while closed): saved apart from the seller's, so it is still on when they come back
const buyerOn = () => !!cfg().buyerAlert, setAlert = on => saveAlert('resellAlert', on), setBuyer = on => saveAlert('buyerAlert', on);
const saveAlert = (key, on) => { let c = {}; try { c = JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}; } catch (e) {} c[key] = on; localStorage.setItem('wbk.tu.v1', JSON.stringify(c)); try { const u = parent.__uCtx && parent.__uCtx().U; if (u) u[key] = on; } catch (e) {} };
const notifyBtns = no => alertOn() ? [['rs-notify', (window.BELL_ON || '') + 'Alert on', 'on']] : [['rs-notify', (window.BELL_OFF || '') + 'Notify me', 1], no];
// these sheets have no X: a tap on the dimmed area above closes the Resale isn't open yet sheet
document.addEventListener('click', e => { if (!e.target.classList || !e.target.classList.contains('dim')) return; if (['rclosed', 'ralert'].includes(S().screen)) go('preview'); else if (S().rlBell) ON.rl_bellx(); });
// Minimum effort: Resell lists are on the seat selection (js/seat-pick.js), so everything that opened the Resell lists page opens it instead, on the resell lists
const toPick = (id, home) => { Object.assign(S(), { rlId: id, rlEdp: true, rlAbout: false, rlFaq: false, rlBuy: null, rlTab: 'detail', rlTabFrom: home, eb: EBUY.fresh('resell') }); };
const alertLine = p => alertOn() ? p + '</p><p class="al-line">Your alert is on. We’ll tell you if resell opens.' : p;
// the open booking was bought on resale (an Elissa order made on the Resell lists, o.resale)
const boughtResale = () => { const k = ((X.allBookings().slice(-1)[0]) || {}).key || '', no = k.indexOf('eb:') === 0 ? k.slice(3) : '', o = no && EBUY.orders().find(d => d.no === no); return !!(o && o.resale); };
// On the ticket, while resale can still open: the reason on the left and Notify me / Alert on on the right, in place of Submit for resell.
// Never for this event: the same row says so for every ticket, in both solutions, with no button (nothing to wait for or to open). Otherwise a gift, bought on resale or under refund: the row says it can't be resold, and the i opens the sheet with the reasons.
// Minimum effort: the app doesn't know that a ticket can't be resold, so nothing is said here; tapping Submit for resell tells (V.rclosed)
const evOnly = () => !(DEMO && !/Elissa/.test(X.EVENT.name || '')) && (RX().min || (RX().why === 'ev' && !boughtResale()));   // nothing about the ticket itself stops it
const notYet = () => { const r = RX(); return r.t !== 'off' && !r.on && evOnly(); };
const never = () => RX().t === 'off' && !(DEMO && !/Elissa/.test(X.EVENT.name || ''));   // the event's own setting, so it goes before the ticket's reason
const blocked = () => !RX().min && (boughtResale() || (RX().why !== 'ev' && !(DEMO && !/Elissa/.test(X.EVENT.name || ''))));
X.resaleRow = t => {
  if (never()) return '<div class="rs-ntf"><span><b>Resell isn’t available</b><small>The organiser doesn’t allow it for this event.</small></span></div>';
  const min = RX().min;   // minimum effort: the app only knows this ticket can't be resold, not why
  if (blocked()) return `<div class="rs-ntf"><span><b>This ticket can’t be resold</b><small>${!min && !boughtResale() && RX().why === 'refund' ? 'Your refund is in progress.' : 'It’s still valid for entry.'}</small></span><button class="rs-i" data-a="resell" data-seat="${t.seat}" aria-label="Why this ticket can’t be resold">${ic.info}</button></div>`;
  if (!notYet()) return ''; const on = alertOn();
  return `<div class="rs-ntf"><span><b>Resell isn’t open yet</b><small>${min ? 'Get notified when it opens.' : RX().t === 'def' ? 'Opens when more tickets sell.' : 'The organiser hasn’t opened it.'}</small></span><button class="${on ? 'on' : ''}" data-a="rs-tknotify" aria-pressed="${on}">${on ? window.BELL_ON + 'Alert on' : window.BELL_OFF + 'Notify me'}</button></div>`; };
// Notify me tapped (seller: on the ticket; buyer: seat map and Resell lists): the alert is on, when we will tell them (never through which channel), what they can do then.
// "If" when the organiser decides: resale may never open
// ds3: on the buy pages that are DS3 (new seat selection, EBUY.newPick) the sheet is the DS3 one too (.dim.rs-ds3), like js/resale-setup.js alertSheet
// X or a tap outside closes it. Just turned on (S().bellNew): a white Okay. Opened again from Alert on: Turn off alert
const alertSheet = (when, next, close, off, ds3) => `<div class="dim${ds3 ? ' rs-ds3' : ''}"><div class="bs rs-alert" role="dialog" aria-labelledby="rsT">${grab}<button class="ib rs-x" data-a="${close}" aria-label="Close">${ic.close}</button><div class="ico"><span class="rs-bell">${window.BELL_ON}</span></div><h3 id="rsT">Your alert is on</h3>
  <p>We’ll tell you ${when}. ${next}</p>
  <div class="foot">${S().bellNew ? `<button class="btn light" data-a="${close}">Okay</button>` : `<button class="btn" data-a="${off}">${window.BELL_X}Turn off alert</button>`}</div></div></div>`;
// Notify me while the phone's notifications are off (../js/notify-ask.js): this sheet comes first, then run() turns the alert on. It lies over the open page, which doesn't change under it.
const askNotif = (when, run, ds3) => { if (NOTIF.on()) { run(); return; }
  const app = document.getElementById('app'), c = NOTIF.copy(when), old = app.querySelector('.rs-nfl'); if (old) old.remove();
  const el = NOTIF.layer(app, 'rs-nfl', `<div class="dim${ds3 ? ' rs-ds3' : ''}" data-nf="out"><div class="bs rs-alert rs-nfsh" data-nf="in" role="dialog" aria-labelledby="nfsT">${grab}<button class="ib rs-x" data-nf="x" aria-label="Close">${ic.close}</button><div class="ico"><span class="rs-bell">${window.BELL_X}</span></div><h3 id="nfsT">${c.t}</h3><p>${c.p}</p>
    <div class="foot"><button class="btn light" data-nf="go">${c.go}</button><button class="btn" data-nf="x">Not now</button></div></div></div>`, (k, close) => {
    if (k === 'in') return;
    if (k !== 'go') { close(); return; }
    NOTIF.go(app, () => { close(); run(); }, refused => { close(); if (!refused) askNotif(when, run, ds3); }); });
  window.XMotion.dimIn(el.firstElementChild); };
// the sidebar's Phone notifications: no longer allowed, so the alerts are off too
window.addEventListener('storage', e => { if (e.key !== NOTIF.KEY || NOTIF.on()) return; const s = S(); s.rlAlert = false; s.rlBell = null; if (s.eb) s.eb.alert = false; if (['preview', 'ralert', 'rlists'].includes(s.screen)) { if (s.screen === 'ralert') go('preview'); else bellScroll(draw); } });
const IF_ORG = 'if the organiser opens resell', ifOrg = () => RX().min ? 'if resell opens' : IF_ORG;
const sellWhen = () => RX().min || RX().t === 'def' ? 'when resell opens' : IF_ORG;
V.ralert = () => V.preview() + (notYet() ? alertSheet(sellWhen(), 'Then you can list your ticket for resell.', 'rs-back', 'rs-alertoff') : '');
V.rclosed = () => {
  const r = RX(), why = S().rsBought ? 'resale' : r.why;
  const one = (t, p, b, c) => V.preview() + bsheetL(t, p, b, c);
  if (r.t === 'off') return one('Resell isn’t available', 'The organiser doesn’t allow resell for this event. Your ticket is still valid.', [GOT]);
  // minimum effort: one sheet for every ticket that can't be resold (the same as DS3, js/resale-setup.js resellSheet)
  if (r.min && why !== 'ev') return V.preview() + `<div class="dim"><div class="bs rs-bought" role="dialog" aria-labelledby="rsT">${grab}<div class="ico">${ic.warnBig}</div><h3 id="rsT">This ticket can’t be resold</h3><p>This can happen when:</p>
    <ul class="rs-why">${['It was a gift from the organiser', 'You asked for a refund', 'This ticket type can’t be resold'].map(i => `<li>${i}</li>`).join('')}</ul><p class="rs-still">Your ticket is still valid for entry.</p>
    <div class="foot"><button class="btn light" data-a="rs-back">Back</button></div></div></div>`;
  if (why === 'gift') return one('This ticket can’t be resold', 'It was a gift from the organiser, and gifts can’t be resold. Your ticket is still valid.', [GOT]);
  if (why === 'resale') return one('This ticket can’t be resold', 'You bought it on resell, and the organiser doesn’t allow it to be resold again. Your ticket is still valid.', [GOT]);
  if (why === 'refund') return one('Your refund is in progress', 'You can’t resell this ticket while your refund request is open.', [['rs-refund', 'View refund', 1], GOT]);
  if (r.t === 'def') return one('Resell isn’t open yet', alertLine('Resell opens when more tickets for this event sell. Your ticket is still valid.'), notifyBtns(NOT_NOW), 'rs-ask');
  return one('Resell isn’t open yet', alertLine('The organiser hasn’t opened resell for this event. Your ticket is still valid.'), notifyBtns(NOT_NOW), 'rs-ask');
};
// Resell tab (Figma: Resell tickets, "Resell tab - Logged in - Active lists", node 9112:13032).
// Your lists: a sample earlier listing, then this booking's tickets you listed. Buy tickets: other fans' listings.
const RA = 'assets/resell/';
const listCard = (img, name, cat, n, total, st) => `<div class="rsl-card"><div class="rsl-ch"><img class="rsl-th" src="${img}" alt=""><span><b>${name}</b><small>${cat}</small></span></div>
  <div class="rsl-cf"><span>${n === 1 ? '1 ticket' : n + ' tickets'}<i>·</i>${total} SAR</span><em class="${st === 'On Sale' ? 'on' : st === 'Sold' ? 'sold' : ''}">${st === 'Sold' ? ic.check || '' : ''}${st}</em></div></div>`;
const buyCard = (id, img, type, when, name, place) => `<button class="rsl-buy" data-a="rlopen" data-id="${id}"><span class="rsl-media">${img ? `<img src="${img}" alt="">` : `<img class="ph" src="${RA}placeholder.png" alt="">`}</span>
  <span class="rsl-bc"><small>${type}<i>·</i>${when}</small><b>${name}</b><small>${place}</small></span></button>`;
// events with tickets on resale; the filter chips and the results / sort line show only when more than 10 are listed
// resell demo: the Elissa card shows only while resale is open and the reseller has tickets listed (only theirs show inside)
const BUY = [['elissa', 'assets/elissa.jpg', 'Music', 'Thu 17 Dec · 10:00 PM', 'Elissa & Wael Jassar Concert', 'Riyadh, Saudi Arabia'], ['tribute', 'assets/tribute.png', 'Music', 'Sun 20 Dec · 9:00 PM', 'Chris Brown & Usher Tribute Night', 'Riyadh, Saudi Arabia'], ['sixkings', 'assets/sixkings.jpg', 'Sport', 'Sun 27 Dec · 7:30 PM', 'Six Kings Slam RS2026/2027', 'Riyadh, Saudi Arabia']];
// resell demo: the reseller's listings come from the shared listings store, so they survive the page reloading between tabs.
// One card per listing (On Sale, or Sold once a buyer takes it); it opens the booking the tickets came from.
const demoCards = () => RLISTS.market().filter(x => x.seller === 'Jayant S.' && (x.on || x.sold)).map(x => {
  const ev = RLISTS.EV[x.ev] || RLISTS.EV.elissa, i = EBUY.orders().findIndex(o => o.no === x.book);
  return `<button class="rsl-cardb" data-a="${i < 0 ? 'toastm' : 'ebbk'}" data-i="${i}" data-m="Listing details open here">${listCard('assets/' + ev.poster, ev.name, ev.cat || 'Music', x.n, Math.round(x.price), x.sold ? 'Sold' : 'On Sale')}</button>`; });
V.resales = () => {
  const books = DEMO ? [] : X.allBookings().filter(b => b.tickets.some(t => t.listed)), dc = DEMO && !BUYER ? demoCards() : [], mine = books.length + dc.length;
  const card = b => { const on = b.tickets.filter(t => t.listed); return `<button class="rsl-cardb" data-a="rs-openbk" data-k="${b.key}">${listCard(b.poster, b.event.name, b.event.cat || 'Sport', on.length, Math.round(on.reduce((a, t) => a + +t.listed, 0)), 'On Sale')}</button>`; };
  const chip = (l, i) => `<button class="rsl-chip${i ? ' dd' : ''}" data-a="toastm" data-m="${l} filter opens here">${l}${i ? `<img src="${RA}chip-down.svg" width="14" height="14" alt="">` : ''}</button>`;
  return `<div class="scroll rsl"><div class="rsl-hero" aria-hidden="true"><i class="rsl-spin"></i><img class="rsl-hand l" src="${RA}hand-ticket.png" alt="" draggable="false"><img class="rsl-hand r" src="${RA}hand-money.png" alt="" draggable="false"></div>
    <div class="rsl-intro"><h1>Explore tickets listed for sale by other customers</h1><p><img src="${RA}shield.svg" width="16" height="16" alt="">100% secured and covered by webook.com</p></div>
    <div class="rsl-page"><section class="rsl-sec"><h2>Your listings</h2>
      ${!mine ? `<div class="rsl-empty"><p>You don't have any resell lists</p><button class="rsl-new" data-a="bookings"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>New list</button></div>`
      : `<div class="rsl-row">${DEMO ? dc.join('') : books.map(card).join('') + listCard(RA + 'list-thumb.png', 'Juventus vs AC Milan -EA SPORTS FC SUPERCUP', 'Sport', 3, 400, 'On Sale')}</div>
      <button class="rsl-all" data-a="toastm" data-m="All your listings open here">See All<img src="${RA}chev-right.svg" width="20" height="20" alt=""></button>`}</section>
      <hr class="rsl-hr">
      <section class="rsl-sec"><h2>Buy tickets<small>Securely book tickets listed by others</small></h2>
      ${BUY.length > 10 ? `<div class="rsl-chips">${chip('Anywhere', 1)}<i class="rsl-vr"></i>${chip('Category')}${chip('Dates')}${chip('Price')}</div>
      <p class="rsl-res">1,300+ results sorted by <button data-a="toastm" data-m="Sort options open here">Most popular<img src="${RA}sort-down.svg" width="20" height="20" alt=""></button></p>` : ''}
      <div class="rsl-list">${EBUY.newPick() && !BUY.some(b => SPICK.lots(b[0]).length) ? '<p class="rsl-nothing">No tickets listed right now.</p>' : ''}${BUY.filter(b => EBUY.newPick(b[0]) ? SPICK.lots(b[0]).length : !DEMO || b[0] !== 'elissa' || (evOpen() && RLISTS.rowsOf('elissa').length)).map(b => buyCard(...b)).join('')}</div></section></div></div>
    ${X.appfoot('Resell')}`;
};
Object.assign(ON, { resales: () => go('resales'), toastm: el => toast(el.dataset.m, '') });
// Resell lists for one event (the whole Buy tickets card opens it); built by ../js/resale-lists.js
V.rlists = () => { const s = S(), ev = RLISTS.EV[s.rlId] || RLISTS.EV.tribute;
  return RLISTS.html({ id: s.rlId, tab: s.rlTab || 'detail', more: s.rlMore, buy: s.rlBuy, terms: s.rlTerms, termsErr: s.rlTermsErr, method: s.rlPay, closed: DEMO && s.rlId === 'elissa' && s.rlBuy == null && !evOpen() ? RX().t : '', alert: EBUY.openFor(s.rlId) ? s.rlAlert : buyerOn(), edp: s.rlEdp && { about: s.rlAbout, faq: s.rlFaq }, eb: s.rlEdp && s.eb }, { a: 'data-a', scroll: 'scroll', A: 'assets/', R: '../assets/', back: 'rl_hdrback', logos: typeof PAYLOGOS !== 'undefined' ? PAYLOGOS : [], tint: RLISTS.color('assets/' + ev.poster),
    sar: n => `<span class="sar">${X.sar}${n}</span>`, pay: typeof PAYLOGOS !== 'undefined' ? PAYLOGOS.map(p => `<span class="pl">${p}</span>`).join('') : '' }) + (s.rlOffers && s.rlEdp && (!s.eb || s.eb.step === 2) ? offersSheet() : '')
    + (s.rlBell ? alertSheet(s.rlBell === 'listed' ? 'when tickets are listed' : ifOrg(), 'Then you can buy a resell ticket.', 'rl_bellx', 'rl_belloff', EBUY.newPick(s.rlId)) : ''); };   // rlBell: the buyer just turned an alert on
// Card offers on the event page: the bank and card offers sheet (same offers and terms as the DS3 sheet in js/events.js)
const OFFERS = [['ANB', 'offer-anb.png', '25% OFF, up to', 300], ['Mastercard', 'offer-mastercard.png', '15% OFF, up to', 75]];
const OTERMS = ['This offer is valid for a limited time only and may be subject to change without notice.', 'Offer requires a minimum purchase of $50.', 'Offer cannot be combined with any other discounts.', 'ANB reserves the rights to modify or cancel this offer at any time.'];
const bellScroll = f => { const y = (document.querySelector('.ebk, .rll') || {}).scrollTop || 0; f(); const sc = document.querySelector('.ebk, .rll'); if (sc) sc.scrollTop = y; };   // the page stays where it was under the alert sheet
const keepScroll = f => { const y = (document.querySelector('.rll') || {}).scrollTop || 0; f(); const sc = document.querySelector('.rll'); if (sc) sc.scrollTop = y; };
const offersSheet = () => `<div class="dim"><div class="xoff-out" data-a="rl_offersx" aria-hidden="true"></div><div class="bs xoff" role="dialog" aria-labelledby="xoffT">${grab}<div class="xoff-h"><div><h3 id="xoffT">Card offers available</h3><small>Save when you pay with an eligible card</small></div><button class="ib" data-a="rl_offersx" aria-label="Close">${ic.close}</button></div><div class="xoff-b">${OFFERS.map(c => `<section class="xoff-c"><div class="xoff-ch"><img src="../assets/${c[1]}" alt="" width="42" height="42"><div><span>${c[0]}</span><b>${c[2]} SAR ${c[3]}</b></div></div><h4>Terms and conditions</h4><ol>${OTERMS.map(t => `<li>${t}</li>`).join('')}</ol></section>`).join('')}</div></div></div>`;
Object.assign(ON, {
  rlopen: el => { if (EBUY.newPick(el.dataset.id)) { toPick(el.dataset.id, true); go('rlists'); return; } Object.assign(S(), { rlId: el.dataset.id, rlTab: 'detail', rlMore: false, rlBuy: null, rlEdp: false }); go('rlists'); },
  // Confirm & pay for one listing: Buy opens it at the top, Back returns to the list, Confirm needs the terms ticked
  rl_buy: el => { Object.assign(S(), { rlBuy: +el.dataset.i, rlTerms: false, rlTermsErr: false, rlPay: 'apple' }); draw(); const sc = document.querySelector('.rll'); if (sc) sc.scrollTop = 0; },
  rl_unbuy: () => { S().rlBuy = null; draw(); },
  rl_hdrback: () => { if (S().rlBuy != null) { S().rlBuy = null; draw(); } else go('resales'); },
  rl_method: el => { S().rlPay = el.dataset.k; draw(); },
  rl_terms: () => { S().rlTerms = !S().rlTerms; draw(); },
  rl_pay: () => { const s = S(); if (!s.rlTerms) { s.rlTermsErr = true; draw(); return; } const r = RLISTS.rowsOf(s.rlId)[s.rlBuy], x = RLISTS.paid(s.rlId, s.rlBuy, BUYER ? 'Sara A.' : 'A buyer'); s.rlBuy = null;
    const o = r && EBUY.addResale(s.rlId, { from: x ? x.seller : 'another fan', total: RLISTS.cost(r[5]).total,
      tk: x && x.tk ? x.tk : Array.from({ length: r[4] }, (_, j) => ({ type: r[3].replace(/^Section /, ''), code: r[0][0], section: r[2], row: 'K', seat: 14 + j, price: Math.round(r[5] / r[4] * 100) / 100 })) }, WHO);
    // Elissa resale tickets get the same "Confirming payment" and "Your tickets are ready" as a direct purchase
    if (o && s.rlId === 'elissa' && elConfirm(o) !== false) { draw(); return; }
    draw(); toast('Payment successful', `You bought ${tix(r ? r[4] : 1)}${x ? ' from ' + x.seller : ' on resell'}. They’re in Bookings.`); },
  rl_alert: () => { const s = S(), l = EBUY.openFor(s.rlId); if (!(l ? s.rlAlert : buyerOn()) && !NOTIF.on()) { askNotif(l ? 'when tickets are listed' : ifOrg(), ON.rl_alert, EBUY.newPick(s.rlId)); return; } bellScroll(() => { const s = S(); if (EBUY.openFor(s.rlId)) { s.bellNew = !s.rlAlert; s.rlAlert = true; s.rlBell = 'listed'; } else { s.bellNew = !buyerOn(); setBuyer(true); s.rlBell = 'org'; } draw(); }); },
  rl_belloff: () => bellScroll(() => { const s = S(), listed = s.rlBell === 'listed'; if (listed) s.rlAlert = false; else { setBuyer(false); if (s.eb) s.eb.alert = false; } s.rlBell = null; toast('Alert turned off', `We won’t tell you when ${listed ? 'tickets are listed' : 'resell opens'}`); }),
  rl_bellx: () => bellScroll(() => { S().rlBell = null; draw(); }),
  rl_tab: el => { S().rlTab = el.dataset.t; draw(); },
  // event page (RLISTS edp): Book tickets on Resell lists opens it, Resell available and Back return to the lists
  rl_edpopen: () => { Object.assign(S(), { rlEdp: true, rlAbout: false, rlFaq: false, rlBuy: null }); draw(); const sc = document.querySelector('.rll'); if (sc) sc.scrollTop = 0; },
  rl_edpback: () => { if (S().rlHome && parent !== window && parent.WBK_HOME) { parent.WBK_HOME(); return; } if (EBUY.newPick(S().rlId)) { go('resales'); return; } S().rlEdp = false; draw(); },   // opened from the home page (resell demo): back goes home
  // keep the event page where it was while the offers sheet opens and closes
  rl_edpoffers: () => keepScroll(() => { S().rlOffers = true; draw(); }),
  rl_offersx: () => keepScroll(() => { S().rlOffers = false; draw(); }),
  rl_edpresell: () => { if (EBUY.newPick(S().rlId)) { toPick(S().rlId); draw(); return; } S().rlEdp = false; draw(); const sc = document.querySelector('.rll'); if (sc) sc.scrollTop = 0; },
  rl_edpabout: () => { S().rlAbout = !S().rlAbout; draw(); },
  rl_edpfaq: () => { S().rlFaq = true; draw(); },
  rl_book: () => { S().eb = Object.assign(EBUY.fresh(), { alert: buyerOn() }); draw(); const sc = document.querySelector('.ebk'); if (sc) sc.scrollTop = 0; },
  rl_more: () => { S().rlMore = true; draw(); },
  rl_toast: el => toast(el.dataset.m, '')
});

V.rremove = () => V.preview() + bsheet('Remove listing?', 'Your ticket goes off sale and stays yours.', 'rs-removeyes', 'Yes, remove it', 'rs-back', 'No, keep it');

// the Resale switch can change while a page is open
window.addEventListener('storage', e => { if (e.key !== 'wbk.tu.v1' || S().screen !== 'rclosed') return; if (open() && !S().rsBought) go('preview'); else draw(); });   // the sheet follows the setup switches

Object.assign(ON, {
  // in the resell demo the organiser's setup is for Elissa only: other bookings (Chris Brown) can always be listed
  resell: el => { const seat = +el.dataset.seat; if (boughtResale()) return go('rclosed', { tk: seat, rsBought: true });   // bought on resale: can't be listed again
    if (open() || (DEMO && !/Elissa/.test(X.EVENT.name || ''))) go('rsel', { tk: seat, rsSel: [seat], rsP: 'same', rsAgree: false, rsBusy: false }); else go('rclosed', { tk: seat, rsBought: false }); },
  'rs-back': () => go('preview'),
  'rs-sel': () => go('rsel'),
  'rs-pick': el => { const seat = +el.dataset.seat, s = picked(), c = typeOf(seat);
    if (s.length && !s.includes(seat) && typeOf(s[0]) !== c) { S().rsSel = [seat]; draw(); toast('One ticket type per listing', 'We picked this ticket’s type instead'); return; }   // one ticket type per listing
    S().rsSel = s.includes(seat) ? s.filter(x => x !== seat) : s.concat(seat); draw(); },
  'rs-all': el => { const c = el.dataset.c, all = sellable().filter(t => !c || X.catOf(t) === c).map(t => t.seat); S().rsSel = all.every(x => picked().includes(x)) ? [] : all; draw(); },
  'rs-price': () => { if (picked().length) go('rprice'); },
  'rs-p': el => { S().rsP = el.dataset.k; draw(); },
  'rs-review': () => go('rrev', { rsAgree: false, rsBusy: false }),
  'rs-agree': () => { S().rsAgree = !S().rsAgree; draw(); },
  'rs-list': el => {
    const s = S(); if (s.rsBusy) return;
    if (!s.rsAgree) { X.toAgree(el); return; }
    s.rsBusy = true; draw();
    setTimeout(() => { const p = each(s.rsP || 'same').toFixed(2), mid = publish(picked(), +p); s.tickets.forEach(t => { if (picked().includes(t.seat)) { t.listed = p; t.mid = mid; } }); s.rsDone = picked().slice().sort(); s.rsBusy = false; go('rdone'); }, 1200);
  },
  'rs-share': () => toast('Link copied', 'Share it so friends can buy your tickets'),
  'rs-notify': () => { const on = !alertOn(); if (on && !NOTIF.on()) { askNotif(sellWhen(), ON['rs-notify']); return; } setAlert(on); draw();   // the button changes in place; turning it on, the sheet then closes
    if (on) setTimeout(() => { if (S().screen === 'rclosed' && alertOn()) { go('preview'); toast('We’ll let you know', 'You’ll get a notification when resell opens'); } }, 1100); },
  'rs-tknotify': el => { const was = alertOn(); if (!was && !NOTIF.on()) { askNotif(sellWhen(), () => ON['rs-tknotify'](el)); return; } setAlert(true); go('ralert', { tk: +el.closest('.etk').dataset.seat, bellNew: !was }); },   // Notify me turns it on; Alert on opens the sheet again
  'rs-alertoff': () => { setAlert(false); go('preview'); toast('Alert turned off', 'We won’t tell you when resell opens'); },
  'rs-refund': () => { go('preview'); toast('Refund details open here', ''); },
  'rs-remove': el => go('rremove', { tk: +el.dataset.seat }),
  'rs-removeyes': () => { const t = S().tickets.find(x => x.seat === S().tk); if (t) { if (t.mid) RLISTS.drop(t.mid); delete t.listed; delete t.mid; } go('preview'); toast('Listing removed', 'Your ticket is off sale and still yours'); }
});
// general sale steps (../js/event-buy.js), on top of the event page: every eb_ action goes through EBUY.act
['eb_p', 'eb_zoom', 'eb_sum', 'eb_remove', 'eb_out', 'eb_seat', 'eb_cancel', 'eb_select', 'eb_next', 'eb_back', 'eb_ehsan', 'eb_method', 'eb_credits', 'eb_agree', 'eb_pay', 'eb_close', 'eb_resell', 'eb_alert', 'eb_toast'].forEach(k => {
  ON[k] = el => {
    const s = S(); if (!s.eb) return;
    if (k === 'eb_alert') { if (!s.eb.alert && !NOTIF.on()) { askNotif(ifOrg(), ON.eb_alert, EBUY.newPick(s.rlId)); return; } bellScroll(() => { s.bellNew = !s.eb.alert; setBuyer(true); s.eb.alert = true; s.rlBell = 'org'; draw(); }); return; }   // the alert sheet instead of a short message
    const r = EBUY.act(k, el, s.eb);
    if (r && r.toast) { toast(r.toast, ''); draw(); return; }
    if (r === 'close') { s.eb = null; if (s.rlTabFrom) { s.rlTabFrom = false; go('resales'); return; } }   // opened from the Resell tab: back to it
    if (r === 'resell') { s.eb = null; s.rlEdp = false; }
    // paid: keep the order as a booking (newest first) and show the confirmation; View tickets opens that booking
    // paid: keep the order as a booking, then show the app's booking confirmation (DS3 Summary or Ticket card, as the sidebar
    // says) in a frame on top, as the ticket upgrade does (upgrade.js). See tickets / View tickets opens the booking, × the event page
    // (the demo's buyer keeps their own bookings: who)
    if (r === 'paid') { const done = s.eb.done; EBUY.addOrder(s.rlId || 'elissa', Object.assign({}, done, { who: WHO })); elConfirm(done, s.rlId || 'elissa'); s.rlTabFrom = false; s.eb = null; draw(); return; }
    draw(); if (r === 'top' || r === 'resell' || r === 'paid') { const sc = document.querySelector('.ebk, .rll'); if (sc) sc.scrollTop = 0; }
  };
});
function elConfirm(done, id = 'elissa') {
  if (document.querySelector('.revcard')) return false;
  const f = document.createElement('iframe'); f.className = 'revcard'; f.title = 'Booking confirmation'; f.src = '../index.html?embed=1';
  document.body.appendChild(f);
  let tries = 0;
  const leave = tickets => { f.remove(); const s = S(); if (tickets) { s.rlEdp = false; openOrder(0); } else draw(); };
  f.addEventListener('load', () => {
    const boot = () => {
      const w = f.contentWindow;
      if (!w || !w.EBUY || typeof w.draw !== 'function') { if (++tries < 40) setTimeout(boot, 100); return; }
      if (DEMO && w.__uCtx) w.__uCtx().U.confv = 'summary';   // the resell demo always shows the Summary confirmation (in memory only, the saved setting stays)
      w.eval('Object.assign(S, { rlId: ' + JSON.stringify(id) + ', sheet: null, screen: "etproc", e: Object.assign(eNew(), { zone: "el", pm: ' + JSON.stringify(done.method) + ', el: ' + JSON.stringify(done) + ' }) }); draw(); const b = document.querySelector("#screen .body"); if (b) b.scrollTop = 0;');
      f.classList.add('on');
      // "Confirming payment" first (the app's etproc screen), then the confirmation
      setTimeout(() => { try { w.eval('if (S.screen === "etproc") { S.screen = "etdone"; draw(); const b = document.querySelector("#screen .body"); if (b) b.scrollTop = 0; }'); } catch (e) {} }, 1600);
      w.document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-act]'); const k = b && b.dataset.act;
        if (k === 'etickets' || k === 'cfmopen') { ev.stopPropagation(); ev.preventDefault(); leave(true); }
        else if (k === 'close') { ev.stopPropagation(); ev.preventDefault(); leave(false); } }, true);
    };
    boot();
  });
  return true;
}
// Bookings: each Elissa order bought on the event page is its own booking card, above the links; it opens its tickets
{ let page = V.bookings;
// the demo's reseller and buyer start with no bookings: the page's own sample bookings are not theirs, only what they buy in the demo
{ const own = page; page = () => DEMO ? own().replace(/<button class="bk"[^>]*>[\s\S]*?<\/button>/g, '') : own(); }
// the demo's empty Bookings: as the DS3 phone (js/resale-setup.js ubook), a ticket in a tile, the title and line, and a way to find events
const demoNone = () => '<div class="empty bk-empty rs-bknone"><span class="rs-bkic" aria-hidden="true"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1V10a2 2 0 0 0 0 4v2.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V14a2 2 0 0 0 0-4z"/><path d="M9 7v2M9 11v2M9 15v2"/></svg></span><b>No bookings yet</b><p>Tickets you buy will show up here.</p><button class="bk-refresh" data-a="rs_explore">Explore events</button></div>';
ON.rs_explore = () => { if (parent !== window && parent.WBK_HOME) parent.WBK_HOME(); };   // back to the demo phone's home page
V.bookings = () => { const os = EBUY.orders().map((o, i) => Object.assign({ i }, o)).filter(o => (o.who || '') === WHO); if (!os.length) return DEMO ? page().replace('<div class="scroll"><div class="sec-l">Upcoming bookings</div>', '<div class="scroll bk-none">' + demoNone()) : page();
  // tickets the reseller sold leave the booking: the count goes down (listings keep the order they came from, RLISTS book)
  const soldOf = o => RLISTS.market().filter(x => x.sold && x.book === o.no).reduce((t, x) => t + x.n, 0);
  const cards = os.map(o => { const i = o.i; const ev = RLISTS.EV[o.ev] || RLISTS.EV.elissa, all = o.seats.length, n = all - soldOf(o);
    return `<button class="bk${o.seen ? '' : ' bk-isnew'}" data-a="ebbk" data-i="${i}"><img src="assets/${ev.poster}" alt=""><span><b>${ev.name}</b><small>${ev.when.split(' ')[0]}, ${ev.date || ev.when.split(' · ')[0]}</small><em>${n > 0 ? tix(n) + (n < all ? ` · ${all - n} sold` : '') : 'All tickets sold'}${o.resale ? ' · bought on resell' : ''} ${ic.chev}</em></span>${o.seen ? '' : '<span class="bk-new">New</span>'}</button>`; }).join('');
  const html = page(), at = html.indexOf('<button class="link" data-a="noop">View past bookings');
  return html.includes('class="sec-l">Upcoming bookings') ? html.slice(0, at) + cards + html.slice(at) : html.slice(0, at).replace(/<div class="empty">[\s\S]*$/, '') + '<div class="sec-l">Upcoming bookings</div>' + cards + html.slice(at); }; }
// An Elissa order opens in the booking template (existing.js useBooking): the same ticket page, ticket view, Send and Resell
// as the page's own booking. Its tickets are made once from the order and then keep their own state (listed, sent).
const orderBooking = o => { const ev = RLISTS.EV[o.ev] || RLISTS.EV.elissa, tm = (ev.when.split(' · ')[1] || '10:00 PM');
  return { event: { name: ev.name, when: `${ev.when.split(' ')[0]}, ${ev.date || ev.when}`, city: 'Riyadh, Saudi Arabia', cat: ev.cat || 'Music', own: 1, added: o.at, order: o.no, rl: o.ev,
      d: [ev.when.split(' ').slice(1, 3).join(' '), tm], long: ev.when.split(' · ')[0].replace(' ', ', ') + ' 2026', opens: (((ev.edp || {}).times || []).find(x => x[0] === 'gate') || [])[2] || '7:00 PM', starts: tm, venue: (ev.edp ? ev.edp.place : ev.venue).split(',')[0] },
    poster: 'assets/' + ev.poster,
    tickets: withListings(o, EBUY.tickets(o).map((t, j) => ({ seat: 101 + j, seatNo: t.seat, blk: t.section, row: t.row, ga: t.seat ? '' : t.type /* no seat: gate and admits instead */, cat: ev.list ? t.type : t.code, catName: t.type, price: t.price, st: 'ok' }))) }; };
// the booking is rebuilt when the page reloads (the demo's tabs do): its tickets take their listed or sold state back from the listings store
function withListings(o, tks) {
  RLISTS.market().filter(x => x.book === o.no).forEach(x => (x.tk || []).forEach(k => {
    const t = tks.find(t => (t.seatNo || t.seat) === k.seat && (t.row || '') === (k.row || '') && !t.mid && t.st === 'ok'); if (!t) return;
    t.mid = x.id; if (x.sold) Object.assign(t, { st: 'gone', sold: x.sold, soldTo: x.buyer, soldFor: x.each }); else if (x.on) t.listed = x.each; }));
  return tks;
}
const openOrder = i => { const o = EBUY.orders()[i]; if (!o) return go('bookings'); EBUY.seenOrder(o.no); X.useBooking('eb:' + o.no, () => orderBooking(o)); go('details'); };
// resell demo: the home page's event card opens this event page (?edp=elissa); Back returns to the home page
// the buyer's notification about new listings opens that event's Resell lists (?rl=elissa)
if (QS.get('rl')) window.addEventListener('load', () => setTimeout(() => { Object.assign(S(), { rlId: QS.get('rl'), rlEdp: false, rlTab: 'detail', rlBuy: null, eb: null }); if (EBUY.newPick(QS.get('rl'))) toPick(QS.get('rl'), true); go('rlists'); }, 0));
if (QS.get('edp')) window.addEventListener('load', () => setTimeout(() => { Object.assign(S(), { rlId: QS.get('edp'), rlEdp: true, rlHome: true, rlTab: 'detail', eb: null }); go('rlists'); const sc = document.querySelector('.rll'); if (sc) sc.scrollTop = 0; }, 0));
// ?bk=eb: the newest order; ?bk=<order no>: that order (the resell demo's resale-open notification opens the reseller's booking)
if (QS.get('bk')) window.addEventListener('load', () => setTimeout(() => { const k = QS.get('bk'), i = k === 'eb' ? 0 : EBUY.orders().findIndex(o => o.no === k); if (i >= 0) openOrder(i); }, 0));
Object.assign(ON, { 'rs-mylist': () => go('resales'),   // Send's empty state (existing.js select): the Resell page, Your listings
  ebbk: el => openOrder(+el.dataset.i || 0), 'rs-openbk': el => { X.useBooking(el.dataset.k); go('details'); } });
})();

// Resell page: pulling down at the top brings the two hands together and tilts them down, with a loader above them.
// Let go past the threshold and the page refreshes: the loader spins, then the content fades back in. Otherwise it springs back.
(() => {
  const MAX = 160, GO = 90, HOLD = 64;
  let y0 = null, p = 0, hero = null, moved = false, wt = 0;
  const set = (h, v) => { p = v; h.style.setProperty('--p', v.toFixed(1)); h.classList.toggle('ready', v >= GO); };
  const refresh = h => {
    h.classList.add('busy'); set(h, HOLD);
    setTimeout(() => {
      h.classList.remove('busy'); set(h, 0);
      const sc = h.closest('.rsl'); if (sc) { sc.classList.remove('reload'); void sc.offsetWidth; sc.classList.add('reload'); }
    }, 1300);
  };
  const release = h => { h.classList.remove('drag'); if (p >= GO) refresh(h); else set(h, 0); };
  const start = (t, y) => { const sc = t && t.closest && t.closest('.rsl'); if (!sc || sc.scrollTop > 0) return false; const h = sc.querySelector('.rsl-hero'); if (!h || h.classList.contains('busy')) return false; hero = h; y0 = y; moved = false; return true; };
  const move = y => { const d = y - y0; if (d <= 0) { if (p) set(hero, 0); return false; } moved = moved || d > 6; hero.classList.add('drag'); set(hero, Math.min(MAX, d * 0.55)); return true; };
  const end = () => { if (!hero) return; const h = hero; hero = null; y0 = null; release(h); };
  document.addEventListener('mousedown', e => { if (start(e.target, e.clientY) && e.target.closest('.rsl-hero')) e.preventDefault(); }, true);
  document.addEventListener('mousemove', e => { if (y0 !== null && e.buttons === 1) move(e.clientY); }, true);
  document.addEventListener('mouseup', end, true);
  document.addEventListener('click', e => { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('touchstart', e => start(e.target, e.touches[0].clientY), { capture: true, passive: true });
  document.addEventListener('touchmove', e => { if (y0 !== null && move(e.touches[0].clientY)) e.preventDefault(); }, { capture: true, passive: false });
  document.addEventListener('touchend', end, true); document.addEventListener('touchcancel', end, true);
  document.addEventListener('wheel', e => {   // trackpad: scrolling up past the top pulls too
    const sc = e.target.closest && e.target.closest('.rsl'); if (!sc || sc.scrollTop > 0) return;
    const h = sc.querySelector('.rsl-hero'); if (!h || h.classList.contains('busy') || (e.deltaY >= 0 && !p)) return;
    h.classList.add('drag'); set(h, Math.max(0, Math.min(MAX, p - e.deltaY * 0.4)));
    clearTimeout(wt); wt = setTimeout(() => release(h), 160);
  }, { passive: true });

})();

