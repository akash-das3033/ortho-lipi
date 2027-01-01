/* =========================================================
   অর্থলিপি (OrthoLipi) v2.8 — Premium Modules Engine
   Onboarding, Smart Bazar Checklist, Bill Split, Calendar View,
   Shareable Summary Card (PNG), #Tag Analysis, Calculator,
   Auto-Category, Smart Insights, Bill Radar & Swipe Actions
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;
  const IC = () => App.Icons;

  const THEME_OPTIONS = [
    { key: 'emerald', name: 'এমেরাল্ড', color: '#059669', dark: '#047857' },
    { key: 'ocean', name: 'ওশান ব্লু', color: '#2563eb', dark: '#1e40af' },
    { key: 'purple', name: 'রয়্যাল পার্পল', color: '#7c3aed', dark: '#5b21b6' },
    { key: 'sunset', name: 'সানসেট অরেঞ্জ', color: '#ea580c', dark: '#c2410c' },
    { key: 'teal', name: 'টিল গ্রিন', color: '#0d9488', dark: '#0f766e' },
    { key: 'rose', name: 'রোজ রেড', color: '#e11d48', dark: '#be123c' }
  ];

  /* অটো-ক্যাটাগরি কীওয়ার্ড ম্যাপ */
  const AUTO_CAT_KEYWORDS = [
    { catId: 'cat_exp_food', type: 'expense', words: ['চা', 'নাস্তা', 'খাবার', 'ভাত', 'বাজার', 'সবজি', 'মাছ', 'মাংস', 'ডিম', 'বিরিয়ানি', 'কফি', 'রেস্টুরেন্ট', 'পানি', 'ফল', 'দই', 'মিষ্টি', 'tea', 'food', 'lunch', 'dinner', 'bazar'] },
    { catId: 'cat_exp_transport', type: 'expense', words: ['রিকশা', 'ভাড়া', 'বাস', 'সিএনজি', 'অটো', 'টিকিট', 'ট্রেন', 'উবার', 'পাঠাও', 'তেল', 'পেট্রোল', 'যাতায়াত', 'bus', 'rickshaw', 'cng', 'uber', 'fuel'] },
    { catId: 'cat_exp_mobile', type: 'expense', words: ['রিচার্জ', 'এমবি', 'ইন্টারনেট', 'ওয়াইফাই', 'wifi', 'নেট', 'ফ্লেক্সিলোড', 'ডাটা', 'সিম', 'recharge', 'mb', 'net'] },
    { catId: 'cat_exp_rent', type: 'expense', words: ['বাসা', 'মেস', 'কারেন্ট', 'বিদ্যুৎ', 'গ্যাস', 'পানির বিল', 'ভাড়া', 'rent', 'bill', 'electricity', 'gas'] },
    { catId: 'cat_exp_health', type: 'expense', words: ['ওষুধ', 'ডাক্তার', 'ফার্মেসি', 'টেস্ট', 'হাসপাতাল', 'চিকিৎসা', 'medicine', 'doctor', 'pharmacy'] },
    { catId: 'cat_exp_edu', type: 'expense', words: ['বই', 'খাতা', 'কলম', 'ফটোকপি', 'প্রিন্ট', 'কলেজ', 'ভার্সিটি', 'ফরম', 'কোর্স', 'পড়া', 'book', 'pen', 'course', 'exam'] },
    { catId: 'cat_exp_shopping', type: 'expense', words: ['জামা', 'শার্ট', 'প্যান্ট', 'জুতা', 'শপিং', 'কেনাকাটা', 'ঘড়ি', 'ব্যাগ', 'কসমেটিক্স', 'shopping', 'shirt', 'shoe'] },
    { catId: 'cat_inc_salary', type: 'income', words: ['বেতন', 'টিউশনি', 'স্যালারি', 'salary', 'tuition'] },
    { catId: 'cat_inc_family', type: 'income', words: ['আব্বু', 'আম্মু', 'বাবা', 'মা', 'বাসা থেকে', 'ভাইয়া', 'আপু', 'পরিবার', 'home', 'family'] },
    { catId: 'cat_inc_business', type: 'income', words: ['বিক্রি', 'লাভ', 'ব্যবসা', 'দোকান', 'অর্ডার', 'sale', 'profit', 'business'] },
    { catId: 'cat_inc_bonus', type: 'income', words: ['বোনাস', 'উপহার', 'সালামি', 'গিফট', 'bonus', 'gift'] }
  ];

  /* অভ্যন্তরীণ অস্থায়ী স্টেট */
  let obStep = 1;
  let obData = { name: '', accent: 'emerald', fontSize: 'md', bnDigits: false, balances: {} };
  let splitState = {
    title: 'বন্ধুদের আড্ডা / ট্যুর',
    members: [
      { id: 'm1', name: 'আমি', paid: '' },
      { id: 'm2', name: 'বন্ধু ১', paid: '' }
    ]
  };
  let calState = { ym: '', selectedDate: '' };
  let backupBannerDismissed = false;

  /* =======================================================
     APP.PREMIUM MODULE
     ======================================================= */
  App.Premium = {
    /* -----------------------------------------------------
       1. ONBOARDING WIZARD (প্রথমবার ওয়েলকাম সেটআপ)
       ----------------------------------------------------- */
    shouldShowOnboarding() {
      return !S().settings.onboardingDone;
    },

    startOnboarding() {
      const overlay = document.getElementById('onboarding-screen');
      if (!overlay) return;
      obStep = 1;
      obData = {
        name: S().settings.profileName === 'ব্যবহারকারী' ? '' : (S().settings.profileName || ''),
        accent: S().settings.accent || 'emerald',
        fontSize: S().settings.fontSize || 'md',
        bnDigits: false,
        balances: {}
      };
      S().getAccountWallets().forEach((w) => {
        obData.balances[w.id] = U().safeNum(w.initialBalance);
      });
      overlay.classList.remove('hidden');
      overlay.setAttribute('aria-hidden', 'false');
      this._renderOnboardingStep();
    },

    _renderOnboardingStep() {
      const box = document.getElementById('onboarding-content');
      if (!box) return;

      const dots = `
        <div class="ob-steps">
          <span class="ob-dot ${obStep >= 1 ? 'active' : ''}"></span>
          <span class="ob-dot ${obStep >= 2 ? 'active' : ''}"></span>
          <span class="ob-dot ${obStep >= 3 ? 'active' : ''}"></span>
        </div>
      `;

      if (obStep === 1) {
        box.innerHTML = `
          ${dots}
          <div style="text-align:center;margin-bottom:16px;">
            <div style="width:58px;height:58px;margin:0 auto 10px;border-radius:18px;background:var(--primary-soft);color:var(--primary);display:grid;place-items:center;font-size:28px;font-weight:700;">৳</div>
            <h2 style="font-size:1.3rem;">অর্থলিপি-তে স্বাগতম!</h2>
            <p class="setting-sub" style="margin-top:4px;">মাত্র ৩০ সেকেন্ডে আপনার ব্যক্তিগত হিসাব খাতা সাজিয়ে নিন।</p>
          </div>
          <div class="form-group">
            <label class="form-label">আপনার নাম কী?</label>
            <input type="text" id="ob-name" class="form-control" placeholder="যেমন: আকাশ, রাকিব, মা..." value="${U().escapeHtml(obData.name)}" />
          </div>
          <div class="form-group">
            <label class="form-label">পছন্দের অ্যাপবার রঙ বেছে নিন</label>
            <div class="theme-swatches" style="justify-content:center;">
              ${THEME_OPTIONS.map((th) => `
                <button type="button" class="swatch ${obData.accent === th.key ? 'active' : ''}"
                  style="background:${th.color};"
                  title="${th.name}"
                  onclick="App.Premium._obPickAccent('${th.key}')"></button>
              `).join('')}
            </div>
          </div>
          <div style="display:flex;gap:10px;margin-top:18px;">
            <button type="button" class="btn btn-secondary" style="flex:0 0 96px;" onclick="App.Premium.skipOnboarding()">এড়িয়ে যান</button>
            <button type="button" class="btn btn-primary btn-block" onclick="App.Premium._obNextFrom1()">পরবর্তী ধাপ ›</button>
          </div>
        `;
      } else if (obStep === 2) {
        const wallets = S().getAccountWallets();
        box.innerHTML = `
          ${dots}
          <div style="text-align:center;margin-bottom:14px;">
            <h2 style="font-size:1.2rem;">হাতে এখন কত টাকা আছে?</h2>
            <p class="setting-sub" style="margin-top:4px;">শুরুর ব্যালেন্স বসিয়ে দিন (না চাইলে ০ রেখে সামনে যান)</p>
          </div>
          ${wallets.map((w) => `
            <div class="form-group">
              <label class="form-label">${IC().render(w.icon, 'ui-svg ui-svg-sm')} ${U().escapeHtml(w.name)} (৳)</label>
              <input type="number" step="any" min="0" class="form-control ob-wal-input" data-wid="${w.id}" placeholder="0" value="${obData.balances[w.id] || ''}" />
            </div>
          `).join('')}
          <div style="display:flex;gap:10px;margin-top:16px;">
            <button type="button" class="btn btn-secondary" style="flex:0 0 96px;" onclick="App.Premium._obGo(1)">‹ পেছনে</button>
            <button type="button" class="btn btn-primary btn-block" onclick="App.Premium._obNextFrom2()">পরবর্তী ধাপ ›</button>
          </div>
        `;
      } else {
        box.innerHTML = `
          ${dots}
          <div style="text-align:center;margin-bottom:14px;">
            <h2 style="font-size:1.2rem;">পড়ার স্বাচ্ছন্দ্য ঠিক করুন</h2>
            <p class="setting-sub" style="margin-top:4px;">পরে যেকোনো সময় সেটিংস থেকে বদলাতে পারবেন</p>
          </div>
          <div class="form-group">
            <label class="form-label">লেখার সাইজ (বড়দের জন্য 'বড়' দারুণ)</label>
            <div class="segment">
              <button type="button" class="segment-btn ${obData.fontSize === 'sm' ? 'active' : ''}" onclick="App.Premium._obPickFont('sm')">ছোট</button>
              <button type="button" class="segment-btn ${obData.fontSize === 'md' ? 'active' : ''}" onclick="App.Premium._obPickFont('md')">মাঝারি</button>
              <button type="button" class="segment-btn ${obData.fontSize === 'lg' ? 'active' : ''}" onclick="App.Premium._obPickFont('lg')">বড়</button>
            </div>
          </div>
          <div style="display:flex;gap:10px;margin-top:14px;">
            <button type="button" class="btn btn-secondary" style="flex:0 0 96px;" onclick="App.Premium._obGo(2)">‹ পেছনে</button>
            <button type="button" class="btn btn-primary btn-block" onclick="App.Premium.finishOnboarding()">শুরু করুন ✓</button>
          </div>
        `;
      }
    },

    _obPickAccent(key) {
      obData.accent = key;
      document.documentElement.setAttribute('data-accent', key);
      this._renderOnboardingStep();
    },

    _obPickFont(size) {
      obData.fontSize = size;
      document.documentElement.setAttribute('data-font', size);
      this._renderOnboardingStep();
    },

    _obToggleBnDigits(checked) {
      obData.bnDigits = Boolean(checked);
    },

    _obGo(step) {
      obStep = step;
      this._renderOnboardingStep();
    },

    _obNextFrom1() {
      const inp = document.getElementById('ob-name');
      if (inp) obData.name = inp.value.trim();
      obStep = 2;
      this._renderOnboardingStep();
    },

    _obNextFrom2() {
      document.querySelectorAll('.ob-wal-input').forEach((inp) => {
        obData.balances[inp.getAttribute('data-wid')] = Math.max(0, U().safeNum(inp.value));
      });
      obStep = 3;
      this._renderOnboardingStep();
    },

    async skipOnboarding() {
      await S().saveSetting('onboardingDone', true);
      const overlay = document.getElementById('onboarding-screen');
      if (overlay) overlay.classList.add('hidden');
      if (App.UI) App.UI.refreshAll();
    },

    async finishOnboarding() {
      U().haptic(18);
      if (obData.name) await S().saveSetting('profileName', obData.name);
      await S().saveSetting('accent', obData.accent);
      await S().saveSetting('fontSize', obData.fontSize);
      await S().saveSetting('bnDigits', false);
      await S().saveSetting('onboardingDone', true);

      for (const w of S().getAccountWallets()) {
        if (obData.balances[w.id] !== undefined) {
          w.initialBalance = U().safeNum(obData.balances[w.id]);
          await DB().put('wallets', w);
        }
      }

      const overlay = document.getElementById('onboarding-screen');
      if (overlay) overlay.classList.add('hidden');
      if (App.UI) App.UI.refreshAll();
      U().toast(`স্বাগতম${obData.name ? ', ' + obData.name : ''}! হিসাব খাতা প্রস্তুত।`);
    },

    /* -----------------------------------------------------
       2. BUILT-IN MINI CALCULATOR (টাকার ঘরে ক্যালকুলেটর)
       ----------------------------------------------------- */
    renderCalculatorHTML(padId = 'tx-calc-pad') {
      const keys = [
        ['7', '৭', ''], ['8', '৮', ''], ['9', '৯', ''], ['/', '÷', 'op'],
        ['4', '৪', ''], ['5', '৫', ''], ['6', '৬', ''], ['*', '×', 'op'],
        ['1', '১', ''], ['2', '২', ''], ['3', '৩', ''], ['-', '−', 'op'],
        ['C', 'C', 'op'], ['0', '০', ''], ['.', '.', ''], ['+', '+', 'op'],
        ['BACK', '⌫', 'op'], ['00', '০০', ''], ['=', '= হিসাব করুন', 'eq']
      ];

      return `
        <div id="${padId}" class="calc-pad hidden">
          ${keys.map(([val, lbl, cls]) => `
            <button type="button" class="calc-btn ${cls}" data-calc="${val}" ${val === '=' ? 'style="grid-column:span 2;"' : ''}>${lbl}</button>
          `).join('')}
        </div>
      `;
    },

    bindCalculator(inputId, toggleBtnId, padId = 'tx-calc-pad') {
      const input = document.getElementById(inputId);
      const toggleBtn = document.getElementById(toggleBtnId);
      const pad = document.getElementById(padId);
      if (!input || !pad) return;

      if (toggleBtn) {
        toggleBtn.onclick = () => {
          U().haptic(10);
          pad.classList.toggle('hidden');
        };
      }

      pad.onclick = (e) => {
        const btn = e.target.closest('.calc-btn');
        if (!btn) return;
        U().haptic(8);
        const key = btn.getAttribute('data-calc');
        let cur = String(input.value || '');

        if (key === 'C') {
          input.value = '';
        } else if (key === 'BACK') {
          input.value = cur.slice(0, -1);
        } else if (key === '=') {
          const val = U().evalMathExpr(cur);
          input.value = val > 0 ? String(val) : '';
          pad.classList.add('hidden');
        } else {
          input.value = cur + key;
        }
        input.focus();
      };
    },

    /* -----------------------------------------------------
       3. SMART AUTO-CATEGORY & #TAG EXTRACTOR
       ----------------------------------------------------- */
    guessCategoryFromNote(noteText, txType) {
      const text = String(noteText || '').trim().toLowerCase();
      if (!text || txType === 'transfer') return null;

      for (const rule of AUTO_CAT_KEYWORDS) {
        if (rule.type !== txType) continue;
        if (rule.words.some((w) => text.includes(w.toLowerCase()))) {
          if (S().categories.some((c) => c.id === rule.catId)) {
            return rule.catId;
          }
        }
      }
      return null;
    },

    extractTags(text) {
      const matches = String(text || '').match(/#([\u0980-\u09FF\w_-]+)/g);
      if (!matches) return [];
      return [...new Set(matches.map((t) => t.toLowerCase()))];
    },

    getTxTags(tx) {
      const fromNote = this.extractTags(tx.note || '');
      const fromField = Array.isArray(tx.tags) ? tx.tags : [];
      return [...new Set([...fromField, ...fromNote])];
    },

    /* -----------------------------------------------------
       4. SMART INSIGHTS, BILL RADAR & BACKUP REMINDER
       ----------------------------------------------------- */
    getSmartInsightHTML() {
      const curMonth = U().currentMonthKey();
      const { startObj, endObj } = S().getCycleRange(curMonth);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const msDay = 86400000;
      const daysLeft = Math.max(1, Math.floor((endObj - today) / msDay) + 1);
      const curSummary = S().getMonthSummary(curMonth);

      /* বাজেট অথবা আয় থেকে নিরাপদ দৈনিক খরচ হিসাব */
      const monthBudgets = S().budgets.filter((b) => b.accountId === S().activeAccountId && b.monthKey === curMonth);
      const totalBudget = monthBudgets.reduce((sum, b) => sum + U().safeNum(b.limit), 0);

      let headline = '';
      let subline = '';
      let isWarn = false;

      if (totalBudget > 0) {
        const remaining = totalBudget - curSummary.expense;
        if (remaining >= 0) {
          const dailySafe = Math.floor(remaining / daysLeft);
          headline = `আজকের নিরাপদ খরচ: ${U().formatMoney(dailySafe)}`;
          subline = `বাজেটের ${U().formatMoney(remaining)} বাকি আছে (${U().toDigits(daysLeft)} দিন বাকি)।`;
        } else {
          isWarn = true;
          headline = `মাসিক বাজেট ${U().formatMoney(Math.abs(remaining))} অতিক্রম করেছে!`;
          subline = `বাকি ${U().toDigits(daysLeft)} দিন খরচে একটু সতর্ক থাকুন।`;
        }
      } else if (curSummary.income > 0) {
        const remaining = curSummary.income - curSummary.expense;
        if (remaining >= 0) {
          const dailySafe = Math.floor(remaining / daysLeft);
          headline = `আজ সর্বোচ্চ ${U().formatMoney(dailySafe)} খরচ করা নিরাপদ`;
          subline = `এই মাসের আয় থেকে এখনো ${U().formatMoney(remaining)} উদ্বৃত্ত আছে।`;
        } else {
          isWarn = true;
          headline = `এই মাসে আয়ের চেয়ে ${U().formatMoney(Math.abs(remaining))} বেশি ব্যয় হয়েছে`;
          subline = `খরচ নিয়ন্ত্রণে আনতে একটি মাসিক বাজেট সেট করুন।`;
        }
      } else {
        return '';
      }

      /* গত মাসের সাথে তুলনা */
      const [y, m] = curMonth.split('-').map(Number);
      const prevDate = new Date(y, m - 2, 1);
      const prevKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
      const prevSummary = S().getMonthSummary(prevKey);

      if (prevSummary.expense > 0 && curSummary.expense > 0) {
        const diffPct = Math.round(((curSummary.expense - prevSummary.expense) / prevSummary.expense) * 100);
        if (diffPct < 0) {
          subline += ` গত মাসের চেয়ে এখন পর্যন্ত ${U().toDigits(Math.abs(diffPct))}% কম খরচ হয়েছে।`;
        } else if (diffPct > 10) {
          subline += ` গত মাসের চেয়ে ${U().toDigits(diffPct)}% বেশি খরচ হয়েছে।`;
        }
      }

      return `
        <div class="insight-banner ${isWarn ? 'warn' : ''}">
          <span class="insight-banner-icon">${IC().render('svg:sparkles')}</span>
          <div style="flex:1;">
            <div style="font-weight:700;">${headline}</div>
            <div style="font-size:0.8rem;color:var(--text-muted);margin-top:2px;">${subline}</div>
          </div>
        </div>
      `;
    },

    getBillRadarHTML() {
      const todayISO = U().todayISO();
      const todayObj = new Date(todayISO + 'T00:00:00');
      const upcoming = S().recurring
        .filter((r) => r.accountId === S().activeAccountId && r.enabled && r.nextDueDate)
        .map((r) => {
          const dueObj = new Date(r.nextDueDate + 'T00:00:00');
          const diffDays = Math.round((dueObj - todayObj) / 86400000);
          return { ...r, diffDays };
        })
        .filter((r) => r.diffDays >= 0 && r.diffDays <= 5)
        .sort((a, b) => a.diffDays - b.diffDays);

      if (!upcoming.length) return '';

      return `
        <div class="card" style="padding:12px;border-left:4px solid var(--warning);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="display:flex;align-items:center;gap:6px;font-size:0.92rem;">
              ${IC().render('svg:bell', 'ui-svg ui-svg-sm')} আসন্ন বিলের কাউন্টডাউন
            </strong>
            <button type="button" class="section-action" onclick="App.UI.openRecurringModal()">সব বিল</button>
          </div>
          ${upcoming.slice(0, 3).map((b) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;font-size:0.86rem;border-top:1px solid var(--border);">
              <span>
                <strong>${U().escapeHtml(b.title)}</strong>
                <span class="setting-sub"> (${b.diffDays === 0 ? 'আজই' : `আর ${U().toDigits(b.diffDays)} দিন বাকি`})</span>
              </span>
              <strong style="color:${b.type === 'income' ? 'var(--income)' : 'var(--expense)'};">${U().formatMoney(b.amount)}</strong>
            </div>
          `).join('')}
        </div>
      `;
    },

    getBackupReminderHTML() {
      if (backupBannerDismissed || S().transactions.length < 5) return '';
      const last = S().settings.lastBackupAt;
      let needBackup = false;
      if (!last) {
        needBackup = true;
      } else {
        const diffDays = Math.floor((Date.now() - new Date(last).getTime()) / 86400000);
        if (diffDays >= 15) needBackup = true;
      }
      if (!needBackup) return '';

      return `
        <div class="card" style="padding:11px 13px;display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--surface-2);">
          <div style="font-size:0.83rem;">
            <strong>নিরাপদ ব্যাকআপ নিন</strong>
            <div class="setting-sub">হিসাব সুরক্ষিত রাখতে ফোনে ব্যাকআপ সেভ করুন।</div>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <button type="button" class="btn btn-primary btn-sm" onclick="App.Tools.exportBackup()">ব্যাকআপ</button>
            <button type="button" class="btn btn-secondary btn-sm" style="padding:4px 8px;" onclick="App.Premium.dismissBackupReminder()">✕</button>
          </div>
        </div>
      `;
    },

    dismissBackupReminder() {
      backupBannerDismissed = true;
      if (App.UI) App.UI.renderHome();
    },

    /* -----------------------------------------------------
       5. SMART BAZAR CHECKLIST (বাজারের লিস্ট ➔ সরাসরি খরচ)
       ----------------------------------------------------- */
    openBazarModal() {
      const items = S().bazarList;
      const checkedItems = items.filter((i) => i.checked);
      const checkedTotal = checkedItems.reduce((s, i) => s + U().safeNum(i.price), 0);
      const allTotal = items.reduce((s, i) => s + U().safeNum(i.price), 0);
      const wallets = S().getAccountWallets();

      const html = `
        <form id="bazar-add-form" class="card" style="padding:12px;">
          <div class="form-row" style="margin-bottom:8px;">
            <input type="text" id="bz-name" class="form-control" placeholder="পণ্যের নাম (যেমন: চাল ৫ কেজি)" required style="min-height:40px;" />
            <input type="number" step="any" min="0" id="bz-price" class="form-control" placeholder="দাম ৳ (ঐচ্ছিক)" style="min-height:40px;" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm btn-block">+ বাজারের তালিকায় যোগ করুন</button>
        </form>

        <div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;">
          <div>
            <div class="setting-sub">কেনা হয়েছে (${U().toDigits(checkedItems.length)}/${U().toDigits(items.length)})</div>
            <div style="font-weight:700;color:var(--primary);font-size:1.05rem;">${U().formatMoneyVisible(checkedTotal)}</div>
          </div>
          <div style="text-align:right;">
            <div class="setting-sub">মোট আনুমানিক</div>
            <div style="font-weight:700;">${U().formatMoneyVisible(allTotal)}</div>
          </div>
        </div>

        ${items.length ? `<div class="tx-list" style="margin-bottom:14px;">
          ${items.map((item) => `
            <div class="tx-item" style="padding:9px 10px;${item.checked ? 'background:var(--primary-soft);border-color:var(--primary);' : ''}">
              <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="App.Premium.toggleBazarItem('${item.id}')" style="width:20px;height:20px;cursor:pointer;flex-shrink:0;" />
              <div class="tx-info">
                <div class="tx-title" style="${item.checked ? 'text-decoration:line-through;opacity:0.85;' : ''}">${U().escapeHtml(item.name)}</div>
              </div>
              <input type="number" step="any" min="0" class="form-control" value="${item.price || ''}" placeholder="৳ দাম"
                onchange="App.Premium.updateBazarPrice('${item.id}', this.value)"
                style="width:86px;min-height:34px;padding:4px 8px;text-align:right;font-weight:700;" />
              <button type="button" class="btn btn-danger btn-sm" style="padding:4px 8px;min-height:32px;" onclick="App.Premium.deleteBazarItem('${item.id}')">✕</button>
            </div>
          `).join('')}
        </div>` : '<div class="empty-state"><div class="empty-state-icon">🛒</div><div class="empty-state-text">বাজারে যাওয়ার আগে লিস্ট বানান। কেনার পর দাম বসিয়ে টিক দিলেই ১ ক্লিকে খরচ সেভ হবে!</div></div>'}

        ${checkedTotal > 0 ? `
          <div class="card" style="padding:12px;">
            <div class="form-group" style="margin-bottom:10px;">
              <label class="form-label">কোন ওয়ালেট থেকে খরচ কাটবে?</label>
              <select id="bz-wallet" class="form-control" style="min-height:38px;">
                ${wallets.map((w) => `<option value="${w.id}">${U().escapeHtml(w.name)}</option>`).join('')}
              </select>
            </div>
            <button type="button" class="btn btn-primary btn-block" onclick="App.Premium.convertBazarToExpense()">
              কেনা বাজার (${U().formatMoneyVisible(checkedTotal)}) খরচ হিসেবে সেভ করুন
            </button>
          </div>
        ` : ''}
      `;

      U().openModal('স্মার্ট বাজার চেকলিস্ট', html);

      document.getElementById('bazar-add-form').onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('bz-name').value.trim();
        const price = Math.max(0, U().safeNum(document.getElementById('bz-price').value));
        if (!name) return;
        U().haptic(10);
        const item = {
          id: U().uid('bz'),
          name,
          price,
          checked: false,
          createdAt: new Date().toISOString()
        };
        await DB().put('bazarList', item);
        S().bazarList.unshift(item);
        this.openBazarModal();
      };
    },

    async toggleBazarItem(id) {
      const item = S().bazarList.find((i) => i.id === id);
      if (!item) return;
      U().haptic(10);
      item.checked = !item.checked;
      await DB().put('bazarList', item);
      this.openBazarModal();
    },

    async updateBazarPrice(id, val) {
      const item = S().bazarList.find((i) => i.id === id);
      if (!item) return;
      item.price = Math.max(0, U().safeNum(val));
      await DB().put('bazarList', item);
      this.openBazarModal();
    },

    async deleteBazarItem(id) {
      await DB().delete('bazarList', id);
      S().bazarList = S().bazarList.filter((i) => i.id !== id);
      this.openBazarModal();
    },

    async convertBazarToExpense() {
      const checked = S().bazarList.filter((i) => i.checked && U().safeNum(i.price) > 0);
      if (!checked.length) {
        U().toast('কেনা পণ্যে টিক ও দাম বসান');
        return;
      }
      const total = checked.reduce((s, i) => s + U().safeNum(i.price), 0);
      const walletSelect = document.getElementById('bz-wallet');
      const wallets = S().getAccountWallets();
      const walletId = walletSelect ? walletSelect.value : (wallets[0] ? wallets[0].id : '');
      if (!walletId) return;

      const foodCat = S().categories.find((c) => c.id === 'cat_exp_food')
        || S().categories.find((c) => c.type === 'expense');

      const summaryNote = `বাজার: ${checked.map((i) => i.name).slice(0, 5).join(', ')}${checked.length > 5 ? ' ইত্যাদি' : ''} #বাজার`;

      const tx = {
        id: U().uid('tx'),
        accountId: S().activeAccountId,
        type: 'expense',
        amount: total,
        categoryId: foodCat ? foodCat.id : 'cat_exp_food',
        walletId,
        date: U().todayISO(),
        note: summaryNote,
        tags: ['#বাজার'],
        createdAt: new Date().toISOString()
      };

      await App.Core.saveTransaction(tx);

      /* কেনা আইটেমগুলো তালিকা থেকে পরিষ্কার করা */
      for (const item of checked) {
        await DB().delete('bazarList', item.id);
      }
      S().bazarList = S().bazarList.filter((i) => !checked.some((c) => c.id === i.id));

      U().haptic(20);
      U().closeModal();
      U().toast(`বাজারের ${U().formatMoneyVisible(total)} খরচ হিসেবে সেভ হয়েছে!`);
      if (App.UI) App.UI.refreshAll();
    },

    /* -----------------------------------------------------
       6. BILL SPLIT (বন্ধুদের ট্যুর / আড্ডার বিল ভাগ)
       ----------------------------------------------------- */
    _computeBillSplit() {
      const members = splitState.members.map((m) => ({
        id: m.id,
        name: (m.name || '').trim() || 'অজানা',
        paid: Math.max(0, U().safeNum(m.paid))
      }));
      const total = members.reduce((s, m) => s + m.paid, 0);
      const count = Math.max(1, members.length);
      const share = Math.round((total / count) * 100) / 100;

      const creditors = [];
      const debtors = [];
      members.forEach((m, idx) => {
        const bal = Math.round((m.paid - share) * 100) / 100;
        if (bal > 0.5) creditors.push({ name: m.name, isMe: idx === 0, amount: bal });
        else if (bal < -0.5) debtors.push({ name: m.name, isMe: idx === 0, amount: Math.abs(bal) });
      });

      const settlements = [];
      let i = 0;
      let j = 0;
      while (i < debtors.length && j < creditors.length) {
        const payAmt = Math.round(Math.min(debtors[i].amount, creditors[j].amount) * 100) / 100;
        if (payAmt > 0) {
          settlements.push({
            from: debtors[i].name,
            fromIsMe: debtors[i].isMe,
            to: creditors[j].name,
            toIsMe: creditors[j].isMe,
            amount: payAmt
          });
        }
        debtors[i].amount -= payAmt;
        creditors[j].amount -= payAmt;
        if (debtors[i].amount <= 0.5) i++;
        if (creditors[j].amount <= 0.5) j++;
      }

      return { total, share, members, settlements };
    },

    openBillSplitModal() {
      const calc = this._computeBillSplit();

      const html = `
        <div class="form-group">
          <label class="form-label">উপলক্ষ / বিলের নাম</label>
          <input type="text" id="sp-title" class="form-control" value="${U().escapeHtml(splitState.title)}" onchange="App.Premium._updateSplitTitle(this.value)" />
        </div>

        <div class="section-header" style="margin-top:6px;">
          <span class="section-title">কে কত টাকা দিয়েছে?</span>
          <button type="button" class="section-action" onclick="App.Premium._addSplitMember()">+ বন্ধু যোগ করুন</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
          ${splitState.members.map((m, idx) => `
            <div style="display:flex;gap:8px;align-items:center;">
              <input type="text" class="form-control" value="${U().escapeHtml(m.name)}" placeholder="নাম"
                onchange="App.Premium._updateSplitMember('${m.id}', 'name', this.value)" style="min-height:40px;" />
              <input type="number" step="any" min="0" class="form-control" value="${m.paid}" placeholder="৳ দিয়েছে"
                onchange="App.Premium._updateSplitMember('${m.id}', 'paid', this.value)" style="width:115px;min-height:40px;" />
              ${idx > 1 ? `<button type="button" class="btn btn-danger btn-sm" style="padding:4px 9px;" onclick="App.Premium._removeSplitMember('${m.id}')">✕</button>` : ''}
            </div>
          `).join('')}
        </div>

        <div class="card" style="background:var(--surface-2);padding:12px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:center;margin-bottom:10px;">
            <div>
              <div class="setting-sub">মোট বিল</div>
              <div style="font-weight:700;font-size:1.1rem;">${U().formatMoneyVisible(calc.total)}</div>
            </div>
            <div>
              <div class="setting-sub">জনপ্রতি খরচ</div>
              <div style="font-weight:700;font-size:1.1rem;color:var(--primary);">${U().formatMoneyVisible(calc.share)}</div>
            </div>
          </div>

          <div style="border-top:1px solid var(--border);padding-top:10px;">
            <div style="font-weight:700;font-size:0.88rem;margin-bottom:6px;">হিসাব নিষ্পত্তি:</div>
            ${calc.settlements.length ? calc.settlements.map((st) => `
              <div style="display:flex;justify-content:space-between;padding:5px 0;font-size:0.88rem;">
                <span><strong>${U().escapeHtml(st.from)}</strong> ➔ <strong>${U().escapeHtml(st.to)}</strong></span>
                <strong style="color:var(--primary);">${U().formatMoneyVisible(st.amount)}</strong>
              </div>
            `).join('') : '<div class="setting-sub">টাকা বসান—সবার হিসাব সমান হলে এখানে দেখাবে।</div>'}
          </div>
        </div>

        ${calc.settlements.length ? `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
            <button type="button" class="btn btn-primary btn-sm" onclick="App.Premium.saveSplitToDebts()">দেনা-পাওনায় সেভ</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Premium.shareSplitSummary()">হোয়াটসঅ্যাপে শেয়ার</button>
          </div>
        ` : ''}
      `;

      U().openModal('বন্ধুদের বিল স্প্লিট', html);
    },

    _updateSplitTitle(val) { splitState.title = val; },
    _addSplitMember() {
      splitState.members.push({ id: U().uid('m'), name: `বন্ধু ${U().toDigits(splitState.members.length)}`, paid: '' });
      this.openBillSplitModal();
    },
    _removeSplitMember(id) {
      splitState.members = splitState.members.filter((m) => m.id !== id);
      this.openBillSplitModal();
    },
    _updateSplitMember(id, field, val) {
      const m = splitState.members.find((x) => x.id === id);
      if (m) m[field] = val;
      this.openBillSplitModal();
    },

    async saveSplitToDebts() {
      const calc = this._computeBillSplit();
      const myRows = calc.settlements.filter((s) => s.fromIsMe || s.toIsMe);
      if (!myRows.length) {
        U().toast('আপনার (প্রথম ব্যক্তি) কোনো দেনা বা পাওনা নেই');
        return;
      }

      for (const row of myRows) {
        const isReceivable = row.toIsMe;
        const debt = {
          id: U().uid('debt'),
          accountId: S().activeAccountId,
          type: isReceivable ? 'receivable' : 'payable',
          personName: isReceivable ? row.from : row.to,
          phone: '',
          dueDate: U().todayISO(),
          note: `বিল স্প্লিট: ${splitState.title}`,
          amount: row.amount,
          paidAmount: 0,
          settled: false,
          createdAt: new Date().toISOString()
        };
        await DB().put('debts', debt);
        S().debts.unshift(debt);
      }

      U().haptic(18);
      U().toast(`${U().toDigits(myRows.length)}টি হিসাব দেনা-পাওনা রেকর্ডে সেভ হয়েছে`);
      U().closeModal();
      if (App.UI) App.UI.refreshAll();
    },

    shareSplitSummary() {
      const calc = this._computeBillSplit();
      const lines = [
        `🧾 *${splitState.title}* — বিল স্প্লিট`,
        `মোট খরচ: ${U().formatMoneyVisible(calc.total)}`,
        `জনপ্রতি: ${U().formatMoneyVisible(calc.share)}`,
        '',
        '📌 হিসাব নিষ্পত্তি:',
        ...calc.settlements.map((s) => `• ${s.from} ➔ ${s.to}: ${U().formatMoneyVisible(s.amount)}`),
        '',
        '— অর্থলিপি অ্যাপ'
      ];
      this._shareText(lines.join('\n'));
    },

    /* -----------------------------------------------------
       7. WHATSAPP / SHARE DEBT REMINDER
       ----------------------------------------------------- */
    shareDebtReminder(debtId) {
      const d = S().debts.find((item) => item.id === debtId);
      if (!d) return;
      const rem = Math.max(0, U().safeNum(d.amount) - U().safeNum(d.paidAmount));
      const isRec = d.type === 'receivable';
      const msg = isRec
        ? `আসসালামু আলাইকুম ${d.personName}, আমাদের হিসাব অনুযায়ী (${d.note || 'ধার'}) আপনার কাছে ${U().formatMoneyVisible(rem)} পাওনা আছে। সুবিধামতো পরিশোধ করলে কৃতজ্ঞ থাকবো।`
        : `আসসালামু আলাইকুম ${d.personName}, আমাদের হিসাব অনুযায়ী (${d.note || 'ধার'}) আপনার ${U().formatMoneyVisible(rem)} আমার কাছে পাওনা আছে। ইনশাআল্লাহ দ্রুত পরিশোধ করে দেবো।`;

      const phoneClean = String(d.phone || '').replace(/[^\d]/g, '');
      if (phoneClean.length >= 10) {
        const bdPhone = phoneClean.startsWith('01') ? `88${phoneClean}` : phoneClean;
        window.open(`https://wa.me/${bdPhone}?text=${encodeURIComponent(msg)}`, '_blank');
      } else {
        this._shareText(msg);
      }
    },

    async _shareText(text) {
      if (navigator.share) {
        try {
          await navigator.share({ text });
          return;
        } catch (_) {}
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          U().toast('মেসেজ কপি হয়েছে—হোয়াটসঅ্যাপে পেস্ট করুন');
          return;
        } catch (_) {}
      }
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    },

    /* -----------------------------------------------------
       8. CALENDAR VIEW (আয়-ব্যয়ের ক্যালেন্ডার ভিউ)
       ----------------------------------------------------- */
    openCalendarModal(ym = null, selectedDate = null) {
      calState.ym = ym || calState.ym || U().todayISO().slice(0, 7);
      const [y, m] = calState.ym.split('-').map(Number);
      const daysInMonth = new Date(y, m, 0).getDate();
      const firstWeekday = new Date(y, m - 1, 1).getDay();
      const todayISO = U().todayISO();

      if (selectedDate) {
        calState.selectedDate = selectedDate;
      } else if (!calState.selectedDate || !calState.selectedDate.startsWith(calState.ym)) {
        calState.selectedDate = todayISO.startsWith(calState.ym) ? todayISO : `${calState.ym}-01`;
      }

      const monthTx = S().getAccountTransactions().filter((t) => t.date.startsWith(calState.ym));
      const dayMap = {};
      monthTx.forEach((t) => {
        if (!dayMap[t.date]) dayMap[t.date] = { inc: 0, exp: 0, items: [] };
        if (t.type === 'income') dayMap[t.date].inc += U().safeNum(t.amount);
        if (t.type === 'expense') dayMap[t.date].exp += U().safeNum(t.amount);
        dayMap[t.date].items.push(t);
      });

      const cells = [];
      for (let i = 0; i < firstWeekday; i++) {
        cells.push('<div class="cal-cell empty"></div>');
      }
      for (let day = 1; day <= daysInMonth; day++) {
        const iso = `${calState.ym}-${String(day).padStart(2, '0')}`;
        const info = dayMap[iso];
        const cls = [
          'cal-cell',
          iso === todayISO ? 'today' : '',
          iso === calState.selectedDate ? 'selected' : ''
        ].join(' ');

        const fmtShort = (n) => {
          if (n >= 1000) return U().toDigits(`${(n / 1000).toFixed(1)}k`);
          return U().toDigits(Math.round(n));
        };

        cells.push(`
          <button type="button" class="${cls}" onclick="App.Premium.openCalendarModal('${calState.ym}', '${iso}')">
            <span class="cal-day-num">${U().toDigits(day)}</span>
            ${info && info.inc > 0 ? `<span class="cal-amt-inc">+${fmtShort(info.inc)}</span>` : ''}
            ${info && info.exp > 0 ? `<span class="cal-amt-exp">-${fmtShort(info.exp)}</span>` : ''}
          </button>
        `);
      }

      const selInfo = dayMap[calState.selectedDate] || { inc: 0, exp: 0, items: [] };
      const weekdays = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

      const html = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Premium._shiftCalMonth(-1)">‹</button>
          <strong>${U().formatMonthBn(calState.ym)}</strong>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Premium._shiftCalMonth(1)">›</button>
        </div>

        <div class="cal-weekdays">${weekdays.map((d) => `<div>${d}</div>`).join('')}</div>
        <div class="cal-grid" style="margin-bottom:14px;">${cells.join('')}</div>

        <div class="section-header" style="margin-top:4px;gap:8px;flex-wrap:wrap;">
          <span class="section-title">${U().formatDateBn(calState.selectedDate)}</span>
          <div style="display:inline-flex;align-items:center;gap:10px;">
            <button type="button" class="section-action" onclick="U().closeModal();if(App.Finance&&App.Finance.openRecordsWithFilter){App.Finance.openRecordsWithFilter({datePreset:'custom',dateFrom:'${calState.selectedDate}',dateTo:'${calState.selectedDate}'});}">${(S().settings && S().settings.appLang === 'en') ? 'View in Records ↗' : 'হিসাবে দেখুন ↗'}</button>
            <button type="button" class="section-action" onclick="App.UI.openTransactionModal(null, '${calState.selectedDate}')">+ এই তারিখে যোগ</button>
          </div>
        </div>

        ${selInfo.items.length
          ? `<div class="tx-list">${selInfo.items.map((t) => App.UI.renderTxItem(t)).join('')}</div>`
          : '<div class="empty-state" style="padding:14px;"><div class="empty-state-text">এই তারিখে কোনো লেনদেন নেই।</div></div>'
        }
      `;

      U().openModal('আয়-ব্যয় ক্যালেন্ডার', html);
    },

    _shiftCalMonth(delta) {
      const [y, m] = calState.ym.split('-').map(Number);
      const d = new Date(y, m - 1 + delta, 1);
      const nextYm = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      this.openCalendarModal(nextYm, `${nextYm}-01`);
    },

    /* -----------------------------------------------------
       9. #TAG ANALYSIS (#ট্যাগ ভিত্তিক ইভেন্ট খরচ)
       ----------------------------------------------------- */
    openTagsModal(selectedTag = null) {
      const allTx = S().getAccountTransactions();
      const tagMap = {};

      allTx.forEach((tx) => {
        const tags = this.getTxTags(tx);
        tags.forEach((tag) => {
          if (!tagMap[tag]) tagMap[tag] = { tag, inc: 0, exp: 0, items: [] };
          if (tx.type === 'income') tagMap[tag].inc += U().safeNum(tx.amount);
          if (tx.type === 'expense') tagMap[tag].exp += U().safeNum(tx.amount);
          tagMap[tag].items.push(tx);
        });
      });

      const tagList = Object.values(tagMap).sort((a, b) => (b.exp + b.inc) - (a.exp + a.inc));

      if (selectedTag && tagMap[selectedTag]) {
        const info = tagMap[selectedTag];
        const html = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Premium.openTagsModal()">‹ সব ট্যাগ দেখুন</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="U().closeModal();if(App.Finance&&App.Finance.openRecordsWithFilter){App.Finance.openRecordsWithFilter({search:'${U().escapeHtml(selectedTag)}'});}">${(S().settings && S().settings.appLang === 'en') ? 'Filter in Records ↗' : 'হিসাবে দেখুন ↗'}</button>
          </div>
          <div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;padding:10px;">
            <div><div class="setting-sub">মোট আয়</div><div style="font-weight:700;color:var(--income);">${U().formatMoneyVisible(info.inc)}</div></div>
            <div><div class="setting-sub">মোট ব্যয়</div><div style="font-weight:700;color:var(--expense);">${U().formatMoneyVisible(info.exp)}</div></div>
            <div><div class="setting-sub">লেনদেন</div><div style="font-weight:700;">${U().toDigits(info.items.length)}টি</div></div>
          </div>
          <div class="tx-list">${info.items.map((t) => App.UI.renderTxItem(t)).join('')}</div>
        `;
        U().openModal(`ট্যাগ: ${selectedTag}`, html);
        return;
      }

      const html = `
        <p class="setting-sub" style="margin-bottom:12px;">
          যেকোনো লেনদেনের নোটে <strong>#ট্যুর</strong>, <strong>#ঈদ_শপিং</strong> বা <strong>#বাজার</strong> লিখলে ওই উপলক্ষের সব খরচ এখানে একসাথে জমা হয়।
        </p>
        ${tagList.length ? `<div class="tx-list">
          ${tagList.map((t) => `
            <div class="tx-item" onclick="App.Premium.openTagsModal('${U().escapeHtml(t.tag)}')">
              <div class="tx-icon transfer">${IC().render('svg:tag')}</div>
              <div class="tx-info">
                <div class="tx-title">${U().escapeHtml(t.tag)}</div>
                <div class="tx-meta">${U().toDigits(t.items.length)}টি লেনদেন</div>
              </div>
              <div style="text-align:right;font-size:0.85rem;">
                ${t.exp > 0 ? `<div style="color:var(--expense);font-weight:700;">ব্যয়: ${U().formatMoneyVisible(t.exp)}</div>` : ''}
                ${t.inc > 0 ? `<div style="color:var(--income);font-weight:700;">আয়: ${U().formatMoneyVisible(t.inc)}</div>` : ''}
              </div>
            </div>
          `).join('')}
        </div>` : '<div class="empty-state"><div class="empty-state-icon">#</div><div class="empty-state-text">এখনো কোনো #ট্যাগ ব্যবহৃত হয়নি। লেনদেনের নোটে #ট্যুর বা #উৎসব লিখে চেষ্টা করুন।</div></div>'}
      `;
      U().openModal('#ট্যাগ ভিত্তিক হিসাব', html);
    },

    /* -----------------------------------------------------
       10. SHAREABLE MONTHLY SUMMARY IMAGE CARD (PNG)
       ----------------------------------------------------- */
    openSummaryCardModal(monthKey = null) {
      const ym = monthKey || U().currentMonthKey();
      const summary = S().getMonthSummary(ym);
      const monthTx = S().getMonthTransactions(ym);
      const acc = S().accounts.find((a) => a.id === S().activeAccountId);

      /* শীর্ষ ৪টি ব্যয়ের খাত */
      const catMap = {};
      monthTx.forEach((t) => {
        if (t.type !== 'expense') return;
        const c = S().getCategory(t.categoryId);
        if (!catMap[c.id]) catMap[c.id] = { name: c.name, color: c.color || '#ef4444', amount: 0 };
        catMap[c.id].amount += U().safeNum(t.amount);
      });
      const topCats = Object.values(catMap).sort((a, b) => b.amount - a.amount).slice(0, 4);

      const cs = getComputedStyle(document.documentElement);
      const theme = {
        color: cs.getPropertyValue('--primary').trim() || '#059669',
        dark: cs.getPropertyValue('--primary-dark').trim() || '#047857'
      };

      /* Canvas তৈরি (720 x 880 px) */
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 880;
      const ctx = canvas.getContext('2d');

      /* ব্যাকগ্রাউন্ড */
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 720, 880);

      /* হেডার গ্র্যাডিয়েন্ট */
      const grad = ctx.createLinearGradient(0, 0, 720, 230);
      grad.addColorStop(0, theme.color);
      grad.addColorStop(1, theme.dark);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 230);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px "Hind Siliguri", sans-serif';
      ctx.fillText('অর্থলিপি — মাসিক সামারি', 42, 74);

      ctx.font = '600 24px "Hind Siliguri", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillText(`${U().formatMonthBn(ym)}  •  ${acc ? acc.name : 'ব্যক্তিগত হিসাব'}`, 42, 118);

      ctx.font = '500 20px "Hind Siliguri", sans-serif';
      ctx.fillText(`ব্যবহারকারী: ${S().settings.profileName || 'ব্যবহারকারী'}`, 42, 156);

      /* ৩টি মেট্রিক বক্স */
      const boxes = [
        { label: 'মোট আয়', val: U().formatMoneyVisible(summary.income), color: '#10b981' },
        { label: 'মোট ব্যয়', val: U().formatMoneyVisible(summary.expense), color: '#ef4444' },
        { label: 'নিট উদ্বৃত্ত', val: U().formatMoneyVisible(summary.net), color: '#0f172a' }
      ];

      boxes.forEach((b, idx) => {
        const bx = 40 + idx * 218;
        const by = 192;
        ctx.fillStyle = '#ffffff';
        this._roundRect(ctx, bx, by, 204, 120, 18);
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '600 20px "Hind Siliguri", sans-serif';
        ctx.fillText(b.label, bx + 18, by + 42);

        ctx.fillStyle = b.color;
        ctx.font = 'bold 26px "Hind Siliguri", sans-serif';
        ctx.fillText(b.val, bx + 18, by + 88);
      });

      /* শীর্ষ ব্যয়ের খাত কার্ড */
      ctx.fillStyle = '#ffffff';
      this._roundRect(ctx, 40, 344, 640, 420, 22);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 25px "Hind Siliguri", sans-serif';
      ctx.fillText('শীর্ষ ব্যয়ের খাতসমূহ', 68, 396);

      if (topCats.length && summary.expense > 0) {
        topCats.forEach((cat, idx) => {
          const yPos = 452 + idx * 74;
          const pct = Math.round((cat.amount / summary.expense) * 100);
          ctx.fillStyle = '#1e293b';
          ctx.font = '600 21px "Hind Siliguri", sans-serif';
          ctx.fillText(`${cat.name}`, 68, yPos);

          const rightTxt = `${U().formatMoneyVisible(cat.amount)} (${U().toDigits(pct)}%)`;
          ctx.textAlign = 'right';
          ctx.fillText(rightTxt, 652, yPos);
          ctx.textAlign = 'left';

          ctx.fillStyle = '#e2e8f0';
          this._roundRect(ctx, 68, yPos + 14, 584, 14, 7);
          ctx.fill();

          ctx.fillStyle = cat.color;
          this._roundRect(ctx, 68, yPos + 14, Math.max(18, (584 * pct) / 100), 14, 7);
          ctx.fill();
        });
      } else {
        ctx.fillStyle = '#64748b';
        ctx.font = '500 22px "Hind Siliguri", sans-serif';
        ctx.fillText('এই মাসে এখনো কোনো ব্যয়ের হিসাব নেই।', 68, 470);
      }

      /* ফুটার */
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.font = '600 19px "Hind Siliguri", sans-serif';
      ctx.fillText(`মোট লেনদেন: ${U().toDigits(summary.count)}টি  •  অর্থলিপি অফলাইন অ্যাপ`, 360, 826);

      const dataUrl = canvas.toDataURL('image/png');

      const html = `
        <div style="text-align:center;">
          <img src="${dataUrl}" alt="মাসিক সামারি কার্ড" style="width:100%;border-radius:16px;border:1px solid var(--border);margin-bottom:12px;" />
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <button type="button" id="sc-download-btn" class="btn btn-primary">ছবি সেভ (PNG)</button>
            <button type="button" id="sc-share-btn" class="btn btn-secondary">শেয়ার করুন</button>
          </div>
        </div>
      `;

      U().openModal('মাসিক সামারি ছবি কার্ড', html);

      document.getElementById('sc-download-btn').onclick = () => {
        canvas.toBlob((blob) => {
          if (blob) {
            U().downloadFile(`OrthoLipi_Summary_${ym}.png`, blob, 'image/png');
            U().toast('সামারি ছবি ডাউনলোড হয়েছে');
          }
        }, 'image/png');
      };

      document.getElementById('sc-share-btn').onclick = () => {
        canvas.toBlob(async (blob) => {
          if (!blob) return;
          const file = new File([blob], `OrthoLipi_${ym}.png`, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try {
              await navigator.share({ title: 'অর্থলিপি মাসিক সামারি', files: [file] });
              return;
            } catch (_) {}
          }
          U().downloadFile(`OrthoLipi_Summary_${ym}.png`, blob, 'image/png');
          U().toast('ছবি সেভ হয়েছে—গ্যালারি থেকে হোয়াটসঅ্যাপে পাঠান');
        }, 'image/png');
      };
    },

    _roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    },

    /* -----------------------------------------------------
       11. SWIPE ACTIONS FOR TRANSACTION ROWS
       ----------------------------------------------------- */
    bindSwipeActions(containerEl, onDelete, onDuplicate) {
      if (!containerEl) return;
      let startX = 0;
      let startY = 0;
      let activeItem = null;
      let currentDx = 0;
      let isHorizontal = false;

      containerEl.addEventListener('touchstart', (e) => {
        const item = e.target.closest('.tx-swipe-wrap .tx-item');
        if (!item || e.touches.length !== 1) return;
        activeItem = item;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        currentDx = 0;
        isHorizontal = false;
        activeItem.style.transition = 'none';
      }, { passive: true });

      containerEl.addEventListener('touchmove', (e) => {
        if (!activeItem || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;

        if (!isHorizontal) {
          if (Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy) * 1.35) {
            isHorizontal = true;
          } else if (Math.abs(dy) > 14) {
            activeItem = null;
            return;
          }
        }

        if (isHorizontal) {
          currentDx = Math.max(-120, Math.min(120, dx));
          activeItem.style.transform = `translateX(${currentDx}px)`;
        }
      }, { passive: true });

      containerEl.addEventListener('touchend', () => {
        if (!activeItem) return;
        const item = activeItem;
        const dx = currentDx;
        activeItem = null;

        item.style.transition = 'transform 0.2s ease';
        item.style.transform = 'translateX(0)';

        if (isHorizontal && Math.abs(dx) >= 82) {
          const txId = item.getAttribute('data-tx-id');
          if (!txId) return;
          U().haptic(16);
          if (dx < 0 && typeof onDelete === 'function') {
            onDelete(txId);
          } else if (dx > 0 && typeof onDuplicate === 'function') {
            onDuplicate(txId);
          }
        }
      });
    }
  };
})();