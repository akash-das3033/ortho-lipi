/* =========================================================
   অর্থলিপি v2.9 Final — Pro Financial Tools Suite
   • 30-Day / 52-Week Savings Challenge Grid
   • Multi-Day Tour & Event Expense Manager
   • DPS / FDR & EMI Installment Tracker
   • Receipt Gallery & Gadget Warranty Vault (+ Bell Alert)
   • Multiple Checklists (Upgrades Bazar Checklist)
   • Zakat & Finance Calculator (Discount / VAT / Loan EMI)
   • "Ortho Lipi Recap" 9:16 Story PNG Cards (Monthly/Yearly)
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;
  const IC = () => App.Icons;

  const FONT = '"Hind Siliguri", "Noto Sans Bengali", sans-serif';

  function round2(n) {
    const v = Number(n);
    return Number.isFinite(v) ? Math.round((v + Number.EPSILON) * 100) / 100 : 0;
  }

  function addMonthsISO(isoDate, months) {
    const [y, m, d] = String(isoDate || U().todayISO()).slice(0, 10).split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1 + Number(months || 0), 1);
    const maxD = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
    dt.setDate(Math.min(d || 1, maxD));
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function daysUntil(isoDate) {
    if (!isoDate) return 0;
    const today = new Date(U().todayISO() + 'T00:00:00');
    const target = new Date(String(isoDate).slice(0, 10) + 'T00:00:00');
    return Math.round((target - today) / 86400000);
  }

  function getSettingObj(key, fallback) {
    if (!S() || !S().settings || S().settings[key] === undefined) return fallback;
    return S().settings[key];
  }

  async function saveSettingObj(key, value) {
    await S().saveSetting(key, value);
  }

  function compressImageFile(file, maxW = 720, quality = 0.72) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const sc = Math.min(1, maxW / img.width);
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.width * sc);
          cv.height = Math.round(img.height * sc);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          resolve(cv.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => resolve('');
        img.src = ev.target.result;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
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
  }

  /* =======================================================
     1. 30-DAY / 52-WEEK SAVINGS CHALLENGE GRID
     ======================================================= */
  function getChallengeState() {
    const def = {
      mode: '30d',     // 30d | 52w
      style: 'fixed',  // fixed | step
      unit: 100,
      checked30: [],
      checked52: []
    };
    return { ...def, ...(getSettingObj('v29SavingsChallenge', {}) || {}) };
  }

  function getChallengeBoxAmount(cfg, idx) {
    const base = Math.max(10, round2(cfg.unit || 100));
    if (cfg.style === 'step') return round2(base * (idx + 1));
    return base;
  }

  /* =======================================================
     2. MULTI-DAY TOUR / EVENT MANAGER HELPERS
     ======================================================= */
  function getTours() {
    const list = getSettingObj('v29Tours', []);
    return Array.isArray(list) ? list : [];
  }

  function computeTourSettlement(tour) {
    const members = Array.isArray(tour.members) ? tour.members : [];
    const expenses = Array.isArray(tour.expenses) ? tour.expenses : [];
    const paidMap = {};
    const shareMap = {};
    members.forEach((m) => { paidMap[m.id] = 0; shareMap[m.id] = 0; });

    let total = 0;
    expenses.forEach((ex) => {
      const amt = round2(ex.amount);
      if (amt <= 0) return;
      total = round2(total + amt);
      if (paidMap[ex.paidBy] !== undefined) paidMap[ex.paidBy] = round2(paidMap[ex.paidBy] + amt);
      let targets = (Array.isArray(ex.splitAmong) && ex.splitAmong.length)
        ? ex.splitAmong.filter((id) => shareMap[id] !== undefined)
        : members.map((m) => m.id);
      if (!targets.length) targets = members.map((m) => m.id);
      if (targets.length) {
        const per = amt / targets.length;
        targets.forEach((id) => { shareMap[id] = round2(shareMap[id] + per); });
      }
    });

    const stats = members.map((m) => {
      const paid = paidMap[m.id] || 0;
      const share = shareMap[m.id] || 0;
      const bal = round2(paid - share);
      return { member: m, paid, share, bal };
    });

    const creditors = stats.filter((s) => s.bal > 0.5).map((s) => ({ name: s.member.name, id: s.member.id, isMe: Boolean(s.member.isMe), amount: s.bal }));
    const debtors = stats.filter((s) => s.bal < -0.5).map((s) => ({ name: s.member.name, id: s.member.id, isMe: Boolean(s.member.isMe), amount: Math.abs(s.bal) }));
    const settlements = [];
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = round2(Math.min(debtors[i].amount, creditors[j].amount));
      if (pay > 0) {
        settlements.push({
          from: debtors[i].name, fromIsMe: debtors[i].isMe,
          to: creditors[j].name, toIsMe: creditors[j].isMe,
          amount: pay
        });
      }
      debtors[i].amount = round2(debtors[i].amount - pay);
      creditors[j].amount = round2(creditors[j].amount - pay);
      if (debtors[i].amount <= 0.5) i++;
      if (creditors[j].amount <= 0.5) j++;
    }

    return { total, stats, settlements };
  }

  /* =======================================================
     3. DPS / FDR & EMI TRACKER HELPERS
     ======================================================= */
  function getEmiList() {
    const list = getSettingObj('v29DpsEmi', []);
    return Array.isArray(list) ? list : [];
  }

  function calcMaturityEstimate(item) {
    const amt = round2(item.amount);
    const n = Math.max(1, parseInt(item.totalInstallments, 10) || 12);
    const rate = Math.max(0, round2(item.interestRate || 0));
    if (item.kind === 'fdr') {
      const years = n / 12;
      const mat = round2(amt * Math.pow(1 + rate / 100, years));
      return { principal: amt, maturity: mat, profit: round2(mat - amt) };
    }
    if (item.kind === 'dps') {
      const principal = round2(amt * n);
      const r = rate / 100 / 12;
      let mat = principal;
      if (r > 0) {
        mat = round2(amt * (((Math.pow(1 + r, n) - 1) / r) * (1 + r)));
      }
      return { principal, maturity: mat, profit: round2(mat - principal) };
    }
    const totalPay = round2(amt * n);
    return { principal: totalPay, maturity: totalPay, profit: 0 };
  }

  /* =======================================================
     4. WARRANTY VAULT HELPERS (+ BELL ALERT)
     ======================================================= */
  function getWarranties() {
    const list = getSettingObj('v29Warranties', []);
    return Array.isArray(list) ? list : [];
  }

  function getExpiringWarranties(withinDays = 30) {
    return getWarranties()
      .map((w) => ({ ...w, daysLeft: daysUntil(w.expiryDate) }))
      .filter((w) => w.daysLeft >= 0 && w.daysLeft <= withinDays)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }

  /* =======================================================
     5. MULTIPLE CHECKLISTS (UPGRADES BAZAR CHECKLIST)
     ======================================================= */
  let activeChecklistId = 'default_bazar';

  function getExtraChecklists() {
    const list = getSettingObj('v29Checklists', []);
    return Array.isArray(list) ? list : [];
  }

  function installMultiChecklistHook() {
    if (!App.Premium || App.Premium._v29MultiChecklist) return;
    App.Premium._v29MultiChecklist = true;
    const origBazar = App.Premium.openBazarModal.bind(App.Premium);

    App.Premium.openBazarModal = function () {
      const extraLists = getExtraChecklists();
      if (activeChecklistId !== 'default_bazar' && !extraLists.some((l) => l.id === activeChecklistId)) {
        activeChecklistId = 'default_bazar';
      }

      const tabsBar = `
        <div class="chip-bar" style="margin-bottom:10px;">
          <button type="button" class="chip ${activeChecklistId === 'default_bazar' ? 'active' : ''}" onclick="App.ToolsSuite.selectChecklist('default_bazar')">🛒 দৈনিক বাজার</button>
          ${extraLists.map((l) => `<button type="button" class="chip ${activeChecklistId === l.id ? 'active' : ''}" onclick="App.ToolsSuite.selectChecklist('${l.id}')">📋 ${U().escapeHtml(l.name)}</button>`).join('')}
          <button type="button" class="chip" style="border-style:dashed;color:var(--primary);" onclick="App.ToolsSuite.createChecklistPrompt()">+ নতুন লিস্ট</button>
        </div>
      `;

      if (activeChecklistId === 'default_bazar') {
        origBazar();
        const body = document.getElementById('modal-body');
        if (body) body.insertAdjacentHTML('afterbegin', tabsBar);
        return;
      }

      const cur = extraLists.find((l) => l.id === activeChecklistId);
      if (!cur) { activeChecklistId = 'default_bazar'; return origBazar(); }
      const items = Array.isArray(cur.items) ? cur.items : [];
      const checkedItems = items.filter((i) => i.checked);
      const checkedTotal = round2(checkedItems.reduce((s, i) => s + U().safeNum(i.price), 0));
      const allTotal = round2(items.reduce((s, i) => s + U().safeNum(i.price), 0));
      const wallets = S().getAccountWallets();

      const html = `
        ${tabsBar}
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong>${U().escapeHtml(cur.name)} (${U().toDigits(checkedItems.length)}/${U().toDigits(items.length)})</strong>
          <button type="button" class="btn btn-danger btn-sm" style="min-height:28px;padding:2px 9px;font-size:0.75rem;" onclick="App.ToolsSuite.deleteChecklist('${cur.id}')">লিস্ট মুছুন</button>
        </div>

        <form id="v29-cl-add-form" class="card" style="padding:11px;">
          <div class="form-row" style="margin-bottom:8px;">
            <input type="text" id="v29-cl-name" class="form-control" placeholder="আইটেমের নাম *" required style="min-height:38px;" />
            <input type="number" step="any" min="0" id="v29-cl-price" class="form-control" placeholder="দাম ৳ (ঐচ্ছিক)" style="min-height:38px;" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm btn-block">+ তালিকায় যোগ করুন</button>
        </form>

        ${allTotal > 0 ? `
          <div class="card" style="display:flex;justify-content:space-between;padding:9px 12px;font-size:0.84rem;">
            <span>সম্পন্ন: <strong style="color:var(--primary);">${U().formatMoneyVisible(checkedTotal)}</strong></span>
            <span>মোট আনুমানিক: <strong>${U().formatMoneyVisible(allTotal)}</strong></span>
          </div>
        ` : ''}

        ${items.length ? `<div class="tx-list" style="margin-bottom:12px;">
          ${items.map((it) => `
            <div class="tx-item" style="padding:8px 10px;${it.checked ? 'background:var(--primary-soft);border-color:var(--primary);' : ''}">
              <input type="checkbox" ${it.checked ? 'checked' : ''} onchange="App.ToolsSuite.toggleChecklistItem('${cur.id}','${it.id}')" style="width:19px;height:19px;cursor:pointer;flex-shrink:0;" />
              <div class="tx-info">
                <div class="tx-title" style="${it.checked ? 'text-decoration:line-through;opacity:0.8;' : ''}">${U().escapeHtml(it.name)}</div>
              </div>
              <input type="number" step="any" min="0" class="form-control" value="${it.price || ''}" placeholder="৳" onchange="App.ToolsSuite.updateChecklistPrice('${cur.id}','${it.id}', this.value)" style="width:80px;min-height:32px;padding:3px 6px;text-align:right;font-weight:700;" />
              <button type="button" class="btn btn-danger btn-sm" style="padding:3px 7px;min-height:30px;" onclick="App.ToolsSuite.deleteChecklistItem('${cur.id}','${it.id}')">✕</button>
            </div>
          `).join('')}
        </div>` : '<div class="empty-state"><div class="empty-state-text">এই তালিকায় কোনো আইটেম নেই। উপরে নতুন আইটেম যোগ করুন।</div></div>'}

        ${checkedTotal > 0 ? `
          <div class="card" style="padding:11px;">
            <div class="form-group" style="margin-bottom:8px;">
              <label class="form-label">ওয়ালেট নির্বাচন করুন</label>
              <select id="v29-cl-wal" class="form-control" style="min-height:36px;">${wallets.map((w) => `<option value="${w.id}">${U().escapeHtml(w.name)}</option>`).join('')}</select>
            </div>
            <button type="button" class="btn btn-primary btn-sm btn-block" onclick="App.ToolsSuite.convertChecklistToExpense('${cur.id}')">
              সম্পন্ন আইটেম (${U().formatMoneyVisible(checkedTotal)}) খরচ হিসেবে সেভ করুন
            </button>
          </div>
        ` : ''}
      `;

      U().openModal('মাল্টিপল চেকলিস্ট', html);

      document.getElementById('v29-cl-add-form').onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('v29-cl-name').value.trim();
        const price = Math.max(0, round2(document.getElementById('v29-cl-price').value));
        if (!name) return;
        const lists = getExtraChecklists();
        const target = lists.find((l) => l.id === cur.id);
        if (!target) return;
        target.items = Array.isArray(target.items) ? target.items : [];
        target.items.unshift({ id: U().uid('ci'), name, price, checked: false });
        await saveSettingObj('v29Checklists', lists);
        U().haptic(10);
        App.Premium.openBazarModal();
      };
    };
  }

  /* =======================================================
     PUBLIC API: App.ToolsSuite
     ======================================================= */
  let activeTourId = null;
  let tourTab = 'expenses';
  let emiTab = 'all';
  let vaultTab = 'receipts';
  let calcTab = 'zakat';
  let recapState = { period: 'month', ym: '', year: new Date().getFullYear(), card: 0 };

  App.ToolsSuite = {
    /* ----- A. SAVINGS CHALLENGE GRID ----- */
    openChallengeModal() {
      const cfg = getChallengeState();
      const totalBoxes = cfg.mode === '52w' ? 52 : 30;
      const checkedArr = cfg.mode === '52w' ? (cfg.checked52 || []) : (cfg.checked30 || []);
      const checkedSet = new Set(checkedArr);

      let goalTotal = 0;
      let savedTotal = 0;
      const boxes = [];
      for (let i = 0; i < totalBoxes; i++) {
        const amt = getChallengeBoxAmount(cfg, i);
        goalTotal = round2(goalTotal + amt);
        const done = checkedSet.has(i);
        if (done) savedTotal = round2(savedTotal + amt);
        boxes.push({ idx: i, amt, done });
      }
      const pct = goalTotal > 0 ? Math.round((savedTotal / goalTotal) * 100) : 0;

      const html = `
        <div class="segment" style="margin-bottom:10px;">
          <button type="button" class="segment-btn ${cfg.mode === '30d' ? 'active' : ''}" onclick="App.ToolsSuite.setChallengeOpt('mode','30d')">৩০-দিন চ্যালেঞ্জ</button>
          <button type="button" class="segment-btn ${cfg.mode === '52w' ? 'active' : ''}" onclick="App.ToolsSuite.setChallengeOpt('mode','52w')">৫২-সপ্তাহ চ্যালেঞ্জ</button>
        </div>

        <div class="card" style="padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <div>
              <div class="setting-sub">সঞ্চিত হয়েছে (${U().toDigits(checkedSet.size)}/${U().toDigits(totalBoxes)})</div>
              <div style="font-size:1.35rem;font-weight:800;color:var(--income);">${U().formatMoneyVisible(savedTotal)}</div>
            </div>
            <div style="text-align:right;">
              <div class="setting-sub">মোট লক্ষ্য</div>
              <strong>${U().formatMoneyVisible(goalTotal)} (${U().toDigits(pct)}%)</strong>
            </div>
          </div>
          <div class="pct-track" style="margin-bottom:10px;"><div class="pct-fill income" style="width:${pct}%"></div></div>

          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:space-between;">
            <div style="display:flex;gap:5px;align-items:center;">
              <button type="button" class="chip ${cfg.style === 'fixed' ? 'active' : ''}" style="padding:4px 10px;font-size:0.75rem;" onclick="App.ToolsSuite.setChallengeOpt('style','fixed')">সমান অঙ্ক</button>
              <button type="button" class="chip ${cfg.style === 'step' ? 'active' : ''}" style="padding:4px 10px;font-size:0.75rem;" onclick="App.ToolsSuite.setChallengeOpt('style','step')">ক্রমবর্ধমান</button>
            </div>
            <div style="display:flex;gap:5px;align-items:center;">
              <span class="setting-sub">বেস ৳:</span>
              <input type="number" min="10" step="10" class="form-control" value="${cfg.unit}" onchange="App.ToolsSuite.setChallengeOpt('unit', this.value)" style="width:78px;min-height:30px;padding:2px 6px;font-size:0.82rem;font-weight:700;" />
            </div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:12px;">
          ${boxes.map((b) => `
            <button type="button" onclick="App.ToolsSuite.toggleChallengeBox(${b.idx})" style="border:1.5px solid ${b.done ? 'var(--income)' : 'var(--border)'};background:${b.done ? 'var(--income)' : 'var(--surface)'};color:${b.done ? '#fff' : 'var(--text)'};border-radius:11px;padding:7px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:1px;">
              <span style="font-size:0.65rem;opacity:0.85;">${cfg.mode === '52w' ? 'সঃ' : 'দিঃ'}${U().toDigits(b.idx + 1)}</span>
              <strong style="font-size:0.76rem;">৳${U().toDigits(b.amt)}</strong>
            </button>
          `).join('')}
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.ToolsSuite.resetChallenge()">রিসেট করুন</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="App.ToolsSuite.shareChallengeProgress(${savedTotal}, ${goalTotal}, ${checkedSet.size}, ${totalBoxes})">অগ্রগতি শেয়ার</button>
        </div>
      `;
      U().openModal('সঞ্চয় চ্যালেঞ্জ গ্রিড', html);
    },

    async setChallengeOpt(key, val) {
      const cfg = getChallengeState();
      cfg[key] = key === 'unit' ? Math.max(10, round2(val)) : val;
      await saveSettingObj('v29SavingsChallenge', cfg);
      this.openChallengeModal();
    },

    async toggleChallengeBox(idx) {
      const cfg = getChallengeState();
      const arrKey = cfg.mode === '52w' ? 'checked52' : 'checked30';
      const set = new Set(cfg[arrKey] || []);
      if (set.has(idx)) set.delete(idx);
      else set.add(idx);
      cfg[arrKey] = Array.from(set);
      await saveSettingObj('v29SavingsChallenge', cfg);
      U().haptic(12);
      this.openChallengeModal();
    },

    async resetChallenge() {
      if (!(await U().confirm('চ্যালেঞ্জ রিসেট করবেন?', 'এই চ্যালেঞ্জের সব টিক মুছে নতুন করে শুরু হবে।'))) return;
      const cfg = getChallengeState();
      if (cfg.mode === '52w') cfg.checked52 = [];
      else cfg.checked30 = [];
      await saveSettingObj('v29SavingsChallenge', cfg);
      this.openChallengeModal();
    },

    shareChallengeProgress(saved, goal, doneCnt, totalCnt) {
      const msg = `🎯 *অর্থলিপি সঞ্চয় চ্যালেঞ্জ*\nসম্পন্ন: ${U().toDigits(doneCnt)}/${U().toDigits(totalCnt)} ধাপ\nমোট সঞ্চয়: *${U().formatMoneyVisible(saved)}* / ${U().formatMoneyVisible(goal)}\nছোট ছোট সঞ্চয়ই বড় স্বপ্নের ভিত্তি!`;
      U().openShareBox(msg, '');
    },

    /* ----- B. MULTI-DAY TOUR / EVENT MANAGER ----- */
    openTourModal(tourId = null) {
      const tours = getTours();
      if (tourId) activeTourId = tourId;

      if (!activeTourId || !tours.some((t) => t.id === activeTourId)) {
        activeTourId = null;
        const html = `
          <form id="v29-tour-add-form" class="card" style="padding:12px;">
            <strong style="display:block;font-size:0.9rem;margin-bottom:8px;">নতুন ট্যুর বা ইভেন্ট খুলুন</strong>
            <div class="form-row" style="margin-bottom:8px;">
              <input type="text" id="tr-title" class="form-control" placeholder="যেমন: কক্সবাজার ট্যুর" required />
              <input type="date" id="tr-date" class="form-control" value="${U().todayISO()}" />
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <input type="text" id="tr-mems" class="form-control" placeholder="সদস্যদের নাম কমা দিয়ে (যেমন: আমি, রাকিব, সাকিব)" required />
            </div>
            <button type="submit" class="btn btn-primary btn-sm btn-block">+ নতুন ট্যুর তৈরি করুন</button>
          </form>

          ${tours.length ? tours.map((t) => {
            const c = computeTourSettlement(t);
            return `
              <div class="card" style="padding:12px;cursor:pointer;" onclick="App.ToolsSuite.openTourModal('${t.id}')">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;">
                  <div>
                    <strong style="font-size:0.98rem;">${U().escapeHtml(t.title)}</strong>
                    <div class="setting-sub">${U().formatDateBn(t.date)} • ${U().toDigits((t.members || []).length)} জন • ${U().toDigits((t.expenses || []).length)}টি খরচ</div>
                  </div>
                  <strong style="color:var(--primary);">${U().formatMoneyVisible(c.total)}</strong>
                </div>
              </div>
            `;
          }).join('') : '<div class="empty-state"><div class="empty-state-text">কয়েক দিনের ট্যুর, পিকনিক বা অনুষ্ঠানের প্রতিটি খরচ এখানে লিখে রাখলে শেষে ১ ক্লিকে সবার হিসাব নিষ্পত্তি হবে!</div></div>'}
        `;
        U().openModal('মাল্টি-ডে ট্যুর ও ইভেন্ট ম্যানেজার', html);

        document.getElementById('v29-tour-add-form').onsubmit = async (e) => {
          e.preventDefault();
          const title = document.getElementById('tr-title').value.trim();
          const date = document.getElementById('tr-date').value || U().todayISO();
          const names = document.getElementById('tr-mems').value.split(',').map((s) => s.trim()).filter(Boolean);
          if (!title || names.length < 2) { U().toast('অন্তত ২ জন সদস্যের নাম কমা দিয়ে লিখুন'); return; }
          const newTour = {
            id: U().uid('tour'),
            title, date,
            members: names.map((nm, idx) => ({ id: U().uid('tm'), name: nm, isMe: idx === 0 })),
            expenses: []
          };
          const list = getTours();
          list.unshift(newTour);
          await saveSettingObj('v29Tours', list);
          activeTourId = newTour.id;
          tourTab = 'expenses';
          U().toast('নতুন ট্যুর তৈরি হয়েছে!');
          this.openTourModal(newTour.id);
        };
        return;
      }

      const tour = tours.find((t) => t.id === activeTourId);
      const calc = computeTourSettlement(tour);
      let body = '';

      if (tourTab === 'expenses') {
        body = `
          <form id="v29-tr-exp-form" class="card" style="padding:11px;">
            <div class="form-row" style="margin-bottom:7px;">
              <input type="text" id="te-title" class="form-control" placeholder="খরচের নাম (যেমন: হোটেল, বাস)" required />
              <input type="number" step="any" min="1" id="te-amt" class="form-control" placeholder="টাকা (৳) *" required />
            </div>
            <div class="form-row" style="margin-bottom:7px;">
              <select id="te-paidby" class="form-control">${tour.members.map((m) => `<option value="${m.id}">দিয়েছে: ${U().escapeHtml(m.name)}</option>`).join('')}</select>
              <input type="date" id="te-date" class="form-control" value="${U().todayISO()}" />
            </div>
            <details style="margin-bottom:8px;font-size:0.8rem;">
              <summary style="cursor:pointer;color:var(--primary);font-weight:700;">সবার সমান ভাগ (চাইলে নির্দিষ্ট সদস্য বাছাই করুন)</summary>
              <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">
                ${tour.members.map((m) => `<label style="display:flex;align-items:center;gap:4px;"><input type="checkbox" class="te-sp" value="${m.id}" checked /> ${U().escapeHtml(m.name)}</label>`).join('')}
              </div>
            </details>
            <button type="submit" class="btn btn-primary btn-sm btn-block">+ ট্যুরের খরচ যোগ করুন</button>
          </form>

          ${(tour.expenses || []).map((ex) => {
            const payer = tour.members.find((m) => m.id === ex.paidBy);
            return `
              <div class="tx-item" style="padding:8px 10px;cursor:default;">
                <div class="tx-info">
                  <div class="tx-title">${U().escapeHtml(ex.title)}</div>
                  <div class="tx-meta">${U().formatDateBn(ex.date)} • দিয়েছে: <strong>${U().escapeHtml(payer ? payer.name : '—')}</strong> • ${U().toDigits((ex.splitAmong || tour.members).length)} জনের ভাগ</div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <strong style="color:var(--expense);">${U().formatMoneyVisible(ex.amount)}</strong>
                  <button type="button" class="btn btn-danger btn-sm" style="padding:2px 7px;min-height:26px;" onclick="App.ToolsSuite.deleteTourExpense('${tour.id}','${ex.id}')">✕</button>
                </div>
              </div>
            `;
          }).join('') || '<div class="empty-state"><div class="empty-state-text">এখনো কোনো খরচ যোগ হয়নি।</div></div>'}
        `;
      } else if (tourTab === 'settlement') {
        body = `
          <div class="card" style="padding:12px;">
            <strong style="display:block;margin-bottom:8px;">সদস্যভিত্তিক হিসাব</strong>
            ${calc.stats.map((s) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-top:1px solid var(--border);font-size:0.84rem;">
                <div><strong>${U().escapeHtml(s.member.name)}</strong><div class="setting-sub">দিয়েছে: ${U().formatMoneyVisible(s.paid)} • ভাগ: ${U().formatMoneyVisible(s.share)}</div></div>
                <span class="badge ${s.bal >= 0 ? 'badge-income' : 'badge-expense'}">${s.bal >= 0 ? 'পাবে' : 'দিবে'} ${U().formatMoneyVisible(Math.abs(s.bal))}</span>
              </div>
            `).join('')}
          </div>

          <div class="card" style="padding:12px;">
            <strong style="display:block;margin-bottom:8px;">কে কাকে কত দিবে (চূড়ান্ত নিষ্পত্তি):</strong>
            ${calc.settlements.length ? calc.settlements.map((st) => `
              <div style="display:flex;justify-content:space-between;padding:5px 0;font-size:0.88rem;border-top:1px solid var(--border);">
                <span><strong>${U().escapeHtml(st.from)}</strong> ➔ <strong>${U().escapeHtml(st.to)}</strong></span>
                <strong style="color:var(--primary);">${U().formatMoneyVisible(st.amount)}</strong>
              </div>
            `).join('') : '<div class="setting-sub">সব হিসাব সমানভাবে মিলে গেছে!</div>'}
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" onclick="App.ToolsSuite.shareTourReport('${tour.id}')">💬 রিপোর্ট শেয়ার</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.ToolsSuite.saveTourToDebts('${tour.id}')">দেনা-পাওনায় সেভ</button>
          </div>
        `;
      } else {
        body = `
          <form id="v29-tr-mem-form" style="display:flex;gap:6px;margin-bottom:10px;">
            <input type="text" id="tm-new-name" class="form-control" placeholder="নতুন বন্ধুর নাম..." required />
            <button type="submit" class="btn btn-primary btn-sm">+ যোগ</button>
          </form>
          ${tour.members.map((m) => `
            <div class="tx-item" style="padding:8px 10px;cursor:default;">
              <div class="tx-info"><div class="tx-title">${U().escapeHtml(m.name)} ${m.isMe ? '<span class="badge badge-primary">আমি</span>' : ''}</div></div>
            </div>
          `).join('')}
          <button type="button" class="btn btn-danger btn-sm btn-block" style="margin-top:12px;" onclick="App.ToolsSuite.deleteTour('${tour.id}')">এই ট্যুরটি মুছে ফেলুন</button>
        `;
      }

      U().openModal(tour.title, `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.ToolsSuite.backToTours()">‹ সব ট্যুর</button>
          <span class="badge badge-primary">মোট খরচ: ${U().formatMoneyVisible(calc.total)}</span>
        </div>
        <div class="segment" style="margin-bottom:10px;">
          <button type="button" class="segment-btn ${tourTab === 'expenses' ? 'active' : ''}" onclick="App.ToolsSuite.setTourTab('expenses')">খরচ (${U().toDigits((tour.expenses || []).length)})</button>
          <button type="button" class="segment-btn ${tourTab === 'settlement' ? 'active' : ''}" onclick="App.ToolsSuite.setTourTab('settlement')">নিষ্পত্তি</button>
          <button type="button" class="segment-btn ${tourTab === 'members' ? 'active' : ''}" onclick="App.ToolsSuite.setTourTab('members')">সদস্য (${U().toDigits(tour.members.length)})</button>
        </div>
        ${body}
      `);

      const expForm = document.getElementById('v29-tr-exp-form');
      if (expForm) {
        expForm.onsubmit = async (e) => {
          e.preventDefault();
          const title = document.getElementById('te-title').value.trim();
          const amount = round2(document.getElementById('te-amt').value);
          const paidBy = document.getElementById('te-paidby').value;
          const date = document.getElementById('te-date').value || U().todayISO();
          const splitAmong = Array.from(document.querySelectorAll('.te-sp:checked')).map((el) => el.value);
          if (!title || amount <= 0 || !splitAmong.length) return;
          const list = getTours();
          const tObj = list.find((x) => x.id === tour.id);
          if (!tObj) return;
          tObj.expenses.unshift({ id: U().uid('te'), title, amount, paidBy, date, splitAmong });
          await saveSettingObj('v29Tours', list);
          U().haptic(12);
          this.openTourModal(tour.id);
        };
      }

      const memForm = document.getElementById('v29-tr-mem-form');
      if (memForm) {
        memForm.onsubmit = async (e) => {
          e.preventDefault();
          const nm = document.getElementById('tm-new-name').value.trim();
          if (!nm) return;
          const list = getTours();
          const tObj = list.find((x) => x.id === tour.id);
          if (tObj) {
            tObj.members.push({ id: U().uid('tm'), name: nm, isMe: false });
            await saveSettingObj('v29Tours', list);
          }
          this.openTourModal(tour.id);
        };
      }
    },

    backToTours() { activeTourId = null; this.openTourModal(null); },
    setTourTab(t) { tourTab = t; this.openTourModal(activeTourId); },

    async deleteTourExpense(tourId, expId) {
      const list = getTours();
      const tObj = list.find((x) => x.id === tourId);
      if (tObj) {
        tObj.expenses = tObj.expenses.filter((e) => e.id !== expId);
        await saveSettingObj('v29Tours', list);
      }
      this.openTourModal(tourId);
    },

    async deleteTour(tourId) {
      if (!(await U().confirm('ট্যুরটি মুছবেন?', 'এই ট্যুরের সব খরচ মুছে যাবে।'))) return;
      await saveSettingObj('v29Tours', getTours().filter((x) => x.id !== tourId));
      activeTourId = null;
      this.openTourModal(null);
    },

    shareTourReport(tourId) {
      const tour = getTours().find((x) => x.id === tourId);
      if (!tour) return;
      const calc = computeTourSettlement(tour);
      const lines = [
        `🧳 *${tour.title} — ট্যুর হিসাব*`,
        `মোট খরচ: *${U().formatMoneyVisible(calc.total)}* (${U().toDigits(tour.members.length)} জন)`,
        '',
        '📌 চূড়ান্ত নিষ্পত্তি:',
        ...(calc.settlements.length ? calc.settlements.map((s) => `• ${s.from} ➔ ${s.to}: *${U().formatMoneyVisible(s.amount)}*`) : ['• সবার হিসাব সমান!']),
        '',
        '— অর্থলিপি অ্যাপ'
      ];
      U().openShareBox(lines.join('\n'), '');
    },

    async saveTourToDebts(tourId) {
      const tour = getTours().find((x) => x.id === tourId);
      if (!tour) return;
      const calc = computeTourSettlement(tour);
      const mine = calc.settlements.filter((s) => s.fromIsMe || s.toIsMe);
      if (!mine.length) { U().toast('আপনার (প্রথম সদস্য) কোনো দেনা-পাওনা নেই'); return; }
      for (const row of mine) {
        const isRec = row.toIsMe;
        const debt = {
          id: U().uid('debt'),
          accountId: S().activeAccountId,
          type: isRec ? 'receivable' : 'payable',
          personName: isRec ? row.from : row.to,
          phone: '',
          dueDate: U().todayISO(),
          note: `ট্যুর হিসাব: ${tour.title}`,
          amount: row.amount,
          paidAmount: 0,
          settled: false,
          createdAt: new Date().toISOString()
        };
        await DB().put('debts', debt);
        S().debts.unshift(debt);
      }
      U().toast(`${U().toDigits(mine.length)}টি হিসাব দেনা-পাওনায় যুক্ত হয়েছে!`);
      App.UI.refreshAll();
    },

    /* ----- C. DPS / FDR & EMI TRACKER ----- */
    openEmiModal(tab = null) {
      if (tab) emiTab = tab;
      const all = getEmiList();
      const filtered = emiTab === 'all' ? all : all.filter((x) => x.kind === emiTab);
      const totalDpsFdr = round2(all.filter((x) => x.kind !== 'emi').reduce((s, x) => s + (x.kind === 'fdr' ? round2(x.amount) : round2(x.amount * (x.paidCount || 0))), 0));
      const totalEmiLeft = round2(all.filter((x) => x.kind === 'emi').reduce((s, x) => s + Math.max(0, (x.totalInstallments - (x.paidCount || 0)) * round2(x.amount)), 0));

      const kindLabel = { dps: 'DPS', fdr: 'FDR', emi: 'কিস্তি (EMI)' };

      const html = `
        <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:11px;text-align:center;">
          <div><div class="setting-sub">DPS / FDR জমা</div><strong style="color:var(--income);">${U().formatMoneyVisible(totalDpsFdr)}</strong></div>
          <div><div class="setting-sub">EMI বাকি</div><strong style="color:var(--expense);">${U().formatMoneyVisible(totalEmiLeft)}</strong></div>
        </div>

        <button type="button" class="btn btn-primary btn-sm btn-block" style="margin-bottom:10px;" onclick="App.ToolsSuite.openEmiForm()">+ নতুন DPS / FDR / কিস্তি যোগ</button>

        <div class="chip-bar" style="margin-bottom:8px;">
          ${[['all', 'সব'], ['dps', 'DPS'], ['fdr', 'FDR'], ['emi', 'EMI কিস্তি']].map(([k, lbl]) => `<button type="button" class="chip ${emiTab === k ? 'active' : ''}" onclick="App.ToolsSuite.openEmiModal('${k}')">${lbl}</button>`).join('')}
        </div>

        ${filtered.length ? filtered.map((it) => {
          const est = calcMaturityEstimate(it);
          const paid = parseInt(it.paidCount, 10) || 0;
          const totalN = Math.max(1, parseInt(it.totalInstallments, 10) || 12);
          const pct = it.kind === 'fdr' ? (daysUntil(addMonthsISO(it.startDate, totalN)) <= 0 ? 100 : 50) : Math.min(100, Math.round((paid / totalN) * 100));
          const matDate = addMonthsISO(it.startDate, totalN);
          const nextDue = it.kind === 'fdr' ? matDate : addMonthsISO(it.startDate, paid);

          return `
            <div class="card" style="padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:5px;">
                <div>
                  <strong>${U().escapeHtml(it.title)}</strong>
                  <div class="setting-sub">${U().escapeHtml(it.bank || kindLabel[it.kind])} • ${it.kind === 'fdr' ? 'মেয়াদ: ' + U().toDigits(totalN) + ' মাস' : `${U().toDigits(paid)}/${U().toDigits(totalN)} কিস্তি সম্পন্ন`}</div>
                </div>
                <span class="badge ${it.kind === 'emi' ? 'badge-expense' : 'badge-income'}">${kindLabel[it.kind]}</span>
              </div>
              <div class="pct-track" style="margin:6px 0;"><div class="pct-fill ${it.kind === 'emi' ? '' : 'income'}" style="width:${pct}%"></div></div>
              <div style="font-size:0.8rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;margin-bottom:8px;">
                <span>${it.kind === 'fdr' ? 'মূল টাকা: ' : 'প্রতি কিস্তি: '}<strong>${U().formatMoneyVisible(it.amount)}</strong></span>
                <span>${it.kind === 'emi' ? 'মোট পরিশোধযোগ্য: ' : 'মেয়াদ শেষে সম্ভাব্য: '}<strong style="color:var(--primary);">${U().formatMoneyVisible(est.maturity)}</strong></span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding-top:7px;">
                <span class="setting-sub">${it.kind === 'fdr' ? 'মেয়াদ শেষ: ' : 'পরবর্তী: '}${U().formatDateBn(nextDue)}</span>
                <div style="display:flex;gap:6px;">
                  ${it.kind !== 'fdr' && paid < totalN ? `<button type="button" class="btn btn-primary btn-sm" style="min-height:28px;padding:3px 10px;font-size:0.75rem;" onclick="App.ToolsSuite.payEmiInstallment('${it.id}')">কিস্তি দিন ✓</button>` : ''}
                  <button type="button" class="btn btn-danger btn-sm" style="min-height:28px;padding:3px 8px;" onclick="App.ToolsSuite.deleteEmi('${it.id}')">✕</button>
                </div>
              </div>
            </div>
          `;
        }).join('') : '<div class="empty-state"><div class="empty-state-text">আপনার মাসিক DPS, FDR বা কিস্তিতে কেনা পণ্যের হিসাব এখানে রাখুন।</div></div>'}
      `;
      U().openModal('DPS / FDR ও কিস্তি (EMI) ট্র্যাকার', html);
    },

    openEmiForm() {
      U().openModal('নতুন DPS / FDR / কিস্তি', `
        <form id="v29-emi-form">
          <div class="form-row">
            <div class="form-group"><label class="form-label">ধরন</label>
              <select id="em-kind" class="form-control"><option value="dps">DPS (মাসিক সঞ্চয়)</option><option value="fdr">FDR (ফিক্সড ডিপোজিট)</option><option value="emi">EMI / কিস্তি</option></select>
            </div>
            <div class="form-group"><label class="form-label">ব্যাংক / প্রতিষ্ঠান</label><input type="text" id="em-bank" class="form-control" placeholder="যেমন: DBBL, বিকাশ" /></div>
          </div>
          <div class="form-group"><label class="form-label">শিরোনাম *</label><input type="text" id="em-title" class="form-control" placeholder="যেমন: ৫ বছরের DPS বা ল্যাপটপ কিস্তি" required /></div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">কিস্তি / মূল টাকা (৳) *</label><input type="number" step="any" min="1" id="em-amt" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">মোট কিস্তি / মাস *</label><input type="number" min="1" id="em-tot" class="form-control" value="12" required /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">মুনাফা / সুদ % (বার্ষিক)</label><input type="number" step="any" min="0" id="em-rate" class="form-control" value="8" /></div>
            <div class="form-group"><label class="form-label">আগেই পরিশোধিত কিস্তি</label><input type="number" min="0" id="em-paid" class="form-control" value="0" /></div>
          </div>
          <div class="form-group"><label class="form-label">শুরুর তারিখ</label><input type="date" id="em-start" class="form-control" value="${U().todayISO()}" required /></div>
          <button type="submit" class="btn btn-primary btn-block">সেভ করুন</button>
        </form>
      `);
      document.getElementById('v29-emi-form').onsubmit = async (e) => {
        e.preventDefault();
        const item = {
          id: U().uid('emi'),
          kind: document.getElementById('em-kind').value,
          bank: document.getElementById('em-bank').value.trim(),
          title: document.getElementById('em-title').value.trim(),
          amount: round2(document.getElementById('em-amt').value),
          totalInstallments: Math.max(1, parseInt(document.getElementById('em-tot').value, 10) || 12),
          interestRate: round2(document.getElementById('em-rate').value),
          paidCount: Math.max(0, parseInt(document.getElementById('em-paid').value, 10) || 0),
          startDate: document.getElementById('em-start').value || U().todayISO()
        };
        const list = getEmiList();
        list.unshift(item);
        await saveSettingObj('v29DpsEmi', list);
        U().toast('রেকর্ড সেভ হয়েছে');
        this.openEmiModal();
      };
    },

    async payEmiInstallment(id) {
      const list = getEmiList();
      const it = list.find((x) => x.id === id);
      if (!it) return;
      const wallets = S().getAccountWallets();
      const syncWallet = await U().confirm(
        `কিস্তি #${U().toDigits((it.paidCount || 0) + 1)} পরিশোধ`,
        `${it.title}-এর ${U().formatMoneyVisible(it.amount)} মূল হিসাব খাতায় (ওয়ালেট থেকে ব্যয় হিসেবে) যোগ করতে চান?`
      );
      it.paidCount = Math.min(it.totalInstallments, (it.paidCount || 0) + 1);
      await saveSettingObj('v29DpsEmi', list);

      if (syncWallet && wallets.length && App.Core) {
        const expCat = S().categories.find((c) => c.id === 'cat_exp_other') || S().categories.find((c) => c.type === 'expense');
        await App.Core.saveTransaction({
          id: U().uid('tx'),
          accountId: S().activeAccountId,
          type: 'expense',
          amount: round2(it.amount),
          categoryId: expCat ? expCat.id : 'cat_exp_other',
          walletId: wallets[0].id,
          date: U().todayISO(),
          note: `${it.title} — কিস্তি #${it.paidCount} #${it.kind.toUpperCase()}`,
          tags: [`#${it.kind.toUpperCase()}`],
          createdAt: new Date().toISOString()
        });
        App.UI.refreshAll();
      }
      U().haptic(16);
      U().toast('কিস্তি পরিশোধ রেকর্ড হয়েছে ✓');
      this.openEmiModal();
    },

    async deleteEmi(id) {
      if (!(await U().confirm('মুছে ফেলবেন?', 'এই DPS/FDR/EMI রেকর্ডটি মুছে যাবে।'))) return;
      await saveSettingObj('v29DpsEmi', getEmiList().filter((x) => x.id !== id));
      this.openEmiModal();
    },

    /* ----- D. RECEIPT GALLERY & WARRANTY VAULT ----- */
    openVaultModal(tab = null) {
      if (tab) vaultTab = tab;
      const receipts = S().getAccountTransactions().filter((t) => Boolean(t.receiptImage));
      const warranties = getWarranties().map((w) => ({ ...w, daysLeft: daysUntil(w.expiryDate) }))
        .sort((a, b) => a.daysLeft - b.daysLeft);

      let body = '';
      if (vaultTab === 'receipts') {
        body = receipts.length ? `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${receipts.map((t) => {
              const cat = S().getCategory(t.categoryId);
              return `
                <div class="card" style="padding:7px;margin-bottom:0;cursor:pointer;" onclick="App.ToolsSuite.viewReceiptFull('${t.id}')">
                  <img src="${t.receiptImage}" alt="রিসিট" style="width:100%;height:110px;object-fit:cover;border-radius:8px;margin-bottom:5px;" />
                  <div style="font-weight:700;font-size:0.8rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${U().escapeHtml(t.note || cat.name)}</div>
                  <div class="setting-sub" style="font-size:0.72rem;">${U().formatDateBn(t.date)} • ${U().formatMoneyVisible(t.amount)}</div>
                </div>
              `;
            }).join('')}
          </div>
        ` : '<div class="empty-state"><div class="empty-state-text">লেনদেন যোগ করার সময় রিসিটের ছবি দিলে সব রিসিট এখানে একসাথে গ্যালারি আকারে জমবে।</div></div>';
      } else {
        body = `
          <button type="button" class="btn btn-primary btn-sm btn-block" style="margin-bottom:10px;" onclick="App.ToolsSuite.openWarrantyForm()">+ নতুন গ্যাজেট / ওয়ারেন্টি যোগ</button>
          ${warranties.length ? warranties.map((w) => {
            const expired = w.daysLeft < 0;
            const soon = !expired && w.daysLeft <= 30;
            const badge = expired
              ? '<span class="badge badge-expense">মেয়াদ শেষ</span>'
              : soon
                ? `<span class="badge badge-warning">আর ${U().toDigits(w.daysLeft)} দিন!</span>`
                : `<span class="badge badge-income">${U().toDigits(w.daysLeft)} দিন বাকি</span>`;
            return `
              <div class="card" style="padding:11px 12px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <div>
                    <strong>${U().escapeHtml(w.name)}</strong>
                    <div class="setting-sub">${w.shop ? U().escapeHtml(w.shop) + ' • ' : ''}কেনা: ${U().formatDateBn(w.purchaseDate)}</div>
                    <div class="setting-sub">শেষ: <strong>${U().formatDateBn(w.expiryDate)}</strong>${w.price ? ' • ' + U().formatMoneyVisible(w.price) : ''}</div>
                  </div>
                  ${badge}
                </div>
                ${w.photo ? `<img src="${w.photo}" alt="ওয়ারেন্টি" style="width:100%;max-height:130px;object-fit:cover;border-radius:8px;margin-top:8px;border:1px solid var(--border);" />` : ''}
                <div style="display:flex;justify-content:flex-end;margin-top:7px;">
                  <button type="button" class="btn btn-danger btn-sm" style="min-height:26px;padding:2px 9px;font-size:0.74rem;" onclick="App.ToolsSuite.deleteWarranty('${w.id}')">মুছুন</button>
                </div>
              </div>
            `;
          }).join('') : '<div class="empty-state"><div class="empty-state-text">ফোন, ল্যাপটপ, রাউটার বা ফ্রিজের ওয়ারেন্টি কার্ডের ছবি ও মেয়াদ এখানে সেভ রাখুন—শেষ হওয়ার ৩০ দিন আগে নোটিফিকেশন পাবেন।</div></div>'}
        `;
      }

      U().openModal('রিসিট ও ওয়ারেন্টি ভল্ট', `
        <div class="segment" style="margin-bottom:12px;">
          <button type="button" class="segment-btn ${vaultTab === 'receipts' ? 'active' : ''}" onclick="App.ToolsSuite.openVaultModal('receipts')">🧾 রিসিট গ্যালারি (${U().toDigits(receipts.length)})</button>
          <button type="button" class="segment-btn ${vaultTab === 'warranty' ? 'active' : ''}" onclick="App.ToolsSuite.openVaultModal('warranty')">🛡️ ওয়ারেন্টি (${U().toDigits(warranties.length)})</button>
        </div>
        ${body}
      `);
    },

    viewReceiptFull(txId) {
      const t = S().transactions.find((x) => x.id === txId);
      if (!t || !t.receiptImage) return;
      U().openModal('রিসিট ভিউয়ার', `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.ToolsSuite.openVaultModal('receipts')">‹ গ্যালারিতে ফিরুন</button>
        <img src="${t.receiptImage}" style="width:100%;border-radius:12px;border:1px solid var(--border);margin-bottom:10px;" />
        <div class="card" style="padding:10px;font-size:0.86rem;">
          <strong>${U().escapeHtml(t.note || ((S().getCategory(t.categoryId) || {}).name || 'অন্যান্য'))}</strong>
          <div class="setting-sub">${U().formatDateBn(t.date)} • ${U().formatMoneyVisible(t.amount)}</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm btn-block" onclick="App.UI.openTransactionModal('${t.id}')">মূল লেনদেন এডিট করুন</button>
      `);
    },

    openWarrantyForm() {
      let pendingPhoto = '';
      U().openModal('নতুন ওয়ারেন্টি কার্ড', `
        <form id="v29-war-form">
          <div class="form-row">
            <div class="form-group"><label class="form-label">পণ্যের নাম *</label><input type="text" id="wr-name" class="form-control" placeholder="যেমন: রাউটার, হেডফোন" required /></div>
            <div class="form-group"><label class="form-label">দাম (৳)</label><input type="number" id="wr-price" class="form-control" placeholder="0" /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">কেনার তারিখ *</label><input type="date" id="wr-date" class="form-control" value="${U().todayISO()}" required /></div>
            <div class="form-group"><label class="form-label">ওয়ারেন্টি (মাস) *</label><input type="number" min="1" id="wr-months" class="form-control" value="12" required /></div>
          </div>
          <div class="form-group"><label class="form-label">দোকান / ব্র্যান্ড</label><input type="text" id="wr-shop" class="form-control" placeholder="যেমন: Star Tech, দারাজ" /></div>
          <div class="form-group">
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">📷 ওয়ারেন্টি কার্ড / মেমো ছবি<input type="file" id="wr-photo" accept="image/*" style="display:none;" /></label>
            <div id="wr-pv" style="margin-top:6px;"></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">ওয়ারেন্টি সেভ করুন</button>
        </form>
      `);
      document.getElementById('wr-photo').onchange = async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        pendingPhoto = await compressImageFile(f, 700, 0.7);
        if (pendingPhoto) document.getElementById('wr-pv').innerHTML = `<img src="${pendingPhoto}" style="width:100%;max-height:130px;object-fit:cover;border-radius:8px;" />`;
      };
      document.getElementById('v29-war-form').onsubmit = async (e) => {
        e.preventDefault();
        const pDate = document.getElementById('wr-date').value || U().todayISO();
        const months = Math.max(1, parseInt(document.getElementById('wr-months').value, 10) || 12);
        const list = getWarranties();
        list.unshift({
          id: U().uid('war'),
          name: document.getElementById('wr-name').value.trim(),
          price: round2(document.getElementById('wr-price').value),
          shop: document.getElementById('wr-shop').value.trim(),
          purchaseDate: pDate,
          months,
          expiryDate: addMonthsISO(pDate, months),
          photo: pendingPhoto
        });
        await saveSettingObj('v29Warranties', list);
        U().toast('ওয়ারেন্টি ভল্টে সেভ হয়েছে');
        if (App.NotifCenter && App.NotifCenter.refreshBadge) App.NotifCenter.refreshBadge();
        this.openVaultModal('warranty');
      };
    },

    async deleteWarranty(id) {
      await saveSettingObj('v29Warranties', getWarranties().filter((x) => x.id !== id));
      if (App.NotifCenter && App.NotifCenter.refreshBadge) App.NotifCenter.refreshBadge();
      this.openVaultModal('warranty');
    },

    /* ----- E. MULTIPLE CHECKLISTS ACTIONS ----- */
    selectChecklist(id) { activeChecklistId = id; App.Premium.openBazarModal(); },
    createChecklistPrompt() {
      U().openModal('নতুন চেকলিস্ট তৈরি', `
        <form id="v29-new-cl-form">
          <div class="chip-bar" style="margin-bottom:8px;">
            ${['ট্যুর প্যাকিং', 'ঈদ শপিং', 'মাসিক মুদি', 'পরীক্ষার প্রস্তুতি'].map((p) => `<button type="button" class="chip" onclick="document.getElementById('v29-ncl-inp').value='${p}'">${p}</button>`).join('')}
          </div>
          <div class="form-group"><label class="form-label">লিস্টের নাম *</label><input type="text" id="v29-ncl-inp" class="form-control" placeholder="যেমন: ট্যুর প্যাকিং" required autofocus /></div>
          <button type="submit" class="btn btn-primary btn-block">লিস্ট তৈরি করুন</button>
        </form>
      `);
      document.getElementById('v29-new-cl-form').onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('v29-ncl-inp').value.trim();
        if (!name) return;
        const lists = getExtraChecklists();
        const newList = { id: U().uid('cl'), name, items: [] };
        lists.push(newList);
        await saveSettingObj('v29Checklists', lists);
        activeChecklistId = newList.id;
        App.Premium.openBazarModal();
      };
    },
    async toggleChecklistItem(listId, itemId) {
      const lists = getExtraChecklists();
      const l = lists.find((x) => x.id === listId);
      const it = l && l.items.find((x) => x.id === itemId);
      if (it) { it.checked = !it.checked; await saveSettingObj('v29Checklists', lists); }
      App.Premium.openBazarModal();
    },
    async updateChecklistPrice(listId, itemId, val) {
      const lists = getExtraChecklists();
      const l = lists.find((x) => x.id === listId);
      const it = l && l.items.find((x) => x.id === itemId);
      if (it) { it.price = Math.max(0, round2(val)); await saveSettingObj('v29Checklists', lists); }
      App.Premium.openBazarModal();
    },
    async deleteChecklistItem(listId, itemId) {
      const lists = getExtraChecklists();
      const l = lists.find((x) => x.id === listId);
      if (l) { l.items = l.items.filter((x) => x.id !== itemId); await saveSettingObj('v29Checklists', lists); }
      App.Premium.openBazarModal();
    },
    async deleteChecklist(listId) {
      if (!(await U().confirm('লিস্টটি মুছবেন?', 'এই তালিকার সব আইটেম মুছে যাবে।'))) return;
      await saveSettingObj('v29Checklists', getExtraChecklists().filter((x) => x.id !== listId));
      activeChecklistId = 'default_bazar';
      App.Premium.openBazarModal();
    },
    async convertChecklistToExpense(listId) {
      const lists = getExtraChecklists();
      const l = lists.find((x) => x.id === listId);
      if (!l) return;
      const checked = l.items.filter((i) => i.checked && U().safeNum(i.price) > 0);
      if (!checked.length) return;
      const total = round2(checked.reduce((s, i) => s + U().safeNum(i.price), 0));
      const walId = (document.getElementById('v29-cl-wal') || {}).value || (S().getAccountWallets()[0] || {}).id;
      const cat = S().categories.find((c) => c.id === 'cat_exp_shopping') || S().categories.find((c) => c.type === 'expense');
      await App.Core.saveTransaction({
        id: U().uid('tx'), accountId: S().activeAccountId, type: 'expense', amount: total,
        categoryId: cat ? cat.id : 'cat_exp_other', walletId: walId, date: U().todayISO(),
        note: `${l.name}: ${checked.map((x) => x.name).slice(0, 4).join(', ')}`, tags: [], createdAt: new Date().toISOString()
      });
      l.items = l.items.filter((i) => !checked.some((c) => c.id === i.id));
      await saveSettingObj('v29Checklists', lists);
      U().closeModal();
      U().toast(`${U().formatMoneyVisible(total)} খরচ হিসেবে সেভ হয়েছে!`);
      App.UI.refreshAll();
    },

    /* ----- F. ZAKAT & GENERAL FINANCE CALCULATOR ----- */
    openZakatCalcModal(tab = null) {
      if (tab) calcTab = tab;
      let body = '';

      if (calcTab === 'zakat') {
        const walTotal = Math.max(0, S().getTotalBalance());
        const payableDebt = round2(S().debts
          .filter((d) => d.accountId === S().activeAccountId && !d.settled && d.type === 'payable')
          .reduce((s, d) => s + Math.max(0, U().safeNum(d.amount) - U().safeNum(d.paidAmount)), 0));

        body = `
          <div class="card" style="padding:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong style="font-size:0.9rem;">🕌 যাকাত ক্যালকুলেটর (২.৫%)</strong>
              <button type="button" class="section-action" style="font-size:0.75rem;" onclick="document.getElementById('zk-cash').value=${walTotal};document.getElementById('zk-debt').value=${payableDebt};App.ToolsSuite.recalcZakat();">অ্যাপ থেকে আনুন</button>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">নগদ / ব্যাংক / MFS (৳)</label><input type="number" id="zk-cash" class="form-control" value="${walTotal}" oninput="App.ToolsSuite.recalcZakat()" /></div>
              <div class="form-group"><label class="form-label">স্বর্ণের বর্তমান মূল্য (৳)</label><input type="number" id="zk-gold" class="form-control" value="0" oninput="App.ToolsSuite.recalcZakat()" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">রূপা ও ব্যবসা/শেয়ার (৳)</label><input type="number" id="zk-biz" class="form-control" value="0" oninput="App.ToolsSuite.recalcZakat()" /></div>
              <div class="form-group"><label class="form-label">তাত্ক্ষণিক দেনা বাদ (৳)</label><input type="number" id="zk-debt" class="form-control" value="${payableDebt}" oninput="App.ToolsSuite.recalcZakat()" /></div>
            </div>
            <div class="form-group" style="margin-bottom:10px;">
              <label class="form-label">নিসাব পরিমাণ (৫২.৫ তোলা রূপার বর্তমান বাজারদর ৳)</label>
              <input type="number" id="zk-nisab" class="form-control" value="105000" oninput="App.ToolsSuite.recalcZakat()" />
            </div>
            <div id="zk-result-box" style="background:var(--primary-soft);border:1px solid var(--primary);border-radius:12px;padding:11px;text-align:center;"></div>
          </div>
        `;
      } else {
        body = `
          <div class="card" style="padding:12px;">
            <strong style="display:block;margin-bottom:8px;">🏷️ ডিসকাউন্ট ও ভ্যাট ক্যালকুলেটর</strong>
            <div class="form-row">
              <div class="form-group"><label class="form-label">মূল দাম (৳)</label><input type="number" id="fc-price" class="form-control" value="1000" oninput="App.ToolsSuite.recalcFinance()" /></div>
              <div class="form-group"><label class="form-label">ডিসকাউন্ট (%)</label><input type="number" id="fc-disc" class="form-control" value="15" oninput="App.ToolsSuite.recalcFinance()" /></div>
            </div>
            <div class="form-group" style="margin-bottom:8px;"><label class="form-label">ভ্যাট / ট্যাক্স (%)</label><input type="number" id="fc-vat" class="form-control" value="0" oninput="App.ToolsSuite.recalcFinance()" /></div>
            <div id="fc-disc-res" style="background:var(--surface-2);padding:9px;border-radius:10px;font-size:0.86rem;"></div>
          </div>

          <div class="card" style="padding:12px;">
            <strong style="display:block;margin-bottom:8px;">🏦 লোন EMI ও সুদ ক্যালকুলেটর</strong>
            <div class="form-row">
              <div class="form-group"><label class="form-label">লোন পরিমাণ (৳)</label><input type="number" id="em-p" class="form-control" value="50000" oninput="App.ToolsSuite.recalcFinance()" /></div>
              <div class="form-group"><label class="form-label">বার্ষিক সুদ (%)</label><input type="number" step="any" id="em-r" class="form-control" value="10" oninput="App.ToolsSuite.recalcFinance()" /></div>
            </div>
            <div class="form-group" style="margin-bottom:8px;"><label class="form-label">মেয়াদ (মাস)</label><input type="number" id="em-n" class="form-control" value="12" oninput="App.ToolsSuite.recalcFinance()" /></div>
            <div id="fc-emi-res" style="background:var(--surface-2);padding:9px;border-radius:10px;font-size:0.86rem;"></div>
          </div>
        `;
      }

      U().openModal('যাকাত ও ফিন্যান্স ক্যালকুলেটর', `
        <div class="segment" style="margin-bottom:12px;">
          <button type="button" class="segment-btn ${calcTab === 'zakat' ? 'active' : ''}" onclick="App.ToolsSuite.openZakatCalcModal('zakat')">🕌 যাকাত</button>
          <button type="button" class="segment-btn ${calcTab === 'finance' ? 'active' : ''}" onclick="App.ToolsSuite.openZakatCalcModal('finance')">🧮 ডিসকাউন্ট / EMI</button>
        </div>
        ${body}
      `);

      if (calcTab === 'zakat') this.recalcZakat();
      else this.recalcFinance();
    },

    recalcZakat() {
      const box = document.getElementById('zk-result-box');
      if (!box) return;
      const cash = round2((document.getElementById('zk-cash') || {}).value);
      const gold = round2((document.getElementById('zk-gold') || {}).value);
      const biz = round2((document.getElementById('zk-biz') || {}).value);
      const debt = round2((document.getElementById('zk-debt') || {}).value);
      const nisab = round2((document.getElementById('zk-nisab') || {}).value);
      const net = Math.max(0, round2(cash + gold + biz - debt));
      const eligible = net >= nisab && nisab > 0;
      const zakat = eligible ? round2(net * 0.025) : 0;

      box.innerHTML = `
        <div class="setting-sub">যাকাতযোগ্য নিট সম্পদ: <strong>${U().formatMoneyVisible(net)}</strong></div>
        <div style="font-size:1.35rem;font-weight:800;color:var(--primary);margin:4px 0;">
          ${eligible ? `প্রদেয় যাকাত: ${U().formatMoneyVisible(zakat)}` : 'নিসাব পূর্ণ হয়নি (যাকাত ফরজ নয়)'}
        </div>
        <div class="setting-sub">${eligible ? 'আপনার ওপর ২.৫% হারে যাকাত প্রযোজ্য।' : `নিসাব সীমা: ${U().formatMoneyVisible(nisab)}`}</div>
      `;
    },

    recalcFinance() {
      const dBox = document.getElementById('fc-disc-res');
      if (dBox) {
        const p = round2((document.getElementById('fc-price') || {}).value);
        const d = round2((document.getElementById('fc-disc') || {}).value);
        const v = round2((document.getElementById('fc-vat') || {}).value);
        const saved = round2((p * d) / 100);
        const afterDisc = round2(p - saved);
        const vatAmt = round2((afterDisc * v) / 100);
        const finalP = round2(afterDisc + vatAmt);
        dBox.innerHTML = `ডিসকাউন্ট সাশ্রয়: <strong style="color:var(--income);">${U().formatMoneyVisible(saved)}</strong>${vatAmt > 0 ? ` • ভ্যাট: ${U().formatMoneyVisible(vatAmt)}` : ''}<br/>সর্বশেষ দাম: <strong style="color:var(--primary);font-size:1rem;">${U().formatMoneyVisible(finalP)}</strong>`;
      }
      const eBox = document.getElementById('fc-emi-res');
      if (eBox) {
        const P = round2((document.getElementById('em-p') || {}).value);
        const annual = round2((document.getElementById('em-r') || {}).value);
        const n = Math.max(1, parseInt((document.getElementById('em-n') || {}).value, 10) || 12);
        const r = annual / 12 / 100;
        const emi = r > 0 ? round2((P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)) : round2(P / n);
        const total = round2(emi * n);
        const interest = round2(Math.max(0, total - P));
        eBox.innerHTML = `মাসিক কিস্তি (EMI): <strong style="color:var(--primary);font-size:1rem;">${U().formatMoneyVisible(emi)}</strong><br/>মোট সুদ: <strong style="color:var(--expense);">${U().formatMoneyVisible(interest)}</strong> • মোট পরিশোধ: <strong>${U().formatMoneyVisible(total)}</strong>`;
      }
    },

    /* ----- G. "ORTHO LIPI RECAP" 9:16 STORY CARDS (PNG) ----- */
    async openRecapModal(period = null, cardIdx = null) {
      if (period) recapState.period = period;
      if (cardIdx !== null) recapState.card = cardIdx;
      if (!recapState.ym) recapState.ym = U().currentMonthKey();
      try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (_) {}

      const isYear = recapState.period === 'year';
      const txList = isYear
        ? S().getAccountTransactions().filter((t) => String(t.date || '').startsWith(`${recapState.year}-`))
        : S().getMonthTransactions(recapState.ym);

      let inc = 0, exp = 0;
      const catMap = {};
      let biggestTx = null;
      const expDays = new Set();
      txList.forEach((t) => {
        const a = round2(t.amount);
        if (t.type === 'income') inc = round2(inc + a);
        if (t.type === 'expense') {
          exp = round2(exp + a);
          expDays.add(t.date);
          const c = S().getCategory(t.categoryId);
          if (!catMap[c.id]) catMap[c.id] = { name: c.name, color: c.color || '#f43f5e', amt: 0 };
          catMap[c.id].amt = round2(catMap[c.id].amt + a);
          if (!biggestTx || a > U().safeNum(biggestTx.amount)) biggestTx = t;
        }
      });
      const net = round2(inc - exp);
      const savePct = inc > 0 ? Math.round((net / inc) * 100) : 0;
      const topCats = Object.values(catMap).sort((a, b) => b.amt - a.amt).slice(0, 4);
      const health = (App.SmartFinance && typeof App.SmartFinance.computeHealth === 'function') ? App.SmartFinance.computeHealth(recapState.ym) : { score: 75, label: 'ভালো' };
      const streak = S().getLoggingStreak();
      const periodTitle = isYear ? `${U().toDigits(recapState.year)} সাল` : U().formatMonthBn(recapState.ym);

      /* Render 720x1280 9:16 Story Canvas */
      const W = 720, H = 1280;
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext('2d');

      const palettes = [
        ['#064e3b', '#059669', '#0f172a'],
        ['#4c1d95', '#7c3aed', '#0f172a'],
        ['#1e3a8a', '#2563eb', '#0f172a'],
        ['#881337', '#e11d48', '#0f172a']
      ];
      const pal = palettes[recapState.card % 4];
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, pal[0]); bg.addColorStop(0.5, pal[1]); bg.addColorStop(1, pal[2]);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      /* Soft decorative circles */
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.arc(620, 140, 210, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(80, 1140, 240, 0, Math.PI * 2); ctx.fill();

      /* Header */
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = `700 26px ${FONT}`;
      ctx.fillText('ORTHO LIPI RECAP ✨', 52, 92);
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 46px ${FONT}`;
      ctx.fillText(periodTitle, 52, 156);
      ctx.font = `500 24px ${FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText(`ব্যবহারকারী: ${S().settings.profileName || 'ব্যবহারকারী'}`, 52, 200);

      /* Glass Card Body */
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      drawRoundRect(ctx, 44, 246, W - 88, 860, 32);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (recapState.card === 0) {
        ctx.fillStyle = '#fde68a'; ctx.font = `700 30px ${FONT}`;
        ctx.fillText('মোট আর্থিক সারসংক্ষেপ', 82, 320);

        const rows = [
          ['সর্বমোট আয়', U().formatMoneyVisible(inc), '#86efac'],
          ['সর্বমোট ব্যয়', U().formatMoneyVisible(exp), '#fca5a5'],
          ['নিট সঞ্চয় / উদ্বৃত্ত', U().formatMoneyVisible(net), '#ffffff'],
          ['সঞ্চয়ের হার', `${U().toDigits(savePct)}%`, '#fde047'],
          ['মোট লেনদেন', `${U().toDigits(txList.length)} টি`, '#bae6fd']
        ];
        rows.forEach(([lbl, val, col], idx) => {
          const y = 390 + idx * 130;
          ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.font = `600 24px ${FONT}`;
          ctx.fillText(lbl, 82, y);
          ctx.fillStyle = col; ctx.font = `700 42px ${FONT}`;
          ctx.fillText(val, 82, y + 52);
        });
      } else if (recapState.card === 1) {
        ctx.fillStyle = '#fde68a'; ctx.font = `700 30px ${FONT}`;
        ctx.fillText('শীর্ষ খরচের খাতসমূহ', 82, 320);

        if (topCats.length && exp > 0) {
          topCats.forEach((c, idx) => {
            const y = 400 + idx * 130;
            const p = Math.round((c.amt / exp) * 100);
            ctx.fillStyle = '#ffffff'; ctx.font = `700 26px ${FONT}`;
            ctx.fillText(`${U().toDigits(idx + 1)}. ${c.name}`, 82, y);
            ctx.textAlign = 'right';
            ctx.fillText(`${U().formatMoneyVisible(c.amt)} (${U().toDigits(p)}%)`, W - 82, y);
            ctx.textAlign = 'left';

            ctx.fillStyle = 'rgba(255,255,255,0.18)';
            drawRoundRect(ctx, 82, y + 22, W - 164, 24, 12); ctx.fill();
            ctx.fillStyle = '#fde047';
            drawRoundRect(ctx, 82, y + 22, Math.max(24, ((W - 164) * p) / 100), 24, 12); ctx.fill();
          });
        } else {
          ctx.fillStyle = '#ffffff'; ctx.font = `600 26px ${FONT}`;
          ctx.fillText('এই সময়ে কোনো ব্যয়ের রেকর্ড নেই।', 82, 420);
        }

        if (biggestTx) {
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          drawRoundRect(ctx, 76, 930, W - 152, 130, 20); ctx.fill();
          ctx.fillStyle = '#fca5a5'; ctx.font = `700 22px ${FONT}`;
          ctx.fillText('সর্বোচ্চ একক খরচ:', 102, 976);
          ctx.fillStyle = '#ffffff'; ctx.font = `700 30px ${FONT}`;
          ctx.fillText(`${(biggestTx.note || ((S().getCategory(biggestTx.categoryId) || {}).name || 'অন্যান্য')).slice(0, 22)} — ${U().formatMoneyVisible(biggestTx.amount)}`, 102, 1028);
        }
      } else if (recapState.card === 2) {
        ctx.fillStyle = '#fde68a'; ctx.font = `700 30px ${FONT}`;
        ctx.fillText('আর্থিক অভ্যাস ও হেলথ স্কোর', 82, 320);

        /* Score Circle */
        ctx.strokeStyle = '#86efac'; ctx.lineWidth = 14;
        ctx.beginPath(); ctx.arc(W / 2, 490, 96, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = `700 64px ${FONT}`;
        ctx.fillText(`${U().toDigits(health.score)}`, W / 2, 505);
        ctx.font = `600 22px ${FONT}`; ctx.fillStyle = '#86efac';
        ctx.fillText('/ 100 স্কোর', W / 2, 545);
        ctx.fillStyle = '#ffffff'; ctx.font = `700 28px ${FONT}`;
        ctx.fillText(health.label, W / 2, 642);
        ctx.textAlign = 'left';

        const habits = [
          ['🔥 বর্তমান হিসাব স্ট্রিক', `${U().toDigits(streak)} দিন টানা`],
          ['📅 মোট খরচ হয়েছে', `${U().toDigits(expDays.size)} দিন`],
          ['💰 বর্তমান মোট ব্যালেন্স', U().formatMoneyVisible(S().getTotalBalance())]
        ];
        habits.forEach(([k, v], i) => {
          const y = 710 + i * 115;
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          drawRoundRect(ctx, 76, y, W - 152, 90, 18); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = `600 22px ${FONT}`;
          ctx.fillText(k, 102, y + 38);
          ctx.fillStyle = '#fde047'; ctx.font = `700 28px ${FONT}`;
          ctx.fillText(v, 102, y + 74);
        });
      } else {
        ctx.fillStyle = '#fde68a'; ctx.font = `700 30px ${FONT}`;
        ctx.fillText('অল-ইন-ওয়ান স্টোরি পোস্টার', 82, 320);

        const grid = [
          ['মোট আয়', U().formatMoneyVisible(inc), '#86efac'],
          ['মোট ব্যয়', U().formatMoneyVisible(exp), '#fca5a5'],
          ['সঞ্চয় হার', `${U().toDigits(savePct)}%`, '#fde047'],
          ['হেলথ স্কোর', `${U().toDigits(health.score)}/100`, '#bae6fd']
        ];
        grid.forEach(([lbl, val, col], idx) => {
          const gx = 76 + (idx % 2) * 292;
          const gy = 365 + Math.floor(idx / 2) * 165;
          ctx.fillStyle = 'rgba(0,0,0,0.24)';
          drawRoundRect(ctx, gx, gy, 272, 145, 22); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.font = `600 22px ${FONT}`;
          ctx.fillText(lbl, gx + 24, gy + 50);
          ctx.fillStyle = col; ctx.font = `700 32px ${FONT}`;
          ctx.fillText(val, gx + 24, gy + 108);
        });

        ctx.fillStyle = '#ffffff'; ctx.font = `700 26px ${FONT}`;
        ctx.fillText('শীর্ষ ৩ ব্যয়ের খাত:', 82, 745);
        topCats.slice(0, 3).forEach((c, idx) => {
          const y = 805 + idx * 72;
          ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.font = `600 24px ${FONT}`;
          ctx.fillText(`• ${c.name}`, 88, y);
          ctx.textAlign = 'right'; ctx.fillStyle = '#fde047';
          ctx.fillText(U().formatMoneyVisible(c.amt), W - 88, y);
          ctx.textAlign = 'left';
        });

        ctx.fillStyle = '#86efac'; ctx.textAlign = 'center'; ctx.font = `700 26px ${FONT}`;
        ctx.fillText(`🔥 ${U().toDigits(streak)} দিন টানা হিসাব রাখার স্ট্রিক`, W / 2, 1055);
        ctx.textAlign = 'left';
      }

      /* Footer Branding */
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.textAlign = 'center';
      ctx.font = `700 22px ${FONT}`;
      ctx.fillText('অর্থলিপি (Ortho Lipi) — স্মার্ট অফলাইন হিসাব খাতা', W / 2, 1185);
      ctx.font = `500 18px ${FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.fillText(`v${window.APP_VERSION || '3.1'} • ১০০% অফলাইন ও বিজ্ঞাপনমুক্ত`, W / 2, 1222);

      const pngUrl = canvas.toDataURL('image/png');
      U().openModal('Ortho Lipi Recap (স্টোরি কার্ড)', `
        <div class="segment" style="margin-bottom:8px;">
          <button type="button" class="segment-btn ${!isYear ? 'active' : ''}" onclick="App.ToolsSuite.openRecapModal('month')">মাসিক</button>
          <button type="button" class="segment-btn ${isYear ? 'active' : ''}" onclick="App.ToolsSuite.openRecapModal('year')">বাৎসরিক (${U().toDigits(recapState.year)})</button>
        </div>

        <div class="chip-bar" style="margin-bottom:10px;">
          ${['১. সামারি', '২. শীর্ষ ব্যয়', '৩. হেলথ ও স্ট্রিক', '৪. অল-ইন-ওয়ান'].map((lbl, idx) => `
            <button type="button" class="chip ${recapState.card === idx ? 'active' : ''}" onclick="App.ToolsSuite.openRecapModal(null, ${idx})">${lbl}</button>
          `).join('')}
        </div>

        <img src="${pngUrl}" alt="Recap Card" style="width:100%;max-height:420px;object-fit:contain;border-radius:16px;background:#0f172a;margin-bottom:12px;" />

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" id="rcp-dl" class="btn btn-primary btn-sm">🖼️ সেভ (PNG)</button>
          <button type="button" id="rcp-sh" class="btn btn-secondary btn-sm">📤 স্টোরিতে শেয়ার</button>
        </div>
      `);

      const fname = `OrthoLipi_Recap_${isYear ? recapState.year : recapState.ym}_Card${recapState.card + 1}.png`;
      document.getElementById('rcp-dl').onclick = () => canvas.toBlob((blob) => {
        if (blob) { U().downloadFile(fname, blob, 'image/png'); U().toast('Recap স্টোরি কার্ড সেভ হয়েছে!'); }
      }, 'image/png');
      document.getElementById('rcp-sh').onclick = () => canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], fname, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ title: 'Ortho Lipi Recap', files: [file] }); return; } catch (_) {}
        }
        U().downloadFile(fname, blob, 'image/png');
        U().toast('ছবি সেভ হয়েছে—গ্যালারি থেকে WhatsApp/FB স্টোরিতে দিন!');
      }, 'image/png');
    },

    getExpiringWarranties
  };

  /* =======================================================
     INJECT v2.9 TOOLS INTO TOOLS TAB & WARRANTY BELL ALERT
     ======================================================= */
  function injectProToolsTiles() {
    const toolsView = document.getElementById('view-tools');
    if (!toolsView || document.getElementById('v29-pro-tools-section')) return;

    const isEn = Boolean(S() && S().settings && S().settings.appLang === 'en');
    const L = (bn, en) => (isEn ? en : bn);
    const svg = (p) => `<svg class="ui-svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

    const toursCnt = getTours().length;
    const emiCnt = getEmiList().length;
    const warCnt = getWarranties().length;

    const sec = document.createElement('div');
    sec.id = 'v29-pro-tools-section';
    sec.className = 'no-translate';
    sec.style.marginTop = '16px';
    sec.innerHTML = `
      <div class="section-header" style="margin-top:0;">
        <span class="section-title">${L('স্মার্ট ফিন্যান্স ও লাইফস্টাইল', 'Smart Finance & Lifestyle')}</span>
      </div>
      <div class="tools-grid">
        <button type="button" class="tool-tile" onclick="App.ToolsSuite.openChallengeModal()">
          <div class="tool-tile-icon" style="background:rgba(16,185,129,0.14);color:#059669;">${svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>')}</div>
          <div class="tool-tile-title">${L('সঞ্চয় চ্যালেঞ্জ', 'Savings Challenge')}</div>
          <div class="tool-tile-sub">${L('৩০-দিন ও ৫২-সপ্তাহ', '30-Day & 52-Week')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.ToolsSuite.openTourModal()">
          <div class="tool-tile-icon" style="background:rgba(59,130,246,0.14);color:#2563eb;">${svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="12" y1="11" x2="12" y2="16"/>')}</div>
          <div class="tool-tile-title">${L('ট্যুর ও ইভেন্ট', 'Tours & Events')}</div>
          <div class="tool-tile-sub">${toursCnt ? L(`${U().toDigits(toursCnt)}টি সক্রিয়`, `${toursCnt} active`) : L('মাল্টি-ডে বিল ও ভাগ', 'Group split bills')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.ToolsSuite.openEmiModal()">
          <div class="tool-tile-icon" style="background:rgba(124,58,237,0.14);color:#7c3aed;">${svg('<path d="M3 21h18"/><path d="M3 10h18"/><path d="M5 6l7-3 7 3"/><path d="M6 10v11"/><path d="M12 10v11"/><path d="M18 10v11"/>')}</div>
          <div class="tool-tile-title">${L('DPS / FDR ও EMI', 'DPS / FDR & EMI')}</div>
          <div class="tool-tile-sub">${emiCnt ? L(`${U().toDigits(emiCnt)}টি চালু`, `${emiCnt} active`) : L('কিস্তি ও মেয়াদ', 'Installment tracker')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.ToolsSuite.openVaultModal()">
          <div class="tool-tile-icon" style="background:rgba(245,158,11,0.16);color:#d97706;">${svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>')}</div>
          <div class="tool-tile-title">${L('রিসিট ও ওয়ারেন্টি', 'Receipts & Warranty')}</div>
          <div class="tool-tile-sub">${warCnt ? L(`${U().toDigits(warCnt)}টি কার্ড`, `${warCnt} cards`) : L('গ্যালারি ও ভল্ট', 'Receipt vault')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.ToolsSuite.openZakatCalcModal()">
          <div class="tool-tile-icon" style="background:rgba(13,148,136,0.14);color:#0d9488;">${svg('<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="10" y2="11"/><line x1="14" y1="11" x2="16" y2="11"/><line x1="8" y1="16" x2="10" y2="16"/><line x1="14" y1="16" x2="16" y2="16"/>')}</div>
          <div class="tool-tile-title">${L('যাকাত ও ক্যালকুলেটর', 'Zakat & Calculators')}</div>
          <div class="tool-tile-sub">${L('যাকাত, ভ্যাট ও EMI', 'Zakat, VAT & EMI')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.ToolsSuite.openRecapModal()">
          <div class="tool-tile-icon" style="background:rgba(225,29,72,0.14);color:#e11d48;">${svg('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/>')}</div>
          <div class="tool-tile-title">${L('মাসিক রিক্যাপ', 'Monthly Recap')}</div>
          <div class="tool-tile-sub">${L('স্টোরি PNG পোস্টার', 'Story PNG poster')}</div>
        </button>
      </div>
    `;
    toolsView.appendChild(sec);
  }

  function installWarrantyBellHook() {
    if (!App.NotifCenter) return;
    if (App.NotifCenter.refreshBadge) {
      const origRef = App.NotifCenter.refreshBadge.bind(App.NotifCenter);
      App.NotifCenter.refreshBadge = function () {
        origRef();
        const expList = getExpiringWarranties(30);
        const badge = document.getElementById('v28-notif-badge');
        if (badge && expList.length > 0) {
          const cur = badge.classList.contains('hidden') ? 0 : (parseInt(badge.textContent, 10) || 0);
          const next = cur + expList.length;
          badge.textContent = next > 9 ? '9+' : String(next);
          badge.classList.remove('hidden');
        }
      };
    }

    const origOpen = App.NotifCenter.open.bind(App.NotifCenter);
    App.NotifCenter.open = function () {
      origOpen();
      const expList = getExpiringWarranties(30);
      const body = document.getElementById('modal-body');
      if (!body || !expList.length || document.getElementById('v29-war-notif')) return;
      const box = document.createElement('div');
      box.id = 'v29-war-notif';
      box.innerHTML = `
        <div class="v28-notif-sec-title">
          <span>🛡️ ওয়ারেন্টি মেয়াদ সতর্কতা (${U().toDigits(expList.length)})</span>
          <button type="button" class="section-action" style="font-size:0.78rem;" onclick="App.ToolsSuite.openVaultModal('warranty')">ভল্ট</button>
        </div>
        <div class="card" style="padding:10px 12px;border-left:4px solid var(--warning);">
          ${expList.map((w, i) => `
            <div style="display:flex;justify-content:space-between;padding:4px 0;font-size:0.84rem;${i > 0 ? 'border-top:1px solid var(--border);' : ''}">
              <strong>${U().escapeHtml(w.name)}</strong>
              <span style="color:var(--warning);font-weight:700;">আর ${U().toDigits(w.daysLeft)} দিন বাকি</span>
            </div>
          `).join('')}
        </div>
      `;
      body.appendChild(box);
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    installMultiChecklistHook();
    installWarrantyBellHook();

    if (App.Tools && typeof App.Tools.renderTools === 'function') {
      const origTools = App.Tools.renderTools.bind(App.Tools);
      App.Tools.renderTools = function () {
        origTools();
        injectProToolsTiles();
      };
    }

    /* রিপোর্ট ট্যাবেও সরাসরি Recap স্টোরি কার্ড বাটন */
    if (App.Finance && typeof App.Finance.renderReports === 'function') {
      const origRep = App.Finance.renderReports.bind(App.Finance);
      App.Finance.renderReports = function () {
        origRep();
        const el = document.getElementById('view-reports');
        if (!el || document.getElementById('v29-recap-rep-btn')) return;
        const btn = document.createElement('button');
        btn.id = 'v29-recap-rep-btn';
        btn.type = 'button';
        btn.className = 'btn btn-secondary btn-block no-print';
        btn.style.cssText = 'margin-top:8px;border-color:var(--primary);color:var(--primary);';
        btn.textContent = (App.State && App.State.settings && App.State.settings.appLang === 'en') ? 'Monthly Story Recap Card' : 'মাসিক স্টোরি রিক্যাপ কার্ড';
        btn.onclick = () => App.ToolsSuite.openRecapModal();
        el.appendChild(btn);
      };
    }
  });
})();