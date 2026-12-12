import {playbackState,renderState} from './systemState.js';
export function updateSystem(objects,seconds,p,v) {
  const state=playbackState(seconds,p,v);
  const render=renderState(state,v);
  objects.binary.group.position.set(...render.center);
  objects.binary.bodies.forEach((body,j)=>{
    body.position.set(...render.components[j].map((x,k)=>x-render.center[k]));
    // 直接使用盘面亮侧的几何近似，避免读取屏幕像素或再次采样盘面纹理。
    const [x,y]=render.components[j],[vx,vy]=v.cameraPosition;
    const bright=.5+.5*(x*vy-y*vx)/(Math.hypot(x,y)*Math.hypot(vx,vy));
    // 投影到相机的水平/竖直方向，短亮弧朝向盘面偏亮的内圈。
    const right=(y*vx-x*vy)/Math.hypot(vx,vy);
    const up=-(x*vx+y*vy)*v.cameraPosition[2]/(Math.hypot(vx,vy)*Math.hypot(...v.cameraPosition));
    body.userData.rim.uAngle.value=Math.atan2(-up,-1.45-right);
    body.userData.rim.uStrength.value=v.smallHaloStrength*(.83+.36*bright);
  });
  objects.disk.update(seconds);
  objects.gw.update(seconds);
}
