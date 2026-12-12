---
layout: page
permalink: /publications
title: Publications
description: Research publications by Jie Wu, listed in reverse chronological order.
---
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

{% assign publication_styles = site.static_files | where: 'path', '/assets/css/publications.css' | first %}
<link rel="stylesheet" href="{{ '/assets/css/publications.css' | relative_url }}?v={{ publication_styles.modified_time | date: '%s' }}">
{% assign role_styles = site.static_files | where: 'path', '/assets/css/author-roles.css' | first %}
<link rel="stylesheet" href="{{ '/assets/css/author-roles.css' | relative_url }}?v={{ role_styles.modified_time | date: '%s' }}">

<div class="publications-page" markdown="1">

# Publications

{% include publication_summary.html papers=site.data.papers %}

<p class="publication-filter-hint" id="publication-filter-hint">Choose which publications to display.</p>
<div class="publication-filters" role="radiogroup" aria-label="Filter publications" aria-describedby="publication-filter-hint">
  <label class="publication-filter">
    <input type="radio" name="publication-view" value="all" checked aria-controls="all-articles">
    <span>All research papers</span>
  </label>
  <label class="publication-filter">
    <input type="radio" name="publication-view" value="first" aria-controls="all-articles">
    <span>First-author papers</span>
  </label>
</div>

<div class="publication-search" role="search" hidden>
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
  </svg>
  <input type="search" id="paper-search" aria-label="Search research papers by title, author, journal, year or arXiv ID" placeholder="Title, author or arXiv ID" aria-controls="all-articles">
  <span role="status"></span>
</div>

<div class="publication-notes">
  <p>Papers are listed newest first, by publication date or, if unavailable, by arXiv submission date.</p>
  <p>(*: corresponding author; †: these authors contributed equally)</p>
</div>

---

{% assign publications = site.data.papers | sort: "sortable_date" | reverse %}
{% assign grouped_publications = publications | group_by_exp: "pub", "pub.sortable_date | split: '-' | first" | sort: "name" | reverse %}

<div id="all-articles">
  {% assign total_number = publications.size %}
  {% for group in grouped_publications %}
    <section class="publication-year">
    <h2 class="publication-year__heading" id="publications-{{ group.name }}">{{ group.name }}</h2>
    {% for pub in group.items %}
      {% capture unique_id %}all-{{ group.name }}-{{ forloop.index }}{% endcapture %}
      {% include paper_card.html 
        unique_id=unique_id
        title=pub.title 
        subtitle=pub.subtitle 
        authors=pub.authors 
        date=pub.date 
        journal=pub.journal 
        journal_link=pub.journal_link 
        volume=pub.volume 
        article_number=pub.article_number 
        arxiv=pub.arxiv 
        author_order=pub.author_order
        etal=pub.etal
        number=total_number %}
      {% assign total_number = total_number | plus: -1 %}
    {% endfor %}
    </section>
  {% endfor %}
</div>
{% assign publication_controls = site.static_files | where: 'path', '/assets/js/publications.js' | first %}
<script src="{{ '/assets/js/publications.js' | relative_url }}?v={{ publication_controls.modified_time | date: '%s' }}" defer></script>

# Degree Thesis

<div class="publication-thesis">
{% include paper_card.html
  title="An Analysis of the LIGO Gravitational Waves Data Based on Newtonian Approximate Model"
  subtitle="(Excellent Graduation Thesis)"
  authors="Jie Wu"
  date="May 2022, advisor: Assoc. Prof. Di Wu"
  journal="Undergraduate Thesis"
  volume=" "
  arxiv=false
  article_number="(in Chinese)"
  number="0"
  show_role=false
  author_order=1
%}
</div>
> I'm hoping that by listing these, it'll be easier for me to find them later on. (￢_￢)

</div>
