// EXISTING design: ticket upgrade (?up=1). The Figma file has no upgrade screens: the booking page and the ticket
// picker are in the existing style; everything after the tickets are picked is the REVAMPED upgrade flow itself.
// Loads after existing.js and before receiver.js, which starts the page.
(function () {
'use strict';
const X = window.EXISTING, { V, ON, ic, nav, ticket, draw, go, UP } = X;
const S = () => X.S;

// same upgradable tickets as the revamped booking: not the VIP one (already top tier), not the resale one
const canUpgrade = () => S().tickets.filter(t => t.st === 'ok' && t.id && t.up);
const picked = () => (S().upSel || []);
const plural = n => n + (n === 1 ? ' ticket' : ' tickets');

// entry point on the booking page: the same strip as the DS3 booking (../js/upgrade-strip.js), with the same rules for its second line (u3MtBanner in ../js/upgrades.js)
const IC_UP = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.75h14A2.25 2.25 0 0 1 21.25 7v2.25C20 9.55 19.25 10.7 19.25 12s.75 2.45 2 2.75V17A2.25 2.25 0 0 1 19 19.25H5A2.25 2.25 0 0 1 2.75 17v-2.25C4 14.45 4.75 13.3 4.75 12S4 9.55 2.75 9.25V7A2.25 2.25 0 0 1 5 4.75Z"/><path d="M12 15.5V8.5"/><path d="M9 11.5l3-3 3 3"/></svg>';
// the sidebar Config panel (Phase, Stock) is saved by the prototype in localStorage; this frame reads it and redraws when it changes
const cfg = () => { try { return JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}; } catch (e) { return {}; } };
let MIX = cfg().tmix || 'multi';
window.addEventListener('storage', e => { if (e.key !== 'wbk.tu.v1') return; const m = cfg().tmix || 'multi'; if (UP && m !== MIX) { MIX = m; S().tickets = X.upTix(); S().upSel = []; S().upBook = null; } if (!document.querySelector('.revcard')) draw(); });
const PRICES = { GA1: 500, Premium: 950, VIP: 1650 };   // as TIERS in ../js/upgrades.js
let shineAt = 0;
X.upgradeBar = () => {
  const n = canUpgrade().length, c = cfg();
  if (!UP || S().tab !== 'tickets' || !n) return '';
  if (c.phase === 'closed') return '<p class="u-ub-closed" role="note">Ticket upgrades have closed for this event.</p>';
  if (c.stock === 'none' || c.u3stop || (c.u3n || 0) >= 2) return '';   // "Stop upgrade offers" in a message hides the strip, as in DS3 (u3Stopped)
  // the tickets that can move up now and the lowest extra price for them (VIP can be sold out on its own, Stock in the sidebar)
  const off = c.phase === 'pred' || c.phase === 'cid', tiers = c.stock === 'out' ? ['Premium'] : ['Premium', 'VIP'];
  const extra = t => tiers.map(k => PRICES[k] - PRICES[t.cat]).filter(p => p > 0), can = canUpgrade().filter(t => extra(t).length);
  if (!can.length) return '';
  const all = tiers.map(k => can.map(t => PRICES[k] - PRICES[t.cat]).filter(p => p > 0)).filter(a => a.length), min = Math.min(...all.flat());
  const from = all.length > 1 || all.some(a => a.some(p => p !== a[0])), total = S().tickets.length;
  const shown = document.querySelector('.x-strip'); if (!shown) shineAt = Date.now();   // the light crosses once when the page opens; a redraw carries it on
  return '<div class="x-strip">' + UPSTRIP.html({ act: 'data-a="u-start"', assets: '../assets/', shine: Date.now() - shineAt, title: UPSTRIP.title('arena', c.stock !== 'out'),
    count: UPSTRIP.count(can.length, total),
    price: (from ? 'From ' : '') + `<span class="u3-price">${X.sar}<span>${Math.round(min * (off ? .7 : 1))}</span></span>`, each: can.length === 1 ? 'extra' : 'extra each',
    off: off ? '30% OFF' : '', low: c.stock === 'low' ? 'Only a few upgrades left' : '' }) + '</div>';
};

// the booking row on the Bookings tab: one line saying upgrades are available, in the same state words as the banner
X.upgradeLine = () => {
  const n = canUpgrade().length, c = cfg();
  if (!UP || !n || c.phase === 'closed' || c.stock === 'none') return '';
  const off = c.phase === 'pred' || c.phase === 'cid';
  const t = c.stock === 'low' ? 'Only a few upgrades left' : off ? '30% off the price difference' : 'Ticket upgrade available';
  return '<i class="bk-up">' + IC_UP.replace('width="28" height="28"', 'width="16" height="16"') + '<span>' + t + '</span></i>';
};

// ---- "Upgrade your tickets" sheet: a short bottom sheet over the booking ----
// shown once per session before the picker; the Help button on the picker opens it again
const store = () => { try { return window.parent.location.origin === location.origin ? window.parent : window; } catch (e) { return window; } };
const introSheet = (go, no) => {
  store().__exIntroSeen = true;
  return `<div class="dim"><div class="bs xi" role="dialog" aria-labelledby="xiT"><div class="grab"></div>
    <h3 id="xiT">Upgrade your tickets</h3><p>Choose your tickets, pick a higher tier and pay only the price difference.</p>
    <small>Resell and transferred tickets can’t be upgraded.</small>
    <div class="foot"><button class="btn pink" data-a="${go}">Select tickets</button><button class="btn" data-a="${no}">Not now</button></div></div></div>`;
};
V.upintro = () => V.details() + introSheet('u-select', 'details');
// ?screen=upsheet: only the sheet, see-through, laid over the homepage by the sidebar shell (design-switch.js)
if (new URLSearchParams(location.search).get('screen') === 'upsheet') document.documentElement.classList.add('sheetonly');
V.upsheet = () => introSheet('u-home-go', 'u-home-no');
const tellShell = go => { if (window.parent !== window) window.parent.postMessage({ t: 'existing-sheet', go }, location.origin); };
const leaveHome = go => { const d = document.querySelector('.dim:not(.leaving)'); if (d) window.XMotion.dimOut(document.getElementById('app'), d).then(() => tellShell(go)); };

// The ticket choice now happens only on the new (revamped) Choose tickets page: this screen is just the way in, it shows the booking and opens that flow. The old picker below stays for reference but is no longer reached.
V.upselect = () => { setTimeout(() => { if (X.S.screen === 'upselect') openRevampedUpgrade([]); }, 0); return V.details(); };
V.upselectOld = () => {
  const list = canUpgrade(), n = picked().length;
  return `<div class="sheet"><div class="grab"></div>${nav('Upgrade tickets', { close: 1, act: 'details', help: 1 }).replace('class="help" data-a="noop"', 'class="help" data-a="u-intro"')}
    <div class="scroll"><div class="grp"><div class="grp-h">Choose tickets<button data-a="u-all">${n === list.length ? 'Deselect all' : 'Select all'}</button></div>${list.map(t => ticket(t, { pick: 1, picked: picked().includes(t.seat), act: 'u-pick' })).join('')}</div></div>
    <div class="actions">${n ? `<h3>Upgrade ${plural(n)}</h3><button class="btn pink" data-a="u-next">Continue</button>` : '<p class="hint">Select tickets to proceed</p>'}</div></div>`;
};

// ---- hand over to the revamped flow ----
const NAMES = { ga1: 'GA1', prem: 'Premium', vip: 'VIP' };
function openRevampedUpgrade(ids) {
  if (document.querySelector('.revcard')) return;
  const f = document.createElement('iframe'); f.className = 'revcard'; f.title = 'Ticket upgrade, revamped design'; f.src = '../index.html?embed=1';
  document.body.appendChild(f);
  let tries = 0;
  // leaving the flow inside the frame brings the existing screens back
  const close = screen => {
    const U = f.contentWindow.__U && f.contentWindow.__U();
    if (U && U.orders.length) { S().upBook = f.contentWindow.uBookState();   // the next upgrade starts from here. Show the upgraded tickets on the existing booking too
      S().tickets = U.tickets.map(t => ({ id: t.id, seat: t.seat.seat, row: t.seat.row, blk: t.seat.blk, cat: NAMES[t.tier], gate: { ga1: 'B', prem: 'C', vip: 'A' }[t.tier], price: t.paid, st: 'ok', up: t.kind === 'primary' && t.tier !== 'vip' }));
    }
    f.remove();
    if (screen === 'usel' && !(U && U.orders.length)) draw();
    else { S().upSel = []; go('details', { tab: 'tickets' }); }
  };
  f.addEventListener('load', () => {
    const boot = () => {
      const w = f.contentWindow;
      if (!w || typeof w.uStartUpgrade !== 'function') { if (++tries < 40) setTimeout(boot, 100); return; }
      w.uStartUpgrade(ids, S().upBook);
      f.classList.add('on');
      // only a tap can leave the flow: the flow itself also visits the booking screen for its ticket animation after paying
      w.document.addEventListener('click', () => setTimeout(() => {
        if (!f.isConnected) return;
        const screen = w.eval('S.screen');
        if (['usel', 'umt', 'ubook', 'uhome', 'uev', 'ehome', 'home', 'vhome'].includes(screen)) close(screen);
      }, 150), true);
    };
    boot();
  });
}

Object.assign(ON, {
  'u-start': () => { if (!store().__exIntroSeen && window.parent !== window) window.parent.postMessage({ t: 'existing-intro' }, location.origin); else go('upselect', { upSel: [] }); },   // the explainer is the DS3 sheet, shown by the shell (design-switch.js)
  'u-intro': () => go('upintro'),
  'u-select': () => go('upselect', { upSel: picked() }),
  'u-home-go': () => leaveHome(true),
  'u-home-no': () => leaveHome(false),
  'u-pick': el => { const seat = +el.dataset.seat, s = picked(); S().upSel = s.includes(seat) ? s.filter(x => x !== seat) : s.concat(seat); draw(); },
  'u-all': () => { const all = canUpgrade().map(t => t.seat); S().upSel = picked().length === all.length ? [] : all; draw(); },
  'u-next': () => openRevampedUpgrade(canUpgrade().filter(t => picked().includes(t.seat)).map(t => t.id))
});
})();
