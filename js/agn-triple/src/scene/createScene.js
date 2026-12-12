import * as THREE from '../../../vendor/three/three.module.js';
import {createBlackHole} from '../objects/createBlackHole.js';
import {createAccretionDisk} from '../objects/createAccretionDisk.js';
import {createBBH} from '../objects/createBBH.js';
import {generateStarPositions} from './starMask.js';
import {stellarMaterial} from './stellarMaterial.js';
import {createGWWavefronts} from '../effects/createGWWavefronts.js';

export async function createScene(p,v) {
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(v.backgroundColor);
  const central=createBlackHole(v.centralShadowRadius,v,'central');
  const [disk,gw]=await Promise.all([createAccretionDisk(v),createGWWavefronts(p,v)]);
  const binary=createBBH(p,v);
  scene.add(central,disk.group,binary.group,gw.group);
  const positions=new Float32Array(v.starCount*3),stars=new THREE.BufferGeometry();
  const attribute=new THREE.BufferAttribute(positions,3);stars.setAttribute('position',attribute);
  let seed=v.starSeed>>>0;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const appearance=new Float32Array(v.starCount*2);
  for(let j=0;j<v.starCount;j++) {
    appearance[j*2]=v.starSizeVariation[0]+random()*(v.starSizeVariation[1]-v.starSizeVariation[0]);
    appearance[j*2+1]=v.starBrightnessVariation[0]+random()*(v.starBrightnessVariation[1]-v.starBrightnessVariation[0]);
  }
  for(const i of v.flareStars)appearance[i*2]*=5.4;
  stars.setAttribute('aAppearance',new THREE.BufferAttribute(appearance,2));
  const starMaterial=stellarMaterial(v);
  const starPoints=new THREE.Points(stars,starMaterial);
  starPoints.frustumCulled=false;starPoints.renderOrder=4;starPoints.userData.staticBackground=true;
  scene.add(starPoints);
  let starCount=0;
  return {scene,disk,binary,gw,stars:starPoints,get starCount(){return starCount;},layoutStars(halfWidth,halfHeight){
    const generated=generateStarPositions(halfWidth,halfHeight,v);
    positions.set(generated.positions);starCount=generated.count;
    stars.setDrawRange(0,starCount);attribute.needsUpdate=true;
  },updateStars(_camera,pixelRatio,width=v.canvasWidth){
    // 只在窗口尺寸变化时适配像素尺寸；动画播放不更新星点。
    starMaterial.uniforms.uSize.value=v.starSize*pixelRatio*Math.min(1,Math.max(.72,width/560));
  }};
}
