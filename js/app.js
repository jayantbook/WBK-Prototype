// Cashless Phase II prototype. Mock data only; screens are re-rendered from `S` on every action.
// Layout numbers, colours (WBK DS3 variables) and icons are taken from the Cashless 2.0 Figma file.
// OPT holds the scenario switches (entry ticket, payment outcome, clock, expiring rides) and survives resets.
const $ = (s, r = document) => r.querySelector(s);
const DAYS = [];
const TODAY0 = (() => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; })(), WDN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
let DOFF = 0;
const dayAt = o => { const t = new Date(TODAY0); t.setDate(t.getDate() + o); return [o === 0 ? 'Today' : o === 1 ? 'Tomorrow' : WDN[t.getDay()], t.getDate() + ' ' + MONN[t.getMonth()]]; };
function setDays(off) { DOFF = off || 0; DAYS.length = 0; for (let i = 0; i < 6; i++) DAYS.push(dayAt(DOFF + i)); }
setDays(0);
const isTodayDay = i => !!(DAYS[i] && DAYS[i][0] === 'Today');
// horizontal date chips with a sliding selection pill, "Dates" opens the calendar sheet
const daySel = (sel, act, cal) => `<div class="strip vstrip-d"><div class="row" id="dayRow"><i class="day-ind"></i>${DAYS.map((x, i) => `<button class="chip ${sel === i ? 'on' : ''}${act === 'day' && S.noPkgDay === x[1] ? ' na' : ''}" data-act="${act}" data-i="${i}"><small>${x[0]}</small><b>${x[1]}</b></button>`).join('')}<span class="day-sp"></span></div>
  <button class="chip dates" data-act="${cal}">${ic('cal', 20)}Dates</button></div>`;
// the new card is already in the list: it pulses once while everything else dims and the toast arrives
function newCardAnim() {
  if (!S.cardAdded || S.screen !== 'home' || S.sheet || S.tourBusy) return;
  S.tourBusy = true;
  const target = S.cur, ease = 'cubic-bezier(.45,0,.25,1)';
  // 2) the new card pulses, everything else dims, the toast arrives
  const focus = () => {
    S.cardAdded = false; S.tourBusy = false;
    const first = document.querySelector('#car .cc.f');
    if (first) {
      const car = document.querySelector('#car'); car.classList.add('cardfocus'); setTimeout(() => car.classList.remove('cardfocus'), 2500);
      first.animate([{ scale: '1' }, { scale: '1.06', offset: .45 }, { scale: '1' }], { duration: 1400, delay: 250, easing: ease });
      document.querySelectorAll('#car .cc:not(.f), .topA > div:first-child, .panel, .dock').forEach(el => el.animate([{ opacity: 1 }, { opacity: .28, offset: .2 }, { opacity: .28, offset: .65 }, { opacity: 1 }], { duration: 2400, easing: ease }));
    }
    if (S.homeToast) { const [t, m] = S.homeToast; S.homeToast = null; setTimeout(() => toast(t, m), 450); }
  };
  if (target <= 0) { setTimeout(focus, 300); return; }
  // 1) open on the first card, then scroll through the list to the new last card
  S.cur = 0; draw();
  let k = 0;
  const step = () => {
    k++; setCard(k);
    const tn = [...(document.querySelector('.pager .dots')?.childNodes || [])].find(n => n.nodeType === 3 && /cards/.test(n.textContent)); if (tn) tn.textContent = `${k + 1}/${list().length} cards`;
    if (k < target) setTimeout(step, 270); else setTimeout(focus, 480);
  };
  setTimeout(step, 450);
}
function placeDayInd() {
  const row = document.querySelector('#dayRow'); if (!row) return;
  const ind = row.querySelector('.day-ind'), chips = [...row.querySelectorAll('.chip')], sel = chips.findIndex(x => x.classList.contains('on'));
  if (sel < 0) { ind.style.opacity = 0; return; }
  if (window.__dayScroll != null) row.scrollLeft = window.__dayScroll;
  const ch = chips[sel], to = ch.offsetLeft, from = window.__dayPrevLeft != null ? window.__dayPrevLeft : to;
  ind.style.cssText = `width:${ch.offsetWidth}px;height:${ch.offsetHeight}px;top:${ch.offsetTop}px;left:0;transform:translateX(${from}px)`;
  void ind.offsetWidth; ind.style.transition = 'transform .42s cubic-bezier(.3,1.25,.4,1)'; ind.style.transform = `translateX(${to}px)`;
  window.__dayPrevLeft = to; window.__dayScroll = null;
  // keep the selected chip clear of the sticky Dates chip
  const need = to + ch.offsetWidth + 108 - row.clientWidth; if (need > row.scrollLeft) row.scrollTo({ left: need, behavior: 'smooth' });
}
const MAX_PKGS = 6;
const ZONES = [
  ['BLVD World', 'Expires on 15 Jan 2027', 'url(assets/zone-blvdworld.png)'],
  ['Flower Garden', 'Expires on 15 Mar 2027', 'url(assets/zone-flower.png)'],
  ['Night Garden', 'Expires on 15 Mar 2027', 'url(assets/zone-night.png)'],
  ['Mystery Garden', 'Expires on 15 Mar 2027', 'url(assets/zone-mystery.png)'],
  ['BLVD Nights', 'Expires on 15 Mar 2027', 'url(assets/zone-nights.png)'],
  ['Garden Street', 'Expires on 15 Mar 2027', 'url(assets/zone-street.png)'],
  ['Wonder Garden', 'Expires on 15 Mar 2027', 'url(assets/zone-wonder.png)'],
];
// Cards on sale in the WBK app today, with the event each one works at (sample dates and times, to be confirmed)
const LIVE_ZONES = [0, 6];
/* Events running more than one day show no time upfront */
const zoneTime = e => e.date.includes(' to ') ? '' : e.time;
const ZONE_EVENT = {
  0: { name: 'BLVD World', date: 'Sun 15 Nov to Tue 15 Dec', time: '4:00 PM to 12:00 AM', venue: 'Riyadh, Saudi Arabia', about: 'The world awaits. Twenty-four countries, a single boulevard, and one night to walk around the globe. Riyadh Season.' },
  6: { name: 'Wonder Garden', date: 'Thu 1 Oct to Mon 15 Mar', time: '4:00 PM to 12:00 AM', venue: 'Boulevard City, Riyadh, Saudi Arabia', about: 'Wonder Garden comes to Boulevard City with its games and entertainment experiences, bringing playful moments with Boulevard twist.' },
};
// card artwork per zone (BLVD World keeps the original card face)
const ZCOL = ['#1863d1', '#182E2B', '#3B1E46', '#2B5D60', '#441C3A', '#064335', '#102A27'];
const ZONE_ART = ['card-front.png', 'card-flower.png', 'card-night.png', 'card-mystery.png', 'card-nights.png', 'card-street.png', 'card-wonder.png'];
const zoneArt = z => 'assets/' + (ZONE_ART[z] || 'card-front.png');
const OPT = { zdet: 'plain', pass: 'rail', yahon: 'on', geo: 'venue', ticket: 'yes', pay: 'ok', time: 'normal', expiring: 'off', offer: 'lime' };
// Event setup is per zone. BLVD World: rides + cash + bonus, 5+1 and 10+1 packs. Night Garden: cash only with bonus. Mystery Garden: cash only, no bonus.
const ZC = [
  { mode: 'pkg', bonus: 'on', free5: '1', free10: '1', limit: '5000' },
  { mode: 'full', bonus: 'on', free5: '1', free10: '2', limit: '750' },
  { mode: 'cash', bonus: 'on', free5: '0', free10: '0', limit: '750' },
  { mode: 'cash', bonus: 'off', free5: '0', free10: '0', limit: '750' },
  { mode: 'full', bonus: 'on', free5: '1', free10: '2', limit: '750' },
  { mode: 'full', bonus: 'on', free5: '1', free10: '2', limit: '750' },
  { mode: 'full', bonus: 'off', free5: '0', free10: '0', limit: '750' },   // Wonder Garden: packages and cash, no offers
];
let CZ = null, PZ = null, DRAWCZ = null, DRAWREADY = false;
const withZ = (z, f) => { const o = CZ; CZ = z; try { return f(); } finally { CZ = o; } };
// the zone whose setup applies on the current screen: the venue/new-card flow's zone, else the card being viewed
const ctxZone = () => {
  if (CZ !== null) return CZ;
  try {
    const v = S.v;
    if (/^v/.test(S.screen || '') && v) return v.mode === 'card' ? (v.zone || 0) : 0;
    const c = cur(); return c ? c.zone : 0;
  } catch (e) { return 0; }
};
['mode', 'bonus', 'free5', 'free10', 'limit'].forEach(k => Object.defineProperty(OPT, k, { get: () => ZC[ctxZone()][k], set: v => { ZC[ctxZone()][k] = v; }, enumerable: true }));
// the most cash one card can hold; it differs by zone/event, so it is a setting and never hard-coded in copy
const LIM = () => +OPT.limit || 750;
const APPLE_PAY_MARK = () => '<img class="ap-logo" src="assets/apple-pay-logo.png" alt="" width="36" height="24" draggable="false">';
const APPLE = '<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" style="vertical-align:-.12em"><path d="M12.15 6.9c-.95 0-2.42-1.08-3.96-1.04-2.04.03-3.91 1.18-4.96 3.01-2.12 3.68-.55 9.1 1.52 12.09 1.01 1.45 2.21 3.09 3.79 3.04 1.52-.07 2.09-.99 3.94-.99 1.83 0 2.35.99 3.96.95 1.64-.03 2.68-1.48 3.68-2.95 1.16-1.69 1.64-3.33 1.66-3.42-.04-.01-3.18-1.22-3.22-4.86-.03-3.04 2.48-4.49 2.6-4.56-1.43-2.09-3.62-2.32-4.39-2.38-2-.16-3.68 1.09-4.61 1.09zM15.53 3.83c.84-1.01 1.4-2.43 1.25-3.83-1.21.05-2.66.8-3.53 1.82-.78.9-1.45 2.34-1.27 3.71 1.34.1 2.72-.69 3.56-1.7"/></svg>';

// Packages. "Value deals" apply when the card already holds rides (book-another flow).
// Phase III: package catalogue is configured per event (sidebar): free rides on the 5 and 10 packs can be 0, 1 or 2
const FR = k => +OPT['free' + k] || 0;
const vdMode = () => FR(5) > 0 || FR(10) > 0;
const freeTxt = n => n + (n === 1 ? ' free ride' : ' free rides');
const vdName = k => (k === 10 ? 'Value deal +' : 'Value deal');
const pkName = k => FR(k) ? vdName(k) + ' (' + k + ' rides + ' + freeTxt(FR(k)) + ')' : k + ' rides';
const freeCt = d => d.q5 * FR(5) + d.q10 * FR(10);
const bonusOn = () => OPT.bonus !== 'off', cashOnly = () => OPT.mode === 'cash';
// Card setup has three values. 'pkg' (Packages + Cash): the earlier date-based ride packs. A pack is bought for a visit day, works until
// 11:00 PM that day, no ticket tiles, no 24 hours from first scan, no skill games or activities, nothing is called a pass.
// 'full' (Passes + Cash): the Play Pass model. 'cash': cash only. Always ask for the zone the screen or card belongs to.
const isPkg = () => OPT.mode === 'pkg';
const pkgAt = z => withZ(z || 0, isPkg);
// the zone being bought for: a new card draft has its own zone, otherwise the card on screen
const dPkg = d => (d && d.newCard && d.zone >= 0 ? pkgAt(d.zone) : isPkg());
const pkD = k => FR(k)
  ? { n: k + FR(k), p: k === 10 ? 149 : 99, w: k === 10 ? 280 : 135, t: k + ' rides + ' + freeTxt(FR(k)), s: k === 10 ? 'Value Deal +' : 'Value Deal', pct: 0, short: k + ' rides' }
  : { n: k, p: k === 10 ? 150 : 100, w: k === 10 ? 300 : 150, t: k + ' rides', pct: k === 10 ? 50 : 33, short: k + ' rides' };
const pk = () => ({ 5: pkD(5), 10: pkD(10) });

const WARN_TRI = '<svg viewBox="0 0 64 64" width="72" height="72" fill="none" aria-hidden="true"><path d="M32 7 59.500 55H4.500z" stroke="var(--bg-brand-6)" stroke-width="5" stroke-linejoin="round"/><path d="M32 25v15" stroke="var(--bg-brand-6)" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="47" r="3" fill="var(--bg-brand-6)"/></svg>';
let USER_HAS = true;
function countTo(el, from, to, ms) {
  cancelAnimationFrame(el._cn);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || from === to) { el.textContent = to; return; }
  const t0 = performance.now();
  el.textContent = from;
  const step = now => { const p = Math.max(0, Math.min(1, (now - t0) / ms)), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); el.textContent = Math.round(from + (to - from) * e); if (p < 1) el._cn = requestAnimationFrame(step); };
  el._cn = requestAnimationFrame(step);
}
// QR: dots ripple in from the centre; Show QR also counts down 30 s and refreshes the code
var qrGen = 0, qrT0 = 0, qrRaf = 0, qrEnterAt = 0;
function revealQR(box) {
  if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  box.querySelectorAll('circle').forEach(el => el.animate([{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1.35)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], { duration: 520, delay: parseInt(el.style.getPropertyValue('--d')) + 120, easing: 'cubic-bezier(.3,.9,.3,1)', fill: 'backwards' }));
}
function animateQR(entering) {
  cancelAnimationFrame(qrRaf);
  if (entering) qrEnterAt = performance.now();
  // a redraw right after arriving rebuilds the box, so the ripple is replayed on the new one
  const fresh = () => performance.now() - qrEnterAt < 1500;
  if (S.screen === 'vqr') { const b = document.querySelector('#screen .vqrbox'); if (b && !b._rev && fresh()) { b._rev = 1; revealQR(b); } return; }
  if (S.screen !== 'qr') return;
  if (entering) qrT0 = performance.now();
  { const b = document.querySelector('#screen .qrbox'); if (b && !b._rev && fresh()) { b._rev = 1; revealQR(b); } }
  const loop = now => {
    if (S.screen !== 'qr') return;
    const arc = document.querySelector('#screen .qr-ring .arc'), secs = document.querySelector('#screen .qsecs'); if (!arc) return;
    const left = Math.max(0, 30 - (performance.now() - qrT0) / 1000);
    arc.style.strokeDashoffset = (100.5 * (1 - left / 30)).toFixed(2); secs.textContent = Math.ceil(left);
    if (left <= 0) {
      qrGen++; qrT0 = performance.now();
      const box = document.querySelector('#screen .qrbox'), c = cur();
      box.querySelector('svg').remove(); box.insertAdjacentHTML('afterbegin', qrSvg((c.qrId || c.id) * 7919 + qrGen * 131)); revealQR(box);
    }
    qrRaf = requestAnimationFrame(loop);
  };
  qrRaf = requestAnimationFrame(loop);
}
function animateBalances() {
  if (S.screen !== 'home' || S.sheet) return;
  const card = S.cards[S.cur]; if (!card) return;
  const seen = (S.seen = S.seen || {}), key = card.id, now = { rides: card.rides.reduce((n, r) => n + r.n, 0), cash: card.cash }, was = seen[key];
  seen[key] = now;
  if (!was) return;
  [['rides', 900], ['cash', 700]].forEach(([k, ms]) => {
    const el = document.querySelector('#screen .bnum[data-n="' + k + '"]'); if (!el || was[k] === now[k]) return;
    countTo(el, was[k], now[k], ms);
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  });
}
// ---------- Phase 7: Play Passes ----------
// Rides, Skill games and Activities are sold as fixed-count passes, no dates. A pass is "ready" until its first scan at the venue;
// that scan starts a rolling 24 hours. Unstarted passes last until the end of the season. One pass per kind can be active at the same time.
const HOUR = 3600000, PASS_H = 24, PASS_NAME = 'Play Pass';
const PCAT = {
  rides: { label: 'Rides', one: 'ride', many: 'rides', pay: 25, ic: 'kRides' },
  games: { label: 'Skill games', one: 'skill game', many: 'skill games', pay: 15, ic: 'kGames' },
  acts: { label: 'Activities', one: 'activity', many: 'activities', pay: 35, ic: 'kActs' },
};
const PCATS = ['rides', 'games', 'acts'];
let PID = 100;
const mkPass = (cat, n, tot, startedAgoH) => ({ id: ++PID, cat, n, tot: tot == null ? n : tot, start: startedAgoH == null ? null : Date.now() - startedAgoH * HOUR });
const passLeftMs = r => r.start ? r.start + PASS_H * HOUR - Date.now() : null;
const fmtLeft = ms => { const m = Math.max(0, Math.floor(ms / 60000)), h = Math.floor(m / 60); return h ? h + 'h ' + String(m % 60).padStart(2, '0') + 'm' : m + 'm'; };
// ---------- Packages + Cash: ride packs by visit day ----------
// One record per day: { id, cat: 'rides', n, tot, date: 'today' | '1 Dec' }. Only 'pkg' zones create these, so r.date marks them.
const mkRide = (n, tot, date) => ({ id: ++PID, cat: 'rides', n, tot: tot == null ? n : tot, date: date || 'today' });
const dayOff = d => { if (d === 'today') return 0; for (let o = 0; o < 120; o++) if (dayAt(o)[1] === d) return o; return 999; };
const dayName = d => { const o = dayOff(d); return o < 2 ? dayAt(o)[0] : o < 999 ? dayAt(o)[0] + ', ' + d : d; };
const dayDate = i => (!DAYS[i] || isTodayDay(i) ? 'today' : DAYS[i][1]);   // the date stored on a pack bought for day chip i
const addRidePack = (c, n, date) => { const ex = c.rides.find(r => r.date === date); if (ex) { ex.n += n; ex.tot += n; delete ex.st; } else c.rides.push(mkRide(n, n, date)); };
// the shared card in the Share card demos: 9 of 10 rides left, in whichever model its zone uses
const sharedRides = z => (pkgAt(z) ? mkRide(9, 10, 'today') : mkPass('rides', 9, 10, 2));
const rideSt = (r, c) => {
  if (c && c.active === false) return 'expired';
  if (r.st) return r.st;
  if (r.date === 'today' && r.n > 0) { if (OPT.time === 'expired') return 'expired'; if (OPT.time === 'late') return 'soon'; }
  if (r.start) { const l = passLeftMs(r); if (l <= 0) return 'expired'; if (l < 2 * HOUR) return 'soon'; }
  return undefined;
};
const passLive = (r, c) => r.n > 0 && rideSt(r, c) !== 'expired';
// everything the card still holds: live passes, in all three kinds (used to decide whether the card has a balance)
const totalRides = c => c.active === false ? 0 : c.rides.reduce((n, r) => n + (passLive(r, c) ? r.n : 0), 0);
const catLeft = (c, cat) => c.active === false ? 0 : c.rides.reduce((n, r) => n + (r.cat === cat && passLive(r, c) ? r.n : 0), 0);
const livePasses = c => c.active === false ? [] : c.rides.filter(r => passLive(r, c));
// the pass a scan uses: the active one of that kind first, otherwise the one that was bought first
const passFor = (c, cat) => { const l = c.rides.filter(r => r.cat === cat && passLive(r, c)); return l.find(r => r.start) || l[0] || null; };
// sample activity times are relative to the phone clock, so the newest is always on top
const ago = m => { const d = new Date(Date.now() - m * 60000); return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
const fresh0 = () => withZ(0, () => ({
  cards: [
    // BLVD World · card 1: 5-ride package (+ free rides from the config) and SAR 300 cash
    { id: 1, last4: '0001', name: 'JAYANT SHARMA', zone: 0, cash: 240, seedBonus: 40, rides: [mkPass('rides', 4, 6, 5), mkPass('games', 5, 5), mkPass('acts', 3, 3), mkPass('rides', 11, 11)], wallet: false, active: true,
      log: [
        { ic: 'ferris', a: 'Superfly', b: '1 ride used • Today, ' + ago(95), v: -1, unit: 1, cat: 'rides' },
        { ic: 'ferris', a: 'Star Flyers', b: '1 ride used • Today, ' + ago(210), v: -1, unit: 1, cat: 'rides' },
        { ic: 'addcash', a: 'Top up', b: 'Added to balance • Today, ' + ago(120), v: 200, inv: 1 },
        { ic: 'addride', a: pkName(10), b: 'Added to card • Today, ' + ago(125), v: 10 + FR(10), unit: 1, inv: 1 },
        { ic: 'addride', a: pkName(5), b: 'Added to card • Today, ' + ago(130), v: 5 + FR(5), unit: 1, inv: 1 },
      ] },
    // BLVD World · card 2: cash only, SAR 100 + SAR 10 bonus
    { id: 2, last4: '0002', name: 'JAYANT SHARMA', zone: 0, cash: 100, seedBonus: 10, rides: [], wallet: false, active: true,
      log: [
        { ic: 'addcash', a: 'Top up', b: 'Added to balance • Today, ' + ago(120), v: 100, inv: 1 },
      ] },
    // Flower Garden · card 1: rides + cash (a 10-ride package and SAR 150)
    { id: 11, last4: '0011', name: 'JAYANT SHARMA', zone: 1, cash: 150, rides: [mkPass('rides', 10 + FR(10))], wallet: false, active: true,
      log: [
        { ic: 'addcash', a: 'Top up', b: 'Added to balance • Today, ' + ago(100), v: 150, inv: 1 },
        { ic: 'addride', a: pkName(10), b: 'Added to card • Today, ' + ago(105), v: 10 + FR(10), unit: 1, inv: 1 },
      ] },
    // Flower Garden · card 2: cash only, SAR 200 + SAR 40 bonus
    { id: 12, last4: '0012', name: 'JAYANT SHARMA', zone: 1, cash: 200, seedBonus: 40, rides: [], wallet: false, active: true,
      log: [{ ic: 'addcash', a: 'Top up', b: 'Added to balance • Today, ' + ago(80), v: 200, inv: 1 }] },
    // Flower Garden · card 3: rides only, 5-ride package
    { id: 13, last4: '0013', name: 'JAYANT SHARMA', zone: 1, cash: 0, rides: [mkPass('rides', 5 + FR(5))], wallet: false, active: true,
      log: [{ ic: 'addride', a: pkName(5), b: 'Added to card • Today, ' + ago(70), v: 5 + FR(5), unit: 1, inv: 1 }] },
    // Night Garden · cash only with bonus cash
    { id: 4, last4: '0004', name: 'JAYANT SHARMA', zone: 2, cash: 200, seedBonus: 40, rides: [], wallet: false, active: true,
      log: [{ ic: 'addcash', a: 'Top up', b: 'Added to balance • Today, ' + ago(90), v: 200, inv: 1 }] },
    { id: 5, last4: '0005', name: 'JAYANT SHARMA', zone: 2, cash: 300, seedBonus: 100, rides: [], wallet: false, active: true,
      log: [{ ic: 'addcash', a: 'Top up', b: 'Added to balance • Today, ' + ago(60), v: 300, inv: 1 }] },
    // Mystery Garden · cash only, no bonus
    { id: 6, last4: '0006', name: 'JAYANT SHARMA', zone: 3, cash: 250, rides: [], wallet: false, active: true,
      log: [{ ic: 'addcash', a: 'Top up', b: 'Added to balance • Today, ' + ago(45), v: 250, inv: 1 }] },
    // Wonder Garden · rides + cash, no offers (no free rides, no bonus cash)
    { id: 8, last4: '0008', name: 'JAYANT SHARMA', zone: 6, cash: 150, rides: [mkPass('rides', 8, 8, 1), mkPass('games', 5)], wallet: false, active: true,
      log: [
        { ic: 'addcash', a: 'Top up', b: 'Added to balance • Today, ' + ago(50), v: 150, inv: 1 },
        { ic: 'addride', a: pkName(5), b: 'Added to card • Today, ' + ago(55), v: 8, unit: 1, inv: 1 },
      ] }],
  inactive: [{ id: 9, last4: '0007', name: 'JAYANT SHARMA', zone: 1, cash: 85, rides: [mkPass('rides', 5, 6)], active: false,
    log: [
      { ic: 'ferris', a: 'Superfly', b: 'Payment • 12 Oct, 8:10 PM', v: -35 },
      { ic: 'ferris', a: 'Star Flyers', b: '1 ride used • 12 Oct, 7:42 PM', v: -1, unit: 1 },
      { ic: 'addcash', a: 'Top up', b: 'Added to balance • 12 Oct, 4:20 PM', v: 120, inv: 1 },
      { ic: 'addride', a: pkName(5), b: 'Added to card • 12 Oct, 4:15 PM', v: 6, unit: 1, inv: 1 },
    ] }],
  hasCards: USER_HAS, zc: -1, cur: 0, tab: 'active', screen: 'home', stack: [], draft: null, sheet: null, toast: '',
}));
// card numbers (last 4 digits) are random and never repeat: not inside the wallet, and not across new cards
const usedLast4 = new Set();
const newLast4 = () => { let n, t = 0; do { n = String(Math.floor(Math.random() * 10000)).padStart(4, '0'); } while (usedLast4.has(n) && ++t < 20000); usedLast4.add(n); return n; };
// the first 12 digits shown on the card face are random too, one set per card
const usedFront = new Set();
const frontOf = c => c.front || (c.front = (() => { let f; do { f = [0, 1, 2].map(() => String(Math.floor(Math.random() * 10000)).padStart(4, '0')).join(' '); } while (usedFront.has(f)); usedFront.add(f); return f; })());
const fresh = () => {
  if (typeof vpSync === 'function') vpSync();
  const s = fresh0(), all = [...s.cards, ...s.inactive];
  usedLast4.clear(); all.forEach(c => { c.last4 = newLast4(); });
  all.forEach(c => { if (withZ(c.zone, () => cashOnly())) { c.rides = []; c.log = c.log.filter(r => r.ic !== 'addride' && !r.unit); } });
  // Packages + Cash: rides only, as day packs (the first one is today's, the next one tomorrow's)
  all.forEach(c => { if (pkgAt(c.zone)) { c.rides = c.rides.filter(r => r.cat === 'rides').map((r, i) => mkRide(r.n, r.tot, i ? dayAt(i)[1] : 'today')); c.log = c.log.filter(r => !r.cat || r.cat === 'rides'); } });
  s.cards.forEach(c => {
    if (c.seedBonus && withZ(c.zone, () => bonusOn())) { c.bonus = c.seedBonus; c.log.splice(c.log.findIndex(r => r.ic === 'addcash') + 1, 0, { ic: 'bonus', a: 'Bonus cash', b: 'Added to balance • Today, ' + ago(60), v: c.seedBonus, inv: 1 }); }
    delete c.seedBonus;
    if (c.log.some(r => !r.unit && (r.ic === 'addcash' || r.ic === 'bonus'))) c.cash = c.log.filter(r => !r.unit && r.v).reduce((n, r) => n + r.v, 0);
  });
  return s;
};
let S = fresh();

const base = () => (S.tab === 'active' ? S.cards : S.inactive);
const list = () => (S.zc >= 0 ? base().filter(c => c.zone === S.zc) : base());
const cur = () => list()[S.cur] || S.cards[0];
// Phase V: a user can hold at most 3 cards per zone
const MAX_ZONE_CARDS = 3;
const zoneCount = z => (S.hasCards === false ? 0 : S.cards.filter(c => c.zone === z).length);
const zoneFull = z => zoneCount(z) >= MAX_ZONE_CARDS;
const firstOpenZone = () => { const i = ZONES.findIndex((_, k) => !zoneFull(k)); return i < 0 ? 0 : i; };
const cfOn = () => S.tab !== 'active' || S.zc >= 0;
const blank0 = () => ({ q5: 0, q10: 0, g5: 0, g10: 0, a5: 0, a10: 0, pcat: 'rides', day: OPT.ticket === 'yes' ? 0 : -1, amount: 0, tab: 'pkg', pm: 'apple', agree: true, newCard: false, zone: 0, logTab: cashOnly() ? 'cash' : 'pkg', vd: vdMode() });
const blank = () => { setDays(0); return blank0(); };
// slots 5 and 10 are the small and the large pack of each kind. Rides follow the event's free-ride setting; skill games and activities have their own sizes.
const PKC = { games: { 5: { n: 5, p: 75, w: 100, pct: 25 }, 10: { n: 10, p: 120, w: 200, pct: 40 } }, acts: { 5: { n: 3, p: 90, w: 120, pct: 25 }, 10: { n: 5, p: 140, w: 200, pct: 30 } } };
const qkey = (cat, k) => (cat === 'rides' ? 'q' : cat === 'games' ? 'g' : 'a') + k;
const pkC = (cat, k) => { if (cat === 'rides') return pk()[k]; const o = PKC[cat][k], c = PCAT[cat]; return Object.assign({ t: o.n + ' ' + c.many, short: o.n + ' ' + c.many }, o); };
const items = d => { const o = []; PCATS.forEach(cat => [10, 5].forEach(k => { const q = d[qkey(cat, k)] || 0; if (q) o.push({ cat, k, q, P: pkC(cat, k) }); })); return o; };
const lines = d => items(d).map(i => [i.cat === 'rides' && FR(i.k) ? (i.q > 1 ? i.q + ' × ' : '') + pkName(i.k) : (i.cat === 'rides' ? i.q * i.k + ' rides' : i.q * i.P.n + ' ' + PCAT[i.cat].many), i.q * i.P.p, i.q * i.P.w, i.q * i.P.n, i.cat]);
const andList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
// "10 rides + 1 free ride and 5 skill games" or "10 rides"
const giveText = d => andList(items(d).map(i => i.cat === 'rides' && FR(i.k) ? i.q * i.k + ' rides + ' + freeTxt(i.q * FR(i.k)) : i.q * (i.cat === 'rides' ? i.k : i.P.n) + ' ' + PCAT[i.cat].many));
// compact basket summary for the footer: "2 × (5+1) rides + 1 × 5 skill games"
const basketText = d => items(d).map(i => i.q + ' × ' + (i.cat === 'rides' && FR(i.k) ? '(' + i.k + '+' + FR(i.k) + ') rides' : (i.cat === 'rides' ? i.k : i.P.n) + ' ' + PCAT[i.cat].many)).join(' + ');
const PKNAME = (d, k) => pkName(k);
const rSummary = d => {
  const P = pk(d.vd), sar = n => '<span class="sar">' + ic('sar', 14) + n + '</span>';
  const rows = items(d).map(i => '<div class="vs-r"><span>' + i.q + ' × ' + (i.cat === 'rides' ? pkName(i.k) : i.P.t) + '</span>' + sar(i.q * i.P.p) + '</div>').join('');
  return '<div class="vsum' + (d.sumAnim ? ' enter' : '') + '"><div class="vs-h" role="button" tabindex="0" data-act="rsum" aria-expanded="true" aria-label="Close order summary"><b>Order summary</b>' + ic('close', 20) + '</div><div class="vs-d">' + (dPkg(d) ? ic('cal', 16) : CLOCK16) + dayLbl(d) + '</div>' + rows
    + (freeCt(d) > 0 ? '<div class="pk-bonus">' + ic('gift', 20) + '<span>Bonus: +' + freeCt(d) + ' Free Amazonia Awakens ' + (freeCt(d) > 1 ? 'Rides' : 'Ride') + '</span></div>' : '')
    + '<div class="vs-t"><span>Total</span>' + sar(price(d)) + '</div></div>';
};
function rToggleSummary(force) {
  const d = S.draft; if (!d) return;
  const open = typeof force === 'boolean' ? force : !d.sumOpen;
  if (open === !!d.sumOpen || d.sumBusy) return;
  if (open) { d.sumOpen = true; d.sumAnim = true; draw(); d.sumAnim = false; return; }
  const p = document.querySelector('#screen .vsum'), sc = document.querySelector('#screen .vscrim');
  if (!p) { d.sumOpen = false; draw(); return; }
  d.sumBusy = true; p.classList.add('leave'); if (sc) sc.classList.add('leave');
  setTimeout(() => { d.sumBusy = false; d.sumOpen = false; draw(); }, 180);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.screen === 'rides' && S.draft && S.draft.sumOpen) rToggleSummary(false); });
// Bonus cash on a top-up: only on exactly SAR 100 (+10), 200 (+40) and 300 (+100)
const bonusFor = a => !bonusOn() ? 0 : a === 300 ? 100 : a === 200 ? 40 : a === 100 ? 10 : 0;
const BTIERS = [100, 200, 300];
const btList = (sep = ', ', last = ' or ') => BTIERS.map(n => 'SAR ' + n).slice(0, -1).join(sep) + last + 'SAR ' + BTIERS[BTIERS.length - 1];
const bonusLeft = c => Math.min(c.bonus || 0, c.cash);
const price = d => lines(d).reduce((n, l) => n + l[1], 0) + (d.tab === 'cash' ? d.amount : 0);
const saved = d => lines(d).reduce((n, l) => n + l[2] - l[1], 0);
const rideCount = d => lines(d).reduce((n, l) => n + l[3], 0);
const dayLbl = d => (!dPkg(d) ? 'Starts on your first scan. Then 24 hours.' : d.day < 0 ? 'Choose a day' : `${DAYS[d.day][0]}, ${DAYS[d.day][1]}`);
const zoneOf = d => ZONES[d.newCard ? d.zone : cur().zone][0];

// ---------- small renderers ----------
// 24px slot showing the supplied ride / cash icon (artwork is 48px with built-in padding)
const ordIc = (cash, cat) => `<span class="ordic2">${ic(cash ? 'addcash' : (cat && PCAT[cat] ? PCAT[cat].ic : 'addride'), 24)}</span>`;
const sarn = (n, px = 12) => `<span class="sar">${ic('sar', px)}${n}</span>`;
const fmt = n => Number(n).toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const card = (c, cls = 'big') => `<div class="card ${cls}${ZONE_ART[c.zone] ? ' art' : ''}${c.active === false ? ' off' : ''}">${cls.includes('dk') ? '' : `<img src="${zoneArt(c.zone)}" alt="">`}
  ${cls.includes('dk') ? '' : `<div class="cover"><div class="nm">${c.name}</div><div class="num">${frontOf(c)} ${c.last4}</div></div>`}${cls.includes('dk') || c.active === false ? '' : '<span class="cqr" aria-hidden="true"></span>'}${c.active === false ? '<span class="inact">Inactive</span>' : ''}</div>`;
// bottom bar numbers on All cards: rides only where the zone offers rides
const acStats = c => (ZC[c.zone] && ZC[c.zone].mode === 'cash' ? '' : '<span><small>' + (pkgAt(c.zone) ? 'Rides' : 'Passes') + '</small><b>' + (pkgAt(c.zone) ? totalRides(c) : livePasses(c).length) + '</b></span>') + '<span><small>Cash</small><b>' + sarn(c.cash, 14) + '</b></span>';
const bi = (name, act, extra = '', cls = '') => `<button class="bi ${cls}" data-act="${act}" ${extra} aria-label="${name}">${ic(name, 20)}</button>`;
function hdr({ lead, title, sub, ctr, trail, two, trailAct, center, trailHtml, left, swap }) {
  const l = lead ? bi(lead === 'close' ? 'close' : 'back', lead === 'close' ? 'close' : 'back') : '<span class="sp"></span>';
  const t = trailHtml || (trail ? bi('close', trailAct || 'close') : '<span class="sp"></span>');
  const mid = two ? `<div class="mid${center ? ' c2' : ''}"><div class="ttl2">${title}</div><div class="sub${swap ? ' swap' : ''}">${sub}</div></div>` : `<div class="mid ctr${left ? ' lft' : ''}"><div class="ttl">${title || ''}</div></div>`;
  return `<div class="hdr"><div class="nav"><div class="c"><div class="lead">${l}</div>${mid}<div class="act">${t}</div></div></div></div>`;
}
// 'Force time' is a Packages + Cash demo switch, so it only moves the clock while that setup is on screen
const forced = () => (isPkg() ? OPT.time : 'normal');
const nowClock = () => forced() === 'late' ? '11:15' : forced() === 'expired' ? '11:50' : new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/ ?[AP]M$/i, '');
setInterval(() => { if (S.clock) return; const t = nowClock(); document.querySelectorAll('.status .t, .vl-time').forEach(e => { if (e.textContent !== t) e.textContent = t; }); }, 10000);
const status = () => `<div class="island"></div><div class="status"><div class="t">${S.clock || nowClock()}</div><div class="lv">
  <span class="i" style="width:19px;height:12px">${ICONS.cell}</span><span class="i" style="width:17px;height:12px">${ICONS.wifi}</span>
  <span class="bat"><i></i></span></div></div><div class="home-bar"></div>`;
const zig = () => '<div class="zig"><i></i></div>';
const dockBtn = (label, act, { dis = false, icon = '' } = {}) => `<button class="btn" data-act="${act}" ${dis ? 'disabled' : ''}>${icon}${label}</button>`;
const logRow = (r, last) => `<div class="li-row${r.rf ? ' rf' : ''}" ${r.rf ? `role="button" tabindex="0" data-act="refund" data-rid="${r.rid}" aria-label="${r.a}. Refund status"` : ''}><div class="ibox"><img class="actic" src="assets/ic-${r.v > 0 ? 'in' : 'out'}.png" alt=""></div>
  <div class="rowtxt"><b>${r.a}</b><small>${r.b}</small></div>
  <div class="amt ${r.v > 0 ? 'pos' : 'neg'}"><div class="l">${r.v > 0 ? '+' : '-'}${r.unit ? ` ${Math.abs(r.v)} ${r.cat && PCAT[r.cat] ? (Math.abs(r.v) === 1 ? PCAT[r.cat].one : PCAT[r.cat].many) : (Math.abs(r.v) === 1 ? 'ride' : 'rides')}` : ` ${ic('sar', 12)}${fmt(Math.abs(r.v))}`}</div>${r.inv ? '<a>View invoice</a>' : ''}</div></div>${last ? '' : '<div class="divider"></div>'}`;

function qrSvg(seed) {
  let s = seed, r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, out = '';
  const N = 25, inF = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
  const c0 = (N - 1) / 2, dot = (x, y) => `<circle cx="${x + .5}" cy="${y + .5}" r=".5" style="--d:${Math.round(Math.hypot(x - c0, y - c0) * 26)}ms"/>`;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!inF(x, y) && r() > .46) out += dot(x, y);
  const finder = (ox, oy) => { let o = ''; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) { const d = Math.max(Math.abs(x - 3), Math.abs(y - 3)); if (d === 3 || d <= 1) o += dot(ox + x, oy + y); } return o; };
  return `<svg viewBox="0 0 ${N} ${N}" fill="#000">${out}${finder(0, 0)}${finder(N - 7, 0)}${finder(0, N - 7)}</svg>`;
}
// One segment per ride in the package; filled segments = rides still available.
const rbar = (left, tot) => `<div class="rbar">${Array.from({ length: Math.max(tot, 1) }, (_, i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('')}</div>`;
const ridesTot = c => c.rides.reduce((n, r) => n + (r.tot || r.n), 0);


// ---------- Home: content below the banners (Figma Homepage 2068:283120) ----------
const EVENTS = [
  { img: 'event-1', date: 'Event · 14 Aug', t: 'Angham: Jeddah Season Live Concert', city: 'Jeddah, Saudi Arabia', p: '210.75', w: '252', off: '20% off' },
  { img: 'event-2', date: 'Event · 5 Nov', t: 'Chris Brown & Usher Tribute Night', city: 'Riyadh, Saudi Arabia', p: '150.00', w: '180', off: '17% off' },
  { img: 'event-3', date: 'Event · ' + dayAt(12)[1], t: 'BLVD World: Explore New Worlds', city: 'Riyadh, Saudi Arabia', p: '210.75', w: '252', off: '20% off' },
  { img: 'event-4', date: 'Event · 6 Jul - 23 Aug', t: 'EWC Weekly All Access 2026', city: 'Riyadh, Saudi Arabia', p: '95.00', w: '120', off: '21% off' },
  { img: 'event-5', date: 'Match · 3 Mar', t: 'Matchday: AlUla SC vs Al Orouba', city: 'AlUla, Saudi Arabia', p: '60.00', w: '75', off: '20% off' },
];
const HX = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const CATS = [   // as in the live app (Dec 2026)
  ['Sports', HX('<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4m-3 3h6m-5-3h4"/>')],
  ['Theater', HX('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M6.8 9.5c.6.6 1.6.6 2.2 0M15 9.5c.6.6 1.6.6 2.2 0M6.5 15c1-.9 2.5-.9 3.5 0M14 14.5c1 .9 2.5.9 3.5 0"/>')],
  ['Experiences', HX('<path d="m3 12 9-9h8a1 1 0 0 1 1 1v8l-9 9z"/><circle cx="16.5" cy="7.5" r="1.2"/>')],
  ['Music', HX('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>')],
  ['Flights', HX('<path d="M10 14 3 11l1-2 8 1 5-5a2 2 0 0 1 3 3l-5 5 1 8-2 1-3-7-3 3-2-1z"/>')],
  ['Hotels', HX('<rect x="5" y="5" width="14" height="15" rx="1"/><path d="M9 9h2m2 0h2M9 13h2m2 0h2M10 20v-3h4v3"/>')],
  ['Auctions', HX('<path d="m12.5 4.5 5 5M10.5 6.5l5 5M13 9l-6 6M3 20h10M5 17h6"/><path d="M19.5 15v4m-2-2h4" stroke="var(--content-brand-5)"/>')],
  ['More', HX('<circle cx="6" cy="6" r=".8"/><circle cx="12" cy="6" r=".8"/><circle cx="18" cy="6" r=".8"/><circle cx="6" cy="12" r=".8"/><circle cx="12" cy="12" r=".8"/><circle cx="18" cy="12" r=".8"/><circle cx="6" cy="18" r=".8"/><circle cx="12" cy="18" r=".8"/><circle cx="18" cy="18" r=".8"/>')],
];
const MAIN = [['MOS', 1], ['RS25', 2], ['RSL', 3], ['MOC', 4]];
// Search bar under the categories; once scrolled past, it sticks in the header (bindDiscover)
// The placeholder rolls through what people can search for (first term repeated so the loop is seamless; css/styles.css hsRot)
const HS_TERMS = ['concerts', 'football', 'hotels', 'flights', 'Riyadh Season', 'experiences'];
const HS_PH = () => `<span class="hs-ph" aria-label="Search webook.com">Search <span class="hs-rot" aria-hidden="true"><span>${HS_TERMS.concat(HS_TERMS[0]).map(t => `<b>${t}</b>`).join('')}</span></span></span>`;
const HSEARCH = () => `<div class="hsrch"><button class="hs-q" data-act="tabtoast" data-m="Search opens here">${ic('search', 20)}${HS_PH()}</button><i></i><button class="hs-ai" data-act="vhomeopen">${ic('tsparkle', 20)}<span>AI Mode</span></button></div>`;
const evCard = e => `<div class="hx-ev"><div class="hx-img" style="background-image:url(assets/${e.img}.png)"><button class="hx-heart" data-act="tabtoast" data-m="Saved to favourites" aria-label="Favourite">${ic('heart', 20)}</button></div>
  <small>${e.date}</small><b>${e.t}</b><small>${e.city}</small>
  <div class="hx-pr"><span>From</span>${ic('sar', 12)}<b>${e.p}</b><s>${e.w}</s><i>${e.off}</i></div></div>`;
const evSec = (title, list) => `<div class="hx-sec"><div class="hx-h"><span>${title}</span>${ic('chevR', 16)}</div><div class="hx-rail">${list.map(i => evCard(EVENTS[i])).join('')}</div></div>`;
// "Rides across N days": one card per day with its own segmented balance bar.
const ridesByDate = c => c.rides.map(r => { const st = rideSt(r, c); return st === r.st ? r : Object.assign({}, r, { st }); });

function homeBelow(here = '') {
  const sq = i => `<button class="hx-sq" data-act="tabtoast" data-m="Event details open here" style="background-image:url(assets/event-${i}.png)"></button>`;
  return `${here}
    <div class="hx-car"><div class="hx-big">${document.body.dataset.flow === 'upgrade' && document.body.dataset.sub === 'resell' ? '<button class="hx-b" data-act="rl_edphome" data-id="elissa" aria-label="Elissa &amp; Wael Jassar Concert. Open event" style="background-image:url(existing/assets/elissa.jpg)"></button><button hidden data-act="eedp" data-z="tn" aria-label="Chris Brown &amp; Usher Tribute Night (kept for the PDF captures in js/resale-setup.js)"></button>' : document.body.dataset.flow === 'upgrade' ? '<button class="hx-b" data-act="eedp" data-z="cs" aria-label="Counter-Strike 2. Open event" style="background-image:url(assets/cs2.webp)"></button>' : '<button class="hx-b" data-act="eedp" aria-label="Boulevard World. Open event" style="background-image:url(assets/ev-event.png)"></button>'}</div>
      <div class="hx-col">${document.body.dataset.flow === 'upgrade' && document.body.dataset.sub === 'resell' ? '<button class="hx-sq" data-act="rl_edphome" data-id="sixkings" aria-label="Six Kings Slam RS2026/2027. Open event" style="background-image:url(existing/assets/sixkings.jpg)"></button>' : '<button class="hx-sq" data-act="eedp" data-z="tn" aria-label="Chris Brown &amp; Usher Tribute Night. Open event" style="background-image:url(assets/event-2-dec.png)"></button>'}<button class="hx-sq" data-act="eedp" data-z="6" aria-label="Wonder Garden. Open event" style="background-image:url(assets/event-wonder.webp)"></button></div><div class="hx-col">${document.body.dataset.flow === 'upgrade' && document.body.dataset.sub === 'resell' ? '<button class="hx-sq" data-act="eedp" data-z="cs" aria-label="Counter-Strike 2. Open event" style="background-image:url(assets/cs2.webp)"></button>' : sq(4)}${sq(5)}</div></div>
    <div class="hx-cats">${CATS.map(([t, g]) => `<button class="hx-cat" data-act="tabtoast" data-m="${t}">${g}<b>${t}</b></button>`).join('')}</div>
    ${HSEARCH()}
    <div class="hx-main"><p>Never miss the main events</p><div>${MAIN.map(([t, g]) => `<button data-act="tabtoast" data-m="${t}"><img src="assets/main-${g}.png" alt=""><span>${t}</span></button>`).join('')}</div></div>
    ${evSec('Theater', [1, 0, 2])}${evSec('Sports', [4, 3, 2])}
    <div class="hx-sec"><div class="hx-h"><span>Find your experience</span>${ic('chevR', 16)}</div>
      <div class="hx-rail"><button class="hx-exp" data-act="tabtoast" data-m="Families friendly opens here"><img src="assets/exp-families.webp" alt="Families friendly"></button><button class="hx-exp" data-act="tabtoast" data-m="Hotels opens here"><img src="assets/exp-hotels.webp" alt="We book hotels. Book your room"></button></div></div>
    <img class="hx-artimg" src="assets/home-art.webp" alt="">
    <img class="hx-funimg" src="assets/home-fun.png" alt="We’re all about fun">
    <img class="hx-madeimg" src="assets/home-made.png" alt="Made with love in Riyadh. Copyright 2026 Webook.com. Version 1.0">`;
}
// "App exclusive offers" rail, used on My cards: bonus tiers (cash) or package offers (rides)
const m2Offers = (cashOffers, PV) => {
  const rail = cashOffers
    ? (bonusOn() ? [300, 200, 100] : []).map(a => `<button class="m2-oc" data-act="cash" data-v="${a}" aria-label="Add SAR ${a}, get SAR ${bonusFor(a)} bonus"><span class="k">Add cash</span><b>${ic('sar', 16)}${a}</b><span class="g">Get <em>${ic('sar', 14)}${bonusFor(a)} bonus</em></span></button>`).join('')
    : [10, 5].map(q => FR(q) ? `<button class="m2-oc" data-act="buy" data-q="${q}" aria-label="${vdName(q)}, ${q} rides plus ${freeTxt(FR(q))}, SAR ${PV[q].p}"><span class="k">${vdName(q)}</span><b>${ic('sar', 16)}${PV[q].p}</b><span class="g">Get ${q} <em>+ ${freeTxt(FR(q))}</em></span></button>` : `<button class="m2-oc" data-act="buy" data-q="${q}" aria-label="${q} rides, SAR ${PV[q].p}"><span class="k">${isPkg() ? 'Rides package' : 'Rides Play Pass'}</span><b>${ic('sar', 16)}${PV[q].p}</b><span class="g">Get <em>${q} rides</em></span></button>`).join('');
  return !rail ? '' : `<div class="m2o"><div class="m2o-h"><span class="t">${ic('gift', 24)}<b>App exclusive offers</b></span><button class="m2o-v" data-act="${cashOffers ? 'cash' : 'seeall'}">View all${ic('chevR', 16)}</button></div><div class="m2o-r">${rail}</div></div>`;
};
const CLOCK16 = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
const bxLine = () => OPT.bxp === 'soon' ? '<p class="bxn soon">' + CLOCK16 + '<span>Bonus cash expires in 1 hour, at ' + BXP + '</span></p>' : '<p class="bxn">' + CLOCK16 + '<span>Bonus cash expires at the end of the day</span></p>';
// My cards: one tabbed balance card (rides | cash) with its own offers and action
// one day card ("Today / Tomorrow", n / total rides left, progress bar); also used in the next-day sheet
const m2Live = r => r.st !== 'expired' && r.n > 0;
// active passes first (the one started first), then passes ready to start, then used and expired ones to the right
// Packages + Cash: earliest day first; used and expired days move to the right
const dateOrder = c => ridesByDate(c).slice().sort((a, b) => dayOff(a.date) - dayOff(b.date));
const m2Order = c => {
  if (pkgAt(c.zone)) { const d = dateOrder(c); return [...d.filter(m2Live), ...d.filter(r => !m2Live(r))]; }
  const o = ridesByDate(c), live = o.filter(m2Live); return [...live.filter(r => r.start).sort((x, y) => x.start - y.start), ...live.filter(r => !r.start), ...o.filter(r => !m2Live(r))];
};
// one visit day ("Today / Tomorrow / Thu, 3 Dec", n / total rides left, bar); a plain column, also used in the next-day sheet
const rpDay = (r, cur) => {
  const exp = r.st === 'expired', soon = r.st === 'soon' && !exp, used = !exp && r.n === 0, locked = m2Live(r) && !soon && !cur;
  const line = exp ? `<b>${r.n}</b> / ${r.tot} rides expired` : soon ? `<b class="warn">${r.n}</b> / ${r.tot} rides expiring soon` : used ? `<b>${r.tot}</b> / ${r.tot} rides used` : `<b>${r.n}</b> / ${r.tot} rides left`;
  const w = locked || used ? 0 : Math.round(r.n / Math.max(r.tot, 1) * 100);
  return `<div class="rp-d${exp ? ' x' : ''}${used ? ' u' : ''}${soon ? ' w' : ''}${locked ? ' l' : ''}" data-k="${r.id}"><div class="rp-dn"><b>${dayName(r.date)}</b></div><div class="rp-dr">${line}</div><div class="rprog"><i style="width:${w}%"></i></div></div>`;
};
// Today's rides are used up and a later day has a pack: before paying, ask whether to start that pack
const nextPkg = c => {
  if (!c || c.active === false || !pkgAt(c.zone) || OPT.time === 'expired') return null;
  const live = r => r.n > 0 && rideSt(r, c) !== 'expired';
  if (c.rides.some(r => r.date === 'today' && live(r)) || c.rides.some(r => r.act && live(r))) return null;
  return dateOrder(c).find(r => r.date !== 'today' && live(r)) || null;
};
const nextWhen = r => (dayOff(r.date) === 1 ? 'tomorrow' : r.date);
// one Play Pass: kind, "n / total left", and its state (Ready to start, time left, All used, Expired)
const m2Day = r => {
  const exp = r.st === 'expired', soon = r.st === 'soon' && !exp, used = !exp && r.n === 0, ready = !exp && !used && !r.start, cat = PCAT[r.cat];
  const line = exp ? `<b>${r.n}</b> / ${r.tot} expired` : soon ? `<b class="warn">${r.n}</b> / ${r.tot} left` : used ? `<b>${r.tot}</b> / ${r.tot} used` : `<b>${r.n}</b> / ${r.tot} left`;
  const sub = exp ? 'Expired' : used ? 'All used' : ready ? 'Ready to start' : (soon ? 'Ending soon · ' : '') + (r.start ? fmtLeft(passLeftMs(r)) + ' left' : '');
  const w = ready || used ? 0 : Math.round(r.n / Math.max(r.tot, 1) * 100);
  return `<div class="m2-d${exp ? ' x' : ''}${used ? ' u' : ''}${soon ? ' w' : ''}${ready ? ' l' : ''}${!exp && !used && !soon && r.start ? ' act' : ''}" data-k="${r.id}" data-act="passes" data-c="${r.cat}" role="button" tabindex="0" aria-label="${cat.label}. ${r.n} of ${r.tot} left. Open passes and history"><div class="m2-dn">${ic(cat.ic, 20)}<small>${cat.label}</small></div><div class="m2-dr">${line}</div><div class="rprog"><i style="width:${w}%"></i></div></div>`;
};
// Phase 7 pass layouts (OPT.pass): A rows (one per kind), B tiles (three side by side), C rail (swipe through every pass)
const kindPass = (c, k) => { const ps = m2Order(c).filter(r => r.cat === k); return { ps, p: ps[0], more: ps.filter(r => m2Live(r) && r !== ps[0]).length }; };
const m2Kind = (c, k, compact) => {
  const { p, more } = kindPass(c, k), cat = PCAT[k];
  const exp = p.st === 'expired', soon = p.st === 'soon' && !exp, used = !exp && p.n === 0, ready = !exp && !used && !p.start;
  const line = compact ? `<b${soon ? ' class="warn"' : ''}>${p.n}</b> / ${p.tot} ${exp ? 'expired' : used ? 'used' : 'left'}` : exp ? `<b>${p.n}</b> / ${p.tot} ${cat.many} expired` : used ? `<b>${p.tot}</b> / ${p.tot} ${cat.many} used` : `<b${soon ? ' class="warn"' : ''}>${p.n}</b> / ${p.tot} ${cat.many} left`;
  const sub = exp ? 'Expired' : used ? 'All used' : ready ? (compact ? 'Ready' : 'Ready to start') : (soon && !compact ? 'Ending soon · ' : '') + fmtLeft(passLeftMs(p)) + (compact ? '' : ' left');
  const w = ready || used ? 0 : Math.round(p.n / Math.max(p.tot, 1) * 100);
  const tag = more && !compact ? `<span class="tag" style="margin-left:auto">+${more} ready</span>` : '';
  return `<div class="m2-d${exp ? ' x' : ''}${used ? ' u' : ''}${soon ? ' w' : ''}${ready ? ' l' : ''}" data-k="${p.id}" data-act="passes" data-c="${k}" role="button" tabindex="0" aria-label="${cat.label}. ${p.n} of ${p.tot} left. ${sub}${more ? '. ' + more + ' more ready' : ''}. Open all"><div class="m2-dn">${ic(cat.ic, 16)}<b>${cat.label}</b>${tag}</div><div class="m2-dr">${line}</div><div class="m2-dr">${sub}${more && compact ? ' · +' + more : ''}</div><div class="rprog"><i style="width:${w}%"></i></div></div>`;
};
const passBody = c => {
  if (pkgAt(c.zone)) return `<div class="rp-days${c.rides.length === 1 ? ' one' : ''}">${m2Order(c).map((r, k) => rpDay(r, k === 0)).join('')}</div>`;
  const ui = OPT.pass || 'rows', kinds = PCATS.filter(k => c.rides.some(r => r.cat === k));
  if (ui === 'rail') return `<div class="m2-days${c.rides.length === 1 ? ' one' : c.rides.length === 2 ? ' two' : ''}">${m2Order(c).map(r => m2Day(r)).join('')}</div>`;
  return `<div class="m2-days ${ui === 'tiles' ? 'tiles' : 'stack'}">${kinds.map(k => m2Kind(c, k, ui === 'tiles')).join('')}</div>`;
};
// When the current package is used up or expires, the next one slides to the left and its bar turns green.
// Plays on page load, and when coming back from Show QR to pay, by comparing with the order the user saw last.
function m2Anim() {
  const c = S.screen === 'home' ? cur() : null, byDay = !!c && pkgAt(c.zone);
  if (!c || (!byDay && OPT.pass !== 'rail')) return;
  const wrap = document.querySelector(byDay ? '.rp-days' : '.m2-days'); if (!wrap) return;
  const days = [...wrap.querySelectorAll(byDay ? '.rp-d' : '.m2-d')], now = days.map(d => d.dataset.k), snap = (S.m2snap = S.m2snap || {});
  const before = snap[c.id] || (byDay ? dateOrder(c) : m2Order(c)).map(r => String(r.id));
  snap[c.id] = now.slice();
  if (ccReduce() || days.length < 2 || before.length !== now.length || before.join('|') === now.join('|')) return;
  const stride = days[1].offsetLeft - days[0].offsetLeft, E = 'cubic-bezier(.2,.8,.2,1)', D = 350;
  days.forEach((d, ni) => {
    const oi = before.indexOf(d.dataset.k); if (oi < 0 || oi === ni) return;
    d.style.zIndex = ni === 0 ? 2 : 1;
    d.animate([{ transform: 'translateX(' + (oi - ni) * stride + 'px)' }, { transform: 'translateX(0)' }], { duration: 750, delay: D, easing: E, fill: 'backwards' });
    const bar = d.querySelector('.rprog i'), nm = d.querySelector('.m2-dn, .rp-dn'), tx = d.querySelector('.m2-dr, .rp-dr');
    if (ni < oi) {   // moves left: becomes the current package, the bar fills green
      const w = bar.style.width;
      bar.animate([{ width: '0%', backgroundColor: 'var(--content-positive)' }, { width: w, backgroundColor: 'var(--content-positive)' }], { duration: 650, delay: D + 450, easing: E, fill: 'backwards' });
      nm.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 450, delay: D + 300, fill: 'backwards' });
    } else {          // moves right: used or expired, fades to the dim style
      [nm, tx].forEach(e => e.animate([{ color: e === tx ? 'var(--content-secondary)' : 'var(--content-primary)' }, { color: getComputedStyle(e).color }], { duration: 500, delay: D, fill: 'backwards' }));
      d.animate([{ opacity: 1 }, { opacity: .55, offset: .5 }, { opacity: 1 }], { duration: 750, delay: D });
    }
  });
}
// a card someone shares with you stays theirs: you can spend its balance, but only the owner adds cash or rides.
// A card that was sent to you with a ticket is yours (ownership moved), so you can top it up.
const spendOnly = c => !!(c && c.shared);
const noAdd = () => spendOnly(cur()) && (toast('Only the owner can add', 'You can spend what is on this shared card.'), true);
const mc2 = (c, n, PV, cashLbl) => {
  const off = c.active === false, tab = S.mcTab === 'cash' || cashOnly() ? 'cash' : 'rides', full = c.cash >= LIM(), bn = Math.min(c.bonus || 0, c.cash), paid = c.cash - bn;
  const lp = livePasses(c), na = lp.filter(r => r.start).length, nr = lp.length - na, np = lp.length, pkg = pkgAt(c.zone);
  const nd = pkg ? new Set(c.rides.map(r => r.date)).size : 0, rl = !pkg ? PASS_NAME + 'es' : nd > 1 ? 'Rides balance (' + nd + ' days)' : 'Rides balance';
  const LOCK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const SH = `<svg class="m2-sh ${tab === 'cash' ? 'f' : ''}" width="230" height="62" viewBox="0 0 230 62" aria-hidden="true"><path d="M0 62V24Q0 0 24 0H147C157 0 163 4 168 12L195 51C201 59 211 62 230 62Z" fill="var(--bg-secondary)"/></svg>`;
  const T = (k, lbl, big) => `<button class="m2-tab ${k}${tab === k ? ' on' : ''}" data-act="mctab" data-t="${k}" role="tab" aria-selected="${tab === k}"><span class="lbl">${lbl}</span><span class="big">${big}</span></button>`;
  const day = m2Day;
  // The Add button is a pink bar at the bottom of the balance box
  const addBtn = (cls, kind) => {
    if (off) return '';
    if (spendOnly(c)) return '';   // the spend-only note sits below the balance box (spoNote)
    const cash = kind === 'cash', label = cash ? 'Add cash' : isPkg() ? 'Add rides package' : 'Add ' + PASS_NAME, dis = off || (cash && full);
    if (dis) return `<button class="${cls} dis" ${off ? 'disabled' : 'data-act="toast" data-m="Card limit reached" data-s="This card can hold up to SAR ' + LIM() + '." data-tone="err"'} aria-disabled="true">${ic('plus', 16)}<span>${label}</span></button>`;
    return `<button class="${cls}" data-act="${cash ? 'cash' : 'seeall'}">${ic('plus', 16)}<span>${label}</span></button>`;
  };
  const addCta = cls => addBtn(cls, tab === 'cash' ? 'cash' : 'rides');
  const spoNote = !off && spendOnly(c) ? '<p class="spo-n spo-out">' + LOCK + '<span>Spend only. Only ' + String(c.shared.by).split(' ')[0] + ' can add ' + (cashOnly() ? 'cash' : 'cash or ' + (isPkg() ? 'rides' : 'passes')) + ' to this card.</span></p>' : '';
  const empty = (t, p, lk = '') => `<div class="m2-empty"><div><b>${t}</b>${p && !off && !spendOnly(c) ? `<p>${p}</p>` : ''}</div>${off ? '' : lk}</div>`;
  let body;
  if (tab === 'rides') {
    const days = c.rides.length ? passBody(c) : '';
    body = `<div class="m2-row">${c.rides.length ? days : (pkg ? empty(spendOnly(c) ? 'No rides on this card.' : 'No packages yet.', 'Packages cost less than paying per ride.') : empty(spendOnly(c) ? 'No ' + PASS_NAME + 'es on this card.' : 'No ' + PASS_NAME + 'es yet.', 'Passes cost less than paying each time.'))}</div>`;
  } else if (c.cash > 0) {
    body = `<div class="m2-row"><div class="m2-cl"><div class="m2-sum"><div><small>Cash</small><b>${ic('sar', 16)}${paid}</b></div>${bonusOn() ? `<div><small>Bonus</small><b>${ic('sar', 16)}${bn}</b></div>` : ''}</div></div></div>${bonusOn() && bn > 0 ? bxLine() : ''}`;
  } else {
    const spent = (c.log || []).some(r => /top ?up|bonus cash/i.test(r.a || ''));
    body = `<div class="m2-row">${empty(spent ? 'No cash left.' : spendOnly(c) ? 'No cash on this card.' : 'No cash added yet.', 'Add up to SAR ' + LIM() + ' to your card.')}</div>`;
  }
  const offersSec = off || spendOnly(c) ? '' : m2Offers(tab === 'cash', PV);
  if (cashOnly()) {
    // Cash only (Figma 2494:568461): one "Cash balance" tab, Add cash pill on the right, Added so far - Spent -> Remaining
    const sar = (n, z, cls) => '<span class="' + (cls || 'c2-v') + '">' + ic('sar', z) + '<b>' + n + '</b></span>';
    const stat = (l, v) => '<div class="c2-st"><small>' + l + '</small>' + sar(v, 14) + '</div>';
    const inner = c.cash > 0
      ? '<div class="c2-row"><div class="c2-l">' + stat('Cash', paid) + (bonusOn() ? stat('Bonus', bn) : '') + '</div></div>' + (bonusOn() && bn > 0 ? bxLine() : '')
      : '<div class="m2-row">' + empty((c.log || []).some(r => /top ?up|bonus cash/i.test(r.a || '')) ? 'No cash left.' : spendOnly(c) ? 'No cash on this card.' : 'No cash added yet.', 'Add up to SAR ' + LIM() + ' to your card.') + '</div>';
    return '<div class="c2 ab-below"><div class="c2-top"><svg class="c2-sh" width="227" height="62" viewBox="0 0 227 62" aria-hidden="true"><path d="M0 60V24A24 24 0 0 1 24 0H149A24 24 0 0 1 173 24V60Z" fill="var(--bg-secondary)"/><path transform="translate(147 0)" d="M0 0H4.62A24 24 0 0 1 25.02 11.39L47.98 48.61A24 24 0 0 0 68.38 60H80V62H0Z" fill="var(--bg-secondary)"/></svg><div class="c2-tab"><small>Cash balance</small><span class="c2-big">' + ic('sar', 16) + '<b>' + c.cash + '</b></span></div></div><div class="c2-box"><div class="c2-in">' + inner + addCta('ab-bar ab-pink ab-box') + '</div></div></div>' + spoNote + offersSec;
  }
  return `<div class="m2 ab-below${cashOnly() ? ' co' : ''}${S.mcAnim ? ' go-' + S.mcAnim : ''}"><div class="m2-tabs" role="tablist">${cashOnly() ? '' : SH + T('rides', rl, pkg ? `<b>${n}</b><em>rides</em>` : `<b>${np}</b><em>${np === 1 ? 'pass' : 'passes'}</em>`)}${cashOnly() ? '<div class="m2-ct"><span class="lbl">Cash balance</span><span class="big">' + ic('sar', 16) + '<b>' + c.cash + '</b></span></div>' : T('cash', 'Cash balance', `${ic('sar', 16)}<b>${c.cash}</b>`)}</div><div class="m2-box ${tab === 'rides' ? 'r' : 'c'}"><div class="m2-in">${body}${addCta('ab-bar ab-pink ab-box')}</div></div></div>${spoNote}${offersSec}`;
};

// Packages + Cash "Add rides package" page: pick the visit day, then a package. Rides work on that day until 11:00 PM.
// A day with no packages on sale (S.noPkgDay) shows the empty state with a way to another day.
function ridesByDayScreen(d) {
  const P = pk(d.vd), noDay = d.day < 0, na = !noDay && !!S.noPkgDay && !!DAYS[d.day] && DAYS[d.day][1] === S.noPkgDay, sel = rideCount(d) > 0 && !na, pkgs = d.q5 + d.q10;
  const nextI = na ? (d.day + 1 < DAYS.length ? d.day + 1 : d.day - 1) : -1;
  const noPkg = na ? `<div class="vsec">Choose your package</div><div class="nopk" role="status"><div class="npi">${ic('cal', 28)}</div><h3>No packages on ${DAYS[d.day][0]}, ${DAYS[d.day][1]}</h3><p>We’re not selling ride packages for this day. Pick another day to see what’s available.</p><div class="npb"><button class="btn" data-act="day" data-i="${nextI}">Go to ${DAYS[nextI][0]}, ${DAYS[nextI][1]}</button><button class="btn sec" data-act="calopen">Choose another day</button></div></div>` : '';
  const sameDay = !d.newCard && d.vd && !noDay && cur().rides.some(r => r.date === dayDate(d.day));
  const basket = [[d.q5, 5], [d.q10, 10]].filter(([q]) => q).map(([q, k]) => (FR(k) ? `${q} × ${pkName(k)}` : `${q} × ${k} rides`)).join(' + ');   // names the pack in full
  const opt = q => `<div class="tix" data-act="info" data-q="${q}" data-c="rides" role="button" tabindex="0" aria-label="${P[q].short} package details"><div class="th"><video src="assets/video/thumb-${q === 5 ? 5 : 10}.mp4" poster="assets/${q === 5 ? 'iron-gwazi' : 'steel-vengeance'}.webp" autoplay muted loop playsinline preload="metadata"></video></div>
    <div class="ct">${q === 10 ? `<span class="best"><svg viewBox="0 0 12 12"><path d="M6 .6l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 8.7 2.7 10.6l.8-3.7L.7 4.4 4.4 4z" fill="currentColor"/></svg>BEST VALUE</span>` : ''}
      <div class="sub"><button class="fx" data-act="info" data-q="${q}" data-c="rides" aria-label="Package details">${FR(q) ? pkName(q) : P[q].short}${ic('info', 20)}</button>
        <div class="vd">${FR(q) ? 'Digital card · Use instantly' : (P[q].s ? P[q].s + ' · ' : '') + 'Digital card'}</div>
        ${FR(q) ? `<span class="gift">${ic('gift', 16)}${FR(q) > 1 ? FR(q) + ' free Amazonia Awakens rides' : 'Free Amazonia Awakens ride'}</span>` : `<span class="tag">${ic('percent', 12)}Save ${P[q].pct}%</span>`}</div>
      <div class="qp"><div class="step ${d['q' + q] ? '' : 'z'}" data-act="noop"><button class="bi s" data-act="dec" data-q="${q}" data-c="rides" ${d['q' + q] ? '' : 'disabled'}>${ic('minus', 20)}</button><span>${d['q' + q]}</span><button class="bi s" data-act="inc" data-q="${q}" data-c="rides" ${pkgs >= MAX_PKGS ? 'disabled' : ''}>${ic('plus', 20)}</button></div>
        <div class="price"><div class="n">${ic('sar', 16)}${P[q].p}</div><div class="d"><em>Worth</em>${ic('sar', 8)}<span>${P[q].w}</span></div></div></div></div></div>`;
  return `${hdr({ lead: 'back', two: 1, title: d.newCard ? 'New Tap &amp; Play card' : 'Add rides package', sub: d.newCard ? zoneOf(d) : `Tap &amp; Play card (**** ${cur().last4})`, center: true })}
    <div class="body pb"><div style="padding:16px 0 0"><div class="h18" style="padding:0 20px">${d.newCard ? 'How would you like to top up?' : 'Which day will you visit?'}</div></div>
      ${d.newCard ? `<div style="padding:8px 20px 0"><div class="seg"><button class="on" data-act="tabpkg">Add package</button><button data-act="tabcash">Add cash balance</button></div></div><div class="h18" style="padding:20px 20px 0">Which day will you visit?</div>` : ''}
      ${daySel(d.day, 'day', 'calopen')}
      <div class="msgs">${OPT.time === 'late' && isTodayDay(d.day) ? `<div class="msg warn"><p>Only 1 h 29 m left to use these rides today. They expire at 11:00 PM.</p></div>` : ''}
        <div class="msg"><p>Rides can be used only on your selected day of visit.</p></div>
        ${sameDay ? `<div class="msg ok"><p>You already have rides on this day. New rides will be added to them.</p></div>` : ''}
        ${!d.newCard && d.vd && !noDay && !sameDay && cur().rides.length ? `<div class="msg ok"><p>This is a separate set of rides for ${DAYS[d.day][1]}.</p></div>` : ''}
        ${pkgs >= MAX_PKGS ? `<div class="msg warn"><p>Max ${MAX_PKGS} packages per day.</p></div>` : ''}</div>
      ${na ? noPkg : `${d.vd ? '<div class="vsec">Choose your package</div>' : '<div class="h18" style="padding:24px 20px 8px">How many rides?</div>'}<div class="vlist">${opt(10)}${opt(5)}</div>`}
      ${na ? '' : vGtkPkg(vFaqCtx())}</div>
    ${sel && d.sumOpen ? '<div class="vscrim' + (d.sumAnim ? ' enter' : '') + '" data-act="rsum" aria-hidden="true"></div>' : ''}
    <div class="dock tall rd">${sel && d.sumOpen ? rSummary(d) : ''}<div class="acc ${sel && freeCt(d) > 0 && !d.sumOpen ? 'has-perk' : ''}${sel && d.sumOpen ? ' open' : ''}" ${sel ? 'role="button" tabindex="0" data-act="rsum" aria-expanded="' + !!d.sumOpen + '" aria-label="Order summary"' : ''}>${sel ? (d.sumOpen ? `<span class="vbk">Order summary</span><span class="sp"></span><span class="tot">${ic('chevD', 16)}</span>` : `<span class="vbk">${dayLbl(d)} · ${basket}</span><span class="sp"></span><span class="tot"><span class="sar">${ic('sar', 16)}${price(d)}</span>${ic('chevD', 16)}</span>`) : `<span class="sec">${dayLbl(d)} · Select a package</span>`}</div>
      ${sel && freeCt(d) > 0 && !d.sumOpen ? `<div class="vperk"><span class="gift">${ic('gift', 16)}+${freeCt(d)} Free Amazonia Awakens ${freeCt(d) > 1 ? 'Rides' : 'Ride'}</span></div>` : ''}
      ${dockBtn(na ? 'No packages on this day' : sel && noDay ? 'Choose a day to continue' : 'Continue', 'continue', { dis: !(sel && !noDay) || na })}</div>`;
}

// ---------- screens ----------
const SCREENS = {
  home() {
    if (!list().length) {
      const filtered = cfOn();
      return `${hdr({ lead: 'back', title: 'My cards', left: 1, trailHtml: `<button class="bi cf-b" data-act="cfopen" aria-label="Filter cards">${ic('filter', 20)}${cfOn() ? '<i class="cf-dot"></i>' : ''}</button><button class="bi" data-act="addcard" aria-label="Add new card">${ic('cardAdd', 20)}</button>` })}
      <div class="body pb"><div class="nocards"><div class="nc-ic">${ic('cardAdd', 40)}</div><b>No cards found!</b><p>You don’t have any ${S.tab === 'active' ? 'active' : 'inactive'} cards${S.zc >= 0 ? ' for ' + ZONES[S.zc][0] : ''}.</p>${filtered ? `<button class="btn sm sec" data-act="cfclear">Clear filter</button>` : `<button class="btn sm" data-act="addcard">${ic('cardAdd', 16)}Add card</button>`}</div></div>`;
    }
    const c = cur(), n = totalRides(c), L = list(), vd = n > 0, P = pk(vd), inactive = c.active === false;
    const date = '';
    const PV = pk(true), multi = c.rides.length > 1;
    const offers = [10, 5].map(q => `<button class="pkc" data-act="buy" data-q="${q}" aria-label="${q} rides, SAR ${PV[q].p}"><span class="gf g1">${ic('gift', 30)}</span><span class="gf g2">${ic('gift', 40)}</span><span class="gf g3">${ic('gift', 20)}</span>
      <span class="pk-t"><small>${PV[q].s || 'Ride package'}</small><b>${FR(q) ? q + ' + <em>' + freeTxt(FR(q)) + '</em>' : q + ' rides'}</b></span>
      <span class="pk-p"><b>${ic('sar', 18)}${PV[q].p}</b><span class="worth"><i>Worth</i>${ic('sar', 10)}${PV[q].w}</span></span>
      <span class="pk-plus" aria-hidden="true">${ic('plus', 20)}</span></button>`).join('');
    const rows = (window.famLog ? famLog(c) : c.log).slice(0, 4);
    const multi2 = c.rides.length > 1, none = n === 0, cashLbl = 'Add cash';
    const content = inactive ? `
      ${mc2(c, n, PV, cashLbl)}
      <div class="sec-blk"><div class="msg warn"><p>This card is inactive. You can only view its balance and history.</p></div></div>
      ${rows.length ? `<div class="sec-blk" style="padding-bottom:8px"><div class="hd" style="margin-bottom:8px"><div class="h18">Recent activity</div><button class="link" data-act="sheet" data-a="activity">View all${ic('chevR', 16)}</button></div>${rows.map((r, i) => logRow(r, i === rows.length - 1)).join('')}</div>` : ''}
      <div class="zig vfaq-zig"><i></i></div><div class="sec-blk"><div class="h18" style="margin-bottom:16px">More actions</div><div class="moreacts">
        <button class="li-row" style="width:100%" data-act="sheet" data-a="faq"><div class="more-ic">${ic('info', 24)}</div><div class="rowtxt"><b>FAQs</b><small style="font-size:12px;line-height:16px">Answers about your card</small></div>${ic('chevR', 16)}</button>
        <div class="divider"></div>
        <button class="li-row lkd" style="width:100%" data-act="toast" data-m="Sharing is locked" data-s="Inactive cards can’t be shared." aria-disabled="true"><div class="more-ic"><img src="assets/share-card-icon.svg" width="24" height="24" alt=""></div><div class="rowtxt"><b>Share card</b><small style="font-size:12px;line-height:16px">Not available for inactive cards</small></div><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></button>
        <div class="divider"></div>
        <button class="li-row" style="width:100%" data-act="sheet" data-a="remove"><div class="more-ic neg">${ic('trash', 24)}</div><div class="rowtxt"><b>Remove card</b><small style="font-size:12px;line-height:16px">Remove this card from your account</small></div>${ic('chevR', 16)}</button></div></div>` : `
      ${mc2(c, n, PV, cashLbl)}
      ${c.shared ? `<button class="shb" data-act="fam" aria-label="Shared by ${c.shared.by}. Share card"><span class="shi"><img src="assets/share-card-icon.svg" width="28" height="28" alt=""></span><span class="sht"><b>Shared by</b><small>${c.shared.by}</small></span><span class="shav"><img class="fav" src="assets/avatar.webp" alt="">${window.famMeAv ? famMeAv() : ''}</span></button>` : ''}
      <div class="sec-blk"${c.shared ? ' hidden' : ''}><button class="shcard" data-act="fam" aria-label="Share card"><span class="shi"><img src="assets/share-card-icon.svg" width="28" height="28" alt=""></span><span class="sht"><b>Share card</b><small>${window.famSubCard ? famSubCard() : 'Let others pay with this card'}</small></span>${window.famAvs ? famAvs() : ''}<span class="shp">${window.famMore && famMore() ? '<b>+' + famMore() + '</b>' : ic('plus', 24)}</span></button>${c.wallet ? `<button class="wallet-row" data-act="wallet" aria-label="Added to Apple Wallet. Tap-to-pay access enabled"><div class="ic"><img src="assets/wallet-icon.png" alt=""><span class="ok">${ic('check', 14)}</span></div>
        <div class="tx"><b>Added to Apple Wallet</b><small>Tap-to-pay access enabled</small></div>${ic('chevR', 24)}</button>`
        : `<button class="wallet-img" data-act="wallet" aria-label="Add card to Apple Wallet"><img src="assets/wallet-banner.webp" alt="Enable tap-to-pay. Add to Apple Wallet"></button>`}</div>
      ${c.shared && !rows.length ? `<div class="sec-blk" style="padding-bottom:8px"><div class="hd" style="margin-bottom:8px"><div class="h18">Recent activity</div></div><div class="actempty"><svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="9" y="6" width="30" height="36" rx="3" stroke="var(--content-tertiary)" stroke-width="3.500"/><path d="M17 3v6M31 3v6M16 18h16M16 26h16M16 34h10" stroke="var(--content-tertiary)" stroke-width="3.500" stroke-linecap="round"/></svg><b>No transactions yet</b><small>You haven’t made any transactions using this shared card.</small></div></div>` : `<div class="sec-blk" style="padding-bottom:8px"><div class="hd" style="margin-bottom:8px"><div class="h18">Recent activity</div><button class="link" data-act="sheet" data-a="activity">View all${ic('chevR', 16)}</button></div>
        ${rows.map((r, i) => logRow(r, i === rows.length - 1)).join('')}</div>`}
      ${c.shared ? '' : `<div class="zig vfaq-zig"><i></i></div><div class="sec-blk"><div class="h18" style="margin-bottom:16px">More actions</div><div class="moreacts">
        <button class="li-row" style="width:100%" data-act="sheet" data-a="faq"><div class="more-ic">${ic('info', 24)}</div><div class="rowtxt"><b>FAQs</b><small style="font-size:12px;line-height:16px">Answers about your card</small></div>${ic('chevR', 16)}</button>
        <div class="divider"></div>
        <button class="li-row" style="width:100%" data-act="sheet" data-a="remove"><div class="more-ic neg">${ic('trash', 24)}</div><div class="rowtxt"><b>Remove card</b><small style="font-size:12px;line-height:16px">Remove this card from your account</small></div>${ic('chevR', 16)}</button></div></div>`}`;
    return `${hdr({ lead: 'back', two: 1, center: 1, title: ZONES[c.zone][0], sub: '<span class="sub-a">' + (n => n + (n === 1 ? ' card' : ' cards'))(ccOrder().length) + '</span><span class="sub-b">•••• ' + c.last4 + '</span>', swap: 1, trailHtml: `<button class="bi" data-act="addcard" aria-label="Add new card">${ic('cardAdd', 20)}</button>` })}
    <div class="body pb${inactive ? ' nodock' : ''}"><div class="pin"><div class="pinin"><div class="pc1">${card(c)}</div><div class="curve2">${CURVE}</div></div><div class="pinblur"><i></i><i></i><i></i><i></i><i></i></div></div><div class="topA"><div style="height:8px"></div>
      <div class="carousel${list().length < 2 ? ' nodots' : ''}" id="car"><div class="cr">${L.map((cd, i) => i !== S.cur ? '' : `<div class="cc${i === S.cur ? ' f' : ''}" data-i="${i}" style="${ccPos(i - S.cur)}">${card(cd, 'big')}${!inactive && !(c.cash === 0 && n === 0) ? '<button class="cqr-hit" data-act="qr" aria-label="Show QR to pay"></button>' : ''}</div>`).join('')}</div>${ccDots()}</div>

      </div><div class="panel"><div class="curve">${CURVE}</div><div class="pc">${content}</div></div></div>
    ${inactive ? '' : `<div class="dock">${dockBtn('Show QR to Pay', 'qr', { icon: ic('qr', 20), dis: c.cash === 0 && n === 0 })}</div>`}`;
  },
  rides() {
    const d = S.draft;
    if (dPkg(d)) return withZ(d.newCard && d.zone >= 0 ? d.zone : cur().zone, () => ridesByDayScreen(d));
    const flt = d.pflt || 'all', pkgs = items(d).reduce((n, i) => n + i.q, 0), sel = rideCount(d) > 0;
    const opt = (cat, q) => { const C = PCAT[cat], P = pkC(cat, q), fr = cat === 'rides' ? FR(q) : 0, cnt = d[qkey(cat, q)];
      return `<div class="tix" data-act="info" data-q="${q}" data-c="${cat}" role="button" tabindex="0" aria-label="${P.short} pass details"><div class="th"><video src="assets/video/thumb-${q === 5 ? 5 : 10}.mp4" poster="assets/${q === 5 ? 'iron-gwazi' : 'steel-vengeance'}.webp" autoplay muted loop playsinline preload="metadata"></video></div>
      <div class="ct">${q === 10 ? `<span class="best"><svg viewBox="0 0 12 12"><path d="M6 .6l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 8.7 2.7 10.6l.8-3.7L.7 4.4 4.4 4z" fill="currentColor"/></svg>BEST VALUE</span>` : ''}
        <div class="sub"><button class="fx" data-act="info" data-q="${q}" data-c="${cat}" aria-label="Pass details">${fr ? pkName(q) : P.short}${ic('info', 20)}</button>
          <div class="vd">${fr ? 'Digital card · Use instantly' : (cat === 'rides' && P.s ? P.s + ' · ' : '') + C.label + ' ' + PASS_NAME}</div>
          ${fr ? `<span class="gift">${ic('gift', 16)}${FR(q) > 1 ? FR(q) + ' free Amazonia Awakens rides' : 'Free Amazonia Awakens ride'}</span>` : `<span class="tag">${ic('percent', 12)}Save ${P.pct}%</span>`}</div>
        <div class="qp"><div class="step ${cnt ? '' : 'z'}" data-act="noop"><button class="bi s" data-act="dec" data-q="${q}" data-c="${cat}" ${cnt ? '' : 'disabled'}>${ic('minus', 20)}</button><span>${cnt}</span><button class="bi s" data-act="inc" data-q="${q}" data-c="${cat}" ${pkgs >= MAX_PKGS ? 'disabled' : ''}>${ic('plus', 20)}</button></div>
          <div class="price"><div class="n">${ic('sar', 16)}${P.p}</div><div class="d"><em>Worth</em>${ic('sar', 8)}<span>${P.w}</span></div></div></div></div></div>`; };
    const cnt = k => items(d).filter(i => i.cat === k).reduce((n, i) => n + i.q, 0);
    return `${hdr({ lead: 'back', two: 1, title: d.newCard ? 'New Tap &amp; Play card' : 'Add ' + PASS_NAME, sub: d.newCard ? zoneOf(d) : `Tap &amp; Play card (**** ${cur().last4})`, center: true })}
    <div class="body pb">${d.newCard ? `<div style="padding:16px 20px 0"><div class="seg"><button class="on" data-act="tabpkg">Add ${PASS_NAME}</button><button data-act="tabcash">Add cash balance</button></div></div>` : ''}
      <div class="vflt-sent"></div><div class="vflt vflt2" role="tablist" aria-label="Filter passes">${[['all', 'All']].concat(['rides', 'acts', 'games'].map(k => [k, PCAT[k].label + (cnt(k) ? ' (' + cnt(k) + ')' : '')])).map(([k, l]) => `<button class="${flt === k ? 'on' : ''}" role="tab" aria-selected="${flt === k}" data-act="pflt" data-c="${k}">${l}</button>`).join('')}</div>
      <div class="msgs">
                ${pkgs >= MAX_PKGS ? `<div class="msg warn"><p>Max ${MAX_PKGS} passes per order.</p></div>` : ''}</div>
      <div class="vlist">${(flt === 'all' ? PCATS : [flt]).map(c => opt(c, 10) + opt(c, 5)).join('')}</div>
      ${vGtkPkg(vFaqCtx())}</div>
    ${sel && d.sumOpen ? '<div class="vscrim' + (d.sumAnim ? ' enter' : '') + '" data-act="rsum" aria-hidden="true"></div>' : ''}
    <div class="dock tall rd">${sel && d.sumOpen ? rSummary(d) : ''}<div class="acc ${sel && freeCt(d) > 0 && !d.sumOpen ? 'has-perk' : ''}${sel && d.sumOpen ? ' open' : ''}" ${sel ? 'role="button" tabindex="0" data-act="rsum" aria-expanded="' + !!d.sumOpen + '" aria-label="Order summary"' : ''}>${sel ? (d.sumOpen ? `<span class="vbk">Order summary</span><span class="sp"></span><span class="tot">${ic('chevD', 16)}</span>` : `<span class="vbk">${basketText(d)}</span><span class="sp"></span><span class="tot"><span class="sar">${ic('sar', 16)}${price(d)}</span>${ic('chevD', 16)}</span>`) : `<span class="sec">Select a pass</span>`}</div>
      ${sel && freeCt(d) > 0 && !d.sumOpen ? `<div class="vperk"><span class="gift">${ic('gift', 16)}+${freeCt(d)} Free Amazonia Awakens ${freeCt(d) > 1 ? 'Rides' : 'Ride'}</span></div>` : ''}
      ${dockBtn('Continue', 'continue', { dis: !sel })}</div>`;
  },
  cash() {
    const d = S.draft, a = d.amount, room = LIM() - a, asNew = d.newCard, empty = a === 0;
    const row = (icon, t, s) => `<div class="li-row" style="padding:14px 0"><div class="ibox">${icon}</div><div class="rowtxt"><b>${t}</b><small style="font-size:12px;line-height:16px">${s}</small></div></div>`;
    return `${hdr({ lead: 'back', two: 1, title: asNew ? 'New Tap &amp; Play card' : 'Add cash balance', sub: asNew ? zoneOf(d) : `Tap &amp; Play card (**** ${cur().last4})` })}
    <div class="body pb">${asNew ? `<div class="h18" style="padding:16px 20px 8px">How would you like to top up?</div><div style="padding:0 20px"><div class="seg"><button data-act="tab">Add package</button><button class="on">Add cash balance</button></div></div>` : ''}
      <div class="cashbox"><div class="ic" style="color:var(--content-primary)">${ic('addcash', 32)}</div>
        <div class="h18" style="display:flex;align-items:center;gap:4px">Enter amount</div>
        <div class="amount ${empty ? 'empty' : ''}"><div class="inner">${ic('sar', 28)}<b>${a}</b></div>${empty ? '' : `<span class="pen">${ic('pencil', 20)}</span>`}</div>
        <div class="quick">${[50, 100, 500].map(v => `<button data-act="amt" data-v="${v}" ${v > room ? 'disabled' : ''}>+${ic('sar', 14)}${v}</button>`).join('')}${empty ? '' : '<button data-act="amt" data-v="clear">Clear</button>'}</div>
        ${room === 0 ? `<div class="msg warn" style="padding:0"><p>You can add only up to SAR ${LIM()}.</p></div>` : ''}</div>
    </div>
    <div class="dock">${dockBtn('Next', 'continue', { dis: !a })}</div>`;
  },
  pay() {
    const d = S.draft, pkg = dPkg(d), tot = price(d), sv = saved(d), cash = d.tab === 'cash';
    const day = pkg && DAYS[d.day] ? DAYS[d.day][1] : '', lateNote = pkg && OPT.time === 'late' && isTodayDay(d.day);
    const cardRef = d.newCard ? 'new' : cur().last4;
    const sumRow = (icon, t, sm, gift, p) => `<div class="vco"><div class="cl-ic">${ic(icon, 24)}</div><div class="cl-tx"><div>${t}</div><small>${sm}</small>${gift ? `<span class="cl-gift">${ic('gift', 14)}${gift}</span>` : ''}</div><div class="cl-pr"><span class="sar">${ic('sar', 14)}${p}</span></div></div>`;
    const bn = cash ? bonusFor(d.amount) : 0;
    const bnRow = `<div class="vco"><div class="cl-ic">${ic('gift', 24)}</div><div class="cl-tx"><div>Bonus cash</div><small>Free with your top-up · Expires today at ${BXP}</small></div><div class="cl-pr"><span class="sar bonusv">+${ic('sar', 14)}${bn}</span></div></div>`;
    const rows = cash ? [sumRow('addcash', 'Cash balance', 'Valid until 15 Dec', '', d.amount)].concat(bn ? [bnRow] : [])
      : lines(d).map(l => sumRow(PCAT[l[4]].ic, l[0], pkg ? `Valid on ${day} only` : `${PCAT[l[4]].label} ${PASS_NAME} · 24 hours from first scan`, l[4] === 'rides' && freeCt(d) > 0 ? 'Bonus: Amazonia Awakens' : '', l[1]));
    const chk = (t, s2) => `<li><span class="ck">${ic('check', 12)}</span><span><b>${t}</b>${s2 ? `<small>${s2}</small>` : ''}</span></li>`;
    const what = cash
      ? [chk(`SAR ${d.amount + bn} cash balance`, bn ? `Includes SAR ${bn} bonus cash. Bonus expires today at ${BXP}.` : ''), chk(d.newCard ? 'Added to your new Tap &amp; Play card' : `Added to your card •••• ${cardRef}`, 'Right after payment.'), chk('Valid until 15 Dec', 'When BLVD World ends.')]
      : [chk(`${giveText(d)}${freeCt(d) > 0 ? ' (Amazonia Awakens)' : ''}`, pkg ? 'On eligible rides' : 'Use each pass on its own kind: rides, skill games or activities'), chk(d.newCard ? 'Added to your new Tap &amp; Play card' : `Added to your card •••• ${cardRef}`, 'Right after payment. Show its QR at ' + (pkg ? 'each ride.' : 'the venue.')), pkg ? chk(`Valid only on ${day}`, 'Until 11:00 PM. Unused rides expire.') : chk('24 hours from your first scan', 'The clock starts when you scan at the venue. Passes you haven’t started last until the end of the season.')];
    const pmRow = (k, icon, label) => `<button class="vpm-b ${d.pm === k ? 'on' : ''}" role="radio" aria-checked="${d.pm === k}" data-act="pm" data-k="${k}"><span class="vpm-ic ${k === 'apple' ? 'ap' : ''}">${icon}</span><span class="vpm-l">${label}</span><span class="vpm-r">${d.pm === k ? ic('check', 14) : ''}</span></button>`;
    return `${hdr({ lead: 'close', title: 'Confirm &amp; Pay' })}
    <div class="body" style="padding-bottom:150px"><div class="order os-p"><div class="tile">${BLVD_TILE}</div>
        <div class="meta"><div class="t12 sec">${d.newCard ? 'New digital cashless card' : `Tap &amp; Play card (**** ${cardRef})`}</div><div class="h22">${zoneOf(d)}</div><div class="t12 sec">${d.newCard ? (cash ? 'Cash balance' : 'New card') : cash ? 'Add cash' : pkg ? 'Add rides' : 'Add ' + PASS_NAME}</div></div></div>
      ${zig()}<div class="h22" style="padding:12px 24px 4px">Order summary</div>
      <div class="vco-list">${rows.join('')}</div>
      ${!cash && sv ? `<div class="vco-save"><span class="tag l">${ic('circleCheck', 16)}You save ${sarn(sv, 10)}</span></div>` : ''}${lateNote ? `<div class="msg warn" style="margin:12px 24px 0;padding:0"><p>Only 1 h 29 m left today.</p></div>` : ''}
      <div class="vget vget-pay"><div class="h22">What you get</div><ul class="vchecks">${what.join('')}</ul>${bn ? `<button class="btlink" data-act="vbterms">Bonus cash terms</button>` : ''}<div class="vinfo2"><span class="vi-ic">${ic('info', 20)}</span><span><b>Entry ticket is separate</b><small>Buy an entry ticket to enter the venue.</small></span></div></div>
      ${zig()}<div class="vpm-wrap"><div class="h22">Payment method</div><p class="vpm-pay">You will pay ${sarn(tot, 12)}</p>
        <div class="vpm" role="radiogroup" aria-label="Payment method">${pmRow('apple', APPLE_PAY_MARK(), 'Apple Pay')}${pmRow('card', ic('card24', 24), 'Debit or credit card')}</div>
        <div class="vpm-sec">${ic('check', 14)}Safe 100% secured payment</div><div class="paylogos">${PAYLOGOS.map(s2 => `<span class="pl">${s2}</span>`).join('')}</div></div>
      ${zig()}<div class="h22" style="padding:12px 24px 0">Important to know</div>
      <button style="display:flex;gap:12px;padding:16px 24px;width:100%" data-act="agree"><span class="chk" style="${d.agree ? '' : 'background:var(--bg-transparent-5);border:1px solid var(--border-secondary)'}">${d.agree ? ic('check', 16) : ''}</span>
        <span><span style="display:block;font-size:17px;line-height:24px">Terms and Conditions</span><span class="t13 sec" style="display:block;margin-top:2px">By checking this box, I confirm that I agree to the terms and conditions, including that ${pkg ? 'ride packages are valid only on the selected day and are non-transferable' : 'each Play Pass is valid for 24 hours from its first scan, or until the end of the season if it is not started, and is non-transferable'}.</span></span></button></div>
    <div class="dock solid"><button class="apbtn" data-act="payNow" ${d.paying || !d.agree ? 'disabled style="opacity:.4"' : ''}>${d.pm === 'apple' ? `<span class="apin"><span class="apw">Pay with</span><img class="apimg" src="assets/apple-pay-black.png" alt="Apple Pay" width="55" height="22" draggable="false"></span>` : 'Pay ' + sarn(tot, 16)}</button></div>`;
  },
  processing() {
    const d = S.draft;
    return `${hdr({ lead: 'close' })}<div class="body"><div class="center-hd"><div class="spin"><svg viewBox="0 0 64 64" fill="none" stroke-width="5.33"><circle cx="32" cy="32" r="24" stroke="var(--content-primary)" stroke-opacity=".3"/><path d="M32 8a24 24 0 0 1 24 24" stroke="var(--content-primary)" stroke-linecap="round"/></svg></div>
      <div class="h30">Confirming payment</div><div style="font-size:17px;line-height:24px" class="sec">We’re checking your payment status.</div></div>
      ${zig()}<div class="h22" style="padding:12px 24px 16px">Your order</div>
      <div class="order os-o"><div class="tile">${BLVD_TILE}</div>
        <div class="meta"><div class="t12 sec">Tap &amp; Play card (**** ${d.newCard ? 'new' : cur().last4})</div><div class="h22">${zoneOf(d)}</div><div class="t12 sec">${d.newCard ? 'New card' : dPkg(d) ? 'Add rides' : 'Add ' + PASS_NAME}</div></div></div></div>`;
  },
  failed() {
    const f = S.fail, d = S.draft, pkg = dPkg(d);
    if (f !== 'timeout') {
      const cashLine = d.tab === 'cash' ? `<div class="line os"><div class="ctn"><div>${ordIc(true)}</div><div class="tx"><div>Add cash - SAR ${d.amount}</div><div>Valid until 15 Dec</div></div><span class="pill os-pill fail">Failed</span></div></div>` : '';
      return `${hdr({ lead: 'close' })}<div class="body" style="padding-bottom:121px"><div class="center-hd"><div class="failic">${WARN_TRI}</div>
        <div class="h30">Payment unsuccessful</div>
        <div style="font-size:17px;line-height:24px" class="sec">We couldn’t take your payment. You haven’t been charged. Try again or use another payment method.</div></div>
        ${zig()}<div class="h22" style="padding:12px 24px 16px">Your order</div>
        <div class="order os-o"><div class="tile">${BLVD_TILE}</div>
          <div class="meta"><div class="t12 sec">Tap &amp; Play card</div><div class="h22">${zoneOf(d)}</div><div class="t12 sec">${d.newCard ? 'New card' : 'Add ' + (d.tab === 'cash' ? 'cash' : pkg ? 'rides' : PASS_NAME)}</div></div></div>
        ${d.tab === 'cash' ? cashLine : lines(d).map(l => `<div class="line os"><div class="ctn"><div>${ordIc(false, l[4])}</div><div class="tx"><div>${l[0]}</div><div>${pkg ? `Valid on ${DAYS[d.day] ? DAYS[d.day][1] : ''} only` : PASS_NAME + ' · 24 hours from first scan'}</div></div><span class="pill os-pill fail">Failed</span></div></div>`).join('')}</div>
      <div class="dock">${dockBtn('Try again', 'retry')}</div>`;
    }
    return `${hdr({ lead: 'close' })}<div class="body"><div class="center-hd"><div class="failic">${ic('bang', 64)}</div>
      <div class="h30">${f === 'timeout' ? (pkg ? 'We couldn’t add your rides' : 'We couldn’t add your Play Pass') : 'Payment failed'}</div>
      <div style="font-size:17px;line-height:24px" class="sec">${f === 'timeout' ? (pkg ? 'You were charged but the rides weren’t added.' : 'You were charged but your Play Pass wasn’t added.') + ' We’ve started a refund. It usually reaches your account in 3–5 working days.' : 'Your card was declined. You haven’t been charged. Try another payment method.'}</div></div>
      ${f === 'timeout' ? `${zig()}<div class="line"><div class="ctn"><div class="ibox" style="width:40px;height:40px;border-radius:12px">${ic('swap', 20)}</div><div class="tx"><div>Refund in progress</div><div>Failed + refund</div></div><div class="pc">${ic('sar', 12)}${price(d)}</div></div></div>` : ''}</div>
    <div class="dock">${f === 'timeout' ? dockBtn('Back to my cards', 'close') : `<div class="btn-row"><button class="btn sec" data-act="close">Cancel</button>${dockBtn('Try again', 'retry')}</div>`}</div>`;
  },
  done() {
    const d = S.draft, n = rideCount(d), pkg = dPkg(d);
    const title = d.newCard ? 'Your card is ready' : d.tab === 'cash' ? 'Cash added' : pkg ? 'Rides added' : PASS_NAME + ' added';
    const bn = d.tab === 'cash' ? bonusFor(d.amount) : 0;
    const body = d.tab === 'cash' ? `${d.newCard ? `Your new ${zoneOf(d)} card has SAR ${d.amount + bn}.` : `SAR ${d.amount + bn} is now on your card.`}${bn ? ` That includes SAR ${bn} bonus cash, which expires today at ${BXP}.` : ''} `
      : `${d.newCard ? `Your new ${zoneOf(d)} card has ${giveText(d)}.` : `${giveText(d)} added to your card.`} ${pkg ? `Show your QR at the ride entrance. You can use your rides until 11:00 PM ${isTodayDay(d.day) || !DAYS[d.day] ? 'today' : 'on ' + DAYS[d.day][1]}.` : 'Show your QR at the venue. Your 24 hours start at your first scan.'}`;
    return `${hdr({ lead: 'close' })}<div class="body" style="padding-bottom:121px"><div class="center-hd"><div class="okic">${ic('okBig', 64)}</div><div class="h30">${title}</div><div style="font-size:17px;line-height:24px" class="sec">${body}</div></div>
      ${zig()}<div class="h22" style="padding:12px 24px 16px">Your order</div>
      <div class="order os-o"><div class="tile">${BLVD_TILE}</div>
        <div class="meta"><div class="t12 sec">Tap &amp; Play card</div><div class="h22">${zoneOf(d)}</div><div class="t12 sec">${d.newCard ? 'New card' : 'Add ' + (d.tab === 'cash' ? 'cash' : 'rides')}</div></div></div>
      ${lines(d).map(l => `<div class="line os"><div class="ctn"><div>${ordIc(false, l[4])}</div><div class="tx"><div>${l[0]}</div><div>${pkg ? `Valid on ${DAYS[d.day] ? DAYS[d.day][1] : ''} only` : PASS_NAME + ' · 24 hours from first scan'}</div></div></div></div>`).join('')}
      ${d.tab === 'cash' ? `<div class="line os"><div class="ctn"><div>${ordIc(true)}</div><div class="tx"><div>Cash balance</div><div>Valid until 15 Dec</div></div></div></div>${bn ? `<div class="line os"><div class="ctn"><div><span class="ordic2">${ic('gift', 24)}</span></div><div class="tx"><div>Bonus cash · SAR ${bn}</div><div>Expires today at ${BXP}</div></div></div></div>` : ''}` : ''}
      <div class="receipt" style="margin-top:12px"><div class="in"><div class="rsec"><div class="h22">Invoice Summary</div><div class="t15 sec" style="margin-top:4px">Invoice Date: ${String(TODAY0.getDate()).padStart(2, '0')}/${String(TODAY0.getMonth() + 1).padStart(2, '0')}/${TODAY0.getFullYear()}</div>
        <div style="margin-top:16px">${lines(d).map(l => `<div class="rrow"><span>${l[0]}</span>${sarn(l[1], 12)}</div>`).join('')}${d.tab === 'cash' ? `<div class="rrow"><span>Cash balance</span>${sarn(d.amount, 12)}</div>` : ''}</div>
        <div class="hr"></div><div class="rrow" style="font-size:17px;line-height:24px"><span>Total</span>${sarn(price(d), 12)}</div></div>
        <div class="rsec"><button class="dl" data-act="toast" data-m="Invoice downloaded">${ic('doc', 20)}Download Invoice</button></div>
        <div class="rsec"><div class="t13 sec">Paid by: ${d.pm === 'apple' ? `${APPLE} Pay` : 'Card'}</div><div class="t13 sec" style="margin-top:4px">You will receive your invoice by email, please view it to confirm your payment.</div></div></div></div></div>
    <div class="dock">${dockBtn('Go to my card', 'finish')}</div>`;
  },
  discover() {
    // contextual entry point: the card of the zone the user is at (last used, else the first one), straight to its QR
    const yz = pzone(), yc = S.hasCards !== false && OPT.geo !== 'away' ? (S.cards.find(x => x.id === S.lastUsed && x.zone === yz) || S.cards.filter(x => x.zone === yz && x.active !== false).sort((p, q) => +p.last4 - +q.last4)[0]) : null;
    // You’re here belongs to the Cashless flow only (without it the home banners show, as when you are away)
    const flowEl = document.getElementById('flowSel'), yahShow = OPT.yahon === 'on' && !!yc && (!flowEl || flowEl.value === 'cashless');
    // Figma: You’re here · gradient card, zone + number + card art, divider, balances left and Show QR right
    const yhCash = !withZ(yz, () => cashOnly());
    const yahPkg = !!yc && pkgAt(yz);
    const yahFull = yc ? `<div class="yah-w"><div class="yah2" data-act="yahqr" data-i="${S.cards.indexOf(yc)}" role="button" tabindex="0" aria-label="Show QR to pay" style="--g1:${yz === 0 ? '#0d61dd' : `color-mix(in srgb,${ZCOL[yz]} 80%,var(--bg-inverse))`};--g2:${yz === 0 ? '#0e2950' : `color-mix(in srgb,${ZCOL[yz]} 45%,var(--surface-base))`}"><div class="yh-top"><div class="yh-txt"><div class="yh-hd"><b>${ZONES[yz][0]}</b><span>Pay using your card</span></div><div class="yh-id"><small>${yc.name}</small><b>•••• ${yc.last4}</b></div></div><img class="yh-card" src="${zoneArt(yc.zone)}" alt=""></div><i class="yh-line"></i><div class="yh-row"><div class="yh-bal">${yhCash ? `<div><small>${yahPkg ? 'Rides' : PASS_NAME + 'es'}</small><b>${yahPkg ? totalRides(yc) : livePasses(yc).length}</b></div>` : ''}<div><small>Cash</small><b>${ic('sar', 12)}${yc.cash}</b></div></div><button class="yh-qr" data-act="yahqr" data-i="${S.cards.indexOf(yc)}">${ic('qr', 16)}<span>Show QR</span></button></div></div></div>` : '';
    const has = S.hasCards !== false && S.cards.some(c => c.zone === 0), c = S.cards[0]; // the BLVD World banners only care about BLVD World cards
    const stories = ['#2f6f58,#10281f', '#e9e2d0,#8a7a55', '#7a1f2a,#1a0f12', '#6a2c5c,#12121f', '#2c6b3f,#1f3d56', '#3b2f7a,#0d1a3a'];
    const banner1 = has
      ? `<button class="bn-img" data-act="allcardsz" data-z="0" aria-label="Get ready for BLVD World. View card"><img src="assets/banner-card.png" alt=""></button>`
      : `<button class="bn-img" data-act="seetickets" aria-label="BLVD World 2026-27. See tickets"><img src="assets/banner-tickets.png" alt=""></button>`;
    const ticketBn = `<button class="bn-img" data-act="seetickets" aria-label="BLVD World 2026-27. See tickets"><img src="assets/banner-tickets.png" alt=""></button>`;
    const banner2 = has ? (OPT.ticket === 'no' ? '' : ticketBn) : `<button class="bn-img" data-act="vexplore" aria-label="${pkgAt(0) ? 'Buy here. Ride more. Explore packages' : 'Buy here. Play more. Explore Play Passes'}"><img src="assets/banner-explore.png" alt=""></button>`;
    const tab = (ico, lbl, on) => `<button class="dtab ${on ? 'on' : ''}" data-act="tabtoast" data-m="${lbl}">${ic(ico, 24)}<span>${lbl}</span></button>`;
    return `<div class="dsc-hdr"><div class="dsc-nav"><button class="wbk" data-act="vreload" aria-label="Restart the prototype">${WBK_PINK}</button><div class="dsc-act"><button class="hs-pill" data-act="tabtoast" data-m="Search opens here" tabindex="-1">${ic('search', 20)}${HS_PH()}</button><button class="cchip sa" data-act="tabtoast" data-m="Choose country"><img class="sa-flag" src="assets/flag-sa.png" alt="" width="20" height="20" draggable="false"><span>Saudi Arabia</span>${ic('chevD', 16)}</button><button class="avatar" data-act="profile" aria-label="Profile"></button></div></div></div>
    <div class="body" style="padding-top:110px;padding-bottom:110px">
      <div class="stories">${stories.map((g, i) => `<span class="story"><i style="background:var(--bg-inverse) url(assets/story-${i + 1}.png) center/cover"></i></span>`).join('')}</div>
      <div class="hfilters"><button class="fc" data-act="tabtoast" data-m="Today">Today</button><button class="fc" data-act="tabtoast" data-m="This weekend"><span class="hheart" aria-hidden="true"></span>This weekend</button><button class="fc" data-act="tabtoast" data-m="Calendar">${ic('cal', 16)}Calendar</button></div>
      ${yahShow || (OPT.ticket === 'no' && !has) || (flowEl && flowEl.value !== 'cashless') ? '' : `<div class="bns">${has && OPT.ticket === 'no' ? banner1 : `<div class="bstack ${S.bexp ? 'open' : ''}" data-act="bexpand"><div class="bl bl2">${has ? banner1 : banner2}</div><div class="bl bl1">${has ? ticketBn : banner1}</div></div>`}</div>`}
      ${homeBelow(yahShow ? `<div class="hx-sec yah-sec"><div class="hx-h"><span>You’re here</span></div>${yahFull}</div>` : '')}
    </div>
    <div class="dsc-foot"><div class="dtabs">${tab('tdiscover', 'Discover', 1)}${tab('tchat', 'Chat')}${tab('tresale', 'Resell')}${tab('tticket', 'Bookings')}</div><button class="dfab" data-act="vhomeopen" aria-label="Ask Webook AI"><img src="assets/ic-sparkle.png" alt="" width="24" height="24"></button></div>`;
  },
  // All cards, wallet style: cards pile up in a vertical stack (each sticks under the filter bar as you scroll).
  // Tap one and it rises to the top with its balances; the rest fold into a deck at the bottom.
  allcards() {
    const pay = S.screen === 'pickcard';   // same page, reused for "Select card to pay"
    if (pay) S.acstart = { i: S.cur, inact: false };
    const nobal = c => c.cash === 0 && totalRides(c) === 0;
    const acInfo = e => { if (!e) return ''; const [c, i, inact] = e; return '<div class="acinfo"><div class="aci-in"><div class="acinfo-t"><b>' + ZONES[c.zone][0] + ' <span class="acn">(•••• ' + c.last4 + ')</span></b>' + (c.active === false ? '<small>Inactive</small>' : '') + '</div><div class="acinfo-s">' + acStats(c) + '</div><button class="btn acinfo-cta" data-act="' + (pay ? 'selcard' : 'acopen') + '" data-i="' + i + '" data-inact="' + (inact ? 1 : 0) + '"' + (pay && nobal(c) ? ' disabled' : '') + '>' + (pay ? 'Pay with this card' : 'View card') + '</button></div></div>'; };
    const act = S.cards, ina = S.inactive, inx = !pay && !!S.acin && ina.length > 0, base = inx ? ina : act, z = S.acz == null || S.acz < -1 ? -1 : S.acz;
    const zones = [...new Set(base.map(c => c.zone))];
    const pile = (list, inact) => list.map(([c, i], n) => `<button class="acs${inact ? ' off' : ''}" data-act="${pay ? 'selcard' : 'acopen'}" data-i="${i}" data-inact="${inact ? 1 : 0}" style="--n:${Math.min(n, 5)};--r:${Math.min(list.length - 1 - n, 5)};--z:${n + 1};--d:${Math.min(list.length - 1 - n, 7) * 55}ms" aria-label="${ZONES[c.zone][0]} card ending ${c.last4}"><div class="acs-w"><div class="acs-c">${card(c, 'big')}</div></div></button>`).join('');
    const dd = '<div class="acdd"><button class="acdd-b" data-act="acddt" aria-haspopup="menu" aria-expanded="false">' + (inx ? 'Inactive' : 'Active') + '<em>' + base.length + '</em>' + ic('chevD', 14) + '</button><div class="acdd-m" role="menu"><button role="menuitem" class="' + (!inx ? 'on' : '') + '" data-act="acin" data-v="0">Active cards<em>' + act.length + '</em></button><button role="menuitem" class="' + (inx ? 'on' : '') + '"' + (ina.length ? '' : ' disabled') + ' data-act="acin" data-v="1">Inactive cards<em>' + ina.length + '</em></button></div></div>';
    const chips = '<div class="acrow' + (pay ? ' nodd' : '') + '">' + (pay ? '' : dd) + '<div class="acbar" role="tablist" aria-label="Filter by zone">' + (pay ? '<button class="acchip' + (z === -1 ? ' on' : '') + '" role="tab" aria-selected="' + (z === -1) + '" data-act="aczone" data-z="-1">All<em>' + base.length + '</em></button>' : '') + zones.map(zi => '<button class="acchip' + (z === zi ? ' on' : '') + '" role="tab" aria-selected="' + (z === zi) + '" data-act="aczone" data-z="' + zi + '">' + ZONES[zi][0] + '<em>' + base.filter(c => c.zone === zi).length + '</em></button>').join('') + '</div></div>';
    // deck order: the lowest card number is the front card, then the next numbers behind it (the deck is drawn back to front)
    const shown = base.map((c, i) => [c, i]).filter(([c]) => z === -1 || c.zone === z).sort((p, q) => +q[0].last4 - +p[0].last4);
    // deck / list view switch
    const list = S.acv !== 'deck';
    const vsw = '<button class="bi acv" data-act="acview" aria-label="' + (list ? 'Show cards as a deck' : 'Show cards as a list') + '" aria-pressed="' + list + '">' + (list
      ? '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="9" width="13" height="8" rx="2"/><path d="M5.5 6h9M7.5 3h5"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 5h10M7 10h10M7 15h10"/><circle cx="3.5" cy="5" r=".6"/><circle cx="3.5" cy="10" r=".6"/><circle cx="3.5" cy="15" r=".6"/></svg>') + '</button>';
    const head = pay ? hdr({ lead: 'back', trailHtml: vsw, title: 'Select card to pay' })
      : hdr({ lead: 'back', title: 'All cards', trailHtml: vsw + `<button class="bi" data-act="addcard" aria-label="Add new card">${ic('cardAdd', 20)}</button>` });
    if (list) {
      const rows = shown.slice().sort((p, q) => +p[0].last4 - +q[0].last4).map(([c, i]) => { const dis = pay && nobal(c);
        return '<button class="acl-r' + (dis ? ' dis' : '') + (c.active === false ? ' off' : '') + '" data-act="' + (pay ? 'selcard' : 'acopen') + '" data-i="' + i + '" data-inact="' + (inx ? 1 : 0) + '"' + (dis ? ' disabled' : '') + '><span class="acl-t"><img src="' + zoneArt(c.zone) + '" alt=""></span><span class="acl-m"><span class="acl-ti"><b>' + ZONES[c.zone][0] + ' <span class="acn">(' + c.last4 + ')</span></b>' + '</span><span class="acinfo-s acl-st">' + acStats(c) + '</span></span>' + ic('chevR', 16) + '</button>'; }).join('');
      return `<div class="actop"><div class="acblur" aria-hidden="true"><i></i><i></i><i></i><i></i></div>${head}${chips}</div>
    <div class="body acp aclist pb"><div class="acl">${rows}</div></div>`;
    }
    return `<div class="actop"><div class="acblur" aria-hidden="true"><i></i><i></i><i></i><i></i></div>${head}${chips}</div>
    <div class="body acp acstack pb">
      <div class="acscr"><div class="acdk">${pile(shown, inx)}</div></div></div>
      ${acInfo(shown.map(([c, i]) => [c, i, inx]).pop())}`;
  },
  profile() {
    const PF_MAX = 6;
    const has = S.hasCards !== false, L = S.cards;
    const cardTile = (c, i) => `<button class="ptile" data-act="viewcard" data-i="${i}"><div class="card big pcard2${ZONE_ART[c.zone] ? ' art' : ''}"><img src="${zoneArt(c.zone)}" alt=""><div class="cover"><div class="nm">${c.name}</div><div class="num">${frontOf(c)} ${c.last4}</div></div></div><div class="pbal">${withZ(c.zone, () => cashOnly()) ? '' : pkgAt(c.zone) ? `Rides: ${totalRides(c) ? `<b>${totalRides(c)}</b><span class="sec"> / ${ridesTot(c)} left</span>` : '<b>0</b>'}<i></i>` : `Passes: <b>${livePasses(c).length}</b><i></i>`}Cash:<b>${sarn(c.cash, 12)}</b></div></button>`;
    const cards = has
      ? (L.length >= PF_MAX
        // 6 or more cards: show the first 6, and "See all" is the last card (no Add card)
        ? `<div class="pcards">${L.slice(0, PF_MAX).map(cardTile).join('')}<button class="padd psee" data-act="allcards">${ic('chevR', 24)}<span>See all</span></button></div>
         <div class="pctas"><button class="btn md" data-act="getcard">${ic('cardAdd', 20)}Add card</button><button class="pill md" data-act="allcards">See all${ic('chevR', 20)}</button></div>`
        : `<div class="pcards">${L.map(cardTile).join('')}<button class="padd" data-act="getcard">${ic('cardAdd24', 24)}<span>Add new</span></button></div>
         <div class="pctas"><button class="btn md" data-act="getcard">${ic('cardAdd', 20)}Add card</button><button class="pill md" data-act="allcards">See all${ic('chevR', 20)}</button></div>`)
      : `<div class="pcards"><button class="pempty" data-act="getcard"><b>You haven’t added any cards yet!</b><small>Explore available cards →</small></button>
          ${ZONES.map((z, zi) => `<button class="ppromo" data-act="promo" data-z="${zi}"><div class="pp-art"><div class="pp-card" style="background-image:${z[2]}"></div></div><span class="pp-t">${z[0]}${ic('chevR', 16)}</span></button>`).join('')}</div>`;
    const wlf = document.body.dataset.flow === 'wallet';   // the Profile (wallet) flow has no Tap & Play cards section
    const row = (icon, t, desc, trail) => `<button class="arow"><span class="ai">${icon}</span><span class="at"><b>${t}</b>${desc ? `<small>${desc}</small>` : ''}</span>${trail || ''}${ic('chevR', 16)}</button>`;
    const F = d => `<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="${d}"/></svg>`;
    const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    return `${has ? '<img class="pf-pat" src="assets/profile-pattern.png" alt="">' : ''}${hdr({ lead: 'back', title: 'Profile' })}
    <div class="body pfbody" style="padding-bottom:40px">
      <div class="pcard-u"><div class="pav"><i class="avatar big"></i><em>45%</em></div><div class="pu-t"><b>Jayant Sharma</b><small>jayant@example.com</small></div><button class="pedit" data-act="tabtoast" data-m="Edit profile">Edit${ic('chevR', 16)}</button></div>
      ${wlf ? '' : `<div class="phead"><div class="h22" style="display:flex;align-items:center;gap:8px">Tap &amp; Play cards<span class="newtag">New</span></div><div class="t13 sec">A fun and easy way to enjoy on-ground experiences!</div></div>
      ${cards}`}
      ${wlf ? '' : `<div style="padding:32px 20px 0"><button class="phys" data-act="px_start"><span class="at"><b class="h18">Have a physical card?</b><small>${pkgAt(L[0] ? L[0].zone : 0) ? 'Add rides package' : 'Add a Play Pass'} or cash balance</small></span>${ic('chevR', 16)}</button></div>`}
      <div style="padding:24px 20px 0;display:flex;flex-direction:column;gap:24px">${row(ic('wallet', 24), 'webook wallet')}<div class="pdiv"></div>
        <div class="h22" style="font-size:30px;line-height:34px">Account</div>
        ${row(F('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2a8 8 0 0 1 6.2 13A9 9 0 0 0 12 15a9 9 0 0 0-6.2 2A8 8 0 0 1 12 4Zm0 2.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z'), 'Personal info.')}
        ${row(F('M16.73 5.09C15.5 4.82 14.03 5.14 12.71 6.47L12 7.19l-.71-.72C9.97 5.14 8.5 4.82 7.27 5.09 6 5.37 4.89 6.3 4.35 7.65 3.33 10.18 4.25 14.84 12 19.35c7.75-4.51 8.67-9.17 7.65-11.7-.54-1.35-1.65-2.28-2.92-2.56Zm4.78 1.81c1.6 4-.49 9.69-9.02 14.47l-.49.28-.49-.28C2.98 16.59.89 10.9 2.49 6.9 3.27 4.96 4.9 3.57 6.83 3.14c1.7-.38 3.55 0 5.17 1.29 1.62-1.29 3.47-1.67 5.17-1.29 1.93.43 3.56 1.82 4.34 3.76Z'), 'Favorites &amp; interests')}
        ${row(F('M4 3h16v2H4V3ZM2 6h20v15H2V6Zm2 2v11h16V8H4Zm6 2 4.67 3.5L10 17v-7Z'), 'Purchased streams')}
        ${row(F('M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3Zm6 9c0 3.9-2.6 7.4-6 8.9-3.4-1.5-6-5-6-8.9V6.4l6-2.2 6 2.2V11Zm-6-3a2 2 0 0 0-1 3.7V15h2v-3.3A2 2 0 0 0 12 8Z'), 'Login &amp; Security')}
        ${row(F('M12 2a1.5 1.5 0 0 0-1.5 1.5v.7A6 6 0 0 0 6 10v4l-2 3v1h16v-1l-2-3v-4a6 6 0 0 0-4.5-5.8v-.7A1.5 1.5 0 0 0 12 2Zm0 4a4 4 0 0 1 4 4v4.6l1 1.4H7l1-1.4V10a4 4 0 0 1 4-4Zm-2 13h4a2 2 0 0 1-4 0Z'), 'Notifications')}
        ${row('<img class="appic" src="assets/app-icon.png" alt="">', 'App Icon', '', '<span class="prem"><i></i><svg viewBox="0 0 24 24"><path d="M12 2.2l2.5 6.3L20.8 11l-6.3 2.5L12 19.8l-2.5-6.3L3.2 11l6.3-2.5z" fill="var(--content-inverse)"/></svg></span>')}</div>
      <div class="zig"><i></i></div>
      <div style="padding:8px 24px 0;display:flex;flex-direction:column;gap:24px"><div class="h22" style="font-weight:600">App preferences</div>
        ${row(F('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm-1 3v1.1c-1.2.3-2 1.2-2 2.4 0 1.5 1.1 2.1 3 2.6 1.1.3 1.4.6 1.4 1 0 .5-.5.8-1.4.8-.9 0-1.4-.3-1.5-1H8.4c.1 1.2.9 2.1 2.6 2.4V18h2v-1.1c1.3-.3 2.1-1.2 2.1-2.4 0-1.5-1.2-2.1-3-2.6-1.1-.3-1.5-.6-1.5-1s.4-.7 1.4-.7c.8 0 1.2.3 1.4.9h1.6c-.1-1.1-.9-2-2-2.2V7h-2Z'), 'Currency')}
        ${row(F('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM4.1 11a8 8 0 0 1 3.4-5.7C6.9 7 6.6 9 6.5 11H4.1Zm0 2h2.4c.1 2 .4 4 1 5.7A8 8 0 0 1 4.1 13Zm4.4-2c.1-2.6.6-4.7 1.3-5.9.7-.7 1.5-1.1 2.2-1.1s1.5.4 2.2 1.1c.7 1.2 1.2 3.3 1.3 5.9H8.5Zm0 2h7c-.1 2.6-.6 4.7-1.3 5.9-.7.7-1.5 1.1-2.2 1.1s-1.5-.4-2.2-1.1c-.7-1.2-1.2-3.3-1.3-5.9Zm9 0h2.4a8 8 0 0 1-3.4 5.7c.6-1.7.9-3.7 1-5.7Zm0-2c-.1-2-.4-4-1-5.7a8 8 0 0 1 3.4 5.7h-2.4Z'), 'Language', 'English, عربي, Čeština, 简体中文')}</div>
      <div class="zig"><i></i></div>
      <div style="padding:8px 24px 0;display:flex;flex-direction:column;gap:24px"><div class="h22" style="font-weight:600">Help</div>
        ${row(F('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm0 3a3 3 0 0 0-3 3h2a1 1 0 1 1 1.6.8c-.9.7-1.6 1.2-1.6 2.7v.5h2v-.4c0-.6.4-.9 1.1-1.5A3 3 0 0 0 12 7Zm-1 9v2h2v-2h-2Z'), 'Help &amp; Support')}
        ${row(F('M18 2a3 3 0 0 0-2.8 4L8.9 9.6a3 3 0 1 0 0 4.8l6.3 3.6a3 3 0 1 0 .9-1.7l-6.3-3.6a3 3 0 0 0 0-1.4l6.3-3.6A3 3 0 1 0 18 2Zm0 2a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM6 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2Zm12 7a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z'), 'Share the app')}</div>
      <div class="zig"><i></i></div>
      <div style="padding:8px 24px 0"><div class="inv"><div class="inv-t"><b>Invite friends and win iPhone!</b><small>Invite friends using your link and get a chance to win an iPhone weekly.</small></div><img class="inv-ph" src="assets/invite-phone.png" alt=""></div>
        <div class="rate"><b>Rate your experience</b><div class="rate-r"><button data-act="tabtoast" data-m="Thanks!"><i>😍</i>Love it</button><button data-act="tabtoast" data-m="Thanks!"><i>😐</i>Meh!</button><button data-act="tabtoast" data-m="Thanks!"><i>🤬</i>#@#!</button></div></div></div>
      <div class="zig"><i></i></div>
      <div class="soc">${['M14 8V6.5c0-.7.2-1 1.2-1H17V2h-2.6C11.6 2 10.5 3.6 10.5 6v2H8v3.5h2.5V22H14V11.5h2.8L17.2 8Z', 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm5-3.5a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z', 'M18.2 2.5h3.1l-6.8 7.7L22.5 21.5h-6.3l-4.9-6.4-5.6 6.4H2.6l7.3-8.3L2 2.5h6.4l4.4 5.9 5.4-5.9Z', 'M21.5 7.2a2.7 2.7 0 0 0-1.9-1.9C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.5A2.7 2.7 0 0 0 2.5 7.2C2 8.9 2 12 2 12s0 3.1.5 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.6.5 7.6.5s5.9 0 7.6-.5a2.7 2.7 0 0 0 1.9-1.9c.5-1.7.5-4.8.5-4.8s0-3.1-.5-4.8ZM10 15V9l5.2 3-5.2 3Z', 'M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.900l1.200-5s-.3-.6-.3-1.500c0-1.400.8-2.400 1.800-2.400.9 0 1.300.6 1.300 1.400 0 .9-.5 2.100-.8 3.300-.2 1 .5 1.800 1.500 1.800 1.800 0 3.200-1.900 3.200-4.600 0-2.400-1.700-4.100-4.200-4.100-2.900 0-4.600 2.200-4.600 4.400 0 .9.300 1.800.8 2.300.1.100.1.200.1.300l-.3 1.200c0 .2-.1.200-.3.100-1.200-.6-2-2.400-2-3.900 0-3.200 2.300-6.100 6.700-6.100 3.500 0 6.200 2.500 6.200 5.800 0 3.500-2.200 6.300-5.200 6.300-1 0-2-.5-2.300-1.200l-.6 2.400c-.2.900-.8 1.900-1.300 2.600A10 10 0 1 0 12 2Z', 'M6.5 2.5a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.400ZM4.5 8.5h4V21h-4V8.5Zm6.500 0h3.800v1.700c.6-1 1.900-2 3.900-2 4 0 4.800 2.600 4.800 6V21h-4v-5.800c0-1.400 0-3.200-2-3.200s-2.200 1.500-2.200 3.100V21h-4V8.500Z'].map(d => F(d)).join('')}</div>
      <div class="zig"><i></i></div>
      <div class="made"><span class="mbadge">MADE WITH <em>♥</em> IN RIYADH</span><small>Copyright ©2023 Webook.com. All rights reserved.</small><small>Version 1.0</small></div>
      <div style="padding:24px 24px 0"><button class="logout" data-act="tabtoast" data-m="Logged out (demo)">Logout</button></div>
    </div>`;
  },
  qr() {
    const c = cur(), L = list(), zn = L.length, others = L.filter(x => x !== c), zcol = x => ZCOL[x ? x.zone : 0];
    const tap = cat => { const p = passFor(c, cat), any = c.rides.some(r => r.cat === cat); if (!any) return ''; return `<div class="qb-tap" role="button" tabindex="0" data-act="qspend" data-k="${cat}" aria-label="${PCAT[cat].label}. Tap to simulate a scan at the venue">${PCAT[cat].label}<b>${p ? `${catLeft(c, cat)}<span class="sec" style="font-weight:400;padding-left:3px">left</span>` : '0'}</b></div>`; };
    // Packages + Cash: one rides balance, for the visit day being used
    const dayTap = () => { const cp = c.rides.length ? m2Order(c)[0] : null, later = cp && cp.date !== 'today' ? cp : null, n = cp && m2Live(cp) ? cp.n : 0; return `<div class="qb-tap" role="button" tabindex="0" data-act="qspend" data-k="rides" aria-label="Rides balance for ${later ? dayName(later.date) : 'today'}. Tap to simulate using a ride">Rides balance (${later ? dayName(later.date) : 'Today'})<b>${n ? `${n}<span class="ter" style="font-weight:400;padding:0 3px">/</span><span class="sec" style="font-weight:400">${cp.tot} left</span>` : '0'}</b></div>`; };
    return `${hdr({ lead: 'back', title: 'Show QR to pay', trailHtml: '<button class="bi" data-act="fam" aria-label="Share card"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M6 11H5.500A1.500 1.500 0 0 0 4 12.500v6A1.500 1.500 0 0 0 5.500 20h13a1.500 1.500 0 0 0 1.500-1.500v-6a1.500 1.500 0 0 0-1.500-1.500H18"/></svg></button>' })}
    <div class="body"><div class="qrwrap"><div class="qrcard qz${c.zone}"><div class="top"><div class="row"><div class="qzone">${ZONES[c.zone][0]}</div><div class="qlast">•••• ${c.last4}</div></div></div>
        <div class="qrbox">${qrSvg((c.qrId || c.id) * 7919 + (window.qrGen || 0) * 131)}<div class="qr-sweep"></div></div>
        <div class="qbal n${(cashOnly() ? 0 : pkgAt(c.zone) ? 1 : PCATS.filter(k => c.rides.some(r => r.cat === k)).length) + 1}${pkgAt(c.zone) ? ' byday' : ''}">${cashOnly() ? '' : pkgAt(c.zone) ? dayTap() : PCATS.map(tap).join('')}<div class="qb-tap" role="button" tabindex="0" data-act="qspend" data-k="cash" aria-label="Cash balance. Tap to simulate a payment">Cash balance<b>${ic('sar', 16)}${c.cash}</b></div></div></div>
      ${OPT.pay === 'offline' ? `<div class="msg ok" style="margin-top:12px;padding:0"><p>Works offline. Your QR is stored on this phone.</p></div>` : ''}</div></div>
    <div class="qfoot"></div>
    ${zn > 0 ? `<div class="qstack n${Math.min(zn, 3)}">${behindCards(c)[1] ? `<div class="qsl l2" aria-hidden="true"><div class="qsl-in">${card(behindCards(c)[1], 'big')}</div></div>` : ''}${behindCards(c)[0] ? `<div class="qsl l1" aria-hidden="true"><div class="qsl-in">${card(behindCards(c)[0], 'big')}</div></div>` : ''}<button class="c1" data-act="pickcards" aria-label="Switch card. ${ZONES[c.zone][0]} ending ${c.last4}"><div class="qsl-in">${card(c, 'big')}</div></button><div class="cv">${CURVE}</div></div>` : ''}`;
  },
  wpass() {
    // the pass artwork has sample text baked in: it is covered with a blank strip of the same artwork, then this card's own details are written over it
    const strip = (x, y, w, h) => '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" viewBox="' + x + ' 640 ' + w + ' ' + h + '"><image href="assets/wpass-card2.png" width="686" height="800"/></svg>';
    const wpassArt = (nm, num) => '<svg class="wp-pass" viewBox="0 0 686 800" role="img" aria-label="Tap and Play card in Apple Wallet: ' + nm + ', card ending ' + num.slice(-4) + ', BLVD World"><image href="assets/wpass-card2.png" width="686" height="800"/>' + strip(20, 450, 650, 50) + strip(20, 548, 450, 50) + '<g class="wp-tx"><text x="29" y="483">' + nm + '</text><text x="281" y="483">' + num + '</text><text x="31" y="581">December 31, 2026</text></g></svg>';
    const c = cur(), nm = c.name.toLowerCase().split(' ')[0].replace(/^\w/, m => m.toUpperCase()), num = frontOf(c) + ' ' + c.last4;
    const SHARE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M6 11H5.500A1.500 1.500 0 0 0 4 12.500v6A1.500 1.500 0 0 0 5.500 20h13a1.500 1.500 0 0 0 1.500-1.500v-6a1.500 1.500 0 0 0-1.500-1.500H18"/></svg>';
    const MORE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.500" cy="12" r="1.600"/><circle cx="12" cy="12" r="1.600"/><circle cx="18.500" cy="12" r="1.600"/></svg>';
    const trail = '<div class="wp-act"><button class="bi" data-act="toast" data-m="Share pass" aria-label="Share pass">' + SHARE + '</button><button class="bi" data-act="toast" data-m="More options" aria-label="More options">' + MORE + '</button></div>';
    return `${hdr({ lead: 'back', title: '', trailHtml: trail })}
    <div class="body wp-body">${wpassArt(nm, num)}
      <div class="wp-hold"><img src="assets/wpass-hold.png" alt=""><span>Hold Near Reader</span></div></div>`;
  },
  pickcard() { return SCREENS.allcards(); },
};

const SHEETS = {
  details() {
    const d = S.draft, q = S.detail, dc = S.detailCat || 'rides', C = PCAT[dc], p = pkC(dc, q), dq = S.dq, pkg = dPkg(d);
    const games = [['Star Flyers', 'iron-gwazi'], ['Air maxx', 'steel-vengeance'], ['Amazonia Awakens', 'iron-gwazi'], ['Cable Cars', 'steel-vengeance']];
    const fq = dc === 'rides' ? FR(q) : 0, ft = freeTxt(fq);
    const _w = () => '';
    const tag = fq ? pkOffer(false, dq * fq) : `<span class="tag l">${ic('percent', 16)}Save ${p.pct}%</span>`;
    return `<div class="drawer pri full pkv2">${pkHead()}<div class="db" style="flex:1"><div class="pk-hero"><video src="assets/video/rides-${q}.mp4" poster="assets/${q === 5 ? 'iron-gwazi' : 'steel-vengeance'}.webp" autoplay muted loop playsinline></video></div>
        <div class="dp pk-ttl">
          <div class="dtop">${q === 10 ? `<span class="best"><svg viewBox="0 0 12 12"><path d="M6 .6l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 8.7 2.7 10.6l.8-3.7L.7 4.4 4.4 4z" fill="currentColor"/></svg>BEST VALUE</span>` : ''}
            <div class="dtr"><div><div class="h22">${dc === 'rides' ? pkName(q) : p.t}</div><div class="t13 sec" style="margin-top:4px">${fq ? 'Digital card · Use instantly' : pkg ? 'Digital card' : (p.s ? p.s + ' · ' : '') + C.label + ' ' + PASS_NAME}</div></div>
              <div class="dpr"><span class="sar h22" style="gap:4px">${ic('sar', 14)}${p.p}</span><span class="wv"><em>Worth</em>${ic('sar', 12)}${p.w}</span></div></div>
            ${fq ? pkBonusLine(dq * fq) : tag}</div></div>
        ${pkGames(pkg)}
        ${pkTnc(pkg ? ['Valid only on the day you choose.', 'Unused rides expire at 11:00 PM.', 'Use them on eligible rides only.', 'Can’t be moved to another person or card.', 'Packages can’t be refunded or exchanged.', 'Entry tickets are sold separately.'] : ['Your 24 hours start at your first scan at the venue.', 'A pass you haven’t started is valid until the end of the season.', 'Use it only on ' + C.many + '.', 'Can’t be moved to another person or card.', 'Passes can’t be refunded or exchanged.', 'Entry tickets are sold separately.'])}</div>
      <div class="ddock"><div class="dq"><div class="step"><button class="bi s" data-act="ddec" ${dq <= 1 ? 'disabled' : ''}>${ic('minus', 20)}</button><span>${dq}</span><button class="bi s" data-act="dinc">${ic('plus', 20)}</button></div>
          <div class="tt"><span class="t12 sec">Total</span><span class="sar t15" style="gap:2px">${ic('sar', 12)}${dq * p.p}</span></div></div>
        <div class="btn-row"><button class="btn" data-act="dAdd">Add to cart</button><button class="btn cta" data-act="dBook">Book now${ic('arrow', 20)}</button></div></div></div>`;
  },
  how() {
    const step = (n, a, b) => `<div class="s"><div class="n">${n}</div><div><b>${a}</b><small>${b}</small></div></div>`;
    const note = (a, b) => `<div class="nb"><b>${a}</b><small>${b}</small></div>`;
    if (isPkg()) return `<div class="drawer pri how"><div class="dh"><div class="h22">How rides work</div>${bi('close', 'sheetx')}</div><div class="db">
      <div class="step3">${step(1, 'Choose the day of your visit', 'Your rides can be used only on that day.')}${step(2, 'Rides are added to your card', 'No paper tickets needed.')}${step(3, 'Scan your QR at the ride', 'Each scan uses 1 ride.')}</div>
      <div class="step3 nt">${note('Packages cost less', 'A package costs less than paying for each ride separately.')}${note('Rides and cash balance are separate', 'Your rides and your cash balance are tracked separately.')}${note('Entry ticket not included', 'You need a separate entry ticket for Boulevard World.')}</div></div>
      <div class="fdock">${dockBtn('Choose rides', 'chooseRides')}</div></div>`;
    return `<div class="drawer pri how"><div class="dh"><div class="h22">How ${PASS_NAME}es work</div>${bi('close', 'sheetx')}</div><div class="db">
      <div class="step3">${step(1, 'Choose rides, skill games or activities', 'Each kind is its own pass. No date to pick.')}${step(2, 'Passes are added to your card', 'No paper tickets needed.')}${step(3, 'Scan your QR at the venue', 'Your first scan starts 24 hours. Each scan uses 1.')}</div>
      <div class="step3 nt">${note('Passes cost less', 'A pass costs less than paying each time.')}${note('Passes and cash are separate', 'Your passes and your cash balance are tracked separately.')}${note('Entry ticket not included', 'You need a separate entry ticket for Boulevard World.')}</div></div>
      <div class="fdock">${dockBtn('Choose a pass', 'chooseRides')}</div></div>`;
  },
  faq() {
    const c = cur(), rides = !cashOnly(), bonus = bonusOn() && (!spendOnly(c) || c.bonus > 0), free = (FR(5) > 0 || FR(10) > 0) && !spendOnly(c), adds = !spendOnly(c);
    const items = [
      !adds && [rides ? 'Can I add cash or rides?' : 'Can I add cash?', 'No. This card is shared with you, so only its owner can add to it. You can spend what is on it.'],
      rides && adds && (isPkg() ? ['How do I add rides?', 'Tap Add rides package, pick a day and choose a package.'] : ['How do I add a pass?', 'Tap Add Play Pass, pick rides, skill games or activities and choose a pack.']),
      rides && (isPkg() ? ['Do my rides expire?', 'Yes. Rides work only on the day you picked, until 11:00 PM.'] : ['When does my pass start?', 'On your first scan at the venue. You then have 24 hours to use it. A pass you haven’t started is valid until the end of the season.']),
      rides && !isPkg() && ['Can I have more than one pass?', 'Yes. You can use one pass of each kind at the same time: rides, skill games and activities. The one already started is used first.'],
      rides && free && ['Are free rides different?', isPkg() ? 'No. They are added with the package, counted in your rides balance and expire the same day at 11:00 PM.' : 'No. They are added with the pass, counted in it and expire with it.'],
      adds && ['How do I add cash?', 'Tap Add cash and enter an amount. A card can hold up to SAR ' + LIM() + '.'],
      ['Does my cash expire?', 'No. Cash stays on your card until the end of the Riyadh season.'],
      bonus && adds && ['What is bonus cash?', 'Extra cash you get when you add certain amounts. Look for it in the App exclusive offers.'],
      bonus && ['When does bonus cash expire?', 'Today at ' + BXP + '. Unused bonus cash is removed and shown in Recent activity.'],
      ['Can I get a refund?', (p => 'No. ' + p.slice(0, -1).join(', ') + (p.length > 1 ? ' and ' : '') + p[p.length - 1])(['Cash'].concat(rides ? ['rides'] : [], bonus ? ['bonus cash'] : [])) + ' can’t be refunded or withdrawn.'],
      ['Where can I see my payments?', 'In Recent activity on My cards. Tap View all for the full list.'],
      ['Why is my card inactive?', 'An inactive card can’t be topped up or shared, and it can’t be reactivated. You can still see its balance and history, or remove it.'],
      ['How do I remove a card?', 'Go to More actions and tap Remove card. The balance must be empty first.']
    ].filter(Boolean);
    return `<div class="drawer pri how faqs"><div class="dh"><div class="h22">FAQs</div>${bi('close', 'sheetx')}</div><div class="db"><div class="faq">${items.map(([q, a], i) => `<details name="faq"${i === 0 ? ' open' : ''}><summary><b>${q}</b>${ic('chevD', 16)}</summary><p>${a}</p></details>`).join('')}</div></div></div>`;
  },
  cashhow() {
    const step = (n, a, b) => `<div class="s"><div class="n">${n}</div><div><b>${a}</b><small>${b}</small></div></div>`;
    const note = (a, b) => `<div class="nb"><b>${a}</b><small>${b}</small></div>`;
    return `<div class="drawer pri how"><div class="dh"><div class="h22">How cash balance works</div>${bi('close', 'sheetx')}</div><div class="db">
      <div class="step3">${step(1, 'Add cash to your card', 'You can add up to SAR ' + LIM() + ' in your card.')}${step(2, 'Keep it through the season', 'Your balance stays on the card until the end of the Riyadh season.')}</div>
      <div class="step3 nt">${bonusOn() ? note('Bonus cash expires at EOD', 'Use by ' + BXP + ' or it will be removed from the cash balance.') : ''}${note('No refunds or withdrawals', bonusOn() ? 'Cash and bonus cash can’t be refunded or taken out.' : 'Cash can’t be refunded or taken out.')}</div></div>
      <div class="fdock">${dockBtn('Add cash', 'cash')}</div></div>`;
  },
  deal() {
    const d = S.draft, P = pk(d.vd), k = Math.floor(d.q5 / 2), rem = d.q5 - k * 2;
    const selTotal = d.q5 * P[5].p, altTotal = k * P[10].p + rem * P[5].p, saveAmt = selTotal - altTotal;
    const p5 = pkName(5), p10 = pkName(10);
    const title = FR(10) ? 'Get Value deal + for less' : 'Get 10 rides for less';
    const price = n => `<span class="sar dp">${ic('sar', 14)}${n}</span>`;
    const altRows = `<div class="dr"><span>${k} × ${p10}</span>${price(k * P[10].p)}</div>${rem ? `<div class="dr"><span>${rem} × ${p5}</span>${price(rem * P[5].p)}</div>` : ''}`;
    return `<div class="drawer pri dealsh"><div class="dh"><div class="h22">${title}</div>${bi('close', 'sheetx')}</div><div class="db" style="padding:0 20px 8px">
      <div class="dbox"><div class="t13 sec">Your selection</div><div class="dr" style="margin-top:2px"><span>${d.q5} × ${p5}</span>${price(selTotal)}</div></div>
      <div class="dswap">${ic('swap', 20)}</div>
      <div class="dbox">${altRows}<div class="ddash"></div><div class="dr"><span>${rem ? 'Total' : (FR(10) ? 'Total for Value deal +' : 'Total for 10 rides')}</span>${price(altTotal)}</div>
        <div class="dr save"><span>Switch &amp; you’ll save</span>${price(saveAmt)}</div></div></div>
      <div class="fdock" style="height:auto;padding:16px 20px 34px;display:flex;flex-direction:column;gap:16px">
        <button class="btn" data-act="switch">${ic('swap', 20)}Switch</button><button class="btn sec" data-act="keep">Continue with my selection</button></div></div>`;
  },
  cfilter() {
    const f = S.fd || { tab: S.tab, zone: S.zc }, src = f.tab === 'active' ? S.cards : S.inactive;
    if (f.zone >= 0 && !src.some(c => c.zone === f.zone)) f.zone = -1;
    const n = z => src.filter(c => z < 0 || c.zone === z).length, sub = z => n(z) + (n(z) === 1 ? ' card' : ' cards');
    const row = (z, t) => `<button class="cf-row" role="radio" aria-checked="${f.zone === z}" data-act="cfzone" data-z="${z}"><span class="tx"><b>${t}</b><small>${sub(z)}</small></span><span class="rad ${f.zone === z ? 'on' : ''}" style="${f.zone === z ? '' : 'border-width:1px;border-color:var(--border-secondary)'}">${f.zone === z ? ic('check', 16) : ''}</span></button>`;
    return `<div class="drawer cfs"><div class="dh"><div class="h22">Filter</div>${bi('close', 'sheetx')}</div><div class="db">
      <div class="cf-l">Card status</div><div class="seg" role="tablist"><button class="${f.tab === 'active' ? 'on' : ''}" data-act="cftab" data-t="active">Active</button><button class="${f.tab === 'inactive' ? 'on' : ''}" data-act="cftab" data-t="inactive">Inactive</button></div>
      <div class="cf-l">Zone</div><div class="cf-rows" role="radiogroup" aria-label="Zone">${row(-1, 'All zones')}${ZONES.map((z, i) => n(i) > 0 ? row(i, z[0]) : '').join('')}</div></div>
      <div class="fdock"><div class="btn-row"><button class="btn sec" data-act="cfreset">Reset</button>${dockBtn('Apply', 'cfapply')}</div></div></div>`;
  },
  zone() {
    const z = S.draft.zone, picked = LIVE_ZONES.includes(z) && !zoneFull(z);
    // option without labels: the event name leads, then date and venue on their own lines (no icons, no time)
    const line = v => `<span class="zc-l">${v}</span>`;
    const more = (i, t) => `<button class="zc-more" data-act="zinfo" data-i="${i}" aria-label="Event details for ${ZONES[i][0]}">${t}${ic('chevR', 16)}</button>`;
    const plain = (e, i) => `<span class="zc-d zc-plain"><span class="zc-hr"><b class="zc-en">${e.name}</b>${more(i, 'Event details')}</span>${line(e.date)}${line(e.venue)}</span>`;
    const cell = (k, v) => `<span class="zc-c"><span class="zc-k">${k}</span><span class="zc-v">${v}</span></span>`;
    const opt = i => { const x = ZONES[i], e = ZONE_EVENT[i], full = zoneFull(i), on = z === i && !full;
      return `<div tabindex="0" class="zc${on ? ' on' : ''}${full ? ' dis' : ''}" ${full ? `data-act="toast" data-m="Card limit reached" data-s="You can add only up to ${MAX_ZONE_CARDS} cards per zone." data-tone="err" aria-disabled="true"` : `data-act="zone" data-i="${i}" role="radio" aria-checked="${on}"`}>
          <span class="zc-top"><img class="zc-art" src="${zoneArt(i)}" alt=""><span class="zc-n"><b>${x[0]} card</b><small>${full ? MAX_ZONE_CARDS + ' of ' + MAX_ZONE_CARDS + ' cards added' : x[1]}</small></span>${full ? '' : `<span class="rad ${on ? 'on' : ''}">${on ? ic('check', 16) : ''}</span>`}</span>
          ${OPT.zdet === 'plain' ? plain(e, i) : `<span class="zc-d"><span class="zc-hr"><b class="zc-dt">Event details</b>${more(i, 'View details')}</span><span class="zc-grid">${cell('Event', e.name)}${cell('Venue', e.venue)}${cell('Date', e.date)}${zoneTime(e) ? cell('Time', zoneTime(e)) : ''}</span></span>`}
        </div>`; };
    return `<div class="drawer"><div class="dh"><div><div class="h22">Choose your event</div><small>Each card works at one event only.</small></div>${bi('close', 'sheetx')}</div><div class="db">
      <div class="zc-list" role="radiogroup" aria-label="Choose your event card">${LIVE_ZONES.map(opt).join('')}</div></div>
      <div class="fdock">${dockBtn(picked ? `Add ${ZONES[z][0]} card` : 'Choose a card', 'zoneGo', { dis: !picked })}</div></div>`;
  },
  zoneinfo() {
    // everything about the event as ONE event card (same style as the home rails), full width
    const i = S.zinfo || 0, x = ZONES[i], e = ZONE_EVENT[i] || { name: x[0], date: '', time: '', venue: '' };
    const home = i === 0 ? EVENTS.find(v => v.img === 'event-3') : null;
    const img = home ? 'assets/' + home.img + '.png' : 'assets/event-wonder.webp', title = e.name;
    return `<div class="drawer"><div class="dh"><div class="h22">Event details</div>${bi('close', 'zback')}</div><div class="db">
      <div class="zi"><div class="hx-ev"><div class="hx-img" style="background-image:url(${img})"></div>
        <small>${[e.date, zoneTime(e)].filter(Boolean).join(' · ')}</small><b>${title}</b><small>${e.venue}</small>
        ${e.about ? `<p class="zi-about">${e.about}</p>` : ''}
        <small class="zi-note">Card ${x[1].replace('Expires', 'expires')}. Works only at ${e.name}. Entry ticket not included.${zoneFull(i) ? ` ${MAX_ZONE_CARDS} of ${MAX_ZONE_CARDS} cards added.` : ''}</small></div>
        <button class="phys" data-act="zbook"><span class="at"><b class="h18">Don’t have entry tickets?</b><small>Book entry tickets + Tap &amp; Play card</small></span>${ic('chevR', 16)}</button></div></div>
      <div class="fdock">${dockBtn(`Add ${x[0]} card`, 'zadd', { dis: zoneFull(i) })}</div></div>`;
  },
  daypassed() {
    return `<div class="drawer"><div class="dh"><div class="h22">That day has passed</div>${bi('close', 'sheetx')}</div><div class="db" style="padding:0 20px 16px"><p class="t15 sec">The day you picked is over while you were checking out. You haven’t been charged. Pick a new day to continue.</p></div>
      <div class="fdock">${dockBtn('Pick a new day', 'repick')}</div></div>`;
  },
  activity() {
    const t = cashOnly() ? 'cash' : (S.draft?.logTab || 'pkg'), c = cur();
    const all = window.famFullLog ? famFullLog(c) : c.log, rows = t === 'cash' ? all.filter(r => !r.unit) : all.filter(r => r.unit);
    return `<div class="drawer pri"><div class="dh"><div><div class="h22">Recent activity</div><small>Card number: •••• ${c.last4}</small></div>${bi('close', 'sheetx')}</div>
      <div class="db" style="padding:0 20px 34px;min-height:200px">${cashOnly() ? '' : `<div class="seg" style="margin-bottom:8px"><button class="${t === 'pkg' ? 'on' : ''}" data-act="logtab" data-t="pkg">Packages</button><button class="${t === 'cash' ? 'on' : ''}" data-act="logtab" data-t="cash">Cash</button></div>`}${rows.length ? rows.map((r, i) => logRow(r, i === rows.length - 1)).join('') : '<p class="t15 sec" style="padding:24px 0">No activity yet.</p>'}</div></div>`;
  },
  refund() {
    const r = cur().log.find(x => x.rid === S.rfId) || {}, done = r.rf === 'done', now = new Date(), p = n => String(n).padStart(2, '0');
    const dt = p(now.getDate()) + '/' + p(now.getMonth() + 1) + '/' + now.getFullYear() + ' ' + p(now.getHours()) + ':' + p(now.getMinutes()), amt = fmt(Math.abs(r.v || 0));
    const sar = n => '<span class="sar">' + ic('sar', 14) + n + '</span>';
    return `<div class="drawer pri"><div class="dh"><div><div class="h22">Refund status</div><small>${done ? 'Completed on' : 'Initiated on'}: ${dt}</small></div>${bi('close', 'sheetx')}</div><div class="db" style="padding:0 20px 34px">
      <div class="rf-box"><div class="rf-r"><span>Amount paid</span>${sar(amt)}</div><div class="rf-r"><span>Payment status</span><b>Successful</b></div><div class="rf-r"><span>Transaction status</span><b>Failed</b></div>
        <div class="rf-in"><div class="rf-h"><div><small>Refund amount</small><div class="rf-a">${sar(amt)}</div></div><span class="rf-chip ${done ? 'ok' : ''}">${done ? 'Completed' : 'Initiated'}</span></div><small>Refund to</small><div class="rf-v">Original Payment Method - Apple Pay</div></div>
        <div class="rf-id"><div><small>Transaction ID</small><div class="rf-v">${r.ref || 'TXN0000000'}</div></div><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="7" y="7" width="9" height="9" rx="2"/><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/></svg></div>
        <p class="t13 sec">${done ? 'SAR ' + amt + ' credited back to your original payment method on ' + dt.replace(' ', ' • ') + '.' : 'SAR ' + amt + ' will be credited back to your original payment method within 24 - 48 hours.'}</p></div>
      <div class="h22" style="margin-top:24px">Need help?</div><p class="t15 sec" style="margin-top:6px">${done ? 'Haven’t received your refund? Reach out to us with your transaction ID for help.' : 'If your refund hasn’t arrived within 48 hours, contact us with your transaction ID.'}</p>
      <button class="btn sec rf-help" data-act="toast" data-m="Support will contact you">Get help</button></div></div>`;
  },
  passes() {
    const c = cur(), k = S.pk || 'rides', C = PCAT[k], ps = m2Order(c).filter(r => r.cat === k), first = ps.find(r => r.start);
    const hist = (c.log || []).filter(r => r.cat === k && r.unit && r.v < 0);
    const usedOn = r => hist.filter(h => (h.pid || (first && first.id)) === r.id);
    const st = r => { const x = rideSt(r, c); return x === 'expired' ? 'Expired' : r.n === 0 ? 'All used' : !r.start ? 'Ready to start' : (x === 'soon' ? 'Ending soon · ' : 'Active · ') + fmtLeft(passLeftMs(r)) + ' left'; };
    const one = (r, i) => { const h = usedOn(r); return '<details class="vfs-i pk-d"' + (i === 0 ? ' open' : '') + '><summary><span class="pk-s"><b>' + r.n + ' / ' + r.tot + ' ' + C.many + ' left</b><small>' + st(r) + '</small></span>' + ic('chevD', 20) + '</summary>'
      + (h.length ? '<div class="vfaq-g pk-g">Where you used it</div>' + h.map((x, j) => logRow(x, j === h.length - 1)).join('') : '<p>Not used yet. Your first scan at the venue shows up here.</p>') + '</details>'; };
    return `<div class="drawer pri"><div class="dh"><div class="h22">${C.label}</div>${bi('close', 'sheetx')}</div><div class="db pk-db">${ps.map(one).join('')}</div></div>`;
  },
  // Packages + Cash: today's rides are used up, offer to start the next day's pack
  nextday() {
    const p = nextPkg(cur()); if (!p) return '';
    const w = nextWhen(p), n = p.n === 1 ? 'ride' : 'rides';
    return `<div class="drawer"><div class="dh"><div class="h22 nd-t">Use ${w === 'tomorrow' ? 'tomorrow’s rides' : 'rides for ' + w}?</div>${bi('close', 'sheetx')}</div>
      <div class="db nd-b"><p class="t15 sec">Today’s rides are all used. Start your package for ${w} to keep riding.</p>
        <div class="m2 nd-pk"><div class="m2-in"><div class="rp-days one">${rpDay(p, true)}</div></div></div>
        <div class="msg nd-note"><p>After you start, you have 24 hours to use all ${p.n} ${n}.</p></div></div>
      <div class="fdock cs"><div class="btn-row stack">${dockBtn('Start package', 'nextgo')}${cur().cash > 0 ? '<button class="btn sec" data-act="nextcash">Pay with cash instead</button>' : '<button class="btn sec" data-act="sheetx">Not now</button>'}</div></div></div>`;
  },
  remove() {
    const c = cur(), blocked = c.cash > 0 || totalRides(c) > 0;
    return `<div class="drawer"><div class="dh"><div class="h22">Remove card</div>${bi('close', 'sheetx')}</div><div class="db">
      <div class="rmbox">${fCard(c)}<div class="trash">${ic('trash', 24)}</div></div>
      <div style="padding:0 20px 8px">${blocked ? '<div class="rm-warn"><b>This card still has an active balance</b><small>Removing this card will make this balance inaccessible.</small></div>' : ''}<div class="h22" style="margin-top:16px">${blocked ? 'Are you sure you want to remove this card?' : 'Remove this card?'}</div><p class="t15 sec" style="margin-top:8px">${blocked ? 'This action can’t be undone. Once removed, it will no longer appear in your account.' : 'This card has no remaining cash balance. Once removed, it will no longer appear in your account.'}</p></div></div>
      <div class="fdock cs"><div class="btn-row stack">${dockBtn('Keep card', 'sheetx')}<button class="btn sec" data-act="rm">Remove card</button></div></div></div>`;
  },
};

// ---------- card carousel ----------
// Centre card 300x200, neighbours 240x160 at 30% opacity (Figma: 16px gap, ~29px peek). Swipe, tap a neighbour, use the dots or arrow keys.
const CC_STEP = 296;
const ccPos = (k, dx = 0) => `transform:translateX(${k * CC_STEP + dx}px) scale(${k ? 0.8 : 1});opacity:${k === 0 ? 1 : Math.abs(k) === 1 ? 0.3 : 0};z-index:${k === 0 ? 2 : 1}`;
function ccLayout(dx = 0, anim = true) {
  document.querySelectorAll('#car .cc').forEach(el => {
    const k = +el.dataset.i - S.cur;
    el.style.transition = anim ? '' : 'none';
    // parallax: the card tilts toward the swipe, its text slides faster than the card and the artwork a little slower
    const p = Math.max(-1.2, Math.min(1.2, (k * CC_STEP + dx) / CC_STEP)), ca = el.querySelector('.card'), cv = el.querySelector('.cover'), im = el.querySelector('.card img');
    el.style.transform = `perspective(900px) translateX(${k * CC_STEP + dx}px) scale(${k ? 0.8 : 1}) rotateY(${(-p * 9).toFixed(2)}deg)`;
    const tr = anim ? '' : 'none';
    if (cv) { cv.style.transition = tr; cv.style.transform = `translateX(${(p * 22).toFixed(1)}px)`; }
    if (im) { im.style.transition = tr; im.style.transform = `translateX(${(-p * 6).toFixed(1)}px) scale(1.04)`; }
    el.style.opacity = k === 0 ? 1 : Math.abs(k) === 1 ? 0.3 : 0;
    el.style.zIndex = k === 0 ? 2 : 1;
  });
}
let ccTimer;
function setCard(i) {
  const n = list().length;
  if (i < 0 || i >= n || i === S.cur) { ccLayout(0, true); return; }
  S.cur = i; ccLayout(0, true);
  document.querySelectorAll('.dots .d i').forEach((d, j) => d.classList.toggle('on', j === i));
  clearTimeout(ccTimer); ccTimer = setTimeout(draw, 320);
}
let drag = null;
const MC_SINGLE = true;
// My cards -> All cards: the card goes back to its place in the deck
// the card flies between pages as a 300 x 200 card scaled like the real one, so its text, corners and shadow match at both ends
let FLY_S = 0.75;   // flight time in seconds (a debug hook: FLY_S = 4 to watch it slowly)
let SLEEVE_S = 0.42;   // the sleeve loads first; the cards start once it is up (seconds)
function flyCard(c, r0, r1, finish, cf, ct, zi, dl) {
  dl = dl || 0;
  // rects come from the page (scaled when the phone frame is zoomed to fit the window); the card lives inside the frame, so convert them
  const scr = document.getElementById('screen'), sr = scr.getBoundingClientRect(), z = sr.width / (scr.offsetWidth || 390) || 1;
  const k0 = r0.width / z / 300, k1 = r1.width / z / 300;
  const dx = (r0.left + r0.width / 2 - (r1.left + r1.width / 2)) / z, dy = (r0.top + r0.height / 2 - (r1.top + r1.height / 2)) / z;
  const fly = document.createElement('div'); fly.className = 'flycard'; fly.innerHTML = card(c, 'big');
  fly.style.cssText = 'left:' + ((r1.left + r1.width / 2 - sr.left) / z - 150) + 'px;top:' + ((r1.top + r1.height / 2 - sr.top) / z - 100) + 'px;transform:translate(' + dx + 'px,' + dy + 'px) rotate(' + (r0.rot || 0) + 'deg) scale(' + k0 + ')';
  const clip = p => 'inset(0 0 ' + p + '% 0 round 17.14px)', hasClip = cf != null || ct != null; if (hasClip) fly.style.clipPath = clip(cf || 0); if (zi != null) { fly.style.zIndex = zi; fly.classList.add('sl'); }
  scr.appendChild(fly); fly.getBoundingClientRect();
  requestAnimationFrame(() => { fly.style.transition = 'transform ' + FLY_S + 's cubic-bezier(.2,.9,.2,1) ' + dl + 's, box-shadow ' + FLY_S + 's ' + dl + 's' + (hasClip ? ', clip-path ' + FLY_S + 's cubic-bezier(.2,.9,.2,1) ' + dl + 's' : ''); fly.style.transform = 'translate(0px,0px) rotate(' + (r1.rot || 0) + 'deg) scale(' + k1 + ')'; if (hasClip) fly.style.clipPath = clip(ct || 0); fly.classList.add('land'); });
  setTimeout(() => { finish(); fly.remove(); }, (FLY_S + dl) * 1000 + 30);
  return fly;
}
// the two cards peeking behind the front one in the sleeve, as full-size card rects (card width inset on both sides, raised a little)
// the cards that sit behind the selected one in the deck: the previous two in the list
function behindCards(c) {
  // the sleeve holds the selected card's own zone: the next cards are always from the same zone
  const pool = S.cards.filter(x => x.zone === c.zone);
  const asc = [...pool].sort((x, y) => +x.last4 - +y.last4), n = asc.length, i = asc.indexOf(c); if (i < 0 || n < 2) return [];
  return [asc[(i + 1) % n], asc[(i + 2) % n]].filter((x, k, arr) => x !== c && arr.indexOf(x) === k).slice(0, 2);
}
function layerRect(R, k) {
  // same depth and tilt as the cards behind the front one in the deck: 94% / 88% size, -5 / -10 degrees
  const z = R.width / 350, w = R.width * (k === 1 ? 0.94 : 0.88), cx = R.left + R.width / 2;
  return { left: cx - w / 2, top: R.top - (k === 1 ? 16 : 28) * z, width: w, height: w * 2 / 3, rot: 0 };
}
// the next two cards behind the front one in the deck (rect + card), nearest first
function coverFade(f, out, dl) {
  dl = dl || 0;
  const cv = f.querySelector('.cover'); if (!cv) return;
  cv.style.opacity = out ? 1 : 0;
  requestAnimationFrame(() => { cv.style.transition = 'opacity ' + (FLY_S * 0.4) + 's ease ' + (dl + (out ? 0 : FLY_S * 0.3)) + 's'; cv.style.opacity = out ? 0 : 1; });
}
function deckBehind() {
  const scr = document.getElementById('screen'), z = scr.getBoundingClientRect().width / (scr.offsetWidth || 390) || 1;
  return [...document.querySelectorAll('.acs')].filter(e => !e.classList.contains('front') && +getComputedStyle(e).opacity > 0.3).sort((x, y) => (+y.style.zIndex) - (+x.style.zIndex)).slice(0, 2)
    .map(e => {
      // keep the deck's own tilt and depth: rotation and scale come from the card's transform, the box is the un-tilted card
      const m = new DOMMatrix(getComputedStyle(e).transform), sc = Math.hypot(m.a, m.b), rot = Math.atan2(m.b, m.a) * 180 / Math.PI, cc = e.querySelector('.acs-c'), b = cc.getBoundingClientRect();
      const w = cc.offsetWidth * sc * z, h = w * 2 / 3, cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      return { el: e, c: (e.dataset.inact === '1' ? S.inactive : S.cards)[+e.dataset.i], r: { left: cx - w / 2, top: cy - h / 2, width: w, height: h, rot } };
    });
}
// the strip of the card in the bottom sleeve on the QR screen, as a full-size card rect (its lower part is hidden by the sleeve)
function sleeveRect() {
  const scr = document.getElementById('screen'), sr = scr.getBoundingClientRect(), z = sr.width / (scr.offsetWidth || 390) || 1, H = scr.offsetHeight || 844, w = 350;
  return { left: sr.left + 20 * z, top: sr.top + (H - 107) * z, width: w * z, height: w * 2 / 3 * z };
}
// the grab cursor only shows on rows that really scroll sideways
const GRAB_SEL = '.pcards, .hx-car, .hx-rail, .rdays, .offers, #dayRow, .pk-games, .m2-days, .rp-days, .m2o-r, .acbar, .u-fchips, .u3-tags, .u-strip .mts';
function syncGrab() { document.querySelectorAll(GRAB_SEL).forEach(el => el.classList.toggle('noscroll', el.scrollWidth <= el.clientWidth + 1)); }
addEventListener('resize', syncGrab);
function acReturn() {
  if (S.acBusy) return; S.acBusy = true;
  document.querySelectorAll('.panel, .dock, .pinblur, #car .cc:not(.f)').forEach(e => { e.style.transition = 'opacity .16s ease'; e.style.opacity = '0'; });
  setTimeout(() => { S.acBusy = false; acReturnGo(); }, 170);
}
function acReturnGo() {
  const el = document.querySelector('#car .cc.f .card.big'), r0 = el ? el.getBoundingClientRect() : null, inact = S.tab === 'inactive';
  S.acz = -1; S.acin = inact; S.acstart = { i: S.cur, inact }; S.acfrom = r0 ? { l: r0.left, t: r0.top, w: r0.width, h: r0.height } : null;
  if (S.stack[S.stack.length - 1] === 'allcards') back(); else go('allcards');
}
document.addEventListener('pointerdown', e => { const car = e.target.closest('#car'); if (car && !e.target.closest('.cqr-hit') && list().length > 0) drag = { id: e.pointerId, y: e.clientY, x: e.clientX, dx: 0, moved: false, t: performance.now(), tgt: e.target.closest('.cc') }; });
// ---------- My cards: one card on the page, swipe for the next / previous card ----------
// Only the card on screen is loaded. The neighbours come from the card list (the same list All cards shows), so nothing is preloaded:
// the card face shows at once, its balances and activity load after the swipe settles, and a card that was already opened is kept.
const SWIPE_PX = 50, SETTLE_MS = 450, DOTS_MAX = 7;
// dots follow the same zone and order; with many cards only a window of them shows, so the row stays short
// "Change card" button replaces the dots: it opens All cards (filtered to this zone)
function ccDots() {
  return '';   // 20 Dec 2026: owner removed the Change card button from My card (Back still opens All cards)
  if (list().length < 2) return '';
  return '<div class="mcdots"><button class="mcchg" data-act="allcardsz" data-z="' + cur().zone + '">' + '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 4.5V3.2c0-.4.3-.7.7-.7h7.1c.4 0 .7.3.7.7v5.6c0 .4-.3.7-.7.7h-1.3"/><rect x="1.5" y="5.5" width="9.5" height="8" rx="1.2"/></svg>' + '<span>Change card</span></button></div>';
}
const ccOrder = () => { const z = cur().zone; return list().map((c, i) => [c, i]).filter(x => x[0].zone === z).sort((a, b) => +a[0].last4 - +b[0].last4).map(x => x[1]); };   // only cards of the same zone, in the All cards order
const ccNeighbour = dir => { const o = ccOrder(), p = o.indexOf(S.cur); return p < 0 || o.length < 2 ? null : o[(p + dir + o.length) % o.length]; };   // loops: before the first card comes the last, after the last comes the first
const ccReduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function ccSwipe(dir) { ccTo(ccNeighbour(dir), dir); }
function ccTo(next, dir) {
  const el = document.querySelector('#car .cc.f'), motion = !ccReduce();
  if (next == null) { if (el && motion) el.animate([{ transform: 'translateX(' + dir * -14 + 'px)' }, { transform: 'translateX(0)' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.4)' }); return; }   // only one card in the zone: it bounces back
  if (S.swBusy) return; S.swBusy = true; (S.seen2 = S.seen2 || {})[cur().id] = 1;   // the card you came from is already loaded
  // 1) the card leaves the screen in the swipe direction, 2) the next card is loaded, 3) it zooms in from the centre
  const enter = () => {
    if (S.screen !== 'home') { S.swBusy = false; return; }   // an add page was opened mid-swipe: it keeps the card it was opened for
    S.cur = next; S.sheet = null; const c = cur(), seen = (S.seen2 = S.seen2 || {}), cached = !!seen[c.id]; draw();
    const nel = document.querySelector('#car .cc.f'), pc = document.querySelector('#screen .panel'), wait = cached ? 140 : SETTLE_MS;
    if (nel && motion) { nel.style.transition = 'none'; nel.style.opacity = '0'; }
    const pill = document.querySelector('#car .mcdots'); if (pill && motion) { pill.style.transition = 'none'; pill.style.opacity = '0'; pill.style.transform = 'translateY(6px)'; }   // the Change card pill waits until the card and its data are in
    if (!cached && pc) pc.classList.add('mc-load');
    let sk = null; const car = document.getElementById('car');
    if (!cached && nel && car && motion) { const r = nel.querySelector('.card.big').getBoundingClientRect(), cr = car.getBoundingClientRect(); sk = document.createElement('div'); sk.className = 'cc-skel'; sk.setAttribute('aria-hidden', 'true'); sk.style.cssText = 'left:' + (r.left - cr.left) + 'px;top:' + (r.top - cr.top) + 'px;width:' + r.width + 'px;height:' + r.height + 'px'; car.appendChild(sk); }   // card-shaped shimmer while the card loads
    setTimeout(() => {
      seen[c.id] = 1; if (pc) pc.classList.remove('mc-load'); if (sk) sk.remove();
      if (nel && motion) { nel.style.opacity = ''; nel.style.transition = ''; nel.animate([{ opacity: 0, transform: 'translateY(22px) scale(.78)' }, { opacity: 1, transform: 'translateY(-4px) scale(1.03)', offset: .7 }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }); }
      if (pill && motion) setTimeout(() => { pill.style.transition = 'opacity .3s ease, transform .3s cubic-bezier(.2,.8,.3,1)'; pill.style.opacity = ''; pill.style.transform = ''; }, 380);
      setTimeout(() => { S.swBusy = false; }, motion ? 420 : 0);
    }, motion ? wait : 0);
  };
  if (el && motion) { el.style.transition = 'transform .26s cubic-bezier(.5,0,.9,.6), opacity .26s ease-in'; el.style.transform = 'translateX(' + dir * -440 + 'px) rotate(' + dir * -10 + 'deg)'; el.style.opacity = '0.2'; setTimeout(enter, 250); } else enter();
}
document.addEventListener('pointermove', e => {
  if (!drag) return; const s = $('#stage').getBoundingClientRect().width / 390; drag.dx = (e.clientX - drag.x) / s;
  if (Math.abs(drag.dx) > 6) drag.moved = true;
  const el = document.querySelector('#car .cc.f'); if (drag.moved && el) { el.style.transition = 'none'; el.style.transform = 'translateX(' + (drag.dx * 0.6).toFixed(1) + 'px)'; el.style.opacity = String(Math.max(0.5, 1 - Math.abs(drag.dx) / 400)); }
});
const ccRelease = () => { const el = document.querySelector('#car .cc.f'); if (el) { el.style.transition = 'transform .25s cubic-bezier(.2,.9,.3,1), opacity .25s'; el.style.transform = ''; el.style.opacity = ''; setTimeout(() => { el.style.transition = ''; }, 260); } };
document.addEventListener('pointercancel', () => { if (!drag) return; drag = null; ccRelease(); });
document.addEventListener('pointerup', () => {
  if (!drag) return; const d = drag; drag = null;
  if (d.moved) {
    if (Math.abs(d.dx) > SWIPE_PX && S.screen === 'home' && !S.sheet && !S.rmBusy) { ccRelease(); ccSwipe(d.dx < 0 ? 1 : -1); } else ccRelease();
  } else if (d.tgt && S.screen === 'home' && !S.sheet && !S.rmBusy) { const tc = cur(); if (tc && tc.active !== false && !(tc.cash === 0 && totalRides(tc) === 0)) { S.lastUsed = tc.id; go('qr'); } else acReturn(); }   // tap the card: Show QR to pay (All cards: Change card, or the grey card behind)
});
addEventListener('keydown', e => { if (S.screen === 'home' && !S.sheet && !(e.target.closest && e.target.closest('input, textarea'))) { if (e.key === 'ArrowRight') ccSwipe(1); if (e.key === 'ArrowLeft') ccSwipe(-1); } });

// ---------- stack <-> card list transition ----------
// The bottom card stack on the QR screen "opens" into the list on Select card to pay, and the chosen card folds back into it.
const CLIP_STACK = 'inset(-8px -8px 98px -8px round 20px)', CLIP_OPEN = 'inset(-8px -8px -8px -8px round 24px)';
const phoneScale = () => (document.body.classList.contains('mobile') ? 1 : $('#phone').getBoundingClientRect().width / 390);
function ghostFrom(selector, cls) {
  const el = $(selector); if (!el) return;
  const ph = $('#phone').getBoundingClientRect(), sc = ph.width / 390, r = el.getBoundingClientRect();
  const g = el.cloneNode(true);
  Object.assign(g.style, { position: 'absolute', left: (r.left - ph.left) / sc + 'px', top: (r.top - ph.top) / sc + 'px', width: r.width / sc + 'px', height: r.height / sc + 'px', margin: 0, zIndex: 15, pointerEvents: 'none' });
  g.classList.add('ghost', cls); $('#phone').appendChild(g);
  setTimeout(() => g.remove(), 700);
}
// ---------- remove card: the card drops into a big trash can at the bottom ----------
function removeNow() { const c = cur(), arr = base(); arr.splice(arr.indexOf(c), 1); S.cur = 0; S.sheet = null; if (!S.cards.length) S.hasCards = false; if (S.zc >= 0 && !list().length) S.zc = -1; toast('Card removed', 'It no longer shows in My cards.'); home(); }
function rmAnimate(done) {
  const ph = $('#phone'), sb0 = document.querySelector('#screen .body');
  if (!document.querySelector('#car .cc.f .card') || !ph) return false;
  if (S.rmBusy) return true;
  S.rmBusy = true;
  // 1) close the sheet, keep the scroll position, then scroll to the top and hide everything except the card
  const st = sb0 ? sb0.scrollTop : 0;
  S.sheet = null; draw();
  const sb = document.querySelector('#screen .body'); if (sb && st) sb.scrollTop = st;
  document.querySelector('#screen').classList.add('rm-focus');
  if (sb && sb.scrollTop > 0) sb.scrollTo({ top: 0, behavior: 'smooth' });
  const t0 = performance.now();
  const wait = () => { if ((sb && sb.scrollTop > 1 && performance.now() - t0 < 900) || performance.now() - t0 < 380) requestAnimationFrame(wait); else run(); };
  requestAnimationFrame(wait);
  function run() {
  const src = document.querySelector('#car .cc.f .card'); if (!src) { S.rmBusy = false; done(); return; }
  const sc = phoneScale(), p = ph.getBoundingClientRect(), r = src.getBoundingClientRect(), W = p.width / sc, H = p.height / sc;
  const g = src.cloneNode(true);
  Object.assign(g.style, { position: 'absolute', left: (r.left - p.left) / sc + 'px', top: (r.top - p.top) / sc + 'px', width: r.width / sc + 'px', height: r.height / sc + 'px', margin: 0, zIndex: 30, pointerEvents: 'none', transform: 'none', transformOrigin: '50% 50%' });
  const orig = document.querySelector('#car .cc.f'); if (orig) orig.style.visibility = 'hidden';
  const shade = document.createElement('div'); shade.className = 'rm-shade';
  const tr = document.createElement('div'); tr.className = 'rm-trash'; tr.setAttribute('aria-hidden', 'true');
  tr.innerHTML = '<svg viewBox="0 0 96 96" width="190" height="190" fill="none" stroke-linecap="round" stroke-linejoin="round"><g class="lid"><rect x="18" y="20" width="60" height="8" rx="4"/><rect x="38" y="11" width="20" height="9" rx="4"/></g><path class="bd" d="M22 34h52l-4 46a7 7 0 0 1-7 6.4H33a7 7 0 0 1-7-6.4z"/><path class="rb" d="M38 46v28M48 46v28M58 46v28"/></svg>';
  ph.append(shade, tr, g);
  const dx = W / 2 - (r.left - p.left + r.width / 2) / sc, dy = (H - 36 - 118) -(r.top - p.top + r.height / 2) / sc;
  const lid = tr.querySelector('.lid'); lid.style.transformOrigin = "18px 24px";
  shade.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' });
  tr.animate([{ transform: 'translate(-50%, 150%)', opacity: 0 }, { transform: 'translate(-50%, 0)', opacity: 1 }], { duration: 420, easing: EASE_OPEN, fill: 'forwards' });
  lid.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-180deg)' }], { duration: 420, delay: 300, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'forwards' });
  const fly = g.animate([
    { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1, offset: 0 },
    { transform: `translate(${dx * .15}px, ${dy * .1 - 14}px) scale(.96) rotate(-2deg)`, opacity: 1, offset: .22 },
    { transform: `translate(${dx * .8}px, ${dy * .7}px) scale(.42) rotate(-7deg)`, opacity: 1, offset: .7 },
    { transform: `translate(${dx}px, ${dy + 34}px) scale(.16) rotate(4deg)`, opacity: 0, offset: 1 }
  ], { duration: 900, delay: 360, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
  fly.onfinish = () => {
    tr.querySelector('svg').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1, .92)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
    lid.animate([{ transform: 'rotate(-180deg)' }, { transform: 'rotate(0)' }], { duration: 420, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
    setTimeout(() => {
      tr.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }); shade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' });
      setTimeout(() => { g.remove(); shade.remove(); tr.remove(); document.querySelector('#screen').classList.remove('rm-focus'); S.rmBusy = false; done(); }, 230);
    }, 420);
  };
  }
  return true;
}
const EASE_OPEN = 'cubic-bezier(.22,1,.36,1)', EASE_CLOSE = 'cubic-bezier(.5,0,.2,1)';
// Select card to pay: scroll so the selected card is in view under the sticky filter chips
function pcReveal() {
  const b = $('#screen .body'), el = b && b.querySelector('.pcw.chosen'); if (!b) return;
  if (!el) { b.scrollTop = 0; return; }
  const bar = b.querySelector('.chipbar'); let y = 0, n = el;
  while (n && n !== b) { y += n.offsetTop; n = n.offsetParent; if (n === b.offsetParent) break; }
  b.scrollTop = Math.max(0, y - (bar ? bar.offsetHeight : 0) - 8);
}
function expandFrom(fromTop) {
  const cards = [...document.querySelectorAll('#screen .pcw')];
  if (fromTop == null || !cards.length) return;
  const sc = phoneScale(), D = 760;
  cards.forEach((el, i) => {
    const r = el.getBoundingClientRect(), dy = (fromTop - r.top) / sc - i * 9, delay = i * 60;
    const o = { duration: D, delay, easing: EASE_OPEN, fill: 'backwards' };
    el.style.zIndex = String(20 - i);
    el.animate([{ transform: `translate3d(0,${dy}px,0)`, clipPath: CLIP_STACK }, { transform: 'translate3d(0,0,0)', clipPath: CLIP_OPEN }], o)
      .finished.then(() => { el.style.zIndex = ''; }).catch(() => {});
    const face = el.querySelector('.pc-stack');
    if (face) face.animate([{ opacity: 1 }, { opacity: 1, offset: .12 }, { opacity: 0 }], { duration: D * .55, delay, easing: 'ease-out', fill: 'both' });
    const body = el.querySelectorAll('.pc-top, .pc-mid, .pc-foot');
    body.forEach(n => n.animate([{ opacity: 0 }, { opacity: 0, offset: .18 }, { opacity: 1 }], { duration: D * .7, delay, easing: 'ease-out', fill: 'backwards' }));
  });
  const cb = $('#screen .chipbar'); if (cb) cb.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: EASE_OPEN, fill: 'backwards' });
}
function collapseToStack(done) {
  const sel = $('#screen .pcw.chosen'), cards = [...document.querySelectorAll('#screen .pcw')];
  if (!sel) { done(); return; }
  const ph = $('#phone').getBoundingClientRect(), sc = ph.width / 390, r = sel.getBoundingClientRect();
  const dy = (ph.top + (844 - 28 - 99 + 20) * sc - r.top) / sc, D = 520;
  cards.forEach(el => {
    if (el === sel) {
      el.style.zIndex = 30;
      el.animate([{ transform: 'translate3d(0,0,0)', clipPath: CLIP_OPEN }, { transform: `translate3d(0,${dy}px,0)`, clipPath: CLIP_STACK }], { duration: D, easing: EASE_CLOSE, fill: 'forwards' });
      const face = el.querySelector('.pc-stack');
      if (face) face.animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], { duration: D, easing: 'ease-in', fill: 'forwards' });
      el.querySelectorAll('.pc-top, .pc-mid, .pc-foot').forEach(n => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D * .5, easing: 'ease-in', fill: 'forwards' }));
    } else {
      const o = (el.getBoundingClientRect().top - r.top) / sc;
      el.animate([{ transform: 'translate3d(0,0,0)', opacity: el.classList.contains('dis') ? .3 : 1 }, { transform: `translate3d(0,${dy - o - 8}px,0)`, opacity: 0 }], { duration: D * .85, easing: EASE_CLOSE, fill: 'forwards' });
    }
  });
  const cb = $('#screen .chipbar'); if (cb) cb.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' });
  setTimeout(done, D - 20);
}

// The card sleeve leaves the canvas below the screen when the card list opens, and rises back when it closes.
function sleeveIn() {
  document.querySelectorAll('#screen .qstack .cv, #screen .qfoot').forEach(el =>
    el.animate([{ transform: 'translate3d(0,150px,0)' }, { transform: 'translate3d(0,0,0)' }], { duration: SLEEVE_S * 1000, delay: 0, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'backwards' }));
}

// Drag-to-scroll for horizontal rows on the Profile page.
let rowDrag = null;
document.addEventListener('pointerdown', e => {
  const r = e.target.closest('.pcards, .hx-car, .hx-rail, .rdays, .m2-days, .rp-days, .m2o-r, .offers, #dayRow, .pk-games, .u-fchips, .u3-tags, .u-strip .mts'); if (!r || e.pointerType === 'touch') return;
  rowDrag = { r, x: e.clientX, l: r.scrollLeft, moved: false };
});
document.addEventListener('pointermove', e => {
  if (!rowDrag) return; const dx = e.clientX - rowDrag.x;
  if (Math.abs(dx) > 5) { rowDrag.moved = true; rowDrag.r.classList.add('dragging'); }
  if (rowDrag.moved) rowDrag.r.scrollLeft = rowDrag.l - dx / phoneScale();
});
document.addEventListener('pointerup', () => { if (rowDrag) { const r = rowDrag.r, moved = rowDrag.moved; rowDrag = null; setTimeout(() => r.classList.remove('dragging'), 0); if (moved) swallowClick = true; } });
let swallowClick = false;
document.addEventListener('click', e => { if (swallowClick) { swallowClick = false; e.stopPropagation(); e.preventDefault(); } }, true);

// ---------- navigation ----------
// Going to a main page that is already behind us (My cards, All cards, Profile, Home, QR) is going back to it, so the stack
// never loops (All cards > My cards > All cards > ...) and Back always walks the way the user came.
const NAV_PAGES = ['discover', 'profile', 'home', 'allcards', 'qr'];
function go(screen, draft) {
  const i = NAV_PAGES.includes(screen) ? S.stack.lastIndexOf(screen) : -1;
  if (i >= 0) S.stack.length = i; else S.stack.push(S.screen);
  S.screen = screen; if (draft) S.draft = draft; S.sheet = null; draw();
}
// X leaves the whole flow: back to the main page it was started from (Home, Profile, My cards), not always My cards
const NAV_ROOTS = ['discover', 'profile', 'home'];
function closeFlow() {
  while (S.stack.length && !NAV_ROOTS.includes(S.stack[S.stack.length - 1])) S.stack.pop();
  S.screen = S.stack.pop() || 'home'; S.sheet = null; S.draft = blank(); draw();
}
function back() {
  S.screen = S.stack.pop() || (S.screen === 'home' || S.screen === 'profile' ? 'discover' : 'home'); S.sheet = null; draw(); }
function home() { S.screen = 'home'; S.stack = []; S.sheet = null; S.draft = blank(); draw(); }
// auto-applied zone filter on All cards / Select card to pay
function autoFilterToast() {
  const z = S.acz; if (z == null || z < 0) return;
  const n = S.cards.filter(c => c.zone === z).length;
  setTimeout(() => { if (S.screen === 'allcards' || S.screen === 'pickcard') toast('Showing ' + n + (n === 1 ? ' result' : ' results') + ' for ' + ZONES[z][0]); }, 500);
}
const TOAST_X = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
function toast(m, sub, tone) {
  const host = document.querySelector('#screen'); if (!host) return;
  host.querySelectorAll('.toast2, .toast-dim').forEach(t => t.remove());
  const err = tone === 'err', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div'); el.className = 'toast2' + (err ? ' err' : ''); el.setAttribute('role', err ? 'alert' : 'status');
  el.innerHTML = `<span class="t-ic">${ic(err ? 'info' : 'check', 16)}</span><span class="t-tx"><b>${m}</b>${sub ? `<small>${sub}</small>` : ''}</span>`;
  el.insertAdjacentHTML('beforeend', '<button type="button" class="t-x" aria-label="Dismiss">' + TOAST_X + '</button>');
  host.appendChild(el);
  const bye = () => el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-12px)' }], { duration: calm ? 1 : 280, fill: 'forwards' }).onfinish = () => el.remove();
  el.querySelector('.t-x').addEventListener('click', e => { e.stopPropagation(); clearTimeout(toast.t); bye(); });
  // sits over the top navigation, centred on its buttons and clear of the status bar
  el.style.top = Math.max(56, Math.round(86 - el.offsetHeight / 2)) + 'px';
  const life = sub ? 4800 : 3200;
  if (!calm) {
    // time left before it closes by itself
    el.insertAdjacentHTML('beforeend', '<i class="t-bar" aria-hidden="true"><em></em></i>');
    el.querySelector('.t-bar em').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: life, fill: 'forwards' });
    // drops in from above with a small overshoot
    el.animate([{ opacity: 0, transform: 'translateY(-34px) scale(.9)' }, { opacity: 1, transform: 'translateY(7px) scale(1.03)', offset: .6 }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' });
    const ic0 = el.querySelector('.t-ic'); ic0.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1.25)', offset: .6 }, { transform: 'scale(1)' }], { duration: 480, delay: 260, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'backwards' });
  } else { el.style.opacity = '1'; }
  clearTimeout(toast.t); toast.t = setTimeout(bye, life);
}
// shown once My cards is on screen (after paying)
function homeToast() {
  if (!S.homeToast || S.screen !== 'home' || S.sheet || S.cardAdded || S.tourBusy) return;
  const [t, s] = S.homeToast; S.homeToast = null;
  setTimeout(() => toast(t, s), 500);
}

function applyOrder() {
  const d = S.draft;
  let c;
  if (d.newCard) {
    S.hasCards = true;
    c = { id: S.cards.length + 1, last4: newLast4(), name: 'JAYANT SHARMA', zone: d.zone, cash: 0, rides: [], wallet: false, active: true, log: [] };
    S.cards.push(c); S.cur = S.cards.length - 1; S.tab = 'active';
  } else c = cur();
  const n = rideCount(d), its = items(d), pkg = pkgAt(c.zone), label = pkg ? dayDate(d.day) : '';
  if (pkg) {   // rides are added to that visit day's pack
    if (n) { addRidePack(c, n, label); c.log.unshift({ ic: 'addride', a: d.vd ? withZ(c.zone, () => lines(d)).map(l => l[0]).join(' + ') : `Any ${n} rides package`, b: 'Added to card • Today, now', v: n, unit: 1, cat: 'rides', inv: 1 }); }
  } else its.forEach(i => { for (let k = 0; k < i.q; k++) c.rides.push(mkPass(i.cat, i.P.n)); c.log.unshift({ ic: 'addride', a: PCAT[i.cat].label + ' ' + PASS_NAME + ' · ' + (i.cat === 'rides' && FR(i.k) ? pkName(i.k) : i.P.t) + (i.q > 1 ? ' × ' + i.q : ''), b: 'Added to card • Today, now', v: i.q * i.P.n, unit: 1, cat: i.cat, inv: 1 }); });
  if (d.tab === 'cash') { const bn = bonusFor(d.amount); c.cash += d.amount + bn; c.bonus = (c.bonus || 0) + bn; if (bn) c.log.unshift({ ic: 'bonus', a: 'Bonus cash', b: 'Added to balance • Today, now', v: bn }); c.log.unshift({ ic: 'addcash', a: 'Top up', b: 'Added to balance • Today, now', v: d.amount, inv: 1 }); }
  if (!d.newCard) S.homeToast = n ? (pkg ? [`${n} ride${n > 1 ? 's' : ''} added`, `On card •••• ${c.last4}. Valid ${label === 'today' ? 'today' : 'on ' + label} until 11:00 PM.`] : [PASS_NAME + (its.reduce((x, i) => x + i.q, 0) > 1 ? 'es' : '') + ' added', `${giveText(d)} on card •••• ${c.last4}. Your 24 hours start at your first scan.`]) : [`SAR ${d.amount + bonusFor(d.amount)} added`, `${bonusFor(d.amount) ? `Includes SAR ${bonusFor(d.amount)} bonus. ` : ''}Your cash balance on card •••• ${c.last4} is now SAR ${c.cash}.`];
}

function pay() {
  const d = S.draft, o = OPT.pay;
  if (o === 'cancel') { OPT.pay = 'ok'; syncOpts(); toast('Apple Pay cancelled', 'Nothing was charged.'); return; }
  if (o === 'offline') { OPT.pay = 'ok'; syncOpts(); toast('No internet', 'Your selection is saved. Try again when you are back online.', 'err'); return; }
  if (o === 'daypassed' && d.tab !== 'cash') { OPT.pay = 'ok'; syncOpts(); S.sheet = 'daypassed'; draw(); return; }
  S.stack.push(S.screen); S.screen = 'processing'; draw();
  setTimeout(() => {
    if (o === 'declined' || o === 'timeout') {
      S.fail = o; OPT.pay = 'ok'; syncOpts(); S.screen = 'failed';
      if (o === 'timeout') { const row = { ic: 'cash', a: d.tab === 'cash' ? 'Add cash balance' : dPkg(d) ? 'Rides package' : PASS_NAME, b: 'Transaction failed • Today, now', v: d.tab === 'cash' ? d.amount : price(d), rf: 'init', rid: Date.now(), ref: 'TXN' + Math.random().toString(36).slice(2, 10).toUpperCase() }; cur().log.unshift(row); setTimeout(() => { row.rf = 'done'; row.b = 'Refund completed • Today, now'; if (S.sheet === 'refund' || /^(home|activity)$/.test(S.screen)) draw(); }, 9000); }
    } else { applyOrder(); S.screen = 'done'; }
    draw();
  }, o === 'timeout' ? 3200 : 1600);
}

function onAct(el) {
  const a = el.dataset.act, d = S.draft || (S.draft = blank());
  if (window.venueIntercept && venueIntercept(a, el)) return;
  switch (a) {
    case 'back': if (S.screen === 'pickcard') collapseToStack(back); else back(); break;
    case 'close': if (['pay', 'rides', 'cash', 'qr', 'allcards', 'pickcard', 'vcashpg'].includes(S.screen)) closeFlow(); else home(); break;
    case 'finish': home(); break;
    case 'sheet': if (el.dataset.a === 'activity' && S.draft) S.draft.logTab = cashOnly() ? 'cash' : 'pkg'; S.sheet = el.dataset.a; draw(); break;
    case 'refund': S.rfId = Number(el.dataset.rid); S.sheet = 'refund'; draw(); break;
    case 'sheetx': closeSheet(); draw(); break;
    case 'chooseRides': { const n = blank(); n.vd = vdMode(); S.sheet = null; go('rides', n); break; }
    case 'info': S.detail = +el.dataset.q; S.detailCat = el.dataset.c || d.pcat || 'rides'; S.dq = Math.max(1, d[qkey(S.detailCat, S.detail)]); S.sheet = 'details'; draw(); break;
    case 'dinc': S.dq = Math.min(MAX_PKGS, S.dq + 1); draw(); break;
    case 'ddec': S.dq = Math.max(1, S.dq - 1); draw(); break;
    case 'dAdd': d[qkey(S.detailCat, S.detail)] = S.dq; S.sheet = null; draw(); break;
    case 'dBook':
      d[qkey(S.detailCat, S.detail)] = S.dq; S.sheet = null;
      if (dPkg(d) && d.day < 0) { draw(); toast('Choose a day to continue', 'Rides can be used only on your selected day.', 'err'); break; }
      if (d.q5 >= 2 && !d.q10 && !d.dealSeen) { d.dealSeen = 1; S.sheet = 'deal'; draw(); } else go('pay');
      break;
    case 'bexpand': { const st = el.closest('.bstack') || el; if (!st.classList.contains('open')) { st.classList.add('open'); S.bexp = true; } break; }
    case 'promo': { const n = blank(); n.newCard = true; n.day = 0; n.zone = +el.dataset.z; if (window.vNewCardStart) { S.draft = n; vNewCardStart(); break; } go('rides', n); break; }
    case 'profile': go('profile'); break;
    case 'acddt': { const d = el.closest('.acdd'), o = !d.classList.contains('open'); d.classList.toggle('open', o); el.setAttribute('aria-expanded', o); break; }
    case 'acview': S.acv = S.acv !== 'deck' ? 'deck' : 'list'; S.acfresh = true; draw(); break;
    case 'acin': S.acin = el.dataset.v === '1'; S.acz = -1; S.acfresh = true; draw(); break;
    case 'allcards': S.acin = false; S.acz = -1; S.acfresh = true; go('allcards'); break;
    case 'aczone': S.acz = +el.dataset.z === S.acz ? -1 : +el.dataset.z; S.acfresh = true; draw(); break;
    case 'acopen': {
      // shared-element move: the picked card flies from the deck to its place on My cards. The rest of the deck fades out first, so nothing cuts.
      if (S.acBusy) break; S.acBusy = true;
      const i = +el.dataset.i, inact = el.dataset.inact === '1', c = (inact ? S.inactive : S.cards)[i];
      const rowT = el.classList.contains('acl-r') ? el.querySelector('.acl-t') : null;   // list view: the card thumbnail is the flying card
      const fc = rowT || document.querySelector('.acs.front .acs-c'), r0 = fc ? fc.getBoundingClientRect() : null;
      document.querySelectorAll('.acs:not(.front), .acinfo, .actop, .acl-r').forEach(e => { if (e === el) { if (rowT) [...e.children].forEach(ch => { if (ch !== rowT) { ch.style.transition = 'opacity .16s ease'; ch.style.opacity = '0'; } }); return; } e.style.transition = 'opacity .16s ease'; e.style.opacity = '0'; });
      setTimeout(() => {
        S.acBusy = false; S.zc = -1; S.tab = inact ? 'inactive' : 'active'; S.cur = i; go('home');
        const t = document.querySelector('#car .cc.f .card.big'), scr = document.getElementById('screen');
        if (t && r0 && c && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          scr.classList.add('fromcards'); t.style.opacity = '0';
          const pill = document.querySelector('#car .mcdots'); if (pill) { pill.style.transition = 'none'; pill.style.opacity = '0'; pill.style.transform = 'translateY(6px)'; }   // the Change card pill appears once the card has landed
          flyCard(c, r0, t.getBoundingClientRect(), () => { t.style.opacity = ''; if (pill) setTimeout(() => { pill.style.transition = 'opacity .3s ease, transform .3s cubic-bezier(.2,.8,.3,1)'; pill.style.opacity = ''; pill.style.transform = ''; }, 120); });
          setTimeout(() => scr.classList.remove('fromcards'), 1700);
        }
      }, fc ? 170 : 0);
      break; }
    case 'allcardsz': { const z = +el.dataset.z; S.acin = false; S.acz = S.cards.some(c => c.zone === z) ? z : -1; S.acfresh = true; go('allcards'); autoFilterToast(); break; }
    case 'viewcard': S.zc = el.dataset.z !== undefined ? +el.dataset.z : -1; if (el.dataset.i !== undefined) { S.tab = 'active'; S.cur = +el.dataset.i; } else if (el.dataset.z !== undefined) { S.tab = 'active'; S.cur = 0; } go('home'); break;
    case 'getcard': { const n = blank(); n.newCard = true; n.day = 0; n.zone = firstOpenZone(); S.draft = n; S.sheet = 'zone'; draw(); break; }
    case 'seetickets': toast('Tickets open here'); break;
    case 'tabtoast': toast(el.dataset.m); break;
    case 'ccdot': { const i = +el.dataset.i, o = ccOrder(); if (i !== S.cur && !S.rmBusy) ccTo(i, o.indexOf(i) > o.indexOf(S.cur) ? 1 : -1); break; }
    case 'mctab': if (S.mcTab !== el.dataset.t) {
      // the balance box grows or shrinks to the new tab's height instead of jumping
      const bx = document.querySelector('.m2 .m2-box'), h0 = bx ? bx.getBoundingClientRect().height : 0;
      S.mcAnim = el.dataset.t; S.mcTab = el.dataset.t; draw(); S.mcAnim = null;
      const nb = document.querySelector('.m2 .m2-box');
      if (nb && h0 && !ccReduce()) { const h1 = nb.getBoundingClientRect().height; if (Math.abs(h1 - h0) > 1) { nb.style.overflow = 'hidden'; nb.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => { nb.style.overflow = ''; }; } }
    } break;
    case 'cfopen': S.fd = { tab: S.tab, zone: S.zc }; S.sheet = 'cfilter'; draw(); break;
    case 'cftab': S.fd.tab = el.dataset.t; draw(); break;
    case 'cfzone': S.fd.zone = +el.dataset.z; draw(); break;
    case 'cfreset': S.fd = { tab: 'active', zone: -1 }; draw(); break;
    case 'cfapply': S.tab = S.fd.tab; S.zc = S.fd.zone; S.cur = 0; S.sheet = null; draw(); break;
    case 'cfclear': S.tab = 'active'; S.zc = -1; S.cur = 0; draw(); break;
    case 'buy': { if (noAdd()) break; const n = blank(); n.vd = vdMode(); n['q' + el.dataset.q] = 1; go('rides', n); break; }
    case 'seeall': { if (noAdd()) break; const n = blank(); n.vd = vdMode(); go('rides', n); break; }
    case 'cash': { if (noAdd()) break; const n = blank(); n.tab = 'cash'; if (typeof SHEETS !== 'undefined' && SHEETS.vcashsheet) { S.draft = n; S.vcd = +el.dataset.v || 0; S.vkeys = false; S.vother = false; S.vcashMode = 'card'; go('vcashpg'); if (window.vCashFocus) vCashFocus(); break; } go('cash', n); break; }
    case 'addcard': { const n = blank(); n.newCard = true; n.day = 0; n.zone = S.screen === 'home' && cur() ? (zoneFull(cur().zone) ? -1 : cur().zone) : firstOpenZone();   // from My cards: the same zone as this card, or nothing selected when that zone already has 3 cards
 S.draft = n; S.sheet = 'zone'; draw(); break; }
    case 'zone': d.zone = +el.dataset.i; draw(); break;
    case 'zinfo': S.zinfo = +el.dataset.i; S.sheet = 'zoneinfo'; draw(); break;
    case 'zbook': S.e = eNew(); S.e.zone = S.zinfo || 0; S.efrom = 'discover'; S.screen = 'etk'; S.sheet = null; draw(); break;
    case 'zback': S.sheet = 'zone'; draw(); break;
    // forward from the event details: pick this event's card and carry on, exactly like the button on the choice sheet
    case 'zadd': { if (zoneFull(S.zinfo)) break; d.zone = S.zinfo; const go2 = document.createElement('button'); go2.dataset.act = 'zoneGo'; onAct(go2); break; }
    case 'zoneGo': { S.sheet = null; d.tab = 'pkg'; if (window.vNewCardStart) { vNewCardStart(); break; } go('rides'); break; }
    case 'tab': case 'tabpkg': d.tab = 'pkg'; S.screen = 'rides'; draw(); break;
    case 'tabcash': d.tab = 'cash'; S.screen = 'cash'; draw(); break;
    case 'day': window.__dayScroll = document.querySelector('#dayRow')?.scrollLeft; d.day = +el.dataset.i; draw(); break;
    case 'calopen': S.calFor = 'd'; S.sheet = 'vcal'; draw(); break;
    case 'repick': d.day = -1; S.sheet = null; S.screen = 'rides'; draw(); break;
    case 'pcat': d.pcat = el.dataset.c; draw(); break;
    case 'pflt': {
      // same as the landing page: tapping a chip scrolls until the chips are pinned under the header
      const b0 = document.querySelector('#screen .body'), st = b0 ? b0.scrollTop : 0;
      d.pflt = el.dataset.c; draw();
      requestAnimationFrame(() => {
        const b = document.querySelector('#screen .body'), sn = b && b.querySelector('.vflt-sent'); if (!b || !sn) return;
        b.scrollTop = st;
        const br = b.getBoundingClientRect(), k = br.height / b.clientHeight || 1, natural = (sn.getBoundingClientRect().top - br.top) / k + b.scrollTop;
        b.scrollTo({ top: Math.max(0, natural), behavior: 'smooth' });
      });
      break;
    }
    case 'passes': S.pk = el.dataset.c; S.sheet = 'passes'; draw(); break;
    case 'inc': case 'dec': { const k = qkey(el.dataset.c || 'rides', el.dataset.q); d[k] = Math.max(0, d[k] + (a === 'inc' ? 1 : -1)); draw(); break; }
    case 'amt': d.amount = el.dataset.v === 'clear' ? 0 : Math.min(LIM(), d.amount + +el.dataset.v); draw(); break;
    case 'rsum': rToggleSummary(); break;
    case 'continue':
      if (S.screen === 'rides' && d.q5 >= 2 && !d.q10 && !d.dealSeen) { d.dealSeen = 1; S.sheet = 'deal'; draw(); } else go('pay');
      break;
    case 'keep': S.sheet = null; go('pay'); break;
    case 'switch': { const k = Math.floor(d.q5 / 2); d.q10 += k; d.q5 -= k * 2; S.sheet = null; draw(); toast(dPkg(d) ? 'Switched to the 10-ride package' : 'Switched to the 10-ride pass', 'You pay less for the same rides.'); break; }
    case 'pm': d.pm = el.dataset.k; draw(); break;
    case 'agree': d.agree = !d.agree; draw(); break;
    case 'payNow': pay(); break;
    case 'retry': S.stack.pop(); S.screen = 'pay'; draw(); break;
    case 'wallet': {
      // banner turns into the "Added to Apple Wallet" row: the row grows in, the check pops
      const first = !cur().wallet; if (!first) { go('wpass'); break; } cur().wallet = true; draw();
      const row = first && !ccReduce() && document.querySelector('.wallet-row');
      if (row) { row.animate([{ opacity: 0, transform: 'translateY(10px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' }); const ok = row.querySelector('.ok'); if (ok) ok.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.25)', offset: .6 }, { transform: 'scale(1)' }], { duration: 500, delay: 250, easing: 'ease-out', fill: 'backwards' }); }
      toast('Added to Apple Wallet', 'Tap your phone at the ride entrance.'); break; }
    case 'logtab': d.logTab = el.dataset.t; draw(); break;
    // Packages + Cash: today's rides are used up and a later day has a pack: the sheet comes first (with cash on the card it also offers cash)
    case 'qr': { const lc = cur(); if (lc) S.lastUsed = lc.id; if (lc && nextPkg(lc)) { S.sheet = 'nextday'; draw(); break; } go('qr'); break; }
    case 'nextcash': S.sheet = null; go('qr'); break;
    case 'nextgo': { const p = nextPkg(cur()); if (p) { const r = cur().rides.find(x => x.date === p.date && x.n > 0); if (r) r.act = true; } S.sheet = null; if (S.screen === 'qr') draw(); else go('qr'); break; }
    case 'yahqr': { const c = S.cards[+el.dataset.i]; if (!c) break; S.zc = -1; S.tab = 'active'; S.cur = +el.dataset.i; S.lastUsed = c.id; go('qr'); break; }
    case 'pickcards': { const f = $('.qstack .c1'), top = f ? f.getBoundingClientRect().top : null; S.acz = cur() && S.cards.some(c => c.zone === cur().zone) ? cur().zone : -1; { const sr = sleeveRect(); { const cc = cur(), ot = behindCards(cc); S.acfrom = { l: sr.left, t: sr.top, w: sr.width, h: sr.height, sleeve: true, lay: ot.map((c, k) => ({ c, r: layerRect(sr, k + 1) })) }; } } ghostFrom('.qrwrap', 'gout'); ghostFrom('.qstack .cv', 'gdown'); ghostFrom('.qfoot', 'gdown'); go('pickcard'); pcReveal(); expandFrom(top); autoFilterToast(); break; }
    case 'selcard': { const c = S.cards[+el.dataset.i]; if (!c || (c.cash === 0 && totalRides(c) === 0)) break; if (S.acBusy) break;
      const fc = document.querySelector('.acs.front .acs-c'), r0 = fc ? fc.getBoundingClientRect() : null, nb = deckBehind(), motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
      S.cur = +el.dataset.i; S.lastUsed = c.id; S.tab = 'active'; S.qz = S.acz >= 0 ? S.acz : -1; if (S.screen !== 'pickcard') break; S.stack.pop(); S.screen = 'qr'; draw();
      const strip = document.querySelector('.qstack .c1');
      // the card and the two behind it slide down together while the sleeve rises around them
      if (strip && r0 && motion) { const sc = document.getElementById('screen'), R = sleeveRect(); sc.classList.add('fromdeck'); setTimeout(() => sc.classList.remove('fromdeck'), 2200); strip.style.visibility = 'hidden'; const lays = [...document.querySelectorAll('.qstack .qsl')]; lays.forEach(l => { l.style.visibility = 'hidden'; });
        nb.reverse().forEach(n => { const k = nb.length - nb.indexOf(n); const f = flyCard(n.c, n.r, layerRect(R, k), () => { lays.forEach(l => { l.style.visibility = ''; }); }, null, null, 2, SLEEVE_S); coverFade(f, true, SLEEVE_S); f.style.filter = 'brightness(' + (k === 1 ? 0.91 : 0.82) + ')'; requestAnimationFrame(() => { f.style.transition += ', filter ' + FLY_S + 's ' + SLEEVE_S + 's'; f.style.filter = 'brightness(' + (k === 1 ? 0.91 : 0.82) + ')'; }); });
        coverFade(flyCard(c, r0, R, () => { strip.style.visibility = ''; }, null, null, 2, SLEEVE_S), true, SLEEVE_S); }
      break; }
    case 'rm': { if (!rmAnimate(removeNow)) removeNow(); break; }
    case 'toast': toast(el.dataset.m, el.dataset.s, el.dataset.tone); break;
  }
}

// My cards scroll state: side cards fade out; once the sleeve reaches the header the pinned overlay (focused card + curve) takes over and content slides beneath it.
function bindHomeScroll() {
  const scr = $('#screen'), b = $('.body', scr), panel = b && $('.panel', b), dock = $('.dock', scr);
  if (!b || !panel) { scr.style.removeProperty('--p'); scr.style.removeProperty('--b'); scr.classList.remove('mc-pin'); return; }
  const clamp = x => Math.min(1, Math.max(0, x));
  const pinAt = () => panel.offsetTop - b.offsetTop - 16;           // scrollTop where the sleeve reaches the header (Scroll 1)
  let raf = 0, anim = false, idle = 0;
  const upd = () => {
    raf = 0;
    const s = b.scrollTop, P = pinAt();
    const p = clamp(s / (P * 0.45)), bl = clamp((s - P) / 70);
    scr.style.setProperty('--p', p.toFixed(3));     // 0 = default, 1 = scrolled: side cards + dock fade out
    scr.style.setProperty('--b', bl.toFixed(3));    // 0..1: blur strip under the sleeve (Scroll 2)
    b.classList.toggle('pinned', s >= P - 0.5); scr.classList.toggle('mc-pin', s >= P - 0.5);   // the header's second line switches from the card count to the card number
    if (dock) dock.style.pointerEvents = '';
  };
  // Snap: the first scroll gesture carries the bottom panel up to the pinned position (and back down from it).
  let animDir = 0, animEnd = null;
  const finish = () => { if (!anim) return; anim = false; animDir = 0; clearTimeout(animEnd); upd(); };
  const animateTo = to => {
    const from = b.scrollTop, dist = Math.abs(to - from);
    if (dist < 1) return;
    anim = true; animDir = to > from ? 1 : -1;
    const t0 = performance.now(), dur = Math.min(380, 220 + dist * 0.5);
    const step = now => {
      if (!anim) return;
      const k = Math.min(1, (now - t0) / dur), ez = 1 - Math.pow(1 - k, 4);
      b.scrollTop = from + (to - from) * ez; upd();
      if (k < 1) requestAnimationFrame(step); else { b.scrollTop = to; finish(); }
    };
    requestAnimationFrame(step);
    clearTimeout(animEnd); animEnd = setTimeout(() => { b.scrollTop = to; finish(); }, dur + 150);  // failsafe: never leave scrolling locked
  };
  b.addEventListener('wheel', e => {
    const s = b.scrollTop, P = pinAt(), dir = e.deltaY > 0 ? 1 : -1;
    if (anim) {
      if (dir === animDir) { e.preventDefault(); return; }   // momentum from the same gesture: swallow it
      finish();                                              // user reversed: hand control back immediately
    }
    if (dir > 0 && s < P - 1) { e.preventDefault(); animateTo(P); }
    else if (dir < 0 && s > 0 && s <= P + 1) { e.preventDefault(); animateTo(0); }
  }, { passive: false });
  // Touch uses the browser's own scrolling; we only settle on the nearest state once the finger is up and the scroll has stopped.
  let touching = false;
  const settle = () => { const s = b.scrollTop, P = pinAt(); if (!touching && !anim && s > 2 && s < P - 2) animateTo(s > P / 2 ? P : 0); };
  b.addEventListener('touchstart', () => { touching = true; clearTimeout(idle); }, { passive: true });
  const endTouch = () => { touching = false; clearTimeout(idle); idle = setTimeout(settle, 180); };
  b.addEventListener('touchend', endTouch, { passive: true });
  b.addEventListener('touchcancel', endTouch, { passive: true });
  b.addEventListener('scroll', () => {
    if (!raf) raf = requestAnimationFrame(upd);
    if (anim || touching) return;
    clearTimeout(idle);   // scrollbar / keyboard scrolling that stops between the two states settles on the nearest one
    idle = setTimeout(settle, 160);
  }, { passive: true });
  upd();
}
// Home tab bar: once the page scrolls, labels hide and the bar narrows to icons only.
let homeUp = false;   // the header shows search (the last scroll was up); kept across redraws
function bindDiscover() {
  const b = $('#screen .body'), f = $('#screen .dsc-foot');
  if (!b || !f) return;
  // Scrolling down collapses the bar; any scroll up (at any position) or being at the top expands it again.
  let last = b.scrollTop;
  const upd = () => {
    const y = b.scrollTop, dy = y - last;
    if (y <= 24) f.classList.remove('compact');
    else if (dy > 4) f.classList.add('compact');
    else if (dy < -4) f.classList.remove('compact');
    if (Math.abs(dy) > 4) last = y;
  };
  b.addEventListener('scroll', upd, { passive: true });
  f.classList.toggle('compact', last > 24);
  // the header blurs as soon as the page scrolls (--hb: how much). Once the page's search bar is under it, it also follows the direction: scrolling down keeps the
  // city selector, scrolling up puts search in its place (up). Back at the page's own search bar it is the city selector again
  const h = $('#screen .dsc-hdr'), q = $('#screen .hsrch');
  if (h && q) {
    let from = b.scrollTop;
    const stick = () => { const on = q.getBoundingClientRect().bottom - b.getBoundingClientRect().top <= 110, y = Math.max(0, Math.min(b.scrollTop, b.scrollHeight - b.clientHeight)), dy = y - from;   // within the page: an iPhone's bounce at the end is not a scroll up
      if (!on) homeUp = false; else if (Math.abs(dy) > 8) homeUp = dy < 0;
      if (Math.abs(dy) > 8 || !on) from = y;
      const up = on && homeUp, p = h.querySelector('.hs-pill'); if (h.classList.contains('up') !== up) h.classList.toggle('dn', !up); h.style.setProperty('--hb', Math.min(1, y / 24)); h.classList.toggle('up', up); if (p) p.tabIndex = up ? 0 : -1; };
    b.addEventListener('scroll', stick, { passive: true }); stick();
  }
}
// A sheet can open over another one: S.sheetBack is the sheet underneath (S.sheetTop the one on top). Closing the top one returns to it.
function openOver(top, under) { S.sheetBack = under; S.sheetTop = top; S.sheet = top; }
function closeSheet() { const back = S.sheetBack && S.sheet === S.sheetTop ? S.sheetBack : null; S.sheetBack = null; S.sheetTop = null; S.sheet = back; }
function draw() {
  if (typeof vpSync === 'function') vpSync();   // package names, prices and free rides follow the zone on screen
  { const cz = ctxZone(); if (DRAWCZ !== cz) { DRAWCZ = cz; PZ = null; if (typeof syncOpts === "function" && DRAWREADY) syncOpts(); } }
  const base = ['pay', 'processing', 'failed', 'done', 'profile', 'vcam', 'vhome', 'vpay', 'vproc', 'vfail', 'vdone', 'vqr', 'vband'].includes(S.screen);
  $('#phone').classList.toggle('base', base);
  const prev = $('#screen .body'), keep = prev && draw.last === S.screen ? prev.scrollTop : 0, prevH = prev ? prev.scrollHeight : 0;
  const keepV = new Map();
  document.querySelectorAll('#phone video').forEach(x => { const k = x.getAttribute('src'); (keepV.get(k) || keepV.set(k, []).get(k)).push(x); });
  $('#screen').innerHTML = SCREENS[S.screen]() + status() + (S.toast ? `<div class="toast">${S.toast}</div>` : '');
  const nb = $('#screen .body');
  if (nb && keep) {
    // images load after the swap: pad the page back to its old height for a moment so the scroll position is not clamped
    const pad = Math.max(0, prevH - nb.scrollHeight), sp = document.createElement('div');
    sp.style.cssText = 'height:' + pad + 'px;flex:none'; nb.append(sp);
    nb.scrollTop = keep; setTimeout(() => sp.remove(), 450);
  }
  const entering = draw.last !== S.screen;
  $('#screen').dataset.enter = entering ? '1' : '0';
  if (entering && S.screen === 'qr' && draw.last === 'pickcard') sleeveIn();
  S.noSleeve = false;
  draw.last = S.screen;
  { const cx = S.screen === 'discover'; if (draw.cx !== cx) { draw.cx = cx; if (typeof syncOpts === 'function' && DRAWREADY) syncOpts(); } }  // settings follow the screen
  bindHomeScroll();
  syncGrab(); requestAnimationFrame(syncGrab); setTimeout(syncGrab, 500);
  if (S.screen === 'allcards' || S.screen === 'pickcard') bindAllCards();
  if (window.bindVenue) bindVenue();
  if (entering) window.__dayPrevLeft = null;
  placeDayInd();
  m2Anim();
  newCardAnim();
  animateBalances();
  animateQR(entering);
  homeToast();
  if (window.syncFlows) syncFlows();
  bindDiscover();
  const w = $('#sheet-wrap');
  // dismiss: slide the open sheet down and fade the overlay before removing it
  let skipSheet = false;
  // the top of two sheets closes: it slides down while the one underneath comes back to full size
  if (S.sheet && !S.sheetBack && w.dataset.under === S.sheet && !w.__bkSkip && !w.classList.contains('closing') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const topEl = w.firstElementChild, u0 = w.querySelector(':scope > .is-under');
    if (topEl && u0 && !topEl.classList.contains('sh-out')) { topEl.classList.add('sh-out'); u0.classList.remove('is-peek'); clearTimeout(w.__bk); w.__bk = setTimeout(() => { w.__bkSkip = 1; draw(); }, 230); skipSheet = true; }
  }
  if (skipSheet) { /* waiting for the slide */ }
  else if (!S.sheet && w.classList.contains('closing')) skipSheet = true;
  else
  if (!S.sheet && w.dataset.shown && !w.hidden && w.firstElementChild && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    w.classList.add('closing'); w.dataset.shown = ''; clearTimeout(w.__t);
    w.__t = setTimeout(() => { w.classList.remove('closing'); if (!S.sheet) { w.hidden = true; w.innerHTML = ''; } }, 240);
    skipSheet = true;
  }
  if (!skipSheet) {
  clearTimeout(w.__t); w.classList.remove('closing');
  if (S.sheetBack && (!S.sheet || S.sheet !== S.sheetTop || !SHEETS[S.sheetBack])) { S.sheetBack = null; S.sheetTop = null; }
  w.hidden = !S.sheet;
  const under = S.sheet && S.sheetBack ? S.sheetBack : '';
  const liveU = w.querySelector(':scope > .is-under > .db');
  if (liveU) w.__us = liveU.scrollTop;                                        // the sheet underneath keeps its scroll while another is on top
  const again = !w.hidden && w.dataset.shown === S.sheet && !!w.firstElementChild && (w.dataset.under || '') === under;
  const entering = !!under && !liveU;
  const back = !under && !!S.sheet && w.dataset.under === S.sheet && !!w.dataset.under;   // the top sheet just closed: the one underneath is back
  if (under && !liveU && w.dataset.shown === under) { const d0 = w.querySelector(':scope > .drawer > .db'); w.__us = d0 ? d0.scrollTop : 0; }
  const keepScroll = again ? w.querySelector('.db')?.scrollTop : 0;
  w.innerHTML = S.sheet ? SHEETS[S.sheet]() + (under ? SHEETS[under]() : '') : '';
  w.dataset.shown = S.sheet || ''; w.dataset.under = under;
  if (under && w.children[1]) { const u = w.children[1]; u.classList.add('is-under'); u.setAttribute('inert', ''); u.setAttribute('aria-hidden', 'true'); u.style.animation = 'none'; if (window.sheetTemplate) window.sheetTemplate.attach(u); u.style.setProperty('--dy', (56 - u.offsetTop) + 'px'); if (entering) requestAnimationFrame(() => requestAnimationFrame(() => u.classList.add('is-peek'))); else u.classList.add('is-peek'); const ud = u.querySelector(':scope > .db'); if (ud) ud.scrollTop = w.__us || 0; }
  if (again) { w.firstElementChild.style.animation = 'none'; const db = w.querySelector('.db'); if (db) db.scrollTop = keepScroll; }
  w.__bkSkip = 0;
  if (again) { /* kept */ }
  else if (back) { w.firstElementChild.style.animation = 'none'; const db = w.querySelector('.db'); if (db) db.scrollTop = w.__us || 0; }
  }
  // reuse the video elements that were already playing (a fresh element restarts and flashes)
  document.querySelectorAll('#phone video').forEach(nv => {
    const arr = keepV.get(nv.getAttribute('src')); if (!arr || !arr.length) return;
    const ov = arr.shift(); ov.className = nv.className; nv.replaceWith(ov); ov.play().catch(() => {});
  });
  watchVideos();
}
// Only decode videos that are on screen.
const vio = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { const el = e.target; if (!el.isConnected) { vio.unobserve(el); return; } window.__vlog && window.__vlog.push([el.getAttribute('src'), e.isIntersecting]); if (e.isIntersecting) { if (el.paused) el.play().catch(() => {}); } else el.pause(); }), { threshold: 0.01 }) : null;
function watchVideos() { if (vio) document.querySelectorAll('#phone video').forEach(x => vio.observe(x)); }

['story-1.png', 'story-2.png', 'story-3.png', 'story-4.png', 'story-5.png', 'story-6.png', 'event-1.png', 'event-2.png', 'event-3.png', 'event-4.png', 'event-5.png', 'main-1.png', 'main-2.png', 'main-3.png', 'main-4.png', 'exp-families.webp', 'exp-hotels.webp', 'home-art.webp', 'home-fun.png', 'home-made.png', 'iron-gwazi.webp', 'steel-vengeance.webp', 'card-front.png', 'banner-card.png', 'banner-tickets.png', 'banner-topup.png', 'wallet-banner.webp', 'avatar.webp', 'booking.webp', 'zone-world.png', 'zone-runway.png', 'zone-wonder.png', 'ic-food.png', 'ic-ride.png', 'ic-cash.png', 'lock-bg.webp', 'lock-icon.png', 'ic-sparkle.png'].forEach(f => { const i = new Image(); i.decoding = 'async'; i.src = 'assets/' + f; i.decode && i.decode().catch(() => {}); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && (e.target.classList.contains('tix') || e.target.classList.contains('zc'))) { e.preventDefault(); onAct(e.target); } });
document.addEventListener('click', e => {
  const sw = e.target.closest('#sheet-wrap');
  if (sw && e.target === sw) { closeSheet(); draw(); return; }
  const el = e.target.closest('[data-act]');
  if (el && el.dataset.act && !el.disabled) { e.stopPropagation(); onAct(el); }
});

// ---------- side panel: flows + scenario switches ----------
const start = fn => () => { S = fresh(); S.draft = blank(); fn(); draw(); };
const withRides = (n = 10, date = 'today', tot = n) => { const c = S.cards[0], pkg = pkgAt(c.zone); if (pkg) addRidePack(c, n, date); else c.rides.push(mkPass('rides', n, tot, 3)); c.log.unshift({ ic: 'addride', a: pkg ? `Any ${n} rides package` : `Rides ${PASS_NAME} · ${n} rides`, b: 'Added to card • Today, 4:05 PM', v: n, unit: 1, inv: 1 }); };
// a demo state of the BLVD World card in whichever model that zone uses (packs are built when the state is opened)
const demoRides = (full, byDay) => { S.cards[0].rides = pkgAt(0) ? byDay() : full(); };
const JUMPS = [
  ['iOS Home', () => { VFROMHOME = true; S = fresh(); S.draft = blank(); S.v = vNew(); S.vstate = null; S.screen = 'vhome'; draw(); }],
  ['WBK Home', start(() => { if (S.hasCards !== false) { S.cards[0].cash = 500; S.cards[0].rides.push(sharedRides(S.cards[0].zone)); S.cards[1].cash = LIM(); } S.screen = 'discover'; })],
  ['Profile', start(() => { if (S.hasCards !== false) { S.cards[0].cash = 500; S.cards[0].rides.push(sharedRides(S.cards[0].zone)); S.cards[1].cash = LIM(); } S.stack = ['discover']; S.screen = 'profile'; })],
  ['My cards', start(() => { S.cur = 0; })],
  ['F01 · My cards with rides', start(() => { S.cur = 1; })],
  ['MC · No passes', start(() => { S.cur = 0; S.cards[0].rides = []; })],
  ['MC · One pass ready', start(() => { S.cur = 0; demoRides(() => [mkPass('rides', 11)], () => [mkRide(11)]); })],
  ['MC · One pass active', start(() => { S.cur = 0; demoRides(() => [mkPass('rides', 4, 11, 6)], () => [mkRide(4, 11)]); })],
  ['MC · Pass ending soon', start(() => { S.cur = 0; if (pkgAt(0)) S.clock = '11:15'; demoRides(() => [mkPass('rides', 2, 6, 23)], () => [Object.assign(mkRide(2, 6), { st: 'soon' })]); })],
  ['MC · Pass expired', start(() => { S.cur = 0; if (pkgAt(0)) S.clock = '11:50'; demoRides(() => [mkPass('rides', 2, 6, 25)], () => [Object.assign(mkRide(2, 6), { st: 'expired' })]); S.cards[0].log.unshift({ ic: 'ferris', a: '2 rides expired', b: 'Removed from card • Today, 11:45 PM', v: -2, unit: 1 }); })],
  ['MC · Pass all used', start(() => { S.cur = 0; demoRides(() => [mkPass('rides', 0, 11, 8)], () => [mkRide(0, 11)]); })],
  ['MC · Rides, games and activities active', start(() => { S.cur = 0; S.cards[0].rides = [mkPass('rides', 4, 6, 5), mkPass('games', 3, 5, 2), mkPass('acts', 1, 3, 1)]; })],
  ['MC · Many passes (rail scrolls)', start(() => { S.cur = 0; demoRides(() => [mkPass('rides', 4, 11, 5), mkPass('games', 5), mkPass('acts', 3), mkPass('rides', 11), mkPass('games', 10)], () => [mkRide(4, 11), mkRide(11, 11, dayAt(1)[1]), mkRide(11, 11, dayAt(3)[1])]); })],
  ['F02/F09 · Add Play Pass', start(() => go('rides', blank()))],
  ['F03 · Book another pass', start(() => { withRides(); const n = blank(); n.vd = vdMode(); n.q5 = 1; go('rides', n); })],
  ['F04 · Add cash', start(() => { const n = blank(); n.tab = 'cash'; S.draft = n; S.vcd = 0; S.vkeys = false; S.vother = false; S.vcashMode = 'card'; S.stack = ['home']; S.screen = 'vcashpg'; })],
  ['All cards', start(() => { S.stack = ['profile']; S.acin = false; S.acz = -1; S.acfresh = true; S.screen = 'allcards'; })],
  ['F05b · Select card to pay', start(() => { S.cards[0].cash = 500; S.cards[1].cash = LIM(); withRides(9, 'today', 10); S.stack = ['qr']; S.acz = -1; S.qz = -1; S.screen = 'pickcard'; })],
  ['F05 · Show QR to pay', start(() => { S.cards[0].cash = 500; S.cards[1].cash = LIM(); withRides(9, 'today', 10); go('qr'); })],
  ['F06 · Add new card', start(() => { const n = blank(); n.newCard = true; n.day = 0; S.draft = n; S.sheet = 'zone'; })],
  ['F07 · Recent activity', start(() => { S.sheet = 'activity'; })],
  ['F08 · Remove card', start(() => { S.cur = 1; S.sheet = 'remove'; })],
  ['F10 · Payment failed', start(() => { const n = blank(); n.q10 = 1; S.draft = n; S.fail = 'declined'; S.screen = 'failed'; })],
  ['How Play Passes work', start(() => { S.sheet = 'how'; })],
  ['Inactive card (E20)', start(() => { S.tab = 'inactive'; })],
];

const FLOW_GROUPS = {"iOS Home":["iOS Home"],"WBK Home":["WBK Home"],"Profile":["Profile"],"My cards":["My cards","All cards","MC · No passes","MC · One pass ready","MC · One pass active","MC · Pass ending soon","MC · Pass expired","MC · Pass all used","MC · Rides, games and activities active","MC · Many passes (rail scrolls)","F05 · Show QR to pay","F05b · Select card to pay","F07 · Recent activity","F08 · Remove card","Inactive card (E20)"],"Add passes, cash & cards":["F02/F09 · Add Play Pass","F03 · Book another pass","F04 · Add cash","F06 · Add new card","F10 · Payment failed","How Play Passes work"]};
const FLOWS = Object.entries(FLOW_GROUPS).map(([g, names]) => [g, names.map(n => JUMPS.find(j => j[0] === n))]);
const FLOW_DESC = {
  'iOS Home': 'Open Camera or webook',
  'WBK Home': 'Banners follow the user state',
  'Profile': 'Your Tap & Play card, or the cards to choose from',
  'My cards': 'One card at a time, tap it for All cards',
  'All cards': 'Every card in a wallet-style deck',
  'F05 · Show QR to pay': 'QR, balances and the card sleeve',
  'F05b · Select card to pay': 'Pick the card to pay with',
  'F07 · Recent activity': 'Top ups and rides used',
  'F08 · Remove card': 'Confirm before removing',
  'Inactive card (E20)': 'Greyed out, no actions',
  'F02/F09 · Add Play Pass': 'Pick rides, skill games or activities, then pay',
  'MC · No passes': 'No passes · offers shown',
  'MC · One pass ready': 'Ready to start, no clock yet',
  'MC · One pass active': '4 / 11 rides left, 18h to go',
  'MC · Pass ending soon': '2 / 6 rides, under 2h left',
  'MC · Pass expired': '24 hours passed, 2 rides expired',
  'MC · Pass all used': '0 / 11 · all rides used',
  'MC · Rides, games and activities active': 'Three kinds active at the same time',
  'MC · Many passes (rail scrolls)': 'Active first, ready passes after',
  'F03 · Book another pass': 'Add a second pass of the same kind',
  'F04 · Add cash': 'Add cash page: amount, bonus, then pay',
  'F06 · Add new card': 'Pick a zone, then a package',
  'F10 · Payment failed': 'Declined, retry from checkout',
  'How Play Passes work': 'A short explainer sheet',
  'Venue QR · Start · iPhone home screen': 'Open Camera or webook',
  'Venue QR · Scan the QR (camera)': 'Zoom in, tap the webook.com banner',
  'Venue QR · Landing → choose package': 'Day, packages, optional cash',
  'Venue QR · Card · Selected 10 rides': 'A card package in the basket',
  'Venue QR · Card · Confirm & Pay': 'Order summary and Apple Pay',
  'Venue QR · Card · Card issued': 'The new card is ready',
  'Venue QR · Wristband · Confirm & Pay': 'Wristband order summary',
  'Venue QR · Wristband · Payment successful': 'Collect at the venue',
  'Venue QR · Wristband · Push reminder': 'A notification to collect',
  'Venue QR · Wristband · Collect (order QR)': 'Show the order QR at the counter',
  'Venue QR · Wristband · Collected': 'The wristband is on',
  'Venue QR · Wristband · Expired': 'Not collected that day'
};
// Packages + Cash: flow names are lookup keys, so only the displayed [name, description] changes. The demo states run on BLVD World (zone 0).
const PKG_FLOW = {
  'MC · No passes': ['MC · No rides', 'Rides 0 · packages on offer'],
  'MC · One pass ready': ['MC · Single day · full', '11 / 11 rides left today'],
  'MC · One pass active': ['MC · Single day · active', '4 / 11 rides left today'],
  'MC · Pass ending soon': ['MC · Single day · expiring soon', '2 / 6 rides expiring soon'],
  'MC · Pass expired': ['MC · Single day · expired', '2 / 6 rides expired'],
  'MC · Pass all used': ['MC · Single day · all used', '0 / 11 · all rides used'],
  'MC · Many passes (rail scrolls)': ['MC · Three days (rail scrolls)', 'Swipe the rail for more days'],
  'F02/F09 · Add Play Pass': ['F02/F09 · Add rides', 'Pick a day and a package, then pay'],
  'F03 · Book another pass': ['F03 · Book another package', 'Add a second day or package'],
  'How Play Passes work': ['How rides work'],
  'Physical card · My physical card': [null, 'Balances, ride package offers and Add cash'],
  'Physical card · My physical card · with passes': ['Physical card · My physical card · with rides', 'Card that already has rides and cash'],
  'Physical card · Add Play Pass': ['Physical card · Add rides'],
  'Physical card · Add Play Pass · selected': ['Physical card · Add rides · selected', 'One package picked: summary and Continue'],
  'Physical card · Confirm & Pay (Play Pass)': ['Physical card · Confirm & Pay (package)'],
  'Physical card · Processing': [null, 'Confirming payment, then Rides added'],
  'Physical card · Play Pass added': ['Physical card · Rides added'],
};
function renderFlows() {
  $('#jump').innerHTML = '';
  const RIDE_ONLY = /^(MC · |F02|F03|How Play Passes work|Venue QR · Wristband|Venue QR · Card · )/;
  FLOWS.forEach(([g, allItems], gi) => {
    const pkg = pkgAt(0), items = cashOnly() ? allItems.filter(it => !RIDE_ONLY.test(it[0])) : pkg ? allItems.filter(it => it[0] !== 'MC · Rides, games and activities active') : allItems; if (!items.length) return;
    if (items.length === 1 && items[0][0] === g) { const b = document.createElement('button'); b.className = 'fsolo'; b.textContent = g; b.dataset.t = g; b.dataset.g = g; b.onclick = () => { ACTIVE_FLOW = g; items[0][1](); syncFlows(); }; $('#jump').append(b); return; }
    const d = document.createElement('details'); d.className = 'fg'; d.dataset.g = g; d.open = false;
    const sm = document.createElement('summary'); sm.textContent = g; d.append(sm); const box = document.createElement('div'); box.className = 'fgb'; d.append(box);
    items.forEach(([t, fn], ix) => { const b = document.createElement('button'); b.className = 'fstep'; const alt = (pkg && PKG_FLOW[t]) || [], d = alt[1] || FLOW_DESC[t] || ''; b.innerHTML = '<i aria-hidden="true">' + (ix + 1) + '</i><span><b>' + (alt[0] || t).replace(/^(Venue QR|Before) · /, '') + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span>'; b.dataset.t = t; b.dataset.g = g; b.onclick = () => { ACTIVE_FLOW = t; fn(); syncFlows(); }; box.append(b); });
    sm.onclick = e => { e.preventDefault(); const was = d.open; document.querySelectorAll('#jump .fg').forEach(x => (x.open = false)); d.open = !was; };
    $('#jump').append(d);
  });
  syncFlows();
}
// All cards: shadow under the sticky filter bar once the stack scrolls
function bindAllCards() {
  const b = document.querySelector('#screen .body.acp'); if (!b) return;
  const bar = document.querySelector('#screen .acbar'), scr = b.querySelector('.acscr'), dk = b.querySelector('.acdk'), cs = dk ? [...dk.querySelectorAll('.acs')] : [];
  S.acfresh = false;
  if (scr && dk && cs.length) {
    // Deck, one card per gesture: every wheel notch / swipe / arrow key sends the front card away and brings the next one forward.
    // Cards behind lean back (rotateX) and get smaller (scale) with depth; the card leaving tilts forward and slides off.
    const N = cs.length, PEEK = 62; const st = S.acstart; S.acstart = null; const k0 = st ? cs.findIndex(el => +el.dataset.i === st.i && (el.dataset.inact === '1') === st.inact) : -1; let f = k0 >= 0 ? k0 : N - 1, target = f, raf = 0, lock = 0, acc = 0, accT = 0;
    // the deck loops: after the first card comes the last again, and it works in both directions
    const L = -Math.min(1.5, (N - 1) / 2), wrapS = x => (N > 1 ? ((((x - L) % N) + N) % N) + L : x), mod = i => ((i % N) + N) % N;
    scr.style.height = Math.max(300, b.clientHeight - 170) + 'px';
    const info = document.querySelector('#screen .acinfo'), lst = cs.map(el => (el.dataset.inact === '1' ? S.inactive : S.cards)[+el.dataset.i]); let shownK = -1;
    const setInfo = k => { if (!info || k === shownK) return; shownK = k; const c = lst[k]; if (!c) return; const cta = info.querySelector('.acinfo-cta'); cta.dataset.i = cs[k].dataset.i; cta.dataset.inact = cs[k].dataset.inact; if (cta.dataset.act === 'selcard') cta.disabled = c.cash === 0 && totalRides(c) === 0; info.querySelector('.acinfo-t').innerHTML = '<b>' + ZONES[c.zone][0] + ' <span class="acn">(•••• ' + c.last4 + ')</span></b>' + (c.active === false ? '<small>Inactive</small>' : ''); info.querySelector('.acinfo-s').innerHTML = acStats(c); const w = info.querySelector('.aci-in'); w.classList.remove('swap'); void w.offsetWidth; w.classList.add('swap'); };
    const render = () => {
      cs.forEach((el, k) => { const s = wrapS(f - k), front = Math.abs(s) < 0.5; let y, sc, rx, rz = 0, op, z;
        if (s >= 0) { const q = Math.min(s, 6); sc = 1 - 0.06 * q; y = -q * PEEK - (1 - sc) * 120; rx = 0; rz = -q * 5; op = s > 4.5 ? Math.max(0, 1 - (s - 4.5) * 1.2) : 1; z = 100 - s * 10; }
        else { const u = Math.min(-s, 1.2); y = u * 170; sc = 1 - 0.05 * u; rx = -u * 24; rz = u * 4; op = Math.max(0, 1 - u * 1.6); z = 101; }  // the card leaving stays above the one coming forward until it has faded, so nothing pops over it
        el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0) rotateX(' + rx.toFixed(2) + 'deg) rotateZ(' + rz.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
        if (N > 1) op *= Math.max(0, Math.min(1, (s - L) / 0.5, (L + N - s) / 0.5));
        el.style.opacity = op.toFixed(3); el.style.zIndex = Math.round(z); el.firstElementChild.firstElementChild.style.setProperty('--ts', (1 / sc).toFixed(3));
        el.style.filter = s > 0 ? 'brightness(' + (1 - Math.min(s, 5) * 0.09).toFixed(3) + ')' : 'none';
        el.style.pointerEvents = (front || (s > 0.5 && s < 5)) && op > 0.5 ? 'auto' : 'none'; el.classList.toggle('front', front); el.tabIndex = front ? 0 : -1; });
      setInfo(mod(Math.round(f))); };
    const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const go = dir => { if (N < 2) return; target += dir; const f0 = f, t0 = performance.now(), dur = 720; lock = t0 + dur * 0.8;
      cancelAnimationFrame(raf); const step = now => { const t = Math.min(1, (now - t0) / dur); f = f0 + (target - f0) * ease(t); render(); if (t < 1) raf = requestAnimationFrame(step); else { f = target; render(); } }; raf = requestAnimationFrame(step); };
    // keep the numbers small: fold the position back into one lap once it has settled
    const settle = () => { if (Math.abs(target) > N * 3) { target = mod(target); f = target; render(); } };
    render(); setInfo(mod(Math.round(f)));
    const from0 = S.acfrom;
    { const from = S.acfrom; S.acfrom = null; const fr = dk.querySelector('.acs.front .acs-c'), cd = lst[mod(Math.round(f))];
      if (from && fr && cd && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const scr0 = document.getElementById('screen'); scr0.classList.add('fromhome'); fr.style.visibility = 'hidden';
        { const mf = flyCard(cd, { left: from.l, top: from.t, width: from.w, height: from.h }, fr.getBoundingClientRect(), () => { fr.style.visibility = ''; }, null, null, from.sleeve ? 14 : null); if (from.sleeve) coverFade(mf, false); }
        if (!from.lay) {
          // coming back from My cards: the front card flies in, the cards behind it drop in from the top one by one
          const ord = cs.map((el, k) => [el, wrapS(f - k)]).filter(([, s]) => s > 0.01 && s < 6).sort((p, q) => p[1] - q[1]);
          ord.forEach(([el], n) => { const w = el.firstElementChild; w.style.animation = 'none'; w.animate([{ opacity: 0, transform: 'translate3d(0,-260px,0)' }, { opacity: 1, transform: 'translate3d(0,14px,0)', offset: .7 }, { opacity: 1, transform: 'translate3d(0,0,0)' }], { duration: 760, delay: FLY_S * 600 + n * 110, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'backwards' }); });
        }
        if (from.lay) { const tg = deckBehind(); scr0.classList.add('fromsleeve');
          // the first three cards fly; the real ones behind the front card are shown when they land, the rest of the deck fades in after that
          from.lay.slice(0, tg.length).map((l, k) => [l, k]).reverse().forEach(([l, k]) => { const el = tg[k].el; el.style.visibility = 'hidden'; el.firstElementChild.style.animation = 'none'; coverFade(flyCard(l.c, l.r, tg[k].r, () => { el.style.visibility = ''; }, null, null, 13), false); });
          // cards 4, 5, 6 ... stay out of sight until the first three have landed, then fade in
          const keep = new Set(tg.map(t => t.el)), rest = [...dk.querySelectorAll('.acs')].filter(e => !e.classList.contains('front') && !keep.has(e));
          rest.forEach(e => { e.style.visibility = 'hidden'; e.firstElementChild.style.animation = 'none'; });
          // they move in from the top, nearest card first
          rest.sort((x, y) => (+y.style.zIndex) - (+x.style.zIndex));
          setTimeout(() => rest.forEach((e, k) => { e.style.visibility = ''; e.firstElementChild.animate([{ opacity: 0, transform: 'translate3d(0,-110px,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }], { duration: 560, delay: k * 70, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'backwards' }); }), FLY_S * 1000 + 40);
          setTimeout(() => scr0.classList.remove('fromsleeve'), 1900); }
        setTimeout(() => scr0.classList.remove('fromhome'), 1700); } }
    // on load (no card flight): the cards drop in from the top one by one and settle into their places, front card first
    if (!from0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const ord = cs.map((el, k) => [el, wrapS(f - k)]).filter(([, s]) => s >= -0.01 && s < 6).sort((p, q) => p[1] - q[1]);
      ord.forEach(([el], n) => { const w = el.firstElementChild; w.animate([{ opacity: 0, transform: 'translate3d(0,-260px,0)' }, { opacity: 1, transform: 'translate3d(0,14px,0)', offset: .7 }, { opacity: 1, transform: 'translate3d(0,0,0)' }], { duration: 760, delay: 80 + n * 110, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'backwards' }); });
    }
    // tap a card peeking behind the front one: bring it forward (nearest way round the loop)
    dk.addEventListener('click', e => { const el = e.target.closest('.acs'); if (!el || el.classList.contains('front')) return; e.preventDefault(); e.stopPropagation(); if (performance.now() < lock) return; const k = cs.indexOf(el); const d = k - f; const n = Math.round(d / N) * N; go(Math.round(d - n)); }, true);
    dk.addEventListener('wheel', e => { e.preventDefault(); const now = performance.now(); if (now - accT > 200) acc = 0; accT = now; if (now < lock) return; acc += e.deltaY; if (Math.abs(acc) >= 24) { go(acc < 0 ? -1 : 1); acc = 0; } }, { passive: false });
    let y0 = null; dk.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') y0 = e.clientY; });
    dk.addEventListener('pointerup', e => { if (y0 === null) return; const dy = e.clientY - y0; y0 = null; if (Math.abs(dy) > 36 && performance.now() >= lock) go(dy > 0 ? -1 : 1); });
    dk.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
    dk.addEventListener('touchend', e => { if (y0 === null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; if (Math.abs(dy) > 36 && performance.now() >= lock) go(dy > 0 ? -1 : 1); }, { passive: true });
    b.setAttribute('tabindex', '0'); b.addEventListener('keydown', e => { if (e.key === 'ArrowUp') { e.preventDefault(); go(-1); } else if (e.key === 'ArrowDown') { e.preventDefault(); go(1); } });
    b.__acGo = go;
  }
  // List view: the card flies from My cards into its row, the other rows drop in one by one (on a plain load they all drop in)
  const lv = b.querySelector('.acl');
  if (lv && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const rows = [...lv.querySelectorAll('.acl-r')], from = S.acfrom, st = S.acstart; S.acfrom = null; S.acstart = null;
    const tr = from && !from.sleeve && st ? rows.find(r => +r.dataset.i === st.i && (r.dataset.inact === '1') === st.inact) : null, c0 = tr ? (st.inact ? S.inactive : S.cards)[st.i] : null, th = tr ? tr.querySelector('.acl-t') : null;
    const drop = (e, d) => e.animate([{ opacity: 0, transform: 'translate3d(0,-22px,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }], { duration: 520, delay: d, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'backwards' });
    if (tr && th && c0) {
      th.style.visibility = 'hidden';
      flyCard(c0, { left: from.l, top: from.t, width: from.w, height: from.h }, th.getBoundingClientRect(), () => { th.style.visibility = ''; });
      [...tr.children].forEach(ch => { if (ch !== th) ch.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: FLY_S * 700, easing: 'ease', fill: 'backwards' }); });
      rows.filter(r => r !== tr).forEach((r, n) => drop(r, FLY_S * 500 + n * 70));
    } else rows.forEach((r, n) => drop(r, 60 + n * 70));
  }
  if (bar) { let x0 = 0, s0 = 0, drag = false, moved = false;
    bar.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; drag = true; moved = false; x0 = e.clientX; s0 = bar.scrollLeft; });
    window.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - x0; if (Math.abs(dx) > 5) moved = true; bar.scrollLeft = s0 - dx; });
    window.addEventListener('pointerup', () => { drag = false; });
    bar.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    const edge = () => { bar.classList.toggle('l', bar.scrollLeft > 4); bar.classList.toggle('r', bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4); };
    bar.addEventListener('scroll', edge, { passive: true }); edge();
    const on = bar.querySelector('.acchip.on'); if (on) { const br = bar.getBoundingClientRect(), orr = on.getBoundingClientRect(); bar.scrollLeft = Math.max(0, orr.left - br.left + bar.scrollLeft - (br.width - orr.width) / 2); } }   // the selected pill sits in the middle of the bar
}
// The sidebar follows the prototype: whatever screen or sheet you are on selects its flow entry.
function currentFlowItem() {
  const sc = S.screen, sh = S.sheet, d = S.draft || {}, v = S.v || {};
  const band = v.q && Object.keys(v.q).some(k => v.q[k] > 0 && /^u/.test(k));
  const addCard = !!v.mode && v.mode === 'card';
  if (sc === 'vhome') return 'iOS Home';
  if (sc === 'profile') return 'Profile';
  if (sc === 'allcards') return 'All cards';
  if (sc === 'pickcard') return 'F05b · Select card to pay';
  if (sc === 'discover') return 'WBK Home';
  if (sc === 'vcam') return 'Venue QR · Scan the QR (camera)';
  if (sc === 'vq') return addCard ? 'F06 · Add new card' : 'Venue QR · Landing → choose package';
  if (sc === 'vpay' || sc === 'vproc') return addCard ? 'F06 · Add new card' : band ? 'Venue QR · Wristband · Confirm & Pay' : 'Venue QR · Card · Confirm & Pay';
  if (sc === 'vdone') return addCard ? 'F06 · Add new card' : band ? 'Venue QR · Wristband · Collect (order QR)' : 'Venue QR · Card · Card issued';
  if (sc === 'vqr' || sc === 'vband' || sc === 'vpush') return 'Venue QR · Wristband · Collect (order QR)';
  if (sc === 'vfail' || sc === 'failed') return 'F10 · Payment failed';
  if (sh === 'zone') return 'F06 · Add new card';
  if (sc === 'vcashpg') return S.vcashMode === 'card' ? 'F04 · Add cash' : addCard ? 'F06 · Add new card' : 'Venue QR · Landing → choose package';
  if (sh === 'vcashsheet') return 'F04 · Add cash';
  if (sh === 'how') return 'How Play Passes work';
  if (['rides', 'cash', 'pay', 'processing', 'done'].includes(sc)) return d.newCard ? 'F06 · Add new card' : d.tab === 'cash' || sc === 'cash' ? 'F04 · Add cash' : d.vd ? 'F03 · Book another pass' : 'F02/F09 · Add rides';
  if (sc === 'qr') return 'F05 · Show QR to pay';
  if (sh === 'activity') return 'F07 · Recent activity';
  if (sh === 'refund') return 'F07 · Recent activity';
  if (sh === 'remove') return 'F08 · Remove card';
  if (S.tab === 'inactive') return 'Inactive card (E20)';
  return 'My cards';
}
function flowOfScreen() {
  const it = currentFlowItem(), hit = FLOWS.find(([g, items]) => items.some(x => x && x[0] === it));
  return hit ? hit[0] : 'My cards';
}
let ACTIVE_FLOW = null;
function syncFlows() {
  ACTIVE_FLOW = currentFlowItem();
  const g = flowOfScreen();
  document.querySelectorAll('#jump .fgb button, #jump .fsolo').forEach(b => {
    const on = b.dataset.t === ACTIVE_FLOW && b.dataset.g === g;
    b.classList.toggle('active', on);
    if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  });
  if (syncFlows.last === g) return; syncFlows.last = g;
  document.querySelectorAll('#jump .fg').forEach(x => (x.open = x.dataset.g === g));
}
renderFlows();
const SW = [
  ['mode', 'Balance type', [['pkg', 'Packages + Cash'], ['full', 'Passes + Cash'], ['cash', 'Cash only']]],
  ['bonus', 'Bonus cash', [['on', 'On'], ['off', 'Off']]],
  ['free5', 'Free rides · 5 pack', [['0', 'None'], ['1', '1 free'], ['2', '2 free']]],
  ['free10', 'Free rides · 10 pack', [['0', 'None'], ['1', '1 free'], ['2', '2 free']]],
  ['limit', 'Card cash limit', [['500', 'SAR 500'], ['750', 'SAR 750'], ['1000', 'SAR 1000'], ['5000', 'SAR 5000']]],
  ['bxp', 'Bonus expiry', [['end', 'None'], ['soon', '1 hour left'], ['expired', 'Expired']]],
  ['time', 'Force time', [['normal', 'Live'], ['late', '11:15 PM'], ['expired', '11:50 PM']]],
  ['zdet', 'Add card · Event details', [['plain', 'Without labels'], ['labels', 'With labels']]],
  ['yahon', 'Home · You’re here card', [['off', 'Off'], ['on', 'On']]],
  ['geo', 'Home · Location (You’re here shows at the venue)', [['venue', 'At the venue'], ['away', 'Away']]],
  ['offer', 'Offer colour (venue QR)', [['lime', 'Lime'], ['amber', 'Amber'], ['pink', 'Pink'], ['violet', 'Violet'], ['sky', 'Sky'], ['white', 'White']]],
];
const CFG_KEYS = ['mode', 'bonus', 'free5', 'free10', 'limit', 'bxp'];
const pzone = () => (PZ !== null ? PZ : ctxZone());
// The two Home settings show on the home page only; the box hides when it has nothing to offer.
const settingApplies = k => (k === 'yahon' || k === 'geo' ? S.screen === 'discover' : k === 'zdet' ? S.sheet === 'zone' : true);
function syncOpts() {
  document.body.dataset.offer = OPT.offer;
  const pz = pzone(), val = k => (k === 'pz' ? String(pz) : k === 'bxp' ? (OPT.bxp || 'end') : CFG_KEYS.includes(k) ? ZC[pz][k] : OPT[k]);
  const row = ([k, lbl, vs]) => k === 'pz' ? `<div class="sw"><span>${lbl}</span><select class="sw-sel" data-sel="pz" aria-label="${lbl}">${vs.map(([v, t]) => `<option value="${v}"${val(k) === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>` : ((vs.length > 3 || k === 'mode') && k !== 'offer') ? `<div class="sw"><span>${lbl}</span><select class="sw-sel" data-optsel="${k}" aria-label="${lbl}">${vs.map(([v, t]) => `<option value="${v}"${val(k) === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>` : `<div class="sw${k === 'mode' ? ' sw-3' : ''}"><span>${lbl}</span><div>${vs.map(([v, t]) => `<button class="${val(k) === v ? 'on' : ''}" data-opt="${k}" data-v="${v}" aria-pressed="${val(k) === v}">${k === 'offer' ? `<i class="oc-dot oc-${v}" aria-hidden="true"></i>` : ''}${t}</button>`).join('')}</div></div>`;
  const vis = SW.filter(r => r[0] !== 'offer' && settingApplies(r[0]) && !(ZC[pz].mode === 'cash' && /^free/.test(r[0])) && !(ZC[pz].bonus === 'off' && r[0] === 'bxp') && !(ZC[pz].mode !== 'pkg' && r[0] === 'time'));
  $('#opts').innerHTML = vis.filter(r => !CFG_KEYS.includes(r[0])).map(row).join('');
  $('#opts').closest('.acc-sec').hidden = !$('#opts').children.length;
  // Config: every choice is a dropdown with its label inside the field
  const field = ([k, lbl, vs]) => `<div class="cfg-f"><span>${lbl}</span><select class="sw-sel" ${k === 'pz' ? 'data-sel="pz"' : `data-optsel="${k}"`} aria-label="${lbl}">${vs.map(([v, t]) => `<option value="${v}"${val(k) === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`;
  $('#cfgBody').innerHTML = field(['pz', 'Zone', ZONES.map((z, i) => [String(i), z[0]])]) + vis.filter(r => CFG_KEYS.includes(r[0])).map(field).join('');
}
// Bonus cash expires at the end of the same day (time set by the organiser). Demo: expire it now.
const BXP = '11:50 PM';
function expireBonus() {
  let gone = 0;
  S.cards.forEach(c => { const bn = bonusLeft(c); if (!bn) return; gone += bn; c.cash -= bn; c.bonus = 0; c.log.unshift({ ic: 'bonus', a: 'Bonus cash expired', b: 'Expired • Today, ' + BXP, v: -bn }); });
  S.screen = 'home'; S.sheet = null; draw();
  setTimeout(() => toast(gone ? 'Bonus cash expired' : 'No bonus cash to expire', gone ? 'SAR ' + gone + ' bonus cash ended at ' + BXP + '.' : 'Add ' + btList() + ' to get bonus cash.'), 0);
}
const optClick = e => {
  const b = e.target.closest('[data-opt]'); if (!b) return;
  const k = b.dataset.opt;
  if (k === 'bxp') { if (b.dataset.v === 'expired') { if (OPT.bxp === 'expired') return; OPT.bxp = 'expired'; syncOpts(); expireBonus(); return; }
    if (b.dataset.v === 'end') { OPT.bxp = 'end'; syncOpts(); draw(); return; } OPT.bxp = 'soon'; if (OPT.bxp === 'soon' && bonusOn()) S.cards.filter(c => c.active !== false && c.zone === pzone() && !bonusLeft(c)).forEach(c => { c.bonus = 100; c.cash += 100; c.log.unshift({ ic: 'bonus', a: 'Bonus cash', b: 'Added to balance • Today, ' + ago(60), v: 100 }); }); syncOpts(); draw(); return; }
  if (k === 'pz') { PZ = +b.dataset.v; syncOpts(); return; }
  if (CFG_KEYS.includes(k)) ZC[pzone()][k] = b.dataset.v; else OPT[k] = b.dataset.v;
  syncOpts();
  if (k === 'ticket') S.draft = blank();
  if (k === 'mode') OPT.time = 'normal';
  if (/^(mode|bonus|free5|free10|limit)$/.test(k)) { ACTIVE_FLOW = null; S = fresh(); S.screen = 'home'; S.draft = blank(); renderFlows(); }
  draw();
};
$('#opts').addEventListener('click', optClick); $('#cfgBody').addEventListener('click', optClick);
const optSel = e => { const s = e.target.closest('select[data-optsel]'); if (s) optClick({ target: { closest: () => ({ dataset: { opt: s.dataset.optsel, v: s.value } }) } }); };
$('#opts').addEventListener('change', optSel); $('#cfgBody').addEventListener('change', optSel);
$('#cfgBody').addEventListener('change', e => { const s = e.target.closest('select[data-sel]'); if (s) { PZ = +s.value; syncOpts(); } });
$('#reset').onclick = () => { OPT.bxp = 'end'; syncOpts(); ACTIVE_FLOW = null; S = fresh(); S.screen = 'discover'; S.draft = blank(); draw(); };

// real phones and narrow windows (< 640px) drop the device frame and fill the screen
const isPhone = () => (new URLSearchParams(location.search).get("embed") && parent !== window ? parent.innerWidth < 520 : false) || (!new URLSearchParams(location.search).get("embed") && (innerWidth < 640 || (matchMedia('(pointer:coarse)').matches && /iPhone|iPod|Android.*Mobile|Mobile.*Firefox|Windows Phone/i.test(navigator.userAgent))));
const syncMobile = () => { const m = isPhone(); document.body.classList.toggle('mobile', m); document.documentElement.classList.toggle('mobile', m); if (m) { document.body.classList.remove('side-closed'); } };
syncMobile(); addEventListener('resize', syncMobile); addEventListener('orientationchange', syncMobile); matchMedia('(max-width:639px)').addEventListener('change', () => { syncMobile(); fit(); });
function fit() { if (document.body.classList.contains('mobile')) { $('#stage').style.transform = ''; return; } const s = Math.min(1, (innerHeight - (innerWidth >= 1180 ? 116 : 48)) / 844, innerWidth / 390); $("#stage").style.transform = `scale(${s})`; document.documentElement.style.setProperty("--phw", (195 * s) + "px"); }
const sideToggle = $('#sideToggle');
sideToggle.onclick = () => {
  const narrow = innerWidth < 1180;
  if (narrow) document.body.classList.toggle('side-open'); else document.body.classList.toggle('side-closed');
  sideToggle.setAttribute('aria-expanded', narrow ? document.body.classList.contains('side-open') : !document.body.classList.contains('side-closed'));
  fit();
};
document.addEventListener('click', e => { if (innerWidth < 1180 && document.body.classList.contains('side-open') && !e.target.closest('#side, #sideToggle')) document.body.classList.remove('side-open'); });
addEventListener('resize', fit); fit();
S.screen = 'discover'; S.draft = blank(); syncOpts(); DRAWREADY = true; draw();

// sidebar sections: expand / collapse (state remembered per browser). Config is not one of them: it is always open.
const accSet = (sec, open) => { sec.classList.toggle('closed', !open); sec.querySelector('.sh-btn').setAttribute('aria-expanded', open); try { localStorage.setItem('p2.sec.' + sec.dataset.sec, open ? '1' : '0'); } catch (e) {} };
document.querySelectorAll('.acc-sec').forEach(sec => {
  const key = 'p2.sec.' + sec.dataset.sec, btn = sec.querySelector('.sh-btn');
  let saved = sec.dataset.sec === 'settings' ? '0' : '1'; try { saved = localStorage.getItem(key) ?? saved; } catch (e) {}
  accSet(sec, saved !== '0');
  btn.onclick = () => accSet(sec, sec.classList.contains('closed'));
});



// When there is no room for the left column, its info joins the sidebar:
// fixed header (brand) on top, fixed footer (reset) at the bottom, everything else scrolls between them.
function placeIntro() {
  const intro = document.getElementById('intro'), side = document.getElementById('side'), shell = document.querySelector('.shell'); if (!intro || !side) return;
  const merged = innerWidth < 1180 || document.body.classList.contains('mobile');
  const brand = document.querySelector('.in-brand'), reset = document.getElementById('resetRow'), demo = document.querySelector('.demo-link'), tbL = document.querySelector('#topbar .tb-l'), tbR = document.querySelector('#topbar .tb-r');
  const head = side.querySelector('.side-head'), body = side.querySelector('.side-body'), sw = document.querySelector('.in-sw:not(#uPanel .in-sw)');
  if (merged && !side.classList.contains('merged')) {
    const hdr = document.createElement('div'); hdr.id = 'sideHdr'; hdr.className = 'side-hdr'; hdr.append(brand);
    const scroll = document.createElement('div'); scroll.id = 'sideScroll'; scroll.className = 'side-scroll'; scroll.append(intro, head, body);
    const foot = document.createElement('div'); foot.id = 'sideFoot'; foot.className = 'side-foot'; foot.append(reset); intro.append(demo);
    side.append(hdr, scroll, foot); intro.classList.add('in-side'); side.classList.add('merged');
  } else if (!merged && side.classList.contains('merged')) {
    tbL.prepend(brand); tbR.prepend(demo); tbR.append(reset);
    side.append(head, body); shell.insertBefore(intro, side.nextSibling);
    ['sideHdr', 'sideScroll', 'sideFoot'].forEach(id => { const e = document.getElementById(id); e && e.remove(); });
    intro.classList.remove('in-side'); side.classList.remove('merged');
  }
  // the user state switch always sits at the top of the sidebar
  if (sw) (document.getElementById('sideScroll') || body).prepend(sw);
}
placeIntro(); addEventListener('resize', placeIntro);

// FAQs: opening one question closes the others
document.addEventListener('toggle', e => { const d = e.target; if (!d.matches || !d.matches('.faq details') || !d.open) return; d.parentElement.querySelectorAll('details[open]').forEach(o => { if (o !== d) o.open = false; }); }, true);

// Profile: the top background graphic moves up with the page (it sits behind the scrolling body, so it follows the scroll)
document.addEventListener('scroll', e => {
  const b = e.target;
  if (!b.classList || !b.classList.contains('pfbody')) return;
  const p = b.parentElement.querySelector(':scope > .pf-pat');
  if (p) p.style.transform = `translateY(${-b.scrollTop}px)`;
}, true);
