// Ticket deck: several tickets as a deck of playing cards (DS3 tickets page V2). Styles: css/ticket-deck.css
// The front ticket lies flat, so its QR scans; the next one tilts out behind it on the right, the previous one (3 or more) on the left.
// Swipe left = next, right = previous, round and round: the card slides off and tucks under the deck. Tapping a ticket behind
// brings it forward, arrow keys work too. js/resale-setup.js mt2More turns the V2 carousel (.mt2-car) into a deck: TicketDeck.setup.
(function () {
'use strict';
const WAY = 1.2, COMMIT = .26, FLICK = .45, SLOP = 8;   // how far a card flies (x its width), how far or fast (px/ms) a swipe must go, how far before it is a drag
const TILT = 4, SMALL = .96, DIM = .72;   // a card behind: degrees, size, brightness. As in css/ticket-deck.css
const OUT = 280, TUCK = 440;   // ms: the front card leaves, then slides under the deck. As in css/ticket-deck.css
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const last = {};   // which ticket was in front, per booking (its first ticket): a redraw keeps your place
const ids = cards => cards.map(c => c.dataset.id);
const posOf = (d, n) => (d === 0 ? 'front' : d === 1 ? 'next' : d === n - 1 ? 'prev' : 'back');
const Z = { front: 3, next: 2, prev: 1, back: 0 };

// place every card for the ticket in front; also used on the markup before it is on the page, so nothing jumps
function place(cards, at) {
  const n = cards.length;
  cards.forEach((c, i) => { const d = (i - at + n) % n, pos = posOf(d, n);
    c.dataset.pos = pos; c.style.transform = c.style.filter = c.style.zIndex = c.style.opacity = ''; c.classList.remove('is-up', 'is-out', 'is-rev');
    if (pos === 'front') c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true');
    c.querySelectorAll('[tabindex],button').forEach(b => { b.tabIndex = pos === 'front' ? 0 : -1; }); });
}
function setup(car) {
  const cards = [...car.children]; if (cards.length < 2) return;
  car.classList.add('tk-deck'); car.setAttribute('role', 'group'); car.setAttribute('aria-roledescription', 'deck of tickets');
  car.setAttribute('aria-label', 'Your tickets, ' + cards.length + '. Swipe or use the arrow keys to see the next one');
  place(cards, Math.max(0, ids(cards).indexOf(last[cards[0].dataset.id])));
}

function wire(car) {
  car._deck = true;
  const cards = [...car.children], n = cards.length, key = cards[0].dataset.id;
  let at = Math.max(0, cards.findIndex(c => c.dataset.pos === 'front')), drag = null, drag0 = null, moved = false, settle = null;
  const card = step => cards[(at + step + n) % n];
  const lean = (c, step) => (n > 2 && step < 0 ? -TILT : TILT);
  const behind = (c, step, k) => { c.style.transform = 'rotate(' + lean(c, step) * (1 - k) + 'deg) scale(' + (SMALL + (1 - SMALL) * k) + ')'; c.style.filter = 'brightness(' + (DIM + (1 - DIM) * k) + ')'; };
  const done = () => { if (settle) { const f = settle; settle = null; f(); } };   // finish a running move at once, so quick swipes never wait

  // where a card behind the front one rests
  const rest = (c, pos) => { if (pos === 'back') { c.style.transform = 'scale(.92)'; c.style.opacity = 0; } else { behind(c, pos === 'next' ? 1 : -1, 0); c.style.opacity = 1; } };

  // step 1 = next, -1 = previous; dir: the side the front card leaves to (-1 left, 1 right); v: how fast it was thrown (px/ms); then: after landing
  // All cards move together: the front one leaves and tucks under the deck, the one behind it rises, the others change places
  const go = (step, dir, v, then) => {
    done();
    const out = card(0), up = card(step), to = (at + step + n) % n, pos = c => posOf((cards.indexOf(c) - to + n) % n, n);
    const land = () => { at = to; last[key] = cards[at].dataset.id; car.classList.remove('is-moving', 'is-tucking'); place(cards, at); if (then) then(); };
    if (calm()) { land(); up.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' }); return; }   // reduced motion: a short fade, nothing travels
    const w = out.offsetWidth, ms = v ? Math.max(170, Math.min(OUT, (WAY * w - Math.abs((drag0 || {}).dx || 0)) / Math.abs(v))) : OUT; drag0 = null;   // a fast throw leaves faster
    car.style.setProperty('--out', ms + 'ms'); car.classList.add('is-moving'); up.classList.add('is-up', 'is-rev'); out.classList.add('is-out');   // is-rev: its QR opens up from the centre (css/qr-live.css)
     void car.offsetWidth;
    up.style.zIndex = 3; out.style.zIndex = 4; behind(up, step, 1); up.style.opacity = 1;
    out.style.transform = 'translateX(' + dir * WAY * 100 + '%) rotate(' + dir * 12 + 'deg)';
    cards.forEach(c => { if (c !== out && c !== up) { c.style.zIndex = Z[pos(c)]; rest(c, pos(c)); } });
    let t = setTimeout(() => { car.classList.add('is-tucking'); out.style.zIndex = Math.min(1, Z[pos(out)]); rest(out, pos(out)); t = setTimeout(done, TUCK); }, ms);
    settle = () => { clearTimeout(t); land(); };
  };
  car.addEventListener('pointerdown', e => {
    if (e.button || (drag && drag.on)) return;
    done(); moved = false;
    if (e.target.closest('.mt2-slide') !== card(0)) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, t: e.timeStamp, v: 0, w: card(0).offsetWidth, k: (car.getBoundingClientRect().width / car.offsetWidth) || 1, on: false };   // k: the desktop phone frame is scaled
  });
  const move = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = (e.clientX - drag.x) / drag.k, dy = (e.clientY - drag.y) / drag.k;
    if (!drag.on) { if (Math.abs(dy) > SLOP && Math.abs(dy) > Math.abs(dx)) { drag = null; return; } if (Math.abs(dx) < SLOP) return;   // up and down scrolls the page
      drag.on = moved = true; car.classList.add('is-dragging'); try { car.setPointerCapture(e.pointerId); } catch (x) { /* the pointer is gone */ } }
    const dt = e.timeStamp - drag.t; if (dt > 0) { drag.v = .7 * (e.clientX - drag.lx) / drag.k / dt + .3 * drag.v; drag.lx = e.clientX; drag.t = e.timeStamp; }
    const step = dx < 0 ? 1 : -1, p = Math.min(1, Math.abs(dx) / (drag.w * .6)), up = card(step), other = card(-step);
    card(0).style.zIndex = 4; card(0).style.transform = 'translateX(' + dx + 'px) rotate(' + dx / drag.w * 10 + 'deg)';
    if (other !== up && other !== card(0)) { other.style.zIndex = 2; behind(other, -step, 0); }
    up.style.zIndex = 3; behind(up, step, p); up.style.opacity = 1; up.classList.add('is-up'); if (other !== up && other !== card(0)) other.classList.remove('is-up'); drag.dx = dx;   // is-up: its live QR text fades in (css/qr-live.css)
  };
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; car.classList.remove('is-dragging'); if (!d.on) return;
    const v = e.timeStamp - d.t > 90 ? 0 : d.v, far = Math.abs(d.dx) > d.w * COMMIT, flick = Math.abs(v) > FLICK && Math.sign(v) === Math.sign(d.dx);
    if (e.type === 'pointerup' && (far || flick)) { void car.offsetWidth; drag0 = d; go(d.dx < 0 ? 1 : -1, Math.sign(d.dx), flick ? v : 0); return; }
    car.classList.add('is-moving'); void car.offsetWidth; place(cards, at);   // not far enough: back into place
    const t = setTimeout(done, TUCK); settle = () => { clearTimeout(t); car.classList.remove('is-moving'); };
  };
  car.addEventListener('pointermove', move); car.addEventListener('pointerup', end); car.addEventListener('pointercancel', end);
  // a swipe is not a tap; a tap on a ticket behind brings it forward instead of opening its details
  car.addEventListener('click', e => {
    if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); return; }
    const c = e.target.closest('.mt2-slide'); if (!c || c === card(0)) return;
    e.stopPropagation(); e.preventDefault(); if (c === card(1)) go(1, -1); else if (c === card(-1)) go(-1, 1);
  }, true);
  car.addEventListener('keydown', e => { const s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!s) return;
    e.preventDefault(); go(s, -s, 0, () => { const f = card(0).querySelector('[data-act]') || card(0).querySelector('[tabindex]'); if (f) f.focus({ preventScroll: true }); }); });
  let wheel = 0, idle = 0;   // trackpad: one ticket per swipe
  car.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault();
    clearTimeout(idle); idle = setTimeout(() => { wheel = 0; }, 160); if (wheel === null) return; wheel += e.deltaX; if (Math.abs(wheel) > 50) { const s = wheel > 0 ? 1 : -1; wheel = null; go(s, -s); } }, { passive: false });
}
const scan = () => document.querySelectorAll('#screen .tk-deck').forEach(c => { if (!c._deck) wire(c); });
new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
window.TicketDeck = { setup };
})();
