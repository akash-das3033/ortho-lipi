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
    showAdvanced: false
  };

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
        <div class="empty-state-text">গ্রাফ দেখানোর মতো পর্যাপ্ত ডেটা নেই।</div>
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
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-label="ক্যাটাগরি গ্রাফ">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="transparent" stroke="var(--surface-2)" stroke-width="${strokeW}" />
          ${segments}
          <text x="${cx}" y="${cy - 6}" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">${U().escapeHtml(centerLabel)}</text>
          <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="var(--text)" font-size="13.5" font-weight="700">${U().escapeHtml(U().formatMoney(total))}</text>
        </svg>
        <div class="chart-legend">
          ${items.slice(0, 8).map((item) => {
            const pct = Math.round((item.amount / total) * 100);
            return `
              <div class="legend-item">
                <span class="legend-dot" style="background:${item.color};"></span>
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                  ${U().escapeHtml(item.name)} (${U().toDigits(pct)}%)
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
    const shortMonths = ['জা', 'ফে', 'মা', 'এ', 'মে', 'জু', 'জুলা', 'আ', 'সে', 'অ', 'ন', 'ডি'];
    const width = 360;
    const height = 165;
    const chartBottom = 136;
    const chartTop = 18;
    const usableH = chartBottom - chartTop;
    const groupW = width / 12;

    const bars = monthlyData.map((m, idx) => {
      const xBase = idx * groupW + 4;
      const barW = Math.max(6, (groupW - 10) / 2);
      const incH = Math.round((m.income / maxVal) * usableH);
      const expH = Math.round((m.expense / maxVal) * usableH);

      return `
        <rect x="${xBase.toFixed(1)}" y="${(chartBottom - incH).toFixed(1)}" width="${barW.toFixed(1)}" height="${incH}" rx="2" fill="var(--income)" />
        <rect x="${(xBase + barW + 2).toFixed(1)}" y="${(chartBottom - expH).toFixed(1)}" width="${barW.toFixed(1)}" height="${expH}" rx="2" fill="var(--expense)" />
        <text x="${(xBase + barW).toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="var(--text-muted)" font-size="9.5" font-weight="600">${shortMonths[idx]}</text>
      `;
    }).join('');

    return `
      <div class="chart-wrap">
        <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;" aria-label="বাৎসরিক আয়-ব্যয় গ্রাফ">
          <line x1="0" y1="${chartBottom}" x2="${width}" y2="${chartBottom}" stroke="var(--border)" stroke-width="1" />
          ${bars}
        </svg>
        <div style="display:flex;gap:16px;font-size:0.8rem;color:var(--text-muted);">
          <span style="display:flex;align-items:center;gap:5px;"><span class="legend-dot" style="background:var(--income);"></span>আয়</span>
          <span style="display:flex;align-items:center;gap:5px;"><span class="legend-dot" style="background:var(--expense);"></span>ব্যয়</span>
        </div>
      </div>
    `;
  }

  function buildPercentageBarsHTML(items, total) {
    if (!items.length || total <= 0) {
      return '<div class="empty-state-text" style="text-align:center;padding:12px;">কোনো ক্যাটাগরি ডেটা নেই।</div>';
    }
    return items.map((item) => {
      const pct = ((item.amount / total) * 100).toFixed(1);
      return `
        <div class="pct-row">
          <div class="pct-top">
            <span style="display:flex;align-items:center;gap:6px;">${IC().render(item.icon, 'ui-svg ui-svg-sm')} ${U().escapeHtml(item.name)}</span>
            <span>${U().formatMoney(item.amount)} (${U().toDigits(pct)}%)</span>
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
      U().toast('এক্সপোর্ট করার মতো কোনো লেনদেন নেই');
      return;
    }
    const headers = ['তারিখ', 'ধরন', 'ক্যাটাগরি', 'ওয়ালেট', 'পরিমাণ (টাকা)', 'নোট', 'ট্যাগ'];
    const typeMap = { income: 'আয়', expense: 'ব্যয়', transfer: 'ট্রান্সফার' };

    const rows = txList.map((t) => {
      const cat = t.type === 'transfer' ? 'ওয়ালেট ট্রান্সফার' : ((S().getCategory(t.categoryId) || {}).name || 'অন্যান্য');
      const wal = t.type === 'transfer'
        ? `${(S().getWallet(t.walletId) || {}).name || ''} -> ${(S().getWallet(t.toWalletId) || {}).name || ''}`
        : ((S().getWallet(t.walletId) || {}).name || '');
      const tags = App.Premium ? App.Premium.getTxTags(t).join(' ') : '';
      return [t.date, typeMap[t.type] || t.type, cat, wal, U().safeNum(t.amount), t.note || '', tags]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',');
    });

    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    U().downloadFile(`${filenamePrefix}_${U().todayISO()}.csv`, csv, 'text/csv;charset=utf-8;');
    U().toast('CSV/Excel ফাইল ডাউনলোড হয়েছে');
  }

  /* =======================================================
     APP.FINANCE MODULE
     ======================================================= */
  App.Finance = {
    getFilteredTransactions() {
      const all = S().getAccountTransactions();
      const q = txFilter.search.trim().toLowerCase();

      return all.filter((t) => {
        if (txFilter.type !== 'all' && t.type !== txFilter.type) return false;
        if (txFilter.categoryId !== 'all' && t.categoryId !== txFilter.categoryId) return false;
        if (txFilter.walletId !== 'all' && t.walletId !== txFilter.walletId && t.toWalletId !== txFilter.walletId) return false;
        if (txFilter.dateFrom && t.date < txFilter.dateFrom) return false;
        if (txFilter.dateTo && t.date > txFilter.dateTo) return false;

        if (q) {
          const catName = String((S().getCategory(t.categoryId) || {}).name || '').toLowerCase();
          const walName = String((S().getWallet(t.walletId) || {}).name || '').toLowerCase();
          const note = (t.note || '').toLowerCase();
          const tags = (App.Premium ? App.Premium.getTxTags(t).join(' ') : '').toLowerCase();
          const amt = String(t.amount);
          if (!catName.includes(q) && !walName.includes(q) && !note.includes(q) && !tags.includes(q) && !amt.includes(q)) {
            return false;
          }
        }
        return true;
      });
    },

    renderTransactions() {
      const el = document.getElementById('view-transactions');
      const filtered = this.getFilteredTransactions();
      const wallets = S().getAccountWallets();
      const cats = S().categories;

      let inc = 0;
      let exp = 0;
      filtered.forEach((t) => {
        if (t.type === 'income') inc += U().safeNum(t.amount);
        if (t.type === 'expense') exp += U().safeNum(t.amount);
      });

      const hasActiveFilters = Boolean(
        txFilter.search || txFilter.type !== 'all' || txFilter.categoryId !== 'all' ||
        txFilter.walletId !== 'all' || txFilter.dateFrom || txFilter.dateTo
      );

      el.innerHTML = `
        <div class="card v355-rec-toolbar" style="padding:12px;">
          <div class="v355-rec-search-row">
            <div class="v355-rec-search-pill">
              ${IC().render('svg:search', 'ui-svg ui-svg-sm')}
              <input type="search" id="tx-search-input" class="v355-rec-search-inp" autocomplete="off" placeholder="নোট, #ট্যাগ, ক্যাটাগরি বা টাকা খুঁজুন..." value="${U().escapeHtml(txFilter.search)}" />
            </div>
            <button type="button" id="tx-toggle-filter-btn" class="v355-rec-flt-btn ${txFilter.showAdvanced || hasActiveFilters ? 'is-on' : ''}">ফিল্টার</button>
          </div>

          <div class="chip-bar" style="padding-bottom:2px;">
            ${[
              ['all', 'সব'],
              ['expense', 'ব্যয়'],
              ['income', 'আয়'],
              ['transfer', 'ট্রান্সফার']
            ].map(([val, label]) => `
              <button type="button" class="chip ${txFilter.type === val ? 'active' : ''}" onclick="App.Finance.setTxFilter('type', '${val}')">${label}</button>
            `).join('')}
            <button type="button" class="chip" onclick="App.Premium.openCalendarModal()">${IC().render('svg:calendar', 'ui-svg ui-svg-sm')} ক্যালেন্ডার</button>
            <button type="button" class="chip" onclick="App.Premium.openTagsModal()">${IC().render('svg:tag', 'ui-svg ui-svg-sm')} #ট্যাগ</button>
            <button type="button" class="chip" onclick="App.UI.openRecurringModal()">${IC().render('svg:repeat', 'ui-svg ui-svg-sm')} রিপিট</button>
          </div>

          <div id="tx-advanced-filter" class="${txFilter.showAdvanced ? '' : 'hidden'}" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">ক্যাটাগরি</label>
                <select id="tx-f-cat" class="form-control" style="min-height:38px;">
                  <option value="all">সব ক্যাটাগরি</option>
                  ${cats.map((c) => `<option value="${c.id}" ${txFilter.categoryId === c.id ? 'selected' : ''}>${U().escapeHtml(c.name)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">ওয়ালেট</label>
                <select id="tx-f-wallet" class="form-control" style="min-height:38px;">
                  <option value="all">সব ওয়ালেট</option>
                  ${wallets.map((w) => `<option value="${w.id}" ${txFilter.walletId === w.id ? 'selected' : ''}>${U().escapeHtml(w.name)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group" style="margin-bottom:6px;">
                <label class="form-label">শুরুর তারিখ</label>
                <input type="date" id="tx-f-from" class="form-control" style="min-height:38px;" value="${txFilter.dateFrom}" />
              </div>
              <div class="form-group" style="margin-bottom:6px;">
                <label class="form-label">শেষ তারিখ</label>
                <input type="date" id="tx-f-to" class="form-control" style="min-height:38px;" value="${txFilter.dateTo}" />
              </div>
            </div>
            ${hasActiveFilters ? `<button type="button" class="btn btn-secondary btn-sm btn-block" style="margin-top:6px;" onclick="App.Finance.resetTxFilters()">ফিল্টার রিসেট করুন</button>` : ''}
          </div>
        </div>

        <div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;padding:10px;">
          <div>
            <div class="setting-sub">আয়</div>
            <div id="tx-sum-inc" style="font-weight:700;color:var(--income);font-size:0.9rem;">${U().formatMoney(inc)}</div>
          </div>
          <div>
            <div class="setting-sub">ব্যয়</div>
            <div id="tx-sum-exp" style="font-weight:700;color:var(--expense);font-size:0.9rem;">${U().formatMoney(exp)}</div>
          </div>
          <div>
            <div id="tx-sum-cnt" class="setting-sub">নিট (${U().toDigits(filtered.length)}টি)</div>
            <div id="tx-sum-net" style="font-weight:700;font-size:0.9rem;">${U().formatMoney(inc - exp)}</div>
          </div>
        </div>

        <div class="setting-sub" style="text-align:center;margin-bottom:6px;">টিপস: যেকোনো হিসাব ডানে টানলে কপি, বামে টানলে ডিলিট হবে</div>

        <div id="tx-filtered-list">
          ${filtered.length
            ? App.UI.renderDateGroupedTxList(filtered)
            : `<div class="card empty-state"><div class="empty-state-text">এই ফিল্টারে কোনো লেনদেন পাওয়া যায়নি।</div></div>`
          }
        </div>
      `;

      const searchInput = document.getElementById('tx-search-input');
      let txSearchTimer = null;
      if (searchInput) {
        searchInput.oninput = (e) => {
          txFilter.search = e.target.value;
          if (txSearchTimer) clearTimeout(txSearchTimer);
          txSearchTimer = setTimeout(() => {
            const listEl = document.getElementById('tx-filtered-list');
            if (!listEl) return;
            const flt = this.getFilteredTransactions();
            let sInc = 0; let sExp = 0;
            flt.forEach((t) => {
              if (t.type === 'income') sInc += U().safeNum(t.amount);
              if (t.type === 'expense') sExp += U().safeNum(t.amount);
            });
            const elI = document.getElementById('tx-sum-inc');
            const elE = document.getElementById('tx-sum-exp');
            const elN = document.getElementById('tx-sum-net');
            const elC = document.getElementById('tx-sum-cnt');
            if (elI) elI.textContent = U().formatMoney(sInc);
            if (elE) elE.textContent = U().formatMoney(sExp);
            if (elN) elN.textContent = U().formatMoney(sInc - sExp);
            if (elC) elC.textContent = `নিট (${U().toDigits(flt.length)}টি)`;
            listEl.innerHTML = flt.length
              ? App.UI.renderDateGroupedTxList(flt)
              : `<div class="card empty-state"><div class="empty-state-text">এই ফিল্টারে কোনো লেনদেন পাওয়া যায়নি।</div></div>`;
          }, 75);
        };
      }

      document.getElementById('tx-toggle-filter-btn').onclick = () => {
        txFilter.showAdvanced = !txFilter.showAdvanced;
        this.renderTransactions();
      };

      document.getElementById('tx-f-cat').onchange = (e) => this.setTxFilter('categoryId', e.target.value);
      document.getElementById('tx-f-wallet').onchange = (e) => this.setTxFilter('walletId', e.target.value);
      document.getElementById('tx-f-from').onchange = (e) => this.setTxFilter('dateFrom', e.target.value);
      document.getElementById('tx-f-to').onchange = (e) => this.setTxFilter('dateTo', e.target.value);
    },

    setTxFilter(key, val) {
      txFilter[key] = val;
      this.renderTransactions();
    },

    resetTxFilters() {
      txFilter.search = '';
      txFilter.type = 'all';
      txFilter.categoryId = 'all';
      txFilter.walletId = 'all';
      txFilter.dateFrom = '';
      txFilter.dateTo = '';
      this.renderTransactions();
    },

    /* -----------------------------------------------------
       REPORTS TAB (MONTHLY, YEARLY, CUSTOM + SUMMARY CARD)
       ----------------------------------------------------- */
    renderReports() {
      const el = document.getElementById('view-reports');
      if (!reportState.monthKey) reportState.monthKey = U().currentMonthKey();
      if (!reportState.customFrom) reportState.customFrom = S().getCycleRange(U().currentMonthKey()).start;
      if (!reportState.customTo) reportState.customTo = U().todayISO();

      const headerNav = `
        <div class="segment no-print">
          <button type="button" class="segment-btn ${reportState.mode === 'monthly' ? 'active' : ''}" onclick="App.Finance.setReportMode('monthly')">মাসিক</button>
          <button type="button" class="segment-btn ${reportState.mode === 'yearly' ? 'active' : ''}" onclick="App.Finance.setReportMode('yearly')">বাৎসরিক</button>
          <button type="button" class="segment-btn ${reportState.mode === 'custom' ? 'active' : ''}" onclick="App.Finance.setReportMode('custom')">কাস্টম</button>
        </div>
      `;

      if (reportState.mode === 'monthly') {
        el.innerHTML = headerNav + this._renderMonthlyReportHTML();
        document.getElementById('rep-month-picker').onchange = (e) => {
          if (e.target.value) {
            reportState.monthKey = e.target.value;
            this.renderReports();
          }
        };
      } else if (reportState.mode === 'yearly') {
        el.innerHTML = headerNav + this._renderYearlyReportHTML();
      } else {
        el.innerHTML = headerNav + this._renderCustomReportHTML();
        this._bindCustomReportEvents();
      }
    },

    setReportMode(mode) { reportState.mode = mode; this.renderReports(); },
    setReportChartType(type) { reportState.chartType = type; this.renderReports(); },

    shiftReportMonth(delta) {
      const [y, m] = reportState.monthKey.split('-').map(Number);
      const d = new Date(y, m - 1 + delta, 1);
      reportState.monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      this.renderReports();
    },

    shiftReportYear(delta) { reportState.year += delta; this.renderReports(); },

    _renderMonthlyReportHTML() {
      const ym = reportState.monthKey;
      const cycle = S().getCycleRange(ym);
      const monthTx = S().getMonthTransactions(ym);
      const summary = S().getMonthSummary(ym);
      const grouped = groupByCategory(monthTx, reportState.chartType);
      const savePct = summary.income > 0 ? Math.round(((summary.income - summary.expense) / summary.income) * 100) : 0;

      return `
        <div class="card no-print" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Finance.shiftReportMonth(-1)">‹</button>
          <label style="position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:38px;padding:6px 14px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);font-weight:700;font-size:0.9rem;color:var(--text);cursor:pointer;min-width:165px;">
            <span>${(S().settings && S().settings.appLang === 'en') ? new Date(Number(ym.split('-')[0]), Number(ym.split('-')[1]) - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : U().formatMonthBn(ym)} ▾</span>
            <input type="month" id="rep-month-picker" value="${ym}" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;" />
          </label>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Finance.shiftReportMonth(1)">›</button>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <strong>${U().formatMonthBn(ym)} — সারসংক্ষেপ</strong>
            <span class="badge ${summary.net >= 0 ? 'badge-income' : 'badge-expense'}">${summary.net >= 0 ? 'উদ্বৃত্ত' : 'ঘাটতি'}</span>
          </div>
          ${Number(S().settings.monthStartDay || 1) > 1 ? `<div class="setting-sub" style="margin-bottom:8px;">সাইকেল: ${U().formatDateBn(cycle.start)} — ${U().formatDateBn(cycle.end)}</div>` : '<div style="height:6px;"></div>'}
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
            <div style="background:var(--surface-2);padding:10px 6px;border-radius:12px;">
              <div class="setting-sub">মোট আয়</div>
              <div style="font-weight:700;color:var(--income);">${U().formatMoney(summary.income)}</div>
            </div>
            <div style="background:var(--surface-2);padding:10px 6px;border-radius:12px;">
              <div class="setting-sub">মোট ব্যয়</div>
              <div style="font-weight:700;color:var(--expense);">${U().formatMoney(summary.expense)}</div>
            </div>
            <div style="background:var(--surface-2);padding:10px 6px;border-radius:12px;">
              <div class="setting-sub">নিট (${U().toDigits(savePct)}%)</div>
              <div style="font-weight:700;">${U().formatMoney(summary.net)}</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="section-title">আয়-ব্যয় গ্রাফ</span>
            <div class="no-print" style="display:flex;gap:6px;">
              <button type="button" class="btn btn-sm ${reportState.chartType === 'expense' ? 'btn-danger' : 'btn-secondary'}" onclick="App.Finance.setReportChartType('expense')">ব্যয়</button>
              <button type="button" class="btn btn-sm ${reportState.chartType === 'income' ? 'btn-primary' : 'btn-secondary'}" onclick="App.Finance.setReportChartType('income')">আয়</button>
            </div>
          </div>
          ${buildDonutSVG(grouped.items, grouped.total, reportState.chartType === 'expense' ? 'মোট ব্যয়' : 'মোট আয়')}
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:12px;">পার্সেন্টেজ বার (${reportState.chartType === 'expense' ? 'ব্যয়ের খাত' : 'আয়ের খাত'})</div>
          ${buildPercentageBarsHTML(grouped.items, grouped.total)}
        </div>

        <div class="no-print" style="display:flex;flex-direction:column;gap:8px;margin-top:6px;">
          <button type="button" class="btn btn-primary btn-block" onclick="App.Premium.openSummaryCardModal('${ym}')">
            ${IC().render('svg:share', 'ui-svg ui-svg-sm')} মাসিক সামারি ছবি কার্ড বানান (হোয়াটসঅ্যাপ শেয়ার)
          </button>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" class="btn btn-secondary" onclick="window.print()">PDF / প্রিন্ট</button>
            <button type="button" class="btn btn-secondary" onclick="App.Finance.exportMonthlyCSV()">CSV / Excel</button>
          </div>
        </div>
      `;
    },

    exportMonthlyCSV() {
      const monthTx = S().getMonthTransactions(reportState.monthKey);
      exportTransactionsCSV(monthTx, `HisabPro_Monthly_${reportState.monthKey}`);
    },

    _renderYearlyReportHTML() {
      const y = reportState.year;
      const monthly = [];
      let totalInc = 0;
      let totalExp = 0;

      for (let m = 1; m <= 12; m++) {
        const key = `${y}-${String(m).padStart(2, '0')}`;
        const s = S().getMonthSummary(key);
        monthly.push({ monthIndex: m - 1, key, ...s });
        totalInc += s.income;
        totalExp += s.expense;
      }

      return `
        <div class="card no-print" style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Finance.shiftReportYear(-1)">‹ ${U().toDigits(y - 1)}</button>
          <strong style="font-size:1.05rem;">${U().toDigits(y)} সাল</strong>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Finance.shiftReportYear(1)">${U().toDigits(y + 1)} ›</button>
        </div>

        <div class="card">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
            <div style="background:var(--surface-2);padding:10px 6px;border-radius:12px;">
              <div class="setting-sub">বার্ষিক আয়</div>
              <div style="font-weight:700;color:var(--income);">${U().formatMoney(totalInc)}</div>
            </div>
            <div style="background:var(--surface-2);padding:10px 6px;border-radius:12px;">
              <div class="setting-sub">বার্ষিক ব্যয়</div>
              <div style="font-weight:700;color:var(--expense);">${U().formatMoney(totalExp)}</div>
            </div>
            <div style="background:var(--surface-2);padding:10px 6px;border-radius:12px;">
              <div class="setting-sub">বার্ষিক নিট</div>
              <div style="font-weight:700;">${U().formatMoney(totalInc - totalExp)}</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:8px;">১২ মাসের আয়-ব্যয় তুলনা</div>
          ${buildYearlyBarSVG(monthly)}
        </div>

        <div class="card">
          <div class="section-title" style="margin-bottom:10px;">মাসভিত্তিক বিবরণী (${U().toDigits(y)})</div>
          ${monthly.map((m) => `
            <div class="setting-row" style="padding:9px 0;">
              <div>
                <div class="setting-title">${U().BN_MONTHS[m.monthIndex]}</div>
                <div class="setting-sub">${U().toDigits(m.count)}টি লেনদেন</div>
              </div>
              <div style="text-align:right;font-size:0.84rem;">
                <div style="color:var(--income);font-weight:600;">আয়: ${U().formatMoney(m.income)}</div>
                <div style="color:var(--expense);font-weight:600;">ব্যয়: ${U().formatMoney(m.expense)}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="no-print" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px;">
          <button type="button" class="btn btn-primary" onclick="window.print()">PDF / প্রিন্ট</button>
          <button type="button" class="btn btn-secondary" onclick="App.Finance.exportYearlyCSV()">CSV / Excel</button>
        </div>
      `;
    },

    exportYearlyCSV() {
      const yearTx = S().getAccountTransactions().filter((t) => t.date.startsWith(`${reportState.year}-`));
      exportTransactionsCSV(yearTx, `HisabPro_Yearly_${reportState.year}`);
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
      const wallets = S().getAccountWallets();
      const cats = S().categories;
      const list = this._getCustomReportTx();
      let inc = 0;
      let exp = 0;
      list.forEach((t) => {
        if (t.type === 'income') inc += U().safeNum(t.amount);
        if (t.type === 'expense') exp += U().safeNum(t.amount);
      });
      const expGroup = groupByCategory(list, 'expense');

      return `
        <div class="card no-print">
          <div class="section-title" style="margin-bottom:10px;">রিপোর্ট কাস্টমাইজেশন</div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">শুরুর তারিখ</label>
              <input type="date" id="cr-from" class="form-control" value="${reportState.customFrom}" />
            </div>
            <div class="form-group">
              <label class="form-label">শেষ তারিখ</label>
              <input type="date" id="cr-to" class="form-control" value="${reportState.customTo}" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ধরন</label>
              <select id="cr-type" class="form-control">
                <option value="all" ${reportState.customType === 'all' ? 'selected' : ''}>সব লেনদেন</option>
                <option value="expense" ${reportState.customType === 'expense' ? 'selected' : ''}>শুধু ব্যয়</option>
                <option value="income" ${reportState.customType === 'income' ? 'selected' : ''}>শুধু আয়</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">ওয়ালেট</label>
              <select id="cr-wallet" class="form-control">
                <option value="all">সব ওয়ালেট</option>
                ${wallets.map((w) => `<option value="${w.id}" ${reportState.customWalletId === w.id ? 'selected' : ''}>${U().escapeHtml(w.name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">ক্যাটাগরি</label>
            <select id="cr-cat" class="form-control">
              <option value="all">সব ক্যাটাগরি</option>
              ${cats.map((c) => `<option value="${c.id}" ${reportState.customCategoryId === c.id ? 'selected' : ''}>${U().escapeHtml(c.name)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="card">
          <div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:8px;">
            সময়কাল: <strong>${U().formatDateBn(reportState.customFrom)}</strong> — <strong>${U().formatDateBn(reportState.customTo)}</strong> (${U().toDigits(list.length)}টি লেনদেন)
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
            <div style="background:var(--surface-2);padding:9px 5px;border-radius:10px;">
              <div class="setting-sub">আয়</div>
              <div style="font-weight:700;color:var(--income);">${U().formatMoney(inc)}</div>
            </div>
            <div style="background:var(--surface-2);padding:9px 5px;border-radius:10px;">
              <div class="setting-sub">ব্যয়</div>
              <div style="font-weight:700;color:var(--expense);">${U().formatMoney(exp)}</div>
            </div>
            <div style="background:var(--surface-2);padding:9px 5px;border-radius:10px;">
              <div class="setting-sub">নিট</div>
              <div style="font-weight:700;">${U().formatMoney(inc - exp)}</div>
            </div>
          </div>
        </div>

        ${expGroup.items.length ? `
          <div class="card">
            <div class="section-title" style="margin-bottom:10px;">খাতভিত্তিক ব্যয় বিভাজন</div>
            ${buildPercentageBarsHTML(expGroup.items, expGroup.total)}
          </div>
        ` : ''}

        <div class="no-print" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
          <button type="button" class="btn btn-primary" onclick="window.print()">PDF / প্রিন্ট</button>
          <button type="button" class="btn btn-secondary" onclick="App.Finance.exportCustomCSV()">CSV / Excel</button>
        </div>

        ${list.length
          ? `<div class="tx-list">${list.slice(0, 40).map((t) => App.UI.renderTxItem(t, false)).join('')}</div>`
          : `<div class="card empty-state"><div class="empty-state-text">এই কাস্টম রিপোর্টে কোনো লেনদেন নেই।</div></div>`
        }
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
      bind('cr-wallet', 'customWalletId');
      bind('cr-cat', 'customCategoryId');
    },

    exportCustomCSV() {
      exportTransactionsCSV(this._getCustomReportTx(), 'HisabPro_Custom_Report');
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