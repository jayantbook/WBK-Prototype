/* WBK component library registry.
   One entry per component. The page (lib.js) is driven only by this array.

   Entry fields
     id           unique, kebab-case, stable (other docs link to it)
     name         display name
     category     one of window.LIB_CATEGORIES
     status       core | area:cashless | area:bookings | area:wallet | new
     description  what it is, one or two sentences
     whenToUse    when to pick it (and when not to)
     classes      CSS classes it uses (drives the DS3 colour-literal audit)
     source       file + function / selector the real markup comes from
     props        variants / options
     states       default, pressed, selected, disabled, loading, error: only those that apply
     dsTokens     DS3 tokens the component uses (--content-*, --bg-*, --border-*, --bg-transparent-*, radius, type)
     renders      X => [{label, state?, note?, html, frame?, cls?, bg?}]  returns LIVE samples
                  X = helpers from lib.js: X.pick('sc:screen' | 'sh:sheet', selector), X.call('hdr', {...}),
                  X.mod(html, el => ...), X.ic(), X.sar(), X.lu(), X.dom(selector) ...
                  frame: 'comp' (default, a 390px card), 'screen' (full phone), 'sheet' (sheet over a screen), 'free'
     addedBy, dateAdded, notes
*/
(function () {
  const BY = 'librarian (cashless-components)', DT = '2026-11-24';
  const V = (label, html, o) => Object.assign({ label, html }, o || {});
  const T = {
    text: ['--content-primary', '--content-secondary'],
    line: ['--border-tertiary'],
    ghost: ['--bg-transparent-5', '--bg-transparent-10']
  };
  const on = el => { el.classList.add('on'); };

  window.LIB_CATEGORIES = ['Foundations', 'Layout shells', 'Sheets', 'Buttons', 'Selection', 'Inputs and forms', 'Lists and rows', 'Cards', 'Badges and feedback', 'Media and icons', 'Screens'];

  /* ------------------------------------------------------------------ */
  window.LIB_REGISTRY = [

        /* ================= FOUNDATIONS ================= */
    {
      id: 'tokens-colour', name: 'DS3 colour tokens', category: 'Foundations', status: 'core',
      description: 'Every semantic colour variable defined in :root, read live: token, computed value, how often the CSS uses it, and the usage rule.',
      whenToUse: 'Always. Text, background and border colours come from these names. If a colour you need is not here, ask the librarian: nobody edits :root or css/ds3.css alone.',
      classes: [], source: ['css/styles.css :root', 'css/ds3.css :root'],
      props: ['--content-*  text and icons', '--bg-*  fills', '--bg-transparent-*  glass fills', '--border-*  lines', '--surface-*, --overlayer, --btn-*'], states: [],
      dsTokens: ['--content-primary', '--bg-primary', '--border-tertiary'],
      dos: ['Pick by role (content / bg / border), not by how the value looks.', 'Use --bg-transparent-5 / -10 for subtle fills over any surface.', 'Use color-mix(in srgb, var(--token) N%, transparent) for a tint of a token.'],
      donts: ['No hex, rgb() or rgba() for text, background, border or shadow colour.', 'No new :root variable without the parent approving it.', 'Do not use --content-tertiary for text that must be read (it is 2.7:1 on --bg-primary).'],
      renders: X => {
        const I = X.css(), cs = getComputedStyle(document.documentElement);
        const USE = {
          '--content-primary': 'Default text and icons', '--content-secondary': 'Supporting text, captions, inactive icons', '--content-tertiary': 'Disabled or decorative text only', '--content-negative': 'Errors, destructive text', '--content-positive': 'Success, money in, ticks', '--content-warning': 'Warnings and time-limited notes (yellow)', '--content-info': 'Informational links and highlights', '--content-brand-5': 'Lime brand accents (bonus)', '--content-inverse': 'Text on light or inverse fills',
          '--bg-primary': 'Screen background', '--bg-secondary': 'Raised surface: sheets, cards', '--bg-tertiary': 'Higher raised surface, pressed states', '--bg-transparent-5': 'Subtle fill, tiles, inputs', '--bg-transparent-10': 'Stronger fill, pressed, tracks', '--bg-disabled': 'Disabled control fill', '--bg-accent': 'Pink CTA and selected accents', '--bg-brand-5': 'Lime brand fill', '--bg-brand-6': 'Orange brand fill', '--bg-info-strong': 'Info fill (blue)', '--bg-positive-strong': 'Success fill (green)', '--bg-inverse': 'White fill: primary button, QR',
          '--border-primary': 'Selected state outline', '--border-secondary': 'Emphasised outline', '--border-tertiary': 'Default 1px outline', '--border-dimmed': 'Hairline dividers', '--border-negative': 'Error outline',
          '--surface-base': 'Base page surface (cards flow)', '--surface-l1': 'Level 1 surface', '--overlayer': 'Scrim behind sheets: black 70%, no blur'
        };
        const groups = [['Content (text and icons)', /^--content-/], ['Background', /^--bg-(?!transparent)/], ['Background transparent', /^--bg-transparent-/], ['Border', /^--border-/], ['Surface and overlay', /^--(surface-|overlayer)/], ['Component tokens', /^--btn-/]];
        const names = Object.keys(I.defined).sort();
        return groups.map(([g, re]) => {
          const ns = names.filter(n => re.test(n)); if (!ns.length) return null;
          return V(g, '<div class="lib-sw2">' + ns.map(n => '<div><i style="background:var(' + n + ')"></i><span><b>' + n + '</b><br>' + cs.getPropertyValue(n).trim() + ' · used ' + (I.used[n] || 0) + 'x<br>' + (USE[n] || 'No usage rule written yet') + '</span></div>').join('') + '</div>', { frame: 'free', note: ns.length + ' tokens' });
        }).filter(Boolean);
      },
      addedBy: BY, dateAdded: DT, notes: 'Dark theme only: the prototype has no light style yet. "used Nx" counts var() references in the four stylesheets. Usage rules are the librarian\'s reading of the code; the parent confirms them against WBK-DS3-Reference. Ticket upgrade aliases: --u3-border-tertiary and --u3-border-dimmed (css/upgrades-ds3.css) now equal --border-tertiary (10%) and --border-dimmed (5%); the Existing light style keeps its own values.'
    },
    {
      id: 'tokens-spacing', dateUpdated: '2026-11-24', name: 'Spacing scale and gutters', category: 'Foundations', status: 'core',
      description: 'The --sp-* scale, plus the padding / margin / gap values the CSS really uses (histogram) and the live gutter of a page body and of a sheet body.',
      whenToUse: 'Choosing padding, gaps and margins. Stay on the 4 px grid: 4, 8, 12, 16, 20, 24.',
      classes: ['.body', '.drawer', '.db'], source: ['css/styles.css :root --sp-1..6', 'css/styles.css .body / .drawer .db'],
      props: ['--sp-1 4', '--sp-2 8', '--sp-3 12', '--sp-4 16', '--sp-5 20', '--sp-6 24'], states: [],
      dsTokens: ['--sp-1', '--sp-2', '--sp-3', '--sp-4', '--sp-5', '--sp-6'],
      measure: [{ label: 'Page body (screen)', sel: '.body', props: ['padding', 'gap'] }, { label: 'Sheet body', sel: '.drawer .db', props: ['padding', 'gap'] }, { label: 'Sheet header', sel: '.drawer .dh', props: ['padding', 'gap'] }],
      notes: 'Measured today: .body has NO padding (0 sides, 170px bottom for the dock); each section sets its own side gutter, mostly 20px (header row 4px 20px) and 24px (sheet header 28/20/12/24, sheet gap 24). A single 16px page gutter does not exist in the code: 20px is the most common. Flag for the parent if 16/24 is the intended rule.',
      dos: ['Match the header row gutter (20px) for page sections and 24px inside sheets, as measured above.', 'Use var(--sp-N) when a token exists.'],
      donts: ['No odd values (5, 7, 9, 10, 14) in new code: the histogram shows the long tail of legacy values.'],
      renders: X => {
        const I = X.css(), cs = getComputedStyle(document.documentElement);
        const sp = [1, 2, 3, 4, 5, 6].map(n => '<div><i style="height:' + (n * 4) + 'px;background:var(--bg-accent)"></i><span>--sp-' + n + '<br>' + cs.getPropertyValue('--sp-' + n).trim() + '</span></div>').join('');
        const top = X.top(I.space, 16), max = Math.max(...top.map(t => t[1]));
        const hist = '<div class="lib-hist">' + top.sort((a, b) => a[0] - b[0]).map(([v, n]) => '<div><span>' + v + 'px</span><i style="width:' + Math.max(4, Math.round(n / max * 100)) + '%"></i><b>' + n + '</b></div>').join('') + '</div>';
        return [
          V('--sp-* tokens', '<div class="lib-sw">' + sp + '</div>', { frame: 'free' }),
          V('Values used in the CSS (top 16)', hist, { frame: 'free', note: 'padding, margin, gap' }),
          V('Page body gutter', X.src('sc:rides'), { frame: 'screen', cls: 'lib-short' }),
          V('Sheet padding', X.src('sh:how'), { frame: 'sheet', bg: X.src('sc:home'), cls: 'lib-short' })
        ];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'tokens-radius', name: 'Radii', category: 'Foundations', status: 'core',
      description: '--r-* radius tokens and the border-radius values the CSS really uses.',
      whenToUse: 'Corner radius of any surface. Controls are --r-full, cards --r-l or --r-xl, sheets --r-container-*.',
      classes: [], source: 'css/styles.css :root --r-*', props: ['--r-s 8', '--r-m 12', '--r-l 16', '--r-xl 24', '--r-container-l 34', '--r-container-xl 38', '--r-screen 48', '--r-full'], states: [],
      dsTokens: ['--r-s', '--r-m', '--r-l', '--r-xl', '--r-container-l', '--r-full'],
      dos: ['Nested corners: inner radius = outer radius minus the padding.'], donts: ['No pixel radii that are not a token (the histogram shows legacy values).'],
      renders: X => {
        const I = X.css(), cs = getComputedStyle(document.documentElement);
        const ns = Object.keys(I.defined).filter(n => /^--r-/.test(n)).sort();
        const r = ns.map(n => '<div><i style="height:56px;background:var(--bg-transparent-10);border-radius:var(' + n + ')"></i><span>' + n + '<br>' + cs.getPropertyValue(n).trim() + '</span></div>').join('');
        const top = X.top(I.radius, 14), max = Math.max(...top.map(t => t[1]));
        return [V('Radius tokens', '<div class="lib-sw">' + r + '</div>', { frame: 'free' }),
          V('Values used in the CSS (top 14)', '<div class="lib-hist">' + top.sort((a, b) => a[0] - b[0]).map(([v, n]) => '<div><span>' + v + 'px</span><i style="width:' + Math.max(4, Math.round(n / max * 100)) + '%"></i><b>' + n + '</b></div>').join('') + '</div>', { frame: 'free' })];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'tokens-type', dateUpdated: '2026-12-07', name: 'Type scale and weights', category: 'Foundations', status: 'core',
      notes: 'DS3 weights are 400, 600, 700 and 900 (display) only. --fw-medium is now the same as --fw-regular (400), so do not rely on it to separate text: use --fw-semibold.',
      description: 'Text size classes, font weights (--fw-*) and the font sizes the CSS really uses. Font is Figtree.',
      whenToUse: 'Use the classes instead of ad-hoc font sizes. .sec turns any text to the secondary colour.',
      classes: ['.h30', '.h22', '.h18', '.t15', '.t13', '.t12', '.sec'], source: 'css/styles.css (.h30 .h22 .h18 .t15 .t13 .t12 .sec), :root --fw-*',
      props: ['h30 / h22 / h18 headings', 't15 / t13 / t12 body', 'sec = secondary colour', '--fw-regular 400 · medium 400 · semibold 600 · bold 700 · display 900'], states: [],
      dsTokens: ['--font', '--fw-regular', '--fw-medium', '--fw-semibold', '--fw-bold', '--content-primary', '--content-secondary'],
      measure: [{ label: 'h30', sel: '.h30', props: ['font-size', 'line-height', 'font-weight', 'letter-spacing'] }, { label: 'h22', sel: '.h22', props: ['font-size', 'line-height', 'font-weight'] }, { label: 'h18', sel: '.h18', props: ['font-size', 'line-height', 'font-weight'] }, { label: 't15', sel: '.t15', props: ['font-size', 'line-height', 'font-weight'] }, { label: 't13', sel: '.t13', props: ['font-size', 'line-height', 'font-weight'] }, { label: 't12', sel: '.t12', props: ['font-size', 'line-height', 'font-weight'] }],
      dos: ['Headings h30/h22/h18, body t15/t13/t12.', 'Weights from --fw-* only.'], donts: ['No font sizes outside the scale in new code.', 'No weights other than 400 / 600 / 700 / 900 (no 350, 450, 500 or 550).'],
      renders: X => {
        const I = X.css(), top = X.top(I.font, 12), max = Math.max(...top.map(t => t[1]));
        return [
          V('Classes', '<div class="h30">h30 Confirming payment</div><div class="h22" style="margin-top:12px">h22 BLVD World</div><div class="h18" style="margin-top:12px">h18 Good to know</div><div class="t15" style="margin-top:12px">t15 Your 24 hours start at your first scan.</div><div class="t13 sec" style="margin-top:8px">t13 sec Secondary text</div><div class="t12 sec" style="margin-top:8px">t12 sec Small caption</div>'),
          V('Weights', ['regular', 'medium', 'semibold', 'bold'].map(w => '<div class="t15" style="font-weight:var(--fw-' + w + ')">--fw-' + w + ' Aa Bb Cc 0123</div>').join(''), { frame: 'comp' }),
          V('Font sizes used (top 12)', '<div class="lib-hist">' + top.sort((a, b) => a[0] - b[0]).map(([v, n]) => '<div><span>' + v + 'px</span><i style="width:' + Math.max(4, Math.round(n / max * 100)) + '%"></i><b>' + n + '</b></div>').join('') + '</div>', { frame: 'free' })
        ];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'tokens-elevation', dateUpdated: '2026-12-07', name: 'Elevation, blur and scrim', category: 'Foundations', status: 'core',
      description: 'DS3 has no elevation tokens: depth comes from surfaces (--bg-primary < --bg-secondary < --bg-tertiary), 1px borders, the --overlayer scrim and backdrop blur. This lists the box-shadow and blur values the CSS really uses.',
      whenToUse: 'Separating a layer from the page: raise the surface token and add a --border-tertiary line before reaching for a shadow.',
      classes: ['.sheet-wrap', '.u-pb'], source: ['css/styles.css .sheet-wrap (--overlayer)', 'css/upgrades.css .u-pb (blur)'], props: ['surface steps', '--overlayer scrim (black 70%) behind every sheet', 'tab bar veil 90% on touch screens', 'backdrop-filter blur 1-20px'], states: [],
      dsTokens: ['--overlayer', '--bg-secondary', '--bg-tertiary', '--border-tertiary'],
      dos: ['Raise the surface token first.', 'Blur only where content scrolls under a bar.'], donts: ['No new box-shadow colours as literals (see the shadow list: they are all literals today).'],
      notes: 'Gap for the parent: there is no shadow token. Every shadow in the CSS is a literal rgba.',
      renders: X => {
        const I = X.css(), cs = getComputedStyle(document.documentElement);
        const sh = X.top(I.shadow, 8), bl = X.top(I.blur, 10);
        return [
          V('Surface steps', '<div style="display:flex;gap:8px"><div style="flex:1;height:64px;border-radius:var(--r-m);background:var(--bg-primary);border:1px solid var(--border-tertiary)"></div><div style="flex:1;height:64px;border-radius:var(--r-m);background:var(--bg-secondary);border:1px solid var(--border-tertiary)"></div><div style="flex:1;height:64px;border-radius:var(--r-m);background:var(--bg-tertiary);border:1px solid var(--border-tertiary)"></div></div><div class="t12 sec" style="margin-top:8px">--bg-primary · --bg-secondary · --bg-tertiary</div>'),
          V('Scrim', '<div style="position:relative;height:96px;border-radius:var(--r-m);overflow:hidden;background:var(--bg-accent)"><div style="position:absolute;inset:0;background:var(--overlayer)"></div></div><div class="t12 sec" style="margin-top:8px">--overlayer = ' + cs.getPropertyValue('--overlayer').trim() + '</div>'),
          V('box-shadow values used (top 8)', '<table class="lib-tbl"><tr><th>value</th><th>x</th></tr>' + sh.map(([v, n]) => '<tr><td>' + X.esc(v) + '</td><td>' + n + '</td></tr>').join('') + '</table>', { frame: 'free' }),
          V('backdrop / filter blur used', '<div class="lib-hist">' + bl.map(([v, n]) => '<div><span>' + v + '</span><i style="width:' + Math.max(4, n * 6) + 'px"></i><b>' + n + '</b></div>').join('') + '</div>', { frame: 'free' })
        ];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'tokens-icon', name: 'Icon sizes', category: 'Foundations', status: 'core',
      description: 'Icon sizes in real use, counted across every real screen and sheet (the inline width given to ic()).',
      whenToUse: 'Default 20px in headers and buttons, 24px for tab bar and row icons, 16px inline with text, 12-14px beside SAR amounts.',
      classes: ['.i'], source: ['js/icons.js ic(name, size)', 'js/upgrades.js lu(name, size)'], props: ['size px'], states: [],
      dsTokens: ['--content-primary'],
      dos: ['Use ic() with a size from this list.', 'Colour with currentColor (set the text token on the parent).'], donts: ['No icon colour literals; no sizes outside the list.'],
      renders: X => {
        const cnt = {}; const t = document.createElement('div');
        for (const k of ['sc:home', 'sc:rides', 'sc:pay', 'sc:discover', 'sc:allcards', 'sc:vq', 'sc:ucfg', 'sc:umt', 'sc:wwal', 'sh:how', 'sh:usel', 'sh:vdetails', 'sh:fshare', 'sh:passes']) { try { t.innerHTML = X.src(k); t.querySelectorAll('.i[style]').forEach(e => { const w = parseInt(e.style.width); if (w) cnt[w] = (cnt[w] || 0) + 1; }); } catch (e) { /* skip */ } }
        const sizes = Object.keys(cnt).map(Number).sort((a, b) => a - b);
        return [V('Sizes in use', '<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end">' + sizes.map(s => '<div style="text-align:center">' + X.ic('check', s) + '<div class="t12 sec" style="margin-top:4px">' + s + 'px<br>' + cnt[s] + 'x</div></div>').join('') + '</div>', { frame: 'comp', note: 'counted in 14 real screens and sheets' })];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'tokens-motion', name: 'Motion and easing', category: 'Foundations', status: 'core',
      description: 'Durations and easing curves in use, and the one DS3 curve (--ds3-ease, iOS sheet curve). Sheets slide in 240 ms; toasts drop in 520 ms.',
      whenToUse: 'Any transition. Prefer --ds3-ease for movement of surfaces; short fades 120-200 ms.',
      classes: [], source: ['css/ds3.css :root --ds3-ease', 'css/styles.css transitions / @keyframes'], props: ['--ds3-ease', 'durations 120-520 ms'], states: [],
      dsTokens: ['--ds3-ease'],
      dos: ['Respect prefers-reduced-motion (toast() and draw() already do).'], donts: ['No new bespoke cubic-bezier when --ds3-ease fits.'],
      renders: X => {
        const I = X.css(), du = X.top(I.dur, 12), ea = X.top(I.ease, 8);
        return [
          V('--ds3-ease vs ease vs linear', '<div class="t12 sec">--ds3-ease</div><div class="lib-mo" style="--lib-ease:var(--ds3-ease)"></div><div class="t12 sec" style="margin-top:12px">ease</div><div class="lib-mo" style="--lib-ease:ease"></div><div class="t12 sec" style="margin-top:12px">linear</div><div class="lib-mo" style="--lib-ease:linear"></div>', { note: 'looping demo' }),
          V('Durations used (top 12)', '<div class="lib-hist">' + du.map(([v, n]) => '<div><span>' + v + '</span><i style="width:' + Math.max(4, Math.round(n / du[0][1] * 100)) + '%"></i><b>' + n + '</b></div>').join('') + '</div>', { frame: 'free' }),
          V('Easings used', '<table class="lib-tbl"><tr><th>curve</th><th>x</th></tr>' + ea.map(([v, n]) => '<tr><td>' + X.esc(v) + '</td><td>' + n + '</td></tr>').join('') + '</table>', { frame: 'free' })
        ];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'tokens-gaps', name: 'Tokens used but not defined', category: 'Foundations', status: 'core',
      description: 'var(--x) references in the four stylesheets that no :root / rule defines, with how often they are used. Runtime variables set from JS (animation delays, drag offsets) appear here too.',
      whenToUse: 'Before adding a token: check it is not already referenced under another name.',
      classes: [], source: ['css/styles.css', 'css/ds3.css', 'css/upgrades.css', 'css/wallet.css'], props: [], states: [], dsTokens: [],
      notes: 'Names like --p, --d, --i are set from JS at runtime and are not DS3 gaps. Genuine gaps (e.g. --content-disabled, used with a literal fallback) should go to the parent as token requests.',
      renders: X => {
        const I = X.css(), und = Object.entries(I.used).filter(([n]) => !(n in I.defined)).sort((a, b) => b[1] - a[1]);
        const unused = Object.keys(I.defined).filter(n => !I.used[n]);
        return [
          V('Undefined (' + und.length + ')', '<table class="lib-tbl"><tr><th>token</th><th>uses</th></tr>' + und.map(([n, c]) => '<tr><td>' + n + '</td><td>' + c + '</td></tr>').join('') + '</table>', { frame: 'free' }),
          V('Defined but never referenced (' + unused.length + ')', '<div class="t12 sec" style="word-break:break-all">' + (unused.join(', ') || 'none') + '</div>', { frame: 'free' })
        ];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'tokens-literals', name: 'Colour literals still in the CSS', category: 'Foundations', status: 'core',
      description: 'How many CSS rules still use a hex / rgb() / rgba() value in a colour property, per stylesheet, and who owns the most.',
      whenToUse: 'Read before reusing a legacy component: this is the cost of its colours not being tokens.',
      classes: [], source: ['css/styles.css', 'css/ds3.css', 'css/upgrades.css', 'css/wallet.css'], props: [], states: [], dsTokens: [],
      notes: 'Counts rules whose colour properties (color, background*, border*, outline, box-shadow, fill, stroke) contain a literal outside var(). Literals inside var(--x, fallback) are ignored.',
      renders: X => {
        const T = X.totals(), o = X.css().offenders.slice(0, 12), own = X.owners(14);
        return [
          V('Per stylesheet', '<table class="lib-tbl"><tr><th>file</th><th>rules with literals</th><th>rules</th></tr>' + Object.entries(T).map(([f, t]) => '<tr><td>' + f + '</td><td>' + t[1] + '</td><td>' + t[0] + '</td></tr>').join('') + '</table>', { frame: 'free' }),
          V('Top owners (literals by first class)', '<table class="lib-tbl"><tr><th>file / class</th><th>literals</th></tr>' + own.map(([k, n]) => '<tr><td>' + X.esc(k) + '</td><td>' + n + '</td></tr>').join('') + '</table>', { frame: 'free' }),
          V('Single rules with most literals', '<table class="lib-tbl"><tr><th>rule</th><th>n</th></tr>' + o.map(r => '<tr><td>' + X.esc(r.file + ' ' + r.sel) + '</td><td>' + r.n + '</td></tr>').join('') + '</table>', { frame: 'free' })
        ];
      },
      addedBy: BY, dateAdded: DT
    },

    /* ================= LAYOUT SHELLS ================= */
    {
      id: 'shell-phone', name: 'Phone frame and screen', category: 'Layout shells', status: 'core',
      description: 'The 390 x 844 phone that holds every screen: rounded frame, #screen layer, status bar with Dynamic Island, home bar, scrolling .body, bottom dock, and the #sheet-wrap layer for sheets (z-index 80).',
      whenToUse: 'Every screen is a SCREENS.name() string drawn into #screen by draw(). Build the screen as .hdr + .body (+ .dock); never position against the viewport.',
      classes: ['.phone', '.screen', '.status', '.island', '.home-bar', '.body', '.hdr', '.dock', '.sheet-wrap'], source: ['index.html #phone #screen #sheet-wrap', 'js/app.js draw()', 'css/styles.css .phone .screen .status .home-bar'],
      props: ['.phone.base = surface-base background (checkout, result screens)', 'body.mobile = full-bleed, status bar hidden, real safe areas'], states: ['desktop frame (rounded, 390x844)', 'body.mobile (full screen)'],
      dsTokens: ['--bg-primary', '--surface-base', '--r-screen', '--overlayer'],
      anatomy: ['Phone: 390 x 844, radius --r-screen', 'Status bar + island: 46px top inset (hidden on real phones)', '.hdr: sticky/absolute top bar, see Page header', '.body: scrolling content with the page gutter', '.dock: bottom action bar', 'Home bar: 5px indicator at the bottom'],
      measure: [{ label: 'Phone frame', sel: '.lib-ph', props: ['size', 'border-radius'] }, { label: 'Status bar', sel: '.status', props: ['height', 'padding'] }, { label: 'Home bar', sel: '.home-bar', props: ['size'] }, { label: 'Body', sel: '.body', props: ['padding', 'gap'] }],
      dos: ['Compose screens from .hdr + .body + .dock.', 'Leave room under the dock (padding-bottom on .body, e.g. 150px).'],
      donts: ['No fixed heights in px for content.', 'Do not draw your own status bar.'],
      renders: X => [V('My cards', X.src('sc:home'), { frame: 'screen' }), V('Checkout (.phone.base)', X.src('sc:pay'), { frame: 'screen', cls: 'base' })],
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'header', name: 'Page header (hdr)', category: 'Layout shells', status: 'core',
      description: 'Screen header: leading back/close, centred or left title (optional second line), optional trailing action. Plain, two-line, left-title and close variants.',
      whenToUse: 'Every pushed screen. Two-line variant for context (zone name + "3 cards"). There is no large-title header in the prototype: titles are 18px bold centred (.ttl) or 22px in sheets (.h22).',
      classes: ['.hdr', '.nav', '.lead', '.mid', '.ttl', '.ttl2', '.sub', '.act'], source: 'js/app.js hdr({lead, title, sub, two, center, left, trail, trailAct, trailHtml, swap})',
      props: ['lead: back | close', 'title', 'two + sub', 'left', 'center', 'trail'], states: ['default', 'scrolled (blur band appears, see Progressive blur header)'],
      dsTokens: ['--bg-primary', '--border-tertiary', '--content-primary', '--content-secondary'], cls: 'lib-hdr',
      anatomy: ['.lead: 40px icon button (back / close)', '.mid: title (and optional .sub line), centred or left', '.act: trailing icon button or spacer (.sp) so the title stays centred', 'Top inset under the status bar'],
      measure: [{ label: 'Header', sel: '.hdr', props: ['size', 'padding'] }, { label: 'Row', sel: '.hdr .c', props: ['height', 'padding', 'gap'] }, { label: 'Icon button', sel: '.hdr .bi', props: ['size', 'border-radius'] }, { label: 'Title', sel: '.hdr .ttl', props: ['font-size', 'font-weight'] }],
      dos: ['Always pass lead (back or close) on pushed screens.', 'Keep titles short; use two-line for zone/card context.'], donts: ['Do not put more than one trailing action.', 'Do not recolour the header: it is a gradient of --bg-primary.'],
      renders: X => [
        V('Back + title', X.call('hdr', { lead: 'back', title: 'Add Play Pass' })),
        V('Close + title', X.call('hdr', { lead: 'close', title: 'Details' })),
        V('Two-line title', X.call('hdr', { lead: 'back', title: 'BLVD World', sub: '3 cards', two: true, center: true })),
        V('Left title, trailing close', X.call('hdr', { lead: 'back', title: 'Order', left: true, trail: true }))
      ],
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'header-blur', name: 'Progressive blur header', category: 'Layout shells', status: 'area:bookings',
      description: 'Header whose background is a 4-layer progressive blur (.u-pb) that fades in when the page scrolls (.u-scrolled).',
      whenToUse: 'Pages with content scrolling under the header (Bookings, tickets). Add the blur layers as the first child of .hdr. Wallet has its own variant (see Floating blur header when added).',
      classes: ['.u-pb', '.u-pbt', '.u-pbb', '.u-band', '.u-scrolled'], source: ['js/upgrades.js (blur injection near "u-pb")', 'css/upgrades.css .u-pb'], props: ['top (.u-pbt)', 'bottom (.u-pbb) for docks', 'band (.u-band)'], states: ['top of page (transparent)', 'scrolled (.u-scrolled blur on)'],
      dsTokens: ['--bg-primary'], cls: 'lib-hdr',
      anatomy: ['4 stacked &lt;i&gt; layers: backdrop blur 1 / 3 / 6 / 12 px with decreasing masks', '::after gradient of the page background for legibility'],
      measure: [{ label: 'Blur host', sel: '.u-pb', props: ['size', 'opacity'] }],
      dos: ['Toggle .u-scrolled on the screen (js/upgrades.js does it on scroll).'], donts: ['Do not stack it with a solid header background.'],
      notes: 'The .u-pb::after gradient uses rgba literals, see the DS3 audit line.',
      renders: X => {
        const h = X.call('hdr', { lead: 'back', title: 'My tickets' });
        const bg = '<div style="position:absolute;inset:0;background:var(--bg-accent);opacity:.5"></div><div style="position:absolute;left:24px;top:60px;width:240px;height:40px;border-radius:12px;background:var(--content-primary)"></div>';
        const blur = '<div class="u-pb" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';
        const inner = X.mod(h, el => el.insertAdjacentHTML('afterbegin', blur));
        return [
          V('Top of page', bg + h, { note: 'blur off' }),
          V('Scrolled', '<div class="u-scrolled">' + bg + inner + '</div>', { state: 'selected', note: 'content blurs under the header' })
        ];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'header-sheet', name: 'Sheet / page header (.uph)', category: 'Layout shells', status: 'area:bookings',
      description: 'Header inside a full-page sheet: back button, 22px title, spacer for symmetry.', whenToUse: 'Top of full-page sheets (Choose tickets, Compare).',
      classes: ['.dh', '.uph', '.uph-t', '.uph-sp', '.h22'], source: 'js/upgrades.js SHEETS.usel (.uph)', props: ['title'], states: ['default'], dsTokens: ['--bg-primary', '--border-tertiary'],
      measure: [{ label: 'Header', sel: '.uph', props: ['size', 'padding', 'gap'] }],
      renders: X => [V('Default', X.pick('sh:usel', '.uph'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'header-discover', name: 'Discover header + search', category: 'Layout shells', status: 'core',
      description: 'Home header with the Webook mark, country chip, avatar, and the search field below.',
      whenToUse: 'Top of Discover only.', classes: ['.dsc-hdr', '.dsc-nav', '.dsc-act', '.wbk', '.avatar', '.search'], source: 'js/app.js SCREENS.discover (.dsc-hdr, .search)', props: [], states: ['default'], dsTokens: ['--border-tertiary', '--bg-transparent-5'], cls: 'lib-hdr',
      measure: [{ label: 'Header', sel: '.dsc-hdr', props: ['size', 'padding'] }, { label: 'Search', sel: '.search', props: ['height', 'padding', 'border-radius'] }],
      renders: X => [V('Header', X.pick('sc:discover', '.dsc-hdr')), V('Search field', X.pick('sc:discover', '.search'), { cls: '' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'sticky-nav', name: 'Sticky tabs / filter bar', category: 'Layout shells', status: 'core',
      description: 'Chip or tab rows that stay at the top while the list scrolls under them: package filter (.vflt) on the venue page, zone chips (.acbar) on All cards, event chips on event pages.',
      whenToUse: 'A filter that must stay reachable on a long list. Sits directly under the header; scrolls sideways if it overflows.',
      classes: ['.vflt', '.acbar', '.acchip', '.ev-chips'], source: ['js/venue.js SCREENS.vq (.vflt)', 'js/app.js SCREENS.allcards (.acbar)', 'css/styles.css position:sticky rules'], props: ['position:sticky; top below the header'], states: ['default', 'stuck (gets background + hairline)'],
      dsTokens: ['--bg-primary', '--border-tertiary'],
      measure: [{ label: 'Venue filter', sel: '.vflt', props: ['height', 'padding', 'gap'] }, { label: 'Zone chips bar', sel: '.acbar', props: ['height', 'padding', 'gap'] }],
      dos: ['Keep the bar to one line of chips.', 'Selected chip = 1px --border-primary.'], donts: ['No second sticky element under the bar.'],
      renders: X => {
        const lines = '<div style="height:520px;padding:16px"><div class="t15">List content scrolls under the bar. Scroll this frame.</div><div class="t13 sec" style="margin-top:16px">Row 1</div><div class="t13 sec" style="margin-top:56px">Row 2</div><div class="t13 sec" style="margin-top:56px">Row 3</div><div class="t13 sec" style="margin-top:56px">Row 4</div><div class="t13 sec" style="margin-top:56px">Row 5</div></div>';
        const wrap = bar => '<div style="height:240px;overflow:auto;position:relative;border-radius:var(--r-m);background:var(--bg-primary)"><div style="position:sticky;top:0;z-index:2;background:var(--bg-primary)">' + bar + '</div>' + lines + '</div>';
        return [V('Venue package filter (.vflt)', wrap(X.pick('sc:vq', '.vflt')), { frame: 'free', note: 'scroll to see it stick' }), V('Zone chips (.acbar)', wrap(X.pick('sc:allcards', '.acbar')), { frame: 'free' })];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'tabbar', dateUpdated: '2026-12-07', name: 'Bottom tab bar',
      notes: 'Fill: --bg-transparent-5 with 12px blur. On touch screens (pointer: coarse) the blur is dropped and the veil is --bg-secondary at 90%.', category: 'Layout shells', status: 'core',
      description: 'Discover / Bookings / Chat / ... bottom navigation with 24px icons and labels.', whenToUse: 'Root screens only.',
      classes: ['.dtabs', '.dtab', '.dtab.on'], source: 'js/app.js SCREENS.discover (.dtabs)', props: ['4-5 tabs'], states: ['default', 'selected (.on)'], dsTokens: ['--bg-primary', '--border-tertiary', '--content-secondary', '--content-primary'], cls: 'lib-dock',
      anatomy: ['Floating pill above the home bar', '24px icon + 11-12px label per tab', 'Selected tab: primary content colour'],
      measure: [{ label: 'Bar', sel: '.dtabs', props: ['size', 'padding', 'border-radius', 'gap'] }, { label: 'Tab', sel: '.dtab', props: ['size', 'gap'] }],
      dos: ['Only on root screens.', 'Max 5 tabs.'], donts: ['Do not show it together with a dock CTA.'],
      renders: X => [V('Discover selected', X.pick('sc:discover', '.dtabs'), { cls: 'lib-dock', state: 'selected' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'dock', name: 'Bottom action bar (dock)', category: 'Layout shells', status: 'core',
      description: 'Sticky bar at the bottom of a screen or sheet holding the main button. Gradient dock on pages, solid dock for summaries, .fdock inside sheets.',
      whenToUse: 'Any screen with a primary action. Pair with the progressive blur band (.u-pbb) on Bookings screens.',
      classes: ['.dock', '.dock.solid', '.fdock', '.u-foot', '.u-dock'], source: ['js/app.js dockBtn()', 'js/upgrades.js .u-dock / .u-foot'],
      props: ['gradient dock', 'solid dock (.solid)', 'sheet footer (.fdock, .u-foot)'], states: ['default', 'disabled button inside'],
      dsTokens: ['--bg-primary', '--surface-base', '--border-tertiary'], cls: 'lib-dock',
      anatomy: ['One primary .btn (52px) full width', 'Gradient from transparent to --bg-primary so content fades under it', 'Bottom padding clears the home bar / safe area'],
      measure: [{ label: 'Dock', sel: '.dock', props: ['padding', 'gap'] }, { label: 'Button', sel: '.dock .btn', props: ['height', 'border-radius', 'font-size'] }, { label: 'Sheet footer', sel: '.fdock', props: ['padding'] }],
      dos: ['One primary action per dock.', 'Disable (do not hide) an action that is not ready yet.'], donts: ['No two CTA-pink buttons side by side.'],
      renders: X => [
        V('Page dock', X.pick('sc:home', '.dock'), { cls: 'lib-dock' }),
        V('Solid dock, disabled CTA', X.pick('sc:ucfg', '.dock.u-dock'), { cls: 'lib-dock', state: 'disabled' }),
        V('Sheet footer', X.pick('sh:how', '.fdock'), { cls: 'lib-dock' })
      ],
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'dock-summary', name: 'Summary dock (quantity + total + CTA)', category: 'Layout shells', status: 'area:cashless',
      description: 'Sheet footer that combines a stepper, the running total and the confirm button.', whenToUse: 'Package or ticket details where the buyer sets a quantity and sees the price before paying.',
      classes: ['.ddock', '.dq', '.step'], source: 'js/venue.js SHEETS.vdetails (.ddock)', props: [], states: ['default'], dsTokens: ['--bg-secondary', '--border-tertiary'], cls: 'lib-dock',
      measure: [{ label: 'Dock', sel: '.ddock', props: ['padding', 'gap', 'size'] }],
      renders: X => [V('Package details dock', X.pick('sh:vdetails', '.ddock'), { cls: 'lib-dock' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'safe-area', name: 'Safe-area handling', category: 'Layout shells', status: 'core',
      description: 'Every CSS rule that reads env(safe-area-inset-*), read live from the stylesheets. On a real phone (body.mobile) the status bar is hidden and #screen is pulled up by the top inset.',
      whenToUse: 'Anything fixed to a screen edge: use the same pattern (env(safe-area-inset-bottom) on docks, top inset on headers).',
      classes: ['.dock', '#screen'], source: ['css/styles.css body.mobile rules', 'css/upgrades.css'], props: [], states: ['desktop frame', 'body.mobile'], dsTokens: [],
      dos: ['Test with resize_window mobile and, when possible, a real iPhone.'], donts: ['Do not hard-code 34px for the home bar.'],
      renders: X => { const s = X.css().safe; return [V('Rules using safe-area-inset (' + s.length + ')', '<pre class="lib-code" style="max-height:none;white-space:pre-wrap">' + X.esc(s.join('\n') || 'none found') + '</pre>', { frame: 'free' })]; },
      addedBy: BY, dateAdded: DT
    },

    /* ================= BUTTONS ================= */
    {
      id: 'button',
      anatomy: ['Label (bold, .0125em tracking)', 'Optional leading 20px icon', 'Fill: --btn-primary-bg / --btn-cta-bg / outline'],
      measure: [{ label: 'Primary (L)', sel: '.btn:not(.sm):not(.cta):not(.sec)', props: ['height', 'padding', 'border-radius', 'font-size', 'gap'] }, { label: 'Medium (M)', sel: '.btn.md', props: ['height', 'padding', 'font-size'] }, { label: 'Small (S)', sel: '.btn.sm', props: ['height', 'padding', 'font-size'] }, { label: 'CTA', sel: '.btn.cta', props: ['height', 'background-color'] }],
      dos: ['One primary or CTA per screen.', 'Use sentence case labels that say the result ("Show QR to Pay").'], donts: ['No two filled buttons side by side.', 'Do not change radius or height per screen.'], name: 'Button', category: 'Buttons', status: 'core',
      description: 'Main action button. Sizes follow DS3 (L 52, M 46, S 32). Primary is white, CTA is pink, secondary is outline only.',
      whenToUse: 'One primary or CTA per screen, usually in the bottom dock. Use secondary for the alternative action, .sm for inline or card actions.',
      classes: ['.btn', '.btn.cta', '.btn.sec', '.btn.sm', '.btn.md', '.dock'], source: ['css/styles.css .btn', 'css/ds3.css .btn', 'js/app.js dockBtn(label, act, {dis, icon})'],
      props: ['primary (default)', 'cta (pink)', 'sec (outline)', 'Large (default, 52px, full width)', 'Medium (.md, 46px, auto width)', 'Small (.sm, 32px, auto width)', 'optional leading icon'], states: ['default', 'pressed (:active scales .97)', 'disabled'],
      dsTokens: ['--ds3-control-l', '--ds3-control-m', '--ds3-control-s', '--btn-primary-bg', '--btn-primary-content', '--btn-cta-bg', '--btn-cta-content', '--btn-secondary-border', '--bg-disabled', '--border-tertiary', '--r-full'],
      renders: X => {
        const b = X.pick('sc:home', '.btn');
        const plain = X.mod(b, el => { el.querySelector('.i')?.remove(); el.textContent = 'Continue'; });
        return [
          V('Primary with icon', b, { state: 'default' }),
          V('Primary', plain, { state: 'default' }),
          V('CTA (pink)', X.mod(plain, el => el.classList.add('cta')), { state: 'default' }),
          V('Secondary', X.mod(plain, el => el.classList.add('sec')), { state: 'default' }),
          V('Small secondary', X.mod(plain, el => el.classList.add('sm', 'sec')), { state: 'default' }),
          V('Size Large (52, default)', X.mod(plain, el => { el.textContent = 'Large'; }), { note: '--ds3-control-l, full width' }),
          V('Size Medium (.md, 46)', X.mod(plain, el => { el.classList.add('md'); el.textContent = 'Medium'; }), { note: '--ds3-control-m, auto width' }),
          V('Size Small (.sm, 32)', X.mod(plain, el => { el.classList.add('sm'); el.textContent = 'Small'; }), { note: '--ds3-control-s, auto width' }),
          V('Primary disabled', X.mod(plain, el => el.setAttribute('disabled', '')), { state: 'disabled' })
        ];
      },
      addedBy: BY, dateAdded: DT, notes: 'Loading state is not a button variant: the prototype swaps to the processing screen (center-hd + spinner).'
    },
    {
      id: 'button-pill', name: 'Pill button', category: 'Buttons', status: 'core',
      description: 'Small outlined pill, 32px. Used for "See all", inline links to a list and secondary inline actions.',
      whenToUse: 'Inline or header-level action that is not the primary action of the screen.',
      classes: ['.pill', '.pill.sm', '.pill.md', '.pill.lg'], source: ['css/ds3.css .pill, .pill.md, .pill.lg', 'js/app.js SCREENS.profile (See all)'],
      props: ['Small (default, 32px)', 'Medium (.md, 46px)', 'Large (.lg, 52px)', 'with trailing chevron', 'no icon'], states: ['default', 'pressed'], dsTokens: ['--ds3-control-s', '--ds3-control-m', '--ds3-control-l', '--border-tertiary', '--bg-transparent-10', '--r-full', '--content-primary'],
      notes: 'Sizes: Small 32 (default), Medium 46 (.md), Large 52 (.lg), all in css/ds3.css.', renders: X => {
        const p = X.mod(X.pick('sc:profile', '.pill'), el => el.classList.remove('md'));   /* Profile's pill is .md; strip it to show the default (Small, 32) */
        return [V('With chevron (Small, 32)', p), V('Text only', X.mod(p, el => el.querySelector('.i')?.remove())), V('Size Large (.lg, 52)', X.mod(p, el => el.classList.add('lg')), { note: '--ds3-control-l' }), V('Size Medium (.md, 46)', X.mod(p, el => el.classList.add('md')), { note: '--ds3-control-m' })];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'button-icon',
      anatomy: ['40px round, 1px --border-tertiary outline', '20px icon, currentColor', '.lg 52, .md 46, default 40, .s 32 (same L / M / S scale as Button)'],
      measure: [{ label: 'Icon button', sel: '.bi:not(.s)', props: ['size', 'border-radius', 'padding'] }, { label: 'Large (.lg)', sel: '.bi.lg', props: ['size'] }, { label: 'Medium (.md)', sel: '.bi.md', props: ['size'] }, { label: 'Small', sel: '.bi.s', props: ['size', 'padding'] }],
      dos: ['Always add aria-label.'], donts: ['No text inside an icon button.'], name: 'Icon button', category: 'Buttons', status: 'core',
      description: 'Round 40px outlined button holding one icon. Back, close and view toggles in headers. Sizes: .lg 52, .md 46, default 40, .s 32.',
      whenToUse: 'Header leading/trailing actions and compact toggles. Always give it an aria-label.',
      classes: ['.bi', '.bi.lg', '.bi.md', '.bi.s', '.acv'], source: ['js/app.js bi(name, act, extra, cls)', 'css/ds3.css .bi'],
      props: ['name = icon key from ICONS', 'size: lg (52), md (46), default (40), s (32)'], states: ['default', 'pressed (aria-pressed)', 'disabled'],
      dsTokens: ['--ds3-control-l', '--ds3-control-m', '--ds3-control-s', '--border-tertiary', '--bg-transparent-10', '--content-primary'],
      renders: X => [
        V('Large (.lg, 52)', X.call('bi', 'close', 'close', '', 'lg')), V('Medium (.md, 46)', X.call('bi', 'close', 'close', '', 'md')), V('Default (40)', X.call('bi', 'close', 'close')),
        V('Back', X.call('bi', 'back', 'back')), V('Close', X.call('bi', 'close', 'close')),
        V('Small', X.call('bi', 'close', 'close', '', 's'), { note: '32px' }),
        V('Toggle (pressed)', X.pick('sc:allcards', '.bi.acv'), { state: 'selected' }),
        V('Disabled', X.mod(X.call('bi', 'plus', 'noop'), el => el.setAttribute('disabled', '')), { state: 'disabled' })
      ],
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'button-applepay', name: 'Apple Pay button', category: 'Buttons', status: 'area:cashless',
      description: 'Apple Pay "Pay with" button on the payment screen.',
      whenToUse: 'Only on payment screens with Apple Pay available. Follows Apple branding, so its colours are brand-fixed.',
      classes: ['.apbtn', '.apin', '.apw', '.apimg'], source: 'js/app.js SCREENS.pay (.apbtn)', props: [], states: ['default', 'pressed'],
      dsTokens: [], renders: X => [V('Default', X.pick('sc:pay', '.apbtn'))], addedBy: BY, dateAdded: DT,
      notes: 'Black on white asset is Apple branded and exempt from the token rule.'
    },
    {
      id: 'button-link', name: 'Text link button', category: 'Buttons', status: 'area:bookings',
      description: 'Inline text action such as "Edit tickets".',
      whenToUse: 'Low-emphasis action inside a row or section header.',
      classes: ['.ud-link'], source: 'js/upgrades.js SCREENS.ucfg (.ud-link)', props: [], states: ['default', 'pressed'],
      dsTokens: ['--content-primary'], renders: X => [V('Default', X.pick('sc:ucfg', '.ud-link'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'stepper', name: 'Stepper', category: 'Buttons', status: 'area:cashless',
      description: '48px pill with minus, count, plus. Minus and plus are pink 32px icon buttons.',
      whenToUse: 'Choosing a quantity of passes or tickets.',
      classes: ['.step', '.step .bi'], source: 'js/app.js SCREENS.rides (.step)', props: ['count 0..n'], states: ['default', 'minus disabled at 0'],
      dsTokens: ['--bg-accent', '--bg-disabled', '--border-tertiary'],
      renders: X => {
        const s = X.pick('sc:rides', '.step');
        return [V('At zero', s, { state: 'disabled', note: 'minus disabled' }), V('Quantity 2', X.mod(s, el => { el.classList.remove('z'); el.querySelectorAll('button').forEach(b => b.removeAttribute('disabled')); el.querySelector('span').textContent = '2'; }))];
      },
      addedBy: BY, dateAdded: DT
    },

    /* ================= SELECTION ================= */
    {
      id: 'segmented',
      dateUpdated: '2026-11-24', anatomy: ['Track: pill with 1px --border-tertiary inset ring, transparent', 'Option: bold 13px label, pill', 'Selected: filled --bg-secondary, no border or shadow, --content-primary text, weight 700'],
      measure: [{ label: 'Track', sel: '.seg', props: ['height', 'padding', 'border-radius'] }, { label: 'Option', sel: '.seg button', props: ['height', 'padding', 'font-size'] }],
      dos: ['2-3 options with short labels.'], donts: ['Do not use for navigation between screens: use tabs.'], name: 'Segmented control', category: 'Selection', status: 'core',
      description: 'Pill track with two or three options. The selected option is filled with --bg-secondary (no white border any more). The track keeps its 1px --border-tertiary ring.', notes: 'Changed 2026-11-24 (Tap & Play Card): selected = fill, not border. The sidebar .in-sw .seg keeps its own inverse style.',
      whenToUse: 'Switching between 2-3 views of the same content (Packages / Add cash). More than 3: use chips.',
      classes: ['.seg', '.seg button.on', '.vsw'], source: ['css/ds3.css .seg', 'js/venue.js SCREENS.vq (.seg.vsw)'], props: ['2-3 buttons', 'role tablist or group'], states: ['default', 'selected (.on, aria-selected)'],
      dsTokens: ['--border-tertiary', '--bg-secondary', '--content-primary', '--r-full'],
      renders: X => {
        const s = X.pick('sc:vq', '.seg');
        return [V('First selected', s, { state: 'selected' }), V('Second selected', X.mod(s, el => { const b = el.querySelectorAll('button'); b[0].classList.remove('on'); b[0].setAttribute('aria-selected', 'false'); b[1].classList.add('on'); b[1].setAttribute('aria-selected', 'true'); }), { state: 'selected' })];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'chips-zone',
      anatomy: ['Pill chip, label + count (em)', 'Row scrolls sideways, sticky under the header', 'Selected: 1px --border-primary'],
      measure: [{ label: 'Bar', sel: '.acbar', props: ['height', 'padding', 'gap'] }, { label: 'Chip', sel: '.acchip', props: ['height', 'padding', 'border-radius', 'font-size'] }],
      dos: ['Show the count of results in each chip.'], donts: ['No more than one selected chip (single choice).'], name: 'Filter chips (zones)', category: 'Selection', status: 'area:cashless',
      description: 'Horizontally scrolling filter chips with a count, used to filter All cards by zone.',
      whenToUse: 'Filter a list by one category out of many. Scrolls sideways; selected chip gets a primary border.',
      classes: ['.acbar', '.acchip', '.acchip.on', '.acchip em'], source: 'js/app.js SCREENS.allcards (.acbar)', props: ['chip label + count'], states: ['default', 'selected (.on)'],
      dsTokens: ['--border-tertiary', '--border-primary', '--r-full', '--content-secondary'],
      renders: X => [V('Default', X.pick('sc:allcards', '.acbar')), V('First selected', X.mod(X.pick('sc:allcards', '.acbar'), el => { const c = el.querySelector('.acchip'); c.classList.add('on'); c.setAttribute('aria-selected', 'true'); }), { state: 'selected' })],
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'chips-event', name: 'Event filter chips', category: 'Selection', status: 'area:cashless',
      description: 'Chip row on event pages (ticket count, Recommended, price filters).',
      whenToUse: 'Filters on event ticket lists.', classes: ['.ev-chips', '.ev-chip', '.ev-chip.on'], source: 'js/events.js SCREENS.etk (.ev-chips)', props: ['text', 'leading icon'], states: ['default', 'selected (.on)'],
      dsTokens: ['--border-tertiary', '--border-primary', '--r-full'], renders: X => [V('Row', X.pick('sc:etk', '.ev-chips'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'chip-country', name: 'Country chip', category: 'Selection', status: 'core',
      description: 'Flag + short country name chip in the Discover header.', whenToUse: 'Top-right of the Discover header to change country.',
      classes: ['.cchip', '.flag'], source: 'js/app.js SCREENS.discover (.cchip)', props: [], states: ['default', 'pressed'], dsTokens: ['--border-tertiary', '--r-full'],
      renders: X => [V('Default', X.pick('sc:discover', '.cchip'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'radio-row', name: 'Radio list row', category: 'Selection', status: 'core',
      description: 'Row with title, sub text and a radio mark on the right. Used in filter and picker sheets.',
      whenToUse: 'Single choice from a short list inside a sheet.',
      classes: ['.cf-row', '.rad', '.rad.on'], source: 'js/app.js SHEETS.cfilter (.cf-row)', props: ['title', 'sub text'], states: ['default', 'selected (.rad.on, aria-checked)'],
      dsTokens: ['--border-tertiary', '--border-primary', '--content-secondary'],
      renders: X => [V('Selected', X.pick('sh:cfilter', '.cf-row', 0), { state: 'selected' }), V('Not selected', X.pick('sh:cfilter', '.cf-row', 1))],
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'tier-tile',
      dateUpdated: '2026-11-24', anatomy: ['Amount (bold, SAR icon) + "You get" line', 'Bonus pill (.v2-b / badge .v2-t i)', 'Mark on the right: empty ring, or check circle when selected'],
      measure: [{ label: 'Tile', sel: '.v2-t', props: ['min-height', 'padding', 'border-radius', 'gap', 'border-top-color', 'background-color'] }],
      dos: ['Show what the user receives, not only what they pay.'], donts: ['Do not show a tier that the current rules do not give (bonusFor()).'], name: 'Amount / bonus tier tile', category: 'Selection', status: 'area:cashless',
      description: 'Selectable tile for a top-up amount with the cash you get and a bonus badge (SAR 100 → +10). One design everywhere: default is transparent with a 1px --border-tertiary, radius 16, padding 12/16, min-height 68, gap 12 (same as "Other amount", solid). Selected: --border-primary border, --bg-secondary fill, check circle (--bg-inverse ring, --bg-secondary tick). No green tint, also when bonus cash is off (.vcpg.plain).', notes: 'Changed 2026-11-24 (Tap & Play Card): green border/tint and lime tint removed.',
      whenToUse: 'Choosing one amount out of a fixed set where each has a reward.',
      classes: ['.v2-tiers', '.v2-t', '.v2-t.on', '.v2-m', '.v2-b', '.v2-r'], source: ['js/venue.js SCREENS.vcashpg', 'js/app.js BTIERS / bonusFor()'], props: ['amount', 'you get', 'bonus badge'], states: ['default', 'selected (.on, aria-checked)'],
      dsTokens: ['--border-tertiary', '--border-primary', '--bg-secondary', '--bg-inverse', '--content-primary'],
      renders: X => [V('Tiers', X.pick('sc:vcashpg', '.v2-tiers')), V('Second selected', X.mod(X.pick('sc:vcashpg', '.v2-tiers'), el => { const t = el.querySelectorAll('.v2-t')[1]; t.classList.add('on'); t.setAttribute('aria-checked', 'true'); }), { state: 'selected' })],
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'pay-method', name: 'Payment method list', category: 'Selection', status: 'core',
      description: 'Radio group of payment methods (Apple Pay, card) with logos.', whenToUse: 'Checkout screens.',
      classes: ['.vpm', '.vpm-b', '.vpm-ic', '.vpm-l', '.vpm-r'], source: 'js/app.js SCREENS.pay (.vpm)', props: ['logo', 'label'], states: ['default', 'selected (.on)'], dsTokens: ['--border-tertiary', '--border-primary'],
      renders: X => [V('List', X.pick('sc:pay', '.vpm'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'select-flow', name: 'Flow dropdown (select)', category: 'Selection', status: 'core',
      description: 'The "Flow" picker at the top of the prototype sidebar: styled button over a native select.',
      whenToUse: 'Prototype sidebar settings only. Not a product component.', classes: ['.flow-pick', '.dd', '.dd-b', '.dd-native', '.in-sw', '.in-k'], source: ['js/upgrades.js (flow picker)', 'index.html .flow-pick'],
      props: ['options from FLOWS'], states: ['default', 'open (aria-expanded)'], dsTokens: ['--border-tertiary', '--bg-transparent-5'],
      renders: X => [V('Closed', '<div class="side" style="position:static;width:100%;height:auto;transform:none;padding:0;background:none"><div class="side-body">' + X.dom('.flow-pick') + '</div></div>', { frame: 'free' })],
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'option-row', name: 'Option row (share via)', category: 'Selection', status: 'area:cashless',
      description: 'Full-width button row with an icon and label and a trailing chevron.', whenToUse: 'Choosing a method in a sheet (Via link, Via contacts).',
      classes: ['.fopt'], source: 'js/family.js SHEETS.fshare (.fopt)', props: [], states: ['default', 'pressed'], dsTokens: ['--border-tertiary', '--content-primary'],
      renders: X => [V('Default', X.pick('sh:fshare', '.fopt', 0)), V('Second', X.pick('sh:fshare', '.fopt', 1))], addedBy: BY, dateAdded: DT
    },

    /* ================= NAVIGATION AND HEADERS ================= */
    {
      id: 'tabs-balance', name: 'Balance tabs (Play Passes / Cash)', category: 'Selection', status: 'area:cashless',
      description: 'Two big tabs on My cards that switch the balance area between Play Passes and Cash.', whenToUse: 'My cards balance switcher.',
      classes: ['.m2', '.m2-tabs', '.m2-tab', '.m2-tab.on'], source: 'js/app.js SCREENS.home (.m2-tabs)', props: [], states: ['default', 'selected (.on)'], dsTokens: ['--border-tertiary', '--bg-transparent-5', '--content-primary'],
      renders: X => [V('Tabs', X.pick('sc:home', '.m2-tabs'))], addedBy: BY, dateAdded: DT
    },

    /* ================= SHEETS ================= */
    {
      id: 'sheet-info',
      anatomy: ['Scrim: --overlayer over the screen (tap to close)', 'Handle: small bar centred at the top', 'Header .dh: title (h22) + close icon button', 'Body .db: scrolls, page gutter on both sides', 'Footer .fdock: primary button, clears the home bar'],
      measure: [{ label: 'Sheet', sel: '.drawer', props: ['border-radius', 'padding', 'max-height'] }, { label: 'Header', sel: '.drawer .dh', props: ['padding', 'gap'] }, { label: 'Body', sel: '.drawer .db', props: ['padding', 'gap'] }, { label: 'Footer', sel: '.fdock', props: ['padding'] }],
      dos: ['Open with S.sheet = name; close with data-act="sheetx".', 'Put the single primary action in .fdock.'], donts: ['Do not nest sheets.', 'Do not use a sheet for a long multi-step flow: use a full-page sheet.'], name: 'Bottom sheet (info)', category: 'Sheets', status: 'core',
      description: 'Standard bottom sheet: handle, title, scrolling body, footer button. Dimmed scrim behind (--overlayer).',
      whenToUse: 'Short explanations, confirmations, small pickers. Opened with S.sheet = "name" and SHEETS.name().', frame: 'sheet',
      classes: ['.sheet-wrap', '.drawer', '.dh', '.db', '.fdock'], source: ['js/app.js SHEETS.how', 'js/app.js draw() (sheet host #sheet-wrap)'], props: ['title', 'body', 'footer'], states: ['open', 'closing (240ms slide down)'], dsTokens: ['--overlayer', '--bg-secondary', '--border-tertiary'],
      renders: X => [V('How it works', X.src('sh:how'), { frame: 'sheet', bg: X.src('sc:home') })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'sheet-select', name: 'Bottom sheet (filter list)', category: 'Sheets', status: 'area:cashless',
      description: 'Sheet with a radio list inside (filter cards by zone).', whenToUse: 'Pick one option from a list with counts.', frame: 'sheet',
      classes: ['.drawer', '.cf-row', '.rad'], source: 'js/app.js SHEETS.cfilter', props: [], states: ['open'], dsTokens: ['--overlayer', '--bg-secondary'],
      renders: X => [V('Filter by zone', X.src('sh:cfilter'), { frame: 'sheet', bg: X.src('sc:allcards') })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'sheet-confirm',
      anatomy: ['Same drawer as the info sheet', 'Title + one sentence of consequence', 'Primary (continue) and secondary (leave) buttons stacked'],
      measure: [{ label: 'Sheet', sel: '.drawer', props: ['border-radius', 'padding'] }, { label: 'Header', sel: '.drawer .dh', props: ['padding', 'gap'] }],
      dos: ['State what happens to the user\'s choices and money.'], donts: ['No centred dialog exists in the prototype: confirmations are bottom sheets. Do not introduce an alert-style modal.'], name: 'Bottom sheet (confirm / leave)', category: 'Sheets', status: 'area:bookings',
      description: 'Short confirmation sheet with a primary and a secondary action.', whenToUse: 'Leaving a flow with unsaved choices, destructive confirmations.', frame: 'sheet',
      classes: ['.drawer', '.u-sheet'], source: 'js/upgrades.js SHEETS.uleave', props: [], states: ['open'], dsTokens: ['--overlayer', '--bg-secondary'],
      renders: X => [V('Leave upgrade', X.src('sh:uleave'), { frame: 'sheet', bg: X.src('sc:ucfg') })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'sheet-full',
      anatomy: ['Covers the screen below the status bar (.drawer.full)', 'Own header (.dh / .uph) with back or close', 'Scrolling body', 'Footer CTA (.u-foot / .ddock) pinned at the bottom'],
      measure: [{ label: 'Full sheet', sel: '.drawer', props: ['size', 'border-radius'] }, { label: 'Header', sel: '.uph, .pkh', props: ['padding', 'gap'] }, { label: 'Footer', sel: '.u-foot, .ddock', props: ['padding', 'gap'] }],
      dos: ['Use for multi-step selection that needs a header and footer.'], donts: ['Do not use it for a one-line confirmation.'], name: 'Full-page sheet', category: 'Sheets', status: 'area:bookings',
      description: 'Sheet that covers the whole screen below the status bar with its own header and footer CTA.', whenToUse: 'Multi-step selection inside a flow (choose tickets, compare tiers, package details).', frame: 'sheet',
      classes: ['.drawer.full', '.u-page', '.u-fs', '.pkv2', '.u-foot'], source: ['js/upgrades.js SHEETS.usel', 'js/venue.js SHEETS.vdetails (.pkv2)'], props: ['header', 'scroll body', 'footer'], states: ['open'], dsTokens: ['--bg-secondary', '--overlayer', '--border-tertiary'],
      renders: X => [V('Choose tickets', X.src('sh:usel'), { frame: 'sheet', bg: X.src('sc:umt') }), V('Package details', X.src('sh:vdetails'), { frame: 'sheet', bg: X.src('sc:vq') })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'sheet-contacts', name: 'Sheet with search (contacts)', category: 'Sheets', status: 'area:cashless',
      description: 'Sheet with a search field and a contacts list, includes the "No contacts found" empty line.', whenToUse: 'Pick a person.', frame: 'sheet',
      classes: ['.fsrch', '.fcl', '.fcr', '.fnone'], source: 'js/family.js SHEETS.fcontacts', props: [], states: ['open', 'empty result (.fnone)'], dsTokens: ['--bg-transparent-5', '--border-tertiary'],
      renders: X => [V('Contacts', X.src('sh:fcontacts'), { frame: 'sheet', bg: X.src('sc:fam') })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'sheet-wallet', name: 'Sheet (wallet)', category: 'Sheets', status: 'area:wallet',
      description: 'Wallet sheets (choose wallet, how it works, banks).', whenToUse: 'Wallet flows.', frame: 'sheet',
      classes: ['.w-sheet', '.drawer'], source: 'js/wallet.js SHEETS.wwallets', props: [], states: ['open'], dsTokens: ['--overlayer', '--bg-secondary'],
      renders: X => [V('Wallets', X.src('sh:wwallets'), { frame: 'sheet', bg: X.src('sc:wwal') }), V('Banks', X.src('sh:wbanks'), { frame: 'sheet', bg: X.src('sc:wwd') })], addedBy: BY, dateAdded: DT
    },

    /* ================= LISTS AND ROWS ================= */
    {
      id: 'row-activity',
      anatomy: ['Icon box (.ibox) left', 'Title (bold) + sub line (secondary)', 'Amount right: + positive colour, - primary', 'Hairline divider (.divider) between rows'],
      measure: [{ label: 'Row', sel: '.li-row', props: ['height', 'padding', 'gap'] }, { label: 'Icon box', sel: '.ibox', props: ['size', 'border-radius'] }],
      dos: ['Last row without divider (pass last = true).'], donts: ['Do not write "SAR" as letters: use the symbol via sar().'], name: 'Activity row', category: 'Lists and rows', status: 'area:cashless',
      description: 'Transaction row: icon box, title + sub line, signed amount (+ green, - neutral), optional "View invoice" link.', whenToUse: 'Recent activity lists.',
      classes: ['.li-row', '.ibox', '.actic', '.rowtxt', '.amt', '.amt.pos', '.amt.neg', '.divider'], source: ['js/app.js logRow(r, last)'], props: ['v >0 in / <0 out', 'unit rides or SAR', 'inv: invoice link', 'rf: refund row'], states: ['default', 'refund (tappable)'], dsTokens: ['--content-positive', '--content-secondary', '--border-dimmed'],
      renders: X => {
        const row = (r, last) => X.call('logRow', r, last);
        return [
          V('Cash in', row({ a: 'Top up', b: 'Added to balance • Today, 3:36 PM', v: 100, inv: 1 }, true)),
          V('Cash out', row({ a: 'Superfly', b: 'Spent • Today, 4:01 PM', v: -45 }, true)),
          V('Ride used', row({ a: 'Superfly', b: '1 ride used • Today, 4:01 PM', v: -1, unit: 1 }, true)),
          V('Refund row', row({ a: 'Refund requested', b: 'In review • Yesterday', v: 30, rf: 1, rid: 1 }, true), { state: 'pressed', note: 'tappable' })
        ];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'receipt', name: 'Receipt / summary rows', category: 'Lists and rows', status: 'core',
      description: 'Invoice summary block with label/value rows and a price in SAR.', whenToUse: 'Order summary and confirmation.',
      classes: ['.receipt', '.rsec', '.rrow', '.hr', '.sar'], source: 'js/app.js SCREENS.done (.receipt)', props: [], states: ['default'], dsTokens: ['--border-tertiary', '--content-secondary'],
      renders: X => [V('Invoice', X.pick('sc:done', '.receipt'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'checklist', name: 'Check list', category: 'Lists and rows', status: 'core',
      description: 'Titled list with tick marks, bold lead and grey explanation ("Good to know").', whenToUse: 'Terms, benefits and rules shown below a package or ticket.',
      classes: ['.vcp-terms', '.vchecks', '.ck', '.bts', '.bt-l', '.h18'], source: 'js/app.js SCREENS.rides (.vcp-terms)', props: [], states: ['default'], dsTokens: ['--content-secondary', '--content-positive', '--border-tertiary'],
      renders: X => [V('Good to know', X.pick('sc:rides', '.vcp-terms'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'info-row', name: 'Info row', category: 'Lists and rows', status: 'core',
      description: 'Icon + bold line + small grey line, for short notes inside checkout.', whenToUse: 'Explain a rule at the point of decision (entry ticket is separate).',
      classes: ['.vinfo2', '.vi-ic'], source: 'js/app.js SCREENS.pay (.vinfo2)', props: [], states: ['default'], dsTokens: ['--bg-transparent-5', '--content-secondary'],
      renders: X => [V('Default', X.pick('sc:pay', '.vinfo2'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'accordion', name: 'Accordion (details)', category: 'Lists and rows', status: 'area:cashless',
      description: 'Native details/summary with a chevron, used for passes and FAQ with usage history inside.', whenToUse: 'Long lists where each item expands.',
      classes: ['.vfs-i', '.pk-d', '.pk-s', '.vfaq-g', '.pk-g'], source: 'js/app.js SHEETS.passes (.pk-d)', props: [], states: ['collapsed', 'open'], dsTokens: ['--border-tertiary', '--content-secondary'],
      renders: X => [V('Open', X.pick('sh:passes', '.pk-d')), V('Collapsed', X.mod(X.pick('sh:passes', '.pk-d'), el => el.removeAttribute('open')))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'input-search', name: 'Search input', category: 'Inputs and forms', status: 'area:cashless',
      description: 'Pill search field with a leading icon and live filtering.', whenToUse: 'Filtering a contact or card list.',
      classes: ['.fsrch', '.search'], source: 'js/family.js SHEETS.fcontacts (.fsrch)', props: [], states: ['default', 'focused', 'empty result'], dsTokens: ['--bg-transparent-5', '--border-tertiary'],
      renders: X => [V('Default', X.pick('sh:fcontacts', '.fsrch')), V('Empty result text', X.mod(X.pick('sh:fcontacts', '.fnone'), el => el.removeAttribute('hidden')), { state: 'error' })], addedBy: BY, dateAdded: DT
    },

    /* ================= CARDS ================= */
    {
      id: 'card-tap', name: 'Tap & Play card', category: 'Cards', status: 'area:cashless',
      description: 'The physical-style card artwork with holder name and number, optional QR badge. Inactive cards are dimmed with a label.', whenToUse: 'My cards, All cards, pick a card.',
      classes: ['.card', '.card.big', '.card.art', '.cover', '.nm', '.num', '.cqr', '.inact'], source: ['js/app.js card(c, cls)', 'zoneArt(zone)'], props: ['c = card object', 'cls big | dk'], states: ['default', 'inactive'], dsTokens: [],
      renders: X => {
        const c = X.state().cards[0];
        return [V('Active', X.call('card', c)), V('Inactive', X.call('card', Object.assign({}, c, { active: false })), { state: 'disabled' })];
      },
      addedBy: BY, dateAdded: DT
    },
    {
      id: 'card-pass', name: 'Play Pass balance card', category: 'Cards', status: 'area:cashless',
      description: 'Pass card in the balance rail: kind icon, name, count left, ride segments and clock.', whenToUse: 'My cards balance area (Rides, Skill games, Activities).',
      classes: ['.m2-d', '.m2-dn', '.rbar'], source: 'js/app.js SCREENS.home (.m2-d), kindPass / passBody', props: ['kind', 'left/total'], states: ['default', 'active (.act)'], dsTokens: ['--bg-transparent-5', '--border-tertiary', '--content-secondary'],
      renders: X => [V('Active pass', X.pick('sc:home', '.m2-d'), { state: 'selected' }), V('Next pass', X.pick('sc:home', '.m2-d', 1))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'card-package', name: 'Package card (.tix)', category: 'Cards', status: 'area:cashless',
      description: 'Venue pass package: thumbnail video, name, value, price, stepper and BEST VALUE tag.', whenToUse: 'Buy a Play Pass.', classes: ['.vlist', '.tix', '.th', '.ct', '.best', '.tag'], source: 'js/app.js SCREENS.rides (.tix) / js/venue.js', props: ['count', 'price', 'save tag'], states: ['default', 'selected quantity'], dsTokens: ['--bg-transparent-5', '--border-tertiary', '--bg-accent'],
      renders: X => [V('Package', X.pick('sc:rides', '.tix')), V('Second package', X.pick('sc:rides', '.tix', 1))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'card-ticket', name: 'Ticket card', category: 'Cards', status: 'area:bookings',
      description: 'Ticket with a tier band, seat grid, perforation cut, price and Show QR.', whenToUse: 'My tickets, upgrade selection.', classes: ['.tp-card', '.tp-band', '.tp-bi', '.tp-no', '.tp-grid', '.tp-cut', '.tp-ft', '.tp-price', '.tp-qr'], source: 'js/upgrades.js SCREENS.umt (.tp-card)', props: ['data-tier: vip | prem | ...'], states: ['default', 'selected (us-card)', 'disabled'], dsTokens: ['--border-tertiary', '--content-secondary'],
      renders: X => [V('Ticket', X.pick('sc:umt', '.tp-card')), V('Selectable', X.pick('sh:usel', '.us-card'), { state: 'default' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'card-family', name: 'Linked card summary', category: 'Cards', status: 'area:cashless',
      description: 'Compact card summary with zone name, last 4 digits, passes and cash.', whenToUse: 'Sharing and card lists.', classes: ['.fcard2', '.fc2-t', '.fc2-b', '.fc2-r'], source: 'js/family.js SCREENS.fam (.fcard2)', props: [], states: ['default'], dsTokens: ['--border-tertiary', '--bg-transparent-5'],
      renders: X => [V('Default', X.pick('sc:fam', '.fcard2'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'card-order', name: 'Order tile', category: 'Cards', status: 'core',
      description: 'Order header on checkout and confirmation: event image tile + card line + title + what is bought.', whenToUse: 'Top of payment and result screens.', classes: ['.order', '.os-o', '.os-p', '.tile', '.meta'], source: 'js/app.js SCREENS.pay / processing (.order)', props: [], states: ['default'], dsTokens: ['--content-secondary'],
      renders: X => [V('Payment', X.pick('sc:pay', '.order')), V('Processing', X.pick('sc:processing', '.os-o'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'card-upgrade-banner', name: 'Upgrade banner', category: 'Cards', status: 'area:bookings',
      description: 'Entry point to the ticket upgrade flow: icon, title, count and arrow. Peek variant shows on Discover.', whenToUse: 'Discover and Bookings.', classes: ['.u-ub', '.u-ub-peek', '.u-ub-ic', '.u-ub-tx', '.u-ub-go', '.ub-ev'], source: 'js/upgrades.js SCREENS.discover (.u-ub)', props: ['peek', 'event card'], states: ['default'], dsTokens: ['--border-tertiary'],
      renders: X => [V('Banner', X.pick('sc:discover', '.u-ub')), V('Event upgrade card', X.pick('sc:discover', '.ub-ev'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'card-event', name: 'Event card', category: 'Cards', status: 'core',
      description: 'Event tile with image, favourite heart, date, title, city and price.', whenToUse: 'Discover rails.', classes: ['.hx-ev', '.hx-img', '.hx-heart'], source: 'js/app.js evCard(e)', props: ['e = EVENTS[i]'], states: ['default'], dsTokens: ['--content-secondary'],
      renders: X => [V('Event', X.call('evCard', X.g('EVENTS')[0]))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'card-wallet', name: 'Wallet balance block', category: 'Cards', status: 'area:wallet',
      description: 'Wallet entry balance: label, big SAR total, "available for withdrawal" line and a requirement tag. Followed by the transaction row.', whenToUse: 'Wallet home.',
      classes: ['.w-top', '.w-k', '.w-big', '.w-av', '.w-avn', '.w-tag', '.w-tx', '.w-tt', '.w-ta'], source: 'js/wallet.js SCREENS.wwal (.w-top, .w-tx)', props: [], states: ['default'], dsTokens: ['--content-secondary', '--border-tertiary'],
      renders: X => [V('Balance block', X.pick('sc:wwal', '.w-top')), V('Transaction row', X.pick('sc:wwal', '.w-tx'))], addedBy: BY, dateAdded: DT
    },

    /* ================= BADGES AND FEEDBACK ================= */
    {
      id: 'badges',
      anatomy: ['Pill, 11-12px bold uppercase or sentence label', 'Optional 12px leading icon'],
      measure: [{ label: 'Best value', sel: '.best', props: ['height', 'padding', 'border-radius', 'font-size'] }, { label: 'Tag', sel: '.tag', props: ['height', 'padding', 'border-radius', 'font-size'] }],
      dos: ['One badge per item.'], donts: ['Do not use a badge as a button.'], name: 'Badges, tags and pills', category: 'Badges and feedback', status: 'core',
      description: 'Small labels: BEST VALUE, Save 40%, +10 bonus, tier tag, premium mark.', whenToUse: 'Highlight a property of an item. One badge per item.',
      classes: ['.best', '.tag', '.v2-b', '.ts-tier', '.prem'], source: ['js/app.js SCREENS.rides (.best, .tag)', 'js/venue.js .v2-b', 'js/upgrades.js .ts-tier'], props: ['text', 'leading icon'], states: ['default'], dsTokens: ['--bg-brand-5', '--content-inverse', '--content-brand-5', '--bg-transparent-10'],
      renders: X => [V('Best value', X.pick('sc:rides', '.best')), V('Save tag', X.pick('sc:rides', '.tag')), V('Bonus', X.pick('sc:vcashpg', '.v2-b')), V('Tier tag', X.pick('sh:usel', '.ts-tier'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'toast',
      anatomy: ['Icon disc (.t-ic) 16px', 'Bold message + optional small sub line', 'Drops in from the top, auto-dismisses'],
      measure: [{ label: 'Toast', sel: '.toast2', props: ['padding', 'gap', 'border-radius', 'max-width'] }],
      dos: ['Use for small confirmations and recoverable errors.'], donts: ['Do not use for blocking errors: use the message banner or result screen.'], name: 'Toast', category: 'Badges and feedback', status: 'core',
      description: 'Transient message dropping in from the top: icon, bold line, optional small line. Error variant for failures.', whenToUse: 'Confirm a small action or report a recoverable error. Auto-dismisses after 3.2 s (4.8 s with a sub line).',
      classes: ['.toast2', '.toast2.err', '.t-ic', '.t-tx'], source: 'js/app.js toast(m, sub, tone)', props: ['message', 'sub', 'tone err'], states: ['default', 'error'], dsTokens: ['--bg-secondary', '--content-positive', '--content-negative'],
      renders: X => {
        const t = (m, sub, err) => '<div class="toast2' + (err ? ' err' : '') + '" role="' + (err ? 'alert' : 'status') + '" style="position:relative;top:auto;left:auto;transform:none;margin:0 auto;opacity:1"><span class="t-ic">' + X.ic(err ? 'info' : 'check', 16) + '</span><span class="t-tx"><b>' + m + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></div>';
        return [V('Success', t('Card added')), V('With sub line', t('Passes added', 'They show on your card now')), V('Error', t('Something went wrong', 'Try again', true), { state: 'error' })];
      },
      addedBy: BY, dateAdded: DT, notes: 'Samples reproduce the exact markup toast() builds; the real function appends to #screen and animates, so it cannot be shown statically.'
    },
    {
      id: 'banner-msg', name: 'Message banner', category: 'Badges and feedback', status: 'core',
      description: 'Inline banner with icon and text. Warn (yellow) and plain variants; warning box with bold lead for family invites.', whenToUse: 'Explain a blocking or risky situation inside a flow (payment declined, trust warning).',
      classes: ['.msg', '.msg.warn', '.fwarn', '.rwarn'], source: ['js/upgrades.js SCREENS.ufail (.msg)', 'js/family.js SCREENS.finv (.fwarn)'], props: ['warn', 'title + body'], states: ['default', 'warn / error'], dsTokens: ['--content-warning', '--border-tertiary', '--bg-transparent-5'],
      renders: X => [V('Warning message', X.pick('sc:ufail', '.msg'), { state: 'error' }), V('Trust warning', X.pick('sc:finv', '.fwarn'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'status-screen', name: 'Result status (loading / success / failed)', category: 'Badges and feedback', status: 'core',
      description: 'Centred status blocks for processing, success and failure screens: spinner, check badge, fail icon, title and text.', whenToUse: 'Payment and flow results.',
      classes: ['.center-hd', '.spin', '.okic', '.failic', '.h30'], source: ['js/app.js SCREENS.processing', 'SCREENS.done', 'SCREENS.failed'], props: [], states: ['loading', 'success', 'error'], dsTokens: ['--content-positive', '--content-negative', '--content-secondary'],
      renders: X => [V('Loading', X.pick('sc:processing', '.center-hd'), { state: 'loading' }), V('Success', X.pick('sc:done', '.okic'), { state: 'default' }), V('Failed', X.pick('sc:failed', '.failic'), { state: 'error' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'empty-state', name: 'Empty / no result', category: 'Badges and feedback', status: 'core',
      description: 'Plain one-line empty state ("No contacts found"). Larger empty states live in the wallet and activity screens.', whenToUse: 'A search or list that returned nothing.', classes: ['.fnone'], source: 'js/family.js SHEETS.fcontacts (.fnone)', props: [], states: ['visible'], dsTokens: ['--content-secondary'],
      renders: X => [V('No contacts', X.mod(X.pick('sh:fcontacts', '.fnone'), el => el.removeAttribute('hidden')))], addedBy: BY, dateAdded: DT,
      notes: 'Gap: there is no illustrated empty state component yet. Wallet "Empty" history scenario is the closest; propose one via the intake if needed.'
    },
    {
      id: 'price-sar', dateUpdated: '2026-11-24', name: 'Price / SAR amount', category: 'Badges and feedback', status: 'core',
      description: 'SAR symbol (icon, not text) + number. sar(n) for text size, sarn(n, px) for fixed icon size.', whenToUse: 'Every price or balance. Never write "SAR" as letters beside an amount in UI.',
      classes: ['.sar', '.sym'], source: ['js/icons.js sar(n, cls)', 'js/app.js sarn(n, px)', 'js/app.js fmt(n)'], props: ['number', 'icon px'], states: ['default'], dsTokens: ['--content-primary'],
      renders: X => [V('sar(240)', '<div class="t15">' + X.sar(240) + '</div>'), V('sarn(110, 18)', '<div class="h22">' + X.call('sarn', 110, 18) + '</div>'), V('fmt(1234.5)', '<div class="t15">' + X.call('sarn', X.call('fmt', 1234.5), 14) + '</div>'),
        V('Wallet MAD (text, wmoney)', '<div class="t15">' + X.ctx({ flow: 'wallet', cur: 'MAD' }, () => { const t = document.createElement('template'); t.innerHTML = X.fresh('sc:wwal'); return t.content.querySelector('.w-mad').outerHTML; }) + '</div>', { note: 'MAD wallet: "MAD 20,000" as text, signs in front' })], addedBy: BY, dateAdded: DT,
      notes: 'money() / currency conversion lives inside js/upgrades.js (IIFE) and is not callable from here.'
    },

    /* ================= MEDIA AND ICONS ================= */
    {
      id: 'icons-core', name: 'Icon set (ic)', category: 'Media and icons', status: 'core',
      description: 'Custom SVG icon set of the prototype. ic(name, size) wraps it in a sized span; colour follows currentColor.', whenToUse: 'First choice for icons. Use lu() only for names not in this set.',
      classes: ['.i'], source: ['js/icons.js ICONS', 'js/icons.js ic(name, size)'], props: ['name', 'size px'], states: [], dsTokens: ['--content-primary'],
      renders: X => [V('All icons', '<div class="lib-icons">' + Object.keys(X.g('ICONS')).map(n => '<div>' + X.ic(n, 24) + n + '</div>').join('') + '</div>', { frame: 'free' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'icons-lucide', name: 'Icon set (lu / Lucide)', category: 'Media and icons', status: 'core',
      description: 'Lucide icons used by Bookings and Wallet. lu(name, size) returns an inline stroke SVG.', whenToUse: 'When the core ICONS set has no icon. Stroke 1.8, currentColor.',
      classes: [], source: ['js/lucide.js LUCIDE', 'js/upgrades.js lu(name, size)'], props: ['name', 'size px'], states: [], dsTokens: ['--content-primary'],
      renders: X => [V('All icons', '<div class="lib-icons">' + Object.keys(X.P.LUCIDE).map(n => '<div>' + X.lu(n, 24) + n + '</div>').join('') + '</div>', { frame: 'free' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'avatar', name: 'Avatar and stories', category: 'Media and icons', status: 'core',
      description: 'Profile avatar button, contact avatar (.fav) and story circles.', whenToUse: 'Header profile, contact lists, Discover stories.', classes: ['.avatar', '.fav', '.stories', '.story'], source: ['js/app.js SCREENS.discover', 'js/family.js SCREENS.finv (.fav)'], props: ['big (.fav.big)'], states: ['default'], dsTokens: ['--border-tertiary'],
      renders: X => [V('Avatar', X.pick('sc:discover', '.avatar')), V('Contact avatar', X.pick('sc:finv', '.fav')), V('Stories', X.pick('sc:discover', '.stories'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'qr-block', name: 'QR block', category: 'Media and icons', status: 'core',
      description: 'A real, scannable QR on a white box: solid squares, never animated, readable from far away. Venue and ticket variants. qrCode(text) draws the code; qrSvg(seed) is its short form for the mock tickets.', whenToUse: 'Show to pay, entry, ticket QR.',
      classes: ['.qrbox', '.vqrbox', '.cqr', '.tp-qr'], source: ['js/qr-code.js qrCode(text)', 'js/app.js qrSvg(seed)', 'js/app.js SCREENS.qr (.qrbox)', 'js/venue.js SCREENS.vqr (.vqrbox)'], props: ['seed'], states: ['default', 'redeemed (.blur + stamp)'], dsTokens: ['--bg-inverse'],
      renders: X => [V('Card QR', X.pick('sc:qr', '.qrbox')), V('Venue QR', X.pick('sc:vqr', '.vqrbox')), V('Redeemed', X.pick('sc:vband', '.vqrbox'), { state: 'disabled' }), V('Show QR button', X.pick('sc:umt', '.tp-qr'))], addedBy: BY, dateAdded: DT
    },
    {
      id: 'ride-bar', name: 'Ride segments bar', category: 'Media and icons', status: 'area:cashless',
      description: 'One segment per ride in a pass; filled segments are rides left.', whenToUse: 'Show remaining rides of a pass.', classes: ['.rbar'], source: 'js/app.js rbar(left, tot)', props: ['left', 'tot'], states: ['full', 'partial', 'empty'], dsTokens: ['--bg-accent', '--bg-transparent-10'],
      renders: X => [V('4 of 6', X.call('rbar', 4, 6)), V('Full 5 of 5', X.call('rbar', 5, 5)), V('Empty 0 of 3', X.call('rbar', 0, 3), { state: 'disabled' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'paylogos', name: 'Payment logos strip', category: 'Media and icons', status: 'core',
      description: 'Row of accepted payment brand marks.', whenToUse: 'Under payment buttons.', classes: ['.paylogos', '.pl'], source: ['js/paylogos.js', 'js/app.js SCREENS.pay (.paylogos)'], props: [], states: ['default'], dsTokens: [],
      renders: X => [V('Strip', X.pick('sc:pay', '.paylogos'))], addedBy: BY, dateAdded: DT, notes: 'Brand marks keep their own colours.'
    },

    /* ===== WALLET INTAKE (request 1, 2026-11-24) ===== */
    {
      id: 'wallet-header-float', name: 'Floating blur header', category: 'Layout shells', status: 'area:wallet',
      description: 'Header that floats transparent over the glow card and, once the page scrolls, gets a blurred background (82% --bg-primary + 20px backdrop blur + 1px bottom line).',
      whenToUse: 'Pages whose first block is a full-bleed hero that should show through the header. For ordinary content under a header use the Progressive blur header.',
      classes: ['.w-hdrfloat', '.u-blurhdr', '.u-scrolled', '.u-pb', '.hdr'], source: ['js/wallet.js wHdr()', 'css/wallet.css lines 364-368 (#screen.u-blurhdr.w-hdrfloat.u-scrolled .hdr)'],
      props: ['classes on #screen: u-blurhdr + w-hdrfloat; u-scrolled toggled at scrollTop > 4'], states: ['top (transparent)', 'scrolled (blurred)'],
      dsTokens: ['--bg-primary', '--border-tertiary'], cls: '',
      anatomy: ['Normal .hdr, pulled over the hero (hero margin-top -122px)', 'wHdr() also injects the shell .u-pb layers as the first child', 'Scrolled rule overrides the header background with !important'],
      measure: [{ label: 'Header', sel: '.hdr', props: ['size', 'padding'] }],
      dos: ['Use it only with a hero that starts at the very top.'], donts: ['Do not combine with a solid header background.'],
      notes: 'DIFFERENCE vs Progressive blur header (Bookings): progressive = four stacked layers (blur 1 / 3 / 6 / 12 px, masked) plus an rgba gradient, fades in on any scroll; floating = one flat blur (20 px) on a token tint with a 1px line, and transparent over the hero at the top. Wallet injects the progressive .u-pb layers too and then overrides the header background, so both mechanisms run together. Recommendation for the parent: merge into one pattern, a "blur header" with a flat variant, and drop the rgba gradient in .u-pb::after (it is the only non-token part). Not merged here: that is app CSS. The samples show scroll state by class; the real page toggles u-scrolled from scrollTop.',
      renders: X => {
        const base = X.ctx({ flow: 'wallet' }, () => X.fresh('sc:wwal'));
        const html = X.modAll(base, f => f.querySelector('.hdr').insertAdjacentHTML('afterbegin', '<div class="u-pb" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'));
        return [V('Top of page', html, { frame: 'screen', screenCls: 'u-blurhdr w-hdrfloat', note: 'transparent over the hero' }), V('Scrolled', html, { frame: 'screen', screenCls: 'u-blurhdr w-hdrfloat u-scrolled', state: 'selected', note: 'class set; real page toggles it on scroll' })];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-checklist', name: 'Eligibility check list', category: 'Badges and feedback', status: 'area:wallet',
      description: 'Rows checked one by one (wallet active, balance meets minimum, verified with Nafath). Each row goes wait > load (spinner) > ok or no, with the status icon on the right. Continue stays disabled until all pass.',
      whenToUse: 'A short sequence of pre-conditions that the system verifies before a step (withdraw). Not for static requirement lists: use the Check list.',
      classes: ['.w2-cks', '.w2-ck', '.w2-ck.wait', '.w2-ck.load', '.w2-ck.ok', '.w2-ck.no', '.w2-spin'], source: ['js/wallet.js SHEETS.wwhat, chkRows(), chkPaint(), chkSync()', 'css/wallet.css lines 203-209, 251-268'],
      props: ['row: title + caption', 'status icon right (24px disc)'], states: ['wait (50% opacity)', 'loading (spinner)', 'ok (check, positive)', 'no (cross, negative)', 'button disabled until all ok'],
      dsTokens: ['--content-positive', '--content-negative', '--content-primary', '--content-secondary', '--bg-transparent-10', '--border-tertiary'],
      anatomy: ['Title (16px) + caption (13px secondary)', '24px status disc at the end (order 2)', '1px --border-tertiary divider, no boxes'],
      measure: [{ label: 'Row', sel: '.w2-ck', props: ['padding', 'gap'] }, { label: 'Status disc', sel: '.w2-ck i', props: ['size', 'border-radius'] }],
      dos: ['Run checks in order, 900 ms each (chkSync).', 'Give a reason in the caption of a failed row.'], donts: ['Do not enable Continue while any row is not ok.'],
      notes: 'Animation: spinner 0.8 s linear; ok/no pop with a bespoke cubic-bezier (see Motion). The default sheet shows the real initial state; the other variants set the row classes the way chkPaint() does.',
      renders: X => {
        const base = X.ctx({ flow: 'wallet' }, () => X.fresh('sh:wwhat')), bg = X.ctx({ flow: 'wallet' }, () => X.fresh('sc:wwal'));
        const part = (h, sel) => { const t = document.createElement('template'); t.innerHTML = h; return t.content.querySelector(sel).outerHTML; };
        const paint = st => X.modAll(base, f => {
          f.querySelectorAll('.w2-ck').forEach((el, i) => { const s = st[i]; el.className = 'w2-ck ' + s; el.dataset.s = s; el.querySelector('i').innerHTML = s === 'ok' ? X.ic('check', 14) : s === 'no' ? X.ic('close', 14) : s === 'load' ? '<span class="w2-spin"></span>' : ''; });
          const b = f.querySelector('#wChk'); if (b) { if (st.every(s => s === 'ok')) b.removeAttribute('disabled'); else b.setAttribute('disabled', ''); }
        });
        return [
          V('Sheet, as opened', base, { frame: 'sheet', bg, state: 'loading' }),
          V('Checking second', part(paint(['ok', 'load', 'wait']), '.w2-cks'), { state: 'loading' }),
          V('All passed', part(paint(['ok', 'ok', 'ok']), '.w2-cks'), { state: 'selected', note: 'Continue enabled' }),
          V('One failed', part(paint(['ok', 'no', 'wait']), '.w2-cks'), { state: 'error' })
        ];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-balance-list', name: 'Balance breakdown cards', category: 'Cards', status: 'area:wallet',
      description: 'What the total balance is made of: a horizontal rail of cards (.w2-rail), each with icon circle, status pill (Withdrawable green / Wallet only neutral), title, caption and amount.',
      whenToUse: 'Explaining the composition of one number. Pill says whether each part can leave the wallet.',
      classes: ['.w2-rail', '.w2-bc', '.w2-bch', '.w2-bct', '.w2-bca', '.w2-ti', '.w2-bic', '.fpill', '.fpill.ok', '.fpill.exp'], source: ['js/wallet.js balanceItems() + SCREENS.wwal (.w2-rail > .w2-bc)', 'css/wallet.css .w2-bc (about line 462)'],
      props: ['icon', 'title', 'caption', 'amount', 'can (withdrawable)'], states: ['default', 'withdrawable', 'wallet only'],
      dsTokens: ['--bg-transparent-10', '--border-tertiary', '--content-primary', '--content-secondary'],
      anatomy: ['.w2-bch: 36px icon circle (.w2-ti) left, status pill right', '.w2-bct title (16px semibold) + small caption (13px)', '.w2-bca amount (20px, tabular numbers) at the bottom'],
      measure: [{ label: 'Card', sel: '.w2-bc', props: ['width', 'padding', 'border-radius'] }, { label: 'Icon circle', sel: '.w2-bc .w2-ti', props: ['size', 'border-radius'] }],
      dos: ['Order: withdrawable parts first.'], donts: ['Do not show a part with a zero amount (balanceItems() filters it).'],
      notes: 'DS3 flag: the pill is the shell .fpill, which carries hard-coded colours (see Colour literals / DS3 audit on the Status pill entry).',
      renders: X => { const h = X.ctx({ flow: 'wallet' }, () => X.fresh('sc:wwal')); const t = document.createElement('template'); t.innerHTML = h; const c = t.content.querySelectorAll('.w2-bc'); return [V('Withdrawable', c[0].outerHTML), V('Wallet only', (c[1] || c[0]).outerHTML), V('Rail', t.content.querySelector('.w2-rail').outerHTML)]; },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'pill-status', dateUpdated: '2026-11-24', name: 'Status pill (.fpill)', category: 'Badges and feedback', status: 'core',
      description: 'Small status pill: green with check (ok) or neutral (exp). Shell component, used by family sharing and the wallet breakdown.',
      whenToUse: 'A state label next to a value or person (Withdrawable, Wallet only, Active, Expired).',
      classes: ['.fpill', '.fpill.ok', '.fpill.exp'], source: 'css/styles.css .fpill (js/family.js, js/wallet.js)', props: ['ok', 'exp'], states: ['ok', 'exp'], dsTokens: ['--content-positive', '--content-secondary'],
      notes: 'Shell .fpill still carries hard-coded colours in css/styles.css; inside the wallet scope the colours are overridden with DS3 tokens (css/wallet.css end block "Shell pieces used by Wallet": .w2-bv .fpill.ok/.exp). Other areas still get the literals.',
      renders: X => { const h = X.ctx({ flow: 'wallet' }, () => X.fresh('sc:wwal')); const t = document.createElement('template'); t.innerHTML = h; return [V('Withdrawable', t.content.querySelector('.fpill.ok').outerHTML, { state: 'selected' }), V('Wallet only', t.content.querySelector('.fpill.exp').outerHTML)]; },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-history', name: 'History list', category: 'Lists and rows', status: 'area:wallet',
      description: 'Transactions grouped by day: uppercase day header, row with in/out icon, title (with lock or clock mark), time, signed amount and chevron. A row expands to a note and one button.',
      whenToUse: 'Chronological transaction history inside a page or sheet. Grouping by day header (.w2-hd).',
      classes: ['.w2-hist', '.w2-hd', '.w2-hr', '.w2-hrb', '.w2-ti', '.w2-hi', '.w2-hc', '.w2-hx', '.w2-hb', '.w-tt', '.w-ta'], source: ['js/wallet.js historyHtml(list)', 'css/wallet.css lines 227-240, 315-320'],
      props: ['list = W.hist slice', 'row: in | out, lock, pending'], states: ['default', 'expanded (.open, aria-expanded)', 'pending (clock)', 'locked (lock)'],
      dsTokens: ['--content-positive', '--content-negative', '--content-secondary', '--border-tertiary', '--bg-transparent-10'],
      anatomy: ['.w2-hd day header (12px caps)', '.w2-ti 40px icon disc (positive / negative)', 'Title + optional mark, time below', 'Amount via sarn(), chevron rotates when open', '.w2-hx note + secondary button, indented 52px'],
      measure: [{ label: 'Row button', sel: '.w2-hrb', props: ['padding', 'gap'] }, { label: 'Day header', sel: '.w2-hd', props: ['font-size', 'margin'] }, { label: 'Icon disc', sel: '.w2-ti', props: ['size'] }],
      dos: ['Show the last 4 on the page and link See all.'], donts: ['Do not nest scrolling lists inside a row.'],
      notes: 'The expanded sample appends the exact markup historyHtml() emits for an open row (state W.hopen is private to js/wallet.js, so the library cannot open one).',
      renders: X => {
        const h = X.ctx({ flow: 'wallet' }, () => X.fresh('sc:wwal')); const t = document.createElement('template'); t.innerHTML = h; const list = t.content.querySelector('.w2-hist').outerHTML;
        const open = X.modAll(list, f => { const r = f.querySelector('.w2-hr'); if (!r) return; r.classList.add('open'); r.querySelector('.w2-hrb').setAttribute('aria-expanded', 'true'); r.insertAdjacentHTML('beforeend', '<div class="w2-hx"><p>Your resale earnings are paid 48 hours after the event.</p><button class="btn sec w2-hb">Transaction details</button></div>'); });
        return [V('Last 4', list), V('First row expanded', open, { state: 'selected' })];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-empty', name: 'Empty state (illustrated)', category: 'Badges and feedback', status: 'area:wallet',
      description: 'Centred empty state: 40px receipt icon, bold title and one explanatory line. First illustrated empty state in the prototype.',
      whenToUse: 'A list that has no items yet and the user can fill it (history, passes). For a search with no match use the one-line No result.',
      classes: ['.w2-empty'], source: ['js/wallet.js historyHtml() (SC.hist empty)', 'css/wallet.css lines 241-243'], props: ['icon', 'title', 'text'], states: ['default'],
      dsTokens: ['--content-primary', '--content-secondary'],
      measure: [{ label: 'Empty block', sel: '.w2-empty', props: ['padding', 'gap'] }, { label: 'Title', sel: '.w2-empty b', props: ['font-size', 'line-height'] }],
      dos: ['Say what the user can do next.'], donts: ['No decorative illustration larger than the 40px icon.'],
      notes: 'Closes the earlier gap "no illustrated empty state". Rendered through the real Scenario switch (History = Empty).',
      renders: X => { const h = X.ctx({ flow: 'wallet', sc: { hist: 'empty' } }, () => X.fresh('sc:wwal')); const t = document.createElement('template'); t.innerHTML = h; return [V('No transactions', t.content.querySelector('.w2-empty').outerHTML)]; },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-history-sheet', name: 'Tall sheet with date dropdown and filter chips', category: 'Sheets', status: 'area:wallet',
      description: '92% height sheet (.w-tall) for the full history: header, date dropdown button (.w2-ddb with menu .w2-dm), the All-cards filter chips with counts, then the grouped list.',
      whenToUse: 'A long filtered list that should stay in context of the page behind. Shorter than a full-page sheet, taller than a bottom sheet.',
      classes: ['.w-tall', '.w2-dr', '.w2-dd', '.w2-ddb', '.w2-dm', '.w2-do', '.w2-dn', '.acbar', '.acchip'], source: ['js/wallet.js SHEETS.whall', 'css/wallet.css lines 286-313'],
      props: ['date range dropdown', 'type chips with count'], states: ['open', 'dropdown closed / open', 'chip selected'], dsTokens: ['--bg-secondary', '--bg-tertiary', '--border-tertiary', '--content-primary', '--content-secondary'],
      anatomy: ['Sheet header + close', '.w2-dr: dropdown button left, count right', '.acbar chips (shared pattern), 24px side padding', '.w2-hist list'],
      measure: [{ label: 'Sheet', sel: '.w-tall', props: ['height', 'border-radius'] }, { label: 'Dropdown button', sel: '.w2-ddb', props: ['height', 'padding', 'border-radius'] }],
      dos: ['Reuse .acbar/.acchip for filters.'], donts: ['Do not add a second dropdown row.'],
      notes: 'Shared pieces reused here carry colour literals: .acbar/.acchip (css/styles.css). Dropdown menu (.w2-dm) is only drawn when open; not reachable from outside the closure.',
      renders: X => { const bg = X.ctx({ flow: 'wallet' }, () => X.fresh('sc:wwal')), sh = X.ctx({ flow: 'wallet' }, () => X.fresh('sh:whall')); return [V('History sheet', sh, { frame: 'sheet', bg })]; },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },

    /* ===== WALLET INTAKE, request 2 (2026-11-24): updates + 9 new ===== */
    {
      id: 'wallet-hero', dateUpdated: '2026-11-24', name: 'Glow balance card', category: 'Cards', status: 'area:wallet',
      description: 'Wallet balance hero: centred total over five blurred circles, "Available to withdraw" chip, split bar with legend, Add money + glass Withdraw buttons and a requirement note. Currency-aware (SAR riyal icon, MAD text) and tinted per wallet.',
      whenToUse: 'Top of the Redesign wallet page only. Tint is Auto by default (SAR = Saudi green, MAD = Morocco red); Violet, Saudi and Morocco are forced from the sidebar Card circles switch.',
      classes: ['.w2-hero', '.w2-glow', '.c-sar', '.c-mad', '.t-violet', '.t-saudi', '.t-morocco', '.w2-cir', '.w2-av', '.w2-avchip', '.w2-split', '.w2-leg', '.w2-acts', '.w2-glass', '.w2-info', '.w2-wi', '.w-k'],
      source: ['js/wallet.js SCREENS.wwal (Redesign branch), wmoney()/wsar(), withFlip()', 'css/wallet.css "hero v2, glow style"'],
      props: ['wallet: c-sar | c-mad (own circle layout each)', 'tint: t-violet | t-saudi | t-morocco via --w-violet', 'balance: enough | below minimum'], states: ['default', 'below minimum (scenario)', 'glide: circles move/resize/recolour in 0.8 s when wallet or tint changes (instant with reduced motion)'],
      dsTokens: ['--bg-secondary', '--bg-accent', '--bg-info-strong', '--bg-positive-strong', '--content-negative', '--bg-primary', '--bg-transparent-5', '--bg-transparent-10', '--content-positive', '--content-secondary', '--border-tertiary', '--r-full'],
      anatomy: ['.w2-cir: 5 &lt;i&gt; circles: two big filled glows (blur 26/22px), one small fill+stroke (blur 8px), two stroke rings (blur 6-8px)', '.w-k label, .w2-av total (52px)', '.w2-avchip glass pill', '.w2-split 10px bar (green = withdrawable) + .w2-leg', '.w2-acts: CTA + .w2-glass', '.w2-info requirement note'],
      measure: [{ label: 'Hero', sel: '.w2-hero', props: ['padding', 'border-radius'] }, { label: 'Available chip', sel: '.w2-avchip', props: ['height', 'padding', 'border-radius'] }, { label: 'Split bar', sel: '.w2-split', props: ['height', 'gap'] }, { label: 'Glass button', sel: '.w2-glass', props: ['height', 'border-radius'] }],
      dos: ['Use only on the wallet page; it relies on the floating header.', 'Format amounts with wsar()/wmoney() so the currency shows correctly.'], donts: ['Do not reuse the glass button on opaque surfaces.', 'Do not add a second hero style: Figma (v1) uses .w-top.'],
      notes: 'Tokens verified by grep: css/wallet.css has 0 hex/rgb/rgba matches. DS3 gap: there is no violet token; violet is color-mix(--bg-accent 40%, --bg-info-strong). Morocco tint is color-mix(--content-negative 82%, --bg-primary). The glide transition (withFlip) cannot be shown in a static frame: switch the wallet in the live demo. Balance state is switched through the real Scenario panel.',
      renders: X => {
        const scr = (o) => X.ctx(Object.assign({ flow: 'wallet' }, o), () => X.fresh('sc:wwal'));
        const hero = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content.querySelector('.w2-hero').outerHTML; };
        const wrap = h => '<div class="w2-wal">' + h + '</div>';
        const tint = (h, t) => X.mod(h, el => { el.className = el.className.replace(/\bt-\w+/, 't-' + t); });
        const sar = hero(scr({}));
        return [
          V('SAR, auto tint', wrap(sar), { frame: 'free', cls: 'lib-bare', state: 'default' }),
          V('MAD, auto tint', wrap(hero(scr({ cur: 'MAD' }))), { frame: 'free', cls: 'lib-bare', note: 'currency as text' }),
          V('Violet', wrap(tint(sar, 'violet')), { frame: 'free', cls: 'lib-bare' }),
          V('Saudi', wrap(tint(sar, 'saudi')), { frame: 'free', cls: 'lib-bare' }),
          V('Morocco', wrap(tint(sar, 'morocco')), { frame: 'free', cls: 'lib-bare' }),
          V('Below minimum', wrap(hero(scr({ sc: { bal: 'low' } }))), { frame: 'free', cls: 'lib-bare', state: 'error' })
        ];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-sidebar', dateUpdated: '2026-11-24', name: 'Sidebar: Version and Scenario controls', category: 'Selection', status: 'area:wallet',
      description: 'Prototype chrome (not a product component): a Figma/Redesign version switch and a Scenario panel injected after the Flow dropdown. Visible only for Flow = Wallet.',
      whenToUse: 'Prototype configuration for the wallet flow only.',
      classes: ['.w-ver', '.w-sc', '.w-scr', '.w-scl', '.seg'], source: ['js/wallet.js ("Flow dropdown: a third option": setVer, SW2, syncSc)', 'css/wallet.css .w-ver / .w-sc / .w-scr / .w-scl, lines 4-7'],
      props: ['Version: Figma | Redesign (also ?ver=v1|v2)', 'History: With history | Empty', 'Balance: Enough | Below minimum (both wallets)', 'Wallet: Active | Inactive', 'Nafath: Verified | Not verified (SAR wallet only)', 'Card circles: Auto | Violet | Saudi | Morocco (was "Tint")'], states: ['hidden outside the wallet flow'],
      dsTokens: ['--border-tertiary', '--content-secondary'],
      notes: 'Seg buttons use equal columns whatever the option count. Other flows: css/wallet.css line 7 hides it (body:not([data-flow="wallet"]) .w-ver{display:none!important}); verified by computed style: none in Cashless and Upgrade, shown in Wallet. Samples force display only to show them.',
      renders: X => [V('Controls', '<div class="side" style="position:static;width:100%;height:auto;transform:none;padding:0;background:none"><div class="side-body">' + X.modAll(X.domAll('.w-ver'), f => f.querySelectorAll('.w-ver').forEach(e => { e.style.setProperty('display', 'flex', 'important'); e.style.flexDirection = 'column'; })) + '</div></div>', { frame: 'free' })],
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-selector', name: 'Wallet selector pill + frosted header buttons', category: 'Layout shells', status: 'area:wallet',
      description: '40px pill in the header title slot: round flag + "SAR Wallet" / "MAD Wallet" + chevron; opens the Wallets sheet. On the floating header the back, selector and info buttons share one size, outline and frosted fill.',
      whenToUse: 'A header title that is also a switcher (which wallet am I looking at). Not for plain titles: use the Page header.',
      classes: ['.w-wsel', '.w-flag', '.w-hdrfloat', '.hdr', '.bi'], source: ['js/wallet.js SCREENS.wwal (title passed to hdr())', 'css/wallet.css .w-wsel, .w-hdrfloat .hdr .bi'],
      props: ['SAR | MAD (flag + code)'], states: ['default', 'pressed (bg + scale .97)'],
      dsTokens: ['--bg-transparent-10', '--border-tertiary', '--content-primary', '--content-secondary'], cls: 'lib-hdr',
      anatomy: ['24px round flag', 'Label "XXX Wallet"', '16px chevron', 'Floating header: back / selector / info all 40px, 1px outline, frosted fill'],
      measure: [{ label: 'Pill', sel: '.w-wsel', props: ['height', 'padding', 'gap', 'border-radius'] }, { label: 'Flag', sel: '.w-wsel img', props: ['size'] }],
      dos: ['Show the current wallet code, never only the flag.'], donts: ['Do not use it where the title cannot be switched.'],
      notes: 'Overlap check: the Country chip (.cchip) is a similar flag + label chip but in the Discover header and with a different size; kept separate. Tokens: css/wallet.css has 0 literals.',
      renders: X => {
        const hdr = o => { const h = X.ctx(Object.assign({ flow: 'wallet' }, o), () => X.fresh('sc:wwal')); const t = document.createElement('template'); t.innerHTML = h; return t.content.querySelector('.hdr').outerHTML; };
        return [V('SAR', hdr({})), V('MAD', hdr({ cur: 'MAD' })), V('Floating header (frosted buttons)', hdr({}), { screenCls: 'u-blurhdr w-hdrfloat' })];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-wallets-sheet', name: 'Wallets sheet (currency rows)', category: 'Sheets', status: 'area:wallet',
      description: 'Bottom sheet listing the user\'s wallets: row = 40px flag, bold name, one-line "Withdrawable {amount}", total on the right. Selected row has the stronger outline.',
      whenToUse: 'Choosing one of a small set of accounts that each carry an amount. For plain single choice without amounts use the Radio list row.',
      classes: ['.w-wl', '.w-wr', '.w-wr.on', '.w-wt', '.w-wb', '.w-flag'], source: ['js/wallet.js SHEETS.wwallets', 'css/wallet.css .w-wr'], frame: 'sheet',
      props: ['cur SAR | MAD', 'on = selected'], states: ['default', 'selected (.on)'],
      dsTokens: ['--border-tertiary', '--border-primary', '--content-primary', '--content-secondary'],
      anatomy: ['Flag 40px', '.w-wt: bold name + caption', '.w-wb: total, 16px, no wrap'],
      measure: [{ label: 'Row', sel: '.w-wr', props: ['padding', 'gap', 'border-radius'] }, { label: 'Sheet', sel: '.drawer', props: ['border-radius'] }],
      dos: ['Tapping switches the wallet and the circles glide.'], donts: ['Do not list more than a handful of wallets in this sheet.'],
      notes: 'Overlap check: .w-wr and the Radio list row (.cf-row) both mark a selected row with an outline, but .w-wr has flag + two text lines + amount and no radio mark. Accepted as separate; a merge into one "account row" is possible later.',
      renders: X => {
        const get = o => X.ctx(Object.assign({ flow: 'wallet' }, o), () => [X.fresh('sh:wwallets'), X.fresh('sc:wwal')]);
        const a = get({}), b = get({ cur: 'MAD' });
        return [V('SAR selected', a[0], { frame: 'sheet', bg: a[1], cls: 'lib-short', state: 'selected' }), V('MAD selected', b[0], { frame: 'sheet', bg: b[1], cls: 'lib-short', state: 'selected' })];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-field', name: 'Text field with floating label', category: 'Inputs and forms', status: 'area:wallet',
      description: 'Outlined text field: the label sits inside and floats up when the field is focused or filled. Helper / error line below. Variants: trailing control (Full amount button, paste icon), select (bank, with chevron).',
      whenToUse: 'Any single-line form input. First text input component in the library; the one to reuse for new forms.',
      classes: ['.w-fw', '.w-f', '.w-f.err', '.w-f.dis', '.w-l', '.w-m', '.w-m.err', '.w-sel', '.w-v', '.w-full', '.w-ibtn'], source: ['js/wallet.js field(id, label, value, {err, hint, trail, dis, attrs})', 'css/wallet.css "Forms"'],
      props: ['label', 'value', 'hint', 'err', 'dis', 'trail (control)', 'select variant (.w-sel)'], states: ['default (empty)', 'filled', 'focus (outline brightens)', 'error (.err: red outline + red message)', 'disabled (.dis)', 'with trailing control'],
      dsTokens: ['--bg-secondary', '--border-tertiary', '--border-primary', '--border-negative', '--content-primary', '--content-secondary', '--content-tertiary', '--content-negative', '--bg-accent'],
      anatomy: ['Label (inside, floats up)', 'Input text', 'Optional trailing control', 'Helper or error line (.w-m)'],
      measure: [{ label: 'Field', sel: '.w-f', props: ['height', 'padding', 'border-radius'] }, { label: 'Message', sel: '.w-m', props: ['font-size', 'margin'] }],
      dos: ['Show the reason in the error line, in the field\'s own words.', 'Disable (do not hide) dependent fields until their prerequisite is chosen (IBAN until a bank).'], donts: ['Do not use placeholder text as the label: the label is the span.'],
      notes: 'Overlap check: no other text field existed (the Search input is a pill without a floating label). Focus cannot be forced statically; error and filled samples set the same classes/value the code sets. Tokens: 0 literals in css/wallet.css.',
      renders: X => {
        const h = X.ctx({ flow: 'wallet' }, () => X.fresh('sc:wwd')); const t = document.createElement('template'); t.innerHTML = h; const fw = [...t.content.querySelectorAll('.w-fw')];
        const sel = fw[0].outerHTML, iban = fw[1].outerHTML, name = fw[2].outerHTML;
        const filled = X.mod(name, el => { el.querySelector('input').setAttribute('value', 'Ahmed Hashem'); });
        const err = X.mod(name, el => { el.querySelector('.w-f').classList.add('err'); const m = el.querySelector('.w-m'); m.classList.add('err'); m.textContent = 'Enter the name as it appears on your bank account'; });
        return [V('Default', name), V('Filled', filled), V('Error', err, { state: 'error' }), V('Disabled (IBAN before a bank)', iban, { state: 'disabled' }), V('Select (bank)', sel)];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-amount', name: 'Big amount input', category: 'Inputs and forms', status: 'area:wallet',
      description: 'Question line, centred 48px number input whose width grows with the digits, currency before it (riyal icon or "MAD" text), a helper line and quick chips (minimum, second amount, Full amount).',
      whenToUse: 'Entering one money amount as the main task of a screen (withdraw, top-up). Pair with chips for common values.',
      classes: ['.w2-amtbox', '.w2-amt', '.w2-amt.err', '.w2-cur', '.w2-am', '.w-m', '.w2-chips', '.w2-chip', '.pill'], source: ['js/wallet.js SCREENS.wwd (Redesign)', 'css/wallet.css .w2-amtbox, .w2-amt, .w2-chip'],
      props: ['currency SAR | MAD', 'chips: min, second, Full amount'], states: ['empty (placeholder 0)', 'filled', 'error (red number + red helper)'],
      dsTokens: ['--content-primary', '--content-tertiary', '--content-secondary', '--content-negative', '--bg-accent', '--border-tertiary'],
      anatomy: ['.w-k question', '.w2-amt: currency + input (48px)', '.w-m.w2-am helper "Available X · minimum Y"', '.w2-chips: pill chips'],
      measure: [{ label: 'Amount row', sel: '.w2-amt', props: ['min-height', 'gap'] }, { label: 'Input', sel: '.w2-amt input', props: ['font-size', 'line-height'] }, { label: 'Chip', sel: '.w2-chip', props: ['height', 'padding'] }],
      dos: ['Always show available and minimum in the helper line.'], donts: ['Do not use for several amounts on one screen.'],
      notes: 'Chips reuse the shell .pill (outline pill); the pill itself still has the literals listed in its audit. Filled and error variants set the same value / class the code sets; the real input is live-sized via inline width.',
      renders: X => {
        const pick = o => { const h = X.ctx(Object.assign({ flow: 'wallet' }, o), () => X.fresh('sc:wwd')); const t = document.createElement('template'); t.innerHTML = h; return t.content.querySelector('.w2-amtbox').outerHTML; };
        const e = pick({});
        const filled = X.mod(e, el => { const i = el.querySelector('input'); i.setAttribute('value', '20'); i.style.width = '1.64em'; });
        const err = X.mod(filled, el => { el.querySelector('.w2-amt').classList.add('err'); const m = el.querySelector('.w2-am'); m.classList.add('err'); m.textContent = 'Minimum withdrawal is 50 SAR'; });
        return [V('Empty', e), V('Filled', filled), V('Error', err, { state: 'error' }), V('MAD wallet', pick({ cur: 'MAD' }), { note: 'currency as text' })];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-otp', name: 'Code input boxes (OTP)', category: 'Inputs and forms', status: 'area:wallet',
      description: 'Four 58 x 62 digit boxes over one hidden numeric input, with a resend timer that becomes a "Resend code" link at 00:00.',
      whenToUse: 'Entering a short numeric code (OTP, PIN). One code per screen; the primary Verify button stays disabled until all digits are in.',
      classes: ['.w-boxes', '.w-box', '.w-box.on', '.w-box.cur', '.w-rsw', '.w-rs', '.w-link'], source: ['js/wallet.js SCREENS.wotp', 'css/wallet.css .w-boxes, .w-box, .w-rsw, .w-rs'],
      props: ['4 digits', 'timer from 00:58'], states: ['empty (dot)', 'current (brighter outline)', 'filled (digit)', 'timer running', 'resend link'],
      dsTokens: ['--bg-secondary', '--border-tertiary', '--border-primary', '--content-primary', '--content-tertiary'],
      anatomy: ['4 boxes (.w-box), current = .cur, filled = .on + digit', 'Hidden input (autocomplete one-time-code)', '.w-rsw: timer text or link'],
      measure: [{ label: 'Box', sel: '.w-box', props: ['size', 'border-radius', 'gap'] }, { label: 'Row', sel: '.w-boxes', props: ['gap'] }],
      dos: ['Use autocomplete="one-time-code" and numeric input mode.'], donts: ['Do not auto-submit without showing the filled state first.'],
      notes: 'Overlap check: no other code input existed. Filled samples set .on and the digit as the code does (line 531).',
      renders: X => {
        const h = X.ctx({ flow: 'wallet' }, () => X.fresh('sc:wotp')); const t = document.createElement('template'); t.innerHTML = h; const boxes = t.content.querySelector('.w-boxes').outerHTML, rsw = t.content.querySelector('.w-rsw').outerHTML;
        const fillN = (n, digits) => X.mod(boxes, el => el.querySelectorAll('.w-box').forEach((b, i) => { b.classList.toggle('on', i < n); b.classList.toggle('cur', i === n); b.innerHTML = i < n ? digits[i] : '<i></i>'; }));
        return [V('Empty', boxes + rsw, { state: 'default' }), V('Two digits', fillN(2, '48')), V('Complete', fillN(4, '4821'), { state: 'selected' }), V('Resend available', '<div class="w-rsw"><button class="w-link w-rs">Resend code</button></div>')];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-detail-card', name: 'Detail rows card', category: 'Cards', status: 'area:wallet',
      description: 'Rounded card of label / value rows with thin dividers and an optional round copy button per row. Used on Review and both Transaction details sheets.',
      whenToUse: 'Showing the facts of one request or transaction (beneficiary, bank, IBAN, reference). Not for prices: use the Receipt rows.',
      classes: ['.w-card', '.w-r', '.w-cp'], source: ['js/wallet.js rows(list)', 'css/wallet.css .w-card, .w-r, .w-cp'], props: ['rows [label, value, copyable]'], states: ['default', 'row with copy button'],
      dsTokens: ['--border-tertiary', '--content-primary', '--content-secondary', '--bg-transparent-10'],
      anatomy: ['Label (bold) + value (small, secondary)', 'Optional round copy button at the end (.w-cp)', 'Hairline between rows'],
      measure: [{ label: 'Card', sel: '.w-card', props: ['padding', 'border-radius'] }, { label: 'Row', sel: '.w-r', props: ['padding', 'gap'] }],
      dos: ['Put the copy button only on values people paste elsewhere (reference, IBAN).'], donts: ['Do not put long prose in a row.'],
      notes: 'Overlap check: Receipt rows (.receipt / .rrow) show an invoice with money on the right; .w-card is a facts card. Kept separate. The Review screen renders empty values when no data was typed, so the sample uses the Transaction details sheet.',
      renders: X => {
        const h = X.ctx({ flow: 'wallet' }, () => X.fresh('sh:wtxn')); const t = document.createElement('template'); t.innerHTML = h; const c = t.content.querySelector('.w-card');
        return [V('Transaction details', c ? c.outerHTML : '', { note: 'with copy buttons' })];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-timeline', name: 'Status timeline (vertical)', category: 'Badges and feedback', status: 'area:wallet',
      description: 'Vertical steps (Request submitted > Processing > Paid) joined by a line. Done = filled dot with check and a coloured line; pending = empty ring.',
      whenToUse: 'Showing where a multi-day request is. Figma version (v1) uses the horizontal .w-prog bar instead.',
      classes: ['.w2-tl', '.w2-st', '.w2-st.done'], source: ['js/wallet.js SCREENS.wdone (Redesign)', 'css/wallet.css .w2-tl, .w2-st'],
      props: ['steps: title + caption', 'done flag'], states: ['done', 'pending'],
      dsTokens: ['--bg-accent', '--border-tertiary', '--bg-primary', '--content-primary', '--content-secondary', '--content-positive'],
      anatomy: ['24px dot (ring pending, filled done with 14px check)', '2px connector', 'Title (16px) + caption (13px)'],
      measure: [{ label: 'Timeline', sel: '.w2-tl', props: ['padding', 'border-radius'] }, { label: 'Dot', sel: '.w2-st i', props: ['size'] }],
      dos: ['Mark completed steps only when the backend confirms them.'], donts: ['Do not mix horizontal and vertical timelines in one flow.'],
      notes: 'Overlap check: no other timeline existed. Samples: as rendered (1 of 3 done) and with two done (class set as the code sets it).',
      renders: X => {
        const h = X.ctx({ flow: 'wallet' }, () => X.fresh('sc:wdone')); const t = document.createElement('template'); t.innerHTML = h; const tl = t.content.querySelector('.w2-tl').outerHTML;
        return [V('Submitted', tl), V('Processing', X.mod(tl, el => { const s = el.querySelectorAll('.w2-st')[1]; s.classList.add('done'); s.querySelector('i').innerHTML = X.ic('check', 14); }), { state: 'selected' })];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-bank-row', name: 'Bank picker row with fee', category: 'Lists and rows', status: 'area:wallet',
      description: 'Search field plus rows: bank name on the left, fee on the right as text ("MAD 18") or the shell Tag "Free", check mark when selected. SAR banks have no fee column.',
      whenToUse: 'Picking one item from a searchable list where each item has a cost or note.',
      classes: ['.w-srch', '.w-bk', '.w-bf', '.tag', '.w-mad'], source: ['js/wallet.js SHEETS.wbanks, bankList()', 'css/wallet.css .w-bk, .w-bf, .w-srch'], frame: 'sheet',
      props: ['bank name', 'fee text or Free tag', 'selected check'], states: ['default', 'selected', 'search filtering'],
      dsTokens: ['--bg-secondary', '--border-tertiary', '--content-primary'],
      measure: [{ label: 'Row', sel: '.w-bk', props: ['height', 'padding'] }, { label: 'Search', sel: '.w-srch', props: ['height', 'padding', 'border-radius'] }],
      dos: ['Filter live as the user types.'], donts: ['Do not show a fee column when no bank has a fee.'],
      notes: 'Overlap check: Radio list row (.cf-row) and Option row (.fopt) are single-line choices without a trailing value; .w-bk has the fee slot. Search uses its own .w-srch (the Search input .fsrch is a different pill). Accepted as separate.',
      renders: X => {
        const get = o => X.ctx(Object.assign({ flow: 'wallet' }, o), () => [X.fresh('sh:wbanks'), X.fresh('sc:wwd')]);
        const a = get({}), b = get({ cur: 'MAD' });
        return [V('SAR banks', a[0], { frame: 'sheet', bg: a[1], cls: 'lib-short' }), V('MAD banks (fees)', b[0], { frame: 'sheet', bg: b[1], cls: 'lib-short', note: 'fee text and Free tag' })];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },
    {
      id: 'wallet-flag', dateUpdated: '2026-11-24', name: 'Round flag', category: 'Media and icons', status: 'area:wallet',
      description: 'Circular country flag image used for wallets: 24px in the header pill, 40px in rows and tiles. SAR uses assets/flag-sa.png; MAD uses assets/flag-ma.svg (five-pointed green star on red, drawn as SVG) cropped to a circle with .w-flag-r.',
      whenToUse: 'Identifying a currency or country wallet next to its name. Always pair with the code in text.',
      classes: ['.w-flag', '.w-flag-r'], source: ['js/wallet.js FLAG_SA, FLAG_MA, curFlag(cur)', 'css/wallet.css .w-flag, .w-flag-r', 'assets/flag-sa.png, assets/flag-ma.svg'],
      props: ['cur SAR | MAD', 'size 24 | 40'], states: ['default'], dsTokens: [],
      measure: [{ label: 'Flag (header)', sel: '.w-wsel .w-flag', props: ['size', 'border-radius'] }, { label: 'Flag (row)', sel: '.w-wr .w-flag', props: ['size', 'border-radius'] }],
      notes: 'Resolved 2026-11-24: the Morocco flag is now the five-pointed SVG (assets/flag-ma.svg); flag-ma-rect.png and flag-ma.png are gone, so the earlier six-pointed-star caveat no longer applies. Brand imagery is exempt from the token rule. Overlap check: the Discover country chip has its own small .flag; different component.',
      renders: X => {
        const get = (o, k, sel) => X.ctx(Object.assign({ flow: 'wallet' }, o), () => { const t = document.createElement('template'); t.innerHTML = X.fresh(k); return t.content.querySelector(sel).outerHTML; });
        const sar24 = get({}, 'sc:wwal', '.w-wsel'), mad24 = get({ cur: 'MAD' }, 'sc:wwal', '.w-wsel'), rows = get({}, 'sh:wwallets', '.w-wl');
        return [V('24px, SAR and MAD', '<div style="display:flex;gap:12px;flex-wrap:wrap">' + sar24 + mad24 + '</div>'), V('40px rows', rows)];
      },
      addedBy: 'wbk-wallet (via librarian)', dateAdded: DT
    },

    /* ================= PAGES (templates filled with real content; atomic design level 5) ================= */
    {
      id: 'page-home', name: 'Page: My cards (Home)', category: 'Screens', status: 'core', frame: 'screen',
      description: 'Home screen: balance box with Play Passes / Cash tabs, the active Tap & Play card, activity list and the bottom tab bar area.',
      whenToUse: 'Reference for how a full cashless home page is composed. Build new pages from the same parts.',
      classes: ['.m2', '.m2-tabs'], source: ['js/app.js SCREENS.home'], props: ['Play Passes tab', 'Cash tab', 'scenario (empty, one card, many cards)'], states: ['default'], dsTokens: ['--bg-primary', '--bg-secondary', '--content-primary'],
      composedOf: ['shell-phone', 'header', 'tabs-balance', 'card-pass', 'card-tap', 'row-activity', 'button', 'button-icon', 'dock'],
      renders: X => [V('Home', X.src('sc:home'), { frame: 'screen' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'page-profile', name: 'Page: Profile', category: 'Screens', status: 'core', frame: 'screen',
      description: 'Profile with the card strip, "Add card" and "See all", and the wallet selector.',
      whenToUse: 'Reference for a page that mixes a header, a horizontal card rail and medium (md) actions.',
      classes: ['.pctas'], source: ['js/app.js SCREENS.profile'], props: [], states: ['default'], dsTokens: ['--bg-primary', '--content-primary'],
      composedOf: ['shell-phone', 'header', 'avatar', 'chip-country', 'wallet-selector', 'wallet-flag', 'card-tap', 'button', 'button-pill', 'button-icon'],
      renders: X => [V('Profile', X.src('sc:profile'), { frame: 'screen' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'page-venue-landing', name: 'Page: Venue QR landing', category: 'Screens', status: 'area:cashless', frame: 'screen',
      description: 'The page a guest sees after scanning a venue QR: sticky filter bar, Packages / Add cash switch, package cards and the summary dock.',
      whenToUse: 'Reference for the buy flow entry point. Packages tab and Add cash tab share this page.',
      classes: ['.vq', '.vsw-w'], source: ['js/venue.js SCREENS.vq'], props: ['Packages tab', 'Add cash tab'], states: ['default'], dsTokens: ['--bg-primary', '--bg-secondary', '--border-tertiary'],
      composedOf: ['shell-phone', 'sticky-nav', 'segmented', 'card-package', 'badges', 'stepper', 'checklist', 'button', 'button-icon', 'dock-summary', 'dock'],
      renders: X => [V('Venue landing', X.src('sc:vq'), { frame: 'screen' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'page-add-cash', name: 'Page: Add cash', category: 'Screens', status: 'area:cashless', frame: 'screen',
      description: 'Full page where cash is bought: bonus tiers first, "Other amount", bonus terms and Good to know.',
      whenToUse: 'Reference for the amount-picking page and its dock.',
      classes: ['.vcpg'], source: ['js/venue.js SCREENS.vcashpg'], props: ['bonus on', 'bonus off (.plain)'], states: ['default'], dsTokens: ['--bg-primary', '--bg-secondary', '--border-primary'],
      composedOf: ['shell-phone', 'header', 'tier-tile', 'badges', 'checklist', 'button', 'button-icon', 'dock'],
      renders: X => [V('Add cash', X.src('sc:vcashpg'), { frame: 'screen' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'page-checkout', name: 'Page: Checkout (Pay)', category: 'Screens', status: 'core', frame: 'screen',
      description: 'Payment page: order tile, payment methods, Apple Pay, info rows and the pay dock.',
      whenToUse: 'Reference for any page that confirms an order and takes payment.',
      classes: ['.vpm', '.order'], source: ['js/app.js SCREENS.pay'], props: [], states: ['default'], dsTokens: ['--surface-base', '--bg-secondary', '--border-tertiary'],
      composedOf: ['shell-phone', 'header', 'card-order', 'pay-method', 'button-applepay', 'info-row', 'checklist', 'paylogos', 'button-icon', 'dock'],
      renders: X => [V('Checkout', X.src('sc:pay'), { frame: 'screen', cls: 'base' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'page-result', name: 'Page: Payment result', category: 'Screens', status: 'core', frame: 'screen',
      description: 'Success page after payment: status block, receipt rows and the order tile.',
      whenToUse: 'Reference for result pages (loading, success, failed share the same structure).',
      classes: ['.receipt'], source: ['js/app.js SCREENS.done'], props: ['success', 'failed', 'processing'], states: ['success'], dsTokens: ['--surface-base', '--content-positive'],
      composedOf: ['shell-phone', 'status-screen', 'receipt', 'card-order', 'button', 'button-icon', 'dock'],
      renders: X => [V('Success', X.src('sc:done'), { frame: 'screen', cls: 'base' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'page-wallet-home', name: 'Page: Wallet home', category: 'Screens', status: 'area:wallet', frame: 'screen',
      description: 'Wallet page (Redesign): glow balance card, balance breakdown cards, history list, wallet selector.',
      whenToUse: 'Reference for the wallet area home.',
      classes: ['.w2-hero', '.w2-rail'], source: ['js/wallet.js SCREENS.wwal'], props: ['SAR / MAD', 'history empty / few / many'], states: ['default'], dsTokens: ['--bg-primary', '--bg-secondary', '--content-primary'],
      composedOf: ['shell-phone', 'wallet-header-float', 'wallet-selector', 'wallet-flag', 'wallet-hero', 'wallet-balance-list', 'pill-status', 'wallet-history', 'button-icon'],
      renders: X => [V('Wallet home', X.ctx({ flow: 'wallet' }, () => X.fresh('sc:wwal')), { frame: 'screen' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'page-discover', name: 'Page: Discover', category: 'Screens', status: 'core', frame: 'screen',
      description: 'Discover home: header with search, country chip, upgrade banner, event cards and the bottom tab bar.',
      whenToUse: 'Reference for the entry screen of the app.',
      classes: ['.dsc-hdr'], source: ['js/app.js SCREENS.discover'], props: [], states: ['default'], dsTokens: ['--bg-primary', '--bg-secondary'],
      composedOf: ['shell-phone', 'header-discover', 'input-search', 'chip-country', 'avatar', 'card-upgrade-banner', 'card-event', 'tabbar'],
      renders: X => [V('Discover', X.src('sc:discover'), { frame: 'screen' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'page-all-cards', name: 'Page: All cards', category: 'Screens', status: 'area:cashless', frame: 'screen',
      description: 'All cards list with zone filter chips and view toggle.',
      whenToUse: 'Reference for a filterable list page.',
      classes: ['.acbar'], source: ['js/app.js SCREENS.allcards'], props: ['grid / list view', 'filter'], states: ['default'], dsTokens: ['--bg-primary', '--border-tertiary'],
      composedOf: ['shell-phone', 'header', 'sticky-nav', 'chips-zone', 'button-icon', 'card-tap'],
      renders: X => [V('All cards', X.src('sc:allcards'), { frame: 'screen' })], addedBy: BY, dateAdded: DT
    },
    {
      id: 'page-physical-scan', name: 'Page: Physical card number', category: 'Screens', status: 'area:cashless', frame: 'screen',
      description: 'First step of topping up a physical card: scan the QR on the card, or type the 16-digit number on the number pad.',
      whenToUse: 'Reference for a camera step with a manual fallback and an on-page number pad.',
      classes: ['.px-sb', '.px-body-k'], source: ['js/physical.js SCREENS.pxscan'], props: ['camera on', 'number pad open'], states: ['scan', 'typing'], dsTokens: ['--bg-primary', '--bg-secondary', '--border-dimmed'],
      composedOf: ['shell-phone', 'header', 'px-scan', 'px-field', 'px-keys', 'button-icon'],
      renders: X => { X.src('sc:pxscan'); return [V('Scan the card', X.src('sc:pxscan'), { frame: 'screen' }), V('Type the number', X.drive('sc:pxscan', ['px_field'], ['back']), { frame: 'screen', state: 'default', note: 'real tap on the number field' })]; },
      addedBy: 'cashless (Tap & Play Card, via librarian)', dateAdded: DT
    },
    {
      id: 'page-physical-card', name: 'Page: Physical card', category: 'Screens', status: 'area:cashless', frame: 'screen',
      description: 'The physical card page: card summary panel (number, Play Passes, cash), then the same offer cards as My cards, then Add cash.',
      whenToUse: 'Reference for the physical card home. Top-up screens after it are the same as the digital card.',
      classes: ['.px-panel', '.px-offers'], source: ['js/physical.js SCREENS.pxcard'], props: [], states: ['default'], dsTokens: ['--bg-primary', '--bg-secondary', '--border-dimmed'],
      composedOf: ['shell-phone', 'header', 'px-panel', 'px-field', 'button'],
      renders: X => [V('Physical card', X.src('sc:pxcard'), { frame: 'screen' })], addedBy: 'cashless (Tap & Play Card, via librarian)', dateAdded: DT
    },

    /* ================= SHEET TEMPLATE + physical card + cash help (added 2026-11-25, from Cashless) ================= */
    {
      id: 'sheet-template', name: 'Sheet template (shared)', category: 'Sheets', status: 'core', frame: 'sheet',
      description: 'One structure for every bottom sheet and full-page sheet: .drawer > .dh (header) + .db (content, scrolls) + optional footer (.fdock / .u-foot). Handle, title size, close button and the blur rules are the same everywhere. The header and footer overlay the content, which scrolls underneath them.',
      whenToUse: 'Every new sheet. Build it as .dh + .db (+ footer) and js/sheet.js turns the template on; do not restyle the handle, header or footer per sheet.',
      classes: ['.drawer', '.dh', '.db', '.fdock', '.u-foot', '.sh-t', '.sh-scrolled', '.sh-scrollable', '.sh-notitle', '.fcs-ic', '.vlk-ic', '.u-cf-ic', '.w-xc'],
      source: ['css/sheet.css', 'js/sheet.js (adds .sh-t, .sh-scrolled, .sh-scrollable, --sh-h, --sf-h)', 'sheets-review.html (all sheets on one page)'],
      props: ['with title', 'no title (icon first)', 'with or without footer'], states: ['content fits (header and footer transparent)', 'content scrolled (header blurred, .sh-scrolled)', 'content scrollable (footer blurred, .sh-scrollable)'],
      dsTokens: ['--bg-secondary', '--bg-transparent-5', '--border-dimmed', '--content-primary'],
      anatomy: ['Handle: 44 x 5, .drawer::before, always above the header', 'Header .dh: title 22/28, close button 40 x 40, 20px side padding, transparent until the content scrolls', 'Content .db: scrolls; spacers (--sh-h, --sf-h) keep it clear of the header and footer', 'Footer .fdock / .u-foot: transparent while the content fits, blurred when it is scrollable', 'No title: icon container 72 x 72, 16px radius, --bg-transparent-5, icon 48px, 24px from the top; the close button floats top right (.sh-notitle)'],
      measure: [{ label: 'Close button', sel: '.drawer>.dh>.bi', props: ['size'] }, { label: 'Title', sel: '.drawer>.dh .h22', props: ['font-size', 'line-height'] }, { label: 'Icon container (no title)', sel: '.w-xc', props: ['size', 'border-radius'] }],
      dos: ['Structure every sheet as .drawer > .dh + .db (+ footer).', 'Use the icon container for sheets with no title.'], donts: ['Do not restyle the handle, header or footer per sheet.', 'Do not add a second close button.'],
      notes: 'Review page with every sheet (grouped by title / no title and scrollable / fits): http://localhost:5192/sheets-review.html. Sheets that scroll are full height; sheets that fit hug their content. Bookings .u-sheet sheets keep their own blur but share the title, close button and handle sizes. Samples get the template classes through the same logic as js/sheet.js (the page cannot run js/sheet.js on its repeated #sheet-wrap).',
      composedOf: ['button-icon', 'button', 'dock'],
      renders: X => {
        const bg = X.src('sc:home');
        const wal = X.ctx({ flow: 'wallet' }, () => [X.fresh('sh:wfail'), X.fresh('sc:wwal')]);
        return [
          V('Scrollable: footer blurred', X.fresh('sh:cashuse'), { frame: 'sheet', bg, cls: 'lib-short', state: 'default' }),
          V('Scrolled: header blurred', X.fresh('sh:cashuse'), { frame: 'sheet', bg, cls: 'lib-short', scrolled: true, state: 'default' }),
          V('Short content: both transparent', X.fresh('sh:paysupport'), { frame: 'sheet', bg }),
          V('No title (icon first)', wal[0], { frame: 'sheet', bg: wal[1], cls: 'lib-short', note: 'icon container 72 x 72' })
        ];
      },
      addedBy: 'cashless (Tap & Play Card, via librarian)', dateAdded: '2026-11-25'
    },
    {
      id: 'sheet-cash-use', name: 'Sheet: Where can I use my cash?', category: 'Sheets', status: 'area:cashless', frame: 'sheet',
      description: 'Cash clarity sheet: one lead line, five places as icon rows, then "Good to know" checks. Footer has Payment help and Got it.',
      whenToUse: 'Explaining where the cash balance works. Opened from My cards (More actions), Show QR to pay and the Cash added screen.',
      classes: ['.ch-sh', '.ch-lead', '.ch-list', '.ch-gtk', '.vchecks'], source: ['js/cashhelp.js SHEETS.cashuse', 'css/cashhelp.css .ch-sh'], props: ['bonus on adds a "Bonus cash expires" check'], states: ['open'], dsTokens: ['--content-secondary', '--border-dimmed'],
      composedOf: ['sheet-template', 'checklist', 'button', 'button-icon'], notes: 'The copy is draft, to review with the venue team.',
      renders: X => [V('Where can I use my cash?', X.fresh('sh:cashuse'), { frame: 'sheet', bg: X.src('sc:home') })], addedBy: 'cashless (Tap & Play Card, via librarian)', dateAdded: '2026-11-25'
    },
    {
      id: 'sheet-pay-help', name: 'Sheet: Payment didn\u2019t work?', category: 'Sheets', status: 'area:cashless', frame: 'sheet',
      description: 'Help sheet: a lead line, three numbered steps and one reassurance bar. Footer has Cash info and Contact us.',
      whenToUse: 'What to do when a payment at a stall fails. Opened from the same three entry points as the cash sheet.',
      classes: ['.ch-sh', '.step3', '.msg', '.ch-ok'], source: ['js/cashhelp.js SHEETS.paysupport', 'css/cashhelp.css .ch-sh'], props: [], states: ['open'], dsTokens: ['--content-secondary', '--content-primary'],
      composedOf: ['sheet-template', 'banner-msg', 'button', 'button-icon'], notes: 'The copy is draft, to review with the venue team.',
      renders: X => [V('Payment help', X.fresh('sh:paysupport'), { frame: 'sheet', bg: X.src('sc:home') })], addedBy: 'cashless (Tap & Play Card, via librarian)', dateAdded: '2026-11-25'
    },
    {
      id: 'ch-link', name: 'Help link (.ch-l)', category: 'Lists and rows', status: 'area:cashless',
      description: 'Quiet one-line link with a 16px info icon, used for help: "Cash works at all stalls" and "Payment didn\u2019t work?" under the QR card. The .sub variant is centred, underlined and bold.',
      whenToUse: 'A low-emphasis pointer to a help sheet. Not for primary actions.',
      classes: ['.ch-l', '.ch-l.sub', '.ch-qr', '.ch-done'], source: ['js/cashhelp.js (wrap qr, wrap done)', 'css/cashhelp.css .ch-l'], props: ['with icon', 'sub (centred, underlined)', 'with chevron (Cash added screen)'], states: ['default'], dsTokens: ['--content-secondary', '--content-primary', '--border-dimmed'],
      dos: ['Keep the text to one line.'], donts: ['Do not use it for the main action of a screen: use Button.'],
      renders: X => [V('Under the QR card', X.pick('sc:qr', '.ch-qr'))], addedBy: 'cashless (Tap & Play Card, via librarian)', dateAdded: '2026-11-25'
    },
    {
      id: 'px-scan', name: 'Card scan viewfinder (.px-cam)', category: 'Inputs and forms', status: 'area:cashless',
      description: 'Camera frame for scanning the QR on a physical card: corner brackets, a moving scan line and the card image. The small variant stays dim while the number pad is open.',
      whenToUse: 'A step that scans something with the camera and offers typing as the fallback (OR divider, then the number field).',
      classes: ['.px-cam', '.px-cam.small', '.px-camcap', '.px-torch', '.px-deny', '.px-or'], source: ['js/physical.js SCREENS.pxscan', 'css/physical.css .px-cam'], props: ['camera on', 'small (number pad open)', 'camera denied (.px-deny)'], states: ['scanning', 'small', 'denied'],
      dsTokens: ['--bg-secondary', '--border-dimmed', '--content-primary', '--r-xl'],
      anatomy: ['.px-cam: 330px high, --r-xl radius, 20px side margin', 'Four corner brackets (.br a to d), 3px, --content-primary', 'Scan line (.ln) moving up and down', 'Caption .px-camcap and torch button .px-torch below'],
      dos: ['Always offer typing as an alternative (the OR divider and field).'], donts: ['Do not show the viewfinder when camera access is denied: show .px-deny.'],
      notes: 'The denied state (.px-deny) is reached from the Flow dropdown, not a tap, so it has no sample here.',
      renders: X => { X.src('sc:pxscan'); const t = document.createElement('template'); t.innerHTML = X.drive('sc:pxscan', ['px_field'], ['back']); return [V('Camera on', X.pick('sc:pxscan', '.px-cam')), V('Small (number pad open)', t.content.querySelector('.px-cam.small').outerHTML)]; },
      addedBy: 'cashless (Tap & Play Card, via librarian)', dateAdded: '2026-11-25'
    },
    {
      id: 'px-keys', name: 'Number pad (.px-keys)', category: 'Inputs and forms', status: 'area:cashless', frame: 'screen',
      description: 'Bottom number pad for typing a card number: 3 x 4 grid of 46px keys with letter hints, 0, and a delete key.',
      whenToUse: 'Typing a numeric code where the system keyboard would cover the screen. It overlays the bottom of the screen; the body gets .px-body-k so nothing hides behind it.',
      classes: ['.px-keys', '.px-keys button', '.px-keys .fn', '.px-body-k'], source: ['js/physical.js keys(act)', 'css/physical.css .px-keys'], props: ['keys 1 to 9, 0, delete'], states: ['default', 'pressed (:active)'], dsTokens: ['--bg-secondary', '--bg-transparent-10', '--border-dimmed', '--content-secondary'],
      anatomy: ['Panel pinned to the bottom, --bg-secondary, 1px top border', 'Keys 46px high, --r-s radius, 24px digit with a 9px letter hint', 'Delete key (.fn) has no fill'],
      measure: [{ label: 'Key', sel: '.px-keys button', props: ['height', 'border-radius', 'font-size'] }],
      dos: ['Pad the page body (.px-body-k) while the pad is open.'], donts: ['Do not use the pad for text input.'],
      renders: X => { X.src('sc:pxscan'); return [V('Number pad open', X.drive('sc:pxscan', ['px_field'], ['back']), { frame: 'screen', note: 'real tap on the number field' })]; },
      addedBy: 'cashless (Tap & Play Card, via librarian)', dateAdded: '2026-11-25'
    },
    {
      id: 'px-field', name: 'Card number field (.px-in)', category: 'Inputs and forms', status: 'area:cashless',
      description: '56px tap field that shows the typed number, a placeholder or a blinking caret, with a round go button that turns solid when 16 digits are in.',
      whenToUse: 'A single numeric entry that opens the number pad on tap. Pair with a one-line hint under it.',
      classes: ['.px-in', '.px-in .v', '.px-in .go', '.px-in .go.on', '.px-lab', '.px-hint'], source: ['js/physical.js SCREENS.pxscan (.px-in)', 'css/physical.css .px-in'], props: ['placeholder', 'caret (number pad open)', 'go button off / on'], states: ['empty', 'focused', 'complete'], dsTokens: ['--bg-secondary', '--border-dimmed', '--r-l', '--bg-inverse'],
      anatomy: ['Field: 56px high, --r-l radius, --bg-secondary, 1px --border-dimmed', 'Value .v with letter spacing; placeholder in --content-tertiary', 'Go button .go: 40px circle, solid (--bg-inverse) only when the number is complete'],
      measure: [{ label: 'Field', sel: '.px-in', props: ['height', 'border-radius', 'padding'] }, { label: 'Go button', sel: '.px-in .go', props: ['size'] }],
      dos: ['Group the number in fours (the field does this).'], donts: ['Do not enable the go button before 16 digits.'],
      renders: X => { X.src('sc:pxscan'); const t = document.createElement('template'); t.innerHTML = X.drive('sc:pxscan', ['px_field'], ['back']); return [V('Placeholder', X.pick('sc:pxscan', '.px-in')), V('Number pad open (caret)', t.content.querySelector('.px-in').outerHTML)]; },
      addedBy: 'cashless (Tap & Play Card, via librarian)', dateAdded: '2026-11-25'
    },
    {
      id: 'px-panel', name: 'Physical card summary (.px-panel)', category: 'Cards', status: 'area:cashless',
      description: 'Summary panel for a physical card: venue logo, then labelled rows for card number, Play Passes and cash balance.',
      whenToUse: 'The top of the Physical card page. A read-only summary of what the card holds.',
      classes: ['.px-panel', '.px-panel .logo', '.px-panel .r'], source: ['js/physical.js SCREENS.pxcard (.px-panel)', 'css/physical.css .px-panel'], props: ['Play Passes row hidden when the zone is cash only'], states: ['default'], dsTokens: ['--bg-secondary', '--border-dimmed', '--content-secondary', '--r-xl'],
      anatomy: ['Panel: --r-xl radius, --bg-secondary, 1px --border-dimmed, 16px padding', 'Logo row with a bottom rule', 'Rows (.r): 12px label above a 17px value'],
      dos: ['Show only what the card holds (hide Play Passes in cash-only zones).'], donts: ['Do not add buttons inside the panel.'],
      renders: X => [V('Card summary', X.pick('sc:pxcard', '.px-panel'))], addedBy: 'cashless (Tap & Play Card, via librarian)', dateAdded: '2026-11-25'
    }
  ];

  /* ------------------------------------------------------------------ */
  /* ATOMIC DESIGN (Brad Frost, https://atomicdesign.bradfrost.com/chapter-2/)
     Every entry belongs to exactly one level. Levels are a mental model, not a build order.
     Foundations is the design-token layer: Frost counts base values (type sizes, colours) as atoms; WBK lists them first, as the ingredients.
     category (family) stays as the functional group inside a level. */
  window.LIB_LEVELS = ['Foundations', 'Atoms', 'Molecules', 'Organisms', 'Templates', 'Pages'];
  window.LIB_LEVEL_INFO = {
    Foundations: { rule: 'A named value, not a UI element: colour, spacing, radius, type, elevation, motion, icon size.', test: 'Can you draw it? If it is only a number or a name, it is a foundation.', example: 'DS3 colour tokens, spacing scale' },
    Atoms: { rule: 'The smallest UI element that still works on its own. It cannot be split into smaller parts and keep its meaning.', test: 'Remove any part: does it stop being the same thing? If yes it is an atom.', example: 'Button, icon, badge, avatar, flag, price' },
    Molecules: { rule: 'A few atoms that work together as one simple unit with one job.', test: 'One job, built from atoms, small enough to repeat in a list or a row.', example: 'Segmented control, search input, tier tile, toast, option row' },
    Organisms: { rule: 'A distinct section of an interface, built from molecules and atoms (and sometimes other organisms). Repeated molecules make an organism.', test: 'Could you point at it on a screen and call it a region (header, dock, card, list)?', example: 'Page header, bottom dock, Tap & Play card, history list' },
    Templates: { rule: 'A page-level layout: organisms placed in a structure, showing content shape, not real content.', test: 'It would still make sense with placeholder text. It decides where things go.', example: 'Phone frame, bottom sheet shell, result-status layout' },
    Pages: { rule: 'A template filled with real content. It proves the system holds up and records the variations.', test: 'It is a real screen or sheet you can open in the prototype.', example: 'My cards, Venue QR landing, Add cash, Checkout' }
  };
  window.LIB_LEVEL_OF = {
    /* Foundations */
    'tokens-colour': 'Foundations', 'tokens-spacing': 'Foundations', 'tokens-radius': 'Foundations', 'tokens-type': 'Foundations', 'tokens-elevation': 'Foundations', 'tokens-icon': 'Foundations', 'tokens-motion': 'Foundations', 'tokens-gaps': 'Foundations', 'tokens-literals': 'Foundations',
    /* Atoms */
    'button': 'Atoms', 'button-pill': 'Atoms', 'button-icon': 'Atoms', 'button-applepay': 'Atoms', 'button-link': 'Atoms', 'badges': 'Atoms', 'pill-status': 'Atoms', 'price-sar': 'Atoms', 'icons-core': 'Atoms', 'icons-lucide': 'Atoms', 'paylogos': 'Atoms', 'wallet-flag': 'Atoms', 'ride-bar': 'Atoms', 'avatar': 'Atoms', 'chip-country': 'Atoms', 'qr-block': 'Atoms',
    /* Molecules */
    'segmented': 'Molecules', 'chips-zone': 'Molecules', 'chips-event': 'Molecules', 'radio-row': 'Molecules', 'option-row': 'Molecules', 'tier-tile': 'Molecules', 'select-flow': 'Molecules', 'stepper': 'Molecules', 'input-search': 'Molecules', 'wallet-field': 'Molecules', 'wallet-amount': 'Molecules', 'wallet-otp': 'Molecules', 'wallet-bank-row': 'Molecules', 'wallet-selector': 'Molecules', 'row-activity': 'Molecules', 'info-row': 'Molecules', 'toast': 'Molecules', 'banner-msg': 'Molecules', 'empty-state': 'Molecules', 'wallet-empty': 'Molecules', 'card-upgrade-banner': 'Molecules',
    /* Organisms */
    'header': 'Organisms', 'header-blur': 'Organisms', 'header-sheet': 'Organisms', 'header-discover': 'Organisms', 'wallet-header-float': 'Organisms', 'tabbar': 'Organisms', 'dock': 'Organisms', 'dock-summary': 'Organisms', 'sticky-nav': 'Organisms', 'tabs-balance': 'Organisms', 'pay-method': 'Organisms', 'receipt': 'Organisms', 'checklist': 'Organisms', 'accordion': 'Organisms', 'wallet-history': 'Organisms', 'wallet-checklist': 'Organisms', 'wallet-timeline': 'Organisms', 'wallet-sidebar': 'Organisms',
    'card-tap': 'Organisms', 'card-pass': 'Organisms', 'card-package': 'Organisms', 'card-ticket': 'Organisms', 'card-family': 'Organisms', 'card-order': 'Organisms', 'card-event': 'Organisms', 'card-wallet': 'Organisms', 'wallet-balance-list': 'Organisms', 'wallet-hero': 'Organisms', 'wallet-detail-card': 'Organisms',
    /* Templates */
    'shell-phone': 'Templates', 'safe-area': 'Templates', 'sheet-info': 'Templates', 'sheet-full': 'Templates', 'sheet-confirm': 'Templates', 'status-screen': 'Templates',
    /* Pages (sheets with real content and full screens) */
    'sheet-select': 'Pages', 'sheet-contacts': 'Pages', 'sheet-wallet': 'Pages', 'wallet-history-sheet': 'Pages', 'wallet-wallets-sheet': 'Pages',
    'sheet-template': 'Templates', 'sheet-cash-use': 'Pages', 'sheet-pay-help': 'Pages', 'ch-link': 'Molecules', 'px-scan': 'Organisms', 'px-keys': 'Organisms', 'px-field': 'Molecules', 'px-panel': 'Organisms', 'page-physical-scan': 'Pages', 'page-physical-card': 'Pages',
    'page-home': 'Pages', 'page-profile': 'Pages', 'page-venue-landing': 'Pages', 'page-add-cash': 'Pages', 'page-checkout': 'Pages', 'page-result': 'Pages', 'page-wallet-home': 'Pages', 'page-discover': 'Pages', 'page-all-cards': 'Pages'
  };
  /* Templates: what they are built from (Pages carry composedOf in their own entry). */
  window.LIB_TEMPLATE_PARTS = {
    'shell-phone': ['header', 'dock', 'tabbar', 'sheet-info'], 'safe-area': ['dock', 'header'], 'sheet-info': ['sheet-template', 'button', 'button-icon', 'dock'],
    'sheet-full': ['sheet-template', 'header-sheet', 'dock', 'button'], 'sheet-confirm': ['sheet-template', 'button'], 'status-screen': ['button', 'icons-core'],
    'sheet-select': ['sheet-info', 'radio-row', 'button'], 'sheet-contacts': ['sheet-info', 'input-search', 'empty-state', 'avatar'], 'sheet-wallet': ['sheet-info', 'wallet-flag', 'button'],
    'wallet-history-sheet': ['sheet-info', 'wallet-history', 'chips-zone'], 'wallet-wallets-sheet': ['sheet-info', 'wallet-flag', 'button']
  };

  /* Guidance (anatomy, do, don't) for entries that do not carry their own. Sizes were measured from the live samples on 2026-11-24.
     lib.js merges this into an entry only where that field is missing, so a field written on the entry itself always wins. */
  window.LIB_GUIDE = {
    'wallet-flag': { anatomy: ['Round image, border-radius 50%', '24px in the wallet selector pill, 40px in rows and tiles', 'SAR = flag-sa.png, MAD = flag-ma.svg'], dos: ['Pair the flag with the currency code in text.', 'Use curFlag(cur) so SAR and MAD stay in sync.'], donts: ['Do not recolour or crop the flag into another shape.', 'Do not use it for a country that is not a wallet currency.'] },
    'avatar': { anatomy: ['.avatar: 40px circle, filled', '.fav: 52px circle with initials (20px, bold)', '.story: 54px circle with a 2px pink ring'], dos: ['Keep one size per list: 40 in headers, 52 for members.'], donts: ['Do not use a square or rounded-square avatar.', 'Do not put text longer than two initials inside.'] },
    'checklist': { anatomy: ['Rows with 12px gap', '.ck: 20px circle, green tint with a check', 'Text beside it in body size'], dos: ['One short sentence per point.', 'Use it for things that are true or included.'], donts: ['Do not use the green check for a negative point or a warning.'] },
    'card-tap': { anatomy: ['.card face: 20px radius (300 x 200 in this sample)', '.nm card name, 13px', '.num card number, 18px semibold', '.cqr QR block, 60px, inside the face'], dos: ['Call card(c, cls) so the artwork follows the zone.', 'Keep name, number and QR as the only content on the face.'], donts: ['Do not draw a card by hand or change its radius.', 'Do not add extra text over the artwork.'] },
    'chip-country': { anatomy: ['40px high pill, 1px border, 12px padding', '16px round flag + 15px label, 4px gap'], dos: ['Show the flag and the country name together.'], donts: ['Do not change the height: it matches the other 40px header controls.'] },
    'input-search': { anatomy: ['52px pill, padding 0 16px', 'Search icon + text, 10px gap', 'Fill is a 6% glass tint, no border'], dos: ['Write a placeholder that says what is searched ("Search name or number").'], donts: ['Do not use it for the wallet bank search; that one has its own .w-srch.'] },
    'sticky-nav': { anatomy: ['.vflt bar: 64px, padding 16/20/8, 8px gap (venue)', '.acbar: 60px with a blurred background (All cards)', 'Chips: 36px high, 14px semibold, 1px border'], dos: ['Keep it sticky under the header so filters stay in reach.'], donts: [] },
    'card-order': { anatomy: ['.order row: 92px, padding 12/24, 10px gap', '.tile: 68px thumbnail', 'Title and meta text beside it'], dos: ['Show what is being bought, with its image.'], donts: ['Do not use it as a list row for history; use the Activity row.'] },
    'button-pill': { anatomy: ['32px high, padding 0 16px, full radius', '13px bold label, optional 20px chevron', '1px --border-tertiary ring, transparent fill'], dos: ['Use for "See all" and other secondary inline actions.'], donts: ['Do not use it as the primary action of a screen: use Button.', 'Do not set a custom height: use .md or .lg.'] },
    'pill-status': { anatomy: ['24px high label pill, padding 0 10px', '12px text, optional 14px check', 'ok = green tint, exp = neutral'], dos: ['Put it next to the value or person it describes.'], donts: ['Do not use it as a button: it is not tappable.', 'Do not invent a third colour: ok and exp only.'] },
    'stepper': { anatomy: ['44px pill track', '40px round minus and plus buttons', 'Count between them'], dos: ['Keep the count visible between the two buttons.'], donts: ['Do not use a stepper for large numbers: use an amount field.'] },
    'radio-row': { anatomy: ['Row: 24px radius, padding 16, 16px gap (75px high with two lines)', '.rad: 22px circle, 2px ring', 'Label and optional count'], dos: ['Make the whole row the tap target.'], donts: ['Do not mix radio rows and checkboxes in one list.'] },
    'info-row': { anatomy: ['68px, 16px radius, padding 14/16', '24px icon, 12px gap', 'Glass fill, no border'], dos: ['Use for a short fact the user must know before paying.'], donts: ['Do not use it for an action: use a row with a button.'] },
    'dock-summary': { anatomy: ['.ddock: padding 16/20/28, 1px top border', '.dq row: 44px, quantity stepper and total', 'Primary button under it'], dos: ['Keep the total next to the button that pays it.'], donts: ['Do not add a second primary button.'] },
    'pay-method': { anatomy: ['.vpm-b row: 64px, 20px radius, padding 0 18px', '32 x 21 method logo, 14px gap', 'Radio mark on the right'], dos: ['Show the real logo from paylogos for each method.'], donts: ['Do not use plain text where a logo exists.'] },
    'status-screen': { anatomy: ['.center-hd block, padding 12/24, 16px gap', 'Icon: .okic 64px, .failic 72px, .spin 64px', 'Title (30px) and one line of text'], dos: ['One result per screen, with the next action in the dock.'], donts: ['Do not show a spinner and a result at once.', 'Do not change the icon sizes: 64 for success and loading, 72 for failed.'] },
    'card-package': { anatomy: ['.tix row: padding 16/20, 16px gap', '.th thumbnail: 96px, 16px radius', '.best badge: 20px high, 10px bold, violet fill'], dos: ['Show what is included and the price together.'], donts: ['Do not change the thumbnail size or radius.'] },
    'receipt': { anatomy: ['.receipt panel with section blocks (.rsec)', '.rrow lines: 24px high, 17px text', '.hr rule between sections'], dos: ['Use one .rrow per line item.'], donts: ['Do not change the row height per screen.'] }
  };

  /* ------------------------------------------------------------------ */
  /* TEMPLATE: copy this block into LIB_REGISTRY above, change every field.
     Shown on the page (Copy template) and in library/README.md. It is NOT rendered. */
  window.LIB_TEMPLATE_SRC = [
    "{",
    "  id: 'my-component',                 // kebab-case, unique, stable",
    "  name: 'My component',",
    "  level: 'Molecules',                 // Foundations | Atoms | Molecules | Organisms | Templates | Pages (see the level tests on the page)",
    "  category: 'Cards',                  // family inside the level, one of LIB_CATEGORIES",
    "  composedOf: ['button', 'avatar'],   // ids of the parts it is built from (required for Templates and Pages, wanted for Organisms)",
    "  status: 'new',                      // core | area:cashless | area:bookings | area:wallet | new",
    "  description: 'What it is, one or two sentences.',",
    "  whenToUse: 'When to pick it, and when not to.',",
    "  classes: ['.my-comp', '.my-comp.on'],",
    "  source: ['js/wallet.js myRow(row)', 'css/wallet.css .my-comp'],",
    "  props: ['title', 'sub', 'trailing'],",
    "  states: ['default', 'pressed', 'selected', 'disabled', 'loading', 'error'],   // only those that apply",
    "  dsTokens: ['--content-primary', '--bg-transparent-5', '--border-tertiary', '--r-m'],",
    "  renders: X => [",
    "    V('Default', X.call('myRow', { title: 'A' })),                      // call the REAL function",
    "    V('Selected', X.mod(X.call('myRow', {}), el => el.classList.add('on')), { state: 'selected' }),",
    "    V('From a real screen', X.pick('sc:wwal', '.my-comp'))              // or pick it from a real screen/sheet",
    "  ],",
    "  addedBy: 'wbk-wallet', dateAdded: '2026-11-24',",
    "  notes: 'Anything the next person must know.'",
    "}"
  ].join('\n');
})();
