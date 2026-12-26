// 仅在本次切换时通过 URL 片段传递阅读状态，不写入语言偏好。
(() => {
  const link = document.querySelector('.language-switch');
  const search = document.querySelector('#paper-search');
  const first = document.querySelector('.publication-filters input[value="first"]');
  const target = link.href;
  link.addEventListener('click', () => {
    const view = new URLSearchParams();
    if (search?.value) view.set('q', search.value);
    if (first?.checked) view.set('first', '1');
    document.querySelectorAll('.paper-card__authors.is-expanded').forEach(row => view.append('authors', row.id));
    document.querySelectorAll('.research-papers[open]').forEach(el => view.append('theme', el.closest('section').id));
    const anchor = location.hash.slice(1);
    if (anchor && document.getElementById(anchor)) view.set('at', anchor);
    link.href = target + (view.toString() ? '#view?' + view : '');
  });

  if (!location.hash.startsWith('#view?')) return;
  const view = new URLSearchParams(location.hash.slice(6));
  const anchor = document.getElementById(view.get('at'));
  history.replaceState(history.state, '', location.pathname + location.search + (anchor ? '#' + anchor.id : ''));
  // 等论文卡片的折叠与搜索初始化完成后再恢复。
  window.addEventListener('DOMContentLoaded', () => {
    if (search && first) {
      search.value = view.get('q') || '';
      if (view.has('first')) first.checked = true;
      search.dispatchEvent(new Event('input'));
      for (const id of view.getAll('authors')) document.getElementById(id)?.querySelector('.paper-card__authors-more')?.click();
    }
    for (const id of view.getAll('theme')) {
      const details = document.getElementById(id)?.querySelector('.research-papers');
      if (details) details.open = true;
    }
    anchor?.scrollIntoView({behavior: 'instant'});
  });
})();
