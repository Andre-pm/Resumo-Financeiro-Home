(function (App) {
  try {
    App.i18n?.init();
    App.initAppStoreLinks?.();
    App.dashboard?.init();
    App.reminders?.init();
    App.faceId?.init();
    App.categories?.init();
    App.widgets?.init();
    App.pdfExport?.init();
    App.cards?.init();
    App.heroLogo?.init();
    App.scrollEngine?.start();
  } catch (err) {
    console.error('Erro ao inicializar animações:', err);
  }
})(window.ResumoApp);
