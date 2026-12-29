/* =========================================================
   অর্থলিপি v2.9 Final — প্রো টিউশন ম্যানেজার (Pro Tuition Manager)
   • 30-Day Rolling & Class Cycle • Smart Due & Advance
   • Batch 1-Click Bulk Attendance (Uncheck Absent + Absent Alert)
   • Guardian HD Progress Report Card (PNG + Offline PDF)
   • Dot Calendar • Live Timer & Hourly Rate • Branded Receipt
   • Syllabus, Exams, Merit List, Demo Leads, Holidays & CSV
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;

  const DAYS_BN = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
  const FONT = '"Hind Siliguri", "Noto Sans Bengali", sans-serif';

  const SVG = {
    gradCap: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    utensils: '<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>',
    check: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    eye: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
  };

  /* =======================================================
     SHARED STUDENT HUB INJECTOR (Home + Tools Auto Cards)
     ======================================================= */
  App.StudentHub = App.StudentHub || {
    _patched: false,
    installHooks() {
      if (this._patched) return;
      this._patched = true;

      if (App.UI && typeof App.UI.renderHome === 'function') {
        const origHome = App.UI.renderHome.bind(App.UI);
        App.UI.renderHome = function () {
          origHome();
          App.StudentHub.injectHomeCards();
        };
      }
      if (App.Tools && typeof App.Tools.renderTools === 'function') {
        const origTools = App.Tools.renderTools.bind(App.Tools);
        App.Tools.renderTools = function () {
          origTools();
          App.StudentHub.injectToolsCards();
        };
      }
    },

    injectHomeCards() {
      const home = document.getElementById('view-home');
      if (!home || document.getElementById('student-hub-home-bar')) return;
      const wrap = document.createElement('div');
      wrap.id = 'student-hub-home-bar';
      wrap.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;';
      wrap.innerHTML = `
        <button type="button" onclick="App.Tuition && App.Tuition.open()" style="display:flex;align-items:center;gap:10px;padding:12px;border-radius:16px;border:1px solid var(--border);background:var(--surface);box-shadow:var(--shadow-sm);cursor:pointer;text-align:left;">
          <span style="width:40px;height:40px;border-radius:12px;background:rgba(37,99,235,0.14);color:#2563eb;display:grid;place-items:center;flex-shrink:0;">${SVG.gradCap}</span>
          <span style="min-width:0;">
            <span style="display:block;font-weight:700;font-size:0.9rem;color:var(--text);">টিউশন</span>
            <span style="display:block;font-size:0.74rem;color:var(--text-muted);">৩০-দিন, হাজিরা ও বেতন</span>
          </span>
        </button>
        <button type="button" onclick="App.Mess ? App.Mess.open() : App.Utils.toast('মেস ম্যানেজার মডিউল লোড হয়নি')" style="display:flex;align-items:center;gap:10px;padding:12px;border-radius:16px;border:1px solid var(--border);background:var(--surface);box-shadow:var(--shadow-sm);cursor:pointer;text-align:left;">
          <span style="width:40px;height:40px;border-radius:12px;background:rgba(245,158,11,0.16);color:#d97706;display:grid;place-items:center;flex-shrink:0;">${SVG.utensils}</span>
          <span style="min-width:0;">
            <span style="display:block;font-weight:700;font-size:0.9rem;color:var(--text);">মেস ম্যানেজার</span>
            <span style="display:block;font-size:0.74rem;color:var(--text-muted);">মিল, বাজার ও খরচ</span>
          </span>
        </button>
      `;
      const hero = home.querySelector('.hero-card');
      if (hero && hero.nextSibling) home.insertBefore(wrap, hero.nextSibling);
      else if (hero) home.appendChild(wrap);
      else home.prepend(wrap);
    },

    injectToolsCards() {
      const tools = document.getElementById('view-tools');
      if (!tools || document.getElementById('student-hub-tools-box')) return;
      const box = document.createElement('div');
      box.id = 'student-hub-tools-box';
      box.style.marginBottom = '16px';
      box.innerHTML = `
        <div class="section-header" style="margin-top:0;">
          <span class="section-title">স্টুডেন্ট স্পেশাল সেকশন</span>
          
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <button type="button" class="tool-tile" style="border-color:rgba(37,99,235,0.35);background:linear-gradient(145deg,var(--surface),rgba(37,99,235,0.06));" onclick="App.Tuition && App.Tuition.open()">
            <div class="tool-tile-icon" style="background:rgba(37,99,235,0.14);color:#2563eb;">${SVG.gradCap}</div>
            <div class="tool-tile-title">টিউশন</div>
            <div class="tool-tile-sub">ব্যাচ হাজিরা, রিপোর্ট কার্ড ও রিসিট</div>
          </button>
          <button type="button" class="tool-tile" style="border-color:rgba(217,119,6,0.35);background:linear-gradient(145deg,var(--surface),rgba(245,158,11,0.08));" onclick="App.Mess ? App.Mess.open() : App.Utils.toast('মেস ম্যানেজার মডিউল লোড হয়নি')">
            <div class="tool-tile-icon" style="background:rgba(245,158,11,0.16);color:#d97706;">${SVG.utensils}</div>
            <div class="tool-tile-title">মেস ম্যানেজার</div>
            <div class="tool-tile-sub">মিল, বাজার, খরচ, মেমো ও ক্যাশবুক</div>
          </button>
        </div>
      `;
      tools.prepend(box);
    }
  };

  /* =======================================================
     PRO TUITION MANAGER STATE & HELPERS
     ======================================================= */
  const tState = {
    filter: 'all',
    privacy: false,
    profileId: null,
    profileTab: 'attendance',
    calMonth: '',
    students: [],
    classes: [],
    payments: [],
    extras: [],
    timer: { active: false, studentId: null, startMs: 0, interval: null }
  };

  function injectStyles() {
    if (document.getElementById('tuition-pro-css')) return;
    const style = document.createElement('style');
    style.id = 'tuition-pro-css';
    style.textContent = `
      .tp-nums { font-variant-numeric: tabular-nums; }
      .tp-hero { background: linear-gradient(135deg, var(--primary), #1d4ed8); color: #fff; border-radius: 18px; padding: 14px; margin-bottom: 12px; box-shadow: var(--shadow-sm); }
      .tp-hero-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 10px; text-align: center; }
      .tp-hero-box { background: rgba(255,255,255,0.14); border-radius: 12px; padding: 8px 4px; }
      .tp-card { position: relative; border-radius: 16px; border: 1px solid var(--border); background: var(--surface); padding: 12px 12px 12px 15px; margin-bottom: 10px; overflow: hidden; }
      .tp-strip { position: absolute; left: 0; top: 0; bottom: 0; width: 4px; }
      .tp-strip.green { background: #10b981; }
      .tp-strip.yellow { background: #f59e0b; }
      .tp-strip.red { background: #ef4444; }
      .tp-strip.gray { background: #94a3b8; }
      .tp-ring-wrap { position: relative; width: 46px; height: 46px; flex-shrink: 0; display: grid; place-items: center; }
      .tp-ring-text { position: absolute; font-size: 0.66rem; font-weight: 800; color: var(--text); }
      .tp-dot-cal { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; text-align: center; margin-top: 8px; }
      .tp-cal-cell { padding: 5px 2px; border-radius: 8px; font-size: 0.74rem; background: var(--surface-2); cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 2px; }
      .tp-dot { width: 6px; height: 6px; border-radius: 50%; }
      .tp-dot.present { background: #10b981; }
      .tp-dot.absent { background: #ef4444; }
      .tp-dot.leave { background: #f59e0b; }
      .tp-dot.extra, .tp-dot.makeup { background: #3b82f6; }
      .tp-dot.holiday { background: #a855f7; }
      .tp-float-timer { position: fixed; bottom: 76px; left: 50%; transform: translateX(-50%); z-index: 160; background: #0f172a; color: #fff; padding: 8px 14px; border-radius: 999px; display: flex; align-items: center; gap: 10px; box-shadow: 0 8px 24px rgba(0,0,0,0.3); font-size: 0.82rem; font-weight: 700; }
      .tp-receipt { background: #fff; color: #111827; border: 2px dashed #cbd5e1; border-radius: 14px; padding: 14px; position: relative; }
      .tp-stamp { position: absolute; right: 14px; bottom: 14px; border: 2px solid #16a34a; color: #16a34a; font-weight: 900; padding: 2px 8px; border-radius: 6px; transform: rotate(-12deg); font-size: 0.8rem; opacity: 0.85; }
    `;
    document.head.appendChild(style);
  }

  function money(amt) {
    if (tState.privacy) return '৳ ••••';
    return U().formatMoneyVisible(amt);
  }

  function daysBetween(isoA, isoB) {
    if (!isoA || !isoB) return 0;
    const a = new Date(isoA + 'T00:00:00');
    const b = new Date(isoB + 'T00:00:00');
    return Math.max(0, Math.floor((b - a) / 86400000));
  }

  function calcGrade(pct) {
    if (pct >= 80) return 'A+';
    if (pct >= 70) return 'A';
    if (pct >= 60) return 'A-';
    if (pct >= 50) return 'B';
    if (pct >= 40) return 'C';
    if (pct >= 33) return 'D';
    return 'F';
  }

  function jpegToSinglePagePdfBlob(jpegDataUrl, imgW, imgH) {
    const binStr = atob(jpegDataUrl.split(',')[1]);
    const jpgBytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) jpgBytes[i] = binStr.charCodeAt(i);

    const pdfW = 595.28;
    const pdfH = Math.round((pdfW * imgH / imgW) * 100) / 100;
    const enc = new TextEncoder();
    const parts = [];
    const offsets = [0];
    let len = 0;

    const pushStr = (s) => { const b = enc.encode(s); parts.push(b); len += b.length; };
    const pushBytes = (b) => { parts.push(b); len += b.length; };
    const startObj = (n) => { offsets[n] = len; pushStr(`${n} 0 obj\n`); };

    pushStr('%PDF-1.4\n');
    startObj(1); pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    startObj(2); pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    startObj(3); pushStr(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfW} ${pdfH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);
    startObj(4);
    pushStr(`<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpgBytes.length} >>\nstream\n`);
    pushBytes(jpgBytes);
    pushStr('\nendstream\nendobj\n');

    const stream = `q\n${pdfW} 0 0 ${pdfH} 0 0 cm\n/Im0 Do\nQ\n`;
    startObj(5);
    pushStr(`<< /Length ${stream.length} >>\nstream\n${stream}endstream\nendobj\n`);

    const xrefPos = len;
    pushStr('xref\n0 6\n0000000000 65535 f \n');
    for (let i = 1; i <= 5; i++) pushStr(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
    pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  function renderRing(pct, label, color = '#2563eb') {
    const r = 18;
    const c = 2 * Math.PI * r;
    const offset = c - (Math.min(100, Math.max(0, pct)) / 100) * c;
    return `
      <div class="tp-ring-wrap">
        <svg width="46" height="46" viewBox="0 0 46 46">
          <circle cx="23" cy="23" r="${r}" fill="none" stroke="var(--border)" stroke-width="4"/>
          <circle cx="23" cy="23" r="${r}" fill="none" stroke="${color}" stroke-width="4" stroke-dasharray="${c}" stroke-dashoffset="${offset}" stroke-linecap="round" transform="rotate(-90 23 23)"/>
        </svg>
        <span class="tp-ring-text tp-nums">${label}</span>
      </div>
    `;
  }

  App.Tuition = {
    resetState() {
      try { if (tState.timer && tState.timer.interval) clearInterval(tState.timer.interval); } catch (_) {}
      try { const pill = document.getElementById('tp-live-timer-pill'); if (pill) pill.remove(); } catch (_) {}
      tState.filter = 'all';
      tState.privacy = false;
      tState.profileId = null;
      tState.profileTab = 'attendance';
      tState.calMonth = '';
      tState.students = [];
      tState.classes = [];
      tState.payments = [];
      tState.extras = [];
      tState.timer = { active: false, studentId: null, startMs: 0, interval: null };
    },
    async load() {
      injectStyles();
      const [students, classes, payments, extras] = await Promise.all([
        DB().getAll('tuitionStudents'),
        DB().getAll('tuitionClasses'),
        DB().getAll('tuitionPayments'),
        DB().getAll('tuitionExtras').catch(() => [])
      ]);
      tState.students = students.map((st) => ({
        billingType: st.billingType || 'rolling30',
        status: st.status || (st.active === false ? 'left' : 'active'),
        joinDate: st.joinDate || (st.createdAt ? st.createdAt.slice(0, 10) : U().todayISO()),
        pausedDays: U().safeNum(st.pausedDays || 0),
        pausedAt: st.pausedAt || '',
        daysOfWeek: Array.isArray(st.daysOfWeek) ? st.daysOfWeek : [],
        classTime: st.classTime || '',
        ...st
      })).sort((a, b) => String(a.name).localeCompare(String(b.name)));

      tState.classes = classes.sort((a, b) => String(b.date + (b.createdAt || '')).localeCompare(String(a.date + (a.createdAt || ''))));
      tState.payments = payments.sort((a, b) => String(b.date + (b.createdAt || '')).localeCompare(String(a.date + (a.createdAt || ''))));
      tState.extras = extras || [];
      if (!tState.calMonth) tState.calMonth = U().todayISO().slice(0, 7);
    },

    async open(profileId = null) {
      await this.load();
      tState.profileId = profileId;
      if (profileId) this.renderProfile(profileId);
      else this.renderHome();
    },

    /* =====================================================
       CORE BILLING ENGINE (30-Day Rolling / Class / Contract)
       ===================================================== */
    getMetrics(st) {
      const today = U().todayISO();
      const fee = U().safeNum(st.monthlyFee);
      const totalPaid = tState.payments
        .filter((p) => p.studentId === st.id && p.type !== 'bonus')
        .reduce((s, p) => s + U().safeNum(p.amount) + U().safeNum(p.discount || 0), 0);

      const extraFees = tState.extras
        .filter((e) => e.type === 'material_fee' && e.studentId === st.id)
        .reduce((s, e) => s + U().safeNum(e.amount), 0);

      const allClasses = tState.classes.filter((c) => c.studentId === st.id && (!c.status || c.status === 'present' || c.status === 'extra' || c.status === 'makeup'));
      const totalMinutes = tState.classes.filter((c) => c.studentId === st.id).reduce((s, c) => s + U().safeNum(c.durationMin || 0), 0);

      let activeDays = daysBetween(st.joinDate, today) - U().safeNum(st.pausedDays || 0);
      if (st.status === 'paused' && st.pausedAt) {
        activeDays -= daysBetween(st.pausedAt, today);
      }
      activeDays = Math.max(0, activeDays);

      let completedMonths = Math.floor(activeDays / 30);
      let remDays = activeDays % 30;
      let daysLeft = 30 - remDays;
      let expectedTotal = 0;
      let pct = Math.round((remDays / 30) * 100);
      let ringLabel = `${U().toDigits(daysLeft)}দি`;

      if (st.billingType === 'class_cycle') {
        const target = Math.max(1, U().safeNum(st.targetClasses || 12));
        completedMonths = Math.floor(allClasses.length / target);
        const curDone = allClasses.length % target;
        pct = Math.round((curDone / target) * 100);
        ringLabel = `${U().toDigits(curDone)}/${U().toDigits(target)}`;
        expectedTotal = completedMonths * fee;
      } else if (st.billingType === 'per_class') {
        expectedTotal = allClasses.length * fee;
        pct = 100;
        ringLabel = `${U().toDigits(allClasses.length)}ক্লা`;
      } else if (st.billingType === 'contract') {
        expectedTotal = fee;
        pct = fee > 0 ? Math.min(100, Math.round((totalPaid / fee) * 100)) : 100;
        ringLabel = `${U().toDigits(pct)}%`;
      } else {
        expectedTotal = completedMonths * fee;
      }

      const totalBill = expectedTotal + extraFees;
      const dueAmount = Math.max(0, totalBill - totalPaid);
      const advanceAmount = Math.max(0, totalPaid - totalBill);
      const dueMonths = fee > 0 ? Math.floor(dueAmount / fee) : 0;
      const hourlyRate = totalMinutes > 0 ? Math.round((totalPaid / (totalMinutes / 60))) : 0;

      let strip = 'green';
      if (st.status === 'paused' || st.status === 'left') strip = 'gray';
      else if (dueAmount > 0) strip = 'red';
      else if (st.billingType === 'rolling30' && daysLeft <= 3) strip = 'yellow';

      return {
        activeDays, completedMonths, remDays, daysLeft,
        totalClasses: allClasses.length, totalPaid, extraFees,
        expectedTotal: totalBill, dueAmount, advanceAmount, dueMonths,
        pct, ringLabel, strip, totalMinutes, hourlyRate
      };
    },

    /* =====================================================
       SCREEN 1: HOME DASHBOARD
       ===================================================== */
    renderHome() {
      const activeList = tState.students.filter((s) => s.status === 'active');
      let sumExpected = 0, sumCollected = 0, sumDue = 0;
      activeList.forEach((st) => {
        const m = this.getMetrics(st);
        sumExpected += m.expectedTotal;
        sumCollected += m.totalPaid;
        sumDue += m.dueAmount;
      });
      const bonusTotal = tState.payments.filter((p) => p.type === 'bonus').reduce((s, p) => s + U().safeNum(p.amount), 0);
      const totalCosts = tState.extras
        .filter((e) => ['transport', 'media', 'proxy', 'overhead'].includes(e.type))
        .reduce((s, e) => s + U().safeNum(e.amount), 0);
      const netProfit = (sumCollected + bonusTotal) - totalCosts;

      const todayDow = new Date().getDay();
      const todayISO = U().todayISO();
      const isHoliday = tState.extras.find((e) => e.type === 'holiday' && e.date === todayISO);
      const todayRoutine = activeList.filter((s) => s.daysOfWeek.includes(todayDow));

      const upcomingExam = activeList
        .filter((s) => s.boardExamDate && s.boardExamDate >= todayISO)
        .sort((a, b) => a.boardExamDate.localeCompare(b.boardExamDate))[0];

      const filtered = tState.students.filter((st) => {
        if (tState.filter === 'paused') return st.status === 'paused';
        if (tState.filter === 'left') return st.status === 'left';
        if (st.status !== 'active') return false;
        if (tState.filter === 'due') return this.getMetrics(st).dueAmount > 0;
        if (tState.filter === 'private') return st.category === 'private';
        if (tState.filter === 'batch') return st.category === 'batch';
        return true;
      });

      const dueCount = activeList.filter((s) => this.getMetrics(s).dueAmount > 0).length;

      const html = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:10px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" onclick="App.Tuition.openStudentForm()">+ স্টুডেন্ট</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.openBatchAttendanceModal()">✓ ব্যাচ হাজিরা</button>
            <button type="button" class="btn btn-secondary btn-sm" style="padding:4px 8px;" onclick="App.Tuition.togglePrivacy()">${tState.privacy ? SVG.eyeOff : SVG.eye}</button>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.openProMenu()">⋮ মেনু</button>
        </div>

        <div class="tp-hero">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;opacity:0.9;">
            <span>টিউশন সামারি (সক্রিয়: ${U().toDigits(activeList.length)})</span>
            <span>নিট লাভ: <strong class="tp-nums">${money(netProfit)}</strong></span>
          </div>
          <div class="tp-hero-grid">
            <div class="tp-hero-box">
              <div style="font-size:0.68rem;opacity:0.85;">মোট প্রাপ্য</div>
              <div class="tp-nums" style="font-weight:800;font-size:0.88rem;">${money(sumExpected)}</div>
            </div>
            <div class="tp-hero-box">
              <div style="font-size:0.68rem;opacity:0.85;">মোট আদায়</div>
              <div class="tp-nums" style="font-weight:800;font-size:0.88rem;color:#86efac;">${money(sumCollected)}</div>
            </div>
            <div class="tp-hero-box">
              <div style="font-size:0.68rem;opacity:0.85;">সর্বমোট বকেয়া</div>
              <div class="tp-nums" style="font-weight:800;font-size:0.88rem;color:#fca5a5;">${money(sumDue)}</div>
            </div>
          </div>
          ${upcomingExam ? `<div style="margin-top:8px;font-size:0.74rem;background:rgba(0,0,0,0.2);padding:5px 10px;border-radius:8px;text-align:center;">🎯 ${U().escapeHtml(upcomingExam.name)}-এর পরীক্ষা বাকি আর <strong>${U().toDigits(daysBetween(todayISO, upcomingExam.boardExamDate))} দিন</strong></div>` : ''}
        </div>

        ${isHoliday ? `<div class="card" style="padding:10px;border-color:#a855f7;background:rgba(168,85,247,0.08);font-size:0.82rem;margin-bottom:10px;">🎉 আজ ছুটি: <strong>${U().escapeHtml(isHoliday.title)}</strong></div>` : ''}

        ${todayRoutine.length ? `
          <div class="card" style="padding:10px 12px;margin-bottom:10px;">
            <div style="font-weight:700;font-size:0.84rem;margin-bottom:6px;">📅 আজকের রুটিন (${DAYS_BN[todayDow]}বার)</div>
            ${todayRoutine.map((st) => {
              const doneToday = tState.classes.some((c) => c.studentId === st.id && c.date === todayISO && c.status !== 'absent');
              return `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-top:1px solid var(--border);font-size:0.82rem;">
                  <span onclick="App.Tuition.open('${st.id}')" style="cursor:pointer;"><strong>${U().escapeHtml(st.name)}</strong> ${st.classTime ? '• ' + U().escapeHtml(st.classTime) : ''}</span>
                  <div style="display:flex;gap:5px;">
                    <button type="button" class="btn btn-secondary btn-sm" style="padding:2px 7px;min-height:26px;font-size:0.72rem;" onclick="App.Tuition.startTimer('${st.id}')">⏱️</button>
                    <button type="button" class="btn ${doneToday ? 'btn-secondary' : 'btn-primary'} btn-sm" style="padding:2px 8px;min-height:26px;font-size:0.72rem;" onclick="App.Tuition.quickAttendance('${st.id}', 'present')">${doneToday ? '✓' : 'হাজিরা'}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}

        <div class="chip-bar" style="margin-bottom:10px;">
          ${[
            ['all', 'সব'],
            ['due', `বকেয়া (${U().toDigits(dueCount)})`],
            ['private', 'হোম'],
            ['batch', 'ব্যাচ'],
            ['paused', 'পজড'],
            ['left', 'ছেড়েছে']
          ].map(([k, lbl]) => `<button type="button" class="chip ${tState.filter === k ? 'active' : ''}" onclick="App.Tuition.setFilter('${k}')">${lbl}</button>`).join('')}
        </div>

        ${filtered.length ? filtered.map((st) => {
          const m = this.getMetrics(st);
          const ringColor = m.strip === 'red' ? '#ef4444' : m.strip === 'yellow' ? '#f59e0b' : '#10b981';
          const dueBadge = m.dueAmount > 0
            ? `<span class="badge badge-expense tp-nums">${m.dueMonths > 0 ? U().toDigits(m.dueMonths) + ' মাস বাকি • ' : ''}${money(m.dueAmount)}</span>`
            : m.advanceAmount > 0
              ? `<span class="badge badge-primary tp-nums">অগ্রিম ${money(m.advanceAmount)}</span>`
              : '<span class="badge badge-income">পরিশোধিত</span>';

          const subLine = st.billingType === 'rolling30'
            ? `মোট: ${U().toDigits(m.completedMonths)} মাস ${U().toDigits(m.remDays)} দিন • পরের মাস: ${U().toDigits(m.daysLeft)} দিন বাকি`
            : st.billingType === 'class_cycle'
              ? `মোট ক্লাস: ${U().toDigits(m.totalClasses)} • সাইকেল: ${U().toDigits(st.targetClasses || 12)} ক্লাসে ১ মাস`
              : `মোট ক্লাস: ${U().toDigits(m.totalClasses)} • ${U().escapeHtml(st.batchName || 'টিউশন')}`;

          return `
            <div class="tp-card">
              <div class="tp-strip ${m.strip}"></div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;" onclick="App.Tuition.open('${st.id}')">
                <div style="min-width:0;flex:1;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <strong style="font-size:0.95rem;">${U().escapeHtml(st.name)}</strong>
                    ${dueBadge}
                  </div>
                  <div class="setting-sub" style="margin-top:3px;">${subLine}</div>
                </div>
                ${renderRing(m.pct, m.ringLabel, ringColor)}
              </div>
              <div style="display:flex;gap:6px;margin-top:10px;padding-top:8px;border-top:1px solid var(--border);">
                <button type="button" class="btn btn-secondary btn-sm" style="flex:1;min-height:32px;font-size:0.78rem;" onclick="App.Tuition.quickAttendance('${st.id}', 'present')">✓ হাজিরা</button>
                <button type="button" class="btn btn-primary btn-sm" style="flex:1;min-height:32px;font-size:0.78rem;" onclick="App.Tuition.openPayModal('${st.id}')">৳ বেতন নিন</button>
                <button type="button" class="btn btn-secondary btn-sm" style="min-height:32px;font-size:0.78rem;" title="প্রগ্রেস রিপোর্ট কার্ড" onclick="App.Tuition.openProgressCardVisual('${st.id}')">📄</button>
                <button type="button" class="btn btn-secondary btn-sm" style="min-height:32px;font-size:0.78rem;" onclick="App.Tuition.sendReminder('${st.id}')">💬</button>
              </div>
            </div>
          `;
        }).join('') : `
          <div class="empty-state">
            <div class="empty-state-icon">🎓</div>
            <div class="empty-state-text">এই তালিকায় কোনো শিক্ষার্থী নেই।</div>
          </div>
        `}
      `;

      U().openModal('টিউশন', html);
    },

    setFilter(f) { tState.filter = f; this.renderHome(); },
    togglePrivacy() { tState.privacy = !tState.privacy; U().haptic(10); this.renderHome(); },

    /* =====================================================
       NEW v2.9: BATCH 1-CLICK BULK ATTENDANCE
       ===================================================== */
    openBatchAttendanceModal(selectedBatch = '__ALL_BATCH__', dateISO = null) {
      const activeList = tState.students.filter((s) => s.status === 'active');
      if (!activeList.length) {
        U().toast('আগে অন্তত একজন শিক্ষার্থী যোগ করুন');
        return;
      }

      const targetDate = dateISO || U().todayISO();
      const batchNames = [...new Set(activeList.map((s) => String(s.batchName || '').trim()).filter(Boolean))].sort();
      const hasBatchCategory = activeList.some((s) => s.category === 'batch');

      let mode = selectedBatch;
      if (mode === '__ALL_BATCH__' && !hasBatchCategory && !batchNames.length) mode = '__ALL__';

      const targetStudents = activeList.filter((s) => {
        if (mode === '__ALL__') return true;
        if (mode === '__ALL_BATCH__') return s.category === 'batch' || Boolean(String(s.batchName || '').trim());
        return String(s.batchName || '').trim() === mode;
      });

      const html = `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.Tuition.open()">‹ মূল স্ক্রিনে ফিরুন</button>
        <form id="tp-bulk-att-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ব্যাচ নির্বাচন করুন</label>
              <select id="tp-ba-batch" class="form-control">
                <option value="__ALL_BATCH__" ${mode === '__ALL_BATCH__' ? 'selected' : ''}>সব ব্যাচ স্টুডেন্ট</option>
                <option value="__ALL__" ${mode === '__ALL__' ? 'selected' : ''}>সব সক্রিয় স্টুডেন্ট</option>
                ${batchNames.map((bn) => `<option value="${U().escapeHtml(bn)}" ${mode === bn ? 'selected' : ''}>ব্যাচ: ${U().escapeHtml(bn)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">তারিখ</label>
              <input type="date" id="tp-ba-date" class="form-control" value="${targetDate}" required />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group"><label class="form-label">আজ কী পড়ানো হলো</label><input type="text" id="tp-ba-topic" class="form-control" placeholder="যেমন: অধ্যায় ৪" /></div>
            <div class="form-group"><label class="form-label">হোমওয়ার্ক</label><input type="text" id="tp-ba-hw" class="form-control" placeholder="ঐচ্ছিক" /></div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="setting-sub">সবাই উপস্থিত (✓) আছে — অনুপস্থিতদের আনচেক করুন (${U().toDigits(targetStudents.length)} জন)</span>
            <div style="display:flex;gap:6px;">
              <button type="button" class="section-action" style="font-size:0.74rem;" onclick="document.querySelectorAll('.tp-ba-chk').forEach(c=>c.checked=true)">সবাই ✓</button>
              <button type="button" class="section-action" style="font-size:0.74rem;color:var(--expense);" onclick="document.querySelectorAll('.tp-ba-chk').forEach(c=>c.checked=false)">কেউ না</button>
            </div>
          </div>

          ${targetStudents.length ? `
            <div class="card" style="padding:8px 10px;max-height:250px;overflow-y:auto;margin-bottom:12px;">
              ${targetStudents.map((st) => {
                const existing = tState.classes.find((c) => c.studentId === st.id && c.date === targetDate);
                const isChecked = existing ? existing.status !== 'absent' : true;
                return `
                  <label style="display:flex;justify-content:space-between;align-items:center;padding:7px 2px;border-bottom:1px solid var(--border);cursor:pointer;font-size:0.88rem;">
                    <span style="display:flex;align-items:center;gap:9px;">
                      <input type="checkbox" class="tp-ba-chk" value="${st.id}" ${isChecked ? 'checked' : ''} style="width:19px;height:19px;" />
                      <span>
                        <strong>${U().escapeHtml(st.name)}</strong>
                        ${st.rollNo ? `<span class="setting-sub"> (#${U().escapeHtml(st.rollNo)})</span>` : ''}
                      </span>
                    </span>
                    <span class="setting-sub">${U().escapeHtml(st.batchName || 'হোম')}</span>
                  </label>
                `;
              }).join('')}
            </div>
            <button type="submit" class="btn btn-primary btn-block">✓ ১ ক্লিকে সবার হাজিরা সেভ করুন</button>
          ` : '<div class="empty-state"><div class="empty-state-text">এই ব্যাচে কোনো সক্রিয় শিক্ষার্থী নেই।</div></div>'}
        </form>
      `;

      U().openModal('ব্যাচ-ভিত্তিক বাল্ক হাজিরা', html);

      const bSel = document.getElementById('tp-ba-batch');
      const dInp = document.getElementById('tp-ba-date');
      if (bSel) bSel.onchange = () => this.openBatchAttendanceModal(bSel.value, dInp ? dInp.value : targetDate);
      if (dInp) dInp.onchange = () => this.openBatchAttendanceModal(bSel ? bSel.value : mode, dInp.value);

      const form = document.getElementById('tp-bulk-att-form');
      if (form && targetStudents.length) {
        form.onsubmit = async (e) => {
          e.preventDefault();
          const saveDate = dInp.value || U().todayISO();
          const topic = (document.getElementById('tp-ba-topic').value || '').trim();
          const homework = (document.getElementById('tp-ba-hw').value || '').trim();
          const checks = Array.from(document.querySelectorAll('.tp-ba-chk'));
          let presentCnt = 0;
          const absentees = [];

          for (const chk of checks) {
            const sid = chk.value;
            const status = chk.checked ? 'present' : 'absent';
            if (chk.checked) presentCnt++;
            else {
              const stu = targetStudents.find((x) => x.id === sid);
              if (stu) absentees.push(stu);
            }

            const existing = tState.classes.find((c) => c.studentId === sid && c.date === saveDate);
            const log = {
              ...(existing || {}),
              id: existing ? existing.id : U().uid('tcl'),
              studentId: sid,
              date: saveDate,
              status,
              topic: topic || (existing ? existing.topic : ''),
              homework: homework || (existing ? existing.homework : ''),
              createdAt: existing ? existing.createdAt : new Date().toISOString()
            };
            await DB().put('tuitionClasses', log);
            const idx = tState.classes.findIndex((c) => c.id === log.id);
            if (idx >= 0) tState.classes[idx] = log;
            else tState.classes.unshift(log);
          }

          U().haptic(18);
          U().toast(`হাজিরা সেভ: উপস্থিত ${U().toDigits(presentCnt)} জন, অনুপস্থিত ${U().toDigits(absentees.length)} জন`);

          if (absentees.length) {
            const summaryHtml = `
              <div class="card" style="padding:12px;margin-bottom:10px;">
                <strong>✅ বাল্ক হাজিরা সম্পন্ন (${U().formatDateBn(saveDate)})</strong>
                <div class="setting-sub" style="margin-top:4px;">উপস্থিত: ${U().toDigits(presentCnt)} জন • অনুপস্থিত: ${U().toDigits(absentees.length)} জন</div>
              </div>
              <div class="setting-sub" style="margin-bottom:6px;">অনুপস্থিত শিক্ষার্থীদের অভিভাবককে ১ ক্লিকে জানান:</div>
              <div class="tx-list" style="margin-bottom:12px;">
                ${absentees.map((ab) => {
                  const msg = `আসসালামু আলাইকুম। ${ab.name} আজ (${U().formatDateBn(saveDate)}) টিউশন ব্যাচে অনুপস্থিত ছিল।`;
                  return `
                    <div class="tx-item" style="padding:8px 10px;cursor:default;">
                      <div class="tx-info">
                        <div class="tx-title">${U().escapeHtml(ab.name)}</div>
                        <div class="tx-meta">${U().escapeHtml(ab.guardianPhone || ab.phone || 'নম্বর সেভ নেই')}</div>
                      </div>
                      <button type="button" class="btn btn-secondary btn-sm" data-msg="${U().escapeHtml(msg)}" onclick="App.Utils.openShareBox(this.dataset.msg, '${U().escapeHtml(ab.guardianPhone || ab.phone || '')}')">💬 মেসেজ</button>
                    </div>
                  `;
                }).join('')}
              </div>
              <button type="button" class="btn btn-primary btn-block" onclick="App.Tuition.open()">টিউশন ড্যাশবোর্ডে ফিরুন</button>
            `;
            U().openModal('অনুপস্থিত তালিকা ও নোটিশ', summaryHtml);
          } else {
            this.open();
          }
        };
      }
    },

    /* =====================================================
       NEW v2.9: GUARDIAN HD PROGRESS REPORT CARD (PNG + PDF)
       ===================================================== */
    async openProgressCardVisual(studentId) {
      const st = tState.students.find((s) => s.id === studentId);
      if (!st) return;
      try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (_) {}

      const m = this.getMetrics(st);
      const allLogs = tState.classes.filter((c) => c.studentId === st.id);
      const absentCnt = allLogs.filter((c) => c.status === 'absent').length;
      const totalLogged = m.totalClasses + absentCnt;
      const attPct = totalLogged > 0 ? Math.round((m.totalClasses / totalLogged) * 100) : 100;

      const syllabus = tState.extras.filter((e) => e.type === 'syllabus' && e.studentId === st.id);
      const sylDone = syllabus.filter((s) => s.done).length;
      const sylPct = syllabus.length ? Math.round((sylDone / syllabus.length) * 100) : 0;

      const exams = tState.extras
        .filter((e) => e.type === 'exam' && e.studentId === st.id)
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
        .slice(0, 6);

      const avgPct = exams.length
        ? Math.round(exams.reduce((s, ex) => s + (U().safeNum(ex.total) > 0 ? (U().safeNum(ex.obtained) / U().safeNum(ex.total)) * 100 : 0), 0) / exams.length)
        : 0;

      const teacher = S().settings.profileName || 'শিক্ষক';
      const cs = getComputedStyle(document.documentElement);
      const c1 = cs.getPropertyValue('--primary').trim() || '#2563eb';
      const c2 = cs.getPropertyValue('--primary-dark').trim() || '#1e40af';

      const W = 760;
      const examRowH = 48;
      const H = Math.max(920, 620 + Math.max(1, exams.length) * examRowH + 170);
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext('2d');

      /* Background */
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, W, H);

      /* Top Banner */
      const grad = ctx.createLinearGradient(0, 0, W, 200);
      grad.addColorStop(0, c1); grad.addColorStop(1, c2);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, 200);

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 32px ${FONT}`;
      ctx.fillText('শিক্ষার্থীর প্রগ্রেস রিপোর্ট কার্ড', 38, 62);
      ctx.font = `600 22px ${FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillText(`${st.name}${st.rollNo ? '  •  রোল: ' + st.rollNo : ''}`, 38, 108);
      ctx.font = `500 18px ${FONT}`;
      ctx.fillText(`ব্যাচ/শ্রেণি: ${st.batchName || 'হোম টিউশন'}  •  শিক্ষক: ${teacher}  •  তারিখ: ${U().formatDateBn(U().todayISO())}`, 38, 148);

      /* 4 KPI Summary Cards */
      const kpis = [
        { lbl: 'মোট উপস্থিতি', val: `${U().toDigits(m.totalClasses)} ক্লাস`, sub: `উপস্থিতির হার ${U().toDigits(attPct)}%`, col: '#059669' },
        { lbl: 'পরীক্ষার গড়', val: exams.length ? `${U().toDigits(avgPct)}% (${calcGrade(avgPct)})` : '—', sub: `মোট পরীক্ষা ${U().toDigits(exams.length)}টি`, col: '#2563eb' },
        { lbl: 'সিলেবাস সম্পন্ন', val: syllabus.length ? `${U().toDigits(sylPct)}%` : '—', sub: `${U().toDigits(sylDone)}/${U().toDigits(syllabus.length)} অধ্যায়`, col: '#7c3aed' },
        { lbl: 'বেতন অবস্থা', val: m.dueAmount > 0 ? `বকেয়া ${U().formatMoneyVisible(m.dueAmount)}` : 'পরিশোধিত ✓', sub: `মাসিক ফি ${U().formatMoneyVisible(st.monthlyFee)}`, col: m.dueAmount > 0 ? '#dc2626' : '#059669' }
      ];

      kpis.forEach((k, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const bx = 34 + col * 356;
        const by = 224 + row * 116;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx, by, 336, 100);
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, 336, 100);

        ctx.fillStyle = '#64748b'; ctx.font = `600 17px ${FONT}`;
        ctx.fillText(k.lbl, bx + 18, by + 30);
        ctx.fillStyle = k.col; ctx.font = `700 24px ${FONT}`;
        ctx.fillText(k.val, bx + 18, by + 64);
        ctx.fillStyle = '#475569'; ctx.font = `500 15px ${FONT}`;
        ctx.fillText(k.sub, bx + 18, by + 88);
      });

      /* Exam Results Table */
      let y = 474;
      ctx.fillStyle = '#0f172a'; ctx.font = `700 22px ${FONT}`;
      ctx.fillText('সাম্প্রতিক পরীক্ষার ফলাফল', 36, y);
      y += 16;

      const tblH = 52 + Math.max(1, exams.length) * examRowH;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(34, y, W - 68, tblH);
      ctx.strokeStyle = '#cbd5e1'; ctx.strokeRect(34, y, W - 68, tblH);
      ctx.fillStyle = '#f1f5f9'; ctx.fillRect(36, y + 2, W - 72, 46);
      ctx.fillStyle = '#334155'; ctx.font = `700 17px ${FONT}`;
      ctx.fillText('পরীক্ষা / অধ্যায়', 52, y + 31);
      ctx.fillText('তারিখ', 350, y + 31);
      ctx.fillText('নম্বর', 500, y + 31);
      ctx.textAlign = 'right'; ctx.fillText('গ্রেড', W - 52, y + 31); ctx.textAlign = 'left';

      let ry = y + 50;
      if (exams.length) {
        exams.forEach((ex, idx) => {
          if (idx % 2 === 1) { ctx.fillStyle = '#f8fafc'; ctx.fillRect(36, ry, W - 72, examRowH); }
          const tot = Math.max(1, U().safeNum(ex.total));
          const obt = U().safeNum(ex.obtained);
          const ep = Math.round((obt / tot) * 100);
          ctx.fillStyle = '#0f172a'; ctx.font = `600 17px ${FONT}`;
          ctx.fillText(String(ex.title || 'পরীক্ষা').slice(0, 24), 52, ry + 30);
          ctx.fillStyle = '#64748b'; ctx.font = `500 15px ${FONT}`;
          ctx.fillText(U().formatDateBn(ex.date), 350, ry + 30);
          ctx.fillStyle = '#0f172a'; ctx.font = `700 17px ${FONT}`;
          ctx.fillText(`${U().toDigits(obt)} / ${U().toDigits(tot)} (${U().toDigits(ep)}%)`, 500, ry + 30);
          ctx.textAlign = 'right';
          ctx.fillStyle = ep >= 60 ? '#059669' : ep >= 40 ? '#d97706' : '#dc2626';
          ctx.fillText(calcGrade(ep), W - 52, ry + 30);
          ctx.textAlign = 'left';
          ry += examRowH;
        });
      } else {
        ctx.fillStyle = '#64748b'; ctx.font = `500 17px ${FONT}`;
        ctx.fillText('এখনো কোনো পরীক্ষার নম্বর যুক্ত করা হয়নি।', 52, ry + 30);
      }

      /* Weakness / Focus Topics */
      y += tblH + 26;
      ctx.fillStyle = '#fff7ed';
      ctx.fillRect(34, y, W - 68, 76);
      ctx.strokeStyle = '#fdba74';
      ctx.strokeRect(34, y, W - 68, 76);
      ctx.fillStyle = '#9a3412'; ctx.font = `700 18px ${FONT}`;
      ctx.fillText('বিশেষ নজর দেওয়ার অধ্যায় (Weakness / Focus):', 50, y + 30);
      ctx.fillStyle = '#431407'; ctx.font = `500 17px ${FONT}`;
      ctx.fillText((st.weakTopics || 'সব অধ্যায়ে ভালো অগ্রগতি চলছে — নিয়মিত অনুশীলন চালিয়ে যাও।').slice(0, 62), 50, y + 58);

      /* Teacher Signature & Footer */
      ctx.fillStyle = '#334155'; ctx.font = `600 17px ${FONT}`;
      ctx.fillText(`শিক্ষকের স্বাক্ষর: ${teacher}`, 44, H - 56);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#64748b'; ctx.font = `600 16px ${FONT}`;
      ctx.fillText(`অর্থলিপি v2.9 • টিউশন প্রো রিপোর্ট কার্ড`, W - 44, H - 56);
      ctx.textAlign = 'left';

      const pngUrl = canvas.toDataURL('image/png');
      const jpegUrl = canvas.toDataURL('image/jpeg', 0.92);
      const safeName = String(st.name || 'Student').replace(/[^a-zA-Z0-9\u0980-\u09FF_-]/g, '_');

      U().openModal(`${st.name} — প্রগ্রেস রিপোর্ট কার্ড`, `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.Tuition.open('${st.id}')">‹ প্রোফাইলে ফিরুন</button>
        <img src="${pngUrl}" alt="প্রগ্রেস রিপোর্ট কার্ড" style="width:100%;border-radius:14px;border:1px solid var(--border);margin-bottom:12px;" />
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
          <button type="button" id="tp-rc-png" class="btn btn-primary btn-sm">🖼️ ছবি সেভ (PNG)</button>
          <button type="button" id="tp-rc-pdf" class="btn btn-primary btn-sm" style="background:#dc2626;">📄 PDF ডাউনলোড</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" id="tp-rc-sh" class="btn btn-secondary btn-sm">শেয়ার করুন</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.shareProgressCard('${st.id}')">💬 টেক্সট রিপোর্ট</button>
        </div>
      `);

      document.getElementById('tp-rc-png').onclick = () => canvas.toBlob((blob) => {
        if (blob) { U().downloadFile(`ReportCard_${safeName}_${U().todayISO()}.png`, blob, 'image/png'); U().toast('রিপোর্ট কার্ড (PNG) সেভ হয়েছে'); }
      }, 'image/png');

      document.getElementById('tp-rc-pdf').onclick = () => {
        const pdfBlob = jpegToSinglePagePdfBlob(jpegUrl, W, H);
        U().downloadFile(`ReportCard_${safeName}_${U().todayISO()}.pdf`, pdfBlob, 'application/pdf');
        U().toast('গার্ডিয়ান PDF রিপোর্ট কার্ড তৈরি হয়েছে!');
      };

      document.getElementById('tp-rc-sh').onclick = () => canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], `ReportCard_${safeName}.png`, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ title: `${st.name} প্রগ্রেস রিপোর্ট`, files: [file] }); return; } catch (_) {}
        }
        U().downloadFile(`ReportCard_${safeName}_${U().todayISO()}.png`, blob, 'image/png');
        U().toast('ছবি সেভ হয়েছে—গ্যালারি থেকে অভিভাবককে পাঠান');
      }, 'image/png');
    },

    /* =====================================================
       SCREEN 2: STUDENT PROFILE (4 TABS)
       ===================================================== */
    renderProfile(studentId) {
      const st = tState.students.find((s) => s.id === studentId);
      if (!st) return this.renderHome();
      const m = this.getMetrics(st);

      let tabBody = '';
      if (tState.profileTab === 'attendance') tabBody = this._renderProfileAttendance(st, m);
      else if (tState.profileTab === 'payment') tabBody = this._renderProfilePayment(st, m);
      else if (tState.profileTab === 'study') tabBody = this._renderProfileStudy(st);
      else tabBody = this._renderProfileMore(st, m);

      const html = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.open()">‹ সব শিক্ষার্থী</button>
          <div style="display:flex;gap:5px;">
            ${st.phone ? `<a href="tel:${U().escapeHtml(st.phone)}" class="btn btn-secondary btn-sm" style="text-decoration:none;">📞</a>` : ''}
            ${st.mapLink ? `<a href="${U().escapeHtml(st.mapLink)}" target="_blank" class="btn btn-secondary btn-sm" style="text-decoration:none;">📍</a>` : ''}
            <button type="button" class="btn btn-secondary btn-sm" title="রিপোর্ট কার্ড (PNG/PDF)" onclick="App.Tuition.openProgressCardVisual('${st.id}')">📄</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.togglePause('${st.id}')">${st.status === 'paused' ? '▶️' : '⏸️'}</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.openStudentForm('${st.id}')">✏️</button>
          </div>
        </div>

        <div class="card" style="padding:12px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <strong style="font-size:1.02rem;">${U().escapeHtml(st.name)}</strong>
              <div class="setting-sub">${U().escapeHtml(st.batchName || (st.category === 'private' ? 'হোম টিউশন' : 'ব্যাচ'))} • ${money(st.monthlyFee)} • ভর্তি: ${U().formatDateBn(st.joinDate)}</div>
            </div>
            <span class="badge ${st.status === 'active' ? 'badge-income' : 'badge-warning'}">${st.status === 'active' ? 'সক্রিয়' : st.status === 'paused' ? 'পজড' : 'ছেড়েছে'}</span>
          </div>
        </div>

        <div class="segment" style="margin-bottom:12px;">
          ${[
            ['attendance', 'হাজিরা'],
            ['payment', 'পেমেন্ট'],
            ['study', 'পড়াশোনা'],
            ['more', 'অন্যান্য']
          ].map(([k, lbl]) => `<button type="button" class="segment-btn ${tState.profileTab === k ? 'active' : ''}" onclick="App.Tuition.setProfileTab('${k}')">${lbl}</button>`).join('')}
        </div>

        ${tabBody}
      `;
      U().openModal(`${st.name} — প্রোফাইল`, html);
    },

    setProfileTab(tab) { tState.profileTab = tab; this.renderProfile(tState.profileId); },

    _renderProfileAttendance(st, m) {
      const [y, mo] = tState.calMonth.split('-').map(Number);
      const daysInMonth = new Date(y, mo, 0).getDate();
      const firstDow = new Date(y, mo - 1, 1).getDay();
      const logs = tState.classes.filter((c) => c.studentId === st.id);
      const holidays = new Set(tState.extras.filter((e) => e.type === 'holiday').map((e) => e.date));

      let calCells = '';
      for (let i = 0; i < firstDow; i++) calCells += '<div></div>';
      for (let d = 1; d <= daysInMonth; d++) {
        const iso = `${tState.calMonth}-${String(d).padStart(2, '0')}`;
        const log = logs.find((c) => c.date === iso);
        const dotCls = log ? (log.status || 'present') : holidays.has(iso) ? 'holiday' : '';
        calCells += `
          <div class="tp-cal-cell" onclick="App.Tuition.openDayAttendanceModal('${st.id}', '${iso}')">
            <span class="tp-nums">${U().toDigits(d)}</span>
            <span class="tp-dot ${dotCls}" style="${dotCls ? '' : 'opacity:0;'}"></span>
          </div>
        `;
      }

      return `
        <div class="card" style="padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="font-size:0.86rem;">ক্লাস টাইমার ও ঘণ্টাপ্রতি আয়</strong>
            <span class="badge badge-primary tp-nums">${m.hourlyRate ? money(m.hourlyRate) + '/ঘণ্টা' : 'টাইমার চালু করুন'}</span>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="App.Tuition.startTimer('${st.id}')">▶️ ক্লাস টাইমার শুরু</button>
            <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" onclick="App.Tuition.openDayAttendanceModal('${st.id}', '${U().todayISO()}')">+ আজকের হাজিরা</button>
          </div>
        </div>

        <div class="card" style="padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>ডট ক্যালেন্ডার</strong>
            <input type="month" class="form-control" value="${tState.calMonth}" onchange="App.Tuition.setCalMonth(this.value)" style="max-width:145px;min-height:34px;" />
          </div>
          <div class="tp-dot-cal" style="font-weight:700;color:var(--text-muted);font-size:0.7rem;">
            ${DAYS_BN.map((d) => `<div>${d}</div>`).join('')}
          </div>
          <div class="tp-dot-cal">${calCells}</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;font-size:0.7rem;color:var(--text-muted);">
            <span>🟢 উপস্থিত</span><span>🔴 অনুপস্থিত</span><span>🟡 ছুটি</span><span>🔵 এক্সট্রা/মেকআপ</span><span>🟣 হলিডে</span>
          </div>
        </div>

        ${logs.slice(0, 15).map((c) => `
          <div class="tx-item" style="padding:8px 10px;">
            <div class="tx-info">
              <div class="tx-title">${U().formatDateBn(c.date)} • ${c.status === 'absent' ? 'অনুপস্থিত' : c.status === 'leave' ? 'ছুটি' : c.status === 'makeup' ? 'মেকআপ ক্লাস' : c.status === 'extra' ? 'এক্সট্রা ক্লাস' : 'উপস্থিত'}</div>
              <div class="tx-meta">${c.durationMin ? U().toDigits(c.durationMin) + ' মিনিট • ' : ''}${U().escapeHtml(c.topic || 'নোট নেই')}${c.homework ? ' | HW: ' + U().escapeHtml(c.homework) : ''}</div>
            </div>
            <button type="button" class="btn btn-danger btn-sm" style="padding:3px 7px;min-height:26px;" onclick="App.Tuition.deleteClassLog('${c.id}')">✕</button>
          </div>
        `).join('')}
      `;
    },

    _renderProfilePayment(st, m) {
      const pays = tState.payments.filter((p) => p.studentId === st.id);
      return `
        <div class="card" style="padding:12px;">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center;">
            <div><div class="setting-sub">মোট প্রাপ্য</div><strong class="tp-nums">${money(m.expectedTotal)}</strong></div>
            <div><div class="setting-sub">মোট জমা</div><strong class="tp-nums" style="color:var(--income);">${money(m.totalPaid)}</strong></div>
            <div><div class="setting-sub">${m.dueAmount > 0 ? 'বকেয়া' : 'অগ্রিম'}</div><strong class="tp-nums" style="color:${m.dueAmount > 0 ? 'var(--expense)' : 'var(--primary)'};">${money(m.dueAmount > 0 ? m.dueAmount : m.advanceAmount)}</strong></div>
          </div>
          <div style="display:flex;gap:6px;margin-top:10px;">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="App.Tuition.openPayModal('${st.id}')">+ বেতন নিন</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.addExtraItem('material_fee', '${st.id}', 'শিট/ম্যাটেরিয়াল ফি')">+ শিট ফি</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.sendReminder('${st.id}')">💬 রিমাইন্ডার</button>
          </div>
        </div>

        ${pays.length ? pays.map((p) => `
          <div class="tx-item" style="padding:9px 12px;">
            <div class="tx-info">
              <div class="tx-title">${p.type === 'bonus' ? '🎁 বোনাস' : 'বেতন জমা'} • ${U().formatDateBn(p.date)}</div>
              <div class="tx-meta">${U().escapeHtml(p.method || 'নগদ')}${p.trxId ? ' • TrxID: ' + U().escapeHtml(p.trxId) : ''}${p.discount ? ' • ছাড়: ' + money(p.discount) : ''}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="tx-amount income tp-nums">+${money(p.amount)}</span>
              <button type="button" class="btn btn-secondary btn-sm" style="padding:3px 7px;min-height:26px;" onclick="App.Tuition.openReceipt('${p.id}')">রিসিট</button>
              <button type="button" class="btn btn-danger btn-sm" style="padding:3px 7px;min-height:26px;" onclick="App.Tuition.deletePayment('${p.id}')">✕</button>
            </div>
          </div>
        `).join('') : '<div class="empty-state"><div class="empty-state-text">এখনো কোনো পেমেন্ট নেই।</div></div>'}
      `;
    },

    _renderProfileStudy(st) {
      const syllabus = tState.extras.filter((e) => e.type === 'syllabus' && e.studentId === st.id);
      const exams = tState.extras.filter((e) => e.type === 'exam' && e.studentId === st.id);
      const weakTags = (st.weakTopics || '').split(',').map((x) => x.trim()).filter(Boolean);

      return `
        <button type="button" class="btn btn-primary btn-sm btn-block" style="margin-bottom:10px;" onclick="App.Tuition.openProgressCardVisual('${st.id}')">📄 গার্ডিয়ান প্রগ্রেস রিপোর্ট কার্ড (PNG / PDF)</button>

        <div class="card" style="padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong>দুর্বল অধ্যায় (Weakness)</strong>
            <button type="button" class="section-action" onclick="App.Tuition.editWeakTopics('${st.id}')">+ এডিট</button>
          </div>
          ${weakTags.length ? `<div style="display:flex;gap:5px;flex-wrap:wrap;">${weakTags.map((t) => `<span class="badge badge-expense">${U().escapeHtml(t)}</span>`).join('')}</div>` : '<div class="setting-sub">কোনো দুর্বল টপিক চিহ্নিত নেই।</div>'}
        </div>

        <div class="card" style="padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong>সিলেবাস চেকলিস্ট (${U().toDigits(syllabus.filter((s) => s.done).length)}/${U().toDigits(syllabus.length)})</strong>
            <button type="button" class="section-action" onclick="App.Tuition.addExtraItem('syllabus', '${st.id}', 'নতুন অধ্যায়')">+ অধ্যায়</button>
          </div>
          ${syllabus.map((s) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-top:1px solid var(--border);">
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:0.85rem;${s.done ? 'text-decoration:line-through;opacity:0.6;' : ''}">
                <input type="checkbox" ${s.done ? 'checked' : ''} onchange="App.Tuition.toggleSyllabus('${s.id}')" />
                <span>${U().escapeHtml(s.title)}</span>
              </label>
              <button type="button" class="btn btn-danger btn-sm" style="padding:2px 6px;min-height:24px;" onclick="App.Tuition.deleteExtra('${s.id}')">✕</button>
            </div>
          `).join('') || '<div class="setting-sub">কোনো অধ্যায় যোগ করা হয়নি।</div>'}
        </div>

        <div class="card" style="padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong>পরীক্ষা ও নম্বর</strong>
            <div style="display:flex;gap:8px;">
              <button type="button" class="section-action" onclick="App.Tuition.openProgressCardVisual('${st.id}')">PDF কার্ড</button>
              <button type="button" class="section-action" onclick="App.Tuition.addExamModal('${st.id}')">+ নম্বর</button>
            </div>
          </div>
          ${exams.map((ex) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-top:1px solid var(--border);font-size:0.84rem;">
              <span><strong>${U().escapeHtml(ex.title)}</strong> (${U().formatDateBn(ex.date)})</span>
              <span class="badge badge-primary tp-nums">${U().toDigits(ex.obtained)} / ${U().toDigits(ex.total)}</span>
            </div>
          `).join('') || '<div class="setting-sub">এখনো কোনো পরীক্ষার নম্বর নেই।</div>'}
        </div>
      `;
    },

    _renderProfileMore(st) {
      const logs = tState.extras.filter((e) => e.studentId === st.id && ['transport', 'media', 'proxy', 'meeting'].includes(e.type));
      return `
        <div class="card" style="padding:12px;">
          <strong>চুক্তির শর্ত ও রোল</strong>
          <div class="setting-sub" style="margin-top:4px;">রোল নম্বর: <strong>${U().escapeHtml(st.rollNo || 'সেট নেই')}</strong> • অভিভাবক: ${U().escapeHtml(st.guardianPhone || 'নেই')}</div>
          <div style="margin-top:6px;font-size:0.84rem;background:var(--surface-2);padding:8px;border-radius:8px;">${U().escapeHtml(st.agreement || 'কোনো চুক্তির নোট লেখা হয়নি।')}</div>
          <button type="button" class="btn btn-secondary btn-sm btn-block" style="margin-top:8px;" onclick="App.Tuition.shareAdmissionSlip('${st.id}')">ডিজিটাল অ্যাডমিশন স্লিপ শেয়ার</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.addExtraItem('transport', '${st.id}', 'যাতায়াত ভাড়া')">+ যাতায়াত খরচ</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.addExtraItem('media', '${st.id}', 'মিডিয়া ফি')">+ মিডিয়া ফি</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.addExtraItem('proxy', '${st.id}', 'প্রক্সি টিচার')">+ প্রক্সি লগ</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.addExtraItem('meeting', '${st.id}', 'গার্ডিয়ান মিটিং নোট')">+ মিটিং নোট</button>
        </div>

        ${logs.map((l) => `
          <div class="tx-item" style="padding:8px 10px;">
            <div class="tx-info">
              <div class="tx-title">${U().escapeHtml(l.title)}</div>
              <div class="tx-meta">${U().formatDateBn(l.date)}${l.amount ? ' • ' + money(l.amount) : ''}</div>
            </div>
            <button type="button" class="btn btn-danger btn-sm" style="padding:2px 7px;min-height:26px;" onclick="App.Tuition.deleteExtra('${l.id}')">✕</button>
          </div>
        `).join('')}
      `;
    },

    /* =====================================================
       LIVE FLOATING CLASS TIMER
       ===================================================== */
    startTimer(studentId) {
      const st = tState.students.find((s) => s.id === studentId);
      if (!st) return;
      if (tState.timer.active) this.stopTimer();
      tState.timer = { active: true, studentId, startMs: Date.now(), interval: null };

      let pill = document.getElementById('tp-live-timer-pill');
      if (!pill) {
        pill = document.createElement('div');
        pill.id = 'tp-live-timer-pill';
        pill.className = 'tp-float-timer';
        document.body.appendChild(pill);
      }
      const update = () => {
        const sec = Math.floor((Date.now() - tState.timer.startMs) / 1000);
        const mm = String(Math.floor(sec / 60)).padStart(2, '0');
        const ss = String(sec % 60).padStart(2, '0');
        pill.innerHTML = `<span>⏱️ ${U().escapeHtml(st.name)} • ${U().toDigits(mm)}:${U().toDigits(ss)}</span><button type="button" onclick="App.Tuition.stopTimer()" style="background:#ef4444;color:#fff;border:none;border-radius:999px;padding:3px 10px;font-size:0.75rem;font-weight:700;cursor:pointer;">শেষ করুন</button>`;
      };
      update();
      tState.timer.interval = setInterval(update, 1000);
      U().haptic(14);
      U().toast(`${st.name}-এর ক্লাস টাইমার শুরু হয়েছে`);
    },

    async stopTimer() {
      if (!tState.timer.active) return;
      clearInterval(tState.timer.interval);
      const mins = Math.max(1, Math.round((Date.now() - tState.timer.startMs) / 60000));
      const sid = tState.timer.studentId;
      tState.timer = { active: false, studentId: null, startMs: 0, interval: null };
      const pill = document.getElementById('tp-live-timer-pill');
      if (pill) pill.remove();

      const log = {
        id: U().uid('tcl'),
        studentId: sid,
        date: U().todayISO(),
        status: 'present',
        durationMin: mins,
        topic: 'লাইভ টাইমার ক্লাস',
        createdAt: new Date().toISOString()
      };
      await DB().put('tuitionClasses', log);
      tState.classes.unshift(log);
      U().haptic(18);
      U().toast(`${U().toDigits(mins)} মিনিটের ক্লাস সেভ হয়েছে!`);
      if (tState.profileId === sid) this.renderProfile(sid);
    },

    /* =====================================================
       ATTENDANCE, PAUSE, PAYMENT & RECEIPT ACTIONS
       ===================================================== */
    async quickAttendance(studentId, status = 'present') {
      const today = U().todayISO();
      const exists = tState.classes.find((c) => c.studentId === studentId && c.date === today);
      if (exists) {
        await DB().delete('tuitionClasses', exists.id);
        tState.classes = tState.classes.filter((c) => c.id !== exists.id);
        U().toast('আজকের হাজিরা বাতিল করা হয়েছে');
      } else {
        const log = { id: U().uid('tcl'), studentId, date: today, status, createdAt: new Date().toISOString() };
        await DB().put('tuitionClasses', log);
        tState.classes.unshift(log);
        U().haptic(12);
        U().toast('আজকের হাজিরা যুক্ত হয়েছে ✓');
      }
      if (tState.profileId) this.renderProfile(tState.profileId);
      else this.renderHome();
    },

    openDayAttendanceModal(studentId, dateISO) {
      const html = `
        <form id="tp-day-att-form">
          <div class="form-group">
            <label class="form-label">তারিখ: ${U().formatDateBn(dateISO)}</label>
            <select id="tp-att-st" class="form-control">
              <option value="present">উপস্থিত (Present)</option>
              <option value="absent">অনুপস্থিত (Absent)</option>
              <option value="leave">ছুটি (Leave)</option>
              <option value="extra">এক্সট্রা ক্লাস</option>
              <option value="makeup">মেকআপ ক্লাস</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">আজ কী পড়ানো হলো (নোট)</label><input type="text" id="tp-att-topic" class="form-control" placeholder="যেমন: অধ্যায় ৩ - ভেক্টর" /></div>
          <div class="form-group"><label class="form-label">হোমওয়ার্ক (ঐচ্ছিক)</label><input type="text" id="tp-att-hw" class="form-control" placeholder="যেমন: অনুশীলনী ৩.১" /></div>
          <button type="submit" class="btn btn-primary btn-block">হাজিরা সেভ করুন</button>
        </form>
      `;
      U().openModal('হাজিরা ও ক্লাস নোট', html);
      document.getElementById('tp-day-att-form').onsubmit = async (e) => {
        e.preventDefault();
        const status = document.getElementById('tp-att-st').value;
        const existing = tState.classes.find((c) => c.studentId === studentId && c.date === dateISO);
        const log = {
          ...(existing || {}),
          id: existing ? existing.id : U().uid('tcl'),
          studentId,
          date: dateISO,
          status,
          topic: document.getElementById('tp-att-topic').value.trim(),
          homework: document.getElementById('tp-att-hw').value.trim(),
          createdAt: existing ? existing.createdAt : new Date().toISOString()
        };
        await DB().put('tuitionClasses', log);
        const idx = tState.classes.findIndex((c) => c.id === log.id);
        if (idx >= 0) tState.classes[idx] = log; else tState.classes.unshift(log);
        U().toast('হাজিরা সেভ হয়েছে');
        if (status === 'absent') {
          const st = tState.students.find((s) => s.id === studentId);
          if (st && st.guardianPhone) {
            const msg = `আসসালামু আলাইকুম। ${st.name} আজ (${U().formatDateBn(dateISO)}) টিউশন ক্লাসে অনুপস্থিত ছিল।`;
            U().openShareBox(msg, st.guardianPhone);
          }
        }
        this.renderProfile(studentId);
      };
    },

    async togglePause(studentId) {
      const st = tState.students.find((s) => s.id === studentId);
      if (!st) return;
      const today = U().todayISO();
      if (st.status === 'paused') {
        st.pausedDays = U().safeNum(st.pausedDays || 0) + daysBetween(st.pausedAt || today, today);
        st.pausedAt = '';
        st.status = 'active';
        U().toast('টিউশন পুনরায় চালু হয়েছে (৩০-দিনের কাউন্টার সচল)');
      } else {
        st.pausedAt = today;
        st.status = 'paused';
        U().toast('টিউশন পজ করা হয়েছে (৩০-দিনের কাউন্টার স্থগিত)');
      }
      await DB().put('tuitionStudents', st);
      this.renderProfile(studentId);
    },

    openPayModal(studentId) {
      const st = tState.students.find((s) => s.id === studentId);
      if (!st) return;
      const m = this.getMetrics(st);
      const wallets = S().getAccountWallets();
      const suggested = m.dueAmount > 0 ? m.dueAmount : U().safeNum(st.monthlyFee);

      const html = `
        <form id="tp-pay-form">
          <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;">
            ${m.dueAmount > 0 ? `<button type="button" class="chip active" onclick="document.getElementById('tp-p-amt').value=${m.dueAmount}">সব বকেয়া (${money(m.dueAmount)})</button>` : ''}
            <button type="button" class="chip" onclick="document.getElementById('tp-p-amt').value=${U().safeNum(st.monthlyFee)}">১ মাস (${money(st.monthlyFee)})</button>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">প্রাপ্ত টাকা (৳)</label><input type="number" id="tp-p-amt" class="form-control" value="${suggested}" required /></div>
            <div class="form-group"><label class="form-label">ছাড় / ডিসকাউন্ট (৳)</label><input type="number" id="tp-p-disc" class="form-control" value="0" /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">পেমেন্ট ধরন</label>
              <select id="tp-p-type" class="form-control"><option value="fee">মাসিক বেতন</option><option value="bonus">বোনাস / উপহার</option></select>
            </div>
            <div class="form-group"><label class="form-label">মাধ্যম</label>
              <select id="tp-p-method" class="form-control"><option>নগদ</option><option>বিকাশ</option><option>নগদ (MFS)</option><option>রকেট</option><option>ব্যাংক</option></select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">TrxID (ঐচ্ছিক)</label><input type="text" id="tp-p-trx" class="form-control" placeholder="যেমন: BKA89..." /></div>
            <div class="form-group"><label class="form-label">ওয়ালেট সিঙ্ক</label>
              <select id="tp-p-wal" class="form-control">${wallets.map((w) => `<option value="${w.id}">${U().escapeHtml(w.name)}</option>`).join('')}</select>
            </div>
          </div>
          <label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:0.85rem;">
            <input type="checkbox" id="tp-p-sync" checked /> মূল আয়-ব্যয় খাতায় অটো যোগ করুন
          </label>
          <button type="submit" class="btn btn-primary btn-block">বেতন সেভ ও রিসিট দেখুন</button>
        </form>
      `;
      U().openModal(`${st.name} — বেতন গ্রহণ`, html);

      document.getElementById('tp-pay-form').onsubmit = async (e) => {
        e.preventDefault();
        const amount = U().safeNum(document.getElementById('tp-p-amt').value);
        const discount = U().safeNum(document.getElementById('tp-p-disc').value);
        const type = document.getElementById('tp-p-type').value;
        const method = document.getElementById('tp-p-method').value;
        const trxId = document.getElementById('tp-p-trx').value.trim();
        const walletId = document.getElementById('tp-p-wal').value;
        const sync = document.getElementById('tp-p-sync').checked;
        if (amount <= 0) return;

        const pay = {
          id: U().uid('tpay'),
          studentId,
          monthKey: U().todayISO().slice(0, 7),
          amount,
          discount,
          type,
          method,
          trxId,
          date: U().todayISO(),
          createdAt: new Date().toISOString()
        };
        await DB().put('tuitionPayments', pay);
        tState.payments.unshift(pay);

        if (sync && walletId && App.Core) {
          const salCat = S().categories.find((c) => c.id === 'cat_inc_salary') || S().categories.find((c) => c.type === 'income');
          await App.Core.saveTransaction({
            id: U().uid('tx'),
            accountId: S().activeAccountId,
            type: 'income',
            amount,
            categoryId: salCat ? salCat.id : 'cat_inc_salary',
            walletId,
            date: pay.date,
            note: `টিউশন ${type === 'bonus' ? 'বোনাস' : 'বেতন'}: ${st.name} (${method}) #টিউশন`,
            tags: ['#টিউশন'],
            createdAt: new Date().toISOString()
          });
          App.UI.refreshAll();
        }
        U().haptic(18);
        this.openReceipt(pay.id);
      };
    },

    openReceipt(payId) {
      const p = tState.payments.find((x) => x.id === payId);
      if (!p) return;
      const st = tState.students.find((s) => s.id === p.studentId) || { name: 'স্টুডেন্ট' };
      const teacher = S().settings.profileName || 'শিক্ষক';
      const slipText = `🧾 *টিউশন মানি রিসিট*\nশিক্ষক: ${teacher}\nশিক্ষার্থী: ${st.name}\nতারিখ: ${U().formatDateBn(p.date)}\nপরিমাণ: ${U().formatMoneyVisible(p.amount)} (${p.method || 'নগদ'})${p.trxId ? '\nTrxID: ' + p.trxId : ''}\nস্ট্যাটাস: PAID ✓\nধন্যবাদ।`;

      const html = `
        <div class="tp-receipt">
          <div style="text-align:center;border-bottom:1px solid #e2e8f0;padding-bottom:8px;margin-bottom:8px;">
            <strong style="font-size:1rem;">ডিজিটাল মানি রিসিট</strong>
            <div style="font-size:0.75rem;color:#64748b;">অর্থলিপি টিউশন প্রো • ${U().escapeHtml(teacher)}</div>
          </div>
          <div style="font-size:0.86rem;line-height:1.7;">
            <div>শিক্ষার্থী: <strong>${U().escapeHtml(st.name)}</strong></div>
            <div>তারিখ: ${U().formatDateBn(p.date)}</div>
            <div>মাধ্যম: ${U().escapeHtml(p.method || 'নগদ')} ${p.trxId ? '(' + U().escapeHtml(p.trxId) + ')' : ''}</div>
            <div style="font-size:1.05rem;margin-top:6px;">মোট পরিশোধ: <strong style="color:#16a34a;">${U().formatMoneyVisible(p.amount)}</strong></div>
          </div>
          <div class="tp-stamp">PAID ✓</div>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px;">
          <button type="button" class="btn btn-secondary" onclick="App.Tuition.open('${st.id || ''}')">বন্ধ করুন</button>
          <button type="button" class="btn btn-primary btn-block" data-msg="${U().escapeHtml(slipText)}" onclick="App.Utils.openShareBox(this.dataset.msg, '${U().escapeHtml(st.guardianPhone || st.phone || '')}')">WhatsApp-এ রিসিট পাঠান</button>
        </div>
      `;
      U().openModal('মানি রিসিট', html);
    },

    sendReminder(studentId) {
      const st = tState.students.find((s) => s.id === studentId);
      if (!st) return;
      const m = this.getMetrics(st);
      const msg = m.dueAmount > 0
        ? `আসসালামু আলাইকুম। ${st.name}-এর টিউশন বেতন বাবদ ${m.dueMonths > 0 ? U().toDigits(m.dueMonths) + ' মাসের ' : ''}${U().formatMoneyVisible(m.dueAmount)} বকেয়া আছে। সুবিধামতো পরিশোধ করলে কৃতজ্ঞ থাকবো।`
        : `আসসালামু আলাইকুম। ${st.name}-এর বর্তমান টিউশন বেতন সম্পূর্ণ পরিশোধিত আছে। ধন্যবাদ।`;
      U().openShareBox(msg, st.guardianPhone || st.phone || '');
    },

    /* =====================================================
       STUDENT FORM (WITH SCHEDULE CLASH DETECTOR)
       ===================================================== */
    openStudentForm(studentId = null) {
      const ex = studentId ? tState.students.find((s) => s.id === studentId) : null;
      const html = `
        <form id="tp-st-form">
          <div class="form-row">
            <div class="form-group"><label class="form-label">শিক্ষার্থীর নাম *</label><input type="text" id="ts-name" class="form-control" required value="${ex ? U().escapeHtml(ex.name) : ''}" /></div>
            <div class="form-group"><label class="form-label">বেতন (৳) *</label><input type="number" id="ts-fee" class="form-control" required value="${ex ? ex.monthlyFee : ''}" /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">ক্যাটাগরি</label>
              <select id="ts-cat" class="form-control">
                <option value="private" ${!ex || ex.category === 'private' ? 'selected' : ''}>হোম টিউশন</option>
                <option value="batch" ${ex && ex.category === 'batch' ? 'selected' : ''}>ব্যাচ স্টুডেন্ট</option>
              </select>
            </div>
            <div class="form-group"><label class="form-label">বিলিং সিস্টেম</label>
              <select id="ts-bill" class="form-control">
                <option value="rolling30" ${!ex || ex.billingType === 'rolling30' ? 'selected' : ''}>প্রতি ৩০ দিনে ১ মাস</option>
                <option value="class_cycle" ${ex && ex.billingType === 'class_cycle' ? 'selected' : ''}>নির্দিষ্ট ক্লাসে ১ মাস</option>
                <option value="per_class" ${ex && ex.billingType === 'per_class' ? 'selected' : ''}>ক্লাস ভিত্তিক</option>
                <option value="contract" ${ex && ex.billingType === 'contract' ? 'selected' : ''}>প্যাকেজ / কন্ট্রাক্ট</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">ভর্তির তারিখ</label><input type="date" id="ts-join" class="form-control" value="${ex ? ex.joinDate : U().todayISO()}" /></div>
            <div class="form-group"><label class="form-label">মাসে ক্লাস (ক্লাস সাইকেলে)</label><input type="number" id="ts-target" class="form-control" value="${ex ? (ex.targetClasses || 12) : 12}" /></div>
          </div>
          <div class="form-group">
            <label class="form-label">পড়ানোর বার নির্বাচন করুন</label>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              ${DAYS_BN.map((d, i) => `<label style="font-size:0.78rem;padding:4px 8px;border:1px solid var(--border);border-radius:8px;cursor:pointer;"><input type="checkbox" class="ts-dow" value="${i}" ${ex && ex.daysOfWeek.includes(i) ? 'checked' : ''} /> ${d}</label>`).join('')}
            </div>
          </div>
          <details style="margin-bottom:12px;border:1px solid var(--border);border-radius:12px;padding:8px;">
            <summary style="cursor:pointer;font-weight:700;font-size:0.84rem;">আরও তথ্য (ঐচ্ছিক: ব্যাচ, ফোন, সময়, ম্যাপ, চুক্তি)</summary>
            <div class="form-row" style="margin-top:8px;">
              <div class="form-group"><label class="form-label">ব্যাচ / শ্রেণি</label><input type="text" id="ts-batch" class="form-control" value="${ex ? U().escapeHtml(ex.batchName || '') : ''}" /></div>
              <div class="form-group"><label class="form-label">ক্লাসের সময়</label><input type="time" id="ts-time" class="form-control" value="${ex ? U().escapeHtml(ex.classTime || '') : ''}" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">অভিভাবকের ফোন</label><input type="tel" id="ts-gphone" class="form-control" value="${ex ? U().escapeHtml(ex.guardianPhone || ex.phone || '') : ''}" /></div>
              <div class="form-group"><label class="form-label">বোর্ড পরীক্ষার তারিখ</label><input type="date" id="ts-exam" class="form-control" value="${ex ? U().escapeHtml(ex.boardExamDate || '') : ''}" /></div>
            </div>
            <div class="form-group"><label class="form-label">রোল নম্বর ও ম্যাপ লিংক</label>
              <div class="form-row">
                <input type="text" id="ts-roll" class="form-control" placeholder="রোল (যেমন: 101)" value="${ex ? U().escapeHtml(ex.rollNo || '') : ''}" />
                <input type="url" id="ts-map" class="form-control" placeholder="Google Maps লিংক" value="${ex ? U().escapeHtml(ex.mapLink || '') : ''}" />
              </div>
            </div>
            <div class="form-group"><label class="form-label">চুক্তির শর্ত (Agreement)</label><input type="text" id="ts-agree" class="form-control" value="${ex ? U().escapeHtml(ex.agreement || '') : ''}" /></div>
          </details>
          <div style="display:flex;gap:8px;">
            ${ex ? `<button type="button" class="btn btn-danger btn-sm" onclick="App.Tuition.deleteStudent('${ex.id}')">মুছুন</button>` : ''}
            <button type="submit" class="btn btn-primary btn-block">${ex ? 'আপডেট করুন' : 'সেভ করুন'}</button>
          </div>
        </form>
      `;
      U().openModal(ex ? 'শিক্ষার্থী এডিট' : 'নতুন শিক্ষার্থী / টিউশন', html);

      document.getElementById('tp-st-form').onsubmit = async (e) => {
        e.preventDefault();
        const days = Array.from(document.querySelectorAll('.ts-dow:checked')).map((el) => Number(el.value));
        const time = document.getElementById('ts-time').value;

        if (time && days.length) {
          const clash = tState.students.find((s) => s.id !== (ex && ex.id) && s.status === 'active' && s.classTime === time && s.daysOfWeek.some((d) => days.includes(d)));
          if (clash) U().toast(`সতর্কতা: একই সময়ে "${clash.name}"-এর ক্লাস আছে!`);
        }

        const item = {
          ...(ex || {}),
          id: ex ? ex.id : U().uid('tst'),
          name: document.getElementById('ts-name').value.trim(),
          monthlyFee: U().safeNum(document.getElementById('ts-fee').value),
          category: document.getElementById('ts-cat').value,
          billingType: document.getElementById('ts-bill').value,
          joinDate: document.getElementById('ts-join').value || U().todayISO(),
          targetClasses: Math.max(1, parseInt(document.getElementById('ts-target').value, 10) || 12),
          daysOfWeek: days,
          batchName: document.getElementById('ts-batch').value.trim(),
          classTime: time,
          guardianPhone: document.getElementById('ts-gphone').value.trim(),
          phone: document.getElementById('ts-gphone').value.trim(),
          boardExamDate: document.getElementById('ts-exam').value,
          rollNo: document.getElementById('ts-roll').value.trim(),
          mapLink: document.getElementById('ts-map').value.trim(),
          agreement: document.getElementById('ts-agree').value.trim(),
          status: ex ? ex.status : 'active',
          active: ex ? ex.status !== 'left' : true,
          createdAt: ex ? ex.createdAt : new Date().toISOString()
        };
        await DB().put('tuitionStudents', item);
        U().haptic(14);
        U().toast('শিক্ষার্থী সেভ হয়েছে');
        this.open();
      };
    },

    /* =====================================================
       PRO MENU (BATCH BULK ATTENDANCE, DEMO, HOLIDAYS, MERIT, CSV)
       ===================================================== */
    openProMenu() {
      const demos = tState.extras.filter((e) => e.type === 'demo');
      const html = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
          <button type="button" class="btn btn-primary btn-sm" style="grid-column:span 2;" onclick="App.Tuition.openBatchAttendanceModal()">✅ ব্যাচ-ভিত্তিক ১-ক্লিক বাল্ক হাজিরা</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.openDemoTracker()">📋 ডেমো ক্লাস (${U().toDigits(demos.length)})</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.addExtraItem('holiday', '', 'ছুটির দিন')">🎉 ছুটি যোগ</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.addExtraItem('overhead', '', 'রুম ভাড়া / খরচ')">🏠 রুম ও খরচ</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.openBulkNotice()">📢 বাল্ক নোটিশ</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Tuition.openMeritList()">🏆 ব্যাচ মেধাতালিকা</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="App.Tuition.exportCSV()">📥 Excel/CSV ডাউনলোড</button>
        </div>
        <button type="button" class="btn btn-secondary btn-block" onclick="App.Tuition.open()">‹ মূল স্ক্রিনে ফিরুন</button>
      `;
      U().openModal('টিউশন প্রো মেনু', html);
    },

    openDemoTracker() {
      const demos = tState.extras.filter((e) => e.type === 'demo');
      const html = `
        <button type="button" class="btn btn-primary btn-sm btn-block" style="margin-bottom:10px;" onclick="App.Tuition.addExtraItem('demo', '', 'ডেমো স্টুডেন্টের নাম')">+ নতুন ডেমো ক্লাস / ইনকোয়ারি</button>
        ${demos.map((d) => `
          <div class="tx-item" style="padding:9px 10px;">
            <div class="tx-info"><div class="tx-title">${U().escapeHtml(d.title)}</div><div class="tx-meta">${U().formatDateBn(d.date)} • সম্ভাব্য বেতন: ${money(d.amount || 0)}</div></div>
            <button type="button" class="btn btn-primary btn-sm" style="min-height:28px;" onclick="App.Tuition.convertDemo('${d.id}')">কনফার্ম</button>
          </div>
        `).join('') || '<div class="empty-state"><div class="empty-state-text">কোনো ডেমো ক্লাস নেই।</div></div>'}
      `;
      U().openModal('ডেমো ক্লাস ও ইনকোয়ারি', html);
    },

    async convertDemo(demoId) {
      const d = tState.extras.find((e) => e.id === demoId);
      if (!d) return;
      await DB().put('tuitionStudents', {
        id: U().uid('tst'), name: d.title, monthlyFee: U().safeNum(d.amount),
        category: 'private', billingType: 'rolling30', joinDate: U().todayISO(),
        status: 'active', active: true, daysOfWeek: [], createdAt: new Date().toISOString()
      });
      await DB().delete('tuitionExtras', demoId);
      U().toast(`${d.title} সক্রিয় শিক্ষার্থী হিসেবে যুক্ত হয়েছে!`);
      this.open();
    },

    openBulkNotice() {
      const html = `
        <textarea id="tp-notice-txt" class="form-control" style="min-height:110px;margin-bottom:10px;" placeholder="যেমন: আগামীকাল বৃষ্টির কারণে বিকেল ৪টার ব্যাচ বন্ধ থাকবে।"></textarea>
        <button type="button" class="btn btn-primary btn-block" onclick="App.Utils.openShareBox('📢 *টিউশন নোটিশ*\\n' + document.getElementById('tp-notice-txt').value, '')">WhatsApp গ্রুপে শেয়ার করুন</button>
      `;
      U().openModal('বাল্ক নোটিশ জেনারেটর', html);
    },

    openMeritList() {
      const exams = tState.extras.filter((e) => e.type === 'exam');
      const ranked = exams.map((ex) => {
        const st = tState.students.find((s) => s.id === ex.studentId);
        return { name: st ? st.name : 'স্টুডেন্ট', title: ex.title, obtained: U().safeNum(ex.obtained), total: U().safeNum(ex.total) };
      }).sort((a, b) => b.obtained - a.obtained);
      const text = '🏆 *মেধাতালিকা (Merit List)*\n' + ranked.map((r, i) => `${U().toDigits(i + 1)}. ${r.name} — ${U().toDigits(r.obtained)}/${U().toDigits(r.total)} (${r.title})`).join('\n');
      U().openModal('অটো মেধাতালিকা', `
        ${ranked.map((r, i) => `<div class="tx-item" style="padding:8px 10px;"><div class="tx-info"><div class="tx-title">${U().toDigits(i + 1)}. ${U().escapeHtml(r.name)}</div><div class="tx-meta">${U().escapeHtml(r.title)}</div></div><span class="badge badge-primary">${U().toDigits(r.obtained)}/${U().toDigits(r.total)}</span></div>`).join('') || '<div class="empty-state"><div class="empty-state-text">এখনো কোনো পরীক্ষার নম্বর নেই।</div></div>'}
        ${ranked.length ? `<button type="button" class="btn btn-primary btn-block" style="margin-top:10px;" data-msg="${U().escapeHtml(text)}" onclick="App.Utils.openShareBox(this.dataset.msg, '')">মেধাতালিকা শেয়ার করুন</button>` : ''}
      `);
    },

    exportCSV() {
      const rows = [['Name', 'Category', 'Billing', 'MonthlyFee', 'TotalPaid', 'DueAmount', 'Status']];
      tState.students.forEach((st) => {
        const m = this.getMetrics(st);
        rows.push([st.name, st.category, st.billingType, st.monthlyFee, m.totalPaid, m.dueAmount, st.status]);
      });
      const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
      U().downloadFile(`OrthoLipi_Tuition_${U().todayISO()}.csv`, '\uFEFF' + csv, 'text/csv;charset=utf-8;');
      U().toast('টিউশন CSV ফাইল ডাউনলোড হয়েছে');
    },

    /* =====================================================
       SMALL UTILITY MODALS & CRUD
       ===================================================== */
    setCalMonth(v) { if (v) { tState.calMonth = v; this.renderProfile(tState.profileId); } },

    addExtraItem(type, studentId, label) {
      const needsAmount = ['transport', 'media', 'proxy', 'overhead', 'material_fee', 'demo'].includes(type);
      U().openModal(label, `
        <form id="tp-ex-form">
          <div class="form-group"><label class="form-label">বিবরণ / নাম</label><input type="text" id="tex-title" class="form-control" required /></div>
          ${needsAmount ? '<div class="form-group"><label class="form-label">টাকা (৳)</label><input type="number" id="tex-amt" class="form-control" value="0" /></div>' : ''}
          <div class="form-group"><label class="form-label">তারিখ</label><input type="date" id="tex-date" class="form-control" value="${U().todayISO()}" /></div>
          <button type="submit" class="btn btn-primary btn-block">সেভ করুন</button>
        </form>
      `);
      document.getElementById('tp-ex-form').onsubmit = async (e) => {
        e.preventDefault();
        const item = {
          id: U().uid('tex'), type, studentId,
          title: document.getElementById('tex-title').value.trim(),
          amount: needsAmount ? U().safeNum(document.getElementById('tex-amt').value) : 0,
          date: document.getElementById('tex-date').value || U().todayISO(),
          done: false
        };
        await DB().put('tuitionExtras', item);
        tState.extras.unshift(item);
        U().toast('সেভ হয়েছে');
        if (studentId) this.renderProfile(studentId);
        else this.openProMenu();
      };
    },

    addExamModal(studentId) {
      U().openModal('পরীক্ষার নম্বর যোগ', `
        <form id="tp-exam-form">
          <div class="form-group"><label class="form-label">পরীক্ষার নাম / অধ্যায়</label><input type="text" id="tx-t" class="form-control" required placeholder="যেমন: মডেল টেস্ট ১" /></div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">প্রাপ্ত নম্বর</label><input type="number" id="tx-o" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">মোট নম্বর</label><input type="number" id="tx-m" class="form-control" value="100" required /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">নম্বর সেভ করুন</button>
        </form>
      `);
      document.getElementById('tp-exam-form').onsubmit = async (e) => {
        e.preventDefault();
        const item = { id: U().uid('tex'), type: 'exam', studentId, title: document.getElementById('tx-t').value.trim(), obtained: U().safeNum(document.getElementById('tx-o').value), total: U().safeNum(document.getElementById('tx-m').value), date: U().todayISO() };
        await DB().put('tuitionExtras', item);
        tState.extras.unshift(item);
        this.renderProfile(studentId);
      };
    },

    editWeakTopics(studentId) {
      const st = tState.students.find((s) => s.id === studentId);
      if (!st) return;
      U().openModal('দুর্বল অধ্যায় (কমা দিয়ে লিখুন)', `
        <form id="tp-weak-form">
          <input type="text" id="tw-inp" class="form-control" style="margin-bottom:10px;" value="${U().escapeHtml(st.weakTopics || '')}" placeholder="যেমন: ভেক্টর, ত্রিকোণমিতি, ক্যালকুলাস" />
          <button type="submit" class="btn btn-primary btn-block">সেভ করুন</button>
        </form>
      `);
      document.getElementById('tp-weak-form').onsubmit = async (e) => {
        e.preventDefault();
        st.weakTopics = document.getElementById('tw-inp').value.trim();
        await DB().put('tuitionStudents', st);
        this.renderProfile(studentId);
      };
    },

    shareProgressCard(studentId) {
      const st = tState.students.find((s) => s.id === studentId);
      if (!st) return;
      const m = this.getMetrics(st);
      const exams = tState.extras.filter((e) => e.type === 'exam' && e.studentId === studentId);
      const msg = `📊 *মাসিক প্রগ্রেস রিপোর্ট*\nশিক্ষার্থী: ${st.name}\nমোট উপস্থিতি: ${U().toDigits(m.totalClasses)} ক্লাস\nপরীক্ষা দিয়েছে: ${U().toDigits(exams.length)}টি\nদুর্বল অধ্যায়: ${st.weakTopics || 'নেই'}\n— ${S().settings.profileName || 'শিক্ষক'}`;
      U().openShareBox(msg, st.guardianPhone || st.phone || '');
    },

    shareAdmissionSlip(studentId) {
      const st = tState.students.find((s) => s.id === studentId);
      if (!st) return;
      const msg = `🎓 *অ্যাডমিশন স্লিপ*\nনাম: ${st.name}\nরোল: ${st.rollNo || 'N/A'}\nব্যাচ/শ্রেণি: ${st.batchName || 'হোম টিউশন'}\nভর্তির তারিখ: ${U().formatDateBn(st.joinDate)}\nমাসিক ফি: ${U().formatMoneyVisible(st.monthlyFee)}`;
      U().openShareBox(msg, st.guardianPhone || st.phone || '');
    },

    async toggleSyllabus(id) {
      const item = tState.extras.find((e) => e.id === id);
      if (!item) return;
      item.done = !item.done;
      await DB().put('tuitionExtras', item);
      this.renderProfile(tState.profileId);
    },

    async deleteExtra(id) {
      await DB().delete('tuitionExtras', id);
      tState.extras = tState.extras.filter((e) => e.id !== id);
      if (tState.profileId) this.renderProfile(tState.profileId);
    },

    async deleteClassLog(id) {
      await DB().delete('tuitionClasses', id);
      tState.classes = tState.classes.filter((c) => c.id !== id);
      this.renderProfile(tState.profileId);
    },

    async deletePayment(id) {
      await DB().delete('tuitionPayments', id);
      tState.payments = tState.payments.filter((p) => p.id !== id);
      this.renderProfile(tState.profileId);
    },

    async deleteStudent(id) {
      const ok = await U().confirm('শিক্ষার্থী মুছবেন?', 'এই শিক্ষার্থীর সব রেকর্ড মুছে যাবে।');
      if (!ok) return;
      await DB().delete('tuitionStudents', id);
      this.open();
    }
  };

  App.StudentHub.installHooks();
})();