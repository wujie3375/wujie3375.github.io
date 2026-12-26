/* 目录和火箭共用一次滚动测量，仅在宽屏启用。 */
(function () {
  'use strict';
  const tools = document.querySelector('.page-tools');
  const toc = document.getElementById('toc');
  const list = document.getElementById('toc-list');
  const rocket = document.getElementById('rocket');
  const footer = document.querySelector('.footer-wrap');
  const wide = matchMedia('screen and (min-width: 1401px)');
  const short = matchMedia('(max-height: 600px)');
  let entries = [], active, frame;

  function scrollToTop() {
    // 返回顶部后，语言切换不应再恢复先前的目录锚点。
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) rocket.classList.add('launching');
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }
  rocket.addEventListener('click', scrollToTop);
  function resetLaunch(event) {
    if (event.animationName === 'liftoff') rocket.classList.remove('launching');
  }
  rocket.addEventListener('animationend', resetLaunch);
  rocket.addEventListener('animationcancel', resetLaunch);

  function update() {
    frame = 0;
    const threshold = Math.min(160, innerHeight * .2);
    const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const clearance = short.matches ? 0 : Math.max(0, innerHeight - footer.getBoundingClientRect().top + 12);
    let current = entries[0];
    for (const entry of entries) {
      if (entry.header.getBoundingClientRect().top > (atBottom ? innerHeight : threshold)) break;
      current = entry;
    }
    tools.style.setProperty('--rocket-footer-clearance', clearance + 'px');
    if (active !== current) {
      active?.link.removeAttribute('aria-current');
      active = current;
      active?.link.setAttribute('aria-current', 'location');
      revealActive();
    }
  }

  function revealActive() {
    if (!active) return;
    const link = active.link;
    list.style.setProperty('--toc-y', link.offsetTop + 'px');
    list.style.setProperty('--toc-height', link.offsetHeight + 'px');
    if (toc.scrollHeight <= toc.clientHeight) return;
    const top = list.offsetTop + link.offsetTop;
    if (top < toc.scrollTop) toc.scrollTop = top;
    else if (top + link.offsetHeight > toc.scrollTop + toc.clientHeight)
      toc.scrollTop = top + link.offsetHeight - toc.clientHeight;
  }

  function buildToc() {
    entries = [];
    document.querySelectorAll('#main h1, #main h2').forEach((header, index) => {
      if (!header.getClientRects().length) return;
      if (!header.id) header.id = 'section-' + index;
      const link = document.createElement('a');
      link.href = '#' + header.id;
      link.textContent = header.textContent;
      if (header.tagName === 'H2') link.className = 'toc-subsection';
      entries.push({ header, link });
    });
    list.replaceChildren(...entries.map(entry => entry.link));
    toc.hidden = !entries.length;
    update();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  const observer = new ResizeObserver(revealActive);
  function sync() {
    if (wide.matches) {
      buildToc();
      observer.observe(toc);
      document.addEventListener('toc:refresh', buildToc);
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      observer.disconnect();
      document.removeEventListener('toc:refresh', buildToc);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    }
  }
  wide.addEventListener('change', sync);
  sync();
}());
