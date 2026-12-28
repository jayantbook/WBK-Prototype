/* Homepage V2, step 5: a real list behind every service (plan: Docs/Roadmaps/homepage-v2.md, sections 5 and 11). Styles: css/home-lists.css
   One list page for all: title and count, the city, then one row of chips: Sort, Type, and the days. Opened from the service grid, Explore,
   See all, the service row and search. A view of the home screen (S.h2x = 'list'); the open list is S.h6: { s, from, y, day, sort, type, fam }.
   Filters and scroll place stay when you open an event and come back. Rows are the ones of js/home-ai.js; the data is EVTS and LOTS in home-v2.js.
   A service with nothing in this city stays visible and says so. SAMPLE: flights, hotels, shop, WBK+. The Shop's jersey and cap are the add-ons
   of the Counter-Strike booking. Table booking, bidding, hotel and flight booking stop at their list: those flows are separate projects. */
(function () {
'use strict';
if (!window.H2AI || !window.H2TRIP) return;
let H = null, homeY = 0;
const I = (n, s = 20) => '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (LUCIDE[n] || '') + '</svg>';
const say = m => 'data-act="tabtoast" data-m="' + m + '"';
const esc = t => String(t).replace(/"/g, '&quot;');
const TICK = ['concert', 'match', 'sport', 'show'];

// ---------- days: a local picks today, tomorrow or the weekend; a visitor picks a day of the trip ----------
const days = () => { const t = H.trip(), wd = TODAY0.getDay(); if (t) { const l = []; for (let o = Math.max(0, t.from); o <= t.to; o++) l.push(o); return [['', t.plan ? 'All days' : 'Whole trip', l]].concat(l.map(o => ['d' + o, o < 2 ? dayAt(o)[0] : dayAt(o).join(' '), [o]])); }
  const o = S.h6 && /^d[2-6]$/.test(S.h6.pick || '') ? +S.h6.pick[1] : 0;   // the day picked in the week on Home gets its own chip
  return [['', 'Any day', null], ['today', 'Today', [0]], ['tomorrow', 'Tomorrow', [1]]].concat(o ? [['d' + o, dayAt(o).join(' '), [o]]] : [], [['weekend', 'This weekend', wd === 6 ? [0] : [5 - wd, 6 - wd]]]); };
const dayOf = () => days().find(d => d[0] === (S.h6.day || '')) || days()[0];
const on = (e, l) => !l || e.from == null || l.some(o => o >= e.from && o <= (e.to == null ? e.from : e.to));
const first = (e, l) => (l && e.from != null ? l.find(o => o >= e.from && o <= (e.to == null ? e.from : e.to)) : Math.max(0, e.from || 0));

// ---------- the lists. get: the things; types: [value, test]; sorts: the first one is the default ----------
const SOON = ['Soonest', (a, b) => (a.open ? 1 : 0) - (b.open ? 1 : 0) || a._o - b._o], CHEAP = ['Lowest price', (a, b) => a.p - b.p], RATED = ['Best rated', (a, b) => b.rate - a.rate];
const uniq = (l, f) => [...new Set(l.map(f).filter(Boolean))];
const ev = f => ({ get: () => H.evts().filter(f), day: 1, sorts: [SOON, CHEAP], row: (e, l) => H2AI.row(e, l ? { days: l } : null, H.booked(e) ? 'You have tickets' : '') });
const SPORT = e => (e.kind === 'match' ? 'Football' : e.cat);
const KINDS = { concert: 'Concerts', match: 'Sports', sport: 'Sports', show: 'Theater', zone: 'Zones and parks', exp: 'Experiences' };
const LISTS = {
  'What’s on': Object.assign(ev(e => KINDS[e.kind]), { noun: ['thing', 'things'], type: e => KINDS[e.kind] }),
  Concerts: Object.assign(ev(e => e.kind === 'concert'), { noun: ['concert', 'concerts'], row: (e, l) => looks() ? H2LOOK.card(e, null, { alt: '', slots: '' }) : H2AI.row(e, l ? { days: l } : null, H.booked(e) ? 'You have tickets' : '') }),
  Theater: Object.assign(ev(e => e.kind === 'show'), { noun: ['show', 'shows'], type: e => e.lang, row: (e, l) => looks() ? H2LOOK.card(e, null, { alt: '', slots: '' }) : H2AI.row(e, l ? { days: l } : null, H.booked(e) ? 'You have tickets' : '') }),
  Sports: Object.assign(ev(e => e.kind === 'match' || e.kind === 'sport'), { noun: ['event', 'events'], type: SPORT, row: (e, l) => looks() ? H2LOOK.card(e, null, { alt: '', slots: '' }) : H2AI.row(e, l ? { days: l } : null, H.booked(e) ? 'You have tickets' : '') }),
  Experiences: Object.assign(ev(e => e.kind === 'exp'), { noun: ['experience', 'experiences'], day: 0, sorts: [RATED, CHEAP], fam: 1, row: e => looks() ? H2LOOK.card(e, null, { alt: '', slots: '' }) : H2AI.row(e, null, '<span class="h6-rt">' + wi('star', 13) + e.rate + '</span> · ' + e.len + (e.fam ? ' · Good with kids' : '')) }),
  'Seasons and zones': Object.assign(ev(e => e.kind === 'zone'), { noun: ['place', 'places'], day: 0, sorts: [CHEAP], row: (e, l) => looks() ? H2LOOK.card(e, null, { alt: '', slots: '' }) : H2AI.row(e, l ? { days: l } : null, H.booked(e) ? 'You have tickets' : '') }),
  Restaurants: { noun: ['restaurant', 'restaurants'], get cards() { return looks(); }, get: () => H.evts().filter(e => e.kind === 'food'), type: e => e.food, sorts: [['Recommended', () => 0], ['Lowest price', (a, b) => (looks() ? H2LOOK.each(a) - H2LOOK.each(b) : a.lvl - b.lvl)]], sub: () => 'Free tables ' + (new Date().getHours() >= 20 ? 'tomorrow' : 'tonight') + ', for 2 people',
    row: e => looks() ? H2LOOK.card(e, null, { alt: '', slots: '<div class="h2-slots">' + e.slots.map(s => '<button ' + say('Table for 2 at ' + s + ' opens here') + ' aria-label="Book ' + esc(e.t) + ' at ' + s + '">' + s + '</button>').join('') + '</div>' }) : '<div class="h6-food">' + H2AI.row(e, null, '<span class="h2-lvl" aria-label="Price level ' + e.lvl + ' of 4">' + [1, 2, 3, 4].map(i => '<i class="' + (i <= e.lvl ? 'on' : '') + '">' + ic('sar', 11) + '</i>').join('') + '</span>') + '<div class="h2-slots">' + e.slots.map(s => '<button ' + say('Table for 2 at ' + s + ' opens here') + ' aria-label="Book ' + esc(e.t) + ' at ' + s + '">' + s + '</button>').join('') + '</div></div>' },
  Hotels: { noun: ['hotel', 'hotels'], get cards() { return looks(); }, get: () => H2TRIP.hotels(), sorts: [['Closest', (a, b) => a.km - b.km], CHEAP, RATED], type: h => h.stars + '-star', sub: () => { const t = H.trip(); return t ? H2TRIP.span(t.from, t.to) + (looks() ? ', one room for 2 people' : ', prices per night') : looks() ? 'One room for 2 people' : 'Prices per night. Distance from the centre'; }, row: h => (looks() ? H2TRIP.hotelRow(h, 'the centre') : H2AI.row(h, null)) },
  Flights: { noun: ['flight', 'flights'], cards: 1, get: () => H2TRIP.list(), sorts: [['Recommended', () => 0], CHEAP, ['Shortest', (a, b) => a.m - b.m]], all: () => (H.trip() ? 'All airlines' : 'All types'), type: f => (f.abroad == null ? f.air.n : f.abroad ? 'Abroad' : 'In Saudi Arabia'), sub: () => { const t = H.trip(), w = H.weekend(); return t ? 'From ' + t.origin + ', ' + H2TRIP.span(t.from, t.to) : 'From ' + H.city() + ', ' + H2TRIP.span(w - 1, w + 1); }, row: f => H2TRIP.flightRow(f), top: () => { const t = H.trip(); return t && t.abroad ? H2TRIP.visaRow() : ''; } },
  Auctions: { noun: ['live auction', 'live auctions'], get cards() { return looks(); }, get: () => H.lots().filter(l => l.end > Date.now()), sorts: [['Ending soon', (a, b) => a.end - b.end], ['Lowest bid', (a, b) => a.bid - b.bid], ['Most bids', (a, b) => b.n - a.n]], sub: () => 'All of Saudi Arabia',
    row: e => looks() ? H2LOOK.card(e, null, { alt: '', slots: '' }) : '<button class="h5-row" ' + say('Auction opens here') + '><span class="h2-pic">' + H.pic(e) + '</span><span class="h5-rt"><span class="h2-w' + (e.end - Date.now() < 36e5 ? ' soon' : '') + '" data-end="' + e.end + '">' + H.left(e.end) + '</span><span class="h2-t">' + e.t + '</span><span class="h2-s">' + e.n + ' bids</span></span><span class="h5-rp"><small>Current bid</small>' + H.amt(e.bid) + '</span></button>' },
  'Event and stay': { noun: ['package', 'packages'], cards: 1, get: () => H.packs(), sub: () => 'Tickets and hotel, one total for 2 people', row: x => x },
  'Weekend away': { noun: ['trip', 'trips'], cards: 1, get: () => H.away(), sub: () => 'Event, two nights and flights, one total for 2 people', row: x => x },
  Shop: { noun: ['item', 'items'], sub: () => 'Collect at the venue store, or by delivery', sorts: [['Recommended', () => 0], CHEAP], type: e => e.k, get: () => SHOP, grid: 1, row: e => looks() ? goods(e) : '<button class="h5-row" ' + say('Shop item opens here') + '><span class="h2-pic"><span class="h2-lot c-inverse">' + I(e.i, 30) + '</span></span><span class="h5-rt"><span class="h2-t">' + e.t + '</span><span class="h2-s">' + e.k + '</span></span><span class="h5-rp">' + H.amt(e.p) + '</span></button>' },
  'Visa package': { page: () => '<div class="h6-pg"><h2>Flights, hotel and visa together</h2><p>One package for people from abroad. The visa is part of it, and the authorities decide on each application.</p><ul>' + [['plane', 'Return flights', 'To and from Saudi Arabia'], ['bed-double', 'A hotel', '4 stars or more, for the whole stay'], ['globe', 'Visa and health insurance', 'Applied for with your booking'], ['ticket', 'Events', 'Add them if you like']].map(([i, t, s]) => '<li><span class="h3-ric">' + I(i) + '</span><div><b>' + t + '</b><small>' + s + '</small></div></li>').join('') + '</ul><p class="h6-nt">Open to seven nationalities for now.</p><button class="btn" data-act="h4_visa">Check my passport</button></div>' },
  'WBK+': { page: () => '<div class="h6-pg"><img src="assets/wbk-plus.png" alt="" width="64" height="64"><h2>More from every night out</h2><ul>' + [['zap', 'Skip queues', 'At selected venues'], ['timer', 'Early access', 'Before tickets open to everyone'], ['gift', 'Member offers', 'On tickets and food']].map(([i, t, s]) => '<li><span class="h3-ric">' + I(i) + '</span><div><b>' + t + '</b><small>' + s + '</small></div></li>').join('') + '</ul><button class="btn" ' + say('WBK+ plans open here') + '>See plans</button></div>' }
};
const SHOP = [{ t: 'EWC 26 team jersey', k: 'Clothing', i: 'shirt', p: 220, d: 'S to XXL', hue: 'brand-6' }, { t: 'EWC 26 cap', k: 'Clothing', i: 'shopping-bag', p: 90, d: 'One size', hue: 'content-info' }, { t: 'Riyadh Season hoodie', k: 'Clothing', i: 'shirt', p: 260, d: 'S to XXL', hue: 'brand-2' }, { t: 'Boulevard World poster set', k: 'Gifts', i: 'gift', p: 75, d: 'Set of 3', hue: 'brand-4' }, { t: 'Wonder Garden plush', k: 'Gifts', i: 'gift', p: 110, d: '30 cm', hue: 'content-positive' }].map(e => Object.assign(e, { id: 's-' + e.t }));   // sizes are SAMPLE
// the new look: a product card, two in a row; with an odd number the first one takes the whole row
const goods = e => '<div class="hx-ev h2-ev h6-it" style="--s:var(--' + (/^content/.test(e.hue) ? '' : 'bg-') + e.hue + ')"><button class="h2-open" ' + say('Shop item opens here') + '><span class="h2-pic">' + H2ART.item(e) + '</span><span class="h6-ib"><span class="h2-t">' + e.t + '</span><span class="h2-s">' + e.d + '</span><b>' + H.amt(e.p) + '</b></span></button>' + H.heart(e)
  + '<button class="h6-add" ' + say(e.d === 'S to XXL' ? 'Sizes open here' : 'Your bag opens here') + ' aria-label="Add ' + esc(e.t) + ' to bag">' + I('plus', 20) + '</button></div>';

// everything in a list after its filters
function data(s = S.h6.s, f = S.h6) {
  const L = LISTS[s]; if (L.page) return { L, all: [], l: [] };
  const inTrip = H.trip() && L.day ? days()[0][2] : null, dl = L.day ? (f === S.h6 ? dayOf()[2] : inTrip) : null;
  const all = L.get().filter(e => !L.day || on(e, inTrip)), l = all.filter(e => (!L.day || on(e, dl)) && (!f.type || L.type(e) === f.type) && (!f.fam || e.fam)).map(e => (typeof e === 'string' ? e : Object.assign({}, e, { _o: first(e, dl) })));
  const so = L.sorts && (L.sorts.find(x => x[0] === f.sort) || L.sorts[0]); if (so) l.sort(so[1]);
  return { L, all, l, dl, so };
}
// for Explore: how many there are now
const count = s => { const L = LISTS[s]; if (!L || L.page) return ''; const n = data(s, {}).l.length; return n ? n + ' ' + L.noun[n === 1 ? 0 : 1] : L.day && H.trip() ? 'None on your dates' : 'Nothing now'; };

const types = d => (d.L.type ? uniq(d.all, d.L.type) : []);
const chip = (a, t, y, x = '') => '<button class="ev-chip' + (y ? ' on' : '') + '" data-act="' + a + '"' + x + '>' + t + '</button>';
const every = L => (L.all ? L.all() : 'All types');
function bar(d) {
  const L = d.L, f = S.h6, out = [], t = types(d); if (L.page || !d.all.length) return '';
  if (L.sorts && L.sorts.length > 1) out.push(chip('h6_pick', d.so[0] + ic('chevD', 14), 0, ' data-k="sort" aria-label="Sort: ' + d.so[0] + '"'));
  if (t.length > 1) out.push(chip('h6_pick', (f.type || every(L)) + ic('chevD', 14), !!f.type, ' data-k="type" aria-label="Type: ' + (f.type || 'All') + '"'));
  if (L.fam) out.push(chip('h6_fam', 'With kids', !!f.fam, ' aria-pressed="' + !!f.fam + '"'));
  if (L.day) days().forEach(([k, n]) => out.push(chip('h6_day', n, (dayOf()[0]) === k, ' data-v="' + k + '" aria-pressed="' + (dayOf()[0] === k) + '"')));
  return out.length ? '<div class="ev-chips h6-bar">' + out.join('') + '</div>' : '';
}
function body(d) {
  const L = d.L, f = S.h6; if (L.page) return L.page();
  if (!d.all.length && L.day && H.trip()) return '<div class="h5-no"><b>No ' + L.noun[1] + ' in ' + H.city() + ', ' + H.who() + '</b><p>Other dates may have more.</p><button class="btn sec" data-act="h2_city">Change dates</button></div>';
  if (!d.all.length) return '<div class="h5-no"><b>No ' + L.noun[1] + ' in ' + H.city() + ' now</b><p>We can tell you when something is on.</p><button class="btn sec" data-act="h6_bell" aria-pressed="' + !!f.bell + '">' + (f.bell ? 'We’ll let you know' : 'Notify me') + '</button></div>';
  if (!d.l.length) return '<div class="h5-no"><b>Nothing matches</b><p>There ' + (d.all.length === 1 ? 'is 1' : 'are ' + d.all.length) + ' without these filters.</p><button class="btn sec" data-act="h6_clear">Clear filters</button></div>';
  const n = d.l.length, fil = f.type || f.fam || f.day;
  if (looks()) return (L.top ? L.top() : '') + (L.sub || fil ? '<div class="h6-n"><p><small>' + (L.sub ? L.sub() : '') + '</small></p>' + (fil ? '<button data-act="h6_clear">Clear filters</button>' : '') + '</div>' : '') + '<div class="' + (L.grid ? 'h6-shop' : L.cards || ['Experiences', 'Concerts', 'Theater', 'Sports', 'Seasons and zones'].includes(S.h6.s) ? 'h6-cards' : 'h5-rows') + '">' + d.l.map(e => L.row(e, d.dl)).join('') + '</div>';   // the count is in the header
  return (L.top ? L.top() : '') + '<div class="h6-n"><p aria-live="polite">' + n + ' ' + L.noun[n === 1 ? 0 : 1] + (L.sub ? '<small>' + L.sub() + '</small>' : '') + '</p>' + (fil ? '<button data-act="h6_clear">Clear filters</button>' : '') + '</div><div class="' + (L.cards ? 'h6-cards' : 'h5-rows') + '">' + d.l.map(e => L.row(e, d.dl)).join('') + '</div>';
}
// ---------- the header in the new look: the service's own colour, icon and picture. It scrolls away; its name, icon and colour stay in the bar at the top and the chips stick under it ----------
const looks = () => !!window.H2LOOK && H2LOOK.on();
const BRAND = { 'What’s on': ['all', 'ticket'], Concerts: ['concert'], Theater: ['show'], Sports: ['sport'], Experiences: ['exp'], 'Seasons and zones': ['zone'], Restaurants: ['food'], Hotels: ['hotel'], Flights: ['flight'], Auctions: ['lot'], 'Event and stay': ['stay', 'bed-double'], 'Weekend away': ['away', 'plane'], Shop: ['shop'], 'Visa package': ['visa'], 'WBK+': ['plus'] };
const icon = s => (H.icon && H.icon(s)) || I((BRAND[s] || [])[1] || 'ticket', 24);
const tally = d => { const L = d.L, n = d.l.length; return L.page ? { 'Visa package': 'For visitors from abroad', 'WBK+': 'Webook’s membership' }[S.h6.s] || '' : !d.all.length ? '' : n + ' ' + L.noun[n === 1 ? 0 : 1]; };
const full = () => { const d = data(), b = bar(d), s = S.h6.s; return '<div class="dsc-hdr h5-hdr h6-hdr lk' + (b ? ' two' : '') + '" data-s="' + s + '"><div class="dsc-nav"><button class="bi" data-act="h6_back" aria-label="Back">' + ic('back', 20) + '</button><span class="h5-ttl" aria-hidden="true"><i>' + icon(s) + '</i><b>' + s + '</b></span>' + city() + '</div></div>'
  + '<div class="body h5-body h6-body lk' + (b ? ' two' : '') + '"><div class="h6-top" data-s="' + s + '">' + H2ART.draw((BRAND[s] || [])[0]) + '<div class="h6-id"><i>' + icon(s) + '</i><div><h1>' + s + '</h1><p aria-live="polite">' + tally(d) + '</p></div></div></div>' + b + '<div class="h6-list">' + body(d) + '</div></div>' + TABBAR('Explore'); };
const city = () => '<button class="h6-city" data-act="h2_city" aria-label="' + H.city() + ', ' + H.who() + '. Change">' + I('map-pin', 18) + '<span class="h4-hd"><b>' + H.city() + '</b><small>' + H.who() + '</small></span>' + ic('chevD', 14) + '</button>';
// iPhone: the clock area (js/status-tint.js) takes the colour of the open list
{ const d = window.draw; window.draw = function () { const r = d.apply(this, arguments), t = looks() && document.querySelector('#screen .h6-top'), c = t && getComputedStyle(t).getPropertyValue('--s').trim(); if (c) document.body.style.setProperty('--sb', 'color-mix(in srgb,' + c + ' 12%,var(--bg-primary))'); else document.body.style.removeProperty('--sb'); return r; }; }
// how far the header has scrolled away
function fold(x) {
  const h = document.querySelector('#screen .h6-hdr.lk'), t = x && x.querySelector('.h6-top'); if (!h || !t) return;
  const y = Math.max(0, x.scrollTop), k = x.querySelector('.h6-bar'), end = t.offsetHeight - 110 - (k ? 48 : 0);
  h.style.setProperty('--o', Math.min(1, Math.max(0, (y - 24) / (end - 24))).toFixed(3)); t.style.setProperty('--f', Math.min(1, y / 44).toFixed(3)); h.classList.toggle('st', y >= end - 14); h.classList.toggle('low', !!k && y >= end - 1);
}
document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('h6-body')) fold(e.target); }, true);
const page = () => { if (looks()) { const y = S.h6.y; setTimeout(() => { const x = document.querySelector('#screen .h6-body'); if (x) { if (y) x.scrollTop = y; fold(x); } }, 0); return full(); }
  const d = data(), b = bar(d);
  const y = S.h6.y; if (y) setTimeout(() => { const x = document.querySelector('#screen .h6-body'); if (x) x.scrollTop = y; }, 0);   // back from an event: the same place in the list
  return '<div class="dsc-hdr h5-hdr h6-hdr' + (b ? ' two' : '') + '"><div class="dsc-nav"><button class="bi" data-act="h6_back" aria-label="Back">' + ic('back', 20) + '</button><span class="h5-ttl"><b>' + S.h6.s + '</b></span><button class="h6-city" data-act="h2_city" aria-label="' + H.city() + ', ' + H.who() + '. Change">' + I('map-pin', 18) + '<span class="h4-hd"><b>' + H.city() + '</b><small>' + H.who() + '</small></span>' + ic('chevD', 14) + '</button></div>' + b + '</div><div class="body h5-body h6-body' + (b ? ' two' : '') + '">' + body(d) + '</div>' + TABBAR('Explore'); };

// change a filter: only the chips and the list are drawn again, so the chips keep their scroll place
function paint(sel) {
  if (looks()) { const d = data(), b = document.querySelector('#screen .h6-body.lk'); if (!b) return; const o = b.querySelector('.h6-bar'), x = o ? o.scrollLeft : 0, top = b.querySelector('.h6-top');
    if (o) o.outerHTML = bar(d); const n = b.querySelector('.h6-bar'); if (n) n.scrollLeft = x; b.querySelector('.h6-list').innerHTML = body(d); top.querySelector('p').textContent = tally(d);
    b.scrollTop = S.h6.y = Math.min(b.scrollTop, Math.max(0, top.offsetHeight - 158)); fold(b); const t = sel && b.querySelector(sel); if (t) t.focus({ preventScroll: true }); return; }   // the list starts again right under the chips
  const d = data(), h = document.querySelector('#screen .h6-hdr'), b = document.querySelector('#screen .h6-body'); if (!h || !b) return; const o = h.querySelector('.h6-bar'), x = o ? o.scrollLeft : 0; if (o) o.outerHTML = bar(d); const n = h.querySelector('.h6-bar'); if (n) n.scrollLeft = x; b.innerHTML = body(d); b.scrollTop = 0; S.h6.y = 0; const t = sel && h.querySelector(sel); if (t) t.focus({ preventScroll: true }); }

// sort and type sheets: a tap picks and closes
SHEETS.h6pick = () => { const k = S.h6k, d = data(), l = k === 'sort' ? d.L.sorts.map(x => x[0]) : [every(d.L)].concat(types(d)), cur = k === 'sort' ? d.so[0] : S.h6.type || every(d.L), name = k === 'sort' ? 'Sort by' : every(d.L) === 'All airlines' ? 'Airline' : 'Type';
  return '<div class="drawer"><div class="dh"><div class="h22">' + name + '</div>' + bi('close', 'sheetx') + '</div><div class="db"><div class="cf-rows h2-cities" role="radiogroup" aria-label="' + name + '">' + l.map(t => '<button class="cf-row" role="radio" aria-checked="' + (t === cur) + '" data-act="h6_set" data-v="' + esc(t) + '"><span class="tx"><b>' + t + '</b></span><span class="rad' + (t === cur ? ' on' : '') + '">' + (t === cur ? ic('check', 16) : '') + '</span></button>').join('') + '</div></div></div>'; };

// opening something from the list: remember the place (a filter change starts at the top again)
document.addEventListener('click', e => { const b = e.target.closest('#screen .h6-body'); if (b && S.h6) S.h6.y = b.scrollTop; }, true);

window.H2LIST = {
  use: h => { H = h; }, page, count, has: s => !!LISTS[s],
  open(s, set) { const sc = document.querySelector('#screen .body'); if (!S.h2x) homeY = sc ? sc.scrollTop : 0; const from = S.h2x === 'list' ? S.h6.from : S.h2x || 0; S.h6 = Object.assign({ s, from, y: 0 }, set); S.h2x = 'list'; S.sheet = null; S.screen = 'discover'; draw(); const b = document.querySelector('#screen .body'); if (b) b.scrollTop = 0; },
  act(a, el) {
    if (!/^h6_/.test(a)) return false; const d = el ? el.dataset : {};
    if (a === 'h6_open') { this.open(d.s, d.type || d.day ? { type: d.type, day: d.day, pick: d.day } : null); return true; }
    if (!S.h6) return false;
    if (a === 'h6_back') { const f = S.h6.from; S.h2x = f; draw(); const b = document.querySelector('#screen .body'); if (b) b.scrollTop = f ? 0 : homeY; return true; }   // Home opens where it was left
    if (a === 'h6_day') { S.h6.day = d.v; paint('[data-act="h6_day"][data-v="' + d.v + '"]'); return true; }
    if (a === 'h6_fam') { S.h6.fam = !S.h6.fam; paint('[data-act="h6_fam"]'); return true; }
    if (a === 'h6_clear') { Object.assign(S.h6, { day: '', type: '', fam: false }); paint(); return true; }
    if (a === 'h6_pick') { S.h6k = d.k; S.sheet = 'h6pick'; draw(); return true; }
    if (a === 'h6_set') { if (S.h6k === 'sort') S.h6.sort = d.v; else S.h6.type = /^All /.test(d.v) ? '' : d.v; S.h6.y = 0; S.sheet = null; draw(); const b = document.querySelector('#screen .h6-body'); if (b) b.scrollTop = 0; return true; }
    if (a === 'h6_bell') { S.h6.bell = !S.h6.bell; paint(); toast(S.h6.bell ? 'We’ll tell you when something is on' : 'Alert turned off'); return true; }
    return false;
  }
};
})();
