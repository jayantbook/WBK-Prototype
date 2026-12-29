/* Homepage V2, step 2: Home after booking and on the event day (plan: Docs/Roadmaps/homepage-v2.md, section 7). Styles: css/home-stage.css
   One short card for the next booking. Tapping it opens a sheet with everything (new look; Style Before keeps the tall card). On the day, going home and for news the services above it shrink to one row; search and the order of the page never move.
     booked  more than 2 days before    soon  the last 2 days    day  event day, before    in  inside    after  right after    next  the next day
   Bookings, tickets, gates, add-ons and sent tickets come from the Bookings flow (window.UBOOKS, upgrades.js); nothing is copied here.
   Stage: worked out from the real date, or picked in the sidebar (Homepage > Stage), or in the link: ?home=v2&stage=day&event=concert.
   A picked stage moves that booking's date for the whole prototype, so Bookings, the tickets and the QR say the same day, and sets the
   Upgrade "Phase" to match. Both go back when the stage is Real dates again. Used by js/home-v2.js; DS3 only.
   SAMPLE: free tables, "Get a ride", metro, lost items. ASSUMPTION: tickets work offline (engineering has to confirm). */
(function () {
'use strict';
const B = window.UBOOKS; if (!B) return;
const q = new URLSearchParams(location.search), PKEY = 'wbk.home.phase0';
const STAGES = [['auto', 'Real dates'], ['booked', 'Booked'], ['soon', '2 days before'], ['day', 'Event day, before'], ['in', 'Event day, inside'], ['after', 'Right after'], ['next', 'Next day']];
const OFF = { booked: 5, soon: 2, day: 0, in: 0, after: 0, next: -1 }, PHASE = { in: 'ci', after: 'closed', next: 'closed' };
const EVENT = { match: 'cs', concert: 'same' };
let stage = STAGES.some(s => s[0] === q.get('stage')) ? q.get('stage') : 'auto', ev = q.get('event') === 'concert' ? 'concert' : 'match';
const closed = new Set(), rated = {}; let refit = null;
const base = {};   // each booking's own date, to go back to
const usable = () => window.HOMEV2 && HOMEV2() && document.body.dataset.design !== 'existing' && B.ids().length > 0;
const sim = () => stage !== 'auto' && usable() && B.ids().includes(EVENT[ev]);

const kase = () => (window.H2CASE ? H2CASE.get() : ''), BASIC = ['cs', 'same'];   // both in Riyadh
function sync() {
  const ids = B.ids(), f = EVENT[ev], y = sim();
  ids.forEach(id => { if (!(id in base)) base[id] = B.off(id); });
  const K = kase(), o2 = y && K === 'two' ? ids.find(id => id !== f && base[id] != null && BASIC.includes(id)) : null;   // the second event of the day
  B.gateNow = y && K === 'gate' ? 'D' : null;
  let n = 0; Object.keys(base).forEach(id => B.off(id, !y ? base[id] : id === f ? OFF[stage] + (K === 'moved' ? 7 : 0) : id === o2 ? OFF[stage] : 8 + 4 * n++));   // the other bookings come later
  let kept = null; try { kept = localStorage.getItem(PKEY); } catch (e) {}
  if (y) { if (kept == null) try { localStorage.setItem(PKEY, B.phase()); } catch (e) {} B.phase(PHASE[stage] || 'pre'); }
  else if (kept != null) { try { localStorage.removeItem(PKEY); } catch (e) {} B.phase(kept); }
}
// the booking Home is about, and where it is in time
function current() {
  if (!usable()) return null;
  const all = B.list().filter(b => b.tickets.length || b.sent.length).sort((a, b) => a.off - b.off);
  const t = window.H2TRIP && H2TRIP.now();   // a visitor's Home is about the trip: bookings outside its dates stay in Bookings
  const b = sim() ? all.find(x => x.id === EVENT[ev]) : all.find(x => x.off >= 0 && (!t || x.off >= t.from && x.off <= t.to && x.venue.endsWith(t.city))); if (!b) return null;
  const st = sim() ? stage : ['ci', 'cid'].includes(B.phase()) ? 'in' : b.off > 2 ? 'booked' : b.off > 0 ? 'soon' : 'day';
  const more = all.filter(x => x !== b && x.off >= 0).length, also = sim() && kase() === 'two' ? all.find(x => x !== b && x.off === b.off) : null;
  if (also) { const [p, n] = [b, also].sort((x, y) => mins(x.time) - mins(y.time)); return Object.assign(deco(p, st, t, more - 1), { kase: 'two', also: n }); }   // the earlier one is open
  return special(deco(b, st, t, more));
}
const deco = (b, st, t, more) => { const show = /^(same|tnr)/.test(b.id);
  return Object.assign(b, { st, show, trip: t, more, noun: show ? 'show' : 'match', starts: show ? 'Show starts' : 'Match starts', opens: show ? 'Doors open' : 'Gates open', place: b.venue.split(',')[0], park: b.addons.find(a => a.park) }); };
// the cases of js/home-cases.js, on top of the booking
function special(b) {
  const K = sim() ? kase() : ''; b.kase = K; if (!K) return b;
  if (K === 'moved') { b.was = OFF[stage]; b.st = 'booked'; }
  if (K === 'cancelled') { b.paid = b.tickets.reduce((n, t) => n + (t.paid || 0), 0); b.st = 'off'; }
  if (K === 'wait') { b.sent = [{ name: 'Sara', n: Math.min(2, b.tickets.length - 1), st: 'pending' }]; b.tickets = b.tickets.slice(0, -b.sent[0].n); }
  if (K === 'away') { b.sent = [{ name: 'Sara', n: b.tickets.length, st: 'accepted' }]; b.tickets = []; b.upg = null; }
  if (K === 'held') { b.holder = 'Ahmed'; b.tickets = []; b.upg = null; }
  if (K === 'from') { b.from = 'Ahmed'; b.tickets = b.tickets.slice(-1); b.upg = null; }
  if (K === 'listed') { b.listed = 1; b.tickets = b.tickets.slice(0, -1); }
  return b;
}

// ---------- parts ----------
const I = (n, s = 20) => '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (LUCIDE[n] || '') + '</svg>';
const amt = n => '<span class="h2-sar">' + ic('sar', 12) + n.toLocaleString('en') + '</span>';
const tix = n => n + (n === 1 ? ' ticket' : ' tickets');
const inDays = o => (o === 0 ? 'Today' : o === 1 ? 'Tomorrow' : 'In ' + o + ' days');
const X = b => '<button class="h3-x" data-act="h3_close" aria-label="Hide this card">' + ic('close', 18) + '</button>';
const moreBtn = b => (b.more ? '<button class="h3-more" data-act="u_bookings" aria-label="' + b.more + ' more in Bookings">+' + b.more + ' more' + ic('chevR', 14) + '</button>' : '');
// who has the tickets: the ones here, and the ones sent (not accepted yet, or accepted)
const who = b => (b.sent.length ? (b.tickets.length ? b.tickets.length + ' with you, ' : '') + b.sent.map(s => s.n + ' with ' + s.name).join(', ') : tix(b.tickets.length));
const head = (b, eye, sub) => '<button class="h3-head" data-act="u_mytix" data-book="' + b.id + '" aria-label="' + b.title.replace(/&/g, '&amp;') + '. Open tickets"><img src="assets/' + b.img + '" alt="" width="64" height="64" draggable="false"><span class="h3-ht"><span class="h3-eye">' + eye + '</span><b>' + b.short.replace(/&/g, '&amp;') + '</b><small>' + sub + '</small></span></button>';
const facts = l => '<div class="h3-facts">' + l.map(([k, v]) => '<div><small>' + k + '</small><b>' + v + '</b></div>').join('') + '</div>';
const row = (icon, t, sub, act, end) => '<button class="h3-row" ' + act + '><span class="h3-ric">' + I(icon) + '</span><span class="h3-rt"><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (end || ic('chevR', 16)) + '</button>';
const say = m => 'data-act="tabtoast" data-m="' + m + ' opens here"';
const maps = b => 'data-act="u_maps" data-q="' + b.venue.replace(/"/g, '') + '"';
// where to go in: one line per ticket type
function seats(b) {
  const g = []; b.tickets.forEach(t => { const x = g.find(y => y.tier === t.tier); if (x) x.l.push(t); else g.push({ tier: t.tier, name: t.name, l: [t] }); });
  return '<ul class="h3-seats">' + g.map(({ name, l }) => { const t = l[0]; return '<li><span><b>' + name + '</b>' + (l.length > 1 ? ' × ' + l.length : '') + '</span><span>' + (t.gate ? (b.kase === 'gate' && t.tier === 'ga1' ? '<span class="h7-ch"><em>Gate ' + t.gate + '</em> <s>Gate B</s></span>, inner gate ' + t.inner : 'Gate ' + t.gate + ', inner gate ' + t.inner) : 'Block ' + t.seat.blk + ', Row ' + t.seat.row + ', Seat' + (l.length > 1 ? 's ' : ' ') + l.map(x => x.seat.seat).join(', ')) + '</span></li>'; }).join('') + '</ul>';
}
const upRow = b => (b.upg ? '<button class="h3-up" data-act="u_start_home" data-book="' + b.id + '"><img src="assets/ticket-upgrade-gold.png" alt="" width="36" height="36" draggable="false"><span><b>Upgrade available</b><small>From ' + amt(b.upg.from) + ' extra each</small></span>' + ic('chevR', 16) + '</button>' : '');
const parkRow = b => (b.park ? row('car', 'Parking pass', 'Booked. ' + b.park.at, 'data-act="h3_pass" data-i="' + b.park.i + '"') : b.parkPrice ? row('car', 'Add parking', 'Tickets don’t include it', 'data-act="h3_extras" data-k="parking"', '<span class="h3-end">' + amt(b.parkPrice) + '</span>') : '');
// visitors: what the trip still needs, then what is booked (SAMPLE flight and hotel), then how to get around
const go = to => 'data-act="h4_go" data-to="' + to + '"', okTag = '<span class="h3-ok">' + ic('check', 14) + 'Booked</span>';
const missing = b => '<p class="h4-miss">Still to book for your trip</p><div class="h3-rows">' + row('bed-double', 'Hotel', 'Near ' + b.place, go('stay')) + row('plane', 'Flight', 'From ' + b.trip.origin, go('fly')) + (b.trip.abroad ? row('globe', 'Do you need a visa?', 'Check your passport', 'data-act="h4_visa"') : '') + '</div>';
const plan = b => (b.trip.here ? '' : row('plane', b.trip.origin + ' to ' + b.trip.city, H2TRIP.W(b.trip.from) + ', ' + H2TRIP.firstFlight(), say('Flight booking'), okTag)) + row('bed-double', b.trip.hotel.t, H2TRIP.night(b.trip.nights), say('Hotel booking'), okTag);
const driver = b => (b.trip && H2TRIP.AR[b.place] ? row('car-taxi-front', 'Address in Arabic', 'Show it to your driver', 'data-act="h4_addr" data-place="' + b.place + '" data-venue="' + b.venue + '"') : '');
const listed = b => (b.listed ? '<div class="h7-note warn"><span><b>1 ticket is listed for resell</b>You can’t enter with it while it’s listed.</span><button class="btn sec" data-act="h7_unlist">Remove</button></div>' : '');
// a second event the same day: under the first, with a warning when they overlap
const mins = t => { const m = /(\d+):(\d+) (AM|PM)/.exec(t); return (+m[1] % 12 + (m[3] === 'PM' ? 12 : 0)) * 60 + +m[2]; };
const clashes = b => { const e = mins(b.end) < mins(b.time) ? mins(b.end) + 1440 : mins(b.end), t = mins(b.also.time); return t < e && t >= mins(b.time); };
const later = b => { const x = b.also; if (!x) return ''; const clash = clashes(b);
  return '<div class="h7-later">' + head(x, 'Also today · ' + x.time, x.venue.split(',')[0] + ' · ' + tix(x.tickets.length)) + '</div>' + (clash ? '<div class="h7-note warn"><span><b>These two overlap</b>The first ends about ' + b.end + '.</span><button class="btn sec" data-act="h7_opts">Options</button></div>' : ''); };
const dayTxt = o => dayAt(o).join(' ').replace(/^(Today|Tomorrow) /, '$1, ');
// news: the event moved, or was cancelled. First on the page until it is read
const NEWS = {
  moved: b => head(b, b.place, tix(b.tickets.length)) + '<div class="h7-news"><span class="h7-lab">New date</span><p class="h7-dates"><s>' + dayTxt(b.was) + '</s><b>' + dayTxt(b.off) + ' · ' + b.time + '</b></p><p class="h7-t"><b>Your ' + (b.tickets.length === 1 ? 'ticket still works' : 'tickets still work') + '.</b> You don’t need to do anything.</p></div>'
    + (b.trip ? '<p class="h7-note warn"><span><b>Your hotel and flight don’t move with it</b>They are still booked for ' + H2TRIP.span(b.trip.from, b.trip.to) + '. Check the rules before you change them.</span></p>' : ''),
  cancelled: b => head(b, dayTxt(OFF[stage]), b.place) + '<div class="h7-news"><span class="h7-lab bad">Cancelled</span><p class="h7-t"><b>Your refund of ' + amt(b.paid) + ' is on its way</b> to the card you paid with. You don’t need to ask for it.</p></div><ol class="h7-tl">' + [['Refund started', 1], ['Sent to your bank', 0], ['In your account, usually within 14 days', 0]].map(([t, d]) => '<li class="' + (d ? 'done' : '') + '"><i>' + (d ? ic('check', 12) : '') + '</i>' + t + '</li>').join('') + '</ol>'
    + (b.trip ? '<p class="h7-note"><span><b>Your hotel and flight are not cancelled</b>Check their rules, or keep the trip and find something else.</span></p>' : '')
};
const NFOOT = {
  moved: () => '<div class="h3-two" style="margin:0"><button class="btn sec" data-act="h7_opts">Can’t make it?</button><button class="btn" data-act="h7_ok">Got it</button></div>',
  cancelled: () => '<button class="btn" data-act="h6_open" data-s="What’s on"' + (OFF[stage] <= 1 ? ' data-day="' + (OFF[stage] === 1 ? 'tomorrow' : 'today') + '"' : '') + '>Find something else</button>'
};
const waiting = b => b.sent.filter(s => s.st !== 'accepted').map(s => row('users', s.name + ' hasn’t accepted yet', tix(s.n) + ' waiting', 'data-act="u_mytix" data-book="' + b.id + '"')).join('') + b.sent.filter(s => s.st !== 'accepted' && b.kase === 'wait').map(s => '<button class="btn sec" data-act="h7_remind" data-n="' + s.name + '">Remind ' + s.name + '</button>').join('');

// ---------- the new look: a short card on Home, everything else in a sheet ----------
// the actions as one row of buttons
const looks = () => !!window.H2LOOK && H2LOOK.on();
const WALLET = '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>';
const quick = b => { const q = (icon, t, act, sub, say2, cls) => '<button ' + act + (cls ? ' class="' + cls + '"' : '') + ' aria-label="' + say2 + '"><i>' + icon + '</i>' + t + (sub ? '<small>' + sub + '</small>' : '') + '</button>';
  return '<div class="h8-do">' + q(I('diamond-turn-right', 22), 'Directions', maps(b), '', 'Directions to ' + b.place)
    + (b.trip ? '' : b.park ? q(I('car', 22), 'Parking', 'data-act="h3_pass" data-i="' + b.park.i + '"', 'Booked', 'Parking pass, booked') : b.parkPrice ? q(I('car', 22), 'Parking', 'data-act="h3_extras" data-k="parking"', amt(b.parkPrice), 'Add parking, ' + b.parkPrice + ' riyals') : '')
    + q(I('diamond-turn-right', 22).replace(LUCIDE['diamond-turn-right'], WALLET), 'Wallet', say('Apple Wallet'), '', 'Add to Apple Wallet')
    + (b.upg ? q('<img src="assets/ticket-upgrade-gold.png" alt="" draggable="false">', 'Upgrade', 'data-act="u_start_home" data-book="' + b.id + '"', 'From ' + amt(b.upg.from), 'Upgrade available, from ' + b.upg.from + ' riyals extra each', 'up') : '') + '</div>'; };

const CARD = {
  booked: b => head(b, inDays(b.off), b.dm + ' · ' + b.time + ' · ' + who(b)) + (b.trip && b.trip.plan ? missing(b) + upRow(b) : waiting(b) || upRow(b) || parkRow(b)),
  soon: b => head(b, inDays(b.off), b.dm + ' · ' + who(b)) + facts([[b.opens, b.gate], [b.starts, b.time]])
    + '<div class="h3-rows">' + waiting(b) + (b.trip ? plan(b) : '') + row('diamond-turn-right', 'Getting there', b.trip ? 'From ' + b.trip.hotel.t : b.place, maps(b)) + (b.trip ? '' : parkRow(b)) + row('download', 'Add to Apple Wallet', 'A backup if your battery is low', say('Apple Wallet')) + '</div>' + upRow(b),
  // on the day the ticket is one tap away. The code itself stays off Home: people nearby could photograph it
  day: b => '<img class="h3-amb" src="assets/' + b.img + '" alt="" aria-hidden="true">' + head(b, 'Today', b.place) + facts([[b.opens, b.gate], [b.starts, b.time]]) + (b.kase === 'gate' ? '<p class="h7-note warn"><span><b>Your entry gate changed</b>Go to Gate D. Your ticket is updated.</span></p>' : '')
    + (b.from ? '<p class="h7-t"><b>From ' + b.from + '</b>. Questions about a refund go to ' + b.from + ', who bought it.</p>' : '')
    + (b.tickets.length ? seats(b) + '<button class="btn cta h3-qr" data-act="h3_qr">' + I('qr-code') + 'Show QR</button><div class="h3-two"><button class="btn sec" ' + maps(b) + '>Directions</button><button class="btn sec" data-act="u_mytix" data-book="' + b.id + '">' + (b.tickets.length === 1 ? 'Ticket' : b.tickets.length === 2 ? 'Both tickets' : 'All ' + tix(b.tickets.length)) + '</button></div><p class="h3-off">' + I('download', 16) + 'Saved on this phone. Works offline.</p>'
      : b.holder ? '<p class="h3-with">Your ticket is with ' + b.holder + '. You need it on your own phone to get in alone.</p><button class="btn h3-qr" data-act="h7_ask" data-n="' + b.holder + '">Ask ' + b.holder + ' for it</button>'
      : '<p class="h3-with">Your tickets are with ' + b.sent.map(s => s.name).join(' and ') + '.</p><button class="btn sec h3-qr" data-act="u_mytix" data-book="' + b.id + '">See sent tickets</button>') + waiting(b) + listed(b) + driver(b) + later(b),
  in: b => '<img class="h3-amb" src="assets/' + b.img + '" alt="" aria-hidden="true">' + head(b, '<span class="h3-in">' + ic('check', 12) + 'You’re in</span>', b.place) + facts([[b.starts, b.time], ['Ends about', b.end]]) + seats(b)
    + '<button class="btn sec h3-qr" data-act="h3_qr">' + I('qr-code') + 'Show ticket</button>',
  after: b => head(b, 'Getting home', 'From ' + b.place) + '<div class="h3-rows">' + row('car-taxi-front', 'Get a ride', b.trip ? 'To ' + b.trip.hotel.t : 'From the main gate', say('Ride booking')) + (b.park ? row('car', 'Your car', b.park.at, 'data-act="h3_pass" data-i="' + b.park.i + '"') : '') + row('map-pin', 'Metro and buses', 'Check the last train first', say('Metro and bus times')) + row('shopping-bag', 'Lost something?', 'Report it to the venue', say('Lost items')) + row('info', 'Get help', 'Chat with a person', say('Chat')) + '</div>',
  next: (b, H) => {
    const n = rated[b.id], e = H.next(b);
    return '<div class="h3-rate"><b>' + (n ? 'Thanks for telling us' : 'How was ' + b.short.replace(/&/g, '&amp;') + '?') + '</b>' + stars(b) + '</div>'
      + (e ? '<p class="h3-why">' + (b.trip ? 'Before you leave on ' + H2TRIP.W(b.trip.to) : 'Because you went to ' + b.short.replace(/&/g, '&amp;')) + '</p>' + e : '');
  }
};
const stars = b => { const n = rated[b.id]; return '<div role="group" aria-label="Rate from 1 to 5">' + [1, 2, 3, 4, 5].map(i => '<button data-act="h3_rate" data-n="' + i + '" class="' + (n >= i ? 'on' : '') + '" aria-pressed="' + (n === i) + '" aria-label="' + i + ' of 5">' + star(n >= i) + '</button>').join('') + '</div>'; };
const star = f => '<svg viewBox="0 0 24 24" width="28" height="28" fill="' + (f ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/></svg>';
const TOP = ['day', 'in', 'after'];
// the ticket can't be hidden on the day: closing it by mistake at the gate would cost more than the space it takes
const canClose = st => !['day', 'in'].includes(st);
const isNews = b => (b.kase === 'moved' && !H2CASE.seen()) || b.kase === 'cancelled';
const bar = b => (isNews(b) ? 'News about your booking' : { after: 'Right now', next: 'Yesterday' }[b.st] || 'Your next event');
const html = (b, H) => { lastH = H; const n = isNews(b), x = !n && canClose(b.st);
  return '<section class="h3 s-' + (n ? 'news' : b.st) + (x ? ' has-x' : '') + '" aria-label="' + (n ? 'News about your booking' : 'Your next booking') + '"><div class="h3-bar"><span>' + bar(b) + '</span>' + moreBtn(b) + (x ? X(b) : '') + '</div>' + (looks() ? short(b) : '<div class="h3-c">' + (n ? NEWS[b.kase](b) + NFOOT[b.kase](b) : CARD[b.st](b, H)) + '</div>') + '</section>'; };
let lastH = null;

// the short card, one shape for all: the event, the one number that matters now (on the right), then what is different this time and the way to deal with it.
// Tapping the event opens the sheet; the buttons work right on Home
const esc = t => t.replace(/&/g, '&amp;'), did = k => !!(window.H2CASE && H2CASE.did(k));
const dayNo = o => dayAt(o)[1].split(' ');   // ['5', 'Jan']
const overlap = b => { const s = mins(b.time), fix = t => (mins(t) < s ? mins(t) + 1440 : mins(t)), m = Math.min(fix(b.end), fix(b.also.end)) - mins(b.also.time), h = Math.floor(m / 60); return (h ? h + ' h' : '') + (h && m % 60 ? ' ' : '') + (m % 60 ? m % 60 + ' min' : ''); };
// what is different this time: [picture, title, line, button]. The same row on Home and first in the sheet
const face = n => '<i class="h9-f" aria-hidden="true">' + n[0] + '</i>', sign = (n, c) => '<i class="h9-f' + (c ? ' ' + c : '') + '" aria-hidden="true">' + I(n, 20) + '</i>';
const pill = (t, act, off) => '<button class="h9-p" ' + act + (off ? ' disabled' : '') + '>' + t + '</button>';
const KROW = {
  gate: () => [sign('info', 'warn'), 'Go to Gate D, not Gate B', 'Your tickets are already updated'],
  cancelled: b => ['', amt(b.paid) + ' is on its way back', 'Usually in your account within 14 days'],
  wait: b => { const w = b.sent[0], y = did('remind'); return [face(w.name), w.name + ' hasn’t accepted yet', y ? 'Reminder sent' : tix(w.n) + (w.n === 1 ? ' is' : ' are') + ' still waiting', pill(y ? 'Reminded' : 'Remind', 'data-act="h7_remind" data-n="' + w.name + '"', y)]; },
  away: b => { const w = b.sent[0]; return [face(w.name), w.name + ' has ' + (w.n === 1 ? 'your ticket' : w.n === 2 ? 'both tickets' : 'all ' + tix(w.n)), 'Sent and accepted. Nothing to do']; },
  held: b => { const y = did('ask'); return [face(b.holder), b.holder + ' has your ticket', y ? 'Asked. It shows here once it’s sent' : 'You need it on your phone', pill(y ? 'Asked' : 'Ask for it', 'data-act="h7_ask" data-n="' + b.holder + '"', y)]; },
  from: b => [face(b.from), 'Your ticket is from ' + b.from, 'Refunds go to ' + b.from + ', who paid'],
  listed: () => [sign('ticket', 'warn'), '1 ticket is listed for resell', 'You can’t go in with it', pill('Remove', 'data-act="h7_unlist"')],
  two: b => { const x = b.also; return ['<img class="h9-f" src="assets/' + x.img + '" alt="" draggable="false">', esc(x.short), x.time + (clashes(b) ? ' · <em>overlaps ' + overlap(b) + '</em>' : ' · ' + x.venue.split(',')[0]), x.tickets.length ? pill('QR', 'data-act="h3_qr" data-book="' + x.id + '" aria-label="Show QR for ' + esc(x.short) + '"') : '']; }
};
const kOf = b => (KROW[b.kase] ? b.kase : b.sent.some(x => x.st !== 'accepted') ? 'late' : '');
const kRow = b => { const k = kOf(b); if (!k) return ''; const [f, t, l, p] = k === 'late' ? (x => [face(x.name), x.name + ' hasn’t accepted yet', tix(x.n) + ' waiting'])(b.sent.find(x => x.st !== 'accepted')) : KROW[k](b);
  return '<div class="h9-k k-' + k + '">' + f + '<span><b>' + t + '</b><small>' + l + '</small></span>' + (p || '') + '</div>'; };
const steps = '<div class="h9-st" role="img" aria-label="Refund, step 1 of 3: started"><i class="on"></i><i></i><i></i></div>';
const qrBtn = b => '<button class="btn cta" data-act="h3_qr">' + I('qr-code') + (b.kase === 'two' ? 'Show QR for ' + esc(b.short) : b.kase === 'listed' ? 'Show QR for ' + tix(b.tickets.length) : 'Show QR') + '</button>';
function short(b) {
  const n = b.tickets.length, news = isNews(b), big = (v, k, c) => '<span class="h9-v' + (c ? ' ' + c : '') + '"><b>' + v + '</b><small>' + k + '</small></span>';
  const go = (t, l, v) => '<button class="h9-go" data-act="h3_open" aria-haspopup="dialog"><img src="assets/' + b.img + '" alt="" draggable="false"><span class="h9-t"><b>' + t.replace(/ ?(\S+)$/, m => (m[0] === ' ' ? ' ' : '') + '<span>' + m.trim() + ic('chevR', 14) + '</span>') + '</b>' + l.filter(Boolean).map(x => '<small>' + x + '</small>').join('') + '</span>' + (v || '') + '</button>';
  const card = (h, more) => '<div class="h9-c' + (b.kase === 'cancelled' ? ' off' : '') + '">' + h + (more || '') + '</div>', act = h => '<div class="h9-a">' + h + '</div>', name = esc(b.short);
  if (news && b.kase === 'moved') return card(go(name, ['<s>' + dayTxt(b.was).replace(/^(Today|Tomorrow), /, '') + '</s>', '<em>' + dayTxt(b.off) + ', ' + b.time + '</em>'], big(dayNo(b.off)[0], dayNo(b.off)[1], 'warn')), '<p class="h9-l">' + (n === 1 ? 'Your ticket still works' : 'Your ' + n + ' tickets still work') + ' on the new date.</p>' + act(NFOOT.moved(b)));
  if (news) return card(go(name, [dayTxt(OFF[stage]), b.place], '<span class="h9-v bad"><small>Cancelled</small></span>'), kRow(b) + steps);
  if (b.st === 'next') return card(go('How was ' + name + '?', [rated[b.id] ? 'Thanks. See what’s next for you' : 'Tap a star']), '<div class="h9-a h3-rate">' + stars(b) + '</div>');
  if (b.st === 'in') return card(go(name, ['Ends about ' + b.end, b.place], '<span class="h9-v ok"><b>' + ic('check', 22) + '</b><small>You’re in</small></span>'), act('<button class="btn sec" data-act="h3_qr">' + I('qr-code') + (n === 1 ? 'Show ticket' : 'Show ' + tix(n)) + '</button>'));
  if (b.st === 'after') { const q = (i, t, a) => '<button ' + a + '><i>' + I(i, 22) + '</i>' + t + '</button>';
    return card(go('Getting home', ['From ' + b.place]), '<div class="h9-a"><div class="h8-do">' + q('car-taxi-front', 'Ride', say('Ride booking')) + (b.park ? q('car', 'My car', 'data-act="h3_pass" data-i="' + b.park.i + '"') : '') + q('map-pin', 'Metro', say('Metro and bus times')) + q('shopping-bag', 'Lost item', say('Lost items')) + q('info', 'Help', say('Chat')) + '</div></div>'); }
  if (b.st === 'day') return card(go(name, ['Starts ' + b.time, b.place], b.kase === 'gate' ? big('<s>B</s> D', 'Gate', 'warn') : big(b.gate, b.opens)), kRow(b) + (n ? act(qrBtn(b)) : ''));
  return card(go(name, [b.dm + ' · ' + b.time, b.st === 'soon' ? b.opens + ' ' + b.gate : tix(n)], b.off === 1 ? big('1', 'day') : big(b.off, 'days')),
    kRow(b) || (b.trip && b.trip.plan ? '<div class="h9-k">' + sign('bed-double') + '<span><b>Need a place to stay?</b><small>Hotels near ' + b.place + '</small></span>' + pill('See hotels', go4('stay')) + '</div>' : ''));
}
const go4 = go;

// the sheet: the poster, then all of it. [content, footer]
const allTix = b => (b.tickets.length === 1 ? 'See ticket' : b.tickets.length === 2 ? 'See both tickets' : 'See all ' + tix(b.tickets.length));
const tixBtn = (b, c, t) => '<button class="btn' + c + '" data-act="u_mytix" data-book="' + b.id + '">' + (t || allTix(b)) + '</button>';
const h9sec = (t, h) => (h ? '<div class="h9-s"><h3>' + t + '</h3>' + h + '</div>' : '');
const rowsOf = h => (h ? '<div class="h3-rows">' + h + '</div>' : '');
const start2 = b => facts([[b.opens, b.gate], [b.starts, b.time]]);
// two events on one day: both on the same time line, so the overlap can be seen
const twoUp = b => { const x = b.also, s = mins(b.time), end = e => (mins(e.end) < s ? mins(e.end) + 1440 : mins(e.end)), to = Math.max(end(b), end(x)), at = m => ((m - s) / (to - s) * 100).toFixed(1) + '%', c = clashes(b);
  const line = e => '<div><span><b>' + esc(e.short) + '</b><small>' + e.time + ' to ' + e.end + '</small></span><i><u style="left:' + at(mins(e.time)) + ';right:calc(100% - ' + at(end(e)) + ')"></u>' + (c ? '<u class="x" style="left:' + at(mins(x.time)) + ';right:calc(100% - ' + at(Math.min(end(b), end(x))) + ')"></u>' : '') + '</i></div>';
  return '<div class="h9-tw"><p><b>' + (c ? 'They overlap by ' + overlap(b) : 'Two events today') + '</b>' + (c ? '<small>Leave early, or send one set to a friend</small>' : '') + '</p>' + line(b) + line(x) + '<div class="h3-two" style="margin:0">' + (c ? '<button class="btn sec" data-act="h7_opts">Your options</button>' : '') + '<button class="btn sec" data-act="h3_qr" data-book="' + x.id + '" aria-label="Show QR for ' + esc(x.short) + '">Other QR</button></div></div>'; };
const FULL = {
  booked: b => [head(b, inDays(b.off), b.dm + ' · ' + b.place), kRow(b) + start2(b) + quick(b) + (b.trip && b.trip.plan ? missing(b) : '') + h9sec('Where to go in', seats(b)), tixBtn(b, '')],
  soon: b => [head(b, inDays(b.off), b.dm + ' · ' + b.place), kRow(b) + start2(b) + quick(b) + (b.trip ? h9sec('Your trip', rowsOf(plan(b))) : '') + h9sec('Where to go in', seats(b)), tixBtn(b, '')],
  day: b => [head(b, 'Today', b.place), (b.also ? twoUp(b) : kRow(b)) + start2(b)
    + (b.tickets.length ? h9sec('Where to go in', seats(b)) + '<div class="h3-two" style="margin:0"><button class="btn sec" ' + maps(b) + '>Directions</button>' + tixBtn(b, ' sec') + '</div>' : '') + rowsOf(driver(b))
    + (b.tickets.length ? '<p class="h3-off">' + I('download', 16) + 'Saved on this phone. Works offline.</p>' : ''),
    b.tickets.length ? qrBtn(b) : b.holder ? '' : tixBtn(b, '', 'See sent tickets')],
  in: b => [head(b, '<span class="h3-in">' + ic('check', 12) + 'You’re in</span>', b.place), facts([[b.starts, b.time], ['Ends about', b.end]]) + h9sec('Where you are', seats(b)), '<button class="btn" data-act="h3_qr">' + I('qr-code') + 'Show ticket</button>'],
  after: b => { const h = CARD.after(b), i = h.indexOf('</button>') + 9; return [h.slice(0, i), h.slice(i), '']; },
  next: b => ['', CARD.next(b, lastH), ''],
  news: b => { const h = NEWS[b.kase](b), i = h.indexOf('</button>') + 9; return [h.slice(0, i), h.slice(i), NFOOT[b.kase](b)]; }
};
SHEETS.h3ev = () => { const b = current(); if (!b || !lastH) return ''; const [a, c, f] = FULL[isNews(b) ? 'news' : b.st](b);
  return '<div class="drawer h9-sh" role="dialog" aria-label="' + bar(b) + '"><div class="dh">' + (a ? '' : '<div class="h22">' + bar(b) + '</div>') + bi('close', 'sheetx') + '</div><div class="db">' + (a ? '<div class="h3-a">' + a + '</div>' : '') + '<div class="h3-b">' + c + '</div></div>' + (f ? '<div class="fdock">' + f + '</div>' : '') + '</div>'; };
// from the sheet: another sheet opens over it and closes back to it; going to a page closes it
let was = null;
{ const d = window.draw; window.draw = function () { if (was === 'h3ev' && S.sheet && S.sheet !== 'h3ev' && !S.sheetBack && ['discover', 'uhome'].includes(S.screen)) openOver(S.sheet, 'h3ev'); was = S.sheet; return d.apply(this, arguments); }; }
// a message sent from the sheet shows on top of it: the page behind a tall sheet is shrunk and dimmed, and the message sits in the page
{ const t = window.toast; window.toast = function () { document.querySelectorAll('#phone>.toast2').forEach(n => n.remove()); const r = t.apply(this, arguments), n = S.sheet === 'h3ev' && document.querySelector('#screen>.toast2'); if (n) document.getElementById('phone').append(n); return r; }; }
document.addEventListener('click', e => { const t = S.sheet === 'h3ev' && e.target.closest('#sheet-wrap [data-act]'); if (t && ['u_mytix', 'h6_open', 'h4_go', 'eedp', 'rl_edphome', 'h7_ok'].includes(t.dataset.act)) S.sheet = null; }, true);

// food, parking and upgrades for this event only, under the ticket on the day
function extras(b) {
  if (!['day', 'in'].includes(b.st)) return '';
  const it = [];
  if (b.st === 'day' && !b.trip) it.push(b.park ? ['car', 'Parking pass', b.park.at, 'data-act="h3_pass" data-i="' + b.park.i + '"'] : b.parkPrice ? ['car', 'Parking', amt(b.parkPrice), 'data-act="h3_extras" data-k="parking"'] : null);
  if (b.foodPrice) it.push(['utensils', b.st === 'in' && b.tickets.some(t => !t.gate) ? 'Food to your seat' : 'Food', 'From ' + amt(b.foodPrice), 'data-act="h3_extras" data-k="food"']);
  if (b.upg) it.push(['ticket-up', 'Upgrade', 'From ' + amt(b.upg.from), 'data-act="u_start_home" data-book="' + b.id + '"']);
  const l = it.filter(Boolean); return !l.length ? '' : '<section class="hx-sec h2-sec h3-x2" aria-label="For your ' + b.noun + '"><div class="hx-h h2-h"><div><h2>For your ' + b.noun + '</h2></div></div><div class="h3-ex">' + l.map(([i, t, s, a]) => '<button ' + a + '>' + I(i, 24) + '<b>' + t + '</b><small>' + s + '</small></button>').join('') + '</div></section>';
}
// tables that leave enough time: 3 hours before the start, then every half hour
const mealSlots = b => { const m = /(\d+):(\d+) (AM|PM)/.exec(b.time), v = (+m[1] % 12 + (m[3] === 'PM' ? 12 : 0)) * 60 + +m[2]; return [180, 150, 120].map(d => { const t = v - d, h = Math.floor(t / 60); return (h % 12 || 12) + ':' + String(t % 60).padStart(2, '0') + (h >= 12 ? ' PM' : ' AM'); }); };

// the note beside the phone, per stage
const NOTE = {
  booked: ['Booked', 'The next booking gets one small card under the services. The rest of Home stays the same.', 'Tap the card to see everything.'],
  soon: ['Almost there', 'The days left, and when gates open. Directions, parking and seats are in its sheet. Then places to eat that leave enough time.', 'Tap the card, then Parking.'],
  day: ['Event day, before', 'Same order as always. Services shrink to one row so the ticket sits high, and what is for this event comes right under it.', 'Tap Show QR, or the card for the rest.'],
  in: ['Event day, inside', 'After the scan: seat or gate, when it starts and ends, food and upgrades.', 'Tap Food or Upgrade.'],
  after: ['Right after', 'Getting home first, then help. No promotion for this event.', 'Close the card to see normal Home.'],
  next: ['Next day', 'One question, and one next event with the reason.', 'Tap a star. In Bookings the event is no longer upcoming.']
};
const CNOTE = {
  moved: ['Event moved', 'The old and new date, high on Home. Bookings shows the new date too.', 'Tap Can’t make it?, then Got it.'], gate: ['Gate changed', 'Only the changed line stands out. The ticket itself shows the new gate.', 'Tap Show QR and look for Gate D.'],
  cancelled: ['Event cancelled', 'What happens to the money, step by step. The event leaves Bookings.', 'Tap the card, then Find something else.'], two: ['Two events on one day', 'One card with both, in time order. It warns when they overlap.', 'Tap QR on the second event, or the card to see the overlap.'],
  wait: ['Friend hasn’t accepted yet', 'Your tickets, and the ones still waiting.', 'Tap Remind.'], away: ['All tickets with a friend', 'Says who has them, never an empty card.', ''], held: ['A friend has my ticket', 'You can ask for it from Home.', 'Tap Ask for it.'],
  from: ['Ticket from a friend', 'The full ticket, and who to ask about a refund.', ''], listed: ['Ticket listed for resell', 'A listed ticket can’t be used to get in.', 'Tap Remove.'],
  offline: ['No signal', 'The ticket works. Everything else says why it can’t.', 'Tap Show QR, then Try again.'], loading: ['Loading', 'The shapes of what is coming, at the size it will have.', ''], aidown: ['AI is down', 'AI says so and search still works.', 'Tap Search instead.']
};
window.H2STAGE = {
  sync,
  // a case needs a stage: with Real dates (or a stage where it does not fit) the one given
  need(s, only) { if (stage === 'auto' || (only && !['day', 'in'].includes(stage))) { stage = s; const u = new URL(location.href); u.searchParams.set('stage', s); u.searchParams.set('event', ev); history.replaceState(null, '', u); if (refit) refit(); } sync(); },
  simOff: () => (sim() ? OFF[stage] : null), note: () => { const b = current(), K = kase(); if (CNOTE[K] && (b || ['offline', 'loading', 'aidown'].includes(K))) return CNOTE[K]; return b && !closed.has(b.id + b.st) ? NOTE[b.st] : null; },
  // what home-v2.js needs to place things: null when there is no card to show
  now() { const b = current(); return !b ? null : { b, st: b.st, top: TOP.includes(b.st) || isNews(b), closed: !isNews(b) && closed.has(b.id + b.st), html: H => html(b, H), extras: () => extras(b), meal: b.st === 'soon' ? { title: 'Eat before the ' + b.noun, sub: b.dm + ', for ' + (b.tickets.length || 1) + (b.tickets.length === 1 ? ' person' : ' people'), slots: mealSlots(b), n: b.tickets.length || 1 } : null }; },
  act(a, el) {
    const b = current(); if (!b || !/^h3_/.test(a)) return false;
    if (a === 'h3_open') { S.sheet = 'h3ev'; draw(); return true; }
    if (a === 'h3_close') { closed.add(b.id + b.st); draw(); return true; }
    if (a === 'h3_qr') { const q = b.also && el.dataset.book === b.also.id ? b.also : b; B.open(q.id); S.h3qr = q.tickets.map(t => t.id); B.qr(S.h3qr[0]); S.sheet = 'uqr'; draw(); return true; }
    if (a === 'h3_qrgo') { B.qr(el.dataset.id); draw(); const n = document.querySelector('#sheet-wrap .h3-pg [data-k="' + el.dataset.k + '"]'); if (n && !n.disabled) n.focus({ preventScroll: true }); return true; }
    if (a === 'h3_pass') { B.open(b.id); B.pass(+el.dataset.i); S.sheet = 'uaq'; draw(); return true; }
    if (a === 'h3_extras') { B.open(b.id); venueIntercept('u_explore', el); if (el.dataset.k) { B.cat(el.dataset.k, 'discover'); draw(); } return true; }
    if (a === 'h3_rate') { rated[b.id] = +el.dataset.n; const y = document.querySelector('#screen .body').scrollTop; draw(); document.querySelector('#screen .body').scrollTop = y; const n = document.querySelector((S.sheet ? '#sheet-wrap' : '#screen') + ' .h3-rate [data-n="' + el.dataset.n + '"]'); if (n) n.focus({ preventScroll: true }); return true; }
    return false;
  },
  // sidebar, under the Homepage switch
  control(box) {
    const p = document.createElement('div'); p.className = 'h3-pick';
    p.innerHTML = '<span class="in-k">Stage</span><select id="h3Stage" aria-label="Home stage">' + STAGES.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') + '</select><div class="seg" role="group" aria-label="Booking"><button type="button" data-e="match">Match</button><button type="button" data-e="concert">Concert</button></div>';
    box.append(p); const sel = p.querySelector('select'); sel.value = stage; if (window.enhanceSelect) enhanceSelect(sel);
    const show = () => { p.hidden = !usable(); p.querySelector('.seg').hidden = stage === 'auto'; p.querySelectorAll('[data-e]').forEach(b => { const y = b.dataset.e === ev; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); }); };
    const go = () => { closed.clear(); S.h2x = 0; show(); sync(); if (window.H2TRIP) H2TRIP.refresh();
      const u = new URL(location.href); if (stage === 'auto') { u.searchParams.delete('stage'); u.searchParams.delete('event'); } else { u.searchParams.set('stage', stage); u.searchParams.set('event', ev); } history.replaceState(null, '', u);
      draw(); if (['discover', 'uhome'].includes(S.screen)) { const b = document.querySelector('#screen .body'); if (b) b.scrollTop = 0; } };
    sel.addEventListener('change', () => { stage = sel.value; if (stage === 'auto' && window.H2CASE && H2CASE.booking()) H2CASE.set(''); go(); });
    p.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b && b.dataset.e !== ev) { ev = b.dataset.e; go(); } });
    new MutationObserver(() => { sync(); show(); }).observe(document.body, { attributes: true, attributeFilter: ['data-flow', 'data-sub', 'data-design'] });
    refit = () => { sel.value = stage; if (sel._refresh) sel._refresh(); show(); if (window.H2TRIP) H2TRIP.refresh(); };
    show(); return () => { show(); sync(); };
  }
};

// the ticket sheet, opened from Home: the same sheet, with a way through all the tickets of the booking
const uqr = SHEETS.uqr;
SHEETS.uqr = function () {
  const h = uqr.apply(this, arguments), l = S.h3qr, at = l ? l.indexOf(B.qr()) : -1; if (at < 0 || l.length < 2 || typeof h !== 'string') return h;
  const b = (k, d, t) => '<button class="bi" data-k="' + k + '" data-act="h3_qrgo" data-id="' + (l[at + d] || '') + '" aria-label="' + t + '"' + (l[at + d] ? '' : ' disabled') + '>' + ic(d < 0 ? 'back' : 'chevR', d < 0 ? 20 : 18) + '</button>';
  return h.replace('<div class="pq-card', '<div class="h3-pg">' + b('prev', -1, 'Previous ticket') + '<b aria-live="polite">Ticket ' + (at + 1) + ' of ' + l.length + '</b>' + b('next', 1, 'Next ticket') + '</div><div class="pq-card');
};
// a ticket opened anywhere else shows without it
document.addEventListener('click', e => { const t = e.target.closest('[data-act="u_qr"],[data-act="u_mytix"]'); if (t) S.h3qr = null; }, true);

// the next day the event is no longer upcoming in Bookings
const ub = SCREENS.ubook;
if (ub) { SCREENS.ubook = function () {
  const h = ub.apply(this, arguments); if (!sim() || (stage !== 'next' && kase() !== 'cancelled') || typeof h !== 'string') return h;
  const t = document.createElement('template'); t.innerHTML = h; t.content.querySelectorAll('.ub-body [data-book="' + EVENT[ev] + '"]').forEach(n => n.remove());
  const n = t.content.querySelectorAll('.ub-body .ub-ev').length; t.content.querySelectorAll('.ub-gh').forEach(g => { g.innerHTML = g.innerHTML.replace(/\d+ bookings?/, n + (n === 1 ? ' booking' : ' bookings')); });
  return t.innerHTML; }; Object.assign(SCREENS.ubook, ub); }
})();
