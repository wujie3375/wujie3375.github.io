// 所有论文卡片共用一个作者展开函数，不在每张卡片重复输出。
function toggleAuthors(uniqueId) {
  const full = document.getElementById('author-full-' + uniqueId);
  const more = document.getElementById('etal-link-' + uniqueId);
  if (!full || !more) return;
  const expanding = full.hidden;
  full.hidden = !expanding;
  more.hidden = expanding;
  more.setAttribute('aria-expanded', String(expanding));
  (expanding ? full.querySelector('button') : more).focus();
}
// 按原始书目信息检索，不受作者折叠和 MathJax 替换标题的影响。
window.addEventListener('DOMContentLoaded', () => {
  const controls = document.querySelectorAll('.publication-filters input');
  const list = document.getElementById('all-articles');
  const search = document.getElementById('paper-search');
  if (!controls.length || !list || !search) return;
  const status = search.parentElement.querySelector('[role="status"]');
  const normalize = text => text.toLowerCase().replace(/[$*†]/g, '').replace(/[-–—:]+/g, ' ').trim();
  const cards = Array.from(list.querySelectorAll('.paper-card'));
  const index = cards.map(card => normalize(card.dataset.search));
  const firstOnly = document.querySelector('.publication-filters input[value="first"]');
  function filterPublications() {
    const query = normalize(search.value);
    const terms = query.split(/\s+/);
    let count = 0;
    cards.forEach((card, i) => {
      const excluded = firstOnly.checked && card.dataset.authorRole === 'co-author';
      card.hidden = excluded || !terms.every(term => index[i].includes(term));
      if (!card.hidden) count++;
    });
    let number = count;
    for (const card of cards) {
      if (!card.hidden) card.querySelector('.paper-card__number').textContent = '#' + number--;
    }
    list.querySelectorAll('.publication-year').forEach(section => {
      section.hidden = !section.querySelector('.paper-card:not([hidden])');
    });
    status.textContent = !query ? '' : count ? count + (count === 1 ? ' paper found' : ' papers found') : 'No matching papers. Try another search or filter.';
    document.dispatchEvent(new Event('toc:refresh'));
  }
  search.parentElement.hidden = false;
  search.addEventListener('input', filterPublications);
  controls.forEach(input => input.addEventListener('change', filterPublications));
  window.addEventListener('pageshow', event => {
    if (event.persisted) filterPublications();
  });
  filterPublications();
});
