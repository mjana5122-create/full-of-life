// Shows the "add to home screen" steps to iPhone and iPad visitors using Safari.
// Hidden inside the installed app, in other browsers, and for a week after "Maybe later".
(function () {
  const card = document.getElementById('ios-install');
  if (!card) return;
  const KEY = 'full-of-life-ios-install-later';
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua);
  const installed = navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  const later = Number(localStorage.getItem(KEY) || 0);
  if (!isIOS || !isSafari || installed || Date.now() - later < 7 * 24 * 60 * 60 * 1000) return;
  card.hidden = false;
  card.querySelector('[data-ios-install-close]').addEventListener('click', () => {
    localStorage.setItem(KEY, String(Date.now()));
    card.hidden = true;
  });
})();
