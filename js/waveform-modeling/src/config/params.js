import {visual as series} from '../../../agn-triple/src/config/params.js';

// 全部时间/频率是展示单位；质量比用于质心分配，不将播放秒伪装成物理观测秒。
export const model=Object.freeze({
  massLarge:30,massSmall:20,
  cycleSeconds:13,
  inspiralEnd:8.6,mergerPeak:9.7,signalEnd:11.25,
  // 仅删除末尾 1 秒静止等待；11.25 秒前的旋近、并合、振铃完全保持原时序。
  fadeInSeconds:0.40,fadeOutStart:12.35,fadeOutEnd:12.97,
  blendStart:9.1,
  frequencyStart:0.72,frequencyBridge:2.45,frequencyPeak:5.4,frequencyRingdown:5.05,
  amplitudeBridge:0.45,
  ringdownDecay:0.26,ringdownShoulder:0.13,ringdownFrequencyDecay:0.22,ringdownEndFade:0.20,
  initialSeparation:2.7,
  phaseSamples:6144
});
// 仅复用系列的颜色与黑洞 ShaderMaterial 外观，不共享 AGN 动力学。
export const appearance=Object.freeze({
  smallHaloColor:[.38,.65,1.0],centralHaloColor:series.centralHaloColor
});
export const visual=Object.freeze({
  titleText:'Compact Binary Coalescence',
  canvasWidth:960,canvasHeight:720,aspectRatio:4/3,renderScale:1,maxRenderPixels:1280*960,
  backgroundColor:series.backgroundColor,exposure:series.exposure,maxPixelRatio:1.75,
  largeRadius:0.36,smallRadius:0.27,finalRadius:0.52,
  cameraPosition:[0,-8,5.5],cameraHalfHeight:2.8,sourceScreenY:0.39,
  sourceHalfWidth:2.7,pushIn:.04,lensRadiusFactor:1.12,lensRange:3.6,
  mergerHaloBoost:1.20,neckWidth:.235,
  mergerShapeDeformationStrength:0.28,mergerShapeDeformationDuration:1.65,
  ringdownDistortion:0.055, // 与 waveform 直接共用包络，不再叠加第二套阻尼。
  rippleStrength:0.68,rippleDuration:2.0,rippleRiseSeconds:0.24,
  rippleStartRadius:0.75,ripplePropagationSpeed:1.8, // 固定传播速度，与持续 GW 相同；半径永不回缩。
  rippleColor:[1.20,0.77,0.30],
  hazeColor:[0.32,0.18,0.07],hazeOpacity:0.09,hazeSize:6,
  starCount:335,flareCount:7,starSize:1.95,starOpacity:0.59,starSeed:3375,starColor:series.starColor,starDistance:18,
  starFieldInset:0.96,starWaveformPadding:0.035,
  // 波前经过时星像的最大偏移和扰动半宽（场景单位），不改变真实星位。
  starRippleShift:0.067,starRippleWidth:0.24,starRippleGain:1.28,
  waveformLeft:0.06,waveformRight:0.95,waveformCenterY:0.79,waveformHeight:0.26,
  waveformColor:'#f1cf8d',waveformLineWidth:series.waveformLineWidth,waveformGlowColor:'#d7a557',
  guideOpacity:.24,penRadius:2.3,
  waveformSamples:2048,
  // 每个 GW 周期发射一次；首个事件对齐播放开始，随后始终跟随同一 chirp 相位。
  gwEnabled:true,gwPhaseMultiplier:2,gwEmissionPhaseStep:2*Math.PI,timeScaleInner:1,gwAlignEmissionStart:true,
  gwVisualSpeed:1.8,gwMaxVisibleFronts:22,gwMaxRadius:6.0,gwFadeInRadius:0.16,
  gwFadeStart:5.0,gwFadeEnd:6.0,gwAttenuation:0.12,gwAttenuationPower:1,
  gwColor:[0.21,0.55,1.0],gwAlpha:0.36,gwGlowStrength:0.94,
  gwVolumeStrength:0.115,gwFrontStrength:1.40,gwFrontPeak:0.84,gwFrontWidth:0.058,gwFrontVariation:0.10,
  gwFrontMaxWorldWidth:0.14, // 远处亮边不随半径无限加宽，避免高频历史波叠成整片灰雾。
  gwThickness:0.28,gwShellPeak:0.48,gwEdgeFadeStart:0.68,gwScreenFade:[0.555,0.725],
  gwDirectionalStrength:0.08,gwPhaseStrengthVariation:0,
  gwSphereWidthSegments:32,gwSphereHeightSegments:20,gwRenderOrder:1,gwPhaseRootIterations:32,
  gwInspiralFloor:0,gwAmplitudePower:1,
  gwBrightnessAmplitudeGain:1.20,
  gwGlobalBrightnessScale:1.45, // 同比例增强三阶段；merger 主余波 alpha 仍小于 1。
  gwAgeFadeRate:0.45,gwAgeFadeDelay:0.15,gwFrontAgeFadePower:0, // 远边缘仍保留淡影；源的快速振铃包络仍为原值。
  gwRingdownFadeDelay:0.10,gwRingdownFadeTime:0.65,gwRingdownBrightnessFloor:0.06, // 峰后显示亮度另行阻尼，不缩短传播半径。
  gwPhaseFadeStart:0,gwPhaseFadeEnd:0 // CBC 只按传播半径淡出，不再因高频发射过快回收较大的历史前沿。
});
