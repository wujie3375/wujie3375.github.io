import {mainLineWidth} from '../../../agn-triple/src/config/waveformStyle.js';

// 播放秒、频率和应变均为展示单位；双频叠加不对应某个已拟合的修改引力理论。
const signalEnd=13.2,visibleGRCycles=6;
const grFrequency=visibleGRCycles/signalEnd;
const grColor='#D7DDE3',modifiedColor='#FF982F';
export const model=Object.freeze({
  cycleSeconds:14,signalEnd,visibleGRCycles,
  fadeInSeconds:0.45,fadeOutStart:13.2,fadeOutEnd:13.98,
  grWaveFrequency:grFrequency,grWaveAmplitude:1,grWavePhase:-4.96,
  modifiedExtraFrequency:grFrequency/2,modifiedExtraAmplitude:0.60,modifiedExtraPhase:0.74 // cos(0.5*theta + 0.74)，相位相对同一个 theta。
});
export const visual=Object.freeze({
  canvasWidth:960,canvasHeight:720,aspectRatio:4/3,renderScale:1,
  maxPixelRatio:1.75,maxRenderPixels:1280*960,
  backgroundColor:'#0b111b',
  titleText:'Six Polarization Modes',
  panelGridRows:2,panelGridCols:3,panelGridLeft:0.035,panelGridRight:0.965,
  panelGridTop:0.140,panelGridBottom:0.750,minGridTopPixels:64,
  columnLabels:['Tensor','Vector','Scalar'],columnFamilies:['tensor','vector','scalar'],
  groupHeaderVisible:true,groupLabelFontSize:18,minGroupLabelFontSize:14,
  groupHeaderGap:7,minGroupHeaderGap:6, // 按实际字形 descent 留出标题到面板的净空，不再只移动基线。
  modeLabelOffsetY:26,minModeLabelOffsetY:17,
  panelSpacing:9,rowSpacing:14,panelCornerRadius:10,panelFill:'rgba(173,190,210,0.022)',
  panelBorder:'rgba(155,172,192,0.15)',panelBorderLineWidth:1.0,
  ringRadiusFraction:0.28,ringCenterY:0.57,ringSamples:128,
  modeAmplitudeTensor:0.235,modeAmplitudeScalar:0.195,modeAmplitudeVector:0.26,
  tensorColor:grColor,scalarColor:modifiedColor,vectorColor:'#83b9a5',
  referenceColor:'#c3cfdc',referenceCircleAlpha:0.43,referenceLineWidth:1.2,minReferenceLineWidth:1,
  referenceDash:[8,5],minReferenceDash:[5,3],axisColor:'#91a4ba',axisLength:1.34,axisLineWidth:1.35,minAxisLineWidth:1,
  axisArrowSize:8,minAxisArrowSize:6,axisArrowHalfAngle:0.5,
  axisLabelFontSize:26,minAxisLabelFontSize:16,
  axisLabelOffsetPixels:6,minAxisLabelOffsetPixels:3,
  labelFontSize:28,minModeLabelFontSize:16,
  deformedCurveLineWidth:2.4,minCurveLineWidth:1.55,
  curveGlowBlur:3,curveNeutralOpacity:0.40,
  particleCount:8,particleRadius:3.65,minParticleRadius:2.0,displacementAlpha:.51,
  waveformPanelTop:0.795,waveformCenterY:0.89,waveformPanelHeight:0.155,
  waveformLeft:0.06,waveformRight:0.95,waveformSamples:2048,guideOpacity:.15,differenceAlpha:.14,penRadius:2.45,
  waveformColorGR:grColor,waveformColorModified:modifiedColor,
  waveformLineWidthGR:2.4,waveformLineWidthModified:mainLineWidth,
  waveformAmplitudeScale:0.60, // 两条曲线统一显示比例，留出 1 + 0.60 的叠加峰值空间，不改数学振幅。
  minWaveformLineWidth:1.2,waveformModifiedOpacity:0.98,
  waveformLabelFontSize:18,minWaveformLabelFontSize:13,
  waveformLegendSpacing:94,waveformLegendLineLength:18,
  staticTime:12
});
