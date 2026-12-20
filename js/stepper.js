// Stepper look (css/stepper.css): a stepper showing 0 gets .z (grey border, no fill).
// Some flows already add .z, others don't, so this keeps every stepper in step after each redraw.
(function () {
  const ZERO = /^[0٠]$/;
  let queued = false;
  const mark = () => {
    queued = false;
    document.querySelectorAll('#phone .step:not(.vlk-step)').forEach(s => {
      const v = s.querySelector(':scope > span, :scope > output');
      if (v) s.classList.toggle('z', ZERO.test(v.textContent.trim()));
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(mark); } };
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  queue();
})();
