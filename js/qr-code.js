// Every QR in the prototype, both designs. A real code that scanners read: solid squares, black on white, never animated.
// Made to be read from far away: the smallest QR there is (21 x 21, so each square is as big as it can be), the strongest error
// correction the text leaves room for, and a small white margin on top of the box's own (a wide one makes the squares smaller, which costs more distance). Text: capitals, digits and - . / : up to 25 characters.
// qrCode(text, { quiet: white squares around the code, cls }) returns the SVG
window.qrCode = (function () {
'use strict';
const N = 21, SET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
const LEVELS = [{ max: 10, data: 9, bits: 2 }, { max: 16, data: 13, bits: 3 }, { max: 20, data: 16, bits: 0 }, { max: 25, data: 19, bits: 1 }];   // H, Q, M, L: 26 bytes in all, the rest is error correction
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 285; }
const mul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

function bytes(text, lv) {
  let b = ''; const put = (v, n) => { b += v.toString(2).padStart(n, '0'); };
  put(2, 4); put(text.length, 9);
  for (let i = 0; i < text.length; i += 2) { const p = SET.indexOf(text[i]); if (i + 1 < text.length) put(p * 45 + SET.indexOf(text[i + 1]), 11); else put(p, 6); }
  b += '0'.repeat(Math.min(4, lv.data * 8 - b.length)); while (b.length % 8) b += '0';
  const d = b.match(/.{8}/g).map(x => parseInt(x, 2)); for (let i = 0; d.length < lv.data; i++) d.push(i % 2 ? 17 : 236);
  const n = 26 - lv.data; let g = [1]; for (let i = 0; i < n; i++) { const h = g.concat(0); g.forEach((c, k) => { h[k + 1] ^= mul(c, EXP[i]); }); g = h; }
  const r = d.concat(Array(n).fill(0)); for (let i = 0; i < d.length; i++) { const f = r[i]; g.forEach((c, k) => { r[i + k] ^= mul(c, f); }); }
  return d.concat(r.slice(d.length));
}
const MASK = [(y, x) => (y + x) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y >> 1) + Math.floor(x / 3)) % 2, (y, x) => (y * x) % 2 + (y * x) % 3, (y, x) => ((y * x) % 2 + (y * x) % 3) % 2, (y, x) => ((y + x) % 2 + (y * x) % 3) % 2];
function grid(all, lv, m) {
  const q = Array.from({ length: N }, () => Array(N).fill(null));
  [[0, 0], [0, 14], [14, 0]].forEach(([oy, ox]) => { for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) if (q[oy + y] && q[oy + y][ox + x] !== undefined) { const d = Math.max(Math.abs(x - 3), Math.abs(y - 3)); q[oy + y][ox + x] = +(d === 3 || d < 2); } });
  for (let i = 8; i < 13; i++) q[6][i] = q[i][6] = +!(i % 2);
  let f = lv.bits << 3 | m, r = f << 10; for (let i = 14; i > 9; i--) if (r >> i & 1) r ^= 1335 << (i - 10); f = (f << 10 | r) ^ 21522;
  for (let i = 0; i < 15; i++) { const b = f >> i & 1; q[i < 6 ? i : i < 8 ? i + 1 : i + 6][8] = b; q[8][i < 8 ? 20 - i : i < 9 ? 7 : 14 - i] = b; }
  q[13][8] = 1;
  let k = 0, up = true; for (let c = 20; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < N; i++) { const y = up ? 20 - i : i; for (const x of [c, c - 1]) if (q[y][x] === null) { q[y][x] = (all[k >> 3] >> (7 - k % 8) & 1) ^ +!MASK[m](y, x); k++; } } up = !up; }
  return q;
}
// the mask that leaves the fewest long runs, solid blocks and look-alike corners, as the QR standard asks
function score(q) {
  let s = 0, dark = 0; const lines = [...q, ...q[0].map((_, x) => q.map(r => r[x]))].map(r => r.join(''));
  lines.forEach(l => { (l.match(/0{5,}|1{5,}/g) || []).forEach(r => { s += r.length - 2; }); for (let i = 0; i < 11; i++) if (/^(10111010000|00001011101)/.test(l.slice(i))) s += 40; });
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { dark += q[y][x]; if (y && x && q[y][x] === q[y - 1][x] && q[y][x] === q[y][x - 1] && q[y][x] === q[y - 1][x - 1]) s += 3; }
  return s + Math.floor(Math.abs(dark / (N * N) * 100 - 50) / 5) * 10;
}
return (text, { quiet = 1, cls = '' } = {}) => {
  const t = [...String(text).toUpperCase()].filter(c => SET.includes(c)).join('').slice(0, 25), lv = LEVELS.find(l => t.length <= l.max), all = bytes(t, lv);
  const q = MASK.map((_, m) => grid(all, lv, m)).map(g => [score(g), g]).sort((a, b) => a[0] - b[0])[0][1];
  let d = ''; q.forEach((r, y) => { for (let x = 0; x < N; x++) if (r[x]) { let n = 1; while (r[x + n]) n++; d += 'M' + x + ' ' + y + 'h' + n + 'v1h-' + n + 'z'; x += n; } });
  return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="' + -quiet + ' ' + -quiet + ' ' + (N + quiet * 2) + ' ' + (N + quiet * 2) + '" fill="#000" shape-rendering="crispEdges"><path d="' + d + '"/></svg>';
};
})();
