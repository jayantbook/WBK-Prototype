/* Homepage V2. Step 1, "Living here", is here; step 3, "Visiting", is js/home-visit.js (plan: Docs/Roadmaps/homepage-v2.md). Styles: css/home-v2.css
   A second version of the home page beside the current one. The current home (app.js discover, upgrades.js uhome) is not changed:
   this file is loaded last, wraps those two screens and the bottom bar, and hands back the current ones while the switch is on Current.
   Switch: sidebar "Homepage" (Current first, the default), saved in wbk.home. Share link: ?home=v2.
   Phones inside the two-phone demos (embed, role, demo) always keep the current home.
   Explore is a view of the home screen (S.h2x), not a screen of its own, so Back, the design switch and the tabs work as they do on home.
   Real events (Six Kings, Tribute Night, Counter-Strike 2, Boulevard World, Wonder Garden) read their names, dates and prices from the
   event pages (RLISTS.EV, EEV, CST). The card for the next booking, after booking and on the event day, is js/home-stage.js (step 2).
   Everything marked SAMPLE is made up for the prototype: dates, prices, free tables, ratings, bids. */
(function () {
'use strict';
if (typeof SCREENS === 'undefined' || typeof S === 'undefined') return;
const q = new URLSearchParams(location.search), KEY = 'wbk.home', CKEY = 'wbk.home.city';
if (q.get('embed') || q.get('role') || q.get('demo')) return;
const load = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
let on = (q.get('home') || load(KEY, 'current')) === 'v2';
const CITIES = ['Riyadh', 'Jeddah'];
let city = CITIES.includes(load(CKEY)) ? load(CKEY) : CITIES[0];
let day = 'today';
const saved = new Set();
const look = () => !!window.H2LOOK && H2LOOK.on();   // the new look (js/home-look.js)
window.HOMEV2 = () => on;

// ---------- dates ----------
const DOW = TODAY0.getDay(), HR = () => new Date().getHours();
const md = o => dayAt(o)[1];                                    // "7 Jan"
const dl = o => (o < 2 ? dayAt(o)[0] : dayAt(o).join(' '));     // "Today", "Tomorrow", "Thu 7 Jan"
const offOf = s => Math.round((new Date(s).setHours(0, 0, 0, 0) - TODAY0) / 864e5);
// the Saudi weekend is Friday and Saturday
const WEEKEND = DOW === 6 ? [0] : [5 - DOW, 6 - DOW];
const DAYSEL = { today: [0], tomorrow: [1], weekend: WEEKEND };
// Visiting: the trip (js/home-visit.js), read again on every draw. TR is null for someone living here. DAYSEL.trip: the days still to come; d<n>: one of them
let TR = null, tday = null;
const syncTrip = () => { TR = window.H2TRIP ? H2TRIP.now() : null; if (!TR) return; DAYSEL.trip = []; for (let o = Math.max(0, TR.from); o <= TR.to; o++) { DAYSEL.trip.push(o); DAYSEL['d' + o] = [o]; } };
const inDay = (e, d) => DAYSEL[d].some(o => o >= e.from && o <= (e.to == null ? e.from : e.to));
// when an event is on, said for the day the person is looking at
const whenOf = (e, d) => {
  if (e.open) { if (d && d !== 'today' && d !== 'd0') return 'Open ' + e.open[0] + ' to ' + e.open[1]; const h = HR(); return h >= (e.oh || 16) ? 'Open until ' + e.open[1] : 'Opens at ' + e.open[0]; }
  const run = e.to != null && e.to !== e.from, at = d ? DAYSEL[d].find(o => o >= e.from && o <= (run ? e.to : e.from)) : Math.max(0, e.from);
  return (at === 0 ? 'Tonight' : dl(at)) + ' · ' + e.time;
};

// ---------- the catalogue ----------
const SK = window.RLISTS && RLISTS.EV.sixkings, skTo = offOf('Dec 30, 2026');
const own = (z, o) => Object.assign({ z, city: 'Riyadh', real: 1 }, o);
const EVTS = [
  SK && { id: 'sixkings', kind: 'sport', cat: 'Tennis', rl: 'sixkings', city: 'Riyadh', real: 1, t: 'Six Kings Slam', img: 'existing/assets/' + SK.poster, from: offOf('Dec 27, 2026'), to: skTo, time: '7:30 PM', at: SK.edp.place, p: SK.from },
  own('cs', { id: 'cs', kind: 'sport', cat: 'Esports', t: EEV.cs.name, img: 'assets/cs2.webp', from: 2, time: EEV.cs.time, at: 'Esports World Cup Arena', p: CST.ga1.price }),
  own('tn', { id: 'tn', kind: 'concert', t: EEV.tn.name, img: 'assets/event-2-dec.png', from: 4, time: '9:00 PM', at: 'The Warehouse, JAX District', p: 250 }),
  own('0', { id: 'blvd', kind: 'zone', t: 'Boulevard World', img: 'assets/event-3.png', from: 0, to: 60, open: ['4:00 PM', '12:00 AM'], at: 'Next to Boulevard City', more: '24 countries and rides', p: 30 }),
  own('6', { id: 'wonder', kind: 'zone', t: EEV[6].name, img: 'assets/event-wonder.webp', from: 0, to: 70, open: ['4:00 PM', '12:00 AM'], at: 'Boulevard City', more: 'Gardens, rides and games', p: 15 }),
  // SAMPLE from here on. Names marked (live) are listed on webook.com in Dec 2026; their dates, times and prices here are samples
  { id: 'racing', kind: 'sport', cat: 'Horse racing', city: 'Riyadh', t: 'Riyadh Racing Season 26/27', img: 'assets/past-1.webp', from: 5, to: 6, time: '3:30 PM', at: 'King Abdulaziz Racecourse', p: 50 },
  { id: 'charlie', kind: 'show', city: 'Riyadh', t: 'Charlie Chonka 2 Returns', img: 'assets/past-5.png', from: 0, to: 24, time: '8:30 PM', at: 'The Groves', lang: 'English', age: '12+', p: 130 },
  { id: 'ommda', kind: 'show', city: 'Riyadh', t: 'Al Ommda', hue: 'brand-6', from: 0, to: 9, time: '9:00 PM', at: 'Bakr Al-Sheddi Theatre', lang: 'Arabic', age: '8+', p: 90 },   // (live)
  { id: 'dirah', kind: 'show', city: 'Riyadh', t: 'Al Dirah Comedy Nights', hue: 'brand-2', from: 1, to: 40, time: '9:30 PM', at: 'AlDirah Park', lang: 'Arabic', age: '15+', p: 75 },   // (live)
  { id: 'romba', kind: 'concert', city: 'Riyadh', t: 'Romba Live', img: 'assets/past-4.webp', from: 5, time: '9:00 PM', at: 'Mohammed Al Ali Theatre', p: 180 },
  { id: 'ramy', kind: 'concert', city: 'Riyadh', t: 'Ramy Sabry Live', hue: 'info-strong', from: 6, time: '9:00 PM', at: 'Mohammed Al Ali Theatre', p: 395 },   // (live)
  { id: 'rabeh', kind: 'concert', city: 'Riyadh', t: 'Rabeh Saqr Night', hue: 'positive-strong', from: 11, time: '9:30 PM', at: 'Abu Bakr Salem Stage', p: 345, tag: 'low' },   // (live)
  { id: 'ayedh', kind: 'concert', city: 'Riyadh', t: 'Ayedh’s Night', hue: 'brand-2', from: 12, time: '9:30 PM', at: 'Abu Bakr Salem Stage', p: 395, tag: 'out' },   // (live) SAMPLE: sold out
  { id: 'm1', kind: 'match', cat: 'Roshn Saudi League', city: 'Riyadh', a: ['Al Hilal', 'HIL', 'info-strong'], b: ['Al Taawoun', 'TAA', 'brand-6'], from: 5, time: '8:30 PM', at: 'Kingdom Arena', p: 60 },
  { id: 'm2', kind: 'match', cat: 'Roshn Saudi League', city: 'Riyadh', a: ['Al Nassr', 'NAS', 'brand-2'], b: ['Al Fateh', 'FAT', 'positive-strong'], from: 6, time: '8:00 PM', at: 'Al Awwal Park', p: 110, tag: 'rs' },
  { id: 'm3', kind: 'match', cat: 'Roshn Saudi League', city: 'Riyadh', a: ['Al Shabab', 'SHA', 'negative-strong'], b: ['Al Khaleej', 'KHA', 'positive-strong'], from: 11, time: '6:00 PM', at: 'Al Shabab Club Stadium', p: 30 },
  { id: 'x1', kind: 'exp', city: 'Riyadh', t: 'Edge of the World sunset hike', hue: 'brand-6', next: 'Fri, 1:30 PM', len: '7 hours', rate: 4.8, at: 'Pick-up in Riyadh', p: 220 },
  { id: 'x2', kind: 'exp', city: 'Riyadh', t: 'Families Friendly day pass', img: 'assets/exp-families.webp', next: 'Today, 4:00 PM', len: '4 hours', rate: 4.6, at: 'Al Olaya', p: 140, fam: 1 },
  { id: 'x3', kind: 'exp', city: 'Riyadh', t: 'Make your own candle', hue: 'brand-2', next: 'Tomorrow, 6:00 PM', len: '2 hours', rate: 4.7, at: 'Al Malqa', p: 160, fam: 1 },
  { id: 'x4', kind: 'exp', city: 'Riyadh', t: 'Diriyah walking tour', hue: 'positive-strong', next: 'Tomorrow, 5:00 PM', len: '2 hours', rate: 4.9, at: 'At-Turaif, Diriyah', p: 95 },
  { id: 'r1', kind: 'food', city: 'Riyadh', t: 'Cut & Co', hue: 'negative-strong', food: 'Steakhouse', at: 'Al Olaya', lvl: 3, slots: ['8:00 PM', '8:30 PM', '9:45 PM'] },   // restaurant names (live), the rest is SAMPLE
  { id: 'r2', kind: 'food', city: 'Riyadh', t: 'Tante', hue: 'positive-strong', food: 'Mediterranean', at: 'Boulevard World', lvl: 2, slots: ['7:30 PM', '9:00 PM', '10:15 PM'] },
  { id: 'r3', kind: 'food', city: 'Riyadh', t: 'Sadelle’s', hue: 'brand-6', food: 'American, all day', at: 'KAFD', lvl: 3, slots: ['8:15 PM', '9:15 PM', '10:00 PM'] },
  { id: 'r4', kind: 'food', city: 'Riyadh', t: 'Berenjak', hue: 'brand-2', food: 'Persian grill', at: 'Diriyah', lvl: 4, slots: ['7:45 PM', '9:30 PM', '10:30 PM'] },
  // more for visitors: what is on in the second week, and the places people come for
  { id: 'six', kind: 'zone', city: 'Riyadh', t: 'Six Flags Qiddiya City', hue: 'info-strong', from: 0, to: 90, open: ['12:00 PM', '10:00 PM'], oh: 12, at: 'Qiddiya City', more: 'Theme park', p: 200 },   // (live)
  { id: 'm4', kind: 'match', cat: 'Roshn Saudi League', city: 'Riyadh', a: ['Al Hilal', 'HIL', 'info-strong'], b: ['Al Qadsiah', 'QAD', 'negative-strong'], from: 8, time: '8:30 PM', at: 'Kingdom Arena', p: 80 },
  { id: 'm5', kind: 'match', cat: 'Roshn Saudi League', city: 'Riyadh', a: ['Al Riyadh', 'RIY', 'negative-strong'], b: ['Neom', 'NEO', 'brand-2'], from: 10, time: '6:30 PM', at: 'Prince Faisal bin Fahd Stadium', p: 35 },
  { id: 'oud', kind: 'concert', city: 'Riyadh', t: 'Night of the Oud', hue: 'brand-6', from: 9, time: '9:00 PM', at: 'King Fahd Cultural Centre', p: 120 },
  { id: 'x5', kind: 'exp', city: 'Riyadh', t: 'Saudi coffee tasting', hue: 'negative-strong', next: 'Tomorrow, 4:00 PM', len: '1 hour', rate: 4.8, at: 'Al Bujairi, Diriyah', p: 85 },
  { id: 'x6', kind: 'exp', city: 'Riyadh', t: 'Red Sand Dunes by quad bike', hue: 'brand-6', next: 'Fri, 2:00 PM', len: '3 hours', rate: 4.5, at: 'Pick-up in Riyadh', p: 180, fam: 1 },
  // Jeddah
  { id: 'j1', kind: 'show', city: 'Jeddah', t: 'Safarjal: Saudi Comedy Sketches', hue: 'brand-6', from: 0, to: 12, time: '9:00 PM', at: 'Al Hamra', lang: 'Arabic', age: '12+', p: 99 },   // (live)
  { id: 'j2', kind: 'match', cat: 'Roshn Saudi League', city: 'Jeddah', a: ['Al Ittihad', 'ITT', 'brand-6'], b: ['Damac', 'DAM', 'negative-strong'], from: 5, time: '8:30 PM', at: 'Alinma Stadium', p: 45 },
  { id: 'j3', kind: 'match', cat: 'Roshn Saudi League', city: 'Jeddah', a: ['Al Ahli', 'AHL', 'positive-strong'], b: ['Al Ettifaq', 'ETT', 'brand-2'], from: 12, time: '8:00 PM', at: 'Alinma Stadium', p: 45 },
  { id: 'j4', kind: 'sport', cat: 'Motorsport', city: 'Jeddah', t: 'Jeddah E-Prix', hue: 'info-strong', from: 46, to: 47, time: '7:00 PM', at: 'Jeddah Corniche Circuit', p: 150 },   // (live)
  { id: 'j5', kind: 'concert', city: 'Jeddah', t: 'Red Sea Beach Sessions', hue: 'brand-2', from: 5, to: 6, time: '6:00 PM', at: 'Obhur', p: 175 },
  { id: 'j6', kind: 'exp', city: 'Jeddah', t: 'Red Sea snorkelling trip', hue: 'info-strong', next: 'Tomorrow, 9:00 AM', len: '4 hours', rate: 4.8, at: 'Obhur Marina', p: 260 },
  { id: 'j7', kind: 'exp', city: 'Jeddah', t: 'Al-Balad old town walk', hue: 'brand-6', next: 'Today, 5:00 PM', len: '2 hours', rate: 4.9, at: 'Al-Balad', p: 80, fam: 1 },
  { id: 'j8', kind: 'exp', city: 'Jeddah', t: 'Pottery for beginners', hue: 'positive-strong', next: 'Fri, 6:00 PM', len: '2 hours', rate: 4.6, at: 'Al Rawdah', p: 150, fam: 1 },
  { id: 'j9', kind: 'food', city: 'Jeddah', t: 'Corniche Fish House', hue: 'info-strong', food: 'Seafood', at: 'North Corniche', lvl: 2, slots: ['8:00 PM', '8:45 PM', '10:00 PM'] },
  { id: 'j10', kind: 'food', city: 'Jeddah', t: 'Balad Table', hue: 'brand-6', food: 'Hijazi', at: 'Al-Balad', lvl: 2, slots: ['7:30 PM', '9:00 PM', '9:30 PM'] },
  { id: 'j11', kind: 'food', city: 'Jeddah', t: 'Marina Grill', hue: 'negative-strong', food: 'Steakhouse', at: 'Jeddah Yacht Club', lvl: 3, slots: ['8:30 PM', '9:15 PM', '10:30 PM'] },
].filter(e => e && !(e.to != null ? e.to < 0 : e.from < 0));   // an event that is over leaves the page by itself
// auctions are for the whole country. SAMPLE bids; the items are the kind sold on webook.com/auctions
const T0 = Date.now(), MIN = 6e4;
const LOTS = [
  { id: 'a1', kind: 'lot', t: 'Sol Campbell hand signed Arsenal shirt', c: 'negative-strong', no: 23, end: T0 + 794 * MIN, bid: 2900, n: 12 },
  { id: 'a2', kind: 'lot', t: 'Roberto Carlos hand signed Brazil shirt', c: 'brand-8', no: 3, end: T0 + 48 * MIN, bid: 4150, n: 27 },
  { id: 'a3', kind: 'lot', t: 'Raul Gonzalez hand signed Real Madrid shirt', c: 'inverse', no: 7, end: T0 + 1610 * MIN, bid: 2800, n: 5 },
];
const byId = id => EVTS.concat(LOTS).find(e => e.id === id);
const alive = e => (e.to != null ? e.to : e.from == null ? 0 : e.from) >= 0;
const inCity = (c, f) => EVTS.filter(e => e.city === c && alive(e) && f(e));
// visitors only see what is on while they are here
const here = f => inCity(city, e => (!TR || e.from == null || inDay(e, 'trip')) && f(e));
const firstDay = e => (TR ? (DAYSEL.trip.find(o => o >= e.from) || 0) : e.from);
// the two booked events are on the day their booking says
const syncDays = () => { if (window.UBOOKS) [['cs', 'cs'], ['tn', 'same']].forEach(([k, b]) => { const e = byId(k), o = UBOOKS.off(b); if (e && o != null) e.from = o; }); };

// ---------- cards: one base (.hx-ev), what differs per kind ----------
const esc = t => String(t).replace(/&(?!#?\w+;)/g, '&amp;').replace(/"/g, '&quot;');
const amt = n => '<span class="h2-sar">' + ic('sar', 12) + n.toLocaleString('en') + '</span>';
// SAMPLE minutes by car from the city centre, for visitors
const MINS = { blvd: 20, wonder: 20, six: 45, x1: 90, x2: 10, x3: 25, x4: 20, x5: 20, x6: 60, j6: 35, j7: 10, j8: 20 };
const far = e => (TR && MINS[e.id] ? MINS[e.id] + ' min from the centre' : '');
const TAGS = { live: ['Live', 'live'], low: ['Few left', 'low'], out: ['Sold out', 'out'], rs: ['Resell available', 'rs'], booked: ['You have tickets', 'ok'] };
// someone in the Bookings flow has these two booked (BOOKS in upgrades.js)
const booked = e => document.body.dataset.flow === 'upgrade' && (e.z === 'cs' || e.z === 'tn') && document.body.dataset.sub !== 'resell';
const tagOf = e => { if (e.rank) return '<span class="h2-tag rank">' + e.rank + '</span>'; const k = booked(e) ? 'booked' : e.kind === 'lot' ? 'live' : e.tag; return k ? '<span class="h2-tag ' + TAGS[k][1] + '">' + TAGS[k][0] + '</span>' : ''; };
const shirt = e => '<svg class="h2-shirt" viewBox="0 0 120 120" aria-hidden="true"><path d="M42 18 18 30l-8 26 17 6v42a4 4 0 0 0 4 4h58a4 4 0 0 0 4-4V62l17-6-8-26-24-12c-3 8-10 12-18 12s-15-4-18-12z" fill="currentColor"/><path d="M42 18c3 8 10 12 18 12s15-4 18-12l5 2.500C79 31 71 37 60 37s-19-6-23-16.500z" class="k"/><text x="60" y="82" text-anchor="middle">' + e.no + '</text></svg>';
const crest = t => '<span class="h2-crest" style="--c:var(--bg-' + t[2] + ')">' + t[1] + '</span>';
// no picture yet: the name set large on the event's colour
const wall = e => '<span class="h2-word' + (e.t.length > 16 ? ' long' : '') + '" aria-hidden="true">' + e.t + '</span>';
function pic(e) {
  if (look() && window.H2ART && !e.img) { if (e.kind === 'match') return H2ART.duo(e); if (e.kind === 'hotel') return H2ART.hotel(e); const a = H2ART.of(e); if (a) return a; }   // the new look: the same drawing as on the card
  if (e.kind === 'match') return '<span class="h2-vs" style="--c1:var(--bg-' + e.a[2] + ');--c2:var(--bg-' + e.b[2] + ')" aria-hidden="true">' + crest(e.a) + '<i>vs</i>' + crest(e.b) + '</span>';
  if (e.kind === 'lot') return '<span class="h2-lot c-' + e.c + '">' + shirt(e) + '</span>';
  return e.img ? '<img src="' + e.img + '" alt="" draggable="false" loading="lazy" onerror="this.remove()">' : '<span class="h2-noimg" style="--c:var(--bg-' + e.hue + ')">' + (look() ? H2LOOK.art(e) : '') + wall(e) + '</span>';
}
const nameOf = e => (e.kind === 'match' ? e.a[0] + ' vs ' + e.b[0] : e.t);
const heart = e => { const y = saved.has(e.id); return '<button class="hx-heart h2-heart" data-act="h2_save" data-id="' + e.id + '" aria-pressed="' + y + '" aria-label="Save ' + esc(nameOf(e)) + '">' + (y ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 20.500S3 15.300 3 8.800A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9 2.300c0 6.500-9 11.700-9 11.700z"/></svg>' : ic('heart', 20)) + '</button>'; };
const left = t => { const s = Math.max(0, Math.round((t - Date.now()) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return s === 0 ? 'Ended' : h >= 24 ? 'Ends in ' + Math.floor(h / 24) + 'd ' + (h % 24) + 'h' : h ? 'Ends in ' + h + 'h ' + m + 'm' : 'Ends in ' + m + 'm ' + String(s % 60).padStart(2, '0') + 's'; };
const openAct = e => (e.rl ? 'data-act="rl_edphome" data-id="' + e.rl + '"' : e.z != null ? 'data-act="eedp" data-z="' + e.z + '"' : 'data-act="tabtoast" data-m="' + (e.kind === 'lot' ? 'Auction opens here' : e.kind === 'food' ? 'Restaurant page opens here' : 'Event details open here') + '"');
const bells = new Set(), bell = e => '<button data-act="h2_bell" data-id="' + e.id + '" aria-pressed="' + bells.has(e.id) + '">' + (bells.has(e.id) ? 'We’ll tell you' : 'Notify me') + '</button>';
function card(e, d) {
  const from = e.tag === 'out' ? '' : e.p ? '<span class="h2-p"><small>' + (e.tag === 'rs' ? 'Resell from' : 'From') + '</small>' + amt(e.p) + '</span>' : '';
  const L = (cls, t) => '<span class="' + cls + '">' + t + '</span>';
  let body;
  if (e.kind === 'food') body = L('h2-t', e.t) + L('h2-s', e.food + ' · ' + e.at) + '<span class="h2-s h2-lvl" aria-label="Price level ' + e.lvl + ' of 4">' + [1, 2, 3, 4].map(i => '<i class="' + (i <= e.lvl ? 'on' : '') + '">' + ic('sar', 11) + '</i>').join('') + '</span>';
  else if (e.kind === 'lot') body = '<span class="h2-w' + (e.end - Date.now() < 60 * MIN ? ' soon' : '') + '" data-end="' + e.end + '">' + left(e.end) + '</span>' + L('h2-t', e.t) + L('h2-s', 'Signed, with certificate') + '<span class="h2-p"><small>Current bid</small>' + amt(e.bid) + '</span>' + L('h2-s', e.n + ' bids');
  else if (e.kind === 'exp') body = L('h2-w', TR && TR.plan ? 'On during your dates' : 'Next: ' + e.next) + L('h2-t', e.t) + '<span class="h2-s h2-rate">' + wi('star', 14) + '<b>' + e.rate + '</b> · ' + e.len + (e.fam ? ' · Families' : '') + '</span>' + L('h2-s', far(e) || e.at) + from;
  else body = L('h2-w', whenOf(e, d)) + L('h2-t', nameOf(e)) + L('h2-s', e.at) + (e.kind === 'show' ? L('h2-s', 'Until ' + md(e.to) + ' · ' + e.lang + ' · ' + e.age) : e.kind === 'zone' ? L('h2-s', far(e) || e.more) : e.cat ? L('h2-s', e.cat) : '') + from;
  const slots = e.kind !== 'food' ? '' : '<span class="h2-slots">' + e.slots.map(s => '<button data-act="tabtoast" data-m="Table for ' + (e.n || 2) + ' at ' + s + ' opens here" aria-label="Book ' + esc(e.t) + ' at ' + s + '">' + s + '</button>').join('') + '</span>';
  const alt = e.tag === 'out' ? '<span class="h7-s1">' + bell(e) + '</span>' : e.tag === 'rs' ? '<span class="h7-s1"><button data-act="h2_resell">See resell</button></span>' : '';
  if (look()) return H2LOOK.card(e, d, { slots, alt });
  return '<div class="hx-ev h2-ev k-' + e.kind + (e.tag === 'out' ? ' is-out' : '') + '"><button class="h2-open" ' + openAct(e) + '><span class="hx-img h2-pic">' + pic(e) + tagOf(e) + '</span>' + body + '</button>' + heart(e) + slots + alt + '</div>';
}

// ---------- sections ----------
const MINN = 3;   // a section with fewer things than this is not shown
const LISTOF = { day: 'What’s on', main: 'What’s on', top: 'What’s on', food: 'Restaurants', you: 'Concerts', music: 'Concerts', sport: 'Sports', show: 'Theater', lots: 'Auctions', exp: 'Experiences', fly: 'Flights', away: 'Weekend away' };
const lst = s => (window.H2LIST && H2LIST.has(s) ? 'data-act="h6_open" data-s="' + s + '"' : 'data-act="tabtoast" data-m="' + s + ' opens here"');
const more = (t, id) => '<button class="h2-all" ' + lst(id === 'stay' ? (/^Event/.test(t) ? 'Event and stay' : 'Hotels') : LISTOF[id] || t) + ' aria-label="See all: ' + t + '">See all' + ic('chevR', 16) + '</button>';
const sec = (id, title, list, o = {}) => list.length < (o.min == null ? MINN : o.min) ? '' : '<section class="hx-sec h2-sec" data-h2="' + id + '" aria-label="' + title + '"><div class="hx-h h2-h"><div><h2>' + title + '</h2>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + '</div>' + (o.noAll ? '' : more(title, id)) + '</div>' + (o.top || '') + '<div class="hx-rail">' + list.map(e => card(e, o.d)).join('') + '</div></section>';

const catIc = k => (CATS.find(c => c[0] === k) || [])[1];
const FOOD_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + LUCIDE.utensils + '</svg>';
// the eight services: always all of them, always in this order
const SERVICES = [['Concerts', catIc('Music')], ['Theater', catIc('Theater')], ['Sports', catIc('Sports')], ['Experiences', catIc('Experiences')], ['Restaurants', FOOD_IC], ['Hotels', catIc('Hotels')], ['Flights', catIc('Flights')], ['Auctions', catIc('Auctions')]];
const svcAct = t => lst(t);
const grid = () => '<div class="hx-cats h2-cats">' + SERVICES.map(([t, g]) => '<button class="hx-cat" ' + svcAct(t) + '>' + g + '<b>' + t + '</b></button>').join('') + '</div>';
// the same services as chips, with the icon and colour they have in the grid: the row on the event day and the one under the header after scrolling
const svcChips = () => SERVICES.map(([t, g]) => '<button class="ev-chip h2-sv" ' + svcAct(t) + '>' + g + t + '</button>').join('');
const chipRow = () => '<div class="ev-chips h2-row">' + svcChips() + '</div>';
// the search box: names give results, sentences get an AI answer (js/home-ai.js)
const search = () => !window.H2AI ? HSEARCH().replace('data-act="vhomeopen"', 'data-act="tabtoast" data-m="AI Mode opens here"') : HSEARCH().replace('data-act="vhomeopen"', 'data-act="h5_ai"').replace('data-act="tabtoast" data-m="Search opens here"', 'data-act="h5_find"');

const PIN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + LUCIDE['map-pin'] + '</svg>';
const who2 = () => (TR ? H2TRIP.span(TR.from, TR.to) : 'Living here');
const header = () => '<div class="dsc-hdr h2-hdr"><div class="dsc-nav"><button class="wbk" data-act="vreload" aria-label="Restart the prototype">' + WBK_PINK + '</button><div class="dsc-act"><button class="hs-pill" ' + (window.H2AI ? 'data-act="h5_find"' : 'data-act="tabtoast" data-m="Search opens here"') + ' tabindex="-1">' + ic('search', 20) + HS_PH() + '</button><button class="cchip sa h2-city" data-act="h2_city" aria-label="' + city + ', ' + who2() + '. Change">' + PIN + '<span class="h4-hd"><b>' + city + '</b><small>' + who2() + '</small></span>' + ic('chevD', 16) + '</button><button class="bi h2-chat" data-act="tabtoast" data-m="Chat" aria-label="Chat">' + ic('tchat', 20) + '</button><button class="avatar" data-act="profile" aria-label="Profile"></button></div></div>'
  + '<div class="h2-strip" inert><button class="h2-find" ' + (window.H2AI ? 'data-act="h5_find"' : 'data-act="tabtoast" data-m="Search opens here"') + ' aria-label="Search">' + ic('search', 18) + '</button><div class="ev-chips">' + svcChips() + '</div></div></div>';

// Right now: the ticket upgrade and "You're here" cards of the current home, taken from it as they are (one source for both homes)
function rightNow(html, sel = ['.u-hz', '.yah-sec']) {
  const t = document.createElement('template'); t.innerHTML = html;
  return sel.map(s => { const n = t.content.querySelector(s); return n ? n.outerHTML : ''; }).join('');
}

const mainCard = (e, big) => '<button class="' + (big ? 'hx-b' : 'hx-sq') + ' h2-m" ' + openAct(e) + '><span class="h2-mi">' + pic(e) + '</span>' + tagOf(e) + '<span class="h2-mt"><b>' + nameOf(e) + '</b><small>' + (TR && e.open ? 'Open daily' : TR ? whenOf(e, 'trip') : e.open ? whenOf(e) : e.from > 0 && e.to > e.from ? md(e.from) + ' to ' + md(e.to) : whenOf(e)) + (big ? ' · From ' + amt(e.p) : '') + '</small></span></button>';
const MAINS = { Riyadh: ['sixkings', 'tn', 'wonder', 'cs', 'racing'], Jeddah: ['j4', 'j1', 'j2', 'j5', 'j3'] };
// visitors: the first five of these that are on during the trip
const VMAINS = { Riyadh: ['sixkings', 'tn', 'rabeh', 'm4', 'wonder', 'blvd', 'charlie', 'cs', 'racing', 'oud', 'romba'], Jeddah: ['j2', 'j3', 'j1', 'j5', 'j7', 'j6', 'j8'] };
const TOPV = { Riyadh: ['blvd', 'x4', 'wonder', 'x1', 'six'], Jeddah: ['j7', 'j6', 'j8'] };
const STORY = ['Saudi team', 'Diriyah Season', 'Fight night', 'Benchmark', 'World Cup', 'Boulevard'];
function mains() {
  const ok = here(() => true), l = (TR ? VMAINS : MAINS)[city].map(byId).filter(e => e && alive(e) && (!TR || ok.includes(e) && e.from != null)).slice(0, 5);
  if (TR) { const i = l.findIndex(e => e.img); if (i > 0) l.unshift(l.splice(i, 1)[0]); }   // the big poster is one with a picture
  if (l.length < 3) return '';
  if (look()) return '<section class="hx-sec h2-sec" data-h2="main" aria-label="Main events"><div class="hx-h h2-h"><div><h2>Main events</h2></div>' + more('Main events', 'main') + '</div>' + H2LOOK.hero(l) + stories() + '</section>';
  const cols = []; for (let i = 1; i < l.length; i += 2) cols.push('<div class="hx-col">' + l.slice(i, i + 2).map(e => mainCard(e)).join('') + '</div>');
  return '<section class="hx-sec h2-sec" data-h2="main" aria-label="Main events"><div class="hx-h h2-h"><div><h2>Main events</h2></div>' + more('Main events', 'main') + '</div><div class="hx-car"><div class="hx-big">' + mainCard(l[0], 1) + '</div>' + cols.join('') + '</div>'
    + stories() + '</section>';
}
const stories = () => '<div class="hx-rail h2-stories">' + STORY.map((t, i) => '<button data-act="tabtoast" data-m="' + t + ' story opens here"><span class="story"><i style="background:var(--bg-inverse) url(assets/story-' + (i + 1) + '.png) center/cover"></i></span><span>' + t + '</span></button>').join('') + '</div>';
const DAYT = [['today', 'Today'], ['tomorrow', 'Tomorrow'], ['weekend', 'This weekend']];
const dayBar = () => '<div class="ev-chips h2-days" role="group" aria-label="Day">' + DAYT.map(([k, t]) => '<button class="ev-chip' + (day === k ? ' on' : '') + '" aria-pressed="' + (day === k) + '" data-act="h2_day" data-k="' + k + '">' + t + '</button>').join('') + '<button class="ev-chip" data-act="tabtoast" data-m="Calendar">' + ic('cal', 16) + 'Calendar</button></div>';
// visitors: one chip per day of the trip. While planning, all days first
const tnow = () => (DAYSEL[tday] && (tday !== 'trip' || TR.plan) && DAYSEL[tday].every(o => DAYSEL.trip.includes(o)) ? tday : TR.plan ? 'trip' : 'd' + DAYSEL.trip[0]);
function onTrip() {
  const k = tnow(), one = k !== 'trip', t = one ? dl(DAYSEL[k][0]) + ' in ' + city : 'On during your dates', bar = '<div class="ev-chips h2-days" role="group" aria-label="Day">' + (TR.plan ? [['trip', 'All days']] : []).concat(DAYSEL.trip.map(o => ['d' + o, dl(o)])).map(([v, n]) => '<button class="ev-chip' + (v === k ? ' on' : '') + '" aria-pressed="' + (v === k) + '" data-act="h2_day" data-k="' + v + '">' + n + '</button>').join('') + '</div>';
  const l = here(e => e.from != null && inDay(e, k)).sort((a, b) => (a.open ? 1 : 0) - (b.open ? 1 : 0) || firstDay(a) - firstDay(b));
  if (look()) return daySec(t, one ? '' : city + ', ' + who2(), k, (TR.plan ? [['trip', null, 0]] : []).concat(DAYSEL.trip.map(o => ['d' + o, o, onDay(o), [5, 6].includes((DOW + o) % 7)])), l, !one);
  return sec('day', t, l, { min: 1, d: k, top: bar, sub: one ? '' : city + ', ' + who2() }) || '<section class="hx-sec h2-sec" data-h2="day" aria-label="' + t + '"><div class="hx-h h2-h"><div><h2>' + t + '</h2></div></div>' + bar + '<p class="h2-none">Nothing on in ' + city + ' this day yet. Try another day.</p></section>';
}
// the new look: a week to pick from, and that day by time
const onDay = o => here(e => e.from != null && o >= e.from && o <= (e.to == null ? e.from : e.to)).length;
const daySec = (t, sub, k, wk, l, all) => '<section class="hx-sec h2-sec" data-h2="day" aria-label="' + t + '"><div class="hx-h h2-h"><div><h2>' + t + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (TR ? '' : '<button class="h2-all cal" data-act="tabtoast" data-m="Calendar">' + ic('cal', 16) + 'Calendar</button>') + '</div>' + H2LOOK.week(k, wk) + (l.length ? H2LOOK.agenda(l, k, all) : '<p class="h2-none">Nothing on this day yet. Try another one.</p>') + '</section>';
function onNow() {
  if (TR) return onTrip();
  if (look()) { const k = /^d\d$/.test(day) ? day : 'd0', o = +k.slice(1); for (let i = 0; i < 7; i++) DAYSEL['d' + i] = [i]; return daySec((o < 2 ? dl(o) : dayAt(o).join(' ')) + ' in ' + city, '', k, Array.from({ length: 7 }, (_, i) => ['d' + i, i, onDay(i), [5, 6].includes((DOW + i) % 7)]), here(e => e.from != null && inDay(e, k))); }
  if (!DAYSEL[day] || /^d/.test(day)) day = 'today';
  const l = here(e => e.from != null && inDay(e, day)), t = { today: 'Today', tomorrow: 'Tomorrow', weekend: 'This weekend' }[day] + ' in ' + city;
  const s = sec('day', t, l, { min: 1, d: day, top: dayBar() });
  return s || '<section class="hx-sec h2-sec" data-h2="day" aria-label="' + t + '"><div class="hx-h h2-h"><div><h2>' + t + '</h2></div></div>' + dayBar() + '<p class="h2-none">Nothing on in ' + city + ' for this day yet. Try another day.</p></section>';
}
const ORG = [['Riyadh Season', 'main-2.png'], ['Saudi League', 'main-3.png'], ['Diriyah Season', 'story-2.png'], ['Ministry of Sport', 'main-1.png'], ['Ministry of Culture', 'main-4.png']];
const seasons = () => '<section class="hx-sec h2-sec" data-h2="seasons" aria-label="Seasons and organisers"><div class="hx-h h2-h"><div><h2>Seasons and organisers</h2></div></div><div class="hx-rail h2-org">' + ORG.map(([t, i]) => '<button ' + (window.H2LIST && t === 'Riyadh Season' ? lst('Seasons and zones') : window.H2LIST && t === 'Saudi League' ? lst('Sports') + ' data-type="Football"' : 'data-act="tabtoast" data-m="' + t + ' opens here"') + '><img src="assets/' + i + '" alt="" width="72" height="72" loading="lazy" draggable="false"><span>' + t + '</span></button>').join('') + '</div></section>';
const art = '<img class="hx-artimg" src="assets/home-art.webp" alt=""><img class="hx-funimg" src="assets/home-fun.png" alt="We’re all about fun"><img class="hx-madeimg" src="assets/home-made.png" alt="Made with love in Riyadh. Copyright 2026 Webook.com. Version 1.0">';

// the next event after one you went to: the same kind, soonest first
const nextFor = b => { const e = here(x => x.tag !== 'out' && !booked(x) && (b.show ? x.kind === 'concert' : x.kind === 'match' || x.kind === 'sport')).sort((a, c) => firstDay(a) - firstDay(c))[0];
  return !e ? '' : '<button class="h3-nx" ' + openAct(e) + '><span class="h2-pic">' + pic(e) + '</span><span><span class="h2-t">' + nameOf(e) + '</span><span class="h2-s">' + whenOf(e, TR ? 'trip' : undefined) + '</span><span class="h2-p" style="margin:0"><small>From</small>' + amt(e.p) + '</span></span></button>'; };
// a weekend in the other city: event, two nights and flights. The next weekend at least three days away
const WKND = () => { const f = ((5 - DOW) + 7) % 7; return f < 3 ? f + 7 : f; }, otherCity = () => CITIES.find(c => c !== city);
const packable = () => here(e => e.tag !== 'out' && ['concert', 'match', 'sport', 'show'].includes(e.kind) && !booked(e)).sort((a, b) => (a.to != null) - (b.to != null) || firstDay(a) - firstDay(b));
function awayCards() {
  const to = otherCity(), fri = WKND(), l = inCity(to, e => ['concert', 'match', 'sport', 'show'].includes(e.kind) && !booked(e) && [fri, fri + 1].some(o => o >= e.from && o <= (e.to == null ? e.from : e.to)));
  return H2TRIP.away(l, fri - 1, fri + 1, to);
}
function weekend() {
  const to = otherCity(), fri = WKND(); if (!window.H2TRIP || (TR && TR.to < fri + 1)) return '';
  return raw('away', 'Weekend away', awayCards().slice(0, 5), { sub: to + ', ' + H2TRIP.span(fri - 1, fri + 1) });
}
// a section whose cards come ready made
const raw = (id, title, list, o = {}) => list.length < (o.min == null ? MINN : o.min) ? '' : '<section class="hx-sec h2-sec" data-h2="' + id + '" aria-label="' + title + '"><div class="hx-h h2-h"><div><h2>' + title + '</h2>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + '</div>' + more(title, id) + '</div>' + (o.top || '') + '<div class="hx-rail">' + list.join('') + '</div></section>';
// the page for a visitor. Same top and same cards as for a local; the order below follows the trip
function visitHtml(g, card, base, near) {
  const V = 'trip', by = (a, b) => firstDay(a) - firstDay(b), pl = TR.plan, late = HR() >= 20;
  const eat = here(e => e.kind === 'food'), meal = g && g.meal, topIds = TOPV[city], top = topIds.map(byId).filter(e => e && alive(e)).map((e, i) => Object.assign({}, e, { rank: i + 1 }));
  const S1 = {
    day: onTrip(),
    // already have the event: only the stay is missing
    stay: g ? raw('stay', 'Stay near ' + g.b.place, H2TRIP.hotelRail(TR, g.b.place), { sub: who2() + ', for 2 people' })
      : raw('stay', 'Event and stay', H2TRIP.packs(packable().slice(0, 6), TR), { sub: 'Tickets and hotel, one total' })
        || raw('stay', 'Where to stay', H2TRIP.hotelRail(TR, 'the centre'), { sub: who2() + ', for 2 people' }),   // too few events to pair with a hotel
    fly: raw('fly', 'Getting here', H2TRIP.flights(TR), { sub: 'From ' + TR.origin + ', ' + who2(), top: TR.abroad ? H2TRIP.visaRow() : '' }),
    top: sec('top', 'Must-do in ' + city, top, { sub: 'Top ' + top.length, d: pl ? V : 'today' }),
    sport: sec('sport', 'Sports', here(e => (e.kind === 'match' || e.kind === 'sport') && !booked(e)).sort((a, b) => (a.kind === 'match' ? 0 : 1) - (b.kind === 'match' ? 0 : 1) || by(a, b)), { d: V }),
    show: sec('show', 'Theater and shows', here(e => e.kind === 'show'), { d: V }),
    exp: sec('exp', 'Experiences', here(e => e.kind === 'exp' && (top.length < 5 || !topIds.includes(e.id)))),
    food: meal ? sec('food', meal.title, eat.map(e => Object.assign({}, e, { slots: meal.slots, n: meal.n })), { sub: meal.sub }) : sec('food', pl ? 'Tables for your trip' : late ? 'Tables tomorrow' : 'Tables tonight', eat, { sub: pl ? H2TRIP.W(TR.from) + ', for 2 people' : 'For 2 people' }),
    lots: sec('lots', 'Live auctions', LOTS.slice().sort((a, b) => a.end - b.end)), seasons: seasons(), away: weekend()
  };
  const sorted = g && g.st !== 'booked';   // flight and hotel are booked by then
  const order = pl ? ['day', 'stay', 'fly', 'top', 'sport', 'show', 'exp', 'food', 'seasons'] : ['day', 'food', 'top', 'exp', 'sport', 'show', 'lots', 'seasons', 'away'];
  const list = order.filter(k => !(sorted && ['stay', 'fly'].includes(k)) && !(meal && k === 'food'));
  if (pl && g && g.st === 'booked') list.splice(0, 3, 'stay', 'fly', 'day');   // what is missing for the trip comes first
  const now = g ? card + g.extras() : TR.here ? rightNow(base, ['.yah-sec']) : '';
  return header() + '<div class="body h2-body">' + search() + (near ? chipRow() : grid()) + now + (meal ? S1.food : '') + mains() + list.map(k => S1[k]).join('') + art + '</div>' + TABBAR('Discover');
}
function homeHtml(base) {
  syncDays(); syncTrip();
  const g = window.H2STAGE && H2STAGE.now(), card = g && !g.closed ? g.html({ next: nextFor }) : '', near = !!card && g.top;
  // the order never changes: search, services, your event, then the rest. When the event is what matters now (the day, going home, news), the services shrink to one row so its card sits high
  const K = window.H2CASE ? H2CASE.get() : '';
  if (K === 'loading') return H2CASE.page(header()) + TABBAR('Discover');
  if (K === 'offline') return H2CASE.offline(header(), card) + TABBAR('Discover');
  if (TR) return visitHtml(g, card, base, near);
  const late = HR() >= 20, soon = (a, b) => a.from - b.from;
  const music = here(e => e.kind === 'concert' && !booked(e)).sort(soon), why = document.body.dataset.flow === 'upgrade' && document.body.dataset.sub !== 'resell';
  const eat = here(e => e.kind === 'food'), meal = g && g.meal, tables = meal ? sec('food', meal.title, eat.map(e => Object.assign({}, e, { slots: meal.slots, n: meal.n })), { sub: meal.sub }) : sec('food', late ? 'Tables tomorrow' : 'Tables tonight', eat, { sub: 'For 2 people' });
  // with a booking, its card takes the place of the upgrade banner (the upgrade is a line in the card)
  return header() + '<div class="body h2-body">' + search() + (near ? chipRow() : grid()) + (g ? card + g.extras() : rightNow(base)) + (meal ? tables : '') + mains() + onNow()
    + (meal ? '' : tables)
    + (why && music.length >= MINN ? sec('you', 'Picked for you', music, { sub: 'Because you booked ' + EEV.tn.name.replace(' & ', ' &amp; ') }) : sec('music', 'Concerts', music))
    + sec('sport', 'Sports', here(e => (e.kind === 'match' || e.kind === 'sport') && !booked(e)).sort((a, b) => (a.kind === 'match' ? 0 : 1) - (b.kind === 'match' ? 0 : 1) || soon(a, b)))
    + sec('show', 'Theater and shows', here(e => e.kind === 'show'))
    + sec('lots', 'Live auctions', LOTS.slice().sort((a, b) => a.end - b.end))
    + sec('exp', 'Experiences', here(e => e.kind === 'exp'))
    + seasons() + weekend() + art + '</div>' + TABBAR('Discover');
}

// ---------- Explore: everything Webook sells, in four groups (the lists come in step 5) ----------
const sv = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
const GROUPS = [
  ['Go out', [...SERVICES.slice(0, 4), ['Seasons and zones', sv(LUCIDE.sparkles)]]],
  ['Eat', [SERVICES[4]]],
  ['Travel', [SERVICES[5], SERVICES[6], ['Visa package', sv(LUCIDE.globe)]]],
  ['Buy and bid', [SERVICES[7], ['Resell', sv('<path d="M4 12a8 8 0 0 1 13.500-5.800L20 8.500M20 3.500v5h-5M20 12a8 8 0 0 1-13.500 5.800L4 15.500M4 20.500v-5h5"/>'), 'h2_resell'], ['Shop', sv(LUCIDE['shopping-bag'])], ['WBK+', sv(LUCIDE.crown)]]],
];
const exploreHtml = () => (syncTrip(), header()) + '<div class="body h2-body h2-x"><h1>Explore</h1>' + search()
  + GROUPS.map(([g, l]) => '<section class="h2-g" aria-label="' + g + '"><h2>' + g + '</h2><div>' + l.map(([t, i, act]) => '<button ' + (act ? 'data-act="' + act + '"' : svcAct(t)) + '>' + i + '<span><b>' + t + '</b>' + (window.H2LIST && H2LIST.count(t) ? '<small>' + H2LIST.count(t) + '</small>' : '') + '</span></button>').join('') + '</div></section>').join('') + '</div>' + TABBAR('Explore');

// ---------- the bottom bar: Home, Explore, Resell, Bookings (Explore takes Chat's place; Chat is in the header) ----------
const bar0 = window.TABBAR;
window.TABBAR = function (cur, o) {
  if (!on || (o && o.attr === 'data-a')) return bar0(cur, o);
  const t = document.createElement('template'); t.innerHTML = bar0(cur, o);
  const f = t.content.firstElementChild, tab = m => f.querySelector('.dtab[data-m="' + m + '"]'), home = tab('Discover'), x = tab('Chat');
  f.classList.add('h2-foot'); home.lastElementChild.textContent = 'Home';
  x.dataset.m = 'Explore'; x.dataset.act = cur === 'Explore' && S.h2x !== 'list' ? 'noop' : 'h2_explore'; x.lastElementChild.textContent = 'Explore';
  x.classList.toggle('on', cur === 'Explore'); if (cur === 'Explore') x.setAttribute('aria-current', 'page');
  x.firstElementChild.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.500" height="6.500" rx="1.800"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.800"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.800"/><circle cx="16.500" cy="16.500" r="3"/><path d="m18.800 18.800 1.700 1.700"/></svg>';
  const ai = f.querySelector('.dfab'); if (ai) { ai.dataset.act = window.H2AI ? 'h5_ai' : 'tabtoast'; ai.dataset.m = 'AI Mode opens here'; ai.dataset.from = cur || ''; }
  return f.outerHTML;
};

// ---------- city sheet: js/home-visit.js (city, living here or visiting, dates) ----------
if (window.H2TRIP) H2TRIP.use({ heart, weekend: () => WKND(), cities: CITIES, city: () => city, setCity: c => { city = c; save(CKEY, c); }, reset: () => { tday = null; }, pic, amt, name: nameOf, when: (e, [a, b]) => { const o = Array.from({ length: b - a + 1 }, (_, i) => a + i).find(x => x >= Math.max(0, e.from) && x <= (e.to == null ? e.from : e.to)); return dl(o == null ? e.from : o) + ' · ' + e.time; } });
else SHEETS.h2city = () => '<div class="drawer"><div class="dh"><div class="h22">Choose your city</div>' + bi('close', 'sheetx') + '</div><div class="db"><div class="cf-rows h2-cities" role="radiogroup" aria-label="City">'
  + CITIES.map(c => '<button class="cf-row" role="radio" aria-checked="' + (c === city) + '" data-act="h2_setcity" data-c="' + c + '"><span class="tx"><b>' + c + '</b></span><span class="rad' + (c === city ? ' on' : '') + '">' + (c === city ? ic('check', 16) : '') + '</span></button>').join('') + '</div></div></div>';

if (window.H2LOOK) H2LOOK.use({ bell, trip: () => TR, name: nameOf, pic, amt, left, md, far, booked, heart, tag: tagOf, open: e => openAct(e), days: d => DAYSEL[d], day: o => (o === 0 ? 'Tonight' : dl(o)), next: e => (TR && TR.plan ? 'On your dates' : 'Next: ' + e.next.split(',')[0]),
  when: e => (TR && e.open ? 'Open daily' : TR ? whenOf(e, 'trip') : e.open ? whenOf(e) : e.from > 0 && e.to > e.from ? md(e.from) + ' to ' + md(e.to) : whenOf(e)) });
if (window.H2AI) H2AI.use({ icon: t => (GROUPS.flatMap(g => g[1]).find(x => x[0] === t) || [])[1], evts: all => EVTS.filter(e => (all || e.city === city) && alive(e)), name: nameOf, pic, amt, open: e => openAct(e), booked, city: () => city, trip: () => TR, stage: () => (window.H2STAGE ? H2STAGE.now() : null), services: SERVICES.map(s => s[0]),
  popular: () => (city === 'Riyadh' ? ['sixkings', 'wonder', 'm1', 'charlie'] : MAINS[city]).map(byId).filter(e => e && alive(e)).slice(0, 4) });
if (window.H2LIST) H2LIST.use({ heart, icon: t => (GROUPS.flatMap(g => g[1]).find(x => x[0] === t) || [])[1], booked, evts: () => EVTS.filter(e => e.city === city && alive(e)), lots: () => LOTS, trip: () => TR, city: () => city, who: () => who2(), pic, amt, left, weekend: () => WKND(),
  packs: () => (TR ? H2TRIP.packs(packable(), TR) : []), away: () => awayCards() });
// ---------- screens and actions ----------
['discover', 'uhome'].forEach(k => {
  const base = SCREENS[k]; if (typeof base !== 'function') return;
  SCREENS[k] = function () { const h = base.apply(this, arguments); if (!on) return h; if (window.H2CASE && H2CASE.get() === 'offline' && S.h2x) { syncTrip(); return header() + '<div class="body h2-body">' + H2CASE.strip() + H2CASE.panel(S.h2x === 'ai' ? 'AI needs a connection' : 'This needs a connection') + '</div>' + TABBAR(S.h2x === 1 || S.h2x === 'list' ? 'Explore' : 'Discover'); } if (window.H2AI && (S.h2x === 'ai' || S.h2x === 'find')) { syncDays(); syncTrip(); return S.h2x === 'ai' ? H2AI.page() : H2AI.finder(); } if (window.H2LIST && S.h2x === 'list' && S.h6) { syncDays(); syncTrip(); return H2LIST.page(); } return S.h2x ? exploreHtml() : homeHtml(h); };
  Object.assign(SCREENS[k], base);
});
const toTop = () => { const b = document.querySelector('#screen .body'); if (b) b.scrollTop = 0; };
// redraw one section in place, so the page and the other rows keep their scroll position
function swapSec(id, html) { const n = document.querySelector('#screen [data-h2="' + id + '"]'); if (n) n.outerHTML = html; }
const prev = window.venueIntercept;
window.venueIntercept = function (a, el) {
  if (on) {
    if (window.H2CASE && H2CASE.act(a, el) || window.H2STAGE && H2STAGE.act(a, el) || window.H2TRIP && H2TRIP.act(a, el) || window.H2AI && H2AI.act(a, el) || window.H2LIST && H2LIST.act(a, el)) return true;
    if (a === 'tb_home' || a === 'u_home') S.h2x = 0;
    if (a === 'h2_explore') { S.h2x = 1; S.sheet = null; S.screen = 'discover'; draw(); toTop(); return true; }
    if (a === 'noop' && el && el.classList.contains('dtab')) { const b = document.querySelector('#screen .body'); if (b) b.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); return true; }   // the current tab: back to the top
    if (a === 'h2_resell') { const t = document.querySelector('#screen .dtab[data-m="Resell"]'); if (t) t.click(); return true; }
    if (a === 'h2_day') { if (TR) tday = el.dataset.k; else day = el.dataset.k; swapSec('day', onNow()); const c = document.querySelector('#screen .h2-days .on, #screen .h8-wk .on'); if (c && c.closest('.h8-wk')) { const w = c.parentElement; w.scrollLeft = c.offsetLeft - w.clientWidth / 2 + c.offsetWidth / 2 - w.offsetLeft; } if (c) c.focus({ preventScroll: true }); return true; }
    if (a === 'h2_city') { if (window.H2TRIP) H2TRIP.open(); S.sheet = 'h2city'; draw(); return true; }
    if (a === 'h2_setcity') { const ch = el.dataset.c !== city; city = el.dataset.c; save(CKEY, city); S.sheet = null; draw(); if (ch) toTop(); return true; }
    if (a === 'h2_bell') { const id = el.dataset.id, y = !bells.has(id); bells[y ? 'add' : 'delete'](id); document.querySelectorAll('#screen [data-act="h2_bell"][data-id="' + id + '"]').forEach(b => { b.outerHTML = bell(byId(id)); }); toast(y ? 'We’ll tell you if tickets come back' : 'Alert turned off'); return true; }
    if (a === 'h2_save') { const id = el.dataset.id, e = byId(id) || { id, t: id.slice(2) }, y = !saved.has(id); saved[y ? 'add' : 'delete'](id);
      document.querySelectorAll('#screen .h2-heart[data-id="' + id + '"]').forEach(b => { b.outerHTML = heart(e); }); if (y && look()) document.querySelectorAll('#screen .h2-heart[data-id="' + id + '"]').forEach(H2LOOK.pop); toast(y ? 'Saved to favourites' : 'Removed from favourites'); return true; }
  }
  return prev ? prev(a, el) : false;
};
// leaving Explore by another tab: Home shows the home page next time (also when coming back from the Existing design's frame)
document.addEventListener('click', e => { const t = on && S.h2x && e.target.closest('#screen .dtab'); if (t && t.dataset.m !== 'Explore' && t.dataset.act !== 'h2_explore') S.h2x = 0; }, true);
// auctions count down in place
setInterval(() => { if (on) document.querySelectorAll('#screen [data-end]').forEach(n => { const t = left(+n.dataset.end); if (n.textContent !== t) n.textContent = t; }); }, 1000);
// once the service grid has scrolled away, the same services sit in one row under the header
document.addEventListener('scroll', ev => {
  const b = ev.target; if (!on || !b.classList || !b.classList.contains('h2-body')) return;
  const h = document.querySelector('#screen .h2-hdr'), g = b.querySelector('.h2-cats, .h2-row'); if (!h || !g) return;
  const st = g.getBoundingClientRect().bottom < h.querySelector('.dsc-nav').getBoundingClientRect().bottom; if (st === h.classList.contains('st')) return;
  h.classList.toggle('st', st); h.querySelector('.h2-strip').inert = !st;
}, true);

// ---------- "You are on" note beside the phone ----------
const note0 = window.updateIntroInfo;
window.updateIntroInfo = function () {
  const box = document.querySelector('#intro .in-now');
  if (!on || !box || S.sheet || !['discover', 'uhome'].includes(S.screen) || document.querySelector('#phone .existing-frame')) return note0 && note0.apply(this, arguments);
  const n = S.h2x === 'ai' ? ['AI Mode', 'One AI behind the search box and the round button. The answers are written by us and filled from sample events.', 'Try Plan Friday night for four, then Review and pay.'] : S.h2x === 'find' ? ['Search', 'One box for both: names give results at once, a sentence gets an AI answer on top.', 'Type Hilal, then “something fun with kids this weekend”.'] : S.h2x === 'list' && S.h6 ? [S.h6.s, 'One list page for every service: sort, type and day in one row.', 'Change a filter, open an event and come back: the list is as you left it.'] : S.h2x ? ['Explore', 'Everything Webook sells, in four groups, with how many there are now.', 'Tap any service to see its list.']
    : ['Homepage V2 · Living here', 'The proposed home page for someone in their own city. Sample content.', 'Change the city at the top, pick a day under Today in Riyadh, or tap Six Kings Slam.'];
  if (TR && !S.h2x) { n[0] = 'Homepage V2 · Visiting, ' + (TR.plan ? 'planning' : 'here now'); n[1] = TR.plan ? 'For someone away from home whose trip has not started. The page follows their dates.' : 'For a visitor who has arrived: close to the local home, without flights and visa.'; n[2] = TR.plan ? 'Tap the city for the dates, an Event and stay card, or Do you need a visa?' : 'Pick a day of the trip, or see Must-do in ' + city + '.'; }
  const g = !S.h2x && window.H2STAGE && H2STAGE.note(); if (g) { n[0] = 'Homepage V2 · ' + g[0]; n[1] = g[1]; n[2] = g[2]; }
  if (box.dataset.sig === 'h2|' + n[0]) return; box.dataset.sig = 'h2|' + n[0];
  box.innerHTML = '<span class="in-k">You are on</span><b>' + n[0] + '</b><p>' + n[1] + '</p><div class="in-rows"><div class="in-row"><span>Try</span><p>' + n[2] + '</p></div></div>';
};

// ---------- sidebar switch ----------
const flow = document.querySelector('#side .flow-pick');   // right after Flow, above the design settings
if (flow) {
  const p = document.createElement('div'); p.className = 'in-sw h2-pick';
  p.innerHTML = '<span class="in-k">Homepage</span><div class="seg" role="group" aria-label="Homepage"><button type="button" data-home="current">Current</button><button type="button" data-home="v2">V2</button></div>';
  flow.after(p);
  const lookShow = window.H2LOOK ? H2LOOK.control(p) : () => {};
  const tripShow = window.H2TRIP ? H2TRIP.control(p) : () => {};
  const stageShow = window.H2STAGE ? H2STAGE.control(p) : () => {};
  const caseShow = window.H2CASE ? H2CASE.control(p) : () => {};
  const show = () => p.querySelectorAll('[data-home]').forEach(b => { const y = (b.dataset.home === 'v2') === on; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); });
  p.addEventListener('click', e => { const b = e.target.closest('button[data-home]'); if (!b || (b.dataset.home === 'v2') === on) return;
    on = b.dataset.home === 'v2'; save(KEY, b.dataset.home); S.h2x = 0; show(); stageShow(); tripShow(); caseShow(); lookShow();
    const u = new URL(location.href); if (on) u.searchParams.set('home', 'v2'); else u.searchParams.delete('home'); history.replaceState(null, '', u);   // the address is the share link
    draw(); if (['discover', 'uhome'].includes(S.screen)) toTop(); });
  show();
}
if (window.H2CASE) H2CASE.start();
if (window.H2STAGE) H2STAGE.sync();
if (on) draw(); else updateIntroInfo();
})();
