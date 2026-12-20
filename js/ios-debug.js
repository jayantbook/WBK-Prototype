// TEMPORARY: a readout for the iPhone home screen app (height and top blur problems that Chrome cannot reproduce).
// Shows only when opened from the home screen, or with ?iosdebug=1. Tap "Hide" to close it for this launch.
(function () {
  const forced = /[?&]iosdebug=1/.test(location.search);
  const home = navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  if (!forced && !home) return;
  const probe = () => {
    const p = document.createElement('div');
    p.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom) 0';
    document.body.appendChild(p); const c = getComputedStyle(p); const v = c.paddingTop + ' / ' + c.paddingBottom; p.remove(); return v;
  };
  const rect = s => { const e = document.querySelector(s); if (!e) return '-'; const r = e.getBoundingClientRect(); return Math.round(r.top) + '..' + Math.round(r.bottom) + ' (h ' + Math.round(r.height) + ')'; };
  const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 3).join('.') : '');
  const fx = e => { const c = getComputedStyle(e); const b = c.backdropFilter || c.webkitBackdropFilter || 'none'; return (b !== 'none' ? ' bf:' + b : '') + (c.filter !== 'none' ? ' f:' + c.filter : '') + (+c.opacity < 1 ? ' op:' + c.opacity : ''); };
  const at = (x, y) => document.elementsFromPoint(x, y).slice(0, 6).map(e => name(e) + fx(e)).join(' > ');
  const blurs = () => [...document.querySelectorAll('body *')].filter(e => {
    const c = getComputedStyle(e); const b = c.backdropFilter || c.webkitBackdropFilter || 'none';
    if (b === 'none' || c.display === 'none' || c.visibility === 'hidden') return false;
    const r = e.getBoundingClientRect(); return r.height > 0 && r.top < 160;
  }).slice(0, 8).map(e => { const r = e.getBoundingClientRect(); return name(e) + ' ' + Math.round(r.top) + '..' + Math.round(r.bottom) + fx(e); }).join('\n');
  const show = () => {
    let box = document.getElementById('iosDbg');
    if (!box) {
      box = document.createElement('div'); box.id = 'iosDbg';
      box.style.cssText = 'position:fixed;left:8px;right:8px;top:45%;z-index:99999;max-height:50%;overflow:auto;padding:10px 12px;border-radius:12px;background:var(--bg-inverse);color:var(--content-inverse);font:11px/15px ui-monospace,Menlo,monospace;white-space:pre-wrap;word-break:break-all';
      document.body.appendChild(box);
    }
    const logo = document.querySelector('#screen .wbk, #screen .ev-rb');
    const lr = logo && logo.getBoundingClientRect();
    box.textContent = [
      'iOS debug (screenshot this, then Hide)',
      'standalone ' + navigator.standalone + ' | display-mode standalone ' + matchMedia('(display-mode: standalone)').matches,
      'screen ' + screen.width + 'x' + screen.height + ' | inner ' + innerWidth + 'x' + innerHeight + ' | vv ' + (window.visualViewport ? Math.round(visualViewport.height) : '-') + ' | docEl ' + document.documentElement.clientHeight,
      'safe area top/bottom ' + probe(),
      'html class: ' + document.documentElement.className + ' | --app-h ' + document.documentElement.style.getPropertyValue('--app-h'),
      'body class: ' + document.body.className,
      'stage ' + rect('#stage') + ' | phone ' + rect('#phone') + ' | screen ' + rect('#screen'),
      'tab bar ' + rect('#screen .dtabs'),
      'at ' + (logo ? name(logo) : 'logo') + ': ' + (lr ? at(lr.left + lr.width / 2, lr.top + lr.height / 2) : '-'),
      'blur layers near top:\n' + (blurs() || 'none'),
      'UA ' + navigator.userAgent.replace(/^Mozilla\/5\.0 /, ''),
    ].join('\n');
    if (!box.querySelector('button')) { const b = document.createElement('button'); b.textContent = 'Hide'; b.style.cssText = 'display:block;margin-top:8px;padding:6px 12px;border-radius:8px;background:var(--content-inverse);color:var(--bg-inverse);font:600 13px system-ui'; b.onclick = () => box.remove(); box.appendChild(b); }
    else box.appendChild(box.querySelector('button'));
  };
  addEventListener('load', () => setTimeout(show, 800));
  document.addEventListener('click', () => setTimeout(() => document.getElementById('iosDbg') && show(), 900), true);
})();
