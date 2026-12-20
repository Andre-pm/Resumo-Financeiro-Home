(function () {
  var STORAGE_KEY = 'resumo-financeiro-theme';
  var LANG_STORAGE_KEY = 'resumo-financeiro-lang';
  var HIDE_TOGGLE_SESSION_KEY = 'resumo-financeiro-hide-theme-toggle';
  var currentLegalLang = 'pt-br';

  var LEGAL_EN = {
    'brand.name': 'Financial Summary',
    'brand.logoAlt': 'Financial Summary logo',
    'nav.legalAria': 'Legal navigation',
    'nav.home': 'Home',
    'nav.privacy': 'Privacy',
    'nav.terms': 'Terms',
    'nav.termsSuffix': ' of Use',
    'hero.langAria': 'Select language',
    'side.inThisDoc': 'In this document',
    'side.otherDoc': 'Related document',
    'side.readPrivacy': 'Read Privacy Policy',
    'side.readTerms': 'Read Terms of Use',
    'side.devContact': 'Developer / Contact',
    'side.ctrlContact': 'Data Controller / Contact',
    'footer.legalAria': 'Footer legal links',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Use',
    'footer.madeBy': 'Made by',
    'footer.backToTop': 'Back to top ↑',
    'privacy.title': 'Privacy Policy — Financial Summary App',
    'privacy.metaDesc':
      'Privacy Policy for the Financial Summary personal finance app by André Pereira Martins. 100% local storage, AES-256 encrypted backups, and Face ID protection.',
    'privacy.badge': 'Legal Document • Privacy',
    'privacy.updated': 'Last updated: December 18, 2026',
    'privacy.h1': 'Privacy Policy',
    'privacy.sub': 'Privacy & Data Protection',
    'privacy.desc':
      'Understand transparently how <strong class="text-white">Financial Summary</strong> protects your financial data with a 100% local architecture, zero data selling, and optional email collection only if you opt into PRO Early Access.',
    'privacy.card1Title': '100% Local & Offline',
    'privacy.card1Desc': 'Data stored exclusively on your device.',
    'privacy.card2Title': 'AES-256-GCM Encryption',
    'privacy.card2Desc': 'Backups protected by password and biometrics.',
    'privacy.card3Title': 'Zero Data Selling',
    'privacy.card3Desc': '100% local finances; optional email only for PRO Early Access.',
    'terms.title': 'Terms of Use — Financial Summary App',
    'terms.metaDesc':
      'Terms of Use for the Financial Summary mobile app by André Pereira Martins. Offline-first operation, Free and PRO plans, and encrypted backup rules.',
    'terms.badge': 'Legal Document • Terms',
    'terms.updated': 'Last updated: December 18, 2026',
    'terms.h1': 'Terms of Use',
    'terms.sub': 'Service Rules & Plans',
    'terms.desc':
      'Clear rules for using <strong class="text-white">Financial Summary</strong>, details about the Free and PRO plans, backup responsibilities, and applicable law.',
    'terms.card1Title': 'Offline-First Use',
    'terms.card1Desc': 'Personal finance tracking right on your device.',
    'terms.card2Title': 'Free & PRO Plans',
    'terms.card2Desc': 'Free early access plus Monthly, Annual, or Lifetime plans.',
    'terms.card3Title': 'Backups Under Your Control',
    'terms.card3Desc': 'Encrypted backup password known only to you.',
  };

  function getStoredLang() {
    try {
      var val = localStorage.getItem(LANG_STORAGE_KEY);
      if (val === 'en') return 'en';
      if (val === 'pt-BR' || val === 'pt-br') return 'pt-br';
    } catch (e) {
      // Ignore storage errors
    }
    return null;
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang === 'en' ? 'en' : 'pt-BR');
    } catch (e) {
      // Ignore storage errors
    }
  }

  function getQueryLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var l = (params.get('lang') || '').toLowerCase();
      if (l === 'en' || l.indexOf('en-') === 0) return 'en';
      if (l === 'pt' || l === 'pt-br' || l.indexOf('pt-') === 0) return 'pt-br';
    } catch (e) {
      // Ignore URL parsing errors
    }
    return null;
  }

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
    var isEn = currentLegalLang === 'en';
    var label = isEn
      ? isDark
        ? 'Switch to light theme'
        : 'Switch to dark theme'
      : isDark
        ? 'Mudar para tema claro'
        : 'Mudar para tema escuro';
    var text = isEn ? (isDark ? 'Light' : 'Dark') : isDark ? 'Claro' : 'Escuro';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.innerHTML =
      '<span class="material-icons-round text-[16px]" aria-hidden="true">' +
      (isDark ? 'light_mode' : 'dark_mode') +
      '</span>' +
      '<span class="hidden sm:inline">' +
      text +
      '</span>';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    updateToggleButton(theme);
  }

  function getHashLang() {
    try {
      var hash = (window.location.hash || '').toLowerCase();
      if (hash === '#en' || hash.indexOf('#en-') === 0) return 'en';
      if (hash === '#pt-br' || hash.indexOf('#pt-') === 0) return 'pt-br';
    } catch (e) {
      // Ignore hash parsing errors
    }
    return null;
  }

  // Run synchronously before first paint to prevent theme & language flash
  var queryTheme = getQueryTheme();
  if (queryTheme) {
    saveTheme(queryTheme);
  }
  if (shouldHideThemeToggle(queryTheme)) {
    document.documentElement.setAttribute('data-hide-theme-toggle', 'true');
  }
  var initialTheme = queryTheme || getStoredTheme();
  document.documentElement.setAttribute('data-theme', initialTheme);

  var queryLang = getQueryLang();
  var hashLang = getHashLang();
  if (queryLang) {
    saveLang(queryLang);
  } else if (hashLang) {
    saveLang(hashLang);
  }
  var initialLang = queryLang || hashLang || getStoredLang() || 'pt-br';
  var initialOrigTitle = document.title;
  var initialIsTerms =
    window.location.pathname.toLowerCase().indexOf('terms') !== -1 ||
    initialOrigTitle.toLowerCase().indexOf('termos') !== -1;
  currentLegalLang = initialLang;
  document.documentElement.lang = initialLang === 'en' ? 'en' : 'pt-BR';
  document.documentElement.setAttribute('data-lang', initialLang);
  if (initialLang === 'en') {
    document.title = LEGAL_EN[(initialIsTerms ? 'terms' : 'privacy') + '.title'];
  }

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
    var ptSection = document.getElementById('pt-br');
    var enSection = document.getElementById('en');

    var origTitle = initialOrigTitle || document.title;
    var origTextNodes = Array.prototype.slice.call(document.querySelectorAll('[data-legal-i18n]')).map(function (el) {
      return { el: el, key: el.getAttribute('data-legal-i18n'), orig: el.textContent };
    });
    var origHtmlNodes = Array.prototype.slice.call(document.querySelectorAll('[data-legal-i18n-html]')).map(function (el) {
      return { el: el, key: el.getAttribute('data-legal-i18n-html'), orig: el.innerHTML };
    });
    var origAltNodes = Array.prototype.slice.call(document.querySelectorAll('[data-legal-i18n-alt]')).map(function (el) {
      return { el: el, key: el.getAttribute('data-legal-i18n-alt'), orig: el.getAttribute('alt') || '' };
    });
    var origAriaNodes = Array.prototype.slice.call(document.querySelectorAll('[data-legal-i18n-aria]')).map(function (el) {
      return { el: el, key: el.getAttribute('data-legal-i18n-aria'), orig: el.getAttribute('aria-label') || '' };
    });
    var origContentNodes = Array.prototype.slice.call(document.querySelectorAll('[data-legal-i18n-content]')).map(function (el) {
      return { el: el, key: el.getAttribute('data-legal-i18n-content'), orig: el.getAttribute('content') || '' };
    });
    var crossLinks = Array.prototype.slice.call(document.querySelectorAll('a[data-legal-cross]'));
    var pageKey = document.body.classList.contains('page-terms') ? 'terms' : 'privacy';

    function buildCrossHref(base, isEn) {
      var langParam = isEn ? 'en' : 'pt';
      if (queryTheme && base !== 'index.html') {
        return base + '?theme=' + encodeURIComponent(queryTheme) + '&lang=' + langParam;
      }
      return base + '?lang=' + langParam;
    }

    function applyLegalChromeLang(lang) {
      var isEn = lang === 'en';
      currentLegalLang = lang;
      document.documentElement.lang = isEn ? 'en' : 'pt-BR';
      document.documentElement.setAttribute('data-lang', lang);
      document.title = isEn ? LEGAL_EN[pageKey + '.title'] : origTitle;
      origTextNodes.forEach(function (item) {
        item.el.textContent = isEn && LEGAL_EN[item.key] !== undefined ? LEGAL_EN[item.key] : item.orig;
      });
      origHtmlNodes.forEach(function (item) {
        item.el.innerHTML = isEn && LEGAL_EN[item.key] !== undefined ? LEGAL_EN[item.key] : item.orig;
      });
      origAltNodes.forEach(function (item) {
        item.el.setAttribute('alt', isEn && LEGAL_EN[item.key] !== undefined ? LEGAL_EN[item.key] : item.orig);
      });
      origAriaNodes.forEach(function (item) {
        item.el.setAttribute('aria-label', isEn && LEGAL_EN[item.key] !== undefined ? LEGAL_EN[item.key] : item.orig);
      });
      origContentNodes.forEach(function (item) {
        item.el.setAttribute('content', isEn && LEGAL_EN[item.key] !== undefined ? LEGAL_EN[item.key] : item.orig);
      });
      crossLinks.forEach(function (link) {
        var base = link.getAttribute('data-legal-cross');
        if (base) {
          link.setAttribute('href', buildCrossHref(base, isEn));
        }
      });
      if (ptSection) ptSection.classList.toggle('hidden', isEn);
      if (enSection) enSection.classList.toggle('hidden', !isEn);
      var theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      updateToggleButton(theme);
    }

    function setActiveLangUI(lang) {
      langLinks.forEach(function (link) {
        var isMatch = link.getAttribute('data-lang-link') === lang;
        link.classList.toggle('is-active', isMatch);
        link.setAttribute('aria-pressed', String(isMatch));
      });
      tocPanels.forEach(function (panel) {
        var show = panel.getAttribute('data-toc-panel') === lang;
        panel.classList.toggle('hidden', !show);
      });
      applyLegalChromeLang(lang);
    }

    function updateUrlLang(lang) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.set('lang', lang === 'en' ? 'en' : 'pt');
        if (url.hash === '#en' || url.hash === '#pt-br') {
          url.hash = '';
        }
        window.history.replaceState(null, '', url.toString());
      } catch (e) {
        // Ignore history errors in restricted contexts
      }
    }

    function updateScrollState() {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.max(0, Math.min(100, (window.scrollY / docHeight) * 100)) : 0;
      if (progressBar) {
        progressBar.style.width = pct.toFixed(2) + '%';
      }

      var probeY = window.scrollY + 140;
      var activePanel = document.querySelector('[data-toc-panel="' + currentLegalLang + '"]');
      if (!activePanel) return;
      var panelLinks = Array.prototype.slice.call(activePanel.querySelectorAll('.legal-toc-link'));
      var panelSections = panelLinks
        .map(function (link) {
          var href = link.getAttribute('href') || '';
          if (href.charAt(0) !== '#') return null;
          return document.getElementById(href.slice(1));
        })
        .filter(Boolean);

      var activeId = panelSections.length ? panelSections[0].id : '';
      for (var i = 0; i < panelSections.length; i++) {
        if (panelSections[i].offsetTop <= probeY) {
          activeId = panelSections[i].id;
        }
      }
      panelLinks.forEach(function (link) {
        var target = (link.getAttribute('href') || '').slice(1);
        link.classList.toggle('is-active', target === activeId);
      });
    }

    langLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var lang = link.getAttribute('data-lang-link');
        if (lang === 'pt-br' || lang === 'en') {
          saveLang(lang);
          setActiveLangUI(lang);
          updateUrlLang(lang);
          var activeSec = lang === 'en' ? enSection : ptSection;
          if (link.classList.contains('legal-lang-tab') && activeSec && window.scrollY > activeSec.offsetTop) {
            window.scrollTo({ top: Math.max(0, activeSec.offsetTop - 80), behavior: 'smooth' });
          }
          updateScrollState();
        }
      });
    });

    setActiveLangUI(initialLang);
    if (window.location.hash === '#en' || window.location.hash === '#pt-br') {
      updateUrlLang(initialLang);
      window.scrollTo(0, 0);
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
