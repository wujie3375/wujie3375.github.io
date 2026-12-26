import {glowColor,waveformMetrics} from '../config/waveformStyle.js';
import {animationDebug} from '../scene/frameClock.js';

export function createDopplerWaveform(canvas,model,v){
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas 2D is unavailable');
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const neutral=rgb(v.waveformColor),blue=rgb(v.approachingColor),red=rgb(v.recedingColor);
  const history=new Float64Array(v.waveformSamples+1);
  const glow=glowColor(v.waveformGlowColor);
  canvas.dataset.windowSeconds=String(v.waveformVisibleWindow);
  canvas.dataset.scrollDirection='left-to-right';
  let width=1,height=1,ratio=1,frame=0,style;
  return {resize(w,h,pixelRatio){
      width=w;height=h;ratio=pixelRatio;style=waveformMetrics(canvas,ratio);
      canvas.width=Math.floor(w*ratio);canvas.height=Math.floor(h*ratio);
    },
    draw(state){
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
      const left=width*v.waveformLeft,span=width*(v.waveformRight-v.waveformLeft),center=height*v.waveformCenterY,amp=height*v.waveformHeight/2;
      // 色标跟随历史样本而非整条线。正视向速度为靠近，零速度为金色。
      const gradient=ctx.createLinearGradient(left,0,left+span,0);
      for(let i=0;i<=v.dopplerColorStops;i++){
        const u=i/v.dopplerColorStops;
        const beta=model.evaluate(state.displayTime-u*v.waveformVisibleWindow).beta;
        const target=beta>0?blue:red,mix=Math.min(1,Math.abs(beta)/Math.max(model.maxBeta,1e-12));
        const color=neutral.map((n,j)=>Math.round(n+(target[j]-n)*mix));
        gradient.addColorStop(u,'rgb('+color.join(',')+')');
      }
      ctx.save();ctx.globalAlpha=state.opacity;ctx.strokeStyle=gradient;ctx.lineWidth=v.waveformLineWidth*style.scale;
      ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowColor=glow;ctx.shadowBlur=style.blur;
      ctx.beginPath();
      model.sampleHistory(state.displayTime,history);
      history[0]=state.signal.strain;
      for(let j=0;j<=v.waveformSamples;j++){
        const x=left+span*j/v.waveformSamples,y=center-amp*history[j];
        if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
      ctx.fillStyle=gradient;ctx.shadowColor='#d8edff';
      ctx.beginPath();ctx.arc(left,center-amp*state.signal.strain,v.penRadius,0,2*Math.PI);ctx.fill();
      ctx.restore();
      if(!animationDebug||frame++%15)return;
      canvas.dataset.cycleTime=state.t.toFixed(4);
      canvas.dataset.sourceFrequency=state.signal.source.toFixed(6);canvas.dataset.observedFrequency=state.signal.observed.toFixed(6);
      canvas.dataset.betaLOS=state.signal.beta.toFixed(8);canvas.dataset.dopplerVisualBoost=model.dopplerVisualBoost.toFixed(3);
    }};
}
