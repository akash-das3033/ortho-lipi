/* =========================================================
   হিসাব প্রো v2.0 — Finance Modules: Date-Grouped Filters,
   Custom Cycle Monthly/Yearly/Custom Reports, Summary Card,
   Budgets, Savings & Debt Manager (WhatsApp Reminder)
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;
  const IC = () => App.Icons;

  const txFilter = {
    search: '',
    type: 'all',
    categoryId: 'all',
    walletId: 'all',
    dateFrom: '',
    dateTo: '',
    datePreset: 'all', // all | today | 7d | month | prevMonth | custom
    minAmt: '',
    maxAmt: '',
    sortBy: 'newest',  // newest | oldest | amt_desc | amt_asc
    showAdvanced: false,
    groupBy: 'date',      // date | category | wallet
    onlyDuplicates: false,
    onlyReceipts: false,
    pageLimit: 60
  };

  let dupBannerDismissed = false;
  const SAVED_VIEWS_KEY = 'ortholipi_v358_saved_views_v1';
  function getSavedRecordViews() {
    try {
      const accId = (S() && S().activeAccountId) || 'default';
      const all = JSON.parse(localStorage.getItem(SAVED_VIEWS_KEY) || '{}') || {};
      return Array.isArray(all[accId]) ? all[accId] : [];
    } catch (_) { return []; }
  }
  function saveRecordViewsList(list) {
    try {
      const accId = (S() && S().activeAccountId) || 'default';
      const all = JSON.parse(localStorage.getItem(SAVED_VIEWS_KEY) || '{}') || {};
      all[accId] = (list || []).slice(0, 10);
      localStorage.setItem(SAVED_VIEWS_KEY, JSON.stringify(all));
    } catch (_) {}
  }

  /* Exact chronological Running Balance map matching S().getWalletBalance(walletId) */
  function computeWalletRunningBalanceMap(walletId) {
    const map = new Map();
    if (!walletId || walletId === 'all') return map;
    const wal = S().getWallet(walletId);
    let bal = wal ? U().safeNum(wal.initialBalance) : 0;
    const allTx = S().getAccountTransactions()
      .filter((t) => t.walletId === walletId || t.toWalletId === walletId)
      .slice()
      .sort((a, b) => `${a.date || ''}${a.createdAt || ''}`.localeCompare(`${b.date || ''}${b.createdAt || ''}`));
    allTx.forEach((t) => {
      const amt = U().safeNum(t.amount);
      if (t.type === 'income' && t.walletId === walletId) bal += amt;
      else if (t.type === 'expense' && t.walletId === walletId) bal -= amt;
      else if (t.type === 'transfer') {
        if (t.walletId === walletId) bal -= amt;
        if (t.toWalletId === walletId) bal += amt;
      }
      bal = Math.round(bal * 100) / 100;
      map.set(t.id, bal);
    });
    return map;
  }

  /* Precision duplicate detector: same date + type + amount + category + wallet (ignores split slices) */
  function detectDuplicateTxIds(txList) {
    const buckets = new Map();
    txList.forEach((t) => {
      if (t.splitGroupId) return;
      const key = `${t.date || ''}|${t.type || ''}|${U().safeNum(t.amount)}|${t.categoryId || ''}|${t.walletId || ''}`;
      const arr = buckets.get(key) || [];
      arr.push(t.id);
      buckets.set(key, arr);
    });
    const dupIds = new Set();
    buckets.forEach((arr) => {
      if (arr.length >= 2) arr.forEach((id) => dupIds.add(id));
    });
    return dupIds;
  }

  /* Smart search operators (>500, >=1000, <200, <=300, =150) combined with free text */
  function parseSmartSearchQuery(raw) {
    let text = String(raw || '').trim();
    const ops = [];
    text = text.replace(/(>=|<=|>|<|=)\s*(\d+(?:\.\d+)?)/g, (_, op, numStr) => {
      const val = parseFloat(numStr);
      if (Number.isFinite(val)) ops.push({ op, val });
      return ' ';
    }).replace(/\s+/g, ' ').trim().toLowerCase();
    return { text, ops };
  }

  let recSelectMode = false;
  const recSelectedIds = new Set();

  function isRecEn() {
    return Boolean(S() && S().settings && S().settings.appLang === 'en');
  }
  function RL(bn, en) {
    return isRecEn() ? en : bn;
  }
  const REC_EN_MAP = {
    'নগদ টাকা': 'Cash', 'বিকাশ': 'bKash', 'নগদ': 'Nagad', 'ব্যাংক': 'Bank', 'রকেট': 'Rocket', 'উপায়': 'Upay',
    'খাবার ও বাজার': 'Food & Grocery', 'যাতায়াত': 'Transport', 'বাসা ভাড়া ও বিল': 'Rent & Bills',
    'কেনাকাটা': 'Shopping', 'চিকিৎসা': 'Medical', 'পড়াশোনা': 'Education', 'মোবাইল ও ইন্টারনেট': 'Mobile & Internet',
    'অন্যান্য ব্যয়': 'Other Expense', 'বেতন / টিউশনি': 'Salary / Tuition', 'ব্যবসা': 'Business',
    'পরিবার থেকে প্রাপ্ত': 'Family Support', 'বোনাস / উপহার': 'Bonus / Gift', 'অন্যান্য আয়': 'Other Income',
    'সাধারণ': 'General', 'অজানা ওয়ালেট': 'Unknown Wallet', 'অন্যান্য': 'Other'
  };
  function trRecLabel(raw) {
    const s = String(raw || '').trim();
    if (!s || !isRecEn()) return s;
    if (REC_EN_MAP[s]) return REC_EN_MAP[s];
    if (App.I18n && typeof App.I18n.t === 'function') return App.I18n.t(s) || s;
    return s;
  }
  function recCurrSym() {
    const st = S() && S().settings;
    return (st && st.currencySymbol) || '৳';
  }
  function recFmtPlain(val) {
    const st = (S() && S().settings) || {};
    const n = Math.round((Number(val) || 0) * 100) / 100;
    const abs = Math.abs(Math.abs(n) < 0.005 ? 0 : n);
    const loc = st.numberFormat === 'intl' ? 'en-US' : 'en-IN';
    const str = abs.toLocaleString(loc, { maximumFractionDigits: 2 });
    const wantBn = Boolean(st.bnDigits && (st.bnDigitsManual === true || (!isRecEn() && st.bnDigitsManual !== false)));
    return (wantBn && U() && typeof U().toDigits === 'function') ? U().toDigits(str) : str;
  }
  function recFmtMoney(val) {
    const isPriv = Boolean(S() && S().settings && S().settings.privacyMode);
    if (isPriv) return '••••';
    const n = Math.round((Number(val) || 0) * 100) / 100;
    const num = Math.abs(n) < 0.005 ? 0 : n;
    return `${num < 0 ? '-' : ''}${recCurrSym()}${recFmtPlain(num)}`;
  }
  function recFmtSignedHtml(val, type) {
    const isPriv = Boolean(S() && S().settings && S().settings.privacyMode);
    if (isPriv) return '••••';
    const sign = type === 'income' ? '+' : (type === 'expense' ? '-' : '');
    return `${sign}<span class="v355-cur-sym">${U().escapeHtml(recCurrSym())}</span>${U().escapeHtml(recFmtPlain(val))}`;
  }
  function recFormatTime(t) {
    if (!t || !t.createdAt) return '';
    try {
      const d = new Date(t.createdAt);
      if (Number.isNaN(d.getTime())) return '';
      let h = d.getHours();
      const m = String(d.getMinutes()).padStart(2, '0');
      if (isRecEn()) {
        const ap = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        return `${String(h).padStart(2, '0')}:${m} ${ap}`;
      }
      const period = h < 5 ? 'রাত' : (h < 12 ? 'সকাল' : (h < 16 ? 'দুপুর' : (h < 18 ? 'বিকাল' : (h < 20 ? 'সন্ধ্যা' : 'রাত'))));
      h = h % 12 || 12;
      return `${period} ${String(h).padStart(2, '0')}:${m}`;
    } catch (_) { return ''; }
  }
  function recResolveCatTone(t, catName) {
    if (t.type === 'transfer') return { ico: 'transfer', tone: 'blue' };
    const hay = `${catName || ''} ${t.note || ''}`.toLowerCase();
    if (/(খাবার|বাজার|নাস্তা|চকলেট|চা|কফি|হোটেল|রেস্টুরেন্ট|ভাত|বিরিয়ানি|মিল|food|grocery|meal|tea|coffee|snack|lunch|dinner|breakfast)/.test(hay)) {
      return { ico: 'food', tone: 'amber' };
    }
    if (/(পড়াশোনা|টিউশন|টিউশনি|কলেজ|স্কুল|বই|খাতা|কলম|ফর্ম|পরীক্ষা|এডমিশন|admission|tuition|study|book|exam|fee|course|edu)/.test(hay)) {
      return { ico: 'edu', tone: 'violet' };
    }
    if (/(যাতায়াত|ভাড়া|রিকশা|বাস|ট্রেন|সিএনজি|বাইক|তেল|অটো|ticket|transport|bus|train|uber|pathao|fuel|travel|ride)/.test(hay) && !/(বাসা\s*ভাড়া|রুম\s*ভাড়া|house\s*rent|room\s*rent)/.test(hay)) {
      return { ico: 'transport', tone: 'cyan' };
    }
    if (/(বাসা|রুম|মেস|বিদ্যুৎ|গ্যাস|পানি|ওয়াইফাই|বিল|rent|bill|electric|gas|water|wifi|utility|mess)/.test(hay)) {
      return { ico: 'homeRent', tone: 'indigo' };
    }
    if (/(মোবাইল|ইন্টারনেট|রিচার্জ|সিম|মিনিট|এমবি|mobile|internet|recharge|data|sim|net|gp|robi|teletalk)/.test(hay)) {
      return { ico: 'mobile', tone: 'sky' };
    }
    if (/(চিকিৎসা|ওষুধ|ডাক্তার|হাসপাতাল|টেস্ট|মেডিকেল|medical|health|doctor|medicine|hospital|pharmacy)/.test(hay)) {
      return { ico: 'health', tone: 'rose' };
    }
    if (/(কেনাকাটা|শপিং|জামা|শার্ট|প্যান্ট|জুতা|পোশাক|shop|shopping|cloth|shoe|dress|gift|market)/.test(hay)) {
      return { ico: 'shopping', tone: 'pink' };
    }
    if (/(পরিবার|মা|বাবা|ভাই|বোন|বাসা\s*থেকে|family|mom|dad|mother|father|brother|sister|parent)/.test(hay)) {
      return { ico: 'family', tone: 'teal' };
    }
    if (/(বেতন|আয়|বোনাস|উপহার|salary|payroll|bonus|earning|wage|stipend)/.test(hay)) {
      return { ico: 'salary', tone: 'emerald' };
    }
    if (/(ব্যবসা|দোকান|বিক্রি|লাভ|ক্যাশব্যাক|business|profit|sale|cashback|commission)/.test(hay)) {
      return { ico: 'business', tone: 'emerald' };
    }
    return t.type === 'income'
      ? { ico: 'salary', tone: 'emerald' }
      : { ico: 'other', tone: 'rose' };
  }
  function getPrevMonthKeySafe(ym) {
    const [y, m] = String(ym || U().currentMonthKey()).split('-').map((n) => parseInt(n, 10));
    const d = new Date(y || new Date().getFullYear(), (m || 1) - 2, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }
  function getMonthRangeSafe(ym) {
    if (S() && typeof S().getCycleRange === 'function') return S().getCycleRange(ym);
    const [y, m] = String(ym).split('-').map((n) => parseInt(n, 10));
    const lastDay = new Date(y, m, 0).getDate();
    return { start: `${ym}-01`, end: `${ym}-${String(lastDay).padStart(2, '0')}` };
  }

  const reportState = {
    mode: 'monthly',
    monthKey: '',
    year: new Date().getFullYear(),
    chartType: 'expense',
    customFrom: '',
    customTo: '',
    customType: 'all',
    customCategoryId: 'all',
    customWalletId: 'all'
  };

  const debtFilter = { tab: 'open' };
  let budgetMonthKey = '';

  /* =======================================================
     OFFLINE SVG CHARTS & PERCENTAGE BARS
     ======================================================= */
  function buildDonutSVG(items, total, centerLabel) {
    if (!items.length || total <= 0) {
      return `<div class="empty-state" style="padding:18px 8px;">
        <div class="empty-state-text">${RL('গ্রাফ দেখানোর মতো পর্যাপ্ত ডেটা নেই।', 'Not enough data to render chart.')}</div>
      </div>`;
    }

    const size = 186;
    const cx = size / 2;
    const cy = size / 2;
    const r = 68;
    const strokeW = 24;
    const circumference = 2 * Math.PI * r;
    let offset = 0;

    const segments = items.map((item) => {
      const frac = item.amount / total;
      const dash = Math.max(frac * circumference, 0.5);
      const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="transparent"
        stroke="${item.color}" stroke-width="${strokeW}"
        stroke-dasharray="${dash.toFixed(2)} ${circumference.toFixed(2)}"
        stroke-dashoffset="${(-offset).toFixed(2)}"
        transform="rotate(-90 ${cx} ${cy})" />`;
      offset += dash;
      return seg;
    }).join('');

    return `
      <div class="chart-wrap">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-label="${RL('ক্যাটাগরি গ্রাফ', 'Category Chart')}">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="transparent" stroke="var(--surface-2)" stroke-width="${strokeW}" />
          ${segments}
          <text x="${cx}" y="${cy - 6}" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">${U().escapeHtml(centerLabel)}</text>
          <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="var(--text)" font-size="13.5" font-weight="700">${U().escapeHtml(recFmtMoney(total))}</text>
        </svg>
        <div class="chart-legend">
          ${items.slice(0, 8).map((item) => {
            const pct = Math.round((item.amount / total) * 100);
            const lbl = trRecLabel(item.name);
            return `
              <div class="legend-item">
                <span class="legend-dot" style="background:${item.color};"></span>
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                  ${U().escapeHtml(lbl)} (${pct}%)
                </span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function buildYearlyBarSVG(monthlyData) {
    const maxVal = Math.max(1, ...monthlyData.map((m) => Math.max(m.income, m.expense)));
    const shortBn = ['জা', 'ফে', 'মা', 'এ', 'মে', 'জু', 'জুলা', 'আ', 'সে', 'অ', 'ন', 'ডি'];
    const shortEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const shortMonths = isRecEn() ? shortEn : shortBn;
    const width = 360;
    const height = 165;
    const chartBottom = 136;
    const chartTop = 18;
    const usableH = chartBottom - chartTop;
    const groupW = width / 12;

    const bars = monthlyData.map((m, idx) => {
      const xBase = idx * groupW + 4;
      const barW = Math.max(6, (groupW - 10) / 2);
      const incH = Math.max(m.income > 0 ? 3 : 0, Math.round((m.income / maxVal) * usableH));
      const expH = Math.max(m.expense > 0 ? 3 : 0, Math.round((m.expense / maxVal) * usableH));

      return `
        <g style="cursor:pointer;" onclick="App.Finance.selectReportMonth('${U().escapeHtml(m.key)}')">
          <rect x="${(xBase - 2).toFixed(1)}" y="8" width="${(groupW - 2).toFixed(1)}" height="${height - 10}" fill="transparent" />
          <rect x="${xBase.toFixed(1)}" y="${(chartBottom - incH).toFixed(1)}" width="${barW.toFixed(1)}" height="${incH}" rx="2.5" fill="#10b981" />
          <rect x="${(xBase + barW + 2).toFixed(1)}" y="${(chartBottom - expH).toFixed(1)}" width="${barW.toFixed(1)}" height="${expH}" rx="2.5" fill="#f43f5e" />
          <text x="${(xBase + barW).toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="var(--text-muted)" font-size="9" font-weight="600">${shortMonths[idx]}</text>
        </g>
      `;
    }).join('');

    return `
      <div class="chart-wrap">
        <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;display:block;" aria-label="${RL('বাৎসরিক আয়-ব্যয় গ্রাফ', 'Yearly Cash Flow Chart')}">
          <line x1="0" y1="${chartBottom}" x2="${width}" y2="${chartBottom}" stroke="var(--border)" stroke-width="1" />
          ${bars}
        </svg>
        <div class="v358-cf-legend" style="width:100%;">
          <span><i style="background:#10b981;"></i>${RL('আয়', 'Income')}</span>
          <span><i style="background:#f43f5e;"></i>${RL('ব্যয়', 'Expense')}</span>
          <span class="v358-cf-hint">${RL('মাসে ট্যাপ করুন', 'Tap any month')}</span>
        </div>
      </div>
    `;
  }

  function buildPercentageBarsHTML(items, total) {
    if (!items.length || total <= 0) {
      return `<div class="empty-state-text" style="text-align:center;padding:12px;">${RL('কোনো ক্যাটাগরি ডেটা নেই।', 'No category data.')}</div>`;
    }
    return items.map((item) => {
      const pct = ((item.amount / total) * 100).toFixed(1);
      return `
        <div class="pct-row">
          <div class="pct-top">
            <span style="display:flex;align-items:center;gap:6px;">${IC().render(item.icon, 'ui-svg ui-svg-sm')} ${U().escapeHtml(trRecLabel(item.name))}</span>
            <span>${U().escapeHtml(recFmtMoney(item.amount))} (${pct}%)</span>
          </div>
          <div class="pct-track">
            <div class="pct-fill" style="width:${Math.min(Number(pct), 100)}%;background:${item.color};"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function groupByCategory(txList, type) {
    const map = {};
    let total = 0;
    txList.forEach((t) => {
      if (t.type !== type) return;
      const amt = U().safeNum(t.amount);
      total += amt;
      if (!map[t.categoryId]) {
        const cat = S().getCategory(t.categoryId);
        map[t.categoryId] = {
          categoryId: t.categoryId,
          name: cat.name,
          icon: cat.icon || 'svg:other',
          color: cat.color || (type === 'income' ? '#10b981' : '#ef4444'),
          amount: 0
        };
      }
      map[t.categoryId].amount += amt;
    });
    return { items: Object.values(map).sort((a, b) => b.amount - a.amount), total };
  }

  function exportTransactionsCSV(txList, filenamePrefix) {
    if (!txList.length) {
      U().toast(RL('এক্সপোর্ট করার মতো কোনো লেনদেন নেই', 'No transactions to export'));
      return;
    }
    const headers = isRecEn()
      ? ['Date', 'Type', 'Category', 'Wallet', 'Amount', 'Note', 'Tags']
      : ['তারিখ', 'ধরন', 'ক্যাটাগরি', 'ওয়ালেট', 'পরিমাণ (টাকা)', 'নোট', 'ট্যাগ'];
    const typeMap = isRecEn()
      ? { income: 'Income', expense: 'Expense', transfer: 'Transfer' }
      : { income: 'আয়', expense: 'ব্যয়', transfer: 'ট্রান্সফার' };

    const rows = txList.map((t) => {
      const rawCat = t.type === 'transfer' ? RL('ওয়ালেট ট্রান্সফার', 'Wallet Transfer') : ((S().getCategory(t.categoryId) || {}).name || RL('অন্যান্য', 'Other'));
      const cat = trRecLabel(rawCat);
      const w1 = trRecLabel((S().getWallet(t.walletId) || {}).name || '');
      const w2 = trRecLabel((S().getWallet(t.toWalletId) || {}).name || '');
      const wal = t.type === 'transfer' ? `${w1} -> ${w2}` : w1;
      const tags = App.Premium ? App.Premium.getTxTags(t).join(' ') : '';
      return [t.date, typeMap[t.type] || t.type, cat, wal, U().safeNum(t.amount), t.note || '', tags]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',');
    });

    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    U().downloadFile(`${filenamePrefix}_${U().todayISO()}.csv`, csv, 'text/csv;charset=utf-8;');
    U().toast(RL(`${txList.length}টি লেনদেন CSV ফাইলে ডাউনলোড হয়েছে`, `Exported ${txList.length} transactions to CSV`));
  }

  /* =======================================================
     APP.FINANCE MODULE
     ======================================================= */
  App.Finance = {
    _getBaseFilteredTransactions() {
      const all = S().getAccountTransactions();
      const parsedQ = parseSmartSearchQuery(txFilter.search);
      const q = parsedQ.text;
      const ops = parsedQ.ops;
      const minV = txFilter.minAmt !== '' && txFilter.minAmt !== null ? Number(txFilter.minAmt) : null;
      const maxV = txFilter.maxAmt !== '' && txFilter.maxAmt !== null ? Number(txFilter.maxAmt) : null;

      return all.filter((t) => {
        if (txFilter.categoryId !== 'all' && t.categoryId !== txFilter.categoryId) return false;
        if (txFilter.walletId !== 'all' && t.walletId !== txFilter.walletId && t.toWalletId !== txFilter.walletId) return false;
        if (txFilter.dateFrom && String(t.date || '') < txFilter.dateFrom) return false;
        if (txFilter.dateTo && String(t.date || '') > txFilter.dateTo) return false;
        if (txFilter.onlyReceipts && !t.receiptImage) return false;
        const amtNum = U().safeNum(t.amount);
        if (minV !== null && !Number.isNaN(minV) && amtNum < minV) return false;
        if (maxV !== null && !Number.isNaN(maxV) && amtNum > maxV) return false;

        for (let i = 0; i < ops.length; i += 1) {
          const { op, val } = ops[i];
          if (op === '>' && !(amtNum > val)) return false;
          if (op === '>=' && !(amtNum >= val)) return false;
          if (op === '<' && !(amtNum < val)) return false;
          if (op === '<=' && !(amtNum <= val)) return false;
          if (op === '=' && Math.abs(amtNum - val) > 0.005) return false;
        }

        if (q) {
          const rawCat = String((S().getCategory(t.categoryId) || {}).name || '');
          const rawWal = String((S().getWallet(t.walletId) || {}).name || '');
          const catName = `${rawCat} ${trRecLabel(rawCat)}`.toLowerCase();
          const walName = `${rawWal} ${trRecLabel(rawWal)}`.toLowerCase();
          const note = String(t.note || '').toLowerCase();
          const tags = (App.Premium ? App.Premium.getTxTags(t).join(' ') : '').toLowerCase();
          const amt = String(t.amount);
          const dt = String(t.date || '');
          if (!catName.includes(q) && !walName.includes(q) && !note.includes(q) && !tags.includes(q) && !amt.includes(q) && !dt.includes(q)) {
            return false;
          }
        }
        return true;
      });
    },

    getFilteredTransactions() {
      const base = this._getBaseFilteredTransactions();
      let typed = txFilter.type === 'all' ? base : base.filter((t) => t.type === txFilter.type);
      if (txFilter.onlyDuplicates) {
        const dupIds = detectDuplicateTxIds(typed);
        typed = typed.filter((t) => dupIds.has(t.id));
      }
      const list = typed.slice();
      if (txFilter.sortBy === 'oldest') {
        list.sort((a, b) => `${a.date || ''}${a.createdAt || ''}`.localeCompare(`${b.date || ''}${b.createdAt || ''}`));
      } else if (txFilter.sortBy === 'amt_desc') {
        list.sort((a, b) => U().safeNum(b.amount) - U().safeNum(a.amount));
      } else if (txFilter.sortBy === 'amt_asc') {
        list.sort((a, b) => U().safeNum(a.amount) - U().safeNum(b.amount));
      } else {
        list.sort((a, b) => `${b.date || ''}${b.createdAt || ''}`.localeCompare(`${a.date || ''}${a.createdAt || ''}`));
      }
      return list;
    },

    _buildTopCatBreakdownHtml(filtered) {
      const esc = (s) => U().escapeHtml(String(s || ''));
      const targetType = txFilter.type === 'income' ? 'income' : 'expense';
      const byCat = new Map();
      let total = 0;
      filtered.forEach((t) => {
        if (t.type !== targetType) return;
        const amt = U().safeNum(t.amount);
        if (amt <= 0) return;
        total += amt;
        const cid = t.categoryId || 'other';
        const cur = byCat.get(cid) || { id: cid, amt: 0 };
        cur.amt += amt;
        byCat.set(cid, cur);
      });
      if (total <= 0 || !byCat.size) return '';
      const sorted = Array.from(byCat.values()).sort((a, b) => b.amt - a.amt);
      const top3 = sorted.slice(0, 3);
      const palette = targetType === 'income'
        ? ['#059669', '#0284c7', '#7c3aed', '#94a3b8']
        : ['#e11d48', '#f59e0b', '#6366f1', '#94a3b8'];
      const topSum = top3.reduce((s, x) => s + x.amt, 0);
      const restAmt = Math.max(0, total - topSum);
      const segs = top3.map((it, idx) => {
        const cObj = S().getCategory(it.id) || {};
        return {
          id: it.id,
          name: trRecLabel(cObj.name || RL('অন্যান্য', 'Other')),
          pct: Math.max(1, Math.round((it.amt / total) * 100)),
          color: palette[idx]
        };
      });

      return `
        <div class="v357-cat-break no-translate">
          <div class="v357-cb-track" aria-hidden="true">
            ${segs.map((sg) => `<span style="width:${sg.pct}%;background:${sg.color};"></span>`).join('')}
            ${restAmt > 0 ? `<span style="width:${Math.max(1, Math.round((restAmt / total) * 100))}%;background:${palette[3]};"></span>` : ''}
          </div>
          <div class="v357-cb-legend">
            ${segs.map((sg) => `
              <button type="button" class="v357-cb-chip${txFilter.categoryId === sg.id ? ' is-on' : ''}" onclick="App.Finance.toggleCategoryChip('${esc(sg.id)}')">
                <i style="background:${sg.color};"></i>
                <span>${esc(sg.name)}</span>
                <b>${sg.pct}%</b>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    },

    _buildWalletStripHtml(wallets) {
      if (!wallets || !wallets.length) return '';
      const esc = (s) => U().escapeHtml(String(s || ''));
      let allBal = 0;
      const items = wallets.map((w) => {
        const bal = (S() && typeof S().getWalletBalance === 'function')
          ? U().safeNum(S().getWalletBalance(w.id))
          : U().safeNum(w.initialBalance);
        allBal += bal;
        return { id: w.id, name: trRecLabel(w.name || RL('ওয়ালেট', 'Wallet')), bal };
      });
      return `
        <div class="v357-wal-strip no-translate" role="tablist">
          <button type="button" class="v357-wal-chip${txFilter.walletId === 'all' ? ' active' : ''}" onclick="App.Finance.setTxFilter('walletId', 'all')">
            <span class="v357-wc-name">${RL('সব ওয়ালেট', 'All Wallets')}</span>
            <strong class="v357-wc-bal">${esc(recFmtMoney(allBal))}</strong>
          </button>
          ${items.map((w) => `
            <button type="button" class="v357-wal-chip${txFilter.walletId === w.id ? ' active' : ''}" onclick="App.Finance.toggleWalletChip('${esc(w.id)}')">
              <span class="v357-wc-name">${esc(w.name)}</span>
              <strong class="v357-wc-bal">${esc(recFmtMoney(w.bal))}</strong>
            </button>
          `).join('')}
          <button type="button" class="v357-wal-chip is-manage" onclick="if(App.UI&&App.UI.openWalletsModal)App.UI.openWalletsModal();">
            <span class="v357-wc-name">${RL('ওয়ালেট', 'Wallets')}</span>
            <strong class="v357-wc-bal">${RL('ম্যানেজ ↗', 'Manage ↗')}</strong>
          </button>
        </div>
      `;
    },

    _buildActiveFilterChipsHtml() {
      const chips = [];
      const esc = (s) => U().escapeHtml(String(s || ''));
      if (txFilter.datePreset && txFilter.datePreset !== 'all') {
        const presetNames = {
          today: RL('আজ', 'Today'),
          '7d': RL('গত ৭ দিন', 'Last 7 Days'),
          month: RL('এই মাস', 'This Month'),
          prevMonth: RL('গত মাস', 'Last Month'),
          custom: (txFilter.dateFrom && txFilter.dateFrom === txFilter.dateTo)
            ? U().formatDateBn(txFilter.dateFrom)
            : `${txFilter.dateFrom || '…'} → ${txFilter.dateTo || '…'}`
        };
        chips.push({ key: 'date', lbl: presetNames[txFilter.datePreset] || `${txFilter.dateFrom} → ${txFilter.dateTo}` });
      }
      if (txFilter.categoryId !== 'all') {
        const c = S().getCategory(txFilter.categoryId);
        chips.push({ key: 'categoryId', lbl: trRecLabel((c && c.name) || txFilter.categoryId) });
      }
      if (txFilter.walletId !== 'all') {
        const w = S().getWallet(txFilter.walletId);
        chips.push({ key: 'walletId', lbl: trRecLabel((w && w.name) || txFilter.walletId) });
      }
      if (txFilter.minAmt !== '' || txFilter.maxAmt !== '') {
        const sym = recCurrSym();
        const rangeTxt = (txFilter.minAmt !== '' && txFilter.maxAmt !== '')
          ? `${sym}${txFilter.minAmt} – ${sym}${txFilter.maxAmt}`
          : (txFilter.minAmt !== '' ? `${sym}${txFilter.minAmt}+` : `≤ ${sym}${txFilter.maxAmt}`);
        chips.push({ key: 'amt', lbl: rangeTxt });
      }
      if (txFilter.onlyReceipts) chips.push({ key: 'receipts', lbl: RL('শুধু রসিদ ছবি', 'Receipts Only') });
      if (txFilter.onlyDuplicates) chips.push({ key: 'duplicates', lbl: RL('সম্ভাব্য ডুপ্লিকেট', 'Possible Duplicates') });
      const canSaveView = chips.length > 0 || Boolean(txFilter.search.trim()) || txFilter.type !== 'all';
      if (!chips.length && !canSaveView) return '';
      return `
        <div class="v356-active-filters no-translate">
          ${chips.map((c) => `
            <button type="button" class="v356-af-chip" onclick="App.Finance.clearSingleFilter('${c.key}')">
              <span>${esc(c.lbl)}</span><span class="v356-af-x">×</span>
            </button>
          `).join('')}
          ${canSaveView ? `<button type="button" class="v358-save-view-btn" onclick="App.Finance.saveCurrentRecordView()">${RL('+ ভিউ সেভ', '+ Save View')}</button>` : ''}
          ${chips.length ? `<button type="button" class="v356-af-reset" onclick="App.Finance.resetTxFilters()">${RL('সব রিসেট', 'Reset All')}</button>` : ''}
        </div>
      `;
    },

    _detectLinkedModuleBadge(t, catName, tags) {
      const hay = `${t.note || ''} ${catName || ''} ${(tags || []).join(' ')}`.toLowerCase();
      if (/(#মেস|মেস\s*জমা|আমার\s*মেস|\bmess\b)/.test(hay) && App.Mess && typeof App.Mess.open === 'function') {
        return { kind: 'mess', lbl: RL('মেস ↗', 'Mess ↗') };
      }
      if (/(#টিউশন|টিউশনি|\btuition\b)/.test(hay) && App.Tuition && typeof App.Tuition.open === 'function') {
        return { kind: 'tuition', lbl: RL('টিউশন ↗', 'Tuition ↗') };
      }
      if (/(দেনা|পাওনা|কিস্তি|\bdebt\b|\bloan\b)/.test(hay)) {
        return { kind: 'debts', lbl: RL('দেনা ↗', 'Debts ↗') };
      }
      return null;
    },

    _renderExecutiveLedgerHtml(filtered) {
      const esc = (s) => U().escapeHtml(String(s || ''));
      if (!filtered.length) {
        const hasAny = Boolean(txFilter.search || txFilter.type !== 'all' || txFilter.categoryId !== 'all' || txFilter.walletId !== 'all' || txFilter.dateFrom || txFilter.dateTo || txFilter.minAmt !== '' || txFilter.maxAmt !== '');
        return `
          <div class="v356-empty-card no-translate">
            <div class="v356-empty-ico">${IC().render('svg:list', 'ui-svg')}</div>
            <div class="v356-empty-title">${hasAny ? RL('কোনো মিল পাওয়া যায়নি', 'No matching transactions') : RL('এখনো কোনো লেনদেন নেই', 'No transactions yet')}</div>
            <div class="v356-empty-sub">${hasAny ? RL('ফিল্টার বা সার্চ শব্দ বদলে আবার চেষ্টা করুন', 'Try adjusting your filters or search keyword') : RL('নিচের + বাটনে চাপ দিয়ে প্রথম হিসাব যোগ করুন', 'Tap the + button below to log your first entry')}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
              ${hasAny ? `<button type="button" class="v356-empty-btn" onclick="App.Finance.resetTxFilters()">${RL('সব ফিল্টার রিসেট করুন', 'Reset Filters')}</button>` : ''}
              <button type="button" class="v356-empty-btn is-sec" onclick="if(App.UI&&App.UI.openTransactionModal)App.UI.openTransactionModal();">${RL('+ নতুন হিসাব', '+ Add Entry')}</button>
            </div>
          </div>
        `;
      }

      const slice = filtered.slice(0, txFilter.pageLimit);
      const isDateSorted = txFilter.sortBy === 'newest' || txFilter.sortBy === 'oldest';
      const groupMode = txFilter.groupBy || 'date';
      const showRunBal = txFilter.walletId !== 'all' && isDateSorted;
      const runBalMap = showRunBal ? computeWalletRunningBalanceMap(txFilter.walletId) : null;
      const dupIds = (!txFilter.onlyDuplicates && !dupBannerDismissed) ? detectDuplicateTxIds(filtered) : new Set();

      const dupBannerHtml = (!txFilter.onlyDuplicates && !dupBannerDismissed && dupIds.size >= 2) ? `
        <div class="v358-dup-banner no-translate">
          <span style="display:inline-flex;align-items:center;gap:6px;"><svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> ${RL(`${dupIds.size}টি সম্ভাব্য ডুপ্লিকেট`, `${dupIds.size} possible duplicates`)}</span>
          <div style="display:inline-flex;align-items:center;gap:5px;flex-shrink:0;">
            <button type="button" class="v358-dup-btn" onclick="App.Finance.toggleDuplicatesFilter()">${RL('যাচাই', 'Review')}</button>
            <button type="button" class="v358-dup-x" onclick="App.Finance.dismissDuplicateBanner()" aria-label="Dismiss">×</button>
          </div>
        </div>
      ` : '';

      const groupSwitchHtml = groupMode !== 'date' ? `
        <div class="v371-grp-pill-bar no-translate">
          <span>${RL('গ্রুপিং:', 'Grouped by:')} <strong>${groupMode === 'category' ? RL('ক্যাটাগরি', 'Category') : RL('ওয়ালেট', 'Wallet')}</strong></span>
          <button type="button" class="v362-link-btn" onclick="App.Finance.setRecordsGroupBy('date')">${RL('তারিখ ভিউ', 'By Date')}</button>
        </div>
      ` : '';

      const renderRow = (t) => {
        const isInc = t.type === 'income';
        const isTrf = t.type === 'transfer';
        const wal = S().getWallet(t.walletId) || {};
        const toWal = isTrf ? (S().getWallet(t.toWalletId) || {}) : null;
        const cat = isTrf ? null : (S().getCategory(t.categoryId) || {});
        const catName = isTrf ? RL('ট্রান্সফার', 'Transfer') : trRecLabel(cat.name || RL('অন্যান্য', 'Other'));
        const walName = isTrf
          ? `${trRecLabel(wal.name || '')} → ${trRecLabel((toWal && toWal.name) || '')}`
          : trRecLabel(wal.name || '');
        const title = (t.note && t.note.trim()) ? t.note.trim() : (isTrf ? walName : catName);
        const timeStr = recFormatTime(t);
        const subMeta = isDateSorted
          ? [timeStr, isTrf ? '' : walName].filter(Boolean).join(' · ')
          : [U().formatRelativeDayBn(t.date), isTrf ? '' : walName].filter(Boolean).join(' · ');
        const badge = recResolveCatTone(t, catName);
        const tags = App.Premium ? App.Premium.getTxTags(t) : [];
        const modLink = this._detectLinkedModuleBadge(t, catName, tags);
        const amtCls = isInc ? 'v303-c-inc' : (isTrf ? 'v303-c-rem' : 'v303-c-exp');
        const safeId = esc(t.id);
        const safeCatId = esc(t.categoryId || '');
        const isSel = recSelectMode && recSelectedIds.has(t.id);
        const clickFn = recSelectMode
          ? `App.Finance.toggleSelectTx('${safeId}')`
          : `App.UI.openTransactionModal('${safeId}')`;

        const innerRow = `
          <div class="tx-item v356-tx-row${isSel ? ' is-selected' : ''}" data-tx-id="${safeId}" onclick="${clickFn}">
            ${recSelectMode ? `<span class="v356-chk${isSel ? ' is-on' : ''}" aria-hidden="true">${isSel ? '✓' : ''}</span>` : ''}
            <span class="v353-cat-ico tone-${badge.tone}" aria-hidden="true">${IC().render('svg:' + badge.ico, 'ui-svg')}</span>
            <div class="v356-tx-mid">
              <div class="v356-tx-title">
                <span>${esc(title)}</span>
                ${t.receiptImage ? `<span class="v356-cam-tag" title="${RL('রিসিট ছবি আছে', 'Receipt attached')}">${IC().render('svg:camera', 'ui-svg ui-svg-sm')}</span>` : ''}
              </div>
              ${subMeta ? `<div class="v356-tx-sub">${esc(subMeta)}</div>` : ''}
              ${(tags.length || modLink) ? `
                <div class="v356-tx-tags">
                  ${tags.slice(0, 3).map((tg) => `<button type="button" class="v356-tag-pill" onclick="event.stopPropagation();App.Finance.filterByTagQuick('${esc(tg)}')">${esc(tg)}</button>`).join('')}
                  ${modLink ? `<button type="button" class="v357-mod-pill" onclick="event.stopPropagation();App.Finance.openLinkedModule('${modLink.kind}')">${esc(modLink.lbl)}</button>` : ''}
                </div>
              ` : ''}
            </div>
            <div class="v356-tx-right">
              <div class="v356-tx-amt ${amtCls}">${recFmtSignedHtml(t.amount, t.type)}</div>
              ${showRunBal && runBalMap && runBalMap.has(t.id)
                ? `<span class="v358-run-bal">${RL('ব্যালেন্স', 'Bal')}: ${esc(recFmtMoney(runBalMap.get(t.id)))}</span>`
                : (!isTrf && safeCatId
                  ? `<button type="button" class="v356-cat-pill" onclick="event.stopPropagation();App.Finance.toggleCategoryChip('${safeCatId}')">${esc(catName)}</button>`
                  : `<span class="v356-cat-pill">${esc(catName)}</span>`)}
            </div>
            ${!recSelectMode ? `
              <button type="button" class="v357-row-more" aria-label="Actions" onclick="event.stopPropagation();App.Finance.openRecordRowActions('${safeId}')">
                <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>
              </button>
            ` : ''}
          </div>
        `;

        if (recSelectMode) {
          return `<div class="v356-row-wrap">${innerRow}</div>`;
        }
        return `
          <div class="tx-swipe-wrap v356-swipe-wrap">
            <div class="tx-swipe-bg">
              <span>${IC().render('svg:copy', 'ui-svg ui-svg-sm')} ${RL('কপি', 'Copy')}</span>
              <span>${RL('মুছুন', 'Delete')} ✕</span>
            </div>
            ${innerRow}
          </div>
        `;
      };

      let listHtml = '';
      if (groupMode === 'category') {
        const cMap = new Map();
        slice.forEach((t) => {
          const cid = t.type === 'transfer' ? '__transfer__' : (t.categoryId || 'other');
          let g = cMap.get(cid);
          if (!g) {
            const cObj = cid === '__transfer__' ? null : (S().getCategory(cid) || {});
            g = { id: cid, name: cid === '__transfer__' ? RL('ট্রান্সফার', 'Transfer') : trRecLabel(cObj.name || RL('অন্যান্য', 'Other')), inc: 0, exp: 0, total: 0, items: [] };
            cMap.set(cid, g);
          }
          g.items.push(t);
          const a = U().safeNum(t.amount);
          g.total += a;
          if (t.type === 'income') g.inc += a;
          else if (t.type === 'expense') g.exp += a;
        });
        const cGroups = Array.from(cMap.values()).sort((a, b) => b.total - a.total);
        listHtml = cGroups.map((g) => `
          <div class="v356-day-block">
            <div class="v356-day-head">
              <span class="v356-day-date">${esc(g.name)} (${g.items.length})</span>
              <span class="v356-day-totals">
                ${g.inc > 0 ? `<span class="v303-c-inc">+${esc(recFmtPlain(g.inc))}</span>` : ''}
                ${g.exp > 0 ? `<span class="v303-c-exp">-${esc(recFmtPlain(g.exp))}</span>` : ''}
                <span class="v356-day-net">${esc(recFmtMoney(g.inc - g.exp))}</span>
              </span>
            </div>
            <div class="v356-day-card">${g.items.map(renderRow).join('')}</div>
          </div>
        `).join('');
      } else if (groupMode === 'wallet') {
        const wMap = new Map();
        slice.forEach((t) => {
          const wid = t.walletId || 'unknown';
          let g = wMap.get(wid);
          if (!g) {
            const wObj = S().getWallet(wid) || {};
            g = { id: wid, name: trRecLabel(wObj.name || RL('অজানা ওয়ালেট', 'Unknown Wallet')), inc: 0, exp: 0, total: 0, items: [] };
            wMap.set(wid, g);
          }
          g.items.push(t);
          const a = U().safeNum(t.amount);
          g.total += a;
          if (t.type === 'income') g.inc += a;
          else if (t.type === 'expense') g.exp += a;
        });
        const wGroups = Array.from(wMap.values()).sort((a, b) => b.total - a.total);
        listHtml = wGroups.map((g) => `
          <div class="v356-day-block">
            <div class="v356-day-head">
              <span class="v356-day-date">${esc(g.name)} (${g.items.length})</span>
              <span class="v356-day-totals">
                ${g.inc > 0 ? `<span class="v303-c-inc">+${esc(recFmtPlain(g.inc))}</span>` : ''}
                ${g.exp > 0 ? `<span class="v303-c-exp">-${esc(recFmtPlain(g.exp))}</span>` : ''}
                <span class="v356-day-net">${esc(recFmtMoney(g.inc - g.exp))}</span>
              </span>
            </div>
            <div class="v356-day-card">${g.items.map(renderRow).join('')}</div>
          </div>
        `).join('');
      } else if (!isDateSorted) {
        listHtml = `<div class="v356-day-card">${slice.map(renderRow).join('')}</div>`;
      } else {
        const groups = [];
        const gMap = new Map();
        slice.forEach((t) => {
          const k = t.date || '0000-00-00';
          let g = gMap.get(k);
          if (!g) {
            g = { date: k, inc: 0, exp: 0, items: [] };
            gMap.set(k, g);
            groups.push(g);
          }
          g.items.push(t);
          const a = U().safeNum(t.amount);
          if (t.type === 'income') g.inc += a;
          else if (t.type === 'expense') g.exp += a;
        });

        listHtml = groups.map((g) => {
          const net = g.inc - g.exp;
          return `
            <div class="v356-day-block">
              <div class="v356-day-head">
                <button type="button" class="v357-day-link" onclick="if(App.Premium&&App.Premium.openCalendarModal)App.Premium.openCalendarModal('${esc(g.date.slice(0, 7))}','${esc(g.date)}')">
                  <span>${esc(U().formatRelativeDayBn(g.date))}</span>
                </button>
                <span class="v356-day-totals">
                  ${g.inc > 0 ? `<span class="v303-c-inc">+${esc(recFmtPlain(g.inc))}</span>` : ''}
                  ${g.exp > 0 ? `<span class="v303-c-exp">-${esc(recFmtPlain(g.exp))}</span>` : ''}
                  <span class="v356-day-net">${esc(recFmtMoney(net))}</span>
                </span>
              </div>
              <div class="v356-day-card">
                ${g.items.map(renderRow).join('')}
              </div>
            </div>
          `;
        }).join('');
      }

      const rem = filtered.length - slice.length;
      const loadMoreHtml = rem > 0 ? `
        <button type="button" class="v356-load-more no-translate" onclick="App.Finance.loadMoreRecords()">
          ${RL(`আরও দেখুন (${rem}টি বাকি)`, `Load More (${rem} more)`)}
        </button>
      ` : '';

      return dupBannerHtml + groupSwitchHtml + listHtml + loadMoreHtml;
    },

    _renderBulkActionBarHtml(filtered) {
      if (!recSelectMode) return '';
      const validIds = new Set(filtered.map((t) => t.id));
      Array.from(recSelectedIds).forEach((id) => { if (!validIds.has(id)) recSelectedIds.delete(id); });
      const selCount = recSelectedIds.size;
      const allSelected = filtered.length > 0 && selCount === filtered.length;
      let selSum = 0;
      filtered.forEach((t) => { if (recSelectedIds.has(t.id)) selSum += U().safeNum(t.amount); });

      return `
        <div id="v356-bulk-bar" class="v356-bulk-bar no-translate">
          <div class="v356-bulk-top">
            <div class="v356-bulk-info">
              <strong>${RL(`${selCount}টি নির্বাচিত`, `${selCount} selected`)}</strong>
              ${selCount > 0 ? `<span>· ${U().escapeHtml(recFmtMoney(selSum))}</span>` : ''}
            </div>
            <div style="display:inline-flex;align-items:center;gap:6px;">
              <button type="button" class="v356-bulk-mini" onclick="App.Finance.toggleSelectAllRecords()">
                ${allSelected ? RL('সব বাতিল', 'Deselect All') : RL('সব সিলেক্ট', 'Select All')}
              </button>
              <button type="button" class="v356-bulk-close" onclick="App.Finance.toggleRecSelectMode(false)" aria-label="Close">×</button>
            </div>
          </div>
          <div class="v356-bulk-actions">
            <button type="button" class="v356-bulk-btn" ${selCount === 0 ? 'disabled' : ''} onclick="App.Finance.openBulkCategoryModal()">
              ${RL('ক্যাটাগরি বদলান', 'Category')}
            </button>
            <button type="button" class="v356-bulk-btn" ${selCount === 0 ? 'disabled' : ''} onclick="App.Finance.openBulkWalletModal()">
              ${RL('ওয়ালেট বদলান', 'Wallet')}
            </button>
            <button type="button" class="v356-bulk-btn is-del" ${selCount === 0 ? 'disabled' : ''} onclick="App.Finance.bulkDeleteSelected()">
              ${RL('মুছুন', 'Delete')}
            </button>
          </div>
        </div>
      `;
    },

    _refreshRecordsLiveOnly() {
      const listEl = document.getElementById('tx-filtered-list');
      if (!listEl) return;
      const base = this._getBaseFilteredTransactions();
      const filtered = this.getFilteredTransactions();

      let inc = 0; let exp = 0;
      filtered.forEach((t) => {
        if (t.type === 'income') inc += U().safeNum(t.amount);
        else if (t.type === 'expense') exp += U().safeNum(t.amount);
      });
      const net = inc - exp;
      const ratioPct = inc > 0 ? Math.min(100, Math.round((exp / inc) * 100)) : (exp > 0 ? 100 : 0);
      const ratioRaw = inc > 0 ? Math.round((exp / inc) * 100) : 0;
      const ratioCls = (inc <= 0 && exp > 0) || ratioRaw >= 95 ? 'is-danger' : (ratioRaw >= 70 ? 'is-warn' : 'is-ok');

      const counts = { all: base.length, income: 0, expense: 0, transfer: 0 };
      base.forEach((t) => { if (counts[t.type] !== undefined) counts[t.type] += 1; });

      const elI = document.getElementById('tx-sum-inc');
      const elE = document.getElementById('tx-sum-exp');
      const elN = document.getElementById('tx-sum-net');
      const elC = document.getElementById('tx-sum-cnt');
      const elRF = document.getElementById('v356-rec-rfill');
      const elRL = document.getElementById('v356-rec-rlbl');
      const elCB = document.getElementById('v357-cat-break-host');
      if (elI) elI.textContent = recFmtMoney(inc);
      if (elE) elE.textContent = recFmtMoney(exp);
      if (elN) {
        elN.textContent = recFmtMoney(net);
        elN.classList.toggle('is-neg', net < 0);
      }
      if (elC) elC.textContent = RL(`নিট (${filtered.length}টি)`, `Net (${filtered.length})`);
      if (elRF) {
        const isPriv = Boolean(S() && S().settings && S().settings.privacyMode);
        elRF.style.width = `${isPriv ? 0 : ratioPct}%`;
        elRF.className = `v354-meter-fill ${ratioCls}`;
      }
      if (elRL) {
        const isPriv = Boolean(S() && S().settings && S().settings.privacyMode);
        elRL.textContent = isPriv
          ? '••••'
          : (inc > 0 ? RL(`${ratioRaw}% ব্যয়`, `${ratioRaw}% spent`) : (exp > 0 ? RL('আয় নেই', 'No income') : RL('কোনো হিসাব নেই', 'No activity')));
      }
      if (elCB) elCB.innerHTML = this._buildTopCatBreakdownHtml(filtered);

      ['all', 'income', 'expense', 'transfer'].forEach((k) => {
        const cEl = document.getElementById(`v356-tcnt-${k}`);
        if (cEl) cEl.textContent = String(counts[k] || 0);
      });

      const clrBtn = document.getElementById('tx-search-clr');
      if (clrBtn) clrBtn.classList.toggle('show', Boolean(txFilter.search));

      listEl.innerHTML = this._renderExecutiveLedgerHtml(filtered);

      const bulkHost = document.getElementById('v356-bulk-host');
      if (bulkHost) bulkHost.innerHTML = this._renderBulkActionBarHtml(filtered);
    },

    renderTransactions() {
      const el = document.getElementById('view-transactions');
      if (!el) return;
      const base = this._getBaseFilteredTransactions();
      const filtered = this.getFilteredTransactions();
      const esc = (s) => U().escapeHtml(String(s || ''));

      document.body.classList.toggle('v356-bulk-active', recSelectMode);

      let inc = 0; let exp = 0;
      filtered.forEach((t) => {
        if (t.type === 'income') inc += U().safeNum(t.amount);
        else if (t.type === 'expense') exp += U().safeNum(t.amount);
      });
      const net = inc - exp;

      let advCount = 0;
      if (txFilter.categoryId !== 'all') advCount += 1;
      if (txFilter.walletId !== 'all') advCount += 1;
      if (txFilter.dateFrom || txFilter.dateTo) advCount += 1;
      if (txFilter.minAmt !== '' || txFilter.maxAmt !== '') advCount += 1;
      if (txFilter.sortBy && txFilter.sortBy !== 'newest') advCount += 1;
      if (txFilter.groupBy && txFilter.groupBy !== 'date') advCount += 1;
      if (txFilter.onlyReceipts) advCount += 1;
      if (txFilter.onlyDuplicates) advCount += 1;

      const svs = getSavedRecordViews();

      el.innerHTML = `
        <div class="v356-rec-shell v371-rec-diet${recSelectMode ? ' v356-selecting' : ''}">
          <div class="v356-rec-left-col">
            <!-- ROW 1: Clean Search Pill + Filter Sheet Button + Tools Overflow Button -->
            <div class="v371-rec-bar1 no-translate">
              <div class="v355-rec-search-pill">
                <svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input type="search" id="tx-search-input" class="v355-rec-search-inp" autocomplete="off"
                  placeholder="${RL('নোট, #ট্যাগ, ক্যাটাগরি বা >500...', 'Search notes, #tags or >500...')}"
                  value="${esc(txFilter.search)}" />
                <button type="button" id="tx-search-clr" class="v303-search-clear${txFilter.search ? ' show' : ''}" aria-label="Clear">×</button>
              </div>
              <button type="button" id="tx-toggle-filter-btn" class="v371-rec-btn${advCount > 0 ? ' is-on' : ''}" onclick="App.Finance.openRecordsFilterSheet()" aria-label="${RL('ফিল্টার', 'Filters')}">
                <svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="10" y1="18" x2="14" y2="18"/></svg>
                ${advCount > 0 ? `<span>${advCount}</span>` : ''}
              </button>
              <button type="button" class="v371-rec-btn${recSelectMode ? ' is-on' : ''}" onclick="${recSelectMode ? 'App.Finance.toggleRecSelectMode(false)' : 'App.Finance.openRecordsToolsSheet()'}" aria-label="${RL('আরও টুলস', 'More Tools')}">
                ${recSelectMode ? '✓' : '<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>'}
              </button>
            </div>

            <!-- ROW 2: Slim Interactive Summary Strip (1-Tap Income / Expense / All Filter!) -->
            <div class="v371-rec-strip no-translate">
              <button type="button" class="v371-rs-tile is-inc${txFilter.type === 'income' ? ' is-picked' : ''}" onclick="App.Finance.setTxFilter('type', '${txFilter.type === 'income' ? 'all' : 'income'}')">
                <span>${RL('আয়', 'Income')}</span>
                <strong id="tx-sum-inc">${esc(recFmtMoney(inc))}</strong>
              </button>
              <button type="button" class="v371-rs-tile is-exp${txFilter.type === 'expense' ? ' is-picked' : ''}" onclick="App.Finance.setTxFilter('type', '${txFilter.type === 'expense' ? 'all' : 'expense'}')">
                <span>${RL('ব্যয়', 'Expense')}</span>
                <strong id="tx-sum-exp">${esc(recFmtMoney(exp))}</strong>
              </button>
              <button type="button" class="v371-rs-tile is-net${txFilter.type === 'all' ? ' is-picked' : ''}" onclick="App.Finance.setTxFilter('type', 'all')">
                <span id="tx-sum-cnt">${RL(`নিট (${filtered.length})`, `Net (${filtered.length})`)}</span>
                <strong id="tx-sum-net" class="${net < 0 ? 'is-neg' : ''}">${esc(recFmtMoney(net))}</strong>
              </button>
            </div>

            <!-- Desktop-only Top-3 Category Breakdown (hidden on phones to maximize transaction space!) -->
            <div id="v357-cat-break-host" class="v371-desk-only no-translate">${this._buildTopCatBreakdownHtml(filtered)}</div>

            ${svs.length ? `
              <div class="v358-saved-bar no-translate" style="margin-top:0;padding-top:2px;border:none;">
                ${svs.map((v, i) => `
                  <span class="v358-sv-pill">
                    <button type="button" class="v358-sv-go" onclick="App.Finance.applySavedRecordView(${i})">★ ${esc(v.name)}</button>
                    <button type="button" class="v358-sv-del" onclick="App.Finance.deleteSavedRecordView(${i})" aria-label="Remove">×</button>
                  </span>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="v356-rec-right-col">
            ${this._buildActiveFilterChipsHtml()}
            <div id="tx-filtered-list" class="v356-ledger-list no-translate">
              ${this._renderExecutiveLedgerHtml(filtered)}
            </div>
          </div>

          <div id="v356-bulk-host">${this._renderBulkActionBarHtml(filtered)}</div>
        </div>
      `;

      const searchInput = document.getElementById('tx-search-input');
      const clrBtn = document.getElementById('tx-search-clr');
      let txSearchTimer = null;
      if (searchInput) {
        searchInput.oninput = (e) => {
          txFilter.search = e.target.value || '';
          txFilter.pageLimit = 60;
          if (txSearchTimer) clearTimeout(txSearchTimer);
          txSearchTimer = setTimeout(() => this._refreshRecordsLiveOnly(), 75);
        };
      }
      if (clrBtn) {
        clrBtn.onclick = () => {
          txFilter.search = '';
          if (searchInput) { searchInput.value = ''; searchInput.focus(); }
          this._refreshRecordsLiveOnly();
        };
      }
    },

    openRecordsFilterSheet() {
      U().haptic(7);
      const wallets = S().getAccountWallets();
      const cats = S().categories || [];
      const esc = (s) => U().escapeHtml(String(s || ''));
      const presets = [
        ['all', RL('সব সময়', 'All Time')],
        ['today', RL('আজ', 'Today')],
        ['7d', RL('৭ দিন', '7 Days')],
        ['month', RL('এই মাস', 'This Month')],
        ['prevMonth', RL('গত মাস', 'Last Month')]
      ];

      U().openModal(
        RL('ফিল্টার ও সাজানো', 'Filter & View'),
        `
          <div class="v371-flt-sheet no-translate">
            <div>
              <label class="form-label">${RL('সময়সীমা', 'Date Range')}</label>
              <div class="v356-preset-bar" style="margin-top:4px;">
                ${presets.map(([pk, pl]) => `<button type="button" class="v356-preset-pill${txFilter.datePreset === pk ? ' active' : ''}" data-fs-pre="${pk}">${esc(pl)}</button>`).join('')}
              </div>
            </div>

            <div class="form-row">
              <div class="form-group" style="margin:0;">
                <label class="form-label">${RL('শুরু', 'From')}</label>
                <input type="date" id="v371-fs-from" class="form-control" style="min-height:38px;" value="${esc(txFilter.dateFrom)}" />
              </div>
              <div class="form-group" style="margin:0;">
                <label class="form-label">${RL('শেষ', 'To')}</label>
                <input type="date" id="v371-fs-to" class="form-control" style="min-height:38px;" value="${esc(txFilter.dateTo)}" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group" style="margin:0;">
                <label class="form-label">${RL('ধরন', 'Type')}</label>
                <select id="v371-fs-type" class="form-control" style="min-height:38px;">
                  <option value="all" ${txFilter.type === 'all' ? 'selected' : ''}>${RL('সব', 'All')}</option>
                  <option value="expense" ${txFilter.type === 'expense' ? 'selected' : ''}>${RL('ব্যয়', 'Expense')}</option>
                  <option value="income" ${txFilter.type === 'income' ? 'selected' : ''}>${RL('আয়', 'Income')}</option>
                  <option value="transfer" ${txFilter.type === 'transfer' ? 'selected' : ''}>${RL('ট্রান্সফার', 'Transfer')}</option>
                </select>
              </div>
              <div class="form-group" style="margin:0;">
                <label class="form-label">${RL('ওয়ালেট', 'Wallet')}</label>
                <select id="v371-fs-wal" class="form-control" style="min-height:38px;">
                  <option value="all">${RL('সব ওয়ালেট', 'All Wallets')}</option>
                  ${wallets.map((w) => {
                    const bal = (S() && typeof S().getWalletBalance === 'function') ? U().safeNum(S().getWalletBalance(w.id)) : U().safeNum(w.initialBalance);
                    return `<option value="${esc(w.id)}" ${txFilter.walletId === w.id ? 'selected' : ''}>${esc(trRecLabel(w.name))} (${esc(recFmtMoney(bal))})</option>`;
                  }).join('')}
                </select>
              </div>
            </div>

            <div class="form-group" style="margin:0;">
              <label class="form-label">${RL('ক্যাটাগরি', 'Category')}</label>
              <select id="v371-fs-cat" class="form-control" style="min-height:38px;">
                <option value="all">${RL('সব ক্যাটাগরি', 'All Categories')}</option>
                ${cats.map((c) => `<option value="${esc(c.id)}" ${txFilter.categoryId === c.id ? 'selected' : ''}>${esc(trRecLabel(c.name))}</option>`).join('')}
              </select>
            </div>

            <div class="form-row">
              <div class="form-group" style="margin:0;">
                <label class="form-label">${RL('সর্ট', 'Sort By')}</label>
                <select id="v371-fs-sort" class="form-control" style="min-height:38px;">
                  <option value="newest" ${txFilter.sortBy === 'newest' ? 'selected' : ''}>${RL('নতুন আগে', 'Newest First')}</option>
                  <option value="oldest" ${txFilter.sortBy === 'oldest' ? 'selected' : ''}>${RL('পুরোনো আগে', 'Oldest First')}</option>
                  <option value="amt_desc" ${txFilter.sortBy === 'amt_desc' ? 'selected' : ''}>${RL('বেশি টাকা', 'Highest Amount')}</option>
                  <option value="amt_asc" ${txFilter.sortBy === 'amt_asc' ? 'selected' : ''}>${RL('কম টাকা', 'Lowest Amount')}</option>
                </select>
              </div>
              <div class="form-group" style="margin:0;">
                <label class="form-label">${RL('গ্রুপিং', 'Group By')}</label>
                <select id="v371-fs-grp" class="form-control" style="min-height:38px;">
                  <option value="date" ${txFilter.groupBy === 'date' ? 'selected' : ''}>${RL('তারিখ', 'Date')}</option>
                  <option value="category" ${txFilter.groupBy === 'category' ? 'selected' : ''}>${RL('ক্যাটাগরি', 'Category')}</option>
                  <option value="wallet" ${txFilter.groupBy === 'wallet' ? 'selected' : ''}>${RL('ওয়ালেট', 'Wallet')}</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group" style="margin:0;">
                <label class="form-label">${RL(`ন্যূনতম (${recCurrSym()})`, `Min (${recCurrSym()})`)}</label>
                <input type="number" step="any" min="0" id="v371-fs-min" class="form-control" style="min-height:38px;" placeholder="0" value="${esc(txFilter.minAmt)}" />
              </div>
              <div class="form-group" style="margin:0;">
                <label class="form-label">${RL(`সর্বোচ্চ (${recCurrSym()})`, `Max (${recCurrSym()})`)}</label>
                <input type="number" step="any" min="0" id="v371-fs-max" class="form-control" style="min-height:38px;" placeholder="${RL('যেকোনো', 'Any')}" value="${esc(txFilter.maxAmt)}" />
              </div>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1.6fr;gap:8px;margin-top:4px;">
              <button type="button" class="btn btn-secondary btn-sm" id="v371-fs-reset">${RL('রিসেট', 'Reset')}</button>
              <button type="button" class="btn btn-primary btn-sm" id="v371-fs-apply">${RL('প্রয়োগ করুন', 'Apply Filters')}</button>
            </div>
          </div>
        `
      );

      let pickedPreset = txFilter.datePreset || 'all';
      document.querySelectorAll('[data-fs-pre]').forEach((b) => {
        b.onclick = () => {
          pickedPreset = b.getAttribute('data-fs-pre');
          document.querySelectorAll('[data-fs-pre]').forEach((x) => x.classList.toggle('active', x === b));
          const today = U().todayISO();
          const fEl = document.getElementById('v371-fs-from');
          const tEl = document.getElementById('v371-fs-to');
          if (pickedPreset === 'all') { if (fEl) fEl.value = ''; if (tEl) tEl.value = ''; }
          else if (pickedPreset === 'today') { if (fEl) fEl.value = today; if (tEl) tEl.value = today; }
          else if (pickedPreset === '7d') { if (fEl) fEl.value = U().offsetDateISO(-6); if (tEl) tEl.value = today; }
          else if (pickedPreset === 'month') { const r = getMonthRangeSafe(U().currentMonthKey()); if (fEl) fEl.value = r.start; if (tEl) tEl.value = r.end; }
          else if (pickedPreset === 'prevMonth') { const r = getMonthRangeSafe(getPrevMonthKeySafe(U().currentMonthKey())); if (fEl) fEl.value = r.start; if (tEl) tEl.value = r.end; }
        };
      });

      const fFrom = document.getElementById('v371-fs-from');
      const fTo = document.getElementById('v371-fs-to');
      if (fFrom) fFrom.onchange = () => { pickedPreset = 'custom'; };
      if (fTo) fTo.onchange = () => { pickedPreset = 'custom'; };

      document.getElementById('v371-fs-reset').onclick = () => { U().closeModal(); this.resetTxFilters(); };
      document.getElementById('v371-fs-apply').onclick = () => {
        txFilter.datePreset = pickedPreset;
        txFilter.dateFrom = (fFrom && fFrom.value) || '';
        txFilter.dateTo = (fTo && fTo.value) || '';
        txFilter.type = (document.getElementById('v371-fs-type') || {}).value || 'all';
        txFilter.walletId = (document.getElementById('v371-fs-wal') || {}).value || 'all';
        txFilter.categoryId = (document.getElementById('v371-fs-cat') || {}).value || 'all';
        txFilter.sortBy = (document.getElementById('v371-fs-sort') || {}).value || 'newest';
        txFilter.groupBy = (document.getElementById('v371-fs-grp') || {}).value || 'date';
        txFilter.minAmt = (document.getElementById('v371-fs-min') || {}).value || '';
        txFilter.maxAmt = (document.getElementById('v371-fs-max') || {}).value || '';
        txFilter.pageLimit = 60;
        U().closeModal();
        this.renderTransactions();
      };
    },

    openRecordsToolsSheet() {
      U().haptic(7);
      const tile = (ico, lbl, tone, id) => `
        <button type="button" class="v359-pro-tile" id="${id}">
          <span class="v359-pt-ico tone-${tone}">${IC().render('svg:' + ico, 'ui-svg ui-svg-sm')}</span>
          <span class="v359-pt-txt"><strong>${lbl}</strong></span>
        </button>
      `;

      U().openModal(
        RL('হিসাব টুলস ও অ্যাকশন', 'Ledger Tools & Actions'),
        `
          <div class="v359-pro-hub no-translate">
            <div class="v359-pro-grid">
              ${tile('list', RL('মাল্টি-সিলেক্ট এডিট', 'Bulk Select'), 'blue', 'v371-rt-sel')}
              ${tile('share', RL('এক্সপোর্ট (PDF/CSV)', 'Export PDF/CSV'), 'emerald', 'v371-rt-exp')}
              ${tile('chart', RL('রিপোর্টে দেখুন ↗', 'Open Reports ↗'), 'violet', 'v371-rt-rep')}
              ${tile('split', RL('স্প্লিট এন্ট্রি', 'Split Entry'), 'teal', 'v371-rt-spl')}
              ${tile('camera', RL('রসিদ গ্যালারি', 'Receipt Vault'), 'amber', 'v371-rt-rv')}
              ${tile('calendar', RL('ক্যালেন্ডার ভিউ', 'Calendar'), 'indigo', 'v371-rt-cal')}
              ${tile('tag', RL('#ট্যাগ লিস্ট', '#Tags'), 'sky', 'v371-rt-tag')}
              ${tile('repeat', RL('রিপিট এন্ট্রি', 'Recurring'), 'cyan', 'v371-rt-rec')}
              ${tile('bolt', RL('১-লাইন এন্ট্রি', '1-Line Entry'), 'amber', 'v371-rt-ql')}
              ${tile('mobile', RL('SMS পার্সার', 'SMS Parser'), 'emerald', 'v371-rt-sms')}
              ${tile('budget', RL('বাজেট', 'Budgets'), 'blue', 'v371-rt-bdg')}
              ${tile('debt', RL('দেনা-পাওনা', 'Debts'), 'rose', 'v371-rt-dbt')}
              ${tile('wallet', RL('ওয়ালেট ম্যানেজার', 'Wallets'), 'teal', 'v371-rt-wal')}
              ${tile('chart', RL('ডিপ সার্চ / হিটম্যাপ', 'Deep Search'), 'violet', 'v371-rt-ds')}
            </div>
          </div>
        `
      );

      const wire = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = () => { U().closeModal(); fn(); }; };
      wire('v371-rt-sel', () => this.toggleRecSelectMode(true));
      wire('v371-rt-exp', () => this.openRecordsExportSheet());
      wire('v371-rt-rep', () => this.jumpRecordsToReports());
      wire('v371-rt-spl', () => this.openSplitTransactionModal());
      wire('v371-rt-rv', () => this.openReceiptVaultModal());
      wire('v371-rt-cal', () => { if (App.Premium && App.Premium.openCalendarModal) App.Premium.openCalendarModal(); });
      wire('v371-rt-tag', () => { if (App.Premium && App.Premium.openTagsModal) App.Premium.openTagsModal(); });
      wire('v371-rt-rec', () => { if (App.UI && App.UI.openRecurringModal) App.UI.openRecurringModal(); });
      wire('v371-rt-ql', () => { if (App.V35 && App.V35.openQuickLine) App.V35.openQuickLine(); });
      wire('v371-rt-sms', () => { if (App.V35 && App.V35.openSmsParser) App.V35.openSmsParser(); });
      wire('v371-rt-bdg', () => this.openBudgetsModal());
      wire('v371-rt-dbt', () => this.openDebtsModal());
      wire('v371-rt-wal', () => { if (App.UI && App.UI.openWalletsModal) App.UI.openWalletsModal(); });
      wire('v371-rt-ds', () => { if (App.SmartFinance && App.SmartFinance.openDeepSearchModal) App.SmartFinance.openDeepSearchModal(); });
    },

    openRecordsWithFilter(opts = {}) {
      recSelectMode = false;
      recSelectedIds.clear();
      document.body.classList.remove('v356-bulk-active');
      txFilter.search = opts.search !== undefined ? String(opts.search) : '';
      txFilter.type = opts.type || 'all';
      txFilter.categoryId = opts.categoryId || 'all';
      txFilter.walletId = opts.walletId || 'all';
      txFilter.minAmt = opts.minAmt !== undefined ? String(opts.minAmt) : '';
      txFilter.maxAmt = opts.maxAmt !== undefined ? String(opts.maxAmt) : '';
      txFilter.sortBy = opts.sortBy || 'newest';
      txFilter.showAdvanced = false;
      txFilter.groupBy = opts.groupBy || 'date';
      txFilter.onlyDuplicates = Boolean(opts.onlyDuplicates);
      txFilter.onlyReceipts = Boolean(opts.onlyReceipts);
      txFilter.pageLimit = 60;

      const preset = opts.datePreset || 'all';
      txFilter.datePreset = preset;
      const today = U().todayISO();
      if (preset === 'today') {
        txFilter.dateFrom = today;
        txFilter.dateTo = today;
      } else if (preset === '7d') {
        txFilter.dateFrom = U().offsetDateISO(-6);
        txFilter.dateTo = today;
      } else if (preset === 'month') {
        const r = getMonthRangeSafe(U().currentMonthKey());
        txFilter.dateFrom = r.start;
        txFilter.dateTo = r.end;
      } else if (preset === 'prevMonth') {
        const r = getMonthRangeSafe(getPrevMonthKeySafe(U().currentMonthKey()));
        txFilter.dateFrom = r.start;
        txFilter.dateTo = r.end;
      } else if (preset === 'custom') {
        txFilter.dateFrom = opts.dateFrom || '';
        txFilter.dateTo = opts.dateTo || '';
      } else {
        txFilter.dateFrom = '';
        txFilter.dateTo = '';
      }

      window.__v304ExplicitTabTapAt = Date.now();
      if (App.UI && typeof App.UI.switchTab === 'function') {
        App.UI.switchTab('transactions');
      } else {
        this.renderTransactions();
      }
    },

    toggleCategoryChip(catId) {
      U().haptic(6);
      txFilter.categoryId = (txFilter.categoryId === catId) ? 'all' : catId;
      txFilter.pageLimit = 60;
      this.renderTransactions();
    },

    toggleWalletChip(walId) {
      U().haptic(6);
      txFilter.walletId = (txFilter.walletId === walId) ? 'all' : walId;
      txFilter.pageLimit = 60;
      this.renderTransactions();
    },

    filterByTagQuick(tagStr) {
      U().haptic(6);
      const t = String(tagStr || '').trim();
      if (!t) return;
      txFilter.search = (txFilter.search.trim().toLowerCase() === t.toLowerCase()) ? '' : t;
      txFilter.pageLimit = 60;
      this.renderTransactions();
    },

    openLinkedModule(kind) {
      U().haptic(8);
      if (kind === 'mess' && App.Mess && typeof App.Mess.open === 'function') {
        App.Mess.open();
      } else if (kind === 'tuition' && App.Tuition && typeof App.Tuition.open === 'function') {
        App.Tuition.open();
      } else if (kind === 'debts' && typeof this.openDebtsModal === 'function') {
        this.openDebtsModal();
      }
    },

    jumpRecordsToReports() {
      U().haptic(8);
      if (txFilter.datePreset === 'month') {
        reportState.mode = 'monthly';
        reportState.monthKey = U().currentMonthKey();
      } else if (txFilter.datePreset === 'prevMonth') {
        reportState.mode = 'monthly';
        reportState.monthKey = getPrevMonthKeySafe(U().currentMonthKey());
      } else if (txFilter.dateFrom || txFilter.dateTo) {
        reportState.mode = 'custom';
        reportState.customFrom = txFilter.dateFrom || S().getCycleRange(U().currentMonthKey()).start;
        reportState.customTo = txFilter.dateTo || U().todayISO();
        reportState.customType = txFilter.type || 'all';
        reportState.customCategoryId = txFilter.categoryId || 'all';
        reportState.customWalletId = txFilter.walletId || 'all';
      } else {
        reportState.mode = 'monthly';
        reportState.monthKey = U().currentMonthKey();
      }
      window.__v304ExplicitTabTapAt = Date.now();
      if (App.UI && typeof App.UI.switchTab === 'function') App.UI.switchTab('reports');
    },

    openRecordsExportSheet() {
      U().haptic(8);
      const list = this.getFilteredTransactions();
      const esc = (s) => U().escapeHtml(String(s || ''));
      const hasRange = Boolean(txFilter.dateFrom || txFilter.dateTo);
      const rangeKey = hasRange ? 'custom' : 'all';
      const fromD = txFilter.dateFrom || '';
      const toD = txFilter.dateTo || U().todayISO();
      const walId = txFilter.walletId || 'all';

      U().openModal(
        RL(`এক্সপোর্ট (${list.length}টি লেনদেন)`, `Export (${list.length} records)`),
        `
          <div class="v357-act-sheet no-translate">
            <button type="button" class="v357-act-row" id="v357-exp-csv">
              <span class="v357-act-ico tone-emerald">${IC().render('svg:list', 'ui-svg')}</span>
              <span class="v357-act-copy">
                <strong>${RL('ফিল্টার্ড CSV ডাউনলোড', 'Download Filtered CSV')}</strong>
                <small>${RL(`বর্তমান ফিল্টারে থাকা ${list.length}টি হিসাব (Excel সাপোর্টেড)`, `Exact ${list.length} filtered entries (UTF-8 Excel safe)`)}</small>
              </span>
            </button>
            <button type="button" class="v357-act-row" id="v357-exp-xls">
              <span class="v357-act-ico tone-blue">${IC().render('svg:chart', 'ui-svg')}</span>
              <span class="v357-act-copy">
                <strong>${RL('মাল্টি-শিট Excel ওয়ার্কবুক', 'Multi-Sheet Excel Workbook')}</strong>
                <small>${RL('সারাংশ + লেনদেন + ওয়ালেট ব্যালেন্স শিটসহ', 'Includes Summary + Transactions + Wallet sheets')}</small>
              </span>
            </button>
            <button type="button" class="v357-act-row" id="v357-exp-pdf">
              <span class="v357-act-ico tone-rose">${IC().render('svg:bank', 'ui-svg')}</span>
              <span class="v357-act-copy">
                <strong>${RL('ব্যাংক স্ট্যাটমেন্ট PDF', 'Official Bank Statement PDF')}</strong>
                <small>${RL('প্রিন্ট ও শেয়ারযোগ্য প্রফেশনাল ব্যাংক রিপোর্ট', 'Clean printable & shareable statement PDF')}</small>
              </span>
            </button>
            <button type="button" class="v357-act-row" id="v357-exp-studio">
              <span class="v357-act-ico tone-violet">${IC().render('svg:sparkles', 'ui-svg')}</span>
              <span class="v357-act-copy">
                <strong>${RL('সম্পূর্ণ এক্সপোর্ট স্টুডিও ↗', 'Open Export Studio ↗')}</strong>
                <small>${RL('কাস্টম রেঞ্জ, ওয়ালেট ও অন্যান্য ফরম্যাট', 'Custom range, wallet filter & more options')}</small>
              </span>
            </button>
          </div>
        `
      );
      const bCsv = document.getElementById('v357-exp-csv');
      const bXls = document.getElementById('v357-exp-xls');
      const bPdf = document.getElementById('v357-exp-pdf');
      const bStu = document.getElementById('v357-exp-studio');
      if (bCsv) bCsv.onclick = () => { U().closeModal(); exportTransactionsCSV(list, 'OrthoLipi_Records'); };
      if (bXls) bXls.onclick = () => {
        U().closeModal();
        if (App.CollabExport && typeof App.CollabExport.exportExcelWorkbook === 'function') {
          App.CollabExport.exportExcelWorkbook(rangeKey, fromD, toD, walId);
        } else {
          exportTransactionsCSV(list, 'OrthoLipi_Records');
        }
      };
      if (bPdf) bPdf.onclick = () => {
        U().closeModal();
        if (App.CollabExport && typeof App.CollabExport.exportBankStatementPDF === 'function') {
          App.CollabExport.exportBankStatementPDF(rangeKey, fromD, toD, walId);
        } else {
          U().toast(RL('PDF স্টুডিও প্রস্তুত হচ্ছে', 'PDF Studio unavailable'));
        }
      };
      if (bStu) bStu.onclick = () => {
        U().closeModal();
        if (App.CollabExport && typeof App.CollabExport.openExportStudioModal === 'function') {
          App.CollabExport.openExportStudioModal();
        }
      };
    },

    openRecordRowActions(txId) {
      const t = S().transactions.find((x) => x.id === txId);
      if (!t) return;
      U().haptic(7);
      const isTrf = t.type === 'transfer';
      const cat = isTrf ? null : (S().getCategory(t.categoryId) || {});
      const catName = isTrf ? RL('ট্রান্সফার', 'Transfer') : trRecLabel(cat.name || RL('অন্যান্য', 'Other'));
      const title = (t.note && t.note.trim()) ? t.note.trim() : catName;
      const esc = (s) => U().escapeHtml(String(s || ''));
      const ym = String(t.date || U().todayISO()).slice(0, 7);

      U().openModal(
        esc(title),
        `
          <div class="v357-act-sheet no-translate">
            <div class="v357-act-meta">
              <span>${esc(U().formatDateBn(t.date))} · ${esc(catName)}</span>
              <strong class="${t.type === 'income' ? 'v303-c-inc' : (isTrf ? 'v303-c-rem' : 'v303-c-exp')}">${recFmtSignedHtml(t.amount, t.type)}</strong>
            </div>
            <button type="button" class="v357-act-row" id="v357-ra-edit">
              <span class="v357-act-ico tone-blue">${IC().render('svg:note', 'ui-svg')}</span>
              <span class="v357-act-copy"><strong>${RL('এডিট করুন', 'Edit Transaction')}</strong><small>${RL('টাকা, তারিখ, নোট বা ক্যাটাগরি পরিবর্তন', 'Update amount, date, note or category')}</small></span>
            </button>
            <button type="button" class="v357-act-row" id="v357-ra-dup">
              <span class="v357-act-ico tone-teal">${IC().render('svg:copy', 'ui-svg')}</span>
              <span class="v357-act-copy"><strong>${RL('আজকের তারিখে কপি করুন', 'Duplicate to Today')}</strong><small>${RL('একই বিবরণে আজকের নতুন এন্ট্রি তৈরি হবে', 'Creates an identical entry dated today')}</small></span>
            </button>
            <button type="button" class="v357-act-row" id="v357-ra-cal">
              <span class="v357-act-ico tone-indigo">${IC().render('svg:calendar', 'ui-svg')}</span>
              <span class="v357-act-copy"><strong>${RL('এই তারিখের ক্যালেন্ডার দেখুন ↗', 'View Date in Calendar ↗')}</strong><small>${esc(U().formatDateBn(t.date))}</small></span>
            </button>
            ${!isTrf && t.categoryId ? `
              <button type="button" class="v357-act-row" id="v357-ra-cat">
                <span class="v357-act-ico tone-amber">${IC().render('svg:list', 'ui-svg')}</span>
                <span class="v357-act-copy"><strong>${RL(`শুধু "${catName}" ফিল্টার করুন`, `Filter by "${catName}"`)}</strong><small>${RL('এই ক্যাটাগরির সব লেনদেন একসাথে দেখুন', 'Show all transactions in this category')}</small></span>
              </button>
            ` : ''}
            ${!isTrf ? `
              <button type="button" class="v357-act-row" id="v357-ra-split">
                <span class="v357-act-ico tone-emerald">${IC().render('svg:split', 'ui-svg')}</span>
                <span class="v357-act-copy"><strong>${RL('এই বিল স্প্লিট করুন', 'Split Into Categories')}</strong><small>${RL('এক পেমেন্টকে একাধিক ক্যাটাগরিতে ভাগ করুন', 'Break one payment across multiple categories')}</small></span>
              </button>
            ` : ''}
            ${App.V35 && typeof App.V35.openQrReceipt === 'function' ? `
              <button type="button" class="v357-act-row" id="v357-ra-qr">
                <span class="v357-act-ico tone-violet">${IC().render('svg:share', 'ui-svg')}</span>
                <span class="v357-act-copy"><strong>${RL('ভেরিফায়েড QR রিসিট ↗', 'Verifiable QR Receipt ↗')}</strong><small>${RL('অফলাইন QR রিসিট ও শেয়ারিং', 'Generate or verify offline QR receipt')}</small></span>
              </button>
            ` : ''}
            <button type="button" class="v357-act-row is-danger" id="v357-ra-del">
              <span class="v357-act-ico tone-rose">${IC().render('svg:other', 'ui-svg')}</span>
              <span class="v357-act-copy"><strong>${RL('মুছে ফেলুন', 'Delete Transaction')}</strong><small>${RL('মুছার পর Undo দিয়ে ফিরিয়ে আনা যাবে', 'Can be restored immediately via Undo')}</small></span>
            </button>
          </div>
        `
      );
      const bEdit = document.getElementById('v357-ra-edit');
      const bDup = document.getElementById('v357-ra-dup');
      const bCal = document.getElementById('v357-ra-cal');
      const bCat = document.getElementById('v357-ra-cat');
      const bSp = document.getElementById('v357-ra-split');
      const bQr = document.getElementById('v357-ra-qr');
      if (bSp) bSp.onclick = () => { U().closeModal(); this.openSplitTransactionModal(t.id); };
      const bDel = document.getElementById('v357-ra-del');
      if (bEdit) bEdit.onclick = () => { U().closeModal(); App.UI.openTransactionModal(t.id); };
      if (bDup) bDup.onclick = () => { U().closeModal(); App.Core.duplicateTransaction(t.id); };
      if (bCal) bCal.onclick = () => { U().closeModal(); if (App.Premium && App.Premium.openCalendarModal) App.Premium.openCalendarModal(ym, t.date); };
      if (bCat) bCat.onclick = () => { U().closeModal(); this.setTxFilter('categoryId', t.categoryId); };
      if (bQr) bQr.onclick = () => { U().closeModal(); App.V35.openQrReceipt(); };
      if (bDel) bDel.onclick = () => { U().closeModal(); App.Core.deleteTransactionWithUndo(t.id); };
    },

    applyDatePreset(preset) {
      U().haptic(6);
      txFilter.datePreset = preset || 'all';
      txFilter.pageLimit = 60;
      const today = U().todayISO();
      if (preset === 'all') {
        txFilter.dateFrom = '';
        txFilter.dateTo = '';
      } else if (preset === 'today') {
        txFilter.dateFrom = today;
        txFilter.dateTo = today;
      } else if (preset === '7d') {
        txFilter.dateFrom = U().offsetDateISO(-6);
        txFilter.dateTo = today;
      } else if (preset === 'month') {
        const r = getMonthRangeSafe(U().currentMonthKey());
        txFilter.dateFrom = r.start;
        txFilter.dateTo = r.end;
      } else if (preset === 'prevMonth') {
        const r = getMonthRangeSafe(getPrevMonthKeySafe(U().currentMonthKey()));
        txFilter.dateFrom = r.start;
        txFilter.dateTo = r.end;
      }
      this.renderTransactions();
    },

    clearSingleFilter(key) {
      U().haptic(6);
      if (key === 'date') {
        txFilter.datePreset = 'all';
        txFilter.dateFrom = '';
        txFilter.dateTo = '';
      } else if (key === 'amt') {
        txFilter.minAmt = '';
        txFilter.maxAmt = '';
      } else if (key === 'receipts') {
        txFilter.onlyReceipts = false;
      } else if (key === 'duplicates') {
        txFilter.onlyDuplicates = false;
      } else if (key === 'categoryId' || key === 'walletId') {
        txFilter[key] = 'all';
      }
      txFilter.pageLimit = 60;
      this.renderTransactions();
    },

    loadMoreRecords() {
      U().haptic(6);
      txFilter.pageLimit += 60;
      this._refreshRecordsLiveOnly();
    },

    exportFilteredRecordsCSV() {
      U().haptic(8);
      const list = this.getFilteredTransactions();
      exportTransactionsCSV(list, 'OrthoLipi_Records');
    },

    toggleRecSelectMode(forceVal) {
      U().haptic(8);
      recSelectMode = typeof forceVal === 'boolean' ? forceVal : !recSelectMode;
      if (!recSelectMode) recSelectedIds.clear();
      document.body.classList.toggle('v356-bulk-active', recSelectMode);
      this.renderTransactions();
    },

    toggleSelectTx(txId) {
      if (!recSelectMode || !txId) return;
      U().haptic(5);
      if (recSelectedIds.has(txId)) recSelectedIds.delete(txId);
      else recSelectedIds.add(txId);
      this._refreshRecordsLiveOnly();
    },

    toggleSelectAllRecords() {
      U().haptic(8);
      const filtered = this.getFilteredTransactions();
      if (filtered.length && recSelectedIds.size === filtered.length) {
        recSelectedIds.clear();
      } else {
        filtered.forEach((t) => recSelectedIds.add(t.id));
      }
      this._refreshRecordsLiveOnly();
    },

    openBulkCategoryModal() {
      const selected = S().getAccountTransactions().filter((t) => recSelectedIds.has(t.id) && t.type !== 'transfer');
      if (!selected.length) {
        U().toast(RL('ট্রান্সফার ছাড়া অন্তত ১টি আয় বা ব্যয় সিলেক্ট করুন', 'Select at least 1 income or expense entry'));
        return;
      }
      const cats = S().categories || [];
      const esc = (s) => U().escapeHtml(String(s || ''));
      U().openModal(
        RL(`ক্যাটাগরি পরিবর্তন (${selected.length}টি)`, `Change Category (${selected.length})`),
        `
          <form id="v356-bulk-cat-form" class="no-translate">
            <p class="setting-sub" style="margin-bottom:12px;">
              ${RL('নির্বাচিত লেনদেনগুলোর জন্য নতুন ক্যাটাগরি বেছে নিন (ট্রান্সফার অপরিবর্তিত থাকবে):', 'Choose the new category for selected entries (transfers are skipped):')}
            </p>
            <div class="form-group">
              <label class="form-label">${RL('নতুন ক্যাটাগরি', 'New Category')}</label>
              <select id="v356-bcat-sel" class="form-control">
                ${cats.map((c) => `<option value="${esc(c.id)}">${esc(trRecLabel(c.name))} (${c.type === 'income' ? RL('আয়', 'Income') : RL('ব্যয়', 'Expense')})</option>`).join('')}
              </select>
            </div>
            <button type="submit" class="btn btn-primary btn-block">${RL('সবগুলোতে প্রয়োগ করুন', 'Apply to Selected')}</button>
          </form>
        `
      );
      const form = document.getElementById('v356-bulk-cat-form');
      if (form) {
        form.onsubmit = async (e) => {
          e.preventDefault();
          const newCatId = document.getElementById('v356-bcat-sel').value;
          if (!newCatId) return;
          for (const t of selected) {
            const updated = Object.assign({}, t, { categoryId: newCatId, updatedAt: new Date().toISOString() });
            await App.Core.saveTransaction(updated);
          }
          recSelectMode = false;
          recSelectedIds.clear();
          document.body.classList.remove('v356-bulk-active');
          U().closeModal();
          U().haptic(12);
          App.UI.refreshAll();
          U().toast(RL(`${selected.length}টি লেনদেনের ক্যাটাগরি আপডেট হয়েছে`, `Updated category for ${selected.length} transactions`));
        };
      }
    },

    openBulkWalletModal() {
      const selected = S().getAccountTransactions().filter((t) => recSelectedIds.has(t.id) && t.type !== 'transfer');
      if (!selected.length) {
        U().toast(RL('ট্রান্সফার ছাড়া অন্তত ১টি আয় বা ব্যয় সিলেক্ট করুন', 'Select at least 1 income or expense entry'));
        return;
      }
      const wallets = S().getAccountWallets();
      const esc = (s) => U().escapeHtml(String(s || ''));
      U().openModal(
        RL(`ওয়ালেট পরিবর্তন (${selected.length}টি)`, `Change Wallet (${selected.length})`),
        `
          <form id="v356-bulk-wal-form" class="no-translate">
            <p class="setting-sub" style="margin-bottom:12px;">
              ${RL('নির্বাচিত লেনদেনগুলো কোন ওয়ালেটে সরাতে চান তা বেছে নিন:', 'Select the destination wallet for selected entries:')}
            </p>
            <div class="form-group">
              <label class="form-label">${RL('নতুন ওয়ালেট', 'New Wallet')}</label>
              <select id="v356-bwal-sel" class="form-control">
                ${wallets.map((w) => `<option value="${esc(w.id)}">${esc(trRecLabel(w.name))}</option>`).join('')}
              </select>
            </div>
            <button type="submit" class="btn btn-primary btn-block">${RL('সবগুলোতে প্রয়োগ করুন', 'Apply to Selected')}</button>
          </form>
        `
      );
      const form = document.getElementById('v356-bulk-wal-form');
      if (form) {
        form.onsubmit = async (e) => {
          e.preventDefault();
          const newWalId = document.getElementById('v356-bwal-sel').value;
          if (!newWalId) return;
          for (const t of selected) {
            const updated = Object.assign({}, t, { walletId: newWalId, updatedAt: new Date().toISOString() });
            await App.Core.saveTransaction(updated);
          }
          recSelectMode = false;
          recSelectedIds.clear();
          document.body.classList.remove('v356-bulk-active');
          U().closeModal();
          U().haptic(12);
          App.UI.refreshAll();
          U().toast(RL(`${selected.length}টি লেনদেনের ওয়ালেট আপডেট হয়েছে`, `Updated wallet for ${selected.length} transactions`));
        };
      }
    },

    async bulkDeleteSelected() {
      const ids = Array.from(recSelectedIds);
      if (!ids.length) return;
      const toDelete = S().getAccountTransactions().filter((t) => recSelectedIds.has(t.id));
      if (!toDelete.length) return;
      const ok = await U().confirm(
        RL(`${toDelete.length}টি লেনদেন মুছবেন?`, `Delete ${toDelete.length} transactions?`),
        RL('মুছে ফেলার পর টোস্ট থেকে ফিরিয়ে আনা (Undo) যাবে।', 'You can restore them immediately using Undo.')
      );
      if (!ok) return;

      const snapshot = toDelete.map((t) => Object.assign({}, t));
      const delSet = new Set(snapshot.map((t) => t.id));
      for (const t of snapshot) {
        await DB().delete('transactions', t.id);
      }
      S().transactions = S().transactions.filter((t) => !delSet.has(t.id));
      recSelectMode = false;
      recSelectedIds.clear();
      document.body.classList.remove('v356-bulk-active');
      U().haptic(16);
      App.UI.refreshAll();

      U().toast(
        RL(`${snapshot.length}টি লেনদেন মুছে ফেলা হয়েছে`, `Deleted ${snapshot.length} transactions`),
        async () => {
          for (const item of snapshot) {
            await App.Core.saveTransaction(item);
          }
          U().haptic(12);
          App.UI.refreshAll();
          U().toast(RL(`${snapshot.length}টি লেনদেন ফিরিয়ে আনা হয়েছে`, `Restored ${snapshot.length} transactions`));
        }
      );
    },

    setTxFilter(key, val) {
      txFilter[key] = val;
      txFilter.pageLimit = 60;
      this.renderTransactions();
    },

    resetTxFilters() {
      txFilter.search = '';
      txFilter.type = 'all';
      txFilter.categoryId = 'all';
      txFilter.walletId = 'all';
      txFilter.dateFrom = '';
      txFilter.dateTo = '';
      txFilter.datePreset = 'all';
      txFilter.minAmt = '';
      txFilter.maxAmt = '';
      txFilter.sortBy = 'newest';
      txFilter.onlyDuplicates = false;
      txFilter.onlyReceipts = false;
      txFilter.pageLimit = 60;
      this.renderTransactions();
    },

    resetRecordsState() {
      recSelectMode = false;
      recSelectedIds.clear();
      document.body.classList.remove('v356-bulk-active');
      txFilter.search = '';
      txFilter.type = 'all';
      txFilter.categoryId = 'all';
      txFilter.walletId = 'all';
      txFilter.dateFrom = '';
      txFilter.dateTo = '';
      txFilter.datePreset = 'all';
      txFilter.minAmt = '';
      txFilter.maxAmt = '';
      txFilter.sortBy = 'newest';
      txFilter.showAdvanced = false;
      txFilter.groupBy = 'date';
      txFilter.onlyDuplicates = false;
      txFilter.onlyReceipts = false;
      dupBannerDismissed = false;
      txFilter.pageLimit = 60;
    },

    setRecordsGroupBy(mode) {
      U().haptic(6);
      txFilter.groupBy = ['date', 'category', 'wallet'].includes(mode) ? mode : 'date';
      this._refreshRecordsLiveOnly();
    },

    toggleDuplicatesFilter() {
      U().haptic(7);
      txFilter.onlyDuplicates = !txFilter.onlyDuplicates;
      this.renderTransactions();
    },

    dismissDuplicateBanner() {
      U().haptic(5);
      dupBannerDismissed = true;
      this._refreshRecordsLiveOnly();
    },

    saveCurrentRecordView() {
      U().haptic(8);
      U().openModal(
        RL('স্মার্ট ফিল্টার ভিউ সেভ করুন', 'Save Smart Filter View'),
        `
          <form id="v358-sv-form" class="no-translate">
            <p class="setting-sub" style="margin-bottom:10px;">
              ${RL('বর্তমান ফিল্টারটির একটি সংক্ষিপ্ত নাম দিন — ১ ট্যাপেই যেকোনো সময় খুলতে পারবেন:', 'Give this filter combination a short name for 1-tap access:')}
            </p>
            <div class="form-group">
              <label class="form-label">${RL('ভিউয়ের নাম', 'View Name')}</label>
              <input type="text" id="v358-sv-name" class="form-control" maxlength="26" required placeholder="${RL('যেমন: টিউশন আয় / বিকাশ >500', 'e.g. Tuition Income / bKash >500')}" />
            </div>
            <button type="submit" class="btn btn-primary btn-block">${RL('ভিউ সেভ করুন', 'Save View')}</button>
          </form>
        `
      );
      const f = document.getElementById('v358-sv-form');
      if (f) {
        f.onsubmit = (e) => {
          e.preventDefault();
          const name = String(document.getElementById('v358-sv-name').value || '').trim();
          if (!name) return;
          const list = getSavedRecordViews();
          list.unshift({
            name,
            search: txFilter.search,
            type: txFilter.type,
            categoryId: txFilter.categoryId,
            walletId: txFilter.walletId,
            datePreset: txFilter.datePreset,
            dateFrom: txFilter.dateFrom,
            dateTo: txFilter.dateTo,
            minAmt: txFilter.minAmt,
            maxAmt: txFilter.maxAmt,
            sortBy: txFilter.sortBy,
            groupBy: txFilter.groupBy,
            onlyReceipts: txFilter.onlyReceipts
          });
          saveRecordViewsList(list);
          U().closeModal();
          this.renderTransactions();
          U().toast(RL(`"${name}" ভিউ সেভ হয়েছে`, `Saved view "${name}"`));
        };
      }
    },

    applySavedRecordView(idx) {
      const list = getSavedRecordViews();
      const v = list[idx];
      if (!v) return;
      U().haptic(7);
      txFilter.search = v.search || '';
      txFilter.type = v.type || 'all';
      txFilter.categoryId = v.categoryId || 'all';
      txFilter.walletId = v.walletId || 'all';
      txFilter.datePreset = v.datePreset || 'all';
      txFilter.dateFrom = v.dateFrom || '';
      txFilter.dateTo = v.dateTo || '';
      txFilter.minAmt = v.minAmt || '';
      txFilter.maxAmt = v.maxAmt || '';
      txFilter.sortBy = v.sortBy || 'newest';
      txFilter.groupBy = v.groupBy || 'date';
      txFilter.onlyReceipts = Boolean(v.onlyReceipts);
      txFilter.onlyDuplicates = false;
      txFilter.pageLimit = 60;
      this.renderTransactions();
    },

    deleteSavedRecordView(idx) {
      U().haptic(6);
      const list = getSavedRecordViews();
      list.splice(idx, 1);
      saveRecordViewsList(list);
      this.renderTransactions();
    },

    openReceiptVaultModal() {
      U().haptic(8);
      const withImg = S().getAccountTransactions().filter((t) => Boolean(t.receiptImage));
      const esc = (s) => U().escapeHtml(String(s || ''));
      U().openModal(
        RL(`রসিদ ভল্ট গ্যালারি (${withImg.length}টি)`, `Receipt Vault Gallery (${withImg.length})`),
        `
          <div class="no-translate" style="display:flex;flex-direction:column;gap:11px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span class="setting-sub">${RL('ছবিযুক্ত সব লেনদেন এক জায়গায়', 'All transactions with attached receipts')}</span>
              ${withImg.length ? `<button type="button" class="btn btn-secondary btn-sm" id="v358-rv-flt">${RL('লিস্টে ফিল্টার', 'Filter in List')}</button>` : ''}
            </div>
            ${!withImg.length ? `
              <div class="v356-empty-card" style="padding:24px 14px;">
                <div class="v356-empty-ico">${IC().render('svg:camera', 'ui-svg')}</div>
                <div class="v356-empty-title">${RL('কোনো রসিদ ছবি এখনো নেই', 'No receipt photos yet')}</div>
                <div class="v356-empty-sub">${RL('নতুন লেনদেন যোগ করার সময় মেমো/ভাউচারের ছবি যুক্ত করলে এখানে গ্যালারি আকারে জমবে।', 'Attach a receipt photo when logging a transaction to see it here.')}</div>
              </div>
            ` : `
              <div class="v358-rv-grid">
                ${withImg.map((t) => {
                  const cat = S().getCategory(t.categoryId) || {};
                  const title = (t.note && t.note.trim()) ? t.note.trim() : trRecLabel(cat.name || RL('অন্যান্য', 'Other'));
                  return `
                    <button type="button" class="v358-rv-card" onclick="U().closeModal();App.UI.openTransactionModal('${esc(t.id)}');">
                      <img src="${t.receiptImage}" alt="" loading="lazy" />
                      <div class="v358-rv-cap">
                        <strong>${esc(title)}</strong>
                        <span>${esc(U().formatDateBn(t.date))} · ${esc(recFmtMoney(t.amount))}</span>
                      </div>
                    </button>
                  `;
                }).join('')}
              </div>
            `}
          </div>
        `
      );
      const fltB = document.getElementById('v358-rv-flt');
      if (fltB) {
        fltB.onclick = () => {
          U().closeModal();
          txFilter.onlyReceipts = true;
          this.renderTransactions();
        };
      }
    },

    openSplitTransactionModal(sourceTxId = null) {
      U().haptic(8);
      const src = sourceTxId ? S().transactions.find((x) => x.id === sourceTxId) : null;
      const wallets = S().getAccountWallets();
      const initType = src && src.type === 'income' ? 'income' : 'expense';
      const cats = (S().categories || []).filter((c) => c.type === initType);
      const allCats = cats.length ? cats : (S().categories || []);
      const esc = (s) => U().escapeHtml(String(s || ''));
      const initTotal = src ? U().safeNum(src.amount) : '';
      const initWal = src ? src.walletId : (wallets[0] ? wallets[0].id : '');
      const initDate = src ? src.date : U().todayISO();
      const initNote = src ? (src.note || '') : '';

      const catOptsHtml = (selId) => allCats.map((c) => `<option value="${esc(c.id)}" ${selId === c.id ? 'selected' : ''}>${esc(trRecLabel(c.name))}</option>`).join('');

      U().openModal(
        RL('স্প্লিট ট্রানজেকশন (একাধিক ক্যাটাগরি)', 'Split Transaction Across Categories'),
        `
          <form id="v358-split-form" class="no-translate" style="display:flex;flex-direction:column;gap:10px;">
            <div class="form-row">
              <div class="form-group" style="margin:0;">
                <label class="form-label">${RL(`মোট টাকা (${recCurrSym()}) *`, `Total Amount (${recCurrSym()}) *`)}</label>
                <input type="number" step="any" min="0.01" id="v358-sp-total" class="form-control" value="${esc(initTotal)}" required placeholder="1200" />
              </div>
              <div class="form-group" style="margin:0;">
                <label class="form-label">${RL('ওয়ালেট', 'Wallet')}</label>
                <select id="v358-sp-wal" class="form-control">
                  ${wallets.map((w) => `<option value="${esc(w.id)}" ${w.id === initWal ? 'selected' : ''}>${esc(trRecLabel(w.name))}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group" style="margin:0;">
                <label class="form-label">${RL('তারিখ', 'Date')}</label>
                <input type="date" id="v358-sp-date" class="form-control" value="${esc(initDate)}" required />
              </div>
              <div class="form-group" style="margin:0;">
                <label class="form-label">${RL('মূল নোট', 'Base Note')}</label>
                <input type="text" id="v358-sp-note" class="form-control" value="${esc(initNote)}" placeholder="${RL('যেমন: বাজার ও যাতায়াত', 'e.g. Grocery + Ride')}" />
              </div>
            </div>

            <div class="v358-sp-head">
              <strong>${RL('ক্যাটাগরি ভাগসমূহ', 'Split Slices')}</strong>
              <span id="v358-sp-rem" class="v358-sp-rem">${RL('বাকি: ৳0', 'Left: ৳0')}</span>
            </div>
            <div id="v358-sp-rows" style="display:flex;flex-direction:column;gap:8px;"></div>
            <button type="button" id="v358-sp-add" class="btn btn-secondary btn-sm">${RL('+ আরেকটি ভাগ যোগ করুন', '+ Add Another Slice')}</button>
            <button type="submit" class="btn btn-primary btn-block">${src ? RL('স্প্লিট করে আপডেট করুন', 'Replace with Split Entries') : RL('স্প্লিট লেনদেন সেভ করুন', 'Save Split Entries')}</button>
          </form>
        `
      );

      const rowsBox = document.getElementById('v358-sp-rows');
      const totalInp = document.getElementById('v358-sp-total');
      const remBadge = document.getElementById('v358-sp-rem');

      const updateRem = () => {
        const tot = U().safeNum(totalInp.value);
        let sum = 0;
        rowsBox.querySelectorAll('.v358-sp-amt').forEach((el) => { sum += U().safeNum(el.value); });
        const diff = Math.round((tot - sum) * 100) / 100;
        if (Math.abs(diff) < 0.01 && tot > 0) {
          remBadge.textContent = RL('✓ সম্পূর্ণ মিলে গেছে', '✓ Balanced');
          remBadge.className = 'v358-sp-rem is-ok';
        } else {
          remBadge.textContent = `${RL('বাকি:', 'Left:')} ${recFmtMoney(diff)}`;
          remBadge.className = `v358-sp-rem ${diff < 0 ? 'is-err' : ''}`;
        }
      };

      const addSliceRow = (catId = '', amt = '', subNote = '') => {
        const row = document.createElement('div');
        row.className = 'v358-sp-card';
        row.innerHTML = `
          <div class="v358-sp-top">
            <select class="form-control v358-sp-cat" style="min-height:36px;padding:4px 8px;font-size:0.81rem;">${catOptsHtml(catId)}</select>
            <input type="number" step="any" min="0.01" class="form-control v358-sp-amt" style="min-height:36px;padding:4px 8px;font-size:0.84rem;font-weight:700;" placeholder="${esc(recCurrSym())}" value="${esc(amt)}" required />
            <button type="button" class="v358-sp-rm" aria-label="Remove">×</button>
          </div>
          <input type="text" class="form-control v358-sp-sn" style="min-height:34px;padding:4px 9px;font-size:0.78rem;" placeholder="${RL('ভাগের বিবরণ (ঐচ্ছিক)', 'Slice note (optional)')}" value="${esc(subNote)}" />
        `;
        row.querySelector('.v358-sp-amt').oninput = updateRem;
        row.querySelector('.v358-sp-rm').onclick = () => {
          if (rowsBox.children.length > 2) { row.remove(); updateRem(); }
        };
        rowsBox.appendChild(row);
      };

      const half = initTotal ? Math.round((initTotal / 2) * 100) / 100 : '';
      addSliceRow(allCats[0] ? allCats[0].id : '', half, '');
      addSliceRow(allCats[1] ? allCats[1].id : (allCats[0] ? allCats[0].id : ''), initTotal ? Math.round((initTotal - half) * 100) / 100 : '', '');
      updateRem();

      totalInp.oninput = updateRem;
      document.getElementById('v358-sp-add').onclick = () => {
        if (rowsBox.children.length >= 6) return;
        addSliceRow(allCats[0] ? allCats[0].id : '', '', '');
        updateRem();
      };

      document.getElementById('v358-split-form').onsubmit = async (e) => {
        e.preventDefault();
        const tot = U().safeNum(totalInp.value);
        const walId = document.getElementById('v358-sp-wal').value;
        const dt = document.getElementById('v358-sp-date').value || U().todayISO();
        const baseNote = String(document.getElementById('v358-sp-note').value || '').trim();
        const slices = [];
        let sum = 0;
        rowsBox.querySelectorAll('.v358-sp-card').forEach((r) => {
          const cid = r.querySelector('.v358-sp-cat').value;
          const a = U().safeNum(r.querySelector('.v358-sp-amt').value);
          const sn = String(r.querySelector('.v358-sp-sn').value || '').trim();
          if (a > 0) {
            sum += a;
            slices.push({ cid, a, sn });
          }
        });
        if (slices.length < 2) {
          U().toast(RL('অন্তত ২টি ভাগ লিখুন', 'Enter at least 2 split slices'));
          return;
        }
        if (tot > 0 && Math.abs(tot - sum) > 0.5) {
          U().toast(RL(`ভাগগুলোর যোগফল (${recFmtMoney(sum)}) মোট টাকার (${recFmtMoney(tot)}) সমান হতে হবে`, `Slices sum (${recFmtMoney(sum)}) must equal total (${recFmtMoney(tot)})`));
          return;
        }

        const gid = U().uid('split');
        const srcBackup = src ? Object.assign({}, src) : null;
        if (src) {
          await DB().delete('transactions', src.id);
          S().transactions = S().transactions.filter((x) => x.id !== src.id);
        }
        const createdIds = [];
        for (let i = 0; i < slices.length; i += 1) {
          const sl = slices[i];
          const ts = new Date(Date.now() + i).toISOString();
          const newId = U().uid('tx');
          createdIds.push(newId);
          const noteFinal = [baseNote, sl.sn].filter(Boolean).join(' · ') || RL('স্প্লিট এন্ট্রি', 'Split Entry');
          const txObj = {
            id: newId,
            accountId: S().activeAccountId,
            type: initType,
            amount: sl.a,
            categoryId: sl.cid,
            walletId: walId,
            date: dt,
            note: noteFinal,
            splitGroupId: gid,
            createdAt: ts,
            updatedAt: ts
          };
          if (i === 0 && srcBackup && srcBackup.receiptImage) {
            txObj.receiptImage = srcBackup.receiptImage;
          }
          await App.Core.saveTransaction(txObj);
        }
        U().closeModal();
        U().haptic(14);
        App.UI.refreshAll();
        U().toast(
          RL(`${slices.length}টি ভাগে স্প্লিট লেনদেন সেভ হয়েছে`, `Saved ${slices.length} split entries`),
          async () => {
            for (const cid of createdIds) await DB().delete('transactions', cid);
            const idSet = new Set(createdIds);
            S().transactions = S().transactions.filter((x) => !idSet.has(x.id));
            if (srcBackup) await App.Core.saveTransaction(srcBackup);
            U().haptic(12);
            App.UI.refreshAll();
            U().toast(RL('স্প্লিট বাতিল করে আগের অবস্থায় ফেরত আনা হয়েছে', 'Split undone & restored'));
          }
        );
      };
    },

    /* -----------------------------------------------------
       REPORTS TAB (v3.5.8 EXECUTIVE ANALYTICS & DRILL-DOWN)
       ----------------------------------------------------- */
    renderReports() {
      const el = document.getElementById('view-reports');
      if (!el) return;
      if (!reportState.monthKey) reportState.monthKey = U().currentMonthKey();
      if (!reportState.customFrom) reportState.customFrom = S().getCycleRange(U().currentMonthKey()).start;
      if (!reportState.customTo) reportState.customTo = U().todayISO();

      const headerNav = `
        <div id="v358-exec-reports" class="segment no-print v358-rep-seg no-translate">
          <button type="button" class="segment-btn ${reportState.mode === 'monthly' ? 'active' : ''}" onclick="App.Finance.setReportMode('monthly')">${RL('মাসিক', 'Monthly')}</button>
          <button type="button" class="segment-btn ${reportState.mode === 'yearly' ? 'active' : ''}" onclick="App.Finance.setReportMode('yearly')">${RL('বাৎসরিক', 'Yearly')}</button>
          <button type="button" class="segment-btn ${reportState.mode === 'custom' ? 'active' : ''}" onclick="App.Finance.setReportMode('custom')">${RL('কাস্টম', 'Custom')}</button>
        </div>
      `;

      if (reportState.mode === 'monthly') {
        el.innerHTML = headerNav + this._renderMonthlyReportHTML();
        const mp = document.getElementById('rep-month-picker');
        if (mp) {
          mp.onchange = (e) => {
            if (e.target.value) {
              reportState.monthKey = e.target.value;
              this.renderReports();
            }
          };
        }
      } else if (reportState.mode === 'yearly') {
        el.innerHTML = headerNav + this._renderYearlyReportHTML();
      } else {
        el.innerHTML = headerNav + this._renderCustomReportHTML();
        this._bindCustomReportEvents();
      }
    },

    setReportMode(mode) { reportState.mode = mode; this.renderReports(); },
    setReportChartType(type) { reportState.chartType = type; this.renderReports(); },
    selectReportMonth(ym) {
      if (!ym) return;
      U().haptic(6);
      reportState.mode = 'monthly';
      reportState.monthKey = ym;
      this.renderReports();
    },

    shiftReportMonth(delta) {
      const [y, m] = reportState.monthKey.split('-').map(Number);
      const d = new Date(y, m - 1 + delta, 1);
      reportState.monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      this.renderReports();
    },

    shiftReportYear(delta) { reportState.year += delta; this.renderReports(); },

    drillFromReportToRecords(opts = {}) {
      U().haptic(7);
      this.openRecordsWithFilter(opts);
    },

    _computeFinancialHealthAndRunway(ym) {
      const curSum = S().getMonthSummary(ym);
      const prevYM = getPrevMonthKeySafe(ym);
      const prevSum = S().getMonthSummary(prevYM);
      const monthTx = S().getMonthTransactions(ym);

      const saveRate = curSum.income > 0 ? Math.max(-100, Math.min(100, ((curSum.income - curSum.expense) / curSum.income) * 100)) : 0;
      const savePts = curSum.income > 0 ? Math.max(0, Math.min(45, Math.round((saveRate / 35) * 45))) : (curSum.expense === 0 ? 20 : 0);

      let discPts = 18;
      if (prevSum.expense > 0 && curSum.expense > 0) {
        if (curSum.expense <= prevSum.expense) discPts = 25;
        else {
          const overRatio = (curSum.expense - prevSum.expense) / prevSum.expense;
          discPts = Math.max(4, Math.round(25 - overRatio * 30));
        }
      }

      const activeDays = new Set(monthTx.map((t) => t.date)).size;
      const trackPts = Math.min(15, activeDays * 2);
      const bufPts = curSum.net > 0 ? 15 : (curSum.net === 0 ? 8 : 2);
      const score = Math.max(0, Math.min(100, savePts + discPts + trackPts + bufPts));
      const grade = score >= 80
        ? { lbl: RL('চমৎকার', 'Excellent'), cls: 'is-ok' }
        : (score >= 55 ? { lbl: RL('ভালো', 'Healthy'), cls: 'is-warn' } : { lbl: RL('সতর্ক হোন', 'Needs Care'), cls: 'is-danger' });

      const wallets = S().getAccountWallets();
      let liquidBal = 0;
      wallets.forEach((w) => {
        liquidBal += (typeof S().getWalletBalance === 'function') ? U().safeNum(S().getWalletBalance(w.id)) : U().safeNum(w.initialBalance);
      });
      const cut30 = U().offsetDateISO(-29);
      const exp30 = S().getAccountTransactions()
        .filter((t) => t.type === 'expense' && String(t.date || '') >= cut30)
        .reduce((s, t) => s + U().safeNum(t.amount), 0);
      const dailyBurn = exp30 > 0 ? exp30 / 30 : 0;
      const runwayDays = dailyBurn > 0 ? Math.max(0, Math.floor(liquidBal / dailyBurn)) : null;

      return { score, grade, saveRate: Math.round(saveRate), liquidBal, dailyBurn, runwayDays, prevSum, curSum };
    },

    _build6MonthCashflowSVG(endYM) {
      const [ey, em] = String(endYM || U().currentMonthKey()).split('-').map(Number);
      const bnShort = ['জা', 'ফে', 'মা', 'এ', 'মে', 'জু', 'জুলা', 'আ', 'সে', 'অ', 'ন', 'ডি'];
      const enShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const series = [];
      for (let k = 5; k >= 0; k -= 1) {
        const d = new Date(ey, em - 1 - k, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const s = S().getMonthSummary(key);
        series.push({ key, mIdx: d.getMonth(), inc: s.income, exp: s.expense, net: s.net, isCur: key === endYM });
      }
      const maxVal = Math.max(1, ...series.map((x) => Math.max(x.inc, x.exp)));
      const W = 360; const H = 148; const bot = 118; const top = 16; const usable = bot - top;
      const colW = W / 6;

      const bars = series.map((m, idx) => {
        const x0 = idx * colW + 10;
        const bw = 15;
        const ih = Math.max(m.inc > 0 ? 4 : 0, Math.round((m.inc / maxVal) * usable));
        const eh = Math.max(m.exp > 0 ? 4 : 0, Math.round((m.exp / maxVal) * usable));
        const lbl = isRecEn() ? enShort[m.mIdx] : bnShort[m.mIdx];
        const hi = m.isCur ? `<rect x="${(x0 - 5).toFixed(1)}" y="8" width="${(bw * 2 + 14).toFixed(1)}" height="${H - 12}" rx="8" fill="rgba(37,99,235,0.09)"/>` : '';
        return `
          <g style="cursor:pointer;" onclick="App.Finance.selectReportMonth('${m.key}')">
            ${hi}
            <rect x="${x0.toFixed(1)}" y="${(bot - ih).toFixed(1)}" width="${bw}" height="${ih}" rx="4" fill="#10b981"/>
            <rect x="${(x0 + bw + 4).toFixed(1)}" y="${(bot - eh).toFixed(1)}" width="${bw}" height="${eh}" rx="4" fill="#f43f5e"/>
            <text x="${(x0 + bw + 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="${m.isCur ? '#2563eb' : 'var(--text-muted)'}" font-size="10.5" font-weight="${m.isCur ? '800' : '600'}">${lbl}</text>
          </g>
        `;
      }).join('');

      return `
        <div class="v358-cf-wrap">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;" aria-label="6-Month Cash Flow">
            <line x1="6" y1="${bot}" x2="${W - 6}" y2="${bot}" stroke="var(--border)" stroke-width="1"/>
            ${bars}
          </svg>
          <div class="v358-cf-legend">
            <span><i style="background:#10b981;"></i>${RL('আয়', 'Income')}</span>
            <span><i style="background:#f43f5e;"></i>${RL('ব্যয়', 'Expense')}</span>
            <span class="v358-cf-hint">${RL('যেকোনো মাসে ট্যাপ করুন', 'Tap any month bar')}</span>
          </div>
        </div>
      `;
    },

    _buildCategoryDiffRankingHTML(ym, cycle) {
      const prevYM = getPrevMonthKeySafe(ym);
      const curTx = S().getMonthTransactions(ym).filter((t) => t.type === 'expense');
      const prevTx = S().getMonthTransactions(prevYM).filter((t) => t.type === 'expense');
      const curMap = new Map();
      const prevMap = new Map();
      curTx.forEach((t) => curMap.set(t.categoryId || 'other', (curMap.get(t.categoryId || 'other') || 0) + U().safeNum(t.amount)));
      prevTx.forEach((t) => prevMap.set(t.categoryId || 'other', (prevMap.get(t.categoryId || 'other') || 0) + U().safeNum(t.amount)));
      const allIds = new Set([...curMap.keys(), ...prevMap.keys()]);
      const diffs = [];
      allIds.forEach((cid) => {
        const cur = Math.round((curMap.get(cid) || 0) * 100) / 100;
        const prev = Math.round((prevMap.get(cid) || 0) * 100) / 100;
        const delta = Math.round((cur - prev) * 100) / 100;
        if (Math.abs(delta) < 1) return;
        const cObj = S().getCategory(cid) || {};
        diffs.push({ cid, name: trRecLabel(cObj.name || RL('অন্যান্য', 'Other')), cur, prev, delta });
      });
      if (!diffs.length) return '';
      diffs.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
      const top = diffs.slice(0, 5);
      const esc = (s) => U().escapeHtml(String(s || ''));

      return `
        <div class="v358-rep-card no-translate">
          <div class="v358-rc-head">
            <span class="v358-rc-title">${RL('গত মাসের তুলনায় ক্যাটাগরি পরিবর্তন', 'Category Changes vs Last Month')}</span>
            <span class="v358-rc-sub">${RL('ট্যাপে বিস্তারিত', 'Tap to drill down')}</span>
          </div>
          <div class="v358-diff-list">
            ${top.map((d) => {
              const isRise = d.delta > 0;
              return `
                <button type="button" class="v358-diff-row" onclick="App.Finance.drillFromReportToRecords({type:'expense',categoryId:'${esc(d.cid)}',datePreset:'custom',dateFrom:'${esc(cycle.start)}',dateTo:'${esc(cycle.end)}'})">
                  <div class="v358-diff-l">
                    <strong>${esc(d.name)}</strong>
                    <small>${esc(recFmtMoney(d.prev))} → ${esc(recFmtMoney(d.cur))}</small>
                  </div>
                  <span class="v358-diff-pill ${isRise ? 'is-bad' : 'is-good'}">
                    ${isRise ? '↑ +' : '↓ -'}${esc(recFmtMoney(Math.abs(d.delta)))}
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    },

    _buildDrillableCategoryBarsHTML(items, total, type, fromD, toD) {
      if (!items.length || total <= 0) {
        return `<div class="empty-state-text" style="text-align:center;padding:12px;">${RL('কোনো ক্যাটাগরি ডেটা নেই।', 'No category data yet.')}</div>`;
      }
      const esc = (s) => U().escapeHtml(String(s || ''));
      return items.map((item) => {
        const pct = ((item.amount / total) * 100).toFixed(1);
        const label = trRecLabel(item.name);
        return `
          <button type="button" class="pct-row v358-pct-btn" onclick="App.Finance.drillFromReportToRecords({type:'${esc(type)}',categoryId:'${esc(item.categoryId)}',datePreset:'custom',dateFrom:'${esc(fromD)}',dateTo:'${esc(toD)}'})">
            <div class="pct-top">
              <span style="display:flex;align-items:center;gap:6px;font-weight:600;color:var(--text);">${IC().render(item.icon, 'ui-svg ui-svg-sm')} ${esc(label)}</span>
              <span style="font-variant-numeric:tabular-nums;"><strong>${esc(recFmtMoney(item.amount))}</strong> (${pct}%) ↗</span>
            </div>
            <div class="pct-track">
              <div class="pct-fill" style="width:${Math.min(Number(pct), 100)}%;background:${item.color};"></div>
            </div>
          </button>
        `;
      }).join('');
    },

    _renderMonthlyReportHTML() {
      const ym = reportState.monthKey;
      const cycle = S().getCycleRange(ym);
      const monthTx = S().getMonthTransactions(ym);
      const summary = S().getMonthSummary(ym);
      const grouped = groupByCategory(monthTx, reportState.chartType);
      const savePct = summary.income > 0 ? Math.round(((summary.income - summary.expense) / summary.income) * 100) : 0;
      const hr = this._computeFinancialHealthAndRunway(ym);
      const esc = (s) => U().escapeHtml(String(s || ''));
      const monthTitle = isRecEn()
        ? new Date(Number(ym.split('-')[0]), Number(ym.split('-')[1]) - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        : U().formatMonthBn(ym);
      const circ = 2 * Math.PI * 26;
      const dashOff = circ - (hr.score / 100) * circ;
      const isPriv = Boolean(S() && S().settings && S().settings.privacyMode);

      return `
        <div class="v358-rep-grid">
          <div class="v358-rep-col">
            <div class="card no-print v358-month-bar no-translate">
              <button type="button" class="v358-nav-btn" onclick="App.Finance.shiftReportMonth(-1)" aria-label="Previous">‹</button>
              <label class="v358-month-pill">
                <span>${esc(monthTitle)} ▾</span>
                <input type="month" id="rep-month-picker" value="${esc(ym)}" />
              </label>
              <button type="button" class="v358-nav-btn" onclick="App.Finance.shiftReportMonth(1)" aria-label="Next">›</button>
            </div>

            <div class="card v358-rep-card no-translate">
              <div class="v358-rc-head">
                <div>
                  <strong style="font-size:0.94rem;">${esc(monthTitle)}</strong>
                  ${Number(S().settings.monthStartDay || 1) > 1 ? `<div class="setting-sub">${esc(U().formatDateBn(cycle.start))} — ${esc(U().formatDateBn(cycle.end))}</div>` : ''}
                </div>
                <div style="display:inline-flex;align-items:center;gap:6px;">
                  <span class="badge ${summary.net >= 0 ? 'badge-income' : 'badge-expense'}">${summary.net >= 0 ? RL('উদ্বৃত্ত', 'Surplus') : RL('ঘাটতি', 'Deficit')}</span>
                  <button type="button" class="v356-util-btn" onclick="App.Finance.drillFromReportToRecords({datePreset:'custom',dateFrom:'${esc(cycle.start)}',dateTo:'${esc(cycle.end)}'})">${RL('হিসাব ↗', 'Records ↗')}</button>
                </div>
              </div>
              <div class="v356-sum-grid" style="margin-top:8px;">
                <button type="button" class="v356-sum-tile is-inc" onclick="App.Finance.drillFromReportToRecords({type:'income',datePreset:'custom',dateFrom:'${esc(cycle.start)}',dateTo:'${esc(cycle.end)}'})">
                  <span class="v356-st-lbl">${RL('মোট আয়', 'Income')}</span>
                  <strong class="v356-st-val">${esc(recFmtMoney(summary.income))}</strong>
                </button>
                <button type="button" class="v356-sum-tile is-exp" onclick="App.Finance.drillFromReportToRecords({type:'expense',datePreset:'custom',dateFrom:'${esc(cycle.start)}',dateTo:'${esc(cycle.end)}'})">
                  <span class="v356-st-lbl">${RL('মোট ব্যয়', 'Expense')}</span>
                  <strong class="v356-st-val">${esc(recFmtMoney(summary.expense))}</strong>
                </button>
                <button type="button" class="v356-sum-tile is-net" onclick="App.Finance.drillFromReportToRecords({datePreset:'custom',dateFrom:'${esc(cycle.start)}',dateTo:'${esc(cycle.end)}'})">
                  <span class="v356-st-lbl">${RL(`নিট (${savePct}%)`, `Net (${savePct}%)`)}</span>
                  <strong class="v356-st-val${summary.net < 0 ? ' is-neg' : ''}">${esc(recFmtMoney(summary.net))}</strong>
                </button>
              </div>
            </div>

            <div class="v358-rep-card v358-health-card no-translate">
              <div class="v358-gauge-wrap">
                <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
                  <circle cx="32" cy="32" r="26" fill="none" stroke="var(--surface-2)" stroke-width="6"/>
                  <circle cx="32" cy="32" r="26" fill="none" stroke="${hr.score >= 80 ? '#10b981' : (hr.score >= 55 ? '#f59e0b' : '#ef4444')}" stroke-width="6"
                    stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 32 32)"/>
                </svg>
                <div class="v358-gauge-num">${hr.score}</div>
              </div>
              <div class="v358-health-copy">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <strong>${RL('ফিন্যান্সিয়াল হেলথ স্কোর', 'Financial Health Score')}</strong>
                  <span class="v358-h-badge ${hr.grade.cls}">${esc(hr.grade.lbl)}</span>
                </div>
                <div class="v358-runway-line">
                  ${hr.runwayDays !== null
                    ? (isPriv
                      ? RL('ক্যাশ রানওয়ে: •••• দিন (প্রাইভেসি অন)', 'Cash Runway: •••• days (Private)')
                      : RL(`ক্যাশ রানওয়ে: ~${hr.runwayDays} দিন (দৈনিক গড় খরচ ${recFmtMoney(hr.dailyBurn)})`, `Cash Runway: ~${hr.runwayDays} days (${recFmtMoney(hr.dailyBurn)}/day burn)`))
                    : RL('ক্যাশ রানওয়ে: গত ৩০ দিনে কোনো খরচ নেই', 'Cash Runway: No expense burn in last 30 days')}
                </div>
              </div>
            </div>

            <div class="v358-rep-card no-translate">
              <div class="v358-rc-head">
                <span class="v358-rc-title">${RL('৬ মাসের ক্যাশ-ফ্লো ট্রেন্ড', '6-Month Cash-Flow Trend')}</span>
              </div>
              ${this._build6MonthCashflowSVG(ym)}
            </div>
          </div>

          <div class="v358-rep-col">
            <div class="v358-rep-card no-translate">
              <div class="v358-rc-head">
                <span class="v358-rc-title">${RL('খাতভিত্তিক ব্রেকডাউন', 'Category Breakdown')}</span>
                <div class="no-print" style="display:flex;gap:5px;">
                  <button type="button" class="v356-util-btn${reportState.chartType === 'expense' ? ' is-on' : ''}" onclick="App.Finance.setReportChartType('expense')">${RL('ব্যয়', 'Expense')}</button>
                  <button type="button" class="v356-util-btn${reportState.chartType === 'income' ? ' is-on' : ''}" onclick="App.Finance.setReportChartType('income')">${RL('আয়', 'Income')}</button>
                </div>
              </div>
              ${buildDonutSVG(grouped.items, grouped.total, reportState.chartType === 'expense' ? RL('মোট ব্যয়', 'Expense') : RL('মোট আয়', 'Income'))}
            </div>

            <div class="v358-rep-card no-translate">
              <div class="v358-rc-head">
                <span class="v358-rc-title">${reportState.chartType === 'expense' ? RL('ব্যয়ের খাতসমূহ', 'Expense Categories') : RL('আয়ের খাতসমূহ', 'Income Categories')}</span>
                <span class="v358-rc-sub">${RL('ট্যাপে লেনদেন', 'Tap for list')}</span>
              </div>
              ${this._buildDrillableCategoryBarsHTML(grouped.items, grouped.total, reportState.chartType, cycle.start, cycle.end)}
            </div>

            ${this._buildCategoryDiffRankingHTML(ym, cycle)}

            <div class="no-print no-translate" style="display:flex;flex-direction:column;gap:8px;">
              <button type="button" class="btn btn-primary btn-block" onclick="App.Premium.openSummaryCardModal('${esc(ym)}')">
                ${IC().render('svg:share', 'ui-svg ui-svg-sm')} ${RL('মাসিক সামারি ছবি কার্ড বানান (শেয়ার)', 'Create Shareable Summary Card')}
              </button>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <button type="button" class="btn btn-secondary" onclick="window.print()">${RL('PDF / প্রিন্ট', 'Print / PDF')}</button>
                <button type="button" class="btn btn-secondary" onclick="App.Finance.exportMonthlyCSV()">${RL('মাসিক CSV', 'Monthly CSV')}</button>
              </div>
            </div>
          </div>
        </div>
      `;
    },

    exportMonthlyCSV() {
      const monthTx = S().getMonthTransactions(reportState.monthKey);
      exportTransactionsCSV(monthTx, `OrthoLipi_Monthly_${reportState.monthKey}`);
    },

    _renderYearlyReportHTML() {
      const y = reportState.year;
      const monthly = [];
      let totalInc = 0;
      let totalExp = 0;
      const enMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

      for (let m = 1; m <= 12; m++) {
        const key = `${y}-${String(m).padStart(2, '0')}`;
        const s = S().getMonthSummary(key);
        monthly.push({ monthIndex: m - 1, key, ...s });
        totalInc += s.income;
        totalExp += s.expense;
      }
      const yrNet = totalInc - totalExp;
      const esc = (s) => U().escapeHtml(String(s || ''));

      return `
        <div class="v358-rep-grid no-translate">
          <div class="v358-rep-col">
            <div class="card no-print v358-month-bar">
              <button type="button" class="v358-nav-btn" onclick="App.Finance.shiftReportYear(-1)">‹ ${y - 1}</button>
              <strong style="font-size:1.02rem;">${isRecEn() ? y : `${U().toDigits(y)} সাল`}</strong>
              <button type="button" class="v358-nav-btn" onclick="App.Finance.shiftReportYear(1)">${y + 1} ›</button>
            </div>

            <div class="v358-rep-card">
              <div class="v356-sum-grid">
                <div class="v356-sum-tile is-inc">
                  <span class="v356-st-lbl">${RL('বার্ষিক আয়', 'Yearly Income')}</span>
                  <strong class="v356-st-val">${esc(recFmtMoney(totalInc))}</strong>
                </div>
                <div class="v356-sum-tile is-exp">
                  <span class="v356-st-lbl">${RL('বার্ষিক ব্যয়', 'Yearly Expense')}</span>
                  <strong class="v356-st-val">${esc(recFmtMoney(totalExp))}</strong>
                </div>
                <div class="v356-sum-tile is-net">
                  <span class="v356-st-lbl">${RL('বার্ষিক নিট', 'Yearly Net')}</span>
                  <strong class="v356-st-val${yrNet < 0 ? ' is-neg' : ''}">${esc(recFmtMoney(yrNet))}</strong>
                </div>
              </div>
            </div>

            <div class="v358-rep-card">
              <div class="v358-rc-head">
                <span class="v358-rc-title">${RL('১২ মাসের আয়-ব্যয় তুলনা', '12-Month Income vs Expense')}</span>
              </div>
              ${buildYearlyBarSVG(monthly)}
            </div>

            <div class="no-print" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button type="button" class="btn btn-primary" onclick="window.print()">${RL('PDF / প্রিন্ট', 'Print / PDF')}</button>
              <button type="button" class="btn btn-secondary" onclick="App.Finance.exportYearlyCSV()">${RL('বার্ষিক CSV', 'Yearly CSV')}</button>
            </div>
          </div>

          <div class="v358-rep-col">
            <div class="v358-rep-card">
              <div class="v358-rc-head">
                <span class="v358-rc-title">${RL(`মাসভিত্তিক বিবরণী (${y})`, `Monthly Breakdown (${y})`)}</span>
                <span class="v358-rc-sub">${RL('ট্যাপে মাসিক রিপোর্ট', 'Tap any month')}</span>
              </div>
              <div class="v358-diff-list">
                ${monthly.map((m) => `
                  <button type="button" class="v358-diff-row" onclick="App.Finance.selectReportMonth('${m.key}')">
                    <div class="v358-diff-l">
                      <strong>${isRecEn() ? enMonths[m.monthIndex] : U().BN_MONTHS[m.monthIndex]}</strong>
                      <small>${RL(`${m.count}টি লেনদেন`, `${m.count} entries`)}</small>
                    </div>
                    <div style="text-align:right;font-size:0.79rem;font-variant-numeric:tabular-nums;">
                      <div class="v303-c-inc" style="font-weight:700;">+${esc(recFmtMoney(m.income))}</div>
                      <div class="v303-c-exp" style="font-weight:700;">-${esc(recFmtMoney(m.expense))}</div>
                    </div>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    },

    exportYearlyCSV() {
      const yearTx = S().getAccountTransactions().filter((t) => t.date.startsWith(`${reportState.year}-`));
      exportTransactionsCSV(yearTx, `OrthoLipi_Yearly_${reportState.year}`);
    },

    _getCustomReportTx() {
      return S().getAccountTransactions().filter((t) => {
        if (reportState.customFrom && t.date < reportState.customFrom) return false;
        if (reportState.customTo && t.date > reportState.customTo) return false;
        if (reportState.customType !== 'all' && t.type !== reportState.customType) return false;
        if (reportState.customCategoryId !== 'all' && t.categoryId !== reportState.customCategoryId) return false;
        if (reportState.customWalletId !== 'all' && t.walletId !== reportState.customWalletId && t.toWalletId !== reportState.customWalletId) return false;
        return true;
      });
    },

    _renderCustomReportHTML() {
      const list = this._getCustomReportTx();
      const wallets = S().getAccountWallets();
      const cats = S().categories || [];
      const esc = (s) => U().escapeHtml(String(s || ''));
      let inc = 0; let exp = 0;
      list.forEach((t) => {
        if (t.type === 'income') inc += U().safeNum(t.amount);
        if (t.type === 'expense') exp += U().safeNum(t.amount);
      });
      const chartT = reportState.customType === 'income' ? 'income' : 'expense';
      const grouped = groupByCategory(list, chartT);

      return `
        <div class="v358-rep-grid no-translate">
          <div class="v358-rep-col">
            <div class="v358-rep-card no-print">
              <div class="v358-rc-head">
                <span class="v358-rc-title">${RL('কাস্টম রেঞ্জ ফিল্টার', 'Custom Range Filter')}</span>
                <button type="button" class="v356-util-btn" onclick="App.Finance.drillFromReportToRecords({type:'${esc(reportState.customType)}',categoryId:'${esc(reportState.customCategoryId)}',walletId:'${esc(reportState.customWalletId)}',datePreset:'custom',dateFrom:'${esc(reportState.customFrom)}',dateTo:'${esc(reportState.customTo)}'})">${RL('হিসাবে দেখুন ↗', 'Records ↗')}</button>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">${RL('শুরুর তারিখ', 'From')}</label>
                  <input type="date" id="cr-from" class="form-control" value="${esc(reportState.customFrom)}" />
                </div>
                <div class="form-group">
                  <label class="form-label">${RL('শেষ তারিখ', 'To')}</label>
                  <input type="date" id="cr-to" class="form-control" value="${esc(reportState.customTo)}" />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">${RL('ধরন', 'Type')}</label>
                  <select id="cr-type" class="form-control">
                    <option value="all" ${reportState.customType === 'all' ? 'selected' : ''}>${RL('সব', 'All')}</option>
                    <option value="expense" ${reportState.customType === 'expense' ? 'selected' : ''}>${RL('ব্যয়', 'Expense')}</option>
                    <option value="income" ${reportState.customType === 'income' ? 'selected' : ''}>${RL('আয়', 'Income')}</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">${RL('ওয়ালেট', 'Wallet')}</label>
                  <select id="cr-wal" class="form-control">
                    <option value="all">${RL('সব ওয়ালেট', 'All Wallets')}</option>
                    ${wallets.map((w) => `<option value="${esc(w.id)}" ${reportState.customWalletId === w.id ? 'selected' : ''}>${esc(trRecLabel(w.name))}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="form-group" style="margin-bottom:4px;">
                <label class="form-label">${RL('ক্যাটাগরি', 'Category')}</label>
                <select id="cr-cat" class="form-control">
                  <option value="all">${RL('সব ক্যাটাগরি', 'All Categories')}</option>
                  ${cats.map((c) => `<option value="${esc(c.id)}" ${reportState.customCategoryId === c.id ? 'selected' : ''}>${esc(trRecLabel(c.name))}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="v358-rep-card">
              <div class="v356-sum-grid">
                <div class="v356-sum-tile is-inc"><span class="v356-st-lbl">${RL('আয়', 'Income')}</span><strong class="v356-st-val">${esc(recFmtMoney(inc))}</strong></div>
                <div class="v356-sum-tile is-exp"><span class="v356-st-lbl">${RL('ব্যয়', 'Expense')}</span><strong class="v356-st-val">${esc(recFmtMoney(exp))}</strong></div>
                <div class="v356-sum-tile is-net"><span class="v356-st-lbl">${RL(`নিট (${list.length})`, `Net (${list.length})`)}</span><strong class="v356-st-val${inc - exp < 0 ? ' is-neg' : ''}">${esc(recFmtMoney(inc - exp))}</strong></div>
              </div>
            </div>

            <div class="no-print" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button type="button" class="btn btn-primary" onclick="window.print()">${RL('PDF / প্রিন্ট', 'Print / PDF')}</button>
              <button type="button" class="btn btn-secondary" onclick="App.Finance.exportCustomCSV()">${RL('কাস্টম CSV', 'Custom CSV')}</button>
            </div>
          </div>

          <div class="v358-rep-col">
            <div class="v358-rep-card">
              <div class="v358-rc-head">
                <span class="v358-rc-title">${RL('কাস্টম খাত ব্রেকডাউন', 'Custom Category Breakdown')}</span>
              </div>
              ${this._buildDrillableCategoryBarsHTML(grouped.items, grouped.total, chartT, reportState.customFrom, reportState.customTo)}
            </div>
          </div>
        </div>
      `;
    },

    _bindCustomReportEvents() {
      const bind = (id, key) => {
        const el = document.getElementById(id);
        if (el) el.onchange = (e) => { reportState[key] = e.target.value; this.renderReports(); };
      };
      bind('cr-from', 'customFrom');
      bind('cr-to', 'customTo');
      bind('cr-type', 'customType');
      bind('cr-wal', 'customWalletId');
      bind('cr-cat', 'customCategoryId');
    },

    exportCustomCSV() {
      exportTransactionsCSV(this._getCustomReportTx(), 'OrthoLipi_Custom_Report');
    },

    /* -----------------------------------------------------
       BUDGET MANAGEMENT
       ----------------------------------------------------- */
    openBudgetsModal() {
      if (!budgetMonthKey) budgetMonthKey = U().currentMonthKey();
      const monthBudgets = S().budgets.filter((b) => b.accountId === S().activeAccountId && b.monthKey === budgetMonthKey);
      const monthExpTx = S().getMonthTransactions(budgetMonthKey).filter((t) => t.type === 'expense');
      const expenseCats = S().categories.filter((c) => c.type === 'expense');

      const totalBudget = monthBudgets.reduce((s, b) => s + U().safeNum(b.limit), 0);
      const totalSpent = monthBudgets.reduce((s, b) => {
        const sp = monthExpTx.filter((t) => t.categoryId === b.categoryId).reduce((a, t) => a + U().safeNum(t.amount), 0);
        return s + sp;
      }, 0);

      const html = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;">
          <input type="month" id="budget-month-select" class="form-control" value="${budgetMonthKey}" style="max-width:180px;min-height:38px;" />
          <div style="text-align:right;font-size:0.84rem;">
            <div>মোট বাজেট: <strong>${U().formatMoneyVisible(totalBudget)}</strong></div>
            <div>মোট খরচ: <strong style="color:var(--expense);">${U().formatMoneyVisible(totalSpent)}</strong></div>
          </div>
        </div>

        ${monthBudgets.length ? monthBudgets.map((b) => {
          const cat = S().getCategory(b.categoryId);
          const spent = monthExpTx.filter((t) => t.categoryId === b.categoryId).reduce((a, t) => a + U().safeNum(t.amount), 0);
          const limit = U().safeNum(b.limit);
          const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
          const remaining = limit - spent;
          const barCls = pct >= 100 ? 'danger' : pct >= 80 ? 'warning' : '';
          const badge = pct >= 100
            ? '<span class="badge badge-expense">বাজেট অতিক্রম!</span>'
            : pct >= 80
              ? '<span class="badge badge-warning">৮০%+ সতর্কতা</span>'
              : '<span class="badge badge-income">নিয়ন্ত্রণে</span>';

          return `
            <div class="card" style="padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="display:flex;align-items:center;gap:6px;">${IC().render(cat.icon, 'ui-svg ui-svg-sm')} ${U().escapeHtml(cat.name)}</strong>
                <div style="display:flex;align-items:center;gap:6px;">
                  ${badge}
                  <button type="button" class="btn btn-danger btn-sm" style="padding:2px 8px;min-height:26px;" onclick="App.Finance.deleteBudget('${b.id}')">✕</button>
                </div>
              </div>
              <div class="pct-top" style="font-size:0.82rem;color:var(--text-muted);">
                <span>খরচ: ${U().formatMoneyVisible(spent)} / ${U().formatMoneyVisible(limit)}</span>
                <span>${remaining >= 0 ? 'বাকি: ' + U().formatMoneyVisible(remaining) : 'অতিরিক্ত: ' + U().formatMoneyVisible(Math.abs(remaining))}</span>
              </div>
              <div class="pct-track"><div class="pct-fill ${barCls}" style="width:${Math.min(pct, 100)}%"></div></div>
            </div>
          `;
        }).join('') : '<div class="empty-state" style="padding:16px;"><div class="empty-state-text">এই মাসের জন্য কোনো বাজেট সেট করা হয়নি।</div></div>'}

        <hr style="border:none;border-top:1px solid var(--border);margin:14px 0;" />
        <h4 style="margin-bottom:10px;">বাজেট যোগ / আপডেট করুন</h4>
        <form id="budget-add-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ব্যয়ের ক্যাটাগরি</label>
              <select id="bg-cat" class="form-control">
                ${expenseCats.map((c) => `<option value="${c.id}">${U().escapeHtml(c.name)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">মাসিক লিমিট (৳)</label>
              <input type="number" step="any" min="1" id="bg-limit" class="form-control" placeholder="যেমন: ৫০০০" required />
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">বাজেট সেভ করুন</button>
        </form>
      `;

      U().openModal('বাজেট ম্যানেজমেন্ট', html);

      document.getElementById('budget-month-select').onchange = (e) => {
        if (e.target.value) {
          budgetMonthKey = e.target.value;
          this.openBudgetsModal();
        }
      };

      document.getElementById('budget-add-form').onsubmit = async (e) => {
        e.preventDefault();
        const categoryId = document.getElementById('bg-cat').value;
        const limit = U().safeNum(document.getElementById('bg-limit').value);
        if (limit <= 0) return;

        const existing = S().budgets.find(
          (b) => b.accountId === S().activeAccountId && b.monthKey === budgetMonthKey && b.categoryId === categoryId
        );
        const item = {
          id: existing ? existing.id : U().uid('bg'),
          accountId: S().activeAccountId,
          monthKey: budgetMonthKey,
          categoryId,
          limit
        };
        await DB().put('budgets', item);
        const idx = S().budgets.findIndex((b) => b.id === item.id);
        if (idx >= 0) S().budgets[idx] = item;
        else S().budgets.push(item);

        U().toast('বাজেট সেভ হয়েছে');
        this.openBudgetsModal();
        App.UI.renderHome();
      };
    },

    async deleteBudget(id) {
      await DB().delete('budgets', id);
      S().budgets = S().budgets.filter((b) => b.id !== id);
      U().toast('বাজেট মুছে ফেলা হয়েছে');
      this.openBudgetsModal();
      App.UI.renderHome();
    },

    /* -----------------------------------------------------
       SAVINGS GOALS TRACKER
       ----------------------------------------------------- */
    openSavingsModal() {
      const goals = S().savings.filter((g) => g.accountId === S().activeAccountId);
      const totalSaved = goals.reduce((s, g) => s + U().safeNum(g.savedAmount), 0);

      const html = `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:12px;">
          <div>
            <div class="setting-sub">মোট সঞ্চিত টাকা</div>
            <div style="font-size:1.25rem;font-weight:700;color:var(--primary);">${U().formatMoneyVisible(totalSaved)}</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="App.Finance.openSavingsForm()">+ নতুন লক্ষ্য</button>
        </div>

        ${goals.length ? goals.map((g) => {
          const target = Math.max(1, U().safeNum(g.targetAmount));
          const saved = U().safeNum(g.savedAmount);
          const pct = Math.min(100, Math.round((saved / target) * 100));
          const rem = Math.max(0, target - saved);
          return `
            <div class="card" style="padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;">
                <div>
                  <div style="font-weight:700;font-size:0.98rem;">${U().escapeHtml(g.title)}</div>
                  <div class="setting-sub">${g.deadline ? 'শেষ তারিখ: ' + U().formatDateBn(g.deadline) : 'নির্দিষ্ট তারিখ নেই'}</div>
                </div>
                <span class="badge ${pct >= 100 ? 'badge-income' : 'badge-primary'}">${U().toDigits(pct)}%</span>
              </div>
              <div class="pct-top" style="font-size:0.82rem;">
                <span>জমা: ${U().formatMoneyVisible(saved)}</span>
                <span>লক্ষ্য: ${U().formatMoneyVisible(target)}</span>
              </div>
              <div class="pct-track" style="margin-bottom:10px;"><div class="pct-fill income" style="width:${pct}%"></div></div>
              <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;">
                <span class="setting-sub">${rem > 0 ? 'বাকি: ' + U().formatMoneyVisible(rem) : 'লক্ষ্য পূরণ হয়েছে!'}</span>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-primary btn-sm" onclick="App.Finance.openSavingsAdjust('${g.id}', 'deposit')">+ জমা</button>
                  <button type="button" class="btn btn-secondary btn-sm" onclick="App.Finance.openSavingsAdjust('${g.id}', 'withdraw')">- তুলুন</button>
                  <button type="button" class="btn btn-secondary btn-sm" onclick="App.Finance.openSavingsForm('${g.id}')">এডিট</button>
                </div>
              </div>
            </div>
          `;
        }).join('') : '<div class="empty-state"><div class="empty-state-text">ল্যাপটপ, ভ্রমণ বা জরুরি ফান্ডের জন্য সঞ্চয় লক্ষ্য তৈরি করুন।</div></div>'}
      `;
      U().openModal('সঞ্চয় ট্র্যাকার', html);
    },

    openSavingsForm(goalId = null) {
      const existing = goalId ? S().savings.find((g) => g.id === goalId) : null;
      const html = `
        <form id="savings-form">
          <div class="form-group">
            <label class="form-label">সঞ্চয়ের লক্ষ্য</label>
            <input type="text" id="sv-title" class="form-control" placeholder="যেমন: নতুন ফোন, জরুরি ফান্ড" required value="${existing ? U().escapeHtml(existing.title) : ''}" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">লক্ষ্য পরিমাণ (৳)</label>
              <input type="number" step="any" min="1" id="sv-target" class="form-control" required value="${existing ? existing.targetAmount : ''}" />
            </div>
            <div class="form-group">
              <label class="form-label">বর্তমান জমা (৳)</label>
              <input type="number" step="any" min="0" id="sv-saved" class="form-control" value="${existing ? existing.savedAmount : 0}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">লক্ষ্য পূরণের তারিখ (ঐচ্ছিক)</label>
            <input type="date" id="sv-deadline" class="form-control" value="${existing ? (existing.deadline || '') : ''}" />
          </div>
          <div style="display:flex;gap:10px;margin-top:12px;">
            ${existing ? `<button type="button" id="sv-delete-btn" class="btn btn-danger" style="flex:0 0 100px;">মুছুন</button>` : ''}
            <button type="submit" class="btn btn-primary btn-block">সেভ করুন</button>
          </div>
        </form>
      `;
      U().openModal(existing ? 'সঞ্চয় লক্ষ্য এডিট' : 'নতুন সঞ্চয় লক্ষ্য', html);

      if (existing) {
        document.getElementById('sv-delete-btn').onclick = async () => {
          const ok = await U().confirm('লক্ষ্য মুছবেন?', `"${existing.title}" মুছে ফেলা হবে।`);
          if (!ok) return;
          await DB().delete('savings', existing.id);
          S().savings = S().savings.filter((g) => g.id !== existing.id);
          U().toast('সঞ্চয় লক্ষ্য মুছে ফেলা হয়েছে');
          this.openSavingsModal();
        };
      }

      document.getElementById('savings-form').onsubmit = async (e) => {
        e.preventDefault();
        const title = document.getElementById('sv-title').value.trim();
        const targetAmount = U().safeNum(document.getElementById('sv-target').value);
        const savedAmount = Math.max(0, U().safeNum(document.getElementById('sv-saved').value));
        if (!title || targetAmount <= 0) return;

        const item = {
          id: existing ? existing.id : U().uid('sv'),
          accountId: S().activeAccountId,
          title,
          targetAmount,
          savedAmount,
          deadline: document.getElementById('sv-deadline').value,
          createdAt: existing ? existing.createdAt : new Date().toISOString()
        };
        await DB().put('savings', item);
        const idx = S().savings.findIndex((g) => g.id === item.id);
        if (idx >= 0) S().savings[idx] = item;
        else S().savings.push(item);

        U().toast('সঞ্চয় লক্ষ্য সেভ হয়েছে');
        this.openSavingsModal();
      };
    },

    openSavingsAdjust(goalId, action) {
      const goal = S().savings.find((g) => g.id === goalId);
      if (!goal) return;
      const isDeposit = action === 'deposit';
      const html = `
        <form id="sv-adjust-form">
          <p class="setting-sub" style="margin-bottom:10px;">
            <strong>${U().escapeHtml(goal.title)}</strong> — বর্তমানে জমা আছে: <strong>${U().formatMoneyVisible(goal.savedAmount)}</strong>
          </p>
          <div class="form-group">
            <label class="form-label">${isDeposit ? 'কত টাকা জমা করবেন? (৳)' : 'কত টাকা তুলবেন? (৳)'}</label>
            <input type="number" step="any" min="1" id="sv-adj-amt" class="form-control" required autofocus />
          </div>
          <button type="submit" class="btn ${isDeposit ? 'btn-primary' : 'btn-danger'} btn-block">
            ${isDeposit ? 'জমা নিশ্চিত করুন' : 'উত্তোলন নিশ্চিত করুন'}
          </button>
        </form>
      `;
      U().openModal(isDeposit ? 'সঞ্চয়ে টাকা জমা' : 'সঞ্চয় থেকে উত্তোলন', html);

      document.getElementById('sv-adjust-form').onsubmit = async (e) => {
        e.preventDefault();
        const amt = U().safeNum(document.getElementById('sv-adj-amt').value);
        if (amt <= 0) return;
        if (!isDeposit && amt > U().safeNum(goal.savedAmount)) {
          U().toast('জমাকৃত টাকার চেয়ে বেশি তোলা যাবে না');
          return;
        }
        goal.savedAmount = isDeposit
          ? U().safeNum(goal.savedAmount) + amt
          : Math.max(0, U().safeNum(goal.savedAmount) - amt);
        await DB().put('savings', goal);
        U().haptic(14);
        U().toast(isDeposit ? `${U().formatMoneyVisible(amt)} জমা হয়েছে` : `${U().formatMoneyVisible(amt)} তোলা হয়েছে`);
        this.openSavingsModal();
      };
    },

    /* -----------------------------------------------------
       DEBT & LOAN MANAGER + WHATSAPP REMINDER
       ----------------------------------------------------- */
    openDebtsModal() {
      const all = S().debts.filter((d) => d.accountId === S().activeAccountId);
      const openDebts = all.filter((d) => !d.settled);
      const totalRec = openDebts
        .filter((d) => d.type === 'receivable')
        .reduce((s, d) => s + Math.max(0, U().safeNum(d.amount) - U().safeNum(d.paidAmount)), 0);
      const totalPay = openDebts
        .filter((d) => d.type === 'payable')
        .reduce((s, d) => s + Math.max(0, U().safeNum(d.amount) - U().safeNum(d.paidAmount)), 0);

      const list = all.filter((d) => {
        if (debtFilter.tab === 'open') return !d.settled;
        if (debtFilter.tab === 'receivable') return !d.settled && d.type === 'receivable';
        if (debtFilter.tab === 'payable') return !d.settled && d.type === 'payable';
        if (debtFilter.tab === 'settled') return d.settled;
        return true;
      });

      const html = `
        <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px;">
          <div>
            <div class="setting-sub">মোট পাওনা (পাবো)</div>
            <div style="font-size:1.1rem;font-weight:700;color:var(--income);">${U().formatMoneyVisible(totalRec)}</div>
          </div>
          <div>
            <div class="setting-sub">মোট দেনা (দেবো)</div>
            <div style="font-size:1.1rem;font-weight:700;color:var(--expense);">${U().formatMoneyVisible(totalPay)}</div>
          </div>
        </div>

        <button type="button" class="btn btn-primary btn-block" style="margin-bottom:10px;" onclick="App.Finance.openDebtForm()">+ নতুন দেনা-পাওনা লিখুন</button>

        <div class="chip-bar">
          ${[
            ['open', 'চলমান'],
            ['receivable', 'পাওনা'],
            ['payable', 'দেনা'],
            ['settled', 'পরিশোধিত']
          ].map(([k, lbl]) => `
            <button type="button" class="chip ${debtFilter.tab === k ? 'active' : ''}" onclick="App.Finance.setDebtTab('${k}')">${lbl}</button>
          `).join('')}
        </div>

        ${list.length ? list.map((d) => {
          const total = U().safeNum(d.amount);
          const paid = U().safeNum(d.paidAmount);
          const rem = Math.max(0, total - paid);
          const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
          const isRec = d.type === 'receivable';

          return `
            <div class="card" style="padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;">
                <div>
                  <div style="font-weight:700;font-size:0.98rem;">${U().escapeHtml(d.personName)}</div>
                  <div class="setting-sub">
                    ${d.phone ? U().escapeHtml(d.phone) + ' • ' : ''}
                    ${d.dueDate ? 'তারিখ: ' + U().formatDateBn(d.dueDate) : ''}
                  </div>
                </div>
                <span class="badge ${isRec ? 'badge-income' : 'badge-expense'}">${isRec ? 'পাওনা' : 'দেনা'}</span>
              </div>
              ${d.note ? `<div class="setting-sub" style="margin-bottom:6px;">নোট: ${U().escapeHtml(d.note)}</div>` : ''}
              <div class="pct-top" style="font-size:0.82rem;">
                <span>মোট: ${U().formatMoneyVisible(total)} (পরিশোধ: ${U().formatMoneyVisible(paid)})</span>
                <strong style="color:${isRec ? 'var(--income)' : 'var(--expense)'};">বাকি: ${U().formatMoneyVisible(rem)}</strong>
              </div>
              <div class="pct-track" style="margin-bottom:10px;"><div class="pct-fill ${isRec ? 'income' : ''}" style="width:${pct}%"></div></div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                ${!d.settled
                  ? `<button type="button" class="btn btn-secondary btn-sm" onclick="App.Premium.shareDebtReminder('${d.id}')">${IC().render('svg:share', 'ui-svg ui-svg-sm')} রিমাইন্ডার</button>
                     <button type="button" class="btn btn-primary btn-sm" onclick="App.Finance.openDebtPaymentModal('${d.id}')">পরিশোধ</button>`
                  : `<button type="button" class="btn btn-secondary btn-sm" onclick="App.Finance.reopenDebt('${d.id}')">পুনরায় চালু</button>`
                }
                <button type="button" class="btn btn-secondary btn-sm" onclick="App.Finance.openDebtForm('${d.id}')">এডিট</button>
              </div>
            </div>
          `;
        }).join('') : '<div class="empty-state"><div class="empty-state-text">এই তালিকায় কোনো দেনা-পাওনা নেই।</div></div>'}
      `;
      U().openModal('দেনা-পাওনা রেকর্ড', html);
    },

    resetState() { debtFilter.tab = 'open'; },

    setDebtTab(tab) { debtFilter.tab = tab; this.openDebtsModal(); },

    openDebtForm(debtId = null) {
      const existing = debtId ? S().debts.find((d) => d.id === debtId) : null;
      const html = `
        <form id="debt-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ধরন</label>
              <select id="db-type" class="form-control">
                <option value="receivable" ${!existing || existing.type === 'receivable' ? 'selected' : ''}>পাওনা (আমি পাবো)</option>
                <option value="payable" ${existing && existing.type === 'payable' ? 'selected' : ''}>দেনা (আমি দেবো)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">মোট টাকা (৳)</label>
              <input type="number" step="any" min="1" id="db-amount" class="form-control" required value="${existing ? existing.amount : ''}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">ব্যক্তির নাম</label>
            <input type="text" id="db-person" class="form-control" placeholder="যেমন: রহিম, সাকিব" required value="${existing ? U().escapeHtml(existing.personName) : ''}" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ফোন / হোয়াটসঅ্যাপ নম্বর</label>
              <input type="tel" id="db-phone" class="form-control" placeholder="017..." value="${existing ? U().escapeHtml(existing.phone || '') : ''}" />
            </div>
            <div class="form-group">
              <label class="form-label">পরিশোধের তারিখ</label>
              <input type="date" id="db-date" class="form-control" value="${existing ? (existing.dueDate || '') : U().todayISO()}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">বিবরণ / নোট</label>
            <input type="text" id="db-note" class="form-control" placeholder="কী বাবদ ধার নেওয়া বা দেওয়া" value="${existing ? U().escapeHtml(existing.note || '') : ''}" />
          </div>
          <div style="display:flex;gap:10px;margin-top:12px;">
            ${existing ? `<button type="button" id="db-delete-btn" class="btn btn-danger" style="flex:0 0 100px;">মুছুন</button>` : ''}
            <button type="submit" class="btn btn-primary btn-block">সেভ করুন</button>
          </div>
        </form>
      `;
      U().openModal(existing ? 'দেনা-পাওনা এডিট' : 'নতুন দেনা-পাওনা', html);

      if (existing) {
        document.getElementById('db-delete-btn').onclick = async () => {
          const linkedTx = S().transactions.filter((t) => t.debtId === existing.id);
          let removeLinked = false;
          if (linkedTx.length) {
            removeLinked = await U().confirm(
              'মেইন ব্যালেন্স সমন্বয় করবেন?',
              `এই হিসাবের সাথে ${U().toDigits(linkedTx.length)}টি পরিশোধের লেনদেন মেইন ব্যালেন্সে যুক্ত আছে। হিসাবটি মোছার সাথে সেগুলোও কি ব্যালেন্স থেকে বাদ দেবেন?`
            );
          }
          const removed = { ...existing };
          const removedTxs = removeLinked ? linkedTx.map((t) => ({ ...t })) : [];
          await DB().delete('debts', existing.id);
          S().debts = S().debts.filter((d) => d.id !== existing.id);
          if (removeLinked) {
            for (const tx of removedTxs) {
              await DB().delete('transactions', tx.id);
            }
            const rmIds = new Set(removedTxs.map((t) => t.id));
            S().transactions = S().transactions.filter((t) => !rmIds.has(t.id));
          }
          this.openDebtsModal();
          if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
          else App.UI.renderHome();
          U().toast('রেকর্ড মুছে ফেলা হয়েছে', async () => {
            await DB().put('debts', removed);
            S().debts.unshift(removed);
            for (const tx of removedTxs) {
              await DB().put('transactions', tx);
              S().transactions.unshift(tx);
            }
            App.UI.refreshAll();
            U().toast('রেকর্ড ফিরিয়ে আনা হয়েছে');
          });
        };
      }

      let debtSubmitting = false;
      document.getElementById('debt-form').onsubmit = async (e) => {
        e.preventDefault();
        if (debtSubmitting) return;
        const personName = document.getElementById('db-person').value.trim();
        const amount = Math.round(U().safeNum(document.getElementById('db-amount').value) * 100) / 100;
        if (!personName || amount <= 0) return;

        debtSubmitting = true;
        const submitBtn = e.target.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;
        try {
          const paidAmount = existing ? Math.min(U().safeNum(existing.paidAmount), amount) : 0;
          const item = {
            id: existing ? existing.id : U().uid('debt'),
            accountId: S().activeAccountId,
            type: document.getElementById('db-type').value,
            personName,
            phone: document.getElementById('db-phone').value.trim(),
            dueDate: document.getElementById('db-date').value,
            note: document.getElementById('db-note').value.trim(),
            amount,
            paidAmount,
            settled: paidAmount >= amount,
            payments: existing && Array.isArray(existing.payments) ? existing.payments : [],
            createdAt: existing ? existing.createdAt : new Date().toISOString()
          };
          await DB().put('debts', item);
          const idx = S().debts.findIndex((d) => d.id === item.id);
          if (idx >= 0) S().debts[idx] = item;
          else S().debts.unshift(item);

          U().toast('দেনা-পাওনা সেভ হয়েছে');
          this.openDebtsModal();
          if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
          else App.UI.renderHome();
        } finally {
          debtSubmitting = false;
          if (submitBtn) submitBtn.disabled = false;
        }
      };
    },

    openDebtPaymentModal(debtId) {
      const d = S().debts.find((item) => item.id === debtId);
      if (!d) return;
      const isRec = d.type === 'receivable';
      const rem = Math.max(0, U().safeNum(d.amount) - U().safeNum(d.paidAmount));
      const wallets = typeof S().getAccountWallets === 'function' ? S().getAccountWallets() : (S().wallets || []);
      const html = `
        <form id="debt-pay-form">
          <p class="setting-sub" style="margin-bottom:10px;">
            <strong>${U().escapeHtml(d.personName)}</strong> — বাকি আছে: <strong>${U().formatMoneyVisible(rem)}</strong>
          </p>
          <div class="form-group">
            <label class="form-label">পরিশোধের পরিমাণ (৳)</label>
            <input type="number" step="any" min="0.01" max="${rem}" id="dp-amt" class="form-control" value="${rem}" required />
          </div>
          ${wallets.length ? `
            <div class="form-group" id="dp-wal-wrap">
              <label class="form-label">${isRec ? 'কোন ওয়ালেটে টাকা যোগ হবে?' : 'কোন ওয়ালেট থেকে টাকা কাটবে?'}</label>
              <select id="dp-wallet" class="form-control">
                ${wallets.map((w) => `<option value="${U().escapeHtml(w.id)}">${U().escapeHtml(w.name)}</option>`).join('')}
              </select>
            </div>
          ` : ''}
          <label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:0.83rem;cursor:pointer;">
            <input type="checkbox" id="dp-sync-bal" checked />
            <span>${isRec ? 'মেইন ব্যালেন্সে অটো যুক্ত করুন (+আয়)' : 'মেইন ব্যালেন্স থেকে অটো কাটুন (-ব্যয়)'}</span>
          </label>
          <button type="submit" class="btn btn-primary btn-block">পরিশোধ রেকর্ড করুন</button>
        </form>
      `;
      U().openModal('আংশিক / পূর্ণ পরিশোধ', html);

      let dpSubmitting = false;
      document.getElementById('debt-pay-form').onsubmit = async (e) => {
        e.preventDefault();
        if (dpSubmitting) return;
        dpSubmitting = true;
        const dpBtn = e.target.querySelector('button[type="submit"]');
        if (dpBtn) dpBtn.disabled = true;
        try {
          const rawPay = Math.round(U().safeNum(document.getElementById('dp-amt').value) * 100) / 100;
          const pay = rem > 0 ? Math.round(Math.min(rawPay, rem) * 100) / 100 : rawPay;
          if (pay <= 0) return;
          const syncBal = Boolean(document.getElementById('dp-sync-bal')?.checked);
          const walEl = document.getElementById('dp-wallet');
          const walletId = (walEl && walEl.value) || (wallets[0] && wallets[0].id) || 'wal_cash';

          if (syncBal && App.Core && typeof App.Core.saveTransaction === 'function') {
            const txType = isRec ? 'income' : 'expense';
            const defCatId = isRec ? 'cat_inc_other' : 'cat_exp_other';
            await App.Core.saveTransaction({
              id: U().uid('tx'),
              accountId: d.accountId || S().activeAccountId,
              type: txType,
              amount: pay,
              walletId,
              categoryId: defCatId,
              date: U().todayISO(),
              note: isRec ? `পাওনা আদায়: ${d.personName}` : `দেনা পরিশোধ: ${d.personName}`,
              debtId: d.id,
              createdAt: new Date().toISOString()
            });
          }

          d.paidAmount = Math.round(Math.min(U().safeNum(d.amount), U().safeNum(d.paidAmount) + pay) * 100) / 100;
          d.settled = d.paidAmount >= Math.round(U().safeNum(d.amount) * 100) / 100;
          await DB().put('debts', d);
          U().haptic(15);
          U().toast(syncBal
            ? (isRec ? `${U().formatMoneyVisible(pay)} মেইন ব্যালেন্সে যুক্ত হয়েছে!` : `${U().formatMoneyVisible(pay)} মেইন ব্যালেন্স থেকে কাটা হয়েছে!`)
            : (d.settled ? 'সম্পূর্ণ পরিশোধ হয়েছে!' : `${U().formatMoneyVisible(pay)} পরিশোধ যুক্ত হয়েছে`));
          this.openDebtsModal();
          if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
          else App.UI.renderHome();
        } finally {
          dpSubmitting = false;
          if (dpBtn) dpBtn.disabled = false;
        }
      };
    },

    async reopenDebt(debtId) {
      const d = S().debts.find((item) => item.id === debtId);
      if (!d) return;
      const linkedTx = S().transactions.filter((t) => t.debtId === d.id);
      let reverseLinked = false;
      if (linkedTx.length) {
        reverseLinked = await U().confirm(
          'পূর্বের পরিশোধ ব্যালেন্স থেকে ফেরত নেবেন?',
          `এই হিসাবের ${U().toDigits(linkedTx.length)}টি পরিশোধ মেইন ব্যালেন্সে যোগ/বিয়োগ করা হয়েছিল। পুনরায় চালু করার সাথে ব্যালেন্সও কি আগের অবস্থায় ফেরত নেবেন?`
        );
      }
      if (reverseLinked) {
        for (const tx of linkedTx) {
          await DB().delete('transactions', tx.id);
        }
        const rmIds = new Set(linkedTx.map((t) => t.id));
        S().transactions = S().transactions.filter((t) => !rmIds.has(t.id));
      }
      d.settled = false;
      if (reverseLinked || d.paidAmount >= d.amount) {
        d.paidAmount = 0;
        d.payments = [];
      }
      await DB().put('debts', d);
      U().toast(reverseLinked ? 'হিসাব পুনরায় চালু ও মেইন ব্যালেন্স সমন্বয় হয়েছে' : 'হিসাবটি পুনরায় চালু করা হয়েছে');
      this.openDebtsModal();
      if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
      else App.UI.renderHome();
    }
  };
})();