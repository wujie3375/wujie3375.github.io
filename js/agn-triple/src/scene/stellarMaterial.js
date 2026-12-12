import * as THREE from '../../../vendor/three/three.module.js';

// 星点和偶尔出现的十字星芒共用一个批次。仅 CBC 使用局部薄透镜的主像近似。
export function stellarMaterial(v,lensed=false){
  return new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,defines:lensed?{LENSED:1,MAX_FRONTS:v.gwMaxVisibleFronts+1}:{},
    uniforms:{uColor:{value:new THREE.Color(v.starColor)},uSize:{value:v.starSize},uOpacity:{value:v.starOpacity},
      ...(lensed && {
        uFronts:{value:Array.from({length:v.gwMaxVisibleFronts+1},()=>new THREE.Vector2())},
        uFrontCount:{value:0},uRippleShift:{value:v.starRippleShift},uRippleWidth:{value:v.starRippleWidth},
        uRippleFade:{value:v.gwScreenFade},uRippleGain:{value:v.starRippleGain}
      }),
      uZoom:{value:1},uLenses:{value:Array.from({length:3},()=>new THREE.Vector4())},
      uEinstein:{value:v.lensRadiusFactor??1},uRange:{value:v.lensRange??3}},
    vertexShader:`uniform float uSize,uZoom,uEinstein,uRange;
      uniform vec4 uLenses[3];
      #ifdef LENSED
        uniform vec2 uFronts[MAX_FRONTS],uRippleFade;
        uniform int uFrontCount;
        uniform float uRippleShift,uRippleWidth,uRippleGain;
      #endif
      attribute vec2 aAppearance;
      varying float brightness,flare,stretch;
      varying vec2 lensNormal;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        brightness=aAppearance.y;
        flare=step(2.,aAppearance.x);
        stretch=1.;
        lensNormal=vec2(1.,0.);
        #ifdef LENSED
          p.xy/=uZoom;
          vec2 offset=vec2(0.);
          for(int i=0;i<3;i++){
            vec4 lens=uLenses[i];
            if(lens.w<=0.0)continue;
            vec2 d=p.xy-lens.xy;
            float r=max(length(d),.0001),b=r/lens.z;
            float weight=lens.w*(1.-smoothstep(1.35,uRange,b));
            float shift=.5*(sqrt(b*b+4.*uEinstein*uEinstein)-b)*weight;
            offset+=d/r*shift*lens.z;
            float magnification=1.+min(6.,shift/max(.14,b));
            if(magnification>stretch){stretch=magnification;lensNormal=d/r;}
            brightness*=mix(1.,smoothstep(.015,.16,b),weight);
          }
          p.xy+=offset;
          // 波峰前推、波后回落；只偏转星像，不累积位移。以透镜成像后的位置对齐亮环。
          float radius=length(p.xy),displacement=0.;
          for(int i=0;i<uFrontCount;i++){
            float x=(radius-uFronts[i].x)/uRippleWidth;
            if(abs(x)>=1.)continue;
            float envelope=1.-x*x;
            displacement+=3.5*x*envelope*envelope*uFronts[i].y;
          }
          float screenY=.5-.5*(projectionMatrix*p).y;
          float fade=1.-smoothstep(uRippleFade.x,uRippleFade.y,screenY);
          float pulse=tanh(displacement*uRippleGain)*fade;
          vec2 radial=p.xy/max(radius,.001);
          p.xy+=radial*uRippleShift*pulse;
          brightness*=1.+.36*pulse;
          if(stretch<1.001&&abs(pulse)>.001){
            stretch=1.+.46*abs(pulse);
            lensNormal=vec2(-radial.y,radial.x);
          }
        #endif
        gl_Position=projectionMatrix*p;
        gl_PointSize=uSize*aAppearance.x*stretch;
      }`,
    fragmentShader:`uniform vec3 uColor;uniform float uOpacity;
      varying float brightness,flare,stretch;
      varying vec2 lensNormal;
      void main(){
        vec2 p=(gl_PointCoord-.5)*vec2(2.,-2.);
        vec2 q=vec2(dot(p,lensNormal),dot(p,vec2(-lensNormal.y,lensNormal.x)));
        q.x=q.x*stretch+.38*(stretch-1.)*q.y*q.y;
        float r=length(q);
        float a=uOpacity*brightness*(1.-smoothstep(.15,1.,r));
        if(flare>.5){
          float rays=exp(-30.*min(abs(q.x),abs(q.y)))*(1.-smoothstep(0.,1.,r));
          a=brightness*(exp(-110.*r*r)+.23*exp(-8.*r*r)+.43*rays);
        }
        gl_FragColor=vec4(mix(uColor,vec3(1.),.55*flare),min(.98,a));
        #include <colorspace_fragment>
      }`
  });
}
