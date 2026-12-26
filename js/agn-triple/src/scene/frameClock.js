// 仅在地址栏加 ?debug=1 时，将逐帧诊断信息写入画布。
export const animationDebug = new URLSearchParams(globalThis.location?.search).get('debug') === '1';

// 保留刷新余量，避免在 144 Hz 屏幕上简单跳帧导致动画变慢。
export function createFrameClock(compact=false){
  let next=0,start=0,frames=0,interval=1000/60;
  return function due(now,reset=false){
    if(reset){next=start=now;frames=0;interval=1000/60;}
    if(now+.5<next)return false;
    if(compact&&now-start>=1500){
      // 连续低于 45 fps 的窄屏改为 30 fps；定期短暂重试 60 fps。
      const fps=frames*1000/(now-start);
      if(interval<20||now-start>=10000){
        interval=interval<20&&fps<45?1000/30:1000/60;
        start=now;frames=0;
      }
    }
    frames++;
    next+=interval;
    if(next<=now)next=now+interval;
    return true;
  };
}
