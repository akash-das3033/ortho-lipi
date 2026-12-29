/* =========================================================
   অর্থলিপি (Ortho Lipi) v2.8 — Speed Engine & Notification Bell
   1. Instant Boot (Zero Splash Delay) + IndexedDB Memory Cache
   2. Clean Home Page (Budget + Upcoming Bills moved to Bell 🔔)
   3. Persistent Admin Notice Archive inside Bell until deleted
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;

  const FIREBASE_DB_URL = 'https://hisabpro-ee4ec-default-rtdb.asia-southeast1.firebasedatabase.app';
  const CACHE_NOTICES_KEY = 'ortholipi_cache_notices_v28';
  const DISMISSED_NOTICES_KEY = 'ortholipi_dismissed_notices_v28';
  const SEEN_NOTIF_SIG_KEY = 'ortholipi_bell_seen_sig_v28';

  const NOTICE_TYPES = {
    info: { label: 'তথ্য', icon: 'ℹ️' },
    update: { label: 'নতুন আপডেট', icon: '🚀' },
    urgent: { label: 'জরুরি', icon: '⚠️' },
    greeting: { label: 'শুভেচ্ছা', icon: '🎉' }
  };

  /* =======================================================
     1. ULTRA-FAST IN-MEMORY CACHE FOR INDEXEDDB (0ms TOOLS)
     ======================================================= */
  const memStoreCache = new Map();

  function safeClone(val) {
    if (val === null || val === undefined) return val;
    if (typeof structuredClone === 'function') {
      try { return structuredClone(val); } catch (_) {}
    }
    try { return JSON.parse(JSON.stringify(val)); } catch (_) { return val; }
  }

  function installDBSpeedCache() {
    if (!DB() || DB()._v28Cached) return;
    DB()._v28Cached = true;

    const origGetAll = DB().getAll.bind(DB());
    const origPut = DB().put.bind(DB());
    const origDelete = DB().delete.bind(DB());
    const origClear = DB().clearStore.bind(DB());
    const origImport = DB().importAllData.bind(DB());

    DB().getAll = async function (storeName) {
      if (memStoreCache.has(storeName)) {
        return safeClone(memStoreCache.get(storeName));
      }
      const rows = await origGetAll(storeName);
      memStoreCache.set(storeName, safeClone(rows));
      return rows;
    };

    DB().put = async function (storeName, item) {
      const res = await origPut(storeName, item);
      memStoreCache.delete(storeName);
      return res;
    };

    DB().delete = async function (storeName, key) {
      const res = await origDelete(storeName, key);
      memStoreCache.delete(storeName);
      return res;
    };

    DB().clearStore = async function (storeName) {
      const res = await origClear(storeName);
      memStoreCache.delete(storeName);
      return res;
    };

    DB().importAllData = async function (payload) {
      const res = await origImport(payload);
      memStoreCache.clear();
      return res;
    };
  }

  /* অ্যাপ খোলার পর ব্যাকগ্রাউন্ডে টিউশন ও মেস ডেটা প্রি-লোড করে রাখা */
  function prewarmToolStores() {
    const stores = [
      'tuitionStudents', 'tuitionClasses', 'tuitionPayments', 'tuitionExtras',
      'messMembers', 'messMeals', 'messDeposits', 'messBazar', 'messFixedBills'
    ];
    const run = () => {
      if (!DB()) return;
      stores.forEach((st) => DB().getAll(st).catch(() => {}));
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 1200 });
    else setTimeout(run, 650);
  }

  /* চোখের পলকে স্প্ল্যাশ স্ক্রিন সরানো */
  function instantDismissSplash() {
    const splash = document.getElementById('splash-screen');
    if (!splash || splash.classList.contains('hidden')) return;
    splash.classList.add('fade-out');
    setTimeout(() => splash.classList.add('hidden'), 150);
  }

  /* =======================================================
     2. NOTIFICATION CENTER DATA HELPERS
     ======================================================= */
  function loadLS(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || '') ?? fallback; } catch (_) { return fallback; }
  }
  function saveLS(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function getDeviceId() {
    if (App.Analytics && typeof App.Analytics.getDeviceId === 'function') return App.Analytics.getDeviceId();
    return localStorage.getItem('hisabpro_device_id') || '';
  }

  /* অ্যাডমিন ডিলিট না করা পর্যন্ত সব অ্যাক্টিভ নোটিশ (হোম থেকে X করলেও এখানে থাকবে) */
  function getAllActiveAdminNotices() {
    const today = U().todayISO();
    const cached = loadLS(CACHE_NOTICES_KEY, { global: [], personal: [] });
    return [...(cached.personal || []), ...(cached.global || [])]
      .filter((n) => n && n.message && (!n.expiresAt || n.expiresAt >= today))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  }

  function getUpcomingBills(maxDays = 7) {
    if (!S() || !Array.isArray(S().recurring)) return [];
    const todayObj = new Date(U().todayISO() + 'T00:00:00');
    return S().recurring
      .filter((r) => r.accountId === S().activeAccountId && r.enabled && r.nextDueDate)
      .map((r) => {
        const dueObj = new Date(r.nextDueDate + 'T00:00:00');
        const diffDays = Math.round((dueObj - todayObj) / 86400000);
        return { ...r, diffDays };
      })
      .filter((r) => r.diffDays >= 0 && r.diffDays <= maxDays)
      .sort((a, b) => a.diffDays - b.diffDays);
  }

  function getMonthlyBudgetInfo() {
    if (!S() || !S().settings) return { limit: 0, spent: 0, pct: 0, remaining: 0, daysLeft: 1, dailySafe: 0, curMonth: '' };
    const curMonth = U().currentMonthKey();
    const map = S().settings.overallBudgets || {};
    const limit = U().safeNum(map[S().activeAccountId] || 0);
    const summary = S().getMonthSummary(curMonth);
    const spent = U().safeNum(summary.expense);
    const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    const remaining = limit - spent;
    const { endObj } = S().getCycleRange(curMonth);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysLeft = Math.max(1, Math.floor((endObj - today) / 86400000) + 1);
    const dailySafe = remaining > 0 ? Math.floor(remaining / daysLeft) : 0;
    return { limit, spent, pct, remaining, daysLeft, dailySafe, curMonth };
  }

  function buildNotifSignature(notices, bills, budget) {
    const nIds = notices.map((n) => `${n.scope}:${n.id}`).join(',');
    const bIds = bills.map((b) => `${b.id}:${b.nextDueDate}`).join(',');
    const bgFlag = budget.limit > 0 && budget.pct >= 80 ? (budget.pct >= 100 ? 'bg100' : 'bg80') : 'bg0';
    return `${nIds}|${bIds}|${bgFlag}`;
  }

  async function syncNoticesFromFirebaseSilent() {
    if (!navigator.onLine) return false;
    const devId = getDeviceId();
    if (!devId) return false;
    try {
      const [gRes, pRes] = await Promise.all([
        fetch(`${FIREBASE_DB_URL}/notices/global.json`, { cache: 'no-store' }).then((r) => r.ok ? r.json() : null).catch(() => null),
        fetch(`${FIREBASE_DB_URL}/notices/personal/${devId}.json`, { cache: 'no-store' }).then((r) => r.ok ? r.json() : null).catch(() => null)
      ]);
      const globalList = gRes && typeof gRes === 'object'
        ? Object.entries(gRes).map(([id, v]) => ({ id, scope: 'global', ...(v || {}) }))
        : [];
      const personalList = pRes && typeof pRes === 'object'
        ? Object.entries(pRes).map(([id, v]) => ({ id, scope: 'personal', ...(v || {}) }))
        : [];
      saveLS(CACHE_NOTICES_KEY, { global: globalList, personal: personalList });
      return true;
    } catch (_) {
      return false;
    }
  }

  /* =======================================================
     3. TOP BAR NOTIFICATION BELL BUTTON (🔔) & BADGE
     ======================================================= */
  function ensureBellButton() {
    const rightBar = document.querySelector('#app-bar .app-bar-right');
    if (!rightBar) return null;
    let btn = document.getElementById('v28-notif-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'v28-notif-btn';
      btn.className = 'icon-btn glass-btn v28-notif-btn';
      btn.title = 'নোটিফিকেশন';
      btn.setAttribute('aria-label', 'নোটিফিকেশন');
      btn.innerHTML = `
        <svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        <span id="v28-notif-badge" class="v28-notif-badge hidden">0</span>
      `;
      btn.onclick = () => App.NotifCenter.open();

      const searchBtn = document.getElementById('universal-search-btn');
      if (searchBtn) rightBar.insertBefore(btn, searchBtn);
      else rightBar.prepend(btn);
    }
    return btn;
  }

  function updateBellBadge() {
    ensureBellButton();
    const badge = document.getElementById('v28-notif-badge');
    if (!badge || !S() || !U()) return;

    const notices = getAllActiveAdminNotices();
    const bills = getUpcomingBills(5);
    const budget = getMonthlyBudgetInfo();
    const dismissed = new Set(loadLS(DISMISSED_NOTICES_KEY, []));

    const unreadNotices = notices.filter((n) => !dismissed.has(`${n.scope}_${n.id}`)).length;
    const budgetAlert = budget.limit > 0 && budget.pct >= 80 ? 1 : 0;
    const totalCount = notices.length + bills.length + budgetAlert;
    const curSig = buildNotifSignature(notices, bills, budget);
    const seenSig = localStorage.getItem(SEEN_NOTIF_SIG_KEY) || '';

    const showCount = unreadNotices > 0 ? (unreadNotices + bills.length + budgetAlert) : (curSig !== seenSig ? totalCount : 0);

    if (showCount > 0) {
      badge.textContent = showCount > 9 ? '9+' : String(showCount);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  /* =======================================================
     4. NOTIFICATION CENTER MODAL RENDERER
     ======================================================= */
  function renderNotificationModalContent() {
    const notices = getAllActiveAdminNotices();
    const bills = getUpcomingBills(7);
    const bg = getMonthlyBudgetInfo();

    const sig = buildNotifSignature(notices, bills, bg);
    localStorage.setItem(SEEN_NOTIF_SIG_KEY, sig);
    updateBellBadge();

    /* ১. অ্যাডমিন নোটিশ (ডিলিট না করা পর্যন্ত এখানে থাকবে) */
    const noticesHTML = notices.length
      ? notices.map((n) => {
          const meta = NOTICE_TYPES[n.category] || NOTICE_TYPES.info;
          const isPersonal = n.scope === 'personal';
          return `
            <div class="v28-notice-card type-${U().escapeHtml(n.category || 'info')}" style="margin-bottom:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px;">
                <strong style="font-size:0.88rem;">${meta.icon} ${U().escapeHtml(n.title || meta.label)}</strong>
                ${isPersonal ? '<span class="badge badge-primary" style="font-size:0.66rem;">ব্যক্তিগত</span>' : ''}
              </div>
              <div style="font-size:0.84rem;color:var(--text);line-height:1.45;white-space:pre-wrap;">${U().escapeHtml(n.message)}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
                <span class="setting-sub">${n.createdAt ? U().formatDateBn(String(n.createdAt).slice(0, 10)) : ''}</span>
                ${n.actionUrl ? `<a href="${U().escapeHtml(n.actionUrl)}" target="_blank" class="btn btn-primary btn-sm" style="min-height:28px;padding:3px 10px;font-size:0.75rem;text-decoration:none;">${U().escapeHtml(n.actionLabel || 'দেখুন')} ↗</a>` : ''}
              </div>
            </div>
          `;
        }).join('')
      : '<div class="card" style="padding:11px;text-align:center;font-size:0.82rem;color:var(--text-muted);">কোনো নতুন নোটিশ নেই।</div>';

    /* ২. মাসিক বাজেট অবস্থা */
    let budgetHTML = '';
    if (bg.limit <= 0) {
      budgetHTML = `
        <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 12px;">
          <div>
            <div style="font-weight:700;font-size:0.86rem;">মাসিক বাজেট সেট করা নেই</div>
            <div class="setting-sub">লিমিট সেট করলে 80% পেরোলেই সতর্কতা পাবেন</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="App.V28 && App.V28.openOverallBudgetModal()">সেট করুন</button>
        </div>
      `;
    } else {
      const isDanger = bg.pct >= 100;
      const isWarn = bg.pct >= 80 && bg.pct < 100;
      const barCls = isDanger ? 'danger' : isWarn ? 'warning' : 'income';
      const badgeHtml = isDanger
        ? '<span class="badge badge-expense">বাজেট অতিক্রম!</span>'
        : isWarn
          ? '<span class="badge badge-warning">80%+ সতর্কতা</span>'
          : `<span class="badge badge-income">${bg.pct}% ব্যবহৃত</span>`;
      const dailyLine = bg.remaining >= 0
        ? `বাকি <strong>${bg.daysLeft} দিনে</strong> প্রতিদিন গড়ে <strong>${U().formatMoney(bg.dailySafe)}</strong> খরচ করলে বাজেট ঠিক থাকবে।`
        : `বাজেটের চেয়ে <strong>${U().formatMoney(Math.abs(bg.remaining))}</strong> বেশি খরচ হয়েছে।`;

      budgetHTML = `
        <div class="card v28-budget-card ${isDanger ? 'danger' : isWarn ? 'warn' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <strong style="font-size:0.88rem;">${U().formatMonthBn(bg.curMonth)}</strong>
            <div style="display:flex;align-items:center;gap:6px;">
              ${badgeHtml}
              <button type="button" class="section-action" style="font-size:0.78rem;" onclick="App.V28 && App.V28.openOverallBudgetModal()">এডিট</button>
            </div>
          </div>
          <div class="pct-top" style="font-size:0.82rem;margin-bottom:5px;">
            <span>খরচ: <strong>${U().formatMoney(bg.spent)}</strong> / ${U().formatMoney(bg.limit)}</span>
            <span style="color:${bg.remaining >= 0 ? 'var(--income)' : 'var(--expense)'};">
              ${bg.remaining >= 0 ? 'বাকি: ' + U().formatMoney(bg.remaining) : 'অতিরিক্ত: ' + U().formatMoney(Math.abs(bg.remaining))}
            </span>
          </div>
          <div class="pct-track"><div class="pct-fill ${barCls}" style="width:${Math.min(bg.pct, 100)}%"></div></div>
          <div class="v28-budget-daily">${dailyLine}</div>
        </div>
      `;
    }

    /* ৩. আসন্ন বিলের কাউন্টডাউন */
    const billsHTML = bills.length
      ? `
        <div class="card" style="padding:10px 12px;">
          ${bills.map((b, i) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;font-size:0.86rem;${i > 0 ? 'border-top:1px solid var(--border);' : ''}">
              <span>
                <strong>${U().escapeHtml(b.title)}</strong>
                <span class="setting-sub"> (${b.diffDays === 0 ? 'আজই' : `আর ${b.diffDays} দিন বাকি`})</span>
              </span>
              <strong style="color:${b.type === 'income' ? 'var(--income)' : 'var(--expense)'};">${U().formatMoney(b.amount)}</strong>
            </div>
          `).join('')}
        </div>
      `
      : '<div class="card" style="padding:11px;text-align:center;font-size:0.82rem;color:var(--text-muted);">আগামী 7 দিনে কোনো আসন্ন বিল নেই।</div>';

    return `
      <div class="v28-notif-sec-title">
        <span>📢 নোটিশ বোর্ড (${notices.length})</span>
      </div>
      ${noticesHTML}

      <div class="v28-notif-sec-title">
        <span>📊 মাসিক বাজেট অবস্থা</span>
        <button type="button" class="section-action" style="font-size:0.78rem;" onclick="App.V28 && App.V28.openOverallBudgetModal()">লিমিট এডিট</button>
      </div>
      ${budgetHTML}

      <div class="v28-notif-sec-title">
        <span>🔔 আসন্ন বিলের কাউন্টডাউন (${bills.length})</span>
        <button type="button" class="section-action" style="font-size:0.78rem;" onclick="App.UI && App.UI.openRecurringModal()">সব বিল</button>
      </div>
      ${billsHTML}
    `;
  }

  /* =======================================================
     PUBLIC API: App.NotifCenter
     ======================================================= */
  App.NotifCenter = {
    open() {
      U().openModal('নোটিফিকেশন', renderNotificationModalContent());
      /* ব্যাকগ্রাউন্ডে লাইভ নোটিশ চেক করে কোনো পরিবর্তন থাকলে আপডেট করা */
      syncNoticesFromFirebaseSilent().then((ok) => {
        if (!ok) return;
        updateBellBadge();
        const titleEl = document.getElementById('modal-title');
        const ov = document.getElementById('modal-overlay');
        if (ov && !ov.classList.contains('hidden') && titleEl && titleEl.textContent === 'নোটিফিকেশন') {
          const bodyEl = document.getElementById('modal-body');
          if (bodyEl) bodyEl.innerHTML = renderNotificationModalContent();
        }
      });
    },
    refreshBadge: updateBellBadge
  };

  /* =======================================================
     HOOKS & BOOTSTRAP
     ======================================================= */
  installDBSpeedCache();

  document.addEventListener('DOMContentLoaded', () => {
    installDBSpeedCache();
    ensureBellButton();

    /* হোম পেজ থেকে আসন্ন বিলের কাউন্টডাউন ব্যানার সরানো (এখন বেল বাটনে থাকবে) */
    if (App.Premium) {
      App.Premium.getBillRadarHTML = () => '';
    }

    /* প্রথম রেন্ডারের সাথে সাথেই স্প্ল্যাশ বন্ধ ও বেল আপডেট */
    if (App.UI && typeof App.UI.renderHome === 'function') {
      const origHome = App.UI.renderHome.bind(App.UI);
      let firstPainted = false;
      App.UI.renderHome = function () {
        origHome();
        const bgCard = document.getElementById('v28-monthly-budget-card');
        if (bgCard) bgCard.remove();
        updateBellBadge();
        if (!firstPainted) {
          firstPainted = true;
          instantDismissSplash();
          prewarmToolStores();
        }
      };
    }

    /* হোম থেকে X চেপে নোটিশ কাটলে বেল বক্সে সংরক্ষিত থাকার তথ্য দেখানো */
    if (App.CommunityAdmin && typeof App.CommunityAdmin.dismissNotice === 'function') {
      const origDismiss = App.CommunityAdmin.dismissNotice.bind(App.CommunityAdmin);
      App.CommunityAdmin.dismissNotice = function (scope, id) {
        origDismiss(scope, id);
        updateBellBadge();
        U().toast('নোটিফিকেশন বক্সে সংরক্ষিত থাকবে');
      };
    }

    /* ব্যাকআপ সুরক্ষা: কোনো কারণে হোম দেরি হলে 250ms-এ স্প্ল্যাশ সরানো */
    setTimeout(() => {
      instantDismissSplash();
      updateBellBadge();
    }, 250);

    setTimeout(() => {
      syncNoticesFromFirebaseSilent().then(() => updateBellBadge());
    }, 2000);
  });
})();