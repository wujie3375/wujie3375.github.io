import * as THREE from '../../../vendor/three/three.module.js';
export async function createGalaxyBackground(v,load){
  if(!(v.galaxyViewMode==='edge-on'&&v.galaxyDiskHalfLength>0&&v.galaxyDiskThickness>0&&v.galaxyDiskOuterThickness>0&&v.galaxyDiskOuterThickness<1&&
    v.galaxyHaloRadius>v.galaxyDiskHalfLength&&v.galaxyHaloHalfHeight>0&&v.galaxyHaloStrength>=0&&v.galaxyHaloStrength<0.3&&
    v.galaxyDarkLaneStrength>=0&&v.galaxyDarkLaneStrength<0.7&&v.galaxyDarkLaneWidth>0&&
    v.galaxyBulgeCoreFraction>0&&v.galaxyBulgeCoreFraction<1&&v.galaxyBulgeAspect>0&&
    v.galaxyBulgeEdgeStart>0&&v.galaxyBulgeEdgeEnd>v.galaxyBulgeEdgeStart&&v.galaxyBulgeEnvelopeFalloff>0))throw new RangeError('Invalid edge-on Galactic configuration');
  const [vertexShader,fragmentShader]=await Promise.all([load('galaxy.vert'),load('galaxy.frag')]);
  const material=new THREE.ShaderMaterial({vertexShader,fragmentShader,depthWrite:false,
    uniforms:{uHalfLength:{value:v.galaxyDiskHalfLength},uThickness:{value:v.galaxyDiskThickness},uShoulder:{value:v.galaxyDiskShoulder},uOuterThickness:{value:v.galaxyDiskOuterThickness},
      uBrightness:{value:v.galaxyBrightness},uDiskScale:{value:v.galaxyDiskScale},uDiskOpacity:{value:v.galaxyDiskOpacity},uEdgeFade:{value:v.galaxyEdgeFade},
      uDensityVariation:{value:v.galaxyDensityVariationStrength},uDensityScale:{value:v.galaxyDensityVariationScale},
      uHaloRadius:{value:v.galaxyHaloRadius},uHaloHeight:{value:v.galaxyHaloHalfHeight},uHaloStrength:{value:v.galaxyHaloStrength},uHaloFalloff:{value:v.galaxyHaloFalloff},
      uHaloColor:{value:new THREE.Vector3(...v.galaxyHaloColor)},uWarm:{value:new THREE.Vector3(...v.galaxyWarmColor)},uCool:{value:new THREE.Vector3(...v.galaxyCoolColor)},
      uDustStrength:{value:v.galaxyDarkLaneStrength},uDustWidth:{value:v.galaxyDarkLaneWidth},uDustOffset:{value:v.galaxyDarkLaneOffset},
      uBulgeColor:{value:new THREE.Vector3(...v.galaxyBulgeColor)},uBulgeBrightness:{value:v.galaxyBulgeBrightness},
      uBulgeRadius:{value:v.galaxyBulgeRadius},uBulgeAspect:{value:v.galaxyBulgeAspect},uBulgeCoreFraction:{value:v.galaxyBulgeCoreFraction},
      uBulgeCoreStrength:{value:v.galaxyBulgeCoreStrength},uBulgeEnvelopeStrength:{value:v.galaxyBulgeEnvelopeStrength},uBulgeEnvelopePower:{value:v.galaxyBulgeEnvelopePower},
      uBulgeEdge:{value:new THREE.Vector2(v.galaxyBulgeEdgeStart,v.galaxyBulgeEdgeEnd)},
      uBulgeEnvelopeFalloff:{value:v.galaxyBulgeEnvelopeFalloff},
      uInclination:{value:v.cameraPosition[2]/Math.hypot(...v.cameraPosition)}}});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2*v.galaxyHaloRadius,6*v.galaxyHaloHalfHeight),material);
  mesh.name='Static stylized Galactic disk';mesh.renderOrder=1.5;
  const group=new THREE.Group();group.name='Static edge-on Galactic disk and bulge';group.add(mesh);
  return group;
}

// 只在初始化或 WebGL 上下文恢复时绘制高分辨率星盘。常规帧只采样带 mipmap 的底图。
export function bakeGalaxy(renderer,group,v){
  const mesh=group.children[0],original=mesh.material;
  const {width,height}=mesh.geometry.parameters;
  const target=new THREE.WebGLRenderTarget(v.galaxyTextureWidth,Math.round(v.galaxyTextureWidth*height/width),{
    depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter
  });
  const plate=new THREE.Mesh(mesh.geometry,original);
  const camera=new THREE.OrthographicCamera(-width/2,width/2,height/2,-height/2,0,2);
  camera.position.z=1;
  function bake(){
    const previous=renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    try{renderer.render(plate,camera);}finally{renderer.setRenderTarget(previous);}
  }
  bake();
  renderer.domElement.addEventListener('webglcontextrestored',bake);
  mesh.material=new THREE.ShaderMaterial({
    uniforms:{map:{value:target.texture}},transparent:true,depthWrite:false,
    vertexShader:`varying vec2 tex;
      void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`uniform sampler2D map;varying vec2 tex;
      void main(){gl_FragColor=texture2D(map,tex);}`
  });
  return ()=>{renderer.domElement.removeEventListener('webglcontextrestored',bake);target.dispose();original.dispose();};
}
