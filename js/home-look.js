/* Homepage V2, the new look (owner's request, 27 Dec 2026). Styles: css/home-look.css, all under body.h8.
   Poster-led: the page is quiet dark grey so the posters carry the colour, every kind of card has its own shape, and an event without a picture gets drawn art
   in its own colour. Same content, order and actions as before: js/home-v2.js asks this file for the markup while the look is on.
   Sidebar "Style": New (default) or Before; link &style=before.
     hero()    main events as a carousel that follows the finger: the middle poster is large, its colours fill the page behind
     week()    seven days with how much is on; agenda() lists that day by time
     card()    poster (concert, sport, theater, zone), match, experience, table, auction
     art()     the drawn pictures, one motif per kind, varied by the event's id
     open()    tapping a card grows its poster into the event page (View Transitions; without them the page just opens)
   Motion follows prefers-reduced-motion. */
(function () {
'use strict';
const q = new URLSearchParams(location.search);
let on = q.get('style') !== 'before', H = null;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const live = () => on && !!(window.HOMEV2 && HOMEV2());
const mark = () => document.body.classList.toggle('h8', live());

// ---------- drawn pictures ----------
const seed = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const mix = (p, w = '--bg-inverse') => 'color-mix(in srgb,var(--c) ' + p + '%,var(' + w + '))';
const ART = {
  // rings of sound from a stage
  concert: r => { const x = 40 + r % 120; return Array.from({ length: 9 }, (_, i) => '<circle cx="' + x + '" cy="262" r="' + (34 + i * 30) + '" style="stroke:' + mix(92 - i * 7) + ';stroke-width:' + (15 - i) + ';opacity:' + (.95 - i * .095).toFixed(2) + '" fill="none"/>').join('') + '<circle cx="' + x + '" cy="262" r="20" style="fill:' + mix(35) + '"/>'; },
  // a curtain and a spotlight
  show: r => { const x = r % 2 ? 40 : 160; return Array.from({ length: 9 }, (_, i) => '<path d="M' + (i * 25 - 4) + ' 0h20q-5 125 2 250h-24q8-125 2-250z" style="fill:' + mix(i % 2 ? 74 : 60, '--surface-base') + '"/>').join('') + '<path d="M' + x + ' -10 20 210h160z" style="fill:' + mix(30) + ';opacity:.34"/><ellipse cx="100" cy="212" rx="84" ry="16" style="fill:' + mix(25) + ';opacity:.55"/>'; },
  // a sun over dunes
  exp: r => '<circle cx="' + (60 + r % 90) + '" cy="88" r="36" style="fill:' + mix(38) + '"/><path d="M0 142q58-46 112-12t88-16v136H0z" style="fill:' + mix(88, '--surface-base') + '"/><path d="M0 176q66-34 118-4t82-10v88H0z" style="fill:' + mix(64, '--surface-base') + '"/><path d="M0 214q48-22 96-6t104-14v56H0z" style="fill:' + mix(42, '--surface-base') + '"/>',
  // plates on a table
  food: r => { const f = r % 3 * 26; return '<circle cx="' + (44 + f) + '" cy="96" r="76" style="fill:' + mix(80, '--surface-base') + '"/><circle cx="' + (44 + f) + '" cy="96" r="52" style="fill:' + mix(48) + '"/><circle cx="' + (44 + f) + '" cy="96" r="30" style="fill:' + mix(84) + '"/><circle cx="' + (158 + f / 2) + '" cy="176" r="58" style="fill:' + mix(66, '--surface-base') + '"/><circle cx="' + (158 + f / 2) + '" cy="176" r="38" style="fill:' + mix(58) + '"/>'; },
  // a big wheel
  zone: () => { const p = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return [104 + 78 * Math.cos(a), 112 + 78 * Math.sin(a)]; }); return '<g fill="none" style="stroke:' + mix(48) + '" stroke-width="3"><circle cx="104" cy="112" r="78"/><circle cx="104" cy="112" r="58"/>' + p.map(([x, y]) => '<path d="M104 112 ' + x.toFixed(1) + ' ' + y.toFixed(1) + '"/>').join('') + '<path d="M104 112 62 250M104 112l42 138" stroke-width="6"/></g>' + p.map(([x, y], i) => '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="9" style="fill:' + mix(i % 2 ? 24 : 70) + '"/>').join(''); },
  // lanes of a track
  sport: () => Array.from({ length: 7 }, (_, i) => '<path d="M' + (-30 + i * 9) + ' 262C' + (30 + i * 10) + ' 150 ' + (90 + i * 14) + ' 150 ' + (104 + i * 20) + ' -10" fill="none" style="stroke:' + mix(i === 3 ? 22 : 86 - i * 6) + ';stroke-width:' + (i === 3 ? 5 : 12) + ';opacity:' + (i === 3 ? 1 : .75) + '"/>').join(''),
  // a skyline with lit windows
  hotel: r => [[14, 96, 46], [66, 46, 58], [130, 116, 54]].map(([x, y, w], b) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="220" rx="6" style="fill:' + mix(80 - b * 16, '--surface-base') + '"/>' + Array.from({ length: 18 }, (_, i) => (r >> (i % 12)) & 1 || i % 5 === 0 ? '<rect x="' + (x + 8 + i % 3 * (w - 14) / 3) + '" y="' + (y + 14 + Math.floor(i / 3) * 24) + '" width="9" height="12" rx="2" style="fill:' + mix(22) + ';opacity:.9"/>' : '').join('')).join('')
};
const art = e => '<svg class="h8-art" viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + (ART[e.kind] || ART.concert)(seed(e.id || e.t)) + '</svg>';

// ---------- small parts ----------
const I = (n, s = 18) => '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (LUCIDE[n] || '') + '</svg>';
const L = (c, t) => (t ? '<span class="' + c + '">' + t + '</span>' : '');
const dayOf = (e, d) => { const l = d && H.days(d); return l ? l.find(o => o >= e.from && o <= (e.to == null ? e.from : e.to)) : Math.max(0, e.from); };
// the date as on a ticket: weekday over the day
const dateChip = (e, d) => { if (e.open) return L('h8-date open', 'Open daily'); const o = dayOf(e, d); return o === 0 ? L('h8-date', '<b>Tonight</b>') : L('h8-date', '<small>' + dayAt(o)[0].slice(0, o === 1 ? 8 : 3) + '</small><b>' + dayAt(o)[1] + '</b>'); };
const price = (e, l = 'From') => (e.tag === 'out' || !e.p ? '' : '<span class="h2-p"><small>' + (e.tag === 'rs' ? 'Resell from' : l) + '</small>' + H.amt(e.p) + '</span>');
const mins = t => { const m = /(\d+):(\d+) (AM|PM)/.exec(t); return m ? (+m[1] % 12 + (m[3] === 'PM' ? 12 : 0)) * 60 + +m[2] : 0; };

// SAMPLE for the concerts: kind of music, when doors open, seated or standing
const STAGE = { tn: ['R&amp;B tribute', '7:30 PM', 'stand'], romba: ['Party hits', '7:30 PM', 'stand'], ramy: ['Arabic pop', '7:30 PM', 'seat'], rabeh: ['Khaleeji', '8:00 PM', 'seat'], ayedh: ['Khaleeji', '8:00 PM', 'seat'], oud: ['Oud and strings', '8:15 PM', 'seat'], j5: ['House and Afro', '5:00 PM', 'stand'] };
// SAMPLE for the plays: what kind, how long
const ACT = { charlie: ['Musical', '2 h 10 min'], ommda: ['Comedy', '2 h'], dirah: ['Stand-up', '90 min'], j1: ['Comedy', '1 h 45 min'] };
// SAMPLE for sports: the round or a short note, when gates open
const GAME = { m1: ['Round 14', '6:30 PM'], m2: ['Round 14', '6:00 PM'], m3: ['Round 15', '4:00 PM'], m4: ['Round 15', '6:30 PM'], m5: ['Round 15', '4:30 PM'], j2: ['Round 14', '6:30 PM'], j3: ['Round 15', '6:00 PM'], sixkings: ['4 nights', '6:00 PM'], cs: ['Final week', '2:30 PM'], racing: ['2 race days', '2:00 PM'], j4: ['2 races', '4:00 PM'] };
// SAMPLE for the zones: rating, reviews, good with kids
const ZONE = { blvd: [4.6, 8420, 1], wonder: [4.7, 5130, 1], six: [4.8, 2960, 1] };
const PINP = '<path d="M20 10c0 5-5.500 10.200-7.400 11.800a1 1 0 0 1-1.200 0C9.500 20.200 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>';
// SAMPLE for the restaurants: rating, reviews, about how much a person spends, what makes it special
const TABLE = { r1: [4.6, 1180, 220, ['grill', 'group']], r2: [4.4, 940, 130, ['out', 'share']], r3: [4.5, 2310, 180, ['out', 'kids']], r4: [4.8, 760, 320, ['grill', 'date']], j9: [4.5, 1420, 140, ['sea', 'kids']], j10: [4.7, 880, 110, ['share', 'group']], j11: [4.3, 610, 210, ['sea', 'grill']] };
const TI = { grill: ['Open grill', '<path d="M12 21c-4 0-6.500-2.600-6.500-6.200C5.500 10.500 10 9 10 3.500c3.500 2 5 5 5 7.500 1-.5 1.700-1.300 2-2.500 1 1.700 1.500 3.700 1.500 5.800C18.500 18.300 16 21 12 21z"/>'], group: ['Good for groups', '<circle cx="9" cy="8.500" r="3"/><path d="M3.500 19c0-3.300 2.400-5.500 5.500-5.500s5.500 2.200 5.500 5.500M15.500 6a3 3 0 0 1 0 5.500M17.500 14c2 .7 3 2.500 3 5"/>'], out: ['Outdoor tables', '<path d="M3.500 10a8.500 6 0 0 1 17 0zM12 4V2.500M12 10v10.500M8.500 20.500h7"/>'], share: ['Plates to share', '<circle cx="9" cy="14" r="5.500"/><circle cx="17" cy="8" r="3.800"/><circle cx="9" cy="14" r="2.200"/>'], kids: ['Good with kids', '<circle cx="12" cy="12" r="8.500"/><path d="M8.800 14.200a4 4 0 0 0 6.400 0M9.300 9.800h.01M14.700 9.800h.01"/>'], date: ['Quiet tables', '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>'], sea: ['Sea view', '<path d="M3 15c1.500 0 1.500 1 3 1s1.500-1 3-1 1.500 1 3 1 1.500-1 3-1 1.500 1 3 1 1.500-1 3-1M3 19.500c1.500 0 1.500 1 3 1s1.500-1 3-1 1.500 1 3 1 1.500-1 3-1 1.500 1 3 1 1.500-1 3-1M7 11a5 5 0 0 1 10 0M12 2.500V4"/>'] };
// SAMPLE for the experiences: reviews, what is included or good to know
const VISIT = { x1: [2140, ['van', 'guide']], x2: [980, ['lunch']], x3: [610, ['home']], x4: [1730, ['guide', 'small']], x5: [540, ['tast', 'small']], x6: [1290, ['van']], j6: [860, ['gear', 'boat']], j7: [1120, ['guide']], j8: [430, ['home']] };
Object.assign(TI, { van: ['Pick-up included', '<path d="M3 16V8a2 2 0 0 1 2-2h9l5 5h1a1 1 0 0 1 1 1v4h-2M9 16h6M3 16h2M14 6v5h5"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>'], guide: ['With a guide', '<path d="M6 21V4M6 4h11l-2.500 4L17 12H6"/>'], small: ['Small group', TI.group[1]], home: ['Take it home', '<path d="M4 9h16v10a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19zM3 6h18v3H3zM12 6v14.500M12 6c-3 0-4.500-1-4.500-2.200S9.500 2 12 6c2.500-4 4.500-3.400 4.500-2.200S15 6 12 6z"/>'], tast: ['Three tastings', '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10.500h1.500a2.500 2.500 0 0 1 0 5H16M8 3v3M12 3v3"/>'], gear: ['Gear included', '<path d="M3 8.500A2.500 2.500 0 0 1 5.500 6h9A2.500 2.500 0 0 1 17 8.500V11a4 4 0 0 1-4 4h-.5L10 12.500 7.500 15H7a4 4 0 0 1-4-4zM17 9h1.500A2.500 2.500 0 0 1 21 11.500V19"/>'], boat: ['Boat trip', '<path d="M3 15h18l-2.500 5h-13zM12 3v12M12 4l6 8h-6"/>'], lunch: ['Lunch included', '<path d="M6 3v7a2.500 2.500 0 0 0 5 0V3M8.500 3v18M18 14V3a4 4 0 0 0-3.500 4v5.500A1.500 1.500 0 0 0 16 14zm0 0v7"/>'] });
const ti = d => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';

// ---------- cards. x: { slots, alt } made by home-v2.js ----------
function card(e, d, x) {
  const wrap = (c, main, more = '') => '<div class="hx-ev h2-ev h8-c ' + c + ' k-' + e.kind + (e.tag === 'out' ? ' is-out' : '') + '">' + (e.rank ? '<span class="h8-n" aria-hidden="true">' + e.rank + '</span>' : '') + '<button class="h2-open" ' + H.open(e) + '>' + main + '</button>' + H.heart(e) + more + '</div>';
  const tag = H.tag(Object.assign({}, e, { rank: 0 }));
  if ((e.kind === 'match' || e.kind === 'sport') && !e.rank) { const [note, gates] = GAME[e.id] || ['', ''], o = e._o == null ? dayOf(e, d) : e._o, out = e.tag === 'out', rs = e.tag === 'rs', wd = dayAt(o), run = e.to != null && e.to > o;   // both teams (or the poster), the date beside who and where, which competition, then gates, start and price. With resell tickets the price is the way to them
    return wrap('h8-k h8-g' + (rs ? ' is-rs' : ''), '<span class="h2-pic">' + ((window.H2ART && H2ART.game(e)) || H.pic(e)) + tag + '</span>'
      + '<span class="h8-in"><span class="h8-who"><span class="h8-cal">' + (o === 0 ? '<b class="t">Tonight</b>' : '<small>' + wd[0].slice(0, 3) + '</small><b>' + wd[1].split(' ')[0] + '</b><small>' + wd[1].split(' ')[1] + '</small>') + '</span><span>' + L('h2-t', H.name(e)) + '<span class="h4-km">' + ti(PINP) + '<span>' + e.at + '</span></span></span></span><span class="h4-in2"><span>' + ti('<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.500v1A3 3 0 0 0 8 10M16 6h3.500v1a3 3 0 0 1-3.500 3M12 13v4M9 20h6M10 17h4"/>') + e.cat + '</span>' + (note ? '<span>' + ti('<rect x="4" y="5.500" width="16" height="14" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>') + note + '</span>' : '') + '</span>'
      + '<span class="h8-ft h8-nx"><span><small>' + (gates ? 'Gates ' + gates : 'Starts') + (run ? ' · until ' + H.md(e.to) : '') + '</small><b>' + e.time + '</b></span>' + (out || rs ? '' : '<span class="h8-ea"><small>From</small>' + H.amt(e.p) + '</span>') + '</span></span>', rs ? '<span class="h7-s1"><button data-act="h2_resell" aria-label="See resell tickets for ' + H.name(e) + ', from ' + e.p + ' riyals">Resell from ' + H.amt(e.p) + '</button></span>' : x.alt || (out && H.bell ? '<span class="h7-s1">' + H.bell(e) + '</span>' : '')); }
  if (e.kind === 'match') return wrap('h8-m', '<span class="h2-pic">' + H.pic(e) + '</span><span class="h8-top"><small>' + e.cat + '</small>' + tag + '</span><span class="h8-ko"><b>' + e.time.replace(/ (AM|PM)/, '<i>$1</i>') + '</b><small>' + H.day(dayOf(e, d)) + '</small></span><span class="h8-tm"><b>' + e.a[0] + '</b><b>' + e.b[0] + '</b></span><span class="h8-ft">' + L('h2-s', e.at) + price(e) + '</span>', x.alt);
  if (e.kind === 'exp') { const [n, inc] = VISIT[e.id] || [0, []], nx = H.next(e), far = H.far(e);   // what you do and for how long, where, what is included, then the next time and the price
    return wrap('h8-x', '<span class="h2-pic">' + ((window.H2ART && H2ART.doing(e)) || H.pic(e)) + '<span class="h4-rv h8-len">' + ti('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>') + e.len + '</span><span class="h4-rv">' + wi('star', 14) + '<b>' + e.rate + '</b><small>(' + n.toLocaleString('en') + ')</small></span></span><span class="h8-in">' + L('h2-t', e.t) + '<span class="h4-km">' + ti(PINP) + '<span>' + e.at + (far ? ' · ' + far : '') + '</span></span>'
      + (e.rank ? '' : '<span class="h4-in2">' + (e.fam ? ['kids'] : []).concat(inc).slice(0, 2).map(k => '<span>' + ti(TI[k][1]) + TI[k][0] + '</span>').join('') + '</span>')
      + '<span class="h8-ft h8-nx"><span><small>' + (/^Next/.test(nx) ? 'Next' : nx) + '</small>' + (/^Next/.test(nx) ? '<b>' + e.next + '</b>' : '') + '</span><span class="h8-ea">' + H.amt(e.p) + '<small>each</small></span></span></span>', x.alt); }
  if (e.kind === 'food') { const [r, n, each, inc] = TABLE[e.id] || [4.5, 0, 0, []];   // the dish and the guests' rating, what and where, what makes it special, then the free tables
    return wrap('h8-f', '<span class="h2-pic">' + ((window.H2ART && H2ART.dish(e)) || H.pic(e)) + '<span class="h4-rv">' + wi('star', 14) + '<b>' + r + '</b><small>(' + n.toLocaleString('en') + ')</small></span></span><span class="h8-in"><span class="h8-ft">' + L('h2-t', e.t) + '<span class="h8-ea"><small>About</small>' + H.amt(each) + '<small>each</small></span></span>' + L('h2-s', e.food + ' · ' + e.at + (H.far(e) ? ' · ' + H.far(e) : '')) + '<span class="h4-in2">' + inc.map(k => '<span>' + ti(TI[k][1]) + TI[k][0] + '</span>').join('') + '</span></span>', x.slots); }
  if (e.kind === 'lot') { const [who, what] = e.t.split(' hand signed '), soon = e.end - Date.now() < 36e5, next = e.bid + (e.bid < 3000 ? 50 : 100);   // the item and the time left, whose it is, what comes with it, then the bid now and your next bid (steps of 50 or 100: SAMPLE)
    return wrap('h8-l', '<span class="h2-pic">' + ((window.H2ART && H2ART.lot(e)) || H.pic(e)) + '<span class="h4-rv h8-live' + (soon ? ' soon' : '') + '"><i></i>Live<span class="h2-w" data-end="' + e.end + '">' + H.left(e.end) + '</span></span><i class="h8-bar" style="--v:' + Math.max(4, Math.min(100, (e.end - Date.now()) / 864e5 * 60)).toFixed(0) + '%"></i></span>'
      + '<span class="h8-in">' + L('h2-t', who) + L('h2-s', what ? 'Hand signed ' + what : '') + '<span class="h4-in2"><span>' + ti('<path d="M12 21c-4.500-1.500-8-4.500-8-10V5.500L12 3l8 2.500V11c0 5.500-3.500 8.500-8 10z"/><path d="m8.500 11.800 2.500 2.500 4.500-4.800"/>') + 'With certificate</span><span>' + ti('<path d="M7 20V10M12 20V4M17 20v-7"/>') + e.n + (e.n === 1 ? ' bid' : ' bids') + '</span></span></span>',
      '<div class="h8-bd"><span><small>Current bid</small>' + H.amt(e.bid) + '</span><button data-act="tabtoast" data-m="Your bid of SAR ' + next.toLocaleString('en') + ' opens here" aria-label="Bid ' + next + ' riyals for ' + who.replace(/"/g, '') + '">Bid ' + H.amt(next) + '</button></div>'); }
  if (e.kind === 'concert' && !e.rank) { const [type, doors, seat] = STAGE[e.id] || ['Live music', '', 'seat'], o = e._o == null ? dayOf(e, d) : e._o, out = e.tag === 'out', wd = dayAt(o);   // the poster or the stage, the date beside who and where, what kind of night, then the time and the price (or an alert when it is sold out)
    return wrap('h8-k', '<span class="h2-pic">' + ((window.H2ART && H2ART.gig(e)) || H.pic(e)) + tag + '</span>'
      + '<span class="h8-in"><span class="h8-who">' + '<span class="h8-cal">' + (o === 0 ? '<b class="t">Tonight</b>' : '<small>' + wd[0].slice(0, 3) + '</small><b>' + wd[1].split(' ')[0] + '</b><small>' + wd[1].split(' ')[1] + '</small>') + '</span><span>' + L('h2-t', H.name(e)) + '<span class="h4-km">' + ti(PINP) + '<span>' + e.at + '</span></span></span></span><span class="h4-in2"><span>' + ti('<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>') + type + '</span><span>' + ti(seat === 'seat' ? '<path d="M7 11V6.500A2.500 2.500 0 0 1 9.500 4h5A2.500 2.500 0 0 1 17 6.500V11M5 11.500a2 2 0 0 1 4 0V14h6v-2.500a2 2 0 0 1 4 0V18H5zM7 18v2.500M17 18v2.500"/>' : '<circle cx="12" cy="5" r="2.200"/><path d="M12 7.500v7M12 9l-5-3.500M12 9l5-3.500M12 14.500 9 21M12 14.500l3 6.500"/>') + (seat === 'seat' ? 'Seated' : 'Standing') + '</span></span>'
      + '<span class="h8-ft h8-nx"><span><small>' + (doors ? 'Doors ' + doors : 'Starts') + '</small><b>' + e.time + '</b></span>' + (out ? '' : '<span class="h8-ea"><small>' + (e.tag === 'rs' ? 'Resell from' : 'From') + '</small>' + H.amt(e.p) + '</span>') + '</span></span>', x.alt || (out && H.bell ? '<span class="h7-s1">' + H.bell(e) + '</span>' : '')); }
  if (e.kind === 'show' && !e.rank) { const [type, len] = ACT[e.id] || ['Play', ''], o = e._o == null ? dayOf(e, d) : e._o, out = e.tag === 'out', nights = [0, 1, 2].map(i => o + i).filter(x => x <= (e.to == null ? e.from : e.to));   // a play runs for weeks: what it is and in which language, how long it stays, then its next nights to pick from
    return wrap('h8-k h8-s', '<span class="h2-pic">' + ((window.H2ART && H2ART.play(e)) || H.pic(e)) + tag + '</span><span class="h8-in">' + L('h2-t', H.name(e)) + '<span class="h4-km">' + ti(PINP) + '<span>' + e.at + '</span></span>'
      + '<span class="h4-in2"><span>' + ti('<path d="M4 5q5 2 9 0 1 9-1.500 12-1.500 1.500-3 1.500T5.500 17Q3 14 4 5zM7 9h.01M10 9h.01M6.800 13q1.700 1.200 3.400 0M15 7.500q2.500.3 5-.5 1 8-1.500 11-1.300 1.500-3 1.300"/>') + type + '</span><span>' + ti('<path d="M4 5.500h16v11h-8L7.500 20v-3.500H4zM8 9.500h8M8 12.500h5"/>') + e.lang + '</span><span>' + ti('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>') + len + '</span></span>'
      + '<span class="h8-ft h8-nx"><span><small>Ages ' + e.age + ' · until ' + H.md(e.to) + '</small><b>' + e.time + '</b></span>' + (out ? '' : '<span class="h8-ea"><small>From</small>' + H.amt(e.p) + '</span>') + '</span></span>',
      out ? x.alt || (H.bell ? '<span class="h7-s1">' + H.bell(e) + '</span>' : '') : '<div class="h2-slots">' + nights.map(n => { const w = dayAt(n), t = n === 0 ? 'Tonight' : n === 1 ? 'Tomorrow' : w[0].slice(0, 3) + ' ' + w[1]; return '<button data-act="tabtoast" data-m="Tickets for ' + t + ' open here" aria-label="' + H.name(e).replace(/"/g, '') + ', ' + t + ' at ' + e.time + '">' + t + '</button>'; }).join('') + '</div>'); }
  if (e.kind === 'zone') { const [r, n, kid] = ZONE[e.id] || [4.5, 0, 0], now = new Date(), m = now.getHours() * 60 + now.getMinutes(), a = mins(e.open[0]), b = mins(e.open[1]) || 1440, is = m >= a && m < b, plan = H.trip() && H.trip().plan, far = H.far(e);   // is it open now, how good, where, what is there, then opening hours and price
    return wrap('h8-x h8-z', '<span class="h2-pic">' + ((window.H2ART && H2ART.park(e)) || H.pic(e)) + '<span class="h4-rv h8-len h8-op' + (is && !plan ? ' on' : '') + '"><i></i>' + (plan ? 'Open on your dates' : is ? 'Open now' : 'Opens ' + (m < a ? '' : 'tomorrow ') + e.open[0].replace(':00', '')) + '</span><span class="h4-rv">' + wi('star', 14) + '<b>' + r + '</b><small>(' + n.toLocaleString('en') + ')</small></span></span><span class="h8-in">' + L('h2-t', e.t) + '<span class="h4-km">' + ti(PINP) + '<span>' + e.at + (far ? ' · ' + far : '') + '</span></span>'
      + (e.rank ? '' : '<span class="h4-in2"><span>' + ti('<circle cx="12" cy="10" r="7"/><path d="M12 10 8.500 21M12 10l3.500 11M5 10h14M12 3v14"/>') + e.more + '</span>' + (kid ? '<span>' + ti(TI.kids[1]) + TI.kids[0] + '</span>' : '') + '</span>')
      + '<span class="h8-ft h8-nx"><span><small>' + (e.rank ? 'Every day' : 'Every day until ' + H.md(e.to)) + '</small><b>' + (e.open[0] + ' to ' + e.open[1]).replace(/:00/g, '') + '</b></span><span class="h8-ea">' + H.amt(e.p) + '<small>each</small></span></span></span>', x.alt); }
  return wrap('h8-p' + (e.kind === 'show' ? ' tall' : ''), '<span class="h2-pic">' + H.pic(e) + '</span>' + dateChip(e, d) + '<span class="h8-tx">' + tag + L('h2-t', H.name(e)) + L('h2-s', (e.open ? '' : e.time + ' · ') + e.at) + (e.kind === 'show' ? L('h2-s', e.lang + ' · ' + e.age + ' · Until ' + H.md(e.to)) : e.kind === 'zone' && H.far(e) ? L('h2-s', H.far(e)) : '') + price(e) + '</span>', x.alt);
}

// ---------- main events ----------
const hue = e => (e.kind === 'match' ? 'linear-gradient(90deg,var(--bg-' + e.a[2] + '),var(--bg-' + e.b[2] + '))' : e.img ? 'url(&quot;' + e.img + '&quot;)' : 'var(--bg-' + e.hue + ')');
let at = 0;
const hero = l => { at = Math.min(at, l.length - 1);
  return '<div class="h8-hero" role="group" aria-label="Main events">' + l.map((e, i) => '<button class="h8-h" ' + H.open(e) + ' data-n="' + i + '"><span class="h8-bg" style="background:' + hue(e) + ' center/cover"></span><span class="h2-pic">' + (e.kind === 'match' && window.H2ART ? H2ART.tall(e) : H.pic(e)) + '</span>' + H.tag(e) + '<span class="h8-pn"><span><b>' + H.name(e) + '</b><small>' + H.when(e) + ' · ' + e.at + '</small></span><span class="h8-go">' + (e.p ? '<small>From</small>' + H.amt(e.p) : '') + '</span></span></button>').join('') + '</div>'
    + '<div class="h8-dots">' + l.map((e, i) => '<button data-act="h8_go" data-n="' + i + '" aria-label="' + H.name(e).replace(/"/g, '') + '"' + (i === at ? ' class="on"' : '') + '><i></i></button>').join('') + '</div>'; };
function track(r) {   // how far each poster is from the middle, -1 to 1: css/home-look.css does the rest
  const c = r.scrollLeft + r.clientWidth / 2; let best = 0, min = 1e9;
  [...r.children].forEach((x, i) => { const d = (x.offsetLeft + x.offsetWidth / 2 - c) / x.offsetWidth; x.style.setProperty('--d', Math.max(-1, Math.min(1, d)).toFixed(3)); x.style.setProperty('--a', Math.min(1, Math.abs(d)).toFixed(3)); if (Math.abs(d) < min) { min = Math.abs(d); best = i; } });
  if (best !== at || !r.dataset.ok) { at = best; r.dataset.ok = 1; document.querySelectorAll('#screen .h8-dots button').forEach((b, i) => b.classList.toggle('on', i === at)); }
}
const goTo = (r, i, smooth) => { const x = r.children[i]; if (x) r.scrollTo({ left: x.offsetLeft - (r.clientWidth - x.offsetWidth) / 2, behavior: smooth && !calm() ? 'smooth' : 'auto' }); };
// a mouse can drag it too (a finger swipes on its own): a short flick is enough for the next poster, and a drag is not a tap. The day strip and the service chips drag the same way
let mv = null, ate = false;
document.addEventListener('pointerdown', e => { ate = false; const r = e.pointerType === 'mouse' && !e.button && live() && e.target.closest('.h8-hero, .h8-wk, .h2-row, .h2-strip .ev-chips, .h6-bar, .h4-chips[data-k="origin"]'); if (r) mv = { r, x: e.clientX, l: r.scrollLeft, n: at, on: false }; });
document.addEventListener('pointermove', e => { if (!mv) return; const dx = (e.clientX - mv.x) / phoneScale(); if (!mv.on && Math.abs(dx) > 5) { mv.on = true; clearTimeout(mv.r._t); mv.r.classList.add('drag'); } if (mv.on) { mv.dx = dx; mv.r.scrollLeft = mv.l - dx; } });
const drop = () => { if (!mv) return; const { r, n, dx, on: moved } = mv; mv = null; if (!moved) return; ate = true;
  if (!r.classList.contains('h8-hero')) { r.classList.remove('drag'); return; }
  goTo(r, Math.max(0, Math.min(r.children.length - 1, at === n && Math.abs(dx) > 40 ? n + (dx < 0 ? 1 : -1) : at)), true);
  r._t = setTimeout(() => r.classList.remove('drag'), 600); };   // snapping comes back once it has landed
['pointerup', 'pointercancel'].forEach(k => document.addEventListener(k, drop));
document.addEventListener('click', e => { if (ate) { ate = false; e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('h8-hero')) track(e.target); }, true);

// ---------- the week, and one day as an agenda ----------
const week = (k, list) => { const c = list.filter(x => x[1] != null).map(x => x[2]), lo = Math.min(...c), hi = Math.max(...c), w = n => (!n ? 0 : hi === lo ? 10 : 4 + Math.round(14 * (n - lo) / (hi - lo))); return '<div class="h8-wk" role="group" aria-label="Day">' + list.map(([v, o, n, we]) => '<button data-act="h2_day" data-k="' + v + '" aria-pressed="' + (v === k) + '" class="' + (v === k ? 'on' : '') + (we ? ' we' : '') + '" aria-label="' + (o == null ? 'All days' : dayAt(o).join(' ') + ', ' + n + ' on') + '">' + (o == null ? '<small>All</small><b>' + ic('cal', 18) + '</b>' : '<small>' + (o === 0 ? 'Today' : dayAt(o)[0].replace('Tomorrow', 'Tom').slice(0, 3)) + '</small><b>' + dayAt(o)[1].split(' ')[0] + '</b>') + '<i style="width:' + (o == null ? 0 : w(n)) + 'px"></i></button>').join('') + '</div>'; };
function agenda(l, d, all) {
  const s = l.slice().sort((a, b) => (a.open ? 1 : 0) - (b.open ? 1 : 0) || (all ? dayOf(a, d) - dayOf(b, d) : 0) || mins(a.time) - mins(b.time)), n = 5;
  return '<div class="h8-ag">' + s.slice(0, n).map(e => '<button class="h8-r" ' + H.open(e) + '><span class="h8-t">' + (e.open ? '<b>Open</b><small>to ' + e.open[1].replace(':00', '') + '</small>' : '<b>' + e.time.replace(/ (AM|PM)/, '') + '</b><small>' + (all ? dayAt(dayOf(e, d))[0].slice(0, 3) + ' ' + dayAt(dayOf(e, d))[1].split(' ')[0] : /PM/.test(e.time) ? 'PM' : 'AM') + '</small>') + '</span><span class="h2-pic">' + H.pic(e) + '</span><span class="h8-rx">' + L('h2-t', H.name(e)) + L('h2-s', e.at) + (H.booked(e) ? L('h8-ok', 'You have tickets') : e.tag === 'out' ? L('h2-s', 'Sold out') : '') + '</span>' + (H.booked(e) || e.tag === 'out' ? '' : L('h8-rp', H.amt(e.p))) + '</button>').join('') + '</div>' + (s.length > n ? '<button class="h8-more" data-act="h6_open" data-s="What’s on" data-day="' + (all ? '' : H.trip() ? d : d === 'd0' ? 'today' : d === 'd1' ? 'tomorrow' : d) + '">See everything ' + (all ? 'on your dates' : d === 'd0' ? 'today' : d === 'd1' ? 'tomorrow' : 'on ' + dayAt(+d.slice(1)).join(' ')) + '</button>' : '');
}

// ---------- opening an event: its poster grows into the page, and Home comes back where it was ----------
let back = null;
const TARGET = '#screen .ev-media img, #screen .edp-poster';
const clean = () => document.querySelectorAll('[data-vt]').forEach(n => { n.style.viewTransitionName = ''; n.removeAttribute('data-vt'); });
const name = n => { if (n) { n.style.viewTransitionName = 'h8-poster'; n.dataset.vt = 1; } };
function move(fn, a, b) { if (!document.startViewTransition || calm() || document.hidden) { fn(); return; } clean(); name(a); const t = document.startViewTransition(() => { clean(); fn(); name(b()); }); t.finished.finally(clean); }

window.H2LOOK = {
  on: live, use: h => { H = h; }, art, card, each: e => (TABLE[e.id] || [0, 0, 0])[2], rate: e => (TABLE[e.id] || ZONE[e.id] || [e.rate])[0], open: e => { const n = new Date(), m = n.getHours() * 60 + n.getMinutes(), a = mins(e.open[0]), b = mins(e.open[1]) || 1440; return m >= a && m < b ? 1 : m < a ? 0 : -1; }, hero, week, agenda,
  act(a, el, run) {
    if (!live()) return false;
    if (a === 'h8_go') { const r = document.querySelector('#screen .h8-hero'); if (r) goTo(r, +el.dataset.n, true); return true; }
    const home = ['discover', 'uhome'].includes(S.screen);
    if (home && (a === 'eedp' || a === 'rl_edphome') && el && el.closest('#screen')) { const b = document.querySelector('#screen .body'), p = el.querySelector('.h2-pic'); back = { y: b ? b.scrollTop : 0, x: S.h2x, k: a + (el.dataset.z || el.dataset.id), n: at }; move(() => run(), p, () => document.querySelector(TARGET)); return true; }
    if (back && (a === 'eback' || a === 'rl_edpback')) { const k = back; move(() => { run(); if (!['discover', 'uhome'].includes(S.screen)) return; back = null; const b = document.querySelector('#screen .body'); if (b && !k.x) b.scrollTop = k.y; }, document.querySelector(TARGET), () => { if (!['discover', 'uhome'].includes(S.screen)) return null; const s = document.getElementById('screen').getBoundingClientRect(); return [...document.querySelectorAll('#screen [data-act="eedp"], #screen [data-act="rl_edphome"]')].filter(n => n.dataset.act + (n.dataset.z || n.dataset.id) === k.k).map(n => n.querySelector('.h2-pic')).find(n => { if (!n) return false; const r = n.getBoundingClientRect(); return r.bottom > s.top && r.top < s.bottom && r.right > s.left && r.left < s.right; }) || null; }); return true; }
    return false;
  },
  pop(b) { if (b && live() && !calm()) b.classList.add('h8-pop'); },
  control(p) {
    const c = document.createElement('div'); c.className = 'h3-pick h8-pick';
    c.innerHTML = '<span class="in-k">Style</span><div class="seg" role="group" aria-label="Style"><button type="button" data-st="new">New</button><button type="button" data-st="before">Before</button></div>'; p.append(c);
    const show = () => { c.hidden = !(window.HOMEV2 && HOMEV2()); mark(); c.querySelectorAll('[data-st]').forEach(b => { const y = (b.dataset.st === 'new') === on; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); }); };
    c.addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (!b || (b.dataset.st === 'new') === on) return; on = !on; const u = new URL(location.href); if (on) u.searchParams.delete('style'); else u.searchParams.set('style', 'before'); history.replaceState(null, '', u); show(); draw(); });
    show(); return show;
  }
};
// before anything else sees an action: some files (js/resale-setup.js) add theirs late, so this one is added once the page has loaded
addEventListener('load', () => setTimeout(() => { const n = window.venueIntercept; window.venueIntercept = (a, el) => H2LOOK.act(a, el, () => n(a, el)) || n(a, el); }, 0));
// after each draw: put the carousel on its poster
{ const d = window.draw; window.draw = function () { const r = d.apply(this, arguments); mark(); const h = document.querySelector('#screen .h8-hero'); if (h) { goTo(h, at); track(h); } return r; }; }
})();
