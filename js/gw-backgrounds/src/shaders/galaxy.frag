uniform float uHalfLength,uThickness,uShoulder,uOuterThickness,uBrightness,uDiskScale,uDiskOpacity,uEdgeFade;
uniform float uHaloRadius,uHaloHeight,uHaloStrength,uHaloFalloff;
uniform float uDustStrength,uDustWidth,uDustOffset,uInclination;
uniform float uDensityVariation,uDensityScale;
uniform float uBulgeRadius,uBulgeAspect,uBulgeBrightness,uBulgeCoreFraction;
uniform float uBulgeCoreStrength,uBulgeEnvelopeStrength,uBulgeEnvelopePower,uBulgeEnvelopeFalloff;
uniform vec2 uBulgeEdge;
uniform vec3 uWarm,uCool,uHaloColor,uBulgeColor;
varying vec2 vGalaxy;

// Baked once. Interpolated clouds on several scales, with no frame-dependent noise.
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.0),f.x),f.y);
}
float clouds(vec2 p){
  float n=0.0, a=.48;
  for(int i=0;i<6;i++){
    n+=a*(noise2(p)-.5);
    p=mat2(1.76,1.19,-1.19,1.76)*p+13.7;
    a*=.59;
  }
  return n;
}
float verticalProfile(float y,float h){
  float e=exp(-2.0*abs(y)/h);
  return 4.0*e/((1.0+e)*(1.0+e));
}
void main(){
  float x=abs(vGalaxy.x),y=vGalaxy.y;
  float edge=1.0-smoothstep(uHalfLength*uEdgeFade,uHalfLength,x);
  float radial=exp(-x/uDiskScale);
  float thickness=uThickness*mix(uOuterThickness,1.0,exp(-pow(x/(.9*uDiskScale),2.0)));
  // Project the near and far sides of a horizontal disk at the same elevation as the binaries.
  float depth=sqrt(max(0.0,uHalfLength*uHalfLength-x*x))*uInclination;
  float height=sqrt(thickness*thickness+.235*depth*depth);
  vec2 p=vGalaxy*vec2(1.0,2.2)*uDensityScale;
  float large=clouds(p+7.4), fine=clouds(p*3.7+large*1.2);
  float grain=hash(floor(gl_FragCoord.xy))-.5;
  float clusters=smoothstep(.07,.42,large+.65*fine);
  float variation=exp(uDensityVariation*(1.7*large+1.5*fine+.70*grain));
  float diskDensity=radial*edge*(verticalProfile(y,height)*variation+
    uShoulder*verticalProfile(y,height*1.8));
  vec3 diskColor=mix(uCool,uWarm,exp(-x/(.94*uDiskScale)));
  vec3 disk=diskColor*diskDensity*uBrightness*uDiskOpacity;
  disk+=vec3(.35,.61,1.0)*clusters*diskDensity*.70;

  // Warm, slightly boxy central lens with a tapered envelope.
  vec2 b=abs(vGalaxy)/vec2(uBulgeRadius,uBulgeRadius*uBulgeAspect);
  b.y*=1.08;
  b.x*=.79+.28*smoothstep(.0,1.25,b.y);
  float bulgeR=pow(pow(b.x,2.35)+pow(b.y,2.35),1.0/2.35);
  float core=exp(-bulgeR/uBulgeCoreFraction);
  float envelope=exp(-uBulgeEnvelopeFalloff*pow(bulgeR,uBulgeEnvelopePower));
  float bulgeEdge=1.0-smoothstep(uBulgeEdge.x*.67,uBulgeEdge.y*1.24,bulgeR*.55);
  float bulgeDensity=(uBulgeCoreStrength*core+uBulgeEnvelopeStrength*envelope)*bulgeEdge;
  vec3 bulge=uBulgeColor*uBulgeBrightness*bulgeDensity*2.20*(1.0+.16*fine+.18*grain);

  // A nearer absorbing lane with broken filaments. Only background starlight is attenuated.
  float cloud=clouds(p*vec2(1.7,1.15)+31.7);
  float lane=y-uDustOffset+.16*depth+uDustWidth*(.96*cloud+.54*fine);
  float width=uDustWidth*(.48+.64*radial)*exp(.94*cloud);
  float dust=verticalProfile(lane,width)+.50*verticalProfile(lane+.22*depth+.15*fine,width*.60);
  float opticalDepth=uDustStrength*dust*edge*exp(2.0*cloud+1.35*fine+.40*grain);
  vec3 transmission=exp(-vec3(1.35,1.94,2.45)*opticalDepth);
  float nearSide=.11+.23*smoothstep(.0,.58,-y);
  vec3 light=(bulge+disk*(1.0-nearSide))*transmission+disk*nearSide;
  float halo=uHaloStrength*exp(-pow(x/(uHaloRadius*.72),uHaloFalloff)-pow(abs(y)/uHaloHeight,uHaloFalloff));
  light+=uHaloColor*halo*edge;
  vec3 color=1.0-exp(-light);
  float alpha=max(max(color.r,color.g),color.b);
  gl_FragColor=vec4(color/max(alpha,.0001),alpha);
}
