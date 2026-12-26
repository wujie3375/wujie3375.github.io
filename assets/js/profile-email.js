document.querySelectorAll('.profile-email').forEach(row => {
  const button = row.querySelector('.profile-copy');
  const address = row.querySelector('.profile-email-address');
  if (!navigator.clipboard?.writeText) return;
  button.hidden = false;
  const label = button.title;
  const zh = document.documentElement.lang === 'zh-CN';
  let timer;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    let message;
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      button.classList.add('copied');
      message = zh ? '邮箱地址已复制' : 'Email address copied';
    } catch {
      button.classList.remove('copied');
      window.getSelection()?.selectAllChildren(address);
      message = zh ? '请手动复制已选中的邮箱地址。' : 'Copy unavailable. Please copy the selected address.';
    }
    button.setAttribute('aria-label', button.title = message);
    timer = setTimeout(() => {
      button.classList.remove('copied');
      button.setAttribute('aria-label', button.title = label);
    }, 1800);
  });
});
