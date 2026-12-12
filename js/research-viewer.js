// Move the running figure, not a copy: both canvases keep their time and resize together.
(() => {
  const viewer = document.createElement('dialog');
  if (!viewer.showModal) return;
  viewer.className = 'research-viewer';
  document.querySelector('.research-page').append(viewer);
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'figure-toggle';
  close.setAttribute('aria-label', 'Close enlarged animation');
  close.textContent = '×';
  close.onclick = () => viewer.close();
  viewer.append(close);
  viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
  for (const figure of document.querySelectorAll('.research-orbit-animation')) {
    const stage = figure.parentElement;
    const title = figure.querySelector('.research-animation-labels').textContent.trim();
    const expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'figure-toggle';
    expand.title = 'Enlarge animation';
    expand.setAttribute('aria-label', 'Enlarge ' + title);
    expand.setAttribute('aria-haspopup', 'dialog');
    expand.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    stage.append(expand);
    expand.onclick = () => {
      viewer.setAttribute('aria-label', title);
      viewer.append(figure);
      viewer.onclose = () => {
        stage.prepend(figure);
        expand.focus({preventScroll: true});
      };
      viewer.showModal();
    };
  }
})();
