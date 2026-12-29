// Design explorations for the two intro sheets (Send your tickets, Upgrade your tickets), picked in the sidebar
// under "Intro sheet design". "Short steps" is the default; "Old design" keeps the sheets in upgrades.js. All options carry the same information.
(function () {
  const IC = {
    pick: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/><path d="m9 12 2 2 4-4"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    ok: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
    up: '<path d="m17 11-5-5-5 5"/><path d="m17 18-5-5-5 5"/>',
    pay: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20v.01M17 20h4v-3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  };
  const svg = (k, n = 22) => '<svg width="' + n + '" height="' + n + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>';

  // the words, once, for every option
  function content(kind, d) {
    if (kind === 'send') return {
      title: 'Send your tickets', sub: 'Give them to someone else', go: 'u_sintro_go', cta: 'Select tickets', art: 'assets/send-hand-over.webp',
      steps: [['pick', 'Choose tickets', 'The ones you don’t pick stay with you.'], ['send', 'Send a link or email', 'Email goes to someone in your contacts.'], ['ok', 'They accept', 'The tickets move to them. Your QR stops working.']],
      points: ['Send by link, or by email to a contact', d.card, 'Cancel any time before they accept'],
      note: 'Cancel any time before they accept. Checked-in tickets can’t be sent. ' + d.card + '.',
      foot: 'When they accept, your QR stops working. Checked-in tickets can’t be sent.',
    };
    return {
      title: 'Upgrade your tickets', sub: 'Pay only the price difference', go: 'u_intro_go', cta: d.cta, compare: true, art: 'assets/upgrade-step-up.webp', artCls: ' up',
      steps: [['up', 'Pick a higher tier', 'A better zone, fast-track entry and lounge access.'], ['pay', 'Pay the difference', 'Never the full price. Fee: ' + d.fee + ' per ticket.'], ['qr', 'Get your new ticket', 'New zone and QR. Your old QR stops working.']],
      points: ['A better zone, closer to the action', 'Fast-track entry and lounge access'].concat(window.__uCtx && __uCtx().U.adn === 'no' ? [] : ['Add parking, food or merch too']),   // only while add-ons are on sale
      note: 'Resell and transferred tickets can’t be upgraded. Places are limited in each tier.',
      foot: 'Fee: ' + d.fee + ' per ticket. Resell and transferred tickets can’t be upgraded.',
    };
  }

  // same Compare tiers row as Choose your upgrade (u3CmpFoot in upgrades.js)
  const compare = () => '<button class="u3-cmprow io-cmprow" data-act="u_cmpall"><span class="u3-cmprow__text"><span class="u3-t-body-bold u3-c1">Compare tiers</span><span class="u3-t-body-s u3-c2">See what each tier includes</span></span>' + wi('chevron-right', 20) + '</button>';

  // A: three steps, with an illustration; fits without scrolling
  const steps = c => (c.art ? '<div class="io-art' + (c.artCls || '') + '"><img src="' + c.art + '" alt=""></div>' : '') + '<ol class="io-steps">' + c.steps.map(s => '<li><i>' + svg(s[0]) + '</i><div><b>' + s[1] + '</b><small>' + s[2] + '</small></div></li>').join('') + '</ol>'
    + (c.compare ? compare() : '') + '<p class="io-note">' + c.note + '</p>';

  // B: the buyer's own ticket, before and after
  function preview(c, kind, d) {
    const tk = (who, name, on) => '<div class="io-tk' + (on ? ' on' : '') + '"><img src="' + d.img + '" alt=""><span>' + who + '</span><b>' + name + '</b></div>';
    const pair = kind === 'send' ? tk('You', d.tier, false) + '<i class="io-arr">' + svg('arrow', 20) + '</i>' + tk('Your friend', d.tier, true)
      : tk('Now', d.tier, false) + '<i class="io-arr">' + svg('arrow', 20) + '</i>' + tk('Upgrade to', d.top, true);
    return '<div class="io-pair">' + pair + '</div>' + (kind === 'up' && d.diff ? '<p class="io-diff">Pay ' + d.diff + ' more per ticket</p>' : '')
      + '<ul class="io-points">' + c.points.map(p => '<li>' + svg('check', 18) + '<span>' + p + '</span></li>').join('') + '</ul>'
      + (c.compare ? compare() : '') + '<p class="io-note">' + c.foot + '</p>';
  }

  // C: one idea per screen, swipe or tap Next
  const slides = c => '<div class="io-track">' + c.steps.map((s, i) => '<section class="io-slide"><i>' + svg(s[0], 48) + '</i><small>Step ' + (i + 1) + ' of 3</small><b>' + s[1] + '</b><p>' + s[2] + '</p></section>').join('') + '</div>'
    + '<div class="io-dots" aria-hidden="true"><i class="on"></i><i></i><i></i></div>' + (c.compare ? compare() : '') + '<p class="io-note">' + c.note + '</p>';

  function sheet(kind, d) {
    const c = content(kind, d), v = d.v;
    const body = v === 'preview' ? preview(c, kind, d) : v === 'slides' ? slides(c) : steps(c);
    const cta = v === 'slides'
      ? '<button class="btn io-next" data-io-next>Next</button><button class="btn io-go" data-act="' + c.go + '">' + c.cta + '</button>'
      : '<button class="btn" data-act="' + c.go + '">' + c.cta + '</button>';
    return '<div class="drawer io io-' + v + '"><div class="dh"><div><div class="h22">' + c.title + '</div><small>' + c.sub + '</small></div>' + bi('close', 'sheetx') + '</div>'
      + '<div class="db">' + body + '</div><div class="io-foot">' + cta + '</div></div>';
  }

  [['sintro', 'send'], ['uintro', 'up']].forEach(([name, kind]) => {
    const current = SHEETS[name];
    SHEETS[name] = function () { const d = window.introData && introData(); return d && d.v !== 'now' ? sheet(kind, d) : current(); };
  });

  // slides: Next moves one on; on the last one the main button takes its place
  const at = t => Math.round(t.scrollLeft / t.clientWidth);
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-io-next]')) return;
    const t = e.target.closest('.drawer').querySelector('.io-track'); t.scrollTo({ left: (at(t) + 1) * t.clientWidth, behavior: 'smooth' });
  });
  document.addEventListener('scroll', e => {
    const t = e.target; if (!t.classList || !t.classList.contains('io-track')) return;
    const d = t.closest('.drawer'), i = at(t);
    d.querySelectorAll('.io-dots i').forEach((x, k) => x.classList.toggle('on', k === i));
    d.classList.toggle('io-last', i === t.children.length - 1);
  }, true);
})();
