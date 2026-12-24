// Booking confirmation, "Ticket card" version (copied from the web app): holographic ticket that spins in, shrinks and
// pins to the top on scroll, order sheet; See tickets opens My tickets. Shown for every event booking when the sidebar says so.
(function () {
  const PIN = 62, SMALL = .185, SHRINK = 360, MAX_TILT = 20, SPIN_END = 1080;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const MASK = 'url("data:image/svg+xml,' + encodeURIComponent(WBK_PINK.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')) + '")';
  // foil texture: the logo's W, B and K as single letters, in staggered rows
  const [W, B, K] = WBK_PINK.match(/ d="([^"]+)"/)[1].split(/(?=M)/);
  // each letter sits at 0, 110 or 220 inside the logo (i), so shift by that to place it
  const at = (d, i, x, y) => '<path transform="translate(' + (x - i * 110) + ' ' + y + ')" d="' + d + '"/>';
  const PATTERN = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="260" viewBox="0 0 420 260">'
    + at(W, 0, 20, 18) + at(B, 1, 160, 18) + at(K, 2, 300, 18)
    + at(B, 1, 90, 148) + at(K, 2, 230, 148) + at(W, 0, 370, 148) + at(W, 0, -50, 148) + '</svg>') + '")';
  // the logo without "webook.com" under it
  const LETTERS = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="94" viewBox="0 0 320 94"><path d="' + W + B + K + '"/></svg>') + '")';
  const fav = new Set();
  let flip = 0, ref = '', paid = null;

  const svg = d => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const I = {
    share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>'),
    cal: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4"/>'),
    down: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3"/>'),
    go: svg('<path d="m9 18 6-6-6-6"/>'),
    heart: svg('<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>'),
    pin: svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'),
    insta: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'),
    x: svg('<path d="M4 4l16 16M20 4 4 20"/>'),
    tiktok: svg('<path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>'),
    youtube: svg('<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>'),
  };

  // a new payment gets a new booking reference
  const refOf = e => { if (paid !== e) { paid = e; flip = 0; ref = 'WBK' + Math.random().toString(36).slice(2, 8).toUpperCase() + 'B'; } return ref; };
  const money = n => sarn(n.toLocaleString('en'), 13);
  const lineText = e => eLines(e).map(l => l.n + ' × ' + l.t).join(', ');

  const field = (k, v) => '<div class="cfm-f"><span>' + k + '</span><b>' + v + '</b></div>';
  const fx = back => '<i class="cfm-foil' + (back ? ' bk' : '') + '"></i><i class="cfm-glare"></i><i class="cfm-sheen"></i>';
  function cardHtml(e) {
    const ev = eEv(e), n = eTix(e), r = refOf(e), now = new Date();
    const booked = String(now.getDate()).padStart(2, '0') + ' ' + now.toLocaleString('en', { month: 'long' }) + ' ' + now.getFullYear();
    return '<div class="cfm-3d">'
      + [-2, -1, 0, 1, 2].map(z => '<i class="cfm-edge" style="transform:translateZ(' + z + 'px)"></i>').join('')
      + '<div class="cfm-face front">' + fx()
      + '<div class="cfm-top"><span>Confirmed booking</span><i class="cfm-logo" role="img" aria-label="webook"></i></div>'
      + '<div class="cfm-data">' + field('Event', ev.name) + field('Booking reference', r) + field('Venue', ev.venue.replace(', Saudi Arabia', ''))
      + '<div class="cfm-row">' + field('Date', eDayLbl(e)) + field('Time', ev.time) + '</div>'
      + '<div class="cfm-row">' + field('Total paid', money(eTotal(e))) + field('Payment', e.pm === 'apple' ? 'Apple Pay' : 'Card') + '</div></div>'
      + '<div class="cfm-stub"><i class="cfm-perf"></i><button class="cfm-sum" data-act="cfmorder" aria-label="Preview tickets"><span>' + n + (n === 1 ? ' ticket' : ' tickets') + '</span><i>' + I.go + '</i></button>'
      + '<button class="cfm-see" data-act="cfmopen">See tickets</button></div></div>'
      + '<div class="cfm-face back">'
      + '<div class="cfm-strip">' + '<i class="cfm-logo"></i>'.repeat(9) + '</div>'
      + '<div class="cfm-bt">Confirmed booking</div><div class="cfm-bm">REF/' + r + '<br>BOOKED/' + booked + '</div>'
      + '<div class="cfm-poster"><img src="assets/' + ev.img + '" alt="" draggable="false"><i class="cfm-foil bk"></i></div>'
      + '<div class="cfm-bf"><b>' + ev.name + '</b><span>' + ev.venue + '<br>' + eDayLbl(e) + ' ' + ev.time + '</span></div>'
      + '<i class="cfm-glare"></i><i class="cfm-sheen"></i></div></div>';
  }

  const RECS = [
    ['event-4.png', '6 Jul - 23 Aug', 'EWC Weekly All Access', 'Riyadh', 250],
    ['event-2-dec.png', '18 Dec', 'Chris Brown & Usher Tribute Night', 'The Warehouse, Riyadh', null, 'tn'],   // null price = sold out (matches its event page)
    ['ev-event.png', '15 Nov - 15 Dec', 'Boulevard World', 'Riyadh', 30, 0],
    ['event-wonder.webp', '1 Oct - 15 Mar', 'Wonder Garden', 'Boulevard City, Riyadh', 55, 6],
    ['cs2.webp', 'EWC 26', 'Counter-Strike 2', 'Esports World Cup Arena, Riyadh', 500, 'cs'],
  ];
  const rec = (r, i) => '<div class="cfm-rec" style="--i:' + i + '"><div class="cfm-rimg"><button data-act="' + (r[5] === undefined ? 'tabtoast" data-m="' + r[2].replace('&', '&amp;') : 'cfmrec" data-z="' + r[5]) + '" aria-label="Open ' + r[2] + '"><img src="assets/' + r[0] + '" alt="" draggable="false"></button>'
    + '<button class="cfm-heart' + (fav.has(i) ? ' on' : '') + '" data-fav="' + i + '" aria-pressed="' + fav.has(i) + '" aria-label="Save ' + r[2] + '">' + I.heart + '</button></div>'
    + '<small>' + r[1] + '</small><b>' + r[2] + '</b><small>' + r[3] + '</small>' + (r[4] === null ? (window.__uCtx && window.__uCtx().U.resale === 'on' ? '<em>Resell from ' + sarn(200, 10) + '</em>' : '<em class="cfm-out">Sold out</em>') : '<em>From ' + sarn(r[4], 10) + '</em>') + '</div>';

  const action = (icon, label, act) => '<button class="cfm-act" ' + act + '><i>' + icon + '</i><span>' + label + '</span></button>';

  // what the buyer still has to do (wristband pickup, digital card); Counter-Strike has the upgrade intro below the actions instead (events.js csUpIntro)
  const note = (title, text) => '<div class="notice"><div class="nb"><b>' + title + '</b><p>' + text + '</p></div></div>';
  function extra(e) {
    if (eCs(e)) return '';   // Counter-Strike: the upgrade intro sits below the actions instead
    const gifts = eLines(e).filter(l => l.gift).map(l => (l.n > 1 ? l.n + ' × ' : '') + l.gift).join(', ');
    return (eCard(e).length ? note('Your digital card is ready', 'Show the card QR at the ride entrance.' + (gifts ? ' Includes ' + gifts + '.' : '')) : '')
      + (eBand(e).length ? note('Collect your wristband', 'Show your order QR at a venue counter to collect it before your first ride.') : '');
  }

  window.csConfirm = function (e) {
    queueMicrotask(() => mount(e));
    return '<div class="cfm">'
      + '<div class="cfm-foot"><button class="cfm-pill" data-act="cfmopen">See tickets</button></div>'
      + '<button class="cfm-x" data-act="close" aria-label="Close">' + ic('close', 20) + '</button>'
      + '<div class="body cfm-body"><div class="cfm-blur"></div><div class="cfm-col">'   // the blur is inside the scroll area: iPhone Safari makes that its own layer (-webkit-overflow-scrolling), so from outside it would cover the ticket
      + '<h1 class="cfm-h">Your booking is<br>confirmed</h1>'
      + '<div class="cfm-stick"><div class="cfm-stage"><div class="cfm-in">' + cardHtml(e) + '</div></div></div>'
      + '<div class="cfm-upg">' + extra(e) + '</div>'   // upgrade note or next steps, right under the ticket
      + '<p class="cfm-mail">We sent an email with your booking details to <b>jayant@example.com</b></p>'
      + '<div class="cfm-acts">' + action(I.share, 'Share booking<br>details', 'data-act="cfmorder"')
      + action(I.cal, 'Add to<br>calendar', 'data-act="toast" data-m="Added to your calendar"')
      + action(I.down, 'Download<br>receipt', 'data-act="toast" data-m="Receipt downloaded"') + '</div>'
      + (eCs(e) && window.csUpIntro ? csUpIntro() : '')   // ticket upgrades: an intro, under the actions
      + '<div class="cfm-more">'
      + '<h2>80% of visitors also booked</h2><div class="cfm-grid">' + RECS.map((r, i) => [r, i]).filter(([r]) => r[5] !== (eCs(e) ? 'cs' : eZone(e))).slice(0, 4).map(([r, i]) => rec(r, i)).join('') + '</div>'
      + '<div class="cfm-follow"><h2>Follow webook</h2><p>Presales, drops and event news first</p><div>'
      + ['insta', 'x', 'tiktok', 'youtube'].map(k => '<button data-act="tabtoast" data-m="Follow webook" aria-label="' + k + '">' + I[k] + '</button>').join('') + '</div></div></div>'
      + '</div></div></div>';
  };

  // ---------- sheets ----------
  SHEETS.cfmorder = function () {
    const e = S.e, ev = eEv(e);
    return '<div class="drawer cfm-sh"><div class="dh"><div class="h22">Order details</div><div class="cfm-hb"><button class="bi" data-act="toast" data-m="Order details shared" aria-label="Share order details">' + I.share + '</button>' + bi('close', 'sheetx') + '</div></div><div class="db">'
      + '<div class="cfm-ev"><img src="assets/' + ev.thumb + '" alt="" draggable="false"><div><b>' + ev.name + '</b><span>' + eDayLbl(e) + ' · ' + ev.time + '</span><a href="https://maps.google.com/?q=' + encodeURIComponent(ev.venue) + '" target="_blank" rel="noreferrer">' + I.pin + '<span>' + ev.venue + '</span></a></div></div>'
      + eLines(e).map(l => '<div class="cfm-ln"><span>' + l.n + ' × ' + l.t + '<small>' + l.sub + '</small></span><b>' + money(l.price) + '</b></div>').join('')
      + '<div class="cfm-ln total"><span>Total paid<small>Paid by ' + (e.pm === 'apple' ? 'Apple Pay' : 'card') + '</small></span><b>' + money(eTotal(e)) + '</b></div>'
      + '<div class="cfm-btns"><button class="btn sec" data-act="toast" data-m="Order details shared">' + I.share + 'Share order details</button><button class="btn sec" data-act="toast" data-m="Invoice downloaded">' + I.down + 'Download invoice</button></div></div></div>';
  };
  const prev = window.venueIntercept;
  window.venueIntercept = function (a, el) {
    if (a === 'cfmorder') { S.sheet = a; draw(); return true; }
    // a suggested event opens its own page with a fresh basket
    if (a === 'cfmrec') { S.e = eNew(); S.e.zone = el.dataset.z === 'cs' || el.dataset.z === 'tn' ? el.dataset.z : +el.dataset.z; S.screen = 'eedp'; S.sheet = null; draw(); return true; }
    if (a === 'cfmopen') { S.sheet = null; draw(); return window.venueIntercept('etickets', el); }
    return prev ? prev(a, el) : false;
  };

  // ---------- motion ----------
  // cubic-bezier(x1,y1,x2,y2) as a function of time
  const bez = (x1, y1, x2, y2) => t => {
    const at = (a, b, u) => 3 * a * u * (1 - u) * (1 - u) + 3 * b * u * u * (1 - u) + u * u * u;
    let lo = 0, hi = 1, u = t;
    for (let i = 0; i < 18; i++) { u = (lo + hi) / 2; if (at(x1, x2, u) < t) lo = u; else hi = u; }
    return at(y1, y2, u);
  };
  const SPIN = bez(.1, .72, .13, 1), SETTLE = bez(.4, 1, .25, 1);
  const inOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function confetti(root) {
    const box = document.createElement('div'); box.className = 'cfm-conf'; box.setAttribute('aria-hidden', 'true');
    const col = ['--bg-accent', '--content-warning', '--content-info', '--content-positive', '--bg-brand-2', '--bg-inverse'];
    root.append(box);
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * Math.PI * 2 + (Math.random() - .5) * .5, d = 90 + Math.random() * 170, x = Math.cos(a) * d, y = Math.sin(a) * d, g = 60 + Math.random() * 80;
      const round = Math.random() > .6, s = 7 + Math.random() * 6, spin = (Math.random() - .5) * 720, p = document.createElement('i');
      p.style.cssText = 'width:' + (round ? s : s * .7) + 'px;height:' + (round ? s : s * 1.5) + 'px;background:var(' + col[i % col.length] + ');border-radius:' + (round ? '50%' : '2px');
      box.append(p);
      const at = (dx, dy, r, k) => 'translate(' + dx + 'px,' + dy + 'px) rotate(' + r + 'deg) scale(' + k + ')';
      p.animate([{ opacity: 0, transform: at(0, 0, 0, .2) }, { opacity: 1, transform: at(x * .55, y * .55, spin * .4, 1), offset: .12 }, { opacity: 1, transform: at(x, y, spin * .8, 1), offset: .45 }, { opacity: 0, transform: at(x, y + g, spin, .9) }],
        { duration: 2000 + Math.random() * 1000, delay: Math.random() * 80, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
    }
    setTimeout(() => box.remove(), 3200);
  }

  function mount(e) {
    const root = document.querySelector('#screen .cfm'); if (!root || root.dataset.on) return; root.dataset.on = '1';
    const body = root.querySelector('.cfm-body'), stick = root.querySelector('.cfm-stick'), stage = root.querySelector('.cfm-stage'), card = root.querySelector('.cfm-3d'), more = root.querySelector('.cfm-more');
    const blur = root.querySelector('.cfm-blur'), pill = root.querySelector('.cfm-pill'), foot = root.querySelector('.cfm-foot');
    const enter = document.getElementById('screen').dataset.enter === '1' && !still();
    root.classList.toggle('enter', enter);
    root.style.setProperty('--mask', MASK);
    root.style.setProperty('--pattern', PATTERN);
    root.style.setProperty('--letters', LETTERS);

    // the back takes the event poster's accent hue at full strength (same accent rule as the ticket pages), with dark ink
    const img = root.querySelector('.cfm-poster img');
    const paint = () => {
      const acc = window.imgAccent ? imgAccent(img) : ''; if (!acc) return;
      const [r, g, b] = acc.match(/[0-9]+/g).map(Number), hi = Math.max(r, g, b), span = hi - Math.min(r, g, b) || 1;
      const h = Math.round(60 * (hi === r ? (g - b) / span : hi === g ? 2 + (b - r) / span : 4 + (r - g) / span) + 360) % 360;
      root.style.setProperty('--acc', 'hsl(' + h + ' 100% ' + (h > 210 && h < 300 ? 70 : 54) + '%)');   // blues and violets need to be lighter for the black text
    };
    if (img.complete && img.naturalWidth) paint(); else img.addEventListener('load', paint, { once: true });

    const t0 = performance.now();
    const tilt = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 };
    let p = 0, last = t0, tween = null, drag = null, dragged = false, auto = 0, touched = false;
    const head = root.querySelector('.cfm-h'), start = () => head.offsetTop + head.offsetHeight - PIN;   // not the card: a stuck card reports where it is stuck

    const onScroll = () => {
      p = clamp((body.scrollTop - start()) / SHRINK);
      stage.style.transform = 'scale(' + (1 - p * (1 - SMALL)) + ')';
      blur.style.opacity = p;
      const c = clamp((p - .25) / .35);
      foot.style.transform = 'translateY(' + (1 - c) * 100 + '%)'; foot.style.visibility = c ? 'visible' : 'hidden'; pill.classList.toggle('up', p >= .6); pill.tabIndex = p >= .6 ? 0 : -1;
      root.classList.toggle('pinned', p > .9);
      if (body.scrollTop + body.clientHeight * .65 > more.offsetTop) more.classList.add('seen');
    };

    const scrollTo = (to, ms) => {
      cancelAnimationFrame(auto);
      const from = body.scrollTop, s = performance.now();
      const step = now => { const k = clamp((now - s) / ms); body.scrollTop = from + (to - from) * inOut(k); if (k < 1 && body.isConnected) auto = requestAnimationFrame(step); };
      auto = requestAnimationFrame(step);
    };
    const hands = () => { touched = true; cancelAnimationFrame(auto); };

    const frame = now => {
      if (!root.isConnected) { removeEventListener('deviceorientation', gyro); return; }
      const dt = Math.min(.032, (now - last) / 1000); last = now;
      ['x', 'y'].forEach(k => { const v = 'v' + k; tilt[v] += (-220 * (tilt[k] - tilt['t' + k]) - 22 * tilt[v]) / .35 * dt; tilt[k] += tilt[v] * dt; });
      if (tween) { const k = clamp((now - tween.s) / tween.d); flip = tween.from + (tween.to - tween.from) * SETTLE(k); if (k === 1) tween = null; }
      const spin = enter ? 180 + (SPIN_END - 180) * SPIN(clamp((now - t0 - 550) / 1400)) : 0;
      const ry = spin + p * 180 + flip + tilt.x * MAX_TILT, rx = tilt.y * MAX_TILT;
      card.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
      card.style.setProperty('--gx', (50 + tilt.x * 60) + '%'); card.style.setProperty('--gy', (50 - tilt.y * 60) + '%');
      card.style.setProperty('--hx', (50 + Math.sin(ry * Math.PI / 180) * 90) + '%');
      card.style.setProperty('--foil', .35 + Math.min(1, Math.hypot(tilt.x, tilt.y)) * .55);
      requestAnimationFrame(frame);
    };

    // tilt follows the pointer near the card
    root.addEventListener('pointermove', ev => {
      if (drag && drag.mode) return;
      const r = card.getBoundingClientRect(); if (!r.width) return;
      const x = (ev.clientX - (r.left + r.width / 2)) / (r.width / 2 * 1.6), y = (ev.clientY - (r.top + r.height / 2)) / (r.height / 2 * 1.6);
      const d = Math.hypot(x, y), f = d <= 1 ? 1 : Math.max(0, 2 - d);
      tilt.tx = clamp(x, -1, 1) * f; tilt.ty = clamp(-y, -1, 1) * f;
    });
    root.addEventListener('pointerleave', () => { tilt.tx = tilt.ty = 0; });
    const gyro = ev => { if (drag || ev.gamma === null) return; tilt.tx = clamp(ev.gamma / 25, -1, 1); tilt.ty = -clamp(((ev.beta || 0) - 45) / 25, -1, 1); };
    addEventListener('deviceorientation', gyro);

    // drag sideways to turn the card, up or down to lean it; a flick carries on to the next face
    card.addEventListener('pointerdown', ev => { tween = null; dragged = false; drag = { x: ev.clientX, y: ev.clientY, flip, mode: '', lx: ev.clientX, t: ev.timeStamp, v: 0, k: card.closest('#phone').getBoundingClientRect().width / card.closest('#phone').offsetWidth || 1 }; });
    card.addEventListener('pointermove', ev => {
      if (!drag) return;
      const dx = (ev.clientX - drag.x) / drag.k, dy = (ev.clientY - drag.y) / drag.k;
      if (!drag.mode) { if (Math.hypot(dx, dy) < 8) return; drag.mode = Math.abs(dx) > Math.abs(dy) ? 'flip' : 'lean'; dragged = true; hands(); card.setPointerCapture(ev.pointerId); }
      const per = .6 * (p > .9 ? 2.5 : 1);
      if (drag.mode === 'flip') { flip = drag.flip + dx * per; const dt = ev.timeStamp - drag.t; if (dt > 0) drag.v = (ev.clientX - drag.lx) / drag.k / dt * per; drag.lx = ev.clientX; drag.t = ev.timeStamp; }
      else tilt.ty = clamp(-dy / 90, -1, 1);
    });
    const release = ev => {
      if (!drag) return;
      if (drag.mode === 'flip') {
        const v = ev.timeStamp - drag.t > 90 ? 0 : clamp(drag.v, -1.2, 1.2), to = Math.round((flip + v * 300) / 180) * 180;
        tween = { from: flip, to, s: performance.now(), d: clamp(Math.abs(to - flip) * 2.5, 280, 1000) };
      }
      tilt.tx = tilt.ty = 0; drag = null;
    };
    card.addEventListener('pointerup', release); card.addEventListener('pointercancel', release);
    // the click that ends a drag does nothing; a tap on the small pinned card goes back to the top
    card.addEventListener('click', ev => {
      if (dragged) { ev.preventDefault(); ev.stopPropagation(); dragged = false; return; }
      if (p > .9) { ev.preventDefault(); ev.stopPropagation(); hands(); scrollTo(0, 380); }
    }, true);

    root.addEventListener('click', ev => { const b = ev.target.closest('[data-fav]'); if (!b) return; const i = +b.dataset.fav; fav.has(i) ? fav.delete(i) : fav.add(i); b.classList.toggle('on', fav.has(i)); b.setAttribute('aria-pressed', fav.has(i)); });
    ['wheel', 'touchstart', 'pointerdown'].forEach(n => body.addEventListener(n, hands, { passive: true }));
    body.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); requestAnimationFrame(frame);

    if (enter) {
      setTimeout(() => root.isConnected && confetti(root), 1750);
      // if nothing was touched, the page moves on by itself to what is below
      setTimeout(() => { if (root.isConnected && !touched && !S.sheet && body.scrollTop < 4) scrollTo(Math.max(0, start() + SHRINK, root.querySelector('.cfm-upg').firstElementChild ? 0 : (root.querySelector('.cs-upi') || more).offsetTop - (PIN + 489.6 * SMALL) - 12), 1200); }, 2750);
    } else more.classList.add('seen');
  }
})();
