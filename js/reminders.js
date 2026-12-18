(function (App) {
  const { prefersReducedMotion } = App;

  const MIN_REMINDER_DAYS = 1;
  const MAX_REMINDER_DAYS = 30;
  let reminderDays = 1;
  let reminderTime = '09:00';
  let userInteracted = false;
  let demoAutoPlayed = false;
  let demoTimers = [];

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

  function renderReminderUI() {
    const daysLabel = document.getElementById('reminder-days-label');
    const previewText = document.getElementById('reminder-preview-text');
    const unit = App.i18n
      ? App.i18n.t(reminderDays === 1 ? 'rem.unitSingular' : 'rem.unitPlural')
      : reminderDays === 1
        ? 'dia antes'
        : 'dias antes';
    if (daysLabel) daysLabel.textContent = `${reminderDays} ${unit}`;
    if (previewText) {
      previewText.innerHTML = App.i18n
        ? App.i18n.t('rem.previewHtml', { days: reminderDays, unit, time: reminderTime })
        : `Você será lembrado <strong>${reminderDays} ${unit}</strong> do vencimento de qualquer gasto não pago, às <strong>${reminderTime}</strong>.`;
    }
    document.querySelectorAll('.day-chip').forEach((chip) => {
      const active = Number(chip.dataset.days) === reminderDays;
      chip.className = active
        ? 'day-chip text-[9.5px] font-bold py-1 text-center whitespace-nowrap rounded-full border transition cursor-pointer bg-terracotta text-cream border-terracotta'
        : 'day-chip text-[9.5px] font-bold py-1 text-center whitespace-nowrap rounded-full border transition cursor-pointer bg-white text-obsidian/70 border-obsidian/15';
    });
  }

  function init() {
    const timeInput = document.getElementById('reminder-time-input');
    const btnMinus = document.getElementById('btn-days-minus');
    const btnPlus = document.getElementById('btn-days-plus');

    document.querySelectorAll('.day-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        cancelDemo();
        reminderDays = Number(chip.dataset.days);
        renderReminderUI();
      });
    });
    btnMinus?.addEventListener('click', () => {
      cancelDemo();
      if (reminderDays > MIN_REMINDER_DAYS) reminderDays -= 1;
      renderReminderUI();
    });
    btnPlus?.addEventListener('click', () => {
      cancelDemo();
      if (reminderDays < MAX_REMINDER_DAYS) reminderDays += 1;
      renderReminderUI();
    });
    timeInput?.addEventListener('change', (ev) => {
      cancelDemo();
      reminderTime = ev.target.value || '09:00';
      renderReminderUI();
    });

    const secLembretes = document.getElementById('sec-lembretes');
    if (secLembretes) {
      const remObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (!userInteracted && !prefersReducedMotion && !demoAutoPlayed) {
                demoAutoPlayed = true;
                const steps = [
                  { delay: 900, days: 2, target: () => btnPlus },
                  { delay: 1800, days: 3, target: () => document.querySelector('.day-chip[data-days="3"]') },
                  { delay: 2750, days: 5, target: () => document.querySelector('.day-chip[data-days="5"]') },
                  { delay: 3700, days: 7, target: () => document.querySelector('.day-chip[data-days="7"]') },
                  { delay: 4800, days: 3, target: () => document.querySelector('.day-chip[data-days="3"]') },
                ];
                steps.forEach((step) => {
                  demoTimers.push(
                    setTimeout(() => {
                      if (userInteracted) return;
                      reminderDays = step.days;
                      renderReminderUI();
                      triggerTapPulse(step.target());
                    }, step.delay)
                  );
                });
              }
            } else if (entry.boundingClientRect.top > window.innerHeight * 1.05) {
              clearDemoTimers();
              if (!userInteracted) {
                demoAutoPlayed = false;
                reminderDays = 1;
                renderReminderUI();
              }
            }
          });
        },
        { threshold: 0.28 }
      );
      remObserver.observe(secLembretes);
    }

    App.i18n?.onChange(() => renderReminderUI());
    renderReminderUI();
  }

  App.reminders = {
    init,
  };
})(window.ResumoApp);
