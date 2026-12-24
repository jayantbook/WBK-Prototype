// Share card (sender side): My cards > More actions > Share card > invite by email or link.
// The recipient answers from a notification; the member row then shows Pending / Accepted / Declined.
const FROLE = new URLSearchParams(location.search).get('role');
if (new URLSearchParams(location.search).get('embed')) document.documentElement.classList.add('embed');
let FOFF = 0;
const fNow = () => Date.now() + FOFF;
const FAMCH = FROLE && 'BroadcastChannel' in window ? new BroadcastChannel('wbk-family-v1') : null;
window.famBadge = (who, extra) => { try { if (parent !== window) parent.postMessage(Object.assign({ t: 'fam-badge', who }, extra || {}), '*'); } catch (e) { /* ignore */ } };
window.famSend = msg => { if (FAMCH) FAMCH.postMessage(Object.assign({ from: FROLE }, msg)); };
const FSCREENS = ['fam', 'finv', 'fproc', 'fsent', 'flinkgen', 'flink', 'fmsg', 'fnotif'];
const fs = () => S.f || (S.f = { members: [], spent: false });
const fi = () => S.fi || (S.fi = { email: '', name: '', clear: false });
const fsvg = (d, s = 24, w = 1.8) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const FI = {
  link: fsvg('<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>', 20),
  mail: fsvg('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m4 7 8 6 8-6"/>', 20),
  users: fsvg('<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.5-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500M16 5.200a3.500 3.500 0 0 1 0 6.600M18 14.800c2 .6 3.200 2.400 3.500 5.200"/>', 24),
  contact: fsvg('<rect x="5" y="3" width="14" height="18" rx="2.500"/><circle cx="12" cy="10" r="2.500"/><path d="M8 17c.5-2 2-3 4-3s3.500 1 4 3"/>', 24),
  x: fsvg('<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none" opacity=".55"/><path d="m9 9 6 6m0-6-6 6" stroke="#0d0d0d"/>', 22),
  copy: fsvg('<rect x="8" y="8" width="12" height="12" rx="2.500"/><path d="M16 8V6.500A2.500 2.500 0 0 0 13.500 4h-7A2.500 2.500 0 0 0 4 6.500v7A2.500 2.500 0 0 0 6.500 16H8"/>', 18),
  share: fsvg('<path d="M12 15V4m0 0L8 8m4-4 4 4M6 11v8h12v-8"/>', 20),
  fwd: fsvg('<path d="m6 7 5 5-5 5m6-10 5 5-5 5" stroke-width="2.200"/>', 24, 2),
  airdrop: fsvg('<circle cx="12" cy="13" r="2" fill="currentColor"/><path d="M8.500 9.500a5 5 0 0 1 7 0M6 7a8.500 8.500 0 0 1 12 0M7.500 16a5 5 0 0 1-.5-6.500M16.500 16a5 5 0 0 0 .5-6.500"/>', 26),
};
const FCOL = ['#2a5bff', '#ff6a1a', '#12d6c1', '#b6e000', '#9b5cff'];
const fInit = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
const CONTACTS = [
  ['Ethan Brooks', 'ethan.brooks@example.com', 'assets/contact-1.webp'], ['Layla Haddad', 'layla.haddad@example.com', 'assets/contact-2.webp'], ['Mei Tanaka', 'mei.tanaka@example.com', 'assets/contact-3.webp'],
  ['Daniel Foster', 'daniel.foster@example.com', 'assets/contact-4.webp'], ['Arjun Mehta', 'arjun.mehta@example.com', 'assets/contact-5.webp'], ['Lucas Reed', 'lucas.reed@example.com', 'assets/contact-6.webp'], ['Sofia Marino', 'sofia.marino@example.com', 'assets/contact-7.webp'],
];
const fPhoto = name => (CONTACTS.find(c => c[0] === name) || [])[2];
const fAvN = (name, col, big) => fPhoto(name) ? '<img class="fav' + (big ? ' big' : '') + '" src="' + fPhoto(name) + '" alt="" style="object-fit:cover">' : /^Sara( |$)/.test(name) ? '<img class="fav' + (big ? ' big' : '') + '" src="assets/sara.png" alt="" style="object-fit:cover">' : '<span class="fav' + (big ? ' big' : '') + '" style="background:' + col + '">' + fInit(name) + '</span>';
const fAv = (m, big) => fAvN(m.name, m.col, big);
const fLive = () => fs().members.filter(m => m.st !== 'rejected');
// A link invite has no recipient yet: one generic row that can be revoked until someone accepts, and expires after 24 hours.
const fEff = m => (m.st === 'pending' && m.exp && fNow() > m.exp ? 'expired' : m.st);   // every invite, email or link, lasts 24 hours
const fLeft = m => { const t = Math.max(0, m.exp - fNow()), tot = Math.ceil(t / 6e4), h = Math.floor(tot / 60), mi = tot % 60; return t < 6e4 ? 'less than a minute' : h ? h + 'h ' + mi + 'm' : mi + ' min'; };
const fLink = () => fs().members.find(m => m.link);
function fEnsureLink(ms) {
  const f = fs(); f.members = f.members.filter(m => !m.link);
  f.members.push({ id: Date.now() + Math.floor(Math.random() * 999), name: 'Invite link', email: '', st: 'pending', link: true, exp: fNow() + (ms == null ? 864e5 : ms), col: '#18181b', via: 'link' });
}
const fFirst = m => m.name.split(/\s+/)[0];

// My cards integration: the "Share card" row and the "by you / by Sara" activity labels
// avatars of everyone invited (people only, no link or expired invites), for the Share card component on My cards
window.famAvs = function () {
  const ps = fs().members.filter(m => (!m.link || m.st === 'accepted') && ['pending', 'accepted'].indexOf(fEff(m)) > -1);
  if (!ps.length) return '';
  return '<span class="shav"><img class="fav" src="assets/avatar.webp" alt="" style="object-fit:cover">' + ps.slice(0, 2).map(m => fAv(m)).join('') + '</span>';
};
// subtitle of the Share card component: once anyone is invited it counts the people on the card
window.famSubCard = function () {
  const n = fs().members.filter(m => (!m.link || m.st === 'accepted') && ['pending', 'accepted'].indexOf(fEff(m)) > -1).length;
  return n ? 'You + ' + n + ' more' : 'Let others pay with this card';
};
// the receiver's own avatar (Shared by component on the receiver's My cards)
window.famMeAv = () => fAvN(typeof R_NAME !== 'undefined' ? R_NAME : 'Sara Ahmed', FCOL[0]);
// people beyond the two shown as pictures: the Share card component shows this number in place of the plus
window.famMore = function () {
  const n = fs().members.filter(m => (!m.link || m.st === 'accepted') && ['pending', 'accepted'].indexOf(fEff(m)) > -1).length;
  return Math.max(0, n - 2);
};
window.famSub = function () {
  const ms = fs().members, p = ms.filter(m => fEff(m) === 'pending').length, a = ms.filter(m => m.st === 'accepted');
  if (a.length) return '<span class="fam-ok">Shared with ' + a.map(fFirst).join(', ') + '</span>';
  if (p) return '<span class="fam-pend">' + p + ' invite' + (p > 1 ? 's' : '') + ' pending</span>';
  return 'Let others pay with this card';
};
// A card can be shared at any time and nobody can tell who did what, so activity never says who, on any card: everyone sees the same generic lines.
const famGeneric = b => b.replace(/^Added to (card|balance) •/, 'Added •').replace(/^Payment •/, 'Spent •').replace(/^\d+ rides? used •/, 'Redeemed •').replace(/^(Added|Spent|Redeemed) by [^•]+•/, '$1 •');
window.famLog = function (c) { return c.log.map(r => Object.assign({}, r, { b: famGeneric(r.b) })); };

// the full activity list: generic lines on a shared card, the card's own log otherwise
window.famFullLog = c => window.famLog(c);

// ---------- screens ----------
// card summary: zone and number on top, then the balances side by side (rides left, cash right)
const fCard = c => { const co = withZ(c.zone || 0, () => cashOnly()), pk = pkgAt(c.zone); return '<div class="fcard2"><div class="fc2-t"><b>' + ZONES[c.zone || 0][0] + '</b><span>•••• ' + c.last4 + '</span></div><div class="fc2-b' + (co ? ' co' : '') + '">' + (co ? '' : pk ? '<div><small>Rides balance</small><b>' + totalRides(c) + '<em> rides</em></b></div>' : '<div><small>' + PASS_NAME + 'es</small><b>' + livePasses(c).length + '<em> ' + (livePasses(c).length === 1 ? 'pass' : 'passes') + '</em></b></div>') + '<div class="fc2-r"><small>Cash balance</small><b>' + ic('sar', 18) + c.cash + '</b></div></div></div>'; };
const fHow = '<div class="fhow"><div class="h18">How sharing works?</div>'
  + [[ic('qr', 24), 'One QR for everyone', 'Everyone pays with the same QR code on this card, using its balance for cash and Play Passes.'], [ic('doc', 24), 'See card activity', 'Every payment and top-up on the card shows in one list, for everyone who uses it.'], [FI.users, 'Add or remove members', 'Easily add or remove members whenever you like.']]
    .map((r, i) => (i ? '<div class="divider"></div>' : '') + '<div class="frow"><div class="fic">' + r[0] + '</div><div><b>' + r[1] + '</b><small>' + r[2] + '</small></div></div>').join('') + '</div>';
const fMember = m => {
  if (m.link) {
    const e = fEff(m), id = ' data-id="' + m.id + '"';
    if (e === 'pending') return '<div class="fmem"><div class="fmt"><span class="fav flk">' + FI.link + '</span><div class="fmn"><b>Invite link</b><small class="fwrap2">Shared via link<br>Expires in <span class="fexpl" data-id="' + m.id + '">' + fLeft(m) + '</span></small></div><span class="fpill pend">Pending</span></div><div class="fma"><button class="fbtn" data-act="fcopy">Copy link</button><button class="fbtn" data-act="frevoke"' + id + '>Revoke link</button></div></div>';
    if (e === 'expired') return '<div class="fmem"><div class="fmt"><span class="fav flk">' + FI.link + '</span><div class="fmn"><b>Invite link</b><small>Expired · No one accepted it</small></div><span class="fpill exp">Expired</span></div><div class="fma"><button class="fbtn" data-act="fregen"' + id + '>New link</button><button class="fbtn" data-act="fcancel"' + id + '>Remove</button></div></div>';
  }
  const e = fEff(m), st = { pending: ['Pending', 'pend'], accepted: ['Accepted', 'ok'], rejected: ['Declined', 'no'], expired: ['Expired', 'exp'] }[e];
  const acts = e === 'expired' ? '<button class="fbtn" data-act="fresend" data-id="' + m.id + '">Resend invite</button><button class="fbtn" data-act="fcancel" data-id="' + m.id + '">Remove</button>'
    : m.st === 'pending' ? '<button class="fbtn" data-act="fresend" data-id="' + m.id + '">Resend invite</button><button class="fbtn" data-act="fcancel" data-id="' + m.id + '">Cancel invite</button>'
    : m.st === 'accepted' ? '<button class="fbtn" data-act="fremove" data-id="' + m.id + '">Remove</button>'
      : '<button class="fbtn" data-act="fresend" data-id="' + m.id + '">Resend invite</button><button class="fbtn" data-act="fremove" data-id="' + m.id + '">Remove</button>';
  return '<div class="fmem"><div class="fmt">' + fAv(m) + '<div class="fmn"><b>' + m.name + '</b><small>' + (m.email || 'Invited by link') + '</small></div><span class="fpill ' + st[1] + '">' + st[0] + '</span></div><div class="fma">' + acts + '</div></div>';
};
SCREENS.fam = function () {
  const c = cur(), ms = fs().members;
  return hdr({ lead: 'back', title: 'Share card' }) + '<div class="body pb" style="padding-top:0"><div class="fwrap">' + fCard(c)
    + '<div class="h22 fmh">Members</div><div class="fown"><img src="assets/avatar.webp" alt=""><div><b>Jayant Sharma (you)</b><small>Owner</small></div></div>'
    + ms.map(fMember).join('') + (pkgAt(c.zone) ? fHow.replace('cash and Play Passes', 'cash and rides') : fHow) + '</div></div><div class="dock">' + dockBtn('Add member', 'fadd') + '</div>';
};
SHEETS.fshare = function () {
  return '<div class="drawer"><div class="dh"><div class="h22">Share card</div>' + bi('close', 'sheetx') + '</div><div class="db" style="padding:0 20px 34px"><p class="fq">How would you like to invite them?</p>'
    + '<button class="fopt" data-act="fvia" data-k="link"><span>' + FI.link + 'Via link</span>' + ic('chevR', 16) + '</button>'
    + '<button class="fopt" data-act="fvia" data-k="email"><span>' + FI.mail + 'Via Email</span>' + ic('chevR', 16) + '</button></div></div>';
};
// confirm sheet: centred warning, title, text, then a white primary button and a quiet secondary one
const fConfirmSheet = (title, text, yes, yesAct, no) => '<div class="drawer fcs"><i class="fcs-grab"></i><button class="bi fcs-x" data-act="sheetx" aria-label="Close">' + ic('close', 20) + '</button>'
  + '<div class="fcs-ic"><svg width="56" height="50" viewBox="0 0 56 50" fill="none" aria-hidden="true"><path d="M28 4 52 46H4z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M28 19v13" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="28" cy="39" r="2.600" fill="currentColor"/></svg></div>'
  + '<h2>' + title + '</h2><p>' + text + '</p><div class="fcs-b"><button class="btn" data-act="' + yesAct + '">' + yes + '</button><button class="fcs-g" data-act="sheetx">' + no + '</button></div></div>';
SHEETS.fremove = function () {
  const m = fs().members.find(x => x.id === S.frm) || { name: 'this member' };
  return fConfirmSheet('Remove ' + fFirst(m) + ' from this card?', fFirst(m) + ' won’t be able to pay with this card anymore. Their past payments stay in your activity.', 'Yes, remove ' + fFirst(m), 'fremoveyes', 'No, keep ' + fFirst(m));
};
SHEETS.fcontacts = function () {
  return '<div class="drawer fct-sh"><div class="dh"><div class="h22">Contacts</div>' + bi('close', 'sheetx') + '</div><div class="db" style="padding:0 20px 24px">'
    + '<label class="fsrch">' + ic('search', 20) + '<input id="fsrch" type="search" placeholder="Search name or email" autocomplete="off"></label>'
    + '<div class="fcl" id="fcl">' + CONTACTS.map((c, i) => '<button class="fcr" data-act="fpick" data-i="' + i + '" data-q="' + (c[0] + ' ' + c[1]).toLowerCase() + '"><img src="' + c[2] + '" alt=""><span><b>' + c[0] + '</b><small>' + c[1] + '</small></span>' + ic('chevR', 16) + '</button>').join('') + '</div>'
    + '<p class="fnone" id="fnone" hidden>No contacts found</p></div></div>';
};
// cancelling a pending email invite asks first (an expired link's Remove does not: nothing is left to cancel)
SHEETS.fcanc = function () {
  const m = fs().members.find(x => x.id === S.frm) || { name: 'this person' };
  return fConfirmSheet('Cancel this invite?', fFirst(m) + ' won’t be able to join your card with this invite. You can send a new one any time.', 'Yes, cancel invite', 'fcancelyes', 'Keep invite');
};
SHEETS.frevoke = function () {
  return fConfirmSheet('Revoke this link?', 'Anyone who opens the link after this won’t be able to claim your card. If it was already shared, they’ll need a new link.', 'Yes, revoke', 'frevokeyes', 'Keep link');
};
const FREC = [['Sara A.', 'Sara Ahmed', 'sara.ahmed@example.com'], ['Layla H.', 'Layla Haddad', 'layla.haddad@example.com'], ['Ethan B.', 'Ethan Brooks', 'ethan.brooks@example.com'], ['Mei T.', 'Mei Tanaka', 'mei.tanaka@example.com'], ['Arjun M.', 'Arjun Mehta', 'arjun.mehta@example.com']];
// The two required fields of "Invite via email" and "Send via email". A form is { ids: [email, name], st: () => state }.
// The messages show after the first try (st().tried), then follow the typing
const reqError = (F, i) => { const v = F.st(); return i ? (v.name.trim() ? '' : 'Full name is required') : !v.email.trim() ? 'Email is required' : /\S+@\S+\.\S+/.test(v.email) ? '' : 'Enter a valid email'; };
const reqShown = (F, i) => F.st().tried ? reqError(F, i) : '';
const reqField = (F, i, inner) => '<div class="sx-fld' + (reqShown(F, i) ? ' bad' : '') + '">' + inner + '<p class="sx-err" id="' + F.ids[i] + '-err" role="alert">' + reqShown(F, i) + '</p></div>';
const reqAria = (F, i) => ' required aria-describedby="' + F.ids[i] + '-err" aria-invalid="' + !!reqShown(F, i) + '"';
function reqMark(F) {
  F.ids.forEach((id, i) => {
    const inp = document.getElementById(id); if (!inp) return;
    const msg = reqShown(F, i), p = document.getElementById(id + '-err');
    inp.closest('.sx-fld').classList.toggle('bad', !!msg);
    inp.setAttribute('aria-invalid', !!msg);
    if (p.textContent !== msg) p.textContent = msg;
  });
}
// missing details: mark the fields, shake them, bring the first into view and put the slider knob back
function reqTo(F) {
  const sl = document.getElementById('fsl');
  if (sl) { sl.style.setProperty('--fp', 0); const k = sl.querySelector('.fk'); if (k) k.style.transform = ''; }
  F.st().tried = true; reqMark(F);
  const bad = [...document.querySelectorAll('.sx-fld.bad')], body = bad[0] && bad[0].closest('.body'); if (!body) return;
  const br = body.getBoundingClientRect(), r = bad[0].getBoundingClientRect(), z = br.height / body.offsetHeight || 1;   // the phone can be scaled
  const foot = document.querySelector('#screen .fslw'), bottom = br.bottom - (foot ? foot.offsetHeight * z : 0);
  const head = document.querySelector('#screen .hdr'), over = head ? head.offsetHeight : 0;   // the header floats over the top of the page
  if (r.top < br.top + over * z || r.bottom > bottom) body.scrollTo({ top: Math.max(0, body.scrollTop + (r.top - br.top) / z - over - 12), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  bad.forEach(f => { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); });
  bad[0].querySelector('input').focus({ preventScroll: true });
}
const FAM_FORM = { ids: ['fiem', 'finm'], st: () => fi() };
SCREENS.finv = function () {
  const f = fi(), ok = /\S+@\S+\.\S+/.test(f.email) && f.name.trim() && f.agree;
  // people already on the card (invited, pending or accepted) are not offered again
  const had = fs().members.map(m => String(m.email || '').toLowerCase()), left = FREC.map((r, i) => [r, i]).filter(([r]) => !had.includes(r[2].toLowerCase()));
  const chips = f.clear || !left.length ? '' : '<div class="frec"><div class="frh"><b>Recently used</b><button data-act="fclear">Clear</button></div><div class="frl">' + left.map(([r, i]) => '<button data-act="frec" data-i="' + i + '">' + fAvN(r[1], FCOL[i % 5], 1) + '<small>' + r[0] + '</small></button>').join('') + '</div></div>';
  return hdr({ lead: 'back', title: 'Invite via email' }) + '<div class="body pb" style="padding-top:0"><div class="ffrm">' + chips
    + reqField(FAM_FORM, 0, '<div class="frw"><label class="fin"><small>Email</small><input id="fiem"' + reqAria(FAM_FORM, 0) + ' type="email" inputmode="email" autocomplete="off" value="' + f.email + '" placeholder="name@example.com"><button class="fx" data-act="fclearem" aria-label="Clear email">' + FI.x + '</button></label><button class="fcont" data-act="fcontacts" aria-label="Choose from contacts">' + FI.contact + '</button></div>')
    + reqField(FAM_FORM, 1, '<label class="fin"><small>Full name</small><input id="finm"' + reqAria(FAM_FORM, 1) + ' type="text" autocomplete="off" value="' + f.name + '" placeholder="Full name"></label>')
    + '<button type="button" class="sx-agree' + (f.agree ? ' on' : '') + '" id="sxAgree" role="checkbox" aria-checked="' + !!f.agree + '" data-act="fagree"><span class="sx-agree-ic" aria-hidden="true">!</span><span class="sx-agree-t"><b>Only invite people you trust</b><br>Once they accept, they can pay with this card’s cash and ' + (isPkg() ? 'rides' : 'Play Passes') + ' until you remove them.</span><span class="sx-agree-ck"><i aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></i>I understand and agree</span></button></div></div>'
    + '<div class="fslw"><p>By sliding you agree to the terms and conditions</p><div class="fslide' + (ok ? ' ready' : '') + '" id="fsl" role="button" tabindex="0" data-act="fslideenter" aria-label="Slide to confirm"><span class="fk">' + FI.fwd + '</span><b>Slide to Confirm</b></div></div>';
};
const fStatus = (title, sub, extra) => hdr({ lead: 'close', title: '' }) + '<div class="body pb" style="padding-top:0"><div class="fst">' + extra.top + '<h1>' + title + '</h1><p>' + sub + '</p>' + (extra.zig || '') + '</div>' + fCard(cur()).replace('class="fcard2"', 'class="fcard2 fst-c"') + extra.body + '</div>' + extra.dock;
SCREENS.fproc = function () {
  const f = fi();
  return fStatus('Sending invitation', 'Recipient need to accept the invitation before they can use the card.', { top: '<div class="fspin" aria-hidden="true"></div>', zig: zig(), body: '<div class="fsum"><div class="fmt">' + '' + fAvN(f.name, FCOL[0], 1) + '<div class="fmn"><b>' + f.name + '</b><small>' + f.email + '</small></div></div></div><p class="fnote">Your card stays active. You can keep using it while ' + fFirst({ name: f.name }) + '’s invite is pending, and cancel the invite at any time.</p>', dock: '<div class="dock"><button class="btn sec" data-act="fprocx">Cancel</button></div>' });
};
SCREENS.fsent = function () {
  const f = fi();
  return fStatus('Invite sent', 'Recipient need to accept the invitation before they can use the card.', { top: '<div class="fchk"><svg width="34" height="29" viewBox="0 0 34 29" fill="none" aria-hidden="true"><path d="M3 15.500 12.500 25 31 4" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg></div>', zig: zig(), body: '<div class="fsum"><div class="fmt">' + fAvN(f.name, FCOL[0], 1) + '<div class="fmn"><b>' + f.name + '</b><small>' + f.email + '</small></div></div></div><p class="fnote">Your card stays active. You can keep using it while ' + fFirst({ name: f.name }) + '’s invite is pending, and cancel the invite at any time.</p>', dock: '<div class="dock"><button class="btn sec" data-act="fhome">Back to My cards</button></div>' });
};
SCREENS.flinkgen = function () {
  return fStatus('Generating link', 'Once you share it, recipient needs to accept', { top: '<div class="fspin" aria-hidden="true"></div>', zig: zig(), body: '<p class="fnote" style="margin-top:20px">Share the link with the recipient. They’ll need to accept the invitation before they can use the card.</p>', dock: '<div class="dock"><button class="btn sec" data-act="fprocx">Cancel</button></div>' });
};
const FLINK = 'https://webook.com/7Js&hs';
SCREENS.flink = function () {
  return fStatus('Your link is ready', 'Once you share it, recipient needs to accept', {
    top: '<div class="fchk"><svg width="34" height="29" viewBox="0 0 34 29" fill="none" aria-hidden="true"><path d="M3 15.500 12.500 25 31 4" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg></div>', zig: zig(),
    body: '<div class="flb"><div class="fexp">This link will expire in 24 hours</div><div class="fair"><b>Share via AirDrop</b><small>Tap share and hold your devices near each other</small></div>'
      + '<button class="flu" data-act="fcopy">' + FLINK + FI.copy + '</button><div class="fwarn"><b>Only share with someone you trust</b><small>Anyone who opens this link can claim your card. Only share it with someone you trust.</small></div><button class="fshare" data-act="fshareios">' + FI.share + 'Share link</button></div><p class="fdesc">Share the link with the recipient. They’ll need to accept the invitation before they can use the card.</p>',
    dock: '<div class="dock"><button class="btn sec" data-act="fhome">Back to My cards</button></div>',
  });
};
SHEETS.fios = function () {
  const apps = [['AirDrop', '#1f6feb', FI.airdrop], ['Messages', '#34c759', fsvg('<path d="M12 4c4.700 0 8.500 3 8.500 6.800S16.700 17.600 12 17.600c-.8 0-1.600-.1-2.300-.3L5.500 19.500l1-3.500C4.900 14.800 3.500 12.900 3.500 10.800 3.500 7 7.300 4 12 4z" fill="currentColor" stroke="none"/>', 26)], ['Mail', '#2b7bff', FI.mail], ['Notes', '#ffcc00', ic('doc', 24)], ['Reminders', '#ff6a1a', ic('circleCheck', 24)]];
  const ppl = FREC.map(r => r[1]);
  return '<div class="drawer ios"><div class="ioh2"><span class="ios-ic">' + ic('nfc', 22) + '</span><div><b>Send 1 card</b><small>Boulevard World · Options ›</small></div><button class="ios-x" data-act="sheetx" aria-label="Close">' + ic('close', 16) + '</button></div>'
    + '<div class="db"><div class="ios-row">' + ppl.map((p, i) => '<button data-act="fios" data-k="messages" data-who="' + p + '">' + fAvN(p, FCOL[i % 5], 1) + '<small>' + p.split(' ')[0] + '</small></button>').join('') + '</div>'
    + '<div class="ios-row ios-apps">' + apps.map(a => '<button data-act="fios" data-k="' + a[0].toLowerCase() + '"><span class="ios-app" style="background:' + a[1] + '">' + a[2] + '</span><small>' + a[0] + '</small></button>').join('') + '</div>'
    + '<div class="ios-list"><button data-act="fcopy"><span>Copy</span>' + FI.copy + '</button><button data-act="toast" data-m="Added to Favorites"><span>Add to Favorites</span></button><button data-act="toast" data-m="Added to Reading List"><span>Add to Reading List</span></button></div></div></div>';
};
SCREENS.fmsg = function () {
  const who = fTo().name;
  return '<div class="fmh2"><button class="bi" data-act="back" aria-label="Back">' + ic('back', 20) + '</button><div class="fmc">' + fAvN(who, '#8a8f9c', 1) + '<small>' + who + ' ›</small></div><span style="width:44px"></span></div>'
    + '<div class="body fmsgb"><div class="fmd">Yesterday 9:41</div><div class="fbub">Hi ' + fFirst({ name: who }) + '! I’ve sent you a Tap &amp; Play card to “Boulevard World”, you can accept the card by tapping on this link <u>' + FLINK + '</u><br><br>Download App Here <u>https://apps.apple.com/us/app/webook-com-fun-things-to-do/id6468667896</u></div><div class="fdel">Delivered</div></div>'
    + '<div class="fmbar"><span>iMessage</span></div><div class="dock fdk2"><button class="btn sec" data-act="fhome">My cards</button>' + (FROLE ? '' : '<button class="btn" data-act="fnotifgo">They reply</button>') + '</div>';
};
SCREENS.fnotif = function () {
  const who = 'Ashley Kamin';
  const n = (k, t) => '<button class="fnt" data-act="fnotifpick" data-k="' + k + '"><span class="vl-ic">WBK</span><span class="vl-tx"><b>webook.com</b><small>' + who + ' has ' + t + ' the invite to share your Tap &amp; Play card.</small></span><em>9:41 AM</em></button>';
  return '<div class="vno fnl"><img class="vl-lock" src="assets/lock-icon.png" alt="Locked"><div class="vl-date">Monday, June 6</div><div class="vl-time">' + nowClock() + '</div><div class="fnts">' + n('accepted', 'accepted') + n('rejected', 'declined') + '</div></div>';
};

// ---------- actions ----------
const fNew = (name, email, st, via) => ({ id: Date.now() + Math.floor(Math.random() * 999), name, email, st: st || 'pending', col: FCOL[fs().members.length % 5], via });
const fGoto = (scr, push) => { if (push) S.stack.push(S.screen); S.screen = scr; S.sheet = null; draw(); };
const sarT = n => '<span class="t-sar">' + ic('sar', 14) + n + '</span>';
const QRIDES = ['Star Flyers', 'Amazonia Awakens', 'Superfly', 'Sky Coaster', 'Wave Rider', 'Ferris Wheel'];
const QSHOPS = QRIDES;
const qPick = a => a[Math.floor(Math.random() * a.length)];
const qWhen = () => 'Today, ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
// a scan at the venue: the pass of that kind in use is spent first; the first scan of a ready pass starts its 24 hours
function qSpend(kind) {
  const c = cur(); if (!c) return;
  if (kind === 'rides' && pkgAt(c.zone)) {   // Packages + Cash: today's pack first, then a later day the guest chose to start
    const live = r => rideSt(r, c) !== 'expired' && r.n > 0, day = c.rides.find(r => r.date === 'today' && live(r)) || c.rides.find(r => r.act && live(r));
    if (!day) { toast('No rides left', 'This card has no rides to use today.', 'err'); return; }
    if (day.date === 'today') c.rides.forEach(r => { if (r !== day) r.act = false; });
    day.n -= 1; const row = { ic: 'ferris', a: qPick(QRIDES), b: '1 ride used • ' + qWhen(), v: -1, unit: 1, cat: 'rides' }; c.log.unshift(row); draw(); toast('1 ride used', row.a); return;
  }
  if (PCAT[kind]) {
    const cat = PCAT[kind], p = passFor(c, kind);
    if (!p) {
      if (c.cash < cat.pay) { toast('No ' + cat.label.toLowerCase() + ' left', c.shared ? 'Only the owner can add to this card.' : 'Add a ' + PASS_NAME + ' or cash to continue.', 'err'); return; }
      c.cash -= cat.pay; c.bonus = bonusLeft(c); const row = { ic: 'ferris', a: qPick(QRIDES), b: 'Payment • ' + qWhen(), v: -cat.pay }; c.log.unshift(row); draw(); toast(sarT(cat.pay) + ' paid from cash', 'No ' + cat.label.toLowerCase() + ' pass on this card.'); return;
    }
    const started = !p.start;
    if (started) p.start = Date.now();
    p.n -= 1; const row = { ic: 'ferris', a: qPick(QRIDES), b: '1 ' + cat.one + ' used • ' + qWhen(), v: -1, unit: 1, cat: kind, pid: p.id }; c.log.unshift(row); draw();
    toast(started ? cat.label + ' ' + PASS_NAME + ' started' : '1 ' + cat.one + ' used', started ? 'You have 24 hours to use it. ' + p.n + ' left.' : row.a); return;
  }
  if (c.cash < 30) { toast('Not enough cash balance', c.shared ? 'Only the owner can add to this card.' : 'Add cash to pay.', 'err'); return; }
  const amt = Math.min(c.cash, 30 + Math.floor(Math.random() * 46));   // a simulated payment is SAR 30 to 75
  c.cash -= amt; c.bonus = bonusLeft(c); const row = { ic: 'ferris', a: qPick(QSHOPS), b: 'Payment • ' + qWhen(), v: -amt }; c.log.unshift(row); draw(); toast(sarT(amt) + ' paid', row.a);
}
// once an invite is on its way, land back on Share card (the invited person shows as Pending)
function fBackToFam(msg, delay) {
  clearTimeout(window.__fbt);
  window.__fbt = setTimeout(() => { if (['fsent', 'fmsg', 'flink'].includes(S.screen) && !S.sheet) { S.stack = ['home']; S.screen = 'fam'; draw(); toast(msg); } }, delay);
}
const fTo = () => S.fto || { name: 'Sara Ahmed', email: 'sara.ahmed@example.com' };
const _fvi = window.venueIntercept;
window.venueIntercept = function (a, el) {
  const on = FSCREENS.includes(S.screen);
  if (a === 'qspend') { qSpend(el.dataset.k); return true; }
  if (a === 'fam') { S.f = S.f || { members: [], spent: false }; S.fi = null; fGoto('fam', true); return true; }
  if (!on && !(S.sheet && ['fshare', 'fremove', 'fios', 'frevoke', 'fcanc'].includes(S.sheet))) return _fvi(a, el);
  const f = fs();
  switch (a) {
    case 'back': case 'close':
      if (S.sheet) { S.sheet = null; draw(); return true; }
      if (S.screen === 'fam') { S.screen = S.stack.pop() || 'home'; draw(); return true; }
      if (S.screen === 'finv') { fGoto('fam'); return true; }
      if (S.screen === 'fmsg') { fGoto('flink'); return true; }
      if (S.screen === 'flink' || S.screen === 'fsent') { fGoto('fam'); return true; }
      fGoto('fam'); return true;
    case 'fadd': S.sheet = 'fshare'; draw(); return true;
    case 'fvia':
      if (el.dataset.k === 'email') { S.fi = null; fGoto('finv'); return true; }
      fGoto('flinkgen'); clearTimeout(window.__ft); window.__ft = setTimeout(() => { if (S.screen === 'flinkgen') { fEnsureLink(); S.screen = 'flink'; draw(); fLinkReveal(); } }, 1600); return true;
    case 'fregen': fGoto('flinkgen'); clearTimeout(window.__ft); window.__ft = setTimeout(() => { if (S.screen === 'flinkgen') { fEnsureLink(); S.screen = 'flink'; draw(); fLinkReveal(); } }, 1600); return true;
    case 'frevoke': S.frm = +el.dataset.id; S.sheet = 'frevoke'; draw(); return true;
    case 'frevokeyes': { const lk = fLink(); if (lk) famSend({ t: 'revoke', id: lk.id }); } f.members = f.members.filter(m => !m.link); S.sheet = null; draw(); toast('Link revoked'); return true;
    case 'fcontacts': S.sheet = 'fcontacts'; draw(); return true;
    case 'fpick': { const c = CONTACTS[+el.dataset.i]; Object.assign(fi(), { name: c[0], email: c[1] }); S.sheet = null; draw(); return true; }
    case 'fclear': fi().clear = true; draw(); return true;
    case 'frec': { const r = FREC[+el.dataset.i]; Object.assign(fi(), { name: r[1], email: r[2] }); draw(); return true; }
    case 'fclearem': fi().email = ''; draw(); return true;
    case 'fagree': { const f = fi(); f.agree = !f.agree; const bx = document.getElementById('sxAgree'); if (bx) { bx.classList.remove('need'); bx.classList.toggle('on', f.agree); bx.setAttribute('aria-checked', f.agree); } document.getElementById('fsl')?.classList.toggle('ready', !!(/\S+@\S+\.\S+/.test(f.email) && f.name.trim() && f.agree)); return true; }
    case 'fslideenter': return fConfirm();
    case 'fprocx': clearTimeout(window.__ft); fGoto('fam'); return true;
    case 'fhome': S.stack = []; S.screen = 'home'; S.sheet = null; draw(); return true;
    case 'fcopy': try { navigator.clipboard && navigator.clipboard.writeText(FLINK); } catch (e) { /* ignore */ } toast('Link copied'); return true;
    case 'fshareios': S.sheet = 'fios'; draw(); return true;
    case 'fios':
      if (el.dataset.k === 'messages') {
        S.sheet = null; if (!fLink()) fEnsureLink(); S.fto = el.dataset.who ? { name: el.dataset.who, email: ((FREC.find(r => r[1] === el.dataset.who) || [])[2]) || 'sara.ahmed@example.com' } : fTo(); famSend({ t: 'invite', kind: 'msg', id: fLink().id, exp: fLink().exp, from: 'Jayant Sharma', to: S.fto }); fGoto('fmsg'); fBackToFam('Link sent to ' + fFirst(S.fto), 2400); return true;
      }
      S.sheet = null; if (el.dataset.k === 'mail') { if (!fLink()) fEnsureLink(); famSend({ t: 'invite', kind: 'mail', id: fLink().id, exp: fLink().exp, from: 'Jayant Sharma', to: fTo() }); fBackToFam('Link sent to ' + fFirst(fTo()), 800); } draw(); toast(el.dataset.k === 'airdrop' ? 'Hold your devices near each other' : 'Shared'); return true;
    case 'fnotifgo': fGoto('fnotif'); return true;
    case 'fnotifpick': { const m = fLink() || f.members[0]; if (m) { m.st = el.dataset.k; if (m.link) { m.link = false; m.name = 'Ashley Kamin'; m.col = FCOL[0]; } } if (el.dataset.k === 'accepted') f.spent = true; S.stack = ['home']; fGoto('fam'); return true; }
    case 'fresend': { const m = f.members.find(x => x.id === +el.dataset.id); if (m) { m.st = 'pending'; if (!m.link) m.exp = fNow() + 864e5; famSend({ t: 'invite', kind: m.via === 'link' ? 'msg' : 'mail', id: m.id, exp: fNow() + 864e5, from: 'Jayant Sharma', again: true, to: m.link ? fTo() : { name: m.name, email: m.email } }); } draw(); toast('Invite sent again'); return true; }
    case 'fcancel': { const m = f.members.find(x => x.id === +el.dataset.id); if (m && fEff(m) === 'pending') { S.frm = m.id; S.sheet = 'fcanc'; draw(); return true; } f.members = f.members.filter(x => x.id !== +el.dataset.id); draw(); toast('Invite removed'); return true; }
    case 'fcancelyes': famSend({ t: 'revoke', id: S.frm }); f.members = f.members.filter(x => x.id !== S.frm); S.sheet = null; draw(); toast('Invite cancelled'); return true;
    case 'fremove': S.frm = +el.dataset.id; S.sheet = 'fremove'; draw(); return true;
    case 'fremoveyes': { const m = f.members.find(x => x.id === S.frm); f.members = f.members.filter(x => x.id !== S.frm); if (!f.members.some(x => x.st === 'accepted')) f.spent = false; S.sheet = null; draw(); toast((m ? fFirst(m) : 'Member') + ' removed'); return true; }
    case 'sheetx': if (S.sheet) { S.sheet = null; draw(); return true; } break;
  }
  return _fvi(a, el);
};
// the link just appeared: scroll to the link card, then a quick scale up and down
function fLinkReveal() {
  const card = document.querySelector('#screen .flb'), body = document.querySelector('#screen .body'); if (!card || !body) return;
  const top = Math.max(0, card.offsetTop - 150);
  body.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  card.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)', offset: .45 }, { transform: 'scale(1)' }], { duration: 650, delay: 350, easing: 'cubic-bezier(.3,.7,.3,1)' });
}
// slide back, scroll the agree card into view and flash it (as in Send tickets)
function fNeedAgree() {
  const sl = document.getElementById('fsl');
  if (sl) { sl.style.setProperty('--fp', 0); const k = sl.querySelector('.fk'); if (k) k.style.transform = ''; }
  const box = document.getElementById('sxAgree'); if (!box) return;
  box.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  box.classList.remove('need'); void box.offsetWidth; box.classList.add('need');
}
function fConfirm() {
  const f = fi();
  if (!(/\S+@\S+\.\S+/.test(f.email) && f.name.trim())) { reqTo(FAM_FORM); return true; }
  if (!f.agree) { fNeedAgree(); toast('One more step', 'Tick “I understand and agree” to send.', 'err'); return true; }
  fGoto('fproc'); clearTimeout(window.__ft);
  window.__ft = setTimeout(() => {
    if (S.screen !== 'fproc') return;
    const m = fNew(f.name.trim(), f.email.trim(), 'pending', 'email'); m.exp = fNow() + 864e5; fs().members.push(m); famSend({ t: 'invite', kind: 'mail', id: m.id, exp: fNow() + 864e5, from: 'Jayant Sharma', to: { name: m.name, email: m.email } }); S.screen = 'fsent'; draw(); fBackToFam('Invite sent to ' + fFirst(m), 2000);
  }, 1800);
  return true;
}
// inputs keep their value without a redraw; the slider drags to confirm
document.addEventListener('input', e => { const t = e.target; if (t.id === 'fsrch') { const q = t.value.trim().toLowerCase(); let n = 0; document.querySelectorAll('#fcl .fcr').forEach(r => { const hit = !q || r.dataset.q.includes(q); r.hidden = !hit; if (hit) n++; }); const nn = document.getElementById('fnone'); if (nn) nn.hidden = n > 0; return; } if (t.id === 'fiem') fi().email = t.value; if (t.id === 'finm') fi().name = t.value; if (t.id === 'fiem' || t.id === 'finm') { const ok = /\S+@\S+\.\S+/.test(fi().email) && fi().name.trim() && fi().agree; document.getElementById('fsl')?.classList.toggle('ready', !!ok); if (fi().tried) reqMark(FAM_FORM); } });
document.addEventListener('pointerdown', e => {
  const k = e.target.closest('.fk'); if (!k || !['finv', 'sinv'].includes(S.screen)) return;
  const tr = k.parentElement, max = tr.clientWidth - k.offsetWidth - 8, x0 = e.clientX; let dx = 0;
  k.setPointerCapture && k.setPointerCapture(e.pointerId); tr.classList.add('drag');
  const mv = ev => { dx = Math.max(0, Math.min(max, ev.clientX - x0)); k.style.transform = 'translateX(' + dx + 'px)'; tr.style.setProperty('--fp', (dx / max).toFixed(3)); };
  const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); tr.classList.remove('drag'); if (dx > max * 0.85) { S.screen === 'sinv' ? window.uSendConfirm() : fConfirm(); } else { k.style.transform = ''; tr.style.setProperty('--fp', 0); } };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); e.preventDefault(); e.stopPropagation();
}, true);

// ---------- sidebar ----------
const _fcf = currentFlowItem;
currentFlowItem = function () {
  const m = { fam: 'Share card · Members', finv: 'Share card · Invite via email', fproc: 'Share card · Sending invite', fsent: 'Share card · Invite sent', flinkgen: 'Share card · Generating link', flink: 'Share card · Link ready', fmsg: 'Share card · Link in Messages', fnotif: 'Share card · Recipient notification' };
  if (m[S.screen]) return m[S.screen];
  if (S.sheet === 'fshare') return 'Share card · Invite options';
  return _fcf();
};
const fSampleSpend = () => { S.cards[0].log.unshift({ ic: 'ferris', a: 'Superfly', b: 'Spent • Today, 9:18 PM', v: -35 }, { ic: 'ferris', a: 'Star Flyers', b: 'Redeemed • Today, 7:42 PM', v: -1, unit: 1 }); };
const fStart = fn => () => { S = fresh(); S.draft = blank(); S.cards[0].cash = 500; S.cards[0].rides = [sharedRides(S.cards[0].zone)]; S.f = { members: [], spent: false }; S.stack = ['home']; fn(); draw(); };
const FM = (n, e, st, v) => Object.assign(fNew(n, e, st, v), { col: FCOL[0] });
const FD = {
  'Share card · More actions': ['My cards: the Share card row', () => { S.screen = 'home'; S.stack = []; }],
  'Share card · Members': ['No members yet, then Add member', () => { S.screen = 'fam'; }],
  'Share card · Invite options': ['Via link or Via Email', () => { S.screen = 'fam'; S.sheet = 'fshare'; }],
  'Share card · Invite via email': ['Pick a recent person or type, then slide', () => { S.screen = 'finv'; S.fi = null; }],
  'Share card · Sending invite': ['Invite is being sent', () => { S.fi = { email: 'sara.ahmed@example.com', name: 'Sara Ahmed' }; S.screen = 'fproc'; }],
  'Share card · Invite sent': ['Pending, until they accept', () => { S.fi = { email: 'sara.ahmed@example.com', name: 'Sara Ahmed' }; S.screen = 'fsent'; }],
  'Share card · Generating link': ['Link is being made', () => { S.screen = 'flinkgen'; }],
  'Share card · Link ready': ['Copy, AirDrop, or Share link', () => { fEnsureLink(); S.screen = 'flink'; }],
  'Share card · Link in Messages': ['The link in an iMessage', () => { fEnsureLink(); S.screen = 'fmsg'; }],
  'Share card · Recipient notification': ['They accept or decline', () => { fEnsureLink(); S.screen = 'fnotif'; }],
  'Share card · Link pending': ['Shared link, not claimed yet: copy or revoke', () => { fEnsureLink(); S.screen = 'fam'; }],
  'Share card · Link expiring soon': ['Under an hour left', () => { fEnsureLink(12 * 6e4); S.screen = 'fam'; }],
  'Share card · Link expired': ['No one accepted in 24 hours', () => { fEnsureLink(-1000); S.screen = 'fam'; }],
  'Share card · Revoke link': ['Confirm before revoking', () => { fEnsureLink(); S.screen = 'fam'; S.sheet = 'frevoke'; }],
  'Share card · Member pending': ['Resend or cancel the invite', () => { S.f.members = [FM('Sara Ahmed', 'sara.sharma@example.com', 'pending', 'email')]; S.screen = 'fam'; }],
  'Share card · Cancel invite': ['Confirm before cancelling', () => { const m = FM('Sara Ahmed', 'sara.sharma@example.com', 'pending', 'email'); S.f.members = [m]; S.frm = m.id; S.screen = 'fam'; S.sheet = 'fcanc'; }],
  'Share card · Email invite expired': ['Not accepted in 24 hours: resend or remove', () => { S.f.members = [Object.assign(FM('Sara Ahmed', 'sara.sharma@example.com', 'pending', 'email'), { exp: fNow() - 1000 })]; S.screen = 'fam'; }],
  'Share card · Member accepted': ['Remove, spends show in activity', () => { S.f.members = [FM('Sara Ahmed', 'sara.sharma@example.com', 'accepted', 'email')]; S.f.spent = true; fSampleSpend(); S.screen = 'fam'; }],
  'Share card · Remove member': ['Confirm before removing', () => { const m = FM('Sara Ahmed', 'sara.sharma@example.com', 'accepted', 'email'); S.f.members = [m]; S.frm = m.id; S.screen = 'fam'; S.sheet = 'fremove'; }],
  'Share card · Member declined': ['Resend or remove', () => { S.f.members = [FM('Sara Ahmed', 'sara.sharma@example.com', 'rejected', 'email')]; S.screen = 'fam'; }],
  'Share card · My cards · shared': ['Activity shows who spent', () => { S.f.members = [FM('Sara Ahmed', 'sara.sharma@example.com', 'accepted', 'email')]; S.f.spent = true; fSampleSpend(); S.screen = 'home'; S.stack = []; }],
};
Object.keys(FD).forEach(k => { FLOW_DESC[k] = FD[k][0]; });
FLOWS.push(['Share card', Object.keys(FD).map(k => [k, fStart(FD[k][1])])]);
PAGE_INFO['Share card · Members'] = ['You are on', 'Share card', 'The card, its members and how sharing works. Add member starts an invite.'];
PAGE_INFO['Share card · Invite via email'] = ['You are on', 'Invite via email', 'Pick a recent person or type an email and name, then slide to confirm.'];
PAGE_INFO['Share card · Recipient notification'] = ['You are on', 'Recipient notification', 'Tap a notification to see how the invite answer shows on the Share card page.'];
if (FAMCH) FAMCH.onmessage = e => {
  const d = e.data || {}; if (d.from === FROLE) return;
  if (FROLE === 'sender' && d.t === 'reply' && d.st === 'accepted') { try { fSendSnap(); } catch (e) { /* ignore */ } }
  if (FROLE === 'sender' && d.t === 'reply') {
    const m = fs().members.find(x => x.id === d.id); if (!m) return;
    m.st = d.st; if (m.link) { m.link = false; m.name = d.name; m.col = FCOL[0]; }
    if (d.st === 'accepted') fs().spent = true;
    toast(d.name + (d.st === 'accepted' ? ' accepted your invite' : ' declined your invite')); famBadge('sender');
    if (['fam', 'home'].includes(S.screen) && !S.sheet) draw();
  }
};
const fSnap = c => ({ cash: c.cash, tot: ridesTot(c) || 0, n: totalRides(c), log: c.log.length });
const fOwnerBase = () => { const c = S.cards && S.cards[0]; if (c && c._osync) c._osync = fSnap(c); };
function fOwnerSync() {
  if (FROLE !== 'sender') return;
  const c = S.cards && S.cards[0]; if (!c) return;
  if (!fs().members.some(m => m.st === 'accepted')) { c._osync = null; return; }
  if (!c._osync) { c._osync = fSnap(c); return; }
  const sy = c._osync, dCash = c.cash - sy.cash, dTot = (ridesTot(c) || 0) - sy.tot, dN = totalRides(c) - sy.n;
  const nNew = Math.max(0, c.log.length - (sy.log || 0));   // the card's new activity lines go to the other person too: everyone sees all of it
  if (!dCash && !dTot && !dN && !nNew) return;
  c._osync = fSnap(c); famSend({ t: 'osync', dCash, dTot, dN, rows: c.log.slice(0, nNew) });
}
// the receiver's copy of the card must match the owner's: card number, zone, balances and activity are sent with the invite and again on accept
function fSendSnap() {
  if (FROLE !== 'sender') return;
  const c = S.cards && S.cards[0]; if (!c) return;
  const card = JSON.parse(JSON.stringify({ last4: c.last4, zone: c.zone, cash: c.cash, rides: c.rides, log: window.famLog ? famLog(c) : c.log, qrId: c.id }));
  window.famSend({ t: 'snap', card });
}
const _fs0 = window.famSend;
window.famSend = m => { _fs0(m); if (FROLE === 'sender' && m && m.t === 'invite' && !m.tix) { try { fSendSnap(); } catch (e) { /* ignore */ } } };
const _fdraw = draw;
draw = function () { _fdraw.apply(this, arguments); try { fOwnerSync(); } catch (e) { /* ignore */ } };
if (FAMCH) { const _p = FAMCH.onmessage; FAMCH.onmessage = e => {
  if (_p) _p(e);
  const d = e.data || {};
  if (FROLE === 'sender' && d.t === 'leave') { const f = fs(); const m = f.members.find(x => x.st === 'accepted'); f.members = f.members.filter(x => x !== m); if (!f.members.some(x => x.st === 'accepted')) f.spent = false; toast((d.name || 'Sara').split(' ')[0] + ' left the card'); famBadge('sender'); if (['fam', 'home'].includes(S.screen) && !S.sheet) draw(); return; }
  if (FROLE === 'sender' && d.t === 'spend') {
    const c = S.cards[0], who = (d.name || 'Sara').split(' ')[0];
    c.cash = Math.max(0, c.cash - (d.dCash || 0));
    for (let k = 0; k < (d.dRides || 0); k++) { const day = c.rides.find(r => r.st !== 'expired' && r.n > 0); if (day) day.n -= 1; }
    (d.rows || []).slice().reverse().forEach(r => c.log.unshift(Object.assign({}, r, { b: r.b.replace(/^Payment •/, 'Spent •').replace(/^\d+ rides? used •/, 'Redeemed •') })));
    fOwnerBase(); famBadge('sender'); if (['fam', 'home'].includes(S.screen) && !S.sheet) draw();
    const r0 = (d.rows || [])[0]; toast(d.dCash ? sarT(d.dCash) + ' spent on the card' : (d.dRides || 1) + (d.dRides > 1 ? ' rides' : ' ride') + ' used on the card', r0 ? r0.a : 'Card activity'); return;
  }
  if (FROLE !== 'sender' || d.t !== 'bal') return;
  const c = S.cards[0], who = (d.name || 'Sara').split(' ')[0];
  c.cash += d.dCash || 0; if (d.dRides) { if (pkgAt(c.zone)) addRidePack(c, d.dRides, 'today'); else c.rides.push(mkPass('rides', d.dRides)); }
  fOwnerBase();
  (d.rows || []).slice().reverse().forEach(r => c.log.unshift(Object.assign({}, r, { b: r.b.replace(/^Added to (card|balance) •/, 'Added •') })));
  toast([d.dCash ? 'Cash' : '', d.dRides ? d.dRides + ' rides' : ''].filter(Boolean).join(' and ') + ' added to the card', 'Card activity'); famBadge('sender');
  if (['fam', 'home'].includes(S.screen) && !S.sheet) draw();
}; }
addEventListener('message', e => {
  const d = e.data || {}; if (d.t !== 'fam-skip') return;
  FOFF += d.ms || 0;
  if (['fam', 'home', 'rland', 'rerr'].includes(S.screen) && !S.sheet) draw();
});
setInterval(() => {
  const m = fs().members.find(x => x.link && x.st === 'pending'); if (!m) return;
  if (fEff(m) === 'expired') { if (S.screen === 'fam' && !S.sheet) draw(); return; }
  document.querySelectorAll('.fexpl').forEach(e => { e.textContent = fLeft(m); });
}, 15000);
syncFlows.last = null; renderFlows();
if (FROLE === 'sender') { S.cards[0].cash = 500; S.cards[0].rides = [sharedRides(S.cards[0].zone)]; S.f = { members: [], spent: false }; S.cur = 0; S.screen = 'home'; S.stack = []; draw(); }
