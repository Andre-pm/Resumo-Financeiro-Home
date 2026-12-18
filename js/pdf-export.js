(function (App) {
  const { prefersReducedMotion } = App;

  let pdfPeriod = 'Mensal';
  let pdfYear = 2026;
  let pdfMonthIdx = 10;
  let pdfQuarterIdx = 3;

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
    const i18n = App.i18n;
    const isEn = i18n ? i18n.isEn() : false;
    const quarterNames = isEn
      ? ['1st Quarter', '2nd Quarter', '3rd Quarter', '4th Quarter']
      : ['1º Trimestre', '2º Trimestre', '3º Trimestre', '4º Trimestre'];
    const quarterRanges = isEn
      ? ['Jan - Mar', 'Apr - Jun', 'Jul - Sep', 'Oct - Dec']
      : ['Jan - Mar', 'Abr - Jun', 'Jul - Set', 'Out - Dez'];
    const monthName = i18n ? i18n.getMonthName(pdfMonthIdx) : 'Novembro';

    if (pdfYearLabel) pdfYearLabel.textContent = String(pdfYear);
    if (pdfAnnualTitle) {
      pdfAnnualTitle.textContent = i18n
        ? i18n.t('pdf.annualTitle', { year: pdfYear })
        : `Exercício Completo de ${pdfYear}`;
    }

    document.querySelectorAll('.pdf-month-btn').forEach((b) => {
      const idx = Number(b.dataset.mIdx);
      if (!Number.isNaN(idx) && i18n) {
        b.textContent = i18n.getMonthShort(idx);
      }
    });

    if (pdfMonthsGrid) pdfMonthsGrid.classList.toggle('hidden', pdfPeriod !== 'Mensal');
    if (pdfQuartersView) pdfQuartersView.classList.toggle('hidden', pdfPeriod !== 'Trimestral');
    if (pdfAnnualView) pdfAnnualView.classList.toggle('hidden', pdfPeriod !== 'Anual');

    if (pdfSummaryLine) {
      if (pdfPeriod === 'Anual') {
        pdfSummaryLine.textContent = i18n
          ? i18n.t('pdf.summaryAnnual', { year: pdfYear })
          : `Relatório Anual: Exercício Completo de ${pdfYear}`;
      } else if (pdfPeriod === 'Trimestral') {
        pdfSummaryLine.textContent = i18n
          ? i18n.t('pdf.summaryQuarterly', {
              quarter: quarterNames[pdfQuarterIdx],
              year: pdfYear,
              range: quarterRanges[pdfQuarterIdx],
            })
          : `Relatório Trimestral: ${quarterNames[pdfQuarterIdx]} de ${pdfYear} (${quarterRanges[pdfQuarterIdx]})`;
      } else {
        pdfSummaryLine.textContent = i18n
          ? i18n.t('pdf.summaryMonthly', { month: monthName, year: pdfYear })
          : `Relatório Mensal: ${monthName} de ${pdfYear}`;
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
        pdfMonthIdx = Number(btn.dataset.mIdx);
        document.querySelectorAll('.pdf-month-btn').forEach((b) => {
          const active = Number(b.dataset.mIdx) === pdfMonthIdx;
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
        pdfQuarterIdx = Number(btn.dataset.qIdx);
        document.querySelectorAll('.pdf-quarter-btn').forEach((b) => {
          const active = Number(b.dataset.qIdx) === pdfQuarterIdx;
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

    App.i18n?.onChange(() => renderPdfView());
    renderPdfView();
  }

  App.pdfExport = {
    init,
  };
})(window.ResumoApp);
