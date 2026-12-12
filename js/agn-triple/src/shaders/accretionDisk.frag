uniform sampler2D uGrain;
uniform float uPhase,uInner,uOuter,uOpacity;
uniform float uBrightness,uStreamContrast;
uniform vec3 uTint;
varying vec3 vDiskPosition;

float grain(vec2 p) { return texture2D(uGrain,p/256.).r-.5; }
mat2 turn(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }

// 取 404 中气体自身的亮度结构；直接使用盘面坐标，不追迹光线或叠加二次像。
float gas(float r,vec2 az) {
  float twist=.22*r+.85*sin(2.*pow(7./r,1.5));
  vec2 orbit=turn(uPhase+twist)*az;
  float broad=grain(orbit*3.+vec2(.85*r,0.));
  // 原俯角下的盘面较宽，用更细的径向采样保持 404 流纹的视觉宽度。
  float a=r+.14*broad+.022*grain(orbit*18.+r);
  float streams=grain(orbit*5.+vec2(0.,7.6*a))
           +.62*grain(orbit*11.+vec2(0.,15.*a))
           +.28*grain(orbit*21.+vec2(0.,28.*a));
  return exp(.54*broad+uStreamContrast*streams);
}

void main() {
  vec2 pos=vDiskPosition.xy;
  float radius=length(pos);
  if(radius<=uInner||radius>=uOuter) discard;
  vec3 view=normalize(cameraPosition);
  vec2 front=normalize(view.xy);
  vec2 az=vec2(dot(pos,vec2(-front.y,front.x)),dot(pos,front))/radius;
  float r=mix(6.,21.,(radius-uInner)/(uOuter-uInner));
  float flow=gas(r,az);

  float edge=smoothstep(6.,7.1,r)*(1.-smoothstep(13.,21.,r));
  float shift=sqrt(1.-3./r)/(1.+az.x*length(view.xy)*1.12/sqrt(r));
  float light=uBrightness*edge*pow(7./r,2.35)*pow(shift,3.4)*flow;
  vec3 rgb=1.-exp(-light*uTint);
  rgb+=vec3(1.,.43,.19)*.055*exp(-.11*(r-6.)*(r-6.))*smoothstep(6.,6.7,r)*(1.-.56*az.x);
  // 预乘颜色和透明度一起缩放，避免外层叠加时把暗部洗白。
  float alpha=max(smoothstep(0.,.7,rgb.r),rgb.r);
  gl_FragColor=uOpacity*min(vec4(rgb,alpha),vec4(1.));
}
