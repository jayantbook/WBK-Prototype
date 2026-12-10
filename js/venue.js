// Venue QR flow: scan the QR at the venue -> choose a day and a package -> pay in the app.
// Card packages (5 / 10 rides) end on a new digital card; Unlimited packages end on a wristband collected at the venue.
// Screens are registered into SCREENS / SHEETS from app.js; actions are handled in venueIntercept (called first by onAct).
const VP = {
  p5: { kind: 'card', vid: 5, title: '5 rides', sub: 'Value Deal', tail: 'Digital card', gift: '5 + 1 free Amazonia Awakens ride', perk: '+1 free Amazonia Awakens ride', price: 99, worth: 135, name: 'Value Deal', short: '5 rides', ltitle: 'Value deal (5 rides + 1 free ride)', lsub: 'Digital card · Use instantly', lgift: 'Free Amazonia Awakens ride' },
  p10: { kind: 'card', vid: 10, title: '10 rides', sub: 'Value Deal +', tail: 'Digital card', gift: '10 + 1 free Amazonia Awakens ride', perk: '+1 free Amazonia Awakens ride', price: 149, worth: 280, name: 'Value Deal +', short: '10 rides', best: 1, ltitle: 'Value deal + (10 rides + 1 free ride)', lsub: 'Digital card · Use instantly', lgift: 'Free Amazonia Awakens ride' },
  u1: { kind: 'band', vid: 5, title: 'Unlimited rides', sub: 'Regular queue', tail: 'Wristband', gift: '+1 min free Superfly ride', perk: '+1 min free Superfly ride', price: 199, worth: 249, name: 'Unlimited Rides (Regular queue)', short: 'Unlimited rides', ltitle: 'Unlimited rides (Regular queue)', lsub: 'Wristband · Pickup from venue', lgift: 'Free Superfly ride (1 min)' },
  u2: { kind: 'band', vid: 10, title: 'Unlimited rides +', sub: 'Fast track queue', tail: 'Wristband', gift: '+2 min free Superfly ride', perk: '+2 min free Superfly ride', price: 349, worth: 449, name: 'Unlimited Rides + (Fast track)', short: 'Unlimited rides +', best: 1, ltitle: 'Unlimited rides + (Fast track queue)', lsub: 'Wristband · Pickup from venue', lgift: 'Free Superfly ride (2 mins)' },
};
// Phase 7: skill games and activities are digital card passes too (same rules as rides, no free-ride offer)
const vPlain = (cat, vid, n, price, worth, best) => ({ kind: 'card', cat, vid, cnt: n, title: n + ' ' + PCAT[cat].many, sub: PCAT[cat].label, tail: 'Digital card', gift: '', perk: '', price, worth, name: n + ' ' + PCAT[cat].many, short: n + ' ' + PCAT[cat].many, best, ltitle: n + ' ' + PCAT[cat].many, lsub: PCAT[cat].label + ' ' + PASS_NAME, lgift: '' });
VP.g5 = vPlain('games', 5, 5, 75, 100); VP.g10 = vPlain('games', 10, 10, 120, 200, 1);
VP.a5 = vPlain('acts', 5, 3, 90, 120); VP.a10 = vPlain('acts', 10, 5, 140, 200, 1);
VP.p5.cat = VP.p10.cat = 'rides'; VP.p5.cnt = 5; VP.p10.cnt = 10;
const VKEYS = Object.keys(VP);
const vcat = k => VP[k].cat || 'rides';
// Phase III: card packages follow the event configuration (free rides on the 5 / 10 pack: none, 1 or 2)
function vpSync() {
  [5, 10].forEach(n => {
    const p = VP['p' + n], f = FR(n), plain = f === 0;
    p.sub = plain ? n + ' rides' : n === 10 ? 'Value Deal +' : 'Value Deal'; p.name = p.sub;
    p.gift = plain ? '' : n + ' + ' + freeTxt(f).replace('free ', 'free Amazonia Awakens ');
    p.perk = plain ? '' : '+' + freeTxt(f).replace('free ', 'free Amazonia Awakens ');
    p.price = plain ? (n === 10 ? 150 : 100) : (n === 10 ? 149 : 99); p.worth = plain ? (n === 10 ? 300 : 150) : (n === 10 ? 280 : 135);
    p.ltitle = pkName(n); p.lgift = plain ? '' : f > 1 ? f + ' free Amazonia Awakens rides' : 'Free Amazonia Awakens ride';
  });
}
vpSync();
const vperkFree = v => vsel(v).filter(k => VP[k].kind === 'card' && vcat(k) === 'rides').reduce((a, k) => a + v.q[k] * FR(VP[k].vid), 0);
const vMins = (k, n) => n * (k === 'u1' ? 1 : 2);
const VMAX = 6;
const vNew0 = () => ({ mode: 'qr', tab: 'pkg', cash: 0, day: 0, dayOpen: false, q: { p5: 0, p10: 0, g5: 0, g10: 0, a5: 0, a10: 0, u1: 0, u2: 0 }, pm: 'apple', agree: true, how: false, dq: 1, det: 'p10' });
const vNew = () => { setDays(0); return vNew0(); };
const vv = () => vfill(S.v || (S.v = vNew()));
const vZn = v => (v && v.mode === 'card' ? ZONES[v.zone || 0][0] : 'BLVD World');
const vArt = v => (v && v.mode === 'card' ? zoneArt(v.zone || 0) : 'assets/card-front.png');
const vsel = v => VKEYS.filter(k => v.q[k] > 0);
// orders coming from the event flow only know the old keys
const vfill = v => { VKEYS.forEach(k => { if (v.q && v.q[k] == null) v.q[k] = 0; }); return v; };
const vCash = v => v.cash > 0 && !vsel(v).length;
const vkind = v => (vsel(v).length ? VP[vsel(v)[0]].kind : null);
const vtotal = v => VKEYS.reduce((n, k) => n + v.q[k] * VP[k].price, 0) + (v.cash || 0);
const vworth = v => VKEYS.reduce((n, k) => n + v.q[k] * VP[k].worth, 0) + (v.cash || 0);
const vqty = v => VKEYS.reduce((n, k) => n + v.q[k], 0);
const vday = v => DAYS[v.day];
// Packages + Cash (zone of this purchase) is date-based: the summary names the visit day
const vPkg = v => pkgAt(v && v.mode === 'card' ? v.zone : 0);
const vdayLbl = v => (vPkg(v) ? `${vday(v)[0]}, ${vday(v)[1]}` : 'Starts on your first scan. Then 24 hours.');
const vbasket = v => vsel(v).map(k => `${v.q[k]} × ${VP[k].ltitle}`).join(' + ');
const vperkText = v => {
  const keys = vsel(v); if (!keys.length) return [];
  const cards = vperkFree(v);
  const mins = keys.filter(k => VP[k].kind === 'band').reduce((n, k) => n + v.q[k] * (k === 'u2' ? 2 : 1), 0);
  return [cards ? '+' + cards + ' Free Amazonia Awakens ' + (cards > 1 ? 'Rides' : 'Ride') : '', mins ? '+' + mins + ' min free Superfly ride' : ''].filter(Boolean);
};
// Card and wristband packages are ordered separately: adding one kind clears the other.
function vset(k, n) {
  const v = vv(), kind = VP[k].kind, other = VKEYS.filter(x => VP[x].kind !== kind && v.q[x] > 0);
  if (n > 0 && other.length) { other.forEach(x => (v.q[x] = 0)); setTimeout(() => toast('Package replaced', 'Only one kind of package per order.'), 0); }
  v.q[k] = Math.max(0, Math.min(VMAX, n));
}
const vvideo = (p, cls = '', thumb = false) => `<video class="${cls}" src="assets/video/${thumb ? 'thumb' : 'rides'}-${p.vid}.mp4" poster="assets/${p.vid === 5 ? 'iron-gwazi' : 'steel-vengeance'}.webp" autoplay muted loop playsinline preload="metadata"></video>`;
const vbest = '<span class="best"><svg viewBox="0 0 12 12"><path d="M6 .6l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 8.7 2.7 10.6l.8-3.7L.7 4.4 4.4 4z" fill="currentColor"/></svg>BEST VALUE</span>';

const vWhat = (k, v) => {
  const p = VP[k], d = vday(v)[1];
  return p.kind === 'card'
    ? `A new ${vZn(v)} digital card will be issued to you with ${p.vid} rides${FR(p.vid) ? ' + ' + freeTxt(FR(p.vid)) + ' (Amazonia Awakens)' : ''}. Show its QR at the venue. Your 24 hours start at your first scan. Entry ticket is not included.`
    : `Collect your wristband from the venue counter before your first ride. Show the order QR we send you after payment. It gives unlimited rides for 24 hours from your first scan, plus ${k === 'u1' ? 1 : 2} min Superfly ${k === 'u1' ? '“First Flight”' : '“Learn to Fly”'}. Entry ticket is not included.`;
};

// Package sheet pieces shared by both flows (offer, rides list, before you buy)
const pkOffer = (band, n) => '<div class="gift-hero"><div class="g-ic">' + ic('gift', 20) + '</div><div class="g-tx"><span class="g-k">' + (band ? 'Bonus Superfly' : 'Bonus ride · Included in package') + '</span><b>' + (band ? 'Superfly, ' + n + ' min' : 'Amazonia Awakens') + '</b>' + (band ? '<small>Scan your wristband QR to redeem the ride</small>' : '') + '</div><span class="g-plus">' + (band ? n + ' min' : '+' + n) + '</span></div>';
const pkBonusLine = n => '<div class="pk-bonus">' + ic('gift', 20) + '<span>Bonus: +' + n + ' Free Amazonia Awakens ' + (n === 1 ? 'Ride' : 'Rides') + '</span></div>';
// wristband bonus: the same one-line style as the free ride on the card packs; how to redeem it sits in the terms
const pkBandLine = n => '<div class="pk-bonus">' + ic('gift', 20) + '<span>Bonus: +' + n + ' min Free Superfly Ride</span></div>';
const PK_REDEEM = 'Scan your wristband QR to redeem the Superfly ride.';
const pkHead = () => '<div class="pkh"><div class="h18">Package details</div><button class="bi" data-act="sheetx" aria-label="Close">' + ic('close', 20) + '</button></div>';
const pkTnc = items => '<div class="dp pk-sec pk-last pk-tnc"><div class="h18">Terms and conditions</div><ul class="pk-rules">' + items.map(t => '<li>' + t + '</li>').join('') + '</ul></div>';
const PK_GAMES = [['Star Flyers', 'iron-gwazi'], ['Air maxx', 'steel-vengeance'], ['Amazonia Awakens', 'iron-gwazi'], ['Cable Cars', 'steel-vengeance']];
const pkGet = (d, q, dq, p, noDay) => {
  const day = noDay ? 'your selected day' : DAYS[d.day][1];
  const row = (t, s) => '<li><span class="ck">' + ic('check', 12) + '</span><span><b>' + t + '</b><small>' + s + '</small></span></li>';
  const rows = [row((q * dq) + ' rides', 'On any eligible ride or skill game')];
  if (FR(q)) { const b = FR(q) * dq; rows.push(row(b === 1 ? '1 bonus ride' : b + ' bonus rides', 'On Amazonia Awakens')); }
  rows.push(row(d.newCard ? 'Added to your new Tap &amp; Play card' : 'Added to your Tap &amp; Play card (**** ' + cur().last4 + ')', 'Right after payment. Show its QR at the venue.'), row('24 hours from your first scan', 'Passes you haven’t started last until the end of the season.'));
  return '<div class="vget"><div class="h18">What you get</div><ul class="vchecks">' + rows.join('') + '</ul><div class="vinfo2"><span class="vi-ic">' + ic('info', 20) + '</span><span><b>Entry ticket is separate</b><small>Buy an entry ticket to enter the venue.</small></span></div></div>';
};
const pkGames = (pk = isPkg()) => '<div class="dp pk-sec"><div class="h18">Where you can use your ' + (pk ? 'rides' : 'pass') + '</div><div class="pk-games">' + PK_GAMES.map(g => '<div class="pk-game"><div class="pk-gi" style="background-image:url(assets/' + g[1] + '.webp)"></div><span>' + g[0] + '</span></div>').join('') + '</div></div>';
const pkRules = items => '<div class="dp pk-sec pk-last"><div class="h18">Before you buy</div><ul class="pk-rules">' + items.map(t => '<li>' + t + '</li>').join('') + '</ul></div>';
// "What you get" on the package sheet: same check list as the cinematic flow
const vGet = (k, v) => {
  const p = VP[k], q = v.dq, d = vday(v)[1];
  const row = (t, s) => `<li><span class="ck">${ic('check', 12)}</span><span><b>${t}</b><small>${s}</small></span></li>`;
  const rows = p.kind === 'card'
    ? [row(`${p.cnt * q} ${PCAT[vcat(k)].many}`, 'Use them only on ' + PCAT[vcat(k)].many), ...(vcat(k) === 'rides' && FR(p.vid) ? [row(q * FR(p.vid) === 1 ? '1 bonus ride' : `${q * FR(p.vid)} bonus rides`, 'On Amazonia Awakens')] : []), row('Added to your Tap &amp; Play card', 'Right after payment. Show its QR at the venue.'), row('24 hours from your first scan', 'Passes you haven’t started last until the end of the season.')]
    : [row('Unlimited rides', `${p.sub}. All eligible rides for 24 hours.`), row(`${q * (k === 'u1' ? 1 : 2)} min Superfly`, 'Scan your wristband QR to redeem the ride.'), row(q === 1 ? 'Collect your wristband' : `Collect your ${q} wristbands`, 'After you pay, you get a QR code. Show it at a venue counter to collect your wristband.'), row('24 hours from your first scan', 'The clock starts when you first scan your wristband.')];
  return `<div class="vget"><div class="h18">What you get</div><ul class="vchecks">${rows.join('')}</ul><div class="vinfo2"><span class="vi-ic">${ic('info', 20)}</span><span><b>Entry ticket is separate</b><small>Buy an entry ticket to enter the venue.</small></span></div></div>`;
};

// Same check list for the whole basket on Confirm & Pay
const vGetCart = v => {
  if (vCash(v)) return `<div class="vget vget-pay"><div class="h22">What you get</div><ul class="vchecks">${[['SAR ' + (v.cash + bonusFor(v.cash)) + ' cash balance', bonusFor(v.cash) ? 'Includes SAR ' + bonusFor(v.cash) + ' bonus cash. Bonus expires today at ' + BXP + '.' : ''], ['Added to your new Tap &amp; Play card', 'Right after payment.'], ['Valid until 15 Dec', 'When BLVD World ends.']].map(r => `<li><span class="ck">${ic('check', 12)}</span><span><b>${r[0]}</b>${r[1] ? '<small>' + r[1] + '</small>' : ''}</span></li>`).join('')}</ul></div>`;
  const keys = vsel(v), band = vkind(v) === 'band';
  const row = (t, s) => `<li><span class="ck">${ic('check', 12)}</span><span><b>${t}</b><small>${s}</small></span></li>`;
  const n = keys.reduce((a, k) => a + v.q[k], 0), rides = keys.reduce((a, k) => a + v.q[k] * VP[k].vid, 0), mins = keys.reduce((a, k) => a + v.q[k] * (k === 'u1' ? 1 : 2), 0);
  if (isPkg()) {
    const d = vday(v)[1], only = s => row(`Valid only on ${d}`, s);
    const list = band
      ? [row('Unlimited rides', keys.map(k => VP[k].sub).join(' + ') + '. All eligible rides until 11:00 PM.'), row(`${mins} min Superfly`, 'Scan your wristband QR to redeem the ride.'), row(n === 1 ? 'Collect your wristband' : `Collect your ${n} wristbands`, 'After you pay, you get a QR code. Show it at a venue counter to collect your wristband.'), only('Until 11:00 PM.')]
      : [row(`${rides} rides`, 'On eligible rides'), ...(vperkFree(v) ? [row(vperkFree(v) === 1 ? '1 bonus ride' : `${vperkFree(v)} bonus rides`, 'On Amazonia Awakens')] : []), row('Added to your new Tap &amp; Play card', 'Right after payment. Show its QR at each ride.'), only('Until 11:00 PM. Unused rides expire.')].concat(v.cash > 0 ? [row(`SAR ${v.cash + bonusFor(v.cash)} cash balance`, bonusFor(v.cash) ? `Includes SAR ${bonusFor(v.cash)} bonus cash. Bonus expires today at ${BXP}.` : 'Pay for rides at the venue.')] : []);
    return `<div class="vget vget-pay"><div class="h22">What you get</div><ul class="vchecks">${list.join('')}</ul><div class="vinfo2"><span class="vi-ic">${ic('info', 20)}</span><span><b>Entry ticket is separate</b><small>Buy an entry ticket to enter the venue.</small></span></div></div>`;
  }
  const rows = band
    ? [row('Unlimited rides', keys.map(k => VP[k].sub).join(' + ') + '. All eligible rides for 24 hours.'), row(`${mins} min Superfly`, 'Scan your wristband QR to redeem the ride.'), row(n === 1 ? 'Collect your wristband' : `Collect your ${n} wristbands`, 'After you pay, you get a QR code. Show it at a venue counter to collect your wristband.'), row('24 hours from your first scan', 'The clock starts when you first scan your wristband.')]
    : [...PCATS.filter(c => keys.some(k => vcat(k) === c)).map(c => row(`${keys.filter(k => vcat(k) === c).reduce((a, k) => a + v.q[k] * VP[k].cnt, 0)} ${PCAT[c].many}`, 'Use them only on ' + PCAT[c].many)), ...(vperkFree(v) ? [row(vperkFree(v) === 1 ? '1 bonus ride' : `${vperkFree(v)} bonus rides`, 'On Amazonia Awakens')] : []), row('Added to your new Tap &amp; Play card', 'Right after payment. Show its QR at the venue.'), row('24 hours from your first scan', 'The clock starts when you scan at the venue. Passes you haven’t started last until the end of the season.')].concat(v.cash > 0 ? [row(`SAR ${v.cash + bonusFor(v.cash)} cash balance`, bonusFor(v.cash) ? `Includes SAR ${bonusFor(v.cash)} bonus cash. Bonus expires today at ${BXP}.` : 'Pay for rides at the venue.')] : []);
  return `<div class="vget vget-pay"><div class="h22">What you get</div><ul class="vchecks">${rows.join('')}</ul><div class="vinfo2"><span class="vi-ic">${ic('info', 20)}</span><span><b>Entry ticket is separate</b><small>Buy an entry ticket to enter the venue.</small></span></div></div>`;
};

// ---------- screens ----------
const vNm = k => (VP[k].kind === 'band' ? VP[k].title : VP[k].sub);
const vCurName = v => (vkind(v) === 'band' ? 'Unlimited rides' : vdMode() ? 'Value Deal' : 'Ride package');
const VPACK = k => {
  const v = vv(), p = VP[k], n = v.q[k], tot = vqty(v);
  const cashLock = vtab(v) === 'cash' && vqty(v) === 0, lock = cashLock, other = cashLock ? 'cash' : vkind(v) === 'card' ? (vdMode() ? 'Value Deal' : 'ride packages') : 'Unlimited rides', why = `Can’t combine with ${other}. Remove it to choose this one.`;
  const v2 = true, why2 = cashLock ? `Can’t be added to a cash order.` : vkind(v) === 'band' ? `Can’t be added to a wristband order.` : `Can’t be added to a digital card order.`;
  if (lock && v2) return `<div class="tix" data-act="vinfo" data-k="${k}" role="button" tabindex="0" aria-label="${p.title} package details"><div class="th">${vvideo(p, '', true)}</div>
    <div class="ct">${p.best ? vbest : ''}
      <div class="sub"><button class="fx" data-act="vinfo" data-k="${k}" aria-label="Package details">${p.ltitle}${ic('info', 20)}</button>
        <div class="vd">${p.lsub}</div>
        ${p.lgift ? '<span class="gift">' + ic('gift', 16) + p.lgift + '</span>' : ''}
        <button class="vno vno2 vno-b" data-act="vlockwhy" data-k="${k}">${ic('info', 16)}<span>${why2} <u>Why?</u></span></button></div>
      <div class="qp"><div class="step z vlk-step" data-act="vlockwhy" data-k="${k}" role="button" aria-disabled="true"><button class="bi s" disabled aria-hidden="true">${ic('minus', 20)}</button><span>0</span><button class="bi s" disabled aria-hidden="true" aria-label="Add ${p.title}. Unavailable, tap to see why">${ic('plus', 20)}</button></div>
        <div class="price"><div class="n">${ic('sar', 16)}${p.price}</div><div class="d"><em>Worth</em>${ic('sar', 8)}<span>${p.worth}</span></div></div></div></div></div>`;
  if (lock) return `<div class="tix locked" data-act="toast" data-m="Can’t combine with ${other}" data-s="Remove it to choose this one." data-tone="err" role="button" aria-disabled="true" aria-label="${p.title} unavailable. ${why}"><div class="th">${vvideo(p, '', true)}</div>
    <div class="ct">${p.best ? vbest : ''}<div class="sub"><span class="fx">${p.ltitle}</span><div class="vd">${p.lsub}</div><span class="vno">${ic('info', 16)}${why}</span></div>
      <div class="qp"><div class="step z"><button class="bi s" disabled aria-hidden="true">${ic('minus', 20)}</button><span>0</span><button class="bi s" disabled aria-hidden="true">${ic('plus', 20)}</button></div>
        <div class="price"><div class="n">${ic('sar', 16)}${p.price}</div><div class="d"><em>Worth</em>${ic('sar', 8)}<span>${p.worth}</span></div></div></div></div></div>`;
  return `<div class="tix" data-act="vinfo" data-k="${k}" role="button" tabindex="0" aria-label="${p.title} package details"><div class="th">${vvideo(p, '', true)}</div>
    <div class="ct">${p.best ? vbest : ''}
      <div class="sub"><button class="fx" data-act="vinfo" data-k="${k}" aria-label="Package details">${p.ltitle}${ic('info', 20)}</button>
        <div class="vd">${p.lsub}</div>
        ${p.lgift ? '<span class="gift">' + ic('gift', 16) + p.lgift + '</span>' : ''}</div>
      <div class="qp"><div class="step ${n ? '' : 'z'}" data-act="noop"><button class="bi s" data-act="vdec" data-k="${k}" ${n ? '' : 'disabled'}>${ic('minus', 20)}</button><span>${n}</span><button class="bi s" data-act="vinc" data-k="${k}" ${tot >= VMAX && VP[k].kind === vkind(v) ? 'disabled' : ''}>${ic('plus', 20)}</button></div>
        <div class="price"><div class="n">${ic('sar', 16)}${p.price}</div><div class="d"><em>Worth</em>${ic('sar', 8)}<span>${p.worth}</span></div></div></div></div></div>`;
};

// Landing page: no wristband / card choice. One list of packages, each says how you get it. Only Packages vs Cash is a switch.
// FAQs at the bottom of every landing page. Questions are built from the zone's card setup:
// cash-only or full, with / without bonus cash, free rides on the 5 / 10 pack, new card (no wristband) or venue QR.
const vFaqGroups = v => {
  const nc = v.mode === 'card', cashZone = cashOnly(), bonus = bonusOn(), f5 = FR(5), f10 = FR(10), free = f5 || f10;
  const zone = vZn(v), cashSide = cashZone || vtab(v) === 'cash';
  const tiers = BTIERS.map(n => 'SAR ' + n + ' gives SAR ' + bonusFor(n)).join(', ');
  const pkgs = (isPkg() ? 'Value deals: ' : 'Rides, skill games and activities. Rides: ') + VP.p5.title + ' for SAR ' + VP.p5.price + (f5 ? ' (+' + freeTxt(f5) + ')' : '') + ' and ' + VP.p10.title + ' for SAR ' + VP.p10.price + (f10 ? ' (+' + freeTxt(f10) + ')' : '') + '.';
  const G = [];
  // about the card
  G.push(['About your card', [
    ['What is a Tap & Play card?', 'A digital card in the app for ' + zone + '. It holds your cash balance' + (cashZone ? '.' : ' and rides.')],
    ...(cashZone ? [] : nc ? [['Will I get a new card?', 'Yes. A new ' + zone + ' digital card is issued to you right after payment. You can hold up to 3 cards per zone.']] : [['Do I get a new card with every purchase?', 'A digital card package or cash creates a new card. A wristband is collected at the venue instead.']]),
    ['Is the entry ticket included?', 'No. Entry tickets are sold separately. Rides and cash are only for use inside the park.']]]);
  if (!cashZone) {
    // packages
    G.push(['Packages', isPkg() ? [
      ['What do I get with a package?', pkgs],
      ['Do my rides expire?', 'Yes. Rides work only on the visit date you choose, until 11:00 PM. Unused rides expire.'],
      ...(free ? [['Are free rides different?', 'No. Free rides are added with the package, counted in your rides balance and expire the same day.']] : []),
      ['Can I buy for another day?', 'Yes. Pick your visit date at the top. Your package is valid only on that day.'],
      ['How many packages can I buy?', 'Up to ' + VMAX + ' packages in one order.']] : [
      ['What do I get with a package?', pkgs],
      ['When does my pass start?', 'On your first scan at the venue. You then have 24 hours to use it. A pass you haven’t started is valid until the end of the season.'],
      ...(free ? [['Are free rides different?', 'No. Free rides are added with the pass, counted in it and expire with it.']] : []),
      ['Can I use rides, skill games and activities together?', 'Yes. Each kind is its own pass. You can have one pass of each kind running at the same time. The one you already started is used first.'],
      ['How many packages can I buy?', 'Up to ' + VMAX + ' packages in one order.']]]);
    // wristband (not offered when adding a card inside the app)
    if (!nc) G.push(['Wristband', [
      ['What’s the difference between a wristband and a digital card?', 'A wristband gives unlimited rides for ' + (isPkg() ? 'your day' : '24 hours') + ' and is collected at the venue counters. A digital card is ready in the app instantly and you show its QR at each ride.'],
      ['What do Unlimited rides include?', 'Unlimited rides ' + (isPkg() ? 'until 11:00 PM on your visit date' : 'for 24 hours from your first scan') + '. Unlimited rides + also gets you in the fast track queue. Both include free Superfly minutes.'],
      ['How do I collect my wristband?', 'After paying, show your order QR at any venue counter and staff will put the wristband on you.']]]);
  }
  // cash
  G.push(['Cash', [
    ['How does cash work?', 'Add cash to your digital card. Your balance stays on the card until the event ends.'],
    ...(bonus ? [
      ['What is bonus cash?', 'Top up exactly SAR ' + BTIERS.join(', SAR ') + ' and get extra cash on top (' + tiers + ').'],
      ['Does bonus cash expire?', 'Yes. Bonus cash expires today at ' + BXP + '. Unused bonus cash is removed from your balance.'],
      ['What if I add a different amount?', 'You can add any amount (up to the card limit), but there is no bonus on it.']]
      : [['Can I add any amount?', 'Yes. Enter any amount up to the card limit of SAR ' + LIM() + '. There is no bonus cash in ' + zone + '.']]),
    ['Does my cash expire?', 'Your own cash is valid until 15 Dec, when the event ends.'],
    ['What is the most cash a card can hold?', 'SAR ' + LIM() + (bonus ? ', including bonus cash' : '') + '. If your balance is close to the limit, you can add only up to the remaining amount.'],
    ['Can I get a refund?', 'No. Cash' + (bonus ? ' and bonus cash' : '') + ' can’t be refunded or withdrawn.'],
    ...(cashZone ? [] : [['Can I buy a package and add cash together?', 'Not in one order. Choose packages or cash, then make a second purchase for the other.']])]]);
  // open with what the buyer is looking at
  // the Add rides package page only answers package questions
  if (v.pkgOnly) return G.filter(g => g[0] === 'Packages');
  if (cashSide && !cashZone) G.sort((x, y) => (y[0] === 'Cash') - (x[0] === 'Cash') || 0);
  return G;
};
// the 4 questions that matter most for what the buyer is looking at; the rest live in the "See all" sheet
const vFaqTop = v => {
  const nc = v.mode === 'card', cashZone = cashOnly(), cashSide = cashZone || vtab(v) === 'cash';
  const all = vFaqGroups(v).flatMap(g => g[1]);
  if (all.length < 7) return all;   // a short list shows in full, no "See all" sheet
  const want = cashSide
    ? ['How does cash work?', bonusOn() ? 'What is bonus cash?' : 'Can I add any amount?', 'Does my cash expire?', 'Can I get a refund?']
    : isPkg() ? ['What do I get with a package?', 'Do my rides expire?', (nc ? 'Can I buy for another day?' : 'What’s the difference between a wristband and a digital card?'), 'Is the entry ticket included?']
    : ['What do I get with a package?', 'When does my pass start?', (nc ? 'Can I use rides, skill games and activities together?' : 'What’s the difference between a wristband and a digital card?'), 'Is the entry ticket included?'];
  const top = want.map(t => all.find(q => q[0] === t)).filter(Boolean);
  all.forEach(q => { if (top.length < 4 && !top.includes(q)) top.push(q); });
  return top.slice(0, 4);
};
// FAQ context for the in-app "Add rides package" page: the user's own card and zone, package side
const vFaqCtx = () => Object.assign({}, vv(), { mode: 'card', zone: S.draft && S.draft.zone != null ? S.draft.zone : (cur() ? cur().zone : 0), tab: 'pkg', cash: 0, lt: 'card', pkgOnly: true });
const vFaq = v => {
  const open = S.vfaq;
  return '<div class="zig vfaq-zig"><i></i></div><section class="vfaq"><div class="vfaq-h">FAQs</div>' + vFaqTop(v).map((q, i) => '<div class="vfaq-i' + (open === i ? ' open' : '') + '"><button class="vfaq-q" data-act="vfaq" data-i="' + i + '" aria-expanded="' + (open === i) + '"><span>' + q[0] + '</span>' + ic('chevD', 20) + '</button>' + (open === i ? '<p class="vfaq-a">' + q[1] + '</p>' : '') + '</div>').join('')
    + (vFaqGroups(v).flatMap(g => g[1]).length < 7 ? '' : '<button class="vfaq-all" data-act="vfaqall">See all FAQs' + ic('chevR', 16) + '</button>') + '</section>';
};
SHEETS.vfaqall = function () {
  const v = S.screen === 'rides' ? vFaqCtx() : vv();
  return '<div class="drawer pri vcs vfs"><div class="dh"><div class="h22">FAQs</div>' + bi('close', 'sheetx') + '</div><div class="db">'
    + vFaqGroups(v).map(g => '<div class="vfaq-g">' + g[0] + '</div>' + g[1].map(q => '<details class="vfs-i"><summary><span>' + q[0] + '</span>' + ic('chevD', 20) + '</summary><p>' + q[1] + '</p></details>').join('')).join('')
    + '</div></div>';
};
const vLand3 = (v, nc) => {
  const t = vtab(v), keys = VKEYS.filter(k => (!nc || VP[k].kind === 'card') && (!isPkg() || vcat(k) === 'rides'));
  const sw = cashOnly() ? '' : '<div class="vsw-w vl3-sw"><div class="vsw-t" id="vswT">What would you like to add?</div><div class="seg vsw" aria-labelledby="vswT" role="tablist"><button class="' + (t === 'pkg' ? 'on' : '') + '" role="tab" aria-selected="' + (t === 'pkg') + '" data-act="vtab3" data-k="pkg">Packages</button><button class="' + (t === 'cash' ? 'on' : '') + '" role="tab" aria-selected="' + (t === 'cash') + '" data-act="vtab3" data-k="cash">Add cash</button></div></div>';
  if (t === 'cash') return sw;
  // Packages + Cash: the visit date comes first (a day strip for a new card, a row with Change on the venue QR page)
  const date = !isPkg() ? '' : nc ? '<div class="vsec vsec-d">Which day will you visit?</div>' + daySel(v.day, 'vday', 'vdaytoggle') : '<div class="vdate"><span class="vd-ic">' + ic('cal', 24) + '</span><div class="vd-tx"><small>Visit date</small><b>' + vdayLbl(v) + '</b></div><button class="vd-ch" data-act="vdaytoggle">Change</button></div>';
  const grp = c => { const ks = keys.filter(k => vcat(k) === c).sort((x, y) => VP[y].price - VP[x].price); return ks.map(VPACK).join(''); };   // one flat list: no Rides / Skill games / Activities headings
  const lead = nc ? 'Ready in your app in seconds. A new digital card is issued, tap its QR at each ride.' : 'Pick a package. Digital cards are ready in the app instantly, wristbands are collected at the venue.';
  // filter chips below the Packages / Add cash switch: All, Rides, Activities, Skill games (only the kinds that have packages)
  const have = c => keys.some(k => vcat(k) === c), kinds = ['rides', 'acts', 'games'].filter(have), cur = kinds.includes(S.vflt) ? S.vflt : 'all';
  const chips = kinds.length > 1 ? '<div class="vflt" role="tablist" aria-label="Filter packages">' + [['all', 'All']].concat(kinds.map(c => [c, PCAT[c].label])).map(([k, l]) => '<button class="' + (cur === k ? 'on' : '') + '" role="tab" aria-selected="' + (cur === k) + '" data-act="vflt" data-k="' + k + '">' + l + '</button>').join('') + '</div>' : '';
  return sw + date + chips + '<section class="vgs vl2"><div class="vlist">' + PCATS.filter(c => cur === 'all' || c === cur).map(grp).join('') + '</div></section>';
};
// which half of the digital card section is open: Value deals (packages) or cash
const vtab = v => (cashOnly() || v.cash > 0 || v.tab === 'cash' ? 'cash' : 'pkg');
const vSummary = (v, perks) => {
  const sar = n => '<span class="sar">' + ic('sar', 14) + n + '</span>';
  const rows = vsel(v).map(k => '<div class="vs-r"><span>' + v.q[k] + ' × ' + VP[k].ltitle + '</span>' + sar(v.q[k] * VP[k].price) + '</div>').join('')
    + (v.cash > 0 ? '<div class="vs-r"><span>Cash balance</span>' + sar(v.cash) + '</div>' : '') + (bonusFor(v.cash) ? '<div class="vs-r"><span>Bonus cash · expires today</span><span class="bnv">+' + sar(bonusFor(v.cash)) + '</span></div>' : '');
  return '<div class="vsum' + (v.sumAnim ? ' enter' : '') + '"><div class="vs-h" role="button" tabindex="0" data-act="vsum" aria-expanded="true" aria-label="Close order summary"><b>Order summary</b>' + ic('close', 20) + '</div><div class="vs-d">' + (vPkg(v) ? ic('cal', 16) : CLOCK16) + vdayLbl(v) + '</div>' + rows
    + (perks.length ? '<div class="vs-o"><span class="vs-k">Unlocked offer</span><span class="gift">' + ic('gift', 16) + perks.join(' · ') + '</span></div>' : '')
    + '<div class="vs-t"><span>Total</span>' + sar(vtotal(v)) + '</div></div>';
};
const HERO = ['hero-blvdworld.png', 'hero-flower.png', 'hero-night.png', 'hero-mystery.png', 'hero-nights.png', 'hero-street.png', 'hero-wonder.png'];
SCREENS.vq = function () {
  const v = vv(), nc = v.mode === 'card', sel = vqty(v) > 0 || v.cash > 0, kind = vkind(v);
  const perks = vperkText(v);
  const steps = [['Buy your package in the app'], ['Get your card instantly, or pick up your wrist band'], ['Tap &amp; ride. Your free rides are already on it']];
  const zi = nc ? (v.zone || 0) : 0, zn = ZONES[zi][0], logo = 'blvd-logo.svg';
  return `<div class="vq vz${zi}">${hdr({ lead: 'back', two: 1, title: nc ? 'New Tap &amp; Play card' : isPkg() ? 'Select your package' : 'Select your Play Pass', sub: nc ? zn : 'BLVD World · App-only offer' })}
  <div class="body pb" id="vbody">
    <img class="vheroimg" src="assets/${HERO[zi]}" alt="" draggable="false">
    <div class="vtop"><div class="vzlbl">${zn}</div>
      <h1 class="vh1">${isPkg() ? 'Buy here. Ride more.' : 'Buy here. Play more.'}</h1>
</div>
    ${cashOnly() && !bonusOn() ? '' : cashOnly() ? `<div class="vtagwrap"><div class="vtagbox">${ic('percent', 20)}<span class="tick"><span class="tick-track"><span>Top up in the app, skip the counter queue</span><span>${bonusOn() ? 'Bonus cash on select top-ups' : 'Add cash to your card in a few taps'}</span><span>Top up in the app, skip the counter queue</span></span></span></div></div>` : `<div class="vtagwrap"><div class="vtagbox">${ic('percent', 20)}<span class="tick"><span class="tick-track"><span>${FR(5) || FR(10) ? 'Special prices + Free rides only in-app' : 'Special prices only in-app'}</span><span>Book &amp; save more with webook special prices</span><span>Packages cost less than paying ride by ride.</span><span>${FR(5) || FR(10) ? 'Special prices + Free rides only in-app' : 'Special prices only in-app'}</span></span></span></div></div>`}
    ${cashOnly() ? '' : vLand3(v, nc)}
    ${(cashOnly() || vtab(v) === 'cash') ? `<div class="vpr"><div class="vpr-sh">Select an amount</div>
      ${vqty(v) === 0 && (v.cash === 0 || cashPresets().includes(v.cash)) ? vCashChips(v) : ''}
      ${vqty(v) === 0 && (v.cash === 0 || cashPresets().includes(v.cash)) ? '' : v.cash > 0 ? `<div class="vpr-sel2"><div class="vpr-cash"><span class="l">Cash</span><b>${ic('sar', 16)}${v.cash}</b><button class="vpr-pen" data-act="vcashopen" aria-label="Edit cash amount">${ic('pencil', 20)}</button></div><button class="vpr-clr" data-act="vcashclear">Clear</button></div>` : (vqty(v) > 0 ? (`<button class="vpr-b vpr-lk" data-act="vlockwhy" data-k="cash" aria-label="Add cash unavailable. Tap to see why"><span>Add cash</span></button>`)   : `<button class="vpr-b" data-act="vcashopen"><span>Enter amount</span></button>`)}<p class="vpr-note">${vqty(v) > 0 ? 'Cash can’t be added with a package. Remove the package to add cash.' : ''}</p>${vGtk(false) ? '<div class="zig vfaq-zig vgtk-zig"><i></i></div>' + vGtk(false) : ''}</div>` : ''}
  ${cashOnly() || vtab(v) === 'cash' ? '' : vGtkPkg(v)}
  </div>
  ${sel && S.v.sumOpen && (vqty(v) > 0 || v.cash > 0) ? '<div class="vscrim' + (S.v.sumAnim ? ' enter' : '') + '" data-act="vsum" aria-hidden="true"></div>' : ''}
  <div class="dock tall${cashOnly() && !bonusOn() ? ' plainc' : ''}">${sel && S.v.sumOpen && (vqty(v) > 0 || v.cash > 0) ? vSummary(v, perks) : ''}<div class="acc ${perks.length && !(sel && S.v.sumOpen) ? 'has-perk' : ''}${sel && S.v.sumOpen ? ' open' : ''}" ${sel ? 'role="button" tabindex="0" data-act="vsum" aria-expanded="' + !!S.v.sumOpen + '" aria-label="Order summary"' : ''}>${sel ? (S.v.sumOpen ? `<span class="vbk">Order summary</span><span class="sp"></span><span class="tot">${ic('chevD', 16)}</span>` : `<span class="vbk">${vqty(v) > 0 ? `${isPkg() ? vdayLbl(v) + ' · ' : ''}${vbasket(v)}${v.cash > 0 ? ` + SAR ${v.cash} cash` : ''}` : 'Cash balance'}</span><span class="sp"></span><span class="tot"><span class="sar">${ic('sar', 16)}${vtotal(v)}</span>${ic('chevD', 16)}</span>`) : `<span class="sec">${cashOnly() || vtab(v) === 'cash' ? 'Choose an amount to continue' : isPkg() ? vdayLbl(v) + ' · Choose a package' : 'Choose a pass'}</span>`}</div>
    ${perks.length && !(sel && S.v.sumOpen) ? `<div class="vperk"><span class="gift">${ic('gift', 16)}${perks.join(' · ')}</span></div>` : ''}
    ${dockBtn(cashOnly() && !bonusOn() && sel ? 'Add ' + sarn(vtotal(v), 16) : 'Continue', 'vcontinue', { dis: !sel })}</div></div>`;
};

// Add cash on the landing page: the bonus amounts are shown upfront as chips, "Other amount" opens the page
// amounts offered on the landing page: bonus tiers, or plain amounts where the zone has no bonus
const cashPresets = () => (bonusOn() ? BTIERS : [100, 200, 300]);
const vCashChips = v => {
  const cap = vCashCap();
  const tier = n => '<button class="v2-t' + (v.cash === n ? ' on' : '') + '" role="radio" aria-checked="' + (v.cash === n) + '" data-act="vcashtier" data-v="' + n + '"' + (n > cap ? ' disabled' : '') + '><span class="v2-m"><b>' + ic('sar', 18) + n + '</b>' + (bonusOn() ? '<small>' + (n > cap ? 'Over your card limit' : 'You get ' + sarn(n + bonusFor(n), 14)) + '</small>' : n > cap ? '<small>Over your card limit</small>' : '') + '</span>' + (bonusOn() ? '<span class="v2-b">+' + bonusFor(n) + ' bonus</span>' : '') + '<span class="v2-r"></span></button>';
  return '<div class="vcpg vpr-list' + (bonusOn() ? '' : ' plain') + '"><div class="v2-tiers" role="radiogroup" aria-label="' + (bonusOn() ? 'Amount with bonus' : 'Amount') + '">' + cashPresets().map(tier).join('') + '</div>'
    + '<button class="v2-o" data-act="vcashother"><span class="v2-m"><b>Other amount</b><small>' + (bonusOn() ? 'Type any amount, no bonus' : 'Type any amount') + '</small></span><span class="v2-r"></span></button></div>';
};

SCREENS.vpay = function () {
  const v = vv(), keys = vsel(v), kind = vkind(v), tot = vtotal(v), sv = vworth(v) - tot, band = kind === 'band', first = VP[keys[0]] || {};
  const cashLine = () => `<div class="vco"><div class="cl-ic">${ic('addcash', 24)}</div><div class="cl-tx"><div>Cash balance</div><small>Valid until 15 Dec</small></div><div class="cl-pr"><span class="sar">${ic('sar', 14)}${v.cash}</span></div></div>${bonusFor(v.cash) ? `<div class="vco"><div class="cl-ic">${ic('gift', 24)}</div><div class="cl-tx"><div>Bonus cash</div><small>Free with your top-up · Expires today at ${BXP}</small></div><div class="cl-pr"><span class="sar bonusv">+${ic('sar', 14)}${bonusFor(v.cash)}</span></div></div>` : ''}`;
  const lineRow = k => { const p = VP[k], n = v.q[k], bonus = p.kind === 'card' ? 'Bonus: Amazonia Awakens' : `Bonus: Superfly, ${vMins(k, n)} min`; return `<div class="vco"><div class="cl-ic">${ic(PCAT[vcat(k)].ic, 24)}</div><div class="cl-tx"><div>${n} × ${p.ltitle}</div><small>${p.lsub}</small>${p.kind === 'card' && (vcat(k) !== 'rides' || !FR(p.vid)) ? '' : `<span class="cl-gift">${ic('gift', 14)}${p.kind === 'card' ? (n * FR(p.vid) > 1 ? n * FR(p.vid) + ' bonus rides: Amazonia Awakens' : bonus) : bonus}</span>`}</div><div class="cl-pr"><span class="sar">${ic('sar', 14)}${n * p.price}</span></div></div>`; };
  return `${hdr({ lead: 'close', title: 'Confirm &amp; Pay' })}
  <div class="body" style="padding-bottom:150px"><div class="order os-p"><div class="tile">${BLVD_TILE}</div>
      <div class="meta"><div class="t12 sec">${band ? 'Wristband · collect at the venue' : 'New digital cashless card'}</div><div class="h22">${vZn(v)}</div><div class="t12 sec">${keys.length > 1 ? keys.map(k => VP[k].ltitle).join(' + ') : (vCash(v) ? 'Cash balance' : first.ltitle)}</div></div></div>
    ${zig()}<div class="h22" style="padding:12px 24px 4px">Order summary</div>
    <div class="vco-list">${keys.map(lineRow).join('')}${v.cash > 0 ? cashLine() : ''}</div>
    ${!band && sv > 0 ? `<div class="vco-save"><span class="tag l">${ic('circleCheck', 16)}You save ${sarn(sv, 10)}</span></div>` : ''}
    ${vGetCart(v)}
    ${zig()}<div class="vpm-wrap"><div class="h22">Payment method</div><p class="vpm-pay">You will pay ${sarn(tot, 12)}</p>
      <div class="vpm" role="radiogroup" aria-label="Payment method">
        <button class="vpm-b ${v.pm === 'apple' ? 'on' : ''}" role="radio" aria-checked="${v.pm === 'apple'}" data-act="vpm" data-k="apple"><span class="vpm-ic ap">${APPLE_PAY_MARK()}</span><span class="vpm-l">Apple Pay</span><span class="vpm-r">${v.pm === 'apple' ? ic('check', 14) : ''}</span></button>
        <button class="vpm-b ${v.pm === 'card' ? 'on' : ''}" role="radio" aria-checked="${v.pm === 'card'}" data-act="vpm" data-k="card"><span class="vpm-ic">${ic('card24', 24)}</span><span class="vpm-l">Debit or credit card</span><span class="vpm-r">${v.pm === 'card' ? ic('check', 14) : ''}</span></button></div>
      <div class="vpm-sec">${ic('check', 14)}Safe 100% secured payment</div><div class="paylogos">${PAYLOGOS.map(s => `<span class="pl">${s}</span>`).join('')}</div></div>
    ${zig()}<div class="h22" style="padding:12px 24px 0">Important to know</div>
    <button style="display:flex;gap:12px;padding:16px 24px;width:100%" data-act="vagree"><span class="chk" style="${v.agree ? '' : 'background:var(--bg-transparent-5);border:1px solid var(--border-secondary)'}">${v.agree ? ic('check', 16) : ''}</span>
      <span><span style="display:block;font-size:17px;line-height:24px">Terms and Conditions</span><span class="t13 sec" style="display:block;margin-top:2px">By checking this box, I confirm that I agree to the <u class="vlink">Terms and Conditions</u> and understand that ${isPkg() ? 'ride packages are valid only on the selected day and are non-transferable' : 'each Play Pass is valid for 24 hours from its first scan, or until the end of the season if it is not started, and is non-transferable'}.</span></span></button></div>
  <div class="dock solid"><button class="apbtn" data-act="vpayNow" ${v.paying || !v.agree ? 'disabled style="opacity:.4"' : ''}>${v.pm === 'apple' ? `<span class="apin"><span class="apw">Pay with</span><img class="apimg" src="assets/apple-pay-black.png" alt="Apple Pay" width="55" height="22" draggable="false"></span>` : 'Pay ' + sarn(tot, 16)}</button></div>`;
};

SCREENS.vproc = function () {
  return `${hdr({ lead: 'close' })}<div class="body"><div class="center-hd"><div class="spin"><svg viewBox="0 0 64 64" fill="none" stroke-width="5.33"><circle cx="32" cy="32" r="24" stroke="var(--content-primary)" stroke-opacity=".3"/><path d="M32 8a24 24 0 0 1 24 24" stroke="var(--content-primary)" stroke-linecap="round"/></svg></div>
    <div class="h30">Confirming payment</div><div style="font-size:17px;line-height:24px" class="sec">We’re checking your payment status.</div></div></div>`;
};

SCREENS.vfail = function () {
  const v = vv(), keys = vsel(v), band = vkind(v) === 'band';
  const pill = '<span class="pill os-pill fail">Failed</span>';
  const rows = keys.map(k => { const p = VP[k], n = v.q[k]; return '<div class="line os"><div class="ctn"><div>' + ordIc(false, vcat(k)) + '</div><div class="tx"><div>' + n + ' × ' + p.ltitle + '</div><div>' + p.lsub + '</div></div>' + pill + '</div></div>'; }).join('')
    + (v.cash > 0 ? '<div class="line os"><div class="ctn"><div>' + ordIc(true) + '</div><div class="tx"><div>Add cash - SAR ' + v.cash + '</div><div>Valid until 15 Dec</div></div>' + pill + '</div></div>' : '');
  return `${hdr({ lead: 'close' })}<div class="body" style="padding-bottom:121px"><div class="center-hd"><div class="failic">${WARN_TRI}</div>
    <div class="h30">Payment unsuccessful</div><div style="font-size:17px;line-height:24px" class="sec">We couldn’t take your payment. You haven’t been charged. Try again or use another payment method.</div></div>
    ${zig()}<div class="h22" style="padding:12px 24px 16px">Your order</div>
    <div class="order os-o"><div class="tile">${BLVD_TILE}</div><div class="meta"><div class="t12 sec">${band ? 'Wristband · collect at the venue' : 'Tap &amp; Play card'}</div><div class="h22">${vZn(v)}</div><div class="t12 sec">${band ? 'Wristband' : 'New card'}</div></div></div>
    ${rows}</div>
  <div class="dock">${dockBtn('Try again', 'vretry')}</div>`;
};

const vReceipt = v => `<div class="receipt" style="margin-top:12px"><div class="in"><div class="rsec"><div class="h22">Invoice Summary</div><div class="t15 sec" style="margin-top:4px">Invoice Date: ${String(TODAY0.getDate()).padStart(2, '0')}/${String(TODAY0.getMonth() + 1).padStart(2, '0')}/${TODAY0.getFullYear()}</div>
  <div style="margin-top:16px">${v.cash > 0 ? `<div class="rrow"><span>Cash balance</span>${sarn(v.cash, 12)}</div>` : ''}${vsel(v).map(k => `<div class="rrow"><span>${v.q[k] > 1 ? v.q[k] + ' × ' : ''}${VP[k].ltitle}</span>${sarn(v.q[k] * VP[k].price, 12)}</div>`).join('')}</div>
  <div class="hr"></div><div class="rrow" style="font-size:17px;line-height:24px"><span>Total</span>${sarn(vtotal(v), 12)}</div></div>
  <div class="rsec"><button class="dl" data-act="toast" data-m="Invoice downloaded">${ic('doc', 20)}Download Invoice</button></div>
  <div class="rsec"><div class="t13 sec">Paid by: ${v.pm === 'apple' ? `${APPLE} Pay` : 'Card'}</div><div class="t13 sec" style="margin-top:4px">You will receive your invoice by email, please view and/or download it from your email.</div></div></div></div>`;

SCREENS.vdone = function () {
  if (vCash(vv())) return vDoneCash();
  const v = vv(), keys = vsel(v), band = vkind(v) === 'band', k = keys[0], p = VP[k];
  const rides = keys.reduce((n, x) => n + v.q[x] * VP[x].cnt, 0), free = keys.reduce((n, x) => n + v.q[x] * FR(VP[x].vid) * (vcat(x) === 'rides' ? 1 : 0), 0);
  const body = band ? `Your ${keys.map(x => VP[x].ltitle).join(' + ')} order is paid for. Pick up your wristband at the venue.`
    : isPkg() ? `Show its QR at the ride entrance. Your ${rides} rides${free ? ' + ' + free + ' free ' + (free > 1 ? 'rides' : 'ride') : ''} are valid on ${vday(v)[1]} until 11:00 PM.`
    : `Show its QR at the venue. Your ${keys.map(x => v.q[x] * VP[x].cnt + ' ' + PCAT[vcat(x)].many).join(' + ')}${free ? ' + ' + free + ' free ' + (free > 1 ? 'rides' : 'ride') : ''} start at your first scan, then you have 24 hours.`;
  const orderHd = band
    ? `<div class="order os-o"><div class="tile">${BLVD_TILE}</div><div class="meta"><div class="t12 sec">Wristband · collect at the venue</div><div class="h22">BLVD World</div><div class="t12 sec">${keys.map(x => VP[x].ltitle).join(' + ')}</div></div></div>`
    : `<div class="order os-o"><div class="vcards"><img src="${vArt(v)}" alt=""><img src="${vArt(v)}" alt=""></div><div class="meta"><div class="t12 sec">New digital cashless card</div><div class="h22">${vZn(v)}</div><div class="t12 sec">${keys.map(x => VP[x].ltitle).join(' + ')}</div></div></div>`;
  return `${hdr({ lead: 'close' })}<div class="body" style="padding-bottom:150px"><div class="center-hd"><div class="okic">${ic('okBig', 64)}</div><div class="h30">${band ? 'Payment successful' : 'Your digital card is ready'}</div><div style="font-size:17px;line-height:24px" class="sec">${body}</div></div>
    ${zig()}<div class="h22" style="padding:12px 24px 16px">Your order</div>${orderHd}
    ${band ? keys.map(x => `<div class="line os"><div class="ctn"><div>${ordIc(false, vcat(x))}</div><div class="tx"><div>${v.q[x]} × ${VP[x].ltitle}</div><div>${isPkg() ? `Valid on ${vday(v)[1]} only` : '24 hours from first scan'}</div><div class="vgift">${ic('gift', 16)}+${vMins(x, v.q[x])} min free Superfly ride</div></div></div></div>`).join('') + `
      <div class="notice" style="margin-top:16px"><div class="nb"><b>Collect your wristband</b><p>Show your order QR at a venue counter to collect your wristband before your first ride.</p></div></div>`
    : keys.map(x => `<div class="line os"><div class="ctn"><div>${ordIc(false, vcat(x))}</div><div class="tx"><div>${v.q[x]} × ${VP[x].ltitle}</div><div>${isPkg() ? `Valid on ${vday(v)[1]} only` : PCAT[vcat(x)].label + ' ' + PASS_NAME + ' · 24 hours from first scan'}</div></div></div></div>`).join('')}${v.cash > 0 ? `<div class="line os"><div class="ctn"><div>${ordIc(false)}</div><div class="tx"><div>Cash balance · SAR ${v.cash}</div><div>Valid until 15 Dec</div></div></div></div>` : ''}
    ${vReceipt(v)}</div>
  <div class="dock">${dockBtn(band ? 'Collect your wristband' : 'Go to my card', band ? 'vcollect' : 'vmycard')}</div>`;
};

const vDoneCash = () => { const v = vv(); return `${hdr({ lead: 'close' })}<div class="body" style="padding-bottom:150px"><div class="center-hd"><div class="okic">${ic('okBig', 64)}</div><div class="h30">Your digital card is ready</div><div style="font-size:17px;line-height:24px" class="sec">Your new card has SAR ${v.cash + bonusFor(v.cash)} cash balance${bonusFor(v.cash) ? `, including SAR ${bonusFor(v.cash)} bonus cash (expires today at ${BXP})` : ''}.</div></div>
    ${zig()}<div class="h22" style="padding:12px 24px 16px">Your order</div><div class="order os-o"><div class="vcards"><img src="${vArt(v)}" alt=""><img src="${vArt(v)}" alt=""></div><div class="meta"><div class="t12 sec">New digital cashless card</div><div class="h22">${vZn(v)}</div><div class="t12 sec">Cash balance</div></div></div>
    <div class="line os"><div class="ctn"><div>${ordIc(false)}</div><div class="tx"><div>Cash balance · SAR ${v.cash}</div><div>Valid until 15 Dec</div></div></div></div>
    ${vReceipt(v)}</div>
  <div class="dock">${dockBtn('Go to my card', 'vmycard')}</div>`; };
const vWhatsIn = v => { const keys = vsel(v); return `<div class="vwi"><b>What’s included</b><ul>${keys.map(k => `<li>${VP[k].title === 'Unlimited rides' ? 'Unlimited rides, regular queue' : 'Unlimited rides, fast track queue'}</li>`).join('')}</ul>${keys.filter(k => VP[k].perk).map(k => `<span class="gift" style="align-self:flex-start">${ic('gift', 16)}${VP[k].perk}</span>`).join('')}</div>`; };
const vStep = (n, t) => `<div class="vs"><i>${n}</i><span>${t}</span></div>`;
const vOrderTile = v => `<div class="order" style="padding-top:12px;padding-bottom:12px"><div class="tile" style="width:68px;height:68px">${BLVD_TILE}</div><div class="meta"><div class="t12 sec">Wristband · collect at the venue</div><div class="h22">BLVD World</div><div class="t12 sec">${VP[vsel(v)[0] ?? Object.keys(VP)[0]].name}</div></div></div>`;

SCREENS.vqr = function () {
  const v = vv(), col = S.vstate === 'collected', k = vsel(v)[0] ?? Object.keys(VP)[0], now = new Date();
  const when = WDN[now.getDay()] + ', ' + now.getDate() + ' ' + now.toLocaleString('en-GB', { month: 'short' }) + ' · ' + now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return `${hdr({ lead: 'close' })}<div class="body" style="padding-bottom:150px"><div class="center-hd"><div class="${col ? 'okic vq-pop' : 'vqic'}">${ic(col ? 'okBig' : 'qr', col ? 64 : 48)}</div><div class="h30">${col ? 'Wristband collected' : 'Collect your wristband'}</div><div style="font-size:17px;line-height:24px" class="sec">${col ? `${VP[k].name}. Valid only on ${vday(v)[1]} until 11:00 PM. Staff scan your wristband at each ride.` : 'Collect it at the venue counter before 11:00 PM. Show the order QR below.'}</div></div>
    ${zig()}${vOrderTile(v)}
    <div class="vqrcard${col ? ' redeemed' : ''}" ${col ? '' : 'data-act="vscan" role="button" aria-label="Order QR. Tap to simulate the staff scan"'}><div class="vqrbox">${qrSvg(48213)}${col ? '<span class="stamp2">COLLECTED</span>' : ''}</div><div class="h18" style="font-size:17px">Order BW-48213</div><div class="t13 sec" ${col ? 'style="color:var(--content-positive)"' : ''}>${col ? 'Collected · ' + when : 'Show this QR at the wristband counter'}</div></div>
    ${col ? '' : '<div class="vproto">Prototype: tap the QR to simulate the staff scan</div>'}
    ${vWhatsIn(v)}
    <div class="vhow2"><div class="h18">How to collect</div>${vStep(1, 'Go to the any wristband counter at venue')}${vStep(2, 'Show this order QR to the staff')}${vStep(3, `They put the wristband on you, then ride unlimited ${isPkg() ? 'until 11:00 PM' : 'for 24 hours from your first scan'}`)}</div></div>
  <div class="dock">${dockBtn(col ? 'Done' : 'Close', 'vexit')}</div>`;
};

SCREENS.vband = function () {
  const v = vv(), exp = S.vstate === 'expired';
  return `${hdr({ lead: 'close' })}<div class="body" style="padding-bottom:150px"><div class="center-hd"><div class="${exp ? 'failic vwarn' : 'okic'}">${ic(exp ? 'bang' : 'okBig', 64)}</div><div class="h30">${exp ? 'Wristband not collected' : 'Wristband collected'}</div>
    <div style="font-size:17px;line-height:24px" class="sec">${exp ? 'The counter has closed and this order wasn’t redeemed. Contact support about your order.' : `${VP[vsel(v)[0] ?? Object.keys(VP)[0]].name} · ${isPkg() ? `valid on ${vday(v)[1]} until 11:00 PM` : '24 hours from your first scan'}.`}</div></div>
    ${zig()}${vOrderTile(v)}
    <div class="vqrcard"><div class="vqrbox blur">${qrSvg(48213)}<span class="stamp ${exp ? 'exp' : ''}">${exp ? 'EXPIRED!' : 'REDEEMED!'}</span></div><div class="h18" style="font-size:17px">Order BW-48213</div><div class="t13" style="color:${exp ? 'var(--bg-brand-6)' : 'var(--content-positive)'}">${exp ? 'This QR is no longer valid' : 'Wristband collected · Sun, 20 Sep, 2:15 PM'}</div></div>
    ${vWhatsIn(v)}
    <div class="vhow2"><div class="h18">${exp ? 'What you can do' : 'At each ride'}</div>
      ${exp ? vStep(1, 'Contact support with order BW-48213') + vStep(2, 'Refund or extension: policy to be confirmed') + vStep(3, 'Tell staff at the counter if you were already inside')
        : vStep(1, 'Hold your wristband QR to the scanner at the entrance') + vStep(2, 'Ride as many times as you like.') + vStep(3, 'Superfly: scan your wristband QR to redeem the ride')}</div></div>
  <div class="dock">${exp ? dockBtn('Contact support', 'vsupport') : `<button class="btn sec" data-act="vexit">Close</button>`}</div>`;
};

SCREENS.vpush = function () {
  return `<div class="vno"><img class="vl-lock" src="assets/lock-icon.png" alt="Locked"><div class="vl-date">Sun, Sep 20</div><div class="vl-time">${nowClock()}</div>
    <button class="vl-note" data-act="vopenqr"><span class="vl-ic">WBK</span><span class="vl-tx"><b>Collect your wristband</b><small>${pkgAt(0) ? 'Your Unlimited Rides wristband is ready. Pick it up at the counter before 11:00 PM and show order BW-48213.' : 'Your Unlimited Rides pass is ready. Pick it up at the counter and show order BW-48213.'}</small></span><em>9m ago</em></button>
    <div class="vl-sw"><span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6l-1 5h-4zM10 8v13h4V8"/></svg></span><span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.500" r="3.500"/></svg></span></div>
    </div>`;
};

// Terms and conditions on the package details sheet
const vTnc = (k, v) => {
  const band = VP[k].kind === 'band';
  const items = isPkg() ? ['Valid only on the day you choose.', band ? 'Your wristband works until 11:00 PM on that day.' : 'Unused rides expire at 11:00 PM.', band ? 'After you pay, show your QR code at a venue counter to collect your wristband.' : 'Rides are added to your Tap &amp; Play card after payment.', 'Use them on eligible rides only.', 'Only for you. Can’t be moved to another person or card.', 'Packages can’t be refunded or exchanged.', 'Entry tickets are sold separately.']
    : ['Your 24 hours start at your first scan at the venue.', band ? 'Your wristband works for 24 hours from your first scan.' : 'A pass you haven’t started is valid until the end of the season.', band ? 'After you pay, show your QR code at a venue counter to collect your wristband.' : 'Passes are added to your Tap &amp; Play card after payment.', 'Use each pass only on its own kind: rides, skill games or activities.', 'Only for you. Can’t be moved to another person or card.', 'Passes can’t be refunded or exchanged.', 'Entry tickets are sold separately.'];
  if (band) items.splice(3, 0, PK_REDEEM);
  return pkTnc(items);
};
// ---------- sheet: package details ----------
SHEETS.vdetails = function () {
  const v = vv(), k = v.det, p = VP[k], dq = v.dq, lk = vqty(v) > 0 && p.kind !== vkind(v);
  const games = [['Star Flyers', 'iron-gwazi'], ['Air maxx', 'steel-vengeance'], ['Amazonia Awakens', 'iron-gwazi'], ['Cable Cars', 'steel-vengeance']];
  return `<div class="drawer pri full pkv2">${pkHead()}<div class="db" style="flex:1"><div class="pk-hero">${vvideo(p)}</div>
    <div class="dp pk-ttl"><div class="dtop">${p.best ? vbest : ''}
        <div class="dtr"><div><div class="h22">${p.ltitle}</div><div class="t13 sec" style="margin-top:4px">${p.lsub}</div></div>
          <div class="dpr"><span class="sar h22" style="gap:4px">${ic('sar', 14)}${p.price}</span><span class="wv"><em>Worth</em>${ic('sar', 12)}${p.worth}</span></div></div>
        ${p.kind === 'band' ? pkBandLine(dq * (k === 'u1' ? 1 : 2)) : (FR(k === 'p10' ? 10 : 5) ? pkBonusLine(dq * FR(k === 'p10' ? 10 : 5)) : '')}</div>
      </div>
    ${pkGames()}
    ${vTnc(k, v)}</div>
    <div class="ddock">${lk ? `<button class="vno vno2 vno-b" data-act="vlockwhy" data-k="${k}">${ic('info', 16)}<span>${p.kind === 'band' ? 'Can’t be added to a digital card order.' : 'Can’t be added to a wristband order.'} <u>Why?</u></span></button>` : ''}<div class="dq">${lk ? `<div class="step z vlk-step" data-act="vlockwhy" data-k="${k}" role="button" aria-disabled="true"><button class="bi s" disabled aria-hidden="true">${ic('minus', 20)}</button><span>${dq}</span><button class="bi s" disabled aria-hidden="true">${ic('plus', 20)}</button></div>` : `<div class="step"><button class="bi s" data-act="vddec" ${dq <= 1 ? 'disabled' : ''}>${ic('minus', 20)}</button><span>${dq}</span><button class="bi s" data-act="vdinc">${ic('plus', 20)}</button></div>`}
        <div class="tt"><span class="t12 sec">Total</span><span class="sar t15" style="gap:2px">${ic('sar', 12)}${dq * p.price}</span></div></div>
      <div class="btn-row"><button class="btn" data-act="vdAdd" ${lk ? 'disabled' : ''}>Add to cart</button><button class="btn cta" data-act="vdBook" ${lk ? 'disabled' : ''}>Book now${ic('arrow', 20)}</button></div></div></div>`;
};

// "Add cash" bottom sheet: amount, quick chips, keypad
SHEETS.vdeal = function () {
  const v = vv(), n5 = v.q.p5, k = Math.floor(n5 / 2), rem = n5 - k * 2, a = VP.p5.price, b = VP.p10.price;
  const selTotal = n5 * a, altTotal = k * b + rem * a, save = selTotal - altTotal;
  const p5 = VP.p5.ltitle, p10 = VP.p10.ltitle;
  const price = n => '<span class="sar dp">' + ic('sar', 14) + n + '</span>';
  const altRows = '<div class="dr"><span>' + k + ' × ' + p10 + '</span>' + price(k * b) + '</div>' + (rem ? '<div class="dr"><span>' + rem + ' × ' + p5 + '</span>' + price(rem * a) + '</div>' : '');
  return '<div class="drawer pri dealsh"><div class="dh"><div class="h22">' + (FR(10) ? 'Get Value Deal + for less' : 'Get 10 rides for less') + '</div>' + bi('close', 'sheetx') + '</div><div class="db" style="padding:0 20px 8px">'
    + '<div class="dbox"><div class="t13 sec">Your selection</div><div class="dr" style="margin-top:2px"><span>' + n5 + ' × ' + p5 + '</span>' + price(selTotal) + '</div></div>'
    + '<div class="dswap">' + ic('swap', 20) + '</div>'
    + '<div class="dbox">' + altRows + '<div class="ddash"></div><div class="dr"><span>' + (rem ? 'Total' : FR(10) ? 'Total for Value Deal +' : 'Total for 10 rides') + '</span>' + price(altTotal) + '</div>'
    + '<div class="dr save"><span>Switch &amp; you’ll save</span>' + price(save) + '</div></div></div>'
    + '<div class="fdock" style="height:auto;padding:16px 20px 34px;display:flex;flex-direction:column;gap:16px">'
    + '<button class="btn" data-act="vdswitch">' + ic('swap', 20) + 'Switch</button><button class="btn sec" data-act="vdkeep">Continue with my selection</button></div></div>';
};
const vCashCap = () => (S.vcashMode === 'card' ? Math.max(0, LIM() - ((cur() && cur().cash) || 0)) : LIM());
// the card limit is only mentioned when the amount typed goes past it
const vOver = (cap, have, a) => cap === 0 || (S.vover && a > 0);
const vOverMsg = (cap, have) => cap === 0 ? 'Your card is full' : 'You can add only up to SAR ' + cap;
const vOverMsgHtml = (cap, have) => cap === 0 ? 'Your card is full' : have > 0 ? 'You already have cash balance ' + sarn(have, 11) + ' on your card.<br>You can add up to ' + sarn(cap, 11) + ' more.' : 'Enter an amount up to ' + sarn(cap, 11) + ' only.';
const vcashSheetV1 = function () {
  const cap = vCashCap(), a = Math.min(S.vcd || 0, cap), bn = bonusFor(a), appl = BTIERS.includes(a) ? a : 0, room = cap - a, have = S.vcashMode === 'card' ? ((cur() && cur().cash) || 0) : 0;
  const key = k => `<button data-act="vkp" data-k="${k}" aria-label="${k === 'back' ? 'Delete' : k}">${k === 'back' ? ic('back', 22) : k}</button>`;
  return `<div class="drawer pri vcs${S.vkeys ? ' kopen' : ''}"><div class="dh"><div class="h22">Add cash</div>${bi('close', 'sheetx')}</div><div class="db">
    <div class="vcs-top"><span class="vcs-ic"><img src="assets/icons/add-cash.svg" alt="" draggable="false"></span><div class="vcs-l ${vOver(cap, have, a) ? 'warn' : ''}">${vOver(cap, have, a) ? vOverMsg(cap, have) : 'Enter amount'}</div>
      <button class="vcs-amt ${a ? 'has' : 'empty'}" data-act="vkeys" aria-expanded="${!!S.vkeys}" aria-label="Type an amount">${ic('sar', 36)}<b>${a}</b>${S.vkeys ? '' : '<span class="pen">' + ic('pencil', 20) + '</span>'}</button>
      ${bonusOn() ? (a ? `<div class="vcs-bn ${bn ? 'on' : ''}">${ic('gift', 16)}<span>${bn ? '<b>+SAR ' + bn + ' bonus</b> · SAR ' + (a + bn) + ' total' : 'No bonus on SAR ' + a}</span><button data-act="vbterms">Terms</button></div>` : `<div class="vcs-bn"><button class="vcs-bt" data-act="vbterms">${ic('info', 16)}<span>Bonus cash terms</span></button></div>`) : ''}
    </div>
    ${bonusOn() ? `<div class="vq-tiers">${BTIERS.map(n => `<button class="${appl === n ? 'on' : ''}" data-act="vtier" data-v="${n}" ${n > cap ? 'disabled' : ''}>${n === 300 ? '<i>Best value</i>' : ''}<b>${ic('sar', 16)}${n}</b><em>${n > cap ? 'Over card limit' : '+' + bonusFor(n) + ' bonus'}</em></button>`).join('')}</div>` : ''}
    <div class="vq-chips">${[50, 100, 500].map(n => `<button data-act="vqa" data-v="${n}" ${n > room ? 'disabled' : ''}>+${n}</button>`).join('')}${a ? '<button data-act="vqa" data-v="clear">Clear</button>' : ''}</div>
    ${S.vkeys ? '<div class="vkeys">' : '<div hidden>'}${['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'back'].map((k, i) => (i === 9 ? '<span></span>' : '') + key(k)).join('')}</div></div>
    <div class="fdock">${dockBtn(cap === 0 ? 'Balance is full' : a ? 'Add ' + sarn(a, 16) + (bn ? ' + ' + sarn(bn, 16) + ' bonus' : '') : 'Enter an amount', 'vcashgo', { dis: !a })}</div></div>`;
};

SHEETS.bterms = function () {
  const rule = r => `<li><span class="ck">${ic('check', 12)}</span><span><b>${r[0]}</b><small>${r[1]}</small></span></li>`;
  const row = (a, b, t) => `<div class="bt-r"><span>${a}</span><span class="g">${b}</span><span>${t}</span></div>`;
  return `<div class="drawer pri vcs bts"><div class="dh"><div class="h22">Bonus cash terms</div>${bi('close', 'vbtclose')}</div><div class="db">
    <p class="bt-lead">Top up exactly ${btList()} to get bonus cash.</p>
    <div class="bt-tab"><div class="bt-r bt-h"><span>You add</span><span>Bonus</span><span>On your card</span></div>${BTIERS.map(n => row('SAR ' + n, '+SAR ' + bonusFor(n), 'SAR ' + (n + bonusFor(n)))).join('')}</div>
    <div class="bt-h2">Good to know</div>
    <ul class="vchecks bt-l">${[
      ['Expires today', 'Use your bonus cash by ' + BXP + '.'],
      ['No refunds', 'Cash and bonus can’t be refunded or withdrawn.']].map(rule).join('')}</ul></div>
    <div class="fdock"><button class="btn" data-act="vbtclose">Got it</button></div></div>`;
};

// Bonus tiers are the main choice, any other amount is a clearly separate "no bonus" path
const vcashSheetV2 = function () {
  const cap = vCashCap(), a = Math.min(S.vcd || 0, cap), bn = bonusFor(a), other = !!S.vother, have = S.vcashMode === 'card' ? ((cur() && cur().cash) || 0) : 0;
  const key = k => `<button data-act="vkp" data-k="${k}" aria-label="${k === 'back' ? 'Delete' : k}">${k === 'back' ? ic('back', 22) : k}</button>`;
  const tier = n => `<button class="v2-t ${a === n && !other ? 'on' : ''}" role="radio" aria-checked="${a === n && !other}" data-act="vtier" data-v="${n}" ${n > cap ? 'disabled' : ''}><span class="v2-m"><b>${ic('sar', 18)}${n}</b>${bonusOn() ? `<small>${n > cap ? 'Over your card limit' : 'You get ' + sarn(n + bonusFor(n), 14)}</small>` : n > cap ? '<small>Over your card limit</small>' : ''}</span>${bonusOn() ? `<span class="v2-b">+${bonusFor(n)} bonus</span>` : ''}<span class="v2-r"></span></button>`;
  const lo = [...BTIERS].reverse().find(t => t < a), hi = BTIERS.find(t => t > a);
  const nudge = other && a > 0 && !bn && bonusOn() ? `<div class="v2-nudge v2-st"><span>No bonus on ${sarn(a, 14)}</span></div>` : '';
  const body = other
    ? `<div class="vcs-top v2-top"><div class="vcs-l">Enter amount</div>
        <div class="vcs-amt ${a ? 'has' : 'empty'}">${ic('sar', 36)}<b>${a}</b></div>${vOver(cap, have, a) ? '<div class="vcs-err">' + vOverMsgHtml(cap, have) + '</div>' : ''}</div>
      ${nudge || (bn ? `<div class="gift-hero v2-hero"><div class="g-ic">${ic('gift', 20)}</div><div class="g-tx"><span class="g-k">Bonus cash · Expires today at ${BXP}</span><b>SAR ${a + bn} on your card</b></div><span class="g-plus">+${ic('sar', 16)}${bn}</span></div>` : '')}
      <div class="vkeys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'back'].map((k, i) => (i === 9 ? '<span></span>' : '') + key(k)).join('')}</div>`
    : `${cap < cashPresets()[cashPresets().length - 1] && have ? `<div class="v2-cap">${ic('info', 16)}<span>${cap > 0 ? 'You can add only up to SAR ' + cap + '.' : 'Your card is full.'}</span></div>` : ''}
      <div class="v2-tiers" role="radiogroup" aria-label="${bonusOn() ? 'Amount with bonus' : 'Amount'}">${cashPresets().map(tier).join('')}</div>
      <button class="v2-o" data-act="vother"><span class="v2-m"><b>Other amount</b><small>${bonusOn() ? 'Type any amount, no bonus' : 'Type any amount'}</small></span><span class="v2-r"></span></button>
      ${bonusOn() ? '<p class="vcs-s"><button class="v2-tl" data-act="vbterms">Bonus cash terms</button></p>' : ''}`;
  return `<div class="drawer pri vcs v2c ${other ? 'v2k' : ''}"><div class="dh">${other ? `<div class="v2-hd">${bi('back', 'vtiers')}<div class="h22">Other amount</div></div>` : '<div class="h22">Add cash</div>'}${bi('close', 'sheetx')}</div><div class="db">${body}</div>
    <div class="fdock">${dockBtn(cap === 0 ? 'Balance is full' : a ? 'Add ' + sarn(a, 16) + (bn ? ' + ' + sarn(bn, 16) + ' bonus' : '') : other ? 'Enter an amount' : 'Select an amount', 'vcashgo', { dis: !a })}</div></div>`;
};
// Good to know list for cash (landing page cash tab and the Add cash page)
const vGtk = zig => {
  const rule = r => '<li><span class="ck">' + ic('check', 12) + '</span><span><b>' + r[0] + '</b><small>' + r[1] + '</small></span></li>';
  const items = bonusOn() ? [['Use it everywhere', 'Rides, skill games, activities and all stalls in Boulevard World.'], ['Get bonus', 'Top up exactly ' + btList() + ' to get bonus cash.'], ['Expires today', 'Use your bonus cash by ' + BXP + '.'], ['No refunds', 'Cash and bonus can’t be refunded or withdrawn.']] : [['Use it everywhere', 'Rides, skill games, activities and all stalls in Boulevard World.'], ['Card limit', 'A card can hold up to SAR ' + LIM().toLocaleString('en-US') + '.'], ['Valid until 15 Dec', 'Your cash stays on your card until the event ends.'], ['No refunds', 'Cash can’t be refunded or withdrawn.']];
  return (zig ? '<div class="zig vcp-zig"><i></i></div>' : '') + '<div class="vcp-terms bts' + (zig ? '' : ' vgtk') + '"><div class="h18">Good to know</div><ul class="vchecks bt-l">' + items.map(rule).join('') + '</ul></div>';
};
// Good to know for the packages side of the landing pages
const vGtkPkg = v => {
  const rule = r => '<li><span class="ck">' + ic('check', 12) + '</span><span><b>' + r[0] + '</b><small>' + r[1] + '</small></span></li>';
  const band = v.mode !== 'card' && vkind(v) === 'band';
  const pk = isPkg();
  const items = [pk ? ['Valid on your visit date', 'Rides work only on the day you choose, until 11:00 PM. Unused rides expire.'] : ['No date to choose', 'Your 24 hours start at your first scan at the venue. A pass you haven’t started is valid until the end of the season.'],
    ...(FR(5) || FR(10) ? [['Free rides included', pk ? 'Free rides are added with the package and expire the same day.' : 'Free rides are added with the pass and expire with it.']] : []),
    v.pkgOnly ? ['Added to your card', (pk ? 'Rides' : 'Passes') + ' are added to your card right after payment.'] : band ? ['Collect at the venue', 'After paying, show your order QR at any venue counter to get your wristband.'] : ['Ready in your app', 'Your digital card is issued right after payment.'],
    ['Entry ticket not included', 'Entry tickets are sold separately.']];
  return '<div class="zig vfaq-zig vgtk-zig"><i></i></div><div class="vgtk-w"><div class="vcp-terms bts vgtk"><div class="h18">Good to know</div><ul class="vchecks bt-l">' + items.map(rule).join('') + '</ul></div></div>';
};
// mWeb: Add cash is a full page, not a bottom sheet (the sheet markup below is reused as the page body)
SCREENS.vcashpg = function () {
  const t = document.createElement('template'); t.innerHTML = SHEETS.vcashsheet();
  const root = t.content.firstElementChild, v2 = bonusOn() || !!S.vother, other = v2 && !!S.vother;
  // native keypad: the amount is a real input (numeric keyboard on iOS / Android), the on-page keypad is dropped
  root.querySelectorAll('.vkeys, div[hidden]').forEach(e => e.remove());
  const tl = root.querySelector('.v2-tiers'); if (tl) tl.insertAdjacentHTML('beforebegin', '<div class="vcp-h">Choose an amount</div>');
  // bonus cash terms live on the page itself, not in a sheet
  root.querySelectorAll('[data-act="vbterms"]').forEach(b => { if (b.matches('.vcs-bt')) (b.closest('.vcs-bn') || b).remove(); else if (b.closest('.vcs-s')) b.closest('.vcs-s').remove(); else b.remove(); });
  root.querySelector('.db').insertAdjacentHTML('beforeend', vGtk(true));
  const amt = root.querySelector('.vcs-amt');
  if (amt) {
    const a = S.vover && S.vraw ? S.vraw : Math.min(S.vcd || 0, vCashCap()), lab = document.createElement('label');
    lab.className = 'vcs-in ' + (a ? 'has' : 'empty') + (S.vover && a ? ' warn' : '');
    lab.innerHTML = amt.querySelector('svg').outerHTML + '<input id="vcashIn" class="vcs-input" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" placeholder="0" aria-label="Amount in SAR" value="' + (a || '') + '"' + (vCashCap() === 0 ? ' disabled' : '') + ' style="width:' + (Math.max(1, String(a || '').length) * 0.62) + 'em">';
    amt.replaceWith(lab);
  }
  let dockInfo = '';
  if (other) {
    root.querySelectorAll('.v2-nudge, .v2-st, .v2-hero').forEach(e => e.remove());
    const a = Math.min(S.vcd || 0, vCashCap()), bn = bonusFor(a);
    root.querySelector('.v2-top').insertAdjacentHTML('afterbegin', '<div class="vcp-tile"><img src="assets/sar-tile.png" alt=""></div>');
    if (bn) dockInfo = '<div class="vcp-info">' + ic('gift', 16) + '<span>You’ll get ' + sarn(bn, 12) + ' bonus</span></div>';
  }
  const cls = root.className.replace(/\b(drawer|pri|kopen)\b/g, '').replace(/\s+/g, ' ').trim() + (bonusOn() ? '' : ' plain');
  let h = hdr({ lead: 'back', title: other ? 'Other amount' : 'Add cash' });
  if (other && !S.vodirect) h = h.replace('data-act="back"', 'data-act="vtiers"'); // opened straight from the landing page: back returns there
  return `<div class="vcp">${h}<div class="body" style="padding-bottom:130px"><div class="${cls} vcpg"><div class="db">${root.querySelector('.db').innerHTML}</div></div></div><div class="dock${other ? ' vcp-k' : ''}">${dockInfo}${root.querySelector('.fdock').innerHTML}</div></div>`;
};
// update a live DOM tree to match fresh markup, leaving the focused amount input untouched
function vMorph(oldN, newN) {
  if (oldN.nodeType === 3 || newN.nodeType === 3) { if (oldN.nodeType === 3 && newN.nodeType === 3) { if (oldN.nodeValue !== newN.nodeValue) oldN.nodeValue = newN.nodeValue; } else oldN.replaceWith(newN.cloneNode(true)); return; }
  if (oldN.id === 'vcashIn') { const want = String(S.vover && S.vraw ? S.vraw : (S.vcd || '')); if (oldN.value !== want) oldN.value = want; oldN.style.width = (Math.max(1, oldN.value.length) * 0.62) + 'em'; oldN.disabled = newN.disabled; return; }
  if (oldN.tagName !== newN.tagName) { oldN.replaceWith(newN.cloneNode(true)); return; }
  [...oldN.attributes].forEach(a => { if (!newN.hasAttribute(a.name)) oldN.removeAttribute(a.name); });
  [...newN.attributes].forEach(a => { if (oldN.getAttribute(a.name) !== a.value) oldN.setAttribute(a.name, a.value); });
  // reconcile children one by one so the element holding the focused input is never replaced
  const oc = [...oldN.childNodes], nc = [...newN.childNodes], m = Math.min(oc.length, nc.length);
  for (let i = 0; i < m; i++) vMorph(oc[i], nc[i]);
  for (let i = m; i < nc.length; i++) oldN.appendChild(nc[i].cloneNode(true));
  for (let i = oc.length - 1; i >= m; i--) oc[i].remove();
}
function vCashRefresh() {
  const host = document.querySelector('#screen .vcp'); if (!host) return;
  const t = document.createElement('template'); t.innerHTML = SCREENS.vcashpg();
  vMorph(host, t.content.firstElementChild);
}
document.addEventListener('input', e => {
  const el = e.target; if (!el || el.id !== 'vcashIn') return;
  const raw = +(el.value.replace(/\D/g, '').slice(0, 6)) || 0, cap = vCashCap();
  S.vover = raw > cap; S.vraw = raw; S.vcd = Math.min(cap, raw);
  el.value = raw ? String(raw) : ''; vCashRefresh();
});
document.addEventListener('keydown', e => { if (e.target && e.target.id === 'vcashIn' && e.key === 'Enter') e.target.blur(); });
const vCashFocus = () => { const i = document.getElementById('vcashIn'); if (i && !i.disabled) { i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch (x) {} } };
SHEETS.vcashsheet = function () { return vcashSheetV2(); };   // bonus off uses the same page with plain amounts (no bonus labels)

SHEETS.vkindwhy = function () {
  const v = vv(), k = S.vkindK, p = VP[k], cur = VP[vsel(v)[0]], n = vqty(v);
  const line = 'Your order has ' + n + ' × ' + cur.ltitle + '. Only one kind of package can be bought at a time, so adding ' + p.ltitle + ' will replace it.';
  return `<div class="drawer pri vcs vlkw"><div class="vlk-x">${bi('close', 'sheetx')}</div><div class="db">
    <div class="vlk-ic">${ic('swap', 32)}</div><div class="h22">Replace your package?</div><p class="vlk-p">${line}</p></div>
    <div class="fdock vlk-d"><button class="btn" data-act="vkindgo">Replace package</button><button class="btn sec" data-act="sheetx">Keep current</button></div></div>`;
};
SHEETS.vtabwhy = function () {
  const v = vv(), k = S.tabK, toCash = k === 'cash', n = vqty(v);
  const line = toCash ? 'You’ve chosen ' + (n === 1 ? '1 package' : n + ' packages') + '. If you switch to cash, your ' + (n === 1 ? 'package' : 'packages') + ' will be removed.' : 'You’ve added SAR ' + v.cash + ' cash. If you switch to packages, your cash will be removed.';
  return `<div class="drawer pri vcs vlkw"><div class="vlk-x">${bi('close', 'sheetx')}</div><div class="db">
    <div class="vlk-ic">${ic('swap', 32)}</div><div class="h22">Packages and cash can’t be purchased together</div><p class="vlk-p">${line}</p></div>
    <div class="fdock vlk-d"><button class="btn" data-act="vtabswitch">${toCash ? 'Switch to cash' : 'Switch to packages'}</button><button class="btn sec" data-act="sheetx">${toCash ? 'Keep packages' : 'Keep cash'}</button></div></div>`;
};
SHEETS.vlockwhy = function () {
  const v = vv(), k = S.lockK, cashNow = v.cash > 0 && vqty(v) === 0, cur = cashNow ? 'Cash balance' : vCurName(v), curBand = vkind(v) === 'band';
  const cash = k === 'cash', tgt = cash ? 'Cash balance' : vNm(k), tgtBand = !cash && VP[k].kind === 'band';
  const line = 'You’ve chosen ' + cur + '. ' + tgt + ' can’t be bought in the same order, so choosing it will replace ' + cur + '.';
  return `<div class="drawer pri vcs vlkw"><div class="vlk-x">${bi('close', 'sheetx')}</div><div class="db">
    <div class="vlk-ic">${ic('swap', 32)}</div><div class="h22">Can’t add this to your order</div><p class="vlk-p">${line}</p></div>
    <div class="fdock vlk-d"><button class="btn" data-act="vlockswitch">${cash ? 'Switch to cash balance' : 'Switch to ' + tgt}</button><button class="btn sec" data-act="sheetx">Keep ${cur}</button></div></div>`;
};

// ---------- actions ----------
let VFROMHOME = false;
var VORDER = null, VFROMPROFILE = false;
const VSCREENS = ['vhome', 'vcam', 'vq', 'vpay', 'vproc', 'vfail', 'vdone', 'vqr', 'vband', 'vpush'];
// Redraw, then scroll so the control you tapped stays under your finger (other packages lock and change height).
function vAnchored(act, k) {
  const sel = '[data-act=' + act + '][data-k=' + k + ']', body = () => document.querySelector('#vbody'), top = () => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect().top : null; };
  const before = top(); draw();
  const after = top(), b = body();
  if (before !== null && after !== null && b) { b.scrollTop += after - before; b.dispatchEvent(new Event('scroll')); }
}
// Redraw, then scroll so the Packages / Add cash switch stays where it was (the two tabs have different heights).
function vAnchorSw() {
  const top = () => { const e = document.querySelector('.vsw'); return e ? e.getBoundingClientRect().top : null; };
  const before = top(); draw();
  const after = top(), b = document.querySelector('#vbody');
  if (before !== null && after !== null && b) { b.scrollTop += after - before; b.dispatchEvent(new Event('scroll')); }
}
// Order summary: fade/slide in, and animate out before the redraw removes it
function vToggleSummary(force) {
  const v = vv(); if (!v) return;
  const open = typeof force === 'boolean' ? force : !v.sumOpen;
  if (open === !!v.sumOpen || v.sumBusy) return;
  if (open) { v.sumOpen = true; v.sumAnim = true; draw(); v.sumAnim = false; return; }
  const p = document.querySelector('#screen .vsum'), s = document.querySelector('#screen .vscrim');
  if (!p) { v.sumOpen = false; draw(); return; }
  v.sumBusy = true; p.classList.add('leave'); if (s) s.classList.add('leave');
  setTimeout(() => { v.sumBusy = false; v.sumOpen = false; draw(); }, 180);
}
// The landing page pushes in from the right when you tap the webook.com banner in the camera.
function vSlideInRight() {
  const el = document.querySelector('#screen .vq');
  if (!el || !el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.animate([{ transform: 'translateX(100%)', boxShadow: '-24px 0 48px color-mix(in srgb, var(--surface-base) 55%, transparent)' }, { transform: 'translateX(0)', boxShadow: '-24px 0 48px color-mix(in srgb, var(--surface-base) 0%, transparent)' }], { duration: 380, easing: 'cubic-bezier(.22,.8,.2,1)' });
}
function vgo(screen) { S.screen = screen; S.sheet = null; draw(); }
function vApplyCard() {
  if (vCash(vv())) { const cv = vv(), cid = (S.hasCards === false ? 0 : Math.max(0, ...S.cards.map(c => c.id || 0))) + 1; S.cards = [...(S.hasCards === false ? [] : S.cards), { id: cid, last4: newLast4(), name: 'JAYANT SHARMA', zone: vv().zone || 0, cash: cv.cash + bonusFor(cv.cash), bonus: bonusFor(cv.cash), rides: [], wallet: false, active: true, log: (bonusFor(cv.cash) ? [{ ic: 'addcash', a: 'Top up', b: 'Added to balance • Today, now', v: cv.cash, inv: 1 }, { ic: 'bonus', a: 'Bonus cash', b: 'Added to balance • Today, now', v: bonusFor(cv.cash) }] : [{ ic: 'addcash', a: 'Top up', b: 'Added to balance • Today, now', v: cv.cash, inv: 1 }]) }, ]; S.cur = S.cards.length - 1; S.tab = 'active'; S.zc = -1; S.hasCards = true; S.cardAdded = true; S.homeToast = ['New card added', `Card •••• ${S.cards[S.cards.length - 1].last4} is ready with SAR ${cv.cash + bonusFor(cv.cash)} cash.`]; return; }
  const v = vv(), keys = vsel(v), n = keys.reduce((a, k) => a + v.q[k] * (VP[k].cnt + (vcat(k) === 'rides' ? FR(VP[k].vid) : 0)), 0);
  const id = (S.hasCards === false ? 0 : Math.max(0, ...S.cards.map(c => c.id || 0))) + 1;
  const c = { id, last4: newLast4(), name: 'JAYANT SHARMA', zone: vv().zone || 0, cash: 0, rides: [], wallet: false, active: true,
    log: [] };
  const pk = pkgAt(c.zone);
  let got = n;
  if (pk) {   // one pack for the visit day chosen on the landing page
    got = withZ(c.zone, () => keys.reduce((a, k) => a + v.q[k] * (VP[k].cnt + FR(VP[k].vid)), 0));
    c.rides = [mkRide(got, got, dayDate(v.day))];
    c.log.unshift({ ic: 'addride', a: keys.map(k => VP[k].ltitle).join(' + '), b: 'Added to card • Today, now', v: got, unit: 1, cat: 'rides', inv: 1 });
  } else keys.forEach(k => { const cat = vcat(k), pn = VP[k].cnt + (cat === 'rides' ? FR(VP[k].vid) : 0); for (let i = 0; i < v.q[k]; i++) c.rides.push(mkPass(cat, pn)); c.log.unshift({ ic: 'addride', a: PCAT[cat].label + ' ' + PASS_NAME + ' · ' + VP[k].ltitle + (v.q[k] > 1 ? ' × ' + v.q[k] : ''), b: 'Added to card • Today, now', v: v.q[k] * pn, unit: 1, cat, inv: 1 }); });
  if (v.cash > 0) { const bn = bonusFor(v.cash); c.cash = v.cash + bn; c.bonus = bn; if (bn) c.log.unshift({ ic: 'bonus', a: 'Bonus cash', b: 'Added to balance • Today, now', v: bn }); c.log.unshift({ ic: 'addcash', a: 'Top up', b: 'Added to balance • Today, now', v: v.cash, inv: 1 }); }
  S.cards = [...(S.hasCards === false ? [] : S.cards), c]; S.cur = S.cards.length - 1; S.tab = 'active'; S.zc = -1; S.hasCards = true; S.cardAdded = true;
  S.homeToast = ['New card added', `Card •••• ${c.last4} is ready with ${got} ${pk ? 'rides' : 'plays'}${v.cash > 0 ? ` and SAR ${v.cash + bonusFor(v.cash)} cash` : ''}.`];
}
function vPay() {
  const o = OPT.pay, v = vv();
  if (o === 'cancel') { OPT.pay = 'ok'; syncOpts(); toast('Apple Pay cancelled', 'Nothing was charged.'); return; }
  if (o === 'offline') { OPT.pay = 'ok'; syncOpts(); toast('No internet', 'Your selection is saved. Try again when you are back online.', 'err'); return; }
  vgo('vproc');
  setTimeout(() => {
    if (S.screen !== 'vproc') return;
    if (o === 'declined') { OPT.pay = 'ok'; syncOpts(); vgo('vfail'); return; }
    OPT.pay = 'ok'; syncOpts();
    if (vkind(v) === 'card' || vCash(v)) vApplyCard();
    if (vkind(v) === 'band') VORDER = Object.assign(JSON.parse(JSON.stringify(v)), { dayLbl: vdayLbl(v) });
    S.vstate = 'paid'; vgo('vdone');
  }, 1600);
}
function venueIntercept(a, el) {
  if (!VSCREENS.includes(S.screen) && !(S.sheet === 'vdetails') && !a.startsWith('v')) return false;
  const v = vv();
  switch (a) {
    case 'back': case 'close':
      if (S.screen === 'vq') { S.screen = 'discover'; S.sheet = null; draw(); return true; }
      if (S.screen === 'vpay') { vgo('vq'); return true; }
      if (VSCREENS.includes(S.screen)) { S.screen = 'discover'; S.sheet = null; draw(); return true; }
      return false;
    case 'vhomecam': VFROMHOME = true; vScanStart(); return true;
    case 'vhomeopen': VFROMHOME = true; S.screen = 'vhome'; S.sheet = null; draw(); return true;
    case 'vreload': location.reload(); return true;
    case 'vexplore': S.draft = blank(); S.v = vNew(); S.vstate = null; S.sheet = null; S.stack = []; S.screen = 'vq'; draw(); return true;
    case 'vhomeapp': S.screen = 'discover'; S.sheet = null; draw(); return true;
    case 'vhomeother': toast(el.dataset.m || 'App', 'Not part of this prototype. Open Camera or webook.'); return true;
    case 'vcashopen': S.vodirect = false; S.vkeys = false; S.vother = false; S.vcashMode = 'venue'; S.vcd = v.cash || 0; go('vcashpg'); vCashFocus(); return true;
    case 'vkp': { const k = el.dataset.k, raw = +(String(S.vcd || '') + k); S.vover = k !== 'back' && raw > vCashCap(); S.vcd = k === 'back' ? Math.floor((S.vcd || 0) / 10) : Math.min(vCashCap(), raw); draw(); return true; }
    case 'vkeys': S.vkeys = !S.vkeys; draw(); return true;
    case 'vlockwhy': S.lockK = el.dataset.k; S.sheet = 'vlockwhy'; draw(); return true;
    case 'vtabswitch': { const k = S.tabK, hadPk = vqty(v) > 0; if (k === 'cash') VKEYS.forEach(x => (v.q[x] = 0)); else v.cash = 0; v.tab = k; S.sheet = null; vAnchorSw(); toast(k === 'cash' ? (hadPk ? 'Packages removed' : 'Switched to cash') : 'Cash removed', 'You can buy one type at a time.'); return true; }
    case 'vlockswitch': { const k = S.lockK; if (k === 'cash') { VKEYS.forEach(x => (v.q[x] = 0)); S.vcashMode = 'venue'; S.vcd = v.cash || 0; S.vkeys = false; S.vother = false; go('vcashpg'); return true; } if (v.cash > 0) v.cash = 0; S.sheet = null; vset(k, 1); draw(); return true; }
    case 'vcashother': S.vodirect = true; S.vkeys = false; S.vother = true; S.vover = false; S.vcd = 0; S.vraw = 0; S.vcashMode = 'venue'; go('vcashpg'); vCashFocus(); return true;
    case 'vcashtier': { const n = +el.dataset.v, sel = '[data-act=vcashtier][data-v="' + n + '"]', topOf = () => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect().top : null; }; v.cash = v.cash === n ? 0 : Math.min(n, vCashCap()); const before = topOf(); draw(); const after = topOf(), bd = document.querySelector('#vbody'); if (before !== null && after !== null && bd) { bd.scrollTop += after - before; bd.dispatchEvent(new Event('scroll')); } return true; } // keep the tapped amount under your finger
    case 'vtier': S.vover = false; S.vcd = Math.min(vCashCap(), +el.dataset.v); S.vother = false; draw(); return true;
    case 'vother': S.vother = true; S.vover = false; S.vcd = 0; draw(); vCashFocus(); return true;
    case 'vtiers': S.vother = false; S.vcd = 0; draw(); return true;
    case 'vbterms': S.btBack = S.sheet || null; S.sheet = 'bterms'; draw(); return true;
    case 'vbtclose': S.sheet = S.btBack || null; S.btBack = null; draw(); return true;
    case 'vqa': S.vover = false; S.vcd = el.dataset.v === 'clear' ? 0 : Math.min(vCashCap(), (S.vcd || 0) + +el.dataset.v); draw(); return true;
    case 'vcashclear': v.cash = 0; draw(); toast('Cash removed', 'Your order no longer includes cash.'); return true;
    case 'vcashgo': if (S.vcashMode === 'card') { S.draft.amount = S.vcd || 0; S.draft.tab = 'cash'; S.sheet = null; S.vcashMode = null; go('pay'); return true; } v.cash = S.vcd || 0; S.stack = []; vgo('vpay'); return true; // straight to Confirm & Pay; back returns to the landing page with the cash kept
    case 'vtab3': { S.vfaq = -1; const k = el.dataset.k, from = vtab(v); if (k === from) return true; if ((k === 'pkg' && v.cash > 0) || (k === 'cash' && vqty(v) > 0)) { S.tabK = k; S.sheet = 'vtabwhy'; draw(); return true; } v.stash = v.stash || {}; v.stash[from] = { q: Object.assign({}, v.q), cash: v.cash || 0 }; VKEYS.forEach(x => (v.q[x] = 0)); v.cash = 0; const s = v.stash[k]; if (s) { Object.assign(v.q, s.q); v.cash = s.cash; } v.tab = k; vAnchorSw(); return true; }
    case 'vflt': {
      // tapping a chip scrolls the page until the chips are pinned under the header, so the new list starts right below them
      const vb0 = document.getElementById('vbody'), st = vb0 ? vb0.scrollTop : 0;
      S.vflt = el.dataset.k; draw();
      requestAnimationFrame(() => {
        const b = document.getElementById('vbody'), sw = b && b.querySelector('.vl3-sw'); if (!b || !sw) return;
        b.scrollTop = st;
        const br = b.getBoundingClientRect(), k = br.height / b.clientHeight || 1, natural = (sw.getBoundingClientRect().bottom - br.top) / k + b.scrollTop;
        b.scrollTo({ top: Math.max(0, natural - 162), behavior: 'smooth' });
      });
      return true;
    }
    case 'vfaqall': S.sheet = 'vfaqall'; draw(); return true;
    case 'vfaq': { const i = +el.dataset.i; S.vfaq = S.vfaq === i ? -1 : i; draw(); return true; }
    case 'vscanDone': clearTimeout(vScanStart.t1); clearTimeout(vScanStart.t2); S.vlock = false; vgo('vq'); vSlideInRight(); return true;
    case 'vexit': if (VFROMPROFILE) { VFROMPROFILE = false; S.screen = 'profile'; S.sheet = null; draw(); return true; } if (VFROMHOME) { S.screen = 'vhome'; S.sheet = null; draw(); return true; } S.screen = 'discover'; S.sheet = null; draw(); return true;
    case 'vday': window.__dayScroll = document.querySelector('#dayRow')?.scrollLeft; v.day = +el.dataset.i; v.cd = null; draw(); return true;
    case 'vdaytoggle': S.calFor = 'v'; S.sheet = 'vcal'; draw(); return true;
    case 'vcalpick': {
      const [y, m, d] = el.dataset.d.split('-').map(Number), off = Math.round((new Date(y, m - 1, d) - TODAY0) / 864e5);
      setDays(off); window.__dayScroll = 0; window.__dayPrevLeft = null; v.cd = null;
      if (S.calFor === 'd') S.draft.day = 0; else v.day = 0;
      S.sheet = null; draw(); return true;
    }
    case 'vinc': if (vqty(v) > 0 && VP[el.dataset.k].kind !== vkind(v)) { S.vkindK = el.dataset.k; S.sheet = 'vkindwhy'; draw(); return true; }
      if (v.cash > 0) { v.cash = 0; toast('Cash removed', 'You can buy one type at a time.'); } vset(el.dataset.k, v.q[el.dataset.k] + 1); vAnchored(a, el.dataset.k); return true;
    case 'vkindgo': { const k = S.vkindK; VKEYS.forEach(x => (v.q[x] = 0)); v.q[k] = 1; S.sheet = null; draw(); toast('Package replaced', VP[k].ltitle + ' added.'); return true; }
    case 'vdec': vset(el.dataset.k, v.q[el.dataset.k] - 1); vAnchored(a, el.dataset.k); return true;
    case 'vinfo': v.det = el.dataset.k; v.dq = Math.max(1, v.q[v.det]); S.sheet = 'vdetails'; draw(); return true;
    case 'vdinc': v.dq = Math.min(VMAX, v.dq + 1); draw(); return true;
    case 'vddec': v.dq = Math.max(1, v.dq - 1); draw(); return true;
    case 'vdAdd': vset(v.det, v.dq); S.sheet = null; draw(); return true;
    case 'vdBook': vset(v.det, v.dq); S.screen = 'vpay'; S.sheet = null; draw(); return true;
    case 'vsum': vToggleSummary(); return true;
    case 'vcontinue':
      if (v.q.p5 >= 2 && !v.q.p10 && !v.dealSeen) { v.dealSeen = 1; S.sheet = 'vdeal'; draw(); return true; }
      vgo('vpay'); return true;
    case 'vdkeep': S.sheet = null; vgo('vpay'); return true;
    case 'vdswitch': { const k = Math.floor(v.q.p5 / 2); v.q.p10 += k; v.q.p5 -= k * 2; S.sheet = null; draw(); toast(isPkg() ? 'Switched to the 10-ride package' : 'Switched to the 10-ride pass', 'You pay less for the same rides.'); return true; }
    case 'vpm': v.pm = el.dataset.k; draw(); return true;
    case 'vagree': v.agree = !v.agree; draw(); return true;
    case 'vpayNow': vPay(); return true;
    case 'vretry': vgo('vpay'); return true;
    case 'vmycard': S.stack = []; S.screen = 'home'; S.sheet = null; S.draft = blank(); draw(); return true;
    case 'vcollect': vgo('vqr'); return true;
    case 'vscan': S.vstate = 'collected'; VORDER = null; draw(); return true;
    case 'vcollectp': S.v = Object.assign(vNew(), JSON.parse(JSON.stringify(VORDER))); S.vstate = null; S.sheet = null; VFROMPROFILE = true; vgo('vqr'); return true;
    case 'vopenqr': vgo('vqr'); return true;
    case 'vsupport': toast('Support chat opens here'); return true;
  }
  return false;
}
/* ---------- Visit date calendar (opens from "Change") ---------- */
const VWD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], VMON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], VMONF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
SHEETS.vcal = function () {
  const v = vv(), today = TODAY0, last = new Date(TODAY0.getFullYear(), TODAY0.getMonth(), TODAY0.getDate() + 60), selOff = DOFF + Math.max(0, S.calFor === 'd' ? S.draft.day : v.day);
  const month = (y, m) => {
    const first = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate(); let cells = '';
    for (let i = 0; i < first; i++) cells += '<span></span>';
    for (let d = 1; d <= n; d++) {
      const dt = new Date(y, m, d), past = dt < today || dt > last, key = y + '-' + (m + 1) + '-' + d, isSel = Math.round((dt - today) / 864e5) === selOff, isToday = +dt === +today;
      cells += past ? `<span class="cd off">${d}</span>` : `<button class="cd ${isSel ? 'on' : ''} ${isToday ? 'td' : ''}" data-act="vcalpick" data-d="${y}-${m + 1}-${d}" aria-label="${VWD[dt.getDay()]} ${d} ${VMONF[m]}">${d}</button>`;
    }
    return `<div class="cal-m"><div class="cal-h">${VMONF[m]} ${y}</div><div class="cal-g">${cells}</div></div>`;
  };
  return `<div class="drawer pri"><div class="dh"><div class="h22">Select visit date</div>${bi('close', 'sheetx')}</div><div class="db"><p class="cal-n top">${S.calFor !== 'e' && isPkg() ? 'Packages are' : 'Entry tickets are'} valid only on the day you select.</p><div class="cal-w">${VWD.map(x => `<span>${x[0]}</span>`).join('')}</div>${(() => { let y = today.getFullYear(), m = today.getMonth(), out = ''; while (new Date(y, m, 1) <= last) { out += month(y, m); m++; if (m > 11) { m = 0; y++; } } return out; })()}</div></div>`;
};

/* ---------- Scan the venue QR: camera -> offer found -> landing ---------- */
SCREENS.vcam = function () {
  const lock = !!S.vlock;
  const i = {
    flash: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12.5 2.5 5 13h5.5l-1 8.5L18 10.5h-5.5z"/></svg>',
    live: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="6.8"/><circle cx="12" cy="12" r="10" stroke-dasharray="1.2 2.6"/></svg>',
    people: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="9" cy="8" r="3"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M16 6.5c1.6.3 2.7 1.6 2.7 3.2M20 19c-.3-1.6-1-2.8-2-3.6"/><path d="M3 3l18 18"/></svg>',
    macro: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="2.6"/><path d="M12 11.6V19M12 15c-2.8.2-4.6-1.2-5-4 2.8-.3 4.6 1 5 4zM12 15c2.8.2 4.6-1.2 5-4-2.8-.3-4.6 1-5 4zM7 20h10"/></svg>',
    dots: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><circle cx="6" cy="6" r="1.8"/><circle cx="12" cy="6" r="1.8"/><circle cx="18" cy="6" r="1.8"/><circle cx="6" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18" cy="12" r="1.8"/><circle cx="6" cy="18" r="1.8"/><circle cx="12" cy="18" r="1.8"/><circle cx="18" cy="18" r="1.8"/></svg>',
    flip: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 0 1 14.5-6l2 2M20.5 12a8.5 8.5 0 0 1-14.5 6l-2-2"/><path d="M20 3.5V8h-4.5M4 20.5V16h4.5"/></svg>',
    link: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z"/></svg>'
  };
  return `<div class="vcam ios2">
    <div class="vc2-top"><button class="vc2-x" data-act="vexit" aria-label="Close">${ic('close', 20)}</button><div class="vc2-ic"><span>${i.flash}<em>A</em></span><span>${i.live}<em>A</em></span><span>${i.people}</span></div></div>
    <div class="vc2-feed${lock ? ' zoomed' : ''}"><div class="vc2-cam"><div class="vc2-bg"></div></div>
      <div class="vc2-frame${lock ? ' lock' : ''}"><i></i><i></i><i></i><i></i></div>${lock ? '<div class="vc-flash"></div>' : ''}
      ${lock ? `<button class="vc2-pill" data-act="vscanDone" aria-label="Open webook.com">${i.link}<span>webook.com</span><b>×</b></button>` : ''}
      <span class="vc2-scan">${ic('qr', 22)}</span><div class="vc2-zoomtag"><span class="z1">1×</span><span class="z2">2×</span></div></div>
    <button class="vc2-macro" data-act="toast" data-m="Macro is not available in the prototype" aria-label="Macro">${i.macro}</button>
    <div class="vc2-shutter" aria-hidden="true"><i></i></div>
    <button class="vc2-dots" data-act="toast" data-m="Camera controls are not available in the prototype" aria-label="More">${i.dots}</button>
    <div class="vc2-modes"><span class="vc2-thumb"></span><div class="vc2-pill2"><span>VIDEO</span><span class="on">PHOTO</span><span>PORTRAIT</span></div><span class="vc2-flip">${i.flip}</span></div>
    <div class="vc-home"></div></div>`;
};
function vLockUI() {
  const f = document.querySelector('.vc2-frame'), feed = document.querySelector('.vc2-feed'); if (!f || !feed) return;
  f.classList.add('lock');
  const fl = document.createElement('div'); fl.className = 'vc-flash'; feed.appendChild(fl); setTimeout(() => fl.remove(), 600);
  const pill = document.createElement('button'); pill.className = 'vc2-pill'; pill.setAttribute('data-act', 'vscanDone'); pill.setAttribute('aria-label', 'Open webook.com');
  pill.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z"/></svg><span>webook.com</span><b>×</b>';
  feed.appendChild(pill);
}
function vScanStart() {
  S = fresh(); S.draft = blank(); S.v = vNew(); S.vstate = null; S.vlock = false; S.screen = 'vcam'; S.sheet = null; draw();
  clearTimeout(vScanStart.t1);
  vScanStart.t1 = setTimeout(() => { if (S.screen !== 'vcam') return; S.vlock = true; vLockUI(); }, 2500);
}
// The header floats over the hero and turns solid once the page scrolls.
function bindVenue() {
  const b = $('#vbody'), h = $('#screen .vq .hdr');
  if (!b || !h) return;
  const tw = $('#vbody .vtagwrap');
  const upd = () => { h.classList.toggle('solid', b.scrollTop > 16); h.classList.toggle('titled', b.scrollTop > 110); if (tw) tw.classList.toggle('stuck', tw.getBoundingClientRect().top <= h.getBoundingClientRect().bottom + 1); };
  // a redraw builds a fresh header: set its scroll state with transitions off so it never replays (flicker)
  const root = $('#screen .vq'); if (root) { root.classList.add('nt'); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('nt'))); }
  b.addEventListener('scroll', upd, { passive: true }); upd();
}

// Add new card flow reuses the venue landing page, packages = digital card only
function vNewCardStart() { const z = (S.draft && S.draft.zone) || 0; S.v = vNew(); S.v.mode = 'card'; S.v.zone = z; S.vstate = null; S.sheet = null; S.screen = 'vq'; S.stack = []; draw(); }

// ---------- iPhone home screen: the starting point of the QR flow ----------
const VAPPS = {
  messages: ['Messages', 'linear-gradient(#66e26f,#1ab93a)', '<path d="M12 5c-4.4 0-8 2.8-8 6.3 0 2 1.2 3.7 3 4.9-.1 1-.6 2-1.3 2.8 1.6-.1 3-.7 4-1.5.7.2 1.5.3 2.3.3 4.4 0 8-2.8 8-6.3S16.4 5 12 5z" fill="#fff"/>'],
  calendar: ['Calendar', '#fff', ''],
  photos: ['Photos', '#fff', '<g transform="translate(12 12)"><ellipse rx="3" ry="5.2" cy="-5" fill="#f9a03f" opacity=".9"/><ellipse rx="3" ry="5.2" cy="-5" transform="rotate(60)" fill="#ffd60a" opacity=".9"/><ellipse rx="3" ry="5.2" cy="-5" transform="rotate(120)" fill="#34c759" opacity=".9"/><ellipse rx="3" ry="5.2" cy="-5" transform="rotate(180)" fill="#32ade6" opacity=".9"/><ellipse rx="3" ry="5.2" cy="-5" transform="rotate(240)" fill="#af52de" opacity=".9"/><ellipse rx="3" ry="5.2" cy="-5" transform="rotate(300)" fill="#ff375f" opacity=".9"/></g>'],
  camera: ['Camera', 'linear-gradient(#d9d9dc,#8e8e93)', '<rect x="3.5" y="7.5" width="17" height="11.5" rx="2.8" fill="#1c1c1e"/><path d="M8.5 7.5l1.1-2h4.8l1.1 2z" fill="#1c1c1e"/><circle cx="12" cy="13.2" r="3.7" fill="#3a3a3c" stroke="#8e8e93" stroke-width="1"/><circle cx="12" cy="13.2" r="1.8" fill="#0a84ff" opacity=".6"/>'],
  maps: ['Maps', 'linear-gradient(#8fd37a,#4aa3e8)', '<path d="M12 4.5a5 5 0 0 0-5 5c0 3.7 5 9.5 5 9.5s5-5.8 5-9.5a5 5 0 0 0-5-5z" fill="#ff3b30"/><circle cx="12" cy="9.5" r="1.9" fill="#fff"/>'],
  weather: ['Weather', 'linear-gradient(#3a8df0,#8cc8ff)', '<circle cx="9.5" cy="9.5" r="3.2" fill="#ffd60a"/><path d="M8 18.5a3.5 3.5 0 0 1 .5-7 4.5 4.5 0 0 1 8.7 1.2A3 3 0 0 1 16.5 18.5z" fill="#fff"/>'],
  notes: ['Notes', 'linear-gradient(#ffe36b,#ffc928)', '<rect x="5" y="5" width="14" height="14" rx="2" fill="#fff"/><path d="M8 9.5h8M8 12.5h8M8 15.5h5" stroke="#c9c9ce" stroke-width="1.2" stroke-linecap="round"/>'],
  webook: ['webook.com', '#000', ''],
  wallet: ['Wallet', 'linear-gradient(#2c2c2e,#000)', '<rect x="4" y="7" width="16" height="3.2" rx="1.2" fill="#ff9f0a"/><rect x="4" y="10.2" width="16" height="3.2" rx="1.2" fill="#ff375f"/><rect x="4" y="13.4" width="16" height="4.6" rx="1.4" fill="#0a84ff"/>'],
  settings: ['Settings', 'linear-gradient(#b7b7bd,#6e6e73)', '<circle cx="12" cy="12" r="6.2" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2.2 1.6"/><circle cx="12" cy="12" r="4" fill="#fff"/><circle cx="12" cy="12" r="1.8" fill="#8e8e93"/>'],
  clock: ['Clock', '#000', '<circle cx="12" cy="12" r="8.5" fill="#fff"/><path d="M12 6.5V12l3.5 2" stroke="#111" stroke-width="1.4" stroke-linecap="round" fill="none"/>'],
  mail: ['Mail', 'linear-gradient(#4aa8ff,#0a6cf0)', '<rect x="4" y="6.5" width="16" height="11" rx="2" fill="#fff"/><path d="m4.8 8 7.2 5.200L19.200 8" stroke="#0a6cf0" stroke-width="1.4" fill="none"/>'],
  phone: ['Phone', 'linear-gradient(#66e26f,#1ab93a)', '<path d="M8.2 5.5 6.3 6.4c-.7.4-1 1.2-.7 2 1.5 4.5 4.7 7.7 9.2 9.2.8.3 1.6 0 2-.7l.9-1.9c.2-.5 0-1-.5-1.3l-2-1c-.4-.2-.9-.1-1.2.2l-.7.8c-1.6-.7-2.8-1.9-3.5-3.5l.8-.7c.3-.3.4-.8.2-1.2l-1-2c-.2-.5-.8-.7-1.3-.5z" fill="#fff"/>'],
  safari: ['Safari', 'linear-gradient(#fff,#e6e6ea)', '<circle cx="12" cy="12" r="8" fill="none" stroke="#0a84ff" stroke-width="1.5"/><path d="M15.5 8.5 13.2 13.2 8.5 15.5 10.8 10.8z" fill="#ff3b30"/>'],
  music: ['Music', 'linear-gradient(#ff5a7a,#fa233b)', '<path d="M16.5 5.5v9.2a2.6 2.6 0 1 1-1.6-2.4V7.8l-5 1v7a2.6 2.6 0 1 1-1.6-2.4V7.5z" fill="#fff"/>']
};
const vAppIcon = (k, label) => {
  const [n, bg, g] = VAPPS[k], act = k === 'camera' ? 'vhomecam' : k === 'webook' ? 'vhomeapp' : 'vhomeother';
  const body = k === 'calendar' ? '<text x="12" y="8.2" text-anchor="middle" font-size="3.6" font-weight="700" fill="#ff3b30" font-family="Inter,sans-serif">MON</text><text x="12" y="18" text-anchor="middle" font-size="10.5" font-weight="400" fill="#111" font-family="Inter,sans-serif">26</text>' : g;
  const inner = k === 'webook' ? '<img src="assets/app-icon.png" alt="" draggable="false">' : '<svg viewBox="0 0 24 24" aria-hidden="true">' + body + '</svg>';
  return '<button class="ioh-app ap-' + k + '" data-act="' + act + '" data-m="' + n + '" aria-label="' + (k === 'camera' ? 'Camera. Scan the venue QR' : k === 'webook' ? 'Open webook' : n) + '"><span class="ioh-ic" style="background:' + bg + '">' + inner + '</span>' + (label === false ? '' : '<span class="ioh-n">' + n + '</span>') + '</button>';
};
SCREENS.vhome = function () {
  const grid = ['calendar', 'photos', 'camera', 'maps', 'clock', 'notes', 'mail', 'webook', 'settings', 'wallet', 'weather'];
  return '<div class="ioh"><div class="ioh-grid"><div class="ioh-wg"><div class="ioh-wc"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="none" stroke="rgba(0,0,0,.1)" stroke-width="6"/><circle cx="32" cy="32" r="28" fill="none" stroke="#34c759" stroke-width="6" stroke-linecap="round"/><rect x="24" y="17" width="16" height="30" rx="3.500" fill="none" stroke="#111" stroke-width="2.600"/><path d="M29 22h6" stroke="#111" stroke-width="2.200" stroke-linecap="round"/></svg></div><b>100%</b><span class="ioh-n">Batteries</span></div>' + grid.map(k => vAppIcon(k)).join('') + '</div>' +
    '<div class="ioh-hint"><span>Tap <b>Camera</b> to scan the venue QR, or open <b>webook</b>.</span></div>' +
    '<div class="ioh-search"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/></svg>Search</div>' +
    '<div class="ioh-dock">' + ['phone', 'safari', 'messages', 'music'].map(k => vAppIcon(k, false)).join('') + '</div></div>';
};

// ---------- sidebar entries ----------
const vStart = fn => () => { S = fresh(); S.draft = blank(); S.v = vNew(); S.vstate = null; fn(); draw(); };
const VF = [
  ['Venue QR · Scan & buy', [
    ['Venue QR · Start · iPhone home screen', () => { VFROMHOME = true; S = fresh(); S.draft = blank(); S.v = vNew(); S.vstate = null; S.screen = 'vhome'; draw(); }],
    ['Venue QR · Scan the QR (camera)', () => { VFROMHOME = false; vScanStart(); }],
    ['Venue QR · Landing → choose package', vStart(() => { S.screen = 'vq'; })],
    ['Venue QR · Card · Confirm & Pay', vStart(() => { S.v.q.p10 = 1; S.screen = 'vpay'; })],
    ['Venue QR · Card · Card issued', vStart(() => { S.v.q.p10 = 1; vApplyCard(); S.screen = 'vdone'; })],
    ['Venue QR · Wristband · Confirm & Pay', vStart(() => { S.v.q.u1 = 1; S.screen = 'vpay'; })],
    ['Venue QR · Wristband · Collect (order QR)', vStart(() => { S.v.q.u1 = 1; VORDER = Object.assign(JSON.parse(JSON.stringify(S.v)), { dayLbl: vdayLbl(S.v) }); S.screen = 'vqr'; })]]],
];
FLOWS.push(...VF); syncFlows.last = null; renderFlows();

// The prototype opens on the iPhone home screen: tap Camera for the QR flow, or open webook.
VFROMHOME = true;
S.screen = 'vhome'; S.sheet = null; draw();
$('#reset').onclick = () => { ACTIVE_FLOW = null; S = fresh(); S.draft = blank(); S.screen = 'vhome'; VFROMHOME = true; draw(); };


// Left-side switcher: view the prototype as a user with a card or without one.
function syncCardSwitch() {
  document.querySelectorAll('#ticketSw button').forEach(b => { const on = (b.dataset.ts === 'has') === (OPT.ticket !== 'no'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  updateIntroInfo();
  USER_HAS = S.hasCards !== false;
  // the offer colour only shows on screens that use it: package landings, My cards and the purchase flow
  const oc = document.querySelector('.intro .acc-sec[data-sec="settings"]'); if (oc) oc.hidden = ['vhome', 'vcam', 'discover', 'profile'].includes(S.screen);
  const has = S.hasCards !== false;
  document.querySelectorAll('#cardSw button').forEach(b => { const on = (b.dataset.cs === 'has') === has; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}
{
  const _draw = draw;
  draw = function () { _draw.apply(this, arguments); syncCardSwitch(); };
}
document.getElementById('cardSw').addEventListener('click', e => {
  const b = e.target.closest('button[data-cs]'); if (!b) return;
  const has = b.dataset.cs === 'has';
  if ((S.hasCards !== false) === has) return;
  USER_HAS = has; S.hasCards = has; S.sheet = null; S.stack = [];
  if (!['discover', 'profile'].includes(S.screen)) S.screen = 'discover';
  ACTIVE_FLOW = null; draw(); syncFlows();
});
syncCardSwitch();

// Escape closes the order summary in the bottom bar
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.screen === 'vq' && S.v && S.v.sumOpen) vToggleSummary(false); });

// The "Start here" card follows the page (or sheet) you are on.
var SHEET_INFO = {
  vkindwhy: ['Replace package', 'Only one kind of package can be bought at a time.'],
  vfaqall: ['FAQs', 'All questions for this zone’s card setup.'],
  vtabwhy: ['One type per order', 'Packages and cash can’t be purchased together. Switch, or keep what you chose.'],
  vdetails: ['Package details', 'What you get, where you can use your rides and what to know before you buy.'],
  details: ['Package details', 'What you get, where you can use your rides and what to know before you buy.'],
  vcashsheet: ['Add cash', 'Bonus cash comes with exactly ' + btList() + '.'],
  bterms: ['Bonus cash terms', 'How the bonus works: amounts, rides only, no refunds.'],
  vdeal: ['Cheaper package', 'A bigger package gives the same rides for less. Switch or keep your choice.'],
  deal: ['Cheaper package', 'A bigger package gives the same rides for less. Switch or keep your choice.'],
  vcal: ['Select visit date', 'Pick the day you will visit. Entry tickets are valid only on that day.'],
  zone: ['Choose zone', 'Pick the zone where the new card will be used.'],
  activity: ['Recent activity', 'Top ups, rides used and payments on this card.'],
  remove: ['Remove card', 'Confirm before the card is removed from your account.'],
  refund: ['Refund status', 'Shows where the money for a failed order is, and when it reaches the original payment method.'],
  cfilter: ['Filter cards', 'Show active or inactive cards, and cards from one zone.'],
  faq: ['FAQs', 'Short answers about rides, cash, bonus and refunds. The questions change with the event setup.'],
  how: ['How rides work', 'A short explainer: choose a day, rides land on your card, scan at the ride.']
};
var PAGE_INFO = {
  'iOS Home': ['Start here', 'iPhone home screen', 'Open Camera to scan the venue QR, or open webook to explore the app.'],
  'WBK Home': ['You are on', 'WBK Home', 'A “You are at <zone>” section shows the card to pay with and opens its QR. Below it are the events. With the Ticket Upgrade flow selected, a ticket upgrade card sits above them.'],
  'Profile': ['You are on', 'Profile', 'Up to six Tap & Play cards in a row, then See all. Add card sits next to them.'],
  'All cards': ['You are on', 'All cards', 'Every card in a wallet-style deck, lowest card number in front. Scroll, swipe or tap a card behind it to bring it forward. The deck loops.'],
  'F05b · Select card to pay': ['You are on', 'Select card to pay', 'The same deck, opened from the QR screen with an All chip and zone chips. Pick the card to pay with.'],
  'F05 · Show QR to pay': ['You are on', 'Show QR to pay', 'Zone name and short card number above the QR, then your Play Passes and Cash balance. The sleeve at the bottom holds this card and the next two.'],
  'F04 · Add cash': ['You are on', 'Add cash', 'A full page, not a sheet. Pick a cash amount or bonus tier, or tap Other amount to type your own.'],
  'Venue QR · Scan the QR (camera)': ['You are on', 'Camera', 'Zoom in on the QR, then tap the webook.com banner to open the offer.'],
  'Venue QR · Landing → choose package': ['You are on', 'Package landing page', 'Pick rides, skill games or activities, or add cash. No date to choose. The layout follows the Landing page switch: V1 tabs, V2 one type at a time, V3 one package list. Good to know sits at the bottom.'],
  'Venue QR · Card · Confirm & Pay': ['You are on', 'Confirm & Pay', 'Check the order, then pay with Apple Pay.'],
  'Venue QR · Card · Card issued': ['You are on', 'Payment successful', 'Your digital card is ready in My cards.'],
  'Venue QR · Wristband · Confirm & Pay': ['You are on', 'Confirm & Pay', 'Check the order, then pay with Apple Pay.'],
  'Venue QR · Wristband · Collect (order QR)': ['You are on', 'Collect your wristband', 'Show the order QR at a venue counter. Tap the QR to simulate the staff scan.'],
  'My cards': ['You are on', 'My cards', 'One card at a time with its balances, packages and ways to add a Play Pass or cash. Tap the card to show its QR. Change card, or the grey card behind it, opens All cards.']
};
// What the user state (card / no card) changes on each page, and what to try there.
var STATE_INFO = {
  'iOS Home': { has: 'You already have a Tap & Play card. Buying at the venue adds another one.', none: 'You have no card yet. Your first purchase at the venue creates it.', act: 'Tap Camera to scan the venue QR, or open webook.' },
  'WBK Home': { has: 'At the venue (by location) the card to pay with shows here. Use Location in Settings to switch between At the venue and Away.', none: 'Without a card there is no card to pay with on home.', act: 'Open Bookings from the bottom bar, or pick the Ticket Upgrade flow to see the upgrade card.' },
  'Profile': { has: 'Up to six cards sit in a scroller, followed by See all. Add card is beside them.', none: 'You see the cards you can get, and a Get card prompt.', act: 'Tap See all for the card deck, or tap a card to open it in My cards.' },
  'All cards': { has: 'The Active / Inactive dropdown switches the list. Zone chips narrow it down, and tapping a chip again clears it.', none: 'All cards is only reached with a card, so switch to Has card.', act: 'Scroll the deck or tap a card behind the front one, then tap View card.' },
  'F05b · Select card to pay': { has: 'Cards with no cash and no passes are greyed out and can’t be picked.', none: 'Select card to pay is only reached with a card.', act: 'Scroll the deck, then tap Pay with this card. The card slides into the sleeve on the QR screen.' },
  'F05 · Show QR to pay': { act: 'Tap the sleeve to switch card, or tap a balance to simulate a payment.' },
  'My cards': { has: 'Your card shows its rides and cash, with options to add more. The zone and short card number appear in the header as you scroll.', none: 'My cards is only reached with a card, so switch to Has card to explore it.', act: 'Scroll to shrink the card, tap it to open All cards, add rides or cash, or show the QR.' },
  'Venue QR · Scan the QR (camera)': { act: 'Wait for the 2× zoom, then tap the webook.com banner.' },
  'Venue QR · Landing → choose package': { has: 'Cash or a digital card package is added to a new card, and the card list grows.', none: 'This purchase creates your first card.', act: 'Choose a day, then a package or a cash amount (Other amount opens its own page), then tap Continue. Tap the price to see the order summary.' },
  'Venue QR · Card · Confirm & Pay': { act: 'Check the order, then tap Pay with Apple Pay.' },
  'Venue QR · Wristband · Confirm & Pay': { act: 'Check the order, then tap Pay with Apple Pay.' },
  'Venue QR · Card · Card issued': { has: 'The new card is added to your existing cards.', none: 'This is your first card.', act: 'Tap Go to my card.' },
  'Venue QR · Wristband · Collect (order QR)': { act: 'Tap the QR to simulate the staff scan and see the collected state.' },
  'F02/F09 · Add Play Pass': { tkY: 'Passes have no date. Your entry ticket sets your visit day.', tkN: 'Passes have no date, so nothing needs to be chosen first.', act: 'Pick a kind and a pass, then Continue.' },
  'F04 · Add cash': { act: 'Pick an amount or a bonus tier, or tap Other amount and type one.' },
  'F06 · Add new card': { act: 'Pick a zone, then a package.' },
  'F10 · Payment failed': { act: 'Tap Try again.' },
  vdetails: { act: 'Change the quantity, then tap Add to cart or Book now.' },
  details: { act: 'Change the quantity, then tap Add to cart or Book now.' },
  vcashsheet: { act: 'Pick a bonus amount, or tap Other amount to type one.' },
  bterms: { act: 'Read the terms, then tap Got it.' },
  vdeal: { act: 'Tap Switch to save, or continue with your selection.' },
  deal: { act: 'Tap Switch to save, or continue with your selection.' },
  vcal: { act: 'Tap a day, or scroll for the next months.' }
};
// Packages + Cash: the same side notes with the date-based ride pack wording
const pkgNote = s => [['your Play Passes and Cash balance', 'your Rides balance and Cash balance'], ['Pick rides, skill games or activities, or add cash. No date to choose.', 'Pick a visit date and a package, or add cash.'], ['add a Play Pass or cash', 'add rides or cash'], ['no cash and no passes', 'no cash and no rides'], ['Passes have no date. Your entry ticket sets your visit day.', 'The visit day is preselected from your entry ticket.'], ['Passes have no date, so nothing needs to be chosen first.', 'No entry ticket, so nothing is preselected. Choose the day yourself.'], ['Pick a kind and a pass, then Continue.', 'Pick a day and a package, then Continue.']].reduce((x, [a, b]) => x.split(a).join(b), s);
function updateIntroInfo() {
  const box = document.querySelector("#intro .in-now"); if (!box || !PAGE_INFO || !SHEET_INFO) return;
  const pkg = isPkg(), lead = document.querySelector('#intro .in-lead');
  if (lead) { if (!lead.dataset.base) lead.dataset.base = lead.textContent; const x = pkg ? 'One card for every ride at the venue. Buy rides or cash in the app, or scan the QR at the gate and be riding in a minute.' : lead.dataset.base; if (lead.textContent !== x) lead.textContent = x; }
  let k = 'You are on', t, d, key = null;
  if (S.screen === 'vq' && S.v && S.v.sumOpen) { [t, d] = ['Order summary', 'Date, items, unlocked offer and the total for your basket.']; key = 'vq-sum'; }
  else if (S.sheet && SHEET_INFO[S.sheet]) { [t, d] = SHEET_INFO[S.sheet]; k = 'Sheet open'; key = S.sheet; }
  else {
    const it = currentFlowItem(), p = PAGE_INFO[it]; key = it;
    if (p) [k, t, d] = p; else { t = it.replace(/^(Venue QR|Before) · /, ''); d = FLOW_DESC[it] || ''; }
  }
  if (pkg && key === 'vcal' && S.calFor !== 'e') d = 'Pick the day you will visit. Packages are valid only on that day.';
  const alt = pkg && PKG_FLOW[key];
  if (alt) { if (alt[0]) t = alt[0].replace(/^Physical card · /, ''); if (alt[1]) d = alt[1] + (PAGE_INFO[key] ? '.' : ''); }
  const si = STATE_INFO[key] || {}, has = S.hasCards !== false;
  const tk = OPT.ticket !== 'no';
  let state = si.has || si.none ? (has ? si.has : si.none) : '', tkText = si.tkY ? (tk ? si.tkY : si.tkN) : '', act = si.act || '';
  if (pkg) { d = pkgNote(d || ''); state = pkgNote(state || ''); tkText = pkgNote(tkText || ''); act = pkgNote(act); }
  const sig = [k, t, d, has, state, tk, tkText, act].join('|');
  if (box.dataset.sig === sig) return; box.dataset.sig = sig;
  box.innerHTML = '<span class="in-k"></span><b></b><p></p><div class="in-rows"></div>';
  box.querySelector('.in-k').textContent = k; box.querySelector('b').textContent = t; box.querySelector('p').textContent = d;
  const rows = box.querySelector('.in-rows');
  const row = (label, text) => { const r = document.createElement('div'); r.className = 'in-row'; const l = document.createElement('span'); l.textContent = label; const x = document.createElement('p'); x.textContent = text; r.append(l, x); rows.append(r); };
  if (state) row('User state · ' + (has ? 'Has card' : 'No card'), state);
  if (tkText) row('Entry ticket · ' + (tk ? 'Has ticket' : 'No ticket'), tkText);
  if (act) row('Try', act);
  if (box.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) box.animate([{ opacity: .4, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
updateIntroInfo();

// Entry ticket switch (default: has a ticket)
document.getElementById('ticketSw')?.addEventListener('click', e => {
  const b = e.target.closest('button[data-ts]'); if (!b) return;
  const has = b.dataset.ts === 'has'; if ((OPT.ticket !== 'no') === has) return;
  OPT.ticket = has ? 'yes' : 'no'; S.draft = blank(); draw();
});
syncCardSwitch();

// keyboard open? (visual viewport shrinks when the native keypad shows)
if (window.visualViewport) { const vvk = () => document.documentElement.classList.toggle("kbopen", window.innerHeight - window.visualViewport.height > 120); window.visualViewport.addEventListener("resize", vvk); vvk(); }
