// Event ticket purchase with packages: WBK Home -> Event page (EDP) -> Select tickets.
// An entry ticket is check-in only; packages bundle one entry ticket with rides (wristband or digital card).
// The package offer (free rides, "Worth" prices) can be switched off from the left column: OPT.pkgoffer.
OPT.pkgoffer = 'on';
const ESCREENS = ['ehome', 'eedp', 'etk', 'etpay', 'etproc', 'etdone', 'etfail'];
const EMAX = 6;
// section icons (these used to come from venue.js; the old asset files are gone)
// the wristband drawing is the one Bookings uses (wbIc in upgrades.js, which is not shared)
const VBAND_IC = '<span class="i" style="width:24px;height:24px"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9.5c0-2 4-3.5 9-3.5s9 1.5 9 3.5v5c0 2-4 3.5-9 3.5s-9-1.5-9-3.5z"/><path d="M3 9.5c0 2 4 3.5 9 3.5s9-1.5 9-3.5"/><rect x="9.5" y="13.6" width="5" height="3.2" rx="1"/></svg></span>';
const VCARD_IC = ic('card24', 24);
const EP = {
  u2: { kind: 'band', best: 1, vid: 10, price: 399, worth: 499, sub: 'Wristband · Pickup from venue', gift: 'Free Superfly ride (2 mins)', t: () => 'Unlimited rides + (Fast track queue)', inc: ['Unlimited rides until 11:00 PM, fast track queue.', 'Wristband, collected at the venue counter.'] },
  u1: { kind: 'band', vid: 5, price: 199, worth: 249, sub: 'Wristband · Pickup from venue', gift: 'Free Superfly ride (1 min)', t: () => 'Unlimited rides (Regular queue)', inc: ['Unlimited rides until 11:00 PM, regular queue.', 'Wristband, collected at the venue counter.'] },
  p10: { kind: 'card', best: 1, vid: 10, price: 149, worth: 280, sub: 'Digital card · Use instantly', get gift() { return FR(10) ? (FR(10) > 1 ? FR(10) + ' free Amazonia Awakens rides' : 'Free Amazonia Awakens ride') : ''; }, t: o => FR(10) ? (o ? pkName(10) : 'Value deal + (10 rides)') : '10 rides', get inc() { return [pkgAt(eZone()) ? '10 rides on eligible rides, on the day you choose.' : '10 rides on any eligible ride or skill game.', 'Digital Tap & Play card, ready in the app instantly.']; } },
  p5: { kind: 'card', vid: 5, price: 99, worth: 135, sub: 'Digital card · Use instantly', get gift() { return FR(5) ? (FR(5) > 1 ? FR(5) + ' free Amazonia Awakens rides' : 'Free Amazonia Awakens ride') : ''; }, t: o => FR(5) ? (o ? pkName(5) : 'Value deal (5 rides)') : '5 rides', get inc() { return [pkgAt(eZone()) ? '5 rides on eligible rides, on the day you choose.' : '5 rides on any eligible ride or skill game.', 'Digital Tap & Play card, ready in the app instantly.']; } },
};
// Skill games are sold at Wonder Garden only
EP.sg = { kind: 'card', cat: 'games', vid: 5, price: 84, worth: 84, gift: '', sub: 'Digital card · Use instantly', t: () => 'Skill Games Package', inc: ['5 skill games.', 'Only for skill games inside the Floor Garden area, except the Duck game.', 'Entry for 1 person only. More than 1 person can use the package.', 'Expires at the end of the day.'] };
// Wonder Garden has its own names and prices on the same package slots (from the live ticket list)
Object.entries({ u2: ['Platinum Package - Fast Track', 275], u1: ['Gold Package', 175], p10: ['Value Deal +', 149], p5: ['Value Deal', 99] }).forEach(([k, [name, price]]) => {
  const t = EP[k].t, base = EP[k].price;
  EP[k].t = o => (eZone() ? name : t(o));
  Object.defineProperty(EP[k], 'price', { get: () => (eZone() ? price : base) });
});
// Wonder Garden ticket info, as listed for the live tickets
const EW_NOT = 'Does not include experiences, skill games or arcade games.';
const EW_ALL = ['Unlimited access to electric rides, except Sling Shot.', 'Entry for 1 person only.', 'Expires at the end of the day.', EW_NOT];
const ewRides = n => ['Any ' + n + ' rides, except Sling Shot.', 'Valid only on the day of purchase.', EW_NOT];
Object.entries({ u2: ['Fast track access.', ...EW_ALL], u1: EW_ALL, p10: ewRides(10), p5: ewRides(5) }).forEach(([k, list]) => {
  const own = Object.getOwnPropertyDescriptor(EP[k], 'inc');
  Object.defineProperty(EP[k], 'inc', { get: () => (eZone() ? list : own.get ? own.get.call(EP[k]) : own.value) });
});
const EKEYS = Object.keys(EP);
// entry costs more at the weekend (Thursday to Saturday), at both events
const eWeekend = () => { const t = new Date(TODAY0); t.setDate(t.getDate() + DOFF + ((S.e && S.e.day) || 0)); return [4, 5, 6].includes(t.getDay()); };
const eEntry = () => (eZone() ? (eWeekend() ? 20 : 15) : eWeekend() ? 40 : 30);
const eEntryName = () => (eWeekend() ? 'Weekend' : 'Weekday') + (eZone() ? '' : ' Entry');
// Boulevard World entry ticket info, as listed for the live ticket
const E_INFO = ['Includes access to all country zones. You can walk the whole boulevard, see every pavilion and try all the amazing food outlets.',
  ['Every attendee must buy a separate ticket (adult, or child above 5 years old).', 'Free entry for children younger than 5 years old.', 'Free entry for senior citizens aged 60 and above, who show the Riyadh Season card in the Tawakkalna app.', 'Free entry for people with disabilities, who show the original disability card.', 'Ticket prices are non-refundable.', 'Rides and other paid activities are not included.']];
const eInfo = () => '<div class="dp pk-sec pk-last pk-tnc"><div class="h18">Ticket info</div><p class="pk-note">' + E_INFO[0] + '</p><ul class="pk-rules">' + E_INFO[1].map(t => '<li>' + t + '</li>').join('') + '</ul></div>';
const ERESELL = { r1: { n: 1, price: 39 }, r2: { n: 2, price: 79 } };
// The same journey sells both live events. e.zone: 0 Boulevard World, 6 Wonder Garden (own names and prices, no offers, no resale list)
const EEV = {
  0: { name: 'Boulevard World', range: '15 Nov - 15 Dec', venue: 'Riyadh, Saudi Arabia', img: 'ev-event.png', thumb: 'event-3.png', time: '6:00 PM', about: 'Boulevard World brings the world’s landmarks to Riyadh for a month. Walk through the pyramids, the Eiffel Tower and the Taj Mahal, and ride the park’s rides. Buy an entry ticket, or add a package with rides.' },
  6: { name: 'Wonder Garden', range: '1 Oct - 15 Mar', venue: 'Boulevard City, Riyadh, Saudi Arabia', img: 'event-wonder.webp', thumb: 'event-wonder.webp', time: '4:00 PM', get about() { return ZONE_EVENT[6].about; } },
};
// Counter-Strike 2 (Bookings flow): one match day, three seat types, no packages. e.zone = 'cs'. Names and prices match TIERS in upgrades.js.
EEV.cs = { name: 'Counter-Strike 2 · EWC 26', get range() { return dayAt(2).join(', ') + ' · 4:00 PM'; }, venue: 'Esports World Cup Arena, Riyadh', img: 'cs2.webp', thumb: 'cs2.webp', time: '4:00 PM', about: 'The world’s best Counter-Strike 2 teams play at the Esports World Cup in Riyadh. Watch the match live in the arena and pick the ticket that suits you.' };
// Chris Brown & Usher Tribute Night (home carousel): general sale is over, so the page offers a resale alert instead of Book. e.zone = 'tn'.
// same day as the Tribute Night booking in Bookings: 4 days from today (BOOKS.same.off in upgrades.js; keep the two in step)
EEV.tn = { name: 'Chris Brown & Usher Tribute Night', get range() { const d = new Date(TODAY0.getTime()); d.setDate(d.getDate() + 4); return d.toLocaleDateString('en-GB', { weekday: 'short' }) + ', ' + d.getDate() + ' ' + d.toLocaleDateString('en-GB', { month: 'short' }) + ' · 9:00 PM'; }, venue: 'The Warehouse, JAX District, Riyadh', img: 'event-2-dec.png', thumb: 'event-2-dec.png', time: '9:00 PM', soldOut: true, about: 'A night of Chris Brown and Usher’s biggest hits, played live by a tribute band with dancers. Sing along at The Warehouse in JAX District.' };
// Tribute Night resale, buyer side (sidebar Resale: Enabled, Resell tickets sub flow): tickets other fans have listed. Buy takes a whole listing.
// Tiers and prices follow BOOKS.same in upgrades.js (GA1 200, Premium 450, VIP 900); fans ask the same price or a bit more.
const TNR = { tr1: { tier: 'ga1', t: 'GA1', sub: 'Standing floor', n: 2, price: 200 }, tr2: { tier: 'ga1', t: 'GA1', sub: 'Standing floor', n: 1, price: 240 }, tr3: { tier: 'prem', t: 'Premium', sub: 'Raised seating and lounge', n: 2, price: 500 }, tr4: { tier: 'vip', t: 'VIP', sub: 'Front tables, full service', n: 1, price: 950 } };
const TNRK = Object.keys(TNR);
// Elissa & Wael Jassar (Resell tickets sub flow): seats bought on its event page (js/event-buy.js) use the same confirmation
// screens as the other bookings (Summary or Ticket card, sidebar). e.zone = 'el', e.el = the paid order (EBUY st.done)
// read from the event the tickets were bought for (S.rlId, js/resale-lists.js): Elissa, or Tribute Night bought on the new ticket selection
const elEv = () => (window.RLISTS && RLISTS.EV[S.rlId] && RLISTS.EV[S.rlId].edp ? RLISTS.EV[S.rlId] : { name: 'Elissa & Wael Jassar Concert', when: 'Thu 17 Dec · 10:00 PM', venue: 'Abu Bakr Salem Stage, Riyadh', poster: 'elissa.jpg' });
EEV.el = { get name() { return elEv().name; }, get range() { return elEv().when.replace(' ', ', '); }, get venue() { return elEv().venue; }, get img() { return '../existing/assets/' + elEv().poster; }, get thumb() { return '../existing/assets/' + elEv().poster; }, get time() { return elEv().when.split(' · ')[1]; } };
const eEl = e => eZone(e) === 'el';
const elN = e => (eEl(e) && e.el ? e.el.seats.length : 0);
const elTot = e => (eEl(e) && e.el ? e.el.total : 0);
const eTn = e => eZone(e) === 'tn';
const tnResOn = () => !!(window.__uCtx && window.__uCtx().U.resale === 'on');
// Resale setup (js/resale-setup.js, Docs/resale-availability-spec.md): the event page shows Book tickets only, then ticket
// selection says what is available. The Primary sale switch
// (stage: low under X%, high X% or more with VIP gone, out sold out) and the event type decide what the buyer sees:
// type 1 (def) never needs Notify me, type 2 (org) gets it from X% until the organiser opens resale, type 3 (off) never.
const rsx = () => (window.rsxCfg ? window.rsxCfg() : { t: 'def', stage: 'low', on: tnResOn() });
const tnOpen = () => tnResOn();   // resale-setup.js keeps U.resale in step with the event type and primary sale
const BELL16 = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.27 21a2 2 0 0 0 3.46 0"/><path d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/></svg>';
// ticket selection when no tickets can be bought: the sold-out tiers, why, and the one action that fits
function tnShut(e) {
  const r = rsx(), off = r.t === 'off', alert = r.t === 'org' && !r.on;   // type 2, resell not open: Notify me; type 3: no alert
  const gone = (tier, t, sub) => '<div class="ev-tk is-out">' + eTile(false, tier) + '<span class="tx"><b>' + t + '</b><small>' + sub + '</small></span><span class="ev-out">Sold out</span></div>';
  return tnPage(e, gone('ga1', 'General admission', 'Standing') + gone('vip', 'VIP', 'Reserved table near the stage'), 'All tickets are sold out', off, alert);
}
// the why and the one action that fits, under the tiers
function tnPage(e, rows, head, off, alert, extra) {
  const top = true;   // the message always goes above the tiers
  const r = rsx(), min = r.min;   // Minimum effort solution: nothing about resell when it never opens
  if (min) off = false;
  const msg = off ? 'Resell isn’t available for this event.' : alert ? (e.notify ? 'Your alert is on. We’ll tell you if resell opens.' : 'Get notified if resell opens.') : '';
  return '<div class="vq ev">' + hdr({ lead: 'back', two: 1, title: eEv(e).name, sub: eEv(e).range + ' · ' + eEv(e).venue })
    + '<div class="body pb" id="vbody"><div class="vsec vsec-d">Tickets</div>'
    + (head && top ? '<div class="ev-soldmsg ev-soldmsg--top" role="status"><b>' + head + '</b>' + (msg ? '<p>' + msg + '</p>' : '') + (extra || '') + '</div>' : '')
    + '<div class="ev-shut">' + rows + '</div>'
    + (head && !top ? '<div class="ev-soldmsg" role="status"><b>' + head + '</b>' + (msg ? '<p>' + msg + '</p>' : '') + (extra || '') + '</div>' : '') + '</div>'
    + '<div class="dock">' + (alert ? dockBtn(e.notify ? 'Alert on' : 'Notify me', 'enotify', { icon: e.notify ? BELL_ON : BELL_OFF }) : head && !extra && r.stage === 'out' ? dockBtn('Back to event', 'back') : dockBtn('Next', 'enext', { dis: true })) + '</div></div>';
}
// primary tickets still on sale (under X% all tiers, over X% VIP gone): what resale offers depends on the event type
function tnPrimary(e) {
  const r = rsx(), high = r.stage === 'high';
  const buy = (tier, t, sub, price) => '<button class="ev-tk" data-act="toast" data-m="Primary checkout isn’t part of this demo">' + eTile(false, tier) + '<span class="tx"><b>' + t + '</b><small>' + sub + '</small></span><span class="sar">' + ic('sar', 14) + price + '</span></button>';
  const gone = (tier, t, sub) => '<div class="ev-tk is-out">' + eTile(false, tier) + '<span class="tx"><b>' + t + '</b><small>' + sub + '</small></span><span class="ev-out">Sold out</span></div>';
  const rows = buy('ga1', 'General admission', high ? 'Standing · Few left' : 'Standing', 250) + (high ? gone('vip', 'VIP', 'Reserved table near the stage') : buy('vip', 'VIP', 'Reserved table near the stage', 650));
  if (!high) return tnPage(e, rows, '', false, false);
  if (r.t === 'off') return tnPage(e, rows, 'VIP is sold out', true, false);
  if (r.on) return tnPage(e, rows, 'Resell tickets are available', false, false, '<button class="ev-rsbtn" data-act="ersview">See resell tickets</button>');
  return tnPage(e, rows, 'VIP is sold out', false, true);
}
const tnN = e => TNRK.reduce((n, k) => n + (e.q[k] ? TNR[k].n : 0), 0);
const tnTot = e => TNRK.reduce((n, k) => n + (e.q[k] ? TNR[k].n * TNR[k].price : 0), 0);
const tnRow = (k, e) => { const r = TNR[k], on = !!e.q[k];
  return '<div class="tix"><div class="th">' + eTile(false, r.tier) + '</div><div class="ct"><div class="sub"><span class="fx ev-rt">' + r.t + '</span><div class="vd">' + r.sub + '</div><div class="vd"><i class="ev-dot"></i>' + (r.n === 1 ? '1 ticket' : r.n + ' tickets, sold together') + '</div></div>'
    + '<div class="qp"><button class="ev-buy ' + (on ? 'on' : '') + '" data-act="eresell" data-k="' + k + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' : 'Buy ') + r.n + ' ' + r.t + (r.n === 1 ? ' ticket' : ' tickets') + ' at ' + r.price + ' riyals each">' + (on ? 'Added' : 'Buy' + EI.chev) + '</button><div class="price"><div class="n">' + ic('sar', 16) + r.price + '</div><div class="d"><span>Per ticket</span></div></div></div></div></div>'; };
const CST = {
  ga1: { name: 'GA1', price: 500, sub: 'Standing, general admission', inc: ['entry', 'stand'] },
  prem: { name: 'Premium', price: 950, sub: 'Closer to the stage, Fan Zone and lounge', inc: ['entry', 'seat', 'fan', 'lounge', 'gift'] },
  vip: { name: 'VIP', price: 1650, sub: 'In front of the stage, lounge, fast-track and meal', inc: ['entry', 'seat', 'fan', 'hall', 'lounge', 'fast', 'meal', 'front', 'gift'] },
};
const CSK = Object.keys(CST);
const eCs = e => eZone(e) === 'cs';
const csN = e => CSK.reduce((n, k) => n + (e.q[k] || 0), 0);
const csRow = (k, e) => {
  const p = CST[k], n = e.q[k];
  return '<div class="tix" data-act="einfo" data-k="' + k + '" role="button" tabindex="0" aria-label="' + p.name + ' details"><div class="th"><img class="ev-th" src="assets/view-cs-' + k + '.webp" alt="" draggable="false"></div><div class="ct"><div class="sub"><button class="fx" data-act="einfo" data-k="' + k + '" aria-label="' + p.name + ' ticket details">' + p.name + ic('info', 20) + '</button><div class="vd">' + p.sub + '</div></div>'
    + '<div class="qp"><div class="step ' + (n ? '' : 'z') + '" data-act="noop"><button class="bi s" data-act="edec" data-k="' + k + '" aria-label="Remove ' + p.name + '" ' + (n ? '' : 'disabled') + '>' + ic('minus', 20) + '</button><span>' + n + '</span><button class="bi s" data-act="einc" data-k="' + k + '" aria-label="Add ' + p.name + '" ' + (n >= EMAX ? 'disabled' : '') + '>' + ic('plus', 20) + '</button></div>'
    + '<div class="price plain"><div class="n">' + ic('sar', 16) + p.price.toLocaleString('en') + '</div></div></div></div></div>';
};
const eZone = e => (e || S.e || {}).zone || 0;
const eEv = e => EEV[eZone(e)];
const eOffer = () => OPT.pkgoffer !== 'off' && !eZone();
const eNew = () => ({ pm: 'apple', agree: true, day: 0, q: { ga1: 0, prem: 0, vip: 0, u2: 0, u1: 0, p10: 0, p5: 0, sg: 0, en: 0, r1: 0, r2: 0 }, sumOpen: false, det: 'u2' });
const ee = () => S.e || (S.e = eNew());
const ePk = e => EKEYS.reduce((n, k) => n + e.q[k], 0);
const eTix = e => csN(e) + ePk(e) + e.q.en + e.q.r1 * 1 + e.q.r2 * 2 + tnN(e) + elN(e);
const eTotal = e => CSK.reduce((n, k) => n + (e.q[k] || 0) * CST[k].price, 0) + EKEYS.reduce((n, k) => n + e.q[k] * EP[k].price, 0) + e.q.en * eEntry() + e.q.r1 * ERESELL.r1.price + e.q.r2 * ERESELL.r2.price + tnTot(e) + elTot(e);
const eDay = e => (eCs(e) ? dayAt(2) : eTn(e) ? dayAt(4) : eEl(e) ? [elEv().when.slice(0, 3), elEv().when.split(' · ')[0].slice(4)] : DAYS[e.day]);
const eDayLbl = e => eDay(e)[0] + ', ' + eDay(e)[1];

const eSvg = (d, s = 24, w = 2) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const EI = {
  back: eSvg('<path d="m15 5-7 7 7 7"/>'), heart: eSvg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/>'),
  share: eSvg('<path d="M12 15V4m0 0L8 8m4-4 4 4M6 12v7h12v-7"/>'), play: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  bolt: eSvg('<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>'), star: eSvg('<path d="m12 3 2.700 5.600 6.100.8-4.500 4.200 1.100 6-5.400-3-5.400 3 1.100-6L3.200 9.400l6.100-.8z"/>'),
  gate: eSvg('<path d="M4 20V8l8-4 8 4v12M9 20v-6h6v6"/>'), crown: eSvg('<path d="m3 8 4 4 5-7 5 7 4-4-2 11H5z"/>'), chev: eSvg('<path d="m9 5 7 7-7 7"/>', 16),
};
const ePack = (k, e) => {
  const p = EP[k], o = eOffer(), n = e.q[k], title = p.t(o);
  return '<div class="tix" data-act="einfo" data-k="' + k + '" role="button" tabindex="0" aria-label="' + title + ' details"><div class="th"><img class="ev-th" src="assets/' + (p.vid === 5 ? 'iron-gwazi' : 'steel-vengeance') + '.webp" alt="" draggable="false"></div>'
    + '<div class="ct">' + (p.best ? vbest : '') + '<div class="sub"><button class="fx" data-act="einfo" data-k="' + k + '" aria-label="Package details">' + title + ic('info', 20) + '</button><div class="vd">1 entry ticket</div><div class="vd">' + p.sub + '</div>'
    + (o ? '<span class="gift">' + ic('gift', 16) + p.gift + '</span>' : '') + '</div>'
    + '<div class="qp"><div class="step ' + (n ? '' : 'z') + '" data-act="noop"><button class="bi s" data-act="edec" data-k="' + k + '" ' + (n ? '' : 'disabled') + '>' + ic('minus', 20) + '</button><span>' + n + '</span><button class="bi s" data-act="einc" data-k="' + k + '" ' + (n >= EMAX ? 'disabled' : '') + '>' + ic('plus', 20) + '</button></div>'
    + '<div class="price' + (o ? '' : ' plain') + '"><div class="n">' + ic('sar', 16) + p.price + '</div>' + (o ? '<div class="d"><em>Worth</em>' + ic('sar', 8) + '<span>' + p.worth + '</span></div>' : '') + '</div></div></div></div>';
};
const eSec = (icon, label, title, keys, e) => '<section class="vgs"><div class="vgs-h"><span class="vgs-ic">' + icon + '</span><div><small>' + label + '</small><b>' + title + '</b></div></div><div class="vlist">' + keys.map(k => ePack(k, e)).join('') + '</div></section>';
const eEntryRow = (e) => {
  const n = e.q.en;
  return '<div class="tix"><div class="th"><img class="ev-th" src="assets/' + eEv().img + '" alt="" draggable="false"></div><div class="ct"><div class="sub"><button class="fx" data-act="einfo" data-k="en" aria-label="Entry ticket details">' + eEntryName() + ic('info', 20) + '</button><div class="vd">Rides and other paid activities are not included</div></div>'
    + '<div class="qp"><div class="step ' + (n ? '' : 'z') + '" data-act="noop"><button class="bi s" data-act="edec" data-k="en" ' + (n ? '' : 'disabled') + '>' + ic('minus', 20) + '</button><span>' + n + '</span><button class="bi s" data-act="einc" data-k="en" ' + (n >= EMAX ? 'disabled' : '') + '>' + ic('plus', 20) + '</button></div><div class="price"><div class="n">' + ic('sar', 16) + eEntry() + '</div><div class="d"><span>Per ticket</span></div></div></div></div></div>';
};
const eResellRow = (k, e) => {
  const r = ERESELL[k], on = e.q[k] > 0;
  return '<div class="tix"><div class="th"><img class="ev-th" src="assets/' + eEv().img + '" alt="" draggable="false"></div><div class="ct"><div class="sub"><button class="fx" data-act="einfo" data-k="en" aria-label="Resell ticket details">Entry only' + ic('info', 20) + '</button><div class="vd"><i class="ev-dot"></i>Resell list - ' + r.n + (r.n === 1 ? ' ticket' : ' tickets') + '</div></div>'
    + '<div class="qp"><button class="ev-buy ' + (on ? 'on' : '') + '" data-act="eresell" data-k="' + k + '" aria-pressed="' + on + '">' + (on ? 'Added' : 'Buy' + EI.chev) + '</button><div class="price"><div class="n">' + ic('sar', 16) + r.price + '</div><div class="d"><span>Per ticket</span></div></div></div></div></div>';
};
const eSummary = e => {
  const sar = n => '<span class="sar">' + ic('sar', 14) + n.toLocaleString('en') + '</span>', o = eOffer();
  const rows = CSK.filter(k => e.q[k]).map(k => '<div class="vs-r"><span>' + e.q[k] + ' × ' + CST[k].name + '</span>' + sar(e.q[k] * CST[k].price) + '</div>').concat(EKEYS.filter(k => e.q[k]).map(k => '<div class="vs-r"><span>' + e.q[k] + ' × ' + EP[k].t(o) + '</span>' + sar(e.q[k] * EP[k].price) + '</div>')
    .concat(e.q.en ? ['<div class="vs-r"><span>' + e.q.en + ' × ' + eEntryName(1) + '</span>' + sar(e.q.en * eEntry()) + '</div>'] : [])
    .concat(['r1', 'r2'].filter(k => e.q[k]).map(k => '<div class="vs-r"><span>Resell entry · ' + ERESELL[k].n + (ERESELL[k].n === 1 ? ' ticket' : ' tickets') + '</span>' + sar(ERESELL[k].price) + '</div>'))
    .concat(TNRK.filter(k => e.q[k]).map(k => '<div class="vs-r"><span>' + TNR[k].n + ' × ' + TNR[k].t + ' · Resell</span>' + sar(TNR[k].n * TNR[k].price) + '</div>'))).join('');
  const perks = o ? EKEYS.filter(k => e.q[k] && EP[k].gift).map(k => e.q[k] + ' × ' + EP[k].gift).join(' · ') : '';
  return '<div class="vsum' + (e.sumAnim ? ' enter' : '') + '"><div class="vs-h" role="button" tabindex="0" data-act="esum" aria-expanded="true" aria-label="Close order summary"><b>Order summary</b>' + ic('close', 20) + '</div><div class="vs-d">' + ic('cal', 16) + eDayLbl(e) + '</div>' + rows
    + (perks ? '<div class="vs-o"><span class="vs-k">Unlocked offer</span><span class="gift">' + ic('gift', 16) + perks + '</span></div>' : '')
    + '<div class="vs-t"><span>Total</span>' + sar(eTotal(e)) + '</div></div>';
};
function eBasket(e) {
  const pk = ePk(e), extra = e.q.en + e.q.r1 + e.q.r2 * 2, parts = [];
  if (eCs(e)) return csN(e) + (csN(e) === 1 ? ' ticket' : ' tickets');
  if (eTn(e)) return tnN(e) + (tnN(e) === 1 ? ' resell ticket' : ' resell tickets');
  if (pk) parts.push(pk + (pk === 1 ? ' package' : ' packages'));
  if (extra) parts.push(extra + (extra === 1 ? ' entry ticket' : ' entry tickets'));
  return parts.join(' + ');
}

SCREENS.etk = function () {
  const e = ee(), o = eOffer(), sel = eTotal(e) > 0, bands = EKEYS.filter(k => EP[k].kind === 'band'), cards = EKEYS.filter(k => EP[k].kind === 'card' && (eZone(e) || k !== 'sg'));
  const chips = ['1 ticket', 'Recommended', 'Type', 'Price'], cs = eCs(e);
  if (eTn(e) && !(e.rsView && tnOpen())) { if (rsx().stage !== 'out') return tnPrimary(e); if (!tnOpen()) return tnShut(e); }
  return '<div class="vq ev">' + hdr({ lead: 'back', two: 1, title: eEv(e).name, sub: eEv(e).range + ' · ' + eEv(e).venue })
    + '<div class="body pb" id="vbody">'
    + (eTn(e) ? '<div class="vsec vsec-d">Resell tickets</div><p class="ev-rsn">Fans are reselling these tickets. Each one is verified and added to your account after you pay. You can buy 1 listing per order.</p><div class="vlist ev-solo">' + TNRK.map(k => tnRow(k, e)).join('') + '</div>'
      : cs ? '<div class="vsec vsec-d">Choose your ticket</div><div class="vlist ev-solo">' + CSK.map(k => csRow(k, e)).join('') + '</div>' : (o && !cashOnly() ? '<div class="vtagwrap"><div class="vtagbox">' + ic('percent', 20) + '<span class="tick"><span class="tick-track"><span>Special prices + Free rides only in-app</span><span>Book &amp; save more with webook special prices</span><span>Package prices are ~20% cheaper than paying per ride</span><span>Special prices + Free rides only in-app</span></span></span></div></div>' : '')
    + '<div class="vsec vsec-d">When are you planning to go?</div>' + daySel(e.day, 'eday', 'edaytoggle')
    + '<div class="ev-chips">' + chips.map((c, i) => '<button class="ev-chip' + (i === 0 ? ' on' : '') + '" data-act="toast" data-m="' + c + '">' + (i === 1 ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4m0 0-3 3m3-3 3 3"/></svg>' : '') + c + '</button>').join('') + '</div>'
    + (cashOnly() ? '' : '<div class="vsec">Choose your package</div>'
    + eSec(VBAND_IC, 'Wrist band', 'Pick up from the venue counters', bands, e) + zig() + eSec(VCARD_IC, 'Digital tap &amp; play card', 'Ready in the app instantly', cards, e) + zig())
    + '<div class="vsec">Entry ticket only</div><div class="vlist ev-solo">' + eEntryRow(e) + '</div>')
    + '</div>'
    + (sel && e.sumOpen ? '<div class="vscrim' + (e.sumAnim ? ' enter' : '') + '" data-act="esum" aria-hidden="true"></div>' : '')
    + '<div class="dock tall">' + (sel && e.sumOpen ? eSummary(e) : '') + '<div class="acc' + (sel && e.sumOpen ? ' open' : '') + '" ' + (sel ? 'role="button" tabindex="0" data-act="esum" aria-expanded="' + !!e.sumOpen + '" aria-label="Order summary"' : '') + '>'
    + (sel ? (e.sumOpen ? '<span class="vbk">Order summary</span><span class="sp"></span><span class="tot">' + ic('chevD', 16) + '</span>' : '<span class="vbk">' + eBasket(e) + '</span><span class="sp"></span><span class="tot"><span class="sar">' + ic('sar', 16) + eTotal(e).toLocaleString('en') + '</span>' + ic('chevD', 16) + '</span>') : '<span class="sec">' + eDayLbl(e) + ' · Select your tickets</span>')
    + '</div>' + dockBtn('Next', 'enext', { dis: !sel }) + '</div></div>';
};

// venue and times shown on the event page. The times are samples except the Counter-Strike start and gates.
const EDP = {
  0: { place: 'Boulevard World', city: 'Riyadh, Saudi Arabia', tag: 'Things to do', times: [['door', 'Gates open', '6:00 PM'], ['clock', 'Last entry', '11:00 PM'], ['show', 'Closes', '12:00 AM']] },
  6: { place: 'Boulevard City', city: 'Riyadh, Saudi Arabia', tag: 'Things to do', times: [['door', 'Gates open', '4:00 PM'], ['clock', 'Last entry', '11:00 PM'], ['show', 'Closes', '12:00 AM']] },
  cs: { place: 'Esports World Cup Arena', city: 'Riyadh, Saudi Arabia', tag: 'Esports', times: [['door', 'Gates open', '2:30 PM'], ['clock', 'Last entry', '6:00 PM'], ['show', 'Showtime', '4:00 PM']] },
  tn: { place: 'The Warehouse', city: 'JAX District, Riyadh', tag: 'Concerts', times: [['door', 'Gates open', '8:00 PM'], ['show', 'Showtime', '9:00 PM'], ['clock', 'Ends', '12:00 AM']] },
};
const EDI = {
  door: eSvg('<path d="M5 4h14v16H5zM14 4v16"/>'), clock: eSvg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M4 4 2 6M20 4l2 2"/>'), show: eSvg('<path d="M3 6h18v12H3zM3 10h3v4H3M21 10h-3v4h3M12 6v12"/>'),
  pin: eSvg('<path d="M12 21s-7-6-7-11.5a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  park: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M9 17V7h4a3.200 3.200 0 0 1 0 6.400H9" fill="none" style="stroke:var(--bg-secondary)" stroke-width="2.500"/></svg>',
};
SCREENS.eedp = function () {
  const e = ee(), cs = eCs(), d = EDP[eZone()], o = eOffer();
  // Tribute Night: the Primary sale switch decides what is still on sale (low all tiers, high VIP gone, out none)
  const tnx = eTn(), st = tnx ? rsx().stage : 'out', over = !!eEv().soldOut && st === 'out';
  const row = (t, sub) => '<div class="ev-know"><div><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div></div>';
  const perk = (icon, t, sub, msg) => '<' + (msg ? 'button' : 'div') + ' class="ev-perk"' + (msg ? ' data-act="' + msg + '"' : '') + '>' + icon + '<span class="tx"><b>' + t + '</b><small>' + sub + '</small></span>' + (msg ? EI.chev : '') + '</' + (msg ? 'button' : 'div') + '>';
  const place = (icon, t, sub, msg) => '<button class="ev-place" data-act="toast" data-m="' + msg + '"><span class="ic">' + icon + '</span><span class="tx"><b>' + t + '</b><small>' + sub + '</small></span>' + EI.chev + '</button>';
  const tk = (tile, t, sub, price) => '<button class="ev-tk" data-act="ebook">' + tile + '<span class="tx"><b>' + t + '</b><small>' + sub + '</small></span><span class="sar">' + ic('sar', 14) + price.toLocaleString('en') + '</span></button>';
  // general sale over: the ticket types stay listed, marked sold out and not tappable
  const gone = (tier, t, sub) => '<div class="ev-tk is-out">' + eTile(false, tier) + '<span class="tx"><b>' + t + '</b><small>' + sub + '</small></span><span class="ev-out">Sold out</span></div>';
  // resale open: each tier shows its lowest resale price and how many fans' tickets are left
  const rs = over && tnx && tnOpen();
  const tnTier = (tier, t) => { const ks = TNRK.filter(k => TNR[k].tier === tier), n = ks.reduce((a, k) => a + TNR[k].n, 0); return tk(eTile(false, tier), t, 'Resell · ' + n + (n === 1 ? ' ticket left' : ' tickets left'), Math.min(...ks.map(k => TNR[k].price))); };
  const tnPrim = [tk(eTile(false, 'ga1'), 'General admission', st === 'high' ? 'Standing · Few left' : 'Standing', 250), st === 'high' ? gone('vip', 'VIP', 'Reserved table near the stage') : tk(eTile(false, 'vip'), 'VIP', 'Reserved table near the stage', 650)];
  const tickets = tnx && !over ? tnPrim : rs ? ['<p class="ev-p ev-rsnote">General sale is sold out. These tickets are listed by other fans.</p>', tnTier('ga1', 'GA1'), tnTier('prem', 'Premium'), tnTier('vip', 'VIP')] : over ? [gone('ga1', 'General admission', 'Standing'), gone('vip', 'VIP', 'Reserved table near the stage')] : cs ? CSK.map(k => tk(window.uTierTile ? uTierTile(k) : ordIc(false), CST[k].name, CST[k].sub, CST[k].price))
    : [tk(eTile(false), eEntryName(), 'Check-in only', eEntry())].concat(EKEYS.filter(k => eZone() || k !== 'sg').filter(() => !cashOnly()).map(k => tk(eTile(true), EP[k].t(o), '1 entry ticket · ' + EP[k].sub, EP[k].price)));
  return '<div class="ev-edp"><div class="ev-bar"><button class="ev-rb" data-act="eback" aria-label="Back">' + EI.back + '</button><span class="sp"></span><button class="ev-rb" data-act="toast" data-m="Saved to favourites" aria-label="Save">' + EI.heart + '</button><button class="ev-rb" data-act="toast" data-m="Share" aria-label="Share">' + EI.share + '</button></div>'
    + '<div class="body" style="padding:0 0 110px"><div class="ev-top"><img class="ev-amb" src="assets/' + eEv().img + '" alt="" aria-hidden="true"><div class="ev-media"><img src="assets/' + eEv().img + '" alt="' + eEv().name + '" draggable="false"><span class="ev-play">' + EI.play + '</span></div></div>'
    + '<div class="ev-pad"><div class="ev-tags"><span class="c">Event</span><span class="s">' + d.tag + '</span></div><h1 class="ev-h1">' + eEv().name + '</h1><p class="ev-sub">' + (cs ? eDayLbl(e) : eEv().range) + '</p>'
    + (over ? '' : '<div class="ev-perks">' + perk('<span class="crown otag"><img src="assets/offers-tag.webp" alt="" width="56" height="56" draggable="false"></span>', 'Save with eligible cards', 'See which cards qualify', 'ecards')
    + perk('<span class="crown"><img src="assets/wbk-plus.png" alt="" width="56" height="56" draggable="false"></span>', 'Available on WBK+', 'Skip queues, early access and more') + '</div>')
    + '<h3 class="ev-h3">The venue</h3>' + place(EDI.pin, d.place, d.city, 'Map opens here') + place(EDI.park, 'Free Parking', 'Based on capacity', 'Parking details open here')
    + '<h3 class="ev-h3">The essentials</h3><div class="ev-esrow">' + d.times.map(t => '<div class="ev-ess"><span>' + EDI[t[0]] + '</span><b>' + t[1] + '</b><small>' + t[2] + '</small></div>').join('') + '</div>'
    + '<h3 class="ev-h3">Tickets</h3>' + tickets.join('')
    + '<h3 class="ev-h3">About the event</h3><p class="ev-p">' + eEv().about + '</p>'
    + '<h3 class="ev-h3">Things you need to know</h3>' + (eZone() ? '' : row('Age Restriction 18+ Years', 'Identification will be required at the gate.')) + row('Photography allowed conditionally', 'No professional cameras and video recorders') + row('Bringing food &amp; drinks not allowed', '') + row('Animals not allowed', '')
    + '</div></div>'
    // Tribute Night: Book tickets, with the lowest price when there is one
    + (tnx ? (!over || rs ? '<div class="ev-book"><div class="ev-from ev-from2"><small>' + (over ? 'Resell from' : 'From') + '</small><b>' + ic('sar', 20) + (over ? Math.min(...TNRK.map(k => TNR[k].price)) : 250) + '</b></div><button class="ev-bookbtn" data-act="ebook">Book tickets</button></div></div>'
        : '<div class="ev-book ev-book--one"><button class="ev-bookbtn" data-act="ebook">Book tickets</button></div></div>')
      : '<div class="ev-book"><div class="ev-from"><small>From</small><b>' + ic('sar', 20) + (cs ? CST.ga1.price : eZone() ? 15 : 30) + '</b></div><button class="ev-bookbtn" data-act="ebook">Book</button></div></div>');
};
// "Save with eligible cards": the bank and card offers (sample offers and terms, from the user's design)
const ECARDS = [['ANB', 'offer-anb.png', '25% OFF, up to', 300], ['Mastercard', 'offer-mastercard.png', '15% OFF, up to', 75]];
SHEETS.ecards = function () {
  const terms = ['This offer is valid for a limited time only and may be subject to change without notice.', 'Offer requires a minimum purchase of $50.', 'Offer cannot be combined with any other discounts.', 'ANB reserves the rights to modify or cancel this offer at any time.'];
  return '<div class="drawer ecards"><div class="dh"><div><div class="h22">Card offers available</div><small>Save when you pay with an eligible card</small></div>' + bi('close', 'sheetx') + '</div><div class="db">'
    + ECARDS.map(c => '<section class="eco"><div class="eco-h"><img src="assets/' + c[1] + '" alt="" width="42" height="42" draggable="false"><div><span>' + c[0] + '</span><b>' + c[2] + ' SAR ' + c[3] + '</b></div></div><h4>Terms and conditions</h4><ol>' + terms.map(t => '<li>' + t + '</li>').join('') + '</ol></section>').join('')
    + '</div></div>';
};
// the event page header blurs once the page scrolls
document.addEventListener('scroll', ev => { const t = ev.target; if (t.matches && t.matches('.ev-edp > .body')) t.parentElement.classList.toggle('sc', t.scrollTop > 40); }, true);

SCREENS.ehome = function () {
  const stories = ['#2f6f58,#10281f', '#e9e2d0,#8a7a55', '#7a1f2a,#1a0f12', '#6a2c5c,#12121f', '#2c6b3f,#1f3d56', '#3b2f7a,#0d1a3a'];
  return '<div class="dsc-hdr"><div class="dsc-nav"><button class="wbk" data-act="vreload" aria-label="Restart the prototype">' + WBK_PINK + '</button><div class="dsc-act"><button class="cchip" data-act="tabtoast" data-m="Choose country"><span class="flag"></span><span>United Arab...</span></button><button class="avatar" data-act="profile" aria-label="Profile"></button></div></div></div>'
    + '<div class="body" style="padding-top:110px;padding-bottom:110px"><div class="stories">' + stories.map((g, i) => '<span class="story"><i style="background:var(--bg-inverse) url(assets/story-' + (i + 1) + '.png) center/cover"></i></span>').join('') + '</div>'
    + '<div style="padding:12px 20px;display:flex;flex-direction:column;gap:12px"><div class="search">' + ic('search', 20) + '<span>Search anything</span></div><div class="filters"><button class="fc">Today</button><button class="fc">This weekend</button><button class="fc">' + ic('cal', 16) + 'Calendar</button></div></div>'
    + '<button class="ev-hero" data-act="eedp" aria-label="Boulevard World. Open event"><img src="assets/ev-event.png" alt="" draggable="false"></button>'
    + '<img class="ev-tiles" src="assets/ev-tiles.png" alt="" draggable="false"></div>'
    + TABBAR('Discover');   // js/tabbar.js
};

// same sheet as the venue and card flows (pkv2): picture, name and price, offer, where to use, terms, quantity and buttons
// Counter-Strike ticket details: same sheet, with what the seat type includes
const CSINC = { entry: 'Event entry', stand: 'Standing area', seat: 'Zone closer to the stage', fan: 'Fan Zone access', hall: 'Esports Hall access', lounge: 'Premium lounge access', fast: 'Fast-track entry', meal: 'Meal combo', front: 'Zone in front of the stage', gift: 'Welcome pack' };
function csDetails() {
  const e = ee(), k = e.det, p = CST[k], dq = e.dq || 1;
  const inc = '<div class="dp pk-sec"><div class="h18">What’s included</div><div class="cs-inc">' + p.inc.map(i => '<div class="ev-inc"><span>' + ic('check', 16) + '</span><div><b>' + CSINC[i] + '</b></div></div>').join('') + '</div></div>';
  const rules = ['Valid only for this match on ' + eDay(e)[1] + '.', 'Gates open at 2:30 PM.', k === 'ga1' ? 'Standing area. No reserved seat.' : 'Your seat is set when you pay.', 'Show your ticket QR at the gate.'];
  return '<div class="drawer pri full pkv2 csd">' + pkHead().replace('Package details', 'Ticket details') + '<div class="db" style="flex:1"><div class="pk-hero"><img src="assets/view-cs-' + k + '.webp" alt="View from the ' + p.name + ' section" draggable="false"></div><p class="cs-view">View from the ' + p.name + ' section. For illustration only.</p>'
    + '<div class="dp pk-ttl"><div class="dtop"><div class="dtr"><div><div class="h22">' + p.name + '</div><div class="t13 sec" style="margin-top:4px">' + p.sub + '</div></div><div class="dpr"><span class="sar h22" style="gap:4px">' + ic('sar', 14) + p.price.toLocaleString('en') + '</span></div></div></div></div>'
    + inc + pkTnc(rules) + '</div>'
    + '<div class="ddock"><div class="dq"><div class="step"><button class="bi s" data-act="eddec" ' + (dq <= 1 ? 'disabled' : '') + '>' + ic('minus', 20) + '</button><span>' + dq + '</span><button class="bi s" data-act="edinc" ' + (dq >= EMAX ? 'disabled' : '') + '>' + ic('plus', 20) + '</button></div>'
    + '<div class="tt"><span class="t12 sec">Total</span><span class="sar t15" style="gap:2px">' + ic('sar', 12) + (dq * p.price).toLocaleString('en') + '</span></div></div>'
    + '<div class="btn-row"><button class="btn" data-act="edAdd">Add to cart</button><button class="btn cta" data-act="edBook">Book now' + ic('arrow', 20) + '</button></div></div></div>';
}
SHEETS.edetails = function () {
  const e = ee(), k = e.det, o = eOffer(), z = eZone(e), pk = k !== 'en', dq = e.dq || 1;
  const p = pk ? EP[k] : { t: () => eEntryName(), price: eEntry(), sub: 'Check-in only', inc: ['Entry to ' + eEv(e).name + ' on the day you choose.', 'Rides and other paid activities are not included.'] };
  const head = pk ? pkHead() : pkHead().replace('Package details', 'Ticket details');
  const offer = !pk || !o ? '' : p.kind === 'band' ? pkBandLine(dq * (k === 'u1' ? 1 : 2)) : FR(p.vid) ? pkBonusLine(dq * FR(p.vid)) : '';
  const rules = !pk ? p.inc : ['Includes 1 entry ticket to ' + eEv(e).name + ' on ' + eDay(e)[1] + '.', ...p.inc]
    .concat(z ? [] : [...(p.kind === 'band' && o ? [PK_REDEEM] : []), 'Valid only on the day you choose.', 'Only for you. Can’t be moved to another person or card.', 'Packages can’t be refunded or exchanged.']);
  return '<div class="drawer pri full pkv2">' + head + '<div class="db" style="flex:1"><div class="pk-hero">' + (pk ? vvideo(p) : '<img src="assets/' + eEv(e).img + '" alt="" draggable="false">') + '</div>'
    + '<div class="dp pk-ttl"><div class="dtop">' + (p.best ? vbest : '') + '<div class="dtr"><div><div class="h22">' + p.t(o) + '</div><div class="t13 sec" style="margin-top:4px">' + (pk ? '1 entry ticket · ' : '') + p.sub + '</div></div>'
    + '<div class="dpr"><span class="sar h22" style="gap:4px">' + ic('sar', 14) + p.price + '</span>' + (pk && o ? '<span class="wv"><em>Worth</em>' + ic('sar', 12) + p.worth + '</span>' : '') + '</div></div>' + offer + '</div></div>'
    + (pk && !z ? pkGames(true) : '')   // the ride pictures are Boulevard World rides
    + (!pk && !z ? eInfo() : pkTnc(rules)) + '</div>'
    + '<div class="ddock"><div class="dq"><div class="step"><button class="bi s" data-act="eddec" ' + (dq <= 1 ? 'disabled' : '') + '>' + ic('minus', 20) + '</button><span>' + dq + '</span><button class="bi s" data-act="edinc" ' + (dq >= EMAX ? 'disabled' : '') + '>' + ic('plus', 20) + '</button></div>'
    + '<div class="tt"><span class="t12 sec">Total</span><span class="sar t15" style="gap:2px">' + ic('sar', 12) + dq * p.price + '</span></div></div>'
    + '<div class="btn-row"><button class="btn" data-act="edAdd">Add to cart</button><button class="btn cta" data-act="edBook">Book now' + ic('arrow', 20) + '</button></div></div></div>';
};


// ---------- Confirm & Pay, processing, success ----------
// Entry tickets are check-in only. Digital card packages issue a card; wristband packages are collected at the venue.
// package lines get the purple tile with the rides icon, plain entry tickets the blue ticket tile (same tiles as the upgrade confirmation)
const eTile = (pk, tier) => tier && window.uTierTile ? uTierTile(tier) : pk ? '<span class="sm-tile uc-art prem" aria-hidden="true">' + ic('kRides', 24) + '</span>' : (window.uTierTile ? uTierTile('ga1') : ordIc(false));
const ePill = txt => '<span class="pill os-pill">' + ic('checkSm', 16) + txt + '</span>';
const eLines = e => {
  const o = eOffer(), L = [];
  CSK.filter(k => e.q[k]).forEach(k => L.push({ k, n: e.q[k], t: CST[k].name, sub: CST[k].sub, price: e.q[k] * CST[k].price, tier: k }));
  EKEYS.filter(k => e.q[k]).forEach(k => L.push({ k, n: e.q[k], t: EP[k].t(o), sub: '1 entry ticket · ' + EP[k].sub, gift: o ? EP[k].gift : '', price: e.q[k] * EP[k].price, pk: 1 }));
  if (e.q.en) L.push({ k: 'en', n: e.q.en, t: eEntryName(1), sub: 'Check-in only · Rides not included', price: e.q.en * eEntry() });
  TNRK.filter(k => e.q[k]).forEach(k => L.push({ k, n: TNR[k].n, t: TNR[k].t + ' · Resell', sub: 'Sold by a fan · ' + TNR[k].sub, price: TNR[k].n * TNR[k].price, tier: TNR[k].tier }));
  // Elissa: one line per ticket type, its seats under it
  if (eEl(e) && e.el && window.EBUY) { const by = {}; EBUY.tickets(e.el).forEach(t => { (by[t.type] = by[t.type] || []).push(t); });
    Object.keys(by).forEach(k => { const g = by[k]; L.push({ k, n: g.length, t: k, sub: !g[0].seat ? g[0].sub || '' : 'Block ' + g[0].section + ' · Row ' + g[0].row + ' · ' + (g.length === 1 ? 'Seat ' : 'Seats ') + g.map(t => t.seat).join(', '), price: Math.round(g.reduce((a, t) => a + t.price, 0) * (e.el.cost ? e.el.cost.sub / e.el.cost.total : 1) * 100) / 100 /* a resell list: the seller's price, the fee and VAT have their own lines */, tier: /VIP/.test(k) ? 'vip' : 'prem' }); });
    if (e.el.ehsan) L.push({ k: 'ehsan', n: 1, t: 'Ehsan donation', sub: 'Supports cancer patients', price: 5 }); }
  ['r1', 'r2'].filter(k => e.q[k]).forEach(k => L.push({ k, n: 1, t: 'Resell entry · ' + ERESELL[k].n + (ERESELL[k].n === 1 ? ' ticket' : ' tickets'), sub: 'Check-in only · Rides not included', price: ERESELL[k].price }));
  return L;
};
const eBand = e => EKEYS.filter(k => EP[k].kind === 'band' && e.q[k]);
const eCard = e => EKEYS.filter(k => EP[k].kind === 'card' && e.q[k]);
const eSave = e => eOffer() ? EKEYS.reduce((n, k) => n + e.q[k] * (EP[k].worth - EP[k].price), 0) : 0;
const eOrderHd = (e, label, cls) => '<div class="order ' + cls + '"><div class="tile"><img src="assets/' + eEv(e).img + '" alt="" draggable="false" style="display:block;width:100%;height:100%;border-radius:12px;object-fit:cover"></div><div class="meta"><div class="t12 sec">' + label + '</div><div class="h22">' + eEv(e).name + '</div><div class="t12 sec">' + eDayLbl(e) + ' · ' + eEv(e).time + '</div><div class="t12 sec">' + eEv(e).venue + '</div></div></div>';
const eLabel = e => (eCs(e) ? 'Match tickets' : eTn(e) ? 'Resell tickets' : eEl(e) ? elEv().label || 'Concert tickets' : 'Entry tickets');
// resale tickets (Elissa, bought from a fan): the buyer also paid a 10% service fee and 15% VAT (js/resale-lists.js cost), so the lines add up to the total
// webook credit used on Review and pay (js/review-pay.js) comes off the total
const eResaleFees = e => { if (!(eEl(e) && e.el)) return ''; const cr = e.el.credit ? '<div class="rrow"><span>webook credit</span><span>− ' + sarn(e.el.credit.toLocaleString('en'), 12) + '</span></div>' : ''; if (!e.el.resale) return cr;
  const c = e.el.cost, sub = eLines(e).reduce((a, l) => a + l.price, 0), fee = c ? c.fee : Math.round(sub * 10) / 100, vat = c ? c.vat : Math.round((eTotal(e) - sub - fee) * 100) / 100;
  const m = v => sarn(v.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), 12);
  return '<div class="rrow"><span>Service fee</span>' + m(fee) + '</div><div class="rrow"><span>VAT 15%</span>' + m(vat) + '</div>' + cr; };
const eReceipt = e => '<div class="receipt" style="margin-top:12px"><div class="in"><div class="rsec"><div class="h22">Invoice Summary</div><div class="t15 sec" style="margin-top:4px">Invoice Date: ' + String(TODAY0.getDate()).padStart(2, '0') + '/' + String(TODAY0.getMonth() + 1).padStart(2, '0') + '/' + TODAY0.getFullYear() + '</div>'
  + '<div style="margin-top:16px">' + eLines(e).map(l => '<div class="rrow"><span>' + (l.n > 1 ? l.n + ' × ' : '') + l.t + '</span>' + sarn(l.price.toLocaleString('en'), 12) + '</div>').join('') + eResaleFees(e) + '</div>'
  + '<div class="hr"></div><div class="rrow" style="font-size:17px;line-height:24px"><span>Total</span>' + sarn(eTotal(e).toLocaleString('en', { minimumFractionDigits: eTotal(e) % 1 ? 2 : 0, maximumFractionDigits: 2 }), 12) + '</div></div>'
  + '<div class="rsec"><button class="dl" data-act="toast" data-m="Invoice downloaded">' + ic('doc', 20) + 'Download Invoice</button></div>'
  + '<div class="rsec"><div class="t13 sec">Paid by: ' + (e.pm === 'apple' ? APPLE + ' Pay' : 'Card') + '</div><div class="t13 sec" style="margin-top:4px">You will also receive your invoice by email, please view and/or download it from your email.</div></div></div></div>';

SCREENS.etpay = function () {
  const e = ee(), tot = eTotal(e), sv = eSave(e);
  const row = l => '<div class="vco"><div class="cl-ic">' + eTile(l.pk, l.tier) + '</div><div class="cl-tx"><div>' + l.n + ' × ' + l.t + '</div><small>' + l.sub + '</small>' + (l.gift ? '<span class="cl-gift">' + ic('gift', 14) + (l.n > 1 ? l.n + ' × ' : '') + l.gift + '</span>' : '') + '</div><div class="cl-pr"><span class="sar">' + ic('sar', 14) + l.price.toLocaleString('en') + '</span></div></div>';
  return hdr({ lead: 'close', title: 'Confirm &amp; Pay' }) + '<div class="body" style="padding-bottom:150px">' + eOrderHd(e, eLabel(e), 'os-p')
    + zig() + '<div class="h22" style="padding:12px 24px 4px">Order summary</div><div class="vco-list">' + eLines(e).map(row).join('') + '</div>'
    + (sv > 0 ? '<div class="vco-save"><span class="tag l">' + ic('circleCheck', 16) + 'You save ' + sarn(sv, 10) + '</span></div>' : '')
    + (eBand(e).length ? '<div class="notice" style="margin:12px 20px 0"><div class="nb"><b>Collect your wristband</b><p>After you pay, show your order QR at a venue counter to collect your wristband.</p></div></div>' : '')
    + zig() + '<div class="vpm-wrap"><div class="h22">Payment method</div><p class="vpm-pay">You will pay ' + sarn(tot.toLocaleString('en'), 12) + '</p><div class="vpm" role="radiogroup" aria-label="Payment method">'
    + '<button class="vpm-b ' + (e.pm === 'apple' ? 'on' : '') + '" role="radio" aria-checked="' + (e.pm === 'apple') + '" data-act="epm" data-k="apple"><span class="vpm-ic ap">' + APPLE_PAY_MARK() + '</span><span class="vpm-l">Apple Pay</span><span class="vpm-r">' + (e.pm === 'apple' ? ic('check', 14) : '') + '</span></button>'
    + '<button class="vpm-b ' + (e.pm === 'card' ? 'on' : '') + '" role="radio" aria-checked="' + (e.pm === 'card') + '" data-act="epm" data-k="card"><span class="vpm-ic">' + ic('card24', 24) + '</span><span class="vpm-l">Debit or credit card</span><span class="vpm-r">' + (e.pm === 'card' ? ic('check', 14) : '') + '</span></button></div>'
    + '<div class="vpm-sec">' + ic('check', 14) + 'Safe 100% secured payment</div><div class="paylogos">' + PAYLOGOS.map(x => '<span class="pl">' + x + '</span>').join('') + '</div></div>'
    + zig() + '<div class="h22" style="padding:12px 24px 0">Important to know</div>'
    + '<button style="display:flex;gap:12px;padding:16px 24px;width:100%" data-act="eagree"><span class="chk" style="' + (e.agree ? '' : 'background:var(--bg-transparent-5);border:1px solid var(--border-secondary)') + '">' + (e.agree ? ic('check', 16) : '') + '</span><span><span style="display:block;font-size:17px;line-height:24px">Terms and Conditions</span><span class="t13 sec" style="display:block;margin-top:2px">By checking this box, I confirm that I agree to the <u class="vlink">Terms and Conditions</u>, including that ' + (eTn(e) ? 'resell tickets are valid only for this event and date, and become yours once webook moves them to your account' : eCs(e) ? 'tickets are valid only for this event and date' : pkgAt(eZone(e)) || eZone(e) ? 'entry tickets and ride packages are valid only on the selected day and are non-transferable' : 'entry tickets are valid only on the selected day, and each Play Pass is valid for 24 hours from its first scan, and are non-transferable') + '.</span></span></button></div>'
    + '<div class="dock solid"><button class="apbtn" data-act="epayNow" ' + (!e.agree ? 'disabled style="opacity:.4"' : '') + '>' + (e.pm === 'apple' ? '<span class="apin"><span class="apw">Pay with</span><img class="apimg" src="assets/apple-pay-black.png" alt="Apple Pay" width="55" height="22" draggable="false"></span>' : 'Pay ' + sarn(tot.toLocaleString('en'), 16)) + '</button></div>';
};

SCREENS.etproc = function () {
  return hdr({ lead: 'close' }) + '<div class="body"><div class="center-hd"><div class="spin"><svg viewBox="0 0 64 64" fill="none" stroke-width="5.33"><circle cx="32" cy="32" r="24" style="stroke:var(--bg-inverse)" stroke-opacity=".3"/><path d="M32 8a24 24 0 0 1 24 24" style="stroke:var(--bg-inverse)" stroke-linecap="round"/></svg></div><div class="h30">Confirming payment</div><div style="font-size:17px;line-height:24px" class="sec">We’re checking your payment status.</div></div></div>';
};

SCREENS.etfail = function () {
  const e = ee(), pill = '<span class="pill os-pill fail">Failed</span>';
  return hdr({ lead: 'close' }) + '<div class="body" style="padding-bottom:121px"><div class="center-hd"><div class="failic">' + WARN_TRI + '</div><div class="h30">Payment unsuccessful</div><div style="font-size:17px;line-height:24px" class="sec">We couldn’t take your payment. You haven’t been charged. Try again or use another payment method.</div></div>'
    + zig() + '<div class="h22" style="padding:12px 24px 16px">Your order</div>' + eOrderHd(e, eLabel(e), 'os-o')
    + eLines(e).map(l => '<div class="line os"><div class="ctn"><div>' + eTile(l.pk, l.tier) + '</div><div class="tx"><div>' + l.n + ' × ' + l.t + '</div><div>' + l.sub + '</div></div>' + pill + '</div></div>').join('') + '</div><div class="dock">' + dockBtn('Try again', 'eretry') + '</div>';
};

// Counter-Strike confirmation (both versions): an intro to ticket upgrades, not a link. It tells the buyer they can still
// move up a tier before the event, if tickets are left. Looks like the home upgrade hero (.hu: gold tickets, glow, sparks).
// Shows only while upgrades are on offer for the booking just paid for (the same check as the upgrade strip it replaced).
window.csUpIntro = () => {
  if (!(window.csUpOffer && csUpOffer())) return '';
  // the steps follow the real flow: the gold Ticket upgrades strip on the booking, the upgrade intro sheet, checkout
  const step = (n, t) => '<li><span class="cs-upi-n" aria-hidden="true">' + n + '</span><span>' + t + '</span></li>';
  return '<section class="cs-upi hu" aria-labelledby="csUpiT"><div class="hu-head"><span class="hu-spark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>'
    + '<span class="bc-upg-ic" aria-hidden="true"><img src="assets/ticket-upgrade-gold-sharp.png" alt="" width="80" height="80"></span>'
    + '<h2 class="bc-upg-t" id="csUpiT">Upgrade before the event</h2><p class="cs-upi-p">You can move to a higher tier, if tickets are available.</p></div>'
    + '<ol class="cs-upi-steps">' + step(1, 'Tap Ticket upgrades in Bookings') + step(2, 'Choose tickets and a higher tier')
    + step(3, 'Pay the price difference') + step(4, 'Get a new seat and QR') + '</ol></section>';
};
SCREENS.etdone = function () {
  if (window.csConfirm && window.confNew && confNew()) return csConfirm(ee());   // sidebar "Confirmation screen"
  const e = ee(), band = eBand(e).length > 0, card = eCard(e).length > 0, tix = eTix(e);
  const title = band || card ? 'Payment successful' : 'Your tickets are ready';
  const text = band ? 'Your order is paid for. Your entry ' + (tix === 1 ? 'ticket is' : 'tickets are') + ' ready. Pick up your wristband at the venue.'
    : card ? 'Your order is paid for. Your entry ' + (tix === 1 ? 'ticket and digital card are' : 'tickets and digital card are') + ' ready. Show the card QR at the ride entrance.'
    : eCs(e) || eTn(e) || eEl(e) ? 'Show your ticket QR at the gate to check in.'
    : 'Show your ticket QR at the gate to check in. Rides and other paid activities are not included.';
  const pill = l => l.pk ? (EP[l.k].kind === 'card' ? ePill('Card issued') : ePill('Collect at venue')) : ePill('Ticket ready');
  const cta = dockBtn('View tickets', 'etickets');
  return hdr({ lead: 'close' }) + '<div class="body" style="padding-bottom:150px"><div class="center-hd"><div class="okic">' + ic('okBig', 64) + '</div><div class="h30">' + title + '</div><div style="font-size:17px;line-height:24px" class="sec">' + text + '</div></div>'
    + zig() + '<div class="h22" style="padding:12px 24px 16px">Your order</div>' + eOrderHd(e, eLabel(e), 'os-o')
    + eLines(e).map(l => '<div class="line os"><div class="ctn"><div>' + eTile(l.pk, l.tier) + '</div><div class="tx"><div>' + l.n + ' × ' + l.t + '</div><div>' + (l.k === 'ehsan' ? l.sub : 'Valid on ' + eDay(e)[1] + ' only') + '</div>' + (l.gift ? '<div class="vgift">' + ic('gift', 16) + l.gift + '</div>' : '') + '</div>' + '</div></div>').join('')
    + '<div class="notice" style="margin-top:16px"><div class="nb"><b>' + eLabel(e) + '</b><p>Your ' + (tix === 1 ? 'ticket is' : 'tickets are') + ' in Bookings. Show the QR at the gate to check in.</p></div></div>'
    + (band ? '<div class="notice" style="margin-top:12px"><div class="nb"><b>Collect your wristband</b><p>Show your order QR at a venue counter to collect your wristband before your first ride.</p></div></div>' : '')
    + (eCs(e) ? csUpIntro() : '')   // after what to do at the gate, before the invoice
    + eReceipt(e) + '</div><div class="dock">' + cta + '</div>';
};

const eVk = k => (k === 'sg' ? 'g5' : k);   // the card is loaded with the venue's 5 games pack
function eToV(e, keys) { const v = vNew0(); v.zone = eZone(e); keys.forEach(k => (v.q[eVk(k)] = e.q[k])); v.day = e.day; v.pm = e.pm; return v; }
function ePay() {
  const o = OPT.pay, e = ee();
  if (o === 'cancel') { OPT.pay = 'ok'; syncOpts(); toast('Apple Pay cancelled', 'Nothing was charged.'); return; }
  if (o === 'offline') { OPT.pay = 'ok'; syncOpts(); toast('No internet', 'Your selection is saved. Try again when you are back online.', 'err'); return; }
  S.screen = 'etproc'; S.sheet = null; draw();
  setTimeout(() => {
    if (S.screen !== 'etproc') return;
    OPT.pay = 'ok'; syncOpts();
    if (o === 'declined') { S.screen = 'etfail'; draw(); return; }
    eApply(e); S.screen = 'etdone'; draw();
  }, 1600);
}
function eApply(e) {
  if (eCs(e) || eTn(e) || eEl(e)) { e.newCards = []; return; }   // seat tickets only: nothing to load on a card or collect
  const band = eBand(e), card = eCard(e);
  // every card package issues its own card (1 package = 1 ticket + 1 card); their numbers are kept on the order for the Bookings tab
  e.newCards = [];
  card.forEach(k => withZ(eZone(e), () => { vpSync(); for (let i = 0; i < e.q[k]; i++) { S.v = eToV(e, [k]); S.v.q[eVk(k)] = 1; vApplyCard(); const nc = S.cards[S.cards.length - 1]; if (k !== 'sg') nc.pk = { n: EP[k].vid, free: FR(EP[k].vid) }; e.newCards.push(nc.last4); } }));
  vpSync();   // package names follow the setup of the event on screen again
  S.v = eToV(e, [...band, ...card]);
  VORDER = band.length ? Object.assign(JSON.parse(JSON.stringify(eToV(e, band))), { dayLbl: vdayLbl(S.v) }) : null;
}

// every booking screen reads the setup (free rides, passes) of the event being booked
['eedp', 'etk', 'etpay', 'etfail', 'etdone'].forEach(n => { const f = SCREENS[n]; SCREENS[n] = function () { return eCs() || eEl() ? f() : withZ(eZone(), f); }; });
{ const f = SHEETS.edetails; SHEETS.edetails = function () { return eCs() ? csDetails() : withZ(eZone(), f); }; }

// ---------- actions ----------
const eHome = () => S.efrom === 'discover' || S.efrom === 'uhome' ? S.efrom : 'ehome';
const _vi = window.venueIntercept;
window.venueIntercept = function (a, el) {
  if (a === 'eedp' && !ESCREENS.includes(S.screen)) { S.efrom = S.screen === 'uhome' ? 'uhome' : 'discover'; const dz = el && el.dataset.z, z = dz === 'cs' || dz === 'tn' ? dz : +dz || 0; if (!S.e || eZone(S.e) !== z) { S.e = eNew(); S.e.zone = z; } S.screen = 'eedp'; S.sheet = null; draw(); return true; }
  if (a === 'eedp') S.efrom = S.screen === 'ehome' ? 'ehome' : S.efrom;
  if (a === 'vcalpick' && S.calFor === 'e') {
    const [y, m, d] = el.dataset.d.split('-').map(Number), off = Math.round((new Date(y, m - 1, d) - TODAY0) / 864e5);
    setDays(off); window.__dayScroll = 0; window.__dayPrevLeft = null; ee().day = 0; S.sheet = null; draw(); return true;
  }
  if (!ESCREENS.includes(S.screen) && S.sheet !== 'edetails') return _vi(a, el);
  const e = ee();
  switch (a) {
    case 'eedp': if (S.screen === 'ehome' && eZone(e)) S.e = eNew(); S.screen = 'eedp'; draw(); return true;
    case 'ecards': S.sheet = 'ecards'; draw(); return true;
    case 'enotify': e.notify = !e.notify; draw(); toast(e.notify ? 'Resell alert is on' : 'Resell alert is off', e.notify ? 'We’ll tell you if resell tickets appear.' : ''); return true;
    case 'ebook': e.rsView = false; S.screen = 'etk'; draw(); return true;
    case 'ersview': e.rsView = true; draw(); return true;
    case 'eback': S.screen = eHome(); draw(); return true;
    case 'back': case 'close':
      if (S.sheet) { S.sheet = null; draw(); return true; }
      if (S.screen === 'etpay') { S.screen = 'etk'; draw(); return true; }
      if (['etproc', 'etfail', 'etdone'].includes(S.screen)) { S.screen = eHome(); draw(); return true; }
      S.screen = S.screen === 'etk' ? 'eedp' : eHome(); draw(); return true;
    case 'eday': window.__dayScroll = document.querySelector('#dayRow')?.scrollLeft; e.day = +el.dataset.i; draw(); return true;
    case 'edaytoggle': S.calFor = 'e'; S.sheet = 'vcal'; draw(); return true;
    case 'einc': e.q[el.dataset.k] = Math.min(EMAX, e.q[el.dataset.k] + 1); vAnchored('einc', el.dataset.k); return true;
    case 'edec': e.q[el.dataset.k] = Math.max(0, e.q[el.dataset.k] - 1); vAnchored('edec', el.dataset.k); return true;
    case 'eresell': { const k = el.dataset.k, on = !e.q[k];   // one resell listing per order: picking another swaps it
      (TNR[k] ? TNRK : Object.keys(ERESELL)).forEach(x => { e.q[x] = 0; }); e.q[k] = on ? 1 : 0; vAnchored('eresell', k); return true; }
    case 'einfo': e.det = el.dataset.k; e.dq = Math.max(1, e.q[e.det] || 0); S.sheet = 'edetails'; draw(); return true;
    case 'edinc': e.dq = Math.min(EMAX, e.dq + 1); draw(); return true;
    case 'eddec': e.dq = Math.max(1, e.dq - 1); draw(); return true;
    case 'edAdd': e.q[e.det] = e.dq; S.sheet = null; draw(); return true;
    case 'edBook': e.q[e.det] = e.dq; S.screen = 'etpay'; S.sheet = null; draw(); return true;
    case 'esum': eToggleSummary(); return true;
    case 'enext': S.screen = 'etpay'; S.sheet = null; draw(); return true;
    case 'epm': e.pm = el.dataset.k; draw(); return true;
    case 'eagree': e.agree = !e.agree; draw(); return true;
    case 'epayNow': ePay(); return true;
    case 'eretry': S.screen = 'etpay'; draw(); return true;
    case 'ecollect': eApply(e); VFROMHOME = false; VFROMPROFILE = false; S.vstate = null; S.screen = 'vqr'; draw(); return true;
    case 'emycard': S.stack = []; S.screen = 'home'; S.sheet = null; S.draft = blank(); draw(); return true;
    case 'etickets': S.stack = [eHome()]; S.screen = 'profile'; S.sheet = null; draw(); return true;
  }
  return _vi(a, el);
};
function eToggleSummary(force) {
  const e = ee(), open = typeof force === 'boolean' ? force : !e.sumOpen;
  if (open === !!e.sumOpen || e.sumBusy) return;
  if (open) { e.sumOpen = true; e.sumAnim = true; draw(); e.sumAnim = false; return; }
  const p = document.querySelector('#screen .vsum'), s = document.querySelector('#screen .vscrim');
  if (!p) { e.sumOpen = false; draw(); return; }
  e.sumBusy = true; p.classList.add('leave'); if (s) s.classList.add('leave');
  setTimeout(() => { e.sumBusy = false; e.sumOpen = false; draw(); }, 180);
}

// ---------- sidebar, info card, offer switch ----------
const _cfi = currentFlowItem;
currentFlowItem = function () {
  if (eCs() && ESCREENS.includes(S.screen)) return S.screen === 'eedp' ? 'Counter-Strike · Event page' : S.screen === 'etk' ? 'Counter-Strike · Select tickets' : S.screen === 'etdone' ? 'Counter-Strike · Success' : 'Counter-Strike · Confirm & Pay';
  if (S.screen === 'ehome') return 'Event · WBK Home';
  if (S.screen === 'eedp') return 'Event · Event page';
  if (S.screen === 'etk') return 'Event · Select tickets';
  if (S.screen === 'etpay' || S.screen === 'etproc' || S.screen === 'etfail') return 'Event · Confirm & Pay';
  if (S.screen === 'etdone') return eBand(ee()).length ? 'Event · Success · Wristband package' : 'Event · Success · Tickets';
  return _cfi();
};
const eStart = fn => () => { S = fresh(); S.draft = blank(); S.v = vNew(); S.e = eNew(); setDays(0); fn(); draw(); };
FLOW_DESC['Event · WBK Home'] = 'The event banner opens the event page';
FLOW_DESC['Event · Event page'] = 'Details, then Book';
FLOW_DESC['Event · Select tickets'] = 'Packages with an entry ticket, or entry only';
FLOW_DESC['Event · Confirm & Pay'] = 'Order summary and Apple Pay';
FLOW_DESC['Event · Success · Tickets'] = 'Entry tickets and a digital card';
FLOW_DESC['Event · Success · Wristband package'] = 'Entry ticket, then collect the wristband';
FLOWS.push(['Event tickets + packages', [
  ['Event · WBK Home', eStart(() => { S.screen = 'ehome'; })],
  ['Event · Event page', eStart(() => { S.screen = 'eedp'; })],
  ['Event · Select tickets', eStart(() => { S.screen = 'etk'; })],
  ['Event · Confirm & Pay', eStart(() => { S.e.q.u2 = 1; S.e.q.en = 1; S.screen = 'etpay'; })],
  ['Event · Success · Tickets', eStart(() => { S.e.q.p10 = 1; S.e.q.en = 1; eApply(S.e); S.screen = 'etdone'; })],
  ['Event · Success · Wristband package', eStart(() => { S.e.q.u2 = 1; eApply(S.e); S.screen = 'etdone'; })],
]]);
PAGE_INFO['Counter-Strike · Event page'] = ['You are on', 'Event page', 'Tap Book to choose your ticket.'];
PAGE_INFO['Counter-Strike · Select tickets'] = ['You are on', 'Select tickets', 'GA1, Premium or VIP. The prices are the ones the upgrade offers use.'];
PAGE_INFO['Counter-Strike · Confirm & Pay'] = ['You are on', 'Confirm & Pay', 'Order summary and Apple Pay.'];
PAGE_INFO['Counter-Strike · Success'] = ['You are on', 'Payment successful', 'The new tickets appear in Bookings.'];
PAGE_INFO['Event · WBK Home'] = ['You are on', 'WBK Home', 'Tap the Boulevard World banner to open the event page.'];
PAGE_INFO['Event · Event page'] = ['You are on', 'Event page', 'Tap Book to choose tickets and packages.'];
PAGE_INFO['Event · Confirm & Pay'] = ['You are on', 'Confirm & Pay', 'Entry tickets and packages in one order. Pay with Apple Pay.'];
PAGE_INFO['Event · Success · Tickets'] = ['You are on', 'Payment successful', 'Entry tickets are ready. A card package also issues a digital card.'];
PAGE_INFO['Event · Success · Wristband package'] = ['You are on', 'Payment successful', 'Wristband packages are collected at the venue counter with the order QR.'];
PAGE_INFO['Event · Select tickets'] = ['You are on', 'Select tickets', 'An entry ticket is check-in only. A package adds one entry ticket and rides. Use the Package offer switch to compare.'];
Object.defineProperty(PAGE_INFO['Event · Select tickets'], 2, { get: () => 'An entry ticket is check-in only. A package adds one entry ticket and rides.' + (eZone() ? '' : ' Use the Package offer switch to compare.') });
STATE_INFO['Event · Select tickets'] = { act: 'Add a package or an entry ticket, then tap the total to see the order summary.' };

function syncOfferSw() {
  const sw = document.getElementById('offerSw'); if (!sw) return;
  const wrap = sw.closest('.in-sw-o'), show = ESCREENS.includes(S.screen) && !eZone();   // Wonder Garden has no offer to compare
  if (wrap) wrap.hidden = !show;
  sw.querySelectorAll('button').forEach(b => { const on = (b.dataset.po === 'on') === eOffer(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}
document.getElementById('offerSw')?.addEventListener('click', ev => {
  const b = ev.target.closest('button[data-po]'); if (!b) return;
  const on = b.dataset.po === 'on'; if (on === eOffer()) return;
  OPT.pkgoffer = on ? 'on' : 'off'; draw();
});
const _scs = syncCardSwitch;
syncCardSwitch = function () { _scs(); syncOfferSw(); };
syncFlows.last = null; renderFlows(); syncOfferSw();
