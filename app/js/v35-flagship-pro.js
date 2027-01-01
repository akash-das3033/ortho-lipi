/* =========================================================
   Ortho Lipi v3.6.3 — Enterprise Flagship Pro Engine
   1. Speed Suite: bKash/Nagad/Bank SMS Paste Parser (Double-Entry Fee),
      1-Line Bangla/Banglish NLP + Voice Entry, Smart Forecast, Income Sorter
   2. True PC Desktop Software Layout: Fixed Left Sidebar + 2-Col Home,
      Single-Key Shortcuts (N, /, T, M, Q, 1-5) & CSV/Excel Bulk Importer
   3. Android Native Bridge: Live Home-Screen Widget Sync, Quick Tile Router,
      Smart Receipt Document Scanner & Auto-Compressor
   4. Core Engine: Blob Web Worker Analytics + Memoized Cache + Auto-Merge
   5. Bank-Grade Security: Web Crypto AES-256-GCM + PBKDF2 Zero-Knowledge
      Vault Backup/Restore, 24-Char Recovery Key & SHA-256 Hash-Chained Audit Log
   6. On-Device Intelligence: Z-Score Anomaly Radar + Interactive What-If Simulator
   7. Mess & Tuition Pro Ecosystem: Verifiable QR Receipt + Offline Verifier
      & Shareable Read-Only Mess Live HTML Web Portal
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;

  const AUDIT_KEY = 'ortholipi_v35_audit_chain_v1';
  const AUDIT_MAX = 250;
  const SORTER_KEY = 'ortholipi_v35_income_sorter_v1';
  const WIDE_KEY = 'ortholipi_v30_web_wide';
  const FX_KEY = 'ortholipi_v35_fx_rates_v1';

  const DEFAULT_EN_MAP = {
    'নগদ টাকা': 'Cash', 'বিকাশ': 'bKash', 'নগদ': 'Nagad', 'ব্যাংক': 'Bank', 'রকেট': 'Rocket', 'উপায়': 'Upay',
    'খাবার ও বাজার': 'Food & Grocery', 'যাতায়াত': 'Transport', 'বাসা ভাড়া ও বিল': 'Rent & Bills',
    'কেনাকাটা': 'Shopping', 'চিকিৎসা': 'Medical', 'পড়াশোনা': 'Education',
    'মোবাইল ও ইন্টারনেট': 'Mobile & Internet', 'অন্যান্য ব্যয়': 'Other Expense',
    'বেতন / টিউশনি': 'Salary / Tuition', 'ব্যবসা': 'Business', 'পরিবার থেকে প্রাপ্ত': 'Family Support',
    'বোনাস / উপহার': 'Bonus / Gift', 'অন্যান্য আয়': 'Other Income'
  };
  function trLabel(raw) {
    const s = String(raw || '').trim();
    if (!s || !isEn()) return s;
    if (DEFAULT_EN_MAP[s]) return DEFAULT_EN_MAP[s];
    if (App.I18n && typeof App.I18n.t === 'function') return App.I18n.t(s) || s;
    return s;
  }

  function isEn() {
    return Boolean(
      (S() && S().settings && S().settings.appLang === 'en')
      || (document.documentElement && document.documentElement.getAttribute('lang') === 'en')
    );
  }
  function L(bn, en) {
    return isEn() ? en : bn;
  }
  function esc(s) {
    return U() && typeof U().escapeHtml === 'function'
      ? U().escapeHtml(String(s ?? ''))
      : String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function bnToEnDigits(str) {
    return String(str || '').replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  }
  function getCurSym() {
    const st = (S() && S().settings) || {};
    return st.currencySymbol || st.currency || '৳';
  }
  function fmtMoney(val, maskPrivate = false) {
    const priv = maskPrivate && Boolean(S() && S().settings && S().settings.privacyMode);
    if (priv) return '••••';
    const n = Math.round((Number(val) || 0) * 100) / 100;
    const neg = n < 0;
    const f = Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
    return `${neg ? '-' : ''}${getCurSym()}${f}`;
  }
  function todayISO() {
    if (U() && typeof U().todayISO === 'function') return U().todayISO();
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function curMonthKey() {
    return (U() && typeof U().currentMonthKey === 'function') ? U().currentMonthKey() : todayISO().slice(0, 7);
  }
  function safeToast(msg) {
    if (U() && typeof U().toast === 'function') U().toast(msg);
  }
  function safeHaptic(ms = 10) {
    if (U() && typeof U().haptic === 'function') U().haptic(ms);
  }

  const ICONS = {
    sms: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 10h8"/><path d="M8 14h5"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    split: '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>',
    csv: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h8"/><path d="M8 17h8"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    radar: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/>',
    qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3z"/><path d="M18 18h3v3h-3z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>'
  };

  function svg(k) {
    return `<svg class="ui-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ICONS.zap}</svg>`;
  }

  /* =========================================================
     HELPER: WALLET & CATEGORY MATCHERS
     ========================================================= */
  function matchWalletId(keyword) {
    const wallets = (S() && typeof S().getAccountWallets === 'function') ? S().getAccountWallets() : [];
    if (!wallets.length) return '';
    const q = String(keyword || '').toLowerCase();
    if (q) {
      const aliases = {
        bkash: ['bkash', 'বিকাশ'],
        nagad: ['nagad', 'নগদ'],
        rocket: ['rocket', 'রকেট', 'dbbl'],
        upay: ['upay', 'উপায়'],
        bank: ['bank', 'ব্যাংক', 'card', 'atm', 'islami', 'brac', 'city', 'dutch'],
        cash: ['cash', 'নগদ টাকা', 'ক্যাশ', 'হাতে']
      };
      for (const [, list] of Object.entries(aliases)) {
        if (list.some((w) => q.includes(w))) {
          const hit = wallets.find((wal) => list.some((a) => String(wal.name || '').toLowerCase().includes(a)));
          if (hit) return hit.id;
        }
      }
      const direct = wallets.find((w) => String(w.name || '').toLowerCase().includes(q));
      if (direct) return direct.id;
    }
    return wallets[0].id;
  }

  function matchCategoryId(text, type) {
    const cats = (S() && Array.isArray(S().categories)) ? S().categories.filter((c) => c.type === type) : [];
    if (!cats.length) return '';
    const q = String(text || '').toLowerCase();
    const rules = type === 'income'
      ? [
          ['cat_inc_salary', ['salary', 'tuition', 'tiution', 'বেতন', 'টিউশন', 'টিউশনি']],
          ['cat_inc_family', ['family', 'baba', 'ma', 'home', 'বাসা', 'পরিবার', 'আব্বু', 'আম্মু']],
          ['cat_inc_business', ['business', 'sell', 'client', 'ব্যবসা', 'বিক্রি', 'ফ্রিল্যান্স']],
          ['cat_inc_bonus', ['bonus', 'gift', 'cashback', 'বোনাস', 'উপহার', 'ক্যাশব্যাক']]
        ]
      : [
          ['cat_exp_food', ['cha', 'tea', 'nasta', 'food', 'bazar', 'rice', 'lunch', 'dinner', 'breakfast', 'meal', 'চা', 'নাস্তা', 'খাবার', 'বাজার', 'ভাত', 'ডিম', 'কলা', 'ওটস', 'দই', 'মেস']],
          ['cat_exp_transport', ['bus', 'rickshaw', 'ricksha', 'auto', 'cng', 'uber', 'pathao', 'train', 'vara', 'bhara', 'fare', 'ভাড়া', 'ভাড়া', 'রিকশা', 'বাস', 'ট্রেন', 'যাতায়াত']],
          ['cat_exp_mobile', ['recharge', 'mb', 'net', 'wifi', 'internet', 'gp', 'robi', 'teletalk', 'রিচার্জ', 'নেট', 'ওয়াইফাই', 'মোবাইল', 'ইন্টারনেট']],
          ['cat_exp_rent', ['rent', 'bill', 'electricity', 'gas', 'water', 'ভাড়া', 'বিল', 'বিদ্যুৎ', 'গ্যাস', 'বাসা']],
          ['cat_exp_edu', ['book', 'pen', 'exam', 'fee', 'tuition', 'college', 'print', 'photocopy', 'বই', 'কলম', 'পড়াশোনা', 'প্রিন্ট', 'ফটোকপি']],
          ['cat_exp_health', ['medicine', 'doctor', 'pharmacy', 'med', 'ওষুধ', 'ডাক্তার', 'চিকিৎসা']],
          ['cat_exp_shopping', ['shirt', 'shoe', 'shop', 'cloth', 'daraz', 'কেনাকাটা', 'জামা', 'জুতা']]
        ];

    for (const [cid, kws] of rules) {
      if (kws.some((k) => q.includes(k))) {
        const hit = cats.find((c) => c.id === cid);
        if (hit) return hit.id;
      }
    }
    return cats[cats.length - 1].id;
  }

  /* =========================================================
     1. WEB CRYPTO API: SHA-256 HASHING + AES-256-GCM E2EE VAULT
     ========================================================= */
  async function sha256Hex(str) {
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = new TextEncoder().encode(String(str));
        const hash = await window.crypto.subtle.digest('SHA-256', buf);
        return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (_) {}
    /* Deterministic fallback if non-HTTPS insecure context */
    let h = 2166136261;
    const s = String(str);
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
  }

  function bytesToBase64(bytes) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    return out;
  }

  function generateRecoveryKey() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const arr = new Uint8Array(24);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(arr);
    else for (let i = 0; i < 24; i += 1) arr[i] = Math.floor(Math.random() * 256);
    const chars = Array.from(arr).map((b) => alphabet[b % alphabet.length]);
    const groups = [];
    for (let i = 0; i < 24; i += 4) groups.push(chars.slice(i, i + 4).join(''));
    return groups.join('-');
  }

  async function deriveAesKey(passphrase, saltBytes) {
    const keyMat = await window.crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(passphrase),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    return window.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: saltBytes, iterations: 120000, hash: 'SHA-256' },
      keyMat,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptJsonE2EE(obj, passphrase) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error(L('এই ব্রাউজারে Web Crypto API পাওয়া যায়নি (HTTPS প্রয়োজন)', 'Web Crypto API requires HTTPS'));
    }
    const salt = new Uint8Array(16);
    const iv = new Uint8Array(12);
    window.crypto.getRandomValues(salt);
    window.crypto.getRandomValues(iv);
    const key = await deriveAesKey(passphrase, salt);
    const plainBytes = new TextEncoder().encode(JSON.stringify(obj));
    const cipherBuf = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plainBytes);
    const checksum = (await sha256Hex(JSON.stringify(obj))).slice(0, 16);
    return {
      format: 'ORTHOLIPI_E2EE_VAULT_V1',
      alg: 'AES-256-GCM',
      kdf: 'PBKDF2-SHA256-120000',
      createdAt: new Date().toISOString(),
      appVersion: window.APP_VERSION || '3.6.3',
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      checksum,
      ciphertext: bytesToBase64(new Uint8Array(cipherBuf))
    };
  }

  async function decryptJsonE2EE(envelope, passphrase) {
    if (!envelope || envelope.format !== 'ORTHOLIPI_E2EE_VAULT_V1') {
      throw new Error(L('সঠিক .olvault এনক্রিপ্টেড ফাইল নয়', 'Invalid .olvault encrypted file'));
    }
    const salt = base64ToBytes(envelope.salt);
    const iv = base64ToBytes(envelope.iv);
    const cipher = base64ToBytes(envelope.ciphertext);
    const key = await deriveAesKey(passphrase, salt);
    const plainBuf = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
    const text = new TextDecoder().decode(plainBuf);
    return JSON.parse(text);
  }

  /* =========================================================
     2. TAMPER-EVIDENT SHA-256 HASH-CHAINED AUDIT TRAIL
     ========================================================= */
  let auditQueue = Promise.resolve();

  function loadAuditChain() {
    try {
      const raw = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  }

  function appendAuditEvent(scope, action, summary, amount = 0) {
    auditQueue = auditQueue.then(async () => {
      try {
        const list = loadAuditChain();
        const prev = list.length ? list[list.length - 1] : null;
        const prevHash = prev ? prev.hash : 'GENESIS_00000000';
        const ts = new Date().toISOString();
        const payload = `${prevHash}|${ts}|${scope}|${action}|${summary}|${amount}`;
        const hash = (await sha256Hex(payload)).slice(0, 20);
        list.push({ ts, scope, action, summary: String(summary || '').slice(0, 80), amount: Number(amount || 0), prevHash, hash });
        while (list.length > AUDIT_MAX) list.shift();
        localStorage.setItem(AUDIT_KEY, JSON.stringify(list));
      } catch (_) {}
    });
  }

  async function verifyAuditChain() {
    const list = loadAuditChain();
    if (!list.length) return { ok: true, count: 0, brokenAt: -1 };
    for (let i = 0; i < list.length; i += 1) {
      const row = list[i];
      if (i > 0 && row.prevHash !== list[i - 1].hash) {
        return { ok: false, count: list.length, brokenAt: i };
      }
      const payload = `${row.prevHash}|${row.ts}|${row.scope}|${row.action}|${row.summary}|${row.amount}`;
      const expected = (await sha256Hex(payload)).slice(0, 20);
      if (expected !== row.hash) {
        return { ok: false, count: list.length, brokenAt: i };
      }
    }
    return { ok: true, count: list.length, brokenAt: -1 };
  }

  function installAuditHooks() {
    if (App.Core && typeof App.Core.saveTransaction === 'function' && !App.Core._v35AuditHooked) {
      App.Core._v35AuditHooked = true;
      const origSave = App.Core.saveTransaction.bind(App.Core);
      App.Core.saveTransaction = async function (tx) {
        const existed = Boolean(S() && Array.isArray(S().transactions) && S().transactions.some((x) => x.id === tx.id));
        const res = await origSave(tx);
        appendAuditEvent('ledger', existed ? 'EDIT' : 'ADD', `${tx.type}: ${tx.note || tx.categoryId || 'entry'}`, tx.amount);
        scheduleLiveUpdates();
        return res;
      };
    }
    if (App.Core && typeof App.Core.deleteTransactionWithUndo === 'function' && !App.Core._v35DelAuditHooked) {
      App.Core._v35DelAuditHooked = true;
      const origDel = App.Core.deleteTransactionWithUndo.bind(App.Core);
      App.Core.deleteTransactionWithUndo = async function (txId) {
        const hit = S() && Array.isArray(S().transactions) ? S().transactions.find((x) => x.id === txId) : null;
        const res = await origDel(txId);
        if (hit) appendAuditEvent('ledger', 'DELETE', `${hit.type}: ${hit.note || hit.id}`, hit.amount);
        scheduleLiveUpdates();
        return res;
      };
    }
    if (DB() && typeof DB().put === 'function' && !DB()._v35MessAuditHooked) {
      DB()._v35MessAuditHooked = true;
      const origPut = DB().put.bind(DB());
      const messStores = new Set(['messBazar', 'messDeposits', 'messFixedBills', 'messMeals', 'tuitionPayments']);
      DB().put = async function (storeName, item) {
        /* Stamp updatedAt for cleaner Phone <-> PC conflict-free merge */
        if (item && typeof item === 'object' && storeName !== 'settings' && !item.updatedAt) {
          item.updatedAt = new Date().toISOString();
        }
        const res = await origPut(storeName, item);
        if (messStores.has(storeName) && item) {
          const scope = storeName.startsWith('mess') ? 'mess' : 'tuition';
          const amt = Number(item.amount || item.total || item.totalMeals || 0);
          appendAuditEvent(scope, 'SAVE', `${storeName}: ${item.note || item.title || item.date || item.id || ''}`, amt);
        }
        return res;
      };
    }
  }

  /* =========================================================
     3. PILLAR 1: bKash / Nagad / Rocket / Bank SMS PASTE PARSER
     ========================================================= */
  function parseFinancialSms(rawText) {
    const clean = bnToEnDigits(String(rawText || '')).replace(/\s+/g, ' ').trim();
    if (!clean) return null;
    const lower = clean.toLowerCase();

    /* Detect Provider */
    let provider = 'cash';
    let providerLabel = L('অন্যান্য / ব্যাংক', 'Bank / Wallet');
    if (lower.includes('bkash') || lower.includes('বিকাশ')) { provider = 'bkash'; providerLabel = 'bKash'; }
    else if (lower.includes('nagad') || lower.includes('নগদ')) { provider = 'nagad'; providerLabel = 'Nagad'; }
    else if (lower.includes('rocket') || lower.includes('dbbl') || lower.includes('রকেট')) { provider = 'rocket'; providerLabel = 'Rocket'; }
    else if (lower.includes('upay') || lower.includes('উপায়')) { provider = 'upay'; providerLabel = 'Upay'; }
    else if (/(bank|card|ac\b|a\/c|atm|brac|islami|city|dutch|ebl|mtb)/i.test(lower)) { provider = 'bank'; providerLabel = 'Bank'; }

    /* Detect Direction (Income vs Expense) */
    const isIncome = /(you have received|received\s+tk|cash\s*in|credited|money\s+received|add\s+money|deposit\s+of|পেয়েছেন|ক্যাশ\s*ইন|জমা\s*হয়েছে)/i.test(lower)
      && !/(cash\s*out|send\s*money|payment|debited|paid|withdrawn|recharge|ক্যাশ\s*আউট|সেন্ড\s*মানি|পেমেন্ট)/i.test(lower);
    const type = isIncome ? 'income' : 'expense';

    /* Extract Main Amount */
    let amount = 0;
    const amtPatterns = [
      /(?:cash\s*out|send\s*money|payment|received|cash\s*in|debited|credited|paid|recharge|amount|of)\s*(?:of\s*)?(?:tk|bdt|৳)\.?\s*([0-9,]+(?:\.[0-9]{1,2})?)/i,
      /(?:tk|bdt|৳)\.?\s*([0-9,]+(?:\.[0-9]{1,2})?)/i,
      /([0-9,]+(?:\.[0-9]{1,2})?)\s*(?:tk|bdt|টাকা)/i
    ];
    for (const rx of amtPatterns) {
      const m = clean.match(rx);
      if (m && m[1]) {
        const val = parseFloat(m[1].replace(/,/g, ''));
        if (Number.isFinite(val) && val > 0) { amount = val; break; }
      }
    }

    /* Extract Fee / Charge */
    let fee = 0;
    const feeM = clean.match(/(?:fee|charge|চার্জ|ফি)\s*[:.]?\s*(?:tk|bdt|৳)?\.?\s*([0-9,]+(?:\.[0-9]{1,2})?)/i);
    if (feeM && feeM[1]) {
      const fv = parseFloat(feeM[1].replace(/,/g, ''));
      if (Number.isFinite(fv) && fv > 0 && fv < amount) fee = fv;
    }

    /* Extract TrxID */
    let trxId = '';
    const trxM = clean.match(/(?:trxid|txnid|trxn?\s*id|ref)\s*[:#-]?\s*([A-Z0-9]{6,18})/i);
    if (trxM && trxM[1]) trxId = trxM[1].toUpperCase();

    /* Extract Counterparty / Action */
    let actionLabel = L('লেনদেন', 'Transaction');
    if (/cash\s*out|ক্যাশ\s*আউট/i.test(lower)) actionLabel = L('ক্যাশ আউট', 'Cash Out');
    else if (/send\s*money|সেন্ড\s*মানি/i.test(lower)) actionLabel = L('সেন্ড মানি', 'Send Money');
    else if (/payment|পেমেন্ট/i.test(lower)) actionLabel = L('পেমেন্ট', 'Payment');
    else if (/recharge|রিচার্জ/i.test(lower)) actionLabel = L('মোবাইল রিচার্জ', 'Mobile Recharge');
    else if (/cash\s*in|ক্যাশ\s*ইন/i.test(lower)) actionLabel = L('ক্যাশ ইন', 'Cash In');
    else if (/received|পেয়েছেন/i.test(lower)) actionLabel = L('টাকা প্রাপ্তি', 'Money Received');

    const toM = clean.match(/(?:to|from|at)\s+([A-Za-z0-9._\-\s]{2,26}?)(?:\s+(?:is|successful|has|fee|balance|trxid|ref|\.|,))/i);
    const party = toM && toM[1] ? toM[1].trim() : '';
    const note = `${providerLabel} ${actionLabel}${party ? ' — ' + party : ''}${trxId ? ' #' + trxId : ''}`;

    return {
      provider,
      providerLabel,
      type,
      amount,
      fee,
      trxId,
      walletId: matchWalletId(provider),
      categoryId: matchCategoryId(`${actionLabel} ${party} ${clean}`, type),
      note
    };
  }

  function openSmsParserModal(prefillText = '') {
    const wallets = (S() && typeof S().getAccountWallets === 'function') ? S().getAccountWallets() : [];
    const cats = (S() && Array.isArray(S().categories)) ? S().categories : [];

    U().openModal(
      L('বিকাশ / নগদ / ব্যাংক SMS পার্সার', 'bKash / Nagad / Bank SMS Parser'),
      `
        <div class="v35-box no-translate">
          <div style="font-size:0.79rem;color:var(--text-muted);line-height:1.45;">
            ${L('কোনো SMS পারমিশন ছাড়াই ১০০% নিরাপদ! বিকাশ, নগদ, রকেট বা ব্যাংকের মেসেজ কপি করে নিচে পেস্ট করুন—অঙ্ক, চার্জ ও ওয়ালেট অটো বের হয়ে আসবে।', '100% private with zero SMS permissions! Paste any bKash, Nagad, Rocket or bank SMS below to auto-extract amount, fee & wallet.')}
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-secondary btn-sm" id="v35-sms-clip" style="flex:1;">${L('ক্লিপবোর্ড থেকে পেস্ট', 'Paste from Clipboard')}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="v35-sms-demo">${L('নমুনা দেখুন', 'Sample')}</button>
          </div>
          <textarea id="v35-sms-input" class="form-control" rows="4" placeholder="${L('যেমন: Cash Out Tk 2,000.00 to 017XXXXXXXX successful. Fee Tk 37.00. TrxID BKA9X2M4P...', 'e.g. Cash Out Tk 2,000.00 to 017XXXXXXXX successful. Fee Tk 37.00. TrxID BKA9X2M4P...')}"></textarea>
          <div id="v35-sms-preview" class="v35-card" style="display:none;"></div>
        </div>
      `
    );

    setTimeout(() => {
      const inp = document.getElementById('v35-sms-input');
      const prev = document.getElementById('v35-sms-preview');
      const clipBtn = document.getElementById('v35-sms-clip');
      const demoBtn = document.getElementById('v35-sms-demo');
      if (!inp || !prev) return;

      const renderParsed = () => {
        const res = parseFinancialSms(inp.value);
        if (!res || res.amount <= 0) {
          prev.style.display = 'none';
          return;
        }
        prev.style.display = 'block';
        const filteredCats = cats.filter((c) => c.type === res.type);
        prev.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
            <span class="v35-badge ${res.type === 'income' ? 'ok' : 'err'}">${res.type === 'income' ? L('আয় (Income)', 'Income') : L('ব্যয় (Expense)', 'Expense')}</span>
            <span class="v35-badge info">${esc(res.providerLabel)}${res.trxId ? ' · ' + esc(res.trxId) : ''}</span>
          </div>
          <div class="v35-grid-2" style="margin-bottom:8px;">
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('মূল টাকা', 'Amount')}</label>
              <input type="number" step="any" id="v35-sms-amt" class="form-control" value="${res.amount}" />
            </div>
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('চার্জ / ফি', 'Fee / Charge')}</label>
              <input type="number" step="any" id="v35-sms-fee" class="form-control" value="${res.fee}" />
            </div>
          </div>
          <div class="v35-grid-2" style="margin-bottom:8px;">
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('ওয়ালেট', 'Wallet')}</label>
              <select id="v35-sms-wal" class="form-control">
                ${wallets.map((w) => `<option value="${esc(w.id)}" ${w.id === res.walletId ? 'selected' : ''}>${esc(trLabel(w.name))}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('ক্যাটাগরি', 'Category')}</label>
              <select id="v35-sms-cat" class="form-control">
                ${filteredCats.map((c) => `<option value="${esc(c.id)}" ${c.id === res.categoryId ? 'selected' : ''}>${esc(trLabel(c.name))}</option>`).join('')}
              </select>
            </div>
          </div>
          <div style="margin-bottom:8px;">
            <label class="form-label" style="font-size:0.74rem;">${L('বিবরণ / নোট', 'Note')}</label>
            <input type="text" id="v35-sms-note" class="form-control" value="${esc(res.note)}" />
          </div>
          ${res.fee > 0 ? `
            <label style="display:flex;align-items:center;gap:8px;font-size:0.78rem;margin-bottom:10px;cursor:pointer;">
              <input type="checkbox" id="v35-sms-split-fee" checked />
              <span>${L('ডাবল-এন্ট্রি: মূল টাকা ও চার্জ আলাদাভাবে সেভ করুন', 'Double-Entry: Save principal & fee as linked entries')}</span>
            </label>
          ` : ''}
          <button type="button" class="btn btn-primary btn-block" id="v35-sms-save">${L('১ ক্লিকে এন্ট্রি সেভ করুন', 'Save Entry in 1 Click')}</button>
        `;

        document.getElementById('v35-sms-save').onclick = async () => {
          const amt = Number(document.getElementById('v35-sms-amt').value || 0);
          const feeVal = Number(document.getElementById('v35-sms-fee').value || 0);
          const walId = document.getElementById('v35-sms-wal').value;
          const catId = document.getElementById('v35-sms-cat').value;
          const noteVal = document.getElementById('v35-sms-note').value.trim();
          const splitFee = Boolean(document.getElementById('v35-sms-split-fee') && document.getElementById('v35-sms-split-fee').checked);
          if (!amt || amt <= 0) {
            safeToast(L('সঠিক পরিমাণ লিখুন', 'Enter a valid amount'));
            return;
          }
          const nowIso = new Date().toISOString();
          const mainTx = {
            id: U().uid('tx'),
            accountId: S().activeAccountId,
            type: res.type,
            amount: (feeVal > 0 && !splitFee && res.type === 'expense') ? Math.round((amt + feeVal) * 100) / 100 : amt,
            categoryId: catId,
            walletId: walId,
            toWalletId: '',
            date: todayISO(),
            note: noteVal,
            tags: res.trxId ? [res.trxId] : [],
            createdAt: nowIso,
            updatedAt: nowIso
          };
          await App.Core.saveTransaction(mainTx);
          if (feeVal > 0 && splitFee) {
            const feeTx = {
              id: U().uid('tx'),
              accountId: S().activeAccountId,
              type: 'expense',
              amount: feeVal,
              categoryId: matchCategoryId('other', 'expense'),
              walletId: walId,
              toWalletId: '',
              date: todayISO(),
              note: `${res.providerLabel} ${L('চার্জ', 'Fee')}${res.trxId ? ' #' + res.trxId : ''}`,
              tags: res.trxId ? [res.trxId, 'mfs_fee'] : ['mfs_fee'],
              linkedTxId: mainTx.id,
              createdAt: new Date(Date.now() + 10).toISOString(),
              updatedAt: nowIso
            };
            await App.Core.saveTransaction(feeTx);
          }
          safeHaptic(16);
          U().closeModal();
          if (App.UI) App.UI.refreshAll();
          safeToast(L('SMS থেকে হিসাব সফলভাবে সেভ হয়েছে!', 'Transaction saved from SMS!'));
        };
      };

      inp.addEventListener('input', renderParsed);
      if (prefillText && typeof prefillText === 'string' && prefillText.trim()) {
        inp.value = prefillText.trim();
        renderParsed();
      }
      if (clipBtn) {
        clipBtn.onclick = async () => {
          try {
            const txt = await navigator.clipboard.readText();
            if (txt) { inp.value = txt; renderParsed(); }
            else safeToast(L('ক্লিপবোর্ড খালি', 'Clipboard is empty'));
          } catch (_) {
            inp.focus();
            safeToast(L('বক্সে চেপে ধরে পেস্ট করুন', 'Long-press or Ctrl+V to paste'));
          }
        };
      }
      if (demoBtn) {
        demoBtn.onclick = () => {
          inp.value = 'Cash Out Tk 2,500.00 to 01712345678 successful. Fee Tk 46.25. Balance Tk 4,120.50. TrxID BKA9X2M7Q';
          renderParsed();
        };
      }
    }, 30);
  }

  /* =========================================================
     4. PILLAR 1: 1-LINE BANGLA/BANGLISH NLP + VOICE ENTRY
     ========================================================= */
  function parseNaturalLine(raw) {
    const clean = bnToEnDigits(String(raw || '')).trim();
    if (!clean) return null;
    const amtM = clean.match(/(\d+(?:,\d+)*(?:\.\d{1,2})?)/);
    if (!amtM) return null;
    const amount = parseFloat(amtM[1].replace(/,/g, ''));
    if (!Number.isFinite(amount) || amount <= 0) return null;

    const lower = clean.toLowerCase();
    const isIncome = /(বেতন|টিউশন|আয়|আয়|বোনাস|উপহার|পেলাম|পাইছি|salary|tuition|tiution|income|bonus|received|got|earned|\+)/i.test(lower);
    const type = isIncome ? 'income' : 'expense';
    const walletId = matchWalletId(lower);
    const noteRaw = clean.replace(amtM[0], '').replace(/\b(tk|taka|bdt|টাকা|বিকাশ|নগদ|রকেট|ব্যাংক|ক্যাশ|bkash|nagad|rocket|bank|cash)\b/gi, '').replace(/\s+/g, ' ').trim();
    const note = noteRaw || (type === 'income' ? L('আয় এন্ট্রি', 'Income Entry') : L('খরচ এন্ট্রি', 'Expense Entry'));
    const categoryId = matchCategoryId(`${note} ${clean}`, type);

    return { type, amount, walletId, categoryId, note };
  }

  function openQuickLineModal(prefillText = '') {
    const wallets = (S() && typeof S().getAccountWallets === 'function') ? S().getAccountWallets() : [];
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

    U().openModal(
      L('১-লাইন স্মার্ট এন্ট্রি ও ভয়েস ইনপুট', '1-Line Smart & Voice Entry'),
      `
        <div class="v35-box no-translate">
          <div style="font-size:0.79rem;color:var(--text-muted);">
            ${L('এক লাইনে লিখুন বা মুখে বলুন—যেমন: "চা নাস্তা ৪৫ নগদ" অথবা "টিউশন ৩০০০ বিকাশ"', 'Type or speak in one line — e.g. "Tea snacks 45 cash" or "Tuition 3000 bkash"')}
          </div>
          <div style="display:flex;gap:7px;">
            <input type="text" id="v35-nlp-input" class="form-control" autocomplete="off" autofocus
              placeholder="${L('চা ও নাস্তা 45 নগদ...', 'Tea & snacks 45 cash...')}" />
            <button type="button" class="btn btn-secondary" id="v35-voice-btn" style="flex-shrink:0;padding:0 12px;" title="Voice">
              ${svg('mic')}
            </button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${[
              L('চা নাস্তা 45 নগদ', 'Tea snacks 45 cash'),
              L('রিকশা ভাড়া 60', 'Rickshaw fare 60'),
              L('টিউশন 3000 বিকাশ', 'Tuition 3000 bkash'),
              L('বাজার 420 নগদ', 'Grocery 420 cash')
            ].map((ex) => `<button type="button" class="v35-pill-btn v35-nlp-ex" data-ex="${esc(ex)}">${esc(ex)}</button>`).join('')}
          </div>
          <div id="v35-nlp-preview" class="v35-card" style="display:none;"></div>
        </div>
      `
    );

    setTimeout(() => {
      const inp = document.getElementById('v35-nlp-input');
      const prev = document.getElementById('v35-nlp-preview');
      const vBtn = document.getElementById('v35-voice-btn');
      if (!inp || !prev) return;

      const updatePrev = () => {
        const res = parseNaturalLine(inp.value);
        if (!res) { prev.style.display = 'none'; return; }
        prev.style.display = 'block';
        const wName = trLabel((wallets.find((w) => w.id === res.walletId) || {}).name || '');
        const cName = trLabel(((S().getCategory && S().getCategory(res.categoryId)) || {}).name || '');
        prev.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <span class="v35-badge ${res.type === 'income' ? 'ok' : 'err'}">${res.type === 'income' ? L('আয়', 'Income') : L('ব্যয়', 'Expense')}</span>
            <strong style="font-size:1.1rem;color:${res.type === 'income' ? 'var(--income)' : 'var(--expense)'};">${esc(fmtMoney(res.amount))}</strong>
          </div>
          <div style="font-size:0.84rem;color:var(--text);margin-bottom:4px;"><strong>${L('নোট:', 'Note:')}</strong> ${esc(res.note)}</div>
          <div style="font-size:0.76rem;color:var(--text-muted);margin-bottom:10px;">
            ${esc(cName)}${wName ? ' · ' + esc(wName) : ''} · ${todayISO()}
          </div>
          <button type="button" class="btn btn-primary btn-block" id="v35-nlp-save">${L('সাথে সাথে সেভ করুন (Enter)', 'Save Instantly (Enter)')}</button>
        `;
        document.getElementById('v35-nlp-save').onclick = async () => {
          const nowIso = new Date().toISOString();
          await App.Core.saveTransaction({
            id: U().uid('tx'),
            accountId: S().activeAccountId,
            type: res.type,
            amount: res.amount,
            categoryId: res.categoryId,
            walletId: res.walletId,
            toWalletId: '',
            date: todayISO(),
            note: res.note,
            tags: [],
            createdAt: nowIso,
            updatedAt: nowIso
          });
          safeHaptic(14);
          U().closeModal();
          if (App.UI) App.UI.refreshAll();
          safeToast(L('১-লাইন এন্ট্রি সেভ হয়েছে!', '1-Line entry saved!'));
        };
      };

      inp.addEventListener('input', updatePrev);
      if (prefillText && typeof prefillText === 'string' && prefillText.trim()) {
        inp.value = prefillText.trim();
        updatePrev();
      }
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const btn = document.getElementById('v35-nlp-save');
          if (btn) btn.click();
        }
      });
      document.querySelectorAll('.v35-nlp-ex').forEach((b) => {
        b.onclick = () => { inp.value = b.getAttribute('data-ex') || ''; updatePrev(); inp.focus(); };
      });

      if (vBtn) {
        vBtn.onclick = () => {
          if (!SpeechRec) {
            safeToast(L('এই ডিভাইসে ভয়েস ইনপুট সাপোর্টেড নয়, টাইপ করে লিখুন', 'Voice input not supported here; type instead'));
            return;
          }
          try {
            const rec = new SpeechRec();
            rec.lang = isEn() ? 'en-US' : 'bn-BD';
            rec.interimResults = false;
            rec.maxAlternatives = 1;
            vBtn.classList.add('v35-voice-pulse');
            rec.onresult = (ev) => {
              const spoken = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
              if (spoken) { inp.value = spoken; updatePrev(); }
            };
            rec.onerror = () => {
              vBtn.classList.remove('v35-voice-pulse');
              safeToast(L('ভয়েস শোনা যায়নি, আবার চেষ্টা করুন', 'Could not capture voice, try again'));
            };
            rec.onend = () => vBtn.classList.remove('v35-voice-pulse');
            rec.start();
          } catch (_) {
            vBtn.classList.remove('v35-voice-pulse');
            safeToast(L('মাইক্রোফোন চালু করা যায়নি', 'Could not start microphone'));
          }
        };
      }
    }, 30);
  }

  /* =========================================================
     5. PILLAR 1: INCOME SORTER (AUTO-SPLIT BY %)
     ========================================================= */
  function loadSorterRules() {
    try {
      const saved = JSON.parse(localStorage.getItem(SORTER_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (_) {}
    return [
      { name: L('মেস ও খাবার', 'Mess & Food'), pct: 50 },
      { name: L('হাতখরচ ও যাতায়াত', 'Pocket & Transport'), pct: 30 },
      { name: L('জরুরি সঞ্চয়', 'Emergency Savings'), pct: 20 }
    ];
  }

  function openIncomeSorterModal() {
    let rules = loadSorterRules();
    const wallets = (S() && typeof S().getAccountWallets === 'function') ? S().getAccountWallets() : [];

    U().openModal(
      L('আয় অটো-সর্টার (Income Sorter)', 'Income Auto-Sorter'),
      `
        <div class="v35-box no-translate">
          <div style="font-size:0.79rem;color:var(--text-muted);">
            ${L('টিউশন, বেতন বা বাসা থেকে টাকা এলেই নির্দিষ্ট শতাংশে অটো ভাগ করে ডিজিটাল খামে জমা রাখুন।', 'Automatically split any income (tuition, salary) by % into Digital Envelopes & record it in 1 click.')}
          </div>
          <div class="v35-grid-2">
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('আয়ের পরিমাণ', 'Income Amount')}</label>
              <input type="number" id="v35-sort-amt" class="form-control" value="5000" min="1" />
            </div>
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('কোন ওয়ালেটে জমা', 'Deposit Wallet')}</label>
              <select id="v35-sort-wal" class="form-control">
                ${wallets.map((w) => `<option value="${esc(w.id)}">${esc(trLabel(w.name))}</option>`).join('')}
              </select>
            </div>
          </div>
          <div id="v35-sort-rows" class="v35-box" style="gap:8px;"></div>
          <div id="v35-sort-total" style="font-size:0.8rem;font-weight:600;text-align:right;"></div>
          <button type="button" class="btn btn-primary btn-block" id="v35-sort-apply">${L('আয় সেভ ও খামে ভাগ করুন', 'Save Income & Allocate Envelopes')}</button>
        </div>
      `
    );

    setTimeout(() => {
      const amtEl = document.getElementById('v35-sort-amt');
      const rowsEl = document.getElementById('v35-sort-rows');
      const totEl = document.getElementById('v35-sort-total');
      if (!amtEl || !rowsEl) return;

      const draw = () => {
        const amt = Math.max(0, Number(amtEl.value || 0));
        const pctSum = rules.reduce((s, r) => s + Number(r.pct || 0), 0);
        rowsEl.innerHTML = rules.map((r, i) => {
          const share = Math.round((amt * Number(r.pct || 0)) / 100);
          return `
            <div class="v35-card" style="padding:9px 11px;display:flex;align-items:center;gap:8px;">
              <input type="text" class="form-control v35-sr-name" data-i="${i}" value="${esc(r.name)}" style="flex:1;min-height:36px;font-size:0.82rem;" />
              <input type="number" class="form-control v35-sr-pct" data-i="${i}" value="${r.pct}" min="0" max="100" style="width:66px;min-height:36px;text-align:center;" />
              <span style="font-size:0.8rem;font-weight:700;color:var(--income);min-width:74px;text-align:right;">${esc(fmtMoney(share))}</span>
            </div>
          `;
        }).join('');
        totEl.innerHTML = `${L('মোট শতাংশ:', 'Total:')} <span style="color:${pctSum === 100 ? 'var(--income)' : 'var(--expense)'};">${pctSum}%</span>`;

        rowsEl.querySelectorAll('.v35-sr-name').forEach((inp) => {
          inp.onchange = () => { rules[Number(inp.dataset.i)].name = inp.value.trim() || 'Bucket'; };
        });
        rowsEl.querySelectorAll('.v35-sr-pct').forEach((inp) => {
          inp.oninput = () => { rules[Number(inp.dataset.i)].pct = Math.max(0, Math.min(100, Number(inp.value || 0))); draw(); };
        });
      };

      draw();
      amtEl.addEventListener('input', draw);

      document.getElementById('v35-sort-apply').onclick = async () => {
        const amt = Number(amtEl.value || 0);
        const pctSum = rules.reduce((s, r) => s + Number(r.pct || 0), 0);
        if (amt <= 0) { safeToast(L('সঠিক টাকা লিখুন', 'Enter valid amount')); return; }
        if (pctSum !== 100) { safeToast(L('সবগুলো ভাগের যোগফল অবশ্যই ১০০% হতে হবে', 'Percentages must total 100%')); return; }

        try { localStorage.setItem(SORTER_KEY, JSON.stringify(rules)); } catch (_) {}
        const walId = document.getElementById('v35-sort-wal').value;
        const nowIso = new Date().toISOString();
        const breakdown = rules.map((r) => `${r.name}: ${fmtMoney(Math.round((amt * r.pct) / 100))}`).join(', ');

        await App.Core.saveTransaction({
          id: U().uid('tx'),
          accountId: S().activeAccountId,
          type: 'income',
          amount: amt,
          categoryId: matchCategoryId('salary', 'income'),
          walletId: walId,
          toWalletId: '',
          date: todayISO(),
          note: `${L('অটো-সর্ট আয়', 'Auto-Sorted Income')} (${breakdown})`,
          tags: ['income_sorter'],
          createdAt: nowIso,
          updatedAt: nowIso
        });

        /* Sync directly into v30Envelopes using the EXACT schema (monthlyBudget, startMonth, manualSpent) read by Smart Money! */
        try {
          const existingEnv = Array.isArray(S().settings.v30Envelopes) ? S().settings.v30Envelopes.slice() : [];
          const curYm = curMonthKey();
          rules.forEach((r) => {
            const share = Math.round((amt * r.pct) / 100);
            const hit = existingEnv.find((e) =>
              (!e.accountId || e.accountId === S().activeAccountId)
              && String(e.name || '').trim().toLowerCase() === r.name.trim().toLowerCase()
            );
            if (hit) {
              hit.monthlyBudget = Math.round((Number(hit.monthlyBudget || 0) + share) * 100) / 100;
              hit.updatedAt = nowIso;
            } else {
              existingEnv.push({
                id: U().uid('env'),
                accountId: S().activeAccountId,
                name: r.name,
                monthlyBudget: share,
                categoryId: '',
                rollover: true,
                startMonth: curYm,
                manualSpent: {},
                createdAt: nowIso,
                updatedAt: nowIso
              });
            }
          });
          await S().saveSetting('v30Envelopes', existingEnv);
        } catch (_) {}

        safeHaptic(16);
        U().closeModal();
        if (App.UI) App.UI.refreshAll();
        safeToast(L('আয় সেভ ও ডিজিটাল খামে ভাগ সম্পন্ন!', 'Income saved & split into envelopes!'));
      };
    }, 30);
  }

  /* =========================================================
     6. PILLAR 5 & 7: WEB WORKER ANALYTICS + Z-SCORE ANOMALY + FORECAST
     ========================================================= */
  let analyticsCache = { sig: '', data: null };

  function computeAnalyticsSync(txList, ym, todayStr) {
    const [y, m] = ym.split('-').map((n) => parseInt(n, 10));
    const daysInMonth = new Date(y, m, 0).getDate();
    const curDay = todayStr.startsWith(ym) ? Math.max(1, parseInt(todayStr.slice(8, 10), 10)) : daysInMonth;
    const daysLeft = Math.max(0, daysInMonth - curDay);

    let curInc = 0;
    let curExp = 0;
    let todayExp = 0;
    const catCur = {};
    const catHistMonths = {}; // catId -> { ym -> total }

    for (let i = 0; i < txList.length; i += 1) {
      const t = txList[i];
      const dt = String(t.date || '');
      const a = Number(t.amount) || 0;
      if (dt === todayStr && t.type === 'expense') todayExp += a;
      if (dt.startsWith(ym)) {
        if (t.type === 'income') curInc += a;
        else if (t.type === 'expense') {
          curExp += a;
          const cid = t.categoryId || 'other';
          catCur[cid] = (catCur[cid] || 0) + a;
        }
      } else if (t.type === 'expense' && dt.length >= 7) {
        const tm = dt.slice(0, 7);
        const cid = t.categoryId || 'other';
        if (!catHistMonths[cid]) catHistMonths[cid] = {};
        catHistMonths[cid][tm] = (catHistMonths[cid][tm] || 0) + a;
      }
    }

    const dailyBurn = curExp / curDay;
    const projectedExp = Math.round(dailyBurn * daysInMonth);
    const projectedNet = Math.round(curInc - projectedExp);
    const safeDaily = daysLeft > 0 ? Math.max(0, Math.round((curInc - curExp) / daysLeft)) : 0;

    /* Statistical Z-Score & Moving Average Anomaly Detection */
    const anomalies = [];
    Object.keys(catCur).forEach((cid) => {
      const spent = catCur[cid];
      const histObj = catHistMonths[cid] || {};
      const histVals = Object.values(histObj).slice(-6);
      if (histVals.length >= 1) {
        const mean = histVals.reduce((s, v) => s + v, 0) / histVals.length;
        const variance = histVals.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / histVals.length;
        const std = Math.sqrt(variance) || (mean * 0.25);
        const z = mean > 0 ? (spent - mean) / Math.max(1, std) : 0;
        const pctDiff = mean > 0 ? Math.round(((spent - mean) / mean) * 100) : 0;
        if (pctDiff >= 25 || z >= 1.2) {
          anomalies.push({ cid, spent: Math.round(spent), mean: Math.round(mean), pctDiff, z: Math.round(z * 10) / 10 });
        }
      }
    });
    anomalies.sort((a, b) => b.pctDiff - a.pctDiff);

    return { curInc, curExp, todayExp, curDay, daysInMonth, daysLeft, dailyBurn: Math.round(dailyBurn), projectedExp, projectedNet, safeDaily, anomalies };
  }

  function getCachedAnalytics() {
    const tx = (S() && typeof S().getAccountTransactions === 'function') ? S().getAccountTransactions() : [];
    const ym = curMonthKey();
    const td = todayISO();
    const sig = `${S() ? S().activeAccountId : ''}|${ym}|${td}|${tx.length}|${tx[0] ? tx[0].id + tx[0].amount : ''}`;
    if (analyticsCache.sig === sig && analyticsCache.data) return analyticsCache.data;
    const data = computeAnalyticsSync(tx, ym, td);
    analyticsCache = { sig, data };
    return data;
  }

  /* Run optional Blob Web Worker benchmark/verification for large datasets */
  function runWorkerAnalyticsAsync(txList, ym, td) {
    return new Promise((resolve) => {
      try {
        if (typeof Worker !== 'function' || typeof Blob !== 'function') {
          resolve(computeAnalyticsSync(txList, ym, td));
          return;
        }
        const workerCode = `self.onmessage=function(e){var d=e.data;var fn=${computeAnalyticsSync.toString()};self.postMessage(fn(d.tx,d.ym,d.td));};`;
        const blob = new Blob([workerCode], { type: 'application/javascript' });
        const url = URL.createObjectURL(blob);
        const w = new Worker(url);
        const timer = setTimeout(() => { try { w.terminate(); URL.revokeObjectURL(url); } catch (_) {} resolve(computeAnalyticsSync(txList, ym, td)); }, 600);
        w.onmessage = (ev) => { clearTimeout(timer); w.terminate(); URL.revokeObjectURL(url); resolve(ev.data); };
        w.onerror = () => { clearTimeout(timer); w.terminate(); URL.revokeObjectURL(url); resolve(computeAnalyticsSync(txList, ym, td)); };
        w.postMessage({ tx: txList.map((t) => ({ date: t.date, type: t.type, amount: t.amount, categoryId: t.categoryId })), ym, td });
      } catch (_) {
        resolve(computeAnalyticsSync(txList, ym, td));
      }
    });
  }

  function openAnalyticsProModal() {
    const tx = (S() && typeof S().getAccountTransactions === 'function') ? S().getAccountTransactions() : [];
    const curBal = (S() && typeof S().getAccountWallets === 'function')
      ? S().getAccountWallets().reduce((s, w) => s + Number((S().getWalletBalance && S().getWalletBalance(w.id)) || 0), 0)
      : 0;

    U().openModal(
      L('স্মার্ট ফোরকাস্ট, অ্যানোমালি ও What-If সিমুলেটর', 'Smart Forecast, Anomaly & What-If Simulator'),
      `<div id="v35-an-root" class="v35-box no-translate"><div class="setting-sub">${L('Web Worker-এ হিসাব বিশ্লেষণ চলছে...', 'Running offline analytics in Web Worker...')}</div></div>`
    );

    runWorkerAnalyticsAsync(tx, curMonthKey(), todayISO()).then((a) => {
      const root = document.getElementById('v35-an-root');
      if (!root) return;
      const catName = (cid) => trLabel(((S().getCategory && S().getCategory(cid)) || {}).name || L('অন্যান্য', 'Other'));

      root.innerHTML = `
        <div class="v35-grid-3">
          <div class="v35-kpi">
            <div class="v35-kpi-lbl">${L('দৈনিক গড় ব্যয়', 'Daily Burn')}</div>
            <div class="v35-kpi-val" style="color:var(--expense);">${esc(fmtMoney(a.dailyBurn))}</div>
          </div>
          <div class="v35-kpi">
            <div class="v35-kpi-lbl">${L('মাস শেষে সম্ভাব্য', 'Projected End')}</div>
            <div class="v35-kpi-val" style="color:${a.projectedNet >= 0 ? 'var(--income)' : 'var(--expense)'};">${esc(fmtMoney(a.projectedNet))}</div>
          </div>
          <div class="v35-kpi">
            <div class="v35-kpi-lbl">${L('দৈনিক সেফ লিমিট', 'Safe Daily')}</div>
            <div class="v35-kpi-val" style="color:#2563eb;">${esc(fmtMoney(a.safeDaily))}</div>
          </div>
        </div>

        <div class="v35-card">
          <div style="font-weight:700;font-size:0.86rem;margin-bottom:8px;">${L('খরচ অ্যানোমালি রাডার (Z-Score)', 'Spending Anomaly Radar (Z-Score)')}</div>
          ${a.anomalies.length ? a.anomalies.slice(0, 4).map((an) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-top:1px solid var(--border);font-size:0.8rem;">
              <div>
                <strong>${esc(catName(an.cid))}</strong>
                <div style="font-size:0.71rem;color:var(--text-muted);">${L('আগের গড়:', 'Avg:')} ${esc(fmtMoney(an.mean))} → ${L('এখন:', 'Now:')} ${esc(fmtMoney(an.spent))}</div>
              </div>
              <span class="v35-badge err">+${an.pctDiff}% (Z=${an.z})</span>
            </div>
          `).join('') : `<div style="font-size:0.8rem;color:var(--income);">${L('দারুণ! এই মাসে কোনো খাতে অস্বাভাবিক খরচ বৃদ্ধি ধরা পড়েনি।', 'Great! No unusual spending spikes detected this month.')}</div>`}
        </div>

        <div class="v35-card">
          <div style="font-weight:700;font-size:0.86rem;margin-bottom:8px;">${L('ভবিষ্যৎ ক্যাশফ্লো What-If সিমুলেটর', 'Future Cashflow What-If Simulator')}</div>
          <div class="v35-box" style="gap:9px;">
            <div class="v35-slider-row">
              <div class="v35-slider-head"><span>${L('বাড়তি মাসিক আয় (যেমন +১ টিউশন)', 'Extra Monthly Income')}</span><strong id="v35-sim-inc-v">+${esc(fmtMoney(0))}</strong></div>
              <input type="range" id="v35-sim-inc" min="0" max="20000" step="500" value="0" />
            </div>
            <div class="v35-slider-row">
              <div class="v35-slider-head"><span>${L('মাসিক খরচ কমানো (%)', 'Cut Monthly Expense (%)')}</span><strong id="v35-sim-cut-v">0%</strong></div>
              <input type="range" id="v35-sim-cut" min="0" max="40" step="5" value="0" />
            </div>
            <div class="v35-slider-row">
              <div class="v35-slider-head"><span>${L('এককালীন বড় কেনাকাটা (গ্যাজেট/ফোন)', 'Planned One-Time Purchase')}</span><strong id="v35-sim-buy-v">${esc(fmtMoney(0))}</strong></div>
              <input type="range" id="v35-sim-buy" min="0" max="50000" step="1000" value="0" />
            </div>
            <div class="v35-slider-row">
              <div class="v35-slider-head"><span>${L('সময়কাল (মাস)', 'Time Horizon (Months)')}</span><strong id="v35-sim-mon-v">6</strong></div>
              <input type="range" id="v35-sim-mon" min="3" max="24" step="3" value="6" />
            </div>
            <svg id="v35-sim-svg" class="v35-sim-chart" viewBox="0 0 360 140"></svg>
            <div id="v35-sim-summary" style="font-size:0.82rem;font-weight:600;text-align:center;"></div>
          </div>
        </div>
      `;

      const incS = document.getElementById('v35-sim-inc');
      const cutS = document.getElementById('v35-sim-cut');
      const buyS = document.getElementById('v35-sim-buy');
      const monS = document.getElementById('v35-sim-mon');
      const svgEl = document.getElementById('v35-sim-svg');
      const sumEl = document.getElementById('v35-sim-summary');

      const drawSim = () => {
        const extraInc = Number(incS.value || 0);
        const cutPct = Number(cutS.value || 0);
        const oneTimeBuy = Number(buyS.value || 0);
        const months = Number(monS.value || 6);
        document.getElementById('v35-sim-inc-v').textContent = `+${fmtMoney(extraInc)}`;
        document.getElementById('v35-sim-cut-v').textContent = `${cutPct}%`;
        document.getElementById('v35-sim-buy-v').textContent = fmtMoney(oneTimeBuy);
        document.getElementById('v35-sim-mon-v').textContent = `${months} ${L('মাস', 'mo')}`;

        const baseMonthlyNet = (a.curInc || 5000) - (a.projectedExp || 3500);
        const simMonthlyNet = (a.curInc || 5000) + extraInc - ((a.projectedExp || 3500) * (1 - cutPct / 100));

        const ptsBase = [];
        const ptsSim = [];
        for (let i = 0; i <= months; i += 1) {
          ptsBase.push(curBal + baseMonthlyNet * i);
          ptsSim.push(curBal + simMonthlyNet * i - (i >= 1 ? oneTimeBuy : 0));
        }
        const allV = ptsBase.concat(ptsSim);
        const minV = Math.min(...allV, 0);
        const maxV = Math.max(...allV, 1000);
        const span = Math.max(1, maxV - minV);
        const toXY = (vals) => vals.map((v, i) => {
          const x = 18 + (i / months) * 324;
          const y = 122 - ((v - minV) / span) * 102;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(' ');

        const endSim = Math.round(ptsSim[ptsSim.length - 1]);
        const endBase = Math.round(ptsBase[ptsBase.length - 1]);
        const diff = endSim - endBase;

        svgEl.innerHTML = `
          <polyline fill="none" stroke="rgba(148,163,184,0.55)" stroke-width="2" stroke-dasharray="4 4" points="${toXY(ptsBase)}" />
          <polyline fill="none" stroke="${endSim >= 0 ? '#2563eb' : '#dc2626'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${toXY(ptsSim)}" />
          <text x="16" y="16" font-size="10" fill="currentColor" opacity="0.65">${esc(fmtMoney(maxV))}</text>
          <text x="16" y="136" font-size="10" fill="currentColor" opacity="0.65">${esc(fmtMoney(minV))}</text>
        `;
        sumEl.innerHTML = `${months} ${L('মাস শেষে সম্ভাব্য ব্যালেন্স:', 'months projected balance:')} <span style="color:${endSim >= 0 ? 'var(--income)' : 'var(--expense)'};">${esc(fmtMoney(endSim))}</span> <span style="font-size:0.75rem;color:var(--text-muted);">(${diff >= 0 ? '+' : ''}${esc(fmtMoney(diff))})</span>`;
      };

      [incS, cutS, buyS, monS].forEach((el) => el.addEventListener('input', drawSim));
      drawSim();
    });
  }

  /* =========================================================
     7. PILLAR 2: CSV / EXCEL BULK IMPORTER
     ========================================================= */
  function parseCsvRows(text) {
    const clean = String(text || '').replace(/^\uFEFF/, '');
    const delim = (clean.indexOf('\t') !== -1 && clean.indexOf(',') === -1) ? '\t' : ',';
    const rows = [];
    let row = [];
    let field = '';
    let inQ = false;
    for (let i = 0; i < clean.length; i += 1) {
      const ch = clean[i];
      if (inQ) {
        if (ch === '"' && clean[i + 1] === '"') { field += '"'; i += 1; }
        else if (ch === '"') inQ = false;
        else field += ch;
      } else if (ch === '"') {
        inQ = true;
      } else if (ch === delim) {
        row.push(field.trim()); field = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && clean[i + 1] === '\n') i += 1;
        row.push(field.trim());
        if (row.some((c) => c.length > 0)) rows.push(row);
        row = []; field = '';
      } else {
        field += ch;
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
    }
    return rows;
  }

  function normalizeCsvDate(raw) {
    const s = bnToEnDigits(String(raw || '')).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const dmy = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
    if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
    const d = new Date(s);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
    return todayISO();
  }

  function openCsvImporterModal() {
    U().openModal(
      L('CSV / Excel হিসাব ইমপোর্টার', 'CSV / Excel Bulk Importer'),
      `
        <div class="v35-box no-translate">
          <div style="font-size:0.79rem;color:var(--text-muted);">
            ${L('Excel (.csv) বা অন্য অ্যাপের ফাইল সিলেক্ট করুন—কলাম অটো ম্যাপ করে ডুপ্লিকেট ছাড়াই ১ ক্লিকে ইমপোর্ট হবে।', 'Upload any .csv / .tsv file from Excel or another finance app to preview and bulk-import safely.')}
          </div>
          <input type="file" id="v35-csv-file" accept=".csv,.tsv,.txt" class="form-control" />
          <div id="v35-csv-stage" style="display:none;" class="v35-box"></div>
        </div>
      `
    );

    setTimeout(() => {
      const fInp = document.getElementById('v35-csv-file');
      const stage = document.getElementById('v35-csv-stage');
      if (!fInp || !stage) return;

      fInp.onchange = () => {
        const file = fInp.files && fInp.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const rows = parseCsvRows(reader.result);
          if (rows.length < 2) {
            safeToast(L('ফাইলে পর্যাপ্ত সারি নেই', 'CSV needs a header row and at least 1 data row'));
            return;
          }
          const headers = rows[0];
          const dataRows = rows.slice(1);
          const guessCol = (kws, fallback) => {
            const idx = headers.findIndex((h) => kws.some((k) => h.toLowerCase().includes(k)));
            return idx >= 0 ? idx : fallback;
          };
          const cDate = guessCol(['date', 'তারিখ', 'time'], 0);
          const cAmt = guessCol(['amount', 'টাকা', 'price', 'value', 'total'], Math.min(1, headers.length - 1));
          const cType = guessCol(['type', 'ধরন', 'kind'], -1);
          const cNote = guessCol(['note', 'desc', 'title', 'বিবরণ', 'নোট', 'category'], Math.min(2, headers.length - 1));

          const opts = (sel, allowNone = false) =>
            (allowNone ? `<option value="-1" ${sel === -1 ? 'selected' : ''}>${L('অটো', 'Auto')}</option>` : '')
            + headers.map((h, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${esc(h || `Col ${i + 1}`)}</option>`).join('');

          stage.style.display = 'flex';
          stage.innerHTML = `
            <div class="v35-grid-2">
              <div><label class="form-label" style="font-size:0.72rem;">${L('তারিখ কলাম', 'Date Col')}</label><select id="v35-map-date" class="form-control">${opts(cDate)}</select></div>
              <div><label class="form-label" style="font-size:0.72rem;">${L('টাকার কলাম', 'Amount Col')}</label><select id="v35-map-amt" class="form-control">${opts(cAmt)}</select></div>
              <div><label class="form-label" style="font-size:0.72rem;">${L('ধরন (আয়/ব্যয়)', 'Type Col')}</label><select id="v35-map-type" class="form-control">${opts(cType, true)}</select></div>
              <div><label class="form-label" style="font-size:0.72rem;">${L('নোট / বিবরণ', 'Note Col')}</label><select id="v35-map-note" class="form-control">${opts(cNote, true)}</select></div>
            </div>
            <div class="v35-table-wrap">
              <table class="v35-table">
                <thead><tr>${headers.slice(0, 5).map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
                <tbody>${dataRows.slice(0, 4).map((r) => `<tr>${headers.slice(0, 5).map((_, ci) => `<td>${esc(r[ci] || '')}</td>`).join('')}</tr>`).join('')}</tbody>
              </table>
            </div>
            <button type="button" class="btn btn-primary btn-block" id="v35-csv-go">
              ${L(`মোট ${dataRows.length}টি সারি ইমপোর্ট করুন`, `Import ${dataRows.length} Rows`)}
            </button>
          `;

          document.getElementById('v35-csv-go').onclick = async () => {
            const iDate = Number(document.getElementById('v35-map-date').value);
            const iAmt = Number(document.getElementById('v35-map-amt').value);
            const iType = Number(document.getElementById('v35-map-type').value);
            const iNote = Number(document.getElementById('v35-map-note').value);
            const defWal = matchWalletId('cash');
            const existingSig = new Set((S().transactions || []).map((t) => `${t.date}|${t.amount}|${t.note}`));
            let added = 0;

            for (let r = 0; r < dataRows.length; r += 1) {
              const cols = dataRows[r];
              const rawAmt = bnToEnDigits(cols[iAmt] || '').replace(/[^0-9.\-]/g, '');
              const num = parseFloat(rawAmt);
              if (!Number.isFinite(num) || num === 0) continue;
              const dt = normalizeCsvDate(cols[iDate]);
              const note = iNote >= 0 ? String(cols[iNote] || '').trim() : 'CSV Import';
              const rawType = iType >= 0 ? String(cols[iType] || '').toLowerCase() : '';
              const type = (rawType.includes('inc') || rawType.includes('আয়') || rawType.includes('আয়') || rawType.includes('credit'))
                ? 'income'
                : ((rawType.includes('exp') || rawType.includes('ব্যয়') || rawType.includes('ব্যয়') || rawType.includes('debit')) ? 'expense' : (num < 0 ? 'expense' : 'expense'));
              const absAmt = Math.abs(num);
              const sig = `${dt}|${absAmt}|${note}`;
              if (existingSig.has(sig)) continue;
              existingSig.add(sig);
              const nowIso = new Date(Date.now() + r).toISOString();
              await App.Core.saveTransaction({
                id: U().uid('tx'),
                accountId: S().activeAccountId,
                type,
                amount: absAmt,
                categoryId: matchCategoryId(note, type),
                walletId: defWal,
                toWalletId: '',
                date: dt,
                note: note || 'CSV Import',
                tags: ['csv_import'],
                createdAt: nowIso,
                updatedAt: nowIso
              });
              added += 1;
            }
            safeHaptic(16);
            U().closeModal();
            if (App.UI) App.UI.refreshAll();
            safeToast(L(`${added}টি নতুন হিসাব সফলভাবে ইমপোর্ট হয়েছে`, `Imported ${added} new transactions`));
          };
        };
        reader.readAsText(file, 'utf-8');
      };
    }, 30);
  }

  /* =========================================================
     8. PILLAR 6: ZERO-KNOWLEDGE E2EE VAULT & AUDIT TRAIL MODALS
     ========================================================= */
  function openE2eeVaultModal() {
    const recKey = generateRecoveryKey();
    U().openModal(
      L('জিরো-নলেজ E2EE ভল্ট ব্যাকআপ', 'Zero-Knowledge E2EE Vault'),
      `
        <div class="v35-box no-translate">
          <div style="font-size:0.79rem;color:var(--text-muted);line-height:1.45;">
            ${L('ব্যাংক-গ্রেড AES-256-GCM + PBKDF2 (120,000 রাউন্ড) এনক্রিপশনে আপনার সম্পূর্ণ হিসাব ডিভাইসেই লক করে .olvault ব্যাকআপ নিন। পাসফ্রেজ ছাড়া কেউ এটি খুলতে পারবে না।', 'Lock your entire database on-device with AES-256-GCM + PBKDF2 (120k rounds) into an .olvault file. Nobody can read it without your passphrase.')}
          </div>

          <div class="v35-card">
            <div style="font-weight:700;font-size:0.84rem;margin-bottom:6px;">${L('১. এনক্রিপ্টেড ভল্ট এক্সপোর্ট (.olvault)', '1. Export Encrypted Vault (.olvault)')}</div>
            <label class="form-label" style="font-size:0.73rem;">${L('জেনারেটেড রিকভারি কী (অথবা নিজের পাসফ্রেজ লিখুন)', 'Generated Recovery Key (or enter custom passphrase)')}</label>
            <div class="v35-mono-key" id="v35-rec-key">${esc(recKey)}</div>
            <div style="display:flex;gap:6px;margin:8px 0;">
              <button type="button" class="btn btn-secondary btn-sm" id="v35-copy-key" style="flex:1;">${L('রিকভারি কী কপি', 'Copy Key')}</button>
              <button type="button" class="btn btn-secondary btn-sm" id="v35-use-key" style="flex:1;">${L('কী ব্যবহার করুন', 'Use This Key')}</button>
            </div>
            <input type="password" id="v35-e2ee-pass" class="form-control" placeholder="${L('পাসফ্রেজ বা রিকভারি কী দিন (কমপক্ষে ৬ অক্ষর)', 'Enter passphrase or recovery key (min 6 chars)')}" style="margin-bottom:8px;" />
            <button type="button" class="btn btn-primary btn-block" id="v35-e2ee-export">${L('AES-256 ভল্ট ডাউনলোড করুন', 'Download AES-256 Vault')}</button>
          </div>

          <div class="v35-card">
            <div style="font-weight:700;font-size:0.84rem;margin-bottom:6px;">${L('২. এনক্রিপ্টেড ভল্ট রিস্টোর (.olvault)', '2. Restore Encrypted Vault (.olvault)')}</div>
            <input type="file" id="v35-e2ee-file" accept=".olvault,.json" class="form-control" style="margin-bottom:8px;" />
            <input type="password" id="v35-e2ee-decpass" class="form-control" placeholder="${L('ডিক্রিপ্ট করার পাসফ্রেজ / রিকভারি কী', 'Passphrase or recovery key to decrypt')}" style="margin-bottom:8px;" />
            <button type="button" class="btn btn-secondary btn-block" id="v35-e2ee-import">${L('ডিক্রিপ্ট ও রিস্টোর করুন', 'Decrypt & Restore Vault')}</button>
          </div>
        </div>
      `
    );

    setTimeout(() => {
      if (!document.getElementById('v35-copy-key') || !document.getElementById('v35-e2ee-export')) return;
      document.getElementById('v35-copy-key').onclick = () => {
        if (navigator.clipboard) navigator.clipboard.writeText(recKey).catch(() => {});
        safeToast(L('রিকভারি কী কপি হয়েছে—নিরাপদ জায়গায় সেভ রাখুন', 'Recovery key copied — store safely'));
      };
      document.getElementById('v35-use-key').onclick = () => {
        const p = document.getElementById('v35-e2ee-pass');
        if (p) { p.type = 'text'; p.value = recKey; }
      };
      document.getElementById('v35-e2ee-export').onclick = async () => {
        const pass = (document.getElementById('v35-e2ee-pass').value || '').trim();
        if (pass.length < 6) {
          safeToast(L('কমপক্ষে ৬ অক্ষরের পাসফ্রেজ দিন', 'Passphrase must be at least 6 characters'));
          return;
        }
        try {
          const dump = {};
          for (const st of DB().STORES) dump[st] = await DB().getAll(st);
          const envelope = await encryptJsonE2EE({ app: 'OrthoLipi', version: window.APP_VERSION || '3.6.3', data: dump }, pass);
          const content = JSON.stringify(envelope, null, 2);
          const fname = `OrthoLipi-E2EE-Vault-${todayISO()}.olvault`;
          if (U().downloadFile) U().downloadFile(fname, content, 'application/json');
          else {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
            a.download = fname;
            a.click();
          }
          appendAuditEvent('security', 'E2EE_EXPORT', fname, 0);
          safeToast(L('AES-256 এনক্রিপ্টেড ভল্ট তৈরি হয়েছে!', 'AES-256 encrypted vault downloaded!'));
        } catch (err) {
          safeToast(err && err.message ? err.message : L('এনক্রিপশন ব্যর্থ হয়েছে', 'Encryption failed'));
        }
      };

      document.getElementById('v35-e2ee-import').onclick = () => {
        const f = document.getElementById('v35-e2ee-file').files[0];
        const pass = (document.getElementById('v35-e2ee-decpass').value || '').trim();
        if (!f || !pass) { safeToast(L('ফাইল ও পাসফ্রেজ দুটিই দিন', 'Select file and enter passphrase')); return; }
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const env = JSON.parse(reader.result);
            const plain = await decryptJsonE2EE(env, pass);
            if (!plain || !plain.data) throw new Error('Corrupt payload');
            for (const st of DB().STORES) {
              if (Array.isArray(plain.data[st])) {
                for (const item of plain.data[st]) await DB().put(st, item);
              }
            }
            if (S() && typeof S().loadAll === 'function') await S().loadAll();
            if (App.UI) App.UI.refreshAll();
            U().closeModal();
            appendAuditEvent('security', 'E2EE_RESTORE', f.name, 0);
            safeToast(L('ভল্ট সফলভাবে ডিক্রিপ্ট ও রিস্টোর হয়েছে!', 'Vault decrypted & restored successfully!'));
          } catch (_) {
            safeToast(L('ভুল পাসফ্রেজ অথবা ফাইলটি ক্ষতিগ্রস্ত', 'Wrong passphrase or corrupted vault file'));
          }
        };
        reader.readAsText(f, 'utf-8');
      };
    }, 30);
  }

  function openAuditLogModal() {
    U().openModal(
      L('অপরিবর্তনীয় অডিট লগ (SHA-256)', 'Tamper-Evident Audit Log (SHA-256)'),
      `<div id="v35-audit-root" class="v35-box no-translate"><div class="setting-sub">${L('চেইন যাচাই হচ্ছে...', 'Verifying cryptographic chain...')}</div></div>`
    );

    verifyAuditChain().then((res) => {
      const root = document.getElementById('v35-audit-root');
      if (!root) return;
      const list = loadAuditChain().slice().reverse();
      root.innerHTML = `
        <div class="v35-card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;font-size:0.86rem;">${res.ok ? L('হ্যাশ-চেইন ১০০% অক্ষত', 'Hash-Chain 100% Intact') : L('সতর্কতা: চেইন অসামঞ্জস্যপূর্ণ!', 'Warning: Chain Mismatch!')}</div>
            <div style="font-size:0.74rem;color:var(--text-muted);">${L(`মোট ${res.count}টি লেনদেন ও মেস রেকর্ড যাচাই হয়েছে`, `Verified ${res.count} ledger & mess records`)}</div>
          </div>
          <span class="v35-badge ${res.ok ? 'ok' : 'err'}">${res.ok ? 'SHA-256 OK' : 'TAMPERED'}</span>
        </div>
        <div style="max-height:52vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">
          ${list.length ? list.slice(0, 60).map((it) => `
            <div class="v35-audit-row">
              <div style="display:flex;justify-content:space-between;gap:6px;">
                <strong>[${esc(it.scope.toUpperCase())} · ${esc(it.action)}] ${esc(it.summary)}</strong>
                <span style="font-weight:600;">${it.amount ? esc(fmtMoney(it.amount)) : ''}</span>
              </div>
              <div class="v35-audit-hash">${esc(it.ts.replace('T', ' ').slice(0, 19))} · #${esc(it.hash)}</div>
            </div>
          `).join('') : `<div class="setting-sub" style="text-align:center;padding:18px;">${L('এখনো কোনো অডিট রেকর্ড জমা হয়নি—যেকোনো নতুন এন্ট্রি বা মেস আপডেট করলেই এখানে যুক্ত হবে।', 'No audit events yet — new transactions or mess edits will appear here automatically.')}</div>`}
        </div>
      `;
    });
  }

  /* =========================================================
     9. PILLAR 3 & 7: SMART RECEIPT DOCUMENT SCANNER & COMPRESSOR
     ========================================================= */
  function openReceiptScannerModal() {
    let rawImg = null;
    let processedDataUrl = '';
    let filterMode = 'enhance'; // 'original' | 'enhance' | 'bw'

    U().openModal(
      L('স্মার্ট রসিদ ডকুমেন্ট স্ক্যানার', 'Smart Receipt Document Scanner'),
      `
        <div class="v35-box no-translate">
          <div style="font-size:0.79rem;color:var(--text-muted);">
            ${L('দোকানের বিল বা মেস বাজারের ভাউচার ছবি তুলুন—অটো কনট্রাস্ট বাড়িয়ে ~৫৫ KB-এ কম্প্রেস করে সরাসরি লেনদেনের সাথে সংযুক্ত করুন।', 'Capture or pick any receipt/voucher — auto-enhances contrast, compresses to ~55 KB, and attaches to a transaction.')}
          </div>
          <input type="file" id="v35-scan-file" accept="image/*" capture="environment" class="form-control" />
          <div id="v35-scan-stage" style="display:none;" class="v35-box">
            <img id="v35-scan-img" class="v35-scan-preview" alt="Receipt Preview" />
            <div class="segment" style="margin:0;">
              <button type="button" class="segment-btn" data-sc-f="original">${L('আসল', 'Original')}</button>
              <button type="button" class="segment-btn active" data-sc-f="enhance">${L('ডকুমেন্ট প্রো', 'Doc Pro')}</button>
              <button type="button" class="segment-btn" data-sc-f="bw">${L('সাদা-কালো', 'Crisp B&W')}</button>
            </div>
            <div id="v35-scan-size" style="font-size:0.75rem;color:var(--text-muted);text-align:center;"></div>
            <div class="v35-grid-2">
              <input type="number" id="v35-scan-amt" class="form-control" placeholder="${L('টাকার পরিমাণ', 'Amount')}" />
              <input type="text" id="v35-scan-note" class="form-control" placeholder="${L('দোকান / পণ্যের নাম', 'Shop / Item')}" />
            </div>
            <div class="v35-grid-2">
              <button type="button" class="btn btn-primary" id="v35-scan-save-tx">${L('হিসাবে সেভ করুন', 'Save as Expense')}</button>
              <button type="button" class="btn btn-secondary" id="v35-scan-dl">${L('ছবি সেভ (JPG)', 'Save JPG')}</button>
            </div>
          </div>
        </div>
      `
    );

    setTimeout(() => {
      const fInp = document.getElementById('v35-scan-file');
      const stage = document.getElementById('v35-scan-stage');
      const imgEl = document.getElementById('v35-scan-img');
      const szEl = document.getElementById('v35-scan-size');
      if (!fInp || !stage) return;

      const processCanvas = () => {
        if (!rawImg) return;
        const maxW = 900;
        const scale = Math.min(1, maxW / Math.max(rawImg.width, rawImg.height));
        const w = Math.max(1, Math.round(rawImg.width * scale));
        const h = Math.max(1, Math.round(rawImg.height * scale));
        const cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        const ctx = cv.getContext('2d');
        ctx.drawImage(rawImg, 0, 0, w, h);

        if (filterMode !== 'original') {
          const idata = ctx.getImageData(0, 0, w, h);
          const d = idata.data;
          for (let i = 0; i < d.length; i += 4) {
            if (filterMode === 'bw') {
              const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
              const v = lum > 152 ? 255 : Math.max(0, Math.round((lum - 25) * 1.1));
              d[i] = d[i + 1] = d[i + 2] = v;
            } else {
              /* High-contrast Document Pro enhancement */
              d[i] = Math.min(255, Math.max(0, Math.round((d[i] - 128) * 1.28 + 142)));
              d[i + 1] = Math.min(255, Math.max(0, Math.round((d[i + 1] - 128) * 1.28 + 142)));
              d[i + 2] = Math.min(255, Math.max(0, Math.round((d[i + 2] - 128) * 1.28 + 142)));
            }
          }
          ctx.putImageData(idata, 0, 0);
        }
        processedDataUrl = cv.toDataURL('image/jpeg', 0.72);
        imgEl.src = processedDataUrl;
        const kb = Math.round((processedDataUrl.length * 3) / 4 / 1024);
        szEl.textContent = `${w}×${h}px · ~${kb} KB (${L('অটো-কম্প্রেসড', 'Auto-Compressed')})`;
      };

      fInp.onchange = () => {
        const f = fInp.files && fInp.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          const im = new Image();
          im.onload = () => { rawImg = im; stage.style.display = 'flex'; processCanvas(); };
          im.src = r.result;
        };
        r.readAsDataURL(f);
      };

      stage.querySelectorAll('[data-sc-f]').forEach((b) => {
        b.onclick = () => {
          stage.querySelectorAll('[data-sc-f]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          filterMode = b.getAttribute('data-sc-f');
          processCanvas();
        };
      });

      document.getElementById('v35-scan-dl').onclick = () => {
        if (!processedDataUrl) return;
        const a = document.createElement('a');
        a.href = processedDataUrl;
        a.download = `OrthoLipi-Receipt-${todayISO()}.jpg`;
        a.click();
        safeToast(L('রসিদ ছবি সেভ হয়েছে', 'Scanned receipt saved'));
      };

      document.getElementById('v35-scan-save-tx').onclick = async () => {
        const amt = Number(document.getElementById('v35-scan-amt').value || 0);
        const note = (document.getElementById('v35-scan-note').value || '').trim() || L('রসিদ খরচ', 'Receipt Expense');
        if (amt <= 0) { safeToast(L('টাকার পরিমাণ লিখুন', 'Enter receipt amount')); return; }
        const nowIso = new Date().toISOString();
        await App.Core.saveTransaction({
          id: U().uid('tx'),
          accountId: S().activeAccountId,
          type: 'expense',
          amount: amt,
          categoryId: matchCategoryId(note, 'expense'),
          walletId: matchWalletId('cash'),
          toWalletId: '',
          date: todayISO(),
          note,
          tags: ['receipt'],
          receiptImage: processedDataUrl,
          createdAt: nowIso,
          updatedAt: nowIso
        });
        safeHaptic(16);
        U().closeModal();
        if (App.UI) App.UI.refreshAll();
        safeToast(L('রসিদ ছবিসহ হিসাব সেভ হয়েছে!', 'Expense saved with scanned receipt!'));
      };
    }, 30);
  }

  /* =========================================================
     10. PILLAR 8: VERIFIABLE QR RECEIPT + SHAREABLE MESS WEB PORTAL
     ========================================================= */
  function drawSimpleVisualCode(canvas, codeStr) {
    /* Deterministic crisp 21x21 verification matrix canvas (zero external libs) */
    const ctx = canvas.getContext('2d');
    const N = 21;
    const cell = 8;
    const pad = 16;
    canvas.width = N * cell + pad * 2;
    canvas.height = N * cell + pad * 2;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const drawFinder = (gx, gy) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(pad + gx * cell, pad + gy * cell, 7 * cell, 7 * cell);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(pad + (gx + 1) * cell, pad + (gy + 1) * cell, 5 * cell, 5 * cell);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(pad + (gx + 2) * cell, pad + (gy + 2) * cell, 3 * cell, 3 * cell);
    };
    drawFinder(0, 0);
    drawFinder(N - 7, 0);
    drawFinder(0, N - 7);

    let seed = 0;
    for (let i = 0; i < codeStr.length; i += 1) seed = (seed * 31 + codeStr.charCodeAt(i)) >>> 0;
    ctx.fillStyle = '#0f172a';
    for (let y = 0; y < N; y += 1) {
      for (let x = 0; x < N; x += 1) {
        const inFinder = (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
        if (inFinder) continue;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        if ((seed >>> 24) & 1) ctx.fillRect(pad + x * cell, pad + y * cell, cell, cell);
      }
    }
  }

  function openQrReceiptModal() {
    U().openModal(
      L('ভেরিফায়েড QR রিসিট ও মেস পোর্টাল', 'Verifiable QR Receipt & Mess Portal'),
      `
        <div class="v35-box no-translate">
          <div class="segment" style="margin:0;">
            <button type="button" class="segment-btn active" id="v35-qr-t1">${L('রিসিট তৈরি', 'Issue Receipt')}</button>
            <button type="button" class="segment-btn" id="v35-qr-t2">${L('রিসিট যাচাই', 'Verify Code')}</button>
            <button type="button" class="segment-btn" id="v35-qr-t3">${L('মেস ওয়েব পোর্টাল', 'Mess Portal')}</button>
          </div>
          <div id="v35-qr-body" class="v35-box"></div>
        </div>
      `
    );

    setTimeout(() => {
      const body = document.getElementById('v35-qr-body');
      const t1 = document.getElementById('v35-qr-t1');
      const t2 = document.getElementById('v35-qr-t2');
      const t3 = document.getElementById('v35-qr-t3');
      if (!body) return;

      const setAct = (btn) => [t1, t2, t3].forEach((b) => b.classList.toggle('active', b === btn));

      const showIssue = async () => {
        setAct(t1);
        let recentPicks = [];
        try {
          const [tPays, tStus, mDeps, mMems] = await Promise.all([
            DB().getAll('tuitionPayments'),
            DB().getAll('tuitionStudents'),
            DB().getAll('messDeposits'),
            DB().getAll('messMembers')
          ]);
          const stuMap = new Map((tStus || []).map((s) => [s.id, s.name]));
          const memMap = new Map((mMems || []).map((m) => [m.id, m.name]));
          (tPays || []).slice(0, 8).forEach((p) => {
            const nm = stuMap.get(p.studentId) || '';
            if (nm && p.amount) recentPicks.push({ kind: 'Tuition Fee', person: nm, amt: Number(p.amount), date: p.date || todayISO(), note: p.note || p.monthKey || '' });
          });
          (mDeps || []).slice(0, 8).forEach((d) => {
            const nm = memMap.get(d.memberId) || '';
            if (nm && d.amount) recentPicks.push({ kind: 'Mess Deposit', person: nm, amt: Number(d.amount), date: d.date || todayISO(), note: d.note || d.monthKey || '' });
          });
          recentPicks.sort((a, b) => String(b.date).localeCompare(String(a.date)));
          recentPicks = recentPicks.slice(0, 12);
        } catch (_) {}

        body.innerHTML = `
          ${recentPicks.length ? `
            <select id="v35-rc-recent" class="form-control">
              <option value="">${L('সাম্প্রতিক টিউশন/মেস পেমেন্ট থেকে অটো লোড করুন...', 'Auto-fill from recent Tuition / Mess payment...')}</option>
              ${recentPicks.map((r, i) => `<option value="${i}">${esc(r.kind)} · ${esc(r.person)} · ${esc(fmtMoney(r.amt))} (${esc(r.date)})</option>`).join('')}
            </select>
          ` : ''}
          <div class="v35-grid-2">
            <select id="v35-rc-kind" class="form-control">
              <option value="Tuition Fee">${L('টিউশন বেতন রিসিট', 'Tuition Fee Receipt')}</option>
              <option value="Mess Deposit">${L('মেস জমা রিসিট', 'Mess Deposit Receipt')}</option>
              <option value="Payment Receipt">${L('সাধারণ পেমেন্ট রিসিট', 'General Payment Receipt')}</option>
            </select>
            <input type="date" id="v35-rc-date" class="form-control" value="${todayISO()}" />
          </div>
          <div class="v35-grid-2">
            <input type="text" id="v35-rc-person" class="form-control" placeholder="${L('শিক্ষার্থী / সদস্যের নাম', 'Student / Member Name')}" />
            <input type="number" id="v35-rc-amt" class="form-control" placeholder="${L('টাকার পরিমাণ', 'Amount')}" />
          </div>
          <input type="text" id="v35-rc-note" class="form-control" placeholder="${L('মাসের নাম / নোট (যেমন: ডিসেম্বর ২০২৬)', 'Month / Note (e.g. December 2026)')}" />
          <button type="button" class="btn btn-primary btn-block" id="v35-rc-gen">${L('SHA-256 ভেরিফায়েড রিসিট বানান', 'Generate Verified Receipt')}</button>
          <div id="v35-rc-out" style="display:none;" class="v35-qr-box"></div>
        `;
        const recSel = document.getElementById('v35-rc-recent');
        if (recSel) {
          recSel.onchange = () => {
            const pick = recentPicks[Number(recSel.value)];
            if (!pick) return;
            document.getElementById('v35-rc-kind').value = pick.kind;
            document.getElementById('v35-rc-person').value = pick.person;
            document.getElementById('v35-rc-amt').value = String(pick.amt);
            document.getElementById('v35-rc-date').value = pick.date;
            document.getElementById('v35-rc-note').value = pick.note;
          };
        }
        document.getElementById('v35-rc-gen').onclick = async () => {
          const kind = document.getElementById('v35-rc-kind').value;
          const dt = document.getElementById('v35-rc-date').value || todayISO();
          const person = (document.getElementById('v35-rc-person').value || '').trim();
          const amt = Number(document.getElementById('v35-rc-amt').value || 0);
          const note = (document.getElementById('v35-rc-note').value || '').trim();
          if (!person || amt <= 0) { safeToast(L('নাম ও টাকার পরিমাণ দিন', 'Enter name and amount')); return; }

          const sigRaw = `ORTHOLIPI_RC_V1|${kind}|${person.toLowerCase()}|${amt}|${dt}`;
          const code = 'OL-' + (await sha256Hex(sigRaw)).slice(0, 10).toUpperCase();
          const out = document.getElementById('v35-rc-out');
          out.style.display = 'flex';
          out.innerHTML = `
            <div style="font-weight:800;font-size:0.95rem;">Ortho Lipi · ${esc(kind)}</div>
            <div style="font-size:0.84rem;text-align:center;">
              <strong>${esc(person)}</strong> · <span style="color:var(--income);font-weight:700;">${esc(fmtMoney(amt))}</span><br/>
              <span style="font-size:0.75rem;color:var(--text-muted);">${esc(dt)}${note ? ' · ' + esc(note) : ''}</span>
            </div>
            <canvas id="v35-rc-cv"></canvas>
            <div class="v35-mono-key" style="width:100%;padding:7px;">${esc(code)}</div>
            <div style="display:flex;gap:8px;width:100%;">
              <button type="button" class="btn btn-primary btn-sm" id="v35-rc-png" style="flex:1;">${L('রিসিট PNG ডাউনলোড', 'Download PNG')}</button>
              <button type="button" class="btn btn-secondary btn-sm" id="v35-rc-copy" style="flex:1;">${L('কোড কপি', 'Copy Code')}</button>
            </div>
          `;
          const cv = document.getElementById('v35-rc-cv');
          const qrData = `ORTHOLIPI|RC|${code}|${kind}|${person.slice(0, 24)}|${amt}|${dt}`;
          const realQrOk = App.CollabExport && typeof App.CollabExport.drawQrToCanvas === 'function'
            ? App.CollabExport.drawQrToCanvas(cv, qrData)
            : false;
          if (!realQrOk) drawSimpleVisualCode(cv, qrData);

          document.getElementById('v35-rc-copy').onclick = () => {
            if (navigator.clipboard) navigator.clipboard.writeText(`${kind}\nName: ${person}\nAmount: ${fmtMoney(amt)}\nDate: ${dt}\nVerify Code: ${code}`).catch(() => {});
            safeToast(L('ভেরিফিকেশন রিসিট কপি হয়েছে', 'Receipt details & verify code copied'));
          };
          document.getElementById('v35-rc-png').onclick = () => {
            const card = document.createElement('canvas');
            card.width = 720; card.height = 820;
            const c = card.getContext('2d');
            c.fillStyle = '#0f172a'; c.fillRect(0, 0, 720, 820);
            c.fillStyle = '#ffffff'; c.fillRect(36, 36, 648, 748);
            c.fillStyle = '#059669'; c.fillRect(36, 36, 648, 110);
            c.fillStyle = '#ffffff'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center';
            c.fillText('ORTHO LIPI VERIFIED RECEIPT', 360, 102);
            c.fillStyle = '#0f172a'; c.font = 'bold 28px sans-serif';
            c.fillText(kind, 360, 200);
            c.font = '24px sans-serif'; c.fillStyle = '#334155';
            c.fillText(`Received From: ${person}`, 360, 252);
            c.fillStyle = '#059669'; c.font = 'bold 46px sans-serif';
            c.fillText(fmtMoney(amt), 360, 322);
            c.fillStyle = '#64748b'; c.font = '20px sans-serif';
            c.fillText(`Date: ${dt}${note ? '  •  ' + note : ''}`, 360, 368);
            c.drawImage(cv, 260, 410, 200, 200);
            c.fillStyle = '#0f172a'; c.font = 'bold 24px monospace';
            c.fillText(`VERIFY CODE: ${code}`, 360, 665);
            c.fillStyle = '#64748b'; c.font = '16px sans-serif';
            c.fillText('Authenticity verifiable offline in Ortho Lipi v3.5+', 360, 720);
            const a = document.createElement('a');
            a.href = card.toDataURL('image/png');
            a.download = `OrthoLipi-Receipt-${code}.png`;
            a.click();
            safeToast(L('ভেরিফায়েড রিসিট PNG সেভ হয়েছে', 'Verified Receipt PNG downloaded'));
          };
        };
      };

      const showVerify = () => {
        setAct(t2);
        body.innerHTML = `
          <div style="font-size:0.79rem;color:var(--text-muted);">
            ${L('রিসিটের তথ্য ও কোড বসিয়ে অফলাইনেই যাচাই করুন রিসিটটি আসল কি না।', 'Enter receipt details & verify code to cryptographically confirm authenticity offline.')}
          </div>
          <select id="v35-vf-kind" class="form-control">
            <option value="Tuition Fee">${L('টিউশন বেতন রিসিট', 'Tuition Fee Receipt')}</option>
            <option value="Mess Deposit">${L('মেস জমা রিসিট', 'Mess Deposit Receipt')}</option>
            <option value="Payment Receipt">${L('সাধারণ পেমেন্ট রিসিট', 'General Payment Receipt')}</option>
          </select>
          <div class="v35-grid-2">
            <input type="text" id="v35-vf-person" class="form-control" placeholder="${L('নাম', 'Name')}" />
            <input type="number" id="v35-vf-amt" class="form-control" placeholder="${L('টাকা', 'Amount')}" />
          </div>
          <div class="v35-grid-2">
            <input type="date" id="v35-vf-date" class="form-control" value="${todayISO()}" />
            <input type="text" id="v35-vf-code" class="form-control" placeholder="OL-XXXXXXXXXX" />
          </div>
          <button type="button" class="btn btn-primary btn-block" id="v35-vf-go">${L('রিসিট যাচাই করুন', 'Verify Authenticity')}</button>
          <div id="v35-vf-res"></div>
        `;
        document.getElementById('v35-vf-go').onclick = async () => {
          const kind = document.getElementById('v35-vf-kind').value;
          const person = (document.getElementById('v35-vf-person').value || '').trim();
          const amt = Number(document.getElementById('v35-vf-amt').value || 0);
          const dt = document.getElementById('v35-vf-date').value || '';
          const given = (document.getElementById('v35-vf-code').value || '').trim().toUpperCase();
          const expected = 'OL-' + (await sha256Hex(`ORTHOLIPI_RC_V1|${kind}|${person.toLowerCase()}|${amt}|${dt}`)).slice(0, 10).toUpperCase();
          const ok = Boolean(given && given === expected);
          document.getElementById('v35-vf-res').innerHTML = `
            <div class="v35-card" style="text-align:center;">
              <span class="v35-badge ${ok ? 'ok' : 'err'}" style="font-size:0.84rem;padding:6px 14px;">
                ${ok ? L('সঠিক ও আসল রিসিট (Verified)', 'Authentic & Verified Receipt') : L('কোড মেলেনি! তথ্য বা কোড ভুল', 'Invalid Code or Tampered Details')}
              </span>
            </div>
          `;
        };
      };

      const showMessPortal = () => {
        setAct(t3);
        body.innerHTML = `
          <div class="v35-card">
            <div style="font-weight:700;font-size:0.88rem;margin-bottom:6px;">${L('মেস মেম্বার Read-Only ওয়েব পোর্টাল', 'Mess Member Read-Only Web Portal')}</div>
            <div style="font-size:0.79rem;color:var(--text-muted);line-height:1.5;margin-bottom:10px;">
              ${L('মেসের সব সদস্যের মিল, জমা টাকা, মিল রেট ও বাজারের তালিকা দিয়ে একটি সিঙ্গেল HTML ওয়েব পেজ তৈরি হবে। WhatsApp বা Telegram-এ পাঠালেই সদস্যরা অ্যাপ ছাড়াই Chrome-এ পরিষ্কারভাবে সব হিসাব দেখতে পারবে!', 'Generates a self-contained HTML web dashboard of your Mess meal rate, member balances & bazar log — share via WhatsApp/Telegram so members can view cleanly in any browser without installing the app!')}
            </div>
            <button type="button" class="btn btn-primary btn-block" id="v35-export-mess-portal">${L('মেস ওয়েব পোর্টাল HTML তৈরি করুন', 'Export Mess Portal (.html)')}</button>
          </div>
        `;
        document.getElementById('v35-export-mess-portal').onclick = () => exportMessReadOnlyPortal();
      };

      t1.onclick = showIssue;
      t2.onclick = showVerify;
      t3.onclick = showMessPortal;
      showIssue();
    }, 30);
  }

  async function exportMessReadOnlyPortal() {
    try {
      const ym = curMonthKey();
      let messTitle = L('আমার মেস', 'My Mess');
      let mealRate = 0;
      let totalMeals = 0;
      let totalBazar = 0;
      let totalFixed = 0;
      let totalDeposits = 0;
      let cashInHand = 0;
      let memberRows = [];
      let bazarRows = [];

      if (App.Mess && typeof App.Mess.load === 'function' && typeof App.Mess.calculateMonth === 'function') {
        await App.Mess.load();
        const stObj = typeof App.Mess._getState === 'function' ? App.Mess._getState() : null;
        if (stObj && stObj.config && stObj.config.messName) messTitle = stObj.config.messName;
        const calc = App.Mess.calculateMonth(ym);
        mealRate = Number(calc.mealRate || 0);
        totalMeals = Number(calc.totalMeals || 0);
        totalBazar = Number(calc.totalAllBazar || calc.totalBazar || 0);
        totalFixed = Number(calc.totalFixedBills || 0) + Number(calc.totalSeatRent || 0);
        totalDeposits = Number(calc.totalDeposits || 0);
        cashInHand = Number(calc.cashInHand || 0);
        memberRows = (calc.memberStats || []).map((st) => ({
          name: st.member ? st.member.name : '—',
          meals: Number(st.meals || 0),
          deposit: Number(st.deposit || 0),
          mealCost: Number(st.mealCost || 0),
          extras: Number(st.fixedShare || 0) + Number(st.extraOther || 0),
          totalBill: Number(st.totalBill || 0),
          balance: Number(st.balance || 0),
          settled: Boolean(st.settled)
        }));
        bazarRows = (calc.monthBazar || []).slice(0, 60).map((b) => ({
          date: b.date || '',
          buyer: b.buyerName || '—',
          items: b.items || b.note || b.expenseType || 'Bazar',
          amount: Number(b.amount || b.total || 0)
        }));
      } else {
        const [members, meals, deposits, bazar, fixedBills] = await Promise.all([
          DB().getAll('messMembers'), DB().getAll('messMeals'), DB().getAll('messDeposits'),
          DB().getAll('messBazar'), DB().getAll('messFixedBills')
        ]);
        const actMembers = (members || []).filter((m) => m.active !== false);
        const mMeals = (meals || []).filter((x) => (x.monthKey || String(x.date || '').slice(0, 7)) === ym);
        const mDep = (deposits || []).filter((x) => (x.monthKey || String(x.date || '').slice(0, 7)) === ym);
        const mBaz = (bazar || []).filter((x) => (x.monthKey || String(x.date || '').slice(0, 7)) === ym);
        const mFix = (fixedBills || []).filter((x) => (x.monthKey || String(x.date || '').slice(0, 7)) === ym);
        totalMeals = mMeals.reduce((s, r) => s + Number(r.breakfast || 0) + Number(r.lunch || 0) + Number(r.dinner || 0) + Number(r.guest || 0), 0);
        totalBazar = mBaz.reduce((s, b) => s + Number(b.amount || b.total || 0), 0);
        totalFixed = mFix.reduce((s, f) => s + Number(f.amount || 0), 0);
        totalDeposits = mDep.reduce((s, d) => s + Number(d.amount || 0), 0);
        mealRate = totalMeals > 0 ? (totalBazar / totalMeals) : 0;
        cashInHand = totalDeposits - totalBazar - totalFixed;
        const fixHead = actMembers.length > 0 ? (totalFixed / actMembers.length) : 0;
        memberRows = actMembers.map((mem) => {
          const ml = mMeals.filter((x) => x.memberId === mem.id).reduce((s, r) => s + Number(r.breakfast || 0) + Number(r.lunch || 0) + Number(r.dinner || 0) + Number(r.guest || 0), 0);
          const dp = mDep.filter((x) => x.memberId === mem.id).reduce((s, d) => s + Number(d.amount || 0), 0);
          const mc = ml * mealRate;
          const tb = mc + fixHead + Number(mem.seatRent || 0);
          return { name: mem.name, meals: ml, deposit: dp, mealCost: mc, extras: fixHead + Number(mem.seatRent || 0), totalBill: tb, balance: dp - tb, settled: false };
        });
        bazarRows = mBaz.slice(0, 60).map((b) => ({ date: b.date || '', buyer: b.buyerName || '—', items: b.items || b.note || 'Bazar', amount: Number(b.amount || b.total || 0) }));
      }

      const memHtml = memberRows.map((r) =>
        `<tr><td><strong>${esc(r.name)}</strong>${r.settled ? ' <span class="tag">Settled</span>' : ''}</td><td>${r.meals.toFixed(1)}</td><td>${esc(fmtMoney(r.deposit))}</td><td>${esc(fmtMoney(r.mealCost))}</td><td>${esc(fmtMoney(r.extras))}</td><td>${esc(fmtMoney(r.totalBill))}</td><td style="font-weight:700;color:${r.balance >= 0 ? '#34d399' : '#f87171'}">${r.balance >= 0 ? '+' : ''}${esc(fmtMoney(r.balance))}</td></tr>`
      ).join('');

      const bazHtml = bazarRows.map((b) =>
        `<tr><td>${esc(b.date)}</td><td>${esc(b.buyer)}</td><td>${esc(String(b.items).slice(0, 60))}</td><td style="font-weight:600;">${esc(fmtMoney(b.amount))}</td></tr>`
      ).join('');

      const html = `<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${esc(messTitle)} — Ortho Lipi Portal (${esc(ym)})</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;background:#0b1120;color:#e2e8f0;margin:0;padding:16px;}
.wrap{max-width:860px;margin:0 auto;}.hero{background:linear-gradient(135deg,#065f46,#1d4ed8);padding:20px;border-radius:18px;margin-bottom:16px;}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-top:14px;}.kpi{background:rgba(255,255,255,0.14);padding:10px;border-radius:12px;text-align:center;}
.card{background:#151e30;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:15px;margin-bottom:14px;overflow-x:auto;}
table{width:100%;border-collapse:collapse;font-size:13.5px;}th,td{padding:9px 8px;border-bottom:1px solid rgba(255,255,255,0.08);text-align:left;white-space:nowrap;}th{color:#94a3b8;font-size:12px;}
.tag{background:rgba(52,211,153,0.2);color:#34d399;padding:2px 6px;border-radius:99px;font-size:11px;margin-left:4px;}</style></head>
<body><div class="wrap"><div class="hero"><h2 style="margin:0;">${esc(messTitle)} — ${esc(ym)}</h2>
<div style="opacity:.88;font-size:13px;margin-top:4px;">Read-Only Transparent Mess Portal · Updated ${esc(todayISO())}</div>
<div class="kpis">
<div class="kpi"><div style="font-size:11px;opacity:.85">Meal Rate</div><div style="font-size:19px;font-weight:800">${esc(fmtMoney(mealRate))}</div></div>
<div class="kpi"><div style="font-size:11px;opacity:.85">Total Meals</div><div style="font-size:19px;font-weight:800">${totalMeals.toFixed(1)}</div></div>
<div class="kpi"><div style="font-size:11px;opacity:.85">Total Bazar</div><div style="font-size:19px;font-weight:800">${esc(fmtMoney(totalBazar))}</div></div>
<div class="kpi"><div style="font-size:11px;opacity:.85">Deposits</div><div style="font-size:19px;font-weight:800">${esc(fmtMoney(totalDeposits))}</div></div>
<div class="kpi"><div style="font-size:11px;opacity:.85">Cash in Hand</div><div style="font-size:19px;font-weight:800">${esc(fmtMoney(cashInHand))}</div></div>
</div></div>
<div class="card"><h3 style="margin:0 0 10px;">Member Balance Sheet</h3><table><thead><tr><th>Member</th><th>Meals</th><th>Deposit</th><th>Meal Cost</th><th>Fixed/Extra</th><th>Total Bill</th><th>Balance</th></tr></thead>
<tbody>${memHtml || '<tr><td colspan="7">No mess members recorded for this month</td></tr>'}</tbody></table></div>
<div class="card"><h3 style="margin:0 0 10px;">Bazar & Expense Log (${bazarRows.length})</h3><table><thead><tr><th>Date</th><th>Buyer</th><th>Details</th><th>Amount</th></tr></thead>
<tbody>${bazHtml || '<tr><td colspan="4">No bazar entries recorded for this month</td></tr>'}</tbody></table></div>
<div style="text-align:center;font-size:12px;color:#64748b;margin-top:10px;">Generated by Ortho Lipi v3.5 Enterprise Flagship</div></div></body></html>`;

      const fname = `OrthoLipi-Mess-Portal-${ym}.html`;
      if (U().downloadFile) U().downloadFile(fname, html, 'text/html');
      else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
        a.download = fname;
        a.click();
      }
      safeToast(L('মেস ওয়েব পোর্টাল HTML ডাউনলোড হয়েছে!', 'Mess Web Portal HTML exported!'));
    } catch (_) {
      safeToast(L('মেস পোর্টাল তৈরি করা যায়নি', 'Could not export Mess Portal'));
    }
  }

  /* =========================================================
     10b. MULTI-CURRENCY CONVERTER & FOREIGN ASSET CALCULATOR
     ========================================================= */
  const DEFAULT_FX_RATES = { USD: 121.5, EUR: 131.0, GBP: 154.0, INR: 1.43, SAR: 32.4, AED: 33.1, MYR: 27.4, CAD: 87.5 };

  function loadFxRates() {
    try {
      const saved = JSON.parse(localStorage.getItem(FX_KEY) || 'null');
      if (saved && typeof saved === 'object') return Object.assign({}, DEFAULT_FX_RATES, saved);
    } catch (_) {}
    return Object.assign({}, DEFAULT_FX_RATES);
  }

  function openCurrencyModal() {
    let rates = loadFxRates();
    const codes = Object.keys(DEFAULT_FX_RATES);
    const wallets = (S() && typeof S().getAccountWallets === 'function') ? S().getAccountWallets() : [];

    U().openModal(
      L('মাল্টি-কারেন্সি ও রেমিট্যান্স কনভার্টার', 'Multi-Currency & FX Converter'),
      `
        <div class="v35-box no-translate">
          <div style="font-size:0.79rem;color:var(--text-muted);">
            ${L('ফ্রিল্যান্সিং আয়, রেমিট্যান্স বা বিদেশি কেনাকাটা মুহূর্তেই টাকায় (BDT) হিসাব করে ১ ক্লিকে লেনদেনে সেভ করুন। অফলাইনেও চলে!', 'Convert USD/EUR/GBP/INR/SAR/AED to BDT offline (or fetch live rates) & log directly to your ledger in 1 click.')}
          </div>
          <div class="v35-grid-2">
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('বিদেশি মুদ্রা', 'Currency')}</label>
              <select id="v35-fx-code" class="form-control">
                ${codes.map((c) => `<option value="${c}">${c} (1 = ৳${rates[c]})</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('পরিমাণ', 'Amount')}</label>
              <input type="number" step="any" id="v35-fx-amt" class="form-control" value="100" />
            </div>
          </div>
          <div class="v35-grid-2">
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('রেট (১ ইউনিট = ৳)', 'Rate (1 Unit = BDT)')}</label>
              <input type="number" step="any" id="v35-fx-rate" class="form-control" value="${rates.USD}" />
            </div>
            <div style="display:flex;align-items:flex-end;">
              <button type="button" class="btn btn-secondary btn-block" id="v35-fx-live">${L('লাইভ রেট আনুন', 'Fetch Live Rates')}</button>
            </div>
          </div>
          <div class="v35-card" style="text-align:center;">
            <div style="font-size:0.75rem;color:var(--text-muted);">${L('বাংলাদেশি টাকায় মোট', 'Converted Total (BDT)')}</div>
            <div id="v35-fx-bdt" style="font-size:1.5rem;font-weight:800;color:var(--income);margin:4px 0;"></div>
          </div>
          <div class="v35-grid-2">
            <select id="v35-fx-wal" class="form-control">
              ${wallets.map((w) => `<option value="${esc(w.id)}">${esc(trLabel(w.name))}</option>`).join('')}
            </select>
            <input type="text" id="v35-fx-note" class="form-control" placeholder="${L('নোট (যেমন: ফ্রিল্যান্সিং)', 'Note (e.g. Freelance)')}" />
          </div>
          <div class="v35-grid-2">
            <button type="button" class="btn btn-primary" id="v35-fx-save-inc">+ ${L('আয় হিসেবে সেভ', 'Save Income')}</button>
            <button type="button" class="btn btn-secondary" id="v35-fx-save-exp">- ${L('ব্যয় হিসেবে সেভ', 'Save Expense')}</button>
          </div>
        </div>
      `
    );

    setTimeout(() => {
      const codeEl = document.getElementById('v35-fx-code');
      const amtEl = document.getElementById('v35-fx-amt');
      const rateEl = document.getElementById('v35-fx-rate');
      const outEl = document.getElementById('v35-fx-bdt');
      if (!codeEl || !amtEl || !rateEl) return;

      const calc = () => {
        const a = Math.max(0, Number(amtEl.value || 0));
        const r = Math.max(0, Number(rateEl.value || 0));
        const bdt = Math.round(a * r * 100) / 100;
        outEl.textContent = fmtMoney(bdt);
        return bdt;
      };

      codeEl.onchange = () => {
        rateEl.value = String(rates[codeEl.value] || 1);
        calc();
      };
      amtEl.oninput = calc;
      rateEl.oninput = () => {
        const v = Number(rateEl.value || 0);
        if (v > 0) {
          rates[codeEl.value] = v;
          try { localStorage.setItem(FX_KEY, JSON.stringify(rates)); } catch (_) {}
        }
        calc();
      };
      calc();

      document.getElementById('v35-fx-live').onclick = async () => {
        if (!navigator.onLine) { safeToast(L('লাইভ রেট আনতে ইন্টারনেট চালু করুন', 'Connect to internet for live rates')); return; }
        try {
          const resp = await fetch('https://open.er-api.com/v6/latest/BDT');
          const json = await resp.json();
          if (json && json.rates) {
            codes.forEach((c) => {
              if (json.rates[c] && json.rates[c] > 0) rates[c] = Math.round((1 / json.rates[c]) * 100) / 100;
            });
            try { localStorage.setItem(FX_KEY, JSON.stringify(rates)); } catch (_) {}
            rateEl.value = String(rates[codeEl.value]);
            calc();
            safeToast(L('সর্বশেষ লাইভ এক্সচেঞ্জ রেট আপডেট হয়েছে!', 'Live FX rates updated!'));
          }
        } catch (_) {
          safeToast(L('লাইভ রেট পাওয়া যায়নি—ম্যানুয়াল রেট ব্যবহার করুন', 'Could not fetch live rates — using offline rates'));
        }
      };

      const saveFx = async (type) => {
        const bdt = calc();
        if (bdt <= 0) { safeToast(L('সঠিক পরিমাণ লিখুন', 'Enter valid amount')); return; }
        const code = codeEl.value;
        const origAmt = Number(amtEl.value || 0);
        const note = (document.getElementById('v35-fx-note').value || '').trim();
        const walId = document.getElementById('v35-fx-wal').value;
        const nowIso = new Date().toISOString();
        await App.Core.saveTransaction({
          id: U().uid('tx'),
          accountId: S().activeAccountId,
          type,
          amount: bdt,
          categoryId: matchCategoryId(note || (type === 'income' ? 'business' : 'shopping'), type),
          walletId: walId,
          toWalletId: '',
          date: todayISO(),
          note: `${note || L('কারেন্সি কনভার্সন', 'FX Conversion')} (${origAmt} ${code} @ ৳${rateEl.value})`,
          tags: ['fx', code.toLowerCase()],
          createdAt: nowIso,
          updatedAt: nowIso
        });
        safeHaptic(14);
        U().closeModal();
        if (App.UI) App.UI.refreshAll();
        safeToast(L('কনভার্টেড হিসাব সফলভাবে সেভ হয়েছে!', 'Converted entry saved to ledger!'));
      };
      document.getElementById('v35-fx-save-inc').onclick = () => saveFx('income');
      document.getElementById('v35-fx-save-exp').onclick = () => saveFx('expense');
    }, 30);
  }

  /* =========================================================
     10c. DOUBLE-ENTRY SMART MFS CASH-OUT (Transfer + Linked Fee)
     ========================================================= */
  function openMfsCashOutModal() {
    const wallets = (S() && typeof S().getAccountWallets === 'function') ? S().getAccountWallets() : [];
    if (wallets.length < 2) {
      safeToast(L('ক্যাশ-আউট ট্রান্সফারের জন্য কমপক্ষে ২টি ওয়ালেট প্রয়োজন', 'At least 2 wallets are required for Cash-Out transfer'));
      return;
    }
    const defFrom = matchWalletId('bkash');
    const defTo = matchWalletId('cash') !== defFrom ? matchWalletId('cash') : (wallets.find((w) => w.id !== defFrom) || wallets[0]).id;
    const presets = [
      { id: 'bkash_app', lbl: 'bKash App (1.85%)', rate: 1.85 },
      { id: 'bkash_priyo', lbl: 'bKash Priyo (1.49%)', rate: 1.49 },
      { id: 'nagad_app', lbl: 'Nagad App (1.15%)', rate: 1.15 },
      { id: 'nagad_ussd', lbl: 'Nagad USSD (1.50%)', rate: 1.50 },
      { id: 'rocket', lbl: 'Rocket (1.67%)', rate: 1.67 },
      { id: 'upay', lbl: 'Upay (1.40%)', rate: 1.40 },
      { id: 'custom', lbl: L('কাস্টম রেট / ০%', 'Custom / 0%'), rate: 0 }
    ];

    U().openModal(
      L('ডাবল-এন্ট্রি MFS ক্যাশ-আউট', 'Double-Entry MFS Cash-Out'),
      `
        <div class="v35-box no-translate">
          <div style="font-size:0.79rem;color:var(--text-muted);line-height:1.45;">
            ${L('বিকাশ/নগদ/রকেট থেকে ক্যাশ তুললে ১ ট্যাপেই ওয়ালেট ট্রান্সফার + চার্জ খরচ আলাদা লিংকড এন্ট্রি হিসেবে শতভাগ নির্ভুলভাবে মিলে যাবে।', 'Withdraw from bKash/Nagad/Rocket to Cash in 1 tap — logs both the Wallet Transfer and the linked Fee Expense accurately.')}
          </div>
          <div class="v35-grid-2">
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('কোন ওয়ালেট থেকে', 'From Wallet')}</label>
              <select id="v35-co-from" class="form-control">
                ${wallets.map((w) => `<option value="${esc(w.id)}" ${w.id === defFrom ? 'selected' : ''}>${esc(trLabel(w.name))}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('কোন ওয়ালেটে (ক্যাশ)', 'To Wallet (Cash)')}</label>
              <select id="v35-co-to" class="form-control">
                ${wallets.map((w) => `<option value="${esc(w.id)}" ${w.id === defTo ? 'selected' : ''}>${esc(trLabel(w.name))}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="v35-grid-2">
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('ক্যাশ-আউট পরিমাণ', 'Cash-Out Amount')}</label>
              <input type="number" step="any" min="1" id="v35-co-amt" class="form-control" value="1000" />
            </div>
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('চার্জ রেট প্রিসেট', 'Fee Rate Preset')}</label>
              <select id="v35-co-preset" class="form-control">
                ${presets.map((p) => `<option value="${p.rate}">${esc(p.lbl)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="v35-grid-2">
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('চার্জ / ফি (৳)', 'Calculated Fee')}</label>
              <input type="number" step="any" min="0" id="v35-co-fee" class="form-control" value="18.5" />
            </div>
            <div>
              <label class="form-label" style="font-size:0.74rem;">${L('তারিখ', 'Date')}</label>
              <input type="date" id="v35-co-date" class="form-control" value="${todayISO()}" />
            </div>
          </div>
          <div class="v35-card" id="v35-co-sum" style="font-size:0.8rem;line-height:1.55;"></div>
          <button type="button" class="btn btn-primary btn-block" id="v35-co-save">${L('১ ক্লিকে ট্রান্সফার ও ফি সেভ করুন', 'Save Transfer + Fee in 1 Click')}</button>
        </div>
      `
    );

    setTimeout(() => {
      const fromEl = document.getElementById('v35-co-from');
      const toEl = document.getElementById('v35-co-to');
      const amtEl = document.getElementById('v35-co-amt');
      const preEl = document.getElementById('v35-co-preset');
      const feeEl = document.getElementById('v35-co-fee');
      const sumEl = document.getElementById('v35-co-sum');
      const saveBtn = document.getElementById('v35-co-save');
      if (!fromEl || !toEl || !amtEl || !preEl || !feeEl || !sumEl || !saveBtn) return;

      const recalcFee = () => {
        const a = Math.max(0, Number(amtEl.value || 0));
        const r = Math.max(0, Number(preEl.value || 0));
        feeEl.value = String(Math.round((a * r / 100) * 100) / 100);
        updateSummary();
      };
      const updateSummary = () => {
        const a = Math.max(0, Number(amtEl.value || 0));
        const f = Math.max(0, Number(feeEl.value || 0));
        const fName = trLabel((wallets.find((w) => w.id === fromEl.value) || {}).name || '');
        const tName = trLabel((wallets.find((w) => w.id === toEl.value) || {}).name || '');
        sumEl.innerHTML = `
          <div>• <strong>${esc(fName)}</strong> ${L('থেকে মোট কাটবে:', 'total debit:')} <strong style="color:var(--expense);">-${esc(fmtMoney(a + f))}</strong></div>
          <div>• <strong>${esc(tName)}</strong> ${L('ওয়ালেটে জমা হবে:', 'wallet credit:')} <strong style="color:var(--income);">+${esc(fmtMoney(a))}</strong></div>
          <div>• ${L('ক্যাশ-আউট চার্জ (ব্যয়):', 'Cash-Out Fee (Expense):')} <strong>${esc(fmtMoney(f))}</strong></div>
        `;
      };

      amtEl.oninput = recalcFee;
      preEl.onchange = recalcFee;
      feeEl.oninput = updateSummary;
      fromEl.onchange = updateSummary;
      toEl.onchange = updateSummary;
      recalcFee();

      saveBtn.onclick = async () => {
        const a = Number(amtEl.value || 0);
        const f = Math.max(0, Number(feeEl.value || 0));
        const fromId = fromEl.value;
        const toId = toEl.value;
        const dt = (document.getElementById('v35-co-date') && document.getElementById('v35-co-date').value) || todayISO();
        if (a <= 0) { safeToast(L('সঠিক পরিমাণ লিখুন', 'Enter valid amount')); return; }
        if (fromId === toId) { safeToast(L('একই ওয়ালেটে ক্যাশ-আউট করা যাবে না', 'From and To wallets must be different')); return; }

        const fName = trLabel((wallets.find((w) => w.id === fromId) || {}).name || 'MFS');
        const tName = trLabel((wallets.find((w) => w.id === toId) || {}).name || 'Cash');
        const nowIso = new Date().toISOString();
        const trTx = {
          id: U().uid('tx'),
          accountId: S().activeAccountId,
          type: 'transfer',
          amount: a,
          categoryId: '',
          walletId: fromId,
          toWalletId: toId,
          date: dt,
          note: `${fName} → ${tName} (${L('ক্যাশ-আউট', 'Cash-Out')})`,
          tags: ['cashout', 'double_entry'],
          createdAt: nowIso,
          updatedAt: nowIso
        };
        await App.Core.saveTransaction(trTx);
        if (f > 0) {
          await App.Core.saveTransaction({
            id: U().uid('tx'),
            accountId: S().activeAccountId,
            type: 'expense',
            amount: f,
            categoryId: matchCategoryId('other', 'expense'),
            walletId: fromId,
            toWalletId: '',
            date: dt,
            note: `${fName} ${L('ক্যাশ-আউট চার্জ', 'Cash-Out Fee')}`,
            tags: ['cashout_fee', 'double_entry'],
            linkedTxId: trTx.id,
            createdAt: new Date(Date.now() + 10).toISOString(),
            updatedAt: nowIso
          });
        }
        safeHaptic(16);
        U().closeModal();
        if (App.UI) App.UI.refreshAll();
        safeToast(L('ডাবল-এন্ট্রি ক্যাশ-আউট ও চার্জ সেভ হয়েছে!', 'Double-entry Cash-Out & fee saved!'));
      };
    }, 30);
  }

  /* =========================================================
     11. PILLAR 2: TRUE PC DESKTOP FIXED LEFT SIDEBAR & SHORTCUTS
     ========================================================= */
  function ensureDesktopSidebar() {
    let sb = document.getElementById('v35-desktop-sidebar');
    if (!sb) {
      sb = document.createElement('aside');
      sb.id = 'v35-desktop-sidebar';
      sb.className = 'no-translate';
      document.body.insertBefore(sb, document.body.firstChild);
    }
    const activeTab = (S() && S().activeTab) || document.documentElement.getAttribute('data-active-tab') || 'home';
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const ver = window.APP_VERSION || '3.6.3';

    const items = [
      { id: 'home', ico: 'home', lbl: L('হোম', 'Home'), k: '1' },
      { id: 'transactions', ico: 'list', lbl: L('হিসাব', 'Records'), k: '2' },
      { id: 'reports', ico: 'chart', lbl: L('রিপোর্ট', 'Reports'), k: '3' },
      { id: 'tools', ico: 'grid', lbl: L('টুলস', 'Tools'), k: '4' },
      { id: 'more', ico: 'settings', lbl: L('সেটিংস', 'Settings'), k: '5' }
    ];

    sb.innerHTML = `
      <div class="v35-sb-brand">
        <span class="v35-sb-logo">${esc(getCurSym())}</span>
        <div>
          <div class="v35-sb-title">${L('অর্থলিপি', 'Ortho Lipi')}</div>
          <div class="v35-sb-ver">Desktop Pro v${esc(ver)}</div>
        </div>
      </div>

      <button type="button" class="v35-sb-cta" id="v35-sb-new">
        ${svg('plus')}
        <span>${L('নতুন হিসাব (N)', 'New Entry (N)')}</span>
      </button>

      <div class="v35-sb-quick-row">
        <button type="button" class="v35-sb-mini" id="v35-sb-nlp">${svg('zap')}<span>${L('১-লাইন', '1-Line')}</span></button>
        <button type="button" class="v35-sb-mini" id="v35-sb-sms">${svg('sms')}<span>SMS</span></button>
      </div>

      <nav class="v35-sb-nav" aria-label="Desktop Navigation">
        ${items.map((it) => `
          <button type="button" class="v35-sb-item ${activeTab === it.id ? 'active' : ''}" data-sb-tab="${it.id}">
            ${svg(it.ico)}
            <span>${esc(it.lbl)}</span>
            <span class="v35-sb-kbd">${it.k}</span>
          </button>
        `).join('')}
      </nav>

      <div class="v35-sb-foot">
        <button type="button" class="v35-sb-sync-btn" id="v35-sb-sync">
          <span class="v35-sb-dot ${App.CloudAuth && App.CloudAuth.isSignedIn && App.CloudAuth.isSignedIn() ? 'on' : ''}"></span>
          <span style="flex:1;text-align:left;">${App.CloudAuth && App.CloudAuth.isSignedIn && App.CloudAuth.isSignedIn() ? L('ক্লাউড সিঙ্ক করুন', 'Cloud Sync Now') : L('ক্লাউড লগইন', 'Cloud Sign In')}</span>
          <span class="v35-sb-kbd">Ctrl+K</span>
        </button>
        <div class="v35-sb-quick-row">
          <button type="button" class="v35-sb-mini" id="v35-sb-theme">${svg(isDark ? 'sun' : 'moon')}<span>${isDark ? L('লাইট', 'Light') : L('ডার্ক', 'Dark')}</span></button>
          <button type="button" class="v35-sb-mini" id="v35-sb-compact">${L('মোবাইল ভিউ', 'Compact')}</button>
        </div>
        <div class="v35-sb-hints">
          <strong>${L('শর্টকাট:', 'Shortcuts:')}</strong> N ${L('নতুন', 'New')} · / ${L('সার্চ', 'Search')} · Q ${L('১-লাইন', 'Quick')} · M SMS · T ${L('থিম', 'Theme')}
        </div>
      </div>
    `;

    document.getElementById('v35-sb-new').onclick = () => { if (App.UI) App.UI.openTransactionModal(); };
    document.getElementById('v35-sb-nlp').onclick = () => openQuickLineModal();
    document.getElementById('v35-sb-sms').onclick = () => openSmsParserModal();
    document.getElementById('v35-sb-theme').onclick = async () => {
      const curD = document.documentElement.getAttribute('data-theme') === 'dark';
      if (App.Design && typeof App.Design.setThemeMode === 'function') await App.Design.setThemeMode(curD ? 'light' : 'dark');
      ensureDesktopSidebar();
    };
    const sbSyncBtn = document.getElementById('v35-sb-sync');
    if (sbSyncBtn) {
      sbSyncBtn.onclick = () => {
        if (App.CloudAuth && App.CloudAuth.isSignedIn && App.CloudAuth.isSignedIn()) {
          if (App.CloudSync && typeof App.CloudSync.syncNow === 'function') App.CloudSync.syncNow({ manual: true });
          else App.CloudAuth.openAuthModal('account');
        } else if (App.CloudAuth && typeof App.CloudAuth.openAuthModal === 'function') {
          App.CloudAuth.openAuthModal('signin');
        }
      };
    }
    document.getElementById('v35-sb-compact').onclick = () => {
      try { localStorage.setItem(WIDE_KEY, '0'); } catch (_) {}
      document.body.classList.remove('v30-web-wide');
      safeToast(L('মোবাইল কমপ্যাক্ট ভিউ চালু হয়েছে', 'Compact view restored'));
    };
    sb.querySelectorAll('[data-sb-tab]').forEach((btn) => {
      btn.onclick = () => {
        window.__v304ExplicitTabTapAt = Date.now();
        if (App.UI && typeof App.UI.switchTab === 'function') App.UI.switchTab(btn.getAttribute('data-sb-tab'));
        ensureDesktopSidebar();
      };
    });
  }

  function installDesktopSingleKeyShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const pin = document.getElementById('pin-lock-screen');
      if (pin && !pin.classList.contains('hidden')) return;
      const modalOv = document.getElementById('modal-overlay');
      if (modalOv && !modalOv.classList.contains('hidden')) return;
      const cmdOv = document.getElementById('v30-cmd-overlay');
      if (cmdOv && !cmdOv.classList.contains('hidden')) return;
      const confOv = document.getElementById('confirm-overlay');
      if (confOv && !confOv.classList.contains('hidden')) return;
      const subOv = document.getElementById('v30-subpage-overlay');
      if (subOv && subOv.classList.contains('open')) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;

      const k = String(e.key || '').toLowerCase();
      if (k === 'n') {
        e.preventDefault();
        if (App.UI) App.UI.openTransactionModal();
      } else if (k === '/') {
        e.preventDefault();
        const searchInp = document.getElementById('v303-home-search');
        if (searchInp && S().activeTab === 'home') searchInp.focus();
        else if (App.Power && typeof App.Power.openCommandPalette === 'function') App.Power.openCommandPalette();
      } else if (k === 't') {
        e.preventDefault();
        const curD = document.documentElement.getAttribute('data-theme') === 'dark';
        if (App.Design && typeof App.Design.setThemeMode === 'function') App.Design.setThemeMode(curD ? 'light' : 'dark');
        setTimeout(ensureDesktopSidebar, 60);
      } else if (k === 'm') {
        e.preventDefault();
        openSmsParserModal();
      } else if (k === 'q') {
        e.preventDefault();
        openQuickLineModal();
      } else if (['1', '2', '3', '4', '5'].includes(k)) {
        const tabs = ['home', 'transactions', 'reports', 'tools', 'more'];
        window.__v304ExplicitTabTapAt = Date.now();
        if (App.UI) App.UI.switchTab(tabs[Number(k) - 1]);
        setTimeout(ensureDesktopSidebar, 30);
      }
    });
  }

  /* =========================================================
     12. HOME FORECAST STRIP + TOOLS SECTION + ANDROID WIDGET SYNC
     ========================================================= */
  function renderHomeForecastStrip() {
    const calm = document.getElementById('v303-calm-home');
    if (!calm) return;
    const ledSec = document.getElementById('v308-ledger-section');
    const searchWrap = ledSec ? ledSec.querySelector('.v303-search-wrap') : null;

    let slot = document.getElementById('v35-home-forecast-slot');
    if (!slot) {
      slot = document.createElement('div');
      slot.id = 'v35-home-forecast-slot';
    }
    /* Always mount cleanly INSIDE #v308-ledger-section right ABOVE .v303-search-wrap */
    if (ledSec && searchWrap) {
      if (slot.parentNode !== ledSec || slot.nextElementSibling !== searchWrap) {
        ledSec.insertBefore(slot, searchWrap);
      }
    } else if (ledSec) {
      if (slot.parentNode !== ledSec) ledSec.insertBefore(slot, ledSec.firstChild);
    } else if (slot.parentNode !== calm) {
      calm.appendChild(slot);
    }

    const cleanHomeOn = document.documentElement.getAttribute('data-home-clean') === 'true';
    const widgetOn = (App.Design && typeof App.Design.isHomeWidgetEnabled === 'function')
      ? App.Design.isHomeWidgetEnabled('forecast')
      : true;
    if (cleanHomeOn || !widgetOn) {
      slot.style.display = 'none';
      slot.innerHTML = '';
      if (typeof window.__olSyncPinnedHomeOffsets === 'function') requestAnimationFrame(() => window.__olSyncPinnedHomeOffsets());
      return;
    }
    slot.style.display = '';

    const a = getCachedAnalytics();
    const isPriv = Boolean(S() && S().settings && S().settings.privacyMode);
    const tone = a.anomalies.length ? 'warn' : (a.projectedNet >= 0 ? 'ok' : 'err');
    const title = isPriv
      ? L('স্মার্ট বাজেট ফোরকাস্ট (প্রাইভেসি অন)', 'Smart Forecast (Private)')
      : (a.projectedNet >= 0
        ? L(`মাস শেষে সম্ভাব্য উদ্বৃত্ত: ${fmtMoney(a.projectedNet)}`, `Month-end forecast: +${fmtMoney(a.projectedNet)}`)
        : L(`সতর্কতা: মাস শেষে ঘাটতি ${fmtMoney(Math.abs(a.projectedNet))}`, `Alert: Projected deficit ${fmtMoney(Math.abs(a.projectedNet))}`));
    const sub = isPriv
      ? L('দ্রুত হিসাব বা SMS পার্স করতে বাটন চাপুন', 'Tap quick actions to log fast')
      : L(`দৈনিক সেফ লিমিট: ${fmtMoney(a.safeDaily)} · অ্যানোমালি: ${a.anomalies.length}টি`, `Safe daily: ${fmtMoney(a.safeDaily)} · Anomalies: ${a.anomalies.length}`);

    slot.innerHTML = `
      <div class="v35-forecast-bar">
        <div class="v35-forecast-left" id="v35-fc-open" role="button" tabindex="0">
          <span class="v35-fc-dot ${tone}">${svg('trend')}</span>
          <div class="v35-fc-copy">
            <div class="v35-fc-title">${esc(title)}</div>
            <div class="v35-fc-sub">${esc(sub)}</div>
          </div>
        </div>
        <div class="v35-fc-actions">
          <button type="button" class="v35-pill-btn" id="v35-fc-nlp" title="${L('১-লাইন এন্ট্রি', '1-Line Entry')}">${svg('zap')}<span>${L('১-লাইন', 'Quick')}</span></button>
          <button type="button" class="v35-pill-btn" id="v35-fc-sms" title="SMS Parser">${svg('sms')}<span>SMS</span></button>
        </div>
      </div>
    `;
    const fcOpen = document.getElementById('v35-fc-open');
    const fcNlp = document.getElementById('v35-fc-nlp');
    const fcSms = document.getElementById('v35-fc-sms');
    if (fcOpen) fcOpen.onclick = () => openAnalyticsProModal();
    if (fcNlp) fcNlp.onclick = () => openQuickLineModal();
    if (fcSms) fcSms.onclick = () => openSmsParserModal();
  }

  function injectFlagshipToolsSection() {
    const toolsView = document.getElementById('view-tools');
    if (!toolsView || document.getElementById('v35-flagship-tools-section')) return;

    const sec = document.createElement('div');
    sec.id = 'v35-flagship-tools-section';
    sec.className = 'no-translate';
    sec.style.marginTop = '16px';
    sec.innerHTML = `
      <div class="section-header" style="margin-top:0;">
        <span class="section-title">${L('এন্টারপ্রাইজ ও স্মার্ট প্রো টুলস (v3.5)', 'Enterprise & Smart Pro Suite (v3.5)')}</span>
      </div>
      <div class="tools-grid">
        <button type="button" class="tool-tile" onclick="App.V35.openSmsParser()">
          <div class="tool-tile-icon" style="background:rgba(225,29,72,0.14);color:#e11d48;">${svg('sms')}</div>
          <div class="tool-tile-title">${L('SMS পার্সার (bKash/Nagad)', 'SMS Parser (MFS/Bank)')}</div>
          <div class="tool-tile-sub">${L('মেসেজ পেস্টেই অটো এন্ট্রি ও ফি', '1-tap paste auto-entry & fee')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.V35.openQuickLine()">
          <div class="tool-tile-icon" style="background:rgba(37,99,235,0.14);color:#2563eb;">${svg('mic')}</div>
          <div class="tool-tile-title">${L('১-লাইন ও ভয়েস এন্ট্রি', '1-Line & Voice Entry')}</div>
          <div class="tool-tile-sub">${L('এক লাইনে লিখে বা বলে সেভ', 'Natural Bangla/English & voice')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.V35.openAnalyticsPro()">
          <div class="tool-tile-icon" style="background:rgba(16,185,129,0.14);color:#10b981;">${svg('radar')}</div>
          <div class="tool-tile-title">${L('ফোরকাস্ট ও What-If', 'Forecast & What-If Sim')}</div>
          <div class="tool-tile-sub">${L('অ্যানোমালি রাডার ও ক্যাশফ্লো', 'Z-score radar & projection')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.V35.openIncomeSorter()">
          <div class="tool-tile-icon" style="background:rgba(245,158,11,0.16);color:#d97706;">${svg('split')}</div>
          <div class="tool-tile-title">${L('আয় অটো-সর্টার', 'Income Auto-Sorter')}</div>
          <div class="tool-tile-sub">${L('শতাংশে ভাগ করে খামে জমা', 'Auto-split income by %')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.V35.openReceiptScanner()">
          <div class="tool-tile-icon" style="background:rgba(14,165,233,0.14);color:#0ea5e9;">${svg('scan')}</div>
          <div class="tool-tile-title">${L('রসিদ ডকুমেন্ট স্ক্যানার', 'Receipt Doc Scanner')}</div>
          <div class="tool-tile-sub">${L('ফিল্টার ও ~৫৫ KB কম্প্রেশন', 'Doc filter & auto-compress')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.V35.openE2eeVault()">
          <div class="tool-tile-icon" style="background:rgba(124,58,237,0.14);color:#7c3aed;">${svg('lock')}</div>
          <div class="tool-tile-title">${L('AES-256 E2EE ভল্ট', 'AES-256 E2EE Vault')}</div>
          <div class="tool-tile-sub">${L('জিরো-নলেজ ব্যাকআপ ও কী', 'Encrypted backup & recovery')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.V35.openAuditLog()">
          <div class="tool-tile-icon" style="background:rgba(13,148,136,0.14);color:#0d9488;">${svg('shield')}</div>
          <div class="tool-tile-title">${L('অডিট ট্রেইল (SHA-256)', 'Tamper-Evident Audit')}</div>
          <div class="tool-tile-sub">${L('মেস ও হিসাবের হ্যাশ-চেইন লগ', 'Cryptographic edit history')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.V35.openQrReceipt()">
          <div class="tool-tile-icon" style="background:rgba(22,163,74,0.14);color:#16a34a;">${svg('qr')}</div>
          <div class="tool-tile-title">${L('QR রিসিট ও মেস পোর্টাল', 'QR Receipt & Mess Portal')}</div>
          <div class="tool-tile-sub">${L('ভেরিফায়েড স্লিপ ও ওয়েব রিপোর্ট', 'Verified slip & member HTML')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.V35.openCsvImporter()">
          <div class="tool-tile-icon" style="background:rgba(99,102,241,0.14);color:#6366f1;">${svg('csv')}</div>
          <div class="tool-tile-title">${L('CSV / Excel ইমপোর্ট', 'CSV / Excel Import')}</div>
          <div class="tool-tile-sub">${L('পুরোনো শিট ১ ক্লিকে আনুন', 'Bulk import with preview')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.V35.openMfsCashOut()">
          <div class="tool-tile-icon" style="background:rgba(20,184,166,0.14);color:#14b8a6;">${svg('sliders')}</div>
          <div class="tool-tile-title">${L('ডাবল-এন্ট্রি ক্যাশ-আউট', 'MFS Cash-Out + Fee')}</div>
          <div class="tool-tile-sub">${L('ওয়ালেট ট্রান্সফার ও চার্জ একসাথে', '1-tap transfer & linked fee')}</div>
        </button>
      </div>
    `;
    toolsView.appendChild(sec);
  }

  /* Live Push to Native Android Home-Screen App Widget */
  function syncAndroidNativeWidget() {
    try {
      if (!window.OrthoWidget || typeof window.OrthoWidget.updateWidget !== 'function') return;
      const a = getCachedAnalytics();
      const wallets = (S() && typeof S().getAccountWallets === 'function') ? S().getAccountWallets() : [];
      const totalBal = wallets.reduce((s, w) => s + Number((S().getWalletBalance && S().getWalletBalance(w.id)) || 0), 0);
      const balStr = fmtMoney(totalBal, true);
      const expStr = fmtMoney(a.todayExp, true);
      const subStr = L(`আজকের ব্যয়: ${expStr}`, `Today: ${expStr}`);
      window.OrthoWidget.updateWidget(balStr, expStr, subStr);
    } catch (_) {}
  }

  /* Route Android Widget / Quick Settings Tile launch actions */
  function handleLaunchAction(action) {
    const a = String(action || '').toLowerCase();
    if (!a) return;
    const waitAndRun = (fn) => {
      const pin = document.getElementById('pin-lock-screen');
      if (pin && !pin.classList.contains('hidden')) {
        setTimeout(() => waitAndRun(fn), 450);
        return;
      }
      fn();
    };
    if (a === 'add_income' || a === 'add_expense' || a === 'quick_add') {
      waitAndRun(() => {
        if (App.UI && typeof App.UI.openTransactionModal === 'function') {
          App.UI.openTransactionModal();
          if (a === 'add_income' || a === 'add_expense') {
            setTimeout(() => {
              const seg = document.querySelector(`#tx-form .segment-btn[data-type="${a === 'add_income' ? 'income' : 'expense'}"]`);
              if (seg) seg.click();
            }, 90);
          }
        }
      });
    } else if (a === 'sms_parse') {
      waitAndRun(() => openSmsParserModal());
    }
  }
  window.__onNativeWidgetAction = handleLaunchAction;

  function handleNativeSharedText(rawText) {
    const txt = String(rawText || '').trim();
    if (!txt) return;
    const waitReady = (fn) => {
      const pin = document.getElementById('pin-lock-screen');
      if (pin && !pin.classList.contains('hidden')) {
        setTimeout(() => waitReady(fn), 450);
        return;
      }
      fn();
    };
    waitReady(() => {
      const looksLikeSms = /(bkash|nagad|rocket|upay|trxid|txnid|cash out|send money|received tk|balance|debited|credited|fee tk|বিকাশ|নগদ|রকেট)/i.test(txt) || txt.length > 55;
      if (looksLikeSms) {
        openSmsParserModal(txt);
      } else {
        openQuickLineModal(txt);
      }
    });
  }
  window.__onNativeSharedText = handleNativeSharedText;

  let liveSyncTimer = 0;
  function scheduleLiveUpdates() {
    if (liveSyncTimer) clearTimeout(liveSyncTimer);
    liveSyncTimer = setTimeout(() => {
      liveSyncTimer = 0;
      renderHomeForecastStrip();
      ensureDesktopSidebar();
      syncAndroidNativeWidget();
    }, 80);
  }

  /* =========================================================
     13. PUBLIC API & BOOTSTRAP
     ========================================================= */
  App.V35 = {
    openSmsParser: openSmsParserModal,
    openQuickLine: openQuickLineModal,
    openIncomeSorter: openIncomeSorterModal,
    openAnalyticsPro: openAnalyticsProModal,
    openReceiptScanner: openReceiptScannerModal,
    openE2eeVault: openE2eeVaultModal,
    openAuditLog: openAuditLogModal,
    openQrReceipt: openQrReceiptModal,
    openCsvImporter: openCsvImporterModal,
    openCurrency: openCurrencyModal,
    openMfsCashOut: openMfsCashOutModal,
    exportMessPortal: exportMessReadOnlyPortal,
    syncWidget: syncAndroidNativeWidget,
    refreshSidebar: ensureDesktopSidebar,
    refreshForecast: renderHomeForecastStrip
  };

  document.addEventListener('DOMContentLoaded', () => {
    installAuditHooks();
    installDesktopSingleKeyShortcuts();

    if (App.Tools && typeof App.Tools.renderTools === 'function') {
      const origRT = App.Tools.renderTools.bind(App.Tools);
      App.Tools.renderTools = function () {
        origRT();
        injectFlagshipToolsSection();
      };
    }

    if (App.UI && typeof App.UI.switchTab === 'function') {
      const origSw = App.UI.switchTab.bind(App.UI);
      App.UI.switchTab = function (tab) {
        const res = origSw(tab);
        setTimeout(() => {
          ensureDesktopSidebar();
          if (tab === 'home') renderHomeForecastStrip();
        }, 40);
        return res;
      };
    }

    if (App.UI && typeof App.UI.refreshAll === 'function') {
      const origRef = App.UI.refreshAll.bind(App.UI);
      App.UI.refreshAll = function () {
        const res = origRef();
        scheduleLiveUpdates();
        return res;
      };
    }

    if (App.I18n && typeof App.I18n.setLang === 'function') {
      const origLang = App.I18n.setLang.bind(App.I18n);
      App.I18n.setLang = async function (lang) {
        const res = await origLang(lang);
        scheduleLiveUpdates();
        return res;
      };
    }

    setTimeout(() => {
      ensureDesktopSidebar();
      renderHomeForecastStrip();
      syncAndroidNativeWidget();
      const hash = String(window.location.hash || '');
      if (hash.includes('action=add_income')) handleLaunchAction('add_income');
      else if (hash.includes('action=add_expense')) handleLaunchAction('add_expense');
      else if (hash.includes('action=quick_add')) handleLaunchAction('quick_add');
      if (window.__pendingSharedText) {
        const st = window.__pendingSharedText;
        window.__pendingSharedText = null;
        handleNativeSharedText(st);
      }
    }, 520);
  });
})();
