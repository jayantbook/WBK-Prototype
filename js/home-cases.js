/* Homepage V2, step 6: when things are not simple (plan: Docs/Roadmaps/homepage-v2.md, section 7). Styles: css/home-cases.css
   Case, in the sidebar under Stage, or in the link (&case=moved):
     about the booking   moved, gate, cancelled, two, wait, away, held, from, listed   (drawn by js/home-stage.js)
     about the phone     offline, loading, aidown                                       (drawn here and in js/home-ai.js)
   A case about the booking needs a stage: with Real dates it picks the one where it matters most. Shared and listed tickets are SAMPLE overlays:
   the tickets themselves are not sent or listed, so Bookings does not show them. */
(function () {
'use strict';
const q = new URLSearchParams(location.search);
const CASES = [['', 'None'], ['moved', 'Event moved'], ['gate', 'Gate changed'], ['cancelled', 'Event cancelled'], ['two', 'Two events on one day'], ['wait', 'Friend hasn’t accepted yet'], ['away', 'All tickets with a friend'], ['held', 'A friend has my ticket'], ['from', 'Ticket from a friend'], ['listed', 'Ticket listed for resell'], ['offline', 'No signal'], ['loading', 'Loading'], ['aidown', 'AI is down']];
const STAGE = { moved: 'soon', gate: 'day', cancelled: 'soon', two: 'day', wait: 'soon', away: 'day', held: 'day', from: 'day', listed: 'day', offline: 'day' };
let k = CASES.some(c => c[0] === q.get('case')) ? q.get('case') : '', seen = false, since = '';
const v2 = () => !!(window.HOMEV2 && HOMEV2());
const get = () => (v2() ? k : '');
const link = (n, v) => { const u = new URL(location.href); if (v) u.searchParams.set(n, v); else u.searchParams.delete(n); history.replaceState(null, '', u); };
const clock = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const stamp = () => since || (since = clock(new Date(Date.now() - 12 * 6e4)));
let sel = null; const done = new Set();   // what was already asked for in this case
function set(v) { done.clear(); k = v; seen = false; since = ''; link('case', v); if (sel) { sel.value = v; if (sel._refresh) sel._refresh(); } if (STAGE[v] && window.H2STAGE) H2STAGE.need(STAGE[v], v === 'gate' || v === 'two' || v === 'away' || v === 'held' || v === 'from' || v === 'listed'); else if (window.H2STAGE) H2STAGE.sync(); }
const top = () => { const b = document.querySelector('#screen .body'); if (b) b.scrollTop = 0; };

// ---------- loading: the shapes of what is coming, at the size it will have ----------
const box = c => '<i class="h7-b ' + c + '"></i>';
const skeleton = () => '<div class="h7-sk" aria-hidden="true">' + box('srch') + '<div class="h7-g">' + (box('ic')).repeat(8) + '</div>' + box('t') + '<div class="h7-r">' + box('big') + '<span>' + box('sq') + box('sq') + '</span></div>' + box('t') + '<div class="h7-r">' + ('<span>' + box('sq2') + box('l1') + box('l2') + '</span>').repeat(3) + '</div></div><p class="h7-sr" role="status">Loading</p>';

// ---------- no signal: the ticket works, the rest says why it can't ----------
const WIFI = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h.01M8.500 16.400a5 5 0 0 1 7 0M5 12.900a10 10 0 0 1 5.200-2.700M19 12.900a10 10 0 0 0-2-1.500M2 8.800a15 15 0 0 1 4.200-2.600M22 8.800A15 15 0 0 0 11 5M2 2l20 20"/></svg>';
const strip = () => '<p class="h7-off" role="status">' + WIFI + '<span><b>No signal</b> Updated ' + stamp() + '</span></p>';
const panel = t => '<div class="h7-p"><b>' + t + '</b><p>' + (t === 'AI needs a connection' ? 'Your tickets still work without one.' : 'Your tickets, gates and seats are saved on this phone.') + '</p><button class="btn sec" data-act="h7_retry">Try again</button></div>';

// can't make the new date: what you can do
const row = (i, t, s, a) => '<button class="h3-row" ' + a + '><span class="h3-ric"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + LUCIDE[i] + '</svg></span><span class="h3-rt"><b>' + t + '</b><small>' + s + '</small></span>' + ic('chevR', 16) + '</button>';
SHEETS.h7opts = () => '<div class="drawer"><div class="dh"><div class="h22">Can’t make it?</div>' + bi('close', 'sheetx') + '</div><div class="db h4-db"><div class="h3-rows">' + row('forward', 'Send a ticket', 'Give it to a friend or family', 'data-act="h7_go" data-to="tickets"') + row('ticket', 'Resell', 'If the organiser allows it', 'data-act="h7_go" data-to="resell"') + row('info', 'Ask about a refund', 'What the ticket terms say', 'data-act="h7_go" data-to="refund"') + '</div></div></div>';

// the button says it is done; in the new look Home and the sheet both follow
const again = (el, t) => { if (window.H2LOOK && H2LOOK.on()) { const b = document.querySelector('#screen .body'), y = b ? b.scrollTop : 0; draw(); const n = document.querySelector('#screen .body'); if (n) n.scrollTop = y; } else { el.disabled = true; el.textContent = t; } };
window.H2CASE = {
  get, set, booking: () => !!STAGE[k], stamp, strip, panel, skeleton, seen: () => seen, did: x => done.has(x),
  page: header => header + '<div class="body h2-body" aria-busy="true">' + skeleton() + '</div>',
  offline: (header, card) => header + '<div class="body h2-body">' + strip() + card + panel('The rest needs a connection') + '</div>',
  act(a, el) {
    if (!/^h7_/.test(a)) return false;
    if (a === 'h7_ok') { seen = true; draw(); top(); return true; }   // the news was read: the card goes back to its normal size
    if (a === 'h7_retry') { k = 'loading'; draw(); setTimeout(() => { if (k !== 'loading') return; set(''); draw(); top(); }, 1100); return true; }
    if (a === 'h7_opts') { S.sheet = 'h7opts'; draw(); return true; }
    if (a === 'h7_remind') { done.add('remind'); again(el, 'Reminded'); toast('Reminder sent to ' + el.dataset.n); return true; }
    if (a === 'h7_ask') { done.add('ask'); again(el, 'Asked'); toast('We asked ' + el.dataset.n + ' to send it'); return true; }
    if (a === 'h7_unlist') { set(''); draw(); toast('Listing removed. You can use this ticket again'); return true; }
    if (a === 'h7_go') { const b = H2STAGE.now(), t = el.dataset.to; S.sheet = null; draw(); if (t === 'resell') { const n = document.querySelector('#screen .dtab[data-m="Resell"]'); if (n) n.click(); } else if (t === 'refund') { const n = document.createElement('i'); n.dataset.q = 'What if I can’t go?'; H2AI.act('h5_ask', n); } else if (b) { const n = document.createElement('i'); n.dataset.book = b.b.id; venueIntercept('u_mytix', n); } return true; }
    return false;
  },
  control(p) {
    const c = document.createElement('div'); c.className = 'h3-pick h7-pick';
    c.innerHTML = '<div class="h7-c"><span class="in-k">Case</span><select id="h7Case" aria-label="Case">' + CASES.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') + '</select></div>'; p.append(c);
    sel = c.querySelector('select'); sel.value = k; if (window.enhanceSelect) enhanceSelect(sel);
    const show = () => { c.hidden = !v2(); };
    sel.addEventListener('change', () => { set(sel.value); S.h2x = sel.value === 'aidown' ? 'ai' : 0; S.sheet = null; if (S.screen !== 'uhome') S.screen = 'discover'; draw(); top(); });
    show(); return show;
  },
  start: () => { if (STAGE[k]) set(k); }
};
})();
