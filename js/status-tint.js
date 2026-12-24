// iPhone (Safari tab and home screen app): the colour behind the clock. iOS paints the area above the page in the background colour of a fixed,
// full-width box at the very top edge; with such a box it also adds no blur of its own. .sb-tint is that box: 12px high, masked so it is never seen.
// The colour is the page's own (--bg-primary), and on an event page, before scrolling, the poster's glow, so the glow seems to run on behind the clock.
// --sb is read by the headers too (--hd-rise in css/styles.css), which start in the same colour. Not for icons saved before 24 Dec 2026 (ios-over).
(function () {
'use strict';
const root = document.documentElement, cache = {};
// average colour of the upper part of the poster, mixed over the page colour as strongly as the glow is, and never so light that the white clock is hard to read
function glow(img, k) {
  const key = img.currentSrc || img.src; if (cache[key + k]) return cache[key + k];
  try { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight * .45, 0, 0, 16, 16);
    const d = g.getImageData(0, 0, 16, 16).data, bg = [11, 11, 14], a = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) a[j] += d[i + j] / 256;
    let m = a.map((v, j) => v * k + bg[j] * (1 - k)); const l = .3 * m[0] + .59 * m[1] + .11 * m[2]; if (l > 78) m = m.map(v => v * 78 / l);
    return cache[key + k] = 'rgb(' + m.map(Math.round).join(' ') + ')'; } catch (e) { return ''; }
}
let on = '';
function sync() {
  const e = document.querySelector('#screen .edp:not(.scx):not(.sc) .edp-amb'), v = !e && document.querySelector('#screen .ev-edp:not(.sc) .ev-amb'), img = e || v;
  if (img && !img.complete) { img.addEventListener('load', sync, { once: true }); }
  const c = document.body.classList.contains('mobile') && img && img.complete && img.naturalWidth ? glow(img, e ? .62 : .42) : '';
  if (c === on) return; on = c; if (c) root.style.setProperty('--sb', c); else root.style.removeProperty('--sb');
}
const box = document.createElement('i'); box.className = 'sb-tint'; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box);
new MutationObserver(sync).observe(document.getElementById('screen'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
addEventListener('resize', sync); sync();
})();
