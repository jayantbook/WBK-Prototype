// Share card (receiver side), after Figma "06 B - More actions -> Share card (Receiver side)":
// invite arrives by message or email, opens "Jayant invited you to their card", accept lands on My cards with a "Shared by" row.
// Runs on its own, from the sidebar, or as the right-hand phone in dual.html (role=receiver).
const RSCREENS = ['rlock', 'rmsg', 'rmail', 'rland', 'rerr', 'rrej'];
const R = { inv: [], cur: null };
// the shared card is a BLVD World card, so its wording follows that zone's card setup
const rBal = () => (pkgAt(0) ? 'cash and rides' : 'cash and Play Passes');
const rValid = () => (pkgAt(0) ? 'Rides can be used on ' + dayAt(0)[1] + ' only. Entry tickets not included.' : 'Each Play Pass is valid for 24 hours from its first scan. Entry tickets not included.');
let R_SNAP = null;
let R_NAME = 'Sara Ahmed', R_EMAIL = 'sara.sharma@example.com';
const R_OWNER = 'Jayant Sharma', R_O1 = 'Jayant';
const R_FIRST = () => R_NAME.split(' ')[0];
const rInv = id => R.inv.find(i => i.id === id);
const rLink = 'https://webook.com/7Js&hs';
const rState = i => (!i ? 'gone' : i.st === 'revoked' ? 'revoked' : (i.st === 'new' || i.st === 'opened') && i.exp && fNow() > i.exp ? 'expired' : i.st);
const rDate = () => new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const rSvg = (d, s = 24, w = 1.8) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const RI = {
  msg: rSvg('<path d="M12 4c4.700 0 8.500 3 8.500 6.800S16.700 17.600 12 17.600c-.8 0-1.600-.1-2.300-.3L5.500 19.500l1-3.500C4.900 14.800 3.500 12.900 3.500 10.800 3.500 7 7.300 4 12 4z" fill="currentColor" stroke="none"/>', 22),
  mail: rSvg('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m4 7 8 6 8-6"/>', 22),
  warn: rSvg('<path d="M12 4 21 19H3z"/><path d="M12 10v4.500M12 17v.2"/>', 34, 2),
  qr: ic('qr', 24), doc: ic('doc', 24),
  users: rSvg('<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.5-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500M16 5.200a3.500 3.500 0 0 1 0 6.600M18 14.800c2 .6 3.200 2.400 3.500 5.200"/>', 24),
  joinIc: '<svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="26" cy="19" r="9.500" stroke="var(--content-positive)" stroke-width="4.500"/><path d="M8 54c1.500-11 8.500-17 18-17 4 0 7.500 1 10.500 3" stroke="var(--content-positive)" stroke-width="4.500" stroke-linecap="round"/><path d="M48 38v16M40 46h16" stroke="var(--content-positive)" stroke-width="4.500" stroke-linecap="round"/></svg>',
};
// Tickets from a booking with Tap & Play cards (i.tix.tp): every message states exactly how many tickets come with a card, or says tickets only
function tpInfo(i) {
  if (!(i && i.tix && i.tix.tp)) return null;
  const list = i.tix.tickets, n = list.length, c = list.filter(t => t.card).length, one = n === 1;
  const tix = one ? 'a ticket' : n + ' tickets';
  const wth = !c ? '' : ' and ' + (one ? 'a' : c) + ' Tap &amp; Play card' + (c === 1 ? '' : 's');   // tickets and cards are counted side by side
  return { list, n, c, one, tix,
    line: R_O1 + ' sent you ' + tix + wth,
    what: !c ? '' : c < n ? c + ' of your ' + n + ' tickets ' + (c === 1 ? 'comes' : 'come') + ' with a Tap &amp; Play card.' : one ? 'Your ticket comes with a Tap &amp; Play card.' : 'Each of your ' + n + ' tickets comes with a Tap &amp; Play card.',
    cta: 'Accept ' + (one ? 'ticket' : 'tickets') + (c ? ' and Tap &amp; Play ' + (c === 1 ? 'card' : 'cards') : '') };
}
const rPreview = i => tpInfo(i) ? (i.kind === 'mail' ? tpInfo(i).line + ' for ' + i.tix.event.name + '.' : 'Hi ' + R_FIRST() + '! I’ve sent you ' + tpInfo(i).line.slice((R_O1 + ' sent you ').length) + ' for “' + i.tix.event.name + '”. Claim ' + (tpInfo(i).one ? 'it' : 'them') + ' with this link ' + rLink) : i.tix ? (i.kind === 'mail' ? R_O1 + ' sent you ' + i.tix.sum : 'Hi ' + R_FIRST() + '! I’ve sent you ' + i.tix.sum + ' for “' + i.tix.event.name + '”, claim them with this link ' + rLink) : i.kind === 'mail' ? R_O1 + ' shared their card with you' : 'Hi ' + R_FIRST() + '! I’ve sent you a Tap & Play card to “Boulevard World”, you can accept the card by tapping on this link ' + rLink;

// the owner's card, shared with this person
function rCardData(used) {
  const base = rCardBase(used);
  if (R_SNAP) Object.assign(base, JSON.parse(JSON.stringify(R_SNAP)));
  return base;
}
function rCardBase(used) {
  return { id: 7, qrId: 1, last4: '0001', name: 'JAYANT SHARMA', zone: 0, cash: 500, rides: [sharedRides(0)], wallet: false, active: true, shared: { by: R_OWNER },
    // everyone who uses the card sees all of its activity, so the list is never empty: the card's earlier top-up and uses show for both people
    log: (used ? [{ ic: 'ferris', a: 'Superfly', b: 'Spent • Today, 9:18 PM', v: -35 }, { ic: 'ferris', a: 'Star Flyers', b: 'Redeemed • Today, 7:42 PM', v: -1, unit: 1 }] : []).concat([{ ic: 'addcash', a: 'Top up', b: 'Added • Today, 6:59 PM', v: used ? 535 : 500 }]) };
}

// ---------- screens ----------
SCREENS.rlock = function () {
  const list = R.inv.slice().reverse().map(i => '<button class="fnt" data-act="rnotif" data-id="' + i.id + '"><span class="rapp ' + i.kind + '">' + (i.kind === 'mail' ? RI.mail : RI.msg) + '</span><span class="vl-tx"><b>' + (i.kind === 'mail' ? 'Mail' : R_OWNER) + '</b><small>' + rPreview(i) + '</small></span><em>now</em></button>').join('');
  return '<div class="vno fnl"><img class="vl-lock" src="assets/lock-icon.png" alt="Locked"><div class="vl-date">' + rDate() + '</div><div class="vl-time">' + nowClock() + '</div>'
    + (list ? '<div class="fnts">' + list + '</div>' : '<p class="rwait">No new notifications</p>') + '</div>';
};
// L4 · Link sent in Messages (iOS Messages, dark)
SCREENS.rmsg = function () {
  const i = rInv(R.cur) || {}, thanks = i.st === 'accepted';
  return '<div class="rim"><div class="rim-h"><button class="rim-b" data-act="back" aria-label="Back"><svg width="14" height="22" viewBox="0 0 14 22" fill="none" aria-hidden="true"><path d="M12 2 3 11l9 9" stroke="var(--content-info)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
    + '<div class="rim-c"><img src="assets/avatar.webp" alt=""><small>' + R_OWNER + ' <i>›</i></small></div><span class="rim-v">' + rSvg('<rect x="3" y="6.500" width="12.500" height="11" rx="3"/><path d="m15.500 10.500 5-3v9l-5-3z"/>', 26, 1.800) + '</span></div>'
    + '<div class="body rim-body"><div class="rim-d">Yesterday 9:41</div><div class="rim-l">Hi ' + R_FIRST() + '! I’ve sent you a Tap &amp; Play card to “Boulevard World”, you can accept the card by tapping on this link <button class="rlinkb" data-act="ropen" data-id="' + R.cur + '">' + rLink + '</button><br><br>Download App Here <u>https://apps.apple.com/us/app/webook-com-fun-things-to-do/id6468667896</u></div>'
    + (thanks ? '<div class="rim-d" style="margin-top:14px">Today 6:32</div><div class="rim-r">Thanks for sharing</div>' : '') + '</div>'
    + '<div class="rim-f"><span class="rim-ic">' + rSvg('<path d="M4 8h3l1.500-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.500" r="3.500"/>', 22) + '</span><span class="rim-ic"><b>A</b></span><div class="rim-in"><span>iMessage</span>' + rSvg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>', 20) + '</div></div></div>';
};
// M1 · Invite email (Gmail, light)
SCREENS.rmail = function () {
  const i = rInv(R.cur) || {}, by = new Date((i.exp || fNow() + 6048e5)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ', 7:00 PM';
  return '<div class="rgm"><div class="rgm-h"><button class="rgm-b" data-act="back" aria-label="Back">' + rSvg('<path d="m15 5-7 7 7 7"/>', 26, 2) + '</button><b>Email</b><span style="width:26px"></span></div>'
    + '<div class="body rgm-body"><div class="rgm-sub"><b>' + R_O1 + ' added you to their fa…</b><i class="rgm-tag"></i><span class="rgm-in">Inbox</span><span class="rgm-st">' + rSvg('<path d="m12 3.500 2.600 5.300 5.800.8-4.200 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.200-4.100 5.800-.8z"/>', 24, 1.600) + '</span></div>'
    + '<div class="rgm-from"><span class="rgm-av">WBK</span><div><b>webook.com</b> <small>3 days ago</small><div class="rgm-to">to me ▾</div></div><span class="rgm-ic">' + rSvg('<path d="M9 7 4 12l5 5M4 12h9a7 7 0 0 1 7 7"/>', 22, 1.800) + rSvg('<circle cx="12" cy="5" r="1.600" fill="currentColor"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/><circle cx="12" cy="19" r="1.600" fill="currentColor"/>', 22) + '</span></div>'
    + '<div class="rgm-logo">' + WBK_PINK + '</div><p>Hi ' + R_NAME.split(' ')[0] + ',</p><p>' + R_OWNER + ' invited you to use their Tap &amp; Play card for BLVD World.</p>'
    + '<p>Accept the invite in the webook app, signed in with ' + R_EMAIL + '. Once you accept, you can pay with the card’s ' + rBal() + ' using the same QR as ' + R_O1 + '. You and ' + R_O1 + ' both see the card’s activity.</p>'
    + '<button class="rgm-btn" data-act="ropen" data-id="' + (i.id || R.cur) + '">Accept invite in the app</button>'
    + '<p>Please accept by ' + by + '. After that, the invite expires and ' + R_O1 + ' needs to send a new one.</p><p style="margin-top:28px">Team webook</p>'
    + '<h3>What you can use</h3><p class="rgm-use">SAR 500 cash · 9 rides</p><p class="rgm-sm">' + rValid() + '</p>'
    + '<div class="rgm-foot"><b>Have questions?</b><p>Our customer support team is happy to help.</p><p>Phone number: +966 115 048 568<br>Email: help@support.webook.com</p><b>Follow webook for news and the latest updates</b><b>Download the webook app to enjoy more</b><small>Copyright © 2026 webook.com. All rights reserved.</small></div></div></div>';
};
// M2 · Join shared card
const rHow = items => '<div class="fhow rhow"><div class="h18">How sharing works?</div>' + items.map((r, i) => (i ? '<div class="divider"></div>' : '') + '<div class="frow"><div class="fic">' + r[0] + '</div><div><b>' + r[1] + '</b><small>' + r[2] + '</small></div></div>').join('') + '</div>';
const RHOW = [[RI.qr, 'One QR for everyone', 'Everyone pays with the same QR code on this card, using its balance for cash and Play Passes.'], [RI.doc, 'See card activity', 'Every payment and top-up on the card shows in one list, for everyone who uses it.'], [RI.users, 'Add or remove members', 'Card owner can add or remove members anytime']];
const rHowList = () => (pkgAt(0) ? RHOW.map(r => [r[0], r[1], r[2].replace('cash and Play Passes', 'cash and rides')]) : RHOW);
const rOwner = () => '<div class="rown"><img src="assets/avatar.webp" alt=""><div><b>' + R_OWNER + '</b><small>Owner</small></div></div>';
SCREENS.rland = function () {
  const i = rInv(R.cur), st = rState(i);
  if (st !== 'new' && st !== 'opened') return SCREENS.rerr();
  return hdr({ lead: 'close', title: '' }) + '<div class="body pb" style="padding-top:0"><div class="fst rjoin"><div class="rjic">' + RI.joinIc + '</div><h1>' + R_O1 + ' invited you to their card</h1><p>Pay with their card’s cash and rides using your own QR</p>' + zig() + '</div>'
    + fCard({ last4: '0001', zone: 0, cash: 500, rides: [sharedRides(0)] }).replace('class="fcard2"', 'class="fcard2 fst-c"') + rOwner() + rHow(rHowList()) + '</div>'
    + '<div class="dock fdk2 rdk"><button class="btn sec" data-act="rdecline">Decline</button><button class="btn" data-act="raccept">Accept invite</button></div>';
};
SCREENS.rerr = function () {
  const st = rState(rInv(R.cur));
  const t = st === 'expired' ? ['This invite has expired', 'Invites are valid for 24 hours. Ask ' + R_O1 + ' to send you a new one.'] : ['This invite is no longer valid', R_O1 + ' cancelled this invite. Ask ' + R_O1 + ' to send you a new one.'];
  return hdr({ lead: 'close', title: '' }) + '<div class="body pb" style="padding-top:0"><div class="fst" style="padding-top:12px"><div class="fchk rwarn">' + RI.warn + '</div><h1>' + t[0] + '</h1><p>' + t[1] + '</p></div></div><div class="dock"><button class="btn sec" data-act="rlockgo">Close</button></div>';
};
SCREENS.rrej = function () {
  return hdr({ lead: 'close', title: '' }) + '<div class="body pb" style="padding-top:0"><div class="fst" style="padding-top:12px"><div class="fchk rwarn">' + RI.warn + '</div><h1>Invitation declined</h1><p>' + R_O1 + ' will be told that you declined. You can ask ' + R_O1 + ' to send a new invite any time.</p></div></div><div class="dock"><button class="btn sec" data-act="rlockgo">Done</button></div>';
};
// A7 · Share card, member view (Leave)
function rFam(c) {
  return hdr({ lead: 'back', title: 'Share card' }) + '<div class="body" style="padding-top:0"><div class="fwrap">' + fCard(c)
    + '<div class="h22 fmh">Members</div><div class="fown"><img src="assets/avatar.webp" alt=""><div><b>' + R_OWNER + '</b><small>Owner</small></div></div>'
    + '<div class="fmem rme"><div class="fmt">' + fAvN(R_NAME, '#2a5bff', 0) + '<div class="fmn"><b>' + R_NAME + ' (You)</b><small>' + R_EMAIL + '</small></div></div><div class="fma"><button class="fbtn" data-act="rleave">Leave</button></div></div>'
    + rHow(rHowList()) + '</div></div>';
}
const _rfam = SCREENS.fam;
SCREENS.fam = function () { const c = cur(); return c && c.shared ? rFam(c) : _rfam(); };
SHEETS.rleave = function () {
  return fConfirmSheet('Leave this card?', 'You won’t be able to pay with ' + R_O1 + '’s card anymore. Your past payments stay in ' + R_O1 + '’s activity. ' + R_O1 + ' can invite you again.', 'Yes, leave', 'rleaveyes', 'Stay on card');
};


// ---------- Send tickets (receiver side): an email or message with tickets, accept to take ownership ----------
const rTixSum = i => i.tix.sum;
const rTixLines = i => i.tix.tickets.map(t => '<div class="line os"><div class="ctn"><div>' + (window.uTierTile ? uTierTile('ga1') : '') + '</div><div class="tx"><div>' + t.tn + ' ' + '***' + String(t.num).slice(-6) + '</div><div>' + (t.card ? 'With Tap &amp; Play card •••• ' + t.card : t.band ? 'With wristband' : 'Ticket only') + '</div></div></div></div>').join('');
const _rmsgT = SCREENS.rmsg;
SCREENS.rmsg = function () {
  const i = rInv(R.cur); const h = _rmsgT();
  const p = tpInfo(i);
  return i && i.tix ? h.replace('I’ve sent you a Tap &amp; Play card to “Boulevard World”, you can accept the card by tapping on this link', 'I’ve sent you ' + (p ? p.line.slice((R_O1 + ' sent you ').length) : rTixSum(i)) + ' for “' + i.tix.event.name + '”, claim ' + (p && p.one ? 'it' : 'them') + ' by tapping on this link').replace('Thanks for sharing', 'Thanks for the tickets') : h;
};
// the real card artwork; two or more cards are shown as a small fan (only the front one is announced)
const tpFan = (p, cls) => '<span class="tps-fan' + (cls ? ' ' + cls : '') + (p.c > 1 ? ' many' : '') + '">' + (p.c > 1 ? '<img class="back" src="assets/card-front.png" alt="" width="900" height="600">' : '') + '<img class="front" src="assets/card-front.png" alt="BLVD World Tap &amp; Play card' + (p.c > 1 ? 's' : '') + '" width="900" height="600"></span>';
// Email top banner: the event art lights up behind the sender, and the real ticket(s) and card(s) drop in on a lit stage
function tpBanner(p, e) {
  const c = p.c, n = p.n;
  const bits = '<span class="tpm-bits" aria-hidden="true">' + '<i></i>'.repeat(14) + '</span>';
  const tk = '<span class="tpm-tk' + (n > 1 ? ' many' : '') + '" aria-hidden="true">' + (n > 2 ? '<span class="tpm-tk-b two"></span>' : '') + (n > 1 ? '<span class="tpm-tk-b"></span>' : '')
    + '<span class="tpm-tk-f"><span class="tpm-tk-m"><small>Entry ticket</small><b>' + e.name + '</b><span>' + e.date + '</span><i class="tpm-code"></i></span>'
    + '<span class="tpm-tk-s"><small>Admit</small><b>' + n + '</b></span></span></span>';
  const cd = !c ? '' : '<span class="tpm-cd' + (c > 1 ? ' many' : '') + '" aria-hidden="true">' + (c > 1 ? '<img class="back" src="assets/card-front.png" alt="" width="900" height="600">' : '')
    + '<span class="tpm-cd-f"><img src="assets/card-front.png" alt="" width="900" height="600"></span>' + (c > 1 ? '<em>' + c + ' cards</em>' : '') + '</span>';
  const label = n + (n === 1 ? ' ticket' : ' tickets') + (c ? ' and ' + c + ' Tap &amp; Play ' + (c === 1 ? 'card' : 'cards') : '') + ' from ' + R_O1;
  return '<div class="tpm-hero' + (c ? '' : ' solo') + '"><img class="tpm-art" src="assets/' + e.img + '" alt="' + e.name + ' event artwork">'
    + '<span class="tpm-rays" aria-hidden="true"></span>' + bits
    + '<span class="tpm-who"><img src="assets/avatar.webp" alt="">' + R_O1 + ' sent you this</span>'
    + '<div class="tpm-drop" role="img" aria-label="' + label + '">' + tk + cd + '</div></div>';
}
// M1 · Ticket email for a card booking (light mode only; tokens are scoped to .tpm in css/tapplay-send.css)
function tpMail(i) {
  const p = tpInfo(i), e = i.tix.event, c = p.c, cards = c === 1 ? 'card' : 'cards';
  const by = new Date(i.exp || fNow() + 864e5).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ', 7:00 PM';
  const kicker = c ? (p.one ? 'Ticket' : 'Tickets') + ' + Tap &amp; Play ' + cards : (p.one ? 'Your ticket' : 'Your tickets');
  const row = t => '<li class="tpm-t"><div class="tpm-t-h"><b>' + t.tn + '</b><span dir="ltr">***' + String(t.num).slice(-6) + '</span></div>'
    + (!c ? (t.band ? '<div class="tpm-t-c none">With wristband</div>' : '')
      : t.card ? '<div class="tpm-t-c"><img src="assets/card-front.png" alt="" width="900" height="600"><span><b>Comes with a Tap &amp; Play card</b><small><span dir="ltr">•••• ' + t.card + '</span> · BLVD World</small>' + (window.uTpBal ? uTpBal(t.card, (i.tix.cards || []).find(k => k.last4 === t.card)) : '') + '</span></div>'
        : '<div class="tpm-t-c none">' + (t.band ? 'With wristband' : 'Ticket only, no card') + '</div>') + '</li>';
  const point = (ico, t, s) => '<li><span class="tpm-ic">' + ico + '</span><span><b>' + t + '</b><small>' + s + '</small></span></li>';
  const step = (k, t, s) => '<li><span class="tpm-n" aria-hidden="true">' + k + '</span><span><b>' + t + '</b><small>' + s + '</small></span></li>';
  return '<div class="rgm tpm"><div class="rgm-h"><button class="rgm-b" data-act="back" aria-label="Back">' + rSvg('<path d="m15 5-7 7 7 7"/>', 26, 2) + '</button><b>Email</b><span style="width:26px"></span></div>'
    + '<div class="body tpm-body">'
    + '<div class="tpm-meta"><div class="tpm-subj"><h2>' + p.line + '</h2><span class="rgm-in">Inbox</span></div>'
    + '<div class="rgm-from"><span class="rgm-av" aria-hidden="true">WBK</span><div><b>webook.com</b> <small>now</small><div class="rgm-to">to me ▾</div></div></div></div>'
    + '<div class="tpm-canvas"><div class="tpm-logo" role="img" aria-label="webook">' + WBK_PINK + '</div>'
    + '<div class="tpm-main">' + tpBanner(p, e)
    + '<div class="tpm-intro"><span class="tpm-kick">' + kicker + '</span><h1>' + p.line + '</h1>'
    + '<p>Hi ' + R_FIRST() + ', ' + R_OWNER + ' sent you ' + p.tix + ' for ' + e.name + '.' + (c ? ' ' + p.what : '') + '</p>'
    + '<button class="tpm-btn" data-act="ropen" data-id="' + (i.id || R.cur) + '">Accept</button>'
    + '<p class="tpm-small">Ownership moves to you when you accept.</p></div></div>'
    + '<section class="tpm-sec"><h3>' + (p.one ? 'Your ticket' : 'Your tickets (' + p.n + ')') + '</h3><div class="tpm-ev"><b>' + e.name + '</b><span>' + e.date + '</span><span>' + e.venue + '</span></div><ul class="tpm-list">' + p.list.map(row).join('') + '</ul><p class="tpm-small">Entry tickets are valid on the date shown on each ticket.</p></section>'
    + (c ? '<section class="tpm-sec"><h3>What you can do with the ' + cards + '</h3><ul class="tpm-points">'
      + point(rSvg('<path d="M8.500 8a6 6 0 0 1 0 8M12 5.500a10 10 0 0 1 0 13M15.500 3a14 14 0 0 1 0 18"/>', 22, 2), 'Tap to ride', 'Use the card on rides at BLVD World.')
      + point(rSvg('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500H14zM20 14v6h-4"/>', 22, 1.800), 'Or use its QR', 'Show the card’s QR in the webook app.')
      + point(rSvg('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M15.500 14.500H17"/>', 22, 1.800), c === 1 ? 'The balance comes with it' : 'Their balance comes with them', c === 1 ? 'The card becomes yours. Add cash or rides any time.' : 'The cards become yours. Add cash or rides any time.')
      + '</ul></section>' : '')
    + '<section class="tpm-sec"><h3>How to accept</h3><ol class="tpm-steps">'
    + step(1, 'Tap the accept button', 'It opens the invite in the webook app.')
    + step(2, 'Sign in', 'Use ' + R_EMAIL + '.')
    + step(3, 'Accept', 'The ' + (p.one ? 'ticket' : 'tickets') + (c ? ' and ' + cards : '') + (p.one && !c ? ' moves' : ' move') + ' to your account.')
    + '</ol></section>'
    + '<div class="tpm-from"><img src="assets/avatar.webp" alt=""><div><small>Sent by</small><b>' + R_OWNER + '</b><span>jayant@example.com</span></div></div>'
    + '<div class="tpm-foot"><p>Please accept by ' + by + '. After that, the invite expires and ' + R_O1 + ' needs to send a new one. ' + R_O1 + ' can cancel any time before you accept.</p>'
    + '<b>Have questions?</b><p>Our customer support team is happy to help.</p><p>Phone number: +966 115 048 568<br>Email: help@support.webook.com</p><p>Team webook</p><small>Copyright © 2026 webook.com. All rights reserved.</small></div>'
    + '</div></div></div>';
}
const _rmailT = SCREENS.rmail;
SCREENS.rmail = function () {
  const i = rInv(R.cur); if (tpInfo(i)) return tpMail(i);
  let h = _rmailT();
  if (!(i && i.tix)) return h;
  const rep = (a, b) => { h = h.split(a).join(b); };
  rep(R_O1 + ' added you to their fa…', R_O1 + ' sent you tickets');
  rep(R_OWNER + ' invited you to use their Tap &amp; Play card for BLVD World.', R_OWNER + ' sent you ' + rTixSum(i) + ' for ' + i.tix.event.name + '.');
  rep('Accept the invite in the webook app, signed in with ' + R_EMAIL + '. Once you accept, you can pay with the card’s ' + rBal() + ' using the same QR as ' + R_O1 + '. You and ' + R_O1 + ' both see the card’s activity.', 'Accept in the webook app, signed in with ' + R_EMAIL + '. Ownership of the tickets' + (i.tix.cards.length || i.tix.bands.length ? ' and the linked card or wristband' : '') + ' moves to you, and ' + R_O1 + ' can no longer use ' + (i.tix.tickets.length === 1 ? 'it' : 'them') + '.');
  rep('Accept invite in the app', 'Accept tickets in the app');
  rep('<h3>What you can use</h3><p class="rgm-use">SAR 500 cash · 9 rides</p><p class="rgm-sm">' + rValid() + '</p>', '<h3>What you get</h3><p class="rgm-use">' + rTixSum(i) + '</p><p class="rgm-sm">Entry tickets are valid on the date shown on each ticket.</p>');
  return h;
};
const _rlandT = SCREENS.rland;
SCREENS.rland = function () {
  const i = rInv(R.cur), st = rState(i);
  if (i && i.tix && st === 'rejected') return SCREENS.rrej();   // declined tickets: opening the link again says so
  if (!(i && i.tix) || (st !== 'new' && st !== 'opened')) return _rlandT();
  const t = i.tix, p = tpInfo(i), c = p ? p.c : 0;
  const top = c ? tpFan(p, 'tps-fan--join') : '<div class="rjic">' + RI.joinIc + '</div>';
  const text = p ? 'For ' + t.event.name + '. ' + (c ? p.what + ' ' : '') + 'Ownership moves to you when you accept' + (c ? ', and ' + (c === 1 ? 'the card moves with its balance. You can add cash or rides to it.' : 'the cards move with their balance. You can add cash or rides to them.') : '.') : rTixSum(i) + ' for ' + t.event.name + '. Ownership moves to you when you accept.';
  return hdr({ lead: 'close', title: '' }) + '<div class="body pb" style="padding-top:0"><div class="fst rjoin">' + top + '<h1>' + (p ? p.line : R_O1 + ' sent you tickets') + '</h1><p>' + text + '</p>' + zig() + '</div>'
    + '<div class="order os-o"><div class="tile"><img src="assets/' + t.event.img + '" alt="" style="display:block;width:100%;height:100%;border-radius:12px;object-fit:cover"></div><div class="meta"><div class="t12 sec">Tickets from ' + R_O1 + '</div><div class="h22">' + t.event.name + '</div><div class="t12 sec">' + t.event.date + '</div><div class="t12 sec">' + t.event.venue + '</div></div></div>'
    + rTixLines(i) + rOwner() + '</div>'
    + '<div class="dock rdk rtk"><button class="btn sec" data-act="rtdecline">Decline</button><button class="btn cta" data-act="raccept" aria-label="' + (p ? p.cta : 'Accept tickets') + '">Accept</button></div>';
};
// what a ticket invite carries, in words: "the tickets and the card"
function rTixIt(i) { const n = i.tix.tickets.length, p = tpInfo(i), c = p ? p.c : 0; return { n, c, what: (n === 1 ? 'the ticket' : 'the tickets') + (c ? ' and the ' + (c === 1 ? 'card' : 'cards') : ''), many: n > 1 || c > 0 }; }
// declining a shared card asks first
SHEETS.rdecline = function () {
  return fConfirmSheet('Decline this invite?', R_O1 + ' will be told that you declined. To use the card later, ask ' + R_O1 + ' to send a new invite.', 'Yes, decline', 'rdeclineyes', 'No, go back');
};
SHEETS.rtdecline = function () {
  const i = rInv(R.cur); if (!i || !i.tix) return '';
  const w = rTixIt(i);
  return fConfirmSheet('Decline ' + w.what + '?', R_O1 + ' gets ' + (w.many ? 'them' : 'it') + ' back. To receive ' + (w.many ? 'them' : 'it') + ' again, ask ' + R_O1 + ' to send a new invite.', 'Yes, decline', 'rtdeclineyes', 'No, go back');
};
const _rrejT = SCREENS.rrej;
SCREENS.rrej = function () {
  const i = rInv(R.cur); if (!i || !i.tix) return _rrejT();
  const w = rTixIt(i), Up = w.what.charAt(0).toUpperCase() + w.what.slice(1);
  return hdr({ lead: 'close', title: '' }) + '<div class="body pb" style="padding-top:0"><div class="fst" style="padding-top:12px"><div class="fchk rwarn">' + RI.warn + '</div><h1>You declined</h1><p>' + Up + (w.many ? ' go' : ' goes') + ' back to ' + R_O1 + '. You can ask ' + R_O1 + ' to send a new invite any time.</p></div></div><div class="dock"><button class="btn sec" data-act="rlockgo">Done</button></div>';
};

// ---------- actions ----------
const rGo = scr => { S.screen = scr; S.sheet = null; draw(); };
function rBanner(i) {
  const ph = document.getElementById('phone'); if (!ph) return; ph.querySelector('.rban')?.remove();
  const b = document.createElement('button'); b.className = 'rban'; b.dataset.act = 'rnotif'; b.dataset.id = i.id;
  b.innerHTML = '<span class="rapp ' + i.kind + '">' + (i.kind === 'mail' ? RI.mail : RI.msg) + '</span><span class="vl-tx"><b>' + (i.kind === 'mail' ? 'Mail' : R_OWNER) + '</b><small>' + rPreview(i) + '</small></span><em>now</em>';
  ph.append(b); setTimeout(() => b.remove(), 6000);
}
function rToHome(used) { USER_HAS = true; S.hasCards = true; const sc = rCardData(used), own = (S.cards || []).filter(c => c.received && c.last4 !== sc.last4); S.cards = [sc, ...own]; S.cards.forEach((c, k) => { c.id = k + 1; }); S.cur = 0; S.tab = 'active'; S.stack = []; S.draft = blank(); S.screen = 'home'; S.sheet = null; draw(); }
const _rvi = window.venueIntercept;
window.venueIntercept = function (a, el) {
  if (a === 'rnotif' || a === 'ropen' || a === 'rlockgo') { document.querySelector('#phone .rban')?.remove(); }
  const on = RSCREENS.includes(S.screen);
  if (a === 'rnotif') { const i = rInv(+el.dataset.id); if (!i) return true; R.cur = i.id; if (i.st === 'new') { i.st = 'opened'; if (i.tix) famSend({ t: 'tixreply', id: i.id, st: 'opened', name: R_NAME }); } rGo(i.kind === 'mail' ? 'rmail' : 'rmsg'); return true; }
  if (a === 'ropen') { R.cur = +el.dataset.id || R.cur; const i = rInv(R.cur); if (i && i.st === 'new') { i.st = 'opened'; if (i.tix) famSend({ t: 'tixreply', id: i.id, st: 'opened', name: R_NAME }); } rGo('rland'); return true; }
  if (a === 'rleave') { S.sheet = 'rleave'; draw(); return true; }
  if (a === 'rleaveyes') { famSend({ t: 'leave', name: R_NAME }); R.inv.forEach(i => { if (i.st === 'accepted' && !i.tix) i.st = 'left'; }); S.cards = (S.cards || []).filter(c => !c.shared); S.cards.forEach((c, k) => { c.id = k + 1; }); S.cur = 0; S.sheet = null; S.stack = []; toast('You left ' + R_O1 + '’s card'); rGo('rlock'); return true; }
  if (!on) return _rvi(a, el);
  const i = rInv(R.cur);
  switch (a) {
    case 'back': case 'close':
      if (S.screen === 'rland') { rGo(i && i.kind === 'mail' ? 'rmail' : 'rmsg'); return true; }
      rGo('rlock'); return true;
    case 'rlockgo': rGo('rlock'); return true;
    case 'raccept':
      if (rState(i) !== 'opened' && rState(i) !== 'new') { rGo('rerr'); return true; }
      if (i.tix) { i.st = 'accepted'; famSend({ t: 'tixreply', id: i.id, st: 'accepted', name: R_NAME, email: R_EMAIL, n: i.tix.tickets.length }); window.uReceiveTickets && uReceiveTickets(i.tix, R_NAME); const p = tpInfo(i), c = p ? p.c : 0; toast((p && p.one ? 'Ticket' : 'Tickets') + (c ? ' and ' + (c === 1 ? 'card' : 'cards') : '') + ' added', 'Ownership moved to you.'); return true; }
      i.st = 'accepted'; famSend({ t: 'reply', id: i.id, st: 'accepted', name: R_NAME }); rToHome(false); toast('Card added'); return true;
    case 'rtdecline': S.sheet = 'rtdecline'; draw(); return true;
    case 'rtdeclineyes':
      if (rState(i) !== 'opened' && rState(i) !== 'new') { rGo('rerr'); return true; }
      i.st = 'rejected'; famSend({ t: 'tixreply', id: i.id, st: 'declined', name: R_NAME, email: R_EMAIL }); rGo('rrej'); return true;
    case 'rdecline': S.sheet = 'rdecline'; draw(); return true;
    case 'rdeclineyes':
      if (rState(i) !== 'opened' && rState(i) !== 'new') { rGo('rerr'); return true; }
      i.st = 'rejected'; famSend({ t: 'reply', id: i.id, st: 'rejected', name: R_NAME }); rGo('rrej'); return true;
  }
  return _rvi(a, el);
};
if (FAMCH) {
  const prev = FAMCH.onmessage;
  FAMCH.onmessage = e => {
    if (prev) prev(e);
    const d = e.data || {}; if (d.from === FROLE || FROLE !== 'receiver') return;
    if (d.t === 'invite') {
      const land = () => {
        if (d.to) { R_NAME = d.to.name; R_EMAIL = d.to.email; try { if (parent !== window) parent.postMessage({ t: 'fam-who', name: R_NAME }, '*'); } catch (e) { /* ignore */ } }
        R.inv = R.inv.filter(x => x.id !== d.id); R.inv.push({ id: d.id, kind: d.kind, from: d.from, exp: d.exp, st: 'new', tix: d.tix }); const i = R.inv[R.inv.length - 1];
        if (R.cur === i.id && ['rland', 'rerr', 'rrej'].includes(S.screen)) { rBanner(i); return; }
        if (S.screen === 'rlock' && !S.sheet) draw(); else rBanner(i);
      };
      famBadge('receiver', { kind: d.kind, name: d.to && d.to.name });
      if (parent !== window) setTimeout(land, 1750); else land();
    }
    if (d.t === 'snap' && d.card) {
      R_SNAP = d.card; const c = S.cards && S.cards[0];
      if (c && c.shared && !c._snapped) { Object.assign(c, JSON.parse(JSON.stringify(d.card)), { _snapped: true, _sync: null }); if (['home', 'qr'].includes(S.screen) && !S.sheet) draw(); }
    }
    if (d.t === 'osync') {
      const c = S.cards && S.cards[0]; if (c && c.shared) {
        c.cash = Math.max(0, c.cash + (d.dCash || 0));
        const used = Math.max(0, (d.dTot || 0) - (d.dN || 0));
        for (let k = 0; k < used; k++) { const day = c.rides.find(r => r.st !== 'expired' && r.n > 0); if (day) day.n -= 1; }
        if ((d.dTot || 0) > 0) { if (pkgAt(c.zone)) addRidePack(c, d.dTot, 'today'); else c.rides.push(mkPass('rides', d.dTot)); }
        (d.rows || []).slice().reverse().forEach(r => c.log.unshift(Object.assign({}, r)));
        c._sync = { cash: c.cash, rides: rTot(c), n: totalRides(c), log: c.log.length };
        const msg = d.dCash < 0 ? sarT(-d.dCash) + ' spent on the card' : used > 0 ? used + (used > 1 ? ' rides' : ' ride') + ' used on the card' : d.dCash > 0 ? sarT(d.dCash) + ' added to the card' : d.dTot + ' rides added to the card';
        if (['home', 'qr'].includes(S.screen) && !S.sheet) draw();
        if (d.dCash || d.dTot || d.dN) toast(msg, 'Card activity');
      }
    }
    if (d.t === 'revoke') { const i = rInv(d.id); if (i && i.st !== 'accepted') { i.st = 'revoked'; if (['rland', 'rlock'].includes(S.screen)) draw(); } }
  };
}
// the receiver's top-ups reach the owner's card
const rTot = c => ridesTot(c) || 0;
function rSync() {
  const c = S.cards && S.cards[0]; if (FROLE !== 'receiver' || !c || !c.shared) return;
  if (!c._sync) { c._sync = { cash: c.cash, rides: rTot(c), n: totalRides(c), log: c.log.length }; return; }
  const sy = c._sync, dCash = c.cash - sy.cash, dRides = rTot(c) - sy.rides, nRows = c.log.length - sy.log, dN = totalRides(c) - sy.n;
  if (nRows <= 0 && !dCash && !dRides && !dN) return;
  const rows = c.log.slice(0, Math.max(0, nRows)).filter(r => r.v > 0), spent = c.log.slice(0, Math.max(0, nRows)).filter(r => r.v < 0), usedRides = Math.max(0, dRides - dN);
  c._sync = { cash: c.cash, rides: rTot(c), n: totalRides(c), log: c.log.length };
  if (dCash < 0 || usedRides > 0) famSend({ t: 'spend', dCash: Math.max(0, -dCash), dRides: usedRides, rows: spent, name: R_NAME });
  if (dCash > 0 || dRides > 0) famSend({ t: 'bal', dCash: Math.max(0, dCash), dRides: Math.max(0, dRides), rows, name: R_NAME });
}
const _rdraw = draw;
draw = function () { _rdraw.apply(this, arguments); try { rSync(); } catch (e) { /* ignore */ } };

// ---------- sidebar ----------
const _rcf = currentFlowItem;
currentFlowItem = function () {
  const sh = cur() && cur().shared;
  if (S.sheet === 'rleave') return 'Receiver · Leave card';
  if (S.sheet === 'rdecline') return 'Receiver · Decline invite';
  if (S.screen === 'fam' && sh) return 'Receiver · Share card';
  if (S.screen === 'home' && sh) return cur().log.length ? 'Receiver · My cards (activity)' : 'Receiver · My cards (no activity)';
  const m = { rlock: 'Receiver · Lock screen', rmsg: 'Receiver · Message', rmail: 'Receiver · Email', rland: 'Receiver · Join shared card', rerr: R.cur && rState(rInv(R.cur)) === 'expired' ? 'Receiver · Link expired' : 'Receiver · Link revoked', rrej: 'Receiver · Declined' };
  return m[S.screen] || _rcf();
};
const rStart = fn => () => { S = fresh(); S.draft = blank(); R.inv = []; R.cur = null; fn(); draw(); };
const rMk = (kind, st, exp) => { const i = { id: 91, kind, from: R_OWNER, exp: fNow() + (exp == null ? 864e5 : exp), st: st || 'new' }; R.inv = [i]; R.cur = i.id; return i; };
const rShared = used => { USER_HAS = true; S.hasCards = true; S.cards = [rCardData(used)]; S.cur = 0; S.screen = 'home'; };
const RD = {
  'Receiver · Lock screen': ['The invite arrives as a message', () => { rMk('msg'); S.screen = 'rlock'; }],
  'Receiver · Email': ['M1 · Invite email', () => { rMk('mail'); S.screen = 'rmail'; }],
  'Receiver · Message': ['L4 · Link in Messages', () => { rMk('msg'); S.screen = 'rmsg'; }],
  'Receiver · Join shared card': ['M2 · Accept or decline', () => { rMk('msg', 'opened'); S.screen = 'rland'; }],
  'Receiver · My cards (no activity)': ['M3 · Shared by row, nothing spent yet', () => { rShared(false); }],
  'Receiver · My cards (activity)': ['Recipient started using the card', () => { rShared(true); }],
  'Receiver · Share card': ['Member view with Leave', () => { rShared(true); S.stack = ['home']; S.screen = 'fam'; }],
  'Receiver · Leave card': ['Confirm before leaving', () => { rShared(true); S.stack = ['home']; S.screen = 'fam'; S.sheet = 'rleave'; }],
  'Receiver · Link expired': ['Older than 24 hours', () => { rMk('msg', 'opened', -1000); S.screen = 'rland'; }],
  'Receiver · Link revoked': ['Owner revoked it', () => { rMk('msg', 'revoked'); S.screen = 'rland'; }],
  'Receiver · Decline invite': ['Confirm before declining', () => { rMk('msg', 'opened'); S.screen = 'rland'; S.sheet = 'rdecline'; }],
  'Receiver · Declined': ['After declining', () => { rMk('msg', 'rejected'); S.screen = 'rrej'; }],
};
Object.keys(RD).forEach(k => { FLOW_DESC[k] = RD[k][0]; });
FLOWS.push(['Share card · receiver', Object.keys(RD).map(k => [k, rStart(RD[k][1])])]);
PAGE_INFO['Receiver · Join shared card'] = ['You are on', 'Join shared card', 'The receiver sees who invited them and how sharing works, then accepts or declines.'];
syncFlows.last = null; renderFlows();
// in Send tickets the receiver starts with no cards of their own, so the only card number on that phone is the one that was sent
if (FROLE === 'receiver') { S = fresh(); S.draft = blank(); R.inv = []; if (new URLSearchParams(location.search).get('flow') === 'tickets') { S.cards = []; S.inactive = []; S.hasCards = false; } S.screen = 'rlock'; draw(); }
