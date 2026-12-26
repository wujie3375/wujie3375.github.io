{% assign lang = page.lang | default: 'en' %}
{% assign t = site.data.i18n[lang] %}
<script>
  window.MathJax = {
    tex: {
      inlineMath: [['$', '$'], ['\\(', '\\)']],
      displayMath: [['$$', '$$'], ['\\[', '\\]']]
    },
    options: {
      skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
    }
  };
</script>
<script async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>

<div class="publications-page" markdown="1">

# {{ t.publications }} {#publications}

{% assign publications = site.data.papers | sort: "sortable_date" | reverse %}
{% assign grouped_publications = publications | group_by_exp: "pub", "pub.sortable_date | split: '-' | first" | sort: "name" | reverse %}
{% include publication_summary.html years=grouped_publications total=publications.size %}

<div class="publication-tools">
<div class="publication-filters" role="radiogroup" aria-label="{{ t.filter }}">
  <label><input type="radio" name="publication-view" value="all" checked aria-controls="all-articles"><span>{{ t.all }} <b>{{ site.data.papers.size }}</b></span></label>
  <label><input type="radio" name="publication-view" value="first" aria-controls="all-articles"><span>{{ t.first_filter | default: t.roles.first }} <b></b></span></label>
</div>
<div class="publication-search" role="search">
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
  </svg>
  <input type="search" id="paper-search" aria-label="{{ t.query }}" placeholder="{{ t.search }}" aria-keyshortcuts="/" aria-controls="all-articles">
</div>
</div>
<div class="publication-result">
  <span role="status"></span>
  <button type="button" hidden>{{ t.clear }}</button>
</div>
<div class="publication-notes">
  <p>{{ t.sorting }}</p>
  <p>{{ t.preprint_note }}</p>
  <p>{{ t.notes }}</p>
</div>

<div id="all-articles">
  {% assign total_number = publications.size %}
  {% for group in grouped_publications %}
    <section class="publication-year">
    <h2 class="publication-year__heading" id="publications-{{ group.name }}">{{ group.name }}</h2>
    {% for pub in group.items %}
      {% capture unique_id %}all-{{ group.name }}-{{ forloop.index }}{% endcapture %}
      {% include paper_card.html paper=pub unique_id=unique_id number=total_number %}
      {% assign total_number = total_number | plus: -1 %}
    {% endfor %}
    </section>
  {% endfor %}
</div>
{% assign publication_controls = site.static_files | where: 'path', '/assets/js/publications.js' | first %}
<script src="{{ '/assets/js/publications.js' | relative_url }}?v={{ publication_controls.modified_time | date: '%s' }}" defer></script>

<section id="thesis-section" markdown="1">

# {{ t.thesis }} {#degree-thesis}

<div class="publication-thesis">
{% include paper_card.html
  title="基于牛顿近似模型分析LIGO引力波数据"
  lang="zh-CN"
  subtitle=t.excellent
  authors="吴洁"
  date=t.thesis_date
  journal=t.undergraduate
  arxiv=false
  number="0"
  show_role=false
  author_order=1
%}
</div>
</section>

</div>
