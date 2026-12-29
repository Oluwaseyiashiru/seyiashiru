// "Install the app" under the opening buttons. Learn Full Stack is its own app, apart from Act on it.
// This file, cert.js, qrcode.js, certificate/, brand.css, app.webmanifest, the icon and share pictures and their lines in index.html are not made by the app's build: keep them when a new build is copied in.
(() => {
  navigator.serviceWorker?.register('/sw.js').catch(() => {});
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let ask, installed = false;
  const box = document.createElement('div');
  box.style.marginTop = '18px';
  box.innerHTML = '<button type="button" class="btn plain">Install the app</button><p role="status" style="margin:14px 0 0" hidden></p>';
  const [button, how] = box.children;
  button.addEventListener('click', () => {
    if (ask) { ask.prompt(); ask = null; return; }
    how.textContent = ios
      ? 'In Safari, tap the Share button, then Add to Home Screen.'
      : 'Open your browser menu (⋮), then choose Install app or Add to Home screen.';
    how.hidden = false;
  });
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; });
  addEventListener('appinstalled', () => { installed = true; box.remove(); });
  // The app draws its pages itself, so the button is put back whenever the opening section is drawn again
  const place = () => {
    const row = document.querySelector('h1 + .lede + .row');
    if (row && !installed && row.parentElement !== box.parentElement) row.parentElement.append(box);
  };
  new MutationObserver(place).observe(document.getElementById('root'), { childList: true, subtree: true });
  place();
})();
