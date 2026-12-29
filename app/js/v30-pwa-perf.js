/* =========================================================
   Ortho Lipi — Phase 5: Performance, Offline PWA & Durability
   • Installable Offline-First PWA (sw.js + Install Prompt)
   • Spotlight Command Palette (Ctrl + K) & Desktop Shortcuts
   • 5-Year Durability Health Center & 1-Tap Self-Healer
   • Lossless-Look Batch Receipt Image Optimizer
   • Crash Log Viewer & Smooth Scroll-to-Top Pill
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;

  const ERR_LOG_KEY = 'ortholipi_error_log_v29';

  function isEn() {
    return Boolean(S() && S().settings && S().settings.appLang === 'en');
  }
  function L(bn, en) {
    return isEn() ? en : bn;
  }

  const I = {
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    command: '<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    arrowUp: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    sync: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    keyboard: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M6 8h.001M10 8h.001M14 8h.001M18 8h.001M8 12h.001M12 12h.001M16 12h.001M7 16h10"/>'
  };

  function svg(name) {
    return `<svg class="v30-pp-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name] || I.bolt}</svg>`;
  }

  function fmtSize(bytes) {
    const b = Math.max(0, Number(bytes) || 0);
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(b < 10240 ? 1 : 0)} KB`;
    if (b < 1024 * 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(2)} MB`;
    return `${(b / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  }

  /* =========================================================
     1. OFFLINE PWA SERVICE WORKER & INSTALL PROMPT
     ========================================================= */
  let deferredInstallPrompt = null;
  let swRegistration = null;

  function isNativeApk() {
    return Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  }

  function isStandalonePwa() {
    return Boolean(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
      || Boolean(window.navigator && window.navigator.standalone);
  }

  function showPwaUpdateBanner(reg) {
    if (document.getElementById('v30-pwa-update-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'v30-pwa-update-bar';
    bar.className = 'v30-pwa-update-bar no-translate';
    bar.innerHTML = `
      <span>${L('নতুন আপডেট প্রস্তুত', 'New update ready')}</span>
      <button type="button" class="btn btn-primary btn-sm" id="v30-pwa-reload-btn" style="min-height:28px;padding:3px 11px;border-radius:999px;">${L('আপডেট', 'Reload')}</button>
    `;
    document.body.appendChild(bar);
    document.getElementById('v30-pwa-reload-btn').onclick = () => {
      if (reg && reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      setTimeout(() => window.location.reload(), 220);
    };
  }

  function registerPwaServiceWorker() {
    if (isNativeApk()) return;
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') return;
    if (!('serviceWorker' in navigator)) return;

    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        swRegistration = reg;
        if (reg.waiting) showPwaUpdateBanner(reg);
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              showPwaUpdateBanner(reg);
            }
          });
        });
      }).catch(() => {});
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (S() && S().activeTab === 'more') injectHealthSettingsCard();
  });

  async function triggerPwaInstall() {
    if (!deferredInstallPrompt) {
      U().toast(L('ব্রাউজার মেনু থেকে "Install App" বা "Add to Home Screen" বেছে নিন', 'Use browser menu -> Install App / Add to Home Screen'));
      return false;
    }
    deferredInstallPrompt.prompt();
    const res = await deferredInstallPrompt.userChoice.catch(() => ({}));
    deferredInstallPrompt = null;
    if (res && res.outcome === 'accepted') {
      U().toast(L('অর্থলিপি ওয়েব অ্যাপ ইনস্টল হচ্ছে', 'Installing Ortho Lipi web app'));
    }
    if (S() && S().activeTab === 'more' && App.Tools) App.Tools.renderMore();
    return true;
  }

  /* Handle PWA Shortcut Hash Links (#action=add, #tab=reports, #action=mess) */
  function handleLaunchShortcutHash() {
    const h = String(window.location.hash || '');
    if (!h) return;
    if (h === '#action=add') {
      setTimeout(() => App.UI && App.UI.openTransactionModal(), 650);
    } else if (h === '#tab=reports') {
      setTimeout(() => App.UI && App.UI.switchTab('reports'), 450);
    } else if (h === '#action=mess') {
      setTimeout(() => App.Mess && App.Mess.open(), 650);
    }
    try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
  }

  /* =========================================================
     2. SPOTLIGHT COMMAND PALETTE (Ctrl + K) & KEYBOARD SHORTCUTS
     ========================================================= */
  let cmdActiveIdx = 0;

  function buildCommandCatalog() {
    const cmds = [
      { id: 'add_tx', ico: 'plus', title: L('নতুন লেনদেন যোগ করুন', 'Add Transaction'), sub: 'Alt + N', keys: 'add new expense income transfer লেনদেন আয় ব্যয়', run: () => App.UI && App.UI.openTransactionModal() },
      { id: 'sync_now', ico: 'sync', title: L('ক্লাউড সিঙ্ক করুন', 'Sync Cloud Now'), sub: 'Alt + S', keys: 'sync cloud backup ক্লাউড সিঙ্ক', run: () => App.CloudSync && App.CloudSync.syncNow({ manual: true, mode: 'smart', silent: false }) },
      { id: 'drive_bk', ico: 'download', title: L('Google Drive-এ ব্যাকআপ', 'Back Up to Google Drive'), sub: L('১৫ GB প্রাইভেট স্টোরেজ', '15 GB private Drive'), keys: 'google drive backup ড্রাইভ ব্যাকআপ', run: () => App.DriveBackup && App.DriveBackup.backup({ silent: false }) },
      { id: 'acc_center', ico: 'shield', title: L('অ্যাকাউন্ট ও সিঙ্ক সেন্টার', 'Account & Sync Center'), sub: L('লগইন, Drive ও ডিভাইস', 'Account, Drive & devices'), keys: 'account login profile অ্যাকাউন্ট লগইন', run: () => App.CloudAuth && (App.CloudAuth.isSignedIn() ? App.CloudAuth.openAccountCenterModal() : App.CloudAuth.openAuthModal('signin')) },
      { id: 'bank_pdf', ico: 'download', title: L('ব্যাংক PDF ও Excel এক্সপোর্ট', 'Bank PDF & Excel Export'), sub: L('অফিশিয়াল স্টেটমেন্ট ও .xls', 'Official statement & workbook'), keys: 'pdf excel csv statement export ব্যাংক রিপোর্ট', run: () => App.CollabExport && App.CollabExport.openExportStudioModal() },
      { id: 'due_rem', ico: 'bolt', title: L('১-ট্যাপ WhatsApp বকেয়া রিমাইন্ডার', '1-Tap WhatsApp Due Reminders'), sub: L('পাওনা, টিউশন ও মেস বাকি', 'Debts, Tuition & Mess dues'), keys: 'whatsapp due reminder বকেয়া রিমাইন্ডার', run: () => App.CollabExport && App.CollabExport.openDueRemindersModal() },
      { id: 'live_room', ico: 'sync', title: L('লাইভ মেস ও গ্রুপ ট্যুর রুম', 'Live Mess & Tour Sync'), sub: L('৬-অক্ষর কোডে লাইভ সিঙ্ক', 'Join or host live room'), keys: 'live mess tour room sync লাইভ মেস ট্যুর', run: () => App.CollabExport && App.CollabExport.openLiveSyncHubModal() },
      { id: 'qr_tr', ico: 'bolt', title: L('অফলাইন QR ও .olpak ট্রান্সফার', 'Offline QR & .olpak Transfer'), sub: L('ইন্টারনেট ছাড়া ফোন-টু-ফোন', 'Phone-to-phone without internet'), keys: 'qr offline transfer olpak অফলাইন ট্রান্সফার', run: () => App.CollabExport && App.CollabExport.openOfflineTransferModal() },
      { id: 'envelopes', ico: 'bolt', title: L('ডিজিটাল খাম ও রোলওভার', 'Digital Envelopes & Rollover'), sub: L('মাসিক বাজেট খাম', 'Monthly budget envelopes'), keys: 'envelope budget rollover খাম বাজেট', run: () => App.SmartFinance && App.SmartFinance.openEnvelopesModal() },
      { id: 'networth', ico: 'activity', title: L('নেট ওয়ার্থ ও সম্পদ ট্র্যাকার', 'Net Worth & Assets'), sub: L('স্বর্ণ, জমি, ওয়ালেট ও দেনা', 'Gold, property, wallets & debt'), keys: 'net worth asset gold নেট ওয়ার্থ সম্পদ স্বর্ণ', run: () => App.SmartFinance && App.SmartFinance.openNetWorthModal() },
      { id: 'wishlist', ico: 'bolt', title: L('২৪-ঘণ্টা Impulse Buy উইশলিস্ট', '24h Impulse Buy Wishlist'), sub: L('অপ্রয়োজনীয় খরচ আটকান', 'Cooldown savings tracker'), keys: 'wishlist impulse 24h উইশলিস্ট', run: () => App.SmartFinance && App.SmartFinance.openWishlistModal() },
      { id: 'subs', ico: 'sync', title: L('সাবস্ক্রিপশন ও প্যাক ট্র্যাকার', 'Subscriptions & Packs'), sub: L('ওয়াইফাই ও প্যাক রিনিউয়াল', 'Renewal alerts'), keys: 'subscription pack wifi সাবস্ক্রিপশন প্যাক', run: () => App.SmartFinance && App.SmartFinance.openSubscriptionsModal() },
      { id: 'heatmap', ico: 'activity', title: L('খরচের হিটম্যাপ ক্যালেন্ডার', 'Spending Heatmap Calendar'), sub: L('দৈনিক খরচের তীব্রতা', 'Daily intensity grid'), keys: 'heatmap calendar হিটম্যাপ ক্যালেন্ডার', run: () => App.SmartFinance && App.SmartFinance.openHeatmapModal() },
      { id: 'deep_search', ico: 'search', title: L('ডিপ সার্চ ও সেভড ফিল্টার', 'Deep Search & Saved Filters'), sub: L('মাল্টি-ফিল্টার অনুসন্ধান', 'Combined filter search'), keys: 'deep search filter ডিপ সার্চ ফিল্টার', run: () => App.SmartFinance && App.SmartFinance.openDeepSearchModal() },
      { id: 'currency', ico: 'bolt', title: L('মাল্টি-কারেন্সি কনভার্টার', 'Multi-Currency Converter'), sub: 'USD / EUR / SAR / AED ↔ BDT', keys: 'currency usd eur sar dollar ডলার মুদ্রা', run: () => App.SmartFinance && App.SmartFinance.openCurrencyModal() },
      { id: 'mess_mgr', ico: 'bolt', title: L('মেস ম্যানেজার', 'Mess Manager'), sub: L('মিল, বাজার ও ক্যাশবুক', 'Meals, bazar & cashbook'), keys: 'mess meal bazar মেস মিল বাজার', run: () => App.Mess && App.Mess.open() },
      { id: 'tuition_mgr', ico: 'bolt', title: L('টিউশন ম্যানেজার', 'Tuition Manager'), sub: L('হাজিরা ও ফি হিসাব', 'Attendance & fees'), keys: 'tuition student batch টিউশন ছাত্র', run: () => App.Tuition && App.Tuition.open() },
      { id: 'privacy_eye', ico: 'eye', title: L('ব্যালেন্স লুকান / দেখান', 'Toggle Privacy Balance Eye'), sub: 'Alt + P', keys: 'privacy hide balance eye ব্যালেন্স লুকান', run: () => App.UI && App.UI.togglePrivacyMode() },
      { id: 'amoled_toggle', ico: 'moon', title: L('AMOLED পিওর ব্ল্যাক চালু/বন্ধ', 'Toggle AMOLED True Black'), sub: L('ডার্ক ও পিওর ব্ল্যাক থিম', 'Pure black OLED theme'), keys: 'amoled dark theme black ডার্ক ব্ল্যাক থিম', run: () => {
        const cur = (S().settings && S().settings.themeMode) || 'light';
        if (App.Design) App.Design.setThemeMode(cur === 'amoled' ? 'dark' : 'amoled');
      } },
      { id: 'health_center', ico: 'activity', title: L('হেলথ, স্পিড ও ডেটাবেস রিপেয়ার', 'Health, Speed & DB Diagnostics'), sub: L('রিসিট অপ্টিমাইজার ও অটো-রিপেয়ার', 'Receipt optimizer & self-healer'), keys: 'health speed repair optimize crash হেলথ স্পিড রিপেয়ার', run: () => openHealthCenterModal() },
      { id: 'shortcuts', ico: 'keyboard', title: L('কিবোর্ড শর্টকাট তালিকা', 'Keyboard Shortcuts'), sub: '?', keys: 'keyboard shortcut keys কিবোর্ড শর্টকাট', run: () => openShortcutsModal() }
    ];
    return cmds;
  }

  function closeCommandPalette() {
    const ov = document.getElementById('v30-cmd-overlay');
    if (ov) ov.classList.add('hidden');
  }

  function isAppSecurityLocked() {
    const pinLocked = !document.getElementById('pin-lock-screen')?.classList.contains('hidden');
    const messLocked = Boolean(App.Mess && typeof App.Mess._getState === 'function' && App.Mess._getState().guestLock);
    return pinLocked || messLocked;
  }

  function openCommandPalette() {
    if (isAppSecurityLocked()) return;
    let ov = document.getElementById('v30-cmd-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'v30-cmd-overlay';
      ov.className = 'v30-cmd-overlay hidden no-translate';
      ov.innerHTML = `
        <div class="v30-cmd-box" role="dialog" aria-modal="true" aria-label="${L('কমান্ড প্যালেট', 'Command Palette')}">
          <div class="v30-cmd-head">
            ${svg('search')}
            <input type="text" id="v30-cmd-input" class="v30-cmd-input" placeholder="${L('যেকোনো টুল বা অ্যাকশন খুঁজুন...', 'Type a command or tool...')}" autocomplete="off" />
            <span class="v30-cmd-kbd">ESC</span>
          </div>
          <div id="v30-cmd-list" class="v30-cmd-list"></div>
          <div class="v30-cmd-foot">
            <span>↑↓ ${L('নির্বাচন', 'Navigate')} · Enter ${L('চালান', 'Run')}</span>
            <span>Ctrl + K</span>
          </div>
        </div>
      `;
      document.body.appendChild(ov);
      ov.onclick = (e) => { if (e.target === ov) closeCommandPalette(); };
    }

    const inp = document.getElementById('v30-cmd-input');
    const listEl = document.getElementById('v30-cmd-list');
    const allCmds = buildCommandCatalog();
    let visible = allCmds;
    cmdActiveIdx = 0;

    const renderList = () => {
      const q = (inp.value || '').trim().toLowerCase();
      visible = q
        ? allCmds.filter((c) => `${c.title} ${c.sub} ${c.keys}`.toLowerCase().includes(q))
        : allCmds;
      if (cmdActiveIdx >= visible.length) cmdActiveIdx = 0;

      listEl.innerHTML = visible.length ? visible.map((c, idx) => `
        <button type="button" class="v30-cmd-item ${idx === cmdActiveIdx ? 'is-active' : ''}" data-cmd-idx="${idx}">
          <span class="v30-cmd-ico">${svg(c.ico)}</span>
          <span style="flex:1;min-width:0;">
            <div class="v30-cmd-title">${U().escapeHtml(c.title)}</div>
            <div class="v30-cmd-sub">${U().escapeHtml(c.sub)}</div>
          </span>
        </button>
      `).join('') : `<div style="text-align:center;padding:22px;color:var(--text-muted);font-size:0.84rem;">${L('কোনো কমান্ড পাওয়া যায়নি', 'No matching commands')}</div>`;

      listEl.querySelectorAll('[data-cmd-idx]').forEach((btn) => {
        btn.onclick = () => {
          const item = visible[Number(btn.getAttribute('data-cmd-idx'))];
          closeCommandPalette();
          if (item && typeof item.run === 'function') item.run();
        };
      });
    };

    inp.value = '';
    ov.classList.remove('hidden');
    renderList();
    setTimeout(() => inp.focus(), 30);

    inp.oninput = () => { cmdActiveIdx = 0; renderList(); };
    inp.onkeydown = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeCommandPalette(); return; }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (visible.length) cmdActiveIdx = (cmdActiveIdx + 1) % visible.length;
        renderList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (visible.length) cmdActiveIdx = (cmdActiveIdx - 1 + visible.length) % visible.length;
        renderList();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = visible[cmdActiveIdx];
        closeCommandPalette();
        if (item && typeof item.run === 'function') item.run();
      }
    };
  }

  function openShortcutsModal() {
    const rows = [
      ['Ctrl + K', L('কমান্ড প্যালেট খুলুন (সব টুল ও অ্যাকশন)', 'Open Spotlight Command Palette')],
      ['Alt + N', L('নতুন লেনদেন যোগ করুন', 'Add New Transaction')],
      ['Alt + S', L('ক্লাউড সিঙ্ক করুন', 'Sync Cloud Now')],
      ['Alt + P', L('ব্যালেন্স লুকান / দেখান', 'Toggle Privacy Balance Eye')],
      ['Alt + 1..5', L('হোম / হিসাব / রিপোর্ট / টুলস / সেটিংস', 'Switch Tabs (Home -> Settings)')],
      ['Esc', L('বর্তমান মডাল বা প্যালেট বন্ধ করুন', 'Close Active Modal / Go Back')]
    ];
    U().openModal(L('ডেস্কটপ কিবোর্ড শর্টকাট', 'Keyboard Shortcuts'), `
      <div class="v30-hc-wrap no-translate">
        <div class="v30-hc-card">
          ${rows.map(([k, desc]) => `
            <div class="v30-kbd-row">
              <span>${desc}</span>
              <span class="v30-cmd-kbd">${k}</span>
            </div>
          `).join('')}
        </div>
        <button type="button" class="btn btn-primary btn-block" id="v30-try-cmd">${svg('command')} <span>${L('কমান্ড প্যালেট খুলুন', 'Open Command Palette')}</span></button>
      </div>
    `);
    document.getElementById('v30-try-cmd').onclick = () => {
      U().closeModal();
      openCommandPalette();
    };
  }

  /* =========================================================
     3. 5-YEAR DURABILITY: DIAGNOSTICS, SELF-HEALER & RECEIPT OPTIMIZER
     ========================================================= */
  async function runDatabaseAudit() {
    const exported = await DB().exportAllData();
    const data = exported.data || {};
    const stores = DB().STORES || Object.keys(data);
    const totalJsonBytes = new Blob([JSON.stringify(exported)]).size;

    const accounts = Array.isArray(data.accounts) ? data.accounts : [];
    const wallets = Array.isArray(data.wallets) ? data.wallets : [];
    const categories = Array.isArray(data.categories) ? data.categories : [];
    const txs = Array.isArray(data.transactions) ? data.transactions : [];
    const messBazar = Array.isArray(data.messBazar) ? data.messBazar : [];

    const walIds = new Set(wallets.map((w) => w.id));
    const catIds = new Set(categories.map((c) => c.id));

    let orphanWallets = 0;
    let orphanCats = 0;
    let badAmounts = 0;
    let missingTimestamps = 0;
    let receiptCount = 0;
    let receiptBytes = 0;
    let heavyReceipts = 0;

    txs.forEach((t) => {
      if (t.walletId && walIds.size && !walIds.has(t.walletId)) orphanWallets += 1;
      if (t.type !== 'transfer' && t.categoryId && catIds.size && !catIds.has(t.categoryId)) orphanCats += 1;
      if (!Number.isFinite(Number(t.amount)) || Number(t.amount) < 0) badAmounts += 1;
      if (t.receiptImage && String(t.receiptImage).startsWith('data:image/')) {
        const len = String(t.receiptImage).length;
        receiptCount += 1;
        receiptBytes += len;
        if (len > 55000) heavyReceipts += 1;
      }
    });

    messBazar.forEach((b) => {
      if (b.receiptImage && String(b.receiptImage).startsWith('data:image/')) {
        const len = String(b.receiptImage).length;
        receiptCount += 1;
        receiptBytes += len;
        if (len > 55000) heavyReceipts += 1;
      }
    });

    const storeCounts = [];
    let totalRecords = 0;
    stores.forEach((st) => {
      const arr = Array.isArray(data[st]) ? data[st] : [];
      if (st !== 'settings') {
        totalRecords += arr.length;
        arr.forEach((it) => { if (it && !it._updatedAt) missingTimestamps += 1; });
        if (arr.length > 0) storeCounts.push([st, arr.length]);
      }
    });

    let quotaUsed = 0;
    let quotaMax = 0;
    try {
      if (navigator.storage && typeof navigator.storage.estimate === 'function') {
        const est = await navigator.storage.estimate();
        quotaUsed = Number(est.usage || 0);
        quotaMax = Number(est.quota || 0);
      }
    } catch (_) {}

    const issuesTotal = orphanWallets + orphanCats + badAmounts + (missingTimestamps > 0 ? 1 : 0);
    const healthScore = Math.max(60, 100 - (orphanWallets * 5) - (orphanCats * 3) - (badAmounts * 10) - (missingTimestamps > 0 ? 5 : 0));

    let crashLogs = [];
    try {
      const raw = JSON.parse(localStorage.getItem(ERR_LOG_KEY) || '[]');
      if (Array.isArray(raw)) crashLogs = raw;
    } catch (_) {}

    return {
      totalJsonBytes,
      totalRecords,
      storeCounts,
      receiptCount,
      receiptBytes,
      heavyReceipts,
      orphanWallets,
      orphanCats,
      badAmounts,
      missingTimestamps,
      issuesTotal,
      healthScore,
      quotaUsed,
      quotaMax,
      crashLogs,
      accountsCount: accounts.length
    };
  }

  async function healDatabaseIssues() {
    const wallets = await DB().getAll('wallets');
    const categories = await DB().getAll('categories');
    const txs = await DB().getAll('transactions');
    const walIds = new Set(wallets.map((w) => w.id));
    const catIds = new Set(categories.map((c) => c.id));
    const defWal = (wallets[0] && wallets[0].id) || 'wal_cash';
    const defExpCat = (categories.find((c) => c.type === 'expense') || {}).id || 'cat_exp_other';
    const defIncCat = (categories.find((c) => c.type === 'income') || {}).id || 'cat_inc_other';

    let fixed = 0;
    const now = Date.now();

    for (const t of txs) {
      let dirty = false;
      if (t.walletId && walIds.size && !walIds.has(t.walletId)) { t.walletId = defWal; dirty = true; }
      if (t.type !== 'transfer' && t.categoryId && catIds.size && !catIds.has(t.categoryId)) {
        t.categoryId = t.type === 'income' ? defIncCat : defExpCat;
        dirty = true;
      }
      if (!Number.isFinite(Number(t.amount)) || Number(t.amount) < 0) {
        t.amount = Math.abs(Number(t.amount) || 0);
        dirty = true;
      }
      if (!t._updatedAt) { t._updatedAt = now; dirty = true; }
      if (dirty) {
        await DB().put('transactions', t);
        fixed += 1;
      }
    }

    for (const st of (DB().STORES || [])) {
      if (st === 'settings' || st === 'transactions') continue;
      const rows = await DB().getAll(st);
      for (const item of rows) {
        if (item && typeof item === 'object' && !item._updatedAt) {
          item._updatedAt = now;
          await DB().put(st, item);
          fixed += 1;
        }
      }
    }

    await S().loadAll();
    if (App.UI) App.UI.refreshAll();
    return fixed;
  }

  function compressDataUrlImage(dataUrl, maxDim = 960, quality = 0.65) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const cv = document.createElement('canvas');
          cv.width = w;
          cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          const out = cv.toDataURL('image/jpeg', quality);
          resolve(out && out.length < dataUrl.length ? out : dataUrl);
        } catch (_) {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  async function optimizeAllReceiptImages() {
    let savedBytes = 0;
    let count = 0;

    const processStore = async (storeName) => {
      const rows = await DB().getAll(storeName);
      for (const row of rows) {
        if (!row || !row.receiptImage || !String(row.receiptImage).startsWith('data:image/')) continue;
        const orig = String(row.receiptImage);
        if (orig.length <= 55000) continue;
        const next = await compressDataUrlImage(orig, 960, 0.65);
        if (next.length < orig.length - 4000) {
          savedBytes += (orig.length - next.length);
          count += 1;
          row.receiptImage = next;
          await DB().put(storeName, row);
        }
      }
    };

    await processStore('transactions');
    await processStore('messBazar');
    await S().loadAll();
    if (App.UI) App.UI.refreshAll();
    return { count, savedBytes };
  }

  async function openHealthCenterModal() {
    U().openModal(L('হেলথ, স্পিড ও ডেটাবেস রিপেয়ার', 'Health, Speed & Diagnostics'), `
      <div class="empty-state"><div class="empty-state-text">${L('ডেটাবেস স্ক্যান হচ্ছে...', 'Scanning database...')}</div></div>
    `);

    const aud = await runDatabaseAudit();
    const swStatus = isNativeApk()
      ? L('অ্যান্ড্রয়েড নেটিভ মোড', 'Native Android Mode')
      : (swRegistration ? L('অফলাইন PWA সক্রিয়', 'Offline PWA Active') : (window.location.protocol === 'file:' ? L('লোকাল ফাইল মোড', 'Local File Mode') : L('প্রস্তুত', 'Ready')));

    U().openModal(L('হেলথ, স্পিড ও ডেটাবেস রিপেয়ার', 'Health, Speed & Diagnostics'), `
      <div class="v30-hc-wrap no-translate">
        <div class="v30-hc-hero">
          <div class="v30-hc-score-row">
            <div>
              <div class="setting-sub">${L('ডেটাবেস হেলথ স্কোর', 'Database Health Score')}</div>
              <div class="v30-hc-score ${aud.healthScore < 95 ? 'is-warn' : ''}">${U().toDigits(aud.healthScore)}%</div>
            </div>
            <span class="badge ${aud.issuesTotal === 0 ? 'badge-income' : 'badge-warning'}">${aud.issuesTotal === 0 ? L('সম্পূর্ণ সুস্থ', 'Healthy') : `${U().toDigits(aud.issuesTotal)} ${L('টি সমস্যা', 'issues')}`}</span>
          </div>

          <div class="v30-sf-grid-3" style="margin-top:10px;">
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('মোট ডেটা', 'DB Size')}</div>
              <div class="v30-sf-kpi-val">${fmtSize(aud.totalJsonBytes)}</div>
            </div>
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('মোট রেকর্ড', 'Records')}</div>
              <div class="v30-sf-kpi-val">${U().toDigits(aud.totalRecords)}</div>
            </div>
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('রিসিট ছবি', 'Receipts')}</div>
              <div class="v30-sf-kpi-val">${fmtSize(aud.receiptBytes)}</div>
            </div>
          </div>
          <div class="setting-sub" style="margin-top:8px;">
            ${L('অফলাইন স্ট্যাটাস:', 'Offline Engine:')} <strong>${swStatus}</strong>
            ${aud.quotaMax > 0 ? ` · ${L('ব্রাউজার কোটা:', 'Quota:')} ${fmtSize(aud.quotaUsed)} / ${fmtSize(aud.quotaMax)}` : ''}
          </div>
        </div>

        <div class="v30-hc-card">
          <div style="font-weight:700;font-size:0.9rem;margin-bottom:4px;">${svg('wrench')} ${L('ডেটাবেস অটো-রিপেয়ার (Self-Healer)', 'Database Integrity & Self-Healer')}</div>
          <div class="v30-hc-issue">
            <span>${L('মুছে যাওয়া ওয়ালেট রেফারেন্স', 'Orphaned wallet links')}</span>
            <strong>${U().toDigits(aud.orphanWallets)}</strong>
          </div>
          <div class="v30-hc-issue">
            <span>${L('অকার্যকর ক্যাটাগরি রেফারেন্স', 'Orphaned category links')}</span>
            <strong>${U().toDigits(aud.orphanCats)}</strong>
          </div>
          <div class="v30-hc-issue">
            <span>${L('ত্রুটিপূর্ণ টাকার অঙ্ক', 'Corrupted numeric amounts')}</span>
            <strong>${U().toDigits(aud.badAmounts)}</strong>
          </div>
          <div class="v30-hc-issue">
            <span>${L('সিঙ্ক টাইমস্ট্যাম্প অনুপস্থিত', 'Missing sync timestamps')}</span>
            <strong>${U().toDigits(aud.missingTimestamps)}</strong>
          </div>
          <button type="button" id="v30-hc-heal-btn" class="btn btn-primary btn-block btn-sm" style="margin-top:10px;">
            ${svg('shield')} <span>${aud.issuesTotal > 0 ? L('১ ক্লিকে সব ঠিক করুন', 'Repair All Issues') : L('আবার যাচাই ও অপ্টিমাইজ করুন', 'Re-verify & Optimize')}</span>
          </button>
        </div>

        <div class="v30-hc-card">
          <div style="font-weight:700;font-size:0.9rem;margin-bottom:3px;">${svg('image')} ${L('স্মার্ট রিসিট ছবি অপ্টিমাইজার', 'Smart Receipt Photo Optimizer')}</div>
          <div class="setting-sub" style="margin-bottom:9px;">
            ${L(`কোনো ছবি না মুছেই বড় রিসিটগুলো স্মার্ট কম্প্রেস করে স্পেস বাঁচান (${U().toDigits(aud.heavyReceipts)}টি ভারী ছবি পাওয়া গেছে)।`, `Re-compress heavy receipts without deleting any photos (${aud.heavyReceipts} heavy receipts found).`)}
          </div>
          <button type="button" id="v30-hc-opt-img" class="btn btn-secondary btn-block btn-sm" ${aud.heavyReceipts === 0 ? 'disabled' : ''}>
            ${aud.heavyReceipts > 0 ? L('ভারী রিসিট ছবি কম্প্রেস করুন', 'Optimize Heavy Receipts') : L('সব রিসিট ছবি আগে থেকেই অপ্টিমাইজড', 'All Receipts Already Optimized')}
          </button>
        </div>

        ${deferredInstallPrompt && !isStandalonePwa() ? `
          <div class="v30-hc-card">
            <div style="font-weight:700;font-size:0.9rem;margin-bottom:3px;">${svg('download')} ${L('ওয়েব অ্যাপ হিসেবে ইনস্টল করুন (PWA)', 'Install Offline Web App')}</div>
            <div class="setting-sub" style="margin-bottom:9px;">${L('পিসি বা ফোনের হোম স্ক্রিনে ইনস্টল করে সম্পূর্ণ অফলাইনে নেটিভ অ্যাপের মতো চালান।', 'Install on desktop or mobile home screen for instant offline access.')}</div>
            <button type="button" id="v30-hc-install-pwa" class="btn btn-primary btn-block btn-sm">${L('এখনই ইনস্টল করুন', 'Install Now')}</button>
          </div>
        ` : ''}

        <div class="v30-hc-card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
            <strong style="font-size:0.86rem;">${L('ক্র্যাশ ও এরর লগ', 'Crash & Error Log')} (${U().toDigits(aud.crashLogs.length)})</strong>
            ${aud.crashLogs.length ? `<button type="button" class="section-action" id="v30-hc-clear-log" style="font-size:0.74rem;color:var(--expense);">${L('মুছুন', 'Clear')}</button>` : ''}
          </div>
          ${aud.crashLogs.length ? aud.crashLogs.slice(0, 5).map((e) => `
            <div class="setting-sub" style="padding:5px 0;border-top:1px solid var(--border);word-break:break-word;">
              <strong>${U().escapeHtml(String(e.at || '').slice(0, 16).replace('T', ' '))}</strong>: ${U().escapeHtml(String(e.msg || e))}
            </div>
          `).join('') : `<div class="setting-sub">${L('কোনো ক্র্যাশ রেকর্ড নেই—অ্যাপ মসৃণ চলছে।', 'No crashes recorded — running smoothly.')}</div>`}
        </div>
      </div>
    `);

    document.getElementById('v30-hc-heal-btn').onclick = async () => {
      const btn = document.getElementById('v30-hc-heal-btn');
      btn.disabled = true;
      const fixed = await healDatabaseIssues();
      U().toast(fixed > 0
        ? (isEn() ? `Repaired ${fixed} records` : `${U().toDigits(fixed)}টি রেকর্ড সফলভাবে ঠিক হয়েছে`)
        : L('ডেটাবেস সম্পূর্ণ সুস্থ আছে', 'Database is 100% healthy'));
      openHealthCenterModal();
    };

    const optBtn = document.getElementById('v30-hc-opt-img');
    if (optBtn) {
      optBtn.onclick = async () => {
        optBtn.disabled = true;
        optBtn.textContent = L('অপ্টিমাইজ হচ্ছে...', 'Optimizing...');
        const res = await optimizeAllReceiptImages();
        U().toast(res.count > 0
          ? (isEn() ? `Optimized ${res.count} receipts (saved ${fmtSize(res.savedBytes)})` : `${U().toDigits(res.count)}টি ছবি হালকা হয়েছে (${fmtSize(res.savedBytes)} বেঁচেছে)`)
          : L('সব ছবি আগেই অপ্টিমাইজড ছিল', 'Images already optimized'));
        openHealthCenterModal();
      };
    }

    const pwaBtn = document.getElementById('v30-hc-install-pwa');
    if (pwaBtn) pwaBtn.onclick = () => triggerPwaInstall();

    const clrLog = document.getElementById('v30-hc-clear-log');
    if (clrLog) clrLog.onclick = () => {
      localStorage.removeItem(ERR_LOG_KEY);
      U().toast(L('এরর লগ পরিষ্কার করা হয়েছে', 'Error log cleared'));
      openHealthCenterModal();
    };
  }

  /* =========================================================
     4. SCROLL-TO-TOP PILL, LAZY IMAGES & SETTINGS ENTRY
     ========================================================= */
  function installScrollToTopPill() {
    const main = document.getElementById('main-content');
    if (!main || document.getElementById('v30-top-pill')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'v30-top-pill';
    btn.className = 'v30-top-pill no-translate';
    const syncTopPillLabel = () => {
      const wantLbl = L('উপরে', 'Top');
      btn.setAttribute('aria-label', L('উপরে যান', 'Back to top'));
      const sp = btn.querySelector('span');
      if (sp) {
        if (sp.textContent !== wantLbl) sp.textContent = wantLbl;
      } else {
        btn.innerHTML = `${svg('arrowUp')} <span>${wantLbl}</span>`;
      }
    };
    syncTopPillLabel();
    btn.onclick = () => main.scrollTo({ top: 0, behavior: 'smooth' });
    document.body.appendChild(btn);
    setTimeout(syncTopPillLabel, 450);
    setTimeout(syncTopPillLabel, 1400);

    let scrollTick = false;
    main.addEventListener('scroll', () => {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        scrollTick = false;
        syncTopPillLabel();
        const activeTab = document.documentElement.getAttribute('data-active-tab') || '';
        const nearBottom = (main.scrollHeight - main.scrollTop - main.clientHeight) < 88;
        const showPill = main.scrollTop > 420 && !(activeTab === 'more' && nearBottom);
        btn.classList.toggle('is-show', showPill);
      });
    }, { passive: true });
  }

  function injectHealthSettingsCard() {
    const more = document.getElementById('view-more');
    if (!more) return;

    const existing = document.getElementById('v30-health-settings-btn');
    if (existing) existing.remove();

    const wrap = document.createElement('div');
    wrap.id = 'v30-health-settings-btn';
    wrap.className = 'no-translate';
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:10px;margin-bottom:12px;';

    const showInstall = Boolean(deferredInstallPrompt && !isStandalonePwa() && !isNativeApk());
    wrap.innerHTML = `
      <button type="button" class="v29-settings-group-btn" id="v30-open-health-btn">
        <div style="display:flex;align-items:center;gap:11px;min-width:0;">
          <div class="v29-sg-icon" style="background:rgba(16,185,129,0.13);color:#10b981;">${svg('activity')}</div>
          <div style="min-width:0;">
            <div class="setting-title">${L('হেলথ, স্পিড ও ডেটাবেস রিপেয়ার', 'Health, Speed & Diagnostics')}</div>
            <div class="setting-sub">${L('অটো-রিপেয়ার • রিসিট অপ্টিমাইজার • ক্র্যাশ লগ • শর্টকাট', 'Self-healer • Receipt optimizer • Crash log • Shortcuts')}</div>
          </div>
        </div>
        <span class="badge badge-primary">${L('খুলুন ›', 'Open ›')}</span>
      </button>
      ${showInstall ? `
        <button type="button" class="v29-settings-group-btn" id="v30-install-pwa-btn" style="border-color:rgba(16,185,129,0.4);">
          <div style="display:flex;align-items:center;gap:11px;min-width:0;">
            <div class="v29-sg-icon" style="background:rgba(59,130,246,0.14);color:#3b82f6;">${svg('download')}</div>
            <div style="min-width:0;">
              <div class="setting-title">${L('ওয়েব অ্যাপ ইনস্টল করুন (PWA)', 'Install Offline Web App')}</div>
              <div class="setting-sub">${L('অফলাইনে দ্রুত ব্যবহারের জন্য হোম স্ক্রিনে রাখুন', 'Add to home screen for instant offline access')}</div>
            </div>
          </div>
          <span class="badge badge-income">${L('ইনস্টল', 'Install')}</span>
        </button>
      ` : ''}
    `;

    const extraCard = document.getElementById('hisab-extra-settings-card');
    const verBar = document.getElementById('v30-version-bar');
    if (extraCard && extraCard.parentNode === more) extraCard.insertAdjacentElement('beforebegin', wrap);
    else if (verBar && verBar.parentNode === more) verBar.insertAdjacentElement('beforebegin', wrap);
    else more.appendChild(wrap);

    document.getElementById('v30-open-health-btn').onclick = () => openHealthCenterModal();
    const instBtn = document.getElementById('v30-install-pwa-btn');
    if (instBtn) instBtn.onclick = () => triggerPwaInstall();
  }

  function installGlobalShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (isAppSecurityLocked()) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);

      /* Ctrl+K / Cmd+K -> Spotlight Command Palette */
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        const ov = document.getElementById('v30-cmd-overlay');
        if (ov && !ov.classList.contains('hidden')) closeCommandPalette();
        else openCommandPalette();
        return;
      }

      if (isTyping) return;

      /* Alt+N -> New Transaction */
      if (e.altKey && (e.key === 'n' || e.key === 'N')) {
        e.preventDefault();
        if (App.UI) App.UI.openTransactionModal();
        return;
      }
      /* Alt+P -> Privacy Balance Eye */
      if (e.altKey && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        if (App.UI) App.UI.togglePrivacyMode();
        return;
      }
      /* Alt+1..5 -> Instant Tab Switch */
      if (e.altKey && ['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        const tabs = ['home', 'transactions', 'reports', 'tools', 'more'];
        if (App.UI) App.UI.switchTab(tabs[Number(e.key) - 1]);
        return;
      }
      /* ? -> Keyboard Shortcuts Sheet */
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const modalOpen = !document.getElementById('modal-overlay')?.classList.contains('hidden');
        if (!modalOpen) {
          e.preventDefault();
          openShortcutsModal();
        }
      }
    });
  }

  function markLazyImages() {
    document.querySelectorAll('img:not([loading])').forEach((img) => {
      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
    });
  }

  /* =========================================================
     5. PUBLIC API & BOOTSTRAP
     ========================================================= */
  App.PerfPWA = {
    openCommandPalette,
    openShortcutsModal,
    openHealthCenterModal,
    runDatabaseAudit,
    healDatabaseIssues,
    optimizeAllReceiptImages,
    triggerPwaInstall
  };

  registerPwaServiceWorker();

  document.addEventListener('DOMContentLoaded', () => {
    installScrollToTopPill();
    installGlobalShortcuts();
    handleLaunchShortcutHash();

    if (App.Tools && typeof App.Tools.renderMore === 'function') {
      const origMore = App.Tools.renderMore.bind(App.Tools);
      App.Tools.renderMore = function () {
        origMore();
        setTimeout(injectHealthSettingsCard, 40);
      };
    }

    if (App.UI && typeof App.UI.refreshAll === 'function') {
      const origRef = App.UI.refreshAll.bind(App.UI);
      App.UI.refreshAll = function () {
        origRef();
        if (typeof requestIdleCallback === 'function') requestIdleCallback(markLazyImages, { timeout: 600 });
        else setTimeout(markLazyImages, 150);
      };
    }

    setTimeout(() => {
      markLazyImages();
      if (S() && S().activeTab === 'more') injectHealthSettingsCard();
    }, 450);
  });
})();
