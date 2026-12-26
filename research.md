---
layout: page
permalink: /research/
title: Research
styles: [research, author-roles]
description: Research on moving sources, signal modeling and inference, gravity and black holes, and gravitational-wave backgrounds.
---

{% assign research_card_papers = site.data.papers | sort: 'sortable_date' | reverse %}

<div class="research-page" markdown="1">
<div class="research-intro" markdown="1">

# Research {#research}

My research connects the physics of compact binaries with what gravitational-wave detectors can measure. I develop and compare waveform models to study how source motion, surrounding matter, lensing, and possible departures from general relativity shape the signals.

My work on detector networks explores how to separate overlapping signals from Galactic binaries and distinguish gravitational-wave polarizations. At the population level, I use the masses, spins, and redshifts of merging black holes to study how they grow.

For full citations and author lists, see [Publications]({{ '/publications/' | relative_url }}).

</div>

<div class="research-themes">

<!-- Edit each theme's text here; paper membership is in _data/research.yml. -->
<!-- Future animation scripts belong in /js. -->

<!-- Moving sources -->
{% capture moving_sources_description %}
I study how recoil, orbital motion, and environmental effects leave imprints on gravitational-wave signals. These imprints can reveal black hole kick velocities and probe the properties of globular clusters, supermassive black holes, and AGN disks. I also investigate repeated gravitational-wave lensing in hierarchical systems and explore how electromagnetic and future gravitational-wave observations can jointly constrain unseen companions to double white dwarfs.
{% endcapture %}

{% include research_card.html
  id="moving-sources"
  title="Moving Sources"
  question="What can the motion of compact binaries reveal about their astrophysical environments?"
  description=moving_sources_description
  animation="moving-sources"
  caption="Orbital motion shifts the observed GW frequency through the Doppler effect."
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
  caption="The signal grows in amplitude and frequency as two black holes spiral toward merger."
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
  caption="General relativity predicts two tensor polarizations; alternative theories may allow additional modes."
%}

<!-- Gravitational-Wave Backgrounds -->
{% capture backgrounds_description %}
Many weak sources overlap in gravitational-wave data, while correlated detector noise can complicate searches for a cosmic background. My work studies the Galactic confusion foreground, parameter estimation for resolvable binaries, and machine-learning identification of cosmic-string backgrounds. It also examines how correlated solar-wind plasma noise affects background recovery and parameter inference with space-based detector networks.
{% endcapture %}

{% include research_card.html
  id="gw-backgrounds"
  title="GW Backgrounds"
  question="How can we disentangle overlapping signals, stochastic backgrounds, and correlated noise?"
  description=backgrounds_description
  animation="gw-backgrounds"
  caption="Many individually weak Galactic binaries combine into a confusion foreground."
%}

</div>
</div>

{% include research-scripts.html %}
