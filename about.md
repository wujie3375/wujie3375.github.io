---
layout: page
permalink: /about
title: About
description: Meet Jie Wu, a PhD student in Physics at Chongqing University studying gravitational waves from compact binaries.
---

<!-- # <span style="color:red">The website is not completed.</span> -->

{% assign about_styles = site.static_files | where: 'path', '/assets/css/about.css' | first %}
<link rel="stylesheet" href="{{ '/assets/css/about.css' | relative_url }}?v={{ about_styles.modified_time | date: '%s' }}">

<div class="about-page" markdown="1">

# About me

Hi there! Welcome to my personal corner of the internet!

I’m **Jie Wu**, a PhD student in Physics at **Chongqing University**, expecting to graduate in June 2028. My research focuses on GW modeling, data analysis, and parameter estimation, particularly source motion, environmental effects, space-based detectors, and tests of gravity. In simple terms, I work on ways to read some of the faintest signals in the universe—and understand the stories behind them.

<div markdown="0">
{% include about-films.html %}
</div>

Most days, this means working with signals, simulations, and code. On good days, it feels a bit like decoding messages from the universe. On other days, it feels like debugging at 2 a.m. with coffee as a co-author.

Outside research, the same curiosity draws me to the sky, engineering, photography, and good stories.


## Hobbies

<div class="about-interests">
<ul>
  <li>
    {% include hobby_icon.html name="telescope" %}
    <div class="hobby-card__text">
      <strong>Physics &amp; Astronomy</strong>
      <p>I never get tired of asking how the universe works, and why it works that way.</p>
    </div>
  </li>
  <li>
    {% include hobby_icon.html name="rocket" %}
    <div class="hobby-card__text">
      <strong>Aerospace</strong>
      <p>Rockets, satellites, and ambitious engineering never stop being exciting.</p>
    </div>
  </li>
  <li>
    {% include hobby_icon.html name="camera" %}
    <div class="hobby-card__text">
      <strong>Photography</strong>
      <p>Capturing star trails, night skies, and quiet moments from a different angle.</p>
    </div>
  </li>
  <li>
    {% include hobby_icon.html name="plane" %}
    <div class="hobby-card__text">
      <strong>Aircraft</strong>
      <p>Giant machines in the sky never stop being fascinating.</p>
    </div>
  </li>
  <li>
    {% include hobby_icon.html name="anime" %}
    <div class="hobby-card__text">
      <strong>Anime</strong>
      <p>Great stories, memorable characters, and emotional damage delivered with style.</p>
    </div>
  </li>
</ul>
</div>

If you’d like to talk about gravitational waves, physics, collaboration, or just share something interesting, feel free to reach out at [wujie3375@gmail.com](mailto:wujie3375@gmail.com).

---

## Research Interests

<div class="about-details about-research-interests" markdown="1">

<!-- 静态 BBH 合并波形示意：前 64% 为加速旋近，合并处达到峰值，后段以阻尼振荡表示铃宕；不是数值相对论模板。 -->
- {% include research_interest_icon.html name="modeling" %} **GW modeling**  
  Post-Newtonian waveforms, moving-source effects, environmental interactions, gravitational lensing.
- {% include research_interest_icon.html name="analysis" %} **Data analysis**  
  Parameter estimation, analytical Fisher-matrix methods, signal processing, Galactic binary foreground subtraction.
- {% include research_interest_icon.html name="detectors" %} **GW detectors**  
  Space- and ground-based detectors, detector response, time-delay interferometry, multiband observations.
- {% include research_interest_icon.html name="binaries" %} **Compact-binary astrophysics**  
  Binary black hole populations, hierarchical triples, supermassive black holes, AGN disks, globular clusters, and gas accretion.
- {% include research_interest_icon.html name="gravity" %} **Gravity and black holes**<br>
  Modified gravity, massive scalar fields, GW polarizations, parametrized tests of GR, and cosmological coupling.

</div>


---

## Education

<ol class="experience-timeline" aria-label="Education" role="list" markdown="0">
<li class="experience-timeline__item experience-timeline__item--current">
{% include experience_card.html 
  timeline=true
  title="Chongqing University" 
  date="Sep 2022 - Jun 2028 (expected)" 
  degree="PhD in Physics" 
  logo="/images/logo2/cqu.png" 
  logo_margin="0"
  fields="
    Advisor: inspirehep.net/authors/1456898|Prof. Jin Li (李瑾)"
%}
</li>

<li class="experience-timeline__item">
{% include experience_card.html 
  timeline=true
  title="China West Normal University" 
  date="Sep 2018 - Jun 2022" 
  degree="B.S. in Physics" 
  logo="/images/logo2/cwnu.png" 
  logo_margin="0"
  fields="
    Advisors: inspirehep.net/authors/1647692|Assoc. Prof. Di Wu (吴迪),
    inspirehep.net/authors/1275221|Assoc. Prof. Guo-Ping Li (李国平)"
%}
</li>
</ol>

---

## Experience

<ol class="experience-timeline" aria-label="Experience" role="list" markdown="0">
<li class="experience-timeline__item">
{% include experience_card.html 
  timeline=true
  title="Beijing Normal University" 
  date="Feb 2024 - Apr 2024" 
  degree="Visiting Student" 
  logo="/images/logo2/bnu.png" 
  logo_margin="0"
  fields="
    Advisor: inspirehep.net/authors/1060083|Prof. Zhoujian Cao (曹周键)"
%}
</li>

<li class="experience-timeline__item">
{% include experience_card.html 
  timeline=true
  title="University of Chinese Academy of Sciences" 
  date="Sep 2020 - Sep 2021" 
  degree="Undergraduate Researcher" 
  logo="/images/logo2/ucas.png" 
  logo_margin="0"
  fields="
    Advisor: inspirehep.net/authors/1040919|Assoc. Prof. Yong Tang (汤勇);
    Program: astro.ucas.ac.cn/index.php/cn/home/2016-03-17-03-00-27/314-2020-3|College Student Innovation and Practice Program"
%}
</li>
</ol>

---

## Skills

<div class="about-details" markdown="1">

- **Programming**  
    `Python`, `Mathematica`, `MATLAB`.
- **Data Analysis**  
    Parameter estimation, Fisher-matrix analysis, signal processing.
- **Languages**    
    Chinese (native), English.
- **Teaching**  
    High School Physics Teacher Qualification Certificate.

</div>



---


<div class="about-easter-egg" id="physics-formulas" markdown="0">
  \[\sum_{n=1}^{\infty}\frac{1}{n}=1+\frac{1}{2}+\frac{1}{3}+\frac{1}{4}+\frac{1}{5}+\cdots=\infty\]
  <p>Smaller terms. Bigger sums.</p>
</div>
<script async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>

</div>
