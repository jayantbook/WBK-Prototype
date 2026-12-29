// The upgrade strip on a booking's tickets page (user's reference): gold tickets, the gold headline, one line
// under it and a chevron; the whole strip opens the upgrades. One template for both designs: DS3 (u3MtBanner in js/upgrades.js) and
// Existing (X.upgradeBar in existing/js/upgrade.js). Styles: css/upgrade-strip.css.
(function () {
'use strict';
const PCT = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9.2 9.2h.01M14.8 14.8h.01"/></svg>';
const CHEV = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
const turns = (a, b) => '<span class="bc-pill-sub bc-pill-alt">' + a + b + '</span>';
// the second line: seats running low first, then a running discount, otherwise the count and the extra price. Two facts take turns.
// w: the words, already in the page's language: { count, price, each, off (discount running), low (few seats left) }
const sub = w => {
  const count = '<span>' + w.count + '</span>', deal = w.off ? '<span class="bc-pill-deal"><span class="bc-pill-off">' + PCT + w.off + '</span><i aria-hidden="true"></i><span>' + w.price + '</span></span>' : '';
  if (w.low && deal) return turns('<span class="bc-pill-low">' + w.low + '</span>', deal);
  if (w.low) return '<span class="bc-pill-sub bc-pill-sub--low">' + w.low + '</span>';
  return deal ? turns(deal, count) : turns(count, '<span>' + w.price + ' ' + w.each + '</span>');
};
// act: the button's action attribute; assets: path to the shared assets folder; shine: milliseconds since the light started crossing it (Existing;
// DS3 sets it itself, u3Shine)
window.UPSTRIP = {
  // the headline says what you gain at this venue (map: BOOKS[...].map in upgrades.js; vip: can anyone still move to VIP), the line under it what to do
  title: (map, vip) => (map === 'stadium' ? 'Get a better match view' : map === 'club' && !vip ? 'Get a better stage view' : 'Get closer to the stage'),
  count: (can, all) => (all === 1 ? 'Upgrade your ticket' : can < all ? 'Upgrade ' + can + ' of your ' + all + ' tickets' : can === 2 ? 'Upgrade both tickets' : 'Upgrade all ' + can + ' tickets'),
  html: o => '<div class="u3 u3-mtban"><button class="bc-pill' + (o.shine != null ? ' is-shine" style="--shine-at:' + -o.shine + 'ms' : '') + '" ' + o.act + '><span class="bc-spark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>'
    + '<span class="bc-upg-ic" aria-hidden="true"><img src="' + (o.assets || 'assets/') + 'ticket-upgrade-gold-sharp.png" alt="" width="76" height="76"></span>'
    + '<span class="bc-pill-tx"><span class="bc-upg-t">' + o.title + '</span>' + sub(o) + '</span>' + CHEV + '</button></div>'
};
})();
