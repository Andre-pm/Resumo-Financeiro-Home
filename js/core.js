(function () {
  const APP_STORE_URL = 'https://testflight.apple.com/join/r7WQaDKt'; // Cole aqui a URL oficial da App Store quando estiver pronta

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const fmtBRL = (n) =>
    window.ResumoApp?.i18n
      ? window.ResumoApp.i18n.fmtMoney(n)
      : n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let toastTimer = null;
  function showToast(msg) {
    const toastEl = document.getElementById('app-toast');
    const toastMsg = document.getElementById('app-toast-msg');
    if (!toastEl || !toastMsg) return;
    toastMsg.textContent = msg;
    toastEl.classList.remove('opacity-0', 'translate-y-4');
    toastEl.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('opacity-100', 'translate-y-0');
      toastEl.classList.add('opacity-0', 'translate-y-4');
    }, 2800);
  }

  function initAppStoreLinks() {
    const url = APP_STORE_URL.trim();
    document.querySelectorAll('.app-store-btn').forEach((link) => {
      if (url) {
        link.setAttribute('href', url);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      } else {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const msg = window.ResumoApp?.i18n
            ? window.ResumoApp.i18n.t('toast.appStoreSoon')
            : 'Em breve disponível na App Store!';
          showToast(msg);
        });
      }
    });
  }

  window.ResumoApp = Object.assign(window.ResumoApp || {}, {
    APP_STORE_URL,
    clamp,
    lerp,
    easeOutCubic,
    fmtBRL,
    prefersReducedMotion,
    showToast,
    initAppStoreLinks,
  });
})();
