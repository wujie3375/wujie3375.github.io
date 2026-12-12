import * as THREE from '../../../vendor/three/three.module.js';
import {mergerShadow} from './mergerShadow.js';
import {createGWWavefronts} from '../../../agn-triple/src/effects/createGWWavefronts.js';
import {createGWSource} from '../animation/gwSource.js';
import {stellarMaterial} from '../../../agn-triple/src/scene/stellarMaterial.js';

export async function createBinarySystem(v,appearance,model,shaderLoader) {
  if(!(Number.isFinite(v.gwRingdownFadeTime)&&v.gwRingdownFadeTime>0&&Number.isFinite(v.gwRingdownFadeDelay)&&v.gwRingdownFadeDelay>=0&&
    v.gwRingdownBrightnessFloor>=0&&v.gwRingdownBrightnessFloor<1))throw new RangeError('Invalid ringdown visibility damping');
  const scene=new THREE.Scene();scene.background=new THREE.Color(v.backgroundColor);
  const bodies=[new THREE.Object3D(),new THREE.Object3D()],final=new THREE.Object3D();
  const radiation=await createGWWavefronts(model.parameters,v,shaderLoader,
    createGWSource(model,model.parameters,v),0);
  scene.add(radiation.group); // scene 根层，非 binary 或 final 的子对象。
  const haze=new THREE.Mesh(new THREE.PlaneGeometry(v.hazeSize,v.hazeSize),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{uColor:{value:new THREE.Vector3(...v.hazeColor)},uAlpha:{value:0}},
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`uniform vec3 uColor;uniform float uAlpha;varying vec2 vUv;
      void main(){float r=length(vUv-0.5)*2.0;float a=exp(-r*r*5.0)*(1.0-smoothstep(0.7,1.0,r))*uAlpha;
        gl_FragColor=vec4(uColor,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  haze.userData.billboard=true;scene.add(haze);
  // 并合余波复用同一软体积投影，而不是另一套平面水波圆环。
  // 关闭持续辐射时仍可单独显示并合余波，不依赖一个不存在的池成员。
  const template=radiation.group.children[0]||(await createGWWavefronts(model.parameters,
    {...v,gwEnabled:true,gwMaxVisibleFronts:1},shaderLoader,createGWSource(model,model.parameters,v),0)).group.children[0];
  const ripple=new THREE.Mesh(template.geometry,template.material.clone());
  ripple.material.uniforms.uColor.value.set(...v.rippleColor);
  ripple.material.uniforms.uAlpha.value=0;
  ripple.material.uniforms.uAxis.value.set(0,0,1);
  if(!v.gwEnabled)template.material.dispose();
  ripple.renderOrder=v.gwRenderOrder;scene.add(ripple);
  const starPositions=new Float32Array(v.starCount*3);
  const starsGeometry=new THREE.BufferGeometry();starsGeometry.setAttribute('position',new THREE.BufferAttribute(starPositions,3));
  const starAppearance=new Float32Array(v.starCount*2);
  starsGeometry.setAttribute('aAppearance',new THREE.BufferAttribute(starAppearance,2));
  const stars=new THREE.Points(starsGeometry,stellarMaterial(v,true));
  const shadow=mergerShadow(v,appearance,stars.material.uniforms.uLenses);
  scene.add(shadow);
  stars.frustumCulled=false;stars.renderOrder=-1;stars.userData.staticBackground=true;scene.add(stars);
  // CBC 波前共用质心。取实际绘制的亮环半径和阻尼后的透明度，包括并合主脉冲。
  const shells=[...radiation.group.children,ripple];
  const right=new THREE.Vector3(),up=new THREE.Vector3(),direction=new THREE.Vector3(),point=new THREE.Vector3();
  const billboards=[];scene.traverse(object=>{if(object.userData.billboard) billboards.push(object);});
  return {scene,bodies,final,shadow,haze,ripple,radiation,billboards,stars,
    layoutStars(camera,ratio=1,width=v.canvasWidth){
      stars.material.uniforms.uSize.value=v.starSize*ratio*Math.min(1,Math.max(.73,width/560));
      direction.copy(camera.position).normalize();right.crossVectors(new THREE.Vector3(0,0,1),direction).normalize();up.crossVectors(direction,right);
      let seed=v.starSeed>>>0;
      const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      const flares=[];
      let count=0;
      for(let attempt=0;attempt<2000&&count<v.starCount;attempt++) {
        const sx=0.5+(random()-0.5)*v.starFieldInset,sy=0.5+(random()-0.5)*v.starFieldInset;
        const x=camera.left+sx*(camera.right-camera.left),y=camera.top-sy*(camera.top-camera.bottom);
        if(sy>v.waveformCenterY-v.waveformHeight/2-v.starWaveformPadding||sy<.105)continue;
        const flare=count<v.flareCount;
        if(flare){
          if(Math.hypot(x,y)<1.90||sy<.16||flares.some(([a,b])=>Math.hypot(x-a,y-b)<1.05))continue;
          flares.push([x,y]);
        }
        const power=random()**1.55;
        starAppearance[2*count]=flare?6+4*power:.66+.89*power;
        starAppearance[2*count+1]=flare ? .55+.43*random() : .4+.60*power+.15*power*(1-Math.min(1,Math.abs(Math.hypot(x,y)-1.8)));
        point.copy(direction).multiplyScalar(-v.starDistance).addScaledVector(right,x).addScaledVector(up,y);
        point.toArray(starPositions,count++*3);
      }
      starsGeometry.setDrawRange(0,count);
      starsGeometry.attributes.position.needsUpdate=true;
      starsGeometry.attributes.aAppearance.needsUpdate=true;
    },
    updateLenses(state,zoom){
      const uniforms=stars.material.uniforms;
      uniforms.uZoom.value=zoom;
      const [a,b,remnant]=uniforms.uLenses.value;
      const weight=(1-state.blend)*state.opacity;
      a.set(bodies[0].position.dot(right),bodies[0].position.dot(up),v.largeRadius,weight);
      b.set(bodies[1].position.dot(right),bodies[1].position.dot(up),v.smallRadius,weight);
      remnant.set(0,0,v.finalRadius,state.blend*state.opacity);
      let count=0;
      for(const shell of shells){
        const {uAlpha,uFrontPeak}=shell.material.uniforms;
        if(!shell.visible||uAlpha.value<=0)continue;
        uniforms.uFronts.value[count++].set(shell.scale.x*uFrontPeak.value,Math.sqrt(uAlpha.value));
      }
      uniforms.uFrontCount.value=count;
    }
  };
}
