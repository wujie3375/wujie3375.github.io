// Without JS or with reduced motion, the photograph remains a finished still.
(() => {
  const film = document.getElementById('film-bluehour');
  if (!film) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = !('IntersectionObserver' in window);

  function sync() {
    film.classList.toggle('is-playing', visible && !document.hidden && !motion.matches);
  }

  if (!visible) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(film);
  }
  film.closest('.about-films').classList.add('can-animate');
  sync();
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
