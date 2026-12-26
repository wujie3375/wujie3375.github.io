---
layout: page
lang: zh
permalink: /research/zh
title: 研究方向
styles: [research, author-roles]
description: 吴洁的研究方向：移动源效应、信号建模与推断、引力与黑洞、引力波背景。
---

{% assign research_card_papers = site.data.papers | sort: 'sortable_date' | reverse %}

<div class="research-page" markdown="1">
<div class="research-intro" markdown="1">

# 研究方向 {#research}

我的研究关注致密双星的物理性质及其周围环境如何影响引力波信号。通过构建和比较不同的波形模型，我研究源的运动、周围物质、引力透镜以及可能偏离广义相对论的效应在观测信号中留下的特征。

多台探测器的联合观测有助于分离银河系内相互交叠的双星信号，并区分不同的引力波极化模式。在种群研究方面，我利用双黑洞并合事件的质量、自旋和红移分布，探索黑洞的成长过程。

完整论文列表见[学术论文]({{ '/publications/zh' | relative_url }})。

</div>

<div class="research-themes">
{% include research_card.html
  id="moving-sources"
  title="移动源效应"
  question="致密双星的运动如何揭示其所处的天体物理环境？"
  description="反冲、轨道运动和环境效应都会在引力波信号中留下印记。我利用这些印记研究黑洞的反冲速度，以及球状星团、超大质量黑洞和活动星系核吸积盘的性质。

我也关注层级系统中的重复引力透镜效应，以及如何结合电磁观测和未来的引力波观测，约束双白矮星系统中潜在第三天体的性质。"
  animation="moving-sources"
  caption="轨道运动使引力波频率发生多普勒偏移。"
%}

{% include research_card.html
  id="waveform-modeling"
  title="信号建模与推断"
  question="如何通过信号建模区分不同的物理机制？"
  description="通过比较牛顿近似和后牛顿近似，我研究较简单的波形模型在什么条件下能可靠地描述双星旋近。

我与合作者利用机器学习生成致密双星波形，识别受暗物质晕引力透镜效应影响的信号。我们也研究多台探测器的联合观测能否辨认出偏心双中子星系统中的 <i>g</i> 模共振特征。"
  animation="waveform-modeling"
  caption="随着两个黑洞逐渐旋近并走向并合，引力波信号的振幅和频率不断上升。"
%}

{% include research_card.html
  id="modified-gravity"
  title="引力与黑洞"
  question="如何用引力波检验引力理论、追踪黑洞的成长？"
  description="我研究不同引力理论如何改变双星旋近波形，并评估探测器网络对偏离广义相对论的效应（包括额外的极化模式）的约束能力。

在考虑气体吸积的基础上，我还利用 GWTC-5.0 中的双黑洞并合事件，约束黑洞质量与宇宙膨胀之间可能存在的耦合。"
  animation="modified-gravity"
  caption="广义相对论预言两种张量极化模式，其他引力理论还可能允许额外的极化模式。"
%}

{% include research_card.html
  id="gw-backgrounds"
  title="引力波背景"
  question="如何从前景信号和相关噪声中识别引力波背景？"
  description="大量微弱信号在引力波数据中相互叠加，探测器之间的相关噪声也会干扰对宇宙引力波背景的搜寻。

我的研究涉及银河系双星前景噪声、可分辨双星的参数估计，以及利用机器学习识别宇宙弦产生的引力波背景。我还研究太阳风等离子体引起的相关噪声如何影响空间探测器网络对引力波背景的重建与参数推断。"
  animation="gw-backgrounds"
  caption="大量微弱的银河系双星信号相互叠加，形成混淆前景。"
%}
</div>
</div>

{% include research-scripts.html %}
