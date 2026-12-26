// 入口保持轻量：接近屏幕时才下载并初始化核心模块。
import {mountAnimation} from './animation-loader.js';
const canvas=document.getElementById('moving-sources-canvas');
mountAnimation(canvas, async ({startAnimation}) => {
  // 模块可提前下载，WebGL 上下文和首帧着色器留到页面过渡之后。
  if (document.activeViewTransition) await document.activeViewTransition.finished;
  return startAnimation(canvas);
}, () => import('./agn-triple/src/main.js'));
