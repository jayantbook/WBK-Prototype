// EXISTING design: resell tickets, started from the Resell button on a ticket (preview carousel).
// Built from the existing screens' own parts: the ticket picker sheet, the bottom sheet, the confirmation page.
// Resale open or not follows the Resale switch of the sidebar (saved in localStorage by the prototype).
// Steps: Select tickets > Set your price > Review listing > Listed. A listed ticket shows a tag and Remove listing.
// Loads after existing.js and before receiver.js, which starts the page.
(function () {
'use strict';
const X = window.EXISTING, { V, ON, ic, nav, ticket, draw, go, sar, toast } = X;
const S = () => X.S;
const cfg = () => { try { return JSON.parse(localStorage.getItem('wbk.tu.v1')) || {}; } catch (e) { return {}; } };
const open = () => cfg().resale === 'on';

const BASE = 210.75;   // price paid per ticket in this booking
const PRICES = [['same', 1, 'Same price', 'Sells fastest'], ['x125', 1.25, '25% more', ''], ['x15', 1.5, '50% more', 'Highest allowed']];
const each = p => Math.round(BASE * (PRICES.find(x => x[0] === p) || PRICES[0])[1] * 100) / 100;
const money = v => '<span class="rs-m">' + sar + v.toFixed(2) + '</span>';   // symbol and amount stay on one line
const tix = n => n + (n === 1 ? ' ticket' : ' tickets');
const picked = () => S().rsSel || [];
const sellable = () => X.left();   // still yours, not sent, not already listed
const grab = '<div class="grab"></div>';

// 1. Select tickets: the Send picker, worded for resale
V.rsel = () => {
  const list = sellable(), n = picked().length;
  return `<div class="sheet">${grab}${nav('Resell tickets', { close: 1, act: 'rs-back' })}
    <div class="scroll"><p class="rs-intro">Choose the tickets to list for sale. One ticket type per listing.</p>
    <div class="grp"><div class="grp-h">GA3<button data-a="rs-all">${n && n === list.length ? 'Deselect all' : 'Select all'}</button></div>${list.map(t => ticket(t, { pick: 1, picked: picked().includes(t.seat), act: 'rs-pick' })).join('')}</div></div>
    <div class="actions">${n ? `<h3 aria-live="polite">Resell ${tix(n)}</h3><button class="btn pink" data-a="rs-price">Continue</button>` : '<p class="hint">Select tickets to proceed</p>'}</div></div>`;
};

// 2. Set your price: three fixed prices, capped at 50% more than paid
V.rprice = () => {
  const n = picked().length, p = S().rsP || 'same';
  return `<div class="sheet">${grab}${nav('Set your price', { act: 'rs-sel' })}
    <div class="scroll"><div class="pad" style="padding-bottom:16px"><div class="h24">Price per ticket</div>
      <p class="rs-sub">You paid ${money(BASE)} per ticket. You can ask up to 50% more.</p>
      <div class="rs-opts" role="radiogroup" aria-label="Price per ticket">${PRICES.map(([k, , l, tag]) => `<button class="rs-opt${k === p ? ' on' : ''}" role="radio" aria-checked="${k === p}" data-a="rs-p" data-k="${k}"><span class="rs-dot" aria-hidden="true"></span><span class="rs-ol"><b>${l}</b>${tag ? `<small>${tag}</small>` : ''}</span><b class="rs-pr">${money(each(k))}</b></button>`).join('')}</div></div></div>
    <div class="actions"><div class="rs-tot"><span>You get for ${tix(n)}</span><b>${money(each(p) * n)}</b></div><button class="btn pink" data-a="rs-review">Continue</button></div></div>`;
};

// 3. Review listing: what is listed, at what price, and the agreement
V.rrev = () => {
  const s = S(), n = picked().length, p = s.rsP || 'same';
  return `<div class="sheet">${grab}${nav('Review listing', { act: 'rs-price' })}
    <div class="scroll"><div class="pad" style="padding-bottom:16px"><div class="h24">List ${tix(n)} for sale</div>
      <div class="card" style="margin-inline:0">${X.evRowWhen()}<h4>Tickets (${n})</h4>${X.seatLines(picked().slice().sort(), [])}
        <div class="rs-rows"><div><span>Price per ticket</span><b>${money(each(p))}</b></div><div class="rs-get"><span>You get when ${n === 1 ? 'it sells' : 'they sell'}</span><b>${money(each(p) * n)}</b></div></div></div>
      <div class="warn"><div class="m">${ic.warn}<span>Once a buyer pays, the ${n === 1 ? 'ticket moves' : 'tickets move'} to them and your QR stops working. You can remove the listing any time before ${n === 1 ? 'it sells' : 'they sell'}.</span></div><button class="a" data-a="rs-agree" role="checkbox" aria-checked="${!!s.rsAgree}"><span class="box${s.rsAgree ? ' on' : ''}">${s.rsAgree ? ic.check : ''}</span>I understand and agree</button></div></div></div>
    <div class="foot"><button class="btn pink" data-a="rs-list" ${s.rsAgree ? '' : 'aria-disabled="true"'}>${s.rsBusy ? '<span class="dots"><i></i><i></i><i></i></span>' : 'List for sale'}</button></div></div>`;
};

// 4. Listed: the same confirmation page as Tickets sent
V.rdone = () => {
  const seats = S().rsDone || [], n = seats.length;
  return `<div class="sheet">${grab}${nav('', { close: 1, help: 1, act: 'details' })}
    <div class="scroll"><div class="ok">${ic.checkBig}</div><h1 class="title">${n === 1 ? 'Ticket listed for sale' : tix(n) + ' listed for sale'}</h1><p class="subt">We’ll tell you when ${n === 1 ? 'it sells' : 'they sell'}</p>
      <div class="card">${X.evRowWhen()}<h4>Tickets (${n})</h4>${X.seatLines(seats, [])}<div class="rs-rows"><div class="rs-get"><span>You get when ${n === 1 ? 'it sells' : 'they sell'}</span><b>${money(each(S().rsP || 'same') * n)}</b></div></div></div>
      <p class="note">${n === 1 ? 'It stays' : 'They stay'} in your booking with a Listed for sale tag. You can remove the listing any time before ${n === 1 ? 'it sells' : 'they sell'}.</p></div>
    <div class="foot"><button class="btn light" data-a="rs-share">Share listing</button><button class="btn" data-a="details">Back to booking</button></div></div>`;
};

// bottom sheets over the ticket: resale not open yet, and remove a listing
const bsheet = (title, text, yes, yesL, no, noL) => `<div class="dim"><div class="bs" role="dialog" aria-labelledby="rsT">${grab}<div class="ico">${ic.warnBig}</div><h3 id="rsT">${title}</h3><p>${text}</p>
  <div class="foot"><button class="btn ${yes === 'rs-notify' ? 'pink' : 'light'}" data-a="${yes}">${yesL}</button><button class="btn" data-a="${no}">${noL}</button></div></div></div>`;
V.rclosed = () => V.preview() + bsheet('Resale isn’t open yet', 'The organiser hasn’t opened resale for this event. Your ticket is still valid.', 'rs-notify', 'Notify me', 'rs-back', 'Not now');
V.rremove = () => V.preview() + bsheet('Remove listing?', 'Your ticket goes off sale and stays yours.', 'rs-removeyes', 'Yes, remove it', 'rs-back', 'No, keep it');

// the Resale switch can change while a page is open
window.addEventListener('storage', e => { if (e.key === 'wbk.tu.v1' && S().screen === 'rclosed' && open()) go('preview'); });

Object.assign(ON, {
  resell: el => { const seat = +el.dataset.seat; if (open()) go('rsel', { tk: seat, rsSel: [seat], rsP: 'same', rsAgree: false, rsBusy: false }); else go('rclosed', { tk: seat }); },
  'rs-back': () => go('preview'),
  'rs-sel': () => go('rsel'),
  'rs-pick': el => { const seat = +el.dataset.seat, s = picked(); S().rsSel = s.includes(seat) ? s.filter(x => x !== seat) : s.concat(seat); draw(); },
  'rs-all': () => { const all = sellable().map(t => t.seat); S().rsSel = picked().length === all.length ? [] : all; draw(); },
  'rs-price': () => { if (picked().length) go('rprice'); },
  'rs-p': el => { S().rsP = el.dataset.k; draw(); },
  'rs-review': () => go('rrev', { rsAgree: false, rsBusy: false }),
  'rs-agree': () => { S().rsAgree = !S().rsAgree; draw(); },
  'rs-list': el => {
    const s = S(); if (s.rsBusy) return;
    if (!s.rsAgree) { X.toAgree(el); return; }
    s.rsBusy = true; draw();
    setTimeout(() => { const p = each(s.rsP || 'same').toFixed(2); s.tickets.forEach(t => { if (picked().includes(t.seat)) t.listed = p; }); s.rsDone = picked().slice().sort(); s.rsBusy = false; go('rdone'); }, 1200);
  },
  'rs-share': () => toast('Link copied', 'Share it so friends can buy your tickets'),
  'rs-notify': () => { go('preview'); toast('We’ll let you know', 'You’ll get a notification when resale opens'); },
  'rs-remove': el => go('rremove', { tk: +el.dataset.seat }),
  'rs-removeyes': () => { const t = S().tickets.find(x => x.seat === S().tk); if (t) delete t.listed; go('preview'); toast('Listing removed', 'Your ticket is off sale and still yours'); }
});
})();
