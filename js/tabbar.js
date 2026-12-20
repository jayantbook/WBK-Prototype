/* The bottom tab bar: one template for every screen in both designs.
   Four tabs in a floating pill (Discover, Chat, Resell, Bookings) plus the round AI button.
   Same markup everywhere; each design styles it with its own tokens:
     DS3      css/styles.css           .dsc-foot .dtabs .dtab .dfab
     Existing existing/css/existing.css (same classes, --x-* tokens)
   TABBAR(on, o)
     on        the current tab's label ('Discover' | 'Chat' | 'Resell' | 'Bookings'), or '' for none
     o.attr    the action attribute: 'data-act' (DS3, default) or 'data-a' (Existing)
     o.acts    actions per tab and for the AI button (key 'ai'); the current tab always does nothing
   Used by: DS3 home (events.js ehome, plus app.js discover and upgrades.js uhome / ubook through the wrapper below),
   Resell (resale-setup.js rsl), Profile (design-switch.js), Existing Bookings, Resell and Receive (existing.js appfoot). */
(function () {
  'use strict';
  const svg = (w, d) => '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const ICON = {
    Discover: svg(1.8, '<path d="M4 10.2 12 4l8 6.2V20H4z"/><path d="M10 20v-5.5h4V20"/>'),
    Chat: svg(1.8, '<path d="M12 4c4.7 0 8.5 3.2 8.5 7.2s-3.8 7.2-8.5 7.2c-1 0-2-.1-2.9-.4L4.5 20l1.2-3.6C4.3 15 3.5 13.2 3.5 11.2 3.5 7.2 7.3 4 12 4z"/>'),
    Resell: svg(2, '<path d="M4 12a8 8 0 0 1 13.5-5.8L20 8.5M20 3.5v5h-5M20 12a8 8 0 0 1-13.5 5.8L4 15.5M4 20.5v-5h5"/>'),
    Bookings: svg(1.8, '<path d="M3.5 7.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v2.2a2.3 2.3 0 0 0 0 4.6v2.2a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-2.2a2.3 2.3 0 0 0 0-4.6z"/><path d="M14.5 9v.5m0 2.25v.5m0 2.25v.5"/>'),
  };
  const TABS = ['Discover', 'Chat', 'Resell', 'Bookings'];
  // DS3 defaults: Resell and Chat go through tabtoast (resale-setup.js opens Resell from it); Bookings is u_bookings;
  // Discover (tb_home, below) always opens the home page, never "back", so Bookings and Resell can't send the user round in a loop
  const DS3 = { Discover: 'tb_home', Chat: 'tabtoast', Resell: 'tabtoast', Bookings: 'u_bookings', ai: 'tabtoast' };
  window.TABBAR = function (on, o) {
    o = o || {}; window.TB_TAB = on;   // the tab the user is in (pages without a bar keep their tab's); the design switch reads it
 const at = o.attr || 'data-act', acts = Object.assign({}, o.attr === 'data-a' ? {} : DS3, o.acts);
    const tab = l => '<button class="dtab' + (l === on ? ' on' : '') + '" ' + at + '="' + (l === on ? 'noop' : acts[l] || 'noop') + '" data-m="' + l + '"' + (l === on ? ' aria-current="page"' : '') + '>'
      + '<span class="i">' + ICON[l] + '</span><span>' + l + '</span></button>';
    return '<div class="dsc-foot"><div class="dtabs">' + TABS.map(tab).join('') + '</div><button class="dfab" ' + at + '="' + (acts.ai || 'noop') + '" data-m="Ask Webook AI" aria-label="Ask Webook AI"></button></div>';
  };
  // DS3 screens in app.js and upgrades.js still build their own bar at the end of the page: swap it for the template,
  // keeping which tab is current and what their AI button does (the home page opens the AI screen)
  if (typeof SCREENS === 'undefined') return;
  let HOME = 'discover';
  {
    ['discover', 'uhome', 'ubook'].forEach(k => {
      const base = SCREENS[k]; if (typeof base !== 'function' || base.tabbar) return;
      SCREENS[k] = function () {
        const h = base.apply(this, arguments); if (typeof h !== 'string') return h;
        const i = h.lastIndexOf('<div class="dsc-foot">'); if (i < 0) return h;
        const old = h.slice(i), on = (/class="dtab on"[\s\S]*?<span>(\w+)<\/span><\/button>/.exec(old) || [])[1], ai = (/class="dfab" data-act="(\w+)"/.exec(old) || [])[1];
        if (k !== 'ubook') HOME = k;   // the home page this flow uses (discover or uhome)
        return h.slice(0, i) + TABBAR(on === 'Resale' ? 'Resell' : on || '', { acts: { ai: ai || 'tabtoast' } });
      };
      SCREENS[k].tabbar = 1;
    });
    const eh = SCREENS.ehome; if (typeof eh === 'function') SCREENS.ehome = function () { HOME = 'ehome'; return eh.apply(this, arguments); };
    const prev = window.venueIntercept;
    window.venueIntercept = function (a, el) {
      if (a === 'tb_home') { S.sheet = null; S.screen = HOME; draw(); const b = document.querySelector('#screen .body'); if (b) b.scrollTop = 0; return true; }
      return prev ? prev(a, el) : false;
    };
  }
})();
