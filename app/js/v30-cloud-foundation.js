/* =========================================================
   Ortho Lipi — Accounts Center & Cloud Sync (Final LTS)
   • Email/Password & Google Sign-In + Provider Linking
   • Email Verification (Check & Resend with Cooldown)
   • Active Devices ("Where You're Logged In") + Remote Revoke
   • Offline-First Auto-Sync + Wi-Fi Only + Retry Backoff
   • Multi-Device Timestamp Merge + Tombstone Guard
   • Pending Changes Counter + Sync Activity Log
   • Google Drive 15 GB Backup (appDataFolder) + GZIP Chunked Sync
   • Backup Safety Net on Sign Out & Permanent Delete
   • Inline Field Validation, Eye Toggle & Strength Meter
   • Nested Accounts Center Hub (Clean Sub-Views)
   • Schema Migration (v30) & Remote Feature Flags
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;

  const FIREBASE_WEB_API_KEY = 'AIzaSyDKqCkkb5pDR22LmHHkDj8REcudci3F91w';
  const FIREBASE_PROJECT_ID = 'hisabpro-ee4ec';
  const FIREBASE_AUTH_DOMAIN = 'hisabpro-ee4ec.firebaseapp.com';
  const FIREBASE_DB_URL = 'https://hisabpro-ee4ec-default-rtdb.asia-southeast1.firebasedatabase.app';

  const CURRENT_SCHEMA_VERSION = 30;
  const CLOUD_CHUNK_SIZE = 1800 * 1024;
  const CLOUD_MAX_COMPRESSED_BYTES = 50 * 1024 * 1024;
  const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
  const DRIVE_BACKUP_NAME = 'ortholipi_full_backup_v3.json.gz';
  const DRIVE_META_KEY = 'ortholipi_v30_drive_meta';
  const DRIVE_TOKEN_KEY = 'ortholipi_v30_drive_tok';
  const SESSION_KEY = 'ortholipi_v30_auth_session';
  const SAVED_ACCOUNTS_KEY = 'ortholipi_v311_saved_accounts';
  const SYNC_META_KEY = 'ortholipi_v30_sync_meta';
  const SYNC_PREFS_KEY = 'ortholipi_v30_sync_prefs';
  const SYNC_LOG_KEY = 'ortholipi_v30_sync_log';
  const PENDING_QUEUE_KEY = 'ortholipi_v362_pending_queue';
  const TOMBSTONES_KEY = 'ortholipi_v30_tombstones';
  const FLAGS_CACHE_KEY = 'ortholipi_v30_feature_flags';
  const WEB_WIDE_KEY = 'ortholipi_v30_web_wide';
  const VERIFY_CD_KEY = 'ortholipi_v30_verify_cd';
  const ZERO_NET_KEY = 'ortholipi_zero_network_v29';

  const DEFAULT_FLAGS = {
    cloudSync: true,
    emailLogin: true,
    googleLogin: true,
    messModule: true,
    tuitionModule: true,
    voiceEntry: true,
    smsParser: true,
    communityHub: true,
    webCompanion: true
  };

  function isEn() {
    return Boolean(S() && S().settings && S().settings.appLang === 'en');
  }
  function L(bn, en) {
    return isEn() ? en : bn;
  }

  /* Uniform Lucide-Style SVG Icons (Zero Emojis) */
  const ICONS = {
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    cloudCheck: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="m9 15 2 2 4-4"/>',
    cloudOff: '<path d="m2 2 20 20"/><path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"/><path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"/>',
    cloudUpload: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/>',
    cloudAlert: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><line x1="12" y1="11" x2="12" y2="14"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    sync: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    merge: '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    phone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    wifi: '<path d="M5 13a10 10 0 0 1 14 0"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M2 8.82a15 15 0 0 1 20 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
    history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    chevRight: '<polyline points="9 18 15 12 9 6"/>',
    arrowLeft: '<path d="m15 18-6-6 6-6"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'
  };

  function svgIcon(name, cls = 'ui-svg') {
    const p = ICONS[name] || ICONS.cloud;
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }

  function googleColorSvg() {
    return `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#EA4335" d="M12 5.04c1.9 0 3.51.68 4.76 1.85l3.5-3.5C18.14 1.38 15.32 0 12 0 7.31 0 3.25 2.69 1.28 6.61l4.08 3.17C6.33 6.95 8.94 5.04 12 5.04z"/>
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.88 3.01c2.26-2.09 3.54-5.17 3.54-8.83z"/>
      <path fill="#FBBC05" d="M5.36 14.22a7.17 7.17 0 0 1 0-4.44L1.28 6.61A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4.08-3.17z"/>
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.95-2.9l-3.88-3.01c-1.08.72-2.45 1.15-4.07 1.15-3.06 0-5.67-1.91-6.64-4.62l-4.08 3.17C3.25 21.31 7.31 24 12 24z"/>
    </svg>`;
  }

  function driveColorSvg() {
    return `<svg width="20" height="20" viewBox="0 0 87.3 78" aria-hidden="true">
      <path fill="#0066DA" d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8H0c0 1.55.4 3.1 1.2 4.5z"/>
      <path fill="#00AC47" d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0-1.2 4.5h27.5z"/>
      <path fill="#EA4335" d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5H59.8l5.85 11.5z"/>
      <path fill="#00832D" d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2H34.4c-1.6 0-3.15.45-4.5 1.2z"/>
      <path fill="#2684FC" d="m59.8 53H27.5L13.75 76.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z"/>
      <path fill="#FFBA00" d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3L43.65 25 59.8 53h27.45c0-1.55-.4-3.1-1.2-4.5z"/>
    </svg>`;
  }

  function bytesToBase64(bytes) {
    let bin = '';
    const step = 0x4000;
    for (let i = 0; i < bytes.length; i += step) {
      const slice = bytes.subarray(i, Math.min(i + step, bytes.length));
      bin += String.fromCharCode.apply(null, slice);
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const out = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function computeIntegrityHash(str) {
    try {
      if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 24);
      }
    } catch (_) {}
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv_' + (h >>> 0).toString(16);
  }

  async function gzipCompressBytes(str) {
    const raw = new TextEncoder().encode(str);
    if (typeof CompressionStream === 'function') {
      try {
        const cs = new CompressionStream('gzip');
        const writer = cs.writable.getWriter();
        writer.write(raw);
        writer.close();
        const buf = await new Response(cs.readable).arrayBuffer();
        return { gzipped: true, bytes: new Uint8Array(buf), rawBytes: raw.length };
      } catch (_) {}
    }
    return { gzipped: false, bytes: raw, rawBytes: raw.length };
  }

  async function gunzipBytesToString(bytes, isGzipped) {
    if (isGzipped && typeof DecompressionStream === 'function') {
      const ds = new DecompressionStream('gzip');
      const writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      return await new Response(ds.readable).text();
    }
    return new TextDecoder().decode(bytes);
  }

  function safeAvatarUrl(url) {
    const s = String(url || '').trim();
    if (!s) return '';
    if (s.startsWith('data:image/') || s.startsWith('https://') || s.startsWith('http://')) return s;
    return '';
  }

  function isValidEmail(email) {
    const s = String(email || '').trim();
    const at = s.indexOf('@');
    const dot = s.lastIndexOf('.');
    return at > 0 && dot > at + 1 && dot < s.length - 1 && !s.includes(' ');
  }

  function isZeroNetwork() {
    return localStorage.getItem(ZERO_NET_KEY) === '1';
  }

  async function withExplicitNetwork(fn) {
    const prev = window.__olAllowNetworkOnce;
    window.__olAllowNetworkOnce = true;
    try {
      return await fn();
    } finally {
      window.__olAllowNetworkOnce = prev;
    }
  }

  function getDeviceId() {
    if (App.Analytics && typeof App.Analytics.getDeviceId === 'function') {
      return App.Analytics.getDeviceId();
    }
    let id = localStorage.getItem('hisabpro_device_id');
    if (!id) {
      id = 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
      localStorage.setItem('hisabpro_device_id', id);
    }
    return id;
  }

  function detectDeviceInfo() {
    const ua = navigator.userAgent || '';
    const isNative = Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
    if (isNative) {
      return { name: 'Android App', type: 'phone', platform: 'Android' };
    }
    let os = 'Web';
    let type = 'desktop';
    if (/Android/i.test(ua)) { os = 'Android'; type = 'phone'; }
    else if (/iPhone/i.test(ua)) { os = 'iPhone'; type = 'phone'; }
    else if (/iPad/i.test(ua)) { os = 'iPad'; type = 'phone'; }
    else if (/Windows/i.test(ua)) { os = 'Windows'; }
    else if (/Mac OS X/i.test(ua)) { os = 'macOS'; }
    else if (/Linux/i.test(ua)) { os = 'Linux'; }

    let browser = '';
    if (ua.includes('Edg/')) browser = 'Edge';
    else if (ua.includes('OPR/') || ua.includes('Opera')) browser = 'Opera';
    else if (ua.includes('Chrome/')) browser = 'Chrome';
    else if (ua.includes('Firefox/')) browser = 'Firefox';
    else if (ua.includes('Safari/')) browser = 'Safari';

    return {
      name: browser ? `${os} · ${browser}` : os,
      type,
      platform: os
    };
  }

  function byteLengthOf(str) {
    try {
      return new TextEncoder().encode(str).length;
    } catch (_) {
      return String(str || '').length;
    }
  }

  function formatBytes(bytes) {
    const b = Math.max(0, Number(bytes) || 0);
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(b < 10240 ? 1 : 0)} KB`;
    if (b < 1024 * 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(b < 10 * 1024 * 1024 ? 2 : 1)} MB`;
    return `${(b / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  }

  function mapFirebaseError(code) {
    const c = String(code || '').toUpperCase();
    if (c.includes('EMAIL_EXISTS')) return L('এই ইমেইলে আগে থেকেই অ্যাকাউন্ট আছে', 'An account already exists with this email');
    if (c.includes('INVALID_LOGIN_CREDENTIALS') || c.includes('INVALID_PASSWORD') || c.includes('EMAIL_NOT_FOUND')) {
      return L('ইমেইল অথবা পাসওয়ার্ড সঠিক হয়নি', 'Incorrect email or password');
    }
    if (c.includes('WEAK_PASSWORD')) return L('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে', 'Password must be at least 6 characters');
    if (c.includes('INVALID_EMAIL')) return L('সঠিক ইমেইল ঠিকানা লিখুন', 'Enter a valid email address');
    if (c.includes('TOO_MANY_ATTEMPTS')) return L('অনেকবার চেষ্টা হয়েছে—কিছুক্ষণ পর চেষ্টা করুন', 'Too many attempts. Try again shortly');
    if (c.includes('USER_DISABLED')) return L('এই অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে', 'This account is disabled');
    if (c.includes('CREDENTIAL_TOO_OLD')) return L('আবার লগইন করে চেষ্টা করুন', 'Please sign in again to continue');
    if (c.includes('CREDENTIAL_ALREADY_IN_USE') || c.includes('ACCOUNT_EXISTS_WITH_DIFFERENT_CREDENTIAL')) {
      return L('এই Google অ্যাকাউন্টটি অন্য একটি অ্যাকাউন্টে যুক্ত আছে', 'This Google account is already linked elsewhere');
    }
    if (c.includes('POPUP_CLOSED')) return L('লগইন পপআপ বন্ধ করা হয়েছে', 'Sign-in popup was closed');
    if (c.includes('DRIVE_SCOPE_MISSING')) return L('Google Drive অনুমতি পাওয়া যায়নি—আবার যুক্ত করে Drive অ্যাক্সেসে টিক দিন', 'Drive permission missing. Reconnect and allow Drive access');
    if (c.includes('DRIVE_QUOTA_FULL')) return L('Google Drive-এ জায়গা নেই', 'Google Drive storage is full');
    if (c.includes('DRIVE_RATE_LIMIT')) return L('Google Drive ব্যস্ত—কিছুক্ষণ পর চেষ্টা করুন', 'Drive rate limit reached. Try again shortly');
    if (c.includes('DRIVE_FORBIDDEN')) return L('Google Drive অনুরোধটি অনুমোদন করেনি (403)', 'Google Drive refused the request (403)');
    if (c.includes('DRIVE_LIST_FAILED') || c.includes('DRIVE_UPLOAD_FAILED') || c.includes('DRIVE_DOWNLOAD_FAILED')) return L('Google Drive সাড়া দেয়নি—আবার চেষ্টা করুন', 'Google Drive request failed. Try again');
    if (c.includes('AUTH_EXPIRED') || c.includes('TOKEN_EXPIRED') && !c.includes('DRIVE_')) return L('আবার লগইন করে চেষ্টা করুন', 'Please sign in again to continue');
    if (c.includes('PERMISSION_DENIED') || c.includes('401') || c.includes('403')) {
      return L('ডেটাবেস অ্যাক্সেস অনুমোদিত নয়', 'Database access denied');
    }
    if (c.includes('VAULT_TOO_LARGE')) return L('ডেটা অনেক বড়—Google Drive ব্যাকআপ ব্যবহার করুন', 'Backup too large — use Google Drive backup');
    if (c.includes('DRIVE_API_DISABLED')) return L('Google Cloud Console-এ Google Drive API চালু করুন', 'Enable Google Drive API in Google Cloud Console');
    if (c.includes('DRIVE_TOKEN_EXPIRED')) return L('Google Drive আবার যুক্ত করুন', 'Please reconnect Google Drive');
    if (c.includes('CHECKSUM_MISMATCH')) return L('ব্যাকআপ ফাইল অসম্পূর্ণ—আবার চেষ্টা করুন', 'Backup integrity check failed. Try again');
    if (c.includes('NETWORK') || c.includes('FAILED TO FETCH') || c.includes('ABORT')) {
      return L('ইন্টারনেট সংযোগ বিচ্ছিন্ন বা ধীর', 'Network unavailable or timed out');
    }
    return L('প্রক্রিয়াটি সম্পন্ন হয়নি, আবার চেষ্টা করুন', 'Something went wrong. Please try again');
  }

  function formatSyncTime(ts) {
    if (!ts) return L('এখনো হয়নি', 'Never');
    const diffSec = Math.max(0, Math.floor((Date.now() - Number(ts)) / 1000));
    if (diffSec < 45) return L('এইমাত্র', 'Just now');
    if (diffSec < 3600) {
      const mins = Math.floor(diffSec / 60);
      return isEn() ? `${mins}m ago` : `${U().toDigits(mins)} মি. আগে`;
    }
    const d = new Date(Number(ts));
    const now = new Date();
    const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    if (d.toDateString() === now.toDateString()) {
      return isEn() ? `Today, ${timeStr}` : `আজ, ${U().toDigits(timeStr)}`;
    }
    return isEn()
      ? `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${timeStr}`
      : `${U().formatDateBn(d.toISOString().slice(0, 10))}, ${U().toDigits(timeStr)}`;
  }

  /* =========================================================
     1. INLINE FORM HELPERS (Eye Toggle, Errors, Strength)
     ========================================================= */
  function passFieldHTML(id, placeholder, autocomplete, autofocus = false) {
    return `
      <div class="v30-pass-wrap">
        <input type="password" id="${id}" class="form-control" placeholder="${U().escapeHtml(placeholder)}"
          autocomplete="${autocomplete}" ${autofocus ? 'autofocus' : ''} />
        <button type="button" class="v30-eye-btn" data-toggle-pass="${id}" aria-label="${L('পাসওয়ার্ড দেখুন', 'Toggle password')}">
          ${svgIcon('eye', '')}
        </button>
      </div>
      <div class="v30-field-err" id="${id}-err"></div>
    `;
  }

  function bindPassToggles(root) {
    if (!root) return;
    root.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
      btn.onclick = () => {
        const inp = document.getElementById(btn.getAttribute('data-toggle-pass'));
        if (!inp) return;
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        btn.innerHTML = svgIcon(show ? 'eyeOff' : 'eye', '');
      };
    });
  }

  function setFieldError(id, msg) {
    const inp = document.getElementById(id);
    const err = document.getElementById(`${id}-err`);
    if (inp) {
      inp.classList.toggle('is-invalid', Boolean(msg));
      if (msg) {
        inp.classList.remove('v30-shake');
        void inp.offsetWidth;
        inp.classList.add('v30-shake');
      }
    }
    if (err) err.textContent = msg || '';
  }

  function clearFieldOnInput(ids) {
    ids.forEach((id) => {
      const inp = document.getElementById(id);
      if (inp) inp.addEventListener('input', () => setFieldError(id, ''));
    });
  }

  function calcPasswordScore(pw) {
    const s = String(pw || '');
    if (!s) return 0;
    let score = 0;
    if (s.length >= 6) score += 1;
    if (s.length >= 9 || /[0-9]/.test(s)) score += 1;
    if ((/[A-Z]/.test(s) && /[^A-Za-z0-9]/.test(s)) || s.length >= 12) score += 1;
    return Math.min(3, Math.max(1, score));
  }

  function bindStrengthMeter(inputId, meterId) {
    const inp = document.getElementById(inputId);
    const box = document.getElementById(meterId);
    if (!inp || !box) return;
    inp.addEventListener('input', () => {
      const val = inp.value || '';
      if (!val) { box.innerHTML = ''; return; }
      const sc = calcPasswordScore(val);
      const cls = sc === 1 ? 'is-weak' : (sc === 2 ? 'is-med' : 'is-strong');
      const lbl = sc === 1 ? L('দুর্বল', 'Weak') : (sc === 2 ? L('মাঝারি', 'Good') : L('শক্তিশালী', 'Strong'));
      box.innerHTML = `
        <div class="v30-strength">
          <div class="v30-str-bars">
            <span class="v30-str-bar ${sc >= 1 ? cls : ''}"></span>
            <span class="v30-str-bar ${sc >= 2 ? cls : ''}"></span>
            <span class="v30-str-bar ${sc >= 3 ? cls : ''}"></span>
          </div>
          <span class="v30-str-lbl">${lbl}</span>
        </div>
      `;
    });
  }

  /* =========================================================
     2. SCHEMA MIGRATION ENGINE (App.Schema)
     ========================================================= */
  let isInternalDbWrite = false;

  async function runSchemaMigrations() {
    if (!DB() || !S()) return;
    const currentVer = Number((S().settings && S().settings.schemaVersion) || 0);
    if (currentVer >= CURRENT_SCHEMA_VERSION) return;

    const nowMs = Date.now();
    isInternalDbWrite = true;
    try {
      for (const storeName of DB().STORES) {
        if (storeName === 'settings') continue;
        const rows = await DB().getAll(storeName);
        for (const item of rows) {
          if (!item || typeof item !== 'object') continue;
          if (!item._updatedAt) {
            const fallbackTs = item.updatedAt ? Date.parse(item.updatedAt)
              : (item.createdAt ? Date.parse(item.createdAt) : nowMs);
            item._updatedAt = Number.isFinite(fallbackTs) ? fallbackTs : nowMs;
            await DB().put(storeName, item);
          }
        }
      }
      await S().saveSetting('schemaVersion', CURRENT_SCHEMA_VERSION);
      await S().saveSetting('schemaMigratedAt', new Date().toISOString());
    } catch (_) {
    } finally {
      isInternalDbWrite = false;
    }
  }

  App.Schema = {
    version: CURRENT_SCHEMA_VERSION,
    runMigrations: runSchemaMigrations
  };

  if (App.State && typeof App.State.loadAll === 'function' && !App.State._v30LoadHooked) {
    App.State._v30LoadHooked = true;
    const origLoadAll = App.State.loadAll.bind(App.State);
    App.State.loadAll = async function () {
      const res = await origLoadAll();
      await runSchemaMigrations();
      return res;
    };
  }

  /* =========================================================
     3. REMOTE FEATURE FLAGS & KILL SWITCH (App.Flags)
     ========================================================= */
  let cachedFlags = { ...DEFAULT_FLAGS };
  let remoteMaintenance = null;

  try {
    const saved = JSON.parse(localStorage.getItem(FLAGS_CACHE_KEY) || 'null');
    if (saved && saved.flags) cachedFlags = { ...DEFAULT_FLAGS, ...saved.flags };
    if (saved && saved.maintenance) remoteMaintenance = saved.maintenance;
  } catch (_) {}

  function renderMaintenanceBanner() {
    const existing = document.getElementById('v30-maint-banner');
    if (existing) existing.remove();
    if (!remoteMaintenance || !remoteMaintenance.enabled || !remoteMaintenance.message) return;

    const home = document.getElementById('view-home');
    if (!home) return;
    const div = document.createElement('div');
    div.id = 'v30-maint-banner';
    div.className = 'v30-maint-banner no-translate';
    div.innerHTML = `
      ${svgIcon('alert', '')}
      <div style="flex:1;min-width:0;">
        <div style="font-weight:700;margin-bottom:2px;">${L('সিস্টেম নোটিশ', 'Notice')}</div>
        <div>${U().escapeHtml(remoteMaintenance.message)}</div>
      </div>
    `;
    home.insertBefore(div, home.firstChild);
  }

  async function refreshFeatureFlags() {
    if (!navigator.onLine || isZeroNetwork()) return cachedFlags;
    try {
      const res = await fetch(`${FIREBASE_DB_URL}/appConfig.json`, { cache: 'no-store' });
      if (!res.ok) return cachedFlags;
      const cfg = await res.json();
      if (cfg && typeof cfg === 'object') {
        if (cfg.featureFlags && typeof cfg.featureFlags === 'object') {
          cachedFlags = { ...DEFAULT_FLAGS, ...cfg.featureFlags };
        }
        remoteMaintenance = (cfg.maintenance && typeof cfg.maintenance === 'object') ? cfg.maintenance : null;
        localStorage.setItem(FLAGS_CACHE_KEY, JSON.stringify({
          flags: cachedFlags,
          maintenance: remoteMaintenance,
          fetchedAt: Date.now()
        }));
        renderMaintenanceBanner();
      }
    } catch (_) {}
    return cachedFlags;
  }

  App.Flags = {
    isEnabled(key) {
      if (!(key in cachedFlags)) return true;
      return cachedFlags[key] !== false;
    },
    getAll: () => ({ ...cachedFlags }),
    refresh: refreshFeatureFlags
  };

  /* =========================================================
     4. SYNC PREFERENCES & ACTIVITY LOG
     ========================================================= */
  let syncPrefs = { autoSync: true, wifiOnly: false };
  try {
    const saved = JSON.parse(localStorage.getItem(SYNC_PREFS_KEY) || 'null');
    if (saved) syncPrefs = { autoSync: saved.autoSync !== false, wifiOnly: Boolean(saved.wifiOnly) };
  } catch (_) {}

  function saveSyncPrefs() {
    localStorage.setItem(SYNC_PREFS_KEY, JSON.stringify(syncPrefs));
  }

  function isMeteredCellular() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!conn || !conn.type) return false;
    const t = String(conn.type).toLowerCase();
    return t === 'cellular' || t === '2g' || t === '3g' || t === '4g' || t === '5g';
  }

  let syncLog = [];
  try {
    const saved = JSON.parse(localStorage.getItem(SYNC_LOG_KEY) || '[]');
    if (Array.isArray(saved)) syncLog = saved.slice(0, 12);
  } catch (_) {}

  function pushSyncLog(entry) {
    const dev = detectDeviceInfo();
    syncLog.unshift({
      at: Date.now(),
      type: entry.type || 'auto',
      ok: entry.ok !== false,
      sizeBytes: Number(entry.sizeBytes || 0),
      detail: String(entry.detail || '').slice(0, 120),
      device: dev.name
    });
    syncLog = syncLog.slice(0, 12);
    localStorage.setItem(SYNC_LOG_KEY, JSON.stringify(syncLog));
  }

  /* =========================================================
     5. UNIFIED FIREBASE AUTH ENGINE (App.CloudAuth)
     ========================================================= */
  let userSession = null;
  try {
    userSession = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  } catch (_) {}

  function saveSession(sess) {
    userSession = sess;
    if (sess) localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    else localStorage.removeItem(SESSION_KEY);
    updateSyncIndicators();
  }

  function isSessionTokenFresh(sess) {
    return Boolean(sess && sess.idToken && sess.expiresAt && Date.now() < (sess.expiresAt - 90000));
  }

  async function refreshUserToken(refreshToken) {
    const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refreshToken)}`
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.id_token) {
      throw new Error((data && data.error && data.error.message) || 'TOKEN_REFRESH_FAILED');
    }
    return {
      idToken: data.id_token,
      refreshToken: data.refresh_token || refreshToken,
      uid: data.user_id,
      expiresAt: Date.now() + (Number(data.expires_in || 3600) * 1000)
    };
  }

  async function getActiveIdToken(forceRefresh = false) {
    if (!userSession) return '';
    if (!forceRefresh && isSessionTokenFresh(userSession)) return userSession.idToken;
    if (!userSession.refreshToken || !navigator.onLine) return userSession.idToken || '';
    try {
      const next = await refreshUserToken(userSession.refreshToken);
      saveSession({ ...userSession, ...next });
      return userSession.idToken;
    } catch (_) {
      return '';
    }
  }

  async function lookupAccountStatus() {
    if (!userSession || !navigator.onLine) return null;
    try {
      const token = await getActiveIdToken();
      if (!token) return null;
      const res = await withExplicitNetwork(() =>
        fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: token })
        })
      );
      const data = await res.json().catch(() => ({}));
      const u = data && Array.isArray(data.users) && data.users[0];
      if (!res.ok || !u) return null;

      const providers = Array.isArray(u.providerUserInfo)
        ? u.providerUserInfo.map((p) => p.providerId).filter(Boolean)
        : [userSession.provider === 'google' ? 'google.com' : 'password'];

      saveSession({
        ...userSession,
        emailVerified: Boolean(u.emailVerified || providers.includes('google.com')),
        linkedProviders: Array.from(new Set(providers)),
        displayName: u.displayName || userSession.displayName,
        photoURL: u.photoUrl || userSession.photoURL
      });
      return userSession;
    } catch (_) {
      return null;
    }
  }

  function getVerifySentAt() {
    if (!userSession || !userSession.uid) return 0;
    try {
      const raw = localStorage.getItem(VERIFY_CD_KEY);
      if (!raw) return 0;
      if (raw.startsWith('{')) {
        const parsed = JSON.parse(raw);
        return (parsed && parsed.uid === userSession.uid) ? Number(parsed.at || 0) : 0;
      }
      return Number(raw) || 0;
    } catch (_) {
      return 0;
    }
  }

  function setVerifySentAt(ts) {
    if (!userSession || !userSession.uid) return;
    if (!ts) {
      localStorage.removeItem(VERIFY_CD_KEY);
    } else {
      localStorage.setItem(VERIFY_CD_KEY, JSON.stringify({ uid: userSession.uid, at: Number(ts) }));
    }
  }

  async function sendVerificationEmail() {
    if (!userSession) throw new Error('NOT_SIGNED_IN');
    const lastSent = getVerifySentAt();
    const wait = Math.ceil((60000 - (Date.now() - lastSent)) / 1000);
    if (lastSent && wait > 0) throw new Error(`COOLDOWN_${wait}`);

    return withExplicitNetwork(async () => {
      const token = await getActiveIdToken(true);
      if (!token) throw new Error('AUTH_EXPIRED');
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestType: 'VERIFY_EMAIL', idToken: token })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data && data.error && data.error.message) || 'VERIFY_FAILED');
      setVerifySentAt(Date.now());
      return true;
    });
  }

  async function applyProfileFromSession(sess, customName = '') {
    if (!S() || !S().settings || !sess) return;
    const curName = String(S().settings.profileName || '').trim();
    const isDefaultName = !curName || curName === 'ব্যবহারকারী' || curName === 'User';
    const nextName = String(customName || sess.displayName || '').trim();
    if (nextName && isDefaultName) await S().saveSetting('profileName', nextName);
    if (sess.email) await S().saveSetting('profileEmail', sess.email);
    if (sess.photoURL && !S().settings.profileAvatar) {
      await S().saveSetting('profileAvatar', sess.photoURL);
    }
    rememberAccountInSwitcher(sess);
  }

  async function signUpEmail(name, email, password) {
    if (!App.Flags.isEnabled('emailLogin')) throw new Error('EMAIL_DISABLED');
    return withExplicitNetwork(async () => {
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.idToken) throw new Error((data && data.error && data.error.message) || 'SIGNUP_FAILED');

      if (name) {
        try {
          await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:update?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken: data.idToken, displayName: name, returnSecureToken: false })
          });
        } catch (_) {}
      }

      const sess = {
        uid: data.localId,
        email: data.email || email,
        displayName: name || email.split('@')[0],
        photoURL: '',
        provider: 'password',
        linkedProviders: ['password'],
        emailVerified: false,
        idToken: data.idToken,
        refreshToken: data.refreshToken,
        expiresAt: Date.now() + (Number(data.expiresIn || 3600) * 1000),
        signedInAt: Date.now()
      };
      saveSession(sess);
      await applyProfileFromSession(sess, name);
      pushSyncLog({ type: 'signin', ok: true, detail: L('নতুন অ্যাকাউন্ট তৈরি হয়েছে', 'Account created') });
      return sess;
    });
  }

  async function signInEmail(email, password) {
    if (!App.Flags.isEnabled('emailLogin')) throw new Error('EMAIL_DISABLED');
    return withExplicitNetwork(async () => {
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.idToken) throw new Error((data && data.error && data.error.message) || 'SIGNIN_FAILED');

      const sess = {
        uid: data.localId,
        email: data.email || email,
        displayName: data.displayName || email.split('@')[0],
        photoURL: data.profilePicture || '',
        provider: 'password',
        linkedProviders: (userSession && userSession.uid === data.localId && userSession.linkedProviders) || ['password'],
        emailVerified: Boolean(userSession && userSession.uid === data.localId && userSession.emailVerified),
        idToken: data.idToken,
        refreshToken: data.refreshToken,
        expiresAt: Date.now() + (Number(data.expiresIn || 3600) * 1000),
        signedInAt: Date.now()
      };
      saveSession(sess);
      await applyProfileFromSession(sess);
      pushSyncLog({ type: 'signin', ok: true, detail: L('ইমেইল দিয়ে লগইন', 'Signed in via Email') });
      lookupAccountStatus();
      return sess;
    });
  }

  let fbSdkPromise = null;
  function loadFirebaseAuthWebSdk() {
    if (window.firebase && typeof window.firebase.auth === 'function') {
      return Promise.resolve(window.firebase);
    }
    if (fbSdkPromise) return fbSdkPromise;

    const loadScript = (src) => new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => reject(new Error('NETWORK_ERROR'));
      document.head.appendChild(s);
    });

    fbSdkPromise = loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js')
      .then(() => loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js'))
      .then(() => {
        if (!window.firebase.apps || !window.firebase.apps.length) {
          window.firebase.initializeApp({
            apiKey: FIREBASE_WEB_API_KEY,
            authDomain: FIREBASE_AUTH_DOMAIN,
            projectId: FIREBASE_PROJECT_ID,
            databaseURL: FIREBASE_DB_URL
          });
        }
        return window.firebase;
      })
      .catch((err) => {
        fbSdkPromise = null;
        throw err;
      });
    return fbSdkPromise;
  }

  async function exchangeGoogleIdTokenWithFirebase(googleIdToken, existingIdToken = '') {
    const body = {
      postBody: `id_token=${encodeURIComponent(googleIdToken)}&providerId=google.com`,
      requestUri: `https://${FIREBASE_AUTH_DOMAIN}`,
      returnIdpCredential: true,
      returnSecureToken: true
    };
    if (existingIdToken) body.idToken = existingIdToken;

    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.idToken) throw new Error((data && data.error && data.error.message) || 'GOOGLE_EXCHANGE_FAILED');
    return {
      uid: data.localId,
      email: data.email || '',
      displayName: data.displayName || data.fullName || '',
      photoURL: data.photoUrl || '',
      provider: existingIdToken ? ((userSession && userSession.provider) || 'password') : 'google',
      linkedProviders: existingIdToken
        ? Array.from(new Set([...((userSession && userSession.linkedProviders) || ['password']), 'google.com']))
        : ['google.com'],
      emailVerified: true,
      idToken: data.idToken,
      refreshToken: data.refreshToken,
      expiresAt: Date.now() + (Number(data.expiresIn || 3600) * 1000),
      signedInAt: existingIdToken ? ((userSession && userSession.signedInAt) || Date.now()) : Date.now()
    };
  }

  async function signInGoogle() {
    if (!App.Flags.isEnabled('googleLogin')) throw new Error('GOOGLE_DISABLED');
    return withExplicitNetwork(async () => {
      const plugins = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : {};

      if (plugins.GoogleAuth && typeof plugins.GoogleAuth.signIn === 'function') {
        /* Force Android Google Account Chooser so user can switch between unlimited Gmail accounts! */
        if (typeof plugins.GoogleAuth.signOut === 'function') {
          try { await plugins.GoogleAuth.signOut(); } catch (_) {}
        }
        const gUser = await plugins.GoogleAuth.signIn();
        const idTok = gUser && gUser.authentication && gUser.authentication.idToken;
        const gAccessTok = gUser && gUser.authentication && gUser.authentication.accessToken;
        if (!idTok) throw new Error('GOOGLE_NO_TOKEN');
        const sess = await exchangeGoogleIdTokenWithFirebase(idTok);
        saveSession(sess);
        if (gAccessTok) saveDriveToken(gAccessTok, sess.email);
        await applyProfileFromSession(sess);
        pushSyncLog({ type: 'signin', ok: true, detail: L('Google দিয়ে লগইন', 'Signed in via Google') });
        return sess;
      }

      if (plugins.SocialLogin && typeof plugins.SocialLogin.login === 'function') {
        const res = await plugins.SocialLogin.login({
          provider: 'google',
          options: { scopes: ['email', 'profile', DRIVE_SCOPE] }
        });
        const idTok = res && res.result && res.result.idToken;
        const gAccessTok = res && res.result && (res.result.accessToken && (res.result.accessToken.token || res.result.accessToken));
        if (!idTok) throw new Error('GOOGLE_NO_TOKEN');
        const sess = await exchangeGoogleIdTokenWithFirebase(idTok);
        saveSession(sess);
        if (typeof gAccessTok === 'string' && gAccessTok) saveDriveToken(gAccessTok, sess.email);
        await applyProfileFromSession(sess);
        pushSyncLog({ type: 'signin', ok: true, detail: L('Google দিয়ে লগইন', 'Signed in via Google') });
        return sess;
      }

      const isNativeShell = Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
      if (isNativeShell) throw new Error('NATIVE_GOOGLE_UNAVAILABLE');
      if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') throw new Error('FILE_PROTOCOL_GOOGLE');

      const fb = await loadFirebaseAuthWebSdk();
      const provider = new fb.auth.GoogleAuthProvider();
      provider.addScope(DRIVE_SCOPE);
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await fb.auth().signInWithPopup(provider);
      const u = cred.user;
      const idToken = await u.getIdToken(true);
      const gAccessTok = cred && cred.credential && cred.credential.accessToken;
      const sess = {
        uid: u.uid,
        email: u.email || '',
        displayName: u.displayName || '',
        photoURL: u.photoURL || '',
        provider: 'google',
        linkedProviders: (u.providerData || []).map((p) => p.providerId),
        emailVerified: true,
        idToken,
        refreshToken: u.refreshToken || '',
        expiresAt: Date.now() + 3500 * 1000,
        signedInAt: Date.now()
      };
      saveSession(sess);
      if (gAccessTok) saveDriveToken(gAccessTok, sess.email);
      await applyProfileFromSession(sess);
      pushSyncLog({ type: 'signin', ok: true, detail: L('Google দিয়ে লগইন', 'Signed in via Google') });
      return sess;
    });
  }

  async function linkGoogleToAccount(currentPasswordForWeb) {
    if (!userSession) throw new Error('NOT_SIGNED_IN');
    return withExplicitNetwork(async () => {
      const plugins = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : {};
      const activeTok = await getActiveIdToken(true);

      if (plugins.GoogleAuth && typeof plugins.GoogleAuth.signIn === 'function') {
        const gUser = await plugins.GoogleAuth.signIn();
        const idTok = gUser && gUser.authentication && gUser.authentication.idToken;
        if (!idTok) throw new Error('GOOGLE_NO_TOKEN');
        const next = await exchangeGoogleIdTokenWithFirebase(idTok, activeTok);
        saveSession(next);
        pushSyncLog({ type: 'security', ok: true, detail: L('Google লিংক হয়েছে', 'Google linked') });
        return next;
      }

      const isNativeShell = Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
      if (isNativeShell) throw new Error('NATIVE_GOOGLE_UNAVAILABLE');
      if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') throw new Error('FILE_PROTOCOL_GOOGLE');

      const fb = await loadFirebaseAuthWebSdk();
      let fbUser = fb.auth().currentUser;
      if (!fbUser) {
        if (!currentPasswordForWeb) throw new Error('NEED_PASSWORD_FOR_LINK');
        const cred = await fb.auth().signInWithEmailAndPassword(userSession.email, currentPasswordForWeb);
        fbUser = cred.user;
      }
      const provider = new fb.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const linked = await fbUser.linkWithPopup(provider);
      const idToken = await linked.user.getIdToken(true);
      const providers = (linked.user.providerData || []).map((p) => p.providerId);
      saveSession({
        ...userSession,
        idToken,
        refreshToken: linked.user.refreshToken || userSession.refreshToken,
        linkedProviders: Array.from(new Set(providers)),
        photoURL: linked.user.photoURL || userSession.photoURL,
        emailVerified: true
      });
      pushSyncLog({ type: 'security', ok: true, detail: L('Google লিংক হয়েছে', 'Google linked') });
      return userSession;
    });
  }

  async function setPasswordForLinkedAccount(newPassword) {
    if (!userSession) throw new Error('NOT_SIGNED_IN');
    return withExplicitNetwork(async () => {
      const token = await getActiveIdToken(true);
      if (!token) throw new Error('AUTH_EXPIRED');
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:update?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token, password: newPassword, returnSecureToken: true })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.idToken) throw new Error((data && data.error && data.error.message) || 'PASSWORD_UPDATE_FAILED');
      const nextProviders = Array.from(new Set([...(userSession.linkedProviders || ['google.com']), 'password']));
      saveSession({
        ...userSession,
        linkedProviders: nextProviders,
        idToken: data.idToken,
        refreshToken: data.refreshToken || userSession.refreshToken,
        expiresAt: Date.now() + (Number(data.expiresIn || 3600) * 1000)
      });
      pushSyncLog({ type: 'security', ok: true, detail: L('পাসওয়ার্ড যুক্ত হয়েছে', 'Password added') });
      return true;
    });
  }

  async function sendPasswordReset(email) {
    return withExplicitNetwork(async () => {
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestType: 'PASSWORD_RESET', email })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data && data.error && data.error.message) || 'RESET_FAILED');
      return true;
    });
  }

  async function changePassword(currentPassword, newPassword) {
    if (!userSession || !userSession.email) throw new Error('NOT_SIGNED_IN');
    return withExplicitNetwork(async () => {
      const fresh = await signInEmail(userSession.email, currentPassword);
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:update?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: fresh.idToken, password: newPassword, returnSecureToken: true })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.idToken) throw new Error((data && data.error && data.error.message) || 'PASSWORD_UPDATE_FAILED');
      saveSession({
        ...userSession,
        idToken: data.idToken,
        refreshToken: data.refreshToken || userSession.refreshToken,
        expiresAt: Date.now() + (Number(data.expiresIn || 3600) * 1000)
      });
      pushSyncLog({ type: 'security', ok: true, detail: L('পাসওয়ার্ড পরিবর্তিত হয়েছে', 'Password changed') });
      return true;
    });
  }

  async function downloadJsonBackupSilent() {
    const payload = await DB().exportAllData();
    const json = JSON.stringify(payload, null, 2);
    U().downloadFile(`OrthoLipi_Backup_${U().todayISO()}.json`, json, 'application/json');
    if (S() && S().saveSetting) await S().saveSetting('lastBackupAt', new Date().toISOString());
    return byteLengthOf(json);
  }

  async function deleteAccountPermanent(password, wipeLocal = false) {
    if (!userSession) throw new Error('NOT_SIGNED_IN');
    return withExplicitNetwork(async () => {
      let idToken = '';
      if (hasProvider('password') && password) {
        const fresh = await signInEmail(userSession.email, password);
        idToken = fresh.idToken;
      } else {
        idToken = await getActiveIdToken(true);
      }
      if (!idToken) throw new Error('CREDENTIAL_TOO_OLD');

      const uid = userSession.uid;
      await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}.json?auth=${encodeURIComponent(idToken)}`, {
        method: 'DELETE'
      });

      const delRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken })
      });
      const delData = await delRes.json().catch(() => ({}));
      if (!delRes.ok) throw new Error((delData && delData.error && delData.error.message) || 'DELETE_FAILED');

      saveSession(null);
      localStorage.removeItem(SYNC_META_KEY);
      localStorage.removeItem(TOMBSTONES_KEY);
      localStorage.removeItem(SYNC_LOG_KEY);
      localStorage.removeItem(VERIFY_CD_KEY);
      disconnectGoogleDrive();
      syncLog = [];

      if (wipeLocal && DB()) {
        isInternalDbWrite = true;
        try {
          for (const storeName of DB().STORES) await DB().clearStore(storeName);
        } finally {
          isInternalDbWrite = false;
        }
        window.location.reload();
        return true;
      }
      if (App.UI) App.UI.refreshAll();
      return true;
    });
  }

  /* --- Facebook-Style Saved Accounts List & Complete Account Isolation --- */
  function getSavedAccountsList() {
    try {
      const arr = JSON.parse(localStorage.getItem(SAVED_ACCOUNTS_KEY) || '[]');
      return Array.isArray(arr) ? arr.filter((a) => a && a.email) : [];
    } catch (_) {
      return [];
    }
  }

  function rememberAccountInSwitcher(sess) {
    if (!sess || !sess.email) return;
    try {
      const st = (S() && S().settings) || {};
      const name = (st.profileName && st.profileName !== 'ব্যবহারকারী')
        ? st.profileName
        : (sess.displayName || sess.email.split('@')[0]);
      const photo = (st.profileAvatar && st.profileAvatar !== '__none__')
        ? st.profileAvatar
        : (sess.photoURL || '');
      const list = getSavedAccountsList().filter((a) => String(a.email || '').toLowerCase() !== String(sess.email).toLowerCase());
      list.unshift({
        uid: sess.uid || '',
        email: sess.email,
        name,
        photo: String(photo).length < 180000 ? photo : '',
        provider: sess.provider || 'google',
        lastUsedAt: Date.now()
      });
      localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(list.slice(0, 8)));
    } catch (_) {}
  }

  function removeSavedAccount(email) {
    try {
      const list = getSavedAccountsList().filter((a) => String(a.email || '').toLowerCase() !== String(email || '').toLowerCase());
      localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  async function clearLocalWorkspaceForAccountSwitch() {
    /* Preserve ONLY device-level display preferences (theme, font, language) */
    const curSt = (S() && S().settings) || {};
    const keepKeys = ['theme', 'themeMode', 'accent', 'fontSize', 'fontFamily', 'appLang', 'bnDigits', 'topbarFx', 'cleanHomeMode', 'colorBlindSafe'];
    const preserved = {};
    keepKeys.forEach((k) => {
      if (curSt[k] !== undefined) preserved[k] = curSt[k];
    });

    /* Clear account-specific localStorage & sessionStorage keys */
    const accountLsKeys = [
      SYNC_META_KEY,
      TOMBSTONES_KEY,
      SYNC_LOG_KEY,
      VERIFY_CD_KEY,
      DRIVE_META_KEY,
      'ortholipi_v30_profile_ext',
      'ortholipi_v30_local_uid',
      'ortholipi_v308_home_widgets',
      'ortholipi_v303_ledger_prefs',
      'ortholipi_widget_snapshot',
      'ortholipi_last_profile_sync_v28',
      'ortholipi_v30_pay_number',
      'ortholipi_v30_shared_rooms',
      'ortholipi_v30_pin_lockout',
      'ortholipi_recent_searches_v28',
      'ortholipi_v30_sync_prefs'
    ];
    accountLsKeys.forEach((k) => {
      try { localStorage.removeItem(k); } catch (_) {}
    });
    try { sessionStorage.removeItem(DRIVE_TOKEN_KEY); } catch (_) {}

    /* Reset in-memory sync & drive state */
    disconnectGoogleDrive();
    syncPrefs = { autoSync: true, wifiOnly: false };
    tombstones = {};
    syncLog = [];
    changeSeq = 0;
    clearTimeout(debounceTimer);
    clearTimeout(retryTimer);
    syncMeta = {
      status: 'guest',
      lastSyncedAt: 0,
      lastRemoteAt: 0,
      lastSizeBytes: 0,
      totalItems: 0,
      pendingChanges: 0,
      dirty: false,
      lastError: ''
    };

    /* Wipe ALL 22 IndexedDB stores cleanly and seed a fresh blank workspace */
    if (DB() && Array.isArray(DB().STORES)) {
      isInternalDbWrite = true;
      try {
        for (const storeName of DB().STORES) {
          await DB().clearStore(storeName);
        }
        if (S() && typeof S().seedInitialData === 'function') {
          await S().seedInitialData();
        }
        for (const [k, v] of Object.entries(preserved)) {
          await DB().put('settings', { key: k, value: v });
        }
        await DB().put('settings', { key: 'onboardingDone', value: true });
        if (S() && typeof S().loadAll === 'function') {
          await S().loadAll();
        }
      } finally {
        isInternalDbWrite = false;
      }
    }

    /* Reset ALL in-memory module caches & filters so zero data ever leaks across accounts */
    try { if (App.Mess && typeof App.Mess.resetState === 'function') App.Mess.resetState(); } catch (_) {}
    try { if (App.Tuition && typeof App.Tuition.resetState === 'function') App.Tuition.resetState(); } catch (_) {}
    try { if (App.Finance && typeof App.Finance.resetState === 'function') App.Finance.resetState(); } catch (_) {}
    try { if (App.SmartFinance && typeof App.SmartFinance.resetState === 'function') App.SmartFinance.resetState(); } catch (_) {}

    /* Reset PIN overlay if active */
    const pinOv = document.getElementById('pin-lock-screen');
    if (pinOv) {
      pinOv.classList.add('hidden');
      pinOv.setAttribute('aria-hidden', 'true');
    }

    if (App.UI) {
      if (typeof App.UI.applyTheme === 'function') App.UI.applyTheme();
      if (typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
    }
    if (App.Design && typeof App.Design.refreshAccountUI === 'function') {
      App.Design.refreshAccountUI();
    }
    updateSyncIndicators();
  }

  async function forceLocalSignOut(reasonText = '', { openLoginAfter = false } = {}) {
    if (userSession) rememberAccountInSwitcher(userSession);
    saveSession(null);

    /* Sign out of Native GoogleAuth & Web Firebase Auth so next Sign-In ALWAYS shows Google Account Picker! */
    try {
      const plugins = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : {};
      if (plugins.GoogleAuth && typeof plugins.GoogleAuth.signOut === 'function') {
        await plugins.GoogleAuth.signOut().catch(() => {});
      }
    } catch (_) {}
    if (window.firebase && window.firebase.apps && window.firebase.apps.length) {
      try { await window.firebase.auth().signOut(); } catch (_) {}
    }

    /* Clear Account A's local data cleanly (already safely backed up in Account A's cloud!) */
    await clearLocalWorkspaceForAccountSwitch();

    if (reasonText) U().toast(reasonText);
    if (S() && S().activeTab === 'more' && App.Tools) App.Tools.renderMore();
    if (openLoginAfter) {
      setTimeout(() => openAuthModal('signin'), 180);
    }
  }

  async function signOutUser(skipUnsyncedCheck = false, { openLoginAfter = false } = {}) {
    if (!App.CloudAuth.isSignedIn()) {
      if (openLoginAfter) openAuthModal('signin');
      return;
    }

    /* Auto-sync latest data & profile to cloud BEFORE switching/logging out so ZERO data is ever lost! */
    if (!skipUnsyncedCheck && navigator.onLine) {
      U().toast(L('আপনার সব ডেটা ও প্রোফাইল ক্লাউডে সেভ হচ্ছে...', 'Saving your data & profile to cloud...'));
      const syncRes = await syncNow({ manual: true, mode: 'push', silent: true });
      if (!syncRes || !syncRes.ok) {
        openSignOutSafetyView(openLoginAfter);
        return;
      }
    } else if (!skipUnsyncedCheck && syncMeta.pendingChanges > 0) {
      openSignOutSafetyView(openLoginAfter);
      return;
    }

    U().closeModal();
    await forceLocalSignOut(
      openLoginAfter
        ? L('আগের অ্যাকাউন্ট ক্লাউডে সুরক্ষিত — এখন নতুন অ্যাকাউন্টে লগইন করুন', 'Previous account saved — sign in to another account')
        : L('সব ডেটা ক্লাউডে সুরক্ষিত রেখে লগআউট হয়েছে', 'Signed out safely. All your data is safe in the cloud.'),
      { openLoginAfter }
    );
  }

  async function switchAccount() {
    await signOutUser(false, { openLoginAfter: true });
  }

  function hasProvider(pid) {
    if (!userSession) return false;
    if (Array.isArray(userSession.linkedProviders) && userSession.linkedProviders.length) {
      return userSession.linkedProviders.includes(pid);
    }
    return pid === (userSession.provider === 'google' ? 'google.com' : 'password');
  }

  /* =========================================================
     6. DEVICE REGISTRY & REMOTE SESSION REVOCATION
     ========================================================= */
  async function registerCurrentDevice(uid, token) {
    const devId = getDeviceId();
    const info = detectDeviceInfo();
    const payload = {
      id: devId,
      name: info.name,
      type: info.type,
      platform: info.platform,
      appVersion: window.APP_VERSION || '3.7.0',
      signedInAt: (userSession && userSession.signedInAt) || Date.now(),
      lastSeenAt: Date.now()
    };
    const res = await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}/devices/${encodeURIComponent(devId)}.json?auth=${encodeURIComponent(token)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.ok;
  }

  async function fetchActiveDevices() {
    if (!userSession || !navigator.onLine) return [];
    const token = await getActiveIdToken();
    if (!token) return [];
    const res = await withExplicitNetwork(() =>
      fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(userSession.uid)}/devices.json?auth=${encodeURIComponent(token)}`, { cache: 'no-store' })
    );
    if (!res.ok) return [];
    const obj = await res.json();
    if (!obj || typeof obj !== 'object') return [];
    return Object.values(obj)
      .filter((d) => d && d.id)
      .sort((a, b) => Number(b.lastSeenAt || 0) - Number(a.lastSeenAt || 0));
  }

  async function removeDeviceSession(targetDeviceId) {
    if (!userSession || !navigator.onLine) throw new Error('NETWORK');
    const token = await getActiveIdToken(true);
    if (!token) throw new Error('AUTH_EXPIRED');
    const uid = userSession.uid;
    await withExplicitNetwork(async () => {
      await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}/revokedDevices/${encodeURIComponent(targetDeviceId)}.json?auth=${encodeURIComponent(token)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Date.now())
      });
      await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}/devices/${encodeURIComponent(targetDeviceId)}.json?auth=${encodeURIComponent(token)}`, {
        method: 'DELETE'
      });
    });
    pushSyncLog({ type: 'security', ok: true, detail: L('ডিভাইস সরানো হয়েছে', 'Device removed') });
    return true;
  }

  async function signOutOtherDevices() {
    if (!userSession || !navigator.onLine) throw new Error('NETWORK');
    const token = await getActiveIdToken(true);
    if (!token) throw new Error('AUTH_EXPIRED');
    const uid = userSession.uid;
    const myId = getDeviceId();
    const now = Date.now();

    await withExplicitNetwork(async () => {
      const devices = await fetchActiveDevices();
      await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}/meta/globalRevokeBefore.json?auth=${encodeURIComponent(token)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(now)
      });
      for (const d of devices) {
        if (d.id && d.id !== myId) {
          await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}/devices/${encodeURIComponent(d.id)}.json?auth=${encodeURIComponent(token)}`, {
            method: 'DELETE'
          });
        }
      }
      saveSession({ ...userSession, signedInAt: now + 10 });
      await registerCurrentDevice(uid, token);
    });
    pushSyncLog({ type: 'security', ok: true, detail: L('অন্য সব ডিভাইস লগআউট', 'Signed out other devices') });
    return true;
  }

  /* =========================================================
     v3.6.1 — FACEBOOK / YOUTUBE-STYLE QUICK ACCOUNT SWITCHER
     ========================================================= */
  function openQuickAccountSwitcher() {
    const user = App.CloudAuth.getUser();
    const signedIn = Boolean(user && user.uid);
    const esc = (s) => U().escapeHtml(String(s || ''));
    const st = (S() && S().settings) || {};
    const curName = (st.profileName && st.profileName !== 'ব্যবহারকারী')
      ? st.profileName : ((user && user.displayName) || L('অফলাইন ব্যবহারকারী', 'Offline User'));
    const curEmail = (user && user.email) || '';
    const curPhoto = (st.profileAvatar && st.profileAvatar !== '__none__')
      ? st.profileAvatar : ((user && user.photoURL) || '');
    const curInit = (curName || curEmail || 'U').slice(0, 1).toUpperCase();
    const pend = Number(syncMeta.pendingChanges || 0);
    const syncLbl = !signedIn
      ? L('অফলাইন মোড (শুধু এই ফোনে)', 'Offline Mode (Local only)')
      : (!navigator.onLine
        ? L('অফলাইন — ইন্টারনেট এলে সিঙ্ক হবে', 'Offline — will sync when online')
        : (pend > 0
          ? L(`${U().toDigits(pend)}টি পরিবর্তন সিঙ্কের অপেক্ষায়`, `${pend} pending changes`)
          : (syncMeta.lastSyncedAt ? `${L('সিঙ্কড', 'Synced')} · ${formatSyncTime(syncMeta.lastSyncedAt)}` : L('সিঙ্ক প্রস্তুত', 'Sync ready'))));

    const savedAll = getSavedAccountsList();
    const otherAccs = savedAll.filter((a) => !curEmail || String(a.email || '').toLowerCase() !== curEmail.toLowerCase());

    openV30Modal(
      L('অ্যাকাউন্ট সুইচার', 'Switch Account'),
      `
        <div class="v361-sw-shell no-translate">
          <!-- Active Account Card -->
          <div class="v361-sw-active">
            <div class="v361-sw-av">
              ${curPhoto ? `<img src="${esc(curPhoto)}" alt="" onerror="this.remove();" />` : `<span>${esc(curInit)}</span>`}
              <i class="v361-sw-dot ${signedIn ? (navigator.onLine ? 'is-on' : 'is-warn') : 'is-off'}"></i>
            </div>
            <div class="v361-sw-info">
              <div class="v361-sw-name">
                <span>${esc(curName)}</span>
                ${signedIn ? `<span class="v361-sw-tag">${L('সক্রিয়', 'Active')}</span>` : `<span class="v361-sw-tag is-off">${L('অফলাইন', 'Local')}</span>`}
              </div>
              <div class="v361-sw-em">${esc(curEmail || L('ক্লাউড অ্যাকাউন্ট যুক্ত নেই', 'No cloud account linked'))}</div>
              <div class="v361-sw-sync">${esc(syncLbl)}</div>
            </div>
            ${signedIn ? `
              <button type="button" class="v361-sw-syncbtn" id="v361-sw-syncnow" aria-label="Sync">
                ${svgIcon('sync', '')}
              </button>
            ` : ''}
          </div>

          ${otherAccs.length ? `
            <div class="v361-sw-sec">${L('সংরক্ষিত অন্যান্য অ্যাকাউন্ট (১-ট্যাপে সুইচ)', 'Other Saved Accounts (1-Tap Switch)')}</div>
            <div class="v361-sw-list">
              ${otherAccs.map((acc, idx) => `
                <div class="v361-sw-row">
                  <button type="button" class="v361-sw-pick" data-sw-idx="${idx}">
                    <span class="v361-sw-miniav">
                      ${acc.photo ? `<img src="${esc(acc.photo)}" alt="" onerror="this.remove();" />` : esc((acc.name || acc.email || 'U').slice(0, 1).toUpperCase())}
                    </span>
                    <span class="v361-sw-minicopy">
                      <strong>${esc(acc.name || acc.email)}</strong>
                      <small>${esc(acc.email)} · ${acc.provider === 'google' ? 'Google' : 'Email'}</small>
                    </span>
                    <span class="v361-sw-go">${L('সুইচ', 'Switch')} ›</span>
                  </button>
                  <button type="button" class="v361-sw-rm" data-sw-email="${esc(acc.email)}" aria-label="Remove">×</button>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <!-- Executive Account Actions -->
          <div class="v361-sw-actions">
            ${signedIn ? `
              <button type="button" class="v361-sw-act" id="v361-sw-add">
                <span class="v361-swa-ico is-blue">${svgIcon('user', '')}</span>
                <span><strong>${L('নতুন / অন্য অ্যাকাউন্টে লগইন', 'Add or Switch Account')}</strong><small>${L('বর্তমান ডেটা নিরাপদ রেখে অন্য অ্যাকাউন্ট খুলুন', 'Safely switch to another Gmail or Email')}</small></span>
              </button>
              <button type="button" class="v361-sw-act" id="v361-sw-devices">
                <span class="v361-swa-ico is-emerald">${svgIcon('phone', '')}</span>
                <span><strong>${L('লগইন করা ডিভাইসসমূহ', "Where You're Logged In")}</strong><small>${L('ফোন ও পিসি সেশন দেখুন বা রিমুভ করুন', 'Manage active phone & PC sessions')}</small></span>
              </button>
              <button type="button" class="v361-sw-act" id="v361-sw-methods">
                <span class="v361-swa-ico is-violet">${svgIcon('key', '')}</span>
                <span><strong>${L('লগইন মাধ্যম ও পাসওয়ার্ড', 'Sign-In Methods & Password')}</strong><small>${L('Google লিংক, পাসওয়ার্ড ও অ্যাকাউন্ট সেন্টার', 'Google link, password & Account Center')}</small></span>
              </button>
              <button type="button" class="v361-sw-act is-danger" id="v361-sw-logout">
                <span class="v361-swa-ico is-rose">${svgIcon('logout', '')}</span>
                <span><strong>${L('নিরাপদ লগআউট', 'Safe Sign Out')}</strong><small>${pend > 0 ? L('আগে আনসিঙ্কড পরিবর্তন সেভ করার অপশন পাবেন', 'Prompts to sync pending changes first') : L('সব ডেটা ক্লাউডে সুরক্ষিত থাকবে', 'Your cloud data stays completely safe')}</small></span>
              </button>
            ` : `
              <button type="button" class="btn v30-btn-sync btn-block" id="v361-sw-login" style="min-height:44px;border-radius:13px;font-weight:700;">
                ${L('লগইন বা নতুন অ্যাকাউন্ট খুলুন', 'Sign In or Create Account')}
              </button>
            `}
          </div>
        </div>
      `
    );

    const sBtn = document.getElementById('v361-sw-syncnow');
    if (sBtn) sBtn.onclick = async () => { U().haptic(8); await syncNow({ manual: true, mode: 'smart', silent: false }); openQuickAccountSwitcher(); };

    const addBtn = document.getElementById('v361-sw-add');
    if (addBtn) addBtn.onclick = () => switchAccount();

    const devBtn = document.getElementById('v361-sw-devices');
    if (devBtn) devBtn.onclick = () => openDevicesView();

    const metBtn = document.getElementById('v361-sw-methods');
    if (metBtn) metBtn.onclick = () => openSignInMethodsView();

    const outBtn = document.getElementById('v361-sw-logout');
    if (outBtn) outBtn.onclick = () => signOutUser(false);

    const inBtn = document.getElementById('v361-sw-login');
    if (inBtn) inBtn.onclick = () => openAuthModal('signin');

    const root = document.getElementById('v30-ac-root');
    if (root) {
      root.querySelectorAll('.v361-sw-pick').forEach((btn) => {
        btn.onclick = () => {
          const acc = otherAccs[Number(btn.getAttribute('data-sw-idx'))];
          if (!acc) return;
          window.__v361PreferredSwitchAccount = acc;
          if (signedIn) {
            signOutUser(false, { openLoginAfter: true });
          } else {
            openAuthModal('signin');
          }
        };
      });
      root.querySelectorAll('.v361-sw-rm').forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation();
          removeSavedAccount(btn.getAttribute('data-sw-email'));
          openQuickAccountSwitcher();
        };
      });
    }
  }

  App.CloudAuth = {
    getUser: () => userSession,
    isSignedIn: () => Boolean(userSession && userSession.uid),
    getActiveIdToken,
    hasProvider,
    lookupAccountStatus,
    sendVerificationEmail,
    signUpEmail,
    signInEmail,
    signInGoogle,
    linkGoogleToAccount,
    setPasswordForLinkedAccount,
    sendPasswordReset,
    changePassword,
    signOut: () => signOutUser(false),
    switchAccount,
    refreshCard: renderCloudSettingsCard,
    deleteAccountPermanent,
    openAuthModal,
    openAccountCenterModal,
    openQuickAccountSwitcher,
    getSavedAccounts: getSavedAccountsList,
    openDevicesView,
    openSignInMethodsView,
    openDeleteAccountModal
  };

  /* =========================================================
     6B. GOOGLE DRIVE 15 GB FULL BACKUP ENGINE (App.DriveBackup)
     (WhatsApp-Style Private appDataFolder • All 22 Stores + Receipts)
     ========================================================= */
  let driveMeta = {
    connected: false,
    email: '',
    lastBackupAt: 0,
    lastSizeBytes: 0,
    lastRawBytes: 0,
    quotaLimit: 0,
    quotaUsage: 0,
    fileId: '',
    lastError: ''
  };
  try {
    const dm = JSON.parse(localStorage.getItem(DRIVE_META_KEY) || 'null');
    if (dm) driveMeta = { ...driveMeta, ...dm };
  } catch (_) {}

  let driveTokenState = null;
  try {
    driveTokenState = JSON.parse(sessionStorage.getItem(DRIVE_TOKEN_KEY) || 'null');
  } catch (_) {}

  function persistDriveMeta() {
    localStorage.setItem(DRIVE_META_KEY, JSON.stringify(driveMeta));
  }

  function saveDriveToken(accessToken, email = '') {
    if (!accessToken) return;
    driveTokenState = {
      accessToken,
      expiresAt: Date.now() + (50 * 60 * 1000)
    };
    sessionStorage.setItem(DRIVE_TOKEN_KEY, JSON.stringify(driveTokenState));
    driveMeta.connected = true;
    if (email) driveMeta.email = email;
    driveMeta.lastError = '';
    persistDriveMeta();
  }

  function getFreshDriveToken() {
    if (driveTokenState && driveTokenState.accessToken && driveTokenState.expiresAt && Date.now() < driveTokenState.expiresAt) {
      return driveTokenState.accessToken;
    }
    return '';
  }

  function disconnectGoogleDrive() {
    driveTokenState = null;
    sessionStorage.removeItem(DRIVE_TOKEN_KEY);
    driveMeta = {
      connected: false,
      email: '',
      lastBackupAt: 0,
      lastSizeBytes: 0,
      lastRawBytes: 0,
      quotaLimit: 0,
      quotaUsage: 0,
      fileId: '',
      lastError: ''
    };
    localStorage.removeItem(DRIVE_META_KEY);
  }

  async function connectGoogleDrive({ silent = false } = {}) {
    if (!navigator.onLine) throw new Error('NETWORK');
    const existing = getFreshDriveToken();
    if (existing) return existing;

    return withExplicitNetwork(async () => {
      const plugins = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : {};

      if (plugins.GoogleAuth && typeof plugins.GoogleAuth.signIn === 'function') {
        if (silent) {
          // Background calls must never open the account chooser
          const auth = typeof plugins.GoogleAuth.refresh === 'function' ? await plugins.GoogleAuth.refresh().catch(() => null) : null;
          if (!auth || !auth.accessToken) throw new Error('DRIVE_TOKEN_EXPIRED');
          saveDriveToken(auth.accessToken, driveMeta.email || '');
          return auth.accessToken;
        }
        const gUser = await plugins.GoogleAuth.signIn();
        const tok = gUser && gUser.authentication && gUser.authentication.accessToken;
        if (!tok) throw new Error('DRIVE_TOKEN_EXPIRED');
        saveDriveToken(tok, (gUser && gUser.email) || driveMeta.email || (userSession && userSession.email) || '');
        return tok;
      }

      if (plugins.SocialLogin && typeof plugins.SocialLogin.login === 'function') {
        const res = await plugins.SocialLogin.login({
          provider: 'google',
          options: { scopes: ['email', 'profile', DRIVE_SCOPE] }
        });
        const tok = res && res.result && (res.result.accessToken && (res.result.accessToken.token || res.result.accessToken));
        if (typeof tok !== 'string' || !tok) throw new Error('DRIVE_TOKEN_EXPIRED');
        saveDriveToken(tok, (res && res.result && res.result.profile && res.result.profile.email) || driveMeta.email || '');
        return tok;
      }

      if (silent) throw new Error('DRIVE_TOKEN_EXPIRED');

      const isNativeShell = Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
      if (isNativeShell) throw new Error('NATIVE_GOOGLE_UNAVAILABLE');
      if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') throw new Error('FILE_PROTOCOL_GOOGLE');

      const fb = await loadFirebaseAuthWebSdk();
      let driveApp = (fb.apps || []).find((a) => a.name === 'ortholipiDriveAuth');
      if (!driveApp) {
        driveApp = fb.initializeApp({
          apiKey: FIREBASE_WEB_API_KEY,
          authDomain: FIREBASE_AUTH_DOMAIN,
          projectId: FIREBASE_PROJECT_ID,
          databaseURL: FIREBASE_DB_URL
        }, 'ortholipiDriveAuth');
      }
      const provider = new fb.auth.GoogleAuthProvider();
      provider.addScope(DRIVE_SCOPE);
      const hintEmail = driveMeta.email || (userSession && userSession.email) || '';
      const params = { prompt: 'select_account' };
      if (hintEmail && hintEmail.endsWith('@gmail.com')) params.login_hint = hintEmail;
      provider.setCustomParameters(params);

      const cred = await driveApp.auth().signInWithPopup(provider);
      const tok = cred && cred.credential && cred.credential.accessToken;
      if (!tok) throw new Error('DRIVE_TOKEN_EXPIRED');
      saveDriveToken(tok, (cred && cred.user && cred.user.email) || hintEmail);
      try { await driveApp.auth().signOut(); } catch (_) {}
      return tok;
    });
  }

  async function driveApiFetch(url, token, options = {}) {
    const headers = { ...(options.headers || {}), Authorization: `Bearer ${token}` };
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401) {
      driveTokenState = null;
      sessionStorage.removeItem(DRIVE_TOKEN_KEY);
      throw new Error('DRIVE_TOKEN_EXPIRED');
    }
    if (res.status === 403) {
      const txt = await res.text().catch(() => '');
      if (/accessNotConfigured|SERVICE_DISABLED|Drive API has not been used/.test(txt)) throw new Error('DRIVE_API_DISABLED');
      if (/storageQuotaExceeded/.test(txt)) throw new Error('DRIVE_QUOTA_FULL');
      if (/rateLimitExceeded|userRateLimitExceeded/i.test(txt)) throw new Error('DRIVE_RATE_LIMIT');
      // Drop the cached token so the next attempt asks Google for a new one
      driveTokenState = null;
      sessionStorage.removeItem(DRIVE_TOKEN_KEY);
      if (/insufficientPermissions|insufficientScopes|SCOPE_INSUFFICIENT|insufficient authentication scopes/i.test(txt)) throw new Error('DRIVE_SCOPE_MISSING');
      throw new Error('DRIVE_FORBIDDEN');
    }
    return res;
  }

  async function fetchDriveQuotaAndFile(token) {
    const [aboutRes, listRes] = await Promise.all([
      driveApiFetch('https://www.googleapis.com/drive/v3/about?fields=storageQuota,user', token),
      driveApiFetch(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${encodeURIComponent(`name='${DRIVE_BACKUP_NAME}' and trashed=false`)}&fields=files(id,name,size,modifiedTime,appProperties)&orderBy=modifiedTime%20desc&pageSize=3`, token)
    ]);

    if (aboutRes.ok) {
      const about = await aboutRes.json().catch(() => ({}));
      if (about.storageQuota) {
        driveMeta.quotaLimit = Number(about.storageQuota.limit || 0);
        driveMeta.quotaUsage = Number(about.storageQuota.usage || 0);
      }
      if (about.user && about.user.emailAddress) {
        driveMeta.email = about.user.emailAddress;
      }
    }

    // A failed list must not look like "no backup" (it would create a duplicate file)
    if (!listRes.ok) throw new Error('DRIVE_LIST_FAILED');
    let file = null;
    if (listRes.ok) {
      const list = await listRes.json().catch(() => ({}));
      if (Array.isArray(list.files) && list.files.length) {
        file = list.files[0];
        driveMeta.fileId = file.id;
        driveMeta.lastSizeBytes = Number(file.size || driveMeta.lastSizeBytes || 0);
        const modMs = Date.parse(file.modifiedTime || '');
        if (Number.isFinite(modMs)) driveMeta.lastBackupAt = modMs;
      }
    }
    persistDriveMeta();
    return file;
  }

  function showDriveConsentPreGuide() {
    return new Promise((resolve) => {
      let settled = false;
      let closeObs = null;
      const done = (val) => {
        if (settled) return;
        settled = true;
        if (closeObs) { try { closeObs.disconnect(); } catch (_) {} closeObs = null; }
        resolve(val);
      };
      U().openModal(
        L('Google Drive ব্যাকআপ অনুমতি', 'Google Drive Permission'),
        `
          <div class="no-translate" style="display:flex;flex-direction:column;gap:12px;">
            <div style="padding:12px 13px;border-radius:14px;background:rgba(37,99,235,0.08);border:1px solid rgba(37,99,235,0.22);font-size:0.84rem;line-height:1.5;color:var(--text);">
              ${L('পরের Google স্ক্রিনে নিরাপদে ব্যাকআপ সেভ করতে <strong>Google Drive-এর পাশের বক্সে অবশ্যই টিক (☑)</strong> দিয়ে <strong>Continue</strong> চাপুন:', 'On the next Google screen, please <strong>tick the Google Drive checkbox (☑)</strong> and tap <strong>Continue</strong>:')}
            </div>
            <div style="display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:12px;background:var(--surface-2);border:1.5px dashed #16a34a;">
              <span style="width:22px;height:22px;border-radius:6px;background:#16a34a;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:0.85rem;flex-shrink:0;">✓</span>
              <span style="font-size:0.79rem;color:var(--text);line-height:1.35;">
                See, create, and delete its own configuration data in your Google Drive.
              </span>
            </div>
            <div style="font-size:0.74rem;color:var(--text-muted);">
              ${L('অর্থলিপি আপনার ব্যক্তিগত ছবি বা ফাইল দেখতে পায় না—শুধু নিজের গোপন ব্যাকআপ ফোল্ডারে হিসাব রাখে।', 'Ortho Lipi cannot see your personal files—it only uses its own private backup folder.')}
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-secondary" id="v310-drv-guide-cancel" style="flex:0 0 auto;">
                ${L('বাতিল', 'Cancel')}
              </button>
              <button type="button" class="btn btn-primary btn-block" id="v310-drv-guide-go">
                ${L('বুঝেছি, Google Drive যুক্ত করুন', 'Got It, Connect Google Drive')}
              </button>
            </div>
          </div>
        `
      );
      const modalOv = document.getElementById('modal-overlay');
      const modalBody = document.getElementById('modal-body');
      if (modalOv || modalBody) {
        closeObs = new MutationObserver(() => {
          if ((modalOv && modalOv.classList.contains('hidden')) || !document.getElementById('v310-drv-guide-go')) {
            done(false);
          }
        });
        if (modalOv) closeObs.observe(modalOv, { attributes: true, attributeFilter: ['class'] });
        if (modalBody) closeObs.observe(modalBody, { childList: true });
      }
      setTimeout(() => {
        const btn = document.getElementById('v310-drv-guide-go');
        const cBtn = document.getElementById('v310-drv-guide-cancel');
        if (btn) {
          btn.onclick = () => {
            U().closeModal();
            done(true);
          };
        }
        if (cBtn) {
          cBtn.onclick = () => {
            U().closeModal();
            done(false);
          };
        }
      }, 30);
    });
  }

  function showDriveCheckboxMissingPrompt() {
    setTimeout(() => {
      U().openModal(
        L('Drive বক্সে টিক দেওয়া হয়নি!', 'Drive Permission Not Ticked!'),
        `
          <div class="no-translate" style="display:flex;flex-direction:column;gap:12px;">
            <div style="padding:12px;border-radius:13px;background:rgba(220,38,38,0.08);border:1px solid rgba(220,38,38,0.22);font-size:0.84rem;line-height:1.5;color:var(--text);">
              ${L('লগইন করার সময় <strong>Google Drive-এর পাশের খালি বক্সে টিক (☑)</strong> না দেওয়ায় Google ব্যাকআপ সেভ করতে দেয়নি।', 'Google blocked the backup because the <strong>Google Drive checkbox (☑)</strong> was left unchecked during sign-in.')}
            </div>
            <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:var(--surface-2);border:1.5px solid #16a34a;">
              <span style="width:22px;height:22px;border-radius:6px;background:#16a34a;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:0.85rem;flex-shrink:0;">✓</span>
              <span style="font-size:0.78rem;color:var(--text);">
                ${L('পরের স্ক্রিনে এই বক্সে টিক দিয়ে Continue চাপুন', 'Tick this box on the next screen and tap Continue')}
              </span>
            </div>
            <button type="button" class="btn btn-primary btn-block" id="v310-drv-retry-tick">
              ${L('আবার চেষ্টা করুন ও ☑ টিক দিন', 'Retry & Tick Permission Box')}
            </button>
          </div>
        `
      );
      setTimeout(() => {
        const rBtn = document.getElementById('v310-drv-retry-tick');
        if (rBtn) {
          rBtn.onclick = async () => {
            U().closeModal();
            await backupToGoogleDrive({ silent: false });
            openAccountCenterModal();
          };
        }
      }, 30);
    }, 120);
  }

  async function backupToGoogleDrive({ silent = false } = {}) {
    if (!navigator.onLine) {
      if (!silent) U().toast(L('ইন্টারনেট চালু করুন', 'Internet required'));
      return { ok: false, reason: 'offline' };
    }
    try {
      const token = await connectGoogleDrive({ silent });
      return await withExplicitNetwork(async () => {
        const existing = await fetchDriveQuotaAndFile(token);
        const snap = await buildLocalSnapshot();
        const jsonStr = JSON.stringify(snap);
        const checksum = await computeIntegrityHash(jsonStr);
        const packed = await gzipCompressBytes(jsonStr);

        const metadata = {
          name: DRIVE_BACKUP_NAME,
          mimeType: packed.gzipped ? 'application/gzip' : 'application/json',
          appProperties: {
            updatedAt: String(snap.updatedAt),
            checksum: String(checksum),
            gzipped: packed.gzipped ? '1' : '0',
            rawBytes: String(packed.rawBytes),
            totalItems: String(snap.totalItems)
          }
        };
        if (!existing || !existing.id) metadata.parents = ['appDataFolder'];

        const boundary = 'ortholipi_drive_' + Date.now().toString(36);
        const metaPart = new TextEncoder().encode(
          `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
          `--${boundary}\r\nContent-Type: ${metadata.mimeType}\r\n\r\n`
        );
        const tailPart = new TextEncoder().encode(`\r\n--${boundary}--`);

        const bodyBytes = new Uint8Array(metaPart.length + packed.bytes.length + tailPart.length);
        bodyBytes.set(metaPart, 0);
        bodyBytes.set(packed.bytes, metaPart.length);
        bodyBytes.set(tailPart, metaPart.length + packed.bytes.length);

        const isUpdate = Boolean(existing && existing.id);
        const uploadUrl = isUpdate
          ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existing.id)}?uploadType=multipart&fields=id,size,modifiedTime`
          : `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,size,modifiedTime`;

        const upRes = await driveApiFetch(uploadUrl, token, {
          method: isUpdate ? 'PATCH' : 'POST',
          headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
          body: bodyBytes
        });
        if (!upRes.ok) throw new Error('DRIVE_UPLOAD_FAILED');
        const upData = await upRes.json().catch(() => ({}));

        driveMeta.connected = true;
        driveMeta.fileId = upData.id || driveMeta.fileId;
        driveMeta.lastBackupAt = Date.now();
        driveMeta.lastSizeBytes = Number(upData.size || packed.bytes.length);
        driveMeta.lastRawBytes = packed.rawBytes;
        driveMeta.lastError = '';
        persistDriveMeta();

        pushSyncLog({
          type: 'manual',
          ok: true,
          sizeBytes: driveMeta.lastSizeBytes,
          detail: L('Google Drive ব্যাকআপ সম্পন্ন', 'Google Drive backup complete')
        });
        if (!silent) U().toast(L('Google Drive-এ সম্পূর্ণ ব্যাকআপ হয়েছে', 'Full backup saved to Google Drive'));
        return { ok: true, sizeBytes: driveMeta.lastSizeBytes };
      });
    } catch (err) {
      const m = String((err && err.message) || '');
      driveMeta.lastError = mapFirebaseError(m);
      if (m === 'DRIVE_SCOPE_MISSING' || m === 'DRIVE_FORBIDDEN') {
        driveMeta.connected = false;
        driveTokenState = null;
        try { sessionStorage.removeItem(DRIVE_TOKEN_KEY); } catch (_) {}
        try {
          const pl = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : {};
          if (pl.GoogleAuth && typeof pl.GoogleAuth.signOut === 'function') pl.GoogleAuth.signOut().catch(() => {});
        } catch (_) {}
      }
      persistDriveMeta();
      if (!silent) {
        if (m === 'DRIVE_SCOPE_MISSING') {
          showDriveCheckboxMissingPrompt();
        } else if (m === 'FILE_PROTOCOL_GOOGLE') U().toast(L('Google Drive ব্যাকআপ ওয়েব লিংক বা অ্যান্ড্রয়েড অ্যাপে কাজ করবে', 'Google Drive backup works on HTTPS web or Android APK'));
        else if (m === 'NATIVE_GOOGLE_UNAVAILABLE') U().toast(L('অ্যান্ড্রয়েড নেটিভ Google Drive ফেজ ৬ বিল্ডে চালু হবে', 'Native Google Drive activates in Phase 6 APK'));
        else U().toast(driveMeta.lastError);
      }
      return { ok: false, error: m };
    }
  }

  async function restoreFromGoogleDrive({ silent = false } = {}) {
    if (!navigator.onLine) {
      if (!silent) U().toast(L('ইন্টারনেট চালু করুন', 'Internet required'));
      return { ok: false, reason: 'offline' };
    }
    try {
      const token = await connectGoogleDrive({ silent });
      return await withExplicitNetwork(async () => {
        const file = await fetchDriveQuotaAndFile(token);
        if (!file || !file.id) {
          if (!silent) U().toast(L('Google Drive-এ এখনো কোনো ব্যাকআপ নেই', 'No backup found in Google Drive'));
          return { ok: false, reason: 'empty' };
        }
        const dlRes = await driveApiFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`, token);
        if (!dlRes.ok) throw new Error('DRIVE_DOWNLOAD_FAILED');
        const arrBuf = await dlRes.arrayBuffer();
        const bytes = new Uint8Array(arrBuf);
        const isGz = (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) || (file.appProperties && file.appProperties.gzipped === '1');
        const jsonStr = await gunzipBytesToString(bytes, isGz);

        if (file.appProperties && file.appProperties.checksum) {
          const gotHash = await computeIntegrityHash(jsonStr);
          if (gotHash !== file.appProperties.checksum) throw new Error('CHECKSUM_MISMATCH');
        }
        const parsed = JSON.parse(jsonStr);
        if (!parsed || !parsed.data || typeof parsed.data !== 'object') throw new Error('CHECKSUM_MISMATCH');

        await applySnapshotLocally(parsed.data, parsed.tombstones || {}, parsed.localPrefs || null);
        driveMeta.lastBackupAt = Number(parsed.updatedAt || Date.parse(file.modifiedTime || '') || Date.now());
        driveMeta.lastSizeBytes = bytes.length;
        driveMeta.lastError = '';
        persistDriveMeta();

        pushSyncLog({
          type: 'restore',
          ok: true,
          sizeBytes: bytes.length,
          detail: L('Google Drive থেকে রিস্টোর', 'Restored from Google Drive')
        });
        if (!silent) U().toast(L('Google Drive থেকে সব হিসাব ও রিসিট রিস্টোর হয়েছে', 'All records & receipts restored from Google Drive'));
        return { ok: true, updatedAt: driveMeta.lastBackupAt };
      });
    } catch (err) {
      const m = String((err && err.message) || '');
      driveMeta.lastError = mapFirebaseError(m);
      persistDriveMeta();
      if (!silent) {
        if (m === 'FILE_PROTOCOL_GOOGLE') U().toast(L('Google Drive রিস্টোর ওয়েব লিংক বা অ্যান্ড্রয়েড অ্যাপে কাজ করবে', 'Google Drive restore works on HTTPS web or Android APK'));
        else if (m === 'NATIVE_GOOGLE_UNAVAILABLE') U().toast(L('অ্যান্ড্রয়েড নেটিভ Google Drive ফেজ ৬ বিল্ডে চালু হবে', 'Native Google Drive activates in Phase 6 APK'));
        else U().toast(driveMeta.lastError);
      }
      return { ok: false, error: m };
    }
  }

  App.DriveBackup = {
    getMeta: () => ({ ...driveMeta }),
    connect: connectGoogleDrive,
    disconnect: disconnectGoogleDrive,
    backup: backupToGoogleDrive,
    restore: restoreFromGoogleDrive
  };

  /* =========================================================
     7. OFFLINE-FIRST AUTO SYNC, BACKOFF & MERGE ENGINE
     ========================================================= */
  let syncMeta = {
    lastSyncedAt: 0,
    lastRemoteAt: 0,
    lastSizeBytes: 0,
    pendingChanges: 0,
    dirty: false,
    status: 'guest',
    lastError: '',
    totalItems: 0,
    deviceCount: 0
  };
  try {
    const saved = JSON.parse(localStorage.getItem(SYNC_META_KEY) || 'null');
    if (saved) syncMeta = { ...syncMeta, ...saved };
  } catch (_) {}

  let tombstones = {};
  try {
    tombstones = JSON.parse(localStorage.getItem(TOMBSTONES_KEY) || '{}') || {};
  } catch (_) {}

  let pendingByStore = {};
  try {
    const pq = JSON.parse(localStorage.getItem(PENDING_QUEUE_KEY) || '{}');
    if (pq && typeof pq === 'object' && !Array.isArray(pq)) pendingByStore = pq;
  } catch (_) {}

  function persistPendingQueue() {
    try { localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(pendingByStore)); } catch (_) {}
  }

  function persistSyncMeta() {
    try { localStorage.setItem(SYNC_META_KEY, JSON.stringify(syncMeta)); } catch (_) {}
    if (!syncMeta.dirty && Number(syncMeta.pendingChanges || 0) === 0 && Object.keys(pendingByStore).length) {
      pendingByStore = {};
      persistPendingQueue();
    }
  }

  function persistTombstones() {
    const cutoff = Date.now() - (90 * 24 * 60 * 60 * 1000);
    Object.keys(tombstones).forEach((k) => {
      if (Number(tombstones[k]) < cutoff) delete tombstones[k];
    });
    localStorage.setItem(TOMBSTONES_KEY, JSON.stringify(tombstones));
  }

  function itemTimestamp(item) {
    if (!item || typeof item !== 'object') return 0;
    if (Number.isFinite(Number(item._updatedAt))) return Number(item._updatedAt);
    if (item.updatedAt) {
      const p = Date.parse(item.updatedAt);
      if (Number.isFinite(p)) return p;
    }
    if (item.createdAt) {
      const p = Date.parse(item.createdAt);
      if (Number.isFinite(p)) return p;
    }
    return 1;
  }

  function getItemPrimaryKey(storeName, item) {
    if (!item || typeof item !== 'object') return '';
    return storeName === 'settings' ? String(item.key || '') : String(item.id || '');
  }

  function mergeVaultSnapshots(localSnap, remoteSnap) {
    const stores = DB() ? DB().STORES : Object.keys((localSnap && localSnap.data) || {});
    const mergedTombstones = { ...(remoteSnap && remoteSnap.tombstones ? remoteSnap.tombstones : {}) };
    const locTombs = (localSnap && localSnap.tombstones) || {};
    Object.keys(locTombs).forEach((k) => {
      mergedTombstones[k] = Math.max(Number(mergedTombstones[k] || 0), Number(locTombs[k] || 0));
    });

    const mergedData = {};
    let changedLocally = false;
    let changedRemotely = false;

    for (const storeName of stores) {
      const locList = Array.isArray(localSnap && localSnap.data && localSnap.data[storeName]) ? localSnap.data[storeName] : [];
      const remList = Array.isArray(remoteSnap && remoteSnap.data && remoteSnap.data[storeName]) ? remoteSnap.data[storeName] : [];
      const locMap = new Map();
      const remMap = new Map();
      locList.forEach((it) => { const pk = getItemPrimaryKey(storeName, it); if (pk) locMap.set(pk, it); });
      remList.forEach((it) => { const pk = getItemPrimaryKey(storeName, it); if (pk) remMap.set(pk, it); });

      const allKeys = new Set([...locMap.keys(), ...remMap.keys()]);
      const out = [];
      allKeys.forEach((pk) => {
        const tombKey = `${storeName}::${pk}`;
        const delAt = Number(mergedTombstones[tombKey] || 0);
        const loc = locMap.get(pk);
        const rem = remMap.get(pk);
        const locTs = loc ? itemTimestamp(loc) : 0;
        const remTs = rem ? itemTimestamp(rem) : 0;

        if (delAt && delAt >= Math.max(locTs, remTs)) {
          if (loc) changedLocally = true;
          if (rem) changedRemotely = true;
          return;
        }
        if (loc && !rem) { out.push(loc); changedRemotely = true; }
        else if (!loc && rem) { out.push(rem); changedLocally = true; }
        else if (loc && rem) {
          if (remTs > locTs) { out.push(rem); changedLocally = true; }
          else if (locTs > remTs) { out.push(loc); changedRemotely = true; }
          else out.push(loc);
        }
      });
      mergedData[storeName] = out;
    }
    return { mergedData, mergedTombstones, changedLocally, changedRemotely };
  }

  const SYNCABLE_LS_KEYS = [
    'hisabpro_banner_lang_v2',
    'ortholipi_v30_web_wide',
    'ortholipi_v30_sync_prefs',
    'ortholipi_v30_profile_ext',
    'ortholipi_v308_home_widgets',
    'ortholipi_v303_ledger_prefs',
    'ortholipi_v35_income_sorter_v1',
    'ortholipi_v35_audit_chain_v1',
    'ortholipi_v35_fx_rates_v1'
  ];

  async function buildLocalSnapshot() {
    const exported = await DB().exportAllData();
    let totalItems = 0;
    DB().STORES.forEach((st) => {
      if (st !== 'settings' && Array.isArray(exported.data[st])) totalItems += exported.data[st].length;
    });
    const localPrefs = {};
    SYNCABLE_LS_KEYS.forEach((k) => {
      const v = localStorage.getItem(k);
      if (v !== null) localPrefs[k] = v;
    });
    return {
      app: 'HisabPro',
      schemaVersion: CURRENT_SCHEMA_VERSION,
      appVersion: window.APP_VERSION || '3.7.0',
      updatedAt: Date.now(),
      deviceId: getDeviceId(),
      totalItems,
      tombstones: { ...tombstones },
      localPrefs,
      data: exported.data
    };
  }

  async function dismissOnboardingAfterAuth() {
    if (S() && S().settings && !S().settings.onboardingDone) {
      try { await S().saveSetting('onboardingDone', true); } catch (_) {}
    }
    const ob = document.getElementById('onboarding-screen');
    if (ob) {
      ob.classList.add('hidden');
      ob.classList.remove('v370-ob-full');
      ob.setAttribute('aria-hidden', 'true');
    }
    const mo = document.getElementById('modal-overlay');
    if (mo) mo.style.zIndex = '';
  }

  async function applySnapshotLocally(dataObj, nextTombstones, localPrefs = null) {
    isInternalDbWrite = true;
    try {
      await DB().importAllData({ app: 'HisabPro', version: 4, data: dataObj });
      if (nextTombstones && typeof nextTombstones === 'object') {
        tombstones = { ...nextTombstones };
        persistTombstones();
      }
      const acctOnlyLs = ['ortholipi_v30_profile_ext', 'ortholipi_v308_home_widgets', 'ortholipi_v303_ledger_prefs'];
      acctOnlyLs.forEach((k) => {
        try { localStorage.removeItem(k); } catch (_) {}
      });
      if (localPrefs && typeof localPrefs === 'object') {
        SYNCABLE_LS_KEYS.forEach((k) => {
          if (typeof localPrefs[k] === 'string') localStorage.setItem(k, localPrefs[k]);
        });
      }
      try {
        const sp = JSON.parse(localStorage.getItem(SYNC_PREFS_KEY) || 'null');
        if (sp && typeof sp === 'object') {
          syncPrefs = { autoSync: sp.autoSync !== false, wifiOnly: Boolean(sp.wifiOnly) };
        }
      } catch (_) {}
      await S().loadAll();
      try { if (App.Mess && typeof App.Mess.resetState === 'function') App.Mess.resetState(); } catch (_) {}
      try { if (App.Tuition && typeof App.Tuition.resetState === 'function') App.Tuition.resetState(); } catch (_) {}
      try { if (App.Finance && typeof App.Finance.resetState === 'function') App.Finance.resetState(); } catch (_) {}
      try { if (App.SmartFinance && typeof App.SmartFinance.resetState === 'function') App.SmartFinance.resetState(); } catch (_) {}
      if (userSession && userSession.email) {
        await S().saveSetting('profileEmail', userSession.email);
        rememberAccountInSwitcher(userSession);
      }
      await dismissOnboardingAfterAuth();
      const restoredLang = (S().settings && S().settings.appLang === 'en') ? 'en' : 'bn';
      try {
        document.documentElement.setAttribute('lang', restoredLang);
        localStorage.setItem('ortholipi_lang_v1', restoredLang);
      } catch (_) {}
      if (App.I18n && typeof App.I18n.setLang === 'function') {
        try { await App.I18n.setLang(restoredLang); } catch (_) {}
      }
      if (App.UI) {
        App.UI.applyTheme();
        App.UI.refreshAll();
      }
      if (App.Design) {
        if (typeof App.Design.applyDisplayState === 'function') App.Design.applyDisplayState();
        if (typeof App.Design.syncNavLang === 'function') App.Design.syncNavLang();
        if (typeof App.Design.refreshAccountUI === 'function') App.Design.refreshAccountUI();
      }
    } finally {
      isInternalDbWrite = false;
    }
  }

  let isSyncing = false;
  let debounceTimer = null;
  let retryTimer = null;
  let retryCount = 0;
  let changeSeq = 0;

  function scheduleAutoSync(delayMs = 4000) {
    if (!App.CloudAuth.isSignedIn() || !syncPrefs.autoSync) return;
    if (!App.Flags.isEnabled('cloudSync')) return;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      syncNow({ manual: false, mode: 'smart', silent: true });
    }, delayMs);
  }

  function scheduleRetry() {
    if (retryCount >= 3 || !syncPrefs.autoSync || !App.CloudAuth.isSignedIn()) return;
    const delays = [15000, 45000, 120000];
    const wait = delays[retryCount] || 120000;
    retryCount += 1;
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => {
      if (navigator.onLine && App.CloudAuth.isSignedIn() && syncPrefs.autoSync) {
        syncNow({ manual: false, mode: 'smart', silent: true });
      }
    }, wait);
  }

  function markLocalChange(storeName = '') {
    changeSeq += 1;
    syncMeta.dirty = true;
    syncMeta.pendingChanges = Math.max(1, Number(syncMeta.pendingChanges || 0) + 1);
    if (storeName && typeof storeName === 'string') {
      pendingByStore[storeName] = (Number(pendingByStore[storeName]) || 0) + 1;
      persistPendingQueue();
    }
    if (App.CloudAuth.isSignedIn()) {
      if (!navigator.onLine || isZeroNetwork()) syncMeta.status = 'offline';
      else if (syncPrefs.wifiOnly && isMeteredCellular()) syncMeta.status = 'wifi';
      else syncMeta.status = 'pending';
    }
    persistSyncMeta();
    updateSyncIndicators();
    scheduleAutoSync(4000);
  }

  function installDbSyncHooks() {
    if (!DB() || DB()._v30SyncHooked) return;
    DB()._v30SyncHooked = true;

    const origPut = DB().put.bind(DB());
    DB().put = async function (storeName, item) {
      if (!isInternalDbWrite && item && typeof item === 'object') {
        item._updatedAt = Date.now();
        const pk = getItemPrimaryKey(storeName, item);
        if (pk && tombstones[`${storeName}::${pk}`]) {
          delete tombstones[`${storeName}::${pk}`];
          persistTombstones();
        }
      }
      const res = await origPut(storeName, item);
      if (!isInternalDbWrite) markLocalChange(storeName);
      return res;
    };

    const origDel = DB().delete.bind(DB());
    DB().delete = async function (storeName, key) {
      const res = await origDel(storeName, key);
      if (!isInternalDbWrite && key != null) {
        tombstones[`${storeName}::${String(key)}`] = Date.now();
        persistTombstones();
        markLocalChange(storeName);
      }
      return res;
    };

    const origImport = DB().importAllData.bind(DB());
    DB().importAllData = async function (payload) {
      const res = await origImport(payload);
      if (!isInternalDbWrite) markLocalChange('import');
      return res;
    };
  }
  installDbSyncHooks();

  async function fetchCloudMeta(uid, token) {
    const res = await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}/meta.json?auth=${encodeURIComponent(token)}`, { cache: 'no-store' });
    if (res.status === 401 || res.status === 403) throw new Error('PERMISSION_DENIED');
    if (!res.ok) throw new Error('META_FETCH_FAILED');
    return await res.json();
  }

  async function fetchRevokedSelf(uid, token) {
    try {
      const res = await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}/revokedDevices/${encodeURIComponent(getDeviceId())}.json?auth=${encodeURIComponent(token)}`, { cache: 'no-store' });
      if (!res.ok) return 0;
      const val = await res.json();
      return Number(val || 0);
    } catch (_) {
      return 0;
    }
  }

  async function fetchCloudSnapshot(uid, token) {
    const res = await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}/snapshot.json?auth=${encodeURIComponent(token)}`, { cache: 'no-store' });
    if (res.status === 401 || res.status === 403) throw new Error('PERMISSION_DENIED');
    if (!res.ok) throw new Error('SNAPSHOT_FETCH_FAILED');
    const raw = await res.json();
    if (!raw) return null;

    if (raw.data && !raw._v) return raw;

    let encoded = '';
    if (raw.chunked && Number(raw.chunkCount) > 0) {
      const count = Number(raw.chunkCount);
      const parts = [];
      for (let i = 0; i < count; i += 1) {
        const cRes = await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}/chunks/c${i}.json?auth=${encodeURIComponent(token)}`, { cache: 'no-store' });
        if (!cRes.ok) throw new Error('SNAPSHOT_FETCH_FAILED');
        const cVal = await cRes.json();
        if (typeof cVal !== 'string') throw new Error('CHECKSUM_MISMATCH');
        parts.push(cVal);
      }
      encoded = parts.join('');
    } else if (typeof raw.payload === 'string') {
      encoded = raw.payload;
    } else {
      return raw;
    }

    const bytes = base64ToBytes(encoded);
    const jsonStr = await gunzipBytesToString(bytes, raw.encoding === 'gzip-b64');
    if (raw.checksum) {
      const gotHash = await computeIntegrityHash(jsonStr);
      if (gotHash !== raw.checksum) throw new Error('CHECKSUM_MISMATCH');
    }
    return JSON.parse(jsonStr);
  }

  async function pushCloudVault(uid, token, snap) {
    const snapJson = JSON.stringify(snap);
    const rawBytes = byteLengthOf(snapJson);
    const checksum = await computeIntegrityHash(snapJson);
    const packed = await gzipCompressBytes(snapJson);
    const encoded = bytesToBase64(packed.bytes);
    const compressedBytes = packed.bytes.length;

    if (compressedBytes > CLOUD_MAX_COMPRESSED_BYTES) throw new Error('VAULT_TOO_LARGE');

    const isChunked = encoded.length > CLOUD_CHUNK_SIZE;
    let envelope;
    if (isChunked) {
      const chunks = [];
      for (let i = 0; i < encoded.length; i += CLOUD_CHUNK_SIZE) {
        chunks.push(encoded.slice(i, i + CLOUD_CHUNK_SIZE));
      }
      for (let i = 0; i < chunks.length; i += 1) {
        const cRes = await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}/chunks/c${i}.json?auth=${encodeURIComponent(token)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(chunks[i])
        });
        if (cRes.status === 401 || cRes.status === 403) throw new Error('PERMISSION_DENIED');
        if (!cRes.ok) throw new Error('SNAPSHOT_PUSH_FAILED');
      }
      envelope = {
        _v: 2,
        chunked: true,
        chunkCount: chunks.length,
        encoding: packed.gzipped ? 'gzip-b64' : 'raw-b64',
        checksum,
        rawBytes,
        compressedBytes,
        updatedAt: snap.updatedAt
      };
    } else {
      envelope = {
        _v: 2,
        chunked: false,
        encoding: packed.gzipped ? 'gzip-b64' : 'raw-b64',
        checksum,
        rawBytes,
        compressedBytes,
        updatedAt: snap.updatedAt,
        payload: encoded
      };
    }

    const resSnap = await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}/snapshot.json?auth=${encodeURIComponent(token)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(envelope)
    });
    if (resSnap.status === 401 || resSnap.status === 403) throw new Error('PERMISSION_DENIED');
    if (!resSnap.ok) throw new Error('SNAPSHOT_PUSH_FAILED');

    const existingMeta = await fetchCloudMeta(uid, token).catch(() => ({})) || {};
    const meta = {
      ...existingMeta,
      updatedAt: snap.updatedAt,
      deviceId: snap.deviceId,
      appVersion: snap.appVersion,
      schemaVersion: snap.schemaVersion,
      totalItems: snap.totalItems,
      sizeBytes: compressedBytes,
      rawBytes,
      txCount: Array.isArray(snap.data && snap.data.transactions) ? snap.data.transactions.length : 0,
      email: (userSession && userSession.email) || ''
    };
    const resMeta = await fetch(`${FIREBASE_DB_URL}/userVaults/${encodeURIComponent(uid)}/meta.json?auth=${encodeURIComponent(token)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(meta)
    });
    if (!resMeta.ok) throw new Error('META_PUSH_FAILED');
    return meta;
  }

  async function syncNow({ manual = false, mode = 'smart', silent = false } = {}) {
    if (!App.CloudAuth.isSignedIn()) {
      syncMeta.status = 'guest';
      updateSyncIndicators();
      return { ok: false, reason: 'guest' };
    }
    if (!App.Flags.isEnabled('cloudSync')) {
      if (!silent) U().toast(L('সিঙ্ক সাময়িকভাবে বন্ধ আছে', 'Sync is temporarily paused'));
      return { ok: false, reason: 'disabled' };
    }
    if (!manual && !syncPrefs.autoSync) return { ok: false, reason: 'paused' };
    if (!manual && syncPrefs.wifiOnly && isMeteredCellular()) {
      syncMeta.status = 'wifi';
      persistSyncMeta();
      updateSyncIndicators();
      return { ok: false, reason: 'wifi_only' };
    }
    if (!manual && isZeroNetwork()) {
      syncMeta.status = 'offline';
      updateSyncIndicators();
      return { ok: false, reason: 'zero_net' };
    }
    if (!navigator.onLine) {
      syncMeta.status = 'offline';
      persistSyncMeta();
      updateSyncIndicators();
      if (!silent) U().toast(L('অফলাইন — ইন্টারনেট এলেই সিঙ্ক হবে', 'Offline — will sync once online'));
      return { ok: false, reason: 'offline' };
    }
    if (isSyncing) return { ok: false, reason: 'busy' };

    isSyncing = true;
    const seqAtStart = changeSeq;
    syncMeta.status = 'syncing';
    syncMeta.lastError = '';
    updateSyncIndicators();

    const run = async () => {
      const token = await getActiveIdToken();
      if (!token) throw new Error('AUTH_EXPIRED');
      const uid = userSession.uid;

      const [remoteMeta, selfRevokedAt] = await Promise.all([
        fetchCloudMeta(uid, token),
        fetchRevokedSelf(uid, token)
      ]);
      const signedAt = Number((userSession && userSession.signedInAt) || 0);
      if ((selfRevokedAt && selfRevokedAt >= signedAt) || (remoteMeta && Number(remoteMeta.globalRevokeBefore || 0) > signedAt)) {
        await forceLocalSignOut(L('অন্য ডিভাইস থেকে লগআউট করা হয়েছে', 'Signed out from another device'));
        return { ok: false, reason: 'revoked' };
      }

      if (mode === 'restore') {
        const remoteSnap = await fetchCloudSnapshot(uid, token);
        if (!remoteSnap || !remoteSnap.data) {
          if (!silent) U().toast(L('ক্লাউডে কোনো ব্যাকআপ পাওয়া যায়নি', 'No cloud backup found'));
          syncMeta.status = 'synced';
          persistSyncMeta();
          return { ok: true, action: 'empty' };
        }
        const sz = byteLengthOf(JSON.stringify(remoteSnap));
        await applySnapshotLocally(remoteSnap.data, remoteSnap.tombstones || {}, remoteSnap.localPrefs || null);
        syncMeta.lastSyncedAt = Date.now();
        syncMeta.lastRemoteAt = Number(remoteSnap.updatedAt || Date.now());
        syncMeta.lastSizeBytes = sz;
        syncMeta.totalItems = Number(remoteSnap.totalItems || 0);
        syncMeta.pendingChanges = 0;
        syncMeta.dirty = false;
        syncMeta.status = 'synced';
        persistSyncMeta();
        pushSyncLog({ type: 'restore', ok: true, sizeBytes: sz });
        await registerCurrentDevice(uid, token).catch(() => {});
        if (!silent) U().toast(L('ক্লাউড থেকে রিস্টোর সম্পন্ন', 'Restored from cloud'));
        return { ok: true, action: 'restored' };
      }

      if (mode === 'push') {
        const localSnap = await buildLocalSnapshot();
        const meta = await pushCloudVault(uid, token, localSnap);
        syncMeta.lastSyncedAt = Date.now();
        syncMeta.lastRemoteAt = meta.updatedAt;
        syncMeta.lastSizeBytes = meta.sizeBytes;
        syncMeta.totalItems = meta.totalItems;
        syncMeta.pendingChanges = 0;
        syncMeta.dirty = false;
        syncMeta.status = 'synced';
        persistSyncMeta();
        pushSyncLog({ type: manual ? 'manual' : 'auto', ok: true, sizeBytes: meta.sizeBytes });
        await registerCurrentDevice(uid, token).catch(() => {});
        if (!silent) U().toast(L('সিঙ্ক সম্পন্ন হয়েছে', 'Synced successfully'));
        return { ok: true, action: 'pushed' };
      }

      const hasRemote = Boolean(remoteMeta && remoteMeta.updatedAt);
      const remoteNewer = hasRemote && Number(remoteMeta.updatedAt) !== Number(syncMeta.lastRemoteAt || 0);

      if (!hasRemote) {
        const localSnap = await buildLocalSnapshot();
        const meta = await pushCloudVault(uid, token, localSnap);
        syncMeta.lastSyncedAt = Date.now();
        syncMeta.lastRemoteAt = meta.updatedAt;
        syncMeta.lastSizeBytes = meta.sizeBytes;
        syncMeta.totalItems = meta.totalItems;
        syncMeta.pendingChanges = 0;
        syncMeta.dirty = false;
        syncMeta.status = 'synced';
        persistSyncMeta();
        pushSyncLog({ type: manual ? 'manual' : 'auto', ok: true, sizeBytes: meta.sizeBytes });
        await registerCurrentDevice(uid, token).catch(() => {});
        if (!silent) U().toast(L('সিঙ্ক সম্পন্ন হয়েছে', 'Synced successfully'));
        return { ok: true, action: 'initial_push' };
      }

      if (remoteNewer) {
        // Download first, then snapshot: entries added during the download must survive the merge
        const remoteSnap = await fetchCloudSnapshot(uid, token);
        const localSnap = await buildLocalSnapshot();
        let sz = Number(remoteMeta.sizeBytes || 0);
        if (remoteSnap && remoteSnap.data) {
          const merged = mergeVaultSnapshots(localSnap, remoteSnap);
          if (merged.changedLocally) await applySnapshotLocally(merged.mergedData, merged.mergedTombstones, remoteSnap.localPrefs || null);
          else { tombstones = merged.mergedTombstones; persistTombstones(); }

          if (syncMeta.dirty || merged.changedRemotely) {
            const nextSnap = await buildLocalSnapshot();
            nextSnap.tombstones = merged.mergedTombstones;
            const meta = await pushCloudVault(uid, token, nextSnap);
            syncMeta.lastRemoteAt = meta.updatedAt;
            syncMeta.lastSizeBytes = meta.sizeBytes;
            syncMeta.totalItems = meta.totalItems;
            sz = meta.sizeBytes;
          } else {
            syncMeta.lastRemoteAt = Number(remoteMeta.updatedAt);
            syncMeta.lastSizeBytes = sz || byteLengthOf(JSON.stringify(remoteSnap));
            syncMeta.totalItems = Number(remoteMeta.totalItems || localSnap.totalItems);
          }
          pushSyncLog({ type: 'merge', ok: true, sizeBytes: sz });
        }
        syncMeta.lastSyncedAt = Date.now();
        syncMeta.pendingChanges = 0;
        syncMeta.dirty = false;
        syncMeta.status = 'synced';
        persistSyncMeta();
        await registerCurrentDevice(uid, token).catch(() => {});
        if (!silent) U().toast(L('সব ডিভাইস সিঙ্ক হয়েছে', 'All devices synced'));
        return { ok: true, action: 'merged' };
      }

      if (syncMeta.dirty || manual) {
        const localSnap = await buildLocalSnapshot();
        const meta = await pushCloudVault(uid, token, localSnap);
        syncMeta.lastSyncedAt = Date.now();
        syncMeta.lastRemoteAt = meta.updatedAt;
        syncMeta.lastSizeBytes = meta.sizeBytes;
        syncMeta.totalItems = meta.totalItems;
        syncMeta.pendingChanges = 0;
        syncMeta.dirty = false;
        syncMeta.status = 'synced';
        persistSyncMeta();
        pushSyncLog({ type: manual ? 'manual' : 'auto', ok: true, sizeBytes: meta.sizeBytes });
        await registerCurrentDevice(uid, token).catch(() => {});
        if (!silent) U().toast(L('সিঙ্ক সম্পন্ন হয়েছে', 'Synced successfully'));
        return { ok: true, action: 'pushed' };
      }

      syncMeta.status = 'synced';
      syncMeta.lastSyncedAt = Date.now();
      if (remoteMeta.sizeBytes) syncMeta.lastSizeBytes = Number(remoteMeta.sizeBytes);
      persistSyncMeta();
      await registerCurrentDevice(uid, token).catch(() => {});
      return { ok: true, action: 'up_to_date' };
    };

    try {
      const result = manual ? await withExplicitNetwork(run) : await run();
      if (result && result.ok) {
        retryCount = 0;
        clearTimeout(retryTimer);
      }
      return result;
    } catch (err) {
      const friendly = mapFirebaseError(err && err.message);
      syncMeta.status = 'error';
      syncMeta.lastError = friendly;
      persistSyncMeta();
      pushSyncLog({ type: 'error', ok: false, detail: friendly });
      if (!silent) U().toast(friendly);
      else scheduleRetry();
      return { ok: false, error: friendly };
    } finally {
      isSyncing = false;
      // Records saved while this sync was running still need to be uploaded
      if (changeSeq !== seqAtStart) {
        syncMeta.dirty = true;
        syncMeta.pendingChanges = Math.max(1, Number(syncMeta.pendingChanges || 0));
        if (syncMeta.status === 'synced') syncMeta.status = 'pending';
        persistSyncMeta();
        scheduleAutoSync(4000);
      }
      updateSyncIndicators();
      if (S() && S().activeTab === 'more' && document.getElementById('v30-cloud-account-card')) {
        renderCloudSettingsCard();
      }
    }
  }

  async function countUserLocalRecords() {
    const storesToCount = [
      'transactions', 'recurring', 'debts', 'budgets', 'savings', 'notes', 'tasks', 'bazarList',
      'tuitionStudents', 'tuitionClasses', 'tuitionPayments', 'tuitionExtras',
      'messMembers', 'messMeals', 'messDeposits', 'messBazar', 'messFixedBills'
    ];
    let total = 0;
    for (const st of storesToCount) {
      try {
        const rows = await DB().getAll(st);
        if (Array.isArray(rows)) total += rows.length;
      } catch (_) {}
    }
    const walChanged = (S().wallets || []).some((w) => Number(w.initialBalance || 0) !== 0);
    if (walChanged) total += 1;
    return total;
  }

  async function handlePostAuthMerge() {
    if (!App.CloudAuth.isSignedIn()) return;
    const localCount = await countUserLocalRecords();

    let remoteMeta = null;
    try {
      remoteMeta = await withExplicitNetwork(async () => {
        const token = await getActiveIdToken();
        return await fetchCloudMeta(userSession.uid, token);
      });
    } catch (err) {
      U().toast(mapFirebaseError(err && err.message));
      return;
    }

    let driveFile = null;
    const freshDriveTok = getFreshDriveToken();
    if (freshDriveTok && navigator.onLine) {
      try {
        driveFile = await withExplicitNetwork(() => fetchDriveQuotaAndFile(freshDriveTok));
      } catch (_) {}
    }

    const remoteCount = Number((remoteMeta && remoteMeta.totalItems) || 0);
    const remoteAt = Number((remoteMeta && remoteMeta.updatedAt) || 0);
    const driveAt = driveFile
      ? Number((driveFile.appProperties && driveFile.appProperties.updatedAt) || Date.parse(driveFile.modifiedTime || '') || 0)
      : 0;

    if (localCount === 0) {
      if (driveFile && driveAt > remoteAt) {
        const dRes = await restoreFromGoogleDrive({ silent: false });
        if (dRes && dRes.ok) {
          await syncNow({ manual: true, mode: 'push', silent: true });
          return;
        }
      }
      if (remoteAt > 0) {
        await syncNow({ manual: true, mode: 'restore', silent: false });
        return;
      }
      if (driveFile) {
        await restoreFromGoogleDrive({ silent: false });
        return;
      }
    }

    if (!remoteMeta || !remoteAt) {
      await dismissOnboardingAfterAuth();
      await syncNow({ manual: true, mode: 'push', silent: false });
      if (App.Design && typeof App.Design.refreshAccountUI === 'function') App.Design.refreshAccountUI();
      if (freshDriveTok && !driveFile) backupToGoogleDrive({ silent: true });
      return;
    }

    openV30Modal(
      L('ডেটা সমন্বয়', 'Merge Data'),
      `
        <div class="v30-field-note">${L('ফোন ও ক্লাউড—দুই জায়গাতেই হিসাব আছে। কীভাবে রাখবেন বেছে নিন:', 'Records exist on both this device and cloud.')}</div>
        <div class="v30-sync-stats" style="grid-template-columns:1fr 1fr;margin-top:0;">
          <div class="v30-stat-box">
            <div class="v30-stat-val">${U().toDigits(localCount)}</div>
            <div class="v30-stat-lbl">${L('এই ফোন', 'This Device')}</div>
          </div>
          <div class="v30-stat-box">
            <div class="v30-stat-val">${U().toDigits(remoteCount)}</div>
            <div class="v30-stat-lbl">${L('ক্লাউড', 'Cloud')}</div>
          </div>
        </div>
        <div>
          <button type="button" class="v30-merge-opt is-primary" id="v30-merge-smart">
            <div class="v30-merge-opt-ico">${svgIcon('merge', '')}</div>
            <div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-weight:700;font-size:0.89rem;"><span>${L('একসাথে মার্জ করুন', 'Merge Both')}</span><span class="v361-rec-badge">${L('রেকমেন্ডেড', 'Recommended')}</span></div>
              <div class="setting-sub">${L('কোনো হিসাব হারাবে না', 'Keep everything from both sides')}</div>
            </div>
          </button>
          <button type="button" class="v30-merge-opt" id="v30-merge-restore">
            <div class="v30-merge-opt-ico">${svgIcon('download', '')}</div>
            <div>
              <div style="font-weight:700;font-size:0.89rem;">${L('ক্লাউড রিস্টোর করুন', 'Use Cloud Only')}</div>
              <div class="setting-sub">${L('এই ফোনের ডেটা বদলে ক্লাউডের হিসাব আসবে', 'Replace local data with cloud')}</div>
            </div>
          </button>
          <button type="button" class="v30-merge-opt" id="v30-merge-push">
            <div class="v30-merge-opt-ico">${svgIcon('upload', '')}</div>
            <div>
              <div style="font-weight:700;font-size:0.89rem;">${L('এই ফোনের ডেটা রাখুন', 'Use Device Only')}</div>
              <div class="setting-sub">${L('ক্লাউডে এই ফোনের হিসাব সেভ হবে', 'Overwrite cloud with local data')}</div>
            </div>
          </button>
        </div>
      `
    );

    const runChoice = async (mode) => {
      U().closeModal();
      await dismissOnboardingAfterAuth();
      syncMeta.lastRemoteAt = 0;
      await syncNow({ manual: true, mode, silent: false });
      if (S() && S().activeTab === 'more' && App.Tools) App.Tools.renderMore();
    };
    document.getElementById('v30-merge-smart').onclick = () => runChoice('smart');
    document.getElementById('v30-merge-restore').onclick = () => runChoice('restore');
    document.getElementById('v30-merge-push').onclick = () => runChoice('push');
  }

  App.CloudSync = {
    syncNow,
    mergeVaultSnapshots,
    getStatus: () => ({ ...syncMeta }),
    getSyncPrefs: () => ({ ...syncPrefs }),
    setSyncPrefs: (patch) => {
      if (!patch || typeof patch !== 'object') return;
      if (patch.autoSync !== undefined) syncPrefs.autoSync = Boolean(patch.autoSync);
      if (patch.wifiOnly !== undefined) syncPrefs.wifiOnly = Boolean(patch.wifiOnly);
      saveSyncPrefs();
      updateSyncIndicators();
    },
    getPendingQueue: () => ({ ...pendingByStore }),
    getSyncLog: () => syncLog.slice(),
    openSyncHistoryView,
    formatSyncTime,
    scheduleAutoSync,
    markDirty: markLocalChange
  };

  /* =========================================================
     8. HEADER STATUS, SETTINGS CARD & DESKTOP WIDE IN APPEARANCE
     ========================================================= */
  function getStatusMeta() {
    if (!App.CloudAuth.isSignedIn()) {
      return { cls: 'is-guest', icon: 'cloud', label: L('গেস্ট', 'Guest'), pillCls: '' };
    }
    if (isSyncing || syncMeta.status === 'syncing') {
      return { cls: 'is-syncing', icon: 'sync', spin: true, label: L('সিঙ্ক হচ্ছে', 'Syncing'), pillCls: 'info' };
    }
    if (syncMeta.status === 'error') {
      return { cls: 'is-error', icon: 'cloudAlert', label: L('ত্রুটি', 'Error'), pillCls: 'err' };
    }
    const pCnt = Number(syncMeta.pendingChanges || 0);
    if (!navigator.onLine || syncMeta.status === 'offline' || isZeroNetwork()) {
      const lbl = pCnt > 0
        ? (isEn() ? `${pCnt} pending` : `${U().toDigits(pCnt)}টি বাকি`)
        : L('অফলাইন', 'Offline');
      return { cls: 'is-offline', icon: 'cloudOff', label: lbl, pillCls: pCnt > 0 ? 'warn' : '' };
    }
    if (syncPrefs.wifiOnly && isMeteredCellular() && (syncMeta.dirty || pCnt > 0)) {
      return { cls: 'is-wifi', icon: 'wifi', label: L('Wi-Fi অপেক্ষমাণ', 'Waiting for Wi-Fi'), pillCls: 'info' };
    }
    if (syncMeta.dirty || pCnt > 0 || syncMeta.status === 'pending') {
      const lbl = pCnt > 0
        ? (isEn() ? `${pCnt} pending` : `${U().toDigits(pCnt)}টি বাকি`)
        : L('অপেক্ষমাণ', 'Pending');
      return { cls: 'is-pending', icon: 'cloudUpload', label: lbl, pillCls: 'warn' };
    }
    return { cls: 'is-synced', icon: 'cloudCheck', label: L('সিঙ্কড', 'Synced'), pillCls: 'ok' };
  }

  function injectHeaderSyncButton() {
    const rightBar = document.querySelector('.app-bar-right');
    if (!rightBar || document.getElementById('v30-sync-status-btn')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'v30-sync-status-btn';
    btn.className = 'icon-btn glass-btn v30-sync-btn';
    btn.setAttribute('aria-label', L('অ্যাকাউন্ট ও সিঙ্ক', 'Account & Sync'));
    btn.onclick = () => {
      if (App.CloudAuth.isSignedIn()) openAccountCenterModal();
      else openAuthModal('signin');
    };
    const searchBtn = document.getElementById('universal-search-btn');
    if (searchBtn && searchBtn.parentNode === rightBar) rightBar.insertBefore(btn, searchBtn);
    else rightBar.insertBefore(btn, rightBar.firstChild);
    updateSyncIndicators();
  }

  function updateSyncIndicators() {
    const btn = document.getElementById('v30-sync-status-btn');
    if (!btn) return;
    const st = getStatusMeta();
    btn.title = st.label;
    btn.innerHTML = `${svgIcon(st.icon, st.spin ? 'ui-svg v30-spin' : 'ui-svg')}<span class="v30-sync-dot ${st.cls}"></span>`;
  }

  function renderAvatarHTML(user, isEmerald = false) {
    const appAvatar = safeAvatarUrl(S() && S().settings && S().settings.profileAvatar);
    const pic = appAvatar || safeAvatarUrl(user && user.photoURL);
    const name = (S() && S().settings && S().settings.profileName) || (user && (user.displayName || user.email)) || 'U';
    const initial = String(name).trim().charAt(0).toUpperCase() || 'U';
    return `
      <div class="v30-avatar-circle ${isEmerald ? 'is-emerald' : ''}">
        ${pic ? `<img src="${U().escapeHtml(pic)}" alt="" referrerpolicy="no-referrer" data-i="${U().escapeHtml(initial)}" onerror="this.replaceWith(this.dataset.i)" />` : U().escapeHtml(initial)}
      </div>
    `;
  }

  function getProfileMetaBits() {
    const st = (S() && S().settings) || {};
    const en = isEn();
    const gMap = { 'পুরুষ': 'Male', 'নারী': 'Female', 'অন্যান্য': 'Other' };
    const pMap = {
      'শিক্ষার্থী': 'Student', 'চাকরিজীবী': 'Job Holder', 'ব্যবসায়ী': 'Business',
      'শিক্ষক': 'Teacher', 'ফ্রিল্যান্সার': 'Freelancer', 'গৃহিণী': 'Homemaker', 'অন্যান্য': 'Other'
    };
    return [
      en ? (gMap[st.profileGender] || st.profileGender) : st.profileGender,
      st.profileAge ? (en ? `${st.profileAge} yrs` : `${U().toDigits(st.profileAge)} বছর`) : '',
      en ? (pMap[st.profileProfession] || st.profileProfession) : st.profileProfession,
      st.profileBlood ? (en ? `Blood: ${st.profileBlood}` : `রক্ত: ${st.profileBlood}`) : '',
      en && st.profileDistrict && App.I18n && typeof App.I18n.t === 'function' ? App.I18n.t(st.profileDistrict) : st.profileDistrict
    ].filter(Boolean);
  }

  function renderCloudSettingsCard() {
    const more = document.getElementById('view-more');
    if (!more) return;

    const existing = document.getElementById('v30-cloud-account-card');
    if (existing) existing.remove();

    /* Hide original duplicate profile card without removing it from DOM (keeps other scripts intact) */
    const firstOrigCard = more.querySelector(':scope > .card');
    if (firstOrigCard && firstOrigCard.querySelector('[onclick*="openProfileModal"]')) {
      firstOrigCard.classList.add('v30-orig-profile-hidden');
    } else if (firstOrigCard && firstOrigCard.getAttribute('onclick') && firstOrigCard.getAttribute('onclick').includes('openProfileModal')) {
      firstOrigCard.classList.add('v30-orig-profile-hidden');
    }

    const user = App.CloudAuth.getUser();
    const settings = (S() && S().settings) || {};
    const st = getStatusMeta();
    const pic = safeAvatarUrl(settings.profileAvatar) || safeAvatarUrl(user && user.photoURL);
    const displayName = (settings.profileName && settings.profileName !== 'ব্যবহারকারী')
      ? settings.profileName
      : ((user && (user.displayName || user.email)) || L('ব্যবহারকারী', 'User'));
    const initial = String(displayName).trim().charAt(0).toUpperCase() || 'U';
    const rawBio = settings.profileBio || '';
    const bio = (!rawBio || rawBio === 'আমার ব্যক্তিগত হিসাব খাতা') ? L('আমার ব্যক্তিগত হিসাব খাতা', 'My Personal Finance Ledger') : rawBio;
    const chips = getProfileMetaBits();

    const icoTone = !user ? ''
      : (st.cls === 'is-synced' ? 'is-ok'
        : (st.cls === 'is-error' ? 'is-err'
          : (st.cls === 'is-syncing' || st.cls === 'is-wifi' ? 'is-info'
            : (st.cls === 'is-pending' ? 'is-warn' : ''))));

    const cloudSection = !user ? `
      <div class="v30-cloud-strip" onclick="App.CloudAuth.openAuthModal('signin')">
        <div class="v30-cloud-strip-ico">${svgIcon('cloudUpload', '')}</div>
        <div class="v30-cloud-strip-meta">
          <div class="v30-cloud-strip-top">
            <span class="v30-cloud-strip-email">${L('ক্লাউড ব্যাকআপ বন্ধ', 'Cloud backup off')}</span>
          </div>
          <div class="v30-cloud-strip-sub">${L('ফোন বদলালেও হিসাব রাখতে লগইন করুন', 'Sign in to keep data across devices')}</div>
        </div>
        <button type="button" class="btn v30-btn-sync v30-guest-login-btn" onclick="event.stopPropagation();App.CloudAuth.openAuthModal('signin')">
          ${L('লগইন', 'Sign In')}
        </button>
      </div>
    ` : `
      <div class="v30-cloud-strip" onclick="App.CloudAuth.openAccountCenterModal()">
        <div class="v30-cloud-strip-ico ${icoTone}">
          ${svgIcon(st.icon, st.spin ? 'v30-spin' : '')}
        </div>
        <div class="v30-cloud-strip-meta">
          <div class="v30-cloud-strip-top">
            <span class="v30-cloud-strip-email">${U().escapeHtml(user.email)}</span>
            <span class="v30-pill ${st.pillCls}">${st.label}</span>
          </div>
          <div class="v30-cloud-strip-sub">${L('সর্বশেষ সিঙ্ক:', 'Last synced:')} ${formatSyncTime(syncMeta.lastSyncedAt)}</div>
        </div>
        <span class="v30-chev">${svgIcon('chevRight', '')}</span>
      </div>
      <div class="v30-cloud-actions v30-cloud-actions-compact">
        <button type="button" class="btn v30-btn-sync" onclick="App.CloudSync.syncNow({ manual: true, mode: 'smart' })">
          ${svgIcon('sync', isSyncing ? 'v30-spin' : '')}
          <span>${L('সিঙ্ক', 'Sync')}</span>
        </button>
        <button type="button" class="btn v30-btn-neutral" onclick="App.CloudAuth.openAccountCenterModal()">
          ${svgIcon('shield', '')}
          <span>${L('ম্যানেজ', 'Manage')}</span>
        </button>
      </div>
    `;

    const card = document.createElement('div');
    card.id = 'v30-cloud-account-card';
    card.className = `v30-cloud-card v30-unified-card no-translate ${user ? 'is-connected' : ''}`;
    card.innerHTML = `
      <div class="v30-profile-row" onclick="(App.Design && App.Design.openProfile) ? App.Design.openProfile() : App.UI.openProfileModal()">
        <div class="v30-profile-avatar">
          ${pic ? `<img src="${U().escapeHtml(pic)}" alt="" referrerpolicy="no-referrer" data-i="${U().escapeHtml(initial)}" onerror="this.replaceWith(this.dataset.i)" />` : U().escapeHtml(initial)}
        </div>
        <div class="v30-profile-meta">
          <div class="v30-profile-name">${U().escapeHtml(displayName)}</div>
          <div class="v30-profile-bio">${U().escapeHtml(bio)}</div>
          ${chips.length ? `<div class="v30-profile-chips">${chips.map((c) => `<span class="tag-pill">${U().escapeHtml(c)}</span>`).join('')}</div>` : ''}
        </div>
        <button type="button" class="v30-profile-edit-btn" onclick="event.stopPropagation();(App.Design && App.Design.openProfile) ? App.Design.openProfile() : App.UI.openProfileModal()">${L('এডিট', 'Edit')}</button>
      </div>
      <div class="v30-card-divider"></div>
      ${cloudSection}
    `;

    more.insertBefore(card, more.firstChild);
  }

  function injectDesktopWideInAppearance() {
    if (window.innerWidth < 820) return;
    const more = document.getElementById('view-more');
    if (!more || document.getElementById('v30-appearance-wide-row')) return;
    const darkToggle = more.querySelector('#settings-dark-toggle');
    const card = darkToggle ? darkToggle.closest('.card') : null;
    if (!card) return;

    const wideOn = localStorage.getItem(WEB_WIDE_KEY) === '1';
    const row = document.createElement('div');
    row.id = 'v30-appearance-wide-row';
    row.className = 'setting-row no-translate';
    row.innerHTML = `
      <div>
        <div class="setting-title">${L('ডেস্কটপ ওয়াইড লেআউট', 'Desktop Wide Layout')}</div>
        <div class="setting-sub">${L('বড় স্ক্রিনে প্রশস্ত ভিউ', 'Expanded width on desktop')}</div>
      </div>
      <label class="switch">
        <input type="checkbox" id="v30-wide-toggle-app" ${wideOn ? 'checked' : ''} />
        <span class="slider"></span>
      </label>
    `;
    card.appendChild(row);
    document.getElementById('v30-wide-toggle-app').onchange = (e) => {
      const on = e.target.checked;
      localStorage.setItem(WEB_WIDE_KEY, on ? '1' : '0');
      document.body.classList.toggle('v30-web-wide', on);
    };
  }

  /* =========================================================
     9. MODAL BACK-BUTTON & ESCAPE KEY CONTROLLER
     ========================================================= */
  let acBackHandler = null;
  let isV30ModalOpen = false;
  let acViewSeq = 0;

  function ensureModalBackBtn() {
    const header = document.querySelector('.modal-header');
    if (!header) return null;
    let btn = document.getElementById('v30-modal-back-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'v30-modal-back-btn';
      btn.className = 'v30-modal-back hidden';
      btn.setAttribute('aria-label', L('ফিরে যান', 'Back'));
      btn.innerHTML = svgIcon('arrowLeft', '');
      header.insertBefore(btn, header.firstChild);
    }
    btn.onclick = () => {
      if (typeof acBackHandler === 'function') acBackHandler();
    };
    return btn;
  }

  function setModalBack(handler) {
    acBackHandler = handler;
    const btn = ensureModalBackBtn();
    if (btn) btn.classList.toggle('hidden', typeof handler !== 'function');
  }

  function resetModalBack() {
    setModalBack(null);
  }

  function openV30Modal(title, bodyHtml, backFn = null) {
    acViewSeq += 1;
    isV30ModalOpen = true;
    U().openModal(title, `<div class="v30-ac no-translate" id="v30-ac-root">${bodyHtml}</div>`);
    setModalBack(backFn);
    isV30ModalOpen = false;
    return acViewSeq;
  }

  /* =========================================================
     10. AUTH MODAL (Sign In / Sign Up / Forgot Password)
     ========================================================= */
  function openAuthModal(initialTab = 'signin') {
    let tab = initialTab === 'signup' ? 'signup' : 'signin';

    const render = () => {
      const isSignup = tab === 'signup';
      const prefAcc = (!isSignup && window.__v361PreferredSwitchAccount) ? window.__v361PreferredSwitchAccount : null;
      const prefillEm = (prefAcc && prefAcc.email) || (S().settings && S().settings.profileEmail) || '';
      openV30Modal(
        isSignup ? L('নতুন অ্যাকাউন্ট', 'Create Account') : L('অর্থলিপি অ্যাকাউন্টস সেন্টার', 'Ortho Lipi Accounts'),
        `
          <div class="v361-auth-brand">
            <span class="v361-ab-mark">৳</span>
            <div class="v361-ab-copy">
              <strong>${isSignup ? L('একটি নিরাপদ ক্লাউড ভল্ট খুলুন', 'Create Your Secure Cloud Vault') : L('সব ডিভাইসে আপনার হিসাব একসাথে', 'Your Finance Across Every Device')}</strong>
              <small>${L('ক্লাউড সিঙ্ক · Google Drive · জিরো ডেটা লস', 'Cloud Sync · Google Drive · Zero Data Loss')}</small>
            </div>
          </div>

          ${prefAcc ? `
            <div class="v361-switch-hint">
              <span>${L(`সুইচ করছেন: ${U().escapeHtml(prefAcc.email)}`, `Switching to: ${U().escapeHtml(prefAcc.email)}`)}</span>
              <button type="button" id="v361-clr-pref" aria-label="Dismiss">×</button>
            </div>
          ` : ''}

          ${(() => {
            const savedAccs = getSavedAccountsList();
            if (!savedAccs.length || isSignup) return '';
            const esc = (s) => U().escapeHtml(String(s || ''));
            return `
              <div style="margin-bottom:12px;">
                <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:6px;font-weight:500;">
                  ${L('সংরক্ষিত অ্যাকাউন্ট (ট্যাপ করে লগইন করুন):', 'Saved accounts (tap to switch):')}
                </div>
                <div style="display:flex;flex-direction:column;gap:6px;">
                  ${savedAccs.map((acc, idx) => `
                    <div style="display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border);">
                      <button type="button" class="v311-saved-pick" data-sa-idx="${idx}"
                        style="flex:1;min-width:0;display:flex;align-items:center;gap:10px;border:none;background:transparent;padding:0;text-align:left;cursor:pointer;color:var(--text);">
                        <span style="width:34px;height:34px;border-radius:999px;background:rgba(37,99,235,0.14);color:#2563eb;font-weight:600;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;">
                          ${acc.photo ? `<img src="${esc(acc.photo)}" alt="" style="width:100%;height:100%;object-fit:cover;" onerror="this.remove();" />` : esc((acc.name || acc.email || 'U').slice(0, 1).toUpperCase())}
                        </span>
                        <span style="min-width:0;flex:1;display:flex;flex-direction:column;">
                          <span style="font-size:0.86rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(acc.name || acc.email)}</span>
                          <span style="font-size:0.73rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(acc.email)} · ${acc.provider === 'google' ? 'Google' : 'Email'}</span>
                        </span>
                      </button>
                      <button type="button" class="v311-saved-del" data-sa-email="${esc(acc.email)}" aria-label="Remove"
                        style="width:26px;height:26px;border-radius:999px;border:none;background:transparent;color:var(--text-muted);cursor:pointer;font-size:1rem;line-height:1;">×</button>
                    </div>
                  `).join('')}
                </div>
              </div>
            `;
          })()}

          <div class="v30-auth-tabs">
            <button type="button" class="v30-auth-tab ${!isSignup ? 'active' : ''}" id="v30-tab-in">${L('লগইন', 'Sign In')}</button>
            <button type="button" class="v30-auth-tab ${isSignup ? 'active' : ''}" id="v30-tab-up">${L('সাইন আপ', 'Sign Up')}</button>
          </div>

          ${App.Flags.isEnabled('googleLogin') ? `
            <button type="button" class="v30-google-btn" id="v30-btn-google">
              ${googleColorSvg()}
              <span>${L('Google দিয়ে চালিয়ে যান', 'Continue with Google')}</span>
            </button>
            <div class="v30-divider">${L('অথবা', 'or')}</div>
          ` : ''}

          <form id="v30-email-auth-form" novalidate>
            ${isSignup ? `
              <div class="form-group">
                <label class="form-label">${L('নাম', 'Name')}</label>
                <input type="text" id="v30-auth-name" class="form-control" value="${U().escapeHtml((S().settings && S().settings.profileName && S().settings.profileName !== 'ব্যবহারকারী') ? S().settings.profileName : '')}" placeholder="${L('আপনার নাম', 'Your name')}" />
                <div class="v30-field-err" id="v30-auth-name-err"></div>
              </div>
            ` : ''}
            <div class="form-group">
              <label class="form-label">${L('ইমেইল', 'Email')}</label>
              <input type="email" id="v30-auth-email" class="form-control" value="${U().escapeHtml(prefillEm)}" placeholder="name@gmail.com" autocomplete="email" />
              <div class="v30-field-err" id="v30-auth-email-err"></div>
            </div>
            <div class="form-group">
              <label class="form-label">${L('পাসওয়ার্ড', 'Password')}</label>
              ${passFieldHTML('v30-auth-pass', isSignup ? L('কমপক্ষে ৬ অক্ষর', 'Min 6 characters') : L('পাসওয়ার্ড লিখুন', 'Enter password'), isSignup ? 'new-password' : 'current-password')}
              ${isSignup ? '<div id="v30-auth-strength"></div>' : ''}
            </div>
            ${isSignup ? `
              <div class="form-group">
                <label class="form-label">${L('পাসওয়ার্ড নিশ্চিত করুন', 'Confirm Password')}</label>
                ${passFieldHTML('v30-auth-pass2', L('পাসওয়ার্ড আবার লিখুন', 'Re-enter password'), 'new-password')}
              </div>
            ` : `
              <div style="text-align:right;margin:-6px 0 10px;">
                <button type="button" class="v30-inline-link" id="v30-forgot-link">${L('পাসওয়ার্ড ভুলে গেছেন?', 'Forgot password?')}</button>
              </div>
            `}
            <div class="v30-field-err" id="v30-auth-global-err" style="margin-bottom:8px;text-align:center;"></div>
            <button type="submit" class="btn v30-btn-sync btn-block" id="v30-auth-submit" style="min-height:44px;border-radius:13px;font-weight:700;">
              ${isSignup ? L('অ্যাকাউন্ট তৈরি করুন', 'Create Account') : L('লগইন করুন', 'Sign In')}
            </button>
          </form>
          <div class="v361-auth-trust">
            ${svgIcon('shield', '')}
            <span>${L('অফলাইন-ফার্স্ট · সুরক্ষিত সিঙ্ক · যেকোনো সময় অ্যাকাউন্ট সুইচ করা যাবে', 'Offline-first · Protected sync · Switch accounts anytime')}</span>
          </div>
        `
      );

      const root = document.getElementById('v30-ac-root');
      if (root) {
        const savedAccs = getSavedAccountsList();
        root.querySelectorAll('.v311-saved-pick').forEach((btn) => {
          btn.onclick = () => {
            const acc = savedAccs[Number(btn.getAttribute('data-sa-idx'))];
            if (!acc) return;
            if (acc.provider === 'google') {
              const gBtnEl = document.getElementById('v30-btn-google');
              if (gBtnEl) gBtnEl.click();
            } else {
              const emInp = document.getElementById('v30-auth-email');
              const pwInp = document.getElementById('v30-auth-pass');
              if (emInp) emInp.value = acc.email;
              if (pwInp) pwInp.focus();
              U().toast(L(`${acc.email}-এর পাসওয়ার্ড দিন`, `Enter password for ${acc.email}`));
            }
          };
        });
        root.querySelectorAll('.v311-saved-del').forEach((btn) => {
          btn.onclick = (e) => {
            e.stopPropagation();
            removeSavedAccount(btn.getAttribute('data-sa-email'));
            render();
          };
        });
      }
      if (prefAcc) {
        window.__v361PreferredSwitchAccount = null;
        const clrP = document.getElementById('v361-clr-pref');
        if (clrP) clrP.onclick = () => { const em = document.getElementById('v30-auth-email'); if (em) em.value = ''; render(); };
        if (prefAcc.provider !== 'google') {
          setTimeout(() => { const pw = document.getElementById('v30-auth-pass'); if (pw) pw.focus(); }, 60);
        }
      }
      bindPassToggles(root);
      clearFieldOnInput(['v30-auth-name', 'v30-auth-email', 'v30-auth-pass', 'v30-auth-pass2']);
      if (isSignup) bindStrengthMeter('v30-auth-pass', 'v30-auth-strength');

      document.getElementById('v30-tab-in').onclick = () => { tab = 'signin'; render(); };
      document.getElementById('v30-tab-up').onclick = () => { tab = 'signup'; render(); };

      const forgotBtn = document.getElementById('v30-forgot-link');
      if (forgotBtn) forgotBtn.onclick = () => openForgotPasswordModal();

      const gBtn = document.getElementById('v30-btn-google');
      if (gBtn) {
        gBtn.onclick = async () => {
          const gErr = document.getElementById('v30-auth-global-err');
          if (gErr) gErr.textContent = '';
          if (!navigator.onLine) { if (gErr) gErr.textContent = L('ইন্টারনেট চালু করুন', 'Internet required'); return; }
          gBtn.disabled = true;
          const origHtml = gBtn.innerHTML;
          gBtn.innerHTML = `${svgIcon('sync', 'v30-spin')} <span>${L('যুক্ত হচ্ছে...', 'Connecting...')}</span>`;
          try {
            await signInGoogle();
            U().haptic(14);
            U().closeModal();
            if (S() && S().activeTab === 'more' && App.Tools) App.Tools.renderMore();
            await handlePostAuthMerge();
          } catch (err) {
            gBtn.disabled = false;
            gBtn.innerHTML = origHtml;
            const msg = String((err && err.message) || '');
            if (gErr) {
              if (msg === 'FILE_PROTOCOL_GOOGLE') gErr.textContent = L('লোকাল file:// থেকে Google লগইন চলে না—ইমেইল ব্যবহার করুন', 'Use email sign-in on local file://');
              else if (msg === 'NATIVE_GOOGLE_UNAVAILABLE') gErr.textContent = L('এই বিল্ডে Google লগইন নেই—ইমেইল ব্যবহার করুন', 'Use email sign-in in this build');
              else gErr.textContent = mapFirebaseError(msg);
            }
          }
        };
      }

      document.getElementById('v30-email-auth-form').onsubmit = async (e) => {
        e.preventDefault();
        const gErr = document.getElementById('v30-auth-global-err');
        if (gErr) gErr.textContent = '';

        const name = isSignup ? document.getElementById('v30-auth-name').value.trim() : '';
        const email = document.getElementById('v30-auth-email').value.trim();
        const pass = document.getElementById('v30-auth-pass').value;
        const pass2 = isSignup ? document.getElementById('v30-auth-pass2').value : '';

        let valid = true;
        if (isSignup && !name) { setFieldError('v30-auth-name', L('নাম লিখুন', 'Enter your name')); valid = false; }
        if (!isValidEmail(email)) { setFieldError('v30-auth-email', L('সঠিক ইমেইল লিখুন', 'Enter a valid email')); valid = false; }
        if (!pass || pass.length < 6) { setFieldError('v30-auth-pass', L('কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন', 'Minimum 6 characters')); valid = false; }
        if (isSignup && pass !== pass2) { setFieldError('v30-auth-pass2', L('পাসওয়ার্ড মেলেনি', 'Passwords do not match')); valid = false; }
        if (!valid) return;
        if (!navigator.onLine) { if (gErr) gErr.textContent = L('ইন্টারনেট চালু করুন', 'Internet required'); return; }

        const btn = document.getElementById('v30-auth-submit');
        btn.disabled = true;
        btn.textContent = L('অপেক্ষা করুন...', 'Please wait...');
        try {
          if (isSignup) await signUpEmail(name, email, pass);
          else await signInEmail(email, pass);
          U().haptic(14);
          U().closeModal();
          if (S() && S().activeTab === 'more' && App.Tools) App.Tools.renderMore();
          await handlePostAuthMerge();
        } catch (err) {
          btn.disabled = false;
          btn.textContent = isSignup ? L('অ্যাকাউন্ট তৈরি করুন', 'Create Account') : L('লগইন করুন', 'Sign In');
          if (gErr) gErr.textContent = mapFirebaseError(err && err.message);
        }
      };
    };

    render();
  }

  function openForgotPasswordModal() {
    openV30Modal(
      L('পাসওয়ার্ড রিসেট', 'Reset Password'),
      `
        <div class="v30-field-note">${L('আপনার অ্যাকাউন্টের ইমেইল দিলে রিসেট লিংক পাঠানো হবে।', 'We will send a password reset link to your email.')}</div>
        <form id="v30-forgot-form" novalidate>
          <div class="form-group">
            <label class="form-label">${L('ইমেইল', 'Email')}</label>
            <input type="email" id="v30-forgot-email" class="form-control" value="${U().escapeHtml((S().settings && S().settings.profileEmail) || '')}" placeholder="name@gmail.com" autofocus />
            <div class="v30-field-err" id="v30-forgot-email-err"></div>
          </div>
          <button type="submit" id="v30-forgot-btn" class="btn v30-btn-sync btn-block" style="min-height:42px;border-radius:12px;">${L('রিসেট লিংক পাঠান', 'Send Reset Link')}</button>
        </form>
      `,
      () => openAuthModal('signin')
    );

    clearFieldOnInput(['v30-forgot-email']);
    document.getElementById('v30-forgot-form').onsubmit = async (e) => {
      e.preventDefault();
      const email = document.getElementById('v30-forgot-email').value.trim();
      if (!isValidEmail(email)) {
        setFieldError('v30-forgot-email', L('সঠিক ইমেইল লিখুন', 'Enter a valid email'));
        return;
      }
      if (!navigator.onLine) { setFieldError('v30-forgot-email', L('ইন্টারনেট চালু করুন', 'Internet required')); return; }
      const btn = document.getElementById('v30-forgot-btn');
      btn.disabled = true;
      btn.textContent = L('পাঠানো হচ্ছে...', 'Sending...');
      try {
        await sendPasswordReset(email);
        U().toast(L('রিসেট লিংক পাঠানো হয়েছে', 'Reset link sent to your email'));
        openAuthModal('signin');
      } catch (err) {
        btn.disabled = false;
        btn.textContent = L('রিসেট লিংক পাঠান', 'Send Reset Link');
        setFieldError('v30-forgot-email', mapFirebaseError(err && err.message));
      }
    };
  }

  /* =========================================================
     11. ACCOUNTS CENTER HUB & CLEAN SUB-VIEWS
     ========================================================= */
  function openAccountCenterModal() {
    const user = App.CloudAuth.getUser();
    if (!user) { openAuthModal('signin'); return; }

    const hubSeq = acViewSeq + 1;
    if (navigator.onLine) {
      lookupAccountStatus().then((updated) => {
        if (acViewSeq !== hubSeq) return;
        if (updated && updated.emailVerified && document.getElementById('v30-ac-verify-zone')) {
          setVerifySentAt(0);
          document.getElementById('v30-ac-verify-zone').innerHTML = '';
          const pill = document.getElementById('v30-ac-ver-pill');
          if (pill) {
            pill.className = 'v30-pill ok';
            pill.innerHTML = `${svgIcon('check', '')} ${L('ভেরিফায়েড', 'Verified')}`;
          }
        }
      });
    }

    const displayName = (S().settings && S().settings.profileName && S().settings.profileName !== 'ব্যবহারকারী')
      ? S().settings.profileName : (user.displayName || user.email);
    const txCount = (S().transactions && S().transactions.length) || 0;
    const walCount = (S().wallets && S().wallets.length) || 0;
    const usedBytes = Number(syncMeta.lastSizeBytes || 0);
    const driveConnected = Boolean(driveMeta.connected && driveMeta.email);
    const driveQuotaText = driveMeta.quotaLimit > 0
      ? (isEn()
        ? `${formatBytes(Math.max(0, driveMeta.quotaLimit - driveMeta.quotaUsage))} free of ${formatBytes(driveMeta.quotaLimit)}`
        : `${formatBytes(driveMeta.quotaLimit)} এর মধ্যে ${formatBytes(Math.max(0, driveMeta.quotaLimit - driveMeta.quotaUsage))} খালি`)
      : L('১৫ GB ফ্রি ব্যক্তিগত স্টোরেজ', '15 GB free personal storage');

    const hasPw = hasProvider('password');
    const hasG = hasProvider('google.com');
    const methodLabel = hasPw && hasG ? 'Email · Google' : (hasG ? 'Google' : 'Email');
    const verified = Boolean(user.emailVerified || hasG);
    const devLabel = syncMeta.deviceCount > 0
      ? (isEn() ? `${syncMeta.deviceCount} active` : `${U().toDigits(syncMeta.deviceCount)}টি`)
      : '';

    const footText = syncMeta.status === 'error' && syncMeta.lastError
      ? syncMeta.lastError
      : (syncMeta.pendingChanges > 0
        ? (isEn()
          ? `${syncMeta.pendingChanges} pending · Last: ${formatSyncTime(syncMeta.lastSyncedAt)}`
          : `${U().toDigits(syncMeta.pendingChanges)}টি বাকি · সর্বশেষ: ${formatSyncTime(syncMeta.lastSyncedAt)}`)
        : `${L('সর্বশেষ সিঙ্ক:', 'Last synced:')} ${formatSyncTime(syncMeta.lastSyncedAt)}`);

    openV30Modal(
      L('অ্যাকাউন্ট ও সিঙ্ক', 'Account & Sync'),
      `
        <div class="v30-ac-profile">
          <div class="v30-cloud-top">
            <div class="v30-avatar-wrap" id="v30-ac-avatar-edit" title="${L('প্রোফাইল এডিট', 'Edit Profile')}">
              ${renderAvatarHTML(user, true)}
              <span class="v30-avatar-edit">${svgIcon('edit', '')}</span>
            </div>
            <div class="v30-cloud-meta">
              <div class="v30-cloud-title">
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${U().escapeHtml(displayName)}</span>
                <span id="v30-ac-ver-pill" class="v30-pill ${verified ? 'ok' : 'warn'}">
                  ${verified ? `${svgIcon('check', '')} ${L('ভেরিফায়েড', 'Verified')}` : L('আনভেরিফায়েড', 'Unverified')}
                </span>
              </div>
              <div class="v30-cloud-sub">${U().escapeHtml(user.email)}</div>
            </div>
          </div>

          <div id="v30-ac-verify-zone"></div>

          <div class="v30-sync-stats">
            <div class="v30-stat-box">
              <div class="v30-stat-val">${U().toDigits(txCount)}</div>
              <div class="v30-stat-lbl">${L('লেনদেন', 'Entries')}</div>
            </div>
            <div class="v30-stat-box">
              <div class="v30-stat-val">${U().toDigits(walCount)}</div>
              <div class="v30-stat-lbl">${L('ওয়ালেট', 'Wallets')}</div>
            </div>
            <div class="v30-stat-box">
              <div class="v30-stat-val">${usedBytes > 0 ? formatBytes(usedBytes) : '—'}</div>
              <div class="v30-stat-lbl">${L('ব্যাকআপ', 'Backup')}</div>
            </div>
          </div>



          <div class="v30-cloud-actions">
            <button type="button" class="btn v30-btn-sync" id="v30-ac-sync">
              ${svgIcon('sync', isSyncing ? 'v30-spin' : '')}
              <span>${L('সিঙ্ক করুন', 'Sync')}</span>
            </button>
            <button type="button" class="btn v30-btn-neutral" id="v30-ac-restore">
              ${svgIcon('download', '')}
              <span>${L('রিস্টোর', 'Restore')}</span>
            </button>
          </div>
          <div class="v30-sync-foot ${syncMeta.status === 'error' ? 'is-err' : ''}">${U().escapeHtml(footText)}</div>
        </div>

        <div class="v30-group-label">${L('Google Drive ব্যাকআপ', 'Google Drive Backup')}</div>
        <div class="v30-drive-card ${driveConnected ? 'is-linked' : ''}">
          <div class="v30-drive-top">
            <div class="v30-drive-ico">${driveColorSvg()}</div>
            <div class="v30-drive-meta">
              <div class="v30-drive-title">
                <span>Google Drive</span>
                <span class="v30-pill ${driveConnected ? 'ok' : ''}">${driveConnected ? L('যুক্ত', 'Connected') : L('১৫ GB ফ্রি', '15 GB Free')}</span>
              </div>
              <div class="v30-drive-sub">
                ${driveConnected
                  ? `${U().escapeHtml(driveMeta.email)} · ${driveMeta.lastBackupAt ? formatSyncTime(driveMeta.lastBackupAt) : L('ব্যাকআপ হয়নি', 'No backup yet')}`
                  : L('সব হিসাব, ছবি ও রিসিট নিজের Drive-এ রাখুন', 'Store all records & receipts in your Drive')}
              </div>
            </div>
            ${driveConnected ? `<button type="button" class="v30-mini-btn" id="v30-drive-disc">${L('বিচ্ছিন্ন', 'Unlink')}</button>` : ''}
          </div>

          <div class="v30-drive-quota">
            <span>${driveQuotaText}</span>
            <span>${driveMeta.lastSizeBytes > 0 ? formatBytes(driveMeta.lastSizeBytes) : ''}</span>
          </div>

          <div class="v30-cloud-actions v30-cloud-actions-compact">
            ${!driveConnected ? `
              <button type="button" class="btn v30-btn-sync" id="v30-drive-connect" style="grid-column:1 / -1;">
                ${svgIcon('upload', '')}
                <span>${L('Google Drive যুক্ত করে ব্যাকআপ নিন', 'Connect & Back Up to Google Drive')}</span>
              </button>
            ` : `
              <button type="button" class="btn v30-btn-sync" id="v30-drive-backup">
                ${svgIcon('upload', '')}
                <span>${L('Drive-এ ব্যাকআপ', 'Back Up')}</span>
              </button>
              <button type="button" class="btn v30-btn-neutral" id="v30-drive-restore">
                ${svgIcon('download', '')}
                <span>${L('Drive রিস্টোর', 'Restore')}</span>
              </button>
            `}
          </div>
          ${driveMeta.lastError ? `<div class="v30-drive-note is-err">${U().escapeHtml(driveMeta.lastError)}</div>` : ''}
        </div>

        <div class="v30-group-label">${L('সিঙ্ক', 'Sync')}</div>
        <div class="v30-group">
          <div class="v30-row is-static">
            <div class="v30-row-ico is-emerald">${svgIcon('sync', '')}</div>
            <div class="v30-row-body">
              <div class="v30-row-title">${L('স্বয়ংক্রিয় সিঙ্ক', 'Auto-Sync')}</div>
              <div class="v30-row-sub">${L('পরিবর্তন হলে ব্যাকগ্রাউন্ডে সেভ হবে', 'Save changes automatically')}</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="v30-pref-auto" ${syncPrefs.autoSync ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="v30-row is-static">
            <div class="v30-row-ico is-blue">${svgIcon('wifi', '')}</div>
            <div class="v30-row-body">
              <div class="v30-row-title">${L('শুধু Wi-Fi-তে সিঙ্ক', 'Wi-Fi Only')}</div>
              <div class="v30-row-sub">${L('মোবাইল ডেটা সাশ্রয় করুন', 'Pause auto-sync on mobile data')}</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="v30-pref-wifi" ${syncPrefs.wifiOnly ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <button type="button" class="v30-row" id="v30-open-history">
            <div class="v30-row-ico">${svgIcon('history', '')}</div>
            <div class="v30-row-body">
              <div class="v30-row-title">${L('সিঙ্ক লগ', 'Sync History')}</div>
              <div class="v30-row-sub">${L('সর্বশেষ কার্যক্রম দেখুন', 'Recent activity')}</div>
            </div>
            <span class="v30-row-val">${U().toDigits(syncLog.length)}</span>
            <span class="v30-chev">${svgIcon('chevRight', '')}</span>
          </button>
        </div>

        <div class="v30-group-label">${L('নিরাপত্তা ও ডেটা', 'Security & Data')}</div>
        <div class="v30-group">
          <button type="button" class="v30-row" id="v30-open-devices">
            <div class="v30-row-ico is-blue">${svgIcon('phone', '')}</div>
            <div class="v30-row-body">
              <div class="v30-row-title">${L('লগইন করা ডিভাইস', 'Active Devices')}</div>
              <div class="v30-row-sub">${L('কোথায় লগইন করা আছে দেখুন', 'Where you are signed in')}</div>
            </div>
            ${devLabel ? `<span class="v30-row-val">${devLabel}</span>` : ''}
            <span class="v30-chev">${svgIcon('chevRight', '')}</span>
          </button>
          <button type="button" class="v30-row" id="v30-open-methods">
            <div class="v30-row-ico is-emerald">${svgIcon('link', '')}</div>
            <div class="v30-row-body">
              <div class="v30-row-title">${L('লগইন মাধ্যম', 'Sign-in Methods')}</div>
              <div class="v30-row-sub">${methodLabel}</div>
            </div>
            <span class="v30-chev">${svgIcon('chevRight', '')}</span>
          </button>
          ${hasPw ? `
            <button type="button" class="v30-row" id="v30-ac-chpass">
              <div class="v30-row-ico">${svgIcon('key', '')}</div>
              <div class="v30-row-body">
                <div class="v30-row-title">${L('পাসওয়ার্ড পরিবর্তন', 'Change Password')}</div>
              </div>
              <span class="v30-chev">${svgIcon('chevRight', '')}</span>
            </button>
          ` : ''}
          <button type="button" class="v30-row" id="v30-ac-export">
            <div class="v30-row-ico is-amber">${svgIcon('download', '')}</div>
            <div class="v30-row-body">
              <div class="v30-row-title">${L('ডেটা ডাউনলোড (.json)', 'Download Data')}</div>
              <div class="v30-row-sub">${L('অফলাইন ব্যাকআপ সংরক্ষণ করুন', 'Save a local backup copy')}</div>
            </div>
            <span class="v30-chev">${svgIcon('chevRight', '')}</span>
          </button>
        </div>

        <div class="v30-ac-footer">
          <button type="button" class="btn v30-btn-sync btn-block" id="v311-ac-switch" style="min-height:42px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;gap:7px;">
            ${svgIcon('sync', '')}
            <span>${L('অন্য অ্যাকাউন্টে সুইচ করুন', 'Switch Account')}</span>
          </button>
          <button type="button" class="btn v30-btn-neutral btn-block" id="v30-ac-logout" style="min-height:42px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;gap:7px;">
            ${svgIcon('logout', '')}
            <span>${L('লগআউট', 'Sign Out')}</span>
          </button>
          <button type="button" class="v30-btn-ghost-danger" id="v30-ac-delete">
            ${svgIcon('trash', '')}
            <span>${L('অ্যাকাউন্ট মুছুন', 'Delete Account')}</span>
          </button>
        </div>
      `,
      null
    );

    document.getElementById('v30-ac-avatar-edit').onclick = () => {
      if (App.Design && typeof App.Design.openProfile === 'function') {
        U().closeModal();
        App.Design.openProfile();
      } else if (App.UI && typeof App.UI.openProfileModal === 'function') {
        App.UI.openProfileModal();
      }
    };

    let verifyCdTimer = null;
    const clearVerifyTimer = () => {
      if (verifyCdTimer) { clearInterval(verifyCdTimer); verifyCdTimer = null; }
    };

    const renderVerifyZone = () => {
      clearVerifyTimer();
      const zone = document.getElementById('v30-ac-verify-zone');
      if (!zone) return;
      if (Boolean((userSession && userSession.emailVerified) || hasProvider('google.com'))) {
        zone.innerHTML = '';
        const pill = document.getElementById('v30-ac-ver-pill');
        if (pill) {
          pill.className = 'v30-pill ok';
          pill.innerHTML = `${svgIcon('check', '')} ${L('ভেরিফায়েড', 'Verified')}`;
        }
        return;
      }

      const sentAt = getVerifySentAt();
      const remSec = sentAt ? Math.max(0, Math.ceil((60000 - (Date.now() - sentAt)) / 1000)) : 0;

      if (!sentAt) {
        zone.innerHTML = `
          <div class="v30-verify-box">
            <div class="v30-verify-title">${svgIcon('mail', '')} <span>${L('ইমেইল যাচাই হয়নি', 'Email not verified')}</span></div>
            <div class="v30-verify-desc">${L('আপনার Gmail-এ ভেরিফিকেশন লিংক পাঠাতে নিচের বাটনে চাপুন।', 'Send a verification link to your email to confirm ownership.')}</div>
            <div class="v30-verify-btns">
              <button type="button" class="v30-verify-primary" id="v30-btn-verify-send">${L('লিংক পাঠান', 'Send Verification Link')}</button>
            </div>
          </div>
        `;
      } else {
        zone.innerHTML = `
          <div class="v30-verify-box is-sent">
            <div class="v30-verify-title">${svgIcon('mail', '')} <span>${L('লিংক পাঠানো হয়েছে', 'Verification link sent')}</span></div>
            <div class="v30-verify-desc">${L('Gmail-এর Inbox বা Spam ফোল্ডার খুলে লিংকে ক্লিক করুন, তারপর নিচের চেক করুন বাটনে চাপুন।', 'Open the email (check Inbox or Spam), click the link, then tap Check Status.')}</div>
            <div class="v30-verify-btns">
              <button type="button" class="v30-verify-primary" id="v30-btn-verify-check">${L('চেক করুন', 'Check Status')}</button>
              <button type="button" class="v30-verify-secondary" id="v30-btn-verify-send" ${remSec > 0 ? 'disabled' : ''}>
                ${remSec > 0
                  ? (isEn() ? `Resend (${remSec}s)` : `আবার (${U().toDigits(remSec)} সে.)`)
                  : L('আবার পাঠান', 'Resend')}
              </button>
            </div>
          </div>
        `;
      }

      const sendBtn = document.getElementById('v30-btn-verify-send');
      if (sendBtn && remSec > 0) {
        let left = remSec;
        verifyCdTimer = setInterval(() => {
          const curBtn = document.getElementById('v30-btn-verify-send');
          if (!curBtn) { clearVerifyTimer(); return; }
          left -= 1;
          if (left <= 0) {
            clearVerifyTimer();
            curBtn.disabled = false;
            curBtn.textContent = L('আবার পাঠান', 'Resend');
          } else {
            curBtn.textContent = isEn() ? `Resend (${left}s)` : `আবার (${U().toDigits(left)} সে.)`;
          }
        }, 1000);
      }

      if (sendBtn) {
        sendBtn.onclick = async () => {
          sendBtn.disabled = true;
          const prevTxt = sendBtn.textContent;
          sendBtn.textContent = L('পাঠানো হচ্ছে...', 'Sending...');
          try {
            await sendVerificationEmail();
            U().toast(L('ভেরিফিকেশন লিংক Gmail-এ পাঠানো হয়েছে', 'Verification link sent to your email'));
            renderVerifyZone();
          } catch (err) {
            const m = String((err && err.message) || '');
            sendBtn.textContent = prevTxt;
            if (m.startsWith('COOLDOWN_')) {
              const sec = m.replace('COOLDOWN_', '');
              U().toast(isEn() ? `Wait ${sec}s before resending` : `${U().toDigits(sec)} সে. পর আবার চেষ্টা করুন`);
              renderVerifyZone();
            } else {
              sendBtn.disabled = false;
              U().toast(mapFirebaseError(m));
            }
          }
        };
      }

      const checkBtn = document.getElementById('v30-btn-verify-check');
      if (checkBtn) {
        checkBtn.onclick = async () => {
          checkBtn.disabled = true;
          checkBtn.textContent = L('যাচাই হচ্ছে...', 'Checking...');
          const u = await lookupAccountStatus();
          if (u && u.emailVerified) {
            clearVerifyTimer();
            U().toast(L('ইমেইল ভেরিফায়েড হয়েছে', 'Email verified'));
            setVerifySentAt(0);
            renderVerifyZone();
          } else {
            checkBtn.disabled = false;
            checkBtn.textContent = L('চেক করুন', 'Check Status');
            U().toast(L('এখনো হয়নি—Gmail-এর লিংকে ক্লিক করে আবার চেক করুন', 'Not verified yet — click the email link first'));
          }
        };
      }
    };

    renderVerifyZone();

    document.getElementById('v30-ac-sync').onclick = async () => {
      await syncNow({ manual: true, mode: 'smart', silent: false });
      openAccountCenterModal();
    };
    document.getElementById('v30-ac-restore').onclick = async () => {
      const ok = await U().confirm(
        L('ক্লাউড রিস্টোর?', 'Restore Backup?'),
        L('ক্লাউডের হিসাব এই ফোনে লোড হবে।', 'Replace local data with your cloud backup.')
      );
      if (!ok) return;
      U().closeModal();
      await syncNow({ manual: true, mode: 'restore', silent: false });
    };

    const drvConnect = document.getElementById('v30-drive-connect');
    if (drvConnect) {
      drvConnect.onclick = async () => {
        if (!driveMeta.connected) {
          const proceeded = await showDriveConsentPreGuide();
          if (!proceeded) return;
        }
        drvConnect.disabled = true;
        drvConnect.innerHTML = `${svgIcon('sync', 'v30-spin')} <span>${L('Google Drive যুক্ত হচ্ছে...', 'Connecting...')}</span>`;
        const res = await backupToGoogleDrive({ silent: false });
        if (!res || res.error !== 'DRIVE_SCOPE_MISSING') {
          openAccountCenterModal();
        }
      };
    }
    const drvBackup = document.getElementById('v30-drive-backup');
    if (drvBackup) {
      drvBackup.onclick = async () => {
        drvBackup.disabled = true;
        drvBackup.innerHTML = `${svgIcon('sync', 'v30-spin')} <span>${L('ব্যাকআপ হচ্ছে...', 'Backing up...')}</span>`;
        const res = await backupToGoogleDrive({ silent: false });
        if (!res || res.error !== 'DRIVE_SCOPE_MISSING') {
          openAccountCenterModal();
        }
      };
    }
    const drvRestore = document.getElementById('v30-drive-restore');
    if (drvRestore) {
      drvRestore.onclick = async () => {
        const ok = await U().confirm(
          L('Google Drive থেকে রিস্টোর?', 'Restore from Google Drive?'),
          L('আপনার Google Drive-এ থাকা সম্পূর্ণ হিসাব ও রিসিট এই ফোনে লোড হবে।', 'Your full Google Drive backup will be restored to this device.')
        );
        if (!ok) return;
        U().closeModal();
        await restoreFromGoogleDrive({ silent: false });
      };
    }
    const drvDisc = document.getElementById('v30-drive-disc');
    if (drvDisc) {
      drvDisc.onclick = () => {
        disconnectGoogleDrive();
        U().toast(L('Google Drive বিচ্ছিন্ন করা হয়েছে', 'Google Drive disconnected'));
        openAccountCenterModal();
      };
    }

    document.getElementById('v30-pref-auto').onchange = (e) => {
      syncPrefs.autoSync = e.target.checked;
      saveSyncPrefs();
      U().toast(syncPrefs.autoSync ? L('স্বয়ংক্রিয় সিঙ্ক চালু', 'Auto-Sync enabled') : L('স্বয়ংক্রিয় সিঙ্ক বন্ধ', 'Auto-Sync paused'));
    };
    document.getElementById('v30-pref-wifi').onchange = (e) => {
      syncPrefs.wifiOnly = e.target.checked;
      saveSyncPrefs();
      updateSyncIndicators();
    };

    document.getElementById('v30-open-history').onclick = () => openSyncHistoryView();
    document.getElementById('v30-open-devices').onclick = () => openDevicesView();
    document.getElementById('v30-open-methods').onclick = () => openSignInMethodsView();

    const chBtn = document.getElementById('v30-ac-chpass');
    if (chBtn) chBtn.onclick = () => openChangePasswordModal();

    document.getElementById('v30-ac-export').onclick = async () => {
      try {
        await downloadJsonBackupSilent();
        U().toast(L('ব্যাকআপ ডাউনলোড হয়েছে', 'Backup downloaded'));
      } catch (_) {
        U().toast(L('ব্যাকআপ তৈরি করা যায়নি', 'Could not export backup'));
      }
    };

    const swBtn = document.getElementById('v311-ac-switch');
    if (swBtn) swBtn.onclick = () => switchAccount();
    document.getElementById('v30-ac-logout').onclick = () => signOutUser(false);
    document.getElementById('v30-ac-delete').onclick = () => openDeleteAccountModal();
  }

  function openSyncHistoryView() {
    const labelMap = {
      auto: L('স্বয়ংক্রিয় সিঙ্ক', 'Auto sync'),
      manual: L('ম্যানুয়াল সিঙ্ক', 'Manual sync'),
      restore: L('ক্লাউড রিস্টোর', 'Cloud restore'),
      merge: L('মাল্টি-ডিভাইস মার্জ', 'Merged sync'),
      signin: L('লগইন', 'Sign in'),
      security: L('নিরাপত্তা', 'Security'),
      error: L('ত্রুটি', 'Failed')
    };
    const items = syncLog.length ? syncLog.map((item) => `
      <div class="v30-row is-static">
        <span class="v30-log-dot ${!item.ok ? 'is-err' : (item.type === 'security' ? 'is-info' : (item.type === 'restore' ? 'is-warn' : ''))}"></span>
        <div class="v30-row-body">
          <div class="v30-row-title">${U().escapeHtml(item.detail || labelMap[item.type] || item.type)}</div>
          <div class="v30-row-sub">${formatSyncTime(item.at)}${item.device ? ` · ${U().escapeHtml(item.device)}` : ''}</div>
        </div>
        ${item.sizeBytes > 0 ? `<span class="v30-row-val">${formatBytes(item.sizeBytes)}</span>` : ''}
      </div>
    `).join('') : `<div class="v30-empty-sm">${L('কোনো সিঙ্ক লগ নেই', 'No activity yet')}</div>`;

    openV30Modal(
      L('সিঙ্ক লগ', 'Sync History'),
      `
        <div class="v30-group">${items}</div>
        ${syncLog.length ? `
          <button type="button" class="btn v30-btn-neutral btn-block" id="v30-clear-log" style="border-radius:12px;">
            ${L('লগ মুছে ফেলুন', 'Clear History')}
          </button>
        ` : ''}
      `,
      () => openAccountCenterModal()
    );
    const clr = document.getElementById('v30-clear-log');
    if (clr) clr.onclick = () => {
      syncLog = [];
      localStorage.removeItem(SYNC_LOG_KEY);
      openSyncHistoryView();
    };
  }

  async function openDevicesView() {
    const myId = getDeviceId();
    const mySeq = openV30Modal(
      L('লগইন করা ডিভাইস', 'Active Devices'),
      `<div class="v30-group"><div class="v30-empty-sm">${svgIcon('sync', 'v30-spin')}</div></div>`,
      () => openAccountCenterModal()
    );

    if (!navigator.onLine) {
      openV30Modal(
        L('লগইন করা ডিভাইস', 'Active Devices'),
        `<div class="v30-field-note">${L('ডিভাইস তালিকা দেখতে ইন্টারনেট চালু করুন।', 'Connect to internet to view active devices.')}</div>`,
        () => openAccountCenterModal()
      );
      return;
    }

    const devices = await fetchActiveDevices();
    syncMeta.deviceCount = devices.length;
    persistSyncMeta();
    const ov = document.getElementById('modal-overlay');
    if (acViewSeq !== mySeq || !ov || ov.classList.contains('hidden')) return;

    const rowsHtml = devices.length ? devices.map((d) => {
      const isMe = d.id === myId;
      return `
        <div class="v30-row is-static">
          <div class="v30-row-ico ${isMe ? 'is-emerald' : ''}">${svgIcon(d.type === 'phone' ? 'phone' : 'monitor', '')}</div>
          <div class="v30-row-body">
            <div class="v30-row-title">
              <span>${U().escapeHtml(d.name || 'Device')}</span>
              ${isMe ? `<span class="v30-pill ok">${L('এই ডিভাইস', 'This device')}</span>` : ''}
            </div>
            <div class="v30-row-sub">${formatSyncTime(d.lastSeenAt)}${d.appVersion ? ` · v${U().escapeHtml(d.appVersion)}` : ''}</div>
          </div>
          ${!isMe ? `<button type="button" class="v30-mini-btn is-danger" data-rm-dev="${U().escapeHtml(d.id)}">${L('সরান', 'Remove')}</button>` : ''}
        </div>
      `;
    }).join('') : `<div class="v30-empty-sm">${L('কোনো সক্রিয় ডিভাইস পাওয়া যায়নি', 'No devices found')}</div>`;

    const hasOthers = devices.some((d) => d.id !== myId);
    openV30Modal(
      L('লগইন করা ডিভাইস', 'Active Devices'),
      `
        <div class="v30-group">${rowsHtml}</div>
        ${hasOthers ? `
          <button type="button" class="v30-btn-ghost-danger" id="v30-logout-others">
            ${svgIcon('logout', '')}
            <span>${L('অন্য সব ডিভাইস থেকে লগআউট', 'Sign out other devices')}</span>
          </button>
        ` : ''}
      `,
      () => openAccountCenterModal()
    );

    const root = document.getElementById('v30-ac-root');
    if (root) {
      root.querySelectorAll('[data-rm-dev]').forEach((btn) => {
        btn.onclick = async () => {
          const id = btn.getAttribute('data-rm-dev');
          btn.disabled = true;
          try {
            await removeDeviceSession(id);
            U().toast(L('ডিভাইস সরানো হয়েছে', 'Device removed'));
            openDevicesView();
          } catch (err) {
            btn.disabled = false;
            U().toast(mapFirebaseError(err && err.message));
          }
        };
      });
    }
    const loBtn = document.getElementById('v30-logout-others');
    if (loBtn) {
      loBtn.onclick = async () => {
        const ok = await U().confirm(
          L('অন্য সব ডিভাইস লগআউট?', 'Sign out others?'),
          L('এই ডিভাইস ছাড়া বাকি সব জায়গায় আবার লগইন করতে হবে।', 'Other sessions will be signed out.')
        );
        if (!ok) return;
        loBtn.disabled = true;
        try {
          await signOutOtherDevices();
          U().toast(L('অন্য সব ডিভাইস লগআউট হয়েছে', 'Signed out of other devices'));
          openDevicesView();
        } catch (err) {
          loBtn.disabled = false;
          U().toast(mapFirebaseError(err && err.message));
        }
      };
    }
  }

  function openSignInMethodsView() {
    const hasPw = hasProvider('password');
    const hasG = hasProvider('google.com');

    openV30Modal(
      L('লগইন মাধ্যম', 'Sign-in Methods'),
      `
        <div class="v30-group">
          <div class="v30-row is-static">
            <div class="v30-row-ico ${hasPw ? 'is-emerald' : ''}">${svgIcon('mail', '')}</div>
            <div class="v30-row-body">
              <div class="v30-row-title">Email & Password</div>
              <div class="v30-row-sub">${U().escapeHtml((userSession && userSession.email) || '')}</div>
            </div>
            ${hasPw
              ? `<span class="v30-pill ok">${L('যুক্ত', 'Linked')}</span>`
              : `<button type="button" class="v30-mini-btn is-emerald" id="v30-add-pw-btn">${L('পাসওয়ার্ড দিন', 'Add')}</button>`}
          </div>
          <div class="v30-row is-static">
            <div class="v30-row-ico ${hasG ? 'is-emerald' : ''}">${googleColorSvg()}</div>
            <div class="v30-row-body">
              <div class="v30-row-title">Google</div>
              <div class="v30-row-sub">${hasG ? L('এক ক্লিকে লগইন সক্রিয়', 'Quick sign-in enabled') : L('যুক্ত করা হয়নি', 'Not linked')}</div>
            </div>
            ${hasG
              ? `<span class="v30-pill ok">${L('যুক্ত', 'Linked')}</span>`
              : `<button type="button" class="v30-mini-btn is-emerald" id="v30-link-g-btn">${L('লিংক করুন', 'Link')}</button>`}
          </div>
        </div>
        <div id="v30-method-panel"></div>
      `,
      () => openAccountCenterModal()
    );

    const addPwBtn = document.getElementById('v30-add-pw-btn');
    if (addPwBtn) {
      addPwBtn.onclick = () => {
        document.getElementById('v30-method-panel').innerHTML = `
          <form id="v30-add-pw-form" class="v30-ac-profile" novalidate>
            <div class="form-group">
              <label class="form-label">${L('নতুন পাসওয়ার্ড', 'New Password')}</label>
              ${passFieldHTML('v30-lp-1', L('কমপক্ষে ৬ অক্ষর', 'Min 6 characters'), 'new-password', true)}
              <div id="v30-lp-str"></div>
            </div>
            <div class="form-group">
              <label class="form-label">${L('পাসওয়ার্ড নিশ্চিত করুন', 'Confirm Password')}</label>
              ${passFieldHTML('v30-lp-2', L('পাসওয়ার্ড আবার লিখুন', 'Re-enter password'), 'new-password')}
            </div>
            <button type="submit" id="v30-lp-sub" class="btn v30-btn-sync btn-block" style="border-radius:12px;">${L('পাসওয়ার্ড যুক্ত করুন', 'Save Password')}</button>
          </form>
        `;
        bindPassToggles(document.getElementById('v30-method-panel'));
        clearFieldOnInput(['v30-lp-1', 'v30-lp-2']);
        bindStrengthMeter('v30-lp-1', 'v30-lp-str');
        document.getElementById('v30-add-pw-form').onsubmit = async (e) => {
          e.preventDefault();
          const p1 = document.getElementById('v30-lp-1').value;
          const p2 = document.getElementById('v30-lp-2').value;
          let ok = true;
          if (p1.length < 6) { setFieldError('v30-lp-1', L('কমপক্ষে ৬ অক্ষর দিন', 'Min 6 characters')); ok = false; }
          if (p1 !== p2) { setFieldError('v30-lp-2', L('পাসওয়ার্ড মেলেনি', 'Passwords do not match')); ok = false; }
          if (!ok) return;
          const b = document.getElementById('v30-lp-sub');
          b.disabled = true;
          try {
            await setPasswordForLinkedAccount(p1);
            U().toast(L('পাসওয়ার্ড যুক্ত হয়েছে', 'Password added'));
            openSignInMethodsView();
          } catch (err) {
            b.disabled = false;
            setFieldError('v30-lp-2', mapFirebaseError(err && err.message));
          }
        };
      };
    }

    const linkGBtn = document.getElementById('v30-link-g-btn');
    if (linkGBtn) {
      linkGBtn.onclick = async () => {
        const panel = document.getElementById('v30-method-panel');
        const plugins = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : {};
        if (plugins.GoogleAuth && typeof plugins.GoogleAuth.signIn === 'function') {
          linkGBtn.disabled = true;
          try {
            await linkGoogleToAccount('');
            U().toast(L('Google যুক্ত হয়েছে', 'Google linked'));
            openSignInMethodsView();
          } catch (err) {
            linkGBtn.disabled = false;
            U().toast(mapFirebaseError(err && err.message));
          }
          return;
        }
        panel.innerHTML = `
          <form id="v30-lg-form" class="v30-ac-profile" novalidate>
            <div class="form-group">
              <label class="form-label">${L('নিশ্চিত করতে পাসওয়ার্ড দিন', 'Confirm password to link Google')}</label>
              ${passFieldHTML('v30-lg-pw', L('বর্তমান পাসওয়ার্ড', 'Current password'), 'current-password', true)}
            </div>
            <button type="submit" id="v30-lg-sub" class="btn v30-btn-sync btn-block" style="border-radius:12px;">${L('Google লিংক করুন', 'Continue to Google')}</button>
          </form>
        `;
        bindPassToggles(panel);
        clearFieldOnInput(['v30-lg-pw']);
        document.getElementById('v30-lg-form').onsubmit = async (e) => {
          e.preventDefault();
          const pw = document.getElementById('v30-lg-pw').value;
          if (!pw) { setFieldError('v30-lg-pw', L('পাসওয়ার্ড লিখুন', 'Enter password')); return; }
          const b = document.getElementById('v30-lg-sub');
          b.disabled = true;
          try {
            await linkGoogleToAccount(pw);
            U().toast(L('Google যুক্ত হয়েছে', 'Google linked'));
            openSignInMethodsView();
          } catch (err) {
            b.disabled = false;
            const m = String((err && err.message) || '');
            if (m === 'FILE_PROTOCOL_GOOGLE') setFieldError('v30-lg-pw', L('ওয়েব লিংক বা অ্যাপ থেকে লিংক করুন', 'Link from HTTPS web or app'));
            else if (m === 'NATIVE_GOOGLE_UNAVAILABLE') setFieldError('v30-lg-pw', L('এই বিল্ডে Google লিংক নেই', 'Not available in this build'));
            else setFieldError('v30-lg-pw', mapFirebaseError(m));
          }
        };
      };
    }
  }

  function openChangePasswordModal() {
    openV30Modal(
      L('পাসওয়ার্ড পরিবর্তন', 'Change Password'),
      `
        <form id="v30-chpass-form" novalidate>
          <div class="form-group">
            <label class="form-label">${L('বর্তমান পাসওয়ার্ড', 'Current Password')}</label>
            ${passFieldHTML('v30-cp-old', L('বর্তমান পাসওয়ার্ড', 'Current password'), 'current-password', true)}
          </div>
          <div class="form-group">
            <label class="form-label">${L('নতুন পাসওয়ার্ড', 'New Password')}</label>
            ${passFieldHTML('v30-cp-new', L('কমপক্ষে ৬ অক্ষর', 'Min 6 characters'), 'new-password')}
            <div id="v30-cp-str"></div>
          </div>
          <div class="form-group">
            <label class="form-label">${L('নতুন পাসওয়ার্ড নিশ্চিত করুন', 'Confirm Password')}</label>
            ${passFieldHTML('v30-cp-new2', L('আবার লিখুন', 'Re-enter new password'), 'new-password')}
          </div>
          <button type="submit" id="v30-cp-btn" class="btn v30-btn-sync btn-block" style="min-height:42px;border-radius:12px;">${L('পাসওয়ার্ড আপডেট করুন', 'Update Password')}</button>
        </form>
      `,
      () => openAccountCenterModal()
    );
    const root = document.getElementById('v30-ac-root');
    bindPassToggles(root);
    clearFieldOnInput(['v30-cp-old', 'v30-cp-new', 'v30-cp-new2']);
    bindStrengthMeter('v30-cp-new', 'v30-cp-str');

    document.getElementById('v30-chpass-form').onsubmit = async (e) => {
      e.preventDefault();
      const oldPw = document.getElementById('v30-cp-old').value;
      const newPw = document.getElementById('v30-cp-new').value;
      const newPw2 = document.getElementById('v30-cp-new2').value;
      let ok = true;
      if (!oldPw) { setFieldError('v30-cp-old', L('বর্তমান পাসওয়ার্ড দিন', 'Enter current password')); ok = false; }
      if (newPw.length < 6) { setFieldError('v30-cp-new', L('কমপক্ষে ৬ অক্ষর দিন', 'Min 6 characters')); ok = false; }
      if (newPw !== newPw2) { setFieldError('v30-cp-new2', L('পাসওয়ার্ড মেলেনি', 'Passwords do not match')); ok = false; }
      if (!ok) return;

      const btn = document.getElementById('v30-cp-btn');
      btn.disabled = true;
      btn.textContent = L('আপডেট হচ্ছে...', 'Updating...');
      try {
        await changePassword(oldPw, newPw);
        U().toast(L('পাসওয়ার্ড আপডেট হয়েছে', 'Password updated'));
        openAccountCenterModal();
      } catch (err) {
        btn.disabled = false;
        btn.textContent = L('পাসওয়ার্ড আপডেট করুন', 'Update Password');
        setFieldError('v30-cp-old', mapFirebaseError(err && err.message));
      }
    };
  }

  function openSignOutSafetyView(openLoginAfter = false) {
    const cnt = Number(syncMeta.pendingChanges || 0);
    openV30Modal(
      L('লগআউট নিশ্চিত করুন', 'Sign Out'),
      `
        <div class="v30-field-note">
          ${isEn()
            ? `${cnt} local change${cnt === 1 ? '' : 's'} not synced yet. Sync before signing out?`
            : `${U().toDigits(cnt)}টি পরিবর্তন এখনো ক্লাউডে সেভ হয়নি। আগে সিঙ্ক করবেন?`}
        </div>
        <button type="button" class="btn v30-btn-sync btn-block" id="v30-so-sync" style="min-height:42px;border-radius:12px;">
          ${svgIcon('sync', '')} <span>${L('সিঙ্ক করে লগআউট', 'Sync & Sign Out')}</span>
        </button>
        <button type="button" class="btn v30-btn-neutral btn-block" id="v30-so-export" style="min-height:40px;border-radius:12px;">
          ${svgIcon('download', '')} <span>${L('ব্যাকআপ ডাউনলোড (.json)', 'Download Backup')}</span>
        </button>
        <button type="button" class="v30-btn-ghost-danger" id="v30-so-force">
          ${L('সিঙ্ক ছাড়াই লগআউট', 'Sign Out Anyway')}
        </button>
      `,
      () => openAccountCenterModal()
    );
    document.getElementById('v30-so-sync').onclick = async () => {
      const b = document.getElementById('v30-so-sync');
      b.disabled = true;
      await syncNow({ manual: true, mode: 'smart', silent: false });
      U().closeModal();
      await signOutUser(true, { openLoginAfter });
    };
    document.getElementById('v30-so-export').onclick = async () => {
      await downloadJsonBackupSilent();
      U().toast(L('ব্যাকআপ ডাউনলোড হয়েছে', 'Backup downloaded'));
    };
    document.getElementById('v30-so-force').onclick = async () => {
      U().closeModal();
      await signOutUser(true, { openLoginAfter });
    };
  }

  function openDeleteAccountModal() {
    const user = App.CloudAuth.getUser();
    if (!user) return;
    const needsPass = hasProvider('password');

    openV30Modal(
      L('অ্যাকাউন্ট মুছুন', 'Delete Account'),
      `
        <div class="v30-delete-card">
          <div style="font-weight:700;font-size:0.88rem;color:#ef4444;margin-bottom:3px;">${L('এটি স্থায়ীভাবে মুছে যাবে', 'Permanent deletion')}</div>
          <div class="setting-sub">${L('আপনার অ্যাকাউন্ট ও ক্লাউড ডেটা আর ফেরত আনা যাবে না।', 'Your account and cloud records cannot be recovered.')}</div>
          <button type="button" class="btn v30-btn-neutral btn-block" id="v30-del-backup" style="margin-top:10px;min-height:38px;border-radius:10px;">
            ${svgIcon('download', '')} <span>${L('আগে ব্যাকআপ নিন (.json)', 'Download backup first')}</span>
          </button>
        </div>

        <form id="v30-del-acc-form" novalidate>
          ${needsPass ? `
            <div class="form-group">
              <label class="form-label">${L('পাসওয়ার্ড দিন', 'Password')}</label>
              ${passFieldHTML('v30-del-pass', L('বর্তমান পাসওয়ার্ড', 'Current password'), 'current-password')}
            </div>
          ` : ''}
          <div class="form-group">
            <label class="form-label">${L('নিশ্চিত করতে DELETE লিখুন', 'Type DELETE to confirm')}</label>
            <input type="text" id="v30-del-word" class="form-control" placeholder="DELETE" autocomplete="off" />
            <div class="v30-field-err" id="v30-del-word-err"></div>
          </div>
          <div class="form-group" style="display:flex;align-items:center;gap:9px;margin-bottom:14px;">
            <input type="checkbox" id="v30-del-local" style="width:17px;height:17px;" />
            <label for="v30-del-local" style="font-size:0.82rem;cursor:pointer;">${L('এই ফোনের লোকাল ডেটাও মুছুন', 'Also erase data on this device')}</label>
          </div>
          <button type="submit" id="v30-del-submit" class="btn btn-danger btn-block" style="min-height:42px;border-radius:12px;">${L('অ্যাকাউন্ট মুছে ফেলুন', 'Delete Permanently')}</button>
        </form>
      `,
      () => openAccountCenterModal()
    );

    const root = document.getElementById('v30-ac-root');
    bindPassToggles(root);
    clearFieldOnInput(['v30-del-pass', 'v30-del-word']);

    document.getElementById('v30-del-backup').onclick = async () => {
      try {
        await downloadJsonBackupSilent();
        U().toast(L('ব্যাকআপ ডাউনলোড হয়েছে', 'Backup downloaded'));
      } catch (_) {
        U().toast(L('ব্যাকআপ তৈরি হয়নি', 'Could not export backup'));
      }
    };

    document.getElementById('v30-del-acc-form').onsubmit = async (e) => {
      e.preventDefault();
      const pass = needsPass ? document.getElementById('v30-del-pass').value : '';
      const word = document.getElementById('v30-del-word').value.trim().toUpperCase();
      const wipeLocal = document.getElementById('v30-del-local').checked;
      let ok = true;
      if (needsPass && !pass) { setFieldError('v30-del-pass', L('পাসওয়ার্ড দিন', 'Enter password')); ok = false; }
      if (word !== 'DELETE') { setFieldError('v30-del-word', L('হুবহু DELETE লিখুন', 'Type DELETE exactly')); ok = false; }
      if (!ok) return;

      const btn = document.getElementById('v30-del-submit');
      btn.disabled = true;
      btn.textContent = L('মুছে ফেলা হচ্ছে...', 'Deleting...');
      try {
        await deleteAccountPermanent(pass, wipeLocal);
        U().closeModal();
        U().toast(L('অ্যাকাউন্ট মুছে ফেলা হয়েছে', 'Account deleted'));
      } catch (err) {
        btn.disabled = false;
        btn.textContent = L('অ্যাকাউন্ট মুছে ফেলুন', 'Delete Permanently');
        const targetErr = needsPass ? 'v30-del-pass' : 'v30-del-word';
        setFieldError(targetErr, mapFirebaseError(err && err.message));
      }
    };
  }

  /* =========================================================
     12. BOOTSTRAP, ESC KEY & LIFECYCLE SYNC
     ========================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    injectHeaderSyncButton();
    ensureModalBackBtn();

    if (App.Utils && typeof App.Utils.openModal === 'function' && !App.Utils._v30ModalWrapped) {
      App.Utils._v30ModalWrapped = true;
      const origOpen = App.Utils.openModal.bind(App.Utils);
      App.Utils.openModal = function (title, html) {
        if (!isV30ModalOpen) { acViewSeq += 1; resetModalBack(); }
        const ob = document.getElementById('onboarding-screen');
        const mo = document.getElementById('modal-overlay');
        if (mo) {
          mo.style.zIndex = (ob && !ob.classList.contains('hidden')) ? '10048' : '';
        }
        return origOpen(title, html);
      };
    }

    if (window.innerWidth >= 820 && localStorage.getItem(WEB_WIDE_KEY) === '1') {
      document.body.classList.add('v30-web-wide');
    }

    if (App.Tools && typeof App.Tools.renderMore === 'function') {
      const origMore = App.Tools.renderMore.bind(App.Tools);
      App.Tools.renderMore = function () {
        origMore();
        renderCloudSettingsCard();
        injectDesktopWideInAppearance();
        const verFoot = document.getElementById('v28-version-footer');
        if (verFoot) verFoot.textContent = `App Version: ${window.APP_VERSION || '3.0'} LTS`;
      };
    }

    if (App.UI && typeof App.UI.renderHome === 'function') {
      const origHome = App.UI.renderHome.bind(App.UI);
      App.UI.renderHome = function () {
        origHome();
        renderMaintenanceBanner();
      };
    }

    if (App.Premium && typeof App.Premium._renderOnboardingStep === 'function' && !App.Premium._v30ObHooked) {
      App.Premium._v30ObHooked = true;
      const origOb = App.Premium._renderOnboardingStep.bind(App.Premium);
      App.Premium._renderOnboardingStep = function () {
        origOb();
        const box = document.getElementById('onboarding-content');
        if (!box || App.CloudAuth.isSignedIn() || document.getElementById('v30-ob-restore-wrap') || document.getElementById('v370-ob-welcome')) return;
        const wrap = document.createElement('div');
        wrap.id = 'v30-ob-restore-wrap';
        wrap.className = 'v30-ob-restore no-translate';
        wrap.innerHTML = `
          <button type="button" class="v30-ob-restore-btn" id="v30-ob-restore-btn">
            ${svgIcon('cloudCheck', '')}
            <span>${L('আগে অ্যাকাউন্ট ছিল? লগইন করে ডেটা ফেরত আনুন', 'Already have an account? Sign in to restore')}</span>
          </button>
        `;
        box.appendChild(wrap);
        document.getElementById('v30-ob-restore-btn').onclick = () => openAuthModal('signin');
      };
    }

    window.addEventListener('online', () => {
      retryCount = 0;
      clearTimeout(retryTimer);
      updateSyncIndicators();
      if (App.CloudAuth.isSignedIn() && syncPrefs.autoSync) {
        setTimeout(() => syncNow({ manual: false, mode: 'smart', silent: true }), 1200);
      }
    });
    window.addEventListener('offline', () => {
      if (App.CloudAuth.isSignedIn()) {
        syncMeta.status = 'offline';
        updateSyncIndicators();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && App.CloudAuth.isSignedIn() && navigator.onLine) {
        if (!userSession.emailVerified && !hasProvider('google.com')) {
          lookupAccountStatus().then((updated) => {
            if (updated && updated.emailVerified) {
              setVerifySentAt(0);
              const z = document.getElementById('v30-ac-verify-zone');
              const pill = document.getElementById('v30-ac-ver-pill');
              if (z) z.innerHTML = '';
              if (pill) {
                pill.className = 'v30-pill ok';
                pill.innerHTML = `${svgIcon('check', '')} ${L('ভেরিফায়েড', 'Verified')}`;
              }
              if (z || pill) U().toast(L('ইমেইল ভেরিফায়েড হয়েছে', 'Email verified'));
            }
          });
        }
        if (syncPrefs.autoSync) syncNow({ manual: false, mode: 'smart', silent: true });
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.altKey && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        if (App.CloudAuth.isSignedIn()) syncNow({ manual: true, mode: 'smart', silent: false });
        else openAuthModal('signin');
        return;
      }
      if (e.key === 'Escape') {
        const ov = document.getElementById('modal-overlay');
        if (ov && !ov.classList.contains('hidden')) {
          if (typeof acBackHandler === 'function') acBackHandler();
          else U().closeModal();
        }
      }
    });

    setTimeout(() => {
      updateSyncIndicators();
      refreshFeatureFlags();
      if (App.CloudAuth.isSignedIn() && navigator.onLine && !isZeroNetwork()) {
        lookupAccountStatus();
        if (syncPrefs.autoSync) syncNow({ manual: false, mode: 'smart', silent: true });
      }
    }, 2400);
  });
})();
