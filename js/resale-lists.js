// Resell lists for one event: opened by tapping a Buy tickets card on the Resell tab.
// Shared by the DS3 page (js/resale-setup.js SCREENS.rll) and the existing design (existing/js/resell.js V.rlists).
// Styles: css/resale-setup.css (DS3) and existing/css/existing.css (existing), both under .rll.
// The page background is tinted with the poster's accent colour (RLISTS.tint, run when the poster loads).
// Alert on (a notify-me button that is on): a pink filled bell, the same in every design. Used by js/event-buy.js and js/events.js too; styles .al-bell in css/event-buy.css
// Notify me (off): a line bell in the button's own colour
window.BELL_OFF = '<svg class="al-bell-off" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.27 21a2 2 0 0 0 3.46 0"/><path d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/></svg>';
window.BELL_ON = '<svg class="al-bell" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2a6 6 0 0 0-6 6c0 4.5-1.41 5.96-2.74 7.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8a6 6 0 0 0-6-6z"/><path d="M10.27 21a2 2 0 0 0 3.46 0" fill="none" stroke-width="2" stroke-linecap="round"/></svg>';
window.BELL_X = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742"/><path d="m2 2 20 20"/><path d="M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05"/></svg>';   // Turn off alert, both designs (Lucide bell-off)
// Notify me / Alert on taps (eb_alert, rl_alert): the page redraws the button, so mark the new one to play the tap animation (.al-tap, css/event-buy.css)
document.addEventListener('click', e => { const b = e.target.closest('[data-act="eb_alert"],[data-a="eb_alert"],[data-act="rl_alert"],[data-a="rl_alert"],[data-act="enotify"],[data-act="u_resellnotify"],[data-a="rs-notify"],[data-a="rs-tknotify"]'); if (!b) return;
  const k = b.dataset.a === 'rs-tknotify' ? `.etk[data-seat="${b.closest('.etk').dataset.seat}"] .rs-ntf button` : b.dataset.a === 'rs-notify' ? '.bs [data-a="rs-notify"]' : b.dataset.act === 'u_resellnotify' ? '.drawer [data-act="u_resellnotify"]' : b.closest('.eb-cant') ? '.eb-cant button' : b.dataset.act === 'enotify' ? '.dock [data-act="enotify"]' : '.rll-notify';
  setTimeout(() => { const n = document.querySelector(k); if (!n || (window.NOTIF && !NOTIF.on())) return;   /* notifications are off: nothing was turned on yet */ n.classList.remove('al-tap'); void n.offsetWidth; n.classList.add('al-tap'); setTimeout(() => n.classList.remove('al-tap'), 900); }, 0); }, true);   // after the page's own click handler has redrawn
(function () {
  const ZONE = { a: 'zA', b: 'zB', c: 'zC' };
  // poster: square, used for the thumbnail, the Event Detail picture and the page tint
  // [code, zone class, seat or block, section, tickets, seller's price (the buyer pays it + 10% fee + 15% VAT), where you sit (optional)]
  const EV = {
    // live event: general sale and resale are both open (webook.com, Elissa & Wael Jassar Concert, RS27). sale: the organiser's lowest price
    elissa: {
      poster: 'elissa.jpg', name: 'Elissa & Wael Jassar Concert', when: 'Thu 17 Dec · 10:00 PM', date: 'Dec 17, 2026 at 10:00 PM', venue: 'Abu Bakr Salem Stage, Riyadh', sale: 375,
      // event page (EDP), from the live page: tags, venue, essentials, the first ticket types, rules and questions
      edp: {
        tags: ['Things to do', 'Concerts'], place: 'Abu Bakr Salem Stage', city: 'Riyadh, Saudi Arabia', times: [['gate', 'Gates open', '7:00 PM'], ['stage', 'Concert starts', '10:00 PM']],
        types: [['C', 'b', 'C RIGHT & LEFT', 375], ['C', 'a', 'C CENTER', 450], ['B', 'b', 'B RIGHT & LEFT', 495]], typesAll: 14,
        know: [['age', 'Age restrictions', '15+ years are allowed'], ['cam', 'No professional cameras or recorders allowed'], ['food', 'No food & drinks from outside'], ['access', 'Mobility & Accessibility', 'Submit a request via Tarfeeh: cx.gea.gov.sa', 1], ['dress', 'Dress code', 'See more', 1], ['paw', 'Animals prohibited']],
        about: ['An extraordinary night bringing together the Queen of Romance, Elissa, and Wael Jassar at Abu Bakr Salem Stage in Riyadh.', 'A musical evening of timeless hits, romantic songs and unforgettable moments.', 'Book your tickets now and get ready for a night to remember.'],
        faq: ['Can the organizer change the event program or guest artists?', 'Can the organizer change the concert’s start time or event schedule?', 'Does every attendee need a separate ticket?', 'Are tickets refundable?', 'What happens if the event is cancelled, postponed, or the date changed?', 'Can I leave and re-enter the venue?', 'Will attendees and their belongings be searched upon entry?', 'Will I be filmed or photographed at the event?', 'Is smoking, e-cigarettes, lighters, or matches allowed?', 'Does the organizer accept liability for injuries, illness, death, or lost or damaged personal belongings?', 'Can the organizer remove an attendee from the venue?', 'What public conduct rules must attendees follow?', 'How can I submit a complaint, and what is the deadline?', 'How can I purchase mobility impairment tickets?']
      },
      about: ['A night with the Queen of Romance, Elissa, and Wael Jassar at Abu Bakr Salem Stage in Riyadh.', 'Timeless hits and romantic songs, live. Gates open at 7:00 PM, the concert starts at 10:00 PM. Ages 15 and over.'],
      zones: [['CC', 'a', 'C Center'], ['CR', 'a', 'C Right & Left'], ['BC', 'b', 'B Center'], ['BR', 'b', 'B Right & Left'], ['AC', 'c', 'A Center']],
      rows: [['CC', 'a', 'C8', 'Section C CENTER', 1, 316, 'Block C8, Row W, Seat 22'], ['CR', 'a', 'C3', 'Section C RIGHT & LEFT', 2, 289, 'Block C3, Row P, Seats 9 and 10'], ['BR', 'b', 'B2', 'Section B RIGHT & LEFT', 2, 410, 'Block B2, Row K, Seats 14 and 15'], ['CC', 'a', 'C6', 'Section C CENTER', 2, 342.5, 'Block C6, Row S, Seats 3 and 4'], ['BC', 'b', 'B5', 'Section B CENTER', 1, 480, 'Block B5, Row F, Seat 18'], ['AC', 'c', 'A4', 'Section A CENTER', 4, 690, 'Block A4, Row C, Seats 1 to 4'], ['CR', 'a', 'C1', 'Section C RIGHT & LEFT', 1, 299.75, 'Block C1, Row T, Seat 30']]
    },
    tribute: {
      poster: 'tribute.png', name: 'Chris Brown & Usher Tribute Night', when: 'Sun 20 Dec · 9:00 PM', date: 'Dec 20, 2026 at 9:00 PM', venue: 'The Warehouse, Riyadh',
      // no seats: Book opens the ticket list of js/seat-pick.js (Minimum effort). from: the organiser's lowest price
      from: 250, edp: {
        tags: ['Things to do', 'Concerts'], place: 'The Warehouse', city: 'JAX District, Riyadh', times: [['gate', 'Doors open', '7:30 PM'], ['stage', 'Show starts', '9:00 PM']],
        types: [['GA', 'a', 'General admission', 250], ['VI', 'b', 'VIP', 650]], typesAll: 2,
        know: [['age', 'Age restrictions', '16+ years are allowed'], ['cam', 'No professional cameras or recorders allowed'], ['food', 'No food & drinks from outside'], ['paw', 'Animals prohibited']],
        about: ['A night of Chris Brown and Usher hits, performed live by a tribute band at The Warehouse.', 'Sing along to the biggest songs of both artists, with dancers and a live band.'],
        faq: ['Does every attendee need a separate ticket?', 'Are tickets refundable?', 'Can I leave and re-enter the venue?']
      },
      about: ['A night of Chris Brown and Usher hits, performed live by a tribute band at The Warehouse.', 'Doors open at 7:30 PM. Ages 16 and over.'],
      zones: [['GA', 'a', 'General admission'], ['VP', 'b', 'VIP standing'], ['TB', 'c', 'Tables']],
      rows: [['GA', 'a', 'GA3', 'General admission', 1, 210.75, 'Gate 1, standing'], ['VP', 'b', 'VIP Front', 'VIP standing', 2, 389.5, 'Gate 2, front of stage'], ['GA', 'a', 'GA1', 'General admission', 2, 199, 'Gate 1, standing'], ['TB', 'c', 'Table 12', 'Tables, seats 4', 4, 1240, 'Table 12, seats 1 to 4'], ['GA', 'a', 'GA2', 'General admission', 1, 225.25, 'Gate 1, standing'], ['VP', 'b', 'VIP Side', 'VIP standing', 1, 372, 'Gate 2, side of stage']]
    },
    // no seats: the ticket types and resell lists are in js/seat-pick.js (GA, GALOTS). list: every design and solution uses that ticket list, so
    // there are no rows here. From the live page (webook.com, Six Kings Slam RS27). The live event has 3 days (27, 28 and 30 Dec); here it is day 1
    sixkings: {
      poster: 'sixkings.jpg', name: 'Six Kings Slam RS2026/2027', when: 'Sun 27 Dec · 7:30 PM', date: 'Dec 27, 2026 at 7:30 PM', venue: 'The Venue, Riyadh', cat: 'Sport', label: 'Match tickets', pass: 'Entry ticket',
      from: 200, list: 1, edp: {
        tags: ['Things to do', 'Around the world', 'Top in sports'], place: 'The Venue', city: 'Riyadh, Saudi Arabia', times: [['gate', 'Gates open', '5:30 PM'], ['timer', 'Match start', '7:30 PM']],
        types: [['GA', 'a', 'GA1', 500], ['GA', 'a', 'GA2', 200], ['VI', 'b', 'VIP Box', 2125]], typesAll: 6,
        know: [['age', 'Age restrictions', 'Children aged 5 and older are allowed'], ['cam', 'No professional cameras or recorders allowed', 'No flash or lighting'], ['food', 'No food & drinks from outside'], ['dress', 'Dress code', 'Modest clothes that respect Saudi culture'], ['paw', 'Animals prohibited']],
        about: ['Six of the world’s top tennis players compete for the Six Kings Slam title in Riyadh. It is the third edition, played on 27, 28 and 30 December 2026.', 'On court: Carlos Alcaraz, Novak Djokovic, Alexander Zverev, Casper Ruud, Daniil Medvedev and Lorenzo Musetti.'],
        faq: ['Does every attendee need their own ticket?', 'Are tickets refundable?', 'Can I resell my ticket?', 'What happens if the event is cancelled or postponed?', 'What if I arrive late?', 'Can I leave and re-enter the venue?']
      },
      about: ['Six of the world’s top tennis players compete for the Six Kings Slam title in Riyadh.', 'Gates open at 5:30 PM, the first match starts at 7:30 PM. Ages 5 and over.'],
      zones: [['G1', 'a', 'GA1'], ['G2', 'a', 'GA2'], ['VI', 'b', 'VIP'], ['VV', 'c', 'VVIP'], ['VB', 'b', 'VIP Box']],
      rows: []
    },
    blvd: {
      poster: 'blvd.png', name: 'Boulevard World', when: 'Daily · 4:00 PM', venue: 'Boulevard World, Riyadh',
      about: ['Travel the world in one evening: food, shows and rides from every continent.', 'Your ticket is valid for one entry on the date you choose.'],
      zones: [['GA', 'a', 'General admission'], ['FT', 'b', 'Fast track'], ['VP', 'c', 'VIP lounge']],
      rows: [['GA', 'a', 'General admission', 'Any day this month', 2, 45], ['FT', 'b', 'Fast track', 'Skip the entry queue', 1, 95.5], ['GA', 'a', 'General admission', 'Weekends only', 4, 52], ['VP', 'c', 'VIP lounge', 'Lounge and parking', 1, 310]]
    },
    cs2: {
      poster: 'cs2.webp', name: 'Counter-Strike 2 · EWC 26', when: '6 Jul - 23 Aug', venue: 'EWC Arena, Boulevard City',
      about: ['Watch the best Counter-Strike 2 teams fight for the Esports World Cup title.', 'Each ticket is for one match day.'],
      zones: [['LB', 'a', 'Lower bowl'], ['UB', 'b', 'Upper bowl'], ['FN', 'c', 'Finals day']],
      rows: [['LB', 'a', 'L14', 'Section Lower bowl', 2, 129.5], ['FN', 'c', 'Finals', 'Section Finals day', 1, 349], ['UB', 'b', 'U22', 'Section Upper bowl', 1, 64.75]]
    }
  };
  const PAGE = 5;   // rows before Load more
  // Listings made in the app by resellers (both designs, the resell demo): one shared store, so a seller's listing shows up
  // in every buyer's Resell lists and a sale reaches the seller. { id, ev, code, zone, label, section, n, each, price, where, seller, on, sold }
  const MKEY = 'wbk.rsMarket.v1';
  const market = () => { try { return JSON.parse(localStorage.getItem(MKEY)) || []; } catch (e) { return []; } };
  const saveM = m => { try { localStorage.setItem(MKEY, JSON.stringify(m)); } catch (e) {} };
  const list = l => { const m = market(), x = Object.assign({ id: 'L' + Date.now().toString(36), on: 1, at: Date.now() }, l); m.unshift(x); saveM(m); return x; };
  // one ticket taken off a listing: the listing gets smaller, or goes when it was the last ticket
  const drop = id => { const m = market(), x = m.find(y => y.id === id); if (!x) return; x.n -= 1; x.price = Math.round(x.each * x.n * 100) / 100; saveM(x.n > 0 ? m : m.filter(y => y.id !== id)); };
  // the event's own listings, then the ones resellers made in the app (r[7] is the listing id)
  // the resell demo (?demo=resell): the organiser's event (Elissa) lists only what the demo reseller put up, no sample sellers
  const ONLY = new URLSearchParams(location.search).get('demo') === 'resell' ? ['elissa'] : [];
  const rowsOf = id => (ONLY.includes(id) ? [] : (EV[id] || EV.tribute).rows).concat(market().filter(x => x.ev === id && x.on).map(x => [x.code, x.zone, x.label, x.section, x.n, x.price, x.where, x.id]));
  // the buyer paid for row i: an app listing is marked sold (the seller's phone picks that up)
  const paid = (id, i, buyer) => { const r = rowsOf(id)[i]; if (!r || !r[7]) return null; const m = market(), x = m.find(y => y.id === r[7]); if (x) { x.on = 0; x.sold = Date.now(); x.buyer = buyer || 'A buyer'; saveM(m); } return x; };
  // what the buyer pays: the seller's price, the resell fee (10%) and VAT (15% of both), as on the live checkout
  const r2 = n => Math.round(n * 100) / 100;
  const cost = p => { const fee = r2(p * .1), vat = r2((p + fee) * .15); return { sub: p, fee, vat, total: r2(p + fee + vat) }; };
  const num = n => n.toLocaleString('en', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const caret = up => `<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true"><path d="${up ? 'M1 7h8L5 2z' : 'M1 3h8L5 8z'}"/></svg>`;

  // seat chart: the stage at the top and the three zones as rings below it, each ring cut into blocks
  const chart = ev => {
    const cx = 160, cy = 34, arc = (r1, r2, a1, a2) => {
      const p = (r, a) => (cx + r * Math.cos(a * Math.PI / 180)).toFixed(1) + ' ' + (cy + r * Math.sin(a * Math.PI / 180)).toFixed(1);
      return `M${p(r1, a1)} A${r1} ${r1} 0 0 1 ${p(r1, a2)} L${p(r2, a2)} A${r2} ${r2} 0 0 0 ${p(r2, a1)}Z`;
    };
    const n = ev.zones.length, wd = (120 - 6 * (n - 1)) / n, rings = ev.zones.map((_, i) => [38 + i * (wd + 6), 38 + i * (wd + 6) + wd]), cuts = [[22, 62], [66, 114], [118, 158]];
    const on = new Set(ev.rows.map(r => r[1]));
    let s = '';
    ev.zones.forEach(([code, z, name], i) => {
      cuts.forEach(([a1, a2], j) => { s += `<path class="rll-blk ${ZONE[z]}${on.has(z) ? '' : ' off'}" d="${arc(rings[i][0], rings[i][1], a1, a2)}"/>`; });
      const r = (rings[i][0] + rings[i][1]) / 2;
      s += `<text x="${cx}" y="${(cy + r + 4).toFixed(1)}" text-anchor="middle">${name}</text>`;
    });
    return `<svg class="rll-map" viewBox="0 0 320 200" role="img" aria-label="Seat chart: ${ev.zones.map(z => z[2]).join(', ')}"><rect class="rll-stage" x="120" y="8" width="80" height="22" rx="3"/><text x="160" y="23" text-anchor="middle">STAGE</text>${s}</svg>`;
  };

  // Event page (EDP) for an event with general sale and resale both live, after the live app: poster, Resell available, venue,
  // essentials, ticket types, rules, about, questions, and the From / Book bar. st.edp = { about: open, faq: all shown }
  const sv = (d, w = 24, fill) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  // "Resell available" shows while resale is open (the organiser's setup, js/event-buy.js resale), listed or not:
  // with nothing listed it opens the empty Resell lists (No tickets listed yet, Notify me)
  // the organiser's setup is for Elissa only; other events keep their fan listings
  const minE = id => !!(window.EBUY && EBUY.newPick(id));   // with the new seat selection the row opens it on its resell lists, so it needs at least one
  const resellOn = id => minE(id) ? SPICK.lots(id).length > 0 : id !== 'elissa' ? rowsOf(id).length > 0 : !window.EBUY || !EBUY.resale || EBUY.resale() === 'open';
  const EI = {
    back: sv('<path d="m15 6-6 6 6 6"/>', 22), heart: sv('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z"/>', 22),
    share: sv('<path d="M12 3v12M8 7l4-4 4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/>', 22), chev: sv('<path d="m9 6 6 6-6 6"/>', 20), down: sv('<path d="m6 9 6 6 6-6"/>', 18),
    resell: sv('<path d="M5 10V7h12M14 4l3 3-3 3M19 14v3H7M10 20l-3-3 3-3"/>', 30), pin: sv('<path d="M12 21s-7-6-7-11.5a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', 26),
    gate: sv('<path d="M5 4h14v16H5zM14 4v16"/>', 32), stage: sv('<path d="M3 6h18v12H3zM3 10h3v4H3M21 10h-3v4h3"/><path d="m8 6 4 4 4-4M8 18l4-4 4 4"/>', 32),
    timer: sv('<circle cx="12" cy="14" r="7.5"/><path d="M12 10v4M9.5 2.500h5M18.500 7.500l1.500-1.500"/>', 32),
    age: sv('<circle cx="12" cy="12" r="8.5"/><path d="m6 18 12-12"/>', 26), cam: sv('<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.2"/>', 26),
    food: sv('<path d="M7 7h10l-1 13H8zM6 7h12M10 7V4h5"/>', 26), access: sv('<circle cx="12" cy="4.5" r="1.5"/><path d="M11 8v6h5l2 5M11 11h4M8.5 11.5a5 5 0 1 0 6.5 6.5"/>', 26),
    dress: sv('<path d="M8 4 4 7l2 4 2-1v10h8V10l2 1 2-4-4-3c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4Z"/>', 26), paw: sv('<circle cx="6" cy="10" r="1.8"/><circle cx="9.5" cy="5.5" r="1.8"/><circle cx="14.5" cy="5.5" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M12 11c-3 0-5.5 4.5-4.5 7 .8 2 3 1 4.5 1s3.7 1 4.5-1c1-2.5-1.5-7-4.5-7Z"/>', 26),
  };
  // general sale "from" price: the cheapest one not sold out on the seat map (js/event-buy.js)
  const saleFrom = (ev, id) => (minE(id) && SPICK.hasGA(id) && SPICK.gaFrom(id)) || ev.from || (ev.edp && window.EBUY && EBUY.fromPrice()) || ev.sale;
  // a ticket type sold out on the seat map: its row is grey, says Sold out, and a tap only says so
  const typeGone = (t, id) => minE(id) && SPICK.hasGA(id) ? SPICK.typeGone(id, t[2]) : !!window.EBUY && EBUY.priceGone(t[3]);
  function edp(st, o) {
    const ev = EV[st.id] || EV.elissa, d = ev.edp, a = o.a, x = st.edp || {}, P = o.A + ev.poster;
    const row = (icon, t, sub, act, m) => `<button class="edp-row" ${a}="${act}"${m ? ` data-m="${m}"` : ''}>${icon}<span class="tx"><b>${t}</b><small>${sub}</small></span>${EI.chev}</button>`;
    const tile = (l, z) => `<span class="edp-tile ${ZONE[z]}" aria-hidden="true">${l}</span>`;
    const faq = x.faq ? d.faq : d.faq.slice(0, 3);
    return `<div class="rll edp ${o.scroll}"${o.tint ? ` style="--ev-acc:${o.tint}"` : ''}>
      <div class="edp-bar"><button class="edp-rb" ${a}="rl_edpback" aria-label="Back">${EI.back}</button><span class="edp-mini" aria-hidden="true"><img src="${P}" alt=""><span><b>${ev.name}</b><small>${ev.when}</small></span></span><button class="edp-rb" ${a}="rl_toast" data-m="Saved to your favourites" aria-label="Save">${EI.heart}</button><button class="edp-rb" ${a}="rl_toast" data-m="Share sheet opens here" aria-label="Share">${EI.share}</button></div>
      <div class="edp-top"><img class="edp-amb" src="${P}" alt="" aria-hidden="true"><img class="edp-poster" src="${P}" alt="${ev.name} poster" onload="RLISTS.tint(this)"></div>
      <div class="edp-pad"><div class="edp-tags"><span class="c">Event</span>${d.tags.map(t => `<span>${t}</span>`).join('')}</div>
      <h1 class="edp-h1">${ev.name}</h1><p class="edp-when">${ev.when.replace(' · ', ' - ')}</p>
      <div class="edp-perks">${resellOn(st.id) ? row(`<span class="edp-ic">${EI.resell}</span>`, '<span class="edp-shine">Resell available</span>', 'Check resell tickets', 'rl_edpresell') : ''}${row(`<span class="edp-ic"><img src="${o.R}offers-tag.webp" alt="" width="48" height="48"></span>`, '<span class="edp-shine d2">Card offers available</span>', 'Save with an eligible card', 'rl_edpoffers')}</div>
      <h2 class="edp-h2">Venue</h2><button class="edp-venue" ${a}="rl_toast" data-m="Maps opens here">${EI.pin}<span class="tx"><b>${d.place}</b><small>${d.city}</small></span>${EI.chev}</button>
      <h2 class="edp-h2">The essentials</h2><div class="edp-ess">${d.times.map(t => `<div>${EI[t[0]]}<b>${t[1]}</b><small>${t[2]}</small></div>`).join('')}</div>
      <h2 class="edp-h2">Ticket types</h2><div class="edp-types">${d.types.map(t => { const off = typeGone(t, st.id); return `<button class="edp-type${off ? ' off' : ''}" ${off ? `${a}="rl_toast" data-m="This ticket type is sold out"` : `${a}="rl_book"`}>${tile(t[0], t[1])}<span class="tx"><b>${t[2]}</b><small>${off ? 'Sold out' : 'Regular'}</small></span><span class="edp-pr">${o.sar(num(t[3]))}</span></button>`; }).join('')}</div>
      ${d.typesAll > d.types.length ? `<button class="edp-all" ${a}="rl_toast" data-m="All ${d.typesAll} ticket types open here">Show all ${d.typesAll}</button>` : ''}
      <h2 class="edp-h2">Things you need to know</h2><div class="edp-know">${d.know.map(k => k[3] ? `<button class="edp-k" ${a}="rl_toast" data-m="${k[1]} opens here">${EI[k[0]]}<span class="tx"><b>${k[1]}</b><small>${k[2]}</small></span>${EI.chev}</button>` : `<div class="edp-k">${EI[k[0]]}<span class="tx"><b>${k[1]}</b>${k[2] ? `<small>${k[2]}</small>` : ''}</span></div>`).join('')}</div>
      <h2 class="edp-h2">About the event</h2><div class="edp-about${x.about ? ' open' : ''}">${d.about.map(p => `<p>${p}</p>`).join('')}</div>
      <button class="edp-more" ${a}="rl_edpabout" aria-expanded="${!!x.about}">${x.about ? 'See less' : 'See more'}${EI.down}</button>
      <h2 class="edp-h2">Frequent Questions</h2><div class="edp-faq">${faq.map(q => `<button ${a}="rl_toast" data-m="The answer opens here"><span>${q}</span>${EI.down}</button>`).join('')}</div>
      ${x.faq || d.faq.length < 4 ? '' : `<button class="edp-all" ${a}="rl_edpfaq">Show all ${d.faq.length}</button>`}</div>
      <div class="edp-dock"><div><span class="edp-from">From ${o.sar(num(saleFrom(ev, st.id)))}</span><button class="edp-book" ${a}="rl_book">Book</button></div></div></div>`;
  }
  // the event page bar fills in (blurred, with the event's name) once the poster scrolls away
  // sc: the mini title shows once the poster is gone; scx: the bar blurs as soon as the poster slides under it
  document.addEventListener('scroll', e => { const t = e.target; if (t.classList && t.classList.contains('edp')) { t.classList.toggle('sc', t.scrollTop > 330); t.classList.toggle('scx', t.scrollTop > 12); } }, true);

  // st: { id, tab: 'detail' | 'chart', more, edp: the event page is open (see edp), buy: index of the listing being bought (Confirm & pay), terms: agreed, termsErr: tried to pay without agreeing, method: 'card' | 'apple' }; o: { a: action attribute, scroll: the design's scroll class, A: assets folder, R: the shared assets folder (WBK-Features/assets), tint: cached accent, sar: price formatter, pay: payment logos html, logos: the payment logos (js/paylogos.js order), back }
  function html(st, o) {
    // general sale (js/event-buy.js) is on top of the event page
    if (st.eb && window.EBUY && (EV[st.id] || {}).edp) return EBUY.html(st.eb, EV[st.id], Object.assign({ id: st.id, alert: st.alert }, o));
    if (st.edp && (EV[st.id] || {}).edp) return edp(st, o);
    const ev = EV[st.id] || EV.tribute, a = o.a, all = rowsOf(st.id);
    const cheap = {}; all.forEach((r, i) => { if (!(r[0] in cheap) || r[5] < all[cheap[r[0]]][5]) cheap[r[0]] = i; });
    const rows = all.map((r, i) => ({ r, i })).sort((x, y) => !!y.r[7] - !!x.r[7] || x.r[5] - y.r[5]);   // just listed in the app first, then cheapest
    const shown = st.more ? rows : rows.slice(0, PAGE);
    const row = ({ r, i }) => `<div class="rll-row"><span class="rll-z ${ZONE[r[1]]}" aria-hidden="true">${r[0]}</span>
      <span class="rll-tx"><b>${r[2]}</b><small>${r[3]}</small><button class="rll-qty" ${a}="rl_toast" data-m="Choose how many tickets">${r[4] === 1 ? '1 ticket' : r[4] + ' tickets'}${caret()}</button>${r[7] ? '<em class="rll-just">Just listed</em>' : cheap[r[0]] === i && all.filter(x => x[0] === r[0]).length > 1 ? '<em>Cheapest in section</em>' : ''}</span>
      <span class="rll-pr">${o.sar(num(cost(r[5]).total))}</span>
      <button class="rll-buy" ${a}="rl_buy" data-i="${i}">Buy</button></div>`;
    // Confirm & pay for one listing (live checkout): the listing, the price breakdown, pay with card, terms, then pay
    const buy = st.buy != null && all[st.buy];
    // a payment method row: selectable, the chosen one shows the pink tick (card is chosen first)
    const pick = st.method || 'card';
    const method = (k, icon, label, logos) => `<button class="rll-method${pick === k ? ' on' : ''}" role="radio" aria-checked="${pick === k}" ${a}="rl_method" data-k="${k}">${icon}<span><b>${label}</b><span class="rll-logos">${(o.logos || []).filter((x, n) => logos.includes(n)).sort((x, y) => logos.indexOf(o.logos.indexOf(x)) - logos.indexOf(o.logos.indexOf(y))).map(l => `<span class="pl">${l}</span>`).join('')}</span></span><i class="rll-radio" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></i></button>`;
    const checkout = () => { const r = buy, c = cost(r[5]), line = (l, v, cls) => `<div${cls ? ` class="${cls}"` : ''}><dt>${l}</dt><dd>${o.sar(num(v))}</dd></div>`;
      return `<section class="rll-sec rll-co"><button class="rll-bk" ${a}="rl_unbuy"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>Back</button>
      <div class="rll-row rll-chosen"><span class="rll-z ${ZONE[r[1]]}" aria-hidden="true">${r[0]}</span><span class="rll-tx"><b>${r[2]}</b><small>${r[3]}</small><span class="rll-qty">${r[4] === 1 ? '1 ticket' : r[4] + ' tickets'}${caret(1)}</span>${r[6] ? `<small>${r[6]}</small>` : ''}</span><span class="rll-pr">${o.sar(num(c.sub))}</span></div>
      <dl class="rll-sum">${line('Subtotal', c.sub)}${line('Resell.webook.com fees', c.fee)}${line('VAT 15%', c.vat)}${line('Total', c.total, 'tot')}</dl>
      ${window.EBUY ? EBUY.payWith(st.method || 'apple', o, 'rl_method', num(c.total)) : ''}
      <div class="rll-terms${st.termsErr && !st.terms ? ' err' : ''}"><button class="rll-check${st.terms ? ' on' : ''}" role="checkbox" aria-checked="${!!st.terms}" aria-label="I agree to the Terms and Conditions" ${a}="rl_terms"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></button><p ${a}="rl_terms">By checking this box, I confirm that I agree to the <button ${a}="rl_toast" data-m="Terms and Conditions open here">Terms and Conditions</button>${st.termsErr && !st.terms ? '<small role="alert">Tick the box to agree before you pay.</small>' : ''}</p></div>
      <div class="rll-cta">${(st.method || 'apple') === 'apple' && window.EBUY ? EBUY.applePay(o, 'rl_pay', !st.terms) : `<button class="rll-confirm" ${a}="rl_pay" aria-disabled="${!st.terms}"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 10V7.5a5 5 0 0 1 10 0V10h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1Zm2 0h6V7.5a3 3 0 0 0-6 0V10Z"/></svg>Confirm &amp; pay ${o.sar(num(c.total))}</button>`}</div></section>`; };
    const chip = l => `<button class="rll-chip" ${a}="rl_toast" data-m="${l} filter opens here">${l}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`;
    const tab = (k, l) => `<button role="tab" aria-selected="${st.tab === k}" class="${st.tab === k ? 'on' : ''}" ${a}="rl_tab" data-t="${k}">${l}</button>`;
    // resale not open for this event (the organiser's setup): def opens by itself when more tickets sell, org is the organiser's call
    // (Notify me), off never opens
    const closed = () => { const c = st.closed, t = c === 'off' ? 'Resell isn’t available' : 'Resell isn’t open yet';
      const p = c === 'off' ? 'The organiser doesn’t allow resell for this event.' : c === 'def' ? 'Resell opens when more tickets for this event sell. Check again later.' : 'The organiser hasn’t opened resell for this event. Get notified if they do.';
      return `<section class="rll-sec rll-closed"><h1>Resell lists</h1><div class="rll-shut"><b>${t}</b><p>${p}</p>${c === 'org' ? `<button class="rll-notify${st.alert ? ' on' : ''}" ${a}="rl_alert" aria-pressed="${!!st.alert}">${st.alert ? BELL_ON + 'Alert on' : BELL_OFF + 'Notify me'}</button>` : ''}</div></section>`; };
    // general sale is open too: point to the organiser's tickets (EDP Book)
    const gen = ev.sale ? `<div class="rll-gen"><span><b>General sale is open</b><small>Organiser tickets from ${o.sar(num(saleFrom(ev, st.id)))}</small></span><button ${a}="rl_edpopen">Book tickets</button></div>` : '';
    return `<div class="rll ${o.scroll}"${o.tint ? ` style="--ev-acc:${o.tint}"` : ''}>
      <div class="rll-hdr"><button class="rll-back" ${a}="${o.back}" aria-label="Back"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button></div>
      <div class="rll-ev"><img class="rll-poster" src="${o.A}${ev.poster}" alt="" onload="RLISTS.tint(this)"><span><b>${ev.name}</b><small>${ev.when}</small></span><button class="rll-share" ${a}="rl_toast" data-m="Share sheet opens here">Share</button></div>
      ${buy ? checkout() : st.closed ? gen + closed() : `${gen}<section class="rll-sec"><div class="rll-h"><span><h1>Resell lists</h1><p><img src="${o.A}resell/shield.svg" width="16" height="16" alt="">100% secured and covered by webook.com</p></span><button class="rll-find" ${a}="rl_toast" data-m="Search listings" aria-label="Search listings"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg></button></div>
      ${rows.length ? `<div class="rll-chips">${chip('Ticket type')}${chip('Quantity')}${chip('Price')}</div>
      <div class="rll-list">${shown.map(row).join('')}</div>`
        // empty: resale is open but nobody has listed tickets yet (the filters have nothing to filter, so they hide)
        : `<div class="rll-shut rll-none"><b>No tickets listed yet</b><p>Fans haven’t listed tickets for this event. We’ll tell you when they do.</p><button class="rll-notify${st.alert ? ' on' : ''}" ${a}="rl_alert" aria-pressed="${!!st.alert}">${st.alert ? BELL_ON + 'Alert on' : BELL_OFF + 'Notify me'}</button></div>`}
      ${rows.length > shown.length ? `<button class="rll-more" ${a}="rl_more">Load more</button>` : ''}</section>
      <div class="rll-pay"><span>Guaranteed safe 100% secured payment</span><div>${o.pay || ''}</div></div>
      <div class="rll-tabs" role="tablist">${tab('detail', 'Event Detail')}${tab('chart', 'Seat Chart')}</div>
      ${st.tab === 'chart' ? `<div class="rll-chart">${chart(ev)}<div class="rll-key">${ev.zones.map(z => `<span><i class="${ZONE[z[1]]}"></i>${z[2]}</span>`).join('')}</div></div>`
        : `<div class="rll-det"><img class="rll-art" src="${o.A}${ev.poster}" alt="${ev.name} poster"><h2>${ev.name}</h2><h3>About</h3>${ev.about.map(p => `<p>${p}</p>`).join('')}
        <h3>Location</h3><div class="rll-loc"><span><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>${ev.venue}</span><button ${a}="rl_toast" data-m="Maps opens here">Go to location<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 3 10.5l7.5 2.5L13 21z"/></svg></button></div></div>`}`}
      <p class="rll-foot">© 2026 webook.com</p></div>`;
  }

  // accent colour of the poster: its most common vivid hue (greys and dark pixels are skipped)
  const cache = {};
  function tint(img) {
    const root = img.closest('.rll'); if (!root) return;
    const key = img.getAttribute('src');
    if (!cache[key]) {
      try {
        const c = document.createElement('canvas'); c.width = c.height = 32;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0, 32, 32);
        // group vivid pixels by hue (12 bins), keep the strongest bin and average its pixels
        const d = g.getImageData(0, 0, 32, 32).data, bins = Array.from({ length: 12 }, () => [0, 0, 0, 0]);
        for (let i = 0; i < d.length; i += 4) {
          const R = d[i], G = d[i + 1], B = d[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B), sat = mx ? (mx - mn) / mx : 0;
          if (mx < 50 || sat < .3) continue;
          let h = mx === mn ? 0 : mx === R ? (G - B) / (mx - mn) : mx === G ? 2 + (B - R) / (mx - mn) : 4 + (R - G) / (mx - mn);
          h = ((h * 60) + 360) % 360;
          const k = sat * mx, bin = bins[Math.floor(h / 30) % 12]; bin[0] += R * k; bin[1] += G * k; bin[2] += B * k; bin[3] += k;
        }
        const top = bins.reduce((x, y) => (y[3] > x[3] ? y : x)), w = top[3], r = top[0], gg = top[1], b = top[2];
        cache[key] = w ? `rgb(${Math.round(r / w)} ${Math.round(gg / w)} ${Math.round(b / w)})` : '';
      } catch (e) { cache[key] = ''; }
    }
    if (cache[key]) root.style.setProperty('--ev-acc', cache[key]);
  }

  window.RLISTS = { EV, html, tint, cost, color: src => cache[src] || '', MKEY, market, list, drop, paid, rowsOf };
})();

// Event page, both designs: pull down at the top (drag, touch or scroll wheel) and the blurred poster stays pinned to the top and grows; let go and it springs back
(() => {
  const MAX = 140; let y0 = null, pull = 0, moved = false, wt = 0;
  const top = () => document.querySelector('.rll.edp .edp-top');
  const atTop = () => { const sc = document.querySelector('.rll.edp'); return sc && sc.scrollTop <= 0; };
  const set = v => { const t = top(); if (!t) return; pull = Math.max(0, Math.min(MAX, v)); t.classList.remove('back'); t.style.setProperty('--pull', pull + 'px'); };
  const release = () => { const t = top(); y0 = null; if (!t || !pull) return; t.classList.add('back'); t.style.setProperty('--pull', '0px'); pull = 0; };
  const start = (y, el) => { if (el.closest && el.closest('.rll.edp') && atTop()) { y0 = y; moved = false; } };
  const move = y => { if (y0 == null) return; const d = y - y0; if (d <= 0) { if (pull) set(0); return; } if (d > 6) moved = true; set(d * 0.5); };
  document.addEventListener('pointerdown', e => start(e.clientY, e.target));
  document.addEventListener('pointermove', e => move(e.clientY));
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => document.addEventListener(k, release));
  document.addEventListener('click', e => { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true);   // a pull is not a tap
  document.addEventListener('wheel', e => { if (!e.target.closest || !e.target.closest('.rll.edp') || !atTop() || (e.deltaY >= 0 && !pull)) return;
    set(pull - e.deltaY * 0.4); clearTimeout(wt); wt = setTimeout(release, 160); }, { passive: true });
})();
