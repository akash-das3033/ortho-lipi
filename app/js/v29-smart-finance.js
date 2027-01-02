/* =========================================================
   অর্থলিপি v2.9 Final — Smart Finance & Analytics Suite
   • bKash/Nagad/Rocket/Bank Offline SMS Auto-Parser
   • Bangla Voice-to-Expense (+ Smart Sentence Fallback)
   • 50-Item Transaction Pagination (Load More)
   • Floating-Point Precision & Leap-Year/31st Recurring Fix
   • Debt Installment Ledger + Shareable Statement
   • Monthly Category Comparison & Spending Forecast
   • Financial Health Score (0-100) & Calendar No-Spend Days
   • Wallet Low-Balance Alerts (Connected to Notification Bell)
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;

  function round2(n) {
    const v = Number(n);
    return Number.isFinite(v) ? Math.round((v + Number.EPSILON) * 100) / 100 : 0;
  }

  /* =======================================================
     1. MATH PRECISION & LEAP-YEAR / 31ST DATE EDGE-CASE FIX
     ======================================================= */
  function installMathAndDateHardening() {
    if (S() && !S()._v29PrecisionPatched) {
      S()._v29PrecisionPatched = true;
      const origWalBal = S().getWalletBalance.bind(S());
      S().getWalletBalance = function (walletId) {
        return round2(origWalBal(walletId));
      };
      const origTotalBal = S().getTotalBalance.bind(S());
      S().getTotalBalance = function () {
        return round2(origTotalBal());
      };
      const origMonthSum = S().getMonthSummary.bind(S());
      S().getMonthSummary = function (monthKey) {
        const res = origMonthSum(monthKey);
        return {
          income: round2(res.income),
          expense: round2(res.expense),
          net: round2(res.income - res.expense),
          count: res.count
        };
      };
    }

    if (App.Core && !App.Core._v29DatePatched) {
      App.Core._v29DatePatched = true;
      App.Core.advanceRecurringDate = function (isoDate, frequency, anchorDay = null) {
        const d = this.parseISOLocal(isoDate);
        if (frequency === 'daily') {
          d.setDate(d.getDate() + 1);
        } else if (frequency === 'weekly') {
          d.setDate(d.getDate() + 7);
        } else {
          const targetDay = anchorDay || d.getDate();
          const nextY = d.getFullYear();
          const nextM = d.getMonth() + 1;
          const maxDay = new Date(nextY, nextM + 1, 0).getDate();
          const finalDate = new Date(nextY, nextM, Math.min(targetDay, maxDay));
          return this.toISOLocal(finalDate);
        }
        return this.toISOLocal(d);
      };

      const origProcessRec = App.Core.processDueRecurring.bind(App.Core);
      App.Core.processDueRecurring = async function () {
        (S().recurring || []).forEach((r) => {
          if (r.nextDueDate && !r.anchorDay) {
            r.anchorDay = Number(String(r.nextDueDate).slice(8, 10)) || 1;
          }
        });
        const origAdv = this.advanceRecurringDate.bind(this);
        for (const rec of (S().recurring || [])) {
          if (!rec.enabled || !rec.nextDueDate) continue;
          const today = U().todayISO();
          let guard = 0;
          let updated = false;
          while (rec.nextDueDate <= today && guard < 12) {
            const wallets = S().wallets.filter((w) => w.accountId === rec.accountId);
            const walletId = wallets.some((w) => w.id === rec.walletId) ? rec.walletId : (wallets[0] ? wallets[0].id : '');
            if (!walletId) break;
            const tx = {
              id: U().uid('tx'),
              accountId: rec.accountId,
              type: rec.type,
              amount: round2(rec.amount),
              categoryId: rec.categoryId,
              walletId,
              date: rec.nextDueDate,
              note: `${rec.title} (অটো রিপিট)`,
              tags: App.Premium ? App.Premium.extractTags(rec.title) : [],
              createdAt: new Date().toISOString()
            };
            await DB().put('transactions', tx);
            S().transactions.unshift(tx);
            rec.nextDueDate = origAdv(rec.nextDueDate, rec.frequency, rec.anchorDay);
            updated = true;
            guard++;
          }
          if (updated) await DB().put('recurring', rec);
        }
        S().transactions.sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));
        return origProcessRec();
      };
    }
  }

  /* =======================================================
     2. OFFLINE MFS / BANK SMS AUTO-PARSER (bKash/Nagad/Rocket/Bank)
     ======================================================= */
  function findMatchingWalletId(providerHint) {
    const wallets = S().getAccountWallets();
    if (!wallets.length) return '';
    const map = {
      bkash: ['বিকাশ', 'bkash'],
      nagad: ['নগদ', 'nagad'],
      rocket: ['রকেট', 'rocket', 'dbbl'],
      upay: ['উপায়', 'উপায়', 'upay'],
      bank: ['ব্যাংক', 'bank', 'card', 'কার্ড'],
      cash: ['নগদ টাকা', 'ক্যাশ', 'cash', 'পকেট', 'হাতে']
    };
    const keys = map[providerHint] || [];
    for (const k of keys) {
      const found = wallets.find((w) => String(w.name || '').toLowerCase().includes(k));
      if (found) return found.id;
    }
    return '';
  }

  function parseBangladeshiSMS(rawText) {
    const text = U().normalizeDigits(String(rawText || '')).trim();
    if (!text) return null;
    const low = text.toLowerCase();

    /* ১. প্রোভাইডার / ওয়ালেট শনাক্তকরণ */
    let provider = '';
    if (/bkash|বিকাশ/.test(low)) provider = 'bkash';
    else if (/nagad|নগদ/.test(low)) provider = 'nagad';
    else if (/rocket|রকেট|dbbl/.test(low)) provider = 'rocket';
    else if (/upay|উপায়|উপায়/.test(low)) provider = 'upay';
    else if (/bank|a\/c|acct|card|visa|mastercard|citytouch|islami|brac|dutch-bangla|sonali|ebl/.test(low)) provider = 'bank';

    /* ২. ধরন (Income vs Expense) */
    const incomeRe = /(received|cash[\s-]*in|credited|deposit|add money|refund|salary|পাইছি|পেয়েছি|পেয়েছি|আসছে|জমা হয়েছে|জমা হয়েছে)/i;
    const expenseRe = /(sent|send money|cash[\s-]*out|payment|paid|debited|withdraw|purchase|recharge|flexiload|bill|fee|charge|খরচ|দিয়েছি|দিয়েছি|কাটছে|কিনেছি)/i;
    let type = 'expense';
    if (incomeRe.test(low) && !/(send money|cash[\s-]*out|payment of|debited|paid tk)/i.test(low)) {
      type = 'income';
    } else if (expenseRe.test(low)) {
      type = 'expense';
    }

    /* ৩. টাকার পরিমাণ বের করা (Balance বাদ দিয়ে আসল Transaction Amount) */
    const withoutBal = text.replace(/(?:balance|bal|avail(?:able)?\s*bal(?:ance)?|ব্যালেন্স)[^0-9]{0,12}(?:tk|bdt|৳)?\s*[\d,]+(?:\.\d{1,2})?/gi, '');
    const amtMatch =
      withoutBal.match(/(?:tk\.?|bdt|৳)\s*([\d,]+(?:\.\d{1,2})?)/i) ||
      withoutBal.match(/([\d,]+(?:\.\d{1,2})?)\s*(?:tk\.?|bdt|taka|টাকা|৳)/i) ||
      withoutBal.match(/(?:amount|of)\s*[:\-]?\s*([\d,]+(?:\.\d{1,2})?)/i) ||
      withoutBal.match(/\b(\d[\d,]*(?:\.\d{1,2})?)\b/);

    const amount = amtMatch ? round2(Number(amtMatch[1].replace(/,/g, ''))) : 0;

    /* ৪. TrxID বের করা */
    const trxMatch = text.match(/(?:trxid|txnid|trx\s*id|txn\s*id|trnx|ref(?:erence)?)\s*[:#\-]?\s*([A-Z0-9]{5,20})/i);
    const trxId = trxMatch ? trxMatch[1].toUpperCase() : '';

    /* ৫. প্রাপক / প্রেরক / বিবরণ তৈরি */
    const partyMatch = text.match(/(?:from|to|at)\s+([A-Za-z0-9\u0980-\u09FF._\-\s]{2,28}?)(?=\s*(?:on|at|fee|balance|trx|txn|ref|\.|\,|$))/i);
    const party = partyMatch ? partyMatch[1].trim() : '';

    const provNames = { bkash: 'বিকাশ', nagad: 'নগদ', rocket: 'রকেট', upay: 'উপায়', bank: 'ব্যাংক' };
    const actionLbl = type === 'income' ? 'প্রাপ্তি' : (/recharge|রিচার্জ/i.test(low) ? 'রিচার্জ' : /cash[\s-]*out/i.test(low) ? 'ক্যাশ আউট' : /payment/i.test(low) ? 'পেমেন্ট' : 'লেনদেন');
    const noteParts = [
      provNames[provider] ? `${provNames[provider]} ${actionLbl}` : actionLbl,
      party ? `(${party})` : '',
      trxId ? `TrxID: ${trxId}` : ''
    ].filter(Boolean);

    return {
      amount,
      type,
      provider,
      walletId: findMatchingWalletId(provider),
      trxId,
      note: noteParts.join(' ')
    };
  }

  /* =======================================================
     3. BANGLA VOICE-TO-EXPENSE & SMART SENTENCE PARSER
     ======================================================= */
  const BN_WORD_NUMS = [
    ['পাঁচ হাজার', 5000], ['তিন হাজার', 3000], ['দুই হাজার', 2000], ['এক হাজার', 1000], ['হাজার', 1000],
    ['পাঁচশ', 500], ['পাঁচশো', 500], ['চারশ', 400], ['তিনশ', 300], ['দুইশ', 200], ['দুশ', 200],
    ['দেড়শ', 150], ['দেড়শ', 150], ['একশ', 100], ['একশো', 100], ['আশি', 80], ['সত্তর', 70],
    ['ষাট', 60], ['পঞ্চাশ', 50], ['চল্লিশ', 40], ['ত্রিশ', 30], ['পঁচিশ', 25], ['বিশ', 20], ['পনেরো', 15], ['দশ', 10]
  ];

  function parseNaturalBanglaEntry(sentence) {
    const raw = U().normalizeDigits(String(sentence || '')).trim();
    if (!raw) return null;
    const low = raw.toLowerCase();

    let amount = 0;
    const numMatch = raw.match(/(\d+(?:\.\d{1,2})?)/);
    if (numMatch) {
      amount = round2(Number(numMatch[1]));
    } else {
      for (const [w, val] of BN_WORD_NUMS) {
        if (raw.includes(w)) { amount = val; break; }
      }
    }

    const isIncome = /(আয়|আয়|বেতন|টিউশনি|পাইছি|পেয়েছি|পেয়েছি|বোনাস|আব্বু দিছে|আম্মু দিছে|বাসা থেকে|salary|income|received)/i.test(low);
    const type = isIncome ? 'income' : 'expense';

    let provider = '';
    if (/বিকাশ|bkash/.test(low)) provider = 'bkash';
    else if (/নগদ|nagad/.test(low)) provider = 'nagad';
    else if (/রকেট|rocket/.test(low)) provider = 'rocket';
    else if (/ব্যাংক|bank/.test(low)) provider = 'bank';

    const cleanNote = raw
      .replace(/(\d+(?:\.\d{1,2})?)/g, '')
      .replace(/\b(টাকা|taka|tk|bdt|আজ|আজকে|খরচ|হয়েছে|হয়েছে|করছি|করেছি|দিছি|দিয়েছি|দিয়েছি)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim() || raw;

    return {
      amount,
      type,
      walletId: findMatchingWalletId(provider),
      note: cleanNote
    };
  }

  function applyParsedToTxForm(parsed) {
    if (!parsed) return;
    const typeSeg = document.getElementById('tx-type-segment');
    if (typeSeg && parsed.type) {
      const btn = typeSeg.querySelector(`.segment-btn[data-type="${parsed.type}"]`);
      if (btn) btn.click();
    }
    const amtEl = document.getElementById('tx-amount');
    if (amtEl && parsed.amount > 0) amtEl.value = String(parsed.amount);

    const walEl = document.getElementById('tx-wallet');
    if (walEl && parsed.walletId && Array.from(walEl.options).some((o) => o.value === parsed.walletId)) {
      walEl.value = parsed.walletId;
    }

    const noteEl = document.getElementById('tx-note');
    if (noteEl && parsed.note) {
      noteEl.value = parsed.note;
      noteEl.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  function injectSmartInputBarInTxForm() {
    const form = document.getElementById('tx-form');
    if (!form || document.getElementById('v29-smart-input-bar')) return;

    const bar = document.createElement('div');
    bar.id = 'v29-smart-input-bar';
    bar.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;';
    bar.innerHTML = `
      <button type="button" id="v29-sms-paste-btn" class="btn btn-secondary btn-sm" style="min-height:36px;font-size:0.8rem;border-color:var(--primary);color:var(--primary);">📩 SMS পেস্ট</button>
      <button type="button" id="v29-voice-btn" class="btn btn-secondary btn-sm" style="min-height:36px;font-size:0.8rem;border-color:#7c3aed;color:#7c3aed;">🎤 বাংলা ভয়েস</button>
    `;

    const seg = document.getElementById('tx-type-segment');
    if (seg) seg.insertAdjacentElement('afterend', bar);
    else form.prepend(bar);

    /* SMS পেস্ট পপআপ/ইনলাইন বক্স */
    document.getElementById('v29-sms-paste-btn').onclick = async () => {
      let clip = '';
      if (navigator.clipboard && navigator.clipboard.readText) {
        try { clip = await navigator.clipboard.readText(); } catch (_) {}
      }
      if (clip && /(tk|bdt|৳|trxid|bkash|nagad|rocket|bank)/i.test(clip)) {
        const parsed = parseBangladeshiSMS(clip);
        if (parsed && parsed.amount > 0) {
          applyParsedToTxForm(parsed);
          U().haptic(14);
          U().toast(`SMS থেকে ৳${parsed.amount} অটো বসানো হয়েছে!`);
          return;
        }
      }
      toggleInlineHelperBox(bar, 'sms', clip);
    };

    /* বাংলা ভয়েস বাটন */
    document.getElementById('v29-voice-btn').onclick = () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        toggleInlineHelperBox(bar, 'voice', '');
        return;
      }
      try {
        const recog = new SR();
        recog.lang = 'bn-BD';
        recog.interimResults = false;
        recog.maxAlternatives = 1;
        const vBtn = document.getElementById('v29-voice-btn');
        const oldTxt = vBtn.textContent;
        vBtn.textContent = '🔴 শুনছি... বলুন';
        recog.onresult = (ev) => {
          const spoken = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
          vBtn.textContent = oldTxt;
          if (spoken) {
            const parsed = parseNaturalBanglaEntry(spoken);
            applyParsedToTxForm(parsed);
            U().haptic(14);
            U().toast(`শোনা হয়েছে: "${spoken}"`);
          }
        };
        recog.onerror = () => {
          vBtn.textContent = oldTxt;
          toggleInlineHelperBox(bar, 'voice', '');
        };
        recog.onend = () => { vBtn.textContent = oldTxt; };
        recog.start();
      } catch (_) {
        toggleInlineHelperBox(bar, 'voice', '');
      }
    };
  }

  function toggleInlineHelperBox(anchorEl, mode, prefill) {
    const existing = document.getElementById('v29-inline-parser-box');
    if (existing) {
      const same = existing.dataset.mode === mode;
      existing.remove();
      if (same) return;
    }
    const box = document.createElement('div');
    box.id = 'v29-inline-parser-box';
    box.dataset.mode = mode;
    box.className = 'card';
    box.style.cssText = 'padding:10px;margin-bottom:10px;background:var(--surface-2);border-color:var(--primary);';
    const isSms = mode === 'sms';
    box.innerHTML = `
      <div style="font-size:0.78rem;font-weight:700;margin-bottom:6px;">
        ${isSms ? '📩 বিকাশ / নগদ / রকেট / ব্যাংক SMS পেস্ট করুন:' : '🎤 বাংলায় লিখুন বা কিবোর্ডের মাইক চেপে বলুন:'}
      </div>
      <textarea id="v29-parser-ta" class="form-control" style="min-height:66px;font-size:0.84rem;margin-bottom:8px;" placeholder="${isSms ? 'যেমন: Cash Out Tk 500.00 to 017... TrxID ABC12345' : 'যেমন: আজ রিকশা ভাড়া ৫০ টাকা'}">${U().escapeHtml(prefill || '')}</textarea>
      <div style="display:flex;gap:6px;">
        <button type="button" id="v29-parser-go" class="btn btn-primary btn-sm" style="flex:1;">অটো পূরণ করুন ✓</button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('v29-inline-parser-box').remove()">বন্ধ</button>
      </div>
    `;
    anchorEl.insertAdjacentElement('afterend', box);
    const ta = document.getElementById('v29-parser-ta');
    if (ta) ta.focus();
    document.getElementById('v29-parser-go').onclick = () => {
      const txt = (ta ? ta.value : '').trim();
      if (!txt) { U().toast('আগে টেক্সট পেস্ট বা লিখুন'); return; }
      const parsed = isSms ? parseBangladeshiSMS(txt) : parseNaturalBanglaEntry(txt);
      if (parsed && (parsed.amount > 0 || parsed.note)) {
        applyParsedToTxForm(parsed);
        box.remove();
        U().haptic(14);
        U().toast(parsed.amount > 0 ? `৳${parsed.amount} অটো বসানো হয়েছে!` : 'বিবরণ বসানো হয়েছে');
      } else {
        U().toast('টাকার পরিমাণ খুঁজে পাওয়া যায়নি');
      }
    };
  }

  /* =======================================================
     4. TRANSACTION PAGINATION (50 PER PAGE — LOAD MORE)
     ======================================================= */
  let txPageLimit = 50;
  let lastTxFilterSig = '';

  function installTransactionPagination() {
    if (!App.Finance || typeof App.Finance.renderTransactions !== 'function') return;
    const origRenderTx = App.Finance.renderTransactions.bind(App.Finance);

    App.Finance.renderTransactions = function () {
      const filtered = App.Finance.getFilteredTransactions();
      const sig = `${S().activeAccountId}_${filtered.length}_${filtered[0] ? filtered[0].id : ''}`;
      if (sig !== lastTxFilterSig) {
        txPageLimit = 50;
        lastTxFilterSig = sig;
      }

      /* যদি ৫০টির বেশি হয় তবে শুধু প্রথম অংশ রেন্ডার করা */
      if (filtered.length > txPageLimit) {
        const origGrouped = App.UI.renderDateGroupedTxList.bind(App.UI);
        App.UI.renderDateGroupedTxList = function (list) {
          const sliced = list.slice(0, txPageLimit);
          const rem = list.length - sliced.length;
          return origGrouped(sliced) + `
            <div style="text-align:center;margin:12px 0 4px;">
              <button type="button" class="btn btn-secondary btn-sm" onclick="App.SmartFinance.loadMoreTx()">
                আরও দেখুন (আরও ${U().toDigits(rem)}টি লেনদেন বাকি)
              </button>
            </div>
          `;
        };
        try { origRenderTx(); } finally { App.UI.renderDateGroupedTxList = origGrouped; }
      } else {
        origRenderTx();
      }
    };
  }

  /* =======================================================
     5. DEBT INSTALLMENT LEDGER (কিস্তি হিস্ট্রি ও স্লিপ)
     ======================================================= */
  function installDebtLedger() {
    if (!App.Finance) return;

    const origOpenDebts = App.Finance.openDebtsModal.bind(App.Finance);
    App.Finance.openDebtsModal = function () {
      origOpenDebts();
      const body = document.getElementById('modal-body');
      if (!body) return;
      body.querySelectorAll('button[onclick*="openDebtForm(\'"]').forEach((editBtn) => {
        const m = String(editBtn.getAttribute('onclick') || '').match(/openDebtForm\('([^']+)'\)/);
        if (!m) return;
        const debtId = m[1];
        const parent = editBtn.parentElement;
        if (!parent || parent.querySelector('.v29-debt-ledger-btn')) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-secondary btn-sm v29-debt-ledger-btn';
        btn.textContent = '📜 লেজার';
        btn.onclick = () => App.SmartFinance.openDebtLedgerModal(debtId);
        parent.insertBefore(btn, editBtn);
      });
    };

    App.Finance.openDebtPaymentModal = function (debtId) {
      const d = S().debts.find((item) => item.id === debtId);
      if (!d) return;
      const isEn = Boolean(S().settings && S().settings.appLang === 'en');
      const T = (bn, en) => (isEn ? en : bn);
      const isRec = d.type === 'receivable';
      const rem = round2(Math.max(0, U().safeNum(d.amount) - U().safeNum(d.paidAmount)));
      const wallets = typeof S().getAccountWallets === 'function' ? S().getAccountWallets() : (S().wallets || []);
      const html = `
        <form id="debt-pay-form">
          <p class="setting-sub" style="margin-bottom:10px;">
            <strong>${U().escapeHtml(d.personName)}</strong> (${isRec ? T('পাওনা', 'Receivable') : T('দেনা', 'Payable')}) — ${T('বাকি আছে:', 'Remaining:')} <strong>${U().formatMoneyVisible(rem)}</strong>
          </p>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${T('পরিশোধের পরিমাণ (৳)', 'Payment Amount')}</label>
              <input type="number" step="any" min="0.01" max="${rem}" id="dp-amt" class="form-control" value="${rem}" required />
            </div>
            <div class="form-group">
              <label class="form-label">${T('তারিখ', 'Date')}</label>
              <input type="date" id="dp-date" class="form-control" value="${U().todayISO()}" required />
            </div>
          </div>
          ${wallets.length ? `
            <div class="form-group" id="dp-wal-wrap">
              <label class="form-label">${isRec ? T('কোন ওয়ালেটে টাকা যোগ হবে?', 'Add to Wallet') : T('কোন ওয়ালেট থেকে টাকা কাটবে?', 'Deduct from Wallet')}</label>
              <select id="dp-wallet" class="form-control">
                ${wallets.map((w) => `<option value="${U().escapeHtml(w.id)}">${U().escapeHtml(w.name)} (${U().formatMoneyVisible(S().getWalletBalance(w.id))})</option>`).join('')}
              </select>
            </div>
          ` : ''}
          <div class="form-group">
            <label class="form-label">${T('নোট / মাধ্যম (ঐচ্ছিক)', 'Note / Method (Optional)')}</label>
            <input type="text" id="dp-note" class="form-control" placeholder="${T('যেমন: বিকাশে পরিশোধ', 'e.g. Paid via bKash')}" />
          </div>
          <label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:0.83rem;cursor:pointer;">
            <input type="checkbox" id="dp-sync-bal" checked onchange="const w=document.getElementById('dp-wal-wrap');if(w)w.style.display=this.checked?'':'none';" />
            <span>${isRec
              ? T('মেইন ব্যালেন্স / ওয়ালেটে অটো যুক্ত করুন (+আয়)', 'Auto-add to Main Balance / Wallet (+Income)')
              : T('মেইন ব্যালেন্স / ওয়ালেট থেকে অটো কাটুন (-ব্যয়)', 'Auto-deduct from Main Balance / Wallet (-Expense)')}</span>
          </label>
          <button type="submit" id="dp-submit-btn" class="btn btn-primary btn-block">${T('পরিশোধ রেকর্ড করুন', 'Record Payment')}</button>
        </form>
      `;
      U().openModal(T('আংশিক / পূর্ণ পরিশোধ', 'Partial / Full Settlement'), html);

      let submitting = false;
      document.getElementById('debt-pay-form').onsubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;
        const rawPay = round2(document.getElementById('dp-amt').value);
        const pay = rem > 0 ? round2(Math.min(rawPay, rem)) : rawPay;
        const dt = document.getElementById('dp-date').value || U().todayISO();
        const note = document.getElementById('dp-note').value.trim();
        const syncBal = Boolean(document.getElementById('dp-sync-bal')?.checked);
        const walEl = document.getElementById('dp-wallet');
        const walletId = (walEl && walEl.value) || (wallets[0] && wallets[0].id) || 'wal_cash';
        if (pay <= 0) return;

        submitting = true;
        const btn = document.getElementById('dp-submit-btn');
        if (btn) btn.disabled = true;

        try {
          let linkedTxId = '';
          if (syncBal) {
            const txType = isRec ? 'income' : 'expense';
            const cats = Array.isArray(S().categories) ? S().categories : [];
            const defCatId = isRec ? 'cat_inc_other' : 'cat_exp_other';
            const catMatch = cats.find((c) => c.id === defCatId) || cats.find((c) => c.type === txType);
            const txObj = {
              id: U().uid('tx'),
              accountId: d.accountId || S().activeAccountId,
              type: txType,
              amount: pay,
              walletId,
              categoryId: catMatch ? catMatch.id : defCatId,
              date: dt,
              note: isRec
                ? `${T('পাওনা আদায়', 'Due Received')}: ${d.personName}${note ? ' (' + note + ')' : ''}`
                : `${T('দেনা পরিশোধ', 'Debt Paid')}: ${d.personName}${note ? ' (' + note + ')' : ''}`,
              debtId: d.id,
              createdAt: new Date().toISOString()
            };
            if (App.Core && typeof App.Core.saveTransaction === 'function') {
              await App.Core.saveTransaction(txObj);
            } else {
              await DB().put('transactions', txObj);
              S().transactions.unshift(txObj);
            }
            linkedTxId = txObj.id;
          }

          d.paidAmount = round2(Math.min(U().safeNum(d.amount), U().safeNum(d.paidAmount) + pay));
          d.settled = d.paidAmount >= round2(d.amount);
          d.payments = Array.isArray(d.payments) ? d.payments : [];
          d.payments.unshift({
            id: U().uid('dpay'),
            date: dt,
            amount: pay,
            note,
            walletId: syncBal ? walletId : '',
            txId: linkedTxId,
            remainingAfter: round2(Math.max(0, U().safeNum(d.amount) - d.paidAmount))
          });

          await DB().put('debts', d);
          U().haptic(15);

          const balMsg = syncBal
            ? (isRec
              ? T(`${U().formatMoneyVisible(pay)} মেইন ব্যালেন্সে যুক্ত হয়েছে!`, `${U().formatMoneyVisible(pay)} added to Main Balance!`)
              : T(`${U().formatMoneyVisible(pay)} মেইন ব্যালেন্স থেকে কাটা হয়েছে!`, `${U().formatMoneyVisible(pay)} deducted from Main Balance!`))
            : (d.settled ? T('সম্পূর্ণ পরিশোধ হয়েছে!', 'Fully settled!') : T(`${U().formatMoneyVisible(pay)} কিস্তি যুক্ত হয়েছে`, `${U().formatMoneyVisible(pay)} recorded`));

          U().toast(balMsg);
          App.SmartFinance.openDebtLedgerModal(d.id);
          if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
          else if (App.UI && typeof App.UI.renderHome === 'function') App.UI.renderHome();
        } finally {
          submitting = false;
        }
      };
    };
  }

  /* =======================================================
     6. FINANCIAL HEALTH SCORE, MONTHLY COMPARE & FORECAST
     ======================================================= */
  function computeFinancialHealth(ym) {
    const sum = S().getMonthSummary(ym);
    const curMonthTx = S().getMonthTransactions(ym);
    const streak = S().getLoggingStreak();
    const overallMap = (S().settings && S().settings.overallBudgets) || {};
    const overallLimit = U().safeNum(overallMap[S().activeAccountId] || 0);
    const catBudgetSum = S().budgets
      .filter((b) => b.accountId === S().activeAccountId && b.monthKey === ym)
      .reduce((s, b) => s + U().safeNum(b.limit), 0);
    const activeBudget = overallLimit > 0 ? overallLimit : catBudgetSum;

    let score = 50;
    const tips = [];

    /* ১. সঞ্চয়ের হার (সর্বোচ্চ ৩৫ পয়েন্ট) */
    if (sum.income > 0) {
      const saveRate = (sum.income - sum.expense) / sum.income;
      if (saveRate >= 0.30) score += 30;
      else if (saveRate >= 0.20) score += 24;
      else if (saveRate >= 0.10) score += 15;
      else if (saveRate >= 0) score += 6;
      else {
        score -= 18;
        tips.push('আয়ের চেয়ে ব্যয় বেশি হয়েছে—অপ্রয়োজনীয় খরচ কমান।');
      }
    } else if (sum.expense > 0) {
      score -= 8;
      tips.push('সঠিক হেলথ স্কোরের জন্য এই মাসের আয় যুক্ত করুন।');
    }

    /* ২. বাজেট শৃঙ্খলা (সর্বোচ্চ ১৫ পয়েন্ট) */
    if (activeBudget > 0) {
      const pct = (sum.expense / activeBudget) * 100;
      if (pct <= 80) score += 15;
      else if (pct <= 100) score += 7;
      else {
        score -= 14;
        tips.push('মাসিক বাজেট অতিক্রম করেছে—খরচে লাগাম টানুন।');
      }
    } else {
      tips.push('মাসিক বাজেট লিমিট সেট করলে খরচ নিয়ন্ত্রণ সহজ হবে।');
    }

    /* ৩. হিসাব রাখার ধারাবাহিকতা (সর্বোচ্চ ১০ পয়েন্ট) */
    if (streak >= 7) score += 10;
    else if (streak >= 3) score += 6;
    else if (curMonthTx.length > 0) score += 3;

    score = Math.max(10, Math.min(100, Math.round(score)));
    const label = score >= 80 ? 'অসাধারণ আর্থিক স্বাস্থ্য' : score >= 60 ? 'ভালো অবস্থায় আছেন' : score >= 40 ? 'মাঝারি — সতর্কতা দরকার' : 'উচ্চ ঝুঁকি — খরচ কমান';
    const color = score >= 80 ? '#10b981' : score >= 60 ? '#2563eb' : score >= 40 ? '#f59e0b' : '#ef4444';

    return { score, label, color, tip: tips[0] || 'দারুণ শৃঙ্খলা! এইভাবেই সঞ্চয়ের অভ্যাস ধরে রাখুন।' };
  }

  function buildReportInsightsHTML(ym) {
    const sum = S().getMonthSummary(ym);
    const health = computeFinancialHealth(ym);

    /* গত মাসের সাথে ক্যাটাগরি তুলনা */
    const [y, m] = ym.split('-').map(Number);
    const prevDate = new Date(y, m - 2, 1);
    const prevYm = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
    const curTx = S().getMonthTransactions(ym).filter((t) => t.type === 'expense');
    const prevTx = S().getMonthTransactions(prevYm).filter((t) => t.type === 'expense');

    const curCat = {};
    const prevCat = {};
    curTx.forEach((t) => { curCat[t.categoryId] = round2((curCat[t.categoryId] || 0) + U().safeNum(t.amount)); });
    prevTx.forEach((t) => { prevCat[t.categoryId] = round2((prevCat[t.categoryId] || 0) + U().safeNum(t.amount)); });

    const catDiffs = Object.keys(curCat)
      .filter((cid) => prevCat[cid] > 0)
      .map((cid) => {
        const diffPct = Math.round(((curCat[cid] - prevCat[cid]) / prevCat[cid]) * 100);
        return { name: (S().getCategory(cid) || {}).name || 'অন্যান্য', cur: curCat[cid], prev: prevCat[cid], diffPct };
      })
      .sort((a, b) => Math.abs(b.diffPct) - Math.abs(a.diffPct))
      .slice(0, 4);

    /* খরচ পূর্বাভাস (Spending Forecast) */
    const cycle = S().getCycleRange(ym);
    const totalDays = Math.max(1, Math.round((cycle.endObj - cycle.startObj) / 86400000) + 1);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const elapsedDays = Math.max(1, Math.min(totalDays, Math.round((today - cycle.startObj) / 86400000) + 1));
    const dailyBurn = sum.expense > 0 ? round2(sum.expense / elapsedDays) : 0;
    const projectedExp = round2(dailyBurn * totalDays);
    const projectedNet = round2(sum.income - projectedExp);

    return `
      <div class="card" id="v29-report-insights">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;">
          <div>
            <div class="setting-sub">ফিন্যান্সিয়াল হেলথ স্কোর</div>
            <div style="font-weight:700;font-size:1rem;color:${health.color};">${health.label}</div>
          </div>
          <div style="width:54px;height:54px;border-radius:50%;border:4px solid ${health.color};display:grid;place-items:center;font-weight:800;font-size:1.05rem;color:${health.color};flex-shrink:0;">
            ${U().toDigits(health.score)}
          </div>
        </div>
        <div style="font-size:0.8rem;color:var(--text-muted);background:var(--surface-2);padding:7px 9px;border-radius:9px;margin-bottom:10px;">
          💡 ${health.tip}
        </div>

        <div style="border-top:1px solid var(--border);padding-top:9px;margin-bottom:9px;">
          <div style="font-weight:700;font-size:0.88rem;margin-bottom:6px;">📈 মাস শেষের খরচ পূর্বাভাস (Forecast)</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:0.8rem;">
            <div style="background:var(--surface-2);padding:8px;border-radius:10px;">
              <div class="setting-sub">গড় দৈনিক ব্যয় (${U().toDigits(elapsedDays)} দিন)</div>
              <strong>${U().formatMoney(dailyBurn)} / দিন</strong>
            </div>
            <div style="background:var(--surface-2);padding:8px;border-radius:10px;">
              <div class="setting-sub">সম্ভাব্য মোট ব্যয়</div>
              <strong style="color:var(--expense);">${U().formatMoney(projectedExp)}</strong>
            </div>
          </div>
          ${sum.income > 0 ? `<div class="setting-sub" style="margin-top:6px;">এই গতিতে চললে মাস শেষে সম্ভাব্য ${projectedNet >= 0 ? `উদ্বৃত্ত: <strong style="color:var(--income);">${U().formatMoney(projectedNet)}</strong>` : `ঘাটতি: <strong style="color:var(--expense);">${U().formatMoney(Math.abs(projectedNet))}</strong>`}</div>` : ''}
        </div>

        ${catDiffs.length ? `
          <div style="border-top:1px solid var(--border);padding-top:9px;">
            <div style="font-weight:700;font-size:0.88rem;margin-bottom:6px;">⚖️ গত মাস (${U().formatMonthBn(prevYm)}) বনাম এই মাস</div>
            ${catDiffs.map((c) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;font-size:0.82rem;">
                <span>${U().escapeHtml(c.name)}</span>
                <span style="font-weight:700;color:${c.diffPct > 0 ? 'var(--expense)' : 'var(--income)'};">
                  ${c.diffPct > 0 ? `▲ ${U().toDigits(c.diffPct)}% বেশি` : `▼ ${U().toDigits(Math.abs(c.diffPct))}% কম`}
                </span>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  function installReportEnhancements() {
    if (!App.Finance || typeof App.Finance.renderReports !== 'function') return;
    const origReports = App.Finance.renderReports.bind(App.Finance);
    App.Finance.renderReports = function () {
      origReports();
      const picker = document.getElementById('rep-month-picker');
      const el = document.getElementById('view-reports');
      if (!picker || !el || document.getElementById('v29-report-insights') || document.getElementById('v358-exec-reports')) return;
      const ym = picker.value || U().currentMonthKey();
      const firstSummaryCard = el.querySelectorAll('.card')[1];
      if (firstSummaryCard) {
        firstSummaryCard.insertAdjacentHTML('afterend', buildReportInsightsHTML(ym));
      }
    };
  }

  /* =======================================================
     7. CALENDAR NO-SPEND DAY BADGES
     ======================================================= */
  function installCalendarNoSpend() {
    if (!App.Premium || typeof App.Premium.openCalendarModal !== 'function') return;
    const origCal = App.Premium.openCalendarModal.bind(App.Premium);
    App.Premium.openCalendarModal = function (ym = null, selectedDate = null) {
      origCal(ym, selectedDate);
      const body = document.getElementById('modal-body');
      if (!body) return;

      const todayISO = U().todayISO();
      let noSpendCount = 0;
      body.querySelectorAll('.cal-grid .cal-cell:not(.empty)').forEach((cell) => {
        const oc = cell.getAttribute('onclick') || '';
        const m = oc.match(/'(\d{4}-\d{2}-\d{2})'/);
        if (!m) return;
        const iso = m[1];
        if (iso <= todayISO && !cell.querySelector('.cal-amt-exp')) {
          noSpendCount++;
          const tag = document.createElement('span');
          tag.style.cssText = 'font-size:0.56rem;font-weight:800;color:#059669;background:rgba(16,185,129,0.14);padding:0 3px;border-radius:4px;margin-top:1px;';
          tag.textContent = '✓0';
          cell.appendChild(tag);
        }
      });

      const grid = body.querySelector('.cal-grid');
      if (grid && !document.getElementById('v29-nospend-bar')) {
        const pill = document.createElement('div');
        pill.id = 'v29-nospend-bar';
        pill.style.cssText = 'display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;background:var(--income-bg);color:var(--income);padding:6px 10px;border-radius:10px;margin-bottom:10px;font-weight:700;';
        pill.innerHTML = `<span>🌿 এই মাসে No-Spend Day (কোনো খরচ হয়নি)</span><span>${U().toDigits(noSpendCount)} দিন</span>`;
        grid.insertAdjacentElement('afterend', pill);
      }
    };
  }

  /* =======================================================
     8. WALLET LOW-BALANCE ALERTS + NOTIFICATION BELL HOOK
     ======================================================= */
  function getLowBalanceWallets() {
    if (!S() || !S().settings) return [];
    const limits = S().settings.walletLowLimits || {};
    return S().getAccountWallets()
      .map((w) => {
        const limit = round2(limits[w.id] || 0);
        const bal = S().getWalletBalance(w.id);
        return { wallet: w, limit, bal };
      })
      .filter((x) => x.limit > 0 && x.bal <= x.limit);
  }

  function installWalletAlerts() {
    if (App.UI && typeof App.UI.openWalletsModal === 'function') {
      const origWallets = App.UI.openWalletsModal.bind(App.UI);
      App.UI.openWalletsModal = function () {
        origWallets();
        const body = document.getElementById('modal-body');
        if (!body) return;
        const limits = (S().settings && S().settings.walletLowLimits) || {};
        body.querySelectorAll('button[onclick*="openBalanceSyncModal(\'"]').forEach((btn) => {
          const m = String(btn.getAttribute('onclick') || '').match(/openBalanceSyncModal\('([^']+)'\)/);
          if (!m) return;
          const wid = m[1];
          const lim = round2(limits[wid] || 0);
          const alertBtn = document.createElement('button');
          alertBtn.type = 'button';
          alertBtn.className = 'section-action';
          alertBtn.style.cssText = `font-size:0.76rem;color:${lim > 0 ? 'var(--warning)' : 'var(--text-muted)'};`;
          alertBtn.textContent = lim > 0 ? `⚠️ <৳${lim}` : '⚠️ অ্যালার্ট';
          alertBtn.onclick = () => App.SmartFinance.openWalletAlertModal(wid);
          btn.insertAdjacentElement('beforebegin', alertBtn);
        });
      };
    }

    /* নোটিফিকেশন বেলে ওয়ালেট লো-ব্যালেন্স সতর্কতা যুক্ত করা */
    if (App.NotifCenter) {
      const origRefresh = App.NotifCenter.refreshBadge ? App.NotifCenter.refreshBadge.bind(App.NotifCenter) : null;
      if (origRefresh) {
        App.NotifCenter.refreshBadge = function () {
          origRefresh();
          const lowList = getLowBalanceWallets();
          const badge = document.getElementById('v28-notif-badge');
          if (badge && lowList.length > 0) {
            const cur = badge.classList.contains('hidden') ? 0 : (parseInt(badge.textContent, 10) || 0);
            const next = cur + lowList.length;
            badge.textContent = next > 9 ? '9+' : String(next);
            badge.classList.remove('hidden');
          }
        };
      }

      const origOpen = App.NotifCenter.open.bind(App.NotifCenter);
      App.NotifCenter.open = function () {
        origOpen();
        const lowList = getLowBalanceWallets();
        const body = document.getElementById('modal-body');
        if (!body || !lowList.length || document.getElementById('v29-low-wal-notif')) return;
        const sec = document.createElement('div');
        sec.id = 'v29-low-wal-notif';
        sec.innerHTML = `
          <div class="v28-notif-sec-title">
            <span>⚠️ লো-ব্যালেন্স ওয়ালেট (${U().toDigits(lowList.length)})</span>
            <button type="button" class="section-action" style="font-size:0.78rem;" onclick="App.UI.openWalletsModal()">ওয়ালেট</button>
          </div>
          <div class="card" style="padding:10px 12px;border-left:4px solid var(--expense);">
            ${lowList.map((x, i) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;font-size:0.85rem;${i > 0 ? 'border-top:1px solid var(--border);' : ''}">
                <span><strong>${U().escapeHtml(x.wallet.name)}</strong> <span class="setting-sub">(সীমা: ${U().formatMoneyVisible(x.limit)})</span></span>
                <strong style="color:var(--expense);">${U().formatMoney(x.bal)}</strong>
              </div>
            `).join('')}
          </div>
        `;
        body.prepend(sec);
      };
    }
  }

  /* =======================================================
     PUBLIC API: App.SmartFinance
     ======================================================= */
  App.SmartFinance = {
    parseSMS: parseBangladeshiSMS,
    parseVoice: parseNaturalBanglaEntry,
    computeHealth: computeFinancialHealth,
    getLowBalanceWallets,

    loadMoreTx() {
      txPageLimit += 50;
      if (App.Finance) App.Finance.renderTransactions();
    },

    openWalletAlertModal(walletId) {
      const w = S().wallets.find((x) => x.id === walletId);
      if (!w) return;
      const limits = (S().settings && S().settings.walletLowLimits) || {};
      const cur = round2(limits[walletId] || 0);
      U().openModal(`${w.name} — লো-ব্যালেন্স অ্যালার্ট`, `
        <form id="v29-wal-lim-form">
          <p class="setting-sub" style="margin-bottom:10px;">এই ওয়ালেটে ব্যালেন্স নিচের টাকার নিচে নামলেই নোটিফিকেশন বেলে সতর্কতা দেখাবে (০ দিলে বন্ধ):</p>
          <div class="form-group">
            <label class="form-label">সর্বনিম্ন ব্যালেন্স সীমা (৳)</label>
            <input type="number" step="any" min="0" id="v29-wl-inp" class="form-control" value="${cur > 0 ? cur : ''}" placeholder="যেমন: 500" autofocus />
          </div>
          <button type="submit" class="btn btn-primary btn-block">অ্যালার্ট সেভ করুন</button>
        </form>
      `);
      document.getElementById('v29-wal-lim-form').onsubmit = async (e) => {
        e.preventDefault();
        const val = round2(document.getElementById('v29-wl-inp').value);
        const nextMap = { ...((S().settings && S().settings.walletLowLimits) || {}) };
        if (val > 0) nextMap[walletId] = val;
        else delete nextMap[walletId];
        await S().saveSetting('walletLowLimits', nextMap);
        U().toast(val > 0 ? `৳${val}-এর নিচে নামলে অ্যালার্ট পাবেন` : 'অ্যালার্ট বন্ধ করা হয়েছে');
        if (App.NotifCenter && App.NotifCenter.refreshBadge) App.NotifCenter.refreshBadge();
        App.UI.openWalletsModal();
      };
    },

    openDebtLedgerModal(debtId) {
      const d = S().debts.find((x) => x.id === debtId);
      if (!d) return;
      const total = round2(d.amount);
      const paid = round2(d.paidAmount);
      const rem = round2(Math.max(0, total - paid));
      const logs = Array.isArray(d.payments) ? d.payments : [];
      const isRec = d.type === 'receivable';

      const ledgerLines = [
        `📜 *দেনা-পাওনা কিস্তি লেজার*`,
        `ব্যক্তি: *${d.personName}* (${isRec ? 'পাওনা' : 'দেনা'})`,
        d.note ? `বিবরণ: ${d.note}` : '',
        `মোট টাকা: ${U().formatMoneyVisible(total)}`,
        `মোট পরিশোধ: ${U().formatMoneyVisible(paid)}`,
        `অবশিষ্ট বাকি: *${U().formatMoneyVisible(rem)}*`,
        '',
        logs.length ? '📌 কিস্তির তালিকা:' : 'এখনো কোনো কিস্তি রেকর্ড নেই।',
        ...logs.map((l, i) => `${U().toDigits(i + 1)}. ${U().formatDateBn(l.date)} — ${U().formatMoneyVisible(l.amount)}${l.note ? ' (' + l.note + ')' : ''}`)
      ].filter((x) => x !== '');

      U().openModal(`${d.personName} — কিস্তি লেজার`, `
        <button type="button" class="btn btn-secondary btn-sm" style="margin-bottom:10px;" onclick="App.Finance.openDebtsModal()">‹ দেনা-পাওনায় ফিরুন</button>
        <div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center;padding:10px;">
          <div><div class="setting-sub">মোট</div><strong>${U().formatMoneyVisible(total)}</strong></div>
          <div><div class="setting-sub">পরিশোধ</div><strong style="color:var(--income);">${U().formatMoneyVisible(paid)}</strong></div>
          <div><div class="setting-sub">বাকি</div><strong style="color:var(--expense);">${U().formatMoneyVisible(rem)}</strong></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
          ${!d.settled ? `<button type="button" class="btn btn-primary btn-sm" onclick="App.Finance.openDebtPaymentModal('${d.id}')">+ নতুন কিস্তি</button>` : `<span class="badge badge-income" style="justify-content:center;">সম্পূর্ণ পরিশোধিত ✓</span>`}
          <button type="button" class="btn btn-secondary btn-sm" data-msg="${U().escapeHtml(ledgerLines.join('\n'))}" onclick="App.Utils.openShareBox(this.dataset.msg, '${U().escapeHtml(d.phone || '')}')">💬 স্লিপ শেয়ার</button>
        </div>
        ${logs.length ? logs.map((l) => `
          <div class="tx-item" style="padding:8px 10px;cursor:default;">
            <div class="tx-info">
              <div class="tx-title">${U().formatDateBn(l.date)}</div>
              <div class="tx-meta">${U().escapeHtml(l.note || 'কিস্তি পরিশোধ')}${l.walletId && S().getWallet && S().getWallet(l.walletId) ? ' • ' + U().escapeHtml(((S().getWallet(l.walletId) || {}).name || '')) : ''} • এরপর বাকি: ${U().formatMoneyVisible(l.remainingAfter ?? 0)}</div>
            </div>
            <strong style="color:${isRec ? 'var(--income)' : 'var(--expense)'};">${isRec ? '+' : '-'}${U().formatMoneyVisible(l.amount)}</strong>
          </div>
        `).join('') : '<div class="empty-state"><div class="empty-state-text">এখনো কোনো কিস্তি যুক্ত করা হয়নি।</div></div>'}
      `);
    }
  };

  /* =======================================================
     BOOTSTRAP HOOKS
     ======================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    installMathAndDateHardening();
    installTransactionPagination();
    installDebtLedger();
    installReportEnhancements();
    installCalendarNoSpend();
    installWalletAlerts();

    /* লেনদেন ফর্মে SMS পেস্ট ও বাংলা ভয়েস বাটন যুক্ত করা */
    if (App.UI && typeof App.UI.openTransactionModal === 'function') {
      const origTxModal = App.UI.openTransactionModal.bind(App.UI);
      App.UI.openTransactionModal = function (txId = null, prefillDate = null) {
        origTxModal(txId, prefillDate);
        /* v3.7.1: SMS & 1-Line live cleanly on Home Dock & Records Tools — keep Add Transaction form minimal */
      };
    }

    setTimeout(() => {
      if (App.NotifCenter && App.NotifCenter.refreshBadge) App.NotifCenter.refreshBadge();
    }, 800);
  });
})();