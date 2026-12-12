import * as THREE from '../../../vendor/three/three.module.js';
import {loadShader} from '../../../shader-loader.js';

const revision=new URL(import.meta.url).searchParams.get('v');
const shader=name=>loadShader('agn-triple',name,revision);
// 复用 404 的固定细流底纹。只需一张 64 KiB 单通道纹理。
function diskGrain() {
  const data=new Uint8Array(256*256);
  let seed=404;
  for(let i=0;i<data.length;i++) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    data[i]=seed>>>24;
  }
  const map=new THREE.DataTexture(data,256,256,THREE.RedFormat);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.minFilter=map.magFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  return map;
}

export async function createAccretionDisk(v,load=shader) {
  const [vertexShader,fragmentShader]=await Promise.all([load('accretionDisk.vert'),load('accretionDisk.frag')]);
  const geometry=new THREE.PlaneGeometry(v.diskOuterRadius*2.1,v.diskOuterRadius*2.1);
  const uniforms={
    uGrain:{value:diskGrain()},
    uInner:{value:v.diskInnerRadius},uOuter:{value:v.diskOuterRadius},
    uBrightness:{value:v.diskBrightness},uStreamContrast:{value:v.diskStreamContrast},
    uTint:{value:new THREE.Vector3(...v.diskTint)}
  };
  // 保持三层与原来的 XY 盘面平行；只在着色器中计算气体流动和朝向观察者的速度。
  const group=new THREE.Group();
  for(const [j,z] of [-v.diskThickness,0,v.diskThickness].entries()){
    const material=new THREE.ShaderMaterial({
      vertexShader,fragmentShader,transparent:true,depthWrite:false,
      side:THREE.DoubleSide,forceSinglePass:true,premultipliedAlpha:true,toneMapped:false,
      uniforms:{...uniforms,uOpacity:{value:v.diskLayerOpacities[j]},uPhase:{value:0}}
    });
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.z=z;
    group.add(mesh);
  }
  return {
    group,
    update(seconds){
      // 各层只在自己转满一圈时回绕，外轨道跨周期不重置盘面。
      group.children.forEach((mesh,j)=>{
        mesh.material.uniforms.uPhase.value=(seconds*v.diskAngularSpeed*v.diskLayerSpeeds[j])%(2*Math.PI);
      });
    },
    dispose(){uniforms.uGrain.value.dispose();}
  };
}
