import {glowColor,waveformMetrics} from '../../../agn-triple/src/config/waveformStyle.js';

export function createWaveform(canvas,model,v) {
  const context=canvas.getContext('2d');
  if(!context) throw new Error('Canvas 2D is unavailable');
  const strain=new Float64Array(v.waveformSamples+1);
  const end=model.parameters.signalEnd;
  for(let j=0;j<strain.length;j++) strain[j]=model.evaluate(end*j/v.waveformSamples).strain;
  const glow=glowColor(v.waveformGlowColor);
  let width=1,height=1,ratio=1,style;
  return {resize(w,h,pixelRatio){
    width=w;height=h;ratio=pixelRatio;style=waveformMetrics(canvas,ratio);
    canvas.width=Math.floor(w*ratio);canvas.height=Math.floor(h*ratio);
    context.setTransform(ratio,0,0,ratio,0,0);
  },draw(state){
    context.clearRect(0,0,width,height);
    const left=width*v.waveformLeft,span=width*(v.waveformRight-v.waveformLeft);
    const center=height*v.waveformCenterY,amplitude=height*v.waveformHeight/2;
    const last=Math.floor(state.reveal*v.waveformSamples);
    context.globalAlpha=v.guideOpacity;
    context.lineWidth=v.waveformLineWidth*style.scale*.8;context.strokeStyle=v.waveformColor;
    context.beginPath();context.moveTo(left,center-amplitude*strain[0]);
    for(let j=1;j<strain.length;j++)context.lineTo(left+span*j/v.waveformSamples,center-amplitude*strain[j]);
    context.stroke();context.globalAlpha=1;
    if(state.opacity<=0.001||state.reveal<=0)return;
    context.beginPath();context.moveTo(left,center-amplitude*strain[0]);
    for(let j=1;j<=last;j++) context.lineTo(left+span*j/v.waveformSamples,center-amplitude*strain[j]);
    if(state.reveal<1) context.lineTo(left+span*state.reveal,center-amplitude*state.signal.strain);
    context.globalAlpha=state.opacity;context.lineWidth=v.waveformLineWidth*style.scale;
    context.strokeStyle=v.waveformColor;context.lineJoin='round';context.lineCap='round';
    context.shadowColor=glow;context.shadowBlur=style.blur;context.stroke();
    if(state.reveal<1){
      context.globalAlpha*=Math.min(1,(1-state.reveal)*14);
      context.fillStyle='#fff0ca';context.beginPath();
      context.arc(left+span*state.reveal,center-amplitude*state.signal.strain,v.penRadius*(1+.48*state.signal.amplitude),0,2*Math.PI);
      context.fill();
    }
    context.shadowBlur=0;context.globalAlpha=1;
  }};
}
