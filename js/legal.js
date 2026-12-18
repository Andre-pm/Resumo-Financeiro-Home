(function () {
  var STORAGE_KEY = 'resumo-financeiro-theme';
  var HIDE_TOGGLE_SESSION_KEY = 'resumo-financeiro-hide-theme-toggle';

  function getQueryTheme() {
    try {
      var params = new URLSearchParams(window.location.search);
      var theme = params.get('theme');
      if (theme === 'dark' || theme === 'light') {
        return theme;
      }
    } catch (e) {
      // Ignore URL parsing errors
    }
    return null;
  }

  function getStoredTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // Ignore storage errors in restricted contexts
    }
  }

  function shouldHideThemeToggle(queryTheme) {
    if (queryTheme) {
      try {
        sessionStorage.setItem(HIDE_TOGGLE_SESSION_KEY, 'true');
      } catch (e) {
        // Ignore storage errors in restricted contexts
      }
      return true;
    }
    try {
      return sessionStorage.getItem(HIDE_TOGGLE_SESSION_KEY) === 'true';
    } catch (e) {
      return false;
    }
  }

  function updateToggleButton(theme) {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var isDark = theme === 'dark';
    var label = isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.innerHTML =
      '<span class="material-icons-round text-[16px]" aria-hidden="true">' +
      (isDark ? 'light_mode' : 'dark_mode') +
      '</span>' +
      '<span class="hidden sm:inline">' +
      (isDark ? 'Claro' : 'Escuro') +
      '</span>';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    updateToggleButton(theme);
  }

  // Run synchronously before first paint to prevent theme flash inside app WebView
  var queryTheme = getQueryTheme();
  if (queryTheme) {
    saveTheme(queryTheme);
  }
  if (shouldHideThemeToggle(queryTheme)) {
    document.documentElement.setAttribute('data-hide-theme-toggle', 'true');
  }
  var initialTheme = queryTheme || getStoredTheme();
  document.documentElement.setAttribute('data-theme', initialTheme);

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(initialTheme);

    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        var next = current === 'dark' ? 'light' : 'dark';
        saveTheme(next);
        applyTheme(next);
      });
    }

    var progressBar = document.getElementById('global-scroll-progress');
    var langLinks = Array.prototype.slice.call(document.querySelectorAll('[data-lang-link]'));
    var tocPanels = Array.prototype.slice.call(document.querySelectorAll('[data-toc-panel]'));
    var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.legal-toc-link'));
    var trackedSections = tocLinks
      .map(function (link) {
        var href = link.getAttribute('href') || '';
        if (href.charAt(0) !== '#') return null;
        return document.getElementById(href.slice(1));
      })
      .filter(Boolean);
    var ptSection = document.getElementById('pt-br');
    var enSection = document.getElementById('en');
    var manualLang = null;

    function setActiveLangUI(lang) {
      langLinks.forEach(function (link) {
        var isMatch = link.getAttribute('data-lang-link') === lang;
        link.classList.toggle('is-active', isMatch);
        if (link.hasAttribute('aria-pressed')) {
          link.setAttribute('aria-pressed', String(isMatch));
        }
      });
      tocPanels.forEach(function (panel) {
        var show = panel.getAttribute('data-toc-panel') === lang;
        panel.classList.toggle('hidden', !show);
      });
    }

    function updateScrollState() {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.max(0, Math.min(100, (window.scrollY / docHeight) * 100)) : 0;
      if (progressBar) {
        progressBar.style.width = pct.toFixed(2) + '%';
      }

      var probeY = window.scrollY + 140;
      var activeLang = 'pt-br';
      if (enSection && enSection.offsetTop <= probeY) {
        activeLang = 'en';
      } else if (ptSection && ptSection.offsetTop <= probeY) {
        activeLang = 'pt-br';
      }
      if (!manualLang) {
        setActiveLangUI(activeLang);
      }

      var activeId = trackedSections.length ? trackedSections[0].id : '';
      for (var i = 0; i < trackedSections.length; i++) {
        if (trackedSections[i].offsetTop <= probeY) {
          activeId = trackedSections[i].id;
        }
      }
      tocLinks.forEach(function (link) {
        var target = (link.getAttribute('href') || '').slice(1);
        link.classList.toggle('is-active', target === activeId);
      });
    }

    langLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        var lang = link.getAttribute('data-lang-link');
        if (lang === 'pt-br' || lang === 'en') {
          manualLang = lang;
          setActiveLangUI(lang);
          setTimeout(function () {
            manualLang = null;
          }, 900);
        }
      });
    });

    var hash = (window.location.hash || '').toLowerCase();
    if (hash === '#en' || hash.indexOf('#en-') === 0) {
      setActiveLangUI('en');
    } else {
      setActiveLangUI('pt-br');
    }

    var ticking = false;
    window.addEventListener(
      'scroll',
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          updateScrollState();
          ticking = false;
        });
      },
      { passive: true }
    );

    updateScrollState();
  });
})();
