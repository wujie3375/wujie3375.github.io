// All marks are authored in their finished positions. Pause the second impression
// on the original ink until the illustration is in view, then release it once.
(() => {
  const study = document.querySelector('.phase-study');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!study || reduced.matches || !('IntersectionObserver' in window)) return;

  study.dataset.phase = 'waiting';
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < 0.35) return;
    observer.disconnect();
    study.dataset.phase = 'printing';
  }, { threshold: 0.35 });
  observer.observe(study);

  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      observer.disconnect();
      delete study.dataset.phase;
    }
  });
})();
