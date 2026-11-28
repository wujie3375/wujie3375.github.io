document.querySelectorAll('.profile-email').forEach(row => {
  const button = row.querySelector('.profile-copy');
  const address = row.querySelector('.profile-email-address');
  if (!navigator.clipboard?.writeText) return;
  button.hidden = false;
  let timer;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    let message;
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      button.classList.add('copied');
      message = 'Email address copied';
    } catch {
      button.classList.remove('copied');
      window.getSelection()?.selectAllChildren(address);
      message = 'Copy unavailable. Please copy the selected address.';
    }
    button.setAttribute('aria-label', button.title = message);
    timer = setTimeout(() => {
      button.classList.remove('copied');
      button.setAttribute('aria-label', button.title = 'Copy email address');
    }, 1800);
  });
});
