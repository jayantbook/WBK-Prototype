/* Cash clarity + "Payment didn't work?" help (Cashless). Own file, loaded after physical.js.
   Why: a guest topped up 100 SAR + 10 bonus, tried to pay for skill games and was told cash is for rides only; nothing in the app
   said where cash works, how to pay at a stall, or what to do when it fails. Cash works on rides, skill games, activities and ALL stalls.
   Adds two sheets (cashuse, paysupport) and puts three entry points on existing screens by wrapping them (app.js is not edited here):
   My cards > More actions, Show QR to pay (two links under the QR card), and the Cash added screen.
   The copy is draft: to review with the venue team. */
(function () {
'use strict';
const row = (ico, t, s, act) => `<button class="li-row" style="width:100%" data-act="${act}"><div class="more-ic">${ico}</div><div class="rowtxt"><b>${t}</b><small style="font-size:12px;line-height:16px">${s}</small></div>${ic('chevR', 16)}</button>`;
const chk = r => `<li><span class="ck">${ic('check', 12)}</span><span><b>${r[0]}</b><small>${r[1]}</small></span></li>`;
const step = (n, a, b) => `<div class="s"><div class="n">${n}</div><div><b>${a}</b><small>${b}</small></div></div>`;

// "Where can I use my cash?": one lead line, five places as icon rows, then Good to know (same list style as the Add cash page)
SHEETS.cashuse = function () {
  const place = (ico, t, s) => `<div class="li-row"><div class="ibox">${ic(ico, 24)}</div><div class="rowtxt"><b>${t}</b><small>${s}</small></div></div>`;
  const gtk = [['One balance for everything', 'No separate top-up for rides, games or stalls.'], ['Valid until the event ends', 'Your cash stays on your card until Boulevard World ends on 15 Dec.']];
  if (bonusOn()) gtk.push(['Bonus cash expires', 'Use your bonus cash by ' + BXP + '.']);
  return `<div class="drawer pri how ch-sh"><div class="dh"><div class="h22">Where can I use my cash?</div>${bi('close', 'sheetx')}</div><div class="db">
    <p class="ch-lead">Your cash works at every ride, game and stall in Boulevard World.</p>
    <div class="ch-list">${place('ferris', 'Rides', 'Any ride in the venue')}${place('kGames', 'Skill games', 'Any skill game stall')}${place('kActs', 'Activities', 'Activities across the venue')}${place('cloche', 'Cafés and food stalls', 'Food and drink stalls')}${place('cash', 'Shops and other stalls', 'Anywhere your card is accepted')}</div>
    <div class="ch-gtk"><div class="h18">Good to know</div><ul class="vchecks bt-l">${gtk.map(chk).join('')}</ul></div></div>
    <div class="fdock"><div class="btn-row"><button class="btn sec" data-act="ch_help">Payment help</button>${dockBtn('Got it', 'sheetx')}</div></div></div>`;
};

// "Payment didn't work?": lead line, three numbered steps (existing step card), one reassurance bar
SHEETS.paysupport = function () {
  return `<div class="drawer pri how ch-sh"><div class="dh"><div class="h22">Payment didn’t work?</div>${bi('close', 'sheetx')}</div><div class="db">
    <p class="ch-lead">Try these steps at the stall.</p>
    <div class="step3">${step(1, 'Show your QR or tap your card', 'Hold the QR from Show QR to pay up to the Webook reader. With a physical card, tap it on the reader.')}${step(2, 'Say it’s a Webook Tap &amp; Play card', 'It works on the Webook reader, not on the regular bank card machine and not with Apple Pay on it.')}${step(3, 'Check your balance and connection', 'Your cash and ' + (isPkg() ? 'rides' : 'passes') + ' show on Show QR to pay. If the venue Wi-Fi is down, ask the staff to try again in a moment.')}</div>
    <div class="msg ok ch-ok"><p>Cash works on rides, skill games and all stalls. If a stall says it doesn’t, ask them to try again or call a supervisor.</p></div></div>
    <div class="fdock"><div class="btn-row"><button class="btn sec" data-act="ch_use">Cash info</button>${dockBtn('Contact us', 'ch_support')}</div></div></div>`;
};

// ---- entry points (wrapping existing screens) ----
const wrap = (k, fn) => { const o = SCREENS[k]; if (!o) return; SCREENS[k] = function () { return fn(o.apply(this, arguments)); }; };

// My cards: first two rows of "More actions"
wrap('home', h => {
  if (!h.includes('<div class="moreacts">')) return h;
  const rows = row(ic('cash', 24), 'Where can I use my cash?', 'Rides, skill games and all stalls', 'ch_use') + '<div class="divider"></div>'
    + row(ic('info', 24), 'Payment didn’t work?', 'What to do at the stall', 'ch_help') + '<div class="divider"></div>';
  return h.replace('<div class="moreacts">', '<div class="moreacts">' + rows);
});

// Show QR to pay: two quiet links under the QR card
// (inserted inside the page body, right under the QR card, because the stacked cards sit below it)
wrap('qr', h => {
  const block = `<div class="ch-qr"><button class="ch-l" data-act="ch_use">${ic('info', 16)}<span>Cash works at all stalls</span></button><button class="ch-l sub" data-act="ch_help">Payment didn’t work?</button></div>`;
  const i = h.indexOf('</div></div>\n    <div class="qfoot"></div>');
  return i < 0 ? h : h.slice(0, i) + '</div>' + block + h.slice(i + 6);
});

// Cash added: say where it can be used
wrap('done', h => {
  if (!S.draft || S.draft.tab !== 'cash') return h;
  const block = `<div class="ch-done"><button class="ch-l" data-act="ch_use">${ic('info', 16)}<span>Use your cash on rides, skill games and all stalls</span>${ic('chevR', 16)}</button></div>`;
  return h.replace('<div class="h22" style="padding:12px 24px 16px">Your order</div>', block + '<div class="h22" style="padding:12px 24px 16px">Your order</div>');
});

const prevVI = window.venueIntercept;
window.venueIntercept = function (a, el) {
  if (a === 'ch_use') { S.sheet = 'cashuse'; draw(); return true; }
  if (a === 'ch_help') { S.sheet = 'paysupport'; draw(); return true; }
  if (a === 'ch_support') { S.sheet = null; draw(); toast('Support', 'Chat with support opens here in the real app.'); return true; }
  return prevVI ? prevVI(a, el) : false;
};
})();
