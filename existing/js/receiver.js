// EXISTING design: the receiver's side, share sheet, reminders and edge cases (Figma "Send tickets v2 (via link) 4").
// Loads after existing.js. With ?pair=1 (existing/dual.html) the two phones talk through the parent page.
(function () {
'use strict';
const X = window.EXISTING, { bal, V, ON, HOOK, ic, sbar, nav, CARDS, ticket, evRow, linkBlock, seatLines, EVENT, draw, go, jump, toast, TP, POSTER, what, cardRow, CARD_ART, art, cardsOf, cardWord, pack, PRESET, viewTransfer, cardNote, ET_BADGE } = X;
const Q = new URLSearchParams(location.search), ROLE = Q.get('role') || '', PAIR = Q.get('pair') === '1';
const post = m => { if (PAIR && window.parent !== window) window.parent.postMessage(Object.assign({ x: 'pair', from: ROLE }, m), location.origin); };

// what the receiver knows about the transfer
const R = { installed: true, via: 'link', seats: [65], loggedIn: false, agree: false, busy: false, cancelled: false, done: '', owned: [], kept: [], ownedKept: [], name: 'Ahmed Nasr', email: 'ahmed.nasr@webook.com' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mine = () => R.owned.length ? R.owned : R.seats;   // the tickets this phone has accepted
const first = () => R.name.split(' ')[0];
// Tap & Play: the sender can leave a card out. Receiver screens only ever show the cards that really come along.
const bare = s => (R.owned.includes(s) ? R.ownedKept : R.kept).includes(s);   // this ticket comes without a card
const got = seats => cardsOf(seats, seats.filter(bare));
const recv = seat => ({ seat, st: 'ok', noCard: bare(seat) });
const plus = c => !c ? '' : ' + ' + cardWord(c);
// pack() in the middle of a sentence: the "2 of them" aside is closed with a comma
const packIn = (n, c) => pack(n, c) + (c && c < n ? ',' : '');
// short form for tight places: "1 ticket + Tap & Play card", "3 tickets + 2 Tap & Play cards"
const short = (n, c) => what(n, 0) + (!c ? '' : ' + ' + (n > 1 ? c + ' ' : '') + cardWord(c));

const WARN = on => `<div class="warn"><div class="m">${ic.warn}<span>Selling tickets outside webook will result in account suspension and ticket cancellation without refund.</span></div><button class="a" data-a="r-agree" role="checkbox" aria-checked="${on}"><span class="box${on ? ' on' : ''}">${on ? ic.check : ''}</span>I understand and agree</button></div>`;
const DOTS = '<span class="dots light"><i></i><i></i><i></i></span>';

// a screen that is a picture of the phone, with tap areas on top (coordinates in the 390 x 844 frame)
const shot = (src, spots, cls, extra) => `<div class="shot ${cls || ''}"><img src="assets/${src}.png" alt="">${extra || ''}${spots.map(([x, y, w, h, a, label]) => `<button class="hot" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" data-a="${a}" aria-label="${label}"></button>`).join('')}</div>`;
// the receiver's phone has its own wallpaper; the clock and notification are drawn on top of it
const lockTime = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).replace(/[AP]M$/i, "").trim();
const lockDate = () => new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
// The lock clock is drawn, not typed: no web font has Apple's tall clock figures. Each glyph is [width, strokes] on a
// 290-high box, drawn with one even 25px line and flat ends.
const NINE = 'M41 13C59 13 69 32 69 68V112C69 148 59 167 41 167S13 148 13 112V68C13 32 23 13 41 13ZM69 105V220C69 258 57 277 40 277C27 277 18 268 14 250';
const GLYPHS = {
  0: [82, '<path d="M41 13C60 13 69 38 69 80V210C69 252 60 277 41 277S13 252 13 210V80C13 38 22 13 41 13Z"/>'],
  1: [52, '<path d="M5 52L39 17V290"/>'],
  2: [82, '<path d="M14 82V68C14 32 25 13 42 13C59 13 69 33 69 66C69 104 58 128 16 277H82"/>'],
  3: [82, '<path d="M15 70C16 34 26 13 41 13C58 13 67 33 67 66V82C67 118 55 138 30 139C57 140 69 160 69 198V222C69 258 58 277 41 277C24 277 14 257 13 222"/>'],
  4: [94, '<path d="M64 0V290M62 6L13 208H94"/>'],
  5: [82, '<path d="M71 13H20L17 138C24 124 33 118 44 118C60 118 69 140 69 176V214C69 256 58 277 41 277C24 277 14 258 13 226"/>'],
  6: [82, '<path transform="rotate(180 41 145)" d="' + NINE + '"/>'],
  7: [78, '<path d="M0 13H65L26 290"/>'],
  8: [82, '<path d="M41 13C57 13 66 32 66 66V78C66 114 56 136 41 136S16 114 16 78V66C16 32 25 13 41 13ZM41 136C59 136 69 160 69 194V220C69 256 59 277 41 277S13 256 13 220V194C13 160 23 136 41 136Z"/>'],
  9: [82, '<path d="' + NINE + '"/>'],
  ':': [28, '<g fill="currentColor" stroke="none"><circle cx="14" cy="98" r="15"/><circle cx="14" cy="204" r="15"/></g>']
};
// centred on the 390 wide screen, from y=122 down to 440; a long time like 12:45 narrows to fit
const digits = time => {
  const GAP = 11; let x = 0;
  const parts = [...time].map(c => { const [w, d] = GLYPHS[c], g = '<g transform="translate(' + x + ' 0)">' + d + '</g>'; x += w + GAP; return g; });
  const wide = x - GAP, k = Math.min(1, 326 / wide);
  return '<g transform="translate(' + (195 - wide * k / 2) + ' 122) scale(' + k + ' 1.097)">' + parts.join('') + '</g>';
};
// the wallpaper's front fold, redrawn over the clock for the depth effect
const FOLD = 'M0 407C8 385 30 371 64 370C108 369 150 383 191 396C235 410 268 420 305 419C348 418 374 400 390 362V844H0Z';
let shownTime = '';
setInterval(() => {
  const date = document.querySelector('.rlock .date'), clock = document.querySelector('.rlock .clock'), t = lockTime();
  if (date && date.textContent !== lockDate()) date.textContent = lockDate();
  if (clock && t !== shownTime) { clock.innerHTML = digits(t); shownTime = t; }
}, 1000);
const rlock = notes => { shownTime = lockTime(); return `<div class="rlock"><div class="date">${lockDate()}</div>
  <svg class="lg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Time ${shownTime}">
  <defs><g id="lgT" class="clock" fill="none" stroke="currentColor" stroke-width="25" stroke-linejoin="round">${digits(shownTime)}</g>
    <path id="lgF" d="${FOLD}"/><clipPath id="lgFc"><use href="#lgF"/></clipPath>
    <mask id="lgM" maskUnits="userSpaceOnUse" x="0" y="0" width="390" height="844"><use href="#lgT" color="#fff"/></mask>
    <filter id="lgB" filterUnits="userSpaceOnUse" x="0" y="80" width="390" height="420" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="soft"/><feSpecularLighting in="soft" surfaceScale="4" specularConstant=".75" specularExponent="30" lighting-color="#fff" result="light"><feDistantLight azimuth="235" elevation="40"/></feSpecularLighting><feComposite in="light" in2="SourceAlpha" operator="in" result="shine"/>
      <feMorphology in="SourceAlpha" operator="erode" radius="1.1" result="in"/><feComposite in="SourceAlpha" in2="in" operator="out" result="ring"/><feFlood flood-color="#fff" flood-opacity=".5"/><feComposite in2="ring" operator="in" result="edge"/>
      <feMerge><feMergeNode in="edge"/><feMergeNode in="shine"/></feMerge></filter></defs>
  <use href="#lgT" class="lg-drop" color="#000"/>
  <g mask="url(#lgM)"><image class="lg-bend" href="assets/wallpaper-receiver-dark.webp" width="390" height="844" preserveAspectRatio="xMidYMid slice"/><rect width="390" height="480" fill="#fff" opacity=".24"/></g>
  <g filter="url(#lgB)"><use href="#lgT" color="#fff"/></g>
  <use href="#lgF" class="lg-cast" fill="#000"/>
  <image href="assets/wallpaper-receiver-dark.webp" width="390" height="844" preserveAspectRatio="xMidYMid slice" clip-path="url(#lgFc)"/>
  </svg>
  <div class="stack">${notes}</div><i class="lk l"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 2h10v3H7zm0 4.5h10L15 10v11a1.5 1.5 0 0 1-1.5 1.500h-3A1.500 1.500 0 0 1 9 21V10zm5 5.500a1.200 1.200 0 1 0 0 2.4 1.200 1.200 0 0 0 0-2.4z"/></svg></i><i class="lk r"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M9 4h6l1.500 2.500H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.500a2 2 0 0 1 2-2h3.500zm3 4.800a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400zm0 1.800a2.400 2.400 0 1 1 0 4.800 2.400 2.400 0 0 1 0-4.800z"/></svg></i></div>`; };
const lock = (title, cards) => `<div class="shot lockshot lockh"><img src="assets/lock-clean.png" alt=""><div class="stack">${cards.map(([text, act]) => `<button class="push" data-a="${act}"><img src="assets/app-icon.png" alt=""><span><span class="t"><b>webook.com</b><i>9:41 AM</i></span>${text}</span></button>`).join('')}</div></div>`;

const from = () => `<h1>Ahmed Khalid sent you ${pack(R.seats.length, got(R.seats))}</h1>`;
// the card itself shows under its ticket, so this is only what happens to it
const gift = () => { const c = got(R.seats); return c ? `<p class="rnote">${c === 1 ? 'The card becomes yours, with its balance,' : 'The cards become yours, with their balance,'} when you accept. You can add cash or rides too.</p>` : ''; };
const newTickets = () => `${from()}<h4>Event</h4>${evRow().replace('<small>', '<small class="evwhen">' + EVENT.when + '</small><small>')}<h4>Tickets (${R.seats.length})</h4>${R.seats.map(s => ticket(recv(s), { plain: 1, date: ['15 OCT', '5:30 PM'] })).join('<div style="height:12px"></div>')}${gift()}${WARN(R.agree)}`;
const acceptLabel = () => 'Accept ' + (R.seats.length === 1 && got(R.seats) ? 'ticket' : 'tickets') + plus(got(R.seats));
// the agreement is part of the page; Accept without the tick scrolls to it
// Reject asks first
const rejectAsk = () => {
  if (!R.ask) return '';
  const n = R.seats.length, c = got(R.seats), what2 = (n === 1 ? 'ticket' : 'tickets') + (c ? ' and ' + cardWord(c) : ''), many = n > 1 || c;
  return `<div class="dim rask"><div class="bs" role="alertdialog" aria-label="Reject ${what2}"><div class="grab"></div><div class="ico">${ic.warnBig}</div><h3>Reject ${n === 1 ? 'this ticket' : 'these tickets'}?</h3><p>The ${what2} ${many ? 'stay' : 'stays'} with Ahmed Khalid, who will be told you rejected ${many ? 'them' : 'it'}.</p>
    <div class="foot"><button class="btn light" data-a="r-rejectyes">Yes, reject</button><button class="btn" data-a="r-rejectno">No, keep ${many ? 'them' : 'it'}</button></div></div></div>`;
};
const footer = web => `<div class="rfoot">${R.via === 'email' && !web
  ? `<div class="foot two"><button class="btn" data-a="r-reject">Reject</button><button class="btn pink" data-a="r-accept" ${R.agree ? '' : 'aria-disabled="true"'}>${R.busy ? DOTS : 'Accept'}</button></div>`
  : `<div class="foot"><button class="btn pink" data-a="r-accept" ${R.agree ? '' : 'aria-disabled="true"'}>${R.busy ? DOTS : acceptLabel()}</button></div>`}</div>`;
const webTop = `<div class="webtop"><img src="assets/logo-wbk.svg" alt="webook"><span class="loc">EN&nbsp;|&nbsp;SAR</span></div>`;
const webBar = '<div class="webbar">webook.com</div>';

const bkTop = () => `<div class="top"><img class="pattern" src="assets/profile-pattern.png" alt=""><div class="brand"><img src="assets/logo-wbk.svg" alt="webook"><button class="kebab" data-a="noop" aria-label="More">${ic.more}</button></div><h1>Bookings</h1></div><div class="tabs"><button class="on">Events</button><button data-a="noop">Seasons</button><button data-a="noop">Flights</button><button data-a="noop">Hotels</button></div>`;
const foot = () => `<div class="appfoot">${[['Discover', X.I('<path d="m3 11 9-8 9 8v10h-6v-6H9v6H3z"/>')], ['Chat', X.I('<path d="M21 12a9 9 0 0 1-13 8l-5 1 1.500-4A9 9 0 1 1 21 12z"/>')], ['Resell', X.I('<path d="M4 9h15l-4-4M20 15H5l4 4"/>')], ['Bookings', X.ic.ticketFill], ['Me', X.I('<circle cx="12" cy="12" r="9.500"/><circle cx="12" cy="10" r="3"/><path d="M6 19c1.500-3 10.500-3 12 0"/>')]].map(([l, i]) => `<button class="${l === 'Bookings' ? 'on' : ''}" data-a="noop">${i}${l}</button>`).join('')}</div>`;

// "a ticket and a Tap & Play card", "2 tickets and 1 Tap & Play card", "3 tickets" (the same wording as the DS3 email)
const offer = (n, c, ev = '') => (n === 1 ? `a ${ev}ticket` : `${n} ${ev}tickets`) + (!c ? '' : ` and ${n === 1 ? 'a' : c} Tap &amp; Play ${c === 1 ? 'card' : 'cards'}`);
const pushText = () => { const n = R.seats.length, c = got(R.seats); return `🎟️ Ahmed Khalid sent you ${offer(n, c)} for ${EVENT.name}. Accept in the app.`; };
const TICK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
function tpMail() {
  const n = R.seats.length, c = got(R.seats), one = n === 1, card = c === 1;
  const subject = `Ahmed Khalid sent you ${offer(n, c, EVENT.name + ' ')}`;
  const intro = !c ? (one ? `Your ticket for ${EVENT.name} is waiting for you.` : `Your ${n} tickets for ${EVENT.name} are waiting for you.`)
    : c === n ? (one ? `Your ticket for ${EVENT.name} is waiting for you, and it comes with a Tap &amp; Play card.` : `Your ${n} tickets for ${EVENT.name} are waiting for you, and each one comes with its own Tap &amp; Play card.`)
    : `Your ${n} tickets for ${EVENT.name} are waiting for you. ${c} of the ${n} ${card ? 'comes with a Tap &amp; Play card' : 'come with a Tap &amp; Play card each'}.`;
  const cta = 'Accept ' + (one ? 'ticket' : 'tickets') + (c ? ' + ' + cardWord(c) : '');
  const button = `<button class="tpm-cta" data-a="r-bookingsnew">${cta}</button>`;
  const stub = `<div class="tpm-stub${one ? '' : ' many'}"><div><small>Entry ticket</small><b>${EVENT.name}</b><span>26 Nov · Gate A</span><em>${n} ${one ? 'ticket' : 'tickets'}</em></div></div>`;
  const combo = `<div class="tpm-combo${c ? '' : ' solo'}">${stub}${c ? `<div class="tpm-card"><img src="${CARD_ART}" alt="BLVD World Tap &amp; Play card" width="900" height="600">${c > 1 ? `<i>${c} cards</i>` : ''}</div>` : ''}</div>`;
  const list = R.seats.map((s, i) => `<li class="tpm-t"><div class="tpm-th"><span class="g" aria-hidden="true">${ET_BADGE}</span><div><b>Entry ticket${one ? '' : ' ' + (i + 1)} · Gate A</b><small>Admits 1 · Thu, 26 Nov, 6:00 PM</small></div></div>${!c ? '' : bare(s) || !CARDS[s] ? '<div class="tpm-tc none">Ticket only, no card with this one</div>'
    : `<div class="tpm-tc"><span class="tpm-box">${art()}</span><div><b>With Tap &amp; Play card</b><small>•••• ${CARDS[s]} · BLVD World</small>${bal(s)}</div></div>`}</li>`).join('');
  const point = (d, t, x) => `<li><span class="i">${TICK}${d}</svg></span><div><b>${t}</b><small>${x}</small></div></li>`;
  const uses = !c ? '' : `<section><h4>What you can do with the ${card ? 'card' : 'cards'}</h4><ul class="tpm-uses">${point('<path d="M7 9a5 5 0 0 1 0 6M11 6.500a9 9 0 0 1 0 11M15 4a13 13 0 0 1 0 16"/>', 'Ride at BLVD World', 'Tap the card, or show its QR code.')}${point('<rect x="3" y="6" width="18" height="13" rx="2.500"/><path d="M3 10h18M16 15h2"/>', card ? 'Its balance comes with it' : 'Their balance comes with them', card ? 'The card becomes yours. Add cash or rides any time.' : 'The cards become yours. Add cash or rides any time.')}${point('<path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z"/>', 'Find it in your bookings', card ? 'The card sits right under its ticket.' : 'Each card sits right under its ticket.')}</ul></section>`;
  const steps = ['Download the webook.com app if you don’t have it', 'Log in with this email address', 'Open Bookings in the tab bar', `Accept your ${one ? 'ticket' : 'tickets'}${c ? ' and ' + cardWord(c) : ''}`];
  return `<div class="mail tpm"><div class="tpm-bar"><button class="ib" data-a="r-home" aria-label="Back">${ic.back}</button><span>Inbox</span></div><div class="scroll">
  <div class="tpm-head"><h1>${subject}</h1><div class="tpm-from"><span class="av" aria-hidden="true">W</span><div><b>webook.com</b><small>to me</small></div></div></div>
  <article class="tpm-body">
    <div class="tpm-brand"><img src="assets/logo-wbk.svg" alt="webook"><span>${EVENT.name}</span></div>
    <div class="tpm-hero"><img src="${POSTER}" alt="${EVENT.name}"></div>
    ${combo}
    <div class="tpm-intro"><p class="chip">${!c ? (one ? 'Your ticket' : 'Your tickets') : short(n, c)}</p>
      <h2>Ahmed Khalid sent you ${offer(n, c)}</h2><p>Hi ${first()},</p><p>${intro}</p>${button}<p class="fine">${one && !c ? 'The ticket becomes yours when you accept it.' : 'Everything becomes yours when you accept.'}</p></div>
    <section><h4>${one ? 'Your ticket' : 'Your tickets'}</h4>${c && c < n ? `<p class="tpm-count"><b>${c} of ${n}</b> tickets ${card ? 'comes' : 'come'} with a Tap &amp; Play card.</p>` : ''}
      <div class="tpm-ev"><b>${EVENT.name}</b><small>${EVENT.when}<br>${EVENT.city}</small></div><ul class="tpm-list">${list}</ul></section>
    ${uses}
    <section><h4>How to accept</h4><ol class="tpm-steps">${steps.map((t, i) => `<li><i aria-hidden="true">${i + 1}</i>${t}</li>`).join('')}</ol>${button}</section>
    <section class="tpm-by"><h4>Sent by</h4><div class="tpm-from"><span class="av s" aria-hidden="true">AK</span><div><b>Ahmed Khalid</b><small>akhaled@webook.com</small></div></div></section>
  </article>
  <footer class="tpm-foot"><p><b>Important:</b> ${one && !c ? 'Your ticket appears in your account only once you accept it. If you don’t, it may expire or be withdrawn by the sender.' : `Your ${one ? 'ticket' : 'tickets'}${c ? ' and ' + cardWord(c) : ''} appear in your account only once accepted. If not accepted, they may expire or be withdrawn by the sender.`}</p>
    <p><b>Have questions?</b> Please don’t hesitate to contact our customer support team.</p><p>Enjoy the event,<br>Team webook</p></footer>
  </div></div>`;
}

// the download page offers only the store that matches the device. ?os=android previews the Google Play one.
const ANDROID = /android/i.test(navigator.userAgent) || /[?&]os=android/.test(location.search);
const storeButton = () => ANDROID
  ? '<button data-a="r-install" aria-label="Get it on Google Play"><img src="assets/icon-play.svg" alt=""><span><small>GET IT ON</small><b>Google Play</b></span></button>'
  : '<button data-a="r-install" aria-label="Download on the App Store"><img src="assets/icon-apple.svg" alt="" class="inv"><span><small>Download on the</small><b>App Store</b></span></button>';

const signIn = close => `<div class="grab"></div><button class="six" data-a="${close}" aria-label="Close">${ic.close}</button><div class="scroll"><div class="si">
    <img class="si-art" src="assets/login-tickets.png" alt=""><img class="si-logo" src="assets/logo-wbk-wordmark.svg" alt="webook"><h1>Your<br>super app<br>for fun</h1>${R.via === 'email' ? `<p class="si-who">Sign in with <b>${esc(R.email)}</b> to get your tickets, also with Apple or Google.</p>` : ''}
    <button class="si-btn light" data-a="r-login"><img src="assets/icon-apple.svg" alt="">Continue with Apple</button><button class="si-btn light" data-a="r-login"><img src="assets/icon-google.svg" alt="">Continue with Google</button>
    <p class="si-or">OR</p><input class="si-in" type="email" placeholder="Email" aria-label="Email" autocomplete="off" value="${R.via === 'email' ? esc(R.email) : ''}"><button class="si-btn pink" data-a="r-login">Continue with email</button>
    <p class="si-terms">By continuing, you agree to our <button data-a="noop">terms &amp; conditions.</button></p></div></div>`;

Object.assign(V, {
  // ---- receiver: link or AirDrop, app installed ----
  rwait: () => rlock(''),
  rairdrop: () => shot('airdrop', [[37, 144, 153, 45, 'r-decline', 'Decline'], [200, 144, 153, 45, 'r-open', 'Accept']], 'full',
    `<p class="adfix">${TP && got(R.seats) ? `Ahmed Khalid: ${short(R.seats.length, got(R.seats))}` : `Ahmed Khalid would like to share ${what(R.seats.length, 0)}`}</p>`),
  rsms: () => { const one = TP && R.seats.length === 1 && !got(R.seats); return `<div class="sms"><div class="smsh"><button class="ib" data-a="r-home" aria-label="Back">${ic.back}</button><span><span class="av s" style="background:#8e8e93">AK</span>Ahmed Khalid</span><i></i></div>
    <div class="scroll"><p class="when">Yesterday 9:41</p><div class="bubble">Hi! I’ve sent you ${TP ? offer(R.seats.length, got(R.seats)) : 'tickets'} to “${EVENT.name}”, ${R.via === 'email' ? `${one ? 'it’s' : 'they’re'} in your email. Open the webook.com app and sign in with ${esc(R.email)} to accept ${one ? 'it' : 'them'} <button data-a="r-bookingsnew">https://webook.com/app</button>` : `you can accept ${one ? 'it' : 'them'} using the following link <button data-a="r-open">https://webook.com/en/deeplink-universal?transfer_token=SDVqR1NzTm5JcVNVbmZ5Wg==</button><br>This link will expire in 24 hours`}</div></div><div class="smsin">iMessage</div></div>`; },
  rsplash: () => `<div class="splash"><img src="assets/logo-wbk.svg" alt="webook"></div>`,
  receive: () => `<div class="sheet"><div class="grab"></div><div class="scroll"><div class="pad rcv"><button class="ib" style="margin:8px 0 0 -10px" data-a="r-close" aria-label="Close">${ic.close}</button>${newTickets()}<div style="height:24px"></div></div></div>${footer(false)}</div>`,
  rlogin: () => `<div class="sheet"><div class="sisheet">${signIn('r-loginclose')}</div></div>`,
  rticket: () => X.carousel(mine().map(recv), X.S.tk, { close: TP ? 'r-mine' : 'r-bookings', send: 'noop' }),
  // Tap & Play: the received booking, each ticket with the card that came with it (our own page, not in Figma)
  rdetails: () => `${nav(EVENT.name, { more: 1, act: 'r-bookings' })}<div class="tabs pad"><button class="on">Tickets (${mine().length})</button></div>
    <div class="scroll"><div class="grp" style="padding-bottom:40px"><div class="grp-h">${TP ? 'Entry ticket' : 'GA3'}</div>${mine().map(seat => ticket(recv(seat), { act: 'r-ticket' })).join('')}</div></div>`,
  // ---- receiver: email (app only) ----
  remaillock: () => rlock(`<button class="push" data-a="r-email" aria-label="Open the email"><img src="assets/app-icon.png" alt=""><span><span class="t"><b>webook.com</b><i>now</i></span>${TP ? pushText() : `🎟️ ⏳ Action required: Accept your ${EVENT.name} tickets before they expire`}</span></button>`),
  remail: () => TP ? tpMail() : `<div class="mail"><div class="mailh"><button class="ib" data-a="r-home" aria-label="Back">${ic.back}</button><span>Inbox</span></div><div class="scroll"><div class="pad">
    <h2>🎟️ ⏳ Action required: Accept your ${EVENT.name} tickets before they expire</h2><div class="who"><span class="av s" style="background:#ff2c79">W</span><div><b>webook.com</b><small>to me</small></div></div><img class="mlogo" src="assets/logo-wbk.svg" alt="webook">
    <p>Hi ${first()},</p><p>You’ve been sent tickets for ${EVENT.name} and they’re currently pending acceptance.<br>To add the tickets to your account, please open the webook.com app and sign in using this email address.</p>
    <p><b>Important:</b></p><ul><li>Tickets will only appear in your account once they are accepted.</li><li>If they are not accepted, <b>they may expire or be withdrawn by the sender</b>.</li></ul>
    <button class="btn pink" data-a="r-bookingsnew">Accept your tickets in the app</button><p>Enjoy the event,<br>Team webook</p><h4>Event</h4>${evRow()}
    <h4>How can you access your tickets from the app?</h4><ol><li>Download webook.com app if you don’t have it</li><li>Navigate to bookings in the tabbar</li><li>Log in with your email to find your tickets</li><li>Accept tickets</li></ol><h4>Have questions?</h4><p class="dim-t">Please don’t hesitate to contact our customer support team.</p></div></div></div>`,
  rbookings: () => `${bkTop()}<div class="scroll">${R.done ? '' : `<div class="sec-l">New tickets for you</div><div class="newt"><div class="who"><span class="av s" style="background:#7b49ff">AK</span><div>Ahmed Khalid sent you ${TP ? packIn(R.seats.length, got(R.seats)) : what(R.seats.length)} to ${EVENT.name}</div></div>${TP && got(R.seats) ? `<div class="tpnew">${art()}<span>${got(R.seats) === 1 ? 'Tap &amp; Play card included' : got(R.seats) + ' Tap &amp; Play cards included'}</span></div>` : ''}<div class="row"><button class="btn" data-a="r-reject">Reject</button><button class="btn pink" data-a="r-details">View &amp; accept</button></div></div>`}
    ${R.owned.length || R.done === 'accepted' ? `<div class="sec-l">Upcoming bookings</div><button class="bk" data-a="${TP ? 'r-mine' : 'r-ticket'}"><img src="${POSTER}" alt=""><span><b>${EVENT.name}</b><small>${EVENT.when}</small><em>${what(mine().length, got(mine()))} ${ic.chev}</em></span></button>`
    : `<div class="empty">${X.I('<path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z"/>', 32)}<b>You don’t have any<br>upcoming bookings</b><button data-a="r-home">Refresh</button></div>`}
    <button class="link" data-a="noop">View past bookings</button><button class="link" data-a="noop">Can’t find your tickets?</button></div>${foot()}`,
  // ---- receiver without the app: install it, then log in (our own page, not in Figma) ----
  rinstall: () => `${webTop}<div class="scroll"><div class="dl"><h1>Your tickets<br><em>are in the app</em></h1>
    <p>${R.via === 'email' ? `Download the webook.com app and sign in with <b>${esc(R.email)}</b>. Your tickets are waiting under Bookings.` : 'Download the webook.com app and sign in. Your tickets are waiting under Bookings.'}</p>
    <div class="dl-stage" aria-hidden="true"><div class="dl-phone"><i></i><div class="dl-tk">
      <div class="dl-art"><img src="${POSTER}" alt=""><img class="dl-mark" src="assets/logo-wbk-wordmark.svg" alt=""></div>
      <div class="dl-body"><b>${EVENT.name}</b><small>Thu, Nov 26 · 6:00 PM · Riyadh</small></div><div class="dl-cut"></div>
      <div class="dl-foot"><dl><div><dt>Tickets</dt><dd>${R.seats.length}</dd></div>${TP && got(R.seats) ? `<div><dt>Tap &amp; Play ${got(R.seats) === 1 ? 'card' : 'cards'}</dt><dd>${got(R.seats)}</dd></div>` : ''}</dl><span>See tickets</span></div></div></div></div></div></div>
    <div class="foot inst-ft">${R.install === 'busy' ? '<div class="inst-bar" role="status" aria-label="Installing"><i></i></div><p class="inst-st">Installing…</p>'
      : R.install === 'done' ? '<button class="btn pink" data-a="r-openapp">Open webook app</button>' : `<div class="stores">${storeButton()}</div>`}</div>${webBar}`,
  // ---- the earlier web accept pages (no longer part of the flow) ----
  rweb: () => `${webTop}<div class="scroll"><div class="pad rcv web">${newTickets()}${footer(true)}</div></div>${webBar}`,
  rweblogin: () => `${webTop}<div class="scroll"><div class="pad login web"><img class="biglogo" src="assets/logo-wbk.svg" alt="webook"><h1>Login to webook.com</h1><label class="fl">Email</label><div class="field"><div class="inp"><input placeholder="you@email.com" aria-label="Email"></div></div><label class="fl">Password</label><div class="field"><div class="inp"><input type="password" aria-label="Password" readonly></div></div>
    <button class="link" style="margin:18px 0 18px auto">Reset your password?</button><button class="btn pink" data-a="r-weblogin">Login</button><p class="or">Don’t have account?</p><button class="btn" data-a="r-weblogin">Create an account</button></div></div>${webBar}`,
  rwebdone: () => shot('web-added', [[0, 40, 390, 804, 'r-home', 'Close']], 'full'),
  // ---- edge cases ----
  rinvalid: () => shot('link-invalid', [[0, 40, 390, 804, 'r-home', 'Close']], 'full'),
  rgone: () => `<div class="dim"><div class="bs"><div class="grab"></div><div class="ico gone">✕</div><h3>${TP && got(R.seats) ? (R.seats.length === 1 ? 'Ticket' : 'Tickets') + ' and ' + cardWord(got(R.seats)) : 'Tickets'} no longer available</h3><p>The sender may have cancelled the transfer or they’ve already been claimed.</p><div class="foot"><button class="btn" data-a="r-home">Back to home</button></div></div></div>`,

  // ---- sender: share sheet, notifications and reminders ----
  swhatsapp: () => shot('whatsapp', [[20, 560, 300, 110, 'r-sdetails', 'Back to booking'], [0, 40, 60, 70, 'r-sdetails', 'Back']], 'full'),
  snotify: () => shot('lock-accepted', [[21, 605, 348, 82, 'r-sdetails', 'Open booking']], 'lockshot'),
  snotifymail: () => lock('', [[`${X.S.replyBy === '' ? 'Someone' : X.S.replyBy || 'Ahmed Nasr'} has ${X.S.reply} ${TP ? sentThings() : 'the tickets'} you sent ${X.S.replyVia === 'link' ? 'by link' : 'to them'}.`, 'r-sdetails']]),
  sremindlock: () => lock('', [[remindText(), 'r-remind']]),
  sremind: () => `<div class="sheet"><div class="grab"></div><div class="scroll"><div class="pad rcv"><button class="ib" style="margin:8px 0 0 -10px" data-a="r-sdetails" aria-label="Close">${ic.close}</button><h1 class="sm">${reminded().length === 1 ? 'Your ticket has' : 'Your tickets have'} not been accepted yet</h1><p class="lead">${byEmail() ? `${byEmail().to[1].split(' ')[0]} hasn’t accepted yet. Send the email again to make sure they get it.` : `They haven’t claimed their ${reminded().length === 1 ? 'ticket' : 'tickets'} yet. Send a new link to make sure they get ${reminded().length === 1 ? 'it' : 'them'}.`}</p><h4>Event</h4>${evRow()}<h4>Tickets (${reminded().length})</h4>${reminded().map(t => ticket(t, { plain: 1, date: ['15 OCT', '5:30 PM'] })).join('<div style="height:12px"></div>')}<h4>Sent to</h4>${sentTo()}<div style="height:16px"></div></div></div><div class="foot">${remindActions('pink')}</div></div>`,
  sxfer: () => {
    // Tap & Play: the waiting tickets, each with or without its card. Both are read before sentSeats is filled in.
    const seats = TP ? sentNow() : X.S.sentSeats || [65], kept = TP ? keptNow() : [];
    X.S.sentSeats = seats; X.S.sentKept = kept;
    return `<div class="sheet"><div class="grab"></div><div class="nav wide"><button class="ib" data-a="r-sdetails" aria-label="Close">${ic.close}</button><b>Pending Transfer</b><button class="help" data-a="noop">${ic.help}Help</button></div><div class="scroll"><h1 class="title">Your tickets aren’t accepted yet</h1><p class="subt">${byEmail() ? byEmail().to[1].split(' ')[0] : 'Someone'} needs to accept</p><div class="card">${evRow()}<h4>Tickets (${seats.length})</h4>${seatLines(seats, kept)}</div><div class="card"><h4>Sent to</h4>${sentTo()}</div><p class="note">You’ll still see these tickets in your account as pending, and you can cancel anytime before they are approved.${TP ? cardNote(seats, kept, byEmail() ? byEmail().to[1].split(' ')[0] : 'the receiver') : ''}</p></div><div class="foot">${remindActions('light')}</div></div>`;
  }
});

// ---- sender: what the pending transfer holds ----
const sentNow = () => X.S.sentSeats || (PRESET.seats.length ? PRESET.seats : [65]);
const keptNow = () => X.S.sentSeats ? X.S.sentKept : PRESET.nocard;
// the reminder shows the tickets that are waiting, each with or without its card
function reminded() {
  if (!TP) return [{ seat: 65, st: 'ok' }];
  return sentNow().map(seat => ({ seat, st: 'ok', noCard: keptNow().includes(seat) }));
}
const sentThings = () => { const s = X.S.replied || { n: sentNow().length, c: cardsOf(sentNow(), keptNow()) }; return (s.n === 1 ? 'the ticket' : 'the tickets') + (s.c ? ' and ' + cardWord(s.c) : ''); };

// the reminder push: an email send offers the email again, only a link send offers a new link
const remindText = () => {
  const t = byEmail(), seats = sentNow(), c = cardsOf(seats, keptNow());
  const things = (seats.length === 1 ? 'your ticket' : 'your tickets') + (c ? ' and ' + cardWord(c) : '');
  return t ? `${esc(t.to[1].split(' ')[0])} hasn’t accepted ${things} yet. Tap to send the email again.` : `No one has claimed ${things} yet. Tap to send a new link.`;
};
// Tap & Play: the newest transfer still waiting, among these seats if given
const waitingTx = seats => X.S.tickets.filter(t => t.st === 'sent' && (!seats || seats.includes(t.seat))).sort((a, b) => b.tx - a.tx)[0];
// the transfer a reminder is about, and whether it went to a named person by email
const pending = () => waitingTx(X.S.sentSeats) || waitingTx();
const byEmail = () => { const t = pending(); return t && t.via === 'email' && t.to ? t : null; };
const sentTo = () => { const t = byEmail(); return t ? `<div class="who"><span class="av s" style="background:${t.to[2]}">${t.to[0]}</span><div><b>${t.to[1]}</b><small>${t.to[3]}</small></div></div>` : `<div class="who"><span class="av s" style="background:#3f3f46">${ic.link}</span><div><b>Sent by link</b><small>No one has claimed it yet</small></div></div>`; };
// an email send is resent as an email; switching it to a link is a separate, confirmed choice
const remindActions = main => byEmail()
  ? `<button class="btn ${main}" data-a="r-resend">Resend email to ${byEmail().to[1].split(' ')[0]}</button><button class="btn" data-a="r-switch">Send a link instead</button>`
  : `<button class="btn ${main}" data-a="r-newlink">Generate new link</button><button class="btn" data-a="r-sdetails">Dismiss</button>`;
const switchAsk = () => {
  const t = X.S.switchAsk && byEmail(); if (!t) return '';
  const group = X.S.tickets.filter(x => x.st === 'sent' && x.tx === t.tx), n = group.length, c = TP ? cardsOf(group.map(x => x.seat), group.filter(x => x.noCard).map(x => x.seat)) : 0, name = t.to[1].split(' ')[0];
  return `<div class="dim rask"><div class="bs" role="alertdialog" aria-label="Send a link instead"><div class="grab"></div><div class="ico">${ic.warnBig}</div><h3>Send a link instead?</h3><p>Anyone who opens the link can claim the ${n === 1 ? 'ticket' : 'tickets'}${c ? ' and ' + cardWord(c) : ''}. The email invite to ${name} will stop working.</p>
    <div class="foot"><button class="btn light" data-a="r-switchyes">Create link</button><button class="btn" data-a="r-switchno">Keep email invite</button></div></div></div>`;
};
function resend(el) {
  const box = el.closest('.etk[data-seat]'), t = box ? X.S.tickets.find(x => x.st === 'sent' && x.seat === +box.dataset.seat) : byEmail();
  if (!t || !t.to) return;
  viewTransfer(t);
  post({ t: 'deliver', how: 'email', via: 'email', seats: X.S.sentSeats, kept: X.S.sentKept, to: t.to[1], email: t.to[3] });
  if (!box) go('details', { tab: 'tickets' });
  toast('Email sent again', 'Sent to ' + t.to[3]);
}
// a new link for the waiting transfer: same tickets, same card choice. With nothing waiting, the sample link screen.
function newLink() {
  const t = pending();
  if (!t) { jump('link'); return; }
  X.S.tickets.forEach(x => { if (x.st === 'sent' && x.tx === t.tx) { x.via = 'link'; x.to = null; } });
  viewTransfer(t); go('link', { via: 'link', pendingView: false });
}
// the reminder about a transfer that is really waiting must not reset the sender's phone
function remindWaiting() {
  const t = waitingTx();
  if (!t) return false;
  viewTransfer(t); go('sremindlock');
  return true;
}

// ---- share sheet over the current sender screen ----
function shareSheet() {
  document.querySelector('.shareov')?.remove();
  const o = document.createElement('div'); o.className = 'shareov';
  o.innerHTML = `<div class="sharebox"><img src="assets/share-sheet.png" alt="Share sheet">${TP ? `<div class="sharehd"><img src="${POSTER}" alt=""><div><b>${informing() ? 'Tell ' + informing().to[1].split(' ')[0] : 'Send ' + what(sentNow().length, cardsOf(sentNow(), keptNow()))}</b><small>${EVENT.name}</small></div></div>` : ''}${[[330, 12, 50, 50, 'r-shareclose', 'Close'], [24, 252, 76, 100, 'r-sh-airdrop', 'AirDrop'], [112, 252, 76, 100, 'r-sh-sms', 'Messages'], [203, 252, 76, 100, 'r-sh-mail', 'Mail']].map(([x, y, w, h, a, l]) => `<button class="hot" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" data-a="${a}" aria-label="${l}"></button>`).join('')}</div>`;
  document.getElementById('app').appendChild(o);
  window.XMotion.dimIn(o);
}
const closeShare = () => { const o = document.querySelector('.shareov:not(.leaving)'); if (o) window.XMotion.dimOut(document.getElementById('app'), o); };
// the share sheet opened from an email send ("Inform Sara") passes on a note, not the tickets
const informing = () => { const t = X.S.tickets.find(x => x.st === 'sent' && x.tx === X.S.viewTx); return t && t.via === 'email' && t.to ? t : null; };
function deliver(how) {
  closeShare();
  const t = informing();
  if (t && PAIR) { post({ t: 'deliver', how: 'sms', via: 'email', seats: X.S.sentSeats, kept: X.S.sentKept, to: t.to[1], email: t.to[3] }); toast('Message sent', t.to[1].split(' ')[0] + ' was told to check their email'); return; }
  if (PAIR) { post({ t: 'deliver', how, via: 'link', seats: X.S.sentSeats || [65], kept: X.S.sentKept, to: '' }); toast('Link shared', how === 'airdrop' ? 'Sent with AirDrop' : 'Sent in a message'); }
  else go('swhatsapp');
}

function sentDetails() { if (!X.S.tickets.some(t => t.st !== 'ok') && !X.S.sentSeats) jump('sentdetails'); else go('details', { tab: 'tickets' }); }

// receiver taps Accept: a short loading state, then the next step of that path
function accept(el) {
  if (!R.agree) { if (el) X.toAgree(el); return; }
  if (!R.agree || R.busy) return;
  R.busy = true; draw();
  setTimeout(() => {
    R.busy = false;
    if (R.cancelled) { go('rgone'); return; }
    if (X.S.screen === 'rweb') { go('rweblogin'); return; }
    if (!R.loggedIn && R.via === 'link') { R.signFrom = ''; go('rlogin'); return; }
    finish('rticket');
  }, 900);
}
function finish(next) {
  R.done = 'accepted';
  R.ownedKept = R.ownedKept.filter(s => !R.seats.includes(s)).concat(R.kept.filter(s => R.seats.includes(s)));
  const c = TP ? got(R.seats) : 0;
  R.owned = [...new Set(R.owned.concat(R.seats))];
  post({ t: 'reply', st: 'accepted', via: R.via, seats: R.seats, by: { name: R.name, email: R.email } });
  go(TP && next === 'rticket' ? 'rdetails' : next); toast(c ? (R.seats.length === 1 ? 'Ticket' : 'Tickets') + ' and ' + cardWord(c) + ' accepted' : 'Tickets accepted', 'They are now in your bookings');
}
const openLink = () => {
  if (R.cancelled || R.done) { go('rinvalid'); return; }
  R.via = 'link'; R.agree = false;
  if (!R.installed) { R.install = ''; go('rinstall'); return; }
  go('rsplash'); setTimeout(() => { if (X.S.screen === 'rsplash') go('receive'); }, 900);
};

// after installing, the sign-in opens as a sheet over the download page
const openSignIn = () => { R.signFrom = 'install'; go('rlogin'); };

Object.assign(ON, {
  'r-home': () => go(ROLE === 'receiver' || !ROLE ? 'rwait' : 'details'),
  'r-bookings': () => go('rbookings'),
  'r-close': () => go('rbookings'),   // closing the sheet shows the app page behind it
  'r-mine': () => go('rdetails'),
  'r-ticket': el => go('rticket', el.dataset.seat ? { tk: +el.dataset.seat } : {}),
  'r-open': openLink,
  'r-decline': () => { go('rwait'); toast('AirDrop declined', 'Nothing was added'); },
  'r-agree': () => { R.agree = !R.agree; draw(); },
  'r-accept': accept,
  // after a fresh install the login comes before accepting, so it leads to the tickets to accept
  'r-login': () => { R.loggedIn = true; if (R.signFrom === 'install') { R.signFrom = ''; window.XMotion.forget(); } if (R.fresh) { R.fresh = false; R.agree = false; go(R.via === 'email' ? 'rbookings' : 'receive'); return; } finish('rticket'); },
  'r-install': () => { R.install = 'busy'; draw(); setTimeout(() => { if (X.S.screen !== 'rinstall') return; R.install = 'done'; R.installed = true; R.fresh = true; draw(); openSignIn(); }, 1800); },
  'r-openapp': () => openSignIn(),   // brings the sign-in sheet back after it was closed
  'r-loginclose': () => go(R.signFrom === 'install' ? 'rinstall' : 'rbookings'),
  'r-weblogin': () => finish('rwebdone'),
  'r-email': () => go('remail'),
  'r-bookingsnew': () => { if (R.cancelled) { go('rgone'); return; } R.via = 'email'; if (!R.installed) { R.install = ''; go('rinstall'); return; } go('rbookings'); },
  'r-details': () => { if (R.cancelled) { go('rgone'); return; } R.via = 'email'; R.agree = false; go('receive'); },
  'r-reject': () => { R.ask = true; draw(); },
  'r-rejectno': () => { R.ask = false; draw(); },
  'r-rejectyes': () => { R.ask = false; R.done = 'rejected'; post({ t: 'reply', st: 'rejected', via: 'email', seats: R.seats }); go('rbookings'); toast('Tickets rejected', 'The sender has been told'); },
  share: el => {   // "Share link again" on a pending ticket shares that ticket's own transfer
    const box = TP && el.closest('.etk[data-seat]'), t = box && X.S.tickets.find(x => x.st === 'sent' && x.seat === +box.dataset.seat);
    if (t) X.viewTransfer(t);
    shareSheet();
  },
  'r-shareclose': closeShare,
  'r-sh-airdrop': () => deliver('airdrop'),
  'r-sh-sms': () => deliver('sms'),
  'r-sh-mail': () => deliver('sms'),
  'r-sdetails': sentDetails,
  'r-remind': () => go('sremind'),
  'r-newlink': newLink,
  'r-resend': resend,
  'r-switch': () => { X.S.switchAsk = true; draw(); },
  'r-switchno': () => { X.S.switchAsk = false; draw(); },
  // the email invite stops working once the link replaces it
  'r-switchyes': () => { X.S.switchAsk = false; const t = byEmail(); if (!t) return; post({ t: 'cancel', seats: X.S.tickets.filter(x => x.st === 'sent' && x.tx === t.tx).map(x => x.seat) }); newLink(); }
});

// ---- two-phone demo wiring ----
['rbookings', 'receive'].forEach(k => { const page = V[k]; V[k] = () => page() + rejectAsk(); });
['sremind', 'sxfer'].forEach(k => { const page = V[k]; V[k] = () => page() + switchAsk(); });
if (PAIR && ROLE === 'sender') HOOK.sent = (via, seats) => { if (via === 'email') post({ t: 'deliver', how: 'email', via, seats, kept: X.S.sentKept, to: X.S.name, email: X.S.email }); };
if (PAIR && ROLE === 'sender') HOOK.cancelled = seats => post({ t: 'cancel', seats });
window.addEventListener('message', e => {
  if (e.origin !== location.origin) return;
  const d = e.data || {};
  if (d.t === 'existing-jump' && (V[d.screen] || d.screen === 'pending' || d.screen === 'sentdetails')) { closeShare(); if (d.screen !== 'sremindlock' || !remindWaiting()) open(d.screen); return; }
  if (!PAIR || d.x !== 'pair') return;
  if (ROLE === 'receiver') {
    if (d.t === 'deliver') { Object.assign(R, { via: d.via, seats: d.seats, kept: d.kept || [], agree: false, busy: false, cancelled: false, done: '', loggedIn: R.owned.length > 0, install: '', fresh: false, name: d.to || 'Ahmed Nasr', email: d.email || 'ahmed.nasr@webook.com' });
      // a ticket offered again is back with the sender, so its earlier acceptance and card choice no longer apply
      if (TP) { R.owned = R.owned.filter(s => !d.seats.includes(s)); R.ownedKept = R.ownedKept.filter(s => !d.seats.includes(s)); }
      go(d.how === 'airdrop' ? 'rairdrop' : d.how === 'email' ? 'remaillock' : 'rsms'); }
    if (d.t === 'cancel' && d.seats.some(s => R.seats.includes(s))) R.cancelled = true;
    if (d.t === 'setup') R.installed = d.installed;
  } else if (ROLE === 'sender' && d.t === 'reply') {
    const hit = t => t.st === 'sent' && (!TP || !d.seats || d.seats.includes(t.seat)), answered = X.S.tickets.filter(hit);
    if (TP) X.S.replied = { n: answered.length, c: cardsOf(answered.map(t => t.seat), answered.filter(t => t.noCard).map(t => t.seat)) };
    // a link has no recipient until someone claims it: then it is the account that claimed
    const claim = d.by ? [d.by.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(), d.by.name, '#7b49ff', d.by.email] : null;
    if (d.st === 'accepted') answered.forEach(t => { if (t.via === 'link') t.to = claim; });
    const who = answered.find(t => t.to);
    X.S.replyBy = who ? who.to[1] : ''; X.S.replyVia = answered[0] && answered[0].via;
    // accepted tickets leave the booking but stay listed under Sent tickets
    if (TP && d.st === 'accepted') answered.forEach(t => X.S.sentDone.push({ seat: t.seat, st: 'accepted', via: t.via, tx: t.tx, to: t.to, noCard: t.noCard }));
    // cards left out of an accepted transfer stay in the sender's wallet; a rejected one goes back as it was
    answered.forEach(t => { t.st = d.st === 'accepted' ? 'gone' : 'ok'; if (t.noCard) { if (d.st === 'accepted') X.S.walletCards.push(t.seat); delete t.noCard; } });
    X.S.tickets = X.S.tickets.filter(t => t.st !== 'gone');
    X.S.reply = d.st; closeShare();
    go(!TP && d.via === 'link' && d.st === 'accepted' ? 'snotify' : 'snotifymail');
  }
});

// every screen can be opened on its own from the sidebar list
function open(name) {
  Object.assign(R, { seats: [65], agree: false, busy: false, cancelled: false, done: '', loggedIn: false, installed: true, install: '', fresh: false, owned: [], kept: [], ownedKept: [] });
  if (TP && PRESET.seats.length) R.seats = PRESET.seats.slice();   // ?seats=65,66,67&nocard=66
  if (TP) R.kept = PRESET.nocard.slice();
  R.via = /^(remail|remaillock|rbookings|receivemail)$/.test(name) ? 'email' : 'link';
  if (name === 'receivemail') { jump('receive'); R.via = 'email'; draw(); return; }
  if (name === 'rbookingsdone') { jump('rbookings'); R.done = 'accepted'; draw(); return; }
  jump(name);
  if (name === 'snotifymail') { X.S.reply = 'accepted'; draw(); }
}

// whose card a tap on a received ticket opens
X.cardOwner = () => /^r(details|ticket)$/.test(X.S.screen) ? { name: R.name.toUpperCase(), received: 'Ahmed Khalid', cards: mine().filter(s => !bare(s)).map(s => CARDS[s]).filter(Boolean) }
  : PAIR && ROLE === 'sender' ? { name: 'AHMED KHALID', cards: X.S.tickets.map(t => t.seat).concat(X.S.walletCards).map(s => CARDS[s]).filter(Boolean) } : null;

const start = Q.get('screen');
if (start) open(start); else if (ROLE === 'receiver') go('rwait'); else draw();
})();
