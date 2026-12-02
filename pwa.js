(function () {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  var bar = document.getElementById('install');
  if (!bar || standalone) return;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var evt = null, txt = bar.querySelector('span'), go = bar.querySelector('[data-i="go"]'), x = bar.querySelector('[data-i="x"]');
  function show() { bar.hidden = false; }
  try { if (sessionStorage.getItem('cp-install-hide')) return; } catch (e) {}
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); evt = e; txt.textContent = 'أضف كابونترا إلى الشاشة الرئيسية لفتحه كتطبيق.'; go.hidden = false; show(); });
  if (ios) { txt.textContent = 'أضف كابونترا إلى الشاشة الرئيسية: اضغط مشاركة ثم "إضافة إلى الشاشة الرئيسية".'; go.hidden = true; show(); }
  go.addEventListener('click', function () { if (!evt) return; evt.prompt(); evt.userChoice.then(function () { bar.hidden = true; evt = null; }); });
  x.addEventListener('click', function () { bar.hidden = true; try { sessionStorage.setItem('cp-install-hide', '1'); } catch (e) {} });
  window.addEventListener('appinstalled', function () { bar.hidden = true; });
})();
