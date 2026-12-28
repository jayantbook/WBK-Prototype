// Review and pay: step 2, the last step, of the general sale when the new ticket selection is used (js/seat-pick.js, EBUY.newPick). One page
// instead of the older Review and Pay steps (those stay in js/event-buy.js for the Existing design in Recommended).
// After the team's checkout (wbk-webapp, Angham Concert): booking card, Save with, Pay with, Price details, agree, pay.
// Shared by DS3 and the Existing design. State: st.rp (what is open, the typed card), and st.method, st.credits, st.ehsan, st.agree, st.err as before.
// Its own actions go through eb_p (data-p starting with rp_), the rest are the eb_ actions both designs already route. Styles: css/review-pay.css
// Taps that only change this page (LOCAL) don't go to the design, which would rebuild the screen: the page is updated in place (patch), so parts
// slide, fade and tick over with plain CSS transitions, and what is focused or being typed stays. Everything that opens and closes is always in
// the page, in a fold() that is closed and inert
(function () {
'use strict';
const CREDIT = 40;   // the demo customer's webook credit
const read = st => st.rp || (st.rp = { sum: false, wal: false, pay: false, price: false, save: true, tip: true, cerr: false, card: { no: '', exp: '', cvv: '', name: '' } });
const num = n => EBUY.num(n), r2 = n => Math.round(n * 100) / 100, tix = n => n + (n === 1 ? ' ticket' : ' tickets');

// what the buyer pays: tickets (a resell list: seller's price, fee and VAT), plus the donation, less the webook credit
function bill(st) {
  const c = st.lot && st.lot.cost, t = c ? c.total : r2(EBUY.items(st).reduce((a, x) => a + x.price, 0)), sub = c ? c.sub : r2(t / 1.15), gift = st.ehsan ? 5 : 0, credit = st.credits ? Math.min(CREDIT, t) : 0;
  return { t, sub, fee: c ? c.fee : 0, vat: c ? c.vat : r2(t - sub), gift, credit, pay: r2(t + gift - credit) };
}

const sv = (d, w = 16, sw = 1.6) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  cal: sv('<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 9.500h17M8 3v4M16 3v4M7.500 13h.1M12 13h.1M16.400 13h.1M7.500 16.800h.1M12 16.800h.1"/>'), clock: sv('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3 2"/>'), pin: sv('<path d="M12 21s-7-6-7-11.500a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'),
  down: sv('<path d="m6 9 6 6 6-6"/>', 16, 1.8), next: sv('<path d="m9 5 7 7-7 7"/>', 18, 1.6), check: sv('<path d="m5 12.500 4.500 4.500L19 7.500"/>', 14, 2.6), eye: sv('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>'),
  wallet: sv('<path d="M4 8.500V18a1.500 1.500 0 0 0 1.500 1.500h13A1.500 1.500 0 0 0 20 18V8.500zM4 8.500 6 4.500h12l2 4M9 12.500h6"/>', 24, 1.5), tag: sv('<path d="M12.500 3.500H20a.5.500 0 0 1 .5.500v7.500L12 20a1.500 1.500 0 0 1-2 0l-6-6a1.500 1.500 0 0 1 0-2z"/><circle cx="16" cy="8" r="1.300"/>', 24, 1.5), spark: sv('<path d="M10 5.500 11.800 10l4.700 1.800-4.700 1.800L10 18.200l-1.800-4.600-4.700-1.800L8.200 10zM18 3.500v4M16 5.500h4M18.500 16v4M16.500 18h4"/>', 24, 1.5),
  card: sv('<rect x="3" y="5.500" width="18" height="13" rx="1.500"/><path d="M3 9.500h18"/>', 24, 1.5), cam: sv('<path d="M4 8h3l1.500-2.500h7L17 8h3a.8.800 0 0 1 .8.800V18a.8.800 0 0 1-.8.800H4a.8.800 0 0 1-.8-.8V8.800A.8.800 0 0 1 4 8z"/><circle cx="12" cy="13" r="3.200"/>', 20, 1.5), paste: sv('<rect x="5" y="4.500" width="14" height="16" rx="1.500"/><path d="M9 3h6v3.500H9z"/>', 20, 1.5),
  info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'), plus: sv('<path d="M12 5v14M5 12h14"/>', 16, 2), dbl: sv('<path d="m7 6 5 5 5-5M7 13l5 5 5-5"/>', 18, 2),
};
// a part that opens and closes
const fold = (on, inner, cls = '') => `<div class="rp-x${on ? ' open' : ''}${cls ? ' ' + cls : ''}"${on ? '' : ' inert'}><div>${inner}</div></div>`;
// an amount whose digits roll in when it changes
const roll = n => `<span class="rp-roll" data-v="${num(n)}" aria-hidden="true">${[...num(n)].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</span><span class="eb-sr">${num(n)}</span>`;
const REW = [['saudi', 'Saudi Rewards'], ['mokafaa', 'Mokafaa'], ['qitaf', 'Qitaf'], ['anb', 'anb rewards']];
const logo = k => `<i class="rp-lg ${k}" aria-hidden="true"></i>`;

function html(st, ev, o) {
  const a = o.a, p = read(st), L = EBUY.items(st), b = bill(st), m = st.method || 'apple', P = o.A + ev.poster, A = (k, v, x) => `${a}="eb_p" data-p="rp_${k}"${v == null ? '' : ` data-v="${v}"`}${x ? ' ' + x : ''}`, toast = t => `${a}="eb_toast" data-m="${t}"`;
  const sar = n => o.sar(num(n)), pl = i => `<span class="pl">${(o.logos || [])[i] || ''}</span>`, when = ev.date.split(' at '), seated = L.some(t => t.seat);
  const chev = on => `<i class="rp-chev${on ? ' up' : ''}" aria-hidden="true">${I.down}</i>`;
  // the booking: opens to show each ticket; the eye shows its seat on the map
  const tk = (t, i) => `<div class="rp-tk"><span class="eb-tile t-${t.tone} wide" aria-hidden="true">${t.code}</span><span class="tx"><b>${t.type}</b><small>${t.seat ? `${t.section} · Row ${t.row} · Seat ${t.seat}` : t.sub || ''}</small></span><span class="pr">${sar(t.price)}</span>${t.seat ? `<button ${A('map', st.lot && st.lot.seats ? st.lot.seats[i].sec : t.section)} aria-label="Show ${t.section}, row ${t.row}, seat ${t.seat} on the seat map">${I.eye}</button>` : ''}</div>`;
  const sum = `<section class="rp-sum${p.sum ? ' open' : ''}"><div class="rp-amb" aria-hidden="true"><img src="${P}" alt=""></div><div class="rp-bk">
      <div class="rp-ev"><div><h1>${ev.name}</h1><p><span>${I.cal}${when[0].replace(/, \d{4}$/, '')}</span><span>${I.clock}${when[1] || ''}</span><span>${I.pin}${ev.venue.split(', ').pop()}</span></p></div><img src="${P}" alt=""></div>
      <button class="rp-n" ${A('sum')} aria-expanded="${p.sum}"><span>${st.lot ? '<i class="spk-dot rs" aria-hidden="true"></i>Resell list · ' : ''}${ev.count || tix(L.length)}</span>${sar(b.t)}${chev(p.sum)}</button>
      ${fold(p.sum, L.map(tk).join(''))}</div></section>`;
  const tip = `<button class="rp-tip${p.tip && !p.sum ? '' : ' off'}" ${A('sum')}${p.tip && !p.sum ? '' : ' inert'}>Check what’s in your booking</button>`;
  // Save with: webook credit, points and promo code
  const save = `<section><h2>Save with</h2><div class="rp-box${p.wal ? ' flat' : ''}"><button class="rp-hd" ${A('wal')} aria-expanded="${p.wal}"><span>Wallet, points or promo code${fold(!p.wal, `<span class="rp-lgs">${logo('wbk')}${REW.map(r => logo(r[0])).join('')}</span>`)}</span>${chev(p.wal)}</button>
      ${fold(p.wal, `<div class="rp-in${st.credits ? ' on' : ''}"><button class="rp-row" role="switch" aria-checked="${!!st.credits}" ${a}="eb_credits"><span class="ic">${I.wallet}</span><span class="tx">webook credit<small>${sar(CREDIT)}</small></span><i class="rp-sw${st.credits ? ' on' : ''}" aria-hidden="true"><i>${I.check}</i></i></button>
        <p class="rp-or"><span>Top up with</span></p><div class="rp-top">${REW.map(r => `<button ${toast(r[1] + ' opens here')} aria-label="Top up with ${r[1]}">${logo(r[0])}</button>`).join('')}</div></div>
      <button class="rp-lk" ${toast('Promo code opens here')}>${I.tag}Have a promo code?</button><button class="rp-lk" ${toast('Earn points opens here')}>${I.spark}Earn points on this booking</button>`)}</div></section>`;
  // Pay with: the chosen method and Change, or every method to pick from
  const fld = (k, l, x, mode, auto) => `<label class="rp-f${p.cerr && !ok(k, p.card[k]) ? ' err' : ''}"><input data-rp="${k}" aria-label="${l}" value="${p.card[k].replace(/"/g, '&quot;')}" placeholder=" " ${mode ? 'inputmode="numeric" ' : ''}autocomplete="${auto}"${p.cerr && !ok(k, p.card[k]) ? ' aria-invalid="true"' : ''}><span>${l}</span>${x || ''}</label>`;
  const form = () => `<div class="rp-form">${fld('no', 'Card number', `<span class="ib"><button type="button" ${A('fill')} aria-label="Scan your card">${I.cam}</button><button type="button" ${A('fill')} aria-label="Paste a card number">${I.paste}</button></span>`, 1, 'off')}<div>${fld('exp', 'Expiry date', '', 1, 'off')}${fld('cvv', 'CVV', '', 1, 'off')}</div>${fld('name', 'Name on card', '', 0, 'off')}
      <div role="alert">${fold(p.cerr, p.cerr ? '<p class="rp-er">Fill in your card details to pay.</p>' : '')}</div><button class="rp-ck" role="checkbox" aria-checked="${p.save}" ${A('save')}><i class="${p.save ? 'on' : ''}">${I.check}</i><span>Save this card for next booking<small>We keep the brand, the last four digits and the expiry. Never the full number or the CVV.</small></span></button></div>`;
  const PM = { apple: ['Apple Pay', `<img src="${o.R}apple-pay-logo.png" alt="" width="32" height="21">`, ''], mada: ['Mada card', pl(0), '<small>KSA’s national payment network</small>'], card: ['Credit card', I.card, `<small class="rp-pls">${pl(3)}${pl(4)}${pl(5)}</small>`] };
  const opt = k => { const on = m === k; return fold(p.pay || on, `<div class="rp-opt${on && p.pay && k !== 'apple' ? ' on' : ''}"><div class="rp-mw"><button class="rp-m" ${p.pay ? `role="radio" aria-checked="${on}" ${a}="eb_method" data-k="${k}"` : `${A('pay')} tabindex="-1"`}><span class="ic">${PM[k][1]}</span><span class="tx">${PM[k][0]}${PM[k][2]}</span>${k === 'mada' ? `<em class="${p.pay ? '' : 'off'}">Recommended</em>` : ''}<i class="rp-rd${on ? ' on' : ''}${p.pay ? '' : ' off'}" aria-hidden="true">${I.check}</i></button><button class="rp-chg${on && !p.pay ? '' : ' off'}" ${A('pay')} aria-label="Change payment method"${on && !p.pay ? '' : ' inert'}>Change${I.down}</button></div>${k === 'apple' ? '' : fold(on, on ? form() : '')}</div>`); };
  const pay = `<section><h2>Pay with</h2><div class="rp-off"><button class="rp-offb" ${a}="rl_edpoffers"><span><span class="rp-shine">Card offers available</span> · <b>save up to 25%</b></span>${I.next}</button><div class="rp-in"${p.pay ? ' role="radiogroup" aria-label="Payment method"' : ''}>${['apple', 'mada', 'card'].map(opt).join('')}</div>
      ${fold(p.pay, `<button class="rp-col" ${A('pay')} aria-expanded="${p.pay}">Collapse${sv('<path d="m6 15 6-6 6 6"/>', 20, 1.8)}</button>`)}</div>${fold(!p.pay && m === 'apple', `<p class="rp-av">Available payment methods<span aria-hidden="true">${pl(0)}${pl(3)}${pl(4)}</span></p>`)}</section>`;
  const line = (l, v, x = '', on = true) => fold(on, `<p><span>${l}</span><span>${x}${sar(v)}</span></p>`);
  const price = `<section class="rp-pay"><h2>Price details</h2><div class="rp-box pad"><div class="rp-tot"><span>${b.fee ? 'Total incl. VAT &amp; fees' : 'Total incl. VAT'}</span><b aria-live="polite">${o.sar(roll(b.pay))}</b><button ${A('price')} aria-expanded="${p.price}"><span>VAT</span>${sar(b.vat)}${b.fee ? `<span>· Fees</span>${sar(b.fee)}` : ''}${chev(p.price)}</button></div>
      ${fold(p.price, `<div class="rp-dl">${line('Subtotal', b.sub)}${b.fee ? line('Resell.webook.com fees', b.fee) : ''}${line('VAT 15%', b.vat)}${line('Donation · Ehsan', 5, '', !!b.gift)}${line('webook credit', b.credit || Math.min(CREDIT, b.t), '− ', !!b.credit)}</div>`)}
      <div class="rp-eh"><img src="${o.R}ehsan.png" alt="" width="32" height="32"><button class="tx" ${toast('About Ehsan opens here')}>Add <span class="nw">${sar(5)}</span> to support cancer <span class="nw">patients. ${I.info}</span></button><button class="rp-add${st.ehsan ? ' on' : ''}" ${a}="eb_ehsan" aria-pressed="${!!st.ehsan}" aria-label="Add a 5 riyal donation for cancer patients through Ehsan">${st.ehsan ? I.check : I.plus}<span>${st.ehsan ? 'Added' : 'Add'}</span></button></div>
      <button class="rp-ck ag${st.err && !st.agree ? ' err' : ''}" role="checkbox" aria-checked="${!!st.agree}" ${a}="eb_agree"><i class="${st.agree ? 'on' : ''}">${I.check}</i><span><b>I agree not to resell my ticket outside webook</b>, and acknowledge that doing so may result in ticket cancellation, account suspension, and no refund.</span></button><p class="eb-sr" role="alert">${st.err && !st.agree ? 'Tick the box to agree before you pay.' : ''}</p>
      ${m === 'apple' ? EBUY.applePay(o, 'eb_pay') : `<button class="spk-cta rp-go" ${a}="eb_pay">Pay ${o.sar(roll(b.pay))}</button>`}</div>
      <p class="rp-legal">By continuing, you agree to the <button ${toast('Terms and conditions open here')}>Terms and conditions</button> and <button ${toast('Privacy policy opens here')}>Privacy policy</button></p></section>`;
  return `<div class="ebk eb-ds3 rp ${o.scroll}" data-t0="${st.t0}"><div class="rp-head">${EBUY.hdr(st, ev, a, o)}</div>${sum}<div class="rp-main">${tip}${save}${pay}${price}</div><div class="rp-pro"><button data-rpdown>Proceed to pay${I.dbl}</button></div></div>`;
}

// ---------- the card form (sample cards only: nothing is sent or saved) ----------
const ok = (k, v) => (k === 'no' ? v.replace(/\D/g, '').length >= 15 : k === 'exp' ? /^(0[1-9]|1[0-2])\/\d\d$/.test(v) : k === 'cvv' ? /^\d{3,4}$/.test(v) : v.trim().length > 1);
const fmt = (k, v) => { const d = v.replace(/\D/g, ''); return k === 'no' ? d.slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ') : k === 'exp' ? (d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2, 4) : d) : k === 'cvv' ? d.slice(0, 4) : v; };
let cur = null, CX = null;   // the state on screen, for typing without a redraw; CX: what html() was called with, for patch()
document.addEventListener('input', e => { const f = e.target.closest && e.target.closest('input[data-rp]'); if (!f || !cur) return; const k = f.dataset.rp, v = fmt(k, f.value); if (v !== f.value) f.value = v; read(cur).card[k] = v; if (ok(k, v)) { f.closest('.rp-f').classList.remove('err'); f.removeAttribute('aria-invalid'); }
  const p = read(cur); if (p.cerr && Object.keys(p.card).every(x => ok(x, p.card[x]))) { p.cerr = false; patch(); } });

// Pay was tapped: true when the order can be paid; else what is missing is marked and brought into view
function ready(st) {
  const p = read(st), m = st.method || 'apple'; p.cerr = m !== 'apple' && Object.keys(p.card).some(k => !ok(k, p.card[k])); st.err = !st.agree;
  if (p.cerr) go = '.rp-x.open .rp-form'; return !p.cerr && !st.err;
}

function act(el, st) {
  const k = el.dataset.p.slice(3), p = read(st); p.tip = false;
  if (k === 'pay') p.cerr = false;
  if (k === 'sum' || k === 'wal' || k === 'pay' || k === 'price' || k === 'save') p[k] = !p[k];
  else if (k === 'fill') { p.card = { no: '4242 4242 4242 4242', exp: '12/28', cvv: '123', name: 'Test card' }; p.cerr = false; }   // a payment provider's published test number
  else if (k === 'map') { st.step = 1; Object.assign(st.m, { view: 'map', secs: [el.dataset.v], sheet: null, leg: false }); return 'top'; }
  return 'draw';
}

// ---------- after each draw: the header's height for the booking card that stays under it, the scroll place, Proceed to pay ----------
let go = '', Y = 0, had = false;   // had: the page was already on screen, so a redraw plays no entrance
const scale = r => r.getBoundingClientRect().height / r.offsetHeight || 1;   // the desktop phone frame may be drawn smaller
const bring = (r, e) => { const y = r.scrollTop + (e.getBoundingClientRect().top - r.getBoundingClientRect().top) / scale(r) - r.querySelector('.rp-head').offsetHeight - 4; r.scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
const far = r => r.classList.toggle('far', r.querySelector('.rp-tot').getBoundingClientRect().bottom > r.getBoundingClientRect().bottom - 92 * scale(r));   // with every payment method, until the total is in full view above it
new MutationObserver(() => { const r = document.querySelector('.rp:not([data-m])'); if (!r) { if (!document.querySelector('.rp')) { Y = 0; had = false; } return; }
  r.dataset.m = 1; if (!had) r.classList.add('in'); had = true; r.style.setProperty('--rp-h', r.querySelector('.rp-head').offsetHeight + 'px'); if (Y) r.scrollTop = Y; r.addEventListener('scroll', () => { Y = r.scrollTop; far(r); }, { passive: true }); far(r); new ResizeObserver(() => far(r)).observe(r.querySelector('.rp-main'));
  if (go) { const e = r.querySelector(go); go = ''; if (e) bring(r, e); } }).observe(document.documentElement, { childList: true, subtree: true });

document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-rpdown]')) { const r = document.querySelector('.rp'); bring(r, r.querySelector('.rp-pay')); } });

// ---------- update in place ----------
const LOCAL = /^(rp_(sum|wal|pay|price|save|fill)|eb_(credits|ehsan|agree|method))$/;
function sync(a, b) {   // make element a the same as b, keeping a
  if (a.tagName !== b.tagName) { a.replaceWith(b); return; }
  if (a.tagName === 'svg') { if (a.innerHTML !== b.innerHTML) a.replaceWith(b); return; }
  [...a.attributes].forEach(x => { if (!b.hasAttribute(x.name)) a.removeAttribute(x.name); });
  [...b.attributes].forEach(x => { if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value); });
  if (a.tagName === 'INPUT') { const v = b.getAttribute('value') || ''; if (a.value !== v) a.value = v; return; }
  if (a.classList.contains('rp-roll')) { if (a.textContent !== b.textContent) { a.replaceChildren(...b.childNodes); a.classList.add('go'); } return; }
  // a part that is closing keeps what it showed until it is closed
  if (a.classList.contains('rp-x') && !b.classList.contains('open') && !b.firstElementChild.childNodes.length) return;
  const A = [...a.childNodes], B = [...b.childNodes];
  B.forEach((n, i) => { const o = A[i]; if (!o) a.appendChild(n); else if (o.nodeType !== n.nodeType) o.replaceWith(n); else if (n.nodeType === 1) sync(o, n); else if (o.data !== n.data) o.data = n.data; });
  A.slice(B.length).forEach(n => n.remove());
}
function patch() { const r = document.querySelector('.rp'); if (!r || !CX) return; const t = document.createElement('template'); t.innerHTML = html(...CX); const n = t.content.firstElementChild;
  [...r.children].forEach((c, i) => { if (!c.classList.contains('rp-head')) sync(c, n.children[i]); }); far(r); }
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const shake = e => { if (e && !calm()) e.animate([0, -7, 6, -4, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380, easing: 'ease-out' }); };
const hearts = b => { if (calm()) return; const h = document.createElement('span'); h.className = 'rp-hearts'; h.setAttribute('aria-hidden', 'true'); h.innerHTML = Array.from({ length: 7 }, (_, i) => `<i style="--x:${(i - 3) * 13}px;--y:${-26 - (i * 17 % 23)}px;--d:${i * 45}ms"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.300a4.300 4.300 0 0 1 7.500 2.500C19.500 15.400 12 20 12 20Z"/></svg></i>`).join(''); b.appendChild(h); setTimeout(() => h.remove(), 1500); };
document.addEventListener('click', e => { const r = e.target.closest && e.target.closest('.rp'); if (!r || !CX) return; const b = e.target.closest('[data-act],[data-a]'); if (!b || !r.contains(b)) return;
  const st = CX[0], k = b.dataset.act || b.dataset.a, name = k === 'eb_p' ? b.dataset.p : k;
  if (name === 'eb_pay') { if (ready(st)) return; }   // complete: the design takes over
  else if (LOCAL.test(name)) EBUY.act(k, b, st); else return;
  e.preventDefault(); e.stopImmediatePropagation(); patch();
  if (name === 'eb_ehsan' && st.ehsan) hearts(r.querySelector('.rp-add'));
  if (name === 'eb_pay') { r.querySelectorAll('.rp-f.err').forEach(shake); if (st.err) shake(r.querySelector('.rp-ck.ag')); if (go) { const f = r.querySelector(go); go = ''; if (f) bring(r, f); } } }, true);

window.RPAY = { html: (st, ev, o) => { cur = st; CX = [st, ev, o]; return html(st, ev, o); }, act, ready, bill };
})();
