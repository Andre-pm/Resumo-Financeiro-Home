(function (App) {
  const { easeOutCubic, fmtBRL, prefersReducedMotion, showToast } = App;

  const MONTH_NAMES_PT = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];

  let isPhoneDark = false;
  let isPrivate = false;
  let userToggledTheme = false;
  let userInteractedMonth = false;
  let dashThemeAutoPlayed = false;
  let dashMonthAutoPlayed = false;
  let themeDemoTimers = [];
  let monthDemoTimers = [];
  let themeTransitionTimer = null;
  let dashAnimFrame = null;

  let dashMonths = [];
  let dashMonthIdx = 0;
  let displayedValues = {
    total: 0,
    income: 0,
    expenses: 0,
    prevBalance: 0,
  };

  let themedPhones = [];
  let dashPhoneScreen = null;
  let dashThemeRipple = null;
  let dashCatBar = null;
  let btnToggleTheme = null;
  let btnPhoneThemeQuick = null;
  let themeToggleIcon = null;
  let themeToggleLabel = null;
  let btnPhoneEye = null;
  let phoneEyeIcon = null;

  let dashMonthLabel = null;
  let btnMonthPrev = null;
  let btnMonthNext = null;
  let dashFloatingTotal = null;
  let dashTotalVal = null;
  let dashIncomeVal = null;
  let dashExpenseVal = null;
  let dashPrevBalancePill = null;
  let dashPrevBalanceVal = null;
  let dashCatEmoji = null;
  let dashCatName = null;
  let dashCatSpent = null;
  let dashCatPct = null;
  let pendingCountEl = null;
  let billItems = [];

  function buildDashMonths() {
    const now = new Date();
    const baseYear = now.getFullYear();
    const baseMonth = now.getMonth();

    const templates = [
      {
        offset: -2,
        income: 5400,
        expenses: 3250,
        cat: { emoji: 'restaurant', color: '#1791A4', name: 'Alimentação', spent: 420, limit: 1500, pct: 28 },
        bills: [
          { title: 'Aluguel', catIcon: 'home', catLabel: 'Moradia', catClass: 'app-chip text-[8px] font-bold px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5', due: 'Pago dia 10', dueClass: 'app-chip app-green text-[8px] font-bold px-1.5 py-0.5 rounded-full', paid: true },
          { title: 'Energia', catIcon: 'home', catLabel: 'Casa', catClass: 'app-chip app-green text-[8px] font-bold px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5', due: 'Pago dia 15', dueClass: 'app-chip app-green text-[8px] font-bold px-1.5 py-0.5 rounded-full', paid: true },
        ],
      },
      {
        offset: -1,
        income: 6100,
        expenses: 3450,
        cat: { emoji: 'directions_car', color: '#FF8A5C', name: 'Transporte', spent: 540, limit: 1200, pct: 45 },
        bills: [
          { title: 'Aluguel', catIcon: 'home', catLabel: 'Moradia', catClass: 'app-chip text-[8px] font-bold px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5', due: 'Pago dia 10', dueClass: 'app-chip app-green text-[8px] font-bold px-1.5 py-0.5 rounded-full', paid: true },
          { title: 'Internet', catIcon: 'home', catLabel: 'Casa', catClass: 'app-chip app-green text-[8px] font-bold px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5', due: 'Pago dia 12', dueClass: 'app-chip app-green text-[8px] font-bold px-1.5 py-0.5 rounded-full', paid: true },
        ],
      },
      {
        offset: 0,
        income: 6800,
        expenses: 3120,
        cat: { emoji: 'celebration', color: '#FF5C9A', name: 'Lazer/Entretenimento', spent: 484.7, limit: 1500, pct: 32 },
        bills: [
          { title: 'Aluguel', catIcon: 'home', catLabel: 'Moradia', catClass: 'app-chip text-[8px] font-bold px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5', due: 'Hoje', dueClass: 'app-chip app-accent-link text-[8px] font-bold px-1.5 py-0.5 rounded-full', paid: false },
          { title: 'Internet', catIcon: 'home', catLabel: 'Casa', catClass: 'app-chip app-green text-[8px] font-bold px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5', due: 'Em 2 dias', dueClass: 'app-chip app-muted text-[8px] font-bold px-1.5 py-0.5 rounded-full', paid: false },
        ],
      },
      {
        offset: 1,
        income: 7250,
        expenses: 3600,
        cat: { emoji: 'receipt_long', color: '#2C7D6A', name: 'Impostos/Taxas', spent: 810, limit: 1500, pct: 54 },
        bills: [
          { title: 'Aluguel', catIcon: 'home', catLabel: 'Moradia', catClass: 'app-chip text-[8px] font-bold px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5', due: 'Dia 10', dueClass: 'app-chip app-muted text-[8px] font-bold px-1.5 py-0.5 rounded-full', paid: false },
          { title: 'Seguro Auto', catIcon: 'directions_car', catLabel: 'Transporte', catClass: 'app-chip text-[8px] font-bold px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5', due: 'Dia 18', dueClass: 'app-chip app-muted text-[8px] font-bold px-1.5 py-0.5 rounded-full', paid: false },
        ],
      },
      {
        offset: 2,
        income: 7900,
        expenses: 3380,
        cat: { emoji: 'favorite', color: '#16724D', name: 'Saúde e Bem-estar', spent: 760, limit: 2000, pct: 38 },
        bills: [
          { title: 'Aluguel', catIcon: 'home', catLabel: 'Moradia', catClass: 'app-chip text-[8px] font-bold px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5', due: 'Dia 10', dueClass: 'app-chip app-muted text-[8px] font-bold px-1.5 py-0.5 rounded-full', paid: false },
          { title: 'Academia', catIcon: 'favorite', catLabel: 'Saúde', catClass: 'app-chip text-[8px] font-bold px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5', due: 'Dia 15', dueClass: 'app-chip app-muted text-[8px] font-bold px-1.5 py-0.5 rounded-full', paid: false },
        ],
      },
    ];

    let runningTotal = 0;
    return templates.map((tpl) => {
      const date = new Date(baseYear, baseMonth + tpl.offset, 1);
      const label = `${MONTH_NAMES_PT[date.getMonth()]} ${date.getFullYear()}`;
      const prevBalance = runningTotal;
      const total = prevBalance + tpl.income - tpl.expenses;
      runningTotal = total;

      return {
        label,
        income: tpl.income,
        expenses: tpl.expenses,
        prevBalance,
        total,
        cat: tpl.cat,
        bills: tpl.bills.map((b) => ({ ...b })),
      };
    });
  }

  function clearThemeDemoTimers() {
    themeDemoTimers.forEach((id) => clearTimeout(id));
    themeDemoTimers = [];
  }

  function clearMonthDemoTimers() {
    monthDemoTimers.forEach((id) => clearTimeout(id));
    monthDemoTimers = [];
  }

  function cancelDashNumberAnim() {
    if (dashAnimFrame !== null) {
      cancelAnimationFrame(dashAnimFrame);
      dashAnimFrame = null;
    }
  }

  function triggerClassAnim(el, className) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  function getMaskedText(orig) {
    if (!orig) return 'R$ ••••';
    if (orig.startsWith('Gasto:')) return 'Gasto: R$ •••• / R$ ••••';
    if (orig.startsWith('+')) return '+ R$ ••••';
    if (orig.startsWith('-')) return '- R$ ••••';
    return 'R$ ••••';
  }

  function formatMoneyEl(el, formattedText) {
    if (!el) return;
    el.dataset.orig = formattedText;
    el.textContent = isPrivate ? getMaskedText(formattedText) : formattedText;
  }

  function updateBillRow(item, bill) {
    if (!item || !bill) return;
    const titleEl = item.querySelector('.bill-title');
    const catEl = item.querySelector('.bill-cat');
    const dueEl = item.querySelector('.bill-due');
    const badgeEl = item.querySelector('.bill-status-badge');

    if (titleEl) titleEl.textContent = bill.title;
    if (catEl) {
      catEl.className = `bill-cat ${bill.catClass}`;
      catEl.innerHTML = `<span class="material-icons-round text-[10px]" aria-hidden="true">${bill.catIcon}</span><span>${bill.catLabel}</span>`;
    }
    if (dueEl) {
      dueEl.textContent = bill.due;
      dueEl.className = `bill-due ${bill.dueClass}`;
    }
    if (badgeEl) {
      badgeEl.textContent = bill.paid ? 'Pago ✓' : 'Pendente';
      badgeEl.className = bill.paid
        ? 'bill-status-badge text-[8.5px] font-extrabold app-green'
        : 'bill-status-badge text-[8.5px] font-extrabold app-accent-link';
    }
  }

  function updatePendingBillsCount(month) {
    if (!pendingCountEl || !month) return;
    const remaining = month.bills.filter((b) => !b.paid).length;
    pendingCountEl.textContent =
      remaining === 0 ? 'Tudo pago ✓' : `${remaining} pendente(s)`;
  }

  function renderMonth(
    newIdx,
    { animate = true, direction = 0, autoTap = false, animateBar = true } = {}
  ) {
    if (!dashMonths.length) return;
    const clampedIdx = Math.max(0, Math.min(dashMonths.length - 1, newIdx));
    dashMonthIdx = clampedIdx;
    const month = dashMonths[clampedIdx];

    cancelDashNumberAnim();

    if (dashMonthLabel) {
      dashMonthLabel.textContent = month.label;
      dashMonthLabel.classList.remove('slide-next', 'slide-prev');
      if (animate && !prefersReducedMotion && direction !== 0) {
        triggerClassAnim(dashMonthLabel, direction > 0 ? 'slide-next' : 'slide-prev');
      }
    }

    if (btnMonthPrev) btnMonthPrev.disabled = clampedIdx === 0;
    if (btnMonthNext) btnMonthNext.disabled = clampedIdx === dashMonths.length - 1;

    if (autoTap && !prefersReducedMotion && direction !== 0) {
      const targetBtn = direction > 0 ? btnMonthNext : btnMonthPrev;
      triggerClassAnim(targetBtn, 'is-auto-tapped');
    }

    const targetTotalStr = fmtBRL(month.total);
    const targetIncomeStr = `+ ${fmtBRL(month.income)}`;
    const targetExpenseStr = `- ${fmtBRL(month.expenses)}`;
    const targetPrevStr = `+ ${fmtBRL(month.prevBalance)}`;

    // Always keep dataset.orig synced with the target month's exact values
    if (dashFloatingTotal) dashFloatingTotal.dataset.orig = targetTotalStr;
    if (dashTotalVal) dashTotalVal.dataset.orig = targetTotalStr;
    if (dashIncomeVal) dashIncomeVal.dataset.orig = targetIncomeStr;
    if (dashExpenseVal) dashExpenseVal.dataset.orig = targetExpenseStr;
    if (dashPrevBalanceVal) dashPrevBalanceVal.dataset.orig = targetPrevStr;

    const targetCatSpentStr = `Gasto: ${fmtBRL(month.cat.spent)} / ${fmtBRL(month.cat.limit)}`;
    if (dashCatEmoji) {
      if (month.cat.color) dashCatEmoji.style.color = month.cat.color;
      dashCatEmoji.textContent = month.cat.emoji;
    }
    if (dashCatName) dashCatName.textContent = month.cat.name;
    formatMoneyEl(dashCatSpent, targetCatSpentStr);
    if (dashCatPct) dashCatPct.textContent = `${month.cat.pct}% usado`;
    if (dashCatBar) {
      dashCatBar.style.width = animateBar ? `${month.cat.pct}%` : '0%';
    }

    billItems.forEach((item, idx) => {
      updateBillRow(item, month.bills[idx]);
    });
    updatePendingBillsCount(month);

    if (animate && !prefersReducedMotion && direction > 0) {
      triggerClassAnim(dashPrevBalancePill, 'is-carrying');
      triggerClassAnim(dashTotalVal, 'is-rising');
    }

    if (!animate || prefersReducedMotion || isPrivate) {
      displayedValues = {
        total: month.total,
        income: month.income,
        expenses: month.expenses,
        prevBalance: month.prevBalance,
      };
      formatMoneyEl(dashFloatingTotal, targetTotalStr);
      formatMoneyEl(dashTotalVal, targetTotalStr);
      formatMoneyEl(dashIncomeVal, targetIncomeStr);
      formatMoneyEl(dashExpenseVal, targetExpenseStr);
      formatMoneyEl(dashPrevBalanceVal, targetPrevStr);
      return;
    }

    const from = { ...displayedValues };
    const to = {
      total: month.total,
      income: month.income,
      expenses: month.expenses,
      prevBalance: month.prevBalance,
    };
    const duration = 600;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeOutCubic(progress);

      const curTotal = from.total + (to.total - from.total) * eased;
      const curIncome = from.income + (to.income - from.income) * eased;
      const curExpenses = from.expenses + (to.expenses - from.expenses) * eased;
      const curPrev = from.prevBalance + (to.prevBalance - from.prevBalance) * eased;

      displayedValues = {
        total: curTotal,
        income: curIncome,
        expenses: curExpenses,
        prevBalance: curPrev,
      };

      if (!isPrivate) {
        if (dashFloatingTotal) dashFloatingTotal.textContent = fmtBRL(curTotal);
        if (dashTotalVal) dashTotalVal.textContent = fmtBRL(curTotal);
        if (dashIncomeVal) dashIncomeVal.textContent = `+ ${fmtBRL(curIncome)}`;
        if (dashExpenseVal) dashExpenseVal.textContent = `- ${fmtBRL(curExpenses)}`;
        if (dashPrevBalanceVal) dashPrevBalanceVal.textContent = `+ ${fmtBRL(curPrev)}`;
      }

      if (progress < 1) {
        dashAnimFrame = requestAnimationFrame(step);
      } else {
        dashAnimFrame = null;
        displayedValues = { ...to };
        formatMoneyEl(dashFloatingTotal, targetTotalStr);
        formatMoneyEl(dashTotalVal, targetTotalStr);
        formatMoneyEl(dashIncomeVal, targetIncomeStr);
        formatMoneyEl(dashExpenseVal, targetExpenseStr);
        formatMoneyEl(dashPrevBalanceVal, targetPrevStr);
      }
    }

    dashAnimFrame = requestAnimationFrame(step);
  }

  function applyPhoneTheme(dark, { animateWave = true, syncAll = true } = {}) {
    isPhoneDark = dark;
    const targets = syncAll ? themedPhones : (dashPhoneScreen ? [dashPhoneScreen] : []);
    targets.forEach((el) => {
      el.classList.toggle('is-dark', dark);
    });

    if (animateWave && !prefersReducedMotion && dashPhoneScreen) {
      if (dashThemeRipple) {
        dashThemeRipple.classList.remove('sweep-to-dark', 'sweep-to-light');
        void dashThemeRipple.offsetWidth;
        dashThemeRipple.classList.add(dark ? 'sweep-to-dark' : 'sweep-to-light');
      }
      dashPhoneScreen.classList.remove('theme-transitioning');
      void dashPhoneScreen.offsetWidth;
      dashPhoneScreen.classList.add('theme-transitioning');
      clearTimeout(themeTransitionTimer);
      themeTransitionTimer = setTimeout(() => {
        dashPhoneScreen.classList.remove('theme-transitioning');
      }, 560);
    }

    if (btnToggleTheme) {
      btnToggleTheme.classList.toggle('is-dark-active', dark);
    }
    if (themeToggleIcon) {
      themeToggleIcon.textContent = dark ? '☾' : '☀';
    }
    if (themeToggleLabel) {
      themeToggleLabel.textContent = dark ? 'Tema Escuro • Ver Claro' : 'Tema Claro • Ver Escuro';
    }
  }

  function handleUserThemeToggle() {
    clearThemeDemoTimers();
    userToggledTheme = true;
    applyPhoneTheme(!isPhoneDark, { animateWave: true, syncAll: true });
  }

  function togglePrivacyValues() {
    isPrivate = !isPrivate;
    if (isPrivate) {
      cancelDashNumberAnim();
    }
    const privacyTargets = Array.from(document.querySelectorAll('.privacy-val'));
    if (dashCatSpent && !privacyTargets.includes(dashCatSpent)) {
      privacyTargets.push(dashCatSpent);
    }
    privacyTargets.forEach((el) => {
      if (isPrivate) {
        if (!el.dataset.orig) el.dataset.orig = el.textContent;
        el.textContent = getMaskedText(el.dataset.orig);
      } else if (el.dataset.orig) {
        el.textContent = el.dataset.orig;
      }
    });
    if (phoneEyeIcon) {
      phoneEyeIcon.textContent = isPrivate ? 'visibility_off' : 'visibility';
    }
    if (btnPhoneEye) {
      btnPhoneEye.setAttribute('aria-label', isPrivate ? 'Mostrar valores' : 'Ocultar valores');
    }
  }

  function init() {
    dashMonths = buildDashMonths();

    themedPhones = Array.from(document.querySelectorAll('.app-themed-phone'));
    dashPhoneScreen = document.getElementById('dash-phone-screen');
    dashThemeRipple = document.getElementById('dash-theme-ripple');
    dashCatBar = document.getElementById('dash-cat-bar');
    btnToggleTheme = document.getElementById('btn-toggle-phone-theme');
    btnPhoneThemeQuick = document.getElementById('btn-phone-theme-quick');
    themeToggleIcon = document.getElementById('theme-toggle-icon');
    themeToggleLabel = document.getElementById('theme-toggle-label');
    btnPhoneEye = document.getElementById('btn-phone-eye');
    phoneEyeIcon = document.getElementById('phone-eye-icon');

    dashMonthLabel = document.getElementById('dash-month-label');
    btnMonthPrev = document.getElementById('btn-month-prev');
    btnMonthNext = document.getElementById('btn-month-next');
    dashFloatingTotal = document.getElementById('dash-floating-total');
    dashTotalVal = document.getElementById('dash-total-val');
    dashIncomeVal = document.getElementById('dash-income-val');
    dashExpenseVal = document.getElementById('dash-expense-val');
    dashPrevBalancePill = document.getElementById('dash-prev-balance-pill');
    dashPrevBalanceVal = document.getElementById('dash-prev-balance-val');
    dashCatEmoji = document.getElementById('dash-cat-emoji');
    dashCatName = document.getElementById('dash-cat-name');
    dashCatSpent = document.getElementById('dash-cat-spent');
    dashCatPct = document.getElementById('dash-cat-pct');
    pendingCountEl = document.getElementById('pending-bills-count');
    billItems = Array.from(document.querySelectorAll('#sec-planilha .bill-item'));

    btnToggleTheme?.addEventListener('click', handleUserThemeToggle);
    btnPhoneThemeQuick?.addEventListener('click', handleUserThemeToggle);

    btnMonthPrev?.addEventListener('click', () => {
      clearMonthDemoTimers();
      userInteractedMonth = true;
      if (dashMonthIdx > 0) {
        renderMonth(dashMonthIdx - 1, { animate: true, direction: -1 });
      }
    });

    btnMonthNext?.addEventListener('click', () => {
      clearMonthDemoTimers();
      userInteractedMonth = true;
      if (dashMonthIdx < dashMonths.length - 1) {
        renderMonth(dashMonthIdx + 1, { animate: true, direction: 1 });
      }
    });

    btnPhoneEye?.addEventListener('click', togglePrivacyValues);

    // Toggle bill paid status on current displayed month
    billItems.forEach((item, fallbackIdx) => {
      item.addEventListener('click', () => {
        const idx = Number.isInteger(Number(item.dataset.billIdx))
          ? Number(item.dataset.billIdx)
          : fallbackIdx;
        const month = dashMonths[dashMonthIdx];
        const bill = month?.bills[idx];
        if (!bill) return;
        bill.paid = !bill.paid;
        updateBillRow(item, bill);
        updatePendingBillsCount(month);
        if (bill.paid) {
          showToast('Conta marcada como paga!');
        }
      });
    });

    applyPhoneTheme(false, { animateWave: false, syncAll: true });
    if (prefersReducedMotion) {
      renderMonth(2, { animate: false, animateBar: true });
    } else {
      renderMonth(0, { animate: false, animateBar: false });
    }

    // Auto-demonstrate Light -> Dark -> Light transition and 5-month carry-over progression on scroll
    const secPlanilha = document.getElementById('sec-planilha');
    if (secPlanilha) {
      const dashObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              monthDemoTimers.push(
                setTimeout(() => {
                  const activeMonth = dashMonths[dashMonthIdx];
                  if (dashCatBar && activeMonth) {
                    dashCatBar.style.width = `${activeMonth.cat.pct}%`;
                  }
                }, 220)
              );

              if (!userInteractedMonth && !prefersReducedMotion && !dashMonthAutoPlayed) {
                dashMonthAutoPlayed = true;
                monthDemoTimers.push(
                  setTimeout(() => {
                    if (!userInteractedMonth) renderMonth(1, { animate: true, direction: 1, autoTap: true });
                  }, 1350)
                );
                monthDemoTimers.push(
                  setTimeout(() => {
                    if (!userInteractedMonth) renderMonth(2, { animate: true, direction: 1, autoTap: true });
                  }, 3100)
                );
                monthDemoTimers.push(
                  setTimeout(() => {
                    if (!userInteractedMonth) renderMonth(3, { animate: true, direction: 1, autoTap: true });
                  }, 4500)
                );
                monthDemoTimers.push(
                  setTimeout(() => {
                    if (!userInteractedMonth) renderMonth(4, { animate: true, direction: 1, autoTap: true });
                  }, 6150)
                );
                monthDemoTimers.push(
                  setTimeout(() => {
                    if (!userInteractedMonth) renderMonth(2, { animate: true, direction: -1, autoTap: false });
                  }, 8100)
                );
              }

              if (!userToggledTheme && !prefersReducedMotion && !dashThemeAutoPlayed) {
                dashThemeAutoPlayed = true;
                themeDemoTimers.push(
                  setTimeout(() => {
                    if (!userToggledTheme) applyPhoneTheme(true, { animateWave: true, syncAll: false });
                  }, 2250)
                );
                themeDemoTimers.push(
                  setTimeout(() => {
                    if (!userToggledTheme) applyPhoneTheme(false, { animateWave: true, syncAll: false });
                  }, 5350)
                );
              }
            } else if (entry.boundingClientRect.top > window.innerHeight * 1.05) {
              clearThemeDemoTimers();
              clearMonthDemoTimers();
              cancelDashNumberAnim();
              if (!userToggledTheme) {
                dashThemeAutoPlayed = false;
                applyPhoneTheme(false, { animateWave: false, syncAll: false });
              }
              if (!userInteractedMonth) {
                dashMonthAutoPlayed = false;
                renderMonth(0, { animate: false, animateBar: false });
              } else if (dashCatBar) {
                dashCatBar.style.width = '0%';
              }
            }
          });
        },
        { threshold: 0.28 }
      );
      dashObserver.observe(secPlanilha);
    }
  }

  App.dashboard = {
    init,
    applyPhoneTheme,
  };
})(window.ResumoApp);
