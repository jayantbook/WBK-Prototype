// EXISTING design: sheet motion. A page sheet slides up while the page it was opened from shrinks into the card
// peeking behind it; closing plays the same in reverse. Bottom sheets and the share sheet slide and fade.
(function () {
'use strict';
const EASE = 'cubic-bezier(.32,.72,0,1)', PEEK = 'translateY(52px) scale(.918)', DIM = .17;
// the app screens a sheet can sit on
const PAGES = ['bookings', 'details', 'preview', 'upintro', 'rbookings', 'rdetails', 'rticket', 'rinstall'];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSheet = html => html.startsWith('<div class="sheet">');
const noIds = html => html.replace(/ id="/g, ' data-id="');
let last = null, page = null;

const SCROLLERS = '.scroll, .car';
const scrollsOf = nodes => nodes.flatMap(n => (n.matches(SCROLLERS) ? [n] : []).concat([...n.querySelectorAll(SCROLLERS)])).map(n => [n.scrollTop, n.scrollLeft]);
const restore = (nodes, saved) => nodes.flatMap(n => (n.matches(SCROLLERS) ? [n] : []).concat([...n.querySelectorAll(SCROLLERS)])).forEach((n, i) => { if (saved[i]) { n.scrollTop = saved[i][0]; n.scrollLeft = saved[i][1]; } });
const parts = app => [...app.children].filter(n => !n.matches('.sb, .home, .toast, .dim, .shareov, .under, .leaving'));
const takePage = app => { const p = parts(app); return { html: p.map(n => n.outerHTML).join(''), cls: app.classList.contains('pv') ? ' pv' : '', scrolls: scrollsOf(p) }; };
const underlay = p => `<div class="under${p.cls}" aria-hidden="true" inert><i class="under-sb"></i>${noIds(p.html)}<i class="under-dim"></i></div>`;
const underParts = u => [...u.children].filter(n => !n.matches('i'));
const leaving = node => { node.classList.add('leaving'); node.setAttribute('aria-hidden', 'true'); node.inert = true; };

// o = { screen, head, body, tail, cls, fallback() -> the page to show behind a sheet that was opened directly }
function render(app, o) {
  const moved = !!last && last.screen !== o.screen, wasSheet = !!last && last.sheet, nowSheet = isSheet(o.body);
  if (last && !wasSheet && PAGES.includes(last.screen)) page = takePage(app);
  const oldSheet = wasSheet && !nowSheet ? app.querySelector(':scope > .sheet') : null;
  const oldScrolls = oldSheet ? scrollsOf([oldSheet]) : [];
  const oldDim = app.querySelector(':scope > .dim:not(.leaving)');
  const ghosts = [...app.querySelectorAll(':scope > .leaving')];

  const behind = nowSheet ? page || { html: o.fallback(), cls: '', scrolls: [] } : null;
  app.className = o.cls + (nowSheet ? ' haspeek' : '');
  app.innerHTML = o.head + (behind ? underlay(behind) : '') + o.body + o.tail;
  if (behind) restore(underParts(app.querySelector(':scope > .under')), behind.scrolls);
  ghosts.forEach(g => app.appendChild(g));

  const dim = app.querySelector(':scope > .dim:not(.leaving)');
  if (!still()) {
    if (moved && !wasSheet && nowSheet) open(app);
    else if (moved && oldSheet && !nowSheet && PAGES.includes(o.screen)) requestAnimationFrame(() => close(app, oldSheet, oldScrolls));
    // a message or notification arriving on the receiver's phone
    if (last && last.screen === 'rwait' && ['rairdrop', 'remaillock', 'rsms'].includes(o.screen)) app.animate([{ opacity: 0, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
    if (dim && !oldDim && (last || document.documentElement.classList.contains('sheetonly'))) dimIn(dim);
  }
  if (!dim && oldDim) dimOut(app, oldDim);
  last = { screen: o.screen, sheet: nowSheet };
}

function open(app) {
  const u = app.querySelector(':scope > .under'), s = app.querySelector(':scope > .sheet'), t = { duration: 460, easing: EASE };
  s.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], t);
  u.animate([{ transform: 'none', borderRadius: '0px' }, { transform: PEEK, borderRadius: '13px' }], t);
  u.querySelector(':scope > .under-dim').animate([{ opacity: 0 }, { opacity: DIM }], t);
}

// the page is already drawn underneath; a layer on top plays the way back to it and is then removed
function close(app, sheet, sheetScrolls) {
  const p = takePage(app), stage = document.createElement('div');
  stage.className = 'stage-out'; leaving(stage);
  stage.innerHTML = underlay(p);
  sheet.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
  stage.appendChild(sheet); app.appendChild(stage);
  const u = stage.querySelector('.under'), t = { duration: 420, easing: EASE, fill: 'forwards' };
  restore(underParts(u), p.scrolls); restore([sheet], sheetScrolls);
  u.animate([{ transform: PEEK, borderRadius: '13px' }, { transform: 'none', borderRadius: '0px' }], t);
  u.querySelector(':scope > .under-dim').animate([{ opacity: DIM }, { opacity: 0 }], t);
  sheet.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], t).finished.then(() => stage.remove(), () => stage.remove());
}

// bottom sheets (.dim > .bs) and the share sheet (.shareov > .sharebox): scrim fades, box slides
const boxOf = scrim => scrim.querySelector('.bs, .sharebox');
function dimIn(scrim) {
  if (still()) return;
  scrim.animate([{ backgroundColor: 'transparent', offset: 0 }], { duration: 260, easing: 'ease-out' });
  boxOf(scrim).animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 400, easing: EASE });
}
function dimOut(app, scrim) {
  if (still()) { scrim.remove(); return Promise.resolve(); }
  leaving(scrim); app.appendChild(scrim);
  const t = { duration: 300, easing: 'cubic-bezier(.4,0,.7,.2)', fill: 'forwards' }, done = () => scrim.remove();
  scrim.animate([{ backgroundColor: 'transparent' }], t);
  return boxOf(scrim).animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], t).finished.then(done, done);
}

// forget the remembered page, so the next sheet sits on its own default page
window.XMotion = { render, dimIn, dimOut, forget: () => { page = null; } };
})();
