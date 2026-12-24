/* WBK Wallet prototype (KSA Wallet, Figma file NS8Z1nem427keqJOfW1fCv, node 13134:315174).
   Own file: loaded last (after upgrades.js). Adds screens w*, sheets w*, a "Wallet" entry in the Flow dropdown,
   and its own flow groups. Does not change other areas: the only touch point is the WBK wallet section on the Profile
   page, replacing the "webook wallet" row (by wrapping SCREENS.profile, app.js is not edited).
   Flow: Profile > SAR wallet > Withdraw form > Review > Verify code > Submitted > Transaction details. Mock data only. */
(function () {
'use strict';
const WSCR = ['wwal', 'wwd', 'wrev', 'wotp', 'wdone', 'wpay', 'wcard', 'waok', 'wcash'];
const WSHEET = ['wwallets', 'whow', 'wbanks', 'wtxn', 'wwhat', 'whdet', 'whall', 'waddm', 'wfail', 'wfeed'];
const SAMPLE_IBAN = 'SA0380000000608010167519';   // a valid 24-character Saudi IBAN (mod 97 check passes)
const BANKS_SA = ['Al Rajhi Bank', 'Saudi National Bank', 'Riyad Bank', 'Alawwal Bank', 'Banque Saudi Fransi', 'Arab National Bank', 'Alinma Bank', 'Bank AlBilad', 'Bank AlJazira', 'Saudi Investment Bank'].map(n => ({ n }));
const BANKS_MA = [['Attijariwafa Bank', 18], ['Bank of Africa', 18], ['Banque Centrale Populaire', 18], ['CIH Bank', 0], ['Crédit Agricole du Maroc', 18], ['BMCI Bank', 18], ['Société Générale Marocaine de Banques', 18], ['Al Barid Bank', 18]].map(([n, fee]) => ({ n, fee }));
// Wallet per currency (Figma "KSA Wallet" is the SAR one; the MAD wallet follows the same structure, with Moroccan banks and their fees from the Figma bank list)
const CUR = {
  SAR: { code: 'SAR', name: 'SAR wallet', min: 50, prefix: 'SA', len: 24, banks: BANKS_SA, sample: SAMPLE_IBAN, nat: 'Saudi', bankHint: 'Only available for Saudi Arabia banks', note: 'Requires a Saudi bank account', nafath: true, q2: 100 },
  MAD: { code: 'MAD', name: 'MAD wallet', min: 100, prefix: 'MA', len: 28, banks: BANKS_MA, sample: 'MA64011519000001205000534921', nat: 'Moroccan', bankHint: 'Only available for Moroccan banks', note: 'Requires a Moroccan bank account', nafath: false, q2: 500 },
};
const cc = () => CUR[(typeof W !== 'undefined' && W.cur) || 'SAR'];
const MIN = () => cc().min;
const feeOf = () => { const b = cc().banks.find(x => x.n === W.bank); return b && b.fee ? b.fee : 0; };
const TX0 = (k = 1) => [
  { id: 1, t: 'Auction security deposit transaction', d: '06 November 2025 11:15', v: -1100 * k, ref: 'AUC-48213-0611', st: 'Completed' },
  { id: 2, t: 'Auction security deposit refund', d: '06 November 2025 11:15', v: 300 * k, ref: 'AUC-48213-0612', st: 'Completed' },
  { id: 3, t: 'Auction security deposit refund', d: '06 November 2025 11:15', v: 300 * k, ref: 'AUC-48213-0613', st: 'Completed' },
];
// History reconciles with the wallet: all rows add up to the total (3,210); resale earnings and refunds not yet withdrawn add up to what is withdrawable (210.75)
const HIST0 = () => SC.bal === 'low' ? [
  { id: 21, day: 'Today', time: '10:37 PM', t: 'Resell earnings', v: 30, note: 'Available for withdrawal 48h after the event, if it isn’t cancelled or postponed.', act: 'd' },
  { id: 22, day: 'Yesterday', time: '10:37 PM', t: 'Add Money', v: 500, note: 'Added to your wallet.', act: 'd' },
] : [
  { id: 11, day: 'Today', time: '10:37 PM', t: 'Auction deposits refund', v: 1100, note: 'Refunded due to auction loss, available for use or withdrawal.', act: 'w' },
  { id: 12, day: 'Today', time: '10:37 PM', t: 'Auction deposits', v: -1100, lock: 1, note: 'Temporarily locked as you’re the highest bidder. It’ll be released 3 days after the auction ends if you’re outbid or don’t win.', act: 'd' },
  { id: 13, day: 'Today', time: '10:37 PM', t: 'Resell earnings', v: 510.75, note: 'Available for withdrawal 48h after the event, if it isn’t cancelled or postponed.', act: 'd' },
  { id: 14, day: 'Today', time: '10:37 PM', t: 'Withdraw (Bank transfer)', v: -300, pend: 1, note: 'It may take up to 13 business days to reach your bank. We’ll notify you when it’s completed.', act: 'd' },
  { id: 15, day: 'Today', time: '10:37 PM', t: 'Wallet refund', v: 300, note: 'Refunded due to cancellation of the event “Fawerha”, available for use or withdrawal.', act: 'd' },
  { id: 16, day: 'Today', time: '10:37 PM', t: 'Withdraw (Same payment method)', v: -300, note: 'Sent back to the payment method you used to add money.', act: 'd' },
  { id: 17, day: 'Yesterday', time: '10:37 PM', t: 'Add Money', v: 500, note: 'Added to your wallet.', act: 'd' },
  { id: 18, day: 'Yesterday', time: '10:37 PM', t: 'Wallet Payment', v: -200, note: 'Paid for a booking with your wallet.', act: 'd' },
  { id: 19, day: 'Monday 28, July', time: '10:37 PM', t: 'Add Money', v: 2000, note: 'Added to your wallet.', act: 'd' },
  { id: 20, day: 'Monday 28, July', time: '10:37 PM', t: 'Ticket protection payout', v: 499.25, note: 'Paid out for a protected ticket. Stays in your wallet.', act: 'd' },
  { id: 23, day: 'Sunday 20, July', time: '10:37 PM', t: 'Add Money', v: 200, note: 'Added to your wallet.', act: 'd' },
];
const SC = { hist: 'on', bal: 'ok', active: 'yes', nafath: 'yes', tint: 'auto' };   // sidebar scenario switches
const HIST_MAD = () => SC.bal === 'low' ? [
  { id: 41, day: 'Today', time: '10:37 PM', t: 'Resell earnings', v: 40, note: 'Available for withdrawal 48h after the event, if it isn’t cancelled or postponed.', act: 'd' },
  { id: 42, day: 'Yesterday', time: '10:37 PM', t: 'Add Money', v: 760, note: 'Added to your wallet.', act: 'd' },
] : [
  { id: 31, day: 'Today', time: '10:37 PM', t: 'Resell earnings', v: 4500, note: 'Available for withdrawal 48h after the event, if it isn’t cancelled or postponed.', act: 'd' },
  { id: 32, day: 'Today', time: '10:37 PM', t: 'Withdraw (Bank transfer)', v: -500, pend: 1, note: 'It may take up to 13 business days to reach your bank. We’ll notify you when it’s completed.', act: 'd' },
  { id: 33, day: 'Today', time: '10:37 PM', t: 'Wallet refund', v: 800, note: 'Refunded due to cancellation of the event, available for use or withdrawal.', act: 'd' },
  { id: 34, day: 'Today', time: '10:37 PM', t: 'Withdraw (Same payment method)', v: -800, note: 'Sent back to the payment method you used to add money.', act: 'd' },
  { id: 35, day: 'Yesterday', time: '10:37 PM', t: 'Add Money', v: 6000, note: 'Added to your wallet.', act: 'd' },
  { id: 36, day: 'Yesterday', time: '10:37 PM', t: 'Wallet Payment', v: -400, note: 'Paid for a booking with your wallet.', act: 'd' },
  { id: 37, day: 'Monday 28, July', time: '10:37 PM', t: 'Add Money', v: 10400, note: 'Added to your wallet.', act: 'd' },
];
const walletData = c => {
  const low = SC.bal === 'low';
  if (c === 'MAD') return { total: low ? 800 : 20000, avail: low ? 40 : 4000, hist: HIST_MAD(), tx: TX0(10) };
  return { total: low ? 530 : 3210, avail: low ? 30 : 210.75, hist: HIST0(), tx: TX0() };
};
const fresh0 = () => Object.assign({ cur: 'SAR', stash: { MAD: walletData('MAD') }, hopen: null, hdet: null, amt: '', bank: '', iban: '', name: '', tried: false, otp: '', sec: 58, open: null, last: null, q: '', apm: 'apple', aamt: '', cname: '', cnum: '', cexp: '', ccvv: '', atried: false, ahide: false, alast: null, acode: '', adl: 0 }, walletData('SAR'));
let W = fresh0();
const balOf = c => (W.cur === c ? W.total : W.stash[c].total), availOf = c => (W.cur === c ? W.avail : W.stash[c].avail);
function setCur(c) {
  if (W.cur === c) return;
  W.stash[W.cur] = { total: W.total, avail: W.avail, hist: W.hist, tx: W.tx };
  const n = W.stash[c]; W.cur = c; Object.assign(W, n);
  W.amt = ''; W.bank = ''; W.iban = ''; W.name = ''; W.tried = false; W.open = null; W.hopen = null; W.last = null; W.aamt = ''; W.apm = 'apple';
}
const fm = n => Number(n).toLocaleString('en', { maximumFractionDigits: 2 });
// money: SAR keeps the riyal icon; MAD is written as text. The sign (if any) goes in front.
const wmoney = (str, px = 12, c) => { c = c || W.cur || 'SAR'; if (c !== 'MAD') return sarn(str, px); const m = String(str).match(/^([+-]?)(.*)$/); return '<span class="w-mad">' + m[1] + 'MAD ' + m[2] + '</span>'; };
const wsar = (n, px = 12, c) => wmoney(fm(n), px, c);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SV = (d, w = 20) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I_COPY = SV('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.500 4H15"/>', 16);
const I_PASTE = SV('<rect x="5" y="4" width="14" height="17" rx="2.500"/><path d="M9 4.500h6M9 2.500h6v4H9z"/>', 20);
const I_SHARE = SV('<path d="M12 15V3m0 0L7.500 7.500M12 3l4.500 4.500"/><path d="M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>', 20);
const I_HELP = SV('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.6.3-1 .8-1 1.500"/><path d="M12 17h.01"/>', 20);
const I_STAR = SV('<path d="m12 3 2.700 5.600 6.100.8-4.500 4.300 1.100 6.100L12 16.800 6.600 19.800l1.100-6.100L3.200 9.400l6.100-.8z"/>', 14);
// Round flag images exported from the Figma Wallet file
const FLAG_SA = `<img class="w-flag" src="assets/flag-sa.png" alt="" draggable="false">`;
const FLAG_MA = `<img class="w-flag w-flag-r" src="assets/flag-ma.svg" alt="" draggable="false">`;
const flag = FLAG_SA;
const curFlag = c => ((c || (W && W.cur) || 'SAR') === 'MAD' ? FLAG_MA : FLAG_SA);

// ---------- validation ----------
const ARABIC = /[^\x00-\x7F]/;
const mod97 = s => { let r = 0; for (const c of s) r = (r * 10 + +c) % 97; return r; };
function ibanOk(v) { const t = (v.slice(4) + v.slice(0, 4)).replace(/[A-Z]/g, c => c.charCodeAt(0) - 55); return /^\d+$/.test(t) && mod97(t) === 1; }
const ibanClean = () => W.iban.replace(/\s+/g, '').toUpperCase();
function amtErr() {
  if (!W.amt) return W.tried ? 'Enter the amount you want to withdraw' : '';
  const a = parseFloat(W.amt);
  if (!(a > 0)) return 'Enter a valid amount';
  if (a < MIN()) return 'Minimum claim amount is ' + cc().code + ' ' + MIN();
  if (a > W.avail) return 'You can withdraw up to ' + cc().code + ' ' + fm(W.avail);
  return '';
}
function ibanErr() {
  const v = ibanClean(), c = cc();
  if (!v) return W.tried && W.bank ? 'Enter your IBAN' : '';
  if (ARABIC.test(v)) return 'Arabic characters are not supported in this field. Please use English characters only.';
  if (!v.startsWith(c.prefix)) return 'This is not a ' + c.nat + ' IBAN. ' + c.nat + ' IBANs start with ‘' + c.prefix + '’';
  if (v.length !== c.len) return c.prefix + ' IBANs must be ' + c.len + ' characters';
  if (!ibanOk(v)) return 'The IBAN you entered is invalid.';
  return '';
}
function nameErr() {
  const v = W.name.trim();
  if (!v) return W.tried ? 'Please enter your beneficiary name to continue.' : '';
  if (/[^A-Za-z .'’-]/.test(v)) return 'Arabic characters are not supported in this field. Please use English characters only.';
  return '';
}
const bankErr = () => (W.tried && !W.bank ? 'Choose the bank of the account' : '');
const formOk = () => !amtErr() && !!W.amt && !!W.bank && !ibanErr() && !!ibanClean() && !nameErr() && !!W.name.trim();

// ---------- navigation ----------
function wgo(screen, sheet) {
  const prev = S.screen;
  S.screen = screen; S.sheet = sheet || null; draw();
  if (screen === 'wotp') setTimeout(() => { const i = document.getElementById('wOtpIn'); if (i) i.focus(); }, 60);
}
const toastW = (a, b, c) => toast(a, b, c);

// ---------- pieces ----------
const arow = (ico, t, act, extra = '') => `<button class="arow w-arow" data-act="${act || 'tabtoast'}" ${act ? '' : `data-m="${t} is not part of this prototype"`} ${extra}><span class="ai">${ico}</span><span class="at"><b>${t}</b></span>${ic('chevR', 16)}</button>`;
const terms = () => '<p class="w-terms">By continuing, you agree to the <button class="w-link" data-act="tabtoast" data-m="Terms and conditions">terms and conditions</button></p>';
function field(id, label, value, { err = '', hint = '', trail = '', dis = false, attrs = '' } = {}) {
  return `<div class="w-fw"><label class="w-f${err ? ' err' : ''}${dis ? ' dis' : ''}" data-f="${id}"><input id="w_${id}" data-w="${id}" value="${esc(value)}" placeholder=" " autocomplete="off" autocapitalize="off" spellcheck="false" ${dis ? 'disabled' : ''} ${attrs}><span class="w-l">${label}</span>${trail}</label><p class="w-m${err ? ' err' : ''}" data-m="${id}">${esc(err || hint)}</p></div>`;
}

// ---------- screens ----------
SCREENS.wwal = function () {
  const row = t => {
    const open = W.open === t.id, pos = t.v > 0;
    return `<div class="w-tx${open ? ' open' : ''}"><button class="w-txb" data-act="w_tx" data-i="${t.id}" aria-expanded="${open}"><span class="w-tt"><b>${t.t}${t.pend ? '<i class="w-tclk">' + I_CLOCK + '</i>' : ''}</b><small>${t.d}</small></span><span class="w-ta ${pos ? 'pos' : 'neg'}">${wmoney((pos ? '' : '-') + fm(Math.abs(t.v)), 12)}</span>${ic('chevD', 16)}</button>
      ${open ? `<div class="w-txd"><div><small>Reference number</small><b>${t.ref}</b></div><div><small>Status</small><b>${t.st}</b></div>${t.pend ? `<p class="w-pn">${t.note}</p><button class="btn sec w-pb2" data-act="w_cashview">Transaction details</button>` : ''}</div>` : ''}</div>`;
  };
  const title = `<button class="w-wsel" data-act="w_wallets" aria-label="Choose wallet">${curFlag()}<span>${cc().code} Wallet</span>${ic('chevD', 16)}</button>`;
  return `${hdr({ lead: 'back', title, trailHtml: bi('info', 'w_how') })}
  <div class="body w-wal" style="padding-bottom:40px">
    <div class="w-top">
      <small class="w-k">Total balance</small>
      <div class="w-big">${wsar(W.total, 32)}</div>
      <div class="w-av"><span class="w-avn">${wsar(W.avail, 14)}</span><span>Available for withdrawal</span></div>
      <span class="w-tag">${cc().note}</span>
      <div class="btn-row w-acts"><button class="btn" data-act="w_add">${ic('plus', 20)}Add Money</button><button class="btn sec" data-act="w_wd">Withdraw</button></div>
    </div>
    <div class="w-txs">${W.tx.map(row).join('')}</div>
  </div>`;
};

SCREENS.wwd = function () {
  const a = parseFloat(W.amt) || 0;
  const bankField = `<div class="w-fw"><button class="w-f w-sel${bankErr() ? ' err' : ''}${W.bank ? ' has' : ''}" data-act="w_banks" aria-label="Bank"><span class="w-l">${W.bank ? 'Bank' : ''}</span><span class="w-v">${W.bank || 'Bank'}</span>${ic('chevD', 20)}</button><p class="w-m${bankErr() ? ' err' : ''}" data-m="bank">${bankErr() || cc().bankHint}</p></div>`;
  const paste = `<button class="w-ibtn" data-act="w_paste" ${W.bank ? '' : 'disabled'} aria-label="Paste IBAN">${I_PASTE}</button>`;
  const full = `<button class="btn sm w-full" data-act="w_full">Full amount</button>`;
  return `${hdr({ lead: 'back', title: 'Withdraw' })}
  <div class="body w-form" style="padding-bottom:190px">
    <div class="w-sum"><small>Withdrawal amount</small><b id="wSum">${fm(a)} ${cc().code}</b></div>
    ${field('amt', 'Amount', W.amt, { err: amtErr(), hint: 'Minimum claim amount is ' + cc().code + ' ' + MIN(), trail: full, attrs: 'inputmode="decimal" enterkeyhint="next"' })}
    ${bankField}
    ${field('iban', 'IBAN', W.iban, { err: ibanErr(), dis: !W.bank, trail: paste, attrs: 'placeholder="' + cc().prefix + '0'.repeat(cc().len - 2) + '" autocapitalize="characters"' })}
    ${field('name', 'Beneficiary name (English only)', W.name, { err: nameErr(), hint: 'Your beneficiary name as it appears on the bank account', attrs: 'enterkeyhint="done"' })}
  </div>
  <div class="dock w-dock">${terms()}<button class="btn" data-act="w_next">Next</button></div>`;
};

const reviewRows = () => {
  const a = parseFloat(W.amt) || 0;
  const f = feeOf();
  return [['Bank', W.bank], ['IBAN', ibanClean()], ['Beneficiary name', W.name.trim()], ['Amount requested', wsar(a, 12)], ['Fees', f ? wsar(f, 12) : 'Free'], ['You will receive', wsar(Math.max(0, a - f), 12)]];
};
const rows = list => `<div class="w-card">${list.map(([k, v, cp]) => `<div class="w-r"><div><b>${k}</b><small>${v}</small></div>${cp ? `<button class="w-cp" data-act="w_copy" data-m="${k} copied" aria-label="Copy ${k}">${I_COPY}</button>` : ''}</div>`).join('')}</div>`;

SCREENS.wrev = function () {
  return `${hdr({ lead: 'back', title: 'Withdraw money' })}
  <div class="body w-form" style="padding-bottom:200px">
    <div class="w-h"><h1>Review transaction details</h1><p>Please ensure that all information is accurate before submitting your request</p></div>
    ${rows(reviewRows())}
    <p class="w-note">Please be advised that the processing of your transaction may take up to 14 working days to be reflected in your bank account. We will keep you updated on the status of your transaction</p>
  </div>
  <div class="dock w-dock">${terms()}<button class="btn cta" data-act="w_submit">Submit your request</button></div>`;
};

SCREENS.wotp = function () {
  const v = W.otp.padEnd(4, ' ').split('');
  const timer = W.sec > 0 ? `<span class="w-rs">Resend it <b id="wSec">${'00:' + String(W.sec).padStart(2, '0')}</b></span>` : `<button class="w-link w-rs" data-act="w_resend">Resend code</button>`;
  return `${hdr({ lead: 'back', title: 'Withdraw money' })}
  <div class="body w-form" style="padding-bottom:190px">
    <div class="w-h"><h1>Verify your request</h1><p>Enter the 4-digit code to confirm your withdrawal request</p></div>
    <div class="w-otp"><small class="w-k">4-digit code</small>
      <label class="w-boxes" for="wOtpIn">${v.map((c, i) => `<span class="w-box${c.trim() ? ' on' : ''}${i === W.otp.length ? ' cur' : ''}">${c.trim() || '<i></i>'}</span>`).join('')}<input id="wOtpIn" data-w="otp" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="one-time-code" value="${W.otp}" aria-label="4-digit code"></label>
      <div class="w-rsw">${timer}</div></div>
  </div>
  <div class="dock w-dock">${terms()}<button class="btn" id="wVerify" data-act="w_verify" ${W.otp.length === 4 ? '' : 'disabled'}>Verify</button></div>`;
};

SCREENS.wdone = function () {
  const a = W.last ? W.last.amt : cc().min;
  return `${hdr({ lead: 'close', trailHtml: `<button class="bi" data-act="tabtoast" data-m="Help" aria-label="Help">${I_HELP}</button>` })}
  <div class="body w-done"><div class="w-dc">
    <span class="w-ok">${ic('check', 32)}</span>
    <h1>Transfer request submitted</h1>
    <p class="w-dam">Amount requested ${wsar(a, 14)}</p>
    <div class="w-prog" aria-label="Step 1 of 3 done"><i class="w-p1">${ic('check', 12)}</i><span class="w-pb on"></span><i class="w-p2"></i><span class="w-pb"></span><i class="w-p3">${I_STAR}</i></div>
  </div></div>
  <div class="dock w-dock"><button class="btn sec" data-act="w_account">Back to your account</button><button class="btn" data-act="w_details">Transaction details</button></div>`;
};

// ---------- sheets ----------
const sh = (title, body, dock) => `<div class="drawer pri how w-sheet"><div class="dh"><div class="h22">${title}</div>${bi('close', 'sheetx')}</div><div class="db">${body}</div>${dock ? `<div class="fdock">${dock}</div>` : ''}</div>`;
SHEETS.wwallets = function () {
  const r = (c, on) => `<button class="w-wr${on ? ' on' : ''}" data-act="w_pickwal" data-cur="${c}">${curFlag(c)}<span class="w-wt"><b>${CUR[c].name}</b><small>Withdrawable ${wsar(availOf(c), 12, c)}</small></span><span class="w-wb">${wsar(balOf(c), 16, c)}</span></button>`;
  return sh('Wallets', `<div class="w-wl">${r('SAR', W.cur === 'SAR')}${r('MAD', W.cur === 'MAD')}</div>`);
};
SHEETS.whow = function () {
  const it = (i, t, d) => `<div class="w-hi"><span class="w2-ti">${i}</span><span class="w-hx"><b>${t}</b><small>${d}</small></span></div>`;
  return sh('How your wallet works', `<p class="w-hp">Learn how to add, use, and manage your wallet balance.</p><div class="w-hl">${it(ic('wallet', 20), 'Pay with your wallet', 'Each wallet is country-specific and can only be used for eligible bookings in that country.')}${it(ic('cash', 20), 'Fund your wallet', 'Top up your wallet &amp; receive refunds, ticket protection payouts, &amp; resell earnings.')}${it(SV('<path d="M12 5v14M12 19l-6-6M12 19l6-6"/>', 20), 'Withdraw resell earnings only', 'Only resell earnings can be withdrawn to a local bank account. Top-ups and refunds stay in your wallet.')}</div>${terms()}`, dockBtn('Got it', 'sheetx'));
};
const bankList = () => cc().banks.filter(b => b.n.toLowerCase().includes(W.q.trim().toLowerCase())).map(b => `<button class="w-bk${b.n === W.bank ? ' on' : ''}" data-act="w_bank" data-b="${esc(b.n)}"><span>${b.n}</span><span class="w-bf">${b.fee === 0 ? '<span class="tag">Free</span>' : b.fee ? '<b>' + wsar(b.fee, 12) + '</b>' : ''}${b.n === W.bank ? ic('check', 20) : ''}</span></button>`).join('') || '<p class="w-empty">No banks match your search</p>';
SHEETS.wbanks = function () {
  return sh('Select bank', `<label class="w-srch">${ic('search', 20)}<input id="wBankQ" data-w="q" value="${esc(W.q)}" placeholder="Search bank" autocomplete="off" aria-label="Search bank"></label><div class="w-bks" id="wBks">${bankList()}</div>`);
};
// "Before you withdraw" sheet: opens when Withdraw is tapped on the wallet; Continue goes to the Withdraw form, the X closes it
SHEETS.wwhat = function () {
  const li = t => `<li>${t}</li>`;
  return sh('Before you withdraw', `<p class="w-wp">You can withdraw your resell earnings and eligible refunds from your wallet. To withdraw, make sure:</p><ul class="w-wul">${li('Your wallet is active')}${li('Your balance meets the minimum withdrawal amount of ' + MIN() + ' ' + cc().code)}${cc().nafath ? li('Your account is verified with Nafath (SAR wallets only)') : ''}</ul>`, dockBtn('Continue', 'w_wdgo'));
};
SHEETS.wtxn = function () {
  const L = W.last || { amt: cc().min, ref: 'HYT-17810846498909', date: '10 June, 12:44 PM', iban: cc().sample, name: 'Ahmed Hashem', bank: cc().banks[0].n };
  return sh('Transaction details', rows([['Amount requested', wsar(L.amt, 12)], ['Type', 'New withdrawal requests'], ['Date &amp; time', L.date], ['Reference number', L.ref, 1], ['Account number', L.iban, 1], ['Sent to', L.name], ['IBAN', L.iban], ['Bank', L.bank]]), `<button class="btn sec" data-act="tabtoast" data-m="Share">${I_SHARE}Share</button>`);
};
Object.assign(window, { SCREENS, SHEETS });

// ---------- Profile: the "webook wallet" row becomes the WBK wallet section (SAR / MAD tiles, as in Figma) ----------
const _profile = SCREENS.profile;
SCREENS.profile = function () {
  const h = _profile.apply(this, arguments);
  const tile = (cur, bal, act, fl) => `<button class="w-tile" data-act="${act}" data-cur="${cur}"><span class="w-tf">${fl}</span><span class="w-tl">${cur} Balance</span><b class="w-tb">${wsar(bal, 22, cur)}</b></button>`;
  const sec = `<div class="w-psec"><div class="h22" style="font-size:30px;line-height:34px">WBK wallet</div><div class="w-tiles">${tile('SAR', balOf('SAR'), 'w_wallet_from_profile', FLAG_SA)}${tile('MAD', balOf('MAD'), 'w_wallet_from_profile', FLAG_MA)}</div></div>`;
  return h.replace(/<button class="arow"[^>]*>(?:(?!<\/button>)[\s\S])*?webook wallet[\s\S]*?<\/button>/, sec);
};

// ---------- Wallet v2: redesigned version of the same flow (same state, validation and actions; new layout) ----------
// Ideas: one clear hero number (what you can withdraw), a split bar for the rest, a 3-step progress bar through the withdraw flow,
// the amount as the big input with quick amounts, an eligibility checklist instead of plain bullets, a timeline after submitting.
let V2 = false;
const v2on = () => V2 && document.body.dataset.flow === 'wallet';
const I_IN = SV('<path d="M17 7 7 17M7 17h8M7 17V9"/>', 18), I_OUT = SV('<path d="M7 17 17 7M17 7H9M17 7v8"/>', 18);
const stepsBar = n => `<div class="w2-steps" aria-label="Step ${n} of 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
const withSteps = (orig, n) => function () { const h = orig.apply(this, arguments); return v2on() ? h.replace('<div class="body', stepsBar(n) + '<div class="body') : h; };
const _w1 = { wwal: SCREENS.wwal, wwd: SCREENS.wwd, wrev: SCREENS.wrev, wotp: SCREENS.wotp, wdone: SCREENS.wdone, profile: SCREENS.profile, wwhat: SHEETS.wwhat, wtxn: SHEETS.wtxn };
// History (from the Figma "Access wallet from profile" section): grouped by day, tap a row for what it means
const I_LOCK = SV('<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 14);
const I_CLOCK = SV('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>', 14);
const I_RECEIPT = SV('<path d="M6 3h12v18l-2.500-1.500L13 21l-2.500-1.500L8 21l-2-1.500z"/><path d="M9.500 8h5M9.500 12h5"/>', 40);
// the lock / clock mark stays glued to the last word of the title, so it never ends up alone on its own line
function titleHtml(t) {
  const mark = (t.lock ? `<i class="w2-hi" aria-label="Locked">${I_LOCK}</i>` : '') + (t.pend ? `<i class="w2-hi" aria-label="Pending">${I_CLOCK}</i>` : '');
  if (!mark) return t.t;
  const w = t.t.split(' '), last = w.pop();
  return (w.length ? w.join(' ') + ' ' : '') + '<span class="w2-nw">' + last + mark + '</span>';
}
function historyHtml(list = W.hist.slice(0, 4)) {
  if (SC.hist === 'empty' || !W.hist.length) return `<div class="w2-empty">${I_RECEIPT}<b>No transactions yet</b><p>Add money to your wallet now, your transactions will be displayed here.</p></div>`;
  let day = '';
  return '<div class="w2-hist">' + list.map(t => {
    const open = W.hopen === t.id, pos = t.v > 0, head = t.day !== day ? `<h3 class="w2-hd">${t.day}</h3>` : ''; day = t.day;
    const btn = t.act === 'w' ? `<button class="btn sec w2-hb" data-act="w_wd">Withdraw now</button>` : `<button class="btn sec w2-hb" data-act="w_hdet" data-i="${t.id}">Transaction details</button>`;
    return `${head}<div class="w2-hr${open ? ' open' : ''}"><button class="w2-hrb" data-act="w_hx" data-i="${t.id}" aria-expanded="${open}"><span class="w2-ti ${pos ? 'pos' : 'neg'}">${pos ? I_IN : I_OUT}${t.lock ? `<i class="w2-tb" aria-label="Locked">${I_LOCK}</i>` : t.pend ? `<i class="w2-tb pend" aria-label="Pending">${I_CLOCK}</i>` : ''}</span><span class="w-tt"><b>${t.t}</b><small>${t.time}</small></span><span class="w-ta ${pos ? 'pos' : 'neg'}">${wmoney((pos ? '+' : '-') + fm(Math.abs(t.v)), 14)}</span><span class="w2-hc">${ic('chevD', 16)}</span></button>${open ? `<div class="w2-hx"><p>${t.note}</p>${btn}</div>` : ''}</div>`;
  }).join('') + '</div>';
}
// Concept list: what the total balance is made of. Withdrawable = resale earnings + eligible refunds; the rest stays in the wallet.
const I_B_RESALE = SV('<path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="m17 1 4 4-4 4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/><path d="m7 23-4-4 4-4"/>', 20);
const I_B_REFUND = SV('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', 20);
const I_B_TOPUP = SV('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M12 13v4M10 15h4"/>', 20);
const I_B_SHIELD = SV('<path d="M12 3 5 6v5c0 4.500 3 7.800 7 9 4-1.200 7-4.500 7-9V6z"/><path d="m9 12 2 2 4-4"/>', 20);
function balanceItems() {
  const r2 = n => Math.round(n * 100) / 100, locked = Math.max(0, r2(W.total - W.avail)), sar = W.cur !== 'MAD', topups = sar ? Math.min(2500, locked) : locked, refunds = sar && W.avail >= 60 ? 60 : 0;
  return [
    { ic: I_B_RESALE, t: 'Resell earnings', d: 'Paid 48h after the event', v: r2(W.avail - refunds), can: 1 },
    { ic: I_B_REFUND, t: 'Eligible refunds', d: 'From cancelled or postponed events', v: refunds, can: 1 },
    { ic: I_B_TOPUP, t: 'Top-ups', d: 'Added by you, stays in your wallet', v: topups, can: 0 },
    { ic: I_B_SHIELD, t: 'Ticket protection payouts', d: 'Stays in your wallet', v: r2(locked - topups), can: 0 },
  ].filter(x => x.v > 0);
}
SCREENS.wwal = function () {
  if (!v2on()) return _w1.wwal();
  const locked = Math.max(0, Math.round((W.total - W.avail) * 100) / 100), pct = Math.max(2, Math.min(100, Math.round(W.avail / W.total * 100)));
  const row = t => { const pos = t.v > 0, open = W.open === t.id;
    return `<div class="w2-tx${open ? ' open' : ''}"><button class="w2-txb" data-act="w_tx" data-i="${t.id}" aria-expanded="${open}"><span class="w2-ti ${pos ? 'pos' : 'neg'}">${pos ? I_IN : I_OUT}</span><span class="w-tt"><b>${t.t}</b><small>${t.d}</small></span><span class="w-ta ${pos ? 'pos' : 'neg'}">${sarn((pos ? '+' : '-') + fm(Math.abs(t.v)), 12)}</span></button>${open ? `<div class="w-txd"><div><small>Reference number</small><b>${t.ref}</b></div><div><small>Status</small><b>${t.st}</b></div></div>` : ''}</div>`; };
  const title = `<button class="w-wsel" data-act="w_wallets" aria-label="Choose wallet">${curFlag()}<span>${cc().code} Wallet</span>${ic('chevD', 16)}</button>`;
  return `${hdr({ lead: 'back', title, trailHtml: bi('info', 'w_how') })}
  <div class="body w2-wal" style="padding-bottom:40px">
    <div class="w2-hero w2-glow c-${W.cur === 'MAD' ? 'mad' : 'sar'} t-${SC.tint === 'auto' ? (W.cur === 'MAD' ? 'morocco' : 'saudi') : SC.tint}">
      <div class="w2-cir" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      <small class="w-k">Total balance</small>
      <div class="w2-av">${wsar(W.total, 36)}</div>
      <div class="w2-avchip"><span>Available to withdraw</span><b>${wsar(W.avail, 14)}</b></div>
      <div class="btn-row w2-acts"><button class="btn cta" data-act="w_add">${ic('plus', 20)}Add money</button><button class="btn w2-glass" data-act="w_wd">Withdraw</button></div>
      <p class="w2-info">${ic('info', 16)}<span>${cc().note}</span></p>
    </div>
    <h2 class="w2-h">What’s in your balance</h2>
    <div class="w2-rail pcards" role="list" aria-label="What’s in your balance">${balanceItems().map(x => `<div class="w2-bc" role="listitem"><div class="w2-bch"><span class="w2-ti w2-bic">${x.ic}</span>${x.can ? `<span class="fpill ok">Withdrawable</span>` : '<span class="fpill exp">Wallet only</span>'}</div><b class="w2-bct">${x.t}</b><small>${x.d}</small><b class="w2-bca">${wsar(x.v, 16)}</b></div>`).join('')}</div>
    ${zig()}
    <div class="w2-hh"><h2 class="w2-h">History</h2>${SC.hist !== 'empty' && W.hist.length > 4 ? `<button class="w2-all" data-act="w_hall">See all${ic('chevR', 16)}</button>` : ''}</div>
    ${historyHtml()}
  </div>`;
};
SCREENS.wwd = function () {
  if (!v2on()) return _w1.wwd();
  const bank = `<div class="w-fw"><button class="w-f w-sel${bankErr() ? ' err' : ''}${W.bank ? ' has' : ''}" data-act="w_banks" aria-label="Bank"><span class="w-l">${W.bank ? 'Bank' : ''}</span><span class="w-v">${W.bank || 'Bank'}</span>${ic('chevD', 20)}</button><p class="w-m${bankErr() ? ' err' : ''}" data-m="bank">${bankErr() || cc().bankHint}</p></div>`;
  const paste = `<button class="w-ibtn" data-act="w_paste" ${W.bank ? '' : 'disabled'} aria-label="Paste IBAN">${I_PASTE}</button>`;
  const chip = (t, v) => `<button class="pill w2-chip" data-act="w_set" data-v="${v}">${t}</button>`;
  return `${hdr({ lead: 'back', title: 'Withdraw' })}${stepsBar(1)}
  <div class="body w-form w2-form" style="padding-bottom:190px">
    <div class="w2-amtbox"><small class="w-k">How much do you want to withdraw?</small>
      <label class="w2-amt${amtErr() ? ' err' : ''}" data-f="amt">${W.cur === 'MAD' ? '<span class="w2-cur">MAD</span>' : ic('sar', 28)}<input id="w_amt" data-w="amt" value="${esc(W.amt)}" placeholder="0" inputmode="decimal" enterkeyhint="next" autocomplete="off" aria-label="Amount in ${cc().code}" style="width:${Math.max(1, (W.amt || '').length || 1) * 0.62 + 0.4}em"></label>
      <p class="w-m w2-am${amtErr() ? ' err' : ''}" data-m="amt">${esc(amtErr() || 'Available ' + fm(W.avail) + ' ' + cc().code + ' · minimum ' + MIN() + ' ' + cc().code)}</p>
      <div class="w2-chips">${chip(MIN(), MIN())}${chip(cc().q2, cc().q2)}${chip('Full amount', W.avail)}</div></div>
    <h2 class="w2-h">Send to</h2>
    ${bank}
    ${field('iban', 'IBAN', W.iban, { err: ibanErr(), dis: !W.bank, trail: paste, attrs: 'placeholder="' + cc().prefix + '0'.repeat(cc().len - 2) + '" autocapitalize="characters"' })}
    ${field('name', 'Beneficiary name (English only)', W.name, { err: nameErr(), hint: 'Your beneficiary name as it appears on the bank account', attrs: 'enterkeyhint="done"' })}
  </div>
  <div class="dock w-dock">${terms()}<button class="btn" data-act="w_next">Review request</button></div>`;
};
SCREENS.wrev = function () {
  if (!v2on()) return _w1.wrev();
  const a = parseFloat(W.amt) || 0, f = feeOf();
  return `${hdr({ lead: 'back', title: 'Withdraw' })}${stepsBar(2)}
  <div class="body w-form" style="padding-bottom:200px">
    <div class="w2-rv"><small class="w-k">You will receive</small><div class="w2-av">${wsar(Math.max(0, a - f), 30)}</div><span class="tag w2-free">${f ? 'Fee ' + wsar(f, 12) : 'No fees'}</span></div>
    ${rows([['Beneficiary', W.name.trim()], ['Bank', W.bank], ['IBAN', ibanClean()], ['Processing time', 'Up to 14 working days']])}
    <p class="w-note">We will keep you updated on the status of your request.</p>
  </div>
  <div class="dock w-dock">${terms()}<button class="btn cta" data-act="w_submit">Submit your request</button></div>`;
};
SCREENS.wotp = withSteps(function () { return _w1.wotp().replace('Verify your request', 'Enter your code').replace('Enter the 4-digit code to confirm your withdrawal request', 'Enter the 4-digit code to confirm your withdrawal.'); }, 3);
SCREENS.wdone = function () {
  if (!v2on()) return _w1.wdone();
  const L = W.last || { amt: cc().min, date: '10 June, 12:44 PM' };
  const st = (done, t, d) => `<div class="w2-st${done ? ' done' : ''}"><i>${done ? ic('check', 14) : ''}</i><div><b>${t}</b><small>${d}</small></div></div>`;
  return `${hdr({ lead: 'close', trailHtml: `<button class="bi" data-act="tabtoast" data-m="Help" aria-label="Help">${I_HELP}</button>` })}
  <div class="body w2-done"><div class="w2-dc">
    <span class="w-ok">${ic('check', 32)}</span>
    <h1>Request submitted</h1>
    <p class="w-dam">${wsar(L.amt, 16)} is on its way to your bank account</p>
    <div class="w2-tl">${st(1, 'Request submitted', L.date)}${st(0, 'Processing', 'Up to 14 working days')}${st(0, 'Paid to your bank account', 'We will notify you')}</div>
  </div></div>
  <div class="dock w-dock"><button class="btn sec" data-act="w_account">Back to your account</button><button class="btn" data-act="w_details">Transaction details</button></div>`;
};
// Eligibility check (Redesign): the three criteria are checked one by one, each row goes loader > check or cross
const CHK = { active: false, step: 0, t: null, sig: '' };
function chkRows() {
  const ok = W.avail >= MIN(), act = SC.active === 'yes', naf = SC.nafath === 'yes', c = cc();
  const spec = [
    [act, 'Your wallet is active', act ? c.name : 'Your wallet is inactive'],
    [ok, 'Balance meets the minimum', 'Minimum ' + c.min + ' ' + c.code + ' · you have ' + fm(W.avail) + ' ' + c.code],
  ];
  if (c.nafath) spec.push([naf, 'Verified with Nafath', naf ? 'Your identity is confirmed' : 'Verify your account with Nafath to continue']);
  return spec.map(([good, t, d], i) => {
    const st = CHK.active ? CHK.step : 0;
    if (i < st) return { cls: good ? 'ok' : 'no', icon: good ? ic('check', 14) : ic('close', 14), t, cap: d };
    if (i === st) return { cls: 'load', icon: '<span class="w2-spin"></span>', t, cap: 'Checking…' };
    return { cls: 'wait', icon: '', t, cap: 'Up next' };
  });
}
const chkAll = () => chkRows().every(r => r.cls === 'ok');
function chkPaint() {
  const rows = chkRows(), els = document.querySelectorAll('.w2-ck'); if (els.length !== rows.length) return;
  els.forEach((el, i) => { const r = rows[i]; if (el.dataset.s !== r.cls) { el.dataset.s = r.cls; el.className = 'w2-ck ' + r.cls; el.querySelector('i').innerHTML = r.icon; } el.querySelector('small').textContent = r.cap; });
  const b = document.getElementById('wChk'); if (b) b.disabled = !(CHK.step >= rows.length && chkAll());
}
function chkSync() {
  if (!(v2on() && S.sheet === 'wwhat')) { if (CHK.active) { clearTimeout(CHK.t); CHK.active = false; CHK.step = 0; } return; }
  const sig = [SC.active, SC.nafath, W.avail >= MIN(), W.cur].join();
  if (CHK.active && CHK.sig === sig) return;
  clearTimeout(CHK.t); CHK.active = true; CHK.sig = sig; CHK.step = 0; chkPaint();
  const run = () => { CHK.t = setTimeout(() => { if (!CHK.active) return; CHK.step++; chkPaint(); if (CHK.step < chkRows().length) run(); }, 900); };
  run();
}
const _drawW = draw;
// Redesign wallet page: the header floats over the glow card and gets the shell's progressive blur once the page scrolls
function wHdr() {
  const sc = document.getElementById('screen'); if (!sc) return;
  // leaving the wallet: its header styles must not stay on the next page (Profile showed a solid header over its graphic)
  if (!WSCR.includes(S.screen)) { sc.classList.remove('w-hdrfloat', 'w-hdrsolid'); return; }
  const on = S.screen === 'wwal', body = sc.querySelector('.body'), hdr = sc.querySelector('.hdr');
  sc.classList.toggle('u-blurhdr', on); sc.classList.toggle('w-hdrfloat', on && v2on()); sc.classList.toggle('w-hdrsolid', on && !v2on());
  if (!on) { sc.classList.remove('u-scrolled'); return; }
  if (hdr && !hdr.querySelector('.u-pb')) hdr.insertAdjacentHTML('afterbegin', '<div class="u-pb" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
  // the blur is drawn by the sticky band inside the page, as on the other pages (the one in the header is switched off app-wide)
  if (body && v2on() && !body.querySelector(':scope > .u-band')) body.insertAdjacentHTML('afterbegin', '<div class="u-pb u-band" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
  if (body) { const upd = () => sc.classList.toggle('u-scrolled', body.scrollTop > 4); body.onscroll = upd; upd(); }
}
draw = function () { _drawW.apply(this, arguments); try { chkSync(); } catch (e) { /* ignore */ } try { wHdr(); } catch (e) { /* ignore */ } };
SHEETS.wwhat = function () {
  if (!v2on()) return _w1.wwhat();
  const it = r => `<div class="w2-ck ${r.cls}" data-s="${r.cls}"><i>${r.icon}</i><div><b>${r.t}</b><small>${r.cap}</small></div></div>`;
  const done = CHK.active && CHK.step >= chkRows().length && chkAll();
  return sh('Before you withdraw', `<p class="w-wp">You can withdraw your resell earnings and eligible refunds from your wallet. To withdraw, make sure:</p><div class="w2-cks">${chkRows().map(it).join('')}</div>`, `<button class="btn" id="wChk" data-act="w_wdgo" ${done ? '' : 'disabled'}>Continue</button>`);
};
SHEETS.wtxn = function () {
  if (!v2on()) return _w1.wtxn();
  const L = W.last || { amt: cc().min, ref: 'HYT-17810846498909', date: '10 June, 12:44 PM', iban: cc().sample, name: 'Ahmed Hashem', bank: cc().banks[0].n };
  return sh('Transaction details', `<div class="w2-rv w2-th"><div class="w2-av">${wsar(L.amt, 28)}</div><span class="tag w2-pend">Pending</span></div>${rows([['Date &amp; time', L.date], ['Reference number', L.ref, 1], ['Sent to', L.name], ['Bank', L.bank], ['IBAN', L.iban, 1]])}`, `<button class="btn sec" data-act="tabtoast" data-m="Share">${I_SHARE}Share</button>`);
};
const HFILTERS = [['all', 'All', () => 1], ['in', 'Money in', t => t.v > 0], ['out', 'Money out', t => t.v < 0], ['hold', 'On hold', t => !!t.lock], ['pend', 'Pending', t => !!t.pend]];
const DFILTERS = [['all', 'All time', () => 1], ['today', 'Today', t => t.day === 'Today'], ['yest', 'Yesterday', t => t.day === 'Yesterday'], ['earlier', 'Earlier', t => t.day !== 'Today' && t.day !== 'Yesterday']];
SHEETS.whall = function () {
  const d = DFILTERS.find(x => x[0] === (W.hd || 'all')) || DFILTERS[0], inDate = W.hist.filter(d[2]);
  const f = HFILTERS.find(x => x[0] === (W.hf || 'all')) || HFILTERS[0], list = inDate.filter(f[2]);
  // date dropdown
  const menu = W.hdm ? `<div class="w2-dm" role="listbox">${DFILTERS.map(([k, l]) => `<button class="w2-do${d[0] === k ? ' on' : ''}" role="option" aria-selected="${d[0] === k}" data-act="w_df" data-v="${k}"><span>${l}</span>${d[0] === k ? ic('check', 16) : ''}</button>`).join('')}</div>` : '';
  const drow = `<div class="w2-dr"><div class="w2-dd"><button class="w2-ddb" data-act="w_dm" aria-haspopup="listbox" aria-expanded="${!!W.hdm}">${ic('cal', 16)}<span>${d[1]}</span>${ic('chevD', 16)}</button>${menu}</div><span class="w2-dn">${list.length} ${list.length === 1 ? 'transaction' : 'transactions'}</span></div>`;
  // same filter bar and chips as the All cards page (.acbar / .acchip, with a count badge)
  const chips = `<div class="acbar" role="tablist" aria-label="Filter history">${HFILTERS.map(([k, l, fn]) => { const c = inDate.filter(fn).length; return c || k === f[0] || k === 'all' ? `<button class="acchip${f[0] === k ? ' on' : ''}" role="tab" aria-selected="${f[0] === k}" data-act="w_hf" data-v="${k}">${l}<em>${c}</em></button>` : ''; }).join('')}</div>`;
  const body = list.length ? historyHtml(list) : '<div class="w2-empty"><b>No transactions</b><p>Nothing matches these filters.</p></div>';
  return sh('History', drow + chips + body).replace('drawer pri how w-sheet', 'drawer pri how w-sheet w-tall');
};
SHEETS.whdet = function () {
  const t = W.hist.find(x => x.id === W.hdet) || W.hist[0] || { t: 'Transaction', v: 0, day: '', time: '' };
  const pos = t.v > 0;
  return sh('Transaction details', `<div class="w2-rv w2-th"><div class="w2-av">${wmoney((pos ? '+' : '-') + fm(Math.abs(t.v)), 28)}</div><span class="tag ${t.pend ? 'w2-pend' : 'w2-free'}">${t.pend ? 'Pending' : t.lock ? 'On hold' : 'Completed'}</span></div>${rows([['Type', t.t], ['Date &amp; time', t.day + ', ' + t.time], ['Reference number', 'HYT-' + String(t.id).slice(-8).padStart(8, '0') + '0991', 1]])}<p class="w-note">${t.note}</p>`, `<button class="btn sec" data-act="tabtoast" data-m="Share">${I_SHARE}Share</button>`);
};
SCREENS.profile = function () {
  const h = _w1.profile.apply(this, arguments);
  if (!v2on()) return h;
  const r = (fl, n, bal, act, c) => `<button class="w2-pr" data-act="${act}" data-cur="${c}">${fl}<span class="w-wt"><b>${n}</b></span><span class="w-wb">${bal}</span>${ic('chevR', 16)}</button>`;
  const sec = `<div class="w-psec"><div class="h22" style="font-size:30px;line-height:34px">WBK wallet</div><div class="w2-pl">${r(FLAG_SA, 'SAR wallet', wsar(balOf('SAR'), 16, 'SAR'), 'w_wallet_from_profile', 'SAR')}${r(FLAG_MA, 'MAD wallet', wsar(balOf('MAD'), 16, 'MAD'), 'w_wallet_from_profile', 'MAD')}</div></div>`;
  return h.replace(/<div class="w-psec">[\s\S]*?<\/div><\/div>/, sec);
};

// ---------- circles glide to their new place (and colour) when the wallet or the circle colour changes ----------
function circleState() {
  const h = document.querySelector('.w2-hero'); if (!h) return null;
  const hr = h.getBoundingClientRect();
  return [...h.querySelectorAll('.w2-cir i')].map(i => { const r = i.getBoundingClientRect(), c = getComputedStyle(i); return { l: r.left - hr.left, t: r.top - hr.top, w: r.width, h: r.height, bg: c.backgroundColor, sh: c.boxShadow }; });
}
function withFlip(fn) {
  const old = circleState(); fn();
  if (!old || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const h = document.querySelector('.w2-hero'); if (!h) return;
  const hr = h.getBoundingClientRect(), els = [...h.querySelectorAll('.w2-cir i')];
  els.forEach((el, k) => {
    const o = old[k]; if (!o) return; const r = el.getBoundingClientRect(), nl = r.left - hr.left, nt = r.top - hr.top;
    el.style.transition = 'none'; el.style.transformOrigin = '0 0';
    el.style.transform = 'translate(' + (o.l - nl) + 'px,' + (o.t - nt) + 'px) scale(' + (o.w / r.width) + ',' + (o.h / r.height) + ')';
    el.style.backgroundColor = o.bg; el.style.boxShadow = o.sh;
  });
  void h.offsetWidth;
  els.forEach(el => { el.style.transition = 'transform .8s cubic-bezier(.22,1,.36,1), background-color .8s ease, box-shadow .8s ease'; el.style.transform = ''; el.style.backgroundColor = ''; el.style.boxShadow = ''; });
  setTimeout(() => els.forEach(el => { el.style.transition = ''; el.style.transformOrigin = ''; }), 900);
}

// ---------- Add money (Figma "Add money" page, SAR flow): amount sheet > payment method > card page > confirmation; failed and feedback sheets ----------
const TOP = { SAR: { min: 10, q: [50, 100, 250] }, MAD: { min: 100, q: [100, 250, 500] } };
const topMin = () => TOP[W.cur].min;
const aamtNum = () => parseFloat(W.aamt) || 0;
const aamtOk = () => aamtNum() >= topMin();
const I_APAY = PAYLOGOS ? PAYLOGOS[1] : '';
const brands = () => [0, 3, 4, 5].map(i => `<span class="w-bl">${PAYLOGOS[i]}</span>`).join('');
const WAFA = '<img class="w-wafa" src="assets/wafacash.png" alt="" draggable="false">';
const I_XC = SV('<circle cx="12" cy="12" r="9.500"/><path d="m9 9 6 6M15 9l-6 6"/>', 40);
const I_DL = SV('<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>', 16);
const KEYS = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ']];
const keypad = () => `<div class="w-kp" role="group" aria-label="Number pad">${KEYS.map(([k, l]) => `<button data-act="w_key" data-k="${k}"><b>${k}</b>${l ? `<small>${l}</small>` : ''}</button>`).join('')}<i></i><button data-act="w_key" data-k="0"><b>0</b></button><button data-act="w_key" data-k="del" aria-label="Delete">${SV('<path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z"/><path d="m12 10 4 4m0-4-4 4"/>', 24)}</button></div>`;

SHEETS.waddm = function () {
  const code = cc().code, n = aamtNum(), bad = !!W.aamt && n < topMin();
  const body = `<div class="w-cb"><small>Current balance</small><b>${wsar(W.total, 28)}</b></div>
    <div class="w-ta2"><b>Top up amount</b>
      <div class="w-af${bad ? ' err' : ''}"><span class="w-av2">${W.aamt ? fm(n) : '<i>0</i>'}<em class="w-caret"></em></span><span class="w-cu">${code}</span></div>
      <p class="w-m${bad ? ' err' : ''}">Min. top amount is ${topMin()} ${code}</p></div>
    <div class="w-or"><span>Or</span></div>
    <div class="w-qs">${TOP[W.cur].q.map(v => `<button class="w-chip" data-act="w_qadd" data-v="${v}">+ ${v} ${code}</button>`).join('')}</div>`;
  const h = sh('Add Money', body, `<p class="w-tn">Top up balance can’t be withdrawn</p><button class="btn" data-act="w_topup" ${aamtOk() ? '' : 'disabled'}>Top up</button>`);
  return h.replace(/<\/div>$/, keypad() + '</div>').replace('w-sheet', 'w-sheet w-add');
};

SCREENS.wpay = function () {
  const code = cc().code, n = aamtNum(), apple = W.apm === 'apple', cash = W.apm === 'cash', hasCash = W.cur === 'MAD';
  const opt = (k, inner) => `<button class="w-pm${W.apm === k ? ' on' : ''}" data-act="w_pm" data-k="${k}" role="radio" aria-checked="${W.apm === k}">${inner}<span class="w-rd">${W.apm === k ? ic('check', 16) : ''}</span></button>`;
  const row = (k, v, big) => `<div class="w-pr${big ? ' big' : ''}"><span>${k}</span><b>${v}</b></div>`;
  return `${hdr({ lead: 'close' })}
  <div class="body w-form w-payb" style="padding-bottom:140px">
    <h2 class="w-h2">Payment method</h2>
    <div class="w-pms" role="radiogroup" aria-label="Payment method">
      ${opt('apple', `<span class="w-pmi">${I_APAY}</span><span class="w-pmt">Apple Pay</span>`)}
      ${opt('card', `<span class="w-pmi w-pmc">${SV('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 10h18M7 15h4"/>', 24)}</span><span class="w-pmt">Debit or credit card<span class="w-bls">${brands()}</span></span>`)}
      ${hasCash ? opt('cash', `<span class="w-pmi">${WAFA}</span><span class="w-pmt">Cash (Binga.ma)<small class="w-pms2">Pay at “Wafacash” within 60 mins</small></span>`) : ''}
    </div>
    <h2 class="w-h2">${cash ? 'Summary' : 'Price details'}</h2>
    <div class="w-prs">${row('Subtotal', wsar(n, 12))}${row(cc().code === 'SAR' ? 'VAT 15%' : 'VAT', wsar(0, 12))}${row('Total', wsar(n, 16), 1)}</div>
  </div>
  <div class="dock w-dock w-d24">${cash ? terms() : ''}<button class="btn${apple ? ' w-apay' : ''}${cash ? ' cta' : ''}" data-act="w_pay" id="wPay">${apple ? 'Pay with Apple Pay' : cash ? 'Create payment code' : 'Continue'}</button></div>`;
};

const cardErr = {
  cname: () => (W.cname.trim() ? '' : (W.atried ? 'Enter the name on your card' : '')),
  cnum: () => { const d = W.cnum.replace(/\s/g, ''); return d.length === 16 ? '' : (W.atried ? 'Enter a valid 16-digit card number' : ''); },
  cexp: () => { const m = /^(\d\d)\/(\d\d)$/.exec(W.cexp); if (m && +m[1] >= 1 && +m[1] <= 12 && (2000 + +m[2]) * 12 + +m[1] >= new Date().getFullYear() * 12 + new Date().getMonth() + 1) return ''; return W.atried ? 'Enter a valid expiry date' : ''; },
  ccvv: () => (/^\d{3,4}$/.test(W.ccvv) ? '' : (W.atried ? 'Enter the CVV' : '')),
};
const cardOk = () => { const t = W.atried; W.atried = true; const ok = !Object.values(cardErr).some(f => f()); W.atried = t; return ok; };
SCREENS.wcard = function () {
  const f = (id, label, ph, attrs = '') => { const e = cardErr[id](); return `<div class="w-cfw"><label class="w-cf${e ? ' err' : ''}" data-f="${id}"><span>${label}</span><input data-w="${id}" value="${esc(W[id])}" placeholder="${ph}" autocomplete="off" spellcheck="false" ${attrs}></label><p class="w-m${e ? ' err' : ''}" data-m="${id}">${esc(e)}</p></div>`; };
  return `<div class="w-web">
    <div class="w-wh"><b>Recharge your wallet</b><button class="bi s" data-act="w_cardcancel" aria-label="Close">${ic('close', 16)}</button><i class="w-wp"></i></div>
    <div class="body w-wbody" style="padding-bottom:90px">
      <div class="w-ban"><a class="w-link" data-act="tabtoast" data-m="Language switch is not part of this prototype">Switch Language</a></div>
      <div class="w-wc">
        <div class="w-brs">${brands()}</div>
        ${f('cname', 'Name on Card', 'Add name on card', 'autocapitalize="words"')}
        ${f('cnum', 'Card Number', 'Add card number', 'inputmode="numeric" maxlength="19"')}
        <div class="w-two">${f('cexp', 'Expiry Date', 'MM/YY', 'inputmode="numeric" maxlength="5"')}${f('ccvv', 'Payment details', 'CVV', 'inputmode="numeric" maxlength="4"')}</div>
        <div class="w-amb">${wsar(aamtNum(), 16)}</div>
        <button class="btn cta" data-act="w_cardpay" id="wCardPay">Pay now</button>
        <button class="w-cancel" data-act="w_cardcancel">Cancel</button>
      </div>
    </div></div>`;
};

SCREENS.waok = function () {
  const L = W.alast || { amt: 100, date: 'Wed, 11 Sep, 7:00 PM', method: 'Debit/Credit Card', ref: 'TOP-0000000000000' };
  return `${hdr({ lead: 'close' })}
  <div class="body w-form w-aok" style="padding-bottom:170px">
    <h1 class="w-h1">${fm(L.amt)} ${cc().code} has been added to your wallet!</h1>
    <h2 class="w-h2">Transaction details</h2>
    <p class="w-ep">We sent an email with your transaction details to ahmed@example.com</p>
    <div class="w-tcard">
      <div class="w-tr"><small>Date and time</small><b>${L.date}</b></div>
      <div class="w-tr w-tt2"><span>Total <small>Include VAT</small></span><b>${wsar(L.amt, 14)}</b></div>
      ${W.ahide ? '' : `<div class="w-tr"><small>Paid by</small><b class="w-pby">${SV('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 10h18"/>', 16)}${L.method}</b><p>You will receive your VAT invoice by email, please view and/or download it from your email.</p><button class="w-link" data-act="tabtoast" data-m="Invoice download is not part of this prototype">Download invoice</button></div>`}
      <button class="w-hide" data-act="w_ahide" aria-expanded="${!W.ahide}">${W.ahide ? 'Show details' : 'Hide details'}${ic('chevD', 16)}</button>
    </div>
    <button class="w-send" data-act="tabtoast" data-m="Share is not part of this prototype">${I_SHARE}<span>Send transaction details</span></button>
  </div>
  <div class="dock w-dock w-d24">${terms()}<button class="btn" data-act="w_more">Add more money</button></div>`;
};

const mmss = () => { const t = Math.max(0, Math.round((W.adl - Date.now()) / 1000)); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
SCREENS.wcash = function () {
  const L = W.alast || { amt: 200, date: 'Wed, 11 Sep, 7:00 PM' };
  return `${hdr({ lead: 'close' })}
  <div class="body w-form w-aok" style="padding-bottom:190px">
    <h1 class="w-h1">Your transaction is <span class="w-pend">pending payment</span></h1>
    <p class="w-ep">Visit any Wafacash branch to complete the top-up in cash using Binga code.</p>
    <div class="w-bcard">
      <small>Total amount</small><b class="w-bam">${wsar(L.amt, 28)}</b>
      <div class="w-bcode"><small>Binga code</small><div><b>${W.acode}</b><button class="w-cp" data-act="w_copy" data-m="Binga code copied" aria-label="Copy Binga code">${I_COPY}</button></div></div>
      <p class="w-bex">Code will expire in <b id="wExp">${mmss()}</b></p>
      <button class="w-find" data-act="tabtoast" data-m="Wafacash branch finder is not part of this prototype">${WAFA}Find a Wafacash near you</button>
      <p class="w-bn">Once you have paid, the amount is added to your wallet in the webook.com app.</p>
    </div>
    <h2 class="w-h2">Transaction details</h2>
    <p class="w-ep">We sent an email with your transaction details to ahmed@example.com</p>
    <div class="w-tcard">
      <div class="w-tr"><small>Date and time</small><b>${L.date}</b></div>
      <div class="w-tr w-tt2"><span>Total <small>Include VAT</small></span><b>${wsar(L.amt, 14)}</b></div>
      <div class="w-tr"><small>Paid by</small><b class="w-pby">${SV('<rect x="2.500" y="6" width="19" height="12" rx="2.500"/><circle cx="12" cy="12" r="2.500"/>', 16)}Cash (Binga.ma)</b></div>
    </div>
    <button class="w-send" data-act="tabtoast" data-m="Share is not part of this prototype">${I_SHARE}<span>Send transaction details</span></button>
  </div>
  <div class="dock w-dock w-d24">${terms()}<button class="btn sec" data-act="w_back_wallet">Back to wallet</button></div>`;
};

SHEETS.wfail = function () {
  return `<div class="drawer pri how w-sheet w-fail"><div class="dh dh-r">${bi('close', 'sheetx')}</div><div class="db"><span class="w-xc">${I_XC}</span><h2 class="w-h2">Payment failed</h2><p class="w-ep">No sufficient balance in your payment method, please check your balance and try again</p>${terms()}</div><div class="fdock"><button class="btn sec" data-act="w_back_wallet">Back to wallet</button><button class="btn cta" data-act="w_again">Try again</button></div></div>`;
};
SHEETS.wfeed = function () {
  const e = (g, t, k) => `<button class="w-em" data-act="w_feed" data-k="${k}"><span>${g}</span><small>${t}</small></button>`;
  return `<div class="drawer pri how w-sheet w-feed"><div class="db"><h1 class="w-h1">How was your experience?</h1><p class="w-ep">This help us improve and make your experience more fun</p><div class="w-ems">${e('😍', 'Love it', 'love')}${e('😏', 'Meh!', 'meh')}${e('😡', '#@#!', 'bad')}</div></div></div>`;
};

// state change when the payment goes through: the balance grows, the history and the transaction list get a row (top-ups can't be withdrawn, so "available" stays)
function applyTopup() {
  const a = aamtNum(), d = new Date(), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), date = D[d.getDay()] + ', ' + d.getDate() + ' ' + M[d.getMonth()] + ', ' + time;
  W.alast = { amt: a, date, method: W.apm === 'apple' ? 'Apple Pay' : 'Debit/Credit Card', ref: 'TOP-' + String(Math.floor(Math.random() * 1e13)).padStart(13, '0') };
  W.total = Math.round((W.total + a) * 100) / 100;
  W.hist.unshift({ id: Date.now(), day: 'Today', time, t: 'Add Money', v: a, note: 'Added to your wallet.', act: 'd' });
  W.tx.unshift({ id: Date.now(), t: 'Add money', d: date, v: a, ref: W.alast.ref, st: 'Completed' });
  W.aamt = ''; W.cname = ''; W.cnum = ''; W.cexp = ''; W.ccvv = ''; W.atried = false; W.ahide = false;
}
function applyPending() {
  const a = aamtNum(), d = new Date(), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), date = D[d.getDay()] + ', ' + d.getDate() + ' ' + M[d.getMonth()] + ', ' + time, id = Date.now();
  W.acode = '0000' + String(Math.floor(Math.random() * 1e8)).padStart(8, '0'); W.adl = Date.now() + 3600e3;
  W.alast = { amt: a, date, method: 'Cash (Binga.ma)', ref: 'TOP-' + String(Math.floor(Math.random() * 1e13)).padStart(13, '0'), hid: id };
  W.hist.unshift({ id, day: 'Today', time, t: 'Add money', v: a, pend: 1, note: 'Visit any Wafacash branch to complete the top-up in cash using Binga code.', act: 'd' });
  W.tx.unshift({ id, t: 'Add money', d: date, v: a, ref: W.alast.ref, st: 'Pending', pend: 1, note: 'Visit any Wafacash branch to complete the top-up in cash using Binga code.' });
  W.aamt = '';
}
function confirmCash() {
  const L = W.alast; if (!L) return;
  W.total = Math.round((W.total + L.amt) * 100) / 100;
  [W.hist, W.tx].forEach(l => { const t = l.find(x => x.id === L.hid); if (t) { delete t.pend; t.note = 'Added to your wallet.'; t.st = 'Completed'; } });
}
let ctm = null;
function tickExp() {
  clearInterval(ctm);
  ctm = setInterval(() => { if (S.screen !== 'wcash') { clearInterval(ctm); return; } const e = document.getElementById('wExp'); if (e) e.textContent = mmss(); }, 1000);
}
function payNow(btn, failed) {
  if (btn) { btn.disabled = true; btn.textContent = 'Processing…'; }
  setTimeout(() => { if (failed) { S.sheet = 'wfail'; draw(); } else { applyTopup(); wgo('waok'); } }, 700);
}
function finishAdd() {
  const a = W.alast ? W.alast.amt : 0; wgo('wwal'); toastW(fm(a) + ' ' + cc().code + ' added successfully');
  setTimeout(() => { if (S.screen === 'wwal' && !S.sheet) { S.sheet = 'wfeed'; draw(); } }, 1800);
}

// ---------- Add money, Redesign version (same state and actions as the Figma version; new layout) ----------
// Ideas: the amount is one big number with quick amounts and a live "new balance", the pages carry the same 3-step bar as Withdraw,
// payment options are cards, the success page shows the new balance, the cash code page gets a timeline.
const _a1 = { waddm: SHEETS.waddm, wpay: SCREENS.wpay, wcard: SCREENS.wcard, waok: SCREENS.waok, wcash: SCREENS.wcash, wfail: SHEETS.wfail };
const curMark = (px = 28) => (W.cur === 'MAD' ? '<span class="w2-cur">MAD</span>' : ic('sar', px));
const newBal = () => wsar(Math.round((W.total + aamtNum()) * 100) / 100, 14);
SHEETS.waddm = function () {
  if (!v2on()) return _a1.waddm();
  const code = cc().code, n = aamtNum(), bad = !!W.aamt && n < topMin();
  const body = `<div class="w2-amtbox"><small class="w-k">How much do you want to add?</small>
      <label class="vcs-in ${W.aamt ? 'has' : 'empty'}${bad ? ' warn' : ''}" for="wAddIn">${curMark(36)}<input id="wAddIn" class="vcs-input" data-w="aamt" type="text" inputmode="none" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" placeholder="0" aria-label="Amount in ${code}" value="${W.aamt}" style="width:${Math.max(1, W.aamt.length) * 0.62}em"></label>
      <p class="w-m w2-am${bad ? ' err' : ''}">Minimum ${topMin()} ${code} · top-ups stay in your wallet</p>
      <div class="w2-chips">${TOP[W.cur].q.map(v => `<button class="pill md w2-chip" data-act="w_qadd" data-v="${v}">+ ${v}</button>`).join('')}<button class="pill md w2-chip w2-clr" data-act="w_clear" ${W.aamt ? '' : 'disabled'}>Clear</button></div>
      <div class="w2-nb"><span>New balance</span><b>${newBal()}</b></div></div>`;
  const h = sh('Add money', body, `<button class="btn cta" data-act="w_topup" ${aamtOk() ? '' : 'disabled'}>Continue</button>${W.akp ? keypad().replace('class="w-kp"', 'class="w-kp w2-kp"') : ''}`);
  return h.replace('w-sheet', 'w-sheet w-add w2-add' + (W.akp ? ' kp' : ''));
};
SCREENS.wpay = function () {
  if (!v2on()) return _a1.wpay();
  const code = cc().code, n = aamtNum(), apple = W.apm === 'apple', cash = W.apm === 'cash', hasCash = W.cur === 'MAD';
  const opt = (k, ico, t, sub) => `<button class="w2-pm${W.apm === k ? ' on' : ''}" data-act="w_pm" data-k="${k}" role="radio" aria-checked="${W.apm === k}"><span class="w2-pmi">${ico}</span><span class="w2-pmt"><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="w-rd">${W.apm === k ? ic('check', 16) : ''}</span></button>`;
  return `${hdr({ lead: 'back', title: 'Add money' })}${stepsBar(2)}
  <div class="body w-form w2-form" style="padding-bottom:150px">
    <div class="w2-rv"><small class="w-k">You are adding</small><div class="w2-av">${wsar(n, 36)}</div><span class="tag w2-free">${curFlag()}to your ${cc().name}</span></div>
    <h2 class="w2-h">Pay with</h2>
    <div class="w2-pms" role="radiogroup" aria-label="Payment method">
      ${opt('apple', I_APAY, 'Apple Pay')}
      ${opt('card', SV('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 10h18M7 15h4"/>', 24), 'Debit or credit card', 'mada, Visa, Mastercard, Amex')}
      ${hasCash ? opt('cash', WAFA, 'Cash (Binga.ma)', 'Pay at “Wafacash” within 60 mins') : ''}
    </div>
    <h2 class="w2-h">Summary</h2>
    <div class="w2-sum"><div><span>Amount</span><b>${wsar(n, 14)}</b></div><div><span>${code === 'SAR' ? 'VAT 15%' : 'VAT'}</span><b>${wsar(0, 14)}</b></div><div class="big"><span>You pay</span><b>${wsar(n, 16)}</b></div><div class="nb"><span>New balance</span><b>${newBal()}</b></div></div>
  </div>
  <div class="dock w-dock">${cash ? terms() : ''}<button class="btn${apple ? ' w-apay' : ' cta'}" data-act="w_pay" id="wPay">${apple ? 'Pay with Apple Pay' : cash ? 'Create payment code' : 'Continue'}</button></div>`;
};
SCREENS.wcard = function () {
  if (!v2on()) return _a1.wcard();
  const f = (id, label, attrs = '') => field(id, label, W[id], { err: cardErr[id](), attrs });
  return `${hdr({ lead: 'back', title: 'Pay by card' })}${stepsBar(2)}
  <div class="body w-form w2-form" style="padding-bottom:170px">
    <div class="w2-rv"><small class="w-k">Amount to pay</small><div class="w2-av">${wsar(aamtNum(), 36)}</div><span class="w2-sec">${I_LOCK}Secured and encrypted</span></div>
    <div class="w2-brs">${brands()}</div>
    ${f('cname', 'Name on card', 'autocapitalize="words"')}
    ${f('cnum', 'Card number', 'inputmode="numeric" maxlength="19"')}
    <div class="w-two">${f('cexp', 'Expiry (MM/YY)', 'inputmode="numeric" maxlength="5"')}${f('ccvv', 'CVV', 'inputmode="numeric" maxlength="4"')}</div>
  </div>
  <div class="dock w-dock"><button class="btn cta" data-act="w_cardpay" id="wCardPay">Pay ${wsar(aamtNum(), 16)}</button></div>`;
};
SCREENS.waok = function () {
  if (!v2on()) return _a1.waok();
  const L = W.alast || { amt: 100, date: 'Wed, 11 Sep, 7:00 PM', method: 'Debit/Credit Card', ref: 'TOP-0000000000000' };
  return `${hdr({ lead: 'close', trailHtml: `<button class="bi" data-act="tabtoast" data-m="Help" aria-label="Help">${I_HELP}</button>` })}
  <div class="body w2-done"><div class="w2-dc">
    <span class="w-ok">${ic('check', 32)}</span>
    <h1>Money added</h1>
    <p class="w-dam">${wsar(L.amt, 16)} is now in your ${cc().name}</p>
    <div class="w2-sum w2-sumc"><div><span>New balance</span><b>${wsar(W.total, 16)}</b></div><div><span>Paid with</span><b>${L.method}</b></div><div><span>Date</span><b>${L.date}</b></div><div><span>Reference</span><b>${L.ref}</b></div></div>
    <p class="w2-ep2">We sent the receipt to ahmed@example.com. Top-ups stay in your wallet and can’t be withdrawn.</p>
  </div></div>
  <div class="dock w-dock"><button class="btn sec" data-act="w_more">Add more money</button><button class="btn cta" data-act="close">Back to wallet</button></div>`;
};
SCREENS.wcash = function () {
  if (!v2on()) return _a1.wcash();
  const L = W.alast || { amt: 200, date: 'Wed, 11 Sep, 7:00 PM' };
  const st = (done, now, t, d) => `<div class="w2-st${done ? ' done' : ''}${now ? ' now' : ''}"><i>${done ? ic('check', 14) : ''}</i><div><b>${t}</b><small>${d}</small></div></div>`;
  return `${hdr({ lead: 'close', title: 'Cash top-up' })}
  <div class="body w-form w2-form" style="padding-bottom:110px">
    <div class="w2-rv"><small class="w-k">Pay in cash at Wafacash</small><div class="w2-av">${wsar(L.amt, 36)}</div><span class="tag w2-pend">Pending payment</span></div>
    <div class="w-bcard w2-bc2">
      <div class="w-bcode"><small>Binga code</small><div><b>${W.acode}</b><button class="w-cp" data-act="w_copy" data-m="Binga code copied" aria-label="Copy Binga code">${I_COPY}</button></div></div>
      <p class="w-bex">Code expires in <b id="wExp">${mmss()}</b></p>
      <button class="w-find" data-act="tabtoast" data-m="Wafacash branch finder is not part of this prototype">${WAFA}Find a Wafacash near you</button>
    </div>
    <div class="w2-tl w2-tl2">${st(1, 0, 'Code created', L.date)}${st(0, 1, 'Pay at any Wafacash branch', 'Show the Binga code')}${st(0, 0, 'Added to your wallet', 'As soon as the cash is paid')}</div>
  </div>
  <div class="dock w-dock"><button class="btn sec" data-act="w_back_wallet">Back to wallet</button></div>`;
};
SHEETS.wfail = function () { const h = _a1.wfail(); return v2on() ? h.replace('class="w-xc"', 'class="w-xc w2-xc"') : h; };

// ---------- actions ----------
function submit() {
  const a = parseFloat(W.amt), d = new Date(), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  W.last = { amt: a, ref: 'HYT-' + String(Math.floor(Math.random() * 1e13)).padStart(13, '0'), date: d.getDate() + ' ' + M[d.getMonth()] + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), iban: ibanClean(), name: W.name.trim(), bank: W.bank, fee: feeOf() };
  W.total = Math.round((W.total - a) * 100) / 100; W.avail = Math.round((W.avail - a) * 100) / 100;
  W.hist.unshift({ id: Date.now(), day: 'Today', time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), t: 'Withdraw (Bank transfer)', v: -a, pend: 1, note: 'It may take up to 14 working days to reach your bank. We’ll notify you when it’s completed.', act: 'd' });
  W.tx.unshift({ id: Date.now(), t: 'Withdrawal request', d: W.last.date, v: -a, ref: W.last.ref, st: 'Pending' });
  W.amt = ''; W.bank = ''; W.iban = ''; W.name = ''; W.tried = false;
}
let tmr = null;
function tick() {
  clearInterval(tmr);
  tmr = setInterval(() => {
    if (S.screen !== 'wotp') { clearInterval(tmr); return; }
    if (W.sec > 0) W.sec--;
    const e = document.getElementById('wSec'); if (e) e.textContent = '00:' + String(W.sec).padStart(2, '0');
    if (W.sec === 0) { clearInterval(tmr); const w = document.querySelector('.w-rsw'); if (w) w.innerHTML = '<button class="w-link w-rs" data-act="w_resend">Resend code</button>'; }
  }, 1000);
}
const _vi = window.venueIntercept;
window.venueIntercept = function (a, el) {
  const mine = WSCR.includes(S.screen) || WSHEET.includes(S.sheet);
  if (!/^w_/.test(a) && !(mine && (a === 'back' || a === 'close'))) return _vi ? _vi(a, el) : false;
  const d = el.dataset;
  switch (a) {
    case 'back': case 'close':
      if (S.sheet) { S.sheet = null; draw(); return true; }
      if (S.screen === 'wpay') { wgo('wwal', 'waddm'); return true; }
      if (S.screen === 'wcard') { wgo('wpay'); return true; }
      if (S.screen === 'waok') { finishAdd(); return true; }
      if (S.screen === 'wcash') { wgo('wwal'); return true; }
      if (S.screen === 'wdone') { wgo('wwal'); return true; }
      if (S.screen === 'wotp') { wgo('wrev'); return true; }
      if (S.screen === 'wrev') { wgo('wwd'); return true; }
      if (S.screen === 'wwd') { W.tried = false; wgo('wwal'); return true; }
      if (S.screen === 'wwal') { S.stack && S.stack.length ? back() : wgo('profile'); return true; }
      back(); return true;
    case 'w_wallet_from_profile': S.stack.push('profile'); setCur(d.cur || 'SAR'); wgo('wwal'); return true;
    case 'w_wallets': S.sheet = 'wwallets'; draw(); return true;
    case 'w_pickwal': withFlip(() => { setCur(d.cur || 'SAR'); S.sheet = null; draw(); }); return true;
    case 'w_how': S.sheet = 'whow'; draw(); return true;
    case 'w_add': W.aamt = ''; W.akp = false; S.sheet = 'waddm'; draw(); return true;
    case 'w_key': { const k = d.k; if (k === 'del') W.aamt = W.aamt.slice(0, -1); else if (W.aamt.length < 7) W.aamt = (W.aamt === '0' ? '' : W.aamt) + k; draw(); keepCaret(); return true; }
    case 'w_qadd': W.aamt = String(aamtNum() + (+d.v)); draw(); keepCaret(); return true;
    case 'w_clear': W.aamt = ''; draw(); keepCaret(); return true;
    case 'w_topup': if (aamtOk()) { S.sheet = null; wgo('wpay'); } return true;
    case 'w_pm': W.apm = d.k; draw(); return true;
    case 'w_pay': if (W.apm === 'apple') payNow(el, false); else if (W.apm === 'cash') { applyPending(); wgo('wcash'); tickExp(); } else { W.atried = false; wgo('wcard'); } return true;
    case 'w_cashview': wgo('wcash'); tickExp(); return true;
    case 'w_cardpay': { W.atried = true; if (!cardOk()) { draw(); const bad = ['cname', 'cnum', 'cexp', 'ccvv'].find(k => cardErr[k]()); const i = bad && document.querySelector('[data-w="' + bad + '"]'); i && i.focus(); return true; } payNow(el, W.cnum.replace(/s/g, '').startsWith('4000')); return true; }
    case 'w_cardcancel': wgo('wpay'); return true;
    case 'w_ahide': W.ahide = !W.ahide; draw(); return true;
    case 'w_more': W.aamt = ''; W.akp = false; wgo('wwal', 'waddm'); return true;
    case 'w_back_wallet': S.sheet = null; wgo('wwal'); return true;
    case 'w_again': S.sheet = null; W.cnum = ''; wgo('wpay'); return true;
    case 'w_feed': S.sheet = null; draw(); toastW('Thanks for your feedback'); return true;
    case 'w_tx': { const i = +d.i; W.open = W.open === i ? null : i; draw(); return true; }
    case 'w_dm': W.hdm = !W.hdm; draw(); return true;
    case 'w_df': W.hd = d.v; W.hdm = false; draw(); return true;
    case 'w_hall': W.hf = 'all'; W.hd = 'all'; W.hdm = false; S.sheet = 'whall'; draw(); return true;
    case 'w_hf': W.hf = d.v; draw(); return true;
    case 'w_hx': { const i = +d.i; W.hopen = W.hopen === i ? null : i; draw(); return true; }
    case 'w_hdet': W.hdet = +d.i; S.sheet = 'whdet'; draw(); return true;
    case 'w_wd': S.sheet = 'wwhat'; draw(); return true;
    case 'w_set': { W.amt = String(d.v); const i = document.getElementById('w_amt'); if (i) { i.value = W.amt; i.style.width = (W.amt.length * 0.62 + 0.4) + 'em'; } syncForm(); return true; }
    case 'w_wdgo': W.tried = false; wgo('wwd'); return true;
    case 'w_full': { W.amt = String(W.avail); const i = document.getElementById('w_amt'); if (i) i.value = W.amt; syncForm(); return true; }
    case 'w_banks': W.q = ''; S.sheet = 'wbanks'; draw(); return true;
    case 'w_bank': W.bank = d.b; S.sheet = null; draw(); return true;
    case 'w_paste': { W.iban = cc().sample; const i = document.getElementById('w_iban'); if (i) i.value = W.iban; syncForm(); toastW('IBAN pasted'); return true; }
    case 'w_next':
      W.tried = true;
      if (!formOk()) { draw(); const bad = ['amt', 'iban', 'name'].find(k => ({ amt: amtErr, iban: ibanErr, name: nameErr })[k]()); if (!W.bank) { const b = document.querySelector('.w-sel'); b && b.scrollIntoView({ block: 'center' }); } else if (bad) { const i = document.getElementById('w_' + bad); i && i.focus(); } return true; }
      W.tried = false; wgo('wrev'); return true;
    case 'w_submit': W.otp = ''; W.sec = 58; wgo('wotp'); tick(); return true;
    case 'w_resend': W.sec = 58; W.otp = ''; wgo('wotp'); tick(); toastW('Code sent'); return true;
    case 'w_verify': if (W.otp.length !== 4) return true; clearInterval(tmr); submit(); wgo('wdone'); return true;
    case 'w_account': S.stack = ['discover']; wgo('profile'); return true;
    case 'w_details': S.sheet = 'wtxn'; draw(); return true;
    case 'w_copy': toastW(d.m || 'Copied'); return true;
  }
  return false;
};

// tapping outside the date dropdown closes it
document.addEventListener('click', e => { if (W.hdm && S.sheet === 'whall' && !e.target.closest('.w2-dd')) { W.hdm = false; draw(); } });
// typing updates state and the visible messages without redrawing (the input keeps focus)
function setMsg(k, err, hint) { const m = document.querySelector('[data-m="' + k + '"]'); if (m) { m.textContent = err || hint || ''; m.classList.toggle('err', !!err); } const f = document.querySelector('[data-f="' + k + '"]'); if (f) f.classList.toggle('err', !!err); }
function syncForm() {
  setMsg('amt', amtErr(), v2on() ? 'Available ' + fm(W.avail) + ' ' + cc().code + ' · minimum ' + MIN() + ' ' + cc().code : 'Minimum claim amount is ' + cc().code + ' ' + MIN());
  setMsg('iban', ibanErr(), '');
  setMsg('name', nameErr(), 'Your beneficiary name as it appears on the bank account');
  const s = document.getElementById('wSum'); if (s) s.textContent = fm(parseFloat(W.amt) || 0) + ' ' + cc().code;
}
document.addEventListener('input', e => {
  const t = e.target; if (!t.matches || !t.matches('[data-w]')) return;
  const k = t.dataset.w;
  if (k === 'otp') {
    W.otp = t.value.replace(/\D/g, '').slice(0, 4); t.value = W.otp;
    document.querySelectorAll('.w-box').forEach((b, i) => { const c = W.otp[i]; b.classList.toggle('on', !!c); b.classList.toggle('cur', i === W.otp.length); b.innerHTML = c || '<i></i>'; });
    const v = document.getElementById('wVerify'); if (v) v.disabled = W.otp.length !== 4;
    return;
  }
  if (k === 'aamt') {
    W.aamt = t.value.replace(/\D/g, '').slice(0, 6); t.value = W.aamt; t.style.width = (Math.max(1, W.aamt.length) * 0.62) + 'em';
    const n = aamtNum(), bad = !!W.aamt && n < topMin(), lab = t.closest('.vcs-in');
    if (lab) { lab.classList.toggle('has', !!W.aamt); lab.classList.toggle('empty', !W.aamt); lab.classList.toggle('warn', bad); }
    const m = document.querySelector('.w2-add .w2-am'); if (m) m.classList.toggle('err', bad);
    const nb = document.querySelector('.w2-add .w2-nb b'); if (nb) nb.innerHTML = newBal();
    const c = document.querySelector('.w2-add [data-act="w_topup"]'); if (c) c.disabled = !aamtOk();
    const cl = document.querySelector('.w2-add .w2-clr'); if (cl) cl.disabled = !W.aamt;
    return;
  }
  if (cardErr[k]) {
    let v = t.value;
    if (k === 'cnum') v = v.replace(/D/g, '').slice(0, 16).replace(/(d{4})(?=d)/g, '$1 ');
    else if (k === 'cexp') { v = v.replace(/D/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); }
    else if (k === 'ccvv') v = v.replace(/D/g, '').slice(0, 4);
    t.value = v; W[k] = v; setMsg(k, cardErr[k](), ''); return;
  }
  if (k === 'q') { W.q = t.value; const b = document.getElementById('wBks'); if (b) b.innerHTML = bankList(); return; }
  if (k === 'amt') { t.value = t.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1'); W.amt = t.value; }
  else W[k] = t.value;
  syncForm();
});
// with the number pad open the amount field keeps its blinking caret after every tap on a key, chip or Clear (the sheet is redrawn each time)
function keepCaret() { if (S.sheet === 'waddm' && W.akp) { const i = document.getElementById('wAddIn'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } } }
// Redesign amount sheet: the number pad opens when the amount field is tapped, and closes when the sheet is tapped elsewhere
document.addEventListener('focusin', e => {
  const t = e.target; if (S.sheet !== 'waddm' || !t.matches || !t.matches('#wAddIn') || W.akp) return;
  W.akp = true; draw(); const i = document.getElementById('wAddIn'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
});
document.addEventListener('click', e => {
  if (S.sheet !== 'waddm' || !W.akp || !e.target.closest) return;
  if (e.target.closest('#wAddIn, .vcs-in, .w-kp, .w2-chips, .fdock, .dh')) return;
  if (e.target.closest('.w2-add .db')) { W.akp = false; draw(); }
});
// Card page: tapping an empty card field fills dummy card details (prototype convenience), errors clear
document.addEventListener('focusin', e => {
  const t = e.target; if (S.screen !== 'wcard' || !t.matches || !t.matches('[data-w]') || !cardErr[t.dataset.w]) return;
  if (W.cname || W.cnum || W.cexp || W.ccvv) return;
  const D = { cname: 'Ahmed Hashem', cnum: '4242 4242 4242 4242', cexp: '12/28', ccvv: '123' };
  Object.keys(D).forEach(k => { W[k] = D[k]; const i = document.querySelector('[data-w="' + k + '"]'); if (i) i.value = D[k]; setMsg(k, '', ''); });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches && e.target.matches('#wOtpIn') && W.otp.length === 4) { e.preventDefault(); const b = document.getElementById('wVerify'); b && b.click(); }
});

// ---------- flows (sidebar) ----------
const wStart = (fn, screen, sheet) => () => { clearInterval(tmr); W = fresh0(); S = fresh(); S.draft = blank(); S.stack = screen === 'profile' ? ['discover'] : ['discover', 'profile']; fn && fn(); S.screen = screen; S.sheet = sheet || null; draw(); if (screen === 'wotp') tick(); };
const fill = () => { W.amt = String(cc().q2); W.bank = cc().banks[cc().banks.length > 4 && W.cur === 'SAR' ? 3 : 0].n; W.iban = cc().sample; W.name = 'Ahmed Hashem'; };
const FL = {
  'Wallet · Profile': ['Profile with the WBK wallet tiles', wStart(null, 'profile')],
  'Wallet · SAR wallet': ['Balance, Add Money, Withdraw and transactions', wStart(null, 'wwal')],
  'Wallet · MAD wallet': ['The MAD wallet: balance, history, Withdraw to a Moroccan bank', wStart(() => setCur('MAD'), 'wwal')],
  'Wallet · Choose wallet': ['SAR and MAD wallets', wStart(null, 'wwal', 'wwallets')],
  'Wallet · How it works': ['Short explainer sheet', wStart(null, 'wwal', 'whow')],
  'Wallet · Before you withdraw': ['Opens when Withdraw is tapped', wStart(null, 'wwal', 'wwhat')],
  'Wallet · Withdraw form': ['Empty form, the IBAN unlocks after a bank', wStart(null, 'wwd')],
  'Wallet · Select bank': ['Searchable bank list', wStart(null, 'wwd', 'wbanks')],
  'Wallet · IBAN error': ['Wrong length, shown on the field', wStart(() => { fill(); W.iban = 'SA12345678911236666'; W.tried = true; }, 'wwd')],
  'Wallet · Beneficiary name error': ['Arabic characters are rejected', wStart(() => { fill(); W.name = 'أحمد هاشم'; W.tried = true; }, 'wwd')],
  'Wallet · Review': ['Bank, IBAN, name, amount and fees', wStart(() => { fill(); W.amt = '50'; }, 'wrev')],
  'Wallet · Verify code': ['4-digit code with resend timer', wStart(() => { fill(); W.amt = '50'; }, 'wotp')],
  'Wallet · Submitted': ['Transfer request submitted', wStart(() => { fill(); W.amt = '50'; submit(); }, 'wdone')],
  'Wallet · Transaction details': ['Reference, IBAN and bank, with Share', wStart(() => { fill(); W.amt = '50'; submit(); }, 'wdone', 'wtxn')],
};
FL['Wallet · Add money'] = ['Amount sheet: current balance, amount, quick amounts, number pad', wStart(() => { W.aamt = '1000'; }, 'wwal', 'waddm')];
FL['Wallet · Payment method'] = ['Apple Pay or card, with price details', wStart(() => { W.aamt = '1000'; }, 'wpay')];
FL['Wallet · Pay by card'] = ['Card page: name, number, expiry, CVV', wStart(() => { W.aamt = '1000'; W.apm = 'card'; }, 'wcard')];
FL['Wallet · Payment failed'] = ['A card starting 4000 is declined', wStart(() => { W.aamt = '1000'; W.apm = 'card'; }, 'wcard', 'wfail')];
FL['Wallet · Added'] = ['Confirmation with transaction details', wStart(() => { W.aamt = '1000'; applyTopup(); }, 'waok')];
FL['Wallet · Feedback'] = ['How was your experience?', wStart(() => { W.aamt = '1000'; applyTopup(); }, 'wwal', 'wfeed')];
FL['Wallet · Cash option (MAD)'] = ['MAD wallet: a third option, Cash (Binga.ma) at Wafacash', wStart(() => { setCur('MAD'); W.aamt = '200'; W.apm = 'cash'; }, 'wpay')];
FL['Wallet · Cash code'] = ['Pending payment: Binga code, countdown, find a Wafacash', wStart(() => { setCur('MAD'); W.aamt = '200'; W.apm = 'cash'; applyPending(); }, 'wcash')];
FL['Wallet · Cash pending'] = ['History row with a clock until the cash is paid, balance unchanged', wStart(() => { setCur('MAD'); W.aamt = '200'; W.apm = 'cash'; applyPending(); W.open = W.tx[0].id; }, 'wwal')];
FL['Wallet · Cash paid'] = ['Paid at Wafacash: balance grows, toast', wStart(() => { setCur('MAD'); W.aamt = '200'; W.apm = 'cash'; applyPending(); confirmCash(); setTimeout(() => toastW('200 MAD added successfully'), 700); }, 'wwal')];
const GROUPS = [['Wallet · Add money', ['Wallet · Add money', 'Wallet · Payment method', 'Wallet · Pay by card', 'Wallet · Payment failed', 'Wallet · Added', 'Wallet · Feedback', 'Wallet · Cash option (MAD)', 'Wallet · Cash code', 'Wallet · Cash pending', 'Wallet · Cash paid']], ['Wallet · Account', ['Wallet · Profile', 'Wallet · SAR wallet', 'Wallet · MAD wallet', 'Wallet · Choose wallet', 'Wallet · How it works']], ['Wallet · Withdraw', ['Wallet · Before you withdraw', 'Wallet · Withdraw form', 'Wallet · Select bank', 'Wallet · IBAN error', 'Wallet · Beneficiary name error', 'Wallet · Review', 'Wallet · Verify code', 'Wallet · Submitted', 'Wallet · Transaction details']]];
const SCR_ITEM = { wcash: 'Wallet · Cash code', wpay: 'Wallet · Payment method', wcard: 'Wallet · Pay by card', waok: 'Wallet · Added', wwal: 'Wallet · SAR wallet', wwd: 'Wallet · Withdraw form', wrev: 'Wallet · Review', wotp: 'Wallet · Verify code', wdone: 'Wallet · Submitted' };
const SH_ITEM = { waddm: 'Wallet · Add money', wfail: 'Wallet · Payment failed', wfeed: 'Wallet · Feedback', whall: 'Wallet · SAR wallet', whdet: 'Wallet · Transaction details', wwhat: 'Wallet · Before you withdraw', wwallets: 'Wallet · Choose wallet', whow: 'Wallet · How it works', wbanks: 'Wallet · Select bank', wtxn: 'Wallet · Transaction details' };
// v2 entries mirror the v1 ones (same start states) with the V2 flag on; v1 entries switch it off
const nm2 = n => n.replace('Wallet · ', 'Wallet v2 · ');
const GROUPS2 = GROUPS.map(([g, names]) => [g.replace('Wallet · ', 'Wallet v2 · '), names.map(nm2)]);
GROUPS.forEach(([g, names]) => names.forEach(n => { FL[nm2(n)] = [FL[n][0], FL[n][1]]; }));   // same start states; the sidebar Version switch decides the layout
FL['Wallet v2 · History empty'] = ['No transactions yet', wStart(() => { W.hist = []; }, 'wwal')];
GROUPS2[0][1].push('Wallet v2 · History empty');
FL['Wallet v2 · Below the minimum'] = ['Balance under 50: Continue is disabled', wStart(() => { W.avail = 30; W.total = 530; }, 'wwal', 'wwhat')];
FL['Wallet v2 · Pending withdrawal'] = ['A bank transfer already in progress', wStart(() => { fill(); W.amt = '50'; submit(); }, 'wwal')];
GROUPS2[0][1].push('Wallet v2 · Below the minimum', 'Wallet v2 · Pending withdrawal');
const nm = n => (v2on() ? nm2(n) : n);
const _cfi = currentFlowItem;
currentFlowItem = function () {
  if (WSHEET.includes(S.sheet)) return nm(SH_ITEM[S.sheet]);
  if (S.screen === 'wwal' && W.cur === 'MAD') return nm('Wallet · MAD wallet');
  if (WSCR.includes(S.screen)) return nm(SCR_ITEM[S.screen]);
  if (S.screen === 'profile' && document.body.dataset.flow === 'wallet') return nm('Wallet · Profile');
  return _cfi.apply(this, arguments);
};
GROUPS.concat(GROUPS2).forEach(([g, names]) => { names.forEach(n => { FLOW_DESC[n] = FL[n][0]; if (window.PAGE_INFO) PAGE_INFO[n] = ['You are on', n.replace(/^Wallet( v2)? · /, ''), FL[n][0] + '.']; }); FLOWS.push([g, names.map(n => [n, FL[n][1]])]); });

// Flow dropdown: a third option, "Profile" (the wallet flow), listed before Bookings
(function () {
  const sel = document.getElementById('flowSel'); if (!sel) return;
  sel.add(new Option('Profile', 'wallet'), sel.querySelector('option[value="upgrade"]')); if (sel._refresh) sel._refresh();
  const tag = () => { document.querySelectorAll('#jump > [data-g]').forEach(g => { if (/^Wallet( v2)? · /.test(g.dataset.g)) { g.dataset.flow = 'wallet'; g.dataset.ver = / v2 · /.test(g.dataset.g) ? 'v2' : 'v1'; } }); document.querySelectorAll('#jump > [data-g]').forEach(g => { if (!/^Wallet( v2)? · /.test(g.dataset.g)) return; const sm = g.querySelector('summary'); if (sm && /^Wallet/.test(sm.textContent)) sm.textContent = sm.textContent.replace(/^Wallet( v2)? · /, ''); g.querySelectorAll('.fstep b').forEach(b => { b.textContent = b.textContent.replace(/^Wallet( v2)? · /, ''); }); }); };
  const jump = document.getElementById('jump'); if (jump) { new MutationObserver(tag).observe(jump, { childList: true }); }
  // Version switch (Wallet flow only): Figma version or the redesign
  const top = document.getElementById('sideScroll') || document.querySelector('#side .side-body'), fp = top.querySelector('.flow-pick');
  const ver = document.createElement('div'); ver.className = 'in-sw w-ver';
  ver.innerHTML = '<span class="in-k">Version</span><div class="seg" role="group" aria-label="Wallet version"><button data-wv="v1">Figma</button><button data-wv="v2">Redesign</button></div>';
  fp ? fp.after(ver) : top.prepend(ver);
  // Scenario switches: see the variations of the flow without clicking through to them
  const sc = document.createElement('div'); sc.className = 'in-sw w-ver w-sc';
  const SW2 = [['hist', 'History', [['on', 'With history'], ['empty', 'Empty']]], ['bal', 'Balance', [['ok', 'Enough'], ['low', 'Below minimum']]], ['active', 'Wallet', [['yes', 'Active'], ['no', 'Inactive']]], ['nafath', 'Nafath', [['yes', 'Verified'], ['no', 'Not verified']]], ['tint', 'Card circles', [['auto', 'Auto'], ['violet', 'Violet'], ['saudi', 'Saudi'], ['morocco', 'Morocco']]]];
  sc.innerHTML = '<span class="in-k">Scenario</span>' + SW2.map(([k, l, o]) => '<div class="w-scr"><span class="w-scl">' + l + '</span><div class="seg" role="group" aria-label="' + l + '" data-sk="' + k + '">' + o.map(([v, t]) => '<button data-v="' + v + '">' + t + '</button>').join('') + '</div></div>').join('');
  ver.after(sc);
  // keep both controls in the sidebar even if another script rebuilds or moves its content (hot reload, resize)
  const heal = () => {
    const body = document.querySelector('#side .side-body') || top, f = body && body.querySelector('.flow-pick');
    if (!ver.isConnected) { f ? f.after(ver) : body.prepend(ver); }
    if (!sc.isConnected || sc.previousElementSibling !== ver) ver.after(sc);
  };
  const side0 = document.getElementById('side'); if (side0) new MutationObserver(heal).observe(side0, { childList: true, subtree: true });
  const syncSc = () => sc.querySelectorAll('.seg').forEach(g => g.querySelectorAll('button').forEach(b => { const on = SC[g.dataset.sk] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
  sc.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; const k = b.parentElement.dataset.sk; SC[k] = b.dataset.v; if (k === 'bal') { const o = W.cur === 'MAD' ? 'SAR' : 'MAD'; Object.assign(W, walletData(W.cur)); W.stash[o] = walletData(o); } syncSc(); if (typeof draw === 'function') withFlip(() => draw()); });
  syncSc();
  const setVer = (v, redraw) => { V2 = v === 'v2'; document.body.dataset.wver = v; ver.querySelectorAll('button').forEach(b => { const on = b.dataset.wv === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); try { localStorage.setItem('wbk.wver', v); } catch (e) {} if (redraw && typeof draw === 'function') draw(); };
  ver.addEventListener('click', e => { const b = e.target.closest('button[data-wv]'); if (b) setVer(b.dataset.wv, true); });
  let v0 = 'v1'; try { v0 = localStorage.getItem('wbk.wver') || 'v1'; } catch (e) {} const qv = new URLSearchParams(location.search).get('ver'); if (qv === 'v1' || qv === 'v2') v0 = qv; setVer(v0, false);
  renderFlows(); tag();
  sel.addEventListener('change', () => { if (sel.value === 'wallet') FL['Wallet · Profile'][1](); });
  if (new URLSearchParams(location.search).get('flow') === 'wallet') { sel.value = 'wallet'; if (sel._refresh) sel._refresh(); sel.dispatchEvent(new Event('change')); }
})();
const rb = document.getElementById('reset'); if (rb) rb.addEventListener('click', () => { W = fresh0(); });
window.__W = () => W;   // for debugging
})();

// ---------- App-wide header blur: every full-screen page with a header gets the Upgrades header band ----------
// The page body scrolls under the header; once it moves, the header shows the same blur band (sticky .u-band) as Upgrades.
// Upgrades screens and the Redesign wallet page manage this themselves and are skipped.
(() => {
  const _drawGH = draw;
  draw = function () {
    _drawGH.apply(this, arguments);
    try {
      const sc = document.getElementById('screen'); if (!sc) return;
      const hdr = sc.querySelector(':scope > .hdr'), body = sc.querySelector(':scope > .body');
      // home = the My cards page: keeps its own header. Upgrades pages count as their own only when Upgrades has already put its
      // band on them (and the past-tickets deck): its success, order and send-result pages get the band from here.
      const own = S.screen === 'wwal' || S.screen === 'home' || S.screen === 'upastp' || (sc.classList.contains('u-app') && !!(body && body.querySelector(':scope > .u-band')));
      const ok = !own && hdr && body && hdr.offsetHeight === 122;
      // own pages have just set their header classes themselves, so arriving from a page with the band must not strip them
      if (!ok) { if (sc.dataset.gh) { delete sc.dataset.gh; if (!own) sc.classList.remove('u-blurhdr', 'u-scrolled'); sc.style.removeProperty('--gh-pt'); } return; }
      sc.classList.remove('u-blurhdr');
      const top0 = body.getBoundingClientRect().top - sc.getBoundingClientRect().top, pt = parseFloat(getComputedStyle(body).paddingTop) || 0;
      const pt0 = top0 < 1 ? Math.max(0, pt - 122) : pt;
      sc.style.setProperty('--gh-pt', pt0 + 'px'); sc.dataset.gh = '1'; sc.classList.add('u-blurhdr');
      if (!body.querySelector(':scope > .u-band')) body.insertAdjacentHTML('afterbegin', '<div class="u-pb u-band" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
      const upd = () => sc.classList.toggle('u-scrolled', body.scrollTop > 4); body.onscroll = upd; upd();
    } catch (e) { /* ignore */ }
  };
})();
