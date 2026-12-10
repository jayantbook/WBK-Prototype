// Single-flow pages (bookings.html, profile.html, cashless.html): the page is fixed to one flow, so the Flow picker is hidden.
// It reuses the same scripts as index.html; the flow is chosen through the share link the prototype already understands (?flow=...).
(function () {
  var s = document.currentScript, f = s && s.dataset.flow; if (!f) return;
  document.documentElement.dataset.lock = f;
  var u = new URL(location.href);
  if (u.searchParams.get('flow') !== f) { u.searchParams.set('flow', f); history.replaceState(null, '', u); }
  // this page never changes the flow that index.html opens with
  var set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { if (k === 'wbk.flow') return; return set.apply(this, arguments); };
  document.addEventListener('DOMContentLoaded', function () { var t = document.querySelector('.in-tag'); if (t && s.dataset.title) t.textContent = s.dataset.title; });
})();
