(function (App) {
  const { clamp } = App;

  let parallaxEls = [];
  let drawVencPath = null;
  let drawArrowPath = null;
  let secPlanilha = null;
  let globalProgressBar = null;
  let sideDots = [];
  let trackedSections = [];
  let evoTimers = [];

  function clearEvoTimers() {
    evoTimers.forEach((id) => clearTimeout(id));
    evoTimers = [];
  }

  function updateScrollProgressAndActiveDot() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = clamp((window.scrollY / maxScroll) * 100, 0, 100);
    if (globalProgressBar) {
      globalProgressBar.style.width = `${pct.toFixed(2)}%`;
    }

    const probeY = window.scrollY + window.innerHeight * 0.42;
    let activeId = trackedSections[0]?.id;
    for (const sec of trackedSections) {
      if (sec.offsetTop <= probeY) {
        activeId = sec.id;
      }
    }
    sideDots.forEach((dot) => {
      dot.classList.toggle('is-active', dot.dataset.section === activeId);
    });
  }

  function updateParallaxAndPaths() {
    const vh = window.innerHeight;
    const isMobile = window.innerWidth < 768;
    const factor = isMobile ? 0.3 : 1;
    updateScrollProgressAndActiveDot();

    App.heroLogo?.updateOnScroll(vh);

    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.speed || '0');
      const rect = el.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - vh / 2) * speed * factor;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });

    // Draw hand-drawn red marker circle & arrow around "Vencimentos"
    if (secPlanilha) {
      const r = secPlanilha.getBoundingClientRect();
      const progress = clamp((vh * 0.85 - r.top) / (vh * 0.55), 0, 1);
      if (drawVencPath) {
        drawVencPath.style.strokeDashoffset = (100 - progress * 100).toFixed(1);
      }
      if (drawArrowPath) {
        const ap = clamp((progress - 0.2) / 0.8, 0, 1);
        drawArrowPath.style.strokeDashoffset = (100 - ap * 100).toFixed(1);
      }
    }
  }

  function animationTick() {
    updateParallaxAndPaths();
    requestAnimationFrame(animationTick);
  }

  function initObservers() {
    const revealSelector = [
      '.reveal-up',
      '.reveal-phone-right',
      '.reveal-phone-left',
      '.phone-step-reveal',
      '.widget-cascade',
      '.reveal-sheet',
      '.bento-reveal',
      '.tile-reveal',
      '.bell-wiggle-on-reveal',
    ].join(',');

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          } else if (entry.boundingClientRect.top > window.innerHeight * 1.05) {
            entry.target.classList.remove('is-visible');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -3% 0px' }
    );
    document.querySelectorAll(revealSelector).forEach((el) => revealObserver.observe(el));

    // Evolution Bar Chart & Sparkline Reveal
    const evoBarsContainer = document.getElementById('evo-bars-container');
    const evoExpenseLine = document.getElementById('evo-expense-line');
    if (evoBarsContainer) {
      const chartObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const cols = evoBarsContainer.querySelectorAll('.evo-bar-col');
            if (entry.isIntersecting) {
              clearEvoTimers();
              cols.forEach((col, idx) => {
                const bar = col.querySelector('.evo-bar');
                const h = col.dataset.height || '50%';
                evoTimers.push(
                  setTimeout(() => {
                    if (bar) bar.style.height = h;
                  }, idx * 90)
                );
              });
              if (evoExpenseLine) {
                evoTimers.push(
                  setTimeout(() => {
                    evoExpenseLine.style.strokeDashoffset = '0';
                  }, 220)
                );
              }
            } else if (entry.boundingClientRect.top > window.innerHeight * 1.05) {
              clearEvoTimers();
              cols.forEach((col) => {
                const bar = col.querySelector('.evo-bar');
                if (bar) bar.style.height = '0%';
              });
              if (evoExpenseLine) {
                evoExpenseLine.style.strokeDashoffset = '100';
              }
            }
          });
        },
        { threshold: 0.2 }
      );
      chartObserver.observe(evoBarsContainer);
    }

    // Interactive bar tooltips
    const evoSelectedVal = document.getElementById('evo-selected-val');
    document.querySelectorAll('.evo-bar-col').forEach((col) => {
      col.addEventListener('click', () => {
        if (evoSelectedVal) {
          evoSelectedVal.textContent = `${col.dataset.month}: ${col.dataset.val}`;
        }
      });
    });
  }

  function start() {
    parallaxEls = Array.from(document.querySelectorAll('.parallax-el'));
    drawVencPath = document.getElementById('draw-vencimentos-path');
    drawArrowPath = document.getElementById('draw-arrow-path');
    secPlanilha = document.getElementById('sec-planilha');
    globalProgressBar = document.getElementById('global-scroll-progress');
    sideDots = Array.from(document.querySelectorAll('.side-dot'));
    trackedSections = sideDots
      .map((dot) => document.getElementById(dot.dataset.section))
      .filter(Boolean);

    initObservers();
    requestAnimationFrame(animationTick);
  }

  App.scrollEngine = {
    start,
  };
})(window.ResumoApp);
