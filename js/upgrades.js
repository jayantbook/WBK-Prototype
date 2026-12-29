/* WBK Ticket Upgrades prototype: My Tickets + upgrade flow (mock data, EWC 26 / Counter-Strike 2).
   Loaded after family.js. Adds screens, sheets, a sidebar scenario panel and a "Ticket upgrades" flow group.
   Source of truth: design/PRD.txt, design/spec.md. Open questions Q1-Q5 are not decided here, except Q2: an upgraded ticket always gets a new number. */
(function () {
'use strict';
const KEY = 'wbk.tu.v1', ORDER = 'EWC-482913';
const RANK = ['ga1', 'prem', 'vip'];
const TIERS = {
  ga1: { rank: 1, price: 500, left: 120, name: ['GA1', 'GA1'], cap: ['General admission, standing', 'وقوف، دخول عام'], inc: ['entry', 'stand'] },
  prem: { rank: 2, price: 950, left: 12, name: ['Premium', 'بريميوم'], cap: ['Closer to the stage, with a lounge', 'أقرب إلى المسرح مع صالة'], inc: ['entry', 'seat', 'fan', 'lounge', 'gift'], about: 'Your zone is closer to the stage. Relax in the Premium lounge and visit the Fan Zone. A welcome pack is included.' },
  vip: { rank: 3, price: 1650, left: 6, name: ['VIP', 'VIP'], cap: ['In front of the stage, all access', 'أمام المسرح، وصول كامل'], inc: ['entry', 'seat', 'fan', 'hall', 'lounge', 'fast', 'meal', 'front', 'gift'], about: 'Your zone is right in front of the stage. Enter faster through the fast-track lane. Relax in the Premium lounge and the Esports Hall. Your meal combo and welcome pack are included.' },
};
const TUI = {
  ga1: { area: 'General admission', loc: 'Gate B', art: 'GA1', seat: 'Back', entry: 'Gate B', note: '' },
  prem: { area: 'Closer to the stage', loc: 'Gate C', art: 'PREMIUM', seat: 'Middle', entry: 'Gate C', note: '' },
  vip: { area: 'In front of the stage', loc: 'Gate A', art: 'VIP', seat: 'Front', entry: 'Gate A, fast-track', note: 'In front of the stage' },
};
const ATTR = [
  ['Zone', t => TUI[t].seat, 'txt'],
  ['Entry', t => TUI[t].entry, 'txt'],
  ['Other zones', t => TIERS[t].inc.includes('fan') || TIERS[t].inc.includes('hall'), 'ck'],
  ['Lounge, food and drinks', t => TIERS[t].inc.includes('lounge') || TIERS[t].inc.includes('meal'), 'ck'],
  ['Welcome pack', t => TIERS[t].inc.includes('gift'), 'ck'],
  ['In front of the stage', t => TIERS[t].inc.includes('front'), 'ck'],
];
const PERKS = {
  entry: ['Event entry', 'دخول الفعالية'], stand: ['Standing area', 'منطقة الوقوف'], seat: ['Reserved seating', 'مقعد محجوز'],
  fan: ['Fan Zone access', 'منطقة المشجعين'], hall: ['Esports Hall access', 'قاعة الرياضات الإلكترونية'], lounge: ['Premium lounge access', 'صالة بريميوم'],
  fast: ['Fast-track entry', 'دخول سريع'], meal: ['Meal combo', 'وجبة كاملة'], front: ['Front-row view', 'إطلالة الصف الأول'],
  gift: ['Welcome pack', 'حقيبة ترحيب'], snack: ['Snack and drink', 'قسيمة وجبة خفيفة ومشروب'],
  park: ['General parking', 'موقف سيارة، عام'], parkv: ['VIP parking', 'موقف سيارة، VIP'], jersey: ['EWC 26 team jersey', 'قميص فريق EWC'], cap: ['EWC 26 cap', 'قبعة EWC'],
};
// scope: pt = per ticket, po = per order. cat: zones | parking | premium | food | merch. live = available after check-in.
const EXTRAS = [
  { id: 'fan', s: 'Gaming stations, meet-ups and creator stage', cat: 'zones', scope: 'pt', price: 60, live: 1, d: ['Access to the Fan Zone: gaming stations, meet-ups and creator stage.', 'دخول منطقة المشجعين: محطات ألعاب ولقاءات ومنصة صنّاع المحتوى.'] },
  { id: 'hall', s: 'Esports Hall and the team showcase', cat: 'zones', scope: 'pt', price: 90, live: 1, d: ['Walk through the Esports Hall and the team showcase.', 'جولة في قاعة الرياضات الإلكترونية ومعرض الفرق.'] },
  { id: 'lounge', s: 'Seating, snacks and drinks', cat: 'premium', scope: 'pt', price: 220, live: 1, d: ['Seating, snacks and drinks in the Premium lounge.', 'جلسات ووجبات خفيفة ومشروبات في صالة بريميوم.'] },
  { id: 'fast', s: 'Skip the queue at your gate', cat: 'premium', scope: 'pt', price: 70, live: 1, d: ['Skip the queue at your gate with the fast-track lane.', 'تجاوز الطابور عند بوابتك عبر المسار السريع.'] },
  { id: 'meal', s: 'Main, side and drink, at any food court', cat: 'food', scope: 'pt', price: 55, live: 1, d: ['One main, one side and a drink at any food court.', 'وجبة رئيسية وطبق جانبي ومشروب في أي منطقة مطاعم.'] },
  { id: 'snack', s: 'A snack and a drink, at any kiosk', cat: 'food', scope: 'pt', price: 35, live: 1, d: ['A snack and a drink voucher, redeem at any kiosk.', 'قسيمة وجبة خفيفة ومشروب تُستخدم في أي كشك.'] },
  { id: 'park', s: 'One car, next to Gate 3', at: 'Gate 3', cat: 'parking', scope: 'po', price: 80, limit: 2, d: ['One car, general parking next to Gate 3. Per car.', 'سيارة واحدة في موقف عام بجوار البوابة ٣. لكل سيارة.'] },
  { id: 'parkv', s: 'One car, by the VIP entrance', at: 'VIP entrance', cat: 'parking', scope: 'po', price: 150, limit: 1, sold: 1, d: ['One car, VIP parking by the VIP entrance.', 'سيارة واحدة في موقف VIP عند مدخل VIP.'] },
  { id: 'jersey', s: 'Official team jersey, collect at the venue store', cat: 'merch', scope: 'po', price: 220, limit: 3, d: ['Official EWC 26 team jersey, pick up at the venue store.', 'القميص الرسمي لفريق EWC 26، يُستلم من متجر الموقع.'] },
  { id: 'cap', s: 'Official cap, collect at the venue store', cat: 'merch', scope: 'po', price: 90, limit: 4, d: ['EWC 26 cap, pick up at the venue store.', 'قبعة EWC 26، تُستلم من متجر الموقع.'] },
];
const XCATS = [['all', 'All', 'الكل'], ['zones', 'Zones', 'المناطق'], ['parking', 'Parking', 'المواقف'], ['premium', 'Premium', 'بريميوم'], ['food', 'Food', 'الأطعمة'], ['merch', 'Merch', 'المنتجات الرسمية']];
const xById = id => EXTRAS.find(x => x.id === id);

// "Tickets held" in Config: the Counter-Strike booking with more than one tier (default), or all in one
let TMIX = 'multi';
const oneTierTix = () => [1, 2, 3].map(i => ({ id: 't' + i, num: 'WBK-26-04127-0' + i, tier: 'ga1', kind: 'primary', seat: { blk: 'GA1', row: 12, seat: 13 + i }, paid: 500, qr: 41270 + i, extras: [] }));
const fresh0 = () => Object.assign(fresh1(), { tmix: TMIX }, TMIX === 'one' ? { tickets: oneTierTix() } : null);
const fresh1 = () => ({
  lang: 'en', tstyle: 'neutral', tstV2: 1, tstV3: 1, tstV4: 1, tcol: 'tier', tcolV2: 1, tcolV3: 1, rvm: 'trash', phase: 'pre', stock: 'ok', pay: 'ok', msgM: 'open', cfgv: 'v3', cfgV3: 1, tdet: 'vis', tdetV2: 1, confv: 'card', introv: 'steps', introV2: 1, sendIntro: 'once', upIntro: 'once', introOnce: 1, cardSend: 'optional',
  himg: 'strip', himgV2: 1, himgV3: 1, himgV4: 1, bundle: 'tickets', banner: 'full', mtTab: 'tickets', tab: 'up', cat: 'all', so: {}, pd: {}, sold: {}, midDisc: false,
  tickets: [
    { id: 't1', num: 'WBK-26-04127-01', tier: 'ga1', kind: 'primary', seat: { blk: 'GA1', row: 12, seat: 14 }, paid: 500, qr: 41271, extras: [] },
    { id: 't2', num: 'WBK-26-04127-02', tier: 'ga1', kind: 'primary', seat: { blk: 'GA1', row: 12, seat: 15 }, paid: 500, qr: 41272, extras: [] },
    { id: 't3', num: 'WBK-26-04127-03', tier: 'prem', kind: 'primary', seat: { blk: 'P', row: 4, seat: 8 }, paid: 950, qr: 41273, extras: [] },
    { id: 't4', num: 'WBK-26-R0933', tier: 'ga1', kind: 'resale', seat: { blk: 'GA1', row: 20, seat: 31 }, paid: 500, qr: 41274, extras: [] },
    { id: 't5', num: 'WBK-26-04127-05', tier: 'vip', kind: 'primary', seat: { blk: 'V', row: 1, seat: 3 }, paid: 1650, qr: 41275, extras: [] },
  ],
  retired: [], addons: [], owned: {}, orders: [], seatNo: { prem: { row: 6, seat: 20 }, vip: { row: 2, seat: 5 } }, nid: 10,
  sel: [], al: [], asg: {}, cur: 'SAR', open: undefined, cm: {}, xs: {}, xo: {}, ts: null, pm: 'apple', agree: true, key: null, rev: null, rp: null, last: null, failWhy: null, qrSel: null, xd: null, log: [],
});
let U = load();
const INTRO_SEEN = { up: false, send: false };
let INTRO_NEXT = null;   // where the upgrade explainer's button carries on to (home banner, one ticket)   // explainer sheets: shown once per session (page load), not saved with the rest of the prototype state
if (!['square', 'banner', 'simple', 'strip'].includes(U.himg)) U.himg = 'strip';   // default header is Strip; unknown saved values fall back to it
function load() { try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.tmix) TMIX = j.tmix; if (j && !j.cfgV3) Object.assign(j, { cfgv: 'v3', cfgV3: 1 }); if (j && !j.tdetV2) Object.assign(j, { tdet: 'vis', tdetV2: 1 }); if (j && j.tickets) return Object.assign(fresh0(), j, { lang: 'en', paying: false }, (j.himgV4 ? {} : { himg: 'strip', himgV2: 1, himgV3: 1, himgV4: 1 }), j.tstV4 ? {} : { tstyle: 'neutral', tstV2: 1, tstV3: 1, tstV4: 1 }, j.tcolV3 ? {} : { tcol: 'tier', tcolV2: 1, tcolV3: 1 }, j.introV2 ? {} : { introv: 'steps', introV2: 1 }, j.introOnce ? {} : { sendIntro: 'once', introOnce: 1 }); if (j) return Object.assign(fresh0(), j, { lang: 'en', paying: false }); } catch (e) {} return fresh0(); }   // first visit: a two-phone demo saved only its own settings (the card choice, the resell setup), keep them
function save() { try { const c = Object.assign({}, U); delete c.paying; delete c._bv; delete c.evx; if (c.banner === 'collapsed') c.banner = 'full'; localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
const AR = () => U.lang === 'ar';
const T = (en, ar) => (AR() ? ar : en);
const N = x => String(x);
const NF = x => Math.round(x).toLocaleString('en');   // every price in Bookings goes through NF / NF2 (thousands separators)
const NF2 = x => x.toLocaleString('en', { maximumFractionDigits: 2 });   // same, keeping halalas (VAT)
const plKey = n => AR() ? new Intl.PluralRules('ar').select(n) : (n === 1 ? 'one' : 'other');
function C(key, v) {
  v = v || {}; const CP = window.UPG_COPY || {}; let e = CP[key];
  if (!e && v.n != null) { const k = plKey(+v.n); e = CP[key + '.' + k] || CP[key + '.other']; }
  if (!e) { console.warn('missing copy', key); return key; }
  return (e[AR() ? 'ar' : 'en'] || e.en).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? (k === 'tier' && /^[\w ]+$/.test(v[k]) ? ltr(v[k]) : v[k]) : m));
}
const ltr = s => '<bdi dir="ltr">' + s + '</bdi>';
const CUR = { SAR: { r: 1, d: 0 }, USD: { r: 0.2667, d: 2 }, EUR: { r: 0.2456, d: 2 }, AED: { r: 0.9793, d: 2 } };
const money = (x, px = 12) => (U.cur && U.cur !== 'SAR' && CUR[U.cur]) ? '<span class="sar">' + U.cur + ' ' + (x * CUR[U.cur].r).toLocaleString('en', { minimumFractionDigits: CUR[U.cur].d, maximumFractionDigits: CUR[U.cur].d }) + '</span>' : money0(x, px);
const money0 = (x, px = 12) => AR() ? '<span class="sar u-ar">' + NF(x) + ' ر.س</span>' : '<span class="sar">' + ic('sar', px) + NF(x) + '</span>';
const tname = t => TIERS[t].name[AR() ? 1 : 0];
// ticket cards carry the ticket-shaped badge of the picker; a ticket with its own name gets that name's initials
const tpBadge = t => u3Badge(t.tier).replace('>' + U3_CODE[t.tier] + '</span></span>', () => '>' + (t.tn ? t.tn.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : U3_CODE[t.tier]) + '</span></span>');   // the ticket icon with its letters
const tpName = (t, name) => tpBadge(t) + '<span>' + name + '</span>';
// Ticket upgrades run on events without seats (stakeholder call, Dec 2026): every tier is a zone with its own gate, no block, row or seat.
// The other flows (Send, Resell, buying) keep the seats of their own sample bookings.
const EMBED = !!new URLSearchParams(location.search).get('embed');
const zoned = () => (document.body.dataset.sub || 'upgrade') === 'upgrade' && (EMBED || document.body.dataset.flow === 'upgrade') && new URLSearchParams(location.search).get('flow') !== 'tickets';
const ZGATE = { ga1: 'B', prem: 'C', vip: 'A' }, ZBLK = { GA1: 'ga1', P: 'prem', V: 'vip' };
const ZPERK = { seat: ['Zone closer to the stage', 'منطقة أقرب إلى المسرح'], front: ['Zone in front of the stage', 'منطقة أمام المسرح'] };
const pname = k => ((zoned() && ((BOOKS[bookId()].zperk || {})[k] || ZPERK[k])) || PERKS[k] || [k, k])[AR() ? 1 : 0];
const tixW = n => AR() ? (n === 1 ? 'تذكرة' : n === 2 ? 'تذكرتين' : n <= 10 ? N(n) + ' تذاكر' : N(n) + ' تذكرة') : n + (n === 1 ? ' ticket' : ' tickets');
const seatTxt = s => zoned() && ZBLK[s.blk] ? T('Entry gate ', 'بوابة الدخول ') + ZGATE[ZBLK[s.blk]] : AR() ? 'القسم ' + ltr(s.blk) + ' · الصف ' + ltr(s.row) + ' · المقعد ' + ltr(s.seat) : 'Block ' + s.blk + ' · Row ' + s.row + ' · Seat ' + s.seat;
// General tickets are not seated: gate and admits instead of block, row and seat (other events can opt in with t.ns)
// event dates are always today or upcoming (computed from the current date, never hard-coded)
const _DW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], _MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dAt = off => { const d = new Date(TODAY0.getTime()); d.setDate(d.getDate() + off); return d; };
const D_BL = dAt(0), D_CS = dAt(2), D_AN = dAt(7);   // BLVD World today, Counter-Strike in 2 days, Angham in a week
const dLong = (d, off) => (off === 0 ? 'Today' : _DW[d.getDay()]) + ', ' + d.getDate() + ' ' + _MO[d.getMonth()];
const dShort = d => d.getDate() + ' ' + _MO[d.getMonth()];
const CSL = dLong(D_CS, 2), CSM = CSL.replace(',', '');
const CS_AR = D_CS.toLocaleDateString('ar-u-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long' });
// ---------- bookings that can be upgraded ----------
// Each booking keeps its own tickets and upgrade state. The model below works on "the open booking": its fields live on U,
// the others wait in U.books and are swapped in by switchBook (a tap on a booking) or withBook (drawing another card).
const BOOKS = {
  cs: { title: 'Counter-Strike 2 · EWC 26', short: 'Counter-Strike 2', img: 'cs2.webp', off: 2, time: '4:00 PM', end: '11:30 PM', venue: 'Esports World Cup Arena, Riyadh', city: 'Riyadh, Saudi Arabia', order: 'EWC-482913', area: 'CS2 Arena · Row J',
    views: { ga1: 'assets/view-cs-ga1.webp', prem: 'assets/view-cs-prem.webp', vip: 'assets/view-cs-vip.webp' } },   // photos of the view from each section
  mix: { title: 'AlUla vs Al Orobah · Matchday', short: 'AlUla vs Al Orobah', img: 'event-5.png', off: 5, time: '9:45 PM', end: '11:45 PM', venue: 'Prince Mohammed bin Abdulaziz Stadium, Madinah', city: 'Madinah, Saudi Arabia', order: 'MD-583021', area: 'Stadium', map: 'stadium', zarea: { prem: 'Side stands', vip: 'Halfway line' }, zperk: { seat: ['Side view of the pitch', ''], front: ['On the halfway line', ''] }, zshort: { seat: 'Side view' }, zseat: { ga1: 'Behind the goals', prem: 'Side stands', vip: 'Halfway line' },
    tiers: { ga1: { price: 150, cap: ['General admission terrace', ''] }, prem: { price: 350, cap: ['Side stands, with a lounge', ''], about: 'Your zone runs along the side of the pitch. You get the Premium lounge and a welcome pack.', inc: ['entry', 'seat', 'lounge', 'gift'] }, vip: { price: 800, cap: ['Halfway line, full hospitality', ''], about: 'Your zone is on the halfway line. Enter faster through the fast-track lane. The lounge, your meal combo and a welcome pack are included.', inc: ['entry', 'seat', 'lounge', 'fast', 'meal', 'front', 'gift'] } }, noX: ['fan', 'hall', 'jersey', 'cap'] },
  same: { title: 'Chris Brown & Usher Tribute Night', short: 'Tribute Night', img: 'event-2-dec.png', off: 4, time: '9:00 PM', end: '12:00 AM', venue: 'The Warehouse, JAX District, Riyadh', city: 'Riyadh, Saudi Arabia', order: 'WH-771204', area: 'Warehouse floor', map: 'club', zarea: { prem: 'Raised sides' }, zperk: { seat: ['Raised, with a clear view', ''] }, zshort: { seat: 'Raised view' }, zseat: { ga1: 'Standing floor', prem: 'Raised sides', vip: 'Front' },
    tiers: { ga1: { price: 200, cap: ['Standing floor', ''] }, prem: { price: 450, cap: ['Raised sides, with a lounge', ''], about: 'Your zone is raised, at the sides of the floor. You get the Premium lounge and a welcome pack.', inc: ['entry', 'seat', 'lounge', 'gift'] }, vip: { price: 900, cap: ['In front of the stage, full service', ''], about: 'Your zone is right in front of the stage. Enter faster through the fast-track lane. The lounge, your meal combo and a welcome pack are included.', inc: ['entry', 'seat', 'lounge', 'fast', 'meal', 'front', 'gift'] } }, noX: ['fan', 'hall', 'jersey', 'cap'] },
};
const BOOK_IDS = ['cs', 'mix', 'same'];
BOOKS.mine = Object.assign({}, BOOKS.cs, { order: 'EWC-500117' });   // Counter-Strike tickets bought in this prototype (empty until then)
const TIERS_BASE = JSON.parse(JSON.stringify(TIERS)), TUI_BASE = JSON.parse(JSON.stringify(TUI)), XALL = EXTRAS.slice();
// every resale purchase is a booking of its own (tnr1, tnr2 …), even for the same event: its own card on Bookings and its own order
const tnReg = id => { const m = /^tnr(\d+)$/.exec(id || ''); if (!m) return null; if (!BOOKS[id]) { BOOKS[id] = Object.assign({}, BOOKS.same, { order: 'WH-' + (771300 + +m[1]) }); BOOK_TICKETS[id] = () => []; } return BOOKS[id]; };
const tnIds = () => Array.from({ length: (typeof U !== 'undefined' && U && U.tnBuys) || 0 }, (_, i) => 'tnr' + (i + 1)).filter(tnReg);
// the same for Counter-Strike tickets bought here: the first order is "mine", the next ones mine2, mine3 …
const mineReg = id => { const m = /^mine(\d+)$/.exec(id || ''); if (!m) return null; if (!BOOKS[id]) { BOOKS[id] = Object.assign({}, BOOKS.cs, { order: 'EWC-' + (500116 + +m[1]) }); BOOK_TICKETS[id] = () => []; } return BOOKS[id]; };
const isMine = id => /^mine\d*$/.test(id);
const csBuys = () => (typeof U !== 'undefined' && U && U.csBuys) || (bookTickets('mine').length ? 1 : 0);   // older saves have one order and no count
const mineIds = () => Array.from({ length: csBuys() }, (_, i) => (i ? 'mine' + (i + 1) : 'mine')).filter(id => id === 'mine' || mineReg(id));
const csLast = () => mineIds().slice(-1)[0] || 'mine';
const dynReg = id => tnReg(id) || mineReg(id);
const bookId = () => (typeof U !== 'undefined' && U && (BOOKS[U.book] || dynReg(U.book)) ? U.book : 'cs');
// the open booking's identity: name, art, date, venue
function EV() {
  const b = BOOKS[bookId()], d = dAt(b.off), dl = dLong(d, b.off);
  return Object.assign({ d, dl, dm: dl.replace(',', '') }, b);
}
// prices, tier perks and add-ons follow the booking (tiers keep their ids, so the model does not change)
function applyBook() {
  const b = BOOKS[bookId()];
  Object.keys(TIERS).forEach(k => Object.assign(TIERS[k], TIERS_BASE[k], (b.tiers || {})[k]));
  Object.keys(TUI).forEach(k => Object.assign(TUI[k], TUI_BASE[k], bookId() === 'cs' || isMine(bookId()) ? null : Object.assign({ loc: 'Gate ' + ZGATE[k] }, b.zarea && b.zarea[k] ? { area: b.zarea[k] } : null, b.zseat ? { seat: b.zseat[k] } : null)));
  EXTRAS.splice(0, EXTRAS.length, ...XALL.filter(x => !(b.noX || []).includes(x.id)));
}
const BOOK_STATE = ['tickets', 'retired', 'addons', 'owned', 'orders', 'seatNo', 'sel', 'asg', 'al', 'sold', 'so', 'pd', 'xs', 'xo', 'banner', 'mtTab', 'u3n', 'u3stop', 'u3d', 'last', 'reveal', 'key', 'rev', 'rp', 'mode', 'cm', 'ts', 'midDisc', 'failWhy', 'qrSel', 'holdEnd', 'holdSeen', 'pickFrom', 'v2auto', 'rlist'];   // rlist: this booking's resale listings
const tix = (pre, list) => list.map((x, i) => ({ id: pre + (i + 1), num: x[0], tier: x[1], kind: x[2], seat: { blk: x[3], row: x[4], seat: x[5] }, paid: x[6], qr: (pre === 'm' ? 52000 : 53000) + i + 1, extras: [] }));
const BOOK_TICKETS = {
  mine: () => [],
  mix: () => tix('m', [['WBK-26-05830-01', 'ga1', 'primary', 'GA1', 8, 11, 150], ['WBK-26-05830-02', 'ga1', 'primary', 'GA1', 8, 12, 150], ['WBK-26-05830-03', 'prem', 'primary', 'P', 3, 4, 350], ['WBK-26-05830-04', 'prem', 'primary', 'P', 3, 5, 350], ['WBK-26-R1187', 'ga1', 'resale', 'GA1', 15, 2, 150], ['WBK-26-R1188', 'prem', 'resale', 'P', 7, 9, 350]]),
  same: () => tix('s', [['WBK-26-07712-01', 'ga1', 'primary', 'GA1', 1, 21, 200], ['WBK-26-07712-02', 'ga1', 'primary', 'GA1', 1, 22, 200], ['WBK-26-07712-03', 'ga1', 'primary', 'GA1', 1, 23, 200]]),
};
function freshBook(id) {
  const f = fresh0(), out = {};
  BOOK_STATE.forEach(k => { out[k] = f[k]; });
  if (BOOK_TICKETS[id]) { out.tickets = BOOK_TICKETS[id](); out.seatNo = { prem: { row: 2, seat: 14 }, vip: { row: 1, seat: 6 } }; }
  return out;
}
function switchBook(id) {
  const cur = bookId(); if (!BOOKS[id] && !dynReg(id)) return;
  if (id !== cur) {
    U.books = U.books || {};
    const keep = {}; BOOK_STATE.forEach(k => { keep[k] = U[k]; });
    const next = U.books[id] || freshBook(id);
    U.books[cur] = keep; delete U.books[id];
    BOOK_STATE.forEach(k => { U[k] = next[k]; });
    U.book = id;
  }
  applyBook();
}
function withBook(id, fn) { const cur = bookId(); switchBook(id); try { return fn(); } finally { switchBook(cur); } }
const bookTickets = id => (id === bookId() ? U.tickets : ((U.books || {})[id] || freshBook(id)).tickets);

const nsOf = t => t.ns || (t.ev === undefined && (t.tier === 'ga1' || zoned()) ? { gate: (t.tier === 'ga1' && window.UBOOKS && UBOOKS.gateNow) || ZGATE[t.tier], inner: '3', date: dShort(EV().d), fcfs: true } : null);
const blkOf = t => (zoned() ? ['Zone', tname(t.tier)] : ['Block', t.seat.blk]);
const tLabel = t => nsOf(t) ? (t.tn || tname(t.tier)) + ' · Not seated · ' + nsOf(t).date : (t.tn || tname(t.tier)) + ' · ' + (t.seat.blk === TIERS[t.tier].name[0] ? '' : 'Block ' + t.seat.blk + ' · ') + 'Row ' + t.seat.row + ' · Seat ' + t.seat.seat;
const seatLtr = s => ltr(seatTxt0(s));
const seatTxt0 = s => zoned() && ZBLK[s.blk] ? 'Entry gate ' + ZGATE[ZBLK[s.blk]] : /^GA1$/i.test(s.blk) ? 'Not seated' : 'Block ' + s.blk + ' · Row ' + s.row + ' · Seat ' + s.seat;
const track = (n, d) => { U.log.unshift(n + (d ? ' ' + d : '')); U.log.length = Math.min(U.log.length, 8); try { console.debug('[analytics]', n, d || ''); } catch (e) {} };

// ---------- model ----------
// other events on the Bookings tab (mock): their own tickets, read only, no upgrade offer
const OEV = [
  { order: 'WBK-77412', off: 7, name: 'Angham with the Orchestra', img: 'event-1.png', date: dLong(D_AN, 7) + ' · 8:00 PM', venue: 'Jeddah, Saudi Arabia', tn: 'Gold Circle', bs: 'Reserved seating', inc: ['entry', 'seat'], tickets: [{ tier: 'prem', blk: 'B', row: 5, seat: 7, paid: 450 }, { tier: 'prem', blk: 'B', row: 5, seat: 8, paid: 450 }] },
  { order: 'WBK-77983', off: 0, name: 'BLVD World', img: 'event-3.png', date: dLong(D_BL, 0) + ' · 6:00 PM', venue: 'Riyadh, Saudi Arabia', tn: 'Day Pass', bs: 'Entry to the park', notSeated: true, inc: ['entry', 'stand'], tickets: [20, 21, 22, 23].map(s => ({ tier: 'ga1', blk: 'GA1', row: 8, seat: s, paid: 120 })) },
  { order: 'WBK-77990', off: 0, name: 'Boulevard World', img: 'event-3.png', date: dLong(D_BL, 0) + ' · 6:00 PM', venue: 'Riyadh, Saudi Arabia', tn: 'Entry ticket', bs: 'Entry to the park', notSeated: true, inc: ['entry', 'stand'], cashlessSample: true, demoCard: true, demoN: 2, tickets: [20, 21, 22].map(s => ({ tier: 'ga1', blk: 'GA1', row: 8, seat: s, paid: 49 })) }
];
OEV.forEach((e, i) => { e.tickets = e.tickets.map((x, j) => ({ id: 'o' + i + '_' + j, ev: i, num: 'WBK-26-0' + (5501 + i) + '-0' + (j + 1), ns: e.notSeated ? { date: dShort(D_BL), day: _DW[D_BL.getDay()], gate: 'A' } : null, tier: x.tier, tn: e.tn, bt: e.tn, bs: e.bs, inc: e.inc, kind: 'primary', seat: { blk: x.blk, row: x.row, seat: x.seat }, paid: x.paid, qr: 55010 + i * 100 + j, extras: [] })); });
// each card package gives 1 ticket and 1 card (mapped 1:1); extra entry tickets have no card. The sample booking is 3 packages + 1 separate ticket.
// stack of tickets under a booking card: one 8px peek per extra ticket (max 2, 16px in all), in the tier colours
const stkStyle = ts => { return ''; // peeks removed
   const c = (ts || []).slice(1, 3).map(t => 'var(--tier-' + t.tier + ')'); if (!c.length) return ''; const sh = c.map((x, i) => '0 ' + (16 + i * 16) + 'px 0 ' + (-8 - i * 8) + 'px ' + x).join(','); return ' style="--stk:' + sh + ';--stkh:' + (c.length * 8) + 'px" data-stk="' + c.length + '"'; };
// the sample booking whose tickets come with Tap & Play cards; it stays that booking after some of them have been sent
const isTpBooking = o => !!(o.demoCard || (o.cashlessSample && o.tpBook && o.tickets.length));
const cardCount = o => o.cardN || (o.demoCard ? (o.demoN != null ? o.demoN : (U.bundle === 'card' ? 3 : 0)) : 0);
// wristband packages work the same way: 1 package = 1 ticket + 1 wristband, after the card tickets
const bandCount = o => o.bandN || (o.demoCard && o.demoN == null && U.bundle === 'band' ? 2 : 0);
const bandOf = t => { const o = t.ev !== undefined ? OEV[t.ev] : null; if (!o) return ''; const i = o.tickets.findIndex(x => x.id === t.id), k = i - cardCount(o); if (i < 0 || k < 0 || k >= bandCount(o)) return ''; return (o.bandNames && o.bandNames[k]) || 'Unlimited rides'; };
// The cards a booking names are remembered, so replacing the wallet (Reset, a flow switch, a setup change) cannot leave the booking pointing at a missing card.
// The card face (front) tells a card from a newer one that happens to end in the same four digits.
const BOOKED = new Map();
const walletCard = n => [...(S.cards || []), ...(S.inactive || [])].find(k => k.last4 === n);
function keptNums() { try { return SENTS.flatMap(r => r.tickets.map(t => t.kc).filter(Boolean)); } catch (e) { return []; } }   // cards held back from a transfer (SENTS may not exist yet while loading)
function keepBooked() { OEV.flatMap(o => o.cardNums || []).concat(keptNums()).forEach(n => { const k = walletCard(n), old = BOOKED.get(n); if (k && (!old || frontOf(old) === frontOf(k))) BOOKED.set(n, k); }); }
function bookedCard(n) {   // put a booking's card back into the wallet when it is no longer there
  const k = BOOKED.get(n), now = walletCard(n);
  if (!k || (now && frontOf(now) === frontOf(k))) return;
  if (S.hasCards === false) S.cards = [];
  S.cards = S.cards.filter(c => c !== now);
  k.id = Math.max(0, ...S.cards.map(c => c.id || 0)) + 1; S.cards.push(k); S.hasCards = true; usedLast4.add(n);
}
const removeBooked = removeNow; removeNow = function () { const c = cur(); if (c && BOOKED.get(c.last4) === c) BOOKED.delete(c.last4); return removeBooked.apply(this, arguments); };
const drawBooked = draw; draw = function () { keepBooked(); const r = drawBooked.apply(this, arguments); keepBooked(); return r; };
const cardOf = t => { const o = t.ev !== undefined ? OEV[t.ev] : null; if (!o) return ''; const i = o.tickets.findIndex(x => x.id === t.id); if (i < 0 || i >= cardCount(o)) return '';
  if (o.cardNums && o.cardNums[i]) { bookedCard(o.cardNums[i]); return o.cardNums[i]; }   // the card that was issued for this package
  if (o.demoCard) { const z = (S.cards || []).filter(c => c.zone === 0 && !c.shared && !BOOKED.has(c.last4)); while (z.length < cardCount(o)) { const nc = { id: Math.max(0, ...S.cards.map(k => k.id || 0)) + 1, last4: newLast4(), name: 'JAYANT SHARMA', zone: 0, cash: 0, rides: [], wallet: false, active: true, log: [] }; S.cards.push(nc); z.push(nc); } if (z[i]) { demoPack(z[i], i); return z[i].last4; } }   // sample: the real BLVD cards in the wallet
  return '00' + String(i + 1).padStart(2, '0'); };
// a replaced ticket opened from the list on My Tickets: read only, QR no longer works
const asRetired = i => { const r = U.retired[i]; return r ? { id: 'r' + i, rep: true, num: r.num, tier: r.tier, kind: 'primary', seat: r.seat, paid: r.paid || TP(r.tier), qr: r.qr || 41000 + i, extras: [], to: r.to } : null; };
const tk = id => U.tickets.find(t => t.id === id) || OEV.flatMap(e => e.tickets).find(t => t.id === id) || (/^r\d+$/.test(id) ? asRetired(+id.slice(1)) : null);
const TP = t => TIERS[t].price + (U.pd[t] || 0);
const ciOn = () => U.phase === 'ci' || U.phase === 'cid';
const isCI = t => !!t.ci || ciOn();
const discOn = () => U.phase === 'cid' || U.phase === 'pred' || U.midDisc;
const DISC = 30;
function left(t) { if (U.so[t] || (U.stock === 'out' && t === 'vip')) return 0; let l = TIERS[t].left - (U.sold[t] || 0); if (U.stock === 'low' && t === 'prem') l = Math.min(l, 3); return Math.max(0, l); }
function diff(f, t) { const full = Math.max(0, TP(t) - TP(f)); return discOn() ? { price: Math.round(full * (100 - DISC) / 100), full, disc: DISC } : { price: full, full, disc: 0 }; }
const upgradable = t => t.kind === 'primary' && TIERS[t.tier].rank < 3;
const why = t => t.kind === 'resale' ? C('upg.select.ineligible.resale') : t.kind !== 'primary' ? C('upg.select.ineligible.transferred') : TIERS[t.tier].rank >= 3 ? C('upg.select.ineligible.top') : '';
// upgrade offers belong to the Ticket Upgrades sub flow only: the Send tickets flows show their bookings without them
const upSub = () => (document.body.dataset.sub || 'upgrade') === 'upgrade' && new URLSearchParams(location.search).get('flow') !== 'tickets';
const showBanner = () => upSub() && U.phase !== 'closed' && U.stock !== 'none' && U.tickets.some(upgradable);
const selT = () => U.sel.map(tk).filter(Boolean);
const canUp = t => RANK.some(to => TIERS[to].rank > TIERS[t.tier].rank && left(to) > 0);
const addOnly = () => U.mode === 'addons';
// Phase A redesign (Docs/ticket-upgrades-redesign-plan.md): tickets preselected, one tap for the group, extra price only. "Today" keeps the old flow for comparison.
const NEWF = () => true;   // the Redesign is the only upgrade flow; the "Today" comparison was removed
const needT = () => addOnly() ? [] : selT().filter(canUp);   // selected tickets that still can and must get a tier
const pendingN = () => { if (NEWF()) return 0; const pl = plan(); return needT().filter(t => !pl[t.id]).length; };   // selected tickets still without a tier (redesign: none required, the rest stay as they are)
const cntSel = f => selT().filter(t => t.tier === f).length;
const asgOf = () => U.asg || (U.asg = {});
const alList = () => { const o = []; selT().forEach(t => { const to = asgOf()[t.id]; if (!to) return; let e = o.find(a => a.from === t.tier && a.to === to); if (!e) o.push(e = { from: t.tier, to, n: 0 }); e.n++; }); return o; };
const allocOf = f => alList().filter(a => a.from === f).reduce((n, a) => n + a.n, 0);
const allocAt = (f, t) => (alList().find(a => a.from === f && a.to === t) || { n: 0 }).n;
const cntTo = t => selT().filter(x => asgOf()[x.id] === t).length;
function setAlloc(f, t, n) {
  const a = asgOf(), mine = selT().filter(x => x.tier === f);
  mine.forEach(x => { if (a[x.id] === t) delete a[x.id]; });
  mine.filter(x => !a[x.id]).slice(0, n).forEach(x => { a[x.id] = t; });
}
function maxFor(f, t) { return Math.max(0, Math.min(cntSel(f) - (allocOf(f) - allocAt(f, t)), left(t))); }
function plan() {
  const m = {}; selT().forEach(t => { const to = asgOf()[t.id]; if (to && TIERS[to].rank > TIERS[t.tier].rank) m[t.id] = to; });
  return m;
}
const effTier = (t, pl) => pl[t.id] || t.tier;
const lacks = (t, xid, pl) => !TIERS[effTier(t, pl)].inc.includes(xid) && !t.extras.includes(xid);
const xsN = (x, len) => U.xs[x.id] === true ? len : Math.min(Math.max(0, +U.xs[x.id] || 0), len);   // per-ticket add-on: how many tickets it is added to
const xAllowed = x => !ciOn() || x.live;
function lines() {
  const pl = plan(), seatNo = JSON.parse(JSON.stringify(U.seatNo)), up = [], ex = [];
  selT().forEach(t => {
    const to = pl[t.id]; if (!to) return;
    const sn = seatNo[to], seat = { blk: to === 'prem' ? 'P' : 'V', row: sn.row, seat: sn.seat };
    sn.seat++; if (sn.seat > 34) { sn.seat = 1; sn.row++; }
    const p = diff(t.tier, to); up.push({ t, to, seat, price: p.price, full: p.full, disc: p.disc });
  });
  EXTRAS.filter(xAllowed).forEach(x => {
    if (x.scope === 'pt' && U.xs[x.id]) { const n = xsN(x, selT().filter(t => lacks(t, x.id, pl)).length); if (n) ex.push({ x, n, price: n * x.price }); }
    if (x.scope === 'po' && U.xo[x.id] > 0) ex.push({ x, n: U.xo[x.id], price: U.xo[x.id] * x.price });
  });
  return { up, ex, pl };
}
const fee = sub => Math.round(sub * 0.02);   // placeholder service fee (mock)
const U3_FEE = 20;   // DS3 rebuild: a flat upgrade fee per upgraded ticket, named on Choose upgrade and added at Review
function totals() {
  const L = lines(), exSub = L.ex.reduce((n, l) => n + l.price, 0), sub = L.up.reduce((n, l) => n + l.price, 0) + exSub;
  const sf = NEWF() ? U3_FEE * L.up.length : sub ? fee(sub) : 0;
  return { L, sub, upFee: 0, sf, total: sub + sf, vat: Math.round((sub + sf) * 15 / 115), nUp: L.up.length, nEx: L.ex.length };
}
function recheck() {   // drop assignments whose target tier ran out of stock
  const gone = [], a = asgOf();
  RANK.forEach(to => {
    const ids = selT().filter(t => a[t.id] === to).map(t => t.id); if (!ids.length) return;
    const lf = left(to);
    if (lf <= 0) { ids.forEach(id => delete a[id]); gone.push({ from: '', to, n: ids.length }); }
    else if (ids.length > lf) { ids.slice(lf).forEach(id => delete a[id]); gone.push({ from: '', to, trimmed: true, n: ids.length - lf }); }
  });
  return gone;
}
function trimAlloc() { const a = asgOf(); let d = false; Object.keys(a).forEach(id => { if (!U.sel.includes(id)) { delete a[id]; d = true; } }); return d; }
function pruneSel() { U.sel = U.sel.filter(id => { const t = tk(id); return t && upgradable(t); }); }
function groupTiers() { return RANK.filter(f => U.tickets.some(t => t.tier === f)); }

// ---------- icons ----------
const lu = (n, s = 20) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ((window.LUCIDE || {})[n] || '') + '</svg>';
const wbIc = s => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9.5c0-2 4-3.5 9-3.5s9 1.5 9 3.5v5c0 2-4 3.5-9 3.5s-9-1.5-9-3.5z"/><path d="M3 9.5c0 2 4 3.5 9 3.5s9-1.5 9-3.5"/><rect x="9.5" y="13.6" width="5" height="3.2" rx="1"/></svg>';   // wristband
const svg = (d, s = 20) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
// duotone filled icons (24 grid): main shape in currentColor, second part at 40% of the same colour
const DT = {
  users: '<g transform="scale(.09375)"><path d="M136,108A52,52,0,1,1,84,56,52,52,0,0,1,136,108Z" opacity="0.2"/><path d="M117.25,157.92a60,60,0,1,0-66.5,0A95.83,95.83,0,0,0,3.53,195.63a8,8,0,1,0,13.4,8.74,80,80,0,0,1,134.14,0,8,8,0,0,0,13.4-8.74A95.83,95.83,0,0,0,117.25,157.92ZM40,108a44,44,0,1,1,44,44A44.05,44.05,0,0,1,40,108Zm210.14,98.7a8,8,0,0,1-11.07-2.33A79.83,79.83,0,0,0,172,168a8,8,0,0,1,0-16,44,44,0,1,0-16.34-84.87,8,8,0,1,1-5.94-14.85,60,60,0,0,1,55.53,105.64,95.83,95.83,0,0,1,47.22,37.71A8,8,0,0,1,250.14,206.7Z"/></g>',
  crown: '<g transform="scale(.09375)"><path d="M216.71,99.73l-15.6,93.59a8,8,0,0,1-7.89,6.68H62.78a8,8,0,0,1-7.89-6.68L39.29,99.73l.08,0a19.82,19.82,0,0,0,9.22-4.16h0L88,144l32-73.65h0a20,20,0,0,0,15.92,0h0L168,144l39.39-48.48h0a19.82,19.82,0,0,0,9.22,4.16Z" opacity="0.2"/><path d="M248,80a28,28,0,1,0-51.12,15.77l-26.79,33L146,73.4a28,28,0,1,0-36.06,0L85.91,128.74l-26.79-33a28,28,0,1,0-26.6,12L47,194.63A16,16,0,0,0,62.78,208H193.22A16,16,0,0,0,209,194.63l14.47-86.85A28,28,0,0,0,248,80ZM128,40a12,12,0,1,1-12,12A12,12,0,0,1,128,40ZM24,80A12,12,0,1,1,36,92,12,12,0,0,1,24,80ZM193.22,192H62.78L48.86,108.52,81.79,149A8,8,0,0,0,88,152a7.83,7.83,0,0,0,1.08-.07,8,8,0,0,0,6.26-4.74l29.3-67.4a27,27,0,0,0,6.72,0l29.3,67.4a8,8,0,0,0,6.26,4.74A7.83,7.83,0,0,0,168,152a8,8,0,0,0,6.21-3l32.93-40.52ZM220,92a12,12,0,1,1,12-12A12,12,0,0,1,220,92Z"/></g>',
  gem: '<g transform="scale(.09375)"><path d="M84 52H172L228 108L128 214L28 108Z" opacity="0.2"/><g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M84 52H172L228 108L128 214L28 108Z"/><path d="M28 108H228"/><path d="M84 52L108 108L128 214"/><path d="M172 52L148 108L128 214"/></g></g>',

  pin: '<path fill-rule="evenodd" d="M12 2a7.5 7.5 0 0 0-7.5 7.5c0 5.6 6.2 11.4 6.9 12a1 1 0 0 0 1.2 0c.7-.6 6.9-6.4 6.9-12A7.5 7.5 0 0 0 12 2zm0 10.2a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4z"/><circle cx="12" cy="9.5" r="2.7" fill-opacity=".4"/>',
  car: '<path fill-rule="evenodd" d="M5.6 5h12.8a2 2 0 0 1 1.8 1.2L21.6 10H22a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1.2a2.5 2.5 0 0 1-4.6 0H7.8a2.5 2.5 0 0 1-4.6 0H2a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h.4L3.8 6.2A2 2 0 0 1 5.6 5zM6.2 6.9 5 10h14l-1.2-3.1z"/><path d="M6.2 6.9h11.6l1.2 3.1H5z" fill-opacity=".4"/><circle cx="6.5" cy="18" r="2.2"/><circle cx="17.5" cy="18" r="2.2"/><circle cx="6.5" cy="18" r=".9" fill-opacity=".4"/><circle cx="17.5" cy="18" r=".9" fill-opacity=".4"/>',
  food: '<path d="M4.6 2h1.7v6.2c0 .5.4.9.9.9V2h1.7v7.1c.5 0 .9-.4.9-.9V2h1.7v6.2a3.2 3.2 0 0 1-2.6 3.1V22H7.2V11.3A3.2 3.2 0 0 1 4.6 8.2z"/><path d="M17.2 2c-2.3 1-3.7 3.8-3.7 7.2 0 2.1.7 3.5 1.8 4V22h2.8V2z" fill-opacity=".4"/>',
  bag: '<path d="M5.3 7.5h13.4a1 1 0 0 1 1 .9l1.2 11.6a1 1 0 0 1-1 1.1H4.1a1 1 0 0 1-1-1.1l1.2-11.6a1 1 0 0 1 1-.9z"/><path d="M8.6 9.6V7.2a3.4 3.4 0 0 1 6.8 0v2.4" fill="none" stroke="currentColor" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>'
};
const FA = DT;
const faIcon = (k, sz) => '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + FA[k] + '</svg>';
// Phosphor duotone icons (assets/phosphor/*.svg) for add-ons and perks; anything not listed falls back to the Lucide set
const PHI = {
  "ticket": "<path d=\"M200,128a32,32,0,0,0,32,32v32a8,8,0,0,1-8,8H96V56H224a8,8,0,0,1,8,8V96A32,32,0,0,0,200,128Z\" opacity=\"0.2\"/><path d=\"M232,104a8,8,0,0,0,8-8V64a16,16,0,0,0-16-16H32A16,16,0,0,0,16,64V96a8,8,0,0,0,8,8,24,24,0,0,1,0,48,8,8,0,0,0-8,8v32a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V160a8,8,0,0,0-8-8,24,24,0,0,1,0-48ZM32,167.2a40,40,0,0,0,0-78.4V64H88V192H32Zm192,0V192H104V64H224V88.8a40,40,0,0,0,0,78.4Z\"/>",
  "users": "<path d=\"M136,108A52,52,0,1,1,84,56,52,52,0,0,1,136,108Z\" opacity=\"0.2\"/><path d=\"M117.25,157.92a60,60,0,1,0-66.5,0A95.83,95.83,0,0,0,3.53,195.63a8,8,0,1,0,13.4,8.74,80,80,0,0,1,134.14,0,8,8,0,0,0,13.4-8.74A95.83,95.83,0,0,0,117.25,157.92ZM40,108a44,44,0,1,1,44,44A44.05,44.05,0,0,1,40,108Zm210.14,98.7a8,8,0,0,1-11.07-2.33A79.83,79.83,0,0,0,172,168a8,8,0,0,1,0-16,44,44,0,1,0-16.34-84.87,8,8,0,1,1-5.94-14.85,60,60,0,0,1,55.53,105.64,95.83,95.83,0,0,1,47.22,37.71A8,8,0,0,1,250.14,206.7Z\"/>",
  "crowd": "<path d=\"M168,144a40,40,0,1,1-40-40A40,40,0,0,1,168,144ZM64,56A32,32,0,1,0,96,88,32,32,0,0,0,64,56Zm128,0a32,32,0,1,0,32,32A32,32,0,0,0,192,56Z\" opacity=\"0.2\"/><path d=\"M244.8,150.4a8,8,0,0,1-11.2-1.6A51.6,51.6,0,0,0,192,128a8,8,0,0,1,0-16,24,24,0,1,0-23.24-30,8,8,0,1,1-15.5-4A40,40,0,1,1,219,117.51a67.94,67.94,0,0,1,27.43,21.68A8,8,0,0,1,244.8,150.4ZM190.92,212a8,8,0,1,1-13.85,8,57,57,0,0,0-98.15,0,8,8,0,1,1-13.84-8,72.06,72.06,0,0,1,33.74-29.92,48,48,0,1,1,58.36,0A72.06,72.06,0,0,1,190.92,212ZM128,176a32,32,0,1,0-32-32A32,32,0,0,0,128,176ZM72,120a8,8,0,0,0-8-8A24,24,0,1,1,87.24,82a8,8,0,1,0,15.5-4A40,40,0,1,0,37,117.51,67.94,67.94,0,0,0,9.6,139.19a8,8,0,1,0,12.8,9.61A51.6,51.6,0,0,1,64,128,8,8,0,0,0,72,120Z\"/>",
  "armchair": "<path d=\"M240,128a32,32,0,0,1-32,32v40a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V160a32,32,0,0,1,0-64V72A32,32,0,0,1,80,40h96a32,32,0,0,1,32,32V96A32,32,0,0,1,240,128Z\" opacity=\"0.2\"/><path d=\"M216,88.8V72a40,40,0,0,0-40-40H80A40,40,0,0,0,40,72V88.8a40,40,0,0,0,0,78.4V200a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V167.2a40,40,0,0,0,0-78.4ZM80,48h96a24,24,0,0,1,24,24V88.8A40.07,40.07,0,0,0,168,128H88A40.07,40.07,0,0,0,56,88.8V72A24,24,0,0,1,80,48ZM208.39,152H208a8,8,0,0,0-8,8v40H56V160a8,8,0,0,0-8-8h-.39A24,24,0,1,1,72,128v40a8,8,0,0,0,16,0V144h80v24a8,8,0,0,0,16,0V128a24,24,0,1,1,24.39,24Z\"/>",
  "gamepad-2": "<path d=\"M216.86,207.57a28,28,0,0,1-24.66-7.77L150.09,152H172a51.94,51.94,0,0,0,51.2-61h0l16.36,84.17A28,28,0,0,1,216.86,207.57Z\" opacity=\"0.2\"/><path d=\"M176,112H152a8,8,0,0,1,0-16h24a8,8,0,0,1,0,16ZM104,96H96V88a8,8,0,0,0-16,0v8H72a8,8,0,0,0,0,16h8v8a8,8,0,0,0,16,0v-8h8a8,8,0,0,0,0-16ZM241.48,200.65a36,36,0,0,1-54.94,4.81c-.12-.12-.24-.24-.35-.37L146.48,160h-37L69.81,205.09l-.35.37A36.08,36.08,0,0,1,44,216,36,36,0,0,1,8.56,173.75a.68.68,0,0,1,0-.14L24.93,89.52A59.88,59.88,0,0,1,83.89,40H172a60.08,60.08,0,0,1,59,49.25c0,.06,0,.12,0,.18l16.37,84.17a.68.68,0,0,1,0,.14A35.74,35.74,0,0,1,241.48,200.65ZM172,144a44,44,0,0,0,0-88H83.89A43.9,43.9,0,0,0,40.68,92.37l0,.13L24.3,176.59A20,20,0,0,0,58,194.3l41.92-47.59a8,8,0,0,1,6-2.71Zm59.7,32.59-8.74-45A60,60,0,0,1,172,160h-4.2L198,194.31a20.09,20.09,0,0,0,17.46,5.39,20,20,0,0,0,16.23-23.11Z\"/>",
  "trophy": "<path d=\"M200,48v63.1c0,39.7-31.75,72.6-71.45,72.9A72,72,0,0,1,56,112V48Z\" opacity=\"0.2\"/><path d=\"M232,64H208V48a8,8,0,0,0-8-8H56a8,8,0,0,0-8,8V64H24A16,16,0,0,0,8,80V96a40,40,0,0,0,40,40h3.65A80.13,80.13,0,0,0,120,191.61V216H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V191.58c31.94-3.23,58.44-25.64,68.08-55.58H208a40,40,0,0,0,40-40V80A16,16,0,0,0,232,64ZM48,120A24,24,0,0,1,24,96V80H48v32q0,4,.39,8Zm144-8.9c0,35.52-29,64.64-64,64.9a64,64,0,0,1-64-64V56H192ZM232,96a24,24,0,0,1-24,24h-.5a81.81,81.81,0,0,0,.5-8.9V80h24Z\"/>",
  "sofa": "<path d=\"M240,120v48a8,8,0,0,1-8,8H24a8,8,0,0,1-8-8V120a8,8,0,0,1,8-8V72a8,8,0,0,1,8-8H224a8,8,0,0,1,8,8v40A8,8,0,0,1,240,120Z\" opacity=\"0.2\"/><path d=\"M240,106.17V72a16,16,0,0,0-16-16H32A16,16,0,0,0,16,72v34.17A16,16,0,0,0,8,120v48a16,16,0,0,0,16,16h8v16a8,8,0,0,0,16,0V184H208v16a8,8,0,0,0,16,0V184h8a16,16,0,0,0,16-16V120A16,16,0,0,0,240,106.17ZM224,104h-8a16,16,0,0,0-16,16v16H136V72h88ZM120,72v64H56V120a16,16,0,0,0-16-16H32V72Zm112,96H24V120H40v24a8,8,0,0,0,8,8H208a8,8,0,0,0,8-8V120h16Z\"/>",
  "zap": "<path d=\"M96,240l16-80L48,136,160,16,144,96l64,24Z\" opacity=\"0.2\"/><path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/>",
  "utensils": "<path d=\"M208,40V168H152S152,64,208,40Z\" opacity=\"0.2\"/><path d=\"M72,88V40a8,8,0,0,1,16,0V88a8,8,0,0,1-16,0ZM216,40V224a8,8,0,0,1-16,0V176H152a8,8,0,0,1-8-8,268.75,268.75,0,0,1,7.22-56.88c9.78-40.49,28.32-67.63,53.63-78.47A8,8,0,0,1,216,40ZM200,53.9c-32.17,24.57-38.47,84.42-39.7,106.1H200ZM119.89,38.69a8,8,0,1,0-15.78,2.63L112,88.63a32,32,0,0,1-64,0l7.88-47.31a8,8,0,1,0-15.78-2.63l-8,48A8.17,8.17,0,0,0,32,88a48.07,48.07,0,0,0,40,47.32V224a8,8,0,0,0,16,0V135.32A48.07,48.07,0,0,0,128,88a8.17,8.17,0,0,0-.11-1.31Z\"/>",
  "eye": "<path d=\"M128,56C48,56,16,128,16,128s32,72,112,72,112-72,112-72S208,56,128,56Zm0,112a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\" opacity=\"0.2\"/><path d=\"M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z\"/>",
  "gift": "<path d=\"M208,128v72a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V128Z\" opacity=\"0.2\"/><path d=\"M216,72H180.92c.39-.33.79-.65,1.17-1A29.53,29.53,0,0,0,192,49.57,32.62,32.62,0,0,0,158.44,16,29.53,29.53,0,0,0,137,25.91a54.94,54.94,0,0,0-9,14.48,54.94,54.94,0,0,0-9-14.48A29.53,29.53,0,0,0,97.56,16,32.62,32.62,0,0,0,64,49.57,29.53,29.53,0,0,0,73.91,71c.38.33.78.65,1.17,1H40A16,16,0,0,0,24,88v32a16,16,0,0,0,16,16v64a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V136a16,16,0,0,0,16-16V88A16,16,0,0,0,216,72ZM149,36.51a13.69,13.69,0,0,1,10-4.5h.49A16.62,16.62,0,0,1,176,49.08a13.69,13.69,0,0,1-4.5,10c-9.49,8.4-25.24,11.36-35,12.4C137.7,60.89,141,45.5,149,36.51Zm-64.09.36A16.63,16.63,0,0,1,96.59,32h.49a13.69,13.69,0,0,1,10,4.5c8.39,9.48,11.35,25.2,12.39,34.92-9.72-1-25.44-4-34.92-12.39a13.69,13.69,0,0,1-4.5-10A16.6,16.6,0,0,1,84.87,36.87ZM40,88h80v32H40Zm16,48h64v64H56Zm144,64H136V136h64Zm16-80H136V88h80v32Z\"/>",
  "cup-soda": "<path d=\"M208,88v48a88,88,0,0,1-51.3,80H83.3A88,88,0,0,1,32,136V88Z\" opacity=\"0.2\"/><path d=\"M80,56V24a8,8,0,0,1,16,0V56a8,8,0,0,1-16,0Zm40,8a8,8,0,0,0,8-8V24a8,8,0,0,0-16,0V56A8,8,0,0,0,120,64Zm32,0a8,8,0,0,0,8-8V24a8,8,0,0,0-16,0V56A8,8,0,0,0,152,64Zm96,56v8a40,40,0,0,1-37.51,39.91,96.59,96.59,0,0,1-27,40.09H208a8,8,0,0,1,0,16H32a8,8,0,0,1,0-16H56.54A96.3,96.3,0,0,1,24,136V88a8,8,0,0,1,8-8H208A40,40,0,0,1,248,120ZM200,96H40v40a80.27,80.27,0,0,0,45.12,72h69.76A80.27,80.27,0,0,0,200,136Zm32,24a24,24,0,0,0-16-22.62V136a95.78,95.78,0,0,1-1.2,15A24,24,0,0,0,232,128Z\"/>",
  "cookie": "<path d=\"M224,128a96,96,0,1,1-96-96,48,48,0,0,0,48,48A48,48,0,0,0,224,128Z\" opacity=\"0.2\"/><path d=\"M164.49,163.51a12,12,0,1,1-17,0A12,12,0,0,1,164.49,163.51Zm-81-8a12,12,0,1,0,17,0A12,12,0,0,0,83.51,155.51Zm9-39a12,12,0,1,0-17,0A12,12,0,0,0,92.49,116.49Zm48-1a12,12,0,1,0,0,17A12,12,0,0,0,140.49,115.51ZM232,128A104,104,0,1,1,128,24a8,8,0,0,1,8,8,40,40,0,0,0,40,40,8,8,0,0,1,8,8,40,40,0,0,0,40,40A8,8,0,0,1,232,128Zm-16.31,7.39A56.13,56.13,0,0,1,168.5,87.5a56.13,56.13,0,0,1-47.89-47.19,88,88,0,1,0,95.08,95.08Z\"/>",
  "shirt": "<path d=\"M247.11,78.77l-19.27,36.81a8.44,8.44,0,0,1-7.5,4.42H192V40l51.78,28.25A7.81,7.81,0,0,1,247.11,78.77Zm-238.22,0,19.27,36.81a8.44,8.44,0,0,0,7.5,4.42H64V40L12.22,68.25A7.81,7.81,0,0,0,8.89,78.77Z\" opacity=\"0.2\"/><path d=\"M247.59,61.22,195.83,33A8,8,0,0,0,192,32H160a8,8,0,0,0-8,8,24,24,0,0,1-48,0,8,8,0,0,0-8-8H64a8,8,0,0,0-3.84,1L8.41,61.22A15.76,15.76,0,0,0,1.82,82.48l19.27,36.81A16.37,16.37,0,0,0,35.67,128H56v80a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V128h20.34a16.37,16.37,0,0,0,14.58-8.71l19.27-36.81A15.76,15.76,0,0,0,247.59,61.22ZM35.67,112a.62.62,0,0,1-.41-.13L16.09,75.26,56,53.48V112ZM184,208H72V48h16.8a40,40,0,0,0,78.38,0H184Zm36.75-96.14a.55.55,0,0,1-.41.14H200V53.48l39.92,21.78Z\"/>",
  "cap": "<path d=\"M224,152v32a16,16,0,0,1-25.48,12.88C182.53,185.26,159,176,128,176s-54.53,9.26-70.52,20.88A16,16,0,0,1,32,184V152a160,160,0,0,1,192,0Z\" opacity=\"0.2\"/><path d=\"M128,24A104.12,104.12,0,0,0,24,128v56a24,24,0,0,0,24,24,24.11,24.11,0,0,0,14.18-4.64C74.33,194.53,95.6,184,128,184s53.67,10.52,65.81,19.35A24,24,0,0,0,232,184V128A104.12,104.12,0,0,0,128,24Zm88,104v8.87a166,166,0,0,0-40.94-18.22A167,167,0,0,0,146.19,41.9,88.15,88.15,0,0,1,216,128ZM128,44.27a152.47,152.47,0,0,1,30.4,70.46,170.85,170.85,0,0,0-60.84,0A153.31,153.31,0,0,1,128,44.27ZM109.81,41.9a167,167,0,0,0-28.87,76.76A166,166,0,0,0,40,136.88V128A88.15,88.15,0,0,1,109.81,41.9ZM211.66,191.11a8,8,0,0,1-8.44-.69C189.16,180.2,164.7,168,128,168S66.84,180.2,52.78,190.42a8,8,0,0,1-8.44.69A7.77,7.77,0,0,1,40,184V156.07a152,152,0,0,1,176,0V184A7.77,7.77,0,0,1,211.66,191.11Z\"/>",
  "shopping-bag": "<path d=\"M224,56V200a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z\" opacity=\"0.2\"/><path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM176,88a48,48,0,0,1-96,0,8,8,0,0,1,16,0,32,32,0,0,0,64,0,8,8,0,0,1,16,0Z\"/>",
  "car": "<path d=\"M184,176h40v24a8,8,0,0,1-8,8H192a8,8,0,0,1-8-8ZM32,200a8,8,0,0,0,8,8H64a8,8,0,0,0,8-8V176H32ZM194.11,44.75A8,8,0,0,0,186.8,40H69.2a8,8,0,0,0-7.31,4.75L32,112H224Z\" opacity=\"0.2\"/><path d=\"M240,104H229.2L201.42,41.5A16,16,0,0,0,186.8,32H69.2a16,16,0,0,0-14.62,9.5L26.8,104H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V184h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V120h8a8,8,0,0,0,0-16ZM69.2,48H186.8l24.89,56H44.31ZM64,200H40V184H64Zm128,0V184h24v16Zm24-32H40V120H216ZM56,144a8,8,0,0,1,8-8H80a8,8,0,0,1,0,16H64A8,8,0,0,1,56,144Zm112,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,144Z\"/>",
  "chevrons-up": "<path d=\"M208,200H48l80-80Z\" opacity=\"0.2\"/><path d=\"M133.66,114.34a8,8,0,0,0-11.32,0l-80,80A8,8,0,0,0,48,208H208a8,8,0,0,0,5.66-13.66ZM67.31,192,128,131.31,188.69,192Zm-25-66.34a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,0l80,80a8,8,0,0,1-11.32,11.32L128,51.31,53.66,125.66A8,8,0,0,1,42.34,125.66Z\"/>",
  "ticket-up": "<path d=\"M224,120H176v32H80V120H32l96-96Z\" opacity=\"0.2\"/><path d=\"M229.66,114.34l-96-96a8,8,0,0,0-11.32,0l-96,96A8,8,0,0,0,32,128H72v24a8,8,0,0,0,8,8h96a8,8,0,0,0,8-8V128h40a8,8,0,0,0,5.66-13.66ZM176,112a8,8,0,0,0-8,8v24H88V120a8,8,0,0,0-8-8H51.31L128,35.31,204.69,112Zm8,104a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,216Zm0-32a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h96A8,8,0,0,1,184,184Z\"/>",
  "help": "<path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" opacity=\"0.2\"/><path d=\"M140,180a12,12,0,1,1-12-12A12,12,0,0,1,140,180ZM128,72c-22.06,0-40,16.15-40,36v4a8,8,0,0,0,16,0v-4c0-11,10.77-20,24-20s24,9,24,20-10.77,20-24,20a8,8,0,0,0-8,8v8a8,8,0,0,0,16,0v-.72c18.24-3.35,32-17.9,32-35.28C168,88.15,150.06,72,128,72Zm104,56A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"/>",
  "arrow-down": "<path d=\"M200,144l-72,72L56,144Z\" opacity=\"0.2\"/><path d=\"M207.39,140.94A8,8,0,0,0,200,136H136V40a8,8,0,0,0-16,0v96H56a8,8,0,0,0-5.66,13.66l72,72a8,8,0,0,0,11.32,0l72-72A8,8,0,0,0,207.39,140.94ZM128,204.69,75.31,152H180.69Z\"/>",
  "arrow-up": "<path d=\"M200,112H56l72-72Z\" opacity=\"0.2\"/><path d=\"M205.66,106.34l-72-72a8,8,0,0,0-11.32,0l-72,72A8,8,0,0,0,56,120h64v96a8,8,0,0,0,16,0V120h64a8,8,0,0,0,5.66-13.66ZM75.31,104,128,51.31,180.69,104Z\"/>",
  "map-pin": "<path d=\"M128,24a80,80,0,0,0-80,80c0,72,80,128,80,128s80-56,80-128A80,80,0,0,0,128,24Zm0,112a32,32,0,1,1,32-32A32,32,0,0,1,128,136Z\" opacity=\"0.2\"/><path d=\"M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z\"/>"
};
const luP = (n, s = 20) => PHI[n] ? '<svg width="' + s + '" height="' + s + '" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">' + PHI[n] + '</svg>' : lu(n, s);
const XI0 = {
  zones: luP('map-pin', 24),
  parking: luP('car', 24),
  premium: faIcon('crown', 24),
  food: luP('utensils', 24),
  merch: luP('shopping-bag', 24),
  car: luP('car', 18),
  up: luP('chevrons-up', 18),
  lock: lu('lock', 16),
  globe: lu('globe', 18),
};
// DS3 rebuild: the redesigned flow draws the same add-on glyphs from the WBK icon set; "Today" keeps its old icons
const XI_W = { zones: ['map-pin', 24], parking: ['car-front-view', 24], premium: ['star', 24], food: ['fork-knife', 24], merch: ['shopping-bag-1', 24], car: ['car-front-view', 18], up: ['arrow-up-right', 18], lock: ['lock', 16], globe: ['globe', 18] };
const XI = new Proxy(XI0, { get: (o, k) => { let nf = false; try { nf = NEWF(); } catch (e) {} return nf && XI_W[k] ? wi(XI_W[k][0], XI_W[k][1]) : o[k]; } });
const tick = s => ic('check', s || 14);

// ---------- shared pieces ----------
const langBtn = () => ''; const _langBtnOld = () => '<button class="u-lang" data-act="u_lang" aria-label="' + T('Switch to Arabic', 'التبديل إلى الإنجليزية') + '">' + (AR() ? 'EN' : 'ع') + '</button>';
const EVT = () => bookId() !== 'cs' ? EV().title : T('Counter-Strike 2 · EWC 26', 'كاونتر سترايك ٢ · EWC 26');
const EVV = () => T(EV().dm + ' · ' + EV().venue, CS_AR + ' · ملعب كأس العالم للرياضات الإلكترونية، الرياض');
const stepsBar = n => {
  const s = ['Choose', 'Review', 'Done'], k = n - 1;   // labels kept for screen readers only
  return '<div class="u-steps" role="img" aria-label="Step ' + k + ' of 3: ' + s[k - 1] + '">' + s.map((x, i) => '<span class="' + (i + 1 < k ? 'done' : i + 1 === k ? 'on' : '') + '"><i></i></span>').join('') + '</div>';
};
const chips = (arr, max) => {
  const sh = arr.slice(0, max), more = arr.length - sh.length;
  return sh.map(k => '<span class="tag l u-chip">' + tick(12) + pname(k) + '</span>').join('') + (more > 0 ? '<span class="tag l u-chip u-more">+' + N(more) + ' ' + T('more', 'أخرى') + '</span>' : '');
};
const pill = (txt, cls) => '<span class="tag l u-pill ' + (cls || '') + '">' + txt + '</span>';

// ---------- banner (E1) ----------
const bTitle = () => ciOn() ? C('upg.banner.postcheckin.title') : 'Ticket upgrade available';
const bBody = () => ciOn() ? (discOn() ? 'Upgrades are ' + DISC + '% off now.' : C('upg.banner.postcheckin.body.full')) : 'Pay only the difference to move up a tier.';
// Phase B: one source of offer content for every entry point. Only real data: the lowest extra price, what you gain,
// and seats left only when a tier is genuinely low (5 or fewer). No invented countdowns or "people viewing".
const LOW_SEATS = 5;
function offerInfo(only) {
  const el = U.tickets.filter(t => upgradable(t) && canUp(t) && (!only || t.id === only)); if (!el.length) return null;
  let min = null;
  el.forEach(t => RANK.forEach(to => { if (TIERS[to].rank <= TIERS[t.tier].rank || left(to) <= 0) return; const p = diff(t.tier, to); if (!min || p.price < min.price) min = { price: p.price, full: p.full, to, from: t.tier }; }));
  if (!min) return null;
  const gain = TIERS[min.to].inc.filter(k => !TIERS[min.from].inc.includes(k)).slice(0, 2).map(pname);
  const lowT = RANK.find(to => left(to) > 0 && left(to) <= LOW_SEATS && el.some(t => TIERS[t.tier].rank < TIERS[to].rank));
  const plain = x => 'SAR ' + NF(x);
  return { n: el.length, min, gain, low: lowT ? { to: lowT, n: left(lowT) } : null, disc: discOn() ? DISC : 0, plain,
    lowTxt: lowT ? 'Only ' + left(lowT) + ' ' + tname(lowT) + (left(lowT) === 1 ? ' seat' : ' seats') + ' left' : '' };
}
// banner title and line for the redesign: [html title, plain title, line]
function offerCopy(o) {
  const from = '+' + o.plain(o.min.price);
  if (ciOn()) return o.disc ? ['Upgrades are ' + o.disc + '% off tonight', 'Upgrades are ' + o.disc + '% off tonight', 'From ' + from + ' per ticket · ' + o.gain.join(', ')]
    : ['You can still upgrade tonight', 'You can still upgrade tonight', 'From ' + from + ' per ticket · ' + o.gain.join(', ')];
  return ['Upgrade from ' + from + ' per ticket', 'Upgrade from ' + from + ' per ticket', (o.lowTxt ? o.lowTxt + ' · ' : '') + o.gain.join(', ')];
}
// One gold banner used on the homepage and on My tickets (same markup, same CSS)
function goldBanner(opt) {
  const added = !!opt.added, act = added ? 'u_start' : (opt.act || 'u_start');
  let title = added ? C('upg.banner.done.title') : bTitle(), sub = added ? (eligNow().length ? 'Move up again or add extras.' : 'Your tickets are upgraded.') : (opt.context || !ciOn() ? (n => n + (n === 1 ? ' ticket' : ' tickets') + ' can be upgraded')(U.tickets.filter(upgradable).length) : bBody());
  const o = !added && !opt.final && NEWF() ? offerInfo() : null;   // final: the booking card's peek reads the same in every flow
  if (o) { const c = offerCopy(o); title = c[1]; sub = c[2]; if (opt.context && !ciOn()) { title = 'Upgrade from +' + o.plain(o.min.price); sub = o.lowTxt || 'Per ticket · ' + o.gain[0]; } }   // the peek under a booking card is narrow: shorter title, one line
  // the booking card's strip: a title that says what to do, then a second line that rotates through what is true right now:
  // which tickets, the price (with the saving when there is one), and seats running low. Each entry is [class, shown, spoken].
  const more = [];
  if (opt.final && !added) {
    const x = u3Offer(), n = U.tickets.filter(upgradable).length, all = U.tickets.length;
    title = ciOn() ? 'Upgrade from your seat' : 'Upgrade your tickets';
    sub = all === 1 ? 'Your ticket can upgrade' : n === all ? 'All ' + all + ' can upgrade' : n + ' of ' + all + ' can upgrade';
    if (x) {
      const p = x.min.min, d = discOn() ? DISC : 0;
      more.push(d ? ['u-rot__off', d + '% off, from ' + RP(p, 12), 'Save ' + d + ' percent, now from ' + NF(p) + ' riyals extra per ticket'] : ['', 'From ' + RP(p, 12) + ' extra each', 'From ' + NF(p) + ' riyals extra per ticket']);
      if (x.low) more.push(['u-rot__low', 'Only a few seats left', 'Only a few seats left']);
    }
  }
  const line = more.length ? '<em class="u-rot" data-n="' + (more.length + 1) + '"><span>' + sub + '</span>' + more.map(x => '<span class="' + x[0] + '">' + x[1] + '</span>').join('') + '</em>' : '<em>' + sub + '</em>';
  const tag = opt.span ? 'span' : 'button';   // span: the same banner shown inside a booking card (the card is the button)
  return '<' + tag + ' class="u-ub' + (added ? ' added' : '') + (opt.span ? ' u-ub-in' : '') + (o && o.low && !ciOn() ? ' u-ub-low' : '') + '"' + (opt.span ? '' : ' data-act="' + act + '" aria-label="' + [title, sub].concat(more.map(x => x[2])).join('. ') + '"') + '>'
    + '<span class="u-ub-ic" aria-hidden="true">' + wi('ticket-upgrade', 24) + '</span><span class="u-ub-tx"><b>' + title + '</b>' + line + '</span>'
    + '<span class="u-ub-go" aria-hidden="true">' + lu('arrow-right', 20) + '</span></' + tag + '>';
}
function banner() {
  if (!showBanner()) return '';
  if (U.orders.length) return goldBanner({ added: true });
  if (U.banner === 'collapsed') return '<div class="u-rem"><span>' + lu('chevrons-up', 16) + C('upg.reminder.text') + '</span><button data-act="u_expand">' + C('upg.reminder.view') + '</button></div>';
  return goldBanner({ later: true });
}

// ---------- DS3 rebuild of the upgrade offers (27 Nov 2026; styles in css/upgrades-ds3.css, prefix u3-) ----------
// Built from the real DS3 components in the wbk-ds3 webapp Storybook: Banner, Offer link, List item, Stacked container,
// Summary item, Ticket badge, Count thumb, Ticket row parts, Add button, Stepper, Info row, Summary dock, Price lines, Toast, Sheet.
// Copy: fact first, then the extra price in words ("450 extra per ticket", no plus sign), real seat counts only, no countdowns.
// Icons: wi() from js/wbk-icons.js (WBK icon set); prices: rial() before the figure, sized to the figure.
// RP(amount, riyal size, { num: tabular figures for a changing total, lg: 4px gap for title sizes, minus: a saving })
const RP = (n, z, o) => '<span class="u3-price' + (o && o.lg ? ' u3-price--lg' : '') + '">' + (o && o.minus ? '<span>−</span>' : '') + rial(z || 13) + '<span' + (o && o.num ? ' class="u3-num"' : '') + '>' + NF(n) + '</span></span>';
const U3_CODE = { ga1: 'GA', prem: 'PR', vip: 'VP' }; // two letters at most
const U3_NOTCH = '<svg viewBox="0 0 32 24" aria-hidden="true" focusable="false"><path d="M4 0H28A4 4 0 0 1 32 4V8A4 4 0 0 0 32 16V20A4 4 0 0 1 28 24H4A4 4 0 0 1 0 20V16A4 4 0 0 0 0 8V4A4 4 0 0 1 4 0Z"/></svg>';
const u3Badge = t => '<span class="u3-badge" data-tier="' + t + '" aria-hidden="true">' + U3_NOTCH + '<span>' + U3_CODE[t] + '</span></span>';
const u3Count = (t, n) => '<span class="u3-count">' + u3Badge(t) + (n ? '<span class="u3-count__disc" aria-hidden="true">' + n + '</span>' : '') + '</span>';   // the count is said in the text, never twice
const u3Tag = (kind, txt, size) => '<span class="u3-tag u3-tag--' + (size || 's') + ' u3-tag--' + kind + '"><span>' + txt + '</span></span>';
const U3_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const u3Day = () => (ciOn() ? 'today' : U3_DAYS[D_CS.getDay()]);
const u3Lc = g => (/[A-Z]/.test(g.slice(1)) ? g : g[0].toLowerCase() + g.slice(1));   // keep proper names (Fan Zone) capitalised
const u3Seats = (n, to) => n + ' ' + tname(to) + (n === 1 ? ' ticket' : ' tickets') + ' left';
// what a tier adds over the ticket's own tier, most distinctive first (VIP leads with front row, Premium with the seat)
const U3_PERK_ORDER = ['front', 'fast', 'hall', 'meal', 'seat', 'fan', 'lounge', 'gift', 'stand', 'entry'];
const u3GainK = (f, to) => TIERS[to].inc.filter(k => !TIERS[f].inc.includes(k)).sort((a, b) => U3_PERK_ORDER.indexOf(a) - U3_PERK_ORDER.indexOf(b));
const u3Gain = (f, to) => u3GainK(f, to).map(pname);
const U3_SHORT = { seat: 'Closer zone', fan: 'Fan Zone', lounge: 'Lounge access', gift: 'Welcome pack', front: 'In front of the stage', fast: 'Fast-track entry', hall: 'Esports Hall', meal: 'Meal combo', stand: 'Standing area' };
const u3Perks2 = (f, to) => { const nm = k => (((BOOKS[bookId()].zperk || {})[k] || [])[0]) || U3_SHORT[k] || pname(k); return u3GainK(f, to).slice(0, 2).map((k, i) => (i ? u3Lc(nm(k)) : nm(k))).join(', '); };
// tier card perk strip: what only this tier has, then "Everything in Premium" when the ticket starts below it
const u3Below = (f, to) => RANK.filter(r => TIERS[r].rank < TIERS[to].rank && TIERS[r].rank > TIERS[f].rank);
const u3Strip = (f, to) => { const lower = u3Below(f, to), base = lower.length ? lower[lower.length - 1] : f;
  return u3GainK(base, to).map(pname).concat(lower.length ? ['Everything in ' + tname(base)] : []); };
// "2 GA1 tickets" when they share a tier, otherwise "2 tickets"
const u3Who = list => (list.every(t => t.tier === list[0].tier) ? (list.length > 1 ? list.length + ' ' : '') + tname(list[0].tier) + (list.length > 1 ? ' tickets' : ' ticket') : tixW(list.length));
// one source of offer content for every u3 surface: per target tier, the eligible tickets, live seats, the lowest real extra.
// No offer when the window is closed or nothing is left. A ticket that was upgraded counts again while a higher tier is left.
function u3Offer(only) {
  if (!showBanner()) return null;
  const el = U.tickets.filter(t => upgradable(t) && canUp(t) && (!only || t.id === only)); if (!el.length) return null;
  const tiers = RANK.filter(to => el.some(t => TIERS[t.tier].rank < TIERS[to].rank)).map(to => {
    const es = el.filter(t => TIERS[t.tier].rank < TIERS[to].rank).sort((a, b) => TIERS[a.tier].rank - TIERS[b.tier].rank), lf = left(to);
    const ps = es.map(t => diff(t.tier, to)), min = Math.min(...ps.map(p => p.price)), k = Math.min(es.length, lf);
    return { to, es, n: es.length, lf, k, sold: lf <= 0, min, minFull: Math.min(...ps.map(p => p.full)), vary: ps.some(p => p.price !== min),
      tot: es.slice(0, k).reduce((s, t) => s + diff(t.tier, to).price, 0), low: lf > 0 && lf <= LOW_SEATS, src: es[0].tier, gain: u3Gain(es[0].tier, to) };
  });
  const avail = tiers.filter(x => !x.sold); if (!avail.length) return null;
  const min = avail.reduce((m, x) => (x.min < m.min ? x : m), avail[0]);
  const low = avail.filter(x => x.low).sort((a, b) => a.lf - b.lf)[0] || null;
  return { el, n: el.length, tiers, avail, min, low, disc: discOn() ? DISC : 0, ci: ciOn() };
}
const u3From = (o, x) => (o.avail.length > 1 || x.vary ? 'from ' : '');
// "not now": a close hides that surface for this booking until a later moment (seats run low, then check-in); a second close,
// or "Stop upgrade offers" stops the banners. An upgrade does not: while any ticket can still move up, the strip stays. Moments are ranked so going back to an earlier one is not new.
const U3_MR = { def: 0, low: 1, ci: 2 };
const u3Moment = () => (ciOn() ? 'ci' : (u3Offer() || {}).low ? 'low' : 'def');
const u3Stopped = () => (U.u3n || 0) >= 2 || !!U.u3stop;
const u3Hidden = s => u3Stopped() || !!(U.u3d && U.u3d[s] && U3_MR[u3Moment()] <= U3_MR[U.u3d[s]]);
// (1) Discover home: the Poster card (29 Nov: the owner picked the design panel's poster band direction, B; a second panel then
// set its alignment and spacing, direction d1 "Price row"). The event art runs as a full-width band cropped on a per-event focal
// point (here the goggles and the whole COUNTER STRIKE 2 logo). Under a hard edge: a status line (the event and date, or real
// seats left), the title (what moves up) across the full width, then the action row: the extra price as DS3 Price M at the start
// and one white action at the end, on the amount's baseline (on 320 phones the action takes its own row under the price). On
// event day a "Checked in" tag sits on the art instead of the status line. The whole card is the action's target; the close
// sits on the art. DS3 parts: Banner (large) Graphic Top at in-list size, Media fill, Tag On media S, Price M, Button Primary S,
// Icon button Tertiary XS.
const U3_ART = { src: 'assets/cs2.webp', x: '50%', y: '38%' };   // cs2.webp focal point; other events bring their own (cover fallback: 50% 50%)
// the event's name as the booking shows it: always the short one, on one line (U.evx: any name, for tests only, never saved)
const u3Ev = () => U.evx || 'Counter-Strike 2';
const u3Sr = (t, id) => '<span class="u3-sr"' + (id ? ' id="' + id + '"' : '') + '>' + t + '</span>';
const u3Esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);   // names from event data go into markup and attributes
// status line, always one line: the fact in Caption-1-Bold, a dot, the context in Content-Secondary. Before the event a
// long fact (an event name) gives way with an ellipsis and the date always shows; with seats running low the fact is the
// message, so the dot and the date give way instead (CSS). The fact takes its own direction (a Latin name in an Arabic card is
// cut at its own end). The dot is its own aria-hidden box, so screen readers skip it. text-overflow leaves the rest of a cut
// box empty, so after an ellipsis the gap before the dot can grow by up to one letter, as on iOS and Android.
const u3Status = (kind, fact, ctx, id) => '<p' + (id ? ' id="' + id + '"' : '') + ' class="u3-hstat u3-hstat--' + kind + ' u3-t-caption-1">' + '<b dir="auto" class="u3-t-caption-1-bold u3-c1">' + fact + '</b> <span class="u3-hstat__ctx"><span class="u3-hstat__dot u3-c2" aria-hidden="true">·</span> <span class="u3-c2">' + ctx + '</span></span></p>';   // the spaces are never drawn between flex items; they keep the read-out "left Tue 1 Dec"
// seats running low: one yellow "Few seats left" pill, shared by the home card and the tier cards
const u3FewSeats = (cls, id) => '<span class="u3-seatsleft u3-t-caption-1-bold' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + wi('fire-1', 12) + 'Few left</span>';
const PCT_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9.2 9.2h.01M14.8 14.8h.01"/></svg>';
// (2) My Tickets: the upgrade pill (user's references): gold tickets, the gold headline, one line under it and a chevron; the whole
// pill opens the upgrades. The second line: seats running low first, then a running discount, otherwise the count and the extra
// price. The offer and the plain price each take turns with the count.
function u3MtBanner() {
  const o = u3Offer(); if (!o || u3Hidden('mt')) return '';
  const best = o.min, from = !!best.vary || o.avail.length > 1, n = U.tickets.length;
  const price = (from ? T('From', 'من') + ' ' : '') + RP(best.min, 13);
  // drawn by the strip both designs share (js/upgrade-strip.js)
  return UPSTRIP.html({ act: 'data-act="u_start"', title: T(upHeadline(), 'ترقيات التذاكر متاحة لك'), price,
    count: T(UPSTRIP.count(o.n, n), n === 1 ? 'يمكنك ترقية تذكرتك' : 'يمكنك ترقية ' + N(o.n) + ' من ' + tixW(n)),
    each: o.n === 1 ? T('extra', 'إضافية') : T('extra each', 'إضافية لكل تذكرة'),
    off: o.disc ? T(o.disc + '% OFF', 'خصم ' + N(o.disc) + '٪') : '', low: o.low ? T('Only a few upgrades left', 'لم يتبق سوى القليل') : '' });
}
// after a close on My Tickets: a passive Offer link line at the end of the list, so the way back stays
const u3MtLine = () => (u3Offer() && u3Hidden('mt') ? '<div class="u3 u3-mtline"><button class="u3-offerline" data-act="u_start">' + wi('ticket-upgrade', 18) + '<span class="u3-offerline__label u3-t-body">See upgrade options</span></button></div>' : '');
// (2b) Bookings tab and home card: the booking card's last row (the BookingListCard social-row slot), after a hairline
function u3PeekRow(act) {
  if (!u3Offer()) return '';
  return '<span class="u3 u3-peekrow" data-act="' + (act || 'u_start') + '">' + wi('ticket-upgrade', 24) + '<span class="u3-peek__text u3-t-body-s"><span class="u3-c1">' + (exDesign() ? (U.stock === 'low' ? 'Only a few upgrades left' : discOn() ? DISC + '% off the price difference' : 'Ticket upgrade available') : 'Ticket upgrade available') + '</span></span>' + lu('chevron-right', 18) + '</span>';
}
// (3) Booking confirmed: Section title + Stacked container + Summary item rows, after the order
function u3ConfOffer() {
  const o = NEWF() && !U.orders.length ? u3Offer() : null; if (!o) return '';
  const rows = o.avail.map(x => {
    const title = (x.k < x.n ? x.k + ' of your ' + x.n + ' tickets' : tixW(x.n)) + ' to ' + tname(x.to);   // the count lives in the title
    return '<div class="u3-row"><span class="u3-row__mark">' + u3Badge(x.to) + '</span><span class="u3-row__text"><span class="u3-row__title"><span class="u3-t-body u3-c1">' + title + '</span>' + (x.low ? u3Tag('urgent', x.lf + ' left', 'xs') : '') + '</span><span class="u3-t-body-s u3-c2">' + u3Perks2(x.src, x.to) + '</span></span>'
      + '<span class="u3-pricecol"><span class="u3-pricecol__now u3-t-body-s-bold u3-c1">' + (x.vary ? '<span class="u3-pricecol__from">From</span>' : '') + RP(x.min, 13) + '</span><span class="u3-pricecol__unit">extra each</span></span></div>';
  }).join('<hr class="u3-row__rule">');
  return '<section class="u3 u3-confoffer is-in" aria-labelledby="u3coH"><header class="u3-confoffer__head"><h2 id="u3coH" class="u3-t-title-section u3-c1">Upgrade your tickets</h2><p class="u3-t-body-s u3-c2">Extra per ticket, VAT included. Upgrade fee ' + RP(U3_FEE, 11) + ' per ticket.</p></header>'
    + '<div class="u3-offercard">' + rows + '<div class="u3-offercard__after"><span class="u3-t-body-s u3-c2">Decide now, or later in My&nbsp;Tickets.</span><button class="u3-btn u3-btn--primary u3-btn--s" data-act="u_start">See upgrades</button></div></div></section>';
}
// Navigation bar (Back, Help) and Page title for the flow screens; the event-day Prompt is chrome under the bar
// DS3 Progress Bar, Steps: where the person is in the upgrade flow (Choose a tier only when the booking holds more than one tier)
const u3Steps = () => { const names = { uptier: 'Choose a tier', upick: 'Select tickets', ucfg: 'Choose your upgrade', uadd: 'Add-ons', urev: 'Review and pay' }, list = []; if (manyTiers()) list.push('uptier'); list.push('upick');   // always shown, with one ticket too (owner, 29 Dec)
  list.push('ucfg'); if (u3AddStep()) list.push('uadd'); list.push('urev');
  const k = list.indexOf(S.screen); if (k < 0) return ''; return '<div class="u3 u3-steps" role="img" aria-label="Step ' + (k + 1) + ' of ' + list.length + ': ' + names[list[k]] + '">' + list.map((x, n) => '<span class="' + (n < k ? 'is-done' : n === k ? 'is-on' : '') + '"></span>').join('') + '</div>'; };
const u3Hdr = o => { const h = hdr(o), p = h.lastIndexOf('</div>'); return h.slice(0, p) + u3Steps() + h.slice(p); };
const HOLD_MS = 5 * 60 * 1000;   // how long the seats are held on Review and pay (prototype value)
const u3TimerHtml = () => '<span class="u3-timer" role="timer" aria-label="Time left to pay"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="u3-timer__bg" cx="22" cy="22" r="20"/><circle class="u3-timer__fg" cx="22" cy="22" r="20" pathLength="100"/></svg><b class="u3-t-caption-1">5:00</b></span>';
const u3FlowTop = (help, ttl, sub, timer) => u3Hdr({ lead: ttl ? '' : 'back', title: ttl || '', two: !!ttl, sub: sub || '', center: false, left: true, trailHtml: (timer ? u3TimerHtml() : '') + (help ? '<button class="bi" data-act="u_intro_open" aria-label="How upgrades work">' + wi('circle-questionmark', 20) + '</button>' : (ttl ? '' : '<span class="sp"></span>')) + (ttl ? bi('close', 'u_exit') : '') });
const u3PageTitle = (title, tag) => '<div class="u3 u3-pagetitle"><h1 class="u3-t-title-screen u3-c1">' + title + (tag ? '<span class="u3-optag u3-t-caption-1">' + tag + '</span>' : '') + '</h1></div>';
// (5) Choose upgrade: the selection as a plain one-line row under the title, with Change
// Choose your upgrade, under the tier cards (both layouts): Compare tiers as a navigation row (DS3 List item - Navigation, trailing chevron),
// then the price note as one info line with an icon, start-aligned
function u3CmpFoot(n) {
  return (n > 1 ? '<div class="u3 u3-compare"><button class="u3-cmprow" data-act="u_cmpall"><span class="u3-cmprow__text"><span class="u3-t-body-bold u3-c1">Compare tiers</span><span class="u3-t-body-s u3-c2">See what each tier includes</span></span>' + wi('chevron-right', 20) + '</button></div>' : '')
    + '<div class="u3 u3-note u3-t-body-s u3-c2">' + wi('circle-info', 16) + '<p>Prices include VAT. Your total also includes an upgrade fee of ' + RP(U3_FEE, 11) + ' per ticket.</p></div>';
}
function u3InfoRow(sel) {
  const g = RANK.map(f => [f, sel.filter(x => x.tier === f).length]).filter(x => x[1]);
  const one = sel[0], sub = g.length > 1 ? g.map(x => x[1] + ' ' + tname(x[0])).join(', ') : one ? tname(one.tier) + (nsOf(one) ? ' · Gate ' + nsOf(one).gate : ' · ' + TUI[one.tier].loc.replace(' · ', ', ')) : 'Choose at least 1 ticket';
  return '<div class="u3"><button class="u3-inforow" data-act="u_editsel" aria-label="Upgrading ' + tixW(sel.length) + ', ' + sub + '. Change tickets"><span class="u3-inforow__lead">' + wi('ticket-upgrade', 24) + '</span><span class="u3-inforow__text"><span class="u3-t-body-bold u3-c1">Upgrading ' + tixW(sel.length) + '</span><span class="u3-t-body-s u3-c2">' + sub + '</span></span><span class="u3-inforow__btn">Change</span></button></div>';
}
// (5) Tier card, composed from Ticket row parts, Ticket badge, TicketTags, Add button, Stepper and Tag
function u3TierCard(to) {
  const el = eligFor(to).sort((a, b) => TIERS[a.tier].rank - TIERS[b.tier].rank); if (!el.length) return '';
  const lf = left(to), sold = lf <= 0, n = cntTo(to), a = asgOf(), all = selT().length;
  const ps = el.map(t => diff(t.tier, to)), min = Math.min(...ps.map(p => p.price)), minFull = Math.min(...ps.map(p => p.full)), vary = ps.some(p => p.price !== min);
  const k = Math.min(el.length, lf), disc = discOn() ? DISC : 0;
  const notes = sold && !cntTo(to) ? '<span class="u3-soldpill">Sold out</span>' : '';
  const low = !sold && lf <= LOW_SEATS ? u3FewSeats() : '';   // beside the price   // a price carries its own saving, so no Offers tag on a priced card
  // price at the start (amount, the old price struck beside it, what it is per), pills at the end (saving, seats running low)
  const price = '<span class="u3-tprice"><span class="u3-tprice__main"><span class="u3-tprice__line"><span class="u3-pricecol__now u3-t-title-section u3-c1">' + (vary ? '<span class="u3-pricecol__from u3-t-body-s u3-c2">From</span>' : '') + RP(min, 18) + '</span>'
    + (disc && !sold ? u3Sr('was ' + NF(minFull) + ' riyals') + '<s class="u3-tprice__was" aria-hidden="true">' + RP(minFull, 11) + '</s>' : '') + '</span><span class="u3-pricecol__unit u3-c2">extra per ticket</span></span>'
    + (disc && !sold || low ? '<span class="u3-tprice__pills">' + (disc && !sold ? '<span class="u3-tprice__off u3-t-caption-1-bold">' + disc + '% off</span>' : '') + low + '</span>' : '') + '</span>';
  const pills = (disc && !sold ? '<span class="u3-tprice__off u3-t-caption-1-bold">' + disc + '% off</span>' : '') + low;   // the picture card keeps these on a row of their own
  // allocation: what this tier does for this group, in one sentence
  const grp = list => RANK.map(f => [f, list.filter(t => t.tier === f)]).filter(x => x[1].length).map(x => RP(diff(x[0], to).price, 11) + (x[1].length > 1 ? ' each for ' : ' for ') + x[1].length + ' ' + tname(x[0]));
  const goes = list => RANK.map(r => [r, list.filter(t => a[t.id] === r)]).filter(x => x[1].length).map(x => ' ' + (x[1].length === 1 ? 'Your ' + tname(x[1][0].tier) + ' ticket goes' : tixW(x[1].length) + ' go') + ' to ' + tname(x[0]) + '.').join('');
  const stays = list => (list.length ? ' Your ' + u3Who(list) + (list.length > 1 ? ' stay as they are.' : ' stays as it is.') : '');
  const others = selT().filter(t => !el.includes(t));
  let alloc = '';
  if (!sold && !n) {
    if (k < el.length) alloc = lf + ' left for your ' + el.length + ' tickets. Your ' + u3Who(el.slice(0, k)) + (k > 1 ? ' move' : ' moves') + ' first.';
    else if (vary) alloc = grp(el).join(', ') + '.';
    else if (el.length < all) alloc = 'For your ' + u3Who(el) + '.' + stays(others.filter(t => !a[t.id])) + goes(others.filter(t => a[t.id]));
  } else if (n) {
    const mine = el.filter(t => a[t.id] === to), rest = el.filter(t => a[t.id] !== to), mix = RANK.filter(f => mine.some(t => t.tier === f)).length > 1 || vary;
    if (n < el.length || mix) alloc = grp(mine).join(', ') + '.' + goes(rest.filter(t => a[t.id])) + stays(rest.filter(t => !a[t.id]));
    else if (el.length < all) alloc = 'For your ' + u3Who(el) + '.' + stays(others.filter(t => !a[t.id])) + goes(others.filter(t => a[t.id]));
  }
  const tot = n ? lines().up.filter(l => l.to === to).reduce((s, l) => s + l.price, 0) : el.slice(0, k).reduce((s, t) => s + diff(t.tier, to).price, 0), cnt = n || k;
  const sum = sold && !n ? '' : '<span class="u3-tier__sum"><span class="u3-t-body-bold u3-c1">' + RP(tot, 14, { num: 1 }) + '</span><span class="u3-t-body-s u3-c2">for ' + (cnt === all && cnt > 1 ? 'all ' : '') + cnt + '</span></span>';
  const label = el.length === 1 ? 'Upgrade' : k < el.length || k < all ? 'Upgrade ' + tixW(k) : 'Upgrade all ' + k;
  // one tier only, so the choice is a toggle: add it, or tap Added to take it off
  const ctl = sold && !n ? '<span class="u3-soldpill">Sold out</span>'
    : !n ? '<button class="u3-add" data-act="u_tall" data-t="' + to + '" aria-pressed="false" aria-label="' + label + ' to ' + tname(to) + ', ' + NF(tot) + ' riyals extra">' + wi('plus-medium', 16) + '<span>' + label + '</span></button>'
    : '<button class="u3-add is-added" data-act="u_toff" aria-pressed="true" aria-label="' + tname(to) + ' added. Remove it">' + wi('checkmark-1', 16) + '<span>Added</span></button>';
  if (U.tdet === 'vis') return '<article class="u3-tier uz-card' + (n ? ' is-on' : '') + (sold ? ' is-soldout' : '') + '" data-tier="' + to + '">' + uzView(to, 'View from ' + tname(to))
    + '<div class="uz-card__hd"><div><button class="u3-tier__name u3-t-body-l-bold" data-act="u_tdet" data-f="' + el[0].tier + '" data-t="' + to + '" aria-label="' + tname(to) + ' details">' + tname(to) + wi('circle-info', 16) + '</button><p class="u3-tier__desc u3-t-body-s u3-c2">' + TIERS[to].cap[0].split(',')[0] + '</p></div>' + price.replace(/<span class="u3-tprice__pills">.*$/, '</span>') + '</div>'
    + (notes || pills ? '<div class="u3-tier__notes">' + notes + pills + '</div>' : '') + uzGain(el[0].tier, to)
    + (alloc ? '<div class="u3-tier__note">' + wi('ticket', 16) + '<p class="u3-tier__alloc u3-t-body-s u3-c1">' + alloc.trim() + '</p></div>' : '')
    + (sold && !n ? '' : '<div class="u3-tier__act"><div class="u3-slot">' + ctl + '</div>' + sum + '</div>') + '</article>';
  return '<article class="u3-tier' + (n ? ' is-on' : '') + (sold ? ' is-soldout' : '') + '" data-tier="' + to + '">' + (notes ? '<div class="u3-tier__notes">' + notes + '</div>' : '')
    + '<div class="u3-tier__top"><span class="u3-tier__art" data-tier="' + to + '" aria-hidden="true">' + u3Badge(to) + '</span><div class="u3-tier__titles"><button class="u3-tier__name u3-t-body-l-bold" data-act="u_tdet" data-f="' + el[0].tier + '" data-t="' + to + '" aria-label="' + tname(to) + ' details">' + tname(to) + wi('circle-info', 16) + '</button><p class="u3-tier__desc u3-t-body-s u3-c2">' + TIERS[to].cap[0] + '</p>' + price + '</div></div>'
    + (u3Para(to) ? u3Para(to) : '<ul class="u3-perks">' + u3Strip(el[0].tier, to).sort((a, b) => b.startsWith('Everything in ') - a.startsWith('Everything in ')).map(g => '<li class="u3-t-body-s u3-c1' + (g.startsWith('Everything in ') ? ' is-all' : '') + '">' + wi('checkmark-1', 16) + '<span>' + g + '</span></li>').join('') + '</ul>')
    + (alloc ? '<div class="u3-tier__note">' + wi('ticket', 16) + '<p class="u3-tier__alloc u3-t-body-s u3-c1">' + alloc.trim() + '</p></div>' : '')
    + (sold && !n ? '' : '<div class="u3-tier__act"><div class="u3-slot">' + ctl + '</div>' + sum + '</div>') + '</article>';
}
// (5) Summary dock: the tray with the count and the upgrades total; proceeding is Primary; a blocked step says why
// "Skip add-ons" is the secondary button (owner, 28 Dec): with an add-on picked it is the pink "Review and pay"
const u3NextCls = () => (u3Next() === 'Skip add-ons' ? 'u3-btn--secondary' : 'u3-btn--primary');
function u3Dock(t) {
  const n = t.nUp, e = t.nEx, any = n + e > 0;
  const lbl = (n ? n + (n === 1 ? ' upgrade' : ' upgrades') : '') + (n && e ? ', ' : '') + (e ? e + (e === 1 ? ' add-on' : ' add-ons') : '');
  const over = RANK.find(to => cntTo(to) > left(to));
  const act = over ? '<button class="u3-dock__block" data-act="u_u3over" data-t="' + over + '">' + (left(over) ? u3Seats(left(over), over) + '. Choose fewer to continue.' : tname(over) + ' is sold out. Choose another tier.') + '</button>'
    : '<button class="u3-btn ' + u3NextCls() + ' u3-btn--l u3-btn--full" data-act="u_checkout"' + (any ? '' : ' tabindex="-1"') + '>' + u3Next() + '</button>';
  return '<div class="u3 u3-dockwrap' + (any ? '' : ' is-hidden') + '"' + (any ? '' : ' aria-hidden="true"') + '><div class="u3-dock"><button class="u3-dock__bar" data-act="u_sum" aria-label="' + lbl + ', ' + NF(t.sub) + ' riyals. Show details"><span class="u3-dock__count u3-t-body u3-c1">' + lbl + '</span>'
    + '<span class="u3-dock__tot u3-t-body u3-c1" aria-live="polite">' + RP(t.sub, 14, { num: 1 }) + wi('chevron-down-medium', 16) + '</span></button>' + act + '</div></div>';
}
// upgrade lines grouped by move (GA1 to VIP x2, Premium to VIP x1), shared by the dock panel, Review and the receipt
const u3Moves = list => { const g = []; list.forEach(l => { const f = l.t ? l.t.tier : l.from; let x = g.find(y => y.from === f && y.to === l.to); if (!x) g.push(x = { from: f, to: l.to, n: 0, full: 0, price: 0 }); x.n++; x.full += l.full != null ? l.full : l.price; x.price += l.price; }); return g; };
const u3Line = (mark, title, sub, amt, info) => '<div class="u3-row"><span class="u3-row__mark">' + mark + '</span><span class="u3-row__text"><span class="u3-t-body u3-c1">' + title + '</span><span class="u3-t-body-s u3-c2">' + sub + '</span></span><span class="u3-t-body-s u3-c1">' + RP(amt, 13) + '</span>' + (info || '') + '</div>';
// one add-on thumbnail for the picker, Review, confirmation and the Add-ons tab: the product photo where one exists (x.img), else the category icon on a neutral tile
const xThumb = (x, cls) => { const f = xById(x.id) || x; return '<span class="u-xth' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + (f.img ? '<img src="assets/' + f.img + '" alt="">' : XI[f.cat]) + '</span>'; };
const u3XSub = l => RP(l.x.price, 11) + (l.x.scope === 'pt' ? ' per ticket' : l.x.cat === 'parking' ? ' per car' : ' per item');
// (6) Review and pay: Order summary card in a Stacked container, Pay with (List item Select), Price lines
// "Tier details" switch: the organiser's paragraph about the tier, or '' to show the perks list (also when a tier has no paragraph)
const u3Para = t => U.tdet === 'para' && TIERS[t].about ? '<p class="v2-about u3-t-body-s u3-c1">' + TIERS[t].about + '</p>' : '';
function u3Review() {
  const t = totals(), L = t.L, g = u3Moves(L.up);
  const full = g.reduce((s, x) => s + x.full, 0), off = L.up.reduce((s, l) => s + (l.full - l.price), 0), exs = L.ex.reduce((s, l) => s + l.price, 0);
  const vat = Math.round(t.total * 15 / 115 * 100) / 100;
  const upRows = g.map(x => u3Line(u3Count(x.to, x.n), tname(x.from) + ' to ' + tname(x.to), tixW(x.n) + ' · ' + (zoned() ? 'Gate ' + ZGATE[x.to] : TUI[x.to].area), x.full, '<button class="u3-disc" data-act="u_tdet" data-f="' + x.from + '" data-t="' + x.to + '" aria-label="What ' + tname(x.to) + ' includes">' + wi('circle-info', 16) + '</button>')).join('<hr class="u3-row__rule">');
  const exRows = L.ex.map(l => u3Line(xThumb(l.x), (l.n > 1 ? l.n + ' × ' : '') + pname(l.x.id), u3XSub(l), l.price)).join('<hr class="u3-row__rule">');
  const pl = (k, v, cls) => '<div class="u3-pline' + (cls ? ' ' + cls : '') + '"><span class="u3-t-body u3-c2">' + k + '</span><span class="u3-t-body u3-c1">' + v + '</span></div>';
  const pm = (k, mark, label) => '<button class="u3-pmrow' + (U.pm === k ? ' is-on' : '') + '" role="radio" aria-checked="' + (U.pm === k) + '" data-act="u_pm" data-k="' + k + '"><span class="u3-pmrow__mark">' + mark + '</span><span class="u3-pmrow__label u3-t-body u3-c1">' + label + '</span><span class="u3-radio' + (U.pm === k ? ' is-on' : '') + '" aria-hidden="true">' + (U.pm === k ? wi('checkmark-1', 14) : '') + '</span></button>';
  if (!t.nUp && !t.nEx) return '<div class="u3 u3-empty"><p class="u3-t-title-section u3-c1">Nothing to pay yet</p><button class="u3-btn u3-btn--primary u3-btn--m" data-act="u_u3edit">Back to upgrades</button></div>';
  const ev = '<div class="u3-ordercard__event"><img src="assets/' + EV().img + '" alt=""><div><b class="u3-t-body-bold u3-c1">' + EV().title + '</b><span class="u3-t-body-s u3-c2">' + EV().venue + '</span></div></div>';   // date and time are in the header
  const failed = U.u3fail ? '<div class="u3-alert u3-alert--neg" role="alert">' + wi('circle-x', 24) + '<div><p class="u3-t-body-l-bold u3-cneg">Payment didn’t go through</p><p class="u3-t-body-s u3-c1">You weren’t charged. Try again, or pick another way to pay.</p></div></div>' : '';
  return '<div class="u3 u3-review">' + failed
    + '<section class="u3-sec"><div class="u3-sectitle"><h2 class="u3-t-title-body u3-c1">' + (t.nUp ? 'Your upgrade' : 'Your add-ons') + '</h2><button class="btn sec sm" data-act="u_u3edit" aria-label="Edit upgrade">Edit</button></div>'
    + '<div class="u3-ordercard">' + ev
    + (g.length ? '<p class="u3-ordercard__head u3-t-body-s u3-c2">Upgrades (' + t.nUp + ')</p>' + upRows : '') + (L.ex.length ? '<p class="u3-ordercard__head u3-t-body-s u3-c2">Add-ons (' + L.ex.length + ')</p>' + exRows : '') + '</div>'
    + (g.length ? '<p class="u3-ordernote u3-t-body-s u3-c2">Your new zone, gate and QR codes replace the current ones as soon as you pay.</p>' : '') + '</section>'
    + '<section class="u3-sec"><div class="u3-sectitle"><h2 class="u3-t-title-body u3-c1">Pay with</h2></div><div class="u3-pmlist" role="radiogroup" aria-label="Payment method">' + pm('apple', APPLE_PAY_MARK(), 'Apple Pay') + pm('card', wi('credit-card-1', 24), 'Debit or credit card') + '</div></section>'
    + '<section class="u3-sec"><div class="u3-sectitle"><h2 class="u3-t-title-body u3-c1">Price details</h2></div><div class="u3-pricecard">'
    + (full ? pl('Upgrades', RP(full, 13, { num: 1 })) : '') + (exs ? pl('Add-ons', RP(exs, 13, { num: 1 })) : '') + (off ? pl((ciOn() ? 'Event-day ' : 'Upgrade discount ') + DISC + '% off', RP(off, 13, { num: 1, minus: 1 }), 'is-off') : '') + (t.nUp && t.sf ? pl('Upgrade fee', RP(t.sf, 13, { num: 1 })) : '')
    + '<hr class="u3-pline__rule"><div class="u3-ptotal"><span class="u3-t-body-l-bold u3-c1">Total Incl. VAT</span><span class="u3-ptotal__fig"><span class="u3-t-title-body u3-c1">' + RP(t.total, 17, { num: 1 }) + '</span><span class="u3-t-caption-1 u3-c2 u3-vat">VAT ' + rial(11) + NF2(vat) + '</span></span></div></div>'
    // checked in already (usability review 13 Dec, P0): warn before paying, right above the terms and the Pay button
    + (ciOn() && t.nUp ? '<div class="msg warn u-msg u3-cinote">' + lu('triangle-alert', 18) + '<p>' + ciMsg(alList().map(a => a.to), t.nUp) + ' ' + T('Your current QR stops working as soon as you pay. This upgrade can’t be refunded.', 'يتوقف رمز QR الحالي فور الدفع. لا يمكن استرداد هذه الترقية.') + '</p></div>' : '')
    + '<p class="u3-terms u3-t-body u3-c2">By paying, you agree to the <button class="u3-inlinelink" data-act="u_terms">upgrade terms</button>.</p></section></div>';
}
const u3PayDock = () => { const t = totals(), ap = U.pm === 'apple';
  return '<div class="u3 u3-btndock"><button class="u3-pay ' + (ap ? 'u3-pay--applepay' : 'u3-pay--card') + '" data-act="u_pay">' + (ap ? '<span>Pay with</span><img src="assets/apple-pay-black.png" alt="Apple Pay" width="55" height="22" draggable="false">' : '<span>Pay</span>' + RP(t.total, 17, { num: 1, lg: 1 })) + '</button></div>'; };
// Sheets opened from the u3 screens: one shell (drawer, 38 corners), DS3 content, no full tier prices, no plus signs
const u3Sheet = (title, sub, body, foot, cls) => '<div class="drawer u-sheet u3-sheet' + (cls ? ' ' + cls : '') + '">' + sheetHd(title, sub) + '<div class="db u-sdb u3 u3-sheet__body">' + body + '</div>' + (foot ? '<div class="u-foot u3 u3-sheet__foot">' + foot + '</div>' : '') + '</div>';
SHEETS.u3sum = function () {
  const t = totals(), L = t.L, g = u3Moves(L.up);
  const amt = (n, minus) => RP(n, 13, { num: 1, minus: minus ? 1 : 0 });
  const row = (k, v, cls) => '<div class="u3-bill__row' + (cls ? ' ' + cls : '') + '"><span>' + k + '</span><span>' + v + '</span></div>';
  // one card per move, worked per ticket: new tier price, less the ticket you hold, less the offer, equals the extra per ticket
  const moves = g.map(x => { const per = x.price / x.n, off = x.full / x.n - per;
    return '<section class="u3-bill" aria-label="' + tname(x.from) + ' to ' + tname(x.to) + ', per ticket">'
      + '<header class="u3-bill__head"><span class="u3-bill__path" aria-hidden="true">' + u3Badge(x.from) + wi('arrow-right', 16) + u3Badge(x.to) + '</span>'
      + '<span class="u3-bill__title"><b class="u3-t-body-bold u3-c1">' + tname(x.from) + ' to ' + tname(x.to) + '</b><span class="u3-t-caption-1 u3-c2">' + tixW(x.n) + ' · ' + TUI[x.to].area + '</span></span></header>'
      + row(tname(x.to) + ' ticket', amt(TP(x.to)))
      + row('Your ' + tname(x.from) + ' ticket', amt(TP(x.to) - x.full / x.n, true))
      + (off > 0 ? row(DISC + '% off', amt(off, true), 'is-off') : '')
      + row('Extra per ticket', amt(per), 'is-result') + '</section>'; }).join('');
  const n = t.nUp, up = g.reduce((s, x) => s + x.price, 0), saved = g.reduce((s, x) => s + x.full - x.price, 0), vat = Math.round(t.total * 15 / 115 * 100) / 100;
  const sum = '<section class="u3-bill u3-bill--sum" aria-label="Total">'
    + (n ? row('Upgrades × ' + n, amt(up)) : '')
    + L.ex.map(l => row((l.n > 1 ? l.n + ' × ' : '') + pname(l.x.id), amt(l.price))).join('')
    + (n && t.sf ? row('Upgrade fee × ' + n, amt(t.sf)) : '')
    + '<div class="u3-bill__total"><span><b class="u3-t-body-l-bold u3-c1">Total</b><span class="u3-t-caption-1 u3-c2">Includes VAT of <span class="u3-price">' + rial(10) + '<span>' + NF2(vat) + '</span></span></span></span>'
    + '<span class="u3-t-title-section u3-c1">' + RP(t.total, 17, { num: 1 }) + '</span></div>'
    + (saved > 0 ? '<p class="u3-bill__saved">' + wi('percent', 16) + '<span>You save ' + RP(saved, 12) + ' with this offer</span></p>' : '') + '</section>';
  return u3Sheet(n ? 'Your upgrade' : 'Your add-ons', 'How your total adds up', moves + sum, '<button class="u3-btn ' + u3NextCls() + ' u3-btn--l u3-btn--full" data-act="u_checkout">' + u3Next() + '</button>');
};
// ---------- Tier details: stand preview, every benefit, and the price with Continue ----------
// Stand preview: a photo or render per booking and tier can be dropped in (BOOKS[...].views = { vip: 'assets/views/vip.webp' }).
// Until one exists, a drawn plan of the venue shows where the tier sits. It is illustrative: exact seats are assigned when you pay.
const STAND_KIND = { cs: 'arena', mix: 'stadium', same: 'floor' };
function standPlan(to) {
  const kind = STAND_KIND[bookId()] || 'arena', on = t => (t === to ? ' is-on' : ''), cx = 160, cy = 80;
  const dots = (d, w) => '<path class="u3-stand__seats" d="' + d + '" style="stroke-width:' + (w || 3.2) + '"/>';
  const label = (t, x, y) => '<text class="u3-stand__tag' + on(t) + '" x="' + x + '" y="' + y + '" text-anchor="middle">' + (t === 'ga1' ? 'GA1' : tname(t).toUpperCase()) + '</text>';
  const rr = (hw, hh, r) => 'M' + (cx - hw + r) + ' ' + (cy - hh) + 'h' + (2 * hw - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + (2 * hh - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 -' + r + ' ' + r + 'h-' + (2 * hw - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 -' + r + ' -' + r + 'v-' + (2 * hh - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' -' + r + 'Z';
  const el = (rx, ry) => 'M' + (cx - rx) + ' ' + cy + 'a' + rx + ' ' + ry + ' 0 1 0 ' + 2 * rx + ' 0a' + rx + ' ' + ry + ' 0 1 0 -' + 2 * rx + ' 0Z';
  if (kind === 'floor') {   // a club floor: stage, tables at the front, raised sides, standing floor behind the barrier
    const tables = [0, 1].flatMap(r => [0, 1, 2, 3, 4, 5, 6].map(i => '<circle cx="' + (100 + i * 20) + '" cy="' + (50 + r * 14) + '" r="5"/>')).join('');
    const steps = x0 => [0, 1, 2].map(i => dots('M' + x0 + ' ' + (40 + i * 10) + 'h60', 3.2)).join('');
    const floor = []; for (let y = 90; y < 146; y += 8) floor.push('M22 ' + y + 'h276');
    return '<svg viewBox="0 0 320 160" role="img" aria-label="Plan of the venue, ' + tname(to) + ' highlighted">'
      + '<rect class="u3-stand__zone z-ga1' + on('ga1') + '" x="12" y="78" width="296" height="72" rx="10"/>' + dots(floor.join(''), 2.6)
      + '<rect class="u3-stand__zone z-prem' + on('prem') + '" x="12" y="32" width="68" height="40" rx="8"/><rect class="u3-stand__zone z-prem' + on('prem') + '" x="240" y="32" width="68" height="40" rx="8"/>' + steps(16) + steps(244)
      + '<rect class="u3-stand__zone z-vip' + on('vip') + '" x="86" y="36" width="148" height="38" rx="8"/><g class="u3-stand__tables z-vip' + on('vip') + '">' + tables + '</g>'
      + '<rect class="u3-stand__stage" x="92" y="6" width="136" height="22" rx="6"/><text class="u3-stand__txt" x="160" y="21" text-anchor="middle">STAGE</text>'
      + label('vip', 160, 84) .replace('y="84"', 'y="86"') + label('prem', 46, 28) + label('prem', 274, 28) + label('ga1', 160, 118) + '</svg>';
  }
  const ell = kind === 'stadium', path = (hw, hh, o) => (ell ? el(hw + o, hh + o) : rr(hw + o, hh + o, 14 + o));
  const ring = (t, hw, hh, offs, th) => '<path class="u3-stand__band z-' + t + on(t) + '" d="' + path(hw, hh, 0) + '" style="stroke-width:' + th + '"/>' + dots(offs.map(o => path(hw, hh, o)).join(''));
  const field = ell
    ? '<ellipse class="u3-stand__stage" cx="160" cy="80" rx="62" ry="28"/><path class="u3-stand__line" d="M160 52v56M98 80h0"/><circle class="u3-stand__line" cx="160" cy="80" r="11"/><rect class="u3-stand__line" x="100" y="68" width="14" height="24"/><rect class="u3-stand__line" x="206" y="68" width="14" height="24"/>'
    : '<rect class="u3-stand__stage" x="104" y="60" width="112" height="40" rx="8"/><text class="u3-stand__txt" x="160" y="84" text-anchor="middle">STAGE</text>';
  const aisles = '<g class="u3-stand__aisle"><rect x="157" y="8" width="6" height="48"/><rect x="157" y="104" width="6" height="48"/><rect x="12" y="77" width="64" height="6"/><rect x="244" y="77" width="64" height="6"/></g>';
  return '<svg viewBox="0 0 320 160" role="img" aria-label="Plan of the venue, ' + tname(to) + ' highlighted">'
    + ring('ga1', 134, 66, [-8, -4, 0, 4, 8], 22) + ring('prem', 104, 49, [-5, 0, 5], 17) + ring('vip', 80, 34, [-4, 0, 4], 14) + aisles + field
    + label('ga1', 192, 17) + label('prem', 192, 35) + label('vip', 188, 50) + '</svg>';
}
// the view of the stage from this tier: the closer the tier, the bigger the stage and the fewer heads in front
function standScene(to) {
  if (BOOKS[bookId()].map === 'stadium') return pitchScene(to);
  const rows = { vip: 1, prem: 3, ga1: 5 }[to] || 3, sc = { vip: 1, prem: .72, ga1: .5 }[to] || .7;
  const base = 150 - (rows - 1) * 13, sw = 230 * sc, sh = 78 * sc, x0 = 160 - sw / 2, y0 = base - sh;
  const lx = [-1.5, -.5, .5, 1.5].map(k => 160 + k * sw * .3);
  const beams = lx.map(x => '<polygon points="' + (x - 1.5) + ',16 ' + (x + 1.5) + ',16 ' + (x + sw * .2) + ',' + base + ' ' + (x - sw * .2) + ',' + base + '" class="u3-stand__beam"/>').join('');
  const lamps = lx.map(x => '<circle cx="' + x + '" cy="14" r="3" class="u3-stand__lamp"/>').join('');
  let heads = '';
  for (let r = 0; r < rows; r++) { const rad = 5 + r * 1.6, y = base + 14 + r * 13, sp = rad * 2.5, off = r % 2 ? sp / 2 : 0;
    for (let x = -sp + off; x < 340; x += sp) heads += '<circle cx="' + x.toFixed(1) + '" cy="' + y + '" r="' + rad.toFixed(1) + '"/>'; }
  return '<svg class="u3-stand__scene" viewBox="0 0 320 180" role="img" aria-label="View of the stage from the ' + tname(to) + ' tier">'
    + '<rect class="u3-stand__bar" x="40" y="8" width="240" height="2" rx="1"/>' + beams + lamps
    + '<rect class="u3-stand__lip" x="' + (x0 - 14 * sc) + '" y="' + base + '" width="' + (sw + 28 * sc) + '" height="' + (6 * sc + 1) + '" rx="2"/>'
    + '<rect class="u3-stand__stage" x="' + x0 + '" y="' + y0 + '" width="' + sw + '" height="' + sh + '" rx="' + 4 * sc + '"/>'
    + '<rect class="u3-stand__screen" x="' + (x0 + sw * .14) + '" y="' + (y0 + sh * .14) + '" width="' + sw * .72 + '" height="' + sh * .56 + '" rx="' + 2 * sc + '"/>'
    + '<circle class="u3-stand__act" cx="160" cy="' + (base - 22 * sc) + '" r="' + 4.5 * sc + '"/><rect class="u3-stand__act" x="' + (160 - 4 * sc) + '" y="' + (base - 18 * sc) + '" width="' + 8 * sc + '" height="' + 12 * sc + '" rx="' + 3 * sc + '"/>'
    + '<g class="u3-stand__heads">' + heads + '</g></svg>';
}
// the same for a match: the pitch, wider and nearer the better the tier, behind the rows in front of you
function pitchScene(to) {
  const k = { vip: 1, prem: .8, ga1: .56 }[to] || .8, rows = { vip: 1, prem: 2, ga1: 4 }[to] || 2, b = 154 - (rows - 1) * 13, h = 84 * k, t = b - h, w1 = 300 * k, w0 = 190 * k, m = (t + b) / 2 - 6 * k, wm = (w0 + w1) / 2;
  let heads = ''; for (let r = 0; r < rows; r++) { const rad = 5 + r * 1.6, y = b + 14 + r * 13, sp = rad * 2.5; for (let x = r % 2 ? -sp / 2 : -sp; x < 340; x += sp) heads += '<circle cx="' + x.toFixed(1) + '" cy="' + y + '" r="' + rad.toFixed(1) + '"/>'; }
  if (to === 'ga1') return '<svg class="u3-stand__scene" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="View of the pitch from behind the goal">'
    + '<polygon class="uz-pitch" points="122,52 198,52 262,116 58,116"/><g class="uz-lines"><path d="M106 68H214"/><ellipse cx="160" cy="68" rx="15" ry="4"/><path d="M112 116L121 98H199L208 116"/><path d="M144 52v-9h32v9"/><path class="uz-goal" d="M130 116V86H190V116"/></g><g class="u3-stand__heads">' + heads + '</g></svg>';
  const lamp = x => '<g><rect class="u3-stand__bar" x="' + x + '" y="10" width="44" height="7" rx="3"/><polygon class="u3-stand__beam" points="' + x + ',17 ' + (x + 44) + ',17 ' + (160 + (x < 160 ? 40 : -160)) + ',' + b + ' ' + (160 + (x < 160 ? 160 : -40)) + ',' + b + '"/></g>';
  return '<svg class="u3-stand__scene" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="View of the pitch from the ' + tname(to) + ' tier">' + lamp(24) + lamp(252)
    + '<polygon class="uz-pitch" points="' + [160 - w0 / 2, t, 160 + w0 / 2, t, 160 + w1 / 2, b, 160 - w1 / 2, b].map(n => n.toFixed(1)).join(' ') + '"/>'
    + '<g class="uz-lines"><path d="M160 ' + t.toFixed(1) + 'V' + b + '"/><ellipse cx="160" cy="' + m.toFixed(1) + '" rx="' + (30 * k).toFixed(1) + '" ry="' + (14 * k).toFixed(1) + '"/>'
    + [-1, 1].map(s => '<path d="M' + [[s * w0 * .47, t + h * .3], [s * w0 * .36, t + h * .3], [s * wm * .4, t + h * .72], [s * wm * .53, t + h * .72]].map(p => (160 + p[0]).toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + '"/>').join('') + '</g>'
    + '<g class="u3-stand__heads">' + heads + '</g></svg>';
}
const standView = to => { const src = (BOOKS[bookId()].views || {})[to];
  return '<figure class="u3-stand z-' + to + '" data-tier="' + to + '">' + (src ? '<img class="u3-stand__img" src="' + src + '" alt="View from the ' + tname(to) + ' zone">' : standScene(to))
    + '</figure>'; };
SHEETS.u3tier = function () {
  const td = U.td || { f: 'ga1', to: 'vip' }, to = td.to, el = eligFor(to).sort((a, b) => TIERS[a.tier].rank - TIERS[b.tier].rank);
  const lf = left(to), k = Math.min(el.length, lf), pick = el.slice(0, k), per = pick.map(t => diff(t.tier, to));
  const sum = per.reduce((s, d) => s + d.price, 0), full = per.reduce((s, d) => s + d.full, 0), fee = U3_FEE * k;
  // a sold-out tier has nothing to pick but still has a price, the same one its card shows
  const shown = k ? per : el.map(t => diff(t.tier, to)), each = shown.length ? Math.min(...shown.map(d => d.price)) : 0, was = shown.length ? Math.min(...shown.map(d => d.full)) : 0;
  const ids = TIERS.ga1 ? RANK.filter(r => TIERS[r].rank > 0) : RANK, keys = V2_PERKS.filter(p => ids.some(t => TIERS[t].inc.includes(p)));
  const src = (BOOKS[bookId()].views || {})[to], pr = n => RP(n, 14, { num: 1 });
  const tag = '<span class="u3-dttag u3-t-caption-1">' + tname(to) + '</span>';
  const title = '<div class="u3-dttitle"><div class="u3-dttitle__l"><h2 class="u3-t-title-section u3-c1">' + TIERS[to].cap[0] + '</h2><span class="u3-t-body-s u3-c2">Extra per ticket</span></div><div class="u3-dttitle__r"><span class="u3-t-title-section u3-c1">' + pr(each) + '</span>' + (full > sum ? '<s class="u3-t-caption-1 u3-c2">' + RP(was, 11) + '</s>' : '') + '</div></div>';
  const about = '<h3 class="u3-t-title-body u3-c1 u3-sheet__h">About</h3><p class="u3-t-body u3-c2">' + (TIERS[to].about || '') + '</p>';
  const list = '<ul class="u3-checks u3-checks--all">' + keys.filter(p => !(p === 'seat' && TIERS[to].inc.includes('front'))).map(p => { const has = TIERS[to].inc.includes(p);
    return '<li class="' + (has ? '' : 'is-no') + '">' + wi(has ? 'checkmark-1' : 'minus-medium', 18) + '<span class="u3-t-body ' + (has ? 'u3-c1' : 'u3-c2') + '">' + pname(p) + (has ? '' : u3Sr(' not included')) + '</span></li>'; }).join('') + '</ul>';
  const rules = ['You choose the tickets to upgrade, from one tier at a time.', 'You pay the extra per ticket and an upgrade fee of ' + RP(U3_FEE, 11) + ' per ticket. VAT is included.', 'Each tier has its own zone and entry gate.', 'Your new QR codes replace the old ones straight away.', 'You can upgrade a ticket again later, up to the top tier.', 'Resell tickets can’t be upgraded.'];
  const details = '<h3 class="u3-t-title-body u3-c1 u3-sheet__h">Terms and conditions</h3><ul class="u3-tnc">' + rules.map(t => '<li>' + t + '</li>').join('') + '</ul>';
  const body = standView(to) + '<div class="u3-dtbody">' + tag + title + '<h3 class="u3-t-title-body u3-c1 u3-sheet__h">Where you’ll be</h3><div class="uz-sheetmap">' + uzMap(td.f, to) + '</div><p class="u3-t-caption-1 u3-c2 uz-mapnote">The map is a guide, not to scale.</p>' + about + '<h3 class="u3-t-title-body u3-c1 u3-sheet__h">What you get</h3>' + list + details + '</div>';
  const r = (a, b, cls) => '<div class="u3-tf__row' + (cls ? ' ' + cls : '') + '"><span>' + a + '</span><span>' + b + '</span></div>';
  const foot = lf <= 0 || !el.length ? '<span class="u3-soldbar">Sold out</span>'
    : '<button class="u3-tf u3-tf--bar" data-act="u_tsum" data-t="' + to + '" aria-label="Total ' + NF(sum + fee) + ' riyals for ' + k + (k === 1 ? ' upgrade' : ' upgrades') + ', fee and VAT included. Show how it adds up"><span class="v2-total__l"><span class="u3-t-body-bold u3-c1">' + k + (k === 1 ? ' upgrade' : ' upgrades') + '</span><span class="u3-t-caption-1 u3-c2">Fee and VAT included</span></span><span class="v2-total__v u3-t-body-l-bold u3-c1">' + RP(sum + fee, 14, { num: 1 }) + wi('chevron-down-medium', 16) + '</span></button>'
      + '<button class="u3-btn u3-btn--primary u3-btn--l u3-btn--full" data-act="u_tdgo" data-t="' + to + '">Continue</button>';
  return u3Sheet('Ticket details', '', body, foot, 'u3-sheet--tier');
};
SHEETS.u3sel = function () {
  const can = eligNow(), cant = U.tickets.filter(t => !can.includes(t));
  const cell = t => (nsOf(t) ? 'Gate ' + nsOf(t).gate : bookId() === 'cs' || isMine(bookId()) ? TUI[t.tier].loc.replace(' · ', ', ') : seatTxt0(t.seat));
  const row = t => { const on = U.sel.includes(t.id); return '<button class="u3-selrow" role="checkbox" aria-checked="' + on + '" data-act="u_u3tog" data-id="' + t.id + '"><span class="u3-row__mark">' + u3Badge(t.tier) + '</span><span class="u3-row__text"><span class="u3-t-body u3-c1">' + tname(t.tier) + ' · ' + cell(t) + '</span><span class="u3-t-body-s u3-c2">No. ' + t.num.slice(-6) + '</span></span><span class="u3-check' + (on ? ' is-on' : '') + '" aria-hidden="true">' + (on ? wi('checkmark-1-filled', 14) : '') + '</span></button>'; };
  const why0 = t => (t.kind === 'resale' ? 'Resell tickets can’t be upgraded' : TIERS[t.tier].rank >= 3 ? 'Already the top tier' : !canUp(t) ? 'Higher tiers are sold out' : 'Can’t be upgraded');
  const body = '<p class="u3-t-body-bold u3-c1 u3-sheet__h">Can be upgraded</p>' + can.map(row).join('<hr class="u3-row__rule">')
    + (cant.length ? '<p class="u3-t-body-bold u3-c1 u3-sheet__h">Can’t be upgraded</p>' + cant.map(t => '<div class="u3-selrow is-info"><span class="u3-row__mark">' + u3Badge(t.tier) + '</span><span class="u3-row__text"><span class="u3-t-body u3-c1">' + tname(t.tier) + ' · ' + cell(t) + '</span><span class="u3-t-body-s u3-c2">' + why0(t) + '</span></span></div>').join('<hr class="u3-row__rule">') : '');
  const foot = U.sel.length ? '<button class="u3-btn u3-btn--primary u3-btn--l u3-btn--full" data-act="sheetx">Done</button>' : '<span class="u3-dock__block">Choose at least 1 ticket</span>';
  return u3Sheet('Choose tickets', can.length + ' of your ' + U.tickets.length + ' tickets can be upgraded', body, foot);
};
// after a sidebar change (stock, phase, flow) the selection keeps only tickets that can still move, from one tier
const oneTier = () => { if (NEWF() && new Set(Object.values(asgOf())).size > 1) U.asg = {}; };
function reconcileSel() {
  const tierWas = pickedTier() || U.pickT;
  oneTier();
  const ok = new Set(eligNow().map(t => t.id)); U.sel = (U.sel || []).filter(id => ok.has(id));
  if (NEWF() && new Set(selT().map(t => t.tier)).size > 1) { U.sel = []; U.asg = {}; if (['upick', 'ucfg', 'uadd', 'urev'].includes(S.screen)) { S.sheet = null; S.screen = 'uptier'; } }
  trimAlloc();
  // the step on show may be gone: one tier left has no tier to choose, none left has nothing to upgrade
  if (!['uptier', 'upick', 'ucfg', 'uadd', 'urev'].includes(S.screen) || addOnly()) return;
  const gone = RANK.filter(t => TIERS[t].rank > 1 && left(t) <= 0).map(tname).join(' and '), say = (scr, msg) => { S.sheet = null; S.screen = scr; U3T = null; u3Toast(msg); };
  if (!showBanner() || !eligNow().length) { U.sel = []; U.asg = {}; say('umt', U.phase === 'closed' ? 'Ticket upgrades have closed' : 'Upgrades are sold out'); }
  else if (S.screen !== 'uptier' && !U.sel.length && (S.screen !== 'upick' || !tierWas || !eligTiers().includes(tierWas))) {
    const many = manyTiers(); U.pickT = many ? null : eligTiers()[0]; U.sel = []; U.asg = {};
    say(many ? 'uptier' : 'upick', gone ? gone + ' is sold out' : 'Choose your tickets again');
  } else if (['uadd', 'urev'].includes(S.screen) && (!totals().nUp || RANK.some(t => cntTo(t) > left(t)))) say('ucfg', (gone || 'That tier') + ' is sold out. Choose another tier.');
}
// ---------- Choose a tier (only when the booking holds more than one tier), then Choose tickets for that tier ----------
// an upgraded ticket can move up again, as long as there is a higher tier (owner, 29 Dec)
const eligNow = () => U.tickets.filter(t => upgradable(t) && canUp(t));
const eligTiers = () => RANK.filter(f => eligNow().some(t => t.tier === f));
// tickets in more than one tier: the tier is always chosen first, even when only one of the tiers can move up (owner, 29 Dec)
const heldTiers = () => RANK.filter(f => U.tickets.some(t => t.tier === f));
const manyTiers = () => heldTiers().length > 1;
// the selection always holds one tier only
const pickedTier = () => { const t = selT()[0]; return t ? t.tier : null; };
// a saved selection under the same rule: the first (lowest) upgradable tier's tickets, never a mix
const savedPick = v => { const es = v.es.filter(t => t.tier === v.es[0].tier), k = Math.min(es.length, v.lf); return { es: es.slice(0, k), k, tot: es.slice(0, k).reduce((s, t) => s + diff(t.tier, v.to).price, 0) }; };
function pickOne(id) {
  const t = tk(id); if (!t) return;
  const i = U.sel.indexOf(id);
  if (i >= 0) { U.sel.splice(i, 1); trimAlloc(); return; }
  const was = pickedTier();
  if (was && was !== t.tier) {   // another tier: start a new selection rather than mixing (no toast, by the owner's call)
    U.sel = [id]; U.asg = {};
    return;
  }
  U.sel.push(id);
}
const curTier = () => pickedTier() || (eligTiers().includes(U.pickT) ? U.pickT : eligTiers()[0] || null);
// a tier is chosen: nothing is ticked for the person (owner, 29 Dec); what they ticked themselves in this tier is kept
function pickTier(f) {
  if (!f) return;
  const ok = eligNow().filter(t => t.tier === f).map(t => t.id), sel = (U.sel || []).filter(x => ok.includes(x));
  if (sel.join() !== (U.sel || []).join()) U.asg = {};
  if (U.pickT !== f) U.wantT = null; U.sel = sel; U.pickT = f; U.pickFrom = ''; U.v2t = null; save(); nav('upick');
}
// the venue map with the zone you are in and the one you move to (js/venue-map.js)
function uzMap(cur, to, act, can) {
  const has = k => RANK.filter(t => TIERS[t].inc.includes(k)), names = {}; RANK.forEach(t => { names[t] = tname(t); });
  return VMAP.html(BOOKS[bookId()].map || 'arena', { cur, to, act, can: (can || []).filter(t => left(t) > 0), names, out: RANK.filter(t => t !== cur && left(t) <= 0), perks: { lounge: has('lounge'), fast: has('fast') } });
}
const uzTo = tg => { const c = Object.values(asgOf())[0]; return v2On() && tg.includes(U.v2t) && left(U.v2t) > 0 ? U.v2t : tg.includes(c) ? c : tg.slice().reverse().find(t => left(t) > 0) || tg[tg.length - 1]; };
// the view from a zone: the event's photo, or the drawn stage until it has one
const uzView = (t, cap) => { const src = (BOOKS[bookId()].views || {})[t];
  return '<figure class="uz-ph u3-stand z-' + t + '">' + (src ? '<img src="' + src + '" alt="' + cap + '" draggable="false">' : standScene(t)) + '<figcaption class="u3-t-body-s-bold">' + cap + '</figcaption></figure>'; };
// what you gain, as pictures: the four that matter most, the rest in Ticket details
const UZ_ICON = { front: 'eye', seat: 'map-pin', fast: 'zap', lounge: 'sofa', meal: 'utensils', hall: 'trophy', fan: 'gamepad-2', gift: 'gift' };
const UZ_TXT = { front: 'Best view', seat: 'Closer view', fast: 'Fast-track entry', lounge: 'Premium lounge', meal: 'Meal included', hall: 'Esports Hall', fan: 'Fan Zone', gift: 'Welcome pack' };
const uzGains = (f, to) => { const all = Object.keys(UZ_TXT).filter(k => TIERS[to].inc.includes(k) && !TIERS[f].inc.includes(k)); return all.includes('front') ? all.filter(k => k !== 'seat') : all; };
const uzTxt = k => (BOOKS[bookId()].zshort || {})[k] || UZ_TXT[k];
function uzGain(f, to) {
  const l = uzGains(f, to), more = l.length - 4;
  return '<ul class="uz-gain">' + l.slice(0, 4).map(k => '<li><span aria-hidden="true">' + lu(UZ_ICON[k], 18) + '</span><span>' + uzTxt(k) + '</span></li>').join('') + '</ul>'
    + (more > 0 ? '<button class="u3-inlinelink u3-t-body-s-bold uz-more" data-act="u_tdet" data-f="' + f + '" data-t="' + to + '">+' + more + ' more</button>' : '');
}
const uzWhy = t => (t.kind === 'resale' ? 'Resell tickets can’t be upgraded' : TIERS[t.tier].rank >= 3 ? 'Already the top tier' : !canUp(t) ? 'Higher tiers are sold out' : 'Can’t be upgraded');
const uzCell = t => (nsOf(t) ? 'Gate ' + nsOf(t).gate : seatTxt0(t.seat));
const uzOut = f => { const can = eligNow(); return U.tickets.filter(t => t.tier === f && !can.includes(t)); };   // this tier's tickets that can't move up
const uzN = f => tixW(U.tickets.filter(t => t.tier === f).length);   // every ticket held in the tier: "2 of 3" would read as 2 selected
SCREENS.uptier = function () {
  // every tier you hold, lowest first; one that can't move up stays in the list, off, with the reason
  const card = f => { const on = eligTiers().includes(f), out = uzOut(f), names = {}; RANK.forEach(t => { names[t] = tname(t); });
    const say = on ? uzN(f) : tixW(out.length), why0 = on ? '' : TIERS[f].rank >= 3 ? 'Already the top tier' : uzWhy(out[0]);
    return '<button class="uz-from" ' + (on ? 'data-act="u_uptier" data-t="' + f + '"' : 'disabled') + ' aria-label="' + tname(f) + ', ' + say + (on ? '' : '. ' + why0) + '">' + VMAP.html(BOOKS[bookId()].map || 'arena', { cur: f, names, mini: 1 })
      + '<span class="uz-from__tx"><span class="u3-t-body-l-bold u3-c1">' + tname(f) + '</span><span class="u3-t-body-s u3-c2">' + say + '</span>' + (on ? '' : '<span class="u3-t-body-s u3-c2">' + why0 + '</span>') + '</span>' + (on ? wi('chevron-right', 20) : '') + '</button>'; };
  return u3FlowTop(true, EV().short, EV().dm + ' · ' + EV().time) + '<div class="body u-body" id="ubody" style="padding-bottom:48px"><div class="u3 u3-pagetitle"><h1 class="u3-t-title-screen u3-c1">Which tier do you want to upgrade?</h1></div>'
    + '<div class="u3"><div class="uz-tiers">' + heldTiers().map(card).join('') + '</div></div></div>';
};
SCREENS.upick = function () {
  const f = curTier(), ts = eligNow().filter(t => t.tier === f), all = ts.length > 0 && ts.every(t => U.sel.includes(t.id)), other = eligTiers().length > 1, n = U.sel.length;   // Change tier only when there is another tier to change to
  const tkt = t => { const on = U.sel.includes(t.id); return '<button class="uz-tk" data-tier="' + t.tier + '" role="checkbox" aria-checked="' + on + '" data-act="u_pk" data-id="' + t.id + '"><span class="uz-tk__stub" aria-hidden="true">' + u3Badge(t.tier) + '</span><span class="uz-tk__tx"><span class="u3-t-body-bold u3-c1">' + tname(t.tier) + ' · ' + uzCell(t) + '</span><span class="u3-t-body-s u3-c2">No. ' + t.num.slice(-6) + '</span></span><span class="u3-check' + (on ? ' is-on' : '') + '" aria-hidden="true">' + (on ? wi('checkmark-1-filled', 14) : '') + '</span></button>'; };
  const off = t => '<div class="uz-tk is-off" data-tier="' + t.tier + '"><span class="uz-tk__stub" aria-hidden="true">' + u3Badge(t.tier) + '</span><span class="uz-tk__tx"><span class="u3-t-body-bold u3-c1">' + tname(t.tier) + ' · ' + uzCell(t) + '</span><span class="u3-t-body-s u3-c2">' + uzWhy(t) + '</span></span></div>';
  // this step is only about the tickets: the views, what you gain and the prices come on the next one
  const body = !f ? '' : '<div class="u3 u3-pagetitle"><h1 class="u3-t-title-screen u3-c1">How many tickets do you want to upgrade?</h1></div>'
    + '<div class="u3"><section class="u3-pick" aria-label="' + tname(f) + ' tickets"><header class="u3-pick__head"><h2 class="u3-t-body-l-bold u3-c1">' + tname(f) + ' · ' + uzN(f) + '</h2><button class="u3-inlinelink u3-t-body-s-bold" data-act="u_pkall" data-t="' + f + '">' + (all ? 'Clear' : 'Select all') + '</button></header>' + ts.map(tkt).join('') + uzOut(f).map(off).join('')
    + (other ? '<button class="u3-btn u3-btn--secondary u3-btn--m uz-swap" data-act="u_ptier">Change tier</button>' : '') + '</section></div>';
  return u3FlowTop(true, EV().short, EV().dm + ' · ' + EV().time) + '<div class="body u-body u3-pickbody" id="ubody">' + body + '</div>'
    + '<div class="dock solid u-dock u3-pickdock"><div class="u3">' + (n ? '<p class="u3-t-body-bold u3-c1 u3-pickdock__n" aria-live="polite">' + n + ' ' + tname(f) + (n === 1 ? ' ticket' : ' tickets') + ' selected</p>' : '')
    + '<button class="u3-btn u3-btn--cta u3-btn--l u3-btn--full" data-act="u_pknext"' + (n ? '' : ' disabled') + '>' + (n ? 'See upgrades' : 'Select tickets to continue') + '</button></div></div>';
};

// Toast (DS3): drops in over the header, says what happened, optional Undo. Kept in state so a redraw does not wipe it,
// and dropped when the screen changes (an Undo never reaches into another screen's state).
let U3T = null;
function u3Toast(msg, undo) {
  const t = U3T = { msg, undo, at: Date.now(), life: undo ? 6000 : 4000, scr: S.screen };
  u3PaintToast();
  const end = () => { if (U3T !== t) return; const el = document.querySelector('#screen .u3-toast');
    if (el && el.contains(document.activeElement)) { t.life += 2000; setTimeout(end, 2000); return; }   // stays while focus is on Undo
    if (el) el.classList.add('is-out'); setTimeout(() => { if (U3T === t) { U3T = null; u3PaintToast(); } }, 260); };
  setTimeout(end, t.life);
}
function u3PaintToast() {
  const host = document.getElementById('screen'); if (!host) return;
  if (U3T && U3T.scr !== S.screen) U3T = null;
  const cur = host.querySelector('.u3-toast');
  if (!U3T || Date.now() - U3T.at > U3T.life + 300) { if (cur) cur.remove(); return; }
  if (cur && cur.dataset.at === String(U3T.at)) return;
  if (cur) cur.remove();
  const t = U3T, el = document.createElement('div'); el.className = 'u3-toast'; el.dataset.at = t.at; el.setAttribute('role', 'status');
  if (Date.now() - t.at > 400) el.style.animation = 'none';   // repainted after a redraw: no second entrance
  el.innerHTML = '<b id="u3ToastMsg">' + t.msg + '</b>' + (t.undo ? '<button type="button" class="u3-toast__undo" aria-describedby="u3ToastMsg">Undo</button>' : '')
    + '<button type="button" class="u3-toast__x" aria-label="Dismiss">' + TOAST_X + '</button>';
  el.insertAdjacentHTML('beforeend', '<i class="t-bar" aria-hidden="true"><em></em></i>');
  host.appendChild(el);
  // time left; a repaint after a redraw carries on from where it was
  el.querySelector('.t-bar em').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: t.life, delay: t.at - Date.now(), fill: 'forwards' });
  el.querySelector('.u3-toast__x').addEventListener('click', ev => { ev.stopPropagation(); U3T = null; el.remove(); });
  if (t.undo) el.querySelector('.u3-toast__undo').addEventListener('click', ev => { ev.stopPropagation(); U3T = null; el.remove(); t.undo(); });
}
// after every draw: the toast, and perk strips that fade their end only while they overflow and are not scrolled to the end
function u3AfterDraw() {
  u3PaintToast();
  document.querySelectorAll('#screen .u3-tags').forEach(s => { const upd = () => s.classList.toggle('is-clipped', s.scrollWidth - s.clientWidth - Math.abs(s.scrollLeft) > 1); upd(); s.onscroll = upd; });
}

// ---------- Cashless booking: the existing app's white ticket ----------
// The Cashless flow draws its booking and Send picker with the existing design's ticket (the .tk and .tpc of
// existing/css/existing.css), the Tap & Play card under it. Same data and actions as the DS3 card.
// Styles: css/cashless-tickets.css. The Ticket upgrades flow and the two-phone ticket demo keep the DS3 card.
function xWhite() { return document.body.dataset.flow === 'cashless' && new URLSearchParams(location.search).get('flow') !== 'tickets'; }
function xKv(k, v) { return '<span><span class="xtk-k">' + k + '</span><b>' + ltr(v) + '</b></span>'; }
function xCells(t) { const n = nsOf(t); return !n ? xKv('Block', t.seat.blk) + xKv('Row', t.seat.row) + xKv('Seat', t.seat.seat) : n.fcfs ? xKv('Gate', n.gate) + xKv('Inner', n.inner) + xKv(...blkOf(t)) : xKv('Gate', n.gate) + xKv('Admits', '1') + xKv('Zone', 'All'); }
// the stub: number, category and price, gate details; date and time on the tear-off side
function xStub(t, cls, attrs, extra) {
  const d = String(t.ev !== undefined ? OEV[t.ev].date : (nsOf(t) || {}).date || '').split('·').map(x => x.trim());
  return '<div class="xtk' + cls + '"' + attrs + '>'
    + '<span class="xtk-main"><span class="xtk-no">- No. ***' + ltr(t.num.slice(-6)) + ' -</span>'
    + '<span class="xtk-two"><span><span class="xtk-k">Category</span><span class="xtk-tag">' + (t.tn === 'Entry ticket' ? 'Entry' : t.tn || tname(t.tier)) + '</span></span><span><span class="xtk-k">Price</span><span class="xtk-price">' + money(t.paid, 10) + '</span></span></span>'
    + '<span class="xtk-three">' + xCells(t) + '</span></span>'
    + '<span class="xtk-side"><span class="xtk-k">Date &amp; time</span><b>' + d[0].split(', ').pop() + '</b>' + (d[1] ? '<b class="xtk-time">' + d[1] + '</b>' : '') + '</span>'
    + '<i class="l"></i><i class="r"></i><i class="t"></i><i class="b"></i>' + (extra || '') + '</div>';
}
// the real BLVD World card artwork (3:2) and its two text lines, used by every card row in the send flow (css/tapplay-send.css)
// what is on a card (it moves with the card): cash and rides left; looked up in the wallet, in sent transfers, then in what this phone received
function tpCardOf(last4) { const hit = l => (l || []).find(k => k && k.last4 === last4); return hit(S.cards) || hit(typeof SENTS !== 'undefined' ? SENTS.flatMap(r => r.cardObjs || []) : []) || hit(typeof R !== 'undefined' && R.inv ? R.inv.flatMap(i => (i.tix && i.tix.cards) || []) : []) || null; }
function tpBal(last4, card) { const k = card || tpCardOf(last4); if (!k || typeof k.cash !== 'number') return ''; const n = (k.rides || []).filter(r => !r.cat || r.cat === 'rides').reduce((a, r) => a + (r.n || 0), 0); return '<span class="tps-bal"><span>Rides: ' + n + (k.cash > 0 ? ' ·</span><span>Cash:</span>' + money(k.cash, 12) : '</span>') + '</span>'; }
window.uTpBal = tpBal;
// the rides package bought with the entry ticket sits on its card; the Bookings page names it (what was bought, not what is left)
const pkWords = p => p.n + (p.free ? ' + ' + p.free + ' free ride' + (p.free > 1 ? 's' : '') : ' rides');
function tpPk(last4) { const k = tpCardOf(last4); return k && k.pk ? '<span class="tp-pk">Includes ' + pkWords(k.pk) + '</span>' : ''; }
const tpPkSay = last4 => { const k = tpCardOf(last4); return k && k.pk ? ', includes ' + pkWords(k.pk).replace('+', 'plus') : ''; };
// sample booking: the cards in the send flow were just issued with their tickets: no cash, one unused rides pack, 10 + 1 or 5 + 1
const DEMO_PK = [{ n: 10, free: 1 }, { n: 5, free: 1 }];
function demoPack(c, i) {
  if (c.pk || withZ(0, () => cashOnly())) return;
  c.pk = DEMO_PK[i % DEMO_PK.length];
  const got = c.pk.n + c.pk.free;
  c.cash = 0; c.bonus = 0; delete c.seedBonus;
  c.rides = [withZ(0, () => pkgAt(0)) ? mkRide(got, got, 'today') : mkPass('rides', got, got)];
  if (c.fullRides) c.fullRides = [mkPass('rides', got, got)];   // leaving the send flow restores this copy: it must be the new pack too
  c.log = [{ ic: 'addride', a: pkWords(c.pk), b: 'Added to card • Today, ' + ago(240), v: got, unit: 1, cat: 'rides', inv: 1 }];
}
// the thumbnail is the art of the card's own event, so a Wonder Garden card never looks like a BLVD World one
function tpThumb(cls, num) { const k = num && tpCardOf(num); return '<span class="tps-th' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><img src="' + zoneArt(k ? k.zone : 0) + '" alt="" width="900" height="600"></span>'; }
// the card is named without its balance: the app's booking and send screens cannot show it, only the email does
function tpText(c, bk) { return '<span class="tp-lc-tx"><b>Tap &amp; Play card ' + ltr('(' + c + ')') + '</b>' + (bk ? tpPk(c) : '') + '</span>'; }
// a row joined under the stub: the Tap & Play card or the wristband that comes with the ticket
function xtkRow(kind, text, attrs, pick, num) {
  const ico = kind === 'card' ? tpThumb('tps-th--xtk', num) : '<span class="xtk-ic" aria-hidden="true">' + wbIc(20) + '</span>';
  return '<div class="xtk-lc"' + attrs + '>' + ico + '<span class="xtk-lc-tx">' + (pick === undefined && kind !== 'card' ? '<small>This ticket also includes</small>' : '') + text + '</span>' + (pick === undefined ? lu('chevron-right', 18) : pick ? '<em>Included</em>' : '') + '</div>';
}
const xCardTxt = (c, bk) => '<span class="tps-xt">Tap &amp; Play card ' + ltr('(' + c + ')') + '</span>' + (bk ? tpPk(c) : '');
function xJoin(stub, rows, cls) { return rows ? '<div class="xtk-w' + (cls || '') + '">' + stub + rows + '</div>' : stub; }
function xTicket(t) {
  const ci = isCI(t) && !t.upg, c = cardOf(t), b = bandOf(t);
  const flag = t.rep ? 'Replaced' : ci ? 'Checked in' : t.upg ? C('upg.tickets.upgraded') : t.kind === 'resale' ? 'Resell' :t.gift ? 'Gift' : '';
  const stub = xStub(t, '', (t.rep ? ' aria-disabled="true"' : ' role="button" tabindex="0" data-act="u_qr" data-id="' + t.id + '"') + ' aria-label="' + tLabel(t) + (flag ? ', ' + flag : '') + (t.rep ? '' : ci ? '. View ticket' : '. Show QR') + '"', flag ? '<span class="xtk-flag">' + flag + '</span>' : '');
  return xJoin(stub, (c ? xtkRow('card', xCardTxt(c, 1), ' role="button" tabindex="0" data-act="u_mycard" data-last4="' + c + '" aria-label="Tap and Play card ending ' + c + tpPkSay(c) + ', linked to this ticket. View card"', undefined, c) : '')
    + (b ? xtkRow('band', 'Wristband · collect at the venue', ' role="button" tabindex="0" data-act="u_wband" data-id="' + t.id + '" aria-label="Wristband, linked to this ticket. View wristband pass"') : ''));
}
// Cashless V1: tapping a white ticket opens the existing design's ticket detail (the .etk of existing/css/existing.css):
// header logos, banner, category band, QR, gate details, date and venue, then Resell and Send (the card row stays on the list only).
function xSheet(t) {
  const ev = t.ev !== undefined ? OEV[t.ev] : null, ci = isCI(t) && !t.upg;
  const d = String(ev ? ev.date : (nsOf(t) || {}).date || EV().dl + ' · ' + EV().time).split('·').map(x => x.trim());
  const tm = (d[1] || '').match(/(\d+):(\d+)\s*(AM|PM)/i);
  const opens = tm ? (h => ((h + 11) % 12 + 1) + ':' + tm[2] + ' ' + (h < 12 ? 'AM' : 'PM'))(((+tm[1] % 12) + (/PM/i.test(tm[3]) ? 12 : 0) + 23) % 24) : '';   // mock: gates open 1 hour before
  const kv = (k, v, cls) => '<div><small>' + k + '</small><b' + (cls ? ' class="' + cls + '"' : '') + '>' + v + '</b></div>';
  const acts = sndOk(t) && (ev ? !ev.sentBy : t.kind === 'primary');
  return '<div class="xet">'
    + '<div class="xet-hd"><img src="existing/assets/logo.png" alt="webook" width="57" height="17"><img src="existing/assets/riyadh-season.svg" alt="Riyadh Season" width="51" height="19"></div>'
    + '<img class="xet-ban" src="assets/' + (ev ? ev.img : EV().img) + '" alt="">'
    + '<div class="xet-cat">' + (t.tn || tname(t.tier)) + '</div>'
    + '<h4 class="xet-name">' + (ev ? ev.name : EV().title) + '</h4>'
    + '<div class="xet-qr' + (ci ? ' sc' : '') + '">' + qrSvg(t.qr) + (ci ? '<span class="stamp2 pq-stamp">SCANNED</span>' : '') + '</div>'
    + '<div class="xet-num">No. ' + ltr(t.num) + '</div>'
    + '<div class="xet-seats">' + xCells(t) + '</div>'
    + '<div class="xet-meta">' + kv('Date', d[0]) + kv('Gate opens', opens || '-') + kv('Event starts', d[1] || '-') + kv('Venue', ev ? ev.venue : EV().venue, 'pk') + '</div>'
    + (acts ? '<div class="xet-acts"><button class="btn sec" data-act="u_resell" data-id="' + t.id + '">Resell</button><button class="btn cta" data-act="u_send" data-id="' + t.id + '">Send</button></div>' : '')
    + '</div>';
}
// the page around it, as the existing app's ticket screen: close, event name with "1/3", then the tickets side by side,
// swiped like the existing carousel and sized to the screen (no page scroll). XTK_IDS: the tickets the list showed, in order.
let XTK_IDS = [];
SCREENS.uxtk = function () {
  const t = tk(U.qrSel); if (!t) return hdr({ lead: 'close' });
  const ids = (XTK_IDS.includes(U.qrSel) ? XTK_IDS : [U.qrSel]).filter(id => tk(id)), at = Math.max(0, ids.indexOf(U.qrSel));
  const h = hdr({ lead: 'close', two: true, center: true, title: t.ev !== undefined ? OEV[t.ev].name : EV().title, sub: '<span id="xcarn" aria-live="polite">' + (at + 1) + '/' + ids.length + '</span>' });
  setTimeout(() => xcarInit(ids, at), 0);
  // close: back to this event's tickets
  return (t.ev !== undefined ? h.replace('data-act="close"', 'data-act="u_ev" data-i="' + t.ev + '"') : h)
    + '<div class="body xs-page"><div class="xcar' + (ids.length > 1 ? '' : ' one') + '" id="xcar" tabindex="0" role="group" aria-label="Tickets, swipe sideways">' + ids.map(id => xSheet(tk(id))).join('') + '</div></div>';
};
// after the draw: show the tapped ticket, keep "1/3" in step, and let a mouse drag the row like a finger
function xcarInit(ids, at) {
  const car = document.getElementById('xcar'); if (!car || car.dataset.on) return; car.dataset.on = '1';
  const step = () => { const c = car.children[0]; return c ? c.offsetWidth + 8 : 1; };
  car.scrollLeft = at * step() * (getComputedStyle(car).direction === 'rtl' ? -1 : 1);
  car.addEventListener('scroll', () => { const i = Math.min(ids.length - 1, Math.round(Math.abs(car.scrollLeft) / step())), n = document.getElementById('xcarn'); if (n) n.textContent = (i + 1) + '/' + ids.length; U.qrSel = ids[i]; }, { passive: true });
  let x0 = null, s0 = 0, moved = false;
  car.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || ids.length < 2) return; x0 = e.clientX; s0 = car.scrollLeft; moved = false; car.classList.add('dragging'); });
  window.addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) moved = true; car.scrollLeft = s0 - dx; });
  window.addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; car.classList.remove('dragging'); const i = Math.round(Math.abs(car.scrollLeft) / step()); car.scrollTo({ left: i * step() * Math.sign(car.scrollLeft || 1), behavior: 'smooth' }); });
  car.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);   // a drag is not a tap on Resell or Send
}
// Resell and Send on this page act as from the ticket list it was opened from (their flows return to that list)
(fn => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn())(() => {
  const prev = window.venueIntercept;
  window.venueIntercept = function (a, el) {
    if ((a === 'u_resell' || a === 'u_send') && S.screen === 'uxtk') { const t = tk(U.qrSel); if (t && t.ev !== undefined) S.screen = 'uev'; }
    return prev ? prev(a, el) : false;
  };
});
// a sent ticket stays in place, greyed, with where the transfer is
function xSent(rec, t) {
  const link = rec.who.name === 'Anyone with the link';
  const veil = '<span class="xtk-veil"><svg width="22" height="20" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 3h19v5a3 3 0 0 0-2 .3M2 3v5a3 3 0 0 1 0 6v5h10"/><circle class="xtk-clock" cx="18" cy="16" r="4.5"/><path class="xtk-clock" d="M18 14v2.3h1.7"/></svg><b>' + (link ? 'Ticket sent via link' : 'Sent to ' + rec.who.name + (rec.via === 'email' ? ' via email' : '')) + '</b><small>' + (rec.st === 'pending' ? 'Pending for the recipient acceptance' : SENT_TXT[rec.st]) + '</small><u>View transaction</u></span>';
  const stub = xStub(t, ' off', ' role="button" tabindex="0" data-act="u_sstat" data-rid="' + rec.id + '" aria-label="' + sndGroup(t) + ' ticket, sent to ' + rec.who.name + '. ' + SENT_PILL[rec.st] + '. View transaction"', veil);
  return xJoin(stub, (t.c ? xtkRow('card', xCardTxt(t.c, 1), '', false, t.c) : '') + (t.b ? xtkRow('band', 'Wristband', '', false) : ''), ' off');
}
// Send picker: the same ticket with the existing design's tick circle; selected turns pink
function xPick(t, ok, on) {
  const c = cardOf(t), b = bandOf(t), pick = ok ? ' data-act="u_spick" data-id="' + t.id + '"' : '';
  const stub = xStub(t, ' xtk-sel' + (on ? ' on' : '') + (ok ? '' : ' off'), ok ? ' role="checkbox" aria-checked="' + on + '" tabindex="0"' + pick + ' aria-label="' + tLabel(t) + '"' : ' aria-disabled="true" aria-label="' + tLabel(t) + '. Checked in, cannot be sent"',
    ok ? '<span class="xtk-pick" aria-hidden="true">' + lu('check', 16) + '</span>' : '<span class="xtk-veil"><b>Checked in</b><small>Can’t be sent</small></span>');
  return xJoin(stub, (c ? xtkRow('card', xCardTxt(c), pick, true, c) : '') + (b ? xtkRow('band', 'Wristband · ' + b, pick, true) : ''), ok ? '' : ' off');
}

// ---------- ticket card ----------
function tcard(t) {
  if (xWhite()) return xTicket(t);
  const ci = isCI(t);
  const tags = (!t.rep && ci && !t.upg ? pill('Checked in', 'ci') : '') + (t.upg ? pill(C('upg.tickets.upgraded'), 'new') : '') + (t.kind === 'resale' ? pill('Resell', 'mute') : '') + (t.gift ? pill('Gift', 'mute') : '') + (rsListed(t.id) ? pill('Listed', 'ci') : '');
  const cell = (k, v) => '<div><b>' + ltr(v) + '</b><small>' + k + '</small></div>';
  const icon = { vip: 'gem', prem: 'crown', ga1: 'users' }[t.tier];
  const main = '<div class="tp-card' + (t.rep ? ' tp-rep' : '') + '" data-tier="' + t.tier + '"' + (t.rep ? ' aria-disabled="true"' : ' role="button" tabindex="0" data-act="u_qr" data-id="' + t.id + '"') + ' aria-label="' + (t.tn || tname(t.tier)) + ' ticket, ' + tLabel(t) + '. ' + (ci && !t.upg ? 'View ticket' : 'Show QR') + '">'
    + '<div class="tp-band"><b>' + tpName(t, t.tn || tname(t.tier)) + '</b>' + (tags ? '<span class="tp-tags">' + tags + '</span>' : '') + '<span class="tp-no"><span class="nolbl">No. </span>***' + ltr(t.num.slice(-6)) + '</span></div>'
    + '<div class="tp-cut tp-cut-top" aria-hidden="true"><i></i><i></i></div>'
    + '<div class="tp-grid' + (nsOf(t) && !nsOf(t).fcfs ? ' two' : '') + '">' + (nsOf(t) ? (nsOf(t).fcfs ? cell('Entry gate', nsOf(t).gate) + cell('Inner gate', nsOf(t).inner) + cell(...blkOf(t)) : cell('Entry gate', nsOf(t).gate) + cell('Admits', '1')) : cell('Block', t.seat.blk) + cell('Row', t.seat.row) + cell('Seat', t.seat.seat)) + '</div>'
    + '<div class="tp-cut" aria-hidden="true"><i></i><i></i></div>'
    + '<div class="tp-ft"><span class="tp-price">' + money(t.paid, 18) + '</span><span class="btn sm sec tp-qr">' + (t.rep ? 'Replaced' : ci && !t.upg ? lu('ticket', 20) + ' View ticket' : lu('qr-code', 20) + ' Show QR') + '</span></div>'
    + '</div>';
  return tLinks(t, main);
}
// a linked card or wristband sits outside the ticket, under it, joined by a link icon (shared by the V1 card and the V2 QR card)
function tLinks(t, main) {
  const rl = rsOf(t.id);   // listed for resell: a row under the ticket with its asking price; tap to manage
  if (rl) return '<div class="tp-grp" data-tier="' + t.tier + '">' + main + '<div class="tp-lc tp-lc-first rs-lc" role="button" tabindex="0" data-act="u_rmanage" data-id="' + t.id + '" aria-label="Listed for resell at ' + rsEach(t, rl.p) + ' riyals. Manage listing"><span class="sm-tile uc-art tp-lc-ic rs-lc-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + HM_ITEMS[1][2] + '</svg></span><span class="tp-lc-tx"><b>Listed for resell</b><small>' + money(rsEach(t, rl.p), 12) + ' · Waiting for a buyer</small></span>' + lu('chevron-right', 16) + '</div></div>';
  const lc = (cardOf(t) ? '<div class="tp-lc tp-lc-first tps-lc" role="button" tabindex="0" data-act="u_mycard" data-last4="' + cardOf(t) + '" aria-label="Tap and Play card ending ' + cardOf(t) + tpPkSay(cardOf(t)) + ', linked to this ticket. View card">' + tpThumb('', cardOf(t)) + tpText(cardOf(t), 1) + lu('chevron-right', 16) + '</div>' : '') + (bandOf(t) ? '<div class="tp-lc' + (cardOf(t) ? '' : ' tp-lc-first') + '" role="button" tabindex="0" data-act="u_wband" data-id="' + t.id + '" aria-label="Wristband, linked to this ticket. View wristband pass"><span class="sm-tile uc-art prem tp-lc-ic" aria-hidden="true">' + wbIc(24) + '</span><span class="tp-lc-tx"><b>Wristband</b><small>Collect at the venue</small></span>' + lu('chevron-right', 16) + '</div>' : '');
  return lc ? '<div class="tp-grp" data-tier="' + t.tier + '">' + main + lc + '</div>' : main;
}
// ---------- My tickets V2: the QR up front, one ticket per swipe (Config > Tickets page) ----------
// Same parts as the V1 card (band, seat grid, perforation, QR, buttons); the price moves into the band, the number under the QR,
// and Resell / Send sit on each ticket instead of the footer. Ticket details opens the full QR sheet (includes, notes, invoice).
const mtV2 = () => U.mtv === 'v2';   // Cashless too: V2 uses the DS3 card in place of the existing white stub
// Cashless has no Design card, so its switch sits under User state (left panel)
function mtvCashless() {
  if (document.body.dataset.flow !== 'cashless' || document.getElementById('mtvCs')) return;
  const host = document.getElementById('ticketSw'), sw = host && host.closest('.in-sw'); if (!sw) return;
  const row = document.createElement('div'); row.className = 'in-sw';
  row.innerHTML = '<span class="in-k">Tickets page</span><div class="seg" id="mtvCs" role="group" aria-label="Tickets page">' + [['v1', 'V1'], ['v2', 'V2 · QR first']].map(o => '<button data-v="' + o[0] + '">' + o[1] + '</button>').join('') + '</div>';
  sw.after(row);
  const sync = () => row.querySelectorAll('button').forEach(b => { const on = (U.mtv === 'v2' ? 'v2' : 'v1') === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  row.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; U.mtv = b.dataset.v; save(); sync(); draw(); });
  sync();
}
function tcardQr(t) {
  const ci = isCI(t);
  const tags = (!t.rep && ci && !t.upg ? pill('Checked in', 'ci') : '') + (t.upg ? pill(C('upg.tickets.upgraded'), 'new') : '') + (t.kind === 'resale' ? pill('Resell', 'mute') : '') + (t.gift ? pill('Gift', 'mute') : '') + (rsListed(t.id) ? pill('<span class="rs-tl">Listed for resell</span><span class="rs-ts">On resell</span>', 'ci') : '');   // in full: V2 has no row under the ticket that says it (V1 does). Small phones get the short one (css/resale-setup.css)
  const cell = (k, v) => '<div><b>' + ltr(v) + '</b><small>' + k + '</small></div>';
  const rs = document.body.dataset.flow === 'cashless' || curSub() === 'resell';   // Resell: the Bookings resale sub flow and Cashless
  const main = '<div class="tp-card mt2-card" data-tier="' + t.tier + '" aria-label="' + (t.tn || tname(t.tier)) + ' ticket, ' + tLabel(t) + '">'
    + '<div class="tp-band"><b>' + tpName(t, t.tn || tname(t.tier)) + '</b>' + (tags ? '<span class="tp-tags">' + tags + '</span>' : '') + '<span class="tp-price mt2-pr">' + money(t.paid, 16) + '</span></div>'
    + '<div class="tp-grid' + (nsOf(t) && !nsOf(t).fcfs ? ' two' : '') + '">' + (nsOf(t) ? (nsOf(t).fcfs ? cell('Entry gate', nsOf(t).gate) + cell('Inner gate', nsOf(t).inner) + cell(...blkOf(t)) : cell('Entry gate', nsOf(t).gate) + cell('Admits', '1')) : cell('Block', t.seat.blk) + cell('Row', t.seat.row) + cell('Seat', t.seat.seat)) + '</div>'
    + '<div class="tp-cut" aria-hidden="true"><i></i><i></i></div>'
    + '<div class="mt2-qr"><div class="u-qrbig mt2-qrbox" role="img" aria-label="QR code for ticket ' + t.num + '">' + qrSvg(t.qr) + '</div><span class="mt2-no">No. ' + ltr(t.num) + '</span></div>'
    + '<div class="mt2-act' + (rs ? '' : ' one') + '">' + (rs ? '<button class="btn sec" data-act="u_resell" data-id="' + t.id + '">Resell</button>' : '') + '<button class="btn cta" data-act="u_send" data-id="' + t.id + '">Send</button></div>'   // the tapped ticket starts picked
    + '<button class="mt2-det" data-act="u_qr" data-id="' + t.id + '">' + lu('info', 20) + '<span>Ticket details</span>' + lu('chevron-right', 18) + '</button>'
    + '</div>';
  return '<div class="mt2-slide" data-id="' + t.id + '">' + tLinks(t, main) + '</div>';
}
// Resell picker: one listing holds one ticket type, so picking another tier swaps the selection to it (returns the ids it let go)
function rsOneTier(t) {
  if (S.screen !== 'rsel' || !t) return [];
  const gone = SND.ids.filter(i => { const x = tk(i); return x && x.tier !== t.tier; });
  if (!gone.length) return [];
  SND.ids = SND.ids.filter(i => !gone.includes(i)); gone.forEach(i => { delete SND.off[i]; });
  setTimeout(() => toast('One ticket type per listing', ''), 80); return gone;   // after the picker redraws, or the redraw clears it
}
// the picker opens with the tapped ticket picked; bring it into view (it may sit below the fold, behind the footer)
const pickedIntoView = () => setTimeout(() => { const b = document.querySelector('#screen [aria-pressed="true"][data-id], #screen [aria-checked="true"]'), card = b && (b.closest('.tp-card, .tp-grp, .ss-row, li') || b); const sc = document.getElementById('screen').getBoundingClientRect(); if (card && card.getBoundingClientRect().bottom > sc.top + sc.height * 0.7) card.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 350);
function mtList2(list) {
  const n = list.length;
  return '<div class="mt2"><div class="v2-car mt2-car" aria-label="Your tickets, swipe to see the next one">' + list.map(tcardQr).join('') + '</div>'
    + (n > 1 ? '<div class="mt2-pg"><div class="v2-dots mt2-dots">' + list.map((t, i) => '<button class="v2-dot' + (i ? '' : ' on') + '" aria-label="Show ticket ' + (i + 1) + '" data-act="u_mt2go" data-i="' + i + '"></button>').join('') + '</div><span class="mt2-ct" aria-live="polite">1/' + n + '</span></div>' : '') + '</div>';
}
function mt2Wire() {
  const car = document.querySelector('#screen .mt2-car'); if (!car || car._w) return; car._w = true;
  const at = i => { const c = car.children[i]; return c ? c.offsetLeft - (car.clientWidth - c.offsetWidth) / 2 : 0; };
  const cur = () => [...car.children].reduce((b, c, i) => (Math.abs(at(i) - car.scrollLeft) < Math.abs(at(b) - car.scrollLeft) ? i : b), 0);
  const show = i => { document.querySelectorAll('#screen .mt2-dots .v2-dot').forEach((d, j) => { d.classList.toggle('on', j === i); d.setAttribute('aria-current', j === i); }); const ct = document.querySelector('#screen .mt2-ct'); if (ct) ct.textContent = (i + 1) + '/' + car.children.length; };
  if (mt2Wire.i) { car.scrollLeft = at(Math.min(mt2Wire.i, car.children.length - 1)); show(Math.min(mt2Wire.i, car.children.length - 1)); }   // a redraw keeps your place
  let raf = 0;
  car.addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; mt2Wire.i = cur(); show(mt2Wire.i); }); }, { passive: true });
  car._go = i => car.scrollTo({ left: at(i), behavior: 'smooth' });
  // mouse drag for the desktop preview (touch swipes natively)
  car.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button || e.target.closest('button')) return; MT2_DOWN = { car, x: e.clientX, s: car.scrollLeft, i: cur() }; car.classList.add('is-drag'); });
}
new MutationObserver(() => { try { mtvCashless(); if (U && U.mtv === 'v2') mt2Wire(); } catch (e) { /* before U exists */ } }).observe(document.body, { childList: true, subtree: true });   // wire each new carousel after a redraw
let MT2_DOWN = null;   // one pair of window listeners for every redraw
window.addEventListener('pointermove', e => { if (MT2_DOWN) MT2_DOWN.car.scrollLeft = MT2_DOWN.s - (e.clientX - MT2_DOWN.x); });
window.addEventListener('pointerup', e => { const d = MT2_DOWN; if (!d) return; MT2_DOWN = null; const car = d.car, dx = e.clientX - d.x, i = Math.max(0, Math.min(car.children.length - 1, d.i + (dx < -40 ? 1 : dx > 40 ? -1 : 0))); car.classList.remove('is-drag'); car._go(i); });

// ---------- screens ----------
const EV_THUMB = () => '<div class="u-ev"><div class="u-ev-art">' + luP('trophy', 28) + '</div><div><b>' + EVT() + '</b><small>' + EVV() + '</small></div></div>';

// linked seats on the Add-ons tab, one line per block and row: "Block P · Row 6 · Seats 20, 21"
const seatsMeta = list => {
  const g = [];
  list.forEach(s => { const m = /^(.*) · Seat (.+)$/.exec(s), k = m ? m[1] : s; let r = g.find(y => y.k === k); if (!r) g.push(r = { k, c: 0, n: [] }); r.c++; if (m) r.n.push(m[2]); });
  const hold = t => t.replace(/(Block|Row) /g, '$1\u00a0');
  return g.map(r => '<span>' + ltr(hold(r.k) + (r.n.length ? ' · ' + (r.n.length > 1 ? 'Seats' : 'Seat') + '\u00a0' + r.n.join(', ') : r.c > 1 ? ' · ' + tixW(r.c) : '')) + '</span>').join('');
};
// one empty state for every Add-ons tab. Add-ons available (sidebar "Add-ons"): what there is and a button to buy. Not available: says so, with nothing to tap
const adnOn = () => U.adn !== 'no';
const addonsEmpty = () => !adnOn() ? '<div class="uo-empty uo-empty--none"><span class="us-empty-ic" aria-hidden="true">' + XI.merch.replace(/width="\d+" height="\d+"/, 'width="32" height="32"') + '</span><h2>No add-ons available</h2><p>The organiser doesn’t offer add-ons for this event.</p></div>'
  : '<div class="uo-empty"><div class="uo-ics" aria-hidden="true">' + [XI.merch, XI.zones, XI.up, XI.premium, XI.food].map(i => '<span>' + i + '</span>').join('') + '</div><h2>Add extras to your booking</h2><p>Parking, lounge, food and merch for your event day.</p><button class="btn cta" data-act="u_explore">Buy add-ons</button></div>';
// Tickets page header, "Strip" version (user's reference, sidebar "Tickets header image"): the event name in the nav with a More
// button, the poster dimmed behind it, and a sideways row of date, time, gate opening and venue. Gate opening is sample data.
const gateTime = t => { const m = /(\d+):(\d+)\s*([AP]M)/.exec(t || ''); if (!m) return ''; const v = (((+m[1] % 12) + (m[3] === 'PM' ? 12 : 0)) * 60 + +m[2] - 90 + 1440) % 1440, h = Math.floor(v / 60); return (h % 12 || 12) + ':' + String(v % 60).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM'); };
// Cashless bookings always use the simple header; the Tickets header image setting belongs to the Bookings flow
const himgNow = () => (bkFlow() === 'cashless' ? 'simple' : U.himg);
const stripOn = () => himgNow() === 'strip';
// one-line event name with the number of tickets under it
const stripHdr = (title, n) => hdr({ lead: 'back', title, trailHtml: '<button class="bi" data-hmore aria-haspopup="menu" aria-expanded="false" aria-label="More">' + lu('ellipsis-vertical', 20) + '</button>' })
  .replace('<div class="ttl">' + title + '</div>', () => '<div class="ttl">' + title + '</div><div class="mts-n">' + tixW(n) + '</div>');
// a mouse wheel over the detail strip moves it sideways; once it is at an end the page scrolls as usual
document.addEventListener('wheel', e => {
  const row = e.target.closest && e.target.closest('.u-strip .mts'); if (!row || row.scrollWidth <= row.clientWidth + 1) return;
  const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 16 : 1), was = row.scrollLeft;
  row.scrollLeft = was + (getComputedStyle(row).direction === 'rtl' && Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? -d : d);
  if (row.scrollLeft !== was) e.preventDefault();
}, { passive: false });
// the More dropdown (user's reference): four rows under the button; a tap outside, Escape or a choice closes it
const HM_ITEMS = [
  ['Order details', 'تفاصيل الطلب', '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>'],
  ['Resell lists', 'قوائم إعادة البيع', '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>'],
  ['Tickets transfer history', 'سجل نقل التذاكر', '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>'],
  ['Event details', 'تفاصيل الفعالية', '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>']];
function hmClose(back) {
  document.querySelectorAll('.hm-wrap').forEach(n => n.remove()); document.removeEventListener('keydown', hmKey, true);
  const b = document.querySelector('#screen [data-hmore]'); if (b) { b.setAttribute('aria-expanded', 'false'); if (back) b.focus({ preventScroll: true }); }
}
function hmKey(e) {
  const items = [...document.querySelectorAll('.hm-wrap [role=menuitem]')]; if (!items.length) return hmClose();
  if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); hmClose(true); }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const i = items.indexOf(document.activeElement); items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus(); }
}
document.addEventListener('click', e => {
  const t = e.target.closest ? e.target : null; if (!t) return;
  if (t.closest('.hm-back')) return hmClose(true);
  if (t.closest('.hm-wrap [role=menuitem]')) return void setTimeout(() => hmClose(true), 0);   // after the item's own action, focus goes back to More
  const btn = t.closest('[data-hmore]');
  if (!btn) return void (document.querySelector('.hm-wrap') && !t.closest('.hm-wrap') && hmClose());   // a click anywhere else closes it too
  const sc = document.getElementById('screen'); if (sc.querySelector('.hm-wrap')) return hmClose(true);
  sc.insertAdjacentHTML('beforeend', '<div class="u3 hm-wrap"><div class="hm-back"></div><div class="hm" role="menu" aria-label="More">'
    + HM_ITEMS.map(i => '<button class="hm-i u3-t-body-l u3-c1" role="menuitem" data-act="tabtoast" data-m="' + T(i[0], i[1]) + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + i[2] + '</svg><span>' + T(i[0], i[1]) + '</span></button>').join('') + '</div></div>');
  const k = sc.getBoundingClientRect().width / sc.offsetWidth || 1;
  sc.querySelector('.hm').style.top = Math.round((btn.getBoundingClientRect().bottom - sc.getBoundingClientRect().top) / k + 8) + 'px';
  btn.setAttribute('aria-expanded', 'true'); document.addEventListener('keydown', hmKey, true); sc.querySelector('.hm-i').focus({ preventScroll: true });
});
function stripHero(img, d, time, venue, q) {
  const col = (k, v) => '<div class="mts-c" role="listitem"><span class="mts-k u3-t-caption-1 u3-c2">' + k + '</span>' + v + '</div>';
  const txt = v => '<span class="mts-v u3-t-body-bold u3-c1">' + v + '</span>';
  return '<div class="mt-hero mt-strip" id="mtHero"><img class="ub-art" src="assets/' + img + '" alt="" width="390" height="230"><div class="u3 mts" role="list" aria-label="' + T('Event details', 'تفاصيل الفعالية') + '">'
    + col(T('Date', 'التاريخ'), txt(dShort(d))) + col(T('Time', 'الوقت'), txt(time)) + col(T('Gate open', 'فتح البوابة'), txt(gateTime(time)))
    + col(T('Venue', 'المكان'), '<button class="mts-v mts-venue u3-t-body-bold u3-c1" data-act="u_maps" data-q="' + q + '">' + venue.split(',')[0] + '</button>')
    + '<div class="mts-c mts-more" role="listitem"><button class="mts-all u3-t-body-s-bold u3-c1" data-act="tabtoast" data-m="' + T('Event details', 'تفاصيل الفعالية') + '">' + T('See all details', 'عرض كل التفاصيل') + '</button></div></div></div>';
}
// Bookings: Send tickets sits in the shared footer bar (never floating over a ticket); the list pads itself clear of it (.u-footpad).
// Every other flow that draws these screens (Cashless, the two-phone Send demo) keeps its floating pill.
const sendDocked = () => document.body.dataset.flow === 'upgrade';
// rs: the Resell tickets sub flow also offers Resell tickets (Tribute Night, where resale is not open yet), side by side with Send
const sendBar = rs => sendDocked() ? '<div class="dock solid u-dock u-sendbar' + (rs ? ' u-sendbar--two' : '') + '">' + (rs ? '<button class="btn sec u-send" data-act="u_resell">Resell tickets <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + HM_ITEMS[1][2] + '</svg></button>' : '') + '<button class="btn sec u-send" data-act="u_send">Send tickets ' + lu('forward', 20) + '</button></div>'
  : '<button class="btn cta u-sendpill" data-act="u_send">Send tickets ' + lu('forward', 20) + '</button>';
SCREENS.umt = function () {
  const tab = (k, lbl, n) => '<button class="' + (U.mtTab === k ? 'on' : '') + '" role="tab" aria-selected="' + (U.mtTab === k) + '" data-act="u_mttab" data-k="' + k + '">' + lbl + (n ? '<i>' + N(n) + '</i>' : '') + '</button>';
  let body = '', topBanner = '';
  if (U.mtTab === 'tickets') {
    if (U.phase === 'closed') body += NEWF() ? '<div class="u3 u3-closed" role="note"><span class="u3-closed__icon" aria-hidden="true">' + wi('lock', 24) + '</span><div><h3 class="u3-t-body-l-bold u3-c1">' + T('Upgrades are closed', C('upg.closed')) + '</h3><p class="u3-t-body-s u3-c2">' + T('Your tickets for this event stay as they are.', '') + '</p></div></div>' : '<div class="u-closed">' + lu('info', 20) + '<span>' + C('upg.closed') + '</span></div>';
    const b = NEWF() ? u3MtBanner() : banner(); if (b) { topBanner = b; if (!U._bv) { U._bv = 1; track('upgrade_banner_view'); } }
    if (ciOn() && !NEWF()) body += '<div class="u-cin" role="status"><span class="u-cin-ic" aria-hidden="true">' + lu('check', 18) + '</span><div><b>' + T('You’re checked in', 'تم تسجيل دخولك') + '</b><small>' + T('You can still upgrade.', 'ما زال بإمكانك الترقية.') + '</small></div></div>';   // DS3 rebuild: one banner on event day, never banner plus card
    const one = t => tcard(t);
    const grp = list => RANK.filter(f => list.some(t => t.tier === f)).slice().reverse().map(f => { const ts = list.filter(t => t.tier === f); return '<div class="tp-gh"><b>' + tname(f) + '</b><span>' + tixW(ts.length) + '</span></div>' + ts.map(one).join(''); }).join('');
    // checked-in tickets sit in their own group below the others, higher tier first
    const cigrp = list => list.length ? '<div class="tp-gh tp-gh-ci"><b>' + T('Checked in', 'تم تسجيل الدخول') + '</b><span>' + tixW(list.length) + '</span></div>' + RANK.slice().reverse().flatMap(f => list.filter(t => t.tier === f)).map(one).join('') : '';
    const shown = U.tickets;
    if (mtV2()) { const hi = l => RANK.slice().reverse().flatMap(f => l.filter(t => t.tier === f)); body += mtList2(hi(shown.filter(t => !isCI(t) || t.upg)).concat(hi(shown.filter(t => isCI(t) && !t.upg)))) + '<div class="mt-list">' + sentSection('my', 0) + '</div>' + (NEWF() ? u3MtLine() : ''); }   // V2: higher tier first, checked in last
    else body += '<div class="mt-list">' + grp(shown.filter(t => !isCI(t) || t.upg)) + cigrp(shown.filter(t => isCI(t) && !t.upg))
      + sentSection('my', 0) + '</div>' + (NEWF() ? u3MtLine() : '');
    if (U.retired.length) body += '<div class="u-grp"><b>' + T('Replaced tickets', 'التذاكر المستبدلة') + '</b><span>' + N(U.retired.length) + '</span></div>'
      + '<p class="u-oldn">These tickets were replaced by your upgrades.</p>'
      + U.retired.map((r, i) => '<button class="u-old2" data-act="u_qr" data-id="r' + i + '" aria-label="' + tname(r.tier) + ' replaced ticket, view details"><span class="u-old2-ic" data-tier="' + r.tier + '">' + fIcon(({ vip: 'gem', prem: 'crown', ga1: 'users' })[r.tier], 20) + '</span><div class="u-old2-t"><b>' + tname(r.tier) + '</b><small>' + (r.tier === 'ga1' && !zoned() ? 'Entry gate B · Block ' + r.seat.blk : seatTxt(r.seat)) + '</small></div>' + lu('chevron-right', 18) + '</button>').join('');
  } else {
    const A = U.addons;
    if (!A.length) {
      body += addonsEmpty();
    } else {
      const cats = ['all'].concat([...new Set(A.map(a => xById(a.xid).cat))]), cur = cats.includes(U.ac) ? U.ac : 'all';
      body += '<div class="u-fchips" role="tablist">' + cats.map(c => '<button class="pill ' + (cur === c ? 'on' : '') + '" data-act="u_ac" data-k="' + c + '">' + (c === 'all' ? '' : XI[c].replace(/width="\d+" height="\d+"/, 'width="16" height="16"')) + (XCATS.find(x => x[0] === c) || [c, c])[1] + '</button>').join('') + '</div><div class="uo-list">';
      A.forEach((a, i) => {
        const x = xById(a.xid); if (cur !== 'all' && x.cat !== cur) return;
        const hasQr = a.scope === 'po' || x.cat === 'food', qty = a.qty || 1;
        const meta = a.scope !== 'po' ? seatsMeta(a.seats) : (x.cat === 'parking' && x.at ? '<span>' + qty + (qty === 1 ? ' car · ' : ' cars · ') + x.at + ' · ' + money0(x.price, 12) + (qty > 1 ? ' each' : '') + '</span>' : '<span>' + money0(x.price, 12) + '</span>');
        body += '<div class="uo-row' + (hasQr ? '' : ' uo-row--noqr') + '">' + xThumb(x) + '<div class="uo-tx"><span class="uo-t u3-t-body-l-bold">' + pname(a.xid) + (a.scope === 'po' && a.qty > 1 ? ' × ' + a.qty : '') + '</span><span class="uo-m u3-t-body-s">' + meta + '</span></div>'
          + (hasQr ? '<button class="btn sec sm uo-view" data-act="u_aq" data-i="' + i + '">' + lu('qr-code', 16) + 'View QR</button>' : '') + '</div>';
      });
      body += '</div>' + (adnOn() ? '<div class="dock solid u-dock uo-dock"><button class="btn cta" data-act="u_explore">Add more extras</button></div>' : '');   // not available any more: what they bought stays, with no button to buy more
    }
  }
  return (stripOn() ? stripHdr(EVT(), U.tickets.length) : hdr({ lead: 'back', title: EVT() }))
    + '<div class="body u-body' + (U.mtTab === 'tickets' && sendDocked() && !mtV2() ? ' u-footpad' : '') + (U.mtTab === 'tickets' && mtV2() ? ' mt2-body' : '') + '" id="ubody">' + (stripOn() ? stripHero(EV().img, EV().d, EV().time, EV().venue, EV().venue) : '<div class="mt-hero" id="mtHero"><img class="ub-art" src="assets/' + EV().img + '" alt="" width="80" height="80"><div class="mt-card"><div class="mt-ev"><b class="mt-name" id="mtName">' + EV().title + '</b><small>' + EV().dl + ' \u00b7 ' + EV().time + '</small><small class="mt-loc" data-act="u_maps" data-q="' + EV().venue + '" role="button" tabindex="0">' + lu('diamond-turn-right', 14) + '' + EV().venue + '</small></div><button class="mt-dir" data-act="u_maps" data-q="' + EV().venue + '" aria-label="Directions">' + lu('diamond-turn-right', 22) + '</button></div></div>') + '<div class="u-ut" role="tablist">' + tab('tickets', 'Tickets', U.tickets.length) + tab('addons', C('upg.addons.tab'), U.addons.length) + '</div>' + topBanner + body + '</div>' + (U.mtTab === 'tickets' && !mtV2() ? sendBar(curSub() === 'resell') : '');   // V2: Resell and Send are on each ticket
};

// tickets of another event (mock, read only)
SCREENS.uev = function () {
  const e = OEV[U.ev] || OEV[0];
  const q = encodeURIComponent(e.name + ', ' + e.venue).replace(/'/g, '');
  return (stripOn() ? stripHdr(e.name, e.tickets.length) : hdr({ lead: 'back', title: e.name }))
    + '<div class="body u-body' + (U.evTab === 'addons' || !sendDocked() || mtV2() ? '' : ' u-footpad') + (U.evTab !== 'addons' && mtV2() ? ' mt2-body' : '') + '" id="ubody">' + (stripOn() ? stripHero(e.img, bcDay(e.date, e.off), e.date.split(' · ')[1], e.venue, q) : '<div class="mt-hero" id="mtHero"><img class="ub-art" src="assets/' + e.img + '" alt="" width="80" height="80"><div class="mt-card"><div class="mt-ev"><b class="mt-name" id="mtName">' + e.name + '</b><small>' + e.date + '</small><small class="mt-loc" data-act="u_maps" data-q="' + encodeURIComponent(e.name + ', ' + e.venue).replace(/'/g, '') + '" role="button" tabindex="0">' + lu('diamond-turn-right', 14) + '' + e.venue + '</small></div><button class="mt-dir" data-act="u_maps" data-q="' + encodeURIComponent(e.name + ', ' + e.venue).replace(/'/g, '') + '" aria-label="Directions">' + lu('diamond-turn-right', 22) + '</button></div></div>')
    + '<div class="u-ut" role="tablist"><button class="' + (U.evTab !== 'addons' ? 'on' : '') + '" role="tab" aria-selected="' + (U.evTab !== 'addons') + '" data-act="u_evtab" data-k="tickets">Tickets<i>' + N(e.tickets.length) + '</i></button><button class="' + (U.evTab === 'addons' ? 'on' : '') + '" role="tab" aria-selected="' + (U.evTab === 'addons') + '" data-act="u_evtab" data-k="addons">' + C('upg.addons.tab') + '</button></div>'
    + (U.evTab === 'addons' ? addonsEmpty() + '</div>' : (mtV2() && e.tickets.length ? mtList2(e.tickets) + '<div class="mt-list">' : '<div class="mt-list">' + (e.tickets.length ? '<div class="tp-gh"><b>' + e.tn + '</b><span>' + tixW(e.tickets.length) + '</span></div>' + e.tickets.map(tcard).join('') : '')) + tpKeptBlock('ev', U.ev) + sentSection('ev', U.ev) + '</div></div>')
    + (U.evTab === 'addons' || (mtV2() && e.tickets.length) ? '' : sendBar());   // V2: Send is on each ticket
};

// Bookings tab rows. New purchases from the ticket flow go on top; a wristband order is collected from its row.
let BAND_SEEN = false;
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('.ub-ev[data-new="1"]'); if (!b) return; if (b.dataset.i !== undefined && OEV[+b.dataset.i]) OEV[+b.dataset.i].seen = true; if (b.dataset.act === 'vcollectp') BAND_SEEN = true; }, true);
const hasNewBooking = () => OEV.some(o => o.isNew && !o.seen) || !!(window.VORDER && !OEV.some(bkLive) && typeof VP !== 'undefined' && !BAND_SEEN);
const bkMeta = o => o.date.replace(/^(\w+), /, '$1 ').replace(/ 2026/, '') + '<span class="ub-venue">' + o.venue + '</span>';
const bkLive = o => !!(o.isNew && o.band && window.VORDER);
// Bookings content: Cashless shows one BLVD booking (3 entry tickets, 2 cards) when the user has tickets, nothing otherwise; Ticket Upgrade shows the Counter-Strike and Angham tickets. New purchases always show.
const bkFlow = () => new URLSearchParams(location.search).get('flow') === 'tickets' ? 'cashless' : (document.body.dataset.flow || 'cashless');
// Bookings per sub flow: Ticket Upgrades = the bookings that can be upgraded; Send tickets = ordinary event bookings;
// Send tickets with Tap & Play card = the BLVD booking whose tickets come with cards
const curSub = () => document.body.dataset.sub || 'upgrade';
// Resell tickets = only the Tribute Night booking, whose organiser hasn't opened resale yet
const bkBooks = () => (bkFlow() !== 'upgrade' || curSub() === 'sendtp' ? [] : curSub() === 'resell' ? tnIds().reverse().concat(['same']) : mineIds().filter(id => bookTickets(id).length).reverse().concat(curSub() === 'send' ? ['cs'] : tnIds().reverse().concat(BOOK_IDS)));   // newest resale purchase first
// the receiver phone of the two-phone Send tickets demo holds only what was sent to it: no sample booking of its own
const rcvTix = () => new URLSearchParams(location.search).get('role') === 'receiver' && new URLSearchParams(location.search).get('flow') === 'tickets';
const bkShow = (o, i) => o.isNew || !rcvTix() && (bkFlow() === 'upgrade' ? (curSub() === 'send' ? i === 0 : curSub() === 'sendtp' && isTpBooking(o)) : !!o.cashlessSample && OPT.ticket !== 'no');
const bkTotal = () => bkBooks().reduce((n, id) => n + bookTickets(id).length, 0) + OEV.filter((o, i) => bkShow(o, i)).reduce((a, o) => a + o.tickets.length, 0);
// ----- DS3 Bookings page card (user's references): banner, date box, title, count chips, gold upgrade strip -----
const bcSvg = body => '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">' + body + '</svg>';
const BC_IC = {
  ticket: bcSvg('<path fill-rule="evenodd" d="M7.3 1.2a1.4 1.4 0 0 1 2 0l1 1a1.7 1.7 0 0 0 2.4 2.4l1 1a1.4 1.4 0 0 1 0 2l-6.1 6.2a1.4 1.4 0 0 1-2 0l-1-1a1.7 1.7 0 0 0-2.4-2.4l-1-1a1.4 1.4 0 0 1 0-2ZM6.4 7.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm3.200-1a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/>'),
  card: bcSvg('<path d="M3 2.500h10A2 2 0 0 1 15 4.500V5H1v-.500a2 2 0 0 1 2-2ZM1 7h14v4.500a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2Z"/>'),
  addon: bcSvg('<path fill-rule="evenodd" d="M1.2 6.3 6.1 5a1.2 1.2 0 0 1 1.500.900L9 10.800a1.2 1.2 0 0 1-.900 1.500l-4.900 1.300a1.2 1.2 0 0 1-1.500-.900L.300 7.800a1.2 1.2 0 0 1 .900-1.500Zm2 2a.900.900 0 1 0 .500 1.700.900.900 0 0 0-.500-1.700Zm2.400 1.9a.900.900 0 1 0 .400 1.700.900.900 0 0 0-.4-1.700ZM9.5 2.200l4.2.700a1.2 1.2 0 0 1 1 1.400L14 8.500a1.2 1.2 0 0 1-1.4 1l-2.500-.4-1-3.900a2.400 2.400 0 0 0-.8-1.2l.1-.8a1.2 1.2 0 0 1 1.1-1Zm1.9 2.800a.900.900 0 1 0 .3 1.800.900.900 0 0 0-.3-1.800Z"/>'),
  band: bcSvg('<path d="M5 1h6l.600 3.200a5 5 0 0 1 0 7.600L11 15H5l-.600-3.200a5 5 0 0 1 0-7.600ZM8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/>')
};
const bcCount = (n, one) => n + ' ' + one + (n === 1 ? '' : 's');
// the day in the date box comes from the date the booking shows ("Today, 3 Dec · 6:00 PM")
const bcDay = (str, off) => { const m = /(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/.exec(str || ''); if (!m) return dAt(+off || 0); const now = dAt(0), d = new Date(now.getFullYear(), _MO.indexOf(m[2]), +m[1]); if (now - d > 180 * 864e5) d.setFullYear(d.getFullYear() + 1); return d; };
function bcCard(o) {
  const d = o.day;
  return '<button class="ub-ev bc" ' + o.attrs + '><span class="bc-media" aria-hidden="true"><img class="bc-img" src="assets/' + o.img + '" data-art="' + o.img.replace(/\.\w+$/, '') + '" alt=""></span>'
    + '<span class="bc-body"><span class="bc-row"><span class="bc-date"><i>' + _DW[d.getDay()] + '</i><b>' + d.getDate() + '</b><em>' + _MO[d.getMonth()] + '</em></span><span class="bc-tx"><b>' + o.title + '</b><small>' + o.sub + '</small></span></span>'
    + '<span class="bc-chips">' + o.chips.map(c => '<span class="bc-chip">' + BC_IC[c[0]] + c[1] + '</span>').join('') + '</span></span>' + (o.extra || '') + '</button>';
}
// the same headline as the strip on the tickets page (u3MtBanner)
const upHeadline = () => UPSTRIP.title(BOOKS[bookId()].map, eligNow().length > 0 && left('vip') > 0);
const bcUpgrade = () => '<button class="bc-upg" data-book="' + bookId() + '" data-act="u_start" aria-label="' + T(upHeadline() + '. Upgrade your tickets', 'ترقيات التذاكر متاحة لك') + '"><span class="bc-spark" aria-hidden="true"><i></i><i></i><i></i></span><span class="bc-upg-ic" aria-hidden="true"><img src="assets/ticket-upgrade-gold-sharp.png" alt="" width="52" height="52"></span><span class="bc-upg-t">' + T(upHeadline(), 'ترقيات التذاكر متاحة لك') + '</span>' + lu('chevron-right', 18) + '</button>';
// a booking that can be upgraded (the open one: see withBook)
function bcBook(n) {
  const e = EV(), chips = [['ticket', bcCount(n, 'Ticket')]];
  if ((U.addons || []).length) chips.push(['addon', bcCount(U.addons.length, 'Add-on')]);
  return bcCard({ attrs: 'data-off="' + e.off + '" data-book="' + bookId() + '" data-act="u_mytix"', img: e.img, day: e.d, title: EVT(), sub: e.city, chips }) + (showBanner() && eligNow().length ? bcUpgrade() : '');   // no strip once nothing is left to upgrade
}
// an event booking: tickets still here (or sent), the Tap & Play cards and wristbands that came with them
function bcEvent(o, i) {
  const sent = SENTS.filter(s => s.src === 'ev' && s.ev === i).reduce((a, s) => a + s.tickets.length, 0);
  const chips = [['ticket', o.tickets.length ? bcCount(o.tickets.length, 'Ticket') : bcCount(sent, 'Ticket') + ' sent']];
  if (cardCount(o)) chips.push(['card', bcCount(cardCount(o), 'Card')]);
  if (bandCount(o)) chips.push(['band', bcCount(bandCount(o), 'Wristband')]);
  return bcCard({ attrs: (o.isNew ? 'data-new="1" ' : '') + 'data-off="' + (o.off || 0) + '" data-act="u_ev" data-i="' + i + '"', img: o.img, day: bcDay(o.date, o.off), title: o.name, sub: o.venue, chips, extra: o.isNew && !o.seen ? '<span class="ub-newtag">New</span>' : '' });
}
function bkRows(top) {
  const idx = OEV.map((o, i) => i).filter(i => bkShow(OEV[i], i) && (OEV[i].tickets.length || SENTS.some(s => s.src === 'ev' && s.ev === i))), order = top ? idx.filter(i => OEV[i].isNew).reverse() : idx.filter(i => !OEV[i].isNew);
  const bandOwned = OEV.some(bkLive);
  const venueBand = window.VORDER && !bandOwned && typeof VP !== 'undefined' ? !exDesign() ? bcCard({ attrs: 'data-new="1" data-off="' + Math.round((bcDay(window.VORDER.dayLbl, 0) - dAt(0)) / 864e5) + '" data-act="vcollectp"', img: 'event-3.png', day: bcDay(window.VORDER.dayLbl, 0), title: (VP[Object.keys(VP).find(k => window.VORDER.q[k] > 0)] || { title: 'Wristband' }).title + ' · Wristband', sub: window.VORDER.dayLbl + ' · Collect before 11:00 PM', chips: [['band', 'Collect wristband']], extra: BAND_SEEN ? '' : '<span class="ub-newtag">New</span>' }) : '<button class="ub-ev" data-new="1" data-off="0" data-act="vcollectp"><span class="ub-top"><img class="ub-art" src="assets/wristband-tile.png" alt="" width="80" height="80"><span class="ub-tx"><b>' + (VP[Object.keys(VP).find(k => window.VORDER.q[k] > 0)] || { title: 'Wristband' }).title + ' · Wristband</b><small>' + window.VORDER.dayLbl + ' · Collect before 11:00 PM</small></span></span><span class="ub-cut" aria-hidden="true"><i></i><i></i></span><span class="ub-foot"><span class="ub-fl">' + lu('ticket', 18) + 'Collect wristband</span>' + lu('chevron-right', 18) + '</span>' + (BAND_SEEN ? '' : '<span class="ub-newtag">New</span>') + '</button>' : '';
  if (!exDesign()) return (top ? venueBand : '') + order.map(i => bcEvent(OEV[i], i)).join('');
  return (top ? venueBand : '') + order.map(i => { const o = OEV[i], live = false;
    return '<button class="ub-ev"' + (live ? '' : stkStyle(o.tickets)) + (o.isNew ? ' data-new="1"' : '') + ' data-off="' + (o.off || 0) + '" data-act="' + (live ? 'vcollectp' : 'u_ev') + '" data-i="' + i + '"><span class="ub-top"><img class="ub-art" src="assets/' + (live ? 'wristband-tile.png' : o.img) + '" alt="" width="80" height="80"><span class="ub-tx">' + '' + '<b>' + o.name + '</b><small>' + bkMeta(o) + '</small></span></span><span class="ub-cut" aria-hidden="true"><i></i><i></i></span><span class="ub-foot"><span class="ub-fl">' + lu('ticket', 18) + (live ? 'Collect wristband' : (o.tickets.length ? o.tickets.length + (o.tickets.length === 1 ? ' ticket' : ' tickets') : (() => { const n = SENTS.filter(s => s.src === 'ev' && s.ev === i).reduce((a, s) => a + s.tickets.length, 0); return n + (n === 1 ? ' ticket sent' : ' tickets sent'); })()) + (cardCount(o) ? ' + ' + cardCount(o) + (cardCount(o) === 1 ? ' card' : ' cards') : '') + (bandCount(o) ? ' + ' + bandCount(o) + (bandCount(o) === 1 ? ' wristband' : ' wristbands') : '')) + '</span>' + lu('chevron-right', 18) + '</span>' + (o.isNew && !o.seen ? '<span class="ub-newtag">New</span>' : '') + '</button>'; }).join('');
}
// every paid ticket order from the event booking flow becomes a booking (eApply runs once per payment, while the screen is still 'Confirming payment')
if (typeof eApply === 'function') {
  const _eApply = eApply;
  eApply = function (e) {
    const r = _eApply.apply(this, arguments);
    if (S.screen === 'etproc' && eCs(e)) {
      // tickets bought here become a new booking of their own (mine, mine2 …), so they can be upgraded like any other
      const n = csBuys() + 1, id = n === 1 ? 'mine' : 'mine' + n, from = (n - 1) * 20; U.csBuys = n; mineReg(id);
      withBook(id, () => {
        const seats = { ga1: ['GA1', 12, 40], prem: ['P', 7, 11], vip: ['V', 2, 9] };
        U.tickets = CSK.flatMap(k => Array.from({ length: e.q[k] }, () => k)).map((k, j) => ({ id: 'n' + (j + 1), num: 'WBK-26-' + (9120 + n - 1) + '-' + String(j + 1).padStart(2, '0'), tier: k, kind: 'primary', seat: { blk: seats[k][0], row: seats[k][1], seat: seats[k][2] + from + j }, paid: CST[k].price, qr: 55100 + from + j, extras: [] }));
      });
      save();
    } else if (S.screen === 'etproc' && typeof eTn === 'function' && eTn(e)) {
      // resell tickets bought on the Tribute Night page are a new booking of their own, marked Resale
      const n = (U.tnBuys || 0) + 1, id = 'tnr' + n, base = n * 20; U.tnBuys = n; U.tnLast = id; tnReg(id);
      withBook(id, () => {
        const rows = { ga1: ['GA1', 2, 40], prem: ['P', 4, 10], vip: ['V', 1, 3] };
        TNRK.filter(k => e.q[k]).forEach(k => { const r = TNR[k]; for (let j = 0; j < r.n; j++) { const i = U.tickets.length; U.tickets.push({ id: 'b' + (i + 1), num: 'WBK-26-R77' + String(base + i), tier: r.tier, kind: 'resale', seat: { blk: rows[r.tier][0], row: rows[r.tier][1], seat: rows[r.tier][2] + i }, paid: r.price, qr: 57100 + base + i, extras: [] }); } });
      });
      save();
    } else if (S.screen === 'etproc') {
      const i = OEV.length, n = Math.max(1, eTix(e)), band = eBand(e).length > 0, card = eCard(e).length > 0, d = eDay(e);
      const ev = { order: 'WBK-' + (80100 + i), name: eEv(e).name, img: eEv(e).thumb, date: eDayLbl(e) + ' · ' + eEv(e).time, venue: eEv(e).venue, tn: 'Entry ticket', bs: 'Entry to the park', notSeated: true, inc: ['entry', 'stand'], isNew: true, off: e.day || 0, band, cardN: eCard(e).reduce((n, k) => n + e.q[k], 0), cardNums: (e.newCards || []).slice(), bandN: eBand(e).reduce((n, k) => n + e.q[k], 0), bandNames: (() => { const o = eOffer(), a = []; eBand(e).forEach(k => { for (let j = 0; j < e.q[k]; j++) a.push(EP[k].t(o)); }); return a; })() };
      ev.tickets = Array.from({ length: n }, (_, j) => ({ id: 'o' + i + '_' + j, ev: i, num: 'WBK-26-0' + (5501 + i) + '-0' + (j + 1), ns: { date: d[1], day: String(d[0]).slice(0, 3), gate: 'A' }, tier: 'ga1', tn: ev.tn, bt: ev.tn, bs: ev.bs, inc: ev.inc, kind: 'primary', seat: { blk: 'GA1', row: 8, seat: 30 + j }, paid: eEntry(), qr: 55010 + i * 100 + j, extras: [] }));
      OEV.push(ev);
    }
    return r;
  };
}
// seats bought on an event page with a seat map (js/event-buy.js, Elissa) become a new event booking, marked New.
// add(o) returns its index; open(i) shows its tickets
window.UBOOK = {
  add(o) { OEV.push(Object.assign({ isNew: true, off: 1 }, o)); const i = OEV.length - 1; OEV[i].tickets.forEach(t => (t.ev = i)); save(); return i; },
  open(i) { if (!OEV[i]) return; U.evTab = 'tickets'; U.ev = i; U.from = 'ubook'; S.sheet = null; nav('uev'); }
};
// ----- Bookings tab (design from the user) -----
SCREENS.ubook = function () {
  const nv = (ico, lbl, on, act, rawIc) => '<button class="ub-nv ' + (on ? 'on' : '') + '" data-act="' + act + '"' + (act === 'tabtoast' ? ' data-m="' + lbl + '"' : '') + (on ? ' aria-current="page"' : '') + '>' + (rawIc || ic(ico, 24)) + '<span>' + lbl + '</span></button>';
  const tabH = (ico, lbl, on, act) => '<button class="dtab ' + (on ? 'on' : '') + '" data-act="' + act + '"' + (act === 'tabtoast' ? ' data-m="' + lbl + '"' : '') + '>' + ic(ico, 24) + '<span>' + lbl + '</span></button>';
  const n = bkTotal();
  const miss = [['Find places to stay', 'bed-double'], ['Find flight trip', 'plane'], ['Find airport transport', 'car-taxi-front']];
  return '<div class="ub-hd"><button class="wbk" data-act="vreload" aria-label="WBK">' + WBK_PINK + '</button><button class="ub-more" data-act="tabtoast" data-m="More" aria-label="More">' + lu('ellipsis-vertical', 22) + '</button></div>'
    + '<div class="body ub-body"><h1 class="ub-t">Bookings</h1>'
    + '<div class="ub-tabs" role="tablist">' + ['Events', 'Season', 'Package Visa', 'Flights', 'Hotels', 'Cruises'].map((t, i) => '<button role="tab" aria-selected="' + (i === 0) + '" class="' + (i === 0 ? 'on' : '') + '"' + (i ? ' data-act="tabtoast" data-m="' + t + '"' : '') + '>' + t + '' + '</button>').join('') + '</div>'
    + bkRows(true) + bkBooks().map(id => withBook(id, () => exDesign() ? csCard(U.tickets.length) : bcBook(U.tickets.length))).join('')
    + bkRows(false)
    + (bkTotal() === 0 && !window.VORDER ? '<div class="u-empty ub-empty"><b>No bookings yet</b><p>Tickets you buy will show up here.</p></div>' : '')
    + '<button class="ub-lnk" data-act="u_past">View past bookings</button>'
    + '<button class="ub-lnk" data-act="tabtoast" data-m="Help with tickets">Can\u2019t find your tickets?</button>'
    + '<div class="ub-miss"><h2>Missing anything from your booking?</h2><div class="ub-cards">' + miss.map(m => '<button data-act="tabtoast" data-m="' + m[0] + '">' + lu(m[1], 26) + '<span>' + m[0] + '</span></button>').join('') + '</div></div></div>'
    + '<div class="dsc-foot"><div class="dtabs">' + tabH('tdiscover', 'Discover', 0, 'u_home') + tabH('tticket', 'Bookings', 1, 'noop') + tabH('tchat', 'Chat', 0, 'tabtoast') + tabH('tresale', 'Resale', 0, 'tabtoast') + '</div><button class="dfab" data-act="tabtoast" data-m="Ask Webook AI" aria-label="Ask Webook AI"><img src="assets/ic-sparkle.png" alt="" width="24" height="24"></button></div>';
};

let U_NOINJ = false;
// the Counter-Strike booking card with its upgrade peek card: used on Bookings and on the home screen. The gold peek and the
// ticket-style card are final for every DS3 flow; only the Existing design keeps its row inside the card.
const exDesign = () => document.body.dataset.design === 'existing';
const csCard = (n, act) => '<button class="ub-ev"' + stkStyle(U.tickets) + ' data-off="' + EV().off + '" data-book="' + bookId() + '" data-act="u_mytix"><span class="ub-top"><img class="ub-art" src="assets/' + EV().img + '" alt="" width="80" height="80"><span class="ub-tx">' + '<b>' + EVT() + '</b><small>' + EV().dm + ' \u00b7 ' + EV().time + '<span class="ub-venue">' + EV().venue + '</span></small>' + '</span></span><span class="ub-cut" aria-hidden="true"><i></i><i></i></span><span class="ub-foot"><span class="ub-fl">' + lu('ticket', 18) + n + (n === 1 ? ' ticket' : ' tickets') + '</span>' + lu('chevron-right', 18) + '</span>' + (exDesign() && showBanner() ? u3PeekRow(act) : '') + '</button>' + (!showBanner() || exDesign() ? '' : (U.orders.length ? banner() : goldBanner({ context: true, act: act, final: true })).replace('class="u-ub', 'data-book="' + bookId() + '" class="u-ub u-ub-peek'));
// home screens: only for the Ticket Upgrades sub flow of Bookings (design-switch.js records the sub flow on <body>)
// the Existing home has one booking card, always the same: the hidden upgrade scenario (phase, stock, flow) does not reach it
// the home screen always offers the Counter-Strike booking, whichever one was opened last
// Earlier Existing design home card, replaced by the shared banner (csBanner, below): gold card, big headline, booking and ticket count, gold button, the event poster with the gold tickets on it
const xheCard = () => { const n = U.tickets.length, st = U.stock === 'low' ? 'Only a few upgrades left' : discOn() ? DISC + '% off the price difference' : '';
  return '<div class="u-hz u-hz2 xhe"><div class="xhe-card"><div class="xhe-in"><div class="xhe-tx"><h2 class="xhe-t">Upgrade your <br>tickets</h2><p class="xhe-s">' + EV().short + ' | ' + n + (n === 1 ? ' ticket' : ' tickets') + '</p>' + (st ? '<p class="xhe-st">' + st + '</p>' : '')
    + '<button class="hu-cta xhe-cta" data-book="' + bookId() + '" data-act="u_start_home">Upgrade tickets' + lu('chevron-right', 18) + '</button></div>'
    + '<button class="xhe-art" data-book="' + bookId() + '" data-act="u_mytix" aria-label="Open booking"><img class="xhe-poster" src="assets/' + EV().img + '" alt="" width="112" height="112"><img class="xhe-tix" src="assets/ticket-upgrade-gold-sharp.png" alt="" width="96" height="96"></button></div></div></div>'; };
const exHomeCard = () => U.phase === 'closed' ? csBanner(true) : showBanner() && eligNow().length ? csBanner() :'<div class="u-hz u-hz2 ub-body">' + csCard(U.tickets.length, 'u_start_home') + '</div>';   // follows the Config panel (phase, stock) like the revamped card
const homeCard = () => withBook('cs', homeCardCs);
// DS3 home entry point for ticket upgrades (user's reference): gold tickets and headline over the booking, with one gold button
function huEntry() {
  const e = EV(), id = bookId(), n = U.tickets.length, k = (NEWF() ? eligNow() : U.tickets.filter(upgradable)).length, deal = discOn();   // the count matches the list the button opens
  // while a discount runs, a lime tab sits behind the top of the card (user's reference)
  const off = deal ? '<p class="hu-off">' + PCT_SVG + T('Get ' + DISC + '% off on price difference', 'خصم ' + N(DISC) + '٪ على فرق السعر') + '</p>' : '';
  const can = n === 1 ? T('your ticket', 'تذكرتك') : T(k + ' of your ' + tixW(n), N(k) + ' من ' + tixW(n));
  return '<div class="u-hz u-hz2 hu"><div class="hu-head"><span class="hu-spark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="bc-upg-ic" aria-hidden="true"><img src="assets/ticket-upgrade-gold-sharp.png" alt="" width="66" height="66"></span><h2 class="bc-upg-t">' + T('Ticket upgrades available for you', 'ترقيات التذاكر متاحة لك') + '</h2></div>'
    + '<div class="hu-wrap' + (deal ? ' hu-wrap--off' : '') + '">' + off + '<div class="hu-card"><button class="hu-main" data-book="' + id + '" data-act="u_mytix"><img class="hu-art" src="assets/' + e.img + '" alt="" width="78" height="78"><span class="hu-tx"><small>' + (e.off === 0 ? 'Today' : e.dm) + ' · ' + e.time + '</small><b>' + EVT() + '</b><span>' + e.city + '</span></span></button>'
    + '<div class="hu-foot"><span class="hu-can"><small>' + T('You can upgrade', 'يمكنك ترقية') + '</small><b>' + can + '</b></span><button class="hu-cta" data-book="' + id + '" data-act="u_start_home">' + T('Upgrade tickets', 'ترقية التذاكر') + lu('chevron-right', 18) + '</button></div></div></div></div>';
}
// Home contextual banner (user's artwork), the same in DS3 and Existing. The picture opens the booking's tickets; its gold strip starts the upgrade. huEntry above is the earlier card.
// closed (Phase: Closed, Existing home): the same banner without the strip (banner-cs2-plain.webp), the whole banner opens the booking
function csBanner(closed) {
  const id = bookId(), deal = !closed && discOn();
  const off = deal ? '<p class="hu-off">' + PCT_SVG + T('Get ' + DISC + '% off on price difference', 'خصم ' + N(DISC) + '٪ على فرق السعر') + '</p>' : '';
  return '<div class="u-hz u-hz2 cs-bn"><div class="' + (deal ? 'hu-wrap hu-wrap--off' : '') + '">' + off + '<div class="cs-bn-art">'
    + '<button class="cs-bn-main" data-book="' + id + '" data-act="u_mytix" aria-label="Counter-Strike 2, Riyadh. See tickets"><img src="assets/banner-cs2' + (closed ? '-plain' : '') + '.webp" alt="" width="1400" height="672" draggable="false"></button>'
    + (closed ? '' :'<button class="cs-bn-up" data-book="' + id + '" data-act="u_start_home" aria-label="Ticket upgrade available"></button>') + '</div></div></div>';
}
// the send flows start on the home page with no booking card there: they are entered from the Bookings tab
const homeCardCs = () => curSub() !== 'upgrade' ? '' : document.body.dataset.design === 'existing' ? exHomeCard() : !showBanner() ? ''
  : eligNow().length ? csBanner() : '';
// Phase B1: an offer on the booking confirmation, the moment late buyers are easiest to reach
function confOffer() {
  const o = NEWF() && showBanner() && !U.orders.length ? offerInfo() : null; if (!o) return '';
  return '<div class="u-coff"><span class="u-coff-ic" aria-hidden="true">' + luP('ticket-up', 24) + '</span><div class="u-coff-tx"><b>Make it a better night</b>'
    + '<p>Move up to ' + tname(o.min.to) + ' from +' + money(o.min.price, 12) + ' per ticket for ' + o.gain.map(g => /[A-Z]/.test(g.slice(1)) ? g : g[0].toLowerCase() + g.slice(1)).join(' and ') + '. You pay only the extra price.' + (o.lowTxt ? ' ' + o.lowTxt + '.' : '') + '</p>'
    + '<button class="btn sm cta" data-act="u_start">See upgrades</button></div></div>';
}
SCREENS.uhome = function () {
  // Same homepage as Tap & Play V7 (SCREENS.discover); the banner area carries the upgrade card
  let h; U_NOINJ = true; try { h = SCREENS.discover(); } finally { U_NOINJ = false; }
  const card = homeCard();
  const i = h.indexOf('<div class="bns">');
  if (card && i >= 0) { let d = 0, j = i; const re = new RegExp('<' + '/?div(?=[ >])[^>]*>', 'g'); re.lastIndex = i; let m; while ((m = re.exec(h))) { d += m[0][1] === '/' ? -1 : 1; if (d === 0) { j = re.lastIndex; break; } } h = h.slice(0, i) + card + h.slice(j); }
  return h.replace('data-act="tabtoast" data-m="Bookings"', 'data-act="u_bookings"');
};
// the Phase 7 homes (WBK Discover and the event home) get the same upgrade card above their banners
['discover', 'ehome'].forEach(k => {
  const base = SCREENS[k]; if (!base) return;
  SCREENS[k] = function () {
    const h = base.apply(this, arguments); if (U_NOINJ || h.includes('u-hz')) return h;
    const card = homeCard(); if (!card) return h;
    const i = ['<div class="bns">', '<div class="hx-sec yah-sec"', '<div class="hx-car"', '<button class="ev-hero"'].map(m => h.indexOf(m)).find(x => x >= 0);
    return i === undefined ? h : h.slice(0, i) + card + h.slice(i);
  };
});

// ----- step 2 -----
function dock(t) {
  if (NEWF() && !addOnly()) return u3Dock(t);   // DS3 rebuild: Summary dock tray
  const n = t.nUp, e = t.nEx, any = n + e > 0, rem = pendingN(), tot = needT().length;
  if (!any && addOnly()) return '<div class="dock solid u-dock ud-dock"><button class="btn cta u-co u-full" data-act="u_checkout" disabled>Choose extras to continue</button></div>';
  if (!any) return '<div class="dock solid u-dock ud-dock">' + (U.cTab !== 'add' ? '<button class="ud-nudge" data-act="u_cmpall">Not sure which tier? <u>Compare tiers</u></button>' : '') + '<button class="btn cta u-co u-full" data-act="u_checkout" disabled>' + (NEWF() ? 'Choose a tier to continue' : 'Choose a tier for ' + (tot === 1 ? 'your ticket' : 'all ' + tot + ' tickets')) + '</button></div>';
  const pl = plan(), pe = Object.keys(pl), newS = pe.reduce((a, id) => a + TP(pl[id]), 0), paidS = pe.reduce((a, id) => a + (tk(id).paid || 0), 0);
  const unpl = needT().filter(x => !pl[x.id]).length;
  const calc = NEWF() ? (n ? '<span class="u-calc">' + (unpl ? unpl + (unpl === 1 ? ' ticket stays as it is' : ' tickets stay as they are') : 'Extra price only') + '</span>' : '') : rem > 0 ? '<span class="u-calc">' + (tot - rem) + ' of ' + tot + ' tickets chosen</span>' : n ? '<span class="u-calc">New ' + money(newS, 12) + ' − paid ' + money(paidS, 12) + '</span>' : '';
  // CTA steps: tickets done -> Continue (to Add-ons) -> Skip add-ons / Review and pay
  const cta = rem > 0 ? { label: 'Choose ' + rem + (rem === 1 ? ' more ticket' : ' more tickets'), attr: 'data-act="u_checkout"' }
    : e === 0 && U.cTab !== 'add' ? { label: 'Continue', attr: 'data-act="u_ctab" data-k="add"' }
    : e === 0 ? { label: 'Skip add-ons', attr: 'data-act="u_checkout"' }
    : { label: 'Review and pay', attr: 'data-act="u_checkout"' };
  const dst = RANK.map(to => [to, cntTo(to)]).filter(x => x[1]).map(x => x[1] + ' × ' + tname(x[0])).join(', ');
  const ttl = (n ? dst : '') + (n && e ? ' + ' : '') + (e ? e + (e === 1 ? ' extra' : ' extras') : '');
  return '<div class="dock solid u-dock ud-dock ud-dock2"><button class="u-dock-s" data-act="u_sum" aria-label="' + C('upg.dock.expand') + '"><span class="u-dock-l"><b>' + ttl + '</b>' + calc + '</span><span class="u-dock-t">' + money(t.sub, 14) + '<i class="u-up">' + lu('chevron-down', 18) + '</i></span></button>'
    + '<button class="btn cta u-co u-full' + (cta.label === 'Skip add-ons' ? ' skip' : '') + '" ' + cta.attr + ' ' + (rem > 0 ? 'disabled' : '') + '>' + cta.label + '</button></div>';
}
const artTile = k => '<span class="uc-art ' + k + '" aria-hidden="true">' + TUI[k].art + '</span>';
const dotLoc = txt => '<div class="uc-loc"><i></i>' + txt + '</div>';
function tierRow(f, to) {
  const lf = left(to), sold = lf <= 0, n = allocAt(f, to), p = diff(f, to), ui = TUI[to];
  const gained = TIERS[to].inc.filter(k => !TIERS[f].inc.includes(k));
  const cta = sold ? '<span class="tag l u-no">' + C('upg.tier.soldOut') + '</span>' : n ? '<span class="btn sm sec">' + tick(14) + C('upg.tier.added', { n }) + '</span>' : '<span class="btn sm">' + C('upg.tier.add') + '</span>';
  const price = p.disc ? '<s>' + money(p.full, 12) + '</s> <b>' + money(p.price, 12) + '</b> ' + pill(C('upg.review.discount.label', { pct: p.disc }), 'save') : '<b>' + money(p.price, 12) + '</b>';
  return '<div class="u-tr uc-tr ' + (sold ? 'sold' : '') + '" role="button" tabindex="0" data-act="u_tier" data-f="' + f + '" data-t="' + to + '" ' + (sold && !n ? 'aria-disabled="true"' : '') + '>'
    + artTile(to) + '<div class="uc-tb">' + (ui.note && !sold ? '<em class="uc-note">' + ui.note + '</em>' : '')
    + '<div class="uc-trh"><b class="u-tn ' + to + '">' + tname(to) + ' · ' + ui.area + '</b>' + cta + '</div>'
    + '<div class="u-lead">' + C('upg.tier.includes.lead', { tier: TIERS[f].name[0] }) + '</div><div class="u-chips">' + chips(gained, 4) + '</div>'
    + dotLoc(sold ? C('upg.tier.soldOut') : ui.loc + ' · ' + C('upg.tier.seatsLeft', { n: lf }))
    + '<div class="uc-pr">' + C('upg.tier.price', { amount: price }) + '</div></div></div>';
}
function upTab() {
  let h = '', any = false;
  RANK.forEach(f => {
    const c = cntSel(f); if (!c) return; any = true; const a = allocOf(f), lf = c - a, ui = TUI[f];
    const higher = RANK.filter(t => TIERS[t].rank > TIERS[f].rank), mine = selT().filter(t => t.tier === f);
    const perks = TIERS[f].inc.filter(k => k !== 'entry').map(pname), open = !!(U.cm && U.cm[f]);
    const seats = mine.map(t => t.seat.seat).join(' &amp; ');
    h += '<section class="u-sec"><div class="uc-ch"><b>' + C('upg.section.title', { tier: TIERS[f].name[0], n: c }) + '</b></div>'
      + '<div class="uc-cur">' + artTile(f) + '<div class="uc-ct"><small>' + tixW(c) + ' · ' + money(TP(f), 12) + ' paid each</small><b>' + tname(f) + ' · ' + ui.area + '</b>'
      + '<div class="uc-pk">' + (open ? perks : perks.slice(0, 1)).map(p => '<span class="tag l u-chip">' + p + '</span>').join('') + (perks.length > 1 ? '<button class="uc-more" data-act="u_cmore" data-f="' + f + '" aria-expanded="' + open + '">' + (open ? 'See less' : C('upg.tier.seeMore')) + ' ' + lu('chevron-down', 12) + '</button>' : '') + '</div>'
      + dotLoc(ui.loc + ' · Seats ' + '<bdi dir="ltr">' + seats + '</bdi>') + '</div></div>'
      + '<div class="u-sub">' + C('upg.section.sub', { n: c }) + (lf === 0 ? ' · ' + C('upg.section.progress.done').toLowerCase() : lf < c ? ' · ' + C('upg.section.progress.left', { n: lf }) : '') + '</div>' + higher.map(to => tierRow(f, to)).join('') + '</section>';
  });
  return any ? h : '<div class="u-empty"><b>No tickets selected</b></div>';
}
const XCOL = ['var(--bg-accent)', 'var(--bg-info-strong)', 'var(--tier-prem-ink)', 'color-mix(in srgb, var(--content-positive) 52%, var(--surface-base))', 'color-mix(in srgb, var(--bg-brand-6) 78%, var(--surface-base))', 'color-mix(in srgb, var(--content-negative) 70%, var(--surface-base))'];   // rich, dark tiles so the white icon always reads
const xcol = id => 'style="--tb:' + XCOL[[...String(id)].reduce((n, ch) => n * 31 + ch.charCodeAt(0), 7) % XCOL.length] + ';--tbf:var(--bg-inverse)"';   // stable colour per add-on
// offer on the Counter-Strike purchase confirmation: upgrade the tickets just bought
window.csUpOffer = () => withBook(csLast(), () => showBanner() && eligNow().length   // the order just paid for
  ? '<button class="bc-upg cs-upo" data-book="' + csLast() + '" data-act="u_start"><span class="bc-spark" aria-hidden="true"><i></i><i></i><i></i></span><span class="bc-upg-ic" aria-hidden="true"><img src="assets/ticket-upgrade-gold-sharp.png" alt="" width="52" height="52"></span><span class="cs-upo-tx"><span class="bc-upg-t">Ticket upgrades available for you</span><small>Pay only the price difference</small></span>' + lu('chevron-right', 18) + '</button>'
  : '');
window.uTierTile = to => tierTile(to);   // used by the event buy flow so its order lines match the upgrade confirmation
// small tier tile: the ticket badge on its tier's tint; a ticket with its own category name (Gold Circle) gets a plain ticket
const tierTile = (to, own) => (!own && U3_CODE[to] ? '<span class="sm-tile u3-minit" data-tier="' + to + '" aria-hidden="true">' + u3Badge(to) + '</span>' : '<span class="sm-tile u3-minit" data-tier="' + to + '" aria-hidden="true">' + lu('ticket', 20) + '</span>');
const addTile = x => xThumb(x, 'sm-tile');
function xRow(x, pl, state) {
  // add-on = the same row component as the tier list (.tix): icon tile, title + info, meta, stepper, price
  const sel = selT(), lk = sel.filter(t => lacks(t, x.id, pl)), lim = x.limit ? x.limit - (U.owned[x.id] || 0) : 0;
  const nm = pname(x.id);
  const row = (meta, qp, sold) => '<div class="tix' + (sold ? ' sold' : '') + '"><div class="th">' + xThumb(x, 'u-xth--l') + '</div>'
    + '<div class="ct"><div class="sub"><button class="fx" data-act="u_xdet" data-id="' + x.id + '" aria-label="' + nm + ' details">' + nm + ic('info', 20) + '</button>' + (x.s ? '<div class="vd xdesc">' + x.s + '</div>' : '') + (meta ? '<div class="vd">' + meta + '</div>' : '') + '</div>' + qp + '</div></div>';
  const stp = (q, dec, inc, decOff, incOff) => '<div class="step" role="group" aria-label="Quantity of ' + nm + '"><button class="bi s" ' + dec + ' ' + (decOff ? 'disabled' : '') + ' aria-label="Decrease">' + ic('minus', 20) + '</button><span aria-live="polite">' + N(q) + '</span><button class="bi s" ' + inc + ' ' + (incOff ? 'disabled' : '') + ' aria-label="Increase">' + ic('plus', 20) + '</button></div>';
  const price = (per, amt) => '<div class="price"><div class="n">' + ic('sar', 16) + NF(amt === undefined ? x.price : amt) + '</div><div class="d"><span>' + per + '</span></div></div>';
  if (state === 'inc') return row(C('upg.extras.onTicket'), '<div class="qp"><span class="tag l">' + C('upg.extras.group.included') + '</span></div>');
  if (x.sold) return row('', '<div class="qp"><span class="tag l u-no">' + C('upg.tier.soldOut') + '</span></div>', true);
  if (x.scope === 'pt') {
    const q = xsN(x, lk.length);
    return row(q ? q + (q === 1 ? ' ticket' : ' tickets') + ' · ' + money(q * x.price, 12) : 'Up to ' + lk.length + (lk.length === 1 ? ' ticket' : ' tickets'), '<div class="qp">' + stp(q, 'data-act="u_xpt" data-id="' + x.id + '" data-d="-1"', 'data-act="u_xpt" data-id="' + x.id + '" data-d="1"', !q, q >= lk.length) + price('per ticket') + '</div>');
  }
  const q = U.xo[x.id] || 0, mx = Math.max(0, lim);
  return row((x.cat === 'parking' ? 'Per car' : 'Per item') + ' · max ' + x.limit + (q && q >= mx ? ' · maximum reached' : ''), '<div class="qp">' + stp(q, 'data-act="u_xdec" data-id="' + x.id + '"', 'data-act="u_xinc" data-id="' + x.id + '"', !q, q >= mx) + price(x.cat === 'parking' ? 'per car' : 'per item') + '</div>');
}
function exTab() {
  const pl = plan(), sel = selT(), cats = XCATS.filter(c => c[0] === 'all' || (!ciOn() || EXTRAS.some(x => x.cat === c[0] && x.live)));
  const list = EXTRAS.filter(x => xAllowed(x) && (U.cat === 'all' || x.cat === U.cat));
  const avail = [], inc = [];
  list.forEach(x => { (x.scope === 'pt' && !sel.some(t => lacks(t, x.id, pl)) ? inc : avail).push(x); });
  return (ciOn() ? '<div class="msg u-msg u-ci-note">' + T('Showing extras you can use inside the venue.', 'إضافات داخل الموقع فقط. المواقف غير متاحة بعد الوصول.') + '</div>' : '')
    + '<div class="u-fchips" role="tablist">' + cats.map(c => '<button class="pill ' + (U.cat === c[0] ? 'on' : '') + '" data-act="u_cat" data-k="' + c[0] + '">' + c[AR() ? 2 : 1] + '</button>').join('') + '</div>'
    + '<div class="u-xlist vlist ud-vlist">' + avail.map(x => xRow(x, pl)).join('') + '</div>'
    + (inc.length ? '<div class="u-sub" style="margin-top:20px">' + C('upg.extras.group.included') + '</div><div class="u-xlist vlist ud-vlist">' + inc.map(x => xRow(x, pl, 'inc')).join('') + '</div>' : '');
}
const holdShort = () => { const l = holdLeft(); return l ? String(Math.floor(l / 60)).padStart(2, '0') + ':' + String(l % 60).padStart(2, '0') : 'Expired'; };
const timerHtml = () => lu('timer', 16) + '<span>' + holdShort() + '</span>';
const flowHdr = (sub, timer, help) => hdr({ two: true, title: '' + EV().title + '', sub: sub,
    trailHtml: '<div class="uf-act">' + (help ? '<button class="bi" data-act="u_intro_open" aria-label="How upgrades work">' + luP('help', 20) + '</button>' : '') + (timer
      ? '<span class="uf-timer" id="urTimer" role="timer" aria-label="Time left to book">' + timerHtml() + '</span>'
      : '<button class="bi" data-act="u_cur" aria-label="Change currency, now ' + (U.cur || 'SAR') + '">' + ((U.cur || 'SAR') === 'SAR' ? ic('sar', 20) : '<span class="uf-cur">' + U.cur + '</span>') + '</button>')
      + bi('close', 'u_exit') + '</div>' }).replace('<div class="hdr">', '<div class="hdr u-flowhdr">');
const targets = () => RANK.filter(to => U.tickets.some(t => upgradable(t) && U.sel.includes(t.id) && TIERS[t.tier].rank < TIERS[to].rank));
const eligFor = to => U.tickets.filter(t => upgradable(t) && U.sel.includes(t.id) && TIERS[t.tier].rank < TIERS[to].rank);
function tierCard(to) {
  // same component as the Tap & Play "Add Play Pass" list (.tix: image, title + info, perk chip, stepper, price + worth)
  const el = eligFor(to), lf = left(to), sold = lf <= 0, ui = TUI[to], n = cntTo(to);
  const low = el.reduce((m, t) => (TIERS[t.tier].rank < TIERS[m].rank ? t.tier : m), el[0].tier);
  const dfs = el.map(t => diff(t.tier, to)), min = dfs.reduce((m, d) => (d.price < m.price ? d : m), dfs[0]);
  const gained = TIERS[to].inc.filter(k => !TIERS[low].inc.includes(k));
  const free = el.filter(t => !asgOf()[t.id]).length;   // selected tickets not placed in any tier yet
  const mx = Math.min(lf, n + free);
  const perks = gained.slice(0, 2).map(pname).join(' · ') + (gained.length > 2 ? ' +' + (gained.length - 2) : '');
  const sub = ui.loc + (!sold && lf <= 5 ? ' · ' + lf + ' left' : '');
  const icon = { vip: 'gem', prem: 'crown', ga1: 'users' }[to];
  if (NEWF()) return u3TierCard(to);   // DS3 rebuild
  if (NEWF()) {
    // redesign: the extra price per ticket, and one button that upgrades every eligible ticket at once
    const order = el.slice().sort((x, y) => TIERS[x.tier].rank - TIERS[y.tier].rank), k = Math.min(el.length, lf);
    const tot = order.slice(0, k).reduce((s, t) => s + diff(t.tier, to).price, 0);
    const vary = dfs.some(d => d.price !== min.price), oneTier = el.every(t => t.tier === low);
    const label = k < el.length ? 'Upgrade ' + k + ' of ' + el.length : el.length === selT().length ? (k === 1 ? 'Upgrade this ticket' : 'Upgrade all ' + k) : 'Upgrade ' + (oneTier ? 'your ' + k + ' ' + tname(low) : k + ' tickets');
    const pb = '<div class="price"><div class="n">+' + ic('sar', 16) + NF(min.price) + '</div><div class="d"><span>' + (vary ? 'From, extra' : 'Extra') + ' per ticket</span></div></div>';
    const stp = '<div class="step" role="group" aria-label="' + tname(to) + ' tickets"><button class="bi s" data-act="u_tdn" data-t="' + to + '" aria-label="Upgrade one fewer ticket to ' + tname(to) + '">' + ic('minus', 20) + '</button><span aria-live="polite">' + N(n) + '</span><button class="bi s" data-act="u_tup" data-t="' + to + '" ' + (n >= mx ? 'disabled' : '') + ' aria-label="Upgrade one more ticket to ' + tname(to) + '">' + ic('plus', 20) + '</button></div>';
    const mine = lines().up.filter(l => l.to === to).reduce((s, l) => s + l.price, 0);
    const body = sold ? '<div class="qp"><span class="tag l u-no">' + C('upg.tier.soldOut') + '</span>' + pb + '</div>'
      : n ? '<div class="qp">' + stp + pb + '</div><div class="lim2">' + ic('check', 14) + n + (n === 1 ? ' ticket' : ' tickets') + ' to ' + tname(to) + ' · +' + money(mine, 12) + '</div>'
      : '<div class="qp">' + pb + '</div>' + (k < el.length ? '<div class="lim2 warn">' + ic('info', 14) + 'Only ' + lf + ' ' + tname(to) + (lf === 1 ? ' seat' : ' seats') + ' left for your ' + el.length + ' tickets</div>' : '')
        + '<button class="btn cta u-tall" data-act="u_tall" data-t="' + to + '">' + label + ' · ' + money(tot, 14) + '</button>';
    return '<div class="tix' + (sold ? ' sold' : '') + (n ? ' on' : '') + '"><div class="th"><span class="uc-art ' + to + ' ud-ic" aria-hidden="true">' + fIcon(icon, 40) + '</span></div>'
      + '<div class="ct"><div class="sub"><button class="fx" data-act="u_tdet" data-f="' + low + '" data-t="' + to + '" aria-label="' + tname(to) + ' details">' + tname(to) + ' · ' + ui.area + ic('info', 20) + '</button>'
      + '<div class="vd">' + ui.loc + (perks ? ' · ' + perks : '') + '</div>' + (!sold && lf <= LOW_SEATS && k >= el.length ? '<span class="tag l u-pill u-low">' + ic('info', 12) + 'Only ' + lf + (lf === 1 ? ' seat' : ' seats') + ' left</span>' : '')
      + (min.disc && !sold ? '<span class="tag l u-pill save">' + ic('percent', 12) + 'Save ' + min.disc + '%</span>' : '') + '</div>' + body + '</div></div>';
  }
  const qp = sold ? '<div class="qp"><span class="tag l u-no">' + C('upg.tier.soldOut') + '</span></div>'
    : '<div class="qp"><div class="step ' + (n ? '' : 'z') + '" role="group" aria-label="' + tname(to) + ' tickets"><button class="bi s" data-act="u_tdn" data-t="' + to + '" ' + (n ? '' : 'disabled') + ' aria-label="Remove one ' + tname(to) + ' ticket">' + ic('minus', 20) + '</button><span aria-live="polite">' + N(n) + '</span><button class="bi s" data-act="u_tup" data-t="' + to + '" ' + (n >= mx ? 'disabled' : '') + ' aria-label="Add one ' + tname(to) + ' ticket">' + ic('plus', 20) + '</button></div>'
    + '<div class="price"><div class="n">' + ic('sar', 16) + NF(TP(to)) + '</div><div class="d"><span>per ticket</span></div></div></div>';
  return '<div class="tix' + (sold ? ' sold' : '') + '"><div class="th"><span class="uc-art ' + to + ' ud-ic" aria-hidden="true">' + fIcon(icon, 40) + '</span></div>'
    + '<div class="ct"><div class="sub"><button class="fx" data-act="u_tdet" data-f="' + low + '" data-t="' + to + '" aria-label="' + tname(to) + ' details">' + tname(to) + ' · ' + ui.area + ic('info', 20) + '</button>'
    + '<div class="vd">' + sub + '</div>' + ''
    + (min.disc && !sold ? '<span class="tag l u-pill save">' + ic('percent', 12) + 'Save ' + min.disc + '%</span>' : '') + '</div>'
    + qp + (!sold && n > 0 && n >= mx ? '<div class="lim2' + (lf < n + free ? ' warn' : '') + '">' + ic(lf < n + free ? 'info' : 'check', 14) + (lf < n + free ? 'Only ' + lf + ' ' + tname(to) + (lf === 1 ? ' seat' : ' seats') + ' left' : free === 0 && el.length > n ? 'All your selected tickets are placed' : 'All eligible tickets added') + '</div>' : '') + '</div></div>';
}
SCREENS.ucfg = function () {
  const t = totals(), tg = targets(), sel = selT();
  const openId = U.open === undefined ? null : U.open;
  const held = RANK.map(f => [f, sel.filter(x => x.tier === f).length]).filter(x => x[1]).map(x => x[1] + ' \u00d7 ' + tname(x[0])).join(', ');
  const xn = t.nEx, addTab = U.cTab === 'add';
  if (addOnly()) return flowHdr('Add extras')
    + '<div class="body u-body" id="ubody" style="padding-bottom:' + (xn ? 176 : 132) + 'px">' + stepsBar(2)
    + '<div class="ud-hdr ud-hdr-x"><h2>Add extras</h2></div><p class="ud-lede">Parking, food, lounge and merch for your event day. Your tickets stay exactly as they are.</p><div class="ud-sec" id="uxsec">' + exTab() + '</div></div>' + dock(t);
  const nf = NEWF();
  if (nf) return u3FlowTop(true, EV().short, EV().dm + ' · ' + EV().time)   // DS3 rebuild: Navigation bar, Page title, Info row, Segmented control, tier cards, Summary dock
    + '<div class="body u-body" id="ubody" style="padding-bottom:180px">'
    + u3InfoRow(sel)
    + (!sel.length ? '<div class="u3 u3-empty"><p class="u3-t-title-section u3-c1">Choose at least 1 ticket</p><p class="u3-t-body u3-c2">Pick the tickets you want to upgrade.</p><button class="u3-btn u3-btn--primary u3-btn--m" data-act="u_editsel">Choose tickets</button></div>'
      : tg.length ? '<div class="u3 u3-pagetitle u3-pagetitle--sec"><h1 class="u3-t-title-screen u3-c1">Choose your upgrade</h1></div><div class="u3 uz-map">' + uzMap(sel[0].tier, uzTo(tg), 'u_v2pick', tg) + '</div><div class="u3 u3-tiers">' + tg.slice().reverse().map(u3TierCard).join('') + '</div>'
        + u3CmpFoot(tg.length)
      : '<div class="u3 u3-empty"><p class="u3-t-title-section u3-c1">Your tickets are upgraded</p><p class="u3-t-body u3-c2">They are already in the top tier.</p></div>')
    + '</div>' + dock(t);
  return flowHdr('Choose your upgrade', false, nf)
    + '<div class="body u-body" id="ubody" style="padding-bottom:' + (totals().nUp + totals().nEx > 0 ? 176 : 160) + 'px">' + stepsBar(2)
    + '<div class="ud-held"><div class="ud-h1"><b>Upgrading ' + sel.length + (sel.length === 1 ? ' ticket' : ' tickets') + '</b><button class="ud-link" data-act="u_editsel"' + (nf ? ' aria-label="Change which tickets to upgrade"' : '') + '>' + (nf ? 'Change' : 'Edit tickets') + '</button></div>'
    + '<div class="ud-chips">' + RANK.map(f => [f, sel.filter(x => x.tier === f).length]).filter(x => x[1]).map(x => '<span class="ts-tier" data-tier="' + x[0] + '"><i></i>' + x[1] + ' × ' + tname(x[0]) + '</span>').join('') + '</div>'
    + (nf ? '' : '<div class="ud-h2"><span>Tickets total</span><b>' + money(sel.reduce((n, x) => n + (x.paid || 0), 0), 16) + '</b></div>') + '</div>'
    + '<div class="ud-sw"><div class="seg" role="tablist"><button class="' + (addTab ? '' : 'on') + '" role="tab" aria-selected="' + !addTab + '" data-act="u_ctab" data-k="tix">Tickets</button><button class="' + (addTab ? 'on' : '') + '" role="tab" aria-selected="' + addTab + '" data-act="u_ctab" data-k="add">Add-ons' + (xn ? ' (' + xn + ')' : '') + '</button></div></div>'
    + (addTab ? '<div class="ud-sec" id="uxsec">' + exTab() + '</div>'
      : tg.length ? '<div class="ud-hdr"><h2>Choose a tier</h2><button class="ud-link" data-act="u_cmpall">Compare tiers ' + lu('chevron-right', 14) + '</button></div><div class="vlist ud-vlist">' + tg.slice().reverse().map(x => tierCard(x)).join('') + '</div>' : '<div class="u-empty"><b>Your tickets are already in the top tier</b></div>')
    + '</div>' + dock(t);
};
// after the tiers: add-ons are offered on their own page, optional, before Review and pay
const u3HasExtras = () => EXTRAS.some(x => xAllowed(x));
const u3AddStep = () => NEWF() && !addOnly() && adnOn() && u3HasExtras();   // no add-ons for this event (sidebar "Add-ons"): straight to Review and pay
// the sidebar switched add-ons off: nothing half-picked stays in the total, and an add-ons page has nothing to show any more
function adnOff() {
  const only = addOnly(); U.xs = {}; U.xo = {}; if (U.rev) U.rev = { total: totals().total };
  if (['usum', 'u3sum', 'uxs', 'uxdet', 'u3exit', 'uleave'].includes(S.sheet)) S.sheet = null;
  if (only && ['ucfg', 'urev', 'ufail'].includes(S.screen)) { S.screen = 'umt'; U.mtTab = 'addons'; U.mode = ''; }
  else if (S.screen === 'uadd') S.screen = 'ucfg';
}
const u3Next = () => (S.screen === 'uadd' ? (totals().nEx ? 'Review and pay' : 'Skip add-ons') : 'Continue');
SCREENS.uadd = function () {
  return u3FlowTop(false, EV().short, EV().dm + ' · ' + EV().time, true) + '<div class="body u-body" id="ubody" style="padding-bottom:180px">' + u3PageTitle('Want any add-ons?', 'Optional')
    + '<div class="ud-sec" id="uxsec">' + exTab() + '</div></div>' + dock(totals());
};
SHEETS.uxs = function () {
  const t = totals(), xn = t.nEx;
  return '<div class="drawer u-sheet u-fs us-sheet"><div class="dh"><div><div class="h22">Add extras</div><small>Optional</small></div>' + bi('close', 'sheetx') + '</div><div class="db u-sdb us-body ux-body">' + exTab() + '</div>'
    + '<div class="u-foot"><div class="u-foot-t">' + (xn ? xn + (xn === 1 ? ' extra added' : ' extras added') : 'Nothing added yet') + '</div><button class="btn cta u-co" data-act="sheetx">Done</button></div></div>';
};

// ----- step 3: review -----
function payLogo(k) { return k === 'apple' ? APPLE + ' Pay' : k === 'mada' ? 'mada' : 'Tabby'; }
// checked-in upgrade note (copy-checked-in-note.md): names the tier(s); tiers = tier keys, n = ticket count
function ciMsg(tiers, n) {
  const nm = [...new Set(tiers)].map(tname), mix = nm.length > 1;
  const z = mix ? nm[0] + ' and ' + nm[1] + ' zone entry gates' : nm[0] + ' zone entry gate';
  const zA = mix ? 'بوابتي دخول منطقتي ' + nm[0] + ' و' + nm[1] : 'بوابة دخول منطقة ' + nm[0];
  return T('Your new QR will be scanned at the ' + z + ' only.', 'سيتم مسح رمز QR الجديد عند ' + zA + ' فقط.');
}
const holdLeft = () => Math.max(0, Math.round(((U.holdEnd || 0) - Date.now()) / 1000));
const holdTxt = () => { const l = holdLeft(); return l ? String(Math.floor(l / 60)).padStart(2, '0') + ':' + String(l % 60).padStart(2, '0') + ' to book' : 'Hold expired'; };
SCREENS.urev = function () {
  if (NEWF() && !addOnly()) { const t0 = totals(), none = !t0.nUp && !t0.nEx;   // DS3 rebuild: no hold countdown, extras only, one Pay action
    if (!U.rev) U.rev = { total: t0.total };
    return u3FlowTop(false, EV().short, EV().dm + ' · ' + EV().time, true) + '<div class="body u-body" id="ubody" style="padding-bottom:' + (none ? 40 : 120) + 'px">' + u3PageTitle('Review and pay') + u3Review() + '</div>' + (none ? '' : u3PayDock()); }
  const t = totals(), L = t.L, ci = ciOn();
  if (!U.holdEnd || holdLeft() === 0 && !U.holdSeen) U.holdEnd = Date.now() + 599000;
  const line = (ico, name, sub, price) => '<div class="ur-ln"><span class="ur-ic">' + ico + '</span><div class="ur-nm"><b>' + name + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div><span class="ur-pr">' + price + '</span></div>';
  const nf = NEWF();
  const upRows = L.up.map(l => nf
    ? line(tierTile(l.to), tname(l.t.tier) + ' to ' + tname(l.to), ltr(seatTxt0(l.seat)), '<span class="ur-pp">+' + money(l.price, 14) + '</span>' + (l.disc ? pill(C('upg.review.discount.label', { pct: l.disc }), 'save') : ''))
    : line(tierTile(l.to), tname(l.to), ltr(seatTxt0(l.seat)) + '<br>From ' + tname(l.t.tier) + ' · ' + money(TP(l.t.tier), 12) + ' paid', '<span class="ur-pp">' + money(TP(l.to), 14) + '</span>' + (l.disc ? pill(C('upg.review.discount.label', { pct: l.disc }), 'save') : ''))).join('');
  const EDIT = '<button class="ud-link ur-edit" data-act="back">' + (addOnly() ? 'Edit extras' : 'Edit upgrade') + '</button>';
  const exRows = L.ex.map(l => line(addTile(l.x), (l.n > 1 ? l.n + ' × ' : '') + pname(l.x.id), l.x.scope === 'pt' ? 'Per ticket' : 'Per order', money(l.price, 14))).join('');
  const row = (k, v, cls) => '<div class="u-tot ' + (cls || '') + '"><span>' + k + '</span><b>' + v + '</b></div>';
  const vpmRow = (k, icon, label) => '<button class="vpm-b ' + (U.pm === k ? 'on' : '') + '" role="radio" aria-checked="' + (U.pm === k) + '" data-act="u_pm" data-k="' + k + '"><span class="vpm-ic' + (k === 'apple' ? ' ap' : '') + '">' + icon + '</span><span class="vpm-l">' + label + '</span><span class="vpm-r">' + (U.pm === k ? ic('check', 14) : '') + '</span></button>';
  const pm = (k, sub) => '<button class="cf-row" role="radio" aria-checked="' + (U.pm === k) + '" data-act="u_pm" data-k="' + k + '"><span class="tx"><b>' + payLogo(k) + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span><span class="rad ' + (U.pm === k ? 'on' : '') + '">' + (U.pm === k ? tick(14) : '') + '</span></button>';
  const empty = !t.nUp && !t.nEx;
  const ciNote = '<div class="msg warn u-msg ur-cin">' + lu('info', 18) + '<p>' + ciMsg(L.up.map(l => l.to), t.nUp) + '</p></div>';
  // "What you get": same list component as the Tap & Play checkout (.vget / .vchecks / .vinfo2)
  const wyg = (() => {
    const mv = alList().map(a => a.n + ' × ' + tname(a.from) + ' → ' + tname(a.to)).join(', ');
    const gain = [...new Set(alList().flatMap(a => TIERS[a.to].inc.filter(k => !TIERS[a.from].inc.includes(k))))].map(pname);
    const li = (b, sm) => '<li><span class="ck">' + ic('check', 12) + '</span><span><b>' + b + '</b>' + (sm ? '<small>' + sm + '</small>' : '') + '</span></li>';
    return '<div class="vget vget-pay"><div class="h22">What you get</div><ul class="vchecks">'
      + (t.nUp ? li(t.nUp + (t.nUp === 1 ? ' ticket upgraded' : ' tickets upgraded'), mv) + li('A new QR code for each ticket', 'Assigned for you right after payment. Your old QR stops working.') + (gain.length ? li(gain.slice(0, 3).join(', ') + (gain.length > 3 ? ' and more' : ''), 'Included with your new tier.') : '') : '')
      + (t.nEx ? li(t.nEx + (t.nEx === 1 ? ' extra' : ' extras'), 'Added to your tickets, or as a QR pass in Add-ons.') : '')
      + (addOnly() ? li('Your tickets stay the same', 'Same seats and QR codes. Nothing to re-scan.') : '')
      + '</ul></div>';
  })();
  return flowHdr('Review and pay', true)
    + '<div class="body u-body" id="ubody" style="padding-bottom:170px">'
    + stepsBar(3)
    + (empty ? '<div class="u-empty"><b>Nothing to pay yet</b><button class="btn cta" data-act="back">' + (addOnly() ? 'Back to extras' : 'Back to upgrades') + '</button></div>' : '')
    + (!empty ? '<div class="ur-card"><div class="ur-ev"><img class="ub-art sm" src="assets/' + EV().img + '" alt="" width="56" height="56"><div><b>' + EVT() + '</b><small>' + EV().city + '</small></div></div>'
      + '<div class="ur-k">Date and time</div><div class="ur-v">' + EV().dm + ' \u00b7 ' + EV().time + ' to ' + EV().end + '</div>'
      + (L.up.length ? '<div class="ur-k ur-kh"><span>Ticket upgrades</span>' + EDIT + '</div>' + (ci ? ciNote : '') + upRows : '') + (L.ex.length ? '<div class="ur-k' + (L.up.length ? '' : ' ur-kh') + '"><span>' + C('upg.tabs.extras') + '</span>' + (L.up.length ? '' : EDIT) + '</div>' + exRows : '')
      + '<div class="ur-tot"><span>Total <small>VAT included</small></span><b>' + (L.up.length && !nf ? '<s class="ur-was">' + money(L.up.reduce((a, l) => a + TP(l.to), 0) + L.ex.reduce((a, l) => a + l.price, 0), 14) + '</s> ' : '') + money(t.total, 18) + '</b></div>'
      + (U.rdet ? '<div class="ur-det">' + (() => {
        const real = RANK.slice().reverse().map(r => { const c = L.up.filter(l => l.to === r); return c.length ? (nf ? row(c.length + (c.length === 1 ? ' upgrade' : ' upgrades') + ' to ' + tname(r), money(c.reduce((a, l) => a + l.full, 0), 14)) : row(c.length + ' × ' + tname(r), money(c.length * TP(r), 14))) : ''; }).join('');
        const exr = L.ex.map(l => row((l.n > 1 ? l.n + ' × ' : '1 × ') + pname(l.x.id), money(l.price, 14))).join('');
        const paid = L.up.reduce((a, l) => a + TP(l.t.tier), 0), disc = L.up.reduce((a, l) => a + (l.full - l.price), 0);
        return real + exr + (L.up.length && !nf ? '<div class="hr" style="margin:8px 0"></div>' + row('Already paid for these tickets', '− ' + money(paid, 14)) : '') + (disc > 0 ? row('Discount', '− ' + money(disc, 14)) : '')
          + '<div class="hr" style="margin:8px 0"></div>' + row(C('upg.review.subtotal'), money(t.sub, 14)) + row(C('upg.review.service'), money(t.sf, 14)) + row(C('upg.review.vat'), money(t.vat, 14), 'mute');
      })() + '</div>' : '')
      + '<button class="ur-more" data-act="u_det" aria-expanded="' + !!U.rdet + '">Show price details ' + lu('chevron-down', 14) + '</button></div>'
      + (t.nUp || addOnly() ? wyg : '') + zig() + '<div class="vpm-wrap"><div class="h22">Payment method</div><p class="vpm-pay">You will pay ' + money(t.total, 12) + '</p><div class="vpm" role="radiogroup" aria-label="Payment method">'
      + vpmRow('apple', APPLE_PAY_MARK(), 'Apple Pay') + vpmRow('card', ic('card24', 24), 'Debit or credit card') + '</div>'
      + '<div class="vpm-sec">' + ic('check', 14) + 'Safe 100% secured payment</div><div class="paylogos">' + PAYLOGOS.map(x => '<span class="pl">' + x + '</span>').join('') + '</div></div>' + zig()
      + '<div class="h22" style="padding:12px 24px 0">Important to know</div>'
      + '<button class="u-agree" style="display:flex;gap:12px;padding:16px 24px;width:100%" data-act="u_agree" role="checkbox" aria-checked="' + U.agree + '"><span class="chk" style="' + (U.agree ? '' : 'background:var(--bg-transparent-5);border:1px solid var(--border-secondary)') + '">' + (U.agree ? ic('check', 16) : '') + '</span><span><span style="display:block;font-size:17px;line-height:24px">Terms and Conditions</span><span class="t13 sec" style="display:block;margin-top:2px">By checking this box, I confirm that I agree to the terms and conditions, including that ' + (addOnly() ? 'your tickets and QR codes stay the same.' : 'upgraded tickets get a new QR code and the old one stops working once you pay.') + '</span></span></button>'
      : '')
    + '</div><div class="dock solid u-dock ud-dock ud-pay"><button class="btn cta u-full apbtn" data-act="u_pay" ' + (empty || !U.agree ? 'disabled' : '') + '>' + (U.pm === 'apple' ? '<span class="apin"><span class="apw">Pay with</span><img class="apimg" src="assets/apple-pay-black.png" alt="Apple Pay" width="55" height="22" draggable="false"></span>' : C('upg.review.pay.cta', { amount: money(t.total, 16) })) + '</button></div>';
};
setInterval(() => { const e = document.getElementById('urTimer'); if (e) e.innerHTML = timerHtml(); }, 1000);
// one result template (success, declined, processing): 64px status circle, 30px title, body, details in a standard card
const u3Result = (kind, icon, title, body) => '<div class="u3 u-reshd"><span class="u-resic is-' + kind + '" aria-hidden="true">' + icon + '</span><h1 class="u3-t-title-screen u3-c1">' + title + '</h1><p class="u3-t-body u3-c2">' + body + '</p></div>';
const u3ResNote = (icon, title, text) => '<div class="u3 u-resnote" role="alert"><div class="u3-banner"><div class="u3-banner__head"><span class="u3-banner__icon" aria-hidden="true">' + icon + '</span><div class="u3-banner__titles">' + (title ? '<p class="u3-t-body-bold u3-c1">' + title + '</p><p class="u3-t-body-s u3-c2">' + text + '</p>' : '<p class="u3-t-body-s u3-c1">' + text + '</p>') + '</div></div></div></div>';
SCREENS.uproc = function () {
  return hdr({}) + '<div class="body u-res">' + u3Result('wait', '<span class="spin"><svg viewBox="0 0 64 64" fill="none" stroke-width="5.33"><circle cx="32" cy="32" r="24" style="stroke:var(--bg-inverse)" stroke-opacity=".3"/><path d="M32 8a24 24 0 0 1 24 24" style="stroke:var(--bg-inverse)" stroke-linecap="round"/></svg></span>', C('upg.pay.processing.title'), T('Your tickets stay as they are until payment is confirmed. Please don\u2019t close the app.', 'تبقى تذاكرك كما هي حتى يتم التأكيد.')) + '</div>';
};
SCREENS.ufail = function () {
  const why3 = U.failWhy === '3ds';
  return hdr({ lead: 'close' }) + '<div class="body u-res" style="padding-bottom:140px">' + u3Result('fail', lu('triangle-alert', 32), C('upg.pay.declined.title'),
    (why3 ? 'Card verification failed. ' : '') + 'Your tickets haven\u2019t changed. ' + C('upg.pay.declined.notCharged') + (why3 ? ' Try again.' : ' Try again or use another method.'))
    + u3ResNote(wi('credit-card-1', 24), why3 ? T('Card verification failed', 'فشل التحقق عبر 3-D Secure') : T('Your bank declined the card', 'رفض البنك البطاقة'), T('Your original tickets are still valid.', 'حالة الطلب: معلّق. لم يتم إصدار أي شيء.')) + '</div>'
    + '<div class="dock solid u-dock"><div class="u-2b"><button class="btn cta" data-act="u_retry">' + C('upg.pay.retry') + '</button><button class="btn sec" data-act="u_pm_change">' + T('Change method', 'تغيير الوسيلة') + '</button></div></div>';
};
// original booking confirmation (mock data: the four tickets booked before any upgrade)
const ORIG = [
  { tier: 'ga1', ns: { gate: 'B' }, seat: { blk: 'GA1', row: 12, seat: 14 }, paid: 500 }, { tier: 'ga1', ns: { gate: 'B' }, seat: { blk: 'GA1', row: 12, seat: 15 }, paid: 500 },
  { tier: 'prem', seat: { blk: 'P', row: 4, seat: 8 }, paid: 950 }, { tier: 'vip', seat: { blk: 'V', row: 1, seat: 3 }, paid: 1650 }
];
SCREENS.uorig = function () {
  const ev = U.ordEv != null ? OEV[U.ordEv] : null, SRC = ev ? ev.tickets : bookId() === 'cs' ? ORIG : BOOK_TICKETS[bookId()](), oid = ev ? ev.order : EV().order;
  const tot = SRC.reduce((a, l) => a + l.paid, 0), row = (k, v) => '<div class="rrow"><span>' + k + '</span>' + v + '</div>';
  const lines = RANK.slice().reverse().flatMap(r => SRC.filter(l => l.tier === r));
  return (S.sumView ? hdr({ lead: 'close', two: true, center: true, title: 'Order summary', sub: 'Order <bdi dir="ltr">' + oid + '</bdi>' }) : hdr({ lead: 'close' })) + '<div class="body' + (S.sumView ? '' : ' u-res') + '" style="padding-bottom:170px">' + (S.sumView ? '' : u3Result('ok', wi('checkmark-1', 32), 'Booking confirmed', N(SRC.length) + ' tickets · Order <bdi dir="ltr">' + oid + '</bdi>'))
    + (S.sumView || ev || NEWF() ? '' : confOffer())
    + '<div class="h22" style="padding:12px ' + (S.sumView ? '24px 16px' : '20px 12px') + '">Your order</div>' + (S.sumView ? '' : '<div class="u-rescard">')
    + '<div class="order os-o"><div class="tile"><img src="assets/' + (ev ? ev.img : EV().img) + '" alt="" width="68" height="68" style="width:68px;height:68px;border-radius:var(--r-m);object-fit:cover"></div>'
    + '<div class="meta"><div class="t12 sec">Tickets</div><div class="h22">' + (ev ? ev.name : EVT()) + '</div><div class="t12 sec">' + (ev ? ev.date : '' + EV().dl + ' · ' + EV().time + '') + '</div><div class="t12 sec">' + (ev ? ev.venue : '' + EV().venue + '') + '</div></div></div>'
    + lines.map(l => '<div class="line os"><div class="ctn"><div>' + tierTile(l.tier, l.tn) + '</div><div class="tx"><div>' + (l.tn || tname(l.tier)) + '</div><div>' + (l.ns ? 'Entry gate ' + l.ns.gate + ' · Admits 1' : ltr(seatTxt0(l.seat))) + '</div></div><span class="pill os-pill">' + money0(l.paid, 12) + '</span></div></div>').join('') + (S.sumView ? '' : '</div>')
    + (S.sumView || ev || !NEWF() ? '' : u3ConfOffer())   // DS3 rebuild: the offer comes after the order, in its own section
    + '<div class="receipt" style="margin-top:' + (NEWF() && !S.sumView && !ev ? 24 : 12) + 'px"><div class="in"><div class="rsec"><div class="h22">Invoice Summary</div><div class="t15 sec" style="margin-top:4px">Order ' + oid + '</div>'
    + '<div style="margin-top:16px">' + RANK.slice().reverse().map(r => { const c = SRC.filter(l => l.tier === r); return c.length ? row(c.length + ' × ' + (c[0].tn || tname(r)), money0(c.reduce((a, l) => a + l.paid, 0), 12)) : ''; }).join('') + '</div>'
    + '<div class="hr"></div><div class="rrow u-paid"><span>Total paid</span>' + money0(tot, 18) + '</div></div>'
    + '<div class="rsec"><button class="dl" data-act="u_inv">' + ic('doc', 20) + 'Download Invoice</button></div>'
    + '<div class="rsec"><div class="t13 sec">Paid by: Card</div><div class="t13 sec" style="margin-top:4px">Your invoice was sent to your email.</div></div></div></div>'
    + '</div><div class="dock solid u-dock"><button class="btn cta u-full wh" data-act="' + (ev ? 'u_ev' : 'u_mytix') + '"' + (ev ? ' data-i="' + U.ordEv + '"' : '') + '>View my tickets</button></div>';
};
const inExisting = () => { try { return window.parent !== window && !!window.parent.EXISTING; } catch (e) { return false; } };   // these pages are open in the Existing design's frame
SCREENS.udone = function () {
  const o = U.last || { lines: [], extras: [], total: 0, id: '' }, ok = o.lines.filter(l => !l.failed), bad = o.lines.filter(l => l.failed);
  const svc = (o.total - (o.refunded || 0)) - ok.reduce((a, l) => a + l.price, 0) - o.extras.reduce((a, l) => a + l.price, 0);   // service fee, so the lines add up to the total
  const n = ok.length, lost = !n && bad.length > 0, many = bad.length > 1, ex = inExisting();   // lost: every upgrade failed. ex: the Existing design calls the page Bookings and has no Add-ons tab
  const title = n ? C('upg.done.title', { n }) : lost ? 'Your ' + (many ? 'upgrades' : 'upgrade') + ' didn’t go through' : C('upg.done.title.extrasOnly');
  const lead = n ? 'Your new tickets and QR codes are ready in ' + (ex ? 'Bookings' : 'My Tickets') + '.'
    : lost ? 'We couldn’t issue your new ' + (many ? 'tickets' : 'ticket') + '.' + (o.extras.length ? ' Your add-ons are booked.' : '')
    : ex ? 'Your add-ons are booked for this event. Your tickets haven’t changed.' : 'Your extras are ready in Add-ons. Your tickets haven’t changed.';
  return (S.sumView ? hdr({ lead: 'close', two: true, center: true, title: 'Order summary', sub: 'Order <bdi dir="ltr">' + (o.id || '') + '</bdi>' }) : hdr({ lead: 'close' })) + '<div class="body' + (S.sumView ? '' : ' u-res') + '" style="padding-bottom:170px">' + (S.sumView ? '' : (lost ? u3Result('fail', lu('triangle-alert', 32), title, lead) : u3Result('ok', wi('checkmark-1', 32), title, lead)))
    + (lost ? u3ResNote(wi('credit-card-1', 24), 'You’ve been refunded ' + money0(o.refunded, 13), 'Your original ' + (many ? 'tickets are' : 'ticket is') + ' still valid.') : bad.length ? u3ResNote(lu('triangle-alert', 24), '', C('upg.done.partial.line', { name: 'one of your upgrades' })) : '')
    + '<div class="h22" style="padding:12px ' + (S.sumView ? '24px 16px' : '20px 12px') + '">Your order</div>' + (S.sumView ? '' : '<div class="u-rescard">')
    + '<div class="order os-o"><div class="tile"><img src="assets/' + EV().img + '" alt="" width="68" height="68" style="width:68px;height:68px;border-radius:var(--r-m);object-fit:cover"></div>'
    + '<div class="meta"><div class="t12 sec">' + (n || lost ? 'Ticket upgrade' : 'Add-ons') + '</div><div class="h22">' + EVT() + '</div><div class="t12 sec">' + EV().dl + ' · ' + EV().time + '</div><div class="t12 sec">' + EV().venue + '</div></div></div>'
    + o.lines.map(l => '<div class="line os"><div class="ctn"><div>' + tierTile(l.to) + '</div><div class="tx"><div>' + tname(l.to) + '</div><div>' + (l.failed ? 'Your original ticket is still valid. ' + ltr(seatTxt0(l.oldSeat)) : ltr(seatTxt0(l.seat)) + (l.ci ? ' · ' + T('checked in', 'مسجّلة الدخول') : '')) + '</div></div>' + (l.failed ? '<span class="pill os-pill fail">Refunded</span>' : '') + '</div></div>').join('')
    + o.extras.map(l => '<div class="line os"><div class="ctn"><div>' + addTile({ id: l.xid, cat: l.cat }) + '</div><div class="tx"><div>' + (l.n > 1 ? N(l.n) + ' × ' : '') + pname(l.xid) + '</div><div>' + (l.scope === 'pt' ? T('In your tickets', 'ضمن تذاكرك') : ex ? 'With this booking' : T('QR pass in Add-ons', 'رمز QR في الإضافات')) + '</div></div></div></div>').join('') + (S.sumView ? '' : '</div>')
    + (() => {
      const tix = ok.reduce((a, l) => a + l.price, 0), ext = o.extras.reduce((a, l) => a + l.price, 0), tot = o.total - (o.refunded || 0);
      const dd = String(TODAY0.getDate()).padStart(2, '0') + '/' + String(TODAY0.getMonth() + 1).padStart(2, '0') + '/' + TODAY0.getFullYear();
      const row = (k, v) => '<div class="rrow"><span>' + k + '</span>' + v + '</div>';
      const newS = ok.reduce((a, l) => a + TP(l.to), 0), paidS = ok.reduce((a, l) => a + TP(l.from), 0), disc = (newS - paidS) - tix;
      const body = RANK.map(r => { const c = ok.filter(l => l.to === r); return c.length ? row(c.length + ' × ' + tname(r), money0(c.length * TP(r), 12)) : ''; }).join('')
        + o.extras.map(l => row((l.n > 1 ? N(l.n) + ' × ' : '1 × ') + pname(l.xid), money0(l.price, 12))).join('')
        + (ok.length ? '<div class="hr" style="margin:12px 0"></div>' + row('Already paid for these tickets', '<span>− ' + money0(paidS, 12) + '</span>') : '')
        + (disc > 0 ? row('Discount', '<span>− ' + money0(disc, 12) + '</span>') : '')
        + '<div class="hr" style="margin:12px 0"></div>' + row(C('upg.review.subtotal'), money0(tix + ext, 12)) + (svc > 0 ? row(C('upg.review.service'), money0(svc, 12)) : '') + row(C('upg.review.vat'), money0(Math.round(tot * 15 / 115), 12)).replace('class="rrow"', 'class="rrow mute"')
        + (o.refunded ? row('Refunded automatically', money0(o.refunded, 12)) : '');
      return '<div class="receipt" style="margin-top:12px"><div class="in"><div class="rsec"><div class="h22">Invoice Summary</div><div class="t15 sec" style="margin-top:4px">Invoice Date: ' + dd + '</div>'
        + '<div style="margin-top:16px">' + body + '</div>'
        + '<div class="hr"></div><div class="rrow u-paid"><span>Total paid</span>' + money0(tot, 18) + '</div></div>'
        + '<div class="rsec"><button class="dl" data-act="u_inv">' + ic('doc', 20) + 'Download Invoice</button></div>'
        + '<div class="rsec"><div class="t13 sec">Paid by: ' + (U.pm === 'card' ? 'Card' : APPLE + ' Pay') + '</div><div class="t13 sec" style="margin-top:4px">You will receive your invoice by email, please view it to confirm your payment.</div></div></div></div>';
    })()
    + (ok.some(l => l.ci) ? u3ResNote(lu('info', 24), '', ciMsg(ok.filter(l => l.ci).map(l => l.to), ok.filter(l => l.ci).length)) : '')
    + '</div><div class="dock solid u-dock"><button class="btn cta u-full wh" data-act="' + (S.sumView ? 'u_mytix' : !ex && !ok.length && o.extras.length ? 'u_viewadd' : 'u_viewtix') + '">' + (ex ? 'View my tickets' : !ok.length && o.extras.length ? 'View add-ons' : o.extras.length ? 'View tickets and add-ons' : 'View my tickets') + '</button></div>';
};

// ---------- sheets ----------
const sheetHd = (t, sub) => '<div class="dh"><div><div class="h22">' + t + '</div>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' + bi('close', 'sheetx') + '</div>';
SHEETS.usel = function () {
  const ns = U.sel.length, elig = U.tickets.filter(upgradable).length;
  const card = t => {
    const ok = upgradable(t), on = U.sel.includes(t.id), icon = { vip: 'gem', prem: 'crown', ga1: 'users' }[t.tier];
    const cell = (k, v) => '<div><b>' + ltr(v) + '</b><small>' + k + '</small></div>';
    return '<div class="tp-card us-card' + (on ? ' on' : '') + (ok ? '' : ' dis') + '" data-tier="' + t.tier + '" role="checkbox" aria-checked="' + on + '" aria-disabled="' + !ok + '" aria-label="' + C('upg.select.a11y.checkbox', { seat: tLabel(t) }) + '" tabindex="0" ' + (ok ? 'data-act="u_pick"' : 'data-act="u_nopick"') + ' data-id="' + t.id + '"' + '>'
      + '<div class="tp-band"><b>' + tpName(t, tname(t.tier)) + '</b>' + (t.kind === 'resale' || t.gift ? '<span class="tp-tags">' + pill(t.kind === 'resale' ? 'Resell' :'Gift', 'mute') + '</span>' : '') + '<span class="tp-no"><span class="nolbl">No. </span>***' + ltr(t.num.slice(-6)) + '</span></div>'
      + '<div class="tp-grid' + (nsOf(t) && !nsOf(t).fcfs ? ' two' : '') + '">' + (nsOf(t) ? (nsOf(t).fcfs ? cell('Entry gate', nsOf(t).gate) + cell('Inner gate', nsOf(t).inner) + cell(...blkOf(t)) : cell('Entry gate', nsOf(t).gate) + cell('Admits', '1')) : cell('Block', t.seat.blk) + cell('Row', t.seat.row) + cell('Seat', t.seat.seat)) + '</div>'
      + '<div class="tp-cut" aria-hidden="true"><i></i><i></i></div>'
      + '<div class="tp-ft"><span class="tp-price">' + money(t.paid, 18) + '</span>' + (ok ? '<span class="btn sm sec tp-qr us-cta' + (on ? ' on' : '') + '" aria-hidden="true"><span class="us-ico"><i class="pl">' + lu('plus', 20) + '</i><i class="ck">' + lu('check', 20) + '</i></span><span class="us-lbl"><span class="a">Select</span><span class="b">Selected</span></span></span>' : '<span class="us-rad off" aria-hidden="true"></span>') + '</div></div>';
  };
  let g = '';
  RANK.slice().reverse().forEach(f => {
    const ts = U.tickets.filter(t => t.tier === f && upgradable(t)); if (!ts.length) return;
    const el = ts.filter(upgradable), all = el.length && el.every(t => U.sel.includes(t.id));
    g += '<div class="us-g"><div class="ts-gh"><span class="ts-tier" data-tier="' + f + '"><i></i>' + tname(f) + '</span><span class="ts-n">' + tixW(ts.length) + '</span>' + (el.length ? '<button class="ud-link" data-act="u_grp" data-f="' + f + '">' + (all ? C('upg.select.group.cancel') : C('upg.select.group.selectAll')) + '</button>' : '') + '</div>' + ts.map(card).join('') + '</div>';
  });
  return '<div class="drawer u-sheet u-fs us-sheet u-page"><div class="dh uph">' + bi('back', 'sheetx') + '<div class="uph-t"><div class="h22">Choose tickets</div></div><span class="uph-sp"></span></div><div class="db u-sdb us-body"><p class="us-sub">Showing ' + elig + (elig === 1 ? ' ticket' : ' tickets') + ' you can upgrade</p>'
    + g + '</div>'
    + (ns ? '<div class="u-foot us-foot2"><div class="us-fs"><b>' + ns + ' selected</b><span>Tickets total ' + money(selT().reduce((n, x) => n + (x.paid || 0), 0), 14) + '</span></div><button class="btn cta u-full" data-act="u_cont">' + C('upg.select.continue') + '</button></div>'
      : '<div class="u-foot us-foot2"><button class="btn cta u-full" data-act="u_cont" disabled>Select tickets to continue</button></div>') + '</div>';
};
SHEETS.utier = function () {
  const ts = U.ts; if (!ts) return '';
  const { f, to, n } = ts, cur = allocAt(f, to), mx = maxFor(f, to), p = diff(f, to), sel = cntSel(f), ui = TUI[to];
  const going = allocOf(f) - cur;
  const stepLimit = n >= mx && mx > 0 && going > 0 ? C('upg.sheet.stepper.limit', { n: going, a: going, b: sel, tier: TIERS[f].name[0] }) : (n >= mx && left(to) <= mx && mx > 0 && left(to) < sel ? 'Only ' + left(to) + ' seats left in ' + TIERS[to].name[0] : '');
  const rm = n === 0 && cur > 0;
  const btn = rm ? C('upg.sheet.cta.remove') : C('upg.sheet.cta', { n }).replace(/\s*·\s*\{amount\}/, '') + ' · ' + money(p.price * n, 16);
  const price = p.disc ? '<s>' + money(p.full, 12) + '</s> ' + money(p.price, 12) + ' ' + pill(C('upg.review.discount.label', { pct: p.disc }), 'save') : money(p.price, 12);
  const rows = ATTR.filter(r => r[2] !== 'ck' || r[1](f) || r[1](to)).map(r => {
    const a = r[1](f), b = r[1](to), gain = r[2] === 'txt' ? a !== b : (!a && b);
    const cell = (v, to2) => r[2] === 'txt' ? '<i class="' + (to2 && gain ? 'hl' : '') + '">' + v + '</i>' : '<i class="' + (to2 && gain ? 'hl' : '') + '">' + (v ? tick(16) + '<span class="u-sr">Included</span>' : '<span aria-hidden="true">\u2013</span><span class="u-sr">Not included</span>') + '</i>';
    return '<div class="u-cmp-r ' + (gain ? 'gain' : '') + '"><span>' + r[0] + '</span>' + cell(a, false) + cell(b, true) + '</div>';
  }).join('');
  return '<div class="drawer u-sheet"><div class="dh"><div><div class="h22">' + tname(to) + ' ticket</div><small>' + ui.area + ' · ' + ui.loc.replace(' · ', ', ') + '</small></div>' + bi('close', 'sheetx') + '</div><div class="db u-sdb">'
    + '<div class="uc-heroart ' + to + '">' + ui.art + '</div>'
    + '<div class="uc-sp">' + C('upg.tier.price', { amount: price }) + '</div>'
    + '<h3 class="uc-vs">Your ' + tname(f) + ' vs ' + tname(to) + '</h3>'
    + '<div class="u-cmp"><div class="u-cmp-h"><span></span><b>' + tname(f) + '</b><b class="to">' + tname(to) + '</b></div>' + rows
    + '<div class="u-cmp-r pr"><span>Price per ticket</span><i>' + money(TP(f), 12) + '</i><i class="to">' + money(TP(to), 12) + '</i></div></div></div>'
    + '<div class="u-foot col"><div class="u-stp"><div><b>' + C('upg.sheet.stepper.label') + '</b><small>You have ' + tixW(sel) + ' ' + tname(f) + '</small>' + (stepLimit ? '<small class="lim">' + stepLimit + '</small>' : '') + '</div>'
    + '<div class="step"><button class="bi s" data-act="u_tdec" aria-label="-" ' + (n <= (cur ? 0 : 1) ? 'disabled' : '') + '>' + ic('minus', 20) + '</button><span>' + N(n) + '</span><button class="bi s" data-act="u_tinc" aria-label="+" ' + (n >= mx ? 'disabled' : '') + '>' + ic('plus', 20) + '</button></div></div>'
    + '<button class="btn cta" data-act="u_tadd" ' + (mx < 1 && cur < 1 ? 'disabled' : '') + '>' + btn + '</button></div></div>';
};
SHEETS.ucur = function () {
  const rows = Object.keys(CUR).map(c => '<button class="cf-row" role="radio" aria-checked="' + ((U.cur || 'SAR') === c) + '" data-act="u_setcur" data-c="' + c + '"><span class="tx"><b>' + c + '</b><small>' + ({ SAR: 'Saudi riyal', USD: 'US dollar', EUR: 'Euro', AED: 'UAE dirham' })[c] + '</small></span><span class="rad ' + ((U.cur || 'SAR') === c ? 'on' : '') + '">' + ((U.cur || 'SAR') === c ? tick(14) : '') + '</span></button>').join('');
  return '<div class="drawer u-sheet">' + sheetHd('Currency', 'Prices are shown in the currency you pick') + '<div class="db u-sdb" style="padding:0 20px 8px"><div class="cf-rows" role="radiogroup">' + rows + '</div><div class="msg u-msg" style="margin:16px 0 0">' + lu('info', 18) + '<p>You\u2019re charged in SAR. Other currencies are estimates.</p></div></div>'
    + '<div class="u-foot"><button class="btn" data-act="sheetx">Done</button></div></div>';
};
const FILLED = { users: DT.users, crown: DT.crown, gem: DT.gem };
const fIcon = (k, sz) => '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + FILLED[k] + '</svg>';
const ivStage = () => {
  // explainer banner: the ticket climbs the tiers inside one tier container (name + big tier icon), perks unlock below
  const arrows = [[4, 56, 16, 0], [15, 22, 22, 90], [27, 60, 18, 40], [39, 30, 14, 140], [52, 64, 20, 20], [64, 24, 18, 110], [76, 58, 22, 60], [86, 28, 16, 160]].map(r => '<i style="left:' + r[0] + '%;top:' + r[1] + 'px;--d:' + r[3] + 'ms">' + lu('chevrons-up', r[2]) + '</i>').join('');
  return '<div class="iv-stage" aria-hidden="true"><div class="ive"><div class="ive-tk"><div class="ive-band"><span class="iv-ic">' + luP('ticket-up', 24) + '</span><span class="iv-lb"><b class="l1">General</b><b class="l2">Premium</b><b class="l3">VIP</b></span>'
    + '<span class="ive-big"><span class="g1">' + fIcon('users', 48) + '</span><span class="g2">' + fIcon('crown', 48) + '</span><span class="g3">' + fIcon('gem', 48) + '</span></span><div class="ive-arrs">' + arrows + '</div></div></div><div class="ive-perks">'
    + '<div class="ive-p q1"><span class="ok">' + lu('check', 14) + '</span><span class="ive-sw"><span class="s1">' + luP('crowd', 22) + '<em>Standing</em></span><span class="s2">' + luP('sofa', 20) + '<em>Lounge</em></span></span></div>'
    + [['zap', 'Fast-track', 'q2'], ['eye', 'Front row', 'q3']].map(p => '<div class="ive-p ' + p[2] + '"><span class="lk">' + lu('lock', 14) + '</span><span class="ok">' + lu('check', 14) + '</span>' + luP(p[0], 20) + '<em>' + p[1] + '</em></div>').join('')
    + '</div></div></div>';
};
// Send tickets explainer: same layout as the upgrade explainer (illustration, benefits, steps, note), shown once per session and from the help button on Choose tickets to send
SHEETS.sintro = function () {
  const tpc = tpOn() && sndSrc().some(t => cardOf(t));   // a booking with Tap & Play cards: sending the card is a choice
  const step = (i, t, p) => '<li style="--i:' + i + '"><span class="iv-n">' + (i + 1) + '</span><div><b>' + t + '</b><small>' + p + '</small></div></li>';
  const USR = '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M192,96a64,64,0,1,1-64-64A64,64,0,0,1,192,96Z" opacity="0.2"></path><path d="M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z"></path></svg>', CK = '<span class="sv-ck">' + lu('check', 12) + '</span>', TK = luP('ticket', 26);
  const stage = '<div class="iv-stage sv-stage" aria-hidden="true"><div class="sv-r1"><span class="sv-t" style="--x:-84px">' + TK + '</span><span class="sv-t pick">' + TK + CK + '</span><span class="sv-t" style="--x:84px">' + TK + '</span></div><div class="sv-r2"><span class="sv-u" style="--x:-84px">' + USR + '</span><span class="sv-u pick">' + USR + CK + '</span><span class="sv-u" style="--x:84px">' + USR + '</span></div><span class="sv-tkc">' + TK + '</span><span class="sv-box"><span class="sv-ck">' + lu('check', 12) + '</span></span></div>';
  return '<div class="drawer u-sheet u-fs iv-sheet">' + sheetHd('Send your tickets', 'Give them to someone else') + '<div class="db u-sdb iv-body">'
    + stage
    + '<h3 class="iv-h">How sending works</h3><ul class="iv-ben">' + [['forward', 'Send by link, or by email to a contact'], ['ticket', tpc ? (cardOptional() ? 'You choose if a linked Tap & Play card goes with its ticket' : 'A linked Tap & Play card goes with its ticket') : 'A linked Tap & Play card or wristband goes with the ticket'], ['check', 'You can cancel any time before they accept']].map((b, i) => '<li style="--i:' + i + '"><span>' + luP(b[0], 18) + '</span>' + b[1] + '</li>').join('') + '</ul>'
    + '<ol class="iv-steps">'
    + step(0, 'Choose tickets', 'Pick the tickets you want to send. The rest stay with you.')
    + step(1, 'Choose how to send', 'Send a link, or an email to someone in your contacts.')
    + step(2, 'They accept', tpc ? 'Once they accept, the tickets and any card you included move to their account, and your QR stops working.' : 'Once they accept, the tickets move to their account and your QR stops working.')
    + '</ol>'
    + '<div class="vinfo2 iv-info"><span class="vi-ic">' + ic('info', 20) + '</span><span><b>Please note</b><small>Checked-in tickets can’t be sent. Ownership moves to the receiver.</small></span></div>'
    + '</div><div class="u-foot in-foot"><button class="btn cta u-full" data-act="u_sintro_go">Select tickets</button></div></div>';
};
SHEETS.uintro = function () {
  // V2 explainer: a ticket climbs the tiers, a price-difference sum counts up, steps reveal one by one. Copy from design/copy-v3-intro.md
  const gain = TP('prem') - TP('ga1');
  const step = (i, t, p) => '<li style="--i:' + i + '"><span class="iv-n">' + (i + 1) + '</span><div><b>' + t + '</b><small>' + p + '</small></div></li>';
  return '<div class="drawer u-sheet u-fs iv-sheet">' + sheetHd('Upgrade your tickets', 'Pay only the price difference') + '<div class="db u-sdb iv-body">'
    + ivStage()
    + '<button class="iv-cmp" data-act="u_cmpall"><span class="iv-cmp-t">' + lu('columns-2', 22) + '<span><b>Compare tiers</b><small>See what each tier adds</small></span></span>' + lu('chevron-right', 18) + '</button>'
    + '<ol class="iv-steps">'
    + (NEWF() ? step(0, 'Pick a higher tier', 'Your tickets are already selected. Upgrade them all with one tap, or change which ones.')
      + step(1, 'Pay only the extra price', 'Prices show what you pay now, never the full ticket price.')
      + step(2, 'Get your new ticket', 'You get a new ticket and QR right after you pay. Your old QR stops working.')
    : step(0, 'Choose tickets', 'Pick the tickets you want to move up. The rest stay as they are.')
    + step(1, 'Pick a higher tier', 'Choose a tier above your current one. You pay only the price difference.')
    + step(2, 'Get your new ticket', 'You get a new ticket and QR right after you pay. Your old QR stops working.'))
    + '</ol>'
    + '<h3 class="iv-h">What you get when you move up</h3><ul class="iv-ben">' + [['map-pin', 'A better zone, closer to the action'], ['zap', 'Fast-track entry and lounge access']].concat(adnOn() ? [['shopping-bag', 'Add parking, food or merch too']] : []).map((b, i) => '<li style="--i:' + i + '"><span>' + luP(b[0], 18) + '</span>' + b[1] + '</li>').join('') + '</ul>'
    + '<div class="vinfo2 iv-info"><span class="vi-ic">' + ic('info', 20) + '</span><span><b>Please note</b><small>Resell and transferred tickets can\u2019t be upgraded. Places are limited in each tier.</small></span></div>'
    + '</div><div class="u-foot in-foot"><button class="btn cta u-full" data-act="u_intro_go">' + upCta() + '</button></div></div>';
};
// DS3 exit confirm: Continue (safe) first, then Leave
SHEETS.u3exit = function () {
  const t = totals(), pay = S.screen === 'urev', what = (t.nUp ? t.nUp + (t.nUp === 1 ? ' upgrade' : ' upgrades') : '') + (t.nUp && t.nEx ? ' and ' : '') + (t.nEx ? t.nEx + (t.nEx === 1 ? ' add-on' : ' add-ons') : '');
  const body = '<p class="u3-t-body u3-c2">' + (pay ? 'You haven’t been charged. Your places are released if you leave now.' : 'Your choices are cleared if you leave now.') + '</p><div class="u3-exitcard"><span class="u3-t-body-bold u3-c1">' + what + '</span><span class="u3-t-body-s u3-c2">Your original tickets stay valid.</span></div>';
  const foot = '<button class="u3-btn u3-btn--primary u3-btn--l u3-btn--full" data-act="sheetx">' + (pay ? 'Continue to pay' : 'Keep going') + '</button><button class="u3-btn u3-btn--tertiary u3-btn--l u3-btn--full" data-act="u_flowx">Leave</button>';
  return u3Sheet(pay ? 'Leave without paying?' : 'Leave this upgrade?', '', body, foot);
};
// Resell tickets (Tribute Night): resale isn't open for this event yet, so offer an alert for when it opens
// Two static states, agreed with PM (no per-ticket reason from the backend):
// 1. Resale Disabled: resale isn't open for the event, with Notify me.  2. Resale Enabled but Config > This ticket is "Can't be resold": one sheet listing the possible reasons.
const rsBlocked = () => U.resale === 'on' && U.rsBlock === 'yes';
// sample tags for state 2: the first Tribute Night ticket was a gift, the second was bought on resale
const rsBlockApply = () => withBook('same', () => U.tickets.forEach(t => { if (/^s\d/.test(t.id)) { const b = rsBlocked(); t.gift = b && t.id === 's1'; t.kind = b && t.id === 's2' ? 'resale' : 'primary'; } }));
SHEETS.uresell = function () {
  if (U.resale === 'on') return u3Sheet('This ticket can’t be resold', '', '<p class="u3-t-body u3-c2">This can happen when:</p><ul class="rs-why u3-t-body u3-c2"><li>It was a gift from the organiser</li><li>You bought it on resell</li><li>You’ve asked for a refund</li></ul><p class="u3-t-body u3-c2">Your ticket is still valid for entry.</p>',
    '<button class="u3-btn u3-btn--primary u3-btn--l u3-btn--full" data-act="sheetx">Back</button>');
  const on = !!U.resellAlert;
  const body = '<p class="u3-t-body u3-c2">The organiser hasn’t opened resell for this event. Your ticket is still valid.</p>'
    + '<p class="u3-t-body u3-c2" style="margin-top:var(--sp-3)">' + (on ? 'Your alert is on. We’ll tell you if resell opens.' : 'Get an alert when resell opens.') + '</p>';
  const foot = on ? '<button class="u3-btn u3-btn--primary u3-btn--l u3-btn--full" data-act="sheetx">Done</button><button class="u3-btn u3-btn--tertiary u3-btn--l u3-btn--full" data-act="u_resellnotify">Turn off alert</button>'
    : '<button class="u3-btn u3-btn--cta u3-btn--l u3-btn--full" data-act="u_resellnotify" style="gap:var(--sp-2)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.27 21a2 2 0 0 0 3.46 0"/><path d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/></svg>Notify me</button><button class="u3-btn u3-btn--tertiary u3-btn--l u3-btn--full" data-act="sheetx">Not now</button>';
  return u3Sheet('Resell isn’t open yet', '', body, foot);
};
// ---------- Resell tickets, resale open (sidebar Resale: Enabled). Based on the Resell tickets Figma (LIVE VERSION), rebuilt in DS3 ----------
// Choose tickets -> Set your price -> Review your listing (slide) -> Listing -> Listed for resell. Listed tickets stay in My Tickets with a Listed tag.
const RS_PRICES = [['same', 1, 'Same price', 'Sells fastest'], ['x125', 1.25, '25% more', ''], ['x15', 1.5, '50% more', 'Highest allowed']];
let RS = { ids: [], p: 'same' };
const rsOf = id => (U.rlist || []).find(l => l.ids.includes(id));
const rsListed = id => !!rsOf(id);
const rsSel = () => RS.ids.map(tk).filter(Boolean);   // booking tickets or a Cashless event's (OEV) tickets
const rsMult = p => (RS_PRICES.find(x => x[0] === (p || RS.p)) || RS_PRICES[0])[1];
const rsEach = (t, p) => Math.round(t.paid * rsMult(p));
const rsTotal = () => rsSel().reduce((a, t) => a + rsEach(t), 0);
const rsSub = t => nsOf(t) ? 'Entry gate ' + ltr(nsOf(t).gate) + ' · Admits 1' : 'Block ' + ltr(t.seat.blk) + ' · Row ' + ltr(t.seat.row) + ' · Seat ' + ltr(t.seat.seat);
// the event and the tickets being listed, each with its asking price (same card as Tickets sent)
const rsCard = () => { const ts = rsSel(), o = SND.src === 'ev' && OEV[SND.ev];   // a Cashless event's tickets show that event
  return '<div class="sx-card"><div class="sx-ev"><img src="assets/' + (o ? o.img : EV().img) + '" alt="" width="52" height="52"><div><b>' + (o ? o.name : EVT()) + '</b><small>' + (o ? o.venue : EV().city) + '</small></div></div>'
    + '<div class="sx-h">' + tixW(ts.length) + '</div>'
    + ts.map(t => '<div class="sx-row"><span class="sx-rt">' + tierTile(t.tier) + '</span><div class="sx-rx"><b>' + sndGroup(t) + ' ' + ltr('***' + t.num.slice(-6)) + '</b><small>' + rsSub(t) + '</small></div><span class="sx-rp">' + money(rsEach(t), 14) + '</span></div>').join('') + '</div>'; };
// step 1: the Send tickets picker, worded for resale (tickets already listed or checked in are left out)
SCREENS.rsel = () => pageFromSheet('ssel', '').replace('Choose tickets to send', 'Choose tickets to resell').replace(' you can send</p>', ' you can resell. One ticket type per listing.</p>').replace('No tickets to send', 'No tickets to resell').replace('All your tickets have already been sent or can’t be transferred.', 'Your tickets are already listed for resell, or can’t be resold.').replace(/data-act="u_scont"/g, 'data-act="u_rcont"');
// step 2: price per ticket, from the price paid up to 1.5x
SCREENS.rprice = function () {
  const ts = rsSel(), paid = ts.length ? ts[0].paid : 0;
  const row = ([k, m, l, s]) => { const on = RS.p === k;
    // every row has the same two lines: the option and what it means on the left, the price per ticket on the right
    const gain = Math.round(paid * m) - paid, sub = m === 1 ? s : money(gain, 12) + ' more' + (s ? ' · ' + s : '');
    return '<button class="cf-row rs-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-act="u_rprice" data-k="' + k + '"><span class="tx"><b>' + l + '</b><small>' + sub + '</small></span><span class="rs-pr">' + money(Math.round(paid * m), 16) + '</span><span class="rad' + (on ? ' on' : '') + '"' + (on ? '' : ' style="border-width:1px;border-color:var(--border-secondary)"') + '>' + (on ? ic('check', 16) : '') + '</span></button>'; };
  return hdr({ lead: 'back', title: 'Set your price', center: true }) + '<div class="body us-pg rs-pg" id="ubody"><h1 class="rs-h">Price per ticket</h1><p class="rs-p">You paid ' + money(paid, 12) + ' per ticket. You can ask up to 50% more.</p>'
    + '<div class="cf-rows rs-opts" role="radiogroup" aria-label="Price per ticket">' + RS_PRICES.map(row).join('') + '</div></div>'
    + '<div class="dock solid u-dock us-foot2"><div class="us-fs"><b>' + tixW(ts.length) + ' · ' + money(rsTotal(), 14) + '</b></div><button class="btn cta u-full" data-act="u_rnext">Continue</button></div>';
};
// step 3: review, then slide to list
SCREENS.rrev = function () {
  return hdr({ lead: 'back', title: 'Review your listing', center: true }) + '<div class="body pb rs-pg" style="padding-top:0"><p class="rs-p">Check your listing before you confirm.</p>' + rsCard()
    + '<div class="sx-card rs-get"><div class="rs-getr"><span>' + (rsSel().length === 1 ? 'When it sells' : 'When they sell') + ', you get</span><b>' + money(rsTotal(), 18) + '</b></div><p>The money will be added to your SAR&nbsp;wallet 3&nbsp;days after the event.</p></div>'
    + '<p class="rs-p rs-note">You can remove the listing any time before the ' + (rsSel().length === 1 ? 'ticket sells. Until then it stays yours and you can still use it.' : 'tickets sell. Until then they stay yours and you can still use them.') + '</p></div>'
    + '<div class="fslw"><p>By sliding you agree to the resell terms</p><div class="fslide ready" id="fsl" role="button" tabindex="0" data-act="u_rslide" aria-label="Slide to list"><span class="fk">' + FI.fwd + '</span><b>Slide to List</b></div></div>';
};
SCREENS.rproc = () => sStatus('Listing your tickets', 'This takes a few seconds.', '<div class="fspin" aria-hidden="true"></div>', rsCard(), '<div class="dock"><button class="btn sec" data-act="u_rcancel">Cancel</button></div>');
// step 4: listed. Progress: Listed (done) -> Sold -> Paid out
SCREENS.rdone = function () {
  const n = rsSel().length, st = (l, on) => '<li class="' + (on ? 'on' : '') + '"><i aria-hidden="true">' + (on ? lu('check', 12) : '') + '</i><span>' + l + '</span></li>';
  return hdr({ lead: 'close', title: '' }) + '<div class="body pb sx" style="padding-top:0">' + sxOk + '<h1 class="sx-t">' + (n === 1 ? 'Ticket listed for resell' : n + ' tickets listed for resell') + '</h1><p class="sx-s">We’ll tell you when ' + (n === 1 ? 'it sells' : 'they sell') + '.</p>'
    + '<ol class="rs-steps" aria-label="Resell progress">' + st('Listed', 1) + st('Sold', 0) + st('Paid out', 0) + '</ol>' + rsCard()
    + '<p class="sx-n">' + (n === 1 ? 'It stays' : 'They stay') + ' in My Tickets with a Listed tag. You can remove the listing any time before ' + (n === 1 ? 'it sells' : 'they sell') + '.</p></div>'
    + '<div class="dock sx-dock"><button class="btn wh" data-act="u_rshare">' + FI.share + ' Share listing</button><button class="btn tert" data-act="u_rdone">Back to booking</button></div>';
};
// My Tickets: manage a listing (remove it)
SHEETS.rmanage = function () {
  const l = rsOf(U.rsMng) || { ids: [], p: 'same' }, n = l.ids.length, t = tk(l.ids[0]);
  const body = '<p class="u3-t-body u3-c2">' + tixW(n) + ' listed at ' + money(t ? rsEach(t, l.p) : 0, 14) + ' each. Nobody has bought ' + (n === 1 ? 'it' : 'them') + ' yet.</p><p class="u3-t-body u3-c2" style="margin-top:var(--sp-3)">If you remove the listing, ' + (n === 1 ? 'the ticket comes' : 'the tickets come') + ' off sale and ' + (n === 1 ? 'stays' : 'stay') + ' yours.</p>';
  const foot = '<button class="u3-btn u3-btn--primary u3-btn--l u3-btn--full" data-act="sheetx">Keep listing</button><button class="u3-btn u3-btn--tertiary u3-btn--l u3-btn--full" data-act="u_rremove">Remove listing</button>';
  return u3Sheet('Listed for resell', '', body, foot);
};
function rsConfirm() {
  clearTimeout(window.__st); nav('rproc');
  window.__st = setTimeout(() => { if (S.screen !== 'rproc') return; U.rlist = (U.rlist || []).concat([{ ids: RS.ids.slice(), p: RS.p, at: Date.now() }]); save(); nav('rdone'); }, 1600);
  return true;
}
// the slider on Review your listing (the shared one in family.js only runs on the Send and Share card screens)
document.addEventListener('pointerdown', e => {
  const k = e.target.closest && e.target.closest('.fk'); if (!k || S.screen !== 'rrev') return;
  const tr = k.parentElement, max = tr.clientWidth - k.offsetWidth - 8, x0 = e.clientX; let dx = 0;
  k.setPointerCapture && k.setPointerCapture(e.pointerId); tr.classList.add('drag');
  const mv = ev => { dx = Math.max(0, Math.min(max, ev.clientX - x0)); k.style.transform = 'translateX(' + dx + 'px)'; tr.style.setProperty('--fp', (dx / max).toFixed(3)); };
  const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); tr.classList.remove('drag'); if (dx > max * 0.85) rsConfirm(); else { k.style.transform = ''; tr.style.setProperty('--fp', 0); } };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); e.preventDefault(); e.stopPropagation();
}, true);
SHEETS.uleave = function () {
  // confirm sheet: what you would lose, then stacked buttons (safe action first)
  const t = totals(), nu = t.nUp, ne = t.nEx, tot = S.screen === 'urev' ? t.total : t.sub;
  const ups = alList().map(a => a.n + ' × ' + tname(a.from) + ' → ' + tname(a.to)).join(', ');
  const row = (k, v) => '<div class="lv-r"><span>' + k + '</span>' + (v ? '<b>' + v + '</b>' : '') + '</div>';
  return '<div class="drawer u-sheet">' + sheetHd(addOnly() ? 'Leave without adding extras?' : C('upg.leave.title'), addOnly() ? 'Your extras won’t be added. You haven’t been charged.' : C('upg.leave.body')) + '<div class="db u-sdb lv-body"><p class="lv-note" style="margin:0 0 var(--sp-3)">' + (addOnly() ? 'Your tickets stay as they are. Only these extras are cleared:' : 'Your original tickets stay valid. Only these choices are cleared:') + '</p>'
    + ((nu + ne) ? '<div class="lv-card">' + (nu ? row(nu + (nu === 1 ? ' ticket upgrade' : ' ticket upgrades'), '') + '<small>' + ups + '</small>' : '') + (ne ? row(ne + (ne === 1 ? ' extra' : ' extras'), '') : '')
      + '<div class="lv-r tot"><span>' + (S.screen === 'urev' ? 'Total to pay' : 'Total') + '</span><b>' + money(tot, 16) + '</b></div></div>' : '')
    + '</div>'
    + '<div class="u-foot lv-foot"><button class="btn cta u-full" data-act="sheetx">' + C('upg.leave.stay') + '</button><button class="btn sec u-full" data-act="u_leave">' + C('upg.leave.leave') + '</button></div></div>';
};
SHEETS.utinfo = function () {
  const c = U.ci; if (!c) return '';
  const { f, to } = c, ui = TUI[to], d = diff(f, to);
  const rows = ATTR.filter(r => r[2] !== 'ck' || r[1](f) || r[1](to)).map(r => {
    const a = r[1](f), b = r[1](to), gain = r[2] === 'txt' ? a !== b : (!a && b);
    return { l: r[0], txt: r[2] === 'txt', a, b, gain };
  });
  const gains = rows.filter(r => r.gain), same = rows.filter(r => !r.gain);
  const gr = gains.map(r => '<li class="cp-g"><span class="cp-ck">' + ic('check', 16) + '</span><span class="cp-t"><b>' + r.l + '</b>' + (r.txt ? '<small><s>' + r.a + '</s> → ' + r.b + '</small>' : '<small>Included</small>') + '</span></li>').join('');
  const sr = same.map(r => '<li><span>' + r.l + '</span><i>' + (r.txt ? r.b : 'Included') + '</i></li>').join('');
  const price = d.disc ? '<s>' + money(d.full, 14) + '</s> <b>+' + money(d.price, 20) + '</b>' : '<b>+' + money(d.price, 20) + '</b>';
  return '<div class="drawer u-sheet"><div class="dh"><div><div class="h22">Compare tiers</div><small>' + ui.area + ' · ' + ui.loc.replace(' · ', ', ') + '</small></div>' + bi('close', 'sheetx') + '</div><div class="db u-sdb cp-body">'
    + '<div class="cp-ft"><div class="cp-t0 cp-' + f + '"><small>Your ticket</small><b>' + tname(f) + '</b><span>' + money(TP(f), 14) + '</span></div>'
    + '<i class="cp-ar" aria-hidden="true">' + lu('arrow-right', 20) + '</i>'
    + '<div class="cp-t0 cp-' + to + '"><small>Upgrade to</small><b>' + tname(to) + '</b><span>' + money(TP(to), 14) + '</span></div></div>'
    + '<div class="cp-diff"><span>You pay the difference</span><span class="cp-dp">' + price + ' <small>per ticket</small></span></div>'
    + (gr ? '<h3 class="cp-h">What you get</h3><ul class="cp-list">' + gr + '</ul>' : '')
    + (sr ? '<h3 class="cp-h">Same on both</h3><ul class="cp-same">' + sr + '</ul>' : '')
    + '</div><div class="u-foot"><button class="btn" data-act="sheetx">' + (U.cmpBack ? 'Back' : 'Close') + '</button></div></div>';
};
SHEETS.usum = function () {
  const t = totals(), L = t.L, rem = pendingN();
  let newS = 0, paidS = 0, upS = 0;
  const ups = RANK.map(to => {   // one row per new tier, named by the tier only
    const c = L.up.filter(l => l.to === to); if (!c.length) return '';
    const nw = c.length * TP(to), up = c.reduce((n, l) => n + l.price, 0); newS += nw; paidS += c.reduce((n, l) => n + (l.t.paid || 0), 0); upS += up;
    if (NEWF()) return '<div class="sm-r">' + tierTile(to) + '<div class="sm-t"><b>' + c.length + ' × ' + tname(to) + '</b><small>Extra price</small></div><div class="sm-p">+' + money(up, 14) + '</div></div>';
    return '<div class="sm-r">' + tierTile(to) + '<div class="sm-t"><b>' + c.length + ' × ' + tname(to) + '</b><small>' + money(TP(to), 12) + ' per ticket</small></div><div class="sm-p">' + money(nw, 14) + '</div></div>';
  }).join('');
  const exS = L.ex.reduce((n, l) => n + l.price, 0);
  const ex = L.ex.map(l => '<div class="sm-r">' + addTile(l.x) + '<div class="sm-t"><b>' + (l.n > 1 ? N(l.n) + ' × ' : '1 × ') + pname(l.x.id) + '</b><small>' + (l.x.scope === 'pt' ? 'Per ticket' : 'Per order') + '</small></div><div class="sm-p">' + money(l.price, 14) + '</div></div>').join('');
  const disc = (newS - paidS) - upS;   // organiser discount, if any
  const row = (k, v, cls) => '<div class="sm-k' + (cls ? ' ' + cls : '') + '"><span>' + k + '</span><b>' + v + '</b></div>';
  return '<div class="drawer u-sheet"><div class="dh"><div><div class="h22">Order summary</div></div>' + bi('close', 'sheetx') + '</div><div class="db u-sdb sm-body">'
    + (ups ? '<div class="sm-sec">Upgrades</div>' + ups : '') + (ex ? '<div class="sm-sec">Extras</div>' + ex : '')
    + '<div class="sm-calc">' + (ups ? row(NEWF() ? 'Upgrades' : 'Tickets', money(NEWF() ? upS + disc : newS, 14)) : '') + (ex ? row('Extras', money(exS, 14)) : '')
    + (ups && !NEWF() ? row('Already paid', '− ' + money(paidS, 14), 'neg') : '') + (disc > 0 ? row('Discount', '− ' + money(disc, 14), 'neg u-offrow') : '') + '</div>'
    + '<div class="sm-tot"><span>To pay</span><b>' + money(t.sub, 18) + '</b></div></div>'
    + '<div class="u-foot"><button class="btn cta u-co u-full" data-act="u_checkout" ' + (rem > 0 ? 'disabled' : '') + '>' + (rem > 0 ? 'Choose ' + rem + (rem === 1 ? ' more ticket' : ' more tickets') : 'Review and pay') + '</button></div></div>';
};
// ----- details sheets, same layout as the Tap & Play "Package details" sheet: hero, title + price, sections, stepper + total + buttons -----
const dtFloat = () => '<div class="in-bg" aria-hidden="true">' + [['crown', 8, 14, -16, 26], ['gem', 80, 12, 14, 30], ['users', 12, 68, 10, 24], ['ticket-up', 86, 66, -12, 26], ['crown', 48, 8, 22, 18], ['gem', 54, 80, -8, 20]].map((b, i) => '<i style="left:' + b[1] + '%;top:' + b[2] + '%;--r:' + b[3] + 'deg;--d:' + i * 0.6 + 's">' + luP(b[0], b[4]) + '</i>').join('') + '</div>';
const dtStep = (q, dec, inc, decOff, incOff, label) => '<div class="step" role="group" aria-label="' + label + '"><button class="bi s" ' + dec + ' ' + (decOff ? 'disabled' : '') + ' aria-label="Decrease">' + ic('minus', 20) + '</button><span aria-live="polite">' + N(q) + '</span><button class="bi s" ' + inc + ' ' + (incOff ? 'disabled' : '') + ' aria-label="Increase">' + ic('plus', 20) + '</button></div>';
const dtSheet = o => '<div class="drawer u-sheet">' + sheetHd(o.head) + '<div class="db u-sdb dt-body">'
  + '<div class="dt-hero" style="--tb:' + o.col + '">' + dtFloat() + '<span class="dt-ic">' + o.icon + '</span></div>'
  + '<div class="dt-ttl"><span class="tag l">' + o.badge + '</span><div class="dt-tr"><div><div class="h22">' + o.name + '</div><div class="t13 sec">' + o.sub + '</div></div><div class="dt-pr"><b>' + o.price + '</b><small>' + o.per + '</small></div></div></div>'
  + o.body + '</div>'
  + '<div class="u-foot dt-foot"><div class="dt-row">' + o.step + '<div class="dt-tot"><small>' + o.totLabel + '</small><b>' + o.tot + '</b></div></div><div class="dt-btns">' + o.btns + '</div></div></div>';
const tierCol = to => ({ ga1: 'var(--tier-ga1)', prem: 'var(--tier-prem)', vip: 'var(--tier-vip)' }[to]);
let cmAnim = false;   // set when a compare dropdown changed, so the table animates its new data in
function cmpState() {
  // two choices: the user's own ticket tier, and a higher tier to compare it with
  const own = RANK.filter(r => U.tickets.some(t => upgradable(t) && t.tier === r));
  const fromOpts = own.length ? own : RANK.slice(0, -1);
  const low = selT().length ? selT().reduce((m, t) => (TIERS[t.tier].rank < TIERS[m].rank ? t.tier : m), selT()[0].tier) : fromOpts[0];
  const f = fromOpts.includes(U.cmpF) ? U.cmpF : fromOpts.includes(low) ? low : fromOpts[0];
  const toOpts = RANK.filter(r => TIERS[r].rank > TIERS[f].rank);
  const to = toOpts.includes(U.cmpT) ? U.cmpT : toOpts[0];
  return { f, to, fromOpts, toOpts };
}
SHEETS.ucmpall = function () {
  const { f, to, fromOpts, toOpts } = cmpState(), cols = [f, to];
  const open = U.cmpOpen;
  const opt = (key, r, cur) => '<button class="cm-o' + (r === cur ? ' on' : '') + '" role="option" aria-selected="' + (r === cur) + '" data-act="u_ddpick" data-k="' + key + '" data-v="' + r + '">' + tierTile(r) + '<span class="cm-ot"><b>' + tname(r) + '</b><small>' + money(TP(r), 12) + (left(r) <= 0 && r !== f ? ' · Sold out' : '') + '</small></span>' + (r === cur ? ic('check', 18) : '') + '</button>';
  const sel = (key, label, opts, cur) => '<div class="cm-sel"><span>' + label + '</span><button class="cm-dd' + (open === key ? ' open' : '') + '" data-act="u_ddopen" data-k="' + key + '" aria-haspopup="listbox" aria-expanded="' + (open === key) + '">' + tierTile(cur) + '<b>' + tname(cur) + '</b>' + lu('chevron-down', 20) + '</button>' + (open === key ? '<div class="cm-list" role="listbox" aria-label="' + label + '">' + opts.map(r => opt(key, r, cur)).join('') + '</div>' : '') + '</div>';
  const head = cols.map(c => '<div class="cm-h' + (c === f ? ' me' : '') + '">' + tierTile(c) + '<b>' + tname(c) + '</b><small>' + money(TP(c), 12) + '</small>' + (c === f ? '<em>Current</em>' : left(c) <= 0 ? '<em class="out">Sold out</em>' : '') + '</div>').join('');
  const rows = ATTR.filter(r => r[0] !== 'In front of the stage').map(r => '<div class="cm-r"><span>' + r[0] + '</span>' + cols.map(c => { const v = r[1](c); return '<i class="' + (c === f ? 'me' : '') + '">' + (r[2] === 'txt' ? v : v ? tick(16) + '<span class="u-sr">Included</span>' : '<span aria-hidden="true">–</span><span class="u-sr">Not included</span>') + '</i>'; }).join('') + '</div>').join('');
  const pay = '<div class="cm-r cm-pay"><span>Extra per ticket</span><i class="me">–</i><i>+' + money(diff(f, to).price, 12) + '</i></div>';
  return '<div class="drawer u-sheet">' + sheetHd('Compare tiers', 'See what each tier adds') + '<div class="db u-sdb cm-body">'
    + (open ? '<div class="cm-bd" data-act="u_ddopen" data-k="' + open + '"></div>' : '') + '<div class="cm-sels">' + sel('f', 'Your tier', fromOpts, f) + sel('t', 'Move up to', toOpts, to) + '</div>'
    + '<div class="cm-wrap"><div class="cm' + (cmAnim ? ' cm-in' : '') + '" style="--n:2"><div class="cm-hr"><span></span>' + head + '</div>' + rows + pay + '</div></div>'
    + '<p class="cm-note">You pay only the price difference for each ticket you upgrade.</p></div>'
    + '<div class="u-foot in-foot"><button class="btn cta u-full" data-act="sheetx">Close</button></div></div>';
};
SHEETS.utdet = function () {
  const td = U.td; if (!td) return '';
  const { f, to } = td, ui = TUI[to], el = eligFor(to), lf = left(to), n = cntTo(to);
  const free = el.filter(t => !asgOf()[t.id]).length, mx = Math.min(lf, n + free), d = diff(f, to);
  const mine = selT().filter(t => asgOf()[t.id] === to), tot = mine.reduce((a, t) => a + diff(t.tier, to).price, 0);
  const inc = TIERS[to].inc.map(k => '<li><span class="ck">' + ic('check', 12) + '</span><span><b>' + pname(k) + '</b></span></li>').join('');
  const kv = (k, v, cls) => '<div class="sm-k' + (cls ? ' ' + cls : '') + '"><span>' + k + '</span><b>' + v + '</b></div>';
  const body = '<div class="dt-sec">What\u2019s included</div><div class="vget vget-pay" style="padding:0"><ul class="vchecks">' + inc + '</ul></div>'
    + '<div class="dt-sec">Your price</div><div class="dt-kv">' + kv(tname(to) + ' ticket', money(TP(to), 14)) + kv('Your ' + tname(f) + ' ticket', '\u2212 ' + money(TP(f), 14), 'neg') + kv('You pay per ticket', money(d.price, 14), 'tot') + '</div>';
  return dtSheet({ head: 'Ticket details', col: tierCol(to), icon: fIcon({ vip: 'gem', prem: 'crown', ga1: 'users' }[to], 72), badge: tname(to) + ' tier', name: tname(to) + ' \u00b7 ' + ui.area, sub: ui.loc + (lf <= 5 ? ' \u00b7 ' + lf + ' left' : ''),
    price: money(TP(to), 20), per: 'per ticket', body,
    step: dtStep(n, 'data-act="u_tdn" data-t="' + to + '"', 'data-act="u_tup" data-t="' + to + '"', !n, n >= mx, tname(to) + ' tickets'),
    totLabel: 'Upgrade total', tot: money(tot, 18),
    btns: '<button class="btn sec" data-act="u_cmpall" data-f="' + f + '" data-t="' + to + '">Compare tiers</button><button class="btn cta" data-act="sheetx">Done</button>' });
};
SHEETS.uxdet = function () {
  const x = xById(U.xd); if (!x) return '';
  const pl = plan(), lk = selT().filter(t => lacks(t, x.id, pl)), incl = x.scope === 'pt' && !lk.length;
  const cat = x.cat === 'merch' ? 'Merch' : ((XCATS.find(c => c[0] === x.cat) || [])[1] || '');
  const per = x.scope === 'pt' ? 'per ticket' : x.cat === 'parking' ? 'per car' : 'per item';
  const q = x.scope === 'pt' ? xsN(x, lk.length) : (U.xo[x.id] || 0), mx = x.scope === 'pt' ? lk.length : Math.max(0, (x.limit || 0) - (U.owned[x.id] || 0));
  const unit = x.scope === 'pt' ? lk.length : 1, tot = q * x.price;
  const kv = (k, v, cls) => '<div class="sm-k' + (cls ? ' ' + cls : '') + '"><span>' + k + '</span><b>' + v + '</b></div>';
  const body = '<div class="dt-sec">About this add-on</div><p class="dt-p">' + x.d[0] + '</p>'
    + '<div class="dt-sec">Details</div><div class="dt-kv">' + kv('Price', money(x.price, 14) + ' ' + per) + (x.scope === 'pt' ? kv('Applies to', incl ? 'Already on your tickets' : tixW(lk.length)) : kv('Limit', 'Up to ' + x.limit)) + '</div>';
  const step = x.sold || incl ? '' : dtStep(q, x.scope === 'pt' ? 'data-act="u_xpt" data-id="' + x.id + '" data-d="-1"' : 'data-act="u_xdec" data-id="' + x.id + '"', x.scope === 'pt' ? 'data-act="u_xpt" data-id="' + x.id + '" data-d="1"' : 'data-act="u_xinc" data-id="' + x.id + '"', !q, q >= mx, pname(x.id));
  return dtSheet({ head: 'Add-on details', col: (xcol(x.id).match(/--tb:([^;]+);/) || [])[1], icon: XI[x.cat], badge: cat, name: pname(x.id), sub: x.sold ? 'Sold out' : per.charAt(0).toUpperCase() + per.slice(1), price: money(x.price, 20), per, body,
    step, totLabel: 'Add-on total', tot: money(tot, 18), btns: '<button class="btn cta u-full" data-act="sheetx">Done</button>' });
};
SHEETS.ureprice = function () {
  const r = U.rp; if (!r) return '';
  const empty = !totals().nUp && !totals().nEx;
  const trend = r.total !== r.old ? '<span class="u-trend ' + (r.total < r.old ? 'dn' : 'up') + '" aria-hidden="true">' + ic('arrow', 22) + '</span>' : '';
  // a tier sold out while paying (usability review 13 Dec, P0): say it plainly, no green "price decreased", lead back to the other tiers.
  // Paying for what is left (add-ons, or another upgrade in the same cart) stays possible as the second choice.
  const gone = r.removed.filter(a => !a.trimmed);
  if (gone.length) {
    const nm = [...new Set(gone.map(a => tname(a.to)))].join(' and '), tt = totals();
    const rest = !tt.nUp && !tt.nEx ? '' : !tt.nUp ? T('Buy add-ons only', 'شراء الإضافات فقط') + ', ' + money(r.total, 16) : T('Pay for the rest', 'ادفع للباقي') + ', ' + money(r.total, 16);
    return '<div class="drawer u-sheet u3-rp u3-rp--sold">' + sheetHd(nm + T(' sold out', ' نفدت')) + '<div class="db u-sdb" style="padding:0 24px 24px">'
      + '<div class="msg warn u-msg" style="margin:0 0 12px">' + lu('triangle-alert', 18) + '<p>' + T('The last ' + nm + ' tickets sold while you were paying. You haven’t been charged.', 'نفدت مقاعد ' + nm + ' أثناء الدفع. لم يتم خصم أي مبلغ.') + '</p></div>'
      + '<p class="u-p">' + T('Your tickets haven’t changed. You can pick another tier.', 'تذاكرك لم تتغير. يمكنك اختيار فئة أخرى.') + '</p></div>'
      + '<div class="u-foot u-foot--stack"><button class="btn cta" data-act="u_rpback">' + T('Choose another upgrade', 'اختر ترقية أخرى') + '</button>'
      + (rest ? '<button class="btn sec" data-act="u_rpgo">' + rest + '</button>' : '') + '</div></div>';
  }
  return '<div class="drawer u-sheet u3-rp">' + sheetHd(r.removed.some(a => !a.trimmed) ? C('upg.removed.title') : r.removed.length ? 'Your upgrade changed' : C('upg.reprice.title')).replace('<div class="h22">', trend + '<div class="h22">') + '<div class="db u-sdb" style="padding:0 24px 24px">'
    + r.removed.map(a => '<div class="msg warn u-msg" style="margin:0 0 12px">' + lu('triangle-alert', 18) + '<p>' + (a.trimmed ? 'Only ' + left(a.to) + ' ' + tname(a.to) + (left(a.to) === 1 ? ' ticket is' : ' tickets are') + ' left, so your ' + tname(a.to) + ' upgrade was reduced.' : C('upg.removed.body', { name: tname(a.to) + ' upgrade', amount: '' }).replace(/\s*The new total is\s*\.?/, '')) + '</p></div>').join('')
    + (r.total !== r.old ? '<div class="u-reprice"><span>' + T('Was', 'كان') + ' <s>' + money(r.old, 14) + '</s></span><b>' + money(r.total, 22) + '</b><span class="u-delta ' + (r.total < r.old ? 'dn' : 'up') + '">' + (r.total < r.old ? T('Price decreased by', 'انخفض السعر بمقدار') : T('Price increased by', 'ارتفع السعر بمقدار')) + ' ' + money(Math.abs(r.old - r.total), 14) + '</span></div><p class="u-p">' + (r.why === 'disc' ? T('A discount just started, so your total is lower. You haven\u2019t been charged.', 'بدأ خصم من المنظّم أثناء الدفع.') : r.why === 'up' ? T('Prices changed while you were checking out. You haven\u2019t been charged. Confirm the new total to continue.', 'تغيّرت الأسعار أثناء إتمام الدفع.') : '') + ' Confirm to continue.</p>' : '') + '</div>'
    + '<div class="u-foot">' + (empty ? '<button class="btn cta" data-act="u_rpback">' + T('Back to upgrades', 'العودة إلى الترقيات') + '</button>' : '<button class="btn sec" style="width:auto;padding:0 20px" data-act="u_rpback">' + T('Edit', 'تعديل') + '</button><button class="btn cta u-co" data-act="u_rpgo">' + C('upg.reprice.confirm') + ' ' + money(r.total, 16) + '</button>') + '</div></div>';
};
SHEETS.ubusy = function () {
  return '<div class="drawer u-sheet">' + sheetHd(T('High demand right now', 'الضغط مرتفع حاليًا')) + '<div class="db u-sdb" style="padding:0 20px 24px"><p class="u-p">' + C('upg.error.busy') + '</p><p class="u-p sec">' + T('Your selection is saved. You haven\u2019t been charged.', 'مقاعدك محجوزة لبضع دقائق. لم يتم خصم أي مبلغ.') + '</p></div><div class="u-foot"><button class="btn cta" data-act="u_busyretry">' + C('upg.pay.retry') + '</button></div></div>';
};
const FOODI = { snack: [['Snack', 'cookie'], ['Drink', 'cup-soda']], meal: [['Main', 'utensils'], ['Side', 'cookie'], ['Drink', 'cup-soda']] };
SHEETS.uaq = function () {
  const a = U.addons[U.aq]; if (!a) return '';
  const x = xById(a.xid), park = x.cat === 'parking', food = x.cat === 'food', nm = pname(a.xid), qrv = a.qr || 80000 + U.aq * 17, qty = a.qty || 1;
  const cell = (k, v) => '<div><small>' + k + '</small><b>' + v + '</b></div>';
  return '<div class="drawer u-sheet u-fs uq-pass" data-tier="ga1" ' + xcol(x.id) + '><div class="dh"><div><div class="h22">' + (park ? 'Parking pass' : food ? 'Food voucher' : nm + ' pass') + '</div></div>' + bi('close', 'sheetx') + '</div>'
    + '<div class="db u-sdb pq-body">'
    + '<div class="mt-hero pq-hero"><img class="ub-art" src="assets/' + EV().img + '" alt="" width="80" height="80"><div class="mt-ev"><b class="mt-name">' + EV().title + '</b><small>' + EV().dl + ' · ' + EV().time + '</small><small>' + EV().venue + '</small></div></div>'
    + '<div class="pq-card">'
    +   '<div class="pq-band"><div><b>' + nm + '</b><small>' + (food ? (qty === 1 ? '1 voucher' : qty + ' vouchers') : a.scope === 'po' ? 'Per order' : 'On ' + a.seats.map(ltr).join(', ')) + '</small></div></div>'
    +   '<div class="pq-perf pq-perf-top" aria-hidden="true"><i></i><i></i></div>'
    +   '<div class="pq-cap pq-head">' + (park ? 'Show this QR at the parking entrance' : food ? 'Show this QR to the delivery staff at your seat' : 'Show this QR at the entrance') + '</div>'
    +   '<div class="pq-qr"><div class="u-qrbig">' + qrSvg(qrv) + '</div></div>'
    +   '<div class="pq-no">' + ltr(String(qrv) + String(a.order).replace(/D/g, '')) + '</div>'
    +   '<div class="uq-pillw"><span class="uq-pill">Ready to redeem</span></div>'
    +   '<div class="pq-perf" aria-hidden="true"><i></i><i></i></div>'
    +   (food ? '<div class="uq-addr"><div><small>' + (zoned() ? 'Collect at' : 'Delivered to your seat') + '</small><b>' + (zoned() ? (x.id === 'meal' ? 'Any food court' : 'Any kiosk') : (a.seats || []).map(ltr).join('<br>')) + '</b></div><span class="uq-dir uq-map" aria-hidden="true">' + lu(zoned() ? 'utensils' : 'armchair', 22) + '</span></div>' : '') + (park ? '<div class="uq-addr"><div><small>Parking address</small><b>' + EV().venue.split(',')[0] + ', Parking P2<br>Riyadh, Saudi Arabia</b></div><button class="uq-dir" data-act="tabtoast" data-m="Get directions" aria-label="Get directions">' + lu('diamond-turn-right', 22) + '</button></div>' : '')
    +   '<div class="pq-two">' + (park ? cell('Parking slot', 'C-12') : food ? cell('Vouchers', N(qty)) : cell('Order', ltr(a.order))) + cell('Price paid', money(x.price * qty, 14)) + '</div>'
    +   (food ? '<div class="pq-perf pq-perf-inc" aria-hidden="true"><i></i><i></i></div><div class="pq-incl">' + (zoned() ? 'Includes for each ticket' : 'Includes at each seat') + '</div><ul class="pq-inc">' + (FOODI[x.id] || []).map(i => '<li><span class="pq-ii">' + luP(i[1], 18) + '</span><span class="pq-it">' + i[0] + '</span></li>').join('') + '</ul>' : '')
    + '</div>'
    + '<button class="uq-sum uq-sum2" data-act="u_ordsum" data-id="' + a.order + '">' + lu('receipt-text', 22) + '<span><b>Order and invoice</b><small>Order <bdi dir="ltr">' + a.order + '</bdi></small></span>' + lu('chevron-right', 18) + '</button>'
    + '</div>' + '' + '</div>';
};
// replaced ticket: the small ticket card in a disabled state, no QR (it no longer works)
function repSheet(t) {
  return '<div class="drawer u-sheet u-fs" data-tier="' + t.tier + '"><div class="dh"><div><div class="h22">Replaced ticket</div></div>' + bi('close', 'sheetx') + '</div>'
    + '<div class="db u-sdb pq-body">'
    + '<div class="mt-hero pq-hero"><img class="ub-art" src="assets/' + EV().img + '" alt="" width="80" height="80"><div class="mt-ev"><b class="mt-name">' + EV().title + '</b><small>' + EV().dl + ' · ' + EV().time + '</small><small>' + EV().venue + '</small></div></div>'
    + '<div class="pq-repw">' + tcard(t) + '</div>'
    + '<div class="pq-note"><span class="pq-ni" aria-hidden="true">' + lu('info', 18) + '</span><div><b>This ticket was replaced</b><p>Replaced by your upgrade to ' + tname(t.to || 'prem') + '. Its QR no longer works.</p></div></div>'
    + '<button class="uq-sum uq-sum2" data-act="u_origsum">' + lu('receipt-text', 22) + '<span><b>Order and invoice</b><small>Order <bdi dir="ltr">' + EV().order + '</bdi></small></span>' + lu('chevron-right', 18) + '</button>'
    + '</div></div>';
}
// Wristband pass: same pass as a ticket (header, big QR, details), one per ticket that came with a wristband package
SHEETS.uwb = function () {
  const t = tk(U.qrSel); if (!t || t.ev === undefined) return '';
  const o = OEV[t.ev], i = o.tickets.findIndex(x => x.id === t.id), k = i - cardCount(o), name = bandOf(t) || 'Unlimited rides';
  const day = (t.ns && t.ns.date) ? t.ns.date + ' ' + new Date().getFullYear() : o.date.split(' · ')[0];
  return '<div class="drawer u-sheet u-fs" data-tier="prem"><div class="dh"><div><div class="h22">Your wristband</div></div>' + bi('close', 'sheetx') + '</div>'
    + '<div class="db u-sdb pq-body">'
    + '<div class="mt-hero pq-hero"><img class="ub-art" src="assets/' + o.img + '" alt="" width="80" height="80"><div class="mt-ev"><b class="mt-name">' + o.name + '</b><small>' + o.date + '</small><small>' + o.venue + '</small></div></div>'
    + '<div class="pq-card">'
    +   '<div class="pq-band"><div><b>Wristband</b><small>' + name + '</small></div></div>'
    +   '<div class="pq-perf pq-perf-top" aria-hidden="true"><i></i><i></i></div>'
    +   '<div class="pq-cap pq-head">Show this QR at the venue counter to collect your wristband</div>'
    +   '<div class="pq-qr"><div class="u-qrbig">' + qrSvg(t.qr + 7) + '</div></div>'
    +   '<div class="pq-no">' + ltr('WBK-W' + String(t.qr).slice(-5)) + '</div>'
    +   '<div class="pq-perf" aria-hidden="true"><i></i><i></i></div>'
    +   '<div class="pq-two"><div><small>Collect at</small><b>Venue counter</b></div><div><small>Before</small><b>11:00 PM</b></div></div>'
    +   '<div class="pq-two"><div><small>Valid on</small><b>' + day + '</b></div><div><small>Ticket</small><b>' + ltr(t.num) + '</b></div></div>'
    + '</div>'
    + '<div class="pq-note"><span class="pq-ni" aria-hidden="true">' + lu('info', 18) + '</span><div><b>This QR is only for collecting your wristband</b><p>Show it once at the venue counter. It will not get you through the gate. For entry, use the QR on your ticket.</p></div></div>'
    + '</div></div>';
};

// ---------- Send tickets ----------
// Select tickets -> via link or via email -> confirm. Ownership of the tickets moves to the receiver, together with any linked Tap & Play card or wristband.
let SND = { src: 'ev', ev: 0, ids: [], via: '', email: '', name: '', clear: false, off: {} };   // off: ticket id -> its card stays with the sender
const sndSrc = () => SND.src === 'ev' ? (OEV[SND.ev] || OEV[0]).tickets : U.tickets.filter(t => !t.rep && (t.kind === 'primary' || S.screen === 'rsel'));   // the Resell picker also shows tickets bought on resell, and why they can't be listed
const sndOk = t => !isCI(t) && !rsListed(t.id) && !(S.screen === 'rsel' && rsWhy(t));   // a checked-in ticket has been used at the gate, and a listed one is up for resale: neither can be sent (or listed again)
// Why one ticket can't be resold: 'gift', 'resale' (bought on resell), 'refund' (requested), or ''. The sidebar's This ticket gives the reason to the booking's last ticket, or to all of them (js/resale-setup.js, who)
const rsBook = t => { const o = OEV.find(o => o.tickets.includes(t)); return o ? o.tickets : U.tickets.filter(x => !x.rep); };
const rsWhy = t => { if (t.gift) return 'gift'; if (t.kind === 'resale') return 'resale'; const c = window.rsxCfg ? rsxCfg() : {}; if (!c.why || c.why === 'ev') return ''; const b = rsBook(t); return c.who === 'all' || b[b.length - 1] === t ? c.why : ''; };
const RS_WHYTX = { gift: 'Gift from the organiser', resale: 'Bought on resell', refund: 'Refund requested' };
window.RS_BOOKN = () => (S.screen === 'uev' || (SND.src === 'ev' && S.screen === 'rsel') ? (OEV[S.screen === 'uev' ? U.ev : SND.ev] || OEV[0]).tickets : U.tickets.filter(t => !t.rep)).length;
// a ticket that can't be resold can't be on sale either: when the sidebar gives it a reason, it leaves its listing and the selection
window.RS_FIX = () => { U.rlist = (U.rlist || []).map(l => Object.assign({}, l, { ids: l.ids.filter(i => { const t = tk(i); return t && !rsWhy(t); }) })).filter(l => l.ids.length); SND.ids = SND.ids.filter(i => { const t = tk(i); return t && !rsWhy(t); }); };
const sndSel = () => sndSrc().filter(t => sndOk(t) && SND.ids.includes(t.id));
const sndGroup = t => t.tn || tname(t.tier);
// Sending the card is optional (on by default). The Cashless booking keeps its send flow as it was: no switch, the card always goes.
const tpOn = () => !xWhite();
const cardOptional = () => U.cardSend !== 'included';   // sidebar: may the sender hold the card back, or does it always go
const sndCard = t => (cardOptional() && SND.off && SND.off[t.id] ? '' : cardOf(t));   // the card that goes with this ticket
const sndKept = t => (cardOptional() && SND.off && SND.off[t.id] ? cardOf(t) : '');   // the card that stays with the sender
const tpCards = n => (n === 1 ? 'card' : 'cards');
const tpTheCards = n => (n === 1 ? 'the Tap &amp; Play card' : 'the Tap &amp; Play cards');
const tpKeptNote = kept => (kept.length ? (kept.length === 1 ? 'Your Tap &amp; Play card ' : 'Your Tap &amp; Play cards ') + kept.map(c => ltr('•••• ' + c)).join(', ') + (kept.length === 1 ? ' stays' : ' stay') + ' with you.' : '');
const tpHint = off => (off ? 'The card stays with you' : 'The card goes with this ticket');
// Choose tickets to send: the card under its ticket, with an on / off switch once the ticket is selected
function tpPick(t, ok, on) {
  const c = cardOf(t), off = on && !!sndKept(t);
  return '<div class="us-pk tps-pk' + (off ? ' off' : '') + '" data-tier="' + t.tier + '" data-id="' + t.id + '">'
    + '<div class="tps-pk-top"' + (ok ? ' data-act="u_spick" data-id="' + t.id + '"' : '') + '>' + tpThumb('', c) + tpText(c, 1) + (on && cardOptional() ? '' : '<span class="us-inc">Included</span>') + '</div>'
    + (on && cardOptional() ? '<button type="button" class="tps-sw" role="switch" aria-checked="' + !off + '" data-act="u_scard" data-id="' + t.id + '" aria-label="Send card with this ticket, Tap and Play card ending ' + c + '" aria-describedby="tpsh-' + t.id + '"><span class="tps-sw-tx"><b>Send card with this ticket</b><small id="tpsh-' + t.id + '">' + tpHint(off) + '</small></span><span class="tps-tr" aria-hidden="true"><i></i></span></button>' : '')
    + '</div>';
}
const sndSummary = ts => {
  const c = ts.filter(t => sndCard(t)).length, b = ts.filter(t => bandOf(t)).length;
  return tixW(ts.length) + (c ? ' + ' + c + (c === 1 ? ' card' : ' cards') : '') + (b ? ' + ' + b + (b === 1 ? ' wristband' : ' wristbands') : '');
};
const sndOwn = ts => {
  const c = ts.filter(t => sndCard(t)).length, kept = ts.map(sndKept).filter(Boolean), b = ts.filter(t => bandOf(t)).length;
  const extra = (c ? (c === 1 ? 'the linked Tap & Play card' : 'the ' + c + ' linked Tap & Play cards') : '') + (c && b ? ' and ' : '') + (b ? (b === 1 ? 'the linked wristband' : 'the ' + b + ' linked wristbands') : '');
  return 'Ownership of ' + (ts.length === 1 ? 'this ticket' : 'these tickets') + (extra ? ' and ' + extra : '') + ' moves to the receiver. You will not be able to use ' + (extra || ts.length > 1 ? 'them' : 'it') + ' after sending.' + (kept.length ? ' ' + tpKeptNote(kept) : '');
};
// Nothing left to pick because the tickets are listed for resell (the Resell and Send pickers): say so, with each listing to open and remove. Once a listing is removed its tickets can be picked again
const rsMk = l => (l.mk && window.RLISTS ? RLISTS.market().find(x => x.id === l.mk && x.sold) : null);   // the two-phone demo: somebody bought it
const rsSold = l => !!(l.sold || rsMk(l));   // l.sold: the sidebar's Your listing switch (js/resale-setup.js)
// the sidebar's Resell status switch (js/resale-setup.js). Not listed: no listings. Listed / Resold: the tickets listed so far, or every ticket in the open booking when none is, one listing per ticket type
window.RS_SET = v => {
  if (v === 'none') U.rlist = [];
  else { if (!(U.rlist || []).length) { const inEv = S.screen === 'uev' || (SND.src === 'ev' && ['rsel', 'rprice', 'rrev', 'rproc', 'rdone', 'ssel'].includes(S.screen)), all = (inEv ? (OEV[U.ev] || OEV[0]).tickets : U.tickets.filter(t => !t.rep)).filter(t => !isCI(t) && !rsWhy(t));
      U.rlist = [...new Set(all.map(sndGroup))].map(g => ({ ids: all.filter(t => sndGroup(t) === g).map(t => t.id), p: 'same', at: Date.now() })); }
    U.rlist.forEach(l => { if (v === 'sold') l.sold = 1; else delete l.sold; }); }
  SND.ids = []; if (['rprice', 'rrev', 'rproc', 'rdone'].includes(S.screen)) { clearTimeout(window.__st); S.screen = 'rsel'; }   // half way through listing: back to the picker, which shows the new state
  if (['rmanage', 'swhy', 'uqr'].includes(S.sheet)) S.sheet = null;
  save(); draw();
};
window.RS_SOLDMAP = () => { const s = {}; (U.rlist || []).filter(l => l.sold).forEach(l => l.ids.forEach(id => { const t = tk(id); if (t) s[id] = { each: rsEach(t, l.p) }; })); return s; };   // ticket id -> its sale
function pickListed(all0) {
  const rs = S.screen === 'rsel', on = all0.filter(t => rsListed(t.id)), n = on.length, rest = all0.length - n, ls = (U.rlist || []).filter(l => on.some(t => l.ids.includes(t.id))), sold = ls.every(rsSold);
  const one = n === 1, listed = (one ? '1 ticket is' : n + ' tickets are') + ' listed for resell';
  const some = !sold && ls.some(rsSold);   // part of them sold
  const title = !rs ? 'No tickets to send' : rest || some ? 'No tickets left to resell' : sold ? (one ? 'Your ticket is sold' : 'All your tickets are sold') : one ? 'Your ticket is listed' : 'All your tickets are listed';
  const text = sold ? 'There is nothing left to ' + (rs ? 'resell' : 'send') + ' in this booking.'
    : some && !rest ? 'Some are sold. The rest are still listed.' + (rs ? '' : ' Remove a listing to send a ticket.')
    : rest ? listed + '. ' + (rs && all0.some(t => !rsListed(t.id) && !isCI(t)) ? (rest === 1 ? 'The other' : 'The others') + ' can’t be resold.' : (rest === 1 ? 'The other is' : 'The others are') + ' checked in.') + (rs ? '' : ' Remove a listing to send a ticket.')
    : rs ? 'We’ll tell you when ' + (one ? 'it sells' : 'they sell') + '. You can remove ' + (ls.length === 1 ? 'the' : 'a') + ' listing any time before that.'
    : 'Your ' + (one ? 'ticket is' : n + ' tickets are') + ' listed for resell. Remove ' + (one ? 'the listing to send it.' : (ls.length === 1 ? 'the' : 'a') + ' listing to send a ticket.');
  return '<div class="us-empty"><span class="us-empty-ic" aria-hidden="true">' + ic('tresale', 32) + '</span><h2>' + title + '</h2><p>' + text + '</p></div>' + pickRows(all0);
}
// Some of the tickets are listed: the picker still offers the others, says how many are listed, and shows the listings under them
function pickSome(all0, left, types) {
  const rs = S.screen === 'rsel';
  return rsLine(all0) + '. You can still ' + (rs ? 'list ' : 'send ') + left + '.' + (rs && types > 1 ? ' One ticket type per listing.' : '');
}
// "2 of 3 tickets are listed for resell", "1 of 3 tickets is sold, 2 are listed"; '' while nothing is listed or sold
function rsLine(all) {
  const on = all.filter(t => rsListed(t.id)), sd = on.filter(t => rsSold(rsOf(t.id))).length, ls = on.length - sd, be = k => (k === 1 ? ' is ' : ' are '), of = k => (all.length === 1 ? 'Your ticket' : k + ' of ' + all.length + ' tickets') + be(k);
  return sd ? of(sd) + 'sold' + (ls ? ', ' + ls + be(ls) + 'listed' : '') : ls ? of(ls) + 'listed for resell' : '';
}
// the same line for the Resell tickets row on the tickets page (js/resale-setup.js mt2More); counts the tickets the picker counts
window.RS_LINE = ids => rsLine(ids.map(tk).filter(t => t && !t.rep));
// Your listings: one row per listing, tap to keep or remove it
function pickRows(all0) {
  const on = all0.filter(t => rsListed(t.id)), ls = (U.rlist || []).filter(l => on.some(t => l.ids.includes(t.id)));
  const row = l => { const ts = on.filter(t => l.ids.includes(t.id)), t = ts[0], k = ts.length, sd = rsSold(l), each = money(rsEach(t, l.p), 12) + (k > 1 ? ' each' : '');
    const inner = '<div class="more-ic">' + ic(sd ? 'check' : 'tresale', 24) + '</div><div class="rowtxt"><b>' + sndGroup(t) + (k > 1 ? ' · ' + tixW(k) : ' ' + ltr('***' + t.num.slice(-6))) + '</b><small>' + (sd ? 'Sold · You earned ' + money(rsEach(t, l.p) * k, 12) : each + ' · Waiting for a buyer') + '</small></div>';
    return sd ? '<div class="li-row">' + inner + '</div>' : '<button class="li-row" data-act="u_rmanage" data-id="' + t.id + '">' + inner + '<span class="u-sr">Manage listing</span>' + ic('chevR', 16) + '</button>'; };
  return '<div class="us-lst"><div class="h18">' + (ls.every(rsSold) ? 'Sold on resell' : ls.some(rsSold) ? 'Listed and sold' : 'Listed for resell') + '</div><div class="moreacts">' + ls.map(row).join('<div class="divider"></div>') + '</div></div>';
}
SHEETS.ssel = function () {
  const all0 = sndSrc(), ts = all0.filter(sndOk), okTs = ts, n = sndSel().length, chosen = sndSel(), used = all0.filter(isCI).length;
  const no = S.screen === 'rsel' ? all0.filter(t => !isCI(t) && !rsListed(t.id) && rsWhy(t)) : [], min = !!(window.rsxCfg && rsxCfg().min);   // tickets that can't be resold, and Minimum effort: the app does not know why
  const card = t => {
    const ok = sndOk(t), on = ok && SND.ids.includes(t.id), icon = { vip: 'gem', prem: 'crown', ga1: 'users' }[t.tier], c = cardOf(t), b = bandOf(t), why = !ok && no.includes(t) ? rsWhy(t) : '';
    const whyTx = why ? (min ? 'See possible reasons' : RS_WHYTX[why]) : '';
    if (xWhite()) return why ? xPick(t, ok, on).replace('<b>Checked in</b><small>Can’t be sent</small>', '<b>Can’t be resold</b><small>' + (min ? 'It’s still valid for entry' : whyTx) + '</small>').replace('Checked in, cannot be sent', 'Can’t be resold. ' + whyTx) : xPick(t, ok, on);
    const cell = (k, v) => '<div><b>' + ltr(v) + '</b><small>' + k + '</small></div>';
    return '<div class="tp-card us-card' + (on ? ' on' : '') + (ok ? '' : ' dis') + '" data-tier="' + t.tier + '" ' + (ok ? 'role="checkbox" aria-checked="' + on + '" tabindex="0" data-act="u_spick" data-id="' + t.id + '"' : why ? 'role="group"' : 'aria-disabled="true"') + ' aria-label="' + tLabel(t) + (ok ? '' : why ? '. Can’t be resold. ' + (min ? '' : whyTx) : '. Checked in, cannot be sent') + '">'
      + '<div class="tp-band"><b>' + tpName(t, sndGroup(t)) + '</b><span class="tp-no"><span class="nolbl">No. </span>***' + ltr(t.num.slice(-6)) + '</span></div>'
      + '<div class="tp-grid' + (nsOf(t) && !nsOf(t).fcfs ? ' two' : '') + '">' + (nsOf(t) ? (nsOf(t).fcfs ? cell('Entry gate', nsOf(t).gate) + cell('Inner gate', nsOf(t).inner) + cell(...blkOf(t)) : cell('Entry gate', nsOf(t).gate) + cell('Admits', '1')) : cell('Block', t.seat.blk) + cell('Row', t.seat.row) + cell('Seat', t.seat.seat)) + '</div>'
      + '<div class="tp-cut" aria-hidden="true"><i></i><i></i></div>'
      + '<div class="tp-ft">' + (why ? '' : '<span class="tp-price">' + money(t.paid, 18) + '</span>') + (why ? '<span class="us-why">' + whyTx + '</span><button class="us-whyb" data-act="u_rwhy" data-k="' + why + '" aria-label="Why this ticket can’t be resold">' + lu('info', 20) + '</button>' : !ok ? '<span class="us-why">Checked in · can’t be sent</span>' : '<span class="btn sm sec tp-qr us-cta' + (on ? ' on' : '') + '" aria-hidden="true"><span class="us-ico"><i class="pl">' + lu('plus', 20) + '</i><i class="ck">' + lu('check', 20) + '</i></span><span class="us-lbl"><span class="a">Select</span><span class="b">Selected</span></span></span>') + '</div>'
      + '</div>'
      + (c ? tpPick(t, ok, on) : b ? '<div class="us-pk" data-tier="' + t.tier + '" role="button" tabindex="-1" data-act="u_spick" data-id="' + t.id + '">' + '<span class="sm-tile uc-art tp-lc-ic" aria-hidden="true">' + wbIc(24) + '</span><span class="tp-lc-tx"><b>Wristband</b><small>' + b + '</small></span>' + '<span class="us-inc">Included</span>' + '</div>' : '');
  };
  const lcStrip = t => { const c = cardOf(t), b = bandOf(t); if (!c && !b) return ''; return '<div class="tp-lc" role="button" tabindex="0" data-act="u_spick" data-id="' + t.id + '" aria-label="' + (c ? 'Tap and Play card' : 'Wristband') + ' goes with this ticket"><span class="sm-tile uc-art prem tp-lc-ic" aria-hidden="true">' + (c ? ic('card24', 24) : wbIc(24)) + '</span><span class="tp-lc-tx"><b>' + (c ? 'Tap &amp; Play card' : 'Wristband') + '</b><small>' + (c ? '•••• ' + c : bandOf(t)) + ' · Included with this ticket</small></span></div>'; };
  const withLinked = t => { const s = lcStrip(t); return s ? '<div class="tp-grp">' + card(t) + s + '</div>' : card(t); };
  const names = [...new Set(ts.map(sndGroup))], part = all0.some(t => rsListed(t.id));
  const g = names.map(nm => {
    const list = ts.filter(t => sndGroup(t) === nm), okl = list.filter(sndOk), all = okl.length && okl.every(t => SND.ids.includes(t.id));
    return '<div class="us-g"><div class="ts-gh"><span class="ts-tier" data-tier="ga1"><i></i>' + nm + '</span><span class="ts-n">' + tixW(list.length) + '</span>' + (okl.length ? '<button class="ud-link" data-act="u_sgrp" data-g="' + nm + '">' + (all ? 'Cancel' : 'Select all') + '</button>' : '') + '</div>' + list.map(card).join('') + '</div>';
  }).join('');
  // after the ones to pick: the tickets that can't be resold, each with its reason and an i button that says more
  const cant = no.length ? '<div class="us-g us-no"><div class="ts-gh"><span class="ts-tier">Can’t be resold</span><span class="ts-n">' + tixW(no.length) + '</span></div>' + no.map(card).join('') + '</div>' : '';
  if (!ts.length) return '<div class="drawer u-sheet u-fs us-sheet u-page"><div class="dh uph">' + bi('back', 'sheetx') + '<div class="uph-t"><div class="h22">Choose tickets to send</div></div><span class="uph-sp"></span></div><div class="db u-sdb us-body">' + (all0.some(t => rsListed(t.id)) ? pickListed(all0) + cant : cant ? '<div class="us-empty"><span class="us-empty-ic" aria-hidden="true">' + ic('tresale', 32) + '</span><h2>No tickets to resell</h2><p>' + (!min && no.every(t => rsWhy(t) === 'refund') ? 'You can’t resell while your refund request is open.' : no.length === 1 ? 'Your ticket can’t be resold. It’s still valid for entry.' : 'Your tickets can’t be resold. They’re still valid for entry.') + '</p></div>' + cant : '<div class="us-empty"><span class="us-empty-ic" aria-hidden="true">' + (S.screen === 'rsel' ? ic('tresale', 32) : lu('forward', 32)) + '</span><h2>No tickets to send</h2><p>' + (used ? (used === 1 ? 'Your ticket has' : 'Your ' + used + ' tickets have') + ' already been checked in. Tickets that have been used at the gate can’t be ' + (S.screen === 'rsel' ? 'resold' : 'sent') + '.' : 'All your tickets have already been sent or can’t be transferred.') + '</p></div>') + '</div><div class="u-foot us-foot2"><button class="btn u-full" data-act="back">Close</button></div></div>';
  return '<div class="drawer u-sheet u-fs us-sheet u-page"><div class="dh uph">' + bi('back', 'sheetx') + '<div class="uph-t"><div class="h22">Choose tickets to send</div></div><span class="uph-sp"></span></div><div class="db u-sdb us-body"><p class="us-sub">' + (part ? pickSome(all0, ts.length, names.length) : 'Showing ' + ts.length + (ts.length === 1 ? ' ticket' : ' tickets') + ' you can send') + '</p>' + g + cant + (part ? pickRows(all0) : '') + '</div>'
    + (n ? '<div class="u-foot us-foot2"><div class="us-fs"><b>' + sndSummary(chosen) + '</b>' + (k => (k ? '<small class="tps-keep">' + k + ' ' + tpCards(k) + (k === 1 ? ' stays' : ' stay') + ' with you</small>' : ''))(chosen.filter(sndKept).length) + '</div><button class="btn cta u-full" data-act="u_scont">Continue</button></div>'
      : '<div class="u-foot us-foot2"><button class="btn cta u-full" data-act="u_scont" disabled>Select tickets to continue</button></div>') + '</div>';
};
SHEETS.swhy = function () {
  const ts = sndSel();
  return '<div class="drawer"><div class="dh"><div><div class="h22">Send tickets</div><small>' + sndSummary(ts) + (ts.some(sndKept) ? ' · ' + ts.filter(sndKept).length + ' ' + tpCards(ts.filter(sndKept).length) + (ts.filter(sndKept).length === 1 ? ' stays' : ' stay') + ' with you' : '') + '</small></div>' + bi('close', 'sheetx') + '</div><div class="db" style="padding:0 20px 34px"><p class="fq">How would you like to send them?</p>'
    + '<button class="fopt" data-act="u_svia" data-k="link"><span>' + FI.link + 'Via link</span>' + ic('chevR', 16) + '</button>'
    + '<button class="fopt" data-act="u_svia" data-k="email"><span>' + FI.mail + 'Via Email</span>' + ic('chevR', 16) + '</button>'
    + '</div></div>';
};
SHEETS.scontacts = function () {
  return SHEETS.fcontacts().replace(/data-act="fpick"/g, 'data-act="u_spickc"');
};
const sndInfo = ts => ts.map(t => ({ t, c: sndCard(t), b: bandOf(t), kc: sndKept(t) }));   // taken before the tickets leave the booking
const sndLines = list => list.map(({ t, c, b }) => {
  // one row for the ticket, and a second row for the linked Tap & Play card or wristband that goes with it
  const row = (tile, t1, t2) => '<div class="line os"><div class="ctn"><div>' + tile + '</div><div class="tx"><div>' + t1 + '</div>' + (t2 ? '<div>' + t2 + '</div>' : '') + '</div></div></div>';
  return row(tierTile(t.tier), sndGroup(t) + ' ' + ltr('***' + t.num.slice(-6)), 'Ticket')
    + (c ? row('<span class="sm-tile uc-art sn-link" aria-hidden="true">' + ic('card24', 22) + '</span>', 'Tap &amp; Play card', ltr('•••• ' + c)) : b ? row('<span class="sm-tile uc-art sn-link" aria-hidden="true">' + wbIc(22) + '</span>', 'Wristband', typeof b === 'string' ? b : '') : '');
}).join('');
const SND_FORM = { ids: ['siem', 'sinm'], st: () => SND };   // required fields: see reqTo in family.js
SCREENS.sinv = function () {
  const ts = sndSel(), ok = /\S+@\S+\.\S+/.test(SND.email) && SND.name.trim() && SND.agree;
  const chips = SND.clear ? '' : '<div class="frec"><div class="frh"><b>Recently used</b><button data-act="u_sclear">Clear</button></div><div class="frl">' + FREC.map((r, i) => '<button data-act="u_srec" data-i="' + i + '">' + fAvN(r[1], FCOL[i % 5], 1) + '<small>' + r[0] + '</small></button>').join('') + '</div></div>';
  return hdr({ lead: 'back', title: 'Send via email' }) + '<div class="body pb" style="padding-top:0"><div class="ffrm">' + chips
    + reqField(SND_FORM, 0, '<div class="frw"><label class="fin"><small>Email</small><input id="siem"' + reqAria(SND_FORM, 0) + ' type="email" inputmode="email" autocomplete="off" value="' + SND.email + '" placeholder="name@example.com"><button class="fx" data-act="u_sclearem" aria-label="Clear email">' + FI.x + '</button></label><button class="fcont" data-act="u_scontacts" aria-label="Choose from contacts">' + FI.contact + '</button></div>')
    + reqField(SND_FORM, 1, '<label class="fin"><small>Full name</small><input id="sinm"' + reqAria(SND_FORM, 1) + ' type="text" autocomplete="off" value="' + SND.name + '" placeholder="Full name"></label>')
    + (tpOn() && ts.length ? '<div class="tps-sum">' + sxTickets(sndInfo(ts)) + '</div>' : '')   // what is going: each ticket, and its card when one goes with it
    + '<button type="button" class="sx-agree' + (SND.agree ? ' on' : '') + '" id="sxAgree" role="checkbox" aria-checked="' + !!SND.agree + '" data-act="u_sagree"><span class="sx-agree-ic" aria-hidden="true">!</span><span class="sx-agree-t">Selling tickets outside webook will result in account suspension and ticket cancellation without refund.</span><span class="sx-agree-ck"><i aria-hidden="true">' + lu('check', 14) + '</i>I understand and agree</span></button>'
    + '<div class="fwarn"><b>Ownership moves to them</b><small>' + sndOwn(ts) + '</small></div></div></div>'
    + '<div class="fslw"><p>By sliding you confirm the transfer of ownership</p><div class="fslide' + (ok ? ' ready' : '') + '" id="fsl" role="button" tabindex="0" data-act="u_sslide" aria-label="Slide to send"><span class="fk">' + FI.fwd + '</span><b>Slide to Send</b></div></div>';
};
const sStatus = (title, sub, top, body, dock) => hdr({ lead: 'close', title: '' }) + '<div class="body pb" style="padding-top:0"><div class="fst">' + top + '<h1>' + title + '</h1><p>' + sub + '</p>' + zig() + '</div>' + body + '</div>' + dock;
const sCheck = '<div class="fchk"><svg width="34" height="29" viewBox="0 0 34 29" fill="none" aria-hidden="true"><path d="M3 15.500 12.500 25 31 4" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
// a link that nobody has claimed yet has no person to show: a link icon stands in for the avatar
const linkAv = () => '<span class="fav big" style="background:var(--bg-transparent-10);color:var(--content-primary);display:grid;place-items:center">' + FI.link + '</span>';
const sWho = () => '<div class="fsum"><div class="fmt">' + (SND.name ? fAvN(SND.name, FCOL[0], 1) : linkAv()) + '<div class="fmn"><b>' + (SND.name || 'Anyone with the link') + '</b><small>' + (SND.email || 'Link valid for 24 hours') + '</small></div></div></div>';
// the tickets stay listed on the status screens even after they have left the booking
let SND_SENT = [];
SCREENS.sproc = function () {
  const nc = tpOn() ? sndSel().filter(t => sndCard(t)).length : 0;
  return sStatus('Sending tickets' + (nc ? ' and ' + tpCards(nc) : ''), 'Ownership moves to ' + (SND.name.split(' ')[0] || 'the receiver') + ' as soon as the transfer finishes.', '<div class="fspin" aria-hidden="true"></div>', sxTickets(sndInfo(sndSel())) + sxWho(), '<div class="dock"><button class="btn sec" data-act="u_scancel">Cancel</button></div>');
};
// Tickets sent / Your link is ready: one layout for both (check, big title, event + tickets card, who or link card, note, CTAs)
const sxHelp = '<button class="bi" data-act="u_shelp" aria-label="Help">' + luP('help', 22) + '</button>';
const sxOk = '<div class="fchk sx-ok" aria-hidden="true"><svg width="36" height="30" viewBox="0 0 34 29" fill="none"><path d="M3 15.500 12.500 25 31 4" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
const sxEvent = () => { if (SND.src === 'ev' && OEV[SND.ev]) { const o = OEV[SND.ev]; return { name: o.name, loc: o.venue, img: o.img }; } return { name: EVT(), loc: EV().city, img: EV().img }; };
const sxTickets = (list, evOpt) => { const ev = evOpt || sxEvent(), n = (list || SND_SENT).length;
  const sub = t => nsOf(t) ? 'Entry gate ' + ltr(nsOf(t).gate) + ' · Admits 1' : 'Block ' + ltr(t.seat.blk) + ' · Row ' + ltr(t.seat.row) + ' · Seat ' + ltr(t.seat.seat);
  const row = (tile, t1, t2, price, cls) => '<div class="sx-row' + (cls || '') + '"><span class="sx-rt">' + tile + '</span><div class="sx-rx"><b>' + t1 + '</b><small>' + t2 + '</small></div>' + (price ? '<span class="sx-rp">' + price + '</span>' : '') + '</div>';
  const nc = tpOn() ? (list || SND_SENT).filter(x => x.c).length : 0;
  return '<div class="sx-card"><div class="sx-ev"><img src="assets/' + ev.img + '" alt="" width="52" height="52"><div><b>' + ev.name + '</b><small>' + ev.loc + '</small></div></div>'
    + '<div class="sx-h">' + n + (n === 1 ? ' ticket' : ' tickets') + (nc ? ' and ' + nc + (nc === 1 ? ' card' : ' cards') : '') + '</div>'
    + (list || SND_SENT).map(({ t, c, b, kc }) => row(tierTile(t.tier), sndGroup(t) + ' ' + ltr('***' + t.num.slice(-6)), sub(t), '')
      + (c ? row(tpThumb('tps-th--sx', c), 'Tap &amp; Play card ' + ltr('(' + c + ')'), '', '', ' tps-sxrow') : kc ? '' : b ? row('<span class="sm-tile uc-art sn-link" aria-hidden="true">' + wbIc(22) + '</span>', 'Wristband', typeof b === 'string' ? b : '', '') : '')).join('') + '</div>'; };
const sxWho = () => '<div class="sx-card"><div class="sx-h">Sent to</div><div class="sx-who">' + (SND.name ? fAvN(SND.name, FCOL[0], 1) : linkAv()) + '<div><b>' + (SND.name || 'Anyone with the link') + '</b><small>' + (SND.email || 'Link valid for 24 hours') + '</small></div></div></div>';
const sxScreen = (title, sub, body, note, cta) => hdr({ lead: 'close', title: '', trailHtml: sxHelp }) + '<div class="body pb sx" style="padding-top:0">' + sxOk + '<h1 class="sx-t">' + title + '</h1><p class="sx-s">' + sub + '</p>' + body + '<p class="sx-n">' + note + '</p></div>' + cta;
SCREENS.ssent = function () {
  const first = SND.name.split(' ')[0] || 'the receiver';
  const who = sxWho(), nc = tpOn() ? SND_SENT.filter(x => x.c).length : 0, kept = SND_SENT.map(x => x.kc).filter(Boolean);
  return sxScreen('Tickets' + (nc ? ' and ' + tpCards(nc) : '') + ' sent', (SND.name || 'The receiver') + ' needs to accept', sxTickets() + who, 'You’ll still see ' + (SND_SENT.length === 1 ? 'this ticket' : 'these tickets') + ' in your account as pending, and you can cancel anytime before ' + (SND_SENT.length === 1 ? 'it is' : 'they are') + ' approved.' + (kept.length ? ' ' + tpKeptNote(kept) : ''),
    '<div class="dock sx-dock"><button class="btn wh" data-act="u_sinform" data-n="' + first + '">Inform ' + first + '</button><button class="btn tert" data-act="u_sdone">Back to booking</button></div>');
};
SCREENS.slinkgen = function () {
  const nc = tpOn() ? sndSel().filter(t => sndCard(t)).length : 0, kept = sndSel().map(sndKept).filter(Boolean);
  return sStatus('Generating link', 'Once you share it, the receiver can claim the tickets' + (nc ? ' and ' + tpTheCards(nc) : '') + '.', '<div class="fspin" aria-hidden="true"></div>', '<p class="fnote" style="margin-top:20px">Ownership of the tickets' + (sndSel().some(t => sndCard(t) || bandOf(t)) ? ' and their linked card or wristband' : '') + ' moves to whoever opens the link first.' + (kept.length ? ' ' + tpKeptNote(kept) : '') + '</p>', '<div class="dock"><button class="btn sec" data-act="u_scancel">Cancel</button></div>');
};
const SLINK = 'https://webook.com/t/7Js&hs';
SCREENS.slink = function () {
  const n = SND_SENT.length, nc = tpOn() ? SND_SENT.filter(x => x.c).length : 0, kept = SND_SENT.map(x => x.kc).filter(Boolean);
  const link = '<div class="sx-card sx-lk"><div class="sx-exp">This link will expire in 24 hours</div>'
    + '<div class="sx-air"><span class="sx-air-ic">' + FI.share + '</span><div><b>Share via AirDrop</b><small>Tap share and hold your devices near each other</small></div></div>'
    + '<button class="flu sx-url" data-act="u_scopy">' + SLINK + FI.copy + '</button>'
    + '<div class="sx-warn"><span class="sx-warn-ic">' + lu('triangle-alert', 18) + '</span><p>Anyone who opens this link can claim your tickets' + (nc ? ' and ' + tpTheCards(nc) : '') + '. Only share it with someone you trust.</p></div>'
    + '<button class="btn cta" data-act="u_sshare">' + FI.share + ' Share link</button></div>';
  return sxScreen('Your link is ready', 'Once you share it, recipient needs to accept', link + sxTickets(), 'You’ll still see ' + (n === 1 ? 'this ticket' : 'these tickets') + ' in your account as pending, and you can cancel or revoke the link anytime before it’s claimed.' + (kept.length ? ' ' + tpKeptNote(kept) : ''),
    '<div class="dock sx-dock"><button class="btn sec" data-act="u_sdone">Back to booking</button></div>');
};
// wallet order of the cards: each card keeps one number for good, so cancelled transfers put cards back in place in any cancel order
let CARD_ORD = 0;
const sndOrderCards = () => { const cs = S.cards || []; CARD_ORD = Math.max(CARD_ORD, ...cs.map(k => k.ord || 0)); cs.forEach(k => { if (k.ord === undefined) k.ord = ++CARD_ORD; }); };
// ownership moves: tickets leave this wallet, and so do the linked cards and wristbands
function sndApply() {
  const ts = sndSel(); SND_SENT = sndInfo(ts);
  // a booking with Tap & Play cards stays one after its cards have left, whichever tickets are picked (read before tickets and card links are removed)
  const bk = SND.src === 'ev' ? OEV[SND.ev] : null;
  SND.tpBook = tpOn() && (!!(bk && bk.tpBook) || sndSrc().some(t => cardOf(t))); if (bk && SND.tpBook) bk.tpBook = true;
  sndOrderCards();   // before any card leaves the wallet (cardOf above may have just added the sample cards)
  const c = SND_SENT.filter(x => x.c).length, b = SND_SENT.filter(x => x.b).length;
  const cardObjs = SND_SENT.filter(x => x.c).map(x => { const k = S.cards.find(y => y.last4 === x.c); if (!k) return null; frontOf(k); return JSON.parse(JSON.stringify(k)); }).filter(Boolean);
  SND.sentSub = (c ? (c === 1 ? 'Tap & Play card' : c + ' Tap & Play cards') : '') + (c && b ? ' and ' : '') + (b ? (b === 1 ? 'wristband' : b + ' wristbands') : '');
  if (SND.src === 'ev') {
    const o = OEV[SND.ev];
    if (o.demoCard) { o.cardNums = o.tickets.map(t => cardOf(t)).filter(Boolean); o.cardN = cardCount(o); o.bandN = bandCount(o); o.bandNames = o.tickets.map(t => bandOf(t)).filter(Boolean); o.demoCard = false; }
    o.tickets.forEach((t, i) => { if (t.ord === undefined) t.ord = i; });   // original place in the booking, for cancel
    o.tickets.map((t, i) => SND.ids.includes(t.id) ? i : -1).filter(i => i >= 0).reverse().forEach(i => {
      const cn = o.cardN || 0, bn = o.bandN || 0;
      if (i < cn) { const num = o.cardNums[i], k = SND.off[o.tickets[i].id] ? -1 : S.cards.findIndex(x => x.last4 === num); if (k >= 0) S.cards.splice(k, 1); o.cardNums.splice(i, 1); o.cardN = cn - 1; }   // a card left behind stays in the wallet, only the link goes
      else if (i < cn + bn) { (o.bandNames || []).splice(i - cn, 1); o.bandN = bn - 1; }
      o.tickets.splice(i, 1);
    });
    if (!S.cards.length) S.hasCards = false;
    if (S.cur >= S.cards.length) S.cur = 0;
  } else { U.tickets = U.tickets.filter(t => !SND.ids.includes(t.id)); U.sel = U.sel.filter(i => !SND.ids.includes(i)); save(); }
  const rec = { id: Date.now() % 1e9, book: bookId(), src: SND.src, ev: SND.ev, who: { name: SND.name.trim() || 'Anyone with the link', email: SND.email.trim() }, via: SND.via, st: 'pending', at: Date.now(), tickets: SND_SENT.map(x => Object.assign({}, x.t, { c: x.c, b: x.b, kc: x.kc })), cardObjs: cardObjs };
  SENTS.push(rec); SND.rec = rec.id;
  sndAnnounce(cardObjs);
}
const sndHome = () => nav(SND.src === 'ev' ? 'uev' : 'umt');
// terms not accepted yet: bring the terms card into view above the slider, mark it, and put the slider knob back
function sndToTerms() {
  const sl = document.getElementById('fsl');
  if (sl) { sl.style.setProperty('--fp', 0); const k = sl.querySelector('.fk'); if (k) k.style.transform = ''; }
  const box = document.getElementById('sxAgree'), body = box && box.closest('.body'); if (!body) return;
  const br = body.getBoundingClientRect(), r = box.getBoundingClientRect(), z = br.height / body.offsetHeight || 1;   // the phone can be scaled
  const foot = document.querySelector('#screen .fslw'), free = body.clientHeight - (foot ? foot.offsetHeight : 0);
  const top = body.scrollTop + (r.top - br.top) / z - Math.max(0, (free - box.offsetHeight) / 2);
  body.scrollTo({ top: Math.max(0, top), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  box.classList.remove('need'); void box.offsetWidth; box.classList.add('need');
  box.focus({ preventScroll: true });
}
function sndConfirm() {
  if (!(/\S+@\S+\.\S+/.test(SND.email) && SND.name.trim())) { reqTo(SND_FORM); return true; }
  if (!SND.agree) { sndToTerms(); toast('One more step', 'Tick “I understand and agree” to send.', 'err'); return true; }
  clearTimeout(window.__st); nav('sproc');
  window.__st = setTimeout(() => { if (S.screen !== 'sproc') return; sndApply(); nav('ssent'); }, 1800);
  return true;
}
window.uSendConfirm = sndConfirm;
document.addEventListener('input', e => {
  const t = e.target; if (t.id !== 'siem' && t.id !== 'sinm') return;
  if (t.id === 'siem') SND.email = t.value; else SND.name = t.value;
  const ok = /\S+@\S+\.\S+/.test(SND.email) && SND.name.trim() && SND.agree; const s = document.getElementById('fsl'); if (s) s.classList.toggle('ready', !!ok);
  if (SND.tried) reqMark(SND_FORM);
});

// Receiver side (accept tickets): the invite page uses the same event + tickets card as the sender's "Tickets sent" page (sxTickets), not its own order tile and ticket lines
const _rlandSx = SCREENS.rland;
SCREENS.rland = function () {
  const h = _rlandSx();
  const i = typeof rInv === 'function' && typeof R !== 'undefined' ? rInv(R.cur) : null;
  const tk = i && i.tix && i.tix.tickets;
  if (!tk || !tk.length || !tk[0].tier || !h.includes('os-o')) return h;   // ticket invites only; other invite pages are unchanged
  const d = document.createElement('div'); d.innerHTML = h;
  const old = d.querySelector('.order.os-o'); if (!old) return h;
  const ev = i.tix.event;
  const card = sxTickets(tk.map(t => ({ t: { tier: t.tier, num: t.num, seat: t.seat, ns: t.ns || null, paid: t.paid, tn: t.tn }, c: t.card, b: t.band })), { name: ev.name, loc: ev.venue, img: ev.img });
  const w = document.createElement('div'); w.innerHTML = card; old.replaceWith(w.firstChild);
  d.querySelectorAll('.line.os').forEach(e => e.remove());
  return d.innerHTML;
};
// ---------- Send tickets in the two-phone demo (dual.html?flow=tickets) ----------
// the sender's phone tells the receiver's phone what was sent; accepting there moves the tickets (and card) into that phone's wallet
const sndSumInfo = list => { const c = list.filter(x => x.c).length, b = list.filter(x => x.b).length; return tixW(list.length) + (c ? ' + ' + c + (c === 1 ? ' card' : ' cards') : '') + (b ? ' + ' + b + (b === 1 ? ' wristband' : ' wristbands') : ''); };
function sndAnnounce(cardObjs) {
  if (!window.famSend) return;
  const o = SND.src === 'ev' ? OEV[SND.ev] : null;
  const ev = o ? { name: o.name, img: o.img, date: o.date, venue: o.venue } : { name: '' + EV().title + '', img: EV().img, date: '' + EV().dl + ' \u00b7 ' + EV().time + '', venue: '' + EV().venue + '' };
  const order = SND_SENT.filter(x => x.c).concat(SND_SENT.filter(x => !x.c && x.b), SND_SENT.filter(x => !x.c && !x.b));   // card tickets first, then wristband tickets
  famSend({ t: 'invite', kind: SND.via === 'email' ? 'mail' : 'msg', id: SND.rec, exp: fNow() + 864e5, from: 'Jayant Sharma', to: { name: SND.name || 'Sara Ahmed', email: SND.email || 'sara.ahmed@example.com' },
    tix: { event: ev, sum: sndSumInfo(SND_SENT), tp: !!SND.tpBook, cards: cardObjs, bands: order.filter(x => x.b).map(x => x.b),
      tickets: order.map(x => ({ num: x.t.num, tn: sndGroup(x.t), tier: x.t.tier, ns: x.t.ns || null, seat: x.t.seat, paid: x.t.paid, qr: x.t.qr, card: x.c, band: x.b })) } });
}
window.uReceiveTickets = function (p, name) {
  const who = (name || 'Sara Ahmed').toUpperCase();
  S.hasCards = true; S.inactive = []; S.tab = 'active'; S.zc = -1;
  // the received cards are ADDED to the cards this phone already has, so earlier bookings and the receiver's own card keep working in My cards
  const from = (typeof rInv === 'function' && typeof R !== 'undefined' && rInv(R.cur) && rInv(R.cur).from) || p.from || 'Jayant Sharma';
  const got = (p.cards || []).map(c => Object.assign(c, { name: who, shared: undefined, ord: undefined, wallet: false, received: { by: from } })), kept = (S.cards || []).filter(c => !got.some(g => g.last4 === c.last4));
  S.cards = kept.concat(got); S.cards.forEach((c, k) => { c.id = k + 1; });
  S.cur = got.length ? S.cards.findIndex(c => c.last4 === got[0].last4) : Math.max(0, S.cur || 0);
  const i = OEV.length;
  const ev = { order: 'WBK-' + (90100 + i), name: p.event.name, img: p.event.img, date: p.event.date, venue: p.event.venue, tn: 'Entry ticket', bs: 'Entry to the park', notSeated: true, inc: ['entry', 'stand'], isNew: true, band: p.bands.length > 0, cardN: p.cards.length, cardNums: p.cards.map(c => c.last4), bandN: p.bands.length, bandNames: p.bands.slice() };
  ev.tickets = p.tickets.map((t, j) => ({ id: 'o' + i + '_' + j, ev: i, num: t.num, ns: t.ns, tier: t.tier, tn: t.tn, bt: t.tn, bs: ev.bs, inc: ev.inc, kind: 'primary', seat: t.seat, paid: t.paid, qr: t.qr, extras: [] }));
  const inv = typeof rInv === 'function' && typeof R !== 'undefined' ? rInv(R.cur) : null;
  ev.sentBy = (inv && inv.from) || p.from || 'Jayant Sharma'; ev.sentByEmail = ev.sentBy === 'Jayant Sharma' ? 'jayant@example.com' : '';   // tickets sent by someone else: the ticket shows who sent them instead of the order
  OEV.push(ev); U.from = 'ehome'; nav('ubook');
};
if (typeof FAMCH !== 'undefined' && FAMCH) {
  const prevMsg = FAMCH.onmessage;
  FAMCH.onmessage = e => {
    if (prevMsg) prevMsg(e);
    const d = e.data || {};
    if (d.t === 'tixreply' && d.st === 'declined' && FROLE === 'sender') { sentDeclined(d.id, d.name); return; }
    if (d.t === 'tixreply' && FROLE === 'sender') { sentUpdate(d.id, d.st || 'accepted', d.name, d.email); if (d.st === 'opened') return; const rc = SENTS.find(x => x.id === d.id), nc = rc ? rc.tickets.filter(t => t.c).length : 0; toast((d.name || 'The receiver') + ' accepted your tickets' + (nc ? ' and ' + tpCards(nc) : ''), nc ? 'Ownership of the tickets and ' + (nc === 1 ? 'the Tap & Play card' : 'the Tap & Play cards') + ' has moved to them.' : 'Ownership has moved to them.'); famBadge('sender'); }
  };
}
// two-phone demo: the sender phone always starts on the Bookings page; the BLVD booking (bought with cards) is one tap away
if (new URLSearchParams(location.search).get('flow') === 'tickets' && FROLE === 'sender') { U.bundle = new URLSearchParams(location.search).get('card') === '0' ? 'tickets' : 'card' /* card=0: Send ticket without a card */; U.evTab = 'tickets'; U.from = 'ehome'; S.screen = 'ubook'; S.sheet = null; setTimeout(() => { const i = OEV.findIndex(o => o.demoCard); U.ev = i >= 0 ? i : 0; if (i >= 0 && U.bundle === 'tickets') OEV[i].demoN = 0; nav('ubook'); }, 0); }
// Bookings sub-flows picked under Flow in the sidebar (design-switch.js): where the revamped phone starts for each
window.uSubflow = which => {
  S.sheet = null; U.sel = []; U.from = 'ehome';
  if (which === 'sendtp') {   // the BLVD booking whose tickets come with a Tap & Play card
    U.bundle = 'card'; U.evTab = 'tickets';
    const i = OEV.findIndex(isTpBooking); U.ev = i >= 0 ? i : 0; nav('uev');
  } else nav(which === 'send' ? 'umt' : 'ubook');
};
// Existing design hands its picked tickets to this flow (existing/upgrade.js): a fresh upgrade, straight to "Choose your upgrade"
window.uBookState = () => { const o = { nid: U.nid }; BOOK_STATE.forEach(k => { o[k] = U[k]; }); return JSON.parse(JSON.stringify(o)); };
window.uStartUpgrade = (ids, book) => {   // book: this booking as an earlier upgrade left it (Existing design), so a second upgrade adds to the first
  const keep = { tstyle: U.tstyle, tcol: U.tcol, lang: U.lang, sendIntro: U.sendIntro, upIntro: U.upIntro, cardSend: U.cardSend, phase: U.phase, stock: U.stock, pay: U.pay, cfgv: U.cfgv, tdet: U.tdet, confv: U.confv, introv: U.introv, tdetV2: 1 };   // the Config panel (phase, stock, pay result, layout) carries into the flow
  U = Object.assign(fresh0(), keep, book || {}); applyBook();
  S.sheet = null; const got = ids.map(id => U.tickets.find(t => t.id === id)).filter(Boolean); U.from = 'ehome'; if (!got.length) { startFlow(false); return; } U.sel = got.filter(t => t.tier === got[0].tier).map(t => t.id); U.pickT = got[0].tier; nav(got.some(t => t.tier !== got[0].tier) ? 'uptier' : 'ucfg');
};
// ---------- Sent tickets: they stay on the tickets page with who has them and how far the transfer is ----------
const SENTS = [];   // { id, src, ev, who:{name,email}, via, st:'pending'|'opened'|'accepted', at, tickets:[ticket + c (card) + b (wristband)] }
let SENT_SEL = null;
const SENT_TXT = { pending: 'Sent, waiting for them to open it', opened: 'Opened, not accepted yet', accepted: 'Accepted' };
const SENT_PILL = { pending: 'Pending', opened: 'Opened', accepted: 'Accepted' };
const sentClock = ms => new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
function sentCard(rec, t) {
  if (xWhite()) return xSent(rec, t);
  const icon = { vip: 'gem', prem: 'crown', ga1: 'users' }[t.tier];
  const cell = (k, v) => '<div><b>' + ltr(v) + '</b><small>' + k + '</small></div>';
  const whoAcc = rec.who.name !== 'Anyone with the link' && (rec.via === 'email' || rec.st === 'accepted');
  const main = '<div class="tp-card tp-sent" data-tier="' + t.tier + '" aria-label="' + sndGroup(t) + ' ticket, sent to ' + rec.who.name + '. ' + SENT_PILL[rec.st] + '">'
    + '<div class="tp-band"><b>' + tpName(t, sndGroup(t)) + '</b><span class="tp-no"><span class="nolbl">No. </span>***' + ltr(t.num.slice(-6)) + '</span></div>'
    + '<div class="tp-cut tp-cut-top" aria-hidden="true"><i></i><i></i></div>'
    + '<div class="tp-grid' + (nsOf(t) && !nsOf(t).fcfs ? ' two' : '') + '">' + (nsOf(t) ? (nsOf(t).fcfs ? cell('Entry gate', nsOf(t).gate) + cell('Inner gate', nsOf(t).inner) + cell(...blkOf(t)) : cell('Entry gate', nsOf(t).gate) + cell('Admits', '1')) : cell('Block', t.seat.blk) + cell('Row', t.seat.row) + cell('Seat', t.seat.seat)) + '</div>'
    + '<div class="tp-cut" aria-hidden="true"><i></i><i></i></div>'
    + '<div class="tp-ft"><span class="tp-price">' + money(t.paid, 18) + '</span><span class="tp-st ' + rec.st + '">' + SENT_PILL[rec.st] + '</span></div></div>';
  const peek = '<div class="tp-lc tp-lc-sent" role="button" tabindex="0" data-act="u_sstat" data-rid="' + rec.id + '" aria-label="Sent to ' + rec.who.name + '. ' + SENT_TXT[rec.st] + (t.c ? '. With Tap and Play card ending ' + t.c + tpPkSay(t.c) : t.kc ? '. Card ending ' + t.kc + ' stayed with you' : '') + '. View transfer status">' + (t.c ? '<span class="tps-mini">' + tpThumb('', t.c) + '<span class="tps-mini-tx"><b>Tap &amp; Play card ' + ltr('(' + t.c + ')') + '</b>' + tpPk(t.c) + '</span></span>' : '') + (whoAcc ? '<span class="tp-lc-av" aria-hidden="true">' + fAvN(rec.who.name, FCOL[0], 1) + '</span>' : '<span class="sm-tile uc-art prem tp-lc-ic" aria-hidden="true">' + lu('forward', 22) + '</span>') + '<span class="tp-lc-tx"><b>Sent to ' + rec.who.name + '</b><small>' + (!t.c && t.b ? '+1 wristband · ' : '') + (rec.via === 'email' ? 'By Email' : 'By Link') + '</small>' + '</span>' + lu('chevron-right', 16) + '</div>';
  return '<div class="tp-grp" data-tier="' + t.tier + '">' + main + peek + '</div>';
}
// cards that did not go with their ticket are still yours: they are listed under the tickets, and open My card
function tpKeptBlock(src, ev) {
  sentRecs(src, ev).forEach(r => r.tickets.forEach(t => t.kc && bookedCard(t.kc)));
  const nums = [...new Set(sentRecs(src, ev).flatMap(r => r.tickets.map(t => t.kc).filter(Boolean)))].filter(n => (S.cards || []).some(c => c.last4 === n));
  if (!nums.length) return '';
  return '<div class="tps-kept"><div class="tp-gh"><b>' + (nums.length === 1 ? 'Card' : 'Cards') + ' kept with you</b><span>' + nums.length + (nums.length === 1 ? ' card' : ' cards') + '</span></div>'
    + nums.map(c => '<div class="tp-lc tps-lc tps-solo" role="button" tabindex="0" data-act="u_mycard" data-last4="' + c + '" aria-label="Tap and Play card ending ' + c + tpPkSay(c) + ', kept with you. View card">' + tpThumb('', c) + tpText(c, 1) + lu('chevron-right', 16) + '</div>').join('') + '</div>';
}
// sent tickets sit in their own group, below the tickets that are still yours and the cards kept back
const sentRecs = (src, ev) => SENTS.filter(r => r.src === src && (src === 'my' ? (r.book || 'cs') === bookId() : r.ev === ev)).slice().reverse();
const sentCount = (src, ev, tier) => sentRecs(src, ev).reduce((n, r) => n + r.tickets.filter(t => !tier || t.tier === tier).length, 0);
const sentCards = (src, ev, tier) => sentRecs(src, ev).map(r => r.tickets.filter(t => !tier || t.tier === tier).map(t => sentCard(r, t)).join('')).join('');
const sentSection = (src, ev) => { const n = sentCount(src, ev); return n ? '<div class="tps-sentgrp"><div class="tp-gh"><b>Sent tickets</b><span>' + tixW(n) + '</span></div>' + sentCards(src, ev) + '</div>' : ''; };
// 'This ticket and its Tap & Play card •••• 8890' / 'These 2 tickets and their wristbands': names exactly what moved
const movedNote = rec => {
  const n = rec.tickets.length, cards = rec.tickets.filter(t => t.c).map(t => '•••• ' + t.c), bands = rec.tickets.filter(t => t.b).length;
  const parts = [];
  if (cards.length) parts.push((cards.length === 1 ? 'Tap &amp; Play card ' : 'Tap &amp; Play cards ') + cards.join(', '));
  if (bands) parts.push(bands === 1 ? 'wristband' : bands + ' wristbands');
  const extra = parts.join(' and ');
  return (n === 1 ? 'This ticket' : 'These ' + n + ' tickets') + (extra ? ' and ' + (n === 1 && cards.length + bands === 1 ? 'its' : 'their') + ' ' + extra : '');
};
SHEETS.sstat = function () {
  const rec = SENTS.find(r => r.id === SENT_SEL); if (!rec) return '';
  const isLink = rec.via !== 'email', anon = rec.who.name === 'Anyone with the link', fn = anon ? 'the receiver' : rec.who.name.split(' ')[0];
  const list = rec.tickets.map(t => ({ t, c: t.c, b: t.b, kc: t.kc }));
  const evo = rec.src === 'ev' && OEV[rec.ev] ? { name: OEV[rec.ev].name, loc: OEV[rec.ev].venue, img: OEV[rec.ev].img } : { name: EVT(), loc: EV().city, img: EV().img };
  const status = rec.st === 'accepted' ? 'Accepted' + (anon ? '' : ' by ' + fn) : rec.st === 'opened' ? fn.charAt(0).toUpperCase() + fn.slice(1) + ' opened it, waiting to accept' : 'Waiting for ' + fn + ' to accept';
  const pending = rec.st !== 'accepted';
  const demoOk = pending && typeof FROLE !== 'undefined' && !FROLE;
  const who = !isLink || !anon ? '<div class="sx-card' + (demoOk ? ' sx-demo' : '') + '"' + (demoOk ? ' role="button" tabindex="0" data-act="u_sdemo" data-rid="' + rec.id + '" aria-label="Demo: mark as accepted"' : '') + '><div class="sx-h">' + (isLink ? 'Accepted by' : 'Sent to') + '</div><div class="sx-who">' + (anon ? linkAv() : fAvN(rec.who.name, FCOL[0], 1)) + '<div><b>' + rec.who.name + '</b><small>' + (rec.who.email || 'Link valid for 24 hours') + '</small></div></div></div>' : '';
  const link = isLink && pending ? '<div class="sx-card sx-lk"><div class="sx-exp">This link will expire in 24 hours</div><button class="flu sx-url" data-act="u_scopy">' + SLINK + FI.copy + '</button><button class="btn cta" data-act="u_sdemo" data-rid="' + rec.id + '">' + FI.share + ' Share link again</button></div>' : '';
  const n = rec.tickets.length;
  const kept = rec.tickets.map(t => t.kc).filter(Boolean);
  const note = (!pending ? movedNote(rec) + ' now belong' + (n === 1 && !rec.tickets.some(t => t.c || t.b) ? 's' : '') + ' to ' + fn + '.'
    : 'You’ll still see ' + (n === 1 ? 'this ticket' : 'these tickets') + ' in your account as pending, and you can cancel ' + (isLink ? 'or revoke the link anytime before it’s claimed.' : 'anytime before ' + (n === 1 ? 'it is' : 'they are') + ' approved.'))
    + (kept.length ? ' ' + tpKeptNote(kept) : '');
  const btns = pending ? (!isLink ? '<button class="btn wh" data-act="u_sinform" data-n="' + fn + '">Inform ' + fn + '</button>' : '') + '<button class="btn sec u-cancel-tr" data-act="u_srevq" data-rid="' + rec.id + '">' + (isLink ? 'Cancel sending &amp; revoke link' : 'Cancel sending') + '</button>' : '';
  const demoBtn = '';   // demo: tapping "Share link again" (link) or the receiver card (email) marks it accepted
  return '<div class="drawer"><div class="dh"><div><div class="h22">Transfer status</div><small>' + status + '</small></div>' + bi('close', 'sheetx') + '</div><div class="db tp-stat sx-sheet">'
    + link + sxTickets(list, evo) + who + '<p class="sx-n">' + note + '</p></div>'
    + (btns || demoBtn ? '<div class="u-foot sx-foot"><div class="sx-btns">' + btns + demoBtn + '</div></div>' : '') + '</div>';
};
SHEETS.srev = function () {
  const rec = SENTS.find(r => r.id === SENT_SEL); if (!rec) return '';
  const isLink = rec.via !== 'email', to = rec.who.email || rec.who.name;
  const title = isLink ? 'Cancel sending &amp; revoke link?' : 'Cancel Transaction?';
  const nc = tpOn() ? rec.tickets.filter(t => t.c).length : 0, nk = rec.tickets.filter(t => t.kc).length;
  const body = (isLink ? 'The link will no longer be available, no one can accept the tickets.' : to + ' will not receive all the items, and they will be returned to your account.')
    + (nc + nk ? ' ' + (nc + nk === 1 ? 'The Tap &amp; Play card will be linked to its ticket again.' : 'The Tap &amp; Play cards will be linked to their tickets again.') : '');
  return '<div class="drawer u-sheet u-confirm" role="alertdialog"><div class="db u-cf"><span class="u-cf-ic" aria-hidden="true">' + lu('triangle-alert', 40) + '</span><div class="u-cf-t" id="uSheetT">' + title + '</div><p class="u-cf-p">' + body + '</p></div>'
    + '<div class="u-cf-b"><button class="btn wh" data-act="u_srev" data-rid="' + rec.id + '">Yes, cancel it</button>'
    + '<button class="btn sec" data-act="u_sstat" data-rid="' + rec.id + '">No, keep it</button></div></div>';
};
// too late: the receiver accepted first
SHEETS.srdone = function () {
  return '<div class="drawer u-sheet u-confirm" role="alertdialog"><div class="db u-cf"><span class="u-cf-ic" aria-hidden="true">' + lu('triangle-alert', 40) + '</span><div class="u-cf-t" id="uSheetT">Tickets are already accepted</div><p class="u-cf-p">You can’t cancel this transaction as it is already completed.</p></div>'
    + '<div class="u-cf-b"><button class="btn wh" data-act="sheetx">Back to booking</button></div></div>';
};
// the receiver said no: the transfer is undone and the sender is told
function sentDeclined(id, name) {
  const rec = SENTS.find(r => r.id === id); if (!rec) return;
  const nc = tpOn() ? rec.tickets.filter(t => t.c || t.kc).length : 0;
  if (!sentRevoke(id)) return;
  if (['sstat', 'srev'].includes(S.sheet)) S.sheet = null;
  if (['ssent', 'slink', 'slinkgen'].includes(S.screen)) { S.sheet = null; if (rec.src === 'ev') { U.ev = rec.ev; nav('uev'); } else nav('umt'); } else draw();
  toast((name || 'The receiver') + ' declined your ' + (rec.tickets.length === 1 ? 'ticket' : 'tickets'), nc ? 'Tickets are back in booking details, with ' + (nc === 1 ? 'the card' : 'the cards') + ' linked again.' : 'Tickets are back in booking details.');
  famBadge('sender');
}
// the sender takes a transfer back before it is accepted: tickets, linked cards and wristbands return to the booking
function sentRevoke(id) {
  const rec = SENTS.find(r => r.id === id); if (!rec || rec.st === 'accepted') return false;
  const tks = rec.tickets.map(t => { const x = Object.assign({}, t); delete x.c; delete x.b; delete x.kc; return x; });
  if (rec.src === 'ev') {
    const o = OEV[rec.ev];
    const shown = S.cards[S.cur] && S.cards[S.cur].last4;
    (rec.cardObjs || []).forEach(k => {   // back before the first card that came after it; cards without a number were added later
      if (S.cards.find(x => x.last4 === k.last4)) return;
      const i = S.cards.findIndex(x => x.ord === undefined || x.ord > k.ord);
      S.cards.splice(i < 0 ? S.cards.length : i, 0, JSON.parse(JSON.stringify(k)));
    });
    if (S.cards.length) S.hasCards = true;
    if (shown) S.cur = Math.max(0, S.cards.findIndex(x => x.last4 === shown));
    // rebuild the booking: card tickets, then wristband tickets, then the rest, each in its original order
    const cn = o.cardN || 0, bn = o.bandN || 0, nums = {}, bands = {};
    o.tickets.forEach((t, i) => { if (i < cn) nums[t.id] = (o.cardNums || [])[i]; else if (i < cn + bn) bands[t.id] = (o.bandNames || [])[i - cn]; });
    rec.tickets.forEach(t => t.kc && bookedCard(t.kc));
    rec.tickets.forEach((t, i) => { const c = t.c || (t.kc && S.cards.some(k => k.last4 === t.kc) ? t.kc : ''); if (c) nums[tks[i].id] = c; else if (t.b) bands[tks[i].id] = t.b; });   // a card that stayed behind is linked to its ticket again
    const all = o.tickets.concat(tks).sort((a, b) => (a.ord === undefined ? 1e9 : a.ord) - (b.ord === undefined ? 1e9 : b.ord));
    const wc = all.filter(t => t.id in nums), wb = all.filter(t => t.id in bands);
    o.tickets = wc.concat(wb, all.filter(t => !(t.id in nums) && !(t.id in bands)));
    o.cardNums = wc.map(t => nums[t.id]); o.cardN = wc.length; o.bandNames = wb.map(t => bands[t.id]); o.bandN = wb.length;
  } else withBook(rec.book || 'cs', () => { U.tickets = U.tickets.concat(tks); save(); });   // back to the booking they were sent from, even if another one is open
  SENTS.splice(SENTS.indexOf(rec), 1);
  return true;
}
function sentUpdate(id, st, name, email) {
  const rec = SENTS.find(r => r.id === id); if (!rec) return;
  if ({ pending: 0, opened: 1, accepted: 2 }[st] <= { pending: 0, opened: 1, accepted: 2 }[rec.st]) return;
  rec.st = st; if (st === 'accepted') { rec.done = Date.now(); if (name) rec.who.name = name; if (email) rec.who.email = email; }
  if (['uev', 'umt'].includes(S.screen) || S.sheet === 'sstat') draw();
}
// ---------- Past bookings: a read-only history, no tickets or QR to open ----------
// a random but realistic history, created once per page load: random events, dates, ticket counts and outcomes
const PAST = (() => {
  const rn = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pool = [['Riyadh Racing Season 26/27', 'past-1.webp', 'Riyadh'], ['Al-Riyadh vs Al-Ittihad', 'past-2.png', 'Riyadh'], ['Al Kajolz Live Podcast', 'past-3.webp', 'Buraydah'], ['Romba Live', 'past-4.webp', 'Riyadh'], ['Charlie Chonka 2 Returns', 'past-5.png', 'Riyadh'], ['Wonder Garden', 'past-6.webp', 'Riyadh']];
  const sh = pool.concat(pool).sort(() => Math.random() - .5);   // 12 events: each poster twice, on different dates
  const sts = ['attended', 'attended', 'attended', 'attended', 'attended', 'attended', 'attended', 'attended', 'noshow', 'noshow', 'cancelled', 'cancelled'].sort(() => Math.random() - .5);   // 8 attended, 2 no show, 2 cancelled
  let off = 0;
  return sh.map(([name, img, city], k) => {
    off -= rn(2, 6); const st = sts[k], n = [1, 1, 2, 2, 2, 3, 4][rn(0, 6)];
    const note = st === 'attended' ? 'You attended this event' : st === 'noshow' ? 'You did not attend. The ' + (n === 1 ? 'ticket expired' : 'tickets expired') + ' unused.' : 'The event was cancelled. Your ' + (n === 1 ? 'ticket was' : 'tickets were') + ' refunded.';
    const price = rn(10, 70) * 5;
    return { name, img, off, city, n, st, note, price, id: 'WBK-' + rn(10000, 99999) };
  });
})();
const PAST_ST = { attended: 'Attended', noshow: 'No show', cancelled: 'Event cancelled' };
let PAST_SHOWN = 4;   // the list shows 4 at a time; Load more adds the next 4
// Past bookings page: header with back, the same read-only cards, 4 at a time
let PAST_FLT = 'all';
const pastIco = st => st === 'attended' ? lu('check', 14) : st === 'noshow' ? lu('x', 14) : lu('triangle-alert', 14);
// the stamp: a simple scalloped seal
const pastStamp = (e, WORD) => {
  // a simple seal: scalloped edge, a ring, the word on a band between two lines, stars (dots when the event was missed)
  const star = (cx, cy, R) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.42 : R; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return '<polygon points="' + p.join(' ') + '" style="fill:var(--bg-inverse)"/>'; };
  const row = y => e.st === 'attended' ? star(34, y + 1.5, 4.6) + star(50, y, 6.2) + star(66, y + 1.5, 4.6) : '<circle cx="36" cy="' + y + '" r="2.4" style="fill:var(--bg-inverse)"/><circle cx="50" cy="' + y + '" r="2.4" style="fill:var(--bg-inverse)"/><circle cx="64" cy="' + y + '" r="2.4" style="fill:var(--bg-inverse)"/>';
  let bumps = ''; for (let i = 0; i < 28; i++) { const a = i * 2 * Math.PI / 28; bumps += '<circle cx="' + (50 + 45.2 * Math.cos(a)).toFixed(1) + '" cy="' + (50 + 45.2 * Math.sin(a)).toFixed(1) + '" r="4.1"/>'; }
  return '<span class="pbk-stamp ' + e.st + '"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor"><circle cx="50" cy="50" r="45"/>' + bumps + '</g>'
    + '<circle cx="50" cy="50" r="38.5" fill="none" style="stroke:var(--bg-inverse)" stroke-width="1.6"/>'
    + row(23) + row(77)
    + '<path d="M9 37.5H91M9 62.5H91" stroke="currentColor" stroke-width="2.6"/><rect x="9" y="38.8" width="82" height="22.4" fill="currentColor"/><path d="M9 37.5H91M9 62.5H91" style="stroke:var(--bg-inverse)" stroke-width="1.4"/>'
    + '<text x="50" y="56.2" text-anchor="middle" font-size="15.5" font-weight="900" style="fill:var(--bg-inverse)" textLength="72" lengthAdjust="spacingAndGlyphs">' + WORD.toUpperCase() + '</text></svg></span>';
};
const pastFace = e => { const dd = dAt(e.off), WORD = { attended: 'Attended', noshow: 'No show', cancelled: 'Cancelled' }[e.st];
  return '<div class="card big pbk-face ' + e.st + '"><span class="pbk-pos"><img class="pbk-fth" src="assets/' + e.img + '" alt=""><span class="pbk-holo"></span><span class="pbk-glare"></span></span>'
    + '<span class="pbk-date"><b>' + dd.getDate() + '</b><i>' + dShort(dd).split(' ')[1].toUpperCase() + '</i></span>' + pastStamp(e, WORD, dd)
    + '<span class="pbk-ftx"><b>' + e.name + '</b><small>' + _DW[dd.getDay()] + ' ' + dShort(dd) + ' \u00b7 ' + e.city + '</small></span>'
    + '<span class="pbk-cut pbk-fcut" aria-hidden="true"><i></i><i></i></span>'
    + '<span class="pbk-ffoot"><span class="pbk-fn">' + lu('ticket', 16) + e.n + (e.n === 1 ? ' ticket' : ' tickets') + '</span><span class="pbk-fcta">View order' + lu('chevron-right', 14) + '</span></span></div>'; };
const pastInfoT = e => '<b>' + e.name + ' <span class="acn">(' + String(e.id).slice(-5) + ')</span></b><small>' + PAST_ST[e.st] + '</small>';
const pastInfoS = e => '<span><small>Tickets</small><b>' + e.n + '</b></span><span><small>Paid</small><b>' + money0(e.st === 'cancelled' ? 0 : e.n * e.price, 14) + '</b></span>';
function pastDeckPage(vsw) {
  const flt = PAST.filter(e => PAST_FLT === 'all' || e.st === PAST_FLT), list = flt.slice().reverse();   // the most recent booking is the front card (last in the pile)
  const chips = '<div class="acrow nodd"><div class="acbar" role="tablist" aria-label="Filter by status">' + [['all', 'All'], ['attended', 'Attended'], ['noshow', 'No show'], ['cancelled', 'Event cancelled']].map(([k, l]) => '<button class="acchip' + (PAST_FLT === k ? ' on' : '') + '" role="tab" aria-selected="' + (PAST_FLT === k) + '" data-act="u_pflt" data-k="' + k + '">' + l + '<em>' + (k === 'all' ? PAST.length : PAST.filter(e => e.st === k).length) + '</em></button>').join('') + '</div></div>';
  const pile = list.map((e, n) => '<button class="acs" data-act="u_pinv" data-i="' + PAST.indexOf(e) + '" style="--n:' + Math.min(n, 5) + ';--r:' + Math.min(list.length - 1 - n, 5) + ';--z:' + (n + 1) + ';--d:' + Math.min(list.length - 1 - n, 7) * 55 + 'ms" aria-label="' + e.name + ', ' + PAST_ST[e.st] + '"><div class="acs-w"><div class="acs-c">' + pastFace(e) + '</div></div></button>').join('');
  return '<div class="actop"><div class="acblur" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' + hdr({ lead: 'back', title: 'Past bookings', trailHtml: vsw }) + chips + '</div>'
    + '<div class="body acp acstack pb"><div class="acscr"><div class="acdk pbk-dk">' + pile + '</div></div></div>'
    + '';
}
// the same deck engine as the All cards page: one card per gesture, cards behind lean back, the deck loops, tap a card behind to bring it forward
function bindPastDeck() {
  const bar = document.querySelector('#screen .acbar');
  if (bar) {   // the status chips scroll sideways: mouse wheel, mouse drag, and the selected chip is brought into view
    bar.addEventListener('wheel', e => { if (bar.scrollWidth <= bar.clientWidth) return; e.preventDefault(); bar.scrollLeft += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; }, { passive: false });
    let x0 = null, s0 = 0, moved = false;
    bar.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; x0 = e.clientX; s0 = bar.scrollLeft; moved = false; });
    bar.addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 5) moved = true; if (moved) bar.scrollLeft = s0 - dx; });
    const end = () => { x0 = null; }; bar.addEventListener('pointerup', end); bar.addEventListener('pointerleave', end);
    bar.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    const on = bar.querySelector('.acchip.on'); if (on) on.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }
  const b = document.querySelector('#screen .body.acp'); if (!b) return;
  const scr = b.querySelector('.acscr'), dk = b.querySelector('.acdk'), cs = dk ? [...dk.querySelectorAll('.acs')] : []; if (!scr || !dk || !cs.length) return;
  const N = cs.length, PEEK = 44; let f = N - 1, target = f, raf = 0, lock = 0, acc = 0, accT = 0;
  const L = -Math.min(1.5, (N - 1) / 2), wrapS = x => (N > 1 ? ((((x - L) % N) + N) % N) + L : x), mod = i => ((i % N) + N) % N;
  const info = document.querySelector('#screen .acinfo'); scr.style.height = Math.max(300, b.clientHeight - (info ? 170 : 30)) + 'px'; let shownK = -1;
  const setInfo = k => { if (!info || k === shownK) return; shownK = k; const e = PAST[+cs[k].dataset.i]; if (!e) return; info.querySelector('.acinfo-t').innerHTML = pastInfoT(e); info.querySelector('.acinfo-s').innerHTML = pastInfoS(e); info.querySelector('.acinfo-cta').dataset.i = cs[k].dataset.i; };
  const render = () => {
    cs.forEach((el, k) => { const s = wrapS(f - k), front = Math.abs(s) < 0.5; let y, sc, rx, rz = 0, op, z;
      if (s >= 0) { const q = Math.min(s, 6); sc = 1 - 0.06 * q; y = -q * PEEK - (1 - sc) * 120; rx = 0; rz = -q * 5; op = Math.max(0, 1 - q * 0.18); z = 100 - s * 10; }   // each card further back fades a little more

      else { const u = Math.min(-s, 1.2); y = u * 170; sc = 1 - 0.05 * u; rx = -u * 24; rz = u * 4; op = Math.max(0, 1 - u * 1.6); z = 101; }
      el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0) rotateX(' + rx.toFixed(2) + 'deg) rotateZ(' + rz.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
      if (N > 1) op *= Math.max(0, Math.min(1, (s - L) / 0.5, (L + N - s) / 0.5));
      el.style.opacity = op.toFixed(3); el.style.zIndex = Math.round(z); el.firstElementChild.firstElementChild.style.setProperty('--ts', (1 / sc).toFixed(3));
      el.style.filter = s > 0 ? 'brightness(' + (1 - Math.min(s, 5) * 0.09).toFixed(3) + ')' : 'none';
      el.style.pointerEvents = (front || (s > 0.5 && s < 5)) && op > 0.15 ? 'auto' : 'none'; el.classList.toggle('front', front); el.tabIndex = front ? 0 : -1; });
    setInfo(mod(Math.round(f))); };
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const go = dir => { if (N < 2) return; target += dir; const f0 = f, t0 = performance.now(), dur = 720; lock = t0 + dur * 0.8; cancelAnimationFrame(raf);
    const step = now => { const t = Math.min(1, (now - t0) / dur); f = f0 + (target - f0) * ease(t); render(); if (t < 1) raf = requestAnimationFrame(step); else { f = target; render(); } }; raf = requestAnimationFrame(step); };
  render();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cs.map((el, k) => [el, wrapS(f - k)]).filter(([, s]) => s >= -0.01 && s < 6).sort((p, q) => p[1] - q[1]).forEach(([el], n) => { const w = el.firstElementChild; w.animate([{ opacity: 0, transform: 'translate3d(0,-260px,0)' }, { opacity: 1, transform: 'translate3d(0,14px,0)', offset: .7 }, { opacity: 1, transform: 'translate3d(0,0,0)' }], { duration: 760, delay: 80 + n * 110, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'backwards' }); });
  }
  dk.addEventListener('click', e => { const el = e.target.closest('.acs'); if (!el || el.classList.contains('front')) return; e.preventDefault(); e.stopPropagation(); if (performance.now() < lock) return; const k = cs.indexOf(el), dd = k - f, n = Math.round(dd / N) * N; go(Math.round(dd - n)); }, true);
  dk.addEventListener('wheel', e => { e.preventDefault(); const now = performance.now(); if (now - accT > 200) acc = 0; accT = now; if (now < lock) return; acc += e.deltaY; if (Math.abs(acc) >= 24) { go(acc < 0 ? -1 : 1); acc = 0; } }, { passive: false });
  let y0 = null; dk.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') y0 = e.clientY; });
  dk.addEventListener('pointerup', e => { if (y0 === null) return; const dy = e.clientY - y0; y0 = null; if (Math.abs(dy) > 36 && performance.now() >= lock) go(dy > 0 ? -1 : 1); });
  dk.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  dk.addEventListener('touchend', e => { if (y0 === null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; if (Math.abs(dy) > 36 && performance.now() >= lock) go(dy > 0 ? -1 : 1); }, { passive: true });
  b.setAttribute('tabindex', '0'); b.addEventListener('keydown', e => { if (e.key === 'ArrowUp') { e.preventDefault(); go(-1); } else if (e.key === 'ArrowDown') { e.preventDefault(); go(1); } });
  // collectible feel: the front card tilts toward the pointer and its foil and glare follow the light
  const rst = f0 => { if (!f0) return; ['--rx', '--ry', '--hx', '--gx', '--gy'].forEach(p => f0.style.removeProperty(p)); f0.classList.remove('tilt'); };
  dk.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const fc = dk.querySelector('.acs.front .pbk-face'); if (!fc) return; const r = fc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (x < 0 || x > 1 || y < 0 || y > 1) { rst(fc); return; } fc.classList.add('tilt'); fc.style.setProperty('--rx', ((0.5 - y) * 14).toFixed(2) + 'deg'); fc.style.setProperty('--ry', ((x - 0.5) * 16).toFixed(2) + 'deg'); fc.style.setProperty('--hx', (x * 100).toFixed(1) + '%'); fc.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); fc.style.setProperty('--gy', (y * 100).toFixed(1) + '%'); });
  dk.addEventListener('pointerleave', () => rst(dk.querySelector('.acs.front .pbk-face')));
}
let PAST_VIEW = 'cards';   // 'cards' = pass cards, 'list' = compact rows like the All cards list
SCREENS.upastp = function () {
  const none = bkFlow() === 'cashless' && OPT.ticket === 'no';
  const row = e => { const i = PAST.indexOf(e), d = dAt(e.off), ico = e.st === 'attended' ? lu('check', 14) : e.st === 'noshow' ? lu('x', 14) : lu('triangle-alert', 14);
    return '<div class="pbk-card ' + e.st + '">'
      + '<div class="pbk-top"><img class="pbk-art" src="assets/' + e.img + '" alt="" width="72" height="72"><span class="pbk-tx"><span class="up-st ' + e.st + '">' + ico + PAST_ST[e.st] + '</span><b>' + e.name + '</b><small>' + _DW[d.getDay()] + ' ' + dShort(d) + ' · ' + e.city + '</small></span></div>'
      + '<div class="pbk-cut" aria-hidden="true"><i></i><i></i></div>'
      + '<div class="pbk-ft"><span class="pbk-n">' + lu('ticket', 18) + e.n + (e.n === 1 ? ' ticket' : ' tickets') + '</span><button class="up-inv" data-act="u_pinv" data-i="' + i + '">Order and invoice' + lu('chevron-right', 16) + '</button></div></div>'; };
  const asList = false, NEXTV = { cards: 'deck', deck: 'cards' }[PAST_VIEW] || 'cards', PV_ICON = {"cards":"<svg width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"4.5\" width=\"13\" height=\"11\" rx=\"2\"/><path d=\"M3.5 12h13\"/></svg>","deck":"<svg width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"9\" width=\"13\" height=\"8\" rx=\"2\"/><path d=\"M5.5 6h9M7.5 3h5\"/></svg>","list":"<svg width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 5h10M7 10h10M7 15h10\"/><circle cx=\"3.5\" cy=\"5\" r=\".6\"/><circle cx=\"3.5\" cy=\"10\" r=\".6\"/><circle cx=\"3.5\" cy=\"15\" r=\".6\"/></svg>"}, vsw = '<button class="bi acv" data-act="u_pview" aria-label="Show past bookings as ' + (NEXTV === 'deck' ? 'a deck' : 'a list') + '">' + PV_ICON[NEXTV === 'cards' ? 'list' : NEXTV] + '</button>';
  const lrow = e => { const dd = dAt(e.off); return '<button class="pbk-lr" data-act="u_pinv" data-i="' + PAST.indexOf(e) + '"><span class="pbk-lt"><img src="assets/' + e.img + '" alt=""></span><span class="pbk-lm"><b>' + e.name + '</b><small>' + _DW[dd.getDay()] + ' ' + dShort(dd) + ' · ' + e.city + '</small><span class="pbk-ls"><span class="up-st ' + e.st + '">' + (e.st === 'attended' ? lu('check', 14) : e.st === 'noshow' ? lu('x', 14) : lu('triangle-alert', 14)) + PAST_ST[e.st] + '</span><span class="pbk-ln">' + e.n + (e.n === 1 ? ' ticket' : ' tickets') + '</span></span></span>' + lu('chevron-right', 16) + '</button>'; };
  if (PAST_VIEW === 'deck' && !none) return pastDeckPage(vsw);
  return hdr({ lead: 'back', title: 'Past bookings', trailHtml: vsw }) + '<div class="body up-body" id="ubody" style="padding:8px 24px 40px">'
    + (none ? '<div class="u-empty ub-empty"><b>No past bookings</b><p>Events you have attended will show up here.</p></div>'
      : '<p class="up-count">Showing ' + Math.min(PAST_SHOWN, PAST.length) + ' of ' + PAST.length + ' past events</p>' + (asList ? '<div class="pbk-list">' + PAST.slice(0, PAST_SHOWN).map(lrow).join('') + '</div>' : PAST.slice(0, PAST_SHOWN).map(row).join('')) + (PAST_SHOWN < PAST.length ? '<button class="btn sec up-more" data-act="u_pmore">Load more</button>' : '')) + '</div>';
};
let PAST_SEL = 0, PAST_KEEP = null;   // PAST_KEEP: scroll position to put back after the next redraw
const pastBack = () => { S.sheet = null; draw(); };
SCREENS.upinvp = function () {
  const e = PAST[PAST_SEL] || PAST[0], dt = dAt(e.off), canc = e.st === 'cancelled', total = e.n * e.price, paid = canc ? 0 : total;
  const dd = String(dt.getDate()).padStart(2, '0') + '/' + String(dt.getMonth() + 1).padStart(2, '0') + '/' + dt.getFullYear();
  const row = (k, v) => '<div class="rrow"><span>' + k + '</span>' + v + '</div>';
  return hdr({ lead: 'close', two: true, center: true, title: 'Order summary', sub: 'Order <bdi dir="ltr">' + e.id + '</bdi>' }) + '<div class="body up-inv-body" style="padding-bottom:40px">'
    + '<div class="h22" style="padding:12px 24px 16px">Your order</div>'
    + '<div class="order os-o"><div class="tile"><img src="assets/' + e.img + '" alt="" width="68" height="68" style="width:68px;height:68px;border-radius:var(--r-m);object-fit:cover"></div>'
    + '<div class="meta"><div class="t12 sec">' + PAST_ST[e.st] + '</div><div class="h22">' + e.name + '</div><div class="t12 sec">' + _DW[dt.getDay()] + ', ' + dShort(dt) + ' · 6:00 PM</div><div class="t12 sec">' + e.city + ', Saudi Arabia</div></div></div>'
    + Array.from({ length: e.n }, () => '<div class="line os"><div class="ctn"><div>' + tierTile('ga1') + '</div><div class="tx"><div>Entry ticket</div><div>Admits 1</div></div>' + (canc ? '<span class="pill os-pill fail">Refunded</span>' : '<span class="pill os-pill">' + money0(e.price, 12) + '</span>') + '</div></div>').join('')
    + '<div class="receipt" style="margin-top:12px"><div class="in"><div class="rsec"><div class="h22">Invoice Summary</div><div class="t15 sec" style="margin-top:4px">Invoice Date: ' + dd + '</div>'
    + '<div style="margin-top:16px">' + row(e.n + ' × Entry ticket', money0(total, 12)) + (canc ? row('Refunded to your card', '<span>− ' + money0(total, 12) + '</span>') : '') + '</div>'
    + '<div class="hr"></div><div class="rrow u-paid"><span>Total paid</span>' + money0(paid, 18) + '</div>'
    + row('VAT 15% included', money0(Math.round(paid * 15 / 115), 12)).replace('class="rrow"', 'class="rrow mute"') + '</div>'
    + '<div class="rsec"><button class="dl" data-act="u_inv">' + ic('doc', 20) + 'Download Invoice</button></div>'
    + '<div class="rsec"><div class="t13 sec">Paid by: Card</div><div class="t13 sec" style="margin-top:4px">Your invoice was sent to your email.</div></div></div></div>'
    + '</div>';
};
SHEETS.upinv = function () {
  const e = PAST[PAST_SEL] || PAST[0], total = e.n * e.price, d = _DW[dAt(e.off).getDay()] + ', ' + dShort(dAt(e.off));
  const row = (k, v, mute) => '<div class="rrow' + (mute ? ' mute' : '') + '"><span>' + k + '</span>' + v + '</div>';
  return '<div class="drawer"><div class="dh"><div><div class="h22">Order and invoice</div><small>Order <bdi dir="ltr">' + e.id + '</bdi></small></div>' + bi('close', 'sheetx') + '</div><div class="db up-body" style="padding:0 20px 34px">'
    + '<div class="order os-o" style="padding:0 0 4px"><div class="tile"><img src="assets/' + e.img + '" alt="" style="display:block;width:100%;height:100%;border-radius:12px;object-fit:cover"></div><div class="meta"><div class="t12 sec">' + PAST_ST[e.st] + '</div><div class="h22">' + e.name + '</div><div class="t12 sec">' + d + ' · ' + e.city + '</div></div></div>'
    + '<div class="up-rc">' + row(e.n + ' × Entry ticket', money(total, 14)) + (e.st === 'cancelled' ? row('Refunded to your card', '<span>− ' + money(total, 14) + '</span>') : '') + '<div class="hr" style="margin:12px 0"></div>' + row(e.st === 'cancelled' ? 'Total paid' : 'Total', money(e.st === 'cancelled' ? 0 : total, 18)).replace('class="rrow"', 'class="rrow u-paid"')
    + row('VAT 15% included', money(Math.round((e.st === 'cancelled' ? 0 : total) * 15 / 115), 12), 1) + '</div>'
    + '<button class="btn sec" style="margin-top:20px" data-act="toast" data-m="Invoice downloaded">' + ic('doc', 20) + 'Download invoice</button></div></div>';
};
const upOrd = t => t.ord || U.orders[U.orders.length - 1].id;   // the upgrade order this ticket came from
SHEETS.uqr = function () {
  const t = tk(U.qrSel); if (!t) return '';
  if (t.rep) return repSheet(t);
  const ci = isCI(t), ui = TUI[t.tier], ord = t.upg && U.orders.length ? upOrd(t) : EV().order;
  const base = t.inc || TIERS[t.tier].inc, inc = base.concat(t.extras.filter(x => !base.includes(x)));
  const canUp = t.ev === undefined && !t.rep && upgradable(t) && showBanner();
  const kv = (k, v) => '<div class="pq-kv"><span>' + k + '</span><b>' + v + '</b></div>';
  const code = (k, v) => '<div><b>' + v + '</b><small>' + k + '</small></div>';
  return '<div class="drawer u-sheet u-fs" data-tier="' + t.tier + '"><div class="dh"><div><div class="h22">' + (t.rep ? 'Replaced ticket' : 'Your ticket') + '</div></div>' + bi('close', 'sheetx') + '</div>'
    + '<div class="db u-sdb pq-body">'
    + (t.ev !== undefined ? '<div class="mt-hero pq-hero"><img class="ub-art" src="assets/' + OEV[t.ev].img + '" alt="" width="80" height="80"><div class="mt-ev"><b class="mt-name">' + OEV[t.ev].name + '</b><small>' + OEV[t.ev].date + '</small><small>' + OEV[t.ev].venue + '</small></div></div>' : '<div class="mt-hero pq-hero"><img class="ub-art" src="assets/' + EV().img + '" alt="" width="80" height="80"><div class="mt-ev"><b class="mt-name">' + EV().title + '</b><small>' + EV().dl + ' · ' + EV().time + '</small><small>' + EV().venue + '</small></div></div>')
    + '<div class="pq-card' + (t.rep ? ' rep' : '') + '">'
    +   '<div class="pq-band pq-band--ic">' + tpBadge(t) + '<div><b>' + (t.bt || ({ vip: 'VIP · All access', prem: zoned() ? 'Premium zone' : 'Premium · Lower bowl', ga1: 'GA1 · General admission' })[t.tier]) + '</b><small>' + (t.bs || (zoned() ? { vip: TIERS.vip.cap[0], prem: TIERS.prem.cap[0], ga1: 'Standing area' } : { vip: 'Front row, fast-track and lounge', prem: 'Reserved seats and lounge', ga1: 'Standing area' })[t.tier]) + '</small></div></div>'
    +   '<div class="pq-perf pq-perf-top" aria-hidden="true"><i></i><i></i></div>'
    +   '<div class="pq-cap pq-head">' + (t.rep ? 'Replaced' : ci ? (t.upg ? 'Show this QR at the ' + tname(t.tier) + ' zone entry' : 'Checked in') : 'Show this QR at the gate') + '</div>'
    +   '<div class="pq-qr"><div class="u-qrbig' + ((ci && !t.upg) || t.rep ? ' pq-sc' : '') + '">' + qrSvg(t.qr) + (t.rep ? '<span class="stamp2 pq-stamp">REPLACED</span>' : ci && !t.upg ? '<span class="stamp2 pq-stamp">SCANNED</span>' : '') + '</div></div>'
    +   '<div class="pq-no">' + ltr(t.num) + '</div>'
    +   '<div class="pq-perf" aria-hidden="true"><i></i><i></i></div>'
    +   '<div class="pq-codes' + (nsOf(t) && !nsOf(t).fcfs ? ' two' : zoned() && t.ev === undefined ? ' zn' : '') + '">' + (nsOf(t) ? (nsOf(t).fcfs ? code('Entry gate', ltr(nsOf(t).gate)) + code('Inner gate', ltr(nsOf(t).inner)) + code(...blkOf(t)) : code('Entry gate', ltr(nsOf(t).gate)) + code('Admits', '1')) : code('Block', ltr(t.seat.blk)) + code('Row', ltr(t.seat.row)) + code('Seat', ltr(t.seat.seat))) + '</div>'
    +   (nsOf(t) && nsOf(t).fcfs && !t.rep && t.tier === 'ga1' ? '<div class="pq-fcfs"><div class="pq-fh">' + (zoned() ? 'Zone' : 'Seating') + '</div>' + (zoned() ? '<div class="pq-fr"><span class="pq-fi" aria-hidden="true">' + lu('users', 18) + '</span><div><b>Standing zone</b><small>First come, first served</small></div></div></div>' : '<div class="pq-fr"><span class="pq-fi" aria-hidden="true">' + lu('chair', 20) + '</span><div><b>Limited seats</b><small>First come, first served</small></div></div><div class="pq-fr"><span class="pq-fi" aria-hidden="true">' + lu('users', 18) + '</span><div><b>Standing zone</b><small>For everyone else</small></div></div></div>') : '')
    +   '<div class="pq-two"><div><small>' + (nsOf(t) ? 'Valid on' : 'Entry') + '</small><b>' + (nsOf(t) ? nsOf(t).date + ' ' + new Date().getFullYear() : ui.entry) + '</b></div><div><small>Price paid</small><b>' + money(t.paid, 14) + '</b></div></div>'
    +   (inc.length ? '<div class="pq-perf pq-perf-inc" aria-hidden="true"><i></i><i></i></div><div class="pq-incl">Includes</div><ul class="pq-inc">' + inc.map(k => '<li><span class="pq-ii">' + luP(({ entry: 'ticket', stand: 'users', seat: 'armchair', fan: 'gamepad-2', hall: 'trophy', lounge: 'sofa', fast: 'zap', meal: 'utensils', front: 'eye', gift: 'gift', snack: 'cup-soda', park: 'car', parkv: 'car', jersey: 'shirt', cap: 'shopping-bag' })[k] || 'ticket', 18) + '</span><span class="pq-it">' + pname(k) + (t.extras.includes(k) ? '<em>Added extra</em>' : '') + '</span></li>').join('') + '</ul>' : '')
    + '</div>'
    // no Resell or Send here: the tickets page behind has them (V2 More actions, V1 bottom buttons)
    + (t.rep ? '<div class="pq-note"><span class="pq-ni" aria-hidden="true">' + lu('info', 18) + '</span><div><b>This ticket was replaced</b><p>Replaced by your upgrade to ' + tname(t.to || 'prem') + '. Use your upgraded ticket.</p></div></div>' : '') + (t.upg ? '<div class="pq-note"><span class="pq-ni" aria-hidden="true">' + lu('info', 18) + '</span><div><b>This is your upgraded ticket</b><p>Your QR will be scanned at the ' + tname(t.tier) + ' zone entry gate.</p></div></div>' : '')
    + (t.ev !== undefined && OEV[t.ev] && OEV[t.ev].sentBy ? '<div class="rown uq-by"><img src="assets/avatar.webp" alt=""><div><b>' + OEV[t.ev].sentBy + '</b><small>Ticket owner</small></div></div>' : '<button class="uq-sum uq-sum2" ' + (t.ev !== undefined ? 'data-act="u_origsum" data-ev="' + t.ev + '"' : t.upg && U.orders.length ? 'data-act="u_ordsum" data-id="' + upOrd(t) + '"' : 'data-act="u_origsum"') + '>' + lu('receipt-text', 22) + '<span><b>Order and invoice</b><small>Order <bdi dir="ltr">' + (t.upg && U.orders.length ? upOrd(t) : EV().order) + '</bdi></small></span>' + lu('chevron-right', 18) + '</button>')
    + '</div></div>';
};

// ---------- Phase C: messages (push, email, WhatsApp) ----------
// One lock screen shows every channel used for the chosen moment; each opens its message or the right step in the app.
// Rules (assumed, from the plan): at most one offer a day, none after an upgrade or 2 dismissals, quiet hours; receipts and new QR codes are never capped.
// DS3 rebuild of the messages (Moment-led spec, section 8): one moment, one action, sent by push, email and WhatsApp.
// Host chrome (iOS lock screen, Mail, WhatsApp) is mocked as itself; the words and the Webook blocks follow DS3.
// Cadence (shown in the sidebar, assumed until CRM confirms): at most one promotional message a day per booking,
// at most 4 in total, quiet hours 22:00 to 09:00, stop after an upgrade, two dismissals or "Stop upgrade offers".
// Service messages (receipt, new QR codes, payment failed) are never capped.
const MSGM = [['open', 'Upgrades open'], ['before', '1 or 2 days before'], ['low', 'Tickets running low'], ['resume', 'Looked, did not pay'], ['ci', 'Checked in, event day'], ['paid', 'Upgrade paid'], ['failed', 'Payment failed']];
const msgM = () => (MSGM.some(m => m[0] === U.msgM) ? U.msgM : 'open');
const WBK_ICON = '<img src="assets/app-icon.png" alt="" width="38" height="38" class="u3-nt__ic">';
const MAIL_IC = '<span class="u3-nt__ic u3-host-mail" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><rect x="4" y="6.5" width="16" height="11" rx="2" fill="currentColor"/><path d="m4.8 8 7.2 5.2L19.2 8" stroke="var(--u3-host-mail-ink)" stroke-width="1.4" fill="none"/></svg></span>';   // iOS Mail icon, host chrome (same drawing as the iOS home screen)
const WA_IC = '<span class="u3-nt__ic u3-host-waic" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9.2 7.6c.3-.1.6 0 .8.3l.9 1.6c.2.3.1.7-.1.9l-.6.6c.5 1.1 1.4 2 2.5 2.5l.6-.6c.2-.2.6-.3.9-.1l1.6.9c.3.2.4.5.3.8-.3.9-1.1 1.6-2 1.5C11.4 15.7 8.3 12.6 7.9 9.9c-.1-.9.4-1.8 1.3-2.3z" fill="currentColor"/></svg></span>';   // WhatsApp app icon, host chrome drawn in its own colours (like the Mail icon)
// the paid order, per tier: "2 tickets are now Premium and 1 is now VIP"
const u3PaidLines = () => (U.last && U.last.lines ? U.last.lines.filter(l => !l.failed) : []);
const u3PaidTxt = L => { const by = RANK.map(r => [r, L.filter(l => l.to === r).length]).filter(x => x[1]); return by.map((x, i) => (i ? x[1] + (x[1] === 1 ? ' is' : ' are') : tixW(x[1]) + (x[1] === 1 ? ' is' : ' are')) + ' now ' + tname(x[0])).join(' and '); };
// copy per moment, from live data (prices are the extra only, seats are real, no countdowns)
function msgContent(m, keep) {   // keep: build the offer even after Stop, for the chat that shows the reply
  const o = u3Offer(), ev = 'Counter-Strike 2', day = U3_DAYS[D_CS.getDay()];
  const promo = ['open', 'before', 'low', 'resume', 'ci'].includes(m);
  if (promo && ((u3Stopped() && !keep) || U.orders.length)) return { m, none: 'Upgrade offers have stopped for this booking: ' + (U.orders.length ? 'it was upgraded.' : 'the person asked to stop them.') };
  if (promo && !o) return { m, none: 'No upgrade offer to send: nothing on this booking can move up.' };
  const tiersTxt = o ? o.avail.map(x => tname(x.to) + ' ' + (x.vary ? 'from ' : '') + RP(x.min, 13)).join(' or ') + (o.avail.length > 1 ? ', extra per ticket.' : ' extra per ticket.') : '';
  const L = u3PaidLines(), one = L.length === 1;
  const v = o ? (o.tiers.find(x => x.to === 'vip' && !x.sold) || o.min) : null;
  const C0 = {
    open: { t: 'Upgrades are open for ' + ev, b: tixW(o ? o.n : 0) + ' can move up, from ' + (o ? RP(o.min.min, 13) : '') + ' extra per ticket.', cta: ['See upgrades', 'up'], offer: true },
    before: { t: ev + ' is on ' + day, b: (o && o.n > 1 ? o.n + ' of your tickets can move up. ' : 'Your ticket can move up. ') + tiersTxt, cta: ['See upgrades', 'up'], offer: true },
    low: o && o.low ? { t: u3Seats(o.low.lf, o.low.to) + ' for ' + day, b: o.low.k < o.low.n ? 'Enough for ' + o.low.k + ' of your ' + o.low.n + ' ' + ev + ' tickets, ' + (o.low.vary ? 'from ' : '') + RP(o.low.min, 13) + ' extra per ticket.' : 'Your ' + u3Who(o.low.es) + ' for ' + ev + ' can move up ' + (o.low.vary ? 'from ' : 'for ') + RP(o.low.min, 13) + ' extra each.', cta: ['See upgrades', 'up'], offer: true }
      : { none: 'Sent when a tier has 5 or fewer seats. Set Stock to Low in Config.' },
    resume: v ? { t: 'Your ' + tname(v.to) + ' upgrade is ready to pay', b: 'We kept your selection: ' + tixW(savedPick(v).k) + ' for ' + ev + ', ' + RP(savedPick(v).tot + U3_FEE * savedPick(v).k, 13) + ' in total.', cta: ['Review and pay', 'rev'], offer: true } : { none: 'No saved selection.' },
    ci: { t: 'You’re checked in', b: 'Upgrades are ' + DISC + '% off today. ' + (o ? o.avail.map(x => tname(x.to) + ' ' + (x.vary ? 'from ' : '') + RP(Math.round(x.minFull * (100 - DISC) / 100), 13)).join(' or ') + (o.avail.length > 1 ? ', extra per ticket.' : ' extra per ticket.') : ''), cta: ['See upgrades', 'ci'], offer: true },
    paid: L.length ? { t: 'Your upgrade is confirmed', b: u3PaidTxt(L) + '. Show the new QR ' + (one ? 'code' : 'codes') + ' at the gate. The old ' + (one ? 'one no longer works.' : 'ones no longer work.'), cta: ['View tickets', 'tix'] }
      : { none: 'No upgrade has been paid yet. Use the Receipt messages step to see this moment.' },
    failed: { t: 'Your upgrade didn’t go through', b: 'The payment was declined and you weren’t charged. Your selection is saved to try again.', cta: ['Try again', 'rev'] },
  };
  return Object.assign({ m }, C0[m]);
}
const lockNt = (act, k, icon, app, time, title, body) => '<button class="fnt u3-nt" data-act="' + act + '"' + (k ? ' data-k="' + k + '"' : '') + '>' + icon + '<span class="u3-nt__tx"><span class="u3-nt__top"><b>' + app + '</b><em>' + time + '</em></span><strong>' + title + '</strong><span>' + body + '</span></span></button>';
const lockWrap = inner => '<div class="vno fnl u-lock u3"><img class="vl-lock" src="assets/lock-icon.png" alt="Locked"><div class="vl-date">' + new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + '</div><div class="vl-time">' + nowClock() + '</div><div class="fnts">' + inner + '</div></div>';
SCREENS.ulock = function () {
  const m = msgM(), c = msgContent(m);
  if (c.none) return lockWrap('<div class="u3-nt u3-nt--note">' + wi('circle-info', 20) + '<span class="u3-t-body-s">' + c.none + '</span></div>');
  return lockWrap(lockNt('u_msgopen', c.cta[1], WBK_ICON, 'webook', 'now', c.t, c.b)
    + lockNt('u_msgch', 'email', MAIL_IC, 'Mail', '1m ago', 'webook', c.t)
    + lockNt('u_msgch', 'wa', WA_IC, 'WhatsApp', '1m ago', 'webook', c.t));
};
const msgNone = why => '<div class="u3 u3-msgnone">' + wi('circle-info', 24) + '<p class="u3-t-body u3-c1">' + why + '</p><button class="u3-btn u3-btn--tertiary u3-btn--m" data-act="u_msgback">Back</button></div>';
// Offer email: Mail chrome (host), Webook body in DS3 (Display-XS headline, BookingListCard media, tier blocks, one Primary L action)
SCREENS.umail = function () {
  const m = msgM(), c = msgContent(m), o = u3Offer();
  const chrome = body => '<div class="u3 u3-mail"><div class="u3-mail__bar"><button class="u3-mail__back" data-act="u_msgback">' + wi('chevron-left', 24) + '<span>Inbox</span></button></div><div class="u3-mail__scroll">' + body + '</div></div>';
  if (c.none) return chrome(msgNone(c.none));
  const head = '<div class="u3-mail__head"><p class="u3-t-title-body u3-c1">' + c.t + '</p><div class="u3-mail__from"><img src="assets/app-icon.png" alt="" width="40" height="40"><div><b class="u3-t-body-bold u3-c1">webook</b><span class="u3-t-body-s u3-c2">To: you</span></div><span class="u3-t-body-s u3-c2">now</span></div></div>';
  const who = x => { const fs0 = RANK.filter(f => x.es.some(t => t.tier === f)); return x.vary ? 'For all ' + x.n + ' tickets: ' + fs0.map(f => { const k0 = x.es.filter(t => t.tier === f).length; return RP(diff(f, x.to).price, 11) + (k0 > 1 ? ' each for ' : ' for ') + k0 + ' ' + tname(f); }).join(', ') : 'For your ' + u3Who(x.es); };
  const off = n => Math.round(n * (100 - DISC) / 100);
  const tierBlock = (x, ci) => '<section class="u3-mail__tier"><div class="u3-mail__tiertop">' + u3Badge(x.to) + '<div class="u3-mail__tiername"><b class="u3-t-body-l-bold u3-c1">' + tname(x.to) + '</b><span class="u3-t-body-s u3-c2">' + TIERS[x.to].cap[0] + '</span></div><span class="u3-pricecol">' + (ci ? '<span class="u3-pricecol__disc"><s>' + RP(x.minFull, 8) + '</s><span class="u3-cpos">' + DISC + '% off</span></span>' : '') + '<span class="u3-pricecol__now u3-t-body-l-bold u3-c1">' + (x.vary ? '<span class="u3-pricecol__from u3-t-body-l">From</span>' : '') + RP(ci ? off(x.minFull) : x.min, 15) + '</span><span class="u3-pricecol__unit">extra per ticket</span></span></div>'
    + '<p class="u3-t-body-s u3-c2">' + (ci ? 'For your ' + u3Who(x.es) : who(x)) + '</p>'
    + '<ul class="u3-mail__perks">' + u3GainK(x.src, x.to).slice(0, 3).map(k => '<li>' + wi('checkmark-1', 16) + '<span class="u3-t-body-s u3-c1">' + pname(k) + '</span></li>').join('') + '</ul></section>';
  let body;
  if (m === 'paid') {
    const L = u3PaidLines(), g = u3Moves(L), ex = U.last ? U.last.extras || [] : [], tot = U.last ? U.last.total - (U.last.refunded || 0) : 0;
    const fee0 = U3_FEE * L.length, vat = Math.round(tot * 15 / 115 * 100) / 100;
    const pl = (k, v) => '<div class="u3-pline"><span class="u3-t-body-s u3-c2">' + k + '</span><span class="u3-t-body-s u3-c1">' + v + '</span></div>';
    body = '<h1 class="u3-t-display-xs u3-c1">Your upgrade is confirmed</h1><p class="u3-t-body-l u3-c1">' + c.b + '</p>'
      + '<div class="u3-mail__lines">' + g.map(x => pl(tname(x.from) + ' to ' + tname(x.to) + ' · ' + tixW(x.n), RP(x.price, 13))).join('')
      + ex.map(x => pl((x.n > 1 ? x.n + ' × ' : '') + pname(x.xid), RP(x.price, 13))).join('') + (fee0 && tot ? pl('Upgrade fee', RP(Math.min(fee0, tot), 13)) : '')
      + '<hr class="u3-pline__rule"><div class="u3-pline u-paidline"><span class="u3-t-body-l-bold u3-c1">Total paid Incl. VAT</span><span class="u3-t-title-section u3-c1">' + RP(tot, 18, { lg: 1 }) + '</span></div>'
      + '<div class="u3-pline"><span class="u3-t-caption-1 u3-c2">VAT</span><span class="u3-t-caption-1 u3-c2"><span class="u3-price">' + rial(11) + '<span>' + NF2(vat) + '</span></span></span></div>'
      + '<p class="u3-t-caption-1 u3-c2">Order ' + (U.last ? U.last.id : EV().order) + ' · Paid with ' + (U.pm === 'card' ? 'card' : 'Apple Pay') + '</p></div>'
      + '<button class="u3-btn u3-btn--primary u3-btn--l u3-btn--full" data-act="u_msgopen" data-k="tix">View tickets</button>'
      + '<p class="u3-t-body-s u3-c2">Your receipt is attached. The original booking stays in your order history.</p>';
  } else if (m === 'failed') {
    body = '<h1 class="u3-t-title-screen u3-c1">Your upgrade didn’t go through</h1><p class="u3-t-body-l u3-c1">The payment was declined, so you weren’t charged. Your selection is saved while places are available.</p>'
      + '<button class="u3-btn u3-btn--primary u3-btn--l u3-btn--full" data-act="u_msgopen" data-k="rev">Try again</button>';
  } else {
    // the offer moments share one layout: headline, the fact, the event, what it is about, one action
    const head1 = m === 'open' ? 'Upgrades are open' : c.t;
    const lead = m === 'open' ? tixW(o.n) + ' for Counter-Strike 2 on ' + CSM + ' can move to ' + o.avail.map(x => tname(x.to)).join(' or ') + '.' : c.b;
    const v = o.tiers.find(x => x.to === 'vip' && !x.sold) || o.min;
    const saved = () => { const sp = savedPick(v), es = sp.es, fee = U3_FEE * sp.k;
      const pl = (k, n) => '<div class="u3-pline"><span class="u3-t-body-s u3-c2">' + k + '</span><span class="u3-t-body-s u3-c1">' + RP(n, 13) + '</span></div>';
      return '<div class="u3-mail__lines">' + RANK.filter(r => es.some(t => t.tier === r)).map(r => { const n = es.filter(t => t.tier === r).length; return pl(tname(r) + ' to ' + tname(v.to) + ' · ' + tixW(n), diff(r, v.to).price * n); }).join('')
        + pl('Upgrade fee', fee) + '<hr class="u3-pline__rule"><div class="u3-pline"><span class="u3-t-body-bold u3-c1">Total Incl. VAT</span><span class="u3-t-body-bold u3-c1">' + RP(sp.tot + fee, 13) + '</span></div></div>'; };
    const mid = m === 'resume' ? saved() : m === 'low' ? tierBlock(o.tiers.find(x => x.to === o.low.to)) : o.avail.map(x => tierBlock(x, m === 'ci')).join('');
    body = '<h1 class="u3-t-display-xs u3-c1">' + head1 + '</h1><p class="u3-t-body-l u3-c1">' + lead + '</p>'
      + '<p class="u3-t-body-s u3-c2">Counter-Strike 2 · EWC 26 · ' + CSM + ' · 4:00 PM · Esports World Cup Arena</p>' + mid
      + '<button class="u3-btn u3-btn--primary u3-btn--l u3-btn--full" data-act="u_msgopen" data-k="' + c.cta[1] + '">' + c.cta[0] + '</button>'
      + '<p class="u3-t-body-s u3-c2">' + (m === 'resume' ? 'Your selection is saved while places are available. Your new tickets and QR codes appear in the app as soon as you pay.'
        : 'Prices are the extra per ticket and include VAT. An upgrade fee of ' + RP(U3_FEE, 11) + ' per ticket is added at checkout. Your new tickets and QR codes appear in the app as soon as you pay.') + '</p>';
  }
  const why = c.offer ? 'You’re getting this because you booked Counter-Strike 2 on webook. We send at most one upgrade offer a day.' : m === 'failed' ? 'You’re getting this because you tried to upgrade tickets on webook.' : 'You’re getting this because you upgraded tickets on webook.';
  return chrome(head + '<article class="u3-mail__body"><img class="u3-mail__logo" src="existing/assets/logo-wbk.svg" alt="webook" height="20"><img class="u3-mail__poster" src="assets/cs2.webp" alt="">' + body
    + '<footer class="u3-mail__foot u3-t-caption-1 u3-c2"><p>' + why + '</p>' + (c.offer ? '<p><button class="u3-inlinelink" data-act="u_msgstop">Stop upgrade offers</button> · <button class="u3-inlinelink" data-act="u_privacy">Privacy</button></p>' : '') + '<p>webook.com, Riyadh, Saudi Arabia</p></footer></article>');
};
// WhatsApp business chat: WhatsApp chrome and bubbles (host); the template words follow DS3 copy rules.
// One template for every moment: art (offers only), headline, one short line, figures as rows, small print, then the buttons
// inside the same card. Offers can be stopped; receipt and payment messages are service messages.
const waRow = (k, v, cls) => '<div class="u3-wa__row' + (cls ? ' ' + cls : '') + '"><span>' + k + '</span><span>' + v + '</span></div>';
// composer icons: WhatsApp host chrome, like the app icon above
const waIc = d => '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const WA_CAM = waIc('<path d="M4 8h3l1.8-2.5h6.4L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>'), WA_MIC = waIc('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>');
function waParts(m, c, o) {
  const hi = 'Hi Noura, ', fee = 'Extra per ticket, VAT included. A ' + RP(U3_FEE, 12) + ' upgrade fee per ticket is added at checkout.';
  const offerRows = disc => o.avail.map(x => waRow(tname(x.to), (disc ? '<s>' + RP(x.minFull, 11) + '</s> ' : '') + (x.vary ? 'from ' : '') + '<b>' + RP(disc ? Math.round(x.minFull * (100 - DISC) / 100) : x.min, 13) + '</b>')).join('');
  const can = () => (o.n > 1 ? o.n + ' of your tickets can move up' : 'your ticket can move up');
  if (m === 'open') return { head: 'Upgrades are open', text: hi + can() + '.', rows: offerRows(), small: fee };
  if (m === 'before') return { head: 'Counter-Strike 2 is on ' + U3_DAYS[D_CS.getDay()], text: hi + can() + ' before the event.', rows: offerRows(), small: fee };
  if (m === 'low') return { head: c.t, text: hi + c.b.charAt(0).toLowerCase() + c.b.slice(1), rows: '', small: 'VAT included. A ' + RP(U3_FEE, 12) + ' upgrade fee per ticket is added at checkout.' };
  if (m === 'ci') return { head: 'You’re checked in', text: hi + 'upgrades are ' + DISC + '% off today.', rows: offerRows(true), small: fee };
  if (m === 'resume') {
    const v = o.tiers.find(x => x.to === 'vip' && !x.sold) || o.min, sp = savedPick(v), es = sp.es, f = U3_FEE * sp.k;
    const rows = RANK.filter(r => es.some(t => t.tier === r)).map(r => { const n = es.filter(t => t.tier === r).length; return waRow(tname(r) + ' to ' + tname(v.to) + ' × ' + n, RP(diff(r, v.to).price * n, 13)); }).join('')
      + waRow('Upgrade fee', RP(f, 13)) + waRow('Total incl. VAT', RP(sp.tot + f, 13), 'is-total');
    return { head: c.t, text: hi + 'we kept your selection while places are available.', rows: rows, small: '' };
  }
  if (m === 'paid') {
    const L = u3PaidLines(), one = L.length === 1, ex = U.last ? U.last.extras || [] : [], tot = U.last ? U.last.total - (U.last.refunded || 0) : 0, f = U3_FEE * L.length;
    const rows = u3Moves(L).map(x => waRow(tname(x.from) + ' to ' + tname(x.to) + ' × ' + x.n, RP(x.price, 13))).join('')
      + ex.map(x => waRow((x.n > 1 ? x.n + ' × ' : '') + pname(x.xid), RP(x.price, 13))).join('') + (f && tot ? waRow('Upgrade fee', RP(Math.min(f, tot), 13)) : '') + waRow('Total paid incl. VAT', RP(tot, 13), 'is-total');
    return { head: 'Your upgrade is confirmed', text: u3PaidTxt(L) + '. Show the new QR ' + (one ? 'code' : 'codes') + ' at the gate. The old ' + (one ? 'one no longer works.' : 'ones no longer work.'), rows: rows, small: 'Order ' + (U.last ? U.last.id : EV().order) };
  }
  return { head: c.t, text: hi + 'the payment was declined and you weren’t charged.', rows: '', small: 'Your selection is saved to try again.' };
}
SCREENS.uwa = function () {
  const m = msgM(), stopped = !!U.waStop, c = msgContent(m, stopped), o = u3Offer();
  const head = '<div class="u3-wa__head"><button class="u3-wa__back" data-act="u_msgback" aria-label="Back">' + wi('chevron-left', 24) + '</button><img src="assets/app-icon.png" alt="" width="38" height="38"><div class="u3-wa__who"><b>webook ' + wi('check-circle-filled', 14) + '</b><span>Official business account</span></div></div>';
  if (c.none) return '<div class="u3 u3-wa">' + head + '<div class="u3-wa__thread">' + msgNone(c.none) + '</div></div>';
  const p = waParts(m, c, o);
  const card = '<div class="u3-wa__msg"><div class="u3-wa__card">'
    + (c.offer ? '<img class="u3-wa__img" src="assets/cs2.webp" alt="">' : '')
    + '<div class="u3-wa__body"><p class="u3-wa__title">' + p.head + '</p><p class="u3-wa__meta">Counter-Strike 2 · ' + CSM + ' · 4:00 PM</p><p>' + p.text + '</p>'
    + (p.rows ? '<div class="u3-wa__rows">' + p.rows + '</div>' : '') + (p.small ? '<p class="u3-wa__small">' + p.small + '</p>' : '')
    + '<div class="u3-wa__end"><span>' + (c.offer ? 'Upgrade offers from webook' : 'webook') + '</span><span>' + (c.offer ? '18:00' : '20:14') + '</span></div></div>'
    + '<button class="u3-wa__btn" data-act="u_msgopen" data-k="' + c.cta[1] + '">' + wi('arrow-up-right', 16) + c.cta[0] + '</button>'
    + (c.offer ? '<button class="u3-wa__btn" data-act="u_wastop"' + (stopped ? ' disabled' : '') + '>' + wi('arrow-left', 16) + 'Stop upgrade offers</button>' : '') + '</div></div>';
  const reply = c.offer && stopped ? '<div class="u3-wa__mine"><p>Stop upgrade offers</p><span class="u3-wa__time">18:02 ' + wi('douple-checkmark-1', 14) + '</span></div><div class="u3-wa__msg"><div class="u3-wa__bubble"><p>Done. We won’t send upgrade offers for this booking. Your tickets and reminders still come here.</p><span class="u3-wa__time">18:02</span></div></div>' : '';
  const note = '<p class="u3-wa__note">Messages from webook come here because you ' + (c.offer ? 'chose WhatsApp for upgrade offers.' : 'added WhatsApp reminders to this booking.') + '</p>';
  const composer = '<div class="u3-wa__composer" aria-hidden="true">' + lu('plus', 24) + '<span>Message</span>' + WA_CAM + WA_MIC + '</div>';
  return '<div class="u3 u3-wa">' + head + '<div class="u3-wa__thread"><p class="u3-wa__day">Today</p>' + note + card + reply + '</div>' + composer + '</div>';
};

// ---------- Choose your upgrade, V2 (sidebar "Upgrade page layout"): one snapping card per tier, picked with a radio ----------
// Built from the V1 page so prices, seats and rules stay identical. Each card carries everything needed to compare (price per
// ticket, offer, seats, every benefit as included or not), so there is no Compare tiers link. The first tier is picked on
// arrival; the dock shows the total for the pick and Continue.
const v2On = () => NEWF() && !addOnly() && U.cfgv === 'v2';
const V2_PERKS = ['seat', 'fan', 'lounge', 'gift', 'hall', 'fast', 'meal', 'front'];
function v2Assign(to) {
  const a = asgOf(), el = eligFor(to).sort((x, y) => TIERS[x.tier].rank - TIERS[y.tier].rank), k = Math.min(el.length, left(to));
  Object.keys(a).forEach(id => { delete a[id]; }); el.slice(0, k).forEach(t => { a[t.id] = to; });
}
const v2Want = t => Math.min(eligFor(t).length, left(t));
function v2Default() {   // radios always have one choice: kept complete, and the first card that can be bought on arrival
  if (!v2On() || !selT().length) return;
  const cur = Object.values(asgOf())[0], first = [U.wantT].concat(targets().slice().reverse()).find(x => targets().includes(x) && v2Want(x) > 0);   // wantT: the tier picked before the tickets were changed
  if (cur && v2Want(cur) > 0) { if (cntTo(cur) !== v2Want(cur)) { v2Assign(cur); save(); } return; }
  if (!first) return;
  v2Assign(first); U.v2t = first; if (!cur) U.v2auto = true; save();
  if (cur) setTimeout(() => u3Toast(tname(cur) + ' is sold out. ' + tname(first) + ' is picked.'), 60);
}
// dock: the total for everything chosen (upgrade fee and VAT included), then the action; the total opens the full math
function v2Total(tmp) {
  const bar = tmp.querySelector('.u3-dock__bar'), tt = totals(), n = tt.nUp + tt.nEx;
  if (!bar || !n) return;
  const what = (tt.nUp ? tt.nUp + (tt.nUp === 1 ? ' upgrade' : ' upgrades') + (tt.nEx ? '' : ' to ' + tname(Object.values(asgOf())[0])) : '') + (tt.nUp && tt.nEx ? ', ' : '') + (tt.nEx ? tt.nEx + (tt.nEx === 1 ? ' add-on' : ' add-ons') : '');
  const wrap = tmp.querySelector('.u3-dockwrap'); if (wrap) wrap.classList.add('v2-foot');   // the same footer as Review and pay
  bar.classList.add('v2-total'); bar.setAttribute('aria-label', 'Total ' + NF(tt.total) + ' riyals for ' + what + ', fee and VAT included. Show how it adds up');
  bar.innerHTML = '<span class="v2-total__l"><span class="u3-t-body-bold u3-c1">' + what + '</span><span class="u3-t-caption-1 u3-c2">Fee and VAT included</span></span>'
    + '<span class="v2-total__v u3-t-body-l-bold u3-c1" aria-live="polite">' + RP(tt.total, 14, { num: 1 }) + wi('chevron-down-medium', 16) + '</span>';
}
function v2Page(html) {
  const tmp = document.createElement('div'); tmp.innerHTML = html;
  const tiers = tmp.querySelector('.u3-tiers'), bodyEl = tmp.querySelector('#ubody');
  if (!tiers || !bodyEl) return html;
  const cards = [...tiers.children], ids = cards.map(c => c.dataset.tier), chosen = Object.values(asgOf())[0];
  if (!ids.includes(U.v2t)) U.v2t = chosen && ids.includes(chosen) ? chosen : ids[0];
  const perks = V2_PERKS.filter(k => ids.some(t => TIERS[t].inc.includes(k)));
  cards.forEach((c, i) => {
    const t = ids[i], sold = left(t) <= 0, on = chosen === t;
    const act = c.querySelector('.u3-tier__act'); if (act) act.remove();
    const pe = c.querySelector('.u3-perks, .v2-about');
    if (pe && U.tdet !== 'vis') pe.outerHTML = u3Para(t) || '<ul class="u3-perks v2-perks">' + perks.filter(k => !(k === 'seat' && TIERS[t].inc.includes('front'))).map(k => { const has = TIERS[t].inc.includes(k);
      return '<li class="u3-t-body-s' + (has ? ' u3-c1' : ' is-no') + '">' + wi(has ? 'checkmark-1' : 'minus-medium', 16) + '<span>' + pname(k) + (has ? '' : u3Sr(' not included')) + '</span></li>'; }).join('') + '</ul>';
    c.insertAdjacentHTML('afterbegin', '<button class="v2-radio u3-radio' + (on ? ' is-on' : '') + '" role="radio" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" aria-label="' + tname(t) + (sold ? ', sold out' : ', ' + NF(Math.min(...eligFor(t).map(x => diff(x.tier, t).price))) + ' riyals extra per ticket') + '" data-act="u_v2pick" data-t="' + t + '"' + (sold ? ' disabled' : '') + '>' + (on ? wi('checkmark-1', 14) : '') + '</button>');
    if (!sold) { c.dataset.act = 'u_v2pick'; c.dataset.t = t; }   // the whole card picks it
    c.setAttribute('aria-label', tname(t) + ', ' + (i + 1) + ' of ' + cards.length);
  });
  tiers.className = 'u3 v2-car'; tiers.setAttribute('role', 'radiogroup'); tiers.setAttribute('aria-label', 'Upgrade options, swipe to compare');
  const dotHost = tmp.querySelector('.u3-pagetitle--sec'); if (cards.length > 1) (dotHost || tiers).insertAdjacentHTML(dotHost ? 'beforeend' : 'afterend', '<div class="u3 v2-dots">' + ids.map(t => '<button class="v2-dot' + (t === U.v2t ? ' on' : '') + '" aria-label="Show ' + tname(t) + '" aria-current="' + (t === U.v2t) + '" data-act="u_v2go" data-t="' + t + '"></button>').join('') + '</div>');
  v2Total(tmp);
  bodyEl.classList.add('v2-body');
  return tmp.innerHTML;
}
const v2Card = (car, t) => car.querySelector(':scope > .u3-tier[data-tier="' + t + '"]');
const v2Left = (car, c) => c.offsetLeft - (car.clientWidth - c.offsetWidth) / 2;
function v2Show(t) {   // which card is in view: the dots and the map follow at once, the pick follows when the swipe settles (v2Settle)
  U.v2t = t; VMAP.show(t, document.getElementById('screen'));
  document.querySelectorAll('#screen .v2-dot').forEach(b => { const on = b.dataset.t === t; b.classList.toggle('on', on); b.setAttribute('aria-current', on); });
}
let V2_FROM = null;
// the card you stop on is the tier you buy, so the map, the tick and the total never disagree. A sold-out card can be looked at, not picked
function v2Settle(car, t) {
  if (!car.isConnected || S.screen !== 'ucfg' || U.v2t !== t || v2Want(t) <= 0 || Object.values(asgOf())[0] === t) return;
  V2_FROM = car.scrollLeft; U.v2auto = false; v2Assign(t); U.wantT = t; U.u3hint = null; track('tier_upgrade_add', 'swipe>' + t); save(); draw();
}
function v2Wire() {
  const car = document.querySelector('#screen .v2-car'); if (!car || car._v2) return; car._v2 = true;
  const first = v2Card(car, U.v2t);
  if (first) { if (V2_FROM === null) car.scrollLeft = v2Left(car, first); else { car.scrollLeft = V2_FROM; car.scrollTo({ left: v2Left(car, first), behavior: 'smooth' }); } }   // a redraw keeps the card you were on
  V2_FROM = null;
  const nearest = () => [...car.children].reduce((a, c) => (Math.abs(v2Left(car, c) - car.scrollLeft) < Math.abs(v2Left(car, a) - car.scrollLeft) ? c : a));
  let raf = 0, rest = 0, touch = false;
  const settle = () => { clearTimeout(rest); rest = setTimeout(() => { if (touch || down) { settle(); return; } v2Settle(car, nearest().dataset.tier); }, 180); };
  ['touchstart', 'touchend', 'touchcancel'].forEach(n => car.addEventListener(n, () => { touch = n === 'touchstart'; }, { passive: true }));
  car.addEventListener('scroll', settle, { passive: true });
  car.addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const c = nearest(); if (c.dataset.tier !== U.v2t) { v2Show(c.dataset.tier); save(); } }); }, { passive: true });
  car.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!step || !e.target.classList.contains('v2-radio')) return;
    const rs = [...car.querySelectorAll('.v2-radio:not(:disabled)')], i = rs.indexOf(e.target), to = rs[(i + step + rs.length) % rs.length];
    e.preventDefault(); if (to && to !== e.target) to.click();
  });
  // mouse drag for the desktop preview (touch swipes natively)
  let down = null;
  car.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; down = { x: e.clientX, s: car.scrollLeft, moved: false, i: [...car.children].indexOf(v2Card(car, U.v2t)) }; });
  car.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x; if (!down.moved && Math.abs(dx) < 6) return; if (!down.moved) { down.moved = true; car.classList.add('is-drag'); car.setPointerCapture(e.pointerId); } car.scrollLeft = down.s - dx; });
  const up = e => { if (!down) return; const moved = down.moved, dx = e.clientX - down.x, from = down.i; down = null; if (!moved) return;
    const list = [...car.children], step = Math.abs(dx) > 48 ? (dx < 0 ? 1 : -1) : 0, rtl = getComputedStyle(car).direction === 'rtl';
    const target = step ? list[Math.max(0, Math.min(list.length - 1, from + (rtl ? -step : step)))] : nearest();
    car.scrollTo({ left: v2Left(car, target), behavior: 'smooth' }); v2Show(target.dataset.tier);
    setTimeout(() => car.classList.remove('is-drag'), 400);
    const eat = ev => { ev.stopPropagation(); ev.preventDefault(); }; car.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => car.removeEventListener('click', eat, { capture: true }), 0); };
  car.addEventListener('pointerup', up); car.addEventListener('pointercancel', up);
}
{
  // both layouts end on the same footer: the total with the upgrade fee and VAT in it
  const withTotal = h => { if (!NEWF() || addOnly()) return h; const tmp = document.createElement('div'); tmp.innerHTML = h; v2Total(tmp); return tmp.innerHTML; };
  const cfg = SCREENS.ucfg; SCREENS.ucfg = function () { if (uvOn()) return uvPage(); v2Default(); const h = cfg.apply(this, arguments); return v2On() ? v2Page(h) : withTotal(h); };
  const add = SCREENS.uadd; SCREENS.uadd = function () { return withTotal(add.apply(this, arguments)); };
  // Send tickets with Tap & Play card: the BLVD World cards run as Packages + Cash (rides + cash). Other flows keep their own setup.
  let TP_PREV = null;
  const tpFlowOn = () => new URLSearchParams(location.search).get('flow') === 'tickets' || (document.body.dataset.flow === 'upgrade' && document.body.dataset.sub === 'sendtp');
  function tpSetup() {
    const cards = [...(S.cards || []), ...(S.inactive || [])].filter(c => c.zone === 0);
    if (tpFlowOn()) {
      if (ZC[0].mode !== 'pkg') { TP_PREV = ZC[0].mode; ZC[0].mode = 'pkg'; }
      cards.filter(c => (c.rides || []).some(r => !r.date)).forEach(c => { c.fullRides = c.rides; c.rides = c.rides.filter(r => (!r.cat || r.cat === 'rides') && r.n > 0).map((r, i) => (r.date ? r : mkRide(r.n, r.tot, i ? dayAt(i)[1] : 'today'))); });
    } else if (TP_PREV !== null) { ZC[0].mode = TP_PREV; TP_PREV = null; cards.forEach(c => { if (c.fullRides) { c.rides = c.fullRides; delete c.fullRides; } }); }
  }
  const drTp = draw; draw = function () { tpSetup(); return drTp.apply(this, arguments); };
  const dr = draw; draw = function () { const r = dr.apply(this, arguments); if (S.screen === 'ucfg' && v2On()) v2Wire(); if (S.screen === 'ucfg' && v3On()) uvFit(); UV_LAST = S.screen; u3Hold(); return r; };
}

// ---------- Choose your upgrade, "View first" (sidebar "Upgrade page layout"): the view is the page ----------
// Picked from three directions (29 Dec 2026). The photo at the top is what you see today; pick a tier and it becomes your new view. The map
// sits inside the photo (tap it to swap the two; on the big map a zone can be tapped to pick it). Both tiers are listed with their prices,
// the picked one opens with what you gain. Nothing is picked for the person. An event without photos leads with the map. Styles: css/upgrade-view.css
const v3On = () => NEWF() && !addOnly() && U.cfgv === 'v3';
const uvOn = () => v3On() && selT().length > 0 && targets().length > 0;
let UV_MAP = false, UV_WAS = null, UV_LAST = '';   // map and photo swapped; the view on show before this draw (for the crossfade); the screen drawn last
function uvSync() {   // the person's own pick is kept complete when tickets or stock change; nothing is picked for them
  const cur = Object.values(asgOf())[0], tg = targets();
  if (cur && v2Want(cur) > 0) { if (cntTo(cur) !== v2Want(cur)) { v2Assign(cur); save(); } return; }
  if (cur) { U.asg = {}; U.wantT = null; save(); setTimeout(() => u3Toast(tname(cur) + ' is sold out. Choose another tier.'), 60); return; }
  if (U.wantT && tg.includes(U.wantT) && v2Want(U.wantT) > 0) { v2Assign(U.wantT); save(); }
}
function uvPage() {
  uvSync();
  const b = BOOKS[bookId()], sel = selT(), from = sel[0].tier, tg = targets().slice().reverse(), pick = Object.values(asgOf())[0] || '', one = tg.length === 1;
  if (UV_LAST !== S.screen) { UV_MAP = false; UV_WAS = null; }
  const photo = !!(b.views || {})[from], big = UV_MAP || !photo, show = pick || from, names = {}; RANK.forEach(t => { names[t] = tname(t); });
  const map = act => VMAP.html(b.map || 'arena', { cur: from, to: pick, names, out: RANK.filter(t => t !== from && left(t) <= 0), act: act ? 'u_uvpick' : '', can: act ? tg.filter(t => left(t) > 0) : [], you: 'You’re in ' + tname(from) });
  const pic = (t, cls) => '<div class="uv-pic' + (cls || '') + '"><img class="uv-amb" src="' + b.views[t] + '" alt="" draggable="false"><img class="uv-ph" src="' + b.views[t] + '" alt="The view from ' + tname(t) + '" draggable="false"></div>';
  const hero = big ? '<div class="uv-map">' + map(true) + '</div>' : (UV_WAS && UV_WAS !== show ? pic(UV_WAS) + pic(show, ' is-new') : pic(show));
  UV_WAS = big ? null : show;
  const cap = big ? (pick ? 'You move to' : 'You’re here now') : pick ? 'Your new view' : 'Your view now';
  const pip = !photo ? '' : '<button class="uv-pip uv-glass" data-act="u_uvmap" aria-label="' + (big ? 'Show the view' : 'Show the venue map') + '">' + (big ? '<img src="' + b.views[show] + '" alt="" draggable="false">' : map(false)) + '<span class="uv-pip__ic" aria-hidden="true">' + lu(big ? 'eye' : 'map-pin', 14) + '</span></button>';
  const small = t => (b.views || {})[t] ? '<img src="' + b.views[t] + '" alt="" draggable="false">' : standScene(t);
  const row = to => {
    const el = eligFor(to), lf = left(to), out = lf <= 0, on = pick === to, open = !out && (on || one), d = diff(from, to), g = uzGains(from, to), few = !out && lf < el.length ? lf + ' left for ' + el.length + ' tickets' : '';
    const n = Math.min(4, g.length), more = g.length - n;
    const tags = out ? '' : (d.disc ? '<span class="u3-tprice__off u3-t-caption-1-bold">' + d.disc + '% off</span>' : '') + (lf <= LOW_SEATS ? u3FewSeats() : '');
    const price = out ? '' : '<span class="uv-pr"><span class="u3-t-body-l-bold u3-c1">' + RP(d.price, 15, { num: 1 }) + '</span>' + (d.disc ? '<s class="u3-t-caption-1 u3-c2">' + RP(d.full, 10) + '</s>' : '') + '<span class="u3-t-caption-1 u3-c2 uv-per">extra per ticket</span></span>';
    const say = tname(to) + (out ? ', sold out' : ', ' + NF(d.price) + ' riyals extra per ticket' + (few ? ', ' + few : ''));
    return '<div class="uv-t' + (on ? ' is-on' : '') + (open ? ' is-open' : pick || out ? ' is-min' : '') + (out ? ' is-out' : '') + '" data-tier="' + to + '"><button class="uv-row" role="radio" aria-checked="' + on + '" aria-label="' + say + '" data-act="u_uvpick" data-t="' + to + '"' + (out ? ' disabled' : '') + '>'
      + '<span class="uv-th" aria-hidden="true">' + small(to) + '</span><span class="uv-tx"><b class="u3-t-body-l-bold">' + tname(to) + '</b>'
      + '<span class="u3-t-body-s u3-c2 uv-at">' + (out ? 'Sold out' : few || TIERS[to].cap[0].split(',')[0]) + '</span>' + price
      + (out || open || pick ? '' : '<span class="uv-ics">' + g.slice(0, n).map(k => lu(UZ_ICON[k], 20)).join('') + (more > 0 ? '<span class="u3-t-caption-1-bold">+' + more + '</span>' : '') + '</span>') + '</span>'
      + (out ? '' : '<span class="u3-radio' + (on ? ' is-on' : '') + '" aria-hidden="true">' + (on ? wi('checkmark-1', 14) : '') + '</span>') + '</button>' + (tags ? '<span class="uv-tags">' + tags + '</span>' : '')
      + (open ? '<ul class="uv-g" aria-label="What you gain">' + g.slice(0, n).map(k => '<li><i aria-hidden="true">' + lu(UZ_ICON[k], 20) + '</i><span class="u3-t-caption-1 u3-c1">' + uzTxt(k) + '</span></li>').join('')
        + '<li><button data-act="u_tdet" data-f="' + from + '" data-t="' + to + '" aria-label="' + tname(to) + ' ticket details"><i class="u3-t-body-s-bold" aria-hidden="true">' + (more > 0 ? '+' + more : wi('chevron-right', 18)) + '</i><span class="u3-t-caption-1 u3-c1">Details</span></button></li></ul>' : '') + '</div>'; };
  const foot = document.createElement('div'); foot.innerHTML = dock(totals()); v2Total(foot);
  const none = '<div class="u3 u3-dockwrap v2-foot"><div class="u3-dock"><div class="u3-dock__bar v2-total"><span class="v2-total__l"><span class="u3-t-body-bold u3-c1">Pick a tier to see your total</span><span class="u3-t-caption-1 u3-c2">Prices include VAT</span></span></div><button class="u3-btn u3-btn--cta u3-btn--l u3-btn--full" disabled>Continue</button></div></div>';
  return u3FlowTop(true, EV().short, EV().dm + ' · ' + EV().time)
    + '<div class="body u-body uv" id="ubody" data-show="' + show + '"><div class="u3 uv-in' + (big ? ' is-map' : '') + (photo ? ' has-photo' : '') + (pick ? '' : ' is-none') + '"><div class="uv-hero">' + hero
    + '<button class="uv-who uv-glass" data-act="u_editsel" aria-label="' + sel.length + ' ' + tname(from) + (sel.length === 1 ? ' ticket' : ' tickets') + '. Change tickets"><span class="u3-t-body-s">' + sel.length + ' ' + tname(from) + (sel.length === 1 ? ' ticket' : ' tickets') + '</span><i aria-hidden="true"></i><span class="u3-t-body-s-bold">Change</span></button>'
    + '<p class="uv-cap" aria-live="polite"><span class="u3-t-body-s-bold">' + cap + '</span><b class="u3-t-title-screen">' + tname(show) + '</b></p>' + pip + '</div>'
    + '<div class="uv-main"><div class="uv-tt"><h1 class="u3-t-title-section u3-c1">Choose your upgrade</h1>' + (one ? '' : '<button class="u3-btn u3-btn--secondary u3-btn--s" data-act="u_cmpall" aria-label="Compare tiers">Compare</button>') + '</div>'
    + '<div class="uv-list" role="radiogroup" aria-label="Upgrade options">' + tg.map(row).join('') + '</div></div></div></div>' + (pick ? foot.innerHTML : none);
}
// the photo takes the room the tiers leave between the header and the total, so everything shows without scrolling where the phone allows it (the big map needs more room than a photo: 280)
function uvFit() {
  const sc = document.getElementById('screen'), body = sc && sc.querySelector('.uv'); if (!body) return;
  const k = sc.getBoundingClientRect().width / sc.offsetWidth || 1, top = sc.getBoundingClientRect().top, px = r => r / k, hd = px(sc.querySelector('.hdr').getBoundingClientRect().bottom - top);
  const dk = sc.querySelector('.u3-dockwrap'), foot = dk ? px(sc.getBoundingClientRect().bottom - dk.getBoundingClientRect().top) : 144, main = body.querySelector('.uv-main').offsetHeight;
  body.style.setProperty('--uv-hd', Math.round(hd) + 'px'); body.style.setProperty('--uv-foot', Math.round(foot) + 'px');
  body.style.setProperty('--uv-hero', Math.round(Math.max(hd + (body.querySelector('.is-map') ? 280 : 190), Math.min(460, sc.offsetHeight - foot - main - 12))) + 'px');
}
window.addEventListener('resize', () => { if (S.screen === 'ucfg' && v3On()) uvFit(); });

// ---------- actions ----------
// sheet slides away first, then the order summary page eases in
let sumBusy = false;
function openSummary(scr, pre) {
  if (sumBusy) return; sumBusy = true;
  const had = !!S.sheet; S.sheet = null; if (had) draw();
  setTimeout(() => {   // an open sheet closes first; from a page (Order and invoice on the tickets page) it opens at once
    if (pre) pre(); nav(scr); S.sumView = true; draw();
    const sc = document.getElementById('screen'); if (sc) { sc.classList.add('u-enter'); setTimeout(() => sc.classList.remove('u-enter'), 450); }
    sumBusy = false;
  }, had ? 230 : 0);
}
const USCR = ['ulock', 'umail', 'uwa', 'usel', 'ssel', 'uhome', 'ubook', 'umt', 'ucfg', 'urev', 'uproc', 'ufail', 'udone', 'uorig', 'uev', 'uadd', 'sinv', 'sproc', 'ssent', 'slinkgen', 'slink', 'upastp', 'upinvp', 'uptier', 'upick', 'rsel', 'rprice', 'rrev', 'rproc', 'rdone'];
// Full-screen steps (Choose tickets, Choose tickets to send) are PAGES: page header with the progressive blur, body, blurred dock.
// The content is still built by SHEETS.usel / SHEETS.ssel; this only re-wraps it as header + body + dock.
function pageFromSheet(name, trailHtml) {
  const t = document.createElement('div'); t.innerHTML = SHEETS[name]();
  const dr = t.querySelector('.drawer'); if (!dr) return '';
  const title = (dr.querySelector('.uph-t .h22') || {}).textContent || '', db = dr.querySelector('.db'), ft = dr.querySelector('.u-foot');
  return hdr({ lead: 'back', title: title, center: true, trailHtml: trailHtml }) + '<div class="body us-pg" id="ubody">' + (db ? db.innerHTML : '') + '</div>'
    + (ft ? '<div class="dock solid u-dock us-foot2">' + ft.innerHTML + '</div>' : '');
}
SCREENS.usel = () => pageFromSheet('usel', '<button class="bi" data-act="u_intro_open" aria-label="How upgrades work">' + luP('help', 22) + '</button>');
SCREENS.ssel = () => pageFromSheet('ssel', '<button class="bi" data-act="u_sintro_open" aria-label="How sending works">' + luP('help', 22) + '</button>');
const USHEET = ['u3exit', 'u3sum', 'u3tier', 'u3sel','ucmpall', 'utdet', 'uintro', 'sintro', 'uxs', 'ucur', 'uleave', 'utinfo', 'uaq', 'usel', 'utier', 'usum', 'uxdet', 'ureprice', 'ubusy', 'uqr', 'uwb', 'ssel', 'swhy', 'scontacts', 'sstat', 'srev', 'srdone', 'upast', 'upinv', 'rmanage'];
// select / deselect on the ticket sheet: toggle the cards in place so CSS transitions run, refresh footer and group headers now, redraw after the motion
// sheets whose content does not run under the footer (nothing to scroll) get a footer with no background
function sheetFootCheck() {
  document.querySelectorAll('#sheet-wrap .u-sheet').forEach(sh => {
    const db = sh.querySelector(':scope > .db'), ft = sh.querySelector(':scope > .u-foot'); if (!db) return;
    if (!ft) { sh.classList.remove('u-noscroll'); return; }
    const kids = [...db.children].filter(c => c.getBoundingClientRect().height > 0); const last = kids[kids.length - 1];
    const lastB = last ? last.getBoundingClientRect().bottom : 0, footT = ft.getBoundingClientRect().top;
    sh.classList.toggle('u-noscroll', lastB <= footT - 4);   // blurred only while content still runs under the footer: transparent when it fits and again at the end of the scroll
  });
  // pages: same rule for the bottom dock
  document.querySelectorAll('#screen .dock.u-dock').forEach(dk => {
    const body = document.querySelector('#screen .body'); if (!body) return;
    const kids = [...body.children].filter(c => !c.matches('.u-pb, .u-stickpad') && c.getBoundingClientRect().height > 0); const last = kids[kids.length - 1];
    const lastB = last ? last.getBoundingClientRect().bottom : 0;
    dk.classList.toggle('u-dend', lastB <= dk.getBoundingClientRect().top - 4);
  });
}
window.__sheetFootCheck = sheetFootCheck;
function pickAnim(ids) {
  const w = document.getElementById('screen');
  if (!w || (S.screen !== 'usel' && S.screen !== 'ssel') || !w.querySelector('.us-card, .xtk-sel')) { draw(); return; }
  const chosen = S.screen === 'ssel' ? SND.ids : U.sel;
  const t = document.createElement('div'); t.innerHTML = SCREENS[S.screen]();
  ids.forEach(id => {
    const el = w.querySelector('.us-card[data-id="' + id + '"], .xtk-sel[data-id="' + id + '"]'); if (!el) return;
    { const op = w.querySelector('.tps-pk[data-id="' + id + '"]'), np = t.querySelector('.tps-pk[data-id="' + id + '"]'); if (op && np) op.replaceWith(np); }   // the card switch comes and goes with the selection
    const on = chosen.includes(id); el.classList.toggle('on', on); el.setAttribute('aria-checked', on);
    const r = el.querySelector('.us-cta, .us-rad'); if (r) r.classList.toggle('on', on);
    // bring the tapped card (and the peek card under it) fully into view, clear of the header and the footer
    if (ids.length === 1 && on) { const tgt = el.nextElementSibling && el.nextElementSibling.matches('.us-pk, .xtk-lc') ? el.nextElementSibling : el; el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); if (tgt !== el) tgt.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  });
  const nf = t.querySelector('.us-foot2'), of = w.querySelector('.us-foot2');
  if (nf && of) { [...of.children].filter(c => !c.classList.contains('u-pb')).forEach(c => c.remove()); [...nf.children].filter(c => !c.classList.contains('u-pb')).forEach(c => of.appendChild(c)); }   // keep the blur layers, swap only the content
  const ng = t.querySelectorAll('.ts-gh'), og = w.querySelectorAll('.ts-gh'); ng.forEach((g, i) => { if (og[i]) og[i].innerHTML = g.innerHTML; });
  requestAnimationFrame(sheetFootCheck);
}
// after paying: no reveal animation (the trash can was removed on 13 Dec); go straight on ('after', e.g. the confirmation) or to My Tickets
function playReveal(rv, after) {
  U.mtTab = 'tickets'; rv.played = true;
  if (after) after(); else nav('umt');
}
// screen order of the upgrade flow: deeper = forward, shallower = back (drives the slide direction)
const DEPTH = { uhome: 0, ubook: 1, uev: 2, umt: 2, uptier: 2.3, upick: 2.5, ucfg: 3, uadd: 3.5, urev: 4, uproc: 5, ufail: 5, udone: 6, uorig: 6, rsel: 3, rprice: 3.5, rrev: 4, rproc: 5, rdone: 6 };
// the stacked booking card opens into its tickets: the card clones fade out while the ticket cards fan out from the stack
document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('.ub-ev[data-stk]'); const ph = document.getElementById('phone'); if (!b || !ph) { window.__stkFrom = null; return; } window.__stkFrom = { r: b.getBoundingClientRect(), n: +b.dataset.stk, ghost: b.cloneNode(true), sh: b.style.getPropertyValue('--stk') }; }, true);
function stkOpen(from) {
  const ph = document.getElementById('phone'), sc = document.getElementById('screen'); if (!ph || !sc || !from) return false;
  const cards = [...sc.querySelectorAll('.tp-card')].slice(0, 5); if (!cards.length) return false;
  const pr = ph.getBoundingClientRect(), k = pr.width / ph.offsetWidth || 1, g = from.ghost;
  g.removeAttribute('data-act'); g.style.cssText += ';position:absolute;z-index:60;margin:0!important;pointer-events:none;width:' + from.r.width / k + 'px;left:' + (from.r.left - pr.left) / k + 'px;top:' + (from.r.top - pr.top) / k + 'px;box-shadow:' + from.sh + '!important';
  ph.appendChild(g);
  g.animate([{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }).onfinish = () => g.remove();
  cards.forEach((c, i) => { const r = c.getBoundingClientRect(), d = Math.min(i, 2), inset = d * 8, tx = (from.r.left + inset - r.left) / k, ty = (from.r.top + from.r.height * 0.55 + d * 8 - r.top) / k, sx = Math.max(0.2, (from.r.width - 2 * inset) / r.width);
    c.style.zIndex = 5 - i;
    c.animate([{ transform: 'translate(' + tx + 'px,' + ty + 'px) scaleX(' + sx + ')', opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: 'none', opacity: 1 }], { duration: 560 + i * 60, delay: i * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }).onfinish = () => { c.style.zIndex = ''; }; });
  return true;
}
const nav = (s, sh) => {
  S.sumView = false; const prev = S.screen;
  { const sc0 = document.getElementById('screen'); if (sc0) sc0.classList.remove('u-go-fwd', 'u-go-back', 'u-go-fade'); }
  S.screen = s; S.sheet = sh || null; save(); draw();
  const sc = document.getElementById('screen');
  if (window.__stkFrom && prev === 'ubook' && (s === 'umt' || s === 'uev') && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const f = window.__stkFrom; window.__stkFrom = null; if (stkOpen(f)) return; }
  if (!sc || prev === s || !(prev in DEPTH) || !(s in DEPTH) || matchMedia('(prefers-reduced-motion: reduce)').matches || (U.reveal && !U.reveal.played) || (prev === 'uproc' && s === 'umt')) return;
  const cls = s === 'udone' || s === 'uorig' || prev === 'uproc' ? 'u-go-fade' : DEPTH[s] > DEPTH[prev] ? 'u-go-fwd' : 'u-go-back';
  sc.classList.add(cls); clearTimeout(sc.__goT); sc.__goT = setTimeout(() => sc.classList.remove(cls), 460);
};
const toastU = (a, b, c) => toast(a, b, c);
// From Add-ons to Review and pay the seats are held for HOLD_MS (one clock for both pages): the ring in the header counts down; at zero the person goes back to choose again
let HOLD_END = 0, HOLD_T = 0;
function u3Hold() {
  const on = (S.screen === 'urev' || S.screen === 'uadd') && NEWF() && document.querySelector('#screen .u3-timer');
  if (!on) { clearInterval(HOLD_T); HOLD_T = 0; if (!['uadd', 'urev', 'ufail', 'uproc'].includes(S.screen)) HOLD_END = 0; return; }
  if (!HOLD_END) HOLD_END = Date.now() + HOLD_MS;
  const tick = () => { const el = document.querySelector('#screen .u3-timer'); if (!el) { clearInterval(HOLD_T); HOLD_T = 0; return; }
    const left = Math.max(0, HOLD_END - Date.now()), sec = Math.ceil(left / 1000);
    el.querySelector('b').textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    el.querySelector('.u3-timer__fg').style.strokeDashoffset = String(100 - (left / HOLD_MS) * 100);
    el.classList.toggle('is-low', sec <= 60);
    if (left <= 0) { clearInterval(HOLD_T); HOLD_T = 0; HOLD_END = 0; toastU('Time is up', 'Your places were released. Choose your upgrade again.', 'err'); nav('ucfg'); } };
  clearInterval(HOLD_T); tick(); HOLD_T = setInterval(tick, 1000);
}
// the upgrade explainer's button names the step it leads to (mirrors u_intro_go and startFlow)
function upCta() {
  if (!INTRO_NEXT && ['usel', 'uptier', 'upick', 'ucfg'].includes(S.screen)) return 'Got it';   // opened again inside the flow: it just closes
  if (!eligNow().length) return 'See tickets';
  return 'Select tickets';
}
function startFlow(fromHome, id) {
  S.sheet = null; track('upgrade_banner_tap'); U.cat = 'all'; U.tab = 'up'; U.open = undefined; U.cTab = 'tix'; U.showAll = false; U.mode = ''; U.u3fail = false; U.u3hint = null;
  if (USCR.includes(S.screen) && !['ucfg', 'urev', 'uptier', 'upick', 'uadd', 'uproc', 'ufail', 'udone'].includes(S.screen)) U.u3from = S.screen;   // DS3 rebuild: Back returns to the entry
  if (id) { U.asg = {}; U.sel = [id]; U.pickT = tk(id).tier; track('upgrade_tab_view', 'up'); U.selFrom = 'upick'; nav('upick'); return; }   // from one ticket: its tier is known, so Choose tickets opens with this one ticked
  if (!USCR.includes(S.screen)) U.u3from = S.screen;
  U.pickFrom = ''; U.v2t = U.wantT = null; U.sel = []; U.asg = {};   // a new start: nothing selected
  if (NEWF() && !eligNow().length) { U.mtTab = 'tickets'; nav('umt'); return; }   // every ticket is already as high as it can go
  // Step 1 (stakeholder call, Dec 2026): tickets in more than one tier: choose the tier, then its tickets. One tier: straight to its tickets.
  track('upgrade_tab_view', 'up');
  if (manyTiers()) { nav('uptier'); return; }
  if (NEWF()) { pickTier(eligTiers()[0]); return; }
  U.asg = {};
  U.sel = []; U.selFrom = ''; nav('usel');
}
function openTier(f, to) {
  const cur = allocAt(f, to);
  if (left(to) <= 0 && !cur) return;
  U.ts = { f, to, n: cur || Math.min(1, maxFor(f, to)) || 1 }; track('tier_sheet_open', f + '>' + to); S.sheet = 'utier'; draw();
}
function goReview() {
  const t = totals(); if (!t.nUp && !t.nEx) return;
  U.key = U.key || 'UPG-' + (482913 + U.orders.length) + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  const old = t.total, gone = recheck(), nt = totals().total; U.rev = { total: nt }; track('upgrade_checkout');
  if (gone.length) { U.rp = { removed: gone, total: nt, old }; nav('urev', 'ureprice'); } else nav('urev');
}
function pay() {
  if (U.paying || (!U.agree && !(NEWF() && !addOnly()))) return;
  const o = U.pay;
  if (o === 'applecancel') { U.pay = 'ok'; save(); toastU(T('Payment cancelled', 'تم إلغاء Apple Pay'), T('You haven\u2019t been charged. Your tickets haven\u2019t changed.', 'لم يتم خصم أي مبلغ.')); track('upgrade_payment_result', 'cancel'); return; }
  if (o === 'network') { U.pay = 'ok'; save(); toastU(T('No connection', 'لا يوجد اتصال'), T('Your selection is saved. Check your connection and tap Pay again. You won\u2019t be charged twice.', 'تم حفظ اختيارك. اضغط ادفع مجددًا. يُستخدم نفس مرجع الدفع فلا يتم الخصم إلا مرة واحدة.'), 'err'); track('upgrade_payment_result', 'network'); return; }
  if (o === 'busy') { U.pay = 'ok'; S.sheet = 'ubusy'; save(); draw(); return; }
  const before = U.rev ? U.rev.total : totals().total;
  if (o === 'soldout') { const hi = alList().map(a => a.to).sort((a, b) => TIERS[b].rank - TIERS[a].rank)[0]; if (hi) U.so[hi] = true; }
  if (o === 'reprice') alList().forEach(a => { U.pd[a.to] = (U.pd[a.to] || 0) + 60; });
  if (o === 'discount') U.midDisc = true;
  const gone = recheck(), nt = totals().total;
  if (['soldout', 'reprice', 'discount'].includes(o) || gone.length || nt !== before) {
    const why = o === 'discount' ? 'disc' : o === 'reprice' ? 'up' : ''; U.pay = 'ok'; U.rp = { removed: gone, total: nt, old: before, why }; S.sheet = 'ureprice'; save(); draw(); return;
  }
  charge(o);
}
function charge(o) {
  U.paying = true; S.screen = 'uproc'; S.sheet = null; draw();
  setTimeout(() => {
    U.paying = false; if (S.screen !== 'uproc') return;
    U.pay = 'ok';
    if (o === 'declined' || o === '3ds') { U.failWhy = o; track('upgrade_payment_result', 'fail'); nav('ufail'); return; }
    applyOrder(o === 'fulfil'); track('upgrade_payment_result', 'ok'); track('upgrade_confirmed'); { const rv = U.reveal; if (rv) playReveal(rv, () => nav('udone')); else nav('udone'); }
  }, 1700);
}
function applyOrder(failLast) {
  const t = totals(), L = t.L, id = 'UPG-' + EV().order.split('-')[1] + '-' + (U.orders.length + 1), ci = ciOn();
  const res = { id, lines: [], extras: [], total: t.total, refunded: 0, ci };
  const newFor = {}, sel0 = selT();   // snapshot before upgraded tickets are replaced (F1)
  U.reveal = L.up.length ? { map: {}, at: 0, n: L.up.length } : null;   // map: new ticket id -> the ticket it replaced
  L.up.forEach((l, i) => {
    const old = l.t;
    if (failLast && i === L.up.length - 1) { res.lines.push({ from: old.tier, to: l.to, failed: true, oldSeat: old.seat, price: l.price }); res.refunded += l.price + (NEWF() ? U3_FEE : Math.round(l.price * 0.02)); return; }
    U.retired.push({ num: old.num, tier: old.tier, seat: old.seat, paid: old.paid, qr: old.qr, to: l.to });
    const sn = U.seatNo[l.to]; sn.seat++; if (sn.seat > 34) { sn.seat = 1; sn.row++; }
    U.sold[l.to] = (U.sold[l.to] || 0) + 1;
    const nt = { id: 't' + (U.nid++), num: old.num.replace(/(-U\d+)?$/, '') + '-U' + U.nid, tier: l.to, kind: 'primary', seat: l.seat, ord: id, paid: old.paid + l.price, qr: 70000 + U.nid * 7, extras: old.extras.slice(), upg: true, ci: ci || undefined };
    U.tickets[U.tickets.indexOf(old)] = nt; newFor[old.id] = nt; if (U.reveal) U.reveal.map[nt.id] = JSON.parse(JSON.stringify(old));
    res.lines.push({ from: old.tier, to: l.to, seat: l.seat, price: l.price, ci });
  });
  L.ex.forEach(l => {
    const x = l.x;
    if (x.scope === 'pt') {
      const seats = []; let room = l.n;
      sel0.forEach(s => { const cur = newFor[s.id] || tk(s.id); if (cur && room > 0 && lacks(s, x.id, L.pl)) { room--; cur.extras.push(x.id); seats.push(seatTxt0(cur.seat)); } });
      U.addons.push({ xid: x.id, scope: 'pt', qty: l.n, seats, order: id, qr: 0 });
    } else { U.owned[x.id] = (U.owned[x.id] || 0) + l.n; U.addons.push({ xid: x.id, scope: 'po', qty: l.n, order: id, qr: 90000 + U.nid++ * 13 }); }
    res.extras.push({ xid: x.id, n: l.n, price: l.price, scope: x.scope, cat: x.cat });
  });
  U.orders.push(res); U.last = res; U.key = null; U.sel = []; U.asg = {}; U.xs = {}; U.xo = {}; U.rev = null; U.rp = null; U.mtTab = 'tickets'; U.banner = 'full'; U.holdEnd = 0;
}
function upgradeTicketsTo(n) { U.sel = U.tickets.filter(upgradable).slice(0, n).map(t => t.id); }

// ----- act dispatch -----
const _vi2 = window.venueIntercept;
window.venueIntercept = function (a, el) {
  const mine = USCR.includes(S.screen) || USHEET.includes(S.sheet);
  if (S.screen === 'uhome' && !S.sheet && !/^(u_|eedp$|tabtoast$|vreload$|profile$|noop$|back$)/.test(a)) { toastU('Not part of this prototype'); return true; }
  if (mine && (a === 'profile' || a === 'vreload')) { if (a === 'vreload') { nav('uhome'); } else toastU(T('Profile is not part of this prototype', 'الملف الشخصي ليس جزءًا من هذا النموذج')); return true; }
  if (!/^u_/.test(a) && !(mine && (a === 'back' || a === 'close' || a === 'sheetx' || a === 'ebook')) ) return _vi2 ? _vi2(a, el) : false;
  const d = el.dataset;
  switch (a) {
    case 'back': case 'close':
      if (S.sheet === 'upinv') { pastBack(); return true; }
      if (S.sheet) { closeSheet(); draw(); return true; }
      if (S.screen === 'upinvp') { nav('upastp'); return true; }
      if (S.screen === 'upastp') { nav('ubook'); return true; }
      if (S.screen === 'sinv') { S.screen = 'ssel'; S.sheet = 'swhy'; draw(); return true; }
      if (S.screen === 'sproc') { clearTimeout(window.__st); nav('sinv'); return true; }
      if (['ssent', 'slink', 'slinkgen'].includes(S.screen)) { clearTimeout(window.__st); sndHome(); return true; }
      if (S.screen === 'uptier') { U.pickFrom = ''; nav(U.u3from || 'umt'); return true; }
      if (S.screen === 'upick') { const to = U.pickFrom === 'ucfg' && U.sel.length ? 'ucfg' : manyTiers() ? 'uptier' : U.u3from || 'umt'; U.pickFrom = ''; nav(to); return true; }
      if (S.screen === 'ucfg') { if (NEWF()) { nav('upick'); return true; } U.selFrom = ''; nav('usel'); return true; }
      if (S.screen === 'usel') { const f = U.selFrom || 'umt'; U.selFrom = ''; nav(f); return true; }
      if (S.screen === 'ssel') { nav(SND.src === 'ev' ? 'uev' : 'umt'); return true; }
      if (S.screen === 'rsel' || S.screen === 'rdone') { clearTimeout(window.__st); nav(SND.src === 'ev' ? 'uev' : 'umt'); return true; }   // back to the booking it came from
      if (S.screen === 'rprice') { nav('rsel'); return true; }
      if (S.screen === 'rrev') { nav('rprice'); return true; }
      if (S.screen === 'rproc') { clearTimeout(window.__st); nav('rrev'); return true; }
      if (S.screen === 'uadd') { nav('ucfg'); return true; }
      if (S.screen === 'urev') { nav(u3AddStep() ? 'uadd' : 'ucfg'); return true; }
      if (S.screen === 'ufail') { nav('urev'); return true; }
      if (S.screen === 'uorig' && U.ordEv != null) { U.ev = U.ordEv; nav('uev'); return true; }
      if (S.screen === 'udone' || S.screen === 'uorig') { nav('umt'); return true; }
      if (S.screen === 'umt' || S.screen === 'uev') { nav('ubook'); return true; }
      if (S.screen === 'ubook') { nav(U.from && !USCR.includes(U.from) ? U.from : 'ehome'); return true; }
      if (S.screen === 'uproc') return true;
      return true;
    case 'u_ev': U.evTab = 'tickets'; U.ev = +d.i || 0; nav('uev'); return true;
    case 'u_origsum': openSummary('uorig', () => { U.ordEv = d.ev !== undefined ? +d.ev : null; }); return true;
    case 'u_ordsum': { const o = U.orders.find(x => x.id === d.id); openSummary('udone', () => { if (o) U.last = o; }); return true; }
    case 'sheetx': if (S.sheet === 'u3sel' && !U.sel.length && U.selPrev) { U.sel = U.selPrev.slice(); }
      if (S.sheet === 'ucmpall' && U.cmpBack) { S.sheet = U.cmpBack; U.cmpBack = ''; draw(); return true; } if (S.sheet === 'upinv') { pastBack(); return true; } closeSheet(); draw(); return true;
    case 'u_lang': return true;
    case 'u_mycard': { S.cardAdded = false; S.homeToast = null; S.tab = 'active'; S.zc = -1; const k = (S.cards || []).findIndex(c => c.last4 === d.last4); if (k < 0) { toast('Card removed', 'It no longer shows in My cards.'); return true; } S.cur = k; S.sheet = null; go('home'); return true; }
    case 'u_wband': U.qrSel = d.id; S.sheet = 'uwb'; draw(); return true;
    case 'u_resell': if (U.resale === 'on' && !rsBlocked()) { SND = { src: S.screen === 'uev' ? 'ev' : 'my', ev: U.ev, ids: d.id ? [d.id] : [], via: '', email: '', name: '', clear: false, agree: false, off: {} }; RS = { ids: [], p: 'same' }; S.sheet = null; nav('rsel'); if (d.id) pickedIntoView(); return true; }   // Enabled: the listing flow (the picker is the Send one)
      S.sheet = 'uresell'; draw(); return true;
    case 'u_rwhy': window.RS_WHY = d.k; S.sheet = 'uresell'; draw(); return true;   // Choose tickets to resell: why this ticket can't be (js/resale-setup.js resellSheet)
    case 'u_rcont':if (!SND.ids.length) return true; RS.ids = SND.ids.slice(); nav('rprice'); return true;
    case 'u_rprice': RS.p = d.k; draw(); return true;
    case 'u_rnext': nav('rrev'); return true;
    case 'u_rslide': return rsConfirm();   // keyboard: Enter on the slider
    case 'u_rcancel': clearTimeout(window.__st); nav('rrev'); return true;
    case 'u_rshare': toast('Link copied', 'Share it so friends can buy your tickets.'); return true;
    case 'u_rdone': nav(SND.src === 'ev' ? 'uev' : 'umt'); return true;   // back to the booking it came from
    case 'u_rmanage': U.rsMng = d.id; S.sheet = 'rmanage'; draw(); return true;
    case 'u_rremove': { const l = rsOf(U.rsMng), n = l ? l.ids.length : 0; U.rlist = (U.rlist || []).filter(x => x !== l); save(); closeSheet(); draw(); toast('Listing removed', (n === 1 ? 'Your ticket is' : 'Your tickets are') + ' off sale and still yours.'); return true; }
    case 'u_rrefund': toast('Refund details open here', ''); return true;
    case 'u_resellnotify': U.resellAlert = !U.resellAlert; draw(); /* the sheet stays open and shows the new state, so no toast */ return true;
    case 'u_send': SND = { src: S.screen === 'uev' ? 'ev' : 'my', ev: U.ev, ids: d.id ? [d.id] : [], via: '', email: '', name: '', clear: false, agree: false, off: {} }; if (new URLSearchParams(location.search).get('flow') === 'tickets' ? false : U.sendIntro === 'show' || (U.sendIntro !== 'hide' && !INTRO_SEEN.send)) { INTRO_SEEN.send = true; S.sheet = 'sintro'; track('send_intro_open'); draw(); return true; } nav('ssel'); if (d.id) pickedIntoView(); return true;
    case 'u_sintro_go': if (S.screen === 'ssel') { S.sheet = null; draw(); return true; } nav('ssel'); return true;   // opened again from Choose tickets to send: just close it
    case 'u_sintro_open': S.sheet = 'sintro'; track('send_intro_open'); draw(); return true;
    case 'u_spick': { const tt = tk(d.id); if (tt && !sndOk(tt)) return true; const i = SND.ids.indexOf(d.id); let gone = []; if (i >= 0) { SND.ids.splice(i, 1); delete SND.off[d.id]; } else { gone = rsOneTier(tt); SND.ids.push(d.id); } pickAnim([d.id].concat(gone)); return true; }
    case 'u_scard': {   // send this ticket's card with it, or keep it; the ticket stays selected. Updated in place so focus stays on the switch
      const tt = tk(d.id); if (!tt || !cardOf(tt) || !SND.ids.includes(d.id)) return true;
      if (SND.off[d.id]) delete SND.off[d.id]; else SND.off[d.id] = true;
      const off = !!SND.off[d.id], pk = el.closest('.tps-pk'); pk.classList.toggle('off', off); el.setAttribute('aria-checked', !off); el.querySelector('small').textContent = tpHint(off); pickAnim([]); return true; }
    case 'u_sgrp': { const ids = sndSrc().filter(t => sndGroup(t) === d.g && sndOk(t)).map(t => t.id), all = ids.every(i => SND.ids.includes(i)); SND.ids = SND.ids.filter(i => !ids.includes(i)); let gone = []; if (!all) { gone = ids.length ? rsOneTier(tk(ids[0])) : []; SND.ids = SND.ids.concat(ids); } else ids.forEach(i => { delete SND.off[i]; }); pickAnim(ids.concat(gone)); return true; }
    case 'u_scont': if (!SND.ids.length) return true; S.sheet = 'swhy'; draw(); return true;
    case 'u_svia': SND.via = d.k; SND.tried = false; S.sheet = null; if (d.k === 'email') nav('sinv'); else { nav('slinkgen'); clearTimeout(window.__st); window.__st = setTimeout(() => { if (S.screen !== 'slinkgen') return; sndApply(); nav('slink'); }, 1600); } return true;
    case 'u_sclear': SND.clear = true; draw(); return true;
    case 'u_srec': { const rr = FREC[+d.i]; SND.name = rr[1]; SND.email = rr[2]; draw(); return true; }
    case 'u_sclearem': SND.email = ''; draw(); return true;
    case 'u_scontacts': S.sheet = 'scontacts'; draw(); return true;
    case 'u_spickc': { const cc = CONTACTS[+d.i]; SND.name = cc[0]; SND.email = cc[1]; S.sheet = null; draw(); return true; }
    case 'u_sslide': return sndConfirm();
    case 'u_scancel': clearTimeout(window.__st); if (S.screen === 'sproc') nav('sinv'); else sndHome(); return true;
    case 'u_sdone': sndHome(); return true;
    case 'u_sagree': { SND.agree = !SND.agree; const bx = document.getElementById('sxAgree'); if (bx) { bx.classList.remove('need'); bx.classList.toggle('on', SND.agree); bx.setAttribute('aria-checked', SND.agree); } const sl = document.getElementById('fsl'); if (sl) sl.classList.toggle('ready', !!(/\S+@\S+\.\S+/.test(SND.email) && SND.name.trim() && SND.agree)); return true; }
    case 'u_shelp': toastU('Help', 'Opens the transfer help article.'); return true;
    case 'u_sinform': toastU('Inform ' + (d.n || 'them'), 'Opens Messages with a note about the transfer.'); return true;
    case 'u_scopy': try { navigator.clipboard && navigator.clipboard.writeText(SLINK); } catch (x) { /* ignore */ } toast('Link copied'); return true;
    case 'u_sshare': toast('Share sheet', 'Opens the phone share sheet.'); return true;
    case 'u_sstat': SENT_SEL = +d.rid; S.sheet = 'sstat'; draw(); return true;
    case 'u_srevq': { SENT_SEL = +d.rid; const rc = SENTS.find(x => x.id === +d.rid); S.sheet = rc && rc.st === 'accepted' ? 'srdone' : 'srev'; draw(); return true; }
    case 'u_srev': { const rc = SENTS.find(x => x.id === +d.rid); if (rc && rc.st === 'accepted') { S.sheet = 'srdone'; draw(); return true; } const nc = rc && tpOn() ? rc.tickets.filter(t => t.c || t.kc).length : 0; if (sentRevoke(+d.rid)) { if (typeof famSend === 'function') famSend({ t: 'revoke', id: +d.rid }); S.sheet = null; draw(); toast('Transaction canceled', nc ? 'Tickets are back in booking details, with ' + (nc === 1 ? 'the card' : 'the cards') + ' linked again.' : 'Tickets are back to booking details.', 'ok'); } return true; }
    case 'u_sdemo': { const rc = SENTS.find(x => x.id === +d.rid); sentUpdate(+d.rid, 'accepted', rc && rc.who.name === 'Anyone with the link' ? 'Sara Ahmed' : undefined, rc && !rc.who.email ? 'sara.ahmed@example.com' : undefined); return true; }
    case 'u_maps': { const q = /%/.test(d.q) ? d.q : encodeURIComponent(d.q); window.open('https://www.google.com/maps/search/?api=1&query=' + q, '_blank', 'noopener'); return true; }
    case 'u_pinv': { PAST_SEL = +d.i; const sb = document.querySelector('#screen .up-body'); PAST_KEEP = sb ? sb.scrollTop : 0; nav('upinvp'); S.sumView = true; draw(); { const sc = document.getElementById('screen'); if (sc) { sc.classList.add('u-enter'); setTimeout(() => sc.classList.remove('u-enter'), 450); } } return true; }
    case 'u_past': PAST_FLT = 'all'; PAST_SHOWN = 4; PAST_KEEP = null; nav('upastp'); return true;
    case 'u_pview': { const sb = document.querySelector('#screen .up-body'); PAST_KEEP = sb ? sb.scrollTop : 0; PAST_VIEW = PAST_VIEW === 'deck' ? 'cards' : 'deck'; draw(); return true; }
    case 'u_pflt': PAST_FLT = d.k; draw(); return true;
    case 'u_pmore': { const sb = document.querySelector('#screen .up-body'); PAST_KEEP = sb ? sb.scrollTop : 0; PAST_SHOWN = Math.min(PAST.length, PAST_SHOWN + 4); draw(); return true; }
    case 'u_mytix': if (d.book) switchBook(d.book); nav('umt'); return true;
    case 'u_bookings': if (!USCR.includes(S.screen)) U.from = S.screen; nav('ubook'); return true;
    case 'u_home': nav(U.from && !USCR.includes(U.from) ? U.from : 'uhome'); return true;
    case 'noop': return true;
    case 'u_msgch': nav(d.k === 'wa' ? 'uwa' : 'umail'); return true;
    case 'u_msgback': nav('ulock'); return true;
    case 'u_msgopen':   // a message opens the exact step in the app
      if (d.k === 'tix') { U.mtTab = 'tickets'; nav('umt'); return true; }
      if (d.k === 'ci') { U.phase = 'cid'; save(); }
      if (d.k === 'rev') { const fail = msgM() === 'failed'; startFlow(false); const a = asgOf(), to = left('vip') > 0 ? 'vip' : 'prem'; U.asg = {}; U.sel = eligNow().filter(x => x.tier === eligTiers()[0]).map(x => x.id); eligFor(to).sort((x, y) => TIERS[x.tier].rank - TIERS[y.tier].rank).slice(0, left(to)).forEach(t => { asgOf()[t.id] = to; }); void a; U.u3fail = fail; save(); goReview(); return true; }   // the saved selection, re-priced live; after a decline, with the Negative alert
      startFlow(false); return true;
    case 'u_wastop': U.waStop = true; U.u3stop = true; save(); draw();
      requestAnimationFrame(() => { const th = document.querySelector('.u3-wa__thread'); if (th) th.scrollTo({ top: th.scrollHeight, behavior: 'smooth' }); });   // the reply comes into view, as in WhatsApp
      return true;
    case 'u_msgstop': U.u3stop = true; save(); draw(); u3Toast('Upgrade offers stopped for this booking'); return true;
    case 'u_tall': { U.v2t = U.wantT = d.t; const to = d.t, a = asgOf(), el = eligFor(to).sort((x, y) => TIERS[x.tier].rank - TIERS[y.tier].rank), k = Math.min(el.length, left(to)); if (!k) { toastU('No ' + tname(to) + ' tickets left'); return true; }
      const before = JSON.stringify(a), was = Object.values(a).find(v => v !== to);
      if (NEWF()) Object.keys(a).forEach(id => { delete a[id]; });   // one upgrade tier for the whole choice
      el.forEach(t => { if (a[t.id] === to) delete a[t.id]; }); el.slice(0, k).forEach(t => { a[t.id] = to; }); track('tier_upgrade_add', 'all>' + to + ' x' + k); U.u3hint = null; if (S.sheet === 'u3tier') S.sheet = null; save(); draw();
      if (NEWF() && was) u3Toast('Switched to ' + tname(to), () => { U.asg = JSON.parse(before); save(); draw(); });   // DS3 Toast with Undo when the choice moves to another tier
      return true; }   // one tap: every eligible ticket to this tier
    case 'u_u3dis': {   // DS3 rebuild: a banner close is "not now", with Undo
      if (el.closest('.is-folding')) return true;
      if (d.s === 'home') switchBook('cs');
      U.u3d = U.u3d || {}; const s = d.s, prev = JSON.stringify(U.u3d), pn = U.u3n || 0; U.u3d[s] = u3Moment(); U.u3n = pn + 1; save(); track('upgrade_banner_dismiss', s);
      // focus follows the content: to Undo after the close, back to the close after Undo (the focused close is redrawn away)
      const refocus = q => { const f = document.querySelector(q); if (f) f.focus({ preventScroll: true }); };
      const art = el.closest('.u3-mtban, .u3-homeslot') || el.closest('.u3-banner'), fin = () => { draw(); u3Toast(U.u3n >= 2 ? 'No more upgrade offers for this booking' : 'Upgrade offer hidden', () => { U.u3d = JSON.parse(prev); U.u3n = pn; save(); draw(); refocus('#screen [data-act="u_u3dis"][data-s="' + s + '"]'); }); refocus('#screen .u3-toast button'); };
      if (art && !matchMedia('(prefers-reduced-motion: reduce)').matches) {   // fold the whole slot (height, padding, opacity) on the sheet curve, then redraw
        art.classList.add('is-folding'); art.style.overflow = 'hidden'; art.style.setProperty('height', art.offsetHeight + 'px', 'important'); void art.offsetHeight;
        art.style.transition = 'height .26s var(--u3-ease), padding .26s var(--u3-ease), opacity .2s ease-out';
        ['height', 'padding-top', 'padding-bottom'].forEach(p => art.style.setProperty(p, '0px', 'important')); art.style.opacity = '0';
        setTimeout(fin, 270); } else fin();
      return true; }
    case 'u_terms': u3Toast('The upgrade terms open here'); return true;
    case 'u_start_home': switchBook(d.book || 'cs'); pruneSel(); if (U.upIntro === 'hide' || (U.upIntro !== 'show' && INTRO_SEEN.up)) { startFlow(true); return true; } INTRO_SEEN.up = true; INTRO_NEXT = { home: true }; S.sheet = 'uintro'; track('upgrade_intro_open'); draw(); return true;   // banner: explain first
    case 'u_start': if (d.book) switchBook(d.book); if (U.upIntro === 'hide' || (U.upIntro !== 'show' && INTRO_SEEN.up)) { startFlow(false, d.id); return true; } INTRO_SEEN.up = true; INTRO_NEXT = { id: d.id }; S.sheet = 'uintro'; track('upgrade_intro_open'); draw(); return true;
    case 'u_intro_go': { if (['usel', 'uptier', 'upick', 'ucfg'].includes(S.screen) && !INTRO_NEXT) { S.sheet = null; draw(); return true; } const n = INTRO_NEXT || {}; INTRO_NEXT = null; startFlow(!!n.home, n.id); return true; }   // opened again from Choose tickets: just close it
    case 'u_intro_open': INTRO_NEXT = null; S.sheet = 'uintro'; track('upgrade_intro_open'); draw(); return true;
    case 'u_later': U.banner = 'collapsed'; save(); draw(); return true;
    case 'u_expand': U.banner = 'full'; save(); draw(); return true;
    case 'u_evtab': U.evTab = d.k; save(); draw(); return true;
    case 'u_mttab': U.mtTab = d.k; save(); draw(); return true;
    case 'u_qr': U.qrSel = d.id; if (xWhite() && !mtV2() && tk(d.id) && !tk(d.id).rep) { XTK_IDS = [...document.querySelectorAll('#screen .xtk[data-act="u_qr"]')].map(e => e.dataset.id); S.sheet = null; nav('uxtk'); return true; } S.sheet = 'uqr'; draw(); return true;   // Cashless V1: the existing design's ticket page
    case 'u_showall': U.showAll = !U.showAll; save(); draw(); return true;
    case 'u_pick': { const i = U.sel.indexOf(d.id); if (i >= 0) U.sel.splice(i, 1); else { U.sel.push(d.id); track('upgrade_ticket_select'); } save(); pickAnim([d.id]); return true; }
    case 'u_grp': { const ids = U.tickets.filter(t => t.tier === d.f && upgradable(t)).map(t => t.id), all = ids.every(i => U.sel.includes(i)); U.sel = U.sel.filter(i => !ids.includes(i)); if (!all) U.sel = U.sel.concat(ids); save(); pickAnim(ids); return true; }
    case 'u_cont': { const dropped = trimAlloc(); U.tab = 'up'; U.open = undefined; track('upgrade_tab_view', 'up'); nav('ucfg'); if (dropped) toastU(T('Upgrades for deselected tickets were removed', 'تمت إزالة ترقيات التذاكر غير المحددة')); return true; }
    case 'u_tab': U.tab = d.k; track('upgrade_tab_view', d.k); save(); draw(); return true;
    case 'u_tier': openTier(d.f, d.t); return true;
    case 'u_tinc': U.ts.n = Math.min(maxFor(U.ts.f, U.ts.to), U.ts.n + 1); track('tier_stepper_change', U.ts.n); draw(); return true;
    case 'u_tdec': U.ts.n = Math.max(allocAt(U.ts.f, U.ts.to) ? 0 : 1, U.ts.n - 1); track('tier_stepper_change', U.ts.n); draw(); return true;
    case 'u_tadd': { const { f, to, n } = U.ts; setAlloc(f, to, n); if (n > 0) track('tier_upgrade_add', f + '>' + to + ' x' + n); U.ts = null; S.sheet = null; save(); draw(); return true; }
    case 'u_cat': U.cat = d.k; save(); draw(); return true;
    case 'u_xdet': U.xd = d.id; S.sheet = 'uxdet'; draw(); return true;
    case 'u_xpt': { const x = xById(d.id), m = selT().filter(t => lacks(t, d.id, plan())).length, cur = xsN(x, m), n = Math.max(0, Math.min(m, cur + (+d.d || 0))); if (n) { U.xs[d.id] = n; if (!cur) track('extra_add', d.id); } else delete U.xs[d.id]; save(); draw(); return true; }
    case 'u_xtog': case 'u_xtog_c': U.xs[d.id] = !U.xs[d.id]; if (U.xs[d.id]) track('extra_add', d.id); else delete U.xs[d.id]; if (a === 'u_xtog_c') S.sheet = null; save(); draw(); return true;
    case 'u_xinc': case 'u_xinc_c': { const x = xById(d.id), mx = x.limit - (U.owned[x.id] || 0); U.xo[x.id] = Math.min(mx, (U.xo[x.id] || 0) + 1); track('extra_add', x.id); if (a === 'u_xinc_c') S.sheet = null; save(); draw(); return true; }
    case 'u_xdec': U.xo[d.id] = Math.max(0, (U.xo[d.id] || 0) - 1); if (!U.xo[d.id]) delete U.xo[d.id]; save(); draw(); return true;
    case 'u_sum': track('upgrade_dock_expand'); S.sheet = NEWF() && !addOnly() ? 'u3sum' : 'usum'; draw(); return true;
    case 'u_rmal': setAlloc(d.f, d.t, 0); save(); S.sheet = totals().nUp + totals().nEx ? 'usum' : null; draw(); return true;
    case 'u_rmx': delete U.xs[d.id]; delete U.xo[d.id]; save(); S.sheet = totals().nUp + totals().nEx ? 'usum' : null; draw(); return true;
    case 'u_clear': U.asg = {}; U.xs = {}; U.xo = {}; save(); S.sheet = null; draw(); return true;
    case 'u_checkout': if (pendingN() > 0) { toastU('Choose a tier for ' + pendingN() + (pendingN() === 1 ? ' more ticket' : ' more tickets')); return true; } if (S.screen === 'ucfg' && u3AddStep()) { U.cat = 'all'; nav('uadd'); return true; } goReview(); return true;
    case 'u_pm': U.pm = d.k; save(); draw(); return true;
    case 'u_agree': U.agree = !U.agree; save(); draw(); return true;
    case 'u_pay': pay(); return true;
    case 'u_retry': nav('urev'); return true;
    case 'u_pm_change': nav('urev'); return true;
    case 'u_rpback': U.rp = null; nav(S.screen === 'urev' && !totals().nUp && !totals().nEx ? 'ucfg' : 'ucfg'); return true;
    case 'u_rpgo': { const r = U.rp; U.rev = { total: r.total }; U.rp = null; S.sheet = null; charge('ok'); return true; }
    case 'u_busyretry': S.sheet = null; draw(); setTimeout(pay, 60); return true;
    case 'u_viewtix': { const rv = U.reveal; if (rv && !rv.played) playReveal(rv); else { U.mtTab = 'tickets'; nav('umt'); } return true; }
    case 'u_explore': { if (S.screen === 'uev') { toast('Add-ons for this event open here', ''); return true; }   // the sample events have no add-ons shop of their own
      if (S.screen === 'umt') U.u3from = 'umt';   // leaving the add-ons flow comes back to this tab
      U.mode = 'addons'; U.cTab = 'add'; U.sel = U.tickets.filter(t => t.kind === 'primary').map(t => t.id); U.asg = {}; U.open = null; U.cat = 'all'; track('upgrade_banner_tap'); nav('ucfg'); return true; }
    case 'u_ac': U.ac = d.k; save(); draw(); return true;
    case 'u_aq': U.aq = +d.i; S.sheet = 'uaq'; draw(); return true;
    case 'u_cmore': U.cm = U.cm || {}; U.cm[d.f] = !U.cm[d.f]; save(); draw(); return true;
    case 'u_cur': S.sheet = 'ucur'; draw(); return true;
    case 'u_setcur': U.cur = d.c; save(); S.sheet = null; draw(); return true;
    case 'u_exit': { const t = totals(); if (t.nUp + t.nEx > 0) { S.sheet = NEWF() ? 'u3exit' : 'uleave'; draw(); } else if (NEWF()) { U.pickFrom = ''; nav(U.u3from || 'umt'); } else { U.asg = {}; nav('umt'); } return true; }
    case 'u_flowx': U.sel = []; U.wantT = null; U.asg = {}; U.xs = {}; U.xo = {}; U.pickFrom = ''; S.sheet = null; save(); nav(U.u3from || 'umt'); return true;   // the cross in the flow header leaves the flow
    case 'u_leave': U.asg = {}; U.xs = {}; U.xo = {}; S.sheet = null; nav('umt'); return true;
    case 'u_v2pick': { if (v2Want(d.t) <= 0) return true; U.v2auto = false; const car = document.querySelector('#screen .v2-car'); if (Object.values(asgOf())[0] === d.t && cntTo(d.t) === v2Want(d.t)) { const c = car && v2Card(car, d.t); if (c) { car.scrollTo({ left: v2Left(car, c), behavior: 'smooth' }); v2Show(d.t); save(); } return true; } V2_FROM = car ? car.scrollLeft : null; v2Assign(d.t); U.v2t = U.wantT = d.t; U.u3hint = null; track('tier_upgrade_add', 'pick>' + d.t); save(); draw(); const r = document.querySelector('#screen .v2-radio[data-t="' + d.t + '"]'); if (r) r.focus({ preventScroll: true }); return true; }
    case 'u_uvpick': { if (v2Want(d.t) <= 0 || (Object.values(asgOf())[0] === d.t && cntTo(d.t) === v2Want(d.t))) return true; U.v2auto = false; v2Assign(d.t); U.v2t = U.wantT = d.t; U.u3hint = null; track('tier_upgrade_add', 'view>' + d.t); save(); draw(); const r = document.querySelector('#screen .uv-row[data-t="' + d.t + '"]'); if (r) r.focus({ preventScroll: true }); return true; }
    case 'u_uvmap': UV_MAP = !UV_MAP; draw(); return true;
    case 'u_v2go': { const car = document.querySelector('#screen .v2-car'), c = car && v2Card(car, d.t); if (c) { car.scrollTo({ left: v2Left(car, c), behavior: 'smooth' }); v2Show(d.t); save(); } return true; }
    case 'u_pk': pickOne(d.id); save(); draw(); return true;
    case 'u_pkall': { U.wantT = Object.values(asgOf())[0] || U.wantT; const ts = eligNow().filter(x => x.tier === d.t).map(x => x.id), all = ts.every(x => U.sel.includes(x)); U.sel = all ? [] : ts; U.asg = {}; save(); draw(); return true; }
    case 'u_pknext': trimAlloc(); save(); nav('ucfg'); return true;
    case 'u_uptier': pickTier(d.t); return true;
    case 'u_ptier': U.pickFrom = ''; nav('uptier'); return true;
    case 'u_editsel': if (NEWF()) { U.pickFrom = 'ucfg'; nav('upick'); return true; } if (NEWF()) { U.selPrev = U.sel.slice(); S.sheet = 'u3sel'; draw(); return true; } U.selFrom = S.screen; nav('usel'); return true;
    case 'u_u3tog': { const i = U.sel.indexOf(d.id); if (i >= 0) U.sel.splice(i, 1); else U.sel.push(d.id); trimAlloc(); save(); draw(); return true; }
    case 'u_u3edit': nav('ucfg'); return true;
    case 'u_u3over': { const to = d.t; U.u3hint = { to, txt: left(to) ? u3Seats(left(to), to) : tname(to) + ' is sold out', at: Date.now() }; draw(); const c = document.querySelector('#screen .u3-tier[data-tier="' + to + '"]'); if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' }); return true; }
    case 'u_privacy': u3Toast('The privacy policy opens here'); return true;
    case 'u_nopick': { const c = document.querySelector('.us-card[data-id="' + d.id + '"]'); if (!c) return true; c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); let n = c.nextElementSibling; if (!n || !n.classList.contains('us-note')) { n = document.createElement('div'); n.className = 'us-note'; n.setAttribute('role', 'status'); c.after(n); } n.textContent = why(tk(d.id)); clearTimeout(n._t); n._t = setTimeout(() => n.remove(), 4000); return true; }
    case 'u_tup': { const to = d.t, a = asgOf(), el = eligFor(to).sort((x, y) => TIERS[x.tier].rank - TIERS[y.tier].rank);
      // DS3 Stepper: at a limit the pill shakes and a short hint shows above it for 1.8s (never a silent disabled button)
      const refuse = txt => { if (NEWF()) { U.u3hint = { to, txt, at: Date.now() }; draw(); setTimeout(() => { if (U.u3hint && Date.now() - U.u3hint.at >= 1700) { U.u3hint = null; if (S.screen === 'ucfg') draw(); } }, 1850); } else toastU(txt); return true; };
      if (cntTo(to) >= left(to)) return refuse(u3Seats(left(to), to));
      if (NEWF() && cntTo(to) >= el.length) { const out = selT().filter(t => !el.includes(t)); return refuse(!out.length ? 'All ' + el.length + ' of your tickets are in' : out.length === 1 && out[0].tier === to ? 'Your ' + tname(to) + ' ticket is already ' + tname(to) : 'All your eligible tickets are in'); }
      const t = el.find(x => !a[x.id]) || (NEWF() ? el.find(x => a[x.id] && a[x.id] !== to) : null); if (!t) { toastU('All your selected tickets are already placed'); return true; }
      const from = a[t.id], snap = JSON.stringify(a); a[t.id] = to; U.u3hint = null; track('upgrade_ticket_select'); track('tier_upgrade_add', t.tier + '>' + to + ' x1'); save(); draw();
      if (NEWF() && from && from !== to) u3Toast('1 ticket moved from ' + tname(from) + ' to ' + tname(to), () => { U.asg = JSON.parse(snap); save(); draw(); });   // same feedback as the Add pill
      return true; }
    case 'u_toff': U.asg = {}; U.u3hint = null; save(); draw(); return true;   // take the chosen tier off
    case 'u_tdgo': { const t = d.t; if (S.screen !== 'urev' && v2Want(t) > 0) { v2Assign(t); U.v2t = t; U.v2auto = false; U.u3hint = null; track('tier_upgrade_add', 'sheet>' + t); }
      S.sheet = null; save(); if (S.screen === 'urev') { draw(); return true; } if (S.screen === 'ucfg' && u3AddStep()) { U.cat = 'all'; nav('uadd'); return true; } goReview(); return true; }
    case 'u_tsum': { const t = d.t; if (S.screen !== 'urev' && v2Want(t) > 0) { v2Assign(t); U.v2t = t; U.v2auto = false; U.u3hint = null; save(); } openOver('u3sum', 'u3tier'); draw(); return true; }
    case 'u_tdn': { const to = d.t, a = asgOf(), t = (NEWF() ? eligFor(to).sort((x, y) => TIERS[y.tier].rank - TIERS[x.tier].rank) : [...eligFor(to)].reverse()).find(x => a[x.id] === to); if (t) delete a[t.id]; U.u3hint = null; save(); draw(); return true; }
    case 'u_ctab': U.cTab = d.k === 'add' ? 'add' : 'tix'; save(); draw(); { const b = document.getElementById('ubody'); if (b) b.scrollTop = 0; } return true;
    case 'u_tdet': U.td = { f: d.f, to: d.t }; S.sheet = NEWF() ? 'u3tier' : 'utdet'; track('tier_sheet_open', d.f + '>' + d.t); draw(); return true;
    case 'u_ddopen': U.cmpOpen = U.cmpOpen === d.k ? null : d.k; draw(); return true;
    case 'u_ddpick': if (d.k === 'f') { U.cmpF = d.v; U.cmpT = undefined; } else U.cmpT = d.v; U.cmpOpen = null; cmAnim = true; setTimeout(() => { cmAnim = false; }, 500); save(); draw(); return true;
    case 'u_inv': toastU('Invoice downloaded'); return true;
    case 'u_cmpall': U.cmpBack = S.sheet === 'uintro' ? 'uintro' : ''; U.cmpF = d.f || undefined; U.cmpT = d.t || undefined; U.cmpOpen = null; S.sheet = 'ucmpall'; track('tier_compare_open'); draw(); return true;
    case 'u_xopen': S.sheet = 'uxs'; draw(); return true;
    case 'u_tiersel': { const to = d.t, a = asgOf(), el = eligFor(to), lf = left(to), all = el.length && cntTo(to) >= Math.min(el.length, lf); if (all) el.forEach(t => { if (a[t.id] === to) delete a[t.id]; }); else { el.forEach(t => { if (a[t.id] !== to && cntTo(to) < lf) { a[t.id] = to; track('tier_upgrade_add', t.tier + '>' + to + ' x1'); } }); track('upgrade_ticket_select'); } save(); draw(); return true; }
    case 'u_open': U.open = (U.open === undefined ? (targets().find(x => left(x) > 0) || null) : U.open) === d.t ? null : d.t; save(); draw(); return true;
    case 'u_tkpick': { const a = asgOf(), id = d.id, to = d.t; if (a[id] === to) delete a[id]; else if (cntTo(to) >= left(to)) { toastU('No ' + tname(to) + ' tickets left'); return true; } else { a[id] = to; track('upgrade_ticket_select'); track('tier_upgrade_add', tk(id).tier + '>' + to + ' x1'); } save(); draw(); return true; }
    case 'u_tkall': { const to = d.t, a = asgOf(), el = eligFor(to), all = el.every(t => a[t.id] === to); if (all) el.forEach(t => delete a[t.id]); else { el.forEach(t => { if (a[t.id] !== to && cntTo(to) < left(to)) a[t.id] = to; }); } save(); draw(); return true; }
    case 'u_cmp': U.ci = { f: d.f, to: d.t }; track('tier_sheet_open', d.f + '>' + d.t); S.sheet = 'utinfo'; draw(); return true;
    case 'u_det': U.rdet = !U.rdet; save(); draw(); return true;
    case 'u_viewadd': U.mtTab = 'addons'; nav('umt'); return true;
  }
  return _vi2 ? _vi2(a, el) : false;
};
document.addEventListener('keydown', e => { const el = e.target; if ((e.key === 'Enter' || e.key === ' ') && el.getAttribute && el.getAttribute('role') && /^u_/.test(el.dataset.act || '') && el.tagName !== 'BUTTON') { e.preventDefault(); onAct(el); } });

// collecting a wristband from the Bookings tab: leaving the QR screen returns to Bookings
let bkCollect = false;
const _vi3 = window.venueIntercept;
window.venueIntercept = function (a, el) {
  if (a === 'vcollectp') { bkCollect = (S.screen === 'ubook' || S.screen === 'uev') ? S.screen : false; if (!window.VORDER) { S.v = vNew(); S.v.q.u1 = 1; VORDER = Object.assign(JSON.parse(JSON.stringify(S.v)), { dayLbl: vdayLbl(S.v) }); } }
  // after buying tickets in the Boulevard World flow, View tickets opens the tickets page of the new booking
  if (a === 'etickets' && typeof eTn === 'function' && eTn()) { U.from = S.efrom === 'discover' ? 'discover' : 'uhome'; switchBook(tnReg(U.tnLast) ? U.tnLast : 'same'); U.mtTab = 'tickets'; S.sheet = null; nav('umt'); return true; }
  if (a === 'etickets' && eCs()) { U.from = S.efrom === 'discover' ? 'discover' : 'uhome'; switchBook(csLast()); S.sheet = null; nav('umt'); return true; }
  if (a === 'etickets') { let i = -1; OEV.forEach((o, k) => { if (o.isNew) i = k; }); if (i >= 0) { U.ev = i; U.from = S.efrom === 'uhome' || S.efrom === 'discover' ? S.efrom : 'ehome'; S.sheet = null; nav('uev'); return true; } }
  if (a === 'vexit' && bkCollect) { const back = bkCollect; bkCollect = false; VFROMPROFILE = false; S.sheet = null; nav(back); return true; }
  return _vi3 ? _vi3(a, el) : false;
};

// ---------- Resale messages (Resell tickets sub flow): push on the lock screen and email, for buyers and sellers ----------
// Same chrome as the upgrade messages (lockWrap, lockNt, Mail app). Config > Messages picks one.
// They go out only once resale is open: turning an alert on or off sends no email, the app's own sheet confirms it.
const RSM = [['b_open', 'Buyer · Resell is open'], ['b_paid', 'Buyer · Tickets bought'],['s_open', 'Seller · Resell is open'], ['s_listed', 'Seller · Tickets listed'], ['s_sold', 'Seller · Tickets sold']];
const rsM = () => (RSM.some(m => m[0] === U.rsM) ? U.rsM : 'b_open');
const RS_EV = { name: 'Chris Brown & Usher Tribute Night', short: 'Tribute Night', when: 'Fri 18 Dec · 9:00 PM', venue: 'The Warehouse, JAX District, Riyadh', img: 'event-2-dec.png' };
const RS_FROM = [['ga1', 200, 3], ['prem', 500, 2], ['vip', 950, 1]];   // lowest resale price and tickets left per tier (same as the event page)
// the seller's listing: the real one when there is one, otherwise a sample of 2 GA1 tickets at 1.25x
const rsMsgListing = () => { const l = withBook('same', () => (U.rlist || [])[0] ? { ts: U.tickets.filter(t => U.rlist[0].ids.includes(t.id)), p: U.rlist[0].p } : null);
  return l && l.ts.length ? l.ts.map(t => ({ tier: t.tier, each: rsEach(t, l.p) })) : [{ tier: 'ga1', each: 250 }, { tier: 'ga1', each: 250 }]; };
const rsMsgBought = () => { const b = (tnReg(U.tnLast) ? bookTickets(U.tnLast) : []).filter(t => t.kind === 'resale').map(t => ({ tier: t.tier, each: t.paid })); return b.length ? b : [{ tier: 'ga1', each: 200 }, { tier: 'ga1', each: 200 }]; };   // a sample of 2 GA1 until some are bought
const rsGroup = L => RANK.map(r => { const g = L.filter(x => x.tier === r); return g.length ? { tier: r, n: g.length, sum: g.reduce((a, x) => a + x.each, 0), each: g[0].each } : null; }).filter(Boolean);
const rsTierTxt = G => G.map(g => g.n + ' ' + tname(g.tier)).join(' and ') + (G.reduce((a, g) => a + g.n, 0) === 1 ? ' ticket' : ' tickets');
const nwp = price => '<span style="white-space:nowrap">' + price + '.</span>';   // a price and its full stop stay on one line
function rsMsgContent(m) {
  const S0 = rsMsgListing(), sG = rsGroup(S0), sTot = S0.reduce((a, x) => a + x.each, 0);
  const B0 = rsMsgBought(), bG = rsGroup(B0), bTot = B0.reduce((a, x) => a + x.each, 0), mine = bookTickets('same').filter(t => t.kind !== 'resale').length;
  const C = {
    // one term per thing: "resell" for the feature (the owner's choice, 22 Dec: "resell" in every label, never "resale"), "list" to put tickets on sale, "sell" when a fan buys, "resell alert" for Notify me
    b_open: { t: 'Resell tickets for ' + RS_EV.short, b: 'Fans are selling tickets from ' + nwp(RP(200, 13)) + ' Each one is verified.', cta: ['See resell tickets', 'evt'], why: 'You’re getting this because you asked for a resell alert.' },
    b_paid: { t: 'Your resell tickets are ready', b: rsTierTxt(bG) + ' for ' + RS_EV.short + ' ' + (B0.length === 1 ? 'is' : 'are') + ' in Bookings.', cta: ['View tickets', 'tix'], why: 'You’re getting this because you bought tickets on webook.' },
    s_open: { t: 'You can now resell tickets', b: 'Resell is open for ' + RS_EV.short + '. List your ' + (mine === 1 ? 'ticket' : mine + ' tickets') + ' in a few steps.', cta: ['Resell tickets', 'rsel'], why: 'You’re getting this because you asked for a resell alert.' },
    s_listed: { t: 'Your tickets are on sale', b: rsTierTxt(sG) + ' at ' + sG.map(g => RP(g.each, 13)).join(' and ') + ' each. We’ll tell you when they sell.', cta: ['View listing', 'tix'], why: 'You’re getting this because you listed tickets on webook.' },
    s_sold: { t: 'Your tickets sold', b: rsTierTxt(sG) + ' for ' + RS_EV.short + ' sold for ' + nwp(RP(sTot, 13)), cta: ['View booking', 'tix'], why: 'You’re getting this because you listed tickets on webook.' },
  };
  return Object.assign({ m, sG, sTot, bG, bTot }, C[m]);
}
SCREENS.rslock = function () {
  const c = rsMsgContent(rsM());
  if (c.none) return lockWrap('<div class="u3-nt u3-nt--note">' + wi('circle-info', 20) + '<span class="u3-t-body-s">' + c.none + '</span></div>');
  return lockWrap(lockNt('r_msgopen', c.cta[1], WBK_ICON, 'webook', 'now', c.t, c.b) + lockNt('r_msgmail', '', MAIL_IC, 'Mail', '1m ago', 'webook', c.t));
};
SCREENS.rsmail = function () {
  const m = rsM(), c = rsMsgContent(m);
  const chrome = body => '<div class="u3 u3-mail"><div class="u3-mail__bar"><button class="u3-mail__back" data-act="r_msgback">' + wi('chevron-left', 24) + '<span>Inbox</span></button></div><div class="u3-mail__scroll">' + body + '</div></div>';
  if (c.none) return chrome('<div class="u3 u3-msgnone">' + wi('circle-info', 24) + '<p class="u3-t-body u3-c1">' + c.none + '</p><button class="u3-btn u3-btn--tertiary u3-btn--m" data-act="r_msgback">Back</button></div>');
  const head = '<div class="u3-mail__head"><p class="u3-t-title-body u3-c1">' + c.t + '</p><div class="u3-mail__from"><img src="assets/app-icon.png" alt="" width="40" height="40"><div><b class="u3-t-body-bold u3-c1">webook</b><span class="u3-t-body-s u3-c2">To: you</span></div><span class="u3-t-body-s u3-c2">now</span></div></div>';
  const pl = (k, v, b) => '<div class="u3-pline"><span class="u3-t-body' + (b ? '-bold' : '-s u3-c2') + (b ? ' u3-c1' : '') + '">' + k + '</span><span class="u3-t-body' + (b ? '-bold' : '-s') + ' u3-c1">' + v + '</span></div>';
  const lines = (G, totLbl, tot) => '<div class="u3-mail__lines">' + G.map(g => pl(g.n + ' × ' + tname(g.tier) + ' · ' + RP(g.each, 11) + ' each', RP(g.sum, 13))).join('') + '<hr class="u3-pline__rule">' + pl(totLbl, RP(tot, 13), 1) + '</div>';
  const evLine = '<p class="u3-t-body-s u3-c2">' + RS_EV.name + ' · ' + RS_EV.when + ' · ' + RS_EV.venue + '</p>';
  const cta = '<button class="u3-btn u3-btn--primary u3-btn--l u3-btn--full" data-act="r_msgopen" data-k="' + c.cta[1] + '">' + c.cta[0] + '</button>';
  const note = t => '<p class="u3-t-body-s u3-c2">' + t + '</p>';
  const tierRow = ([k, p, n]) => '<section class="u3-mail__tier"><div class="u3-mail__tiertop">' + u3Badge(k) + '<div class="u3-mail__tiername"><b class="u3-t-body-l-bold u3-c1">' + tname(k) + '</b><span class="u3-t-body-s u3-c2">' + (n === 1 ? '1 ticket left' : n + ' tickets left') + '</span></div><span class="u3-pricecol"><span class="u3-pricecol__now u3-t-body-l-bold u3-c1"><span class="u3-pricecol__from u3-t-body-l">From</span>' + RP(p, 15) + '</span><span class="u3-pricecol__unit">per ticket</span></span></div></section>';
  const H = {
    b_open: ['Resell tickets are on sale', 'Fans are selling tickets for ' + RS_EV.name + '. Each ticket is verified before it’s yours.', RS_FROM.map(tierRow).join(''), 'Fans set the prices. Tickets sell in the order people pay.'],
    b_paid: ['Your resell tickets are ready', c.b, lines(c.bG || [], 'Total paid', c.bTot || 0), 'We verified your tickets and added them to your account. Show the QR code at the gate.'],
    s_open: ['Resell is open', 'Choose your tickets and set your price.', '', 'Your tickets stay valid until someone buys them.'],
    s_listed: ['Your tickets are on sale', rsTierTxt(c.sG) + ' for ' + RS_EV.short + (c.sG.reduce((a, g) => a + g.n, 0) === 1 ? ' is listed. You can remove it before it sells.' : ' are listed. You can remove them before they sell.'), lines(c.sG, 'When they sell, you get', c.sTot), 'We’ll tell you when they sell.'],
    s_sold: ['Your tickets sold', 'A fan bought your tickets. They no longer work for entry.', lines(c.sG, 'You get', c.sTot), 'We’ll email you when your payout is sent.'],
  }[m];
  const body = '<h1 class="u3-t-display-xs u3-c1">' + H[0] + '</h1><p class="u3-t-body-l u3-c1">' + H[1] + '</p>' + evLine + H[2] + cta + note(H[3]);
  return chrome(head + '<article class="u3-mail__body"><img class="u3-mail__logo" src="existing/assets/logo-wbk.svg" alt="webook" height="20"><img class="u3-mail__poster" src="assets/' + RS_EV.img + '" alt="">' + body
    + '<footer class="u3-mail__foot u3-t-caption-1 u3-c2"><p>' + c.why + '</p>' + (/open/.test(m) ? '<p><button class="u3-inlinelink" data-act="r_msgstop">Stop resell alerts</button> · <button class="u3-inlinelink" data-act="u_privacy">Privacy</button></p>' : '') + '<p>webook.com, Riyadh, Saudi Arabia</p></footer></article>');
};
USCR.push('rslock', 'rsmail');
// an email arriving while the app is open: a Mail banner slides down from the top of the phone; tap it to read
let RS_BACK = null;
window.rsMailBanner = function (m) {
  const ph = document.getElementById('phone'); if (!ph) return;
  ph.querySelectorAll('.rs-ban').forEach(n => n.remove());
  ph.querySelectorAll('.toast2').forEach(n => { n.style.transition = 'opacity .2s'; n.style.opacity = '0'; setTimeout(() => n.remove(), 200); });   // the email banner takes the toast's place at the top
  const c = rsMsgContent(m), w = document.createElement('div'); w.className = 'rs-ban u3 fnts';
  w.innerHTML = lockNt('r_msgban', m, MAIL_IC, 'Mail', 'now', 'webook', c.t);
  ph.appendChild(w); requestAnimationFrame(() => w.classList.add('in'));
  setTimeout(() => { w.classList.remove('in'); setTimeout(() => w.remove(), 300); }, 6000);
};
const _vi4 = window.venueIntercept;
window.venueIntercept = function (a, el) {
  const d = (el && el.dataset) || {};
  switch (a) {
    case 'u_mt2go': { const car = document.querySelector('#screen .mt2-car'); if (car && car._go) car._go(+d.i); return true; }   // My tickets V2 dots
    case 'r_msgmail': RS_BACK = null; nav('rsmail'); return true;
    case 'r_msgban': document.querySelectorAll('.rs-ban').forEach(n => n.remove()); U.rsM = d.k; save(); RS_BACK = { screen: S.screen }; S.sheet = null; if (USCR.includes(S.screen)) nav('rsmail'); else { S.screen = 'rsmail'; draw(); } return true;
    case 'r_msgback': if (RS_BACK) { const b = RS_BACK; RS_BACK = null; if (USCR.includes(b.screen)) nav(b.screen); else { S.screen = b.screen; draw(); } return true; } nav('rslock'); return true;
    case 'r_msgstop': U.resellAlert = false; if (S.e) S.e.notify = false; save(); draw(); toast('Resell alerts stopped', ''); return true;
    case 'r_msgopen':   // a message opens the exact place in the app
      RS_BACK = null; S.sheet = null;
      if (d.k === 'evt') { S.e = eNew(); S.e.zone = 'tn'; S.efrom = 'uhome'; S.screen = 'eedp'; draw(); return true; }
      U.from = 'uhome'; switchBook(U.rsM === 'b_paid' && tnReg(U.tnLast) ? U.tnLast : 'same'); U.mtTab = 'tickets';   // the bought email opens the new booking
      if (d.k === 'rsel') { U.resale = 'on'; SND = { src: 'my', ev: U.ev, ids: [], via: '', email: '', name: '', clear: false, agree: false, off: {} }; RS = { ids: [], p: 'same' }; save(); nav('rsel'); return true; }
      save(); nav('umt'); return true;
  }
  return _vi4 ? _vi4(a, el) : false;
};

// ---------- dir / lang on the phone ----------
const _draw = draw;
let uShown = null, uOpener = null;
const selOf = e => { if (!e || !e.dataset) return null; const d = e.dataset; if (!d.act) return null; let q = '[data-act="' + d.act + '"]'; ['id', 'f', 't', 'k'].forEach(k => { if (d[k]) q += '[data-' + k + '="' + d[k] + '"]'; }); return q; };
document.addEventListener('keydown', e => {
  const dlg = document.querySelector('#sheet-wrap .u-sheet'); if (!dlg || !uShown) return;
  if (e.key === 'Escape') { e.preventDefault(); const x = dlg.querySelector('[data-act="sheetx"]'); if (x) x.click(); return; }
  if (e.key !== 'Tab') return;
  const f = [...dlg.querySelectorAll('button,[href],input,select,[tabindex]:not([tabindex="-1"])')].filter(n => !n.disabled && n.offsetParent);
  if (!f.length) return;
  const a = document.activeElement, first = f[0], last = f[f.length - 1];
  if (!dlg.contains(a)) { e.preventDefault(); first.focus(); }
  else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
});
const BLURRED = ['uptier', 'upick', 'umt', 'uev', 'ucfg', 'uadd', 'urev', 'upastp', 'usel', 'ssel'];
const blurOn = () => BLURRED.includes(S.screen) && !(S.screen === 'upastp' && PAST_VIEW === 'deck') && !(S.screen === 'ucfg' && uvOn());
const ACC = {};
// An accent is never grey, white or muddy: a poster with real colour keeps its hue, lifted to a clear strength;
// a black-and-white or washed-out poster takes the brand violet (DS3 Bg-Brand 2) instead.
function vividAccent(rgb) {
  const hi = rgb ? Math.max(...rgb) : 0, lo = rgb ? Math.min(...rgb) : 0, sat = hi ? (hi - lo) / hi : 0;
  if (sat < 0.35) { const hex = getComputedStyle(document.documentElement).getPropertyValue('--bg-brand-2').trim().slice(1); return 'rgb(' + [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)).join(',') + ')'; }
  const v = Math.max(hi, 190), k = Math.max(sat, 0.55);
  return 'rgb(' + rgb.map(c => Math.round(v * (1 - k * (hi - c) / (hi - lo)))).join(',') + ')';
}
function imgAccent(im) {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 24, 24);
    const d = x.getImageData(0, 0, 24, 24).data; let r = 0, g = 0, b = 0, w = 0;
    for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]), sat = mx ? (mx - mn) / mx : 0, wt = sat * sat * (mx / 255); r += d[i] * wt; g += d[i + 1] * wt; b += d[i + 2] * wt; w += wt; }
    return w > 0.5 ? vividAccent([r / w, g / w, b / w]) : vividAccent(null);
  } catch (e) { return ''; }
}
window.imgAccent = imgAccent;
function updateScroll() {
  const sc = document.getElementById('screen'), body = sc && sc.querySelector('.body'), hdr = sc && sc.querySelector('.hdr'); if (!body || !hdr) return;
  const top = sc.getBoundingClientRect().top, hb = hdr.getBoundingClientRect().bottom;
  sc.classList.toggle('u-scrolled', body.scrollTop > 4);
  const name = document.getElementById('mtName'), hero = document.getElementById('mtHero');
  sc.classList.toggle('u-titled', !!name && name.getBoundingClientRect().bottom <= hb - 6);
  sc.classList.toggle('u-stuck', !!hero && hero.getBoundingClientRect().bottom <= hb - 2);
  // tabs pinned under the header? Measured from the blur band, so the ticket pages can end their blur exactly under them
  const ut = body.querySelector(':scope > .u-ut'), band = body.querySelector(':scope > .u-band'), k = sc.getBoundingClientRect().width / sc.offsetWidth || 1;
  const pinned = !!ut && !!band && ut.getBoundingClientRect().top - band.getBoundingClientRect().top <= 123 * k;
  sc.classList.toggle('u-pinned', pinned);
  if (pinned && hero) sc.style.setProperty('--u-bh', (ut.getBoundingClientRect().bottom - band.getBoundingClientRect().top) / k + 'px'); else sc.style.removeProperty('--u-bh');
  // Banner header: the page is titled Tickets until the event name scrolls under the header
  const ttl = hero && hdr.querySelector('.ttl');
  if (ttl) { if (!ttl.dataset.ev) ttl.dataset.ev = ttl.textContent; const t = sc.classList.contains('u-bnhero') && !sc.classList.contains('u-titled') ? T('Tickets', 'التذاكر') : ttl.dataset.ev; if (ttl.textContent !== t) ttl.textContent = t; }
}
let DRAWN = null;
draw = function () {
  applyBook();
  const prevFocus = document.activeElement;
  // keep the scroll only when the same page is redrawn; a newly opened page starts at the top (S.screen is already the new one here)
  const keepTop = (document.querySelector('#screen .body') || {}).scrollTop || 0, keepScr = DRAWN; DRAWN = S.screen;
  _draw();
  // two-phone demo: the receiver phone shows the receiver's own photo on the home avatar
  if (typeof FROLE !== 'undefined' && FROLE === 'receiver' && typeof fAvN === 'function') { const tmp = document.createElement('div'); tmp.innerHTML = fAvN(R_NAME, 'var(--content-info)', 1); const im = tmp.querySelector('img'); if (im) document.querySelectorAll('#screen .avatar').forEach(av => { av.style.background = 'url(' + im.getAttribute('src') + ') center/cover no-repeat, var(--bg-tertiary)'; });  document.querySelectorAll('#screen .pcard-u .pu-t b').forEach(b => { b.textContent = R_NAME; }); document.querySelectorAll('#screen .pcard-u .pu-t small').forEach(s => { s.textContent = R_EMAIL; }); }
  // two-phone demo: the receiver only sees the bookings they received, not the sender's samples
  if (typeof FROLE !== 'undefined' && FROLE === 'receiver' && S.screen === 'ubook') { document.querySelectorAll('#screen .ub-ev').forEach(b => { b.style.display = b.dataset.new ? '' : 'none'; }); document.querySelectorAll('#screen .u3-peek, #screen .bc-upg').forEach(p => { p.style.display = 'none'; }); const ct = document.querySelector('#screen .ub-ct'); if (ct) ct.textContent = String([...document.querySelectorAll('#screen .ub-ev')].filter(b => b.style.display !== 'none').reduce((n, b) => n + (parseInt((b.querySelector('.ub-fl') || {}).textContent) || 0), 0)); }
  // past bookings page: restore the scroll position after the invoice sheet or Load more
  if (S.screen === 'upastp' && !S.sheet && PAST_KEEP != null) { const sb = document.querySelector('#screen .up-body'), k = PAST_KEEP; PAST_KEEP = null; if (sb) { sb.scrollTop = k; requestAnimationFrame(() => { sb.scrollTop = k; }); } }
  if (S.screen === 'upastp' && PAST_VIEW === 'deck') bindPastDeck();
  // Bookings are grouped: Today, then Upcoming
  if (S.screen === 'ubook') {
    { const first = document.querySelector('#screen .ub-tabs button'), anyNew = [...document.querySelectorAll('#screen .ub-ev[data-new="1"]')].some(b => b.style.display !== 'none' && b.querySelector('.ub-newtag')); if (first && anyNew && !first.querySelector('.ub-new')) first.insertAdjacentHTML('beforeend', '<i class="ub-new">New</i>'); }
    const evs = [...document.querySelectorAll('#screen .ub-body > .ub-ev')].filter(b => b.style.display !== 'none');
    document.querySelectorAll('#screen .ub-gh').forEach(h => h.remove());
    if (evs.length) {
      const off = b => +b.dataset.off || 0, isPk = n => n && n.classList && (n.classList.contains('u-ub-peek') || n.classList.contains('u3-peek') || n.classList.contains('bc-upg')), par = evs[0].parentNode; let ref = evs[evs.length - 1].nextSibling; if (isPk(ref)) ref = ref.nextSibling;
      const pks = new Map(evs.map(b => [b, isPk(b.nextElementSibling) ? b.nextElementSibling : null]));   // the upgrade peek card travels with its booking card
      const today = evs.filter(b => off(b) <= 0), up = evs.filter(b => off(b) > 0).sort((a, b) => off(a) - off(b));
      const fr = document.createDocumentFragment();
      [['Today', today], ['Upcoming', up]].forEach(([t, l]) => { if (!l.length) return; const h = document.createElement('div'); h.className = 'tp-gh ub-gh'; h.innerHTML = '<b>' + t + '</b><span>' + l.length + (l.length === 1 ? ' booking' : ' bookings') + '</span>'; fr.appendChild(h); l.forEach(b => { fr.appendChild(b); const p = pks.get(b); if (p) fr.appendChild(p); }); });
      par.insertBefore(fr, ref);
    }
  }
  { const nb = hasNewBooking(); document.querySelectorAll('.dtab').forEach(b => { if (b.textContent.trim() !== 'Bookings') return; const dot = b.querySelector('.dtab-dot'); if (nb && !dot) b.insertAdjacentHTML('afterbegin', '<i class="dtab-dot" aria-hidden="true"></i>'); else if (!nb && dot) dot.remove(); }); }
  if (!USCR.includes(S.screen)) document.querySelectorAll('.dtab').forEach(b => { if (b.textContent.trim() === 'Bookings') { b.dataset.act = 'u_bookings'; delete b.dataset.m; } });
  document.querySelectorAll('#sheet-wrap .u-sheet > .dh').forEach(h => { const db = h.parentElement.querySelector(':scope > .db'); if (db) db.style.setProperty('--dhh', h.offsetHeight + 'px'); });
  document.querySelectorAll('#sheet-wrap .u-sheet > .dh').forEach(h => { if (!h.querySelector(':scope > .u-pbt')) h.insertAdjacentHTML('afterbegin', '<div class="u-pb u-pbt" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'); });
  document.querySelectorAll('#screen .dock.u-dock, #sheet-wrap .u-foot').forEach(f => { if (!f.querySelector(':scope > .u-pbb')) f.insertAdjacentHTML('afterbegin', '<div class="u-pb u-pbb" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'); });
  { // accent colour of the event image (its most saturated colour): the Square header gradient and the linked card / wristband tiles use it
    const page = document.getElementById('ubody'), hero = document.getElementById('mtHero'), im = hero && hero.querySelector('img');
    if (page && im) {
      const put = () => { const k = im.getAttribute('src'); if (!ACC[k]) ACC[k] = imgAccent(im); if (ACC[k]) { page.style.setProperty('--mt-acc', ACC[k]); const m = ACC[k].match(/\d+/g).map(Number), L = .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; page.style.setProperty('--mt-acc-fg', L > 150 ? 'var(--content-inverse)' : 'var(--btn-cta-content)'); page.style.setProperty('--mt-acc-ink', L > 127 ? 'var(--content-inverse)' : 'var(--bg-inverse)'); } };
      if (im.complete && im.naturalWidth) put(); else im.addEventListener('load', put, { once: true });
    }
  }
  { // progressive blur + scroll state (header and sticky tabs)
    const sc = document.getElementById('screen'), body = sc && sc.querySelector('.body'), hdr = sc && sc.querySelector('.hdr');
    if (sc) { sc.classList.toggle('u-blurhdr', blurOn()); sc.classList.toggle('u-sqhero', himgNow() === 'square'); sc.classList.toggle('u-strip', himgNow() === 'strip'); sc.classList.toggle('u-inhero', himgNow() === 'simple'); sc.classList.toggle('u-bnhero', himgNow() === 'banner'); sc.classList.toggle('u-tdark', U.tstyle !== 'light'); sc.classList.toggle('u-tneutral', U.tstyle === 'neutral'); requestAnimationFrame(() => requestAnimationFrame(sheetFootCheck)); sc.classList.add('u-pdia'); document.body.dataset.tcol = U.tcol === 'tier' ? 'tier' : 'violet'; const sw2 = document.getElementById('sheet-wrap'); if (sw2) { sw2.classList.toggle('u-tdark', U.tstyle !== 'light'); sw2.classList.toggle('u-tneutral', U.tstyle === 'neutral'); sw2.classList.add('u-pdia'); } }
    if (hdr && blurOn() && !hdr.querySelector('.u-pb')) hdr.insertAdjacentHTML('afterbegin', '<div class="u-pb" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
    // short pages: add just enough blank space at the end so the Tickets / Add-ons tabs can always scroll up to their sticky position
    if (body && blurOn() && !body.querySelector(':scope > .u-band')) body.insertAdjacentHTML('afterbegin', '<div class="u-pb u-band" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
    if (body && blurOn()) requestAnimationFrame(() => requestAnimationFrame(() => {
      const b = document.querySelector('#screen .body'), ut = b && b.querySelector('.u-ut'); if (!b || !ut) return;
      b.querySelectorAll(':scope > .u-stickpad').forEach(n => n.remove());
      const br = b.getBoundingClientRect(), k = br.height / b.clientHeight || 1, utTop = (ut.getBoundingClientRect().top - br.top) / k + b.scrollTop - 122;   // 122px = the spacer under the header
      const need = Math.ceil(utTop - (b.scrollHeight - b.clientHeight)) + 8;
      if (need > 0) b.insertAdjacentHTML('beforeend', '<div class="u-stickpad" aria-hidden="true" style="height:' + need + 'px"></div>');
    }));
    if (body && blurOn()) { body.onscroll = updateScroll; if (keepScr === S.screen && keepTop) body.scrollTop = keepTop; updateScroll(); }
    else if (sc) { sc.classList.remove('u-scrolled', 'u-titled', 'u-stuck', 'u-pinned'); sc.style.removeProperty('--u-bh'); }
  }
  { // booking cards (upcoming and past): the event image's accent colour tints the card background
    document.querySelectorAll('#screen .ub-ev img.ub-art, #screen .pbk-card img.pbk-art, #screen .pbk-face img.pbk-fth').forEach(im => {
      const card = im.closest('.ub-ev, .pbk-card, .pbk-face'); if (!card) return;
      const put = () => { const key = im.getAttribute('src'); if (!(key in ACC)) ACC[key] = imgAccent(im); if (ACC[key]) { card.style.setProperty('--card-acc', ACC[key]); card.dataset.acc = '1'; const pk = card.nextElementSibling; if (pk && pk.classList.contains('u-ub-peek')) { const m = String(ACC[key]).match(/\d+/g) || [255, 255, 255], L = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255; pk.style.setProperty('--card-acc', ACC[key]); pk.style.setProperty('--acc-ink', L > 0.5 ? 'var(--content-inverse)' : 'var(--bg-inverse)'); } } };
      if (im.complete && im.naturalWidth) put(); else im.addEventListener('load', put, { once: true });
    });
  }
  { // upgrade banners outside a booking card (tickets page etc.) follow the same event poster accent as the peek card
    const im0 = document.querySelector('#screen img.ub-art'); if (im0) { const put0 = () => { const key = im0.getAttribute('src'); if (!(key in ACC)) ACC[key] = imgAccent(im0); const col = ACC[key]; if (!col) return; const m = String(col).match(/\d+/g) || [255, 255, 255], L = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255; document.querySelectorAll('#screen .u-ub:not(.u-ub-peek)').forEach(b => { b.style.setProperty('--card-acc', col); b.style.setProperty('--acc-ink', L > 0.5 ? 'var(--content-inverse)' : 'var(--bg-inverse)'); }); }; if (im0.complete && im0.naturalWidth) put0(); else im0.addEventListener('load', put0, { once: true }); } }
  // a11y (QA F2): dialog semantics, focus in/out, alert roles for state messages
  const dlg = document.querySelector('#sheet-wrap .u-sheet');
  if (dlg) {
    dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
    const hd = dlg.querySelector('.h22'); if (hd) { hd.id = 'uSheetT'; dlg.setAttribute('aria-labelledby', 'uSheetT'); }
    const cb = dlg.querySelector('[data-act="sheetx"]'); if (cb && !cb.getAttribute('aria-label')) cb.setAttribute('aria-label', C('upg.sheet.close'));
    if (uShown !== S.sheet) { if (!uShown) uOpener = selOf(prevFocus); uShown = S.sheet; const f = dlg.querySelector('[data-act="sheetx"]') || dlg.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
  } else if (uShown) { uShown = null; const o = uOpener; uOpener = null; const el = o && document.querySelector('#screen ' + o); if (el) el.focus({ preventScroll: true }); else { const sc = document.querySelector('#screen [data-act="back"], #screen button'); if (sc) sc.focus({ preventScroll: true }); } }
  document.querySelectorAll('#screen .msg.warn, #sheet-wrap .msg.warn, #sheet-wrap small.lim, #screen .u-closed').forEach(e => e.setAttribute('role', 'alert'));
  document.querySelectorAll('#screen .u-prog, #screen .u-ci-note').forEach(e => e.setAttribute('role', 'status'));
  document.querySelectorAll('#screen [data-act="back"],#screen [data-act="close"]').forEach(e => { if (!e.getAttribute('aria-label')) e.setAttribute('aria-label', C('upg.a11y.back')); });
  const mine = USCR.includes(S.screen), sh = USHEET.includes(S.sheet), dir = mine && AR() ? 'rtl' : 'ltr';
  const sc = document.getElementById('screen'), sw = document.getElementById('sheet-wrap');
  if (sc) { sc.dir = dir; sc.lang = mine && AR() ? 'ar' : 'en'; sc.classList.toggle('u-app', mine); }
  if (sw) { sw.dir = sh && AR() ? 'rtl' : 'ltr'; sw.classList.toggle('u-app', sh); }
  syncPanel();
  u3AfterDraw();   // the DS3 toast survives redraws until its time is up; perk strips fade only while clipped
};

// ---------- flow integration ----------
const _cfi2 = currentFlowItem;
currentFlowItem = function () {
  const sc = S.screen, sh = S.sheet;
  if (sh === 'utinfo') return 'Upgrade · Compare tiers';
  if (sh === 'usum') return 'Upgrade · Summary dock';
  if (sh === 'ureprice') return 'Upgrade · Total changed';
  if (sh === 'ubusy') return 'Upgrade · Busy, try again';
  if (sc === 'ulock') return ({ low: 'Upgrade · Seats low push', ci: 'Upgrade · Checked in push', paid: 'Upgrade · Receipt messages' })[msgM()] || 'Upgrade · Messages on lock screen';
  if (sc === 'umail') return 'Upgrade · Offer email';
  if (sc === 'uwa') return 'Upgrade · Offer on WhatsApp';
  if (sc === 'uhome') return 'Upgrade · WBK Home card';
  if (sc === 'ubook') return 'Upgrade · Bookings tab';
  if (sc === 'umt') return U.phase === 'closed' ? 'Upgrade · Window closed' : U.mtTab === 'addons' ? 'Upgrade · Add-ons tab' : U.orders.length ? 'Upgrade · My Tickets after upgrade' : U.banner === 'collapsed' ? 'Upgrade · Banner collapsed' : ciOn() ? 'Upgrade · Post check-in' : 'Upgrade · My Tickets banner';
  if (sc === 'ucfg') return Object.keys(asgOf()).length ? 'Upgrade · Tickets chosen' : 'Upgrade · Choose upgrade';
  if (sc === 'uadd') return 'Upgrade · Extras';
  if (sc === 'uptier') return 'Upgrade · Choose a tier';
  if (sc === 'upick') return 'Upgrade · Choose tickets';
  if (sc === 'urev') return 'Upgrade · Review and pay';
  if (sc === 'uproc') return 'Upgrade · Processing';
  if (sc === 'ufail') return 'Upgrade · Payment declined';
  if (sc === 'uev') return 'Upgrade · Other event tickets';
  if (sc === 'uorig') return 'Upgrade · Original booking confirmation';
  if (sc === 'udone') return U.last && U.last.refunded ? 'Upgrade · Confirmation, partial refund' : 'Upgrade · Confirmation';
  return _cfi2();
};
function uStart(fn, scr) {
  return () => {
    // Closed never carries into the next step: only the Window closed step sets it, so later steps do not open a flow while upgrades are closed
    const keep = { lang: U.lang, phase: U.phase === 'closed' ? 'pre' : U.phase, stock: U.stock, pay: U.pay, msgM: U.msgM, cfgv: U.cfgv, tdet: U.tdet, confv: U.confv, introv: U.introv, sendIntro: U.sendIntro, upIntro: U.upIntro, cardSend: U.cardSend };
    U = Object.assign(fresh0(), keep); U.phase = keep.phase; U3T = null; applyBook(); fn && fn();
    S = fresh(); S.draft = blank(); S.v = vNew(); S.e = eNew(); setDays(0); S.screen = scr || 'umt'; S.sheet = null; save(); draw();
  };
}
const cart = (sel, al, xs, xo) => () => { U.sel = sel; al && al.forEach(a => setAlloc(a[0], a[1], a[2])); xs && xs.forEach(k => (U.xs[k] = true)); xo && Object.keys(xo).forEach(k => (U.xo[k] = xo[k])); };
const after = fn => () => { fn && fn(); };
function done(failLast) { U.sel = ['t1', 't2']; setAlloc('ga1', 'prem', 2); U.xs.snack = true; U.xo.park = 1; U.key = 'UPG-482913-DEMO'; U.rev = { total: totals().total }; applyOrder(failLast); }
// Message demo steps start before the event, so a discount or low stock left by an earlier step does not leak in
function msgBase() { U.phase = 'pre'; if (U.msgM !== 'low') U.stock = 'ok'; }
// Picking a Message moment shows it on the lock screen, with the state that moment needs (Seats low: low stock; Paid: a paid order).
// The look settings stay as chosen.
function showMoment(m) {
  const look = { himg: U.himg, tstyle: U.tstyle, tcol: U.tcol, cfgv: U.cfgv, tdet: U.tdet, sendIntro: U.sendIntro, upIntro: U.upIntro, cardSend: U.cardSend };
  uStart(() => { Object.assign(U, look, { msgM: m, phase: 'pre', stock: m === 'low' ? 'low' : 'ok', sold: {} }); if (m === 'paid') done(); }, 'ulock')();
}
// Entry demo steps start from the default state (before the event, normal stock), so an earlier step's discount or low stock does not leak in
function entryBase() { U.phase = 'pre'; U.stock = 'ok'; U.sold = {}; }
const FL = {
  'Upgrade · WBK Home card': ['Home upgrade entry: gold tickets and headline over the booking, with an Upgrade tickets button', uStart(entryBase, 'uhome')],
  'Upgrade · Bookings tab': ['Your bookings. In Ticket Upgrades a gold upgrade card sits under the booking card', uStart(entryBase, 'ubook')],
  'Upgrade · My Tickets banner': ['Upgrade pill under the tabs: tap it to see the upgrades', uStart(entryBase, 'umt')],
  'Upgrade · Confirmation offer': ['Its own section after the order: Stacked container rows', uStart(() => { entryBase(); }, 'uorig')],
  'Upgrade · Ticket QR offer': ['One Offer link line under the pass, never on the QR', () => { uStart(() => { entryBase(); }, 'umt')(); U.qrSel = 't1'; S.sheet = 'uqr'; draw(); }],
  'Upgrade · Low seats': ['Real count only: 3 Premium seats left', uStart(() => { U.phase = 'pre'; U.sold = {}; U.stock = 'low'; }, 'umt')],
  'Upgrade · Not enough VIP seats': ['1 VIP seat for 2 tickets: who moves first, Stepper limit', uStart(() => { U.phase = 'pre'; U.stock = 'ok'; U.sold = { vip: 5 }; U.sel = ['t1', 't2']; }, 'ucfg')],
  'Upgrade · Event day offer': ['Checked in on event day: the pill shows 30% OFF and the new price', uStart(() => { U.stock = 'ok'; U.sold = {}; U.phase = 'cid'; }, 'umt')],
  'Upgrade · Messages on lock screen': ['Every moment goes by push, email and WhatsApp (Message moment in Config). At most one offer a day and 4 in all, quiet hours 22:00 to 09:00, none after an upgrade, 2 dismissals or Stop. Receipts never capped.', uStart(() => { msgBase(); }, 'ulock')],
  'Upgrade · Offer email': ['The email for the chosen moment: DS3 body in the Mail app', uStart(() => { U.msgM = 'open'; msgBase(); }, 'umail')],
  'Upgrade · Offer on WhatsApp': ['Opt-in only. Offers carry their action and Stop; receipts and payment messages do not', uStart(() => { U.msgM = 'before'; msgBase(); U.waStop = false; }, 'uwa')],
  'Upgrade · Seats low push': ['Seats running low: the real count', uStart(() => { U.phase = 'pre'; U.stock = 'low'; U.msgM = 'low'; }, 'ulock')],
  'Upgrade · Checked in push': ['At the gate on event day: 30% off today', uStart(() => { U.phase = 'pre'; U.stock = 'ok'; U.msgM = 'ci'; }, 'ulock')],
  'Upgrade · Receipt messages': ['Upgrade paid: push, email receipt, WhatsApp', uStart(() => { U.msgM = 'paid'; done(); }, 'ulock')],
  'Upgrade · Banner collapsed': ['Maybe later: one-line reminder with View', uStart(() => { U.banner = 'collapsed'; }, 'umt')],
  'Upgrade · Choose a tier': ['Tickets in more than one tier: always pick the tier first', uStart(() => { entryBase(); if (U.tmix === 'one') { U.tmix = TMIX = 'multi'; U.tickets = fresh1().tickets; } }, 'uptier')],
  'Upgrade · Choose tickets': ['The tickets of one tier, none ticked to start with', uStart(() => { entryBase(); U.pickT = 'ga1'; U.sel = ['t1', 't2']; }, 'upick')],
  'Upgrade · Choose upgrade': ['Tier cards for the tickets picked', uStart(() => { U.sel = ['t1', 't2']; }, 'ucfg')],
  'Upgrade · Tickets chosen': ['A tier picked for the chosen tickets, with the total below', uStart(cart(['t1', 't2'], [['ga1', 'prem', 2]]), 'ucfg')],
  'Upgrade · Compare tiers': ['All tiers side by side', () => { uStart(cart(['t1', 't2']), 'ucfg')(); S.sheet = 'ucmpall'; draw(); }],
  'Upgrade · Extras': ['The add-ons page after choosing a tier', () => { uStart(() => { cart(['t1', 't2'], [['ga1', 'prem', 2]], ['fan'], { park: 1 })(); U.open = null; }, 'uadd')(); }],
  'Upgrade · Summary dock': ['Expanded dock with remove and Clear all', () => { uStart(cart(['t1', 't2'], [['ga1', 'vip', 2]], ['snack'], { park: 1 }), 'ucfg')(); S.sheet = NEWF() ? 'u3sum' : 'usum'; draw(); }],
  'Upgrade · Review and pay': ['Lines, VAT included, payment, QR note', () => { uStart(cart(['t1', 't2'], [['ga1', 'prem', 2]], ['snack'], { park: 1 }), 'urev')(); U.key = 'UPG-482913-K7Q2X'; U.rev = { total: totals().total }; save(); draw(); }],
  'Upgrade · Processing': ['Confirming payment', () => { uStart(cart(['t1', 't2'], [['ga1', 'prem', 2]]), 'uproc')(); }],
  'Upgrade · Payment declined': ['Tickets unchanged, retry', () => { uStart(cart(['t1', 't2'], [['ga1', 'prem', 2]]), 'ufail')(); U.failWhy = 'declined'; U.key = 'UPG-482913-K7Q2X'; save(); draw(); }],
  'Upgrade · Total changed': ['Sold out at pay: removed, new total, confirm', () => { uStart(cart(['t1', 't2'], [['ga1', 'vip', 2]], ['snack'], { park: 1 }), 'urev')(); U.key = 'UPG-482913-K7Q2X'; U.rev = { total: totals().total }; U.pay = 'soldout'; save(); draw(); pay(); }],
  'Upgrade · Busy, try again': ['High demand: try again', () => { uStart(cart(['t1', 't2'], [['ga1', 'prem', 2]]), 'urev')(); U.key = 'UPG-482913-K7Q2X'; U.rev = { total: totals().total }; U.pay = 'busy'; save(); draw(); pay(); }],
  'Upgrade · Other event tickets': ['Tickets of another event on Bookings (mock, no upgrade)', uStart(() => { U.ev = 1; }, 'uev')],
  'Upgrade · Original booking confirmation': ['Booking confirmed, order EWC-482913 (mock)', uStart(() => {}, 'uorig')],
  'Upgrade · Confirmation': ['2 tickets upgraded, linked order', uStart(done, 'udone')],
  'Upgrade · Confirmation, partial refund': ['One line refunded, original ticket valid', uStart(() => { U.sel = ['t1', 't2']; setAlloc('ga1', 'vip', 2); U.xo.park = 1; U.key = 'UPG-482913-DEMO'; U.rev = { total: totals().total }; applyOrder(true); }, 'udone')],
  'Upgrade · My Tickets after upgrade': ['Regrouped, Includes strip, replaced tickets', uStart(done, 'umt')],
  'Upgrade · Add-ons tab': ['QR passes and linked seats', uStart(() => { done(); U.mtTab = 'addons'; }, 'umt')],
  'Upgrade · Post check-in': ['Checked in, full price', uStart(() => { U.phase = 'ci'; }, 'umt')],
  'Upgrade · Post check-in discount': ['Struck price and Save 30%', () => { uStart(() => { U.phase = 'cid'; cart(['t1', 't2'], [['ga1', 'prem', 2]], ['fan'])(); }, 'ucfg')(); }],
  'Upgrade · Window closed': ['No banner, closed note', uStart(() => { U.phase = 'closed'; }, 'umt')],
  'Upgrade · Sold out tier': ['VIP sold out, card disabled', uStart(() => { U.stock = 'out'; cart(['t1', 't2'])(); }, 'ucfg')],
};
const GROUPS = [
  ['Upgrade · Entry', ['Upgrade · WBK Home card', 'Upgrade · Bookings tab', 'Upgrade · My Tickets banner', 'Upgrade · Banner collapsed', 'Upgrade · Confirmation offer', 'Upgrade · Ticket QR offer', 'Upgrade · Low seats', 'Upgrade · Not enough VIP seats', 'Upgrade · Event day offer']],
  ['Upgrade · Messages', ['Upgrade · Messages on lock screen', 'Upgrade · Offer email', 'Upgrade · Offer on WhatsApp', 'Upgrade · Seats low push', 'Upgrade · Checked in push', 'Upgrade · Receipt messages']],
  ['Upgrade · Choose and build', ['Upgrade · Choose a tier', 'Upgrade · Choose tickets', 'Upgrade · Choose upgrade', 'Upgrade · Tickets chosen', 'Upgrade · Compare tiers', 'Upgrade · Extras', 'Upgrade · Summary dock']],
  ['Upgrade · Pay', ['Upgrade · Review and pay', 'Upgrade · Processing', 'Upgrade · Payment declined', 'Upgrade · Total changed', 'Upgrade · Busy, try again']],
  ['Upgrade · After payment', ['Upgrade · Confirmation', 'Upgrade · Original booking confirmation', 'Upgrade · Confirmation, partial refund', 'Upgrade · My Tickets after upgrade', 'Upgrade · Add-ons tab']],
  ['Upgrade · Post check-in and states', ['Upgrade · Post check-in', 'Upgrade · Post check-in discount', 'Upgrade · Window closed', 'Upgrade · Sold out tier']],
];
GROUPS.forEach(([g, names]) => { names.forEach(n => { FLOW_DESC[n] = FL[n][0]; PAGE_INFO[n] = ['You are on', n.replace('Upgrade · ', ''), FL[n][0] + '. Use the Config panel to switch language, phase, stock and payment result.']; }); FLOWS.push([g, names.map(n => [n, FL[n][1]])]); });
FLOW_DESC['Upgrade · Total changed'] = 'Sold out at pay: upgrade removed, new total, confirm';
// Resell sub flow: the screen notes leave out ticket upgrades (the same pages are shared with Ticket Upgrades)
(function () {
  const RS_NOTE = {
    'Upgrade · Bookings tab': 'Your bookings, newest first. Open one to see its tickets, then Resell a ticket.',
    'Upgrade · Other event tickets': 'Tickets of another event on Bookings (mock).',
    'WBK Home': 'A “You are at <zone>” section shows the card to pay with and opens its QR. Below it are the events.'
  };
  const swap = (obj, k, rs) => { if (!obj || !obj[k]) return; const base = obj[k];
    Object.defineProperty(obj, k, { configurable: true, enumerable: true, get: () => curSub() === 'resell' ? rs(base) : base, set: v => { swap(Object.defineProperty(obj, k, { value: v, writable: true, configurable: true }), k, rs); } }); };
  Object.keys(RS_NOTE).forEach(k => swap(typeof PAGE_INFO !== 'undefined' && PAGE_INFO, k, b => [b[0], b[1], RS_NOTE[k]]));
  GROUPS.forEach(([, names]) => names.forEach(n => { if (!RS_NOTE[n]) swap(PAGE_INFO, n, b => [b[0], b[1], b[2].replace(' Use the Config panel to switch language, phase, stock and payment result.', '')]); }));
  swap(typeof STATE_INFO !== 'undefined' && STATE_INFO, 'WBK Home', b => Object.assign({}, b, { act: 'Open Bookings from the bottom bar, then open a booking to resell a ticket.' }));
})();

// ---------- sidebar scenario panel ----------
// sidebar dropdowns: a dark custom list instead of the browser's own popup (the native select stays as the source of truth)
function enhanceSelect(sel) {
  if (sel._dd) return; sel._dd = true; sel.classList.add('dd-native');
  const chev = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>', tick = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const wrap = document.createElement('div'); wrap.className = 'dd'; const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dd-b'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', sel.getAttribute('aria-label') || '');
  sel.parentNode.insertBefore(wrap, sel); wrap.append(btn, sel);
  const render = () => { btn.innerHTML = '<span>' + (sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '') + '</span>' + chev; }; sel._refresh = render; render();
  let menu = null;
  const close = () => { if (!menu) return; menu.remove(); menu = null; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', key, true); };
  const away = e => { if (menu && !menu.contains(e.target) && !btn.contains(e.target)) close(); };
  const key = e => { if (e.key === 'Escape') { close(); btn.focus(); } };
  btn.addEventListener('click', () => {
    if (menu) { close(); return; }
    menu = document.createElement('div'); menu.className = 'dd-m'; menu.setAttribute('role', 'listbox');
    [...sel.options].forEach((o, i) => { const it = document.createElement('button'); it.type = 'button'; it.className = 'dd-o' + (i === sel.selectedIndex ? ' on' : ''); it.setAttribute('role', 'option'); it.setAttribute('aria-selected', i === sel.selectedIndex); it.innerHTML = '<span>' + o.text + '</span>' + (i === sel.selectedIndex ? tick : ''); it.addEventListener('click', () => { sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); render(); close(); btn.focus(); }); menu.append(it); });
    const r = btn.getBoundingClientRect(), w = Math.max(r.width, 240);   // half-width dropdowns still get a menu wide enough for their longest option
    Object.assign(menu.style, { position: 'fixed', left: Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px', top: (r.bottom + 6) + 'px', width: w + 'px' });
    document.body.append(menu); btn.setAttribute('aria-expanded', 'true');
    const h = menu.offsetHeight; if (r.bottom + 6 + h > innerHeight - 8 && r.top - 6 - h >= 8) menu.style.top = (r.top - 6 - h) + 'px';   // opens upwards near the bottom of the window document.addEventListener('pointerdown', away, true); document.addEventListener('keydown', key, true);
  });
}
window.enhanceSelect = enhanceSelect;
function seg(key, label, opts) { return '<div class="in-sw"><span class="in-k">' + label + '</span><div class="seg" data-k="' + key + '" role="group" aria-label="' + label + '">' + opts.map(o => '<button data-v="' + o[0] + '">' + o[1] + '</button>').join('') + '</div></div>'; }
const acc = (id, inner) => '<section class="acc-sec u-acc" data-sec="' + id + '" aria-label="Config"><div class="u-body">' + inner + '</div></section>';   // always open, no title
function buildPanel() {
  const body = document.querySelector('#side .side-body'); if (!body || document.getElementById('uPanel')) return;
  const el = document.createElement('div'); el.id = 'uPanel';
  const pay = '<div class="in-sw"><span class="in-k">Pay result</span><select id="uPay" aria-label="Pay result">' + [['ok', 'Success'], ['declined', 'Card declined'], ['3ds', '3DS failed'], ['applecancel', 'Payment cancelled'], ['network', 'Network error, retry'], ['busy', 'High demand'], ['soldout', 'Sold out at pay'], ['reprice', 'Price rose (re-price)'], ['discount', 'Discount starts mid-pay'], ['fulfil', 'Pay OK, one reissue fails']].map(o => '<option value="' + o[0] + '">' + o[1] + '</option>').join('') + '</select></div>';
  const phase = '<div class="in-sw"><span class="in-k">Phase</span><select id="uPhase" aria-label="Phase">' + [['pre', 'Before event'], ['pred', 'Before event + 30% off'], ['ci', 'Checked in'], ['cid', 'Check-in + 30% off'], ['closed', 'Closed']].map(o => '<option value="' + o[0] + '">' + o[1] + '</option>').join('') + '</select></div>';
  const msgSel = '<div class="in-sw"><span class="in-k">Message moment</span><select id="uMsg" aria-label="Message moment">' + MSGM.map(o => '<option value="' + o[0] + '">' + o[1] + '</option>').join('') + '</select></div>';
  const stock = '<div class="in-sw"><span class="in-k">Stock</span><select id="uStock" aria-label="Stock">' + [['ok', 'Normal'], ['low', 'Low'], ['out', 'VIP sold out'], ['none', 'No stock']].map(o => '<option value="' + o[0] + '">' + o[1] + '</option>').join('') + '</select></div>';
  // grouped by what you are testing: the event moment, the tickets, the payment, then tools
  // same two groups as the Cashless sidebar: Event setup (the scenario) and Settings (design and tools, closed by default)
  el.innerHTML = acc('ustate', seg('cfgv', 'Upgrade page layout', [['v3', 'View first'], ['v2', 'Horizontal'], ['v1', 'Vertical']]) + seg('tmix', 'Tickets held', [['multi', 'Mixed tiers'], ['one', 'One tier']]) + seg('tdet', 'Tier details', [['vis', 'Pictures'], ['list', 'List'], ['para', 'Text']]) + phase + stock + pay + msgSel)
    + acc('uresale', seg('resale', 'Resell',[['off', 'Disabled'], ['on', 'Enabled']])
      + seg('rsBlock', 'This ticket', [['no', 'Can be resold'], ['yes', 'Can’t be resold']])   // Enabled only
      + seg('mtv', 'Tickets page', [['v1', 'V1'], ['v2', 'V2 · QR first']])   // also in the Design card; the Resell sub flow has none
      + '<div class="in-sw"><span class="in-k">Messages</span><select id="rsMsg" aria-label="Resell messages"><option value="">Pick a message</option>' + RSM.map(o => '<option value="' + o[0] + '">' + o[1] + '</option>').join('') + '</select></div>')   // Resell tickets sub flow only: has the organiser opened resale?
    + acc('utools', seg('cardSend', 'Send Tap & Play card', [['optional', 'Optional'], ['included', 'Included']]) + seg('sendIntro', 'Send intro sheet', [['once', 'Once'], ['show', 'Always'], ['hide', 'Hide']]) + seg('upIntro', 'Upgrade intro sheet', [['once', 'Once'], ['show', 'Always'], ['hide', 'Hide']]));
  // how the tickets look: design-switch.js moves this block into the Design card
  const look = document.createElement('div'); look.id = 'uLook';
  const pickOne = (k, label, list) => '<div class="in-sw"><span class="in-k">' + label + '</span><select data-k="' + k + '" aria-label="' + label + '">' + list.map(o => '<option value="' + o[0] + '">' + o[1] + '</option>').join('') + '</select></div>';
  look.innerHTML = seg('mtv', 'Tickets page', [['v1', 'V1'], ['v2', 'V2 · QR first']]) + seg('adn', 'Add-ons', [['yes', 'Available'], ['no', 'Not available']]) +seg('confv','Confirmation screen', [['card', 'Ticket card'], ['summary', 'Summary']]) + pickOne('introv', 'Intro sheet design', [['steps', 'Short steps'], ['now', 'Old design'], ['preview', 'Before and after'], ['slides', 'Slides']]) + pickOne('himg', 'Tickets header image', [['strip', 'Strip'], ['banner', 'Banner'], ['simple', 'Simple'], ['square', 'Square']]) + pickOne('tstyle', 'Ticket style', [['light', 'Light'], ['dark', 'Dark'], ['neutral', 'Neutral']]) + pickOne('tcol', 'Ticket colours', [['tier', 'By tier'], ['violet', 'WBK violet']]);
  look.querySelectorAll('select').forEach(x => { x.value = U[x.dataset.k]; x.onchange = () => { U[x.dataset.k] = x.value; if (x.dataset.k === 'introv') S.sheet = document.body.dataset.sub === 'upgrade' ? 'uintro' : 'sintro'; save(); draw(); }; });   // picking an intro design opens that sheet
  look.addEventListener('click', e => { const b = e.target.closest('.seg[data-k] button'); if (b) { U[b.parentNode.dataset.k] = b.dataset.v; if (U.adn === 'no') adnOff(); save(); draw(); } });
  el.appendChild(look);
  body.insertBefore(el, body.firstChild);
  el.querySelectorAll('select').forEach(enhanceSelect);
  el.addEventListener('click', e => {
    const b = e.target.closest('.seg[data-k] button'); if (b) { const k = b.parentNode.dataset.k; U[k] = b.dataset.v; if (k === 'cfgv' && U.cfgv !== 'v2' && U.v2auto) { U.asg = {}; U.v2auto = false; } if (k === 'phase') U.midDisc = false; if (k === 'phase' || k === 'stock') { U.so = {}; U.pd = {}; } if (k === 'tmix') setMix(U.tmix); save(); draw(); return; }
  });
  el.querySelector('#uPay').onchange = e => { U.pay = e.target.value; save(); };
  el.querySelector('#uPhase').onchange = e => { U.phase = e.target.value; U.midDisc = false; U.so = {}; U.pd = {}; reconcileSel(); save(); draw(); };
  el.querySelector('#uMsg').onchange = e => showMoment(e.target.value);
  el.querySelector('#rsMsg').onchange =e => { if (!e.target.value) return; U.rsM = e.target.value; RS_BACK = null; S.sheet = null; save(); nav('rslock'); };   // resale messages open on the lock screen
  el.querySelector('#uStock').onchange = e => { U.stock = e.target.value; U.so = {}; U.pd = {}; reconcileSel(); save(); draw(); };
}
function syncPanel() {
  const el = document.getElementById('uPanel'); if (!el) return;
  if (U.adn !== 'no') U.adn = 'yes';   // add-ons are on sale unless switched off
  if (U.resale !== 'on') U.resale = 'off';   // resale starts closed (the organiser hasn't opened it)
  document.querySelectorAll('#uLook select[data-k]').forEach(x => { if (U[x.dataset.k] && x.value !== U[x.dataset.k]) x.value = U[x.dataset.k]; if (x._refresh) x._refresh(); });
  document.querySelectorAll('#uPanel .seg[data-k], #uLook .seg[data-k]').forEach(g => g.querySelectorAll('button').forEach(b => { const on = U[g.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
  const p = el.querySelector('#uPay'); if (p && p.value !== U.pay) p.value = U.pay;
  const sk = el.querySelector('#uStock'); if (sk && sk.value !== U.stock) sk.value = U.stock;
  const ms = el.querySelector('#uMsg'); if (ms && ms.value !== msgM()) ms.value = msgM();
  if (U.rsBlock !== 'yes') U.rsBlock = 'no';
  if (U.mtv !== 'v2') U.mtv = 'v1';   // My tickets layout
  if ('rsWhy' in U) delete U.rsWhy;   // the old 4-reason picker
  if (bookTickets('same').some(t => /^b\d/.test(t.id))) { withBook('same', () => { U.tickets = U.tickets.filter(t => !/^b\d/.test(t.id)); }); save(); }   // resale buys used to join this booking; now each is its own
  { const r = el.querySelector('.seg[data-k="rsBlock"]'), row = r && r.closest('.in-sw'); if (row) row.style.display = U.resale === 'on' ? '' : 'none'; }   // only while resale is Enabled
  { const sig = rsBlocked() ? 'b' : 'o'; if (syncPanel._rb !== sig) { const first = syncPanel._rb === undefined; syncPanel._rb = sig; rsBlockApply(); save(); if (!first) requestAnimationFrame(() => draw()); } }   // the Gift and Resale sample tags follow the switch
  const rm = el.querySelector('#rsMsg'), rv = ['rslock', 'rsmail'].includes(S.screen) ? rsM() : ''; if (rm && rm.value !== rv) rm.value = rv;
  const ph = el.querySelector('#uPhase'); if (ph && ph.value !== U.phase) ph.value = U.phase;
  el.querySelectorAll('select').forEach(x => x._refresh && x._refresh());
  const tools = el.querySelector('[data-sec=utools]');   // the Send and Upgrade settings only matter inside the app's Bookings tab
  if (tools) tools.style.display = USCR.includes(S.screen) && !['uhome', 'ulock', 'umail', 'uwa', 'rslock', 'rsmail'].includes(S.screen) ? '' : 'none';
  const row = x => x && x.closest('.in-sw');
  const msgRow = row(el.querySelector('#uMsg'));
  if (row(el.querySelector('#uPay'))) row(el.querySelector('#uPay')).classList.add('u-payrow');
  if (msgRow) msgRow.classList.add('u-msgrow');
  const v2Row = row(el.querySelector('.seg[data-k=cfgv]')); if (v2Row) v2Row.classList.add('u-hzrow');
  const l = el.querySelector('#uLog'); if (l) l.innerHTML = U.log.map(x => '<li>' + x + '</li>').join('');
}
// "Reset prototype" in the top bar also clears upgrade state
const rb = document.getElementById('reset'); if (rb) rb.addEventListener('click', () => { TMIX = 'multi'; U = fresh0(); syncPanel(); INTRO_SEEN.up = INTRO_SEEN.send = false; INTRO_NEXT = null; save(); });
buildPanel();
// Existing design: the upgrade steps run in a frame of their own (openRevampedUpgrade in existing/js/upgrade.js), out of reach of the
// sidebar. A sidebar change is saved by the main page; take it in here and do what the panel's own handlers above do.
if (new URLSearchParams(location.search).get('embed')) window.addEventListener('storage', e => {
  if (e.key !== KEY || !e.newValue) return; let st; try { if (!window.parent.EXISTING) return; st = JSON.parse(e.newValue) || {}; } catch (x) { return; }
  const ch = ['tmix', 'cfgv', 'tdet', 'phase', 'stock', 'pay', 'adn', 'introv'].filter(k => k in st && st[k] !== U[k]); if (!ch.length) return;
  ch.forEach(k => { U[k] = st[k]; });
  if (ch.includes('cfgv') && U.cfgv !== 'v2' && U.v2auto) { U.asg = {}; U.v2auto = false; }
  if (ch.includes('phase')) U.midDisc = false;
  if (ch.includes('phase') || ch.includes('stock')) { U.so = {}; U.pd = {}; reconcileSel(); }
  if (U.adn === 'no') adnOff();
  if (ch.includes('tmix')) { setMix(U.tmix); return; }
  if (!['uptier', 'upick', 'ucfg', 'uadd', 'urev'].includes(S.screen) || (ch.length === 1 && ch[0] === 'pay')) return;   // Pay result only matters at Pay
  const y = (document.getElementById('ubody') || {}).scrollTop || 0; draw(); const b = document.getElementById('ubody'); if (b) b.scrollTop = y;
});
PAGE_INFO['Upgrade · WBK Home card'] = PAGE_INFO['Upgrade · WBK Home card'];
window.confNew = () => U.confv !== 'summary';
// Tickets held: the Counter-Strike booking starts again with those tickets; from inside the flow, at its first step
function setMix(v) {
  TMIX = U.tmix = v === 'one' ? 'one' : 'multi';
  withBook('cs', () => { const f = freshBook('cs'); BOOK_STATE.forEach(k => { U[k] = f[k]; }); });
  U.pickT = U.v2t = U.wantT = U.reveal = null; U.v2auto = U.paying = false; S.sheet = null;
  if (['uptier', 'upick', 'ucfg', 'uadd', 'urev', 'uproc', 'ufail', 'udone'].includes(S.screen)) { switchBook('cs'); U.u3from = S.screen = 'umt'; startFlow(false); }
}
// what the intro sheet design options (intro-options.js) need from the open booking
window.introData = () => {
  const ev = EV(), first = U.tickets[0], tier = first ? first.tier : 'ga1', diff = TP('vip') - TP(tier);
  const card = tpOn() && sndSrc().some(t => cardOf(t)) ? (cardOptional() ? 'You choose if a linked Tap & Play card goes too' : 'A linked Tap & Play card goes with its ticket') : 'A linked card or wristband goes with the ticket';
  return { v: U.introv || 'steps', img: ev.img.indexOf('assets/') === 0 ? ev.img : 'assets/' + ev.img, tier: tname(tier), top: tname('vip'), diff: diff > 0 ? money(diff, 12) : '', fee: money(U3_FEE, 11), card, cta: upCta() };
};
window.__U = () => U;   // for debugging
// what the side-panel notes (screen-notes.js) need to know about the screen on show
window.__uCtx = () => {
  const from = i => !!(OEV[i] && OEV[i].sentBy), qr = /^o(\d+)_/.exec(U.qrSel || '');
  return { U, hidden: u3Hidden('mt'), ci: ciOn(), addOnly: addOnly(), evFrom: from(OEV[U.ev] ? U.ev : 0), anyFrom: OEV.some(o => o.isNew && o.sentBy), qrFrom: !!qr && from(+qr[1]) };
};
// Homepage V2 (js/home-stage.js) reads the bookings here, so its card and the Bookings tab can never differ. off and phase also set: the stage picked for Home moves a booking's day
window.UBOOKS = {
  ids: () => bkBooks(),
  off: (id, n) => { if (n != null && BOOKS[id]) BOOKS[id].off = n; return BOOKS[id] && BOOKS[id].off; },
  phase: v => { if (v && v !== U.phase) { U.phase = v; reconcileSel(); save(); syncPanel(); } return U.phase; },
  open: id => switchBook(id), qr: id => (id ? (U.qrSel = id) : U.qrSel), pass: i => { U.aq = i; }, cat: (k, from) => { U.cat = k; U.u3from = from; },   // add-ons opened from Home: which category, and where the cross goes back to
  list: () => bkBooks().map(id => withBook(id, () => {
    const e = EV(), up = showBanner() ? eligNow() : [], price = k => { const x = EXTRAS.find(a => a.id === k); return adnOn() && x ? x.price : 0; };
    return { id, title: e.title, short: e.short, img: e.img, off: e.off, dm: e.dm, time: e.time, end: e.end, venue: e.venue, gate: gateTime(e.time),
      tickets: RANK.slice().reverse().flatMap(f => U.tickets.filter(t => t.tier === f)).map(t => ({ id: t.id, tier: t.tier, name: tname(t.tier), seat: t.seat, paid: t.paid, gate: (nsOf(t) || {}).gate, inner: (nsOf(t) || {}).inner })),
      sent: sentRecs('my', 0).map(r => ({ name: r.who.name.split(' ')[0] === 'Anyone' ? 'someone' : r.who.name.split(' ')[0], n: r.tickets.length, st: r.st })),
      addons: U.addons.map((a, i) => ({ i, park: xById(a.xid) && xById(a.xid).cat === 'parking', at: (xById(a.xid) || {}).at })),
      upg: up.length ? { n: up.length, from: Math.min(...up.flatMap(t => RANK.filter(k => TIERS[k].rank > TIERS[t.tier].rank && left(k) > 0).map(k => diff(t.tier, k).price))) } : null, parkPrice: price('park'), foodPrice: price('snack') };
  })),
};
const flowSec = document.querySelector('#side [data-sec="flows"]'); if (flowSec) flowSec.hidden = false;
syncFlows.last = null; renderFlows(); syncPanel();

// ---------- flow picker (top of the sidebar): Cashless or Ticket Upgrade decides which setup and flow list show ----------
(function () {
  const body = document.querySelector('#side .side-body'), jump = document.getElementById('jump'); if (!body) return;
  let cur = 'cashless'; try { cur = localStorage.getItem('wbk.flow') || 'cashless'; } catch (e) {}
  const dual = new URLSearchParams(location.search).get('flow') === 'tickets';   // the two-phone demo always runs the Cashless side and leaves the saved choice alone
  const fq = new URLSearchParams(location.search).get('flow');   // share links: index.html?flow=cashless or ?flow=upgrade opens that flow
  if (fq === 'upgrade' || fq === 'cashless' || fq === 'home') cur = fq;
  else if (!fq && new URLSearchParams(location.search).get('home') === 'v2') cur = 'home';   // links to Homepage V2 from before it was a flow (?home=v2)
  if (!['upgrade', 'home'].includes(cur) || dual) cur = 'cashless';
  const pick = document.createElement('div'); pick.className = 'in-sw flow-pick';
  pick.innerHTML = '<h2 class="flow-h">Select a feature</h2><div class="flow-f"><span class="in-k">Flow</span><select id="flowSel" aria-label="Flow"><option value="cashless">Cashless</option><option value="upgrade">Bookings</option><option value="home">Homepage V2</option></select></div>';
  const top = document.getElementById('sideScroll') || body; top.insertBefore(pick, top.firstChild);   // Flow is always the first block of the sidebar
  const sel = pick.querySelector('select'); sel.value = cur; enhanceSelect(sel);
  // Homepage V2 (home) runs on the Bookings pages, so its tickets and tabs work: data-flow stays upgrade, data-pick tells it apart (js/home-v2.js, css/home-v2.css)
  const apply = v => { document.body.dataset.flow = v === 'home' ? 'upgrade' : v; document.body.dataset.pick = v; if (typeof S !== 'undefined' && ['ubook', 'uhome', 'discover'].includes(S.screen)) setTimeout(() => draw(), 0); const dl = document.querySelector('.demo-link'); if (dl) dl.href = v === 'upgrade' ? 'dual.html?flow=tickets' : 'dual.html'; if (!dual) { try { localStorage.setItem('wbk.flow', v); } catch (e) {} } };
  apply(cur);
  sel.addEventListener('change', () => { apply(sel.value); });
  // tag every flow group so CSS can show only the selected flow's list (the list is rebuilt often)
  const tag = () => jump && jump.querySelectorAll(':scope > [data-g]').forEach(g => { g.dataset.flow = /^Upgrade · /.test(g.dataset.g) ? 'upgrade' : 'cashless'; });
  if (jump) { new MutationObserver(tag).observe(jump, { childList: true }); tag(); }
})();
  // compare sheet dropdowns
  document.addEventListener('change', e => { const t = e.target; if (!t.matches || !t.matches('select[data-cm]')) return; if (t.dataset.cm === 'f') { U.cmpF = t.value; U.cmpT = undefined; } else U.cmpT = t.value; save(); draw(); });
})();

// Keep the phone frame and sidebar correct whenever the pane size changes (no manual resize or refresh needed)
(function () {
  const relayout = () => { try { if (typeof syncMobile === 'function') syncMobile(); if (typeof fit === 'function') fit(); if (typeof placeIntro === 'function') placeIntro(); } catch (e) {} };
  if (window.ResizeObserver) new ResizeObserver(relayout).observe(document.documentElement);
  addEventListener('load', () => { relayout(); setTimeout(relayout, 300); });
  document.addEventListener('visibilitychange', relayout);
  setTimeout(relayout, 100);
})();

// sheet header blur: only once the sheet body has been scrolled
document.addEventListener('scroll', e => { const t = e.target; if (t && t.classList && t.classList.contains('db') && t.parentElement && t.parentElement.classList.contains('u-sheet')) t.parentElement.classList.toggle('u-dsc', t.scrollTop > 4); if (t && t.classList && (t.classList.contains('db') || t.classList.contains('body')) && !window.__ftT) window.__ftT = requestAnimationFrame(() => { window.__ftT = 0; window.__sheetFootCheck(); }); }, true);   // footer blur follows the scroll


// header: the WBK logo replaces the pink dot
{ const dot = document.querySelector('.in-brand .in-dot'); if (dot && typeof WBK_PINK !== 'undefined') { const lg = document.createElement('span'); lg.className = 'in-logo'; lg.setAttribute('role', 'img'); lg.setAttribute('aria-label', 'webook.com'); lg.innerHTML = WBK_PINK; dot.replaceWith(lg); } }

// Cashless option dropdowns (Zone, Card cash limit) are rebuilt on every change: give each the same dark list as the Flow picker
(function () {
  const side = document.getElementById('side'); if (!side) return;
  const run = () => document.querySelectorAll('#side select.sw-sel, #cfgBody select.sw-sel').forEach(s => window.enhanceSelect(s));
  const mo = new MutationObserver(run);   // enhanceSelect skips a select it has already done, so this settles at once
  mo.observe(side, { childList: true, subtree: true });
  const cfg = document.getElementById('cfgBody'); if (cfg) mo.observe(cfg, { childList: true, subtree: true });   // it moves to the right column on wide screens
  run();
})();

// Hard refresh (phone sidebar): Safari and Chrome on a phone have no hard-reload shortcut.
// Drop cached files (Cache Storage, service workers), re-fetch the page, scripts and styles past the HTTP cache, then reload.
(function () {
  const btn = document.getElementById('hardRefresh'); if (!btn) return;
  btn.addEventListener('click', async () => {
    if (btn.disabled) return; btn.disabled = true; const lbl = btn.querySelector('span'); if (lbl) lbl.textContent = 'Refreshing…';
    try { if (navigator.serviceWorker) (await navigator.serviceWorker.getRegistrations()).forEach(r => r.unregister()); } catch (e) {}
    try { if (window.caches) (await caches.keys()).forEach(k => caches.delete(k)); } catch (e) {}
    const urls = [location.href, ...[...document.querySelectorAll('script[src],link[rel~="stylesheet"][href],link[rel~="icon"][href]')].map(n => n.src || n.href)];
    try { await Promise.all(urls.map(u => fetch(u, { cache: 'reload' }).catch(() => null))); } catch (e) {}
    location.reload();
  });
})();

// upgrade strips (Bookings tab, home entry, My Tickets banner): the shine plays once as a strip comes into view.
// A redraw of the same page does not replay it; opening the page again does.
{
  const LEN = 3600;   // the 3.2s sweep and its .4s lead on the words
  let scr = null, at = {}, io = null;
  function u3Shine() {
    if (io) { io.disconnect(); io = null; }
    if (scr !== S.screen) { scr = S.screen; at = {}; }
    const els = [...document.querySelectorAll('#screen .bc-upg, #screen .u3-mtban .bc-pill')];
    if (!els.length) return;
    const keys = new Map(els.map((el, i) => [el, i + ':' + (el.dataset.book || '')]));
    const play = el => { const k = keys.get(el), t = at[k] || (at[k] = Date.now()), gone = Date.now() - t; if (gone >= LEN) return; el.style.setProperty('--shine-at', -gone + 'ms'); el.classList.add('is-shine'); };
    if (!window.IntersectionObserver) return els.forEach(play);
    io = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); play(e.target); } }), { threshold: .6 });
    els.forEach(el => { if (at[keys.get(el)]) play(el); else io.observe(el); });
  }
  const drShine = draw; draw = function () { const r = drShine.apply(this, arguments); u3Shine(); return r; };
}
