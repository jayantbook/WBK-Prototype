// "Copy screenshot": puts a PNG of the phone screen on the clipboard (downloads it if the browser blocks that).
(function () {
  const btn = document.getElementById('shot'); if (!btn) return;
  const H2C = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
  let loading = null, tm = 0;
  const ICO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>', setLbl = t => { btn.innerHTML = ICO + '<span>' + t + '</span>'; };
  const label = (t, ok) => { setLbl(t); btn.classList.toggle('ok', !!ok); clearTimeout(tm); tm = setTimeout(() => { setLbl('Screenshot'); btn.classList.remove('ok'); }, 2200); };
  const load = () => window.html2canvas ? Promise.resolve() : (loading = loading || new Promise((res, rej) => { const s = document.createElement('script'); s.src = H2C; s.onload = res; s.onerror = () => { loading = null; rej(new Error('load')); }; document.head.append(s); }));
  const download = blob => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'screen-' + (S.screen || 'app') + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  // html2canvas ignores clip-path, so a card clipped from the bottom (the pinned card strip) is replayed as a shorter box
  function flattenClips(root) {
    const out = [];
    [...root.querySelectorAll('*')].forEach(e => {
      e.removeAttribute('data-clip');
      const m = /^inset\(([^)]*)\)$/.exec(getComputedStyle(e).clipPath); if (!m || /round/.test(m[1])) return;
      const p = m[1].trim().split(/\s+/).map(parseFloat), b = p.length === 1 ? p[0] : p.length === 2 ? p[0] : p[2];
      if (!(b > 0)) return;
      e.setAttribute('data-clip', out.length); out.push({ i: out.length, h: Math.max(0, Math.round((e.getBoundingClientRect().height - b) * 100) / 100) });
    });
    return out;
  }
// html2canvas draws angled gradients as blocky bands and ignores filter:blur, so the browser paints those once as bitmaps
  function flattenGradients(root, sc) {
    const out = [], num = v => parseFloat(v);
    [...root.querySelectorAll('*')].forEach(e => {
      e.removeAttribute('data-grad');
      const cs = getComputedStyle(e), bg = cs.backgroundImage;
      if (e.matches('.pkc .gf') && /blur/.test(cs.filter)) {
        const big = /blur\(([\d.]+)px/.exec(cs.filter), op = num(cs.opacity) || 1;
        if (big && num(big[1]) >= 4) {
          const i = out.length, r = e.getBoundingClientRect(), pad = 10, W = r.width + pad * 2, H = r.height + pad * 2, c = document.createElement('canvas'); c.width = Math.round(W * sc); c.height = Math.round(H * sc);
          const x = c.getContext('2d'), g = x.createRadialGradient(c.width / 2, c.height / 2, 0, c.width / 2, c.height / 2, c.width / 2);
          g.addColorStop(0, 'rgba(179,224,0,' + (0.42 * op) + ')'); g.addColorStop(0.45, 'rgba(179,224,0,' + (0.3 * op) + ')'); g.addColorStop(1, 'rgba(179,224,0,0)'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
          const url = c.toDataURL('image/png');
          e.setAttribute('data-grad', i);
          out.push({ i, apply: n => { n.style.filter = 'none'; n.style.opacity = '1'; n.style.transform = 'none'; n.style.left = (num(cs.left) - pad) + 'px'; n.style.top = (num(cs.top) - pad) + 'px'; n.style.width = W + 'px'; n.style.height = H + 'px'; n.style.backgroundImage = 'url(' + url + ')'; n.style.backgroundSize = '100% 100%'; n.style.backgroundRepeat = 'no-repeat'; [...n.children].forEach(k => (k.style.visibility = 'hidden')); } });
        } else { e.setAttribute('data-grad', out.length); out.push({ i: out.length, apply: n => { n.style.filter = 'none'; } }); }
        return;
      }
      if (!/^linear-gradient\(/.test(bg) || (bg.match(/gradient\(/g) || []).length !== 1 || /url\(/.test(bg)) return;
      const inner = bg.slice(bg.indexOf('(') + 1, bg.lastIndexOf(')')), parts = []; let depth = 0, cur = '';
      for (const ch of inner) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && !depth) { parts.push(cur.trim()); cur = ''; } else cur += ch; }
      parts.push(cur.trim());
      let ang = 180; if (/^-?[\d.]+deg$/.test(parts[0])) ang = num(parts.shift()); else if (/^to /.test(parts[0])) { const t = parts.shift(); ang = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270 }[t]; if (ang === undefined) return; }
      const stops = parts.map(p => { const m = /^(.*?)(?:\s+(-?[\d.]+)%)?$/.exec(p); return { c: m[1], p: m[2] === undefined ? null : num(m[2]) / 100 }; });
      if (stops.length < 2 || stops.some(t => /px|calc/.test(t.c))) return;
      if (stops[0].p === null) stops[0].p = 0; if (stops[stops.length - 1].p === null) stops[stops.length - 1].p = 1;
      for (let k = 1; k < stops.length - 1; k++) if (stops[k].p === null) { let j = k; while (stops[j].p === null) j++; const a0 = stops[k - 1].p, a1 = stops[j].p; for (let q = k; q < j; q++) stops[q].p = a0 + (a1 - a0) * (q - k + 1) / (j - k + 1); }
      const r = e.getBoundingClientRect(), W = Math.round(r.width * sc), H = Math.round(r.height * sc); if (!W || !H || W * H > 4e6) return;
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), th = ang * Math.PI / 180, dx = Math.sin(th), dy = -Math.cos(th), len = Math.abs(W * dx) + Math.abs(H * dy);
      const g = x.createLinearGradient(W / 2 - dx * len / 2, H / 2 - dy * len / 2, W / 2 + dx * len / 2, H / 2 + dy * len / 2);
      try { stops.forEach(t => g.addColorStop(Math.min(1, Math.max(0, t.p)), t.c)); } catch (err) { return; }
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const url = c.toDataURL('image/png'), i = out.length; e.setAttribute('data-grad', i);
      out.push({ i, apply: n => { n.style.backgroundImage = 'url(' + url + ')'; n.style.backgroundSize = '100% 100%'; n.style.backgroundRepeat = 'no-repeat'; } });
    });
    return out;
  }
// html2canvas paints inset box-shadows as big wrong-coloured blocks: replay a plain inset ring as a border, drop the rest
  function flattenInsets(root) {
    const out = [];
    [...root.querySelectorAll('*')].forEach(e => {
      e.removeAttribute('data-inset');
      const bs = getComputedStyle(e).boxShadow; if (!/inset/.test(bs)) return;
      const layers = bs.split(/,(?![^(]*\))/).map(l => l.trim()); let ring = null;
      if (layers.length === 1) { const m = /^(rgba?\([^)]*\))\s+0px\s+0px\s+0px\s+([\d.]+)px\s+inset$/.exec(layers[0]); if (m) ring = { c: m[1], n: parseFloat(m[2]) }; }
      const i = out.length; e.setAttribute('data-inset', i);
      out.push({ i, c: ring && ring.c, n: ring && ring.n, r: getComputedStyle(e).borderRadius });
    });
    return out;
  }
  // Newer Chrome reports color-mix() colours as color(srgb r g b / a), which html2canvas 1.4.1 cannot parse (capture fails): replay them as rgba()
  function fixSrgb(doc) {
    const win = doc.defaultView, re = /color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+%?))?\)/g;
    const rep = v => v.replace(re, (m, r, g, b, a) => 'rgba(' + Math.round(r * 255) + ',' + Math.round(g * 255) + ',' + Math.round(b * 255) + ',' + (a === undefined ? 1 : /%$/.test(a) ? parseFloat(a) / 100 : +a) + ')');
    const P = ['color', 'backgroundColor', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'outlineColor', 'textDecorationColor', 'boxShadow', 'backgroundImage', 'textShadow', 'fill', 'stroke', 'webkitTextStrokeColor', 'webkitTextFillColor', 'caretColor', 'columnRuleColor', 'textEmphasisColor'];
    const dash = p => p.replace(/[A-Z]/g, m => '-' + m.toLowerCase()).replace(/^webkit-/, '-webkit-');
    doc.querySelectorAll('*').forEach(e => { const cs = win.getComputedStyle(e); P.forEach(p => { const v = cs[p]; if (v && v.indexOf('color(') > -1) e.style.setProperty(dash(p), rep(v), 'important'); }); });
    // pseudo-elements (e.g. the sheet's drag handle) carry color() too: override them through a rule
    const css = []; let n = 0;
    doc.querySelectorAll('*').forEach(e => ['::before', '::after'].forEach(ps => { const cs = win.getComputedStyle(e, ps); if (cs.content === 'none' || cs.content === 'normal') return;
      const fix = P.filter(p => cs[p] && cs[p].indexOf('color(') > -1).map(p => dash(p) + ':' + rep(cs[p]) + '!important'); if (!fix.length) return;
      const id = e.getAttribute('data-srgb') || String(n++); e.setAttribute('data-srgb', id); css.push('[data-srgb="' + id + '"]' + ps + '{' + fix.join(';') + '}'); }));
    if (css.length) { const st = doc.createElement('style'); st.textContent = css.join(''); doc.head.append(st); }
  }
  btn.addEventListener('click', async () => {
    btn.disabled = true; btn.textContent = 'Capturing…';
    try {
      await load();
      const ph = document.getElementById('phone'), sc = Math.max(2, Math.min(3, devicePixelRatio || 2));
      const clips = flattenClips(ph), grads = flattenGradients(ph, sc), insets = flattenInsets(ph);
      const canvas = await html2canvas(ph, { scale: sc, useCORS: true, backgroundColor: null, logging: false, onclone: doc => { const st = doc.createElement('style'); st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}#sheet-wrap,.vscrim{z-index:2147483000!important}'; doc.head.append(st); fixSrgb(doc);
        insets.forEach(d => { const e = doc.querySelector('[data-inset="' + d.i + '"]'); if (!e) return; e.style.setProperty('box-shadow', 'none', 'important'); if (d.n && !/^(IMG|INPUT|BR|HR)$/.test(e.tagName)) { if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; const o = doc.createElement('i'); o.style.cssText = 'position:absolute;inset:0;pointer-events:none;box-sizing:border-box;border:' + d.n + 'px solid ' + d.c + ';border-radius:' + d.r; e.append(o); } });
        grads.forEach(d => { const e = doc.querySelector('[data-grad="' + d.i + '"]'); if (e) d.apply(e); });
        clips.forEach(d => { const e = doc.querySelector('[data-clip="' + d.i + '"]'); if (e) { e.style.clipPath = 'none'; e.style.height = d.h + 'px'; e.style.overflow = 'hidden'; } }); } });
      const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); label('Copied to clipboard', true); }
      catch (e) { download(blob); label('Saved as PNG', true); }
    } catch (e) { console.warn('Screenshot failed:', e && (e.stack || e.message || e)); label('Could not capture'); }
    btn.disabled = false;
  });
})();
