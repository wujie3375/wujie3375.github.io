(() => {
  const button = document.querySelector('.chirp');
  const audio = document.querySelector('audio');
  const endIntro = () => document.documentElement.classList.remove('intro');
  setTimeout(endIntro, 1600);
  addEventListener('pagehide', endIntro);
  let frame;
  function sweep() {
    // GWOSC 模板峰值在 1.98 秒，原有示意图的合并峰在横轴约 94%。
    const progress = audio.currentTime / 2.12;
    if (audio.paused || progress >= 1) {
      button.classList.remove('playing');
      button.style.removeProperty('--rest');
      return;
    }
    button.classList.add('playing');
    button.style.setProperty('--rest', (1 - progress) * 100 + '%');
    frame = requestAnimationFrame(sweep);
  }
  button.addEventListener('click', async () => {
    endIntro();
    audio.currentTime = 0;
    try {
      await audio.play();
      cancelAnimationFrame(frame);
      sweep();
    } catch {
      button.title = document.documentElement.lang === 'zh-CN' ? '音频暂时无法播放' : 'Audio unavailable';
    }
  });
})();
