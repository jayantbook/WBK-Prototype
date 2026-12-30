// Resale availability and Notify me (Docs/resale-availability-spec.md, Docs/resale-pdfs/signoff-existing). Solution (rsol): rec = Recommended, only the real reason;
// min = Minimum effort, the app doesn't know why, so one sheet lists the possible reasons.
// Event types set by the organiser: def = resale opens by itself at X% sold, org = the organiser decides, off = never.
// Ticket reason (rwhy): ev = nothing blocks this ticket, gift, resale (bought on resale), refund (refund requested).
// Primary sale (rstage): low = under X% sold, high = X% or more sold (some tiers gone), out = sold out.
// Resale open now (U.resale) follows the event type: def opens by itself at X% (high, out), off never opens, org is the
// organiser's call (the card's Resale open switch).
// Seller: the Resell button (Booking details and the ticket). Buyer: the Tribute Night event page and ticket selection
// (js/events.js reads window.rsxCfg). URL params set the same values, so each state opens by link.
(function () {
'use strict';
const KEY = 'wbk.tu.v1', QS = new URLSearchParams(location.search), PK = ['resale', 'rtype', 'rwhy', 'rwho', 'rstage', 'rsol', 'rlots'];
const U = () => (window.__uCtx ? window.__uCtx().U : {});
// Minimum effort (rsol min): resell opens at 65% or when the organiser opens it, there is no Never (a saved Never counts as Automatically),
// and the app doesn't know which tickets can't be resold, so the reason (rwhy) is only told after Resell is tapped, for the whole booking
const RX = () => { const u = U(), min = u.rsol === 'min'; return { t: min && u.rtype === 'off' ? 'def' : u.rtype || 'def', why: u.rwhy || 'ev', stage: u.rstage || 'low', on: u.resale === 'on', alert: !!u.resellAlert, min, who: DEMO || min || u.rwho === 'all' ? 'all' : 'one' }; };   // who: the reason is on 1 ticket of the booking (its last one) or on all of them
window.rsxCfg = RX;
// the seller can list this ticket: resale open now, allowed for the event, nothing blocks the ticket
const noneSells = () => { const r = RX(); return r.why !== 'ev' && (r.who === 'all' || !window.RS_BOOKN || RS_BOOKN() < 2); };   // every ticket in the booking has the reason
const canSell = () => { const r = RX(); return r.on && r.t !== 'off' && !noneSells(); };
// resale open as the event type decides it (null: the organiser's switch decides, org)
const derivedOn = r => r.t === 'org' ? null : r.t === 'def' ? r.stage !== 'low' : false;
window.rsxCanSell = canSell;

// another window changed the resale setup (the resell demo's organiser, another tab): take it into this page's own copy,
// so this page does not save its old values over it later
window.addEventListener('storage', e => { if (e.key === NOTIF.KEY) { syncPanel(); return; } if (e.key !== KEY || !window.__uCtx) return; let st = {}; try { st = JSON.parse(e.newValue) || {}; } catch (x) { return; }
  const u = U(); let changed = false; PK.concat('rcap').forEach(k => { if (k in st && u[k] !== st[k]) { u[k] = st[k]; changed = true; } });
  // and show it right away: the open page redraws where it is (the organiser switching cases in the resell demo)
  if (changed && typeof draw === 'function') { const sc = document.querySelector('#screen .ebk, #screen .rll, #screen .body'), y = sc ? sc.scrollTop : 0; draw(); const n = document.querySelector('#screen .ebk, #screen .rll, #screen .body'); if (n) n.scrollTop = y; } });

// URL params win over what was saved, and are saved so the existing design (its own frame) reads them too
function fromUrl() {
  if (!PK.some(k => QS.get(k))) return;
  const u = U(); let st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  PK.forEach(k => { const v = QS.get(k); if (v) { u[k] = v; st[k] = v; } });
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
}

// ---------- Sidebar: the Resale setup card and the This ticket row ----------
const SEGS = {
  rsol: ['Solution', [['rec', 'Recommended'], ['min', 'Minimum effort']]],
  rtype: ['Event type', [['def', 'Default X%'], ['org', 'Organiser'], ['off', 'Off']]],
  rstage: ['Primary sale', [['low', 'Under X%'], ['high', 'Over X%'], ['out', 'Sold out']]],
  rwhy: ['This ticket', [['ev', 'Fine'], ['gift', 'Gift'], ['resale', 'Resell'], ['refund', 'Refund']]],
  rlots: ['Resell lists', [['yes', 'Listed'], ['no', 'None']]],   // the new seat selection (DS3, or Minimum effort), while resell is open: do sellers have tickets listed? (js/seat-pick.js)
  rwho: ['Which tickets', [['one', '1 ticket'], ['all', 'All tickets']]],   // DS3, while This ticket is not Fine
};
const DEF = { rsol: 'rec', rtype: 'def', rwhy: 'ev', rwho: 'one', rstage: 'low', rlots: 'yes' };   // by default resell opens by itself, and under 65% is sold
const segHtml = k => '<div class="in-sw rsx-row" data-rsx="' + k + '"><span class="in-k">' + SEGS[k][0] + '</span><div class="seg" data-k="' + k + '" role="group" aria-label="' + SEGS[k][0] + '">'
  + SEGS[k][1].map(([v, l]) => '<button data-v="' + v + '">' + l + '</button>').join('') + '</div></div>';
// The organiser's Resale setup, as in the resell demo (existing/resell-demo.html #org): it stands in for the Event type,
// Primary sale and Resale rows (kept hidden; the card clicks them, so the prototype saves as before).
// State goes on data- attributes, so the panel's MutationObserver (style, hidden) is not set off by it.
const ORG_OPT = (v, t, s) => '<button class="rso-opt" role="radio" data-k="rtype" data-v="' + v + '"><i aria-hidden="true"></i><span><b>' + t + '</b><small>' + s + '</small></span></button>';
const ORG_HTML = '<div class="rso" role="group" aria-labelledby="rsoT"><div class="rso-h"><b id="rsoT">Resell setup</b><p>Set how tickets for this event can be resold. The phone follows it right away.</p></div>'
  + '<div class="rso-f"><span class="in-k">When resell opens</span><div class="rso-opts" role="radiogroup" aria-label="When resell opens">'
  + ORG_OPT('def', 'Automatically', 'Opens when 65% of tickets are sold') + ORG_OPT('org', 'When I open it', 'You turn resell on when you are ready') + ORG_OPT('off', 'Never', 'Tickets for this event can’t be resold') + '</div></div>'
  + '<div class="rso-f rso-def"><span class="in-k">Tickets sold</span><div class="rso-bar" aria-hidden="true"><i></i><em></em></div><div class="rso-seg" role="radiogroup" aria-label="Tickets sold">'
  + [['low', 'Under 65%'], ['high', '65% or more'], ['out', 'Sold out']].map(([v, l]) => '<button role="radio" data-k="rstage" data-v="' + v + '">' + l + '</button>').join('') + '</div></div>'
  + '<button class="rso-sw" role="switch"><span><b>Resell open</b><small class="rso-sub"></small></span><i aria-hidden="true"></i></button>'
  + '<div class="rso-st" role="status"><i aria-hidden="true"></i><span><b></b><small></small></span></div></div>';
const ORG_ST = (open, t) => open ? ['Resell is open', RX().min || document.body.dataset.design !== 'existing' ? 'Resellers can list tickets. Buyers see them when they choose seats.' : 'Resellers can list tickets. Buyers find them on the Resell tab.']
  : RX().min ? [t === 'def' ? 'Resell opens at 65% sold' : 'Resell is closed', RX().stage === 'low' ? 'Resellers can ask to be notified. Buyers can from 65% sold.' : 'Resellers and buyers can ask to be notified.']
  : t === 'def' ? ['Resell opens at 65% sold', 'Resellers and buyers see that it opens later.']
  : t === 'org' ? ['Resell is closed', RX().stage === 'low' ? 'Resellers can ask to be notified. Buyers can from 65% sold.' : 'Resellers and buyers can ask to be notified.']
  : ['No resell for this event', 'Resellers see that resell isn’t available.'];
const setTxt = (n, t) => { if (n && n.textContent !== t) n.textContent = t; };
const setAttr = (n, k, v) => { v = String(v); if (n && n.getAttribute(k) !== v) n.setAttribute(k, v); };
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#uPanel .rso button'); if (!b) return;
  const hit = b.classList.contains('rso-sw') ? '.seg[data-k="resale"] button[data-v="' + (RX().on ? 'off' : 'on') + '"]' : '.rsx-row .seg[data-k="' + b.dataset.k + '"] button[data-v="' + b.dataset.v + '"]';
  const t = document.querySelector('#uPanel ' + hit); if (t) t.click();
});
// Resell status: Not listed / Listed / Resold (upgrades.js RS_SET does it). DS3 only. Listed and Resold need resell to be open and a ticket that can be resold
const ST_OPT = [['none', 'Not listed'], ['on', 'Listed'], ['sold', 'Resold']];
const SOLD_HTML = '<div class="in-sw rsx-row rsx-sold" data-rsx="rsold"><span class="in-k">Resell status</span><div class="seg" role="group" aria-label="Resell status">' + ST_OPT.map(([v, l]) => '<button type="button" data-rsold="' + v + '">' + l + '</button>').join('') + '</div><small class="rsx-note"></small></div>';
function syncSold() {
  const el = document.querySelector('#uPanel .rsx-sold'); if (!el) return;
  const ls = U().rlist || [], v = !ls.length ? 'none' : ls.every(l => l.sold) ? 'sold' : 'on', off = !ls.length && !canSell();
  el.querySelectorAll('button').forEach(b => { const on = b.dataset.rsold === v, no = off && b.dataset.rsold !== 'none'; if (b.classList.contains('on') !== on) b.classList.toggle('on', on); setAttr(b, 'aria-pressed', on); if (b.disabled !== no) b.disabled = no; });
  setAttr(el, 'data-none', off ? 1 : 0); setTxt(el.querySelector('.rsx-note'), !off ? '' : RX().on && RX().t !== 'off' ? 'Set This ticket to Fine to use Listed and Resold.' : 'Open resell to use Listed and Resold.');
}
// Phone notifications (js/notify-ask.js): what Notify me does first
const NF_HTML = '<div class="in-sw rsx-row" data-rsx="notif"><span class="in-k">Phone notifications</span><div class="seg" role="group" aria-label="Phone notifications">' + [['ask', 'Not asked'], ['on', 'Allowed'], ['blocked', 'Blocked']].map(([v, l]) => '<button type="button" data-nfset="' + v + '">' + l + '</button>').join('') + '</div></div>';
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#uPanel [data-rsold]'); if (!b || !window.RS_SET) return; e.stopPropagation(); RS_SET(b.dataset.rsold); }, true);
let rbReset = false;
function syncPanel() {
  const rs = document.querySelector('#uPanel .seg[data-k="resale"]'); if (!rs) return;
  const row = rs.closest('.in-sw'); if (!row) return;
  if (!document.querySelector('#uPanel .rsx-row')) {
    row.insertAdjacentHTML('beforebegin', segHtml('rsol') + ORG_HTML + segHtml('rtype') + segHtml('rstage'));
    row.insertAdjacentHTML('afterend', segHtml('rlots') + segHtml('rwhy') + segHtml('rwho') + NF_HTML + SOLD_HTML);
    row.classList.add('rsx-res');
  }
  const u = U(), r = RX(), shown = row.style.display !== 'none' && !row.hidden;
  // the prototype's own This ticket switch (Can be resold) is replaced by the rwhy row: an old saved Can't be resold goes back
  // to Can be resold once, so the Resell button is never blocked by it
  if (u.rsBlock === 'yes' && !rbReset) { const b = document.querySelector('#uPanel .seg[data-k="rsBlock"] button[data-v="no"]'); if (b) { rbReset = true; b.click(); return; } }
  // resale open follows the event type where it decides; the hidden Resale switch is clicked so the prototype saves it
  const d = derivedOn(r);
  if (d !== null && r.on !== d) { const b = rs.querySelector('button[data-v="' + (d ? 'on' : 'off') + '"]'); if (b) { b.click(); return; } }
  const open = d === null ? r.on : d;
  // the Resale setup card
  const card = document.querySelector('#uPanel .rso');
  if (card) {
    setAttr(card, 'data-show', shown ? 1 : 0); setAttr(card, 'data-t', r.t); setAttr(card, 'data-stage', r.stage); setAttr(card, 'data-open', open ? 1 : 0);
    setAttr(card, 'data-sol', r.min ? 'min' : 'rec');   // Minimum effort: no Never (css/resale-setup.css)
    card.querySelectorAll('[data-k]').forEach(b => { const on = (b.dataset.k === 'rtype' ? r.t : r.stage) === b.dataset.v; b.classList.toggle('on', on); setAttr(b, 'aria-checked', on); });
    setAttr(card.querySelector('.rso-sw'), 'aria-checked', r.on);
    setTxt(card.querySelector('.rso-sub'), r.on ? 'Resellers can list tickets now' : 'Resellers can’t list tickets yet');
    const [st, sp] = ORG_ST(open, r.t); setTxt(card.querySelector('.rso-st b'), st); setTxt(card.querySelector('.rso-st small'), sp);
  }
  // only Solution and This ticket show (This ticket: not for Never, where it changes nothing); Event type and Primary sale stay hidden (the card clicks them)
  document.querySelectorAll('#uPanel .rsx-row').forEach(el => {
    const k = el.dataset.rsx, v = u[k] || DEF[k];
    if (k === 'notif') { el.classList.toggle('rsx-hide', !shown || DEMO || r.t === 'off'); const now = NOTIF.get(); el.querySelectorAll('button').forEach(b => { const on = b.dataset.nfset === now; if (b.classList.contains('on') !== on) b.classList.toggle('on', on); setAttr(b, 'aria-pressed', on); }); return; }
    if (k === 'rsold') { el.classList.toggle('rsx-hide', !shown || DEMO || document.body.dataset.design === 'existing'); return; }   // the demo has a real buyer
    el.classList.toggle('rsx-hide', !shown || !(k === 'rsol' || (k === 'rlots' && (r.min || document.body.dataset.design !== 'existing') && open && !DEMO) || (k === 'rwhy' && r.t !== 'off') || (k === 'rwho' && !r.min && r.t !== 'off' && r.why !== 'ev' && !DEMO && document.body.dataset.design !== 'existing')));
    el.querySelectorAll('button').forEach(b => { const on = b.dataset.v === v; if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } });
  });
  // the prototype's own Can be resold row: replaced by This ticket above
  document.querySelectorAll('#uPanel .seg[data-k="rsBlock"]').forEach(sg => { const r0 = sg.closest('.in-sw'); if (r0 && !r0.classList.contains('rsx-row')) r0.classList.add('rsx-hide'); });
  syncSold();
  // the prototype's Resale switch stays hidden: the card's Resale open switch clicks it
  row.classList.add('rsx-hide');
}

// ---------- Seller: the sheet the Resell button opens when the ticket can't be listed ----------
const BELL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.27 21a2 2 0 0 0 3.46 0"/><path d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/></svg>';
const sheet = (title, body, foot) => '<div class="drawer u-sheet u3-sheet"><div class="dh"><div><div class="h22">' + title + '</div></div>' + bi('close', 'sheetx') + '</div>'
  + '<div class="db u-sdb u3 u3-sheet__body">' + body + '</div><div class="u-foot u3 u3-sheet__foot">' + foot + '</div></div>';
const p = (t, top) => '<p class="u3-t-body u3-c2"' + (top ? ' style="margin-top:var(--sp-3)"' : '') + '>' + t + '</p>';
const ul = items => '<ul class="rs-why u3-t-body u3-c2">' + items.map(i => '<li>' + i + '</li>').join('') + '</ul>';
const btn = (kind, act, label, extra) => '<button class="u3-btn u3-btn--' + kind + ' u3-btn--l u3-btn--full" data-act="' + act + '"' + (extra || '') + '>' + label + '</button>';
// Orders bought on an event page live in one list shared with the Existing design (EBUY.orders, js/event-buy.js).
// ebBook turns one into a DS3 booking (marked New until it is opened in either design); ebSync adds the ones DS3 lacks
// and returns the Bookings index of order `no`. It runs at load and whenever the Existing design saves an order.
const ebBook = d => { const ev = RLISTS.EV[d.ev] || RLISTS.EV.elissa, tk = EBUY.tickets(d), types = [...new Set(tk.map(t => t.type))];
  const ga = !tk[0].seat;   // an event without seats
  const o = { order: d.no, seen: !!d.seen /* the New tag; isNew (set by UBOOK.add) is what lists it */, name: ev.name, img: '../existing/assets/' + ev.poster /* Bookings adds "assets/"; the poster sits in existing/assets */, date: ev.when, venue: ev.edp.place, tn: types.length === 1 ? types[0] : 'Tickets', bs: ga ? ev.pass || 'Standing ticket' : 'Seated ticket', inc: ga ? (ev.pass ? ['entry'] : ['entry', 'stand']) : ['entry', 'seat'] };
  o.tickets = tk.map((t, j) => ({ id: 'el' + d.no + '_' + j, num: 'WBK-26-' + d.no.slice(-5) + '-0' + (j + 1), tier: t.tone === 'r' || /VIP/.test(t.code) ? 'vip' : 'prem', tn: t.type, bt: t.type, bs: o.bs, inc: o.inc, kind: d.resale ? 'resale' : 'primary' /* bought from a fan: the app's resell tag */, seat: ga ? { blk: ev.pass ? t.type : 'GA1', row: '', seat: '' } : { blk: t.section, row: t.row, seat: t.seat }, ns: ga ? { gate: '1', date: ev.when.split(' · ')[0] } : undefined /* no seat: gate and admits instead (upgrades.js nsOf) */, paid: t.price, qr: 58000 + j, extras: [] }));
  return o; };
const EB_IDX = {};   // order no -> DS3 Bookings index
// the resell demo (?demo=resell): each phone has its own bookings (who: seller or buyer), apart from the prototype's own
const DEMO = QS.get('demo') === 'resell', WHO = DEMO ? (QS.get('who') === 'buyer' ? 'buyer' : 'seller') : '';
const ebSync = no => { if (!window.UBOOK || !window.EBUY || !window.RLISTS) return null;
  EBUY.orders().slice().reverse().forEach(d => { if ((d.who || '') === WHO && !(d.no in EB_IDX)) EB_IDX[d.no] = UBOOK.add(ebBook(d)); });
  return no != null ? EB_IDX[no] : null; };
window.addEventListener('storage', e => { if (window.EBUY && e.key === EBUY.OKEY) ebSync(); });   // shows on the next draw
const SELLER = 'Jayant S.';

// ---------- Resell demo, DS3 phones (resell-demo.html?design=ds3): the same journey as the Existing phones ----------
// Bookings show only this phone's bookings; a listing made in the DS3 Resell flow (U.rlist, upgrades.js) goes to the shared
// listings store, so the buyer sees it; a sale comes back as a Sold veil on the reseller's ticket.
// Buying tickets for the resale event (Elissa: its event page or a resale listing, S.e.zone 'el') ends on the Summary
// confirmation, on the main page as in the resell demo (where every purchase does). Other events follow the sidebar's
// Confirmation screen. Set only while it draws, so the prototype's saved choice stays.
function elSummary() {
  if (!window.SCREENS || !SCREENS.etdone) return;
  const done = SCREENS.etdone;
  SCREENS.etdone = function () { const u = window.__uCtx().U; if (!DEMO && !(S.e && S.e.zone === 'el')) return done.apply(this, arguments);
    const was = u.confv; u.confv = 'summary'; try { return done.apply(this, arguments); } finally { u.confv = was; } };
}
// Tickets page V2 (QR first, sidebar Tickets page): Send and Resell leave each ticket card for a More actions list below
// the cards, the same rows as the Cashless card page's More actions (js/app.js). One row each, for the whole booking;
// a row shows only when the cards offered that action. The cards also lose the price and the Ticket details row: the
// whole card opens the ticket's details sheet instead. Order and invoice (last row) opens the same order the details
// sheet's Order and invoice row opens, by tapping that row for the first ticket; tickets sent by a friend have no order.
const SEND_IC = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 21.7a.5.5 0 0 0 .9-.1L22 2.6a.5.5 0 0 0-.6-.6L2.4 8.6a.5.5 0 0 0-.1.9l7.9 3.2a2 2 0 0 1 1.1 1.1z"/><path d="m21.9 2.1-10.9 10.9"/></svg>';
function mt2More() {
  if (!window.SCREENS) return;
  const row = (act, icon, title, sub) => '<button class="li-row" style="width:100%" data-act="' + act + '"><div class="more-ic">' + icon + '</div><div class="rowtxt"><b>' + title + '</b><small style="font-size:12px;line-height:16px">' + sub + '</small></div>' + ic('chevR', 16) + '</button>';
  // resale can still open: the row says so, with Notify me / Alert on on the right (the same alert sheet). Never for this event: the row says so, with no button or arrow (nothing to wait for or to open). A gift, bought on resale
  // or under refund keep the plain row: waiting would not help, so its sheet says why
  const evOnly = ids => RX().min || (!noneSells() && !allBought(ids));   // nothing about the tickets themselves stops it
  const notYet = ids => { const r = RX(); return r.t !== 'off' && !r.on && evOnly(ids); }, never = () => RX().t === 'off';   // the event's own setting, so it goes before the tickets' reasons
  const infoRow = (sub, end) => '<div class="li-row rs-wait"><div class="more-ic">' + ic('tresale', 24) + '</div><div class="rowtxt"><b>Resell tickets</b><small style="font-size:12px;line-height:16px">' + sub + '</small></div>' + end + '</div>';
  const neverRow = () => infoRow('Resell isn’t available for this event', '');
  const waitRow = () => { const on = RX().alert; return infoRow('Resell isn’t open yet', '<button class="rll-notify' + (on ? ' on' : '') + '" data-act="rs_rownotify" aria-pressed="' + on + '">' + (on ? BELL_ON + 'Alert on' : BELL_OFF + 'Notify me') + '</button>'); };
  ['umt', 'uev'].forEach(k => { const f = SCREENS[k]; if (!f) return;
    SCREENS[k] = function () {
      const t = document.createElement('template'); t.innerHTML = f.apply(this, arguments);
      t.content.querySelectorAll('.mt2').forEach(m => {
        const acts = new Set([...m.querySelectorAll('.mt2-act [data-act]')].map(b => b.dataset.act));
        m.querySelectorAll('.mt2-act, .mt2-det, .mt2-pr').forEach(a => a.remove());   // the card keeps name, QR and seat; no price, no Ticket details row
        // ticket count: no dots under the cards; each card says which ticket it is (1/2, 2/2) in a pill at the band's end
        m.querySelectorAll('.mt2-pg').forEach(a => a.remove());
        const slides = [...m.querySelectorAll('.mt2-slide')], n = slides.length;
        // a listed ticket has its Listed tag, and Resell tickets below says how many are listed and opens the listing: no row under the ticket. The same once it is sold (the ticket says what you earned), so every card in the deck is the same height
        slides.forEach(sl => { const lc = sl.querySelector('.rs-lc'); if (!lc) return; const g = lc.closest('.tp-grp'); lc.remove(); if (g && g.children.length === 1) g.replaceWith(g.firstElementChild); });
        // Tap & Play cards bought with the tickets: their own section under the deck, all of the booking's cards at once, not a row under each ticket
        const cards = []; slides.forEach(sl => { const lc = sl.querySelector('.tps-lc'); if (!lc) return; const g = lc.closest('.tp-grp'); lc.remove();
          if (!cards.some(c => c.n === lc.dataset.last4)) { const pk = lc.querySelector('.tp-pk'); cards.push({ n: lc.dataset.last4, say: lc.getAttribute('aria-label').replace('linked to this ticket', 'bought with your tickets'), pk: pk ? pk.innerHTML : 'View card' }); }
          if (g && g.children.length === 1) g.replaceWith(g.firstElementChild); else { const w = g && g.querySelector('.tp-lc'); if (w) w.classList.add('tp-lc-first'); } });
        if (n > 1) slides.forEach((sl, i) => { const b = sl.querySelector('.tp-band'); if (b) b.insertAdjacentHTML('beforeend', '<span class="tag l u-pill mute mt2-n" aria-label="Ticket ' + (i + 1) + ' of ' + n + '">' + (i + 1) + '/' + n + '</span>'); });
        m.querySelectorAll('.mt2-slide').forEach(sl => { const c = sl.querySelector('.mt2-card'); if (!c || c.closest('.tp-rep')) return;
          c.setAttribute('role', 'button'); c.tabIndex = 0; c.dataset.act = 'u_qr'; c.dataset.id = sl.dataset.id;
          c.setAttribute('aria-label', (c.getAttribute('aria-label') || 'Ticket') + '. View ticket details'); });
        const car = m.querySelector('.mt2-car'); if (n > 1 && car && window.TicketDeck) TicketDeck.setup(car);   // 2 or more: a deck of playing cards (js/ticket-deck.js)
        const first = m.querySelector('.mt2-slide'), sent = window.__uCtx && window.__uCtx().evFrom;
        const rows = [acts.has('u_send') && row('u_send', SEND_IC, 'Send tickets', 'Give tickets to friends or family'),
          acts.has('u_resell') && (notYet(slides.map(sl => sl.dataset.id)) ? waitRow() : never() ? neverRow() : row('u_resell', ic('tresale', 24), 'Resell tickets', (window.RS_LINE && RS_LINE(slides.map(sl => sl.dataset.id))) || 'List tickets you can’t use')),
          first && !sent && row('rs_ordinv" data-id="' + first.dataset.id, ic('doc', 24), 'Order and invoice', 'See your order and download the invoice')].filter(Boolean);
        if (rows.length) m.insertAdjacentHTML('afterend', '<div class="sec-blk mt2-more"><div class="h18" style="margin-bottom:16px">More actions</div><div class="moreacts">' + rows.join('<div class="divider"></div>') + '</div></div>');
        // the same card tiles and sideways row as Profile > Tap & Play cards (js/app.js cardTile, .pcards / .ptile): swipe for the next, tap to open the card
        const tile = x => { const c = (S.cards || []).find(k => k.last4 === x.n), z = c ? c.zone : 0;
          return '<button class="ptile" data-act="u_mycard" data-last4="' + x.n + '" aria-label="' + x.say + '"><div class="card big pcard2' + (ZONE_ART[z] ? ' art' : '') + '"><img src="' + zoneArt(z) + '" alt=""><div class="cover"><div class="nm">' + (c ? c.name : '') + '</div><div class="num">' + (c ? frontOf(c) + ' ' : '•••• ') + x.n + '</div></div></div><div class="pbal"><span>' + x.pk + '</span>' + ic('chevR', 16) + '</div></button>'; };
        if (cards.length) m.insertAdjacentHTML('afterend', '<div class="sec-blk mt2-cards"><div class="h18">Tap &amp; Play ' + (cards.length === 1 ? 'card' : 'cards<i class="ub-ct">' + cards.length + '</i>') + '</div><div class="pcards" role="group" aria-label="Tap and Play cards">' + cards.map(tile).join('') + '</div></div>');   // after More actions is in, so it lands above it
      });
      return t.innerHTML;
    };
  });
  // Order and invoice: straight to the order. The ticket sheet knows which order it is (its .uq-sum row), so it is only read here, never shown
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-act="rs_ordinv"]'); if (!b) return;
    e.stopPropagation(); e.preventDefault();
    const U = window.__uCtx().U, was = U.qrSel, t = document.createElement('template'); U.qrSel = b.dataset.id; t.innerHTML = SHEETS.uqr(); U.qrSel = was;
    const o = t.content.querySelector('.uq-sum[data-act]'); if (o) venueIntercept(o.dataset.act, o); }, true);
}
let demoSold = () => ({});   // the demo's own sales, by ticket id (demoDs3)
// The seller never sees who bought a ticket, only what they earned.
// Sold tickets, after each draw (the two-phone demo's buyer, or the sidebar's Resell status switch): the "Listed for resale" row under the ticket becomes "Sold on resale" (added there when the row is gone after a
// reload), the Listed tag reads Sold, and Send tickets goes once every ticket in the booking is sold
const soldView = () => { const cards = [...document.querySelectorAll('#screen .tp-card[data-id]')]; if (!cards.length) { document.body.classList.remove('rs-allsold'); return; }
  const s = Object.assign(window.RS_SOLDMAP ? RS_SOLDMAP() : {}, demoSold()), fmt = v => sar(v.toLocaleString('en', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }));
  // a listing's tickets sit in one .tp-grp with their row; an unlisted ticket (after a reload) is a card on its own
  const groups = new Map(); cards.filter(c => s[c.dataset.id]).forEach(c => { const k = c.closest('.tp-grp') || 'loose'; groups.set(k, (groups.get(k) || []).concat(c)); });
  groups.forEach((sold, g) => {
    if (g !== 'loose' && g.querySelector('.rs-lc-sold')) return;
    // a sold ticket is no longer the reseller's: no QR (the button goes, and the card no longer opens it)
    sold.forEach(c => { c.classList.add('rs-sold'); c.querySelectorAll('.tp-qr').forEach(q => q.remove()); ['data-act', 'role', 'tabindex'].forEach(k => c.removeAttribute(k)); c.setAttribute('aria-label', c.getAttribute('aria-label').replace(/\. Show QR$/, '. Sold on resell')); const tag = '<span class="tag l u-pill rs-soldtag">Sold</span>', tg = c.querySelector('.tp-tags');
      if (!tg) c.querySelector('.tp-no, .mt2-n, .mt2-pr').insertAdjacentHTML('beforebegin', '<span class="tp-tags">' + tag + '</span>'); else tg.innerHTML = tag; });
    // tickets page V2: no row under the ticket (mt2More); the ticket itself says it, in the QR's place and at its size, so the deck keeps one height
    if (sold[0].closest('.mt2')) { sold.forEach(c => { const q = c.querySelector('.mt2-qrbox'), x = s[c.dataset.id]; if (!q || q.classList.contains('rs-soldbox')) return;
      q.classList.add('rs-soldbox'); q.removeAttribute('role'); q.removeAttribute('aria-label');
      q.innerHTML = '<span class="rs-soldbox-ic" aria-hidden="true">' + ic('check', 32) + '</span><small>Sold on resell</small><b>You earned ' + fmt(x.each) + '</b><p>Will be added to your SAR&nbsp;wallet 3 days after the event</p>'; }); return; }
    const x = s[sold[0].dataset.id], row = '<span class="sm-tile uc-art tp-lc-ic rs-lc-ic" aria-hidden="true">' + ic('check', 20) + '</span><span class="tp-lc-tx"><b>Sold on resell</b><small>You earned ' + fmt(Math.round(x.each * sold.length * 100) / 100) + '</small></span>';
    let lc = g !== 'loose' ? g.querySelector('.tp-lc') : null;
    // no row (the listing isn't in this phone's memory): group the card with a new row, as a listed ticket is
    if (!lc) { const last = sold[sold.length - 1], grp = last.closest('.tp-grp') || (() => { const d = document.createElement('div'); d.className = 'tp-grp'; d.dataset.tier = last.dataset.tier || ''; last.before(d); sold.forEach(c => d.appendChild(c)); return d; })();
      grp.insertAdjacentHTML('beforeend', '<div class="tp-lc"></div>'); lc = grp.lastElementChild; }
    lc.className = 'tp-lc tp-lc-first rs-lc rs-lc-sold'; ['role', 'tabindex', 'data-act', 'data-id'].forEach(k => lc.removeAttribute(k));
    lc.setAttribute('aria-label', 'Sold on resell. You earned ' + Math.round(x.each * sold.length * 100) / 100 + ' riyals'); lc.innerHTML = row; });
  // nothing left to send (css/resale-setup.css)
  const all = cards.every(c => s[c.dataset.id]); document.body.classList.toggle('rs-allsold', all);
  document.querySelectorAll('.u-sendbar').forEach(b => { if (all) { b.style.setProperty('display', 'none', 'important'); b.dataset.rsSold = '1'; } else if (b.dataset.rsSold) { b.style.removeProperty('display'); delete b.dataset.rsSold; } }); };
function demoDs3() {
  if (!DEMO || !window.SCREENS || !window.UBOOK) return;
  const MULT = { same: 1, x125: 1.25, x15: 1.5 };
  const mine = () => Object.values(EB_IDX);   // this phone's DS3 bookings
  // Bookings: the page as the app draws it, keeping only this phone's bookings (empty state when there are none)
  const ubook = SCREENS.ubook;
  SCREENS.ubook = function () {
    ebSync();
    const t = document.createElement('template'); t.innerHTML = ubook.apply(this, arguments);
    const b = t.content.querySelector('.ub-body'); if (!b) return t.innerHTML;
    b.querySelectorAll('.ub-ev').forEach(c => { if (!(c.dataset.act === 'u_ev' && mine().includes(+c.dataset.i))) c.remove(); });
    const n = b.querySelectorAll('.ub-ev').length;
    b.querySelectorAll('.ub-gh').forEach(g => { if (!n) g.remove(); else g.innerHTML = g.innerHTML.replace(/\d+ bookings?/, n === 1 ? '1 booking' : n + ' bookings'); });
    b.querySelectorAll('.ub-empty').forEach(x => x.remove());
    // no bookings: the library's illustrated empty state (wallet-empty, .w2-empty) with a ticket and a way to find events
    if (!n) b.querySelector('.ub-tabs').insertAdjacentHTML('afterend', '<div class="w2-empty ub-empty ub-none"><span class="ub-none-ic" aria-hidden="true"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1V10a2 2 0 0 0 0 4v2.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V14a2 2 0 0 0 0-4z"/><path d="M9 7v2M9 11v2M9 15v2"/></svg></span><b>No bookings yet</b><p>Tickets you buy will show up here.</p><button class="u3-btn u3-btn--tertiary u3-btn--m" data-act="rs_explore">Explore events</button></div>');
    return t.innerHTML;
  };
  // Resell tickets flow: a booking's bar offers Resell (secondary, left) next to Send tickets (primary, pink), as the main booking's bar does (upgrades.js sendBar)
  const RS_IC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-15-6.7L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15 6.7L21 16"/><path d="M21 21v-5h-5"/></svg>';
  const sendBar2 = () => { if (document.body.dataset.sub !== 'resell') return; document.querySelectorAll('#screen .dock.u-sendbar').forEach(bar => {
    const send = bar.querySelector('[data-act="u_send"]'); if (!send) return;
    if (!bar.querySelector('[data-act="u_resell"]')) { send.insertAdjacentHTML('beforebegin', '<button class="btn sec u-send" data-act="u_resell">Resell tickets ' + RS_IC + '</button>'); bar.classList.add('u-sendbar--two'); }
    send.classList.add('rs-sendpri'); }); };
  const d00 = window.draw; window.draw = function () { const r = d00.apply(this, arguments); try { sendBar2(); } catch (e) {} try { document.querySelectorAll('#screen .tp-card .tp-tags .tag').forEach(t => { if (t.textContent === 'Resell') t.textContent = 'Bought on resell'; }); } catch (e) {} return r; };   // the buyer's resell tickets
  if (WHO !== 'seller') return;
  // a DS3 ticket id (ebBook: el<order>_<n>) -> its order and ticket
  const ticketOf = id => { const m = /^el(.+)_(\d+)$/.exec(id); if (!m) return null; const o = EBUY.orders().find(x => x.no === m[1]); return o ? { o, t: EBUY.tickets(o)[+m[2]] } : null; };
  const U = window.__uCtx().U;
  // the listing flow finished (U.rlist grew) or a listing was removed: bring the shared store in line
  const syncListings = () => {
    let m = RLISTS.market(), changed = false;
    (U.rlist || []).forEach(l => { if (l.mk && m.some(x => x.id === l.mk)) return; const got = l.ids.map(ticketOf).filter(Boolean); if (!got.length || l.mk) return;
      const evId = RLISTS.EV[got[0].o.ev] ? got[0].o.ev : 'elissa', ev = RLISTS.EV[evId], t0 = got[0].t, z = ev.zones.find(z => z[2].toLowerCase() === String(t0.type).toLowerCase()) || ev.zones[0];
      const each = Math.round(t0.price * (MULT[l.p] || 1) * 100) / 100, seats = got.map(g => g.t.seat).sort((a, b) => a - b);
      const x = RLISTS.list({ tk: got.map(g => ({ id: g.t.id, type: g.t.type, code: g.t.code, section: g.t.section, row: g.t.row, seat: g.t.seat, price: each })), ev: evId, code: z[0], zone: z[1], label: t0.type,
        section: 'Section ' + String(t0.type).toUpperCase(), n: got.length, each, price: Math.round(each * got.length * 100) / 100,
        where: !t0.seat ? '' : 'Block ' + t0.section + ', Row ' + t0.row + ', ' + (seats.length === 1 ? 'Seat ' + seats[0] : 'Seats ' + seats.join(', ')), seller: SELLER, book: got[0].o.no, ds3: 1 });   // ds3: made here, so only these follow U.rlist
      l.mk = x.id; changed = true; m = RLISTS.market(); });
    // removed in the app (Remove listing): off the store too, unless it already sold. Listings made in the Existing design (no ds3) are theirs to keep
    const live = (U.rlist || []).map(l => l.mk).filter(Boolean), keep = m.filter(x => !x.ds3 || x.seller !== SELLER || x.sold || !x.on || live.includes(x.id) || !(x.book in EB_IDX));
    if (keep.length !== m.length) { try { localStorage.setItem(RLISTS.MKEY, JSON.stringify(keep)); } catch (e) {} }
    return changed;
  };
  // sold tickets, by seat and row in the listing's order (holds after a reload, as existing/js/resell.js withListings does)
  demoSold = () => { const s = {}; RLISTS.market().filter(x => x.seller === SELLER && x.sold).forEach(x => { const o = EBUY.orders().find(y => y.no === x.book); if (!o) return;
    EBUY.tickets(o).forEach((t, j) => { if ((x.tk || []).some(k => k.id && !t.seat ? k.id === t.id : String(k.seat) === String(t.seat) && String(k.row) === String(t.row))) s['el' + o.no + '_' + j] = x; }); }); return s; };
  const d0 = window.draw;
  window.draw = function () { const r = d0.apply(this, arguments); try { if (syncListings() && typeof save === 'function') save(); } catch (e) { console.warn('resell demo listings', e); } try { soldView(); } catch (e) { console.warn('resell demo sold', e); } return r; };
  window.addEventListener('storage', e => { if (e.key === RLISTS.MKEY && ['rsl', 'uev', 'ubook', 'uxtk'].includes(S.screen)) draw(); });
}
setTimeout(ebSync, 0);   // after upgrades.js has made UBOOK

// "Your alert is on": the sheet every resale Notify me opens, seller and buyer (the Existing design has the same one, existing/js/resell.js
// alertSheet). Built on the centred confirm sheet (.u-confirm). X or a tap outside closes it. Just turned on (S.bellNew): a white Okay. Opened again from Alert on: Turn off alert.
// S.bell: 'sell' (seller, U.resellAlert), 'org' (buyer, tell me if resale opens, U.buyerAlert), 'listed' (buyer, nothing listed yet, S.rlAlert), 'tn' (Tribute Night, S.e.notify)
const IF_ORG = 'if the organiser opens resell';
const bellWhen = k => k === 'listed' ? 'when tickets are listed' : k === 'sell' && (RX().min || RX().t === 'def') ? 'when resell opens' : RX().min ? 'if resell opens' : IF_ORG;
const alertSheet = k => '<div class="drawer u-sheet u-confirm rs-bellsh" role="dialog" aria-labelledby="uSheetT">' + bi('close', 'sheetx') + '<div class="db u-cf"><span class="u-cf-ic" aria-hidden="true">' + (window.BELL_ON || '') + '</span><div class="u-cf-t" id="uSheetT">Your alert is on</div>'
  + '<p class="u-cf-p">We’ll tell you ' + bellWhen(k) + '. ' + (k === 'sell' ? 'Then you can list your ticket for resell.' : 'Then you can buy a resell ticket.') + '</p></div>'
  + '<div class="u-cf-b">' + (S.bellNew ? '<button class="btn" data-act="sheetx">Okay</button>' : '<button class="btn sec" data-act="rs_belloff" data-k="' + k + '">' + window.BELL_X + 'Turn off alert</button>') + '</div></div>';
// saved with the prototype's settings, so it is still on when they come back (both designs read it)
const saveAlert = (key, on) => { U()[key] = on; let c = {}; try { c = JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}; } catch (e) {} c[key] = on; try { localStorage.setItem('wbk.tu.v1', JSON.stringify(c)); } catch (e) {} };
const setBuyer = on => saveAlert('buyerAlert', on);
// was: the alert was already on before this tap
const openOver = sh => { const sc = document.querySelector('#screen .ebk, #screen .rll, #screen .body'), y = sc ? sc.scrollTop : 0; S.sheet = sh; draw(); const n = document.querySelector('#screen .ebk, #screen .rll, #screen .body'); if (n) n.scrollTop = y; };   // the page stays where it was
const openBell = (k, was) => { S.bellNew = !was; S.bell = k; openOver('rsbell'); };
// Notify me while the phone's notifications are off (js/notify-ask.js): this sheet comes first, and no alert is saved until they are on.
// Then the tapped Notify me (S.nfAct) runs again and "Your alert is on" shows
const NF_K = a => ({ u_resellnotify: 'sell', rs_rownotify: 'sell', enotify: 'tn', eb_alert: 'org', rl_alert: EBUY.openFor(S.rlId) ? 'listed' : 'org' })[a];
const nfHas = a => a === 'enotify' ? !!(S.e && S.e.notify) : a === 'eb_alert' ? !!(S.eb && S.eb.alert) : a === 'rl_alert' ? (EBUY.openFor(S.rlId) ? !!S.rlAlert : !!U().buyerAlert) : !!RX().alert;   // already on: its sheet opens as before
const notifSheet = () => { const c = NOTIF.copy(bellWhen(NF_K(S.nfAct))); return '<div class="drawer u-sheet u-confirm rs-bellsh rs-nfsh" role="dialog" aria-labelledby="uSheetT">' + bi('close', 'sheetx') + '<div class="db u-cf"><span class="u-cf-ic" aria-hidden="true">' + window.BELL_X + '</span><div class="u-cf-t" id="uSheetT">' + c.t + '</div>'
  + '<p class="u-cf-p">' + c.p + '</p></div><div class="u-cf-b"><button class="btn" data-act="rs_nfgo">' + c.go + '</button><button class="btn sec" data-act="sheetx">Not now</button></div></div>'; };
// Sidebar: Phone notifications. Not allowed any more = the alerts go off too, so Notify me can be tried again
const clearAlerts = () => { ['resellAlert', 'buyerAlert'].forEach(k => U()[k] && saveAlert(k, false)); S.rlAlert = false; if (S.eb) S.eb.alert = false; if (S.e) S.e.notify = false; if (['rsbell', 'rsnotif'].includes(S.sheet)) S.sheet = null; };
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#uPanel [data-nfset]'); if (!b) return; e.stopPropagation(); NOTIF.set(b.dataset.nfset); if (!NOTIF.on()) clearAlerts(); syncPanel(); openOver(S.sheet); }, true);
const BOUGHT_WHY = ['It was a gift from the organiser', 'You asked for a refund', 'This ticket type can’t be resold'];
// Were these tickets bought on resale (a booking made on the Resell lists, d.resale)? The tapped ticket, else the open booking's tickets
const allBought = ids => { const nos = ids.map(id => (/^el(.+)_\d+$/.exec(id) || [])[1]).filter(Boolean), os = window.EBUY ? EBUY.orders() : [];
  return !!nos.length && nos.length === ids.length && nos.every(no => (os.find(o => o.no === no) || {}).resale); };
const boughtOnResale = el => allBought(el && el.dataset && el.dataset.id ? [el.dataset.id] : [...document.querySelectorAll('#screen .tp-card[data-id]')].map(c => c.dataset.id));
function resellSheet() {
  const r = RX();
  // Minimum effort: one sheet for every ticket that can't be resold (the Existing design shows the same, existing/js/resell.js V.rclosed)
  // Minimum effort, resell off: nobody can list yet, so it only says that (the app doesn't know the ticket's own reason)
  const why = r.min && !r.on ? 'ev' : window.RS_WHY || (noneSells() ? r.why : 'ev');   // RS_WHY: this ticket really was bought on resale (u_resell)
  const got = btn('primary', 'sheetx', 'Got it');
  if (r.t === 'off') return sheet('Resell isn’t available', p('The organiser doesn’t allow resell for this event. Your ticket is still valid.'), got);
  if (r.min && why !== 'ev') return sheet('This ticket can’t be resold', '<div class="rs-bought">' + p('This can happen when:') + ul(BOUGHT_WHY) + p('Your ticket is still valid for entry.', 1) + '</div>', btn('primary', 'sheetx', 'Back'));
  if (why === 'gift') return sheet('This ticket can’t be resold', p('It was a gift from the organiser, and gifts can’t be resold. Your ticket is still valid.'), got);
  if (why === 'resale') return sheet('This ticket can’t be resold', p('You bought it on resell, and the organiser doesn’t allow it to be resold again. Your ticket is still valid.'), got);
  if (why === 'refund') return sheet('Your refund is in progress', p('You can’t resell this ticket while your refund request is open.'), btn('primary', 'rsx_refund', 'View refund') + btn('tertiary', 'sheetx', 'Got it'));
  if (r.alert) return alertSheet('sell');   // Notify me was tapped: this sheet turns into "Your alert is on"
  return sheet('Resell isn’t open yet', p(r.min ? 'You can’t list tickets for this event yet. Your ticket is still valid.' : r.t === 'def' ? 'Resell opens when more tickets for this event sell. Your ticket is still valid.' : 'The organiser hasn’t opened resell for this event. Your ticket is still valid.') + p('Get an alert when resell opens.', 1),
    btn('cta al-cta', 'u_resellnotify', BELL + 'Notify me', ' style="gap:var(--sp-2)" aria-pressed="false"') + btn('tertiary', 'sheetx', 'Not now')).replace('u3-sheet"', 'u3-sheet rs-asksh"');
}

function init() {
  fromUrl();
  // "Reset prototype": tickets bought on this page's event pages go too, so Bookings starts without them (an Elissa
  // booking shows only once its tickets are bought). The page reloads so the bookings made from them go as well.
  const rsReset = document.getElementById('reset');
  if (rsReset && !DEMO) rsReset.addEventListener('click', () => { NOTIF.reset(); syncPanel(); if (!window.EBUY) return;
    const all = EBUY.orders(), keep = all.filter(d => (d.who || '') !== WHO); if (keep.length === all.length) return;
    try { localStorage.setItem(EBUY.OKEY, JSON.stringify(keep)); } catch (e) {} setTimeout(() => location.reload(), 0); });
  // Resell tab page in DS3 (same content as existing/js/resell.js V.resales; Figma Resell tickets 9112:13032)
  const RA = 'existing/assets/resell/', EA = 'existing/assets/';
  const listCard = (img, name, cat, n, total, st) => '<div class="rsl-card"><div class="rsl-ch"><img class="rsl-th" src="' + img + '" alt=""><span><b>' + name + '</b><small>' + cat + '</small></span></div>'
    + '<div class="rsl-cf"><span>' + (n === 1 ? '1 ticket' : n + ' tickets') + '<i>·</i>' + total + ' SAR</span>' + (st === 'Sold' ? '<em class="sold">' + ic('check', 14) + 'Sold</em>' : '<em>On Sale</em>') + '</div></div>';
  // resell demo: the reseller's listings come from the shared listings store (as existing/js/resell.js demoCards); a card opens its booking
  const demoCards = () => RLISTS.market().filter(x => x.seller === SELLER && (x.on || x.sold)).map(x => { const ev = RLISTS.EV[x.ev] || RLISTS.EV.elissa;
    return '<button class="rsl-cardb" data-act="rs_demobk" data-no="' + x.book + '">' + listCard(EA + ev.poster, ev.name, ev.cat || 'Music', x.n, Math.round(x.price), x.sold ? 'Sold' : 'On Sale') + '</button>'; });
  const evOpen = () => !window.EBUY || EBUY.resale() === 'open';
  // the whole card opens that event's Resell lists (SCREENS.rll)
  const buyCard = (id, img, type, when, name) => '<button class="rsl-buy" data-act="rl_open" data-id="' + id + '"><span class="rsl-media"><img src="' + img + '" alt=""></span>'
    + '<span class="rsl-bc"><small>' + type + '<i>·</i>' + when + '</small><b>' + name + '</b><small>Riyadh, Saudi Arabia</small></span></button>';
  const chip = (l, dd) => '<button class="rsl-chip' + (dd ? ' dd' : '') + '" data-act="tabtoast" data-m="' + l + ' filter">' + l + (dd ? '<img src="' + RA + 'chip-down.svg" width="14" height="14" alt="">' : '') + '</button>';
  // events with tickets on resale; the filter chips and the results / sort line show only when more than 10 are listed
  const BUY = [['elissa', 'elissa.jpg', 'Music', 'Thu 17 Dec · 10:00 PM', 'Elissa & Wael Jassar Concert'], ['tribute', 'tribute.png', 'Music', 'Sun 20 Dec · 9:00 PM', 'Chris Brown & Usher Tribute Night'], ['sixkings', 'sixkings.jpg', 'Sport', 'Sun 27 Dec · 7:30 PM', 'Six Kings Slam RS2026/2027']];
  SCREENS.rsl = function () {
    const mine = DEMO ? [] : ((window.__uCtx && window.__uCtx().U.tickets) || []).filter(t => t && t.listed), dc = DEMO && WHO === 'seller' ? demoCards() : [];
    return '<div class="rsl-sb" aria-hidden="true"></div><div class="body rsl"><div class="rsl-hero" aria-hidden="true"><i class="rsl-spin"></i><img class="rsl-hand l" src="' + RA + 'hand-ticket.png" alt="" draggable="false"><img class="rsl-hand r" src="' + RA + 'hand-money.png" alt="" draggable="false"></div>'
      + '<div class="rsl-intro"><h1>Explore tickets listed for sale by other customers</h1><p><img src="' + RA + 'shield.svg" width="16" height="16" alt="">100% secured and covered by webook.com</p></div>'
      + '<div class="rsl-page"><section class="rsl-sec"><h2>Your listings</h2>'
      // empty until the user lists tickets; then their listing, after a sample earlier one. New list opens Bookings to pick the tickets.
      + (dc.length ? '<div class="rsl-row">' + dc.join('') + '</div>' : !mine.length ? '<div class="rsl-empty"><p>You don\'t have any resell lists</p><button class="pill sm" data-act="u_bookings">' + ic('plus', 16) + 'New list</button></div>'
        : '<div class="rsl-row">' + listCard('assets/event-2-dec.png', 'Chris Brown & Usher Tribute Night', 'Music', mine.length, Math.round(mine.reduce((a, t) => a + +t.listed, 0))) + listCard(RA + 'list-thumb.png', 'Juventus vs AC Milan -EA SPORTS FC SUPERCUP', 'Sport', 3, 400) + '</div>'
        + '<button class="rsl-all" data-act="tabtoast" data-m="All your listings">See All<img src="' + RA + 'chev-right.svg" width="20" height="20" alt=""></button>')
      + '</section><hr class="rsl-hr">'
      + '<section class="rsl-sec"><h2>Buy tickets<small>Securely book tickets listed by others</small></h2>' + (BUY.length > 10 ? '<div class="rsl-chips">' + chip('Anywhere', 1) + '<i class="rsl-vr"></i>' + chip('Category') + chip('Dates') + chip('Price') + '</div>'
      + '<p class="rsl-res">1,300+ results sorted by <button data-act="tabtoast" data-m="Sort options">Most popular<img src="' + RA + 'sort-down.svg" width="20" height="20" alt=""></button></p>' : '')
      // resell demo: the Elissa card shows once resale is open and the reseller has listed
      + '<div class="rsl-list">' + (EBUY.newPick() && !BUY.some(b => SPICK.lots(b[0]).length) ? '<p class="rsl-nothing">No tickets listed right now.</p>' : '') + BUY.filter(b => EBUY.newPick() ? SPICK.lots(b[0]).length : !DEMO || b[0] !== 'elissa' || (evOpen() && RLISTS.rowsOf('elissa').length)).map(b => buyCard(b[0], EA + b[1], b[2], b[3], b[4])).join('') + '</div></section></div></div>'
      + TABBAR('Resell');   // js/tabbar.js
  };
  // Resell lists for one event (markup shared with the existing design: js/resale-lists.js)
  SCREENS.rll = function () {
    const ev = RLISTS.EV[S.rlId] || RLISTS.EV.tribute;
    return RLISTS.html({ closed: DEMO && S.rlId === 'elissa' && S.rlBuy == null && !evOpen() ? RX().t : '', alert: EBUY.openFor(S.rlId) ? S.rlAlert : !!U().buyerAlert, id: S.rlId, tab: S.rlTab || 'detail', more: S.rlMore, buy: S.rlBuy, terms: S.rlTerms, termsErr: S.rlTermsErr, method: S.rlPay, edp: S.rlEdp && { about: S.rlAbout, faq: S.rlFaq }, eb: S.rlEdp && S.eb }, { a: 'data-act', scroll: 'body', A: EA, R: 'assets/', back: 'rl_back', logos: PAYLOGOS, tint: RLISTS.color(EA + ev.poster),
      sar: n => sar(n), pay: PAYLOGOS.map(p => '<span class="pl">' + p + '</span>').join('') });
  };
  SHEETS.uresell = resellSheet;
  SHEETS.rsbell = () => alertSheet(S.bell);
  SHEETS.rsnotif = notifSheet;
  elSummary(); mt2More();
  { const d = window.draw; window.draw = function () { const r = d.apply(this, arguments); try { soldView(); } catch (e) { console.warn('sold tickets', e); } try { syncSold(); } catch (e) {} return r; }; }
  setTimeout(demoDs3, 0);   // after ebSync has run
  // Resell demo: when the organiser opens resale, the phone locks and shows a webook push and an email (the iOS lock screen
  // of the other flows: .vno.fnl, .fnt). Reseller: list your tickets; buyer: find tickets. A tap opens the app there.
  const LOCK_WHO = QS.get('who') === 'buyer' ? 'buyer' : 'seller';
  const MAIL = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>';
  // the buyer hears about the reseller's newest listing (not about resale opening): how many, which type, the price they pay
  const newest = () => { const x = RLISTS.market().find(y => y.on); if (!x) return null;
    const pay = RLISTS.cost(x.price).total, txt = pay.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), money = typeof sar === 'function' ? sar(txt) : txt + ' SAR';
    return { ev: x.ev, tix: (x.n === 1 ? '1 ' + x.label + ' ticket' : x.n + ' ' + x.label + ' tickets'), money }; };
  const lockEv = l => (l && RLISTS.EV[l.ev]) || RLISTS.EV.elissa;   // the event the notification is about: the one just listed, else the organiser's (Elissa)
  SCREENS.rsopen = function () {
    const buyer = LOCK_WHO === 'buyer', l = buyer && newest(), ev = lockEv(l).name;
    const push = buyer ? (l ? l.tix : 'Tickets') + ' for ' + ev + ' just went on resell.' : 'Resell is open for ' + ev + '. List the tickets you can’t use.';
    const mail = buyer ? 'webook.com: New resell tickets for ' + ev + '.' : 'webook.com: Resell is open. You can now list your ' + ev + ' tickets.';
    const date = typeof rDate === 'function' ? rDate() : 'Thursday, December 17', time = typeof nowClock === 'function' ? nowClock() : '9:41';
    return '<div class="vno fnl rs-lock"><img class="vl-lock" src="assets/lock-icon.png" alt="Locked"><div class="vl-date">' + date + '</div><div class="vl-time">' + time + '</div><div class="fnts">'
      + '<button class="fnt" data-act="rs_lockopen"><span class="vl-ic">WBK</span><span class="vl-tx"><b>webook.com</b><small>' + push + '</small></span><em>now</em></button>'
      + '<button class="fnt" data-act="rs_lockmail"><span class="rapp mail">' + MAIL + '</span><span class="vl-tx"><b>Mail</b><small>' + mail + '</small></span><em>now</em></button>'
      + '</div><p class="rs-lock-hint">Tap a notification to open it</p></div>';
  };
  // the email behind the Mail notification (the DS3 email layout of the other flows: .u3-mail, light mode). Inbox goes back to the lock screen
  SCREENS.rsopenmail = function () {
    const buyer = LOCK_WHO === 'buyer', l = buyer && newest(), E = lockEv(l), ev = E.name;
    const [t, p, cta, note] = buyer
      ? ['New resell tickets for ' + ev, 'A fan listed ' + (l ? l.tix + ' for ' + l.money + ' in total, fees included' : 'tickets') + '. The price is capped by the organiser.', 'See tickets', 'Tickets are sold first come, first served.']
      : ['Resell is open for your event', 'You can now list the ' + ev + ' tickets you can’t use. Buyers see them on the Resell tab.', 'View my tickets', 'You get paid when your tickets sell. Unsold tickets stay yours.'];
    const back = typeof wi === 'function' ? wi('chevron-left', 24) : '‹';
    return '<div class="u3 u3-mail"><div class="u3-mail__bar"><button class="u3-mail__back" data-act="rs_mailback">' + back + '<span>Inbox</span></button></div><div class="u3-mail__scroll">'
      + '<div class="u3-mail__head"><p class="u3-t-title-body u3-c1">' + t + '</p><div class="u3-mail__from"><img src="assets/app-icon.png" alt="" width="40" height="40"><div><b class="u3-t-body-bold u3-c1">webook</b><span class="u3-t-body-s u3-c2">To: you</span></div><span class="u3-t-body-s u3-c2">now</span></div></div>'
      + '<div class="u3-mail__body"><img class="u3-mail__poster" src="existing/assets/' + E.poster + '" alt="' + ev + '"><h1 class="u3-t-title-m u3-c1">' + t + '</h1>'
      + '<p class="u3-t-body u3-c1">' + p + '</p><p class="u3-t-body-s u3-c2">' + ev + ' · ' + E.when + ' · ' + E.venue + '</p>'
      + '<button class="u3-btn u3-btn--primary u3-btn--l u3-btn--full" data-act="rs_lockopen">' + cta + '</button>'
      + '<div class="u3-mail__foot"><p class="u3-t-body-s u3-c2">' + note + '</p><p class="u3-t-body-s u3-c2">' + (buyer ? 'You get this email because you follow resell for this event.' : 'You get this email because you have tickets for this event.') + '</p></div></div></div></div>';
  };
  // the reseller's newest Elissa booking, open on its tickets (DS3); none yet: Bookings stays open
  window.RS_OPENBOOK = () => { const o = DEMO && window.EBUY && EBUY.orders().find(d => d.ev === 'elissa' && (d.who || '') === WHO); const i = o ? ebSync(o.no) : null; if (i != null) UBOOK.open(i); };
  window.RSLOCK = () => { if (window.WBK_HOME) window.WBK_HOME(); setTimeout(() => { S.stack = []; S.sheet = null; S.screen = 'rsopen'; draw(); }, 150); };
  const prev = window.venueIntercept;
  // Resell lists are on the new seat selection (js/seat-pick.js), so everything that opened the Resell lists page opens it instead,
  // on the resell lists. from: where closing it goes back to (none: the event page)
  const toPick = (id, from) => { Object.assign(S, { rlId: id, rlTab: 'detail', rlBuy: null, rlEdp: true, rlAbout: false, rlFaq: false, sheet: null, screen: 'rll', ebFrom: from || null, eb: EBUY.fresh('resell') }); draw(); return true; };
  window.RS_TOPICK = toPick;
  window.venueIntercept = function (a, el) {
    if (a === 'u_send') { const cards = [...document.querySelectorAll('#screen .tp-card[data-id]')]; 
      // nothing in it can be sent (every ticket listed or sold): skip the Send intro, straight to Choose tickets to send and why
      const U = window.__uCtx && window.__uCtx().U, on = new Set(((U && U.rlist) || []).flatMap(l => l.ids || []));
      if (U && cards.length && !(el && el.dataset.id) && cards.every(c => on.has(c.dataset.id) || c.classList.contains('rs-sold'))) { const was = U.sendIntro; U.sendIntro = 'hide'; setTimeout(() => { U.sendIntro = was; }, 0); } }
    // the floating tab bar's Resell button opens the Resell page
    if (a === 'tabtoast' && el && el.classList.contains('dtab') && el.dataset.m === 'Resell') { if (S.screen !== 'rsl') S.rslFrom = S.screen; S.sheet = null; S.screen = 'rsl'; draw(); return true; }
    if (a === 'rs_lockmail') { S.screen = 'rsopenmail'; draw(); return true; }
    if (a === 'rs_explore') { S.stack = []; S.sheet = null; S.screen = 'discover'; draw(); return true; }   // empty Bookings: back to the home page
    if (a === 'rs_mailback') { S.screen = 'rsopen'; draw(); return true; }
    if (a === 'rs_lockopen') { S.screen = 'discover'; draw(); if (window.WBK_OPEN) window.WBK_OPEN(LOCK_WHO === 'buyer' ? 'lists' : 'booking', LOCK_WHO === 'buyer' ? (newest() || {}).ev : ''); return true; }   // the resell demo's lock screen: the buyer's Resell lists, the reseller's booked tickets
    if (a === 'rsl_home') { S.screen = S.rslFrom && S.rslFrom !== 'rsl' ? S.rslFrom : 'discover'; draw(); return true; }
    if (a === 'rl_open' && EBUY.newPick()) return toPick(el.dataset.id, 'rsl');
    if (a === 'rl_edpresell' && EBUY.newPick()) return toPick(S.rlId);
    // Tribute Night's event page (js/events.js): Book tickets opens the new ticket selection
    if (a === 'ebook' && S.e && S.e.zone === 'tn' && EBUY.newPick()) { Object.assign(S, { rlId: 'tribute', rlBuy: null, rlEdp: true, ebFrom: S.screen, sheet: null, screen: 'rll', eb: EBUY.fresh() }); draw(); return true; }
    if (a === 'rl_open') { Object.assign(S, { rlId: el.dataset.id, rlTab: 'detail', rlMore: false, rlBuy: null, rlEdp: false, rlFrom: null, eb: null, sheet: null, screen: 'rll' }); draw(); return true; }
    // Confirm & pay for one listing (js/resale-lists.js): Buy opens it at the top, Back returns to the list, Confirm needs the terms ticked
    if (a === 'rl_buy') { Object.assign(S, { rlBuy: +el.dataset.i, rlTerms: false, rlTermsErr: false, rlPay: 'apple' }); draw(); const sc = document.querySelector('#screen .rll'); if (sc) sc.scrollTop = 0; return true; }
    if (a === 'rl_unbuy') { S.rlBuy = null; draw(); return true; }
    if (a === 'rl_method') { S.rlPay = el.dataset.k; draw(); return true; }
    if (a === 'rl_terms') { S.rlTerms = !S.rlTerms; draw(); return true; }
    // pay for a listing: the tickets become the buyer's booking (EBUY.addResale, as the Existing design does); Elissa then shows
    // "Confirming payment" and the booking confirmation, other events a toast
    if (a === 'rl_pay') { if (!S.rlTerms) { S.rlTermsErr = true; draw(); return true; }
      const r = RLISTS.rowsOf(S.rlId)[S.rlBuy], x = RLISTS.paid(S.rlId, S.rlBuy, WHO === 'buyer' ? 'Sara A.' : 'A buyer'), n = r ? r[4] : 1; S.rlBuy = null;
      const o = r && EBUY.addResale(S.rlId, { from: x ? x.seller : 'another fan', total: RLISTS.cost(r[5]).total,
        tk: x && x.tk ? x.tk : Array.from({ length: r[4] }, (_, j) => ({ type: r[3].replace(/^Section /, ''), code: r[0][0], section: r[2], row: 'K', seat: 14 + j, price: Math.round(r[5] / r[4] * 100) / 100 })) }, WHO);
      if (o && S.rlId === 'elissa') { S.ebBk = ebSync(o.no); S.e = Object.assign(eNew(), { zone: 'el', el: o, pm: o.method, bk: S.ebBk }); S.sheet = null; S.screen = 'etproc'; draw();
        setTimeout(() => { if (S.screen !== 'etproc') return; S.screen = 'etdone'; draw(); const sc = document.querySelector('#screen .body'); if (sc) sc.scrollTop = 0; }, 1600); return true; }
      if (o) ebSync(); draw(); if (typeof toast === 'function') toast('Payment successful', 'You bought ' + (n === 1 ? '1 ticket' : n + ' tickets') + (x ? ' from ' + x.seller : ' on resell') + '. They’re in Bookings.'); return true; }
    if (a === 'rs_demobk') { const i = ebSync(el.dataset.no); if (i != null) UBOOK.open(i); else if (typeof toast === 'function') toast('Listing details open here', ''); return true; }
    if (a === 'rl_back') { if (S.rlBuy != null) S.rlBuy = null; else if (S.rlFrom) S.rlEdp = true; else S.screen = 'rsl'; draw(); return true; }
    if (a === 'rl_tab') { S.rlTab = el.dataset.t; draw(); return true; }
    // event page (RLISTS edp): Book tickets on Resell lists opens it, Resell available and Back return to the lists
    const top = () => { const sc = document.querySelector('#screen .rll'); if (sc) sc.scrollTop = 0; };
    // home carousel (Resell tickets sub flow): the Elissa card opens its event page; Back returns home
    if (a === 'rl_edphome') { Object.assign(S, { rlFrom: S.screen, rlId: el.dataset.id, rlTab: 'detail', rlMore: false, rlBuy: null, rlEdp: true, rlAbout: false, rlFaq: false, eb: null, sheet: null, screen: 'rll' }); draw(); top(); return true; }
    if (a === 'rl_edpopen') { Object.assign(S, { rlEdp: true, rlAbout: false, rlFaq: false, rlBuy: null }); draw(); top(); return true; }
    if (a === 'rl_edpback' && S.rlFrom) { S.screen = S.rlFrom; S.rlFrom = null; S.rlEdp = false; draw(); return true; }
    if (a === 'rl_edpback' && EBUY.newPick(S.rlId)) { S.screen = 'rsl'; S.rlEdp = false; draw(); return true; }   // came from the Resell tab
    // Card offers on the event page opens the same offers sheet as the other event pages (SHEETS.ecards in events.js)
    if (a === 'rl_edpoffers') { S.sheet = 'ecards'; draw(); return true; }
    if (a === 'rl_edpback' || a === 'rl_edpresell') { S.rlEdp = false; draw(); if (a === 'rl_edpresell') top(); return true; }
    if (a === 'rl_edpabout') { S.rlAbout = !S.rlAbout; draw(); return true; }
    if (a === 'rl_edpfaq') { S.rlFaq = true; draw(); return true; }
    if (a === 'rl_book') { S.eb = Object.assign(EBUY.fresh(), { alert: !!U().buyerAlert }); draw(); top(); return true; }
    // purchase confirmation: × goes back to the event page, View my tickets opens the new booking
    // Elissa confirmation (the app's Summary or Ticket card screen, events.js e.zone 'el'): × goes back to the event page, View tickets opens the booking
    const elDone = S.e && S.e.zone === 'el' && (S.screen === 'etdone');
    if (elDone && a === 'close') { S.e = null; S.screen = 'rll'; S.rlEdp = true; S.sheet = null; draw(); top(); return true; }
    if (S.e && S.e.zone === 'el' && a === 'etickets') { const i = S.e.bk; S.e = null; S.rlEdp = false; S.sheet = null; if (window.UBOOK && i != null) UBOOK.open(i); return true; }
    // Notify me while the phone's notifications are off: "Notifications are off" first
    if (NF_K(a) && !NOTIF.on() && !nfHas(a)) { S.nfAct = a; openOver('rsnotif'); return true; }
    if (a === 'rs_nfgo') { const act = S.nfAct, over = act === 'u_resellnotify' ? 'uresell' : null;
      NOTIF.go(document.getElementById('phone'), () => { syncPanel(); S.sheet = over; window.venueIntercept(act, el); },
        refused => { syncPanel(); openOver(refused ? null : 'rsnotif'); }); return true; }
    // Notify me / Alert on: the alert sheet
    // seller: the open sheet turns into it. Turning an alert on or off sends no email, only resale opening does
    if (a === 'u_resellnotify') { S.bellNew = true; saveAlert('resellAlert', true); draw(); return true; }
    if (a === 'eb_alert' && S.eb) { const was = !!S.eb.alert; setBuyer(true); S.eb.alert = true; openBell('org', was); return true; }
    if (a === 'rs_rownotify') { const was = RX().alert; saveAlert('resellAlert', true); openBell('sell', was); return true; }   // Tickets page V2, More actions
    if (a === 'enotify' && S.e) { const was = !!S.e.notify; S.e.notify = true; openBell('tn', was); return true; }
    if (a === 'rs_belloff') { const k = el.dataset.k; if (k === 'sell') { saveAlert('resellAlert', false); } else if (k === 'org') { setBuyer(false); if (S.eb) S.eb.alert = false; } else if (k === 'listed') S.rlAlert = false; else if (S.e) S.e.notify = false;
      S.sheet = null; draw(); if (typeof toast === 'function') toast('Alert turned off', 'We won’t tell you when ' + (k === 'listed' ? 'tickets are listed' : 'resell opens')); return true; }
    // general sale steps (js/event-buy.js)
    if (a.startsWith('eb_') && S.eb) {
      const r = EBUY.act(a, el, S.eb); if (!r) return false;
      if (r.toast) { draw(); if (typeof toast === 'function') toast(r.toast, ''); return true; }   // draw first: it would wipe the message
      if (r === 'close') { S.eb = null; if (S.ebFrom) { S.screen = S.ebFrom; S.ebFrom = null; draw(); return true; } }
      if (r === 'resell') { S.eb = null; S.rlEdp = false; }
      // paid: the order becomes a new booking on the Bookings tab (marked New), then the confirmation shows; View tickets opens it
      if (r === 'paid') { const o = EBUY.addOrder(S.rlId || 'elissa', Object.assign({}, S.eb.done, { who: WHO })); S.ebBk = ebSync(o.no); }   // who: the resell demo's phones keep their own bookings
      // the confirmation is the app's booking confirmation (sidebar "Confirmation screen": Ticket card or Summary)
      if (r === 'paid') { S.e = Object.assign(eNew(), { zone: 'el', el: S.eb.done, pm: S.eb.done.method, bk: S.ebBk }); S.eb = null; S.ebFrom = null; S.sheet = null; S.screen = 'etproc'; draw();   // "Confirming payment" first, as the app's own payments do (ePay)
        setTimeout(() => { if (S.screen !== 'etproc') return; S.screen = 'etdone'; draw(); const sc = document.querySelector('#screen .body'); if (sc) sc.scrollTop = 0; }, 1600); return true; }
      draw(); if (r === 'top' || r === 'resell' || r === 'paid') { const sc = document.querySelector('#screen .ebk, #screen .rll'); if (sc) sc.scrollTop = 0; } return true;
    }
    if (a === 'rl_alert') { if (EBUY.openFor(S.rlId)) { const was = !!S.rlAlert; S.rlAlert = true; openBell('listed', was); } else { const was = !!U().buyerAlert; setBuyer(true); openBell('org', was); } return true; }   // empty or closed Resell lists
    if (a === 'rl_more') { S.rlMore = true; draw(); return true; }
    if (a === 'rl_toast') { if (typeof toast === 'function') toast(el.dataset.m, ''); return true; }
    // tickets bought on resale can't be listed again: Resell shows why (the "bought on resale" reason), whatever the setup says
    if (a === 'u_resell') { window.RS_WHY = boughtOnResale(el) ? 'resale' : null; S.bellNew = false; }
    if (a === 'u_resell' && (window.RS_WHY || !canSell())) { S.sheet = 'uresell'; draw(); return true; }
    if (a === 'rsx_refund') { S.sheet = null; draw(); if (typeof toast === 'function') toast('Refund details open here', ''); return true; }
    return prev ? prev(a, el) : false;
  };
  // the switches can change while the sheet is open
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#uPanel .rsx-row button, #uPanel .seg[data-k="resale"] button')) setTimeout(() => { syncPanel(); if (window.RS_FIX && e.target.closest('[data-rsx="rwhy"],[data-rsx="rwho"]')) { RS_FIX(); if (typeof save === 'function') save(); draw(); } else if (S.sheet === 'uresell') draw(); }, 0); });
  new MutationObserver(syncPanel).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'hidden'] });
  syncPanel();
  if (PK.some(k => QS.get(k)) && typeof draw === 'function') draw();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

// Resell page: pulling down at the top brings the two hands together and tilts them down, with a loader above them.
// Let go past the threshold and the page refreshes: the loader spins, then the content fades back in. Otherwise it springs back.
(() => {
  const MAX = 160, GO = 90, HOLD = 64;
  let y0 = null, p = 0, hero = null, moved = false, wt = 0;
  const set = (h, v) => { p = v; h.style.setProperty('--p', v.toFixed(1)); h.classList.toggle('ready', v >= GO); };
  const refresh = h => {
    h.classList.add('busy'); set(h, HOLD);
    setTimeout(() => {
      h.classList.remove('busy'); set(h, 0);
      const sc = h.closest('.rsl'); if (sc) { sc.classList.remove('reload'); void sc.offsetWidth; sc.classList.add('reload'); }
    }, 1300);
  };
  const release = h => { h.classList.remove('drag'); if (p >= GO) refresh(h); else set(h, 0); };
  const start = (t, y) => { const sc = t && t.closest && t.closest('.rsl'); if (!sc || sc.scrollTop > 0) return false; const h = sc.querySelector('.rsl-hero'); if (!h || h.classList.contains('busy')) return false; hero = h; y0 = y; moved = false; return true; };
  const move = y => { const d = y - y0; if (d <= 0) { if (p) set(hero, 0); return false; } moved = moved || d > 6; hero.classList.add('drag'); set(hero, Math.min(MAX, d * 0.55)); return true; };
  const end = () => { if (!hero) return; const h = hero; hero = null; y0 = null; release(h); };
  document.addEventListener('mousedown', e => { if (start(e.target, e.clientY) && e.target.closest('.rsl-hero')) e.preventDefault(); }, true);
  document.addEventListener('mousemove', e => { if (y0 !== null && e.buttons === 1) move(e.clientY); }, true);
  document.addEventListener('mouseup', end, true);
  document.addEventListener('click', e => { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('touchstart', e => start(e.target, e.touches[0].clientY), { capture: true, passive: true });
  document.addEventListener('touchmove', e => { if (y0 !== null && move(e.touches[0].clientY)) e.preventDefault(); }, { capture: true, passive: false });
  document.addEventListener('touchend', end, true); document.addEventListener('touchcancel', end, true);
  document.addEventListener('wheel', e => {   // trackpad: scrolling up past the top pulls too
    const sc = e.target.closest && e.target.closest('.rsl'); if (!sc || sc.scrollTop > 0) return;
    const h = sc.querySelector('.rsl-hero'); if (!h || h.classList.contains('busy') || (e.deltaY >= 0 && !p)) return;
    h.classList.add('drag'); set(h, Math.max(0, Math.min(MAX, p - e.deltaY * 0.4)));
    clearTimeout(wt); wt = setTimeout(() => release(h), 160);
  }, { passive: true });
})();
