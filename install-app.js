(() => {
  const button = document.getElementById('installAppBtn');
  let installPrompt = null;
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  function hideWhenInstalled() {
    if (button && standalone()) button.hidden = true;
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    if (button) button.hidden = true;
  });
  if (button) button.addEventListener('click', async () => {
    if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = null;
      await prompt.prompt();
      return;
    }
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    alert(ios
      ? 'iPhone/iPad: Safari में Share दबाएँ, फिर Add to Home Screen चुनें।'
      : 'Chrome या Edge के ⋮ मेन्यू में Install app / Add to Home screen विकल्प देखें। ऐप पहले से इंस्टॉल हो तो उसे Start या Home Screen से खोलें।');
  });
  hideWhenInstalled();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline setup unavailable:', error));
    });
  }
})();
