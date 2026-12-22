// Live QR (DS3): something on the ticket's QR moves all the time, so staff at the gate can tell the app from a screenshot, which stands still. Sidebar "Live QR" (U.qrlv):
//   wave    (default) a wave in the ticket's accent colour passes through the dots of the code. A deep shade of it, so scanners still read it (css/qr-live.css --qw)
//   ticker  "LIVE", a running clock and the event's name travel around the QR. A recording shows too: its clock is wrong. Outside the white box, so it never touches the code
// The Existing design has its own (pink lines, existing/css/existing.css .qr-run). In the real app the clock should be the server's time, not the phone's.
// On the tickets page V2 (front ticket only) and the ticket, wristband and add-on passes. Not on a used, replaced or sold ticket. Styles: css/qr-live.css
(function () {
'use strict';
const WHERE = '.mt2-qrbox:not(.rs-soldbox), #sheet-wrap .pq-qr .u-qrbig:not(.pq-sc)';
const clock = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' });
const kind = () => (window.__uCtx && window.__uCtx().U.qrlv === 'ticker' ? 'ticker' : 'wave');
const HTML = {
  ticker: () => '<svg class="qr-live qr-live--ticker" aria-hidden="true"><path fill="none"/><text><textPath></textPath></text></svg>',
  wave: () => '<span class="qr-live qr-live--wave" aria-hidden="true"><i style="animation-delay:-' + Math.round(performance.now() % 2000) + 'ms"></i></span>',   // a redraw carries on from the same place
};

// ---------- the text runs on a rounded square around the QR. The path goes round twice, so the text can start anywhere on the first lap ----------
let uid = 0, raf = 0;
const PX = 38;   // speed, px per second
function setTicker(svg) {
  const q = svg.parentElement, w = q.offsetWidth; if (!w) return false;
  const o = 5, r = 21, s = w + o * 2, a = s - 2 * r, lap = 'h' + a + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + a + 'a' + r + ' ' + r + ' 0 0 1 -' + r + ' ' + r + 'h-' + a + 'a' + r + ' ' + r + ' 0 0 1 -' + r + ' -' + r + 'v-' + a + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' -' + r;
  const p = svg.querySelector('path'), id = 'qrt' + (++uid), per = 4 * a + 2 * Math.PI * r; p.id = id; p.setAttribute('d', 'M' + (r - o) + ' ' + -o + lap + lap);
  const t = svg.querySelector('text'), tp = svg.querySelector('textPath'); tp.setAttribute('href', '#' + id);
  const ttl = document.querySelector('#screen .hdr .ttl'), ev = q.closest('#sheet-wrap') && document.querySelector('#sheet-wrap .mt-name'), name = ((ev ? ev.textContent : ttl && (ttl.dataset.ev || ttl.textContent)) || '').trim().toUpperCase();
  // the lap is filled exactly, whatever the event's name: as many "LIVE, clock, name" as fit, then extra clocks, then wider gaps. Never squeezed
  const NB = '\u00a0', live = (c, g) => 'LIVE' + NB + NB + c + g + '•' + g, unit = (c, g) => live(c, g) + (name ? name + g + '•' + g : ''), C0 = '10:00:00 PM', G0 = NB + NB;
  const size = x => { tp.textContent = x; return t.getComputedTextLength(); }, U1 = size(unit(C0, G0)), L1 = size(live(C0, G0)), S1 = size(NB.repeat(20)) / 20; if (!U1 || !S1) return false;
  const n = Math.max(1, Math.floor(per / U1)), extra = Math.max(0, Math.min(n, Math.floor((per - n * U1) / L1))), gaps = (n * (name ? 2 : 1) + extra) * 2, g = NB.repeat(2 + Math.max(0, Math.floor((per - n * U1 - extra * L1) / S1 / gaps)));
  t.setAttribute('textLength', per); tp.setAttribute('textLength', per);
  const lapText = c => Array.from({ length: n }, (_, k) => unit(c, g) + (k < extra ? live(c, g) : '')).join('');
  svg._t = { tp, per, text: () => lapText(clock().padStart(11, '\u2007')), last: '' };
  return true;
}
const still = matchMedia('(prefers-reduced-motion: reduce)');
function tick() {
  const all = [...document.querySelectorAll('.qr-live--ticker')]; if (!all.length) { raf = 0; return; }
  raf = requestAnimationFrame(tick);
  all.forEach(svg => { const c = svg.closest('.tk-deck > [data-pos]'); if (c && c.dataset.pos !== 'front' && !c.classList.contains('is-up')) return;   // a ticket behind the front one
    if (!svg.getClientRects().length || (!svg._t && !setTicker(svg))) return;
    const x = svg._t, s = x.text(); if (s !== x.last) { x.last = s; x.tp.textContent = s; }
    x.tp.setAttribute('startOffset', still.matches ? 0 : (performance.now() / 1000 * PX) % x.per); });
}

// The QR opens up: small dots grow from the centre outwards (each dot's own delay, --d, app.js qrSvg). When the tickets page or a ticket opens, and in a deck
// when a ticket comes to the front (.is-rev, js/ticket-deck.js). Not when the same page is only redrawn
const seen = {};
function reveal(where, box, key) {
  if (!box) { seen[where] = ''; return; }
  if (seen[where] === key) return; seen[where] = key; if (still.matches) return;
  box.classList.add('qr-ghost'); setTimeout(() => box.classList.remove('qr-ghost'), where === 'sheet' ? 260 : 140);   // once the page or the sheet is mostly in place
}

function run() {
  const pg = document.querySelector('#screen .mt2-slide[data-pos="front"] .mt2-qrbox, #screen .mt2-slide:not([data-pos]) .mt2-qrbox'), sh = document.querySelector('#sheet-wrap .pq-qr .u-qrbig:not(.pq-sc)'), no = sh && document.querySelector('#sheet-wrap .pq-no');
  reveal('page', pg, pg && S.screen + pg.closest('.mt2-car').firstElementChild.dataset.id); reveal('sheet', sh, sh && S.sheet + (no ? no.textContent : ''));
  const k = kind(); document.body.dataset.qrlv = k;   // the ticker needs more room around the QR
  document.querySelectorAll(WHERE).forEach(q => { const was = q.querySelector('.qr-live'); if (was && was.classList.contains('qr-live--' + k)) return; if (was) was.remove();
    if (!q.closest('.rep, .tp-rep')) q.insertAdjacentHTML('beforeend', HTML[k]()); });
  document.querySelectorAll('.rs-soldbox .qr-live').forEach(x => x.remove());
  if (k === 'ticker' && !raf) tick();
}
const start = () => { const d = window.draw; if (typeof d !== 'function') return; window.draw = function () { const r = d.apply(this, arguments); try { run(); } catch (e) { console.warn('live QR', e); } return r; }; run(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(start, 0)); else setTimeout(start, 0);
})();
