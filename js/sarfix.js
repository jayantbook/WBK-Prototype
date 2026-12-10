// Amounts in copy show the SAR icon instead of the letters "SAR": "SAR 240" -> icon + 240, "SAR 100, 200 or 300" -> icon on each number.
(function () {
  const root = document.getElementById('phone'); if (!root || typeof ic !== 'function') return;
  const NUM = '\\d+(?:\\.\\d+)?', RE = new RegExp('\\bSAR\\s?(' + NUM + '(?:(?:,\\s*|\\s+(?:or|and)\\s+)' + NUM + ')*)', 'g');
  const mk = n => { const s = document.createElement('span'); s.className = 'sar sar-i'; s.innerHTML = ic('sar', 14) + n; return s; };
  function fix(node) {
    const t = node.nodeValue; RE.lastIndex = 0; if (!RE.test(t)) return; RE.lastIndex = 0;
    const frag = document.createDocumentFragment(); let last = 0, m;
    while ((m = RE.exec(t))) {
      frag.append(t.slice(last, m.index));
      const rest = m[0].replace(/^SAR\s?/, ''), nr = new RegExp(NUM, 'g'); let li = 0, mm;
      while ((mm = nr.exec(rest))) { frag.append(rest.slice(li, mm.index)); frag.append(mk(mm[0])); li = mm.index + mm[0].length; }
      frag.append(rest.slice(li)); last = m.index + m[0].length;
    }
    frag.append(t.slice(last)); node.replaceWith(frag);
  }
  const bad = /^(SCRIPT|STYLE|TEXTAREA|svg|SVG|TITLE)$/;
  function run() {
    obs.disconnect();
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.nodeValue.includes('SAR') && !bad.test(n.parentNode.nodeName) && !n.parentNode.closest('svg') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
    const list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(fix);
    obs.observe(root, { childList: true, subtree: true, characterData: true });
  }
  let q = 0; const obs = new MutationObserver(() => run());
  run();
})();
