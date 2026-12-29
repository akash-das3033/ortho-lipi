/* =========================================================
   অর্থলিপি v2.9 Final — Settings Vault, 5-Year Durability,
   Trash Bin (30d), Storage Cleaner, Year Archive, Encrypted
   Local & Cloud Backup, Rollback Restore, Auto-Lock,
   Currency Switcher, Auto Dark, Lite Mode, Zero-Network,
   Remote Links, Mini Guide & Global Crash Recovery
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;

  const FIREBASE_DB_URL = 'https://hisabpro-ee4ec-default-rtdb.asia-southeast1.firebasedatabase.app';
  const ZERO_NET_KEY = 'ortholipi_zero_network_v29';
  const REMOTE_CFG_KEY = 'ortholipi_remote_cfg_v29';
  const ERR_LOG_KEY = 'ortholipi_error_log_v29';
  const TRASH_DAYS = 30;

  const CURRENCIES = [
    { sym: '৳', name: 'টাকা (BDT)' },
    { sym: '$', name: 'ডলার (USD)' },
    { sym: '₹', name: 'রুপি (INR)' },
    { sym: '£', name: 'পাউন্ড (GBP)' },
    { sym: '€', name: 'ইউরো (EUR)' },
    { sym: 'SAR', name: 'রিয়াল (SAR)' },
    { sym: 'AED', name: 'দিরহাম (AED)' }
  ];

  const TRASH_STORE_LABELS = {
    transactions: 'লেনদেন',
    notes: 'নোট',
    tasks: 'টাস্ক',
    debts: 'দেনা-পাওনা',
    savings: 'সঞ্চয় লক্ষ্য',
    tuitionStudents: 'টিউশন শিক্ষার্থী',
    messMembers: 'মেস সদস্য',
    messBazar: 'মেস বাজার/খরচ',
    messDeposits: 'মেস জমা'
  };

  let bypassTrash = false;
  let lastHiddenAt = 0;

  function round2(n) {
    const v = Number(n);
    return Number.isFinite(v) ? Math.round((v + Number.EPSILON) * 100) / 100 : 0;
  }

  function isZeroNetwork() {
    return localStorage.getItem(ZERO_NET_KEY) === '1';
  }

  function getRemoteCfg() {
    try { return JSON.parse(localStorage.getItem(REMOTE_CFG_KEY) || '{}') || {}; } catch (_) { return {}; }
  }

  /* =======================================================
     1. GLOBAL FETCH GUARD (ZERO-NETWORK + 8s SAFE TIMEOUT)
     ======================================================= */
  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  let allowManualCloudOnce = false;

  if (origFetch && !window._v29FetchPatched) {
    window._v29FetchPatched = true;
    window.fetch = function (input, init = {}) {
      const url = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      const isExternal = /^https?:\/\//i.test(url);

      if (isExternal && isZeroNetwork() && !allowManualCloudOnce && !window.__olAllowNetworkOnce) {
        return Promise.reject(new Error('Offline Zero-Network Mode active'));
      }

      if (isExternal && typeof AbortController === 'function' && !init.signal) {
        const ctrl = new AbortController();
        const isDriveReq = url.includes('googleapis.com');
        const isCloudReq = url.includes('userVaults') || url.includes('identitytoolkit') || url.includes('securetoken');
        const tm = setTimeout(() => ctrl.abort(), isDriveReq ? 45000 : (isCloudReq ? 30000 : 8500));
        return origFetch(input, { ...init, signal: ctrl.signal }).finally(() => clearTimeout(tm));
      }
      return origFetch(input, init);
    };
  }

  /* =======================================================
     2. GLOBAL CRASH RECOVERY & ERROR LOGGER
     ======================================================= */
  function logErrorLocally(msg) {
    try {
      const list = JSON.parse(localStorage.getItem(ERR_LOG_KEY) || '[]');
      list.unshift({ at: new Date().toISOString(), msg: String(msg || 'Unknown error').slice(0, 220) });
      localStorage.setItem(ERR_LOG_KEY, JSON.stringify(list.slice(0, 12)));
    } catch (_) {}
  }

  function showCrashRecoveryBar(errText) {
    if (document.getElementById('v29-crash-banner')) return;
    const bar = document.createElement('div');
    bar.id = 'v29-crash-banner';
    bar.className = 'v29-crash-banner';
    bar.innerHTML = `
      <div style="font-weight:700;font-size:0.9rem;color:var(--expense);margin-bottom:4px;">⚠️ একটি অপ্রত্যাশিত সমস্যা হয়েছে</div>
      <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:9px;">আপনার হিসাব ১০০% সুরক্ষিত আছে। অ্যাপটি রিলোড বা ক্যাশ রিপেয়ার করুন।</div>
      <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:6px;">
        <button type="button" class="btn btn-primary btn-sm" onclick="location.reload()">রিলোড করুন</button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="App.Vault.safeCacheRepair()">ক্যাশ রিপেয়ার</button>
        <button type="button" class="btn btn-secondary btn-sm" style="padding:4px 9px;" onclick="this.closest('#v29-crash-banner').remove()">✕</button>
      </div>
    `;
    document.body.appendChild(bar);
    logErrorLocally(errText);
  }

  window.addEventListener('error', (ev) => {
    const msg = ev && ev.message ? ev.message : 'Script error';
    if (/ResizeObserver|AbortError|Zero-Network|Script error\.?$/i.test(msg)) return;
    logErrorLocally(msg);
    if (ev && ev.error && !document.getElementById('v29-crash-banner')) showCrashRecoveryBar(msg);
  });

  window.addEventListener('unhandledrejection', (ev) => {
    const msg = ev && ev.reason ? (ev.reason.message || String(ev.reason)) : '';
    if (!msg || /AbortError|Zero-Network|Failed to fetch|NetworkError|Load failed|cancelled|canceled/i.test(msg)) return;
    logErrorLocally('Promise: ' + msg);
    /* Prevent stuck disabled submit buttons inside an open modal after an unexpected async failure */
    try {
      const mBody = document.getElementById('modal-body');
      if (mBody) {
        mBody.querySelectorAll('button[type="submit"][disabled]').forEach((b) => { b.disabled = false; });
      }
    } catch (_) {}
  });

  /* =======================================================
     3. OFFLINE AES-GCM ENCRYPTION ENGINE (WITH FALLBACK)
     ======================================================= */
  function bytesToB64(bytes) {
    let bin = '';
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    for (let i = 0; i < arr.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, arr.subarray(i, i + 0x8000));
    }
    return btoa(bin);
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function hashSlotKey(rawKey) {
    const str = String(rawKey || '').trim().toLowerCase();
    if (window.crypto && window.crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ol_v29_' + str));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
    }
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'bk_' + (h >>> 0).toString(16) + '_' + str.replace(/[^a-z0-9]/g, '').slice(0, 12);
  }

  async function encryptString(plainText, password) {
    const enc = new TextEncoder();
    const dataBytes = enc.encode(plainText);
    if (window.crypto && window.crypto.subtle) {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const keyMat = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
        keyMat,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt']
      );
      const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, dataBytes);
      return {
        app: 'OrthoLipi_Encrypted',
        alg: 'AES-GCM',
        v: '2.9',
        salt: bytesToB64(salt),
        iv: bytesToB64(iv),
        data: bytesToB64(new Uint8Array(cipher))
      };
    }

    /* HTTP/file:// প্রিভিউর জন্য অফলাইন ফলব্যাক এনক্রিপশন */
    const keyBytes = enc.encode(password + '::OrthoLipiV29');
    const out = new Uint8Array(dataBytes.length);
    for (let i = 0; i < dataBytes.length; i++) {
      out[i] = dataBytes[i] ^ keyBytes[i % keyBytes.length] ^ ((i * 31) & 255);
    }
    return { app: 'OrthoLipi_Encrypted', alg: 'XOR-FALLBACK', v: '2.9', data: bytesToB64(out) };
  }

  async function decryptPayload(wrapper, password) {
    const enc = new TextEncoder();
    const dec = new TextDecoder();
    if (!wrapper || wrapper.app !== 'OrthoLipi_Encrypted' || !wrapper.data) {
      throw new Error('এনক্রিপ্টেড ফাইল ফরম্যাট সঠিক নয়');
    }

    if (wrapper.alg === 'AES-GCM') {
      if (!(window.crypto && window.crypto.subtle)) {
        throw new Error('এই ব্রাউজারটি AES-GCM ডিক্রিপশন সাপোর্ট করে না');
      }
      const salt = b64ToBytes(wrapper.salt);
      const iv = b64ToBytes(wrapper.iv);
      const cipher = b64ToBytes(wrapper.data);
      const keyMat = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
        keyMat,
        { name: 'AES-GCM', length: 256 },
        false,
        ['decrypt']
      );
      const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
      return dec.decode(plainBuf);
    }

    const raw = b64ToBytes(wrapper.data);
    const keyBytes = enc.encode(password + '::OrthoLipiV29');
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) {
      out[i] = raw[i] ^ keyBytes[i % keyBytes.length] ^ ((i * 31) & 255);
    }
    return dec.decode(out);
  }

  /* =======================================================
     4. 30-DAY TRASH BIN (AUTO-INTERCEPT DELETIONS)
     ======================================================= */
  function getTrashList() {
    const raw = (S() && S().settings && Array.isArray(S().settings.v29TrashBin)) ? S().settings.v29TrashBin : [];
    const cutoff = Date.now() - TRASH_DAYS * 86400000;
    return raw.filter((x) => x && x.deletedAt && new Date(x.deletedAt).getTime() >= cutoff);
  }

  async function pushToTrash(storeName, item) {
    if (!item || !TRASH_STORE_LABELS[storeName]) return;
    const label = item.note || item.title || item.name || item.personName || item.buyerName || TRASH_STORE_LABELS[storeName];
    const list = getTrashList();
    list.unshift({
      trashId: U().uid('tr'),
      storeName,
      label: String(label).slice(0, 60),
      amount: item.amount !== undefined ? round2(item.amount) : null,
      deletedAt: new Date().toISOString(),
      item
    });
    await S().saveSetting('v29TrashBin', list.slice(0, 150));
  }

  function installTrashInterceptor() {
    if (!DB() || DB()._v29TrashInstalled) return;
    DB()._v29TrashInstalled = true;
    const origDel = DB().delete.bind(DB());

    DB().delete = async function (storeName, key) {
      if (!bypassTrash && TRASH_STORE_LABELS[storeName]) {
        try {
          const item = await DB().get(storeName, key);
          if (item) await pushToTrash(storeName, item);
        } catch (_) {}
      }
      return origDel(storeName, key);
    };
  }

  /* =======================================================
     5. SAFE VALIDATED RESTORE WITH AUTO-ROLLBACK
     ======================================================= */
  function validateBackupSchema(parsed) {
    if (!parsed || typeof parsed !== 'object') return 'ব্যাকআপ ফাইলটি বৈধ JSON নয়';
    if (parsed.app !== 'HisabPro' || !parsed.data || typeof parsed.data !== 'object') {
      return 'এটি সঠিক অর্থলিপি (Ortho Lipi) ব্যাকআপ ফাইল নয়';
    }
    if (!Array.isArray(parsed.data.accounts) || !parsed.data.accounts.length) {
      return 'ব্যাকআপ ফাইলে কোনো অ্যাকাউন্ট ডেটা নেই';
    }
    return '';
  }

  async function safeRestorePayload(parsed) {
    const err = validateBackupSchema(parsed);
    if (err) {
      U().toast(err);
      return false;
    }

    let rollbackSnapshot = null;
    try {
      rollbackSnapshot = await DB().exportAllData();
      bypassTrash = true;
      await DB().importAllData(parsed);
      await S().loadAll();
      bypassTrash = false;
      App.UI.refreshAll();
      U().haptic(18);
      U().toast('✅ সকল ডেটা যাচাই করে সফলভাবে রিস্টোর হয়েছে!');
      return true;
    } catch (e) {
      console.error('Restore failed, rolling back:', e);
      if (rollbackSnapshot) {
        try {
          await DB().importAllData(rollbackSnapshot);
          await S().loadAll();
          App.UI.refreshAll();
        } catch (_) {}
      }
      bypassTrash = false;
      U().toast('রিস্টোর ব্যর্থ হয়েছে—আপনার আগের ডেটা নিরাপদে ফিরিয়ে আনা হয়েছে');
      return false;
    }
  }

  /* =======================================================
     6. CURRENCY, AUTO DARK MODE, LITE MODE & BACKUP REMINDER
     ======================================================= */
  function installCurrencyAndPreferences() {
    if (U() && !U()._v29CurrPatched) {
      U()._v29CurrPatched = true;
      U().formatMoney = function (amount, forceShow = false) {
        const sym = (S() && S().settings && S().settings.currencySymbol) || '৳';
        if (!forceShow && S() && S().settings && S().settings.privacyMode) {
          return `${sym} •••••`;
        }
        const num = this.safeNum(amount);
        const sign = num < 0 ? '-' : '';
        const abs = Math.abs(num);
        const formatted = abs.toLocaleString('en-IN', {
          minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
          maximumFractionDigits: 2
        });
        return this.toDigits(`${sign}${sym} ${formatted}`);
      };
    }

    /* ব্যাকআপ রিমাইন্ডার শিডিউল (৭/১৫/৩০ দিন/বন্ধ) */
    if (App.Premium && !App.Premium._v29BackupRemPatched) {
      App.Premium._v29BackupRemPatched = true;
      const origGetRem = App.Premium.getBackupReminderHTML.bind(App.Premium);
      App.Premium.getBackupReminderHTML = function () {
        const days = Number(S().settings.backupReminderDays ?? 15);
        if (days <= 0) return '';
        if (!S().transactions || S().transactions.length < 5) return '';
        const last = S().settings.lastBackupAt;
        if (last) {
          const diffDays = Math.floor((Date.now() - new Date(last).getTime()) / 86400000);
          if (diffDays < days) return '';
        }
        return origGetRem();
      };
    }

    /* অটো ডার্ক মোড (Light / Dark / System) + লাইট পারফরম্যান্স মোড */
    const applySystemThemeAndPerf = () => {
      if (!S() || !S().settings) return;
      const mode = S().settings.themeMode || (S().settings.theme === 'dark' ? 'dark' : 'light');
      if (mode === 'system' && window.matchMedia) {
        const isDarkSys = window.matchMedia('(prefers-color-scheme: dark)').matches;
        S().settings.theme = isDarkSys ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', S().settings.theme);
      }
      document.documentElement.setAttribute('data-perf', S().settings.liteMode ? 'lite' : 'full');
    };

    if (App.UI && typeof App.UI.applyTheme === 'function') {
      const origApply = App.UI.applyTheme.bind(App.UI);
      App.UI.applyTheme = function () {
        applySystemThemeAndPerf();
        origApply();
        applySystemThemeAndPerf();
      };
    }

    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onMq = () => {
        if (S() && S().settings && S().settings.themeMode === 'system') {
          App.UI.applyTheme();
        }
      };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
    }

    /* অটো-লক টাইমার (মিনিমাইজ করলে বা ১/৫ মিনিট পর) */
    document.addEventListener('visibilitychange', () => {
      if (!S() || !S().settings || !S().settings.pinEnabled) return;
      const timerMode = String(S().settings.autoLockSec ?? 'off');
      if (timerMode === 'off') return;
      if (document.hidden) {
        lastHiddenAt = Date.now();
      } else if (lastHiddenAt > 0) {
        const elapsed = (Date.now() - lastHiddenAt) / 1000;
        lastHiddenAt = 0;
        if (elapsed >= Number(timerMode)) {
          App.UI.initPinLock();
        }
      }
    });

    /* ডিফল্ট কুইক ওয়ালেট সিলেক্টর (নতুন লেনদেন ফর্মে) */
    if (App.UI && typeof App.UI.openTransactionModal === 'function') {
      const origTx = App.UI.openTransactionModal.bind(App.UI);
      App.UI.openTransactionModal = function (txId = null, prefillDate = null) {
        origTx(txId, prefillDate);
        if (!txId && S().settings && S().settings.defaultWalletId) {
          const walSel = document.getElementById('tx-wallet');
          if (walSel && Array.from(walSel.options).some((o) => o.value === S().settings.defaultWalletId)) {
            walSel.value = S().settings.defaultWalletId;
          }
        }
      };
    }

    /* রিস্টোর হুক (পুরোনো importBackup-কে রোলব্যাক সেফটিতে আপগ্রেড) */
    if (App.Tools) {
      App.Tools.importBackup = async function (file) {
        const ok = await U().confirm(
          'ব্যাকআপ রিস্টোর করবেন?',
          'রিস্টোর করার আগে ফাইলটি যাচাই করা হবে এবং সমস্যা হলে আগের ডেটা অটো ফেরত আসবে।'
        );
        if (!ok) return;
        const reader = new FileReader();
        reader.onload = async (ev) => {
          try {
            const parsed = JSON.parse(ev.target.result);
            if (parsed && parsed.app === 'OrthoLipi_Encrypted') {
              App.Vault.openDecryptRestorePrompt(parsed);
              return;
            }
            await safeRestorePayload(parsed);
          } catch (_) {
            U().toast('সঠিক ব্যাকআপ (.json) ফাইল নির্বাচন করুন');
          }
        };
        reader.readAsText(file);
      };
    }
  }

  /* =======================================================
     7. REMOTE-CONTROLLED DEVELOPER & SUPPORT LINKS + SKELETONS
     ======================================================= */
  async function syncRemoteLinksSilent() {
    if (isZeroNetwork() || !navigator.onLine) return;
    try {
      const res = await fetch(`${FIREBASE_DB_URL}/appConfig.json`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data && typeof data === 'object') {
        localStorage.setItem(REMOTE_CFG_KEY, JSON.stringify(data));
      }
    } catch (_) {}
  }

  function installRemoteLinksAndSkeletons() {
    /* ডেভেলপার মডালের কন্টাক্ট লিংক রিমোট appConfig থেকে আপডেট করা */
    if (App.Finish && typeof App.Finish.openDeveloperModal === 'function') {
      const origDev = App.Finish.openDeveloperModal.bind(App.Finish);
      App.Finish.openDeveloperModal = function () {
        origDev();
        const cfg = getRemoteCfg();
        const body = document.getElementById('modal-body');
        if (!body) return;
        if (cfg.whatsapp) {
          const clean = String(cfg.whatsapp).replace(/[^\d]/g, '');
          const wa = body.querySelector('a[href*="whatsapp.com"]');
          if (wa && clean) wa.href = `https://api.whatsapp.com/send?phone=${clean}`;
        }
        if (cfg.facebook) {
          const fb = body.querySelector('a[href*="facebook.com"]');
          if (fb) fb.href = cfg.facebook;
        }
        if (cfg.telegram || cfg.telegramUrl) {
          const tg = body.querySelector('a[href*="t.me"]');
          if (tg) tg.href = cfg.telegram || cfg.telegramUrl;
        }
        if (cfg.email) {
          const em = body.querySelector('a[href^="mailto:"]');
          if (em) em.href = `mailto:${cfg.email}`;
        }
      };
    }

    /* কমিউনিটি হাব লোডিংয়ে স্কেলেটন শিমার দেখানো */
    if (App.CommunityAdmin && typeof App.CommunityAdmin.openHub === 'function') {
      const origHub = App.CommunityAdmin.openHub.bind(App.CommunityAdmin);
      App.CommunityAdmin.openHub = function (tab = 'reviews') {
        const p = origHub(tab);
        const body = document.getElementById('modal-body');
        if (body && body.textContent.includes('লোড হচ্ছে')) {
          body.innerHTML = App.Vault.skeletonHTML(3);
        }
        return p;
      };
    }
  }

  /* =======================================================
     8. CLEAN 3-GROUP SETTINGS INJECTOR + UPGRADED BACKUP MODAL
     ======================================================= */
  function injectVaultSettingsGroups() {
    const more = document.getElementById('view-more');
    if (!more) return;

    /* ভার্সন ফুটার আপডেট */
    const verFoot = document.getElementById('v28-version-footer');
    if (verFoot) verFoot.textContent = `App Version: ${window.APP_VERSION || '2.9'} Final`;

    if (document.getElementById('v29-storage-card') || document.getElementById('v29-pref-card')) return;

    const trashCnt = getTrashList().length;
    const curSym = (S().settings && S().settings.currencySymbol) || '৳';

    const storageCard = document.createElement('div');
    storageCard.id = 'v29-storage-card';
    storageCard.innerHTML = `
      <button type="button" class="v29-settings-group-btn" onclick="App.Vault.openStorageModal()">
        <div style="display:flex;align-items:center;gap:11px;min-width:0;">
          <div class="v29-sg-icon">🗄️</div>
          <div style="min-width:0;">
            <div class="setting-title">স্টোরেজ, ট্র্যাশ ও মেইনটেন্যান্স</div>
            <div class="setting-sub">৩০ দিনের ট্র্যাশ (${U().toDigits(trashCnt)}) • রিসিট ক্লিনার • বছর আর্কাইভ • রিপেয়ার</div>
          </div>
        </div>
        <span class="badge badge-primary">খুলুন ›</span>
      </button>
    `;

    const prefCard = document.createElement('div');
    prefCard.id = 'v29-pref-card';
    prefCard.innerHTML = `
      <button type="button" class="v29-settings-group-btn" onclick="App.Vault.openPreferencesModal()">
        <div style="display:flex;align-items:center;gap:11px;min-width:0;">
          <div class="v29-sg-icon" style="background:rgba(59,130,246,0.12);color:#2563eb;">⚙️</div>
          <div style="min-width:0;">
            <div class="setting-title">অ্যাপ প্রেফারেন্স ও ব্যবহারবিধি</div>
            <div class="setting-sub">মুদ্রা (${U().escapeHtml(curSym)}) • ডিফল্ট ওয়ালেট • অফলাইন সুইচ • গাইড</div>
          </div>
        </div>
        <span class="badge badge-primary">খুলুন ›</span>
      </button>
    `;

    const extraCard = document.getElementById('hisab-extra-settings-card');
    if (extraCard && extraCard.parentNode === more) {
      extraCard.insertAdjacentElement('beforebegin', storageCard);
      extraCard.insertAdjacentElement('beforebegin', prefCard);
    } else if (verFoot && verFoot.parentNode === more) {
      verFoot.insertAdjacentElement('beforebegin', storageCard);
      verFoot.insertAdjacentElement('beforebegin', prefCard);
    } else {
      more.appendChild(storageCard);
      more.appendChild(prefCard);
    }
  }

  /* =======================================================
     PUBLIC API: App.Vault
     ======================================================= */
  App.Vault = {
    skeletonHTML(count = 3) {
      let out = '<div class="v29-skel-wrap">';
      for (let i = 0; i < count; i++) {
        out += '<div class="v29-skel-card"><div class="v29-skel-line v29-skel-w-40"></div><div class="v29-skel-line v29-skel-w-90"></div><div class="v29-skel-line v29-skel-w-65"></div></div>';
      }
      return out + '</div>';
    },

    /* -----------------------------------------------------
       A. UPGRADED BACKUP & RESTORE MODAL (FULL + LITE + ENCRYPTED + CLOUD)
       ----------------------------------------------------- */
    openSuperBackupModal() {
      const lastBk = S().settings.lastBackupAt
        ? `সর্বশেষ ব্যাকআপ: ${U().formatDateBn(String(S().settings.lastBackupAt).slice(0, 10))}`
        : 'আপনার হিসাব ১০০% অফলাইনে ফোনেই সুরক্ষিত থাকে।';

      U().openModal('ডেটা ব্যাকআপ ও রিস্টোর (Pro)', `
        <p class="setting-sub" style="margin-bottom:12px;">${lastBk}</p>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <button type="button" class="btn btn-primary btn-block" onclick="App.Tools.exportBackup()">💾 সম্পূর্ণ ব্যাকআপ (.json)</button>
          <button type="button" class="btn btn-secondary btn-block" onclick="App.Vault.exportLiteBackup()">🪶 ছবি ছাড়া হালকা ব্যাকআপ (.json)</button>
          <button type="button" class="btn btn-secondary btn-block" style="border-color:#7c3aed;color:#7c3aed;" onclick="App.Vault.openEncryptedBackupModal()">🔐 পাসওয়ার্ড-লকড এনক্রিপ্টেড ব্যাকআপ</button>
          <button type="button" class="btn btn-secondary btn-block" style="border-color:#0284c7;color:#0284c7;" onclick="App.Vault.openCloudBackupModal()">☁️ এনক্রিপ্টেড ক্লাউড ব্যাকআপ ও রিস্টোর</button>
          <button type="button" class="btn btn-secondary btn-block" style="border-color:var(--primary);color:var(--primary);" onclick="App.V28 && App.V28.exportPdfBackup()">📄 সম্পূর্ণ PDF ব্যাকআপ (.pdf)</button>
          <label class="btn btn-secondary btn-block" style="cursor:pointer;">
            📥 ব্যাকআপ রিস্টোর করুন (.json / এনক্রিপ্টেড)
            <input type="file" id="v29-restore-inp" accept=".json,application/json" style="display:none;" />
          </label>
          <hr style="border:none;border-top:1px solid var(--border);margin:4px 0;" />
          <button type="button" class="btn btn-danger btn-sm btn-block" onclick="App.Vault.safeFactoryReset()">🗑️ সব ডেটা মুছে নতুন শুরু করুন</button>
        </div>
      `);

      const inp = document.getElementById('v29-restore-inp');
      if (inp) {
        inp.onchange = (e) => {
          const f = e.target.files[0];
          if (f && App.Tools) { U().closeModal(); App.Tools.importBackup(f); }
          e.target.value = '';
        };
      }
    },

    async exportLiteBackup() {
      const payload = await DB().exportAllData();
      /* ছবি (রিসিট ও অ্যাভাটার) বাদ দিয়ে সুপার হালকা ফাইল */
      if (Array.isArray(payload.data.transactions)) {
        payload.data.transactions = payload.data.transactions.map((t) => ({ ...t, receiptImage: '' }));
      }
      if (Array.isArray(payload.data.messBazar)) {
        payload.data.messBazar = payload.data.messBazar.map((b) => ({ ...b, receiptImage: '' }));
      }
      await S().saveSetting('lastBackupAt', new Date().toISOString());
      U().downloadFile(`OrthoLipi_LiteBackup_${U().todayISO()}.json`, JSON.stringify(payload), 'application/json');
      U().toast('ছবি ছাড়া হালকা ব্যাকআপ ডাউনলোড হয়েছে!');
    },

    openEncryptedBackupModal() {
      U().openModal('পাসওয়ার্ড-লকড এনক্রিপ্টেড ব্যাকআপ', `
        <form id="v29-enc-bk-form">
          <p class="setting-sub" style="margin-bottom:10px;">এই ব্যাকআপটি আপনার পাসওয়ার্ড দিয়ে AES-256 এনক্রিপ্ট করা হবে। পাসওয়ার্ড ছাড়া কেউ এটি খুলতে পারবে না।</p>
          <div class="form-group">
            <label class="form-label">গোপন পাসওয়ার্ড / পিন (কমপক্ষে ৪ অক্ষর) *</label>
            <input type="password" id="v29-enc-pass" class="form-control" minlength="4" required autofocus />
          </div>
          <div class="form-group">
            <label class="form-label">পাসওয়ার্ড নিশ্চিত করুন *</label>
            <input type="password" id="v29-enc-pass2" class="form-control" minlength="4" required />
          </div>
          <label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:0.84rem;">
            <input type="checkbox" id="v29-enc-lite" checked /> ছবি বাদ দিয়ে হালকা ফাইল বানান (দ্রুততর)
          </label>
          <button type="submit" class="btn btn-primary btn-block">🔐 এনক্রিপ্টেড ব্যাকআপ ডাউনলোড</button>
        </form>
      `);
      document.getElementById('v29-enc-bk-form').onsubmit = async (e) => {
        e.preventDefault();
        const p1 = document.getElementById('v29-enc-pass').value;
        const p2 = document.getElementById('v29-enc-pass2').value;
        if (p1 !== p2) { U().toast('দুটি পাসওয়ার্ড মেলেনি'); return; }
        const payload = await DB().exportAllData();
        if (document.getElementById('v29-enc-lite').checked && Array.isArray(payload.data.transactions)) {
          payload.data.transactions = payload.data.transactions.map((t) => ({ ...t, receiptImage: '' }));
        }
        const encrypted = await encryptString(JSON.stringify(payload), p1);
        await S().saveSetting('lastBackupAt', new Date().toISOString());
        U().downloadFile(`OrthoLipi_Encrypted_${U().todayISO()}.json`, JSON.stringify(encrypted), 'application/json');
        U().closeModal();
        U().toast('🔐 এনক্রিপ্টেড ব্যাকআপ ডাউনলোড হয়েছে!');
      };
    },

    openDecryptRestorePrompt(encWrapper) {
      U().openModal('এনক্রিপ্টেড ব্যাকআপ আনলক', `
        <form id="v29-dec-form">
          <p class="setting-sub" style="margin-bottom:10px;">এই ব্যাকআপ ফাইলটি পাসওয়ার্ড দিয়ে লক করা। রিস্টোর করতে পাসওয়ার্ড দিন:</p>
          <div class="form-group"><input type="password" id="v29-dec-pass" class="form-control" placeholder="পাসওয়ার্ড লিখুন..." required autofocus /></div>
          <button type="submit" class="btn btn-primary btn-block">🔓 আনলক ও রিস্টোর করুন</button>
        </form>
      `);
      document.getElementById('v29-dec-form').onsubmit = async (e) => {
        e.preventDefault();
        const pass = document.getElementById('v29-dec-pass').value;
        try {
          const plain = await decryptPayload(encWrapper, pass);
          const parsed = JSON.parse(plain);
          U().closeModal();
          await safeRestorePayload(parsed);
        } catch (_) {
          U().toast('ভুল পাসওয়ার্ড! ফাইলটি আনলক করা যায়নি।');
        }
      };
    },

    openCloudBackupModal() {
      const savedKey = (S().settings && S().settings.cloudBackupKey) || (S().settings && S().settings.profilePhone) || (S().settings && S().settings.profileEmail) || '';
      const lastCloud = (S().settings && S().settings.lastCloudBackupAt) || '';

      U().openModal('এনক্রিপ্টেড ক্লাউড ব্যাকআপ', `
        <p class="setting-sub" style="margin-bottom:10px;">
          ফোন হারালেও হিসাব নিরাপদ থাকবে। আপনার ডেটা ফোনেই পাসওয়ার্ড দিয়ে <strong>এনক্রিপ্ট হয়ে</strong> ক্লাউডে সেভ হয়—ডেভেলপার বা সার্ভার কেউই আপনার হিসাব পড়তে পারবে না।
        </p>
        ${lastCloud ? `<div class="card" style="padding:8px 11px;font-size:0.8rem;background:var(--primary-soft);margin-bottom:10px;">☁️ সর্বশেষ ক্লাউড ব্যাকআপ: <strong>${U().formatDateBn(lastCloud.slice(0, 10))}</strong></div>` : ''}
        <div class="form-group">
          <label class="form-label">আপনার ব্যাকআপ আইডি (মোবাইল নম্বর বা ইমেইল) *</label>
          <input type="text" id="v29-cb-id" class="form-control" value="${U().escapeHtml(savedKey)}" placeholder="যেমন: 017XXXXXXXX বা name@gmail.com" required />
        </div>
        <div class="form-group">
          <label class="form-label">গোপন পাসওয়ার্ড / পিন (মনে রাখবেন) *</label>
          <input type="password" id="v29-cb-pass" class="form-control" placeholder="কমপক্ষে ৪ অক্ষর..." required />
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
          <button type="button" class="btn btn-primary btn-sm" onclick="App.Vault.runCloudBackup()">☁️ আপলোড (ব্যাকআপ)</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Vault.runCloudRestore()">📥 ক্লাউড রিস্টোর</button>
        </div>
      `);
    },

    async runCloudBackup() {
      if (!navigator.onLine) { U().toast('ইন্টারনেট সংযোগ চালু করুন'); return; }
      const id = (document.getElementById('v29-cb-id').value || '').trim();
      const pass = document.getElementById('v29-cb-pass').value || '';
      if (id.length < 4 || pass.length < 4) { U().toast('ব্যাকআপ আইডি ও কমপক্ষে ৪ অক্ষরের পাসওয়ার্ড দিন'); return; }

      try {
        U().toast('এনক্রিপ্ট করে ক্লাউডে পাঠানো হচ্ছে...');
        const payload = await DB().exportAllData();
        /* ক্লাউড হালকা রাখতে ছবি বাদ */
        if (Array.isArray(payload.data.transactions)) {
          payload.data.transactions = payload.data.transactions.map((t) => ({ ...t, receiptImage: '' }));
        }
        if (Array.isArray(payload.data.messBazar)) {
          payload.data.messBazar = payload.data.messBazar.map((b) => ({ ...b, receiptImage: '' }));
        }
        const encrypted = await encryptString(JSON.stringify(payload), pass);
        encrypted.savedAt = new Date().toISOString();
        const slot = await hashSlotKey(id);

        allowManualCloudOnce = true;
        const res = await fetch(`${FIREBASE_DB_URL}/cloudBackups/${slot}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(encrypted)
        });
        allowManualCloudOnce = false;
        if (!res.ok) throw new Error('HTTP ' + res.status);

        await S().saveSetting('cloudBackupKey', id);
        await S().saveSetting('lastCloudBackupAt', encrypted.savedAt);
        await S().saveSetting('lastBackupAt', encrypted.savedAt);
        U().haptic(18);
        U().closeModal();
        U().toast('☁️ এনক্রিপ্টেড ক্লাউড ব্যাকআপ সফল হয়েছে!');
      } catch (err) {
        allowManualCloudOnce = false;
        console.error(err);
        U().toast('ক্লাউড ব্যাকআপ ব্যর্থ হয়েছে—ইন্টারনেট বা Firebase Rules চেক করুন');
      }
    },

    async runCloudRestore() {
      if (!navigator.onLine) { U().toast('ইন্টারনেট সংযোগ চালু করুন'); return; }
      const id = (document.getElementById('v29-cb-id').value || '').trim();
      const pass = document.getElementById('v29-cb-pass').value || '';
      if (id.length < 4 || pass.length < 4) { U().toast('সঠিক আইডি ও পাসওয়ার্ড দিন'); return; }
      if (!(await U().confirm('ক্লাউড থেকে রিস্টোর করবেন?', 'ক্লাউডের ব্যাকআপ ডিক্রিপ্ট করে আপনার অ্যাপে বসানো হবে।'))) return;

      try {
        U().toast('ক্লাউড থেকে ডেটা আনা হচ্ছে...');
        const slot = await hashSlotKey(id);
        allowManualCloudOnce = true;
        const res = await fetch(`${FIREBASE_DB_URL}/cloudBackups/${slot}.json`, { cache: 'no-store' });
        allowManualCloudOnce = false;
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const encWrapper = await res.json();
        if (!encWrapper) { U().toast('এই আইডিতে কোনো ক্লাউড ব্যাকআপ পাওয়া যায়নি'); return; }
        const plain = await decryptPayload(encWrapper, pass);
        const parsed = JSON.parse(plain);
        U().closeModal();
        await safeRestorePayload(parsed);
      } catch (err) {
        allowManualCloudOnce = false;
        console.error(err);
        U().toast('ভুল পাসওয়ার্ড অথবা ক্লাউড ব্যাকআপ লোড করা যায়নি');
      }
    },

    async safeFactoryReset() {
      bypassTrash = true;
      try { await App.Tools.factoryReset(); } finally { bypassTrash = false; }
    },

    /* -----------------------------------------------------
       B. STORAGE MONITOR, RECEIPT CLEANER, TRASH BIN & YEAR ARCHIVE
       ----------------------------------------------------- */
    async openStorageModal() {
      const allData = await DB().exportAllData();
      const jsonSize = new Blob([JSON.stringify(allData)]).size;
      const mb = (jsonSize / (1024 * 1024)).toFixed(2);
      const kb = Math.round(jsonSize / 1024);
      const txWithImg = (allData.data.transactions || []).filter((t) => Boolean(t.receiptImage));
      const imgBytes = txWithImg.reduce((s, t) => s + String(t.receiptImage || '').length, 0);
      const imgKb = Math.round(imgBytes / 1024);
      const trash = getTrashList();

      const years = [...new Set(S().getAccountTransactions().map((t) => String(t.date || '').slice(0, 4)).filter((y) => /^\d{4}$/.test(y)))].sort();

      U().openModal('স্টোরেজ, ট্র্যাশ ও মেইনটেন্যান্স', `
        <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:center;padding:12px;">
          <div>
            <div class="setting-sub">মোট ডেটাবেস সাইজ</div>
            <strong style="font-size:1.15rem;color:var(--primary);">${jsonSize > 1024 * 1024 ? mb + ' MB' : kb + ' KB'}</strong>
          </div>
          <div>
            <div class="setting-sub">রিসিট ছবি (${U().toDigits(txWithImg.length)}টি)</div>
            <strong style="font-size:1.15rem;">${U().toDigits(imgKb)} KB</strong>
          </div>
        </div>

        <div class="card" style="padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong>🗑️ ট্র্যাশ বিন (৩০ দিনের রিসাইকেল বিন)</strong>
            <span class="badge badge-primary">${U().toDigits(trash.length)}টি</span>
          </div>
          <p class="setting-sub" style="margin-bottom:9px;">ভুল করে মুছে ফেলা লেনদেন, নোট, টাস্ক, স্টুডেন্ট বা মেস রেকর্ড ৩০ দিন পর্যন্ত এখান থেকে ফেরত আনতে পারবেন।</p>
          <button type="button" class="btn btn-primary btn-sm btn-block" onclick="App.Vault.openTrashBinModal()">ট্র্যাশ বিন খুলুন</button>
        </div>

        <div class="card" style="padding:12px;">
          <strong style="display:block;margin-bottom:6px;">🧹 পুরোনো রিসিট ছবি ক্লিনার</strong>
          <p class="setting-sub" style="margin-bottom:9px;">আপনার সব হিসাব ও টাকার অঙ্ক অক্ষত রেখেই শুধু পুরোনো রিসিটের ছবি মুছে অ্যাপ হালকা রাখুন।</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.Vault.cleanOldReceipts(365)">১ বছরের পুরোনো</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="App.Vault.cleanOldReceipts(0)">সব রিসিট ছবি</button>
          </div>
        </div>

        <div class="card" style="padding:12px;">
          <strong style="display:block;margin-bottom:6px;">📦 বছর ক্লোজ ও আর্কাইভ (Year Archive)</strong>
          <p class="setting-sub" style="margin-bottom:9px;">পুরোনো বছরের সব লেনদেন JSON আকারে সেভ করে অ্যাপ থেকে ক্লিয়ার করুন (ব্যালেন্স অটো ওয়ালেটে সমন্বয় হয়ে যাবে)।</p>
          ${years.length ? `
            <div style="display:flex;gap:8px;">
              <select id="v29-arch-yr" class="form-control" style="min-height:38px;">
                ${years.map((y) => `<option value="${y}">${y} সাল</option>`).join('')}
              </select>
              <button type="button" class="btn btn-primary btn-sm" style="flex-shrink:0;" onclick="App.Vault.archiveYear()">আর্কাইভ করুন</button>
            </div>
          ` : '<div class="setting-sub">আর্কাইভ করার মতো কোনো বছরের লেনদেন নেই।</div>'}
        </div>

        <div class="card" style="padding:12px;">
          <strong style="display:block;margin-bottom:6px;">🛠️ সেফ ক্যাশ রিপেয়ার</strong>
          <p class="setting-sub" style="margin-bottom:9px;">কোনো হিসাব না মুছেই শুধু অস্থায়ী UI, অনুবাদ ও নোটিশ ক্যাশ পরিষ্কার করে অ্যাপ নতুনের মতো ফাস্ট করুন।</p>
          <button type="button" class="btn btn-secondary btn-sm btn-block" onclick="App.Vault.safeCacheRepair()">ক্যাশ রিপেয়ার ও রিলোড</button>
        </div>
      `);
    },

    openTrashBinModal() {
      const trash = getTrashList();
      U().openModal(`ট্র্যাশ বিন (${U().toDigits(trash.length)}টি)`, `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.Vault.openStorageModal()">‹ স্টোরেজে ফিরুন</button>
          ${trash.length ? `<button type="button" class="btn btn-danger btn-sm" onclick="App.Vault.emptyTrash()">সব খালি করুন</button>` : ''}
        </div>
        ${trash.length ? trash.map((t) => {
          const daysAgo = Math.floor((Date.now() - new Date(t.deletedAt).getTime()) / 86400000);
          const leftDays = Math.max(1, TRASH_DAYS - daysAgo);
          return `
            <div class="tx-item" style="padding:9px 10px;cursor:default;">
              <div class="tx-info">
                <div class="tx-title">${U().escapeHtml(t.label)} <span class="badge badge-primary" style="font-size:0.64rem;">${TRASH_STORE_LABELS[t.storeName] || t.storeName}</span></div>
                <div class="tx-meta">${t.amount !== null ? U().formatMoneyVisible(t.amount) + ' • ' : ''}আর ${U().toDigits(leftDays)} দিন থাকবে</div>
              </div>
              <div style="display:flex;gap:5px;">
                <button type="button" class="btn btn-primary btn-sm" style="min-height:28px;padding:3px 9px;font-size:0.74rem;" onclick="App.Vault.restoreFromTrash('${t.trashId}')">ফেরত</button>
                <button type="button" class="btn btn-danger btn-sm" style="min-height:28px;padding:3px 7px;" onclick="App.Vault.removeTrashItem('${t.trashId}')">✕</button>
              </div>
            </div>
          `;
        }).join('') : '<div class="empty-state"><div class="empty-state-icon">🗑️</div><div class="empty-state-text">ট্র্যাশ বিন একদম খালি আছে।</div></div>'}
      `);
    },

    async restoreFromTrash(trashId) {
      const list = getTrashList();
      const target = list.find((x) => x.trashId === trashId);
      if (!target) return;
      await DB().put(target.storeName, target.item);
      await S().saveSetting('v29TrashBin', list.filter((x) => x.trashId !== trashId));
      await S().loadAll();
      App.UI.refreshAll();
      U().haptic(14);
      U().toast(`"${target.label}" সফলভাবে ফেরত আনা হয়েছে!`);
      this.openTrashBinModal();
    },

    async removeTrashItem(trashId) {
      await S().saveSetting('v29TrashBin', getTrashList().filter((x) => x.trashId !== trashId));
      this.openTrashBinModal();
    },

    async emptyTrash() {
      if (!(await U().confirm('ট্র্যাশ বিন খালি করবেন?', 'ট্র্যাশে থাকা সব আইটেম স্থায়ীভাবে মুছে যাবে।'))) return;
      await S().saveSetting('v29TrashBin', []);
      U().toast('ট্র্যাশ বিন খালি করা হয়েছে');
      this.openTrashBinModal();
    },

    async cleanOldReceipts(olderThanDays) {
      const cutoffDate = new Date(Date.now() - olderThanDays * 86400000).toISOString().slice(0, 10);
      const targets = S().transactions.filter((t) => Boolean(t.receiptImage) && (olderThanDays === 0 || String(t.date || '') <= cutoffDate));
      if (!targets.length) { U().toast('মোছার মতো কোনো রিসিট ছবি নেই'); return; }
      if (!(await U().confirm('রিসিট ছবি মুছবেন?', `${U().toDigits(targets.length)}টি লেনদেনের রিসিট ছবি মুছে জায়গা খালি করা হবে (হিসাব অক্ষত থাকবে)।`))) return;

      for (const tx of targets) {
        tx.receiptImage = '';
        await DB().put('transactions', tx);
      }
      U().toast(`${U().toDigits(targets.length)}টি রিসিট ছবি পরিষ্কার হয়েছে!`);
      this.openStorageModal();
    },

    async archiveYear() {
      const yr = (document.getElementById('v29-arch-yr') || {}).value;
      if (!yr) return;
      const accTx = S().getAccountTransactions().filter((t) => String(t.date || '').startsWith(`${yr}-`));
      if (!accTx.length) { U().toast('এই বছরে কোনো লেনদেন নেই'); return; }
      if (!(await U().confirm(`${yr} সাল আর্কাইভ করবেন?`, `${U().toDigits(accTx.length)}টি লেনদেন ফাইল আকারে ডাউনলোড হয়ে অ্যাপ থেকে ক্লিয়ার হবে এবং মোট ব্যালেন্স অক্ষত রাখতে ওয়ালেটের শুরুর ব্যালেন্সে জের যোগ হবে।`))) return;

      /* ১. আগে JSON আর্কাইভ ফাইল ডাউনলোড */
      U().downloadFile(`OrthoLipi_Archive_${yr}.json`, JSON.stringify({ app: 'OrthoLipi_YearArchive', year: yr, exportedAt: new Date().toISOString(), transactions: accTx }, null, 2), 'application/json');

      /* ২. প্রতিটি ওয়ালেটে ওই বছরের নিট প্রভাব শুরুর ব্যালেন্সে যোগ করা */
      const deltaMap = {};
      accTx.forEach((t) => {
        const amt = round2(t.amount);
        if (t.type === 'income') deltaMap[t.walletId] = round2((deltaMap[t.walletId] || 0) + amt);
        else if (t.type === 'expense') deltaMap[t.walletId] = round2((deltaMap[t.walletId] || 0) - amt);
        else if (t.type === 'transfer') {
          deltaMap[t.walletId] = round2((deltaMap[t.walletId] || 0) - amt);
          deltaMap[t.toWalletId] = round2((deltaMap[t.toWalletId] || 0) + amt);
        }
      });

      for (const w of S().getAccountWallets()) {
        if (deltaMap[w.id]) {
          w.initialBalance = round2(U().safeNum(w.initialBalance) + deltaMap[w.id]);
          await DB().put('wallets', w);
        }
      }

      /* ৩. ওই বছরের লেনদেন ট্র্যাশ বাইপাস করে ক্লিয়ার */
      bypassTrash = true;
      for (const t of accTx) await DB().delete('transactions', t.id);
      bypassTrash = false;

      await S().loadAll();
      App.UI.refreshAll();
      U().toast(`${yr} সাল আর্কাইভ হয়েছে — ব্যালেন্স ১০০% অক্ষত আছে!`);
      this.openStorageModal();
    },

    async safeCacheRepair() {
      const keepKeys = new Set(['hisabpro_device_id', 'hisabpro_first_open', ZERO_NET_KEY]);
      const toRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && !keepKeys.has(k)) toRemove.push(k);
      }
      toRemove.forEach((k) => localStorage.removeItem(k));
      U().toast('অস্থায়ী ক্যাশ পরিষ্কার হয়েছে — রিলোড হচ্ছে...');
      setTimeout(() => location.reload(), 450);
    },

    /* -----------------------------------------------------
       C. SECURITY & PRIVACY MODAL
       ----------------------------------------------------- */
    openSecurityPrivacyModal() {
      const st = S().settings;
      const lockSec = String(st.autoLockSec ?? 'off');
      const bkDays = String(st.backupReminderDays ?? '15');

      U().openModal('সিকিউরিটি ও প্রাইভেসি কন্ট্রোল', `
        <div class="card" style="padding:12px;">
          <div class="setting-row" style="cursor:pointer;" onclick="App.Tools.openPinSettingsModal()">
            <div>
              <div class="setting-title">৪ সংখ্যার সিকিউরিটি পিন</div>
              <div class="setting-sub">${st.pinEnabled ? 'চালু আছে (রিকভারি প্রশ্নসহ)' : 'বন্ধ আছে'}</div>
            </div>
            <span class="badge ${st.pinEnabled ? 'badge-income' : 'badge-warning'}">${st.pinEnabled ? 'চালু' : 'সেট করুন'}</span>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">অটো-লক টাইমার</div>
              <div class="setting-sub">অ্যাপ মিনিমাইজ করলে কতক্ষণ পর লক হবে</div>
            </div>
            <select id="v29-autolock" class="form-control" style="min-width:138px;width:auto;max-width:170px;min-height:40px;padding:5px 30px 5px 10px;flex-shrink:0;" onchange="App.Vault.savePref('autoLockSec', this.value)">
              <option value="off" ${lockSec === 'off' ? 'selected' : ''}>বন্ধ</option>
              <option value="0" ${lockSec === '0' ? 'selected' : ''}>সাথে সাথে</option>
              <option value="60" ${lockSec === '60' ? 'selected' : ''}>১ মিনিট পর</option>
              <option value="300" ${lockSec === '300' ? 'selected' : ''}>৫ মিনিট পর</option>
            </select>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">ফিঙ্গারপ্রিন্ট / বায়োমেট্রিক লক</div>
              <div class="setting-sub">পিন চালু থাকলে ফিঙ্গারপ্রিন্টে আনলক</div>
            </div>
            <label class="switch">
              <input type="checkbox" ${st.biometricEnabled ? 'checked' : ''} onchange="App.Vault.toggleBiometric(this.checked)" />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">স্টার্টআপে প্রাইভেসি মোড</div>
              <div class="setting-sub">অ্যাপ খুললেই সব ব্যালেন্স লুকানো থাকবে</div>
            </div>
            <label class="switch">
              <input type="checkbox" ${st.startupPrivacy ? 'checked' : ''} onchange="App.Vault.savePref('startupPrivacy', this.checked)" />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">ব্যাকআপ রিমাইন্ডার শিডিউল</div>
              <div class="setting-sub">কতদিন পর পর ব্যাকআপের কথা মনে করাবে</div>
            </div>
            <select class="form-control" style="width:118px;min-height:36px;padding:3px 7px;" onchange="App.Vault.savePref('backupReminderDays', Number(this.value))">
              <option value="7" ${bkDays === '7' ? 'selected' : ''}>৭ দিন পর</option>
              <option value="15" ${bkDays === '15' ? 'selected' : ''}>১৫ দিন পর</option>
              <option value="30" ${bkDays === '30' ? 'selected' : ''}>৩০ দিন পর</option>
              <option value="0" ${bkDays === '0' ? 'selected' : ''}>বন্ধ</option>
            </select>
          </div>
        </div>
      `);
    },

    async toggleBiometric(on) {
      if (on && !S().settings.pinEnabled) {
        U().toast('বায়োমেট্রিক চালু করতে আগে ৪ সংখ্যার পিন চালু করুন');
        this.openSecurityPrivacyModal();
        return;
      }
      await S().saveSetting('biometricEnabled', Boolean(on));
      U().toast(on ? 'বায়োমেট্রিক আনলক চালু হয়েছে' : 'বায়োমেট্রিক বন্ধ করা হয়েছে');
    },

    /* -----------------------------------------------------
       D. APP PREFERENCES, ZERO-NETWORK & OFFLINE MINI GUIDE
       ----------------------------------------------------- */
    openPreferencesModal() {
      const st = S().settings;
      const curSym = st.currencySymbol || '৳';
      const themeMode = st.themeMode || (st.theme === 'dark' ? 'dark' : 'light');
      const startTab = st.defaultStartupTab || 'home';
      const defWal = st.defaultWalletId || '';
      const wallets = S().getAccountWallets();
      const zeroNet = isZeroNetwork();

      U().openModal('অ্যাপ প্রেফারেন্স ও ব্যবহারবিধি', `
        <div class="card" style="padding:12px;">
          <div class="setting-row" style="flex-direction:column;align-items:stretch;">
            <div style="margin-bottom:6px;"><div class="setting-title">কারেন্সি / মুদ্রা সিম্বল</div></div>
            <div class="chip-bar" style="padding-bottom:4px;">
              ${CURRENCIES.map((c) => `<button type="button" class="chip ${curSym === c.sym ? 'active' : ''}" onclick="App.Vault.setCurrency('${c.sym}')">${c.sym} ${c.name.split(' ')[0]}</button>`).join('')}
            </div>
            <div style="display:flex;gap:6px;margin-top:4px;">
              <input type="text" id="v29-custom-sym" class="form-control" maxlength="5" placeholder="কাস্টম সিম্বল (যেমন: MYR)" value="${U().escapeHtml(curSym)}" style="min-height:36px;" />
              <button type="button" class="btn btn-secondary btn-sm" onclick="App.Vault.setCurrency(document.getElementById('v29-custom-sym').value.trim() || '৳')">সেট</button>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">ডিফল্ট স্টার্টআপ স্ক্রিন</div>
              <div class="setting-sub">অ্যাপ খুললে প্রথমে যা দেখাবে</div>
            </div>
            <select class="form-control" style="min-width:138px;width:auto;max-width:170px;min-height:40px;padding:5px 30px 5px 10px;flex-shrink:0;" onchange="App.Vault.savePref('defaultStartupTab', this.value)">
              <option value="home" ${startTab === 'home' ? 'selected' : ''}>হোম</option>
              <option value="transactions" ${startTab === 'transactions' ? 'selected' : ''}>হিসাব</option>
              <option value="tuition" ${startTab === 'tuition' ? 'selected' : ''}>টিউশন</option>
              <option value="mess" ${startTab === 'mess' ? 'selected' : ''}>মেস ম্যানেজার</option>
            </select>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">ডিফল্ট কুইক ওয়ালেট</div>
              <div class="setting-sub">নতুন লেনদেনে আগে সিলেক্ট থাকবে</div>
            </div>
            <select class="form-control" style="min-width:138px;width:auto;max-width:170px;min-height:40px;padding:5px 30px 5px 10px;flex-shrink:0;" onchange="App.Vault.savePref('defaultWalletId', this.value)">
              <option value="">স্বয়ংক্রিয়</option>
              ${wallets.map((w) => `<option value="${w.id}" ${defWal === w.id ? 'selected' : ''}>${U().escapeHtml(w.name)}</option>`).join('')}
            </select>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">পারফরম্যান্স / লাইট মোড</div>
              <div class="setting-sub">3D অ্যানিমেশন বন্ধ করে ব্যাটারি ও স্পিড বাঁচান</div>
            </div>
            <label class="switch">
              <input type="checkbox" ${st.liteMode ? 'checked' : ''} onchange="App.Vault.toggleLiteMode(this.checked)" />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">১০০% অফলাইন (জিরো-নেটওয়ার্ক)</div>
              <div class="setting-sub">সব ব্যাকগ্রাউন্ড অনলাইন কল স্থায়ীভাবে বন্ধ রাখুন</div>
            </div>
            <label class="switch">
              <input type="checkbox" ${zeroNet ? 'checked' : ''} onchange="App.Vault.toggleZeroNetwork(this.checked)" />
              <span class="slider"></span>
            </label>
          </div>
        </div>

        <button type="button" class="btn btn-primary btn-block" onclick="App.Vault.openMiniGuideModal()">📖 অফলাইন ব্যবহারবিধি (মিনি গাইড)</button>
      `);
    },

    async savePref(key, val) {
      await S().saveSetting(key, val);
      U().toast('সেটিংস সেভ হয়েছে');
    },

    async setThemeMode(mode) {
      await S().saveSetting('themeMode', mode);
      if (mode === 'light' || mode === 'dark') {
        await S().saveSetting('theme', mode);
      } else if (window.matchMedia) {
        await S().saveSetting('theme', window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      }
      App.UI.applyTheme();
      U().toast('থিম মোড আপডেট হয়েছে');
      this.openPreferencesModal();
    },

    async setCurrency(sym) {
      await S().saveSetting('currencySymbol', sym || '৳');
      App.UI.refreshAll();
      U().toast(`মুদ্রা "${sym}" সেট হয়েছে`);
      this.openPreferencesModal();
    },

    async toggleLiteMode(on) {
      await S().saveSetting('liteMode', Boolean(on));
      document.documentElement.setAttribute('data-perf', on ? 'lite' : 'full');
      U().toast(on ? 'লাইট পারফরম্যান্স মোড চালু হয়েছে' : 'ফুল অ্যানিমেশন মোড চালু হয়েছে');
    },

    toggleZeroNetwork(on) {
      localStorage.setItem(ZERO_NET_KEY, on ? '1' : '0');
      U().toast(on ? '১০০% অফলাইন জিরো-নেটওয়ার্ক মোড চালু হয়েছে' : 'অনলাইন সিঙ্ক পুনরায় চালু হয়েছে');
    },

    openMiniGuideModal() {
      const guides = [
        ['📩 SMS স্মার্ট পেস্ট ও ভয়েস এন্ট্রি', 'নতুন লেনদেন (+) ফর্মে “SMS পেস্ট” বাটনে চাপলে বিকাশ/নগদ/ব্যাংক SMS থেকে অটো টাকা ও TrxID বসে যাবে। “বাংলা ভয়েস” বাটনে মুখে বললেই হিসাব যুক্ত হবে।'],
        ['🍽️ মেস ম্যানেজার (মিল ও সমান ভাগ)', 'মেসের জন্য সাধারণ মিল মোড আর ফ্রেন্ডস সার্কেলের জন্য মেস সেটিংস থেকে “সমান ভাগ মোড” চালু করুন। বাজার/খরচ ট্যাবে ৩ ধরনের খরচ, ভাড়া, দোকান বাকি এবং প্রতিটি দিনের ডিজিটাল ক্যাশ-মেমো PNG বানাতে পারবেন।'],
        ['🎓 টিউশন ৩০-দিন সাইকেল ও ব্যাচ হাজিরা', 'ভর্তির তারিখ থেকে প্রতি ৩০ দিনে ১ মাস অটো হিসাব হয়। ব্যাচের জন্য ওপরে “✓ ব্যাচ হাজিরা” দিয়ে ১ ক্লিকে সবার হাজিরা দিন এবং “📄” বাটন থেকে গার্ডিয়ান PDF রিপোর্ট কার্ড পাঠান।'],
        ['📅 কাস্টম মাস শুরুর তারিখ', 'মাসের ৫ বা ১০ তারিখে বেতন বা হাতখরচ পেলে সেটিংসে “মাস শুরুর তারিখ” বদলে নিন—সব মাসিক রিপোর্ট সেই সাইকেল অনুযায়ী হিসাব হবে।'],
        ['🔐 ৫–৬ বছরের ডেটা সুরক্ষা', 'নিয়মিত JSON বা এনক্রিপ্টেড ক্লাউড ব্যাকআপ নিন। ভুল করে কিছু মুছে ফেললে ৩০ দিন পর্যন্ত “ট্র্যাশ বিন” থেকে ফেরত আনতে পারবেন এবং বছর শেষে “বছর আর্কাইভ” ব্যবহার করে অ্যাপ সুপার-ফাস্ট রাখুন।']
      ];
      U().openModal('অফলাইন ব্যবহারবিধি (মিনি গাইড)', `
        ${guides.map(([t, desc]) => `
          <details class="card" style="padding:11px 12px;margin-bottom:8px;" open>
            <summary style="font-weight:700;font-size:0.9rem;cursor:pointer;">${t}</summary>
            <p class="setting-sub" style="margin-top:6px;line-height:1.55;">${desc}</p>
          </details>
        `).join('')}
        <button type="button" class="btn btn-primary btn-block" onclick="App.Utils.closeModal()">বুঝেছি</button>
      `);
    }
  };

  /* =======================================================
     BOOTSTRAP
     ======================================================= */
  installTrashInterceptor();

  document.addEventListener('DOMContentLoaded', () => {
    installTrashInterceptor();
    installCurrencyAndPreferences();
    installRemoteLinksAndSkeletons();

    /* ব্যাকআপ মডাল আপগ্রেড */
    if (App.V28) {
      App.V28.openBackupModal = () => App.Vault.openSuperBackupModal();
    }

    if (App.Tools && typeof App.Tools.renderMore === 'function') {
      const origMore = App.Tools.renderMore.bind(App.Tools);
      App.Tools.renderMore = function () {
        origMore();
        requestAnimationFrame(() => injectVaultSettingsGroups());
      };
    }

    /* স্টার্টআপ প্রাইভেসি, ডিফল্ট স্ক্রিন ও রিমোট লিংক সিঙ্ক */
    setTimeout(() => {
      if (S() && S().settings) {
        if (S().settings.liteMode) document.documentElement.setAttribute('data-perf', 'lite');
        if (S().settings.themeMode === 'system') App.UI.applyTheme();
        if (S().settings.startupPrivacy && !S().settings.privacyMode) {
          S().settings.privacyMode = true;
          App.UI.refreshAll();
        }
        const defTab = S().settings.defaultStartupTab;
        const pinOpen = !document.getElementById('pin-lock-screen')?.classList.contains('hidden');
        if (!pinOpen && defTab && defTab !== 'home') {
          if (defTab === 'transactions') App.UI.switchTab('transactions');
          else if (defTab === 'tuition' && App.Tuition) App.Tuition.open();
          else if (defTab === 'mess' && App.Mess) App.Mess.open();
        }
      }
      syncRemoteLinksSilent();
    }, 650);
  });
})();