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
  // html2canvas ignores backdrop-filter (headers, tab bar, search bar): a first picture without those parts is blurred here and laid under each of them
  function findBlurs(root) {
    const out = [], R = root.getBoundingClientRect();
    [...root.querySelectorAll('*')].forEach(e => { e.removeAttribute('data-bf'); ['', '::before', '::after'].forEach(ps => {
      const cs = getComputedStyle(e, ps || null), bf = cs.backdropFilter || cs.webkitBackdropFilter; if (!bf || !/blur/.test(bf) || (ps && (cs.content === 'none' || cs.content === 'normal'))) return;
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return;
      const h = e.getBoundingClientRect(), z = h.width / e.offsetWidth || 1, n = v => (parseFloat(v) || 0) * z;   // z: the desktop phone frame may be drawn smaller
      const r = ps ? { left: h.left + n(cs.left), top: h.top + n(cs.top), width: n(cs.width), height: n(cs.height) } : h;
      if (r.width < 4 || r.height < 4 || r.left >= R.right || r.left + r.width <= R.left || r.top >= R.bottom || r.top + r.height <= R.top) return;
      const i = e.getAttribute('data-bf') || String(out.length); e.setAttribute('data-bf', i); out.push({ i, ps, bf, z, x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height, color: cs.backgroundColor, img: cs.backgroundImage }); }); });
    return out;
  }
  function paintBlurs(blurs, under, sc, page) {
    blurs.forEach(b => { const W = Math.round(b.w * sc), H = Math.round(b.h * sc), k = b.z * sc, rad = (parseFloat(/blur\(([\d.]+)px/.exec(b.bf)[1]) || 0) * k, pad = Math.ceil(rad * 2), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
      const t = document.createElement('canvas'), y = t.getContext('2d'); t.width = W + pad * 2; t.height = H + pad * 2; y.fillStyle = page; y.fillRect(0, 0, t.width, t.height); y.drawImage(under, pad - b.x * sc, pad - b.y * sc);
      if ('filter' in x) { x.filter = b.bf.replace(/blur\([\d.]+px\)/, 'blur(' + rad + 'px)'); x.drawImage(t, -pad, -pad); x.filter = 'none'; }
      else { const s = document.createElement('canvas'), f = Math.max(2, rad / 2); s.width = Math.ceil(t.width / f); s.height = Math.ceil(t.height / f); s.getContext('2d').drawImage(t, 0, 0, s.width, s.height); x.imageSmoothingQuality = 'high'; x.drawImage(s, -pad, -pad, t.width, t.height); }   // older Safari: small and back
      x.fillStyle = b.color; x.fillRect(0, 0, W, H); b.url = c.toDataURL('image/png'); });
  }
  // also ignored: text filled with a gradient (drawn as a block: use one of its colours), logos cut out with a mask (paint them once here) and text only for screen readers
  async function flattenMasks(root, sc) {
    const out = [], R = root.getBoundingClientRect(), rgb = v => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 1; x.fillStyle = v; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')'; }, add = (e, o) => { e.setAttribute('data-mk', out.length); out.push(Object.assign({ i: out.length }, o)); };
    for (const e of root.querySelectorAll('*')) { e.removeAttribute('data-mk'); const cs = getComputedStyle(e), r = e.getBoundingClientRect(); if (r.bottom < R.top || r.top > R.bottom) continue;
      if (/^rect\(0(px)?, 0(px)?, 0(px)?, 0(px)?\)$/.test(cs.clip)) { add(e, {}); continue; }
      if ((cs.webkitBackgroundClip || cs.backgroundClip) === 'text') { const last = cs.backgroundImage.split('gradient(').pop().match(/(?:rgba?|color)\([^)]*\)/g); add(e, { text: rgb((last && last[last.length >> 1]) || cs.color) }); continue; }
      const m = cs.maskImage || cs.webkitMaskImage, u = m && /^url\("?(.*?)"?\)$/.exec(m); if (!u || r.width < 4 || e.childElementCount || cs.backgroundColor === 'rgba(0, 0, 0, 0)') continue;
      try { const im = new Image(); im.src = u[1]; await im.decode(); const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.round(r.width * sc); c.height = Math.round(r.height * sc);
        const k = Math.min(c.width / im.naturalWidth, c.height / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; x.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h); x.globalCompositeOperation = 'source-in'; x.fillStyle = cs.backgroundColor; x.fillRect(0, 0, c.width, c.height); add(e, { url: c.toDataURL('image/png') }); } catch (err) { /* keep it as it was */ } }
    return out;
  }
  btn.addEventListener('click', async () => {
    btn.disabled = true; btn.textContent = 'Capturing…';
    try {
      await load();
      const ph = document.getElementById('phone'), sc = Math.max(2, Math.min(3, devicePixelRatio || 2));
      const masks = await flattenMasks(ph, sc), blurs = findBlurs(ph), page = getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim() || '#000';
      if (blurs.length) { const under = await html2canvas(ph, { scale: sc, useCORS: true, backgroundColor: null, logging: false, onclone: doc => { const st = doc.createElement('style'); st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}[data-bf],[data-bf] *,#phone .status,#phone .island,#phone .home-bar{visibility:hidden!important}'; doc.head.append(st); fixSrgb(doc); } }); paintBlurs(blurs, under, sc, page); }
      const clips = flattenClips(ph), grads = flattenGradients(ph, sc), insets = flattenInsets(ph);
      const canvas = await html2canvas(ph, { scale: sc, useCORS: true, backgroundColor: null, logging: false, onclone: doc => { const st = doc.createElement('style'); st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}#sheet-wrap,.vscrim{z-index:2147483000!important}'; doc.head.append(st); fixSrgb(doc);
        // html2canvas has already turned ::before and ::after into elements of its own here
        blurs.forEach(b => { const h = doc.querySelector('[data-bf="' + b.i + '"]'), e = !h ? null : b.ps === '::before' ? h.firstElementChild : b.ps === '::after' ? h.lastElementChild : h; if (!e) return;
          [['background-color', 'transparent'], ['background-image', (b.img !== 'none' ? (e.style.backgroundImage || doc.defaultView.getComputedStyle(e).backgroundImage) + ',' : '') + 'url(' + b.url + ')'], ['background-size', '100% 100%'], ['background-repeat', 'no-repeat'], ['background-position', '0 0']].forEach(p => e.style.setProperty(p[0], p[1], 'important')); });
        masks.forEach(m => { const e = doc.querySelector('[data-mk="' + m.i + '"]'); if (!e) return; if (m.url) { e.style.setProperty('background', 'url(' + m.url + ') 0 0/100% 100% no-repeat', 'important'); } else if (m.text) { e.style.setProperty('background', 'none', 'important'); e.style.setProperty('-webkit-text-fill-color', m.text, 'important'); e.style.setProperty('color', m.text, 'important'); } else e.style.setProperty('visibility', 'hidden', 'important'); });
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
