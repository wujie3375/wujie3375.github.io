(() => {
  const header = document.querySelector('.navigation-wrapper');
  const nav = header.querySelector('nav');
  const current = nav.querySelector('[aria-current="page"]');
  if (!current) return;
  const line = document.createElement('span');
  line.className = 'nav-indicator';
  header.append(line);
  function mark(link, animate = true) {
    // 布局变化时直接对齐，避免旧位置在窄屏上短暂撑宽页面。
    line.style.transition = animate ? '' : 'none';
    const box = link.getBoundingClientRect();
    const origin = header.getBoundingClientRect();
    line.style.width = box.width + 'px';
    line.style.transform = 'translate(' + (box.left - origin.left) + 'px,' +
      (box.bottom - origin.top + 4) + 'px)';
  }
  const reset = () => mark(nav.querySelector('a:focus-visible') || current);
  const align = () => mark(nav.querySelector('a:focus-visible') || current, false);
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'touch') mark(link);
    });
    link.addEventListener('focus', () => mark(link));
  });
  nav.addEventListener('pointerleave', reset);
  nav.addEventListener('focusout', () => requestAnimationFrame(reset));
  window.addEventListener('resize', align);
  window.addEventListener('pageshow', align);
  document.fonts.ready.then(align);
  align();
})();
