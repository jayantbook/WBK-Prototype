// General sale for an event with a seat map (Elissa & Wael Jassar Concert), after the live app, shared by DS3 and the existing design.
// Two steps with the new ticket selection (newPick): 1 js/seat-pick.js, 2 Review and pay, one page (js/review-pay.js). Else, the Existing design in
// Recommended, three: 1 Select tickets (seat map, tap a section, then a seat), 2 Review, 3 Pay. "Check resell" leads to the event's Resell lists.
// Each design keeps the state object (st) and wires the actions: EBUY.act(name, el, st) changes st and says what the design must do next.
// Styles: css/event-buy.css (the existing design sets its own colours with --eb-* in existing/css/existing.css).
(function () {
  // tiers: [tile letters, name, price, colour class]
  const T = {
    vv: ['VV', 'VVIP Wings', 1300, 'o'], vip: ['VI', 'VIP', 950, 'r'], a: ['A', 'A Center', 695, 'y'],
    bc: ['B', 'B Center', 595, 'p'], br: ['B', 'B Right & Left', 495, 'p'], cc: ['C', 'C Center', 450, 'g'], cr: ['C', 'C Right & Left', 375, 'p'],
  };
  // the price chips above the map, cheapest first (as in the app)
  const CHIPS = ['cr', 'cc', 'br', 'bc', 'a', 'vip', 'vv'];
  // sections on the map: [id, tier, label, x, y, w, h] in a 320 x 300 drawing
  const SEC = [
    ['VVIP', 'vv', 'VVIP', 40, 44, 240, 40], ['VIP', 'vip', 'VIP', 36, 90, 248, 42],
    ['A8', 'a', 'A8', 8, 140, 56, 34], ['A7', 'a', 'A7', 68, 140, 58, 34], ['A6', 'a', 'A6', 130, 140, 60, 34], ['A5', 'a', 'A5', 194, 140, 58, 34], ['A4', 'a', 'A4', 256, 140, 56, 34],
    ['B8', 'br', 'B8', 8, 182, 56, 44], ['B7', 'bc', 'B7', 68, 182, 58, 44], ['B6', 'bc', 'B6', 130, 182, 60, 44], ['B5', 'bc', 'B5', 194, 182, 58, 44], ['B4', 'br', 'B4', 256, 182, 56, 44],
    ['C8', 'cr', 'C8', 8, 234, 56, 44], ['C7', 'cc', 'C7', 68, 234, 89, 44], ['C6', 'cc', 'C6', 163, 234, 89, 44], ['C5', 'cr', 'C5', 256, 234, 56, 44],
  ];
  const ROWS = ['CC', 'DD', 'EE', 'FF', 'GG'], PER = 8, HOLD = 5 * 60;   // seats per row; 5 minutes to finish, from the first seat
  const secOf = id => SEC.find(s => s[0] === id);
  // stands with nothing left: greyed on the map, a tap only says so. How many follows the organiser's "Tickets sold"
  // (resale setup rstage): under X% none, X% or more the cheapest stands (all of C, B Right & Left) and A8, sold out every stand.
  // The cheaper seats go first, so at 65% the higher tiers (B Center, most of A, VIP, VVIP) still have seats.
  const FEW = ['C8', 'C7', 'C6', 'C5', 'B8', 'B4', 'A8'];
  const stage = () => { let v = window.__uCtx && window.__uCtx().U.rstage;
    if (!v) { try { v = (JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}).rstage; } catch (e) {} }
    return v || 'low'; };   // default: under 65% sold
  const isGone = id => { const v = stage(); return v === 'out' || (v === 'high' && FEW.includes(id)); };
  // a price is sold out when every stand at that price is (its chip above the map turns grey)
  const tierGone = k => SEC.filter(s => s[1] === k).every(s => isGone(s[0]));
  // the cheapest price still on sale, for "From …" on the event page and the Resell lists; 0 when everything is sold out
  const fromPrice = () => { const k = CHIPS.find(c => !tierGone(c)); return k ? T[k][2] : 0; };
  // is the ticket type at this price sold out? (the Ticket types list on the event page)
  const priceGone = price => { const k = CHIPS.find(c => T[c][2] === price); return !!k && tierGone(k); };
  // a few seats in every row are already sold (same every time)
  const sold = (sec, r, n) => ((sec.charCodeAt(1) || 7) * 7 + r * 5 + n * 3) % 5 === 0;
  const seatId = (sec, row, n) => sec + '|' + row + '|' + n;
  const seat = id => { const [sec, row, n] = id.split('|'), s = secOf(sec), t = T[s[1]]; return { sec, row, n: +n, tier: s[1], t, label: s[2] }; };
  const num = n => n.toLocaleString('en', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const r2 = n => Math.round(n * 100) / 100;
  // what is being bought, as tickets: a resell list (st.lot) or the tickets picked on the new seat selection (st.cart), both from js/seat-pick.js; else the seats of the map below
  const items = st => st.lot ? st.lot.tk : st.cart ? st.cart : tickets({ seats: st.sel });
  const total = st => r2((st.lot ? st.lot.cost.total : items(st).reduce((a, t) => a + t.price, 0)) + (st.ehsan ? 5 : 0));
  const sv = (d, w = 22, sw = 1.8) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    x: sv('<path d="M6 6l12 12M18 6 6 18"/>'), back: sv('<path d="m15 6-6 6 6 6"/>'), up: sv('<path d="m6 15 6-6 6 6"/>', 18), down: sv('<path d="m6 9 6 6 6-6"/>', 18),
    check: sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 18, 2.6), zoomOut: sv('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2M8 11h6"/>', 22, 2.2),
    info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', 22, 2.2), hand: sv('<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 7 17.5L5 13.5a1.4 1.4 0 0 1 2.3-1.5L9 14"/>', 22, 1.5),
    card: sv('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 9.5h18"/>', 28, 1.6), wallet: sv('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/>', 26, 1.6),
    promo: sv('<circle cx="12" cy="12" r="9"/><path d="m8.5 15.5 7-7"/><circle cx="9" cy="9" r=".8"/><circle cx="15" cy="15" r=".8"/>', 26, 1.6),
    lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10V7.5a5 5 0 0 1 10 0V10h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1Zm2 0h6V7.5a3 3 0 0 0-6 0V10Z"/></svg>',
    apple: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8-.7 0-1.8-.8-3-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 6.9 1.2 9.1.8 1.1 1.7 2.3 2.9 2.3 1.1 0 1.6-.7 3-.7s1.8.7 3 .7c1.2 0 2-1.1 2.8-2.2.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-1-2.5-3.6ZM14.1 5.8c.6-.8 1.1-1.8 1-2.8-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.7-1 2.7 1 .1 2-.5 2.7-1.3Z"/></svg>',
    heart: sv('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z"/>', 24, 1.8),
  };
  // Order summary sheet over the Select tickets footer, laid out like the other event pages' summary (DS3 .vsum in js/events.js):
  // close, the date, one row per ticket type, then the total. Seats are added or removed on the map.
  const CAL = '<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M6.5 1.5h1.5V3h4V1.5h1.5V3h1.25A2.25 2.25 0 0 1 17 5.25v9.5A2.25 2.25 0 0 1 14.75 17h-9.5A2.25 2.25 0 0 1 3 14.75v-9.5A2.25 2.25 0 0 1 5.25 3H6.5V1.5ZM4.5 7.5v7.25c0 .41.34.75.75.75h9.5c.41 0 .75-.34.75-.75V7.5h-11Zm0-1.5h11v-.75a.75.75 0 0 0-.75-.75h-9.5a.75.75 0 0 0-.75.75V6Z"/><path d="M6.5 9.5h1.5V11H6.5zM9.25 9.5h1.5V11h-1.5zM12 9.5h1.5V11H12zM6.5 12.25H8v1.5H6.5zM9.25 12.25h1.5v1.5h-1.5z"/></svg>';
  // one row per ticket type with its seats under it, grouped by section and row ("A6 · Row CC · Seats 22, 21")
  function typeRows(sel, o) {
    if (typeof sel[0] === 'object') { const by = {}; sel.forEach(t => (by[t.type] = by[t.type] || []).push(t));   // tickets (items) instead of seat ids
      return Object.keys(by).map(k => { const l = by[k], g = {}; l.filter(t => t.seat).forEach(t => (g[t.section + ' · Row ' + t.row] = g[t.section + ' · Row ' + t.row] || []).push(t.seat));
        const sub = Object.keys(g).map(x => `${x} · ${g[x].length === 1 ? 'Seat' : 'Seats'} ${g[x].sort((p, q) => p - q).join(', ')}`).join('<br>') || l[0].sub || '';
        return `<div class="eb-vs-r"><span>${l.length} × ${k}<small>${sub}</small></span>${o.sar(num(r2(l.reduce((a, t) => a + t.price, 0))))}</div>`; }).join(''); }
    const by = {}; sel.forEach(id => { const k = seat(id).tier; by[k] = (by[k] || 0) + 1; });
    const seatsOf = k => { const g = {}; sel.map(seat).filter(x => x.tier === k).forEach(x => { const key = x.label + ' · Row ' + x.row; (g[key] = g[key] || []).push(x.n); });
      return Object.keys(g).map(key => `${key} · ${g[key].length === 1 ? 'Seat' : 'Seats'} ${g[key].sort((p, q) => q - p).join(', ')}`).join('<br>'); };
    return Object.keys(T).filter(k => by[k]).map(k => `<div class="eb-vs-r"><span>${by[k]} × ${T[k][1]}<small>${seatsOf(k)}</small></span>${o.sar(num(by[k] * T[k][2]))}</div>`).join('');
  }
  function sumSheet(st, ev, o) {
    const rows = typeRows(st.lot || st.cart ? items(st) : st.sel, o);
    return `<div class="eb-vsum" role="region" aria-label="Order summary"><div class="eb-vs-h" role="button" tabindex="0" ${o.a}="eb_sum" aria-expanded="true" aria-label="Close order summary"><b>Order summary</b>${I.x}</div><div class="eb-vs-d">${CAL}${ev.when.split(' · ')[0]}</div>${rows}<div class="eb-vs-t"><span>Total</span>${o.sar(num(newPick(st.evId) ? RPAY.bill(st).t : total(st)))}</div></div>`;
  }
  const tile = (k, cls = '') => `<span class="eb-tile t-${T[k][3]} ${cls}" aria-hidden="true">${T[k][0]}</span>`;
  const left = st => Math.max(0, HOLD - Math.floor((Date.now() - st.t0) / 1000));
  const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  // the whole seat map (sections) or one section's seats
  function map(st, a) {
    if (!st.zoom) {
      const box = s => isGone(s[0]) ? `<g class="eb-sec off" role="button" tabindex="0" ${a}="eb_toast" data-m="${s[2]} is sold out" aria-label="${s[2]}, ${T[s[1]][1]}, sold out"><rect x="${s[3]}" y="${s[4]}" width="${s[5]}" height="${s[6]}" rx="4"/><text x="${s[3] + s[5] / 2}" y="${s[4] + s[6] / 2 - (s[6] > 36 ? 2 : 1)}" text-anchor="middle">${s[2]}</text><text class="eb-so" x="${s[3] + s[5] / 2}" y="${s[4] + s[6] / 2 + (s[6] > 36 ? 10 : 9)}" text-anchor="middle">Sold out</text></g>`
        : `<g class="eb-sec t-${T[s[1]][3]}" role="button" tabindex="0" ${a}="eb_zoom" data-s="${s[0]}" aria-label="${s[2]}, ${T[s[1]][1]}, from ${T[s[1]][2]} riyals"><rect x="${s[3]}" y="${s[4]}" width="${s[5]}" height="${s[6]}" rx="4"/><text x="${s[3] + s[5] / 2}" y="${s[4] + s[6] / 2 + 4}" text-anchor="middle">${s[2]}</text></g>`;
      return `<svg class="eb-map" viewBox="0 0 320 290" role="group" aria-label="Seat map. Tap a section to see its seats"><rect class="eb-stage" x="110" y="6" width="100" height="28" rx="2"/><text class="eb-stage-t" x="160" y="24" text-anchor="middle">STAGE</text>${SEC.map(box).join('')}</svg>`;
    }
    const s = secOf(st.zoom);
    const rows = ROWS.map((row, r) => `<div class="eb-row"><span class="eb-rl">${row}</span>${Array.from({ length: PER }, (_, i) => {
      const n = 24 - i, id = seatId(s[0], row, n), off = sold(s[0], r, i), on = st.sel.includes(id), pk = st.pick === id;
      return off ? `<span class="eb-seat off" aria-hidden="true"></span>` : `<button class="eb-seat t-${T[s[1]][3]}${on ? ' on' : ''}${pk ? ' pk' : ''}" ${a}="eb_seat" data-id="${id}" aria-pressed="${on}" aria-label="Row ${row}, seat ${n}, ${num(T[s[1]][2])} riyals">${on ? I.check : ''}</button>`;
    }).join('')}</div>`).join('');
    return `<div class="eb-seats" role="group" aria-label="Seats in ${s[2]}"><p class="eb-secname">${s[2]} · ${T[s[1]][1]}</p>${rows}</div>`;
  }

  function hdr(st, ev, a, o) {
    const s = left(st), pct = s / HOLD, two = newPick(o && o.id), rp = two && st.step === 2;
    return `<div class="eb-hdr">${st.step > 1 ? `<button class="eb-rb" ${a}="eb_back" aria-label="Back">${I.back}</button>` : ''}<span class="eb-tt">${rp ? '<b>Review and pay</b>' : `<b>${ev.name}</b><small>${ev.date} · ${ev.edp.place}</small>`}</span>
      ${items(st).length ? `<span class="eb-timer" role="timer" aria-label="Time left to finish: ${clock(s)}"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20"/><circle class="arc" cx="22" cy="22" r="20" style="stroke-dashoffset:${(125.7 * (1 - pct)).toFixed(1)}"/></svg><span class="eb-clock">${clock(s)}</span></span>` : ''}
      <button class="eb-rb eb-cur" ${a}="eb_toast" data-m="Prices are in Saudi riyals" aria-label="Currency">${o.sar('')}</button><button class="eb-rb" ${a}="eb_close" aria-label="Close">${I.x}</button></div>
      <div class="eb-steps" aria-label="Step ${st.step} of ${two ? 2 : 3}">${(two ? [1, 2] : [1, 2, 3]).map(n => `<i class="${n <= st.step ? 'on' : ''}"></i>`).join('')}</div>`;
  }

  function price(st, o) {
    const t = total(st), sub = r2(t / 1.15), c = st.lot && st.lot.cost;
    // a resell list: the seller's price, the resell fee and VAT, as on the resell checkout (js/resale-lists.js)
    if (c) return `<h2 class="eb-h2">Price details</h2><dl class="eb-sum"><div><dt>Subtotal</dt><dd>${o.sar(num(c.sub))}</dd></div><div><dt>Resell.webook.com fees</dt><dd>${o.sar(num(c.fee))}</dd></div><div><dt>VAT 15%</dt><dd>${o.sar(num(c.vat))}</dd></div>${st.ehsan ? `<div><dt>Ehsan</dt><dd>${o.sar('5')}</dd></div>` : ''}<div class="tot"><dt>Total <small>VAT Included</small></dt><dd>${o.sar(num(t))}</dd></div></dl>`;
    return `<h2 class="eb-h2">Price details</h2><dl class="eb-sum"><div><dt>Subtotal</dt><dd>${o.sar(num(sub))}</dd></div><div><dt>VAT 15%</dt><dd>${o.sar(num(r2(t - sub)))}</dd></div><div class="tot"><dt>Total <small>VAT Included</small></dt><dd>${o.sar(num(t))}</dd></div></dl>`;
  }
  const list = (st, o) => st.lot || st.cart ? items(st).map(x => `<div class="eb-tk"><span class="eb-tile t-${x.tone} wide" aria-hidden="true">${x.code}</span><span class="tx"><b>${x.type.toUpperCase()}</b><small>${x.seat ? `Section: ${x.section} - Row: ${x.row} - Seat: ${x.seat}` : x.sub || ''}</small></span><span class="eb-pr">${o.sar(num(x.price))}</span></div>`).join('') : st.sel.map(id => { const x = seat(id); return `<div class="eb-tk">${tile(x.tier, 'wide')}<span class="tx"><b>${x.t[1].toUpperCase()}</b><small>Section: ${x.label} - Row: ${x.row} - Seat: ${x.n}</small></span><span class="eb-pr">${o.sar(num(x.t[2]))}</span></div>`; }).join('');

  // st: { step, zoom, pick, sel: [seat ids], ehsan, method: 'apple' | 'card', credits, agree, err, t0 }
  // o: { a: action attribute, A: assets folder, sar, logos: payment logos (js/paylogos.js order), scroll: the design's scroll class }
  // the app's Payment method list (DS3 .vpm, library "pay-method": SCREENS.pay, events.js, venue.js, upgrades.js),
  // shared with the resale Confirm & pay (js/resale-lists.js). total: the amount the "You will pay" line shows
  const CHK = '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path transform="translate(0.76 1.44)" fill-rule="evenodd" d="M14.47 1.18 L5.63 13.32 L0 8.9 L1.24 7.33 L5.24 10.47 L12.85 0 L14.47 1.18 Z"/></svg>';
  const CARD = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path transform="translate(2 4)" fill-rule="evenodd" d="M0 1 C0 0.45 0.45 0 1 0 L19 0 C19.55 0 20 0.45 20 1 L20 15 C20 15.55 19.55 16 19 16 L1 16 C0.45 16 0 15.55 0 15 L0 1 Z M2 2 L2 5 L18 5 L18 2 L2 2 Z M18 7 L2 7 L2 14 L18 14 L18 7 Z M4 10 C4 9.45 4.45 9 5 9 L8 9 C8.55 9 9 9.45 9 10 C9 10.55 8.55 11 8 11 L5 11 C4.45 11 4 10.55 4 10 Z"/></svg>';
  // the app's Pay with Apple Pay button (DS3 .apbtn, as on the other checkouts' docks)
  const applePay = (o, act, off) => `<button class="apbtn eb-apbtn" ${o.a}="${act}" aria-disabled="${!!off}"><span class="apin"><span class="apw">Pay with</span><img class="apimg" src="${o.R}apple-pay-black.png" alt="Apple Pay" width="55" height="22" draggable="false"></span></button>`;
  function payWith(m, o, act, total) {
    const opt = (k, icon, label) => `<button class="vpm-b${m === k ? ' on' : ''}" role="radio" aria-checked="${m === k}" ${o.a}="${act}" data-k="${k}"><span class="vpm-ic${k === 'apple' ? ' ap' : ''}">${icon}</span><span class="vpm-l">${label}</span><span class="vpm-r">${m === k ? CHK : ''}</span></button>`;
    return `<div class="vpm-wrap eb-vpm"><div class="h22">Payment method</div>${total != null ? `<p class="vpm-pay">You will pay ${o.sar(total)}</p>` : ''}<div class="vpm" role="radiogroup" aria-label="Payment method">${opt('apple', `<img class="ap-logo" src="${o.R}apple-pay-logo.png" alt="" width="36" height="24" draggable="false">`, 'Apple Pay')}${opt('card', CARD, 'Debit or credit card')}</div>
      <div class="vpm-sec">${CHK}Safe 100% secured payment</div><div class="paylogos">${(o.logos || []).map(l => `<span class="pl">${l}</span>`).join('')}</div></div>`;
  }
  function html(st, ev, o) {
    if (st.step === 1 && newPick(o.id)) return SPICK.html(st, ev, o);   // the new seat selection, resell on the map
    if (st.step === 2 && newPick(o.id)) return RPAY.html(st, ev, o);   // Review and pay on one page
    const a = o.a, n = items(st).length, t = total(st), P = o.A + ev.poster;
    let body = '', foot = '';
    if (st.step === 1) {
      const pk = st.pick && seat(st.pick);
      body = `<h1 class="eb-h1">Select tickets</h1><div class="eb-mapbox"><div class="eb-chips">${CHIPS.map(k => tierGone(k) ? `<span class="eb-chip off">${tile(k)}${o.sar(num(T[k][2]))}<span class="eb-sr">, sold out</span></span>` : `<span class="eb-chip">${tile(k)}${o.sar(num(T[k][2]))}</span>`).join('')}</div>
        <p class="eb-hint">${st.zoom ? 'Tap a seat to choose it' : stage() === 'out' ? 'All tickets are sold out' : 'Tap a section to see its seats'}${stage() === 'out' && !st.zoom ? '' : I.hand}</p><div class="eb-stagebox">${map(st, a)}</div>
        ${pk ? `<div class="eb-pop t-${pk.t[3]}" role="dialog" aria-label="Seat ${pk.n}, row ${pk.row}"><div class="eb-pop-h"><span>Row ${pk.row}</span><span>Seat ${pk.n}</span><b>${o.sar(num(pk.t[2]))}</b></div><div class="eb-pop-b"><b>${pk.t[1]}</b><span>${pk.label}</span></div><div class="eb-pop-a"><button ${a}="eb_cancel">${sv('<path d="M7 7l10 10M17 7 7 17"/>', 14, 2.2)}Cancel</button><button class="go" ${a}="eb_select">${sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 14, 2.4)}Select</button></div></div>` : ''}
        <div class="eb-tools">${st.zoom ? `<button ${a}="eb_out" aria-label="Back to the whole map">${I.zoomOut}</button>` : ''}<button ${a}="eb_toast" data-m="Colours show each ticket type and its price" aria-label="Map key">${I.info}</button></div>
        ${st.zoom ? `<button class="eb-mini" ${a}="eb_out" aria-label="Whole map">${map({ sel: [] }, 'data-x')}</button>` : ''}</div>`;
      // the price row opens the order summary sheet above the footer (tap the arrow, the row or outside to close)
      const open = !!st.sumOpen;
      foot = n ? `${open ? `<div class="eb-scrim" ${a}="eb_sum" aria-hidden="true"></div>` : ''}<div class="eb-dock${open ? ' open' : ''}"><div class="eb-dockc">${open ? sumSheet(st, ev, o) : `<button class="eb-cart" ${a}="eb_sum" aria-expanded="false" aria-label="Open order summary, ${n} ${n === 1 ? 'ticket' : 'tickets'}, ${num(t)} riyals"><span>${n} ${n === 1 ? 'ticket' : 'tickets'}</span><span class="eb-cart-t">${o.sar(num(t))}${I.up}</span></button>`}<button class="eb-main" ${a}="eb_next">Next</button></div></div>`
        : cantFind(st, a);
    } else if (st.step === 2) {
      body = `<div class="eb-card eb-rev"><img class="eb-poster" src="${P}" alt=""><h1>${ev.name}</h1><p>${ev.edp.place}</p><small>Date and time</small><b class="eb-dt">${ev.date}</b>
        <h2 class="eb-h3">Tickets (${n})</h2>${st.lot ? '<p class="eb-rsl"><i aria-hidden="true"></i>Resell list, sold by another customer</p>' : ''}${list(st, o)}</div>
        <div class="eb-card eb-give"><span class="eb-gic"><img src="${o.R}ehsan.png" alt="Ehsan" width="32" height="32"></span><span class="tx"><b>Make your booking mean more</b><small>Add ${o.sar('5')} to support cancer patients through Ehsan</small></span><button class="${st.ehsan ? 'on' : ''}" ${a}="eb_ehsan" aria-pressed="${!!st.ehsan}">${st.ehsan ? I.check + 'Added' : '+ Add'}</button></div>
        <div class="eb-card">${price(st, o)}<button class="eb-main" ${a}="eb_next">Checkout</button></div>`;
    } else {
      const m = st.method || 'apple';
      body = `<div class="eb-card eb-top"><img src="${P}" alt=""><span class="tx"><small>${n} ${n === 1 ? 'ticket' : 'tickets'}</small><b>${o.sar(num(t))}</b></span><button class="eb-rb" ${a}="eb_back" aria-label="See your tickets">${I.info}</button></div>
        ${payWith(m, o, 'eb_method', num(t))}
        <div class="eb-card eb-credit">${I.wallet}<span class="tx"><b>Use webook.com credits</b><small>Not applicable when a promo code or Rewards points are applied</small></span><button class="eb-sw${st.credits ? ' on' : ''}" role="switch" aria-checked="${!!st.credits}" aria-label="Use webook.com credits" ${a}="eb_credits"><i></i></button></div>
        <div class="eb-card"><h2 class="eb-h2">Loyalty &amp; coupons</h2><div class="eb-loy"><span class="eb-sr" aria-hidden="true">S</span><b>Saudi Rewards</b><button ${a}="eb_toast" data-m="Saudi Rewards opens here">Redeem</button></div><div class="eb-loy">${I.promo}<span class="tx"><b>Promo code</b><small>Add promo code</small></span><button ${a}="eb_toast" data-m="Promo code opens here">Add</button></div></div>
        <div class="eb-card">${price(st, o)}<div class="eb-agree${st.err && !st.agree ? ' err' : ''}"><button class="eb-check${st.agree ? ' on' : ''}" role="checkbox" aria-checked="${!!st.agree}" aria-label="I agree" ${a}="eb_agree">${I.check}</button><p ${a}="eb_agree">I agree that any re-sale of a ticket on a platform other than webook.com is deemed to be illegal and will therefore result in the account being banned, the ticket will get cancelled, and will not accept any request for ticket or value refund.${st.err && !st.agree ? '<small role="alert">Tick the box to agree before you pay.</small>' : ''}</p></div>
        ${m === 'apple' ? applePay(o, 'eb_pay', !st.agree) : `<button class="eb-main" ${a}="eb_pay" aria-disabled="${!st.agree}">${I.lock}Pay ${o.sar(num(t))}</button>`}
        <p class="eb-legal">By continuing you agree to the <button ${a}="eb_toast" data-m="Terms and conditions open here">Terms and conditions</button> and <button ${a}="eb_toast" data-m="Privacy policy opens here">Privacy policy</button></p></div>`;
    }
    return `<div class="ebk${newPick(o.id) ? ' eb-ds3' : ''} ${o.scroll}" data-t0="${st.t0}">${hdr(st, ev, a, o)}<div class="eb-body">${body}</div>${foot}</div>`;
  }

  // what an action does to st. Returns: 'draw' | 'close' (back to the event page) | 'resell' (to Resell lists) | 'paid' | { toast } | null (not ours)
  function act(name, el, st) {
    switch (name) {
      case 'eb_zoom': st.zoom = el.dataset.s; st.pick = null; return 'draw';
      case 'eb_out': st.zoom = null; st.pick = null; return 'draw';
      case 'eb_seat': { const id = el.dataset.id; if (st.sel.includes(id)) { st.sel = st.sel.filter(x => x !== id); st.pick = null; } else st.pick = id; return 'draw'; }
      case 'eb_cancel': st.pick = null; return 'draw';
      case 'eb_sum': st.sumOpen = !st.sumOpen; st.pick = null; return 'draw';
      case 'eb_remove': st.sel = st.sel.filter(x => x !== el.dataset.id); if (!st.sel.length) st.sumOpen = false; return 'draw';
      case 'eb_select': if (st.pick && !st.sel.length) st.t0 = Date.now();   // the first seat starts the 5 minutes; with no seats left the timer goes away
        if (st.pick && st.sel.length < 6) st.sel.push(st.pick); st.pick = null; return st.sel.length >= 6 ? { toast: 'You can choose up to 6 tickets' } : 'draw';
      case 'eb_next': st.step = Math.min(newPick(st.evId) ? 2 : 3, st.step + 1); st.sumOpen = false; return 'top';
      case 'eb_back': st.step = Math.max(1, st.step - 1); return 'top';
      case 'eb_ehsan': st.ehsan = !st.ehsan; return 'draw';
      case 'eb_method': st.method = el.dataset.k; if (st.rp) st.rp.cerr = false; return 'draw';
      case 'eb_credits': st.credits = !st.credits; return 'draw';
      case 'eb_agree': st.agree = !st.agree; return 'draw';
      // paying keeps the order (st.done); the host saves it as a booking and shows the booking confirmation
      case 'eb_pay': { const one = newPick(st.evId); if (one ? !RPAY.ready(st) : !st.agree) { st.err = !st.agree; return 'draw'; }
        // a resell list: still on sale, whole and at the same price?
        if (one && st.lot) { const l = SPICK.lots(st.evId).find(x => x.key === st.lot.key); if (!l || l.cost.total !== st.lot.cost.total) { st.lot = null; st.step = 1; return { toast: 'These tickets are no longer on sale' }; } }
        st.done = { no: (st.lot ? 'WR' : 'WB') + String(st.t0).slice(-7), seats: items(st).map(t => t.id), total: one ? RPAY.bill(st).pay : total(st), ehsan: st.ehsan, method: (st.method || 'apple') === 'apple' ? 'apple' : 'card', at: Date.now() };
        if (one && st.credits) st.done.credit = RPAY.bill(st).credit;
        if (st.lot || st.cart) st.done.tk = items(st);
        if (st.lot) Object.assign(st.done, { lot: st.lot.key, cost: st.lot.cost, resale: { from: st.lot.from } });   // a resell list: addOrder also takes it off sale
        st.sumOpen = false; st.pick = null; return 'paid'; }
      case 'eb_p': return /^rp_/.test(el.dataset.p) ? RPAY.act(el, st) : window.SPICK ? SPICK.act(el, st) : null;   // the new pages' own actions (js/review-pay.js, js/seat-pick.js)
      case 'eb_close': return 'close';
      case 'eb_resell': return 'resell';
      case 'eb_alert': st.alert = !st.alert; return { toast: st.alert ? 'We’ll tell you if resell opens' : 'Alert turned off' };
      case 'eb_toast': return { toast: el.dataset.m };
    }
    return null;
  }
  // Resale open for the event, as the resale setup says (js/resale-setup.js window.rsxCfg in DS3; the saved settings in the
  // existing design and the resell demo): 'open', or why not: 'org' (the organiser hasn't opened it), 'def' (opens at X% sold), 'off'
  const resale = () => { let r = window.rsxCfg && window.rsxCfg();
    if (!r) { let c = {}; try { c = JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}; } catch (e) {} r = { t: c.rtype || 'def', on: c.resale === 'on' }; }
    if (r.t === 'off' && minEff()) r.t = 'def';   // Minimum effort has no Never
    return r.on && r.t !== 'off' ? 'open' : r.t; };
  // Minimum effort solution (sidebar Solution, rsol): the same bar as Recommended, except when resell never opens and everything is sold out: it only says that tickets are sold, nothing about resell
  const minEff = () => { let v = window.__uCtx && window.__uCtx().U.rsol; if (!v) { try { v = (JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}).rsol; } catch (e) {} } return v === 'min'; };
  // The new seat selection (js/seat-pick.js): DS3 always has it, in both solutions; the Existing design in Minimum effort and in the
  // two-phone resell demo (Recommended in the main prototype keeps the map below, Check resell and the Resell lists page). __uCtx is the DS3 page's own settings, the Existing page has none
  // id: an event marked `list` in js/resale-lists.js (Six Kings Slam, no seats) uses it everywhere, the map below is for Elissa's seats
  const DEMO = new URLSearchParams(location.search).get('demo') === 'resell';
  const newPick = id => !!window.SPICK && !!window.RPAY && (!!window.__uCtx || DEMO || minEff() || !!(id && window.RLISTS && (RLISTS.EV[id] || {}).list));
  const NOTIFY_TXT = 'Get notified if resell opens.', SOLD_TXT = 'All tickets are sold for this event';
  // the bar under the seat map before tickets are picked: Check resell only while resale is open; Notify me while the
  // organiser may still open it (spec: type 2) and 65% or more is sold (under that there are plenty of tickets); nothing when
  // resale can't help (it opens by itself later, or never)
  const cantFind = (st, a) => { const r = resale();
    if (r === 'open') return `<div class="eb-cant"><span><b>Can’t find tickets?</b><small>100% secured and covered by webook.com</small></span><button ${a}="eb_resell">Check resell</button></div>`;
    if (minEff() && r === 'off' && stage() === 'out') return `<div class="eb-cant"><span><b>${SOLD_TXT}</b></span></div>`;
    if (r === 'org' && stage() !== 'low') return `<div class="eb-cant"><span><b>Can’t find tickets?</b><small class="eb-note">${NOTIFY_TXT}</small></span><button class="${st.alert ? 'on' : ''}" ${a}="eb_alert" aria-pressed="${!!st.alert}">${st.alert ? BELL_ON + 'Alert on' : BELL_OFF + 'Notify me'}</button></div>`;
    return ''; };
  // only: 'resell' opens the new seat selection on the resell lists (the Resell tab, Resell available on the event page)
  const fresh = only => ({ only, step: 1, zoom: null, pick: null, sel: [], ehsan: false, method: 'apple', credits: false, agree: false, err: false, t0: 0 });   // t0: when the first seat was selected (eb_select)
  // the hold timer counts down on screen
  setInterval(() => { document.querySelectorAll('.ebk').forEach(r => { const c = r.querySelector('.eb-clock'), arc = r.querySelector('.eb-timer .arc'); if (!c) return; const s = left({ t0: +r.dataset.t0 }); c.textContent = clock(s); arc.style.strokeDashoffset = (125.7 * (1 - s / HOLD)).toFixed(1); }); }, 1000);
  // the bought seats as tickets for the Bookings pages: [{ id, type, section, row, seat, price, tone }]
  const tickets = done => done.tk ? done.tk.slice() : done.seats.map(id => { const x = seat(id); return { id, type: x.t[1], code: x.t[0], section: x.label, row: x.row, seat: x.n, price: x.t[2], tone: x.t[3] }; });
  // Orders bought on an event page, shared by both designs (DS3 and Existing read the same list, newest first).
  // Each: { ev, no, seats, total, ehsan, method, at, seen }. The prototype "Reset" clears localStorage, which clears these too.
  const OKEY = 'wbk.ebOrders.v1';
  const orders = () => { try { return JSON.parse(localStorage.getItem(OKEY)) || []; } catch (e) { return []; } };
  const keep = os => { try { localStorage.setItem(OKEY, JSON.stringify(os)); } catch (e) {} };
  // a resell list bought on the new seat selection: off sale, and its seller hears about it (RLISTS.paid)
  const sellLot = (ev, done) => { const i = done.lot && window.RLISTS ? RLISTS.rowsOf(ev).findIndex(r => r[7] === done.lot) : -1; if (i >= 0) RLISTS.paid(ev, i, done.who === 'buyer' ? 'Sara A.' : 'A buyer'); };
  const addOrder = (ev, done) => { sellLot(ev, done); const os = orders().filter(o => o.no !== done.no); os.unshift(Object.assign({ ev }, done, { seen: false })); keep(os); return os[0]; };
  // tickets bought on resale are an order too (who: 'buyer' = the resell demo's buyer phone, kept apart from the user's own)
  // l: { from, tk: [{ type, code, section, row, seat, price }], total }; the tone follows the ticket type when it is one of this event's
  const addResale = (ev, l, who) => { const tone = t => (Object.values(T).find(x => x[1].toLowerCase() === String(t.type).toLowerCase()) || [])[3] || 'p';
    const no = 'WR' + String(Date.now()).slice(-7), tk = l.tk.map((t, j) => Object.assign({ id: no + '-' + j, tone: tone(t) }, t));
    return addOrder(ev, { no, tk, seats: tk.map(t => t.id), total: l.total, method: 'apple', at: Date.now(), resale: { from: l.from }, who: who || '' }); };
  const seenOrder = no => { const os = orders(); os.forEach(o => { if (o.no === no) o.seen = true; }); keep(os); };
  // is resell open for this event? With the new seat selection every event follows the setup (in the resell demo only Elissa); else only Elissa does
  const openFor = id => newPick(id) ? SPICK.openFor(id) : id !== 'elissa' || resale() === 'open';
  window.EBUY = { stage, items, total, num, hdr, sumSheet, openFor, resale, minEff, newPick, NOTIFY_TXT, fromPrice, priceGone, html, act, fresh, T, payWith, applePay, tickets, typeRows, orders, addOrder, addResale, seenOrder, OKEY };
})();
