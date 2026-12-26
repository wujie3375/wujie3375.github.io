(() => {
  const film = document.getElementById('film-bluehour');
  if (!film) return;
  const colors = ['#c5d5ff','#dde6ff','#f4f1ed','#e6d3c2','#dbbaa7'];
  const rad = Math.PI / 180;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width:600px)');
  let visible = !('IntersectionObserver' in window);
  let frame, clock, bands, last;

  // Each brightness band shares a bitmap. Draw points once; CSS rotates the
  // completed exposures using the original northern-sky clock.
  function layer(canvas) {
    const scale = Math.min(2.5, (small.matches ? 1 : 1.5) * devicePixelRatio);
    canvas.width = canvas.height = Math.round(544 * scale);
    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(canvas.width / 544, canvas.height / 544);
    ctx.lineCap = 'round';
    return ctx;
  }

  function prepare() {
    const sky = JSON.parse(document.getElementById('bh-catalogue').textContent);
    const scene = film.querySelector(small.matches ? '.bh-small' : '.bh-wide');
    bands = ['bright','medium','faint'].map((name,i) => ({
      points: layer(scene.querySelector('canvas.bh-points.bh-' + name)),
      trails: layer(scene.querySelector('canvas.bh-trails.bh-' + name)),
      start: 11.25 + 6*i, stars: [], length: 0
    }));
    for (const [,r,angle,mag,bv] of sky) {
      const band = bands[mag < 3.8 ? 0 : mag < 5.05 ? 1 : 2];
      const q = 7.1 - mag, width = .37 + .15*q;
      const ink = colors[bv < .17 ? 0 : bv < .46 ? 1 : bv < .82 ? 2 : bv < 1.28 ? 3 : 4];
      const {points, trails, start} = band;
      points.fillStyle = ink;
      points.globalAlpha = Math.min(1, .44 + .12*q);
      points.beginPath();
      points.arc(r*Math.cos(angle*rad), r*Math.sin(angle*rad), width/2, 0, 2*Math.PI);
      points.fill();

      const a = (angle - start)*rad, rise = r*Math.sin((59.25 - start)*rad);
      const gradient = trails.createLinearGradient(0, 0, rise*Math.sin(a), -rise*Math.cos(a));
      gradient.addColorStop(0, ink+'00');
      gradient.addColorStop(.07, ink+'1f');
      gradient.addColorStop(.22, ink+'99');
      gradient.addColorStop(.42, ink+'e6');
      gradient.addColorStop(1, ink);
      band.stars.push({r, a, width, gradient, alpha: Math.min(1, .43 + .06*q*q)});
    }
    clock = scene.querySelector('.bh-stars').getAnimations()[0];
  }

  function expose(progress) {
    for (const band of bands) {
      const length = Math.max(0, Math.min(progress, 59.25) - band.start);
      if (length === band.length) continue;
      band.length = length;
      const ctx = band.trails;
      ctx.clearRect(-272, -272, 544, 544);
      if (!length) continue;
      for (const star of band.stars) {
        ctx.lineWidth = star.width;
        ctx.globalAlpha = star.alpha;
        ctx.strokeStyle = star.gradient;
        ctx.beginPath();
        ctx.arc(0, 0, star.r, star.a, star.a - length*rad, true);
        ctx.stroke();
      }
    }
  }

  function tick(now) {
    if (!last || now-last >= 32) {
      last = now;
      expose(100 * clock.effect.getComputedTiming().progress);
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    // 保留静态首帧，跨页过渡完成后再创建星轨画布并启动原有时钟。
    if (!bands && visible && document.activeViewTransition) {
      document.activeViewTransition.finished.then(sync);
      return;
    }
    const play = visible && !document.hidden && !motion.matches;
    film.classList.toggle('is-playing', play);
    if (!visible || document.hidden) return;
    if (!bands || (!motion.matches && !clock)) prepare();
    if (play && clock) frame = requestAnimationFrame(tick);
    else expose(59.25);
  }

  if (!visible) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(film);
  }
  function reset() { bands = null; sync(); }
  small.addEventListener('change', reset);
  motion.addEventListener('change', reset);
  document.addEventListener('visibilitychange', sync);
  sync();
})();
