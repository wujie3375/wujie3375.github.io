{% assign lang = page.lang | default: 'en' %}
{% assign t = site.data.i18n[lang] %}
{% assign bio = t.about %}

## {{ bio.hobbies }} {#hobbies}

<div class="about-interests">
<ul>
{% for hobby in bio.interests %}
  <li>
    {% include hobby_icon.html name=hobby.icon %}
    <div class="hobby-card__text">
      <strong>{{ hobby.title }}</strong>
      <p>{{ hobby.text }}</p>
    </div>
  </li>
{% endfor %}
</ul>
</div>

{% if lang == 'zh' %}想聊聊引力波、物理、科研合作，或是分享些有趣的事情，欢迎写信给我：{{ site.owner.email | escape }}。{% else %}If you’d like to talk about gravitational waves, physics, collaboration, or just share something interesting, feel free to reach out at {{ site.owner.email | escape }}.{% endif %}

---

## {{ bio.research }} {#research-interests}

<div class="about-details about-research-interests">
<ul>
{% for topic in bio.topics %}
  <li>{% include research_interest_icon.html name=topic.icon %} <strong>{{ topic.title }}</strong><br>{{ topic.text }}</li>
{% endfor %}
</ul>
</div>

{% assign sections = 'education,experience' | split: ',' %}
{% for section in sections %}

---

## {{ bio[section] }} {#{{ section }}}

<ol class="experience-timeline" aria-label="{{ bio[section] }}" role="list" markdown="0">
{% for item in site.data.experience[section] %}
<li class="experience-timeline__item{% if item.expected %} experience-timeline__item--current{% endif %}">
{% include experience_card.html item=item %}
</li>
{% endfor %}
</ol>
{% endfor %}

---

## {{ bio.skills }} {#skills}

<dl class="about-skills">
  <dt>{{ bio.programming }}</dt>
  <dd>{% if lang == 'zh' %}Python、Mathematica、MATLAB{% else %}<code>Python</code>, <code>Mathematica</code>, <code>MATLAB</code>.{% endif %}</dd>
  <dt>{{ bio.analysis }}</dt>
  <dd>{{ bio.methods }}</dd>
  <dt>{{ bio.language }}</dt>
  <dd>{{ bio.languages }}</dd>
  <dt>{{ bio.teaching }}</dt>
  <dd>{{ bio.certificate }}</dd>
</dl>

---

<div class="about-easter-egg" id="physics-formulas" markdown="0">
  <div class="series-formula">\[\sum_{n=1}^{\infty}\frac{1}{n}=1+\frac{1}{2}+\frac{1}{3}+\frac{1}{4}+\frac{1}{5}+\cdots=\infty\]</div>
  <p>Smaller terms. Bigger sums.</p>
</div>
<script>
(() => {
  const formula = document.querySelector('.series-formula');
  formula.classList.add('pending');
  function load() {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js';
    function fallback() {
      formula.textContent = '∑ 1/n = 1 + 1/2 + 1/3 + 1/4 + 1/5 + ⋯ = ∞';
      formula.classList.remove('pending');
    }
    script.onerror = fallback;
    script.onload = () => MathJax.startup.promise.then(() => formula.classList.remove('pending'), fallback);
    document.head.append(script);
  }
  if (!('IntersectionObserver' in window)) return load();
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    load();
  }, {rootMargin: '1000px 0px'}).observe(formula);
})();
</script>

</div>
