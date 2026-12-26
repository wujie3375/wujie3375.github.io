// Move the running figure, not a copy: both canvases keep their time and resize together.
(() => {
  const viewer = document.createElement('dialog');
  if (!viewer.showModal) return;
  viewer.className = 'research-viewer';
  document.querySelector('.research-page').append(viewer);
  const zh = document.documentElement.lang === 'zh-CN';
  viewer.innerHTML = `
    <button type="button" class="figure-toggle" aria-label="${zh ? '关闭放大视图' : 'Close enlarged animation'}">×</button>
    <div class="viewer-controls">
      <button type="button" aria-label="${zh ? '上一个动画' : 'Previous animation'}">‹</button>
      <span class="viewer-index" role="status"></span>
      <button type="button" aria-label="${zh ? '下一个动画' : 'Next animation'}">›</button>
    </div>`;
  const [close, previous, next] = viewer.querySelectorAll('button');
  const indicator = viewer.querySelector('.viewer-index');
  close.onclick = () => viewer.close();
  const slides = [];
  let current, opener;
  function show(index) {
    if (current) current.stage.prepend(current.figure);
    current = slides[index];
    viewer.setAttribute('aria-label', current.title);
    indicator.textContent = (index + 1) + ' / ' + slides.length;
    indicator.setAttribute('aria-label', current.title);
    viewer.append(current.figure);
  }
  function step(delta) {
    show((slides.indexOf(current) + delta + slides.length) % slides.length);
  }
  previous.onclick = () => step(-1);
  next.onclick = () => step(1);
  viewer.onkeydown = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    step(e.key === 'ArrowLeft' ? -1 : 1);
  };
  let start;
  viewer.onpointerdown = e => {
    start = e.pointerType === 'touch' && e.isPrimary && current.figure.contains(e.target) ? e : null;
  };
  viewer.onpointercancel = () => { start = null; };
  viewer.onpointerup = e => {
    if (!start || start.pointerId !== e.pointerId) return;
    const dx = e.clientX - start.clientX;
    const dy = e.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(48, 1.5 * Math.abs(dy))) step(dx < 0 ? 1 : -1);
  };
  viewer.onclose = () => {
    current.stage.prepend(current.figure);
    current = null;
    opener.focus({preventScroll: true});
  };
  viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
  for (const figure of document.querySelectorAll('.research-orbit-animation')) {
    const stage = figure.parentElement;
    const title = figure.querySelector('.research-animation-labels').textContent.trim();
    const expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'figure-toggle';
    expand.title = zh ? '放大动画' : 'Enlarge animation';
    expand.setAttribute('aria-label', (zh ? '放大动画：' : 'Enlarge ') + title);
    expand.setAttribute('aria-haspopup', 'dialog');
    expand.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    stage.append(expand);
    const index = slides.push({stage, figure, title}) - 1;
    expand.onclick = () => {
      opener = expand;
      show(index);
      viewer.showModal();
    };
  }
})();
