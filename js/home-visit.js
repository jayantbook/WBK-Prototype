/* Homepage V2, step 3: Visiting (plan: Docs/Roadmaps/homepage-v2.md, sections 4 and 6). Styles: css/home-visit.css
   "Visiting" means away from home, from another Saudi city or from abroad. The person says so in the city and dates sheet; nothing is guessed
   from language or nationality, and the passport is only asked for in the visa check.
     plan  the trip has not started: events on the chosen dates, event and stay, getting here
     here  the trip has started: close to the local home, without flights and visa
   This file keeps the trip and draws the sheet, the hotel, flight and event-and-stay cards, the visa check and the Arabic address.
   js/home-v2.js places them; js/home-stage.js asks for the trip to fit the booking card. With a Stage picked, the dates follow that booking.
   Link: ?home=v2&mode=visiting&trip=plan|here (or &from=2027-01-03&to=2027-01-07), &origin=Cairo.
   SAMPLE: every hotel, flight, time, price and distance. Visa: the seven passports are the ones on webook.com/e-visa in Dec 2026. */
(function () {
'use strict';
if (typeof SHEETS === 'undefined') return;
const q = new URLSearchParams(location.search), DAY = 864e5;
// where people come from: abroad, flight minutes and return price to Riyadh and Jeddah
const FROM = { Riyadh: [0, 105, 420], Jeddah: [0, 105, 420], Dammam: [0, 75, 360], Cairo: [1, 160, 1150], Dubai: [1, 115, 890], Mumbai: [1, 255, 1480], London: [1, 390, 2350] };
const DEF = { plan: [7, 11], here: [-1, 3] };
const iso = o => { const d = new Date(TODAY0); d.setDate(d.getDate() + o); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const off = s => { const d = new Date(s + 'T00:00:00'); return isNaN(d) ? null : Math.round((d - TODAY0) / DAY); };
let mode = q.get('mode') === 'visiting' ? 'visiting' : 'living', origin = FROM[q.get('origin')] ? q.get('origin') : 'Cairo';
let range = (DEF[q.get('trip')] || DEF.plan).slice();
if (q.get('from') && q.get('to')) { const a = off(q.get('from')), b = off(q.get('to')); if (a != null && b != null && b > a && b >= 0) range = [a, b]; }
let H = null;   // helpers and the city, handed over by home-v2.js

const simOff = () => (window.H2STAGE ? H2STAGE.simOff() : null);
const from = c => (origin === c ? (c === 'Riyadh' ? 'Jeddah' : 'Riyadh') : origin);
function now() {
  if (mode !== 'visiting' || !H) return null;
  const s = simOff(), [a, b] = s == null ? range : [s - 1, s + 3]; if (b < 0) return null;   // the trip is over: the local home
  const o = from(H.city());
  return { from: a, to: b, nights: b - a, plan: a > 0, here: a <= 0, city: H.city(), origin: o, abroad: !!FROM[o][0], hotel: hotels()[0] };
}
const D = o => dayAt(o)[1], W = o => { const d = new Date(TODAY0); d.setDate(d.getDate() + o); return WDN[d.getDay()] + ' ' + D(o); };
const span = (a, b) => { const x = D(a).split(' '), y = D(b).split(' '); return x[1] === y[1] ? x[0] + '–' + y[0] + ' ' + y[1] : D(a) + ' – ' + D(b); };
const I = (n, s = 20) => '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (LUCIDE[n] || '') + '</svg>';
const nightsT = n => n + (n === 1 ? ' night' : ' nights');

// ---------- SAMPLE hotels: name, stars, rating, price a night, km from the place people are here for ----------
const HOTELS = {
  Riyadh: [['Olaya Suites', 4, 4.5, 480, 3.5, 'info-strong'], ['Boulevard Stay', 4, 4.4, 540, 1.2, 'brand-2'], ['KAFD Rooms', 4, 4.3, 390, 4.8, 'positive-strong'], ['Diriyah Courtyard', 5, 4.8, 920, 11, 'brand-6']],
  Jeddah: [['Corniche View Hotel', 5, 4.7, 760, 2.4, 'info-strong'], ['Al Hamra Suites', 4, 4.4, 430, 3.1, 'brand-2'], ['Balad Guest House', 4, 4.6, 390, 5.5, 'brand-6']]
};
const hotels = c => HOTELS[c || (H && H.city()) || 'Riyadh'].map(([t, stars, rate, p, km, hue]) => ({ kind: 'hotel', id: 'h-' + t, t, stars, rate, p, km, hue }));
const rate = h => '<span class="h2-s h2-rate">' + wi('star', 14) + '<b>' + h.rate + '</b> · ' + h.stars + '-star</span>';
// SAMPLE: reviews, what comes with the room, free to cancel or not
const MORE = { 'Olaya Suites': [1240, ['food', 'wifi', 'gym'], 1], 'Boulevard Stay': [860, ['pool', 'wifi', 'park'], 1], 'KAFD Rooms': [412, ['wifi', 'gym'], 0], 'Diriyah Courtyard': [530, ['food', 'pool', 'spa'], 1], 'Corniche View Hotel': [1905, ['sea', 'pool', 'food'], 1], 'Al Hamra Suites': [640, ['wifi', 'park'], 0], 'Balad Guest House': [388, ['food', 'wifi'], 1] };
const PI = { food: ['Breakfast', '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10.500h1.500a2.500 2.500 0 0 1 0 5H16M8 3v3M12 3v3"/>'], wifi: ['Free Wi-Fi', '<path d="M2.500 9a14 14 0 0 1 19 0M5.800 12.500a9 9 0 0 1 12.400 0M9 16a4.500 4.500 0 0 1 6 0M12 19.500h.01"/>'], pool: ['Pool', '<path d="M3 17c1.500 0 1.500 1 3 1s1.500-1 3-1 1.500 1 3 1 1.500-1 3-1 1.500 1 3 1 1.500-1 3-1M8 14V5.500A2.500 2.500 0 0 1 13 5.500M16 14V5.500a2.500 2.500 0 0 1 2.500-2.500M8 10h8"/>'], gym: ['Gym', '<path d="M7 7v10M4 9v6M17 7v10M20 9v6M7 12h10"/>'], park: ['Parking', '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 16V8h3a2.500 2.500 0 0 1 0 5h-3"/>'], spa: ['Spa', '<path d="M12 20c-5 0-8-3-9-8 3 0 5 1 6.500 2.500C9.500 10 10.500 6.500 12 4c1.500 2.500 2.500 6 2.500 10.500C16 13 18 12 21 12c-1 5-4 8-9 8z"/>'], sea: ['Sea view', '<path d="M3 15c1.500 0 1.500 1 3 1s1.500-1 3-1 1.500 1 3 1 1.500-1 3-1 1.500 1 3 1 1.500-1 3-1M3 19.500c1.500 0 1.500 1 3 1s1.500-1 3-1 1.500 1 3 1 1.500-1 3-1 1.500 1 3 1 1.500-1 3-1M7 11a5 5 0 0 1 10 0M12 2.500V4M4.500 5.500l1 1M19.500 5.500l-1 1"/>'] };
const pi = (d, s = 16) => '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const word = r => (r >= 4.7 ? 'Excellent' : r >= 4.4 ? 'Very good' : 'Good'), ride = km => Math.max(3, Math.round(km * 2 + 1));
// the new look: the place and what guests think on top, how far it is, what is included, then cancelling and the price. n: nights of the trip, 0 when there is no trip
const hotelNew = (h, n, place) => { const [rev, inc, free] = MORE[h.t] || [0, [], 0];
  return '<div class="hx-ev h2-ev k-hotel n"><button class="h2-open" data-act="tabtoast" data-m="Hotel page opens here"><span class="h2-pic">' + H2ART.hotel(h) + '<span class="h4-rv">' + wi('star', 14) + '<b>' + h.rate + '</b>' + word(h.rate) + '<small>(' + rev.toLocaleString('en') + ')</small></span></span>'
    + '<span class="h4-hb"><span class="h4-hn"><b>' + h.t + '</b><small>' + h.stars + '-star</small></span><span class="h4-km">' + I('map-pin', 16) + h.km + ' km from ' + place + ' · ' + ride(h.km) + ' min by car</span>'
    + '<span class="h4-in2">' + inc.map(k => '<span>' + pi(PI[k][1]) + PI[k][0] + '</span>').join('') + '</span>'
    + '<span class="h4-hf"><span class="' + (free ? 'ok' : '') + '">' + (free ? ic('check', 14) + 'Free to cancel' : 'Can’t be cancelled') + '</span><span class="h4-hp"><span>' + H.amt(h.p) + '<small>a night</small></span>' + (n > 1 ? '<small>' + H.amt(h.p * n) + ' for ' + nightsT(n) + '</small>' : '') + '</span></span></span></button>' + (H.heart ? H.heart(h) : '') + '</div>'; };
const hotelCard = (h, n, place) => window.H2LOOK && H2LOOK.on() ? hotelNew(h, n, place) : '<div class="hx-ev h2-ev k-hotel"><button class="h2-open" data-act="tabtoast" data-m="Hotel page opens here"><span class="hx-img h2-pic">' + H.pic(h) + '</span><span class="h2-t">' + h.t + '</span>' + rate(h) + '<span class="h2-s">' + h.km + ' km from ' + place + '</span><span class="h2-p"><small>' + nightsT(n) + '</small>' + H.amt(h.p * n) + '</span></button></div>';

// ---------- SAMPLE flights ----------
const FL = [['8:10 AM', '7:40 PM', 1], ['1:35 PM', '10:15 PM', .86, 'Cheapest'], ['6:20 PM', '4:05 PM', 1.08]];
const hm = m => Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm';
// airlines on each route, SAMPLE: the flight with the same place in FL. [name, colour, checked bag in the price]. No logos yet: a tile with the airline's code
const AIR = { SV: ['Saudia', 'positive-strong', 1], XY: ['flynas', 'brand-4', 0], F3: ['flyadeal', 'brand-2', 0], MS: ['EgyptAir', 'info-strong', 1], EK: ['Emirates', 'negative-strong', 1], FZ: ['flydubai', 'brand-6', 0], AI: ['Air India', 'negative-strong', 1], '6E': ['IndiGo', 'info-strong', 0], BA: ['British Airways', 'info-strong', 1] };
const ROUTE = { Riyadh: ['SV', 'F3', 'XY'], Jeddah: ['SV', 'F3', 'XY'], Dammam: ['SV', 'XY', 'F3'], Cairo: ['SV', 'XY', 'MS'], Dubai: ['SV', 'FZ', 'EK'], Mumbai: ['SV', '6E', 'AI'], London: ['BA', 'SV', 'SV'] };
// airport and hours from UTC in winter, so arrivals are in local time
const PORT = { Riyadh: ['RUH', 3], Jeddah: ['JED', 3], Dammam: ['DMM', 3], Cairo: ['CAI', 2], Dubai: ['DXB', 4], Mumbai: ['BOM', 5.5], London: ['LHR', 0] };
const air = (o, i) => { const c = ROUTE[o][i]; return { c, n: AIR[c][0], hue: AIR[c][1], bag: AIR[c][2], no: c + ' ' + (300 + o.length * 41 + i * 118) }; };
const arrive = (time, m, a, b) => { const x = /(\d+):(\d+) (AM|PM)/.exec(time), v = (+x[1] % 12 + (x[3] === 'PM' ? 12 : 0)) * 60 + +x[2] + m + (PORT[b][1] - PORT[a][1]) * 60, t = (v + 1440) % 1440, h = Math.floor(t / 60); return (h % 12 || 12) + ':' + String(t % 60).padStart(2, '0') + (h >= 12 ? ' PM' : ' AM') + (v >= 1440 ? '<sup>+1</sup>' : ''); };
const fly = o => FL.map(([d, b, k, tag], i) => ({ d, b, tag, air: air(o, i), p: Math.round(FROM[o][2] * k / 10) * 10, m: FROM[o][1] }));
const BAG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="7" width="12" height="13" rx="2.500"/><path d="M9.500 7V4.500A1.500 1.500 0 0 1 11 3h2a1.500 1.500 0 0 1 1.500 1.500V7M10 11v5M14 11v5M8.500 20v1M15.500 20v1"/></svg>';
// the new look: who flies, when you leave and land, then the way back in one line, the bag and the price
const flightNew = (f, t, c) => { const o = t.origin, a = f.air, out = arrive(f.d, f.m, o, c), back = arrive(f.b, f.m, c, o), txt = s => s.replace('<sup>+1</sup>', ' the next day'), end = (time, city, e) => '<span class="h4-pt' + (e ? ' e' : '') + '"><b>' + time.replace(/ (AM|PM)/, '<i>$1</i>') + '</b><span>' + city + '<small>' + PORT[city][0] + '</small></span></span>';
  return '<div class="hx-ev h2-ev k-flight n"><button class="h2-open h4-fl n" data-act="tabtoast" data-m="Flight details open here" aria-label="' + a.n + ', ' + o + ' to ' + c + '. Out ' + W(t.from) + ' ' + f.d + ', lands ' + txt(out) + '. Back ' + W(t.to) + ' ' + f.b + ', lands ' + txt(back) + '. Direct. ' + (a.bag ? '23 kg bag included' : 'Cabin bag only') + '. Return ' + f.p + ' riyals per person">'
    + '<span class="h4-al"><i style="--c:var(--bg-' + a.hue + ')">' + a.c + '</i><span><b>' + a.n + '</b><small>' + a.no + ' · Economy</small></span>' + (f.tag ? '<em>' + f.tag + '</em>' : '') + '</span>'
    + '<span class="h4-dt">' + W(t.from) + '</span><span class="h4-go">' + end(f.d, o) + '<span class="h4-ln"><small>' + hm(f.m) + '</small><i>' + I('plane', 16) + '</i><small>Direct</small></span>' + end(out, c, 1) + '</span>'
    + '<span class="h4-bk"><small>Back</small><span>' + W(t.to) + '</span><b>' + f.b + ' – ' + back + '</b></span>'
    + '<span class="h2-p"><span class="h4-bg">' + BAG + (a.bag ? '23 kg bag' : 'Cabin bag only') + '</span><span class="h4-pr"><small>Return, per person</small>' + H.amt(f.p) + '</span></span></button></div>'; };
const flightCard = (f, t, c) => window.H2LOOK && H2LOOK.on() ? flightNew(f, t, c) : '<div class="hx-ev h2-ev k-flight"><button class="h2-open h4-fl" data-act="tabtoast" data-m="Flight details open here" aria-label="' + t.origin + ' to ' + c + ', ' + W(t.from) + ' at ' + f.d + ', return ' + f.p + ' riyals"><span class="h4-ft"><span>Direct · ' + hm(f.m) + '</span>' + (f.tag ? '<em>' + f.tag + '</em>' : '') + '</span><span class="h4-rt"><b>' + t.origin + '</b><i>' + I('plane', 18) + '</i><b>' + c + '</b></span>'
  + '<span class="h4-lg"><small>Out</small>' + W(t.from) + ', ' + f.d + '</span><span class="h4-lg"><small>Back</small>' + W(t.to) + ', ' + f.b + '</span><span class="h2-p"><small>Return, per person</small>' + H.amt(f.p) + '</span></button></div>';

// ---------- event and stay: one event, one hotel, one total for two people ----------
let packs = {};
function pack(e, h, a, b, flight, place) {
  const n = b - a, id = (flight ? 'w' : 'p') + e.id, parts = [['2 tickets', H.name(e) + ', ' + H.when(e, [a, b]), e.p * 2, 'Not refundable'], [nightsT(n), h.t + ', ' + h.stars + '-star, ' + span(a, b), h.p * n, 'Free to cancel until 2 days before']];
  if (flight) parts.push(['2 return flights', flight.origin + ' to ' + flight.to, flight.p * 2, 'Change for a fee']);
  return packs[id] = { a, b, id, e, h, n, flight, parts, total: parts.reduce((x, p) => x + p[2], 0), when: H.when(e, [a, b]) };
}
const off0 = k => { const a = k.a, b = k.b; for (let o = Math.max(0, a); o <= b; o++) if (o >= k.e.from && o <= (k.e.to == null ? k.e.from : k.e.to)) return o; return k.e.from; };
// the new look: the event with the hotel (and the plane) on its picture, then each part of the package on its own line and one total
const packNew = k => { const e = k.e, o = off0(k), wd = dayAt(o), part = (i, b, t) => '<li>' + pi(i, 18) + '<span><b>' + b + '</b>' + t + '</span></li>', T0 = '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v10"/>';
  return '<div class="hx-ev h2-ev k-pack n"><button class="h2-open" data-act="h4_pack" data-id="' + k.id + '"><span class="h2-pic">' + (H2ART.of(e) || H.pic(e)) + '<span class="h4-tl" aria-hidden="true">' + (k.flight ? '<i class="pl">' + I('plane', 24) + '</i>' : '') + '<i>' + H2ART.hotel(k.h) + '</i></span></span>'
    + '<span class="h4-hb"><span class="h8-who"><span class="h8-cal"><small>' + wd[0].slice(0, 3) + '</small><b>' + wd[1].split(' ')[0] + '</b><small>' + wd[1].split(' ')[1] + '</small></span><span><span class="h2-t">' + H.name(e) + '</span><span class="h4-km">' + I('map-pin', 16) + '<span>' + e.at + '</span></span></span></span>'
    + '<ul class="h4-pl">' + part(T0, '2 tickets', e.time ? e.time : 'Open ' + e.open[0] + ' to ' + e.open[1]) + part(LUCIDE['bed-double'], nightsT(k.n), k.h.t + ', ' + k.h.stars + '-star') + (k.flight ? part(LUCIDE.plane, 'Return flights', k.flight.origin + ' to ' + k.flight.to + ', ' + air(k.flight.to, 0).n) : '') + '</ul>'
    + '<span class="h4-hf"><span><small>' + span(k.a, k.b) + '</small><b>For 2 people</b></span><span class="h4-hp"><span><small>Total</small>' + H.amt(k.total) + '</span><small>' + H.amt(Math.round(k.total / 2)) + ' each</small></span></span></span></button></div>'; };
const packCard = k => window.H2LOOK && H2LOOK.on() ? packNew(k) : '<div class="hx-ev h2-ev k-pack"><button class="h2-open" data-act="h4_pack" data-id="' + k.id + '"><span class="hx-img h2-pic">' + H.pic(k.e) + '<span class="h4-in" style="--c:var(--bg-' + k.h.hue + ')" aria-hidden="true">' + I('bed-double', 18) + '</span></span><span class="h2-w">' + k.when + '</span><span class="h2-t">' + H.name(k.e) + '</span><span class="h2-s">2 tickets, ' + nightsT(k.n) + ' at ' + k.h.t + (k.flight ? '</span><span class="h2-s">Return flights to ' + k.flight.to : '') + '</span><span class="h2-p"><small>Total for 2</small>' + H.amt(k.total) + '</span></button></div>';
SHEETS.h4pack = () => { const k = packs[S.h4pk]; if (!k) return '';
  return '<div class="drawer"><div class="dh"><div><div class="h22">' + (k.flight ? 'Weekend away' : 'Event and stay') + '</div></div>' + bi('close', 'sheetx') + '</div><div class="db h4-db"><ul class="h4-parts">' + k.parts.map(([t, s, p, r]) => '<li><div><b>' + t + '</b>' + H.amt(p) + '</div><p>' + s + '</p><small>' + r + '</small></li>').join('') + '</ul><div class="h4-tot"><span>Total for 2 people<small>Fees and VAT included</small></span>' + H.amt(k.total) + '</div></div><div class="fdock">' + dockBtn('Continue', 'h4_cont') + '</div></div>'; };

// ---------- visa check ----------
const PASS = ['India', 'Egypt', 'Jordan', 'Pakistan', 'Bangladesh', 'Indonesia', 'Mexico', 'Another passport'];
let pass = null;
const visaBody = () => '<p class="h4-p">Choose the passport you will travel with.</p><div class="ev-chips h4-chips" role="radiogroup" aria-label="Passport">' + PASS.map(p => '<button class="ev-chip' + (p === pass ? ' on' : '') + '" role="radio" aria-checked="' + (p === pass) + '" data-act="h4_pass" data-p="' + p + '">' + p + '</button>').join('') + '</div>'
  + '<div aria-live="polite">' + (!pass ? '' : pass !== 'Another passport' ? '<div class="h4-res ok"><b>' + ic('check', 16) + 'You can apply with the visa package</b><p>It includes return flights, a hotel with 4 stars or more, the visa and health insurance. The authorities decide on each application.</p></div>' : '<div class="h4-res"><b>The visa package isn’t open to this passport yet</b><p>You may need another visa, or none at all. Check the official Visit Saudi site before you book.</p></div>') + '</div>';
const visaFoot = () => dockBtn(!pass ? 'Choose a passport' : pass !== 'Another passport' ? 'See visa packages' : 'Check the official site', 'h4_visago', { dis: !pass });
SHEETS.h4visa = () => '<div class="drawer"><div class="dh"><div class="h22">Do you need a visa?</div>' + bi('close', 'sheetx') + '</div><div class="db h4-db">' + visaBody() + '</div><div class="fdock">' + visaFoot() + '</div></div>';
const visaRow = () => '<button class="h3-row h4-visa" data-act="h4_visa"><span class="h3-ric">' + I('globe') + '</span><span class="h3-rt"><b>Do you need a visa?</b><small>Check the visa package for your passport</small></span>' + ic('chevR', 16) + '</button>';

// ---------- the venue's address in Arabic, to show a driver ----------
const AR = { 'Esports World Cup Arena': 'ملعب كأس العالم للرياضات الإلكترونية، الرياض', 'The Warehouse': 'ذا ويرهاوس، حي جاكس، الدرعية، الرياض' };
SHEETS.h4addr = () => { const a = S.h4ad || {}; return '<div class="drawer"><div class="dh"><div class="h22">Show this to your driver</div>' + bi('close', 'sheetx') + '</div><div class="db h4-db"><p class="h4-ar" dir="rtl" lang="ar">' + (AR[a.place] || '') + '</p><p class="h4-p">' + a.venue + '</p></div><div class="fdock"><button class="btn" data-act="u_maps" data-q="' + a.venue + '">Open in Maps</button></div></div>'; };

// ---------- city and dates sheet. Changes stay in the sheet until the button is tapped ----------
let dr = null;
const chips = (label, list, cur, k) => '<h3 class="h4-l">' + label + '</h3><div class="ev-chips h4-chips" role="radiogroup" data-k="' + k + '" aria-label="' + label + '">' + list.map(c => '<button class="ev-chip' + (c === cur ? ' on' : '') + '" role="radio" aria-checked="' + (c === cur) + '" data-act="h4_set" data-k="' + k + '" data-v="' + c + '">' + c + '</button>').join('') + '</div>';
// the trip in one line, then one month at a time (the day cells are the date sheet's, js/venue.js vcal). It opens on the month the trip starts in
const LAST = 90, monthOf = o => { const d = new Date(TODAY0); d.setDate(d.getDate() + o); return (d.getFullYear() - TODAY0.getFullYear()) * 12 + d.getMonth() - TODAY0.getMonth(); };
function calendar() {
  if (dr.mo == null) dr.mo = Math.max(0, monthOf(dr.a == null ? 0 : dr.a));
  const y = TODAY0.getFullYear(), m = TODAY0.getMonth() + dr.mo, first = new Date(y, m, 1), n = new Date(y, m + 1, 0).getDate(), max = monthOf(LAST), min = Math.min(0, dr.a == null ? 0 : dr.a); let c = '<span></span>'.repeat(first.getDay());
  for (let i = 1; i <= n; i++) { const o = Math.round((new Date(y, m, i) - TODAY0) / DAY), bad = o < min || o > LAST, s = o === dr.a, e = o === dr.b, mid = dr.b != null && o > dr.a && o < dr.b;
    c += bad ? '<span class="cd off">' + i + '</span>' : '<button class="cd' + (s || e ? ' on' : '') + (mid ? ' mid' : '') + (s && dr.b != null ? ' st' : '') + (e ? ' en' : '') + (o === 0 ? ' now' : '') + '" data-act="h4_date" data-o="' + o + '" aria-pressed="' + (s || e || mid) + '" aria-label="' + (o === 0 ? 'Today, ' : '') + W(o) + '">' + i + '</button>'; }
  const end = (k, v, e) => '<span class="' + (e ? 'e' : '') + (v ? '' : ' none') + '"><small>' + k + '</small><b>' + (v || 'Pick a day') + '</b></span>', mb = (d, t, dis) => '<button class="bi" data-act="h4_mo" data-d="' + d + '" aria-label="' + t + '"' + (dis ? ' disabled' : '') + '>' + ic(d < 0 ? 'back' : 'chevR', d < 0 ? 18 : 16) + '</button>';
  return '<div class="h4-tr" aria-live="polite">' + end('Arrive', dr.a == null ? '' : W(dr.a)) + '<i>' + (dr.b == null ? ic('chevR', 14) : nightsT(dr.b - dr.a)) + '</i>' + end('Leave', dr.b == null ? '' : W(dr.b), 1) + '</div>'
    + '<div class="h4-mo">' + mb(-1, 'Previous month', dr.mo < 1) + '<b aria-live="polite">' + first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + '</b>' + mb(1, 'Next month', dr.mo >= max) + '</div>'
    + '<div class="cal-w">' + WDN.map(x => '<span>' + x + '</span>').join('') + '</div><div class="cal-g">' + c + '</div>';
}
const body = () => '<div class="seg" role="group" aria-label="Living here or visiting">' + [['living', 'Living here'], ['visiting', 'Visiting']].map(([k, t]) => '<button class="' + (dr.mode === k ? 'on' : '') + '" aria-pressed="' + (dr.mode === k) + '" data-act="h4_set" data-k="mode" data-v="' + k + '">' + t + '</button>').join('') + '</div>'
  + chips('City', H.cities, dr.city, 'city') + (dr.mode === 'visiting' ? chips('Travelling from', Object.keys(FROM).filter(c => c !== dr.city), dr.origin === dr.city ? from(dr.city) : dr.origin, 'origin')
    + '<h3 class="h4-l">Dates</h3>' + (simOff() != null ? '<p class="h4-p">Set by Stage in the sidebar: ' + span(now0().from, now0().to) + '.</p>' : calendar()) : '');
const now0 = () => { const s = simOff(); return { from: s - 1, to: s + 3 }; };
const foot = () => { const v = dr.mode === 'visiting' && simOff() == null, ok = !v || dr.b != null; return dockBtn(!ok ? 'Pick your last day' : v ? 'Show ' + dr.city + ', ' + span(dr.a, dr.b) : 'Show ' + dr.city, 'h4_apply', { dis: !ok }); };
SHEETS.h2city = () => { if (!dr) open(); return '<div class="drawer h4-city"><div class="dh"><div class="h22">Where are you?</div>' + bi('close', 'sheetx') + '</div><div class="db h4-db">' + body() + '</div><div class="fdock">' + foot() + '</div></div>'; };
// the chosen place in view: the row scrolls sideways
const seeOrigin = () => { const o = document.querySelector('#sheet-wrap .h4-chips[data-k="origin"]'), c = o && o.querySelector('.on'); if (c) o.scrollLeft = c.offsetLeft - o.offsetLeft - (o.clientWidth - c.offsetWidth) / 2; };
const open = () => { setTimeout(seeOrigin, 0); dr = { mode, city: H.city(), origin, a: range[0], b: range[1] }; };
// redraw the sheet's content only: the calendar keeps its scroll position and the sheet does not slide in again
function paint(b, f, sel) { const d = document.querySelector('#sheet-wrap .drawer'); if (!d) return; const x = d.querySelector('.db'), y = x.scrollTop, o0 = x.querySelector('.h4-chips[data-k="origin"]'), ox = o0 ? o0.scrollLeft : 0; x.innerHTML = b; d.querySelector('.fdock').innerHTML = f; x.scrollTop = y; const o1 = x.querySelector('.h4-chips[data-k="origin"]'); if (o1) o1.scrollLeft = ox; const n = sel && d.querySelector(sel); if (n) n.focus({ preventScroll: true }); }

// the address is the share link
function link() {
  const u = new URL(location.href), p = u.searchParams; ['mode', 'trip', 'from', 'to', 'origin'].forEach(k => p.delete(k));
  if (mode === 'visiting') { p.set('mode', 'visiting'); const t = Object.keys(DEF).find(k => DEF[k].join() === range.join()); if (t) p.set('trip', t); else { p.set('from', iso(range[0])); p.set('to', iso(range[1])); } p.set('origin', origin); }
  history.replaceState(null, '', u);
}
let showPick = () => {};
const top = () => { const b = document.querySelector('#screen .body'); if (b) b.scrollTop = 0; };

window.H2TRIP = {
  use: h => { H = h; }, set: (a, b) => { mode = 'visiting'; range = [a, b]; H.reset(); link(); showPick(); }, now, span, W, open, visaRow, hotels, AR, night: nightsT,
  hotelRail: (t, place) => hotels().sort((a, b) => a.km - b.km).map(h => hotelCard(h, t.nights, place)),
  hotelRow: (h, place) => hotelNew(h, now() ? now().nights : 0, place),
  flights: t => fly(t.origin).map(f => flightCard(f, t, H.city())),
  // the Flights list: to the trip's city on its dates; for someone at home, from the city to each place over the next weekend
  list: () => { const t = now(), c = H.city(); if (t) return fly(t.origin).map(f => Object.assign(f, { t, c })); const w = H.weekend(), tt = { origin: c, from: w - 1, to: w + 1 }; return Object.keys(FROM).filter(k => k !== c).map((k, i) => ({ d: FL[i % 3][0], b: FL[i % 3][1], air: air(k, i % 3), p: FROM[k][2], m: FROM[k][1], abroad: FROM[k][0], t: tt, c: k })); },
  flightRow: f => flightCard(f, f.t, f.c),
  firstFlight: t => FL[0][0] + ' · ' + air((now() || {}).origin || 'Cairo', 0).n,
  // events with tickets on these dates, each with another hotel
  packs: (list, t) => list.map((e, i) => { const h = hotels(); return packCard(pack(e, h[i % h.length], t.from, t.to)); }),
  away: (list, a, b, to) => list.map((e, i) => { const h = hotels(to); return packCard(pack(e, h[i % h.length], a, b, { origin: H.city(), to, p: FROM[to][2] })); }),
  act(a, el) {
    if (!/^h4_/.test(a)) return false; const d = el.dataset;
    if (a === 'h4_set') { dr[d.k] = d.v; paint(body(), foot(), '[data-k="' + d.k + '"][data-v="' + d.v + '"]'); if (d.k === 'mode') { document.querySelector('#sheet-wrap .db').scrollTop = 0; seeOrigin(); } return true; }
    if (a === 'h4_mo') { dr.mo += +d.d; paint(body(), foot(), '[data-act="h4_mo"][data-d="' + d.d + '"]:not([disabled])'); return true; }
    if (a === 'h4_date') { const o = +d.o; if (dr.a == null || dr.b != null || o <= dr.a) { dr.a = o; dr.b = null; } else dr.b = o; paint(body(), foot(), '[data-o="' + o + '"]'); return true; }
    if (a === 'h4_apply') { mode = dr.mode; H.setCity(dr.city); if (mode === 'visiting') { origin = dr.origin; if (simOff() == null) range = [dr.a, dr.b]; } dr = null; S.sheet = null; H.reset(); link(); showPick(); if (S.h6) Object.assign(S.h6, { day: '', type: '', y: 0 }); draw(); top(); return true; }
    if (a === 'h4_pack') { S.h4pk = d.id; S.sheet = 'h4pack'; draw(); return true; }
    if (a === 'h4_cont') { const k = packs[S.h4pk]; S.sheet = null; if (!window.H2AI) { draw(); toast('Checkout for the package opens here'); return true; }   // the app's own Review and pay
      const o = off0(k); H2AI.review({ name: k.flight ? 'Weekend away' : 'Event and stay', title: H.name(k.e), e: k.e, o, parts: k.parts.map(([t, s, p, r], i) => ({ t: i ? t : H.name(k.e), s, p, r: [r], code: i === 0 ? 'GA' : i === 1 ? 'HT' : 'FL', n: i ? 0 : 2, each: i ? 0 : k.e.p })) }, 0); return true; }
    if (a === 'h4_visa') { S.sheet = 'h4visa'; draw(); return true; }
    if (a === 'h4_pass') { pass = d.p; paint(visaBody(), visaFoot(), '[data-p="' + d.p + '"]'); return true; }
    if (a === 'h4_visago') { const y = pass !== 'Another passport'; S.sheet = null; draw(); toast(y ? 'Visa packages open here' : 'The official visa site opens here'); return true; }
    if (a === 'h4_addr') { S.h4ad = { place: d.place, venue: d.venue }; S.sheet = 'h4addr'; draw(); return true; }
    if (a === 'h4_go') { const n = document.querySelector('#screen [data-h2="' + d.to + '"]'), b = document.querySelector('#screen .body'); if (n) b.scrollTo({ top: b.scrollTop + n.getBoundingClientRect().top - b.getBoundingClientRect().top - 150, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); return true; }
    return false;
  },
  // sidebar, under the Homepage switch: the same choice as the sheet, one tap away for demos
  control(box) {
    const p = document.createElement('div'); p.className = 'h3-pick h4-pick';
    const seg = (k, l) => '<div class="seg" role="group" aria-label="' + (k === 'm' ? 'Person' : 'Trip') + '">' + l.map(([v, t]) => '<button type="button" data-' + k + '="' + v + '">' + t + '</button>').join('') + '</div>';
    p.innerHTML = '<span class="in-k">Person</span>' + seg('m', [['living', 'Living here'], ['visiting', 'Visiting']]) + seg('t', [['plan', 'Planning'], ['here', 'Here now']]); box.append(p);
    const mark = (k, v) => p.querySelectorAll('[data-' + k + ']').forEach(b => { const y = b.dataset[k] === v; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); });
    showPick = () => { p.hidden = !(window.HOMEV2 && HOMEV2()); mark('m', mode); mark('t', range[0] > 0 ? 'plan' : 'here'); p.querySelectorAll('.seg')[1].hidden = mode !== 'visiting' || simOff() != null; };
    p.addEventListener('click', e => { const b = e.target.closest('button[data-m],button[data-t]'); if (!b) return; if (b.dataset.m) mode = b.dataset.m; else range = DEF[b.dataset.t].slice(); S.h2x = 0; H.reset(); link(); showPick(); draw(); if (['discover', 'uhome'].includes(S.screen)) top(); });
    showPick(); return () => showPick();
  },
  refresh: () => showPick()
};
})();
