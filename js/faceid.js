(function (App) {
  const { showToast } = App;

  let isUnlocked = false;
  let isScanningFaceId = false;
  let faceIdAutoPlayed = false;
  let faceIdTimers = [];

  let secBiometria = null;
  let faceIdBox = null;
  let faceIdBadge = null;
  let faceIdDot = null;
  let faceIdText = null;
  let padlockShackle = null;
  let btnUnlock = null;
  let lockTitle = null;
  let lockDesc = null;
  let unlockLabel = null;
  let lockLogo = null;

  function clearFaceIdTimers() {
    faceIdTimers.forEach((id) => clearTimeout(id));
    faceIdTimers = [];
  }

  function setFaceIdBadge(text, state) {
    if (!faceIdText || !faceIdDot || !faceIdBadge) return;
    faceIdText.textContent = text;
    faceIdDot.className = 'w-1.5 h-1.5 rounded-full transition-colors';
    faceIdBadge.className =
      'mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-extrabold transition-colors';
    if (state === 'scanning') {
      faceIdDot.classList.add('bg-emerald-500', 'animate-pulse');
      faceIdBadge.classList.add('bg-obsidian', 'text-emerald-300');
    } else if (state === 'verified') {
      faceIdDot.classList.add('bg-emerald-500');
      faceIdBadge.classList.add('bg-sage-light', 'text-sage');
    } else {
      faceIdDot.classList.add('bg-terracotta');
      faceIdBadge.classList.add('bg-obsidian/8', 'text-obsidian/70');
    }
  }

  function tr(key, fallback) {
    return App.i18n ? App.i18n.t(key) : fallback;
  }

  function resetFaceIdLock() {
    clearFaceIdTimers();
    isScanningFaceId = false;
    isUnlocked = false;
    faceIdBox?.classList.remove('is-scanning', 'is-verified');
    padlockShackle?.classList.remove('is-open');
    lockLogo?.classList.remove('lock-logo-unlocked');
    if (lockTitle) lockTitle.textContent = tr('face.lockedTitle', 'Resumo Financeiro bloqueado');
    if (lockDesc) lockDesc.textContent = tr('face.lockedDesc', 'Use o Face ID ou a senha do dispositivo para desbloquear.');
    if (unlockLabel) unlockLabel.textContent = tr('face.btnUnlock', 'Desbloquear');
    btnUnlock?.classList.remove('bg-sage', 'hover:bg-emerald-700');
    btnUnlock?.classList.add('bg-terracotta', 'hover:bg-terracotta-deep');
    setFaceIdBadge(tr('face.lockedBadge', 'Bloqueado'), 'idle');
  }

  function runFaceIdAnimation(showSuccessToast = true) {
    clearFaceIdTimers();
    isUnlocked = false;
    isScanningFaceId = true;

    faceIdBox?.classList.remove('is-verified', 'is-scanning');
    padlockShackle?.classList.remove('is-open');
    lockLogo?.classList.remove('lock-logo-unlocked');
    void faceIdBox?.offsetWidth;

    faceIdBox?.classList.add('is-scanning');
    setFaceIdBadge(tr('face.scanningBadge', 'Escaneando rosto...'), 'scanning');
    if (lockTitle) lockTitle.textContent = tr('face.scanningTitle', 'Verificando identidade...');
    if (lockDesc) lockDesc.textContent = tr('face.scanningDesc', 'Mantenha o rosto centralizado na câmera.');
    if (unlockLabel) unlockLabel.textContent = tr('face.btnScanning', 'Escaneando Face ID...');
    btnUnlock?.classList.remove('bg-sage', 'hover:bg-emerald-700');
    btnUnlock?.classList.add('bg-terracotta', 'hover:bg-terracotta-deep');

    const t1 = setTimeout(() => {
      faceIdBox?.classList.remove('is-scanning');
      faceIdBox?.classList.add('is-verified');
      padlockShackle?.classList.add('is-open');
      lockLogo?.classList.add('lock-logo-unlocked');
      setFaceIdBadge(tr('face.verifiedBadge', 'Face ID verificado ✓'), 'verified');
      isScanningFaceId = false;
      isUnlocked = true;
      if (lockTitle) lockTitle.textContent = tr('face.verifiedTitle', 'Acesso liberado ✓');
      if (lockDesc) lockDesc.textContent = tr('face.verifiedDesc', 'App e backups criptografados prontos para uso.');
      if (unlockLabel) unlockLabel.textContent = tr('face.btnLock', 'Bloquear novamente');
      btnUnlock?.classList.remove('bg-terracotta', 'hover:bg-terracotta-deep');
      btnUnlock?.classList.add('bg-sage', 'hover:bg-emerald-700');
      if (showSuccessToast) {
        showToast(tr('toast.faceIdOk', 'Face ID confirmado! App e backups desbloqueados.'));
      }
    }, 1350);

    faceIdTimers.push(t1);
  }

  function init() {
    secBiometria = document.getElementById('sec-biometria');
    faceIdBox = document.getElementById('faceid-box');
    faceIdBadge = document.getElementById('faceid-stage-badge');
    faceIdDot = document.getElementById('faceid-stage-dot');
    faceIdText = document.getElementById('faceid-stage-text');
    padlockShackle = document.getElementById('sec3-padlock-shackle');
    btnUnlock = document.getElementById('btn-unlock-biometry');
    lockTitle = document.getElementById('lock-status-title');
    lockDesc = document.getElementById('lock-status-desc');
    unlockLabel = document.getElementById('unlock-btn-label');
    lockLogo = document.getElementById('lockscreen-logo');

    btnUnlock?.addEventListener('click', () => {
      if (isScanningFaceId) return;
      if (isUnlocked) resetFaceIdLock();
      else runFaceIdAnimation(true);
    });
    faceIdBox?.addEventListener('click', () => {
      if (isScanningFaceId) return;
      runFaceIdAnimation(true);
    });

    if (secBiometria) {
      const bioObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !faceIdAutoPlayed) {
              faceIdAutoPlayed = true;
              const tAuto = setTimeout(() => runFaceIdAnimation(false), 480);
              faceIdTimers.push(tAuto);
            } else if (!entry.isIntersecting && entry.boundingClientRect.top > window.innerHeight * 1.05) {
              faceIdAutoPlayed = false;
              resetFaceIdLock();
            }
          });
        },
        { threshold: 0.32 }
      );
      bioObserver.observe(secBiometria);
    }

    function syncFaceIdText() {
      if (isScanningFaceId) {
        setFaceIdBadge(tr('face.scanningBadge', 'Escaneando rosto...'), 'scanning');
        if (lockTitle) lockTitle.textContent = tr('face.scanningTitle', 'Verificando identidade...');
        if (lockDesc) lockDesc.textContent = tr('face.scanningDesc', 'Mantenha o rosto centralizado na câmera.');
        if (unlockLabel) unlockLabel.textContent = tr('face.btnScanning', 'Escaneando Face ID...');
      } else if (isUnlocked) {
        setFaceIdBadge(tr('face.verifiedBadge', 'Face ID verificado ✓'), 'verified');
        if (lockTitle) lockTitle.textContent = tr('face.verifiedTitle', 'Acesso liberado ✓');
        if (lockDesc) lockDesc.textContent = tr('face.verifiedDesc', 'App e backups criptografados prontos para uso.');
        if (unlockLabel) unlockLabel.textContent = tr('face.btnLock', 'Bloquear novamente');
      } else {
        setFaceIdBadge(tr('face.lockedBadge', 'Bloqueado'), 'idle');
        if (lockTitle) lockTitle.textContent = tr('face.lockedTitle', 'Resumo Financeiro bloqueado');
        if (lockDesc) lockDesc.textContent = tr('face.lockedDesc', 'Use o Face ID ou a senha do dispositivo para desbloquear.');
        if (unlockLabel) unlockLabel.textContent = tr('face.btnUnlock', 'Desbloquear');
      }
    }

    App.i18n?.onChange(syncFaceIdText);
    syncFaceIdText();
  }

  App.faceId = {
    init,
  };
})(window.ResumoApp);
