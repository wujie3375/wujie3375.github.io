(() => {
  const button = document.querySelector('.chirp');
  const audio = document.querySelector('audio');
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
    audio.currentTime = 0;
    try {
      await audio.play();
      cancelAnimationFrame(frame);
      sweep();
    } catch {
      button.title = 'Audio unavailable';
    }
  });
})();
