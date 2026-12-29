/* Venue map for events without seats: the zones of the venue, with the one you are in and the one you move to.
   Ticket upgrades use it on Choose a tier (small, no words), Choose your upgrade and Ticket details (js/upgrades.js). Styles: css/venue-map.css
   VMAP.html(kind, { cur, to, names, out (sold out), perks, mini, act, can, you (its label) }) draws it; VMAP.show(to) moves the highlight without a redraw (swiping the tier cards).
   kind: arena (a stage and three rings), stadium (a pitch), club (a floor with raised sides). It is a drawing, not to scale: a real
   event brings its own zones in the same shape: { d, at: [label x, y], pin: [x, y] } per tier, on a 350 x 194 board. */
(function () {
'use strict';
const P = (cx, cy, rx, ry, a) => (cx + rx * Math.cos(a * Math.PI / 180)).toFixed(1) + ' ' + (cy + ry * Math.sin(a * Math.PI / 180)).toFixed(1);
// a piece of a ring between two angles (0 is right, 90 is down), with a small gap left for the aisles
const ring = (cx, cy, r1, r2, a1, a2) => 'M' + P(cx, cy, r2[0], r2[1], a1) + 'A' + r2[0] + ' ' + r2[1] + ' 0 0 1 ' + P(cx, cy, r2[0], r2[1], a2) + 'L' + P(cx, cy, r1[0], r1[1], a2) + 'A' + r1[0] + ' ' + r1[1] + ' 0 0 0 ' + P(cx, cy, r1[0], r1[1], a1) + 'Z';
const box = (x, y, w, h, r) => 'M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 -' + r + ' ' + r + 'h-' + (w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 -' + r + ' -' + r + 'v-' + (h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' -' + r + 'Z';
const stage = '<path class="vm-stage" d="' + box(115, 6, 120, 26, 7) + '"/><text class="vm-st" x="175" y="23">STAGE</text>';
const KIND = {
  arena: { front: stage, zones: {
    vip: { d: ring(175, 8, [38, 32], [84, 68], 12, 168), at: [175, 60], pin: [218, 50] },
    prem: { d: ring(175, 8, [91, 75], [128, 112], 14, 166), at: [175, 103], pin: [252, 82] },
    ga1: { d: ring(175, 8, [135, 119], [172, 160], 16, 164), at: [175, 149], pin: [276, 122] } } },
  stadium: { front: '<path class="vm-stage" d="' + box(112, 54, 126, 64, 6) + '"/><path class="vm-line" d="M175 54v64M112 72h16v28h-16M238 72h-16v28h16"/><circle class="vm-line" cx="175" cy="86" r="12"/>', zones: {
    vip: { d: ring(175, 86, [84, 46], [160, 82], 62, 118), at: [175, 151], pin: [206, 146] },
    prem: { d: ring(175, 86, [84, 46], [160, 82], 242, 298) + ring(175, 86, [84, 46], [160, 82], 124, 146) + ring(175, 86, [84, 46], [160, 82], 34, 56), at: [175, 26], pin: [224, 24] },
    ga1: { d: ring(175, 86, [84, 46], [160, 82], 148, 212) + ring(175, 86, [84, 46], [160, 82], 328, 392), at: [54, 90], pin: [297, 78] } } },
  club: { front: stage, zones: {
    vip: { d: box(106, 40, 138, 40, 8), at: [175, 64], pin: [222, 60] },
    prem: { d: box(12, 40, 86, 112, 10) + box(252, 40, 86, 112, 10), at: [55, 100], pin: [295, 82] },
    ga1: { d: box(106, 88, 138, 64, 10), at: [138, 120], pin: [214, 114] } } },
};
const ORDER = ['ga1', 'prem', 'vip'];
const ICON = n => (window.LUCIDE && LUCIDE[n]) || '';
const glyph = (n, x, y, s) => '<svg class="vm-ic" x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON(n) + '</svg>';
let seq = 0; const LAB = {};   // what each map says to a screen reader, per zone moved to
// the way from the zone you are in to the zone you move to
const path = (z, f, t) => { const a = z[f].pin, b = z[t].pin, mx = Math.max(a[0], b[0]) + 26, my = (a[1] + b[1]) / 2; return 'M' + a[0] + ' ' + a[1] + 'Q' + mx + ' ' + my + ' ' + b[0] + ' ' + b[1]; };
const place = { arena: 'in front of the stage', stadium: 'on the halfway line', club: 'in front of the stage' };
function html(kind, o) {
  const K = KIND[kind] || KIND.arena, z = K.zones, id = 'vm' + (++seq), nm = o.names || {}, name = t => nm[t] || t, cur = o.cur, out = o.out || [], to = out.includes(o.to) ? '' : o.to;
  LAB[id] = v => (o.mini ? 'Venue map, ' + name(cur) + ' zone' : 'Venue map. ' + (cur ? 'You are in ' + name(cur) + ' now. ' : '') + (v && v !== cur ? name(v) + ' is the zone you move to' + (v === 'vip' ? ', ' + (place[kind] || place.arena) : '') + '.' : ''));
  const label = LAB[id](to);
  const zone = t => '<g class="vm-z' + (t === cur ? ' is-cur' : '') + (t === to ? ' is-to' : '') + (out.includes(t) ? ' is-out' : '') + '" data-z="' + t + '"' + (o.act && t !== cur && o.can && o.can.includes(t) ? ' data-act="' + o.act + '" data-t="' + t + '"' : '') + '><path class="vm-f" d="' + z[t].d + '"/><path class="vm-p" fill="url(#' + id + ')" d="' + z[t].d + '"/></g>';
  const tag = t => { const [x, y] = z[t].at, txt = name(t) + (out.includes(t) ? ' sold out' : ''), w = txt.length * 6.6 + 18; return '<g class="vm-t' + (t === cur ? ' is-cur' : '') + (t === to ? ' is-to' : '') + (out.includes(t) ? ' is-out' : '') + '" data-z="' + t + '" transform="translate(' + x + ' ' + y + ')"><rect x="' + (-w / 2).toFixed(1) + '" y="-10" width="' + w.toFixed(1) + '" height="20" rx="10"/><text y="4">' + txt + '</text></g>'; };
  // "You’re in GA1" already names the zone you hold (a stadium has two ends, so its label stays on the other one)
  // what comes with a zone, drawn where it is: lit when the zone on show includes it
  const spot = (k, ico, txt, x) => { const on = (o.perks || {})[k] || []; return '<g class="vm-s' + (on.includes(to) ? ' is-on' : '') + '" data-for="' + on.join(' ') + '" transform="translate(' + x + ' 162)"><rect width="100" height="30" rx="10"/>' + glyph(ico, 10, 7, 16) + '<text x="33" y="19.300">' + txt + '</text></g>'; };
  const spots = o.mini ? '' : spot('lounge', 'sofa', 'Lounge', 8) + spot('fast', 'zap', 'Fast-track', 242);
  const youT = o.you || 'You’re here', youW = Math.round(youT.length * 6 + 12);
  const you = o.mini || !cur ? '' : '<g class="vm-you" transform="translate(' + z[cur].pin.join(' ') + ')"><circle class="vm-ping" r="6"/><circle r="6"/><circle class="vm-dot" r="2.500"/><g class="vm-yt" transform="translate(0 21)"><rect x="' + (-youW / 2) + '" y="-10" width="' + youW + '" height="20" rx="10"/><text y="4">' + youT + '</text></g></g>';
  const way = o.mini || !cur ? '' : ORDER.filter(t => t !== cur && z[t]).map(t => '<g class="vm-w' + (t === to ? ' is-on' : '') + '" data-z="' + t + '"><path d="' + path(z, cur, t) + '"/><circle cx="' + z[t].pin[0] + '" cy="' + z[t].pin[1] + '" r="5"/></g>').join('');
  return '<div class="vmap' + (o.mini ? ' vmap--mini' : '') + '" data-kind="' + kind + '" data-to="' + (to || '') + '" data-id="' + id + '" data-out="' + out.join(' ') + '"><svg viewBox="' + (o.mini ? '0 0 350 172' : '0 0 350 194') + '" role="img" aria-label="' + label + '"><defs><pattern id="' + id + '" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.500" cy="4.500" r="1.300"/></pattern></defs>'
    + ORDER.map(zone).join('') + K.front + way + (o.mini ? '' : ORDER.filter(t => !(o.you && t === cur && kind !== 'stadium')).map(tag).join('')) + you + spots + '</svg>'
    + '</div>';
}
// move the highlight to another zone (the map on show keeps everything else)
function show(to, root) {
  (root || document).querySelectorAll('.vmap:not(.vmap--mini)').forEach(m => {
    if (m.dataset.out.split(' ').includes(to) || m.dataset.to === to) return; m.dataset.to = to;   // a sold-out zone never lights up
    if (LAB[m.dataset.id]) m.firstElementChild.setAttribute('aria-label', LAB[m.dataset.id](to));
    m.querySelectorAll('.vm-z,.vm-t').forEach(g => g.classList.toggle('is-to', g.dataset.z === to)); lit(m);
  });
}
function lit(m) {
  const to = m.dataset.to;
  m.querySelectorAll('.vm-s').forEach(s => s.classList.toggle('is-on', s.dataset.for.split(' ').includes(to)));
  m.querySelectorAll('.vm-w').forEach(w => w.classList.toggle('is-on', w.dataset.z === to));
}
window.VMAP = { html, show };
})();
