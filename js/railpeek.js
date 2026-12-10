/* Profile > Tap & Play cards: a short "peek" when the screen opens. The row slides left a little to show the start of the next
   card, until half of the next card is showing, then returns to its start, so people see there are more cards. Runs once per visit to Profile, only when the row scrolls,
   skipped for reduced motion, and stopped the moment the user touches the row. Own file, loaded last; app.js is not edited. */
(function () {
'use strict';
const GO_MS = 520, HOLD_MS = 320, BACK_MS = 520, DELAY_MS = 600;
let prev = null, tmr = 0, raf = 0, cancel = null;
const ease = t => 1 - Math.pow(1 - t, 3);
const inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function animate(row, from, to, ms, fn, done) {
  const t0 = performance.now();
  const step = now => {
    const k = Math.min(1, (now - t0) / ms);
    row.scrollLeft = from + (to - from) * fn(k);
    if (k < 1) raf = requestAnimationFrame(step); else done && done();
  };
  raf = requestAnimationFrame(step);
}

// how far to slide so that HALF of the first card that is not clearly visible yet shows (signed: a card past the edge counts as negative)
function peekDistance(row) {
  const r = row.getBoundingClientRect();
  const next = [...row.children].filter(c => c.offsetWidth > 0).find(c => { const n = c.getBoundingClientRect(); return (r.right - n.left) < n.width * 0.4; });
  if (!next) return 0;
  const n = next.getBoundingClientRect();
  const s = Math.round(n.width / 2 - (r.right - n.left));
  return Math.max(0, Math.min(s, row.scrollWidth - row.clientWidth));
}

function peek(row) {
  const PEEK_PX = peekDistance(row);
  if (!row || PEEK_PX < 8) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const snap = row.style.scrollSnapType;
  row.style.scrollSnapType = 'none';
  const stop = () => { clearTimeout(tmr); cancelAnimationFrame(raf); row.style.scrollSnapType = snap; row.removeEventListener('pointerdown', stop); row.removeEventListener('wheel', stop); row.removeEventListener('touchstart', stop); cancel = null; };
  cancel = stop;
  row.addEventListener('pointerdown', stop, { once: true });
  row.addEventListener('wheel', stop, { once: true, passive: true });
  row.addEventListener('touchstart', stop, { once: true, passive: true });
  tmr = setTimeout(() => {
    animate(row, 0, PEEK_PX, GO_MS, ease, () => {
      tmr = setTimeout(() => animate(row, PEEK_PX, 0, BACK_MS, inOut, () => { row.style.scrollSnapType = snap; cancel = null; }), HOLD_MS);
    });
  }, DELAY_MS);
}

function check() {
  const scr = (typeof S !== 'undefined' && S) ? S.screen : null;
  if (scr === 'profile' && prev !== 'profile') {
    const row = document.querySelector('#screen .pcards:not(.w2-rail)');
    if (row) { if (cancel) cancel(); peek(row); }
  } else if (scr !== 'profile' && cancel) cancel();
  prev = scr;
}

const root = document.getElementById('screen');
if (root) new MutationObserver(() => requestAnimationFrame(check)).observe(root, { childList: true });
})();
