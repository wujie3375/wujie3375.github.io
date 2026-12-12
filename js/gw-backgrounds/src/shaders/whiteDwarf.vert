attribute float aSize,aBrightness,aTemperature,aContrast;
uniform float uPixelRatio;
uniform vec3 uFocus;
varying float vFocus;
varying float vBrightness,vTemperature,vContrast;
void main(){
  vBrightness=aBrightness;vTemperature=aTemperature;vContrast=aContrast;
  int id=gl_VertexID/2;
  vFocus=id==int(uFocus.x)?uFocus.y:(id==int(uFocus.z)?1.-uFocus.y:0.);
  gl_PointSize=aSize*uPixelRatio*(1.0+.12*vFocus);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
