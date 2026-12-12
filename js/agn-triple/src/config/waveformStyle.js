// 四幅图共用的主波形样式。线宽按 CSS 像素绘制，shadowBlur 不随 Canvas 变换缩放。
export const mainLineWidth = 2.2;
export const glowColor = hex => hex + '33'; // #RRGGBB + 20% 不透明度
export function waveformMetrics(canvas, pixelRatio) {
  return {
    scale: canvas.closest?.('.research-viewer') ? 1.15 : 1,
    blur: 3 * pixelRatio
  };
}
