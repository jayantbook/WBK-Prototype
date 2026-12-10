/* SHEET TEMPLATE behaviour (see sheet.css). Loaded last. Watches #sheet-wrap and, for every sheet shaped
   .drawer > .dh + .db (+ .fdock | .u-foot), turns the template on: measures the header and footer, and toggles
   .sh-scrolled (header blur) and .sh-scrollable (footer blur). Bookings sheets (.u-sheet) are skipped: they do this themselves.
   window.sheetTemplate.attach(drawer) does the same for any drawer element (used by sheets-review.html). */
(function () {
'use strict';
function attach(d) {
  if (!d) return false;
  if (d._shOn) return d.classList.contains('sh-t');
  d._shOn = true;
  const dh = d.querySelector(':scope>.dh, :scope>.pkh'), db = d.querySelector(':scope>.db');
  if (!dh || !db || d.classList.contains('u-sheet')) return false;
  const ft = d.querySelector(':scope>.fdock, :scope>.u-foot, :scope>.ddock');
  d.classList.add('sh-t');
  if (!dh.querySelector('.h22, .h18, .ttl, .uph-t, small, b')) d.classList.add('sh-notitle'); // no title: the content starts with an icon
  const bg = getComputedStyle(d).backgroundColor;
  if (bg && bg !== 'rgba(0, 0, 0, 0)') d.style.setProperty('--sh-bg', bg);
  let last = '';
  const upd = () => {
    const h = d.classList.contains('sh-notitle') ? 0 : dh.offsetHeight, f = ft ? ft.offsetHeight : 0;
    const key = h + '/' + f;
    if (key !== last) { last = key; d.style.setProperty('--sh-h', h + 'px'); d.style.setProperty('--sf-h', f + 'px'); }
    const g = getComputedStyle(db).rowGap; d.style.setProperty('--sh-gap', g && g !== 'normal' ? g : '0px');
    d.classList.toggle('sh-scrolled', db.scrollTop > 1);
    const over = db.scrollHeight > db.clientHeight + 1, more = db.scrollTop + db.clientHeight < db.scrollHeight - 1;
    d.classList.toggle('sh-scrollable', !!ft && over && more); // footer blur only while there is more content below; transparent at the end of the scroll
    d.classList.toggle('sh-overflow', db.scrollHeight > db.clientHeight + 1); // content taller than the sheet, with or without a footer
  };
  db.addEventListener('scroll', upd, { passive: true });
  const ro = new ResizeObserver(upd);
  ro.observe(dh); ro.observe(db); if (ft) ro.observe(ft);
  d._shRO = ro;
  upd(); requestAnimationFrame(upd); setTimeout(upd, 350);
  return true;
}
window.sheetTemplate = { attach };

const wrap = document.getElementById('sheet-wrap');
if (!wrap) return;
let cur = null;
function setup() {
  const d = wrap.querySelector('.drawer');
  if (!d || d === cur) return;
  if (cur && cur._shRO) cur._shRO.disconnect();
  cur = d;
  attach(d);
}
new MutationObserver(() => { cur = null; requestAnimationFrame(setup); }).observe(wrap, { childList: true, subtree: false });
setup();
})();

/* BEHIND A SHEET (DS3): every sheet locks the page behind it. A shorter sheet only dims it; a sheet over 85% of the
   phone also shrinks it into a card (see sheet.css). A copy of the status bar is held while the page is shrunk. */
(function () {
'use strict';
const phone = document.getElementById('phone'), screen = document.getElementById('screen'), wrap = document.getElementById('sheet-wrap');
if (!phone || !screen || !wrap) return;
let bar = null, timer = 0, watched = null;
const sheetNow = () => (!wrap.hidden && !wrap.classList.contains('closing') && document.body.dataset.pdesign !== 'existing' && !screen.querySelector('.vhome') // not the iPhone home screen
  ? wrap.querySelector(':scope > .drawer:not(.ios):not(.u-page)') : null); // nor the system share sheet or a full page
const sizes = new ResizeObserver(() => sync());   // a sheet can grow or shrink while open
function sync() {
  const sheet = sheetNow(), tall = !!sheet && (sheet.offsetHeight > phone.offsetHeight * 0.85 || sheet.classList.contains('u3-sheet'));   // the upgrade sheets always show the page as a card behind
  if (sheet !== watched) { sizes.disconnect(); watched = sheet; if (sheet) sizes.observe(sheet); }
  const open = !wrap.hidden && !wrap.classList.contains('closing') && document.body.dataset.pdesign !== 'existing' && !!wrap.querySelector(':scope > .drawer:not(.ios)');
  screen.inert = open; // no focus, keyboard or pointer scrolling on the page behind
  phone.classList.toggle('sheet-open', !!sheet);
  if (tall) {
    clearTimeout(timer);
    const html = [...screen.querySelectorAll(':scope > .island, :scope > .status')].map(n => n.outerHTML).join('');
    if (!bar) { bar = document.createElement('div'); bar.className = 'peek-bar'; bar.setAttribute('aria-hidden', 'true'); phone.appendChild(bar); }
    if (bar.innerHTML !== html) bar.innerHTML = html;
    phone.classList.add('peek');
    phone.classList.remove('peek-out');
  } else if (phone.classList.contains('peek')) {
    phone.classList.remove('peek');
    phone.classList.add('peek-out'); // the page is growing back: keep the held status bar until it lands
    clearTimeout(timer);
    timer = setTimeout(() => { phone.classList.remove('peek-out'); if (bar) { bar.remove(); bar = null; } }, 270);
  }
}
const mo = new MutationObserver(sync);
mo.observe(wrap, { childList: true, attributes: true, attributeFilter: ['hidden', 'class'] });
mo.observe(screen, { childList: true });
mo.observe(document.body, { attributes: true, attributeFilter: ['data-pdesign'] });
sync();
})();
