/* WBK component library engine.
   - Boots the real prototype (../index.html) in a hidden same-origin iframe and borrows its live renderers
     (SCREENS, SHEETS, hdr, card, logRow, ic, sar ...), so samples are produced by the real code and never go stale.
   - Reads registry.js (window.LIB_REGISTRY) and renders the page.
   - Exposes window.LIB (renderAll(), report(), audit()) for verification. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cls = c => String(c).replace(/^\./, '');

  let P = null, SH = null, SC = null;
  const cache = {};

  /* ---------- the API handed to every entry's renders(X) ---------- */
  const X = {
    get P() { return P; },
    esc,
    /** value of a global (const/let/function) of the prototype, e.g. X.g('ZONES') */
    g: name => P.eval(name),
    /** call a prototype function: X.call('hdr', {...}) */
    call: (name, ...a) => P.eval(name)(...a),
    ic: (n, s = 20) => P.eval('ic')(n, s),
    sar: (n, c = '') => P.eval('sar')(n, c),
    /** Lucide icon (the prototype's lu() lives inside an IIFE, same markup) */
    lu: (n, s = 20) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ((P.LUCIDE || {})[n] || '') + '</svg>',
    /** full HTML of a real screen ('sc:vcashpg') or sheet ('sh:fshare') */
    src(k) {
      if (cache[k] !== undefined) return cache[k];
      const [t, n] = k.split(':'); let h = '';
      try { h = (t === 'sh' ? SH : SC)[n](); } catch (e) { h = ''; cache[k] = h; throw new Error('Real renderer ' + k + ' failed: ' + e.message); }
      return (cache[k] = h);
    },
    /** like src() but never cached (use inside X.ctx) */
    fresh(k) { const [t, n] = k.split(':'); return (t === 'sh' ? SH : SC)[n](); },
    /** Run fn with the prototype temporarily in a flow / scenario, then restore it.
        X.ctx({flow:'wallet', sc:{bal:'low'}}, () => X.fresh('sc:wwal')) : sc keys are the sidebar scenario groups (data-sk). */
    ctx(o, fn) {
      const d = P.document, prev = d.body.dataset.flow, undo = [];
      if (o.flow) d.body.dataset.flow = o.flow;
      /* wallet samples are the Redesign (v2) version regardless of the stored preference; restored afterwards */
      let prevVer = null;
      if (o.flow === 'wallet') {
        const vb = [...d.querySelectorAll('[data-wv]')], on = vb.find(b => b.classList.contains('on')), want = vb.find(b => b.dataset.wv === (o.ver || 'v2'));
        if (want && on !== want) { want.click(); prevVer = on; }
      }
      /* o.cur: wallet currency ('SAR' | 'MAD'), switched through the real Wallets sheet row, restored afterwards */
      let prevCur = null;
      const pickCur = c => {
        const Sx = P.eval('S'), keep = Sx.sheet; Sx.sheet = 'wwallets'; P.eval('draw')();
        const cur = d.querySelector('#sheet-wrap .w-wr.on'), row = d.querySelector('#sheet-wrap .w-wr[data-cur="' + c + '"]');
        const was = cur && cur.dataset.cur; if (row && was !== c) row.click(); else { Sx.sheet = keep; P.eval('draw')(); }
        return was;
      };
      if (o.cur) prevCur = pickCur(o.cur);
      for (const [k, v] of Object.entries(o.sc || {})) {
        const g = d.querySelector('[data-sk="' + k + '"]'); if (!g) continue;
        const cur = g.querySelector('button.on'), b = g.querySelector('[data-v="' + v + '"]');
        if (b && b !== cur) { b.click(); undo.push(cur); }
      }
      try { return fn(); } finally { undo.forEach(b => b && b.click()); if (o.cur && prevCur && prevCur !== o.cur) pickCur(prevCur); if (prevVer) prevVer.click(); if (o.flow) d.body.dataset.flow = prev; }
    },
    /** Drive the real prototype: open screen 'sc:name', click the elements with these data-act values in order, return the screen's HTML, then restore the previous screen.
        Use only for states a real tap reaches (e.g. X.drive('sc:pxscan', ['px_field'], ['back']) = number pad open). Prime X.src(k) first if you also need the default state. */
    drive(k, acts, undo) {
      const d = P.document, Sx = P.eval('S'), prev = { screen: Sx.screen, sheet: Sx.sheet };
      Sx.screen = k.split(':')[1]; Sx.sheet = null; P.eval('draw')();
      const tap = a => { const b = d.querySelector('#screen [data-act="' + a + '"]'); if (b) b.click(); };
      try { (acts || []).forEach(tap); const out = d.querySelector('#screen').innerHTML; (undo || []).forEach(tap); return out; }
      finally { Sx.screen = prev.screen; Sx.sheet = prev.sheet; P.eval('draw')(); }
    },
    /** outerHTML of the n-th element matching sel inside a real screen/sheet */
    pick(k, sel, n = 0) {
      const t = document.createElement('template'); t.innerHTML = X.src(k);
      const el = t.content.querySelectorAll(sel)[n];
      if (!el) throw new Error('No "' + sel + '" in ' + k);
      return el.outerHTML;
    },
    /** outerHTML of an element of the live prototype page (sidebar etc.) */
    dom(sel) { const el = P.document.querySelector(sel); if (!el) throw new Error('No "' + sel + '" in the live page'); return el.outerHTML; },
    /** outerHTML of every element matching sel in the live prototype page */
    domAll(sel) { return [...P.document.querySelectorAll(sel)].map(e => e.outerHTML).join(''); },
    /** edit the first element of an html string: X.mod(html, el => el.classList.add('on')) */
    mod(html, fn) { const t = document.createElement('template'); t.innerHTML = html.trim(); const el = t.content.firstElementChild; fn(el, t.content); return el.outerHTML; },
    /** same, but returns the whole fragment */
    modAll(html, fn) { const t = document.createElement('template'); t.innerHTML = html.trim(); fn(t.content); const d = document.createElement('div'); d.append(t.content); return d.innerHTML; },
    css: () => scanCss(),
    owners: k => topOwners(k),
    /** [[value, count]...] sorted by count desc */
    top: (o, k = 12) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k),
    totals: () => { if (!RULES) buildRules(); return TOTALS; },
    status: () => P.eval('status')(),
    state: () => P.eval('S')
  };

  /* ---------- frames ---------- */
  function frame(html, v, e) {
    const kind = v.frame || e.frame || 'comp';
    const extra = v.cls || e.cls || '';
    const sc = v.screenCls ? ' ' + v.screenCls : '';
    if (kind === 'screen') return '<div class="lib-ph phone ' + extra + '"><div class="screen' + sc + '" id="screen">' + html + X.status() + '</div></div>';
    if (kind === 'sheet') return '<div class="lib-ph phone ' + extra + '" data-scrolled="' + (v.scrolled ? 1 : 0) + '"><div class="screen' + sc + '" id="screen">' + (v.bg || '') + '</div><div class="sheet-wrap" id="sheet-wrap" data-shown="lib">' + html + '</div></div>';
    if (kind === 'free') return '<div class="lib-cv ' + extra + '">' + html + '</div>';
    return '<div class="lib-cv ' + extra + '"><div class="screen lib-screen' + sc + '" id="screen">' + html + '</div></div>';
  }

  /* ---------- DS3 literal-colour audit (reads the real stylesheets) ---------- */
  let RULES = null;
  const LIT = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/i;
  const PROPS = /^(color|background|background-color|background-image|border|border-[a-z-]*|outline|outline-color|box-shadow|text-shadow|fill|stroke|caret-color|accent-color)$/;
  const TOTALS = {};
  function buildRules() {
    RULES = {};
    const visit = (rules, sheet) => {
      for (const r of rules) {
        if (r.cssRules && !r.selectorText) { visit(r.cssRules, sheet); continue; }
        if (!r.selectorText || !r.style) continue;
        (TOTALS[sheet] = TOTALS[sheet] || [0, 0])[0]++;
        const bad = [];
        for (const m of r.cssText.replace(/^[^{]*\{/, '').replace(/\}\s*$/, '').split(';')) {
          const i = m.indexOf(':'); if (i < 0) continue;
          const p = m.slice(0, i).trim().toLowerCase(); let v = m.slice(i + 1).trim();
          if (!PROPS.test(p)) continue;
          v = v.replace(/var\([^()]*(\([^()]*\)[^()]*)*\)/g, 'var()');
          const hit = v.match(LIT); if (hit) bad.push(p + ': ' + hit[0]);
        }
        if (!bad.length) continue;
        TOTALS[sheet][1]++;
        const names = new Set([...r.selectorText.matchAll(/\.([A-Za-z_][\w-]*)/g)].map(m => m[1]));
        for (const n of names) (RULES[n] = RULES[n] || []).push({ sel: r.selectorText.length > 90 ? r.selectorText.slice(0, 90) + '…' : r.selectorText, file: sheet, bad });
      }
    };
    for (const ss of document.styleSheets) {
      let rules; try { rules = ss.cssRules; } catch (e) { continue; }
      const name = (ss.href || '').split('/').pop().split('?')[0];
      if (!/^(styles|ds3|upgrades|wallet|physical|cashhelp|sheet)\.css$/.test(name)) continue;
      visit(rules, name);
    }
  }
  /* One pass over the real CSS for the Foundations entries: token usage, spacing/radius/shadow/blur/motion/type histograms, offenders. */
  let CSSI = null;
  function scanCss() {
    if (CSSI) return CSSI;
    const I = CSSI = { defined: {}, used: {}, space: {}, radius: {}, shadow: {}, blur: {}, dur: {}, ease: {}, font: {}, safe: [], offenders: [], files: {} };
    const inc = (o, k) => { o[k] = (o[k] || 0) + 1; };
    const visit = (rules, file) => {
      for (const r of rules) {
        if (r.cssRules && !r.selectorText) { visit(r.cssRules, file); continue; }
        if (!r.style || !r.selectorText) continue;
        const css = r.cssText, body = css.replace(/^[^{]*\{/, '');
        for (let i = 0; i < r.style.length; i++) { const p = r.style[i]; if (p.startsWith('--') && !(p in I.defined)) I.defined[p] = r.style.getPropertyValue(p).trim(); }
        for (const m of body.matchAll(/var\((--[\w-]+)/g)) inc(I.used, m[1]);
        for (const m of body.matchAll(/(?:^|[{;\s])(padding|margin|gap|row-gap|column-gap)(?:-[a-z]+)?\s*:\s*([^;}]+)/g)) for (const n of m[2].matchAll(/(-?\d+(?:\.\d+)?)px/g)) inc(I.space, Math.abs(+n[1]));
        for (const m of body.matchAll(/border(?:-[a-z]+)*-radius\s*:\s*([^;}]+)/g)) for (const n of m[1].matchAll(/(\d+(?:\.\d+)?)px/g)) inc(I.radius, +n[1]);
        for (const m of body.matchAll(/(?:^|[{;\s])box-shadow\s*:\s*([^;}]+)/g)) if (!/^none/.test(m[1].trim())) inc(I.shadow, m[1].trim().replace(/\s+/g, ' ').slice(0, 110));
        for (const m of body.matchAll(/blur\((\d+(?:\.\d+)?)px\)/g)) inc(I.blur, m[1] + 'px');
        for (const m of body.matchAll(/(?:transition|animation)(?:-duration)?\s*:\s*([^;}]+)/g)) { for (const d of m[1].matchAll(/(?:^|\s)(\d*\.?\d+)(ms|s)\b/g)) inc(I.dur, d[1] + d[2]); for (const e of m[1].matchAll(/cubic-bezier\([^)]*\)|\b(ease-in-out|ease-in|ease-out|ease|linear)\b/g)) inc(I.ease, e[0].replace(/\s+/g, '')); }
        for (const m of body.matchAll(/(?:^|[{;\s])font-size\s*:\s*(\d+(?:\.\d+)?)px/g)) inc(I.font, m[1]);
        if (/safe-area-inset/.test(body)) I.safe.push(file + '  ' + r.selectorText.slice(0, 80) + '  { ' + (body.match(/[a-z-]+\s*:[^;}]*safe-area-inset[^;}]*/) || [''])[0].trim() + ' }');
        let n = 0;
        for (const dcl of body.replace(/\}\s*$/, '').split(';')) { const i = dcl.indexOf(':'); if (i < 0) continue; const p = dcl.slice(0, i).trim().toLowerCase(); if (!PROPS.test(p)) continue; if (LIT.test(dcl.slice(i + 1).replace(/var\([^()]*(\([^()]*\)[^()]*)*\)/g, 'var()'))) n++; }
        if (n) I.offenders.push({ file, sel: r.selectorText.length > 70 ? r.selectorText.slice(0, 70) + '…' : r.selectorText, n });
      }
    };
    for (const ss of document.styleSheets) {
      let rules; try { rules = ss.cssRules; } catch (e) { continue; }
      const name = (ss.href || '').split('/').pop().split('?')[0];
      if (!/^(styles|ds3|upgrades|wallet|physical|cashhelp|sheet)\.css$/.test(name)) continue;
      visit(rules, name);
    }
    I.offenders.sort((a, b) => b.n - a.n);
    return I;
  }
  /* Offenders grouped by the first class in the selector (top owners of colour literals) */
  function topOwners(k = 14) {
    const I = scanCss(), m = {};
    for (const o of I.offenders) { const c = (o.sel.match(/\.([A-Za-z_][\w-]*)/) || [, o.sel])[1]; const key = o.file + ' .' + c; m[key] = (m[key] || 0) + o.n; }
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, k);
  }

  function auditEntry(e) {
    const ov = $('#libAtomic');
    if (ov) ov.innerHTML = LV().map((l, i) => { const inf = (window.LIB_LEVEL_INFO || {})[l] || {}, c = REG.filter(e => e.level === l).length; return '<a class="lib-lvc" href="library/index.html#' + esc(lvId(l)) + '" data-cat-go="' + esc(lvId(l)) + '"><i class="lib-lvn">' + (i + 1) + '</i><b>' + esc(l) + '</b><em>' + c + '</em><span>' + esc(inf.rule || '') + '</span><small>e.g. ' + esc(inf.example || '') + '</small></a>'; }).join('');
    if (!RULES) buildRules();
    const seen = new Set(), items = [];
    for (const c of (e.classes || []).map(cls)) for (const r of (RULES[c] || [])) {
      const key = r.file + r.sel + r.bad.join('|'); if (seen.has(key)) continue; seen.add(key); items.push(r);
    }
    return items;
  }
  const inlineLit = html => [...html.matchAll(/style="([^"]*)"/g)].map(m => m[1]).filter(s => LIT.test(s.replace(/var\([^()]*\)/g, ''))).length;

  /* ---------- render ---------- */
  const REPORT = {}, SNIPS = {};
  function renderEntry(e) {
    const rep = REPORT[e.id] = { id: e.id, variants: 0, ok: 0, empty: [], errors: [], inline: 0 };
    let vars = [];
    try { vars = e.renders(X) || []; } catch (err) { rep.errors.push(err.message); }
    SNIPS[e.id] = [];
    const parts = vars.map((v, vi) => {
      rep.variants++;
      SNIPS[e.id][vi] = v.html || '';
      let h = v.html;
      if (v.error) { rep.errors.push(v.label + ': ' + v.error); return '<div class="lib-var"><div class="lib-vl"><b>' + esc(v.label) + '</b></div><div class="lib-err">' + esc(v.error) + '</div></div>'; }
      if (!h || !String(h).trim()) { rep.empty.push(v.label); return '<div class="lib-var"><div class="lib-vl"><b>' + esc(v.label) + '</b></div><div class="lib-empty">Nothing rendered.</div></div>'; }
      rep.ok++; rep.inline += inlineLit(String(h));
      return '<div class="lib-var"><div class="lib-vl"><b>' + esc(v.label) + '</b>' + (v.state ? '<i>' + esc(v.state) + '</i>' : '') + (v.note ? '<span>' + esc(v.note) + '</span>' : '') + '<button class="lib-copy lib-copy-s" data-snip="' + esc(e.id) + ':' + vi + '">Copy HTML</button></div>' + frame(h, v, e) + '</div>';
    });
    if (rep.errors.length && !parts.length) parts.push('<div class="lib-var"><div class="lib-err">' + esc(rep.errors.join(' | ')) + '</div></div>');
    return parts.join('');
  }

  function list(arr) { return arr && arr.length ? '<ul>' + arr.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '<span class="lib-d">–</span>'; }
  const codes = arr => (arr || []).map(c => '<code>' + esc(c) + '</code>').join(' ') || '–';
  function statusBadge(s) { return '<span class="lib-badge ' + (s === 'core' ? 'core' : s === 'new' ? 'new' : 'area') + '">' + esc(s) + '</span>'; }

  const HREF = id => 'library/index.html#' + id;   /* resolves through <base href="../"> so it also works in a new tab */
  const USEDIN = {};   /* id -> ids of entries that list it in composedOf (filled at boot) */
  const idLinks = ids => ids.map(i => { const t = (window.LIB_REGISTRY || []).find(x => x.id === i); return t ? '<a class="lib-ln" href="' + HREF(i) + '" data-go="' + esc(i) + '" title="' + esc(t.level) + '">' + esc(t.name) + '</a>' : '<span class="lib-bad">' + esc(i) + '?</span>'; }).join(' ');
  function entryShell(e, prev, next) {
    const aud = auditEntry(e), src0 = [].concat(e.source || [])[0] || '';
    return '<article class="lib-entry" id="' + esc(e.id) + '" data-id="' + esc(e.id) + '">' +
      '<div class="lib-en lib-sticky"><h3><a href="' + HREF(e.id) + '" data-go="' + esc(e.id) + '" title="Permanent link">' + esc(e.name) + '</a></h3><span class="lib-badge lib-lv lv-' + esc(e.level) + '" title="Atomic design level">' + esc(e.level.replace(/s$/, '')) + '</span>' + statusBadge(e.status) + '<span class="lib-id">' + esc(e.id) + '</span>' +
      (src0 ? '<span class="lib-src" title="' + esc([].concat(e.source || []).join(' | ')) + '">' + esc(src0) + '</span>' : '') +
      '<span class="lib-pn">' + (prev ? '<a class="lib-copy" href="' + HREF(prev.id) + '" data-go="' + esc(prev.id) + '" title="Previous: ' + esc(prev.name) + '" aria-label="Previous component: ' + esc(prev.name) + '">&larr;</a>' : '') + (next ? '<a class="lib-copy" href="' + HREF(next.id) + '" data-go="' + esc(next.id) + '" title="Next: ' + esc(next.name) + '" aria-label="Next component: ' + esc(next.name) + '">&rarr;</a>' : '') + '</span>' +
      '<button class="lib-copy" data-copy="' + esc(e.id) + '">Copy reference</button><button class="lib-copy" data-link="' + esc(e.id) + '" title="Copy a permanent link to this component">Copy link</button></div>' +
      '<div class="lib-eh">' +
      '<p class="lib-d">' + esc(e.description) + '</p><p class="lib-when"><b>When to use:</b> ' + esc(e.whenToUse) + '</p></div>' +
      '<div class="lib-strip" data-slot="samples"><div class="lib-empty">Loading samples…</div></div>' +
      '<div class="lib-body">' +
        '<div class="lib-guide">' +
          (e.anatomy ? '<div class="lib-blk"><div class="lib-k">Anatomy</div><div class="lib-v">' + list(e.anatomy) + '</div></div>' : '') +
          (e.dos || e.donts ? '<div class="lib-dd">' + (e.dos ? '<div class="lib-blk lib-ok"><div class="lib-k lib-do">Do</div><div class="lib-v">' + list(e.dos) + '</div></div>' : '') + (e.donts ? '<div class="lib-blk lib-no"><div class="lib-k lib-dont">Don\'t</div><div class="lib-v">' + list(e.donts) + '</div></div>' : '') + '</div>' : '') +
          (e.notes ? '<div class="lib-blk"><div class="lib-k">Notes</div><div class="lib-v">' + esc(e.notes) + '</div></div>' : '') +
          (!e.anatomy && !e.dos && !e.donts && !e.notes ? '<div class="lib-blk"><div class="lib-v lib-d">No anatomy or do / don\'t written yet. See the details on the right and the developer details below.</div></div>' : '') +
        '</div>' +
        '<aside class="lib-glance" aria-label="At a glance">' +
          (e.composedOf && e.composedOf.length ? '<div class="lib-blk"><div class="lib-k">Built from</div><div class="lib-v">' + idLinks(e.composedOf) + '</div></div>' : '') +
          (USEDIN[e.id] && USEDIN[e.id].length ? '<div class="lib-blk"><div class="lib-k">Used in</div><div class="lib-v">' + idLinks(USEDIN[e.id]) + '</div></div>' : '') +
          '<div class="lib-blk"><div class="lib-k">Variants</div><div class="lib-v">' + list(e.props) + '</div></div>' +
          '<div class="lib-blk"><div class="lib-k">States</div><div class="lib-v">' + list(e.states) + '</div></div>' +
        '</aside>' +
      '</div>' +
      (e.measure ? '<div class="lib-spec"><div class="lib-k">Measured live from the computed styles</div><div class="lib-v" data-measure></div></div>' : '') +
      '<details class="lib-dev"><summary>Developer details <span>source, classes, DS3 tokens, CSS audit</span></summary><div class="lib-meta">' +
      '<div><div class="lib-k">Source</div><div class="lib-v">' + codes([].concat(e.source || [])) + '</div></div>' +
      '<div><div class="lib-k">Classes</div><div class="lib-v">' + codes(e.classes) + '</div></div>' +
      '<div><div class="lib-k">DS3 tokens used</div><div class="lib-v">' + codes(e.dsTokens) + '</div></div>' +
      '<div><div class="lib-k">Added</div><div class="lib-v">' + esc(e.addedBy || '') + ' · ' + esc(e.dateAdded || '') + (e.dateUpdated ? ' · updated ' + esc(e.dateUpdated) : '') + '</div></div>' +
      (e.related && e.related.length ? '<div><div class="lib-k">Related</div><div class="lib-v">' + e.related.map(r => '<a data-go="' + esc(r) + '" class="lib-ln">' + esc(r) + '</a>').join('') + '</div></div>' : '') +
      '<details class="lib-aud"><summary data-aud="' + esc(e.id) + '">DS3 audit: ' + (aud.length ? '<span class="lib-badge bad">' + aud.length + ' rule' + (aud.length > 1 ? 's' : '') + ' with colour literals</span>' : '<span class="lib-badge core">token-clean CSS</span>') + '<span data-inl></span></summary>' +
      (aud.length ? '<pre>' + esc(aud.map(r => r.file + '  ' + r.sel + '\n    ' + r.bad.join('\n    ')).join('\n')) + '</pre>' : '') + '</details>' +
      '</div></details>' +
      '</div></article>';
  }

  /* Same behaviour as ../js/sheet.js for sheet samples: template classes, header / footer spacers, blur once scrolled or scrollable.
     A variant with scrolled:true scrolls the content so the header blur is visible. */
  function applySheetTemplate(root, scrolled) {
    root.querySelectorAll('.drawer').forEach(d => {
      const dh = d.querySelector(':scope>.dh'), db = d.querySelector(':scope>.db');
      if (!dh || !db || d.classList.contains('u-sheet')) return;
      const ft = d.querySelector(':scope>.fdock, :scope>.u-foot');
      d.classList.add('sh-t');
      if (!dh.querySelector('.h22, .h18, .ttl, .uph-t, small, b')) d.classList.add('sh-notitle');
      const bg = getComputedStyle(d).backgroundColor; if (bg && bg !== 'rgba(0, 0, 0, 0)') d.style.setProperty('--sh-bg', bg);
      const upd = () => {
        const hh = d.classList.contains('sh-notitle') ? 0 : dh.offsetHeight, ff = ft ? ft.offsetHeight : 0;
        d.style.setProperty('--sh-h', hh + 'px'); d.style.setProperty('--sf-h', ff + 'px');
        const g = getComputedStyle(db).rowGap; d.style.setProperty('--sh-gap', g && g !== 'normal' ? g : '0px');
        d.classList.toggle('sh-scrolled', db.scrollTop > 1);
        d.classList.toggle('sh-scrollable', !!ft && db.scrollHeight > db.clientHeight + 1);
      };
      db.addEventListener('scroll', upd, { passive: true });
      upd(); requestAnimationFrame(() => { upd(); if (scrolled) { db.scrollTop = 80; upd(); } });
    });
  }

  function fillSamples(el) {
    if (el.dataset.done) return; el.dataset.done = '1';
    const e = REG.find(x => x.id === el.dataset.id);
    const slot = $('[data-slot=samples]', el);
    slot.innerHTML = renderEntry(e);
    $$('.lib-ph', slot).forEach(ph => applySheetTemplate(ph, ph.dataset.scrolled === '1'));
    const rep = REPORT[e.id];
    const mb = $('[data-measure]', el);
    if (mb && e.measure) {
      const px = v => v;
      mb.innerHTML = '<table class="lib-mt">' + e.measure.map(m => {
        const n = slot.querySelector(m.sel);
        if (!n) return '<tr><td>' + esc(m.label || m.sel) + '</td><td colspan="2">not found in samples (<code>' + esc(m.sel) + '</code>)</td></tr>';
        const cs = getComputedStyle(n), r = n.getBoundingClientRect();
        const vals = (m.props || ['height', 'padding', 'gap', 'border-radius']).map(p => p === 'size' ? Math.round(r.width) + ' x ' + Math.round(r.height) + 'px' : (p + ' ' + px(cs.getPropertyValue(p) || '–')));
        return '<tr><td>' + esc(m.label || m.sel) + '</td><td><code>' + esc(m.sel) + '</code></td><td>' + vals.map(esc).join(' · ') + '</td></tr>';
      }).join('') + '</table>';
    }
    const inl = $('[data-inl]', el);
    if (inl && rep.inline) inl.innerHTML = ' <span class="lib-badge bad">' + rep.inline + ' inline style with colour literal</span>';
    if (rep.errors.length || rep.empty.length) $('.lib-en .lib-id', el).insertAdjacentHTML('afterend', '<span class="lib-badge bad">render problem</span>');
  }

  /* ---------- page ---------- */
  let REG = [], ORDER = [], filt = { q: '', s: 'all', l: 'all' };
  const CATS = ['Foundations', 'Buttons', 'Selection', 'Navigation and headers', 'Sheets', 'Lists and rows', 'Cards', 'Badges and feedback', 'Media and icons'];

  function visible(e) {
    if (filt.s !== 'all' && e.status !== filt.s) return false;
    if (filt.l !== 'all' && e.level !== filt.l) return false;
    if (!filt.q) return true;
    const hay = [e.id, e.name, e.level, e.category, e.description, e.whenToUse, e.status, (e.classes || []).join(' '), (e.dsTokens || []).join(' '), [].concat(e.source || []).join(' '), e.notes].join(' ').toLowerCase();
    return filt.q.toLowerCase().split(/\s+/).every(w => hay.includes(w));
  }

  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { fillSamples(x.target); io.unobserve(x.target); } }), { rootMargin: '600px 0px' }) : null;

  const LV = () => window.LIB_LEVELS || [];
  const lvId = l => 'l-' + l.replace(/\W+/g, '-');
  function layout() {
    const main = $('#libEntries'), nav = $('#libNav');
    let h = '', n = '', shown = 0;
    const groups = LV().map(l => [l, REG.filter(e => e.level === l && visible(e))]).filter(g => g[1].length);
    const flat = groups.flatMap(g => g[1]);
    const searching = !!filt.q || filt.s !== 'all' || filt.l !== 'all';
    for (const [l, es] of groups) {
      shown += es.length;
      const cid = lvId(l), open = searching || !COLLAPSED.has(l), info = (window.LIB_LEVEL_INFO || {})[l] || {};
      h += '<section class="lib-cat lib-lvsec" id="' + esc(cid) + '"><h2><span class="lib-lvn">' + (LV().indexOf(l) + 1) + '</span>' + esc(l) + '<small>' + es.length + ' component' + (es.length > 1 ? 's' : '') + '</small></h2>' +
        (info.rule ? '<p class="lib-lvrule"><b>' + esc(info.rule) + '</b> <span>Test: ' + esc(info.test || '') + '</span></p>' : '');
      let fam = null, fn = '';
      for (const e of es) {
        if (e.category !== fam) { fam = e.category; h += '<h4 class="lib-fam">' + esc(fam) + '</h4>'; fn += '<span class="lib-nf">' + esc(fam) + '</span>'; }
        const i = flat.indexOf(e); h += entryShell(e, flat[i - 1], flat[i + 1]);
        fn += '<a href="' + HREF(e.id) + '" data-go="' + esc(e.id) + '" data-nav="' + esc(e.id) + '">' + esc(e.name) + '<em>' + (e.status === 'core' ? '' : e.status.replace('area:', '')) + '</em></a>';
      }
      h += '</section>';
      n += '<div class="lib-grp' + (open ? '' : ' shut') + '" data-cat="' + esc(l) + '"><button class="lib-gh" aria-expanded="' + open + '" data-grp="' + esc(l) + '"><span><i class="lib-lvn">' + (LV().indexOf(l) + 1) + '</i>' + esc(l) + '</span><em>' + es.length + '</em></button><div class="lib-gl">' + fn + '</div></div>';
    }
    main.innerHTML = h || '<p class="lib-none">No component matches. Try another word, or <b>propose a new one</b> (see the intake section above).</p>';
    nav.innerHTML = n;
    $('#libCount').textContent = shown + ' of ' + REG.length;
    const qn = $('#libQuick'); if (qn) qn.innerHTML = groups.map(([l]) => '<a class="lib-chip" href="library/index.html#' + esc(lvId(l)) + '" data-cat-go="' + esc(lvId(l)) + '">' + esc(l) + '</a>').join('');
    $$('.lib-entry', main).forEach(el => io ? io.observe(el) : fillSamples(el));
    spy();
  }

  /* ---------- navigation helpers ---------- */
  const COLLAPSED = new Set();
  const PINNED = ['tokens-colour', 'tokens-spacing', 'header', 'dock', 'sheet-info'];
  function pinned() {
    const host = $('#libPinned'); if (!host) return;
    host.innerHTML = '<h4>Most used</h4>' + PINNED.map(id => REG.find(e => e.id === id)).filter(Boolean).map(e => '<a href="' + HREF(e.id) + '" data-go="' + esc(e.id) + '">' + esc(e.name) + '</a>').join('');
  }
  function jump(id, smooth) {
    const el = document.getElementById(id); if (!el) return false;
    fillSamples(el); el.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' });
    history.replaceState(null, '', location.pathname + location.search + '#' + id);
    document.body.classList.remove('lib-nav-open'); return true;
  }
  let spyBusy = false;
  function spy() {
    if (spyBusy) return; spyBusy = true;
    requestAnimationFrame(() => {
      spyBusy = false;
      const es = $$('.lib-entry'); let cur = null;
      for (const el of es) { if (el.getBoundingClientRect().top <= 140) cur = el; else break; }
      const id = cur ? cur.dataset.id : null;
      $$('[data-nav]').forEach(a => { const on = a.dataset.nav === id; if (a.classList.contains('on') !== on) a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
      const top = $('#libTop'); if (top) top.classList.toggle('show', window.scrollY > 700);
      const a = $('[data-nav].on');
      if (a && a.dataset.nav !== spy.last) {
        spy.last = a.dataset.nav;
        const g = a.closest('.lib-grp');
        if (g && g.classList.contains('shut') && !g.dataset.user) { g.classList.remove('shut'); g.querySelector('.lib-gh').setAttribute('aria-expanded', 'true'); }
        /* accordion: close the other groups the reader has not opened by hand, so the index stays short */
        if (g) $$('.lib-grp').forEach(o => { if (o !== g && !o.dataset.user && !o.classList.contains('shut')) { o.classList.add('shut'); o.querySelector('.lib-gh').setAttribute('aria-expanded', 'false'); } });
        const side = $('.lib-side'), r = a.getBoundingClientRect(), sr = side.getBoundingClientRect();
        if (r.top < sr.top + 150 || r.bottom > sr.bottom - 20) side.scrollTop += r.top - sr.top - sr.height / 2;
      }
    });
  }
  function step(dir) {
    const es = $$('.lib-entry'); if (!es.length) return;
    let i = 0; for (let k = 0; k < es.length; k++) if (es[k].getBoundingClientRect().top <= 140) i = k;
    const t = es[Math.max(0, Math.min(es.length - 1, i + dir))]; if (t) jump(t.dataset.id);
  }

  function stats() {
    const by = {}; REG.forEach(e => by[e.category] = (by[e.category] || 0) + 1);
    const st = {}; REG.forEach(e => st[e.status] = (st[e.status] || 0) + 1);
    $('#libStats').innerHTML = '<div class="lib-stat"><b>' + REG.length + '</b><span>components</span></div>' +
      Object.entries(st).map(([k, v]) => '<div class="lib-stat"><b>' + v + '</b><span>' + esc(k) + '</span></div>').join('') +
      '<div class="lib-stat"><b>' + Object.keys(by).length + '</b><span>families</span></div>';
    if (!RULES) buildRules();
    $('#libStats').insertAdjacentHTML('afterend', '<p class="lib-lead" style="margin-top:-8px">DS3 colour audit of the real CSS (rules with a hex or rgba value in a colour property): ' +
      Object.entries(TOTALS).map(([f, t]) => '<b>' + esc(f) + '</b> ' + t[1] + ' of ' + t[0]).join(' · ') + '. Each card lists the rules behind its own classes.</p>');
  }

  /* "Recently added / updated" strip: newest dateUpdated||dateAdded first; ties = later in registry.js first */
  function recent() {
    const host = $('#libRecent'); if (!host) return;
    const rows = REG.map((e, i) => ({ e, i, d: e.dateUpdated || e.dateAdded || '' })).sort((a, b) => b.d.localeCompare(a.d) || b.i - a.i).slice(0, 8);
    host.innerHTML = '<div class="lib-k">Recently added / updated</div><div class="lib-top">' + rows.map(r => '<button class="lib-chip" data-go="' + esc(r.e.id) + '" title="' + esc(r.d) + '">' + esc(r.e.name) + (r.e.dateUpdated && r.e.dateUpdated !== r.e.dateAdded ? ' · updated' : '') + '</button>').join('') + '</div><details class="lib-cld"><summary>What changed recently</summary><div class="lib-v lib-cl" id="libCl"></div></details>';
    fetch('library/CHANGELOG.md').then(r => r.ok ? r.text() : '').then(t => {
      const lines = t.split('\n').filter(l => /^(##|- )/.test(l)).slice(0, 9);
      if (lines.length) $('#libCl').innerHTML = lines.map(l => l.startsWith('##') ? '<b>' + esc(l.replace(/^#+\s*/, '')) + '</b>' : '<div>' + esc(l.replace(/^- /, '· ')) + '</div>').join('') + '<div style="margin-top:6px"><span class="lib-id">Full history: library/CHANGELOG.md</span></div>';
    }).catch(() => { /* no changelog yet */ });
  }

  /* Machine-readable export (consumed by library/build-json.mjs through a headless browser, index.html?export=1) */
  function buildExport() {
    const clsEntries = {};
    REG.forEach(e => (e.classes || []).forEach(c => (clsEntries[c] = clsEntries[c] || []).push(e.id)));
    const items = REG.map(e => {
      let vars = [], err = null;
      try { vars = e.renders(X) || []; } catch (x) { err = x.message; }
      const score = {};
      (e.classes || []).forEach(c => { const ids = clsEntries[c]; if (ids.length <= 5) ids.forEach(i => { if (i !== e.id) score[i] = (score[i] || 0) + 1; }); });
      const rel = [...new Set([...(e.related || []), ...Object.entries(score).sort((a, b) => b[1] - a[1]).map(x => x[0])])].slice(0, 6);
      const wallet = e.status === 'area:wallet' || (e.classes || []).some(c => /^\.w2?-/.test(c));
      return {
        id: e.id, name: e.name, level: e.level, category: e.category, status: e.status, composedOf: e.composedOf || [], usedIn: USEDIN[e.id] || [],
        owner: e.status === 'core' ? 'shared' : e.status === 'new' ? 'new' : e.status.replace('area:', ''),
        description: e.description, whenToUse: e.whenToUse, classes: e.classes || [], source: [].concat(e.source || []),
        props: e.props || [], states: e.states || [], dsTokens: e.dsTokens || [], anatomy: e.anatomy || [], dos: e.dos || [], donts: e.donts || [],
        notes: e.notes || '', addedBy: e.addedBy || '', dateAdded: e.dateAdded || '', dateUpdated: e.dateUpdated || e.dateAdded || '',
        related: rel, requiresCss: ['css/styles.css', 'css/ds3.css', 'css/upgrades.css'].concat(wallet ? ['css/wallet.css'] : [], (e.classes || []).some(c => /^\.px-/.test(c)) ? ['css/physical.css'] : [], (e.classes || []).some(c => /^\.ch-/.test(c)) ? ['css/cashhelp.css'] : [], (e.classes || []).some(c => /^\.(drawer|sh-)/.test(c)) ? ['css/sheet.css'] : []),
        permalink: 'library/index.html#' + e.id,
        snippets: vars.map(v => ({ label: v.label, state: v.state || '', note: v.note || '', frame: v.frame || e.frame || 'comp', ok: !!(v.html && String(v.html).trim()), html: String(v.html || v.error || '') })),
        renderError: err
      };
    });
    return {
      generated: new Date().toISOString(), count: items.length,
      levels: window.LIB_LEVELS, levelRules: window.LIB_LEVEL_INFO, categories: window.LIB_CATEGORIES,
      loadOrder: { css: ['css/styles.css', 'css/ds3.css', 'css/upgrades.css', 'css/wallet.css (wallet components only)'], js: ['js/icons.js (ic, sar, ICONS)', 'js/lucide.js (LUCIDE for lu())', 'js/app.js (helpers hdr, card, logRow...)', 'the area script that owns the component'] },
      howToUse: 'Snippets are the exact HTML the real prototype code produced. Paths such as assets/... are relative to the WBK-Features folder. frame=comp: place inside a screen container (<div class="screen" id="screen">). frame=screen: it is a whole screen. frame=sheet: it is a sheet; it goes inside <div class="sheet-wrap" id="sheet-wrap">. Prefer calling the function named in source over pasting HTML.',
      components: items
    };
  }

  function copyText(t) { try { navigator.clipboard.writeText(t); } catch (e) { /* ignore */ } }

  function clearFilters() {
    filt.q = ''; filt.s = 'all'; filt.l = 'all'; $('#libQ').value = '';
    $$('[data-fl]').forEach(x => x.classList.toggle('on', x.dataset.fl === 'all'));
    $$('[data-fs]').forEach(x => x.classList.toggle('on', x.dataset.fs === 'all')); layout();
  }
  function wire() {
    let qt = null;
    $('#libQ').addEventListener('input', e => { filt.q = e.target.value; clearTimeout(qt); qt = setTimeout(layout, 120); });
    $$('[data-fl]').forEach(b => b.addEventListener('click', () => { filt.l = b.dataset.fl; $$('[data-fl]').forEach(x => x.classList.toggle('on', x === b)); layout(); }));
    $$('[data-fs]').forEach(b => b.addEventListener('click', () => { filt.s = b.dataset.fs; $$('[data-fs]').forEach(x => x.classList.toggle('on', x === b)); layout(); }));
    document.addEventListener('click', ev => {
      const go = ev.target.closest('[data-go]');
      if (go && !(ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1)) { ev.preventDefault(); if (!jump(go.dataset.go) && (filt.q || filt.s !== 'all' || filt.l !== 'all')) { clearFilters(); jump(go.dataset.go); } }
      const cg = ev.target.closest('[data-cat-go]');
      if (cg && !(ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); const el = document.getElementById(cg.dataset.catGo); if (el) { el.scrollIntoView({ block: 'start' }); history.replaceState(null, '', location.pathname + location.search + '#' + cg.dataset.catGo); } document.body.classList.remove('lib-nav-open'); }
      const gh = ev.target.closest('[data-grp]');
      if (gh) { const g = gh.parentElement, shut = g.classList.toggle('shut'); g.dataset.user = '1'; gh.setAttribute('aria-expanded', String(!shut)); if (shut) COLLAPSED.add(gh.dataset.grp); else COLLAPSED.delete(gh.dataset.grp); }
      if (ev.target.closest('[data-grpall]')) { const shut = ev.target.closest('[data-grpall]').dataset.grpall === 'shut'; $$('.lib-grp').forEach(g => { g.classList.toggle('shut', shut); g.dataset.user = '1'; g.querySelector('.lib-gh').setAttribute('aria-expanded', String(!shut)); if (shut) COLLAPSED.add(g.dataset.cat); else COLLAPSED.delete(g.dataset.cat); }); }
      if (ev.target.closest('#libTop')) window.scrollTo({ top: 0, behavior: 'smooth' });
      const cp = ev.target.closest('[data-copy]');
      if (cp) { const e = REG.find(x => x.id === cp.dataset.copy); copyText(JSON.stringify({ id: e.id, name: e.name, source: e.source, classes: e.classes }, null, 2)); cp.textContent = 'Copied'; setTimeout(() => cp.textContent = 'Copy reference', 1200); }
      const sn = ev.target.closest('[data-snip]');
      if (sn) { const [id, i] = sn.dataset.snip.split(':'); copyText((SNIPS[id] || [])[+i] || ''); sn.textContent = 'Copied'; setTimeout(() => sn.textContent = 'Copy HTML', 1200); }
      const lk = ev.target.closest('[data-link]');
      if (lk) { const u = location.origin + location.pathname + '#' + lk.dataset.link; history.replaceState(null, '', location.pathname + location.search + '#' + lk.dataset.link); copyText(u); lk.textContent = 'Link copied'; setTimeout(() => lk.textContent = 'Copy link', 1200); }
      const ct = ev.target.closest('[data-copytpl]'); if (ct) { copyText(window.LIB_TEMPLATE_SRC || ''); ct.textContent = 'Copied'; setTimeout(() => ct.textContent = 'Copy template', 1200); }
    });
    $('#libMenu').addEventListener('click', () => { const o = document.body.classList.toggle('lib-nav-open'); if (o) setTimeout(() => $('#libQ').focus(), 50); });
    $('#libScrim') && $('#libScrim').addEventListener('click', () => document.body.classList.remove('lib-nav-open'));
    window.addEventListener('scroll', spy, { passive: true }); window.addEventListener('resize', spy);
    /* keyboard: "/" search, Esc clear/close, "]" next, "[" previous */
    document.addEventListener('keydown', ev => {
      const t = ev.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if (ev.key === '/' && !typing && !ev.ctrlKey && !ev.metaKey) { ev.preventDefault(); document.body.classList.add('lib-nav-open'); const q = $('#libQ'); q.focus(); q.select(); }
      else if (ev.key === 'Escape') { if (t === $('#libQ') && $('#libQ').value) { $('#libQ').value = ''; filt.q = ''; layout(); } else { document.body.classList.remove('lib-nav-open'); if (t && t.blur && typing) t.blur(); } }
      else if (!typing && !ev.ctrlKey && !ev.metaKey && !ev.altKey && (ev.key === ']' || ev.key === '[')) { step(ev.key === ']' ? 1 : -1); }
    });
    pinned();
    const tpl = $('#libTpl'); if (tpl) tpl.textContent = window.LIB_TEMPLATE_SRC || '';
  }

  /* ---------- public API for checks ---------- */
  function renderAllNow() { $$('.lib-entry').forEach(fillSamples); return report(); }
  function report() {
    const all = Object.values(REPORT);
    return {
      entries: REG.length, rendered: all.length,
      variants: all.reduce((n, r) => n + r.variants, 0), ok: all.reduce((n, r) => n + r.ok, 0),
      problems: all.filter(r => r.errors.length || r.empty.length).map(r => ({ id: r.id, errors: r.errors, empty: r.empty })),
      structure: structureCheck(),
      markup: $$('.lib-entry').filter(e => e.querySelector('.lib-d > i, .lib-when > i')).map(e => e.id),   /* a stray unescaped tag in a text field (write < as &lt;) */
      inlineLiterals: all.filter(r => r.inline).map(r => r.id + ':' + r.inline)
    };
  }
  /* atomic structure rules: every entry has a known level; composedOf ids exist; Templates and Pages list their parts; parts sit at a lower level than the thing built from them */
  function structureCheck() {
    const out = [], rank = l => LV().indexOf(l), byId = Object.fromEntries(REG.map(e => [e.id, e]));
    REG.forEach(e => {
      if (rank(e.level) < 0) out.push(e.id + ': no valid level (' + e.level + ')');
      if ((e.level === 'Templates' || e.level === 'Pages') && !(e.composedOf && e.composedOf.length)) out.push(e.id + ': ' + e.level + ' must list composedOf');
      (e.composedOf || []).forEach(p => { const t = byId[p]; if (!t) out.push(e.id + ': composedOf unknown id ' + p); else if (rank(t.level) >= rank(e.level) && !(e.level === 'Organisms' && t.level === 'Organisms') && !(e.level === 'Templates' && t.level === 'Templates')) out.push(e.id + ' (' + e.level + ') is built from ' + p + ' (' + t.level + '): parts must be a lower level'); });
    });
    return out;
  }
  function auditAll() { return REG.map(e => ({ id: e.id, status: e.status, rules: auditEntry(e).length, items: auditEntry(e).slice(0, 6).map(r => r.file + ' ' + r.sel + ' => ' + r.bad.join(', ')) })).filter(x => x.rules); }
  window.LIB = { X, renderAll: renderAllNow, report, audit: auditAll, entries: () => REG, export: () => buildExport() };

  /* ---------- boot ---------- */
  function boot() {
    return new Promise((res, rej) => {
      const f = document.createElement('iframe');
      f.id = 'libProto'; f.title = 'Live prototype (hidden, source of the samples)'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
      f.style.cssText = 'position:fixed;left:-9999px;top:0;width:390px;height:844px;border:0;visibility:hidden;pointer-events:none';
      f.onload = () => { const t0 = Date.now(); (function w() { try { if (f.contentWindow.eval('typeof SHEETS!=="undefined"&&typeof SCREENS!=="undefined"&&typeof S!=="undefined"&&typeof LUCIDE!=="undefined"')) return res(f.contentWindow); } catch (e) { /* not ready */ } if (Date.now() - t0 > 10000) return rej(new Error('The prototype did not load.')); setTimeout(w, 60); })(); };
      f.src = 'index.html?lib=1'; document.body.appendChild(f);
    });
  }

  boot().then(w => {
    P = w; SH = P.eval('SHEETS'); SC = P.eval('SCREENS');
    REG = (window.LIB_REGISTRY || []).slice();
    ORDER = window.LIB_CATEGORIES || CATS;
    const LO = window.LIB_LEVEL_OF || {}, LP = window.LIB_TEMPLATE_PARTS || {};
    const GD = window.LIB_GUIDE || {};
    REG.forEach(e => { const g = GD[e.id]; if (g) { if (!e.anatomy && g.anatomy) e.anatomy = g.anatomy; if (!e.dos && g.dos && g.dos.length) e.dos = g.dos; if (!e.donts && g.donts && g.donts.length) e.donts = g.donts; } });
    REG.forEach((e, i) => { e.level = e.level || LO[e.id] || 'Unassigned'; if (!e.composedOf && LP[e.id]) e.composedOf = LP[e.id]; e._i = i; });
    REG.sort((a, b) => LV().indexOf(a.level) - LV().indexOf(b.level) || ORDER.indexOf(a.category) - ORDER.indexOf(b.category) || a._i - b._i);
    REG.forEach(e => (e.composedOf || []).forEach(p => (USEDIN[p] = USEDIN[p] || []).push(e.id)));
    if (/[?&]export=1/.test(location.search)) {
      const d = buildExport(), s = JSON.stringify(d);
      document.documentElement.dataset.exportB64 = btoa(unescape(encodeURIComponent(s)));
      document.documentElement.dataset.libExportDone = '1';
      return;
    }
    LV().slice(1).forEach(l => COLLAPSED.add(l));   /* start with one level open; scroll-spy opens the one you are reading */
    stats(); recent(); wire(); layout();
    const h = location.hash.slice(1); if (h) { const el = document.getElementById(h); if (el) { if (el.classList.contains('lib-entry')) fillSamples(el); setTimeout(() => el.scrollIntoView(), 50); } }
    window.addEventListener('hashchange', () => { const x = document.getElementById(location.hash.slice(1)); if (x) { if (x.classList.contains('lib-entry')) fillSamples(x); x.scrollIntoView(); } });
    document.documentElement.dataset.libReady = '1';
  }).catch(err => { $('#libEntries').innerHTML = '<div class="lib-err">' + esc(err.message) + ' Is the dev server on port 5192 running?</div>'; });
})();
