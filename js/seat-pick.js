// New ticket selection: DS3 in both solutions, the Existing design in Minimum effort and in the two-phone resell demo. Step 1 of the general sale
// (js/event-buy.js draws it when EBUY.newPick() is on; step 2 is js/review-pay.js). Resell lists show on the seat map and
// in the ticket list, next to the organiser's (primary) tickets: no Check resell bar and no Resell lists page.
// After the team's seat selection (wbk-webapp, Angham Concert) and Figma "Booking Journey 2026", page Seated flow.
// Events with seats use the map (js/seat-venue.js); events without seats (GA below) a ticket list with its own Resell listings.
// Rules: a resell list is bought whole and on its own, never mixed with primary tickets in one order. Resell off: nothing marked
// resell. Notify me: resell off from 65% sold (tell me if it opens), or resell on, everything sold and nothing listed.
// Recommended (DS3): the first one only when the organiser decides (resell may open); Never says nothing about resell.
// State lives in the event-buy state (st): st.cart = picked tickets, st.lot = the resell list being bought, st.m = this page.
// Every action is eb_p with data-p (what) and data-v (value), so both designs route it like their other eb_ actions.
(function () {
'use strict';
const V = () => window.SVENUE, MAX = 6;
const read = () => { try { return JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}; } catch (e) { return {}; } };
const DEMO = new URLSearchParams(location.search).get('demo') === 'resell';
const T = () => EBUY.T, num = n => EBUY.num(n), r2 = n => Math.round(n * 100) / 100, tix = n => n + (n === 1 ? ' ticket' : ' tickets');

// ---------- the event ----------
// events without seats: ticket types [key, name, line under it, price, code, colour, about]
const GA = {
  tribute: [['ga', 'General admission', 'Standing', 250, 'GA', 'p', 'Standing area in front of the stage. First come, first served.'],
    ['vip', 'VIP', 'Reserved table near the stage', 650, 'VI', 'r', 'A place at a reserved table near the stage, with table service.']],
  sixkings: [['ga1', 'GA1', 'Day 1 · Sun 27 Dec', 500, 'G1', 'p', 'General admission in area GA1. No seat number.'], ['ga2', 'GA2', 'Day 1 · Sun 27 Dec', 200, 'G2', 'g', 'General admission in area GA2. No seat number.'],
    ['vip', 'VIP', 'Day 1 · Sun 27 Dec', 1000, 'VI', 'r', 'Entry to the VIP area. No seat number.'], ['vvip', 'VVIP', 'Day 1 · Sun 27 Dec', 1500, 'VV', 'o', 'Entry to the VVIP area. No seat number.'], ['box', 'VIP Box', 'Day 1 · Sun 27 Dec', 2125, 'VB', 'y', 'A place in a VIP box. No seat number.']],
};
const GAFEW = { tribute: ['vip'], sixkings: ['ga2', 'box'] };   // sold out once 65% is sold
// resell setup (sidebar, the demo's organiser): in the demo it is for Elissa only
const mine = id => !DEMO || id === 'elissa';
const stage = id => (mine(id) ? EBUY.stage() : 'low');
const openFor = id => (mine(id) ? EBUY.resale() === 'open' : true);
const listed = () => { if (DEMO || !EBUY.newPick()) return true; const u = window.__uCtx && window.__uCtx().U; return ((u && u.rlots) || read().rlots || 'yes') !== 'no'; };   // sidebar Resell lists: Listed / None (not in the demo, its lists come from the reseller's phone)

const TIER = s => (/^C[456]$/.test(s) ? 'cc' : /^C/.test(s) ? 'cr' : /^B[456]$/.test(s) ? 'bc' : /^B/.test(s) ? 'br' : /^A/.test(s) ? 'a' : /^VV/.test(s) ? 'vv' : 'vip');
const secTitle = s => T()[TIER(s)][1] + ' - ' + s;
// sold-out sections: a few always (as on the team's map), all of C, B Right & Left and A8 from 65% (the same ticket types
// event-buy.js greys on the event page), every one when sold out
const GONE = ['C5', 'A7', 'B3', 'VIP 3'], LOWAV = ['C4', 'C3', 'A4', 'A6', 'VIP 2', 'VVIP 3', 'B9'];
const isGone = s => { const v = stage('elissa'); return v === 'out' || GONE.includes(s) || (v === 'high' && (['cr', 'cc', 'br'].includes(TIER(s)) || s === 'A8')); };

// seats: { sec: { rows: { A: [[x, y, turn], ...] }, d, at } }, parsed once
let VEN = null;
const ven = () => VEN || (VEN = V().secs.reduce((o, [id, d, at, rows]) => { const R = {};
  rows.split('|').forEach(r => { R[r[0]] = r.slice(1).split(' ').map(p => p.split(',').map(Number)); });
  const all = Object.values(R).flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  o[id] = { id, d, at, rows: R, n: all.length, b: [Math.min(...xs) - 9, Math.min(...ys) - 9, Math.max(...xs) + 9, Math.max(...ys) + 9] }; return o; }, {}));
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const sid = (s, r, n) => s + '|' + r + '|' + n;
const seatOf = id => { const [sec, row, n] = id.split('|'); return { sec, row, n: +n }; };
// a primary ticket for a seat, as event-buy.js orders keep them
const ticket = id => { const { sec, row, n } = seatOf(id), t = T()[TIER(sec)]; return { id, type: t[1], code: t[0], section: sec, row, seat: n, price: t[2], tone: t[3] }; };

// ---------- resell lists ----------
// sample sellers: [key, tickets as section/row/seats, price per ticket the buyer pays, everything included]
const LOTS = [
  ['s1', 'B5 J 2,3', 574], ['s2', 'B4 M 3;B5 M 14', 560], ['s3', 'C2 V 1,2', 345], ['s4', 'C6 T 9', 430], ['s5', 'A5 D 3,4', 690], ['s6', 'C8 R 5,6,7', 390],
  ['s7', 'VIP 2 B 4,5', 990], ['s8', 'A4 C 5,6,7,8', 720], ['s9', 'C3 S 8,9', 360], ['s10', 'B6 H 4;B6 K 9', 540], ['s11', 'B7 L 6', 470], ['s12', 'C4 Q 3,4', 410],
];
const GALOTS = { tribute: [['t1', 'ga', 2, 220], ['t2', 'ga', 1, 240], ['t3', 'vip', 2, 690], ['t4', 'vip', 1, 600]],
  sixkings: [['k1', 'ga2', 2, 240], ['k2', 'ga1', 2, 480], ['k3', 'ga1', 1, 520], ['k4', 'vip', 2, 950], ['k5', 'vvip', 1, 1450], ['k6', 'box', 4, 2000]] };
// what the buyer pays, split as on the resell checkout: the seller's price, the 10% fee, 15% VAT on both
const split = total => { const sub = r2(total / 1.265), fee = r2(sub * .1); return { sub, fee, vat: r2(total - sub - fee), total }; };
const bought = () => new Set(EBUY.orders().map(o => o.lot).filter(Boolean));
let LC = { k: '' };   // the lists, kept until something they follow changes
function lots(id) {
  if (!openFor(id) || !listed()) return [];
  const m = RLISTS.market().filter(x => x.ev === id && x.on), gone = bought(), k = id + m.map(x => x.id + x.n).join() + [...gone].join() + EBUY.orders().length;
  if (LC.k === k) return LC.v;
  const out = [];
  if (GA[id]) {
    const add = (key, t, n, cost, x) => out.push({ key, ev: id, n, each: r2(cost.total / n), cost, together: true, type: t, title: t[1], std: t[3], from: x ? x.seller : 'another fan', mid: x && x.id,
      tk: Array.from({ length: n }, (_, j) => ({ id: key + '-' + j, type: t[1], code: t[4], tone: t[5], sub: t[2], price: r2(cost.total / n) })) });
    m.forEach(x => add(x.id, GA[id].find(t => x.section === 'Section ' + t[1].toUpperCase()) || GA[id].find(t => /vip|table/i.test(x.label + x.section) === (t[0] === 'vip')) || GA[id][0], x.n, RLISTS.cost(x.price), x));
    GALOTS[id].filter(l => !gone.has(l[0])).forEach(l => add(l[0], GA[id].find(t => t[0] === l[1]), l[2], split(l[2] * l[3])));
  } else if (id === 'elissa') {
    const used = new Set(), W = ven();
    const add = (key, seats, cost, x) => { const secs = [...new Set(seats.map(s => s.sec))], n = seats.length;
      seats.forEach(s => used.add(sid(s.sec, s.row, s.n)));
      const l = seats.slice().sort((a, b) => a.n - b.n), together = n < 2 || l.every((s, i) => s.sec === l[0].sec && s.row === l[0].row && (!i || s.n === l[i - 1].n + 1)), t = TIER(secs[0]);
      out.push({ key, ev: id, n, each: r2(cost.total / n), cost, together, secs, tier: t, std: T()[t][2], title: T()[t][1] + ' - ' + secs.join(' & '), from: x ? x.seller : 'another fan', mid: x && x.id, seats,
        tk: seats.map((s, j) => { const y = s.as || s, p = r2(cost.total / n); return { id: key + '-' + j, type: T()[TIER(s.sec)][1], code: T()[TIER(s.sec)][0], tone: T()[TIER(s.sec)][3], section: y.sec, row: y.row, seat: y.n, price: p }; }) }); };
    // listings made in the app: on their own seats; one bought on another map (its row isn't here) takes free seats in the same section
    m.forEach(x => { const tk = x.tk && x.tk.length ? x.tk : []; if (!tk.length) return;
      const at = tk.map(t => ({ sec: String(t.section), row: String(t.row), n: +t.seat }));
      if (at.every(s => W[s.sec] && W[s.sec].rows[s.row] && W[s.sec].rows[s.row][s.n - 1])) return add(x.id, at, RLISTS.cost(x.price), x);
      const sec = W[at[0].sec] ? at[0].sec : Object.keys(W).find(k => TIER(k) === (Object.keys(T()).find(k2 => T()[k2][1] === tk[0].type) || 'bc')), rs = Object.keys(W[sec].rows), r = rs[Math.floor(hash(x.id) * rs.length)], n0 = 2 + Math.floor(hash(x.id + 'n') * Math.max(1, W[sec].rows[r].length - at.length - 3));
      add(x.id, at.map((s, j) => ({ sec, row: r, n: n0 + j, as: s })), RLISTS.cost(x.price), x); });
    if (!DEMO) LOTS.filter(l => !gone.has(l[0])).forEach(([key, at, each]) => { const seats = at.split(';').flatMap(p => { const q = /^(.+) ([A-Z]) ([\d,]+)$/.exec(p); return q[3].split(',').map(n => ({ sec: q[1], row: q[2], n: +n })); });
      if (!seats.some(s => used.has(sid(s.sec, s.row, s.n)))) add(key, seats, split(seats.length * each)); });
  }
  LC = { k, v: out }; return out;
}
const lotAt = (id, seat) => lots(id).find(l => l.seats && l.seats.some(s => sid(s.sec, s.row, s.n) === seat));

// ---------- which primary seats are free ----------
let FC = { k: '' };
function freeSet() {   // { sec: Set of free seats }
  const k = stage('elissa') + EBUY.orders().length + lots('elissa').map(l => l.key).join();
  if (FC.k === k) return FC.v;
  const high = stage('elissa') !== 'low', off = new Set(lots('elissa').flatMap(l => l.seats.map(s => sid(s.sec, s.row, s.n))));
  EBUY.orders().forEach(o => EBUY.tickets(o).forEach(t => off.add(sid(t.section, t.row, t.seat))));   // already bought here
  const v = {}; Object.values(ven()).forEach(s => { const f = v[s.id] = new Set(); if (isGone(s.id)) return;
    const p = LOWAV.includes(s.id) ? .16 : high ? .34 : .62;
    // sold in runs of a few seats, as real rows are
    Object.keys(s.rows).forEach(r => s.rows[r].forEach((_, i) => { const id = sid(s.id, r, i + 1); if (!off.has(id) && hash(s.id + r + Math.floor((i + r.charCodeAt(0)) / 4)) < p) f.add(id); })); });
  FC = { k, v }; return v;
}
const lowAv = s => { const f = freeSet()[s].size; return f > 0 && f / ven()[s].n < .25; };
// n seats next to each other, the closest row to the stage first and the most central seats in it; `near`: seats that include this one
function block(sec, n, near) {
  const f = freeSet()[sec], s = ven()[sec], rs = near ? [seatOf(near).row] : Object.keys(s.rows).sort();
  for (const r of rs) { const L = s.rows[r].length; let best = null;
    for (let i = 1; i + n - 1 <= L; i++) { const ids = Array.from({ length: n }, (_, j) => sid(sec, r, i + j)); if (!ids.every(x => f.has(x)) || (near && !ids.includes(near))) continue;
      const d = near ? Math.abs(i - seatOf(near).n) : Math.abs(i + (n - 1) / 2 - (L + 1) / 2); if (!best || d < best.d) best = { d, ids }; }
    if (best) return best.ids; }
  return null;
}
// the free seats a buyer of n can use: with Seated together on, only rows with n free seats side by side (a shorter gap shows as taken)
function usable(sec, n, together) {
  const f = freeSet()[sec]; if (n < 2 || !together) return f;
  const out = new Set(); Object.entries(ven()[sec].rows).forEach(([r, R]) => { let run = []; for (let i = 1; i <= R.length + 1; i++) { const id = sid(sec, r, i); if (i <= R.length && f.has(id)) run.push(id); else { if (run.length >= n) run.forEach(x => out.add(x)); run = []; } } });
  return out;
}
const best = (sec, n, together) => block(sec, n) || (together ? null : [...freeSet()[sec]].slice(0, n).length === n ? [...freeSet()[sec]].slice(0, n) : null);

// ---------- this page's state ----------
// view: list | map; qty: tickets wanted (0 any); tog: seated together; kind: '' | resell | primary; secs: sections filter; types: ticket types filter (events without seats); price: [from, to] or null; sort: low | rec | view
// sheet: null | { k: qty | filters | section | sort | price | sec | lot | rep, ... }; sec: the one section open; leg: legend open
const fresh = () => ({ view: 'list', qty: 0, tog: true, kind: '', secs: [], types: [], price: null, sort: 'low', sheet: null, leg: false, at: 0 });
const M = st => st.m || (st.m = Object.assign(fresh(), GA[st.evId] ? { sort: 'rec' } : stage(st.evId) === 'out' && !lots(st.evId).length ? {} : { sheet: { k: 'qty' }, at: Date.now() }, st.only ? { kind: 'resell', sheet: null } : {}));
let cur = null;   // the page on screen: { st, ev, o, id }

const span = id => { const p = lots(id).map(l => l.each).concat(GA[id] ? GA[id].map(t => t[3]) : [...new Set(Object.keys(ven()).filter(s => !isGone(s)).map(s => T()[TIER(s)][2]))]); return p.length ? [Math.floor(Math.min(...p)), Math.ceil(Math.max(...p))] : [0, 0]; };
const RANK = { vv: 0, vip: 1, a: 2, bc: 3, br: 4, cc: 5, cr: 6 };
function rows(st, id, m) {
  m = m || M(st); const n = m.qty, inP = p => !m.price || (p >= m.price[0] && p <= m.price[1]), out = [];
  if (m.kind !== 'primary') lots(id).forEach(l => { if (n && l.n !== n) return; if (m.types.length && !m.types.includes(l.type[0])) return; if (n > 1 && m.tog && !l.together) return; if (m.secs.length && !(l.secs || []).some(s => m.secs.includes(s))) return; if (inP(l.each)) out.push({ lot: l, price: l.each, tier: l.tier, sec: (l.secs || [])[0] }); });
  if (m.kind !== 'resell' && !GA[id]) Object.keys(ven()).forEach(s => { if (isGone(s) || (m.secs.length && !m.secs.includes(s))) return; const t = TIER(s), p = T()[t][2]; if (inP(p) && best(s, n || 1, m.tog)) out.push({ sec: s, price: p, tier: t }); });
  const c = s => { const a = ven()[s].at; return Math.abs(a[0]) / 1000; }, tie = (a, b) => !!b.lot - !!a.lot || String(a.sec).localeCompare(String(b.sec));
  if (!GA[id]) out.sort(m.sort === 'low' ? (a, b) => a.price - b.price || RANK[b.tier] - RANK[a.tier] || tie(a, b) : m.sort === 'view' ? (a, b) => RANK[a.tier] + c(a.sec) - RANK[b.tier] - c(b.sec) || tie(a, b) : (a, b) => RANK[b.tier] - RANK[a.tier] || String(a.sec).localeCompare(String(b.sec)) || !!a.lot - !!b.lot);
  else if (m.sort === 'low') out.sort((a, b) => a.price - b.price);
  return out;
}
const filtered = m => m.secs.length + m.types.length + (m.price ? 1 : 0) + (m.kind ? 1 : 0);
// events without seats: the organiser's ticket types that fit the filters
const gaTypes = (id, m) => { if (m.kind === 'resell') return []; const l = GA[id].filter(t => (!m.types.length || m.types.includes(t[0])) && (!m.price || (t[3] >= m.price[0] && t[3] <= m.price[1])) && !(m.kind === 'primary' && gaGone(id, t[0]))); return m.sort === 'low' ? l.sort((a, b) => a[3] - b[3]) : l; };

// ---------- drawing ----------
const sv = (d, w = 20, sw = 1.8) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  x: sv('<path d="M6 6l12 12M18 6 6 18"/>'), filt: sv('<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.5"/><circle cx="8" cy="16" r="2.5"/>', 18),
  full: sv('<path d="M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3"/>'), small: sv('<path d="M10 4v6H4M20 14h-6v6M10 10 4 4M14 14l6 6"/>'),
  sort: sv('<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/>', 18), check: sv('<path d="m5 12.5 4.5 4.500L19 7.500"/>', 16, 2.4), down: sv('<path d="m6 9 6 6 6-6"/>', 16, 2), up: sv('<path d="m6 15 6-6 6 6"/>', 16, 2), next: sv('<path d="m9 6 6 6-6 6"/>', 16, 2),
  rep: sv('<path d="M20 11A8 8 0 0 0 6.300 6.300L4 8.500M4 4v4.500h4.500M4 13a8 8 0 0 0 13.700 4.700L20 15.500M20 20v-4.500h-4.500"/>', 22, 1.7), seat: sv('<path d="M6 11V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v5M4 11a2 2 0 0 1 2 2v2h12v-2a2 2 0 1 1 3 1.700V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.300A2 2 0 0 1 4 11ZM7 19v2M17 19v2"/>', 22, 1.6),
  lock: sv('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 13, 2), minus: sv('<path d="M5 12h14"/>', 18, 2), plus: sv('<path d="M12 5v14M5 12h14"/>', 18, 2), warn: sv('<path d="M12 4 2.800 19.500h18.400zM12 10v4.500M12 17.200v.1"/>', 52, 1.4), tk: sv('<path d="M3 8a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2a2 2 0 0 0 0 4v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2a2 2 0 0 0 0-4zM10 10l4 4M14 10l-4 4"/>', 26, 1.5),
};
const A = (p, v, x) => `${cur.o.a}="eb_p" data-p="${p}"${v == null ? '' : ` data-v="${v}"`}${x ? ' ' + x : ''}`;
const sar = n => cur.o.sar(num(n));
const dot = k => `<i class="spk-dot ${k}" aria-hidden="true"></i>`;
const tog = l => (l.n < 2 || GA[l.ev] ? '' : l.together ? ' · together' : ' · <em>not together!</em>');
const priceBox = (n, big) => `<span class="spk-pr${big ? ' big' : ''}"><b>${sar(n)}</b><small>Per ticket</small></span>`;

// marked: sections with a resell list that fits the filters. A section with nothing for the chosen number of tickets and filters steps back
const mapSvg = (id, m) => { const L = lots(id), has = new Set(L.flatMap(l => l.secs)), all = rows(cur.st, id, Object.assign({}, m, { secs: [] })), marked = new Set(rows(cur.st, id, m).filter(r => r.lot).flatMap(r => r.lot.secs)), fits = new Set(all.flatMap(r => r.lot ? r.lot.secs : [r.sec])), sel = new Set(m.secs);
  const sec = s => { const g = isGone(s.id), r = has.has(s.id), dim = (sel.size && !sel.has(s.id)) || (!g && !fits.has(s.id));
    return `<g class="spk-sec${g ? ' gone' : lowAv(s.id) ? ' low' : ''}${r ? ' has' : ''}${dim ? ' spk-far' : ''}${m.secs.includes(s.id) ? ' on' : ''}" ${g && !r ? A('gone', s.id) : A('sec', s.id)} role="button" tabindex="0" data-sec="${s.id}" aria-label="${secTitle(s.id)}, ${g ? 'sold out' : 'from ' + T()[TIER(s.id)][2] + ' riyals'}${r ? ', resell tickets' : ''}"><path d="${s.d}"/><g class="lb" transform="translate(${s.at[0]} ${s.at[1]}) rotate(${s.at[2]})"><rect x="${/VIP/.test(s.id) ? -26 : -23}" y="${/VIP/.test(s.id) ? -9 : -18}" width="${/VIP/.test(s.id) ? 52 : 46}" height="${/VIP/.test(s.id) ? 18 : 36}" rx="18"/><text y="${/VIP/.test(s.id) ? 4.5 : 8.5}" text-anchor="middle"${/VIP/.test(s.id) ? ' class="s"' : ''}>${s.id}</text></g></g>`; };
  const mark = s => { const a = ven()[s].at, v = /VIP/.test(s), q = v ? [0, -20] : Math.abs(a[2]) > 45 ? [a[0] < 0 ? 24 : -24, -30] : [30, -18]; return `<g class="spk-mk" transform="translate(${a[0] + q[0]} ${a[1] + q[1]})" aria-hidden="true"><circle r="13"/><use href="#spkRep" x="-8" y="-8" width="16" height="16"/></g>`; };
  return `<svg class="spk-svg" role="group" aria-label="Seat map. Choose a section to see its seats"><defs><symbol id="spkRep" viewBox="0 0 12 12"><path d="M1 4.500 2.500 3 4 4.500M6.500 9h-3a1 1 0 0 1-1-1V3M11 7.500 9.500 9 8 7.500M5.500 3h3a1 1 0 0 1 1 1v5" fill="none" stroke="currentColor" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round"/></symbol><symbol id="spkChk" viewBox="0 0 24 24"><path d="m5 12.500 4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></symbol></defs>
    <g class="spk-cam"><path class="spk-stage" d="${V().stage}"/><text class="spk-stage-t" x="${V().stageAt[0]}" y="${V().stageAt[1] + 9}" text-anchor="middle">Stage</text>${Object.values(ven()).map(sec).join('')}<g class="spk-marks">${[...marked].map(mark).join('')}</g><g class="spk-seats"></g></g></svg>`; };

const row = (r, id) => { const l = r.lot;
  if (GA[id]) return gaLot(l);
  return `<button class="spk-row${l ? ' rs' : ''}" ${l ? A('lot', l.key) : A('prim', r.sec)} data-sec="${r.sec}" data-price="${r.price}"><span class="tx"><b>${l ? l.title : secTitle(r.sec)}</b><small>${l ? dot('rs') + `<span>Resell list · ${tix(l.n)}${tog(l)}</span>` : dot('pr') + 'Primary tickets'}</small></span>${priceBox(r.price)}</button>`; };
const emptyBox = id => GA[id] ? (rail(cur.st, id) ? `<div class="spk-none">${I.tk}<b>No tickets match these filters</b><p>Try another ticket type, price or number of tickets.</p><button ${A('reset')}>Reset filters</button></div>` : '') : (lots(id).length || stage(id) !== 'out') ? `<div class="spk-none">${I.tk}<b>No listings match these filters</b><p>Try more sections, another price or a different number of tickets.</p><button ${A('reset')}>Reset filters</button></div>` : '';
// ticket types with nothing left from the organiser. Once a number of tickets is chosen the list only shows what has that many together, so these go
const outRows = m => { if (m.qty || m.kind || m.secs.length || m.price) return ''; const t = Object.keys(T()).filter(k => Object.keys(ven()).filter(s => TIER(s) === k).every(isGone)); return t.sort((a, b) => T()[a][2] - T()[b][2]).map(k => `<div class="spk-row out"><span class="tx"><b>${T()[k][1]}</b><small>${dot('no')}Primary tickets</small></span><span class="spk-so">Sold out</span></div>`).join(''); };

const chip = (p, l, on, x) => `<button class="spk-chip${on ? ' on' : ''}" ${A(p, null, `aria-pressed="${!!on}"`)}>${l}${x ? I.x.replace(/20/g, '14') : ''}</button>`;
const rail = (st, id) => { const m = M(st), L = lots(id).length, ga = !!GA[id], q = m.qty ? tix(m.qty) + (m.qty > 1 && m.tog && !ga ? ' · together' : '') : 'Tickets';
  if (stage(id) === 'out' && !L) return '';   // nothing left to buy: nothing to filter
  const sec = m.secs.length === 1 ? m.secs[0] : m.secs.length ? m.secs.length + ' sections' : 'Section';
  return `<div class="spk-rail" data-sc="rail"><button class="spk-chip ic" ${A('filters')} aria-label="Filters${filtered(m) ? ', ' + filtered(m) + ' on' : ''}">${I.filt}${filtered(m) ? '<i class="bdg"></i>' : ''}</button>${ga && !L ? '' : chip('qty', q, m.qty)}${ga ? chip('sort', I.sort + SORT[m.sort][0], m.sort !== 'rec') + chip('type', m.types.length === 1 ? GA[id].find(t => t[0] === m.types[0])[1] : m.types.length ? m.types.length + ' types' : 'Type', m.types.length) : chip(m.secs.length === 1 ? 'secx' : 'section', sec, m.secs.length, m.secs.length === 1)}${chip('price', m.price ? `${num(m.price[0])} to ${num(m.price[1])} SAR` : 'Price', m.price)}${L ? chip('resell', dot('rs') + 'Only resell', m.kind === 'resell', m.kind === 'resell') + chip('primary', dot('pr') + 'Only primary', m.kind === 'primary', m.kind === 'primary') : ''}</div>`; };
const SORT = { rec: ['Recommended', 'In the order the organiser lists them'], view: ['Best view', 'Closest to the stage first'], low: ['Lowest price', 'Lowest price per ticket first'] };

const legend = (id, m) => { const L = lots(id), r = (c, t, x = '') => `<li><i class="spk-sw ${c}">${x}</i>${t}</li>`, rep = '<svg viewBox="0 0 12 12" width="12" height="12"><use href="#spkRep"/></svg>';
  return `<div class="spk-leg${m.leg ? ' open' : ''}"><button ${A('legend')} aria-expanded="${m.leg}">${m.leg ? '' : `<span class="spk-sws" aria-hidden="true"><i class="spk-sw free"></i>${L.length ? '<i class="spk-sw rs"></i>' : ''}<i class="spk-sw no"></i></span>`}<b>Legend</b>${m.leg ? I.up : I.down}</button>
    ${m.leg ? `<ul>${r('free', 'Available')}${r('lowav', 'Low availability')}${L.length ? r('rs', 'Resell', rep) : ''}${L.some(l => !l.together) ? r('rs', 'Resell, not together', rep + '<em>!</em>') : ''}${r('spk-sel', 'Selected seats', '<svg viewBox="0 0 24 24" width="12" height="12"><use href="#spkChk"/></svg>')}${r('no', 'Unavailable')}</ul>` : ''}</div>`; };

// Notify me (the same bar and alert as before, js/event-buy.js .eb-cant): resell off from 65% sold; resell on, nothing left and nothing listed
const notify = id => { const v = stage(id), on = openFor(id), al = !!cur.o.alert, none = !lots(id).length;
  const may = EBUY.minEff() || EBUY.resale() !== 'off';   // Recommended has Never: nothing to wait for
  if (!on && !may) return v === 'out' ? '<div class="eb-cant"><span><b>All tickets are sold out</b></span></div>' : '';
  const t = !on && v !== 'low' ? [v === 'out' ? 'All tickets are sold out' : 'Can’t find tickets?', 'Get notified if resell opens.'] : on && v === 'out' && none ? ['All tickets are sold out', 'Get notified of new listings.'] : null;
  return t ? `<div class="eb-cant"><span><b>${t[0]}</b><small class="eb-note">${t[1]}</small></span><button class="${al ? 'on' : ''}" ${cur.o.a}="rl_alert" aria-pressed="${al}">${al ? BELL_ON + 'Alert on' : BELL_OFF + 'Notify me'}</button></div>` : ''; };
const dock = st => { const n = EBUY.items(st).length; if (!n) return '';
  const t = num(RPAY.bill(st).t);   // tickets only: the donation and credit are on Review and pay
  return `${st.sumOpen ? `<div class="spk-dim" ${cur.o.a}="eb_sum" aria-hidden="true"></div>` : ''}<div class="eb-dock spk-dock${st.sumOpen ? ' open' : ''}">${st.sumOpen ? EBUY.sumSheet(st, cur.ev, cur.o) : `<button class="eb-cart" ${cur.o.a}="eb_sum" aria-expanded="false" aria-label="Open order summary, ${tix(n)}, ${t} riyals"><span>${st.lot ? dot('rs') + 'Resell list · ' : ''}${tix(n)}</span><span class="eb-cart-t">${cur.o.sar(t)}${I.up}</span></button>`}<button class="spk-cta" ${cur.o.a}="eb_next">Review &amp; pay</button></div>`; };

// ---------- sheets ----------
const xb = `<button class="spk-x" %A% aria-label="Close">${I.x}</button>`;
const X = () => xb.replace('%A%', A('close'));
const head = t => `<div class="spk-sh"><h2 id="spkT">${t}</h2>${X()}</div>`;
const sheet = (cls, body, foot) => `<div class="spk-dim" ${A('close')} aria-hidden="true"></div><div class="spk-sheet ${cls}" role="dialog" aria-modal="true" aria-labelledby="spkT"><i class="spk-grab" aria-hidden="true"></i>${cls === 'det' ? X() : ''}${body}${foot || ''}</div>`;
const qtyGrid = m => `<div class="spk-qg" role="group" aria-label="Number of tickets">${[1, 2, 3, 4, 5, 6].map(n => `<button class="${m.qty === n ? 'on' : ''}" ${A('setqty', n, `aria-pressed="${m.qty === n}"`)}>${n}</button>`).join('')}</div>`;
const sw = (p, l, on) => `<button class="spk-swr" role="switch" aria-checked="${on}" ${A(p)}><span>${l}</span><i class="${on ? 'on' : ''}"></i></button>`;
const range = (id, m) => { const [lo, hi] = span(id), p = m.price || [lo, hi]; return `<div class="spk-rng" data-lo="${lo}" data-hi="${hi}" style="--a:${hi > lo ? (p[0] - lo) / (hi - lo) : 0};--b:${hi > lo ? (p[1] - lo) / (hi - lo) : 1}"><p><b class="a">${sar(p[0])}</b><span>to</span><b class="b">${sar(p[1])}</b></p><div class="spk-trk"><input type="range" min="${lo}" max="${hi}" value="${p[0]}" data-i="0" aria-label="Lowest price"><input type="range" min="${lo}" max="${hi}" value="${p[1]}" data-i="1" aria-label="Highest price"></div></div>`; };
const viewBtn = (st, id) => { const ga = !!GA[id], n = rows(st, id).length + (ga ? gaTypes(id, M(st)).filter(t => !gaGone(id, t[0])).length : 0), w = ga ? 'result' : 'listing'; return `<button class="spk-cta" ${A('close')}>${n ? `View ${n} ${w}${n === 1 ? '' : 's'}` : `No ${w}s match`}</button>`; };
const typeChips = (id, m) => `<div class="spk-kind" role="group" aria-label="Ticket type">${GA[id].map(t => `<button class="spk-chip${m.types.includes(t[0]) ? ' on' : ''}" ${A('settype', t[0], `aria-pressed="${m.types.includes(t[0])}"`)}>${t[1]}</button>`).join('')}</div>`;
const heroImg = () => `<div class="spk-hero" style="background-image:url('${cur.o.A}${cur.ev.poster}')"></div>`;
const chipSeats = (l, warn) => `<div class="spk-seats-h${warn ? ' best' : ''}"><span>${warn || (l.length === 1 ? '1 seat in this list' : l.length + ' seats in this list')}</span></div><div class="spk-sc">${l.map(t => `<b>${new Set(l.map(x => x.section)).size > 1 ? t.section + ' · ' : ''}${t.row}-${t.seat}</b>`).join('')}</div>`;
const fact = (i, t, p) => `<div class="spk-fact">${i}<span><b>${t}</b><small>${p}</small></span></div>`;
const ABOUT = { vv: 'Seats beside the stage, the closest to the performers.', vip: 'Seats in front of the stage.', a: 'Reserved seats in block A, the closest block to the stage.', bc: 'Reserved seats in the middle of block B, closer to the stage than block C.', br: 'Reserved seats at the sides of block B.', cc: 'Reserved seats in the middle of block C, facing the stage.', cr: 'Reserved seats at the sides of block C.' };
// the floating bar of a ticket sheet: how many tickets (locked, a tap says so) and the button
const bar = (s, n, why, btn) => `<div class="spk-bar">${s.why ? `<p class="spk-why" role="status">${sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', 14, 2)}<span>${why}</span></p>` : ''}<button class="spk-lock" ${A('why')} aria-label="${tix(n)}. The number is locked"><small>Qty ${I.lock}</small><b>${n}</b></button>${btn}</div>`;
const SHEET = {
  qty: (st, id, m) => sheet('fit', `<div class="spk-sh"><h2 id="spkT">How many tickets?</h2>${m.qty ? X() : ''}</div><div class="spk-sb">${qtyGrid(m)}${GA[id] ? '' : sw('tog', 'Seated together', m.tog)}${GA[id] ? '' : '<ul class="spk-note"><li>Ages 15 and over</li></ul>'}</div>`),
  filters: (st, id, m) => sheet('tall', head('Filters') + `<div class="spk-sb" data-sc="sheet">${GA[id] && !lots(id).length ? '' : `<h3>How many tickets</h3>${qtyGrid(m)}`}${GA[id] ? '' : sw('tog', 'Seated together', m.tog)}${GA[id] ? `${lots(id).length ? '<hr>' : ''}<h3>Ticket type</h3>${typeChips(id, m)}` : ''}${lots(id).length ? `<hr><h3>Show only</h3><div class="spk-kind">${chip('resell', dot('rs') + 'Resell listings', m.kind === 'resell')}${chip('primary', dot('pr') + 'Primary tickets', m.kind === 'primary')}</div>` : ''}<hr><h3>Price per ticket</h3>${range(id, m)}</div>`, `<div class="spk-sf">${viewBtn(st, id)}</div>`),
  price: (st, id, m) => sheet('fit', head('Price per ticket') + `<div class="spk-sb">${range(id, m)}</div>`, `<div class="spk-sf">${viewBtn(st, id)}</div>`),
  type: (st, id, m) => sheet('fit', head('Ticket type') + `<div class="spk-sb">${typeChips(id, m)}</div>`, `<div class="spk-sf">${viewBtn(st, id)}</div>`),
  sort: (st, id, m) => sheet('fit', head('Sort by') + `<div class="spk-sb spk-opts" role="radiogroup" aria-label="Sort by">${(GA[id] ? ['rec', 'low'] : ['rec', 'view', 'low']).map(k => `<button class="${m.sort === k ? 'on' : ''}" role="radio" aria-checked="${m.sort === k}" ${A('setsort', k)}><span><b>${SORT[k][0]}</b><small>${SORT[k][1]}</small></span><i>${m.sort === k ? I.check : ''}</i></button>`).join('')}</div>`),
  section: (st, id, m, s) => { const Z = [['C zone', ['cr', 'cc']], ['B zone', ['br', 'bc']], ['A zone', ['a']], ['VIP zone', ['vip', 'vv']]], of = k => Object.keys(ven()).filter(x => TIER(x) === k && (!isGone(x) || lots(id).some(l => l.secs.includes(x)))).sort();
    const box = (all, p, v, l) => { const n = all.filter(x => s.d.includes(x)).length, on = all.length && n === all.length; return `<button class="spk-ck${on ? ' on' : n ? ' some' : ''}" role="checkbox" aria-checked="${on ? 'true' : n ? 'mixed' : 'false'}" aria-label="${l}" ${A(p, v)}>${on ? I.check : n ? I.minus : ''}</button>`; };
    return sheet('tall', head('Section') + `<div class="spk-sb spk-tree" data-sc="sheet">${Z.map(([z, ks], i) => { const all = ks.flatMap(of); if (!all.length) return ''; return `<section><div class="z"><b>${z}</b>${box(all, 'tz', i, z)}</div>${ks.filter(k => of(k).length).map(k => `<div class="k"><button class="ex${s.ex === k ? ' on' : ''}" ${A('tex', k)} aria-expanded="${s.ex === k}">${I.next}<span>${T()[k][1]}</span></button><span class="p">${sar(T()[k][2])}</span>${box(of(k), 'tk', k, T()[k][1])}</div>${s.ex === k ? `<div class="ss">${of(k).map(x => `<button class="spk-chip${s.d.includes(x) ? ' on' : ''}" ${A('ts', x, `aria-pressed="${s.d.includes(x)}"`)}>${x}</button>`).join('')}</div>` : ''}`).join('')}</section>`; }).join('')}</div>`, `<div class="spk-sf two"><button class="spk-sec2" ${A('secreset')}>Reset</button><button class="spk-cta" ${A('secapply')}>Apply</button></div>`); },
  // organiser's tickets in one section: the best free seats are picked for the number of tickets chosen
  sec: (st, id, m, s) => { const tk = s.ids.map(ticket), t = T()[TIER(s.sec)], n = tk.length, inCart = !st.lot && s.ids.length === (st.cart || []).length && s.ids.every(x => st.cart.some(c => c.id === x)), apart = n > 1 && !block1(s.ids);
    return sheet('det', `<div class="spk-sb" data-sc="sheet">${heroImg()}<div class="spk-dh"><span><h2 id="spkT">${secTitle(s.sec)}</h2><small>${dot('pr')}Primary tickets</small></span>${priceBox(t[2], 1)}</div>${chipSeats(tk, 'Best available seats picked for you')}<div class="spk-facts">${fact(I.seat, 'Best available seats', apart ? 'These seats aren’t next to each other.' : n > 1 ? 'Next to each other, as close to the stage as we can.' : 'As close to the stage as we can.')}</div><h3>Ticket info</h3><p>${ABOUT[TIER(s.sec)]}</p></div>`,
      bar(s, n, `Ticket quantity is locked to <b>${tix(n)}${n > 1 && !apart ? ' together' : ''}</b>`, inCart ? `<button class="spk-out" ${A('uncart')}><span>Remove from cart</span></button>` : `<button class="spk-cta sp" ${A('add')}><span>Book now</span>${sar(n * t[2])}</button>`)); },
  // events without seats: the info icon on a ticket row
  ga: (st, id, m, s) => { const t = GA[id].find(x => x[0] === s.key); return sheet('det', `<div class="spk-sb" data-sc="sheet">${heroImg()}<div class="spk-dh"><span><h2 id="spkT">${t[1]}</h2><small>${dot('pr')}Primary tickets</small></span>${priceBox(t[3], 1)}</div><h3>Ticket info</h3><p>${t[2]}</p><p>${t[6]}</p></div>`,
    `<div class="spk-bar"><button class="spk-cta sp" ${A('gaadd', s.key)}><span>Add ticket</span>${sar(t[3])}</button></div>`); },
  // a resell list: one seller's tickets, bought whole
  lot: (st, id, m, s) => { const l = lots(id).find(x => x.key === s.key); if (!l) return ''; const under = r2(l.std - l.each), one = l.n === 1, inCart = st.lot && st.lot.key === l.key;
    return sheet('det', `<div class="spk-sb" data-sc="sheet">${heroImg()}<div class="spk-dh"><span><h2 id="spkT">${l.title}</h2><small>${dot('rs')}<span>Resell ${one ? 'ticket' : 'tickets'} · ${tix(l.n)}${tog(l)}</span></small></span>${priceBox(l.each, 1)}</div>${l.seats ? chipSeats(l.tk) : ''}${under > 0 ? `<p class="spk-under">${sar(under)} under the standard price per ticket</p>` : ''}
      <div class="spk-facts">${fact(I.rep, 'Sold by another customer', one ? 'webook.com moves the ticket to your account after you pay.' : 'You buy the whole list. webook.com moves the tickets to your account after you pay.')}${one || !l.seats ? '' : l.together ? fact(I.seat, 'Seated together', 'Every seat in this list is next to the others.') : fact(I.seat, 'Not seated together', 'The seats in this list are apart.')}</div><h3>Ticket info</h3><p>${l.seats ? ABOUT[l.tier] : l.type[6]}</p><p>The seller set the price. It’s what you pay, with fees and VAT included.</p></div>`,
      bar(s, l.n, one ? 'This list has <b>1 ticket</b>' : `This list is sold whole: <b>${tix(l.n)}</b>`, `<button class="spk-cta sp" ${A(inCart ? 'gopay' : 'buy', l.key)}><span>${inCart ? 'Review &amp; pay' : one ? 'Buy this ticket' : 'Buy this list'}</span>${sar(l.cost.total)}</button>`)); },
  // one order can't mix the two: buying a resell list empties the cart, and picking primary tickets lets the list go
  rep: (st, id, m, s) => { const toLot = s.to === 'lot', c = EBUY.items(st), by = {}; c.forEach(t => { const k = t.type + (t.section ? ' - ' + t.section : ''); (by[k] = by[k] || []).push(t); });
    return sheet('fit spk-rep', `<div class="spk-sb"><span class="wn">${I.warn}</span><h2 id="spkT">Replace what’s in your cart?</h2><p>${toLot ? `A resell list is bought on its own, so the ${tix(c.length)} already in your cart will be removed.` : 'A resell list is bought on its own, so it will be removed from your cart.'}</p><div class="spk-was">${Object.keys(by).map(k => `<div>${dot(toLot ? 'pr' : 'rs')}<span><b>${k}</b>${by[k][0].seat ? `<small>${by[k].map(t => t.row + '-' + t.seat).join(' · ')}</small>` : ''}</span><em>×${by[k].length}</em></div>`).join('')}</div></div>`,
      `<div class="spk-sf"><button class="spk-cta" ${A('repyes')}>${toLot ? 'Replace and buy' : 'Replace'}</button><button class="spk-sec2" ${A('repno')}>Keep my cart</button></div>`); },
};
const block1 = ids => { const l = ids.map(seatOf).sort((a, b) => a.n - b.n); return l.every((s, i) => s.sec === l[0].sec && s.row === l[0].row && (!i || s.n === l[i - 1].n + 1)); };

// ---------- events without seats ----------
// Rows: the Cashless ticket row (js/events.js eEntryRow, .vlist > .tix), with its stepper, info icon and price. The Existing page gets its styles from css/ticket-row.css
const G20 = (d, box = 20) => `<span class="i" style="width:20px;height:20px"><svg viewBox="0 0 ${box} ${box}" fill="currentColor" aria-hidden="true">${d}</svg></span>`;   // the DS3 icons ic() draws, for the page that doesn't have ic()
const GI = { minus: G20('<path d="M5 9.170h10v1.670H5z"/>'), plus: G20('<path d="M10.830 5v4.170H15v1.660h-4.170V15H9.170v-4.170H5V9.170h4.170V5z"/>'),
  info: G20('<path transform="translate(1.33 1.33)" fill-rule="evenodd" d="M6.67 1.33 C3.72 1.33 1.33 3.72 1.33 6.67 C1.33 9.61 3.72 12 6.67 12 C9.61 12 12 9.61 12 6.67 C12 3.72 9.61 1.33 6.67 1.33 Z M0 6.67 C0 2.98 2.98 0 6.67 0 C10.35 0 13.33 2.98 13.33 6.67 C13.33 10.35 10.35 13.33 6.67 13.33 C2.98 13.33 0 10.35 0 6.67 Z M5.33 5.33 L7.33 5.33 L7.33 10 L6 10 L6 6.67 L5.33 6.67 L5.33 5.33 Z"/><path d="M7.330 4.670h1.330v1.330H7.330z"/>', 16) };
const gaRow = (title, lines, left, price, cls = '') => `<div class="tix${cls}"><div class="th"><img class="ev-th" src="${cur.o.A}${cur.ev.poster}" alt="" draggable="false"></div><div class="ct"><div class="sub">${title}${lines.map(l => `<div class="vd">${l}</div>`).join('')}</div><div class="qp">${left}<div class="price plain"><div class="n">${sar(price)}</div><div class="d"><span>Per ticket</span></div></div></div></div></div>`;
const gaType = (t, n, full) => gaRow(`<button class="fx" ${A('gainfo', t[0])} aria-label="${t[1]} ticket details">${t[1]}${GI.info}</button>`, [t[2], dot('pr') + 'Primary tickets'],
  `<div class="step${n ? '' : ' z'}"><button class="bi s" ${A('gless', t[0])} aria-label="Remove one ${t[1]} ticket" ${n ? '' : 'disabled'}>${GI.minus}</button><span>${n}</span><button class="bi s" ${A('gmore', t[0])} aria-label="Add one ${t[1]} ticket" ${full ? 'disabled' : ''}>${GI.plus}</button></div>`, t[3]);
const gaOut = t => gaRow(`<span class="fx">${t[1]}</span>`, [t[2]], '<span class="ev-out">Sold out</span>', t[3], ' out');
const gaLot = l => gaRow(`<span class="fx">${l.title}</span>`, [`${dot('rs')}Resell list · ${tix(l.n)}`], `<button class="ev-buy" ${A('lot', l.key)} aria-label="Buy ${tix(l.n)}, ${l.title}, ${l.each} riyals each">Buy${I.next}</button>`, l.each);
const gaGone = (id, k) => { const v = stage(id); return v === 'out' || (v === 'high' && GAFEW[id].includes(k)); };
function gaPage(st, id) {
  const m = M(st), all = rows(st, id), types = gaTypes(id, m), n = k => (st.cart || []).filter(t => t.k === k).length, full = (st.cart || []).length >= MAX;
  const prim = types.map(t => gaGone(id, t[0]) ? gaOut(t) : gaType(t, n(t[0]), full)).join('');
  const L = all.map(r => gaLot(r.lot)).join('');
  return `<div class="spk-main ga"><div class="spk-list" data-sc="list">${rail(st, id)}<h1>Select tickets</h1>${prim ? `${L ? '<h2>Tickets</h2>' : ''}<div class="vlist">${prim}</div>` : ''}${L ? `<h2>Resell listings</h2><p class="sub">Tickets sold by other customers. Each list is bought whole, on its own.</p><div class="vlist">${L}</div>` : ''}${!prim && !L ? emptyBox(id) : ''}</div></div>`;
}

// ---------- the page ----------
function html(st, ev, o) {
  const id = st.evId = o.id || st.evId || 'elissa'; cur = { st, ev, o, id };
  const m = M(st), s = m.sheet, sh = s ? SHEET[s.k](st, id, m, s) : ''; if (s && !sh) m.sheet = null;
  const foot = dock(st) || notify(id), pop = Date.now() - m.at < 60 ? ' pop' : '';
  let main;
  if (GA[id]) main = gaPage(st, id);
  else { const R = rows(st, id), full = m.view === 'map', one = m.secs.length === 1 && !full, all = R.map(r => row(r, id)).join('') + outRows(m);
    main = `<div class="spk-main ${full ? 'full' : ''}${s && (s.k === 'sec' || s.k === 'lot') ? ' det' : ''}"><div class="spk-map">${mapSvg(id, m)}<div class="spk-pin" hidden></div><div class="spk-cartpin" hidden></div></div>${rail(st, id)}<button class="spk-fs" ${A('view')} aria-label="${full ? 'Back to the list' : 'Full seat map'}">${full ? I.small : I.full}</button>${full ? legend(id, m) : ''}
      ${full ? '' : `<div class="spk-pane">${one ? `<div class="spk-res one"><span><h1>Section ${m.secs[0]}</h1><small>Showing ${R.length} ${R.length === 1 ? 'result' : 'results'}</small></span><button class="spk-x" ${A('secx')} aria-label="Show every section">${I.x}</button></div>` : stage(id) === 'out' && !lots(id).length ? '' : `<div class="spk-res"><small>Showing ${R.length} ${R.length === 1 ? 'result' : 'results'}</small><button ${A('sort')}>${I.sort}<span>${SORT[m.sort][0]}</span></button></div>`}<div class="spk-list" data-sc="list">${R.length ? all : (stage(id) === 'out' && !filtered(m) && !lots(id).length ? '' : emptyBox(id)) + outRows(m)}</div></div>`}</div>`; }
  return `<div class="ebk spk eb-ds3 ${o.scroll}${pop}" data-t0="${st.t0}">${EBUY.hdr(st, ev, o.a, o)}${main}<div class="spk-foot">${foot}</div>${sh}</div>`;
}

// ---------- the map's camera, seats and pins (after each draw) ----------
let cam = null, anim = 0; const SCR = {};
const box = () => { const e = document.querySelector('.spk-map'); return e ? { e, w: e.clientWidth, h: e.clientHeight } : null; };
function want() {   // where the camera should look: { x, y, k }
  const b = box(), m = M(cur.st), s = m.sheet, full = m.view === 'map', det = s && (s.k === 'sec' || s.k === 'lot' || (s.k === 'rep' && s.back)), q = det && s.k === 'rep' ? s.back : s;
  const fit = (x0, y0, x1, y1, lim, area) => { const [l, t, r, d] = area, k = Math.max(det ? 1.7 : 0, Math.min((r - l) / (x1 - x0), (d - t) / (y1 - y0), lim)); return { k, x: (x0 + x1) / 2 - ((l + r) / 2 - b.w / 2) / k, y: (y0 + y1) / 2 - ((t + d) / 2 - b.h / 2) / k }; };
  // the part of the map that stays in view: under the chips, above the list or an open ticket sheet
  const shE = document.querySelector('.spk-sheet.det'), cut = shE ? shE.offsetTop - document.querySelector('.spk-main').offsetTop : 262, strip = [16, 56, b.w - 16, Math.max(100, Math.min(b.h, 262, cut) - 8)];
  if (det) { const ids = q.k === 'lot' ? lots(cur.id).find(l => l.key === q.key).seats.map(p => sid(p.sec, p.row, p.n)) : q.ids, P = ids.map(pos); const xs = P.map(p => p[0]), ys = P.map(p => p[1]); return fit(Math.min(...xs) - 34, Math.min(...ys) - 26, Math.max(...xs) + 34, Math.max(...ys) + 26, 3, strip); }
  const one = m.secs.length === 1 && ven()[m.secs[0]].b.map((v, i) => v + (i < 2 ? -9 : 9));   // room for the row letters
  if (one) return full ? Object.assign(fit(...one, 2.6, [6, 70, b.w - 6, b.h - 80]), {}) : fit(...one, 2.4, strip);
  return full ? fit(-618, -276, 618, 445, 2, [10, 70, b.w - 10, b.h - 80]) : fit(-618, -276, 618, 445, 2, strip);
}
const pos = id => { const s = seatOf(id); return ven()[s.sec].rows[s.row][s.n - 1]; };
const px = (x, y) => { const b = box(); return [b.w / 2 + (x - cam.x) * cam.k, b.h / 2 + (y - cam.y) * cam.k]; };
function put() {
  const b = box(); if (!b || !cam) return; const g = b.e.querySelector('.spk-cam'); g.setAttribute('transform', `translate(${b.w / 2} ${b.h / 2}) scale(${cam.k}) translate(${-cam.x} ${-cam.y})`);
  const near = cam.k >= 1.2; b.e.classList.toggle('near', near); seats(near); pins();
}
let drawn = '';
function seats(near) {
  const b = box(), g = b.e.querySelector('.spk-seats'), st = cur.st, m = M(st), s = m.sheet; if (!near) { if (drawn) { g.innerHTML = ''; drawn = ''; } return; }
  const hw = b.w / 2 / cam.k, hh = b.h / 2 / cam.k, vis = Object.values(ven()).filter(v => v.b[0] < cam.x + hw && v.b[2] > cam.x - hw && v.b[1] < cam.y + hh && v.b[3] > cam.y - hh);
  const q = s && s.k === 'rep' ? s.back : s, on = new Set((st.lot && !st.lot.type ? st.lot.seats.map(p => sid(p.sec, p.row, p.n)) : (st.cart || []).map(t => t.id))), hot = q && q.k === 'lot' ? q.key : st.lot && st.lot.key; if (q && q.k === 'sec') { on.clear(); q.ids.forEach(x => on.add(x)); }
  const key = vis.map(v => v.id).join() + [...on].join() + hot + m.qty + m.tog + m.kind + g.childElementCount; if (key === drawn) return;
  const f = {}; vis.forEach(v => { f[v.id] = usable(v.id, m.qty, m.tog); }); const L = lots(cur.id), byS = {}; L.forEach(l => l.seats.forEach(p => { byS[sid(p.sec, p.row, p.n)] = l; }));
  const fits = l => (!m.qty || l.n === m.qty) && (m.qty < 2 || !m.tog || l.together) && m.kind !== 'primary';
  g.innerHTML = vis.map(v => Object.keys(v.rows).map(r => { const R = v.rows[r], p0 = R[0], p1 = R[1];
    return `<text class="rw" x="${p0[0] - (p1[0] - p0[0]) * 1.2}" y="${p0[1] - (p1[1] - p0[1]) * 1.2 + 1.6}" text-anchor="middle">${r}</text>` + R.map((p, i) => { const id = sid(v.id, r, i + 1), l = byS[id], sel = on.has(id) || (l && l.key === hot);
      const c = sel ? 'spk-sel' : l ? (fits(l) ? 'rs' : 'no') : f[v.id].has(id) && m.kind !== 'resell' ? 'free' : 'no';
      return `<g transform="translate(${p[0]} ${p[1]}) rotate(${p[2]})" class="st ${c}"><rect x="-3.500" y="-3.500" width="7" height="7" rx="2.200"/>${sel && !l ? '<use href="#spkChk" x="-2.500" y="-2.500" width="5" height="5"/>' : l ? `<use href="#spkRep" x="-2.600" y="-2.600" width="5.200" height="5.200" transform="rotate(${-p[2]})"/>` : ''}${l && !l.together && !sel && fits(l) ? '<circle class="wr" cx="3" cy="-3" r="1.900"/>' : ''}</g>`; }).join(''); }).join('')).join('');
  drawn = vis.map(v => v.id).join() + [...on].join() + hot + m.qty + m.tog + m.kind + g.childElementCount;
}
// list view: a price tag on the section of the top row (pink dot: a resell list); a green count on the section the cart's seats are in
function pins() {
  const b = box(), st = cur.st, m = M(st), pin = b.e.querySelector('.spk-pin'), cp = b.e.querySelector('.spk-cartpin'), far = cam.k < 1.2;
  const list = document.querySelector('.spk-pane .spk-list'), top = list && far && [...list.querySelectorAll('.spk-row[data-sec]')].find(r => r.offsetTop - list.offsetTop + r.offsetHeight > list.scrollTop + 24);
  document.querySelectorAll('.spk-row.spk-first').forEach(r => { if (r !== top) r.classList.remove('spk-first'); });
  if (top) top.classList.add('spk-first');
  pin.hidden = !top; if (top) { const a = ven()[top.dataset.sec].at, p = px(a[0], a[1]), k = top.classList.contains('rs') + top.dataset.price; if (pin.dataset.k !== k) { pin.dataset.k = k; pin.innerHTML = dot(top.classList.contains('rs') ? 'rs' : 'pr') + sar(+top.dataset.price); } pin.style.left = Math.max(46, Math.min(b.w - 46, p[0])) + 'px'; pin.style.top = Math.max(86, p[1] - 14) + 'px'; }
  const c = EBUY.items(st), at = c.length && (st.lot ? st.lot.seats && st.lot.seats[0].sec : c[0].section); cp.hidden = !(far && at && ven()[at]); if (!cp.hidden) { const a = ven()[at].at, p = px(a[0], a[1]); cp.style.left = p[0] + 'px'; cp.style.top = p[1] + 'px'; cp.textContent = c.length; }
}
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function fly(to) { cancelAnimationFrame(anim); if (!cam || still() || document.hidden) { cam = to; put(); return; }
  const a = Object.assign({}, cam), t0 = performance.now(), D = 420, near = Math.abs(a.k - to.k) < .001 && Math.abs(a.x - to.x) < .5 && Math.abs(a.y - to.y) < .5; if (near) { cam = to; put(); return; }
  const step = t => { if (!box()) return; const p = Math.min(1, Math.max(0, (t - t0) / D)), e = 1 - Math.pow(1 - p, 3), k = a.k * Math.pow(to.k / a.k, e); cam = { k, x: a.x + (to.x - a.x) * e, y: a.y + (to.y - a.y) * e }; put(); if (p < 1) anim = requestAnimationFrame(step); }; put(); anim = requestAnimationFrame(step); }
let lastWant = '';
function mount(root) {
  root.dataset.m = 1; drawn = '';
  root.querySelectorAll('[data-sc]').forEach(e => { const k = cur.id + e.dataset.sc + (e.dataset.sc === 'sheet' ? (M(cur.st).sheet || {}).k : ''); if (SCR[k]) e[e.dataset.sc === 'rail' ? 'scrollLeft' : 'scrollTop'] = SCR[k]; e.addEventListener('scroll', () => { SCR[k] = e.dataset.sc === 'rail' ? e.scrollLeft : e.scrollTop; if (e.dataset.sc === 'list' && box() && cam) pins(); }, { passive: true }); });
  const mn = root.querySelector('.spk-main'); root.style.setProperty('--spk-top', mn.offsetTop + (GA[cur.id] ? 40 : 262) + 'px');
  if (!box()) return;
  const m = M(cur.st), w = want(), k = JSON.stringify([m.view, m.secs, m.sheet && ['sec', 'lot', 'rep'].includes(m.sheet.k) ? m.sheet : 0]);
  // the camera only moves when what it looks at changes; a redraw leaves the buyer's own pan and zoom alone
  if (k !== lastWant || !cam) { lastWant = k; fly(w); } else put();
}
const look = () => { const r = document.querySelector('.spk:not([data-m])'); if (r && cur) mount(r); else if (!document.querySelector('.spk')) { cam = null; lastWant = ''; } };
new MutationObserver(look).observe(document.documentElement, { childList: true, subtree: true });
addEventListener('resize', () => { if (box() && cur) { cam = want(); put(); } });

// drag to move, pinch or wheel to zoom; a tap on a seat goes to the nearest one, so small seats are easy to hit
const PT = new Map(); let moved = false, pin0 = null;
const zoomAt = (cx, cy, f) => { const b = box(), k = Math.max(.24, Math.min(5, cam.k * f)), x = cam.x + (cx - b.w / 2) / cam.k, y = cam.y + (cy - b.h / 2) / cam.k; cam = { k, x: x - (cx - b.w / 2) / k, y: y - (cy - b.h / 2) / k }; put(); };
const inMap = e => e.target.closest && e.target.closest('.spk-svg');
const scale = () => { const b = box(), r = b.e.getBoundingClientRect(); return { r, z: r.width / b.w || 1 }; };   // the desktop phone frame may be drawn smaller
document.addEventListener('pointerdown', e => { if (!inMap(e) || !cam) return; if (!PT.size) moved = false; PT.set(e.pointerId, [e.clientX, e.clientY]); cancelAnimationFrame(anim); pin0 = null; }, true);
document.addEventListener('pointermove', e => { const p = PT.get(e.pointerId); if (!p || !box()) return; const { r, z } = scale(), dx = (e.clientX - p[0]) / z, dy = (e.clientY - p[1]) / z;
  if (PT.size === 1) { if (!moved && Math.hypot(dx, dy) < 6) return; moved = true; cam.x -= dx / cam.k; cam.y -= dy / cam.k; cam.x = Math.max(-640, Math.min(640, cam.x)); cam.y = Math.max(-300, Math.min(460, cam.y)); PT.set(e.pointerId, [e.clientX, e.clientY]); put(); return; }
  PT.set(e.pointerId, [e.clientX, e.clientY]); const [a, c] = [...PT.values()], d = Math.hypot(a[0] - c[0], a[1] - c[1]); moved = true; if (pin0) zoomAt(((a[0] + c[0]) / 2 - r.left) / z, ((a[1] + c[1]) / 2 - r.top) / z, d / pin0); pin0 = d; }, true);
['pointerup', 'pointercancel'].forEach(k => document.addEventListener(k, e => { PT.delete(e.pointerId); pin0 = null; }, true));
document.addEventListener('wheel', e => { if (!inMap(e) || !cam) return; e.preventDefault(); const { r, z } = scale(); cancelAnimationFrame(anim); zoomAt((e.clientX - r.left) / z, (e.clientY - r.top) / z, Math.exp(-e.deltaY * .003)); }, { passive: false, capture: true });
const fire = (p, v) => { const b = document.createElement('button'); b.hidden = true; b.setAttribute(cur.o.a, 'eb_p'); b.dataset.p = p; b.dataset.v = v; document.querySelector('.spk').appendChild(b); b.click(); };
document.addEventListener('click', e => { if (!e.isTrusted || !inMap(e) || !cam) return; if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); return; }
  if (cam.k < 1.2) return; const { r, z } = scale(), b = box(), x = cam.x + ((e.clientX - r.left) / z - b.w / 2) / cam.k, y = cam.y + ((e.clientY - r.top) / z - b.h / 2) / cam.k; let hit = null, d = 8;
  Object.values(ven()).forEach(s => { if (x < s.b[0] || x > s.b[2] || y < s.b[1] || y > s.b[3]) return; Object.keys(s.rows).forEach(q => s.rows[q].forEach((p, i) => { const D = Math.hypot(p[0] - x, p[1] - y); if (D < d) { d = D; hit = sid(s.id, q, i + 1); } })); });
  if (hit) { e.stopPropagation(); e.preventDefault(); fire('seat', hit); } }, true);
document.addEventListener('keydown', e => { const r = document.querySelector('.spk'); if (!r || !cur) return;
  if (e.key === 'Escape' && M(cur.st).sheet) { e.preventDefault(); fire('close', ''); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.spk-sec')) { e.preventDefault(); fire(e.target.closest('.spk-sec').dataset.p, e.target.closest('.spk-sec').dataset.sec); } });
// the price range follows the finger without redrawing the sheet
document.addEventListener('input', e => { const g = e.target.closest && e.target.closest('.spk-rng'); if (!g || !cur) return; const m = M(cur.st), [a, b] = g.querySelectorAll('input'), lo = +g.dataset.lo, hi = +g.dataset.hi;
  if (+a.value > +b.value) e.target.value = e.target === a ? b.value : a.value;
  m.price = +a.value === lo && +b.value === hi ? null : [+a.value, +b.value]; g.style.setProperty('--a', (a.value - lo) / (hi - lo)); g.style.setProperty('--b', (b.value - lo) / (hi - lo));
  g.querySelector('.a').innerHTML = sar(+a.value); g.querySelector('.b').innerHTML = sar(+b.value); const f = document.querySelector('.spk-sf'); if (f) f.innerHTML = viewBtn(cur.st, cur.id); });

// ---------- actions (event-buy.js act passes eb_p here). Returns what the design must do next, as EBUY.act does ----------
const start = st => { if (!EBUY.items(st).length) st.t0 = Date.now(); };   // the first ticket or list picked starts the 5 minutes
const open = (m, s) => { m.sheet = s; m.at = Date.now(); if (s) delete SCR[cur.id + 'sheet' + s.k]; return 'draw'; };
const toCart = (st, tk) => { start(st); st.lot = null; st.cart = tk; };
const review = st => { M(st).sheet = null; st.sumOpen = false; st.step = 2; return 'top'; };
const buyLot = (st, l) => { st.cart = null; if (!st.lot) st.t0 = Date.now(); st.lot = l; return review(st); };
function act(el, st) {
  const p = el.dataset.p, v = el.dataset.v, m = M(st), id = st.evId, s = m.sheet;
  switch (p) {
    case 'close': if (s && s.k === 'rep' && s.back) { m.sheet = s.back; return 'draw'; } m.sheet = null; return 'draw';
    case 'filters': case 'sort': case 'price': case 'qty': case 'type': return open(m, { k: p });
    case 'section': return open(m, { k: 'section', d: m.secs.slice(), ex: '' });
    case 'setqty': m.qty = +v; if (s && s.k === 'qty') { m.sheet = null; if (s.next) { const ids = best(s.next, m.qty, m.tog); if (!ids) return { toast: `No ${tix(m.qty)}${m.qty > 1 && m.tog ? ' together' : ''} left in ${s.next}` }; delete SCR[id + 'list']; return open(m, { k: 'sec', sec: s.next, ids }); } } delete SCR[id + 'list']; return 'draw';
    case 'tog': m.tog = !m.tog; return 'draw';
    case 'resell': case 'primary': m.kind = m.kind === p ? '' : p; delete SCR[id + 'list']; return 'draw';
    case 'setsort': m.sort = v; m.sheet = null; delete SCR[id + 'list']; return 'draw';
    case 'settype': m.types = m.types.includes(v) ? m.types.filter(x => x !== v) : m.types.concat(v); delete SCR[id + 'list']; return 'draw';
    case 'reset': Object.assign(m, { secs: [], types: [], price: null, kind: '', qty: 0 }); return 'draw';
    case 'legend': m.leg = !m.leg; return 'draw';
    case 'view': m.view = m.view === 'map' ? 'list' : 'map'; m.secs = []; m.leg = false; return 'draw';
    case 'secx': m.secs = []; return 'draw';
    case 'gone': return { toast: v + ' is sold out' };
    case 'sec': if (m.secs.length === 1 && m.secs[0] === v && m.view !== 'map') { m.secs = []; return 'draw'; } m.secs = [v]; delete SCR[id + 'list']; return 'draw';
    case 'tex': s.ex = s.ex === v ? '' : v; return 'draw';
    case 'ts': s.d = s.d.includes(v) ? s.d.filter(x => x !== v) : s.d.concat(v); return 'draw';
    case 'tk': case 'tz': { const ks = p === 'tk' ? [v] : [['cr', 'cc'], ['br', 'bc'], ['a'], ['vip', 'vv']][+v], all = Object.keys(ven()).filter(x => ks.includes(TIER(x)) && (!isGone(x) || lots(id).some(l => l.secs.includes(x)))); s.d = all.every(x => s.d.includes(x)) ? s.d.filter(x => !all.includes(x)) : [...new Set(s.d.concat(all))]; return 'draw'; }
    case 'secreset': s.d = []; return 'draw';
    case 'secapply': m.secs = s.d; m.sheet = null; delete SCR[id + 'list']; return 'draw';
    // a row in the list
    case 'prim': { if (!m.qty) return open(m, { k: 'qty', next: v }); const ids = best(v, m.qty, m.tog); if (!ids) return { toast: 'No free seats left in ' + v }; return open(m, { k: 'sec', sec: v, ids }); }
    case 'lot': return open(m, { k: 'lot', key: v });
    // a seat on the map: a resell seat opens its list; a free seat is picked with the ones beside it (Seated together), or alone
    case 'seat': { const l = lotAt(id, v), q = seatOf(v); if (l) { if (m.qty && l.n !== m.qty) m.qty = l.n; if (!l.together) m.tog = false; m.kind = m.kind === 'primary' ? '' : m.kind; return open(m, { k: 'lot', key: l.key }); }
      const f = freeSet()[q.sec], c = (st.cart || []).map(t => t.id); if (!f.has(v)) return isGone(q.sec) ? { toast: q.sec + ' is sold out' } : { toast: 'That seat is taken' };
      if (m.kind === 'resell') m.kind = '';
      if (c.includes(v)) { st.cart = m.qty > 1 && m.tog ? null : st.cart.filter(t => t.id !== v); if (st.cart && !st.cart.length) st.cart = null; return 'draw'; }
      let ids; if (m.qty > 1 && m.tog) { ids = block(q.sec, m.qty, v); if (!ids) return { toast: `No ${m.qty} free seats together here` }; } else { const max = m.qty || MAX; if (c.length >= max && max > 1) return { toast: `You chose ${tix(max)}` }; ids = max === 1 ? [v] : c.concat(v); }
      if (st.lot) return open(m, { k: 'rep', to: 'cart', ids });
      toCart(st, ids.map(ticket)); return 'draw'; }
    case 'why': s.why = !s.why; return 'draw';
    // Book now: these seats, straight to Review and pay
    case 'add': if (st.lot) return open(m, { k: 'rep', to: 'cart', ids: s.ids, back: s }); toCart(st, s.ids.map(ticket)); return review(st);
    case 'uncart': st.cart = null; m.sheet = null; return 'draw';
    case 'buy': { const l = lots(id).find(x => x.key === v); if (!l) return { toast: 'These tickets have just been sold' }; if ((st.cart || []).length) return open(m, { k: 'rep', to: 'lot', key: v, back: s }); return buyLot(st, l); }
    case 'gopay': return review(st);
    case 'repno': m.sheet = null; return 'draw';
    case 'repyes': if (s.to === 'lot') { const l = lots(id).find(x => x.key === s.key); return l ? buyLot(st, l) : 'draw'; } st.lot = null; if (s.ga) { m.sheet = null; return gaAdd(st, id, s.ga); } toCart(st, s.ids.map(ticket)); if (s.back) return review(st); m.sheet = null; return 'draw';
    case 'gainfo': return open(m, { k: 'ga', key: v });
    case 'gaadd': m.sheet = null;   // the info sheet's button: closes it, then the same as plus
    // falls through
    case 'gmore': if (st.lot) return open(m, { k: 'rep', to: 'cart', ga: v }); return gaAdd(st, id, v);
    case 'gless': { const i = (st.cart || []).map(t => t.k).lastIndexOf(v); if (i >= 0) st.cart.splice(i, 1); if (st.cart && !st.cart.length) { st.cart = null; st.sumOpen = false; } return 'draw'; }
  }
  return null;
}
const gaAdd = (st, id, k) => { const t = GA[id].find(x => x[0] === k), c = st.cart || []; if (c.length >= MAX) return { toast: 'You can choose up to 6 tickets' }; start(st);
  st.cart = c.concat({ id: k + '-' + Date.now().toString(36) + c.length, k, type: t[1], code: t[4], tone: t[5], sub: t[2], price: t[3] }); return 'draw'; };

// the organiser's lowest price still on sale (0: nothing left)
const gaFrom = id => Math.min(...GA[id].filter(t => !gaGone(id, t[0])).map(t => t[3]).concat(Infinity)) % Infinity || 0;

window.SPICK = { gaFrom, html, act, lots, openFor, hasGA: id => !!GA[id], typeGone: (id, name) => gaGone(id, GA[id].find(t => t[1] === name)[0]) };
})();
