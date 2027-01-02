/* =========================================================
   হিসাব প্রো v2.0 — Core UI, Splash, Privacy Mode, Streak,
   PIN + Recovery, Calculator Tx Form, Receipt Photo,
   Auto-Category, Quick Balance Sync & Swipe Undo
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;
  const IC = () => App.Icons;

  const ACCENT_COLORS = {
    emerald: '#059669',
    ocean: '#2563eb',
    purple: '#7c3aed',
    sunset: '#ea580c',
    teal: '#0d9488',
    rose: '#e11d48'
  };

  const VECTOR_ICON_CHOICES = [
    ['svg:food', 'খাবার'],
    ['svg:transport', 'যাতায়াত'],
    ['svg:homeRent', 'বাসা/বিল'],
    ['svg:shopping', 'কেনাকাটা'],
    ['svg:health', 'চিকিৎসা'],
    ['svg:edu', 'পড়াশোনা'],
    ['svg:mobile', 'মোবাইল'],
    ['svg:salary', 'বেতন'],
    ['svg:business', 'ব্যবসা'],
    ['svg:family', 'পরিবার'],
    ['svg:bonus', 'উপহার'],
    ['svg:wallet', 'নগদ'],
    ['svg:bank', 'ব্যাংক'],
    ['svg:other', 'অন্যান্য']
  ];

  /* =======================================================
     1. CORE BUSINESS LOGIC
     ======================================================= */
  App.Core = {
    parseISOLocal(iso) {
      const [y, m, d] = String(iso || U().todayISO()).slice(0, 10).split('-').map(Number);
      return new Date(y, (m || 1) - 1, d || 1);
    },

    toISOLocal(dateObj) {
      const y = dateObj.getFullYear();
      const m = String(dateObj.getMonth() + 1).padStart(2, '0');
      const d = String(dateObj.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    },

    advanceRecurringDate(isoDate, frequency) {
      const d = this.parseISOLocal(isoDate);
      if (frequency === 'daily') {
        d.setDate(d.getDate() + 1);
      } else if (frequency === 'weekly') {
        d.setDate(d.getDate() + 7);
      } else {
        const origDay = d.getDate();
        d.setDate(1);
        d.setMonth(d.getMonth() + 1);
        const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
        d.setDate(Math.min(origDay, maxDay));
      }
      return this.toISOLocal(d);
    },

    async processDueRecurring() {
      const today = U().todayISO();
      let generatedCount = 0;

      for (const rec of S().recurring) {
        if (!rec.enabled || !rec.nextDueDate) continue;
        let guard = 0;
        let updated = false;

        while (rec.nextDueDate <= today && guard < 12) {
          const wallets = S().wallets.filter((w) => w.accountId === rec.accountId);
          const walletId = wallets.some((w) => w.id === rec.walletId)
            ? rec.walletId
            : (wallets[0] ? wallets[0].id : '');
          if (!walletId) break;

          const tx = {
            id: U().uid('tx'),
            accountId: rec.accountId,
            type: rec.type,
            amount: U().safeNum(rec.amount),
            categoryId: rec.categoryId,
            walletId,
            date: rec.nextDueDate,
            note: `${rec.title} (অটো রিপিট)`,
            tags: App.Premium ? App.Premium.extractTags(rec.title) : [],
            createdAt: new Date().toISOString()
          };
          await DB().put('transactions', tx);
          S().transactions.unshift(tx);

          rec.nextDueDate = this.advanceRecurringDate(rec.nextDueDate, rec.frequency);
          updated = true;
          generatedCount++;
          guard++;
        }

        if (updated) await DB().put('recurring', rec);
      }

      if (generatedCount > 0) {
        S().transactions.sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));
        U().toast(`${U().toDigits(generatedCount)}টি রিপিট লেনদেন স্বয়ংক্রিয়ভাবে যুক্ত হয়েছে`);
      }
    },

    async switchAccount(accountId) {
      if (!S().accounts.some((a) => a.id === accountId)) return;
      S().activeAccountId = accountId;
      await S().saveSetting('activeAccountId', accountId);
      App.UI.refreshAll();
      const acc = S().accounts.find((a) => a.id === accountId);
      U().toast(`"${acc.name}" একাউন্ট চালু করা হয়েছে`);
    },

    async saveTransaction(tx) {
      await DB().put('transactions', tx);
      const idx = S().transactions.findIndex((t) => t.id === tx.id);
      if (idx >= 0) S().transactions[idx] = tx;
      else S().transactions.unshift(tx);
      S().transactions.sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));
    },

    async deleteTransactionWithUndo(txId) {
      const removed = S().transactions.find((t) => t.id === txId);
      if (!removed) return;
      await DB().delete('transactions', txId);
      S().transactions = S().transactions.filter((t) => t.id !== txId);
      App.UI.refreshAll();

      U().toast('লেনদেন মুছে ফেলা হয়েছে', async () => {
        await App.Core.saveTransaction(removed);
        U().haptic(12);
        App.UI.refreshAll();
        U().toast('লেনদেন পুনরায় ফিরিয়ে আনা হয়েছে');
      });
    },

    async duplicateTransaction(txId) {
      const orig = S().transactions.find((t) => t.id === txId);
      if (!orig) return;
      const copy = {
        ...orig,
        id: U().uid('tx'),
        date: U().todayISO(),
        createdAt: new Date().toISOString()
      };
      await this.saveTransaction(copy);
      U().haptic(15);
      App.UI.refreshAll();
      U().toast('আজকের তারিখে কপি যুক্ত হয়েছে');
    }
  };

  /* =======================================================
     2. CORE UI SHELL, THEME, FONT, PIN LOCK + RECOVERY
     ======================================================= */
  let pinBuffer = '';

  App.UI = {
    _suppressClickUntil: 0,

    initIcons() {
      document.querySelectorAll('.nav-icon[data-icon]').forEach((el) => {
        const key = el.getAttribute('data-icon');
        if (IC()[key]) el.innerHTML = IC()[key];
      });
      const quickBtn = document.getElementById('quick-entry-top-btn');
      if (quickBtn) quickBtn.innerHTML = IC().bolt;
      const pinLogo = document.getElementById('pin-logo-icon');
      if (pinLogo) pinLogo.innerHTML = IC().lock;
    },

    applyTheme() {
      const theme = S().settings.theme === 'dark' ? 'dark' : 'light';
      const accent = ACCENT_COLORS[S().settings.accent] ? S().settings.accent : 'emerald';
      const fontSize = ['sm', 'md', 'lg'].includes(S().settings.fontSize) ? S().settings.fontSize : 'md';

      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.setAttribute('data-accent', accent);
      document.documentElement.setAttribute('data-font', fontSize);

      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme && document.documentElement.getAttribute('data-v303-ctx-bar') !== 'on') {
        metaTheme.setAttribute('content', ACCENT_COLORS[accent]);
      }

      const darkBtn = document.getElementById('dark-mode-btn');
      if (darkBtn) darkBtn.innerHTML = theme === 'dark' ? IC().sun : IC().moon;
    },

    updateHeader() {
      const activeAcc = S().accounts.find((a) => a.id === S().activeAccountId);
      const nameEl = document.getElementById('active-account-name');
      if (nameEl) nameEl.textContent = activeAcc ? activeAcc.name : 'ব্যক্তিগত হিসাব';

      const avatarBtn = document.getElementById('profile-avatar-btn');
      if (avatarBtn) {
        const avatar = S().settings.profileAvatar;
        const pName = (S().settings.profileName || 'ব').trim();
        if (avatar) {
          avatarBtn.innerHTML = `<img src="${U().escapeHtml(avatar)}" alt="প্রোফাইল" referrerpolicy="no-referrer" onerror="this.replaceWith('আ')" />`;
        } else {
          avatarBtn.innerHTML = `<span id="header-avatar-text">${U().escapeHtml(pName.charAt(0) || 'ব')}</span>`;
        }
      }
    },

    initPinLock() {
      const overlay = document.getElementById('pin-lock-screen');
      const keypad = document.getElementById('pin-keypad');
      const dots = () => document.querySelectorAll('#pin-dots .pin-dot');
      const errEl = document.getElementById('pin-error');
      const forgotBtn = document.getElementById('pin-forgot-btn');

      const isEn = Boolean((S() && S().settings && S().settings.appLang === 'en') || document.documentElement.getAttribute('lang') === 'en');
      const pt = overlay && overlay.querySelector('.pin-title');
      const ps = overlay && overlay.querySelector('.pin-subtitle');
      const pc = keypad && keypad.querySelector('.pin-key[data-key="clear"]');
      if (pt) pt.textContent = isEn ? 'Ortho Lipi is Locked' : 'অর্থলিপি লক করা আছে';
      if (ps) ps.textContent = isEn ? 'Enter your 4-digit PIN to continue' : 'প্রবেশ করতে আপনার ৪ সংখ্যার পিন দিন';
      if (pc) pc.textContent = isEn ? 'Clear' : 'মুছুন';
      if (forgotBtn) forgotBtn.textContent = isEn ? 'Forgot PIN? Recover' : 'পিন ভুলে গেছেন? রিকভারি করুন';

      if (!S().settings.pinEnabled || !/^\d{4}$/.test(String(S().settings.pinCode || ''))) {
        overlay.classList.add('hidden');
        document.documentElement.removeAttribute('data-boot-pin-pending');
        return;
      }

      /* রিকভারি বক্স আগে থাকলে সরিয়ে স্বাভাবিক পিন প্যাড দেখানো */
      const oldRec = document.getElementById('pin-recovery-inline');
      if (oldRec) oldRec.remove();
      keypad.classList.remove('hidden');
      document.getElementById('pin-dots').classList.remove('hidden');

      const unusedRecCodes = Array.isArray(S().settings.recoveryCodes) ? S().settings.recoveryCodes.filter((c) => c && !c.used) : [];
      const hasRecovery = Boolean((S().settings.pinRecoveryQuestion && S().settings.pinRecoveryAnswer) || unusedRecCodes.length > 0);
      if (forgotBtn) {
        forgotBtn.classList.toggle('hidden', !hasRecovery);
        forgotBtn.onclick = () => this._showPinRecoveryInline();
      }

      pinBuffer = '';
      errEl.textContent = '';
      overlay.classList.remove('hidden');
      overlay.setAttribute('aria-hidden', 'false');
      document.documentElement.removeAttribute('data-boot-pin-pending');

      const updateDots = () => {
        dots().forEach((dot, idx) => dot.classList.toggle('filled', idx < pinBuffer.length));
      };
      updateDots();

      keypad.onclick = (e) => {
        const btn = e.target.closest('.pin-key');
        if (!btn) return;
        U().haptic(8);
        const key = btn.getAttribute('data-key');
        errEl.textContent = '';

        if (key === 'clear') pinBuffer = '';
        else if (key === 'back') pinBuffer = pinBuffer.slice(0, -1);
        else if (pinBuffer.length < 4) pinBuffer += key;
        updateDots();

        if (pinBuffer.length === 4) {
          if (pinBuffer === String(S().settings.pinCode)) {
            overlay.classList.add('hidden');
            overlay.setAttribute('aria-hidden', 'true');
            pinBuffer = '';
            updateDots();
          } else {
            U().haptic(35);
            const curEn = Boolean((S() && S().settings && S().settings.appLang === 'en') || document.documentElement.getAttribute('lang') === 'en');
            errEl.textContent = curEn ? 'Incorrect PIN! Please try again.' : 'পিন সঠিক নয়! আবার চেষ্টা করুন।';
            if (typeof window.__recordSecAudit === 'function') window.__recordSecAudit('pin_fail', curEn ? 'Incorrect PIN attempt' : 'ভুল পিন চেষ্টা');
            pinBuffer = '';
            setTimeout(updateDots, 180);
          }
        }
      };
    },

    _showPinRecoveryInline() {
      const card = document.querySelector('#pin-lock-screen .pin-card');
      const keypad = document.getElementById('pin-keypad');
      const dots = document.getElementById('pin-dots');
      const forgotBtn = document.getElementById('pin-forgot-btn');
      if (!card) return;
      const isEn = Boolean((S() && S().settings && S().settings.appLang === 'en') || document.documentElement.getAttribute('lang') === 'en');
      const hasQ = Boolean(S().settings.pinRecoveryQuestion && S().settings.pinRecoveryAnswer);
      const unusedCodes = Array.isArray(S().settings.recoveryCodes) ? S().settings.recoveryCodes.filter((c) => c && !c.used) : [];

      keypad.classList.add('hidden');
      dots.classList.add('hidden');
      if (forgotBtn) forgotBtn.classList.add('hidden');

      const box = document.createElement('div');
      box.id = 'pin-recovery-inline';
      box.style.marginTop = '16px';
      box.style.textAlign = 'left';
      box.innerHTML = `
        <div class="card">
          ${hasQ ? `
            <div class="setting-sub" style="margin-bottom:4px;">${isEn ? 'Your secret question:' : 'আপনার গোপন প্রশ্ন:'}</div>
            <div style="font-weight:700;margin-bottom:10px;">${U().escapeHtml(S().settings.pinRecoveryQuestion)}</div>
          ` : `
            <div class="setting-sub" style="margin-bottom:8px;">${isEn ? 'Enter one of your 6 one-time Emergency Recovery Codes (OL-XXXX-XXXX):' : 'আপনার ৬টি ওয়ান-টাইম ইমার্জেন্সি রিকভারি কোডের একটি দিন (OL-XXXX-XXXX):'}</div>
          `}
          <div class="form-group">
            <input type="text" id="pin-rec-ans-input" class="form-control" placeholder="${hasQ ? (unusedCodes.length ? (isEn ? 'Secret answer OR Recovery Code (OL-...)' : 'গোপন উত্তর অথবা রিকভারি কোড (OL-...)') : (isEn ? 'Enter your answer' : 'সঠিক উত্তর লিখুন')) : 'OL-XXXX-XXXX'}" autocomplete="off" />
          </div>
          ${unusedCodes.length ? `<div class="setting-sub" style="margin:-4px 0 8px;font-size:0.74rem;">${isEn ? `${unusedCodes.length} one-time recovery code(s) available` : `${unusedCodes.length}টি ওয়ান-টাইম রিকভারি কোড সক্রিয় আছে`}</div>` : ''}
          <p id="pin-rec-err" style="color:var(--expense);font-size:0.84rem;min-height:18px;margin-bottom:8px;"></p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" id="pin-rec-back" class="btn btn-secondary btn-sm">${isEn ? 'Back' : 'ফিরে যান'}</button>
            <button type="button" id="pin-rec-verify" class="btn btn-primary btn-sm">${isEn ? 'Unlock' : 'আনলক করুন'}</button>
          </div>
        </div>
      `;
      card.appendChild(box);

      document.getElementById('pin-rec-back').onclick = () => this.initPinLock();
      document.getElementById('pin-rec-verify').onclick = async () => {
        const raw = document.getElementById('pin-rec-ans-input').value.trim();
        const given = raw.toLowerCase();
        const givenCode = raw.toUpperCase().replace(/\s+/g, '');
        const saved = String(S().settings.pinRecoveryAnswer || '').trim().toLowerCase();

        const codesArr = Array.isArray(S().settings.recoveryCodes) ? S().settings.recoveryCodes.map((c) => Object.assign({}, c)) : [];
        const codeMatch = codesArr.find((c) => c && !c.used && String(c.code || '').toUpperCase() === givenCode);

        if ((given && saved && given === saved) || codeMatch) {
          if (codeMatch) {
            codeMatch.used = true;
            codeMatch.usedAt = Date.now();
            await S().saveSetting('recoveryCodes', codesArr);
          }
          await S().saveSetting('pinEnabled', false);
          await S().saveSetting('pinCode', '');
          document.getElementById('pin-lock-screen').classList.add('hidden');
          if (typeof window.__recordSecAudit === 'function') {
            window.__recordSecAudit('rec_used', codeMatch
              ? (isEn ? `Unlocked via one-time code ${codeMatch.code}` : `ওয়ান-টাইম কোডে (${codeMatch.code}) আনলক`)
              : (isEn ? 'Unlocked via secret question' : 'গোপন প্রশ্নে পিন রিকভারি'));
          }
          U().toast(isEn ? 'PIN reset! Set a new PIN in Settings.' : 'পিন রিসেট হয়েছে! সেটিংস থেকে নতুন পিন দিন।');
          this.refreshAll();
        } else {
          document.getElementById('pin-rec-err').textContent = isEn ? 'Incorrect answer or recovery code.' : 'উত্তর বা রিকভারি কোড সঠিক হয়নি।';
        }
      };
    },

    switchTab(tabName) {
      U().haptic(6);
      S().activeTab = tabName;
      document.querySelectorAll('.tab-view').forEach((v) => v.classList.remove('active'));
      const target = document.getElementById(`view-${tabName}`);
      if (target) target.classList.add('active');

      document.querySelectorAll('#bottom-nav .nav-item').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
      });

      const fab = document.getElementById('fab-quick-add');
      if (fab) fab.classList.toggle('hidden', tabName === 'more');

      document.getElementById('main-content').scrollTop = 0;
      this.renderActiveTab();
    },

    refreshAll() {
      this.applyTheme();
      this.updateHeader();
      this.renderActiveTab();
    },

    renderActiveTab() {
      const tab = S().activeTab;
      if (tab === 'home') this.renderHome();
      else if (tab === 'transactions' && App.Finance) App.Finance.renderTransactions();
      else if (tab === 'reports' && App.Finance) App.Finance.renderReports();
      else if (tab === 'tools' && App.Tools) App.Tools.renderTools();
      else if (tab === 'more' && App.Tools) App.Tools.renderMore();
    },

    async togglePrivacyMode() {
      U().haptic(10);
      await S().saveSetting('privacyMode', !S().settings.privacyMode);
      this.refreshAll();
    },

    /* =======================================================
       3. HOME DASHBOARD & CUSTOMIZABLE WIDGETS
       ======================================================= */
    renderHome() {
      const container = document.getElementById('view-home');
      const widgets = S().settings.homeWidgets || [];
      const curMonth = U().currentMonthKey();
      const summary = S().getMonthSummary(curMonth);
      const totalBalance = S().getTotalBalance();
      const wallets = S().getAccountWallets();
      const recentTx = S().getAccountTransactions().slice(0, 8);
      const streak = S().getLoggingStreak();
      const isPrivate = Boolean(S().settings.privacyMode);

      let html = App.Premium ? App.Premium.getBackupReminderHTML() : '';

      widgets.forEach((w) => {
        if (!w.enabled) return;

        if (w.id === 'balance') {
          html += `
            <div class="hero-card">
              <div class="hero-top-row">
                <span class="hero-label">মোট ব্যালেন্স (${U().formatMonthBn(curMonth)})</span>
                <button type="button" class="section-action" style="color:#fff;opacity:0.92;font-size:0.78rem;" onclick="App.UI.openWidgetCustomizerModal()">উইজেট সাজান</button>
              </div>
              <div class="hero-balance-row">
                <div class="hero-balance">${U().formatMoney(totalBalance)}</div>
                <button type="button" class="eye-toggle-btn" title="ব্যালেন্স লুকান / দেখান" onclick="App.UI.togglePrivacyMode()">
                  ${isPrivate ? IC().eyeOff : IC().eye}
                </button>
              </div>
              ${streak > 0 ? `
                <div class="streak-pill">
                  ${IC().render('svg:flame', 'ui-svg ui-svg-sm')}
                  <span>টানা ${U().toDigits(streak)} দিন হিসাব রেখেছেন</span>
                </div>
              ` : ''}
              <div class="hero-stats">
                <div class="hero-stat-box">
                  <div class="hero-stat-title">⬇ এই মাসের আয়</div>
                  <div class="hero-stat-val">${U().formatMoney(summary.income)}</div>
                </div>
                <div class="hero-stat-box">
                  <div class="hero-stat-title">⬆ এই মাসের ব্যয়</div>
                  <div class="hero-stat-val">${U().formatMoney(summary.expense)}</div>
                </div>
              </div>
            </div>
          `;
        }

        if (w.id === 'smartInsight' && App.Premium) {
          html += App.Premium.getSmartInsightHTML();
        }

        if (w.id === 'billRadar' && App.Premium) {
          html += App.Premium.getBillRadarHTML();
        }

        if (w.id === 'wallets') {
          html += `
            <div class="section-header">
              <span class="section-title">আমার ওয়ালেট</span>
              <button type="button" class="section-action" onclick="App.UI.openWalletsModal()">সব দেখুন / ব্যালেন্স মেলান</button>
            </div>
            <div class="h-scroll" style="margin-bottom:8px;">
              ${wallets.map((wal) => `
                <div class="wallet-chip-card" onclick="App.UI.openWalletsModal()">
                  <div class="wallet-chip-name">${IC().render(wal.icon, 'ui-svg ui-svg-sm')} ${U().escapeHtml(wal.name)}</div>
                  <div class="wallet-chip-bal">${U().formatMoney(S().getWalletBalance(wal.id))}</div>
                </div>
              `).join('')}
            </div>
          `;
        }

        if (w.id === 'quickEntry') {
          const templates = S().quickTemplates.slice(0, 6);
          html += `
            <div class="section-header">
              <span class="section-title">কুইক এন্ট্রি</span>
              <button type="button" class="section-action" onclick="App.UI.openQuickEntryModal()">ম্যানেজ করুন</button>
            </div>
            <div class="chip-bar">
              ${templates.length ? templates.map((q) => `
                <button type="button" class="chip" onclick="App.UI.applyQuickTemplate('${q.id}')">
                  <span style="width:8px;height:8px;border-radius:50%;background:${q.type === 'income' ? 'var(--income)' : 'var(--expense)'};"></span>
                  ${U().escapeHtml(q.title)} (${U().formatMoney(q.amount)})
                </button>
              `).join('') : `<button type="button" class="chip" onclick="App.UI.openQuickEntryModal()">+ কুইক শর্টকাট তৈরি করুন</button>`}
            </div>
          `;
        }

        if (w.id === 'budgetAlert') {
          const monthBudgets = S().budgets.filter((b) => b.accountId === S().activeAccountId && b.monthKey === curMonth);
          if (monthBudgets.length) {
            const monthTx = S().getMonthTransactions(curMonth).filter((t) => t.type === 'expense');
            const rows = monthBudgets.map((b) => {
              const spent = monthTx.filter((t) => t.categoryId === b.categoryId).reduce((acc, t) => acc + U().safeNum(t.amount), 0);
              const limit = U().safeNum(b.limit);
              const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
              return { b, spent, limit, pct };
            }).sort((a, b) => b.pct - a.pct).slice(0, 2);

            html += `
              <div class="section-header">
                <span class="section-title">বাজেট অবস্থা</span>
                <button type="button" class="section-action" onclick="App.Finance.openBudgetsModal()">বিস্তারিত</button>
              </div>
              <div class="card">
                ${rows.map(({ b, spent, limit, pct }) => {
                  const cat = S().getCategory(b.categoryId);
                  const cls = pct >= 100 ? 'danger' : pct >= 80 ? 'warning' : '';
                  return `
                    <div class="pct-row">
                      <div class="pct-top">
                        <span style="display:flex;align-items:center;gap:6px;">${IC().render(cat.icon, 'ui-svg ui-svg-sm')} ${U().escapeHtml(cat.name)}</span>
                        <span>${U().formatMoney(spent)} / ${U().formatMoney(limit)} (${U().toDigits(pct)}%)</span>
                      </div>
                      <div class="pct-track"><div class="pct-fill ${cls}" style="width:${Math.min(pct, 100)}%"></div></div>
                    </div>
                  `;
                }).join('')}
              </div>
            `;
          }
        }

        if (w.id === 'debtSummary') {
          const openDebts = S().debts.filter((d) => d.accountId === S().activeAccountId && !d.settled);
          const totalReceivable = openDebts
            .filter((d) => d.type === 'receivable')
            .reduce((sum, d) => sum + Math.max(0, U().safeNum(d.amount) - U().safeNum(d.paidAmount)), 0);
          const totalPayable = openDebts
            .filter((d) => d.type === 'payable')
            .reduce((sum, d) => sum + Math.max(0, U().safeNum(d.amount) - U().safeNum(d.paidAmount)), 0);

          if (openDebts.length > 0) {
            html += `
              <div class="section-header">
                <span class="section-title">দেনা-পাওনা সারসংক্ষেপ</span>
                <button type="button" class="section-action" onclick="App.Finance.openDebtsModal()">সব দেখুন</button>
              </div>
              <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div>
                  <div class="setting-sub">মোট পাওনা (পাবো)</div>
                  <div style="font-size:1.05rem;font-weight:700;color:var(--income);">${U().formatMoney(totalReceivable)}</div>
                </div>
                <div>
                  <div class="setting-sub">মোট দেনা (দেবো)</div>
                  <div style="font-size:1.05rem;font-weight:700;color:var(--expense);">${U().formatMoney(totalPayable)}</div>
                </div>
              </div>
            `;
          }
        }

        if (w.id === 'recentTx') {
          html += `
            <div class="section-header">
              <span class="section-title">সাম্প্রতিক লেনদেন</span>
              <button type="button" class="section-action" onclick="App.UI.switchTab('transactions')">সব হিসাব</button>
            </div>
            ${recentTx.length
              ? this.renderDateGroupedTxList(recentTx)
              : `<div class="card empty-state">
                   <div class="empty-state-icon">${IC().render('svg:list', 'ui-svg ui-svg-lg')}</div>
                   <div class="empty-state-text">এখনো কোনো লেনদেন নেই। নিচের <strong>+</strong> বাটনে চাপ দিয়ে প্রথম হিসাব যোগ করুন।</div>
                 </div>`
            }
          `;
        }

        if (w.id === 'pendingTasks') {
          const pending = S().tasks.filter((t) => !t.completed).slice(0, 3);
          if (pending.length) {
            html += `
              <div class="section-header">
                <span class="section-title">বাকি টাস্ক</span>
                <button type="button" class="section-action" onclick="App.Tools.openTasksModal()">সব টাস্ক</button>
              </div>
              <div class="card">
                ${pending.map((t) => `
                  <div class="setting-row" style="padding:8px 0;">
                    <label style="display:flex;align-items:center;gap:10px;cursor:pointer;flex:1;">
                      <input type="checkbox" onchange="App.UI.toggleTaskFromHome('${t.id}')" style="width:18px;height:18px;" />
                      <span>${U().escapeHtml(t.title)}</span>
                    </label>
                    ${t.priority === 'high' ? '<span class="badge badge-expense">জরুরি</span>' : ''}
                  </div>
                `).join('')}
              </div>
            `;
          }
        }
      });

      if (!html) {
        html = `
          <div class="card empty-state">
            <p class="empty-state-text">সব হোম উইজেট বন্ধ করা আছে।</p>
            <button type="button" class="btn btn-primary btn-sm" style="margin-top:12px;" onclick="App.UI.openWidgetCustomizerModal()">উইজেট চালু করুন</button>
          </div>
        `;
      }

      container.innerHTML = html;
    },

    async toggleTaskFromHome(taskId) {
      const task = S().tasks.find((t) => t.id === taskId);
      if (!task) return;
      U().haptic(14);
      task.completed = !task.completed;
      await DB().put('tasks', task);
      U().toast('টাস্ক সম্পন্ন হয়েছে');
      this.renderHome();
    },

    /* তারিখ অনুযায়ী গ্রুপিং + সোয়াইপ সাপোর্ট */
    renderDateGroupedTxList(txList) {
      if (!txList.length) return '';
      const groups = [];
      const map = {};

      txList.forEach((tx) => {
        const key = tx.date || 'unknown';
        if (!map[key]) {
          map[key] = { date: key, inc: 0, exp: 0, items: [] };
          groups.push(map[key]);
        }
        if (tx.type === 'income') map[key].inc += U().safeNum(tx.amount);
        if (tx.type === 'expense') map[key].exp += U().safeNum(tx.amount);
        map[key].items.push(tx);
      });

      return groups.map((g) => {
        const parts = [];
        if (g.inc > 0) parts.push(`আয় ${U().formatMoney(g.inc)}`);
        if (g.exp > 0) parts.push(`ব্যয় ${U().formatMoney(g.exp)}`);
        return `
          <div class="tx-date-header">
            <span>${U().formatRelativeDayBn(g.date)}</span>
            <span>${parts.join(' • ')}</span>
          </div>
          <div class="tx-list" style="margin-bottom:6px;">
            ${g.items.map((t) => this.renderTxItem(t, true)).join('')}
          </div>
        `;
      }).join('');
    },

    renderTxItem(tx, swipeable = false) {
      const wallet = S().getWallet(tx.walletId);
      let iconHtml = IC().render('svg:other');
      let title = '';
      let sub = '';
      let sign = '';

      if (tx.type === 'transfer') {
        const toWal = S().getWallet(tx.toWalletId);
        iconHtml = IC().render('svg:transfer');
        title = `${wallet.name} ➔ ${toWal.name}`;
        sub = `${U().formatDateBn(tx.date)}${tx.note ? ' • ' + tx.note : ''}`;
      } else {
        const cat = S().getCategory(tx.categoryId);
        iconHtml = IC().render(cat.icon);
        title = tx.note ? tx.note : cat.name;
        sub = `${cat.name} • ${wallet.name}`;
        sign = tx.type === 'income' ? '+' : '-';
      }

      const tags = App.Premium ? App.Premium.getTxTags(tx) : [];
      const receiptBadge = tx.receiptImage ? `<span title="রিসিট ছবি আছে" style="color:var(--primary);">${IC().render('svg:camera', 'ui-svg ui-svg-sm')}</span>` : '';

      const itemHtml = `
        <div class="tx-item" data-tx-id="${U().escapeHtml(tx.id)}" onclick="App.UI.openTransactionModal('${U().escapeHtml(tx.id)}')">
          <div class="tx-icon ${tx.type}">${iconHtml}</div>
          <div class="tx-info">
            <div class="tx-title">${U().escapeHtml(title)} ${receiptBadge}</div>
            <div class="tx-meta">${U().escapeHtml(sub)}</div>
            ${tags.length ? `<div class="tx-tags-inline">${tags.slice(0, 3).map((tg) => `<span class="tag-pill">${U().escapeHtml(tg)}</span>`).join('')}</div>` : ''}
          </div>
          <div class="tx-amount ${tx.type}">${sign}${U().formatMoney(tx.amount)}</div>
        </div>
      `;

      if (!swipeable) return itemHtml;

      return `
        <div class="tx-swipe-wrap">
          <div class="tx-swipe-bg">
            <span>${IC().render('svg:copy', 'ui-svg ui-svg-sm')} কপি</span>
            <span>মুছুন ✕</span>
          </div>
          ${itemHtml}
        </div>
      `;
    },

    /* =======================================================
       4. ADD / EDIT / DUPLICATE TRANSACTION + CALCULATOR + RECEIPT
       ======================================================= */
    openTransactionModal(txId = null, prefillDate = null) {
      if (Date.now() < this._suppressClickUntil) return;

      const existing = txId ? S().transactions.find((t) => t.id === txId) : null;
      const wallets = S().getAccountWallets();
      if (!wallets.length) {
        U().toast('প্রথমে একটি ওয়ালেট তৈরি করুন');
        this.openWalletsModal();
        return;
      }

      const initialType = existing ? existing.type : 'expense';
      const initialDate = existing ? existing.date : (prefillDate || U().todayISO());
      let pendingReceipt = existing ? (existing.receiptImage || '') : '';
      let userPickedCategoryManually = Boolean(existing);

      const isEnUI = Boolean((S() && S().settings && S().settings.appLang === 'en') || document.documentElement.getAttribute('lang') === 'en');
      const TL = (bn, en) => (isEnUI ? en : bn);
      const curSym = (S() && S().settings && S().settings.currencySymbol) || '৳';
      const trW = (nm) => {
        if (!isEnUI) return nm;
        const m = { 'নগদ টাকা': 'Cash', 'বিকাশ': 'bKash', 'নগদ': 'Nagad', 'রকেট': 'Rocket', 'ব্যাংক': 'Bank' };
        return m[nm] || nm;
      };

      const html = `
        <form id="tx-form" class="v371-tx-form">
          <div class="segment v371-tx-seg" id="tx-type-segment">
            <button type="button" class="segment-btn" data-type="expense">${TL('ব্যয়', 'Expense')}</button>
            <button type="button" class="segment-btn" data-type="income">${TL('আয়', 'Income')}</button>
            <button type="button" class="segment-btn" data-type="transfer">${TL('ট্রান্সফার', 'Transfer')}</button>
          </div>
          <input type="hidden" id="tx-type" value="${initialType}" />

          <!-- Bank-Style Hero Amount Box + 1-Tap Quick Amounts -->
          <div class="form-group v371-amt-group">
            <div class="v371-amt-box">
              <span class="v371-amt-sym">${U().escapeHtml(curSym)}</span>
              <input type="text" inputmode="decimal" id="tx-amount" class="v371-amt-inp" placeholder="0" required value="${existing ? existing.amount : ''}" autocomplete="off" />
              <button type="button" id="tx-calc-toggle" class="v371-calc-ico" aria-label="${TL('ক্যালকুলেটর', 'Calculator')}" title="${TL('ক্যালকুলেটর', 'Calculator')}">
                ${IC().render('svg:calc', 'ui-svg ui-svg-sm')}
              </button>
            </div>
            <div class="v371-qamt-row">
              ${[50, 100, 500, 1000].map((v) => `<button type="button" class="v371-qamt-pill" data-qamt="${v}">+${U().escapeHtml(curSym)}${v}</button>`).join('')}
            </div>
            ${App.Premium ? App.Premium.renderCalculatorHTML('tx-calc-pad') : ''}
          </div>

          <!-- Clean Note Input -->
          <div class="form-group v371-field-tight">
            <input type="text" id="tx-note" class="form-control" placeholder="${TL('বিবরণ বা #ট্যাগ লিখুন (যেমন: দুপুরের খাবার)', 'Add note or #tag (e.g. Lunch)')}" value="${existing ? U().escapeHtml(existing.note || '') : ''}" autocomplete="off" />
          </div>

          <!-- Category + Quick Add Category -->
          <div class="form-group v371-field-tight" id="tx-cat-group">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <label class="form-label" style="margin:0;">${TL('ক্যাটাগরি', 'Category')} <span id="auto-cat-hint" style="color:var(--primary);font-weight:700;"></span></label>
              <button type="button" class="section-action" style="font-size:0.74rem;" onclick="App.UI.openCategoriesModal()">+ ${TL('নতুন', 'New')}</button>
            </div>
            <select id="tx-category" class="form-control"></select>
          </div>

          <!-- Wallet + Date Row -->
          <div class="form-row v371-field-tight">
            <div class="form-group" style="margin:0;">
              <label class="form-label" id="tx-wallet-label">${TL('ওয়ালেট', 'Wallet')}</label>
              <select id="tx-wallet" class="form-control">
                ${wallets.map((w) => `<option value="${w.id}" ${(existing ? existing.walletId : ((S().settings && S().settings.defaultWalletId) || '')) === w.id ? 'selected' : ''}>${U().escapeHtml(trW(w.name))}</option>`).join('')}
              </select>
            </div>
            <div class="form-group ${initialType === 'transfer' ? '' : 'hidden'}" id="tx-to-wallet-group" style="margin:0;">
              <label class="form-label">${TL('প্রাপক ওয়ালেট', 'To Wallet')}</label>
              <select id="tx-to-wallet" class="form-control">
                ${wallets.map((w, idx) => `<option value="${w.id}" ${(existing && existing.toWalletId === w.id) || (!existing && idx === 1) ? 'selected' : ''}>${U().escapeHtml(trW(w.name))}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="margin:0;">
              <label class="form-label">${TL('তারিখ', 'Date')}</label>
              <input type="date" id="tx-date" class="form-control" required value="${initialDate}" />
            </div>
          </div>

          <!-- Compact Receipt Row -->
          <div class="form-group v371-field-tight">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <label class="v371-rcpt-btn">
                ${IC().render('svg:camera', 'ui-svg ui-svg-sm')}
                <span>${pendingReceipt ? TL('রসিদ বদলান', 'Change Receipt') : TL('রসিদ ছবি', 'Attach Receipt')}</span>
                <input type="file" id="tx-receipt-input" accept="image/*" style="display:none;" />
              </label>
              <button type="button" id="tx-receipt-remove" class="btn btn-danger btn-sm ${pendingReceipt ? '' : 'hidden'}">${TL('মুছুন', 'Remove')}</button>
            </div>
            <div id="tx-receipt-preview-wrap">
              ${pendingReceipt ? `<img src="${pendingReceipt}" alt="Receipt" class="receipt-thumb" />` : ''}
            </div>
          </div>

          <div style="display:flex;gap:8px;margin-top:10px;">
            ${existing ? `<button type="button" id="tx-delete-btn" class="btn btn-danger btn-sm" style="flex:0 0 72px;">${TL('মুছুন', 'Delete')}</button>` : ''}
            ${existing ? `<button type="button" id="tx-dup-btn" class="btn btn-secondary btn-sm" style="flex:0 0 72px;">${TL('কপি', 'Copy')}</button>` : ''}
            <button type="submit" class="btn btn-primary btn-block" style="min-height:44px;font-weight:700;border-radius:13px;">${existing ? TL('আপডেট করুন', 'Update') : TL('সেভ করুন', 'Save')}</button>
          </div>
        </form>
      `;

      U().openModal(existing ? TL('লেনদেন সম্পাদনা', 'Edit Transaction') : TL('নতুন লেনদেন', 'New Transaction'), html);

      document.querySelectorAll('.v371-qamt-pill').forEach((btn) => {
        btn.onclick = () => {
          U().haptic(7);
          const addV = Number(btn.getAttribute('data-qamt')) || 0;
          const inp = document.getElementById('tx-amount');
          if (!inp) return;
          const cur = U().safeNum(U().normalizeDigits(inp.value));
          inp.value = String(Math.round((cur + addV) * 100) / 100);
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        };
      });

      if (App.Premium) App.Premium.bindCalculator('tx-amount', 'tx-calc-toggle', 'tx-calc-pad');

      const typeInput = document.getElementById('tx-type');
      const catGroup = document.getElementById('tx-cat-group');
      const catSelect = document.getElementById('tx-category');
      const toWalGroup = document.getElementById('tx-to-wallet-group');
      const walLabel = document.getElementById('tx-wallet-label');
      const noteInput = document.getElementById('tx-note');
      const autoHint = document.getElementById('auto-cat-hint');

      const syncTypeUI = (type) => {
        typeInput.value = type;
        document.querySelectorAll('#tx-type-segment .segment-btn').forEach((btn) => {
          btn.classList.remove('active', 'active-expense', 'active-income');
          if (btn.getAttribute('data-type') === type) {
            btn.classList.add(type === 'expense' ? 'active-expense' : type === 'income' ? 'active-income' : 'active');
          }
        });

        if (type === 'transfer') {
          catGroup.classList.add('hidden');
          toWalGroup.classList.remove('hidden');
          walLabel.textContent = 'যে ওয়ালেট থেকে';
        } else {
          catGroup.classList.remove('hidden');
          toWalGroup.classList.add('hidden');
          walLabel.textContent = 'ওয়ালেট';
          const cats = S().categories.filter((c) => c.type === type);
          catSelect.innerHTML = cats.map((c) =>
            `<option value="${c.id}" ${existing && existing.categoryId === c.id ? 'selected' : ''}>${U().escapeHtml(c.name)}</option>`
          ).join('');
        }
      };

      syncTypeUI(initialType);

      document.getElementById('tx-type-segment').onclick = (e) => {
        const btn = e.target.closest('.segment-btn');
        if (!btn) return;
        U().haptic(8);
        syncTypeUI(btn.getAttribute('data-type'));
      };

      catSelect.onchange = () => {
        userPickedCategoryManually = true;
        if (autoHint) autoHint.textContent = '';
      };

      /* স্মার্ট অটো-ক্যাটাগরি */
      noteInput.oninput = () => {
        if (userPickedCategoryManually || !App.Premium) return;
        const guessed = App.Premium.guessCategoryFromNote(noteInput.value, typeInput.value);
        if (guessed && catSelect.value !== guessed) {
          catSelect.value = guessed;
          if (autoHint) autoHint.textContent = '(অটো সিলেক্ট)';
        }
      };

      /* রিসিট ছবি কম্প্রেশন ও প্রিভিউ */
      document.getElementById('tx-receipt-input').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const maxW = 720;
            const scale = Math.min(1, maxW / img.width);
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            pendingReceipt = canvas.toDataURL('image/jpeg', 0.72);
            document.getElementById('tx-receipt-preview-wrap').innerHTML = `<img src="${pendingReceipt}" alt="রিসিট" class="receipt-thumb" />`;
            document.getElementById('tx-receipt-remove').classList.remove('hidden');
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      };

      document.getElementById('tx-receipt-remove').onclick = () => {
        pendingReceipt = '';
        document.getElementById('tx-receipt-preview-wrap').innerHTML = '';
        document.getElementById('tx-receipt-remove').classList.add('hidden');
      };

      if (existing) {
        document.getElementById('tx-delete-btn').onclick = async () => {
          U().closeModal();
          await App.Core.deleteTransactionWithUndo(existing.id);
        };
        document.getElementById('tx-dup-btn').onclick = async () => {
          U().closeModal();
          await App.Core.duplicateTransaction(existing.id);
        };
      }

      let txSubmitting = false;
      document.getElementById('tx-form').onsubmit = async (e) => {
        e.preventDefault();
        if (txSubmitting) return;
        const type = typeInput.value;
        const rawAmount = document.getElementById('tx-amount').value;
        const amount = U().evalMathExpr(rawAmount);
        const walletId = document.getElementById('tx-wallet').value;
        const toWalletId = document.getElementById('tx-to-wallet').value;
        const date = document.getElementById('tx-date').value || U().todayISO();
        const note = noteInput.value.trim();

        if (amount <= 0) {
          U().toast('সঠিক টাকার পরিমাণ লিখুন');
          return;
        }
        if (type === 'transfer') {
          if (wallets.length < 2) {
            U().toast('ট্রান্সফারের জন্য অন্তত ২টি ওয়ালেট প্রয়োজন');
            return;
          }
          if (walletId === toWalletId) {
            U().toast('একই ওয়ালেটে ট্রান্সফার করা যাবে না');
            return;
          }
        }

        txSubmitting = true;
        const submitBtn = e.target.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;
        try {
          const txObj = {
            id: existing ? existing.id : U().uid('tx'),
            accountId: S().activeAccountId,
            type,
            amount,
            categoryId: type === 'transfer' ? '' : catSelect.value,
            walletId,
            toWalletId: type === 'transfer' ? toWalletId : '',
            date,
            note,
            tags: App.Premium ? App.Premium.extractTags(note) : [],
            receiptImage: pendingReceipt,
            ...(existing && existing.debtId ? { debtId: existing.debtId } : {}),
            createdAt: existing ? existing.createdAt : new Date().toISOString()
          };

          await App.Core.saveTransaction(txObj);
          U().haptic(16);
          U().closeModal();
          U().toast(existing ? 'লেনদেন আপডেট হয়েছে' : 'লেনদেন সফলভাবে সেভ হয়েছে');
          this.refreshAll();
        } finally {
          txSubmitting = false;
          if (submitBtn) submitBtn.disabled = false;
        }
      };
    },

    /* =======================================================
       5. QUICK ENTRY PRESETS MODAL
       ======================================================= */
    async applyQuickTemplate(templateId) {
      const q = S().quickTemplates.find((item) => item.id === templateId);
      if (!q) return;
      const accWallets = S().getAccountWallets();
      const walletId = accWallets.some((w) => w.id === q.walletId)
        ? q.walletId
        : (accWallets[0] ? accWallets[0].id : '');
      if (!walletId) {
        U().toast('কোনো ওয়ালেট পাওয়া যায়নি');
        return;
      }

      const tx = {
        id: U().uid('tx'),
        accountId: S().activeAccountId,
        type: q.type,
        amount: U().safeNum(q.amount),
        categoryId: q.categoryId,
        walletId,
        date: U().todayISO(),
        note: q.title,
        tags: App.Premium ? App.Premium.extractTags(q.title) : [],
        createdAt: new Date().toISOString()
      };
      await App.Core.saveTransaction(tx);
      U().haptic(14);
      U().toast(`"${q.title}" (${U().formatMoneyVisible(q.amount)}) যুক্ত হয়েছে`);
      this.refreshAll();
    },

    openQuickEntryModal() {
      const list = S().quickTemplates;
      const wallets = S().getAccountWallets();
      const cats = S().categories;

      const html = `
        <div style="margin-bottom:16px;">
          <p class="setting-sub" style="margin-bottom:10px;">যেকোনো শর্টকাটে ১ বার ট্যাপ করলেই আজকের তারিখে হিসাব যুক্ত হয়ে যাবে:</p>
          ${list.length ? list.map((q) => `
            <div class="tx-item" style="margin-bottom:8px;">
              <div class="tx-info" onclick="App.UI.applyQuickTemplate('${q.id}');App.Utils.closeModal();" style="cursor:pointer;">
                <div class="tx-title">${U().escapeHtml(q.title)}</div>
                <div class="tx-meta">${q.type === 'income' ? 'আয়' : 'ব্যয়'} • ${U().formatMoneyVisible(q.amount)}</div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" onclick="App.UI.applyQuickTemplate('${q.id}')">যুক্ত</button>
              <button type="button" class="btn btn-danger btn-sm" onclick="App.UI.deleteQuickTemplate('${q.id}')">✕</button>
            </div>
          `).join('') : '<div class="empty-state-text" style="text-align:center;padding:10px;">কোনো শর্টকাট নেই</div>'}
        </div>

        <hr style="border:none;border-top:1px solid var(--border);margin:14px 0;" />
        <h4 style="margin-bottom:10px;">নতুন কুইক শর্টকাট বানান</h4>
        <form id="quick-add-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">নাম</label>
              <input type="text" id="qt-title" class="form-control" placeholder="যেমন: সকালের নাস্তা" required />
            </div>
            <div class="form-group">
              <label class="form-label">টাকা (৳)</label>
              <input type="number" step="any" min="1" id="qt-amount" class="form-control" placeholder="৬০" required />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ধরন</label>
              <select id="qt-type" class="form-control">
                <option value="expense">ব্যয়</option>
                <option value="income">আয়</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">ওয়ালেট</label>
              <select id="qt-wallet" class="form-control">
                ${wallets.map((w) => `<option value="${w.id}">${U().escapeHtml(w.name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">ক্যাটাগরি</label>
            <select id="qt-cat" class="form-control">
              ${cats.map((c) => `<option value="${c.id}">${U().escapeHtml(c.name)} (${c.type === 'income' ? 'আয়' : 'ব্যয়'})</option>`).join('')}
            </select>
          </div>
          <button type="submit" class="btn btn-primary btn-block">+ শর্টকাট সেভ করুন</button>
        </form>
      `;

      U().openModal('কুইক এন্ট্রি', html);

      document.getElementById('quick-add-form').onsubmit = async (e) => {
        e.preventDefault();
        const title = document.getElementById('qt-title').value.trim();
        const amount = U().safeNum(document.getElementById('qt-amount').value);
        if (!title || amount <= 0) return;

        const item = {
          id: U().uid('qt'),
          title,
          amount,
          type: document.getElementById('qt-type').value,
          walletId: document.getElementById('qt-wallet').value,
          categoryId: document.getElementById('qt-cat').value
        };
        await DB().put('quickTemplates', item);
        S().quickTemplates.push(item);
        U().toast('কুইক শর্টকাট সেভ হয়েছে');
        this.openQuickEntryModal();
        this.renderHome();
      };
    },

    async deleteQuickTemplate(id) {
      await DB().delete('quickTemplates', id);
      S().quickTemplates = S().quickTemplates.filter((q) => q.id !== id);
      U().toast('শর্টকাট মুছে ফেলা হয়েছে');
      this.openQuickEntryModal();
      this.renderHome();
    },

    /* =======================================================
       6. WALLETS MANAGER & QUICK BALANCE SYNC (ব্যালেন্স মেলানো)
       ======================================================= */
    openWalletsModal() {
      const wallets = S().getAccountWallets();
      const html = `
        <div style="display:flex;gap:8px;margin-bottom:14px;">
          <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="App.UI.openWalletForm()">+ নতুন ওয়ালেট</button>
          <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" onclick="App.UI.openTransactionModal()">ট্রান্সফার করুন</button>
        </div>
        <div class="tx-list">
          ${wallets.map((w) => `
            <div class="tx-item" style="cursor:default;">
              <div class="tx-icon transfer">${IC().render(w.icon)}</div>
              <div class="tx-info">
                <div class="tx-title">${U().escapeHtml(w.name)}</div>
                <div class="tx-meta">শুরুর ব্যালেন্স: ${U().formatMoneyVisible(w.initialBalance)}</div>
              </div>
              <div style="text-align:right;">
                <div class="tx-amount">${U().formatMoney(S().getWalletBalance(w.id))}</div>
                <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:3px;">
                  <button type="button" class="section-action" style="font-size:0.78rem;" onclick="App.UI.openBalanceSyncModal('${w.id}')">ব্যালেন্স মেলান</button>
                  <button type="button" class="section-action" style="font-size:0.78rem;color:var(--text-muted);" onclick="App.UI.openWalletForm('${w.id}')">এডিট</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      U().openModal('আমার ওয়ালেট সমূহ', html);
    },

    openBalanceSyncModal(walletId) {
      const w = S().wallets.find((item) => item.id === walletId);
      if (!w) return;
      const currentBal = S().getWalletBalance(walletId);

      const html = `
        <form id="balance-sync-form">
          <div class="card" style="background:var(--surface-2);padding:12px;">
            <div class="setting-sub">অ্যাপ অনুযায়ী <strong>${U().escapeHtml(w.name)}</strong>-এ আছে:</div>
            <div style="font-size:1.25rem;font-weight:700;margin-top:3px;">${U().formatMoneyVisible(currentBal)}</div>
          </div>
          <div class="form-group">
            <label class="form-label">আপনার হাতে / একাউন্টে এখন আসলে কত টাকা আছে? (৳)</label>
            <input type="number" step="any" id="sync-actual-bal" class="form-control" value="${currentBal}" required style="font-size:1.15rem;font-weight:700;" />
          </div>
          <p class="setting-sub" style="margin-bottom:14px;">
            পার্থক্যটুকু স্বয়ংক্রিয়ভাবে "ব্যালেন্স সমন্বয়" লেনদেন হিসেবে যোগ হয়ে আপনার আসল টাকার সাথে মিলে যাবে।
          </p>
          <button type="submit" class="btn btn-primary btn-block">ব্যালেন্স মিলিয়ে নিন</button>
        </form>
      `;
      U().openModal('পকেটের টাকার সাথে ব্যালেন্স মেলান', html);

      document.getElementById('balance-sync-form').onsubmit = async (e) => {
        e.preventDefault();
        const actual = U().safeNum(document.getElementById('sync-actual-bal').value);
        const diff = Math.round((actual - currentBal) * 100) / 100;
        if (Math.abs(diff) < 0.01) {
          U().toast('ব্যালেন্স আগে থেকেই মিলে আছে');
          this.openWalletsModal();
          return;
        }

        const isIncome = diff > 0;
        const fallbackCat = isIncome ? 'cat_inc_other' : 'cat_exp_other';
        const tx = {
          id: U().uid('tx'),
          accountId: S().activeAccountId,
          type: isIncome ? 'income' : 'expense',
          amount: Math.abs(diff),
          categoryId: S().categories.some((c) => c.id === fallbackCat) ? fallbackCat : (S().categories.find((c) => c.type === (isIncome ? 'income' : 'expense'))?.id || ''),
          walletId,
          date: U().todayISO(),
          note: `ব্যালেন্স সমন্বয় (${w.name})`,
          tags: ['#সমন্বয়'],
          createdAt: new Date().toISOString()
        };

        await App.Core.saveTransaction(tx);
        U().haptic(16);
        U().toast(`ব্যালেন্স ${U().formatMoneyVisible(actual)}-এ মিলানো হয়েছে`);
        this.openWalletsModal();
        this.refreshAll();
      };
    },

    openWalletForm(walletId = null) {
      const existing = walletId ? S().wallets.find((w) => w.id === walletId) : null;
      const walletIcons = [
        ['svg:wallet', 'মানিব্যাগ / নগদ'],
        ['svg:mobile', 'মোবাইল ব্যাংকিং'],
        ['svg:bolt', 'দ্রুত ওয়ালেট'],
        ['svg:bank', 'ব্যাংক একাউন্ট'],
        ['svg:savings', 'সঞ্চয় ফান্ড']
      ];

      const html = `
        <form id="wallet-form">
          <div class="form-group">
            <label class="form-label">ওয়ালেটের নাম</label>
            <input type="text" id="wal-name" class="form-control" placeholder="যেমন: রকেট, ডাচ-বাংলা ব্যাংক" required value="${existing ? U().escapeHtml(existing.name) : ''}" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">আইকন</label>
              <select id="wal-icon" class="form-control">
                ${walletIcons.map(([val, lbl]) => `<option value="${val}" ${existing && existing.icon === val ? 'selected' : ''}>${lbl}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">শুরুর ব্যালেন্স (৳)</label>
              <input type="number" step="any" id="wal-bal" class="form-control" value="${existing ? existing.initialBalance : 0}" />
            </div>
          </div>
          <div style="display:flex;gap:10px;margin-top:12px;">
            ${existing ? `<button type="button" id="wal-delete-btn" class="btn btn-danger" style="flex:0 0 100px;">মুছুন</button>` : ''}
            <button type="submit" class="btn btn-primary btn-block">${existing ? 'আপডেট করুন' : 'ওয়ালেট তৈরি করুন'}</button>
          </div>
        </form>
      `;
      U().openModal(existing ? 'ওয়ালেট এডিট করুন' : 'নতুন ওয়ালেট', html);

      if (existing) {
        document.getElementById('wal-delete-btn').onclick = async () => {
          if (S().getAccountWallets().length <= 1) {
            U().toast('অন্তত একটি ওয়ালেট থাকতে হবে');
            return;
          }
          const ok = await U().confirm('ওয়ালেট মুছবেন?', `"${existing.name}" ওয়ালেটটি মুছে ফেলা হবে।`);
          if (!ok) return;
          await DB().delete('wallets', existing.id);
          S().wallets = S().wallets.filter((w) => w.id !== existing.id);
          U().toast('ওয়ালেট মুছে ফেলা হয়েছে');
          this.openWalletsModal();
          this.refreshAll();
        };
      }

      document.getElementById('wallet-form').onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('wal-name').value.trim();
        if (!name) return;
        const item = {
          id: existing ? existing.id : U().uid('wal'),
          accountId: S().activeAccountId,
          name,
          icon: document.getElementById('wal-icon').value,
          initialBalance: U().safeNum(document.getElementById('wal-bal').value)
        };
        await DB().put('wallets', item);
        const idx = S().wallets.findIndex((w) => w.id === item.id);
        if (idx >= 0) S().wallets[idx] = item;
        else S().wallets.push(item);

        U().toast('ওয়ালেট সেভ হয়েছে');
        this.openWalletsModal();
        this.refreshAll();
      };
    },

    /* =======================================================
       7. MULTI-ACCOUNT SWITCHER & MANAGER
       ======================================================= */
    openAccountModal() {
      const html = `
        <div class="tx-list" style="margin-bottom:14px;">
          ${S().accounts.map((acc) => {
            const isActive = acc.id === S().activeAccountId;
            return `
              <div class="tx-item" style="${isActive ? 'border-color:var(--primary);background:var(--primary-soft);' : ''}">
                <div class="tx-info" onclick="App.Core.switchAccount('${acc.id}');App.Utils.closeModal();" style="cursor:pointer;">
                  <div class="tx-title">${U().escapeHtml(acc.name)} ${isActive ? '<span class="badge badge-primary">চালু</span>' : ''}</div>
                  <div class="tx-meta">${U().escapeHtml(acc.description || 'আলাদা হিসাব খাতা')}</div>
                </div>
                ${S().accounts.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" onclick="App.UI.deleteAccount('${acc.id}')">মুছুন</button>` : ''}
              </div>
            `;
          }).join('')}
        </div>

        <hr style="border:none;border-top:1px solid var(--border);margin:14px 0;" />
        <h4 style="margin-bottom:10px;">নতুন একাউন্ট তৈরি করুন</h4>
        <form id="account-add-form">
          <div class="form-group">
            <label class="form-label">একাউন্টের নাম</label>
            <input type="text" id="acc-name" class="form-control" placeholder="যেমন: পরিবার, দোকান, টিউশনি" required />
          </div>
          <div class="form-group">
            <label class="form-label">বিবরণ (ঐচ্ছিক)</label>
            <input type="text" id="acc-desc" class="form-control" placeholder="ছোট বিবরণ লিখুন" />
          </div>
          <button type="submit" class="btn btn-primary btn-block">+ নতুন একাউন্ট যোগ করুন</button>
        </form>
      `;
      U().openModal('মাল্টি একাউন্ট', html);

      document.getElementById('account-add-form').onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('acc-name').value.trim();
        if (!name) return;
        const acc = {
          id: U().uid('acc'),
          name,
          description: document.getElementById('acc-desc').value.trim(),
          createdAt: new Date().toISOString()
        };
        await DB().put('accounts', acc);
        S().accounts.push(acc);

        const defaultWal = {
          id: U().uid('wal'),
          accountId: acc.id,
          name: 'নগদ টাকা',
          icon: 'svg:wallet',
          initialBalance: 0
        };
        await DB().put('wallets', defaultWal);
        S().wallets.push(defaultWal);

        await App.Core.switchAccount(acc.id);
        U().closeModal();
      };
    },

    async deleteAccount(accountId) {
      if (S().accounts.length <= 1) {
        U().toast('শেষ একাউন্টটি মোছা যাবে না');
        return;
      }
      const acc = S().accounts.find((a) => a.id === accountId);
      const ok = await U().confirm('একাউন্ট মুছবেন?', `"${acc.name}" একাউন্ট এবং এর ভেতরের সব লেনদেন মুছে যাবে।`);
      if (!ok) return;

      await DB().delete('accounts', accountId);
      const scopedStores = ['wallets', 'transactions', 'recurring', 'debts', 'budgets', 'savings'];
      for (const storeName of scopedStores) {
        const toDelete = S()[storeName].filter((item) => item.accountId === accountId);
        for (const item of toDelete) await DB().delete(storeName, item.id);
        S()[storeName] = S()[storeName].filter((item) => item.accountId !== accountId);
      }
      S().accounts = S().accounts.filter((a) => a.id !== accountId);

      if (S().activeAccountId === accountId) {
        S().activeAccountId = S().accounts[0].id;
        await S().saveSetting('activeAccountId', S().activeAccountId);
      }
      U().toast('একাউন্ট মুছে ফেলা হয়েছে');
      this.openAccountModal();
      this.refreshAll();
    },

    /* =======================================================
       8. RECURRING TRANSACTIONS MANAGER
       ======================================================= */
    openRecurringModal() {
      const list = S().recurring.filter((r) => r.accountId === S().activeAccountId);
      const freqMap = { daily: 'প্রতিদিন', weekly: 'প্রতি সপ্তাহে', monthly: 'প্রতি মাসে' };

      const html = `
        <button type="button" class="btn btn-primary btn-block" style="margin-bottom:14px;" onclick="App.UI.openRecurringForm()">+ নতুন রিপিট নিয়ম যোগ করুন</button>
        ${list.length ? `<div class="tx-list">
          ${list.map((r) => `
            <div class="tx-item">
              <div class="tx-info" onclick="App.UI.openRecurringForm('${r.id}')" style="cursor:pointer;">
                <div class="tx-title">${U().escapeHtml(r.title)}</div>
                <div class="tx-meta">${freqMap[r.frequency] || 'মাসিক'} • পরবর্তী: ${U().formatDateBn(r.nextDueDate)}</div>
              </div>
              <div style="text-align:right;">
                <div class="tx-amount ${r.type}">${U().formatMoneyVisible(r.amount)}</div>
                <label class="switch" style="transform:scale(0.8);transform-origin:right;">
                  <input type="checkbox" ${r.enabled ? 'checked' : ''} onchange="App.UI.toggleRecurring('${r.id}', this.checked)" />
                  <span class="slider"></span>
                </label>
              </div>
            </div>
          `).join('')}
        </div>` : `<div class="empty-state"><div class="empty-state-icon">${IC().render('svg:repeat', 'ui-svg')}</div><p class="empty-state-text">বাসা ভাড়া, ওয়াইফাই বিল বা মাসিক বেতন এখানে সেট করলে নির্দিষ্ট তারিখে অটো যুক্ত হবে এবং আগে থেকেই রিমাইন্ডার দেখাবে।</p></div>`}
      `;
      U().openModal('রিপিট ট্রানজেকশন', html);
    },

    async toggleRecurring(id, enabled) {
      const rec = S().recurring.find((r) => r.id === id);
      if (!rec) return;
      rec.enabled = enabled;
      await DB().put('recurring', rec);
      U().toast(enabled ? 'রিপিট চালু করা হয়েছে' : 'রিপিট বন্ধ করা হয়েছে');
      this.renderHome();
    },

    openRecurringForm(recId = null) {
      const existing = recId ? S().recurring.find((r) => r.id === recId) : null;
      const wallets = S().getAccountWallets();
      const cats = S().categories;

      const html = `
        <form id="rec-form">
          <div class="form-group">
            <label class="form-label">শিরোনাম</label>
            <input type="text" id="rec-title" class="form-control" placeholder="যেমন: বাসা ভাড়া, ওয়াইফাই বিল" required value="${existing ? U().escapeHtml(existing.title) : ''}" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ধরন</label>
              <select id="rec-type" class="form-control">
                <option value="expense" ${!existing || existing.type === 'expense' ? 'selected' : ''}>ব্যয়</option>
                <option value="income" ${existing && existing.type === 'income' ? 'selected' : ''}>আয়</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">পরিমাণ (৳)</label>
              <input type="number" step="any" min="1" id="rec-amount" class="form-control" required value="${existing ? existing.amount : ''}" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">কতদিন পর পর</label>
              <select id="rec-freq" class="form-control">
                <option value="monthly" ${!existing || existing.frequency === 'monthly' ? 'selected' : ''}>প্রতি মাসে</option>
                <option value="weekly" ${existing && existing.frequency === 'weekly' ? 'selected' : ''}>প্রতি সপ্তাহে</option>
                <option value="daily" ${existing && existing.frequency === 'daily' ? 'selected' : ''}>প্রতিদিন</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">পরবর্তী তারিখ</label>
              <input type="date" id="rec-date" class="form-control" required value="${existing ? existing.nextDueDate : U().todayISO()}" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ক্যাটাগরি</label>
              <select id="rec-cat" class="form-control">
                ${cats.map((c) => `<option value="${c.id}" ${existing && existing.categoryId === c.id ? 'selected' : ''}>${U().escapeHtml(c.name)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">ওয়ালেট</label>
              <select id="rec-wallet" class="form-control">
                ${wallets.map((w) => `<option value="${w.id}" ${existing && existing.walletId === w.id ? 'selected' : ''}>${U().escapeHtml(w.name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div style="display:flex;gap:10px;margin-top:12px;">
            ${existing ? `<button type="button" id="rec-delete-btn" class="btn btn-danger" style="flex:0 0 100px;">মুছুন</button>` : ''}
            <button type="submit" class="btn btn-primary btn-block">সেভ করুন</button>
          </div>
        </form>
      `;
      U().openModal(existing ? 'রিপিট এডিট করুন' : 'নতুন রিপিট নিয়ম', html);

      if (existing) {
        document.getElementById('rec-delete-btn').onclick = async () => {
          await DB().delete('recurring', existing.id);
          S().recurring = S().recurring.filter((r) => r.id !== existing.id);
          U().toast('রিপিট নিয়ম মুছে ফেলা হয়েছে');
          this.openRecurringModal();
          this.renderHome();
        };
      }

      document.getElementById('rec-form').onsubmit = async (e) => {
        e.preventDefault();
        const title = document.getElementById('rec-title').value.trim();
        const amount = U().safeNum(document.getElementById('rec-amount').value);
        if (!title || amount <= 0) return;

        const item = {
          id: existing ? existing.id : U().uid('rec'),
          accountId: S().activeAccountId,
          title,
          type: document.getElementById('rec-type').value,
          amount,
          frequency: document.getElementById('rec-freq').value,
          nextDueDate: document.getElementById('rec-date').value,
          categoryId: document.getElementById('rec-cat').value,
          walletId: document.getElementById('rec-wallet').value,
          enabled: existing ? existing.enabled : true
        };
        await DB().put('recurring', item);
        const idx = S().recurring.findIndex((r) => r.id === item.id);
        if (idx >= 0) S().recurring[idx] = item;
        else S().recurring.push(item);

        await App.Core.processDueRecurring();
        U().toast('রিপিট নিয়ম সেভ হয়েছে');
        this.openRecurringModal();
        this.refreshAll();
      };
    },

    /* =======================================================
       9. CATEGORIES, PROFILE & HOME WIDGETS CUSTOMIZER
       ======================================================= */
    openCategoriesModal() {
      const html = `
        <form id="cat-add-form" style="margin-bottom:14px;">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ক্যাটাগরির নাম</label>
              <input type="text" id="cat-name" class="form-control" placeholder="যেমন: জিম, বই" required />
            </div>
            <div class="form-group">
              <label class="form-label">ধরন</label>
              <select id="cat-type" class="form-control">
                <option value="expense">ব্যয়</option>
                <option value="income">আয়</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ভেক্টর আইকন</label>
              <select id="cat-icon" class="form-control">
                ${VECTOR_ICON_CHOICES.map(([val, lbl]) => `<option value="${val}">${lbl}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">রঙ</label>
              <input type="color" id="cat-color" class="form-control" value="#059669" style="padding:4px;" />
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">+ ক্যাটাগরি যোগ করুন</button>
        </form>

        <div class="tx-list">
          ${S().categories.map((c) => `
            <div class="tx-item">
              <div class="tx-icon ${c.type}">${IC().render(c.icon)}</div>
              <div class="tx-info">
                <div class="tx-title">${U().escapeHtml(c.name)}</div>
                <div class="tx-meta">${c.type === 'income' ? 'আয়' : 'ব্যয়'}</div>
              </div>
              <button type="button" class="btn btn-danger btn-sm" onclick="App.UI.deleteCategory('${c.id}')">✕</button>
            </div>
          `).join('')}
        </div>
      `;
      U().openModal('ক্যাটাগরি ম্যানেজার', html);

      document.getElementById('cat-add-form').onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('cat-name').value.trim();
        if (!name) return;
        const item = {
          id: U().uid('cat'),
          name,
          type: document.getElementById('cat-type').value,
          icon: document.getElementById('cat-icon').value || 'svg:other',
          color: document.getElementById('cat-color').value || '#059669'
        };
        await DB().put('categories', item);
        S().categories.push(item);
        U().toast('নতুন ক্যাটাগরি যুক্ত হয়েছে');
        this.openCategoriesModal();
      };
    },

    async deleteCategory(catId) {
      if (S().categories.length <= 2) {
        U().toast('অন্তত ২টি ক্যাটাগরি থাকতে হবে');
        return;
      }
      await DB().delete('categories', catId);
      S().categories = S().categories.filter((c) => c.id !== catId);
      U().toast('ক্যাটাগরি মুছে ফেলা হয়েছে');
      this.openCategoriesModal();
    },

    openProfileModal() {
      const avatar = S().settings.profileAvatar;
      const html = `
        <form id="profile-form">
          <div style="text-align:center;margin-bottom:14px;">
            <div id="profile-preview" style="width:82px;height:82px;margin:0 auto 10px;border-radius:50%;background:var(--primary-soft);color:var(--primary);display:grid;place-items:center;font-size:30px;font-weight:700;overflow:hidden;border:3px solid var(--primary);">
              ${avatar ? `<img src="${U().escapeHtml(avatar)}" style="width:100%;height:100%;object-fit:cover;" />` : U().escapeHtml((S().settings.profileName || 'ব').charAt(0))}
            </div>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              ছবি পরিবর্তন করুন
              <input type="file" id="profile-photo-input" accept="image/*" style="display:none;" />
            </label>
            ${avatar ? `<button type="button" id="profile-remove-photo" class="btn btn-danger btn-sm" style="margin-left:6px;">ছবি মুছুন</button>` : ''}
          </div>
          <div class="form-group">
            <label class="form-label">আপনার নাম</label>
            <input type="text" id="prof-name" class="form-control" required value="${U().escapeHtml(S().settings.profileName || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label">ছোট পরিচিতি / বায়ো</label>
            <input type="text" id="prof-bio" class="form-control" value="${U().escapeHtml(S().settings.profileBio || '')}" />
          </div>
          <button type="submit" class="btn btn-primary btn-block">প্রোফাইল সেভ করুন</button>
        </form>
      `;
      U().openModal('আমার প্রোফাইল', html);

      let pendingAvatar = avatar || '';

      document.getElementById('profile-photo-input').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const size = 160;
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            pendingAvatar = canvas.toDataURL('image/jpeg', 0.82);
            document.getElementById('profile-preview').innerHTML = `<img src="${pendingAvatar}" style="width:100%;height:100%;object-fit:cover;" />`;
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      };

      const rmBtn = document.getElementById('profile-remove-photo');
      if (rmBtn) {
        rmBtn.onclick = () => {
          pendingAvatar = '';
          const pName = document.getElementById('prof-name').value.trim() || 'ব';
          document.getElementById('profile-preview').innerHTML = U().escapeHtml(pName.charAt(0));
        };
      }

      document.getElementById('profile-form').onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('prof-name').value.trim() || 'ব্যবহারকারী';
        const bio = document.getElementById('prof-bio').value.trim();
        await S().saveSetting('profileName', name);
        await S().saveSetting('profileBio', bio);
        await S().saveSetting('profileAvatar', pendingAvatar);
        U().closeModal();
        U().toast('প্রোফাইল আপডেট হয়েছে');
        this.refreshAll();
      };
    },

    openWidgetCustomizerModal() {
      const widgets = S().settings.homeWidgets.map((w) => ({ ...w }));
      const renderList = () => {
        const html = `
          <p class="setting-sub" style="margin-bottom:10px;">হোম স্ক্রিনে কোন কার্ডগুলো দেখাবে এবং কোনটির পর কোনটি থাকবে তা সাজিয়ে নিন:</p>
          <div id="widget-config-list">
            ${widgets.map((w, idx) => `
              <div class="setting-row">
                <div style="display:flex;align-items:center;gap:8px;">
                  <button type="button" class="btn btn-secondary btn-sm" style="padding:4px 8px;" ${idx === 0 ? 'disabled' : ''} onclick="App.UI._moveWidget(${idx}, -1)">↑</button>
                  <button type="button" class="btn btn-secondary btn-sm" style="padding:4px 8px;" ${idx === widgets.length - 1 ? 'disabled' : ''} onclick="App.UI._moveWidget(${idx}, 1)">↓</button>
                  <span class="setting-title">${U().escapeHtml(w.label)}</span>
                </div>
                <label class="switch">
                  <input type="checkbox" ${w.enabled ? 'checked' : ''} onchange="App.UI._toggleWidget(${idx}, this.checked)" />
                  <span class="slider"></span>
                </label>
              </div>
            `).join('')}
          </div>
          <button type="button" class="btn btn-primary btn-block" style="margin-top:14px;" onclick="App.UI._saveWidgets()">পরিবর্তন সেভ করুন</button>
        `;
        U().openModal('হোম উইজেট কাস্টমাইজ', html);
      };

      this._tempWidgets = widgets;
      this._moveWidget = (idx, dir) => {
        const target = idx + dir;
        if (target < 0 || target >= this._tempWidgets.length) return;
        const temp = this._tempWidgets[idx];
        this._tempWidgets[idx] = this._tempWidgets[target];
        this._tempWidgets[target] = temp;
        renderList();
      };
      this._toggleWidget = (idx, checked) => {
        this._tempWidgets[idx].enabled = checked;
      };
      this._saveWidgets = async () => {
        await S().saveSetting('homeWidgets', this._tempWidgets);
        U().closeModal();
        U().toast('হোম উইজেট আপডেট হয়েছে');
        this.renderHome();
      };

      renderList();
    }
  };

  /* =======================================================
     10. BOOTSTRAP & GLOBAL LISTENERS
     ======================================================= */
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      App.UI.initIcons();
      await S().loadAll();
      App.UI.applyTheme();
      if (App.Design && typeof App.Design.applyDisplayState === 'function') {
        App.Design.applyDisplayState();
      }
      const pinActive = Boolean(S().settings.pinEnabled && /^\d{4}$/.test(String(S().settings.pinCode || '')));
      App.UI.initPinLock();

      const splash = document.getElementById('splash-screen');
      if (pinActive) {
        /* Instant 0ms Lock Screen: hide splash immediately & render Home asynchronously behind lock screen */
        if (splash) splash.classList.add('hidden');
        requestAnimationFrame(() => {
          App.Core.processDueRecurring().catch(() => {}).finally(() => {
            App.UI.refreshAll();
          });
        });
      } else {
        await App.Core.processDueRecurring();
        App.UI.refreshAll();
        if (splash) {
          splash.classList.add('fade-out');
          splash.classList.add('hidden');
        }
      }

      /* প্রথমবার ইউজারের জন্য ওয়েলকাম সেটআপ */
      if (App.Premium && App.Premium.shouldShowOnboarding() && !S().settings.pinEnabled) {
        App.Premium.startOnboarding();
      }

      /* সোয়াইপ অ্যাকশন বাইন্ডিং (ডানে টানলে কপি, বামে টানলে ডিলিট + Undo) */
      if (App.Premium) {
        const onSwipeDelete = (txId) => {
          App.UI._suppressClickUntil = Date.now() + 380;
          App.Core.deleteTransactionWithUndo(txId);
        };
        const onSwipeDuplicate = (txId) => {
          App.UI._suppressClickUntil = Date.now() + 380;
          App.Core.duplicateTransaction(txId);
        };
        App.Premium.bindSwipeActions(document.getElementById('view-home'), onSwipeDelete, onSwipeDuplicate);
        App.Premium.bindSwipeActions(document.getElementById('view-transactions'), onSwipeDelete, onSwipeDuplicate);
      }

      /* Bottom Navigation */
      document.getElementById('bottom-nav').addEventListener('click', (e) => {
        const btn = e.target.closest('.nav-item');
        if (!btn) return;
        App.UI.switchTab(btn.getAttribute('data-tab'));
      });

      /* Top AppBar & FAB */
      document.getElementById('fab-quick-add').addEventListener('click', () => {
        U().haptic(10);
        App.UI.openTransactionModal();
      });
      document.getElementById('account-switcher-btn').addEventListener('click', () => App.UI.openAccountModal());
      document.getElementById('quick-entry-top-btn').addEventListener('click', () => App.UI.openQuickEntryModal());
      document.getElementById('profile-avatar-btn').addEventListener('click', () => App.UI.openProfileModal());

      document.getElementById('dark-mode-btn').addEventListener('click', async () => {
        U().haptic(10);
        const next = S().settings.theme === 'dark' ? 'light' : 'dark';
        await S().saveSetting('theme', next);
        App.UI.applyTheme();
        if (S().activeTab === 'more') App.UI.renderActiveTab();
      });

      /* Modal Close Handlers */
      document.getElementById('modal-close-btn').addEventListener('click', () => U().closeModal());
      document.getElementById('modal-overlay').addEventListener('click', (e) => {
        if (e.target.id === 'modal-overlay') U().closeModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') U().closeModal();
      });
    } catch (err) {
      console.error('App Init Error:', err);
      const splash = document.getElementById('splash-screen');
      if (splash) splash.classList.add('hidden');
      U().toast('অ্যাপ লোড করতে সমস্যা হয়েছে, পেজ রিলোড করুন');
    }
  });
})();