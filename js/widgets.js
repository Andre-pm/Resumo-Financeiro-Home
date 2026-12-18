(function (App) {
  const { prefersReducedMotion, showToast } = App;

  const W2_CATEGORIES = {
    Ganho: [
      {
        name: 'Entradas Eventuais',
        bg: '#B45CFF',
        icon: 'savings',
        chipBg: '#B45CFF',
      },
      {
        name: 'Renda Extra/Variável',
        bg: '#E89E09',
        icon: 'bolt',
        chipBg: '#E89E09',
      },
      {
        name: 'Rendimentos/Investimentos',
        bg: '#FF5C9A',
        icon: 'trending_up',
        chipBg: '#FF5C9A',
      },
      {
        name: 'Benefícios/Bônus',
        bg: '#5C9DFF',
        icon: 'card_giftcard',
        chipBg: '#5C9DFF',
      },
    ],
    Gasto: [
      {
        name: 'Moradia',
        bg: '#7C5CFF',
        icon: 'home',
        chipBg: '#7C5CFF',
      },
      {
        name: 'Alimentação',
        bg: '#1791A4',
        icon: 'restaurant',
        chipBg: '#1791A4',
      },
      {
        name: 'Transporte',
        bg: '#FF8A5C',
        icon: 'directions_car',
        chipBg: '#FF8A5C',
      },
      {
        name: 'Lazer/Entretenimento',
        bg: '#FF5C9A',
        icon: 'celebration',
        chipBg: '#FF5C9A',
      },
    ],
  };

  const QC_GANHO_CATEGORIES = [
    {
      name: 'Renda Principal',
      bg: '#16724D',
      icon: 'work',
      chipBg: '#16724D',
    },
    ...W2_CATEGORIES.Ganho,
  ];

  const W1_CATEGORIES = {
    Gasto: [
      {
        name: 'Alimentação',
        bg: '#1791A4',
        icon: 'restaurant',
      },
      {
        name: 'Impostos/Taxas',
        bg: '#2C7D6A',
        icon: 'receipt_long',
      },
      {
        name: 'Lazer/Entretenimento',
        bg: '#8C365B',
        icon: 'celebration',
      },
      {
        name: 'Transporte',
        bg: '#915037',
        icon: 'directions_car',
      },
    ],
    Ganho: W2_CATEGORIES.Ganho,
  };

  let w1Type = 'Gasto';
  let w1Value = null;
  let w1Cat = null;
  let w1AlertCount = 0;

  let w2Type = 'Ganho';

  let userInteracted = false;
  let demoAutoPlayed = false;
  let demoTimers = [];

  let qcOpen = false;
  let qcType = 'Ganho';
  let qcCat = '';
  let qcCents = 0;

  let widgetSummaryDot = null;
  let widgetSummaryText = null;
  let w1TypeBtn = null;
  let w1RegisterBtn = null;
  let w1AlertBadge = null;
  let w1AlertCountEl = null;
  let w1ValRow = null;
  let w1CatRow = null;
  let w1ValBtns = [];
  let w1CatBtns = [];

  let w2TypeBtns = [];
  let w2CatGrid = null;

  let qcOverlay = null;
  let qcTypeBadge = null;
  let qcValBox = null;
  let qcValFloatingLabel = null;
  let qcValDisplay = null;
  let qcCatChips = null;
  let qcNameInput = null;
  let qcNextBar = null;

  function tr(key, fallback, params) {
    return App.i18n ? App.i18n.t(key, params) : fallback;
  }

  function typeLabel(type) {
    return type === 'Ganho' ? tr('w.typeIncome', 'Ganho') : tr('w.typeExpense', 'Gasto');
  }

  function catLabel(name) {
    const map = {
      'Entradas Eventuais': 'wcat.occasional',
      'Renda Extra/Variável': 'wcat.extra',
      'Rendimentos/Investimentos': 'wcat.investments',
      'Benefícios/Bônus': 'wcat.bonus',
      'Renda Principal': 'wcat.primary',
      'Moradia': 'wcat.housing',
      'Alimentação': 'wcat.food',
      'Transporte': 'wcat.transport',
      'Lazer/Entretenimento': 'wcat.leisure',
      'Impostos/Taxas': 'wcat.taxes',
    };
    const key = map[name];
    return key ? tr(key, name) : name;
  }

  function fmtWholeAmount(val) {
    if (App.i18n && App.i18n.isEn()) return `$${val}`;
    return `R$ ${val},00`;
  }

  function formatCentsPtBr(cents) {
    const locale = App.i18n && App.i18n.isEn() ? 'en-US' : 'pt-BR';
    return (cents / 100).toLocaleString(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function clearDemoTimers() {
    demoTimers.forEach((id) => clearTimeout(id));
    demoTimers = [];
  }

  function markUserInteracted() {
    userInteracted = true;
    clearDemoTimers();
  }

  function triggerTapPulse(el) {
    if (!el || prefersReducedMotion) return;
    el.classList.remove('demo-tap-pulse');
    void el.offsetWidth;
    el.classList.add('demo-tap-pulse');
  }

  function triggerAnim(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function updateSummary(text, tone = 'terracotta') {
    if (widgetSummaryText) {
      widgetSummaryText.textContent = text;
    }
    if (widgetSummaryDot) {
      widgetSummaryDot.className =
        tone === 'sage'
          ? 'w-2 h-2 rounded-full bg-sage'
          : tone === 'amber'
            ? 'w-2 h-2 rounded-full bg-amber-500'
            : 'w-2 h-2 rounded-full bg-terracotta';
    }
  }

  function renderWidget1Categories() {
    if (!w1CatRow) return;
    const cats = W1_CATEGORIES[w1Type] || [];
    w1CatRow.innerHTML = cats
      .map(
        (c) => `
          <button
            type="button"
            data-wcat="${c.name}"
            aria-label="${catLabel(c.name)}"
            title="${catLabel(c.name)}"
            style="background-color: ${c.bg};"
            class="w1-cat-btn rounded-[9px] border border-[#1B1A18]/75 py-1.5 flex items-center justify-center text-white transition cursor-pointer"
          ><span class="material-icons-round text-[18px]" aria-hidden="true">${c.icon}</span></button>`
      )
      .join('');

    w1CatBtns = Array.from(w1CatRow.querySelectorAll('.w1-cat-btn'));
    w1CatBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        markUserInteracted();
        w1Cat = btn.dataset.wcat;
        renderWidget1();
        const valPrefix = w1Value !== null ? fmtWholeAmount(w1Value) : tr('w.selectVal', 'selecione um valor');
        updateSummary(
          tr('w.summaryCat', `1º widget: ${typeLabel(w1Type)} (${valPrefix}) em ${catLabel(w1Cat)}`, {
            type: typeLabel(w1Type),
            val: valPrefix,
            cat: catLabel(w1Cat),
          }),
          w1Type === 'Ganho' ? 'sage' : 'terracotta'
        );
      });
    });
  }

  function renderWidget1() {
    if (w1TypeBtn) {
      w1TypeBtn.textContent = typeLabel(w1Type).toUpperCase();
      w1TypeBtn.className =
        w1Type === 'Ganho'
          ? 'shrink-0 rounded-[9px] bg-[#128554] border border-[#0B5435]/70 text-white text-[9.5px] font-extrabold tracking-wide px-2.5 py-2 transition cursor-pointer active:scale-95'
          : 'shrink-0 rounded-[9px] bg-[#9B3525] border border-[#5A1E15]/70 text-white text-[9.5px] font-extrabold tracking-wide px-2.5 py-2 transition cursor-pointer active:scale-95';
    }

    w1ValBtns.forEach((btn) => {
      const selected = Number(btn.dataset.wval) === w1Value;
      btn.className = selected
        ? 'w1-val-btn whitespace-nowrap rounded-[9px] bg-[#1B1A18] border border-[#1B1A18] py-1.5 text-[9.5px] font-extrabold text-[#F5F2EB] shadow-sm transition cursor-pointer'
        : 'w1-val-btn whitespace-nowrap rounded-[9px] bg-[#ECE7DC] border border-[#2A2825]/70 py-1.5 text-[9.5px] font-extrabold text-[#1B1A18] transition cursor-pointer';
    });

    w1CatBtns.forEach((btn) => {
      const selected = btn.dataset.wcat === w1Cat;
      btn.classList.toggle('ring-2', selected);
      btn.classList.toggle('ring-[#1B1A18]', selected);
      btn.classList.toggle('ring-offset-1', selected);
      btn.classList.toggle('ring-offset-[#DDD8CE]', selected);
      btn.classList.toggle('scale-[1.03]', selected);
    });

    const isReady = w1Value !== null && w1Cat !== null;
    if (w1RegisterBtn) {
      w1RegisterBtn.className = isReady
        ? 'flex-1 rounded-[9px] bg-[#F5F1E8] border border-[#2A2825]/80 text-[#1B1A18] text-[9.5px] font-extrabold tracking-[0.06em] py-2 shadow-sm transition cursor-pointer active:scale-[0.98]'
        : 'flex-1 rounded-[9px] bg-[#ECE7DC] border border-[#9E998F] text-[#5B5852] text-[9.5px] font-extrabold tracking-[0.06em] py-2 transition cursor-pointer active:scale-[0.98]';
    }

    if (w1AlertBadge && w1AlertCountEl) {
      w1AlertCountEl.textContent = String(w1AlertCount);
      if (w1AlertCount > 0) {
        w1AlertBadge.classList.remove('hidden');
        w1AlertBadge.classList.add('inline-flex');
      } else {
        w1AlertBadge.classList.add('hidden');
        w1AlertBadge.classList.remove('inline-flex');
      }
    }
  }

  function renderWidget2() {
    w2TypeBtns.forEach((btn) => {
      const active = btn.dataset.w2type === w2Type;
      if (!active) {
        btn.className =
          'w2-type-btn rounded-[10px] py-2.5 text-[10.5px] font-extrabold tracking-wider border border-[#2A2825]/60 bg-[#ECE7DC] text-[#5E5B55] transition cursor-pointer';
      } else if (w2Type === 'Ganho') {
        btn.className =
          'w2-type-btn rounded-[10px] py-2.5 text-[10.5px] font-extrabold tracking-wider border border-[#0B5435]/70 bg-[#128554] text-white shadow-sm transition cursor-pointer';
      } else {
        btn.className =
          'w2-type-btn rounded-[10px] py-2.5 text-[10.5px] font-extrabold tracking-wider border border-[#5A1E15]/70 bg-[#9B3525] text-white shadow-sm transition cursor-pointer';
      }
    });

    if (!w2CatGrid) return;
    const cats = W2_CATEGORIES[w2Type] || [];
    w2CatGrid.innerHTML = cats
      .map(
        (c) => `
          <button
            type="button"
            data-w2cat="${c.name}"
            aria-label="${catLabel(c.name)}"
            title="${catLabel(c.name)}"
            style="background-color: ${c.bg};"
            class="w2-cat-btn rounded-[10px] border border-[#1B1A18]/75 h-12 flex items-center justify-center text-white shadow-sm hover:scale-[1.04] active:scale-95 transition cursor-pointer"
          ><span class="material-icons-round text-[20px]" aria-hidden="true">${c.icon}</span></button>`
      )
      .join('');

    w2CatGrid.querySelectorAll('.w2-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        markUserInteracted();
        openQuickCapture(w2Type, btn.dataset.w2cat);
      });
    });
  }

  function getQcCategories(type) {
    return type === 'Ganho' ? QC_GANHO_CATEGORIES : W2_CATEGORIES.Gasto;
  }

  function renderQuickCapture() {
    const isGasto = qcType === 'Gasto';

    if (qcTypeBadge) {
      qcTypeBadge.textContent = typeLabel(qcType);
      qcTypeBadge.className = isGasto
        ? 'shrink-0 rounded-[7px] border px-2 py-0.5 text-[9px] font-bold transition cursor-pointer bg-[#DFC4BE] border-[#9B3525] text-[#9B3525]'
        : 'shrink-0 rounded-[7px] border px-2 py-0.5 text-[9px] font-bold transition cursor-pointer bg-[#B8DEC9] border-[#148456] text-[#148456]';
    }

    if (qcValFloatingLabel) {
      qcValFloatingLabel.classList.toggle('hidden', !isGasto && qcCents === 0);
    }
    if (qcValBox) {
      qcValBox.className = isGasto
        ? 'mx-3.5 mt-2.5 relative rounded-xl bg-white border border-[#18181B]/35 px-3 py-2.5'
        : 'mx-3.5 mt-2.5 relative rounded-xl bg-white border border-[#18181B]/25 px-3 py-2.5';
    }

    if (qcValDisplay) {
      const formatted = formatCentsPtBr(qcCents);
      const caretHtml =
        '<span id="qc-caret" class="inline-block w-[1.5px] h-4 bg-[#A83223] mx-[1px] align-middle"></span>';
      if (!isGasto && qcCents === 0) {
        qcValDisplay.className =
          'text-[14px] font-medium text-[#6E6A63] flex items-center min-h-[22px]';
        qcValDisplay.textContent = tr('w.valLabel', 'Valor (R$)');
      } else {
        qcValDisplay.className =
          'text-[15px] font-bold text-[#5E5B55] flex items-center min-h-[22px] tabular-nums';
        const curPrefix = tr('w.currencyPrefix', 'R$');
        qcValDisplay.innerHTML = `<span class="mr-0.5">${curPrefix}</span>${caretHtml}<span class="text-[#18181B] font-semibold">${formatted}</span>`;
      }
    }

    if (qcNextBar) {
      qcNextBar.classList.toggle('hidden', !isGasto);
      qcNextBar.classList.toggle('flex', isGasto);
    }

    if (qcCatChips) {
      const cats = getQcCategories(qcType);
      qcCatChips.innerHTML = cats
        .map((c) => {
          const active = c.name === qcCat;
          const iconEl = `<span class="material-icons-round text-[12px]" aria-hidden="true">${c.icon}</span>`;
          if (active && isGasto) {
            return `
              <button
                type="button"
                data-qccat="${c.name}"
                style="background-color: ${c.bg}; border-color: ${c.bg};"
                class="qc-cat-chip shrink-0 rounded-lg border px-2 py-1 flex items-center gap-1.5 text-[9.5px] font-bold text-white shadow-sm cursor-pointer"
              >
                <span class="w-4 h-4 rounded flex items-center justify-center bg-white/20 text-white">${iconEl}</span>
                <span>${catLabel(c.name)}</span>
              </button>`;
          }
          const activeBorder = active ? 'border-[#18181B] ring-1 ring-[#18181B]/30' : 'border-[#18181B]/20';
          return `
            <button
              type="button"
              data-qccat="${c.name}"
              class="qc-cat-chip shrink-0 rounded-lg bg-[#ECE7DC] border ${activeBorder} px-2 py-1 flex items-center gap-1.5 text-[9.5px] font-bold text-[#18181B] cursor-pointer"
            >
              <span class="w-4 h-4 rounded flex items-center justify-center text-white" style="background-color: ${c.chipBg};">${iconEl}</span>
              <span>${catLabel(c.name)}</span>
            </button>`;
        })
        .join('');

      qcCatChips.querySelectorAll('.qc-cat-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          markUserInteracted();
          qcCat = chip.dataset.qccat;
          renderQuickCapture();
        });
      });
    }
  }

  function openQuickCapture(type, catName) {
    qcOpen = true;
    qcType = type === 'Gasto' ? 'Gasto' : 'Ganho';
    const cats = getQcCategories(qcType);
    qcCat = catName || (cats[0] ? cats[0].name : '');
    qcCents = 0;
    if (qcNameInput) qcNameInput.value = '';

    renderQuickCapture();
    if (qcOverlay) {
      qcOverlay.classList.add('is-open');
      qcOverlay.setAttribute('aria-hidden', 'false');
    }
    updateSummary(
      tr('w.summaryQcOpen', `Captura Rápida aberta: ${typeLabel(qcType)} • ${catLabel(qcCat)}`, {
        type: typeLabel(qcType),
        cat: catLabel(qcCat),
      }),
      qcType === 'Ganho' ? 'sage' : 'terracotta'
    );
  }

  function closeQuickCapture() {
    qcOpen = false;
    if (qcOverlay) {
      qcOverlay.classList.remove('is-open');
      qcOverlay.setAttribute('aria-hidden', 'true');
    }
  }

  function init() {
    widgetSummaryDot = document.getElementById('widget-summary-dot');
    widgetSummaryText = document.getElementById('widget-summary-text');
    w1TypeBtn = document.getElementById('w1-type-btn');
    w1RegisterBtn = document.getElementById('btn-widget-register');
    w1AlertBadge = document.getElementById('w1-alert-badge');
    w1AlertCountEl = document.getElementById('w1-alert-count');
    w1ValRow = document.getElementById('w1-val-row');
    w1CatRow = document.getElementById('w1-cat-row');
    w1ValBtns = Array.from(document.querySelectorAll('.w1-val-btn'));
    w1CatBtns = Array.from(document.querySelectorAll('.w1-cat-btn'));

    w2TypeBtns = Array.from(document.querySelectorAll('.w2-type-btn'));
    w2CatGrid = document.getElementById('w2-cat-grid');

    qcOverlay = document.getElementById('widget-quick-capture');
    qcTypeBadge = document.getElementById('qc-type-badge');
    qcValBox = document.getElementById('qc-val-box');
    qcValFloatingLabel = document.getElementById('qc-val-floating-label');
    qcValDisplay = document.getElementById('qc-val-display');
    qcCatChips = document.getElementById('qc-cat-chips');
    qcNameInput = document.getElementById('qc-name-input');
    qcNextBar = document.getElementById('qc-next-bar');

    w1TypeBtn?.addEventListener('click', () => {
      markUserInteracted();
      w1Type = w1Type === 'Gasto' ? 'Ganho' : 'Gasto';
      w1Cat = null;
      renderWidget1Categories();
      renderWidget1();
      updateSummary(
        tr('w.summaryType', `1º widget: modo ${typeLabel(w1Type)} selecionado`, {
          type: typeLabel(w1Type),
        }),
        w1Type === 'Ganho' ? 'sage' : 'terracotta'
      );
    });

    w1ValBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        markUserInteracted();
        w1Value = Number(btn.dataset.wval);
        renderWidget1();
        const catSuffix = w1Cat ? ` — ${catLabel(w1Cat)}` : tr('w.chooseCat', ' — escolha uma categoria');
        updateSummary(
          tr('w.summaryVal', `1º widget: ${typeLabel(w1Type)} de ${fmtWholeAmount(w1Value)}${catSuffix}`, {
            type: typeLabel(w1Type),
            val: fmtWholeAmount(w1Value),
            suffix: catSuffix,
          }),
          w1Type === 'Ganho' ? 'sage' : 'terracotta'
        );
      });
    });

    w1RegisterBtn?.addEventListener('click', () => {
      markUserInteracted();
      if (w1Value === null || w1Cat === null) {
        if (w1Value === null) triggerAnim(w1ValRow, 'w1-nudge');
        if (w1Cat === null) triggerAnim(w1CatRow, 'w1-nudge');
        showToast(tr('toast.widgetSelectBoth', 'Selecione um valor e uma categoria para registrar'));
        return;
      }

      const registeredType = w1Type;
      const registeredValue = w1Value;
      const registeredCat = w1Cat;

      w1AlertCount += 1;
      w1Value = null;
      w1Cat = null;
      renderWidget1();
      triggerAnim(w1AlertBadge, 'is-popping');

      showToast(
        tr('toast.widgetRegistered', `${typeLabel(registeredType)} de ${fmtWholeAmount(registeredValue)} em ${catLabel(registeredCat)} registrado! (${w1AlertCount})`, {
          type: typeLabel(registeredType),
          val: fmtWholeAmount(registeredValue),
          cat: catLabel(registeredCat),
          count: w1AlertCount,
        })
      );
      updateSummary(
        tr('w.summaryReg', `Registrado: ${typeLabel(registeredType)} de ${fmtWholeAmount(registeredValue)} em ${catLabel(registeredCat)} • Alertas: ${w1AlertCount}`, {
          type: typeLabel(registeredType),
          val: fmtWholeAmount(registeredValue),
          cat: catLabel(registeredCat),
          count: w1AlertCount,
        }),
        'amber'
      );
    });

    w1AlertBadge?.addEventListener('click', () => {
      markUserInteracted();
      showToast(
        w1AlertCount === 1
          ? tr('toast.widgetAlertOne', '1 registro salvo pelo widget')
          : tr('toast.widgetAlertMany', `${w1AlertCount} registros salvos pelo widget`, {
              count: w1AlertCount,
            })
      );
    });

    w2TypeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        markUserInteracted();
        w2Type = btn.dataset.w2type === 'Gasto' ? 'Gasto' : 'Ganho';
        renderWidget2();
        updateSummary(
          tr('w.summaryW2', `2º widget em ${typeLabel(w2Type)} — toque em um ícone para abrir a Captura Rápida`, {
            type: typeLabel(w2Type),
          }),
          w2Type === 'Ganho' ? 'sage' : 'terracotta'
        );
      });
    });

    document.getElementById('qc-backdrop-close')?.addEventListener('click', () => {
      markUserInteracted();
      closeQuickCapture();
    });
    document.getElementById('qc-handle-close')?.addEventListener('click', () => {
      markUserInteracted();
      closeQuickCapture();
    });

    qcTypeBadge?.addEventListener('click', () => {
      markUserInteracted();
      qcType = qcType === 'Ganho' ? 'Gasto' : 'Ganho';
      const cats = getQcCategories(qcType);
      qcCat = cats[0] ? cats[0].name : '';
      renderQuickCapture();
    });

    document.querySelectorAll('.qc-key').forEach((keyBtn) => {
      keyBtn.addEventListener('click', () => {
        markUserInteracted();
        const key = keyBtn.dataset.key;
        if (key === 'back') {
          qcCents = Math.floor(qcCents / 10);
        } else {
          const digit = Number(key);
          if (!Number.isNaN(digit)) {
            const next = qcCents * 10 + digit;
            if (next <= 99999999) {
              qcCents = next;
            }
          }
        }
        renderQuickCapture();
      });
    });

    document.getElementById('qc-next-btn')?.addEventListener('click', () => {
      markUserInteracted();
      qcNameInput?.focus();
    });

    document.getElementById('qc-save-btn')?.addEventListener('click', () => {
      markUserInteracted();
      const prefix = tr('w.currencyPrefix', 'R$');
      const zero = App.i18n && App.i18n.isEn() ? '$0.00' : 'R$ 0,00';
      const amount = qcCents > 0 ? `${prefix}${App.i18n && App.i18n.isEn() ? '' : ' '}${formatCentsPtBr(qcCents)}` : zero;
      const label = qcNameInput?.value.trim() ? ` (${qcNameInput.value.trim()})` : '';
      showToast(
        tr('toast.qcSaved', `Rascunho de ${typeLabel(qcType)} salvo: ${amount} em ${catLabel(qcCat)}${label}`, {
          type: typeLabel(qcType),
          val: amount,
          cat: catLabel(qcCat),
          label,
        })
      );
      updateSummary(
        tr('w.summaryQcSaved', `Rascunho salvo: ${typeLabel(qcType)} de ${amount} em ${catLabel(qcCat)}`, {
          type: typeLabel(qcType),
          val: amount,
          cat: catLabel(qcCat),
        }),
        qcType === 'Ganho' ? 'sage' : 'terracotta'
      );
      closeQuickCapture();
    });

    document.getElementById('qc-complete-btn')?.addEventListener('click', () => {
      markUserInteracted();
      showToast(tr('toast.qcOpening', 'Abrindo lançamento completo...'));
      closeQuickCapture();
    });

    const secWidgets = document.getElementById('sec-widgets');
    if (secWidgets) {
      const widgetObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (!userInteracted && !prefersReducedMotion && !demoAutoPlayed) {
                demoAutoPlayed = true;
                demoTimers.push(
                  setTimeout(() => {
                    if (userInteracted) return;
                    w2Type = 'Gasto';
                    renderWidget2();
                    const gastoBtn = document.querySelector('.w2-type-btn[data-w2type="Gasto"]');
                    triggerTapPulse(gastoBtn);
                  }, 1250)
                );
                demoTimers.push(
                  setTimeout(() => {
                    if (userInteracted) return;
                    const foodBtn = document.querySelector('.w2-cat-btn[data-w2cat="Alimentação"]');
                    triggerTapPulse(foodBtn);
                  }, 2400)
                );
                demoTimers.push(
                  setTimeout(() => {
                    if (userInteracted) return;
                    openQuickCapture('Gasto', 'Alimentação');
                  }, 2750)
                );
              }
            } else if (entry.boundingClientRect.top > window.innerHeight * 1.05) {
              clearDemoTimers();
              if (!userInteracted) {
                demoAutoPlayed = false;
                closeQuickCapture();
                w2Type = 'Ganho';
                renderWidget2();
              }
            }
          });
        },
        { threshold: 0.28 }
      );
      widgetObserver.observe(secWidgets);
    }

    App.i18n?.onChange(() => {
      renderWidget1Categories();
      renderWidget1();
      renderWidget2();
      if (qcOpen) renderQuickCapture();
    });

    renderWidget1Categories();
    renderWidget1();
    renderWidget2();
  }

  App.widgets = {
    init,
  };
})(window.ResumoApp);
