// EXISTING design (Bookings + Send / Receive tickets), rebuilt from Figma "Send tickets v2 (via link) 4".
// Standalone: it shares no code or CSS with the revamped prototype. The sidebar switch talks to it with postMessage.
(function () {
'use strict';
// ?tp=1: the same screens for a booking whose tickets each come with a Tap & Play card.
// The Figma file has no Tap & Play screens, so this variant is our own, drawn in the existing style.
const TP = new URLSearchParams(location.search).get('tp') === '1';
// ?rs=1 (Resell sub flow): the same event as the DS3 resell flow, Chris Brown & Usher Tribute Night
const RS = new URLSearchParams(location.search).get('rs') === '1';
// ?up=1: Counter-Strike 2 is always 2 days from today, as in the DS3 booking (BOOKS.cs, off: 2 in js/upgrades.js), so the booking page and the upgrade steps show one date
const CSD = (() => { const d = new Date(); d.setDate(d.getDate() + 2); return { w: d.toLocaleDateString('en-US', { weekday: 'short' }), m: d.toLocaleDateString('en-US', { month: 'short' }), d: d.getDate(), y: d.getFullYear() }; })();
const EVENT = RS ? { name: 'Chris Brown & Usher Tribute Night', when: 'Sun, Dec 20, 2026 at 9:00 PM', city: 'Riyadh, Saudi Arabia', cat: 'Music' } : new URLSearchParams(location.search).get('up') === '1' ? { name: 'Counter-Strike 2 · EWC 26', when: `${CSD.w}, ${CSD.m} ${CSD.d}, ${CSD.y} at 4:00 PM`, city: 'Riyadh, Saudi Arabia', d: [`${CSD.d} ${CSD.m}`, '4:00 PM'], long: `${CSD.w}, ${CSD.d} ${CSD.m} ${CSD.y}`, opens: '2:30 PM', starts: '4:00 PM', venue: 'Esports World Cup Arena' } : TP ? { name: 'Boulevard World', when: 'Thu, Nov 26, 2026 at 6:00 PM', city: 'Riyadh, Saudi Arabia' } : { name: 'Night of the Samurai', when: 'Sat, Dec 27, 2025 at 12:00 PM', city: 'Riyadh, Saudi Arabia' };
let POSTER = RS ? '../assets/event-2-dec.png' : TP ? 'assets/blvd.png' : new URLSearchParams(location.search).get('up') === '1' ? 'assets/cs2.webp' : 'assets/poster.png';   // changes with the open booking (useBooking)
const PRICE = TP ? '49' : '210.75';
const CARDS = { 65: '5634', 66: '8924' };   // seat 67 is a ticket without a card (as in the DS3 booking: 3 tickets, 2 cards)
// ?up=1: ticket upgrade (upgrade.js). Same booking and tickets as the revamped upgrade, so the two flows line up.
const UP = new URLSearchParams(location.search).get('up') === '1';
const UPT = [['t5', 3, 1, 'V', 'VIP', 1650, 0], ['t3', 8, 4, 'P', 'Premium', 950, 1], ['t1', 14, 12, 'GA1', 'GA1', 500, 1], ['t2', 15, 12, 'GA1', 'GA1', 500, 1], ['t4', 31, 20, 'GA1', 'GA1', 500, 0]]
  .map(([id, seat, row, blk, cat, price, up]) => ({ id, seat, row, blk, cat, price, up: !!up, st: 'ok', gate: { GA1: 'B', Premium: 'C', VIP: 'A' }[cat] }));   // no seats at this event: each tier has its gate (ZGATE in js/upgrades.js)
// sidebar Tickets held > One tier: the same three GA1 tickets as the upgrade flow
const upTix = () => { let one = false; try { one = (JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}).tmix === 'one'; } catch (e) {} const g = UPT.filter(t => t.cat === 'GA1' && t.up); return (one ? g.concat(Object.assign({}, g[0], { id: 't3', seat: 16 })) : UPT).map(t => Object.assign({}, t)); };
const catOf = t => (t && t.cat) || 'GA3';
const catName = c => (S.tickets.find(t => catOf(t) === c) || {}).catName || c;   // a group's heading: the ticket type's full name when it has one
const hasCard = seat => TP && CARDS[seat];
// the sidebar setting "Send Tap & Play card": Optional (a switch per ticket) or Included (the card always goes)
const CARD_OPTIONAL = (() => { try { return (JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}).cardSend !== 'included'; } catch (e) { return true; } })();
// each card was just issued with its ticket: no cash, only its unused rides, which move with it
const RIDES = { 65: 11, 66: 6 };
// the rides package bought with each entry ticket; the Bookings page names it on the card row
const PACK = { 65: '10 + 1 free ride', 66: '5 + 1 free ride' };
const rides = n => n + (n === 1 ? ' ride' : ' rides');
const bal = seat => `<small class="bal">Rides: ${RIDES[seat]}</small>`;
// "1 ticket", or "1 ticket + 1 card"
const what = (n, c = TP ? n : 0) => n + (n === 1 ? ' ticket' : ' tickets') + (c ? ' and ' + c + (c === 1 ? ' card' : ' cards') : '');
// Sending the card is optional. ticket.noCard = it was sent without its card, which stays with the sender.
const CARD_ART = '../assets/card-front.png';
const art = (cls = '') => `<span class="tpart${cls}"><img src="${CARD_ART}" alt="BLVD World card" width="900" height="600" draggable="false"></span>`;
// how many of these seats travel with their card
const cardsOf = (seats, kept = []) => TP ? seats.filter(s => CARDS[s] && !kept.includes(s)).length : 0;
const cardWord = c => c === 1 ? 'Tap &amp; Play card' : 'Tap &amp; Play cards';
// "1 ticket with a Tap & Play card", "3 tickets, 2 of them with a Tap & Play card", "3 tickets"
const pack = (n, c) => what(n, 0) + (!c ? '' : c === n ? (n === 1 ? ' with a Tap &amp; Play card' : ' with Tap &amp; Play cards') : `, ${c} of them with ${c === 1 ? 'a Tap &amp; Play card' : 'Tap &amp; Play cards'}`);
const go9 = '<svg class="go" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';
// the label replaces the row's text for screen readers, so it repeats the row's state lines
const opens = (seat, o = {}) => ` data-a="mycard" data-seat="${seat}" role="button" tabindex="0" aria-label="${[o.eyebrow, `Tap and Play card ending ${CARDS[seat]}`, o.nopk ? '' : `includes ${PACK[seat].replace('+', 'plus')}`, o.sub, 'open My card'].filter(Boolean).join(', ')}"`;
// o: cls, attr (attributes of a row that is not a link), open (links to My card), eyebrow, sub, tag. No balance here: only the email shows it
const cardRow = (seat, o = {}) => hasCard(seat) ? `<div class="tpc${o.cls ? ' ' + o.cls : ''}"${o.open ? opens(seat, o) : o.attr || ''}>${art()}<span class="tptx">${o.eyebrow ? `<small>${o.eyebrow}</small>` : ''}<b>Tap &amp; Play card <span dir="ltr">(${CARDS[seat]})</span></b>${o.nopk ? '' : `<small class="pkl">Includes ${PACK[seat]}</small>`}${o.sub ? `<small class="st">${o.sub}</small>` : ''}</span>${o.tag ? `<em>${o.tag}</em>` : ''}${o.open ? go9 : ''}</div>` : '';
// picker: the on/off control under the card row of a selected ticket
const swState = on => on ? 'The card goes with this ticket' : 'The card stays with you';
const cardSwitch = (seat, on) => `<button type="button" class="tpsw" role="switch" aria-checked="${on}" data-a="cardsw" data-seat="${seat}" aria-labelledby="swl${seat}" aria-describedby="sws${seat}"><span class="tptx"><b id="swl${seat}">Send card with this ticket<span class="tpsr">, card ending ${CARDS[seat]}</span></b><small id="sws${seat}">${swState(on)}</small></span><span class="trk" aria-hidden="true"><i></i></span></button>`;
const PEOPLE = [['AN', 'Ahmed Nasr', '#0c1f63', 'ahmed@example.com'], ['BN', 'Sofia Martinez', '#7b49ff', 'sofia@example.com'], ['CN', 'Liam Chen', '#ff7f29', 'liam@example.com'], ['DN', 'Maya Patel', '#ff2c79', 'maya@example.com'], ['EN', 'Darius Johnson', '#0c1f63', 'darius@example.com']];
const fresh = () => ({ screen: 'bookings', tab: 'tickets', sel: [], via: '', email: '', name: '', agree: false, rAgree: false, sheet: '', toast: '', tk: 65, tx: 0, viewTx: 0,
  off: [], sentKept: [], walletCards: [], sentDone: [],   // Tap & Play: cards switched off in the picker, in the shown transfer, and kept after acceptance
  tickets: UP ? upTix() : [{ seat: 65, st: 'ok' }, { seat: 66, st: 'ok' }, { seat: 67, st: 'ok' }] });
let S = fresh();
const ON = {};          // extra actions, added by receiver.js
const HOOK = {};        // sent / cancelled notifications for the two-phone demo

const I = (d, s = 24, w = 1.8) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ic = {
  back: I('<path d="m14 6-6 6 6 6"/>', 20, 2), close: I('<path d="M6 6l12 12M18 6 6 18"/>', 20), chev: I('<path d="m9 5 7 7-7 7"/>', 14, 2.4),
  more: '<svg width="4" height="18" viewBox="0 0 4 18" fill="currentColor"><circle cx="2" cy="2" r="2"/><circle cx="2" cy="9" r="2"/><circle cx="2" cy="16" r="2"/></svg>',
  home: I('<path d="m3 11 9-8 9 8v10h-6v-6H9v6H3z"/>'), chat: I('<path d="M21 12a9 9 0 0 1-13 8l-5 1 1.5-4A9 9 0 1 1 21 12z"/>'),
  resell: I('<path d="M4 9h15l-4-4M20 15H5l4 4"/>'), me: I('<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="10" r="3"/><path d="M6 19c1.5-3 10.5-3 12 0"/>'),
  ticketFill: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M4 5h16a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5V7a2 2 0 0 1 2-2zM15 7.1a.9.9 0 0 1 .9.9v.8a.9.9 0 0 1-1.8 0v-.8a.9.9 0 0 1 .9-.9zM15 10.7a.9.9 0 0 1 .9.9v.8a.9.9 0 0 1-1.8 0v-.8a.9.9 0 0 1 .9-.9zM15 14.3a.9.9 0 0 1 .9.9v.8a.9.9 0 0 1-1.8 0v-.8a.9.9 0 0 1 .9-.9z"/></svg>',
  share: I('<path d="M13 5v4C6 9 4 14 3 19c2.5-3.5 5-5 10-5v4l8-6.5z"/>', 20), up: I('<path d="M12 15V4M8 8l4-4 4 4M5 12v8h14v-8"/>', 20),
  check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 16, 3), checkBig: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 24, 2.6),
  help: I('<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01"/>', 18),
  info: I('<circle cx="12" cy="12" r="9.5"/><path d="M12 11.5V17M12 7.500h.01"/>', 24, 2),
  link: I('<path d="M10 14a4 4 0 0 0 6 .5l2.5-2.5a4 4 0 0 0-5.7-5.7L11.5 7.6M14 10a4 4 0 0 0-6-.5L5.5 12a4 4 0 0 0 5.700 5.7l1.2-1.2"/>'),
  mail: I('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3.500 6.500 8.500 7 8.500-7"/>'), book: I('<path d="M5 3h14v18H5zM8 17c1-3 7-3 8 0"/><circle cx="12" cy="10" r="2.500"/>'),
  warn: I('<path d="M12 4 2.500 20h19zM12 10v4M12 17.500h.01"/>', 24), warnBig: I('<path d="M12 4 2.500 20h19zM12 10v4M12 17.500h.01"/>', 48, 1.3),
  copy: I('<rect x="9" y="9" width="11" height="11" rx="1"/><path d="M5 15H4V4h11v1"/>', 20), next: I('<path d="m9 5 7 7-7 7"/>', 20, 2),
  pend: '<svg width="22" height="20" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 3h19v5a3 3 0 0 0-2 .3M2 3v5a3 3 0 0 1 0 6v5h10"/><circle cx="18" cy="16" r="4.500" stroke="#fcc800"/><path d="M18 14v2.300h1.700" stroke="#fcc800"/></svg>',
  canc: '<svg width="22" height="20" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 3h19v5a3 3 0 0 0-2 .3M2 3v5a3 3 0 0 1 0 6v5h10"/><path d="m15 13 6 6m0-6-6 6" stroke="#ef4444"/></svg>'
};
const sar = '<svg class="sarg" width="9" height="10" viewBox="0 0 9 9" fill="currentColor"><path d="M3.800 0v4.4l.9-.2V1.300c.3-.3.6-.6 1-.8v3.500l2.3-.5-.3 1-2 .5v.9l2.3-.5-.3 1-3 .7V5.100l-.9.2v1.300l-.8 1L0 8.300l.3-1 2.5-.5V5.500L.5 6 .8 5l2-.5V.800z"/></svg>';

// the phone's status bar is the same in both designs (markup and look copied from the revamped prototype, sizes in existing.css)
const clock = () => {
  try { const t = window.parent !== window && window.parent.document.querySelector('#phone .status .t'); if (t && t.textContent) return t.textContent; } catch (e) { /* not same origin */ }
  return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/ ?[AP]M$/i, '');
};
// on a real phone the main page hides its fake status bar and leaves room for the real one (#screen top in css/styles.css):
// here the bar goes empty and takes that same height, so the page runs under the real clock when saved to the home screen
const syncSb = () => { let h = 0; try { const p = window.parent !== window && window.parent.document; if (p && p.body.classList.contains('mobile')) h = parseFloat(window.parent.getComputedStyle(p.querySelector('#screen')).top) + 62; } catch (e) { /* not same origin */ }
  document.documentElement.classList.toggle('real-sb', h > 0); document.documentElement.style.setProperty('--sb-h', h > 0 ? h + 'px' : ''); };
syncSb(); addEventListener('resize', syncSb);
setInterval(() => document.querySelectorAll('.sb .t').forEach(e => { const t = clock(); if (e.textContent !== t) e.textContent = t; }), 10000);
const sbar = () => `<div class="sb"><span class="t">${clock()}</span><i class="island"></i><span class="r"><svg width="19" height="12" viewBox="0 0 19.2 12.23" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M19.2 1.15C19.2.51 18.72 0 18.13 0h-1.06C16.48 0 16 .51 16 1.15v9.93c0 .63.48 1.15 1.07 1.15h1.06c.59 0 1.07-.52 1.07-1.15V1.15ZM11.77 2.45h1.06c.59 0 1.07.52 1.07 1.17v7.43c0 .65-.48 1.18-1.07 1.18h-1.06c-.59 0-1.07-.53-1.07-1.18V3.62c0-.65.48-1.17 1.07-1.17ZM7.43 5.09H6.37c-.59 0-1.07.54-1.07 1.19v4.76c0 .65.48 1.19 1.07 1.19h1.06c.59 0 1.07-.54 1.07-1.19V6.28c0-.65-.48-1.19-1.07-1.19ZM2.13 7.54H1.07C.48 7.54 0 8.06 0 8.71v2.34c0 .65.48 1.18 1.07 1.18h1.06c.59 0 1.07-.53 1.07-1.18V8.71c0-.65-.48-1.17-1.07-1.17Z"/></svg><svg width="17" height="12" viewBox="0 0 17.14 12.33" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M8.57 2.47c2.49 0 4.88.92 6.68 2.57.14.13.36.13.49 0l1.3-1.27c.06-.06.1-.15.1-.24 0-.1-.04-.18-.11-.25C12.3-1.09 4.84-1.09.11 3.28.04 3.35 0 3.43 0 3.53c0 .09.04.18.1.24l1.3 1.27c.14.13.35.13.49 0 1.8-1.65 4.19-2.57 6.68-2.57ZM8.57 6.69c1.36 0 2.66.51 3.67 1.43.14.13.35.13.48 0l1.29-1.32c.07-.07.11-.17.11-.26 0-.1-.04-.19-.1-.26-3.07-2.89-7.81-2.89-10.88 0-.07.07-.11.16-.11.26 0 .09.04.19.11.26l1.29 1.32c.13.13.34.13.48 0 1-.92 2.31-1.43 3.67-1.43ZM11.09 9.48c0 .11-.03.21-.1.28l-2.18 2.46a.33.33 0 0 1-.48 0L6.15 9.76a.4.4 0 0 1-.1-.28c0-.11.04-.21.11-.28 1.39-1.31 3.43-1.31 4.82 0 .07.07.11.17.11.28Z"/></svg><span class="bat"><i></i></span></span></div>`;
const nav = (title, o = {}) => `<div class="nav${o.help ? ' wide' : ''}"><button class="ib" data-a="${o.act || 'back'}" aria-label="${o.close ? 'Close' : 'Back'}">${o.close ? ic.close : ic.back}</button><b>${title}</b>${o.help ? `<button class="help" data-a="noop">${ic.help}Help</button>` : o.more ? `<button class="ib" data-a="noop" aria-label="More">${ic.more}</button>` : '<span></span>'}</div>`;
// ---- Bookings: details, the ticket view, Send and Resell are one template for any booking.
// useBooking(key, make) puts a booking in it (its event, poster and tickets); each booking keeps its own tickets.
// 'main' is this page's own booking (Tribute Night, BLVD World …). make() returns { event, poster, tickets } the first time.
const BOOKS = {}, MAIN_EVENT = Object.assign({}, EVENT), MAIN_POSTER = POSTER; let BOOK = 'main';
function useBooking(key, make) {
  if (key === BOOK) return;
  BOOKS[BOOK] = Object.assign(BOOKS[BOOK] || {}, { event: Object.assign({}, EVENT), poster: POSTER, tickets: S.tickets, sentDone: S.sentDone });
  const b = BOOKS[key] || (BOOKS[key] = key === 'main' ? { event: MAIN_EVENT, poster: MAIN_POSTER, tickets: S.tickets } : make());
  Object.keys(EVENT).forEach(k => delete EVENT[k]); Object.assign(EVENT, b.event); POSTER = b.poster;
  S.tickets = b.tickets; S.sentDone = b.sentDone || []; BOOK = key;
}
// every booking, the open one included: [{ key, event, poster, tickets }]
const allBookings = () => Object.keys(BOOKS).filter(k => k !== BOOK).map(k => Object.assign({ key: k }, BOOKS[k])).concat({ key: BOOK, event: EVENT, poster: POSTER, tickets: S.tickets });
const resetBooks = () => { Object.keys(BOOKS).forEach(k => delete BOOKS[k]); Object.keys(EVENT).forEach(k => delete EVENT[k]); Object.assign(EVENT, MAIN_EVENT); POSTER = MAIN_POSTER; BOOK = 'main'; };

const left = () => S.tickets.filter(t => t.st === 'ok' && !t.listed);   // listed for resell (resell.js): can't be sent
const listedN = () => S.tickets.filter(t => t.st === 'ok' && t.listed).length;   // nothing left to send but these: Send explains why (select)

function ticket(t, o = {}) {
  const off = t.st !== 'ok' && !o.plain, sel = o.pick && (o.picked !== undefined ? o.picked : S.sel.includes(t.seat));
  const veil = !off ? '' : t.st === 'accepted'
    ? `<span class="veil">${ic.checkBig}<b>Ticket sent</b><small>${t.to ? 'Accepted by ' + t.to[1] : 'Accepted via link'}</small></span>`
    : t.sold
    ? `<span class="veil sold">${ic.checkBig}<b>Sold on resell</b><small class="amt">You get ${sar}${(+t.soldFor).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</small></span>`   // resell.js sales(). The seller never sees who bought it
    : t.st === 'sent'
    ? `<span class="veil">${ic.pend}<b>Ticket sent via ${t.via === 'email' ? 'email' : 'link'}</b><small>Pending for the recipient acceptance</small><u>View transaction</u></span>`
    : `<span class="veil">${ic.canc}<b>Ticket cancelled</b><small>Refund request has been submitted</small><u>View refund request</u></span>`;
  const act = o.act ? o.act : o.pick ? 'pick' : o.plain ? 'noop' : t.st === 'sent' ? 'txn' : t.st === 'ok' ? 'open' : 'noop';
  const date = EVENT.d ? EVENT.d : RS ? ['20 Dec', '9:00 PM'] : TP ? ['26 Nov', '6:00 PM'] : o.date || (off ? ['15 OCT', '5:30 PM'] : ['27 Dec', '12:00 PM']);
  const html = `<button class="tk${sel ? ' sel' : ''}${off ? ' off' : ''}" data-a="${act}" data-seat="${t.seat}">
    <span class="main"><span class="no" style="display:block"><span>-</span>No. ***229398<span>-</span></span>${t.listed && !o.plain ? '<span class="lst">Listed for resell</span>' : ''}
      <span class="two"><span><label>Category</label><span class="tag" data-cat="${catOf(t)}">${TP ? 'ENTRY' : catOf(t)}</span></span><span style="text-align:end"><label>Price</label><span class="price">${sar}${o.price || (t.price ? t.price.toFixed(2) : PRICE)}</span></span></span>
      <span class="three">${t.gate ? `<span><label>Gate</label><b>${t.gate}</b></span><span><label>Admits</label><b>1</b></span>` : t.ga ? '<span><label>Gate</label><b>1</b></span><span><label>Admits</label><b>1</b></span>' : t.blk ? `<span><label>Block</label><b>${t.blk}</b></span><span><label>Row</label><b>${t.row}</b></span><span><label>Seat</label><b>${t.seatNo || t.seat}</b></span>` : TP ? '<span><label>Gate</label><b>A</b></span><span><label>Admits</label><b>1</b></span><span><label>Zone</label><b>All</b></span>' : `<span><label>Gate</label><b>1</b></span><span><label>Section</label><b>B</b></span><span><label>Seat</label><b>${t.seat}</b></span>`}</span></span>
    <span class="side">${o.pick ? `<span class="pick">${sel ? ic.check : ''}</span>` : ''}<label>Date &amp; time</label><b>${date[0]}</b><b class="time">${date[1]}</b></span>
    <i class="n l"></i><i class="n r"></i><i class="n t"></i><i class="n b"></i>${veil}</button>`;
  if (!hasCard(t.seat) || (t.noCard && !o.pick)) return html;
  const kept = o.pick && sel && S.off.includes(t.seat), open = !o.pick && !o.plain && !off;
  const row = cardRow(t.seat, { cls: (sel ? 'sel' : '') + (off ? ' off' : '') + (kept ? ' kept' : ''), attr: ` data-a="${act}" data-seat="${t.seat}"`, open, nopk: o.pick || o.plain,
    eyebrow: off && !open ? 'Sent with this ticket' : '', tag: o.plain ? 'Included' : o.pick && (!sel || !CARD_OPTIONAL) ? 'Included' : '' });
  return `<div class="tkw${o.pick && sel && CARD_OPTIONAL ? ' swon' : ''}">${html}${row}${o.pick && sel && CARD_OPTIONAL ? cardSwitch(t.seat, !kept) : ''}</div>`;
}
// cards the sender holds that are no longer linked to a ticket (their ticket was sent without them)
const keptCards = () => TP ? S.walletCards.concat(S.tickets.filter(t => t.noCard).map(t => t.seat)) : [];
const keptBlock = () => { const k = keptCards(); return k.length ? `<div class="tpkept"><div class="grp-h">${k.length === 1 ? 'Card' : 'Cards'} kept with you</div>${k.map(s => cardRow(s, { cls: 'solo', open: 1 })).join('')}</div>` : ''; };
const evRow = () => `<div class="ev"><img src="${POSTER}" alt=""><div><b>${EVENT.name}</b><small>${EVENT.city}</small></div></div>`;
// the event row with its date and time, for the pages that confirm a transfer
const evRowWhen = () => evRow().replace('<small>', '<small class="evwhen">' + EVENT.when + '</small><small>');
// the DS3 ticket shape that marks an entry ticket
const ET_BADGE = '<span class="sxc-badge"><svg viewBox="0 0 32 24"><path d="M4 0H28A4 4 0 0 1 32 4V8A4 4 0 0 0 32 16V20A4 4 0 0 1 28 24H4A4 4 0 0 1 0 20V16A4 4 0 0 0 0 8V4A4 4 0 0 1 4 0Z"/></svg><b>ET</b></span>';
const tpLine = (s, kept) => `<div class="tpset"><div class="seatline tpl"><span class="g" aria-hidden="true">${ET_BADGE}</span><div>Entry ticket - Gate A<small>Admits 1</small></div></div>${hasCard(s) && !kept ? `<div class="seatline tpl cardl"><span class="sxc-box">${art()}</span><div>Tap &amp; Play card <span dir="ltr">(${CARDS[s]})</span></div><em class="inc">Included</em></div>` : ''}</div>`;
// "You're sending" on the send-by-email page: the same component as DS3 (event, ticket count, each ticket with its card tucked under it)
const sendCardSum = () => {
  const seats = S.sel.slice().sort(), withCard = seats.filter(s => hasCard(s) && !S.off.includes(s)).length;
  const row = s => { return `<div class="sxc-row"><span class="sxc-tile" aria-hidden="true">${ET_BADGE}</span><div class="sxc-tx"><b>Entry ticket <span dir="ltr">***229398</span></b><small>Entry gate A · Admits 1</small></div></div>`
      + (hasCard(s) && !S.off.includes(s) ? `<div class="sxc-row sxc-card"><span class="sxc-box">${art()}</span><div class="sxc-tx"><b>Tap &amp; Play card <span dir="ltr">(${CARDS[s]})</span></b></div></div>` : ''); };
  return `<div class="tpsum"><div class="sxc"><div class="sxc-ev"><img src="${POSTER}" alt="" width="52" height="52"><div><b>${EVENT.name}</b><small>${EVENT.city}</small></div></div>
    <div class="sxc-h"><h3>${seats.length} ${seats.length === 1 ? 'ticket' : 'tickets'}${withCard ? ` and ${withCard} ${withCard === 1 ? 'card' : 'cards'}` : ''}</h3><button data-a="select" aria-label="Change tickets and cards">Change</button></div>
    ${seats.map(row).join('')}</div></div>`;
};
const seatLine = t => `<div class="seatline"><span class="g" data-cat="${catOf(t)}">${catOf(t) === 'Premium' ? 'PR' : catOf(t)}</span><div>${t.gate ? `Gate ${t.gate} · Admits 1<small>${t.catName || catOf(t)}</small>` : t.ga ? `Gate 1 · Admits 1<small>${t.ga}</small>` : t.blk ? `Block ${t.blk} · Row ${t.row} · Seat ${t.seatNo || t.seat}<small>${t.catName || catOf(t)}</small>` : `Section: B - Seat: ${t.seat}<small>Grandstand G3</small>`}</div></div>`;
const seatLines = (seats = S.sentSeats, kept = S.sentKept) => seats.map(s => TP ? tpLine(s, kept.includes(s)) : seatLine(S.tickets.find(t => t.seat === s) || { seat: s })).join('');
// what happens to the cards of a transfer, in one or two short sentences
const cardNote = (seats, kept, who = 'the receiver') => {
  const c = cardsOf(seats, kept), k = cardsOf(seats) - c;
  return (c ? ` ${c === 1 ? 'The Tap &amp; Play card moves' : c + ' Tap &amp; Play cards move'} to ${who} with ${c === 1 ? 'its' : 'their'} balance when accepted.` : '')
    + (k ? ` ${k === 1 ? (c ? '1 card stays' : 'Your Tap &amp; Play card stays') : (c ? k + ' cards stay' : 'Your Tap &amp; Play cards stay')} with you.` : '');
};
const person = () => PEOPLE.find(p => p[3] === S.email) || [(S.name || 'AK').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(), S.name || 'Ahmed Khalid', '#7b49ff', S.email || 'akhaled@example.com'];
const linkBlock = () => { const c = TP ? cardsOf(S.sentSeats || [], S.sentKept) : 0; return `<div class="card lk"><p class="exp">This link will expire in 24 hours</p><div class="airdrop"><b>Share via AirDrop</b><small>Tap share and hold your devices near each other</small><i></i></div>
  <div class="url"><span>https://webook.com/7Js&amp;hs</span><button data-a="copy" aria-label="Copy link">${ic.copy}</button></div>
  <div class="warn"><div class="m">${ic.warn}<span>Anyone who opens this link can claim your tickets${c ? ' and ' + cardWord(c) : ''}. Only share it with someone you trust.</span></div></div>
  <button class="btn pink" data-a="share">${ic.up}Share link</button></div>`; };
// sliding without the tick brings the agreement into view and flashes it
function toAgree(from) {
  const box = (from.closest('.sheet') || document).querySelector('.warn'); if (!box) return;
  const sc = box.closest('.scroll'), r = box.getBoundingClientRect(), k = sc.getBoundingClientRect();
  sc.scrollTo({ top: sc.scrollTop + (r.top + r.height / 2) - (k.top + k.height / 2), behavior: 'smooth' });
  box.classList.remove('nudge'); void box.offsetWidth; box.classList.add('nudge');
  box.querySelector('.a').focus({ preventScroll: true });
}
// "Send to": both fields are required. The messages show after the first try to send, then follow the typing
const EMAIL = /\S+@\S+\.\S+/;
const fieldError = id => id === 'em' ? (!S.email.trim() ? 'Email is required' : EMAIL.test(S.email) ? '' : 'Enter a valid email') : (S.name.trim() ? '' : 'Full name is required');
const shown = id => S.tried ? fieldError(id) : '';
const canSend = () => !fieldError('em') && !fieldError('nm') && S.agree;
const errLine = id => `<p class="ferr" id="${id}-err" role="alert">${shown(id)}</p>`;
function markFields() {
  ['em', 'nm'].forEach(id => {
    const inp = document.getElementById(id); if (!inp) return;
    const msg = shown(id);
    inp.closest('.field').classList.toggle('bad', !!msg);
    inp.setAttribute('aria-invalid', !!msg);
    const p = document.getElementById(id + '-err'); if (p.textContent !== msg) p.textContent = msg;
  });
}
// brings the first missing field into view and shakes every missing one
function toFields() {
  S.tried = true; markFields();
  const bad = [...document.querySelectorAll('.field.bad')]; if (!bad.length) return;
  const sc = bad[0].closest('.scroll'), r = bad[0].getBoundingClientRect(), k = sc.getBoundingClientRect();
  if (r.top - 32 < k.top || r.bottom + 32 > k.bottom) sc.scrollTo({ top: sc.scrollTop + r.top - k.top - 48, behavior: 'smooth' });
  bad.forEach(f => { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); });
  bad[0].querySelector('input').focus({ preventScroll: true });
}
function trySend(el) {
  if (el.classList.contains('go')) return;
  if (fieldError('em') || fieldError('nm')) return toFields();
  if (!S.agree) return toAgree(el);
  el.classList.add('go'); setTimeout(() => send('email'), 450);
}

// Ticket screen: when there is more than one ticket they sit side by side and are swiped (Figma "Ticket details": 342 wide, 8 apart)
// under each ticket, on the page itself (as in the live app): when it was added, the event it is from, the price paid
const ADDED = TP || UP ? '05-11-2026' : RS ? '02-12-2026' : '02-12-2025';   // sample date for the page's own bookings; an order made in the prototype has its real date (EVENT.added)
const dmy = ms => { const d = new Date(ms), z = n => String(n).padStart(2, '0'); return `${z(d.getDate())}-${z(d.getMonth() + 1)}-${d.getFullYear()}`; };
const paid = v => { const n = +v; return n.toLocaleString('en', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
const tkInfo = t => `<dl class="tkinfo"><div><dt>Date Added</dt><dd>${EVENT.added ? dmy(EVENT.added) : ADDED}</dd></div><div><dt>From</dt><dd>${EVENT.name}</dd></div><div><dt>Price</dt><dd class="pr">${sar}${paid(t.price || PRICE)}</dd></div></dl>`;
const eticket = (t, send) => {
  const pend = t.st === 'sent';
  const mine = !hasCard(t.seat) ? '' : !t.noCard ? cardRow(t.seat, { cls: 'light', open: !pend, eyebrow: pend ? 'Sent with this ticket' : '' })
    : '';
  return `<div class="etkw" data-seat="${t.seat}"><div class="etk" data-seat="${t.seat}"><div class="hd"><img src="assets/logo.png" alt="webook"><img class="rs" src="assets/riyadh-season.svg" alt="Riyadh Season"></div><img class="ban" src="${TP || RS || UP || EVENT.own ? POSTER : 'assets/banner.png'}" alt="" draggable="false"><div class="cat" data-cat="${t.cat || ''}">${TP ? 'Entry ticket' : t.catName || t.cat || 'General Admission 3 - GA3'}</div><h4>${EVENT.name}</h4>
    ${pend ? `<div class="mid">${ic.pend}<b>Ticket sent via ${t.via === 'email' ? 'email' : 'link'}</b><p>Pending for the recipient acceptance</p><button class="pk" data-a="txn">View or cancel transaction</button>${t.via === 'email' ? `<button class="sh" data-a="r-resend">${I('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3.5 6.5 8.5 7 8.5-7"/>', 20)}Resend email</button>` : `<button class="sh" data-a="share">${ic.up}Share link again</button>`}<u>Need help?</u></div>` : `<div class="qrwrap"><svg class="qr-run" viewBox="0 0 256 256" aria-hidden="true"><rect x="2" y="2" width="252" height="252"/></svg>${qrCode('3784132' + (29333 + t.seat), { cls: 'qr' })}</div><div class="num">No. 3784132${29333 + t.seat}</div>`}
    ${TP ? '<div class="seats two"><div><small>GATE</small><b>A</b></div><div><small>ADMITS</small><b>1</b></div></div>' : t.gate ? `<div class="seats two"><div><small>GATE</small><b>${t.gate}</b></div><div><small>ADMITS</small><b>1</b></div></div>` : t.ga ? '<div class="seats two"><div><small>GATE</small><b>1</b></div><div><small>ADMITS</small><b>1</b></div></div>' : t.blk ? `<div class="seats"><div><small>BLOCK</small><b>${t.blk}</b></div><div><small>ROW</small><b>${t.row}</b></div><div><small>SEAT</small><b>${t.seatNo || t.seat}</b></div></div>` : `<div class="seats"><div><small>GATE</small><b>1</b></div><div><small>BLOCK</small><b>B</b></div><div><small>SEAT</small><b>${t.seat}</b></div></div>`}
    ${mine}<div class="meta"><div><small>Date</small><b>${EVENT.long ? EVENT.long : TP ? 'Thu, 26 Nov 2026' : RS ? 'Sun, 20 Dec 2026' : 'Sat, 27 Dec 2025'}</b></div><div><small>GATE OPENS</small><b>${EVENT.opens ? EVENT.opens : TP ? '4:00 PM' : RS ? '7:30 PM' : '6:30 AM'}</b></div><div><small>EVENT STARTS</small><b>${EVENT.starts ? EVENT.starts : TP ? '6:00 PM' : RS ? '9:00 PM' : '12:00 PM'}</b></div><div><small>VENUE</small><b class="pk">${EVENT.venue ? EVENT.venue : TP ? EVENT.name : RS ? 'The Warehouse' : 'Boulevard City'}</b></div></div>
    ${pend ? '' : t.listed ? `<div class="acts"><div class="rs-ntf"><span><b>Listed for resell</b><small>${sar}${t.listed} each</small></span><button data-a="rs-remove" data-seat="${t.seat}">Remove listing</button></div></div>`   // resell.js: on sale, so it can't be sent or listed again; the same row as Notify me (resaleRow)
      : `<div class="acts"><button class="btn pink send" data-a="${send}">Send tickets ${ic.share}</button>${X_resale(t) || `<button class="btn resell" data-a="resell" data-seat="${t.seat}">Submit for resell ${I('<path d="m17 3 4 4-4 4M21 7H5v3M7 21l-4-4 4-4M3 17h16v-3"/>', 24, 2)}</button>`}</div>`}</div>${tkInfo(t)}</div>`;
};
function carousel(list, current, o) {
  const at = Math.max(0, list.findIndex(t => t.seat === current));
  return `${nav(`${EVENT.name}<small id="carn" aria-live="polite">${at + 1}/${list.length}</small>`, { close: 1, help: 1, act: o.close === 'details' ? 'details' : o.close })}
    <div class="scroll fit"><div class="car${list.length > 1 ? '' : ' one'}" id="car" data-start="${at}" tabindex="0" role="group" aria-label="Tickets, swipe sideways">${list.map(t => eticket(t, o.send)).join('')}</div></div>`;
}
// after each draw: show the current ticket, keep the counter in step, and let a mouse drag it like a finger
function wireCarousel() {
  const car = document.getElementById('car'); if (!car) return;
  const cards = [...car.children], step = () => cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : car.clientWidth;
  const index = () => Math.max(0, Math.min(cards.length - 1, Math.round(car.scrollLeft / step())));
  car.scrollLeft = +car.dataset.start * step();
  car.addEventListener('scroll', () => { const i = index(), n = document.getElementById('carn'); if (n) n.textContent = (i + 1) + '/' + cards.length; S.tk = +cards[i].dataset.seat; }, { passive: true });
  const to = i => car.scrollTo({ left: Math.max(0, Math.min(cards.length - 1, i)) * step(), behavior: 'smooth' });
  car.addEventListener('keydown', e => { if (e.key === 'ArrowRight') to(index() + 1); if (e.key === 'ArrowLeft') to(index() - 1); });
  let drag = null;
  car.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, left: car.scrollLeft, from: index(), moved: 0 }; });
  window.onpointermove = e => { if (!drag) return; drag.moved = e.clientX - drag.x; if (Math.abs(drag.moved) > 5) { car.classList.add('dragging'); car.scrollLeft = drag.left - drag.moved; } };
  window.onpointerup = () => {
    if (!drag) return; const { from, moved } = drag; drag = null;
    if (Math.abs(moved) <= 5) return;
    car.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); }, { capture: true, once: true });
    to(Math.abs(moved) > 50 ? from + (moved < 0 ? 1 : -1) : from);
    setTimeout(() => car.classList.remove('dragging'), 400);
  };
}
// Bookings with nothing upcoming, as in the live app: the ticket, the line, Refresh; the links sit under a divider at the bottom
const noBookings = () => `<div class="empty bk-empty"><svg class="bk-tic" width="56" height="56" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 7.500a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1V10a2 2 0 0 0 0 4v2.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V14a2 2 0 0 0 0-4z"/><circle class="bk-hole" cx="9" cy="9.300" r="1"/><circle class="bk-hole" cx="9" cy="12" r="1"/><circle class="bk-hole" cx="9" cy="14.700" r="1"/></svg><b>You don’t have any<br>upcoming bookings.</b><button class="bk-refresh" data-a="bk-refresh">Refresh</button></div>`;
const noTickets = text => `<div class="empty">${I('<path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z"/>', 32)}<b>${text}</b></div>`;
const X_resale = t => (window.EXISTING && window.EXISTING.resaleRow ? window.EXISTING.resaleRow(t) : '');   // resell.js: Notify me while resell isn't open yet, or why this ticket can't be resold
const X_up = () => (window.EXISTING && window.EXISTING.upgradeBar ? window.EXISTING.upgradeBar() : '');
const sendSum = () => {
  const n = S.sel.length, c = cardsOf(S.sel, S.off), k = cardsOf(S.sel) - c;
  return `Send ${what(n, c)}${k ? `<small class="tpstay">${k === 1 ? '1 card stays' : k + ' cards stay'} with you</small>` : ''}`;
};
const sendHead = () => `<h3 aria-live="polite" aria-atomic="true">${sendSum()}</h3>`;
// app bottom bar: Bookings and Resell are screens here; Discover and Me open in the sidebar shell (see the click listener below)
// the bottom tab bar: the shared template (../js/tabbar.js), styled for this design in existing.css
const appfoot = on => TABBAR(on, { attr: 'data-a', acts: { Discover: 'noop', Chat: 'noop', Resell: 'resales', Bookings: 'bookings', ai: 'noop' } });
const V = {
  bookings() {
    useBooking('main');   // the list always describes the page's own booking first
    const here = S.tickets.filter(t => t.st !== 'gone' && t.st !== 'cancelled'), n = here.length;
    // Tap & Play: cards kept after their ticket was accepted still belong to this booking
    const c = TP ? cardsOf(here.map(t => t.seat)) + S.walletCards.length : 0;
    const holds = n ? what(n, c) : c + (c === 1 ? ' card' : ' cards');
    return `<div class="top"><img class="pattern" src="assets/profile-pattern.png" alt=""><div class="brand"><img src="assets/logo-wbk.svg" alt="webook"><button class="kebab" data-a="noop" aria-label="More">${ic.more}</button></div><h1>Bookings</h1></div>
    <div class="tabs"><button class="on">Events</button><button data-a="noop">Seasons</button><button data-a="noop">Flights</button><button data-a="noop">Hotels</button></div>
    <div class="scroll${n || c ? '' : ' bk-none'}">${n || c ? `<div class="sec-l">Upcoming bookings</div><button class="bk" data-a="bkmain"><img src="${POSTER}" alt=""><span>${window.EXISTING && window.EXISTING.upgradeLine ? window.EXISTING.upgradeLine() : ''}<b>${EVENT.name}</b><small>${EVENT.when}</small><em>${holds} ${ic.chev}</em></span></button>` : noBookings()}
    <button class="link" data-a="noop">View past bookings</button><button class="link" data-a="noop">Can’t find your tickets?</button></div>
    ${appfoot('Bookings')}`;
  },
  details() {
    if (!S.tickets.length) return `${nav(EVENT.name, { more: 1, act: 'bookings' })}<div class="scroll">${noTickets('Your tickets now belong<br>to the person you sent them to')}${keptBlock()}${S.sentDone.length ? `<div class="grp"><div class="tpsent"><div class="grp-h">Sent tickets</div>${S.sentDone.map(t => ticket(t)).join('')}</div></div>` : ''}<button class="link" style="margin-inline:auto" data-a="bookings">Back to bookings</button></div>`;
    const parking = S.tab === 'parking', n = S.tickets.filter(t => t.st === 'ok').length;   // listed tickets still count; only Send leaves them out
    // Tap & Play: sent tickets sit in their own group (newest transfer first), below the tickets still here and the cards kept back
    const sent = TP && !parking ? S.tickets.filter(t => t.st === 'sent').concat(S.sentDone).sort((a, b) => b.tx - a.tx) : [];
    const mine = S.tickets.filter(t => !sent.includes(t)), cats = [...new Set(mine.map(catOf))];
    const list = parking
      ? [0, 1].map(() => `<div class="tk parking"><span class="main"><label>Price</label><span class="price">${sar}210.75</span></span><span class="side"></span><i class="n l"></i><i class="n r"></i><i class="n t"></i><i class="n b"></i></div>`).join('')
      : cats.map((c, i) => (i ? `<div class="grp-h" style="margin-top:8px">${catName(c)}</div>` : '') + mine.filter(t => catOf(t) === c).map(t => ticket(t)).join('')).join('') + (TP || UP || EVENT.own || S.tickets.some(t => t.st === 'cancelled') ? '' : ticket({ seat: 88, st: 'cancelled' }));
    return `${nav(EVENT.name, { more: 1, act: 'bookings' })}
    <div class="tabs pad"><button class="${parking ? '' : 'on'}" data-a="tab" data-k="tickets">Tickets (${n})</button>${TP || UP || EVENT.own ? '' : `<button class="${parking ? 'on' : ''}" data-a="tab" data-k="parking">Parking Permits (2)</button>`}</div>
    <div class="scroll"><div class="grp" style="padding-bottom:110px">${X_up()}${parking || cats.length ? `<div class="grp-h">${TP ? 'Entry ticket' : parking ? 'GA3' : catName(cats[0])}</div>` : ''}${list}${keptBlock()}${sent.length ? `<div class="tpsent"><div class="grp-h">Sent tickets</div>${sent.map(t => ticket(t)).join('')}</div>` : ''}</div></div>
    ${parking ? `<button class="fab" data-a="noop">Send permits ${ic.share}</button>` : left().length || listedN() ? `<button class="fab" data-a="select">Send tickets ${ic.share}</button>` : ''}`;
  },
  preview() {
    const list = S.tickets.filter(t => t.st !== 'cancelled' && t.st !== 'gone');
    return carousel(list, S.tk, { close: 'details', send: 'select' });
  },
  select() {
    const n = S.sel.length, ln = listedN();
    // every ticket left is listed for resale: say so, and lead to the listings (as the DS3 Send's empty state, js/resale-setup.js sendListed)
    if (!left().length && ln) return `<div class="sheet"><div class="grab"></div>${nav('Select tickets', { close: 1, act: 'details' })}
    <div class="scroll"><div class="empty bk-empty rs-bknone"><span class="rs-bkic" aria-hidden="true">${ic.share}</span><b>No tickets to send</b><p>${ln === 1 ? 'Your ticket is listed for resell. Remove the listing to send it.' : `Your ${ln} tickets are listed for resell. Remove a listing to send a ticket.`}</p><button class="bk-refresh" data-a="rs-mylist">Manage listings</button></div></div></div>`;
    return `<div class="sheet"><div class="grab"></div>${nav('Select tickets', { close: 1, act: 'details' })}
    <div class="scroll">${TP ? '<div class="tpnote">' + art() + '<p>Some tickets come with a Tap &amp; Play card. ' + (CARD_OPTIONAL ? 'Switch a card off to send its ticket only.' : 'Each card goes with its ticket.') + '</p></div>' : '<div class="parkwarn"><p>Tickets do not guarantee parking access. Consider sending a parking permit.</p><span><img src="assets/parking.png" alt=""></span></div>'}
    <div class="grp">${[...new Set(left().map(catOf))].map((c, i) => { const g = left().filter(t => catOf(t) === c);   // one group per ticket type, as on the tickets page; Select all is for its own group
      return `<div class="grp-h"${i ? ' style="margin-top:8px"' : ''}>${TP ? 'Entry ticket' : catName(c)}<button data-a="all" data-cat="${c}">${g.every(t => S.sel.includes(t.seat)) ? 'Deselect all' : 'Select all'}</button></div>${g.map(t => ticket(t, { pick: 1 })).join('')}`; }).join('')}</div></div>
    <div class="actions">${n ? `${sendHead()}<div class="row"><button class="act" data-a="vialink"><span class="p">${ic.link}</span>Via Link<em>New</em></button><button class="act" data-a="viaemail"><span class="p">${ic.mail}</span>Via Email</button></div>` : '<p class="hint">Select tickets to proceed</p>'}</div></div>`;
  },
  sendto() {
    const n = S.sel.length, c = cardsOf(S.sel, S.off);
    return `<div class="sheet"><div class="grab"></div>${nav('Send to..', { act: 'select' })}
    <div class="scroll"><div class="pad" style="padding-bottom:16px"><div class="h24">Send ${what(n, c)} to</div>
      <div class="rowh">Recently used<button data-a="clear">Clear</button></div><div class="recents">${PEOPLE.map((p, i) => `<button data-a="person" data-i="${i}"><span class="av" style="background:${p[2]}">${p[0]}</span><span>${p[1].replace(' ', '<br>')}</span></button>`).join('')}</div>
      <label class="fl" for="em">Email</label><div class="field${shown('em') ? ' bad' : ''}"><div class="inp"><input id="em" type="email" autocomplete="off" required aria-describedby="em-err" aria-invalid="${!!shown('em')}" value="${S.email}"><button data-a="paste">Paste</button></div><button class="book" data-a="noop" aria-label="Contacts">${ic.book}</button></div>${errLine('em')}
      <label class="fl" for="nm">Full Name</label><div class="field${shown('nm') ? ' bad' : ''}"><div class="inp"><input id="nm" autocomplete="off" required aria-describedby="nm-err" aria-invalid="${!!shown('nm')}" value="${S.name}"></div></div>${errLine('nm')}
      ${TP ? sendCardSum() : ''}
      <div class="warn"><div class="m">${ic.warn}<span>Selling tickets outside webook will result in account suspension and ticket cancellation without refund.${TP ? cardNote(S.sel, S.off) : ''}</span></div><button class="a" data-a="agree" role="checkbox" aria-checked="${S.agree}"><span class="box${S.agree ? ' on' : ''}">${S.agree ? ic.check : ''}</span>I understand and agree</button></div></div></div>
    <div class="slidebar"><p>By sliding your agree on <u>terms and conditions</u></p><button class="slide${canSend() ? ' ready' : ''}" data-a="slide" id="slide"><i>${ic.next}</i>Slide to <b>Confirm &amp;</b> Send</button></div></div>`;
  },
  // "Via Link" asks first: what is going, who can claim it, and the same agreement as the email route
  linkask() {
    const n = S.sel.length, c = TP ? cardsOf(S.sel, S.off) : 0;
    return `<div class="sheet"><div class="grab"></div>${nav('Send via link', { act: 'select' })}
    <div class="scroll"><div class="pad" style="padding-bottom:16px"><div class="h24">Send ${what(n, c)} by link</div>
      ${TP ? sendCardSum() : `<div class="card" style="margin-inline:0">${evRowWhen()}<h4>Tickets (${n})</h4>${seatLines(S.sel.slice().sort(), [])}</div>`}
      <div class="warn"><div class="m">${ic.warn}<span>Anyone who opens this link can claim your ${n === 1 ? 'ticket' : 'tickets'}${c ? ' and ' + cardWord(c) + (c === 1 ? ', with its balance' : ', with their balance') : ''}. Once accepted, you can’t take ${n > 1 || c ? 'them' : 'it'} back.${TP && cardsOf(S.sel) > c ? (cardsOf(S.sel) - c === 1 ? ' 1 card stays with you.' : ' ' + (cardsOf(S.sel) - c) + ' cards stay with you.') : ''}<br><br>Selling tickets outside webook will result in account suspension and ticket cancellation without refund.</span></div><button class="a" data-a="agree" role="checkbox" aria-checked="${S.agree}"><span class="box${S.agree ? ' on' : ''}">${S.agree ? ic.check : ''}</span>I understand and agree</button></div></div></div>
    <div class="foot"><button class="btn pink" data-a="createlink" ${S.agree ? '' : 'aria-disabled="true"'}>Create link</button></div></div>`;
  },
  sent() {
    const p = person(), first = p[1].split(' ')[0];
    return `<div class="sheet"><div class="grab"></div>${nav('', { close: 1, help: 1, act: 'details' })}
    <div class="scroll"><div class="ok">${ic.checkBig}</div><h1 class="title">Tickets sent</h1><p class="subt">${p[1]} needs to accept</p>
      <div class="card">${evRowWhen()}<h4>Tickets (${S.sentSeats.length})</h4>${seatLines()}</div>
      <div class="card"><h4>Sent to</h4><div class="who"><span class="av s" style="background:${p[2]}">${p[0]}</span><div><b>${p[1]}</b><small>${p[3]}</small></div></div></div>
      <p class="note">You’ll still see these tickets in your account as pending, and you can cancel anytime before they are approved.${TP ? cardNote(S.sentSeats, S.sentKept, first) : ''}</p></div>
    <div class="foot"><button class="btn light" data-a="share">Inform ${first}</button><button class="btn" data-a="details">Back to booking</button></div></div>`;
  },
  link() {
    const pending = S.pendingView;
    return `<div class="sheet"><div class="grab"></div>${pending ? nav('Pending transaction', { help: 1, act: 'details' }) : nav('', { close: 1, help: 1, act: 'details' })}
    <div class="scroll"><div class="ok">${ic.checkBig}</div><h1 class="title">Your link is ready</h1><p class="subt">Once you share it, recipient needs to accept</p>${linkBlock()}
      <div class="card" style="margin-bottom:16px">${evRowWhen()}<h4>Tickets (${S.sentSeats.length})</h4>${seatLines()}</div></div>
    <div class="foot">${pending ? '<button class="btn danger" data-a="cancelask">Cancel sending &amp; revoke link</button>' : '<button class="btn" data-a="details">Back to booking</button>'}</div></div>`;
  },
  // pending transaction of tickets sent by email: no link to share, so it shows who has to accept
  xfer() {
    const t = S.tickets.find(x => x.st === 'sent' && x.tx === S.viewTx);
    if (!t) return V.details();
    const p = t.to, first = p[1].split(' ')[0];
    return `<div class="sheet"><div class="grab"></div>${nav('Pending transaction', { help: 1, act: 'details' })}
    <div class="scroll"><h1 class="title">Your tickets aren’t accepted yet</h1><p class="subt">${first} needs to accept</p>
      <div class="card">${evRowWhen()}<h4>Tickets (${S.sentSeats.length})</h4>${seatLines()}</div>
      <div class="card"><h4>Sent to</h4><div class="who"><span class="av s" style="background:${p[2]}">${p[0]}</span><div><b>${p[1]}</b><small>${p[3]}</small></div></div></div>
      <p class="note">You’ll still see these tickets in your account as pending, and you can cancel anytime before they are approved.${TP ? cardNote(S.sentSeats, S.sentKept, first) : ''}</p></div>
    <div class="foot"><button class="btn danger" data-a="cancelask">Cancel sending</button></div></div>`;
  },
  receive() {
    return `<div class="sheet"><div class="grab"></div><div class="scroll"><div class="pad rcv"><button class="ib" style="margin:8px 0 0 -10px" data-a="bookings" aria-label="Close">${ic.close}</button><h1>New tickets for you</h1>
      <div class="warn"><div class="m">${ic.warn}<span>Selling tickets outside webook will result in account suspension and ticket cancellation without refund.</span></div><button class="a" data-a="ragree" role="checkbox" aria-checked="${S.rAgree}"><span class="box${S.rAgree ? ' on' : ''}">${S.rAgree ? ic.check : ''}</span>I understand and agree</button></div>
      <h4>Event</h4>${evRow()}<h4>Tickets (1)</h4>${ticket({ seat: 65, st: 'ok' }, { plain: 1, date: ['15 OCT', '5:30 PM'] })}
      <h4>From</h4><div class="who"><span class="av s" style="background:#7b49ff">AK</span><div><b>Ahmed Khalid</b><small>akhaled@example.com</small></div></div>
      <div class="foot"><button class="btn pink" data-a="accept" ${S.rAgree ? '' : 'disabled'}>Accept tickets</button></div></div></div></div>`;
  }
};

const cancelText = () => {
  const link = S.screen !== 'xfer';
  if (!TP) return link ? 'The link will no longer be available, no one can accept the tickets' : 'The tickets can no longer be accepted';
  const n = S.sentSeats.length, c = cardsOf(S.sentSeats, S.sentKept);
  const things = (n === 1 ? 'the ticket' : 'the tickets') + (c ? ' or ' + cardWord(c) : '');
  return (link ? `The link will no longer be available, no one can accept ${things}.` : `No one can accept ${things}.`) + (!c ? '' : c < n ? (c === 1 ? ' The card comes back linked to its ticket.' : ' The cards come back linked to their tickets.') : n === 1 ? ' Your ticket comes back with its card linked.' : ' Your tickets come back with their cards linked.');
};
const confirmSheet = () => `<div class="dim"><div class="bs"><div class="grab"></div><div class="ico">${ic.warnBig}</div><h3>${S.screen === 'xfer' ? 'Cancel sending?' : 'Cancel sending &amp; revoke link?'}</h3><p>${cancelText()}</p>
  <div class="foot"><button class="btn light" data-a="cancelyes">${S.sheet === 'busy' ? '<span class="dots"><i></i><i></i><i></i></span>' : 'Yes, cancel it'}</button><button class="btn" data-a="cancelno" ${S.sheet === 'busy' ? 'disabled' : ''}>No, keep it</button></div></div></div>`;

let toastTimer;
function toast(t, s) { S.toast = [t, s, Date.now()]; clearTimeout(toastTimer); toastTimer = setTimeout(() => { S.toast = ''; const t = document.querySelector('.toast[role="status"]'); if (t) t.remove(); }, 2800); draw(); }   // only the message goes: a redraw would drop what is being typed
let lastScreen = '', lastSheet = false;
const tops = {};   // scroll position of each page, so closing a sheet lands where it was opened from
const OVER_TICKET = ['rclosed', 'rremove', 'ralert'];   // resell.js sheets drawn over the ticket: they keep the ticket's scroll position
const mainScroll = app => [...app.querySelectorAll('.scroll')].find(n => !n.closest('.under, .leaving'));
function draw() {
  const app = document.getElementById('app'), sc = mainScroll(app), key = (OVER_TICKET.includes(S.screen) ? 'preview' : S.screen) + S.tab;
  if (sc) tops[lastScreen] = sc.scrollTop;
  const top = lastScreen === key || lastSheet ? tops[key] || 0 : 0;
  const body = V[S.screen]();
  window.XMotion.render(app, {
    screen: S.screen, cls: S.screen === 'preview' ? 'pv' : '', head: sbar(), body,
    tail: (S.sheet ? confirmSheet() : '') + (S.toast ? `<div class="toast" role="status"><span class="c">${ic.check}</span><div><b>${S.toast[0]}</b><small>${S.toast[1]}</small></div><button type="button" class="x" data-a="toastx" aria-label="Dismiss">${ic.close}</button><i class="bar" aria-hidden="true"><em style="animation-delay:${S.toast[2] - Date.now()}ms"></em></i></div>` : '') + '<div class="home"></div>',
    fallback: () => (S.screen === 'receive' || S.screen === 'rlogin' ? V.rbookings() : V.details())
  });
  const n = mainScroll(app); if (n) n.scrollTop = top;
  lastSheet = body.startsWith('<div class="sheet">');
  wireCarousel();
  lastScreen = key;
}
const go = (screen, extra) => { Object.assign(S, extra, { screen, sheet: '' }); draw(); };
function send(via) {
  S.sentSeats = S.sel.slice().sort();
  S.sentKept = TP ? S.sentSeats.filter(s => CARDS[s] && S.off.includes(s)) : [];
  const tx = ++S.tx, to = via === 'email' ? person() : null;
  S.tickets.forEach(t => { if (S.sel.includes(t.seat)) Object.assign(t, { st: 'sent', via, tx, to }, TP ? { noCard: S.sentKept.includes(t.seat) } : null); });
  S.viewTx = tx;
  S.sel = []; S.off = []; S.pendingView = false; go(via === 'email' ? 'sent' : 'link', { via });
  if (HOOK.sent) HOOK.sent(via, S.sentSeats);
}
const seatList = k => (new URLSearchParams(location.search).get(k) || '').split(',').map(Number).filter(s => [65, 66, 67].includes(s));
const PRESET = { seats: seatList('seats'), nocard: seatList('nocard') };
// show one pending transfer (all tickets sent together)
function viewTransfer(t) {
  const list = S.tickets.filter(x => x.st === 'sent' && x.tx === t.tx);
  S.viewTx = t.tx; S.sentSeats = list.map(x => x.seat); S.sentKept = list.filter(x => x.noCard).map(x => x.seat);
}
// every screen can be opened directly from the sidebar, so each one gets the state it needs
function jump(name) {
  resetBooks(); S = fresh();
  const pre = () => { S.sel = TP && PRESET.seats.length ? PRESET.seats.slice() : [65]; S.off = TP ? PRESET.nocard.filter(s => S.sel.includes(s)) : []; };
  if (name === 'select') pre();
  if (name === 'sendto') pre();
  if (name === 'sent' || name === 'link') { pre(); if (name === 'sent') { S.email = 'akhaled@example.com'; S.name = 'Ahmed Khalid'; } send(name === 'sent' ? 'email' : 'link'); return; }
  if (name === 'pending' || name === 'sentdetails') { pre(); send('link'); S.pendingView = true; go(name === 'pending' ? 'link' : 'details'); return; }
  go(name);
}

// The Tap & Play card row opens the REVAMPED cashless card (the real prototype, framed over this phone).
// The back arrow on that card page returns to the existing screen underneath.
function openRevampedCard(last4) {
  if (!last4 || document.querySelector('.revcard')) return;
  const f = document.createElement('iframe'); f.className = 'revcard'; f.title = 'Cashless card, revamped design'; f.src = '../index.html?embed=1';
  document.body.appendChild(f);
  f.addEventListener('load', () => {
    let tries = 0;
    const boot = () => {
      const w = f.contentWindow;
      if (!w || w.eval('typeof S === "undefined" || typeof draw !== "function"')) { if (++tries < 40) setTimeout(boot, 100); return; }
      const owner = window.EXISTING.cardOwner && window.EXISTING.cardOwner();
      // the card opens as Packages + Cash (rides + cash), with what its row in this design shows
      const holds = {}; Object.keys(CARDS).forEach(k => { holds[CARDS[k]] = RIDES[k]; });
      w.eval(`(() => {
        const holds = ${JSON.stringify(holds)};
        ZC[0].mode = 'pkg';
        const owner = ${JSON.stringify(owner || null)};
        // the full number and the QR follow from the last four digits, so a card looks the same on both phones
        const card = (id, last4, name) => { const n = holds[last4] || 0; return { id: +last4, last4, front: '4539 1180 ' + String(+last4 * 7 % 10000).padStart(4, '0'), received: owner && owner.received ? { by: owner.received } : undefined, name, zone: 0, cash: 0, rides: n ? [mkRide(n, n, 'today')] : [], wallet: false, active: true, log: [] }; };
        if (owner) { S.cards = owner.cards.map(n => card(0, n, owner.name)); S.inactive = []; }
        else if (!S.cards.some(c => c.last4 === '${last4}')) S.cards.unshift(card(0, '${last4}', 'JAYANT SHARMA'));
        S.hasCards = true; S.tab = 'active'; S.zc = -1; S.cur = S.cards.findIndex(c => c.last4 === '${last4}'); S.stack = []; S.sheet = null; S.screen = 'home'; draw();
      })()`);
      w.document.addEventListener('click', e => { if (e.target.closest('[data-act="back"]') && w.eval('S.screen === "home" && !S.sheet')) { e.preventDefault(); e.stopPropagation(); f.remove(); } }, true);
      f.classList.add('on');
    };
    boot();
  });
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, seat = +el.dataset.seat;
  if (a === 'toastx') { clearTimeout(toastTimer); S.toast = ''; draw(); return; }
  if (ON[a]) ON[a](el);
  else if (a === 'mycard') openRevampedCard(CARDS[seat]);
  else if (a === 'bookings') go('bookings');
  else if (a === 'details') go('details');
  else if (a === 'bk-refresh') { draw(); toast('Bookings are up to date', ''); }
  else if (a === 'bkmain') { useBooking('main'); go('details'); }
  else if (a === 'tab') { S.tab = el.dataset.k; draw(); }
  else if (a === 'open') go('preview', { tk: seat });
  else if (a === 'select') { if (S.screen === 'linkask' || (TP && S.screen === 'sendto')) go('select'); else go('select', { sel: S.screen === 'preview' ? [S.tk] : [], off: [] }); }   // back from "Send to" keeps the choices
  else if (a === 'pick') { S.sel = S.sel.includes(seat) ? S.sel.filter(x => x !== seat) : S.sel.concat(seat); S.off = S.off.filter(x => S.sel.includes(x)); draw(); }
  else if (a === 'all') { const g = left().filter(t => !el.dataset.cat || catOf(t) === el.dataset.cat).map(t => t.seat), rest = S.sel.filter(x => !g.includes(x)); S.sel = g.every(x => S.sel.includes(x)) ? rest : rest.concat(g); S.off = S.off.filter(x => S.sel.includes(x)); draw(); }
  else if (a === 'cardsw') toggleCard(el, seat);
  else if (a === 'vialink') go('linkask', { agree: false });
  else if (a === 'createlink') { if (S.agree) send('link'); else toAgree(el); }
  else if (a === 'viaemail') go('sendto', { agree: false, tried: false });
  else if (a === 'person') { const p = PEOPLE[+el.dataset.i]; S.name = p[1]; S.email = p[3]; draw(); }
  else if (a === 'paste') { S.email = 'akhaled@example.com'; draw(); }
  else if (a === 'clear') { S.name = ''; S.email = ''; S.tried = false; draw(); }
  else if (a === 'agree') { S.agree = !S.agree; draw(); }
  else if (a === 'slide') trySend(el);
  else if (a === 'txn') {   // the transaction of the ticket that was tapped
    const box = el.closest('[data-seat]'), t = box && S.tickets.find(x => x.st === 'sent' && x.seat === +box.dataset.seat);
    if (!t) return;
    viewTransfer(t); S.pendingView = true;
    go(t.via === 'email' ? 'xfer' : 'link');
  }
  else if (a === 'cancelask') { S.sheet = 'ask'; draw(); }
  else if (a === 'cancelno') { S.sheet = ''; draw(); }
  else if (a === 'cancelyes') { if (S.sheet === 'busy') return; S.sheet = 'busy'; draw(); setTimeout(() => { const back = S.tickets.filter(t => t.st === 'sent' && t.tx === S.viewTx); const c = cardsOf(back.map(t => t.seat), back.filter(t => t.noCard).map(t => t.seat)); back.forEach(t => { t.st = 'ok'; delete t.noCard; }); go('details'); toast('Transaction canceled', !TP ? 'Tickets are back to booking details' : !c ? (back.length === 1 ? 'Your ticket is back in your booking' : 'Your tickets are back in your booking') : c < back.length ? (c === 1 ? 'The card is back with its ticket' : 'The cards are back with their tickets') : back.length === 1 ? 'Your ticket and its card are back together' : 'Your tickets and their cards are back together'); if (HOOK.cancelled) HOOK.cancelled(back.map(t => t.seat)); }, 1200); }
  else if (a === 'copy') toast('Link copied', 'Share it only with someone you trust');
  else if (a === 'ragree') { S.rAgree = !S.rAgree; draw(); }
  else if (a === 'back') go('details');
});
// switched in place, so the switch keeps keyboard focus and its knob can slide
function toggleCard(el, seat) {
  const on = S.off.includes(seat);
  S.off = on ? S.off.filter(x => x !== seat) : S.off.concat(seat);
  el.setAttribute('aria-checked', on);
  el.querySelector('small').innerHTML = swState(on);
  el.closest('.tkw').querySelector('.tpc').classList.toggle('kept', !on);
  const h = el.closest('.sheet').querySelector('.actions h3'); if (h) h.innerHTML = sendSum();   // the live region stays in place, so the new summary is announced
}
// the card rows that open My card are not real buttons: Enter and Space press them
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.tpc[role="button"]')) { e.preventDefault(); e.target.click(); }
});
// Bottom bar: Discover and Me live outside these screens, so the sidebar shell (design-switch.js) is asked to open them
document.addEventListener('click', e => {
  const b = e.target.closest('.dsc-foot .dtab'); if (!b || window.parent === window) return;
  const tab = b.dataset.m;
  if (tab === 'Discover' || tab === 'Me') window.parent.postMessage({ t: 'existing-tab', tab }, location.origin);
});
document.addEventListener('input', e => {
  if (e.target.id === 'em') S.email = e.target.value;
  if (e.target.id === 'nm') S.name = e.target.value;
  const s = document.getElementById('slide'); if (s) s.classList.toggle('ready', !!canSend());
  if (S.tried) markFields();
});
// the knob can be dragged as well as tapped. A drag with something missing says what; a complete form sends past 60%
let dragged = false;
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('#slide'); if (!el || e.button || el.classList.contains('go')) return;
  const knob = el.querySelector('i'), x0 = e.clientX, max = el.offsetWidth - 60;
  let dx = 0;
  const move = m => { dx = Math.max(0, Math.min(max, m.clientX - x0)); el.classList.add('drag'); knob.style.left = 8 + dx + 'px'; };
  const end = u => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
    el.classList.remove('drag');
    if (dx > 8 && u.type === 'pointerup') {
      dragged = true; setTimeout(() => { dragged = false; });
      if (!canSend() || dx > max * .6) trySend(el);
    }
    void knob.offsetWidth; knob.style.left = '';
  };
  addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
});
// the click that follows a drag is not a second try
window.addEventListener('click', e => { if (dragged && e.target.closest('#slide')) e.stopPropagation(); }, true);
// receiver.js adds the receiver, reminder and edge-case screens, then starts the page
window.EXISTING = { upTix, noBookings, appfoot, sar, left, evRowWhen, ET_BADGE, toAgree, bal, CARDS, UP, carousel, TP, get POSTER() { return POSTER; }, useBooking, allBookings, catOf, what, cardRow, CARD_ART, art, cardsOf, cardWord, pack, PRESET, viewTransfer, cardNote, V, ON, HOOK, I, ic, sbar, nav, ticket, evRow, linkBlock, seatLines, EVENT, draw, go, jump, toast, get S() { return S; } };
})();
