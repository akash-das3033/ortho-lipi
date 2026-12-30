/* =========================================================
   Ortho Lipi v3.0 — Phase 3: Smart Finance & Power Tools
   • Inline Math Live Preview & Quick Ops (150+45 = 195)
   • 5-Second Animated Undo Bar (Transactions & Power Tools)
   • bKash / Nagad / Rocket / Upay Cash-Out Charge Auto-Calc
   • Offline Keyword Learning Engine (Note -> Category & Wallet)
   • Duplicate & Typo Amount Safety Guard
   • Multi-Category Split Transaction & Quick #Hashtag Chips
   • Combined Deep Search & Saved Filters
   • Spending Heatmap Calendar (5-Level Intensity + Day Drill-Down)
   • Digital Envelopes with Automatic Monthly Rollover
   • Net Worth & Asset Tracker (Gold ভরি/আনা + SVG Trend Chart)
   • 24-Hour "Impulse Buy" Wishlist with Savings Counter
   • Subscription & Pack Renewal Tracker (+ Bell Alerts)
   • Multi-Currency Converter & Inline FX Entry (USD/EUR/SAR/AED/GBP/INR)
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;
  const IC = () => App.Icons;

  function isEn() {
    return Boolean(S() && S().settings && S().settings.appLang === 'en');
  }
  function L(bn, en) {
    return isEn() ? en : bn;
  }

  /* Local Crisp SVG Icons (Zero Emojis) */
  const I = {
    envelope: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    networth: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    hourglass: '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
    repeat: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    split: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    chevLeft: '<polyline points="15 18 9 12 15 6"/>',
    chevRight: '<polyline points="9 18 15 12 9 6"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    refresh: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
    coins: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/>',
    percent: '<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'
  };

  function svg(name) {
    return `<svg class="v30-sf-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name] || I.coins}</svg>`;
  }

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function getSettingArr(key) {
    const val = S() && S().settings ? S().settings[key] : null;
    return Array.isArray(val) ? val : [];
  }

  function getSettingObj(key, fallback = {}) {
    const val = S() && S().settings ? S().settings[key] : null;
    return (val && typeof val === 'object' && !Array.isArray(val)) ? val : fallback;
  }

  function addDaysISO(iso, days) {
    const d = new Date((iso || U().todayISO()) + 'T00:00:00');
    d.setDate(d.getDate() + Number(days || 0));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function diffDaysFromToday(iso) {
    const a = new Date(U().todayISO() + 'T00:00:00').getTime();
    const b = new Date((iso || U().todayISO()) + 'T00:00:00').getTime();
    return Math.round((b - a) / 86400000);
  }

  function shiftMonthKey(ym, delta) {
    const [y, m] = String(ym || U().currentMonthKey()).split('-').map(Number);
    const d = new Date(y, (m - 1) + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function compactMoney(n) {
    const v = Math.abs(Number(n) || 0);
    if (v >= 100000) return `${(v / 100000).toFixed(1)}L`;
    if (v >= 1000) return `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k`;
    return String(Math.round(v));
  }

  /* =========================================================
     1. 5-SECOND ANIMATED UNDO BAR UPGRADE
     ========================================================= */
  function installUndoCountdownBar() {
    if (!App.Utils || typeof App.Utils.toast !== 'function' || App.Utils._v30UndoWrapped) return;
    App.Utils._v30UndoWrapped = true;
    const origToast = App.Utils.toast.bind(App.Utils);

    App.Utils.toast = function (msg, undoCallback = null) {
      origToast(msg, undoCallback);
      if (typeof undoCallback !== 'function') return;
      const box = document.getElementById('toast-container');
      const last = box && box.lastElementChild;
      if (last && !last.querySelector('.v30-undo-progress')) {
        last.classList.add('v30-undo-toast');
        const bar = document.createElement('div');
        bar.className = 'v30-undo-progress';
        last.appendChild(bar);
      }
    };
  }

  /* =========================================================
     2. MULTI-CURRENCY ENGINE (BDT <-> USD/EUR/GBP/SAR/AED/INR/MYR/SGD)
     ========================================================= */
  const DEFAULT_FX_RATES = {
    BDT: 1,
    USD: 122,
    EUR: 132,
    GBP: 155,
    SAR: 32.5,
    AED: 33.2,
    INR: 1.44,
    MYR: 27.5,
    SGD: 91
  };
  const CURRENCY_LABELS = {
    BDT: '৳ BDT',
    USD: '$ USD',
    EUR: '€ EUR',
    GBP: '£ GBP',
    SAR: 'SAR',
    AED: 'AED',
    INR: '₹ INR',
    MYR: 'RM MYR',
    SGD: 'S$ SGD'
  };

  function getFxRates() {
    return { ...DEFAULT_FX_RATES, ...getSettingObj('v30FxRates', {}) };
  }

  async function refreshOnlineFxRates() {
    if (!navigator.onLine) {
      U().toast(L('অফলাইন — সেভ করা রেট ব্যবহার হচ্ছে', 'Offline — using saved rates'));
      return false;
    }
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/BDT');
      if (!res.ok) throw new Error('FX_ERR');
      const data = await res.json();
      if (!data || !data.rates) throw new Error('FX_ERR');
      const next = { ...getFxRates(), BDT: 1 };
      Object.keys(DEFAULT_FX_RATES).forEach((code) => {
        if (code !== 'BDT' && data.rates[code] > 0) {
          next[code] = round2(1 / data.rates[code]);
        }
      });
      await S().saveSetting('v30FxRates', next);
      await S().saveSetting('v30FxUpdatedAt', new Date().toISOString());
      U().toast(L('লাইভ এক্সচেঞ্জ রেট আপডেট হয়েছে', 'Exchange rates updated'));
      return true;
    } catch (_) {
      U().toast(L('অনলাইন রেট আনা যায়নি—ম্যানুয়ালি এডিট করতে পারবেন', 'Could not refresh rates — you can edit manually'));
      return false;
    }
  }

  /* =========================================================
     3. OFFLINE KEYWORD LEARNING ENGINE
     ========================================================= */
  const BD_SMART_KEYWORDS = [
    { keys: ['রিকশা', 'rickshaw', 'বাস', 'bus', 'সিএনজি', 'cng', 'উবার', 'uber', 'পাঠাও', 'pathao', 'ভাড়া', 'ট্রেন', 'train', 'অটো'], cat: 'cat_exp_transport' },
    { keys: ['চা', 'নাস্তা', 'ভাত', 'বিরিয়ানি', 'খাবার', 'হোটেল', 'বাজার', 'সবজি', 'মাছ', 'মাংস', 'ডিম', 'কলা', 'দুধ', 'ওটস', 'ছোলা', 'coffee', 'food', 'lunch', 'dinner', 'snacks'], cat: 'cat_exp_food' },
    { keys: ['বই', 'খাতা', 'কলম', 'প্রিন্ট', 'ফটোকপি', 'কোচিং', 'টিউশন', 'কলেজ', 'ভার্সিটি', 'ফর্ম', 'exam', 'book', 'pen', 'course'], cat: 'cat_exp_edu' },
    { keys: ['ওয়াইফাই', 'wifi', 'নেট', 'এমবি', 'রিচার্জ', 'gp', 'robi', 'banglalink', 'teletalk', 'sim', 'mobile', 'data', 'প্যাক'], cat: 'cat_exp_mobile' },
    { keys: ['ওষুধ', 'ডাক্তার', 'ফার্মেসি', 'মেডিসিন', 'হাসপাতাল', 'টেস্ট', 'doctor', 'medicine', 'pharmacy'], cat: 'cat_exp_health' },
    { keys: ['বাসা', 'মেস', 'বিদ্যুৎ', 'কারেন্ট', 'গ্যাস', 'পানি', 'বিল', 'rent', 'bill', 'electricity', 'gas'], cat: 'cat_exp_rent' },
    { keys: ['শার্ট', 'প্যান্ট', 'জুতা', 'জামা', 'কেনাকাটা', 'দারাজ', 'daraz', 'shopping', 'dress', 'shoe'], cat: 'cat_exp_shopping' },
    { keys: ['বেতন', 'টিউশনি', 'salary', 'tuition', 'পেমেন্ট', 'ফ্রিল্যান্স', 'freelance'], cat: 'cat_inc_salary' },
    { keys: ['বোনাস', 'উপহার', 'সালামি', 'gift', 'bonus'], cat: 'cat_inc_bonus' },
    { keys: ['আব্বু', 'আম্মু', 'বাবা', 'মা', 'বাড়ি', 'family', 'home'], cat: 'cat_inc_family' }
  ];

  function tokenizeNote(note) {
    return String(note || '')
      .toLowerCase()
      .replace(/#[a-zA-Z0-9_\u0980-\u09FF]+/g, ' ')
      .replace(/[^\w\u0980-\u09FF\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2)
      .slice(0, 6);
  }

  async function learnFromSavedTx(txObj) {
    if (!txObj || txObj.type === 'transfer' || !txObj.note || !txObj.categoryId) return;
    const words = tokenizeNote(txObj.note);
    if (!words.length) return;
    const map = { ...getSettingObj('v30KeywordMap', {}) };
    words.forEach((w) => {
      const prev = map[w];
      const count = (prev && prev.categoryId === txObj.categoryId) ? (Number(prev.count || 1) + 1) : 1;
      map[w] = {
        categoryId: txObj.categoryId,
        walletId: txObj.walletId || '',
        type: txObj.type,
        count,
        at: Date.now()
      };
    });
    /* Keep compact (max 180 most recent learned keywords) */
    const keys = Object.keys(map);
    if (keys.length > 180) {
      keys.sort((a, b) => Number(map[b].at || 0) - Number(map[a].at || 0));
      const trimmed = {};
      keys.slice(0, 180).forEach((k) => { trimmed[k] = map[k]; });
      await S().saveSetting('v30KeywordMap', trimmed);
    } else {
      await S().saveSetting('v30KeywordMap', map);
    }
  }

  function predictFromKeyword(note, type) {
    const words = tokenizeNote(note);
    if (!words.length) return null;
    const learned = getSettingObj('v30KeywordMap', {});
    let best = null;
    words.forEach((w) => {
      const hit = learned[w];
      if (hit && hit.type === type) {
        if (!best || Number(hit.count || 0) > Number(best.count || 0)) best = hit;
      }
    });
    if (best) return { categoryId: best.categoryId, walletId: best.walletId, source: 'learned' };

    const lower = String(note || '').toLowerCase();
    for (const rule of BD_SMART_KEYWORDS) {
      if (rule.keys.some((k) => lower.includes(k))) {
        const exists = (S().categories || []).some((c) => c.id === rule.cat && c.type === type);
        if (exists) return { categoryId: rule.cat, walletId: '', source: 'dict' };
      }
    }
    return null;
  }

  /* =========================================================
     4. MFS CASH-OUT CHARGE PRESETS (Bangladesh)
     ========================================================= */
  const MFS_PRESETS = [
    { id: 'bkash_app', label: 'bKash App (1.85%)', rate: 0.0185, match: ['bkash', 'বিকাশ'] },
    { id: 'bkash_priyo', label: 'bKash Priyo (1.49%)', rate: 0.0149, match: ['bkash', 'বিকাশ'] },
    { id: 'nagad_app', label: 'Nagad App (1.15%)', rate: 0.0115, match: ['nagad', 'নগদ'] },
    { id: 'nagad_ussd', label: 'Nagad USSD (1.50%)', rate: 0.015, match: ['nagad', 'নগদ'] },
    { id: 'rocket', label: 'Rocket (1.67%)', rate: 0.0167, match: ['rocket', 'রকেট'] },
    { id: 'upay', label: 'Upay (1.40%)', rate: 0.014, match: ['upay', 'উপায়'] }
  ];

  function detectMfsPreset(walletId, walletName, note) {
    const wId = String(walletId || '').toLowerCase();
    const wName = String(walletName || '').trim().toLowerCase();
    const nTxt = String(note || '').trim().toLowerCase();

    if (wId === 'wal_bkash' || wName.includes('bkash') || wName.includes('বিকাশ')) return 'bkash_app';
    if (wId === 'wal_nagad' || wName.includes('nagad') || wName === 'নগদ' || (wName.includes('নগদ') && !wName.includes('টাকা'))) return 'nagad_app';
    if (wName.includes('rocket') || wName.includes('রকেট')) return 'rocket';
    if (wName.includes('upay') || wName.includes('উপায়')) return 'upay';

    /* Check Note only for explicit MFS keywords (never match 'নগদ টাকা') */
    if (nTxt.includes('bkash') || nTxt.includes('বিকাশ')) return 'bkash_app';
    if (nTxt.includes('nagad') || (nTxt.includes('নগদ') && !nTxt.includes('নগদ টাকা') && (nTxt.includes('ক্যাশ') || nTxt.includes('আউট') || nTxt.includes('চার্জ') || nTxt.includes('সেন্ড')))) return 'nagad_app';
    if (nTxt.includes('rocket') || nTxt.includes('রকেট')) return 'rocket';
    if (nTxt.includes('upay') || nTxt.includes('উপায়')) return 'upay';
    return '';
  }

  /* =========================================================
     5. ENHANCED TRANSACTION FORM POWER-UPS
     (Inline Math, FX, MFS Cash-Out, Keyword Learning, Tags, Split, Duplicate/Typo Guard)
     ========================================================= */
  function enhanceTransactionModal(txId) {
    const form = document.getElementById('tx-form');
    const amtInp = document.getElementById('tx-amount');
    const noteInp = document.getElementById('tx-note');
    const catSel = document.getElementById('tx-category');
    const walSel = document.getElementById('tx-wallet');
    const typeInp = document.getElementById('tx-type');
    if (!form || !amtInp || !noteInp || !walSel || !typeInp) return;

    const isEdit = Boolean(txId);
    const fxRates = getFxRates();
    let selectedCur = 'BDT';
    let mfsEnabled = false;
    let mfsPresetId = '';
    let mfsMode = 'separate'; // 'separate' | 'include'
    let splitMode = false;
    let splitRows = [];
    let manualCatPick = isEdit;
    let manualWalPick = isEdit;

    /* A. Inline Math Quick Ops + Live Preview + Currency Selector */
    const amtGroup = amtInp.closest('.form-group');
    if (amtGroup && !document.getElementById('v30-tx-math-bar')) {
      const bar = document.createElement('div');
      bar.id = 'v30-tx-math-bar';
      bar.className = 'v30-tx-math-bar no-translate';
      bar.innerHTML = `
        <div class="v30-math-ops">
          <button type="button" class="v30-op-btn" data-op="+">+</button>
          <button type="button" class="v30-op-btn" data-op="-">−</button>
          <button type="button" class="v30-op-btn" data-op="*">×</button>
          <button type="button" class="v30-op-btn" data-op="/">÷</button>
        </div>
        <span id="v30-math-live" class="v30-math-preview"></span>
        <select id="v30-tx-cur" class="v30-cur-select" aria-label="${L('মুদ্রা', 'Currency')}">
          ${Object.keys(CURRENCY_LABELS).map((c) => `<option value="${c}">${CURRENCY_LABELS[c]}</option>`).join('')}
        </select>
      `;
      const fxNote = document.createElement('div');
      fxNote.id = 'v30-fx-live-note';
      fxNote.className = 'v30-fx-note hidden';
      amtInp.insertAdjacentElement('afterend', bar);
      bar.insertAdjacentElement('afterend', fxNote);

      bar.querySelectorAll('[data-op]').forEach((btn) => {
        btn.onclick = () => {
          const op = btn.getAttribute('data-op');
          amtInp.value = `${amtInp.value}${op}`;
          amtInp.focus();
          updateAmountPreviews();
        };
      });

      document.getElementById('v30-tx-cur').onchange = (e) => {
        selectedCur = e.target.value || 'BDT';
        updateAmountPreviews();
      };
    }

    /* B. Quick #Hashtag Chips directly under Note input */
    const noteGroup = noteInp.closest('.form-group');
    if (noteGroup && !document.getElementById('v30-tag-chips')) {
      const usedTags = new Set();
      (S().getAccountTransactions() || []).slice(0, 80).forEach((t) => {
        const found = String(t.note || '').match(/#[a-zA-Z0-9_\u0980-\u09FF]+/g);
        if (found) found.forEach((tg) => usedTags.add(tg));
      });
      const presetTags = isEn()
        ? ['#Food', '#Campus', '#Tour', '#Mess', '#Urgent']
        : ['#ঈদ', '#ট্যুর', '#মেস', '#ক্যাম্পাস', '#জরুরি'];
      const tagPool = Array.from(new Set([...Array.from(usedTags).slice(0, 5), ...presetTags])).slice(0, 7);

      const tagRow = document.createElement('div');
      tagRow.id = 'v30-tag-chips';
      tagRow.className = 'v30-tag-row no-translate';
      const refreshTagPills = () => {
        const curNote = noteInp.value || '';
        tagRow.innerHTML = tagPool.map((tg) => {
          const active = curNote.includes(tg);
          return `<button type="button" class="v30-tag-chip ${active ? 'active' : ''}" data-tg="${U().escapeHtml(tg)}">${U().escapeHtml(tg)}</button>`;
        }).join('');
        tagRow.querySelectorAll('[data-tg]').forEach((b) => {
          b.onclick = () => {
            const tg = b.getAttribute('data-tg');
            if (noteInp.value.includes(tg)) {
              noteInp.value = noteInp.value.replace(tg, '').replace(/\s{2,}/g, ' ').trim();
            } else {
              noteInp.value = `${noteInp.value.trim()} ${tg}`.trim();
            }
            refreshTagPills();
          };
        });
      };
      noteInp.insertAdjacentElement('afterend', tagRow);
      refreshTagPills();
    }

    /* C. MFS Cash-Out Charge Widget (under Wallet row) */
    const walRow = walSel.closest('.form-row') || walSel.closest('.form-group');
    if (walRow && !document.getElementById('v30-mfs-box')) {
      const mfsBox = document.createElement('div');
      mfsBox.id = 'v30-mfs-box';
      mfsBox.className = 'v30-mfs-box no-translate hidden';
      walRow.insertAdjacentElement('afterend', mfsBox);
    }

    /* D. Split Transaction Toggle & Rows (only for new Expense/Income) */
    const catGroup = document.getElementById('tx-cat-group');
    if (catGroup && !isEdit && !document.getElementById('v30-split-wrap')) {
      const spWrap = document.createElement('div');
      spWrap.id = 'v30-split-wrap';
      spWrap.className = 'no-translate';
      spWrap.style.marginTop = '6px';
      spWrap.innerHTML = `
        <button type="button" id="v30-split-toggle" class="section-action" style="display:inline-flex;align-items:center;gap:5px;font-size:0.79rem;">
          ${svg('split')} <span>${L('একাধিক খাতে স্প্লিট করুন', 'Split across categories')}</span>
        </button>
        <div id="v30-split-box" class="v30-split-box hidden"></div>
      `;
      catGroup.appendChild(spWrap);

      document.getElementById('v30-split-toggle').onclick = () => {
        splitMode = !splitMode;
        const box = document.getElementById('v30-split-box');
        if (catSel) catSel.classList.toggle('hidden', splitMode);
        box.classList.toggle('hidden', !splitMode);
        if (splitMode && !splitRows.length) {
          const cats = S().categories.filter((c) => c.type === typeInp.value);
          const total = getEffectiveBdtAmount();
          const half = total > 0 ? round2(total / 2) : '';
          splitRows = [
            { categoryId: (cats[0] && cats[0].id) || '', amount: half },
            { categoryId: (cats[1] && cats[1].id) || (cats[0] && cats[0].id) || '', amount: total > 0 ? round2(total - half) : '' }
          ];
        }
        renderSplitRows();
      };
    }

    function getEffectiveBdtAmount() {
      const base = U().evalMathExpr(amtInp.value);
      if (base <= 0) return 0;
      const rate = Number(fxRates[selectedCur] || 1);
      return selectedCur === 'BDT' ? base : round2(base * rate);
    }

    function renderSplitRows() {
      const box = document.getElementById('v30-split-box');
      if (!box || !splitMode) return;
      const cats = S().categories.filter((c) => c.type === typeInp.value);
      const total = getEffectiveBdtAmount();
      const assigned = round2(splitRows.reduce((s, r) => s + U().safeNum(r.amount), 0));
      const rem = round2(total - assigned);

      box.innerHTML = `
        ${splitRows.map((row, idx) => `
          <div class="v30-split-line">
            <select class="form-control v30-sp-cat" data-idx="${idx}">
              ${cats.map((c) => `<option value="${c.id}" ${row.categoryId === c.id ? 'selected' : ''}>${U().escapeHtml(c.name)}</option>`).join('')}
            </select>
            <input type="number" step="any" min="0" class="form-control v30-sp-amt" data-idx="${idx}" placeholder="0" value="${row.amount}" />
            <button type="button" class="v30-split-del" data-del="${idx}" aria-label="${L('মুছুন', 'Remove')}">${svg('trash')}</button>
          </div>
        `).join('')}
        <div class="v30-split-foot">
          <button type="button" id="v30-sp-add" class="section-action" style="font-size:0.78rem;">+ ${L('আরও খাত', 'Add row')}</button>
          <span style="color:${Math.abs(rem) < 0.01 && total > 0 ? 'var(--income)' : 'var(--warning)'};">
            ${L('বাকি:', 'Left:')} ${U().formatMoneyVisible(rem)}
          </span>
        </div>
      `;

      box.querySelectorAll('.v30-sp-cat').forEach((sel) => {
        sel.onchange = () => { splitRows[Number(sel.getAttribute('data-idx'))].categoryId = sel.value; };
      });
      box.querySelectorAll('.v30-sp-amt').forEach((inp) => {
        inp.oninput = () => {
          splitRows[Number(inp.getAttribute('data-idx'))].amount = inp.value;
          const nextAssigned = round2(splitRows.reduce((s, r) => s + U().safeNum(r.amount), 0));
          const nextRem = round2(getEffectiveBdtAmount() - nextAssigned);
          const lbl = box.querySelector('.v30-split-foot span');
          if (lbl) {
            lbl.textContent = `${L('বাকি:', 'Left:')} ${U().formatMoneyVisible(nextRem)}`;
            lbl.style.color = Math.abs(nextRem) < 0.01 && getEffectiveBdtAmount() > 0 ? 'var(--income)' : 'var(--warning)';
          }
        };
      });
      box.querySelectorAll('[data-del]').forEach((btn) => {
        btn.onclick = () => {
          if (splitRows.length <= 2) { U().toast(L('কমপক্ষে ২টি খাত রাখুন', 'Keep at least 2 split rows')); return; }
          splitRows.splice(Number(btn.getAttribute('data-del')), 1);
          renderSplitRows();
        };
      });
      const addBtn = document.getElementById('v30-sp-add');
      if (addBtn) {
        addBtn.onclick = () => {
          const remNow = Math.max(0, round2(getEffectiveBdtAmount() - splitRows.reduce((s, r) => s + U().safeNum(r.amount), 0)));
          splitRows.push({ categoryId: (cats[0] && cats[0].id) || '', amount: remNow || '' });
          renderSplitRows();
        };
      }
    }

    function renderMfsBox() {
      const box = document.getElementById('v30-mfs-box');
      if (!box) return;
      const curWal = S().getWallet(walSel.value);
      const detected = detectMfsPreset(walSel.value, curWal && curWal.name, noteInp.value);
      const showBox = Boolean(!isEdit && (detected || mfsEnabled) && typeInp.value !== 'income');
      box.classList.toggle('hidden', !showBox);
      if (!showBox) return;

      if (!mfsPresetId) mfsPresetId = detected || 'bkash_app';
      const preset = MFS_PRESETS.find((p) => p.id === mfsPresetId) || MFS_PRESETS[0];
      const amt = getEffectiveBdtAmount();
      const fee = amt > 0 ? round2(amt * preset.rate) : 0;

      box.innerHTML = `
        <div class="v30-mfs-head">
          <span style="display:inline-flex;align-items:center;gap:5px;">${svg('percent')} ${L('ক্যাশ-আউট চার্জ অটো-হিসাব', 'Cash-Out Fee Auto-Calc')}</span>
          <label class="switch" style="transform:scale(0.84);transform-origin:right center;">
            <input type="checkbox" id="v30-mfs-toggle" ${mfsEnabled ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>
        ${mfsEnabled ? `
          <div class="v30-mfs-chips">
            ${MFS_PRESETS.map((p) => `<button type="button" class="v30-mfs-chip ${p.id === mfsPresetId ? 'active' : ''}" data-mp="${p.id}">${p.label}</button>`).join('')}
          </div>
          <div class="v30-mfs-summary">
            <span>${L('চার্জ:', 'Fee:')} <strong style="color:var(--expense);">${U().formatMoneyVisible(fee)}</strong> (${L('মোট:', 'Total:')} ${U().formatMoneyVisible(round2(amt + fee))})</span>
            <select id="v30-mfs-mode" class="v30-cur-select">
              <option value="separate" ${mfsMode === 'separate' ? 'selected' : ''}>${L('আলাদা চার্জ এন্ট্রি', 'Separate fee')}</option>
              <option value="include" ${mfsMode === 'include' ? 'selected' : ''}>${L('মোট অঙ্কে যোগ', 'Add to amount')}</option>
            </select>
          </div>
        ` : `<div class="setting-sub" style="margin-top:3px;">${L('চালু করলে', 'Enable to auto-add')} ${preset.label} ${L('চার্জ হিসাব হবে', 'fee')} (${U().formatMoneyVisible(fee)})</div>`}
      `;

      document.getElementById('v30-mfs-toggle').onchange = (e) => {
        mfsEnabled = e.target.checked;
        renderMfsBox();
      };
      box.querySelectorAll('[data-mp]').forEach((b) => {
        b.onclick = () => { mfsPresetId = b.getAttribute('data-mp'); renderMfsBox(); };
      });
      const modeSel = document.getElementById('v30-mfs-mode');
      if (modeSel) modeSel.onchange = (e) => { mfsMode = e.target.value; };
    }

    function updateAmountPreviews() {
      const liveEl = document.getElementById('v30-math-live');
      const fxEl = document.getElementById('v30-fx-live-note');
      const raw = String(amtInp.value || '').trim();
      const val = U().evalMathExpr(raw);
      const hasOp = /[+\-*/×÷]/.test(raw);

      if (liveEl) {
        liveEl.textContent = (hasOp && val > 0) ? `= ${U().toDigits(val)}` : '';
      }
      if (fxEl) {
        if (selectedCur !== 'BDT' && val > 0) {
          const bdt = round2(val * Number(fxRates[selectedCur] || 1));
          fxEl.classList.remove('hidden');
          fxEl.textContent = `${U().toDigits(val)} ${selectedCur} ≈ ${U().formatMoneyVisible(bdt)} (1 ${selectedCur} = ${fxRates[selectedCur]} BDT)`;
        } else {
          fxEl.classList.add('hidden');
        }
      }
      renderMfsBox();
      if (splitMode) renderSplitRows();
    }

    amtInp.addEventListener('input', updateAmountPreviews);
    walSel.addEventListener('change', () => { manualWalPick = true; mfsPresetId = ''; mfsEnabled = false; renderMfsBox(); });
    if (catSel) catSel.addEventListener('change', () => { manualCatPick = true; });

    /* Offline Keyword Learning Auto-Suggest (Category + Wallet) */
    noteInp.addEventListener('input', () => {
      renderMfsBox();
      if (typeInp.value === 'transfer') return;
      const pred = predictFromKeyword(noteInp.value, typeInp.value);
      if (!pred) return;
      const hint = document.getElementById('auto-cat-hint');
      if (!manualCatPick && catSel && pred.categoryId && Array.from(catSel.options).some((o) => o.value === pred.categoryId)) {
        catSel.value = pred.categoryId;
        if (hint) hint.textContent = pred.source === 'learned' ? L('(শেখা অটো)', '(Learned)') : L('(অটো)', '(Auto)');
      }
      if (!manualWalPick && pred.walletId && Array.from(walSel.options).some((o) => o.value === pred.walletId)) {
        walSel.value = pred.walletId;
        renderMfsBox();
      }
    });

    const seg = document.getElementById('tx-type-segment');
    if (seg) {
      seg.addEventListener('click', () => {
        setTimeout(() => {
          const spWrap = document.getElementById('v30-split-wrap');
          if (spWrap) spWrap.classList.toggle('hidden', typeInp.value === 'transfer');
          if (typeInp.value === 'transfer' && splitMode) {
            splitMode = false;
            if (catSel) catSel.classList.remove('hidden');
            const sb = document.getElementById('v30-split-box');
            if (sb) sb.classList.add('hidden');
          }
          renderMfsBox();
        }, 20);
      });
    }

    updateAmountPreviews();

    /* E. Intercept Submit for: Multi-Currency Conversion, MFS Fee, Split Save, Duplicate & Typo Guard */
    let bypassGuardOnce = false;
    let splitSubmitting = false;
    let guardPromptOpen = false;
    form.addEventListener('submit', async (e) => {
      if (splitSubmitting || guardPromptOpen) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      const rawVal = U().evalMathExpr(amtInp.value);
      const bdtAmt = getEffectiveBdtAmount();
      if (bdtAmt <= 0) return;

      /* Prevent phantom MFS fee / FX side effects if transfer fails core wallet validation */
      if (typeInp.value === 'transfer') {
        const toWalEl = document.getElementById('tx-to-wallet');
        const acctWallets = typeof S().getAccountWallets === 'function' ? S().getAccountWallets() : [];
        if (acctWallets.length < 2 || (toWalEl && walSel && walSel.value === toWalEl.value)) {
          return;
        }
      }

      /* 1. Validate Split Transaction if active */
      if (splitMode && typeInp.value !== 'transfer') {
        e.preventDefault();
        e.stopImmediatePropagation();
        const validParts = splitRows
          .map((r) => ({ categoryId: r.categoryId, amount: round2(U().safeNum(r.amount)) }))
          .filter((r) => r.categoryId && r.amount > 0);
        if (validParts.length < 2) {
          U().toast(L('কমপক্ষে ২টি খাতে সঠিক অঙ্ক দিন', 'Enter valid amounts in at least 2 categories'));
          return;
        }
        const sumParts = round2(validParts.reduce((s, r) => s + r.amount, 0));
        if (Math.abs(sumParts - bdtAmt) > 0.05) {
          U().toast(L('স্প্লিট অঙ্কগুলোর যোগফল মোট টাকার সমান হতে হবে', 'Split amounts must equal total amount'));
          return;
        }
        splitSubmitting = true;
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;
        try {
          const date = document.getElementById('tx-date').value || U().todayISO();
          const baseNote = noteInp.value.trim();
          const fxSuffix = selectedCur !== 'BDT' ? ` (${rawVal} ${selectedCur})` : '';
          const grpId = U().uid('spl');
          for (let i = 0; i < validParts.length; i += 1) {
            const p = validParts[i];
            const txObj = {
              id: U().uid('tx'),
              accountId: S().activeAccountId,
              type: typeInp.value,
              amount: p.amount,
              categoryId: p.categoryId,
              walletId: walSel.value,
              toWalletId: '',
              date,
              note: `${baseNote}${fxSuffix}`.trim(),
              splitGroupId: grpId,
              tags: App.Premium ? App.Premium.extractTags(baseNote) : [],
              receiptImage: '',
              createdAt: new Date(Date.now() + i).toISOString()
            };
            await App.Core.saveTransaction(txObj);
          }
          U().haptic(16);
          U().closeModal();
          U().toast(L(`${U().toDigits(validParts.length)}টি খাতে স্প্লিট সেভ হয়েছে`, `Saved across ${validParts.length} categories`));
          if (App.UI) App.UI.refreshAll();
        } finally {
          splitSubmitting = false;
          if (submitBtn) submitBtn.disabled = false;
        }
        return;
      }

      /* 2. Duplicate & Typo Amount Safety Guard (for new entries) */
      if (!isEdit && !bypassGuardOnce) {
        const nowMs = Date.now();
        const txType = typeInp.value;
        const recentDup = (S().getAccountTransactions() || []).find((t) => {
          const created = Date.parse(t.createdAt || '');
          return Number.isFinite(created)
            && (nowMs - created) < 10 * 60 * 1000
            && t.type === txType
            && Math.abs(U().safeNum(t.amount) - bdtAmt) < 0.01
            && t.walletId === walSel.value
            && (txType === 'transfer' || t.categoryId === (catSel ? catSel.value : ''));
        });

        const expList = (S().getAccountTransactions() || []).filter((t) => t.type === 'expense');
        const avgExp = expList.length >= 5
          ? expList.reduce((s, t) => s + U().safeNum(t.amount), 0) / expList.length
          : 0;
        const isTypoSuspect = txType === 'expense' && (
          (avgExp > 0 && bdtAmt >= Math.max(25000, avgExp * 8))
          || (avgExp === 0 && bdtAmt >= 200000)
        );

        if (recentDup || isTypoSuspect) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const title = recentDup
            ? L('সম্ভাব্য ডুপ্লিকেট এন্ট্রি', 'Possible Duplicate Entry')
            : L('বড় অঙ্কের সতর্কতা', 'Unusually Large Amount');
          const msg = recentDup
            ? L(`মাত্র কয়েক মিনিট আগে একই পরিমাণ (${U().formatMoneyVisible(bdtAmt)}) সেভ করা হয়েছে। আবার যোগ করতে চান?`, `You logged the exact same amount (${U().formatMoneyVisible(bdtAmt)}) minutes ago. Save again?`)
            : L(`আপনি ${U().formatMoneyVisible(bdtAmt)} ব্যয় লিখছেন—ভুল করে অতিরিক্ত ০ বসে যায়নি তো?`, `You entered ${U().formatMoneyVisible(bdtAmt)} as an expense. Confirm there is no extra zero?`);
          guardPromptOpen = true;
          let ok = false;
          try {
            ok = await U().confirm(title, msg);
          } finally {
            guardPromptOpen = false;
          }
          if (!ok) return;
          bypassGuardOnce = true;
          form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          return;
        }
      }
      bypassGuardOnce = false;

      /* 3. Apply Foreign Currency Conversion into Amount + Note before Core Save */
      if (selectedCur !== 'BDT') {
        amtInp.value = String(bdtAmt);
        const fxTag = `(${rawVal} ${selectedCur})`;
        if (!noteInp.value.includes(fxTag)) {
          noteInp.value = `${noteInp.value.trim()} ${fxTag}`.trim();
        }
      }

      /* 4. Apply MFS Cash-Out Fee */
      let separateFeeToLog = null;
      if (!isEdit && mfsEnabled && typeInp.value !== 'income') {
        const preset = MFS_PRESETS.find((p) => p.id === mfsPresetId) || MFS_PRESETS[0];
        const fee = round2(bdtAmt * preset.rate);
        if (fee > 0) {
          if (mfsMode === 'include') {
            amtInp.value = String(round2(bdtAmt + fee));
            const feeTag = `[+${preset.label.split(' ')[0]} ${L('চার্জ', 'fee')} ${fee}]`;
            if (!noteInp.value.includes(feeTag)) noteInp.value = `${noteInp.value.trim()} ${feeTag}`.trim();
          } else {
            separateFeeToLog = {
              fee,
              label: preset.label,
              walletId: walSel.value,
              date: document.getElementById('tx-date').value || U().todayISO()
            };
          }
        }
      }

      /* 5. Post-save: Learn keyword + Log separate MFS fee entry */
      const learnPayload = {
        type: typeInp.value,
        note: noteInp.value.trim(),
        categoryId: catSel ? catSel.value : '',
        walletId: walSel.value
      };
      setTimeout(async () => {
        await learnFromSavedTx(learnPayload);
        if (separateFeeToLog) {
          const feeCat = (S().categories || []).find((c) => c.id === 'cat_exp_other') || (S().categories || []).find((c) => c.type === 'expense');
          await App.Core.saveTransaction({
            id: U().uid('tx'),
            accountId: S().activeAccountId,
            type: 'expense',
            amount: separateFeeToLog.fee,
            categoryId: feeCat ? feeCat.id : 'cat_exp_other',
            walletId: separateFeeToLog.walletId,
            toWalletId: '',
            date: separateFeeToLog.date,
            note: `${L('ক্যাশ-আউট চার্জ', 'Cash-out fee')} (${separateFeeToLog.label})`,
            tags: [],
            receiptImage: '',
            createdAt: new Date(Date.now() + 20).toISOString()
          });
          if (App.UI) App.UI.refreshAll();
        }
      }, 220);
    }, true);
  }

  /* =========================================================
     6. COMBINED DEEP SEARCH & SAVED FILTERS
     ========================================================= */
  let deepState = {
    query: '',
    type: 'all',
    walletId: 'all',
    categoryId: 'all',
    range: '90d',
    dateFrom: '',
    dateTo: '',
    minAmt: '',
    maxAmt: ''
  };

  function runDeepFilter(st) {
    let list = S().getAccountTransactions();
    const today = U().todayISO();
    let from = st.dateFrom || '';
    let to = st.dateTo || '';
    if (st.range === '30d') { from = addDaysISO(today, -30); to = today; }
    else if (st.range === '90d') { from = addDaysISO(today, -90); to = today; }
    else if (st.range === '365d') { from = addDaysISO(today, -365); to = today; }
    else if (st.range === 'month') {
      const r = S().getCycleRange(U().currentMonthKey());
      from = r.startISO; to = r.endISO;
    }

    const q = String(st.query || '').trim().toLowerCase();
    const minV = st.minAmt !== '' ? U().safeNum(st.minAmt) : null;
    const maxV = st.maxAmt !== '' ? U().safeNum(st.maxAmt) : null;

    return list.filter((t) => {
      if (st.type !== 'all' && t.type !== st.type) return false;
      if (st.walletId !== 'all' && t.walletId !== st.walletId && t.toWalletId !== st.walletId) return false;
      if (st.categoryId !== 'all' && t.categoryId !== st.categoryId) return false;
      if (from && String(t.date || '') < from) return false;
      if (to && String(t.date || '') > to) return false;
      const amt = U().safeNum(t.amount);
      if (minV !== null && amt < minV) return false;
      if (maxV !== null && amt > maxV) return false;
      if (q) {
        const cat = S().getCategory(t.categoryId);
        const wal = S().getWallet(t.walletId);
        const hay = `${t.note || ''} ${cat.name || ''} ${wal.name || ''} ${t.amount || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function openDeepSearchModal() {
    const wallets = S().getAccountWallets();
    const cats = S().categories || [];
    const savedFilters = getSettingArr('v30SavedFilters');
    const results = runDeepFilter(deepState);

    let totalInc = 0;
    let totalExp = 0;
    results.forEach((t) => {
      if (t.type === 'income') totalInc += U().safeNum(t.amount);
      else if (t.type === 'expense') totalExp += U().safeNum(t.amount);
    });

    U().openModal(L('ডিপ সার্চ ও সেভড ফিল্টার', 'Deep Search & Saved Filters'), `
      <div class="v30-sf-wrap no-translate">
        ${savedFilters.length ? `
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${savedFilters.map((sf) => `
              <span class="v30-saved-filter-pill" data-apply-sf="${sf.id}">
                ${svg('bookmark')}
                <span>${U().escapeHtml(sf.name)}</span>
                <button type="button" class="v30-sf-x" data-del-sf="${sf.id}" aria-label="${L('মুছুন', 'Delete')}">×</button>
              </span>
            `).join('')}
          </div>
        ` : ''}

        <div class="v30-sf-card">
          <div class="form-group" style="margin-bottom:8px;">
            <input type="search" id="v30-ds-q" class="form-control" placeholder="${L('নোট, #ট্যাগ বা বিবরণ লিখুন...', 'Search notes, #tags, description...')}" value="${U().escapeHtml(deepState.query)}" />
          </div>
          <div class="form-row" style="margin-bottom:8px;">
            <select id="v30-ds-range" class="form-control" style="min-height:36px;">
              <option value="all" ${deepState.range === 'all' ? 'selected' : ''}>${L('সব সময়', 'All time')}</option>
              <option value="month" ${deepState.range === 'month' ? 'selected' : ''}>${L('এই মাস', 'This month')}</option>
              <option value="30d" ${deepState.range === '30d' ? 'selected' : ''}>${L('গত ৩০ দিন', 'Last 30 days')}</option>
              <option value="90d" ${deepState.range === '90d' ? 'selected' : ''}>${L('গত ৩ মাস', 'Last 3 months')}</option>
              <option value="365d" ${deepState.range === '365d' ? 'selected' : ''}>${L('গত ১ বছর', 'Last 1 year')}</option>
              <option value="custom" ${deepState.range === 'custom' ? 'selected' : ''}>${L('কাস্টম তারিখ', 'Custom dates')}</option>
            </select>
            <select id="v30-ds-type" class="form-control" style="min-height:36px;">
              <option value="all" ${deepState.type === 'all' ? 'selected' : ''}>${L('সব ধরন', 'All types')}</option>
              <option value="expense" ${deepState.type === 'expense' ? 'selected' : ''}>${L('ব্যয়', 'Expense')}</option>
              <option value="income" ${deepState.type === 'income' ? 'selected' : ''}>${L('আয়', 'Income')}</option>
              <option value="transfer" ${deepState.type === 'transfer' ? 'selected' : ''}>${L('ট্রান্সফার', 'Transfer')}</option>
            </select>
          </div>
          ${deepState.range === 'custom' ? `
            <div class="form-row" style="margin-bottom:8px;">
              <input type="date" id="v30-ds-from" class="form-control" value="${deepState.dateFrom}" />
              <input type="date" id="v30-ds-to" class="form-control" value="${deepState.dateTo}" />
            </div>
          ` : ''}
          <div class="form-row" style="margin-bottom:8px;">
            <select id="v30-ds-wal" class="form-control" style="min-height:36px;">
              <option value="all">${L('সব ওয়ালেট', 'All wallets')}</option>
              ${wallets.map((w) => `<option value="${w.id}" ${deepState.walletId === w.id ? 'selected' : ''}>${U().escapeHtml(w.name)}</option>`).join('')}
            </select>
            <select id="v30-ds-cat" class="form-control" style="min-height:36px;">
              <option value="all">${L('সব ক্যাটাগরি', 'All categories')}</option>
              ${cats.map((c) => `<option value="${c.id}" ${deepState.categoryId === c.id ? 'selected' : ''}>${U().escapeHtml(c.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-row" style="margin-bottom:10px;">
            <input type="number" id="v30-ds-min" class="form-control" placeholder="${L('সর্বনিম্ন ৳', 'Min ৳')}" value="${deepState.minAmt}" />
            <input type="number" id="v30-ds-max" class="form-control" placeholder="${L('সর্বোচ্চ ৳', 'Max ৳')}" value="${deepState.maxAmt}" />
          </div>
          <div style="display:flex;gap:7px;">
            <button type="button" id="v30-ds-run" class="btn btn-primary btn-sm" style="flex:1;">${L('ফিল্টার চালান', 'Apply')}</button>
            <button type="button" id="v30-ds-save" class="btn btn-secondary btn-sm">${L('ফিল্টার সেভ', 'Save')}</button>
            <button type="button" id="v30-ds-reset" class="btn btn-secondary btn-sm">${L('রিসেট', 'Reset')}</button>
          </div>
        </div>

        <div class="v30-sf-grid-3">
          <div class="v30-sf-kpi">
            <div class="v30-sf-kpi-lbl">${L('ফলাফল', 'Matches')}</div>
            <div class="v30-sf-kpi-val">${U().toDigits(results.length)}</div>
          </div>
          <div class="v30-sf-kpi">
            <div class="v30-sf-kpi-lbl">${L('মোট আয়', 'Income')}</div>
            <div class="v30-sf-kpi-val is-inc">${U().formatMoney(totalInc)}</div>
          </div>
          <div class="v30-sf-kpi">
            <div class="v30-sf-kpi-lbl">${L('মোট ব্যয়', 'Expense')}</div>
            <div class="v30-sf-kpi-val is-exp">${U().formatMoney(totalExp)}</div>
          </div>
        </div>

        ${results.length
          ? `<div class="tx-list">${results.slice(0, 60).map((t) => App.UI.renderTxItem(t, false)).join('')}</div>`
          : `<div class="empty-state"><div class="empty-state-text">${L('এই শর্তে কোনো লেনদেন পাওয়া যায়নি', 'No transactions match these filters')}</div></div>`}
      </div>
    `);

    const syncFromDom = () => {
      deepState.query = document.getElementById('v30-ds-q').value.trim();
      deepState.range = document.getElementById('v30-ds-range').value;
      deepState.type = document.getElementById('v30-ds-type').value;
      deepState.walletId = document.getElementById('v30-ds-wal').value;
      deepState.categoryId = document.getElementById('v30-ds-cat').value;
      deepState.minAmt = document.getElementById('v30-ds-min').value.trim();
      deepState.maxAmt = document.getElementById('v30-ds-max').value.trim();
      const f = document.getElementById('v30-ds-from');
      const to = document.getElementById('v30-ds-to');
      if (f) deepState.dateFrom = f.value;
      if (to) deepState.dateTo = to.value;
    };

    document.getElementById('v30-ds-range').onchange = () => { syncFromDom(); openDeepSearchModal(); };
    document.getElementById('v30-ds-run').onclick = () => { syncFromDom(); openDeepSearchModal(); };
    document.getElementById('v30-ds-reset').onclick = () => {
      deepState = { query: '', type: 'all', walletId: 'all', categoryId: 'all', range: 'all', dateFrom: '', dateTo: '', minAmt: '', maxAmt: '' };
      openDeepSearchModal();
    };
    document.getElementById('v30-ds-save').onclick = async () => {
      syncFromDom();
      const autoName = [
        deepState.query,
        deepState.minAmt ? `≥${deepState.minAmt}` : '',
        deepState.walletId !== 'all' ? (((S().getWallet(deepState.walletId) || {}).name || '')) : '',
        deepState.categoryId !== 'all' ? (((S().getCategory(deepState.categoryId) || {}).name || '')) : ''
      ].filter(Boolean).join(' · ') || L('কাস্টম ফিল্টার', 'Custom Filter');
      const list = [...getSettingArr('v30SavedFilters'), { id: U().uid('sf'), name: autoName.slice(0, 32), filter: { ...deepState } }];
      await S().saveSetting('v30SavedFilters', list.slice(-12));
      U().toast(L('ফিল্টার সেভ হয়েছে', 'Filter saved'));
      openDeepSearchModal();
    };

    document.querySelectorAll('[data-apply-sf]').forEach((el) => {
      el.onclick = (e) => {
        if (e.target.closest('[data-del-sf]')) return;
        const found = getSettingArr('v30SavedFilters').find((x) => x.id === el.getAttribute('data-apply-sf'));
        if (found && found.filter) {
          deepState = { ...deepState, ...found.filter };
          openDeepSearchModal();
        }
      };
    });
    document.querySelectorAll('[data-del-sf]').forEach((btn) => {
      btn.onclick = async (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-del-sf');
        const next = getSettingArr('v30SavedFilters').filter((x) => x.id !== id);
        await S().saveSetting('v30SavedFilters', next);
        openDeepSearchModal();
      };
    });
  }

  /* =========================================================
     7. SPENDING HEATMAP CALENDAR
     ========================================================= */
  let hmMonth = '';
  let hmSelectedDate = '';

  function openHeatmapModal(monthKey = '') {
    hmMonth = monthKey || hmMonth || U().currentMonthKey();
    const [year, month] = hmMonth.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    const firstWeekday = new Date(year, month - 1, 1).getDay();
    const today = U().todayISO();

    const dayMap = {};
    let totalMonthExp = 0;
    let maxDayExp = 0;
    let spendDays = 0;

    (S().getAccountTransactions() || []).forEach((t) => {
      if (!t.date || !t.date.startsWith(hmMonth) || t.type !== 'expense') return;
      dayMap[t.date] = round2((dayMap[t.date] || 0) + U().safeNum(t.amount));
    });
    Object.values(dayMap).forEach((v) => {
      if (v > 0) {
        spendDays += 1;
        totalMonthExp = round2(totalMonthExp + v);
        if (v > maxDayExp) maxDayExp = v;
      }
    });
    const avgActive = spendDays > 0 ? totalMonthExp / spendDays : 0;

    if (!hmSelectedDate || !hmSelectedDate.startsWith(hmMonth)) {
      hmSelectedDate = today.startsWith(hmMonth) ? today : `${hmMonth}-01`;
    }

    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push('<div class="v30-hm-cell is-empty"></div>');
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${hmMonth}-${String(d).padStart(2, '0')}`;
      const amt = dayMap[iso] || 0;
      let lv = '';
      if (amt > 0) {
        const ratio = avgActive > 0 ? amt / avgActive : 1;
        if (ratio <= 0.55) lv = 'lv-1';
        else if (ratio <= 1.15) lv = 'lv-2';
        else if (ratio <= 1.85) lv = 'lv-3';
        else lv = 'lv-4';
      }
      cells.push(`
        <button type="button" class="v30-hm-cell ${lv} ${iso === today ? 'is-today' : ''} ${iso === hmSelectedDate ? 'is-selected' : ''}" data-hm-date="${iso}">
          <span class="v30-hm-day">${U().toDigits(d)}</span>
          ${amt > 0 ? `<span class="v30-hm-amt">${U().toDigits(compactMoney(amt))}</span>` : ''}
        </button>
      `);
    }

    const dayTx = (S().getAccountTransactions() || []).filter((t) => t.date === hmSelectedDate);
    const weekdays = isEn()
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      : ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

    U().openModal(L('খরচের হিটম্যাপ ক্যালেন্ডার', 'Spending Heatmap Calendar'), `
      <div class="v30-sf-wrap no-translate">
        <div class="v30-hm-head">
          <button type="button" class="v30-hm-nav" id="v30-hm-prev" aria-label="${L('আগের মাস', 'Previous')}">${svg('chevLeft')}</button>
          <div style="font-weight:800;font-size:0.98rem;">${U().escapeHtml(U().formatMonthBn(hmMonth))}</div>
          <button type="button" class="v30-hm-nav" id="v30-hm-next" aria-label="${L('পরের মাস', 'Next')}">${svg('chevRight')}</button>
        </div>

        <div class="v30-sf-grid-3">
          <div class="v30-sf-kpi">
            <div class="v30-sf-kpi-lbl">${L('মাসিক ব্যয়', 'Month Spend')}</div>
            <div class="v30-sf-kpi-val is-exp">${U().formatMoney(totalMonthExp)}</div>
          </div>
          <div class="v30-sf-kpi">
            <div class="v30-sf-kpi-lbl">${L('সর্বোচ্চ দিন', 'Peak Day')}</div>
            <div class="v30-sf-kpi-val">${U().formatMoney(maxDayExp)}</div>
          </div>
          <div class="v30-sf-kpi">
            <div class="v30-sf-kpi-lbl">${L('খরচহীন দিন', 'No-Spend')}</div>
            <div class="v30-sf-kpi-val is-inc">${U().toDigits(Math.max(0, daysInMonth - spendDays))}</div>
          </div>
        </div>

        <div class="v30-sf-card" style="padding:10px;">
          <div class="v30-hm-weekdays" style="margin-bottom:6px;">
            ${weekdays.map((w) => `<span>${w}</span>`).join('')}
          </div>
          <div class="v30-hm-grid">${cells.join('')}</div>
          <div class="v30-hm-legend" style="margin-top:9px;">
            <span>${L('কম', 'Low')}</span>
            <span class="v30-hm-dot"></span>
            <span class="v30-hm-dot lv-1"></span>
            <span class="v30-hm-dot lv-2"></span>
            <span class="v30-hm-dot lv-3"></span>
            <span class="v30-hm-dot lv-4"></span>
            <span>${L('বেশি', 'High')}</span>
          </div>
        </div>

        <div class="v30-sf-row">
          <strong style="font-size:0.88rem;">${U().formatDateBn(hmSelectedDate)} (${U().toDigits(dayTx.length)})</strong>
          <button type="button" class="btn btn-primary btn-sm" id="v30-hm-add-day">+ ${L('হিসাব যোগ', 'Add')}</button>
        </div>

        ${dayTx.length
          ? `<div class="tx-list">${dayTx.map((t) => App.UI.renderTxItem(t, false)).join('')}</div>`
          : `<div class="empty-state" style="padding:16px !important;"><div class="empty-state-text">${L('এই তারিখে কোনো লেনদেন নেই', 'No transactions on this date')}</div></div>`}
      </div>
    `);

    document.getElementById('v30-hm-prev').onclick = () => openHeatmapModal(shiftMonthKey(hmMonth, -1));
    document.getElementById('v30-hm-next').onclick = () => openHeatmapModal(shiftMonthKey(hmMonth, 1));
    document.getElementById('v30-hm-add-day').onclick = () => App.UI.openTransactionModal(null, hmSelectedDate);
    document.querySelectorAll('[data-hm-date]').forEach((b) => {
      b.onclick = () => {
        hmSelectedDate = b.getAttribute('data-hm-date');
        openHeatmapModal(hmMonth);
      };
    });
  }

  /* =========================================================
     8. DIGITAL ENVELOPES & BUDGET ROLLOVER
     ========================================================= */
  function computeEnvelopeMonthStats(env, targetMonth) {
    const startMonth = env.startMonth || targetMonth;
    const txAll = S().getAccountTransactions().filter((t) => t.type === 'expense');
    const getSpentInMonth = (ym) => {
      if (env.categoryId) {
        return round2(txAll.filter((t) => t.categoryId === env.categoryId && String(t.date || '').startsWith(ym))
          .reduce((s, t) => s + U().safeNum(t.amount), 0));
      }
      const manualMap = env.manualSpent || {};
      return round2(U().safeNum(manualMap[ym] || 0));
    };

    let rollover = 0;
    if (env.rollover !== false && startMonth < targetMonth) {
      let cur = startMonth;
      let guard = 0;
      while (cur < targetMonth && guard < 24) {
        const avail = round2(U().safeNum(env.monthlyBudget) + rollover);
        const spent = getSpentInMonth(cur);
        rollover = Math.max(0, round2(avail - spent));
        cur = shiftMonthKey(cur, 1);
        guard += 1;
      }
    }

    const base = round2(U().safeNum(env.monthlyBudget));
    const available = round2(base + rollover);
    const spent = getSpentInMonth(targetMonth);
    const remaining = round2(available - spent);
    const pct = available > 0 ? Math.min(100, Math.round((spent / available) * 100)) : 0;
    return { base, rollover, available, spent, remaining, pct };
  }

  function openEnvelopesModal() {
    const curMonth = U().currentMonthKey();
    const list = getSettingArr('v30Envelopes').filter((e) => !e.accountId || e.accountId === S().activeAccountId);
    const expCats = (S().categories || []).filter((c) => c.type === 'expense');

    let totAvail = 0;
    let totSpent = 0;
    let totRollover = 0;
    const enriched = list.map((env) => {
      const st = computeEnvelopeMonthStats(env, curMonth);
      totAvail = round2(totAvail + st.available);
      totSpent = round2(totSpent + st.spent);
      totRollover = round2(totRollover + st.rollover);
      return { env, st };
    });

    U().openModal(L('ডিজিটাল এনভেলপ ও রোলওভার', 'Digital Envelopes & Rollover'), `
      <div class="v30-sf-wrap no-translate">
        <div class="v30-sf-hero">
          <div class="v30-sf-row">
            <div>
              <div class="setting-sub">${L('মোট উপলব্ধ খাম', 'Available in Envelopes')} (${U().formatMonthBn(curMonth)})</div>
              <div class="v30-sf-big">${U().formatMoney(round2(totAvail - totSpent))}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="v30-env-add-btn">+ ${L('নতুন খাম', 'New')}</button>
          </div>
          <div class="v30-sf-grid-3" style="margin-top:10px;">
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('মোট বাজেট', 'Allocated')}</div>
              <div class="v30-sf-kpi-val">${U().formatMoney(totAvail)}</div>
            </div>
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('রোলওভার', 'Rollover')}</div>
              <div class="v30-sf-kpi-val is-inc">+${U().formatMoney(totRollover)}</div>
            </div>
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('খরচ হয়েছে', 'Spent')}</div>
              <div class="v30-sf-kpi-val is-exp">${U().formatMoney(totSpent)}</div>
            </div>
          </div>
        </div>

        <form id="v30-env-form" class="v30-sf-card hidden">
          <div class="form-group">
            <label class="form-label">${L('খামের নাম', 'Envelope Name')}</label>
            <input type="text" id="v30-env-name" class="form-control" placeholder="${L('যেমন: খাবার, যাতায়াত, ইমার্জেন্সি', 'e.g. Food, Transport, Emergency')}" required />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${L('মাসিক বরাদ্দ (৳)', 'Monthly Budget')}</label>
              <input type="number" step="any" min="1" id="v30-env-amt" class="form-control" placeholder="5000" required />
            </div>
            <div class="form-group">
              <label class="form-label">${L('খরচ খাত লিংক', 'Link Category')}</label>
              <select id="v30-env-cat" class="form-control">
                <option value="">${L('কাস্টম খাম (ম্যানুয়াল)', 'Custom Envelope')}</option>
                ${expCats.map((c) => `<option value="${c.id}">${U().escapeHtml(c.name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="setting-row" style="padding:6px 0 10px;border:0;">
            <div>
              <div class="setting-title" style="font-size:0.84rem;">${L('মাস শেষে অবশিষ্ট রোলওভার', 'Auto-Rollover Surplus')}</div>
              <div class="setting-sub">${L('বেঁচে যাওয়া টাকা পরের মাসে যোগ হবে', 'Unspent balance rolls into next month')}</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="v30-env-roll" checked />
              <span class="slider"></span>
            </label>
          </div>
          <button type="submit" class="btn btn-primary btn-block btn-sm">${L('খাম তৈরি করুন', 'Create Envelope')}</button>
        </form>

        ${enriched.length ? enriched.map(({ env, st }) => {
          const barCls = st.remaining < 0 ? 'is-danger' : (st.pct >= 80 ? 'is-warn' : '');
          const catObj = env.categoryId ? S().getCategory(env.categoryId) : null;
          return `
            <div class="v30-sf-card">
              <div class="v30-sf-row">
                <div>
                  <div style="font-weight:700;font-size:0.93rem;">${U().escapeHtml(env.name)}</div>
                  <div class="setting-sub">
                    ${catObj ? U().escapeHtml(catObj.name) : L('কাস্টম খাম', 'Custom')}
                    ${st.rollover > 0 ? ` · <span style="color:var(--income);font-weight:700;">+${U().formatMoneyVisible(st.rollover)} ${L('রোলওভার', 'rollover')}</span>` : ''}
                  </div>
                </div>
                <div style="text-align:right;">
                  <div style="font-weight:800;font-size:0.96rem;color:${st.remaining < 0 ? 'var(--expense)' : 'var(--income)'};font-variant-numeric:tabular-nums;">
                    ${U().formatMoney(st.remaining)}
                  </div>
                  <div class="setting-sub">${L('বাকি', 'left')}</div>
                </div>
              </div>
              <div class="v30-sf-bar"><div class="v30-sf-bar-fill ${barCls}" style="width:${st.pct}%;"></div></div>
              <div class="v30-sf-row" style="font-size:0.75rem;color:var(--text-muted);">
                <span>${L('খরচ:', 'Spent:')} ${U().formatMoney(st.spent)} / ${U().formatMoney(st.available)}</span>
                <div style="display:flex;gap:8px;align-items:center;">
                  ${!env.categoryId ? `<button type="button" class="section-action" style="font-size:0.75rem;" data-env-spend="${env.id}">+ ${L('খরচ', 'Spend')}</button>` : ''}
                  <button type="button" class="section-action" style="font-size:0.75rem;color:var(--expense);" data-env-del="${env.id}">${L('মুছুন', 'Delete')}</button>
                </div>
              </div>
            </div>
          `;
        }).join('') : `<div class="empty-state"><div class="empty-state-text">${L('মাসের শুরুতে টাকা আলাদা আলাদা খামে ভাগ করে রাখুন—বেঁচে গেলে পরের মাসে অটো রোলওভার হবে।', 'Allocate money into digital envelopes — unspent balances automatically roll over next month.')}</div></div>`}
      </div>
    `);

    document.getElementById('v30-env-add-btn').onclick = () => {
      document.getElementById('v30-env-form').classList.toggle('hidden');
    };

    document.getElementById('v30-env-form').onsubmit = async (e) => {
      e.preventDefault();
      const name = document.getElementById('v30-env-name').value.trim();
      const amt = round2(U().safeNum(document.getElementById('v30-env-amt').value));
      if (!name || amt <= 0) return;
      const all = [...getSettingArr('v30Envelopes'), {
        id: U().uid('env'),
        accountId: S().activeAccountId,
        name,
        monthlyBudget: amt,
        categoryId: document.getElementById('v30-env-cat').value,
        rollover: document.getElementById('v30-env-roll').checked,
        startMonth: curMonth,
        manualSpent: {}
      }];
      await S().saveSetting('v30Envelopes', all);
      U().haptic(12);
      U().toast(L('ডিজিটাল খাম তৈরি হয়েছে', 'Envelope created'));
      openEnvelopesModal();
    };

    document.querySelectorAll('[data-env-spend]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-env-spend');
        const all = getSettingArr('v30Envelopes');
        const target = all.find((x) => x.id === id);
        if (!target) return;
        U().openModal(`${L('খাম থেকে খরচ:', 'Spend from:')} ${target.name}`, `
          <form id="v30-env-sp-form" class="v30-sf-wrap no-translate">
            <div class="form-group">
              <label class="form-label">${L('খরচের পরিমাণ (৳)', 'Amount')}</label>
              <input type="number" step="any" min="1" id="v30-env-sp-amt" class="form-control" required autofocus />
            </div>
            <button type="submit" class="btn btn-primary btn-block">${L('খরচ যোগ করুন', 'Record Spend')}</button>
          </form>
        `);
        document.getElementById('v30-env-sp-form').onsubmit = async (ev) => {
          ev.preventDefault();
          const a = round2(U().safeNum(document.getElementById('v30-env-sp-amt').value));
          if (a <= 0) return;
          target.manualSpent = target.manualSpent || {};
          target.manualSpent[curMonth] = round2(U().safeNum(target.manualSpent[curMonth] || 0) + a);
          await S().saveSetting('v30Envelopes', all);
          U().toast(L('খামের খরচ আপডেট হয়েছে', 'Envelope updated'));
          openEnvelopesModal();
        };
      };
    });

    document.querySelectorAll('[data-env-del]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-env-del');
        const prev = getSettingArr('v30Envelopes');
        const next = prev.filter((x) => x.id !== id);
        await S().saveSetting('v30Envelopes', next);
        U().toast(L('খাম মুছে ফেলা হয়েছে', 'Envelope deleted'), async () => {
          await S().saveSetting('v30Envelopes', prev);
          openEnvelopesModal();
        });
        openEnvelopesModal();
      };
    });
  }

  /* =========================================================
     9. NET WORTH & ASSET TRACKER (Gold ভরি/আনা + SVG Graph)
     ========================================================= */
  function computeNetWorthSnapshot() {
    const walletsTotal = round2(S().getTotalBalance());
    let receivables = 0;
    let payables = 0;
    (S().debts || []).forEach((d) => {
      if (d.accountId !== S().activeAccountId || d.settled) return;
      const amt = U().safeNum(d.amount);
      if (d.type === 'receivable') receivables = round2(receivables + amt);
      else payables = round2(payables + amt);
    });

    const goldRate = U().safeNum((S().settings && S().settings.v30GoldRateVori) || 140000);
    const items = getSettingArr('v30Assets');
    let customAssets = 0;
    let customLiabs = 0;
    items.forEach((it) => {
      let val = U().safeNum(it.value);
      if (it.kind === 'gold') {
        const voris = U().safeNum(it.vori) + (U().safeNum(it.ana) / 16);
        val = round2(voris * goldRate);
      }
      if (it.side === 'liability') customLiabs = round2(customLiabs + val);
      else customAssets = round2(customAssets + val);
    });

    const totalAssets = round2(walletsTotal + receivables + customAssets);
    const totalLiabs = round2(payables + customLiabs);
    const netWorth = round2(totalAssets - totalLiabs);
    return { walletsTotal, receivables, payables, customAssets, customLiabs, totalAssets, totalLiabs, netWorth, goldRate, items };
  }

  function renderNetWorthSvgChart(history) {
    if (!history.length) return '';
    const pts = history.slice(-6);
    if (pts.length === 1) pts.unshift({ month: shiftMonthKey(pts[0].month, -1), val: pts[0].val });
    const vals = pts.map((p) => Number(p.val || 0));
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const span = Math.max(1, maxV - minV);
    const W = 320;
    const H = 120;
    const padX = 24;
    const padY = 18;
    const coords = pts.map((p, idx) => {
      const x = padX + (idx * (W - padX * 2)) / Math.max(1, pts.length - 1);
      const y = (H - 26) - ((p.val - minV) / span) * (H - 26 - padY);
      return { x: round2(x), y: round2(y), label: p.month.slice(5), val: p.val };
    });
    const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x},${c.y}`).join(' ');
    const areaPath = `${linePath} L${coords[coords.length - 1].x},${H - 22} L${coords[0].x},${H - 22} Z`;
    return `
      <svg class="v30-nw-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="${L('নেট ওয়ার্থ গ্রাফ', 'Net Worth Trend')}">
        <defs>
          <linearGradient id="v30NwGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <path d="${areaPath}" fill="url(#v30NwGrad)"/>
        <path d="${linePath}" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        ${coords.map((c) => `
          <circle cx="${c.x}" cy="${c.y}" r="3.5" fill="var(--surface)" stroke="var(--primary)" stroke-width="2"/>
          <text x="${c.x}" y="${H - 6}" text-anchor="middle" font-size="9" fill="var(--text-muted)">${U().toDigits(c.label)}</text>
        `).join('')}
      </svg>
    `;
  }

  async function openNetWorthModal() {
    const nw = computeNetWorthSnapshot();
    const curMonth = U().currentMonthKey();
    const hist = [...getSettingArr('v30NetWorthHistory')];
    const hIdx = hist.findIndex((h) => h.month === curMonth);
    if (hIdx >= 0) hist[hIdx].val = nw.netWorth;
    else hist.push({ month: curMonth, val: nw.netWorth });
    if (hist.length > 12) hist.splice(0, hist.length - 12);
    await S().saveSetting('v30NetWorthHistory', hist);

    U().openModal(L('নেট ওয়ার্থ ও সম্পদ ট্র্যাকার', 'Net Worth & Assets'), `
      <div class="v30-sf-wrap no-translate">
        <div class="v30-sf-hero">
          <div class="v30-sf-row">
            <div>
              <div class="setting-sub">${L('প্রকৃত মোট সম্পদ (Net Worth)', 'Total Net Worth')}</div>
              <div class="v30-sf-big" style="color:${nw.netWorth >= 0 ? 'var(--income)' : 'var(--expense)'};">${U().formatMoney(nw.netWorth)}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="v30-nw-add-btn">+ ${L('সম্পদ / দেনা', 'Add')}</button>
          </div>
          <div class="v30-sf-grid-2" style="margin-top:10px;">
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('মোট সম্পদ', 'Total Assets')}</div>
              <div class="v30-sf-kpi-val is-inc">${U().formatMoney(nw.totalAssets)}</div>
            </div>
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('মোট দায় ও দেনা', 'Liabilities')}</div>
              <div class="v30-sf-kpi-val is-exp">${U().formatMoney(nw.totalLiabs)}</div>
            </div>
          </div>
          <div style="margin-top:8px;">${renderNetWorthSvgChart(hist)}</div>
        </div>

        <form id="v30-nw-form" class="v30-sf-card hidden">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${L('ধরন', 'Type')}</label>
              <select id="v30-nw-kind" class="form-control">
                <option value="fdr">${L('FDR / DPS / সঞ্চয়পত্র', 'FDR / DPS / Savings')}</option>
                <option value="gold">${L('স্বর্ণ (ভরি / আনা)', 'Gold (Vori / Ana)')}</option>
                <option value="land">${L('জমি / ফ্ল্যাট / সম্পত্তি', 'Land / Property')}</option>
                <option value="invest">${L('বিনিয়োগ / শেয়ার / অন্যান্য', 'Investment / Other')}</option>
                <option value="loan">${L('ব্যাংক লোন / কিস্তি (দায়)', 'Loan / Debt (Liability)')}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${L('নাম', 'Title')}</label>
              <input type="text" id="v30-nw-name" class="form-control" placeholder="${L('যেমন: স্বর্ণের চেইন, ডিপিএস', 'e.g. Gold Chain, DPS')}" required />
            </div>
          </div>
          <div id="v30-nw-gold-fields" class="form-row hidden">
            <div class="form-group">
              <label class="form-label">${L('ভরি', 'Vori')}</label>
              <input type="number" step="any" min="0" id="v30-nw-vori" class="form-control" placeholder="1" />
            </div>
            <div class="form-group">
              <label class="form-label">${L('আনা (১৬ আনা = ১ ভরি)', 'Ana (16 Ana = 1 Vori)')}</label>
              <input type="number" step="any" min="0" max="15.9" id="v30-nw-ana" class="form-control" placeholder="0" />
            </div>
          </div>
          <div id="v30-nw-val-field" class="form-group">
            <label class="form-label">${L('বর্তমান বাজারমূল্য (৳)', 'Current Value')}</label>
            <input type="number" step="any" min="1" id="v30-nw-val" class="form-control" placeholder="50000" />
          </div>
          <button type="submit" class="btn btn-primary btn-block btn-sm">${L('তালিকায় যোগ করুন', 'Save Entry')}</button>
        </form>

        <div class="v30-sf-card">
          <div class="v30-sf-row" style="margin-bottom:8px;">
            <strong style="font-size:0.86rem;">${L('স্বয়ংক্রিয় হিসাব (ওয়ালেট ও পাওনা-দেনা)', 'Auto-Synced Balances')}</strong>
          </div>
          <div class="setting-row" style="padding:6px 0;">
            <span class="setting-sub">${L('সব ওয়ালেটের মোট ব্যালেন্স', 'All Wallets')}</span>
            <strong style="font-variant-numeric:tabular-nums;">${U().formatMoney(nw.walletsTotal)}</strong>
          </div>
          <div class="setting-row" style="padding:6px 0;">
            <span class="setting-sub">${L('বকেয়া পাওনা (Receivable)', 'Receivables')}</span>
            <strong style="color:var(--income);font-variant-numeric:tabular-nums;">+${U().formatMoney(nw.receivables)}</strong>
          </div>
          <div class="setting-row" style="padding:6px 0;border:0;">
            <span class="setting-sub">${L('বকেয়া দেনা (Payable)', 'Payables')}</span>
            <strong style="color:var(--expense);font-variant-numeric:tabular-nums;">−${U().formatMoney(nw.payables)}</strong>
          </div>
        </div>

        <div class="v30-sf-card">
          <div class="v30-sf-row" style="margin-bottom:8px;">
            <strong style="font-size:0.86rem;">${L('স্বর্ণের প্রতি ভরি রেট (৳)', 'Gold Rate / Vori')}</strong>
            <div style="display:flex;gap:6px;align-items:center;">
              <input type="number" id="v30-gold-rate" class="form-control" value="${nw.goldRate}" style="width:112px;min-height:32px;padding:2px 7px;text-align:right;" />
              <button type="button" id="v30-gold-save" class="btn btn-secondary btn-sm">${L('সেট', 'Set')}</button>
            </div>
          </div>
          ${nw.items.length ? nw.items.map((it) => {
            const val = it.kind === 'gold'
              ? round2((U().safeNum(it.vori) + U().safeNum(it.ana) / 16) * nw.goldRate)
              : U().safeNum(it.value);
            const sub = it.kind === 'gold'
              ? `${U().toDigits(it.vori || 0)} ${L('ভরি', 'vori')} ${U().toDigits(it.ana || 0)} ${L('আনা', 'ana')}`
              : (it.side === 'liability' ? L('দায় / লোন', 'Liability') : L('স্থায়ী সম্পদ', 'Asset'));
            return `
              <div class="setting-row" style="padding:8px 0;">
                <div>
                  <div class="setting-title" style="font-size:0.87rem;">${U().escapeHtml(it.name)}</div>
                  <div class="setting-sub">${sub}</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-weight:800;color:${it.side === 'liability' ? 'var(--expense)' : 'var(--income)'};font-variant-numeric:tabular-nums;">
                    ${it.side === 'liability' ? '−' : '+'}${U().formatMoney(val)}
                  </div>
                  <button type="button" class="section-action" style="font-size:0.72rem;color:var(--expense);" data-nw-del="${it.id}">${L('মুছুন', 'Delete')}</button>
                </div>
              </div>
            `;
          }).join('') : `<div class="setting-sub" style="text-align:center;padding:8px 0;">${L('স্বর্ণ, জমি, এফডিআর বা ব্যাংক লোন যোগ করুন', 'Add gold, property, FDR, or loans')}</div>`}
        </div>
      </div>
    `);

    document.getElementById('v30-nw-add-btn').onclick = () => {
      document.getElementById('v30-nw-form').classList.toggle('hidden');
    };
    const kindSel = document.getElementById('v30-nw-kind');
    kindSel.onchange = () => {
      const isGold = kindSel.value === 'gold';
      document.getElementById('v30-nw-gold-fields').classList.toggle('hidden', !isGold);
      document.getElementById('v30-nw-val-field').classList.toggle('hidden', isGold);
    };
    document.getElementById('v30-gold-save').onclick = async () => {
      const r = round2(U().safeNum(document.getElementById('v30-gold-rate').value));
      if (r <= 0) return;
      await S().saveSetting('v30GoldRateVori', r);
      U().toast(L('স্বর্ণের রেট আপডেট হয়েছে', 'Gold rate updated'));
      openNetWorthModal();
    };
    document.getElementById('v30-nw-form').onsubmit = async (e) => {
      e.preventDefault();
      const kind = kindSel.value;
      const name = document.getElementById('v30-nw-name').value.trim();
      const vori = U().safeNum(document.getElementById('v30-nw-vori').value);
      const ana = U().safeNum(document.getElementById('v30-nw-ana').value);
      const value = round2(U().safeNum(document.getElementById('v30-nw-val').value));
      if (!name) return;
      if (kind === 'gold' && (vori + ana) <= 0) { U().toast(L('ভরি বা আনা লিখুন', 'Enter vori or ana')); return; }
      if (kind !== 'gold' && value <= 0) { U().toast(L('সঠিক মূল্য লিখুন', 'Enter valid amount')); return; }
      const next = [...getSettingArr('v30Assets'), {
        id: U().uid('ast'),
        kind,
        side: kind === 'loan' ? 'liability' : 'asset',
        name,
        vori,
        ana,
        value
      }];
      await S().saveSetting('v30Assets', next);
      U().toast(L('সম্পদ তালিকায় যুক্ত হয়েছে', 'Saved to Net Worth'));
      openNetWorthModal();
    };
    document.querySelectorAll('[data-nw-del]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-nw-del');
        const prev = getSettingArr('v30Assets');
        await S().saveSetting('v30Assets', prev.filter((x) => x.id !== id));
        U().toast(L('আইটেম মুছে ফেলা হয়েছে', 'Removed'), async () => {
          await S().saveSetting('v30Assets', prev);
          openNetWorthModal();
        });
        openNetWorthModal();
      };
    });
  }

  /* =========================================================
     10. 24-HOUR "IMPULSE BUY" WISHLIST
     ========================================================= */
  function formatCooldown(msLeft) {
    if (msLeft <= 0) return L('২৪ ঘণ্টা পূর্ণ', '24h Complete');
    const hrs = Math.floor(msLeft / 3600000);
    const mins = Math.floor((msLeft % 3600000) / 60000);
    return isEn() ? `${hrs}h ${mins}m left` : `${U().toDigits(hrs)} ঘণ্টা ${U().toDigits(mins)} মি. বাকি`;
  }

  function openWishlistModal() {
    const items = getSettingArr('v30Wishlist');
    const savedTotal = round2(items.filter((x) => x.status === 'resisted').reduce((s, x) => s + U().safeNum(x.price), 0));
    const active = items.filter((x) => x.status === 'waiting');
    const done = items.filter((x) => x.status !== 'waiting').slice(0, 8);
    const now = Date.now();

    U().openModal(L('২৪-ঘণ্টার Impulse Buy উইশলিস্ট', '24-Hour Impulse Buy Wishlist'), `
      <div class="v30-sf-wrap no-translate">
        <div class="v30-sf-hero">
          <div class="v30-sf-row">
            <div>
              <div class="setting-sub">${L('অপ্রয়োজনীয় খরচ থেকে বেঁচেছে', 'Saved from Impulse Buys')}</div>
              <div class="v30-sf-big" style="color:var(--income);">${U().formatMoney(savedTotal)}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="v30-wl-add-btn">+ ${L('লক করুন', 'Lock Item')}</button>
          </div>
          <div class="setting-sub" style="margin-top:6px;">
            ${L('শখের কিছু কেনার আগে ২৪ ঘণ্টা লক করে রাখুন—পরদিন ভেবে সিদ্ধান্ত নিন।', 'Lock tempting buys for 24 hours, then decide with a cool head.')}
          </div>
        </div>

        <form id="v30-wl-form" class="v30-sf-card hidden">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${L('কী কিনতে চান?', 'Item Name')}</label>
              <input type="text" id="v30-wl-name" class="form-control" placeholder="${L('যেমন: স্মার্টওয়াচ, হেডফোন', 'e.g. Smartwatch, Earbuds')}" required />
            </div>
            <div class="form-group">
              <label class="form-label">${L('দাম (৳)', 'Price')}</label>
              <input type="number" step="any" min="1" id="v30-wl-price" class="form-control" placeholder="2500" required />
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block btn-sm">${L('২৪ ঘণ্টার জন্য লক করুন', 'Lock for 24 Hours')}</button>
        </form>

        ${active.length ? active.map((it) => {
          const left = Number(it.unlockAt || 0) - now;
          const ready = left <= 0;
          return `
            <div class="v30-sf-card">
              <div class="v30-sf-row">
                <div>
                  <div style="font-weight:700;font-size:0.93rem;">${U().escapeHtml(it.name)}</div>
                  <div style="font-weight:800;color:var(--primary);font-variant-numeric:tabular-nums;margin-top:2px;">${U().formatMoney(it.price)}</div>
                </div>
                <span class="v30-timer-pill ${ready ? 'is-ready' : ''}">${svg('clock')} ${formatCooldown(left)}</span>
              </div>
              ${ready ? `<div class="setting-sub" style="margin-top:7px;color:var(--text);font-weight:600;">${L('এখনো কি এটা আসলেই দরকার?', 'Do you still truly need this?')}</div>` : ''}
              <div style="display:flex;gap:7px;margin-top:10px;">
                <button type="button" class="btn btn-primary btn-sm" style="flex:1;background:#059669;" data-wl-resist="${it.id}">${L('না, কিনিনি (টাকা বাঁচল)', 'Skipped (Saved)')}</button>
                <button type="button" class="btn btn-secondary btn-sm" data-wl-buy="${it.id}">${L('কিনেছি', 'Bought')}</button>
              </div>
            </div>
          `;
        }).join('') : `<div class="empty-state"><div class="empty-state-text">${L('এখন কোনো লক করা উইশলিস্ট আইটেম নেই।', 'No active cooldown items right now.')}</div></div>`}

        ${done.length ? `
          <div class="v30-sf-card">
            <strong style="font-size:0.84rem;display:block;margin-bottom:6px;">${L('পূর্বের সিদ্ধান্ত', 'Past Decisions')}</strong>
            ${done.map((it) => `
              <div class="setting-row" style="padding:7px 0;">
                <div>
                  <div style="font-weight:600;font-size:0.85rem;">${U().escapeHtml(it.name)}</div>
                  <div class="setting-sub">${it.status === 'resisted' ? L('কেনেননি — টাকা বেঁচেছে', 'Skipped — Money saved') : L('কেনা হয়েছে', 'Purchased')}</div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <strong style="color:${it.status === 'resisted' ? 'var(--income)' : 'var(--text-muted)'};font-variant-numeric:tabular-nums;">${U().formatMoney(it.price)}</strong>
                  <button type="button" class="v30-sf-x" data-wl-del="${it.id}" aria-label="${L('মুছুন', 'Delete')}">×</button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `);

    document.getElementById('v30-wl-add-btn').onclick = () => {
      document.getElementById('v30-wl-form').classList.toggle('hidden');
    };
    document.getElementById('v30-wl-form').onsubmit = async (e) => {
      e.preventDefault();
      const name = document.getElementById('v30-wl-name').value.trim();
      const price = round2(U().safeNum(document.getElementById('v30-wl-price').value));
      if (!name || price <= 0) return;
      const next = [{
        id: U().uid('wl'),
        name,
        price,
        status: 'waiting',
        createdAt: Date.now(),
        unlockAt: Date.now() + (24 * 60 * 60 * 1000)
      }, ...getSettingArr('v30Wishlist')];
      await S().saveSetting('v30Wishlist', next);
      U().toast(L('২৪ ঘণ্টার জন্য লক করা হয়েছে', 'Locked for 24 hours'));
      openWishlistModal();
    };
    document.querySelectorAll('[data-wl-resist]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-wl-resist');
        const list = getSettingArr('v30Wishlist').map((x) => x.id === id ? { ...x, status: 'resisted', decidedAt: Date.now() } : x);
        await S().saveSetting('v30Wishlist', list);
        U().haptic(16);
        U().toast(L('দারুণ সিদ্ধান্ত! টাকা বেঁচে গেছে', 'Smart move! Money saved'));
        openWishlistModal();
      };
    });
    document.querySelectorAll('[data-wl-buy]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-wl-buy');
        const list = getSettingArr('v30Wishlist');
        const item = list.find((x) => x.id === id);
        if (!item) return;
        const next = list.map((x) => x.id === id ? { ...x, status: 'bought', decidedAt: Date.now() } : x);
        await S().saveSetting('v30Wishlist', next);
        const defWal = S().getAccountWallets()[0];
        await App.Core.saveTransaction({
          id: U().uid('tx'),
          accountId: S().activeAccountId,
          type: 'expense',
          amount: item.price,
          categoryId: 'cat_exp_shopping',
          walletId: defWal ? defWal.id : 'wal_cash',
          toWalletId: '',
          date: U().todayISO(),
          note: `${item.name} #Wishlist`,
          tags: ['#Wishlist'],
          receiptImage: '',
          createdAt: new Date().toISOString()
        });
        U().toast(L('খরচে যোগ করা হয়েছে', 'Logged to expenses'));
        if (App.UI) App.UI.refreshAll();
        openWishlistModal();
      };
    });
    document.querySelectorAll('[data-wl-del]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-wl-del');
        const prev = getSettingArr('v30Wishlist');
        await S().saveSetting('v30Wishlist', prev.filter((x) => x.id !== id));
        openWishlistModal();
      };
    });
  }

  /* =========================================================
     11. SUBSCRIPTION & PACK RENEWAL TRACKER
     ========================================================= */
  const SUB_CYCLES = [
    { key: 'weekly', days: 7, factorMonth: 4.33, bn: 'সাপ্তাহিক (৭ দিন)', en: 'Weekly (7d)' },
    { key: 'biweekly', days: 15, factorMonth: 2, bn: '১৫ দিন', en: '15 Days' },
    { key: 'monthly', days: 30, factorMonth: 1, bn: 'মাসিক (৩০ দিন)', en: 'Monthly (30d)' },
    { key: 'quarterly', days: 90, factorMonth: 0.333, bn: '৩ মাস', en: 'Quarterly' },
    { key: 'yearly', days: 365, factorMonth: 1 / 12, bn: 'বার্ষিক (১ বছর)', en: 'Yearly' }
  ];

  function getUpcomingSubs(withinDays = 3) {
    return getSettingArr('v30Subscriptions')
      .map((s) => ({ ...s, daysLeft: diffDaysFromToday(s.nextDate) }))
      .filter((s) => s.daysLeft <= withinDays)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }

  function openSubscriptionsModal() {
    const subs = getSettingArr('v30Subscriptions')
      .map((s) => ({ ...s, daysLeft: diffDaysFromToday(s.nextDate) }))
      .sort((a, b) => a.daysLeft - b.daysLeft);
    const wallets = S().getAccountWallets();

    const monthlyTotal = round2(subs.reduce((sum, s) => {
      const cyc = SUB_CYCLES.find((c) => c.key === s.cycle) || SUB_CYCLES[2];
      return sum + (U().safeNum(s.amount) * cyc.factorMonth);
    }, 0));

    U().openModal(L('সাবস্ক্রিপশন ও প্যাক ট্র্যাকার', 'Subscriptions & Packs'), `
      <div class="v30-sf-wrap no-translate">
        <div class="v30-sf-hero">
          <div class="v30-sf-row">
            <div>
              <div class="setting-sub">${L('মাসিক মোট সাবস্ক্রিপশন খরচ', 'Est. Monthly Cost')}</div>
              <div class="v30-sf-big">${U().formatMoney(monthlyTotal)}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="v30-sub-add-btn">+ ${L('নতুন প্যাক', 'Add')}</button>
          </div>
          <div class="setting-sub" style="margin-top:4px;">${L('বার্ষিক আনুমানিক:', 'Yearly total:')} <strong>${U().formatMoney(round2(monthlyTotal * 12))}</strong></div>
        </div>

        <form id="v30-sub-form" class="v30-sf-card hidden">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${L('সার্ভিস / প্যাকের নাম', 'Service / Pack')}</label>
              <input type="text" id="v30-sub-name" class="form-control" placeholder="${L('যেমন: ওয়াইফাই, ডেটা প্যাক, নেটফ্লিক্স', 'e.g. WiFi, Data Pack, Netflix')}" required />
            </div>
            <div class="form-group">
              <label class="form-label">${L('খরচ (৳)', 'Cost')}</label>
              <input type="number" step="any" min="1" id="v30-sub-amt" class="form-control" placeholder="500" required />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${L('মেয়াদ', 'Cycle')}</label>
              <select id="v30-sub-cycle" class="form-control">
                ${SUB_CYCLES.map((c) => `<option value="${c.key}" ${c.key === 'monthly' ? 'selected' : ''}>${isEn() ? c.en : c.bn}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${L('পরবর্তী রিনিউ তারিখ', 'Next Renewal')}</label>
              <input type="date" id="v30-sub-date" class="form-control" value="${addDaysISO(U().todayISO(), 30)}" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">${L('ওয়ালেট', 'Wallet')}</label>
            <select id="v30-sub-wal" class="form-control">
              ${wallets.map((w) => `<option value="${w.id}">${U().escapeHtml(w.name)}</option>`).join('')}
            </select>
          </div>
          <button type="submit" class="btn btn-primary btn-block btn-sm">${L('সাবস্ক্রিপশন সেভ করুন', 'Save Subscription')}</button>
        </form>

        ${subs.length ? subs.map((s) => {
          const cyc = SUB_CYCLES.find((c) => c.key === s.cycle) || SUB_CYCLES[2];
          const pillCls = s.daysLeft <= 2 ? 'is-urgent' : (s.daysLeft <= 7 ? '' : 'is-ready');
          const dLabel = s.daysLeft < 0
            ? (isEn() ? `${Math.abs(s.daysLeft)}d overdue` : `${U().toDigits(Math.abs(s.daysLeft))} দিন মেয়াদোত্তীর্ণ`)
            : (s.daysLeft === 0 ? L('আজ শেষ', 'Due today')
              : (isEn() ? `${s.daysLeft}d left` : `${U().toDigits(s.daysLeft)} দিন বাকি`));
          return `
            <div class="v30-sf-card">
              <div class="v30-sf-row">
                <div>
                  <div style="font-weight:700;font-size:0.93rem;">${U().escapeHtml(s.name)}</div>
                  <div class="setting-sub">${isEn() ? cyc.en : cyc.bn} · ${U().formatDateBn(s.nextDate)}</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-weight:800;font-variant-numeric:tabular-nums;">${U().formatMoney(s.amount)}</div>
                  <span class="v30-timer-pill ${pillCls}" style="margin-top:3px;">${dLabel}</span>
                </div>
              </div>
              <div style="display:flex;gap:8px;margin-top:10px;">
                <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-sub-renew="${s.id}">${L('রিনিউ ও খরচ যোগ', 'Renew & Log')}</button>
                <button type="button" class="btn btn-secondary btn-sm" style="color:var(--expense);" data-sub-del="${s.id}">${L('মুছুন', 'Delete')}</button>
              </div>
            </div>
          `;
        }).join('') : `<div class="empty-state"><div class="empty-state-text">${L('ওয়াইফাই, মোবাইল প্যাক, নেটফ্লিক্স বা কোর্সের মেয়াদ ট্র্যাক করুন।', 'Track WiFi, mobile packs, streaming, and recurring subscriptions.')}</div></div>`}
      </div>
    `);

    document.getElementById('v30-sub-add-btn').onclick = () => {
      document.getElementById('v30-sub-form').classList.toggle('hidden');
    };
    document.getElementById('v30-sub-form').onsubmit = async (e) => {
      e.preventDefault();
      const name = document.getElementById('v30-sub-name').value.trim();
      const amount = round2(U().safeNum(document.getElementById('v30-sub-amt').value));
      if (!name || amount <= 0) return;
      const next = [...getSettingArr('v30Subscriptions'), {
        id: U().uid('sub'),
        name,
        amount,
        cycle: document.getElementById('v30-sub-cycle').value,
        nextDate: document.getElementById('v30-sub-date').value || U().todayISO(),
        walletId: document.getElementById('v30-sub-wal').value
      }];
      await S().saveSetting('v30Subscriptions', next);
      U().toast(L('সাবস্ক্রিপশন যুক্ত হয়েছে', 'Subscription saved'));
      openSubscriptionsModal();
    };
    document.querySelectorAll('[data-sub-renew]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-sub-renew');
        const list = getSettingArr('v30Subscriptions');
        const item = list.find((x) => x.id === id);
        if (!item) return;
        const cyc = SUB_CYCLES.find((c) => c.key === item.cycle) || SUB_CYCLES[2];
        item.nextDate = addDaysISO(U().todayISO(), cyc.days);
        await S().saveSetting('v30Subscriptions', list);
        await App.Core.saveTransaction({
          id: U().uid('tx'),
          accountId: S().activeAccountId,
          type: 'expense',
          amount: item.amount,
          categoryId: 'cat_exp_mobile',
          walletId: item.walletId || (S().getAccountWallets()[0] && S().getAccountWallets()[0].id) || 'wal_cash',
          toWalletId: '',
          date: U().todayISO(),
          note: `${item.name} (${L('রিনিউ', 'Renewal')})`,
          tags: [],
          receiptImage: '',
          createdAt: new Date().toISOString()
        });
        U().haptic(14);
        U().toast(L('রিনিউ হয়েছে ও খরচে যোগ হয়েছে', 'Renewed and logged to expenses'));
        if (App.UI) App.UI.refreshAll();
        openSubscriptionsModal();
      };
    });
    document.querySelectorAll('[data-sub-del]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-sub-del');
        const prev = getSettingArr('v30Subscriptions');
        await S().saveSetting('v30Subscriptions', prev.filter((x) => x.id !== id));
        U().toast(L('সাবস্ক্রিপশন মুছে ফেলা হয়েছে', 'Subscription deleted'), async () => {
          await S().saveSetting('v30Subscriptions', prev);
          openSubscriptionsModal();
        });
        openSubscriptionsModal();
      };
    });
  }

  /* =========================================================
     12. MULTI-CURRENCY CONVERTER & RATE MANAGER
     ========================================================= */
  function openCurrencyModal() {
    const rates = getFxRates();
    const updatedAt = (S().settings && S().settings.v30FxUpdatedAt) || '';

    U().openModal(L('মাল্টি-কারেন্সি কনভার্টার', 'Multi-Currency Converter'), `
      <div class="v30-sf-wrap no-translate">
        <div class="v30-sf-hero">
          <div class="form-row">
            <div class="form-group" style="margin-bottom:8px;">
              <label class="form-label">${L('পরিমাণ', 'Amount')}</label>
              <input type="number" step="any" id="v30-fx-amt" class="form-control" value="100" />
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <label class="form-label">${L('মুদ্রা', 'Currency')}</label>
              <select id="v30-fx-from" class="form-control">
                ${Object.keys(CURRENCY_LABELS).filter((c) => c !== 'BDT').map((c) => `<option value="${c}">${CURRENCY_LABELS[c]}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="v30-sf-kpi" style="text-align:center;margin-bottom:10px;">
            <div class="v30-sf-kpi-lbl">${L('বাংলাদেশি টাকায় (BDT)', 'In Bangladeshi Taka (BDT)')}</div>
            <div id="v30-fx-res" class="v30-sf-big" style="color:var(--primary);margin-top:3px;">${U().formatMoneyVisible(round2(100 * rates.USD))}</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" id="v30-fx-log" class="btn btn-primary btn-sm" style="flex:1;">${L('হিসাবে যোগ করুন', 'Log Transaction')}</button>
            <button type="button" id="v30-fx-sync" class="btn btn-secondary btn-sm">${svg('refresh')} ${L('লাইভ রেট', 'Live Rates')}</button>
          </div>
          ${updatedAt ? `<div class="setting-sub" style="text-align:center;margin-top:7px;">${L('আপডেট:', 'Updated:')} ${U().formatDateBn(updatedAt.slice(0, 10))}</div>` : ''}
        </div>

        <div class="v30-sf-card">
          <strong style="font-size:0.86rem;display:block;margin-bottom:8px;">${L('কাস্টম রেট (১ ইউনিট = কত টাকা)', 'Exchange Rates (1 Unit = BDT)')}</strong>
          ${Object.keys(DEFAULT_FX_RATES).filter((c) => c !== 'BDT').map((code) => `
            <div class="setting-row" style="padding:7px 0;">
              <span style="font-weight:700;font-size:0.86rem;">1 ${CURRENCY_LABELS[code]}</span>
              <input type="number" step="any" class="form-control v30-rate-inp" data-code="${code}" value="${rates[code]}" style="width:105px;min-height:34px;padding:2px 8px;text-align:right;font-weight:700;" />
            </div>
          `).join('')}
          <button type="button" id="v30-fx-save-rates" class="btn btn-secondary btn-block btn-sm" style="margin-top:10px;">${L('কাস্টম রেট সেভ করুন', 'Save Custom Rates')}</button>
        </div>
      </div>
    `);

    const amtEl = document.getElementById('v30-fx-amt');
    const fromEl = document.getElementById('v30-fx-from');
    const resEl = document.getElementById('v30-fx-res');
    const calc = () => {
      const a = U().safeNum(amtEl.value);
      const c = fromEl.value;
      const bdt = round2(a * Number(rates[c] || 1));
      resEl.textContent = U().formatMoneyVisible(bdt);
      return { a, c, bdt };
    };
    amtEl.oninput = calc;
    fromEl.onchange = calc;

    document.getElementById('v30-fx-log').onclick = () => {
      const { a, c, bdt } = calc();
      if (bdt <= 0) return;
      U().closeModal();
      App.UI.openTransactionModal();
      setTimeout(() => {
        const txA = document.getElementById('tx-amount');
        const txN = document.getElementById('tx-note');
        if (txA) txA.value = String(bdt);
        if (txN) txN.value = `(${a} ${c})`;
      }, 90);
    };
    document.getElementById('v30-fx-sync').onclick = async () => {
      const ok = await refreshOnlineFxRates();
      if (ok) openCurrencyModal();
    };
    document.getElementById('v30-fx-save-rates').onclick = async () => {
      const next = { ...rates, BDT: 1 };
      document.querySelectorAll('.v30-rate-inp').forEach((inp) => {
        const v = round2(U().safeNum(inp.value));
        if (v > 0) next[inp.getAttribute('data-code')] = v;
      });
      await S().saveSetting('v30FxRates', next);
      U().toast(L('রেট সেভ হয়েছে', 'Rates saved'));
      openCurrencyModal();
    };
  }

  /* =========================================================
     13. UI INJECTION (TOOLS TAB, RECORDS TAB & NOTIFICATION BELL)
     ========================================================= */
  function injectPowerToolsSection() {
    const toolsView = document.getElementById('view-tools');
    if (!toolsView || document.getElementById('v30-power-tools-section')) return;

    const envCnt = getSettingArr('v30Envelopes').filter((e) => !e.accountId || e.accountId === S().activeAccountId).length;
    const wlCnt = getSettingArr('v30Wishlist').filter((w) => w.status === 'waiting').length;
    const subCnt = getSettingArr('v30Subscriptions').length;

    const sec = document.createElement('div');
    sec.id = 'v30-power-tools-section';
    sec.className = 'no-translate';
    sec.style.marginTop = '16px';
    sec.innerHTML = `
      <div class="section-header" style="margin-top:0;">
        <span class="section-title">${L('স্মার্ট মানি ও পাওয়ার টুলস', 'Smart Money & Power Tools')}</span>
      </div>
      <div class="tools-grid">
        <button type="button" class="tool-tile" onclick="App.SmartFinance.openEnvelopesModal()">
          <div class="tool-tile-icon" style="background:rgba(16,185,129,0.14);color:#10b981;">${svg('envelope')}</div>
          <div class="tool-tile-title">${L('ডিজিটাল খাম', 'Digital Envelopes')}</div>
          <div class="tool-tile-sub">${envCnt ? `${U().toDigits(envCnt)} ${L('টি খাম ও রোলওভার', 'envelopes')}` : L('বাজেট খাম ও রোলওভার', 'Budget & rollover')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.SmartFinance.openNetWorthModal()">
          <div class="tool-tile-icon" style="background:rgba(59,130,246,0.14);color:#3b82f6;">${svg('networth')}</div>
          <div class="tool-tile-title">${L('নেট ওয়ার্থ', 'Net Worth')}</div>
          <div class="tool-tile-sub">${L('সম্পদ, স্বর্ণ ও মোট গ্রাফ', 'Assets, gold & trend')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.SmartFinance.openWishlistModal()">
          <div class="tool-tile-icon" style="background:rgba(245,158,11,0.15);color:#f59e0b;">${svg('hourglass')}</div>
          <div class="tool-tile-title">${L('২৪-ঘণ্টা উইশলিস্ট', '24h Wishlist')}</div>
          <div class="tool-tile-sub">${wlCnt ? `${U().toDigits(wlCnt)} ${L('টি লক করা আছে', 'locked items')}` : L('অপ্রয়োজনীয় খরচ ঠেকান', 'Impulse buy guard')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.SmartFinance.openSubscriptionsModal()">
          <div class="tool-tile-icon" style="background:rgba(139,92,246,0.14);color:#8b5cf6;">${svg('repeat')}</div>
          <div class="tool-tile-title">${L('সাবস্ক্রিপশন', 'Subscriptions')}</div>
          <div class="tool-tile-sub">${subCnt ? `${U().toDigits(subCnt)} ${L('টি সক্রিয় প্যাক', 'active packs')}` : L('ওয়াইফাই ও প্যাক মেয়াদ', 'Renewal countdown')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.SmartFinance.openHeatmapModal()">
          <div class="tool-tile-icon" style="background:rgba(239,68,68,0.14);color:#ef4444;">${svg('flame')}</div>
          <div class="tool-tile-title">${L('খরচের হিটম্যাপ', 'Spend Heatmap')}</div>
          <div class="tool-tile-sub">${L('দৈনিক খরচের রঙিন ক্যালেন্ডার', 'Color intensity calendar')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.SmartFinance.openDeepSearchModal()">
          <div class="tool-tile-icon" style="background:rgba(14,165,233,0.14);color:#0ea5e9;">${svg('search')}</div>
          <div class="tool-tile-title">${L('ডিপ সার্চ', 'Deep Search')}</div>
          <div class="tool-tile-sub">${L('মাল্টি-ফিল্টার ও সেভড সার্চ', 'Combined & saved filters')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.SmartFinance.openCurrencyModal()">
          <div class="tool-tile-icon" style="background:rgba(20,184,166,0.14);color:#14b8a6;">${svg('globe')}</div>
          <div class="tool-tile-title">${L('মাল্টি-কারেন্সি', 'Multi-Currency')}</div>
          <div class="tool-tile-sub">USD / EUR / SAR ↔ BDT</div>
        </button>
      </div>
    `;
    toolsView.insertBefore(sec, toolsView.firstChild);
  }

  function injectRecordsQuickChips() {
    const viewTx = document.getElementById('view-transactions');
    if (!viewTx || document.getElementById('v30-rec-deep-chip')) return;
    const chipBar = viewTx.querySelector('.chip-bar');
    if (!chipBar) return;

    const deepBtn = document.createElement('button');
    deepBtn.type = 'button';
    deepBtn.id = 'v30-rec-deep-chip';
    deepBtn.className = 'chip no-translate';
    deepBtn.innerHTML = `${svg('search')} ${L('ডিপ সার্চ', 'Deep Search')}`;
    deepBtn.onclick = () => openDeepSearchModal();

    const hmBtn = document.createElement('button');
    hmBtn.type = 'button';
    hmBtn.id = 'v30-rec-hm-chip';
    hmBtn.className = 'chip no-translate';
    hmBtn.innerHTML = `${svg('flame')} ${L('হিটম্যাপ', 'Heatmap')}`;
    hmBtn.onclick = () => openHeatmapModal();

    chipBar.appendChild(deepBtn);
    chipBar.appendChild(hmBtn);
  }

  function installSubscriptionBellHook() {
    if (!App.NotifCenter) return;
    if (typeof App.NotifCenter.refreshBadge === 'function') {
      const origRef = App.NotifCenter.refreshBadge.bind(App.NotifCenter);
      App.NotifCenter.refreshBadge = function () {
        origRef();
        const due = getUpcomingSubs(3);
        const badge = document.getElementById('v28-notif-badge');
        if (badge && due.length > 0) {
          const cur = badge.classList.contains('hidden') ? 0 : (parseInt(badge.textContent, 10) || 0);
          const next = cur + due.length;
          badge.textContent = next > 9 ? '9+' : String(next);
          badge.classList.remove('hidden');
        }
      };
    }
    if (typeof App.NotifCenter.open === 'function') {
      const origOpen = App.NotifCenter.open.bind(App.NotifCenter);
      App.NotifCenter.open = function () {
        origOpen();
        const due = getUpcomingSubs(3);
        const body = document.getElementById('modal-body');
        if (!body || !due.length || document.getElementById('v30-sub-notif')) return;
        const box = document.createElement('div');
        box.id = 'v30-sub-notif';
        box.className = 'no-translate';
        box.innerHTML = `
          <div class="v28-notif-sec-title">
            <span>${L('আসন্ন সাবস্ক্রিপশন রিনিউয়াল', 'Upcoming Renewals')} (${U().toDigits(due.length)})</span>
            <button type="button" class="section-action" style="font-size:0.78rem;" onclick="App.SmartFinance.openSubscriptionsModal()">${L('সব দেখুন', 'View')}</button>
          </div>
          <div class="card" style="padding:10px 12px;border-left:4px solid var(--primary);">
            ${due.map((s, idx) => `
              <div style="display:flex;justify-content:space-between;padding:4px 0;font-size:0.84rem;${idx > 0 ? 'border-top:1px solid var(--border);' : ''}">
                <strong>${U().escapeHtml(s.name)} (${U().formatMoneyVisible(s.amount)})</strong>
                <span style="color:var(--expense);font-weight:700;">${s.daysLeft <= 0 ? L('আজ / মেয়াদোত্তীর্ণ', 'Due now') : `${U().toDigits(s.daysLeft)} ${L('দিন বাকি', 'd left')}`}</span>
              </div>
            `).join('')}
          </div>
        `;
        body.appendChild(box);
      };
    }
  }

  /* =========================================================
     14. PUBLIC API & BOOTSTRAP
     ========================================================= */
  App.SmartFinance = Object.assign(App.SmartFinance || {}, {
    openDeepSearchModal,
    openHeatmapModal,
    openEnvelopesModal,
    openNetWorthModal,
    openWishlistModal,
    openSubscriptionsModal,
    openCurrencyModal,
    getFxRates,
    computeNetWorthSnapshot,
    computeEnvelopeMonthStats,
    resetState() {
      deepState = {
        query: '',
        type: 'all',
        walletId: 'all',
        categoryId: 'all',
        range: '90d',
        dateFrom: '',
        dateTo: '',
        minAmt: '',
        maxAmt: '',
        hasReceipt: false
      };
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    installUndoCountdownBar();
    installSubscriptionBellHook();

    if (App.UI && typeof App.UI.openTransactionModal === 'function') {
      const origTx = App.UI.openTransactionModal.bind(App.UI);
      App.UI.openTransactionModal = function (txId = null, prefillDate = null) {
        origTx(txId, prefillDate);
        enhanceTransactionModal(txId);
      };
    }

    if (App.Tools && typeof App.Tools.renderTools === 'function') {
      const origTools = App.Tools.renderTools.bind(App.Tools);
      App.Tools.renderTools = function () {
        origTools();
        injectPowerToolsSection();
      };
    }

    if (App.Finance && typeof App.Finance.renderTransactions === 'function') {
      const origRecs = App.Finance.renderTransactions.bind(App.Finance);
      App.Finance.renderTransactions = function () {
        origRecs();
        injectRecordsQuickChips();
      };
    }
  });
})();
