(function (App) {
  const { prefersReducedMotion } = App;

  let pdfPeriod = 'Mensal';
  let pdfYear = 2026;
  let pdfMonth = 'Novembro';
  let pdfQuarter = '4º Trimestre';
  let pdfQuarterRange = 'Out - Dez';

  let userInteracted = false;
  let demoAutoPlayed = false;
  let demoTimers = [];

  let pdfSummaryLine = null;
  let pdfYearLabel = null;
  let pdfAnnualTitle = null;
  let pdfMonthsGrid = null;
  let pdfQuartersView = null;
  let pdfAnnualView = null;

  function clearDemoTimers() {
    demoTimers.forEach((id) => clearTimeout(id));
    demoTimers = [];
  }

  function cancelDemo() {
    userInteracted = true;
    clearDemoTimers();
  }

  function triggerTapPulse(el) {
    if (!el || prefersReducedMotion) return;
    el.classList.remove('demo-tap-pulse');
    void el.offsetWidth;
    el.classList.add('demo-tap-pulse');
  }

  function renderPdfView() {
    if (pdfYearLabel) pdfYearLabel.textContent = String(pdfYear);
    if (pdfAnnualTitle) pdfAnnualTitle.textContent = `Exercício Completo de ${pdfYear}`;

    if (pdfMonthsGrid) pdfMonthsGrid.classList.toggle('hidden', pdfPeriod !== 'Mensal');
    if (pdfQuartersView) pdfQuartersView.classList.toggle('hidden', pdfPeriod !== 'Trimestral');
    if (pdfAnnualView) pdfAnnualView.classList.toggle('hidden', pdfPeriod !== 'Anual');

    if (pdfSummaryLine) {
      if (pdfPeriod === 'Anual') {
        pdfSummaryLine.textContent = `Relatório Anual: Exercício Completo de ${pdfYear}`;
      } else if (pdfPeriod === 'Trimestral') {
        pdfSummaryLine.textContent = `Relatório Trimestral: ${pdfQuarter} de ${pdfYear} (${pdfQuarterRange})`;
      } else {
        pdfSummaryLine.textContent = `Relatório Mensal: ${pdfMonth} de ${pdfYear}`;
      }
    }
  }

  function selectPeriod(period, { pulse = false } = {}) {
    pdfPeriod = period;
    let activeBtn = null;
    document.querySelectorAll('.pdf-period-btn').forEach((b) => {
      const active = b.dataset.period === pdfPeriod;
      if (active) activeBtn = b;
      b.className = active
        ? 'pdf-period-btn inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[9.5px] font-extrabold transition cursor-pointer bg-cobalt text-white shadow'
        : 'pdf-period-btn inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[9.5px] font-extrabold transition cursor-pointer text-obsidian/65';
    });
    if (pulse) {
      triggerTapPulse(activeBtn);
    }
    renderPdfView();
  }

  function init() {
    pdfSummaryLine = document.getElementById('pdf-summary-line');
    pdfYearLabel = document.getElementById('pdf-year-label');
    pdfAnnualTitle = document.getElementById('pdf-annual-title');
    pdfMonthsGrid = document.getElementById('pdf-months-grid');
    pdfQuartersView = document.getElementById('pdf-quarters-view');
    pdfAnnualView = document.getElementById('pdf-annual-view');

    document.querySelectorAll('.pdf-period-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        cancelDemo();
        selectPeriod(btn.dataset.period);
      });
    });

    document.getElementById('btn-year-prev')?.addEventListener('click', () => {
      cancelDemo();
      pdfYear -= 1;
      renderPdfView();
    });
    document.getElementById('btn-year-next')?.addEventListener('click', () => {
      cancelDemo();
      pdfYear += 1;
      renderPdfView();
    });

    document.querySelectorAll('.pdf-month-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        cancelDemo();
        pdfMonth = btn.dataset.month;
        document.querySelectorAll('.pdf-month-btn').forEach((b) => {
          const active = b.dataset.month === pdfMonth;
          b.className = active
            ? 'pdf-month-btn py-1.5 rounded-lg text-[10px] font-bold bg-cobalt text-white border border-cobalt cursor-pointer'
            : 'pdf-month-btn py-1.5 rounded-lg text-[10px] font-bold bg-white border border-obsidian/10 cursor-pointer';
        });
        renderPdfView();
      });
    });

    document.querySelectorAll('.pdf-quarter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        cancelDemo();
        pdfQuarter = btn.dataset.quarter;
        pdfQuarterRange = btn.dataset.range || '';
        document.querySelectorAll('.pdf-quarter-btn').forEach((b) => {
          const active = b.dataset.quarter === pdfQuarter;
          b.className = active
            ? 'pdf-quarter-btn text-left rounded-xl p-2.5 border transition cursor-pointer bg-cobalt text-white border-cobalt shadow-sm'
            : 'pdf-quarter-btn text-left rounded-xl p-2.5 border transition cursor-pointer bg-white text-obsidian border-obsidian/10';
          const rangeEl = b.querySelector('.pdf-quarter-range');
          if (rangeEl) {
            rangeEl.className = active
              ? 'pdf-quarter-range block text-[9px] font-semibold mt-0.5 text-white/80'
              : 'pdf-quarter-range block text-[9px] font-semibold mt-0.5 text-obsidian/55';
          }
        });
        renderPdfView();
      });
    });

    const secExportar = document.getElementById('sec-exportar');
    if (secExportar) {
      const pdfObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (!userInteracted && !prefersReducedMotion && !demoAutoPlayed) {
                demoAutoPlayed = true;
                demoTimers.push(
                  setTimeout(() => {
                    if (!userInteracted) selectPeriod('Trimestral', { pulse: true });
                  }, 1350)
                );
                demoTimers.push(
                  setTimeout(() => {
                    if (!userInteracted) selectPeriod('Anual', { pulse: true });
                  }, 3100)
                );
                demoTimers.push(
                  setTimeout(() => {
                    if (!userInteracted) selectPeriod('Mensal', { pulse: true });
                  }, 4900)
                );
              }
            } else if (entry.boundingClientRect.top > window.innerHeight * 1.05) {
              clearDemoTimers();
              if (!userInteracted) {
                demoAutoPlayed = false;
                selectPeriod('Mensal');
              }
            }
          });
        },
        { threshold: 0.28 }
      );
      pdfObserver.observe(secExportar);
    }

    renderPdfView();
  }

  App.pdfExport = {
    init,
  };
})(window.ResumoApp);
