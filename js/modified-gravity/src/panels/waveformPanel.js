import {glowColor,waveformMetrics} from '../../../agn-triple/src/config/waveformStyle.js';

export function createWaveformPanel(driver,v){
  const samples=Array.from({length:v.waveformSamples+1},(_,j)=>driver.evaluate(driver.parameters.signalEnd*j/v.waveformSamples));
  const glow={gr:glowColor(v.waveformColorGR),modified:glowColor(v.waveformColorModified)};
  let width=1,height=1,scale=1,style;
  const lineWidth=gr=>style.scale*Math.max(v.minWaveformLineWidth,gr?v.waveformLineWidthGR:v.waveformLineWidthModified);
  function trace(ctx,branch,last,tip,reverse=false){
    const left=width*v.waveformLeft,span=width*(v.waveformRight-v.waveformLeft);
    const compact=Math.max(0,Math.min(1,(460-width)/160));
    const center=height*v.waveformCenterY+compact;
    const amp=height*v.waveformPanelHeight/2*v.waveformAmplitudeScale*(1+.11*compact);
    const end=()=>ctx.lineTo(left+span*tip.reveal,center-amp*tip.signal[branch].strain);
    if(reverse){
      if(tip)end();
      for(let j=last;j>=0;j--)ctx.lineTo(left+span*j/v.waveformSamples,center-amp*samples[j][branch].strain);
    }else{
      ctx.moveTo(left,center-amp*samples[0][branch].strain);
      for(let j=1;j<=last;j++)ctx.lineTo(left+span*j/v.waveformSamples,center-amp*samples[j][branch].strain);
      if(tip)end();
    }
    return tip?center-amp*tip.signal[branch].strain:null;
  }
  return {resize(w,h,ratio=1,canvas={}){
    width=w;height=h;scale=w/v.canvasWidth;style=waveformMetrics(canvas,ratio);
  },drawStatic(ctx){
    ctx.save(); // 不绘制 y=0 水平参考线，只保留两项图例。
    ctx.font=`${Math.max(v.minWaveformLabelFontSize,v.waveformLabelFontSize*scale)}px Arial,sans-serif`;
    for(const [j,label] of ['GR','modified'].entries()){
      const color=j===0?v.waveformColorGR:v.waveformColorModified;
      const x=width*v.waveformLeft+j*Math.max(72,v.waveformLegendSpacing*scale);
      const y=height*v.waveformPanelTop;
      ctx.strokeStyle=color;ctx.fillStyle=color;
      ctx.lineWidth=lineWidth(j===0);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+v.waveformLegendLineLength*scale,y);ctx.stroke();
      ctx.fillText(label,x+v.waveformLegendLineLength*scale+5,y+4);
      ctx.globalAlpha=v.guideOpacity;
      ctx.beginPath();trace(ctx,j===0?'gr':'modified',v.waveformSamples);ctx.stroke();
      ctx.globalAlpha=1;
    }
    ctx.restore();
  },draw(ctx,state){
    if(state.opacity<=0.001||state.reveal<=0)return;
    ctx.save();ctx.globalAlpha=state.opacity;ctx.lineJoin='round';ctx.lineCap='round';
    const last=Math.floor(state.reveal*v.waveformSamples);
    const tip=state.reveal<1?state:null;
    ctx.beginPath();trace(ctx,'gr',last,tip);trace(ctx,'modified',last,tip,true);
    ctx.fillStyle=v.waveformColorModified;ctx.globalAlpha=v.differenceAlpha*state.opacity;
    ctx.fill('evenodd');
    // 严格两条路径：GR 主频与上方模式同源；modified 仅额外加入一个半频成分。
    for(const branch of ['gr','modified']){ // 金橙叠加曲线后绘制；灰白 GR 在相交位置外仍保持清楚。
      const color=branch==='gr'?v.waveformColorGR:v.waveformColorModified;
      ctx.globalAlpha=state.opacity*(branch==='modified'?v.waveformModifiedOpacity:1);
      ctx.strokeStyle=color;ctx.shadowColor=glow[branch];ctx.shadowBlur=style.blur;
      ctx.lineWidth=lineWidth(branch==='gr');
      ctx.beginPath();const y=trace(ctx,branch,last,tip);
      ctx.stroke();
      if(tip){
        const x=width*(v.waveformLeft+tip.reveal*(v.waveformRight-v.waveformLeft));
        ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,width<460?1.85:v.penRadius,0,2*Math.PI);ctx.fill();
      }
    }
    ctx.restore();
  }};
}
