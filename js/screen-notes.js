// Short "You are on" notes for the Bookings flows (and the Cashless tickets page): one per screen or sheet, matched to what is on the phone.
// [title, what is here, what to try]. Anything without a note keeps the general panel from venue.js.
(function () {
const NOTES = {
  'uev@cashless': ['Event tickets', 'Entry tickets for this booking, with any Tap & Play card linked under its ticket.', 'Tap a ticket for its QR, a card row to open the card, or Send tickets.'],
  'uev:addons@cashless': ['Add-ons tab', 'Extras for this booking; empty when none were bought.', 'Tap Tickets to go back.'],
  'discover@upgrade': ['WBK Home', 'Home page. While upgrades are open, a banner offers them for your booking.', 'Tap See tickets, or the gold upgrade strip on the banner.'],
  'uhome@upgrade': ['WBK Home', 'Home page. While upgrades are open, a banner offers them for your booking.', 'Tap See tickets, or the gold upgrade strip on the banner.'],
  'ubook@upgrade': ['Bookings', 'Your bookings, with a gold upgrade strip on those that can be upgraded.', 'Tap the gold strip to upgrade, or a booking to see its tickets.'],
  'upastp': ['Past bookings', 'Your past events, each with its status and number of tickets.', 'Tap Order and invoice on an event, or Load more.'],
  'upinvp': ['Past order', 'The order summary and invoice for one past event.', ''],
  'umt@upgrade': ['My tickets', 'Your tickets grouped by tier, with an upgrade offer above them.', 'Tap the gold offer to upgrade, or a ticket to show its QR.'],
  'umt:addons@upgrade': ['Add-ons', 'Add-ons on this booking, or a prompt to add some if there are none.', 'Tap Explore add-ons, or View QR and Add more extras once bought.'],
  'umt:upgraded': ['Upgraded tickets', 'Your new tickets are here. The old ones are listed under Replaced tickets.', 'Tap a ticket for its QR, or the gold offer to upgrade more.'],
  'umt:ci': ['Checked in', 'Checked-in tickets sit in their own group and may still be upgraded.', 'Tap the gold offer to upgrade, or a ticket to view it.'],
  'umt:closed': ['Upgrades closed', 'Upgrades have closed for this event. Your tickets stay as they are.', 'Tap a ticket to open it.'],
  'umt:collapsed': ['Offer hidden', 'The upgrade offer is hidden. A small upgrade link sits below the tickets.', 'Tap See upgrade options.'],
  'uev@upgrade': ['Event tickets', 'Tickets for another booking. There is no upgrade offer on this page.', 'Tap a ticket to show its QR.'],
  'uptier': ['Choose a tier', 'Step 1 whenever the booking holds more than one tier. A tier that can’t move up is in the list, but off.', 'Tap a tier to choose its tickets.'],
  'upick': ['Select tickets', 'Only the tickets of one tier, to pick from. None is ticked to start with.', 'Tick tickets or tap Select all, then See upgrades.'],
  'ucfg': ['Choose your upgrade', 'See your view now, then the view, the zone and what you gain with each tier. Config > Upgrade page layout has three versions.', 'Pick a tier, then Continue. Tap the small map to see the venue bigger.'],
  'uadd': ['Add-ons', 'Optional add-ons to buy along with your upgrade, while a timer runs.', 'Add items with the plus button, or tap Skip add-ons.'],
  'urev': ['Review and pay', 'Check your upgrade, price details and payment method before paying.', 'Choose how to pay, then pay. Tap Edit to change your upgrade.'],
  'uproc': ['Confirming payment', 'Payment is being confirmed. Your tickets stay as they are until then.', ''],
  'ufail': ['Payment unsuccessful', 'The payment did not go through. Your tickets have not changed.', 'Tap Try again or Change method.'],
  'udone': ['Order confirmed', 'Your order summary, with the new tickets or add-ons you paid for.', 'Tap the bottom button to see your tickets or add-ons.'],
  'udone:refund': ['Partly refunded', 'One upgrade failed and was refunded. That original ticket is still valid.', 'Tap the bottom button to see your tickets.'],
  'uorig': ['Original order', 'Your original booking order. As a confirmation it can offer an upgrade.', 'Tap View my tickets.'],
  'ulock': ['Lock screen', 'Lock screen alerts from webook, Mail and WhatsApp for one message.', 'Tap the webook, Mail or WhatsApp alert to open it.'],
  'umail': ['Email message', 'The email for the message picked under Message moment in Config.', 'Tap the main button to open that step, or Inbox to go back.'],
  'rslock': ['Resell lock screen', 'The push and email alerts for the resell message picked under Messages in Config. Notify me confirmations are email only.', 'Tap the webook alert to open the app, or Mail to read the email.'],
  'rsmail': ['Resell email', 'The email for the resell message picked in Config. Tapping Notify me also sends one, shown as a Mail banner in the app.', 'Tap the main button to open that place in the app, or Inbox to go back.'],
  'uwa': ['WhatsApp message', 'The WhatsApp version of the message picked in Config.', 'Tap a button under the message, or the back arrow.'],
  'sheet:uqr@upgrade': ['Your ticket', 'A ticket with its QR code and entry details. Replaced tickets show no QR.', 'Tap Order and invoice to see the order.'],
  'sheet:uwb@upgrade': ['Your wristband', 'The QR to show at the venue counter to collect your wristband.', ''],
  'sheet:sintro@upgrade': ['Send your tickets', 'How sending works: choose tickets, choose how to send, they accept.', 'Tap Select tickets to continue.'],
  'sheet:u3tier': ['Ticket details', 'One tier up close: stage view, benefits, extra price and terms.', 'Tap Continue, or the total to see how it adds up.'],
  'sheet:ucmpall': ['Compare tiers', 'Your tier next to a higher one, with benefits and the extra price.', 'Change either tier from its list, then tap Close.'],
  'sheet:u3sum': ['Price breakdown', 'How your total adds up, including any upgrade fee, offer and add-ons.', 'Check the total, then tap the button below.'],
  'sheet:usum': ['Order summary', 'The add-ons you picked and the amount to pay.', 'Tap Review and pay.'],
  'sheet:uxdet': ['Add-on details', 'What one add-on is, its price and how many you want.', 'Set the quantity, then tap Done.'],
  'sheet:uaq': ['Add-on pass', 'The QR pass for an add-on you bought.', 'Tap Order and invoice to see the order.'],
  'sheet:ucur': ['Currency', 'Choose the currency prices are shown in. You are still charged in riyals.', 'Tap a currency.'],
  'sheet:ureprice': ['Total changed', 'Price or seats changed at checkout. Check this before you pay.', 'Tap Confirm and pay, or Edit to change your choice.'],
  'sheet:ubusy': ['High demand', 'Payment could not run due to high demand. You have not been charged.', 'Tap Try again.'],
  'sheet:u3exit': ['Leave upgrade', 'Asks you to confirm before leaving and clearing your choices.', 'Tap Leave to exit. Keep going or Continue to pay keeps you here.'],
  // Resell tickets: the Tribute Night booking, where the organiser hasn't opened resale yet
  'discover@resell': ['WBK Home', 'Home page. The big Tribute Night poster opens its sold-out event page.', 'Tap the Tribute Night poster to see the buyer side, or Bookings in the bottom bar.'],
  'uhome@resell': ['WBK Home', 'Home page. The Tribute Night poster in the carousel opens its sold-out event page.', 'Tap Bookings in the bottom bar.'],
  'ubook@resell': ['Bookings', 'Your Tribute Night booking with 3 GA tickets. Each resell purchase shows as its own booking above it, even for the same event.', 'Tap a booking to open its tickets.'],
  'umt@resell': ['My tickets', 'Your Tribute Night tickets, with Resell tickets and Send tickets at the bottom. Listed tickets show a Listed tag.', 'Tap Resell tickets. Switch Resell in Config to see it closed or open.'],
  'umt:addons@resell': ['Add-ons tab', 'Extras for this booking; empty when none were bought.', 'Tap Tickets to go back.'],
  'sheet:uresell': ['Resell isn’t open yet', 'The organiser hasn’t opened resell for this event, so you can ask for an alert instead. Gifts, resell and refunds aren’t mentioned: nothing can be resold yet.', 'Tap Notify me. The sheet stays open and shows the alert is on.'],
  'sheet:rsnotif': ['Notifications are off', 'Notify me needs phone notifications, so this comes first. No alert is saved until they are on. After Don’t Allow, the button opens the phone’s settings.', 'Tap Turn on notifications, then Allow. Switch Phone notifications in Config to try the other cases.'],
  'sheet:uresell:blocked': ['Can’t be resold', 'Resell is open, but this ticket is blocked. One fixed list of reasons, since the app doesn’t get the exact one. Sample tickets show a Gift and a Resell tag.', 'Tap Back. Set This ticket to Can be resold in Config to list instead.'],
  'eedp@resell': ['Sold-out event page', 'The buyer side: tickets are sold out and resell hasn’t opened.', 'Tap Notify me in the footer, then tap Alert on to turn it off.'],
  'eedp:open@resell': ['Event page, resell open', 'The buyer side: general sale is sold out, and fans’ resell tickets are on sale from each tier’s lowest price.', 'Tap Buy resell, or a ticket type.'],
  'etk@resell': ['Resell tickets', 'Listings from other fans. Buy takes a whole listing at its price per ticket. Only 1 listing per order: Buy on another swaps it.', 'Tap Buy on a listing, then Buy on another, then Next.'],
  'etpay@resell': ['Confirm and pay', 'The resell tickets you picked, the total and how you pay.', 'Pick a payment method, then pay.'],
  'etdone@resell': ['Tickets ready', 'Payment went through. The resell tickets are in your Tribute Night booking.', 'Tap View tickets to see them with a Resell tag.'],
  'rsel': ['Choose tickets to resell', 'Pick the tickets to list. Tickets already listed or checked in aren’t shown.', 'Select tickets, then Continue.'],
  'rprice': ['Set your price', 'Pick a price per ticket, from what you paid up to 50% more.', 'Choose a price, then Continue.'],
  'rrev': ['Review your listing', 'The tickets, their prices and what you get when they sell.', 'Drag Slide to List to the end.'],
  'rproc': ['Listing your tickets', 'The listing is being created; the next screen opens by itself.', 'Wait, or tap Cancel to go back.'],
  'rdone': ['Listed for resell', 'Your tickets are on sale. The steps show Listed, then Sold, then Paid out.', 'Tap Back to booking to see the Listed tag.'],
  'sheet:rmanage': ['Listed for resell', 'Shows the listing price, with the option to take the tickets off sale.', 'Tap Remove listing or Keep listing.'],
  'sheet:sintro@resell': ['Send your tickets', 'How sending works: choose tickets, choose how to send, they accept.', 'Tap Select tickets to continue.'],
  'discover@send': ['WBK Home', 'Home page with stories, search and banners; there is no booking card here.', 'Tap Bookings in the bottom bar.'],
  'discover@sendtp': ['WBK Home', 'Home page with stories, search and banners; there is no booking card here.', 'Tap Bookings in the bottom bar.'],
  'uhome@send': ['WBK Home', 'Home page with no booking card; only the way to Bookings is active here.', 'Tap Bookings in the bottom bar.'],
  'uhome@sendtp': ['WBK Home', 'Home page with no booking card; only the way to Bookings is active here.', 'Tap Bookings in the bottom bar.'],
  'ubook@send': ['Bookings', 'Your event bookings, with the number of tickets on each.', 'Tap a booking to open its tickets, or View past bookings.'],
  'ubook@sendtp': ['Bookings', 'Your Boulevard World booking, with its tickets and Tap & Play cards.', 'Tap the booking to open its tickets.'],
  'umt@send': ['My tickets', 'Your tickets for this event, plus any you have already sent.', 'Tap Show QR, Send tickets, or a Sent to row under a sent ticket.'],
  'umt:addons@send': ['Add-ons tab', 'Extras for this booking; empty when none were bought.', 'Tap Tickets to go back.'],
  'uev@send': ['Event tickets', 'Tickets for this booking, plus any you have already sent.', 'Tap Show QR on a ticket, or Send tickets.'],
  'uev@sendtp': ['Event tickets', 'Boulevard World tickets, with the Tap & Play cards bought along with them.', 'Tap Show QR, a card row to open the card, or Send tickets.'],
  'sheet:sintro@send': ['Send your tickets', 'Explains how to choose tickets, send them and wait for acceptance.', 'Tap Select tickets.'],
  'sheet:sintro@sendtp': ['Send your tickets', 'Explains how sending works, including the linked Tap & Play cards.', 'Tap Select tickets.'],
  'ssel@send': ['Choose tickets to send', 'Pick which tickets to send; checked-in tickets aren’t listed.', 'Tap tickets or Select all, then Continue. Help is at the top.'],
  'ssel@sendtp': ['Choose tickets to send', 'Pick tickets to send; a linked Tap & Play card can go with its ticket.', 'Select a ticket, set Send card with this ticket, then Continue.'],
  'sheet:swhy': ['Send tickets', 'Choose how to send the selected tickets.', 'Tap Via link or Via Email.'],
  'sinv@send': ['Send via email', 'Enter who gets the tickets and accept the terms.', 'Fill in both fields, tick I understand and agree, Slide to Send.'],
  'sinv@sendtp': ['Send via email', 'Enter who gets them, check the tickets and cards, and accept the terms.', 'Fill in both fields, tick I understand and agree, Slide to Send.'],
  'sheet:scontacts': ['Contacts', 'Your contacts list for picking who gets the tickets.', 'Search, or tap a contact to fill in the form.'],
  'sproc@send': ['Sending tickets', 'The transfer is in progress; the next screen opens by itself.', 'Wait, or tap Cancel to go back.'],
  'sproc@sendtp': ['Sending tickets', 'Tickets and any included cards are being sent.', 'Wait, or tap Cancel to go back.'],
  'ssent@send': ['Tickets sent', 'Shows what was sent and to whom; they still need to accept.', 'Tap Back to booking to see them under Sent tickets.'],
  'ssent@sendtp': ['Tickets sent', 'Shows the tickets and cards sent, and who needs to accept them.', 'Tap Back to booking to see them under Sent tickets.'],
  'slinkgen@send': ['Generating link', 'The share link is being made; the next screen opens by itself.', 'Wait, or tap Cancel.'],
  'slinkgen@sendtp': ['Generating link', 'A link is being made for the tickets and any included cards.', 'Wait, or tap Cancel.'],
  'slink@send': ['Link ready', 'The link to share; whoever opens it can claim the tickets.', 'Tap the link to copy it, or Back to booking.'],
  'slink@sendtp': ['Link ready', 'The link to share; whoever opens it can claim the tickets and cards.', 'Tap the link to copy it, or Back to booking.'],
  'sheet:sstat': ['Transfer status', 'Shows the transfer’s status; you can cancel it while it is pending.', 'To demo accept, tap Share link again or the Sent to card.'],
  'sheet:srev': ['Cancel sending', 'Confirms cancelling the transfer so the tickets come back to you.', 'Tap Yes, cancel it or No, keep it.'],
  'sheet:srdone': ['Already accepted', 'The receiver has accepted, so this transfer can’t be cancelled.', 'Tap Back to booking.'],
  'sheet:uqr@send': ['Your ticket', 'The ticket QR with its details and what it includes.', 'Tap Order and invoice.'],
  'sheet:uqr@sendtp': ['Your ticket', 'The entry ticket QR with its details and what it includes.', 'Tap Order and invoice.'],
  'sheet:uwb': ['Your wristband', 'QR for collecting the wristband at the venue; it is not for entry.', ''],
  'uorig@send': ['Order summary', 'The booking’s order, with each ticket and the invoice summary.', 'Tap View my tickets.'],
  'uorig@sendtp': ['Order summary', 'The booking’s order, with each ticket and the invoice summary.', 'Tap View my tickets.'],
  'home@sendtp': ['My card', 'The Tap & Play card with its rides, cash balance and activity.', 'Tap Show QR to Pay, or Share card under More actions.'],
  'qr@sendtp': ['Show QR to pay', 'The card’s QR code with its rides and cash balance.', 'Tap a balance to simulate use, or the card below to switch.'],
  'pickcard@sendtp': ['Select card to pay', 'Your cards; ones with no rides and no cash can’t be picked.', 'Pick a card to pay with.'],
  'allcards@sendtp': ['All cards', 'All your cards, filtered by zone and by active or inactive.', 'Tap a card to open it, or change the view at the top.'],
  'wpass@sendtp': ['Apple Wallet pass', 'The card as an Apple Wallet pass, ready to hold near a reader.', ''],
  'fam@sendtp': ['Share card', 'The card’s balance, its members and how sharing works.', 'Tap Add member.'],
  'sheet:fshare@sendtp': ['Share card', 'Choose how to invite someone to the card.', 'Tap Via link or Via Email.'],
  'finv@sendtp': ['Invite via email', 'Enter the email and name of the person to invite.', 'Pick a recent person or type, then Slide to Confirm.'],
  'sheet:fcontacts@sendtp': ['Contacts', 'Your contacts list for picking who to invite.', 'Search, or tap a contact to fill in the form.'],
  'fproc@sendtp': ['Sending invitation', 'The invite is being sent; the next screen opens by itself.', 'Wait, or tap Cancel.'],
  'fsent@sendtp': ['Invite sent', 'The invite is pending until they accept; it returns to Share card.', 'Wait, or tap Back to My cards.'],
  'flinkgen@sendtp': ['Generating link', 'The invite link is being made; the next screen opens by itself.', 'Wait, or tap Cancel.'],
  'flink@sendtp': ['Link ready', 'The invite link; the person must accept before using the card.', 'Tap the link to copy it, or Share link.'],
  'sheet:fios@sendtp': ['Share link', 'A phone-style share sheet for sending the card invite link.', 'Tap Messages or a person to see the message.'],
  'fmsg@sendtp': ['Link in Messages', 'The invite link as a sent message; it soon returns to Share card.', 'Tap They reply to see their possible answers.'],
  'fnotif@sendtp': ['Invite reply', 'Sample notifications for an accepted or declined invite.', 'Tap a notification to see the result on Share card.'],
  'sheet:frevoke@sendtp': ['Revoke link', 'Confirms revoking the invite link so no one can claim the card.', 'Tap Yes, revoke or Keep link.'],
  'sheet:fremove@sendtp': ['Remove member', 'Confirms removing a person, so they can no longer pay with the card.', 'Tap the Yes button to remove, or the No button to keep.'],
  'sheet:cashuse@sendtp': ['Where cash works', 'Lists the places in the venue that take the card’s cash.', 'Tap Payment help or Got it.'],
  'sheet:paysupport@sendtp': ['Payment help', 'Steps to try when a payment doesn’t work at a stall.', 'Tap Cash info to see where cash works.'],
  'sheet:faq@sendtp': ['FAQs', 'Short answers about the card, rides and cash.', 'Tap a question to read the answer.'],
  'sheet:activity@sendtp': ['Recent activity', 'The card’s history of packages and cash.', 'Switch between Packages and Cash.'],
  'sheet:remove@sendtp': ['Remove card', 'Confirms removing the card, with a warning if it still has a balance.', 'Tap Keep card or Remove card.'],
  'sheet:zone@sendtp': ['Add card', 'Choose the zone where a new card will be used.', 'Pick a zone, then Continue.'],
  'sheet:nextday@sendtp': ['Next rides', 'Today’s rides are used up; offers to start the next package.', 'Tap Start package.'],
  'rlock': ['Lock screen', 'The receiver\'s locked phone. Jayant\'s invite arrives here as a message or email.', 'Tap the notification to open it.'],
  'rmsg': ['Invite message', 'A message from Jayant with a link to claim the tickets he sent.', 'Tap the link to open the invite.'],
  'rmsg@sendtp': ['Invite message', 'Jayant\'s message with a link to claim the tickets and any Tap & Play cards with them.', 'Tap the link to open the invite.'],
  'rmsg:shared': ['Invite message', 'A message from Jayant with a link to accept the card he is sharing.', 'Tap the link to open the invite.'],
  'rmail': ['Invite email', 'An email saying Jayant sent tickets, and that they become yours when you accept.', 'Tap Accept tickets in the app.'],
  'rmail@sendtp': ['Invite email', 'An email listing the tickets sent, any cards with them, and how to accept.', 'Tap Accept to open the invite.'],
  'rmail:shared': ['Invite email', 'An email inviting you to use Jayant\'s card, with what you can spend on it.', 'Tap Accept invite in the app.'],
  'rland': ['Ticket invite', 'Shows the tickets Jayant sent. They become yours when you accept.', 'Tap Accept or Decline.'],
  'rland@sendtp': ['Ticket invite', 'Shows the tickets and any cards sent. Cards become yours with their balance.', 'Tap Accept or Decline.'],
  'rland:shared': ['Shared card invite', 'Shows the card Jayant invited you to use and how sharing works.', 'Tap Accept invite or Decline.'],
  'sheet:rtdecline': ['Decline invite', 'Asks you to confirm. Everything in the invite goes back to Jayant.', 'Tap Yes, decline or No, go back.'],
  'rrej': ['Invite declined', 'Confirms you declined. You can ask Jayant for a new invite.', 'Tap Done to return to the lock screen.'],
  'rerr': ['Invite unavailable', 'The invite has expired or is no longer valid, so it cannot be accepted.', 'Tap Close to return to the lock screen.'],
  'ubook:received': ['Received booking', 'Bookings on the receiver\'s phone, showing the tickets just accepted.', 'Tap the booking to see your tickets.'],
  'uev:received': ['Received tickets', 'The tickets are now yours, with any card or wristband linked under its ticket.', 'Tap Show QR, a linked card, or Send tickets.'],
  'sheet:uqr:received': ['Your ticket', 'The ticket\'s entry QR and details, with Jayant\'s name at the bottom.', ''],
  'home:received': ['Received card', 'A card sent with your ticket is yours: see its balance and top it up.', 'Tap the add button under the balance, or Show QR to Pay.'],
  'home:shared': ['Shared card', 'Jayant\'s shared card is spend only. Only he can add to it.', 'Tap Show QR to Pay, or Shared by to see members.'],
  'qr:shared': ['Show QR to pay', 'The shared card’s QR, the same one the owner uses, with the balances you can spend.', 'Tap a balance to simulate a scan or payment.'],
  'fam:shared': ['Share card', 'Shows the card owner, you as a member, and how sharing works.', 'Tap Leave to stop using this card.'],
  'sheet:rleave': ['Leave card', 'Asks you to confirm leaving. Jayant can invite you again later.', 'Tap Yes, leave or Stay on card.'],
  'wpass': ['Apple Wallet pass', 'The card as an Apple Wallet pass, ready to hold near a reader.', ''],
  'upastp@sendtp': ['Past bookings', 'Earlier events marked as attended, no show or cancelled.', 'Tap Order and invoice, or change the view at the top.'],
  'upastp@send': ['Past bookings', 'Earlier events marked as attended, no show or cancelled.', 'Tap Order and invoice, or change the view at the top.'],
  'upinvp@sendtp': ['Order summary', 'The order and invoice summary for a past booking.', 'Close to return to Past bookings.'],
  'upinvp@send': ['Order summary', 'The order and invoice summary for a past booking.', 'Close to return to Past bookings.'],
  'ucfg:addons': ['Add extras', 'Pick add-ons for this booking. The total shows below.', 'Add items with the plus button, then Continue.'],
  'urev:addons': ['Review and pay', 'Check your add-ons, price details and payment method before paying.', 'Choose how to pay, then pay. Tap Edit extras to change them.'],
  // Existing design, Ticket Upgrades flow (the rest of the flow, from the ticket choice on, is the DS3 one above)
  'x:home': ['WBK Home', 'The existing home page. While upgrades are open, a banner for your booking offers them.', 'Tap Ticket upgrade available, or the banner to open the booking.'],
  'x:home:off': ['WBK Home', 'Upgrades are sold out, so the booking card shows without an upgrade offer.', 'Tap the booking to open it.'],
  'x:home:closed': ['WBK Home', 'Upgrades are closed. The booking keeps its banner, without the upgrade strip.', 'Tap the banner to open the booking.'],
  'x:intro': ['Upgrade your tickets', 'The DS3 explainer sheet. It shows once per session, before the ticket choice.', 'Tap See upgrades to choose tickets.'],
  'x:tix': ['Booking tickets', 'Your tickets for this booking, with an upgrade banner on top. Its second line follows Phase and Stock in Config.', 'Tap the banner to upgrade, or a ticket to open it.'],
  'x:tix:off': ['Booking tickets', 'Upgrades are closed or sold out, so there is no banner (a short note shows when closed).', 'Tap a ticket to open it.'],
  'x:details': ['Booking', 'The existing booking page: order and event details.', 'Open the Tickets tab to see the upgrade banner.'],
};
// where the Existing design is: its home is drawn here, its booking pages live in a frame, and the upgrade flow after the ticket choice is a DS3 frame inside that
function exKey() {
  if (document.body.dataset.flow !== 'upgrade' || (document.body.dataset.sub || 'upgrade') !== 'upgrade') return null;
  const U = window.__uCtx().U, off = U.phase === 'closed' || U.stock === 'none';
  if (S.sheet === 'uintro') return 'x:intro';
  const fr = document.querySelector('iframe.existing-frame:not(.sheet)');
  if (!fr) return S.screen === 'discover' ? (U.phase === 'closed' ? 'x:home:closed' : off ? 'x:home:off' : 'x:home') : null;
  try {
    const rc = fr.contentDocument.querySelector('iframe.revcard');
    if (rc) { const k = rc.contentWindow.eval('S.screen'); return NOTES[k] ? k : null; }
    const s = fr.contentWindow.EXISTING.S;
    return s.screen === 'details' ? (s.tab === 'tickets' ? (off ? 'x:tix:off' : 'x:tix') : 'x:details') : null;
  } catch (e) { return null; }
}
function noteKey() {
  const flow = document.body.dataset.flow, sh = S.sheet, sc = S.screen;
  if (document.body.dataset.design === 'existing') return exKey();
  const c = typeof cur === 'function' ? cur() : null, card = c && c.shared ? 'shared' : c && c.received ? 'received' : '';
  const rcv = RSCREENS.includes(sc) || sh === 'rtdecline' || sh === 'rleave' || (card === 'shared' && ['home', 'qr', 'fam'].includes(sc));
  if (flow === 'cashless' && !rcv && !sh && sc === 'uev') { const y = window.__uCtx(); return y.evFrom ? 'uev:received' : y.U.evTab === 'addons' ? 'uev:addons@cashless' : 'uev@cashless'; }
  if (flow !== 'upgrade' && !rcv) return null;
  const x = window.__uCtx(), U = x.U;
  const inv = RSCREENS.includes(sc) || sh === 'rtdecline' ? rInv(R.cur) : null;
  const sub = inv ? (tpInfo(inv) ? 'sendtp' : 'send') : document.body.dataset.sub || 'upgrade';
  const first = list => list.find(k => NOTES[k]) || null;
  const both = base => [base + '@' + sub, base];
  if (sh === 'uresell' && U.resale === 'on') return 'sheet:uresell:blocked';   // resell open, this ticket can't be resold
  if (sh) {
    const from = sh === 'uqr' && x.qrFrom ? ['sheet:uqr:received'] : [];
    return first(from.concat(both('sheet:' + sh)));
  }
  if (inv && ['rmsg', 'rmail', 'rland'].includes(sc)) {
    if (sc === 'rland' && !['new', 'opened'].includes(rState(inv))) return rState(inv) === 'rejected' ? 'rrej' : rState(inv) === 'accepted' ? null : 'rerr';
    if (!inv.tix) return first([sc + ':shared']);
    return first(sub === 'sendtp' ? [sc + '@sendtp', sc] : [sc]);
  }
  if (card && ['home', 'qr', 'fam'].includes(sc) && NOTES[sc + ':' + card]) return sc + ':' + card;
  if ((sc === 'uev' && x.evFrom) || (sc === 'ubook' && x.anyFrom)) return first([sc + ':received']);
  if (sc === 'umt') {
    const v = sub !== 'upgrade' ? (U.mtTab === 'addons' ? 'addons' : '')
      : U.phase === 'closed' ? 'closed' : U.mtTab === 'addons' ? 'addons' : U.orders.length ? 'upgraded' : x.hidden ? 'collapsed' : x.ci ? 'ci' : '';
    return first(v ? both('umt:' + v).concat('umt:' + v + '@upgrade') : both('umt'));
  }
  if (sc === 'eedp' && U.resale === 'on') return first(both('eedp:open'));   // Resell tickets sub flow: resell open on the event page
  if (sc === 'udone' && U.last && U.last.refunded) return first(both('udone:refund'));
  if ((sc === 'ucfg' || sc === 'urev') && x.addOnly) return sc + ':addons';
  return first(both(sc));
}
const general = window.updateIntroInfo;
window.updateIntroInfo = function () {
  const box = document.querySelector('#intro .in-now'), key = box && window.__uCtx ? noteKey() : null;
  if (!key) return general.apply(this, arguments);
  if (box.dataset.sig === 'note|' + key) return; box.dataset.sig = 'note|' + key;
  const [title, what, act] = NOTES[key];
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const rows = el('div', 'in-rows');
  if (act) { const r = el('div', 'in-row'); r.append(el('span', '', 'Try'), el('p', '', act)); rows.append(r); }
  box.replaceChildren(el('span', 'in-k', key.startsWith('sheet:') ? 'Sheet open' : 'You are on'), el('b', '', title), el('p', '', what), rows);
  if (box.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) box.animate([{ opacity: .4, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
};
// the Flow, Sub flow and Design switches change these without always redrawing the phone
new MutationObserver(() => updateIntroInfo()).observe(document.body, { attributes: true, attributeFilter: ['data-flow', 'data-sub', 'data-design'] });
updateIntroInfo();
// the Existing booking pages live in a frame that does not redraw this page: look again now and then (a repeat of the same note changes nothing)
setInterval(() => { if (document.body.dataset.design === 'existing') updateIntroInfo(); }, 600);
})();
