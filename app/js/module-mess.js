/* =========================================================
   অর্থলিপি v2.9 Final — মেস ম্যানেজার প্রো (Core Accounting Engine)
   Multi-Mess Switcher • Guest Mess-Only Lock • Equal Split Mode •
   3 Expense Types (Meal/Common/Specific) • Fare & Shop Credit •
   Quick Chips & Price Hint • Copy Yesterday Meals • Auto Meal-Off •
   Copy Prev Month Bills • Month Lock • Settled Tracker
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;

  const BN_WEEKDAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  const DEFAULT_MESS_ID = 'mess_default';

  const QUICK_ITEMS = [
    'চাল', 'ডাল', 'আলু', 'পেঁয়াজ', 'তেল', 'ডিম', 'সবজি',
    'মাছ', 'মাংস', 'মসলা', 'লবণ', 'আটা', 'মোম/আগরবাতি', 'সাবান/হারপিক', 'বাল্ব/অন্যান্য'
  ];

  const EN_WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const BN_WEEKDAYS_SHORT = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'];

  function isMessEn() {
    return Boolean(S() && S().settings && S().settings.appLang === 'en');
  }
  function ML(bn, en) {
    return isMessEn() ? en : bn;
  }

  const SVG = {
    share: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    image: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    menu: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>',
    sync: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
    eye: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
    lock: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    globe: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    grid: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    calendarOff: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="15" x2="15" y2="15"/></svg>',
    moon: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    copy: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    search: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    spark: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/></svg>',
    chart: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    phone: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    settings: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/></svg>',
    swap: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><line x1="3" y1="5" x2="21" y2="5"/><polyline points="7 23 3 19 7 15"/><line x1="21" y1="19" x2="3" y2="19"/></svg>'
  };

  const mState = {
    activeMessId: DEFAULT_MESS_ID,
    messList: [{ id: DEFAULT_MESS_ID, name: 'আমার মেস' }],
    guestLock: false,
    guestPin: '',
    tab: 'summary',          // summary | meals | bazar | accounts | members
    accSubTab: 'deposits',   // deposits | bills
    sumFilter: 'all',        // all | due | receive
    bazarFilter: 'all',      // all | meal | common | specific | credit
    bazarBuyerFilter: '',
    bazarSearch: '',
    privacy: false,
    monthKey: '',
    mealDate: '',
    members: [],
    meals: [],
    deposits: [],
    bazar: [],
    fixedBills: [],
    config: {
      messName: 'আমার মেস',
      managerName: '',
      paymentNumber: '',
      minMealRule: 0,
      guestMealRate: 0,
      rateLimit: 0,
      ramadanMode: false,
      equalSplitMode: false
    },
    dailyMenus: {},
    weeklyMenu: {},
    dutyRoster: [],
    extras: {
      waterJars: {},
      maidAbsent: [],
      contacts: [],
      assets: [],
      loansFines: [],
      stocks: [],
      settledMap: {},
      lockedMonths: {},
      mealOffSchedules: [],
      shoppingChecklist: []
    }
  };

  /* Helper Functions */
  function round2(n) { return Math.round(U().safeNum(n) * 100) / 100; }
  function money(n) { return mState.privacy ? '৳ ••••' : U().formatMoneyVisible(n); }
  function fmtMeal(n) {
    const v = round2(n);
    return U().toDigits(v % 1 === 0 ? String(v) : v.toFixed(1));
  }
  function shiftISO(iso, deltaDays) {
    const [y, m, d] = String(iso || U().todayISO()).split('-').map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }
  function shiftMonthKey(ym, deltaMonths) {
    const [y, m] = String(ym).split('-').map(Number);
    const dt = new Date(y, m - 1 + deltaMonths, 1);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
  }
  function getWeekdayIndex(iso) {
    const [y, m, d] = String(iso || U().todayISO()).split('-').map(Number);
    return new Date(y, m - 1, d).getDay();
  }
  function settingKey(base) {
    return mState.activeMessId === DEFAULT_MESS_ID ? base : `${base}_${mState.activeMessId}`;
  }
  function belongsToActiveMess(item) {
    const mid = item && item.messId ? item.messId : DEFAULT_MESS_ID;
    return mid === mState.activeMessId;
  }
  function expTypeLabel(tp) {
    if (tp === 'common') return 'অন্যান্য/কমন';
    if (tp === 'specific') return 'নির্দিষ্ট/ফিস্ট';
    return 'মিল বাজার';
  }
  function isMonthLocked(ym = mState.monthKey) {
    return Boolean(mState.extras.lockedMonths && mState.extras.lockedMonths[ym]);
  }
  function guardUnlocked(ym = mState.monthKey) {
    if (isMonthLocked(ym)) {
      U().toast('🔒 এই মাসটি লক করা আছে! পরিবর্তন করতে মেস সেটিংস থেকে আনলক করুন।');
      return false;
    }
    return true;
  }
  function isMemberOffOnDate(memberId, dateISO) {
    const list = mState.extras.mealOffSchedules || [];
    return list.some((s) => s.memberId === memberId && dateISO >= s.fromDate && dateISO <= s.toDate);
  }
  /* Greedy Minimum-Transfer Settlement Optimizer (Splitwise-style "কে কাকে কত দেবে") */
  function computeOptimalSettlements(memberStats) {
    const debtors = [];
    const creditors = [];
    (memberStats || []).forEach((st) => {
      if (st.settled) return;
      const b = round2(st.balance);
      if (b < -0.5) debtors.push({ member: st.member, amt: Math.abs(b) });
      else if (b > 0.5) creditors.push({ member: st.member, amt: b });
    });
    debtors.sort((a, b) => b.amt - a.amt);
    creditors.sort((a, b) => b.amt - a.amt);
    const transfers = [];
    let i = 0; let j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = round2(Math.min(debtors[i].amt, creditors[j].amt));
      if (pay > 0.5) {
        transfers.push({ from: debtors[i].member, to: creditors[j].member, amount: pay });
      }
      debtors[i].amt = round2(debtors[i].amt - pay);
      creditors[j].amt = round2(creditors[j].amt - pay);
      if (debtors[i].amt <= 0.5) i += 1;
      if (creditors[j].amt <= 0.5) j += 1;
    }
    return transfers;
  }

  function formatMessMonthLabel(ym) {
    const [y, m] = String(ym || U().currentMonthKey()).split('-').map(Number);
    if (isMessEn()) {
      const dt = new Date(y || 2027, (m || 1) - 1, 1);
      return dt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    return U().formatMonthBn(ym);
  }

  function getLastItemPriceMap() {
    const map = {};
    mState.bazar.forEach((b) => {
      if (!Array.isArray(b.items)) return;
      b.items.forEach((it) => {
        const k = String(it.name || '').trim().toLowerCase();
        if (k && !map[k] && U().safeNum(it.price) > 0) {
          map[k] = { price: U().safeNum(it.price), qty: it.qty || '' };
        }
      });
    });
    return map;
  }
  function shareText(text, phone = '') {
    const cleanPhone = String(phone || '').replace(/[^\d]/g, '');
    if (cleanPhone.length >= 10) {
      const bd = cleanPhone.startsWith('01') ? `88${cleanPhone}` : cleanPhone;
      window.open(`https://wa.me/${bd}?text=${encodeURIComponent(text)}`, '_blank');
      return;
    }
    if (App.Utils && App.Utils.openShareBox) App.Utils.openShareBox(text, '');
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }

  /* Guest / Mess-Only Lock Guard */
  let guestGuardInstalled = false;
  function installGuestGuard() {
    if (guestGuardInstalled) return;
    guestGuardInstalled = true;

    const redirectUnlock = (e) => {
      if (!mState.guestLock) return;
      if (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      if (document.getElementById('mess-guest-unlock-form')) {
        App.Mess.render(false);
      } else {
        App.Mess.promptGuestUnlock();
      }
    };

    /* Capture ANY close / back / backdrop click while guestLock is active */
    document.addEventListener('click', (e) => {
      if (!mState.guestLock) return;
      const t = e.target;
      if (!t) return;
      if (t.id === 'modal-overlay') {
        redirectUnlock(e);
        return;
      }
      const closeHit = t.closest && t.closest('#modal-close-btn, #modal-close, .modal-close, #v30-modal-back-btn, [onclick*="closeModal"]');
      if (closeHit) {
        redirectUnlock(e);
      }
    }, true);

    /* Guard App.Utils.closeModal so no script/back-handler can dismiss Mess while locked */
    if (U() && typeof U().closeModal === 'function' && !U()._v310MessLockGuarded) {
      U()._v310MessLockGuarded = true;
      const origCloseModal = U().closeModal.bind(U());
      U().closeModal = function () {
        if (mState.guestLock) {
          redirectUnlock(null);
          return;
        }
        return origCloseModal();
      };
    }

    /* Block Escape key while locked */
    document.addEventListener('keydown', (e) => {
      if (mState.guestLock && e.key === 'Escape') {
        redirectUnlock(e);
      }
    }, true);
  }

  App.Mess = {
    _getState() { return mState; },
    resetState() {
      mState.activeMessId = DEFAULT_MESS_ID;
      mState.messList = [{ id: DEFAULT_MESS_ID, name: 'আমার মেস' }];
      mState.guestLock = false;
      mState.guestPin = '';
      mState.tab = 'summary';
      mState.accSubTab = 'deposits';
      mState.sumFilter = 'all';
      mState.bazarFilter = 'all'; mState.bazarSearch = '';
      mState.bazarBuyerFilter = '';
      mState.privacy = false;
      mState.monthKey = '';
      mState.mealDate = '';
      mState.members = [];
      mState.meals = [];
      mState.deposits = [];
      mState.bazar = [];
      mState.fixedBills = [];
      mState.dailyMenus = {};
      mState.weeklyMenu = {};
      mState.dutyRoster = [];
      mState.config = {
        messName: 'আমার মেস',
        managerName: '',
        paymentNumber: '',
        minMealRule: 0,
        guestMealRate: 0,
        rateLimit: 0,
        ramadanMode: false,
        equalSplitMode: false
      };
      mState.extras = {
        loansFines: [], stocks: [], settledMap: {}, lockedMonths: {}, mealOffSchedules: [],
        contacts: [], assets: [], managerLogs: [], poll: null, shoppingChecklist: []
      };
    },
    _helpers: {
      round2, money, fmtMeal, shiftISO, shiftMonthKey, expTypeLabel,
      isMonthLocked, guardUnlocked, shareText, settingKey, belongsToActiveMess, DEFAULT_MESS_ID, SVG,
      isMemberOffOnDate, getLastItemPriceMap, computeOptimalSettlements, formatMessMonthLabel,
      ML, isMessEn, QUICK_ITEMS, BN_WEEKDAYS, EN_WEEKDAYS_SHORT, BN_WEEKDAYS_SHORT, getWeekdayIndex
    },

    async load() {
      installGuestGuard();
      const [listRow, activeRow] = await Promise.all([
        DB().get('settings', 'messList').catch(() => null),
        DB().get('settings', 'activeMessId').catch(() => null)
      ]);

      mState.messList = (listRow && Array.isArray(listRow.value) && listRow.value.length)
        ? listRow.value
        : [{ id: DEFAULT_MESS_ID, name: 'আমার মেস' }];
      const savedActive = activeRow && activeRow.value ? activeRow.value : DEFAULT_MESS_ID;
      mState.activeMessId = mState.messList.some((x) => x.id === savedActive) ? savedActive : mState.messList[0].id;

      const [members, meals, deposits, bazar, fixedBills, cfgRow, menusRow, weeklyRow, dutyRow, exRow] = await Promise.all([
        DB().getAll('messMembers'),
        DB().getAll('messMeals'),
        DB().getAll('messDeposits'),
        DB().getAll('messBazar'),
        DB().getAll('messFixedBills'),
        DB().get('settings', settingKey('messConfig')),
        DB().get('settings', settingKey('messMenus')),
        DB().get('settings', settingKey('messWeeklyMenu')),
        DB().get('settings', settingKey('messDutyRoster')),
        DB().get('settings', settingKey('messProExtras'))
      ]);

      mState.members = members.filter(belongsToActiveMess)
        .sort((a, b) => (a.active === false ? 1 : 0) - (b.active === false ? 1 : 0) || String(a.name).localeCompare(String(b.name)));
      mState.meals = meals.filter(belongsToActiveMess);
      mState.deposits = deposits.filter(belongsToActiveMess)
        .sort((a, b) => String(b.date + (b.createdAt || '')).localeCompare(String(a.date + (a.createdAt || ''))));
      mState.bazar = bazar.filter(belongsToActiveMess)
        .sort((a, b) => String(b.date + (b.createdAt || '')).localeCompare(String(a.date + (a.createdAt || ''))));
      mState.fixedBills = fixedBills.filter(belongsToActiveMess)
        .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

      const curMeta = mState.messList.find((x) => x.id === mState.activeMessId);
      mState.config = {
        messName: (curMeta && curMeta.name) || 'আমার মেস',
        managerName: (S().settings && S().settings.profileName) || '',
        paymentNumber: '',
        minMealRule: 0,
        guestMealRate: 0,
        rateLimit: 0,
        ramadanMode: false,
        equalSplitMode: false,
        ...(cfgRow && cfgRow.value ? cfgRow.value : {})
      };

      /* সিঙ্ক মেসের নাম messList-এ */
      if (curMeta && curMeta.name !== mState.config.messName) {
        curMeta.name = mState.config.messName;
      }

      mState.dailyMenus = (menusRow && menusRow.value) ? menusRow.value : {};
      mState.weeklyMenu = (weeklyRow && weeklyRow.value) ? weeklyRow.value : {};
      mState.dutyRoster = (dutyRow && Array.isArray(dutyRow.value)) ? dutyRow.value : [];
      mState.extras = {
        waterJars: {}, maidAbsent: [], contacts: [], assets: [],
        loansFines: [], stocks: [], settledMap: {}, lockedMonths: {}, mealOffSchedules: [],
        ...(exRow && exRow.value ? exRow.value : {})
      };

      if (!mState.monthKey) mState.monthKey = U().todayISO().slice(0, 7);
      if (!mState.mealDate || !mState.mealDate.startsWith(mState.monthKey)) {
        const today = U().todayISO();
        mState.mealDate = today.startsWith(mState.monthKey) ? today : `${mState.monthKey}-01`;
      }
    },

    async saveExtras() {
      await DB().put('settings', { key: settingKey('messProExtras'), value: mState.extras });
    },

    async open(tab = null) {
      await this.load();
      if (tab) mState.tab = tab;
      this.render(false);
    },

    setTab(tab) { U().haptic(8); mState.tab = tab; this.render(false); },
    setAccSubTab(sub) { U().haptic(8); mState.accSubTab = sub; this.render(false); },
    setSumFilter(f) { mState.sumFilter = f; this.render(false); },
    setBazarFilter(f) { mState.bazarFilter = f; this.render(false); },
    setBazarBuyerFilter(v) { mState.bazarBuyerFilter = v; this.render(false); },
    setBazarSearch(v) { mState.bazarSearch = String(v || ''); this.render(false); },
    shiftMessMonth(delta) { U().haptic(6); this.setMonth(shiftMonthKey(mState.monthKey || U().currentMonthKey(), delta)); },
    togglePrivacy() { mState.privacy = !mState.privacy; U().haptic(8); this.render(false); },

    setMonth(ym) {
      if (!ym) return;
      mState.monthKey = ym;
      const today = U().todayISO();
      mState.mealDate = today.startsWith(ym) ? today : `${ym}-01`;
      this.render(false);
    },
    setMealDate(iso) { if (!iso) return; mState.mealDate = iso; mState.monthKey = iso.slice(0, 7); this.render(false); },
    shiftMealDate(delta) { U().haptic(6); this.setMealDate(shiftISO(mState.mealDate, delta)); },

    /* =======================================================
       MULTI-MESS / CIRCLE SWITCHER
       ======================================================= */
    openMessSwitcher() {
      const html = `
        <div class="tx-list" style="margin-bottom:14px;">
          ${mState.messList.map((ms) => {
            const active = ms.id === mState.activeMessId;
            return `
              <div class="tx-item" style="${active ? 'border-color:var(--primary);background:var(--primary-soft);' : ''}">
                <div class="tx-info" onclick="App.Mess.switchMess('${ms.id}')" style="cursor:pointer;">
                  <div class="tx-title">${U().escapeHtml(ms.name)} ${active ? '<span class="badge badge-primary">চালু</span>' : ''}</div>
                  <div class="tx-meta">${ms.id === DEFAULT_MESS_ID ? 'মূল মেস / সার্কেল' : 'অতিরিক্ত মেস / গ্রুপ'}</div>
                </div>
                ${mState.messList.length > 1 && ms.id !== DEFAULT_MESS_ID ? `<button type="button" class="btn btn-danger btn-sm" onclick="App.Mess.deleteMessGroup('${ms.id}')">মুছুন</button>` : ''}
              </div>
            `;
          }).join('')}
        </div>
        <form id="mess-add-group-form" class="card" style="padding:11px;">
          <div class="form-group" style="margin-bottom:8px;">
            <label class="form-label">নতুন মেস / সার্কেল / ট্যুর গ্রুপ তৈরি করুন</label>
            <input type="text" id="mg-name" class="form-control" placeholder="যেমন: CIRCLE ⭕, হোস্টেল রুম ৪০২" required />
          </div>
          <label style="display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:0.82rem;">
            <input type="checkbox" id="mg-equal" /> সমান ভাগ মোড (মিল ছাড়া — ফ্রেন্ডস সার্কেলের জন্য)
          </label>
          <button type="submit" class="btn btn-primary btn-sm btn-block">+ নতুন মেস/সার্কেল খুলুন</button>
        </form>
        <button type="button" class="btn btn-secondary btn-sm btn-block" onclick="App.Mess.open()">‹ মেস ড্যাশবোর্ডে ফিরুন</button>
      `;
      U().openModal('মাল্টি মেস ও সার্কেল', html);

      document.getElementById('mess-add-group-form').onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('mg-name').value.trim();
        const eq = document.getElementById('mg-equal').checked;
        if (!name) return;
        const newId = U().uid('mess');
        mState.messList.push({ id: newId, name });
        await DB().put('settings', { key: 'messList', value: mState.messList });
        await DB().put('settings', {
          key: `messConfig_${newId}`,
          value: { messName: name, managerName: (S().settings && S().settings.profileName) || '', equalSplitMode: eq, minMealRule: 0, guestMealRate: 0, rateLimit: 0, ramadanMode: false, paymentNumber: '' }
        });
        await this.switchMess(newId);
      };
    },

    async switchMess(messId) {
      await DB().put('settings', { key: 'activeMessId', value: messId });
      mState.activeMessId = messId;
      mState.bazarFilter = 'all';
      mState.bazarBuyerFilter = '';
      U().toast('মেস / সার্কেল পরিবর্তন হয়েছে');
      await this.open('summary');
    },

    async deleteMessGroup(messId) {
      if (messId === DEFAULT_MESS_ID) return;
      if (!(await U().confirm('এই মেস গ্রুপটি মুছবেন?', 'গ্রুপের তালিকা থেকে এটি সরে যাবে।'))) return;
      mState.messList = mState.messList.filter((x) => x.id !== messId);
      await DB().put('settings', { key: 'messList', value: mState.messList });
      if (mState.activeMessId === messId) {
        mState.activeMessId = DEFAULT_MESS_ID;
        await DB().put('settings', { key: 'activeMessId', value: DEFAULT_MESS_ID });
      }
      U().toast('গ্রুপ মুছে ফেলা হয়েছে');
      this.openMessSwitcher();
    },

    /* =======================================================
       GUEST / MESS-ONLY LOCK MODE (ফোন বন্ধুর হাতে দিলে)
       ======================================================= */
    toggleGuestLock() {
      if (mState.guestLock) {
        this.promptGuestUnlock();
        return;
      }
      const appPin = (S().settings && S().settings.pinEnabled && S().settings.pinCode) ? String(S().settings.pinCode) : '';
      const html = `
        <form id="mess-guest-lock-form">
          <p class="setting-sub" style="margin-bottom:10px;">
            <strong>শুধু মেস মোড</strong> চালু করলে বন্ধুর হাতে ফোন দিলেও তিনি মেস ম্যানেজার থেকে বের হয়ে আপনার ব্যক্তিগত ব্যালেন্স, ওয়ালেট বা টিউশন আয় দেখতে পারবেন না।
          </p>
          <div class="form-group">
            <label class="form-label">আনলক করার ৪ সংখ্যার গোপন পিন দিন *</label>
            <input type="password" inputmode="numeric" maxlength="4" id="mgl-pin" class="form-control" value="${U().escapeHtml(appPin)}" placeholder="যেমন: 1234" required autofocus />
          </div>
          <button type="submit" class="btn btn-primary btn-block">🔒 শুধু মেস মোড চালু করুন</button>
        </form>
      `;
      U().openModal('গেস্ট / শুধু মেস মোড', html);
      document.getElementById('mess-guest-lock-form').onsubmit = (e) => {
        e.preventDefault();
        const pin = U().normalizeDigits(document.getElementById('mgl-pin').value.trim());
        if (!/^\d{4}$/.test(pin)) { U().toast('৪ সংখ্যার পিন লিখুন'); return; }
        mState.guestPin = pin;
        mState.guestLock = true;
        U().haptic(18);
        U().toast('🔒 শুধু মেস মোড চালু হয়েছে — বের হতে পিন লাগবে');
        this.render(false);
      };
    },

    promptGuestUnlock() {
      const html = `
        <form id="mess-guest-unlock-form">
          <p class="setting-sub" style="margin-bottom:10px;">মেস ম্যানেজার থেকে বের হয়ে মূল অ্যাপে যেতে আপনার ৪ সংখ্যার পিন দিন:</p>
          <div class="form-group">
            <input type="password" inputmode="numeric" maxlength="4" id="mgu-pin" class="form-control" placeholder="৪ সংখ্যার পিন..." required autofocus />
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-secondary" onclick="App.Mess.render(false)">মেসে ফিরুন</button>
            <button type="submit" class="btn btn-primary btn-block">🔓 আনলক করুন</button>
          </div>
        </form>
      `;
      U().openModal('মেস-অনলি লক আনলক', html);
      document.getElementById('mess-guest-unlock-form').onsubmit = (e) => {
        e.preventDefault();
        const val = U().normalizeDigits(document.getElementById('mgu-pin').value.trim());
        if (val !== mState.guestPin) {
          U().haptic(30);
          U().toast('পিন সঠিক হয়নি!');
          return;
        }
        mState.guestLock = false;
        mState.guestPin = '';
        U().haptic(14);
        U().toast('🔓 মেস-অনলি লক বন্ধ হয়েছে');
        this.render(false);
      };
    },

    /* =======================================================
       CORE ACCOUNTING ENGINE (100% AIRTIGHT MATH)
       ======================================================= */
    calculateMonth(ym = mState.monthKey) {
      const monthMeals = mState.meals.filter((x) => x.monthKey === ym);
      const monthDeposits = mState.deposits.filter((x) => x.monthKey === ym);
      const monthBazar = mState.bazar.filter((x) => x.monthKey === ym);
      const monthBills = mState.fixedBills.filter((x) => x.monthKey === ym);
      const monthLoansFines = (mState.extras.loansFines || []).filter((x) => (x.monthKey || String(x.date || '').slice(0, 7)) === ym);

      const activeMembers = mState.members.filter((m) => m.active !== false);
      const activeIds = new Set(activeMembers.map((m) => m.id));

      const participating = mState.members.filter((m) => {
        if (m.active !== false) return true;
        return monthMeals.some((x) => x.memberId === m.id && U().safeNum(x.total) > 0)
          || monthDeposits.some((x) => x.memberId === m.id && U().safeNum(x.amount) !== 0)
          || monthLoansFines.some((x) => x.memberId === m.id);
      });

      const equalMode = Boolean(mState.config.equalSplitMode);
      const guestFixedRate = equalMode ? 0 : U().safeNum(mState.config.guestMealRate || 0);
      const minRule = equalMode ? 0 : U().safeNum(mState.config.minMealRule || 0);

      const defaultTargets = participating.filter((m) => activeIds.has(m.id)).map((m) => m.id);
      const fallbackTargets = defaultTargets.length ? defaultTargets : participating.map((m) => m.id);

      let totalMealBazar = 0;
      let totalCommonExpense = 0;
      let totalSpecificExpense = 0;
      let totalFare = 0;
      let totalUnpaidCredit = 0;

      const commonShareMap = {};
      const specificShareMap = {};
      const fixedShareMap = {};
      const loanMap = {};
      const fineMap = {};
      participating.forEach((m) => {
        commonShareMap[m.id] = 0;
        specificShareMap[m.id] = 0;
        fixedShareMap[m.id] = 0;
        loanMap[m.id] = 0;
        fineMap[m.id] = 0;
      });

      /* ৩ ধরনের বাজার ও খরচ বিভাজন + ভাড়া + দোকান বাকি */
      monthBazar.forEach((b) => {
        const amt = round2(b.amount);
        if (amt <= 0) return;
        const fare = Math.min(amt, Math.max(0, round2(b.fare || 0)));
        const tp = b.expenseType || 'meal';
        totalFare = round2(totalFare + fare);
        if (b.isCredit && !b.creditPaid) {
          totalUnpaidCredit = round2(totalUnpaidCredit + amt);
        }

        if (tp === 'specific') {
          totalSpecificExpense = round2(totalSpecificExpense + amt);
          let targets = (Array.isArray(b.splitMembers) && b.splitMembers.length)
            ? b.splitMembers.filter((id) => specificShareMap[id] !== undefined)
            : fallbackTargets;
          if (!targets.length) targets = fallbackTargets;
          if (targets.length) {
            const perHead = amt / targets.length;
            targets.forEach((id) => { specificShareMap[id] = round2(specificShareMap[id] + perHead); });
          }
        } else if (tp === 'common' || equalMode) {
          if (tp === 'meal') totalMealBazar = round2(totalMealBazar + amt);
          else totalCommonExpense = round2(totalCommonExpense + amt);
          if (fallbackTargets.length) {
            const perHead = amt / fallbackTargets.length;
            fallbackTargets.forEach((id) => { commonShareMap[id] = round2(commonShareMap[id] + perHead); });
          }
        } else {
          /* মিল বাজার (ভাড়া যদি কমন খরচে ধরা হয় তবে সেটি আলাদা কমন পুলে যাবে) */
          if (fare > 0 && b.fareType === 'common') {
            const mealPart = round2(amt - fare);
            totalMealBazar = round2(totalMealBazar + mealPart);
            totalCommonExpense = round2(totalCommonExpense + fare);
            if (fallbackTargets.length) {
              const perHead = fare / fallbackTargets.length;
              fallbackTargets.forEach((id) => { commonShareMap[id] = round2(commonShareMap[id] + perHead); });
            }
          } else {
            totalMealBazar = round2(totalMealBazar + amt);
          }
        }
      });

      /* ফিক্সড বিল বণ্টন */
      let totalFixedBills = 0;
      monthBills.forEach((bill) => {
        const amt = round2(bill.amount);
        if (amt <= 0) return;
        totalFixedBills = round2(totalFixedBills + amt);
        let targets = (bill.splitMode === 'custom' && Array.isArray(bill.memberIds) && bill.memberIds.length)
          ? bill.memberIds.filter((id) => fixedShareMap[id] !== undefined)
          : fallbackTargets;
        if (!targets.length) targets = fallbackTargets;
        if (targets.length) {
          const perHead = amt / targets.length;
          targets.forEach((id) => { fixedShareMap[id] = round2(fixedShareMap[id] + perHead); });
        }
      });

      /* লোন ও জরিমানা */
      let totalLoansOut = 0;
      let totalFines = 0;
      monthLoansFines.forEach((lf) => {
        const amt = round2(lf.amount);
        if (amt <= 0 || loanMap[lf.memberId] === undefined) return;
        if (lf.type === 'loan') {
          loanMap[lf.memberId] = round2(loanMap[lf.memberId] + amt);
          totalLoansOut = round2(totalLoansOut + amt);
        } else {
          fineMap[lf.memberId] = round2(fineMap[lf.memberId] + amt);
          totalFines = round2(totalFines + amt);
        }
      });

      /* মিল হিসাব (মিনিমাম মিল ও গেস্ট ফিক্সড রেটসহ) */
      let totalBilledMeals = 0;
      let totalRegularBilled = 0;
      let totalGuestMeals = 0;
      const regularMap = {};
      const guestMap = {};
      const billedMealMap = {};

      participating.forEach((m) => {
        const mLogs = monthMeals.filter((x) => x.memberId === m.id);
        const regActual = round2(mLogs.reduce((s, x) => s + U().safeNum(x.breakfast) + U().safeNum(x.lunch) + U().safeNum(x.dinner), 0));
        const gstActual = round2(mLogs.reduce((s, x) => s + U().safeNum(x.guest), 0));
        const totalActual = round2(regActual + gstActual);

        if (guestFixedRate > 0) {
          const regBilled = (m.active !== false && minRule > 0 && regActual > 0 && regActual < minRule) ? minRule : regActual;
          regularMap[m.id] = regBilled;
          guestMap[m.id] = gstActual;
          billedMealMap[m.id] = round2(regBilled + gstActual);
          totalRegularBilled = round2(totalRegularBilled + regBilled);
        } else {
          const billed = (m.active !== false && minRule > 0 && totalActual > 0 && totalActual < minRule) ? minRule : totalActual;
          regularMap[m.id] = regActual;
          guestMap[m.id] = gstActual;
          billedMealMap[m.id] = billed;
        }
        totalGuestMeals = round2(totalGuestMeals + gstActual);
        totalBilledMeals = round2(totalBilledMeals + billedMealMap[m.id]);
      });

      let mealRate = 0;
      if (!equalMode) {
        if (guestFixedRate > 0) {
          const guestPool = round2(totalGuestMeals * guestFixedRate);
          const regularPool = Math.max(0, round2(totalMealBazar - guestPool));
          mealRate = totalRegularBilled > 0 ? round2(regularPool / totalRegularBilled) : 0;
        } else {
          mealRate = totalBilledMeals > 0 ? round2(totalMealBazar / totalBilledMeals) : 0;
        }
      }

      const totalDeposits = round2(monthDeposits.reduce((s, d) => s + U().safeNum(d.amount), 0));
      let totalSeatRent = 0;

      const memberStats = participating.map((m) => {
        const meals = billedMealMap[m.id] || 0;
        const regMeals = regularMap[m.id] || 0;
        const guestMeals = guestMap[m.id] || 0;
        const deposit = round2(monthDeposits.filter((x) => x.memberId === m.id).reduce((s, x) => s + U().safeNum(x.amount), 0));

        let mealCost = 0;
        if (!equalMode) {
          mealCost = guestFixedRate > 0
            ? round2(regMeals * mealRate + guestMeals * guestFixedRate)
            : round2(meals * mealRate);
        }

        const seatRent = m.active !== false ? U().safeNum(m.seatRent || 0) : 0;
        totalSeatRent = round2(totalSeatRent + seatRent);
        const commonShare = commonShareMap[m.id] || 0;
        const specificShare = specificShareMap[m.id] || 0;
        const fixedOnly = fixedShareMap[m.id] || 0;
        const fixedShare = round2(fixedOnly + seatRent);
        const loanAmt = loanMap[m.id] || 0;
        const fineAmt = fineMap[m.id] || 0;
        const extraOther = round2(commonShare + specificShare + loanAmt + fineAmt);
        const totalBill = round2(mealCost + fixedShare + extraOther);
        const balance = round2(deposit - totalBill);
        const settled = Boolean(mState.extras.settledMap && mState.extras.settledMap[`${ym}_${m.id}`]);

        return {
          member: m, meals, regMeals, guestMeals, deposit,
          mealCost, seatRent, fixedOnly, fixedShare,
          commonShare, specificShare, loanAmt, fineAmt, extraOther,
          totalBill, balance, settled
        };
      });

      const totalAllBazar = round2(totalMealBazar + totalCommonExpense + totalSpecificExpense);
      const totalExpense = round2(totalAllBazar + totalFixedBills);
      const cashOut = round2((totalAllBazar - totalUnpaidCredit) + totalFixedBills + totalLoansOut);
      const cashInHand = round2(totalDeposits - cashOut);

      return {
        ym, equalMode, guestFixedRate,
        monthMeals, monthDeposits, monthBazar, monthBills, monthLoansFines, participating,
        totalBazar: totalMealBazar, totalCommonExpense, totalSpecificExpense, totalAllBazar,
        totalFare, totalUnpaidCredit, totalDeposits, totalFixedBills, totalSeatRent,
        totalLoansOut, totalFines, totalExpense, cashOut,
        totalMeals: totalBilledMeals, totalGuestMeals, mealRate, cashInHand, memberStats
      };
    },

    getMealRecord(memberId, dateISO) {
      const ym = dateISO.slice(0, 7);
      const prefix = mState.activeMessId === DEFAULT_MESS_ID ? '' : `${mState.activeMessId}_`;
      const id = `${prefix}${ym}_${dateISO}_${memberId}`;
      return mState.meals.find((x) => x.id === id) || {
        id, messId: mState.activeMessId, monthKey: ym, date: dateISO, memberId, breakfast: 0, lunch: 0, dinner: 0, guest: 0, total: 0
      };
    },

    /* =======================================================
       MAIN MODAL RENDERER
       ======================================================= */
    render(preserveScroll = false) {
      const bodyEl = document.getElementById('modal-body');
      const prevScroll = preserveScroll && bodyEl ? bodyEl.scrollTop : 0;
      const calc = this.calculateMonth(mState.monthKey);
      const activeMembers = mState.members.filter((m) => m.active !== false);
      const locked = isMonthLocked(mState.monthKey);
      const esc = (s) => U().escapeHtml(String(s || ''));

      let content = '';
      if (mState.tab === 'summary') content = this._renderSummaryTab(calc);
      else if (mState.tab === 'meals') content = this._renderMealsAndMenuTab(activeMembers, calc);
      else if (mState.tab === 'bazar') content = this._renderBazarTab(calc);
      else if (mState.tab === 'accounts') content = this._renderAccountsTab(calc);
      else content = this._renderMembersTab();

      const cashNeg = calc.cashInHand < 0;
      const html = `
        <div class="v359-mess-shell no-translate">
          <!-- Executive Compact Header -->
          <div class="v359-mess-hdr">
            <div class="v359-mh-row1">
              <button type="button" class="v359-mess-switcher" onclick="App.Mess.openMessSwitcher()">
                <span class="v359-ms-dot"></span>
                <span class="v359-ms-name">${locked ? '🔒 ' : ''}${esc(mState.config.messName || ML('আমার মেস', 'My Mess'))}</span>
                <span class="v359-ms-caret">▾</span>
              </button>
              <div class="v359-mh-actions">
                <button type="button" class="v359-icon-btn${mState.guestLock ? ' is-danger' : ''}" title="${ML('শুধু মেস লক মোড', 'Mess-Only Lock')}" onclick="App.Mess.toggleGuestLock()">${SVG.lock}</button>
                <button type="button" class="v359-icon-btn${mState.privacy ? ' is-on' : ''}" title="${ML('প্রাইভেসি', 'Privacy')}" onclick="App.Mess.togglePrivacy()">${mState.privacy ? SVG.eyeOff : SVG.eye}</button>
                <button type="button" class="v359-icon-btn" title="${ML('লাইভ মেস ওয়েব পোর্টাল', 'Mess Web Portal')}" onclick="if(App.V35&&App.V35.exportMessPortal){App.V35.exportMessPortal();}else{App.Mess.shareFullWhatsAppReport();}">${SVG.globe}</button>
                <button type="button" class="v359-icon-btn is-accent" title="${ML('প্রো টুলস', 'Pro Tools')}" onclick="App.Mess.openProTools()">⋮</button>
              </div>
            </div>
            <div class="v359-mh-row2">
              <div class="v359-mh-kpis">
                <span class="v359-kpi-pill">${calc.equalMode ? ML('সমান ভাগ', 'Equal Split') : `${ML('রেট', 'Rate')}: <strong>${esc(money(calc.mealRate))}</strong>`}</span>
                <span class="v359-kpi-pill ${cashNeg ? 'is-bad' : 'is-good'}">${ML('ক্যাশ', 'Cash')}: <strong>${esc(money(calc.cashInHand))}</strong></span>
              </div>
              <div class="v359-month-step">
                <button type="button" class="v359-mstep-btn" onclick="App.Mess.shiftMessMonth(-1)" aria-label="Prev Month">‹</button>
                <label class="v359-mstep-lbl">
                  <span>${esc(formatMessMonthLabel(mState.monthKey))} ▾</span>
                  <input type="month" value="${esc(mState.monthKey)}" onchange="App.Mess.setMonth(this.value)" />
                </label>
                <button type="button" class="v359-mstep-btn" onclick="App.Mess.shiftMessMonth(1)" aria-label="Next Month">›</button>
              </div>
            </div>
          </div>

          ${mState.guestLock ? `<div class="v359-alert-strip is-err"><span>${ML('শুধু মেস মোড চালু (ব্যক্তিগত হিসাব লক)', 'Mess-Only Lock Active (Personal Ledger Protected)')}</span><button type="button" onclick="App.Mess.promptGuestUnlock()">${ML('আনলক', 'Unlock')}</button></div>` : ''}
          ${locked ? `<div class="v359-alert-strip is-warn"><span>🔒 ${esc(formatMessMonthLabel(mState.monthKey))} ${ML('লক করা আছে', 'is locked')}</span><button type="button" onclick="App.Mess.toggleMonthLock()">${ML('আনলক', 'Unlock')}</button></div>` : ''}

          <!-- Single-Line Non-Wrapping 5-Tab Executive Bar -->
          <div class="v359-mess-tabs" role="tablist">
            <button type="button" class="v359-tab-btn${mState.tab === 'summary' ? ' active' : ''}" onclick="App.Mess.setTab('summary')">${ML('হিসাব', 'Summary')}</button>
            <button type="button" class="v359-tab-btn${mState.tab === 'meals' ? ' active' : ''}" onclick="App.Mess.setTab('meals')">${ML('মিল', 'Meals')}</button>
            <button type="button" class="v359-tab-btn${mState.tab === 'bazar' ? ' active' : ''}" onclick="App.Mess.setTab('bazar')">${ML('বাজার', 'Bazar')}</button>
            <button type="button" class="v359-tab-btn${mState.tab === 'accounts' ? ' active' : ''}" onclick="App.Mess.setTab('accounts')">${ML('জমা/বিল', 'Bills')}</button>
            <button type="button" class="v359-tab-btn${mState.tab === 'members' ? ' active' : ''}" onclick="App.Mess.setTab('members')">${ML('সদস্য', 'Members')}</button>
          </div>

          <div class="v359-tab-body">
            ${content}
          </div>
        </div>
      `;

      U().openModal(ML('মেস ম্যানেজার', 'Mess Manager'), html);
      if (preserveScroll) {
        const freshBody = document.getElementById('modal-body');
        if (freshBody) freshBody.scrollTop = prevScroll;
      }
      if (mState.tab === 'bazar') {
        const bzInp = document.getElementById('v359-bz-search');
        if (bzInp) {
          let tmr = null;
          bzInp.oninput = (e) => {
            mState.bazarSearch = e.target.value || '';
            if (tmr) clearTimeout(tmr);
            tmr = setTimeout(() => {
              const listHost = document.getElementById('v359-bz-list');
              if (listHost) listHost.innerHTML = this._renderBazarItemsHtml(this.calculateMonth(mState.monthKey));
            }, 90);
          };
        }
      }
    },

    /* =======================================================
       TAB 1: EXECUTIVE SUMMARY + SETTLEMENT OPTIMIZER + MEMBER CARDS
       ======================================================= */
    _renderSummaryTab(calc) {
      const esc = (s) => U().escapeHtml(String(s || ''));
      if (!mState.members.length) {
        return `
          <div class="v356-empty-card" style="padding:28px 16px;">
            <div class="v356-empty-ico">${SVG.menu}</div>
            <div class="v356-empty-title">${ML('মেসের হিসাব শুরু করুন', 'Start Your Mess Ledger')}</div>
            <div class="v356-empty-sub">${ML('প্রথমে মেসের সদস্যদের নাম যোগ করুন—তারপর মিল, বাজার ও অটো নিষ্পত্তি সব নিজে থেকেই হিসাব হবে।', 'Add your mess members first to track meals, bazar, and auto-settlements.')}</div>
            <button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;" onclick="App.Mess.openMemberForm()">+ ${ML('প্রথম সদস্য যোগ করুন', 'Add First Member')}</button>
          </div>
        `;
      }

      const rateLimit = U().safeNum(mState.config.rateLimit || 0);
      const rateAlert = !calc.equalMode && rateLimit > 0 && calc.mealRate > rateLimit;
      const topEater = [...calc.memberStats].sort((a, b) => b.meals - a.meals)[0];
      const buyerCounts = {};
      calc.monthBazar.forEach((b) => { if (b.buyerName) buyerCounts[b.buyerName] = (buyerCounts[b.buyerName] || 0) + 1; });
      const topBuyer = Object.entries(buyerCounts).sort((a, b) => b[1] - a[1])[0];

      const filteredStats = calc.memberStats.filter((st) => {
        if (mState.sumFilter === 'due') return st.balance < 0;
        if (mState.sumFilter === 'receive') return st.balance >= 0;
        return true;
      });

      const activeCount = Math.max(1, calc.participating.filter((x) => x.active !== false).length || calc.participating.length);
      const perHeadEq = round2((calc.totalBazar + calc.totalCommonExpense) / activeCount);

      /* Previous month meal rate delta */
      const prevCalc = this.calculateMonth(shiftMonthKey(calc.ym, -1));
      let rateDeltaHtml = '';
      if (!calc.equalMode && prevCalc.mealRate > 0 && calc.mealRate > 0) {
        const diff = round2(calc.mealRate - prevCalc.mealRate);
        if (Math.abs(diff) >= 0.2) {
          const isUp = diff > 0;
          rateDeltaHtml = `<span class="v359-rate-delta ${isUp ? 'is-up' : 'is-down'}">${isUp ? '↑ +' : '↓ -'}${esc(money(Math.abs(diff)))} ${ML('গত মাস', 'prev')}</span>`;
        }
      }

      /* Mess Cash Runway estimate */
      const mealDaysLogged = new Set(calc.monthMeals.filter((m) => U().safeNum(m.total) > 0).map((m) => m.date)).size;
      const avgDailyBazar = mealDaysLogged > 0 ? calc.totalAllBazar / mealDaysLogged : 0;
      const cashRunwayDays = (avgDailyBazar > 0 && calc.cashInHand > 0) ? Math.floor(calc.cashInHand / avgDailyBazar) : null;

      /* Collection Ratio (Deposits vs Total Member Bills) */
      const totalAllBills = round2(calc.memberStats.reduce((s, st) => s + st.totalBill, 0));
      const collectPct = totalAllBills > 0 ? Math.min(100, Math.round((calc.totalDeposits / totalAllBills) * 100)) : (calc.totalDeposits > 0 ? 100 : 0);

      /* Optimal Settlements */
      const settlements = computeOptimalSettlements(calc.memberStats);

      return `
        ${rateAlert ? `<div class="v359-alert-strip is-err"><span>⚠️ ${ML('মিল রেট অ্যালার্ট:', 'Meal Rate Alert:')} ${esc(money(calc.mealRate))} &gt; ${esc(money(rateLimit))}</span></div>` : ''}

        <!-- Executive Emerald-Slate Mess Vault Hero -->
        <div class="v359-hero">
          <div class="v359-hero-top">
            <div style="min-width:0;">
              <div class="v359-h-lbl">${calc.equalMode ? ML('জনপ্রতি সমান ভাগ', 'Per-Person Equal Split') : `${ML('বর্তমান মিল রেট', 'Current Meal Rate')} (${esc(formatMessMonthLabel(calc.ym))})`}</div>
              <div class="v359-h-big">
                <span>${esc(money(calc.equalMode ? perHeadEq : calc.mealRate))}</span>
                ${rateDeltaHtml}
              </div>
            </div>
            <div class="v359-h-cash">
              <div class="v359-h-lbl">${ML('হাতে ক্যাশ', 'Cash in Hand')}</div>
              <div class="v359-h-cval">${esc(money(calc.cashInHand))}</div>
              ${cashRunwayDays !== null && !mState.privacy ? `<div class="v359-h-runway">${ML(`~${cashRunwayDays} দিন চলবে`, `~${cashRunwayDays}d runway`)}</div>` : ''}
            </div>
          </div>

          <div class="v359-hero-grid">
            <button type="button" class="v359-htile" onclick="App.Mess.setTab('bazar')">
              <span>${ML('মিল বাজার', 'Meal Bazar')}</span>
              <strong>${esc(money(calc.totalBazar))}</strong>
            </button>
            <button type="button" class="v359-htile" onclick="App.Mess.setTab('meals')">
              <span>${calc.equalMode ? ML('অন্যান্য/কমন', 'Common') : ML('মোট মিল', 'Total Meals')}</span>
              <strong>${calc.equalMode ? esc(money(round2(calc.totalCommonExpense + calc.totalSpecificExpense))) : `${esc(fmtMeal(calc.totalMeals))}${isMessEn() ? '' : ' টি'}`}</strong>
            </button>
            <button type="button" class="v359-htile" onclick="App.Mess.setTab('accounts')">
              <span>${ML('মোট জমা', 'Deposits')}</span>
              <strong>${esc(money(calc.totalDeposits))}</strong>
            </button>
            <button type="button" class="v359-htile" onclick="App.Mess.setAccSubTab('bills');App.Mess.setTab('accounts')">
              <span>${ML('কমন + বিল', 'Common+Bills')}</span>
              <strong>${esc(money(round2(calc.totalCommonExpense + calc.totalSpecificExpense + calc.totalFixedBills)))}</strong>
            </button>
          </div>

          ${totalAllBills > 0 ? `
            <div class="v359-hero-prog">
              <div class="v359-hp-track"><div class="v359-hp-fill" style="width:${mState.privacy ? 0 : collectPct}%;"></div></div>
              <span>${mState.privacy ? '••••' : ML(`মোট বিলের ${collectPct}% জমা হয়েছে`, `${collectPct}% collected`)}</span>
            </div>
          ` : ''}

          ${calc.totalUnpaidCredit > 0 ? `
            <button type="button" class="v359-credit-pill" onclick="App.Mess.setBazarFilter('credit');App.Mess.setTab('bazar')">
              ${ML('দোকানে বাকি আছে:', 'Shop Credit Due:')} <strong>${esc(money(calc.totalUnpaidCredit))}</strong> →
            </button>
          ` : ''}
        </div>

        <!-- v3.6.0 Mess Ultra-Pro Quick Strip (Simulator, A4 PDF, Inflation Radar, Shopping List) -->
        <div class="v360-ultra-strip">
          <button type="button" class="v360-us-btn" onclick="if(App.MessPro)App.MessPro.openMealRateSimulator()">${SVG.chart}<span>${ML('সিমুলেটর', 'Simulator')}</span></button>
          <button type="button" class="v360-us-btn" onclick="if(App.MessPro)App.MessPro.exportMessPdfStatement()">${SVG.image}<span>${ML('A4 PDF', 'A4 PDF')}</span></button>
          <button type="button" class="v360-us-btn" onclick="if(App.MessPro)App.MessPro.openPriceInflationRadar()">${SVG.spark}<span>${ML('দর রাডার', 'Price Radar')}</span></button>
          <button type="button" class="v360-us-btn" onclick="if(App.MessPro)App.MessPro.openShoppingChecklistModal()">${SVG.grid}<span>${ML('বাজার লিস্ট', 'Shop List')}</span></button>
        </div>

        <!-- Smart Auto-Settlement Optimizer Preview -->
        ${settlements.length ? `
          <div class="v359-settle-banner" onclick="App.Mess.openSettlementOptimizer()">
            <div class="v359-sb-ico">${SVG.swap}</div>
            <div class="v359-sb-copy">
              <strong>${ML('স্মার্ট নিষ্পত্তি প্ল্যান (কে কাকে দেবে)', 'Smart Settlement Plan')}</strong>
              <small>${ML(`মাত্র ${settlements.length}টি লেনদেনে সব হিসাব শোধ হবে — ট্যাপ করে দেখুন`, `Settle all balances in just ${settlements.length} transfers — tap to view`)}</small>
            </div>
            <span class="v359-sb-arrow">›</span>
          </div>
        ` : ''}

        <!-- Member Ledger Section Header -->
        <div class="v359-sec-head">
          <span class="v359-sec-title">${ML('সদস্যভিত্তিক হিসাব', 'Member Balances')}</span>
          <button type="button" class="v359-sec-act" onclick="App.Mess.carryForwardToNextMonth()">${SVG.sync} ${ML('পরের মাসে জের', 'Carry Forward')}</button>
        </div>

        <div class="chip-bar" style="margin-bottom:8px;">
          <button type="button" class="chip ${mState.sumFilter === 'all' ? 'active' : ''}" onclick="App.Mess.setSumFilter('all')">${ML('সবাই', 'All')} (${U().toDigits(calc.memberStats.length)})</button>
          <button type="button" class="chip ${mState.sumFilter === 'due' ? 'active' : ''}" onclick="App.Mess.setSumFilter('due')">${ML('দিবে', 'Owes')} (${U().toDigits(calc.memberStats.filter((x) => x.balance < 0).length)})</button>
          <button type="button" class="chip ${mState.sumFilter === 'receive' ? 'active' : ''}" onclick="App.Mess.setSumFilter('receive')">${ML('পাবে', 'Gets')} (${U().toDigits(calc.memberStats.filter((x) => x.balance >= 0).length)})</button>
        </div>

        <div class="v359-mem-list">
          ${filteredStats.map((st) => {
            const isReceive = st.balance >= 0;
            const safeMid = esc(st.member.id);
            const initChar = esc((st.member.name || 'M').slice(0, 1).toUpperCase());
            const paidPct = st.totalBill > 0 ? Math.min(100, Math.round((st.deposit / st.totalBill) * 100)) : (st.deposit > 0 ? 100 : 0);
            const parts = [];
            if (!calc.equalMode) parts.push(`${ML('মিল', 'Meals')}: ${fmtMeal(st.meals)} (${money(st.mealCost)})`);
            if (st.commonShare > 0) parts.push(`${ML('কমন', 'Common')}: ${money(st.commonShare)}`);
            if (st.specificShare > 0) parts.push(`${ML('নির্দিষ্ট', 'Special')}: ${money(st.specificShare)}`);
            if (st.fixedShare > 0) parts.push(`${ML('বিল/সিট', 'Bills')}: ${money(st.fixedShare)}`);
            if (st.loanAmt + st.fineAmt > 0) parts.push(`${ML('লোন/জরিমানা', 'Loan/Fine')}: ${money(round2(st.loanAmt + st.fineAmt))}`);
            const dueFill = st.balance < 0 ? round2(Math.abs(st.balance)) : '';

            return `
              <div class="v359-mem-card${st.settled ? ' is-settled' : ''}">
                <div class="v359-mc-top">
                  <span class="v359-avatar ${isReceive ? 'is-ok' : 'is-due'}">${initChar}</span>
                  <div class="v359-mc-info">
                    <div class="v359-mc-name">
                      <span>${esc(st.member.name)}</span>
                      ${st.member.bloodGroup ? `<span class="v359-blood">${esc(st.member.bloodGroup)}</span>` : ''}
                      ${st.settled ? `<span class="v359-settled-tag">✓ ${ML('শোধ', 'Settled')}</span>` : ''}
                    </div>
                    <div class="v359-mc-sub">${esc(parts.join(' · ') || ML('এই মাসে এখনো খরচ নেই', 'No charges this month'))}</div>
                  </div>
                  <span class="v359-bal-pill ${isReceive ? 'is-ok' : 'is-due'}">${isReceive ? ML('পাবে', 'Gets') : ML('দিবে', 'Owes')} ${esc(money(Math.abs(st.balance)))}</span>
                </div>

                ${st.totalBill > 0 ? `
                  <div class="v359-mc-prog">
                    <div class="v359-mcp-track"><div class="v359-mcp-fill ${isReceive ? 'is-ok' : (paidPct >= 60 ? 'is-warn' : 'is-due')}" style="width:${mState.privacy ? 0 : paidPct}%;"></div></div>
                    <span>${ML('জমা', 'Paid')}: <b>${esc(money(st.deposit))}</b> / ${ML('বিল', 'Bill')}: <b>${esc(money(st.totalBill))}</b></span>
                  </div>
                ` : `
                  <div class="v359-mc-meta">${ML('জমা', 'Paid')}: <b>${esc(money(st.deposit))}</b> · ${ML('বিল', 'Bill')}: <b>${esc(money(st.totalBill))}</b></div>
                `}

                <div class="v359-mc-actions">
                  <button type="button" class="v359-act-pill is-dep" onclick="App.Mess.openDepositForm('${safeMid}', '${dueFill}')">+ ${ML('জমা', 'Deposit')}</button>
                  <button type="button" class="v359-act-pill" onclick="App.MessPro ? App.MessPro.openMemberStatementCard('${safeMid}') : App.Utils.toast('MessPro unavailable')">${SVG.image} ${ML('স্লিপ', 'Slip')}</button>
                  <button type="button" class="v359-act-pill" onclick="App.Mess.shareMemberBill('${safeMid}')">${SVG.share} ${ML('পাঠান', 'Share')}</button>
                  <button type="button" class="v359-act-pill${st.settled ? ' is-done' : ''}" onclick="App.Mess.toggleSettled('${safeMid}')">${st.settled ? '✓' : '○'} ${ML('শোধ', 'Done')}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        ${(topEater && topEater.meals > 0) || topBuyer ? `
          <div class="v359-highlight-card">
            <div class="v359-hl-head">${SVG.spark} <strong>${ML('মাসের হাইলাইটস', 'Monthly Highlights')}</strong></div>
            <div class="v359-hl-grid">
              ${topEater && topEater.meals > 0 ? `<div><span>${ML('সর্বোচ্চ মিল', 'Top Meals')}</span><strong>${esc(topEater.member.name)} (${esc(fmtMeal(topEater.meals))})</strong></div>` : ''}
              ${topBuyer ? `<div><span>${ML('সেরা বাজারকারী', 'Top Shopper')}</span><strong>${esc(topBuyer[0])} (${U().toDigits(topBuyer[1])}${ML(' দিন', 'd')})</strong></div>` : ''}
            </div>
          </div>
        ` : ''}

        <!-- Executive Export & Share Footer -->
        <div class="v359-share-grid">
          <button type="button" class="v359-share-btn is-primary" onclick="App.Mess.openSummaryImageCard()">${SVG.image}<span>${ML('গ্রুপ PNG কার্ড', 'Group PNG Card')}</span></button>
          <button type="button" class="v359-share-btn" onclick="App.MessPro ? App.MessPro.openMonthlyExpenseSheetCard() : App.Mess.exportMessCSV()">${SVG.chart}<span>${ML('মাসিক খরচ শিট', 'Expense Sheet')}</span></button>
          <button type="button" class="v359-share-btn" onclick="if(App.V35&&App.V35.exportMessPortal){App.V35.exportMessPortal();}else{App.Mess.shareFullWhatsAppReport();}">${SVG.globe}<span>${ML('মেস ওয়েব পোর্টাল', 'Live Web Portal')}</span></button>
          <button type="button" class="v359-share-btn" onclick="App.Mess.shareFullWhatsAppReport()">${SVG.share}<span>${ML('WhatsApp রিপোর্ট', 'WhatsApp Text')}</span></button>
        </div>
        <button type="button" class="btn btn-secondary btn-sm btn-block" style="margin-top:7px;" onclick="App.Mess.exportMessCSV()">${ML('মেস হিসাব CSV / Excel ডাউনলোড', 'Download Mess CSV / Excel')}</button>
      `;
    },

    openSettlementOptimizer() {
      const calc = this.calculateMonth(mState.monthKey);
      const transfers = computeOptimalSettlements(calc.memberStats);
      const esc = (s) => U().escapeHtml(String(s || ''));
      const payNum = mState.config.paymentNumber || '';

      U().openModal(
        ML('স্মার্ট নিষ্পত্তি অপটিমাইজার', 'Smart Settlement Optimizer'),
        `
          <div class="no-translate" style="display:flex;flex-direction:column;gap:10px;">
            <button type="button" class="btn btn-secondary btn-sm" style="align-self:flex-start;" onclick="App.Mess.open('summary')">‹ ${ML('হিসাবে ফিরুন', 'Back to Summary')}</button>
            <div class="setting-sub" style="line-height:1.45;">
              ${ML('সর্বনিম্ন সংখ্যক লেনদেনে মেসের সবার পাওনা-দেনা মেটানোর অটোমেটিক সমাধান (নিষ্পত্তিকৃত সদস্য বাদে):', 'Minimum transfers needed to clear all unsettled mess balances:')}
            </div>
            ${!transfers.length ? `
              <div class="v356-empty-card" style="padding:24px 14px;">
                <div class="v356-empty-title">✓ ${ML('সবার হিসাব সমান বা নিষ্পত্তি হয়ে গেছে!', 'All balances are settled!')}</div>
                <div class="v356-empty-sub">${ML('এই মাসে কারো কোনো বকেয়া লেনদেন বাকি নেই।', 'No pending inter-member transfers remain for this month.')}</div>
              </div>
            ` : `
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${transfers.map((tr) => `
                  <div class="v359-stl-card">
                    <div class="v359-stl-flow">
                      <strong class="v303-c-exp">${esc(tr.from.name)}</strong>
                      <span class="v359-stl-arr">➔</span>
                      <strong class="v303-c-inc">${esc(tr.to.name)}</strong>
                    </div>
                    <div class="v359-stl-amt">${esc(money(tr.amount))}</div>
                    <div class="v359-stl-acts">
                      <button type="button" class="v359-act-pill" onclick="App.Mess.shareSingleSettlement('${esc(tr.from.id)}','${esc(tr.to.id)}',${tr.amount})">${SVG.share} ${ML('WhatsApp রিমাইন্ডার', 'Remind')}</button>
                      <button type="button" class="v359-act-pill is-dep" onclick="App.Mess.openDepositForm('${esc(tr.from.id)}','${tr.amount}')">+ ${ML('জমা নিন', 'Record Paid')}</button>
                    </div>
                  </div>
                `).join('')}
              </div>
              ${payNum ? `<div class="setting-sub" style="text-align:center;">${ML('ম্যানেজার পেমেন্ট নম্বর:', 'Manager Payment No:')} <strong>${esc(payNum)}</strong></div>` : ''}
              <button type="button" class="btn btn-primary btn-block" onclick="App.Mess.shareAllSettlements()">${SVG.share} ${ML('সম্পূর্ণ নিষ্পত্তি প্ল্যান গ্রুপে পাঠান', 'Share Full Plan to Group')}</button>
            `}
          </div>
        `
      );
    },

    shareSingleSettlement(fromId, toId, amount) {
      const fromM = mState.members.find((m) => m.id === fromId);
      const toM = mState.members.find((m) => m.id === toId);
      if (!fromM || !toM) return;
      const lines = [
        `🍽️ *${mState.config.messName} (${formatMessMonthLabel(mState.monthKey)})*`,
        `${ML('স্মার্ট নিষ্পত্তি রিমাইন্ডার:', 'Settlement Reminder:')}`,
        `*${fromM.name}* ➔ *${toM.name}*: *${U().formatMoneyVisible(amount)}*`
      ];
      if (mState.config.paymentNumber) lines.push(`💳 ${ML('পেমেন্ট নম্বর:', 'Payment No:')} ${mState.config.paymentNumber}`);
      shareText(lines.join('\n'), fromM.phone);
    },

    shareAllSettlements() {
      const calc = this.calculateMonth(mState.monthKey);
      const transfers = computeOptimalSettlements(calc.memberStats);
      if (!transfers.length) return;
      const lines = [
        `🍽️ *${mState.config.messName} — ${ML('নিষ্পত্তি প্ল্যান', 'Settlement Plan')} (${formatMessMonthLabel(calc.ym)})*`,
        '',
        ...transfers.map((tr, i) => `${i + 1}. *${tr.from.name}* ➔ *${tr.to.name}*: *${U().formatMoneyVisible(tr.amount)}*`)
      ];
      if (mState.config.paymentNumber) lines.push('', `💳 ${ML('পেমেন্ট নম্বর:', 'Payment No:')} ${mState.config.paymentNumber}`);
      shareText(lines.join('\n'));
    },

    async toggleSettled(memberId) {
      const key = `${mState.monthKey}_${memberId}`;
      mState.extras.settledMap = mState.extras.settledMap || {};
      mState.extras.settledMap[key] = !mState.extras.settledMap[key];
      await this.saveExtras();
      U().haptic(10);
      this.render(true);
    },

    /* =======================================================
       TAB 2: MEALS + COPY YESTERDAY + AUTO OFF + DAILY MENU
       ======================================================= */
    _renderMealsAndMenuTab(activeMembers, calc) {
      const dateISO = mState.mealDate;
      const wdIdx = getWeekdayIndex(dateISO);
      const wdName = isMessEn() ? EN_WEEKDAYS_SHORT[wdIdx] : BN_WEEKDAYS[wdIdx];
      const savedMenu = mState.dailyMenus[dateISO] || null;
      const routine = mState.weeklyMenu[String(wdIdx)] || null;
      const activeMenu = savedMenu || routine || { breakfast: '', lunch: '', dinner: '', note: '' };
      const hasAnyMenu = Boolean(activeMenu.breakfast || activeMenu.lunch || activeMenu.dinner);
      const isRamadan = Boolean(mState.config.ramadanMode);
      const esc = (s) => U().escapeHtml(String(s || ''));
      const todayISO = U().todayISO();

      const dayTotalMeals = round2(activeMembers.reduce((s, m) => s + U().safeNum(this.getMealRecord(m.id, dateISO).total), 0));

      /* 7-Day Interactive Ribbon centered on selected date */
      const ribbonDays = [];
      for (let d = -3; d <= 3; d += 1) {
        const iso = shiftISO(dateISO, d);
        const w = getWeekdayIndex(iso);
        const tot = round2(activeMembers.reduce((s, m) => s + U().safeNum(this.getMealRecord(m.id, iso).total), 0));
        ribbonDays.push({
          iso,
          dayNum: Number(iso.slice(8, 10)),
          wLbl: isMessEn() ? EN_WEEKDAYS_SHORT[w] : BN_WEEKDAYS_SHORT[w],
          tot,
          isSel: iso === dateISO,
          isToday: iso === todayISO
        });
      }

      const statById = new Map();
      if (calc && Array.isArray(calc.memberStats)) {
        calc.memberStats.forEach((st) => statById.set(st.member.id, st));
      }

      return `
        <!-- 7-Day Interactive Meal Ribbon -->
        <div class="v359-week-strip">
          ${ribbonDays.map((d) => `
            <button type="button" class="v359-wday${d.isSel ? ' active' : ''}${d.isToday ? ' is-today' : ''}" onclick="App.Mess.setMealDate('${d.iso}')">
              <span class="v359-wd-w">${esc(d.wLbl)}</span>
              <strong class="v359-wd-d">${U().toDigits(d.dayNum)}</strong>
              <span class="v359-wd-m">${d.tot > 0 ? esc(fmtMeal(d.tot)) : '·'}</span>
            </button>
          `).join('')}
        </div>

        <!-- Date Stepper + Total Meals Pill -->
        <div class="v359-date-bar">
          <button type="button" class="v359-mstep-btn" onclick="App.Mess.shiftMealDate(-1)">‹</button>
          <div class="v359-date-mid">
            <input type="date" class="v359-date-inp" value="${esc(dateISO)}" onchange="App.Mess.setMealDate(this.value)" />
            <div class="v359-date-sub">${esc(wdName)} · ${ML('আজকের মোট মিল:', 'Total today:')} <strong>${esc(fmtMeal(dayTotalMeals))}</strong></div>
          </div>
          <button type="button" class="v359-mstep-btn" onclick="App.Mess.shiftMealDate(1)">›</button>
        </div>

        <!-- 3-Button Meal Tools Row (Zero raw emoji) -->
        <div class="v359-tool3">
          <button type="button" class="v359-t3-btn" onclick="App.Mess.openMonthlyGrid()">${SVG.grid}<span>${ML('মিল খাতা', 'Meal Grid')}</span></button>
          <button type="button" class="v359-t3-btn" onclick="App.Mess.openMealOffModal()">${SVG.calendarOff}<span>${ML('অটো অফ', 'Meal Off')}</span></button>
          <button type="button" class="v359-t3-btn${isRamadan ? ' is-on' : ''}" onclick="App.Mess.toggleRamadanMode()">${SVG.moon}<span>${isRamadan ? ML('রমজান ✓', 'Ramadan ✓') : ML('রমজান', 'Ramadan')}</span></button>
        </div>

        <!-- Executive Daily Menu Card -->
        <div class="v359-menu-card">
          <div class="v359-menu-head">
            <strong style="display:inline-flex;align-items:center;gap:6px;font-size:0.86rem;">${SVG.menu} ${ML('খাবারের মেনু', 'Daily Menu')} (${esc(U().formatRelativeDayBn(dateISO))})</strong>
            <div style="display:inline-flex;gap:10px;">
              <button type="button" class="v359-sec-act" onclick="App.Mess.openWeeklyRoutineModal()">${ML('রুটিন', 'Routine')}</button>
              <button type="button" class="v359-sec-act" onclick="App.Mess.openDailyMenuForm()">${savedMenu ? ML('এডিট', 'Edit') : `+ ${ML('লিখুন', 'Add')}`}</button>
            </div>
          </div>
          ${hasAnyMenu ? `
            <div class="v359-menu-lines">
              <div><span class="v359-mtag is-b">${isRamadan ? ML('সেহরি', 'Sehri') : ML('সকাল', 'Breakfast')}</span><span>${esc(activeMenu.breakfast || '—')}</span></div>
              ${!isRamadan ? `<div><span class="v359-mtag is-l">${ML('দুপুর', 'Lunch')}</span><span>${esc(activeMenu.lunch || '—')}</span></div>` : ''}
              <div><span class="v359-mtag is-d">${isRamadan ? ML('ইফতার', 'Iftar') : ML('রাত', 'Dinner')}</span><span>${esc(activeMenu.dinner || '—')}</span></div>
            </div>
            <div class="v359-menu-foot">
              <button type="button" class="v359-sec-act" onclick="App.Mess.openMenuHistoryModal()">${ML('মেনু ইতিহাস', 'History')}</button>
              <button type="button" class="v359-sec-act" onclick="App.Mess.shareDailyMenu()">${SVG.share} ${ML('মেনু পাঠান', 'Share Menu')}</button>
            </div>
          ` : `<button type="button" class="btn btn-secondary btn-sm btn-block" onclick="App.Mess.openDailyMenuForm()">+ ${ML('আজকের মেনু লিখুন', 'Add Today Menu')}</button>`}
        </div>

        ${activeMembers.length ? `
          <!-- Scrollable Bulk Meal Strip (Zero Clipping!) -->
          <div class="chip-bar v359-bulk-meals">
            <button type="button" class="chip active" onclick="App.Mess.copyYesterdayMeals()">${SVG.copy} ${ML('গতকালের কপি', 'Copy Yesterday')}</button>
            <button type="button" class="chip" onclick="App.Mess.bulkSetMeals(0, 1, 1)">${ML('সবার ২ মিল', 'All 2')}</button>
            <button type="button" class="chip" onclick="App.Mess.bulkSetMeals(0.5, 1, 1)">${ML('সবার ২.৫', 'All 2.5')}</button>
            <button type="button" class="chip" onclick="App.Mess.bulkSetMeals(1, 1, 1)">${ML('সবার ৩ মিল', 'All 3')}</button>
            <button type="button" class="chip" onclick="App.Mess.bulkSetMeals(0, 0, 0)">${ML('সবার ০', 'All 0')}</button>
          </div>

          <div class="v359-meal-list">
            ${activeMembers.map((m) => {
              const rec = this.getMealRecord(m.id, dateISO);
              const isOff = isMemberOffOnDate(m.id, dateISO);
              const st = statById.get(m.id);
              const monMeals = st ? st.meals : 0;
              const safeMid = esc(m.id);
              return `
                <div class="v359-meal-card${isOff ? ' is-off' : ''}">
                  <div class="v359-ml-top">
                    <div style="min-width:0;">
                      <strong class="v359-ml-name">${esc(m.name)} ${isOff ? `<span class="v359-off-tag">${ML('ছুটিতে', 'On Leave')}</span>` : ''}</strong>
                      <div class="v359-ml-sub">${ML('মাসে:', 'Month:')} <b>${esc(fmtMeal(monMeals))}</b>${calc && calc.mealRate > 0 ? ` · ~${esc(money(round2(monMeals * calc.mealRate)))}` : ''}</div>
                    </div>
                    <div style="display:inline-flex;align-items:center;gap:6px;">
                      ${rec.total > 0 ? `<button type="button" class="v359-ml-zero" onclick="App.Mess.clearMemberDayMeal('${safeMid}')" title="${ML('০ করুন', 'Set 0')}">0</button>` : ''}
                      <span class="v359-ml-tot">${ML('আজ:', 'Day:')} ${esc(fmtMeal(rec.total))}</span>
                    </div>
                  </div>
                  <div class="v359-slot-grid${isRamadan ? ' is-ram' : ''}">
                    <button type="button" class="v359-slot-btn${rec.breakfast > 0 ? ' is-on' : ''}" onclick="App.Mess.cycleMealSlot('${safeMid}', 'breakfast')"><span>${isRamadan ? ML('সেহরি', 'Sehri') : ML('সকাল', 'Bfast')}</span><strong>${esc(fmtMeal(rec.breakfast))}</strong></button>
                    ${!isRamadan ? `<button type="button" class="v359-slot-btn${rec.lunch > 0 ? ' is-on' : ''}" onclick="App.Mess.cycleMealSlot('${safeMid}', 'lunch')"><span>${ML('দুপুর', 'Lunch')}</span><strong>${esc(fmtMeal(rec.lunch))}</strong></button>` : ''}
                    <button type="button" class="v359-slot-btn${rec.dinner > 0 ? ' is-on' : ''}" onclick="App.Mess.cycleMealSlot('${safeMid}', 'dinner')"><span>${isRamadan ? ML('ইফতার', 'Iftar') : ML('রাত', 'Dinner')}</span><strong>${esc(fmtMeal(rec.dinner))}</strong></button>
                    <button type="button" class="v359-slot-btn is-guest${rec.guest > 0 ? ' is-on' : ''}" onclick="App.Mess.cycleMealSlot('${safeMid}', 'guest')"><span>${ML('গেস্ট', 'Guest')}</span><strong>${esc(fmtMeal(rec.guest))}</strong></button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `<div class="v356-empty-card"><div class="v356-empty-title">${ML('মিল লিখতে প্রথমে সদস্য যোগ করুন', 'Add members first to log meals')}</div></div>`}
      `;
    },

    async clearMemberDayMeal(memberId) {
      if (!guardUnlocked()) return;
      U().haptic(8);
      const rec = { ...this.getMealRecord(memberId, mState.mealDate), messId: mState.activeMessId };
      rec.breakfast = 0; rec.lunch = 0; rec.dinner = 0; rec.guest = 0; rec.total = 0;
      await DB().put('messMeals', rec);
      const idx = mState.meals.findIndex((x) => x.id === rec.id);
      if (idx >= 0) mState.meals[idx] = rec; else mState.meals.push(rec);
      this.render(true);
    },

    async copyYesterdayMeals() {
      if (!guardUnlocked()) return;
      const yISO = shiftISO(mState.mealDate, -1);
      const activeMembers = mState.members.filter((m) => m.active !== false);
      let count = 0;
      for (const m of activeMembers) {
        const yRec = this.getMealRecord(m.id, yISO);
        const isOff = isMemberOffOnDate(m.id, mState.mealDate);
        const rec = { ...this.getMealRecord(m.id, mState.mealDate), messId: mState.activeMessId };
        if (isOff) {
          rec.breakfast = 0; rec.lunch = 0; rec.dinner = 0; rec.guest = 0; rec.total = 0;
        } else {
          rec.breakfast = U().safeNum(yRec.breakfast);
          rec.lunch = U().safeNum(yRec.lunch);
          rec.dinner = U().safeNum(yRec.dinner);
          rec.guest = 0;
          rec.total = round2(rec.breakfast + rec.lunch + rec.dinner);
          if (rec.total > 0) count++;
        }
        await DB().put('messMeals', rec);
        const idx = mState.meals.findIndex((x) => x.id === rec.id);
        if (idx >= 0) mState.meals[idx] = rec; else mState.meals.push(rec);
      }
      U().haptic(12);
      U().toast(count ? `গতকালের মিল কপি হয়েছে (${U().toDigits(count)} জন)` : 'গতকালে কোনো মিল ছিল না');
      this.render(true);
    },

    openMealOffModal() {
      const members = mState.members.filter((m) => m.active !== false);
      const list = mState.extras.mealOffSchedules || [];
      U().openModal('অটো মিল-অফ শিডিউলার (ছুটি/বাড়ি)', `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.Mess.open('meals')">‹ মিল ট্যাবে ফিরুন</button>
        <form id="meal-off-form" class="card" style="padding:10px;">
          <div class="form-group"><label class="form-label">সদস্য</label>
            <select id="mo-mem" class="form-control">${members.map((m) => `<option value="${m.id}">${U().escapeHtml(m.name)}</option>`).join('')}</select>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">শুরুর তারিখ</label><input type="date" id="mo-from" class="form-control" value="${mState.mealDate}" required /></div>
            <div class="form-group"><label class="form-label">শেষ তারিখ</label><input type="date" id="mo-to" class="form-control" value="${shiftISO(mState.mealDate, 2)}" required /></div>
          </div>
          <div class="form-group"><label class="form-label">কারণ (ঐচ্ছিক)</label><input type="text" id="mo-note" class="form-control" placeholder="যেমন: বাড়ি যাচ্ছে" /></div>
          <button type="submit" class="btn btn-primary btn-sm btn-block">+ মিল-অফ শিডিউল সেভ</button>
        </form>
        ${list.map((s) => {
          const mem = mState.members.find((m) => m.id === s.memberId);
          return `<div class="tx-item" style="padding:8px 10px;"><div class="tx-info"><div class="tx-title">${U().escapeHtml(mem ? mem.name : 'সদস্য')}</div><div class="tx-meta">${U().formatDateBn(s.fromDate)} — ${U().formatDateBn(s.toDate)}${s.note ? ' • ' + U().escapeHtml(s.note) : ''}</div></div><button type="button" class="btn btn-danger btn-sm" onclick="App.Mess.deleteMealOff('${s.id}')">✕</button></div>`;
        }).join('') || '<div class="empty-state"><div class="empty-state-text">কোনো অটো মিল-অফ শিডিউল নেই।</div></div>'}
      `);
      document.getElementById('meal-off-form').onsubmit = async (e) => {
        e.preventDefault();
        const fromDate = document.getElementById('mo-from').value;
        const toDate = document.getElementById('mo-to').value;
        if (toDate < fromDate) { U().toast('শেষ তারিখ শুরুর তারিখের আগে হতে পারবে না'); return; }
        mState.extras.mealOffSchedules = mState.extras.mealOffSchedules || [];
        mState.extras.mealOffSchedules.unshift({
          id: U().uid('mo'),
          memberId: document.getElementById('mo-mem').value,
          fromDate, toDate,
          note: document.getElementById('mo-note').value.trim()
        });
        await this.saveExtras();
        U().toast('অটো মিল-অফ শিডিউল যুক্ত হয়েছে');
        this.openMealOffModal();
      };
    },

    async deleteMealOff(id) {
      mState.extras.mealOffSchedules = (mState.extras.mealOffSchedules || []).filter((x) => x.id !== id);
      await this.saveExtras();
      this.openMealOffModal();
    },

    async toggleRamadanMode() {
      mState.config.ramadanMode = !mState.config.ramadanMode;
      await DB().put('settings', { key: settingKey('messConfig'), value: mState.config });
      U().toast(mState.config.ramadanMode ? 'রমজান মোড চালু হয়েছে' : 'সাধারণ ৩ বেলা মোড চালু হয়েছে');
      this.render(false);
    },

    openMonthlyGrid(preserveScroll = false) {
      const ym = mState.monthKey;
      const [y, mo] = ym.split('-').map(Number);
      const days = new Date(y, mo, 0).getDate();
      const members = mState.members.filter((m) => m.active !== false);
      const calc = this.calculateMonth(ym);
      const esc = (s) => U().escapeHtml(String(s || ''));
      const locked = isMonthLocked(ym);

      const prevWrap = document.getElementById('v360-matrix-scroll');
      const prevLeft = preserveScroll && prevWrap ? prevWrap.scrollLeft : 0;
      const prevTop = preserveScroll && prevWrap ? prevWrap.scrollTop : 0;

      const memTotals = new Map();
      members.forEach((m) => memTotals.set(m.id, 0));

      let rows = '';
      for (let d = 1; d <= days; d++) {
        const iso = `${ym}-${String(d).padStart(2, '0')}`;
        const wd = getWeekdayIndex(iso);
        const wLbl = isMessEn() ? EN_WEEKDAYS_SHORT[wd] : BN_WEEKDAYS_SHORT[wd];
        const isToday = iso === U().todayISO();
        let daySum = 0;

        const cells = members.map((m) => {
          const rec = this.getMealRecord(m.id, iso);
          const t = U().safeNum(rec.total);
          const g = U().safeNum(rec.guest);
          daySum = round2(daySum + t);
          memTotals.set(m.id, round2((memTotals.get(m.id) || 0) + t));
          const isOff = isMemberOffOnDate(m.id, iso);
          const cls = t > 0 ? 'has-meal' : (isOff ? 'is-off' : '');
          const cellTxt = t > 0 ? `${esc(fmtMeal(t))}${g > 0 ? '<sup class="v360-mx-g">G</sup>' : ''}` : (isOff ? 'Off' : '·');
          return `<td><button type="button" class="v360-mx-cell ${cls}" onclick="App.Mess.cycleMatrixCell('${esc(m.id)}','${iso}')" title="${esc(m.name)} · ${iso}">${cellTxt}</button></td>`;
        }).join('');

        rows += `
          <tr class="${isToday ? 'is-today-row' : ''}">
            <th class="v360-mx-sticky-col">
              <button type="button" class="v360-mx-day-btn" onclick="App.Mess.setMealDate('${iso}');App.Mess.setTab('meals');">
                <strong>${U().toDigits(d)}</strong><span>${esc(wLbl)}</span>
              </button>
            </th>
            ${cells}
            <td class="v360-mx-day-tot">${daySum > 0 ? esc(fmtMeal(daySum)) : '·'}</td>
          </tr>
        `;
      }

      const footCells = members.map((m) => `<td class="v360-mx-foot-val">${esc(fmtMeal(memTotals.get(m.id) || 0))}</td>`).join('');

      U().openModal(`${formatMessMonthLabel(ym)} — ${ML('ইন্টারেক্টিভ মিল ম্যাট্রিক্স', 'Interactive Meal Matrix')}`, `
        <div class="v360-mx-shell no-translate">
          <div class="v360-mx-top">
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.open('meals')">‹ ${ML('মিল ট্যাবে ফিরুন', 'Back')}</button>
            <div class="v360-mx-live">
              <span>${ML('মিল:', 'Meals:')} <strong>${esc(fmtMeal(calc.totalMeals))}</strong></span>
              <span>${ML('রেট:', 'Rate:')} <strong>${esc(money(calc.mealRate))}</strong></span>
            </div>
          </div>

          <div class="v360-mx-hint">
            ${locked
              ? ML('🔒 মাসটি লক করা আছে (শুধু দেখার জন্য)', '🔒 Month is locked (read-only)')
              : ML('💡 যেকোনো ঘরে ট্যাপ করলেই মিল বদলাবে (0 → 1 → 2 → 2.5 → 3) ও রেট লাইভ আপডেট হবে। তারিখে ট্যাপ করলে ওই দিনের বিস্তারিত খুলবে।', '💡 Tap any cell to cycle meals (0 → 1 → 2 → 2.5 → 3) with live rate updates. Tap a date to open detailed slots.')}
          </div>

          ${members.length ? `
            <div id="v360-matrix-scroll" class="v360-mx-scroll">
              <table class="v360-mx-table">
                <thead>
                  <tr>
                    <th class="v360-mx-sticky-col v360-mx-corner">${ML('তারিখ', 'Day')}</th>
                    ${members.map((m) => `<th><div class="v360-mx-mname">${esc(m.name.slice(0, 8))}</div><div class="v360-mx-mtot">${esc(fmtMeal(memTotals.get(m.id) || 0))}</div></th>`).join('')}
                    <th>${ML('মোট', 'Sum')}</th>
                  </tr>
                </thead>
                <tbody>${rows}</tbody>
                <tfoot>
                  <tr>
                    <th class="v360-mx-sticky-col">${ML('মোট', 'Total')}</th>
                    ${footCells}
                    <td class="v360-mx-foot-val">${esc(fmtMeal(calc.totalMeals))}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ` : `<div class="v356-empty-card"><div class="v356-empty-title">${ML('কোনো সক্রিয় সদস্য নেই', 'No active members')}</div></div>`}
        </div>
      `);

      const freshWrap = document.getElementById('v360-matrix-scroll');
      if (freshWrap && preserveScroll) {
        freshWrap.scrollLeft = prevLeft;
        freshWrap.scrollTop = prevTop;
      }
    },

    async cycleMatrixCell(memberId, dateISO) {
      if (!guardUnlocked(dateISO.slice(0, 7))) return;
      U().haptic(9);
      const rec = { ...this.getMealRecord(memberId, dateISO), messId: mState.activeMessId };
      const guest = U().safeNum(rec.guest);
      const curReg = round2(U().safeNum(rec.breakfast) + U().safeNum(rec.lunch) + U().safeNum(rec.dinner));
      const presets = mState.config.ramadanMode
        ? [[0, 0, 0], [0, 0, 1], [1, 0, 1], [1, 0, 2]]
        : [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0.5, 1, 1], [1, 1, 1]];
      const totals = presets.map((p) => round2(p[0] + p[1] + p[2]));
      let nextIdx = totals.findIndex((t) => t > curReg + 0.05);
      if (nextIdx < 0) nextIdx = 0;
      const [b, l, d] = presets[nextIdx];
      rec.breakfast = b;
      rec.lunch = l;
      rec.dinner = d;
      rec.guest = guest;
      rec.total = round2(b + l + d + guest);
      await DB().put('messMeals', rec);
      const idx = mState.meals.findIndex((x) => x.id === rec.id);
      if (idx >= 0) mState.meals[idx] = rec; else mState.meals.push(rec);
      this.openMonthlyGrid(true);
    },

    async cycleMealSlot(memberId, slot) {
      if (!guardUnlocked()) return;
      U().haptic(10);
      const rec = { ...this.getMealRecord(memberId, mState.mealDate), messId: mState.activeMessId };
      const seq = ({ breakfast: [0, 0.5, 1], lunch: [0, 1, 1.5, 2], dinner: [0, 1, 1.5, 2], guest: [0, 1, 2, 3, 4] })[slot] || [0, 1];
      rec[slot] = seq[(seq.indexOf(U().safeNum(rec[slot])) + 1) % seq.length];
      rec.total = round2(U().safeNum(rec.breakfast) + U().safeNum(rec.lunch) + U().safeNum(rec.dinner) + U().safeNum(rec.guest));
      await DB().put('messMeals', rec);
      const idx = mState.meals.findIndex((x) => x.id === rec.id);
      if (idx >= 0) mState.meals[idx] = rec; else mState.meals.push(rec);
      this.render(true);
    },

    async bulkSetMeals(b, l, d) {
      if (!guardUnlocked()) return;
      const activeMembers = mState.members.filter((m) => m.active !== false);
      const prevSnap = activeMembers.map((m) => ({ ...this.getMealRecord(m.id, mState.mealDate), messId: mState.activeMessId }));
      for (const m of activeMembers) {
        const isOff = isMemberOffOnDate(m.id, mState.mealDate);
        const rec = { ...this.getMealRecord(m.id, mState.mealDate), messId: mState.activeMessId };
        if (isOff) {
          rec.breakfast = 0; rec.lunch = 0; rec.dinner = 0; rec.guest = 0; rec.total = 0;
        } else {
          rec.breakfast = b; rec.lunch = mState.config.ramadanMode ? 0 : l; rec.dinner = d;
          rec.total = round2(rec.breakfast + rec.lunch + rec.dinner + U().safeNum(rec.guest));
        }
        await DB().put('messMeals', rec);
        const idx = mState.meals.findIndex((x) => x.id === rec.id);
        if (idx >= 0) mState.meals[idx] = rec; else mState.meals.push(rec);
      }
      U().haptic(12);
      this.render(true);
      U().toast(ML('সবার মিল আপডেট হয়েছে', 'Updated meals for all active members'), async () => {
        for (const p of prevSnap) {
          await DB().put('messMeals', p);
          const idx = mState.meals.findIndex((x) => x.id === p.id);
          if (idx >= 0) mState.meals[idx] = p; else mState.meals.push(p);
        }
        U().haptic(10);
        this.render(true);
        U().toast(ML('আগের মিল ফেরত আনা হয়েছে', 'Previous meals restored'));
      });
    },

    openDailyMenuForm() {
      const dateISO = mState.mealDate;
      const wdIdx = getWeekdayIndex(dateISO);
      const saved = mState.dailyMenus[dateISO] || mState.weeklyMenu[String(wdIdx)] || {};
      U().openModal('দৈনিক খাবারের মেনু', `
        <form id="mess-daily-menu-form">
          <div class="form-group"><label class="form-label">সকাল / সেহরি</label><input type="text" id="mn-b" class="form-control" value="${U().escapeHtml(saved.breakfast || '')}" /></div>
          <div class="form-group"><label class="form-label">দুপুর</label><input type="text" id="mn-l" class="form-control" value="${U().escapeHtml(saved.lunch || '')}" /></div>
          <div class="form-group"><label class="form-label">রাত / ইফতার</label><input type="text" id="mn-d" class="form-control" value="${U().escapeHtml(saved.dinner || '')}" /></div>
          <div class="form-group"><label class="form-label">নোট</label><input type="text" id="mn-note" class="form-control" value="${U().escapeHtml(saved.note || '')}" /></div>
          <button type="submit" class="btn btn-primary btn-block">মেনু সেভ করুন</button>
        </form>
      `);
      document.getElementById('mess-daily-menu-form').onsubmit = async (e) => {
        e.preventDefault();
        mState.dailyMenus[dateISO] = { breakfast: document.getElementById('mn-b').value.trim(), lunch: document.getElementById('mn-l').value.trim(), dinner: document.getElementById('mn-d').value.trim(), note: document.getElementById('mn-note').value.trim() };
        await DB().put('settings', { key: settingKey('messMenus'), value: mState.dailyMenus });
        U().toast('মেনু সেভ হয়েছে');
        this.open('meals');
      };
    },

    openWeeklyRoutineModal() {
      const order = [6, 0, 1, 2, 3, 4, 5];
      U().openModal('সাপ্তাহিক রুটিন', `
        <form id="mess-weekly-form">
          ${order.map((wd) => {
            const r = mState.weeklyMenu[String(wd)] || {};
            return `<div class="card" style="padding:9px 10px;"><strong style="color:var(--primary);">${BN_WEEKDAYS[wd]}</strong>
              <input type="text" class="form-control" id="wk-b-${wd}" placeholder="সকাল" value="${U().escapeHtml(r.breakfast || '')}" style="min-height:34px;margin:5px 0;" />
              <div class="form-row"><input type="text" class="form-control" id="wk-l-${wd}" placeholder="দুপুর" value="${U().escapeHtml(r.lunch || '')}" style="min-height:34px;" /><input type="text" class="form-control" id="wk-d-${wd}" placeholder="রাত" value="${U().escapeHtml(r.dinner || '')}" style="min-height:34px;" /></div>
            </div>`;
          }).join('')}
          <button type="submit" class="btn btn-primary btn-block">রুটিন সেভ করুন</button>
        </form>
      `);
      document.getElementById('mess-weekly-form').onsubmit = async (e) => {
        e.preventDefault();
        order.forEach((wd) => { mState.weeklyMenu[String(wd)] = { breakfast: document.getElementById(`wk-b-${wd}`).value.trim(), lunch: document.getElementById(`wk-l-${wd}`).value.trim(), dinner: document.getElementById(`wk-d-${wd}`).value.trim() }; });
        await DB().put('settings', { key: settingKey('messWeeklyMenu'), value: mState.weeklyMenu });
        U().toast('রুটিন সেভ হয়েছে');
        this.open('meals');
      };
    },

    openMenuHistoryModal() {
      const entries = Object.keys(mState.dailyMenus).filter((d) => d.startsWith(mState.monthKey)).sort((a, b) => b.localeCompare(a));
      U().openModal('মেনু ইতিহাস', `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.Mess.open('meals')">‹ ফিরুন</button>
        ${entries.map((d) => `<div class="card" style="padding:10px;"><strong>${U().formatDateBn(d)}</strong><div class="setting-sub">সকাল: ${U().escapeHtml(mState.dailyMenus[d].breakfast || '—')} | দুপুর: ${U().escapeHtml(mState.dailyMenus[d].lunch || '—')} | রাত: ${U().escapeHtml(mState.dailyMenus[d].dinner || '—')}</div></div>`).join('') || '<div class="empty-state"><div class="empty-state-text">কোনো মেনু নেই।</div></div>'}
      `);
    },

    shareDailyMenu() {
      const dateISO = mState.mealDate;
      const mn = mState.dailyMenus[dateISO] || mState.weeklyMenu[String(getWeekdayIndex(dateISO))] || {};
      shareText(`🍽️ *${mState.config.messName} — মেনু (${U().formatDateBn(dateISO)})*\nসকাল: ${mn.breakfast || '—'}\nদুপুর: ${mn.lunch || '—'}\nরাত: ${mn.dinner || '—'}`);
    },

    /* =======================================================
       TAB 3: BAZAR & ALL EXPENSES (3 TYPES + FARE + CREDIT + PNG)
       ======================================================= */
    _getFilteredBazar(calc) {
      const q = String(mState.bazarSearch || '').trim().toLowerCase();
      return calc.monthBazar.filter((b) => {
        const tp = b.expenseType || 'meal';
        if (mState.bazarFilter === 'meal' && tp !== 'meal') return false;
        if (mState.bazarFilter === 'common' && tp !== 'common') return false;
        if (mState.bazarFilter === 'specific' && tp !== 'specific') return false;
        if (mState.bazarFilter === 'credit' && !(b.isCredit && !b.creditPaid)) return false;
        if (mState.bazarBuyerFilter && b.buyerId !== mState.bazarBuyerFilter) return false;
        if (q) {
          const itemStr = Array.isArray(b.items) ? b.items.map((it) => it.name || '').join(' ') : '';
          const hay = `${b.buyerName || ''} ${b.note || ''} ${itemStr} ${b.amount || ''} ${b.date || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    },

    _renderBazarItemsHtml(calc) {
      const filtered = this._getFilteredBazar(calc);
      const esc = (s) => U().escapeHtml(String(s || ''));
      if (!filtered.length) {
        return `
          <div class="v356-empty-card" style="padding:24px 14px;">
            <div class="v356-empty-title">${ML('কোনো বাজার বা খরচ নেই', 'No bazar or expense entries')}</div>
            <div class="v356-empty-sub">${ML('ওপরের "+ বাজার / খরচ" বাটনে চাপ দিয়ে নতুন এন্ট্রি লিখুন।', 'Tap "+ Add Bazar" above to record an entry.')}</div>
          </div>
        `;
      }
      return filtered.map((b) => {
        const tp = b.expenseType || 'meal';
        const badgeCls = tp === 'common' ? 'badge-warning' : tp === 'specific' ? 'badge-primary' : 'badge-income';
        const isUnpaid = Boolean(b.isCredit && !b.creditPaid);
        const fare = round2(b.fare || 0);
        const safeId = esc(b.id);
        return `
          <div class="v359-bz-card${isUnpaid ? ' is-credit' : ''}">
            <div class="v359-bz-top">
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  <strong>${esc(U().formatDateBn(b.date))}</strong>
                  <span class="badge ${badgeCls}" style="font-size:0.64rem;">${esc(expTypeLabel(tp))}</span>
                  ${isUnpaid ? `<span class="badge badge-expense" style="font-size:0.64rem;">${ML('দোকান বাকি', 'Shop Due')}</span>` : (b.isCredit ? `<span class="badge badge-income" style="font-size:0.64rem;">${ML('বাকি শোধ ✓', 'Credit Paid ✓')}</span>` : '')}
                </div>
                <div class="v359-mc-sub">${ML('বাজারকারী:', 'Buyer:')} ${esc(b.buyerName || ML('ম্যানেজার', 'Manager'))}${b.note ? ' · ' + esc(b.note) : ''}</div>
              </div>
              <strong class="v359-bz-amt">${esc(money(b.amount))}</strong>
            </div>

            ${(Array.isArray(b.items) && b.items.length) || fare > 0 ? `
              <div class="v359-bz-items">
                ${(b.items || []).map((it) => {
                  const iName = String(it.name || '').trim() || ML('বিবিধ খরচ', 'Misc');
                  return `<div><span>${esc(iName)}${it.qty ? ' (' + esc(it.qty) + ')' : ''}</span><strong>${esc(money(it.price))}</strong></div>`;
                }).join('')}
                ${fare > 0 ? `<div class="v359-bz-fare"><span>${ML('যাতায়াত / ভাড়া', 'Transport Fare')} (${b.fareType === 'common' ? ML('কমন', 'Common') : ML('বাজার', 'Bazar')})</span><strong>${esc(money(fare))}</strong></div>` : ''}
              </div>
            ` : ''}

            ${b.receiptImage ? `<img src="${b.receiptImage}" alt="Receipt" style="width:100%;max-height:130px;object-fit:cover;border-radius:10px;margin:4px 0;border:1px solid var(--border);" />` : ''}

            <div class="v359-mc-actions">
              ${isUnpaid ? `<button type="button" class="v359-act-pill is-dep" onclick="App.Mess.markCreditPaid('${safeId}')">✓ ${ML('বাকি শোধ', 'Pay Due')}</button>` : ''}
              <button type="button" class="v359-act-pill" onclick="App.MessPro ? App.MessPro.openBazarMemoCard('${safeId}') : App.Utils.toast('MessPro unavailable')">${SVG.image} ${ML('মেমো', 'Memo')}</button>
              <button type="button" class="v359-act-pill" onclick="App.Mess.shareBazarEntry('${safeId}')">${SVG.share}</button>
              <button type="button" class="v359-act-pill" onclick="App.Mess.openBazarForm('${safeId}')">${ML('এডিট', 'Edit')}</button>
              <button type="button" class="v359-act-pill is-del" onclick="App.Mess.deleteBazar('${safeId}')">✕</button>
            </div>
          </div>
        `;
      }).join('');
    },

    _renderBazarTab(calc) {
      const filtered = this._getFilteredBazar(calc);
      const filteredSum = round2(filtered.reduce((s, b) => s + U().safeNum(b.amount), 0));
      const esc = (s) => U().escapeHtml(String(s || ''));

      return `
        <div class="v359-act2">
          <button type="button" class="btn btn-primary btn-sm" onclick="App.Mess.openBazarForm()">+ ${ML('বাজার / খরচ', 'Add Bazar')}</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openFixedBillForm()">+ ${ML('ফিক্সড বিল', 'Fixed Bill')}</button>
        </div>

        <div class="v360-ultra-strip" style="margin-bottom:9px;">
          <button type="button" class="v360-us-btn" onclick="if(App.MessPro)App.MessPro.openShoppingChecklistModal()">${SVG.grid}<span>${ML('বাজার লিস্ট', 'Shop List')}</span></button>
          <button type="button" class="v360-us-btn" onclick="if(App.MessPro)App.MessPro.openPriceInflationRadar()">${SVG.spark}<span>${ML('দর রাডার', 'Price Radar')}</span></button>
          <button type="button" class="v360-us-btn" onclick="App.Mess.openDutyRosterModal()">${SVG.copy}<span>${ML('রোস্টার', 'Roster')}</span></button>
          <button type="button" class="v360-us-btn" onclick="if(App.MessPro)App.MessPro.openExpenseAnalytics()">${SVG.chart}<span>${ML('গ্রাফ', 'Analytics')}</span></button>
        </div>

        <div class="v356-sum-grid" style="margin-bottom:9px;">
          <div class="v356-sum-tile is-exp"><span class="v356-st-lbl">${ML('মিল বাজার', 'Meal Bazar')}</span><strong class="v356-st-val">${esc(money(calc.totalBazar))}</strong></div>
          <div class="v356-sum-tile is-net"><span class="v356-st-lbl">${ML('অন্যান্য/কমন', 'Common')}</span><strong class="v356-st-val">${esc(money(round2(calc.totalCommonExpense + calc.totalSpecificExpense)))}</strong></div>
          <div class="v356-sum-tile is-net"><span class="v356-st-lbl">${ML(`সর্বমোট (${calc.monthBazar.length})`, `Total (${calc.monthBazar.length})`)}</span><strong class="v356-st-val">${esc(money(calc.totalAllBazar))}</strong></div>
        </div>

        <!-- Inline Bazar Search & Buyer Filter -->
        <div class="v359-bz-search-row">
          <div class="v355-rec-search-pill" style="height:38px;">
            ${SVG.search}
            <input type="search" id="v359-bz-search" class="v355-rec-search-inp" autocomplete="off" placeholder="${ML('চাল, ডাল, নোট খুঁজুন...', 'Search item or buyer...')}" value="${esc(mState.bazarSearch || '')}" />
          </div>
          ${mState.members.length ? `
            <select class="form-control v359-buyer-sel" onchange="App.Mess.setBazarBuyerFilter(this.value)">
              <option value="">${ML('সবাই', 'All')} (${esc(money(filteredSum))})</option>
              ${mState.members.map((m) => `<option value="${esc(m.id)}" ${mState.bazarBuyerFilter === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}
            </select>
          ` : ''}
        </div>

        <div class="chip-bar" style="margin-bottom:8px;">
          ${[
            ['all', ML('সব', 'All')],
            ['meal', ML('মিল বাজার', 'Meal')],
            ['common', ML('অন্যান্য', 'Common')],
            ['specific', ML('নির্দিষ্ট', 'Special')],
            ['credit', `${ML('দোকান বাকি', 'Due')} (${U().toDigits(calc.monthBazar.filter((x) => x.isCredit && !x.creditPaid).length)})`]
          ].map(([k, lbl]) => `<button type="button" class="chip ${mState.bazarFilter === k ? 'active' : ''}" onclick="App.Mess.setBazarFilter('${k}')">${lbl}</button>`).join('')}
        </div>

        <div id="v359-bz-list" class="v359-mem-list">
          ${this._renderBazarItemsHtml(calc)}
        </div>
      `;
    },

    async markCreditPaid(bazarId) {
      if (!guardUnlocked()) return;
      const b = mState.bazar.find((x) => x.id === bazarId);
      if (!b) return;
      b.creditPaid = true;
      b.creditPaidDate = U().todayISO();
      await DB().put('messBazar', b);
      U().haptic(14);
      U().toast('দোকান বাকি পরিশোধিত হয়েছে (ক্যাশ সমন্বয় হলো)');
      this.render(true);
    },

    openBazarForm(bazarId = null, prefillItems = null, clearChecklistIds = null) {
      if (!guardUnlocked()) return;
      const existing = bazarId ? mState.bazar.find((b) => b.id === bazarId) : null;
      const activeMembers = mState.members.filter((m) => m.active !== false);
      const priceHints = getLastItemPriceMap();
      let expType = (existing && existing.expenseType) || 'meal';
      let pendingReceipt = (existing && existing.receiptImage) || '';
      let items = existing && Array.isArray(existing.items) && existing.items.length
        ? existing.items.map((x) => ({ ...x }))
        : (Array.isArray(prefillItems) && prefillItems.length
          ? prefillItems.map((x) => ({ name: String(x.name || ''), qty: String(x.qty || ''), price: U().safeNum(x.price) || '' }))
          : [{ name: '', qty: '', price: '' }]);

      const recalcTotal = () => {
        const itemsSum = round2(items.reduce((a, r) => a + U().safeNum(r.price), 0));
        const fareVal = round2((document.getElementById('mbz-fare') || {}).value || 0);
        const tot = round2(itemsSum + fareVal);
        if (tot > 0) document.getElementById('mbz-total').value = tot;
      };

      const COMMON_BILL_PRESETS = [
        'ওয়াইফাই বিল', 'বিদ্যুৎ বিল', 'গ্যাস বিল', 'বাসা ভাড়া', 'বুয়া বিল',
        'পানির জার', 'ময়লা বিল', 'রুমের আসবাবপত্র', 'ফিল্টার/বাল্ব', 'ক্লিনিং সামগ্রী'
      ];
      const SPECIFIC_PRESETS = ['ফিস্ট/পার্টি', 'আলাদা নাস্তা', 'চা-বিস্কুট', 'রুম শেয়ার খরচ', 'অতিথি খাবার'];

      const renderQuickChips = () => {
        const bar = document.getElementById('mbz-quick-chips');
        if (!bar) return;
        const list = expType === 'common' ? COMMON_BILL_PRESETS : (expType === 'specific' ? SPECIFIC_PRESETS : QUICK_ITEMS);
        bar.innerHTML = list.map((q) => `<button type="button" class="chip" style="padding:5px 10px;font-size:0.74rem;" onclick="App.Mess._addBz('${q}')">+ ${q}</button>`).join('');
      };

      const renderRows = () => {
        const c = document.getElementById('bz-items-container');
        if (!c) return;
        c.innerHTML = items.map((it, i) => `
          <div style="display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,0.85fr) minmax(0,0.85fr) 32px;gap:6px;margin-bottom:6px;align-items:center;">
            <input type="text" class="form-control bz-n" data-i="${i}" placeholder="${expType === 'common' ? 'বিল / আসবাবের নাম' : 'পণ্য / খরচ'}" value="${U().escapeHtml(it.name || '')}" style="height:38px;min-height:38px;padding:5px 8px;min-width:0;width:100%;box-sizing:border-box;" />
            <input type="text" class="form-control bz-q" data-i="${i}" placeholder="পরিমাণ" value="${U().escapeHtml(it.qty || '')}" style="height:38px;min-height:38px;padding:5px 7px;min-width:0;width:100%;box-sizing:border-box;" />
            <input type="number" step="any" class="form-control bz-p" data-i="${i}" placeholder="৳" value="${it.price || ''}" style="height:38px;min-height:38px;padding:5px 7px;min-width:0;width:100%;box-sizing:border-box;" />
            <button type="button" class="btn btn-danger btn-sm" style="padding:0;height:38px;min-height:38px;width:32px;display:inline-flex;align-items:center;justify-content:center;" onclick="App.Mess._rmBz(${i})">✕</button>
          </div>
        `).join('');
        c.querySelectorAll('.bz-n').forEach((el) => {
          el.oninput = (e) => {
            const idx = +e.target.dataset.i;
            items[idx].name = e.target.value;
            const hint = priceHints[e.target.value.trim().toLowerCase()];
            const hintEl = document.getElementById('bz-price-hint');
            if (hintEl) hintEl.textContent = hint ? `💡 সর্বশেষ দাম: ${U().formatMoneyVisible(hint.price)}${hint.qty ? ' (' + hint.qty + ')' : ''}` : '';
          };
        });
        c.querySelectorAll('.bz-q').forEach((el) => { el.oninput = (e) => { items[+e.target.dataset.i].qty = e.target.value; }; });
        c.querySelectorAll('.bz-p').forEach((el) => { el.oninput = (e) => { items[+e.target.dataset.i].price = e.target.value; recalcTotal(); }; });
      };

      this._addBz = (presetName = '') => {
        if (presetName && items.length === 1 && !items[0].name && !items[0].price) items[0].name = presetName;
        else items.push({ name: presetName, qty: '', price: '' });
        renderRows();
        const hint = priceHints[presetName.toLowerCase()];
        const hintEl = document.getElementById('bz-price-hint');
        if (hintEl) hintEl.textContent = hint ? `💡 সর্বশেষ দাম: ${U().formatMoneyVisible(hint.price)}${hint.qty ? ' (' + hint.qty + ')' : ''}` : '';
      };
      this._rmBz = (i) => { items.length <= 1 ? items = [{ name: '', qty: '', price: '' }] : items.splice(i, 1); renderRows(); recalcTotal(); };
      this._pickExpType = (tp) => {
        expType = tp;
        document.querySelectorAll('#mbz-type-seg .segment-btn').forEach((b) => b.classList.toggle('active', b.dataset.tp === tp));
        const spBox = document.getElementById('mbz-spec-members');
        if (spBox) spBox.classList.toggle('hidden', tp !== 'specific');
        const ftSel = document.getElementById('mbz-fare-type');
        if (ftSel && tp !== 'meal') ftSel.value = 'common';
        renderQuickChips();
        renderRows();
      };

      U().openModal(existing ? 'বাজার / খরচ এডিট' : 'নতুন বাজার / খরচ এন্ট্রি', `
        <form id="mess-bazar-form">
          <div class="segment" id="mbz-type-seg" style="margin-bottom:10px;">
            <button type="button" class="segment-btn ${expType === 'meal' ? 'active' : ''}" data-tp="meal" onclick="App.Mess._pickExpType('meal')">মিল বাজার</button>
            <button type="button" class="segment-btn ${expType === 'common' ? 'active' : ''}" data-tp="common" onclick="App.Mess._pickExpType('common')">অন্যান্য/কমন</button>
            <button type="button" class="segment-btn ${expType === 'specific' ? 'active' : ''}" data-tp="specific" onclick="App.Mess._pickExpType('specific')">নির্দিষ্ট সদস্য</button>
          </div>

          <div id="mbz-spec-members" class="card ${expType === 'specific' ? '' : 'hidden'}" style="padding:8px 10px;margin-bottom:10px;">
            <div class="form-label" style="margin-bottom:4px;">এই খরচ কাদের মধ্যে ভাগ হবে? (ফিস্ট / আলাদা নাস্তা)</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
              ${activeMembers.map((m) => `<label style="display:flex;align-items:center;gap:6px;font-size:0.82rem;"><input type="checkbox" class="mbz-sp-chk" value="${m.id}" ${!existing || !existing.splitMembers || !existing.splitMembers.length || existing.splitMembers.includes(m.id) ? 'checked' : ''} /> ${U().escapeHtml(m.name)}</label>`).join('')}
            </div>
          </div>

          <div class="form-row">
            <div class="form-group"><label class="form-label">তারিখ</label><input type="date" id="mbz-date" class="form-control" value="${existing ? existing.date : mState.mealDate}" required /></div>
            <div class="form-group"><label class="form-label">বাজারকারী / খরচকারী</label>
              <select id="mbz-buyer" class="form-control"><option value="">ম্যানেজার</option>${mState.members.map((m) => `<option value="${m.id}" ${existing && existing.buyerId === m.id ? 'selected' : ''}>${U().escapeHtml(m.name)}</option>`).join('')}</select>
            </div>
          </div>

          <div class="chip-bar" id="mbz-quick-chips" style="margin-bottom:6px;"></div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin:4px 0 6px;">
            <span class="form-label" style="margin:0;">পণ্যের তালিকা</span>
            <button type="button" class="section-action" onclick="App.Mess._addBz('')">+ নতুন লাইন</button>
          </div>
          <div id="bz-items-container"></div>
          <div id="bz-price-hint" style="font-size:0.74rem;color:var(--primary);min-height:16px;margin-bottom:6px;"></div>

          <div class="form-row">
            <div class="form-group"><label class="form-label">যাতায়াত / ভাড়া (৳)</label><input type="number" step="any" id="mbz-fare" class="form-control" placeholder="0" value="${existing && existing.fare ? existing.fare : ''}" /></div>
            <div class="form-group"><label class="form-label">ভাড়া কোন খাতে?</label>
              <select id="mbz-fare-type" class="form-control">
                <option value="meal" ${!existing || existing.fareType !== 'common' ? 'selected' : ''}>মিল বাজারে</option>
                <option value="common" ${existing && existing.fareType === 'common' ? 'selected' : ''}>কমন খরচে</option>
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group"><label class="form-label">সর্বমোট টাকা (৳) *</label><input type="number" step="any" id="mbz-total" class="form-control" required value="${existing ? existing.amount : ''}" style="font-weight:700;" /></div>
            <div class="form-group"><label class="form-label">নোট / দোকানের নাম</label><input type="text" id="mbz-note" class="form-control" placeholder="ঐচ্ছিক" value="${existing ? U().escapeHtml(existing.note || '') : ''}" /></div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              📷 মেমো/ভাউচার ছবি
              <input type="file" id="mbz-receipt-inp" accept="image/*" style="display:none;" />
            </label>
            <button type="button" id="mbz-receipt-rm" class="btn btn-danger btn-sm ${pendingReceipt ? '' : 'hidden'}">ছবি মুছুন</button>
          </div>
          <div id="mbz-receipt-pv">${pendingReceipt ? `<img src="${pendingReceipt}" style="width:100%;max-height:120px;object-fit:cover;border-radius:8px;margin-bottom:8px;" />` : ''}</div>

          <label style="display:flex;align-items:flex-start;gap:8px;margin-bottom:8px;font-size:0.82rem;line-height:1.35;">
            <input type="checkbox" id="mbz-credit" style="margin-top:3px;flex-shrink:0;" ${existing && existing.isCredit ? 'checked' : ''} />
            <span>${(S().settings && S().settings.appLang === 'en') ? 'Shop Credit / Due (counts in expense, not deducted from cash yet)' : 'দোকান বাকি (খরচে ধরবে কিন্তু এখন ক্যাশ থেকে কাটবে না)'}</span>
          </label>
          ${!existing ? `<label style="display:flex;align-items:flex-start;gap:8px;margin-bottom:12px;font-size:0.82rem;line-height:1.35;"><input type="checkbox" id="mbz-auto-dep" style="margin-top:3px;flex-shrink:0;" /><span>${(S().settings && S().settings.appLang === 'en') ? 'Paid from own pocket — auto-add as member deposit' : 'নিজ পকেট থেকে দিলে জমা হিসেবে অটো যুক্ত করুন'}</span></label>` : ''}
          <button type="submit" class="btn btn-primary btn-block">খরচ সেভ করুন</button>
        </form>
      `);
      renderQuickChips();
      renderRows();
      if (Array.isArray(prefillItems) && prefillItems.length) recalcTotal();

      const fareEl = document.getElementById('mbz-fare');
      if (fareEl) fareEl.oninput = recalcTotal;

      document.getElementById('mbz-receipt-inp').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const maxW = 640;
            const sc = Math.min(1, maxW / img.width);
            const cv = document.createElement('canvas');
            cv.width = Math.round(img.width * sc);
            cv.height = Math.round(img.height * sc);
            cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
            pendingReceipt = cv.toDataURL('image/jpeg', 0.68);
            document.getElementById('mbz-receipt-pv').innerHTML = `<img src="${pendingReceipt}" style="width:100%;max-height:120px;object-fit:cover;border-radius:8px;margin-bottom:8px;" />`;
            document.getElementById('mbz-receipt-rm').classList.remove('hidden');
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      };
      document.getElementById('mbz-receipt-rm').onclick = () => {
        pendingReceipt = '';
        document.getElementById('mbz-receipt-pv').innerHTML = '';
        document.getElementById('mbz-receipt-rm').classList.add('hidden');
      };

      document.getElementById('mess-bazar-form').onsubmit = async (e) => {
        e.preventDefault();
        const date = document.getElementById('mbz-date').value || U().todayISO();
        const buyerId = document.getElementById('mbz-buyer').value;
        const buyerObj = mState.members.find((m) => m.id === buyerId);
        const fare = round2(document.getElementById('mbz-fare').value);
        const fareType = document.getElementById('mbz-fare-type').value;
        const amount = round2(document.getElementById('mbz-total').value);
        const isCredit = document.getElementById('mbz-credit').checked;
        if (amount <= 0) return;

        const cleanItems = items
          .filter((x) => String(x.name || '').trim() || U().safeNum(x.price) > 0)
          .map((x) => ({
            name: String(x.name || '').trim() || 'বিবিধ খরচ',
            qty: String(x.qty || '').trim(),
            price: round2(x.price)
          }));

        const splitMembers = expType === 'specific'
          ? Array.from(document.querySelectorAll('.mbz-sp-chk:checked')).map((el) => el.value)
          : [];

        await DB().put('messBazar', {
          id: existing ? existing.id : U().uid('mbz'),
          messId: mState.activeMessId,
          monthKey: date.slice(0, 7),
          date, buyerId,
          buyerName: buyerObj ? buyerObj.name : (mState.config.managerName || 'ম্যানেজার'),
          expenseType: expType,
          splitMembers,
          fare, fareType,
          isCredit,
          creditPaid: existing ? Boolean(existing.creditPaid) : false,
          amount,
          items: cleanItems,
          receiptImage: pendingReceipt,
          note: document.getElementById('mbz-note').value.trim(),
          createdAt: existing ? existing.createdAt : new Date().toISOString()
        });

        const autoDep = document.getElementById('mbz-auto-dep');
        if (!existing && autoDep && autoDep.checked && buyerId && !isCredit) {
          await DB().put('messDeposits', {
            id: U().uid('mdep'), messId: mState.activeMessId, monthKey: date.slice(0, 7),
            memberId: buyerId, amount, date,
            note: `নিজ খরচে ${expTypeLabel(expType)} (${U().formatDateBn(date)})`,
            createdAt: new Date().toISOString()
          });
        }
        U().haptic(14);
        if (Array.isArray(clearChecklistIds) && clearChecklistIds.length && Array.isArray(mState.extras.shoppingChecklist)) {
          const rmSet = new Set(clearChecklistIds);
          mState.extras.shoppingChecklist = mState.extras.shoppingChecklist.filter((x) => !rmSet.has(x.id));
          await this.saveExtras();
        }
        U().toast('খরচ সেভ হয়েছে');
        this.open('bazar');
      };
    },

    async deleteBazar(id) {
      if (!guardUnlocked()) return;
      const item = mState.bazar.find((x) => x.id === id);
      if (!item) return;
      if (!(await U().confirm(ML('খরচ মুছবেন?', 'Delete expense?'), ML('মুছার পর Undo দিয়ে ফিরিয়ে আনা যাবে।', 'You can restore it via Undo.')))) return;
      const snap = { ...item };
      await DB().delete('messBazar', id);
      mState.bazar = mState.bazar.filter((x) => x.id !== id);
      this.render(true);
      U().toast(ML('বাজার এন্ট্রি মুছে ফেলা হয়েছে', 'Bazar entry deleted'), async () => {
        await DB().put('messBazar', snap);
        mState.bazar.unshift(snap);
        this.render(true);
        U().toast(ML('বাজার এন্ট্রি ফিরিয়ে আনা হয়েছে', 'Bazar entry restored'));
      });
    },

    shareBazarEntry(id) {
      const b = mState.bazar.find((x) => x.id === id);
      if (!b) return;
      const calc = this.calculateMonth(b.monthKey || mState.monthKey);
      const lines = [
        `🛒 *${mState.config.messName} — ${expTypeLabel(b.expenseType || 'meal')} (${U().formatDateBn(b.date)})*`,
        `বাজারকারী: ${b.buyerName || 'ম্যানেজার'}`
      ];
      if (b.isCredit) lines.push(`অবস্থা: ${b.creditPaid ? 'দোকান বাকি পরিশোধিত ✓' : '🏪 দোকান বাকি'}`);
      if (Array.isArray(b.items) && b.items.length) {
        lines.push('', '📋 *আইটেম তালিকা:*');
        b.items.forEach((it, idx) => {
          const iName = String(it.name || '').trim() || 'বিবিধ খরচ';
          lines.push(`${U().toDigits(idx + 1)}. ${iName}${it.qty ? ' (' + it.qty + ')' : ''} — ${U().formatMoneyVisible(it.price)}`);
        });
      }
      if (round2(b.fare || 0) > 0) lines.push(`🛺 যাতায়াত / ভাড়া: ${U().formatMoneyVisible(b.fare)}`);
      if (b.note) lines.push(`📝 নোট: ${b.note}`);
      lines.push('', `💰 *সর্বমোট: ${U().formatMoneyVisible(b.amount)}*`);
      lines.push(`💵 বর্তমান মেস ক্যাশ: ${U().formatMoneyVisible(calc.cashInHand)}`);
      shareText(lines.join('\n'));
    },

    openDutyRosterModal() {
      const members = mState.members.filter((m) => m.active !== false);
      const esc = (s) => U().escapeHtml(String(s || ''));
      const defStart = mState.mealDate || U().todayISO();

      U().openModal(ML('অটো বাজার ডিউটি রোস্টার', 'Auto Bazar Duty Roster'), `
        <div class="no-translate" style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.open('bazar')">‹ ${ML('ফিরুন', 'Back')}</button>
            <div style="display:inline-flex;gap:6px;">
              ${mState.dutyRoster.length ? `<button type="button" class="btn btn-primary btn-sm" onclick="App.Mess.shareDutyRoster()">${SVG.share} ${ML('গ্রুপে পাঠান', 'Share')}</button>` : ''}
              ${mState.dutyRoster.length ? `<button type="button" class="btn btn-danger btn-sm" onclick="App.Mess.clearDutyRoster()">${ML('সব মুছুন', 'Clear')}</button>` : ''}
            </div>
          </div>

          <!-- 1-Tap Auto Fair Rotation Generator (Automatically Skips Members on Leave!) -->
          <div class="v360-gen-card">
            <div style="font-weight:700;font-size:0.84rem;margin-bottom:6px;display:flex;align-items:center;gap:6px;">
              ${SVG.spark} <span>${ML('অটো ফেয়ার রোস্টার জেনারেটর (ছুটিতে থাকা সদস্য অটো বাদ)', 'Auto Fair Rotation Generator (Skips Leave)')}</span>
            </div>
            <div class="form-row" style="margin-bottom:7px;">
              <div class="form-group" style="margin:0;">
                <label class="form-label">${ML('শুরুর তারিখ', 'Start Date')}</label>
                <input type="date" id="v360-dr-start" class="form-control" style="min-height:36px;" value="${esc(defStart)}" />
              </div>
              <div class="form-group" style="margin:0;">
                <label class="form-label">${ML('কত দিন পরপর', 'Interval')}</label>
                <select id="v360-dr-step" class="form-control" style="min-height:36px;">
                  <option value="1">${ML('প্রতিদিন (১ দিন)', 'Daily (1d)')}</option>
                  <option value="2" selected>${ML('১ দিন পরপর (২ দিন)', 'Every 2 Days')}</option>
                  <option value="3">${ML('২ দিন পরপর (৩ দিন)', 'Every 3 Days')}</option>
                </select>
              </div>
            </div>
            <div class="form-row" style="margin-bottom:8px;">
              <div class="form-group" style="margin:0;">
                <label class="form-label">${ML('মোট শিডিউল সংখ্যা', 'Slots to Generate')}</label>
                <select id="v360-dr-cnt" class="form-control" style="min-height:36px;">
                  <option value="7">${ML('৭টি ডিউটি', '7 Duties')}</option>
                  <option value="10" selected>${ML('১০টি ডিউটি', '10 Duties')}</option>
                  <option value="15">${ML('১৫টি ডিউটি', '15 Duties')}</option>
                </select>
              </div>
              <div class="form-group" style="margin:0;display:flex;align-items:flex-end;">
                <button type="button" id="v360-dr-gen-btn" class="btn btn-primary btn-sm btn-block" style="min-height:36px;">${ML('অটো তৈরি করুন', 'Auto Generate')}</button>
              </div>
            </div>
          </div>

          <!-- Manual Single Add -->
          <form id="duty-add-form" class="card" style="padding:10px;margin:0;">
            <div class="form-row" style="margin-bottom:8px;">
              <input type="text" id="dt-day" class="form-control" style="min-height:36px;" placeholder="${ML('বার/তারিখ', 'Day / Date')}" required />
              <select id="dt-mem" class="form-control" style="min-height:36px;">${members.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}</select>
            </div>
            <button type="submit" class="btn btn-secondary btn-sm btn-block">+ ${ML('ম্যানুয়াল ডিউটি যোগ', 'Add Single Duty')}</button>
          </form>

          <!-- Roster List -->
          <div class="v359-mem-list">
            ${mState.dutyRoster.map((d) => {
              const mem = mState.members.find((m) => m.id === d.memberId);
              return `
                <div class="v359-simple-row">
                  <span class="v359-avatar is-ok">${esc(((mem && mem.name) || 'M').slice(0, 1).toUpperCase())}</span>
                  <div class="v359-mc-info">
                    <div class="v359-mc-name"><span>${esc(d.dayLabel)}</span></div>
                    <div class="v359-mc-sub">${esc((mem && mem.name) || ML('অজানা সদস্য', 'Unknown'))}</div>
                  </div>
                  <button type="button" class="v359-act-pill is-del" onclick="App.Mess.deleteDuty('${esc(d.id)}')">✕</button>
                </div>
              `;
            }).join('') || `<div class="v356-empty-card" style="padding:20px 12px;"><div class="v356-empty-title">${ML('কোনো ডিউটি রোস্টার নেই', 'No duty schedule yet')}</div><div class="v356-empty-sub">${ML('ওপরের "অটো তৈরি করুন" বাটনে চাপলেই সবার মধ্যে সমানভাবে ভাগ হয়ে যাবে।', 'Tap "Auto Generate" above to assign fair turns automatically.')}</div></div>`}
          </div>
        </div>
      `);

      const genBtn = document.getElementById('v360-dr-gen-btn');
      if (genBtn) {
        genBtn.onclick = async () => {
          if (!members.length) { U().toast(ML('প্রথমে সক্রিয় সদস্য যোগ করুন', 'Add active members first')); return; }
          const startISO = (document.getElementById('v360-dr-start') || {}).value || U().todayISO();
          const step = Math.max(1, parseInt((document.getElementById('v360-dr-step') || {}).value, 10) || 2);
          const count = Math.max(1, Math.min(31, parseInt((document.getElementById('v360-dr-cnt') || {}).value, 10) || 10));
          const generated = [];
          let rr = 0;
          for (let k = 0; k < count; k += 1) {
            const iso = shiftISO(startISO, k * step);
            let chosen = null;
            for (let tries = 0; tries < members.length; tries += 1) {
              const cand = members[(rr + tries) % members.length];
              if (!isMemberOffOnDate(cand.id, iso)) {
                chosen = cand;
                rr = (rr + tries + 1) % members.length;
                break;
              }
            }
            if (!chosen) {
              chosen = members[rr % members.length];
              rr = (rr + 1) % members.length;
            }
            const wd = getWeekdayIndex(iso);
            const wdStr = isMessEn() ? EN_WEEKDAYS_SHORT[wd] : BN_WEEKDAYS[wd];
            const datePart = isMessEn() ? iso.slice(5) : U().formatDateBn(iso);
            generated.push({ id: U().uid('dt'), dayLabel: `${datePart} (${wdStr})`, dateISO: iso, memberId: chosen.id });
          }
          mState.dutyRoster = generated;
          await DB().put('settings', { key: settingKey('messDutyRoster'), value: mState.dutyRoster });
          U().haptic(12);
          U().toast(ML(`${generated.length}টি ফেয়ার বাজার ডিউটি তৈরি হয়েছে!`, `Generated ${generated.length} fair duty turns!`));
          this.openDutyRosterModal();
        };
      }

      document.getElementById('duty-add-form').onsubmit = async (e) => {
        e.preventDefault();
        mState.dutyRoster.push({ id: U().uid('dt'), dayLabel: document.getElementById('dt-day').value.trim(), memberId: document.getElementById('dt-mem').value });
        await DB().put('settings', { key: settingKey('messDutyRoster'), value: mState.dutyRoster });
        this.openDutyRosterModal();
      };
    },

    async deleteDuty(id) {
      mState.dutyRoster = mState.dutyRoster.filter((d) => d.id !== id);
      await DB().put('settings', { key: settingKey('messDutyRoster'), value: mState.dutyRoster });
      this.openDutyRosterModal();
    },

    async clearDutyRoster() {
      const snap = mState.dutyRoster.slice();
      if (!snap.length) return;
      mState.dutyRoster = [];
      await DB().put('settings', { key: settingKey('messDutyRoster'), value: [] });
      this.openDutyRosterModal();
      U().toast(ML('ডিউটি রোস্টার মুছে ফেলা হয়েছে', 'Duty roster cleared'), async () => {
        mState.dutyRoster = snap;
        await DB().put('settings', { key: settingKey('messDutyRoster'), value: snap });
        this.openDutyRosterModal();
        U().toast(ML('রোস্টার ফিরিয়ে আনা হয়েছে', 'Duty roster restored'));
      });
    },

    shareDutyRoster() {
      if (!mState.dutyRoster.length) return;
      const lines = [
        `🛒 *${mState.config.messName} — ${ML('বাজার ডিউটি রোস্টার', 'Bazar Duty Roster')}*`,
        '',
        ...mState.dutyRoster.map((d, i) => {
          const nm = (mState.members.find((m) => m.id === d.memberId) || {}).name || '';
          return `${i + 1}. ${d.dayLabel} ➔ *${nm}*`;
        })
      ];
      shareText(lines.join('\n'));
    },

    /* =======================================================
       TAB 4: DEPOSITS & FIXED BILLS (1-CLICK COPY PREV MONTH)
       ======================================================= */
    _renderAccountsTab(calc) {
      const esc = (s) => U().escapeHtml(String(s || ''));
      return `
        <div class="v359-sub-seg">
          <button type="button" class="v359-sub-btn${mState.accSubTab === 'deposits' ? ' active' : ''}" onclick="App.Mess.setAccSubTab('deposits')">${ML('জমা', 'Deposits')} (${esc(money(calc.totalDeposits))})</button>
          <button type="button" class="v359-sub-btn${mState.accSubTab === 'bills' ? ' active' : ''}" onclick="App.Mess.setAccSubTab('bills')">${ML('ফিক্সড বিল', 'Fixed Bills')} (${esc(money(calc.totalFixedBills))})</button>
        </div>
        ${mState.accSubTab === 'deposits' ? `
          <div class="v359-act2" style="margin-bottom:10px;">
            <button type="button" class="btn btn-primary btn-sm" onclick="App.Mess.openDepositForm()">+ ${ML('টাকা জমা নিন', 'Add Deposit')}</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="U().closeModal();if(App.Finance&&App.Finance.openRecordsWithFilter){App.Finance.openRecordsWithFilter({search:'#মেস'});}">${ML('ব্যক্তিগত #মেস ↗', 'My #Mess ↗')}</button>
          </div>
          <div class="v359-mem-list">
            ${calc.monthDeposits.map((d) => {
              const mem = mState.members.find((m) => m.id === d.memberId);
              const safeId = esc(d.id);
              return `
                <div class="v359-simple-row">
                  <span class="v359-avatar is-ok">${esc((mem && mem.name ? mem.name : 'M').slice(0, 1).toUpperCase())}</span>
                  <div class="v359-mc-info">
                    <div class="v359-mc-name"><span>${esc(mem ? mem.name : ML('সদস্য', 'Member'))}</span></div>
                    <div class="v359-mc-sub">${esc(U().formatDateBn(d.date))}${d.note ? ' · ' + esc(d.note) : ''}</div>
                  </div>
                  <strong class="v303-c-inc" style="font-variant-numeric:tabular-nums;white-space:nowrap;">+${esc(money(d.amount))}</strong>
                  <button type="button" class="v359-act-pill is-del" onclick="App.Mess.deleteDeposit('${safeId}')" aria-label="Delete">✕</button>
                </div>
              `;
            }).join('') || `<div class="v356-empty-card" style="padding:24px 14px;"><div class="v356-empty-title">${ML('এই মাসে কোনো জমা নেই', 'No deposits this month')}</div><div class="v356-empty-sub">${ML('সদস্যদের জমা টাকা এখানে যোগ করুন—অটো ব্যালেন্স হিসাব হবে।', 'Record member deposits here to calculate balances.')}</div></div>`}
          </div>
        ` : `
          <div class="v359-act2" style="margin-bottom:10px;">
            <button type="button" class="btn btn-primary btn-sm" onclick="App.Mess.openFixedBillForm()">+ ${ML('ফিক্সড বিল যোগ', 'Add Fixed Bill')}</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.copyPrevMonthBills()">${SVG.copy} ${ML('আগের মাসের বিল', 'Copy Prev Month')}</button>
          </div>
          <div class="v359-mem-list">
            ${calc.monthBills.map((f) => {
              const safeId = esc(f.id);
              return `
                <div class="v359-simple-row">
                  <div class="v359-mc-info">
                    <div class="v359-mc-name"><span>${esc(f.title)}</span></div>
                    <div class="v359-mc-sub">${f.splitMode === 'custom' ? ML(`${U().toDigits((f.memberIds || []).length)} জনের ভাগ`, `Split among ${(f.memberIds || []).length}`) : ML('সবার সমান ভাগ', 'Split equally among all')}</div>
                  </div>
                  <strong class="v303-c-exp" style="font-variant-numeric:tabular-nums;white-space:nowrap;">-${esc(money(f.amount))}</strong>
                  <button type="button" class="v359-act-pill is-del" onclick="App.Mess.deleteFixedBill('${safeId}')" aria-label="Delete">✕</button>
                </div>
              `;
            }).join('') || `<div class="v356-empty-card" style="padding:24px 14px;"><div class="v356-empty-title">${ML('কোনো ফিক্সড বিল নেই', 'No fixed bills yet')}</div><div class="v356-empty-sub">${ML('ওয়াইফাই, বিদ্যুৎ, বুয়া বা বাসা ভাড়া যোগ করুন অথবা আগের মাস থেকে ১ ট্যাপে কপি করুন।', 'Add WiFi, Electricity, Rent, or copy last month bills in 1 tap.')}</div></div>`}
          </div>
        `}
      `;
    },

    async copyPrevMonthBills() {
      if (!guardUnlocked()) return;
      const prevYm = shiftMonthKey(mState.monthKey, -1);
      const prevBills = mState.fixedBills.filter((f) => f.monthKey === prevYm);
      if (!prevBills.length) { U().toast(`${formatMessMonthLabel(prevYm)} — ${ML('কোনো ফিক্সড বিল ছিল না', 'no fixed bills found')}`); return; }
      const existingTitles = new Set(mState.fixedBills.filter((f) => f.monthKey === mState.monthKey).map((f) => f.title));
      let added = 0;
      for (const b of prevBills) {
        if (existingTitles.has(b.title)) continue;
        await DB().put('messFixedBills', { ...b, id: U().uid('mfb'), messId: mState.activeMessId, monthKey: mState.monthKey, createdAt: new Date().toISOString() });
        added++;
      }
      U().toast(added ? ML(`${U().toDigits(added)}টি ফিক্সড বিল কপি হয়েছে!`, `Copied ${added} fixed bills!`) : ML('সব বিল আগে থেকেই যুক্ত আছে', 'All bills already exist'));
      this.open('accounts');
    },

    openDepositForm(prefillMemberId = '', prefillAmt = '') {
      if (!guardUnlocked()) return;
      const members = mState.members.filter((m) => m.active !== false);
      const wallets = S().getAccountWallets();
      const esc = (s) => U().escapeHtml(String(s || ''));
      U().openModal(ML('সদস্যের টাকা জমা', 'Record Member Deposit'), `
        <form id="mess-deposit-form" class="no-translate">
          <div class="form-group"><label class="form-label">${ML('সদস্য', 'Member')}</label><select id="md-mem" class="form-control">${members.map((m) => `<option value="${esc(m.id)}" ${prefillMemberId === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">${ML('পরিমাণ (৳)', 'Amount (৳)')}</label><input type="number" step="any" id="md-amt" class="form-control" value="${esc(prefillAmt)}" required /></div>
            <div class="form-group"><label class="form-label">${ML('তারিখ', 'Date')}</label><input type="date" id="md-date" class="form-control" value="${esc(mState.mealDate)}" required /></div>
          </div>
          <label style="display:flex;align-items:flex-start;gap:8px;margin-bottom:8px;font-size:0.82rem;line-height:1.35;">
            <input type="checkbox" id="md-mfs-fee" style="margin-top:3px;flex-shrink:0;" /> <span>${ML('বিকাশ/নগদ ক্যাশ-আউট চার্জ (১.৮৫%) বাদ দিয়ে আসল জমা হিসাব করুন', 'Deduct 1.85% bKash/Nagad cash-out fee from net deposit')}</span>
          </label>
          <div class="form-group"><label class="form-label">${ML('নোট', 'Note')}</label><input type="text" id="md-note" class="form-control" placeholder="${ML('যেমন: প্রথম কিস্তি', 'e.g. 1st installment')}" /></div>
          <label style="display:flex;align-items:flex-start;gap:8px;margin-bottom:8px;font-size:0.82rem;line-height:1.35;">
            <input type="checkbox" id="md-sync-personal" style="margin-top:3px;flex-shrink:0;" onchange="document.getElementById('md-wal-wrap').classList.toggle('hidden', !this.checked)" /> <span>${ML('এটি আমার নিজের জমা (মূল ওয়ালেটে ব্যয় হিসেবে সিঙ্ক)', 'This is my own deposit (sync to personal wallet as #mess expense)')}</span>
          </label>
          <div id="md-wal-wrap" class="form-group hidden"><select id="md-wallet" class="form-control">${wallets.map((w) => `<option value="${esc(w.id)}">${esc(w.name)}</option>`).join('')}</select></div>
          <button type="submit" class="btn btn-primary btn-block">${ML('জমা সেভ করুন', 'Save Deposit')}</button>
        </form>
      `);
      document.getElementById('mess-deposit-form').onsubmit = async (e) => {
        e.preventDefault();
        let amount = round2(document.getElementById('md-amt').value);
        const deductMfs = document.getElementById('md-mfs-fee').checked;
        if (deductMfs) amount = round2(amount - (amount * 0.0185));
        const date = document.getElementById('md-date').value || U().todayISO();
        const note = document.getElementById('md-note').value.trim() + (deductMfs ? (isMessEn() ? ' (net of MFS fee)' : ' (MFS চার্জ বাদে)') : '');
        if (amount <= 0) return;
        const nowIso = new Date().toISOString();
        await DB().put('messDeposits', { id: U().uid('mdep'), messId: mState.activeMessId, monthKey: date.slice(0, 7), memberId: document.getElementById('md-mem').value, amount, date, note, createdAt: nowIso });
        if (document.getElementById('md-sync-personal').checked && App.Core) {
          const foodCat = S().categories.find((c) => c.id === 'cat_exp_food') || S().categories.find((c) => c.type === 'expense');
          await App.Core.saveTransaction({ id: U().uid('tx'), accountId: S().activeAccountId, type: 'expense', amount, categoryId: foodCat ? foodCat.id : 'cat_exp_food', walletId: document.getElementById('md-wallet').value, date, note: `মেস জমা (${mState.config.messName}) #মেস`, tags: ['#মেস'], createdAt: nowIso, updatedAt: nowIso });
          App.UI.refreshAll();
        }
        U().toast(ML(`জমা সেভ হয়েছে (${U().formatMoneyVisible(amount)})`, `Deposit saved (${U().formatMoneyVisible(amount)})`));
        mState.accSubTab = 'deposits';
        this.open('accounts');
      };
    },

    async deleteDeposit(id) {
      if (!guardUnlocked()) return;
      const item = mState.deposits.find((x) => x.id === id);
      if (!item) return;
      const snap = { ...item };
      await DB().delete('messDeposits', id);
      mState.deposits = mState.deposits.filter((x) => x.id !== id);
      this.render(true);
      U().toast(ML('জমা মুছে ফেলা হয়েছে', 'Deposit deleted'), async () => {
        await DB().put('messDeposits', snap);
        mState.deposits.unshift(snap);
        this.render(true);
        U().toast(ML('জমা ফিরিয়ে আনা হয়েছে', 'Deposit restored'));
      });
    },

    openFixedBillForm(prefillTitle = '', prefillAmt = '') {
      if (!guardUnlocked()) return;
      const members = mState.members.filter((m) => m.active !== false);
      const presets = ['বাসা ভাড়া', 'বুয়া বিল', 'ওয়াইফাই বিল', 'বিদ্যুৎ বিল', 'গ্যাস বিল', 'পানির জার', 'ময়লা বিল', 'রুমের আসবাবপত্র', 'ফিল্টার/বাল্ব মেরামত', 'গ্যাস সিলিন্ডার'];
      const esc = (s) => U().escapeHtml(String(s || ''));
      U().openModal(ML('ফিক্সড / কমন বিল', 'Fixed / Shared Bill'), `
        <form id="mess-bill-form">
          <div class="chip-bar" style="margin-bottom:8px;">${presets.map((p) => `<button type="button" class="chip" onclick="document.getElementById('fb-title').value='${p}'">${p}</button>`).join('')}</div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">${ML('বিলের নাম', 'Bill Name')}</label><input type="text" id="fb-title" class="form-control" required value="${esc(prefillTitle)}" /></div>
            <div class="form-group"><label class="form-label">${ML('টাকা (৳)', 'Amount (৳)')}</label><input type="number" step="any" id="fb-amt" class="form-control" required value="${esc(prefillAmt)}" /></div>
          </div>
          <div class="form-group"><label class="form-label">${ML('বণ্টন', 'Split Mode')}</label>
            <select id="fb-split" class="form-control" onchange="document.getElementById('fb-cbox').classList.toggle('hidden', this.value !== 'custom')">
              <option value="all">${ML('সবার মধ্যে সমান ভাগ', 'Equal among all')}</option><option value="custom">${ML('নির্দিষ্ট সদস্য', 'Selected members')}</option>
            </select>
          </div>
          <div id="fb-cbox" class="card hidden" style="padding:8px;">${members.map((m) => `<label style="display:flex;gap:8px;padding:3px 0;"><input type="checkbox" class="fb-chk" value="${esc(m.id)}" checked /> ${esc(m.name)}</label>`).join('')}</div>
          <button type="submit" class="btn btn-primary btn-block">${ML('বিল সেভ করুন', 'Save Bill')}</button>
        </form>
      `);
      document.getElementById('mess-bill-form').onsubmit = async (e) => {
        e.preventDefault();
        const splitMode = document.getElementById('fb-split').value;
        const memberIds = splitMode === 'custom' ? Array.from(document.querySelectorAll('.fb-chk:checked')).map((el) => el.value) : [];
        await DB().put('messFixedBills', { id: U().uid('mfb'), messId: mState.activeMessId, monthKey: mState.monthKey, title: document.getElementById('fb-title').value.trim(), amount: round2(document.getElementById('fb-amt').value), splitMode, memberIds, createdAt: new Date().toISOString() });
        U().toast(ML('ফিক্সড বিল যুক্ত হয়েছে', 'Fixed bill added'));
        mState.accSubTab = 'bills';
        this.open('accounts');
      };
    },

    async deleteFixedBill(id) {
      if (!guardUnlocked()) return;
      const item = mState.fixedBills.find((x) => x.id === id);
      if (!item) return;
      const snap = { ...item };
      await DB().delete('messFixedBills', id);
      mState.fixedBills = mState.fixedBills.filter((x) => x.id !== id);
      this.render(true);
      U().toast(ML('ফিক্সড বিল মুছে ফেলা হয়েছে', 'Fixed bill deleted'), async () => {
        await DB().put('messFixedBills', snap);
        mState.fixedBills.unshift(snap);
        this.render(true);
        U().toast(ML('ফিক্সড বিল ফিরিয়ে আনা হয়েছে', 'Fixed bill restored'));
      });
    },

    /* =======================================================
       TAB 5: EXECUTIVE MEMBER DIRECTORY & CONFIG
       ======================================================= */
    _renderMembersTab() {
      const esc = (s) => U().escapeHtml(String(s || ''));
      return `
        <div class="v359-tool3" style="margin-bottom:10px;">
          <button type="button" class="v359-t3-btn is-on" onclick="App.Mess.openMemberForm()">+ ${ML('নতুন সদস্য', 'Add Member')}</button>
          <button type="button" class="v359-t3-btn" onclick="App.Mess.openConfigModal()">${SVG.settings}<span>${ML('সেটিংস', 'Settings')}</span></button>
          <button type="button" class="v359-t3-btn" onclick="App.Mess.openMessSwitcher()">${SVG.sync}<span>${ML('মাল্টি মেস', 'Switch')}</span></button>
        </div>
        <div class="v359-mem-list">
          ${mState.members.map((m) => {
            const safeMid = esc(m.id);
            const cleanPh = String(m.phone || '').replace(/[^\d+]/g, '');
            const tags = [];
            if (m.room) tags.push(`${ML('রুম', 'Room')}: ${m.room}`);
            if (m.seatRent) tags.push(`${ML('সিট', 'Seat')}: ${money(m.seatRent)}`);
            if (m.securityDeposit) tags.push(`${ML('অ্যাডভান্স', 'Adv')}: ${money(m.securityDeposit)}`);
            if (m.nidVerified) tags.push('NID ✓');
            return `
              <div class="v359-mem-card">
                <div class="v359-mc-top" style="cursor:pointer;" onclick="App.Mess.openMemberForm('${safeMid}')">
                  <span class="v359-avatar ${m.active === false ? 'is-due' : 'is-ok'}">${esc((m.name || 'M').slice(0, 1).toUpperCase())}</span>
                  <div class="v359-mc-info">
                    <div class="v359-mc-name">
                      <span>${esc(m.name)}</span>
                      ${m.bloodGroup ? `<span class="v359-blood">${esc(m.bloodGroup)}</span>` : ''}
                      ${m.active === false ? `<span class="v359-off-tag">${ML('অফ', 'Inactive')}</span>` : ''}
                    </div>
                    <div class="v359-mc-sub">${esc(tags.join(' · ') || (m.phone || ML('নম্বর যোগ করা নেই', 'No phone added')))}</div>
                  </div>
                  <span class="v359-sec-act">${ML('এডিট', 'Edit')}</span>
                </div>
                <div class="v359-mc-actions">
                  ${cleanPh ? `<a href="tel:${esc(cleanPh)}" class="v359-act-pill" style="text-decoration:none;">${SVG.phone} ${ML('কল', 'Call')}</a>` : ''}
                  <button type="button" class="v359-act-pill is-dep" onclick="App.Mess.openDepositForm('${safeMid}')">+ ${ML('জমা', 'Deposit')}</button>
                  <button type="button" class="v359-act-pill" onclick="App.MessPro ? App.MessPro.openExitClearance('${safeMid}') : App.Mess.openMemberForm('${safeMid}')">${ML('এক্সিট', 'Exit')}</button>
                  <button type="button" class="v359-act-pill" onclick="App.Mess.openMemberForm('${safeMid}')">${ML('প্রোফাইল', 'Profile')}</button>
                </div>
              </div>
            `;
          }).join('') || `<div class="v356-empty-card"><div class="v356-empty-title">${ML('কোনো সদস্য নেই', 'No members yet')}</div></div>`}
        </div>
      `;
    },

    openMemberForm(memberId = null) {
      const ex = memberId ? mState.members.find((m) => m.id === memberId) : null;
      U().openModal(ex ? 'সদস্য এডিট' : 'নতুন মেস সদস্য', `
        <form id="mess-member-form">
          <div class="form-row">
            <div class="form-group"><label class="form-label">নাম *</label><input type="text" id="mm-name" class="form-control" required value="${ex ? U().escapeHtml(ex.name) : ''}" /></div>
            <div class="form-group"><label class="form-label">রুম / সিট</label><input type="text" id="mm-room" class="form-control" value="${ex ? U().escapeHtml(ex.room || '') : ''}" /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">আলাদা সিট ভাড়া (৳)</label><input type="number" id="mm-seat" class="form-control" value="${ex ? (ex.seatRent || 0) : 0}" /></div>
            <div class="form-group"><label class="form-label">অ্যাডভান্স ভাড়া জমা (৳)</label><input type="number" id="mm-sec" class="form-control" value="${ex ? (ex.securityDeposit || 0) : 0}" /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">ফোন নম্বর</label><input type="tel" id="mm-phone" class="form-control" value="${ex ? U().escapeHtml(ex.phone || '') : ''}" /></div>
            <div class="form-group"><label class="form-label">ব্লাড গ্রুপ</label><input type="text" id="mm-bg" class="form-control" placeholder="যেমন: B+" value="${ex ? U().escapeHtml(ex.bloodGroup || '') : ''}" /></div>
          </div>
          <label style="display:flex;align-items:center;gap:8px;margin-bottom:8px;font-size:0.84rem;"><input type="checkbox" id="mm-nid" ${ex && ex.nidVerified ? 'checked' : ''} /> NID / স্টুডেন্ট আইডি কপি জমা দিয়েছে</label>
          <label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:0.84rem;"><input type="checkbox" id="mm-active" ${!ex || ex.active !== false ? 'checked' : ''} /> সক্রিয় সদস্য (মিল ও কমন বিলে থাকবে)</label>
          <div style="display:flex;gap:8px;">
            ${ex ? `<button type="button" class="btn btn-danger btn-sm" onclick="App.Mess.deleteMember('${ex.id}')">মুছুন</button>` : ''}
            ${ex ? `<button type="button" class="btn btn-secondary btn-sm" onclick="App.MessPro ? App.MessPro.openExitClearance('${ex.id}') : App.Utils.toast('ধাপ ২-এ যুক্ত হবে')">বিদায় স্লিপ</button>` : ''}
            <button type="submit" class="btn btn-primary btn-block">${ex ? 'আপডেট' : 'সদস্য যোগ'}</button>
          </div>
        </form>
      `);
      document.getElementById('mess-member-form').onsubmit = async (e) => {
        e.preventDefault();
        await DB().put('messMembers', {
          ...(ex || {}),
          id: ex ? ex.id : U().uid('mm'),
          messId: mState.activeMessId,
          name: document.getElementById('mm-name').value.trim(),
          room: document.getElementById('mm-room').value.trim(),
          seatRent: U().safeNum(document.getElementById('mm-seat').value),
          securityDeposit: U().safeNum(document.getElementById('mm-sec').value),
          phone: document.getElementById('mm-phone').value.trim(),
          bloodGroup: document.getElementById('mm-bg').value.trim(),
          nidVerified: document.getElementById('mm-nid').checked,
          active: document.getElementById('mm-active').checked,
          createdAt: ex ? ex.createdAt : new Date().toISOString()
        });
        U().toast('সদস্য সেভ হয়েছে');
        this.open('members');
      };
    },

    async deleteMember(id) {
      if (!(await U().confirm('সদস্য মুছবেন?', 'সদস্যটি তালিকা থেকে মুছে যাবে।'))) return;
      await DB().delete('messMembers', id);
      this.open('members');
    },

    openConfigModal() {
      const locked = isMonthLocked(mState.monthKey);
      U().openModal('মেস প্রো সেটিংস', `
        <form id="mess-cfg-form">
          <div class="form-row">
            <div class="form-group"><label class="form-label">মেস / সার্কেলের নাম</label><input type="text" id="mc-name" class="form-control" required value="${U().escapeHtml(mState.config.messName || '')}" /></div>
            <div class="form-group"><label class="form-label">ম্যানেজারের নাম</label><input type="text" id="mc-mgr" class="form-control" value="${U().escapeHtml(mState.config.managerName || '')}" /></div>
          </div>
          <div class="form-group"><label class="form-label">বিকাশ / নগদ পেমেন্ট নম্বর (স্লিপে দেখাবে)</label><input type="text" id="mc-pay" class="form-control" placeholder="যেমন: 017... (বিকাশ/নগদ)" value="${U().escapeHtml(mState.config.paymentNumber || '')}" /></div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">মিনিমাম মিল নিয়ম (০=বন্ধ)</label><input type="number" id="mc-min" class="form-control" value="${mState.config.minMealRule || 0}" /></div>
            <div class="form-group"><label class="form-label">গেস্ট মিল ফিক্সড রেট (০=অটো)</label><input type="number" id="mc-gst" class="form-control" value="${mState.config.guestMealRate || 0}" /></div>
          </div>
          <div class="form-group"><label class="form-label">মিল রেট লিমিট অ্যালার্ট (৳)</label><input type="number" id="mc-lim" class="form-control" value="${mState.config.rateLimit || 0}" /></div>
          <label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:0.84rem;background:var(--surface-2);padding:9px 10px;border-radius:10px;">
            <input type="checkbox" id="mc-eq" ${mState.config.equalSplitMode ? 'checked' : ''} /> <strong>সমান ভাগ মোড (মিল ছাড়া):</strong> ফ্রেন্ডস সার্কেল বা রুমের সব বাজার সবার মধ্যে সমান ভাগ হবে
          </label>
          <button type="submit" class="btn btn-primary btn-block" style="margin-bottom:10px;">সেটিংস সেভ করুন</button>
          <button type="button" class="btn ${locked ? 'btn-danger' : 'btn-secondary'} btn-sm btn-block" onclick="App.Mess.toggleMonthLock()">
            ${locked ? `🔓 ${U().formatMonthBn(mState.monthKey)} আনলক করুন` : `🔒 ${U().formatMonthBn(mState.monthKey)} লক করুন (হিসাব ক্লোজ)`}
          </button>
        </form>
      `);
      document.getElementById('mess-cfg-form').onsubmit = async (e) => {
        e.preventDefault();
        const newName = document.getElementById('mc-name').value.trim() || 'আমার মেস';
        mState.config = {
          ...mState.config,
          messName: newName,
          managerName: document.getElementById('mc-mgr').value.trim(),
          paymentNumber: document.getElementById('mc-pay').value.trim(),
          minMealRule: U().safeNum(document.getElementById('mc-min').value),
          guestMealRate: U().safeNum(document.getElementById('mc-gst').value),
          rateLimit: U().safeNum(document.getElementById('mc-lim').value),
          equalSplitMode: document.getElementById('mc-eq').checked
        };
        await DB().put('settings', { key: settingKey('messConfig'), value: mState.config });
        const curMeta = mState.messList.find((x) => x.id === mState.activeMessId);
        if (curMeta) { curMeta.name = newName; await DB().put('settings', { key: 'messList', value: mState.messList }); }
        U().toast('মেস সেটিংস সেভ হয়েছে');
        this.open();
      };
    },

    async toggleMonthLock() {
      mState.extras.lockedMonths = mState.extras.lockedMonths || {};
      const next = !mState.extras.lockedMonths[mState.monthKey];
      mState.extras.lockedMonths[mState.monthKey] = next;
      await this.saveExtras();
      U().toast(next ? `🔒 ${U().formatMonthBn(mState.monthKey)} লক করা হয়েছে` : `🔓 ${U().formatMonthBn(mState.monthKey)} আনলক করা হয়েছে`);
      this.open();
    },

    /* =======================================================
       PRO TOOLS MENU (BRIDGES TO App.MessPro IN PHASE 2)
       ======================================================= */
    openProTools() {
      if (App.MessPro && typeof App.MessPro.openProToolsMenu === 'function') {
        App.MessPro.openProToolsMenu();
        return;
      }
      const wj = mState.extras.waterJars[mState.monthKey] || { count: 0, pricePerJar: 40 };
      U().openModal('মেস প্রো টুলস', `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openAutoAudit()">🔍 অটো অডিট</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openSubMeter()">⚡ সাব-মিটার ক্যালক</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openWaterJar()">💧 পানির জার (${U().toDigits(wj.count)})</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openMaidLog()">🧹 বুয়ার অনুপস্থিতি</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openContacts()">📞 জরুরি নম্বর</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openToLetGenerator()">📢 টু-লেট পোস্ট</button>
          <button type="button" class="btn btn-primary btn-sm" style="grid-column:span 2;" onclick="App.Mess.shareHandoverReport()">📋 ম্যানেজার হ্যান্ডওভার রিপোর্ট</button>
        </div>
        <button type="button" class="btn btn-secondary btn-block" onclick="App.Mess.open()">‹ মেস ড্যাশবোর্ডে ফিরুন</button>
      `);
    },

    openAutoAudit() {
      const c = this.calculateMonth(mState.monthKey);
      const sumReceive = round2(c.memberStats.filter((x) => x.balance > 0).reduce((s, x) => s + x.balance, 0));
      const sumDue = round2(c.memberStats.filter((x) => x.balance < 0).reduce((s, x) => s + Math.abs(x.balance), 0));
      const expectedCash = round2((sumReceive - sumDue) + c.totalUnpaidCredit + c.totalSeatRent + c.totalFines);
      const diff = round2(c.cashInHand - expectedCash);
      U().openModal('অটো অডিট ও ব্যালেন্স ভেরিফায়ার', `
        <div class="card" style="padding:12px;line-height:1.8;font-size:0.84rem;">
          <div>মোট জমা: <strong>${money(c.totalDeposits)}</strong></div>
          <div>মোট খরচ (বাজার+কমন+বিল): <strong>${money(c.totalExpense)}</strong></div>
          ${c.totalUnpaidCredit > 0 ? `<div>দোকান বাকি (ক্যাশ থেকে কাটেনি): <strong style="color:var(--warning);">${money(c.totalUnpaidCredit)}</strong></div>` : ''}
          ${c.totalLoansOut > 0 ? `<div>মেস ক্যাশ থেকে লোন: <strong>${money(c.totalLoansOut)}</strong></div>` : ''}
          <div>ম্যানেজারের হাতে ক্যাশ: <strong>${money(c.cashInHand)}</strong></div>
          <div>আদায়যোগ্য (দিবে): <strong style="color:var(--expense);">${money(sumDue)}</strong></div>
          <div>ফেরত দিতে হবে (পাবে): <strong style="color:var(--income);">${money(sumReceive)}</strong></div>
          <hr style="border:none;border-top:1px solid var(--border);margin:8px 0;" />
          <div>অডিট ফলাফল: <strong style="color:${Math.abs(diff) <= 5 ? 'var(--income)' : 'var(--expense)'};">${Math.abs(diff) <= 5 ? '✅ হিসাব ১০০% মিলেছে!' : '⚠️ পার্থক্য: ' + money(diff)}</strong></div>
        </div>
        <button type="button" class="btn btn-secondary btn-block" onclick="App.Mess.openProTools()">‹ প্রো টুলসে ফিরুন</button>
      `);
    },

    openSubMeter() {
      U().openModal('বিদ্যুৎ সাব-মিটার ক্যালকুলেটর', `
        <form id="sm-form">
          <div class="form-row">
            <div class="form-group"><label class="form-label">পূর্বের ইউনিট</label><input type="number" id="sm-prev" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">বর্তমান ইউনিট</label><input type="number" id="sm-curr" class="form-control" required /></div>
          </div>
          <div class="form-group"><label class="form-label">প্রতি ইউনিট রেট (৳)</label><input type="number" step="any" id="sm-rate" class="form-control" value="8.5" required /></div>
          <button type="submit" class="btn btn-primary btn-block">বিল হিসাব করে ফিক্সড বিলে যোগ করুন</button>
        </form>
      `);
      document.getElementById('sm-form').onsubmit = (e) => {
        e.preventDefault();
        const units = Math.max(0, U().safeNum(document.getElementById('sm-curr').value) - U().safeNum(document.getElementById('sm-prev').value));
        const bill = round2(units * U().safeNum(document.getElementById('sm-rate').value));
        this.openFixedBillForm(`বিদ্যুৎ বিল (${U().toDigits(units)} ইউনিট)`, bill);
      };
    },

    openWaterJar() {
      const ym = mState.monthKey;
      const wj = mState.extras.waterJars[ym] || { count: 0, pricePerJar: 40 };
      U().openModal('পানির জার কাউন্টার', `
        <div class="card" style="text-align:center;padding:14px;">
          <div class="setting-sub">${U().formatMonthBn(ym)}-এ মোট জার</div>
          <div style="font-size:2rem;font-weight:800;margin:6px 0;">${U().toDigits(wj.count)} টি</div>
          <div class="setting-sub" style="margin-bottom:10px;">মোট বিল: <strong>${money(wj.count * wj.pricePerJar)}</strong> (৳${U().toDigits(wj.pricePerJar)}/জার)</div>
          <div style="display:flex;gap:8px;justify-content:center;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.stepWaterJar(-1)">- ১ জার</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="App.Mess.stepWaterJar(1)">+ ১ জার</button>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-block" onclick="App.Mess.openFixedBillForm('পানির জার বিল', ${wj.count * wj.pricePerJar})">ফিক্সড বিলে যোগ করুন</button>
      `);
    },

    async stepWaterJar(delta) {
      const ym = mState.monthKey;
      const wj = mState.extras.waterJars[ym] || { count: 0, pricePerJar: 40 };
      wj.count = Math.max(0, wj.count + delta);
      mState.extras.waterJars[ym] = wj;
      await this.saveExtras();
      this.openWaterJar();
    },

    openMaidLog() {
      U().openModal('বুয়ার অনুপস্থিতি লগ', `
        <form id="maid-form" style="display:flex;gap:6px;margin-bottom:10px;">
          <input type="date" id="md-dt" class="form-control" value="${U().todayISO()}" required />
          <button type="submit" class="btn btn-primary btn-sm">+ অনুপস্থিত</button>
        </form>
        ${mState.extras.maidAbsent.map((x) => `<div class="tx-item" style="padding:8px 10px;"><div class="tx-title">${U().formatDateBn(x.date)} — অনুপস্থিত</div><button type="button" class="btn btn-danger btn-sm" onclick="App.Mess.delMaid('${x.id}')">✕</button></div>`).join('') || '<div class="empty-state"><div class="empty-state-text">কোনো অনুপস্থিতি নেই।</div></div>'}
      `);
      document.getElementById('maid-form').onsubmit = async (e) => {
        e.preventDefault();
        mState.extras.maidAbsent.unshift({ id: U().uid('ma'), date: document.getElementById('md-dt').value });
        await this.saveExtras();
        this.openMaidLog();
      };
    },
    async delMaid(id) { mState.extras.maidAbsent = mState.extras.maidAbsent.filter((x) => x.id !== id); await this.saveExtras(); this.openMaidLog(); },

    openContacts() {
      U().openModal('জরুরি কন্টাক্ট (বাড়িওয়ালা/ওয়াইফাই/গ্যাস)', `
        <form id="cnt-form" class="card" style="padding:10px;">
          <div class="form-row" style="margin-bottom:6px;">
            <input type="text" id="cn-n" class="form-control" placeholder="নাম/পদবি (যেমন: বাড়িওয়ালা)" required />
            <input type="tel" id="cn-p" class="form-control" placeholder="017..." required />
          </div>
          <button type="submit" class="btn btn-primary btn-sm btn-block">+ নম্বর সেভ</button>
        </form>
        ${mState.extras.contacts.map((c) => `<div class="tx-item" style="padding:8px 10px;"><div class="tx-info"><div class="tx-title">${U().escapeHtml(c.name)}</div><div class="tx-meta">${U().escapeHtml(c.phone)}</div></div><a href="tel:${U().escapeHtml(c.phone)}" class="btn btn-primary btn-sm" style="text-decoration:none;">📞</a></div>`).join('')}
      `);
      document.getElementById('cnt-form').onsubmit = async (e) => {
        e.preventDefault();
        mState.extras.contacts.push({ id: U().uid('cn'), name: document.getElementById('cn-n').value.trim(), phone: document.getElementById('cn-p').value.trim() });
        await this.saveExtras();
        this.openContacts();
      };
    },

    openToLetGenerator() {
      U().openModal('টু-লেট (To-Let) পোস্ট জেনারেটর', `
        <form id="tl-form">
          <div class="form-row">
            <div class="form-group"><label class="form-label">খালি সিট</label><input type="text" id="tl-seat" class="form-control" value="১টি সিট" /></div>
            <div class="form-group"><label class="form-label">সিট ভাড়া (৳)</label><input type="number" id="tl-rent" class="form-control" value="2500" /></div>
          </div>
          <div class="form-group"><label class="form-label">ঠিকানা ও সুবিধা</label><input type="text" id="tl-addr" class="form-control" placeholder="যেমন: মিরপুর ১০, ওয়াইফাই ও ফ্রিজ আছে" /></div>
          <button type="submit" class="btn btn-primary btn-block">রেডিমেড পোস্ট শেয়ার করুন</button>
        </form>
      `);
      document.getElementById('tl-form').onsubmit = (e) => {
        e.preventDefault();
        const post = `🏠 *টু-লেট (সিট খালি আছে)*\nমেস: ${mState.config.messName}\nখালি সিট: ${document.getElementById('tl-seat').value}\nভাড়া: ৳${document.getElementById('tl-rent').value}\nঠিকানা ও সুবিধা: ${document.getElementById('tl-addr').value}\nযোগাযোগ: ${mState.config.managerName || 'ম্যানেজার'} ${mState.config.paymentNumber || ''}`;
        shareText(post);
      };
    },

    shareHandoverReport() {
      const c = this.calculateMonth(mState.monthKey);
      const dueList = c.memberStats.filter((x) => x.balance < 0).map((x) => `• ${x.member.name}: ${U().formatMoneyVisible(Math.abs(x.balance))}`).join('\n');
      shareText(`📋 *ম্যানেজার হ্যান্ডওভার রিপোর্ট (${U().formatMonthBn(c.ym)})*\nমেস: ${mState.config.messName}\nহাতে ক্যাশ: ${U().formatMoneyVisible(c.cashInHand)}\nমোট বাজার ও খরচ: ${U().formatMoneyVisible(c.totalAllBazar)}\nদোকান বাকি: ${U().formatMoneyVisible(c.totalUnpaidCredit)}\n\nবকেয়া তালিকা:\n${dueList || 'কোনো বকেয়া নেই ✓'}`);
    },

    /* =======================================================
       CARRY FORWARD, WHATSAPP, CSV & GROUP SUMMARY PNG CARD
       ======================================================= */
    async carryForwardToNextMonth() {
      const calc = this.calculateMonth(mState.monthKey);
      const nextYm = shiftMonthKey(calc.ym, 1);
      if (!(await U().confirm(`${U().formatMonthBn(nextYm)}-এ জের টানবেন?`, 'এই মাসের সবার পাওনা/বকেয়া পরের মাসের জের হিসেবে যুক্ত হবে।'))) return;
      let count = 0;
      const pfx = mState.activeMessId === DEFAULT_MESS_ID ? '' : `${mState.activeMessId}_`;
      for (const st of calc.memberStats) {
        if (Math.abs(st.balance) < 1) continue;
        await DB().put('messDeposits', { id: `cf_${pfx}${nextYm}_${st.member.id}`, messId: mState.activeMessId, monthKey: nextYm, memberId: st.member.id, amount: st.balance, date: `${nextYm}-01`, note: `${U().formatMonthBn(calc.ym)}-এর জের`, createdAt: new Date().toISOString() });
        count++;
      }
      if (count > 0 && typeof this.load === 'function') {
        await this.load();
      }
      U().toast(count ? `${U().toDigits(count)} জনের জের যুক্ত হয়েছে!` : 'জের টানার মতো ব্যালেন্স নেই');
    },

    shareMemberBill(memberId) {
      const calc = this.calculateMonth(mState.monthKey);
      const st = calc.memberStats.find((x) => x.member.id === memberId);
      if (!st) return;
      const lines = [
        `🍽️ *${mState.config.messName} (${U().formatMonthBn(calc.ym)})*`,
        `নাম: *${st.member.name}*`
      ];
      if (!calc.equalMode) lines.push(`মিল: ${fmtMeal(st.meals)} × ${U().formatMoneyVisible(calc.mealRate)} = ${U().formatMoneyVisible(st.mealCost)}`);
      if (st.commonShare > 0) lines.push(`অন্যান্য/কমন খরচ: ${U().formatMoneyVisible(st.commonShare)}`);
      if (st.specificShare > 0) lines.push(`নির্দিষ্ট/ফিস্ট খরচ: ${U().formatMoneyVisible(st.specificShare)}`);
      if (st.fixedShare > 0) lines.push(`ফিক্সড বিল/সিট: ${U().formatMoneyVisible(st.fixedShare)}`);
      if (st.loanAmt + st.fineAmt > 0) lines.push(`লোন/জরিমানা: ${U().formatMoneyVisible(round2(st.loanAmt + st.fineAmt))}`);
      lines.push(`মোট বিল: ${U().formatMoneyVisible(st.totalBill)} | জমা: ${U().formatMoneyVisible(st.deposit)}`);
      lines.push(`${st.balance >= 0 ? '✅ পাবেন: ' : '📌 দিবেন (বকেয়া): '}*${U().formatMoneyVisible(Math.abs(st.balance))}*`);
      if (mState.config.paymentNumber && st.balance < 0) lines.push(`💳 পেমেন্ট নম্বর: ${mState.config.paymentNumber}`);
      shareText(lines.join('\n'), st.member.phone);
    },

    shareFullWhatsAppReport() {
      const c = this.calculateMonth(mState.monthKey);
      const lines = [
        `🍽️ *${mState.config.messName} — চূড়ান্ত হিসাব (${U().formatMonthBn(c.ym)})*`,
        c.equalMode
          ? `সমান ভাগ মোড | মোট খরচ: ${U().formatMoneyVisible(c.totalExpense)} | ক্যাশ: ${U().formatMoneyVisible(c.cashInHand)}`
          : `মিল রেট: *${U().formatMoneyVisible(c.mealRate)}* | বাজার: ${U().formatMoneyVisible(c.totalBazar)} | কমন: ${U().formatMoneyVisible(c.totalCommonExpense)} | ক্যাশ: ${U().formatMoneyVisible(c.cashInHand)}`,
        '',
        ...c.memberStats.map((st, i) => `${U().toDigits(i + 1)}. ${st.member.name}: ${c.equalMode ? '' : 'মিল ' + fmtMeal(st.meals) + ', '}বিল ${U().formatMoneyVisible(st.totalBill)}, জমা ${U().formatMoneyVisible(st.deposit)} ➔ ${st.balance >= 0 ? 'পাবে' : 'দিবে'} *${U().formatMoneyVisible(Math.abs(st.balance))}*`)
      ];
      if (mState.config.paymentNumber) lines.push('', `💳 পেমেন্ট নম্বর: ${mState.config.paymentNumber}`);
      shareText(lines.join('\n'));
    },

    exportMessCSV() {
      const calc = this.calculateMonth(mState.monthKey);
      const rows = [
        ['সদস্য', 'মিল', 'মিল খরচ', 'কমন/অন্যান্য', 'ফিক্সড/সিট', 'মোট বিল', 'জমা', 'অবস্থা', 'টাকা'],
        ...calc.memberStats.map((st) => [st.member.name, st.meals, st.mealCost, round2(st.commonShare + st.specificShare), st.fixedShare, st.totalBill, st.deposit, st.balance >= 0 ? 'পাবে' : 'দিবে', Math.abs(st.balance)])
      ];
      U().downloadFile(`MessReport_${calc.ym}.csv`, '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv;charset=utf-8;');
      U().toast('মেস রিপোর্ট CSV ডাউনলোড হয়েছে');
    },

    openSummaryImageCard() {
      const calc = this.calculateMonth(mState.monthKey);
      const rowH = 54, canvasW = 760, canvasH = Math.max(680, 430 + calc.memberStats.length * rowH + 90);
      const canvas = document.createElement('canvas');
      canvas.width = canvasW; canvas.height = canvasH;
      const ctx = canvas.getContext('2d');
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#059669';
      const accentDark = getComputedStyle(document.documentElement).getPropertyValue('--primary-dark').trim() || '#047857';

      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, canvasW, canvasH);
      const grad = ctx.createLinearGradient(0, 0, canvasW, 195);
      grad.addColorStop(0, accent); grad.addColorStop(1, accentDark);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, canvasW, 195);

      ctx.fillStyle = '#fff'; ctx.font = 'bold 34px "Hind Siliguri", sans-serif';
      ctx.fillText(`${mState.config.messName || 'আমার মেস'} — মাসিক হিসাব`, 36, 66);
      ctx.font = '600 22px "Hind Siliguri", sans-serif';
      ctx.fillText(`মাস: ${U().formatMonthBn(calc.ym)}  •  ${calc.equalMode ? 'সমান ভাগ মোড' : 'মিল রেট: ' + U().formatMoneyVisible(calc.mealRate)}`, 36, 108);
      ctx.font = '500 18px "Hind Siliguri", sans-serif';
      ctx.fillText(`বাজার: ${U().formatMoneyVisible(calc.totalBazar)} | অন্যান্য: ${U().formatMoneyVisible(round2(calc.totalCommonExpense + calc.totalSpecificExpense))} | ক্যাশ: ${U().formatMoneyVisible(calc.cashInHand)}`, 36, 148);

      const tableY = 220, tableH = 72 + calc.memberStats.length * rowH + 20;
      ctx.fillStyle = '#fff'; ctx.fillRect(28, tableY, canvasW - 56, tableH);
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2; ctx.strokeRect(28, tableY, canvasW - 56, tableH);
      ctx.fillStyle = '#f1f5f9'; ctx.fillRect(30, tableY + 2, canvasW - 60, 52);
      ctx.fillStyle = '#334155'; ctx.font = 'bold 19px "Hind Siliguri", sans-serif';
      ctx.fillText('সদস্য', 48, tableY + 35);
      ctx.fillText(calc.equalMode ? 'কমন/বিল' : 'মিল', 245, tableY + 35);
      ctx.fillText('মোট বিল', 355, tableY + 35);
      ctx.fillText('জমা', 480, tableY + 35);
      ctx.textAlign = 'right'; ctx.fillText('চূড়ান্ত', canvasW - 46, tableY + 35); ctx.textAlign = 'left';

      calc.memberStats.forEach((st, idx) => {
        const y = tableY + 56 + idx * rowH;
        if (idx % 2 === 1) { ctx.fillStyle = '#f8fafc'; ctx.fillRect(30, y, canvasW - 60, rowH); }
        ctx.fillStyle = '#0f172a'; ctx.font = '600 19px "Hind Siliguri", sans-serif';
        ctx.fillText(st.member.name.slice(0, 14), 48, y + 34);
        ctx.fillText(calc.equalMode ? U().formatMoneyVisible(round2(st.commonShare + st.fixedShare)) : fmtMeal(st.meals), 245, y + 34);
        ctx.fillText(U().formatMoneyVisible(st.totalBill), 355, y + 34);
        ctx.fillText(U().formatMoneyVisible(st.deposit), 480, y + 34);
        ctx.textAlign = 'right'; ctx.fillStyle = st.balance >= 0 ? '#059669' : '#dc2626'; ctx.font = 'bold 19px "Hind Siliguri", sans-serif';
        ctx.fillText(`${st.balance >= 0 ? 'পাবে' : 'দিবে'} ${U().formatMoneyVisible(Math.abs(st.balance))}`, canvasW - 46, y + 34);
        ctx.textAlign = 'left';
      });

      ctx.fillStyle = '#475569'; ctx.textAlign = 'center'; ctx.font = '600 17px "Hind Siliguri", sans-serif';
      if (mState.config.paymentNumber) {
        ctx.fillText(`পেমেন্ট নম্বর: ${mState.config.paymentNumber}`, canvasW / 2, canvasH - 58);
      }
      ctx.fillStyle = '#64748b'; ctx.font = '600 16px "Hind Siliguri", sans-serif';
      ctx.fillText(`Ortho Lipi Executive Mess Pro`, canvasW / 2, canvasH - 28);

      const dataUrl = canvas.toDataURL('image/png');
      U().openModal('মেস চূড়ান্ত হিসাব (ছবি কার্ড)', `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.Mess.open('summary')">‹ ফিরুন</button>
        <img src="${dataUrl}" alt="মেস সামারি" style="width:100%;border-radius:14px;border:1px solid var(--border);margin-bottom:12px;" />
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" id="mess-png-dl" class="btn btn-primary btn-sm">${ML('ছবি সেভ (PNG)', 'Save PNG')}</button>
          <button type="button" id="mess-png-sh" class="btn btn-secondary btn-sm">${ML('শেয়ার করুন', 'Share')}</button>
        </div>
      `);
      document.getElementById('mess-png-dl').onclick = () => canvas.toBlob((blob) => { if (blob) { U().downloadFile(`MessSummary_${calc.ym}.png`, blob, 'image/png'); U().toast(ML('ছবি সেভ হয়েছে', 'Image saved')); } }, 'image/png');
      const shBtn = document.getElementById('mess-png-sh');
      if (shBtn) {
        shBtn.onclick = () => canvas.toBlob(async (blob) => {
          if (!blob) return;
          const file = new File([blob], `MessSummary_${calc.ym}.png`, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try { await navigator.share({ title: mState.config.messName || 'Ortho Lipi Mess', files: [file] }); return; } catch (_) {}
          }
          U().downloadFile(`MessSummary_${calc.ym}.png`, blob, 'image/png');
          U().toast(ML('ছবি সেভ হয়েছে—গ্রুপে শেয়ার করুন', 'Saved — share from gallery'));
        }, 'image/png');
      }
    }
  };
})();