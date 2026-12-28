/* Homepage V2, step 4: search and AI mode (plan: Docs/Roadmaps/homepage-v2.md, section 8). Styles: css/home-ai.css
   No AI runs here. The answers are written by us and filled from the sample events, tables and hotels, so the idea can be tested.
   One AI, two doors: the search box (names give results at once, a sentence gets an answer on top) and the round button (knows the page it is on).
   Views of the home screen: S.h2x = 'find' (search) and 'ai' (the conversation). js/home-v2.js draws them and hands over its helpers (use).
     understand(text)  what was asked: kind, day, budget, people, dates, or a question about a booking, a refund, a visa
     answer(q)         one short line, real cards with a reason, two or three next steps
     plan              several parts, each with its price and refund rule, one total. Ends in the app's own Review and pay (js/review-pay.js)
   AI never pays, bids or sends tickets; bookings are only read after the person allows it. 
   Arabic is parked (owner, 27 Dec 2026): ARABIC below is false. The Arabic answers are written and work right to left when it is true.
   SAMPLE: parking price, travel times, venue and refund rules. The Arabic wording needs a native check. */
(function () {
'use strict';
if (typeof SCREENS === 'undefined' || !window.RPAY || !window.EBUY) return;
const ARABIC = false;
let H = null, th = [], busy = 0, allow = false, wait = null, from = 0, ctx = '';   // th: the conversation; ctx: 'Bookings' when opened from there
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const I = (n, s = 20) => '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (LUCIDE[n] || '') + '</svg>';
const T = (ar, en, a) => (ar ? a : en);
const say = m => 'data-act="tabtoast" data-m="' + m + ' opens here"';

// ---------- words, days and money in the language of the question ----------
const dOf = o => { const d = new Date(TODAY0); d.setDate(d.getDate() + o); return d; };
const dayT = (o, ar) => (ar ? (o === 0 ? 'الليلة' : o === 1 ? 'بكرة' : dOf(o).toLocaleDateString('ar-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })) : o === 0 ? 'Tonight' : o === 1 ? 'Tomorrow' : dayAt(o).join(' '));
const timeT = (t, ar) => (ar ? '<bdi>' + t.replace(' PM', ' م').replace(' AM', ' ص') + '</bdi>' : t);
const KIND = { concert: ['concert', 'concerts', 'حفلة', 'حفلات'], match: ['match', 'matches', 'مباراة', 'مباريات'], show: ['show', 'shows', 'مسرحية', 'مسرحيات'], food: ['table', 'tables', 'طاولة', 'طاولات'], exp: ['experience', 'experiences', 'تجربة', 'تجارب'], hotel: ['hotel', 'hotels', 'فندق', 'فنادق'], any: ['event', 'events', 'فعالية', 'فعاليات'] };
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], MONAR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const NUM = { two: 2, three: 3, four: 4, five: 5, six: 6, 'شخصين': 2, 'لثلاثة': 3, 'ثلاثة': 3, 'لأربعة': 4, 'أربعة': 4, 'لخمسة': 5, 'خمسة': 5 };
const WD = [/sunday|الأحد|الاحد/, /monday|الاثنين|الإثنين/, /tuesday|الثلاثاء/, /wednesday|الأربعاء|الاربعاء/, /thursday|الخميس/, /friday|الجمعة/, /saturday|السبت/];
const next = wd => ((wd - TODAY0.getDay()) + 7) % 7;

function understand(text) {
  const arq = /[\u0600-\u06ff]/.test(text), ar = ARABIC && arq, t = text.toLowerCase().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[’‘]/g, "'"), q = { text, ar }, has = r => r.test(t);
  if (arq && !ARABIC) return Object.assign(q, { ask: 'arabic' });
  // about a booking, a rule or a person first: these never search
  if (has(/talk to (a |some)?(person|one)|human|agent|support|موظف|شخص حقيقي|خدمة العملاء/)) return Object.assign(q, { ask: 'person' });
  if (has(/visa|passport|تأشيرة|فيزا/)) return Object.assign(q, { ask: 'visa' });
  if (has(/refund|can't go|cannot go|cancel my|استرداد|استرجاع|ما أقدر أروح/)) return Object.assign(q, { ask: 'refund' });
  if (has(/which gate|what gate|my gate|بوابة/)) return Object.assign(q, { ask: 'gate' });
  if (has(/\bpark(ing)?\b|موقف|مواقف/)) return Object.assign(q, { ask: 'park' });
  if (has(/when should i leave|leave home|متى (أطلع|اطلع|أمشي)/)) return Object.assign(q, { ask: 'leave' });
  if (has(/\bbags?\b|شنطة|حقيبة/)) return Object.assign(q, { ask: 'bag' });
  // dates: "3-7 January"
  const m = t.match(/(\d{1,2})\s*(?:-|–|to|until|إلى|الى|لين)\s*(\d{1,2})\s*(?:of\s*)?([a-z]{3,9}|[\u0600-\u06ff]{4,8})/);
  if (m) { const k = MON.indexOf(m[3].slice(0, 3)), i = k >= 0 ? k : MONAR.indexOf(m[3]); if (i >= 0) { const now = TODAY0, y = now.getFullYear() + (i < now.getMonth() ? 1 : 0), o = d => Math.round((new Date(y, i, +d) - now) / 864e5), a = o(m[1]), b = o(m[2]); if (b > a && b >= 0) q.range = [a, b]; } }
  if (has(/tonight|today|الليلة|اليوم/)) q.days = [0], q.dl = T(ar, 'Tonight', 'الليلة');
  else if (has(/tomorrow|بكرة|بكرا|غد/)) q.days = [1], q.dl = T(ar, 'Tomorrow', 'بكرة');
  else if (has(/weekend|ويكند|نهاية الأسبوع/)) q.days = TODAY0.getDay() === 6 ? [0] : [next(5), next(6)], q.dl = T(ar, 'This weekend', 'نهاية الأسبوع');
  else { const w = WD.findIndex(r => r.test(t)); if (w >= 0) q.days = [next(w)], q.dl = dayT(next(w), ar); }
  const p = t.match(/(?:under|below|less than|max|up to|بأقل من|أقل من|اقل من|تحت)\s*(?:sar|ر\.?س|ريال)?\s*(\d{2,5})/); if (p) q.max = +p[1];
  const n = t.match(/(?:for|لـ?)\s*(\d{1,2})\b(?!\s*(?:-|–|jan|sar|ريال))/), w = Object.keys(NUM).find(k => t.includes(k)); if (n) q.n = +n[1]; else if (w) q.n = NUM[w];
  q.fam = has(/kid|famil|child|أطفال|اطفال|عائل/);
  q.kind = has(/dinner|eat|restaurant|table|عشاء|مطعم|طاولة/) && !has(/plan|خطط|رتب/) ? 'food' : has(/hotel|stay|فندق|سكن/) ? 'hotel' : has(/concert|music|singer|حفل/) ? 'concert' : has(/match|football|game|مباراة|ماتش/) ? 'match' : has(/theat|play\b|comedy|مسرح|كوميد/) ? 'show' : has(/experience|activity|tour|تجربة|نشاط/) ? 'exp' : '';
  q.plan = has(/\bplan\b|خطط|رتب/); q.what = has(/what'?s on|something|anything|fun\b|to do|وش فيه|ايش فيه|شي حلو/);
  return q;
}
// is this a sentence (for AI) or a name (for search)?
const sentence = t => { const q = understand(t); return !!(q.ask || q.range || q.plan || q.max || (t.trim().split(/\s+/).length >= 3 && (q.kind || q.days || q.what || q.fam))); };

// ---------- result row: the same facts as the card, in one line of a list. Used by search and by the answers ----------
const at0 = (e, q) => { const l = q && q.days || (q && q.range ? Array.from({ length: q.range[1] - Math.max(0, q.range[0]) + 1 }, (_, i) => Math.max(0, q.range[0]) + i) : null), hit = l && l.find(o => o >= e.from && o <= (e.to == null ? e.from : e.to)); return hit == null ? Math.max(0, e.from) : hit; };
function row(e, q, why) {
  const ar = q && q.ar, L = (c, t) => (t ? '<span class="' + c + '">' + t + '</span>' : ''), name = '<bdi>' + H.name(e) + '</bdi>', pr = n => H.amt(n);
  const when = e.kind === 'food' || e.kind === 'hotel' ? '' : e.kind === 'exp' ? (q && q.dl ? q.dl : T(ar, 'Next: ' + e.next, 'متاحة قريبًا')) : e.open ? T(ar, 'Open ' + e.open[0] + ' to ' + e.open[1], 'من ' + timeT(e.open[0], 1) + ' إلى ' + timeT(e.open[1], 1)) : dayT(at0(e, q), ar) + ' · ' + timeT(e.time, ar);
  const sub = e.kind === 'food' ? '<bdi>' + e.food + ' · ' + e.at + '</bdi>' : e.kind === 'hotel' ? T(ar, e.rate + ' · ' + e.stars + '-star · ' + e.km + ' km away', '<bdi>' + e.rate + '</bdi> · ' + e.stars + ' نجوم') : '<bdi>' + e.at + '</bdi>';
  if (window.H2LOOK && H2LOOK.on()) {   // the new look: the card's own picture with the service it belongs to, then name, when (or how good), where, and the price said the way the card says it
    const sv = { concert: 'Concerts', match: 'Sports', sport: 'Sports', show: 'Theater', exp: 'Experiences', food: 'Restaurants', hotel: 'Hotels', zone: 'Seasons and zones' }[e.kind], st = r => (r ? '<span class="h5-st">' + wi('star', 13) + '<b>' + r + '</b></span>' : ''), R = H2LOOK.rate(e), sh = t => t.replace(/:00(?= [AP]M)/g, ''), op = e.open && !(q && (q.days || q.range)) ? H2LOOK.open(e) : null;
    const line = e.kind === 'food' ? st(R) + '<bdi>' + e.food + '</bdi>' : e.kind === 'hotel' ? st(e.rate) + T(ar, e.stars + '-star', e.stars + ' نجوم') : e.kind === 'exp' ? st(e.rate) + sh(when.replace('Next: ', '')) : e.open ? st(R) + (op == null || ar ? sh(when) : op === 1 ? '<span class="h5-on">Open now</span>' : 'Opens ' + (op ? 'tomorrow ' : '') + e.open[0].replace(':00', '')) : when;
    const place = e.kind === 'hotel' ? T(ar, e.km + ' km from the centre', e.km + ' كم من المركز') : '<bdi>' + e.at + '</bdi>', n = e.kind === 'food' ? H2LOOK.each(e) : e.p, lab = e.kind === 'food' ? T(ar, 'About', 'حوالي') : e.kind === 'hotel' ? T(ar, 'a night', 'لليلة') : e.kind === 'exp' || e.kind === 'zone' ? T(ar, 'each', 'للشخص') : e.tag === 'rs' ? T(ar, 'Resell', 'إعادة بيع') : T(ar, 'From', 'من');
    return '<button class="h5-row n' + (e.tag === 'out' ? ' is-out' : '') + '" ' + H.open(e) + '><span class="h5-pc"><span class="h2-pic">' + H.pic(e) + '</span>' + (sv && H.icon ? '<i data-s="' + sv + '" aria-hidden="true">' + H.icon(sv) + '</i>' : '') + '</span><span class="h5-rt">' + L('h2-t', name) + '<span class="h5-l">' + line + '</span>' + L('h2-s', place) + (why ? '<span class="h5-why">' + why.replace(/ (AM|PM) and (.+) \1$/, ' and $2 $1') + '</span>' : '') + '</span>'
      + (e.tag === 'out' ? '<span class="h5-rp"><small>Sold out</small></span>' : n ? '<span class="h5-rp"><small>' + lab + '</small>' + pr(n) + '</span>' : '') + '</button>';
  }
  return '<button class="h5-row" ' + H.open(e) + '><span class="h2-pic">' + H.pic(e) + '</span><span class="h5-rt">' + L('h2-w', when) + L('h2-t', name) + L('h2-s', sub) + (why ? '<span class="h5-why">' + why + '</span>' : '') + '</span>' + (e.tag === 'out' ? '<span class="h5-rp"><small>Sold out</small></span>' : e.p ? '<span class="h5-rp"><small>' + (e.kind === 'hotel' ? T(ar, 'a night', 'لليلة') : T(ar, 'From', 'من')) + '</small>' + pr(e.p) + '</span>' : '') + '</button>';
}

// ---------- answers ----------
const TICK = ['concert', 'match', 'sport', 'show'];
const isKind = (e, k) => (!k ? TICK.concat('zone').includes(e.kind) : k === 'match' ? e.kind === 'match' || e.kind === 'sport' : e.kind === k);
const on = (e, days) => e.from == null || !days || days.some(o => o >= e.from && o <= (e.to == null ? e.from : e.to));
const btn = (t, q) => ({ t, q });
const low1 = d => (/^(Tonight|Tomorrow|This)/.test(d) ? d.toLowerCase() : d);   // "tonight", but "Fri 1 Jan"
function find(q) {
  const ar = q.ar, w = KIND[q.kind || 'any'], many = ar ? w[3] : w[1], all = H.evts();
  if (q.kind === 'hotel') { const l = H2TRIP.hotels().filter(h => !q.max || h.p <= q.max).sort((a, b) => a.km - b.km); return l.length ? { text: T(ar, l.length + (l.length === 1 ? ' hotel' : ' hotels') + (q.max ? ' under SAR ' + q.max + ' a night' : '') + ', closest first.', 'لقيت لك ' + l.length + ' فنادق، الأقرب أولًا.'), rows: l.map(h => [h, h === l[0] ? T(ar, 'Closest', 'الأقرب') : '']), next: [btn(T(ar, 'Something fun nearby', 'فعاليات قريبة'), T(ar, 'Something fun this weekend', 'وش فيه نهاية الأسبوع؟'))] } : none(q, H2TRIP.hotels().sort((a, b) => a.p - b.p).slice(0, 2).map(h => [h, T(ar, 'The lowest price now', 'أقل سعر حاليًا')])); }
  if (q.kind === 'food') { const n = q.n || 2, l = all.filter(e => e.kind === 'food'); return { text: T(ar, 'Tables for ' + n + (q.days ? ', ' + low1(q.dl) : ' tonight') + '.', 'طاولات لـ ' + n + ' أشخاص ' + (q.dl || 'الليلة') + '.'), rows: l.slice(0, 4).map(e => [e, T(ar, 'Free at ' + e.slots.slice(0, 2).join(' and '), 'متاح ' + timeT(e.slots[0], 1) + ' و' + timeT(e.slots[1], 1))]), next: [btn(T(ar, 'Plan the whole evening', 'رتب السهرة كاملة'), T(ar, 'Plan Friday night for ' + n, 'رتب لي ليلة الجمعة لـ ' + n))] }; }
  const pool = all.filter(e => !H.booked(e) && e.tag !== 'out').filter(e => (q.fam && !q.kind ? e.fam || e.kind === 'zone' : isKind(e, q.kind))), days = q.days || (q.range ? Array.from({ length: q.range[1] - q.range[0] + 1 }, (_, i) => q.range[0] + i) : null);
  const l = pool.filter(e => on(e, days) && (!q.max || e.p <= q.max)).sort((a, b) => (a.open || a.kind === 'exp' ? 1 : 0) - (b.open || b.kind === 'exp' ? 1 : 0) || at0(a, q) - at0(b, q)).slice(0, 5);
  if (l.length) { const low = Math.min(...l.map(e => e.p)); return { text: T(ar, (l.length === 1 ? 'One ' + (q.fam && !q.kind ? 'idea' : w[0]) : l.length + ' ' + (q.fam && !q.kind ? 'ideas with kids' : many)) + (q.dl ? ', ' + low1(q.dl) : '') + (q.max ? ', under SAR ' + q.max : '') + '.', 'لقيت لك ' + (l.length === 1 ? 'خيار واحد' : l.length === 2 ? 'خيارين' : l.length + ' خيارات') + (q.dl ? ' ' + q.dl : '') + (q.max ? ' بأقل من ' + q.max + ' ريال' : '') + '.'),
    rows: l.map(e => [e, e.p === low && l.length > 1 ? T(ar, 'Lowest price', 'الأقل سعرًا') : q.fam && e.fam ? T(ar, 'Good with kids', 'مناسب للأطفال') : e.kind === 'exp' ? T(ar, e.len + ', rated ' + e.rate, 'التقييم ' + e.rate) : '']),
    next: [q.max ? null : btn(T(ar, 'Cheaper', 'أرخص'), { max: Math.max(50, Math.round(low * 1.2 / 10) * 10) }), btn(T(ar, 'Add dinner', 'أضف عشاء'), T(ar, 'Dinner ' + (q.dl || 'tonight'), 'عشاء ' + (q.dl || 'الليلة'))), btn(T(ar, 'Another day', 'يوم ثاني'), { days: null, dl: null })].filter(Boolean) }; }
  // nothing fits: say so, then what is closest: the same kind on another day or price, and something else that does fit
  const same = pool.slice().sort((a, b) => a.p - b.p)[0], other = all.filter(e => e !== same && !H.booked(e) && e.tag !== 'out' && e.p && isKind(e, '') && on(e, days) && (!q.max || e.p <= q.max)).sort((a, b) => a.p - b.p)[0];
  return none(q, [same && [same, T(ar, 'The cheapest ' + w[0] + ' coming up', 'أرخص ' + w[2] + ' قادمة')], other && [other, T(ar, q.max ? 'Under SAR ' + q.max + (q.dl ? ', ' + low1(q.dl) : '') : 'On that day', q.max ? 'بأقل من ' + q.max + ' ريال ' + (q.dl || '') : 'في نفس اليوم')]].filter(Boolean));
}
function none(q, rows) { const ar = q.ar, w = KIND[q.kind || 'any'];
  return { none: 1, text: T(ar, 'No ' + w[1] + (q.max ? ' under SAR ' + q.max : '') + (q.dl ? ' ' + (/^(Tonight|Tomorrow|This)/.test(q.dl) ? q.dl.toLowerCase() : 'on ' + q.dl) : '') + '.' + (rows.length ? ' These are the closest.' : ''), 'ما لقيت ' + w[3] + (q.max ? ' بأقل من ' + q.max + ' ريال' : '') + (q.dl ? ' ' + q.dl : '') + '.' + (rows.length ? ' هذي أقرب الخيارات.' : '')), rows,
    next: [q.max ? btn(T(ar, 'Any price', 'أي سعر'), { max: null }) : null, q.days ? btn(T(ar, 'Any day', 'أي يوم'), { days: null, dl: null }) : null, { t: T(ar, 'Talk to a person', 'تحدث مع موظف'), q: T(ar, 'Talk to a person', 'أبغى أكلم موظف') }].filter(Boolean) }; }

// a time some minutes before another: "8:30 PM", 150 -> "6:00 PM"
const before = (t, m) => { const x = /(\d+):(\d+) (AM|PM)/.exec(t), v = (+x[1] % 12 + (x[3] === 'PM' ? 12 : 0)) * 60 + +x[2] - m, h = Math.floor(v / 60); return (h % 12 || 12) + ':' + String(v % 60).padStart(2, '0') + (h >= 12 ? ' PM' : ' AM'); };
const RULE = { tix: ['Not refundable', 'غير قابلة للاسترداد'], food: ['Free to cancel until 2 hours before', 'إلغاء مجاني قبل ساعتين'], park: ['Refundable until the day before', 'قابل للاسترداد حتى اليوم السابق'], stay: ['Free to cancel until 2 days before', 'إلغاء مجاني قبل يومين'] };
// one evening: dinner, event, parking
function evening(q) {
  const ar = q.ar, n = q.n || 2, o = q.days ? q.days[0] : next(5), rank = { match: 0, sport: 1, concert: 2, show: 3 };
  const l = H.evts().filter(e => TICK.includes(e.kind) && on(e, [o]) && e.tag !== 'out' && /PM/.test(e.time) && !H.booked(e)).sort((a, b) => (q.cheap ? a.p - b.p : rank[a.kind] - rank[b.kind] || a.from - b.from)); if (!l.length) return find(Object.assign({}, q, { plan: 0 }));
  const e = l[q.skip % l.length || 0], f = H.evts().filter(x => x.kind === 'food').sort((a, b) => (q.cheap ? a.lvl - b.lvl : 0))[0], dt = before(e.time, 150);
  const parts = [{ tm: dt, t: f.t, s: T(ar, 'Table for ' + n + ', ' + f.food, 'طاولة لـ ' + n), p: 0, r: RULE.food, code: 'TB', free: T(ar, 'Pay there', 'الدفع هناك') }, { tm: e.time, t: H.name(e), s: T(ar, n + ' tickets, ' + e.at, n + ' تذاكر، <bdi>' + e.at + '</bdi>'), p: e.p * n, r: RULE.tix, code: 'GA', n, each: e.p }];
  if (!q.cheap) parts.push({ tm: '', t: T(ar, 'Parking for one car', 'موقف سيارة واحدة'), s: '<bdi>' + e.at + '</bdi>', p: 30, r: RULE.park, code: 'PK' });
  return { text: T(ar, (q.cheap ? 'A cheaper evening' : 'An evening') + ' for ' + n + ', ' + dayT(o) + '.', 'سهرة لـ ' + n + ' أشخاص، ' + dayT(o, 1) + '.'), plan: mk({ name: T(ar, dayT(o) + ' for ' + n, dayT(o, 1) + ' لـ ' + n), e, o, parts, n }),
    next: [q.cheap ? null : btn(T(ar, 'Cheaper', 'أرخص'), { cheap: 1 }), btn(T(ar, 'Another event', 'فعالية ثانية'), { skip: (q.skip || 0) + 1 })].filter(Boolean) };
}
// a trip: the best dated event in those days and a hotel for all nights
function trip(q) {
  const ar = q.ar, [a, b] = q.range, n = q.n || 2, l = H.evts().filter(e => TICK.includes(e.kind) && e.to == null && e.tag !== 'out' && e.from >= a && e.from <= b && !H.booked(e)).sort((x, y) => x.p - y.p), e = l[(q.skip || 0) % (l.length || 1)]; if (!e) return none(q, []);
  const hs = H2TRIP.hotels().sort((x, y) => (q.cheap ? x.p - y.p : x.km - y.km)), h = hs[0], nn = b - a;
  return { text: T(ar, 'One event and a hotel nearby, ' + H2TRIP.span(a, b) + '.', 'فعالية وفندق قريب، من ' + dayT(a, 1) + ' إلى ' + dayT(b, 1) + '.'), plan: mk({ name: H.city() + ', ' + H2TRIP.span(a, b), e, o: e.from, n, parts: [{ tm: '', t: h.t, s: T(ar, H2TRIP.night(nn) + ', ' + h.stars + '-star, one room', nn + ' ليالٍ، ' + h.stars + ' نجوم'), p: h.p * nn, r: RULE.stay, code: 'HT' }, { tm: e.time, t: H.name(e), s: T(ar, n + ' tickets, ' + dayT(e.from), n + ' تذاكر، ' + dayT(e.from, 1)), p: e.p * n, r: RULE.tix, code: 'GA', n, each: e.p }] }),
    next: [q.cheap ? null : btn(T(ar, 'Cheaper', 'أرخص'), { cheap: 1 }), l.length > 1 ? btn(T(ar, 'Another event', 'فعالية ثانية'), { skip: (q.skip || 0) + 1 }) : null].filter(Boolean) };
}
const plans = []; const mk = p => { p.total = p.parts.reduce((x, y) => x + y.p, 0); p.i = plans.push(p) - 1; return p; };

// questions about a booking: only after the person allows it once
const NEEDS = ['gate', 'park', 'leave', 'refund', 'bag'];
function about(q) {
  const ar = q.ar, g = H.stage(), b = g && g.b;
  if (q.ask === 'arabic') return { none: 1, text: 'This prototype only answers in English for now.', next: [btn('What’s on this weekend?')] };
  if (q.ask === 'person') return { text: T(ar, 'A person from the care team can take over. They will see this conversation.', 'يقدر موظف من فريق العناية يكمل معك، وبيشوف هذي المحادثة.'), acts: [[T(ar, 'Start a chat', 'ابدأ المحادثة'), say('Chat with a person')]] };
  if (q.ask === 'visa') return { text: T(ar, 'It depends on your passport. The visa package is open to seven nationalities for now. The authorities decide on each application.', 'يعتمد على جوازك. باقة التأشيرة متاحة حاليًا لسبع جنسيات، والقرار للجهات المختصة.'), acts: [[T(ar, 'Check my passport', 'تحقق من جوازي'), 'data-act="h4_visa"']], src: [T(ar, 'From: Webook visa package page', 'المصدر: صفحة باقة التأشيرة في ويبوك'), 'Visa package page'] };
  if (!b) return { text: T(ar, 'You have no upcoming booking, so I can’t answer that. I can help you find something.', 'ما عندك حجز قادم. أقدر أساعدك تلقى فعالية.'), next: [btn(T(ar, 'What’s on tonight?', 'وش فيه الليلة؟'))] };
  if (!allow) { wait = q; return { text: T(ar, 'I need to look at your bookings to answer. I only read them. I never change or send a ticket.', 'أحتاج أطلع على حجوزاتك عشان أجاوبك. أقرأها فقط، وما أغير أو أرسل أي تذكرة.'), allow: 1 }; }
  const nm = '<bdi>' + b.short.replace(/&/g, '&amp;') + '</bdi>', gates = [...new Set(b.tickets.filter(t => t.gate).map(t => T(ar, 'Gate ' + t.gate + ', inner gate ' + t.inner, 'البوابة <bdi>' + t.gate + '</bdi>، والبوابة الداخلية ' + t.inner)))], seat = b.tickets.filter(t => !t.gate);
  if (q.ask === 'gate') return { text: T(ar, 'For ' + nm + ': ' + (gates.join('. ') || '') + (seat.length ? (gates.length ? '. ' : '') + seat.length + (seat.length === 1 ? ' ticket has a' : ' tickets have') + ' reserved seat' + (seat.length === 1 ? '' : 's') + ', shown on the ticket' : '') + '. ' + b.opens + ' at ' + b.gate + '.', 'لفعالية ' + nm + ': ' + (gates.join('. ') || 'مقعدك مكتوب على التذكرة') + '. تفتح البوابات ' + timeT(b.gate, 1) + '.'), acts: [[T(ar, b.tickets.length > 1 ? 'Open my tickets' : 'Open my ticket', 'افتح تذاكري'), 'data-act="u_mytix" data-book="' + b.id + '"']] };
  if (q.ask === 'park') return b.park ? { text: T(ar, 'You have a parking pass for ' + nm + ', next to ' + b.park.at + '.', 'عندك تصريح موقف لفعالية ' + nm + ' بجانب <bdi>' + b.park.at + '</bdi>.'), acts: [[T(ar, 'Show the pass', 'اعرض التصريح'), 'data-act="h3_pass" data-i="' + b.park.i + '"']] } : { text: T(ar, 'Your tickets for ' + nm + ' don’t include parking. A place next to Gate 3 is SAR ' + b.parkPrice + ' per car.', 'تذاكرك لفعالية ' + nm + ' ما تشمل الموقف. الموقف بجانب البوابة 3 بسعر ' + b.parkPrice + ' ريال للسيارة.'), acts: [[T(ar, 'Add parking', 'أضف موقف'), 'data-act="h3_extras" data-k="parking"']] };
  if (q.ask === 'leave') return { text: T(ar, 'Leave by ' + before(b.gate, 45) + '. It’s about 30 minutes by car to ' + b.place + ', and ' + b.opens.toLowerCase() + ' at ' + b.gate + '. Traffic can change this.', 'اطلع قبل ' + timeT(before(b.gate, 45), 1) + '. المشوار حوالي 30 دقيقة بالسيارة، والبوابات تفتح ' + timeT(b.gate, 1) + '. الزحمة ممكن تغير الوقت.'), acts: [[T(ar, 'Open directions', 'افتح الاتجاهات'), 'data-act="u_maps" data-q="' + b.venue + '"']] };
  if (q.ask === 'bag') return { text: T(ar, 'The rules for this event don’t mention bags, so I can’t say for sure. Food and drinks from outside are not allowed.', 'شروط الفعالية ما تذكر الحقائب، فما أقدر أأكد لك. الأكل والمشروبات من الخارج غير مسموحة.'), src: [T(ar, 'From: event rules', 'المصدر: شروط الفعالية'), 'Event rules'], next: [{ t: T(ar, 'Ask a person', 'اسأل موظف'), q: T(ar, 'Talk to a person', 'أبغى أكلم موظف') }] };
  return { text: T(ar, 'Tickets for ' + nm + ' are not refundable, unless the event is cancelled or moved. You can send a ticket to someone, or resell it if the organiser allows.', 'تذاكر ' + nm + ' غير قابلة للاسترداد إلا إذا ألغيت الفعالية أو تغير موعدها. تقدر ترسل التذكرة لشخص، أو تعيد بيعها إذا سمح المنظم.'), src: [T(ar, 'From: ticket terms', 'المصدر: شروط التذاكر'), 'Ticket terms'], acts: [[T(ar, 'See my tickets', 'شوف تذاكري'), 'data-act="u_mytix" data-book="' + b.id + '"']] };
}
function answer(q) {
  if (q.ask) return about(q);
  if (q.range && !q.plan && !q.kind) { const f = find(Object.assign({}, q)); return Object.assign(f, { text: T(q.ar, f.none ? f.text : H.city() + ', ' + H2TRIP.span(...q.range) + '. ' + f.rows.length + ' things on during those days.', f.text), acts: [[T(q.ar, 'Set my Home to these dates', 'اضبط الرئيسية على هذي التواريخ'), 'data-act="h5_dates" data-a="' + q.range[0] + '" data-b="' + q.range[1] + '"']], next: [btn(T(q.ar, 'Plan it with a hotel', 'رتبها مع فندق'), { plan: 1 }), btn(T(q.ar, 'Hotels nearby', 'فنادق قريبة'), T(q.ar, 'Hotel nearby', 'فندق قريب'))] }); }
  if (q.plan) return q.range ? trip(q) : evening(q);
  if (q.kind || q.days || q.what || q.fam || q.max) return find(q);
  const l = byName(q.text); if (l.length) return { text: T(q.ar, 'I found ' + (l.length === 1 ? 'this' : 'these') + '.', 'لقيت هذا.'), rows: l.slice(0, 4).map(e => [e, '']) };
  return { none: 1, text: T(q.ar, 'I can’t help with that. I can find events, tables and hotels, plan an evening or a trip, and answer questions about your bookings.', 'ما أقدر أساعدك في هذا. أقدر ألقى لك فعاليات ومطاعم وفنادق، وأرتب سهرة أو رحلة، وأجاوب عن حجوزاتك.'), next: [btn(T(q.ar, 'What’s on this weekend?', 'وش فيه نهاية الأسبوع؟')), { t: T(q.ar, 'Talk to a person', 'تحدث مع موظف'), q: T(q.ar, 'Talk to a person', 'أبغى أكلم موظف') }] };
}
const byName = t => { const w = t.toLowerCase().trim().split(/\s+/).filter(x => x.length > 1); return !w.length ? [] : H.evts(1).filter(e => { const s = (H.name(e) + ' ' + (e.at || '') + ' ' + (e.cat || '') + ' ' + (e.food || '')).toLowerCase(); return w.every(x => s.includes(x)); }); };

// ---------- drawing ----------
const planHtml = (p, ar) => '<div class="h5-plan"><h3>' + p.name + '</h3><ol>' + p.parts.map(x => '<li><span class="h5-tm">' + (x.tm ? timeT(x.tm, ar) : '') + '</span><div><b><bdi>' + x.t + '</bdi></b><p>' + x.s + '</p><small>' + x.r[ar ? 1 : 0] + '</small></div><span class="h5-pp">' + (x.p ? H.amt(x.p) : '<small>' + x.free + '</small>') + '</span></li>').join('') + '</ol><div class="h5-tot"><span>' + T(ar, 'Total', 'الإجمالي') + '<small>' + T(ar, 'Fees and VAT included', 'شامل الرسوم والضريبة') + '</small></span><b>' + H.amt(p.total) + '</b></div><button class="btn cta" data-act="h5_review" data-i="' + p.i + '">' + T(ar, 'Review and pay', 'راجع وادفع') + '</button></div>';
const understood = (q, i) => { const c = []; if (q.dl) c.push(['days', q.dl]); if (q.range) c.push(['range', H2TRIP.span(...q.range)]); if (q.n) c.push(['n', T(q.ar, q.n + ' people', q.n + ' أشخاص')]); if (q.max) c.push(['max', T(q.ar, 'Under SAR ' + q.max, 'أقل من ' + q.max + ' ريال')]); if (q.fam) c.push(['fam', T(q.ar, 'With kids', 'مع أطفال')]);
  return c.length && !q.ask ? '<div class="h5-got" aria-label="' + T(q.ar, 'What I understood', 'ما فهمته') + '">' + c.map(([k, t]) => '<button data-act="h5_drop" data-i="' + i + '" data-k="' + k + '" aria-label="' + T(q.ar, 'Remove', 'إزالة') + ' ' + t + '"><bdi>' + t + '</bdi>' + ic('close', 12) + '</button>').join('') + '</div>' : ''; };
const bubble = (m, i, last) => { const ar = m.q.ar, d = ar ? ' dir="rtl" lang="ar"' : '';
  if (m.me) return '<div class="h5-me"' + d + '>' + esc(m.t || m.q.text) + '</div>';
  if (m.load) return '<div class="h5-ai"' + d + '><span class="h5-dots" role="status"><i></i><i></i><i></i><span>' + T(ar, 'Looking', 'لحظة') + '</span></span></div>';
  const a = m.a, B = (t, x, c) => '<button class="' + (c || 'btn sec') + '" ' + x + '>' + t + '</button>';
  return '<div class="h5-ai"' + d + '><p class="h5-tx">' + a.text + '</p>' + understood(m.q, i) + (a.rows ? '<div class="h5-rows">' + a.rows.map(([e, y]) => row(e, m.q, y)).join('') + '</div>' : '') + (a.plan ? planHtml(a.plan, ar) : '')
    + (a.acts ? '<div class="h5-acts">' + a.acts.map(([t, x]) => B(t, x)).join('') + '</div>' : '') + (a.allow && last ? '<div class="h5-acts two">' + B(T(ar, 'Not now', 'ليس الآن'), 'data-act="h5_deny"') + B(T(ar, 'Allow', 'اسمح'), 'data-act="h5_allow"', 'btn') + '</div>' : '')
    + (a.src ? '<button class="h5-src" ' + say(a.src[1]) + '>' + a.src[0] + ic('chevR', 14) + '</button>' : '')
    + (last && a.next && a.next.length ? '<div class="h5-next">' + a.next.map((n, j) => B(n.t, 'data-act="h5_next" data-i="' + i + '" data-j="' + j + '"', 'ev-chip')).join('') + '</div>' : '')
    + (last && !a.allow && !a.fix ? '<button class="h5-bad" data-act="h5_bad" data-i="' + i + '">' + T(ar, 'Not right?', 'الإجابة غير صحيحة؟') + '</button>' : '') + '</div>'; };
// four examples that fit the person and the moment
function examples() {
  const g = H.stage(), t = H.trip(), b = g && g.b;
  if (b && (ctx === 'Bookings' || ['day', 'in', 'soon'].includes(g.st))) return ['Which gate?', 'When should I leave?', 'Where do I park?', 'What if I can’t go?'];
  if (t && t.plan) return ['Plan my trip, ' + H2TRIP.span(t.from, t.to), 'Hotel under SAR 500', 'Can I use the visa package?', ARABIC ? 'وش فيه يوم الجمعة؟' : 'What’s on during the weekend?'];
  return ['Plan Friday night for four', 'Something fun with kids this weekend', 'I’m in ' + H.city() + ' ' + H2TRIP.span(7, 11), ARABIC ? 'حفلة الليلة بأقل من 50 ريال' : 'Concert under SAR 50 tonight'];
}
const ex = l => l.map(t => { const ar = /[\u0600-\u06ff]/.test(t); return '<button class="h5-ex" data-act="h5_ask" data-q="' + esc(t) + '"' + (ar ? ' dir="rtl" lang="ar"' : '') + '>' + I('sparkles', 18) + '<span>' + t + '</span></button>'; }).join('');
const down = () => !!window.H2CASE && H2CASE.get() === 'aidown';
const thread = () => (down() ? '<div class="h5-hi"><h1>AI isn’t available right now</h1><p>Search still works, and so do your tickets.</p></div><button class="btn" data-act="h5_find">Search instead</button>' : th.length ? th.map((m, i) => bubble(m, i, i === th.length - 1)).join('') : '<div class="h5-hi"><h1>What are you in the mood for?</h1><p>Ask in your own words.</p></div><div class="h5-exs">' + ex(examples()) + '</div>');
const top = (mid, end) => '<div class="dsc-hdr h5-hdr"><div class="dsc-nav"><button class="bi" data-act="h5_back" aria-label="Back">' + ic('back', 20) + '</button>' + mid + end + '</div></div>';
const page = () => top('<span class="h5-ttl"><b>AI Mode</b><small>Sample answers, written by us</small></span>', '<button class="bi" data-act="h5_ask" data-q="Talk to a person" aria-label="Talk to a person">' + I('circle-user', 20) + '</button><button class="bi" data-act="h5_clear" aria-label="Clear conversation"' + (th.length ? '' : ' disabled') + '>' + I('trash-2', 18) + '</button>')
  + '<div class="body h5-body"><div class="h5-th" aria-live="polite">' + thread() + '</div></div>' + (down() ? '' : '<div class="dock h5-dock"><form data-h5="ask"><input type="text" name="q" autocomplete="off" enterkeyhint="send" aria-label="Ask in your own words" placeholder="Ask in your own words" dir="auto"><button type="submit" class="bi" aria-label="Send">' + I('arrow-right', 20) + '</button></form><p>AI can be wrong. Check the details before you pay.</p></div>');

// search: results while typing. A sentence gets the AI's answer on top, the normal results stay below
let term = '';
const results = () => {
  const t = term.trim(); if (t.length < 2) return '<h2 class="h5-h">Popular now</h2><div class="h5-rows">' + H.popular().map(e => row(e, null)).join('') + '</div><h2 class="h5-h">Or ask AI</h2><div class="h5-exs">' + ex(examples().slice(0, 2)) + '</div>';
  const s = sentence(t), l = byName(t), sv = H.services.filter(x => x.toLowerCase().includes(t.toLowerCase())); let out = '';
  if (s && !down()) { const q = understand(t), p = q.ask || q.plan, a = p ? null : answer(q); out += '<section class="h5-top" aria-label="AI answer"' + (q.ar ? ' dir="rtl" lang="ar"' : '') + '><span class="h5-lab">' + I('sparkles', 16) + T(q.ar, 'AI answer', 'إجابة الذكاء الاصطناعي') + '</span>' + (a ? '<p class="h5-tx">' + a.text + '</p>' + (a.rows ? '<div class="h5-rows">' + a.rows.slice(0, 3).map(([e, y]) => row(e, q, y)).join('') + '</div>' : '') : '') + '<button class="btn sec" data-act="h5_ask" data-q="' + esc(t) + '">' + T(q.ar, p ? 'Ask in AI Mode' : 'Continue in AI Mode', 'أكمل مع الذكاء الاصطناعي') + '</button></section>'; }
  if (sv.length) out += '<div class="ev-chips h5-sv">' + sv.map(x => '<button class="ev-chip" ' + (window.H2LIST && H2LIST.has(x) ? 'data-act="h6_open" data-s="' + x + '"' : say(x)) + '>' + x + '</button>').join('') + '</div>';
  if (l.length) out += (s ? '<h2 class="h5-h">Results</h2>' : '') + '<div class="h5-rows">' + l.slice(0, 12).map(e => row(e, null)).join('') + '</div>';
  if (!out) out = '<div class="h5-no"><b>No results for “' + esc(t) + '”</b><p>Check the spelling, or ' + (down() ? 'try a name, a team or a place. AI isn’t available right now.</p></div>' : 'ask in your own words.</p><button class="btn sec" data-act="h5_ask" data-q="' + esc(t) + '">Ask AI</button></div>');
  return out;
};
const finder = () => top('<form class="h5-find" data-h5="find" role="search">' + ic('search', 20) + '<input type="search" name="q" autocomplete="off" enterkeyhint="search" aria-label="Search events, places and teams, or ask a question" placeholder="Search or ask" dir="auto" value="' + esc(term) + '"></form>', '<button class="bi h5-go" data-act="h5_ai" aria-label="AI Mode">' + ic('tsparkle', 20) + '</button>') + '<div class="body h5-body find"><div class="h5-res" aria-live="polite">' + results() + '</div></div>';

const paint = () => { const b = document.querySelector('#screen .h5-th'); if (!b) return; b.innerHTML = thread(); const c = document.querySelector('#screen [data-act="h5_clear"]'); if (c) c.disabled = !th.length; const s = b.parentElement, l = b.lastElementChild, u = [...b.querySelectorAll('.h5-me')].pop(); if (u) s.scrollTo({ top: s.scrollTop + u.getBoundingClientRect().top - s.getBoundingClientRect().top - 126, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
function reply(q, a) { const k = ++busy; th.push({ q, load: 1 }); paint(); setTimeout(() => { if (k !== busy) return; th.pop(); th.push({ q, a: a || answer(q) }); paint(); }, 700); }
function ask(text, q) { q = q || understand(text); th.push({ me: 1, t: text, q }); reply(q); }
const show = v => { S.h2x = v; S.sheet = null; S.screen = 'discover'; draw(); const b = document.querySelector('#screen .body'); if (b) b.scrollTop = 0; };

// ---------- Review and pay: the team's page (js/review-pay.js), filled with the plan. The price is the one shown in the plan ----------
const dlong = o => dOf(o).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
// parts: [{ t, s, p, code, n, each }], e: the event, o: its day
function review(p, back) {
  const tag = /<[^>]+>/g, cart = p.parts.flatMap((x, i) => Array.from({ length: x.n || 1 }, (_, j) => ({ id: i + '_' + j, code: x.code || 'GA', tone: x.code === 'GA' ? 'g' : 'p', type: x.t, sub: x.n ? x.r[0] : x.s.replace(tag, ''), price: x.each || x.p })));
  S.h5pay = { p, back, ev: { name: p.title || p.name, poster: p.e.img || (p.e.kind === 'match' ? 'assets/main-3.png' : 'assets/main-2.png'), date: dlong(p.o) + ' at ' + p.e.time, venue: p.e.at + ', ' + p.e.city, count: p.parts.length + (p.parts.length === 1 ? ' item' : ' items') }, st: Object.assign(EBUY.fresh(), { step: 2, evId: 'tribute', cart, t0: Date.now() }) };
  S.sheet = null; S.screen = 'h5pay'; draw();
}
SCREENS.h5pay = () => { const x = S.h5pay; if (!x) return ''; return RPAY.html(x.st, x.ev, { a: 'data-act', scroll: 'body', A: '', R: 'assets/', logos: PAYLOGOS, id: 'tribute', sar: n => sar(n) }); };
SCREENS.h5done = () => { const x = S.h5pay || { p: { parts: [] } }; return hdr({ lead: 'close' }) + '<div class="body h5-done"><div class="center-hd"><div class="okic">' + ic('okBig', 64) + '</div><div class="h30">You’re all set</div><p>' + x.p.name + '. We sent the details to your email.</p></div><ul>' + x.p.parts.map(y => '<li><div><b>' + y.t + '</b><p>' + y.s + '</p></div><span>' + (y.p ? H.amt(y.p) : '<small>' + (y.free || '') + '</small>') + '</span></li>').join('') + '</ul><div class="h5-tot"><span>Paid</span><b>' + H.amt(x.st ? RPAY.bill(x.st).pay : 0) + '</b></div></div><div class="dock"><div class="btn-row"><button class="btn sec" data-act="h5_home">Back to Home</button><button class="btn" data-act="h5_bk">View booking</button></div></div>'; };
function paid() {   // the tickets become a booking, as any other order
  const { p, st } = S.h5pay, t = p.parts.find(x => x.n), n = t ? t.n : 0;
  if (n && window.UBOOK) S.h5pay.bk = UBOOK.add({ order: 'WBK-' + String(st.t0).slice(-5), off: p.o, name: t.t, img: (S.h5pay.ev.poster).replace(/^assets\//, ''), date: (p.o === 0 ? 'Today' : dayAt(p.o)[0].slice(0, 3)) + ', ' + dayAt(p.o)[1] + ' · ' + p.e.time, venue: S.h5pay.ev.venue, tn: 'Entry ticket', bs: 'Entry to the event', notSeated: true, inc: ['entry'],
    tickets: Array.from({ length: n }, (_, j) => ({ id: 'h5' + st.t0 + '_' + j, num: 'WBK-26-' + String(st.t0).slice(-5) + '-0' + (j + 1), ns: { date: dayAt(p.o)[1], day: dayAt(p.o)[0].slice(0, 3), gate: 'A' }, tier: 'ga1', tn: 'Entry ticket', bt: 'Entry ticket', bs: 'Entry to the event', inc: ['entry'], kind: 'primary', seat: { blk: 'GA', row: 1, seat: j + 1 }, paid: t.each, qr: 60010 + j, extras: [] })) });
  S.sheet = null; S.screen = 'h5done'; draw();
}

document.addEventListener('submit', e => { const f = e.target.closest('[data-h5]'); if (!f) return; e.preventDefault(); const i = f.elements.q, t = i.value.trim(); if (!t) return;
  if (f.dataset.h5 === 'ask') { i.value = ''; ask(t); } else if (sentence(t)) { from = S.h5f || 0; term = ''; show('ai'); ask(t); } else i.blur(); });
document.addEventListener('input', e => { if (!e.target.closest('[data-h5="find"]')) return; term = e.target.value; const r = document.querySelector('.h5-res'); if (r) r.innerHTML = results(); });

window.H2AI = {
  use: h => { H = h; }, page, finder, review, row,
  act(a, el) {
    const d = el ? el.dataset : {};
    // Review and pay, opened from a plan
    if (S.screen === 'h5pay' && (/^eb_/.test(a) || a === 'back')) { const st = S.h5pay.st, r = a === 'eb_back' || a === 'back' ? 'close' : EBUY.act(a, el, st); if (!r) return false; if (r.toast) { toast(r.toast); return true; } if (r === 'close') { S.screen = 'discover'; S.h2x = S.h5pay.back; draw(); if (S.h2x === 'ai') paint(); return true; } if (r === 'paid') { paid(); return true; } draw(); return true; }
    if (S.screen === 'h5done' && (a === 'close' || a === 'back')) a = 'h5_home';
    if (!/^h5_/.test(a)) return false;
    if (a === 'h5_find') { S.h5f = S.h2x === 1 ? 1 : 0; term = ''; show('find'); const i = document.querySelector('.h5-find input'); if (i) i.focus(); return true; }
    if (a === 'h5_ai') { const tab = d.from || ''; ctx = tab; from = S.h2x === 'find' ? S.h5f || 0 : S.screen !== 'discover' && S.screen !== 'uhome' ? S.screen : S.h2x || 0; show('ai'); if (th.length) paint(); return true; }
    if (a === 'h5_back') { const b = S.h2x === 'ai' ? from : S.h5f || 0; if (b === 'list') { S.h2x = 'list'; draw(); return true; } busy++; if (th.length && th[th.length - 1].load) th.pop(); if (typeof b === 'string') { S.h2x = 0; S.screen = b; draw(); } else show(b); return true; }
    if (a === 'h5_ask') { if (S.h2x !== 'ai') { from = S.h5f || 0; term = ''; show('ai'); } ask(d.q); return true; }
    if (a === 'h5_clear') { busy++; th = []; draw(); return true; }
    if (a === 'h5_next') { const m = th[+d.i], n = m.a.next[+d.j]; if (n.q && typeof n.q === 'object') ask(n.t, Object.assign({}, m.q, n.q)); else ask(n.q || n.t); return true; }
    if (a === 'h5_drop') { const m = th[+d.i], q = Object.assign({}, m.q); q[d.k] = null; if (d.k === 'days') q.dl = null; if (d.k === 'range') q.plan = 0; q.what = 1; th = th.slice(0, +d.i); reply(q); return true; }   // the answer is worked out again, in place
    if (a === 'h5_allow') { allow = true; const q = wait; wait = null; th.pop(); reply(q); return true; }
    if (a === 'h5_deny') { const q = wait; wait = null; th.pop(); reply(q, { text: T(q.ar, 'No problem. You can find this on the ticket in Bookings.', 'ولا يهمك. تلقى هذي المعلومة على التذكرة في حجوزاتك.'), next: [btn(T(q.ar, 'What’s on tonight?', 'وش فيه الليلة؟'))] }); return true; }
    if (a === 'h5_bad') { const q = th[+d.i].q, base = Object.assign({}, q); reply(base, { fix: 1, text: T(q.ar, 'Sorry about that. What should change?', 'نعتذر. وش تبغى نغير؟'), next: [q.ask ? null : { t: T(q.ar, 'The day', 'اليوم'), q: { days: null, dl: null, what: 1 } }, q.ask ? null : { t: T(q.ar, 'The price', 'السعر'), q: { max: q.max ? null : 100, what: 1 } }, { t: T(q.ar, 'Talk to a person', 'تحدث مع موظف'), q: T(q.ar, 'Talk to a person', 'أبغى أكلم موظف') }].filter(Boolean) }); return true; }
    if (a === 'h5_dates') { H2TRIP.set(+d.a, +d.b); S.h2x = 0; show(0); toast('Home now shows ' + H2TRIP.span(+d.a, +d.b)); return true; }
    if (a === 'h5_review') { review(plans[+d.i], 'ai'); return true; }
    if (a === 'h5_home') { S.h5pay = null; show(0); return true; }
    if (a === 'h5_bk') { const i = S.h5pay && S.h5pay.bk; S.h5pay = null; S.h2x = 0; if (i != null) UBOOK.open(i); else show(0); return true; }
    return false;
  }
};
})();
