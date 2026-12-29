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
      const wj = st.extras.waterJars[st.monthKey] || { count: 0, pricePerJar: 40 };
      const stockCnt = (st.extras.stocks || []).length;
      const assetCnt = (st.extras.assets || []).length;
      const lfCnt = (st.extras.loansFines || []).filter((x) => (x.monthKey || String(x.date || '').slice(0, 7)) === st.monthKey).length;

      U().openModal('মেস প্রো টুলস', `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
          <button type="button" class="btn btn-primary btn-sm" onclick="App.MessPro.openCashbook()">💵 ম্যানেজার ক্যাশবুক</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="App.MessPro.openExpenseAnalytics()">📊 খাতভিত্তিক গ্রাফ</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.MessPro.openMonthlyExpenseSheetCard()">🧾 মাসিক খরচ শিট</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openAutoAudit()">🔍 অটো অডিট</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.MessPro.openStocksModal()">⛽ গ্যাস/চাল স্টক (${U().toDigits(stockCnt)})</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.MessPro.openAssetsModal()">🧊 যৌথ সম্পদ (${U().toDigits(assetCnt)})</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.MessPro.openLoansFinesModal()">⚖️ লোন ও জরিমানা (${U().toDigits(lfCnt)})</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.MessPro.openMessBackupModal()">💾 শুধু মেস ব্যাকআপ</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openSubMeter()">⚡ সাব-মিটার ক্যালক</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openWaterJar()">💧 পানির জার (${U().toDigits(wj.count)})</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openMaidLog()">🧹 বুয়ার অনুপস্থিতি</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openContacts()">📞 জরুরি নম্বর</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openToLetGenerator()">📢 টু-লেট পোস্ট</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Mess.openMessSwitcher()">🔄 মাল্টি মেস (${U().toDigits(st.messList.length)})</button>
          <button type="button" class="btn btn-primary btn-sm" style="grid-column:span 2;" onclick="App.Mess.shareHandoverReport()">📋 ম্যানেজার হ্যান্ডওভার রিপোর্ট</button>
        </div>
        <button type="button" class="btn btn-secondary btn-block" onclick="App.Mess.open()">‹ মেস ড্যাশবোর্ডে ফিরুন</button>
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
    }
  };
})();