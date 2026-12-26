(() => {
  const nav = document.querySelector('.top-navigation nav');
  const current = nav.querySelector('[aria-current="page"]');
  if (!current) return;
  const line = current.querySelector('.nav-indicator');
  function mark(link, animate = true) {
    // 布局变化时直接对齐，避免旧位置在窄屏上短暂撑宽页面。
    line.style.transition = animate ? '' : 'none';
    const box = link.getBoundingClientRect();
    const origin = current.getBoundingClientRect();
    line.style.width = link === current ? '' : box.width + 'px';
    line.style.transform = 'translate(' + (box.left - origin.left) + 'px,' +
      (box.bottom - origin.bottom) + 'px)';
  }
  const activeLink = () => nav.querySelector('a:focus-visible') || current;
  const reset = () => mark(activeLink());
  const align = () => {
    const hovered = matchMedia('(hover: hover)').matches && nav.querySelector('a:hover');
    mark(hovered || activeLink(), false);
  };
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'touch') mark(link);
    });
    link.addEventListener('focus', () => mark(link));
  });
  nav.addEventListener('pointerleave', reset);
  nav.addEventListener('focusout', () => requestAnimationFrame(reset));
  // 弹窗关闭时浏览器会把焦点交还给 CV；它不是当前页面。
  document.querySelector('.cv-picker')?.addEventListener('close', () => mark(current));
  window.addEventListener('resize', align);
  window.addEventListener('pageshow', event => {
    if (event.persisted) align();
  });
  document.fonts.ready.then(align);
  align();
})();
