// Notifications on the phone, for the resell Notify me journey (both designs: js/resale-setup.js, existing/js/resell.js).
// An alert can only reach someone whose phone allows notifications, so Notify me first shows "Notifications are off":
//   ask      the app never asked (the start): Turn on notifications opens the phone's own prompt
//   blocked  they tapped Don't Allow: the phone never shows its prompt again, so the button opens the phone's settings
//   on       allowed: Notify me turns the alert on straight away
// Saved apart from the prototype's settings (wbk.notif). In the two-phone resell demo each phone has its own (?who=).
// The prompt and the settings page belong to the phone, not to the app: they are drawn on top of it (css/notify-ask.css).
(function () {
'use strict';
const QS = q => { try { return new URLSearchParams(q.location.search); } catch (e) { return new URLSearchParams(); } };
const me = QS(window).get('demo') === 'resell' ? QS(window) : window.parent !== window ? QS(window.parent) : QS(window);   // the Existing design sits in a frame of the page that has the link
const DEMO = me.get('demo') === 'resell', BASE = 'wbk.notif', KEY = BASE + (DEMO ? (me.get('who') === 'buyer' ? '.buyer' : '.seller') : '');
const get = () => { try { return localStorage.getItem(KEY) || 'ask'; } catch (e) { return 'ask'; } };
const set = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };
const reset = () => { try { localStorage.removeItem(KEY); } catch (e) {} };
const BACK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';

// a layer over the phone; buttons inside carry data-nf, and only this file listens to them
function layer(host, cls, html, on) {
  const el = document.createElement('div'), from = document.activeElement; el.className = 'nf-sys ' + cls; el.innerHTML = html; host.appendChild(el);
  el.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-nf]'); if (b) on(b.dataset.nf, () => { el.remove(); if (from && from.isConnected) from.focus({ preventScroll: true }); }, b, el); });
  const f = el.querySelector('[role]'); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); }
  return el;
}
// done(true): allowed. done(false): Don't Allow
const prompt = (host, done) => layer(host, 'nf-ask', '<div class="nf-al" role="alertdialog" aria-labelledby="nfT" aria-describedby="nfP"><b id="nfT">“webook.com” Would Like to Send You Notifications</b>'
  + '<p id="nfP">Notifications may include alerts, sounds and icon badges. These can be configured in Settings.</p><div><button data-nf="no">Don’t Allow</button><button data-nf="yes">Allow</button></div></div>',
  (k, close) => { set(k === 'yes' ? 'on' : 'blocked'); close(); done(k === 'yes'); });
// the phone's settings page for the app: the switch, and the way back to webook.com. done(is it on now)
const settings = (host, done) => { const el = layer(host, 'nf-set', '<div class="nf-pg" role="dialog" aria-labelledby="nfT"><button class="nf-bk" data-nf="back">' + BACK + 'webook.com</button><h2 id="nfT">Notifications</h2>'
  + '<button class="nf-row" data-nf="sw" role="switch" aria-checked="' + (get() === 'on') + '"><span>Allow notifications</span><i aria-hidden="true"></i></button><p>webook.com can send you notifications when this is on.</p></div>',
  (k, close, b) => { if (k === 'sw') { const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); set(on ? 'on' : 'blocked'); return; } close(); done(get() === 'on'); });
  const sb = host.querySelector('.sbar, .sb, .statusbar, .status'); if (sb) { const c = sb.cloneNode(true); c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true'); el.prepend(c); } };

// what the sheet says, the same in both designs. when: 'when resell opens', 'if resell opens', 'when tickets are listed'
const copy = when => { const b = get() === 'blocked'; return { t: 'Notifications are off', p: 'Turn them on' + (b ? ' in your phone settings' : '') + ' so we can tell you ' + when + '.', go: b ? 'Open settings' : 'Turn on notifications' }; };
// the sheet's main button: the prompt, or the settings once they said no. yes(): allowed. no(refused): still off
const go = (host, yes, no) => get() === 'blocked' ? settings(host, ok => ok ? yes() : no(false)) : prompt(host, ok => ok ? yes() : no(true));
window.NOTIF = { KEY, BASE, get, set, reset, on: () => get() === 'on', copy, go, layer };
})();
