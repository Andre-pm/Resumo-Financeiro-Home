(function (App) {
  const { clamp, fmtBRL, prefersReducedMotion } = App;

  const foodLimit = 950;
  const homeLimit = 1000;
  let foodSpent = 450;
  let homeSpent = 460;
  let categoriesRevealed = false;
  let userInteracted = false;
  let demoAutoPlayed = false;
  let catTimer = null;
  let demoTimers = [];

  function clearDemoTimers() {
    clearTimeout(catTimer);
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

  function renderCategoriesUI() {
    const foodPctBudget = clamp(Math.round((foodSpent / foodLimit) * 100), 0, 100);
    const homePctBudget = clamp(Math.round((homeSpent / homeLimit) * 100), 0, 100);
    const total = foodSpent + homeSpent;
    const foodShare = Math.round((foodSpent / Math.max(1, total)) * 100);
    const homeShare = 100 - foodShare;

    const bf = document.getElementById('bar-food');
    const bh = document.getElementById('bar-home');
    if (bf) bf.style.width = `${foodPctBudget}%`;
    if (bh) bh.style.width = `${homePctBudget}%`;

    const tfv = document.getElementById('text-food-val');
    const tfp = document.getElementById('text-food-pct');
    const thv = document.getElementById('text-home-val');
    const thp = document.getElementById('text-home-pct');
    const ttot = document.getElementById('text-cat-total');
    if (tfv) {
      tfv.textContent = App.i18n
        ? App.i18n.t('cat.spentFmt', { spent: fmtBRL(foodSpent), limit: fmtBRL(foodLimit) })
        : `Gasto: ${fmtBRL(foodSpent)} / ${fmtBRL(foodLimit)}`;
    }
    if (tfp) {
      tfp.textContent = App.i18n
        ? App.i18n.t('cat.usedPct', { pct: foodPctBudget })
        : `${foodPctBudget}% usado`;
    }
    if (thv) {
      thv.textContent = App.i18n
        ? App.i18n.t('cat.spentFmt', { spent: fmtBRL(homeSpent), limit: fmtBRL(homeLimit) })
        : `Gasto: ${fmtBRL(homeSpent)} / ${fmtBRL(homeLimit)}`;
    }
    if (thp) {
      thp.textContent = App.i18n
        ? App.i18n.t('cat.usedPct', { pct: homePctBudget })
        : `${homePctBudget}% usado`;
    }
    if (ttot) {
      ttot.textContent = App.i18n
        ? App.i18n.t('cat.totalFmt', { total: fmtBRL(total) })
        : `Total: ${fmtBRL(total)}`;
    }

    const df = document.getElementById('donut-food');
    const dh = document.getElementById('donut-home');
    df?.setAttribute('stroke-dasharray', `${foodShare} 100`);
    dh?.setAttribute('stroke-dasharray', `${homeShare} 100`);
    dh?.setAttribute('stroke-dashoffset', `${-foodShare}`);

    const dfp = document.getElementById('donut-food-pct');
    const dhp = document.getElementById('donut-home-pct');
    if (dfp) dfp.textContent = `${foodShare}%`;
    if (dhp) dhp.textContent = `${homeShare}%`;
  }

  function resetCategoryVisuals() {
    const bf = document.getElementById('bar-food');
    const bh = document.getElementById('bar-home');
    const df = document.getElementById('donut-food');
    const dh = document.getElementById('donut-home');
    if (bf) bf.style.width = '0%';
    if (bh) bh.style.width = '0%';
    df?.setAttribute('stroke-dasharray', '0 100');
    dh?.setAttribute('stroke-dasharray', '0 100');
    dh?.setAttribute('stroke-dashoffset', '0');
  }

  function init() {
    const btnAddFood = document.getElementById('btn-add-food');
    const btnAddHome = document.getElementById('btn-add-home');

    btnAddFood?.addEventListener('click', () => {
      cancelDemo();
      foodSpent = Math.min(foodLimit, foodSpent + 50);
      renderCategoriesUI();
    });
    btnAddHome?.addEventListener('click', () => {
      cancelDemo();
      homeSpent = Math.min(homeLimit, homeSpent + 50);
      renderCategoriesUI();
    });
    document.getElementById('btn-reset-categories')?.addEventListener('click', () => {
      cancelDemo();
      foodSpent = 450;
      homeSpent = 460;
      renderCategoriesUI();
    });

    const secCategorias = document.getElementById('sec-categorias');
    if (secCategorias) {
      const catObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              categoriesRevealed = true;
              clearTimeout(catTimer);
              catTimer = setTimeout(() => renderCategoriesUI(), 240);

              if (!userInteracted && !prefersReducedMotion && !demoAutoPlayed) {
                demoAutoPlayed = true;
                demoTimers.push(
                  setTimeout(() => {
                    if (userInteracted) return;
                    foodSpent = Math.min(foodLimit, foodSpent + 50);
                    renderCategoriesUI();
                    triggerTapPulse(btnAddFood);
                  }, 1200)
                );
                demoTimers.push(
                  setTimeout(() => {
                    if (userInteracted) return;
                    foodSpent = Math.min(foodLimit, foodSpent + 50);
                    renderCategoriesUI();
                    triggerTapPulse(btnAddFood);
                  }, 2300)
                );
                demoTimers.push(
                  setTimeout(() => {
                    if (userInteracted) return;
                    homeSpent = Math.min(homeLimit, homeSpent + 50);
                    renderCategoriesUI();
                    triggerTapPulse(btnAddHome);
                  }, 3450)
                );
              }
            } else if (entry.boundingClientRect.top > window.innerHeight * 1.05) {
              categoriesRevealed = false;
              clearDemoTimers();
              resetCategoryVisuals();
              if (!userInteracted) {
                demoAutoPlayed = false;
                foodSpent = 450;
                homeSpent = 460;
              }
            }
          });
        },
        { threshold: 0.25 }
      );
      catObserver.observe(secCategorias);
    }

    App.i18n?.onChange(() => renderCategoriesUI());
    renderCategoriesUI();
    if (!categoriesRevealed && !prefersReducedMotion) {
      resetCategoryVisuals();
    }
  }

  App.categories = {
    init,
  };
})(window.ResumoApp);
