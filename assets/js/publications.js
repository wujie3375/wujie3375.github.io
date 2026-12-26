// HTML 默认显示完整名单；增强后，同一篇的两处省略共用一次展开。
function setupAuthors(row) {
  const more = row.querySelectorAll('.paper-card__authors-more');
  if (!more.length) return;
  const rest = row.querySelectorAll('.paper-card__authors-rest');
  const less = row.querySelector('.paper-card__authors-less');
  let trigger = more[0];
  function setExpanded(expanded) {
    row.classList.toggle('is-expanded', expanded);
    rest.forEach(span => { span.hidden = !expanded; });
    more.forEach(button => {
      button.hidden = expanded;
      button.setAttribute('aria-expanded', String(expanded));
    });
    less.hidden = !expanded;
  }
  setExpanded(false);
  row.addEventListener('click', event => {
    const button = event.target.closest('.paper-card__authors-more');
    if (button) trigger = button;
    else if (less.hidden) return;
    setExpanded(Boolean(button));
    (button ? less : trigger).focus({ preventScroll: true });
  });
}

// 按原始书目信息检索，不受作者折叠和 MathJax 替换标题的影响。
window.addEventListener('DOMContentLoaded', () => {
  const zh = document.documentElement.lang === 'zh-CN';
  const controls = document.querySelectorAll('.publication-filters input');
  const list = document.getElementById('all-articles');
  const search = document.getElementById('paper-search');
  if (!controls.length || !list || !search) return;
  list.querySelectorAll('.paper-card__authors').forEach(setupAuthors);
  const status = document.querySelector('.publication-result [role="status"]');
  const clear = document.querySelector('.publication-result button');
  const thesis = document.getElementById('thesis-section');
  const normalize = text => text.toLowerCase().replace(/[$*†]/g, '').replace(/[-–—:]+/g, ' ').trim();
  const cards = Array.from(list.querySelectorAll('.paper-card'));
  const index = cards.map(card => normalize(card.dataset.search));
  const firstOnly = document.querySelector('.publication-filters input[value="first"]');
  firstOnly.nextElementSibling.querySelector('b').textContent =
    cards.filter(card => card.dataset.authorRole !== 'co-author').length;
  const years = list.querySelectorAll('.publication-year');
  function filterPublications() {
    const query = normalize(search.value);
    const terms = query.split(/\s+/);
    let count = 0;
    cards.forEach((card, i) => {
      const excluded = firstOnly.checked && card.dataset.authorRole === 'co-author';
      card.hidden = excluded || !terms.every(term => index[i].includes(term));
      if (!card.hidden) count++;
    });
    let tocChanged = thesis.hidden !== Boolean(query);
    thesis.hidden = Boolean(query);
    years.forEach(section => {
      const hidden = !section.querySelector('.paper-card:not([hidden])');
      if (section.hidden === hidden) return;
      section.hidden = hidden;
      tocChanged = true;
    });
    const found = zh ? '找到 ' + count + ' 篇论文' : count + (count === 1 ? ' paper found' : ' papers found');
    const empty = zh ? '未找到相关论文，请尝试其他关键词、作者或 arXiv 编号。' : 'No papers found. Try another title, author, or arXiv ID.';
    status.textContent = query ? (count ? found : empty) : '';
    clear.hidden = count !== 0;
    if (tocChanged) document.dispatchEvent(new Event('toc:refresh'));
  }
  clear.onclick = () => {
    controls[0].checked = true;
    search.value = '';
    filterPublications();
    search.focus();
  };
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || document.querySelector('dialog[open]')) return;
    if (e.key === '/' && !e.target.matches('input,textarea,[contenteditable]')) {
      e.preventDefault();
      search.focus();
    } else if (e.key === 'Escape' && e.target === search && search.value) {
      e.preventDefault();
      search.value = '';
      filterPublications();
    }
  });
  search.addEventListener('input', filterPublications);
  controls.forEach(input => input.addEventListener('change', filterPublications));
  window.addEventListener('pageshow', event => {
    if (event.persisted) filterPublications();
  });
  filterPublications();
});
