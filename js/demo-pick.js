// Two-phone demos: the Flow, Design and (for Send ticket + Card) Card dropdowns in the header. Each combination is its own page, so picking one navigates there.
// Used by dual.html (DS3) and existing/dual.html (existing); data-base is the path from the page back to WBK-Features.
(function () {
  const box = document.querySelector('[data-demo-pick]'); if (!box) return;
  const q = new URLSearchParams(location.search), base = box.dataset.base || '', design = box.dataset.flow === 'resell' && q.get('design') === 'ds3' ? 'ds3' : box.dataset.design;
  const flow = box.dataset.flow ? box.dataset.flow : design === 'existing' ? (q.get('tp') === '1' ? 'sendcard' : 'send')
    : q.get('flow') !== 'tickets' ? 'share' : q.get('card') === '0' ? 'send' : 'sendcard';
  // Share card has no existing version; the Resell demo has both (one page, ?design=ds3)
  const URLS = {
    ds3: { share: 'dual.html', send: 'dual.html?flow=tickets&card=0', sendcard: 'dual.html?flow=tickets&card=1', resell: 'existing/resell-demo.html?design=ds3' },
    existing: { send: 'existing/dual.html', sendcard: 'existing/dual.html?tp=1', resell: 'existing/resell-demo.html' }
  };
  const select = (name, label, options, value) => {
    const l = document.createElement('label'); l.className = 'dp';
    const s = document.createElement('select'); s.id = 'dp-' + name;
    options.forEach(([v, t]) => s.add(new Option(t, v, v === value, v === value)));
    const k = document.createElement('span'); k.textContent = label;
    l.append(k, s); box.appendChild(l); return s;
  };
  const f = select('flow', 'Flow', [['share', 'Share card'], ['send', 'Send ticket'], ['sendcard', 'Send ticket + Card'], ['resell', 'Resell']], flow);
  // Share card is DS3 only, so Existing is not offered for it
  const d = select('design', 'Design', (flow === 'share' ? [] : [['existing', 'Existing']]).concat([['ds3', 'DS3']]), design);
  // Send ticket + Card: may the sender hold a card back? The same setting as the prototype sidebar (kept in its saved state)
  if (flow === 'sendcard') {
    const KEY = 'wbk.tu.v1', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
    const c = select('card', 'Card', [['optional', 'Optional'], ['included', 'Included']], read().cardSend === 'included' ? 'included' : 'optional');
    c.addEventListener('change', () => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign(read(), { cardSend: c.value }))); } catch (e) {} location.reload(); });
  }
  const go = () => { const to = URLS[d.value][f.value] || URLS.ds3[f.value] || URLS.existing[f.value]; location.href = base + to; };
  f.addEventListener('change', go);
  d.addEventListener('change', go);
})();
