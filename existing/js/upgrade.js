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

// entry point on the booking page: the same banner component as the revamped booking (markup copied; its styles are in existing.css)
const IC_UP = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.75h14A2.25 2.25 0 0 1 21.25 7v2.25C20 9.55 19.25 10.7 19.25 12s.75 2.45 2 2.75V17A2.25 2.25 0 0 1 19 19.25H5A2.25 2.25 0 0 1 2.75 17v-2.25C4 14.45 4.75 13.3 4.75 12S4 9.55 2.75 9.25V7A2.25 2.25 0 0 1 5 4.75Z"/><path d="M12 15.5V8.5"/><path d="M9 11.5l3-3 3 3"/></svg>';
const IC_GO = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>';
// the sidebar Config panel (Phase, Stock) is saved by the prototype in localStorage; this frame reads it and redraws when it changes
const cfg = () => { try { return JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}; } catch (e) { return {}; } };
window.addEventListener('storage', e => { if (e.key === 'wbk.tu.v1' && !document.querySelector('.revcard')) draw(); });
X.upgradeBar = () => {
  const n = canUpgrade().length, c = cfg();
  if (!UP || S().tab !== 'tickets' || !n) return '';
  if (c.phase === 'closed') return '<p class="u-ub-closed" role="note">Ticket upgrades have closed for this event.</p>';
  if (c.stock === 'none') return '';
  const title = 'Ticket upgrade available', off = c.phase === 'pred' || c.phase === 'cid';
  const sub = c.stock === 'low' ? 'Only a few seats left' : off ? '30% off the price difference' : n === 1 ? '1 ticket can be upgraded' : n + ' tickets can be upgraded';
  return `<button class="u-ub" data-a="u-start" aria-label="${title}. ${sub}"><span class="u-ub-ic" aria-hidden="true">${IC_UP}</span><span class="u-ub-tx"><b>${title}</b><em>${sub}</em></span><span class="u-ub-go" aria-hidden="true">${IC_GO}</span></button>`;
};

// the booking row on the Bookings tab: one line saying upgrades are available, in the same state words as the banner
X.upgradeLine = () => {
  const n = canUpgrade().length, c = cfg();
  if (!UP || !n || c.phase === 'closed' || c.stock === 'none') return '';
  const off = c.phase === 'pred' || c.phase === 'cid';
  const t = c.stock === 'low' ? 'Only a few seats left' : off ? '30% off the price difference' : 'Ticket upgrade available';
  return '<i class="bk-up">' + IC_UP.replace('width="28" height="28"', 'width="16" height="16"') + '<span>' + t + '</span></i>';
};

// ---- "Upgrade your tickets" sheet: a short bottom sheet over the booking ----
// shown once per session before the picker; the Help button on the picker opens it again
const store = () => { try { return window.parent.location.origin === location.origin ? window.parent : window; } catch (e) { return window; } };
const introSheet = (go, no) => {
  store().__exIntroSeen = true;
  return `<div class="dim"><div class="bs xi" role="dialog" aria-labelledby="xiT"><div class="grab"></div>
    <h3 id="xiT">Upgrade your tickets</h3><p>Choose your tickets, pick a higher tier and pay only the price difference.</p>
    <small>Resale and transferred tickets can’t be upgraded.</small>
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
    if (U && U.orders.length) {   // show the upgraded tickets on the existing booking too
      S().tickets = U.tickets.map(t => ({ id: t.id, seat: t.seat.seat, row: t.seat.row, blk: t.seat.blk, cat: NAMES[t.tier], price: t.paid, st: 'ok', up: t.kind === 'primary' && t.tier !== 'vip' }));
    }
    f.remove();
    if (screen === 'usel' && !(U && U.orders.length)) draw();
    else { S().upSel = []; go('details', { tab: 'tickets' }); }
  };
  f.addEventListener('load', () => {
    const boot = () => {
      const w = f.contentWindow;
      if (!w || typeof w.uStartUpgrade !== 'function') { if (++tries < 40) setTimeout(boot, 100); return; }
      w.uStartUpgrade(ids);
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
