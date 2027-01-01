/* =========================================================
   হিসাব প্রো v2.0 — State, Unified Vector Icons, Bengali Digits,
   Custom Salary Cycle, Streak, Undo Toast & Android Back Nav
   ========================================================= */
window.App = window.App || {};

(function () {
  const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const BN_MONTHS = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
  ];

  const DEFAULT_HOME_WIDGETS = [
    { id: 'balance', label: 'মোট ব্যালেন্স কার্ড', enabled: true },
    { id: 'smartInsight', label: 'স্মার্ট ইনসাইট ও নিরাপদ খরচ', enabled: true },
    { id: 'billRadar', label: 'আসন্ন বিলের কাউন্টডাউন', enabled: true },
    { id: 'wallets', label: 'ওয়ালেট সমূহ', enabled: true },
    { id: 'quickEntry', label: 'কুইক এন্ট্রি শর্টকাট', enabled: true },
    { id: 'budgetAlert', label: 'বাজেট সতর্কতা', enabled: true },
    { id: 'debtSummary', label: 'দেনা-পাওনা সারসংক্ষেপ', enabled: true },
    { id: 'recentTx', label: 'সাম্প্রতিক লেনদেন', enabled: true },
    { id: 'pendingTasks', label: 'বাকি টাস্ক সমূহ', enabled: true }
  ];

  const DEFAULT_CATEGORIES = [
    { id: 'cat_exp_food', name: 'খাবার ও বাজার', type: 'expense', icon: 'svg:food', color: '#ef4444' },
    { id: 'cat_exp_transport', name: 'যাতায়াত', type: 'expense', icon: 'svg:transport', color: '#f97316' },
    { id: 'cat_exp_rent', name: 'বাসা ভাড়া ও বিল', type: 'expense', icon: 'svg:homeRent', color: '#8b5cf6' },
    { id: 'cat_exp_shopping', name: 'কেনাকাটা', type: 'expense', icon: 'svg:shopping', color: '#ec4899' },
    { id: 'cat_exp_health', name: 'চিকিৎসা', type: 'expense', icon: 'svg:health', color: '#14b8a6' },
    { id: 'cat_exp_edu', name: 'পড়াশোনা', type: 'expense', icon: 'svg:edu', color: '#3b82f6' },
    { id: 'cat_exp_mobile', name: 'মোবাইল ও ইন্টারনেট', type: 'expense', icon: 'svg:mobile', color: '#06b6d4' },
    { id: 'cat_exp_other', name: 'অন্যান্য ব্যয়', type: 'expense', icon: 'svg:other', color: '#64748b' },
    { id: 'cat_inc_salary', name: 'বেতন / টিউশনি', type: 'income', icon: 'svg:salary', color: '#10b981' },
    { id: 'cat_inc_business', name: 'ব্যবসা', type: 'income', icon: 'svg:business', color: '#059669' },
    { id: 'cat_inc_family', name: 'পরিবার থেকে প্রাপ্ত', type: 'income', icon: 'svg:family', color: '#0ea5e9' },
    { id: 'cat_inc_bonus', name: 'বোনাস / উপহার', type: 'income', icon: 'svg:bonus', color: '#eab308' },
    { id: 'cat_inc_other', name: 'অন্যান্য আয়', type: 'income', icon: 'svg:wallet', color: '#22c55e' }
  ];

  /* একরকম প্রিমিয়াম মিনিমাল SVG আইকন প্যাক (১০০% অফলাইন) */
  const SVG_PATHS = {
    home: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    chart: '<path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="7" rx="1"/><rect x="13" y="6" width="3" height="11" rx="1"/><rect x="19" y="13" width="2" height="4" rx="1"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.09a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>',
    food: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>',
    transport: '<rect x="3" y="6" width="18" height="11" rx="2"/><path d="M3 11h18"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/>',
    homeRent: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    shopping: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    health: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    edu: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    mobile: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    other: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>',
    salary: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    business: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    family: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    bonus: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/>',
    wallet: '<path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 14h.01"/><path d="M2 10V6a2 2 0 0 1 2-2h14"/>',
    bank: '<polygon points="12 2 2 7 22 7 12 2"/><line x1="4" y1="10" x2="4" y2="18"/><line x1="10" y1="10" x2="10" y2="18"/><line x1="14" y1="10" x2="14" y2="18"/><line x1="20" y1="10" x2="20" y2="18"/><line x1="2" y1="21" x2="22" y2="21"/>',
    budget: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    savings: '<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/>',
    debt: '<path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',
    note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    task: '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    repeat: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
    split: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    bazar: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8.01" y2="11"/><line x1="12" y1="11" x2="12.01" y2="11"/><line x1="16" y1="11" x2="16.01" y2="11"/><line x1="8" y1="15" x2="8.01" y2="15"/><line x1="12" y1="15" x2="12.01" y2="15"/><line x1="16" y1="15" x2="16.01" y2="15"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    sync: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    flame: '<path d="M12 2c.5 4-3 6-3 10a5 5 0 0 0 10 0c0-3-2-5-2-8-1.5 1.5-2 2.5-2 2.5S14 4 12 2z"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    transfer: '<polyline points="17 1 21 5 17 9"/><line x1="3" y1="5" x2="21" y2="5"/><polyline points="7 23 3 19 7 15"/><line x1="21" y1="19" x2="3" y2="19"/>',
    folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
    sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'
  };

  App.Icons = {};
  Object.keys(SVG_PATHS).forEach((key) => {
    App.Icons[key] = `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SVG_PATHS[key]}</svg>`;
  });

  App.Icons.render = function (iconVal, cls = 'ui-svg') {
    if (!iconVal) return App.Icons.other;
    const str = String(iconVal);
    if (str.startsWith('svg:')) {
      const k = str.slice(4);
      if (SVG_PATHS[k]) {
        return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SVG_PATHS[k]}</svg>`;
      }
    }
    if (SVG_PATHS[str]) {
      return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SVG_PATHS[str]}</svg>`;
    }
    return `<span>${App.Utils.escapeHtml(str)}</span>`;
  };

  /* Modal Back-Button History Tracker */
  let modalHistoryPushed = false;
  let pendingHistoryBack = false;

  /* Our own history.back() from closeModal() must not close a modal opened right after it */
  window.addEventListener('popstate', (e) => {
    if (!pendingHistoryBack) return;
    pendingHistoryBack = false;
    e.stopImmediatePropagation();
    const overlay = document.getElementById('modal-overlay');
    if (overlay && !overlay.classList.contains('hidden')) {
      try {
        history.pushState({ hisabModal: true }, '');
        modalHistoryPushed = true;
      } catch (_) {}
    }
  }, true);

  window.addEventListener('popstate', () => {
    const pinLocked = !document.getElementById('pin-lock-screen')?.classList.contains('hidden');
    const messLocked = Boolean(App.Mess && typeof App.Mess._getState === 'function' && App.Mess._getState().guestLock);
    if (pinLocked || messLocked) {
      if (messLocked) {
        try { history.pushState({ hisabModal: true }, ''); modalHistoryPushed = true; } catch (_) {}
        if (!document.getElementById('mess-guest-unlock-form') && App.Mess && typeof App.Mess.promptGuestUnlock === 'function') {
          App.Mess.promptGuestUnlock();
        }
      }
      return;
    }
    const overlay = document.getElementById('modal-overlay');
    if (overlay && !overlay.classList.contains('hidden')) {
      modalHistoryPushed = false;
      overlay.classList.add('hidden');
      document.getElementById('modal-body').innerHTML = '';
    }
  });

  /* Helper Utilities */
  App.Utils = {
    uid(prefix = 'id') {
      return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    },

    escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    safeNum(val) {
      const n = Number(val);
      return Number.isFinite(n) ? n : 0;
    },

    haptic(ms = 12) {
      try {
        if (App.State && App.State.settings && App.State.settings.hapticEnabled && navigator.vibrate) {
          navigator.vibrate(ms);
        }
      } catch (_) {}
    },

    toDigits(str) {
      const s = String(str ?? '');
      if (App.State && App.State.settings && App.State.settings.bnDigits) {
        return s.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
      }
      return s;
    },

    normalizeDigits(str) {
      const bn = '০১২৩৪৫৬৭৮৯';
      return String(str || '').replace(/[০-৯]/g, (ch) => String(bn.indexOf(ch)));
    },

    formatMoney(amount, forceShow = false) {
      const st = (App.State && App.State.settings) || {};
      const sym = st.currencySymbol || '৳';
      if (!forceShow && st.privacyMode) {
        return `${sym} •••••`;
      }
      const rawNum = this.safeNum(amount);
      const num = Math.abs(rawNum) < 0.005 ? 0 : Math.round(rawNum * 100) / 100;
      const sign = num < 0 ? '-' : '';
      const abs = Math.abs(num);
      const locale = st.numberFormat === 'intl' ? 'en-US' : 'en-IN';
      const formatted = abs.toLocaleString(locale, {
        minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2
      });
      return this.toDigits(`${sign}${sym} ${formatted}`);
    },

    formatMoneyVisible(amount) {
      return this.formatMoney(amount, true);
    },

    todayISO() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    },

    offsetDateISO(daysOffset) {
      const d = new Date();
      d.setDate(d.getDate() + daysOffset);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    },

    currentMonthKey() {
      const today = this.todayISO();
      const startDay = Math.max(1, Math.min(28, Number(App.State.settings.monthStartDay || 1)));
      const [y, m, d] = today.split('-').map(Number);
      if (d < startDay) {
        const prev = new Date(y, m - 2, 1);
        return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
      }
      return `${y}-${String(m).padStart(2, '0')}`;
    },

    formatDateBn(isoDate) {
      if (!isoDate) return '';
      const parts = String(isoDate).slice(0, 10).split('-');
      if (parts.length !== 3) return isoDate;
      const isEn = Boolean((App.State && App.State.settings && App.State.settings.appLang === 'en') || document.documentElement.getAttribute('lang') === 'en');
      const enMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const mIdx = parseInt(parts[1], 10) - 1;
      const monthName = isEn ? (enMonths[mIdx] || parts[1]) : (BN_MONTHS[mIdx] || parts[1]);
      return isEn
        ? `${parseInt(parts[2], 10)} ${monthName}, ${parts[0]}`
        : this.toDigits(`${parseInt(parts[2], 10)} ${monthName}, ${parts[0]}`);
    },

    formatRelativeDayBn(isoDate) {
      const isEn = Boolean((App.State && App.State.settings && App.State.settings.appLang === 'en') || document.documentElement.getAttribute('lang') === 'en');
      const today = this.todayISO();
      const yesterday = this.offsetDateISO(-1);
      if (isoDate === today) return isEn ? 'Today' : 'আজ';
      if (isoDate === yesterday) return isEn ? 'Yesterday' : 'গতকাল';
      return this.formatDateBn(isoDate);
    },

    formatMonthBn(ym) {
      if (!ym) return '';
      const [y, m] = ym.split('-');
      const isEn = Boolean((App.State && App.State.settings && App.State.settings.appLang === 'en') || document.documentElement.getAttribute('lang') === 'en');
      const enMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const mIdx = parseInt(m, 10) - 1;
      const monthName = isEn ? (enMonths[mIdx] || m) : (BN_MONTHS[mIdx] || m);
      return isEn ? `${monthName} ${y}` : this.toDigits(`${monthName} ${y}`);
    },

    BN_MONTHS,

    toast(msg, undoCallback = null) {
      const box = document.getElementById('toast-container');
      if (!box) return;
      const el = document.createElement('div');
      el.className = 'toast';
      const span = document.createElement('span');
      span.textContent = msg;
      el.appendChild(span);

      let duration = 2600;
      if (typeof undoCallback === 'function') {
        duration = 5200;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'toast-undo-btn';
        btn.textContent = 'ফিরিয়ে আনুন';
        btn.onclick = async () => {
          btn.disabled = true;
          el.remove();
          await undoCallback();
        };
        el.appendChild(btn);
      }

      box.appendChild(el);
      setTimeout(() => el.remove(), duration);
    },

    openModal(title, htmlContent) {
      const overlay = document.getElementById('modal-overlay');
      const wasHidden = overlay.classList.contains('hidden');
      if (wasHidden && document.activeElement && typeof document.activeElement.focus === 'function') {
        this._lastFocusEl = document.activeElement;
      }
      document.getElementById('modal-title').textContent = title;
      const bodyEl = document.getElementById('modal-body');
      bodyEl.innerHTML = htmlContent;
      overlay.classList.remove('hidden');
      bodyEl.scrollTop = 0;

      /* Smooth focus ergonomics without jarring WebView jump */
      requestAnimationFrame(() => {
        try {
          const af = bodyEl.querySelector('[autofocus]');
          if (af && typeof af.focus === 'function') af.focus({ preventScroll: true });
        } catch (_) {}
      });

      if (wasHidden && !modalHistoryPushed && !pendingHistoryBack) {
        try {
          history.pushState({ hisabModal: true }, '');
          modalHistoryPushed = true;
        } catch (_) {}
      }
    },

    closeModal() {
      const overlay = document.getElementById('modal-overlay');
      if (!overlay || overlay.classList.contains('hidden')) return;
      overlay.classList.add('hidden');
      document.getElementById('modal-body').innerHTML = '';

      if (this._lastFocusEl && document.body.contains(this._lastFocusEl)) {
        const prev = this._lastFocusEl;
        this._lastFocusEl = null;
        try { prev.focus({ preventScroll: true }); } catch (_) {}
      } else {
        this._lastFocusEl = null;
      }

      if (modalHistoryPushed) {
        modalHistoryPushed = false;
        pendingHistoryBack = true;
        setTimeout(() => { pendingHistoryBack = false; }, 1000);
        try { history.back(); } catch (_) {}
      }
    },

    confirm(title, message) {
      return new Promise((resolve) => {
        const overlay = document.getElementById('confirm-overlay');
        document.getElementById('confirm-title').textContent = title;
        document.getElementById('confirm-message').textContent = message;
        overlay.classList.remove('hidden');

        const okBtn = document.getElementById('confirm-ok');
        const cancelBtn = document.getElementById('confirm-cancel');

        const cleanup = (val) => {
          overlay.classList.add('hidden');
          okBtn.onclick = null;
          cancelBtn.onclick = null;
          resolve(val);
        };
        okBtn.onclick = () => cleanup(true);
        cancelBtn.onclick = () => cleanup(false);
      });
    },

    downloadFile(filename, content, mimeType) {
      const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        a.remove();
        URL.revokeObjectURL(url);
      }, 250);
    },

    /* নিরাপদ ক্যালকুলেটর এক্সপ্রেশন ইভালুয়েটর (Zero-eval Recursive Descent Parser) */
    evalMathExpr(expr) {
      const cleaned = this.normalizeDigits(expr).replace(/×/g, '*').replace(/÷/g, '/').replace(/[^0-9+\-*/.() ]/g, '');
      if (!cleaned.trim()) return 0;
      try {
        const tokens = cleaned.match(/\d*\.\d+|\d+\.?|[+\-*/()]/g);
        if (!tokens || !tokens.length) return 0;
        let pos = 0;
        const parseExpr = () => {
          let val = parseTerm();
          while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
            const op = tokens[pos++];
            const rhs = parseTerm();
            val = op === '+' ? val + rhs : val - rhs;
          }
          return val;
        };
        const parseTerm = () => {
          let val = parseFactor();
          while (pos < tokens.length && (tokens[pos] === '*' || tokens[pos] === '/')) {
            const op = tokens[pos++];
            const rhs = parseFactor();
            if (op === '/') {
              if (rhs === 0) return NaN;
              val = val / rhs;
            } else {
              val = val * rhs;
            }
          }
          return val;
        };
        const parseFactor = () => {
          if (pos >= tokens.length) return NaN;
          if (tokens[pos] === '+') { pos++; return parseFactor(); }
          if (tokens[pos] === '-') { pos++; return -parseFactor(); }
          if (tokens[pos] === '(') {
            pos++;
            const v = parseExpr();
            if (tokens[pos] !== ')') return NaN;
            pos++;
            return v;
          }
          const n = Number(tokens[pos++]);
          return Number.isFinite(n) ? n : NaN;
        };
        const result = parseExpr();
        if (pos !== tokens.length || !Number.isFinite(result)) return 0;
        return Math.round(result * 100) / 100;
      } catch (_) {
        return 0;
      }
    }
  };

  /* Central Application State */
  App.State = {
    activeTab: 'home',
    activeAccountId: null,
    accounts: [],
    wallets: [],
    transactions: [],
    recurring: [],
    debts: [],
    budgets: [],
    savings: [],
    notes: [],
    tasks: [],
    bazarList: [],
    categories: [],
    quickTemplates: [],
    _defaultSettings() {
      return {
        theme: 'light',
        accent: 'emerald',
        fontSize: 'md',
        bnDigits: true,
        privacyMode: false,
        hapticEnabled: true,
        monthStartDay: 1,
        onboardingDone: false,
        lastBackupAt: '',
        pinEnabled: false,
        pinCode: '',
        pinRecoveryQuestion: '',
        pinRecoveryAnswer: '',
        biometricEnabled: false,
        profileName: 'ব্যবহারকারী',
        profileBio: 'আমার ব্যক্তিগত হিসাব খাতা',
        profileAvatar: '',
        profilePhoto: '',
        profilePhone: '',
        profileEmail: '',
        profileGender: '',
        profileBirthday: '',
        profileAge: '',
        profileDistrict: '',
        profileProfession: '',
        profileBlood: '',
        homeWidgets: DEFAULT_HOME_WIDGETS.map((w) => ({ ...w }))
      };
    },

    settings: {
      theme: 'light',
      accent: 'emerald',
      fontSize: 'md',
      bnDigits: true,
      privacyMode: false,
      hapticEnabled: true,
      monthStartDay: 1,
      onboardingDone: false,
      lastBackupAt: '',
      pinEnabled: false,
      pinCode: '',
      pinRecoveryQuestion: '',
      pinRecoveryAnswer: '',
      biometricEnabled: false,
      profileName: 'ব্যবহারকারী',
      profileBio: 'আমার ব্যক্তিগত হিসাব খাতা',
      profileAvatar: '',
      homeWidgets: DEFAULT_HOME_WIDGETS
    },

    async loadAll() {
      await App.DB.init();
      let accounts = await App.DB.getAll('accounts');

      if (!accounts.length) {
        await this.seedInitialData();
        accounts = await App.DB.getAll('accounts');
      }

      const [
        wallets, transactions, recurring, debts, budgets,
        savings, notes, tasks, bazarList, categories, quickTemplates, settingsRows
      ] = await Promise.all([
        App.DB.getAll('wallets'),
        App.DB.getAll('transactions'),
        App.DB.getAll('recurring'),
        App.DB.getAll('debts'),
        App.DB.getAll('budgets'),
        App.DB.getAll('savings'),
        App.DB.getAll('notes'),
        App.DB.getAll('tasks'),
        App.DB.getAll('bazarList'),
        App.DB.getAll('categories'),
        App.DB.getAll('quickTemplates'),
        App.DB.getAll('settings')
      ]);

      this.accounts = accounts;
      this.wallets = wallets;
      this.transactions = transactions.sort((a, b) => (String(b.date || '') + String(b.createdAt || '')).localeCompare(String(a.date || '') + String(a.createdAt || '')));
      this.recurring = recurring;
      this.debts = debts;
      this.budgets = budgets;
      this.savings = savings;
      this.notes = notes.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
      this.tasks = tasks;
      this.bazarList = bazarList;
      this.categories = categories.length ? categories : DEFAULT_CATEGORIES;
      this.quickTemplates = quickTemplates;

      /* Reset in-memory settings cleanly on every loadAll so switching accounts NEVER leaks old profile/PIN */
      this.settings = this._defaultSettings();
      settingsRows.forEach((row) => {
        this.settings[row.key] = row.value;
      });

      /* নতুন হোম উইজেট পুরনো সেটিংসে মার্জ করা */
      if (!Array.isArray(this.settings.homeWidgets) || !this.settings.homeWidgets.length) {
        this.settings.homeWidgets = DEFAULT_HOME_WIDGETS.map((w) => ({ ...w }));
      } else {
        const existingIds = new Set(this.settings.homeWidgets.map((w) => w.id));
        DEFAULT_HOME_WIDGETS.forEach((dw) => {
          if (!existingIds.has(dw.id)) {
            this.settings.homeWidgets.splice(1, 0, { ...dw });
          }
        });
      }

      /* পুরনো ইউজারদের জন্য অনবোর্ডিং স্কিপ করা যদি আগে থেকেই ট্রানজেকশন থাকে */
      if (!this.settings.onboardingDone && this.transactions.length > 0) {
        this.settings.onboardingDone = true;
      }

      const savedAcc = this.settings.activeAccountId;
      this.activeAccountId = accounts.some((a) => a.id === savedAcc) ? savedAcc : accounts[0].id;
    },

    async saveSetting(key, value) {
      this.settings[key] = value;
      await App.DB.put('settings', { key, value });
    },

    async seedInitialData() {
      const defaultAcc = {
        id: 'acc_personal',
        name: 'ব্যক্তিগত হিসাব',
        description: 'দৈনন্দিন আয় ও ব্যয়',
        createdAt: new Date().toISOString()
      };
      await App.DB.put('accounts', defaultAcc);

      const defaultWallets = [
        { id: 'wal_cash', accountId: 'acc_personal', name: 'নগদ টাকা', icon: 'svg:wallet', initialBalance: 0 },
        { id: 'wal_bkash', accountId: 'acc_personal', name: 'বিকাশ', icon: 'svg:mobile', initialBalance: 0 },
        { id: 'wal_nagad', accountId: 'acc_personal', name: 'নগদ', icon: 'svg:bolt', initialBalance: 0 },
        { id: 'wal_bank', accountId: 'acc_personal', name: 'ব্যাংক', icon: 'svg:bank', initialBalance: 0 }
      ];
      for (const w of defaultWallets) await App.DB.put('wallets', w);
      for (const c of DEFAULT_CATEGORIES) await App.DB.put('categories', c);

      const defaultQuick = [
        { id: 'qt_1', title: 'চা ও নাস্তা', type: 'expense', amount: 50, categoryId: 'cat_exp_food', walletId: 'wal_cash' },
        { id: 'qt_2', title: 'রিকশা / বাস ভাড়া', type: 'expense', amount: 40, categoryId: 'cat_exp_transport', walletId: 'wal_cash' },
        { id: 'qt_3', title: 'মোবাইল রিচার্জ', type: 'expense', amount: 100, categoryId: 'cat_exp_mobile', walletId: 'wal_bkash' }
      ];
      for (const q of defaultQuick) await App.DB.put('quickTemplates', q);

      await App.DB.put('settings', { key: 'activeAccountId', value: 'acc_personal' });
      await App.DB.put('settings', { key: 'homeWidgets', value: DEFAULT_HOME_WIDGETS });
      await App.DB.put('settings', { key: 'onboardingDone', value: false });
    },

    /* Custom Salary Cycle Range (e.g. 5th to next month's 4th) */
    getCycleRange(monthKey) {
      const [y, m] = String(monthKey).split('-').map(Number);
      const startDay = Math.max(1, Math.min(28, Number(this.settings.monthStartDay || 1)));
      const startObj = new Date(y, m - 1, startDay);
      let endObj;
      if (startDay === 1) {
        endObj = new Date(y, m, 0);
      } else {
        endObj = new Date(y, m, startDay - 1);
      }
      const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return { start: fmt(startObj), end: fmt(endObj), startObj, endObj };
    },

    getAccountWallets() {
      return this.wallets.filter((w) => w.accountId === this.activeAccountId);
    },

    getAccountTransactions() {
      return this.transactions.filter((t) => t.accountId === this.activeAccountId);
    },

    getMonthTransactions(monthKey) {
      const { start, end } = this.getCycleRange(monthKey);
      return this.getAccountTransactions().filter((t) => t.date >= start && t.date <= end);
    },

    getWalletBalance(walletId) {
      const w = this.wallets.find((item) => item.id === walletId);
      if (!w) return 0;
      let bal = App.Utils.safeNum(w.initialBalance);
      this.transactions.forEach((t) => {
        if (t.accountId !== w.accountId) return;
        const amt = App.Utils.safeNum(t.amount);
        if (t.type === 'income' && t.walletId === walletId) bal += amt;
        else if (t.type === 'expense' && t.walletId === walletId) bal -= amt;
        else if (t.type === 'transfer') {
          if (t.walletId === walletId) bal -= amt;
          if (t.toWalletId === walletId) bal += amt;
        }
      });
      return Math.round(bal * 100) / 100;
    },

    getTotalBalance() {
      const total = this.getAccountWallets().reduce((sum, w) => sum + this.getWalletBalance(w.id), 0);
      return Math.round(total * 100) / 100;
    },

    getMonthSummary(monthKey) {
      const list = this.getMonthTransactions(monthKey);
      let income = 0;
      let expense = 0;
      list.forEach((t) => {
        if (t.type === 'income') income += App.Utils.safeNum(t.amount);
        if (t.type === 'expense') expense += App.Utils.safeNum(t.amount);
      });
      income = Math.round(income * 100) / 100;
      expense = Math.round(expense * 100) / 100;
      return { income, expense, net: Math.round((income - expense) * 100) / 100, count: list.length };
    },

    getLoggingStreak() {
      const dates = new Set(this.getAccountTransactions().map((t) => t.date));
      if (!dates.size) return 0;
      let streak = 0;
      let offset = dates.has(App.Utils.todayISO()) ? 0 : -1;
      while (dates.has(App.Utils.offsetDateISO(offset))) {
        streak++;
        offset--;
        if (streak > 999) break;
      }
      return streak;
    },

    getCategory(catId) {
      return this.categories.find((c) => c.id === catId) || {
        id: 'other',
        name: 'সাধারণ',
        icon: 'svg:other',
        color: '#64748b'
      };
    },

    getWallet(walletId) {
      return this.wallets.find((w) => w.id === walletId) || { name: 'অজানা ওয়ালেট', icon: 'svg:wallet' };
    }
  };
})();




/* =========================================================
   Smart Share Sheet Fix (WebView / Acode / APK Safe)
   ========================================================= */
(function () {
  const _origWindowOpen = window.open ? window.open.bind(window) : null;

  async function copySafe(text, textareaEl) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    try {
      if (textareaEl) {
        textareaEl.focus();
        textareaEl.select();
        textareaEl.setSelectionRange(0, text.length);
        return document.execCommand('copy');
      }
    } catch (_) {}
    return false;
  }

  function ensureShareOverlay() {
    let el = document.getElementById('hisab-share-overlay');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'hisab-share-overlay';
    el.className = 'confirm-overlay hidden';
    el.style.zIndex = '140';
    el.innerHTML = `
      <div class="confirm-box" style="max-width:400px;width:100%;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h4 class="confirm-title" style="margin:0;">মেসেজ শেয়ার করুন</h4>
          <button type="button" id="hisab-share-close" class="modal-close" aria-label="বন্ধ করুন">✕</button>
        </div>
        <p id="hisab-share-phone-info" class="setting-sub" style="margin-bottom:8px;"></p>
        <textarea id="hisab-share-text" class="form-control" style="min-height:145px;font-size:0.88rem;margin-bottom:12px;"></textarea>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
          <button type="button" id="hisab-share-copy" class="btn btn-primary btn-sm">মেসেজ কপি করুন</button>
          <button type="button" id="hisab-share-native" class="btn btn-secondary btn-sm">অ্যাপে শেয়ার</button>
        </div>
        <button type="button" id="hisab-share-wa" class="btn btn-secondary btn-sm btn-block">সরাসরি হোয়াটসঅ্যাপে খুলুন</button>
      </div>
    `;
    document.body.appendChild(el);

    el.addEventListener('click', (e) => {
      if (e.target.id === 'hisab-share-overlay' || e.target.id === 'hisab-share-close') {
        el.classList.add('hidden');
      }
    });
    return el;
  }

  App.Utils.openShareBox = function (text, phone = '') {
    const overlay = ensureShareOverlay();
    const ta = document.getElementById('hisab-share-text');
    const phoneInfo = document.getElementById('hisab-share-phone-info');
    const copyBtn = document.getElementById('hisab-share-copy');
    const nativeBtn = document.getElementById('hisab-share-native');
    const waBtn = document.getElementById('hisab-share-wa');

    const cleanPhone = String(phone || '').replace(/[^\d]/g, '');
    ta.value = String(text || '');
    phoneInfo.textContent = cleanPhone
      ? `প্রাপক নম্বর: +${cleanPhone} (চাইলে লেখা এডিট করে কপি বা শেয়ার করুন)`
      : 'চাইলে লেখা এডিট করে কপি বা যেকোনো অ্যাপে শেয়ার করুন:';

    overlay.classList.remove('hidden');

    copyBtn.onclick = async () => {
      const ok = await copySafe(ta.value, ta);
      App.Utils.haptic(12);
      App.Utils.toast(ok ? 'মেসেজ কপি হয়েছে! এবার হোয়াটসঅ্যাপে পেস্ট করুন' : 'লেখাটি সিলেক্ট করে কপি করুন');
      if (ok) overlay.classList.add('hidden');
    };

    nativeBtn.onclick = async () => {
      if (navigator.share) {
        try {
          await navigator.share({ text: ta.value });
          overlay.classList.add('hidden');
          return;
        } catch (_) {}
      }
      const ok = await copySafe(ta.value, ta);
      App.Utils.toast(ok ? 'প্রিভিউ ব্রাউজারে সরাসরি শেয়ার নেই—মেসেজ কপি হয়েছে!' : 'কপি বাটনে চাপ দিন');
    };

    waBtn.onclick = () => {
      const msg = encodeURIComponent(ta.value);
      const targetUrl = cleanPhone
        ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${msg}`
        : `https://api.whatsapp.com/send?text=${msg}`;
      if (_origWindowOpen) {
        _origWindowOpen(targetUrl, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = targetUrl;
      }
    };
  };

  /* সব wa.me কল নিরাপদে স্মার্ট শেয়ার বক্সে রুট করা */
  window.open = function (url, target, features) {
    try {
      const str = String(url || '');
      if (str.startsWith('https://wa.me/')) {
        const parsed = new URL(str);
        const phone = parsed.pathname.replace(/[^\d]/g, '');
        const text = parsed.searchParams.get('text') || '';
        App.Utils.openShareBox(text, phone);
        return null;
      }
    } catch (_) {}
    return _origWindowOpen ? _origWindowOpen(url, target, features) : null;
  };

  document.addEventListener('DOMContentLoaded', () => {
    if (App.Premium) {
      App.Premium._shareText = (text) => App.Utils.openShareBox(text, '');
    }
  });
})();


