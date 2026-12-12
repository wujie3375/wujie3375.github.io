import * as THREE from '../../../vendor/three/three.module.js';

// 正交投影下对两个剪影做平滑并集，最后过渡到振铃椭圆。仅为显示，不参与轨道或发射计算。
export function mergerShadow(v,appearance,lenses){
  const uniforms={
    uLenses:lenses,uStretch:{value:1},uDistortion:{value:0},uBlend:{value:0},
    uOpacity:{value:0},uBoost:{value:1},uNeck:{value:v.neckWidth},
    uCold:{value:new THREE.Vector3(...appearance.smallHaloColor)},
    uFinal:{value:new THREE.Vector3(...appearance.centralHaloColor)}
  };
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms,
    vertexShader:`varying vec2 point;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        point=p.xy;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying vec2 point;
      uniform vec4 uLenses[3];
      uniform float uStretch,uDistortion,uBlend,uOpacity,uBoost,uNeck;
      uniform vec3 uCold,uFinal;
      float ellipse(vec2 d,vec2 axis,float stretch,float r){
        vec2 q=vec2(dot(d,axis),dot(d,vec2(-axis.y,axis.x)));
        return length(q*vec2(1./stretch,stretch))-r;
      }
      void main(){
        vec2 a=point-uLenses[0].xy,b=point-uLenses[1].xy;
        float ra=uLenses[0].z,rb=uLenses[1].z,rf=uLenses[2].z;
        vec2 axis=normalize(a-b+vec2(.000001,0.));
        float da=ellipse(a,axis,uStretch,ra),db=ellipse(b,axis,uStretch,rb);
        float k=uNeck*mix(.18,1.,smoothstep(.0,.22,uStretch-1.));
        float h=clamp(.5+.5*(db-da)/k,0.,1.);
        float pair=mix(db,da,h)-k*h*(1.-h);
        float remnant=length(point/vec2(1.+uDistortion,1.-uDistortion))-rf;
        float d=mix(pair,remnant,uBlend);
        float r=mix(mix(rb,ra,h),rf,uBlend);
        float pixel=max(fwidth(d),.0001);
        float width=max(pixel,.059*r);
        if(d>width*4.)discard;
        vec2 edge=mix(mix(b,a,h),point,uBlend);
        float angle=atan(edge.y,edge.x);
        float alignment=dot(edge,axis)/max(.0001,length(edge));
        float arc=mix(alignment*alignment,pow(abs(cos(angle-.48)),2.),uBlend);
        float band=exp(-pow(abs(d)/width,2.))+.22*arc*exp(-pow(abs(d/width-1.9),2.));
        float halo=min(1.,band*uBoost*(.4+.45*arc));
        float inside=1.-smoothstep(-.6*pixel,.6*pixel,d);
        vec3 rim=mix(mix(uCold,uFinal,uBlend),vec3(.98,.92,.80),.62*arc);
        gl_FragColor=vec4(rim,halo*uOpacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor=mix(gl_FragColor,vec4(0.,0.,0.,uOpacity),inside);
      }`
  });
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),material);
  mesh.userData.billboard=true;
  mesh.renderOrder=v.gwRenderOrder+1;
  return mesh;
}
