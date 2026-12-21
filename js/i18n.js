(function () {
  const STORAGE_KEY = 'resumo-financeiro-lang';
  const listeners = new Set();
  const origText = new WeakMap();
  const origHtml = new WeakMap();
  const origAttrs = new WeakMap();

  const MONTH_NAMES = {
    'pt-BR': [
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
    ],
    en: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
  };

  const MONTH_SHORT = {
    'pt-BR': ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  };

  // English translations for index.html static elements (PT-BR is preserved from the DOM)
  const EN_DOM = {
    // Document & Meta
    'page.title': 'Financial Summary — Personal Finance & Budgeting App',
    'page.description':
      'Financial Summary is a personal finance iPhone app by André Pereira Martins. Replace your spreadsheets with simple, fast, and 100% private control — no bank links needed.',
    'page.ogDescription':
      'Replace your spreadsheets with simple, fast, and 100% private financial control — right on your iPhone, without connecting your bank accounts.',
    'brand.name': 'Financial Summary',
    'brand.logoAlt': 'Financial Summary logo',

    // Side scroll nav
    'nav.side.aria': 'Benefits progress',
    'nav.side.hero.title': 'Overview',
    'nav.side.hero': 'Home',
    'nav.side.dashboard.title': 'Dashboard & Due Dates',
    'nav.side.dashboard': 'Dashboard',
    'nav.side.reminders.title': 'Reminders',
    'nav.side.reminders': 'Reminders',
    'nav.side.faceid.title': 'Biometrics & Face ID',
    'nav.side.faceid': 'Face ID',
    'nav.side.categories.title': 'Categories',
    'nav.side.categories': 'Categories',
    'nav.side.widgets.title': 'Widgets',
    'nav.side.widgets': 'Widgets',
    'nav.side.evolution.title': 'Progress',
    'nav.side.evolution': 'Progress',
    'nav.side.pdf.title': 'Export PDF',
    'nav.side.pdf': 'PDF',
    'nav.side.bills.title': 'Bills',
    'nav.side.bills': 'Bills',
    'nav.side.summary.title': 'All Benefits',
    'nav.side.summary': 'Summary',

    // Header
    'nav.dashboard': 'Dashboard',
    'nav.reminders': 'Reminders',
    'nav.faceid': 'Face ID',
    'nav.categories': 'Categories',
    'nav.widgets': 'Widgets',
    'nav.evolution': 'Progress',
    'nav.pdf': 'PDF',
    'nav.bills': 'Bills',
    'nav.features': 'Benefits',
    'nav.langAria': 'Language',

    // Hero
    'hero.badge': 'Financial Summary • Personal Finance App',
    'hero.title':
      'Replace your spreadsheets with simple, fast, and <span class="text-terracotta">100% private</span> financial control.',
    'hero.subtitle':
      'Know exactly where your money goes in seconds — right on your iPhone, without connecting your bank accounts.',
    'hero.logoAria': 'Financial Summary logo animation',
    'hero.scrollCue': 'Scroll to explore',
    'hero.appstore.aria': 'Download free on the App Store',
    'hero.appstore.sub': 'Download free on the',
    'appstore.aria': 'Download on the App Store',
    'appstore.sub': 'Download on the',

    // Section 1: Dashboard
    'sec1.badge': '01 • Dashboard &amp; Due Dates',
    'sec1.titlePrefix': 'Get complete clarity on your month in',
    'sec1.titleHighlight': 'a single screen',
    'sec1.lead': 'No more broken formulas and tiny cells on your phone.',
    'sec1.desc':
      'Track your <strong>Positive Balance</strong>, income, expenses, and upcoming bills in a clean interface (light or dark). Need to check the app on the subway or in line? Turn on <strong>discreet mode</strong> in one tap to hide your amounts.',
    'sec1.floatingBalance': 'Positive Balance',
    'sec1.greeting': 'Hi, André',
    'sec1.appSubtitle': 'Monthly Financial Summary',
    'sec1.monthPrevAria': 'Previous month',
    'sec1.monthNextAria': 'Next month',
    'sec1.themeQuickAria': 'Toggle light or dark theme',
    'sec1.themeQuickTitle': 'Toggle Light / Dark theme',
    'sec1.totalMonth': 'MONTHLY TOTAL',
    'sec1.posBadge': 'Positive Balance',
    'sec1.totalIncome': 'Total Income',
    'sec1.totalExpenses': 'Total Expenses',
    'sec1.prevBalance': 'Previous month balance',
    'sec1.catTitle': 'Category Budgets',
    'sec1.manage': 'Manage',
    'sec1.upcomingTitle': 'Upcoming Bills',
    'sec1.newEntry': 'New Entry',
    'tab.home': 'Home',
    'tab.entries': 'Entries',
    'tab.history': 'History',
    'tab.settings': 'Settings',

    // Section 2: Reminders
    'sec2.headerTitle': 'Due Date Reminders',
    'sec2.headerSub': 'Active for all pending expenses',
    'sec2.qTitle': 'How many days before the due date?',
    'sec2.qSub': 'Choose how many days in advance you want to receive the alert.',
    'sec2.minusAria': 'Decrease days',
    'sec2.plusAria': 'Increase days',
    'sec2.timeTitle': 'Notification Time',
    'sec2.timeSub': 'Tap to pick a time',
    'sec2.save': 'Save Settings',
    'sec2.badge': '02 • Smart Reminders',
    'sec2.title': 'Say goodbye to late fees from forgotten bills',
    'sec2.lead': 'Get alerts before the due date, at whatever time works best for you.',
    'sec2.desc':
      'Set reminders from <strong>1 to 30 days before</strong> any bill is due and make sure no payment ever slips through the cracks.',

    // Section 3: Biometrics / Face ID
    'sec3.badge': '03 • Privacy &amp; Security',
    'sec3.title': 'Your financial data belongs only to you',
    'sec3.lead': 'No bank connections, no tracking, and protected by biometrics.',
    'sec3.desc':
      'Financial Summary keeps your information locked with <strong>Face ID</strong> or your device passcode — including inside backup files. Even if someone grabs your unlocked iPhone, your finances stay protected.',
    'sec3.faceIdBoxAria': 'Test Face ID animation',
    'sec3.stageIdle': 'Locked',
    'sec3.lockTitle': 'Financial Summary locked',
    'sec3.lockDesc': 'Use Face ID or your device passcode to unlock.',
    'sec3.unlockBtn': 'Unlock',

    // Section 4: Categories
    'sec4.titlePhone': 'Category Budgets',
    'sec4.subPhone': 'Limits set for this month',
    'sec4.manage': 'Manage',
    'sec4.catFood': 'Food',
    'sec4.catHome': 'Housing',
    'sec4.addFood': '+ $50',
    'sec4.addHome': '+ $50',
    'sec4.analysisTitle': 'Spending Breakdown',
    'sec4.analysisSub': 'Visual distribution for the month',
    'sec4.reset': 'Reset values',
    'sec4.badge': '04 • Limits &amp; Budget',
    'sec4.title': 'Stop blowing your budget without realizing it',
    'sec4.lead': 'Set spending caps and track your consumption in real time.',
    'sec4.desc':
      'Set monthly limits for categories like <strong>Food</strong> or <strong>Leisure</strong>. Visual bars immediately show how much you can still spend before ending the month in the red.',

    // Section 5: Widgets
    'sec5.badge': '05 • iPhone Home Screen (Widgets)',
    'sec5.title': 'Log an expense in under 3 seconds',
    'sec5.lead':
      'The #1 reason people quit tracking finances is the hassle of writing things down. We solved that.',
    'sec5.desc':
      'Add interactive widgets to your iPhone Home Screen. Log quick amounts (<strong>+$10, +$20, +$50, +$100</strong>) with a single tap, without even opening the app.',
    'sec5.w1v10': '+$10',
    'sec5.w1v20': '+$20',
    'sec5.w1v50': '+$50',
    'sec5.w1v100': '+$100',
    'sec5.register': 'LOG',
    'sec5.expenseCaps': 'EXPENSE',
    'sec5.incomeCaps': 'INCOME',
    'sec5.search': 'Search',
    'sec5.pendingAria': 'Pending entries',
    'sec5.qcBackdropAria': 'Close quick capture',
    'sec5.qcHandleAria': 'Collapse quick capture sheet',
    'sec5.qcTitle': 'Quick Capture',
    'sec5.qcSub': 'Save the amount now and finish the details later',
    'sec5.qcValLabel': 'Amount ($)',
    'sec5.qcCatLabel': 'Category',
    'sec5.qcNamePlaceholder': 'Name (optional)',
    'sec5.qcSave': 'Save Draft',
    'sec5.qcComplete': 'Complete full entry now',
    'sec5.qcNext': 'Next',
    'sec5.qcBackAria': 'Delete digit',

    // Section 6: Evolution
    'sec6.kpiSaved': 'Total Savings',
    'sec6.kpiSpent': 'Monthly Spending',
    'sec6.chartTitle': 'Savings Growth',
    'sec6.chartSub': 'Cumulative balance month by month (tap bars)',
    'sec6.sparkTitle': 'Expense Trend',
    'sec6.sparkSub': 'Total expenses month by month',
    'sec6.mNov': 'Nov',
    'sec6.mDec': 'Dec',
    'sec6.mJan': 'Jan',
    'sec6.mFeb': 'Feb',
    'sec6.mMar': 'Mar',
    'sec6.mApr': 'Apr',
    'sec6.badge': '06 • History &amp; Charts',
    'sec6.title': 'Watch your wealth grow month after month',
    'sec6.lead': 'Turn scattered numbers into smart decisions.',
    'sec6.desc':
      'Compare your expense curve and track your <strong>Total Savings</strong> in straightforward charts built so you understand your progress without needing to be an expert.',

    // Section 7: PDF Export
    'sec7.badge': '07 • PDF Reports',
    'sec7.title': 'Share statements or archive everything in one tap',
    'sec7.lead': 'Professional reports ready to send.',
    'sec7.desc':
      'Export <strong>Monthly, Quarterly, or Annual</strong> balance sheets as <strong>PDF</strong> in seconds. Ideal for sending to your accountant, aligning bills with family, or keeping your history offline.',
    'sec7.fileBadgeTitle': 'Instant export',
    'sec7.fileBadgeSub': 'Pick period, year, and month',
    'sec7.sheetTitle': 'Export PDF Report',
    'sec7.sheetSub': 'Select the format and desired period',
    'sec7.periodMonthly': 'Monthly',
    'sec7.periodQuarterly': 'Quarterly',
    'sec7.periodAnnual': 'Annual',
    'sec7.refYear': 'Reference Year',
    'sec7.selectQuarter': 'Select Quarter',
    'sec7.q1Title': '1st Quarter',
    'sec7.q1Range': 'Jan - Mar',
    'sec7.q2Title': '2nd Quarter',
    'sec7.q2Range': 'Apr - Jun',
    'sec7.q3Title': '3rd Quarter',
    'sec7.q3Range': 'Jul - Sep',
    'sec7.q4Title': '4th Quarter',
    'sec7.q4Range': 'Oct - Dec',
    'sec7.annualDesc':
      'Consolidated from January to December, with an annual summary and a detailed monthly breakdown.',
    'sec7.generateBtn': 'Generate PDF Report',

    // Section 8: Credit Card Bills
    'sec8.sheetTitle': 'Card Bills',
    'sec8.sheetSub': 'Set the closing day and color for each card',
    'sec8.cardFormTitle': 'Add Credit Card',
    'sec8.cardPlaceholder': 'Card name',
    'sec8.cardDefaultVal': 'Main Card',
    'sec8.cardColorLabel': 'Card icon color',
    'sec8.closeDayLabel': 'Closing day',
    'sec8.dueDayLabel': 'Due day',
    'sec8.day5': '5th',
    'sec8.day10': '10th',
    'sec8.day15': '15th',
    'sec8.day20': '20th',
    'sec8.day25': '25th',
    'sec8.day12': '12th',
    'sec8.day17': '17th',
    'sec8.day22': '22nd',
    'sec8.day27': '27th',
    'sec8.day2': '2nd',
    'sec8.saveCard': 'Save Card',
    'sec8.badge': '08 • Cards &amp; Bills',
    'sec8.title': 'Master your card bills before they snowball',
    'sec8.lead': 'All your credit cards organized by color and date.',
    'sec8.desc':
      'Save each card’s <strong>closing day</strong> and <strong>due day</strong> so you know the exact best day to buy and avoid surprises at the end of the month.',

    // Section 9: Features Bento + CTA
    'sec9.badge': 'Benefits Overview',
    'sec9.title': 'Every benefit in one place',
    'sec9.subtitle':
      'Everything you need to replace spreadsheets with a lightweight, visual, and 100% private money routine.',
    'sec9.b1Title': 'Clarity on One Screen',
    'sec9.b1Desc': 'Positive Balance, income, expenses, and upcoming bills together — zero broken formulas.',
    'sec9.b2Title': 'Zero Late-Fee Surprises',
    'sec9.b2Desc': 'Alerts 1 to 30 days before due dates, scheduled at the time that works best for you.',
    'sec9.b3Title': 'Complete Privacy',
    'sec9.b3Desc': 'No bank links, no tracking, and locked with Face ID across the app and your backups.',
    'sec9.b4Title': 'Discreet Mode &amp; Themes',
    'sec9.b4Desc': 'Clean light or dark interface plus a one-tap toggle to hide amounts in public.',
    'sec9.b5Title': 'Budgets Under Control',
    'sec9.b5Desc': 'Monthly category caps with visual bars showing right away how much you have left to spend.',
    'sec9.b6Title': 'Expenses Logged in 3s',
    'sec9.b6Desc': 'Interactive Home Screen widgets (+$10, +$20, +$50, +$100) without even opening the app.',
    'sec9.b7Title': 'Growing Savings',
    'sec9.b7Desc': 'Clear Total Savings and expense trend charts built for smarter monthly decisions.',
    'sec9.b8Title': 'PDFs &amp; Card Mastery',
    'sec9.b8Desc': 'Monthly, Quarterly, or Annual PDF statements plus closing and due dates for every card.',
    'sec9.ctaBadge': 'Available for iPhone',
    'sec9.ctaTitle': 'Start organizing your money today',
    'sec9.ctaDesc':
      'Lightweight, intuitive, and built for everyday life on iPhone. Take control of your finances without the hassle.',

    // Footer
    'footer.legalAria': 'Legal documents',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Use',
    'footer.madeBy': 'Made by',
    'footer.backToTop': 'Back to top ↑',
    'toast.default': 'Action completed',
  };

  // Dynamic strings used by JS modules (explicit PT-BR & EN)
  const DYNAMIC = {
    'pt-BR': {
      'toast.appStoreSoon': 'Em breve disponível na App Store!',
      'toast.billPaid': 'Conta marcada como paga!',
      'toast.faceIdOk': 'Face ID confirmado! App e backups desbloqueados.',
      'toast.widgetSelectBoth': 'Selecione um valor e uma categoria para registrar',
      'toast.widgetRegistered': '{type} de {val} em {cat} registrado! ({count})',
      'toast.widgetAlertOne': '1 registro salvo pelo widget',
      'toast.widgetAlertMany': '{count} registros salvos pelo widget',
      'toast.qcSaved': 'Rascunho de {type} salvo: {val} em {cat}{label}',
      'toast.qcOpening': 'Abrindo lançamento completo...',

      'dash.themeDarkLabel': 'Tema Escuro • Ver Claro',
      'dash.themeLightLabel': 'Tema Claro • Ver Escuro',
      'dash.eyeShow': 'Mostrar valores',
      'dash.eyeHide': 'Ocultar valores',
      'dash.paid': 'Pago ✓',
      'dash.pending': 'Pendente',
      'dash.allPaid': 'Tudo pago ✓',
      'dash.pendingOne': '1 pendente',
      'dash.pendingMany': '{count} pendentes',
      'dash.spentFmt': 'Gasto: {spent} / {limit}',
      'dash.usedPct': '{pct}% usado',
      'dash.maskedDefault': 'R$ ••••',
      'dash.maskedSpent': 'Gasto: R$ •••• / R$ ••••',
      'dash.maskedPlus': '+ R$ ••••',
      'dash.maskedMinus': '- R$ ••••',
      'dash.catFood': 'Alimentação',
      'dash.catTransport': 'Transporte',
      'dash.catLeisure': 'Lazer/Entretenimento',
      'dash.catTaxes': 'Impostos/Taxas',
      'dash.catHealth': 'Saúde e Bem-estar',
      'dash.billRent': 'Aluguel',
      'dash.billEnergy': 'Energia',
      'dash.billInternet': 'Internet',
      'dash.billAutoIns': 'Seguro Auto',
      'dash.billGym': 'Academia',
      'dash.catLabelHousing': 'Moradia',
      'dash.catLabelHome': 'Casa',
      'dash.catLabelTransport': 'Transporte',
      'dash.catLabelHealth': 'Saúde',
      'dash.duePaid10': 'Pago dia 10',
      'dash.duePaid12': 'Pago dia 12',
      'dash.duePaid15': 'Pago dia 15',
      'dash.dueToday': 'Hoje',
      'dash.dueIn2Days': 'Em 2 dias',
      'dash.dueDay10': 'Dia 10',
      'dash.dueDay15': 'Dia 15',
      'dash.dueDay18': 'Dia 18',

      'rem.unitSingular': 'dia antes',
      'rem.unitPlural': 'dias antes',
      'rem.previewHtml':
        'Você será lembrado <strong>{days} {unit}</strong> do vencimento de qualquer gasto não pago, às <strong>{time}</strong>.',

      'face.lockedBadge': 'Bloqueado',
      'face.scanningBadge': 'Escaneando rosto...',
      'face.verifiedBadge': 'Face ID verificado ✓',
      'face.lockedTitle': 'Resumo Financeiro bloqueado',
      'face.lockedDesc': 'Use o Face ID ou a senha do dispositivo para desbloquear.',
      'face.scanningTitle': 'Verificando identidade...',
      'face.scanningDesc': 'Mantenha o rosto centralizado na câmera.',
      'face.verifiedTitle': 'Acesso liberado ✓',
      'face.verifiedDesc': 'App e backups criptografados prontos para uso.',
      'face.btnUnlock': 'Desbloquear',
      'face.btnScanning': 'Escaneando Face ID...',
      'face.btnLock': 'Bloquear novamente',

      'cat.totalFmt': 'Total: {total}',
      'cat.spentFmt': 'Gasto: {spent} / {limit}',
      'cat.usedPct': '{pct}% usado',

      'pdf.annualTitle': 'Exercício Completo de {year}',
      'pdf.summaryAnnual': 'Relatório Anual: Exercício Completo de {year}',
      'pdf.summaryQuarterly': 'Relatório Trimestral: {quarter} de {year} ({range})',
      'pdf.summaryMonthly': 'Relatório Mensal: {month} de {year}',
      'pdf.periodMonthly': 'Mensal',
      'pdf.periodQuarterly': 'Trimestral',
      'pdf.periodAnnual': 'Anual',

      'w.typeExpense': 'Gasto',
      'w.typeIncome': 'Ganho',
      'w.valLabel': 'Valor (R$)',
      'w.currencyPrefix': 'R$',
      'w.selectVal': 'selecione um valor',
      'w.chooseCat': ' — escolha uma categoria',
      'w.summaryCat': '1º widget: {type} ({val}) em {cat}',
      'w.summaryType': '1º widget: modo {type} selecionado',
      'w.summaryVal': '1º widget: {type} de {val}{suffix}',
      'w.summaryReg': 'Registrado: {type} de {val} em {cat} • Alertas: {count}',
      'w.summaryW2': '2º widget em {type} — toque em um ícone para abrir a Captura Rápida',
      'w.summaryQcOpen': 'Captura Rápida aberta: {type} • {cat}',
      'w.summaryQcSaved': 'Rascunho salvo: {type} de {val} em {cat}',
      'wcat.occasional': 'Entradas Eventuais',
      'wcat.extra': 'Renda Extra/Variável',
      'wcat.investments': 'Rendimentos/Investimentos',
      'wcat.bonus': 'Benefícios/Bônus',
      'wcat.primary': 'Renda Principal',
      'wcat.housing': 'Moradia',
      'wcat.food': 'Alimentação',
      'wcat.transport': 'Transporte',
      'wcat.leisure': 'Lazer/Entretenimento',
      'wcat.taxes': 'Impostos/Taxas',
    },
    en: {
      'toast.appStoreSoon': 'Coming soon to the App Store!',
      'toast.billPaid': 'Bill marked as paid!',
      'toast.faceIdOk': 'Face ID confirmed! App and backups unlocked.',
      'toast.widgetSelectBoth': 'Select an amount and a category to log',
      'toast.widgetRegistered': '{type} ({val}) logged in {cat}! ({count})',
      'toast.widgetAlertOne': '1 entry saved from the widget',
      'toast.widgetAlertMany': '{count} entries saved from the widget',
      'toast.qcSaved': '{type} draft saved: {val} in {cat}{label}',
      'toast.qcOpening': 'Opening full entry...',

      'dash.themeDarkLabel': 'Dark Theme • Switch to Light',
      'dash.themeLightLabel': 'Light Theme • Switch to Dark',
      'dash.eyeShow': 'Show values',
      'dash.eyeHide': 'Hide values',
      'dash.paid': 'Paid ✓',
      'dash.pending': 'Pending',
      'dash.allPaid': 'All paid ✓',
      'dash.pendingOne': '1 pending',
      'dash.pendingMany': '{count} pending',
      'dash.spentFmt': 'Spent: {spent} / {limit}',
      'dash.usedPct': '{pct}% used',
      'dash.maskedDefault': '$••••',
      'dash.maskedSpent': 'Spent: $•••• / $••••',
      'dash.maskedPlus': '+ $••••',
      'dash.maskedMinus': '- $••••',
      'dash.catFood': 'Food',
      'dash.catTransport': 'Transport',
      'dash.catLeisure': 'Leisure/Entertainment',
      'dash.catTaxes': 'Taxes/Fees',
      'dash.catHealth': 'Health & Wellness',
      'dash.billRent': 'Rent',
      'dash.billEnergy': 'Electricity',
      'dash.billInternet': 'Internet',
      'dash.billAutoIns': 'Auto Insurance',
      'dash.billGym': 'Gym',
      'dash.catLabelHousing': 'Housing',
      'dash.catLabelHome': 'Home',
      'dash.catLabelTransport': 'Transport',
      'dash.catLabelHealth': 'Health',
      'dash.duePaid10': 'Paid · 10th',
      'dash.duePaid12': 'Paid · 12th',
      'dash.duePaid15': 'Paid · 15th',
      'dash.dueToday': 'Today',
      'dash.dueIn2Days': 'In 2 days',
      'dash.dueDay10': 'Due 10th',
      'dash.dueDay15': 'Due 15th',
      'dash.dueDay18': 'Due 18th',

      'rem.unitSingular': 'day before',
      'rem.unitPlural': 'days before',
      'rem.previewHtml':
        'You will be reminded <strong>{days} {unit}</strong> the due date of any unpaid bill, at <strong>{time}</strong>.',

      'face.lockedBadge': 'Locked',
      'face.scanningBadge': 'Scanning face...',
      'face.verifiedBadge': 'Face ID verified ✓',
      'face.lockedTitle': 'Financial Summary locked',
      'face.lockedDesc': 'Use Face ID or your device passcode to unlock.',
      'face.scanningTitle': 'Verifying identity...',
      'face.scanningDesc': 'Keep your face centered in the camera.',
      'face.verifiedTitle': 'Access granted ✓',
      'face.verifiedDesc': 'App and encrypted backups are ready to use.',
      'face.btnUnlock': 'Unlock',
      'face.btnScanning': 'Scanning Face ID...',
      'face.btnLock': 'Lock again',

      'cat.totalFmt': 'Total: {total}',
      'cat.spentFmt': 'Spent: {spent} / {limit}',
      'cat.usedPct': '{pct}% used',

      'pdf.annualTitle': 'Full Year {year}',
      'pdf.summaryAnnual': 'Annual Report: Full Year {year}',
      'pdf.summaryQuarterly': 'Quarterly Report: {quarter} {year} ({range})',
      'pdf.summaryMonthly': 'Monthly Report: {month} {year}',
      'pdf.periodMonthly': 'Monthly',
      'pdf.periodQuarterly': 'Quarterly',
      'pdf.periodAnnual': 'Annual',

      'w.typeExpense': 'Expense',
      'w.typeIncome': 'Income',
      'w.valLabel': 'Amount ($)',
      'w.currencyPrefix': '$',
      'w.selectVal': 'pick an amount',
      'w.chooseCat': ' — choose a category',
      'w.summaryCat': 'Widget 1: {type} ({val}) in {cat}',
      'w.summaryType': 'Widget 1: {type} mode selected',
      'w.summaryVal': 'Widget 1: {type} ({val}){suffix}',
      'w.summaryReg': 'Logged: {type} ({val}) in {cat} • Alerts: {count}',
      'w.summaryW2': 'Widget 2 set to {type} — tap an icon to open Quick Capture',
      'w.summaryQcOpen': 'Quick Capture opened: {type} • {cat}',
      'w.summaryQcSaved': 'Draft saved: {type} ({val}) in {cat}',
      'wcat.occasional': 'Occasional Income',
      'wcat.extra': 'Extra/Variable Income',
      'wcat.investments': 'Returns/Investments',
      'wcat.bonus': 'Benefits/Bonus',
      'wcat.primary': 'Primary Income',
      'wcat.housing': 'Housing',
      'wcat.food': 'Food',
      'wcat.transport': 'Transport',
      'wcat.leisure': 'Leisure/Entertainment',
      'wcat.taxes': 'Taxes/Fees',
    },
  };

  function normalizeLang(raw) {
    if (!raw) return null;
    const s = String(raw).toLowerCase();
    if (s === 'en' || s.startsWith('en-')) return 'en';
    if (s === 'pt' || s === 'pt-br' || s.startsWith('pt-')) return 'pt-BR';
    return null;
  }

  function getQueryLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      return normalizeLang(params.get('lang'));
    } catch (_) {
      return null;
    }
  }

  function getStoredLang() {
    try {
      return normalizeLang(localStorage.getItem(STORAGE_KEY));
    } catch (_) {
      return null;
    }
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {
      // Ignore storage errors
    }
  }

  const queryLangInit = getQueryLang();
  if (queryLangInit) {
    saveLang(queryLangInit);
  }
  let currentLang = queryLangInit || getStoredLang() || 'pt-BR';

  function getLang() {
    return currentLang;
  }

  function isEn() {
    return currentLang === 'en';
  }

  function t(key, params) {
    const dict = DYNAMIC[currentLang] || DYNAMIC['pt-BR'];
    let str = dict[key];
    if (str === undefined) str = DYNAMIC['pt-BR'][key];
    if (str === undefined) str = EN_DOM[key] || key;
    if (params) {
      Object.keys(params).forEach((k) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(params[k]));
      });
    }
    return str;
  }

  function getMonthName(index) {
    const list = MONTH_NAMES[currentLang] || MONTH_NAMES['pt-BR'];
    return list[index] || '';
  }

  function getMonthShort(index) {
    const list = MONTH_SHORT[currentLang] || MONTH_SHORT['pt-BR'];
    return list[index] || '';
  }

  function fmtMoney(n) {
    if (currentLang === 'en') {
      return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    }
    return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function fmtNumber(n, opts) {
    return n.toLocaleString(currentLang === 'en' ? 'en-US' : 'pt-BR', opts);
  }

  function cacheOrigAttr(el, attr) {
    let map = origAttrs.get(el);
    if (!map) {
      map = {};
      origAttrs.set(el, map);
    }
    if (!(attr in map)) {
      map[attr] = el.getAttribute(attr) || '';
    }
    return map[attr];
  }

  function applyDomTranslations() {
    const en = currentLang === 'en';
    document.documentElement.lang = en ? 'en' : 'pt-BR';

    // Document title
    if (!document.documentElement.dataset.origTitle) {
      document.documentElement.dataset.origTitle = document.title;
    }
    document.title = en ? EN_DOM['page.title'] : document.documentElement.dataset.origTitle;

    // Plain text nodes
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (!origText.has(el)) origText.set(el, el.textContent);
      const key = el.getAttribute('data-i18n');
      if (en && EN_DOM[key] !== undefined) {
        el.textContent = EN_DOM[key];
      } else {
        el.textContent = origText.get(el);
      }
    });

    // HTML nodes
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      if (!origHtml.has(el)) origHtml.set(el, el.innerHTML);
      const key = el.getAttribute('data-i18n-html');
      if (en && EN_DOM[key] !== undefined) {
        el.innerHTML = EN_DOM[key];
      } else {
        el.innerHTML = origHtml.get(el);
      }
    });

    // Attribute translations
    const attrPairs = [
      ['data-i18n-aria-label', 'aria-label'],
      ['data-i18n-title', 'title'],
      ['data-i18n-alt', 'alt'],
      ['data-i18n-placeholder', 'placeholder'],
      ['data-i18n-content', 'content'],
    ];
    attrPairs.forEach(([dataAttr, targetAttr]) => {
      document.querySelectorAll(`[${dataAttr}]`).forEach((el) => {
        const orig = cacheOrigAttr(el, targetAttr);
        const key = el.getAttribute(dataAttr);
        if (en && EN_DOM[key] !== undefined) {
          el.setAttribute(targetAttr, EN_DOM[key]);
        } else {
          el.setAttribute(targetAttr, orig);
        }
      });
    });

    // Input value (only if user hasn't edited it)
    document.querySelectorAll('[data-i18n-value]').forEach((el) => {
      if (!('i18nOrigValue' in el.dataset)) {
        el.dataset.i18nOrigValue = el.value;
      }
      const key = el.getAttribute('data-i18n-value');
      const enVal = EN_DOM[key];
      const ptVal = el.dataset.i18nOrigValue;
      if (en && el.value === ptVal && enVal !== undefined) {
        el.value = enVal;
      } else if (!en && el.value === enVal) {
        el.value = ptVal;
      }
    });

    // Update legal links to preserve selected language on the target page
    document.querySelectorAll('a[data-legal-link]').forEach((a) => {
      const base = a.getAttribute('data-legal-link');
      a.setAttribute('href', en ? `${base}?lang=en` : `${base}?lang=pt`);
    });

    // Update language toggle button state
    document.querySelectorAll('[data-lang-option]').forEach((btn) => {
      const active = btn.getAttribute('data-lang-option') === currentLang;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('bg-obsidian', active);
      btn.classList.toggle('text-cream', active);
      btn.classList.toggle('shadow-sm', active);
      btn.classList.toggle('text-obsidian/60', !active);
      btn.classList.toggle('hover:text-obsidian', !active);
    });
  }

  function setLang(lang, { persist = true } = {}) {
    const normalized = normalizeLang(lang) || 'pt-BR';
    currentLang = normalized;
    if (persist) saveLang(normalized);
    applyDomTranslations();
    listeners.forEach((cb) => {
      try {
        cb(normalized);
      } catch (e) {
        console.error('Erro ao atualizar idioma:', e);
      }
    });
    window.dispatchEvent(new CustomEvent('resumo:langchange', { detail: { lang: normalized } }));
  }

  function onChange(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  function init() {
    document.querySelectorAll('[data-lang-option]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-lang-option');
        if (next && next !== currentLang) {
          setLang(next);
        }
      });
    });

    applyDomTranslations();
  }

  window.ResumoApp = window.ResumoApp || {};
  window.ResumoApp.i18n = {
    init,
    getLang,
    isEn,
    setLang,
    onChange,
    t,
    fmtMoney,
    fmtNumber,
    getMonthName,
    getMonthShort,
  };
})();
