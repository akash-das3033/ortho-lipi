/* =========================================================
   অর্থলিপি v2.9 Final — মেস ম্যানেজার প্রো এক্সটেনশন (MessPro)
   • Daily Cash-Memo PNG • Member Statement PNG • Monthly Sheet PNG
   • Manager Cashbook • Expense Breakdown & Prev Month Compare
   • Member Exit Clearance (Security Deposit Adjust)
   • Gas/Rice Stock Tracker • Shared Assets • Loans & Fines
   • Mess-Only Backup & Manager Handover (.json)
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const DB = () => App.DB;
  const M = () => App.Mess;
  const ST = () => M()._getState();
  const H = () => M()._helpers;

  const FONT = '"Hind Siliguri", "Noto Sans Bengali", sans-serif';

  function getThemeColors() {
    const cs = getComputedStyle(document.documentElement);
    return {
      c1: cs.getPropertyValue('--primary').trim() || '#059669',
      c2: cs.getPropertyValue('--primary-dark').trim() || '#047857'
    };
  }

  function wrapLines(ctx, text, maxW, maxLines = 3) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    if (!words.length) return [''];
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = cur + ' ' + words[i];
      if (ctx.measureText(test).width <= maxW) {
        cur = test;
      } else {
        lines.push(cur);
        cur = words[i];
        if (lines.length >= maxLines - 1) break;
      }
    }
    lines.push(cur);
    return lines.slice(0, maxLines);
  }

  function daysSince(isoDate) {
    if (!isoDate) return 0;
    const a = new Date(String(isoDate).slice(0, 10) + 'T00:00:00');
    const b = new Date(U().todayISO() + 'T00:00:00');
    return Math.max(0, Math.floor((b - a) / 86400000));
  }

  function daysBetween(isoA, isoB) {
    if (!isoA || !isoB) return 0;
    const a = new Date(String(isoA).slice(0, 10) + 'T00:00:00');
    const b = new Date(String(isoB).slice(0, 10) + 'T00:00:00');
    return Math.max(0, Math.floor((b - a) / 86400000));
  }

  function showPngPreviewModal(title, canvas, filename, backAction) {
    const dataUrl = canvas.toDataURL('image/png');
    U().openModal(title, `
      <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="${backAction}">‹ ফিরুন</button>
      <img src="${dataUrl}" alt="${U().escapeHtml(title)}" style="width:100%;border-radius:14px;border:1px solid var(--border);margin-bottom:12px;" />
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button type="button" id="mp-png-dl" class="btn btn-primary btn-sm">ছবি সেভ (PNG)</button>
        <button type="button" id="mp-png-sh" class="btn btn-secondary btn-sm">শেয়ার করুন</button>
      </div>
    `);

    const dlBtn = document.getElementById('mp-png-dl');
    const shBtn = document.getElementById('mp-png-sh');
    if (dlBtn) {
      dlBtn.onclick = () => canvas.toBlob((blob) => {
        if (blob) { U().downloadFile(filename, blob, 'image/png'); U().toast('ছবি সেভ হয়েছে'); }
      }, 'image/png');
    }
    if (shBtn) {
      shBtn.onclick = () => canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ title, files: [file] }); return; } catch (_) {}
        }
        U().downloadFile(filename, blob, 'image/png');
        U().toast('ছবি সেভ হয়েছে—গ্যালারি থেকে গ্রুপে শেয়ার করুন');
      }, 'image/png');
    }
  }

  App.MessPro = {
    /* =======================================================
       1. PRO TOOLS MASTER MENU (⋮)
       ======================================================= */
    openProToolsMenu() {
      const st = ST();
      const isEn = Boolean(App.State && App.State.settings && App.State.settings.appLang === 'en');
      const ML = (bn, en) => (isEn ? en : bn);
      const wj = st.extras.waterJars[st.monthKey] || { count: 0, pricePerJar: 40 };
      const stockCnt = (st.extras.stocks || []).length;
      const assetCnt = (st.extras.assets || []).length;
      const lfCnt = (st.extras.loansFines || []).filter((x) => (x.monthKey || String(x.date || '').slice(0, 7)) === st.monthKey).length;
      const ico = (path) => `<svg class="ui-svg ui-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
      const IC_SET = {
        cash: ico('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>'),
        chart: ico('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>'),
        swap: ico('<polyline points="17 1 21 5 17 9"/><line x1="3" y1="5" x2="21" y2="5"/><polyline points="7 23 3 19 7 15"/><line x1="21" y1="19" x2="3" y2="19"/>'),
        sheet: ico('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>'),
        audit: ico('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
        globe: ico('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
        qr: ico('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/>'),
        sync: ico('<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>'),
        box: ico('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>'),
        drop: ico('<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>'),
        bolt: ico('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'),
        scale: ico('<path d="M12 3v18"/><path d="M5 7h14"/><path d="m3 14 3-7 3 7a3 3 0 0 1-6 0z"/><path d="m15 14 3-7 3 7a3 3 0 0 1-6 0z"/>'),
        cal: ico('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>'),
        phone: ico('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>'),
        home: ico('<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>'),
        save: ico('<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/>')
      };

      const tile = (icon, title, sub, tone, onclick) => `
        <button type="button" class="v359-pro-tile" onclick="${onclick}">
          <span class="v359-pt-ico tone-${tone}">${icon}</span>
          <span class="v359-pt-txt"><strong>${title}</strong><small>${sub}</small></span>
        </button>
      `;

      U().openModal(ML('মেস প্রো কমান্ড হাব', 'Mess Pro Command Hub'), `
        <div class="v359-pro-hub no-translate">
          <div class="v359-ph-sec">${ML('হিসাব ও অ্যানালিটিক্স', 'Accounting & Analytics')}</div>
          <div class="v359-pro-grid">
            ${tile(IC_SET.swap, ML('স্মার্ট নিষ্পত্তি', 'Auto Settle'), ML('কে কাকে দেবে', 'Min transfers'), 'emerald', 'App.Mess.openSettlementOptimizer()')}
            ${tile(IC_SET.chart, ML('রেট সিমুলেটর', 'Rate Simulator'), ML('সেফ বাজার লিমিট', 'Safe bazar cap'), 'violet', 'App.MessPro.openMealRateSimulator()')}
            ${tile(IC_SET.sheet, ML('A4 PDF অডিট', 'A4 PDF Audit'), ML('স্বাক্ষরসহ রিপোর্ট', 'Signed printable'), 'rose', 'App.MessPro.exportMessPdfStatement()')}
            ${tile(IC_SET.cash, ML('ক্যাশবুক', 'Cashbook'), ML('টাকার প্রবাহ', 'Cash ledger'), 'blue', 'App.MessPro.openCashbook()')}
            ${tile(IC_SET.chart, ML('খরচ গ্রাফ', 'Analytics'), ML('মাসিক তুলনা', 'Trends & split'), 'violet', 'App.MessPro.openExpenseAnalytics()')}
            ${tile(IC_SET.audit, ML('অটো অডিট', 'Auto Audit'), ML('ব্যালেন্স চেক', 'Zero mismatch'), 'teal', 'App.Mess.openAutoAudit()')}
            ${tile(IC_SET.sheet, ML('মাসিক শিট', 'Month Sheet'), ML('PNG টেবিল', 'Full PNG report'), 'indigo', 'App.MessPro.openMonthlyExpenseSheetCard()')}
            ${tile(IC_SET.sheet, ML('হ্যান্ডওভার', 'Handover'), ML('ম্যানেজার রিপোর্ট', 'Manager switch'), 'amber', 'App.Mess.shareHandoverReport()')}
          </div>

          <div class="v359-ph-sec">${ML('লাইভ পোর্টাল ও ক্রস-অ্যাপ সিঙ্ক', 'Live Portal & Connected Sync')}</div>
          <div class="v359-pro-grid">
            ${tile(IC_SET.globe, ML('ওয়েব পোর্টাল', 'Web Portal'), ML('শেয়ারযোগ্য HTML', 'Read-only view'), 'sky', 'if(App.V35&&App.V35.exportMessPortal){App.V35.exportMessPortal();}else{App.Mess.shareFullWhatsAppReport();}')}
            ${tile(IC_SET.qr, ML('QR রিসিট', 'QR Receipt'), ML('ভেরিফায়েড স্লিপ', 'Verify & share'), 'violet', 'if(App.V35&&App.V35.openQrReceipt){App.V35.openQrReceipt();}')}
            ${tile(IC_SET.sync, ML('লাইভ রুম', 'Live Sync'), ML('৬-অক্ষর কোড', 'Group sync'), 'emerald', 'if(App.CollabExport&&App.CollabExport.openLiveSyncHubModal){App.CollabExport.openLiveSyncHubModal();}')}
            ${tile(IC_SET.save, ML('মেস ব্যাকআপ', 'Mess Backup'), ML('শুধু মেস .json', 'Export/Import'), 'blue', 'App.MessPro.openMessBackupModal()')}
          </div>

          <div class="v359-ph-sec">${ML('স্টক, ইউটিলিটি ও ম্যানেজমেন্ট', 'Stock, Utilities & Operations')}</div>
          <div class="v359-pro-grid">
            ${tile(IC_SET.box, ML('বাজার চেকলিস্ট', 'Shop Checklist'), ML('১-ট্যাপে বাজারে যোগ', '1-tap to bazar'), 'emerald', 'App.MessPro.openShoppingChecklistModal()')}
            ${tile(IC_SET.bolt, ML('দর ও মূল্যবৃদ্ধি', 'Price Radar'), ML('বাজারের দাম ট্র্যাক', 'Inflation alert'), 'rose', 'App.MessPro.openPriceInflationRadar()')}
            ${tile(IC_SET.box, `${ML('গ্যাস/চাল স্টক', 'Stock')} (${U().toDigits(stockCnt)})`, ML('মজুদ ট্র্যাকার', 'Inventory'), 'amber', 'App.MessPro.openStocksModal()')}
            ${tile(IC_SET.drop, `${ML('পানির জার', 'Water Jar')} (${U().toDigits(wj.count)})`, ML('দৈনিক কাউন্টার', 'Jar tracker'), 'cyan', 'App.Mess.openWaterJar()')}
            ${tile(IC_SET.bolt, ML('সাব-মিটার', 'Sub-Meter'), ML('বিদ্যুৎ ইউনিট', 'Unit split'), 'amber', 'App.Mess.openSubMeter()')}
            ${tile(IC_SET.scale, `${ML('লোন/জরিমানা', 'Loan/Fine')} (${U().toDigits(lfCnt)})`, ML('সদস্য হিসাব', 'Extra ledger'), 'rose', 'App.MessPro.openLoansFinesModal()')}
            ${tile(IC_SET.home, `${ML('যৌথ সম্পদ', 'Assets')} (${U().toDigits(assetCnt)})`, ML('ফ্রিজ/আসবাব', 'Shared items'), 'indigo', 'App.MessPro.openAssetsModal()')}
            ${tile(IC_SET.cal, ML('বুয়ার হাজিরা', 'Maid Log'), ML('অনুপস্থিতি লগ', 'Absence log'), 'teal', 'App.Mess.openMaidLog()')}
            ${tile(IC_SET.phone, ML('জরুরি নম্বর', 'Contacts'), ML('বাড়িওয়ালা/গ্যাস', 'Quick dial'), 'emerald', 'App.Mess.openContacts()')}
            ${tile(IC_SET.home, ML('টু-লেট পোস্ট', 'To-Let Post'), ML('সিট ভাড়া বিজ্ঞাপন', 'Share post'), 'pink', 'App.Mess.openToLetGenerator()')}
          </div>

          <button type="button" class="btn btn-secondary btn-block" onclick="App.Mess.open()">‹ ${ML('মেস ড্যাশবোর্ডে ফিরুন', 'Back to Mess Dashboard')}</button>
        </div>
      `);
    },

    /* =======================================================
       2. DAILY BAZAR / EXPENSE CASH-MEMO PNG CARD
       ======================================================= */
    openBazarMemoCard(bazarId) {
      const st = ST();
      const b = st.bazar.find((x) => x.id === bazarId);
      if (!b) return;
      const calc = M().calculateMonth(b.monthKey || st.monthKey);
      const th = getThemeColors();
      const items = (Array.isArray(b.items) && b.items.length)
        ? b.items
        : [{ name: H().expTypeLabel(b.expenseType || 'meal'), qty: '', price: b.amount }];
      const fare = H().round2(b.fare || 0);

      const W = 740;
      const rowH = 44;
      const extraRows = (fare > 0 ? 1 : 0) + (b.note ? 1 : 0);
      const canvasH = Math.max(540, 360 + (items.length + extraRows) * rowH + 140);
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = canvasH;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, W, canvasH);

      /* Top Header */
      const grad = ctx.createLinearGradient(0, 0, W, 165);
      grad.addColorStop(0, th.c1); grad.addColorStop(1, th.c2);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, 165);

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 32px ${FONT}`;
      ctx.fillText(`${st.config.messName || 'আমার মেস'} — ক্যাশ মেমো`, 36, 58);

      ctx.font = `600 20px ${FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillText(`তারিখ: ${U().formatDateBn(b.date)}  •  ধরন: ${H().expTypeLabel(b.expenseType || 'meal')}`, 36, 100);
      ctx.fillText(`বাজারকারী: ${b.buyerName || 'ম্যানেজার'}${b.isCredit ? (b.creditPaid ? '  •  বাকি শোধ ✓' : '  •  দোকান বাকি') : ''}`, 36, 134);

      /* Memo Table Card */
      const tblY = 190;
      const tblH = 56 + items.length * rowH + (fare > 0 ? rowH : 0) + 74;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(28, tblY, W - 56, tblH);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
      ctx.strokeRect(28, tblY, W - 56, tblH);

      /* Table Header */
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(30, tblY + 2, W - 60, 48);
      ctx.fillStyle = '#334155';
      ctx.font = `700 18px ${FONT}`;
      ctx.fillText('নং', 46, tblY + 32);
      ctx.fillText('আইটেমের বিবরণ', 96, tblY + 32);
      ctx.fillText('পরিমাণ', 430, tblY + 32);
      ctx.textAlign = 'right';
      ctx.fillText('দাম (৳)', W - 46, tblY + 32);
      ctx.textAlign = 'left';

      let y = tblY + 52;
      items.forEach((it, idx) => {
        if (idx % 2 === 1) { ctx.fillStyle = '#f8fafc'; ctx.fillRect(30, y, W - 60, rowH); }
        ctx.fillStyle = '#0f172a';
        ctx.font = `600 18px ${FONT}`;
        ctx.fillText(`${U().toDigits(idx + 1)}.`, 46, y + 29);
        const nm = String(it.name || '').trim() || 'বিবিধ খরচ';
        ctx.fillText(nm.slice(0, 26), 96, y + 29);
        ctx.fillStyle = '#475569';
        ctx.fillText(String(it.qty || '—').slice(0, 12), 430, y + 29);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#0f172a';
        ctx.font = `700 18px ${FONT}`;
        ctx.fillText(U().formatMoneyVisible(it.price), W - 46, y + 29);
        ctx.textAlign = 'left';
        y += rowH;
      });

      if (fare > 0) {
        ctx.fillStyle = '#eff6ff';
        ctx.fillRect(30, y, W - 60, rowH);
        ctx.fillStyle = '#1d4ed8';
        ctx.font = `600 18px ${FONT}`;
        ctx.fillText(`যাতায়াত / ভাড়া (${b.fareType === 'common' ? 'কমন খরচ' : 'মিল বাজার'})`, 96, y + 29);
        ctx.textAlign = 'right';
        ctx.font = `700 18px ${FONT}`;
        ctx.fillText(U().formatMoneyVisible(fare), W - 46, y + 29);
        ctx.textAlign = 'left';
        y += rowH;
      }

      /* Total Bar */
      ctx.strokeStyle = '#cbd5e1';
      ctx.beginPath(); ctx.moveTo(30, y + 4); ctx.lineTo(W - 30, y + 4); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 22px ${FONT}`;
      ctx.fillText('সর্বমোট খরচ', 46, y + 44);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#dc2626';
      ctx.font = `700 26px ${FONT}`;
      ctx.fillText(U().formatMoneyVisible(b.amount), W - 46, y + 44);
      ctx.textAlign = 'left';

      let footY = tblY + tblH + 34;
      if (b.note) {
        ctx.fillStyle = '#475569';
        ctx.font = `600 17px ${FONT}`;
        ctx.fillText(`নোট: ${String(b.note).slice(0, 58)}`, 36, footY);
        footY += 32;
      }

      ctx.fillStyle = '#0f172a';
      ctx.font = `600 18px ${FONT}`;
      ctx.fillText(`বর্তমান মেস ক্যাশ: ${U().formatMoneyVisible(calc.cashInHand)}`, 36, footY);

      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.font = `600 16px ${FONT}`;
      ctx.fillText(`অর্থলিপি v2.9 • ডিজিটাল মেস ক্যাশ-মেমো`, W / 2, canvasH - 26);

      showPngPreviewModal('দৈনিক খরচের ক্যাশ-মেমো (PNG)', canvas, `MessMemo_${b.date}.png`, "App.Mess.open('bazar')");
    },

    /* =======================================================
       3. INDIVIDUAL MEMBER STATEMENT PNG CARD
       ======================================================= */
    openMemberStatementCard(memberId) {
      const st = ST();
      const calc = M().calculateMonth(st.monthKey);
      const ms = calc.memberStats.find((x) => x.member.id === memberId);
      if (!ms) return;
      const deps = calc.monthDeposits.filter((d) => d.memberId === memberId);
      const th = getThemeColors();

      const breakdown = [];
      if (!calc.equalMode) {
        breakdown.push(['মোট মিল ও মিল খরচ', `${H().fmtMeal(ms.meals)} × ${U().formatMoneyVisible(calc.mealRate)}`, U().formatMoneyVisible(ms.mealCost)]);
      }
      if (ms.commonShare > 0) breakdown.push(['অন্যান্য / কমন খরচ', 'সবার সমান ভাগ', U().formatMoneyVisible(ms.commonShare)]);
      if (ms.specificShare > 0) breakdown.push(['নির্দিষ্ট / ফিস্ট খরচ', 'অংশগ্রহণকারীদের ভাগ', U().formatMoneyVisible(ms.specificShare)]);
      if (ms.fixedOnly > 0) breakdown.push(['ফিক্সড কমন বিল', 'বাসা/ওয়াইফাই/গ্যাস/বুয়া', U().formatMoneyVisible(ms.fixedOnly)]);
      if (ms.seatRent > 0) breakdown.push(['ব্যক্তিগত সিট ভাড়া', ms.member.room ? 'রুম: ' + ms.member.room : 'মাসিক সিট', U().formatMoneyVisible(ms.seatRent)]);
      if (ms.loanAmt > 0) breakdown.push(['মেস ফান্ড লোন', 'ব্যক্তিগত ধার', U().formatMoneyVisible(ms.loanAmt)]);
      if (ms.fineAmt > 0) breakdown.push(['জরিমানা', 'ডিউটি/অন্যান্য', U().formatMoneyVisible(ms.fineAmt)]);
      if (!breakdown.length) breakdown.push(['কোনো খরচ নেই', '—', U().formatMoneyVisible(0)]);

      const W = 740;
      const canvasH = Math.max(660, 440 + breakdown.length * 46 + Math.min(8, deps.length) * 34 + 140);
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = canvasH;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, W, canvasH);
      const grad = ctx.createLinearGradient(0, 0, W, 175);
      grad.addColorStop(0, th.c1); grad.addColorStop(1, th.c2);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, 175);

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 30px ${FONT}`;
      ctx.fillText(`${st.config.messName || 'আমার মেস'} — ব্যক্তিগত বিল স্লিপ`, 36, 56);
      ctx.font = `700 24px ${FONT}`;
      ctx.fillText(`সদস্য: ${ms.member.name}${ms.member.room ? ' (' + ms.member.room + ')' : ''}`, 36, 102);
      ctx.font = `500 19px ${FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillText(`মাস: ${U().formatMonthBn(calc.ym)}  •  ${ms.settled ? 'স্ট্যাটাস: নিষ্পত্তি ✓' : (ms.balance >= 0 ? 'স্ট্যাটাস: ফেরত পাবেন' : 'স্ট্যাটাস: বকেয়া পরিশোধযোগ্য')}`, 36, 140);

      /* Bill Breakdown Card */
      let y = 200;
      const bdH = 56 + breakdown.length * 46 + 52;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(28, y, W - 56, bdH);
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.strokeRect(28, y, W - 56, bdH);
      ctx.fillStyle = '#f1f5f9'; ctx.fillRect(30, y + 2, W - 60, 46);
      ctx.fillStyle = '#334155'; ctx.font = `700 18px ${FONT}`;
      ctx.fillText('খরচের বিবরণ', 46, y + 31);
      ctx.textAlign = 'right'; ctx.fillText('পরিমাণ', W - 46, y + 31); ctx.textAlign = 'left';

      let ry = y + 52;
      breakdown.forEach(([lbl, sub, val], idx) => {
        if (idx % 2 === 1) { ctx.fillStyle = '#f8fafc'; ctx.fillRect(30, ry, W - 60, 46); }
        ctx.fillStyle = '#0f172a'; ctx.font = `600 18px ${FONT}`;
        ctx.fillText(`${lbl} (${sub})`, 46, ry + 30);
        ctx.textAlign = 'right'; ctx.font = `700 18px ${FONT}`;
        ctx.fillText(val, W - 46, ry + 30);
        ctx.textAlign = 'left';
        ry += 46;
      });
      ctx.fillStyle = '#f1f5f9'; ctx.fillRect(30, ry, W - 60, 48);
      ctx.fillStyle = '#0f172a'; ctx.font = `700 20px ${FONT}`;
      ctx.fillText('সর্বমোট বিল', 46, ry + 31);
      ctx.textAlign = 'right'; ctx.fillStyle = '#dc2626';
      ctx.fillText(U().formatMoneyVisible(ms.totalBill), W - 46, ry + 31);
      ctx.textAlign = 'left';

      /* Deposit History */
      y += bdH + 22;
      ctx.fillStyle = '#0f172a'; ctx.font = `700 20px ${FONT}`;
      ctx.fillText(`জমার বিবরণ (মোট জমা: ${U().formatMoneyVisible(ms.deposit)})`, 36, y);
      y += 14;
      if (deps.length) {
        deps.slice(0, 8).forEach((d) => {
          y += 30;
          ctx.fillStyle = '#334155'; ctx.font = `500 17px ${FONT}`;
          ctx.fillText(`• ${U().formatDateBn(d.date)}${d.note ? ' — ' + String(d.note).slice(0, 32) : ''}`, 44, y);
          ctx.textAlign = 'right'; ctx.fillStyle = '#059669'; ctx.font = `700 17px ${FONT}`;
          ctx.fillText(`+${U().formatMoneyVisible(d.amount)}`, W - 44, y);
          ctx.textAlign = 'left';
        });
      } else {
        y += 30;
        ctx.fillStyle = '#64748b'; ctx.font = `500 17px ${FONT}`;
        ctx.fillText('• এই মাসে এখনো কোনো জমা নেই।', 44, y);
      }

      /* Final Result Banner */
      y += 28;
      const isRec = ms.balance >= 0;
      ctx.fillStyle = isRec ? '#dcfce7' : '#fee2e2';
      ctx.fillRect(28, y, W - 56, 74);
      ctx.strokeStyle = isRec ? '#16a34a' : '#dc2626';
      ctx.strokeRect(28, y, W - 56, 74);
      ctx.fillStyle = isRec ? '#166534' : '#991b1b';
      ctx.font = `700 24px ${FONT}`;
      ctx.fillText(isRec ? 'চূড়ান্ত ফেরত পাবেন:' : 'চূড়ান্ত পরিশোধ করবেন (বকেয়া):', 46, y + 46);
      ctx.textAlign = 'right';
      ctx.font = `700 28px ${FONT}`;
      ctx.fillText(U().formatMoneyVisible(Math.abs(ms.balance)), W - 46, y + 46);
      ctx.textAlign = 'left';

      ctx.textAlign = 'center';
      if (st.config.paymentNumber) {
        ctx.fillStyle = '#0f172a'; ctx.font = `700 18px ${FONT}`;
        ctx.fillText(`পেমেন্ট নম্বর (বিকাশ/নগদ): ${st.config.paymentNumber}`, W / 2, canvasH - 54);
      }
      ctx.fillStyle = '#64748b'; ctx.font = `600 15px ${FONT}`;
      ctx.fillText(`অর্থলিপি v2.9`, W / 2, canvasH - 24);

      showPngPreviewModal(`${ms.member.name} — বিল স্লিপ (PNG)`, canvas, `MessSlip_${ms.member.name}_${calc.ym}.png`, "App.Mess.open('summary')");
    },

    /* =======================================================
       4. MONTHLY COMPLETE BAZAR & EXPENSE SHEET PNG
       ======================================================= */
    openMonthlyExpenseSheetCard() {
      const st = ST();
      const calc = M().calculateMonth(st.monthKey);
      const list = [...calc.monthBazar].sort((a, b) => String(a.date).localeCompare(String(b.date)));
      const th = getThemeColors();

      const W = 820;
      const rows = list.map((b) => {
        const itemSummary = (Array.isArray(b.items) && b.items.length)
          ? b.items.map((it) => `${String(it.name || 'বিবিধ').trim()}${it.qty ? '(' + it.qty + ')' : ''} ${H().round2(it.price)}`).join(', ')
          : (b.note || H().expTypeLabel(b.expenseType || 'meal'));
        const fareTxt = H().round2(b.fare || 0) > 0 ? ` + ভাড়া ${H().round2(b.fare)}` : '';
        return { b, desc: itemSummary + fareTxt };
      });

      const maxRows = 45;
      const shown = rows.slice(0, maxRows);
      const estRowH = 54;
      const canvasH = Math.min(3600, Math.max(640, 340 + shown.length * estRowH + 170));
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = canvasH;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, W, canvasH);
      const grad = ctx.createLinearGradient(0, 0, W, 155);
      grad.addColorStop(0, th.c1); grad.addColorStop(1, th.c2);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, 155);

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 30px ${FONT}`;
      ctx.fillText(`${st.config.messName || 'আমার মেস'} — সম্পূর্ণ বাজার ও খরচ খাতা`, 32, 56);
      ctx.font = `600 19px ${FONT}`;
      ctx.fillText(`মাস: ${U().formatMonthBn(calc.ym)}  •  মোট এন্ট্রি: ${U().toDigits(list.length)}টি  •  মোট: ${U().formatMoneyVisible(calc.totalAllBazar)}`, 32, 98);
      ctx.font = `500 17px ${FONT}`;
      ctx.fillText(`মিল বাজার: ${U().formatMoneyVisible(calc.totalBazar)}  |  অন্যান্য/কমন: ${U().formatMoneyVisible(H().round2(calc.totalCommonExpense + calc.totalSpecificExpense))}  |  ভাড়া: ${U().formatMoneyVisible(calc.totalFare)}`, 32, 132);

      let y = 178;
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(24, y, W - 48, 44);
      ctx.fillStyle = '#0f172a'; ctx.font = `700 17px ${FONT}`;
      ctx.fillText('তারিখ', 38, y + 29);
      ctx.fillText('বাজারকারী / ধরন', 150, y + 29);
      ctx.fillText('আইটেম ও বিবরণ', 320, y + 29);
      ctx.textAlign = 'right'; ctx.fillText('টাকা', W - 38, y + 29); ctx.textAlign = 'left';
      y += 46;

      shown.forEach((r, idx) => {
        ctx.font = `500 15px ${FONT}`;
        const lines = wrapLines(ctx, r.desc, 360, 2);
        const rh = lines.length > 1 ? 52 : 38;
        if (y + rh > canvasH - 130) return;

        ctx.fillStyle = idx % 2 === 1 ? '#f1f5f9' : '#ffffff';
        ctx.fillRect(24, y, W - 48, rh);
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
        ctx.strokeRect(24, y, W - 48, rh);

        ctx.fillStyle = '#334155'; ctx.font = `600 15px ${FONT}`;
        ctx.fillText(String(r.b.date || '').slice(5), 38, y + 24);
        ctx.fillStyle = '#0f172a'; ctx.font = `600 15px ${FONT}`;
        ctx.fillText(String(r.b.buyerName || 'ম্যানেজার').slice(0, 14), 150, y + 21);
        ctx.fillStyle = '#64748b'; ctx.font = `500 13px ${FONT}`;
        ctx.fillText(H().expTypeLabel(r.b.expenseType || 'meal'), 150, y + 38);

        ctx.fillStyle = '#1e293b'; ctx.font = `500 15px ${FONT}`;
        lines.forEach((ln, li) => ctx.fillText(ln, 320, y + 21 + li * 20));

        ctx.textAlign = 'right'; ctx.fillStyle = '#dc2626'; ctx.font = `700 16px ${FONT}`;
        ctx.fillText(U().formatMoneyVisible(r.b.amount), W - 38, y + 25);
        ctx.textAlign = 'left';
        y += rh;
      });

      if (!shown.length) {
        ctx.fillStyle = '#64748b'; ctx.font = `600 20px ${FONT}`;
        ctx.fillText('এই মাসে কোনো বাজার বা খরচ লেখা হয়নি।', 40, y + 40);
      }

      /* Footer Summary Strip */
      const fy = canvasH - 108;
      ctx.fillStyle = '#0f172a'; ctx.fillRect(24, fy, W - 48, 56);
      ctx.fillStyle = '#ffffff'; ctx.font = `700 18px ${FONT}`;
      ctx.fillText(`মোট বাজার+খরচ: ${U().formatMoneyVisible(calc.totalAllBazar)}  •  ফিক্সড বিল: ${U().formatMoneyVisible(calc.totalFixedBills)}`, 40, fy + 35);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#86efac';
      ctx.fillText(`ক্যাশ: ${U().formatMoneyVisible(calc.cashInHand)}`, W - 40, fy + 35);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#64748b'; ctx.font = `600 15px ${FONT}`;
      ctx.fillText(`অর্থলিপি v2.9 • সম্পূর্ণ মাসিক বাজার ও খরচ শিট`, W / 2, canvasH - 20);

      showPngPreviewModal('সম্পূর্ণ মাসের বাজার ও খরচ শিট (PNG)', canvas, `MessExpenseSheet_${calc.ym}.png`, "App.Mess.open('summary')");
    },

    /* =======================================================
       5. MANAGER CASHBOOK (তারিখভিত্তিক ক্যাশ লগ)
       ======================================================= */
    openCashbook() {
      const st = ST();
      const calc = M().calculateMonth(st.monthKey);
      const entries = [];

      calc.monthDeposits.forEach((d) => {
        const mem = st.members.find((m) => m.id === d.memberId);
        entries.push({ date: d.date, title: `জমা: ${mem ? mem.name : 'সদস্য'}`, sub: d.note || 'টাকা জমা', amt: H().round2(d.amount), dir: 'in' });
      });
      calc.monthBazar.forEach((b) => {
        if (b.isCredit && !b.creditPaid) return;
        entries.push({ date: b.creditPaidDate || b.date, title: `${H().expTypeLabel(b.expenseType || 'meal')} (${b.buyerName || 'ম্যানেজার'})`, sub: b.isCredit ? 'দোকান বাকি শোধ' : (b.note || 'নগদ খরচ'), amt: H().round2(b.amount), dir: 'out' });
      });
      calc.monthBills.forEach((f) => {
        entries.push({ date: String(f.createdAt || `${st.monthKey}-01`).slice(0, 10), title: `ফিক্সড বিল: ${f.title}`, sub: 'কমন বিল', amt: H().round2(f.amount), dir: 'out' });
      });
      calc.monthLoansFines.filter((x) => x.type === 'loan').forEach((l) => {
        const mem = st.members.find((m) => m.id === l.memberId);
        entries.push({ date: l.date, title: `ক্যাশ লোন: ${mem ? mem.name : 'সদস্য'}`, sub: l.note || 'সাময়িক ধার', amt: H().round2(l.amount), dir: 'out' });
      });

      entries.sort((a, b) => String(a.date).localeCompare(String(b.date)));
      let running = 0;
      const withBal = entries.map((e) => {
        running = H().round2(running + (e.dir === 'in' ? e.amt : -e.amt));
        return { ...e, bal: running };
      }).reverse();

      U().openModal('ম্যানেজার ক্যাশবুক (হাতে টাকার হিসাব)', `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.MessPro.openProToolsMenu()">‹ প্রো টুলসে ফিরুন</button>
        <div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center;padding:10px;">
          <div><div class="setting-sub">ক্যাশ ইন</div><strong style="color:var(--income);">${H().money(calc.totalDeposits)}</strong></div>
          <div><div class="setting-sub">ক্যাশ আউট</div><strong style="color:var(--expense);">${H().money(calc.cashOut)}</strong></div>
          <div><div class="setting-sub">হাতে ক্যাশ</div><strong style="color:${calc.cashInHand >= 0 ? 'var(--primary)' : 'var(--expense)'};">${H().money(calc.cashInHand)}</strong></div>
        </div>
        ${withBal.length ? withBal.map((e) => `
          <div class="tx-item" style="padding:8px 10px;cursor:default;">
            <div class="tx-info">
              <div class="tx-title">${U().escapeHtml(e.title)}</div>
              <div class="tx-meta">${U().formatDateBn(e.date)} • ${U().escapeHtml(e.sub)} • ক্যাশ: ${H().money(e.bal)}</div>
            </div>
            <span class="tx-amount ${e.dir === 'in' ? 'income' : 'expense'}">${e.dir === 'in' ? '+' : '-'}${H().money(e.amt)}</span>
          </div>
        `).join('') : '<div class="empty-state"><div class="empty-state-text">এই মাসে কোনো নগদ লেনদেন নেই।</div></div>'}
      `);
    },

    /* =======================================================
       6. CATEGORY EXPENSE BREAKDOWN & PREV MONTH COMPARE
       ======================================================= */
    openExpenseAnalytics() {
      const st = ST();
      const cur = M().calculateMonth(st.monthKey);
      const prevYm = H().shiftMonthKey(st.monthKey, -1);
      const prev = M().calculateMonth(prevYm);
      const grand = Math.max(1, cur.totalExpense);

      const pureMeal = Math.max(0, H().round2(cur.totalBazar - (cur.totalFare || 0)));
      const cats = [
        { name: 'খাবার বাজার', amt: pureMeal, color: '#059669' },
        { name: 'যাতায়াত / ভাড়া', amt: cur.totalFare, color: '#3b82f6' },
        { name: 'অন্যান্য / কমন খরচ', amt: cur.totalCommonExpense, color: '#f59e0b' },
        { name: 'নির্দিষ্ট / ফিস্ট খরচ', amt: cur.totalSpecificExpense, color: '#8b5cf6' },
        { name: 'ফিক্সড বিল', amt: cur.totalFixedBills, color: '#ef4444' }
      ].filter((c) => c.amt > 0);

      const rateDiff = H().round2(cur.mealRate - prev.mealRate);
      const expDiff = H().round2(cur.totalExpense - prev.totalExpense);

      U().openModal('খরচের খাতভিত্তিক বিশ্লেষণ', `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.MessPro.openProToolsMenu()">‹ প্রো টুলসে ফিরুন</button>
        <div class="card" style="padding:12px;">
          <div style="font-weight:700;margin-bottom:8px;">${U().formatMonthBn(st.monthKey)} বনাম ${U().formatMonthBn(prevYm)}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:0.84rem;">
            <div style="background:var(--surface-2);padding:8px;border-radius:10px;">
              <div class="setting-sub">মিল রেট তুলনা</div>
              <strong>${H().money(cur.mealRate)}</strong>
              <div style="font-size:0.74rem;color:${rateDiff <= 0 ? 'var(--income)' : 'var(--expense)'};">${prev.mealRate > 0 ? (rateDiff >= 0 ? `+${H().money(rateDiff)} বেশি` : `${H().money(Math.abs(rateDiff))} কম`) : 'আগের ডেটা নেই'}</div>
            </div>
            <div style="background:var(--surface-2);padding:8px;border-radius:10px;">
              <div class="setting-sub">মোট খরচ তুলনা</div>
              <strong>${H().money(cur.totalExpense)}</strong>
              <div style="font-size:0.74rem;color:${expDiff <= 0 ? 'var(--income)' : 'var(--expense)'};">${prev.totalExpense > 0 ? (expDiff >= 0 ? `+${H().money(expDiff)} বেশি` : `${H().money(Math.abs(expDiff))} কম`) : 'আগের ডেটা নেই'}</div>
            </div>
          </div>
        </div>

        <div class="card" style="padding:12px;">
          <div style="font-weight:700;margin-bottom:10px;">খাতভিত্তিক ব্যয় বিভাজন</div>
          ${cats.length ? cats.map((c) => {
            const pct = grand > 0 ? Math.round((c.amt / grand) * 100) : 0;
            return `
              <div class="pct-row">
                <div class="pct-top"><span>${U().escapeHtml(c.name)}</span><span>${H().money(c.amt)} (${U().toDigits(pct)}%)</span></div>
                <div class="pct-track"><div class="pct-fill" style="width:${pct}%;background:${c.color};"></div></div>
              </div>
            `;
          }).join('') : '<div class="setting-sub">এই মাসে এখনো কোনো খরচ নেই।</div>'}
        </div>
      `);
    },

    /* =======================================================
       7. MEMBER EXIT CLEARANCE (অ্যাডভান্স ভাড়া সমন্বয়)
       ======================================================= */
    openExitClearance(memberId) {
      const st = ST();
      const calc = M().calculateMonth(st.monthKey);
      const ms = calc.memberStats.find((x) => x.member.id === memberId);
      const mem = st.members.find((m) => m.id === memberId);
      if (!mem) return;
      const secDep = H().round2(mem.securityDeposit || 0);
      const curBal = ms ? ms.balance : 0;
      const finalNet = H().round2(secDep + curBal);

      const slipText = [
        `🚪 *মেস বিদায় ক্লিয়ারেন্স স্লিপ — ${st.config.messName}*`,
        `সদস্য: *${mem.name}* (${U().formatMonthBn(st.monthKey)})`,
        `অ্যাডভান্স ভাড়া জমা ছিল: ${U().formatMoneyVisible(secDep)}`,
        `চলতি মাসের ব্যালেন্স: ${curBal >= 0 ? '+' : '-'}${U().formatMoneyVisible(Math.abs(curBal))}`,
        finalNet >= 0
          ? `✅ *সর্বশেষ ফেরত পাবেন: ${U().formatMoneyVisible(finalNet)}*`
          : `📌 *সর্বশেষ পরিশোধ করবেন: ${U().formatMoneyVisible(Math.abs(finalNet))}*`
      ].join('\n');

      U().openModal('সদস্য বিদায় ক্লিয়ারেন্স', `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.Mess.open('members')">‹ সদস্য তালিকায় ফিরুন</button>
        <div class="card" style="padding:12px;line-height:1.8;font-size:0.88rem;">
          <div><strong>${U().escapeHtml(mem.name)}</strong> ${mem.room ? '(রুম: ' + U().escapeHtml(mem.room) + ')' : ''}</div>
          <div>অ্যাডভান্স ভাড়া জমা: <strong style="color:var(--income);">${H().money(secDep)}</strong></div>
          <div>চলতি মাসের ব্যালেন্স: <strong style="color:${curBal >= 0 ? 'var(--income)' : 'var(--expense)'};">${curBal >= 0 ? 'পাবে ' : 'দিবে '}${H().money(Math.abs(curBal))}</strong></div>
          <hr style="border:none;border-top:1px solid var(--border);margin:8px 0;" />
          <div style="font-size:1.05rem;">${finalNet >= 0 ? '✅ চূড়ান্ত ফেরত পাবে:' : '📌 চূড়ান্ত পরিশোধ করবে:'} <strong style="color:${finalNet >= 0 ? 'var(--income)' : 'var(--expense)'};">${H().money(Math.abs(finalNet))}</strong></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button type="button" class="btn btn-primary btn-block" data-msg="${U().escapeHtml(slipText)}" onclick="App.Utils.openShareBox(this.dataset.msg, '${U().escapeHtml(mem.phone || '')}')">ক্লিয়ারেন্স স্লিপ শেয়ার করুন</button>
          ${mem.active !== false ? `<button type="button" class="btn btn-danger btn-sm btn-block" onclick="App.MessPro.confirmMarkMemberLeft('${mem.id}')">সদস্যকে নিষ্ক্রিয় (Left) চিহ্নিত করুন</button>` : ''}
        </div>
      `);
    },

    async confirmMarkMemberLeft(memberId) {
      const mem = ST().members.find((m) => m.id === memberId);
      if (!mem) return;
      mem.active = false;
      mem.securityDeposit = 0;
      await DB().put('messMembers', mem);
      U().toast(`${mem.name}-কে নিষ্ক্রিয় করা হয়েছে`);
      M().open('members');
    },

    /* =======================================================
       8. GAS / RICE / OIL STOCK TRACKER
       ======================================================= */
    openStocksModal() {
      const list = ST().extras.stocks || [];
      U().openModal('গ্যাস, চাল ও তেলের স্টক ট্র্যাকার', `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.MessPro.openProToolsMenu()">‹ প্রো টুলসে ফিরুন</button>
        <form id="mp-stock-form" class="card" style="padding:10px;">
          <div class="chip-bar" style="margin-bottom:6px;">
            ${['গ্যাস সিলিন্ডার', 'চালের বস্তা (২৫ কেজি)', 'সয়াবিন তেল (৫ লিটার)', 'পানির জার'].map((p) => `<button type="button" class="chip" style="padding:3px 9px;font-size:0.74rem;" onclick="document.getElementById('sk-n').value='${p}'">${p}</button>`).join('')}
          </div>
          <div class="form-row" style="margin-bottom:8px;">
            <input type="text" id="sk-n" class="form-control" placeholder="পণ্যের নাম *" required />
            <input type="date" id="sk-d" class="form-control" value="${U().todayISO()}" required />
          </div>
          <div class="form-row" style="margin-bottom:8px;">
            <input type="text" id="sk-q" class="form-control" placeholder="পরিমাণ (যেমন: ১২ কেজি)" />
            <input type="number" id="sk-p" class="form-control" placeholder="দাম ৳ (ঐচ্ছিক)" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm btn-block">+ নতুন স্টক শুরু করুন</button>
        </form>
        ${list.map((s) => {
          const running = s.finishedDate ? daysBetween(s.date, s.finishedDate) : daysSince(s.date);
          const prevSame = list.find((o) => o.id !== s.id && o.name === s.name && o.finishedDate);
          const prevDays = prevSame ? daysBetween(prevSame.date, prevSame.finishedDate) : 0;
          return `
            <div class="card" style="padding:10px 12px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;">
                <div>
                  <strong>${U().escapeHtml(s.name)}</strong> ${s.qty ? `(${U().escapeHtml(s.qty)})` : ''}
                  <div class="setting-sub">শুরু: ${U().formatDateBn(s.date)}${s.price ? ' • ' + H().money(s.price) : ''}</div>
                  <div style="font-size:0.78rem;color:${s.finishedDate ? 'var(--text-muted)' : 'var(--primary)'};margin-top:2px;">
                    ${s.finishedDate ? `✅ মোট চলেছে: ${U().toDigits(running)} দিন (শেষ: ${U().formatDateBn(s.finishedDate)})` : `⏳ চলছে: ${U().toDigits(running)} দিন${prevDays ? ` • আগেরটি চলেছিল ${U().toDigits(prevDays)} দিন` : ''}`}
                  </div>
                </div>
                <div style="display:flex;gap:5px;">
                  ${!s.finishedDate ? `<button type="button" class="btn btn-secondary btn-sm" style="padding:3px 7px;min-height:26px;font-size:0.72rem;" onclick="App.MessPro.finishStock('${s.id}')">শেষ ✓</button>` : ''}
                  <button type="button" class="btn btn-danger btn-sm" style="padding:3px 7px;min-height:26px;" onclick="App.MessPro.deleteStock('${s.id}')">✕</button>
                </div>
              </div>
            </div>
          `;
        }).join('') || '<div class="empty-state"><div class="empty-state-text">গ্যাস সিলিন্ডার বা চালের বস্তা কবে শুরু হলো তা এখানে ট্র্যাক করুন।</div></div>'}
      `);

      document.getElementById('mp-stock-form').onsubmit = async (e) => {
        e.preventDefault();
        ST().extras.stocks = ST().extras.stocks || [];
        ST().extras.stocks.unshift({
          id: U().uid('sk'),
          name: document.getElementById('sk-n').value.trim(),
          date: document.getElementById('sk-d').value || U().todayISO(),
          qty: document.getElementById('sk-q').value.trim(),
          price: H().round2(document.getElementById('sk-p').value),
          finishedDate: ''
        });
        await M().saveExtras();
        U().toast('স্টক রেকর্ড যুক্ত হয়েছে');
        this.openStocksModal();
      };
    },

    async finishStock(id) {
      const item = (ST().extras.stocks || []).find((x) => x.id === id);
      if (item) { item.finishedDate = U().todayISO(); await M().saveExtras(); }
      this.openStocksModal();
    },
    async deleteStock(id) {
      ST().extras.stocks = (ST().extras.stocks || []).filter((x) => x.id !== id);
      await M().saveExtras();
      this.openStocksModal();
    },

    /* =======================================================
       9. SHARED ASSETS LEDGER (যৌথ সম্পদ খাতা)
       ======================================================= */
    openAssetsModal() {
      const list = ST().extras.assets || [];
      const totalVal = H().round2(list.reduce((s, a) => s + U().safeNum(a.price), 0));
      U().openModal('মেসের যৌথ সম্পদ খাতা', `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.MessPro.openProToolsMenu()">‹ প্রো টুলসে ফিরুন</button>
        <div class="card" style="display:flex;justify-content:space-between;padding:10px 12px;">
          <span class="setting-sub">মোট যৌথ সম্পদ (${U().toDigits(list.length)}টি)</span>
          <strong style="color:var(--primary);">${H().money(totalVal)}</strong>
        </div>
        <form id="mp-asset-form" class="card" style="padding:10px;">
          <div class="form-row" style="margin-bottom:8px;">
            <input type="text" id="as-n" class="form-control" placeholder="সম্পদ (যেমন: ফ্রিজ, ফিল্টার) *" required />
            <input type="number" id="as-p" class="form-control" placeholder="দাম (৳) *" required />
          </div>
          <div class="form-row" style="margin-bottom:8px;">
            <input type="text" id="as-o" class="form-control" placeholder="কে কিনেছে / সবার ভাগ" />
            <input type="date" id="as-d" class="form-control" value="${U().todayISO()}" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm btn-block">+ সম্পদ যুক্ত করুন</button>
        </form>
        ${list.map((a) => `
          <div class="tx-item" style="padding:8px 10px;">
            <div class="tx-info">
              <div class="tx-title">${U().escapeHtml(a.name)}</div>
              <div class="tx-meta">${U().formatDateBn(a.date)}${a.owner ? ' • ' + U().escapeHtml(a.owner) : ''}</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <strong>${H().money(a.price)}</strong>
              <button type="button" class="btn btn-danger btn-sm" style="padding:3px 7px;min-height:26px;" onclick="App.MessPro.deleteAsset('${a.id}')">✕</button>
            </div>
          </div>
        `).join('') || '<div class="empty-state"><div class="empty-state-text">ফ্রিজ, ফিল্টার, রাইস কুকার ইত্যাদি যৌথ সম্পদের তালিকা রাখুন।</div></div>'}
      `);

      document.getElementById('mp-asset-form').onsubmit = async (e) => {
        e.preventDefault();
        ST().extras.assets = ST().extras.assets || [];
        ST().extras.assets.unshift({
          id: U().uid('as'),
          name: document.getElementById('as-n').value.trim(),
          price: H().round2(document.getElementById('as-p').value),
          owner: document.getElementById('as-o').value.trim(),
          date: document.getElementById('as-d').value || U().todayISO()
        });
        await M().saveExtras();
        U().toast('সম্পদ যুক্ত হয়েছে');
        this.openAssetsModal();
      };
    },
    async deleteAsset(id) {
      ST().extras.assets = (ST().extras.assets || []).filter((x) => x.id !== id);
      await M().saveExtras();
      this.openAssetsModal();
    },

    /* =======================================================
       10. LOANS & FINES (মেস ফান্ড লোন ও জরিমানা)
       ======================================================= */
    openLoansFinesModal() {
      const st = ST();
      const list = (st.extras.loansFines || []).filter((x) => (x.monthKey || String(x.date || '').slice(0, 7)) === st.monthKey);
      U().openModal('লোন ও জরিমানা খাতা', `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.MessPro.openProToolsMenu()">‹ প্রো টুলসে ফিরুন</button>
        <form id="mp-lf-form" class="card" style="padding:10px;">
          <div class="form-row" style="margin-bottom:8px;">
            <select id="lf-tp" class="form-control"><option value="loan">মেস ক্যাশ থেকে লোন</option><option value="fine">জরিমানা (ডিউটি মিস/অন্যান্য)</option></select>
            <select id="lf-mem" class="form-control">${st.members.map((m) => `<option value="${m.id}">${U().escapeHtml(m.name)}</option>`).join('')}</select>
          </div>
          <div class="form-row" style="margin-bottom:8px;">
            <input type="number" step="any" id="lf-amt" class="form-control" placeholder="টাকা (৳) *" required />
            <input type="date" id="lf-dt" class="form-control" value="${st.mealDate}" />
          </div>
          <div class="form-group" style="margin-bottom:8px;"><input type="text" id="lf-nt" class="form-control" placeholder="কারণ / নোট" /></div>
          <button type="submit" class="btn btn-primary btn-sm btn-block">+ যুক্ত করুন (চূড়ান্ত বিলে অটো যোগ হবে)</button>
        </form>
        ${list.map((x) => {
          const mem = st.members.find((m) => m.id === x.memberId);
          return `<div class="tx-item" style="padding:8px 10px;">
            <div class="tx-info">
              <div class="tx-title">${U().escapeHtml(mem ? mem.name : 'সদস্য')} <span class="badge ${x.type === 'loan' ? 'badge-warning' : 'badge-expense'}" style="font-size:0.65rem;">${x.type === 'loan' ? 'লোন' : 'জরিমানা'}</span></div>
              <div class="tx-meta">${U().formatDateBn(x.date)}${x.note ? ' • ' + U().escapeHtml(x.note) : ''}</div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <strong style="color:var(--expense);">${H().money(x.amount)}</strong>
              <button type="button" class="btn btn-danger btn-sm" style="padding:3px 7px;min-height:26px;" onclick="App.MessPro.deleteLoanFine('${x.id}')">✕</button>
            </div>
          </div>`;
        }).join('') || '<div class="empty-state"><div class="empty-state-text">এই মাসে কোনো লোন বা জরিমানা নেই।</div></div>'}
      `);

      document.getElementById('mp-lf-form').onsubmit = async (e) => {
        e.preventDefault();
        if (!H().guardUnlocked()) return;
        const amt = H().round2(document.getElementById('lf-amt').value);
        if (amt <= 0) return;
        const dt = document.getElementById('lf-dt').value || st.mealDate;
        ST().extras.loansFines = ST().extras.loansFines || [];
        ST().extras.loansFines.unshift({
          id: U().uid('lf'),
          type: document.getElementById('lf-tp').value,
          memberId: document.getElementById('lf-mem').value,
          amount: amt,
          date: dt,
          monthKey: dt.slice(0, 7),
          note: document.getElementById('lf-nt').value.trim()
        });
        await M().saveExtras();
        U().toast('রেকর্ড যুক্ত হয়েছে');
        this.openLoansFinesModal();
      };
    },
    async deleteLoanFine(id) {
      if (!H().guardUnlocked()) return;
      ST().extras.loansFines = (ST().extras.loansFines || []).filter((x) => x.id !== id);
      await M().saveExtras();
      this.openLoansFinesModal();
    },

    /* =======================================================
       11. MESS-ONLY BACKUP & MANAGER HANDOVER (.json)
       ======================================================= */
    openMessBackupModal() {
      const st = ST();
      U().openModal('শুধু মেস ব্যাকআপ ও হ্যান্ডওভার', `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.MessPro.openProToolsMenu()">‹ প্রো টুলসে ফিরুন</button>
        <p class="setting-sub" style="margin-bottom:12px;">
          আপনার ব্যক্তিগত আয়-ব্যয় ছাড়াই <strong>শুধুমাত্র “${U().escapeHtml(st.config.messName)}”</strong>-এর সম্পূর্ণ হিসাব এক্সপোর্ট করে নতুন ম্যানেজারকে দিন। তিনি ইমপোর্ট করলেই আগের জায়গা থেকে হিসাব চালাতে পারবেন।
        </p>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <button type="button" class="btn btn-primary btn-block" onclick="App.MessPro.exportMessOnlyJSON()">📤 শুধু এই মেসের ব্যাকআপ নিন (.json)</button>
          <label class="btn btn-secondary btn-block" style="cursor:pointer;">
            📥 মেস হ্যান্ডওভার ফাইল ইমপোর্ট করুন (.json)
            <input type="file" id="mp-mess-import-inp" accept=".json,application/json" style="display:none;" />
          </label>
        </div>
      `);

      const inp = document.getElementById('mp-mess-import-inp');
      if (inp) {
        inp.onchange = (e) => {
          const file = e.target.files[0];
          if (file) this.importMessOnlyJSON(file);
          e.target.value = '';
        };
      }
    },

    exportMessOnlyJSON() {
      const st = ST();
      const payload = {
        app: 'OrthoLipi_MessOnly',
        version: '2.9',
        exportedAt: new Date().toISOString(),
        messName: st.config.messName || 'আমার মেস',
        data: {
          members: st.members,
          meals: st.meals,
          deposits: st.deposits,
          bazar: st.bazar,
          fixedBills: st.fixedBills,
          config: st.config,
          dailyMenus: st.dailyMenus,
          weeklyMenu: st.weeklyMenu,
          dutyRoster: st.dutyRoster,
          extras: st.extras
        }
      };
      const safeName = String(st.config.messName || 'Mess').replace(/[^a-zA-Z0-9\u0980-\u09FF_-]/g, '_');
      U().downloadFile(`OrthoLipi_Mess_${safeName}_${U().todayISO()}.json`, JSON.stringify(payload, null, 2), 'application/json');
      U().toast('মেস ব্যাকআপ ফাইল ডাউনলোড হয়েছে!');
    },

    async importMessOnlyJSON(file) {
      const ok = await U().confirm(
        'মেস হ্যান্ডওভার ইমপোর্ট করবেন?',
        'বর্তমান সক্রিয় মেসের জায়গায় ফাইলটির মেস ডেটা বসে যাবে (আপনার ব্যক্তিগত আয়-ব্যয় একদম নিরাপদ থাকবে)।'
      );
      if (!ok) return;

      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (!parsed || parsed.app !== 'OrthoLipi_MessOnly' || !parsed.data) {
            U().toast('সঠিক OrthoLipi মেস ব্যাকআপ (.json) ফাইল নয়');
            return;
          }
          const st = ST();
          const mid = st.activeMessId;
          const d = parsed.data;
          const stores = [
            ['messMembers', d.members || []],
            ['messMeals', d.meals || []],
            ['messDeposits', d.deposits || []],
            ['messBazar', d.bazar || []],
            ['messFixedBills', d.fixedBills || []]
          ];

          for (const [storeName, incoming] of stores) {
            const existingAll = await DB().getAll(storeName);
            for (const oldItem of existingAll.filter(H().belongsToActiveMess)) {
              await DB().delete(storeName, oldItem.id);
            }
            for (const row of incoming) {
              await DB().put(storeName, { ...row, messId: mid });
            }
          }

          if (d.config) await DB().put('settings', { key: H().settingKey('messConfig'), value: d.config });
          if (d.dailyMenus) await DB().put('settings', { key: H().settingKey('messMenus'), value: d.dailyMenus });
          if (d.weeklyMenu) await DB().put('settings', { key: H().settingKey('messWeeklyMenu'), value: d.weeklyMenu });
          if (d.dutyRoster) await DB().put('settings', { key: H().settingKey('messDutyRoster'), value: d.dutyRoster });
          if (d.extras) await DB().put('settings', { key: H().settingKey('messProExtras'), value: d.extras });

          U().haptic(18);
          U().toast('মেস ডেটা সফলভাবে ইমপোর্ট হয়েছে!');
          await M().open('summary');
        } catch (err) {
          console.error(err);
          U().toast('ফাইল ইমপোর্ট করতে সমস্যা হয়েছে');
        }
      };
      reader.readAsText(file);
    },

    /* =======================================================
       10. LIVE MEAL-RATE SIMULATOR & SAFE DAILY BAZAR LIMIT (v3.6.0)
       ======================================================= */
    openMealRateSimulator() {
      const st = ST();
      const calc = M().calculateMonth(st.monthKey);
      const isEn = H().isMessEn ? H().isMessEn() : false;
      const ML = (bn, en) => (isEn ? en : bn);
      const esc = (s) => U().escapeHtml(String(s || ''));
      const [y, mo] = String(calc.ym).split('-').map(Number);
      const daysInMonth = new Date(y, mo, 0).getDate();
      const todayISO = U().todayISO();
      const todayDay = todayISO.startsWith(calc.ym) ? Number(todayISO.slice(8, 10)) : Math.min(daysInMonth, new Set(calc.monthMeals.map((x) => x.date)).size || 15);
      const daysLeft = Math.max(1, daysInMonth - todayDay);
      const activeCnt = Math.max(1, st.members.filter((m) => m.active !== false).length);
      const curRate = calc.mealRate > 0 ? Math.round(calc.mealRate) : 55;
      const initTarget = Math.max(30, Math.min(120, curRate));

      U().openModal(ML('লাইভ মিল-রেট সিমুলেটর ও বাজেট লিমিট', 'Live Meal-Rate Simulator & Safe Limit'), `
        <div class="v360-sim-wrap no-translate">
          <button type="button" class="btn btn-secondary btn-sm" style="align-self:flex-start;" onclick="App.Mess.open('summary')">‹ ${ML('হিসাবে ফিরুন', 'Back to Summary')}</button>

          <div class="v356-sum-grid">
            <div class="v356-sum-tile is-net"><span class="v356-st-lbl">${ML('বর্তমান রেট', 'Cur Rate')}</span><strong class="v356-st-val">${esc(H().money(calc.mealRate))}</strong></div>
            <div class="v356-sum-tile is-exp"><span class="v356-st-lbl">${ML('এখন পর্যন্ত বাজার', 'Spent Bazar')}</span><strong class="v356-st-val">${esc(H().money(calc.totalBazar))}</strong></div>
            <div class="v356-sum-tile is-inc"><span class="v356-st-lbl">${ML('মাসের বাকি দিন', 'Days Left')}</span><strong class="v356-st-val">${U().toDigits(daysLeft)} ${ML('দিন', 'd')}</strong></div>
          </div>

          <div class="v360-sim-card">
            <div class="v360-sim-row">
              <label for="v360-sim-rate">${ML('টার্গেট মিল রেট', 'Target Meal Rate')}</label>
              <strong id="v360-sim-rate-val">৳${initTarget}</strong>
            </div>
            <input type="range" id="v360-sim-rate" min="30" max="120" step="1" value="${initTarget}" style="width:100%;" />

            <div class="v360-sim-row" style="margin-top:10px;">
              <label for="v360-sim-mpm">${ML('বাকি দিনে জনপ্রতি গড় মিল/দিন', 'Est. Daily Meals / Member')}</label>
              <strong id="v360-sim-mpm-val">2.0</strong>
            </div>
            <input type="range" id="v360-sim-mpm" min="1" max="3.5" step="0.5" value="2" style="width:100%;" />
          </div>

          <div id="v360-sim-out" class="v360-sim-result"></div>

          <button type="button" id="v360-sim-share" class="btn btn-primary btn-block">${H().SVG.share} ${ML('বাজেট টার্গেট মেস গ্রুপে পাঠান', 'Share Budget Target to Group')}</button>
        </div>
      `);

      const rInp = document.getElementById('v360-sim-rate');
      const mInp = document.getElementById('v360-sim-mpm');
      const rVal = document.getElementById('v360-sim-rate-val');
      const mVal = document.getElementById('v360-sim-mpm-val');
      const outBox = document.getElementById('v360-sim-out');
      const shBtn = document.getElementById('v360-sim-share');
      let lastShareMsg = '';

      const recalc = () => {
        const targetRate = Number(rInp.value) || 55;
        const mpm = Number(mInp.value) || 2;
        if (rVal) rVal.textContent = `৳${targetRate}`;
        if (mVal) mVal.textContent = mpm.toFixed(1);

        const futureMeals = H().round2(activeCnt * mpm * daysLeft);
        const totalProjMeals = H().round2(calc.totalMeals + futureMeals);
        const allowedTotalBazar = H().round2(totalProjMeals * targetRate);
        const remBazarBudget = H().round2(allowedTotalBazar - calc.totalBazar);
        const dailySafeCap = daysLeft > 0 ? H().round2(Math.max(0, remBazarBudget / daysLeft)) : 0;
        const extraCashNeeded = H().round2(Math.max(0, remBazarBudget - Math.max(0, calc.cashInHand)));
        const feasible = remBazarBudget > 0;

        outBox.innerHTML = `
          <div class="v360-sr-main ${feasible ? 'is-ok' : 'is-bad'}">
            <span>${ML(`বাকি ${daysLeft} দিনে দৈনিক সর্বোচ্চ নিরাপদ বাজার লিমিট`, `Safe Daily Bazar Cap (next ${daysLeft} days)`)}</span>
            <strong>${feasible ? esc(U().formatMoneyVisible(dailySafeCap)) + ML('/দিন', '/day') : ML('টার্গেট রেট এর চেয়ে বেশি খরচ হয়ে গেছে', 'Already over target rate')}</strong>
          </div>
          <div class="v360-sr-grid">
            <div><span>${ML('সম্ভাব্য মোট মিল', 'Projected Meals')}</span><strong>${esc(H().fmtMeal(totalProjMeals))}</strong></div>
            <div><span>${ML('বাকি বাজার বাজেট', 'Remaining Budget')}</span><strong>${esc(U().formatMoneyVisible(Math.max(0, remBazarBudget)))}</strong></div>
            <div><span>${ML('হাতে ক্যাশ', 'Cash in Hand')}</span><strong>${esc(U().formatMoneyVisible(calc.cashInHand))}</strong></div>
            <div><span>${ML('অতিরিক্ত জমা দরকার', 'Extra Deposit Needed')}</span><strong style="color:${extraCashNeeded > 0 ? 'var(--expense)' : 'var(--income)'};">${esc(U().formatMoneyVisible(extraCashNeeded))}</strong></div>
          </div>
        `;

        lastShareMsg = [
          `📊 *${st.config.messName} — ${ML('বাজার বাজেট টার্গেট', 'Bazar Budget Target')}*`,
          `${ML('টার্গেট মিল রেট:', 'Target Meal Rate:')} *৳${targetRate}*`,
          `${ML('বাকি দিন:', 'Days Left:')} ${daysLeft} | ${ML('সদস্য:', 'Members:')} ${activeCnt}`,
          `${ML('দৈনিক সর্বোচ্চ নিরাপদ বাজার:', 'Daily Safe Bazar Limit:')} *${U().formatMoneyVisible(dailySafeCap)}*`,
          extraCashNeeded > 0 ? `💰 ${ML('অতিরিক্ত জমা প্রয়োজন:', 'Extra Deposit Needed:')} *${U().formatMoneyVisible(extraCashNeeded)}*` : `✅ ${ML('বর্তমান ক্যাশ দিয়েই বাকি দিন চলবে।', 'Current cash covers remaining days.')}`
        ].join('\n');
      };

      if (rInp) rInp.oninput = recalc;
      if (mInp) mInp.oninput = recalc;
      if (shBtn) shBtn.onclick = () => H().shareText(lastShareMsg);
      recalc();
    },

    /* =======================================================
       11. BAZAR PRICE INFLATION RADAR (v3.6.0)
       ======================================================= */
    openPriceInflationRadar() {
      const st = ST();
      const isEn = H().isMessEn ? H().isMessEn() : false;
      const ML = (bn, en) => (isEn ? en : bn);
      const esc = (s) => U().escapeHtml(String(s || ''));

      const itemHist = new Map();
      const sortedBazar = [...(st.bazar || [])].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
      sortedBazar.forEach((b) => {
        if (!Array.isArray(b.items)) return;
        b.items.forEach((it) => {
          const rawName = String(it.name || '').trim();
          const price = U().safeNum(it.price);
          if (!rawName || price <= 0) return;
          const key = rawName.toLowerCase();
          const arr = itemHist.get(key) || { name: rawName, entries: [] };
          arr.entries.push({ price, qty: String(it.qty || '').trim(), date: b.date || '', buyer: b.buyerName || '' });
          itemHist.set(key, arr);
        });
      });

      const items = Array.from(itemHist.values()).map((obj) => {
        const latest = obj.entries[0];
        const prev = obj.entries[1] || null;
        const avg = H().round2(obj.entries.reduce((s, e) => s + e.price, 0) / obj.entries.length);
        const totalSpent = H().round2(obj.entries.reduce((s, e) => s + e.price, 0));
        const pct = (prev && prev.price > 0) ? Math.round(((latest.price - prev.price) / prev.price) * 100) : null;
        return { name: obj.name, count: obj.entries.length, latest, prev, avg, totalSpent, pct };
      }).sort((a, b) => b.totalSpent - a.totalSpent);

      const roseCnt = items.filter((x) => x.pct !== null && x.pct > 0).length;
      const fellCnt = items.filter((x) => x.pct !== null && x.pct < 0).length;

      U().openModal(ML('বাজার দর ও মূল্যবৃদ্ধি রাডার', 'Bazar Price Inflation Radar'), `
        <div class="no-translate" style="display:flex;flex-direction:column;gap:10px;">
          <button type="button" class="btn btn-secondary btn-sm" style="align-self:flex-start;" onclick="App.Mess.open('bazar')">‹ ${ML('বাজারে ফিরুন', 'Back to Bazar')}</button>

          <div class="v356-sum-grid">
            <div class="v356-sum-tile is-net"><span class="v356-st-lbl">${ML('মোট পণ্য', 'Tracked Items')}</span><strong class="v356-st-val">${U().toDigits(items.length)}</strong></div>
            <div class="v356-sum-tile is-exp"><span class="v356-st-lbl">${ML('দাম বেড়েছে', 'Price Up')}</span><strong class="v356-st-val">${U().toDigits(roseCnt)}</strong></div>
            <div class="v356-sum-tile is-inc"><span class="v356-st-lbl">${ML('দাম কমেছে', 'Price Down')}</span><strong class="v356-st-val">${U().toDigits(fellCnt)}</strong></div>
          </div>

          ${!items.length ? `
            <div class="v356-empty-card" style="padding:24px 14px;">
              <div class="v356-empty-title">${ML('বাজারের পণ্যের তালিকা এখনো নেই', 'No itemized bazar records yet')}</div>
              <div class="v356-empty-sub">${ML('বাজার যোগ করার সময় চাল, ডাল, ডিমের আলাদা দাম লিখলে এখানে স্বয়ংক্রিয়ভাবে দামের ওঠানামা দেখাবে।', 'Add itemized prices when logging bazar to automatically track inflation.')}</div>
            </div>
          ` : `
            <div class="v359-mem-list">
              ${items.slice(0, 25).map((it) => {
                const badgeHtml = it.pct === null
                  ? `<span class="v360-inf-pill is-neu">${ML('১ম বার', '1st buy')}</span>`
                  : (it.pct === 0
                    ? `<span class="v360-inf-pill is-neu">— 0%</span>`
                    : `<span class="v360-inf-pill ${it.pct > 0 ? 'is-up' : 'is-down'}">${it.pct > 0 ? '↑ +' : '↓ '}${it.pct}%</span>`);
                return `
                  <div class="v359-simple-row">
                    <div class="v359-mc-info">
                      <div class="v359-mc-name">
                        <span>${esc(it.name)}</span>
                        ${it.latest.qty ? `<span class="v359-settled-tag">${esc(it.latest.qty)}</span>` : ''}
                      </div>
                      <div class="v359-mc-sub">
                        ${ML('সর্বশেষ:', 'Last:')} <b>${esc(H().money(it.latest.price))}</b> (${esc(U().formatDateBn(it.latest.date))})
                        ${it.prev ? ` · ${ML('আগে:', 'Prev:')} ${esc(H().money(it.prev.price))}${it.prev.qty ? ' (' + esc(it.prev.qty) + ')' : ''}` : ''}
                        · ${ML('মোট:', 'Sum:')} ${esc(H().money(it.totalSpent))} (${U().toDigits(it.count)}×)
                      </div>
                    </div>
                    ${badgeHtml}
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      `);
    },

    /* =======================================================
       12. SMART BAZAR SHOPPING CHECKLIST -> 1-TAP CONVERT TO BAZAR (v3.6.0)
       ======================================================= */
    openShoppingChecklistModal() {
      const st = ST();
      const isEn = H().isMessEn ? H().isMessEn() : false;
      const ML = (bn, en) => (isEn ? en : bn);
      const esc = (s) => U().escapeHtml(String(s || ''));
      st.extras.shoppingChecklist = Array.isArray(st.extras.shoppingChecklist) ? st.extras.shoppingChecklist : [];
      const list = st.extras.shoppingChecklist;
      const priceHints = H().getLastItemPriceMap ? H().getLastItemPriceMap() : {};
      const quickItems = H().QUICK_ITEMS || ['চাল', 'ডাল', 'আলু', 'পেঁয়াজ', 'তেল', 'ডিম', 'সবজি', 'মাছ', 'মাংস', 'মসলা'];

      const checkedItems = list.filter((x) => x.done);
      const checkedSum = H().round2(checkedItems.reduce((s, x) => s + U().safeNum(x.price), 0));
      const allSum = H().round2(list.reduce((s, x) => s + U().safeNum(x.price), 0));

      U().openModal(ML('স্মার্ট বাজার চেকলিস্ট', 'Smart Bazar Shopping Checklist'), `
        <div class="no-translate" style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.open('bazar')">‹ ${ML('বাজারে ফিরুন', 'Back')}</button>
            ${list.length ? `<button type="button" class="btn btn-secondary btn-sm" onclick="App.MessPro.shareShoppingChecklist()">${H().SVG.share} ${ML('লিস্ট পাঠান', 'Share List')}</button>` : ''}
          </div>

          <div class="v356-sum-grid">
            <div class="v356-sum-tile is-net"><span class="v356-st-lbl">${ML('মোট আইটেম', 'Total Items')}</span><strong class="v356-st-val">${U().toDigits(list.length)}</strong></div>
            <div class="v356-sum-tile is-inc"><span class="v356-st-lbl">${ML('কেনা হয়েছে', 'Checked')}</span><strong class="v356-st-val">${U().toDigits(checkedItems.length)} · ${esc(H().money(checkedSum))}</strong></div>
            <div class="v356-sum-tile is-exp"><span class="v356-st-lbl">${ML('সম্ভাব্য মোট', 'Est. Total')}</span><strong class="v356-st-val">${esc(H().money(allSum))}</strong></div>
          </div>

          <!-- 1-Tap Quick Add Chips (auto-fills last price!) -->
          <div class="chip-bar" style="margin:0;">
            ${quickItems.slice(0, 10).map((q) => `<button type="button" class="chip" onclick="App.MessPro.quickAddShopItem('${esc(q)}')">+ ${esc(q)}</button>`).join('')}
          </div>

          <form id="v360-shop-add" class="v360-gen-card" style="margin:0;">
            <div style="display:grid;grid-template-columns:1.4fr 0.8fr 0.8fr;gap:6px;margin-bottom:7px;">
              <input type="text" id="v360-si-name" class="form-control" style="min-height:36px;padding:4px 8px;font-size:0.82rem;" placeholder="${ML('পণ্যের নাম', 'Item name')}" required />
              <input type="text" id="v360-si-qty" class="form-control" style="min-height:36px;padding:4px 8px;font-size:0.8rem;" placeholder="${ML('পরিমাণ', 'Qty')}" />
              <input type="number" step="any" min="0" id="v360-si-price" class="form-control" style="min-height:36px;padding:4px 8px;font-size:0.82rem;" placeholder="৳" />
            </div>
            <button type="submit" class="btn btn-primary btn-sm btn-block">+ ${ML('চেকলিস্টে যোগ করুন', 'Add to Checklist')}</button>
          </form>

          <div class="v359-mem-list">
            ${list.map((it) => `
              <div class="v359-simple-row" style="${it.done ? 'opacity:0.74;border-color:rgba(16,185,129,0.4);' : ''}">
                <input type="checkbox" ${it.done ? 'checked' : ''} onchange="App.MessPro.toggleShopItem('${esc(it.id)}')" style="width:19px;height:19px;flex-shrink:0;cursor:pointer;" />
                <div class="v359-mc-info" style="cursor:pointer;" onclick="App.MessPro.toggleShopItem('${esc(it.id)}')">
                  <div class="v359-mc-name" style="${it.done ? 'text-decoration:line-through;' : ''}"><span>${esc(it.name)}</span>${it.qty ? `<span class="v359-settled-tag">${esc(it.qty)}</span>` : ''}</div>
                  <div class="v359-mc-sub">${it.price > 0 ? esc(H().money(it.price)) : ML('দাম সেট করা নেই', 'No price set')}</div>
                </div>
                <input type="number" step="any" min="0" value="${it.price || ''}" placeholder="৳" class="form-control" style="width:74px;min-height:32px;padding:3px 6px;font-size:0.8rem;text-align:right;flex-shrink:0;" onchange="App.MessPro.updateShopItemPrice('${esc(it.id)}', this.value)" />
                <button type="button" class="v359-act-pill is-del" onclick="App.MessPro.deleteShopItem('${esc(it.id)}')">✕</button>
              </div>
            `).join('') || `<div class="v356-empty-card" style="padding:20px 12px;"><div class="v356-empty-title">${ML('বাজারের চেকলিস্ট খালি', 'Shopping list is empty')}</div><div class="v356-empty-sub">${ML('ওপরের চিপ বা ফর্ম থেকে পণ্য যোগ করুন—বাজারে গিয়ে টিক দিয়ে ১ ক্লিকেই মেস বাজারে সেভ করতে পারবেন।', 'Add items above, check them off at the market, and convert to a Mess Bazar entry in 1 tap.')}</div></div>`}
          </div>

          ${checkedItems.length ? `
            <button type="button" class="btn btn-primary btn-block" onclick="App.MessPro.convertCheckedToBazar()">
              ✓ ${ML(`টিক দেওয়া ${checkedItems.length}টি পণ্য মেস বাজারে কনভার্ট করুন →`, `Convert ${checkedItems.length} Checked Items to Bazar →`)}
            </button>
          ` : ''}
        </div>
      `);

      const nInp = document.getElementById('v360-si-name');
      const pInp = document.getElementById('v360-si-price');
      const qInp = document.getElementById('v360-si-qty');
      if (nInp) {
        nInp.oninput = () => {
          const h = priceHints[nInp.value.trim().toLowerCase()];
          if (h && pInp && !pInp.value) pInp.value = h.price || '';
          if (h && qInp && !qInp.value && h.qty) qInp.value = h.qty;
        };
      }
      const f = document.getElementById('v360-shop-add');
      if (f) {
        f.onsubmit = async (e) => {
          e.preventDefault();
          const name = String(nInp.value || '').trim();
          if (!name) return;
          st.extras.shoppingChecklist.push({
            id: U().uid('msi'),
            name,
            qty: String((qInp && qInp.value) || '').trim(),
            price: H().round2((pInp && pInp.value) || 0),
            done: false
          });
          await M().saveExtras();
          this.openShoppingChecklistModal();
        };
      }
    },

    async quickAddShopItem(name) {
      const st = ST();
      st.extras.shoppingChecklist = Array.isArray(st.extras.shoppingChecklist) ? st.extras.shoppingChecklist : [];
      const priceHints = H().getLastItemPriceMap ? H().getLastItemPriceMap() : {};
      const hint = priceHints[String(name || '').trim().toLowerCase()];
      st.extras.shoppingChecklist.push({
        id: U().uid('msi'),
        name: String(name || '').trim(),
        qty: (hint && hint.qty) || '',
        price: (hint && hint.price) ? H().round2(hint.price) : 0,
        done: false
      });
      await M().saveExtras();
      U().haptic(7);
      this.openShoppingChecklistModal();
    },

    async toggleShopItem(id) {
      const st = ST();
      const it = (st.extras.shoppingChecklist || []).find((x) => x.id === id);
      if (!it) return;
      it.done = !it.done;
      await M().saveExtras();
      U().haptic(6);
      this.openShoppingChecklistModal();
    },

    async updateShopItemPrice(id, val) {
      const st = ST();
      const it = (st.extras.shoppingChecklist || []).find((x) => x.id === id);
      if (!it) return;
      it.price = H().round2(val);
      await M().saveExtras();
      this.openShoppingChecklistModal();
    },

    async deleteShopItem(id) {
      const st = ST();
      st.extras.shoppingChecklist = (st.extras.shoppingChecklist || []).filter((x) => x.id !== id);
      await M().saveExtras();
      this.openShoppingChecklistModal();
    },

    shareShoppingChecklist() {
      const st = ST();
      const list = st.extras.shoppingChecklist || [];
      if (!list.length) return;
      const isEn = H().isMessEn ? H().isMessEn() : false;
      const ML = (bn, en) => (isEn ? en : bn);
      const lines = [
        `🛒 *${st.config.messName} — ${ML('আজকের বাজার লিস্ট', 'Bazar Shopping List')}*`,
        '',
        ...list.map((it, i) => `${it.done ? '✅' : '⬜'} ${i + 1}. ${it.name}${it.qty ? ' (' + it.qty + ')' : ''}${it.price > 0 ? ' — ' + U().formatMoneyVisible(it.price) : ''}`)
      ];
      H().shareText(lines.join('\n'));
    },

    async convertCheckedToBazar() {
      const st = ST();
      const list = st.extras.shoppingChecklist || [];
      const checked = list.filter((x) => x.done);
      if (!checked.length) return;
      const prefill = checked.map((x) => ({ name: x.name, qty: x.qty || '', price: x.price || '' }));
      const checkedIds = checked.map((x) => x.id);
      U().haptic(12);
      M().openBazarForm(null, prefill, checkedIds);
    },

    /* =======================================================
       13. OFFICIAL PRINTABLE A4 PDF MESS AUDIT STATEMENT (v3.6.0)
       ======================================================= */
    exportMessPdfStatement() {
      const st = ST();
      const calc = M().calculateMonth(st.monthKey);
      const isEn = H().isMessEn ? H().isMessEn() : false;
      const ML = (bn, en) => (isEn ? en : bn);
      const esc = (s) => U().escapeHtml(String(s || ''));
      const fmtM = (v) => U().formatMoneyVisible(v);
      const transfers = H().computeOptimalSettlements ? H().computeOptimalSettlements(calc.memberStats) : [];
      const monthTitle = H().formatMessMonthLabel ? H().formatMessMonthLabel(calc.ym) : U().formatMonthBn(calc.ym);

      const htmlDoc = `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'bn'}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${esc(st.config.messName)} — ${esc(monthTitle)} Audit Statement</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; }
  body { font-family: "Hind Siliguri", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; margin: 0; padding: 18px; background: #ffffff; font-size: 12.5px; line-height: 1.45; }
  .hdr { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 14px; gap: 12px; }
  .hdr h1 { margin: 0; font-size: 20px; color: #064e3b; }
  .hdr .sub { font-size: 12px; color: #475569; margin-top: 3px; }
  .hdr-r { text-align: right; font-size: 11.5px; color: #334155; }
  .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 14px; }
  .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 10px; background: #f8fafc; }
  .kpi span { display: block; font-size: 10.5px; color: #64748b; }
  .kpi strong { font-size: 15px; color: #0f172a; }
  h2 { font-size: 13.5px; margin: 14px 0 6px; color: #0f172a; border-left: 3px solid #0f766e; padding-left: 8px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 11.5px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 7px; text-align: left; }
  th { background: #f1f5f9; font-weight: 700; color: #1e293b; }
  .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .ok { color: #059669; font-weight: 700; }
  .bad { color: #dc2626; font-weight: 700; }
  .sig-row { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; margin-top: 30px; padding-top: 8px; }
  .sig-box { border-top: 1px solid #475569; padding-top: 5px; font-size: 11px; color: #475569; text-align: center; }
  .foot { margin-top: 18px; text-align: center; font-size: 10.5px; color: #94a3b8; border-top: 1px dashed #e2e8f0; padding-top: 8px; }
</style>
</head>
<body>
  <div class="hdr">
    <div>
      <h1>${esc(st.config.messName || 'Ortho Lipi Mess')}</h1>
      <div class="sub">${ML('অফিশিয়াল মাসিক মেস অডিট স্টেটমেন্ট', 'Official Monthly Mess Audit Statement')} · <strong>${esc(monthTitle)}</strong></div>
    </div>
    <div class="hdr-r">
      <div>${ML('ম্যানেজার:', 'Manager:')} <strong>${esc(st.config.managerName || '—')}</strong></div>
      ${st.config.paymentNumber ? `<div>${ML('পেমেন্ট নম্বর:', 'Payment No:')} <strong>${esc(st.config.paymentNumber)}</strong></div>` : ''}
      <div>${ML('প্রস্তুতির তারিখ:', 'Generated:')} ${esc(U().todayISO())}</div>
    </div>
  </div>

  <div class="kpi-grid">
    <div class="kpi"><span>${ML('মিল রেট', 'Meal Rate')}</span><strong>${esc(fmtM(calc.mealRate))}</strong></div>
    <div class="kpi"><span>${ML('মোট মিল', 'Total Meals')}</span><strong>${esc(H().fmtMeal(calc.totalMeals))}</strong></div>
    <div class="kpi"><span>${ML('মোট জমা', 'Total Deposits')}</span><strong class="ok">${esc(fmtM(calc.totalDeposits))}</strong></div>
    <div class="kpi"><span>${ML('হাতে ক্যাশ', 'Cash in Hand')}</span><strong class="${calc.cashInHand >= 0 ? 'ok' : 'bad'}">${esc(fmtM(calc.cashInHand))}</strong></div>
  </div>

  <h2>${ML('১. সদস্যভিত্তিক চূড়ান্ত হিসাব', '1. Member-Wise Final Statement')}</h2>
  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>${ML('সদস্য', 'Member')}</th>
        <th class="num">${ML('মিল', 'Meals')}</th>
        <th class="num">${ML('মিল বিল', 'Meal Cost')}</th>
        <th class="num">${ML('কমন/বিল', 'Other/Bills')}</th>
        <th class="num">${ML('মোট বিল', 'Total Bill')}</th>
        <th class="num">${ML('জমা', 'Deposit')}</th>
        <th class="num">${ML('চূড়ান্ত অবস্থা', 'Balance')}</th>
      </tr>
    </thead>
    <tbody>
      ${calc.memberStats.map((ms, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${esc(ms.member.name)}</strong>${ms.settled ? ' ✓' : ''}</td>
          <td class="num">${esc(H().fmtMeal(ms.meals))}</td>
          <td class="num">${esc(fmtM(ms.mealCost))}</td>
          <td class="num">${esc(fmtM(H().round2(ms.fixedShare + ms.extraOther)))}</td>
          <td class="num"><strong>${esc(fmtM(ms.totalBill))}</strong></td>
          <td class="num">${esc(fmtM(ms.deposit))}</td>
          <td class="num ${ms.balance >= 0 ? 'ok' : 'bad'}">${ms.balance >= 0 ? ML('পাবে ', 'Gets ') : ML('দিবে ', 'Owes ')}${esc(fmtM(Math.abs(ms.balance)))}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  ${transfers.length ? `
    <h2>${ML('২. স্মার্ট নিষ্পত্তি প্ল্যান (সর্বনিম্ন লেনদেন)', '2. Optimal Settlement Plan')}</h2>
    <table>
      <thead><tr><th>#</th><th>${ML('যিনি দেবেন', 'From (Debtor)')}</th><th>${ML('যিনি পাবেন', 'To (Creditor)')}</th><th class="num">${ML('পরিমাণ', 'Amount')}</th></tr></thead>
      <tbody>
        ${transfers.map((tr, i) => `<tr><td>${i + 1}</td><td>${esc(tr.from.name)}</td><td>${esc(tr.to.name)}</td><td class="num"><strong>${esc(fmtM(tr.amount))}</strong></td></tr>`).join('')}
      </tbody>
    </table>
  ` : ''}

  <h2>${ML('৩. বাজার ও খরচের সারসংক্ষেপ', '3. Bazar & Expense Summary')}</h2>
  <table>
    <thead><tr><th>${ML('খাত', 'Expense Category')}</th><th class="num">${ML('পরিমাণ', 'Amount')}</th></tr></thead>
    <tbody>
      <tr><td>${ML('মিল বাজার', 'Meal Bazar')}</td><td class="num">${esc(fmtM(calc.totalBazar))}</td></tr>
      <tr><td>${ML('অন্যান্য / কমন ও নির্দিষ্ট খরচ', 'Common & Special Expenses')}</td><td class="num">${esc(fmtM(H().round2(calc.totalCommonExpense + calc.totalSpecificExpense)))}</td></tr>
      <tr><td>${ML('ফিক্সড বিলসমূহ', 'Fixed Bills')}</td><td class="num">${esc(fmtM(calc.totalFixedBills))}</td></tr>
      ${calc.totalUnpaidCredit > 0 ? `<tr><td>${ML('দোকান বাকি (অপরিশোধিত)', 'Unpaid Shop Credit')}</td><td class="num bad">${esc(fmtM(calc.totalUnpaidCredit))}</td></tr>` : ''}
      <tr><td><strong>${ML('সর্বমোট মাসিক খরচ', 'Grand Total Monthly Expense')}</strong></td><td class="num"><strong>${esc(fmtM(calc.totalExpense))}</strong></td></tr>
    </tbody>
  </table>

  <div class="sig-row">
    <div class="sig-box">${ML('মেস ম্যানেজারের স্বাক্ষর ও তারিখ', 'Mess Manager Signature & Date')}</div>
    <div class="sig-box">${ML('সদস্য / অডিট প্রতিনিধির স্বাক্ষর', 'Member / Audit Representative Signature')}</div>
  </div>
  <div class="foot">Generated offline by Ortho Lipi Executive Mess Pro · ${esc(U().todayISO())}</div>
</body>
</html>`;

      /* Open inside battle-tested In-App Fullscreen PDF Viewer Overlay (Android Hardware-Back Safe!) */
      const oldOv = document.getElementById('v30-pdf-viewer-overlay');
      if (oldOv) oldOv.remove();
      const ov = document.createElement('div');
      ov.id = 'v30-pdf-viewer-overlay';
      ov.className = 'v30-pdf-viewer-overlay no-translate';
      ov.innerHTML = `
        <div class="v30-pdf-topbar">
          <button type="button" class="v30-pdf-back-btn" id="v360-mpdf-back">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            <span>${ML('ফিরে যান', 'Back')}</span>
          </button>
          <div class="v30-pdf-actions">
            <button type="button" class="btn btn-primary btn-sm" id="v360-mpdf-print">${ML('প্রিন্ট / PDF সেভ', 'Print / Save PDF')}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="v360-mpdf-dl">${ML('HTML সেভ', 'Save HTML')}</button>
          </div>
        </div>
        <iframe id="v360-mpdf-frame" class="v30-pdf-frame" title="Mess Audit Statement"></iframe>
      `;
      document.body.appendChild(ov);
      const frame = document.getElementById('v360-mpdf-frame');
      if (frame) frame.srcdoc = htmlDoc;

      const closeOv = () => { const el = document.getElementById('v30-pdf-viewer-overlay'); if (el) el.remove(); };
      document.getElementById('v360-mpdf-back').onclick = closeOv;
      document.getElementById('v360-mpdf-print').onclick = () => {
        try {
          if (frame && frame.contentWindow) { frame.contentWindow.focus(); frame.contentWindow.print(); return; }
        } catch (_) {}
        U().downloadFile(`Mess_Audit_${calc.ym}.html`, htmlDoc, 'text/html;charset=utf-8;');
        U().toast(ML('অফিশিয়াল স্টেটমেন্ট সেভ হয়েছে — ব্রাউজারে খুলে PDF প্রিন্ট করুন', 'Statement saved — open in browser to Print PDF'));
      };
      document.getElementById('v360-mpdf-dl').onclick = () => {
        U().downloadFile(`Mess_Audit_${calc.ym}.html`, htmlDoc, 'text/html;charset=utf-8;');
        U().toast(ML('অফিশিয়াল A4 স্টেটমেন্ট ডাউনলোড হয়েছে', 'Official A4 statement downloaded'));
      };
    }

  };
})();
