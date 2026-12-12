import {polarizationModes,axisNames,ringPoint,modeStrain} from '../polarizations/polarizationModes.js';

export function createPolarizationPanels(v){
  if(v.panelGridRows*v.panelGridCols!==polarizationModes.length)throw new RangeError('Six polarization panels are required');
  let cells=[],scale=1,compact=false;
  const markers=Array.from({length:v.particleCount},(_,i)=>{
    const angle=i*2*Math.PI/v.particleCount;
    return {angle,x:Math.cos(angle),y:Math.sin(angle)};
  });
  const labelMode=(ctx,mode,x,y)=>{
    const font=Math.max(v.minModeLabelFontSize,v.labelFontSize*scale);
    ctx.fillStyle=v[mode.family+'Color'];ctx.font=`italic ${font}px "Times New Roman",serif`;
    ctx.fillText('h',x,y);const advance=ctx.measureText('h').width;
    ctx.font=`${/^[a-z]$/.test(mode.symbol)?'italic ':''}${font*0.68}px "Times New Roman",serif`;
    ctx.fillText(mode.symbol,x+advance,y+font*0.25);
  };
  const arrow=(ctx,x1,y1,x2,y2)=>{
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    const angle=Math.atan2(y2-y1,x2-x1),size=Math.max(v.minAxisArrowSize,v.axisArrowSize*scale);
    ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-size*Math.cos(angle-v.axisArrowHalfAngle),y2-size*Math.sin(angle-v.axisArrowHalfAngle));
    ctx.moveTo(x2,y2);ctx.lineTo(x2-size*Math.cos(angle+v.axisArrowHalfAngle),y2-size*Math.sin(angle+v.axisArrowHalfAngle));ctx.stroke();
  };
  return {get cells(){return cells;},resize(width,height){
    scale=width/v.canvasWidth;
    compact=width<460;
    const left=width*v.panelGridLeft,right=width*v.panelGridRight;
    const top=Math.max(Math.min(v.minGridTopPixels,Math.max(54,width*.17)),height*v.panelGridTop);
    const bottom=height*v.panelGridBottom-(compact?3:0);
    const cw=(right-left)/v.panelGridCols,ch=(bottom-top)/v.panelGridRows;
    if(ch<=0)throw new RangeError('Canvas is too small for polarization panels');
    const particle=Math.max(v.minParticleRadius,v.particleRadius*scale);
    const maxStretch=1+Math.max(v.modeAmplitudeTensor,v.modeAmplitudeVector,Math.SQRT2*v.modeAmplitudeScalar);
    const cy=ch*v.ringCenterY;
    const radius=Math.min(Math.min(cw,ch)*v.ringRadiusFraction,
      (ch-cy-particle-v.rowSpacing*scale/2-1)/maxStretch);
    cells=polarizationModes.map((mode,j)=>{
      const x=left+(j%v.panelGridCols)*cw,y=top+Math.floor(j/v.panelGridCols)*ch;
      return {mode,x,y,width:cw,height:ch,cx:x+cw/2,cy:y+cy,radius,particle,
        labelY:y+Math.max(12,cy-radius*maxStretch-particle-2),
        labelX:x+cw/2+Math.max(ch<80?12:8,9*scale)};
    });
  },drawStatic(ctx){
    ctx.save();
    ctx.textBaseline='alphabetic';ctx.textAlign='left';
    const axisFont=Math.max(v.minAxisLabelFontSize,v.axisLabelFontSize*scale);
    cells.forEach(({mode,x,y,width,height,cx,cy,radius,labelX,labelY})=>{
      const pad=v.panelSpacing*scale/2;
      ctx.fillStyle=v.panelFill;ctx.strokeStyle=v.panelBorder;ctx.lineWidth=v.panelBorderLineWidth;
      const gap=v.rowSpacing*scale/2;
      ctx.beginPath();ctx.roundRect(x+pad,y+gap,width-2*pad,height-2*gap,v.panelCornerRadius*scale);ctx.fill();ctx.stroke();
      labelMode(ctx,mode,x+Math.max(6,18*scale),y+Math.max(height<65?14:v.minModeLabelOffsetY,v.modeLabelOffsetY*scale));
      ctx.strokeStyle=v.referenceColor;ctx.globalAlpha=v.referenceCircleAlpha*(compact ? .70 : 1);
      ctx.lineWidth=Math.max(v.minReferenceLineWidth,v.referenceLineWidth*scale);
      ctx.setLineDash(v.referenceDash.map((q,j)=>Math.max(v.minReferenceDash[j],q*scale)));
      ctx.beginPath();ctx.arc(cx,cy,radius,0,2*Math.PI);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
      const length=radius*v.axisLength;
      ctx.globalAlpha=compact ? .68 : 1;
      ctx.strokeStyle=v.axisColor;ctx.fillStyle=v.axisColor;ctx.lineWidth=Math.max(v.minAxisLineWidth,v.axisLineWidth*scale);
      arrow(ctx,cx-mode.horizontalSign*length,cy,cx+mode.horizontalSign*length,cy);
      arrow(ctx,cx,cy+length,cx,cy-length);
      ctx.globalAlpha=1;
      ctx.font=`italic ${axisFont}px "Times New Roman",serif`;
      const labelOffset=Math.max(v.minAxisLabelOffsetPixels,v.axisLabelOffsetPixels*scale);
      ctx.textAlign=mode.horizontalSign===1?'left':'right';
      ctx.fillText(axisNames[mode.axes[0]],cx+mode.horizontalSign*(length+labelOffset),cy+axisFont*0.3);
      ctx.textAlign='left';ctx.fillText(axisNames[mode.axes[1]],labelX,labelY);
      // 三维轴约定：⊙ 朝向观察者、⊗ 背离观察者；z 始终为传播方向。
      const ox=x+width-Math.max(16,31*scale),oy=y+Math.max(height<65?12:15,24*scale),r=Math.max(3,4*scale);
      ctx.beginPath();ctx.arc(ox,oy,r,0,2*Math.PI);ctx.stroke();
      if(mode.outTowards){ctx.beginPath();ctx.arc(ox,oy,Math.max(0.9,scale),0,2*Math.PI);ctx.fill();}
      else{ctx.beginPath();ctx.moveTo(ox-r*0.6,oy-r*0.6);ctx.lineTo(ox+r*0.6,oy+r*0.6);
        ctx.moveTo(ox-r*0.6,oy+r*0.6);ctx.lineTo(ox+r*0.6,oy-r*0.6);ctx.stroke();}
      ctx.fillText(axisNames[mode.outAxis],ox+r+3*scale,oy+axisFont*0.3);
    });
    // 列标题最后绘制，以实际字体下降部确定基线；文字下缘与面板保持可测量净空。
    ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='alphabetic';
    const headerFont=Math.max(v.minGroupLabelFontSize,v.groupLabelFontSize*scale);
    ctx.font=`${headerFont}px Arial,sans-serif`;
    for(let column=0;v.groupHeaderVisible&&column<v.panelGridCols;column++){
      const cell=cells[column],label=v.columnLabels[column];ctx.fillStyle=v[v.columnFamilies[column]+'Color'];
      const descent=ctx.measureText(label).actualBoundingBoxDescent??headerFont*0.25;
      ctx.fillText(label,cell.cx,cell.y-Math.max(v.minGroupHeaderGap,v.groupHeaderGap*scale)-descent);
      const half=Math.max(10,18*scale);
      ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=1;ctx.globalAlpha=.55;
      ctx.beginPath();ctx.moveTo(cell.cx-half,cell.y-2);ctx.lineTo(cell.cx+half,cell.y-2);ctx.stroke();
      ctx.globalAlpha=1;
    }
    ctx.restore();
  },draw(ctx,state){
    ctx.save();
    cells.forEach(({mode,cx,cy,radius,particle})=>{
      const strain=modeStrain(mode,state,v),color=v[mode.family+'Color'];
      ctx.strokeStyle=color;ctx.fillStyle=color;
      ctx.globalAlpha=v.curveNeutralOpacity+(1-v.curveNeutralOpacity)*state.opacity;
      ctx.lineWidth=Math.max(v.minCurveLineWidth,v.deformedCurveLineWidth*scale);
      ctx.shadowColor=color;ctx.shadowBlur=v.curveGlowBlur*scale;
      ctx.beginPath();
      for(let j=0;j<=v.ringSamples;j++){
        const [u,w]=ringPoint(mode,j/v.ringSamples*2*Math.PI,strain);
        const x=cx+u*radius,y=cy-w*radius;
        if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.closePath();ctx.globalAlpha*=.83;ctx.stroke();
      // 细线连接每颗粒子的平衡位置与形变位置，不额外绘制方向箭头。
      ctx.shadowBlur=0;ctx.lineWidth=compact ? .75 : 1;ctx.globalAlpha=v.displacementAlpha;
      ctx.beginPath();
      for(const m of markers){
        const [u,w]=ringPoint(mode,m.angle,strain);
        m.px=cx+u*radius;m.py=cy-w*radius;
        ctx.moveTo(cx+m.x*radius,cy-m.y*radius);ctx.lineTo(m.px,m.py);
      }
      ctx.stroke();
      ctx.globalAlpha=.78+.22*Math.abs(state.oscillation)*state.opacity;
      ctx.shadowBlur=v.curveGlowBlur*scale*(1+Math.abs(state.oscillation))*(compact ? .55 : 1);
      ctx.beginPath();
      for(const {px,py} of markers){ctx.moveTo(px+particle,py);ctx.arc(px,py,particle,0,2*Math.PI);}
      ctx.fill();
    });
    ctx.restore();
  }};
}
