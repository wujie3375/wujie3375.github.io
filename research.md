---
layout: page
permalink: /research
title: Research
description: Research on moving sources, signal modeling and inference, gravity and black holes, and gravitational-wave backgrounds.
---

{% assign research_styles = site.static_files | where: 'path', '/assets/css/research.css' | first %}
<link rel="stylesheet" href="{{ '/assets/css/research.css' | relative_url }}?v={{ research_styles.modified_time | date: '%s' }}">
{% assign role_styles = site.static_files | where: 'path', '/assets/css/author-roles.css' | first %}
<link rel="stylesheet" href="{{ '/assets/css/author-roles.css' | relative_url }}?v={{ role_styles.modified_time | date: '%s' }}">

<div class="research-page" markdown="1">
<div class="research-intro" markdown="1">

# Research

Gravitational waves carry clues about compact binaries, their environments, and the nature of gravity. My research combines GW modeling and data analysis to connect physical models with observable signals, from individual binaries to stochastic backgrounds.

Explore the themes below through short introductions, illustrative animations, and related papers. Full citations and author lists are available on the [Publications page]({{ '/publications' | relative_url }}).

</div>

<div class="research-themes">

<!-- Edit each theme's text here; paper membership is in _data/research.yml. -->
<!-- Future animation scripts belong in /js. -->

<!-- Moving sources -->
{% capture moving_sources_description %}
A binary’s gravitational-wave signal can reveal not only its internal dynamics, but also its motion and environment. My work studies recoil, orbital modulation, gas-induced dynamical friction, and repeated lensing in hierarchical systems. These studies explore how waveform changes can probe kick velocities, globular clusters, supermassive black holes, and AGN disks, including how eccentric and precessing outer orbits alter successive lensing events and the information they carry.
{% endcapture %}

{% include research_card.html
  id="moving-sources"
  title="Moving Sources"
  question="How do a binary’s motion and surroundings shape its gravitational-wave signal?"
  description=moving_sources_description
  animation="moving-sources"
%}

<!-- Signals and Inference: retain the original anchor and animation. -->
{% capture signals_description %}
I compare Newtonian and post-Newtonian approximations to understand when simpler waveforms can reliably describe a binary’s inspiral. With collaborators, I use machine learning to generate compact-binary waveforms and identify signals lensed by dark matter halos. We also study whether a network of detectors can distinguish the imprint of <i>g</i>-mode resonances in eccentric neutron star binaries.
{% endcapture %}

{% include research_card.html
  id="waveform-modeling"
  title="Signals and Inference"
  question="How can we model astrophysical signals and use them to distinguish between physical scenarios?"
  description=signals_description
  animation="waveform-modeling"
%}

<!-- Gravity and Black Holes -->
{% capture modified_gravity_description %}
I use gravitational-wave observations to test gravity and study black hole growth. My work examines how alternative theories change inspiral waveforms and predicts how well detector networks can constrain deviations from general relativity, including additional polarizations. Using binary black hole mergers from GWTC-5.0, I also constrain cosmological coupling while allowing for gas accretion.
{% endcapture %}

{% include research_card.html
  id="modified-gravity"
  title="Gravity and Black Holes"
  question="How can gravitational waves test gravity and reveal how black holes grow?"
  description=modified_gravity_description
  animation="modified-gravity"
%}

<!-- Gravitational-Wave Backgrounds -->
{% capture backgrounds_description %}
Many weak sources overlap in gravitational-wave data, while correlated detector noise can complicate searches for a cosmic background. My work studies Galactic binary foreground subtraction, parameter estimation for resolvable binaries, and machine-learning identification of cosmic-string backgrounds. It also examines how correlated solar-wind plasma noise affects background recovery and parameter inference with space-based detector networks.
{% endcapture %}

{% include research_card.html
  id="gw-backgrounds"
  title="GW Backgrounds"
  question="How can we disentangle overlapping signals, stochastic backgrounds, and correlated noise?"
  description=backgrounds_description
  animation="gw-backgrounds"
%}

</div>
</div>

{% if jekyll.environment == 'development' %}
{% comment %}本地预览：动态导入不继承入口的查询参数，四个动画和共享模块统一按本次构建取版本。{% endcomment %}
{% assign preview_revision = site.time | date: '%s%N' %}
{% assign animation_modules = site.static_files | where_exp: 'f', 'f.path contains "/js/"' | where_exp: 'f', 'f.path contains "/src/"' | where: 'extname', '.js' %}
<script type="importmap">
{"imports":{
  "/js/animation-loader.js": "/js/animation-loader.js?v={{ preview_revision }}",
  "/js/shader-loader.js": "/js/shader-loader.js?v={{ preview_revision }}",
{% for f in animation_modules %}  "{{ f.path }}": "{{ f.path }}?v={{ preview_revision }}"{% unless forloop.last %},{% endunless %}
{% endfor %}}}
</script>
{% endif %}
<script defer src="/js/research-viewer.js"></script>
<!-- 有发布构建时使用压缩入口；否则保留原生源码预览。每个动画仍独立按需加载。 -->
{% assign animation_names = 'moving-sources,waveform-modeling,modified-gravity,gw-backgrounds' | split: ',' %}
{% for animation_name in animation_names %}
  {% assign animation_path = '/js/dist/' | append: animation_name | append: '.js' %}
  {% assign animation_script = site.static_files | where: 'path', animation_path | first %}
  {% if jekyll.environment == 'development' %}{% assign animation_script = nil %}{% endif %}
  {% unless animation_script %}
    {% assign animation_path = '/js/' | append: animation_name | append: '.js' %}
    {% assign animation_script = site.static_files | where: 'path', animation_path | first %}
  {% endunless %}
  {% assign version = animation_script.modified_time | date: '%s' %}
  <script type="module" src="{{ animation_path | relative_url }}?v={{ preview_revision | default: version }}"></script>
{% endfor %}
