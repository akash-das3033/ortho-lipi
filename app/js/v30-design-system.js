/* =========================================================
   Ortho Lipi v3.0 — Phase 2: Premium Fintech Design Engine
   • 100% Offline Lucide-Style SVG Icon Library (Zero Emojis)
   • Automatic DOM Emoji-to-SVG Sweeper (i18n-Safe)
   • AMOLED True-Black Mode + 4-Level Font Scaling (SM/MD/LG/XL)
   • Calm Home Screen De-Clutter & 1-Tap Privacy Eye Upgrade
   • Upgraded 3-Step Fintech Onboarding (with Cloud Restore)
   • Minimal SVG Empty States & Color-Blind Safe Accessibility
   • Clean "What's New in v3.0" Sheet
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;
  const IC = () => App.Icons;

  const WHATS_NEW_KEY = 'ortholipi_v30_whats_new_seen';
  const WHATS_NEW_VER = '3.6.4';

  function isEn() {
    return Boolean(
      (S() && S().settings && S().settings.appLang === 'en')
      || (document.documentElement && document.documentElement.getAttribute('lang') === 'en')
    );
  }
  function L(bn, en) {
    return isEn() ? en : bn;
  }
  const DEFAULT_EN_LABELS = {
    'নগদ টাকা': 'Cash',
    'বিকাশ': 'bKash',
    'নগদ': 'Nagad',
    'ব্যাংক': 'Bank',
    'রকেট': 'Rocket',
    'উপায়': 'Upay',
    'খাবার ও বাজার': 'Food & Grocery',
    'যাতায়াত': 'Transport',
    'বাসা ভাড়া ও বিল': 'Rent & Bills',
    'কেনাকাটা': 'Shopping',
    'চিকিৎসা': 'Medical',
    'পড়াশোনা': 'Education',
    'মোবাইল ও ইন্টারনেট': 'Mobile & Internet',
    'অন্যান্য ব্যয়': 'Other Expense',
    'বেতন / টিউশনি': 'Salary / Tuition',
    'ব্যবসা': 'Business',
    'পরিবার থেকে প্রাপ্ত': 'Family Support',
    'বোনাস / উপহার': 'Bonus / Gift',
    'অন্যান্য আয়': 'Other Income',
    'ব্যক্তিগত হিসাব': 'Personal Ledger',
    'আমার ব্যক্তিগত হিসাব খাতা': 'My Personal Finance Ledger'
  };
  function trDefaultLabel(raw) {
    const s = String(raw || '').trim();
    if (!s || !isEn()) return s;
    if (DEFAULT_EN_LABELS[s]) return DEFAULT_EN_LABELS[s];
    if (App.I18n && typeof App.I18n.t === 'function') {
      const translated = App.I18n.t(s);
      if (translated) return translated;
    }
    return s;
  }
  function trDistrictOrProf(raw, pairs) {
    const s = String(raw || '').trim();
    if (!s || !Array.isArray(pairs)) return s;
    const hit = pairs.find(([bn, en]) => bn === s || en.toLowerCase() === s.toLowerCase());
    if (hit) return isEn() ? hit[1] : hit[0];
    return isEn() ? trDefaultLabel(s) : s;
  }

  /* =========================================================
     1. OFFLINE BUNDLED SVG ICON PACK (Zero External Requests)
     ========================================================= */
  const EXTRA_SVG_PATHS = {
    checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    xCircle: '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>',
    alertTriangle: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    infoCircle: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    lockOpen: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
    shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    keyLock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><circle cx="12" cy="16" r="1"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
    mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/>',
    clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6"/><path d="M9 16h4"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    gradCap: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    pause: '<circle cx="12" cy="12" r="10"/><line x1="10" y1="15" x2="10" y2="9"/><line x1="14" y1="15" x2="14" y2="9"/>',
    edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z"/>',
    bug: '<path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"/>',
    fingerprint: '<path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M2 12a10 10 0 0 1 18-6"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M9 6.8a6 6 0 0 1 9 5.2v2"/>',
    briefcase: '<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    creditCard: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>',
    banknote: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    coins: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/>',
    trendUp: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    fuel: '<line x1="3" y1="22" x2="15" y2="22"/><line x1="4" y1="9" x2="14" y2="9"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"/>',
    store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/>',
    door: '<path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h3"/><path d="M13 20h9"/><path d="M10 12v.01"/><path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"/>',
    box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    feather: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    thumbsUp: '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
    landmark: '<line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
    luggage: '<path d="M6 20h0a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h0"/><path d="M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14"/><path d="M10 20h4"/>',
    broom: '<path d="m13 11 9-9"/><path d="M14.6 12.6c.8.8.9 2.1.2 3L10 22l-8-8 6.4-4.8c.9-.7 2.2-.6 3 .2Z"/>',
    dotFilled: '<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/>',
    arrowDownLeft: '<line x1="17" y1="7" x2="7" y2="17"/><polyline points="17 17 7 17 7 7"/>',
    arrowUpRight: '<line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>',
    walletMini: '<path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 14h.01"/><path d="M2 10V6a2 2 0 0 1 2-2h14"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
    eyeCheck: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    chevronRight: '<polyline points="9 18 15 12 9 6"/>',
    arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    idCard: '<rect width="20" height="14" x="2" y="5" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M14 10h4"/><path d="M14 14h3"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    share2: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    typeFont: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
    moreVert: '<circle cx="12" cy="5" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.3" fill="currentColor" stroke="none"/>',
    plusSmall: '<line x1="12" y1="6" x2="12" y2="18"/><line x1="6" y1="12" x2="18" y2="12"/>',
    minusSmall: '<line x1="6" y1="12" x2="18" y2="12"/>',
    swapArrows: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>',
    calcMini: '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="10" y2="11"/><line x1="14" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="10" y2="15"/><line x1="14" y1="15" x2="16" y2="15"/>',
    cameraIcon: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    layoutGrid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>'
  };

  function makeSvg(pathMarkup, cls = 'ui-svg') {
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pathMarkup}</svg>`;
  }

  function registerIconPack() {
    if (!App.Icons) App.Icons = {};
    Object.keys(EXTRA_SVG_PATHS).forEach((k) => {
      if (!App.Icons[k]) App.Icons[k] = makeSvg(EXTRA_SVG_PATHS[k]);
    });
    const prevRender = App.Icons.render;
    App.Icons.render = function (iconVal, cls = 'ui-svg') {
      const str = String(iconVal || '');
      const key = str.startsWith('svg:') ? str.slice(4) : str;
      if (EXTRA_SVG_PATHS[key]) return makeSvg(EXTRA_SVG_PATHS[key], cls);
      return prevRender ? prevRender(iconVal, cls) : makeSvg(EXTRA_SVG_PATHS.box, cls);
    };
  }
  registerIconPack();

  /* Complete Emoji -> [SVG Key, Tone Class] Map */
  const EMOJI_MAP = {
    '\u2705': ['checkCircle', 'tone-ok'],
    '\u274C': ['xCircle', 'tone-err'],
    '\u26A0': ['alertTriangle', 'tone-warn'],
    '\u2139': ['infoCircle', 'tone-info'],
    '\u26A1': ['bolt', 'tone-warn'],
    '\u2728': ['sparkles', 'tone-pri'],
    '\u2B50': ['star', 'tone-warn'],
    '\u2699': ['settings', 'tone-muted'],
    '\u270F': ['edit', 'tone-pri'],
    '\u2709': ['mail', 'tone-info'],
    '\u2708': ['send', 'tone-info'],
    '\u23F1': ['clock', 'tone-pri'],
    '\u23F3': ['clock', 'tone-warn'],
    '\u23F8': ['pause', 'tone-muted'],
    '\u2696': ['scale', 'tone-pri'],
    '\u26FD': ['fuel', 'tone-warn'],
    '\uD83D\uDD10': ['keyLock', 'tone-pri'],
    '\uD83D\uDD12': ['lock', 'tone-pri'],
    '\uD83D\uDD13': ['lockOpen', 'tone-ok'],
    '\uD83D\uDEE1': ['shieldCheck', 'tone-pri'],
    '\u2601': ['cloud', 'tone-info'],
    '\uD83D\uDCBE': ['save', 'tone-pri'],
    '\uD83D\uDDC4': ['archive', 'tone-pri'],
    '\uD83D\uDDD1': ['trash', 'tone-err'],
    '\uD83E\uDDF9': ['broom', 'tone-warn'],
    '\uD83D\uDCE5': ['download', 'tone-pri'],
    '\uD83D\uDCE4': ['upload', 'tone-pri'],
    '\uD83D\uDCE9': ['mail', 'tone-info'],
    '\uD83D\uDCE6': ['box', 'tone-pri'],
    '\uD83D\uDCAC': ['message', 'tone-info'],
    '\uD83D\uDCE2': ['megaphone', 'tone-warn'],
    '\uD83D\uDD14': ['bell', 'tone-warn'],
    '\uD83D\uDCCC': ['pin', 'tone-pri'],
    '\uD83D\uDCCD': ['mapPin', 'tone-err'],
    '\uD83D\uDCDE': ['phone', 'tone-ok'],
    '\uD83D\uDCF1': ['mobile', 'tone-pri'],
    '\uD83D\uDCC4': ['fileText', 'tone-info'],
    '\uD83D\uDCCB': ['clipboard', 'tone-pri'],
    '\uD83D\uDCDD': ['note', 'tone-pri'],
    '\uD83D\uDCDC': ['fileText', 'tone-muted'],
    '\uD83D\uDCD6': ['book', 'tone-pri'],
    '\uD83D\uDCC1': ['folder', 'tone-pri'],
    '\uD83D\uDCC5': ['calendar', 'tone-pri'],
    '\uD83D\uDCCA': ['chart', 'tone-pri'],
    '\uD83D\uDCC8': ['trendUp', 'tone-ok'],
    '\uD83E\uDDFE': ['receipt', 'tone-pri'],
    '\uD83C\uDF7D': ['utensils', 'tone-pri'],
    '\uD83C\uDF93': ['gradCap', 'tone-pri'],
    '\uD83C\uDFE0': ['home', 'tone-pri'],
    '\uD83C\uDFEA': ['store', 'tone-pri'],
    '\uD83C\uDFE6': ['bank', 'tone-pri'],
    '\uD83D\uDD4C': ['landmark', 'tone-ok'],
    '\uD83D\uDCBC': ['briefcase', 'tone-pri'],
    '\uD83D\uDCB0': ['coins', 'tone-ok'],
    '\uD83D\uDCB5': ['banknote', 'tone-ok'],
    '\uD83D\uDCB3': ['creditCard', 'tone-info'],
    '\uD83D\uDED2': ['bazar', 'tone-pri'],
    '\uD83C\uDF81': ['bonus', 'tone-pri'],
    '\uD83C\uDF89': ['sparkles', 'tone-ok'],
    '\uD83C\uDFC6': ['trophy', 'tone-warn'],
    '\uD83C\uDFAF': ['budget', 'tone-pri'],
    '\uD83D\uDD25': ['flame', 'tone-warn'],
    '\uD83D\uDCA1': ['lightbulb', 'tone-warn'],
    '\uD83C\uDFA4': ['mic', 'tone-pri'],
    '\uD83D\uDCF7': ['camera', 'tone-pri'],
    '\uD83D\uDDBC': ['image', 'tone-info'],
    '\uD83D\uDD0D': ['search', 'tone-muted'],
    '\uD83D\uDD04': ['sync', 'tone-pri'],
    '\uD83D\uDD01': ['repeat', 'tone-pri'],
    '\uD83D\uDD52': ['clock', 'tone-muted'],
    '\uD83C\uDF19': ['moon', 'tone-info'],
    '\uD83C\uDF3F': ['leaf', 'tone-ok'],
    '\uD83D\uDCA7': ['droplet', 'tone-info'],
    '\uD83E\uDDCA': ['box', 'tone-info'],
    '\uD83D\uDEAA': ['door', 'tone-muted'],
    '\uD83D\uDE80': ['rocket', 'tone-pri'],
    '\uD83D\uDC1B': ['bug', 'tone-err'],
    '\uD83D\uDC46': ['fingerprint', 'tone-pri'],
    '\uD83D\uDC4D': ['thumbsUp', 'tone-ok'],
    '\uD83D\uDC64': ['user', 'tone-pri'],
    '\uD83C\uDF0D': ['globe', 'tone-info'],
    '\uD83C\uDFF7': ['tag', 'tone-pri'],
    '\uD83E\uDDEE': ['calc', 'tone-pri'],
    '\uD83E\uDDF3': ['luggage', 'tone-pri'],
    '\uD83D\uDEE0': ['wrench', 'tone-pri'],
    '\uD83E\uDEB6': ['feather', 'tone-info'],
    '\uD83D\uDD34': ['dotFilled', 'tone-err'],
    '\uD83D\uDFE2': ['dotFilled', 'tone-ok'],
    '\uD83D\uDFE1': ['dotFilled', 'tone-warn'],
    '\uD83D\uDD35': ['dotFilled', 'tone-info']
  };

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  const EMOJI_KEYS_PATTERN = Object.keys(EMOJI_MAP)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegex)
    .join('|');
  const EMOJI_SWEEP_RE = new RegExp(`(${EMOJI_KEYS_PATTERN})\\uFE0F?`, 'g');

  function getSvgMarkupByKey(key) {
    if (EXTRA_SVG_PATHS[key]) return makeSvg(EXTRA_SVG_PATHS[key], '');
    if (App.Icons && App.Icons[key]) return App.Icons[key];
    return makeSvg(EXTRA_SVG_PATHS.box, '');
  }

  /* =========================================================
     2. AUTOMATIC i18n-SAFE DOM EMOJI-TO-SVG SWEEPER
     ========================================================= */
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'CODE', 'PRE', 'SVG', 'TITLE']);
  let isSweeping = false;
  let sweepQueued = false;
  const pendingRoots = new Set();

  function sweepTextNode(node) {
    const val = node.nodeValue;
    if (!val || !EMOJI_SWEEP_RE.test(val)) return;
    EMOJI_SWEEP_RE.lastIndex = 0;

    const frag = document.createDocumentFragment();
    let lastIdx = 0;
    let match;
    while ((match = EMOJI_SWEEP_RE.exec(val)) !== null) {
      if (match.index > lastIdx) {
        frag.appendChild(document.createTextNode(val.slice(lastIdx, match.index)));
      }
      const entry = EMOJI_MAP[match[1]];
      if (entry) {
        const span = document.createElement('span');
        span.className = `ol-e-svg ${entry[1]}`;
        span.setAttribute('aria-hidden', 'true');
        span.innerHTML = getSvgMarkupByKey(entry[0]);
        frag.appendChild(span);
      }
      lastIdx = EMOJI_SWEEP_RE.lastIndex;
    }
    if (lastIdx < val.length) {
      frag.appendChild(document.createTextNode(val.slice(lastIdx)));
    }
    if (node.parentNode) node.parentNode.replaceChild(frag, node);
  }

  function sweepEmojisInTree(root) {
    if (!root || isSweeping) return;
    isSweeping = true;
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const p = node.parentElement;
          if (!p || SKIP_TAGS.has(p.tagName)) return NodeFilter.FILTER_REJECT;
          if (p.closest && p.closest('.ol-e-svg, .ol-no-svg-sweep, [contenteditable="true"]')) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const hits = [];
      let cur;
      while ((cur = walker.nextNode())) {
        EMOJI_SWEEP_RE.lastIndex = 0;
        if (EMOJI_SWEEP_RE.test(cur.nodeValue || '')) hits.push(cur);
      }
      hits.forEach(sweepTextNode);
    } catch (_) {
    } finally {
      isSweeping = false;
    }
  }

  function upgradeEmptyStates(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('.empty-state').forEach((box) => {
      if (box.dataset.v30EmptyDone) return;
      box.dataset.v30EmptyDone = '1';
      if (box.querySelector('.empty-state-icon')) return;

      const txt = (box.textContent || '').toLowerCase();
      let iconKey = 'clipboard';
      if (txt.includes('সার্চ') || txt.includes('search') || txt.includes('পাওয়া যায়নি')) iconKey = 'search';
      else if (txt.includes('গ্রাফ') || txt.includes('chart') || txt.includes('রিপোর্ট')) iconKey = 'chart';
      else if (txt.includes('রিসিট') || txt.includes('receipt')) iconKey = 'receipt';
      else if (txt.includes('বাজেট') || txt.includes('budget')) iconKey = 'budget';
      else if (txt.includes('সঞ্চয়') || txt.includes('saving')) iconKey = 'savings';
      else if (txt.includes('দেনা') || txt.includes('লোন') || txt.includes('debt')) iconKey = 'debt';
      else if (txt.includes('নোট') || txt.includes('note')) iconKey = 'note';
      else if (txt.includes('টাস্ক') || txt.includes('task')) iconKey = 'task';
      else if (txt.includes('সদস্য') || txt.includes('শিক্ষার্থী') || txt.includes('user')) iconKey = 'user';
      else if (txt.includes('তারিখ') || txt.includes('date') || txt.includes('ক্লাস')) iconKey = 'calendar';
      else if (txt.includes('ইন্টারনেট') || txt.includes('network')) iconKey = 'cloud';

      const icoDiv = document.createElement('div');
      icoDiv.className = 'empty-state-icon';
      icoDiv.setAttribute('aria-hidden', 'true');
      icoDiv.innerHTML = getSvgMarkupByKey(iconKey);
      box.insertBefore(icoDiv, box.firstChild);
    });
  }

  /* Strip legacy version badges everywhere EXCEPT Settings footer, Toasts & In-App Updater */
  const VER_SKIP_SEL = '#v30-version-bar, #v28-version-footer, #toast-container, #v30-inapp-update-banner, #v30-subpage-overlay, #v303-tx-menu-overlay, #v303-undo-bar, #v303-report-card-overlay, #v303-month-picker-overlay, #v30-ctx-topbar, [contenteditable="true"]';
  const VER_BADGE_RE = /^\s*(?:v\s*[123]\.\d(?:\s*(?:pro|প্রো|final|lts))?|new)\s*$/i;
  const VER_INLINE_RE = /\s*(?:\(\s*v\s*[123]\.\d(?![.\d])(?:\s*(?:pro|প্রো|final|lts))?\s*\)|\bv\s*[123]\.\d(?![.\d])(?:\s*(?:pro|প্রো|final|lts))?\b)/gi;

  function stripVersionLabels(root) {
    if (!root) return;
    if (root.nodeType === 1 && root.closest && root.closest(VER_SKIP_SEL)) return;

    if (root.querySelectorAll) {
      root.querySelectorAll('.badge').forEach((badge) => {
        if (badge.closest(VER_SKIP_SEL)) return;
        const t = (badge.textContent || '').trim();
        if (VER_BADGE_RE.test(t)) {
          badge.style.display = 'none';
        }
      });
    }

    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const p = node.parentElement;
          if (!p || SKIP_TAGS.has(p.tagName)) return NodeFilter.FILTER_REJECT;
          if (p.closest && p.closest(VER_SKIP_SEL)) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      let cur;
      while ((cur = walker.nextNode())) {
        const val = cur.nodeValue || '';
        VER_INLINE_RE.lastIndex = 0;
        if (VER_INLINE_RE.test(val)) {
          VER_INLINE_RE.lastIndex = 0;
          const next = val.replace(VER_INLINE_RE, '').replace(/\s{2,}/g, ' ').replace(/\s+([•·—–-]\s*$)/, '').trim();
          if (next !== val) cur.nodeValue = next;
        }
      }
    } catch (_) {}
  }

  let sweepTimerId = null;
  const SWEEP_SKIP_SEL = '#v303-calm-home, #v30-settings-hub, #v30-settings-legacy-host, #v30-ctx-topbar, #v30-subpage-overlay, #v303-report-card-overlay, #v303-month-picker-overlay, #v303-tx-menu-overlay, #v303-undo-bar';
  function queueSweep(node) {
    if (!node || !node.isConnected) return;
    if (node.nodeType === 1 && node.closest && node.closest(SWEEP_SKIP_SEL)) return;
    pendingRoots.add(node);
    if (sweepQueued) return;
    sweepQueued = true;
    if (sweepTimerId) clearTimeout(sweepTimerId);
    sweepTimerId = setTimeout(() => {
      sweepQueued = false;
      sweepTimerId = null;
      const targets = Array.from(pendingRoots);
      pendingRoots.clear();
      targets.forEach((t) => {
        if (!t || !t.isConnected) return;
        if (t.nodeType === 1 && t.closest && t.closest(SWEEP_SKIP_SEL)) return;
        sweepEmojisInTree(t);
        upgradeEmptyStates(t);
        stripVersionLabels(t);
      });
    }, 180);
  }

  /* =========================================================
     3. AMOLED TRUE-BLACK, FONT SCALING & ACCESSIBILITY ENGINE
     ========================================================= */
  function applyFintechDisplayState() {
    if (!S() || !S().settings) return;
    const st = S().settings;
    const mode = st.themeMode || (st.theme === 'dark' ? 'dark' : 'light');

    let effectiveTheme = 'light';
    let isAmoled = false;
    if (mode === 'amoled') {
      effectiveTheme = 'dark';
      isAmoled = true;
    } else if (mode === 'dark') {
      effectiveTheme = 'dark';
    } else if (mode === 'system' && window.matchMedia) {
      effectiveTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    st.theme = effectiveTheme;
    document.documentElement.setAttribute('data-theme', effectiveTheme);
    document.documentElement.setAttribute('data-amoled', isAmoled ? 'true' : 'false');

    const fs = ['sm', 'md', 'lg', 'xl'].includes(st.fontSize) ? st.fontSize : 'md';
    document.documentElement.setAttribute('data-font', fs);
    document.documentElement.setAttribute('data-home-clean', st.cleanHomeMode ? 'true' : 'false');
    document.documentElement.setAttribute('data-cb-safe', st.colorBlindSafe ? 'true' : 'false');
    const topScene = st.topbarFx === 'off' ? 'off' : (st.topbarFx === 'solid' ? 'solid' : 'auto');
    const redMotion = Boolean(st.reducedMotion);
    document.documentElement.setAttribute('data-topbar-fx', (topScene === 'off' || topScene === 'solid' || redMotion) ? 'off' : 'on');
    document.documentElement.setAttribute('data-topbar-scene', topScene);
    document.documentElement.setAttribute('data-reduced-motion', redMotion ? 'true' : 'false');
    const dens = ['compact', 'comfortable', 'spacious'].includes(st.cardDensity) ? st.cardDensity : 'comfortable';
    document.documentElement.setAttribute('data-density', dens);

    const ff = ['calm', 'noto', 'system'].includes(st.fontFamily) ? st.fontFamily : 'calm';
    document.documentElement.setAttribute('data-font-family', ff);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isAmoled ? '#091020' : (effectiveTheme === 'dark' ? '#0b1326' : '#0f172a'));
    }

    const darkBtn = document.getElementById('dark-mode-btn');
    if (darkBtn) {
      darkBtn.innerHTML = effectiveTheme === 'dark' ? IC().sun : IC().moon;
      darkBtn.setAttribute('aria-label', effectiveTheme === 'dark' ? L('লাইট মোড', 'Light Mode') : L('ডার্ক মোড', 'Dark Mode'));
    }
    try {
      const cs = getComputedStyle(document.documentElement);
      const pinOn = Boolean(st.pinEnabled && /^\d{4}$/.test(String(st.pinCode || '')));
      localStorage.setItem('ortholipi_fast_boot_v1', JSON.stringify({
        theme: effectiveTheme,
        amoled: isAmoled,
        accent: st.accent || 'emerald',
        primary: (cs.getPropertyValue('--primary') || '').trim(),
        primaryDark: (cs.getPropertyValue('--primary-dark') || '').trim(),
        primarySoft: (cs.getPropertyValue('--primary-soft') || '').trim(),
        fontSize: fs,
        fontFamily: ff,
        cleanHome: Boolean(st.cleanHomeMode),
        cbSafe: Boolean(st.colorBlindSafe),
        topbarFx: st.topbarFx === 'off' ? 'off' : 'auto',
        pinEnabled: pinOn,
        lang: st.appLang || 'bn'
      }));
    } catch (_) {}
    if (typeof syncTopBarThemeIcon === 'function') syncTopBarThemeIcon();
  }

  let themeSwitchRaf1 = 0;
  let themeSwitchRaf2 = 0;
  async function setDisplayThemeMode(mode) {
    if (!['light', 'dark', 'amoled', 'system'].includes(mode)) return;
    const root = document.documentElement;
    const effTheme = mode === 'light'
      ? 'light'
      : ((mode === 'dark' || mode === 'amoled')
        ? 'dark'
        : ((window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'));

    /* Freeze all CSS color/background transitions for 1 atomic paint frame (zero white button flicker!) */
    if (themeSwitchRaf1) { cancelAnimationFrame(themeSwitchRaf1); themeSwitchRaf1 = 0; }
    if (themeSwitchRaf2) { cancelAnimationFrame(themeSwitchRaf2); themeSwitchRaf2 = 0; }
    root.setAttribute('data-theme-switching', '1');

    if (S() && S().settings) {
      S().settings.themeMode = mode;
      S().settings.theme = effTheme;
    }

    if (App.UI) App.UI.applyTheme();
    applyFintechDisplayState();
    if (App.NativeAndroid && typeof App.NativeAndroid.syncNativeStatusBar === 'function') {
      App.NativeAndroid.syncNativeStatusBar();
    }
    if (document.getElementById('v30-settings-hub')) renderCalmSettingsHubOnly();

    void root.offsetHeight;
    themeSwitchRaf1 = requestAnimationFrame(() => {
      themeSwitchRaf1 = 0;
      themeSwitchRaf2 = requestAnimationFrame(() => {
        themeSwitchRaf2 = 0;
        root.removeAttribute('data-theme-switching');
      });
    });

    await Promise.all([
      S().saveSetting('themeMode', mode),
      S().saveSetting('theme', effTheme)
    ]);
  }

  async function setFontScale(size) {
    if (!['sm', 'md', 'lg', 'xl'].includes(size)) return;
    await S().saveSetting('fontSize', size);
    applyFintechDisplayState();
    if (S().activeTab === 'more' && !activeSubpageId) renderCalmSettingsHubOnly();
  }

  /* =========================================================
     4. HERO BALANCE CARD & 1-TAP PRIVACY EYE POLISH
     ========================================================= */
  function polishHomeScreen() {
    const home = document.getElementById('view-home');
    if (!home) return;
    const isPrivate = Boolean(S() && S().settings && S().settings.privacyMode);

    const balEl = home.querySelector('.v28-hero-balance') || home.querySelector('.hero-balance');
    if (balEl) balEl.classList.toggle('is-private', isPrivate);

    const eyeBtn = home.querySelector('[onclick*="togglePrivacyMode"]');
    if (eyeBtn) {
      eyeBtn.classList.toggle('is-privacy-on', isPrivate);
      eyeBtn.setAttribute('aria-pressed', isPrivate ? 'true' : 'false');
      eyeBtn.setAttribute('aria-label', isPrivate ? L('ব্যালেন্স দেখান', 'Show Balance') : L('ব্যালেন্স লুকান', 'Hide Balance'));
    }

    const statLbls = home.querySelectorAll('.v28-stat-lbl, .hero-stat-title');
    statLbls.forEach((lbl) => {
      if (lbl.dataset.v30ArrowDone) return;
      const t = (lbl.textContent || '').trim();
      if (t.includes('⬇')) {
        lbl.dataset.v30ArrowDone = '1';
        const clean = t.replace(/⬇\s*/g, '').trim();
        lbl.innerHTML = `${makeSvg(EXTRA_SVG_PATHS.arrowDownLeft, '')}<span>${U().escapeHtml(clean)}</span>`;
      } else if (t.includes('⬆')) {
        lbl.dataset.v30ArrowDone = '1';
        const clean = t.replace(/⬆\s*/g, '').trim();
        lbl.innerHTML = `${makeSvg(EXTRA_SVG_PATHS.arrowUpRight, '')}<span>${U().escapeHtml(clean)}</span>`;
      } else if (t.includes('●')) {
        lbl.dataset.v30ArrowDone = '1';
        const clean = t.replace(/●\s*/g, '').trim();
        lbl.innerHTML = `${makeSvg(EXTRA_SVG_PATHS.walletMini, '')}<span>${U().escapeHtml(clean)}</span>`;
      }
    });

    renderCalmHomeLedger();
    queueSweep(home);
  }

  /* =========================================================
     5. SETTINGS APPEARANCE UPGRADE
     ========================================================= */
  function upgradeSettingsAppearance() {
    const more = document.getElementById('view-more');
    if (!more || !S() || !S().settings) return;
    const st = S().settings;

    const darkToggle = more.querySelector('#settings-dark-toggle');
    const appearanceCard = darkToggle ? darkToggle.closest('.card') : null;
    if (appearanceCard) {
      const darkRow = darkToggle.closest('.setting-row');
      if (darkRow && !document.getElementById('v30-theme-mode-row')) {
        const curMode = st.themeMode || (st.theme === 'dark' ? 'dark' : 'light');
        const themeRow = document.createElement('div');
        themeRow.id = 'v30-theme-mode-row';
        themeRow.className = 'setting-row no-translate';
        themeRow.style.cssText = 'flex-direction:column;align-items:stretch;';
        themeRow.innerHTML = `
          <div style="margin-bottom:7px;">
            <div class="setting-title">${L('থিম মোড', 'Theme Mode')}</div>
            <div class="setting-sub">${L('AMOLED পিওর ব্ল্যাক ব্যাটারি ও চোখ দুটোই বাঁচায়', 'AMOLED True Black saves OLED battery')}</div>
          </div>
          <div class="v30-seg-4" role="radiogroup" aria-label="${L('থিম মোড', 'Theme Mode')}">
            <button type="button" class="segment-btn ${curMode === 'light' ? 'active' : ''}" data-tm="light">${L('লাইট', 'Light')}</button>
            <button type="button" class="segment-btn ${curMode === 'dark' ? 'active' : ''}" data-tm="dark">${L('ডার্ক', 'Dark')}</button>
            <button type="button" class="segment-btn ${curMode === 'amoled' ? 'active' : ''}" data-tm="amoled">AMOLED</button>
            <button type="button" class="segment-btn ${curMode === 'system' ? 'active' : ''}" data-tm="system">${L('অটো', 'Auto')}</button>
          </div>
        `;
        darkRow.style.display = 'none';
        darkRow.insertAdjacentElement('afterend', themeRow);
        themeRow.querySelectorAll('[data-tm]').forEach((b) => {
          b.onclick = () => {
            U().haptic(10);
            setDisplayThemeMode(b.getAttribute('data-tm'));
          };
        });
      }

      const fontSeg = appearanceCard.querySelector('[onclick*="setFontSize"]')?.closest('.setting-row');
      if (fontSeg && !fontSeg.dataset.v30FontUpgraded) {
        fontSeg.dataset.v30FontUpgraded = '1';
        fontSeg.classList.add('no-translate');
        const fs = st.fontSize || 'md';
        fontSeg.innerHTML = `
          <div style="margin-bottom:7px;">
            <div class="setting-title">${L('লেখার সাইজ', 'Text Size')}</div>
          </div>
          <div class="v30-seg-4" role="radiogroup" aria-label="${L('লেখার সাইজ', 'Text Size')}">
            <button type="button" class="segment-btn ${fs === 'sm' ? 'active' : ''}" data-fs="sm">${L('ছোট', 'Small')}</button>
            <button type="button" class="segment-btn ${fs === 'md' ? 'active' : ''}" data-fs="md">${L('মাঝারি', 'Medium')}</button>
            <button type="button" class="segment-btn ${fs === 'lg' ? 'active' : ''}" data-fs="lg">${L('বড়', 'Large')}</button>
            <button type="button" class="segment-btn ${fs === 'xl' ? 'active' : ''}" data-fs="xl">${L('বৃহৎ', 'XL')}</button>
          </div>
        `;
        fontSeg.querySelectorAll('[data-fs]').forEach((b) => {
          b.onclick = () => {
            U().haptic(10);
            setFontScale(b.getAttribute('data-fs'));
          };
        });
      }

      if (!document.getElementById('v30-clean-home-row')) {
        const cleanRow = document.createElement('div');
        cleanRow.id = 'v30-clean-home-row';
        cleanRow.className = 'setting-row no-translate';
        cleanRow.innerHTML = `
          <div>
            <div class="setting-title">${L('ক্লিন হোম স্ক্রিন', 'Minimal Home View')}</div>
            <div class="setting-sub">${L('উক্তি ব্যানার লুকিয়ে পরিচ্ছন্ন ড্যাশবোর্ড', 'Hide quote banner for a calmer dashboard')}</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="v30-clean-home-toggle" ${st.cleanHomeMode ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        `;
        appearanceCard.appendChild(cleanRow);
        document.getElementById('v30-clean-home-toggle').onchange = async (e) => {
          await S().saveSetting('cleanHomeMode', e.target.checked);
          applyFintechDisplayState();
        };
      }

      if (!document.getElementById('v30-cb-safe-row')) {
        const cbRow = document.createElement('div');
        cbRow.id = 'v30-cb-safe-row';
        cbRow.className = 'setting-row no-translate';
        cbRow.innerHTML = `
          <div>
            <div class="setting-title">${L('কালার-ব্লাইন্ড সেফ মোড', 'Color-Blind Safe Mode')}</div>
            <div class="setting-sub">${L('আয়-ব্যয় ও চার্টে উচ্চ কনট্রাস্ট নীল-কমলা প্যাটার্ন', 'High-contrast blue/orange & striped indicators')}</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="v30-cb-safe-toggle" ${st.colorBlindSafe ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        `;
        appearanceCard.appendChild(cbRow);
        document.getElementById('v30-cb-safe-toggle').onchange = async (e) => {
          await S().saveSetting('colorBlindSafe', e.target.checked);
          applyFintechDisplayState();
        };
      }
    }

    requestAnimationFrame(() => {
      const oldBar = document.getElementById('v30-version-bar');
      if (oldBar) oldBar.remove();
      const foot = document.getElementById('v28-version-footer');
      if (foot) foot.style.display = 'none';

      const bar = document.createElement('div');
      bar.id = 'v30-version-bar';
      bar.className = 'v30-version-bar no-translate';
      const liveVer = (App.NativeAndroid && typeof App.NativeAndroid.getInstalledAppVersion === 'function')
        ? App.NativeAndroid.getInstalledAppVersion()
        : (window.APP_VERSION || '3.6.4');
      bar.innerHTML = `
        <span>Ortho Lipi v${U().escapeHtml(liveVer)} LTS</span>
        <button type="button" class="v30-wn-trigger" id="v30-open-whats-new">
          ${makeSvg(EXTRA_SVG_PATHS.sparkles, '')}
          <span>${L('নতুন কী আছে', "What's New")}</span>
        </button>
      `;
      more.appendChild(bar);
      document.getElementById('v30-open-whats-new').onclick = () => openWhatsNewModal();
      reorganizeSettingsIntoGroups();
      setTimeout(() => reorganizeSettingsIntoGroups(), 260);
      queueSweep(more);
    });
  }

  /* =========================================================
     6. UPGRADED 3-STEP FINTECH ONBOARDING
     ========================================================= */
  const OB_ACCENTS = [
    { key: 'emerald', color: '#059669', name: 'Emerald' },
    { key: 'ocean', color: '#2563eb', name: 'Ocean' },
    { key: 'teal', color: '#0d9488', name: 'Teal' },
    { key: 'purple', color: '#7c3aed', name: 'Violet' },
    { key: 'sunset', color: '#ea580c', name: 'Amber' },
    { key: 'rose', color: '#e11d48', name: 'Rose' }
  ];

  let v30ObStep = 1;
  let v30ObData = {
    lang: 'bn',
    name: '',
    themeMode: 'dark',
    accent: 'emerald',
    fontSize: 'md',
    balances: {}
  };

  function installFintechOnboarding() {
    if (!App.Premium) return;

    App.Premium.startOnboarding = function () {
      const overlay = document.getElementById('onboarding-screen');
      if (!overlay) return;
      const st = (S() && S().settings) || {};
      v30ObStep = 1;
      v30ObData = {
        lang: st.appLang || 'bn',
        name: st.profileName === 'ব্যবহারকারী' ? '' : (st.profileName || ''),
        themeMode: st.themeMode || (st.theme === 'dark' ? 'dark' : 'light'),
        accent: st.accent || 'emerald',
        fontSize: st.fontSize || 'md',
        balances: {}
      };
      S().getAccountWallets().forEach((w) => {
        v30ObData.balances[w.id] = U().safeNum(w.initialBalance);
      });
      overlay.classList.remove('hidden');
      overlay.setAttribute('aria-hidden', 'false');
      this._renderOnboardingStep();
    };

    App.Premium._renderOnboardingStep = function () {
      const box = document.getElementById('onboarding-content');
      if (!box) return;
      const en = v30ObData.lang === 'en';
      const T = (bn, e) => (en ? e : bn);

      const bar = `
        <div class="v30-ob-bar" aria-label="Step ${v30ObStep} of 3">
          <span class="v30-ob-seg ${v30ObStep >= 1 ? 'active' : ''}"></span>
          <span class="v30-ob-seg ${v30ObStep >= 2 ? 'active' : ''}"></span>
          <span class="v30-ob-seg ${v30ObStep >= 3 ? 'active' : ''}"></span>
        </div>
      `;

      if (v30ObStep === 1) {
        const canRestore = !(App.CloudAuth && App.CloudAuth.isSignedIn());
        box.innerHTML = `
          <div class="v30-ob-wrap no-translate">
            ${bar}
            <div class="v30-ob-hero">
              <div class="v30-ob-badge">${makeSvg(EXTRA_SVG_PATHS.walletMini, '')}</div>
              <div class="v30-ob-title">${T('অর্থলিপিতে স্বাগতম', 'Welcome to Ortho Lipi')}</div>
              <div class="v30-ob-sub">${T('৩০ সেকেন্ডে আপনার ব্যক্তিগত হিসাব খাতা সাজিয়ে নিন', 'Set up your personal finance workspace in 30 seconds')}</div>
            </div>

            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">${T('ভাষা নির্বাচন', 'Language')}</label>
              <div class="segment" style="margin-bottom:0;">
                <button type="button" class="segment-btn ${!en ? 'active' : ''}" id="v30-ob-lang-bn">বাংলা</button>
                <button type="button" class="segment-btn ${en ? 'active' : ''}" id="v30-ob-lang-en">English</button>
              </div>
            </div>

            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">${T('আপনার নাম', 'Your Name')}</label>
              <input type="text" id="v30-ob-name" class="form-control" placeholder="${T('যেমন: আকাশ', 'e.g. Akash')}" value="${U().escapeHtml(v30ObData.name)}" />
            </div>

            <div class="v30-ob-actions">
              <button type="button" class="btn btn-secondary" style="flex:0 0 92px;" id="v30-ob-skip">${T('এড়িয়ে যান', 'Skip')}</button>
              <button type="button" class="btn btn-primary btn-block" id="v30-ob-next1">${T('পরবর্তী', 'Continue')}</button>
            </div>

            ${canRestore ? `
              <div class="v30-ob-restore" style="margin-top:2px;">
                <button type="button" class="v30-ob-restore-btn" id="v30-ob-restore-btn">
                  ${makeSvg(EXTRA_SVG_PATHS.cloud, '')}
                  <span>${T('আগে অ্যাকাউন্ট ছিল? লগইন করে ডেটা ফেরত আনুন', 'Already have an account? Sign in to restore')}</span>
                </button>
              </div>
            ` : ''}
          </div>
        `;

        document.getElementById('v30-ob-lang-bn').onclick = () => {
          v30ObData.name = (document.getElementById('v30-ob-name')?.value || '').trim();
          v30ObData.lang = 'bn';
          this._renderOnboardingStep();
        };
        document.getElementById('v30-ob-lang-en').onclick = () => {
          v30ObData.name = (document.getElementById('v30-ob-name')?.value || '').trim();
          v30ObData.lang = 'en';
          this._renderOnboardingStep();
        };
        document.getElementById('v30-ob-skip').onclick = () => this.skipOnboarding();
        document.getElementById('v30-ob-next1').onclick = () => {
          v30ObData.name = (document.getElementById('v30-ob-name')?.value || '').trim();
          v30ObStep = 2;
          this._renderOnboardingStep();
        };
        const restBtn = document.getElementById('v30-ob-restore-btn');
        if (restBtn) {
          restBtn.onclick = () => {
            if (App.CloudAuth && typeof App.CloudAuth.openAuthModal === 'function') {
              App.CloudAuth.openAuthModal('signin');
              const mo = document.getElementById('modal-overlay');
              if (mo) mo.style.zIndex = '9950';
            } else if (U() && typeof U().toast === 'function') {
              U().toast(T('লগইন মডিউল লোড হচ্ছে, আবার চাপুন', 'Loading sign-in, tap again'));
            }
          };
        }
      } else if (v30ObStep === 2) {
        box.innerHTML = `
          <div class="v30-ob-wrap no-translate">
            ${bar}
            <div class="v30-ob-hero">
              <div class="v30-ob-badge">${makeSvg(EXTRA_SVG_PATHS.palette, '')}</div>
              <div class="v30-ob-title">${T('পছন্দের ডিজাইন বেছে নিন', 'Choose Your Look')}</div>
              <div class="v30-ob-sub">${T('পরে যেকোনো সময় সেটিংস থেকে বদলাতে পারবেন', 'You can customize this anytime in Settings')}</div>
            </div>

            <div>
              <label class="form-label" style="display:block;margin-bottom:6px;">${T('থিম', 'Theme')}</label>
              <div class="v30-ob-theme-grid">
                <button type="button" class="v30-ob-theme-card ${v30ObData.themeMode === 'light' ? 'active' : ''}" data-ob-tm="light">
                  <span class="v30-ob-theme-preview p-light"></span>
                  <span>${T('লাইট', 'Light')}</span>
                </button>
                <button type="button" class="v30-ob-theme-card ${v30ObData.themeMode === 'dark' ? 'active' : ''}" data-ob-tm="dark">
                  <span class="v30-ob-theme-preview p-dark"></span>
                  <span>${T('ডার্ক', 'Dark')}</span>
                </button>
                <button type="button" class="v30-ob-theme-card ${v30ObData.themeMode === 'amoled' ? 'active' : ''}" data-ob-tm="amoled">
                  <span class="v30-ob-theme-preview p-amoled"></span>
                  <span>AMOLED</span>
                </button>
              </div>
            </div>

            <div>
              <label class="form-label" style="display:block;margin-bottom:7px;">${T('অ্যাকসেন্ট রঙ', 'Accent Color')}</label>
              <div class="v30-ob-swatches">
                ${OB_ACCENTS.map((a) => `
                  <button type="button" class="v30-ob-swatch ${v30ObData.accent === a.key ? 'active' : ''}"
                    style="background:${a.color};" aria-label="${a.name}" data-ob-ac="${a.key}"></button>
                `).join('')}
              </div>
            </div>

            <div>
              <label class="form-label" style="display:block;margin-bottom:6px;">${T('লেখার সাইজ', 'Text Size')}</label>
              <div class="v30-seg-4">
                <button type="button" class="segment-btn ${v30ObData.fontSize === 'sm' ? 'active' : ''}" data-ob-fs="sm">${T('ছোট', 'Small')}</button>
                <button type="button" class="segment-btn ${v30ObData.fontSize === 'md' ? 'active' : ''}" data-ob-fs="md">${T('মাঝারি', 'Medium')}</button>
                <button type="button" class="segment-btn ${v30ObData.fontSize === 'lg' ? 'active' : ''}" data-ob-fs="lg">${T('বড়', 'Large')}</button>
                <button type="button" class="segment-btn ${v30ObData.fontSize === 'xl' ? 'active' : ''}" data-ob-fs="xl">${T('বৃহৎ', 'XL')}</button>
              </div>
            </div>

            <div class="v30-ob-actions">
              <button type="button" class="btn btn-secondary" style="flex:0 0 92px;" id="v30-ob-back2">${T('পেছনে', 'Back')}</button>
              <button type="button" class="btn btn-primary btn-block" id="v30-ob-next2">${T('পরবর্তী', 'Continue')}</button>
            </div>
          </div>
        `;

        box.querySelectorAll('[data-ob-tm]').forEach((b) => {
          b.onclick = () => {
            v30ObData.themeMode = b.getAttribute('data-ob-tm');
            const eff = v30ObData.themeMode === 'light' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', eff);
            document.documentElement.setAttribute('data-amoled', v30ObData.themeMode === 'amoled' ? 'true' : 'false');
            this._renderOnboardingStep();
          };
        });
        box.querySelectorAll('[data-ob-ac]').forEach((b) => {
          b.onclick = () => {
            v30ObData.accent = b.getAttribute('data-ob-ac');
            document.documentElement.setAttribute('data-accent', v30ObData.accent);
            this._renderOnboardingStep();
          };
        });
        box.querySelectorAll('[data-ob-fs]').forEach((b) => {
          b.onclick = () => {
            v30ObData.fontSize = b.getAttribute('data-ob-fs');
            document.documentElement.setAttribute('data-font', v30ObData.fontSize);
            this._renderOnboardingStep();
          };
        });
        document.getElementById('v30-ob-back2').onclick = () => { v30ObStep = 1; this._renderOnboardingStep(); };
        document.getElementById('v30-ob-next2').onclick = () => { v30ObStep = 3; this._renderOnboardingStep(); };
      } else {
        const wallets = S().getAccountWallets();
        box.innerHTML = `
          <div class="v30-ob-wrap no-translate">
            ${bar}
            <div class="v30-ob-hero">
              <div class="v30-ob-badge">${makeSvg(EXTRA_SVG_PATHS.banknote, '')}</div>
              <div class="v30-ob-title">${T('শুরুর ব্যালেন্স', 'Starting Balances')}</div>
              <div class="v30-ob-sub">${T('হাতে বা অ্যাকাউন্টে কত টাকা আছে লিখুন (ঐচ্ছিক)', 'Enter current balances or leave blank')}</div>
            </div>

            <div>
              ${wallets.map((w) => `
                <div class="v30-ob-wal-row">
                  <div class="v30-ob-wal-ico">${IC().render(w.icon, '')}</div>
                  <div class="v30-ob-wal-name">${U().escapeHtml(w.name)}</div>
                  <input type="number" step="any" min="0" class="form-control v30-ob-wal-inp" data-wid="${w.id}" placeholder="0" value="${v30ObData.balances[w.id] || ''}" />
                </div>
              `).join('')}
            </div>

            <div class="v30-ob-actions">
              <button type="button" class="btn btn-secondary" style="flex:0 0 92px;" id="v30-ob-back3">${T('পেছনে', 'Back')}</button>
              <button type="button" class="btn btn-primary btn-block" id="v30-ob-finish">${T('শুরু করুন', 'Get Started')}</button>
            </div>
          </div>
        `;

        document.getElementById('v30-ob-back3').onclick = () => {
          box.querySelectorAll('.v30-ob-wal-inp').forEach((inp) => {
            v30ObData.balances[inp.getAttribute('data-wid')] = Math.max(0, U().safeNum(inp.value));
          });
          v30ObStep = 2;
          this._renderOnboardingStep();
        };
        document.getElementById('v30-ob-finish').onclick = async () => {
          U().haptic(16);
          box.querySelectorAll('.v30-ob-wal-inp').forEach((inp) => {
            v30ObData.balances[inp.getAttribute('data-wid')] = Math.max(0, U().safeNum(inp.value));
          });
          if (v30ObData.name) await S().saveSetting('profileName', v30ObData.name);
          await S().saveSetting('appLang', v30ObData.lang);
          await S().saveSetting('themeMode', v30ObData.themeMode);
          await S().saveSetting('theme', v30ObData.themeMode === 'light' ? 'light' : 'dark');
          await S().saveSetting('accent', v30ObData.accent);
          await S().saveSetting('fontSize', v30ObData.fontSize);
          await S().saveSetting('onboardingDone', true);

          for (const w of S().getAccountWallets()) {
            if (v30ObData.balances[w.id] !== undefined) {
              w.initialBalance = U().safeNum(v30ObData.balances[w.id]);
              await DB().put('wallets', w);
            }
          }

          const overlay = document.getElementById('onboarding-screen');
          if (overlay) {
            overlay.classList.add('hidden');
            overlay.setAttribute('aria-hidden', 'true');
          }
          if (App.I18n && typeof App.I18n.setLang === 'function') {
            await App.I18n.setLang(v30ObData.lang);
          } else if (App.UI) {
            App.UI.refreshAll();
          }
          U().toast(en ? 'Your workspace is ready' : 'আপনার হিসাব খাতা প্রস্তুত');
        };
      }
    };
  }

  /* =========================================================
     7. WHAT'S NEW IN v3.0 SHEET (Clean, Zero Jargon)
     ========================================================= */
  function openWhatsNewModal() {
    localStorage.setItem(WHATS_NEW_KEY, WHATS_NEW_VER);
    const items = [
      {
        ico: 'shieldCheck',
        title: L('ইন্টারঅ্যাক্টিভ সিকিউরিটি চেকআপ (০–১০০%), অটো-লক ও প্রাইভেসি শিল্ড', 'Security Checkup (0–100%), Auto-Lock & Privacy Shield'),
        desc: L('অ্যাপ মিনিমাইজ করলেই স্বয়ংক্রিয় ব্যাকগ্রাউন্ড প্রাইভেসি শিল্ড, রিয়েল অটো-লক টাইমার (সাথে সাথে/১/৫/১৫ মি) এবং ডিকয় পিন শর্টকাট।', 'Instant app-switcher privacy shield, real auto-lock timer (Immediate/1/5/15m) & direct Decoy PIN vault access.')
      },
      {
        ico: 'keyLock',
        title: L('৬টি ওয়ান-টাইম ইমার্জেন্সি রিকভারি কোড ও সিকিউরিটি অডিট লগ', '6 One-Time Emergency Recovery Codes & Audit Timeline'),
        desc: L('GitHub/Google স্টাইল OL-XXXX-XXXX রিকভারি কোড যা সরাসরি পিন আনলকে কাজ করে, সাথে সাম্প্রতিক সব নিরাপত্তা ঘটনার টাইমলাইন লগ।', 'GitHub/Google-style OL-XXXX-XXXX recovery codes wired directly into PIN unlock, plus a live security activity log.')
      },
      {
        ico: 'activity',
        title: L('২২-স্টোর অটো-রিপেয়ার, ডিবাগ রিপোর্ট, রিমাইন্ডার ও পিসি শর্টকাট', '22-Store Auto-Repair, Debug Report, Reminders & PC Shortcuts'),
        desc: L('এক-ট্যাপে ডেটাবেস ইন্টিগ্রিটি অটো-রিপেয়ার ও ডিবাগ কপি, দৈনিক রিমাইন্ডার ও কুইট আওয়ার্স এবং পিসি কিবোর্ড শর্টকাট চিট-শিট।', '1-tap IndexedDB integrity auto-repair, sanitized debug copy, daily reminders/quiet hours & PC shortcut cheat-sheet.')
      }
    ];

    U().openModal(
      L('নতুন কী আছে', "What's New"),
      `
        <div class="v30-wn-wrap no-translate">
          <div class="v30-wn-hero">
            <div class="v30-wn-mark">৳</div>
            <div>
              <div style="font-weight:800;font-size:1rem;color:var(--text);">Ortho Lipi</div>
              <div class="setting-sub">${L('নতুন ডিজাইন, দ্রুত সিঙ্ক ও দীর্ঘমেয়াদী সুরক্ষা', 'Refined design, seamless sync, built to last')}</div>
            </div>
          </div>

          <div class="v30-wn-list">
            ${items.map((it) => `
              <div class="v30-wn-item">
                <div class="v30-wn-ico">${makeSvg(EXTRA_SVG_PATHS[it.ico], '')}</div>
                <div>
                  <div class="v30-wn-title">${it.title}</div>
                  <div class="v30-wn-desc">${it.desc}</div>
                </div>
              </div>
            `).join('')}
          </div>

          <button type="button" class="btn btn-primary btn-block" onclick="App.Utils.closeModal()" style="border-radius:12px;">
            ${L('বুঝেছি', 'Got It')}
          </button>
        </div>
      `
    );
  }


  /* =========================================================
     10. PHASE 1 (v3.0.3): CALM & PREMIUM EYE-FRIENDLY ENGINE
         • Ice-Gray Light (#F4F6FA) & Soft Charcoal Dark (#11151C)
         • Reduced Font-Weight Glare + Font Family Selector
         • Context-Aware Flat Top Bar (Zero Clutter)
         • Grouped Settings Hub + Native Slide-In Sub-Pages
         • Editable Profile Sub-Page + 100% Bottom Nav i18n Fix
     ========================================================= */
  const PROFILE_EXT_KEY = 'ortholipi_v30_profile_ext';
  const USER_ID_KEY = 'ortholipi_v30_local_uid';
  let activeSubpageId = null;
  let activeSubpageBucket = null;
  let settingsObserver = null;
  let isReorgSettings = false;
  let settingsBuckets = { cloud: [], account: [], security: [], health: [], reminders: [] };

  function injectCalmPhase1Styles() {
    if (document.getElementById('v303-calm-ui-style')) return;
    const style = document.createElement('style');
    style.id = 'v303-calm-ui-style';
    style.textContent = `
      /* --- 1. EYE-FRIENDLY COLOR TOKENS --- */
      :root,
      html[data-theme="light"] {
        --bg: #f4f6fa !important;
        --surface: #ffffff !important;
        --surface-2: #eef2f7 !important;
        --card-bg: #ffffff !important;
        --text: #1e293b !important;
        --text-muted: #64748b !important;
        --border: rgba(15, 23, 42, 0.075) !important;
        --income: #16a34a !important;
        --expense: #dc2626 !important;
        --v303-divider: rgba(15, 23, 42, 0.065);
        --v303-shadow: 0 1px 3px rgba(15, 23, 42, 0.045);
        --v303-pill-bg: #eef2f7;
        --v303-accent-soft: rgba(37, 99, 235, 0.1);
      }

      html[data-theme="dark"]:not([data-amoled="true"]) {
        --bg: #11151c !important;
        --surface: #1a202c !important;
        --surface-2: #232b3a !important;
        --card-bg: #1a202c !important;
        --text: #e2e8f0 !important;
        --text-muted: #94a3b8 !important;
        --border: rgba(226, 232, 240, 0.08) !important;
        --income: #34d399 !important;
        --expense: #f87171 !important;
        --v303-divider: rgba(226, 232, 240, 0.075);
        --v303-shadow: 0 1px 4px rgba(0, 0, 0, 0.22);
        --v303-pill-bg: #232b3a;
        --v303-accent-soft: rgba(59, 130, 246, 0.16);
      }

      html[data-theme="dark"][data-amoled="true"] {
        --bg: #000000 !important;
        --surface: #0d1016 !important;
        --surface-2: #161b24 !important;
        --card-bg: #0d1016 !important;
        --text: #e2e8f0 !important;
        --text-muted: #8b95a5 !important;
        --border: rgba(255, 255, 255, 0.09) !important;
        --income: #34d399 !important;
        --expense: #f87171 !important;
        --v303-divider: rgba(255, 255, 255, 0.08);
        --v303-shadow: none;
        --v303-pill-bg: #161b24;
        --v303-accent-soft: rgba(59, 130, 246, 0.16);
      }

      /* --- v3.4.0 WORKING COLOR-BLIND SAFE MODE (Overrides theme vars cleanly!) --- */
      html[data-theme="light"][data-cb-safe="true"] {
        --income: #0284c7 !important;
        --income-bg: rgba(2, 132, 199, 0.14) !important;
        --expense: #ea580c !important;
        --expense-bg: rgba(234, 88, 12, 0.14) !important;
      }
      html[data-theme="dark"][data-cb-safe="true"] {
        --income: #38bdf8 !important;
        --income-bg: rgba(56, 189, 248, 0.18) !important;
        --expense: #fb923c !important;
        --expense-bg: rgba(251, 146, 60, 0.18) !important;
      }
      html[data-cb-safe="true"] .v303-row-ico-inc,
      html[data-cb-safe="true"] .v303-tx-sign.inc {
        background: var(--income-bg) !important;
        color: var(--income) !important;
        border: 1.5px solid var(--income) !important;
      }
      html[data-cb-safe="true"] .v303-row-ico-exp,
      html[data-cb-safe="true"] .v303-tx-sign.exp {
        background: var(--expense-bg) !important;
        color: var(--expense) !important;
        border: 1.5px dashed var(--expense) !important;
      }

      /* --- v3.4.0 WORKING CLEAN HOME SCREEN (Ultra-Minimal Calm Ledger!) --- */
      html[data-home-clean="true"] #v308-slot-wallets,
      html[data-home-clean="true"] #v308-slot-quickEntry,
      html[data-home-clean="true"] #v308-slot-budget,
      html[data-home-clean="true"] #v308-slot-dues,
      html[data-home-clean="true"] #v308-slot-notes,
      html[data-home-clean="true"] #v303-calm-home .v303-search-wrap,
      html[data-home-clean="true"] #hisab-home-note-banner {
        display: none !important;
      }

      /* --- 2. CALM TYPOGRAPHY & DE-GLARE --- */
      html[data-font-family="calm"] body {
        font-family: 'Hind Siliguri', 'Noto Sans Bengali', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
      }
      html[data-font-family="noto"] body {
        font-family: 'Noto Sans Bengali', 'Hind Siliguri', system-ui, sans-serif !important;
      }
      html[data-font-family="system"] body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
      }

      body {
        background: var(--bg) !important;
        color: var(--text) !important;
        font-weight: 400;
        line-height: 1.5;
        -webkit-font-smoothing: antialiased;
      }

      .card, .settings-card, .tool-card {
        background: var(--surface) !important;
        border: 1px solid var(--border) !important;
        border-radius: 16px !important;
        box-shadow: var(--v303-shadow) !important;
      }

      .setting-title, .card-title, .tx-title, .section-title {
        font-weight: 500 !important;
        color: var(--text) !important;
        letter-spacing: 0.005em;
      }
      .setting-sub, .tx-sub, .muted {
        color: var(--text-muted) !important;
        font-weight: 400 !important;
      }
      h1, h2, h3, .hero-balance, .v28-hero-balance, .tx-amount {
        font-weight: 600 !important;
        font-variant-numeric: tabular-nums;
      }

      /* --- 3. FLAT CONTEXT-AWARE TOP BAR --- */
      header, .app-header, .top-header, #app-header {
        background: var(--bg) !important;
        background-image: none !important;
        color: var(--text) !important;
        box-shadow: none !important;
        border-bottom: 1px solid var(--border) !important;
      }
      header *, .app-header *, .top-header *, #app-header * {
        text-shadow: none !important;
      }
      header .brand-name, .app-header .brand-name,
      header .app-title, .app-header .app-title,
      header h1, .app-header h1 {
        color: var(--text) !important;
        font-weight: 600 !important;
      }
      header button, .app-header button, .top-header button, #app-header button {
        color: var(--text) !important;
      }
      html[data-v303-ctx-bar="on"] header:not(#v30-ctx-topbar):not(.v303-sub-header),
      html[data-v303-ctx-bar="on"] .app-header:not(#v30-ctx-topbar),
      html[data-v303-ctx-bar="on"] .top-header:not(#v30-ctx-topbar),
      html[data-v303-ctx-bar="on"] #app-header {
        display: none !important;
      }

      #v30-ctx-topbar {
        position: sticky;
        top: 0;
        z-index: 900;
        width: 100%;
        box-sizing: border-box;
        flex-shrink: 0;
        display: none;
        align-items: center;
        justify-content: space-between;
        min-height: 58px;
        padding: 8px 14px;
        padding-top: calc(env(safe-area-inset-top, 0px) + 8px);
        background: linear-gradient(135deg, #e8f1ff 0%, #f3f0ff 52%, #e8faf2 100%);
        border-bottom: 1px solid rgba(37, 99, 235, 0.11);
        box-shadow: 0 4px 16px rgba(15, 23, 42, 0.045);
        color: #0f172a;
      }
      html[data-theme="dark"]:not([data-amoled="true"]) #v30-ctx-topbar {
        background: linear-gradient(135deg, #151e30 0%, #1b1e34 54%, #112428 100%);
        border-bottom: 1px solid rgba(148, 163, 184, 0.14);
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.34);
        color: #f8fafc;
      }
      html[data-theme="dark"][data-amoled="true"] #v30-ctx-topbar {
        background: linear-gradient(135deg, #090d16 0%, #0f1422 55%, #071416 100%);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        box-shadow: none;
        color: #ffffff;
      }
      html[data-v303-ctx-bar="on"] #v30-ctx-topbar {
        display: flex;
      }
      .v303-ctx-btn {
        width: 37px;
        height: 37px;
        flex-shrink: 0;
        border-radius: 999px;
        border: 1px solid rgba(15, 23, 42, 0.1);
        background: rgba(255, 255, 255, 0.94);
        color: #0f172a;
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.07);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        transition: transform 0.12s ease;
      }
      html[data-theme="dark"] .v303-ctx-btn {
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.18);
        color: #f8fafc;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.22);
      }
      html[data-theme="dark"][data-amoled="true"] .v303-ctx-btn {
        background: rgba(255, 255, 255, 0.13);
        border-color: rgba(255, 255, 255, 0.2);
        color: #ffffff;
      }
      /* Avatar inner fallback layer: NEVER blank or broken icon */
      .v303-avatar,
      .v304-top-avatar {
        position: relative !important;
      }
      .v308-av-init {
        position: relative;
        z-index: 1;
        line-height: 1;
        user-select: none;
      }
      .v303-avatar img,
      .v304-top-avatar img {
        position: absolute;
        inset: 0;
        z-index: 2;
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 999px;
      }
      .v308-prof-av-btn {
        position: relative;
        border: none;
        padding: 0;
        background: transparent;
        cursor: pointer;
        flex-shrink: 0;
      }
      .v308-cam-badge {
        position: absolute;
        right: -2px;
        bottom: -2px;
        z-index: 4;
        width: 24px;
        height: 24px;
        border-radius: 999px;
        background: #2563eb;
        color: #ffffff;
        border: 2px solid var(--surface);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(37, 99, 235, 0.35);
      }
      .v308-cam-badge svg {
        width: 12px;
        height: 12px;
      }

      /* --- v3.1.0 MESS HERO CARD (Immune to .card surface override) --- */
      .v310-mess-hero-card {
        background: linear-gradient(135deg, #065f46 0%, #0f766e 55%, #1d4ed8 100%) !important;
        color: #ffffff !important;
        border: none !important;
        border-radius: 16px !important;
        padding: 14px !important;
        margin-bottom: 12px !important;
        box-shadow: 0 8px 22px rgba(6, 95, 70, 0.22) !important;
      }
      .v310-mess-hero-card * {
        color: #ffffff !important;
      }

      /* --- v3.4.1 CRISP DUAL LIGHT (SNOWFALL) & DARK (STARRY SHOOTING STARS) TOP BAR FX --- */
      #v30-ctx-topbar {
        overflow: hidden !important;
        position: sticky !important;
        isolation: isolate;
      }
      #v30-ctx-topbar > *:not(#v310-topbar-fx) {
        position: relative;
        z-index: 2;
      }
      #v310-topbar-fx,
      .v310-sub-fx {
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        overflow: hidden;
      }
      /* When user turns off animated effects, keep calm panoramic landscape visible and stop motion only */
      html[data-topbar-fx="off"] #v310-topbar-fx *,
      html[data-topbar-fx="off"] .v310-sub-fx * {
        animation: none !important;
      }
      html[data-topbar-fx="off"] #v310-topbar-fx .v352-meteor,
      html[data-topbar-fx="off"] .v310-sub-fx .v352-meteor,
      html[data-topbar-fx="off"] #v310-topbar-fx .v310-meteor,
      html[data-topbar-fx="off"] .v310-sub-fx .v310-meteor,
      html[data-topbar-fx="off"] #v310-topbar-fx .v352-bird,
      html[data-topbar-fx="off"] .v310-sub-fx .v352-bird {
        display: none !important;
      }
      .v303-sub-header {
        position: relative;
        overflow: hidden;
        isolation: isolate;
      }
      .v303-sub-header > *:not(.v310-sub-fx) {
        position: relative;
        z-index: 2;
      }
      .v310-fx-light,
      .v310-fx-dark {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      html[data-theme="light"] .v310-fx-light { display: block; }
      html[data-theme="light"] .v310-fx-dark { display: none; }
      html[data-theme="dark"] .v310-fx-light { display: none; }
      html[data-theme="dark"] .v310-fx-dark { display: block; }

      .v310-aurora-glow {
        position: absolute;
        inset: -25% -12%;
        pointer-events: none;
      }
      html[data-theme="light"] .v310-aurora-glow {
        background: radial-gradient(ellipse at 18% 35%, rgba(59, 130, 246, 0.16), transparent 55%),
                    radial-gradient(ellipse at 82% 55%, rgba(14, 165, 233, 0.14), transparent 55%);
        animation-name: v310GlowShift !important;
        animation-duration: 9s !important;
        animation-timing-function: ease-in-out !important;
        animation-iteration-count: infinite !important;
        animation-direction: alternate !important;
      }
      html[data-theme="dark"] .v310-aurora-glow {
        background: radial-gradient(ellipse at 22% 45%, rgba(56, 189, 248, 0.24), transparent 55%),
                    radial-gradient(ellipse at 78% 35%, rgba(139, 92, 246, 0.24), transparent 55%);
        animation-name: v310GlowShift !important;
        animation-duration: 8s !important;
        animation-timing-function: ease-in-out !important;
        animation-iteration-count: infinite !important;
        animation-direction: alternate !important;
      }

      /* Light Mode: Real Crisp 6-Point Falling Snowflakes (60fps Android WebView GPU Safe) */
      html:not([data-topbar-fx="off"]) #v310-topbar-fx .v310-snow,
      html:not([data-topbar-fx="off"]) .v310-sub-fx .v310-snow,
      .v310-snow {
        position: absolute;
        top: -20px;
        color: #2563eb;
        opacity: 0.78;
        will-change: transform, opacity;
        backface-visibility: hidden;
        animation-name: v310SnowFall !important;
        animation-timing-function: linear !important;
        animation-iteration-count: infinite !important;
        animation-play-state: running !important;
      }
      .v310-snow svg {
        display: block;
        width: 100%;
        height: 100%;
      }

      /* Dark & AMOLED Mode: Glowing 4-Point Twinkling Stars + Shooting Stars (60fps Android WebView GPU Safe) */
      html:not([data-topbar-fx="off"]) #v310-topbar-fx .v310-star,
      html:not([data-topbar-fx="off"]) .v310-sub-fx .v310-star,
      .v310-star {
        position: absolute;
        color: #bae6fd;
        will-change: transform, opacity;
        backface-visibility: hidden;
        animation-name: v310StarTwinkle !important;
        animation-timing-function: ease-in-out !important;
        animation-iteration-count: infinite !important;
        animation-play-state: running !important;
      }
      .v310-star.is-gold {
        color: #fde68a;
      }
      .v310-star svg {
        display: block;
        width: 100%;
        height: 100%;
      }
      html:not([data-topbar-fx="off"]) #v310-topbar-fx .v310-meteor,
      html:not([data-topbar-fx="off"]) .v310-sub-fx .v310-meteor,
      .v310-meteor {
        position: absolute;
        top: 6px;
        width: 46px;
        height: 2px;
        border-radius: 999px;
        background: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgba(125, 211, 252, 0.78) 60%, #ffffff 100%);
        opacity: 0;
        will-change: transform, opacity;
        backface-visibility: hidden;
        animation-name: v310Meteor !important;
        animation-timing-function: ease-out !important;
        animation-iteration-count: infinite !important;
        animation-play-state: running !important;
      }
      html:not([data-topbar-fx="off"]) #v310-topbar-fx .v310-aurora-glow,
      html:not([data-topbar-fx="off"]) .v310-sub-fx .v310-aurora-glow {
        animation-play-state: running !important;
      }

      /* Pause ONLY while app is truly backgrounded (controlled by explicit topbarFx toggle, never frozen by Android Battery Saver) */
      html[data-page-hidden="true"] #v310-topbar-fx *,
      html[data-page-hidden="true"] .v310-sub-fx * {
        animation-play-state: paused !important;
      }

      @keyframes v310SnowFall {
        0% { transform: translate3d(0px, -16px, 0) rotate(0deg); opacity: 0; }
        12% { opacity: 0.78; }
        85% { opacity: 0.68; }
        100% { transform: translate3d(22px, 84px, 0) rotate(140deg); opacity: 0; }
      }
      @keyframes v310StarTwinkle {
        0%, 100% { transform: scale(0.68) rotate(0deg); opacity: 0.28; }
        50% { transform: scale(1.18) rotate(22deg); opacity: 1; }
      }
      @keyframes v310Meteor {
        0% { transform: translate3d(-40px, -12px, 0) rotate(18deg) scaleX(0.4); opacity: 0; }
        6% { opacity: 0.95; transform: translate3d(10px, 4px, 0) rotate(18deg) scaleX(1); }
        18% { opacity: 0; transform: translate3d(125px, 42px, 0) rotate(18deg) scaleX(0.6); }
        100% { opacity: 0; transform: translate3d(125px, 42px, 0) rotate(18deg) scaleX(0.6); }
      }
      @keyframes v310GlowShift {
        0% { transform: translateX(-5%); }
        100% { transform: translateX(5%); }
      }
            /* Keep topbar brand pill & icon buttons 100% legible over effects in BOTH modes */
      html[data-theme="light"] .v303-ctx-btn,
      html[data-theme="light"] .v304-top-avatar {
        background: rgba(255, 255, 255, 0.96) !important;
        border-color: rgba(15, 23, 42, 0.13) !important;
        color: #0f172a !important;
      }
      html[data-theme="dark"] .v303-ctx-btn,
      html[data-theme="dark"] .v304-top-avatar {
        background: rgba(24, 34, 54, 0.95) !important;
        border-color: rgba(255, 255, 255, 0.22) !important;
        color: #ffffff !important;
      }
      html[data-theme="dark"][data-amoled="true"] .v303-ctx-btn,
      html[data-theme="dark"][data-amoled="true"] .v304-top-avatar {
        background: rgba(18, 24, 38, 0.96) !important;
        border-color: rgba(255, 255, 255, 0.22) !important;
      }
      .v303-ctx-btn:active {
        transform: scale(0.94);
      }
      /* Atomic Zero-Flicker Theme Switch Lock + 60fps Scroll Containment */
      html[data-theme-switching="1"] *,
      html[data-theme-switching="1"] *::before,
      html[data-theme-switching="1"] *::after {
        transition: none !important;
      }
      .v303-day-block,
      .v303-group,
      .card {
        contain: layout style;
      }
      .bottom-nav,
      #v30-ctx-topbar,
      #fab-quick-add {
        transform: translateZ(0);
        backface-visibility: hidden;
      }
      @media (min-width: 820px) and (max-width: 959px) {
        body.v30-web-wide .app-shell {
          max-width: 960px !important;
          margin: 0 auto !important;
          border-left: 1px solid var(--border);
          border-right: 1px solid var(--border);
        }
        body.v30-web-wide:not(.v30-kb-open) .bottom-nav,
        body.v30-web-wide:not(.v30-kb-open) nav.bottom-nav,
        body.v30-web-wide:not(.v30-kb-open) #bottom-nav {
          max-width: 960px !important;
          margin: 0 auto !important;
          border-left: 1px solid var(--border) !important;
          border-right: 1px solid var(--border) !important;
        }
        body.v30-web-wide .fab,
        body.v30-web-wide #fab-quick-add {
          right: max(22px, calc(50vw - 456px)) !important;
        }
        body.v30-web-wide #v30-subpage-overlay .v303-sub-body,
        body.v30-web-wide #v30-subpage-overlay .v303-sub-header {
          max-width: 960px;
          width: 100%;
          margin-left: auto;
          margin-right: auto;
        }
      }
      .v303-ctx-btn svg {
        width: 18px;
        height: 18px;
        stroke: currentColor;
        display: block;
      }
      .v303-ctx-title {
        font-size: 1.04rem;
        font-weight: 600;
        color: var(--text);
        text-align: center;
        flex: 1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        padding: 0 10px;
      }

      /* --- 4. CALM BOTTOM NAVIGATION (100% FULL-WIDTH EVENLY SPACED & LOCKED) --- */
      body:not(.v30-kb-open) .bottom-nav,
      body:not(.v30-kb-open) nav.bottom-nav,
      body:not(.v30-kb-open) #bottom-nav {
        position: fixed !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
        z-index: 910 !important;
        display: flex !important;
        flex-direction: row !important;
        align-items: stretch !important;
        justify-content: space-around !important;
        min-height: 60px !important;
        padding: 4px 4px calc(env(safe-area-inset-bottom, 0px) + 6px) !important;
        margin: 0 !important;
        visibility: visible !important;
        opacity: 1 !important;
        transform: none !important;
        background: var(--surface) !important;
        border-top: 1px solid var(--border) !important;
        box-shadow: 0 -2px 10px rgba(15, 23, 42, 0.06) !important;
      }
      .bottom-nav > *,
      nav.bottom-nav > *,
      #bottom-nav > * {
        flex: 1 1 0% !important;
        min-width: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 3px !important;
        padding: 5px 2px !important;
        margin: 0 !important;
        text-align: center !important;
        font-weight: 500 !important;
      }
      .bottom-nav svg,
      nav.bottom-nav svg,
      #bottom-nav svg {
        width: 21px !important;
        height: 21px !important;
        margin: 0 auto !important;
        flex-shrink: 0 !important;
      }
      .bottom-nav span,
      nav.bottom-nav span,
      #bottom-nav span,
      .bottom-nav .nav-label,
      #bottom-nav .nav-label {
        font-size: 0.72rem !important;
        line-height: 1.15 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        max-width: 100% !important;
      }
      /* Keep floating + FAB cleanly above bottom nav, and HIDE on Tools & Settings so it never covers tiles */
      .fab, #fab-add, #add-tx-fab, .floating-btn {
        bottom: calc(env(safe-area-inset-bottom, 0px) + 78px) !important;
        right: 16px !important;
        z-index: 905 !important;
      }
      html[data-active-tab="tools"] .fab,
      html[data-active-tab="tools"] #fab-add,
      html[data-active-tab="tools"] #add-tx-fab,
      html[data-active-tab="more"] .fab,
      html[data-active-tab="more"] #fab-add,
      html[data-active-tab="more"] #add-tx-fab {
        display: none !important;
      }
      #view-reports, #view-tools, #view-more {
        padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 124px) !important;
      }

      /* --- 5. GROUPED SETTINGS HUB (REFERENCE PREMIUM STYLE) --- */
      #v30-settings-legacy-host {
        display: none !important;
      }
      #v30-settings-hub {
        display: flex;
        flex-direction: column;
        gap: 14px;
        padding: 6px 0 8px;
      }
      .v303-group {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 16px;
        overflow: hidden;
        flex-shrink: 0 !important;
        box-shadow: var(--v303-shadow);
      }
      .v303-row {
        width: 100%;
        min-height: 56px;
        padding: 12px 15px;
        border: none;
        background: transparent;
        color: var(--text);
        display: flex;
        align-items: center;
        gap: 13px;
        text-align: left;
        cursor: pointer;
        position: relative;
        -webkit-tap-highlight-color: transparent;
        transition: background 0.14s ease;
      }
      .v303-row:active {
        background: var(--surface-2);
      }
      .v303-row + .v303-row::before {
        content: '';
        position: absolute;
        top: 0;
        left: 52px;
        right: 15px;
        height: 1px;
        background: var(--v303-divider);
      }
      .v303-row-ico {
        width: 26px;
        height: 26px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .v303-row-ico svg {
        width: 21px;
        height: 21px;
        stroke-width: 1.9;
      }
      .v303-ico-blue { color: #2563eb; }
      .v303-ico-teal { color: #0d9488; }
      .v303-ico-amber { color: #d97706; }
      .v303-ico-violet { color: #7c3aed; }
      .v303-ico-emerald { color: #16a34a; }
      .v303-ico-rose { color: #e11d48; }
      .v303-ico-slate { color: var(--text-muted); }

      .v303-avatar {
        width: 40px;
        height: 40px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(37, 99, 235, 0.15), rgba(16, 185, 129, 0.18));
        color: var(--primary, #16a34a);
        font-size: 1rem;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        overflow: hidden;
        border: 1px solid var(--border);
      }
      .v303-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .v303-row-main {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 1px;
      }
      .v303-row-line {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .v303-row-title {
        font-size: 0.94rem;
        font-weight: 500;
        color: var(--text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .v303-row-sub {
        font-size: 0.77rem;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .v303-badge-soft {
        font-size: 0.71rem;
        font-weight: 600;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(217, 119, 6, 0.12);
        color: #b45309;
        flex-shrink: 0;
      }
      html[data-theme="dark"] .v303-badge-soft {
        background: rgba(251, 191, 36, 0.14);
        color: #fbbf24;
      }
      .v303-badge-ok {
        background: rgba(22, 163, 74, 0.12);
        color: #15803d;
      }
      html[data-theme="dark"] .v303-badge-ok {
        background: rgba(52, 211, 153, 0.15);
        color: #34d399;
      }
      .v303-badge-info {
        background: rgba(37, 99, 235, 0.11);
        color: #2563eb;
      }
      html[data-theme="dark"] .v303-badge-info {
        background: rgba(96, 165, 250, 0.15);
        color: #60a5fa;
      }
      .v303-chev {
        color: var(--text-muted);
        opacity: 0.65;
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
      }
      .v303-chev svg {
        width: 18px;
        height: 18px;
      }
      .v303-copy-btn {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        border: none;
        background: var(--surface-2);
        color: var(--text-muted);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
      }
      .v303-copy-btn:active {
        opacity: 0.75;
      }
      .v303-copy-btn svg {
        width: 17px;
        height: 17px;
      }

      /* Calm Footer Bar */
      #v30-version-bar {
        margin-top: 4px !important;
        padding: 12px 14px !important;
        border-radius: 14px !important;
        background: var(--surface) !important;
        border: 1px solid var(--border) !important;
        font-size: 0.8rem !important;
        color: var(--text-muted) !important;
      }
      #v30-open-whats-new {
        background: var(--surface-2) !important;
        color: var(--text) !important;
        border: 1px solid var(--border) !important;
        font-weight: 500 !important;
      }

      /* --- 6. NATIVE SLIDE-IN SUB-PAGE OVERLAY --- */
      #v30-subpage-overlay {
        position: fixed;
        inset: 0;
        z-index: 950;
        background: var(--bg);
        display: none;
        flex-direction: column;
        opacity: 0;
        transform: translateX(18px);
        transition: opacity 0.18s ease, transform 0.2s ease;
      }
      #v30-subpage-overlay.open {
        display: flex;
        opacity: 1;
        transform: translateX(0);
      }
      .v303-sub-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 54px;
        padding: 0 10px;
        padding-top: env(safe-area-inset-top, 0px);
        background: var(--bg);
        border-bottom: 1px solid var(--border);
        flex-shrink: 0;
      }
      .v303-sub-title {
        flex: 1;
        text-align: center;
        font-size: 1.04rem;
        font-weight: 600;
        color: var(--text);
        padding-right: 40px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #v30-subpage-body {
        flex: 1 1 0%;
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 14px 14px calc(env(safe-area-inset-bottom, 0px) + 56px);
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      #v30-subpage-body > *,
      #v30-settings-hub > *,
      .v303-prof-hero,
      .v303-rc-sheet > * {
        flex-shrink: 0 !important;
      }
      #v30-subpage-body .card {
        margin-bottom: 0 !important;
      }
      /* Prevent segment buttons from ever clipping text at Large / XL font sizes */
      .v30-seg-4,
      #v30-subpage-body .segment {
        height: auto !important;
        min-height: 40px;
      }
      .v30-seg-4 .segment-btn,
      #v30-subpage-body .segment .segment-btn {
        min-height: 36px;
        height: auto !important;
        padding: 7px 4px !important;
        line-height: 1.25 !important;
        white-space: nowrap;
      }

      /* Profile Hero Card inside Subpage */
      .v303-prof-hero {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 16px;
        display: flex;
        align-items: center;
        gap: 14px;
        box-shadow: var(--v303-shadow);
      }
      .v303-prof-hero .v303-avatar {
        width: 58px;
        height: 58px;
        font-size: 1.35rem;
      }
      .v303-prof-name {
        font-size: 1.06rem;
        font-weight: 600;
        color: var(--text);
      }
      .v303-prof-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 6px;
      }
      .v303-field-lbl {
        font-size: 0.74rem;
        color: var(--text-muted);
      }
      .v303-field-val {
        font-size: 0.93rem;
        font-weight: 500;
        color: var(--text);
        margin-top: 1px;
      }
      .v303-field-placeholder {
        font-size: 0.93rem;
        font-weight: 500;
        color: #2563eb;
      }
      html[data-theme="dark"] .v303-field-placeholder {
        color: #60a5fa;
      }

      /* Subpage Appearance Controls */
      .v303-sec-pad {
        padding: 14px 15px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .v303-opt-head {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .v303-opt-title {
        font-size: 0.92rem;
        font-weight: 500;
        color: var(--text);
      }
      .v303-opt-sub {
        font-size: 0.76rem;
        color: var(--text-muted);
      }
      .v303-radio-dot {
        width: 20px;
        height: 20px;
        border-radius: 999px;
        border: 2px solid var(--text-muted);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .v303-radio-dot.on {
        border-color: var(--primary, #16a34a);
      }
      .v303-radio-dot.on::after {
        content: '';
        width: 10px;
        height: 10px;
        border-radius: 999px;
        background: var(--primary, #16a34a);
      }
      .v303-swatches {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .v303-swatch {
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 2px solid transparent;
        cursor: pointer;
        position: relative;
      }
      .v303-swatch.active {
        box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--text);
      }
    `;
    document.head.appendChild(style);
  }
  injectCalmPhase1Styles();

  /* --- Profile Extended Local Store --- */
  function getLocalUserId() {
    try {
      if (App.CloudAuth && typeof App.CloudAuth.getUser === 'function') {
        const u = App.CloudAuth.getUser();
        if (u && u.uid) return u.uid.slice(0, 8).toUpperCase();
      }
    } catch (_) {}
    let uid = localStorage.getItem(USER_ID_KEY);
    if (!uid) {
      const a = String(Math.floor(1000 + Math.random() * 9000));
      const b = String(Math.floor(1000 + Math.random() * 9000));
      uid = `${a} ${b}`;
      try { localStorage.setItem(USER_ID_KEY, uid); } catch (_) {}
    }
    return uid;
  }

  function getProfileExt() {
    let ext = {};
    try { ext = JSON.parse(localStorage.getItem(PROFILE_EXT_KEY) || '{}') || {}; } catch (_) {}
    const st = (S() && S().settings) || {};
    let cloudEmail = '';
    let cloudPhoto = '';
    let cloudSignedIn = false;
    try {
      if (App.CloudAuth && typeof App.CloudAuth.getUser === 'function') {
        const u = App.CloudAuth.getUser();
        if (u) {
          cloudSignedIn = Boolean(u.email || u.uid);
          cloudEmail = u.email || '';
          cloudPhoto = u.photoURL || '';
        }
      }
    } catch (_) {}

    const genderNorm = (g) => {
      if (g === 'পুরুষ' || g === 'Male') return 'Male';
      if (g === 'নারী' || g === 'Female') return 'Female';
      if (g === 'অন্যান্য' || g === 'Other') return 'Other';
      return g || '';
    };

    const photoRemoved = (st.profileAvatar === '__none__' || ext.photo === '__none__');
    const resolvedPhoto = photoRemoved ? '' : (st.profileAvatar || st.profilePhoto || ext.photo || cloudPhoto || '');

    return {
      name: (st.profileName && st.profileName !== 'ব্যবহারকারী') ? st.profileName : (ext.name || ''),
      email: cloudSignedIn ? cloudEmail : (st.profileEmail || ext.email || ''),
      emailLocked: cloudSignedIn && Boolean(cloudEmail),
      photo: resolvedPhoto,
      phone: st.profilePhone || ext.phone || '',
      gender: genderNorm(st.profileGender || ext.gender || ''),
      birthday: st.profileBirthday || ext.birthday || '',
      district: st.profileDistrict || ext.district || '',
      profession: st.profileProfession || ext.profession || '',
      blood: st.profileBlood || ext.blood || '',
      bio: (st.profileBio && st.profileBio !== 'আমার ব্যক্তিগত হিসাব খাতা') ? st.profileBio : (ext.bio || ''),
      incomeGoal: st.profileIncomeGoal !== undefined ? String(st.profileIncomeGoal || '') : String(ext.incomeGoal || ''),
      savingsGoalPct: st.profileSavingsGoalPct !== undefined ? String(st.profileSavingsGoalPct || '') : String(ext.savingsGoalPct || ''),
      paymentNumber: st.profilePaymentNumber || ext.paymentNumber || '',
      emergencyPhone: st.profileEmergencyPhone || ext.emergencyPhone || ''
    };
  }

  function saveProfileExt(patch) {
    let cur = {};
    try { cur = JSON.parse(localStorage.getItem(PROFILE_EXT_KEY) || '{}') || {}; } catch (_) {}
    const next = Object.assign({}, cur, patch);
    try { localStorage.setItem(PROFILE_EXT_KEY, JSON.stringify(next)); } catch (_) {}

    /* Auto-sync EVERY unified profile field directly into S().settings (IndexedDB -> Firebase & Google Drive!) */
    if (S() && typeof S().saveSetting === 'function') {
      const saveMap = [];
      if (patch.name !== undefined) saveMap.push(['profileName', patch.name || 'ব্যবহারকারী']);
      if (patch.photo !== undefined) {
        const av = patch.photo === '__none__' ? '' : patch.photo;
        saveMap.push(['profileAvatar', patch.photo === '__none__' ? '__none__' : av]);
        saveMap.push(['profilePhoto', av]);
      }
      if (patch.phone !== undefined) saveMap.push(['profilePhone', patch.phone]);
      if (patch.email !== undefined) saveMap.push(['profileEmail', patch.email]);
      if (patch.gender !== undefined) {
        const gBn = patch.gender === 'Male' ? 'পুরুষ' : (patch.gender === 'Female' ? 'নারী' : (patch.gender === 'Other' ? 'অন্যান্য' : patch.gender));
        saveMap.push(['profileGender', gBn]);
      }
      if (patch.birthday !== undefined) {
        saveMap.push(['profileBirthday', patch.birthday]);
        const d = new Date(patch.birthday);
        if (!Number.isNaN(d.getTime())) {
          const today = new Date();
          let age = today.getFullYear() - d.getFullYear();
          const m = today.getMonth() - d.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age -= 1;
          if (age >= 1 && age <= 120) saveMap.push(['profileAge', String(age)]);
        }
      }
      if (patch.district !== undefined) saveMap.push(['profileDistrict', patch.district]);
      if (patch.profession !== undefined) saveMap.push(['profileProfession', patch.profession]);
      if (patch.blood !== undefined) saveMap.push(['profileBlood', patch.blood]);
      if (patch.bio !== undefined) saveMap.push(['profileBio', patch.bio]);
      if (patch.incomeGoal !== undefined) saveMap.push(['profileIncomeGoal', patch.incomeGoal]);
      if (patch.savingsGoalPct !== undefined) saveMap.push(['profileSavingsGoalPct', patch.savingsGoalPct]);
      if (patch.paymentNumber !== undefined) saveMap.push(['profilePaymentNumber', patch.paymentNumber]);
      if (patch.emergencyPhone !== undefined) saveMap.push(['profileEmergencyPhone', patch.emergencyPhone]);

      Promise.all(saveMap.map(([k, v]) => S().saveSetting(k, v).catch(() => {}))).then(() => {
        if (App.CloudSync && typeof App.CloudSync.markDirty === 'function') {
          try { App.CloudSync.markDirty(); } catch (_) {}
        }
        if (App.CloudAuth && typeof App.CloudAuth.refreshCard === 'function') {
          try { App.CloudAuth.refreshCard(); } catch (_) {}
        }
      });
    }
    return next;
  }

  function renderAvatarInner(p, initial) {
    const esc = (s) => U().escapeHtml(String(s || ''));
    const init = esc((initial || (p && p.name ? p.name.slice(0, 1) : 'U')).toUpperCase());
    const photo = p && p.photo ? String(p.photo).trim() : '';
    return `<span class="v308-av-init">${init}</span>${photo ? `<img src="${esc(photo)}" alt="" onerror="this.remove();" />` : ''}`;
  }

  /* Complete 64 Districts of Bangladesh (Bangla + English) */
  const BD_DISTRICTS_64 = [
    ['বাগেরহাট', 'Bagerhat'], ['বান্দরবান', 'Bandarban'], ['বরগুনা', 'Barguna'], ['বরিশাল', 'Barishal'],
    ['ভোলা', 'Bhola'], ['বগুড়া', 'Bogura'], ['ব্রাহ্মণবাড়িয়া', 'Brahmanbaria'], ['চাঁদপুর', 'Chandpur'],
    ['চাঁপাইনবাবগঞ্জ', 'Chapainawabganj'], ['চট্টগ্রাম', 'Chattogram'], ['চুয়াডাঙ্গা', 'Chuadanga'], ['কক্সবাজার', "Cox's Bazar"],
    ['কুমিল্লা', 'Cumilla'], ['ঢাকা', 'Dhaka'], ['দিনাজপুর', 'Dinajpur'], ['ফরিদপুর', 'Faridpur'],
    ['ফেনী', 'Feni'], ['গাইবান্ধা', 'Gaibandha'], ['গাজীপুর', 'Gazipur'], ['গোপালগঞ্জ', 'Gopalganj'],
    ['হবিগঞ্জ', 'Habiganj'], ['জামালপুর', 'Jamalpur'], ['যশোর', 'Jashore'], ['ঝালকাঠি', 'Jhalokati'],
    ['ঝিনাইদহ', 'Jhenaidah'], ['জয়পুরহাট', 'Joypurhat'], ['খাগড়াছড়ি', 'Khagrachhari'], ['খুলনা', 'Khulna'],
    ['কিশোরগঞ্জ', 'Kishoreganj'], ['কুড়িগ্রাম', 'Kurigram'], ['কুষ্টিয়া', 'Kushtia'], ['লক্ষ্মীপুর', 'Lakshmipur'],
    ['লালমনিরহাট', 'Lalmonirhat'], ['মাদারীপুর', 'Madaripur'], ['মাগুরা', 'Magura'], ['মানিকগঞ্জ', 'Manikganj'],
    ['মেহেরপুর', 'Meherpur'], ['মৌলভীবাজার', 'Moulvibazar'], ['মুন্সীগঞ্জ', 'Munshiganj'], ['ময়মনসিংহ', 'Mymensingh'],
    ['নওগাঁ', 'Naogaon'], ['নড়াইল', 'Narail'], ['নারায়ণগঞ্জ', 'Narayanganj'], ['নরসিংদী', 'Narsingdi'],
    ['নাটোর', 'Natore'], ['নেত্রকোণা', 'Netrokona'], ['নীলফামারী', 'Nilphamari'], ['নোয়াখালী', 'Noakhali'],
    ['পাবনা', 'Pabna'], ['পঞ্চগড়', 'Panchagarh'], ['পটুয়াখালী', 'Patuakhali'], ['পিরোজপুর', 'Pirojpur'],
    ['রাজবাড়ী', 'Rajbari'], ['রাজশাহী', 'Rajshahi'], ['রাঙামাটি', 'Rangamati'], ['রংপুর', 'Rangpur'],
    ['সাতক্ষীরা', 'Satkhira'], ['শরীয়তপুর', 'Shariatpur'], ['শেরপুর', 'Sherpur'], ['সিরাজগঞ্জ', 'Sirajganj'],
    ['সুনামগঞ্জ', 'Sunamganj'], ['সিলেট', 'Sylhet'], ['টাঙ্গাইল', 'Tangail'], ['ঠাকুরগাঁও', 'Thakurgaon']
  ];

  const PRESET_PROFESSIONS = [
    ['শিক্ষার্থী', 'Student'],
    ['টিউটর / প্রাইভেট শিক্ষক', 'Private Tutor'],
    ['চাকরিজীবী (বেসরকারি)', 'Private Job'],
    ['সরকারি চাকরিজীবী', 'Government Job'],
    ['ব্যবসায়ী', 'Business'],
    ['ফ্রিল্যান্সার', 'Freelancer'],
    ['শিক্ষক', 'Teacher'],
    ['সফটওয়্যার ডেভেলপার', 'Software Developer'],
    ['গ্রাফিক ডিজাইনার', 'Graphic Designer'],
    ['প্রকৌশলী', 'Engineer'],
    ['চিকিৎসক', 'Doctor'],
    ['ব্যাংকার', 'Banker'],
    ['উদ্যোক্তা', 'Entrepreneur'],
    ['গৃহিণী', 'Homemaker'],
    ['প্রবাসী', 'Expatriate'],
    ['কৃষক', 'Farmer'],
    ['আইনজীবী', 'Lawyer'],
    ['সাংবাদিক', 'Journalist'],
    ['বিক্রয়কর্মী', 'Sales Executive'],
    ['ড্রাইভার / রাইডার', 'Driver / Rider'],
    ['কনটেন্ট ক্রিয়েটর', 'Content Creator']
  ];

  function computeProfileCompletion(p) {
    const fields = [p.name, p.photo, p.email, p.phone, p.gender, p.birthday, p.district, p.profession];
    const filled = fields.filter((x) => String(x || '').trim().length > 0).length;
    return Math.max(15, Math.round((filled / fields.length) * 100));
  }

  function computeAgeLabel(dobStr) {
    if (!dobStr) return '';
    const d = new Date(dobStr);
    if (Number.isNaN(d.getTime())) return '';
    const today = new Date();
    let age = today.getFullYear() - d.getFullYear();
    const m = today.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age -= 1;
    if (age < 1 || age > 120) return '';
    return L(` (বয়স: ${age})`, ` (Age: ${age})`);
  }

  function formatReadableDate(dobStr) {
    if (!dobStr) return '';
    const d = new Date(dobStr);
    if (Number.isNaN(d.getTime())) return dobStr;
    try {
      return d.toLocaleDateString(isEn() ? 'en-GB' : 'bn-BD', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (_) {
      return dobStr;
    }
  }

  function compressImageToAvatarDataUrl(file) {
    return new Promise((resolve) => {
      try {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            try {
              const size = 256;
              const canvas = document.createElement('canvas');
              canvas.width = size;
              canvas.height = size;
              const ctx = canvas.getContext('2d');
              const minSide = Math.min(img.width, img.height);
              const sx = (img.width - minSide) / 2;
              const sy = (img.height - minSide) / 2;
              ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
              resolve(canvas.toDataURL('image/jpeg', 0.82));
            } catch (_) {
              resolve(null);
            }
          };
          img.onerror = () => resolve(null);
          img.src = reader.result;
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      } catch (_) {
        resolve(null);
      }
    });
  }

  function copyTextSafe(text, label) {
    const val = String(text || '').trim();
    if (!val) return;
    const done = () => {
      if (U() && typeof U().toast === 'function') {
        U().toast(L(`${label} কপি হয়েছে`, `${label} copied`));
      }
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(val).then(done).catch(() => done());
    } else {
      try {
        const ta = document.createElement('textarea');
        ta.value = val;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      } catch (_) {}
      done();
    }
  }

  /* --- Bottom Nav 100% Language Sync Fix --- */
  const NAV_LABELS = [
    { keys: ['home', 'হোম'], bn: 'হোম', en: 'Home' },
    { keys: ['records', 'transactions', 'hisab', 'হিসাব', 'লেনদেন'], bn: 'হিসাব', en: 'Records' },
    { keys: ['reports', 'report', 'রিপোর্ট'], bn: 'রিপোর্ট', en: 'Reports' },
    { keys: ['tools', 'টুলস'], bn: 'টুলস', en: 'Tools' },
    { keys: ['more', 'settings', 'সেটিংস', 'আরও'], bn: 'সেটিংস', en: 'Settings' }
  ];

  function syncBottomNavLanguage() {
    const nav = document.querySelector('.bottom-nav, nav.bottom-nav, #bottom-nav');
    if (!nav) return;
    nav.querySelectorAll('button, a, .nav-item').forEach((btn) => {
      const dataTab = (btn.getAttribute('data-tab') || btn.getAttribute('onclick') || btn.id || '').toLowerCase();
      const rawTxt = (btn.textContent || '').trim().toLowerCase();
      let matched = null;
      for (const item of NAV_LABELS) {
        if (item.keys.some((k) => dataTab.includes(k) || rawTxt === k || rawTxt === item.en.toLowerCase())) {
          matched = item;
          break;
        }
      }
      if (!matched) return;
      const targetText = isEn() ? matched.en : matched.bn;
      const span = btn.querySelector('span:last-of-type, .nav-label, small');
      if (span) {
        span.classList.add('no-translate');
        if (span.textContent.trim() !== targetText) span.textContent = targetText;
      } else {
        for (const node of Array.from(btn.childNodes)) {
          if (node.nodeType === 3 && node.nodeValue.trim()) {
            if (node.nodeValue.trim() !== targetText) node.nodeValue = targetText;
          }
        }
      }
    });
  }

  function fixReportsEnglishRemnants() {
    if (!isEn()) return;
    const rep = document.getElementById('view-reports');
    if (!rep) return;
    const pairs = [
      ['Monthly Budget লিমিট সেট করলে Expenses নিয়ন্ত্রণ সহজ হবে।', 'Set a Monthly Budget limit to keep expenses under control.'],
      ['Percentage Bars (ব্যয়ের খাত)', 'Percentage Bars (Expense Categories)'],
      ['(ব্যয়ের খাত)', '(Expense Categories)'],
      ['উদ্বৃত্ত:', 'Surplus:'],
      ['ঘাটতি:', 'Deficit:']
    ];
    try {
      const walker = document.createTreeWalker(rep, NodeFilter.SHOW_TEXT, null);
      let n;
      while ((n = walker.nextNode())) {
        let v = n.nodeValue || '';
        let changed = false;
        for (const [bn, en] of pairs) {
          if (v.includes(bn)) {
            v = v.split(bn).join(en);
            changed = true;
          }
        }
        if (changed) n.nodeValue = v;
      }
    } catch (_) {}
  }

  /* --- Context-Aware Flat Top Bar (Mounted inside App Shell so Bottom Nav NEVER Shifts) --- */
  function findTopBarMountTarget() {
    const legacyHeader = document.querySelector(
      'header:not(#v30-ctx-topbar):not(.v303-sub-header), .app-header:not(#v30-ctx-topbar), .top-header:not(#v30-ctx-topbar), #app-header'
    );
    if (legacyHeader && legacyHeader.parentNode) {
      return { parent: legacyHeader.parentNode, before: legacyHeader };
    }
    const appShell = document.getElementById('app') || document.querySelector('.app-shell, .app-container');
    if (appShell) return { parent: appShell, before: appShell.firstChild };
    return { parent: document.body, before: document.body.firstChild };
  }

  function ensureContextTopBar() {
    let bar = document.getElementById('v30-ctx-topbar');
    const target = findTopBarMountTarget();
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'v30-ctx-topbar';
      bar.className = 'no-translate';
      target.parent.insertBefore(bar, target.before);
    } else if (bar.parentNode !== target.parent) {
      target.parent.insertBefore(bar, target.before);
    }
    return bar;
  }

  function syncTopBarThemeIcon() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const homeThemeBtn = document.getElementById('v304-top-theme');
    if (homeThemeBtn) {
      homeThemeBtn.innerHTML = makeSvg(isDark ? EXTRA_SVG_PATHS.sun : EXTRA_SVG_PATHS.moon, '');
      homeThemeBtn.setAttribute('aria-label', isDark ? L('লাইট মোড', 'Light Mode') : L('ডার্ক মোড', 'Dark Mode'));
    }
    const ctxRightBtn = document.getElementById('v303-ctx-right');
    if (ctxRightBtn && ctxRightBtn.dataset.v304Role === 'theme') {
      ctxRightBtn.innerHTML = makeSvg(isDark ? EXTRA_SVG_PATHS.sun : EXTRA_SVG_PATHS.moon, '');
      ctxRightBtn.setAttribute('aria-label', isDark ? L('লাইট মোড', 'Light Mode') : L('ডার্ক মোড', 'Dark Mode'));
    }
  }

  function findLegacyNotifButton() {
    const legacyHeader = document.querySelector(
      'header:not(#v30-ctx-topbar):not(.v303-sub-header), .app-header:not(#v30-ctx-topbar), .top-header:not(#v30-ctx-topbar), #app-header'
    );
    if (!legacyHeader) return null;
    const direct = legacyHeader.querySelector(
      '#notif-btn, #notification-btn, #notifications-btn, #alerts-btn, #bell-btn, [id*="notif" i], [id*="bell" i], [id*="alert" i], [aria-label*="নোটিফিকেশন"], [aria-label*="notification" i], [onclick*="notif" i], [onclick*="alert" i]'
    );
    if (direct) return direct;
    /* Fallback: find a button inside legacy header whose SVG looks like a bell */
    const btns = Array.from(legacyHeader.querySelectorAll('button'));
    for (const b of btns) {
      const html = (b.innerHTML || '').toLowerCase();
      if (html.includes('a6 6 0') || html.includes('10.3 21') || html.includes('13.73 21')) {
        return b;
      }
    }
    return null;
  }

  function collectSmartNotifications() {
    const items = [];
    const accId = S() && S().activeAccountId;

    /* 1. Unpaid Receivables / Payables */
    if (S() && Array.isArray(S().debts)) {
      S().debts.forEach((d) => {
        if (d.accountId !== accId || d.settled) return;
        const rem = Math.max(0, U().safeNum(d.amount) - U().safeNum(d.paidAmount));
        if (rem <= 0) return;
        const isRec = d.type === 'receivable';
        items.push({
          tone: isRec ? 'info' : 'warn',
          ico: isRec ? EXTRA_SVG_PATHS.arrowDownLeft : EXTRA_SVG_PATHS.alertTriangle,
          title: `${d.personName || L('ব্যক্তি', 'Person')} · ${fmtAmt(rem, false)}`,
          sub: isRec
            ? L('বকেয়া পাওনা বাকি আছে', 'Pending receivable due')
            : L('দেনা পরিশোধ বাকি আছে', 'Pending payable due')
        });
      });
    }

    /* 2. Monthly Budget Warnings (>= 80%) */
    if (S() && Array.isArray(S().budgets) && typeof S().getAccountTransactions === 'function') {
      const ym = getCurMonthKeySafe();
      const monthTxAll = typeof S().getMonthTransactions === 'function'
        ? S().getMonthTransactions(ym)
        : S().getAccountTransactions().filter((t) => String(t.date || '').startsWith(ym));
      const txList = monthTxAll.filter((t) => t.type === 'expense');
      S().budgets.forEach((b) => {
        if (b.accountId && b.accountId !== accId) return;
        const limit = U().safeNum(b.amount || b.limit);
        if (limit <= 0) return;
        const spent = txList
          .filter((t) => !b.categoryId || b.categoryId === 'all' || t.categoryId === b.categoryId)
          .reduce((sum, t) => sum + U().safeNum(t.amount), 0);
        const pct = Math.round((spent / limit) * 100);
        if (pct >= 80) {
          const catName = b.categoryId && b.categoryId !== 'all'
            ? (((S().getCategory && S().getCategory(b.categoryId)) || {}).name || L('বাজেট', 'Budget'))
            : L('মাসিক বাজেট', 'Monthly Budget');
          items.push({
            tone: pct >= 100 ? 'err' : 'warn',
            ico: EXTRA_SVG_PATHS.alertTriangle,
            title: `${catName}: ${pct}%`,
            sub: `${fmtAmt(spent, false)} / ${fmtAmt(limit, false)}`
          });
        }
      });
    }

    return items;
  }

  function hasAnyNotificationAlert() {
    const legacyBtn = findLegacyNotifButton();
    if (legacyBtn) {
      const badge = legacyBtn.querySelector('.badge, .notif-dot, .dot, [id*="badge"], [class*="badge"], [class*="dot"]');
      if (badge && !badge.classList.contains('hidden')) {
        const cs = window.getComputedStyle ? window.getComputedStyle(badge) : null;
        if (!cs || (cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0')) {
          const txt = (badge.textContent || '').trim();
          if (txt !== '0') return true;
        }
      }
    }
    return collectSmartNotifications().length > 0;
  }

  function openTopNotificationsCenter() {
    /* 1. Try real legacy notification button first so original Alerts/Notifications modal opens if wired */
    const legacyBtn = findLegacyNotifButton();
    if (legacyBtn && typeof legacyBtn.click === 'function') {
      const modalOv = document.getElementById('modal-overlay');
      const wasOpen = Boolean(modalOv && !modalOv.classList.contains('hidden'));
      legacyBtn.click();
      setTimeout(() => {
        const nowOpen = Boolean(modalOv && !modalOv.classList.contains('hidden'));
        if (!wasOpen && !nowOpen) {
          openBuiltInNotificationsModal();
        }
      }, 90);
      return;
    }

    /* 2. Try known App notification methods */
    if (App.UI && typeof App.UI.openNotificationsModal === 'function') {
      App.UI.openNotificationsModal();
      return;
    }
    if (App.Premium && typeof App.Premium.openNotificationsModal === 'function') {
      App.Premium.openNotificationsModal();
      return;
    }

    /* 3. Clean Built-In Notification Center Fallback */
    openBuiltInNotificationsModal();
  }

  function openBuiltInNotificationsModal() {
    const items = collectSmartNotifications();
    const esc = (s) => U().escapeHtml(String(s || ''));

    U().openModal(
      L('নোটিফিকেশন ও অ্যালার্ট', 'Notifications & Alerts'),
      `
        <div class="no-translate" style="display:flex;flex-direction:column;gap:12px;">
          ${items.length ? `
            <div class="v303-group">
              ${items.map((it) => `
                <div class="v303-row" style="cursor:default;">
                  <span class="v303-row-ico ${it.tone === 'err' ? 'v303-ico-rose' : (it.tone === 'warn' ? 'v303-ico-amber' : 'v303-ico-blue')}">
                    ${makeSvg(it.ico, '')}
                  </span>
                  <div class="v303-row-main">
                    <span class="v303-row-title">${esc(it.title)}</span>
                    <span class="v303-row-sub">${esc(it.sub)}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="v303-empty-ledger" style="padding:22px 14px;">
              <div style="width:42px;height:42px;border-radius:12px;background:var(--surface-2);display:inline-flex;align-items:center;justify-content:center;color:var(--text-muted);">
                ${makeSvg(EXTRA_SVG_PATHS.bell, '')}
              </div>
              <div style="font-size:0.92rem;font-weight:500;color:var(--text);">
                ${L('কোনো নতুন সতর্কতা নেই', 'No new alerts')}
              </div>
              <div style="font-size:0.78rem;">
                ${L('বাজেট সতর্কতা, বকেয়া ও দৈনিক রিমাইন্ডার এখানে দেখাবে', 'Budget warnings, dues & daily reminders will appear here')}
              </div>
            </div>
          `}
          <button type="button" class="btn btn-secondary btn-block" id="v304-notif-open-rem">
            ${L('দৈনিক রিমাইন্ডার সেটিংস', 'Daily Reminder Settings')}
          </button>
        </div>
      `
    );

    setTimeout(() => {
      const remBtn = document.getElementById('v304-notif-open-rem');
      if (remBtn) {
        remBtn.onclick = () => {
          U().closeModal();
          if (App.UI && typeof App.UI.switchTab === 'function') {
            window.__v304ExplicitTabTapAt = Date.now();
            App.UI.switchTab('more');
            setTimeout(() => openLegacyBucketSubpage('reminders', L('দৈনিক রিমাইন্ডার ও নীতিমালা', 'Reminders & Policy')), 160);
          }
        };
      }
    }, 30);
  }

  function buildTopBarAmbientHTML(compact = false) {
    const p = compact ? 'c' : 'm';
    const heroStarSvg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.2l2.1 8.1 8.1 2.1-8.1 2.1L12 21.6l-2.1-8.1-8.1-2.1 8.1-2.1z"/></svg>';

    /* Light Mode: Luminous translucent wave arcs on rich Royal Blue-Azure-Teal gradient */
    const lightWaveSvg = `<svg class="v353-wave-svg" viewBox="0 0 1200 72" preserveAspectRatio="none" aria-hidden="true" focusable="false">`
      + `<defs>`
      + `<linearGradient id="olW1_${p}" x1="0" y1="0" x2="1" y2="0">`
      + `<stop offset="0%" stop-color="#93c5fd" stop-opacity="0.16"/>`
      + `<stop offset="52%" stop-color="#67e8f9" stop-opacity="0.22"/>`
      + `<stop offset="100%" stop-color="#99f6e4" stop-opacity="0.14"/>`
      + `</linearGradient>`
      + `<linearGradient id="olW2_${p}" x1="0" y1="0" x2="1" y2="0">`
      + `<stop offset="0%" stop-color="#ffffff" stop-opacity="0.06"/>`
      + `<stop offset="50%" stop-color="#e0f2fe" stop-opacity="0.16"/>`
      + `<stop offset="100%" stop-color="#ffffff" stop-opacity="0.05"/>`
      + `</linearGradient>`
      + `</defs>`
      + `<path d="M0 44 Q180 8 380 38 T780 28 T1200 36 L1200 72 L0 72 Z" fill="url(#olW1_${p})"/>`
      + `<path d="M0 58 Q220 26 460 52 T920 42 T1200 50 L1200 72 L0 72 Z" fill="url(#olW2_${p})"/>`
      + `</svg>`;

    /* Soft floating glass bokeh orbs strictly inside upper-mid sky (never clips bottom!) */
    const orbs = compact ? [
      { l: 16, b: 36, s: 5, d: 7.4, dl: 0.4, w: false },
      { l: 42, b: 44, s: 6.5, d: 8.8, dl: 2.2, w: true },
      { l: 74, b: 32, s: 4.5, d: 7.0, dl: 1.4, w: false }
    ] : [
      { l: 8, b: 30, s: 5.5, d: 7.6, dl: 0.5, w: false },
      { l: 21, b: 46, s: 3.5, d: 6.4, dl: 3.1, w: true },
      { l: 36, b: 34, s: 7.0, d: 9.2, dl: 1.3, w: false },
      { l: 48, b: 50, s: 4.0, d: 7.2, dl: 4.0, w: true },
      { l: 61, b: 32, s: 6.0, d: 8.5, dl: 2.1, w: false },
      { l: 75, b: 44, s: 3.8, d: 6.8, dl: 4.8, w: true },
      { l: 88, b: 34, s: 5.5, d: 8.1, dl: 1.0, w: false }
    ];

    /* Dark & AMOLED Mode: Vivid Indigo-Violet-Cyan Aurora with rim-lit mountains */
    const nightRidgeSvg = `<svg class="v353-wave-svg" viewBox="0 0 1200 66" preserveAspectRatio="none" aria-hidden="true" focusable="false">`
      + `<defs>`
      + `<linearGradient id="olRim_${p}" x1="0" y1="0" x2="1" y2="0">`
      + `<stop offset="0%" stop-color="#38bdf8" stop-opacity="0.18"/>`
      + `<stop offset="45%" stop-color="#2dd4bf" stop-opacity="0.58"/>`
      + `<stop offset="80%" stop-color="#a78bfa" stop-opacity="0.46"/>`
      + `<stop offset="100%" stop-color="#38bdf8" stop-opacity="0.16"/>`
      + `</linearGradient>`
      + `<linearGradient id="olPeak_${p}" x1="0" y1="0" x2="0" y2="1">`
      + `<stop offset="0%" stop-color="#1e356d" stop-opacity="0.55"/>`
      + `<stop offset="100%" stop-color="#11224a" stop-opacity="0.28"/>`
      + `</linearGradient>`
      + `</defs>`
      + `<path d="M0 44 Q130 14 275 36 T580 22 Q730 8 890 34 T1200 26 L1200 66 L0 66 Z" fill="url(#olPeak_${p})"/>`
      + `<path d="M0 44 Q130 14 275 36 T580 22 Q730 8 890 34 T1200 26" fill="none" stroke="url(#olRim_${p})" stroke-width="1.6"/>`
      + `<path d="M0 56 Q200 32 420 50 T860 44 T1200 52 L1200 66 L0 66 Z" fill="#16285a" fill-opacity="0.46"/>`
      + `</svg>`;

    const crescentMoonSvg = `<svg class="v352-moon-svg" viewBox="0 0 36 36" aria-hidden="true" focusable="false">`
      + `<defs>`
      + `<mask id="olCresc_${p}">`
      + `<rect width="36" height="36" fill="#ffffff"/>`
      + `<circle cx="24" cy="14" r="11.2" fill="#000000"/>`
      + `</mask>`
      + `<linearGradient id="olMoonFill_${p}" x1="0" y1="0" x2="1" y2="1">`
      + `<stop offset="0%" stop-color="#ffffff"/>`
      + `<stop offset="100%" stop-color="#bae6fd"/>`
      + `</linearGradient>`
      + `</defs>`
      + `<circle cx="17" cy="18" r="11.2" fill="url(#olMoonFill_${p})" mask="url(#olCresc_${p})"/>`
      + `</svg>`;

    const microStars = compact ? [
      { l: 8, t: 24, s: 1.9, d: 3.6, dl: 0.4, c: 'w' }, { l: 20, t: 46, s: 1.6, d: 4.4, dl: 1.8, c: 'b' },
      { l: 33, t: 20, s: 2.0, d: 3.2, dl: 2.5, c: 'g' }, { l: 55, t: 18, s: 1.8, d: 4.0, dl: 1.1, c: 'w' },
      { l: 67, t: 42, s: 1.6, d: 3.8, dl: 2.9, c: 'b' }, { l: 88, t: 26, s: 2.0, d: 4.5, dl: 0.6, c: 'g' }
    ] : [
      { l: 5, t: 20, s: 1.8, d: 4.0, dl: 0.3, c: 'w' }, { l: 11, t: 48, s: 1.6, d: 3.6, dl: 1.7, c: 'b' },
      { l: 17, t: 16, s: 2.2, d: 4.6, dl: 2.4, c: 'g' }, { l: 23, t: 38, s: 1.7, d: 3.9, dl: 0.9, c: 'w' },
      { l: 30, t: 18, s: 2.0, d: 5.0, dl: 1.1, c: 'w' }, { l: 36, t: 46, s: 1.8, d: 3.5, dl: 2.8, c: 'b' },
      { l: 43, t: 14, s: 2.0, d: 4.4, dl: 0.5, c: 'w' }, { l: 50, t: 32, s: 1.6, d: 4.1, dl: 3.2, c: 'g' },
      { l: 57, t: 18, s: 2.1, d: 4.8, dl: 2.0, c: 'b' }, { l: 64, t: 42, s: 1.7, d: 4.2, dl: 0.8, c: 'w' },
      { l: 74, t: 48, s: 1.9, d: 4.4, dl: 1.9, c: 'b' }, { l: 81, t: 20, s: 2.1, d: 3.9, dl: 2.7, c: 'g' },
      { l: 88, t: 38, s: 1.6, d: 4.7, dl: 0.6, c: 'w' }, { l: 94, t: 22, s: 2.2, d: 3.7, dl: 3.0, c: 'b' }
    ];

    const heroStars = compact ? [
      { l: 22, t: 28, s: 7.5, d: 4.0, dl: 0.6, g: false },
      { l: 61, t: 24, s: 6.5, d: 4.8, dl: 2.1, g: true }
    ] : [
      { l: 13, t: 24, s: 8.0, d: 4.2, dl: 0.5, g: false },
      { l: 33, t: 30, s: 6.5, d: 5.0, dl: 2.0, g: true },
      { l: 52, t: 18, s: 8.5, d: 4.6, dl: 1.2, g: false },
      { l: 86, t: 28, s: 7.5, d: 4.4, dl: 0.9, g: true }
    ];

    const lightHtml = `<div class="v310-fx-light">`
      + `<div class="v353-glint"></div>`
      + lightWaveSvg
      + orbs.map((m) => `<span class="v353-orb${m.w ? ' is-warm' : ''}" style="left:${m.l}%;bottom:${m.b}%;width:${m.s}px;height:${m.s}px;animation-duration:${m.d}s !important;animation-delay:-${m.dl}s !important;"></span>`).join('')
      + `</div>`;

    const darkHtml = `<div class="v310-fx-dark">`
      + `<div class="v353-aurora-ribbon is-a"></div>`
      + `<div class="v353-aurora-ribbon is-b"></div>`
      + microStars.map((st) => `<span class="v352-micro-star is-${st.c}" style="left:${st.l}%;top:${st.t}%;width:${st.s}px;height:${st.s}px;animation-duration:${st.d}s !important;animation-delay:-${st.dl}s !important;"></span>`).join('')
      + heroStars.map((st) => `<span class="v352-hero-star${st.g ? ' is-gold' : ''}" style="left:${st.l}%;top:${st.t}%;width:${st.s}px;height:${st.s}px;animation-duration:${st.d}s !important;animation-delay:-${st.dl}s !important;">${heroStarSvg}</span>`).join('')
      + `<span class="v352-meteor" style="left:16%;top:18%;animation-duration:8.8s !important;animation-delay:-2.1s !important;"></span>`
      + `<span class="v352-meteor" style="left:52%;top:22%;animation-duration:11.6s !important;animation-delay:-7.4s !important;"></span>`
      + `<div class="v352-moon-anchor"><span class="v352-moon-halo"></span>${crescentMoonSvg}</div>`
      + nightRidgeSvg
      + `</div>`;

    return lightHtml + darkHtml;
  }
  function ensureTopBarAmbientLayer(bar) {
    if (!bar) return;
    const fxMode = (S() && S().settings && S().settings.topbarFx) || 'auto';
    document.documentElement.setAttribute('data-topbar-fx', fxMode === 'off' ? 'off' : 'on');
    let fx = bar.querySelector('#v310-topbar-fx');
    if (fx) return;
    fx = document.createElement('div');
    fx.id = 'v310-topbar-fx';
    fx.setAttribute('aria-hidden', 'true');
    fx.innerHTML = buildTopBarAmbientHTML(false);
    bar.insertBefore(fx, bar.firstChild);
  }

  function updateContextTopBar(tab) {
    const active = tab || (S() && S().activeTab) || 'home';
    document.documentElement.setAttribute('data-active-tab', active);
    const bar = ensureContextTopBar();

    /* Keep our crisp flat top bar active on ALL tabs including Home */
    document.documentElement.setAttribute('data-v303-ctx-bar', 'on');

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const esc = (s) => U().escapeHtml(String(s || ''));

    if (active === 'home') {
      const p = getProfileExt();
      const initial = (p.name || 'U').slice(0, 1).toUpperCase();
      const signedIn = Boolean(App.CloudAuth && typeof App.CloudAuth.isSignedIn === 'function' && App.CloudAuth.isSignedIn());
      const hasAlerts = hasAnyNotificationAlert();
      bar.innerHTML = `
        <div class="v304-home-brand">
          <span class="v304-brand-mark">${esc(getCurrencySym())}</span>
          <span class="v304-brand-text">${L('অর্থলিপি', 'Ortho Lipi')}</span>
        </div>
        <div class="v304-home-actions">
          <button type="button" class="v303-ctx-btn" id="v304-top-notif" aria-label="${L('নোটিফিকেশন', 'Notifications')}">
            ${makeSvg(EXTRA_SVG_PATHS.bell, '')}
            <span class="v304-notif-dot ${hasAlerts ? 'show' : ''}"></span>
          </button>
          <button type="button" class="v303-ctx-btn" id="v304-top-cloud" aria-label="Cloud Sync">
            ${makeSvg(EXTRA_SVG_PATHS.cloud, '')}
            <span class="v304-sync-dot ${signedIn ? 'on' : ''}"></span>
          </button>
          <button type="button" class="v303-ctx-btn" id="v304-top-theme" aria-label="${isDark ? L('লাইট মোড', 'Light Mode') : L('ডার্ক মোড', 'Dark Mode')}">
            ${makeSvg(isDark ? EXTRA_SVG_PATHS.sun : EXTRA_SVG_PATHS.moon, '')}
          </button>
          <button type="button" class="v304-top-avatar" id="v304-top-prof" aria-label="Profile">
            ${renderAvatarInner(p, initial)}
          </button>
        </div>
      `;

      ensureTopBarAmbientLayer(bar);
      document.getElementById('v304-top-notif').onclick = () => {
        U().haptic(8);
        openTopNotificationsCenter();
      };
      document.getElementById('v304-top-cloud').onclick = () => {
        U().haptic(8);
        if (App.CloudAuth && typeof App.CloudAuth.openAuthModal === 'function') {
          App.CloudAuth.openAuthModal(signedIn ? 'account' : 'signin');
        } else if (App.UI && typeof App.UI.switchTab === 'function') {
          window.__v304ExplicitTabTapAt = Date.now();
          App.UI.switchTab('more');
        }
      };
      document.getElementById('v304-top-theme').onclick = async () => {
        U().haptic(8);
        const curDark = document.documentElement.getAttribute('data-theme') === 'dark';
        await setDisplayThemeMode(curDark ? 'light' : 'dark');
        syncTopBarThemeIcon();
      };
      document.getElementById('v304-top-prof').onclick = () => {
        U().haptic(8);
        openProfileSubpage();
      };
      return;
    }

    const titleMap = {
      records: L('হিসাব ও লেনদেন', 'Records'),
      transactions: L('হিসাব ও লেনদেন', 'Records'),
      reports: L('রিপোর্ট ও বিশ্লেষণ', 'Reports'),
      tools: L('টুলস ও ফিচার', 'Tools'),
      more: L('সেটিংস', 'Settings')
    };

    bar.innerHTML = `
      <button type="button" class="v303-ctx-btn" id="v303-ctx-back" aria-label="Back">
        ${makeSvg(EXTRA_SVG_PATHS.arrowLeft, '')}
      </button>
      <div class="v303-ctx-title" id="v303-ctx-title">${esc(titleMap[active] || L('অর্থলিপি', 'Ortho Lipi'))}</div>
      <button type="button" class="v303-ctx-btn" id="v303-ctx-right" aria-label="Action"></button>
    `;

    ensureTopBarAmbientLayer(bar);
    document.getElementById('v303-ctx-back').onclick = () => {
      window.__v304ExplicitTabTapAt = Date.now();
      if (App.UI && typeof App.UI.switchTab === 'function') App.UI.switchTab('home');
    };

    const rightBtn = document.getElementById('v303-ctx-right');
    if (active === 'more') {
      rightBtn.dataset.v304Role = 'theme';
      rightBtn.innerHTML = makeSvg(isDark ? EXTRA_SVG_PATHS.sun : EXTRA_SVG_PATHS.moon, '');
      rightBtn.setAttribute('aria-label', isDark ? L('লাইট মোড', 'Light Mode') : L('ডার্ক মোড', 'Dark Mode'));
      rightBtn.onclick = async () => {
        U().haptic(8);
        const curDark = document.documentElement.getAttribute('data-theme') === 'dark';
        await setDisplayThemeMode(curDark ? 'light' : 'dark');
        syncTopBarThemeIcon();
      };
    } else {
      rightBtn.dataset.v304Role = 'search';
      rightBtn.innerHTML = makeSvg(EXTRA_SVG_PATHS.search, '');
      rightBtn.setAttribute('aria-label', L('সার্চ', 'Search'));
      rightBtn.onclick = () => {
        if (active === 'transactions' || active === 'records') {
          const recInp = document.getElementById('tx-search-input');
          if (recInp && document.activeElement !== recInp) {
            recInp.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => recInp.focus(), 80);
            return;
          }
        }
        if (App.Power && typeof App.Power.openCommandPalette === 'function') {
          App.Power.openCommandPalette();
        } else {
          window.__v304ExplicitTabTapAt = Date.now();
          if (App.UI && typeof App.UI.switchTab === 'function') App.UI.switchTab('home');
          setTimeout(() => document.getElementById('v303-home-search')?.focus(), 140);
        }
      };
    }
  }

  /* --- Slide-In Sub-Page Engine --- */
  function ensureSubpageOverlay() {
    let ov = document.getElementById('v30-subpage-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'v30-subpage-overlay';
      ov.className = 'no-translate';
      ov.setAttribute('aria-hidden', 'true');
      ov.innerHTML = `
        <div class="v303-sub-header">
          <button type="button" class="v303-ctx-btn" id="v303-sub-back" aria-label="Back">
            ${makeSvg(EXTRA_SVG_PATHS.arrowLeft, '')}
          </button>
          <div class="v303-sub-title" id="v303-sub-title"></div>
        </div>
        <div id="v30-subpage-body"></div>
      `;
      document.body.appendChild(ov);
      document.getElementById('v303-sub-back').onclick = () => closeSettingsSubpage();
    }
    return ov;
  }

  function returnMountedLegacyNodes() {
    const body = document.getElementById('v30-subpage-body');
    const host = document.getElementById('v30-settings-legacy-host');
    if (!body || !host) return;
    Array.from(body.querySelectorAll('[data-v303-legacy-card="1"]')).forEach((el) => {
      host.appendChild(el);
    });
  }

  function closeSettingsSubpage() {
    returnMountedLegacyNodes();
    activeSubpageId = null;
    activeSubpageBucket = null;
    const ov = document.getElementById('v30-subpage-overlay');
    if (ov) {
      ov.classList.remove('open');
      ov.setAttribute('aria-hidden', 'true');
    }
    renderCalmSettingsHubOnly();
  }

  function openSettingsSubpage(id, title, renderFn) {
    const ov = ensureSubpageOverlay();
    returnMountedLegacyNodes();
    activeSubpageId = id;
    activeSubpageBucket = null;
    const tEl = document.getElementById('v303-sub-title');
    const bEl = document.getElementById('v30-subpage-body');
    if (tEl) tEl.textContent = title;
    const subHdr = ov.querySelector('.v303-sub-header');
    if (subHdr && !subHdr.querySelector('.v310-sub-fx')) {
      const sfx = document.createElement('div');
      sfx.className = 'v310-sub-fx';
      sfx.setAttribute('aria-hidden', 'true');
      sfx.innerHTML = buildTopBarAmbientHTML(true);
      subHdr.insertBefore(sfx, subHdr.firstChild);
    }
    if (bEl) {
      bEl.innerHTML = '';
      renderFn(bEl);
      bEl.scrollTop = 0;
    }
    ov.classList.add('open');
    ov.setAttribute('aria-hidden', 'false');
    queueSweep(ov);
  }

  function openLegacyBucketSubpage(bucketKey, title) {
    openSettingsSubpage(`bucket:${bucketKey}`, title, (body) => {
      activeSubpageBucket = bucketKey;
      const nodes = settingsBuckets[bucketKey] || [];
      if (!nodes.length) {
        body.innerHTML = `<div class="v303-group"><div class="v303-sec-pad"><div class="v303-opt-sub">${L('এই অংশে কোনো সেটিংস পাওয়া যায়নি।', 'No settings found in this section.')}</div></div></div>`;
        return;
      }
      nodes.forEach((node) => {
        if (node && node.parentNode) {
          node.style.display = '';
          body.appendChild(node);
        }
      });
    });
  }

  /* --- Native Profile Sub-Page (Reference Style) --- */
  function openProfileFieldEditor(field, title, currentVal, type) {
    const esc = (s) => U().escapeHtml(String(s || ''));
    let inputHtml = '';
    if (type === 'gender') {
      const opts = [
        { v: 'Male', l: L('পুরুষ (Male)', 'Male') },
        { v: 'Female', l: L('নারী (Female)', 'Female') },
        { v: 'Other', l: L('অন্যান্য (Other)', 'Other') }
      ];
      inputHtml = `
        <div class="segment" style="margin:8px 0 14px;">
          ${opts.map((o) => `<button type="button" class="segment-btn ${currentVal === o.v ? 'active' : ''}" data-gval="${o.v}">${o.l}</button>`).join('')}
        </div>
        <input type="hidden" id="v303-prof-inp" value="${esc(currentVal)}" />
      `;
    } else if (type === 'date') {
      const parts = String(currentVal || '').split('-');
      const curY = parseInt(parts[0], 10) || 2005;
      const curM = parseInt(parts[1], 10) || 1;
      const curD = parseInt(parts[2], 10) || 1;
      const months = isEn()
        ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        : ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
      const daysOpts = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}" ${curD === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('');
      const monsOpts = months.map((m, i) => `<option value="${i + 1}" ${curM === i + 1 ? 'selected' : ''}>${m}</option>`).join('');
      const curYearNow = new Date().getFullYear();
      const yrsOpts = Array.from({ length: 85 }, (_, i) => {
        const y = curYearNow - 8 - i;
        return `<option value="${y}" ${curY === y ? 'selected' : ''}>${y}</option>`;
      }).join('');
      inputHtml = `
        <div style="display:grid;grid-template-columns:1fr 1.3fr 1.1fr;gap:8px;margin:8px 0 14px;">
          <select id="v304-dob-d" class="form-control">${daysOpts}</select>
          <select id="v304-dob-m" class="form-control">${monsOpts}</select>
          <select id="v304-dob-y" class="form-control">${yrsOpts}</select>
        </div>
        <input type="hidden" id="v303-prof-inp" value="${esc(currentVal)}" />
      `;
    } else {
      const inpType = type === 'tel' ? 'tel' : (type === 'email' ? 'email' : ((type === 'number' || type === 'percent') ? 'number' : 'text'));
      inputHtml = `<input type="${inpType}" id="v303-prof-inp" class="form-control" value="${esc(currentVal)}" placeholder="${esc(title)}" style="margin:8px 0 14px;" />`;
    }

    U().openModal(
      title,
      `
        <div class="no-translate">
          <label class="form-label">${esc(title)}</label>
          ${inputHtml}
          <button type="button" class="btn btn-primary btn-block" id="v303-prof-save">${L('সংরক্ষণ করুন', 'Save')}</button>
        </div>
      `
    );

    setTimeout(() => {
      const hiddenInp = document.getElementById('v303-prof-inp');
      document.querySelectorAll('[data-gval]').forEach((b) => {
        b.onclick = () => {
          document.querySelectorAll('[data-gval]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          if (hiddenInp) hiddenInp.value = b.getAttribute('data-gval');
        };
      });
      const saveBtn = document.getElementById('v303-prof-save');
      if (saveBtn) {
        saveBtn.onclick = async () => {
          let val = (document.getElementById('v303-prof-inp')?.value || '').trim();
          if (type === 'date') {
            const dEl = document.getElementById('v304-dob-d');
            const mEl = document.getElementById('v304-dob-m');
            const yEl = document.getElementById('v304-dob-y');
            if (dEl && mEl && yEl) {
              val = `${yEl.value}-${String(mEl.value).padStart(2, '0')}-${String(dEl.value).padStart(2, '0')}`;
            }
          }
          if (type === 'percent' && val !== '') {
            const n = Math.max(0, Math.min(100, Math.round(Number(val) || 0)));
            val = String(n);
          } else if (type === 'number' && val !== '') {
            const n = Math.max(0, Math.round((Number(val) || 0) * 100) / 100);
            val = String(n);
          }
          const patch = {};
          patch[field] = val;
          saveProfileExt(patch);
          if (field === 'name' && val && S() && typeof S().saveSetting === 'function') {
            await S().saveSetting('profileName', val);
          }
          U().closeModal();
          U().toast(L('প্রোফাইল আপডেট হয়েছে', 'Profile updated'));
          if (activeSubpageId === 'profile') openProfileSubpage();
          renderCalmSettingsHubOnly();
        };
      }
    }, 30);
  }

  function openProfilePhotoPicker() {
    const p = getProfileExt();
    U().openModal(
      L('প্রোফাইল ছবি পরিবর্তন', 'Change Profile Photo'),
      `
        <div class="no-translate" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;justify-content:center;padding:8px 0;">
            <div class="v303-avatar" style="width:84px;height:84px;font-size:2rem;">
              ${renderAvatarInner(p, (p.name || 'U').slice(0, 1))}
            </div>
          </div>
          <input type="file" id="v308-photo-file" accept="image/*" style="display:none;" />
          <button type="button" class="btn btn-primary btn-block" id="v308-pick-gallery">
            ${L('গ্যালারি থেকে ছবি বাছুন', 'Choose Photo from Gallery')}
          </button>
          ${p.photo ? `
            <button type="button" class="btn btn-secondary btn-block" id="v308-remove-photo" style="color:var(--expense);">
              ${L('বর্তমান ছবি মুছে ফেলুন', 'Remove Current Photo')}
            </button>
          ` : ''}
        </div>
      `
    );

    setTimeout(() => {
      const fInp = document.getElementById('v308-photo-file');
      const gBtn = document.getElementById('v308-pick-gallery');
      const rBtn = document.getElementById('v308-remove-photo');

      if (gBtn && fInp) {
        gBtn.onclick = () => fInp.click();
        fInp.onchange = async () => {
          const file = fInp.files && fInp.files[0];
          if (!file) return;
          gBtn.disabled = true;
          gBtn.textContent = L('প্রসেস হচ্ছে...', 'Processing...');
          const dataUrl = await compressImageToAvatarDataUrl(file);
          if (!dataUrl) {
            gBtn.disabled = false;
            gBtn.textContent = L('গ্যালারি থেকে ছবি বাছুন', 'Choose Photo from Gallery');
            U().toast(L('ছবিটি লোড করা যায়নি, অন্য ছবি চেষ্টা করুন', 'Could not load image, try another'));
            return;
          }
          saveProfileExt({ photo: dataUrl });
          if (S() && typeof S().saveSetting === 'function') {
            try { await S().saveSetting('profilePhoto', dataUrl); } catch (_) {}
          }
          U().closeModal();
          U().toast(L('প্রোফাইল ছবি আপডেট হয়েছে', 'Profile photo updated'));
          if (activeSubpageId === 'profile') openProfileSubpage();
          renderCalmSettingsHubOnly();
          updateContextTopBar();
        };
      }

      if (rBtn) {
        rBtn.onclick = async () => {
          saveProfileExt({ photo: '__none__' });
          if (S() && typeof S().saveSetting === 'function') {
            try { await S().saveSetting('profilePhoto', ''); } catch (_) {}
          }
          U().closeModal();
          U().toast(L('প্রোফাইল ছবি সরানো হয়েছে', 'Profile photo removed'));
          if (activeSubpageId === 'profile') openProfileSubpage();
          renderCalmSettingsHubOnly();
          updateContextTopBar();
        };
      }
    }, 30);
  }

  function openDistrict64Picker(currentVal) {
    const esc = (s) => U().escapeHtml(String(s || ''));
    U().openModal(
      L('জেলা নির্বাচন করুন (৬৪ জেলা)', 'Select District (64 Districts)'),
      `
        <div class="no-translate" style="display:flex;flex-direction:column;gap:10px;">
          <input type="text" id="v308-dist-search" class="form-control" autocomplete="off"
            placeholder="${L('জেলার নাম খুঁজুন (যেমন: নেত্রকোণা, ঢাকা)...', 'Search district (e.g. Netrokona, Dhaka)...')}" />
          <div id="v308-dist-list" style="max-height:52vh;overflow-y:auto;display:flex;flex-direction:column;gap:4px;"></div>
        </div>
      `
    );

    setTimeout(() => {
      const sInp = document.getElementById('v308-dist-search');
      const listEl = document.getElementById('v308-dist-list');
      if (!listEl) return;

      const curLower = String(currentVal || '').trim().toLowerCase();
      const renderList = (q) => {
        const ql = String(q || '').trim().toLowerCase();
        const filtered = BD_DISTRICTS_64.filter(([bn, en]) =>
          !ql || bn.toLowerCase().includes(ql) || en.toLowerCase().includes(ql)
        );
        if (!filtered.length) {
          listEl.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:0.86rem;">${L('কোনো জেলা পাওয়া যায়নি', 'No district found')}</div>`;
          return;
        }
        listEl.innerHTML = filtered.map(([bn, en]) => {
          const val = isEn() ? en : bn;
          const sub = isEn() ? bn : en;
          const isSel = curLower && (curLower === bn.toLowerCase() || curLower === en.toLowerCase());
          return `
            <button type="button" class="v303-row" data-dist-val="${esc(val)}"
              style="min-height:46px;padding:9px 12px;border-radius:11px;${isSel ? 'background:var(--surface-2);' : ''}">
              <span class="v303-row-ico v303-ico-blue" style="width:20px;height:20px;">${makeSvg(EXTRA_SVG_PATHS.mapPin, '')}</span>
              <div class="v303-row-main">
                <span class="v303-row-title" style="font-size:0.9rem;">${esc(val)}</span>
                <span class="v303-row-sub" style="font-size:0.73rem;">${esc(sub)}</span>
              </div>
              <span class="v303-radio-dot ${isSel ? 'on' : ''}"></span>
            </button>
          `;
        }).join('');

        listEl.querySelectorAll('[data-dist-val]').forEach((btn) => {
          btn.onclick = () => {
            U().haptic(8);
            const picked = btn.getAttribute('data-dist-val');
            saveProfileExt({ district: picked });
            U().closeModal();
            U().toast(L(`জেলা সেভ হয়েছে: ${picked}`, `District saved: ${picked}`));
            if (activeSubpageId === 'profile') openProfileSubpage();
            renderCalmSettingsHubOnly();
          };
        });
      };

      renderList('');
      if (sInp) {
        sInp.addEventListener('input', () => renderList(sInp.value));
      }
    }, 30);
  }

  function openProfessionPicker(currentVal) {
    const esc = (s) => U().escapeHtml(String(s || ''));
    U().openModal(
      L('পেশা নির্বাচন বা যোগ করুন', 'Select or Add Profession'),
      `
        <div class="no-translate" style="display:flex;flex-direction:column;gap:11px;">
          <div style="display:flex;gap:7px;">
            <input type="text" id="v308-prof-custom" class="form-control" autocomplete="off"
              value="" placeholder="${L('তালিকায় না থাকলে নিজের পেশা লিখুন...', 'Or type your custom profession...')}" />
            <button type="button" class="btn btn-primary" id="v308-prof-add-btn" style="flex-shrink:0;padding:0 14px;">
              ${L('যোগ করুন', 'Add')}
            </button>
          </div>
          <div style="font-size:0.76rem;color:var(--text-muted);padding-left:2px;">
            ${L('অথবা নিচের তালিকা থেকে বেছে নিন:', 'Or choose from common professions:')}
          </div>
          <div id="v308-prof-list" style="max-height:48vh;overflow-y:auto;display:flex;flex-direction:column;gap:4px;"></div>
        </div>
      `
    );

    setTimeout(() => {
      const cInp = document.getElementById('v308-prof-custom');
      const addBtn = document.getElementById('v308-prof-add-btn');
      const listEl = document.getElementById('v308-prof-list');
      if (!listEl) return;

      const saveProf = (val) => {
        const clean = String(val || '').trim();
        if (!clean) {
          U().toast(L('পেশার নাম লিখুন', 'Enter a profession name'));
          return;
        }
        U().haptic(8);
        saveProfileExt({ profession: clean });
        U().closeModal();
        U().toast(L(`পেশা সেভ হয়েছে: ${clean}`, `Profession saved: ${clean}`));
        if (activeSubpageId === 'profile') openProfileSubpage();
        renderCalmSettingsHubOnly();
      };

      if (addBtn && cInp) {
        addBtn.onclick = () => saveProf(cInp.value);
        cInp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); saveProf(cInp.value); }
        });
      }

      const curLower = String(currentVal || '').trim().toLowerCase();
      listEl.innerHTML = PRESET_PROFESSIONS.map(([bn, en]) => {
        const val = isEn() ? en : bn;
        const sub = isEn() ? bn : en;
        const isSel = curLower && (curLower === bn.toLowerCase() || curLower === en.toLowerCase());
        return `
          <button type="button" class="v303-row" data-prof-val="${esc(val)}"
            style="min-height:46px;padding:9px 12px;border-radius:11px;${isSel ? 'background:var(--surface-2);' : ''}">
            <span class="v303-row-ico v303-ico-blue" style="width:20px;height:20px;">${makeSvg(EXTRA_SVG_PATHS.briefcase, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title" style="font-size:0.9rem;">${esc(val)}</span>
              <span class="v303-row-sub" style="font-size:0.73rem;">${esc(sub)}</span>
            </div>
            <span class="v303-radio-dot ${isSel ? 'on' : ''}"></span>
          </button>
        `;
      }).join('');

      listEl.querySelectorAll('[data-prof-val]').forEach((btn) => {
        btn.onclick = () => saveProf(btn.getAttribute('data-prof-val'));
      });
    }, 30);
  }

  function openDigitalIdentityCardModal() {
    const p = getProfileExt();
    const esc = (s) => U().escapeHtml(String(s || ''));
    const displayName = p.name || L('ব্যবহারকারী', 'Ortho Lipi User');
    const profText = p.profession ? trDistrictOrProf(p.profession, PRESET_PROFESSIONS) : '';
    const distText = p.district ? trDistrictOrProf(p.district, BD_DISTRICTS_64) : '';
    const initial = displayName.slice(0, 1).toUpperCase();
    const vcardLines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${displayName}`,
      p.phone ? `TEL;TYPE=CELL:${p.phone}` : '',
      p.email ? `EMAIL:${p.email}` : '',
      distText ? `ADR:;;;${distText};;;Bangladesh` : '',
      profText ? `TITLE:${profText}` : '',
      (p.blood || p.paymentNumber) ? `NOTE:${[p.blood ? `Blood: ${p.blood}` : '', p.paymentNumber ? `Pay: ${p.paymentNumber}` : '', p.emergencyPhone ? `ICE: ${p.emergencyPhone}` : ''].filter(Boolean).join(' | ')}` : '',
      'END:VCARD'
    ].filter(Boolean).join('\n');

    U().openModal(
      L('ডিজিটাল কন্টাক্ট ও ইমার্জেন্সি কার্ড', 'Digital Contact & Emergency Card'),
      `
        <div class="v361-idcard-wrap no-translate">
          <div class="v361-idcard">
            <div class="v361-idc-top">
              <div class="v361-idc-av">${renderAvatarInner(p, initial)}</div>
              <div class="v361-idc-head">
                <strong>${esc(displayName)}</strong>
                <span>${esc([profText, distText].filter(Boolean).join(' · ') || L('অর্থলিপি ভেরিফায়েড সদস্য', 'Ortho Lipi Member'))}</span>
              </div>
              ${p.blood ? `<span class="v361-idc-blood">${esc(p.blood)}</span>` : ''}
            </div>

            <div class="v361-idc-qrbox">
              <canvas id="v361-idc-qr" width="164" height="164"></canvas>
              <small>${L('যেকোনো ফোনের ক্যামেরা দিয়ে স্ক্যান করে কন্টাক্ট সেভ করুন', 'Scan with any camera to save contact card')}</small>
            </div>

            <div class="v361-idc-grid">
              ${p.phone ? `<div><span>${L('ফোন', 'Phone')}</span><strong>${esc(p.phone)}</strong></div>` : ''}
              ${p.paymentNumber ? `<div><span>${L('বিকাশ / নগদ পেমেন্ট', 'Payment No')}</span><strong>${esc(p.paymentNumber)}</strong></div>` : ''}
              ${p.emergencyPhone ? `<div><span>${L('জরুরি যোগাযোগ (ICE)', 'Emergency (ICE)')}</span><strong>${esc(p.emergencyPhone)}</strong></div>` : ''}
              ${p.email ? `<div><span>${L('ইমেইল', 'Email')}</span><strong>${esc(p.email)}</strong></div>` : ''}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" id="v361-idc-share">${makeSvg(EXTRA_SVG_PATHS.share2, '')} ${L('কার্ড শেয়ার', 'Share Info')}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="v361-idc-copy">${makeSvg(EXTRA_SVG_PATHS.copy, '')} ${p.paymentNumber ? L('পেমেন্ট নম্বর কপি', 'Copy Pay No') : L('তথ্য কপি', 'Copy Info')}</button>
          </div>
        </div>
      `
    );

    setTimeout(() => {
      const cv = document.getElementById('v361-idc-qr');
      if (cv && App.CollabExport && typeof App.CollabExport.drawQrToCanvas === 'function') {
        let drawn = false;
        try { drawn = Boolean(App.CollabExport.drawQrToCanvas(cv, vcardLines)); } catch (_) {}
        if (!drawn) {
          const compact = [
            'BEGIN:VCARD',
            'VERSION:3.0',
            `FN:${displayName.slice(0, 24)}`,
            p.phone ? `TEL:${p.phone}` : '',
            p.email ? `EMAIL:${p.email}` : '',
            'END:VCARD'
          ].filter(Boolean).join('\n');
          try { drawn = Boolean(App.CollabExport.drawQrToCanvas(cv, compact)); } catch (_) {}
        }
        if (!drawn && cv.parentElement) cv.parentElement.style.display = 'none';
      } else if (cv && cv.parentElement) {
        cv.parentElement.style.display = 'none';
      }
      const shareTextBody = [
        `🪪 ${displayName}`,
        profText ? `${L('পেশা:', 'Role:')} ${profText}` : '',
        distText ? `${L('জেলা:', 'District:')} ${distText}` : '',
        p.phone ? `${L('ফোন:', 'Phone:')} ${p.phone}` : '',
        p.paymentNumber ? `${L('বিকাশ/নগদ:', 'Payment:')} ${p.paymentNumber}` : '',
        p.blood ? `${L('রক্তের গ্রুপ:', 'Blood:')} ${p.blood}` : '',
        p.emergencyPhone ? `${L('জরুরি নম্বর:', 'Emergency:')} ${p.emergencyPhone}` : ''
      ].filter(Boolean).join('\n');

      const sh = document.getElementById('v361-idc-share');
      if (sh) {
        sh.onclick = async () => {
          if (navigator.share) {
            try { await navigator.share({ title: displayName, text: shareTextBody }); return; } catch (_) {}
          }
          copyTextSafe(shareTextBody, L('কন্টাক্ট কার্ড', 'Contact Card'));
        };
      }
      const cp = document.getElementById('v361-idc-copy');
      if (cp) {
        cp.onclick = () => {
          if (p.paymentNumber) copyTextSafe(p.paymentNumber, L('পেমেন্ট নম্বর', 'Payment Number'));
          else copyTextSafe(shareTextBody, L('কন্টাক্ট তথ্য', 'Contact Info'));
        };
      }
    }, 35);
  }

  function openProfileSubpage() {
    openSettingsSubpage('profile', L('প্রোফাইল ও আইডেন্টিটি', 'Profile & Identity'), (body) => {
      const p = getProfileExt();
      const pct = computeProfileCompletion(p);
      const displayName = p.name || L('ব্যবহারকারী', 'User');
      const initial = displayName.slice(0, 1).toUpperCase();
      const esc = (s) => U().escapeHtml(String(s || ''));
      const genderLabel = p.gender === 'Male' ? L('পুরুষ', 'Male')
        : (p.gender === 'Female' ? L('নারী', 'Female') : (p.gender ? L('অন্যান্য', 'Other') : ''));

      const streak = (S() && typeof S().getLoggingStreak === 'function') ? Number(S().getLoggingStreak() || 0) : 0;
      const accCount = (S() && Array.isArray(S().accounts)) ? S().accounts.length : 1;
      const txCount = (S() && Array.isArray(S().transactions)) ? S().transactions.length : 0;
      const sym = getCurrencySym();

      body.innerHTML = `
        <!-- Executive Gradient Digital ID Banner -->
        <div class="v361-prof-banner">
          <div class="v361-pb-top">
            <button type="button" class="v308-prof-av-btn v361-pb-av" id="v308-change-photo-btn" aria-label="${L('ছবি পরিবর্তন', 'Change Photo')}">
              <div class="v303-avatar">${renderAvatarInner(p, initial)}</div>
              <span class="v308-cam-badge">${makeSvg(EXTRA_SVG_PATHS.cameraIcon, '')}</span>
            </button>
            <div class="v361-pb-copy">
              <div class="v361-pb-name">
                <span>${esc(displayName)}</span>
                ${p.emailLocked ? `<span class="v361-ver-chip">✓ ${L('ভেরিফায়েড', 'Verified')}</span>` : ''}
              </div>
              <div class="v361-pb-bio">${esc(p.bio || (p.profession ? trDistrictOrProf(p.profession, PRESET_PROFESSIONS) : L('আপনার ফিন্যান্সিয়াল প্রোফাইল সাজান', 'Personalize your financial profile')))}</div>
              <div class="v361-pb-acts">
                <button type="button" class="v361-pb-btn" id="v308-change-photo-link">${L('ছবি বদলান', 'Edit Photo')}</button>
                <button type="button" class="v361-pb-btn is-qr" id="v361-open-idcard">${makeSvg(EXTRA_SVG_PATHS.idCard, '')} ${L('ডিজিটাল QR কার্ড', 'Contact QR')}</button>
              </div>
            </div>
          </div>

          <div class="v361-pb-prog">
            <div class="v361-pb-track"><div class="v361-pb-fill" style="width:${pct}%;"></div></div>
            <span>${L(`প্রোফাইল ${pct}% সম্পূর্ণ`, `${pct}% complete`)}</span>
          </div>

          <div class="v361-pb-stats">
            <div><span>${L('লগিং স্ট্রিক', 'Streak')}</span><strong>${streak} ${L('দিন', 'd')}</strong></div>
            <div><span>${L('হিসাব খাতা', 'Ledgers')}</span><strong>${accCount}</strong></div>
            <div><span>${L('মোট লেনদেন', 'Records')}</span><strong>${txCount}</strong></div>
          </div>
        </div>

        <!-- Financial Identity Section (NEW in v3.6.1) -->
        <div class="v361-sec-lbl">${L('ফিন্যান্সিয়াল আইডেন্টিটি ও লক্ষ্য', 'Financial Identity & Goals')}</div>
        <div class="v303-group">
          <div class="v303-row" id="v361-ed-payno" role="button" tabindex="0">
            <span class="v303-row-ico v303-ico-emerald">${makeSvg(EXTRA_SVG_PATHS.creditCard, '')}</span>
            <div class="v303-row-main">
              ${p.paymentNumber
                ? `<span class="v303-field-lbl">${L('ডিফল্ট পেমেন্ট নম্বর (বিকাশ/নগদ/ব্যাংক)', 'Default Payment Number')}</span><span class="v303-field-val">${esc(p.paymentNumber)}</span>`
                : `<span class="v303-field-placeholder">${L('বিকাশ / নগদ পেমেন্ট নম্বর যোগ করুন', 'Add bKash / Nagad payment number')}</span>`}
            </div>
            ${p.paymentNumber ? `<button type="button" class="v303-copy-btn" id="v361-copy-payno" aria-label="Copy">${makeSvg(EXTRA_SVG_PATHS.copy, '')}</button>` : `<span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>`}
          </div>

          <button type="button" class="v303-row" id="v361-ed-incgoal">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.trendUp, '')}</span>
            <div class="v303-row-main">
              ${Number(p.incomeGoal) > 0
                ? `<span class="v303-field-lbl">${L('মাসিক আয়ের লক্ষ্য', 'Monthly Income Goal')}</span><span class="v303-field-val">${esc(sym)}${esc(Number(p.incomeGoal).toLocaleString('en-IN'))}</span>`
                : `<span class="v303-field-placeholder">${L('মাসিক আয়ের লক্ষ্য সেট করুন', 'Set monthly income target')}</span>`}
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v361-ed-savegoal">
            <span class="v303-row-ico v303-ico-teal">${makeSvg(EXTRA_SVG_PATHS.coins, '')}</span>
            <div class="v303-row-main">
              ${Number(p.savingsGoalPct) > 0
                ? `<span class="v303-field-lbl">${L('মাসিক সঞ্চয়ের লক্ষ্য', 'Monthly Savings Target')}</span><span class="v303-field-val">${esc(p.savingsGoalPct)}%</span>`
                : `<span class="v303-field-placeholder">${L('সঞ্চয়ের লক্ষ্য (%) সেট করুন (যেমন: 25%)', 'Set savings rate goal (e.g. 25%)')}</span>`}
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v361-ed-ice">
            <span class="v303-row-ico v303-ico-rose">${makeSvg(EXTRA_SVG_PATHS.shieldCheck, '')}</span>
            <div class="v303-row-main">
              ${p.emergencyPhone
                ? `<span class="v303-field-lbl">${L('জরুরি যোগাযোগ (ICE)', 'Emergency Contact (ICE)')}</span><span class="v303-field-val">${esc(p.emergencyPhone)}</span>`
                : `<span class="v303-field-placeholder">${L('জরুরি যোগাযোগের নম্বর যোগ করুন', 'Add emergency contact phone')}</span>`}
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>
        </div>

        <!-- Contact & Account Email -->
        <div class="v361-sec-lbl">${L('ব্যক্তিগত ও যোগাযোগের তথ্য', 'Personal & Contact Info')}</div>
        <div class="v303-group">
          <button type="button" class="v303-row" id="v303-ed-name">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.user, '')}</span>
            <div class="v303-row-main">
              <span class="v303-field-lbl">${L('পুরো নাম', 'Full Name')}</span>
              <span class="v303-field-val">${esc(displayName)}</span>
            </div>
            <span class="v303-copy-btn">${makeSvg(EXTRA_SVG_PATHS.edit, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v361-ed-bio">
            <span class="v303-row-ico v303-ico-violet">${makeSvg(EXTRA_SVG_PATHS.feather, '')}</span>
            <div class="v303-row-main">
              ${p.bio
                ? `<span class="v303-field-lbl">${L('সংক্ষিপ্ত পরিচিতি / বায়ো', 'Short Bio')}</span><span class="v303-field-val">${esc(p.bio)}</span>`
                : `<span class="v303-field-placeholder">${L('সংক্ষিপ্ত পরিচিতি লিখুন', 'Add a short tagline or bio')}</span>`}
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v303-ed-phone">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.phone, '')}</span>
            <div class="v303-row-main">
              ${p.phone
                ? `<span class="v303-field-lbl">${L('ফোন নম্বর', 'Phone Number')}</span><span class="v303-field-val">${esc(p.phone)}</span>`
                : `<span class="v303-field-placeholder">${L('ফোন নম্বর যোগ করুন', 'Add phone number')}</span>`}
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <div class="v303-row" id="v303-ed-email" style="${p.emailLocked ? 'cursor:default;' : ''}">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.mail, '')}</span>
            <div class="v303-row-main">
              <div class="v303-row-line">
                <span class="v303-field-lbl">${L('লগইন ইমেইল', 'Account Email')}</span>
                ${p.emailLocked ? `<span class="v303-badge-soft v303-badge-ok">${L('ভেরিফায়েড · লকড', 'Verified')}</span>` : ''}
              </div>
              ${p.email
                ? `<span class="v303-field-val">${esc(p.email)}</span>`
                : `<span class="v303-field-placeholder">${L('ক্লাউড অ্যাকাউন্টে লগইন করুন', 'Sign in to link email')}</span>`}
            </div>
            ${p.email ? `<button type="button" class="v303-copy-btn" id="v303-copy-email" aria-label="Copy">${makeSvg(EXTRA_SVG_PATHS.copy, '')}</button>` : `<span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>`}
          </div>

          <button type="button" class="v303-row" id="v303-ed-gender">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.users, '')}</span>
            <div class="v303-row-main">
              <span class="v303-field-lbl">${L('লিঙ্গ', 'Gender')}</span>
              ${genderLabel
                ? `<span class="v303-field-val">${esc(genderLabel)}</span>`
                : `<span class="v303-field-placeholder">${L('নির্বাচন করুন', 'Select gender')}</span>`}
            </div>
            <span class="v303-copy-btn">${makeSvg(EXTRA_SVG_PATHS.edit, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v303-ed-dob">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.calendar, '')}</span>
            <div class="v303-row-main">
              <span class="v303-field-lbl">${L('জন্মতারিখ', 'Birthday')}</span>
              ${p.birthday
                ? `<span class="v303-field-val">${esc(formatReadableDate(p.birthday))}${esc(computeAgeLabel(p.birthday))}</span>`
                : `<span class="v303-field-placeholder">${L('জন্মতারিখ যোগ করুন', 'Set birthday')}</span>`}
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v303-ed-district">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.mapPin, '')}</span>
            <div class="v303-row-main">
              ${p.district
                ? `<span class="v303-field-lbl">${L('জেলা (৬৪ জেলা)', 'District (64 Districts)')}</span><span class="v303-field-val">${esc(trDistrictOrProf(p.district, BD_DISTRICTS_64))}</span>`
                : `<span class="v303-field-placeholder">${L('আপনার জেলা নির্বাচন করুন', 'Select your district')}</span>`}
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v303-ed-prof">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.briefcase, '')}</span>
            <div class="v303-row-main">
              ${p.profession
                ? `<span class="v303-field-lbl">${L('পেশা', 'Profession')}</span><span class="v303-field-val">${esc(trDistrictOrProf(p.profession, PRESET_PROFESSIONS))}</span>`
                : `<span class="v303-field-placeholder">${L('আপনার পেশা নির্বাচন করুন', 'Select your profession')}</span>`}
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v303-ed-blood">
            <span class="v303-row-ico v303-ico-rose">${makeSvg(EXTRA_SVG_PATHS.droplet, '')}</span>
            <div class="v303-row-main">
              ${p.blood
                ? `<span class="v303-field-lbl">${L('রক্তের গ্রুপ', 'Blood Group')}</span><span class="v303-field-val">${esc(p.blood)}</span>`
                : `<span class="v303-field-placeholder">${L('রক্তের গ্রুপ নির্বাচন করুন', 'Select blood group')}</span>`}
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>
        </div>

        <!-- Clean Accounts Center Bridge (No duplicate switch/logout clutter!) -->
        <div class="v361-sec-lbl">${L('অ্যাকাউন্ট ও সেশন', 'Accounts & Sessions')}</div>
        <div class="v303-group">
          <button type="button" class="v303-row" id="v361-prof-switcher">
            <span class="v303-row-ico v303-ico-teal">${makeSvg(EXTRA_SVG_PATHS.swapArrows, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${p.emailLocked ? L('অ্যাকাউন্ট সুইচার ও অ্যাক্টিভ ডিভাইস', 'Account Switcher & Devices') : L('ক্লাউড অ্যাকাউন্টে লগইন করুন', 'Sign In to Cloud Account')}</span>
              <span class="v303-row-sub">${p.emailLocked ? L('অন্য অ্যাকাউন্টে সুইচ, ডিভাইস ম্যানেজ ও নিরাপদ লগআউট', 'Switch Gmail, manage logged-in devices & safe sign out') : L('ডেটা সিঙ্ক ও সব ডিভাইসে একসাথে ব্যবহার করুন', 'Sync across phone & PC with zero data loss')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>
        </div>
      `;

      document.getElementById('v308-change-photo-btn').onclick = () => openProfilePhotoPicker();
      document.getElementById('v308-change-photo-link').onclick = () => openProfilePhotoPicker();
      document.getElementById('v361-open-idcard').onclick = () => openDigitalIdentityCardModal();

      const cpPay = document.getElementById('v361-copy-payno');
      if (cpPay) cpPay.onclick = (e) => { e.stopPropagation(); copyTextSafe(p.paymentNumber, L('পেমেন্ট নম্বর', 'Payment Number')); };
      document.getElementById('v361-ed-payno').onclick = () => openProfileFieldEditor('paymentNumber', L('ডিফল্ট পেমেন্ট নম্বর', 'Default Payment Number'), p.paymentNumber, 'tel');
      document.getElementById('v361-ed-incgoal').onclick = () => openProfileFieldEditor('incomeGoal', L('মাসিক আয়ের লক্ষ্য (৳)', 'Monthly Income Goal'), p.incomeGoal, 'number');
      document.getElementById('v361-ed-savegoal').onclick = () => openProfileFieldEditor('savingsGoalPct', L('সঞ্চয়ের লক্ষ্য (%)', 'Savings Goal (%)'), p.savingsGoalPct, 'percent');
      document.getElementById('v361-ed-ice').onclick = () => openProfileFieldEditor('emergencyPhone', L('জরুরি যোগাযোগ (ICE)', 'Emergency Phone (ICE)'), p.emergencyPhone, 'tel');
      document.getElementById('v361-ed-bio').onclick = () => openProfileFieldEditor('bio', L('সংক্ষিপ্ত পরিচিতি / বায়ো', 'Short Bio'), p.bio, 'text');

      const cpEm = document.getElementById('v303-copy-email');
      if (cpEm) cpEm.onclick = (e) => { e.stopPropagation(); copyTextSafe(p.email, L('ইমেইল', 'Email')); };
      document.getElementById('v303-ed-phone').onclick = () => openProfileFieldEditor('phone', L('ফোন নম্বর', 'Phone Number'), p.phone, 'tel');
      document.getElementById('v303-ed-email').onclick = () => {
        if (p.emailLocked) {
          U().toast(L('লগইন করা ইমেইল পরিবর্তনযোগ্য নয়', 'Signed-in account email cannot be edited'));
          return;
        }
        if (App.CloudAuth && typeof App.CloudAuth.openAuthModal === 'function') App.CloudAuth.openAuthModal('signin');
      };
      document.getElementById('v303-ed-name').onclick = () => openProfileFieldEditor('name', L('পুরো নাম', 'Full Name'), p.name, 'text');
      document.getElementById('v303-ed-gender').onclick = () => openProfileFieldEditor('gender', L('লিঙ্গ', 'Gender'), p.gender, 'gender');
      document.getElementById('v303-ed-dob').onclick = () => openProfileFieldEditor('birthday', L('জন্মতারিখ', 'Birthday'), p.birthday, 'date');
      document.getElementById('v303-ed-district').onclick = () => openDistrict64Picker(p.district);
      document.getElementById('v303-ed-prof').onclick = () => openProfessionPicker(p.profession);
      document.getElementById('v303-ed-blood').onclick = () => {
        const groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
        U().openModal(
          L('রক্তের গ্রুপ নির্বাচন', 'Select Blood Group'),
          `<div class="no-translate" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:6px 0;">
            ${groups.map((bg) => `<button type="button" class="btn ${p.blood === bg ? 'btn-primary' : 'btn-secondary'}" data-bg-pick="${bg}">${bg}</button>`).join('')}
          </div>`
        );
        setTimeout(() => {
          document.querySelectorAll('[data-bg-pick]').forEach((b) => {
            b.onclick = () => {
              const val = b.getAttribute('data-bg-pick');
              saveProfileExt({ blood: val });
              U().closeModal();
              U().toast(L(`রক্তের গ্রুপ সেভ হয়েছে: ${val}`, `Blood group saved: ${val}`));
              if (activeSubpageId === 'profile') openProfileSubpage();
            };
          });
        }, 30);
      };

      document.getElementById('v361-prof-switcher').onclick = () => {
        if (App.CloudAuth && typeof App.CloudAuth.openQuickAccountSwitcher === 'function') {
          App.CloudAuth.openQuickAccountSwitcher();
        } else if (App.CloudAuth && typeof App.CloudAuth.openAuthModal === 'function') {
          App.CloudAuth.openAuthModal('signin');
        }
      };
    });
  }

  /* =========================================================
     v3.6.3 — PORTABLE SETTINGS PRESET (EXPORT / IMPORT / RESET)
     ========================================================= */
  const PORTABLE_SETTING_KEYS = [
    'themeMode', 'theme', 'accent', 'fontFamily', 'fontSize', 'cardDensity',
    'topbarFx', 'cleanHomeMode', 'colorBlindSafe', 'reducedMotion',
    'appLang', 'bnDigits', 'bnDigitsManual', 'currencySymbol', 'numberFormat',
    'weekStartDay', 'monthStartDay', 'defaultWalletId', 'budgetAlertPct', 'hapticEnabled'
  ];

  function exportSettingsPresetJson() {
    const st = (S() && S().settings) || {};
    const preset = {};
    PORTABLE_SETTING_KEYS.forEach((k) => { if (st[k] !== undefined) preset[k] = st[k]; });
    const payload = {
      app: 'OrthoLipi_SettingsPreset',
      version: window.APP_VERSION || '3.6.4',
      exportedAt: new Date().toISOString(),
      settings: preset,
      ledgerPrefs: getLedgerPrefs(),
      homeWidgets: getHomeWidgetsConfig().map((w) => ({ id: w.id, on: Boolean(w.on) }))
    };
    U().downloadFile(`OrthoLipi_Settings_Preset_${U().todayISO()}.json`, JSON.stringify(payload, null, 2), 'application/json');
    U().haptic(10);
    U().toast(L('সেটিংস প্রিসেট (.json) ডাউনলোড হয়েছে ✓', 'Settings preset (.json) exported ✓'));
  }

  async function importSettingsPresetJson(file) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || parsed.app !== 'OrthoLipi_SettingsPreset' || !parsed.settings) {
        U().toast(L('সঠিক Ortho Lipi সেটিংস প্রিসেট ফাইল নয়', 'Not a valid Ortho Lipi Settings Preset file'));
        return;
      }
      for (const k of PORTABLE_SETTING_KEYS) {
        if (parsed.settings[k] !== undefined && S() && typeof S().saveSetting === 'function') {
          await S().saveSetting(k, parsed.settings[k]);
        }
      }
      if (parsed.ledgerPrefs && typeof parsed.ledgerPrefs === 'object') {
        Object.keys(parsed.ledgerPrefs).forEach((k) => saveLedgerPref(k, Boolean(parsed.ledgerPrefs[k])));
      }
      if (Array.isArray(parsed.homeWidgets) && parsed.homeWidgets.length) {
        saveHomeWidgetsConfig(parsed.homeWidgets);
      }
      applyFintechDisplayState();
      if (App.UI && typeof App.UI.applyTheme === 'function') App.UI.applyTheme();
      syncBottomNavLanguage();
      updateContextTopBar();
      renderCalmHomeLedger();
      renderCalmSettingsHubOnly();
      if (activeSubpageId === 'appearance') openAppearanceSubpage();
      U().haptic(14);
      U().toast(L('সেটিংস প্রিসেট সফলভাবে প্রয়োগ হয়েছে ✓', 'Settings preset applied ✓'));
    } catch (_) {
      U().toast(L('প্রিসেট ফাইলটি পড়া যায়নি', 'Could not read preset file'));
    }
  }

  async function resetAllSettingsToDefault() {
    const ok = await U().confirm(
      L('সব সেটিংস ডিফল্টে রিসেট করবেন?', 'Reset Settings to Default?'),
      L('আপনার সব লেনদেন, ওয়ালেট, মেস ও টিউশন ডেটা ১০০% অক্ষত থাকবে—শুধু থিম, ফন্ট, ডেনসিটি ও লেআউট ডিফল্টে ফিরবে।', 'All transactions, wallets, mess & tuition data stay 100% safe — only display & app preferences reset.')
    );
    if (!ok) return;
    const defaults = {
      themeMode: 'light', theme: 'light', accent: 'emerald', fontFamily: 'calm',
      fontSize: 'md', cardDensity: 'comfortable', topbarFx: 'auto',
      cleanHomeMode: false, colorBlindSafe: false, reducedMotion: false,
      currencySymbol: '৳', numberFormat: 'in', weekStartDay: 6, monthStartDay: 1,
      budgetAlertPct: 80, hapticEnabled: true
    };
    for (const [k, v] of Object.entries(defaults)) {
      if (S() && typeof S().saveSetting === 'function') await S().saveSetting(k, v);
    }
    saveHomeWidgetsConfig(DEFAULT_HOME_WIDGETS);
    applyFintechDisplayState();
    if (App.UI && typeof App.UI.applyTheme === 'function') App.UI.applyTheme();
    syncBottomNavLanguage();
    updateContextTopBar();
    renderCalmHomeLedger();
    renderCalmSettingsHubOnly();
    if (activeSubpageId === 'appearance') openAppearanceSubpage();
    U().haptic(14);
    U().toast(L('সব সেটিংস ডিফল্টে রিসেট হয়েছে ✓', 'Settings restored to defaults ✓'));
  }

  /* =========================================================
     v3.6.3 — LIVE DESIGN, THEME & TYPOGRAPHY STUDIO
     ========================================================= */
  function openAppearanceSubpage() {
    openSettingsSubpage('appearance', L('ডিজাইন ও থিম স্টুডিও', 'Live Design Studio'), (body) => {
      const st = (S() && S().settings) || {};
      const curMode = st.themeMode || (st.theme === 'dark' ? 'dark' : 'light');
      const curFont = st.fontFamily || 'calm';
      const curSize = st.fontSize || 'md';
      const curAccent = st.accent || 'emerald';
      const curDensity = ['compact', 'comfortable', 'spacious'].includes(st.cardDensity) ? st.cardDensity : 'comfortable';
      const curTopScene = st.topbarFx === 'off' ? 'off' : (st.topbarFx === 'solid' ? 'solid' : 'auto');
      const curMotion = Boolean(st.reducedMotion);
      const activeAcObj = OB_ACCENTS.find((a) => a.key === curAccent) || OB_ACCENTS[0];
      const esc = (s) => U().escapeHtml(String(s || ''));

      body.innerHTML = `
        <div class="v363-studio-shell no-translate">
          <div class="v363-live-stage" id="v363-live-preview">
            <div class="v363-ls-tag">${L('লাইভ প্রিভিউ', 'LIVE PREVIEW')} · ${esc(curMode.toUpperCase())} · ${esc(curDensity)}</div>
            <div class="v363-mini-card">
              <div class="v363-mc-row">
                <div>
                  <span class="v363-mc-k">${L('অবশিষ্ট ব্যালেন্স', 'Remaining Balance')}</span>
                  <strong class="v363-mc-v">${esc(fmtAmt(24850, false))}</strong>
                </div>
                <span class="v363-mc-chip" style="background:${activeAcObj.color};">${L('এই মাস', 'Month')}</span>
              </div>
              <div class="v363-mini-tx">
                <span class="v363-mtx-ico" style="background:${activeAcObj.color}22;color:${activeAcObj.color};">${makeSvg(EXTRA_SVG_PATHS.utensils, '')}</span>
                <div class="v363-mtx-mid">
                  <strong>${L('খাবার ও বাজার', 'Food & Grocery')}</strong>
                  <small>${L('নগদ টাকা · আজ', 'Cash · Today')}</small>
                </div>
                <strong class="v303-c-exp">-${esc(fmtAmt(420, false))}</strong>
              </div>
            </div>
          </div>

          <div class="v361-sec-lbl">${L('থিম মোড নির্বাচন', 'Theme Mode')}</div>
          <div class="v363-theme-grid" role="radiogroup">
            ${[
              ['light', L('লাইট', 'Light'), '#f4f6fa', '#ffffff', '#0f172a'],
              ['dark', L('ডার্ক', 'Dark'), '#0f172a', '#1b2436', '#f8fafc'],
              ['amoled', 'AMOLED', '#000000', '#121620', '#ffffff'],
              ['system', L('অটো', 'Auto'), 'linear-gradient(135deg,#f4f6fa 50%,#0f172a 50%)', '#334155', '#ffffff']
            ].map(([k, lbl, bg, card, fg]) => `
              <button type="button" class="v363-th-card${curMode === k ? ' active' : ''}" data-s-tm="${k}">
                <span class="v363-th-thumb" style="background:${bg};">
                  <i style="background:${card};border-color:${fg}25;"></i>
                </span>
                <span class="v363-th-lbl">${esc(lbl)}</span>
              </button>
            `).join('')}
          </div>

          <div class="v303-group">
            <div class="v303-sec-pad">
              <div class="v303-opt-head">
                <div class="v303-opt-title">${L('অ্যাকসেন্ট রঙ', 'Accent Color')}</div>
                <div class="v303-opt-sub">${L('হাইলাইট ও প্রাইমারি বাটনের রঙ', 'Primary buttons & highlight color')}</div>
              </div>
              <div class="v303-swatches">
                ${OB_ACCENTS.map((a) => `
                  <button type="button" class="v303-swatch ${curAccent === a.key ? 'active' : ''}"
                    style="background:${a.color};" aria-label="${esc(a.name)}" data-s-ac="${a.key}"></button>
                `).join('')}
              </div>
            </div>
            <div class="v303-sec-pad" style="border-top:1px solid var(--v303-divider);">
              <div class="v303-opt-head">
                <div class="v303-opt-title">${L('টপ-বার স্টাইল', 'Top-Bar Scenery')}</div>
              </div>
              <div class="segment" style="margin:0;">
                <button type="button" class="segment-btn ${curTopScene === 'auto' ? 'active' : ''}" data-s-tb="auto">${L('অরোরা', 'Aurora')}</button>
                <button type="button" class="segment-btn ${curTopScene === 'solid' ? 'active' : ''}" data-s-tb="solid">${L('সলিড', 'Solid')}</button>
                <button type="button" class="segment-btn ${curTopScene === 'off' ? 'active' : ''}" data-s-tb="off">${L('অফ', 'Off')}</button>
              </div>
            </div>
          </div>

          <div class="v361-sec-lbl">${L('ফন্ট, সাইজ ও কার্ড ডেনসিটি', 'Typography & Card Density')}</div>
          <div class="v303-group">
            <div class="v303-sec-pad">
              <div class="v303-opt-head"><div class="v303-opt-title">${L('ফন্ট স্টাইল', 'Font Family')}</div></div>
              <div class="segment" style="margin:0;">
                <button type="button" class="segment-btn ${curFont === 'calm' ? 'active' : ''}" data-s-ff="calm">Hind Siliguri</button>
                <button type="button" class="segment-btn ${curFont === 'noto' ? 'active' : ''}" data-s-ff="noto">Noto Bangla</button>
                <button type="button" class="segment-btn ${curFont === 'system' ? 'active' : ''}" data-s-ff="system">System</button>
              </div>
            </div>
            <div class="v303-sec-pad" style="border-top:1px solid var(--v303-divider);">
              <div class="v303-opt-head"><div class="v303-opt-title">${L('লেখার সাইজ', 'Text Size')}</div></div>
              <div class="v30-seg-4" role="radiogroup">
                <button type="button" class="segment-btn ${curSize === 'sm' ? 'active' : ''}" data-s-fs="sm">${L('ছোট', 'Small')}</button>
                <button type="button" class="segment-btn ${curSize === 'md' ? 'active' : ''}" data-s-fs="md">${L('মাঝারি', 'Medium')}</button>
                <button type="button" class="segment-btn ${curSize === 'lg' ? 'active' : ''}" data-s-fs="lg">${L('বড়', 'Large')}</button>
                <button type="button" class="segment-btn ${curSize === 'xl' ? 'active' : ''}" data-s-fs="xl">${L('বৃহৎ', 'XL')}</button>
              </div>
            </div>
            <div class="v303-sec-pad" style="border-top:1px solid var(--v303-divider);">
              <div class="v303-opt-head">
                <div class="v303-opt-title">${L('কার্ড ডেনসিটি (স্পেসিং)', 'Card Density')}</div>
                <div class="v303-opt-sub">${L('এক স্ক্রিনে বেশি তালিকা দেখতে কম্প্যাক্ট বাছুন', 'Pick Compact to view more entries per screen')}</div>
              </div>
              <div class="segment" style="margin:0;">
                <button type="button" class="segment-btn ${curDensity === 'compact' ? 'active' : ''}" data-s-dn="compact">${L('কম্প্যাক্ট', 'Compact')}</button>
                <button type="button" class="segment-btn ${curDensity === 'comfortable' ? 'active' : ''}" data-s-dn="comfortable">${L('আরামদায়ক', 'Balanced')}</button>
                <button type="button" class="segment-btn ${curDensity === 'spacious' ? 'active' : ''}" data-s-dn="spacious">${L('প্রশস্ত', 'Spacious')}</button>
              </div>
            </div>
          </div>

          <div class="v361-sec-lbl">${L('লেআউট, হোম উইজেট ও পারফরম্যান্স', 'Layout, Widgets & Performance')}</div>
          <div class="v303-group">
            <button type="button" class="v303-row" id="v308-app-hw-btn">
              <span class="v303-row-ico v303-ico-violet">${makeSvg(EXTRA_SVG_PATHS.layoutGrid, '')}</span>
              <div class="v303-row-main">
                <span class="v303-row-title">${L('হোম উইজেট কাস্টমাইজ', 'Customize Home Widgets')}</span>
                <span class="v303-row-sub">${L('হোম স্ক্রিনের কার্ডগুলো চালু/বন্ধ ও সাজান', 'Show, hide & reorder Home cards')}</span>
              </div>
              <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
            </button>

            <div class="v303-row" style="cursor:default;">
              <div class="v303-row-main">
                <span class="v303-row-title">${L('ক্লিন হোম স্ক্রিন', 'Minimal Home View')}</span>
                <span class="v303-row-sub">${L('অতিরিক্ত কার্ড লুকিয়ে শান্ত লেজার ভিউ', 'Hide extra widgets for an ultra-calm ledger')}</span>
              </div>
              <label class="switch"><input type="checkbox" id="v303-sub-clean" ${st.cleanHomeMode ? 'checked' : ''} /><span class="slider"></span></label>
            </div>

            <div class="v303-row" style="cursor:default;">
              <div class="v303-row-main">
                <span class="v303-row-title">${L('কালার-ব্লাইন্ড সেফ মোড', 'Color-Blind Safe Mode')}</span>
                <span class="v303-row-sub">${L('আয়-ব্যয়ে উচ্চ কনট্রাস্ট নীল/কমলা রঙ', 'High-contrast blue/orange indicators')}</span>
              </div>
              <label class="switch"><input type="checkbox" id="v303-sub-cb" ${st.colorBlindSafe ? 'checked' : ''} /><span class="slider"></span></label>
            </div>

            <div class="v303-row" style="cursor:default;">
              <div class="v303-row-main">
                <span class="v303-row-title">${L('ব্যাটারি সেভার / রিডিউস মোশন', 'Battery Saver / Reduced Motion')}</span>
                <span class="v303-row-sub">${L('অ্যানিমেশন বন্ধ করে দ্রুত ও হালকা পারফরম্যান্স', 'Disables animations for 60fps speed & battery')}</span>
              </div>
              <label class="switch"><input type="checkbox" id="v363-sub-motion" ${curMotion ? 'checked' : ''} /><span class="slider"></span></label>
            </div>

            ${window.innerWidth >= 820 ? `
              <div class="v303-row" style="cursor:default;">
                <div class="v303-row-main">
                  <span class="v303-row-title">${L('ডেস্কটপ ওয়াইড লেআউট', 'Desktop Wide Layout')}</span>
                  <span class="v303-row-sub">${L('পিসির বড় স্ক্রিনে ২-কলাম প্রশস্ত ড্যাশবোর্ড', 'Expanded 2-column executive layout on PC')}</span>
                </div>
                <label class="switch"><input type="checkbox" id="v342-sub-wide" ${localStorage.getItem('ortholipi_v30_web_wide') === '1' ? 'checked' : ''} /><span class="slider"></span></label>
              </div>
            ` : ''}
          </div>

          <div class="v361-sec-lbl">${L('পোর্টেবল সেটিংস প্রিসেট (ডেটা অক্ষত থাকবে)', 'Portable Settings Preset (Data Safe)')}</div>
          <div class="v362-card">
            <div class="v363-preset-btns">
              <button type="button" class="btn btn-secondary btn-sm" id="v363-pset-exp">${makeSvg(EXTRA_SVG_PATHS.download, '')} ${L('প্রিসেট সেভ', 'Export')}</button>
              <label class="btn btn-secondary btn-sm" style="cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;">
                ${makeSvg(EXTRA_SVG_PATHS.upload, '')} ${L('ইমপোর্ট', 'Import')}
                <input type="file" id="v363-pset-imp" accept=".json,application/json" style="display:none;" />
              </label>
              <button type="button" class="btn btn-secondary btn-sm" id="v363-pset-rst" style="color:var(--expense);">${L('ডিফল্ট', 'Reset')}</button>
            </div>
          </div>
        </div>
      `;

      body.querySelectorAll('[data-s-tm]').forEach((b) => {
        b.onclick = async () => {
          U().haptic(9);
          await setDisplayThemeMode(b.getAttribute('data-s-tm'));
          openAppearanceSubpage();
        };
      });
      body.querySelectorAll('[data-s-ac]').forEach((b) => {
        b.onclick = async () => {
          U().haptic(9);
          const ac = b.getAttribute('data-s-ac');
          await S().saveSetting('accent', ac);
          document.documentElement.setAttribute('data-accent', ac);
          if (App.UI && typeof App.UI.applyTheme === 'function') App.UI.applyTheme();
          applyFintechDisplayState();
          openAppearanceSubpage();
        };
      });
      body.querySelectorAll('[data-s-tb]').forEach((b) => {
        b.onclick = async () => {
          U().haptic(8);
          await S().saveSetting('topbarFx', b.getAttribute('data-s-tb'));
          applyFintechDisplayState();
          updateContextTopBar();
          openAppearanceSubpage();
        };
      });
      body.querySelectorAll('[data-s-ff]').forEach((b) => {
        b.onclick = async () => {
          U().haptic(8);
          await S().saveSetting('fontFamily', b.getAttribute('data-s-ff'));
          applyFintechDisplayState();
          openAppearanceSubpage();
        };
      });
      body.querySelectorAll('[data-s-fs]').forEach((b) => {
        b.onclick = async () => {
          U().haptic(8);
          await setFontScale(b.getAttribute('data-s-fs'));
          openAppearanceSubpage();
        };
      });
      body.querySelectorAll('[data-s-dn]').forEach((b) => {
        b.onclick = async () => {
          U().haptic(8);
          await S().saveSetting('cardDensity', b.getAttribute('data-s-dn'));
          applyFintechDisplayState();
          openAppearanceSubpage();
        };
      });

      const appHwBtn = document.getElementById('v308-app-hw-btn');
      if (appHwBtn) appHwBtn.onclick = () => openHomeWidgetsCustomizerModal();

      document.getElementById('v303-sub-clean').onchange = async (e) => {
        await S().saveSetting('cleanHomeMode', e.target.checked);
        applyFintechDisplayState();
        U().toast(e.target.checked ? L('ক্লিন হোম স্ক্রিন চালু হয়েছে', 'Minimal Home View enabled') : L('সম্পূর্ণ হোম স্ক্রিন চালু হয়েছে', 'Full Home View restored'));
      };
      document.getElementById('v303-sub-cb').onchange = async (e) => {
        await S().saveSetting('colorBlindSafe', e.target.checked);
        applyFintechDisplayState();
        renderCalmHomeLedger();
        U().toast(e.target.checked ? L('কালার-ব্লাইন্ড সেফ মোড চালু', 'Color-Blind Safe Mode ON') : L('স্বাভাবিক রঙ চালু', 'Standard colors restored'));
      };
      document.getElementById('v363-sub-motion').onchange = async (e) => {
        await S().saveSetting('reducedMotion', e.target.checked);
        applyFintechDisplayState();
        updateContextTopBar();
        U().toast(e.target.checked ? L('ব্যাটারি সেভার ও রিডিউস মোশন চালু', 'Battery Saver / Reduced Motion ON') : L('স্বাভাবিক অ্যানিমেশন চালু', 'Standard motion restored'));
      };
      const wideEl = document.getElementById('v342-sub-wide');
      if (wideEl) {
        wideEl.onchange = (e) => {
          const on = Boolean(e.target.checked);
          try { localStorage.setItem('ortholipi_v30_web_wide', on ? '1' : '0'); } catch (_) {}
          document.body.classList.toggle('v30-web-wide', on && window.innerWidth >= 820);
          if (App.V35 && typeof App.V35.refreshSidebar === 'function') App.V35.refreshSidebar();
          U().toast(on ? L('ডেস্কটপ ওয়াইড ভিউ চালু হয়েছে', 'Desktop Wide Layout enabled') : L('সাধারণ মোবাইল ভিউ চালু হয়েছে', 'Compact view restored'));
        };
      }

      document.getElementById('v363-pset-exp').onclick = () => exportSettingsPresetJson();
      document.getElementById('v363-pset-imp').onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (f) importSettingsPresetJson(f);
      };
      document.getElementById('v363-pset-rst').onclick = () => resetAllSettingsToDefault();
    });
  }

  /* =========================================================
     v3.6.3 — LANGUAGE & REGIONAL FORMATTING STUDIO
     ========================================================= */
  function openLanguageSubpage() {
    openSettingsSubpage('language', L('ভাষা ও আঞ্চলিক ফরম্যাট', 'Language & Regional Studio'), (body) => {
      const st = (S() && S().settings) || {};
      const en = isEn();
      const useBnDig = Boolean(st.bnDigits && (st.bnDigitsManual === true || (!en && st.bnDigitsManual !== false)));
      const curSym = st.currencySymbol || '৳';
      const curFmt = st.numberFormat === 'intl' ? 'intl' : 'in';
      const curWeek = st.weekStartDay !== undefined ? Number(st.weekStartDay) : 6;
      const esc = (s) => U().escapeHtml(String(s || ''));

      const currencies = [
        ['৳', 'BDT', L('টাকা', 'Taka')],
        ['$', 'USD', L('ডলার', 'Dollar')],
        ['₹', 'INR', L('রুপি', 'Rupee')],
        ['€', 'EUR', L('ইউরো', 'Euro')],
        ['£', 'GBP', L('পাউন্ড', 'Pound')],
        ['﷼', 'SAR', L('রিয়াল', 'Riyal')]
      ];
      const weekNames = {
        6: L('শনিবার (Saturday)', 'Saturday'),
        0: L('রবিবার (Sunday)', 'Sunday'),
        1: L('সোমবার (Monday)', 'Monday')
      };

      const sampleAmt = fmtAmt(125450.5, false);
      const sampleDate = formatReadableDate(U().todayISO());

      body.innerHTML = `
        <div class="v363-studio-shell no-translate">
          <div class="v361-sec-lbl">${L('অ্যাপের ভাষা (Interface Language)', 'App Interface Language')}</div>
          <div class="v303-group">
            <button type="button" class="v303-row" id="v303-lang-bn">
              <span class="v303-row-ico v303-ico-emerald">${makeSvg(EXTRA_SVG_PATHS.globe, '')}</span>
              <div class="v303-row-main">
                <span class="v303-row-title">বাংলা (Bengali)</span>
                <span class="v303-row-sub v363-wrap-sub">অ্যাপের সব মেনু, রিপোর্ট ও হিসাব বাংলায় দেখুন</span>
              </div>
              <span class="v303-radio-dot ${!en ? 'on' : ''}"></span>
            </button>
            <button type="button" class="v303-row" id="v303-lang-en">
              <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.globe, '')}</span>
              <div class="v303-row-main">
                <span class="v303-row-title">English</span>
                <span class="v303-row-sub v363-wrap-sub">Display all menus, reports & labels in English</span>
              </div>
              <span class="v303-radio-dot ${en ? 'on' : ''}"></span>
            </button>
          </div>

          <div class="v361-sec-lbl">${L('সংখ্যা ও নাম্বার ফরম্যাট', 'Numeral Script & Grouping')}</div>
          <div class="v303-group">
            <div class="v303-sec-pad">
              <div class="v303-opt-head">
                <div class="v303-opt-title">${L('সংখ্যার ধরন (স্বাধীন নির্বাচন)', 'Numeral Script (Independent)')}</div>
                <div class="v303-opt-sub">${L('বাংলা ভাষাতেও চাইলে ইংরেজি সংখ্যা (0123) ব্যবহার করতে পারবেন', 'Choose Bengali or English digits independently of language')}</div>
              </div>
              <div class="segment" style="margin:0;">
                <button type="button" class="segment-btn ${!useBnDig ? 'active' : ''}" data-s-dig="en">0123 (${L('ইংরেজি', 'English')})</button>
                <button type="button" class="segment-btn ${useBnDig ? 'active' : ''}" data-s-dig="bn">০১২৩ (${L('বাংলা', 'Bengali')})</button>
              </div>
            </div>

            <div class="v303-sec-pad" style="border-top:1px solid var(--v303-divider);">
              <div class="v303-opt-head">
                <div class="v303-opt-title">${L('কমা গ্রুপিং স্টাইল', 'Number Grouping Format')}</div>
              </div>
              <div class="segment" style="margin:0;">
                <button type="button" class="segment-btn ${curFmt === 'in' ? 'active' : ''}" data-s-nf="in">1,25,000 (${L('লাখ/কোটি', 'South Asian')})</button>
                <button type="button" class="segment-btn ${curFmt === 'intl' ? 'active' : ''}" data-s-nf="intl">125,000 (${L('আন্তর্জাতিক', 'Intl')})</button>
              </div>
            </div>
          </div>

          <div class="v361-sec-lbl">${L('মুদ্রা নির্বাচন (Currency)', 'Currency Symbol')}</div>
          <div class="v362-card">
            <div class="v363-cur-grid">
              ${currencies.map(([sym, code, nm]) => `
                <button type="button" class="v363-cur-btn${curSym === sym ? ' active' : ''}" data-s-cur="${esc(sym)}">
                  <strong>${esc(sym)}</strong>
                  <span>${esc(code)} · ${esc(nm)}</span>
                </button>
              `).join('')}
            </div>
            <button type="button" class="btn btn-secondary btn-sm btn-block" id="v363-open-fx">${makeSvg(EXTRA_SVG_PATHS.coins, '')} ${L('লাইভ কারেন্সি কনভার্টার খুলুন ↗', 'Open Live Currency Converter ↗')}</button>
          </div>

          <div class="v361-sec-lbl">${L('সপ্তাহের প্রথম দিন', 'First Day of Week')}</div>
          <div class="v303-group">
            <div class="v303-sec-pad">
              <div class="segment" style="margin:0;">
                <button type="button" class="segment-btn ${curWeek === 6 ? 'active' : ''}" data-s-wk="6">${L('শনিবার', 'Sat')}</button>
                <button type="button" class="segment-btn ${curWeek === 0 ? 'active' : ''}" data-s-wk="0">${L('রবিবার', 'Sun')}</button>
                <button type="button" class="segment-btn ${curWeek === 1 ? 'active' : ''}" data-s-wk="1">${L('সোমবার', 'Mon')}</button>
              </div>
            </div>
          </div>

          <div class="v363-reg-preview">
            <div class="v363-rp-lbl">${L('লাইভ ফরম্যাট প্রিভিউ', 'LIVE FORMAT PREVIEW')}</div>
            <div class="v363-rp-grid">
              <div><span>${L('টাকার অঙ্ক', 'Amount')}</span><strong>${esc(sampleAmt)}</strong></div>
              <div><span>${L('আজকের তারিখ', 'Date')}</span><strong>${esc(sampleDate)}</strong></div>
              <div><span>${L('সপ্তাহ শুরু', 'Week Starts')}</span><strong>${esc(weekNames[curWeek] || weekNames[6])}</strong></div>
            </div>
          </div>
        </div>
      `;

      const pickLang = async (lang) => {
        U().haptic(10);
        if (App.I18n && typeof App.I18n.setLang === 'function') {
          await App.I18n.setLang(lang);
        } else if (S() && typeof S().saveSetting === 'function') {
          await S().saveSetting('appLang', lang);
          if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
        }
        syncBottomNavLanguage();
        updateContextTopBar('more');
        renderCalmHomeLedger();
        renderCalmSettingsHubOnly();
        openLanguageSubpage();
      };
      document.getElementById('v303-lang-bn').onclick = () => pickLang('bn');
      document.getElementById('v303-lang-en').onclick = () => pickLang('en');

      body.querySelectorAll('[data-s-dig]').forEach((b) => {
        b.onclick = async () => {
          U().haptic(8);
          const isBnD = b.getAttribute('data-s-dig') === 'bn';
          await S().saveSetting('bnDigits', isBnD);
          await S().saveSetting('bnDigitsManual', isBnD);
          if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
          renderCalmHomeLedger();
          openLanguageSubpage();
        };
      });
      body.querySelectorAll('[data-s-nf]').forEach((b) => {
        b.onclick = async () => {
          U().haptic(8);
          await S().saveSetting('numberFormat', b.getAttribute('data-s-nf'));
          if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
          renderCalmHomeLedger();
          openLanguageSubpage();
        };
      });
      body.querySelectorAll('[data-s-cur]').forEach((b) => {
        b.onclick = async () => {
          U().haptic(9);
          const sym = b.getAttribute('data-s-cur');
          await S().saveSetting('currencySymbol', sym);
          if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
          renderCalmHomeLedger();
          renderCalmSettingsHubOnly();
          openLanguageSubpage();
          U().toast(L(`মুদ্রা পরিবর্তন হয়েছে: ${sym}`, `Currency set to ${sym}`));
        };
      });
      body.querySelectorAll('[data-s-wk]').forEach((b) => {
        b.onclick = async () => {
          U().haptic(7);
          await S().saveSetting('weekStartDay', Number(b.getAttribute('data-s-wk')));
          openLanguageSubpage();
        };
      });
      const fxBtn = document.getElementById('v363-open-fx');
      if (fxBtn) fxBtn.onclick = () => { if (App.V35 && App.V35.openCurrency) App.V35.openCurrency(); };
    });
  }

  /* --- Legacy Card Categorizer (Zero-Breakage Portal Pattern) --- */
  function classifyLegacyCard(el) {
    const txt = (el.textContent || '').toLowerCase();
    const html = (el.innerHTML || '').toLowerCase();

    if (el.id === 'v29-pref-card') return 'account';
    if (el.id === 'v29-storage-card') return 'health';

    /* Skip duplicate Rating/Support card, legacy Appearance/Language card & legacy app-info banners */
    if (el.id === 'v28-support-hub-card'
      || txt.includes('অ্যাপিয়ারেন্স ও ডিসপ্লে')
      || (txt.includes('অ্যাপের ভাষা') && txt.includes('থিম ও বাটন রঙ'))
      || (txt.includes('appearance & display') && txt.includes('app language'))
      || ((txt.includes('offline personal finance manager') || txt.includes('মোট সংরক্ষিত লেনদেন') || txt.includes('total saved transactions'))
        && !el.querySelector('input, select'))) {
      return 'skip';
    }
    /* Hide obsolete legacy 54-scene topbar row inside Account Settings (replaced by auto Light/Dark effect in Appearance) */
    if (el.querySelectorAll) {
      el.querySelectorAll('.setting-row').forEach((r) => {
        const rt = (r.textContent || '').toLowerCase();
        if (rt.includes('টপ বার ডাইনামিক') || rt.includes('dynamic top-bar') || rt.includes('54টি 3d')
          || rt.includes('বাংলা সংখ্যা') || rt.includes('bangla numerals')
          || rt.includes('হালকা ভাইব্রেশন') || rt.includes('haptic')
          || rt.includes('মাস শুরুর তারিখ') || rt.includes('month start')
          || rt.includes('সক্রিয় হিসাব খাতা') || rt.includes('active ledger')) {
          r.style.display = 'none';
        }
      });
    }

    /* Hide legacy Appearance-only rows (already handled natively in Appearance & Font Subpage) */
    if ((el.querySelector && el.querySelector('#settings-dark-toggle'))
      || (txt.includes('text size') && txt.includes('bangla numerals'))
      || (txt.includes('লেখার সাইজ') && txt.includes('বাংলা সংখ্যা'))) {
      el.querySelectorAll('.setting-row').forEach((row) => {
        const rid = row.id || '';
        const rtxt = (row.textContent || '').toLowerCase();
        const rhtml = (row.innerHTML || '').toLowerCase();
        const isNativeDisplayRow = rid === 'v30-theme-mode-row'
          || rid === 'v30-clean-home-row'
          || rid === 'v30-cb-safe-row'
          || row.querySelector('#settings-dark-toggle')
          || rhtml.includes('setfontsize')
          || rhtml.includes('data-fs')
          || rhtml.includes('setaccent')
          || rtxt.includes('text size') || rtxt.includes('লেখার সাইজ')
          || rtxt.includes('অ্যাকসেন্ট') || rtxt.includes('accent');
        if (isNativeDisplayRow) row.style.display = 'none';
      });
      const visibleRows = Array.from(el.querySelectorAll('.setting-row')).filter((r) => r.style.display !== 'none');
      if (!visibleRows.length) return 'skip';
      return 'account';
    }

    if (false && el.querySelector && el.querySelector('#settings-dark-toggle')) {
      el.querySelectorAll('.setting-row').forEach((row) => {
        const rid = row.id || '';
        const rtxt = (row.textContent || '').toLowerCase();
        const rhtml = (row.innerHTML || '').toLowerCase();
        const isNativeDisplayRow = rid === 'v30-theme-mode-row'
          || rid === 'v30-clean-home-row'
          || rid === 'v30-cb-safe-row'
          || row.querySelector('#settings-dark-toggle')
          || rhtml.includes('setfontsize')
          || rhtml.includes('setaccent')
          || rtxt.includes('অ্যাকসেন্ট') || rtxt.includes('accent');
        if (isNativeDisplayRow) row.style.display = 'none';
      });
      const visibleRows = Array.from(el.querySelectorAll('.setting-row')).filter((r) => r.style.display !== 'none');
      if (!visibleRows.length) return 'skip';
      return 'account';
    }

    if (txt.includes('health') || txt.includes('হেলথ') || txt.includes('diagnostic') || txt.includes('রিপেয়ার') || txt.includes('crash')) {
      return 'health';
    }
    if (txt.includes('reminder') || txt.includes('রিমাইন্ডার') || txt.includes('privacy policy') || txt.includes('গোপনীয়তা নীতি') || txt.includes('ডেভেলপার') || txt.includes('about developer')) {
      return 'reminders';
    }
    if (txt.includes('security') || txt.includes('সিকিউরিটি') || txt.includes('নিরাপত্তা') || txt.includes('পিন') || txt.includes('pin lock') || txt.includes('biometric') || txt.includes('ফিঙ্গারপ্রিন্ট')) {
      return 'security';
    }
    if (txt.includes('cloud') || txt.includes('ক্লাউড') || txt.includes('drive') || txt.includes('ড্রাইভ') || txt.includes('backup') || txt.includes('ব্যাকআপ') || txt.includes('restore') || txt.includes('রিস্টোর') || txt.includes('sync') || txt.includes('সিঙ্ক')) {
      return 'cloud';
    }
    return 'account';
  }

  function triggerLegacyAction(keywords) {
    const host = document.getElementById('v30-settings-legacy-host');
    if (!host) return false;
    const candidates = Array.from(host.querySelectorAll('.setting-row, button, [onclick]'));
    for (const el of candidates) {
      const t = (el.textContent || '').toLowerCase();
      if (keywords.some((k) => t.includes(k))) {
        const clickable = el.matches('button, [onclick]') ? el : (el.querySelector('button, [onclick]') || el);
        if (clickable && typeof clickable.click === 'function') {
          clickable.click();
          return true;
        }
      }
    }
    return false;
  }

  /* --- Dedicated Login & Security Subpage (Working Fingerprint On/Off + PIN + Privacy Vault) --- */
  /* =========================================================
     v3.6.4 — WORLD-CLASS SETTINGS STEP 4:
     SECURITY CHECKUP (0-100%), PRIVACY SHIELD, AUTO-LOCK,
     6 ONE-TIME RECOVERY CODES & AUDIT TIMELINE
     ========================================================= */
  const SEC_AUDIT_KEY = 'ortholipi_v364_sec_audit_v1';

  function getSecAuditLog() {
    try {
      const arr = JSON.parse(localStorage.getItem(SEC_AUDIT_KEY) || '[]');
      return Array.isArray(arr) ? arr.slice(0, 30) : [];
    } catch (_) { return []; }
  }

  function recordSecAudit(type, detail) {
    try {
      const list = getSecAuditLog();
      const isMob = /android|iphone|ipad|mobile/i.test(navigator.userAgent || '');
      list.unshift({
        at: Date.now(),
        type: String(type || 'info'),
        detail: String(detail || '').slice(0, 120),
        dev: isMob ? L('মোবাইল', 'Mobile') : L('পিসি/ওয়েব', 'PC/Web')
      });
      localStorage.setItem(SEC_AUDIT_KEY, JSON.stringify(list.slice(0, 30)));
    } catch (_) {}
  }
  window.__recordSecAudit = recordSecAudit;

  function computeRealSecurityScore() {
    const st = (S() && S().settings) || {};
    const signedIn = Boolean(App.CloudAuth && typeof App.CloudAuth.isSignedIn === 'function' && App.CloudAuth.isSignedIn());
    const pinOn = Boolean(st.pinEnabled);
    const bioOn = Boolean(st.biometricEnabled);
    const hasQ = Boolean(st.pinRecoveryQuestion && st.pinRecoveryAnswer);
    const unusedCodes = Array.isArray(st.recoveryCodes) ? st.recoveryCodes.filter((c) => c && !c.used).length : 0;
    const hasRecovery = hasQ || unusedCodes > 0;
    const shieldOrLock = Boolean(st.privacyShield) || (pinOn && Number(st.autoLockMinutes ?? 5) >= 0);

    const score = (pinOn ? 25 : 0)
      + (bioOn ? 20 : 0)
      + (signedIn ? 20 : 0)
      + (hasRecovery ? 20 : 0)
      + (shieldOrLock ? 15 : 0);

    return { score: Math.min(100, score), pinOn, bioOn, signedIn, hasQ, unusedCodes, hasRecovery, shieldOrLock };
  }

  function generate6RecoveryCodes() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const randByte = () => {
      if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
        const b = new Uint8Array(1);
        window.crypto.getRandomValues(b);
        return b[0];
      }
      return Math.floor(Math.random() * 256);
    };
    const seg = () => Array.from({ length: 4 }, () => chars[randByte() % chars.length]).join('');
    const seen = new Set();
    const out = [];
    while (out.length < 6) {
      const code = `OL-${seg()}-${seg()}`;
      if (!seen.has(code)) {
        seen.add(code);
        out.push({ code, used: false, usedAt: 0 });
      }
    }
    return out;
  }

  function openRecoveryCodesModal() {
    const st = (S() && S().settings) || {};
    const esc = (s) => U().escapeHtml(String(s || ''));
    const codes = Array.isArray(st.recoveryCodes) ? st.recoveryCodes : [];
    const unused = codes.filter((c) => c && !c.used).length;

    U().openModal(
      L('ইমার্জেন্সি রিকভারি কোড (৬টি)', 'Emergency Recovery Codes (6)'),
      `
        <div class="v364-rc-wrap no-translate">
          <div class="v362-muted" style="line-height:1.45;">
            ${L('কখনো ৪ সংখ্যার পিন ও গোপন প্রশ্ন দুটোই ভুলে গেলে নিচের যেকোনো একটি ওয়ান-টাইম কোড দিয়ে ডেটা না হারিয়েই অ্যাপ আনলক করতে পারবেন। প্রতিটি কোড একবার ব্যবহারযোগ্য।', 'If you ever forget both your PIN and secret question, use any unused code below on the Lock Screen to unlock safely without losing data.')}
          </div>

          ${codes.length ? `
            <div class="v364-rc-status">
              <span>${L('অবশিষ্ট কোড:', 'Remaining:')} <strong>${unused} / ${codes.length}</strong></span>
              <button type="button" class="v362-link-btn" id="v364-rc-regen">${L('নতুন ৬টি তৈরি', 'Regenerate 6')}</button>
            </div>
            <div class="v364-rc-grid">
              ${codes.map((c) => `
                <div class="v364-rc-item${c.used ? ' is-used' : ''}">
                  <code>${esc(c.code)}</code>
                  <span>${c.used ? L('ব্যবহৃত', 'Used') : '✓'}</span>
                </div>
              `).join('')}
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button type="button" class="btn btn-primary btn-sm" id="v364-rc-copy">${makeSvg(EXTRA_SVG_PATHS.copy, '')} ${L('সব কপি করুন', 'Copy All')}</button>
              <button type="button" class="btn btn-secondary btn-sm" id="v364-rc-dl">${makeSvg(EXTRA_SVG_PATHS.download, '')} ${L('.txt সেভ', 'Save .txt')}</button>
            </div>
          ` : `
            <div class="v364-rc-empty">
              <p>${L('এখনো কোনো ইমার্জেন্সি রিকভারি কোড তৈরি করা হয়নি।', 'No emergency recovery codes generated yet.')}</p>
              <button type="button" class="btn btn-primary btn-block" id="v364-rc-gen">${makeSvg(EXTRA_SVG_PATHS.keyLock, '')} ${L('৬টি রিকভারি কোড তৈরি করুন', 'Generate 6 Recovery Codes')}</button>
            </div>
          `}
        </div>
      `
    );

    const doGen = async () => {
      const fresh = generate6RecoveryCodes();
      await S().saveSetting('recoveryCodes', fresh);
      recordSecAudit('rec_gen', L('৬টি ওয়ান-টাইম রিকভারি কোড তৈরি', 'Generated 6 one-time recovery codes'));
      U().haptic(12);
      U().toast(L('৬টি নতুন রিকভারি কোড তৈরি হয়েছে — নিরাপদে সংরক্ষণ করুন', '6 recovery codes generated — store safely'));
      renderCalmSettingsHubOnly();
      if (activeSubpageId === 'security_pro') openSecuritySubpage();
      openRecoveryCodesModal();
    };
    const bGen = document.getElementById('v364-rc-gen');
    const bRegen = document.getElementById('v364-rc-regen');
    if (bGen) bGen.onclick = doGen;
    if (bRegen) bRegen.onclick = async () => {
      const ok = await U().confirm(L('নতুন কোড তৈরি করবেন?', 'Regenerate Codes?'), L('আগের সব অব্যবহৃত কোড বাতিল হয়ে ৬টি নতুন কোড তৈরি হবে।', 'Old unused codes will be invalidated and replaced with 6 fresh codes.'));
      if (ok) await doGen();
    };
    const plainTxt = () => [
      '=== ORTHO LIPI EMERGENCY RECOVERY CODES ===',
      `Generated: ${U().todayISO()}`,
      'Keep these safe. Each code works once on the PIN Recovery screen:',
      '',
      ...codes.map((c, i) => `${i + 1}. ${c.code}${c.used ? ' [USED]' : ''}`)
    ].join('\n');
    const bCopy = document.getElementById('v364-rc-copy');
    if (bCopy) bCopy.onclick = () => copyTextSafe(plainTxt(), L('রিকভারি কোড', 'Recovery Codes'));
    const bDl = document.getElementById('v364-rc-dl');
    if (bDl) bDl.onclick = () => {
      U().downloadFile(`OrthoLipi_Recovery_Codes_${U().todayISO()}.txt`, plainTxt(), 'text/plain;charset=utf-8;');
      U().toast(L('রিকভারি কোড .txt ডাউনলোড হয়েছে', 'Recovery codes saved as .txt'));
    };
  }

  /* Runtime Background Privacy Shield & Real Auto-Lock Guard */
  let secRuntimeInstalled = false;
  let lastHiddenAt = 0;
  function installSecurityRuntimeGuards() {
    if (secRuntimeInstalled) return;
    secRuntimeInstalled = true;

    const ensureShieldEl = () => {
      let sh = document.getElementById('v364-privacy-shield');
      if (!sh) {
        sh = document.createElement('div');
        sh.id = 'v364-privacy-shield';
        sh.className = 'v364-privacy-shield hidden no-translate';
        sh.setAttribute('aria-hidden', 'true');
        sh.innerHTML = `
          <div class="v364-ps-card">
            <span class="v364-ps-mark">৳</span>
            <strong>Ortho Lipi</strong>
            <small>${L('প্রাইভেসি শিল্ড সক্রিয়', 'Privacy Shield Active')}</small>
          </div>
        `;
        document.body.appendChild(sh);
      }
      return sh;
    };

    document.addEventListener('visibilitychange', () => {
      const st = (S() && S().settings) || {};
      if (document.hidden) {
        lastHiddenAt = Date.now();
        if (st.privacyShield) {
          const sh = ensureShieldEl();
          sh.classList.remove('hidden');
        }
      } else {
        const sh = document.getElementById('v364-privacy-shield');
        if (sh) sh.classList.add('hidden');

        if (st.pinEnabled && lastHiddenAt > 0) {
          const autoMin = st.autoLockMinutes !== undefined ? Number(st.autoLockMinutes) : 5;
          const elapsed = Date.now() - lastHiddenAt;
          const pinOv = document.getElementById('pin-lock-screen');
          const alreadyLocked = Boolean(pinOv && !pinOv.classList.contains('hidden'));
          if (autoMin >= 0 && !alreadyLocked && elapsed >= autoMin * 60000) {
            recordSecAudit('autolock', autoMin === 0 ? L('তাৎক্ষণিক অটো-লক', 'Immediate auto-lock') : L(`${autoMin} মিনিট পর অটো-লক`, `Auto-locked after ${autoMin}m`));
            if (App.UI && typeof App.UI.initPinLock === 'function') App.UI.initPinLock();
          }
        }
        lastHiddenAt = 0;
      }
    });
  }

  function openSecuritySubpage() {
    openSettingsSubpage('security_pro', L('সিকিউরিটি চেকআপ ও ভল্ট', 'Security Checkup & Vault'), (body) => {
      const st = (S() && S().settings) || {};
      const sc = computeRealSecurityScore();
      const privOn = Boolean(st.privacyMode);
      const shieldOn = Boolean(st.privacyShield);
      const autoMin = st.autoLockMinutes !== undefined ? Number(st.autoLockMinutes) : 5;
      const hasNativeBio = Boolean(window.OrthoBiometric && (typeof window.OrthoBiometric.isAvailable !== 'function' || window.OrthoBiometric.isAvailable()));
      const auditLog = getSecAuditLog();
      const esc = (s) => U().escapeHtml(String(s || ''));

      const circ = 2 * Math.PI * 26;
      const dashOff = circ - (sc.score / 100) * circ;
      const grade = sc.score >= 80
        ? { lbl: L('শক্তিশালী সুরক্ষা', 'Strong Protection'), cls: 'is-ok', col: '#10b981' }
        : (sc.score >= 50 ? { lbl: L('মাঝারি সুরক্ষা', 'Moderate'), cls: 'is-warn', col: '#f59e0b' } : { lbl: L('ঝুঁকিপূর্ণ', 'Needs Attention'), cls: 'is-danger', col: '#ef4444' });

      const fmtAuditT = (ts) => {
        try {
          const d = new Date(ts);
          return d.toLocaleString(isEn() ? 'en-GB' : 'bn-BD', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
        } catch (_) { return ''; }
      };

      const checkItems = [
        { ok: sc.pinOn, lbl: L('৪-সংখ্যার অ্যাপ পিন লক', '4-Digit App PIN Lock'), act: 'pin' },
        { ok: sc.bioOn, lbl: L('ফিঙ্গারপ্রিন্ট / বায়োমেট্রিক', 'Fingerprint / Biometric'), act: 'bio' },
        { ok: sc.hasRecovery, lbl: L('গোপন প্রশ্ন / ৬টি রিকভারি কোড', 'Recovery Question / 6 Codes'), act: 'codes' },
        { ok: sc.signedIn, lbl: L('ক্লাউড অ্যাকাউন্ট ব্যাকআপ', 'Cloud Account Linked'), act: 'cloud' },
        { ok: sc.shieldOrLock, lbl: L('অটো-লক বা প্রাইভেসি শিল্ড', 'Auto-Lock or Privacy Shield'), act: 'shield' }
      ];

      body.innerHTML = `
        <div class="v363-studio-shell no-translate">
          <!-- 1. Google-Style Interactive Security Checkup Ring Card -->
          <div class="v364-sec-hero">
            <div class="v364-sh-row">
              <div class="v358-gauge-wrap">
                <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
                  <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="6"/>
                  <circle cx="32" cy="32" r="26" fill="none" stroke="${grade.col}" stroke-width="6"
                    stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 32 32)"/>
                </svg>
                <div class="v358-gauge-num" style="color:#ffffff;">${sc.score}%</div>
              </div>
              <div class="v364-sh-copy">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <strong>${L('সিকিউরিটি চেকআপ', 'Security Checkup')}</strong>
                  <span class="v362-sh-pill ${grade.cls}">${esc(grade.lbl)}</span>
                </div>
                <small>${L('আপনার আর্থিক হিসাব শতভাগ নিরাপদ রাখতে নিচের সুরক্ষা ধাপগুলো চালু রাখুন।', 'Keep all layers active for bank-grade protection of your finances.')}</small>
              </div>
            </div>
            <div class="v364-chk-list">
              ${checkItems.map((ci) => `
                <div class="v364-chk-row">
                  <span class="v364-chk-dot ${ci.ok ? 'is-ok' : 'is-no'}">${ci.ok ? '✓' : '!'}</span>
                  <span class="v364-chk-lbl">${esc(ci.lbl)}</span>
                  ${ci.ok
                    ? `<span class="v364-chk-ok">${L('চালু', 'Active')}</span>`
                    : `<button type="button" class="v364-chk-fix" data-sec-fix="${ci.act}">${L('সেট করুন', 'Set up')}</button>`}
                </div>
              `).join('')}
            </div>
          </div>

          <!-- 2. App Lock, Biometric & Real Auto-Lock Timer -->
          <div class="v361-sec-lbl">${L('অ্যাপ লক, বায়োমেট্রিক ও অটো-লক', 'App Lock, Biometric & Auto-Lock')}</div>
          <div class="v303-group">
            <button type="button" class="v303-row" id="v308-sec-pin">
              <span class="v303-row-ico v303-ico-emerald">${makeSvg(EXTRA_SVG_PATHS.keyLock, '')}</span>
              <div class="v303-row-main">
                <div class="v303-row-line">
                  <span class="v303-row-title">${L('সিকিউরিটি পিন লক ও রিকভারি', 'Security PIN Lock & Question')}</span>
                  <span class="v303-badge-soft ${sc.pinOn ? 'v303-badge-ok' : ''}">${sc.pinOn ? L('চালু', 'On') : L('বন্ধ', 'Off')}</span>
                </div>
                <span class="v303-row-sub v363-wrap-sub">${sc.pinOn ? L('৪ সংখ্যার পিন চালু আছে — পরিবর্তন বা বন্ধ করুন', '4-digit PIN active — tap to change or disable') : L('অ্যাপ সুরক্ষিত রাখতে ৪ সংখ্যার পিন সেট করুন', 'Set a 4-digit PIN to lock your ledger')}</span>
              </div>
              <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
            </button>

            <div class="v303-row" style="cursor:default;">
              <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.fingerprint, '')}</span>
              <div class="v303-row-main">
                <span class="v303-row-title">${L('ফিঙ্গারপ্রিন্ট আনলক', 'Fingerprint Unlock')}</span>
                <span class="v303-row-sub v363-wrap-sub">${hasNativeBio
                  ? (sc.pinOn ? L('ফোনের ফিঙ্গারপ্রিন্ট দিয়ে দ্রুত আনলক হবে', 'Unlock instantly with your fingerprint sensor') : L('আগে পিন লক চালু করুন, তারপর ফিঙ্গারপ্রিন্ট চালু হবে', 'Enable PIN lock first to activate fingerprint'))
                  : L('অ্যান্ড্রয়েড সেটিংসে ফিঙ্গারপ্রিন্ট চালু রাখুন', 'Ensure fingerprint lock is enrolled in Android Settings')}</span>
              </div>
              <label class="switch"><input type="checkbox" id="v308-sec-bio-toggle" ${sc.bioOn ? 'checked' : ''} /><span class="slider"></span></label>
            </div>

            <div class="v303-sec-pad" style="border-top:1px solid var(--v303-divider);">
              <div class="v303-opt-head">
                <div class="v303-opt-title">${L('অটো-লক টাইমার (ব্যাকগ্রাউন্ডে গেলে)', 'Auto-Lock Timer (When Minimized)')}</div>
                <div class="v303-opt-sub">${L('অ্যাপ ব্যাকগ্রাউন্ডে কতক্ষণ থাকলে ফিরে এলে আবার পিন চাইবে', 'Automatically re-lock with PIN after leaving the app')}</div>
              </div>
              <div class="v364-al-bar" role="radiogroup">
                ${[
                  [0, L('সাথে সাথে', 'Now')],
                  [1, L('১ মি', '1m')],
                  [5, L('৫ মি', '5m')],
                  [15, L('১৫ মি', '15m')],
                  [-1, L('বন্ধ', 'Off')]
                ].map(([mVal, mLbl]) => `
                  <button type="button" class="v364-al-btn${autoMin === mVal ? ' active' : ''}" data-al-min="${mVal}">${esc(mLbl)}</button>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- 3. Privacy Shield, 6 Recovery Codes & Decoy PIN -->
          <div class="v361-sec-lbl">${L('প্রাইভেসি শিল্ড, রিকভারি কোড ও ডিকয় পিন', 'Privacy Shield, Recovery Codes & Decoy PIN')}</div>
          <div class="v303-group">
            <div class="v303-row" style="cursor:default;">
              <span class="v303-row-ico v303-ico-teal">${makeSvg(EXTRA_SVG_PATHS.shieldCheck, '')}</span>
              <div class="v303-row-main">
                <span class="v303-row-title">${L('ব্যাকগ্রাউন্ড প্রাইভেসি শিল্ড', 'Background Privacy Shield')}</span>
                <span class="v303-row-sub v363-wrap-sub">${L('অ্যাপ সুইচ বা মিনিমাইজ করলেই স্ক্রিন ঢেকে ব্যালেন্স লুকাবে', 'Shields balances automatically when switching apps/tabs')}</span>
              </div>
              <label class="switch"><input type="checkbox" id="v364-sec-shield" ${shieldOn ? 'checked' : ''} /><span class="slider"></span></label>
            </div>

            <div class="v303-row" style="cursor:default;">
              <span class="v303-row-ico v303-ico-violet">${makeSvg(EXTRA_SVG_PATHS.eyeOff, '')}</span>
              <div class="v303-row-main">
                <span class="v303-row-title">${L('ব্যালেন্স প্রাইভেসি মোড (••••)', 'Balance Privacy Mask (••••)')}</span>
                <span class="v303-row-sub v363-wrap-sub">${L('হোম ও হিসাব স্ক্রিনে টাকার অঙ্ক ঢেকে রাখুন', 'Mask all currency figures across Home & Records')}</span>
              </div>
              <label class="switch"><input type="checkbox" id="v308-sec-priv-toggle" ${privOn ? 'checked' : ''} /><span class="slider"></span></label>
            </div>

            <button type="button" class="v303-row" id="v364-sec-codes">
              <span class="v303-row-ico v303-ico-amber">${makeSvg(EXTRA_SVG_PATHS.keyLock, '')}</span>
              <div class="v303-row-main">
                <div class="v303-row-line">
                  <span class="v303-row-title">${L('ইমার্জেন্সি রিকভারি কোড (৬টি)', 'One-Time Recovery Codes (6)')}</span>
                  <span class="v303-badge-soft ${sc.unusedCodes > 0 ? 'v303-badge-ok' : ''}">${sc.unusedCodes > 0 ? `${sc.unusedCodes}/6` : L('সেট নেই', 'None')}</span>
                </div>
                <span class="v303-row-sub v363-wrap-sub">${L('পিন ভুলে গেলেও ডেটা না হারিয়ে আনলকের ওয়ান-টাইম কোড', 'GitHub/Google-style one-time unlock codes')}</span>
              </div>
              <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
            </button>

            <button type="button" class="v303-row" id="v364-sec-decoy">
              <span class="v303-row-ico v303-ico-rose">${makeSvg(EXTRA_SVG_PATHS.lockOpen, '')}</span>
              <div class="v303-row-main">
                <span class="v303-row-title">${L('ডিকয় / গেস্ট পিন (নকল খাতা)', 'Decoy / Guest PIN Vault')}</span>
                <span class="v303-row-sub v363-wrap-sub">${L('জরুরি মুহূর্তে আলাদা পিনে খালি বা গেস্ট খাতা খুলবে', 'Open a decoy ledger with a separate secret PIN')}</span>
              </div>
              <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
            </button>

            <button type="button" class="v303-row" id="v364-sec-devices">
              <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.phone, '')}</span>
              <div class="v303-row-main">
                <span class="v303-row-title">${L('লগইন করা ডিভাইসসমূহ', "Where You're Logged In")}</span>
                <span class="v303-row-sub v363-wrap-sub">${L('ফোন ও পিসির অ্যাক্টিভ সেশন দেখুন বা রিমুভ করুন', 'Review active sessions & sign out other devices')}</span>
              </div>
              <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
            </button>

            <button type="button" class="v303-row" id="v308-sec-vault">
              <span class="v303-row-ico v303-ico-teal">${makeSvg(EXTRA_SVG_PATHS.shieldCheck, '')}</span>
              <div class="v303-row-main">
                <span class="v303-row-title">${L('অ্যাডভান্সড প্রাইভেসি ভল্ট', 'Advanced Privacy Vault')}</span>
                <span class="v303-row-sub v363-wrap-sub">${L('অতিরিক্ত সিকিউরিটি ও লক অপশনসমূহ', 'Additional lock & privacy vault controls')}</span>
              </div>
              <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
            </button>
          </div>

          <!-- 4. Security Audit Timeline -->
          <div class="v361-sec-lbl">${L('সাম্প্রতিক সিকিউরিটি অডিট টাইমলাইন', 'Recent Security Activity')}</div>
          <div class="v362-card">
            <div class="v362-card-head">
              <strong>${L(`সর্বশেষ ইভেন্ট (${auditLog.length}টি)`, `Security Events (${auditLog.length})`)}</strong>
              ${auditLog.length ? `<button type="button" class="v362-link-btn" id="v364-audit-clr">${L('লগ মুছুন', 'Clear')}</button>` : ''}
            </div>
            ${auditLog.length ? `
              <div class="v362-mini-logs">
                ${auditLog.slice(0, 6).map((ev) => `
                  <div class="v362-ml-row">
                    <i class="v362-dot ${ev.type === 'pin_fail' ? 'is-err' : 'is-ok'}"></i>
                    <span class="v362-ml-txt">${esc(ev.detail)} <small>(${esc(ev.dev)})</small></span>
                    <small>${esc(fmtAuditT(ev.at))}</small>
                  </div>
                `).join('')}
              </div>
            ` : `<div class="v362-muted">${L('এখনো কোনো নিরাপত্তা ইভেন্ট রেকর্ড হয়নি — পিন, ফিঙ্গারপ্রিন্ট বা রিকভারি কোড সেট করলেই এখানে দেখাবে।', 'No security events yet — changes to PIN, biometrics & recovery codes are logged here.')}</div>`}
          </div>
        </div>
      `;

      /* Quick Fix Buttons in Checkup Card */
      body.querySelectorAll('[data-sec-fix]').forEach((b) => {
        b.onclick = () => {
          const act = b.getAttribute('data-sec-fix');
          if (act === 'pin') document.getElementById('v308-sec-pin')?.click();
          else if (act === 'bio') document.getElementById('v308-sec-bio-toggle')?.click();
          else if (act === 'codes') openRecoveryCodesModal();
          else if (act === 'cloud') { if (App.CloudAuth && App.CloudAuth.openAuthModal) App.CloudAuth.openAuthModal('signin'); }
          else if (act === 'shield') document.getElementById('v364-sec-shield')?.click();
        };
      });

      document.getElementById('v308-sec-pin').onclick = () => {
        if (App.Tools && typeof App.Tools.openPinSettingsModal === 'function') App.Tools.openPinSettingsModal();
        else triggerLegacyAction(['পিন লক', 'pin lock']);
      };

      const bioToggle = document.getElementById('v308-sec-bio-toggle');
      if (bioToggle) {
        bioToggle.onchange = async (e) => {
          const wantOn = e.target.checked;
          U().haptic(10);
          if (!wantOn) {
            await S().saveSetting('biometricEnabled', false);
            recordSecAudit('bio_off', L('ফিঙ্গারপ্রিন্ট আনলক বন্ধ', 'Fingerprint unlock disabled'));
            U().toast(L('ফিঙ্গারপ্রিন্ট আনলক বন্ধ করা হয়েছে', 'Fingerprint unlock turned off'));
            renderCalmSettingsHubOnly();
            openSecuritySubpage();
            return;
          }
          if (!S().settings.pinEnabled) {
            e.target.checked = false;
            U().toast(L('ফিঙ্গারপ্রিন্ট চালু করতে আগে ৪ সংখ্যার পিন লক চালু করুন', 'Please enable 4-digit PIN lock first'));
            return;
          }
          if (App.NativeAndroid && typeof App.NativeAndroid.verifyNativeFingerprint === 'function') {
            const res = await App.NativeAndroid.verifyNativeFingerprint(
              L('ফিঙ্গারপ্রিন্ট চালু করুন', 'Enable Fingerprint Unlock'),
              L('নিশ্চিত করতে আপনার ফোনের ফিঙ্গারপ্রিন্ট দিন', 'Touch the fingerprint sensor to confirm')
            );
            if (!res || !res.ok) {
              e.target.checked = false;
              U().toast(res && res.unavailable ? L('এই ফোনে ফিঙ্গারপ্রিন্ট সেট করা নেই', 'No fingerprint enrolled on this device') : L('ফিঙ্গারপ্রিন্ট যাচাই বাতিল হয়েছে', 'Fingerprint verification canceled'));
              return;
            }
          }
          await S().saveSetting('biometricEnabled', true);
          recordSecAudit('bio_on', L('ফিঙ্গারপ্রিন্ট আনলক চালু', 'Fingerprint unlock enabled'));
          U().toast(L('ফিঙ্গারপ্রিন্ট আনলক চালু হয়েছে', 'Fingerprint unlock enabled'));
          renderCalmSettingsHubOnly();
          openSecuritySubpage();
        };
      }

      body.querySelectorAll('[data-al-min]').forEach((b) => {
        b.onclick = async () => {
          U().haptic(8);
          const m = Number(b.getAttribute('data-al-min'));
          await S().saveSetting('autoLockMinutes', m);
          recordSecAudit('autolock', m < 0 ? L('অটো-লক বন্ধ', 'Auto-lock disabled') : (m === 0 ? L('অটো-লক: সাথে সাথে', 'Auto-lock: Immediate') : L(`অটো-লক: ${m} মিনিট`, `Auto-lock: ${m}m`)));
          renderCalmSettingsHubOnly();
          openSecuritySubpage();
        };
      });

      document.getElementById('v364-sec-shield').onchange = async (e) => {
        U().haptic(8);
        await S().saveSetting('privacyShield', e.target.checked);
        recordSecAudit('shield_toggle', e.target.checked ? L('ব্যাকগ্রাউন্ড প্রাইভেসি শিল্ড চালু', 'Background Privacy Shield ON') : L('ব্যাকগ্রাউন্ড প্রাইভেসি শিল্ড বন্ধ', 'Background Privacy Shield OFF'));
        renderCalmSettingsHubOnly();
        openSecuritySubpage();
      };

      document.getElementById('v308-sec-priv-toggle').onchange = async (e) => {
        U().haptic(8);
        await S().saveSetting('privacyMode', e.target.checked);
        renderCalmHomeLedger();
      };

      document.getElementById('v364-sec-codes').onclick = () => openRecoveryCodesModal();
      document.getElementById('v364-sec-decoy').onclick = () => {
        if (App.CollabExport && typeof App.CollabExport.openDecoyPinModal === 'function') App.CollabExport.openDecoyPinModal();
        else if (App.Vault && typeof App.Vault.openSecurityPrivacyModal === 'function') App.Vault.openSecurityPrivacyModal();
      };
      document.getElementById('v364-sec-devices').onclick = () => {
        if (App.CloudAuth && App.CloudAuth.isSignedIn() && typeof App.CloudAuth.openDevicesView === 'function') App.CloudAuth.openDevicesView();
        else if (App.CloudAuth && typeof App.CloudAuth.openAuthModal === 'function') App.CloudAuth.openAuthModal('signin');
      };
      document.getElementById('v308-sec-vault').onclick = () => {
        if (App.Vault && typeof App.Vault.openSecurityPrivacyModal === 'function') App.Vault.openSecurityPrivacyModal();
        else if (App.Tools && typeof App.Tools.openPinSettingsModal === 'function') App.Tools.openPinSettingsModal();
      };
      const clrAud = document.getElementById('v364-audit-clr');
      if (clrAud) clrAud.onclick = () => {
        try { localStorage.removeItem(SEC_AUDIT_KEY); } catch (_) {}
        U().toast(L('সিকিউরিটি অডিট লগ মুছে ফেলা হয়েছে', 'Security audit log cleared'));
        openSecuritySubpage();
      };
    });
  }

  /* =========================================================
     v3.6.4 — SYSTEM DIAGNOSTICS, 22-STORE AUTO-REPAIR & PC SHORTCUTS
     ========================================================= */
  async function runDatabaseAutoRepair() {
    const activeAcc = (S() && S().activeAccountId) || 'acc_personal';
    const today = U().todayISO();
    let fixed = 0;
    let scanned = 0;

    try {
      const txs = await App.DB.getAll('transactions');
      for (const t of txs) {
        scanned += 1;
        let dirty = false;
        if (!t.accountId) { t.accountId = activeAcc; dirty = true; }
        if (!t.date || !/^\d{4}-\d{2}-\d{2}$/.test(String(t.date))) { t.date = today; dirty = true; }
        const amt = Number(t.amount);
        if (!Number.isFinite(amt) || amt < 0) { t.amount = 0; dirty = true; }
        if (dirty) {
          t.updatedAt = new Date().toISOString();
          await App.DB.put('transactions', t);
          fixed += 1;
        }
      }
      const wals = await App.DB.getAll('wallets');
      for (const w of wals) {
        scanned += 1;
        if (!w.accountId) {
          w.accountId = activeAcc;
          await App.DB.put('wallets', w);
          fixed += 1;
        }
      }
    } catch (_) {}

    if (fixed > 0) {
      if (S() && typeof S().loadAll === 'function') await S().loadAll();
      if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
    }
    return { scanned, fixed };
  }

  function openDiagnosticsSubpage() {
    openSettingsSubpage('diagnostics', L('হেলথ, ডায়াগনস্টিকস ও শর্টকাট', 'System Diagnostics & Shortcuts'), (body) => {
      activeSubpageBucket = 'health';
      const esc = (s) => U().escapeHtml(String(s || ''));
      const ver = (App.NativeAndroid && typeof App.NativeAndroid.getInstalledAppVersion === 'function')
        ? App.NativeAndroid.getInstalledAppVersion() : (window.APP_VERSION || '3.6.4');
      const isNative = Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
      const isStandalone = Boolean(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
      const envLbl = isNative ? 'Android APK (Capacitor)' : (isStandalone ? 'Installed PWA' : 'Web Browser');
      const netType = (navigator.connection && navigator.connection.effectiveType) ? String(navigator.connection.effectiveType).toUpperCase() : (navigator.onLine ? 'Online' : 'Offline');
      const swActive = Boolean(navigator.serviceWorker && navigator.serviceWorker.controller);

      const shell = document.createElement('div');
      shell.className = 'v363-studio-shell no-translate';
      shell.innerHTML = `
        <!-- 1. System Telemetry & Auto-Repair Card -->
        <div class="v362-card">
          <div class="v362-card-head">
            <div>
              <strong>${L('সিস্টেম হেলথ ও টেলিমেট্রি', 'System Health & Telemetry')}</strong>
              <div class="v362-muted">Ortho Lipi v${esc(ver)} · ${esc(envLbl)}</div>
            </div>
            <span class="v303-badge-soft v303-badge-ok">${navigator.onLine ? esc(netType) : 'Offline'}</span>
          </div>

          <div class="v364-diag-grid" id="v364-diag-grid">
            <div><span>${L('সার্ভিস ওয়ার্কার', 'Service Worker')}</span><strong>${swActive ? L('সক্রিয় ✓', 'Active ✓') : L('স্ট্যান্ডবাই', 'Standby')}</strong></div>
            <div><span>${L('IndexedDB স্টোর', 'DB Stores')}</span><strong>${(App.DB && App.DB.STORES) ? App.DB.STORES.length : 22}</strong></div>
            <div><span>${L('স্ক্রিন রেজোলিউশন', 'Viewport')}</span><strong>${window.innerWidth}×${window.innerHeight}</strong></div>
            <div><span>${L('স্টোরেজ ব্যবহার', 'Storage')}</span><strong id="v364-diag-st">...</strong></div>
          </div>

          <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" id="v364-run-repair">${makeSvg(EXTRA_SVG_PATHS.wrench, '')} ${L('অটো-রিপেয়ার চালান', 'Run Auto-Repair')}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="v364-copy-dbg">${makeSvg(EXTRA_SVG_PATHS.copy, '')} ${L('ডিবাগ রিপোর্ট কপি', 'Copy Debug')}</button>
          </div>
          <div id="v364-rep-res" class="v362-muted" style="display:none;"></div>
        </div>

        <!-- 2. PC Keyboard Shortcuts Cheat-Sheet -->
        <div class="v361-sec-lbl">${L('পিসি কিবোর্ড শর্টকাট (Power User)', 'PC Keyboard Shortcuts')}</div>
        <div class="v362-card">
          <div class="v364-kb-list">
            <div class="v364-kb-row"><span>${L('স্পটলাইট কমান্ড প্যালেট', 'Spotlight Command Palette')}</span><kbd>Ctrl + K</kbd></div>
            <div class="v364-kb-row"><span>${L('দ্রুত নতুন লেনদেন যোগ', 'Quick Add Transaction')}</span><kbd>Alt + N</kbd></div>
            <div class="v364-kb-row"><span>${L('তাৎক্ষণিক ক্লাউড সিঙ্ক', 'Trigger Cloud Sync')}</span><kbd>Alt + S</kbd></div>
            <div class="v364-kb-row"><span>${L('যেকোনো মডাল বা পেজ বন্ধ', 'Close Modal / Subpage')}</span><kbd>Esc</kbd></div>
          </div>
        </div>
      `;
      body.appendChild(shell);

      /* Populate async storage estimate */
      computeExact22StoreStorage().then((info) => {
        const stEl = document.getElementById('v364-diag-st');
        if (stEl) stEl.textContent = `${fmtVaultBytes(info.totalBytes)} (${info.totalRecords})`;
      }).catch(() => {});

      document.getElementById('v364-run-repair').onclick = async (e) => {
        const btn = e.currentTarget;
        btn.disabled = true;
        const r = await runDatabaseAutoRepair();
        btn.disabled = false;
        const resEl = document.getElementById('v364-rep-res');
        if (resEl) {
          resEl.style.display = 'block';
          resEl.textContent = r.fixed > 0
            ? L(`✓ ${r.scanned}টি রেকর্ড যাচাই করে ${r.fixed}টি ত্রুটি স্বয়ংক্রিয়ভাবে ঠিক করা হয়েছে।`, `✓ Scanned ${r.scanned} records and repaired ${r.fixed} issue(s).`)
            : L(`✓ ${r.scanned}টি রেকর্ড যাচাই করা হয়েছে — ডেটাবেস ১০০% সুস্থ (০ ত্রুটি)।`, `✓ Scanned ${r.scanned} records — database 100% healthy (0 issues).`);
        }
        U().haptic(12);
        U().toast(r.fixed > 0 ? L(`${r.fixed}টি রেকর্ড রিপেয়ার হয়েছে ✓`, `Repaired ${r.fixed} records ✓`) : L('ডেটাবেস ১০০% সুস্থ ✓', 'Database 100% healthy ✓'));
      };

      document.getElementById('v364-copy-dbg').onclick = async () => {
        const info = await computeExact22StoreStorage().catch(() => ({ totalBytes: 0, totalRecords: 0, storeCount: 22 }));
        const st = (S() && S().settings) || {};
        const dbg = {
          app: 'Ortho Lipi',
          version: ver,
          env: envLbl,
          online: navigator.onLine,
          swActive,
          viewport: `${window.innerWidth}x${window.innerHeight}`,
          theme: `${st.themeMode || st.theme || 'light'}/${st.cardDensity || 'comfortable'}`,
          lang: isEn() ? 'en' : 'bn',
          dbStores: info.storeCount,
          dbRecords: info.totalRecords,
          dbSize: fmtVaultBytes(info.totalBytes),
          securityScore: computeRealSecurityScore().score,
          timestamp: new Date().toISOString()
        };
        copyTextSafe(JSON.stringify(dbg, null, 2), L('ডিবাগ রিপোর্ট', 'Debug Report'));
      };

      (settingsBuckets.health || []).forEach((node) => {
        if (node && node.parentNode) {
          node.style.display = '';
          body.appendChild(node);
        }
      });
    });
  }

  /* =========================================================
     v3.6.4 — REMINDERS, QUIET HOURS & POLICY SUBPAGE
     ========================================================= */
  function openRemindersSubpage() {
    openSettingsSubpage('reminders', L('দৈনিক রিমাইন্ডার ও নীতিমালা', 'Reminders & Policy'), (body) => {
      activeSubpageBucket = 'reminders';
      const st = (S() && S().settings) || {};
      const remOn = Boolean(st.dailyReminderEnabled);
      const remTime = st.dailyReminderTime || '21:00';
      const quietOn = Boolean(st.quietHoursEnabled);
      const esc = (s) => U().escapeHtml(String(s || ''));

      const shell = document.createElement('div');
      shell.className = 'v363-studio-shell no-translate';
      shell.innerHTML = `
        <div class="v361-sec-lbl">${L('দৈনিক হিসাব রিমাইন্ডার ও কুইট আওয়ার্স', 'Daily Reminder & Quiet Hours')}</div>
        <div class="v303-group">
          <div class="v303-row" style="cursor:default;">
            <span class="v303-row-ico v303-ico-amber">${makeSvg(EXTRA_SVG_PATHS.bell, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('দৈনিক হিসাব লেখার রিমাইন্ডার', 'Daily Logging Reminder')}</span>
              <span class="v303-row-sub v363-wrap-sub">${L('প্রতিদিন নির্দিষ্ট সময়ে আজকের হিসাব লিখতে মনে করিয়ে দেবে', 'Gentle daily nudge to log your expenses')}</span>
            </div>
            <label class="switch"><input type="checkbox" id="v364-rem-on" ${remOn ? 'checked' : ''} /><span class="slider"></span></label>
          </div>
          <div class="v303-row" style="cursor:default;">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.clock, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('রিমাইন্ডার সময়', 'Reminder Time')}</span>
              <span class="v303-row-sub">${L('পছন্দের সময় বেছে নিন', 'Pick your preferred daily time')}</span>
            </div>
            <input type="time" id="v364-rem-time" class="v363-mini-sel" value="${esc(remTime)}" />
          </div>
          <div class="v303-row" style="cursor:default;">
            <span class="v303-row-ico v303-ico-violet">${makeSvg(EXTRA_SVG_PATHS.moon, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('কুইট আওয়ার্স (রাত ১১টা – সকাল ৭টা)', 'Quiet Hours (11 PM – 7 AM)')}</span>
              <span class="v303-row-sub v363-wrap-sub">${L('ঘুমের সময়ে কোনো নোটিফিকেশন শব্দ করবে না', 'Silences non-urgent alerts overnight')}</span>
            </div>
            <label class="switch"><input type="checkbox" id="v364-quiet-on" ${quietOn ? 'checked' : ''} /><span class="slider"></span></label>
          </div>
        </div>

        <div class="v361-sec-lbl">${L('নীতিমালা, ডেভেলপার ও সাপোর্ট', 'Privacy Policy & Developer')}</div>
        <div class="v303-group">
          <a href="./docs/privacy.html" target="_blank" rel="noopener" class="v303-row" style="text-decoration:none;">
            <span class="v303-row-ico v303-ico-emerald">${makeSvg(EXTRA_SVG_PATHS.fileText, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('গোপনীয়তা নীতি (Privacy Policy)', 'Privacy Policy')}</span>
              <span class="v303-row-sub">${L('১০০% অফলাইন-ফার্স্ট ও ডেটা সুরক্ষা নীতিমালা', '100% offline-first data ownership policy')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </a>
          <button type="button" class="v303-row" id="v364-rem-fb">
            <span class="v303-row-ico v303-ico-violet">${makeSvg(EXTRA_SVG_PATHS.message, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('মতামত, বাগ রিপোর্ট ও যোগাযোগ', 'Feedback & Developer Support')}</span>
              <span class="v303-row-sub">${L('WhatsApp, Telegram, Facebook ও Email', 'Reach out via WhatsApp, Telegram or Email')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>
        </div>
      `;
      body.appendChild(shell);

      document.getElementById('v364-rem-on').onchange = async (e) => {
        await S().saveSetting('dailyReminderEnabled', e.target.checked);
        U().toast(e.target.checked ? L('দৈনিক রিমাইন্ডার চালু হয়েছে', 'Daily reminder enabled') : L('দৈনিক রিমাইন্ডার বন্ধ', 'Daily reminder off'));
      };
      document.getElementById('v364-rem-time').onchange = async (e) => {
        await S().saveSetting('dailyReminderTime', e.target.value || '21:00');
        U().toast(L(`রিমাইন্ডার সময় সেট হয়েছে: ${e.target.value}`, `Reminder set for ${e.target.value}`));
      };
      document.getElementById('v364-quiet-on').onchange = async (e) => {
        await S().saveSetting('quietHoursEnabled', e.target.checked);
        U().toast(e.target.checked ? L('কুইট আওয়ার্স চালু হয়েছে', 'Quiet Hours enabled') : L('কুইট আওয়ার্স বন্ধ', 'Quiet Hours off'));
      };
      document.getElementById('v364-rem-fb').onclick = () => openFeedbackModal();

      (settingsBuckets.reminders || []).forEach((node) => {
        if (node && node.parentNode) {
          node.style.display = '';
          body.appendChild(node);
        }
      });
    });
  }

  /* --- 1-Click Direct APK Share Sheet (Always Shares Latest 1-Click APK Link!) --- */
  const DIRECT_APK_DOWNLOAD_URL = 'https://github.com/akash-das3033/ortho-lipi/releases/latest/download/OrthoLipi-v3.0-release.apk';

  async function shareLatestOneClickApkLink() {
    U().haptic(10);
    const title = L('অর্থলিপি (Ortho Lipi) অ্যাপ ডাউনলোড', 'Download Ortho Lipi App');
    const text = L(
      `অর্থলিপি (Ortho Lipi) — দৈনন্দিন আয়-ব্যয়, মেস/ট্যুর ও বাজেটের স্মার্ট হিসাব অ্যাপ!\n\n১-ক্লিকে সরাসরি সর্বশেষ APK ডাউনলোড করুন:\n${DIRECT_APK_DOWNLOAD_URL}`,
      `Ortho Lipi — Smart personal finance, budget & ledger app!\n\nDownload latest APK in 1 click:\n${DIRECT_APK_DOWNLOAD_URL}`
    );

    /* 1. Try Native Capacitor Share Plugin (Android System Share Sheet) */
    try {
      const capShare = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
      if (capShare && typeof capShare.share === 'function') {
        await capShare.share({
          title,
          text,
          url: DIRECT_APK_DOWNLOAD_URL,
          dialogTitle: L('বন্ধুদের সাথে শেয়ার করুন', 'Share with Friends')
        });
        return;
      }
    } catch (e) {
      if (e && /cancel/i.test(String(e.message || ''))) return;
    }

    /* 2. Try Web Share API */
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: DIRECT_APK_DOWNLOAD_URL });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }

    /* 3. Clean Fallback Share Sheet */
    const esc = (s) => U().escapeHtml(String(s || ''));
    U().openModal(
      L('অ্যাপ শেয়ার করুন', 'Share Ortho Lipi'),
      `
        <div class="no-translate" style="display:flex;flex-direction:column;gap:12px;">
          <div style="font-size:0.84rem;color:var(--text-muted);line-height:1.45;">
            ${L('নিচের ১-ক্লিক ডাউনলোড লিংকটি বন্ধুদের পাঠান—তারা সবসময় সর্বশেষ আপডেট ভার্সনই ডাউনলোড করতে পারবে।', 'Send this 1-click download link to friends — it always downloads the latest release.')}
          </div>
          <div style="padding:11px 12px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border);font-size:0.78rem;word-break:break-all;color:var(--text);">
            ${esc(DIRECT_APK_DOWNLOAD_URL)}
          </div>
          <button type="button" class="btn btn-primary btn-block" id="v308-sh-copy-msg">
            ${L('মেসেজ ও লিংক কপি করুন', 'Copy Invite Message & Link')}
          </button>
          <button type="button" class="btn btn-secondary btn-block" id="v308-sh-copy-url">
            ${L('শুধু ১-ক্লিক লিংক কপি করুন', 'Copy 1-Click Link Only')}
          </button>
        </div>
      `
    );
    setTimeout(() => {
      const mBtn = document.getElementById('v308-sh-copy-msg');
      const uBtn = document.getElementById('v308-sh-copy-url');
      if (mBtn) mBtn.onclick = () => { copyTextSafe(text, L('ইনভাইট মেসেজ', 'Invite message')); U().closeModal(); };
      if (uBtn) uBtn.onclick = () => { copyTextSafe(DIRECT_APK_DOWNLOAD_URL, L('ডাউনলোড লিংক', 'Download link')); U().closeModal(); };
    }, 30);
  }

  /* =========================================================
     v3.6.2 — WORLD-CLASS SETTINGS STEP 2:
     UNIFIED CLOUD SYNC, GOOGLE DRIVE & 22-STORE STORAGE VAULT
     ========================================================= */
  function fmtVaultBytes(bytes) {
    const b = Math.max(0, Number(bytes) || 0);
    if (b < 1024) return `${Math.round(b)} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  function storeLabelBnEn(storeName) {
    const map = {
      transactions: L('লেনদেন', 'Transactions'),
      wallets: L('ওয়ালেট', 'Wallets'),
      accounts: L('হিসাব খাতা', 'Ledgers'),
      budgets: L('বাজেট', 'Budgets'),
      debts: L('দেনা-পাওনা', 'Debts'),
      savings: L('সঞ্চয়', 'Savings'),
      recurring: L('রিপিট এন্ট্রি', 'Recurring'),
      categories: L('ক্যাটাগরি', 'Categories'),
      quickTemplates: L('কুইক টেমপ্লেট', 'Quick Templates'),
      notes: L('নোট', 'Notes'),
      tasks: L('টাস্ক', 'Tasks'),
      bazarList: L('বাজার লিস্ট', 'Shopping List'),
      settings: L('সেটিংস ও প্রোফাইল', 'Settings'),
      tuitionStudents: L('টিউশন ছাত্র', 'Tuition Students'),
      tuitionClasses: L('টিউশন ক্লাস', 'Tuition Classes'),
      tuitionPayments: L('টিউশন ফি', 'Tuition Payments'),
      tuitionExtras: L('টিউশন এক্সট্রা', 'Tuition Extras'),
      messMembers: L('মেস সদস্য', 'Mess Members'),
      messMeals: L('মেস মিল', 'Mess Meals'),
      messDeposits: L('মেস জমা', 'Mess Deposits'),
      messBazar: L('মেস বাজার', 'Mess Bazar'),
      messFixedBills: L('মেস ফিক্সড বিল', 'Mess Bills'),
      import: L('রিস্টোর ডেটা', 'Restored Data')
    };
    return map[storeName] || storeName;
  }

  function byteLenUtf8(str) {
    try { return new Blob([String(str || '')]).size; } catch (_) { return String(str || '').length; }
  }

  async function computeExact22StoreStorage() {
    const stores = (App.DB && Array.isArray(App.DB.STORES)) ? App.DB.STORES : [];
    const groups = {
      finance: { id: 'finance', lbl: L('লেনদেন ও হিসাব', 'Finance & Ledger'), bytes: 0, count: 0, color: '#2563eb' },
      images: { id: 'images', lbl: L('রসিদ ও ছবি', 'Receipts & Photos'), bytes: 0, count: 0, color: '#e11d48' },
      mess: { id: 'mess', lbl: L('মেস ম্যানেজার', 'Mess Manager'), bytes: 0, count: 0, color: '#059669' },
      tuition: { id: 'tuition', lbl: L('টিউশন ম্যানেজার', 'Tuition'), bytes: 0, count: 0, color: '#7c3aed' },
      other: { id: 'other', lbl: L('নোট, টাস্ক ও সেটিংস', 'Notes & Settings'), bytes: 0, count: 0, color: '#f59e0b' }
    };
    const perStore = [];
    let optimizableCount = 0;
    let optimizableBytes = 0;
    let totalBytes = 0;
    let totalRecords = 0;

    const finSet = new Set(['accounts', 'wallets', 'transactions', 'recurring', 'debts', 'budgets', 'savings', 'categories', 'quickTemplates']);
    const messSet = new Set(['messMembers', 'messMeals', 'messDeposits', 'messBazar', 'messFixedBills']);
    const tuitSet = new Set(['tuitionStudents', 'tuitionClasses', 'tuitionPayments', 'tuitionExtras']);

    for (const sName of stores) {
      let rows = [];
      try { rows = await App.DB.getAll(sName); } catch (_) { rows = []; }
      let storeImgBytes = 0;
      let storeImgCount = 0;
      rows.forEach((r) => {
        if (!r || typeof r !== 'object') return;
        if (typeof r.receiptImage === 'string' && r.receiptImage.length > 40) {
          const b = r.receiptImage.length;
          storeImgBytes += b;
          storeImgCount += 1;
          if (b > 45 * 1024) {
            optimizableCount += 1;
            optimizableBytes += b;
          }
        }
        if (sName === 'settings' && (r.key === 'profileAvatar' || r.key === 'profilePhoto') && typeof r.value === 'string' && r.value.startsWith('data:image')) {
          storeImgBytes += r.value.length;
          storeImgCount += 1;
        }
      });
      const rawBytes = byteLenUtf8(JSON.stringify(rows));
      const textBytes = Math.max(0, rawBytes - storeImgBytes);
      totalBytes += rawBytes;
      totalRecords += rows.length;
      perStore.push({ store: sName, count: rows.length, bytes: rawBytes });

      if (storeImgBytes > 0) {
        groups.images.bytes += storeImgBytes;
        groups.images.count += storeImgCount;
      }
      const target = finSet.has(sName) ? groups.finance : (messSet.has(sName) ? groups.mess : (tuitSet.has(sName) ? groups.tuition : groups.other));
      target.bytes += textBytes;
      target.count += rows.length;
    }

    let quotaUsed = 0; let quotaTotal = 0;
    try {
      if (navigator.storage && typeof navigator.storage.estimate === 'function') {
        const est = await navigator.storage.estimate();
        quotaUsed = Number(est && est.usage) || 0;
        quotaTotal = Number(est && est.quota) || 0;
      }
    } catch (_) {}

    return {
      totalBytes,
      totalRecords,
      storeCount: stores.length,
      groups: [groups.finance, groups.images, groups.mess, groups.tuition, groups.other],
      perStore,
      optimizableCount,
      optimizableBytes,
      quotaUsed,
      quotaTotal
    };
  }

  function recompressDataUrlImage(dataUrl, maxDim = 900, quality = 0.72) {
    return new Promise((resolve) => {
      try {
        const img = new Image();
        img.onload = () => {
          try {
            const w = img.naturalWidth || img.width || 1;
            const h = img.naturalHeight || img.height || 1;
            const scale = Math.min(1, maxDim / Math.max(w, h));
            const nw = Math.max(1, Math.round(w * scale));
            const nh = Math.max(1, Math.round(h * scale));
            const cv = document.createElement('canvas');
            cv.width = nw;
            cv.height = nh;
            const ctx = cv.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, nw, nh);
            ctx.drawImage(img, 0, 0, nw, nh);
            const out = cv.toDataURL('image/jpeg', quality);
            resolve(out && out.length < dataUrl.length ? out : dataUrl);
          } catch (_) { resolve(dataUrl); }
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
      } catch (_) { resolve(dataUrl); }
    });
  }

  async function runSmartReceiptOptimizer() {
    const storesToScan = ['transactions', 'messBazar'];
    let optimized = 0;
    let savedBytes = 0;
    for (const sName of storesToScan) {
      let rows = [];
      try { rows = await App.DB.getAll(sName); } catch (_) { continue; }
      for (const r of rows) {
        if (!r || typeof r.receiptImage !== 'string' || !r.receiptImage.startsWith('data:image') || r.receiptImage.length <= 45 * 1024) continue;
        const before = r.receiptImage.length;
        const smaller = await recompressDataUrlImage(r.receiptImage, 900, 0.72);
        if (smaller.length < before - 4096) {
          r.receiptImage = smaller;
          r.updatedAt = new Date().toISOString();
          await App.DB.put(sName, r);
          optimized += 1;
          savedBytes += (before - smaller.length);
        }
      }
    }
    if (optimized > 0) {
      if (S() && typeof S().loadAll === 'function') await S().loadAll();
      if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
      U().haptic(14);
      U().toast(L(`${optimized}টি রসিদ ছবি অপটিমাইজ করে ${fmtVaultBytes(savedBytes)} জায়গা খালি হয়েছে!`, `Optimized ${optimized} receipt images — saved ${fmtVaultBytes(savedBytes)}!`));
    } else {
      U().toast(L('সব রসিদ ছবি আগে থেকেই অপটিমাইজড আছে ✓', 'All receipt images are already optimized ✓'));
    }
    return { optimized, savedBytes };
  }

  async function openDryRunRestorePreview(file) {
    if (!file) return;
    const esc = (s) => U().escapeHtml(String(s || ''));
    let parsed = null;
    try {
      const text = await file.text();
      parsed = JSON.parse(text);
    } catch (_) {
      U().toast(L('ফাইলটি পড়া যায়নি — সঠিক Ortho Lipi (.json) ব্যাকআপ দিন', 'Could not read JSON — select a valid Ortho Lipi backup'));
      return;
    }

    if (parsed && parsed.app === 'OrthoLipi_Encrypted') {
      if (App.Vault && typeof App.Vault.openDecryptRestorePrompt === 'function') {
        App.Vault.openDecryptRestorePrompt(parsed);
      } else {
        U().toast(L('পাসওয়ার্ড-লকড ফাইল রিস্টোর করতে Vault খুলুন', 'Use Encrypted Vault to decrypt this file'));
      }
      return;
    }
    if (parsed && parsed.format === 'ORTHOLIPI_E2EE_VAULT_V1') {
      U().toast(L('এটি AES-256 এনক্রিপ্টেড ভল্ট — ভল্ট মডালে পাসওয়ার্ড দিন', 'AES-256 Vault detected — opening decryptor'));
      if (App.V35 && typeof App.V35.openE2eeVault === 'function') App.V35.openE2eeVault();
      return;
    }
    if (!parsed || parsed.app !== 'HisabPro' || !parsed.data || typeof parsed.data !== 'object') {
      U().toast(L('এটি সঠিক Ortho Lipi ব্যাকআপ ফাইল নয়', 'Not a valid Ortho Lipi backup file'));
      return;
    }

    const d = parsed.data;
    const countOf = (k) => (Array.isArray(d[k]) ? d[k].length : 0);
    const fTx = countOf('transactions');
    const fWal = countOf('wallets');
    const fAcc = countOf('accounts');
    const fMess = countOf('messMembers') + countOf('messMeals') + countOf('messBazar') + countOf('messDeposits');
    const fTuit = countOf('tuitionStudents') + countOf('tuitionClasses') + countOf('tuitionPayments');
    const fOther = countOf('notes') + countOf('tasks') + countOf('debts') + countOf('budgets') + countOf('savings');

    const curTx = (S() && Array.isArray(S().transactions)) ? S().transactions.length : 0;
    const curWal = (S() && Array.isArray(S().wallets)) ? S().wallets.length : 0;
    const curAcc = (S() && Array.isArray(S().accounts)) ? S().accounts.length : 0;
    const expDate = parsed.exportedAt ? String(parsed.exportedAt).slice(0, 16).replace('T', ' ') : L('অজানা', 'Unknown');

    U().openModal(
      L('স্মার্ট ড্রাই-রান রিস্টোর প্রিভিউ', 'Smart Dry-Run Restore Preview'),
      `
        <div class="v362-dr-wrap no-translate">
          <div class="v362-dr-head">
            <strong>${esc(file.name)}</strong>
            <span>${esc(fmtVaultBytes(file.size))} · ${L('তৈরি:', 'Exported:')} ${esc(expDate)}</span>
          </div>

          <div class="v362-dr-table">
            <div class="v362-dr-row is-hdr"><span>${L('ডেটা খাত', 'Category')}</span><span>${L('বর্তমান ফোন', 'Current')}</span><span>${L('ব্যাকআপ ফাইল', 'Backup File')}</span></div>
            <div class="v362-dr-row"><span>${L('লেনদেন', 'Transactions')}</span><strong>${curTx}</strong><strong class="v303-c-inc">${fTx}</strong></div>
            <div class="v362-dr-row"><span>${L('হিসাব খাতা', 'Ledgers')}</span><strong>${curAcc}</strong><strong class="v303-c-inc">${fAcc}</strong></div>
            <div class="v362-dr-row"><span>${L('ওয়ালেট', 'Wallets')}</span><strong>${curWal}</strong><strong class="v303-c-inc">${fWal}</strong></div>
            <div class="v362-dr-row"><span>${L('মেস রেকর্ড', 'Mess Records')}</span><span>—</span><strong>${fMess}</strong></div>
            <div class="v362-dr-row"><span>${L('টিউশন রেকর্ড', 'Tuition Records')}</span><span>—</span><strong>${fTuit}</strong></div>
            <div class="v362-dr-row"><span>${L('দেনা/বাজেট/নোট', 'Debts/Notes/Etc')}</span><span>—</span><strong>${fOther}</strong></div>
          </div>

          <div class="v362-dr-warn">
            ${L('সতর্কতা: নিশ্চিত করলে এই ফোনের বর্তমান ডেটার বদলে ওপরের ব্যাকআপ ফাইলের ডেটা বসবে।', 'Warning: Confirming will replace current local data with this verified backup.')}
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" class="btn btn-secondary btn-sm" id="v362-dr-cancel">${L('বাতিল', 'Cancel')}</button>
            <button type="button" class="btn btn-primary btn-sm" id="v362-dr-confirm">${L('রিস্টোর নিশ্চিত করুন', 'Confirm Restore')}</button>
          </div>
        </div>
      `
    );

    const bCan = document.getElementById('v362-dr-cancel');
    const bOk = document.getElementById('v362-dr-confirm');
    if (bCan) bCan.onclick = () => U().closeModal();
    if (bOk) {
      bOk.onclick = async () => {
        bOk.disabled = true;
        bOk.textContent = L('রিস্টোর হচ্ছে...', 'Restoring...');
        try {
          await App.DB.importAllData(parsed);
          if (S() && typeof S().loadAll === 'function') await S().loadAll();
          applyFintechDisplayState();
          syncBottomNavLanguage();
          if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
          if (App.Design && typeof App.Design.refreshAccountUI === 'function') App.Design.refreshAccountUI();
          renderCalmSettingsHubOnly();
          U().closeModal();
          U().haptic(16);
          U().toast(L(`${fTx}টি লেনদেনসহ সম্পূর্ণ ডেটা রিস্টোর হয়েছে ✓`, `Restored ${fTx} transactions & full database ✓`));
          if (activeSubpageId === 'cloud') openCloudVaultSubpage();
        } catch (err) {
          bOk.disabled = false;
          bOk.textContent = L('রিস্টোর নিশ্চিত করুন', 'Confirm Restore');
          U().toast(L('রিস্টোর ব্যর্থ হয়েছে — আগের ডেটা নিরাপদ আছে', 'Restore failed — existing data untouched'));
        }
      };
    }
  }

  function openProtectedFactoryResetModal() {
    U().openModal(
      L('সুরক্ষিত ফ্যাক্টরি রিসেট', 'Protected Factory Reset'),
      `
        <div class="v362-dr-wrap no-translate">
          <div class="v362-dr-warn">
            ${L('এই কাজটি করলে আপনার ফোনের সব লেনদেন, ওয়ালেট, মেস, টিউশন ও নোট স্থায়ীভাবে মুছে যাবে। আগে একটি ব্যাকআপ নিয়ে নেওয়া নিরাপদ।', 'This permanently erases all local transactions, wallets, mess, tuition & notes. Taking a backup first is strongly recommended.')}
          </div>
          <button type="button" class="btn btn-secondary btn-sm btn-block" id="v362-rst-bk">${makeSvg(EXTRA_SVG_PATHS.download, '')} ${L('আগে সম্পূর্ণ ব্যাকআপ (.json) নিন', 'Download Safety Backup (.json) First')}</button>
          <div class="form-group" style="margin:4px 0 0;">
            <label class="form-label">${L('নিশ্চিত করতে নিচে ইংরেজিতে DELETE লিখুন:', 'Type DELETE below to unlock reset:')}</label>
            <input type="text" id="v362-rst-inp" class="form-control" autocomplete="off" placeholder="DELETE" />
          </div>
          <button type="button" class="btn btn-danger btn-block" id="v362-rst-go" disabled>${L('সব লোকাল ডেটা স্থায়ীভাবে মুছুন', 'Permanently Wipe All Local Data')}</button>
        </div>
      `
    );
    const bk = document.getElementById('v362-rst-bk');
    const inp = document.getElementById('v362-rst-inp');
    const go = document.getElementById('v362-rst-go');
    if (bk) bk.onclick = () => { if (App.Tools && App.Tools.exportBackup) App.Tools.exportBackup(); };
    if (inp && go) {
      inp.oninput = () => {
        go.disabled = String(inp.value || '').trim().toUpperCase() !== 'DELETE';
      };
      go.onclick = async () => {
        if (String(inp.value || '').trim().toUpperCase() !== 'DELETE') return;
        U().closeModal();
        if (App.Vault && typeof App.Vault.safeFactoryReset === 'function') {
          await App.Vault.safeFactoryReset();
        } else if (App.Tools && typeof App.Tools.factoryReset === 'function') {
          await App.Tools.factoryReset();
        }
        closeSettingsSubpage();
        renderCalmSettingsHubOnly();
      };
    }
  }

  function openCloudVaultSubpage() {
    openSettingsSubpage('cloud', L('ক্লাউড সিঙ্ক ও ডেটা ভল্ট', 'Cloud Sync & Data Vault'), (body) => {
      const esc = (s) => U().escapeHtml(String(s || ''));
      const signedIn = Boolean(App.CloudAuth && typeof App.CloudAuth.isSignedIn === 'function' && App.CloudAuth.isSignedIn());
      const user = (App.CloudAuth && typeof App.CloudAuth.getUser === 'function') ? App.CloudAuth.getUser() : null;
      const syncSt = (App.CloudSync && typeof App.CloudSync.getStatus === 'function') ? (App.CloudSync.getStatus() || {}) : {};
      const prefs = (App.CloudSync && typeof App.CloudSync.getSyncPrefs === 'function') ? App.CloudSync.getSyncPrefs() : { autoSync: true, wifiOnly: false };
      const pQueue = (App.CloudSync && typeof App.CloudSync.getPendingQueue === 'function') ? (App.CloudSync.getPendingQueue() || {}) : {};
      const sLog = (App.CloudSync && typeof App.CloudSync.getSyncLog === 'function') ? App.CloudSync.getSyncLog() : [];
      const driveM = (App.DriveBackup && typeof App.DriveBackup.getMeta === 'function') ? (App.DriveBackup.getMeta() || {}) : {};
      const fmtSyncT = (ts) => (App.CloudSync && typeof App.CloudSync.formatSyncTime === 'function' && ts) ? App.CloudSync.formatSyncTime(ts) : L('কখনো নয়', 'Never');

      const pendTotal = Number(syncSt.pendingChanges || 0);
      const qEntries = Object.entries(pQueue).filter(([, n]) => Number(n) > 0);
      const isOnline = navigator.onLine;
      const syncStateLbl = !signedIn
        ? L('গেস্ট / অফলাইন মোড', 'Guest / Offline Mode')
        : (!isOnline
          ? L('অফলাইন (অপেক্ষমাণ)', 'Offline (Queued)')
          : (pendTotal > 0 ? L(`${pendTotal}টি পরিবর্তন পেন্ডিং`, `${pendTotal} pending changes`) : L('সম্পূর্ণ সিঙ্কড ✓', 'All Synced ✓')));
      const syncPillCls = !signedIn ? 'is-muted' : (!isOnline || pendTotal > 0 ? 'is-warn' : 'is-ok');

      /* Backup Freshness Alert (>7 days since last Drive or Local backup) */
      const st = (S() && S().settings) || {};
      const lastLocalAt = st.lastBackupAt ? Date.parse(st.lastBackupAt) : 0;
      const lastDriveAt = Number(driveM.lastBackupAt || 0);
      const newestBk = Math.max(Number.isFinite(lastLocalAt) ? lastLocalAt : 0, lastDriveAt);
      const daysSinceBk = newestBk > 0 ? Math.floor((Date.now() - newestBk) / 86400000) : null;
      const needsFreshBk = (daysSinceBk === null || daysSinceBk >= 7);

      const driveQuotaPct = (driveM.quotaLimit > 0) ? Math.min(100, Math.round((Number(driveM.quotaUsage || 0) / driveM.quotaLimit) * 100)) : 0;

      body.innerHTML = `
        <div class="v362-cv-shell no-translate">
          <!-- 1. Executive Live Cloud Sync Hero -->
          <div class="v362-sync-hero">
            <div class="v362-sh-top">
              <div class="v362-sh-ico">${makeSvg(EXTRA_SVG_PATHS.cloud, '')}</div>
              <div class="v362-sh-copy">
                <div class="v362-sh-title">
                  <strong>${signedIn ? esc((user && user.email) || L('ক্লাউড অ্যাকাউন্ট', 'Cloud Account')) : L('ক্লাউড সিঙ্ক চালু নেই', 'Cloud Sync Inactive')}</strong>
                  <span class="v362-sh-pill ${syncPillCls}">${esc(syncStateLbl)}</span>
                </div>
                <small>${signedIn ? `${L('সর্বশেষ সিঙ্ক:', 'Last sync:')} ${esc(fmtSyncT(syncSt.lastSyncedAt))}` : L('ফোন হারালেও হিসাব নিরাপদ রাখতে লগইন করুন', 'Sign in to sync safely across phone & PC')}</small>
              </div>
            </div>

            ${signedIn ? `
              <div class="v362-sh-stats">
                <div><span>${L('পেন্ডিং', 'Pending')}</span><strong>${pendTotal}</strong></div>
                <div><span>${L('সিঙ্কড আইটেম', 'Synced')}</span><strong>${Number(syncSt.totalItems || 0)}</strong></div>
                <div><span>${L('ডিভাইস', 'Devices')}</span><strong>${Math.max(1, Number(syncSt.deviceCount || 1))}</strong></div>
              </div>
              <div class="v362-sh-btns">
                <button type="button" class="v362-sh-btn is-pri" id="v362-sync-now">${makeSvg(EXTRA_SVG_PATHS.upload, '')} <span>${L('এখনই সিঙ্ক', 'Sync Now')}</span></button>
                <button type="button" class="v362-sh-btn" id="v362-sync-pull">${makeSvg(EXTRA_SVG_PATHS.download, '')} <span>${L('ক্লাউড রিস্টোর', 'Pull Cloud')}</span></button>
                <button type="button" class="v362-sh-btn" id="v362-sync-ac">${makeSvg(EXTRA_SVG_PATHS.swapArrows, '')} <span>${L('সুইচ', 'Switch')}</span></button>
              </div>
            ` : `
              <div class="v362-sh-btns" style="grid-template-columns:1fr 1fr;">
                <button type="button" class="v362-sh-btn is-pri" id="v362-sync-login">${L('লগইন / অ্যাকাউন্ট খুলুন', 'Sign In / Create')}</button>
                <button type="button" class="v362-sh-btn" id="v362-sync-ac">${L('সংরক্ষিত অ্যাকাউন্ট', 'Saved Accounts')}</button>
              </div>
            `}
          </div>

          <!-- Sync Preference Toggles -->
          ${signedIn ? `
            <div class="v303-group">
              <div class="v303-row" style="cursor:default;">
                <span class="v303-row-ico v303-ico-emerald">${makeSvg(EXTRA_SVG_PATHS.sparkles, '')}</span>
                <div class="v303-row-main">
                  <span class="v303-row-title">${L('স্বয়ংক্রিয় ব্যাকগ্রাউন্ড সিঙ্ক', 'Automatic Background Sync')}</span>
                  <span class="v303-row-sub">${L('যেকোনো হিসাব যোগ করলেই অটো ক্লাউডে সেভ হবে', 'Automatically backs up changes in real time')}</span>
                </div>
                <label class="switch"><input type="checkbox" id="v362-pref-auto" ${prefs.autoSync ? 'checked' : ''} /><span class="slider"></span></label>
              </div>
              <div class="v303-row" style="cursor:default;">
                <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.globe, '')}</span>
                <div class="v303-row-main">
                  <span class="v303-row-title">${L('শুধু Wi-Fi-তে সিঙ্ক করুন', 'Sync on Wi-Fi Only')}</span>
                  <span class="v303-row-sub">${L('মোবাইল ডেটা বাঁচাতে শুধু ওয়াইফাইয়ে সিঙ্ক হবে', 'Save mobile data by syncing on Wi-Fi only')}</span>
                </div>
                <label class="switch"><input type="checkbox" id="v362-pref-wifi" ${prefs.wifiOnly ? 'checked' : ''} /><span class="slider"></span></label>
              </div>
            </div>
          ` : ''}

          <!-- 2. Offline Sync Queue Inspector & Recent Sync Activity -->
          <div class="v361-sec-lbl">${L('অফলাইন সিঙ্ক কিউ ইনস্পেক্টর ও লগ', 'Offline Sync Queue & Activity')}</div>
          <div class="v362-card">
            <div class="v362-card-head">
              <strong>${pendTotal > 0 ? L(`${pendTotal}টি লোকাল পরিবর্তন সিঙ্কের অপেক্ষায়`, `${pendTotal} local changes waiting`) : L('সিঙ্ক কিউ সম্পূর্ণ পরিষ্কার ✓', 'Sync queue is completely clean ✓')}</strong>
              <button type="button" class="v362-link-btn" id="v362-open-slog">${L('সম্পূর্ণ লগ ›', 'Full Log ›')}</button>
            </div>
            ${qEntries.length ? `
              <div class="v362-q-chips">
                ${qEntries.map(([stName, cnt]) => `<span class="v362-q-chip">${esc(storeLabelBnEn(stName))}: <b>${cnt}</b></span>`).join('')}
              </div>
            ` : ''}
            ${sLog.length ? `
              <div class="v362-mini-logs">
                ${sLog.slice(0, 3).map((lg) => `
                  <div class="v362-ml-row">
                    <i class="v362-dot ${lg.ok ? 'is-ok' : 'is-err'}"></i>
                    <span class="v362-ml-txt">${esc(lg.detail || lg.type)}</span>
                    <small>${esc(fmtSyncT(lg.at))}</small>
                  </div>
                `).join('')}
              </div>
            ` : `<div class="v362-muted">${L('এখনো কোনো সিঙ্ক অ্যাক্টিভিটি রেকর্ড হয়নি।', 'No sync activity logged yet.')}</div>`}
          </div>

          <!-- 3. Inline Google Drive 15 GB Backup Card + Freshness Alert -->
          <div class="v361-sec-lbl">${L('Google Drive অটো-ব্যাকআপ (১৫ GB)', 'Google Drive 15 GB Private Backup')}</div>
          <div class="v362-card">
            ${needsFreshBk ? `
              <div class="v362-fresh-alert">
                ${makeSvg(EXTRA_SVG_PATHS.alertTriangle, '')}
                <span>${daysSinceBk === null
                  ? L('এখনো কোনো Drive বা অফলাইন ব্যাকআপ নেওয়া হয়নি — নিরাপদ থাকতে আজই ১টি ব্যাকআপ নিন।', 'No backup taken yet — create a quick backup to stay safe.')
                  : L(`সর্বশেষ ব্যাকআপ নেওয়া হয়েছিল ${daysSinceBk} দিন আগে — নতুন ব্যাকআপ নেওয়ার পরামর্শ দেওয়া হচ্ছে।`, `Last backup was ${daysSinceBk} days ago — fresh backup recommended.`)}</span>
              </div>
            ` : ''}
            <div class="v362-card-head">
              <div>
                <strong>${driveM.connected ? L('Google Drive সংযুক্ত ✓', 'Google Drive Connected ✓') : L('Google Drive সংযুক্ত নয়', 'Google Drive Not Connected')}</strong>
                <div class="v362-muted">${driveM.connected ? `${esc(driveM.email || '')} · ${L('শেষ ব্যাকআপ:', 'Last:')} ${esc(fmtSyncT(driveM.lastBackupAt))}` : L('সব ২২টি স্টোর ও রসিদ ছবি আপনার নিজস্ব Drive-এ সুরক্ষিত রাখুন', 'Store all 22 stores & receipts in your private Drive appData')}</div>
              </div>
              ${driveM.lastSizeBytes ? `<span class="v303-badge-soft v303-badge-ok">${esc(fmtVaultBytes(driveM.lastSizeBytes))}</span>` : ''}
            </div>
            ${driveM.connected && driveM.quotaLimit > 0 ? `
              <div class="v362-drv-quota">
                <div class="v354-meter-track"><div class="v354-meter-fill ${driveQuotaPct >= 85 ? 'is-danger' : 'is-ok'}" style="width:${driveQuotaPct}%;"></div></div>
                <span>${esc(fmtVaultBytes(driveM.quotaUsage))} / ${esc(fmtVaultBytes(driveM.quotaLimit))} (${driveQuotaPct}%)</span>
              </div>
            ` : ''}
            <div class="v362-drv-btns">
              ${driveM.connected ? `
                <button type="button" class="btn btn-primary btn-sm" id="v362-drv-bk">${L('Drive ব্যাকআপ', 'Backup Now')}</button>
                <button type="button" class="btn btn-secondary btn-sm" id="v362-drv-rst">${L('Drive রিস্টোর', 'Restore')}</button>
                <button type="button" class="btn btn-secondary btn-sm" id="v362-drv-disc">${L('বিচ্ছিন্ন', 'Unlink')}</button>
              ` : `
                <button type="button" class="btn btn-primary btn-sm btn-block" id="v362-drv-conn" style="grid-column:span 3;">${L('Google Drive সংযুক্ত করুন', 'Connect Google Drive')}</button>
              `}
            </div>
          </div>

          <!-- 4. 22-Store Exact IndexedDB Storage Analyzer + 1-Tap Receipt Optimizer -->
          <div class="v361-sec-lbl">${L('২২-স্টোর ডেটাবেস স্টোরেজ ও রসিদ অপটিমাইজার', '22-Store IndexedDB Storage & Receipt Optimizer')}</div>
          <div class="v362-card" id="v362-storage-box">
            <div class="v362-muted" style="text-align:center;padding:10px 0;">${L('২২টি IndexedDB স্টোর বিশ্লেষণ হচ্ছে...', 'Analyzing all 22 IndexedDB stores...')}</div>
          </div>

          <!-- 5. Smart Backup, AES-256 Vault & Dry-Run Restore Preview -->
          <div class="v361-sec-lbl">${L('অফলাইন ব্যাকআপ, AES-256 ভল্ট ও স্মার্ট রিস্টোর', 'Offline Backup, AES-256 Vault & Dry-Run Restore')}</div>
          <div class="v362-card">
            <div class="v362-vault-grid">
              <button type="button" class="v362-vt-btn" id="v362-bk-full">
                <span class="v359-pt-ico tone-blue">${makeSvg(EXTRA_SVG_PATHS.download, '')}</span>
                <span><strong>${L('সম্পূর্ণ ব্যাকআপ', 'Full Backup')}</strong><small>${L('সব ডেটা (.json)', 'All 22 stores')}</small></span>
              </button>
              <button type="button" class="v362-vt-btn" id="v362-bk-lite">
                <span class="v359-pt-ico tone-teal">${makeSvg(EXTRA_SVG_PATHS.feather, '')}</span>
                <span><strong>${L('লাইট ব্যাকআপ', 'Lite Backup')}</strong><small>${L('ছবি ছাড়া দ্রুত', 'No images')}</small></span>
              </button>
              <button type="button" class="v362-vt-btn" id="v362-bk-e2ee">
                <span class="v359-pt-ico tone-violet">${makeSvg(EXTRA_SVG_PATHS.keyLock, '')}</span>
                <span><strong>${L('AES-256 ভল্ট', 'AES-256 Vault')}</strong><small>${L('পাসওয়ার্ড লকড', 'Zero-knowledge')}</small></span>
              </button>
              <button type="button" class="v362-vt-btn" id="v362-bk-pdf">
                <span class="v359-pt-ico tone-rose">${makeSvg(EXTRA_SVG_PATHS.fileText, '')}</span>
                <span><strong>${L('PDF / Excel', 'PDF & Excel')}</strong><small>${L('ব্যাংক স্টেটমেন্ট', 'Export Studio')}</small></span>
              </button>
            </div>

            <label class="v362-restore-drop">
              ${makeSvg(EXTRA_SVG_PATHS.upload, '')}
              <span>
                <strong>${L('ব্যাকআপ ফাইল যাচাই ও রিস্টোর করুন (Dry-Run)', 'Inspect & Restore Backup File (Dry-Run)')}</strong>
                <small>${L('ওভাররাইট করার আগেই ভেতরের লেনদেন, মেস ও টিউশন সংখ্যা দেখুন', 'Preview exact record counts inside .json before restoring')}</small>
              </span>
              <input type="file" id="v362-dryrun-file" accept=".json,application/json" style="display:none;" />
            </label>
          </div>

          <!-- 6. Protected Danger Zone -->
          <div class="v361-sec-lbl" style="color:var(--expense);">${L('সুরক্ষিত ডেঞ্জার জোন', 'Protected Danger Zone')}</div>
          <div class="v362-danger-zone">
            <button type="button" class="v362-dz-row" id="v362-dz-reset">
              <span class="v359-pt-ico tone-rose">${makeSvg(EXTRA_SVG_PATHS.trash, '')}</span>
              <div class="v303-row-main">
                <span class="v303-row-title" style="color:var(--expense);">${L('ফ্যাক্টরি রিসেট (লোকাল ডেটা মুছুন)', 'Factory Reset Local Device')}</span>
                <span class="v303-row-sub">${L('DELETE লিখে নিশ্চিত করতে হবে — ভুল ট্যাপে ডেটা মুছবে না', 'Requires typing DELETE — protected against accidental taps')}</span>
              </div>
              <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
            </button>
            ${signedIn ? `
              <button type="button" class="v362-dz-row" id="v362-dz-delacc">
                <span class="v359-pt-ico tone-rose">${makeSvg(EXTRA_SVG_PATHS.xCircle, '')}</span>
                <div class="v303-row-main">
                  <span class="v303-row-title" style="color:var(--expense);">${L('ক্লাউড অ্যাকাউন্ট স্থায়ীভাবে ডিলিট', 'Delete Cloud Account Permanently')}</span>
                  <span class="v303-row-sub">${L('ক্লাউড ভল্ট ও অ্যাকাউন্ট চিরতরে মুছে ফেলুন', 'Permanently remove cloud account & vault')}</span>
                </div>
                <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
              </button>
            ` : ''}
          </div>
        </div>
      `;

      const bSyncNow = document.getElementById('v362-sync-now');
      if (bSyncNow) bSyncNow.onclick = async () => {
        bSyncNow.disabled = true;
        try { if (App.CloudSync) await App.CloudSync.syncNow({ manual: true, mode: 'smart', silent: false }); } finally {
          if (activeSubpageId === 'cloud') openCloudVaultSubpage();
          renderCalmSettingsHubOnly();
        }
      };
      const bSyncPull = document.getElementById('v362-sync-pull');
      if (bSyncPull) bSyncPull.onclick = async () => {
        const ok = await U().confirm(L('ক্লাউড থেকে রিস্টোর করবেন?', 'Restore from Cloud?'), L('সর্বশেষ ক্লাউড ভল্ট এই ফোনে নামিয়ে আনা হবে।', 'Pull latest cloud snapshot to this device.'));
        if (!ok) return;
        if (App.CloudSync) await App.CloudSync.syncNow({ manual: true, mode: 'restore', silent: false });
        if (activeSubpageId === 'cloud') openCloudVaultSubpage();
      };
      const bSyncAc = document.getElementById('v362-sync-ac');
      if (bSyncAc) bSyncAc.onclick = () => { if (App.CloudAuth && App.CloudAuth.openQuickAccountSwitcher) App.CloudAuth.openQuickAccountSwitcher(); };
      const bSyncIn = document.getElementById('v362-sync-login');
      if (bSyncIn) bSyncIn.onclick = () => { if (App.CloudAuth && App.CloudAuth.openAuthModal) App.CloudAuth.openAuthModal('signin'); };

      const pAuto = document.getElementById('v362-pref-auto');
      if (pAuto) pAuto.onchange = () => {
        if (App.CloudSync && App.CloudSync.setSyncPrefs) App.CloudSync.setSyncPrefs({ autoSync: pAuto.checked });
        U().toast(pAuto.checked ? L('অটো সিঙ্ক চালু হয়েছে', 'Auto-Sync enabled') : L('অটো সিঙ্ক বন্ধ করা হয়েছে', 'Auto-Sync paused'));
      };
      const pWifi = document.getElementById('v362-pref-wifi');
      if (pWifi) pWifi.onchange = () => {
        if (App.CloudSync && App.CloudSync.setSyncPrefs) App.CloudSync.setSyncPrefs({ wifiOnly: pWifi.checked });
        U().toast(pWifi.checked ? L('শুধু Wi-Fi সিঙ্ক চালু', 'Wi-Fi Only sync enabled') : L('যেকোনো নেটওয়ার্কে সিঙ্ক চালু', 'Sync on any network enabled'));
      };

      const bSlog = document.getElementById('v362-open-slog');
      if (bSlog) bSlog.onclick = () => { if (App.CloudSync && App.CloudSync.openSyncHistoryView) App.CloudSync.openSyncHistoryView(); };

      const bDrvConn = document.getElementById('v362-drv-conn');
      if (bDrvConn) bDrvConn.onclick = async () => {
        if (App.DriveBackup && App.DriveBackup.connect) await App.DriveBackup.connect({ silent: false });
        if (activeSubpageId === 'cloud') openCloudVaultSubpage();
      };
      const bDrvBk = document.getElementById('v362-drv-bk');
      if (bDrvBk) bDrvBk.onclick = async () => {
        if (App.DriveBackup && App.DriveBackup.backup) await App.DriveBackup.backup({ silent: false });
        if (activeSubpageId === 'cloud') openCloudVaultSubpage();
      };
      const bDrvRst = document.getElementById('v362-drv-rst');
      if (bDrvRst) bDrvRst.onclick = async () => {
        if (App.DriveBackup && App.DriveBackup.restore) await App.DriveBackup.restore({ silent: false });
        if (activeSubpageId === 'cloud') openCloudVaultSubpage();
      };
      const bDrvDisc = document.getElementById('v362-drv-disc');
      if (bDrvDisc) bDrvDisc.onclick = () => {
        if (App.DriveBackup && App.DriveBackup.disconnect) App.DriveBackup.disconnect();
        if (activeSubpageId === 'cloud') openCloudVaultSubpage();
      };

      document.getElementById('v362-bk-full').onclick = () => { if (App.Tools && App.Tools.exportBackup) App.Tools.exportBackup(); };
      document.getElementById('v362-bk-lite').onclick = () => { if (App.Vault && App.Vault.exportLiteBackup) App.Vault.exportLiteBackup(); };
      document.getElementById('v362-bk-e2ee').onclick = () => {
        if (App.V35 && App.V35.openE2eeVault) App.V35.openE2eeVault();
        else if (App.Vault && App.Vault.openEncryptedBackupModal) App.Vault.openEncryptedBackupModal();
      };
      document.getElementById('v362-bk-pdf').onclick = () => {
        if (App.CollabExport && App.CollabExport.openExportStudioModal) App.CollabExport.openExportStudioModal();
        else if (App.Tools && App.Tools.exportBackup) App.Tools.exportBackup();
      };

      const dryInp = document.getElementById('v362-dryrun-file');
      if (dryInp) {
        dryInp.onchange = (e) => {
          const f = e.target.files && e.target.files[0];
          e.target.value = '';
          if (f) openDryRunRestorePreview(f);
        };
      }

      document.getElementById('v362-dz-reset').onclick = () => openProtectedFactoryResetModal();
      const bDelAcc = document.getElementById('v362-dz-delacc');
      if (bDelAcc) bDelAcc.onclick = () => {
        if (App.CloudAuth && typeof App.CloudAuth.openDeleteAccountModal === 'function') App.CloudAuth.openDeleteAccountModal();
        else if (App.CloudAuth && App.CloudAuth.openAccountCenterModal) App.CloudAuth.openAccountCenterModal();
      };

      const renderStorageSection = async () => {
        const box = document.getElementById('v362-storage-box');
        if (!box) return;
        const info = await computeExact22StoreStorage();
        if (!box.isConnected) return;
        const tot = Math.max(1, info.totalBytes);
        const segs = info.groups.filter((g) => g.bytes > 0);
        box.innerHTML = `
          <div class="v362-card-head">
            <div>
              <strong>${esc(fmtVaultBytes(info.totalBytes))}</strong>
              <span class="v362-muted" style="margin-left:6px;">${L(`${info.storeCount} স্টোর · ${info.totalRecords} রেকর্ড`, `${info.storeCount} stores · ${info.totalRecords} records`)}</span>
            </div>
            <button type="button" class="v362-link-btn" id="v362-open-trash">${L('ট্র্যাশ ও আর্কাইভ ›', 'Trash Bin ›')}</button>
          </div>
          <div class="v362-st-bar" aria-hidden="true">
            ${segs.map((g) => `<span style="width:${Math.max(3, Math.round((g.bytes / tot) * 100))}%;background:${g.color};"></span>`).join('')}
          </div>
          <div class="v362-st-legend">
            ${info.groups.map((g) => `
              <div class="v362-stl-item">
                <i style="background:${g.color};"></i>
                <span>${esc(g.lbl)}</span>
                <b>${esc(fmtVaultBytes(g.bytes))}</b>
              </div>
            `).join('')}
          </div>
          ${info.quotaTotal > 0 ? `<div class="v362-muted" style="font-size:0.69rem;">${L('ডিভাইস ব্রাউজার কোটা:', 'Browser storage quota:')} ${esc(fmtVaultBytes(info.quotaUsed))} / ${esc(fmtVaultBytes(info.quotaTotal))}</div>` : ''}
          <div class="v362-opt-row">
            <div class="v362-opt-copy">
              <strong>${L('স্মার্ট রসিদ ছবি অপটিমাইজার', 'Smart Receipt Image Optimizer')}</strong>
              <small>${info.optimizableCount > 0
                ? L(`${info.optimizableCount}টি ভারী রসিদ (${fmtVaultBytes(info.optimizableBytes)}) রি-কম্প্রেস করে জায়গা বাঁচানো যাবে`, `${info.optimizableCount} heavy receipts (${fmtVaultBytes(info.optimizableBytes)}) can be compressed`)
                : L('সব রসিদ ছবি হালকা ও অপটিমাইজড আছে ✓', 'All receipt images are compact & optimized ✓')}</small>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="v362-opt-run" ${info.optimizableCount === 0 ? 'disabled' : ''}>${L('অপটিমাইজ', 'Optimize')}</button>
          </div>
        `;
        const bTrash = document.getElementById('v362-open-trash');
        if (bTrash) bTrash.onclick = () => { if (App.Vault && App.Vault.openStorageModal) App.Vault.openStorageModal(); };
        const bOpt = document.getElementById('v362-opt-run');
        if (bOpt) bOpt.onclick = async () => {
          bOpt.disabled = true;
          bOpt.textContent = L('চলছে...', 'Working...');
          await runSmartReceiptOptimizer();
          renderStorageSection();
        };
      };
      renderStorageSection();
    });
  }

  function openCloudBucketSmart() {
    openCloudVaultSubpage();
  }

  function openHealthBucketSmart() {
    openDiagnosticsSubpage();
  }

  function buildSettingsSearchIndex() {
    const signedIn = Boolean(App.CloudAuth && typeof App.CloudAuth.isSignedIn === 'function' && App.CloudAuth.isSignedIn());
    return [
      { id: 'profile', title: L('প্রোফাইল ও ফিন্যান্সিয়াল আইডেন্টিটি', 'Profile & Financial Identity'), sub: L('ছবি, নাম, জেলা, আয়/সঞ্চয় লক্ষ্য, পেমেন্ট নম্বর', 'Photo, name, goals, payment no'), kw: 'profile name photo bio district blood payment income goal প্রোফাইল ছবি নাম জেলা রক্ত পেমেন্ট আয় সঞ্চয়', ico: 'user', tone: 'blue', run: () => openProfileSubpage() },
      { id: 'qr_id', title: L('ডিজিটাল কন্টাক্ট ও ইমার্জেন্সি QR কার্ড', 'Digital Contact & Emergency QR Card'), sub: L('স্ক্যানযোগ্য কন্টাক্ট কার্ড ও জরুরি তথ্য শেয়ার', 'Scannable vCard QR & ICE info'), kw: 'qr card contact emergency blood share কার্ড কন্টাক্ট জরুরি', ico: 'idCard', tone: 'emerald', run: () => openDigitalIdentityCardModal() },
      { id: 'switcher', title: L('অ্যাকাউন্ট সুইচার ও লগইন', 'Quick Account Switcher & Login'), sub: L('অন্য জিমেইলে সুইচ, সংরক্ষিত অ্যাকাউন্ট ও লগআউট', 'Switch Gmail, saved accounts & safe sign out'), kw: 'switch account login sign in out gmail google লগইন লগআউট সুইচ অ্যাকাউন্ট জিমেইল', ico: 'swapArrows', tone: 'teal', run: () => (App.CloudAuth && App.CloudAuth.openQuickAccountSwitcher ? App.CloudAuth.openQuickAccountSwitcher() : openProfileSubpage()) },
      { id: 'devices', title: L('লগইন করা ডিভাইসসমূহ', "Active Devices (Where You're Logged In)"), sub: L('ফোন ও পিসি সেশন দেখুন বা রিমুভ করুন', 'View or sign out phone & PC sessions'), kw: 'devices session logged in phone pc ডিভাইস সেশন ফোন পিসি', ico: 'phone', tone: 'emerald', run: () => (signedIn && App.CloudAuth && App.CloudAuth.openDevicesView ? App.CloudAuth.openDevicesView() : (App.CloudAuth && App.CloudAuth.openAuthModal ? App.CloudAuth.openAuthModal('signin') : openCloudBucketSmart())) },
      { id: 'methods', title: L('লগইন মাধ্যম ও পাসওয়ার্ড', 'Sign-In Methods & Password'), sub: L('Google লিংক, পাসওয়ার্ড পরিবর্তন ও ইমেইল ভেরিফিকেশন', 'Google link, change password & verify email'), kw: 'password google link email verify methods পাসওয়ার্ড গুগল লিংক ইমেইল', ico: 'keyLock', tone: 'violet', run: () => (signedIn && App.CloudAuth && App.CloudAuth.openSignInMethodsView ? App.CloudAuth.openSignInMethodsView() : (App.CloudAuth && App.CloudAuth.openAuthModal ? App.CloudAuth.openAuthModal('signin') : openCloudBucketSmart())) },
      { id: 'cloud', title: L('ক্লাউড সিঙ্ক ও Google Drive ব্যাকআপ', 'Cloud Sync & Google Drive Backup'), sub: L('অটো সিঙ্ক, Drive ব্যাকআপ, রিস্টোর ও এক্সপোর্ট', 'Auto sync, Drive 15GB backup & restore'), kw: 'cloud sync backup restore drive json export ক্লাউড সিঙ্ক ব্যাকআপ রিস্টোর ড্রাইভ এক্সপোর্ট', ico: 'cloud', tone: 'teal', run: () => openCloudBucketSmart() },
      { id: 'e2ee', title: L('AES-256 এনক্রিপ্টেড ভল্ট', 'AES-256 Encrypted Vault'), sub: L('পাসওয়ার্ড-লকড জিরো-নলেজ ব্যাকআপ ফাইল', 'Password-protected encrypted backup'), kw: 'encrypt vault aes e2ee password backup ভল্ট এনক্রিপ্ট পাসওয়ার্ড', ico: 'shieldCheck', tone: 'violet', run: () => (App.V35 && App.V35.openE2eeVault ? App.V35.openE2eeVault() : openCloudBucketSmart()) },
      { id: 'storage22', title: L('২২-স্টোর স্টোরেজ অ্যানালাইজার ও রসিদ অপটিমাইজার', '22-Store Storage Analyzer & Receipt Optimizer'), sub: L('ডেটাবেস সাইজ ব্রেকডাউন ও ছবি কম্প্রেসর', 'IndexedDB breakdown & receipt compression'), kw: 'storage size indexeddb receipt compress optimize image স্টোরেজ সাইজ রসিদ ছবি কম্প্রেস', ico: 'activity', tone: 'blue', run: () => openCloudVaultSubpage() },
      { id: 'dryrun', title: L('ড্রাই-রান রিস্টোর ও অফলাইন ব্যাকআপ', 'Dry-Run Restore & Offline Backup'), sub: L('রিস্টোরের আগে ফাইলের হিসাব সংখ্যা যাচাই করুন', 'Preview backup record counts before restoring'), kw: 'restore dry run json import backup রিস্টোর ব্যাকআপ ফাইল', ico: 'upload', tone: 'emerald', run: () => openCloudVaultSubpage() },
      { id: 'factory', title: L('সুরক্ষিত ফ্যাক্টরি রিসেট (ডেঞ্জার জোন)', 'Protected Factory Reset (Danger Zone)'), sub: L('DELETE টাইপ-কনফার্মেশনসহ লোকাল ডেটা রিসেট', 'Type DELETE to wipe local device safely'), kw: 'factory reset wipe delete clear danger ফ্যাক্টরি রিসেট ডিলিট মুছুন', ico: 'trash', tone: 'rose', run: () => openProtectedFactoryResetModal() },
      { id: 'ledgers', title: L('হিসাব খাতা ও অ্যাকাউন্ট সেটিংস', 'Ledgers & Account Settings'), sub: L('একাধিক খাতা, জের, বকেয়া, কারেন্সি ও অফলাইন সুইচ', 'Multi-ledger, carry-forward, currency & offline'), kw: 'ledger account currency wallet offline carry forward খাতা হিসাব মুদ্রা ওয়ালেট অফলাইন জের', ico: 'sliders', tone: 'blue', run: () => openAccountSettingsSubpage() },
      { id: 'wallets', title: L('ওয়ালেট ম্যানেজার (ক্যাশ/বিকাশ/ব্যাংক)', 'Wallets Manager'), sub: L('নতুন ওয়ালেট যোগ বা শুরুর ব্যালেন্স আপডেট', 'Add wallets or adjust opening balance'), kw: 'wallet bkash nagad cash bank balance ওয়ালেট বিকাশ নগদ ব্যাংক ব্যালেন্স', ico: 'walletMini', tone: 'emerald', run: () => (App.UI && App.UI.openWalletsModal ? App.UI.openWalletsModal() : openAccountSettingsSubpage()) },
      { id: 'appearance', title: L('ডিজাইন, থিম ও ফন্ট', 'Appearance, Theme & Typography'), sub: L('লাইট, ডার্ক, AMOLED, অ্যাকসেন্ট, ফন্ট ও উইজেট', 'Light, Dark, AMOLED, accent, font & widgets'), kw: 'theme dark light amoled color accent font size widget থিম ডার্ক লাইট রঙ ফন্ট উইজেট ডিজাইন', ico: 'palette', tone: 'violet', run: () => openAppearanceSubpage() },
      { id: 'density', title: L('কার্ড ডেনসিটি, ব্যাটারি সেভার ও সেটিংস প্রিসেট', 'Card Density, Battery Saver & Settings Preset'), sub: L('কম্প্যাক্ট/প্রশস্ত লেআউট, রিডিউস মোশন ও প্রিসেট এক্সপোর্ট', 'Compact/spacious density, reduced motion & presets'), kw: 'density compact spacious battery motion preset export reset ডেনসিটি কম্প্যাক্ট ব্যাটারি মোশন প্রিসেট', ico: 'sparkles', tone: 'violet', run: () => openAppearanceSubpage() },
      { id: 'numeral', title: L('সংখ্যা স্ক্রিপ্ট (০১২৩/0123), মুদ্রা ও নাম্বার ফরম্যাট', 'Numerals (০১২৩/0123), Currency & Grouping'), sub: L('স্বাধীন ডিজিট, লাখ/কোটি বনাম আন্তর্জাতিক ফরম্যাট ও সপ্তাহ শুরু', 'Independent digits, South Asian vs Intl grouping & week start'), kw: 'digit numeral bangla english format lakh million week start সংখ্যা ডিজিট লাখ কোটি সপ্তাহ', ico: 'globe', tone: 'amber', run: () => openLanguageSubpage() },
      { id: 'language', title: L('ভাষা নির্বাচন (বাংলা / English)', 'Language (Bengali / English)'), sub: L('অ্যাপের ভাষা পরিবর্তন করুন', 'Switch app interface language'), kw: 'language bangla english translate ভাষা বাংলা ইংরেজি', ico: 'globe', tone: 'amber', run: () => openLanguageSubpage() },
      { id: 'currency', title: L('মুদ্রা ও এক্সচেঞ্জ কনভার্টার', 'Currency & Live Converter'), sub: L('৳ BDT, $ USD, ₹ INR, € EUR কনভার্টার', 'Switch currency symbol & convert rates'), kw: 'currency bdt usd taka symbol dollar মুদ্রা টাকা ডলার', ico: 'coins', tone: 'amber', run: () => (App.V35 && App.V35.openCurrency ? App.V35.openCurrency() : openAccountSettingsSubpage()) },
      { id: 'security', title: L('পিন লক, ফিঙ্গারপ্রিন্ট ও প্রাইভেসি', 'PIN Lock, Biometric & Privacy'), sub: L('৪-সংখ্যার পিন, বায়োমেট্রিক ও ডিকয় পিন', '4-digit PIN, fingerprint & decoy vault'), kw: 'pin lock fingerprint biometric privacy decoy security পিন লক ফিঙ্গারপ্রিন্ট প্রাইভেসি সিকিউরিটি', ico: 'shieldCheck', tone: 'emerald', run: () => openSecuritySubpage() },
      { id: 'reccodes', title: L('ইমার্জেন্সি রিকভারি কোড (৬টি)', 'Emergency Recovery Codes (6)'), sub: L('পিন ভুলে গেলে ওয়ান-টাইম আনলক কোড তৈরি ও কপি', 'Generate & save 6 one-time unlock codes'), kw: 'recovery code emergency unlock backup pin রিকভারি কোড জরুরি পিন', ico: 'keyLock', tone: 'amber', run: () => openRecoveryCodesModal() },
      { id: 'autolock', title: L('অটো-লক টাইমার ও ব্যাকগ্রাউন্ড প্রাইভেসি শিল্ড', 'Auto-Lock Timer & Background Privacy Shield'), sub: L('অ্যাপ সুইচারে ব্যালেন্স লুকানো ও অটো পিন লক', 'Hide balances in app switcher & auto re-lock'), kw: 'autolock shield blur background timer privacy অটো লক শিল্ড ব্যাকগ্রাউন্ড প্রাইভেসি', ico: 'shieldCheck', tone: 'teal', run: () => openSecuritySubpage() },
      { id: 'shortcuts', title: L('পিসি কিবোর্ড শর্টকাট ও অটো-রিপেয়ার', 'PC Keyboard Shortcuts & DB Auto-Repair'), sub: L('Ctrl+K, Alt+N, Alt+S ও ডেটাবেস হেলথ ডিবাগ রিপোর্ট', 'Keyboard shortcuts, self-healer & debug copy'), kw: 'keyboard shortcut ctrl alt repair debug diagnostic কিবোর্ড শর্টকাট রিপেয়ার ডিবাগ', ico: 'wrench', tone: 'blue', run: () => openDiagnosticsSubpage() },
      { id: 'health', title: L('হেলথ, স্পিড ও ডেটাবেস রিপেয়ার', 'Health, Speed & Diagnostics'), sub: L('অটো-রিপেয়ার, অপ্টিমাইজার ও ক্র্যাশ লগ', 'Self-healer, storage & crash logs'), kw: 'health speed repair diagnostic storage cache crash হেলথ স্পিড রিপেয়ার ক্যাশ স্টোরেজ', ico: 'activity', tone: 'teal', run: () => openHealthBucketSmart() },
      { id: 'reminders', title: L('দৈনিক রিমাইন্ডার ও নীতিমালা', 'Daily Reminders & Privacy Policy'), sub: L('নোটিফিকেশন সময় ও প্রাইভেসি পলিসি', 'Daily alert time & privacy policy'), kw: 'reminder notification alert time policy রিমাইন্ডার নোটিফিকেশন সময় নীতিমালা', ico: 'bell', tone: 'amber', run: () => openRemindersSubpage() },
      { id: 'mcard', title: L('মাসিক রিপোর্ট কার্ড (শেয়ার)', 'Monthly Report Card'), sub: L('আয়-ব্যয় ও সঞ্চয়ের ছবি সেভ বা শেয়ার', 'Save or share monthly summary PNG'), kw: 'report card monthly summary share png রিপোর্ট কার্ড মাসিক শেয়ার', ico: 'sparkles', tone: 'blue', run: () => openMonthlyReportCardOverlay() },
      { id: 'whatsnew', title: L('নতুন কী আছে (Release Notes)', "What's New in Ortho Lipi"), sub: L('সর্বশেষ আপডেটের নতুন ফিচারসমূহ', 'Explore latest version highlights'), kw: 'whats new version update changelog আপডেট ভার্সন নতুন', ico: 'rocket', tone: 'violet', run: () => openWhatsNewModal() },
      { id: 'share', title: L('বন্ধুদের সাথে অ্যাপ শেয়ার করুন', 'Share App with Friends'), sub: L('অফিশিয়াল ডাউনলোড লিংক পাঠান', 'Share official download link'), kw: 'share app friend apk link শেয়ার বন্ধু লিংক', ico: 'share2', tone: 'emerald', run: () => shareLatestOneClickApkLink() },
      { id: 'feedback', title: L('মতামত, বাগ রিপোর্ট ও সাপোর্ট', 'Feedback, Bug Report & Support'), sub: L('সরাসরি ডেভেলপারকে জানান', 'Send feedback or contact developer'), kw: 'feedback bug support contact developer মতামত বাগ রিপোর্ট সাপোর্ট ডেভেলপার', ico: 'message', tone: 'violet', run: () => openFeedbackModal() }
    ];
  }

  function renderCalmSettingsHubOnly() {
    const hub = document.getElementById('v30-settings-hub');
    if (!hub) return;

    const st = (S() && S().settings) || {};
    const p = getProfileExt();
    const pct = computeProfileCompletion(p);
    const displayName = p.name || L('ব্যবহারকারী', 'User');
    const initial = displayName.slice(0, 1).toUpperCase();
    const esc = (s) => U().escapeHtml(String(s || ''));

    const signedIn = Boolean(App.CloudAuth && typeof App.CloudAuth.isSignedIn === 'function' && App.CloudAuth.isSignedIn());
    const syncSt = (App.CloudSync && typeof App.CloudSync.getStatus === 'function') ? (App.CloudSync.getStatus() || {}) : {};
    const pendCnt = Number(syncSt.pendingChanges || 0);
    const savedCount = (App.CloudAuth && typeof App.CloudAuth.getSavedAccounts === 'function') ? App.CloudAuth.getSavedAccounts().length : 0;

    const themeMode = st.themeMode || (st.theme === 'dark' ? 'dark' : 'light');
    const themeLabel = themeMode === 'amoled' ? 'AMOLED'
      : (themeMode === 'dark' ? L('ডার্ক', 'Dark')
        : (themeMode === 'system' ? L('অটো', 'Auto') : L('লাইট', 'Light')));
    const curAcc = (S() && Array.isArray(S().accounts))
      ? (S().accounts.find((a) => a.id === S().activeAccountId) || S().accounts[0])
      : null;
    const activeLedgerName = (curAcc && curAcc.name) ? curAcc.name : L('মূল খাতা', 'Main Ledger');
    const curSym = getCurrencySym();

    const secScore = computeRealSecurityScore().score;
    const totalTx = (S() && Array.isArray(S().transactions)) ? S().transactions.length : 0;
    const syncShortLbl = !signedIn
      ? L('অফলাইন', 'Local')
      : (!navigator.onLine ? L('অফলাইন', 'Offline') : (pendCnt > 0 ? L(`${pendCnt} পেন্ডিং`, `${pendCnt} pending`) : L('সিঙ্কড', 'Synced')));
    const syncToneCls = !signedIn ? 'is-muted' : (!navigator.onLine || pendCnt > 0 ? 'is-warn' : 'is-ok');

    hub.innerHTML = `
      <!-- 0. Universal Settings Search Bar -->
      <div class="v361-hub-search-wrap">
        <div class="v361-hub-search-pill">
          ${makeSvg(EXTRA_SVG_PATHS.search, '')}
          <input type="search" id="v361-set-search" class="v361-hub-search-inp" autocomplete="off"
            placeholder="${L('সেটিংস খুঁজুন (পিন, ড্রাইভ, ফন্ট, ভাষা, খাতা)...', 'Search settings (PIN, Drive, font, language)...')}" />
          <button type="button" id="v361-set-search-clr" class="v303-search-clear" aria-label="Clear">×</button>
        </div>
        <div id="v361-set-search-res" class="v361-search-res hidden"></div>
      </div>

      <div id="v361-hub-default-body">
        <!-- 1. Meta/YouTube-Style Identity Hero Card + 1-Tap Account Switcher -->
        <div class="v361-id-hero">
          <button type="button" class="v361-idh-main" id="v303-hub-profile">
            <div class="v303-avatar v361-idh-av">
              ${renderAvatarInner(p, initial)}
              <i class="v361-sw-dot ${signedIn ? (navigator.onLine ? 'is-on' : 'is-warn') : 'is-off'}"></i>
            </div>
            <div class="v361-idh-copy">
              <div class="v361-idh-title">
                <span>${esc(displayName)}</span>
                <span class="v303-badge-soft">${pct}%</span>
              </div>
              <div class="v361-idh-sub">${esc(p.email || L('প্রোফাইল, লক্ষ্য ও ডিজিটাল QR কার্ড সাজান', 'Edit profile, goals & digital QR card'))}</div>
            </div>
          </button>
          <button type="button" class="v361-idh-switch" id="v361-hub-switcher" title="${L('অ্যাকাউন্ট সুইচ করুন', 'Switch Account')}" aria-label="${L('অ্যাকাউন্ট সুইচ করুন', 'Switch Account')}">
            ${makeSvg(EXTRA_SVG_PATHS.swapArrows, '')}
            ${savedCount > 1 ? `<span>${savedCount}</span>` : ''}
          </button>
        </div>

        <!-- 2. Live 3-Pill Status Dashboard -->
        <div class="v361-status-strip">
          <button type="button" class="v361-st-pill ${syncToneCls}" id="v361-pill-sync">
            <span class="v361-stp-k">${L('ক্লাউড সিঙ্ক', 'Cloud Sync')}</span>
            <strong class="v361-stp-v">${esc(syncShortLbl)}</strong>
          </button>
          <button type="button" class="v361-st-pill ${secScore >= 60 ? 'is-ok' : 'is-warn'}" id="v361-pill-sec">
            <span class="v361-stp-k">${L('সিকিউরিটি', 'Security')}</span>
            <strong class="v361-stp-v">${secScore}%</strong>
          </button>
          <button type="button" class="v361-st-pill is-info" id="v361-pill-data">
            <span class="v361-stp-k">${L('মোট হিসাব', 'Records')}</span>
            <strong class="v361-stp-v">${totalTx}</strong>
          </button>
        </div>

        <!-- Group 1: Cloud, Devices & Accounts Center -->
        <div class="v303-group">
          <button type="button" class="v303-row" id="v303-hub-cloud">
            <span class="v303-row-ico v303-ico-teal">${makeSvg(EXTRA_SVG_PATHS.cloud, '')}</span>
            <div class="v303-row-main">
              <div class="v303-row-line">
                <span class="v303-row-title">${L('ক্লাউড সিঙ্ক ও ব্যাকআপ', 'Cloud Sync & Backup')}</span>
                <span class="v303-badge-soft ${signedIn ? 'v303-badge-ok' : 'v303-badge-info'}">${signedIn ? esc(syncShortLbl) : L('লগইন', 'Sign in')}</span>
              </div>
              <span class="v303-row-sub">${L('Google Drive ব্যাকআপ, রিস্টোর ও AES-256 ভল্ট', 'Google Drive backup, restore & encrypted vault')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v361-hub-devices">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.phone, '')}</span>
            <div class="v303-row-main">
              <div class="v303-row-line">
                <span class="v303-row-title">${L('অ্যাকাউন্ট সুইচার ও ডিভাইসসমূহ', 'Accounts & Logged-In Devices')}</span>
                ${savedCount > 0 ? `<span class="v303-badge-soft">${savedCount}</span>` : ''}
              </div>
              <span class="v303-row-sub">${L('জিমেইল সুইচ, সক্রিয় সেশন ও লগইন মাধ্যম', 'Switch Gmail, manage sessions & sign-in methods')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>
        </div>

        <!-- Group 2: Account Settings, Appearance & Language -->
        <div class="v303-group">
          <button type="button" class="v303-row" id="v303-hub-account">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.sliders, '')}</span>
            <div class="v303-row-main">
              <div class="v303-row-line">
                <span class="v303-row-title">${L('অ্যাকাউন্ট ও অ্যাপ সেটিংস', 'Account & Ledger Settings')}</span>
                <span class="v303-badge-soft">${esc(activeLedgerName.slice(0, 14))}</span>
              </div>
              <span class="v303-row-sub">${L('খাতা, কারেন্সি, অফলাইন সুইচ ও ব্যবহারবিধি', 'Ledgers, wallets, preferences & guide')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v303-hub-appearance">
            <span class="v303-row-ico v303-ico-violet">${makeSvg(EXTRA_SVG_PATHS.palette, '')}</span>
            <div class="v303-row-main">
              <div class="v303-row-line">
                <span class="v303-row-title">${L('ডিজাইন, থিম ও ফন্ট', 'Appearance & Font')}</span>
                <span class="v303-badge-soft v303-badge-info">${esc(themeLabel)}</span>
              </div>
              <span class="v303-row-sub">${L('লাইট, ডার্ক, AMOLED, রঙ ও ফন্ট সাইজ', 'Theme mode, accent color & typography')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v303-hub-lang">
            <span class="v303-row-ico v303-ico-amber">${makeSvg(EXTRA_SVG_PATHS.globe, '')}</span>
            <div class="v303-row-main">
              <div class="v303-row-line">
                <span class="v303-row-title">${L('ভাষা ও মুদ্রা', 'Language & Region')}</span>
                <span class="v303-badge-soft">${isEn() ? 'English' : 'বাংলা'} · ${esc(curSym)}</span>
              </div>
              <span class="v303-row-sub">${L('বাংলা / English ও সংখ্যার ফরম্যাট', 'Interface language & currency format')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>
        </div>

        <!-- Group 3: Security & Diagnostics -->
        <div class="v303-group">
          <button type="button" class="v303-row" id="v303-hub-security">
            <span class="v303-row-ico v303-ico-emerald">${makeSvg(EXTRA_SVG_PATHS.shieldCheck, '')}</span>
            <div class="v303-row-main">
              <div class="v303-row-line">
                <span class="v303-row-title">${L('লগইন ও সিকিউরিটি', 'Login & Security')}</span>
                ${secScore > 0 ? `<span class="v303-badge-soft ${secScore >= 60 ? 'v303-badge-ok' : ''}">${secScore}%</span>` : ''}
              </div>
              <span class="v303-row-sub">${L('পিন লক, ফিঙ্গারপ্রিন্ট ও প্রাইভেসি', 'PIN lock, fingerprint & privacy vault')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v303-hub-health">
            <span class="v303-row-ico v303-ico-teal">${makeSvg(EXTRA_SVG_PATHS.activity, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('হেলথ, স্পিড ও ডেটাবেস রিপেয়ার', 'Health, Speed & Diagnostics')}</span>
              <span class="v303-row-sub">${L('অটো-রিপেয়ার, অপ্টিমাইজার ও ক্র্যাশ লগ', 'Self-healer, optimizer & crash log')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>
        </div>

        <!-- Group 4: Reminders, Share & About -->
        <div class="v303-group">
          <button type="button" class="v303-row" id="v303-hub-reminders">
            <span class="v303-row-ico v303-ico-amber">${makeSvg(EXTRA_SVG_PATHS.bell, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('দৈনিক রিমাইন্ডার ও নীতিমালা', 'Reminders & Policy')}</span>
              <span class="v303-row-sub">${L('নোটিফিকেশন সময়, নীতিমালা ও ডেভেলপার', 'Daily alert time, privacy & developer')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v303-hub-share">
            <span class="v303-row-ico v303-ico-emerald">${makeSvg(EXTRA_SVG_PATHS.share2, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('বন্ধুদের সাথে অ্যাপ শেয়ার করুন', 'Share App with Friends')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v310-hub-rating">
            <span class="v303-row-ico v303-ico-amber">${makeSvg(EXTRA_SVG_PATHS.star, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('রেটিং, রিভিউ ও সাপোর্ট', 'Ratings, Reviews & Support')}</span>
              <span class="v303-row-sub">${L('রেটিং দিন • ফিচার ভোট • সরাসরি যোগাযোগ', 'Rate app • Vote features • Contact developer')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v303-hub-mcard">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.award || EXTRA_SVG_PATHS.sparkles, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('মাসিক রিপোর্ট কার্ড', 'Monthly Report Card')}</span>
              <span class="v303-row-sub">${L('আয়-ব্যয় ও সঞ্চয়ের ছবি সেভ বা শেয়ার করুন', 'Save or share a clean monthly summary card')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v303-hub-feedback">
            <span class="v303-row-ico v303-ico-violet">${makeSvg(EXTRA_SVG_PATHS.message, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('মতামত ও বাগ রিপোর্ট', 'Feedback & Bug Report')}</span>
              <span class="v303-row-sub">${L('পরামর্শ দিন বা কোনো সমস্যা সরাসরি জানান', 'Share ideas or report an issue directly')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v303-hub-dev">
            <span class="v303-row-ico v303-ico-slate">${makeSvg(EXTRA_SVG_PATHS.infoCircle, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('ডেভেলপার পরিচিতি ও সাপোর্ট', 'About Developer & Support')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>
        </div>
      </div>
    `;

    /* Universal Settings Search Binding */
    const sInp = document.getElementById('v361-set-search');
    const sClr = document.getElementById('v361-set-search-clr');
    const sRes = document.getElementById('v361-set-search-res');
    const defBody = document.getElementById('v361-hub-default-body');
    const sIndex = buildSettingsSearchIndex();

    const runSettingsSearch = () => {
      const q = String((sInp && sInp.value) || '').trim().toLowerCase();
      if (sClr) sClr.classList.toggle('show', Boolean(q));
      if (!q) {
        if (sRes) { sRes.classList.add('hidden'); sRes.innerHTML = ''; }
        if (defBody) defBody.classList.remove('hidden');
        return;
      }
      if (defBody) defBody.classList.add('hidden');
      const hits = sIndex.filter((it) => `${it.title} ${it.sub} ${it.kw}`.toLowerCase().includes(q));
      if (!sRes) return;
      sRes.classList.remove('hidden');
      if (!hits.length) {
        sRes.innerHTML = `<div class="v361-sr-empty">${L(`"${q}" নামে কোনো সেটিংস পাওয়া যায়নি`, `No settings matched "${q}"`)}</div>`;
        return;
      }
      sRes.innerHTML = `<div class="v303-group">${hits.map((it, idx) => `
        <button type="button" class="v303-row" data-sr-idx="${idx}">
          <span class="v303-row-ico v303-ico-${it.tone}">${makeSvg(EXTRA_SVG_PATHS[it.ico] || EXTRA_SVG_PATHS.sliders, '')}</span>
          <div class="v303-row-main">
            <span class="v303-row-title">${esc(it.title)}</span>
            <span class="v303-row-sub">${esc(it.sub)}</span>
          </div>
          <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
        </button>
      `).join('')}</div>`;
      sRes.querySelectorAll('[data-sr-idx]').forEach((b) => {
        b.onclick = () => {
          const item = hits[Number(b.getAttribute('data-sr-idx'))];
          if (item && typeof item.run === 'function') item.run();
        };
      });
    };
    if (sInp) sInp.oninput = runSettingsSearch;
    if (sClr) sClr.onclick = () => { if (sInp) { sInp.value = ''; sInp.focus(); } runSettingsSearch(); };

    /* Core Hub Row Bindings */
    document.getElementById('v303-hub-profile').onclick = () => openProfileSubpage();
    document.getElementById('v361-hub-switcher').onclick = () => {
      U().haptic(8);
      if (App.CloudAuth && typeof App.CloudAuth.openQuickAccountSwitcher === 'function') {
        App.CloudAuth.openQuickAccountSwitcher();
      } else {
        openCloudBucketSmart();
      }
    };
    document.getElementById('v361-pill-sync').onclick = () => openCloudBucketSmart();
    document.getElementById('v361-pill-sec').onclick = () => openSecuritySubpage();
    document.getElementById('v361-pill-data').onclick = () => openHealthBucketSmart();

    document.getElementById('v303-hub-cloud').onclick = () => openCloudBucketSmart();
    document.getElementById('v361-hub-devices').onclick = () => {
      if (App.CloudAuth && typeof App.CloudAuth.openQuickAccountSwitcher === 'function') {
        App.CloudAuth.openQuickAccountSwitcher();
      } else {
        openCloudBucketSmart();
      }
    };
    document.getElementById('v303-hub-account').onclick = () => openAccountSettingsSubpage();
    document.getElementById('v303-hub-appearance').onclick = () => openAppearanceSubpage();
    document.getElementById('v303-hub-lang').onclick = () => openLanguageSubpage();
    document.getElementById('v303-hub-security').onclick = () => openSecuritySubpage();
    document.getElementById('v303-hub-health').onclick = () => openHealthBucketSmart();
    document.getElementById('v303-hub-reminders').onclick = () => openRemindersSubpage();
    document.getElementById('v303-hub-share').onclick = () => shareLatestOneClickApkLink();
    const rateBtn = document.getElementById('v310-hub-rating');
    if (rateBtn) {
      rateBtn.onclick = () => {
        if (App.CommunityAdmin && typeof App.CommunityAdmin.openHub === 'function') App.CommunityAdmin.openHub('reviews');
        else openFeedbackModal();
      };
    }
    const mcardBtn = document.getElementById('v303-hub-mcard');
    if (mcardBtn) mcardBtn.onclick = () => openMonthlyReportCardOverlay();
    const fbBtn = document.getElementById('v303-hub-feedback');
    if (fbBtn) fbBtn.onclick = () => openFeedbackModal();
    document.getElementById('v303-hub-dev').onclick = () => {
      if (App.Finish && typeof App.Finish.openDeveloperModal === 'function') App.Finish.openDeveloperModal();
      else openFeedbackModal();
    };
  }

  function reorganizeSettingsIntoGroups() {
    const more = document.getElementById('view-more');
    if (!more || isReorgSettings) return;
    isReorgSettings = true;
    try {
      let hub = document.getElementById('v30-settings-hub');
      let host = document.getElementById('v30-settings-legacy-host');
      if (!hub) {
        hub = document.createElement('div');
        hub.id = 'v30-settings-hub';
        hub.className = 'no-translate';
        more.insertBefore(hub, more.firstChild);
      }
      if (!host) {
        host = document.createElement('div');
        host.id = 'v30-settings-legacy-host';
        more.appendChild(host);
      }

      /* Collect newly injected direct children from legacy / async modules */
      const freshDirect = Array.from(more.children).filter((child) =>
        child.id !== 'v30-settings-hub'
        && child.id !== 'v30-settings-legacy-host'
        && child.id !== 'v30-version-bar'
        && child.id !== 'v28-version-footer'
      );

      /* If renderMore() just re-rendered a full batch (3+ cards), clear old duplicates in host first! */
      if (freshDirect.length >= 3 && !activeSubpageBucket) {
        host.innerHTML = '';
      }

      const cardSig = (el) => {
        if (!el) return '';
        if (el.id) return `id:${el.id}`;
        const head = el.querySelector('.card-title, .section-title, h2, h3, .setting-title');
        const headTxt = head ? (head.textContent || '').trim().toLowerCase() : '';
        const norm = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 90);
        return `${headTxt}|${norm}`;
      };

      const existingSigs = new Set();
      const mountedNow = activeSubpageBucket
        ? Array.from(document.querySelectorAll('#v30-subpage-body [data-v303-legacy-card="1"]'))
        : [];
      mountedNow.forEach((c) => existingSigs.add(cardSig(c)));
      Array.from(host.children).forEach((c) => {
        const sig = cardSig(c);
        if (sig && existingSigs.has(sig)) c.remove();
        else if (sig) existingSigs.add(sig);
      });

      freshDirect.forEach((child) => {
        const sig = cardSig(child);
        if (sig && existingSigs.has(sig)) {
          child.remove();
          return;
        }
        if (sig) existingSigs.add(sig);
        child.setAttribute('data-v303-legacy-card', '1');
        host.appendChild(child);
      });

      /* Re-classify deduplicated legacy cards into clean buckets */
      settingsBuckets = { cloud: [], account: [], security: [], health: [], reminders: [] };
      const allLegacy = mountedNow.concat(Array.from(host.children));

      allLegacy.forEach((card) => {
        const b = classifyLegacyCard(card);
        if (b !== 'skip' && settingsBuckets[b]) {
          settingsBuckets[b].push(card);
        }
      });

      /* Ensure footer bar always stays cleanly at the very bottom (only move if NOT already last!) */
      const verBar = document.getElementById('v30-version-bar');
      if (verBar && verBar !== more.lastElementChild) more.appendChild(verBar);

      renderCalmSettingsHubOnly();

      /* If an async module just added a card to the currently open bucket subpage, mount it live */
      if (activeSubpageBucket && settingsBuckets[activeSubpageBucket]) {
        const subBody = document.getElementById('v30-subpage-body');
        if (subBody) {
          settingsBuckets[activeSubpageBucket].forEach((node) => {
            if (node.parentNode !== subBody) {
              node.style.display = '';
              subBody.appendChild(node);
            }
          });
        }
      }

      /* Watch #view-more ONLY for genuinely new async cards (prevents 60fps infinite re-render that killed PC clicks!) */
      if (!settingsObserver) {
        settingsObserver = new MutationObserver(() => {
          if (isReorgSettings) return;
          const hasFresh = Array.from(more.children).some((ch) =>
            ch.id !== 'v30-settings-hub'
            && ch.id !== 'v30-settings-legacy-host'
            && ch.id !== 'v30-version-bar'
            && ch.id !== 'v28-version-footer'
          );
          const vb = document.getElementById('v30-version-bar');
          if (hasFresh || (vb && vb.parentNode === more && vb !== more.lastElementChild)) {
            requestAnimationFrame(() => reorganizeSettingsIntoGroups());
          }
        });
        settingsObserver.observe(more, { childList: true });
      }
    } finally {
      if (settingsObserver) { try { settingsObserver.takeRecords(); } catch (_) {} }
      isReorgSettings = false;
    }
  }


  /* =========================================================
     11. PHASE 2 (v3.0.3): CALM HOME LEDGER + SMART ENTRY
         • Clean Reference-Style Home Summary Card (Today / Month / Total)
         • Live Search + Date-Grouped Transactions + Daily Mini Totals
         • Smart Account Settings (Auto-Category, Monthly Carry-Over, Dues)
         • 3-Second Entry: Auto-Category + Frequent Chips + Inline Calc
         • Quick Row Action Sheet (Edit / Duplicate / Delete with 5s Undo)
     ========================================================= */
  const LEDGER_PREFS_KEY = 'ortholipi_v303_ledger_prefs';
  const DEFAULT_LEDGER_PREFS = {
    calmHomeLedger: true,
    autoCategory: true,
    carryOverLastMonth: false,
    remainingAsIncome: true,
    duesInSummary: false,
    inlineCalc: true
  };

  let homePeriod = 'month'; // 'today' | 'month' | 'total'
  let homeMonthYM = '';
  let homeSearchQuery = '';
  let homeWalletFilter = 'all';
  let homeTypeFilter = 'all';
  let homeRenderLimit = 70;
  let homeObserver = null;
  let isHomeReorg = false;
  let lastUndoTx = null;
  let undoTimer = null;

  function getLedgerPrefs() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(LEDGER_PREFS_KEY) || '{}') || {}; } catch (_) {}
    return Object.assign({}, DEFAULT_LEDGER_PREFS, saved);
  }

  function saveLedgerPref(key, val) {
    const cur = getLedgerPrefs();
    cur[key] = val;
    try { localStorage.setItem(LEDGER_PREFS_KEY, JSON.stringify(cur)); } catch (_) {}
    return cur;
  }

  function injectPhase2CalmLedgerStyles() {
    if (document.getElementById('v303-phase2-ledger-style')) return;
    const st = document.createElement('style');
    st.id = 'v303-phase2-ledger-style';
    st.textContent = `
      #v303-home-legacy-host.v303-hidden {
        display: none !important;
      }
      #v303-calm-home {
        display: flex;
        flex-direction: column;
        gap: 13px;
        padding: 4px 0 116px;
      }

      /* Summary Card (Reference Calm Ledger Style) */
      .v303-sum-card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 18px;
        padding: 13px 14px 15px;
        box-shadow: var(--v303-shadow);
      }
      .v303-period-bar {
        display: grid;
        grid-template-columns: 1fr 1.15fr 1fr;
        gap: 7px;
        background: var(--surface-2);
        padding: 4px;
        border-radius: 13px;
      }
      .v303-period-btn {
        border: none;
        background: transparent;
        color: var(--text);
        font-size: 0.86rem;
        font-weight: 500;
        padding: 8px 6px;
        border-radius: 10px;
        cursor: pointer;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .v303-period-btn.active {
        background: #2563eb;
        color: #ffffff;
        font-weight: 600;
        box-shadow: 0 2px 6px rgba(37, 99, 235, 0.24);
      }
      html[data-theme="dark"] .v303-period-btn.active {
        background: #3b82f6;
        color: #ffffff;
      }

      .v303-month-nav {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 10px;
        padding: 0 2px;
      }
      .v303-month-step {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .v303-mini-icon-btn {
        width: 30px;
        height: 30px;
        border-radius: 9px;
        border: 1px solid var(--border);
        background: var(--surface-2);
        color: var(--text-muted);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }
      .v303-mini-icon-btn:active {
        opacity: 0.72;
      }
      .v303-mini-icon-btn svg {
        width: 15px;
        height: 15px;
      }
      .v303-month-label {
        font-size: 0.82rem;
        font-weight: 500;
        color: var(--text-muted);
        padding: 0 6px;
      }

      .v303-sum-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        margin-top: 14px;
        text-align: center;
      }
      .v303-sum-col {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        min-width: 0;
      }
      .v303-sum-lbl {
        font-size: 0.8rem;
        font-weight: 500;
      }
      .v303-sum-val {
        font-size: 1.02rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
      }
      .v303-c-inc { color: var(--income, #16a34a); }
      .v303-c-exp { color: var(--expense, #dc2626); }
      .v303-c-rem { color: #2563eb; }
      html[data-theme="dark"] .v303-c-rem { color: #60a5fa; }

      .v303-sum-meta {
        margin-top: 10px;
        padding-top: 8px;
        border-top: 1px solid var(--v303-divider);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-size: 0.73rem;
        color: var(--text-muted);
      }
      .v303-meta-chip {
        background: var(--surface-2);
        padding: 2px 8px;
        border-radius: 999px;
      }

      /* Live Search Bar */
      .v303-search-wrap {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 4px 12px;
        display: flex;
        align-items: center;
        gap: 9px;
        box-shadow: var(--v303-shadow);
      }
      .v303-search-wrap svg {
        width: 18px;
        height: 18px;
        color: var(--text-muted);
        flex-shrink: 0;
      }
      #v303-home-search {
        flex: 1;
        min-width: 0;
        height: 38px;
        border: none;
        outline: none;
        background: transparent;
        color: var(--text);
        font-size: 0.92rem;
        font-weight: 400;
      }
      #v303-home-search::placeholder {
        color: var(--text-muted);
        opacity: 0.8;
      }
      .v303-search-clear {
        border: none;
        background: var(--surface-2);
        color: var(--text-muted);
        width: 24px;
        height: 24px;
        border-radius: 999px;
        font-size: 0.9rem;
        line-height: 1;
        display: none;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }
      .v303-search-clear.show {
        display: inline-flex;
      }

      /* Date-Grouped Ledger List */
      #v303-ledger-list {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .v303-day-block {
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .v303-day-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 0 4px;
        font-size: 0.77rem;
        color: var(--text-muted);
      }
      .v303-day-date {
        font-weight: 500;
        white-space: nowrap;
      }
      .v303-day-totals {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .v303-day-card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 15px;
        overflow: hidden;
        box-shadow: var(--v303-shadow);
      }
      .v303-tx-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 10px 12px 14px;
        position: relative;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        transition: background 0.14s ease;
      }
      .v303-tx-row:active {
        background: var(--surface-2);
      }
      .v303-tx-row + .v303-tx-row::before {
        content: '';
        position: absolute;
        top: 0;
        left: 14px;
        right: 14px;
        height: 1px;
        background: var(--v303-divider);
      }
      .v303-tx-left {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .v303-tx-title {
        font-size: 0.93rem;
        font-weight: 500;
        color: var(--text);
        line-height: 1.32;
        word-break: break-word;
      }
      .v303-tx-sub {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.76rem;
        color: var(--text-muted);
      }
      .v303-type-dot {
        width: 19px;
        height: 19px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .v303-type-dot svg {
        width: 12px;
        height: 12px;
        stroke-width: 2.5;
      }
      .v303-type-dot.inc {
        background: rgba(22, 163, 74, 0.13);
        color: var(--income, #16a34a);
      }
      .v303-type-dot.exp {
        background: rgba(220, 38, 38, 0.12);
        color: var(--expense, #dc2626);
      }
      .v303-type-dot.trf {
        background: rgba(37, 99, 235, 0.12);
        color: #2563eb;
      }
      .v303-tx-right {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 4px;
        flex-shrink: 0;
        max-width: 42%;
      }
      .v303-tx-amt {
        font-size: 0.96rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .v303-cat-pill {
        font-size: 0.72rem;
        font-weight: 400;
        color: var(--text-muted);
        background: var(--surface-2);
        border: 1px solid var(--border);
        border-radius: 999px;
        padding: 2px 9px;
        max-width: 124px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .v303-tx-more {
        width: 32px;
        height: 36px;
        border: none;
        background: transparent;
        color: var(--text-muted);
        border-radius: 9px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
      }
      .v303-tx-more:active {
        background: var(--surface-2);
      }
      .v303-tx-more svg {
        width: 18px;
        height: 18px;
      }

      .v303-empty-ledger {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 28px 18px;
        text-align: center;
        color: var(--text-muted);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }
      .v303-load-more {
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text);
        border-radius: 12px;
        padding: 10px 14px;
        font-size: 0.84rem;
        font-weight: 500;
        cursor: pointer;
      }

      /* Quick Row Action Sheet (Bottom Sheet) */
      #v303-tx-menu-overlay {
        position: fixed;
        inset: 0;
        z-index: 980;
        background: rgba(15, 23, 42, 0.42);
        display: none;
        align-items: flex-end;
        justify-content: center;
      }
      #v303-tx-menu-overlay.open {
        display: flex;
      }
      .v303-tx-sheet {
        width: 100%;
        max-width: 520px;
        background: var(--surface);
        border-top-left-radius: 20px;
        border-top-right-radius: 20px;
        padding: 10px 14px calc(env(safe-area-inset-bottom, 0px) + 18px);
        box-shadow: 0 -8px 28px rgba(0, 0, 0, 0.2);
        animation: v303SheetUp 0.18s ease-out;
      }
      @keyframes v303SheetUp {
        from { transform: translateY(28px); opacity: 0.6; }
        to { transform: translateY(0); opacity: 1; }
      }
      .v303-sheet-handle {
        width: 38px;
        height: 4px;
        border-radius: 999px;
        background: var(--border);
        margin: 0 auto 12px;
      }
      .v303-sheet-head {
        padding: 0 6px 10px;
        border-bottom: 1px solid var(--v303-divider);
        margin-bottom: 6px;
      }
      .v303-sheet-title {
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--text);
      }
      .v303-sheet-sub {
        font-size: 0.78rem;
        color: var(--text-muted);
        margin-top: 2px;
      }

      /* 5-Second Undo Bar */
      #v303-undo-bar {
        position: fixed;
        left: 14px;
        right: 14px;
        bottom: calc(env(safe-area-inset-bottom, 0px) + 144px);
        z-index: 995;
        background: #1e293b;
        color: #f8fafc;
        border-radius: 13px;
        padding: 11px 14px;
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.28);
        font-size: 0.85rem;
      }
      #v303-undo-bar.show {
        display: flex;
      }
      .v303-undo-btn {
        border: none;
        background: rgba(59, 130, 246, 0.22);
        color: #60a5fa;
        font-weight: 600;
        font-size: 0.82rem;
        padding: 6px 12px;
        border-radius: 8px;
        cursor: pointer;
        flex-shrink: 0;
      }

      /* Smart Entry Helpers (Auto-Category + Quick Chips + Inline Calc) */
      .v303-quick-chips {
        display: flex;
        align-items: center;
        gap: 6px;
        overflow-x: auto;
        padding: 6px 0 2px;
        scrollbar-width: none;
      }
      .v303-quick-chips::-webkit-scrollbar {
        display: none;
      }
      .v303-qchip {
        border: 1px solid var(--border);
        background: var(--surface-2);
        color: var(--text);
        border-radius: 999px;
        padding: 5px 11px;
        font-size: 0.76rem;
        font-weight: 400;
        white-space: nowrap;
        cursor: pointer;
        flex-shrink: 0;
      }
      .v303-qchip:active {
        background: var(--primary, #16a34a);
        color: #ffffff;
      }
      .v303-autocat-hint {
        display: none;
        align-items: center;
        gap: 5px;
        margin-top: 5px;
        font-size: 0.74rem;
        color: var(--income, #16a34a);
      }
      .v303-autocat-hint.show {
        display: inline-flex;
      }
      .v303-calc-trigger {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        margin-top: 6px;
        border: 1px solid var(--border);
        background: var(--surface-2);
        color: var(--text-muted);
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 0.74rem;
        font-weight: 500;
        cursor: pointer;
      }
      .v303-calc-trigger svg {
        width: 13px;
        height: 13px;
      }
      .v303-calc-box {
        display: none;
        align-items: center;
        gap: 6px;
        margin-top: 7px;
        padding: 6px 8px;
        border-radius: 11px;
        background: var(--surface-2);
        border: 1px solid var(--border);
      }
      .v303-calc-box.open {
        display: flex;
      }
      .v303-calc-inp {
        flex: 1;
        min-width: 0;
        border: none;
        background: transparent;
        color: var(--text);
        font-size: 0.88rem;
        outline: none;
      }
      .v303-calc-res {
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--income, #16a34a);
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .v303-calc-apply {
        border: none;
        background: #2563eb;
        color: #ffffff;
        border-radius: 8px;
        padding: 5px 10px;
        font-size: 0.76rem;
        font-weight: 600;
        cursor: pointer;
      }
    `;
    document.head.appendChild(st);
  }
  injectPhase2CalmLedgerStyles();

  /* --- Safe Math Expression Evaluator (Zero eval/Function) --- */
  function safeEvalMathExpr(raw) {
    const cleaned = String(raw || '')
      .replace(/[০-৯]/g, (d) => '0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(d)])
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/\s+/g, '');
    if (!cleaned || !/^[0-9+\-*/().]+$/.test(cleaned)) return null;
    if (!/[+\-*/]/.test(cleaned)) {
      const n = Number(cleaned);
      return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
    }
    const tokens = cleaned.match(/(\d+\.?\d*|\.\d+|[+\-*/()])/g);
    if (!tokens) return null;
    let pos = 0;
    function parseExpr() {
      let left = parseTerm();
      while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
        const op = tokens[pos++];
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }
    function parseTerm() {
      let left = parseFactor();
      while (pos < tokens.length && (tokens[pos] === '*' || tokens[pos] === '/')) {
        const op = tokens[pos++];
        const right = parseFactor();
        if (op === '/') {
          if (right === 0) return NaN;
          left /= right;
        } else {
          left *= right;
        }
      }
      return left;
    }
    function parseFactor() {
      if (tokens[pos] === '+') { pos++; return parseFactor(); }
      if (tokens[pos] === '-') { pos++; return -parseFactor(); }
      if (tokens[pos] === '(') {
        pos++;
        const v = parseExpr();
        if (tokens[pos] === ')') pos++;
        return v;
      }
      const num = parseFloat(tokens[pos++]);
      return Number.isFinite(num) ? num : NaN;
    }
    const res = parseExpr();
    if (pos !== tokens.length || !Number.isFinite(res) || res < 0) return null;
    return Math.round(res * 100) / 100;
  }

  /* --- Date & Money Helpers --- */
  function getCurMonthKeySafe() {
    if (U() && typeof U().currentMonthKey === 'function') return U().currentMonthKey();
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function shiftMonthKey(ym, delta) {
    const [y, m] = String(ym || getCurMonthKeySafe()).split('-').map((n) => parseInt(n, 10));
    const d = new Date(y || new Date().getFullYear(), (m || 1) - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function getMonthShortName(ym) {
    const [y, m] = String(ym || getCurMonthKeySafe()).split('-').map((n) => parseInt(n, 10));
    const d = new Date(y || 2026, (m || 1) - 1, 1);
    const bnMonths = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
    const enMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const idx = Math.max(0, Math.min(11, d.getMonth()));
    return isEn() ? enMonths[idx] : bnMonths[idx];
  }

  function getMonthYearLabel(ym) {
    const [y] = String(ym || getCurMonthKeySafe()).split('-');
    return `${getMonthShortName(ym)} ${y}`;
  }

  function localTodayFallback() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatLedgerDayHeader(isoDate) {
    const today = U() && typeof U().todayISO === 'function' ? U().todayISO() : localTodayFallback();
    const yestD = new Date();
    yestD.setDate(yestD.getDate() - 1);
    const yest = `${yestD.getFullYear()}-${String(yestD.getMonth() + 1).padStart(2, '0')}-${String(yestD.getDate()).padStart(2, '0')}`;
    const d = new Date(`${isoDate}T00:00:00`);
    let label = isoDate;
    if (!Number.isNaN(d.getTime())) {
      const day = d.getDate();
      const mon = getMonthShortName(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
      label = `${day} ${mon}, ${d.getFullYear()}`;
    }
    if (isoDate === today) return `${L('আজ', 'Today')} · ${label}`;
    if (isoDate === yest) return `${L('গতকাল', 'Yesterday')} · ${label}`;
    return label;
  }

  function formatTxTime(tx) {
    const raw = tx && (tx.createdAt || tx.updatedAt);
    if (!raw) return '';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return '';
    try {
      if (isEn()) {
        return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      }
      const h24 = d.getHours();
      const m = String(d.getMinutes()).padStart(2, '0');
      const h12 = String((h24 % 12) || 12).padStart(2, '0');
      const period = h24 < 5 ? 'রাত' : (h24 < 12 ? 'সকাল' : (h24 < 15 ? 'দুপুর' : (h24 < 18 ? 'বিকাল' : (h24 < 20 ? 'সন্ধ্যা' : 'রাত'))));
      return `${period} ${U().toDigits(`${h12}:${m}`)}`;
    } catch (_) {
      return '';
    }
  }

  function getCurrencySym() {
    const st = (S() && S().settings) || {};
    return st.currencySymbol || st.currency || '৳';
  }

  function applyOptionalBnDigits(str) {
    const st = (S() && S().settings) || {};
    if (!st.bnDigits) return str;
    if (st.bnDigitsManual === false) return str;
    if (isEn() && st.bnDigitsManual !== true) return str;
    const map = '০১২৩৪৫৬৭৮৯';
    return String(str).replace(/\d/g, (d) => map[Number(d)]);
  }

  function fmtAmt(val, forcePrivate) {
    const st = (S() && S().settings) || {};
    const isPriv = forcePrivate !== undefined ? forcePrivate : Boolean(st.privacyMode);
    if (isPriv) return '••••';
    const rounded = Math.round((Number(val) || 0) * 100) / 100;
    const num = Math.abs(rounded) < 0.005 ? 0 : rounded;
    const neg = num < 0;
    const abs = Math.abs(num);
    const loc = st.numberFormat === 'intl' ? 'en-US' : 'en-IN';
    const formatted = abs.toLocaleString(loc, { maximumFractionDigits: 2 });
    return applyOptionalBnDigits(`${neg ? '-' : ''}${getCurrencySym()}${formatted}`);
  }

  function fmtPlainNum(val, forcePrivate) {
    const st = (S() && S().settings) || {};
    const isPriv = forcePrivate !== undefined ? forcePrivate : Boolean(st.privacyMode);
    if (isPriv) return '••';
    const num = Math.round((Number(val) || 0) * 100) / 100;
    const loc = st.numberFormat === 'intl' ? 'en-US' : 'en-IN';
    return applyOptionalBnDigits(num.toLocaleString(loc, { maximumFractionDigits: 2 }));
  }

  /* --- Smart Account Settings Sub-Page --- */
  /* =========================================================
     v3.6.3 — ACCOUNT, MULTI-LEDGER & ACCOUNTING RULES STUDIO
     ========================================================= */
  function buildLiveFormulaText(prefs, cycleDay) {
    const parts = [L('আয় − ব্যয়', 'Income − Expense')];
    if (prefs.carryOverLastMonth) {
      parts.push(prefs.remainingAsIncome
        ? L('+ গত মাসের জের (আয়ে যোগ)', '+ Prev Carry (as Income)')
        : L('+ গত মাসের জের', '+ Prev Month Carry'));
    }
    if (prefs.duesInSummary) parts.push(L('+ বকেয়া (পাওনা − দেনা)', '+ Unpaid Dues'));
    const cyc = Number(cycleDay || 1) > 1
      ? L(` · প্রতি মাসের ${cycleDay} তারিখ নতুন সাইকেল`, ` · Cycle starts day ${cycleDay}`)
      : L(' · প্রতি মাসের ১ তারিখ নতুন সাইকেল', ' · Cycle starts 1st of month');
    return `${L('ব্যালেন্স', 'Balance')} = ${parts.join(' ')}${cyc}`;
  }

  function openAccountSettingsSubpage() {
    openSettingsSubpage('account_smart', L('অ্যাকাউন্ট ও লেজার স্টুডিও', 'Ledgers & Accounting Studio'), (body) => {
      activeSubpageBucket = 'account';
      const st = (S() && S().settings) || {};
      const prefs = getLedgerPrefs();
      const esc = (s) => U().escapeHtml(String(s || ''));
      const accounts = (S() && Array.isArray(S().accounts)) ? S().accounts : [];
      const activeAccId = S() ? S().activeAccountId : '';
      const wallets = (S() && typeof S().getAccountWallets === 'function') ? S().getAccountWallets() : [];
      const cycleDay = Math.max(1, Math.min(28, Number(st.monthStartDay || 1)));
      const budgetAlertPct = [70, 80, 90].includes(Number(st.budgetAlertPct)) ? Number(st.budgetAlertPct) : 80;

      const ledgerCardsHtml = accounts.map((acc) => {
        const accWals = (S().wallets || []).filter((w) => w.accountId === acc.id);
        let bal = 0;
        accWals.forEach((w) => {
          bal += (typeof S().getWalletBalance === 'function') ? U().safeNum(S().getWalletBalance(w.id)) : U().safeNum(w.initialBalance);
        });
        const txCnt = (S().transactions || []).filter((t) => t.accountId === acc.id).length;
        const isAct = acc.id === activeAccId;
        return `
          <button type="button" class="v363-led-card${isAct ? ' active' : ''}" data-sw-acc="${esc(acc.id)}">
            <div class="v363-lc-top">
              <span class="v363-lc-name">${esc(acc.name || L('হিসাব খাতা', 'Ledger'))}</span>
              ${isAct ? `<span class="v363-lc-dot">✓</span>` : ''}
            </div>
            <strong class="v363-lc-bal">${esc(fmtAmt(bal, false))}</strong>
            <small class="v363-lc-sub">${L(`${txCnt}টি হিসাব · ${accWals.length} ওয়ালেট`, `${txCnt} entries · ${accWals.length} wallets`)}</small>
          </button>
        `;
      }).join('');

      const smartCards = document.createElement('div');
      smartCards.className = 'v363-studio-shell no-translate';
      smartCards.innerHTML = `
        <div class="v361-sec-lbl">${L(`সক্রিয় হিসাব খাতা (${accounts.length}টি)`, `Active Ledgers (${accounts.length})`)}</div>
        <div class="v363-led-strip">
          ${ledgerCardsHtml}
          <button type="button" class="v363-led-card is-add" id="v363-led-manage">
            <span class="v363-lc-plus">+</span>
            <strong class="v363-lc-bal" style="font-size:0.8rem;">${L('নতুন / ম্যানেজ', 'New / Manage')}</strong>
            <small class="v363-lc-sub">${L('খাতা যোগ বা এডিট', 'Add or rename')}</small>
          </button>
        </div>

        <div class="v361-sec-lbl">${L('অ্যাকাউন্টিং নিয়ম ও লাইভ ফর্মুলা', 'Accounting Rules & Live Formula')}</div>
        <div class="v363-formula-box" id="v363-formula-box">
          <span class="v363-fb-tag">${L('লাইভ হিসাব ফর্মুলা', 'ACTIVE FORMULA')}</span>
          <strong id="v363-formula-txt">${esc(buildLiveFormulaText(prefs, cycleDay))}</strong>
        </div>

        <div class="v303-group">
          <div class="v303-row" style="cursor:default;">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.calendar, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('মাসিক সাইকেল শুরুর তারিখ', 'Monthly Cycle Start Day')}</span>
              <span class="v303-row-sub v363-wrap-sub">${L('বেতন বা মাসের হিসাব যে তারিখ থেকে শুরু হয় (১–২৮)', 'Day of month your billing cycle starts (1–28)')}</span>
            </div>
            <select id="v363-cycle-day" class="v363-mini-sel" aria-label="Cycle Day">
              ${Array.from({ length: 28 }, (_, i) => i + 1).map((d) => `<option value="${d}" ${cycleDay === d ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
          </div>

          <div class="v303-row" style="cursor:default;">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.clock, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('গত মাসের অবশিষ্ট যোগ', "Carry Over Last Month")}</span>
              <span class="v303-row-sub v363-wrap-sub">${L('নতুন মাসে গত মাসের অবশিষ্ট ব্যালেন্স অটো যুক্ত হবে', "Automatically carry last month's balance into the new month")}</span>
            </div>
            <label class="switch"><input type="checkbox" id="v303-pref-carry" ${prefs.carryOverLastMonth ? 'checked' : ''} /><span class="slider"></span></label>
          </div>

          <div class="v303-row" style="cursor:default;">
            <span class="v303-row-ico v303-ico-emerald">${makeSvg(EXTRA_SVG_PATHS.walletMini, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('অবশিষ্ট ব্যালেন্স আয় হিসেবে', 'Remaining Balance as Income')}</span>
              <span class="v303-row-sub v363-wrap-sub">${L('গত মাসের অবশিষ্ট এই মাসের আয়ে (ঘাটতি হলে ব্যয়ে) ধরবে', "Count last month's carry-over inside this month's income")}</span>
            </div>
            <label class="switch"><input type="checkbox" id="v303-pref-reminc" ${prefs.remainingAsIncome ? 'checked' : ''} /><span class="slider"></span></label>
          </div>

          <div class="v303-row" style="cursor:default;">
            <span class="v303-row-ico v303-ico-amber">${makeSvg(EXTRA_SVG_PATHS.swapArrows, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('আয়-ব্যয়ে বকেয়া যুক্ত', 'Include Dues in Summary')}</span>
              <span class="v303-row-sub v363-wrap-sub">${L('হোম সারাংশে অপরিশোধিত পাওনা ও দেনা যুক্ত দেখাবে', 'Include unpaid receivables & payables in Home summary')}</span>
            </div>
            <label class="switch"><input type="checkbox" id="v303-pref-dues" ${prefs.duesInSummary ? 'checked' : ''} /><span class="slider"></span></label>
          </div>
        </div>

        <div class="v361-sec-lbl">${L('ওয়ালেট, ক্যাটাগরি ও বাজেট সতর্কতা', 'Wallets, Categories & Budget Alert')}</div>
        <div class="v303-group">
          ${wallets.length ? `
            <div class="v303-row" style="cursor:default;">
              <span class="v303-row-ico v303-ico-emerald">${makeSvg(EXTRA_SVG_PATHS.walletMini, '')}</span>
              <div class="v303-row-main">
                <span class="v303-row-title">${L('ডিফল্ট ওয়ালেট', 'Default Wallet')}</span>
                <span class="v303-row-sub v363-wrap-sub">${L('নতুন লেনদেনে যে ওয়ালেট প্রথমে সিলেক্ট থাকবে', 'Pre-selected wallet for new entries')}</span>
              </div>
              <select id="v363-def-wal" class="v363-mini-sel" style="max-width:128px;">
                ${wallets.map((w) => `<option value="${esc(w.id)}" ${(st.defaultWalletId || wallets[0].id) === w.id ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}
              </select>
            </div>
          ` : ''}

          <div class="v303-sec-pad" style="border-top:1px solid var(--v303-divider);">
            <div class="v303-opt-head">
              <div class="v303-opt-title">${L('বাজেট সতর্কতা সীমা', 'Budget Warning Threshold')}</div>
              <div class="v303-opt-sub">${L('মাসিক বাজেটের কত % খরচ হলে সতর্কতা দেখাবে', 'Alert when monthly budget spending crosses this %')}</div>
            </div>
            <div class="segment" style="margin:0;">
              <button type="button" class="segment-btn ${budgetAlertPct === 70 ? 'active' : ''}" data-s-ba="70">70%</button>
              <button type="button" class="segment-btn ${budgetAlertPct === 80 ? 'active' : ''}" data-s-ba="80">80%</button>
              <button type="button" class="segment-btn ${budgetAlertPct === 90 ? 'active' : ''}" data-s-ba="90">90%</button>
            </div>
          </div>

          <button type="button" class="v303-row" id="v363-open-wals">
            <span class="v303-row-ico v303-ico-teal">${makeSvg(EXTRA_SVG_PATHS.creditCard, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('ওয়ালেট ম্যানেজার', 'Manage Wallets')}</span>
              <span class="v303-row-sub">${L('ক্যাশ, বিকাশ, নগদ ও ব্যাংক ওয়ালেট সাজান', 'Add, edit or reconcile wallet balances')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>

          <button type="button" class="v303-row" id="v363-open-cats">
            <span class="v303-row-ico v303-ico-violet">${makeSvg(EXTRA_SVG_PATHS.layoutGrid, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('কাস্টম ক্যাটাগরি ম্যানেজার', 'Manage Categories')}</span>
              <span class="v303-row-sub">${L('নিজের মতো আয়-ব্যয়ের নতুন খাত যোগ করুন', 'Create custom income & expense categories')}</span>
            </div>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>
        </div>

        <div class="v361-sec-lbl">${L('স্মার্ট এন্ট্রি ও অ্যাপ আচরণ', 'Smart Entry & Behavior')}</div>
        <div class="v303-group">
          <div class="v303-row" style="cursor:default;">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.clipboard, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('ক্লিন লেজার হোম ভিউ', 'Calm Ledger Home View')}</span>
              <span class="v303-row-sub v363-wrap-sub">${L('আজ/মাস/মোট সারাংশ ও তারিখভিত্তিক শান্ত তালিকা', 'Minimal summary card & date-grouped ledger on Home')}</span>
            </div>
            <label class="switch"><input type="checkbox" id="v303-pref-calmhome" ${prefs.calmHomeLedger ? 'checked' : ''} /><span class="slider"></span></label>
          </div>

          <div class="v303-row" style="cursor:default;">
            <span class="v303-row-ico v303-ico-teal">${makeSvg(EXTRA_SVG_PATHS.sparkles, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('অটো ক্যাটাগরি নির্বাচন', 'Auto Category Select')}</span>
              <span class="v303-row-sub v363-wrap-sub">${L('আগের এন্ট্রি দেখে নোট থেকেই ক্যাটাগরি বাছাই হবে', 'Auto-pick category from note using your history')}</span>
            </div>
            <label class="switch"><input type="checkbox" id="v303-pref-autocat" ${prefs.autoCategory ? 'checked' : ''} /><span class="slider"></span></label>
          </div>

          <div class="v303-row" style="cursor:default;">
            <span class="v303-row-ico v303-ico-violet">${makeSvg(EXTRA_SVG_PATHS.calcMini, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('ইনলাইন ক্যালকুলেটর অ্যামাউন্ট', 'Inline Amount Calculator')}</span>
              <span class="v303-row-sub v363-wrap-sub">${L('টাকার ঘরে 120+45+80 লিখেই সরাসরি যোগফল বসান', 'Type math expressions like 120+45 right in amount box')}</span>
            </div>
            <label class="switch"><input type="checkbox" id="v303-pref-calc" ${prefs.inlineCalc ? 'checked' : ''} /><span class="slider"></span></label>
          </div>

          <div class="v303-row" style="cursor:default;">
            <span class="v303-row-ico v303-ico-emerald">${makeSvg(EXTRA_SVG_PATHS.activity, '')}</span>
            <div class="v303-row-main">
              <span class="v303-row-title">${L('হ্যাপটিক ভাইব্রেশন ফিডব্যাক', 'Haptic Vibration Feedback')}</span>
              <span class="v303-row-sub v363-wrap-sub">${L('বাটন ট্যাপ ও সেভ করার সময় হালকা স্পর্শ অনুভূতি', 'Subtle tactile pulse on taps & saves')}</span>
            </div>
            <label class="switch"><input type="checkbox" id="v363-pref-haptic" ${st.hapticEnabled !== false ? 'checked' : ''} /><span class="slider"></span></label>
          </div>
        </div>
      `;
      body.appendChild(smartCards);

      smartCards.querySelectorAll('[data-sw-acc]').forEach((btn) => {
        btn.onclick = async () => {
          const aid = btn.getAttribute('data-sw-acc');
          if (!aid || aid === S().activeAccountId) return;
          U().haptic(10);
          if (App.Core && typeof App.Core.switchAccount === 'function') {
            await App.Core.switchAccount(aid);
          } else {
            S().activeAccountId = aid;
            await S().saveSetting('activeAccountId', aid);
            if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
          }
          if (App.Design && typeof App.Design.refreshAccountUI === 'function') App.Design.refreshAccountUI();
          openAccountSettingsSubpage();
        };
      });
      const ledMng = document.getElementById('v363-led-manage');
      if (ledMng) ledMng.onclick = () => { if (App.UI && App.UI.openAccountModal) App.UI.openAccountModal(); };

      const updateFormula = () => {
        const fEl = document.getElementById('v363-formula-txt');
        const cDay = Number((document.getElementById('v363-cycle-day') || {}).value || st.monthStartDay || 1);
        if (fEl) fEl.textContent = buildLiveFormulaText(getLedgerPrefs(), cDay);
      };

      const cycEl = document.getElementById('v363-cycle-day');
      if (cycEl) {
        cycEl.onchange = async (e) => {
          const d = Math.max(1, Math.min(28, Number(e.target.value) || 1));
          await S().saveSetting('monthStartDay', d);
          updateFormula();
          renderCalmHomeLedger();
          if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
          U().toast(L(`মাসিক সাইকেল ${d} তারিখ থেকে শুরু হবে`, `Monthly cycle starts on day ${d}`));
        };
      }

      const defWalEl = document.getElementById('v363-def-wal');
      if (defWalEl) {
        defWalEl.onchange = async (e) => {
          await S().saveSetting('defaultWalletId', e.target.value);
          U().toast(L('ডিফল্ট ওয়ালেট আপডেট হয়েছে', 'Default wallet updated'));
        };
      }

      smartCards.querySelectorAll('[data-s-ba]').forEach((b) => {
        b.onclick = async () => {
          U().haptic(7);
          const pct = Number(b.getAttribute('data-s-ba')) || 80;
          await S().saveSetting('budgetAlertPct', pct);
          smartCards.querySelectorAll('[data-s-ba]').forEach((x) => x.classList.toggle('active', x === b));
          U().toast(L(`বাজেট সতর্কতা ${pct}% সেট হয়েছে`, `Budget warning set to ${pct}%`));
        };
      });

      document.getElementById('v363-open-wals').onclick = () => { if (App.UI && App.UI.openWalletsModal) App.UI.openWalletsModal(); };
      document.getElementById('v363-open-cats').onclick = () => { if (App.UI && App.UI.openCategoriesModal) App.UI.openCategoriesModal(); };

      const bindToggle = (id, prefKey, refreshHome) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.onchange = (e) => {
          U().haptic(8);
          saveLedgerPref(prefKey, e.target.checked);
          updateFormula();
          if (refreshHome) renderCalmHomeLedger();
        };
      };
      bindToggle('v303-pref-calmhome', 'calmHomeLedger', true);
      bindToggle('v303-pref-autocat', 'autoCategory', false);
      bindToggle('v303-pref-calc', 'inlineCalc', false);
      bindToggle('v303-pref-carry', 'carryOverLastMonth', true);
      bindToggle('v303-pref-reminc', 'remainingAsIncome', true);
      bindToggle('v303-pref-dues', 'duesInSummary', true);

      const hapEl = document.getElementById('v363-pref-haptic');
      if (hapEl) {
        hapEl.onchange = async (e) => {
          await S().saveSetting('hapticEnabled', e.target.checked);
          U().toast(e.target.checked ? L('হ্যাপটিক ফিডব্যাক চালু', 'Haptic feedback ON') : L('হ্যাপটিক ফিডব্যাক বন্ধ', 'Haptic feedback OFF'));
        };
      }

      (settingsBuckets.account || []).forEach((node) => {
        if (node && node.parentNode) {
          node.style.display = '';
          body.appendChild(node);
        }
      });
    });
  }

  /* --- 5-Second Undo Toast for Accidental Deletes --- */
  function showDeleteUndoBar(deletedTx) {
    lastUndoTx = deletedTx;
    if (undoTimer) clearTimeout(undoTimer);
    let bar = document.getElementById('v303-undo-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'v303-undo-bar';
      bar.className = 'no-translate';
      bar.innerHTML = `
        <span id="v303-undo-msg"></span>
        <button type="button" class="v303-undo-btn" id="v303-undo-go">${L('ফেরত আনুন', 'Undo')}</button>
      `;
      document.body.appendChild(bar);
    }
    const msgEl = document.getElementById('v303-undo-msg');
    const btnEl = document.getElementById('v303-undo-go');
    if (msgEl) msgEl.textContent = L('লেনদেন মুছে ফেলা হয়েছে', 'Transaction deleted');
    if (btnEl) {
      btnEl.textContent = L('ফেরত আনুন', 'Undo');
      btnEl.onclick = async () => {
        if (!lastUndoTx) return;
        const restore = lastUndoTx;
        lastUndoTx = null;
        bar.classList.remove('show');
        if (undoTimer) clearTimeout(undoTimer);
        try {
          if (App.Core && typeof App.Core.saveTransaction === 'function') {
            await App.Core.saveTransaction(restore);
          } else if (DB() && typeof DB().put === 'function') {
            await DB().put('transactions', restore);
            if (S() && typeof S().loadAll === 'function') await S().loadAll();
          }
          if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
          U().toast(L('লেনদেন ফেরত আনা হয়েছে', 'Transaction restored'));
        } catch (_) {}
      };
    }
    bar.classList.add('show');
    undoTimer = setTimeout(() => {
      bar.classList.remove('show');
      lastUndoTx = null;
    }, 5200);
  }

  /* --- Fallback Quick Edit Modal (if legacy edit function not exposed) --- */
  function openBuiltInQuickEditModal(tx) {
    const esc = (s) => U().escapeHtml(String(s || ''));
    const allCats = (S() && Array.isArray(S().categories)) ? S().categories : [];
    const cats = allCats.filter((c) => !c.type || c.type === tx.type);
    const wallets = (S() && typeof S().getAccountWallets === 'function') ? S().getAccountWallets() : [];

    U().openModal(
      L('লেনদেন এডিট করুন', 'Edit Transaction'),
      `
        <div class="no-translate" style="display:flex;flex-direction:column;gap:12px;">
          <div class="form-group" style="margin:0;">
            <label class="form-label">${L('পরিমাণ', 'Amount')}</label>
            <input type="number" step="any" min="0" id="v303-qe-amt" class="form-control" value="${esc(tx.amount)}" />
          </div>
          <div class="form-group" style="margin:0;">
            <label class="form-label">${L('বিবরণ / নোট', 'Description / Note')}</label>
            <input type="text" id="v303-qe-note" class="form-control" value="${esc(tx.note || '')}" />
          </div>
          ${tx.type !== 'transfer' && cats.length ? `
            <div class="form-group" style="margin:0;">
              <label class="form-label">${L('ক্যাটাগরি', 'Category')}</label>
              <select id="v303-qe-cat" class="form-control">
                ${cats.map((c) => `<option value="${esc(c.id)}" ${c.id === tx.categoryId ? 'selected' : ''}>${esc(trDefaultLabel(c.name))}</option>`).join('')}
              </select>
            </div>
          ` : ''}
          ${wallets.length ? `
            <div class="form-group" style="margin:0;">
              <label class="form-label">${L('ওয়ালেট', 'Wallet')}</label>
              <select id="v303-qe-wal" class="form-control">
                ${wallets.map((w) => `<option value="${esc(w.id)}" ${w.id === tx.walletId ? 'selected' : ''}>${esc(trDefaultLabel(w.name))}</option>`).join('')}
              </select>
            </div>
          ` : ''}
          <div class="form-group" style="margin:0;">
            <label class="form-label">${L('তারিখ', 'Date')}</label>
            <input type="date" id="v303-qe-date" class="form-control" value="${esc(tx.date || U().todayISO())}" />
          </div>
          <button type="button" class="btn btn-primary btn-block" id="v303-qe-save">${L('আপডেট করুন', 'Save Changes')}</button>
        </div>
      `
    );

    setTimeout(() => {
      const btn = document.getElementById('v303-qe-save');
      if (!btn) return;
      btn.onclick = async () => {
        const amt = U().safeNum(document.getElementById('v303-qe-amt')?.value);
        if (!amt || amt <= 0) {
          U().toast(L('সঠিক টাকার পরিমাণ লিখুন', 'Enter a valid amount'));
          return;
        }
        const updated = Object.assign({}, tx, {
          amount: amt,
          note: (document.getElementById('v303-qe-note')?.value || '').trim(),
          categoryId: document.getElementById('v303-qe-cat')?.value || tx.categoryId,
          walletId: document.getElementById('v303-qe-wal')?.value || tx.walletId,
          date: document.getElementById('v303-qe-date')?.value || tx.date
        });
        if (App.Core && typeof App.Core.saveTransaction === 'function') {
          await App.Core.saveTransaction(updated);
        } else if (DB() && typeof DB().put === 'function') {
          await DB().put('transactions', updated);
          if (S() && typeof S().loadAll === 'function') await S().loadAll();
        }
        U().closeModal();
        if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
        U().toast(L('লেনদেন আপডেট হয়েছে', 'Transaction updated'));
      };
    }, 30);
  }

  function openTxActionSheet(tx) {
    let ov = document.getElementById('v303-tx-menu-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'v303-tx-menu-overlay';
      ov.className = 'no-translate';
      ov.onclick = (e) => {
        if (e.target === ov) ov.classList.remove('open');
      };
      document.body.appendChild(ov);
    }

    const esc = (s) => U().escapeHtml(String(s || ''));
    const cat = tx.type === 'transfer'
      ? L('ট্রান্সফার', 'Transfer')
      : ((S().getCategory && S().getCategory(tx.categoryId) || {}).name || L('অন্যান্য', 'Other'));
    const wal = (S().getWallet && S().getWallet(tx.walletId) || {}).name || '';
    const title = tx.note || cat;

    ov.innerHTML = `
      <div class="v303-tx-sheet">
        <div class="v303-sheet-handle"></div>
        <div class="v303-sheet-head">
          <div class="v303-sheet-title">${esc(title)}</div>
          <div class="v303-sheet-sub">${esc(fmtAmt(tx.amount))} · ${esc(cat)}${wal ? ` · ${esc(wal)}` : ''} · ${esc(tx.date || '')}</div>
        </div>
        <div class="v303-group" style="border:none;box-shadow:none;">
          <button type="button" class="v303-row" id="v303-act-edit">
            <span class="v303-row-ico v303-ico-blue">${makeSvg(EXTRA_SVG_PATHS.edit, '')}</span>
            <div class="v303-row-main"><span class="v303-row-title">${L('এডিট করুন', 'Edit Transaction')}</span></div>
          </button>
          <button type="button" class="v303-row" id="v303-act-dup">
            <span class="v303-row-ico v303-ico-teal">${makeSvg(EXTRA_SVG_PATHS.copy, '')}</span>
            <div class="v303-row-main"><span class="v303-row-title">${L('আজকের তারিখে ডুপ্লিকেট করুন', 'Duplicate to Today')}</span></div>
          </button>
          <button type="button" class="v303-row" id="v303-act-del">
            <span class="v303-row-ico v303-ico-rose">${makeSvg(EXTRA_SVG_PATHS.trash, '')}</span>
            <div class="v303-row-main"><span class="v303-row-title" style="color:var(--expense);">${L('মুছে ফেলুন', 'Delete')}</span></div>
          </button>
        </div>
      </div>
    `;
    ov.classList.add('open');

    document.getElementById('v303-act-edit').onclick = () => {
      ov.classList.remove('open');
      if (App.Core && typeof App.Core.openTxModal === 'function') {
        App.Core.openTxModal(tx.type, tx.id);
      } else if (App.UI && typeof App.UI.openTxModal === 'function') {
        App.UI.openTxModal(tx.type, tx.id);
      } else {
        openBuiltInQuickEditModal(tx);
      }
    };

    document.getElementById('v303-act-dup').onclick = async () => {
      ov.classList.remove('open');
      U().haptic(12);
      const copyObj = Object.assign({}, tx, {
        id: U().uid('tx'),
        date: U().todayISO(),
        createdAt: new Date().toISOString()
      });
      if (App.Core && typeof App.Core.saveTransaction === 'function') {
        await App.Core.saveTransaction(copyObj);
      } else if (DB() && typeof DB().put === 'function') {
        await DB().put('transactions', copyObj);
        if (S() && typeof S().loadAll === 'function') await S().loadAll();
      }
      if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
      U().toast(L('আজকের তারিখে কপি হয়েছে', 'Duplicated to today'));
    };

    document.getElementById('v303-act-del').onclick = async () => {
      ov.classList.remove('open');
      U().haptic(14);
      const backup = Object.assign({}, tx);
      try {
        if (App.Core && typeof App.Core.deleteTransaction === 'function') {
          await App.Core.deleteTransaction(tx.id);
        } else if (DB() && typeof DB().delete === 'function') {
          await DB().delete('transactions', tx.id);
          if (S() && typeof S().loadAll === 'function') await S().loadAll();
        }
        if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
        showDeleteUndoBar(backup);
      } catch (_) {}
    };
  }

  /* --- Compute Summary & Filtered Ledger List --- */
  function inCycleMonth(isoDate, ym) {
    const dt = String(isoDate || '').slice(0, 10);
    if (!dt) return false;
    if (S() && typeof S().getCycleRange === 'function') {
      const { start, end } = S().getCycleRange(ym);
      return dt >= start && dt <= end;
    }
    return dt.startsWith(ym);
  }

  function computeLedgerSummaryAndRows() {
    const prefs = getLedgerPrefs();
    const allTx = (S() && typeof S().getAccountTransactions === 'function') ? S().getAccountTransactions() : [];
    const today = U() && typeof U().todayISO === 'function' ? U().todayISO() : localTodayFallback();
    if (!homeMonthYM) homeMonthYM = getCurMonthKeySafe();

    const isWalFiltered = Boolean(homeWalletFilter && homeWalletFilter !== 'all');
    let baseTx = allTx;
    if (isWalFiltered) {
      baseTx = allTx.filter((t) => t.walletId === homeWalletFilter || t.toWalletId === homeWalletFilter);
    }
    let periodTx = baseTx;
    if (homePeriod === 'today') {
      periodTx = baseTx.filter((t) => t.date === today);
    } else if (homePeriod === 'month') {
      periodTx = baseTx.filter((t) => inCycleMonth(t.date, homeMonthYM));
    }

    let income = 0;
    let expense = 0;
    let transferNet = 0;
    periodTx.forEach((t) => {
      const a = U().safeNum(t.amount);
      if (t.type === 'income') income += a;
      else if (t.type === 'expense') expense += a;
      else if (t.type === 'transfer' && isWalFiltered) {
        if (t.toWalletId === homeWalletFilter) transferNet += a;
        if (t.walletId === homeWalletFilter) transferNet -= a;
      }
    });

    let carryOverAmt = 0;
    if (homePeriod === 'month' && prefs.carryOverLastMonth) {
      const prevYM = shiftMonthKey(homeMonthYM, -1);
      let pInc = 0;
      let pExp = 0;
      let pTrNet = 0;
      baseTx.forEach((t) => {
        if (inCycleMonth(t.date, prevYM)) {
          const a = U().safeNum(t.amount);
          if (t.type === 'income') pInc += a;
          else if (t.type === 'expense') pExp += a;
          else if (t.type === 'transfer' && isWalFiltered) {
            if (t.toWalletId === homeWalletFilter) pTrNet += a;
            if (t.walletId === homeWalletFilter) pTrNet -= a;
          }
        }
      });
      carryOverAmt = Math.round((pInc - pExp + pTrNet) * 100) / 100;
      if (prefs.remainingAsIncome) {
        if (carryOverAmt > 0) income += carryOverAmt;
        else if (carryOverAmt < 0) expense += Math.abs(carryOverAmt);
      }
    }

    let duesRec = 0;
    let duesPay = 0;
    if (prefs.duesInSummary && S() && Array.isArray(S().debts)) {
      S().debts.forEach((d) => {
        if (d.accountId !== S().activeAccountId || d.settled) return;
        const rem = Math.max(0, U().safeNum(d.amount) - U().safeNum(d.paidAmount));
        if (rem <= 0) return;
        if (d.type === 'receivable') duesRec += rem;
        else if (d.type === 'payable') duesPay += rem;
      });
      income += duesRec;
      expense += duesPay;
    }

    let walletInitTotal = 0;
    if (homePeriod === 'total' && S() && typeof S().getAccountWallets === 'function') {
      S().getAccountWallets().forEach((w) => {
        if (!isWalFiltered || w.id === homeWalletFilter) {
          walletInitTotal += U().safeNum(w.initialBalance);
        }
      });
    }

    income = Math.round(income * 100) / 100;
    expense = Math.round(expense * 100) / 100;
    let remaining = income - expense + transferNet;
    if (homePeriod === 'month' && prefs.carryOverLastMonth && !prefs.remainingAsIncome) {
      remaining += carryOverAmt;
    }
    if (homePeriod === 'total') {
      remaining += walletInitTotal;
    }
    remaining = Math.round(remaining * 100) / 100;

    /* Apply Live Search filter */
    const q = homeSearchQuery.trim().toLowerCase();
    let searchTx = periodTx;
    if (q) {
      searchTx = periodTx.filter((t) => {
        const note = String(t.note || '').toLowerCase();
        const cat = ((S().getCategory && S().getCategory(t.categoryId)) || {}).name || '';
        const wal = ((S().getWallet && S().getWallet(t.walletId)) || {}).name || '';
        const amtStr = String(t.amount || '');
        const dtStr = String(t.date || '');
        return note.includes(q) || cat.toLowerCase().includes(q) || wal.toLowerCase().includes(q) || amtStr.includes(q) || dtStr.includes(q);
      });
    }

    /* Live counts for 1-tap type filter chips (computed post-search, pre-type-filter) */
    const typeCounts = { all: searchTx.length, income: 0, expense: 0, transfer: 0 };
    searchTx.forEach((t) => {
      if (t.type === 'income') typeCounts.income += 1;
      else if (t.type === 'expense') typeCounts.expense += 1;
      else if (t.type === 'transfer') typeCounts.transfer += 1;
    });

    let visibleTx = (homeTypeFilter && homeTypeFilter !== 'all')
      ? searchTx.filter((t) => t.type === homeTypeFilter)
      : searchTx;

    visibleTx = visibleTx.slice().sort((a, b) => {
      const da = String(a.date || '');
      const db = String(b.date || '');
      if (db !== da) return db.localeCompare(da);
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });

    return { income, expense, remaining, carryOverAmt, duesRec, duesPay, walletInitTotal, visibleTx, typeCounts };
  }

  function resolveTxCatBadge(t, catName) {
    if (t.type === 'transfer') return { ico: 'swapArrows', tone: 'blue' };
    const hay = `${catName || ''} ${t.note || ''}`.toLowerCase();
    if (/(খাবার|বাজার|নাস্তা|চকলেট|চা|কফি|হোটেল|রেস্টুরেন্ট|ভাত|বিরিয়ানি|মিল|food|grocery|meal|tea|coffee|snack|lunch|dinner|breakfast)/.test(hay)) {
      return { ico: 'utensils', tone: 'amber' };
    }
    if (/(পড়াশোনা|টিউশন|টিউশনি|কলেজ|স্কুল|বই|খাতা|কলম|ফর্ম|পরীক্ষা|এডমিশন|admission|tuition|study|book|exam|fee|course|edu)/.test(hay)) {
      return { ico: 'gradCap', tone: 'violet' };
    }
    if (/(যাতায়াত|ভাড়া|রিকশা|বাস|ট্রেন|সিএনজি|বাইক|তেল|অটো|ticket|transport|bus|train|uber|pathao|fuel|travel|ride)/.test(hay) && !/(বাসা\s*ভাড়া|রুম\s*ভাড়া|house\s*rent|room\s*rent)/.test(hay)) {
      return { ico: 'luggage', tone: 'cyan' };
    }
    if (/(বাসা|রুম|মেস|বিদ্যুৎ|গ্যাস|পানি|ওয়াইফাই|বিল|rent|bill|electric|gas|water|wifi|utility|mess)/.test(hay)) {
      return { ico: 'landmark', tone: 'indigo' };
    }
    if (/(মোবাইল|ইন্টারনেট|রিচার্জ|সিম|মিনিট|এমবি|mobile|internet|recharge|data|sim|net|gp|robi|teletalk)/.test(hay)) {
      return { ico: 'phone', tone: 'sky' };
    }
    if (/(চিকিৎসা|ওষুধ|ডাক্তার|হাসপাতাল|টেস্ট|মেডিকেল|medical|health|doctor|medicine|hospital|pharmacy)/.test(hay)) {
      return { ico: 'activity', tone: 'rose' };
    }
    if (/(কেনাকাটা|শপিং|জামা|শার্ট|প্যান্ট|জুতা|পোশাক|shop|shopping|cloth|shoe|dress|gift|market)/.test(hay)) {
      return { ico: 'store', tone: 'pink' };
    }
    if (/(পরিবার|মা|বাবা|ভাই|বোন|বাসা\s*থেকে|family|mom|dad|mother|father|brother|sister|parent)/.test(hay)) {
      return { ico: 'users', tone: 'teal' };
    }
    if (/(বেতন|আয়|বোনাস|উপহার|salary|payroll|bonus|earning|wage|stipend)/.test(hay)) {
      return { ico: 'briefcase', tone: 'emerald' };
    }
    if (/(ব্যবসা|দোকান|বিক্রি|লাভ|ক্যাশব্যাক|business|profit|sale|cashback|commission)/.test(hay)) {
      return { ico: 'coins', tone: 'emerald' };
    }
    return t.type === 'income'
      ? { ico: 'banknote', tone: 'emerald' }
      : { ico: 'receipt', tone: 'rose' };
  }

  function renderLedgerTypeFilterChips(typeCounts) {
    const bar = document.getElementById('v353-type-filter-bar');
    if (!bar) return;
    const c = typeCounts || { all: 0, income: 0, expense: 0, transfer: 0 };
    const chips = [
      { id: 'all', label: L('সব', 'All'), n: c.all },
      { id: 'income', label: L('আয়', 'Income'), n: c.income },
      { id: 'expense', label: L('ব্যয়', 'Expense'), n: c.expense }
    ];
    if (c.transfer > 0 || homeTypeFilter === 'transfer') {
      chips.push({ id: 'transfer', label: L('ট্রান্সফার', 'Transfer'), n: c.transfer });
    }
    bar.innerHTML = chips.map((ch) => `
      <button type="button" class="v353-flt-chip is-${ch.id}${homeTypeFilter === ch.id ? ' active' : ''}" data-tf="${ch.id}">
        <span>${ch.label}</span><span class="v353-flt-cnt">${ch.n}</span>
      </button>
    `).join('') + `
      <button type="button" class="v357-home-seeall" id="v357-home-to-records">
        ${L('সব হিসাব →', 'All Records →')}
      </button>
    `;
    const seeAllBtn = document.getElementById('v357-home-to-records');
    if (seeAllBtn) {
      seeAllBtn.onclick = () => {
        U().haptic(7);
        if (App.Finance && typeof App.Finance.openRecordsWithFilter === 'function') {
          const opts = {
            type: homeTypeFilter || 'all',
            walletId: homeWalletFilter || 'all',
            search: homeSearchQuery || ''
          };
          if (homePeriod === 'today') {
            opts.datePreset = 'today';
          } else if (homePeriod === 'month') {
            const curYM = homeMonthYM || getCurMonthKeySafe();
            if (curYM === getCurMonthKeySafe()) {
              opts.datePreset = 'month';
            } else {
              const rng = (S() && typeof S().getCycleRange === 'function')
                ? S().getCycleRange(curYM)
                : { start: `${curYM}-01`, end: `${curYM}-31` };
              opts.datePreset = 'custom';
              opts.dateFrom = rng.start;
              opts.dateTo = rng.end;
            }
          } else {
            opts.datePreset = 'all';
          }
          App.Finance.openRecordsWithFilter(opts);
        } else if (App.UI && typeof App.UI.switchTab === 'function') {
          App.UI.switchTab('transactions');
        }
      };
    }
    bar.querySelectorAll('[data-tf]').forEach((btn) => {
      btn.onclick = () => {
        U().haptic(6);
        const tf = btn.getAttribute('data-tf') || 'all';
        homeTypeFilter = (homeTypeFilter === tf && tf !== 'all') ? 'all' : tf;
        homeRenderLimit = 70;
        renderCalmLedgerListOnly();
      };
    });
  }

  function openQuickTxByType(type) {
    U().haptic(8);
    if (App.UI && typeof App.UI.openTransactionModal === 'function') {
      App.UI.openTransactionModal();
      if (type === 'income' || type === 'expense' || type === 'transfer') {
        setTimeout(() => {
          const seg = document.querySelector(`#tx-form .segment-btn[data-type="${type}"]`);
          if (seg) seg.click();
        }, 90);
      }
      return;
    }
    if (App.Core && typeof App.Core.openTxModal === 'function') App.Core.openTxModal(type);
    else if (App.UI && typeof App.UI.openTxModal === 'function') App.UI.openTxModal(type);
    else document.querySelector('.fab, #fab-add, #add-tx-fab')?.click();
  }

  function renderQuickActionDock() {
    const dock = document.getElementById('v308-slot-quickDock');
    if (!dock) return;
    const cleanHome = document.documentElement.getAttribute('data-home-clean') === 'true';
    if (cleanHome || !isHomeWidgetEnabled('quickDock')) {
      dock.style.display = 'none';
      dock.innerHTML = '';
      return;
    }
    dock.style.display = '';
    dock.innerHTML = `
      <div class="v353-qdock">
        <button type="button" class="v353-qbtn is-inc" data-qd="income">
          <span class="v353-qico">${makeSvg(EXTRA_SVG_PATHS.arrowDownLeft, '')}</span>
          <span class="v353-qlbl">${L('আয়', 'Income')}</span>
        </button>
        <button type="button" class="v353-qbtn is-exp" data-qd="expense">
          <span class="v353-qico">${makeSvg(EXTRA_SVG_PATHS.arrowUpRight, '')}</span>
          <span class="v353-qlbl">${L('ব্যয়', 'Expense')}</span>
        </button>
        <button type="button" class="v353-qbtn is-trf" data-qd="transfer">
          <span class="v353-qico">${makeSvg(EXTRA_SVG_PATHS.swapArrows, '')}</span>
          <span class="v353-qlbl">${L('ট্রান্সফার', 'Transfer')}</span>
        </button>
        <button type="button" class="v353-qbtn is-sms" data-qd="sms">
          <span class="v353-qico">${makeSvg(EXTRA_SVG_PATHS.message, '')}</span>
          <span class="v353-qlbl">${L('SMS পার্স', 'SMS Parse')}</span>
        </button>
      </div>
    `;
    dock.querySelectorAll('[data-qd]').forEach((b) => {
      b.onclick = () => {
        const act = b.getAttribute('data-qd');
        if (act === 'sms') {
          U().haptic(8);
          if (App.V35 && typeof App.V35.openSmsParser === 'function') App.V35.openSmsParser();
          else openQuickTxByType('expense');
          return;
        }
        openQuickTxByType(act);
      };
    });
  }

  function renderCalmLedgerListOnly() {
    const listBox = document.getElementById('v303-ledger-list');
    if (!listBox) return;

    const { visibleTx, typeCounts } = computeLedgerSummaryAndRows();
    renderLedgerTypeFilterChips(typeCounts);
    const esc = (s) => U().escapeHtml(String(s || ''));

    if (!visibleTx.length) {
      listBox.innerHTML = `
        <div class="v303-empty-ledger">
          <div style="width:42px;height:42px;border-radius:12px;background:var(--surface-2);display:inline-flex;align-items:center;justify-content:center;color:var(--text-muted);">
            ${makeSvg(EXTRA_SVG_PATHS.clipboard, '')}
          </div>
          <div style="font-size:0.92rem;font-weight:500;color:var(--text);">
            ${(homeSearchQuery.trim() || homeTypeFilter !== 'all') ? L('খুঁজে পাওয়া যায়নি', 'No matching records') : L('এই সময়ে কোনো লেনদেন নেই', 'No transactions in this period')}
          </div>
          <div style="font-size:0.78rem;">
            ${homeSearchQuery.trim() ? L('অন্য শব্দ লিখে চেষ্টা করুন', 'Try a different keyword') : L('নিচের + বাটনে চাপ দিয়ে নতুন হিসাব লিখুন', 'Tap the + button below to add an entry')}
          </div>
        </div>
      `;
      return;
    }

    const slice = visibleTx.slice(0, homeRenderLimit);
    const groups = [];
    const groupMap = new Map();
    slice.forEach((t) => {
      const key = t.date || '0000-00-00';
      let g = groupMap.get(key);
      if (!g) {
        g = { date: key, items: [], inc: 0, exp: 0 };
        groupMap.set(key, g);
        groups.push(g);
      }
      g.items.push(t);
      const a = U().safeNum(t.amount);
      if (t.type === 'income') g.inc += a;
      else if (t.type === 'expense') g.exp += a;
    });

    const txById = new Map();
    slice.forEach((t) => txById.set(t.id, t));

    listBox.innerHTML = groups.map((g) => {
      const net = g.inc - g.exp;
      return `
        <div class="v303-day-block">
          <div class="v303-day-head">
            <span class="v303-day-date">${esc(formatLedgerDayHeader(g.date))}</span>
            <span class="v303-day-totals">
              <span>${L('মোট', 'Total')}</span>
              <span class="v303-c-inc">${esc(fmtPlainNum(g.inc))}</span>
              <span class="v303-c-exp">${esc(fmtPlainNum(g.exp))}</span>
              <span class="v303-c-rem">${esc(fmtPlainNum(net))}</span>
            </span>
          </div>
          <div class="v303-day-card">
            ${g.items.map((t) => {
              const isInc = t.type === 'income';
              const isTrf = t.type === 'transfer';
              const catObj = S().getCategory ? S().getCategory(t.categoryId) : null;
              const walObj = S().getWallet ? S().getWallet(t.walletId) : null;
              const catName = isTrf ? L('ট্রান্সফার', 'Transfer') : trDefaultLabel((catObj && catObj.name) || L('অন্যান্য', 'Other'));
              const walName = trDefaultLabel((walObj && walObj.name) || '');
              const title = (t.note && t.note.trim()) ? t.note.trim() : catName;
              const timeStr = formatTxTime(t);
              const dotCls = isInc ? 'inc' : (isTrf ? 'trf' : 'exp');
              const dotSvg = isInc ? EXTRA_SVG_PATHS.plusSmall : (isTrf ? EXTRA_SVG_PATHS.swapArrows : EXTRA_SVG_PATHS.minusSmall);
              const amtCls = isInc ? 'v303-c-inc' : (isTrf ? 'v303-c-rem' : 'v303-c-exp');
              const catBadge = resolveTxCatBadge(t, catName);
              const badgeSvg = EXTRA_SVG_PATHS[catBadge.ico] || dotSvg;
              const isPrivRow = Boolean(S() && S().settings && S().settings.privacyMode);
              const amtDisplayHtml = isPrivRow
                ? esc(fmtAmt(t.amount))
                : `${isInc ? '+' : (isTrf ? '' : '-')}<span class="v355-cur-sym">${esc(getCurrencySym())}</span>${esc(fmtPlainNum(t.amount, false))}`;

              return `
                <div class="v303-swipe-item" data-swipe-id="${esc(t.id)}">
                  <div class="v303-swipe-bg" aria-hidden="true">
                    <div class="v303-sw-act v303-sw-edit">${makeSvg(EXTRA_SVG_PATHS.edit, '')}<span>${L('এডিট', 'Edit')}</span></div>
                    <div class="v303-sw-act v303-sw-del"><span>${L('মুছুন', 'Delete')}</span>${makeSvg(EXTRA_SVG_PATHS.trash, '')}</div>
                  </div>
                  <div class="v303-tx-row is-${dotCls}" data-tx-id="${esc(t.id)}">
                    <span class="v353-cat-ico tone-${catBadge.tone}" aria-hidden="true">${makeSvg(badgeSvg, '')}</span>
                    <div class="v303-tx-left">
                      <div class="v303-tx-title">${esc(title)}</div>
                      <div class="v303-tx-sub">
                        ${timeStr ? `<span>${esc(timeStr)}</span>` : ''}
                        ${walName ? `<span>${timeStr ? '· ' : ''}${esc(walName)}</span>` : ''}
                      </div>
                    </div>
                    <div class="v303-tx-right">
                      <div class="v303-tx-amt ${amtCls}">${amtDisplayHtml}</div>
                      <span class="v303-cat-pill">${esc(catName)}</span>
                    </div>
                    <button type="button" class="v303-tx-more" data-tx-more="${esc(t.id)}" aria-label="Options">
                      ${makeSvg(EXTRA_SVG_PATHS.moreVert, '')}
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('') + (visibleTx.length > homeRenderLimit ? `
      <button type="button" class="v303-load-more" id="v303-load-more-btn">
        ${L(`আরও দেখুন (${visibleTx.length - homeRenderLimit} বাকি)`, `Load More (${visibleTx.length - homeRenderLimit} more)`)}
      </button>
    ` : '');

    listBox.querySelectorAll('.v303-tx-row').forEach((row) => {
      row.onclick = (e) => {
        if (row.dataset.v303Swiped === '1') return;
        if (e.target && e.target.closest && e.target.closest('.v303-tx-more')) return;
        const t = txById.get(row.getAttribute('data-tx-id'));
        if (t) openTxActionSheet(t);
      };
      attachSwipeGestureToRow(row, txById.get(row.getAttribute('data-tx-id')));
    });
    listBox.querySelectorAll('.v303-tx-more').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const t = txById.get(btn.getAttribute('data-tx-more'));
        if (t) openTxActionSheet(t);
      };
    });
    const moreBtn = document.getElementById('v303-load-more-btn');
    if (moreBtn) {
      moreBtn.onclick = () => {
        homeRenderLimit += 70;
        renderCalmLedgerListOnly();
      };
    }
  }

  function openMonthYearPickerSheet() {
    let ov = document.getElementById('v303-month-picker-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'v303-month-picker-overlay';
      ov.className = 'no-translate';
      ov.onclick = (e) => { if (e.target === ov) ov.classList.remove('open'); };
      document.body.appendChild(ov);
    }

    const curYM = homeMonthYM || getCurMonthKeySafe();
    let pickYear = parseInt(curYM.split('-')[0], 10) || new Date().getFullYear();
    const selMonth = parseInt(curYM.split('-')[1], 10) || (new Date().getMonth() + 1);
    const selYear = parseInt(curYM.split('-')[0], 10) || pickYear;
    const months = isEn()
      ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      : ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

    const draw = () => {
      ov.innerHTML = `
        <div class="v303-tx-sheet">
          <div class="v303-sheet-handle"></div>
          <div class="v304-mp-head">
            <button type="button" class="v303-mini-icon-btn" id="v304-mp-yprev" aria-label="Prev Year">${makeSvg(EXTRA_SVG_PATHS.chevronLeft, '')}</button>
            <div class="v304-mp-year">${pickYear}</div>
            <button type="button" class="v303-mini-icon-btn" id="v304-mp-ynext" aria-label="Next Year">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</button>
          </div>
          <div class="v304-mp-grid">
            ${months.map((mName, idx) => {
              const mNum = idx + 1;
              const isAct = pickYear === selYear && mNum === selMonth;
              return `<button type="button" class="v304-mp-cell ${isAct ? 'active' : ''}" data-mnum="${mNum}">${mName}</button>`;
            }).join('')}
          </div>
        </div>
      `;
      document.getElementById('v304-mp-yprev').onclick = () => { pickYear -= 1; draw(); };
      document.getElementById('v304-mp-ynext').onclick = () => { pickYear += 1; draw(); };
      ov.querySelectorAll('[data-mnum]').forEach((btn) => {
        btn.onclick = () => {
          U().haptic(8);
          const m = String(btn.getAttribute('data-mnum')).padStart(2, '0');
          homeMonthYM = `${pickYear}-${m}`;
          homePeriod = 'month';
          homeRenderLimit = 70;
          ov.classList.remove('open');
          renderCalmSummaryCardOnly();
          renderCalmLedgerListOnly();
        };
      });
    };

    draw();
    ov.classList.add('open');
  }

  /* --- v3.0.8 WORKING HOME WIDGETS ENGINE (Live Show/Hide & Reorder on Calm Home!) --- */
  const HOME_WIDGETS_KEY = 'ortholipi_v308_home_widgets';
  const DEFAULT_HOME_WIDGETS = [
    { id: 'summary', bn: 'মোট ব্যালেন্স ও সারাংশ', en: 'Balance & Summary Card', on: true },
    { id: 'quickDock', bn: 'কুইক অ্যাকশন ডক', en: 'Quick Action Dock', on: true },
    { id: 'insight', bn: 'স্মার্ট ইনসাইট ও সঞ্চয়', en: 'Smart Insights', on: true },
    { id: 'wallets', bn: 'ওয়ালেট স্ট্রিপ', en: 'Wallets Strip', on: true },
    { id: 'quickEntry', bn: 'কুইক এন্ট্রি বাটন', en: 'Quick Entry Buttons', on: false },
    { id: 'budget', bn: 'বাজেট সতর্কতা', en: 'Budget Alerts', on: false },
    { id: 'dues', bn: 'দেনা-পাওনা সারসংক্ষেপ', en: 'Dues Summary', on: false },
    { id: 'notes', bn: 'নোটস ও বাকি টাস্ক', en: 'Notes & Tasks', on: true },
    { id: 'forecast', bn: 'স্মার্ট ফোরকাস্ট বার', en: 'Smart Forecast Bar', on: true },
    { id: 'ledger', bn: 'লেনদেন তালিকা ও সার্চ', en: 'Transactions & Search', on: true }
  ];

  function getHomeWidgetsConfig() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(HOME_WIDGETS_KEY) || 'null'); } catch (_) {}
    if (!Array.isArray(saved) || !saved.length) {
      return DEFAULT_HOME_WIDGETS.map((w) => Object.assign({}, w));
    }
    const byId = new Map(DEFAULT_HOME_WIDGETS.map((w) => [w.id, w]));
    const out = [];
    const seen = new Set();
    saved.forEach((item) => {
      if (item && byId.has(item.id) && !seen.has(item.id)) {
        seen.add(item.id);
        out.push(Object.assign({}, byId.get(item.id), { on: Boolean(item.on) }));
      }
    });
    DEFAULT_HOME_WIDGETS.forEach((def) => {
      if (!seen.has(def.id)) {
        const item = Object.assign({}, def);
        if (def.id === 'quickDock') {
          const sIdx = out.findIndex((x) => x.id === 'summary');
          if (sIdx >= 0) out.splice(sIdx + 1, 0, item);
          else out.unshift(item);
        } else {
          out.push(item);
        }
      }
    });
    return out;
  }

  function saveHomeWidgetsConfig(list) {
    try {
      localStorage.setItem(HOME_WIDGETS_KEY, JSON.stringify(list.map((w) => ({ id: w.id, on: Boolean(w.on) }))));
    } catch (_) {}
  }

  function isHomeWidgetEnabled(id) {
    const cfg = getHomeWidgetsConfig();
    const f = cfg.find((w) => w.id === id);
    return f ? Boolean(f.on) : true;
  }

  function openHomeWidgetsCustomizerModal() {
    let draft = getHomeWidgetsConfig();
    const esc = (s) => U().escapeHtml(String(s || ''));

    const renderBody = () => {
      const box = document.getElementById('v308-hw-list');
      if (!box) return;
      box.innerHTML = draft.map((w, idx) => `
        <div class="v303-row" style="min-height:50px;padding:8px 10px;cursor:default;">
          <div style="display:inline-flex;gap:4px;flex-shrink:0;">
            <button type="button" class="v303-mini-icon-btn" data-hw-up="${idx}" ${idx === 0 ? 'disabled style="opacity:0.35;"' : ''} aria-label="Up">↑</button>
            <button type="button" class="v303-mini-icon-btn" data-hw-dn="${idx}" ${idx === draft.length - 1 ? 'disabled style="opacity:0.35;"' : ''} aria-label="Down">↓</button>
          </div>
          <div class="v303-row-main">
            <span class="v303-row-title" style="font-size:0.88rem;">${esc(isEn() ? w.en : w.bn)}</span>
          </div>
          <label class="switch">
            <input type="checkbox" data-hw-chk="${idx}" ${w.on ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>
      `).join('');

      box.querySelectorAll('[data-hw-up]').forEach((b) => {
        b.onclick = () => {
          const i = Number(b.getAttribute('data-hw-up'));
          if (i > 0) {
            const tmp = draft[i - 1]; draft[i - 1] = draft[i]; draft[i] = tmp;
            renderBody();
          }
        };
      });
      box.querySelectorAll('[data-hw-dn]').forEach((b) => {
        b.onclick = () => {
          const i = Number(b.getAttribute('data-hw-dn'));
          if (i < draft.length - 1) {
            const tmp = draft[i + 1]; draft[i + 1] = draft[i]; draft[i] = tmp;
            renderBody();
          }
        };
      });
      box.querySelectorAll('[data-hw-chk]').forEach((inp) => {
        inp.onchange = (e) => {
          const i = Number(inp.getAttribute('data-hw-chk'));
          if (draft[i]) draft[i].on = e.target.checked;
        };
      });
    };

    U().openModal(
      L('হোম উইজেট কাস্টমাইজ', 'Customize Home Widgets'),
      `
        <div class="no-translate" style="display:flex;flex-direction:column;gap:12px;">
          <div style="font-size:0.8rem;color:var(--text-muted);">
            ${L('হোম স্ক্রিনে কোন কার্ডগুলো দেখাবে এবং কোনটির পর কোনটি থাকবে তা সাজিয়ে নিন:', 'Choose which cards appear on Home and in what order:')}
          </div>
          <div class="v303-group" id="v308-hw-list"></div>
          <div style="display:grid;grid-template-columns:1fr 1.5fr;gap:8px;">
            <button type="button" class="btn btn-secondary btn-sm" id="v363-hw-reset">${L('ডিফল্ট রিসেট', 'Reset Default')}</button>
            <button type="button" class="btn btn-primary btn-sm" id="v308-hw-save">${L('পরিবর্তন সেভ করুন', 'Save Changes')}</button>
          </div>
        </div>
      `
    );

    setTimeout(() => {
      renderBody();
      const rstBtn = document.getElementById('v363-hw-reset');
      if (rstBtn) {
        rstBtn.onclick = () => {
          U().haptic(8);
          draft = DEFAULT_HOME_WIDGETS.map((w) => Object.assign({}, w));
          renderBody();
          U().toast(L('ডিফল্ট ক্রম লোড হয়েছে — সেভ চাপুন', 'Default order loaded — tap Save'));
        };
      }
      const saveBtn = document.getElementById('v308-hw-save');
      if (saveBtn) {
        saveBtn.onclick = () => {
          U().haptic(12);
          saveHomeWidgetsConfig(draft);
          U().closeModal();
          renderCalmHomeLedger();
          if (App.V35 && typeof App.V35.refreshForecast === 'function') App.V35.refreshForecast();
          U().toast(L('হোম উইজেট আপডেট হয়েছে', 'Home widgets updated'));
        };
      }
    }, 30);
  }

  function syncFromLegacyWidgetModal(modalBody) {
    if (!modalBody) return;
    const rows = Array.from(modalBody.querySelectorAll('input[type="checkbox"]')).map((inp) => {
      const row = inp.closest('.setting-row, .widget-row, div');
      const txt = (row ? row.textContent : '').toLowerCase();
      return { txt, on: inp.checked };
    });
    if (!rows.length) return;
    const cur = getHomeWidgetsConfig();
    const mapRowToId = (t) => {
      if (t.includes('ব্যালেন্স কার্ড') || t.includes('balance')) return 'summary';
      if (t.includes('ইনসাইট') || t.includes('insight')) return 'insight';
      if (t.includes('ওয়ালেট') || t.includes('wallet')) return 'wallets';
      if (t.includes('কুইক এন্ট্রি') || t.includes('quick entry')) return 'quickEntry';
      if (t.includes('বাজেট') || t.includes('budget')) return 'budget';
      if (t.includes('দেনা-পাওনা') || t.includes('debt') || t.includes('due')) return 'dues';
      if (t.includes('টাস্ক') || t.includes('task') || t.includes('নোট')) return 'notes';
      if (t.includes('সাম্প্রতিক লেনদেন') || t.includes('recent')) return 'ledger';
      return null;
    };
    const nextOrder = [];
    const seen = new Set();
    rows.forEach((r) => {
      const id = mapRowToId(r.txt);
      if (id && !seen.has(id)) {
        seen.add(id);
        const base = cur.find((x) => x.id === id) || DEFAULT_HOME_WIDGETS.find((x) => x.id === id);
        if (base) nextOrder.push(Object.assign({}, base, { on: r.on }));
      }
    });
    cur.forEach((w) => {
      if (!seen.has(w.id)) nextOrder.push(w);
    });
    if (nextOrder.length) {
      saveHomeWidgetsConfig(nextOrder);
      setTimeout(() => renderCalmHomeLedger(), 60);
    }
  }

  function renderExtraWidgetsIntoCalmHome() {
    const esc = (s) => U().escapeHtml(String(s || ''));

    /* 1. Quick Entry Slot */
    const qeEl = document.getElementById('v308-slot-quickEntry');
    if (qeEl) {
      if (!isHomeWidgetEnabled('quickEntry')) {
        qeEl.style.display = 'none';
        qeEl.innerHTML = '';
      } else {
        qeEl.style.display = '';
        qeEl.innerHTML = `
          <div class="v308-qe-bar" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
            <button type="button" class="v304-wal-pill" data-qe-open="income" style="align-items:center;min-width:0;padding:10px 6px;">
              <span style="font-size:0.84rem;font-weight:600;color:var(--income);">+ ${L('আয়', 'Income')}</span>
            </button>
            <button type="button" class="v304-wal-pill" data-qe-open="expense" style="align-items:center;min-width:0;padding:10px 6px;">
              <span style="font-size:0.84rem;font-weight:600;color:var(--expense);">- ${L('ব্যয়', 'Expense')}</span>
            </button>
            <button type="button" class="v304-wal-pill" data-qe-open="transfer" style="align-items:center;min-width:0;padding:10px 6px;">
              <span style="font-size:0.84rem;font-weight:600;color:#2563eb;">⇄ ${L('ট্রান্সফার', 'Transfer')}</span>
            </button>
          </div>
        `;
        qeEl.querySelectorAll('[data-qe-open]').forEach((btn) => {
          btn.onclick = () => {
            U().haptic(8);
            const type = btn.getAttribute('data-qe-open');
            if (App.Core && typeof App.Core.openTxModal === 'function') App.Core.openTxModal(type);
            else if (App.UI && typeof App.UI.openTxModal === 'function') App.UI.openTxModal(type);
            else document.querySelector('.fab, #fab-add, #add-tx-fab')?.click();
          };
        });
      }
    }

    /* 2. Budget Slot */
    const bdEl = document.getElementById('v308-slot-budget');
    if (bdEl) {
      if (!isHomeWidgetEnabled('budget')) {
        bdEl.style.display = 'none';
        bdEl.innerHTML = '';
      } else {
        bdEl.style.display = '';
        const ym = homeMonthYM || getCurMonthKeySafe();
        const accId = S() && S().activeAccountId;
        const budgets = (S() && Array.isArray(S().budgets)) ? S().budgets.filter((b) => !b.accountId || b.accountId === accId) : [];
        const expTx = (S() && typeof S().getMonthTransactions === 'function')
          ? S().getMonthTransactions(ym).filter((t) => t.type === 'expense')
          : ((S() && typeof S().getAccountTransactions === 'function')
            ? S().getAccountTransactions().filter((t) => t.type === 'expense' && String(t.date || '').startsWith(ym))
            : []);
        let totalLim = 0;
        let totalSpent = 0;
        budgets.forEach((b) => {
          const lim = U().safeNum(b.amount || b.limit);
          if (lim <= 0) return;
          totalLim += lim;
          totalSpent += expTx
            .filter((t) => !b.categoryId || b.categoryId === 'all' || t.categoryId === b.categoryId)
            .reduce((s, t) => s + U().safeNum(t.amount), 0);
        });
        const pct = totalLim > 0 ? Math.min(100, Math.round((totalSpent / totalLim) * 100)) : 0;
        bdEl.innerHTML = `
          <div class="v304-notes-bar" id="v308-hw-budget-card" style="flex-direction:column;align-items:stretch;gap:6px;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;">
              <strong style="color:var(--text);font-weight:600;">${L('বাজেট সতর্কতা', 'Budget Status')}</strong>
              <span style="color:${pct >= 85 ? 'var(--expense)' : 'var(--text-muted)'};font-variant-numeric:tabular-nums;">
                ${totalLim > 0 ? `${esc(fmtAmt(totalSpent))} / ${esc(fmtAmt(totalLim))} (${pct}%)` : L('বাজেট সেট করা নেই', 'No budget set')}
              </span>
            </div>
            ${totalLim > 0 ? `<div class="v303-rc-bar-track"><div class="v303-rc-bar-fill" style="width:${pct}%;background:${pct >= 85 ? 'var(--expense)' : '#2563eb'};"></div></div>` : ''}
          </div>
        `;
        const bCard = document.getElementById('v308-hw-budget-card');
        if (bCard) bCard.onclick = () => {
          window.__v304ExplicitTabTapAt = Date.now();
          if (App.UI && typeof App.UI.switchTab === 'function') App.UI.switchTab('tools');
        };
      }
    }

    /* 3. Dues Slot */
    const duEl = document.getElementById('v308-slot-dues');
    if (duEl) {
      if (!isHomeWidgetEnabled('dues')) {
        duEl.style.display = 'none';
        duEl.innerHTML = '';
      } else {
        duEl.style.display = '';
        const accId = S() && S().activeAccountId;
        let rec = 0;
        let pay = 0;
        if (S() && Array.isArray(S().debts)) {
          S().debts.forEach((d) => {
            if (d.accountId !== accId || d.settled) return;
            const rem = Math.max(0, U().safeNum(d.amount) - U().safeNum(d.paidAmount));
            if (d.type === 'receivable') rec += rem;
            else if (d.type === 'payable') pay += rem;
          });
        }
        duEl.innerHTML = `
          <div class="v304-notes-bar" id="v308-hw-dues-card" style="justify-content:space-between;">
            <span style="font-size:0.8rem;font-weight:600;color:var(--text);">${L('দেনা-পাওনা', 'Dues')}</span>
            <div style="display:inline-flex;gap:12px;font-size:0.8rem;font-variant-numeric:tabular-nums;">
              <span class="v303-c-inc">${L('পাওনা:', 'Rec:')} ${esc(fmtAmt(rec))}</span>
              <span class="v303-c-exp">${L('দেনা:', 'Pay:')} ${esc(fmtAmt(pay))}</span>
            </div>
          </div>
        `;
        const dCard = document.getElementById('v308-hw-dues-card');
        if (dCard) dCard.onclick = () => {
          window.__v304ExplicitTabTapAt = Date.now();
          if (App.UI && typeof App.UI.switchTab === 'function') App.UI.switchTab('tools');
        };
      }
    }
  }

  function applyHomeWidgetsOrder(calmRoot) {
    if (!calmRoot) return;
    const slotMap = {
      summary: document.getElementById('v303-sum-mount'),
      quickDock: document.getElementById('v308-slot-quickDock'),
      wallets: document.getElementById('v308-slot-wallets'),
      quickEntry: document.getElementById('v308-slot-quickEntry'),
      budget: document.getElementById('v308-slot-budget'),
      dues: document.getElementById('v308-slot-dues'),
      notes: document.getElementById('v308-slot-notes'),
      ledger: document.getElementById('v308-ledger-section')
    };
    const cfg = getHomeWidgetsConfig();
    cfg.forEach((w) => {
      const el = slotMap[w.id];
      if (el && el.parentNode === calmRoot) {
        calmRoot.appendChild(el);
      }
    });
    const fcSlot = document.getElementById('v35-home-forecast-slot');
    if (fcSlot) {
      const cleanHomeOn = document.documentElement.getAttribute('data-home-clean') === 'true';
      fcSlot.style.display = (!cleanHomeOn && isHomeWidgetEnabled('forecast')) ? '' : 'none';
    }
  }

  function renderWalletsAndNotesStrip() {
    const walMount = document.getElementById('v308-slot-wallets');
    const noteMount = document.getElementById('v308-slot-notes');
    const esc = (s) => U().escapeHtml(String(s || ''));

    /* 1. Wallets Balance Strip */
    if (walMount) {
      const wallets = (S() && typeof S().getAccountWallets === 'function') ? S().getAccountWallets() : [];
      if (!isHomeWidgetEnabled('wallets') || !wallets.length) {
        walMount.style.display = 'none';
        walMount.innerHTML = '';
      } else {
        walMount.style.display = '';
        let totalBal = 0;
        const walItems = wallets.map((w) => {
          let bal = U().safeNum(w.initialBalance);
          if (S() && typeof S().getWalletBalance === 'function') {
            bal = U().safeNum(S().getWalletBalance(w.id));
          }
          totalBal += bal;
          return { id: w.id, name: trDefaultLabel(w.name || L('ওয়ালেট', 'Wallet')), bal };
        });

        walMount.innerHTML = `
          <div class="v304-wallet-strip">
            <button type="button" class="v304-wal-pill ${homeWalletFilter === 'all' ? 'active' : ''}" data-wf="all">
              <span class="v304-wal-name"><span class="v353-wal-ico">${makeSvg(EXTRA_SVG_PATHS.layoutGrid, '')}</span>${L('সব ওয়ালেট', 'All Wallets')}</span>
              <span class="v304-wal-bal">${esc(fmtAmt(totalBal))}</span>
            </button>
            ${walItems.map((w) => `
              <button type="button" class="v304-wal-pill ${homeWalletFilter === w.id ? 'active' : ''}" data-wf="${esc(w.id)}">
                <span class="v304-wal-name"><span class="v353-wal-ico">${makeSvg(EXTRA_SVG_PATHS.walletMini, '')}</span>${esc(w.name)}</span>
                <span class="v304-wal-bal">${esc(fmtAmt(w.bal))}</span>
              </button>
            `).join('')}
          </div>
        `;
        walMount.querySelectorAll('[data-wf]').forEach((btn) => {
          btn.onclick = () => {
            U().haptic(6);
            const wid = btn.getAttribute('data-wf');
            homeWalletFilter = (homeWalletFilter === wid && wid !== 'all') ? 'all' : wid;
            homeRenderLimit = 70;
            renderCalmSummaryCardOnly();
            renderWalletsAndNotesStrip();
            renderCalmLedgerListOnly();
          };
        });
      }
    }

    /* 2. Notes Quick Bar */
    if (noteMount) {
      if (!isHomeWidgetEnabled('notes')) {
        noteMount.style.display = 'none';
        noteMount.innerHTML = '';
      } else {
        noteMount.style.display = '';
        const notes = (S() && Array.isArray(S().notes))
          ? S().notes.filter((n) => !n.accountId || n.accountId === S().activeAccountId)
          : [];
        const latestNote = notes[0];
        const notePreview = latestNote
          ? String(latestNote.title || latestNote.text || latestNote.content || '').trim().slice(0, 42)
          : L('জরুরি নোট ও রিমাইন্ডার লিখে রাখুন', 'Keep quick financial notes');

        noteMount.innerHTML = `
          <button type="button" class="v304-notes-bar" id="v304-open-notes-btn">
            <span class="v304-notes-ico">${makeSvg(EXTRA_SVG_PATHS.clipboard, '')}</span>
            <span class="v304-notes-txt">
              <strong>${L('নোটস', 'Notes')}${notes.length ? ` (${notes.length})` : ''}:</strong>
              <span>${esc(notePreview)}</span>
            </span>
            <span class="v303-chev">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</span>
          </button>
        `;
        const noteBtn = document.getElementById('v304-open-notes-btn');
        if (noteBtn) {
          noteBtn.onclick = () => {
            U().haptic(8);
            if (App.Tools && typeof App.Tools.openNotesModal === 'function') {
              App.Tools.openNotesModal();
            } else if (App.Premium && typeof App.Premium.openNotesModal === 'function') {
              App.Premium.openNotesModal();
            } else {
              window.__v304ExplicitTabTapAt = Date.now();
              if (App.UI && typeof App.UI.switchTab === 'function') App.UI.switchTab('tools');
            }
          };
        }
      }
    }
  }

  function computePeriodComparison(period, curYM, walFilter) {
    const allTx = (S() && typeof S().getAccountTransactions === 'function') ? S().getAccountTransactions() : [];
    const today = U() && typeof U().todayISO === 'function' ? U().todayISO() : localTodayFallback();
    const isWalFiltered = Boolean(walFilter && walFilter !== 'all');
    const baseTx = isWalFiltered
      ? allTx.filter((t) => t.walletId === walFilter || t.toWalletId === walFilter)
      : allTx;

    if (period === 'total') {
      return {
        mode: 'total',
        hasPrev: false,
        curInc: baseTx.filter((t) => t.type === 'income').reduce((s, t) => s + U().safeNum(t.amount), 0),
        curExp: baseTx.filter((t) => t.type === 'expense').reduce((s, t) => s + U().safeNum(t.amount), 0),
        curCount: baseTx.length,
        prevInc: 0, prevExp: 0, prevCount: 0,
        incPct: null, expPct: null, curLabel: L('মোট', 'Total'), prevLabel: ''
      };
    }

    let curMatch;
    let prevMatch;
    let curLabel;
    let prevLabel;
    if (period === 'today') {
      const yd = new Date(`${today}T00:00:00`);
      yd.setDate(yd.getDate() - 1);
      const yest = `${yd.getFullYear()}-${String(yd.getMonth() + 1).padStart(2, '0')}-${String(yd.getDate()).padStart(2, '0')}`;
      curMatch = (dt) => String(dt || '').slice(0, 10) === today;
      prevMatch = (dt) => String(dt || '').slice(0, 10) === yest;
      curLabel = L('আজ', 'Today');
      prevLabel = L('গতকাল', 'Yesterday');
    } else {
      const targetYM = curYM || getCurMonthKeySafe();
      const prevYM = shiftMonthKey(targetYM, -1);
      curMatch = (dt) => inCycleMonth(dt, targetYM);
      prevMatch = (dt) => inCycleMonth(dt, prevYM);
      curLabel = getMonthShortName(targetYM);
      prevLabel = getMonthShortName(prevYM);
    }

    let curInc = 0; let curExp = 0; let curCount = 0;
    let prevInc = 0; let prevExp = 0; let prevCount = 0;
    baseTx.forEach((t) => {
      const a = U().safeNum(t.amount);
      if (curMatch(t.date)) {
        curCount += 1;
        if (t.type === 'income') curInc += a;
        else if (t.type === 'expense') curExp += a;
      } else if (prevMatch(t.date)) {
        prevCount += 1;
        if (t.type === 'income') prevInc += a;
        else if (t.type === 'expense') prevExp += a;
      }
    });
    curInc = Math.round(curInc * 100) / 100;
    curExp = Math.round(curExp * 100) / 100;
    prevInc = Math.round(prevInc * 100) / 100;
    prevExp = Math.round(prevExp * 100) / 100;

    const calcPct = (cur, prev) => {
      if (prev <= 0) return null;
      return Math.round(((cur - prev) / prev) * 100);
    };
    return {
      mode: period,
      hasPrev: prevCount > 0,
      curInc, curExp, curCount,
      prevInc, prevExp, prevCount,
      incPct: prevCount > 0 ? calcPct(curInc, prevInc) : null,
      expPct: prevCount > 0 ? calcPct(curExp, prevExp) : null,
      curLabel, prevLabel
    };
  }

  function renderCmpChipHtml(kind, pct, mode, hasPrev, curAmt, prevAmt, isPriv, curCount) {
    if (mode === 'total') {
      return `<span class="v351-cmp-chip is-muted">${L('মোট হিসাব', 'All-time')}</span>`;
    }
    if (curCount === 0) {
      return `<button type="button" class="v351-cmp-chip is-muted" data-cmp-open="${kind}">${mode === 'today' ? L('আজ নতুন', 'New day') : L('মাস শুরু', 'Month start')}</button>`;
    }
    if (!hasPrev) {
      return `<button type="button" class="v351-cmp-chip is-muted" data-cmp-open="${kind}">${mode === 'today' ? L('নতুন দিন', 'New day') : L('নতুন মাস', 'New month')}</button>`;
    }
    if (pct === null) {
      const zeroTxt = curAmt > 0 ? L('আগে ৳০', 'From ৳0') : '— 0%';
      return `<button type="button" class="v351-cmp-chip is-muted" data-cmp-open="${kind}">${zeroTxt}</button>`;
    }
    if (curAmt <= 0 && prevAmt > 0) {
      return `<button type="button" class="v351-cmp-chip is-muted" data-cmp-open="${kind}">${mode === 'today' ? L('আজ ৳০', '৳0 today') : L('এখনো ৳০', '৳0 so far')}</button>`;
    }
    if (pct === 0) {
      return `<button type="button" class="v351-cmp-chip is-muted" data-cmp-open="${kind}">— 0%</button>`;
    }
    const isUp = pct > 0;
    const isGood = kind === 'inc' ? isUp : !isUp;
    const arrow = isUp ? '↑' : '↓';
    let valTxt;
    if (pct > 99 && prevAmt > 0) {
      const mult = curAmt / prevAmt;
      const multStr = mult >= 10 ? `${Math.round(mult)}×` : `${mult.toFixed(1).replace(/\.0$/, '')}×`;
      valTxt = `${arrow} ${multStr}`;
    } else {
      valTxt = `${arrow} ${Math.abs(pct)}%`;
    }
    const cls = `${isGood ? 'is-good' : 'is-bad'}${isPriv ? ' is-priv' : ''}`;
    return `<button type="button" class="v351-cmp-chip ${cls}" data-cmp-open="${kind}" aria-label="${L('তুলনামূলক বিবরণ দেখুন', 'View comparison')}">${valTxt}</button>`;
  }

  function openPeriodComparisonModal(cmp, curYM) {
    if (!cmp) return;
    const isPriv = Boolean(S() && S().settings && S().settings.privacyMode);
    const curNet = Math.round((cmp.curInc - cmp.curExp) * 100) / 100;
    const prevNet = Math.round((cmp.prevInc - cmp.prevExp) * 100) / 100;
    const diffInc = Math.round((cmp.curInc - cmp.prevInc) * 100) / 100;
    const diffExp = Math.round((cmp.curExp - cmp.prevExp) * 100) / 100;
    const diffNet = Math.round((curNet - prevNet) * 100) / 100;
    const esc = (s) => U().escapeHtml(String(s || ''));

    let safeDailyTxt = '';
    if (cmp.mode === 'month') {
      const targetYM = curYM || getCurMonthKeySafe();
      const [yy, mm] = targetYM.split('-').map((n) => parseInt(n, 10));
      const daysInMon = new Date(yy, mm, 0).getDate();
      const today = U() && typeof U().todayISO === 'function' ? U().todayISO() : localTodayFallback();
      const dayNow = today.startsWith(targetYM) ? Math.max(1, parseInt(today.slice(8, 10), 10)) : daysInMon;
      const daysLeft = Math.max(0, daysInMon - dayNow);
      const safeD = daysLeft > 0 ? Math.max(0, Math.round((cmp.curInc - cmp.curExp) / daysLeft)) : 0;
      safeDailyTxt = isPriv ? '••••' : fmtAmt(safeD, false);
    }

    const fmtSigned = (v) => isPriv ? '••••' : `${v >= 0 ? '+' : '-'}${fmtAmt(Math.abs(v), false)}`;
    U().openModal(
      L(`${cmp.curLabel} বনাম ${cmp.prevLabel || 'আগের সময়'} তুলনা`, `${cmp.curLabel} vs ${cmp.prevLabel || 'Previous'} Comparison`),
      `
        <div class="v351-cmp-modal no-translate">
          ${!cmp.hasPrev ? `<div class="v351-cmp-note">${L('আগের সময়ের কোনো লেনদেন এখনো নেই—পরের দিন বা মাসে স্বয়ংক্রিয় তুলনা দেখতে পাবেন।', 'No records in the previous period yet — comparisons appear automatically once data exists.')}</div>` : ''}
          <div class="v351-cmp-table">
            <div class="v351-cmp-thead">
              <span>${L('বিবরণ', 'Metric')}</span>
              <span>${esc(cmp.prevLabel || '—')}</span>
              <span>${esc(cmp.curLabel)}</span>
              <span>${L('পার্থক্য', 'Delta')}</span>
            </div>
            <div class="v351-cmp-trow">
              <strong>${L('আয়', 'Income')}</strong>
              <span>${esc(fmtAmt(cmp.prevInc))}</span>
              <span class="v303-c-inc">${esc(fmtAmt(cmp.curInc))}</span>
              <span class="${diffInc >= 0 ? 'v303-c-inc' : 'v303-c-exp'}">${esc(fmtSigned(diffInc))}</span>
            </div>
            <div class="v351-cmp-trow">
              <strong>${L('ব্যয়', 'Expense')}</strong>
              <span>${esc(fmtAmt(cmp.prevExp))}</span>
              <span class="v303-c-exp">${esc(fmtAmt(cmp.curExp))}</span>
              <span class="${diffExp <= 0 ? 'v303-c-inc' : 'v303-c-exp'}">${esc(fmtSigned(diffExp))}</span>
            </div>
            <div class="v351-cmp-trow is-total">
              <strong>${L('নিট সঞ্চয়', 'Net Savings')}</strong>
              <span>${esc(fmtAmt(prevNet))}</span>
              <span class="v303-c-rem">${esc(fmtAmt(curNet))}</span>
              <span class="${diffNet >= 0 ? 'v303-c-inc' : 'v303-c-exp'}">${esc(fmtSigned(diffNet))}</span>
            </div>
          </div>
          ${safeDailyTxt ? `
            <div class="v351-cmp-safe-box">
              <span>${L('বাকি দিনের দৈনিক সেফ লিমিট:', 'Safe Daily Limit (remaining days):')}</span>
              <strong>${esc(safeDailyTxt)}</strong>
            </div>
          ` : ''}
          <div style="font-size:0.74rem;color:var(--text-muted);text-align:center;">
            ${L('* তুলনাটি শুধু মূল আয়-ব্যয়ের ওপর করা হয়েছে (জের/বকেয়া ছাড়া)।', '* Comparison reflects raw Income & Expense (excluding carryover/dues).')}
          </div>
        </div>
      `
    );
  }

  function renderCalmSummaryCardOnly() {
    const sumBox = document.getElementById('v303-sum-mount');
    if (!sumBox) return;

    const { income, expense, remaining, carryOverAmt, duesRec, duesPay, walletInitTotal } = computeLedgerSummaryAndRows();
    const isPriv = Boolean(S() && S().settings && S().settings.privacyMode);
    const esc = (s) => U().escapeHtml(String(s || ''));
    const curYM = homeMonthYM || getCurMonthKeySafe();
    const curMonthLabel = getMonthShortName(curYM);
    const curYearShort = curYM.split('-')[0];
    const isOtherYear = curYearShort && curYearShort !== String(new Date().getFullYear());
    const monthBtnText = isOtherYear ? `${curMonthLabel} '${curYearShort.slice(-2)}` : curMonthLabel;

    const metaChips = [];
    if (homePeriod === 'month' && carryOverAmt !== 0) {
      metaChips.push(`${L('গত মাসের অবশিষ্ট:', 'Prev month:')} ${carryOverAmt > 0 ? '+' : ''}${fmtAmt(carryOverAmt)}`);
    }
    if (duesRec > 0 || duesPay > 0) {
      metaChips.push(L('বকেয়া যুক্ত', 'Dues included'));
    }
    if (homePeriod === 'total' && walletInitTotal > 0) {
      metaChips.push(`${L('শুরুর ব্যালেন্স:', 'Opening:')} ${fmtAmt(walletInitTotal)}`);
    }
    if (homePeriod === 'month' && !isPriv && isHomeWidgetEnabled('insight')) {
      const ins = computePositiveMonthInsight(curYM);
      if (ins) metaChips.push(ins);
    }

    const cmp = computePeriodComparison(homePeriod, curYM, homeWalletFilter);
    const incChipHtml = renderCmpChipHtml('inc', cmp.incPct, cmp.mode, cmp.hasPrev, cmp.curInc, cmp.prevInc, isPriv, cmp.curCount);
    const expChipHtml = renderCmpChipHtml('exp', cmp.expPct, cmp.mode, cmp.hasPrev, cmp.curExp, cmp.prevExp, isPriv, cmp.curCount);
    const ratioPct = income > 0 ? Math.min(100, Math.round((expense / income) * 100)) : (expense > 0 ? 100 : 0);
    const ratioRawPct = income > 0 ? Math.round((expense / income) * 100) : 0;
    const savedPct = income > 0 ? Math.max(0, 100 - ratioRawPct) : 0;
    const ratioCls = income <= 0 && expense > 0 ? 'is-danger' : (ratioRawPct >= 95 ? 'is-danger' : (ratioRawPct >= 70 ? 'is-warn' : 'is-ok'));
    const ratioLeftLbl = isPriv
      ? L('আয়-ব্যয় অনুপাত', 'Spend ratio')
      : (income > 0
        ? (ratioRawPct > 100 ? L('আয়ের চেয়ে বেশি ব্যয়', 'Over income') : L(`${ratioRawPct}% ব্যয়`, `${ratioRawPct}% spent`))
        : (expense > 0 ? L('আয় এখনো যুক্ত হয়নি', 'No income yet') : L('কোনো লেনদেন নেই', 'No activity yet')));
    const ratioRightLbl = isPriv
      ? '••••'
      : (income > 0
        ? (ratioRawPct > 100 ? L(`+${ratioRawPct - 100}% ঘাটতি`, `+${ratioRawPct - 100}% over`) : L(`${savedPct}% সঞ্চয়`, `${savedPct}% saved`))
        : '');

    const remNegCls = remaining < 0 ? ' is-neg' : '';
    sumBox.innerHTML = `
      <div class="v354-vault-card v303-sum-card">
        <div class="v303-period-bar" role="tablist">
          <button type="button" class="v303-period-btn ${homePeriod === 'today' ? 'active' : ''}" data-hp="today">${L('আজ', 'Today')}</button>
          <button type="button" class="v303-period-btn ${homePeriod === 'month' ? 'active' : ''}" data-hp="month" id="v304-month-pill-btn">
            <span>${esc(monthBtnText)}</span><span class="v304-caret">▾</span>
          </button>
          <button type="button" class="v303-period-btn ${homePeriod === 'total' ? 'active' : ''}" data-hp="total">${L('মোট', 'Total')}</button>
        </div>

        <div class="v354-bal-row">
          <div class="v354-bal-main">
            <div class="v354-bal-lbl">${L('অবশিষ্ট ব্যালেন্স', 'Remaining Balance')}</div>
            <div class="v354-bal-val${remNegCls}" id="v303-val-rem">${esc(fmtAmt(remaining))}</div>
          </div>
          <div class="v354-bal-actions">
            <button type="button" class="v303-card-pill-btn" id="v303-open-mcard" aria-label="${L('মাসিক রিপোর্ট কার্ড', 'Monthly Report Card')}">
              ${makeSvg(EXTRA_SVG_PATHS.sparkles, '')}
              <span>${L('কার্ড', 'Card')}</span>
            </button>
            <button type="button" class="v303-mini-icon-btn" id="v303-home-eye" aria-label="${isPriv ? L('ব্যালেন্স দেখান', 'Show Balance') : L('ব্যালেন্স লুকান', 'Hide Balance')}">
              ${makeSvg(isPriv ? EXTRA_SVG_PATHS.eyeOff : EXTRA_SVG_PATHS.eyeCheck, '')}
            </button>
          </div>
        </div>

        <div class="v354-io-grid">
          <div class="v354-io-tile is-inc">
            <div class="v354-io-top">
              <span class="v354-io-ico">${makeSvg(EXTRA_SVG_PATHS.arrowDownLeft, '')}</span>
              <span class="v354-io-lbl">${L('আয়', 'Income')}</span>
              ${incChipHtml}
            </div>
            <div class="v354-io-val" id="v303-val-inc">${esc(fmtAmt(income))}</div>
          </div>
          <div class="v354-io-tile is-exp">
            <div class="v354-io-top">
              <span class="v354-io-ico">${makeSvg(EXTRA_SVG_PATHS.arrowUpRight, '')}</span>
              <span class="v354-io-lbl">${L('ব্যয়', 'Expense')}</span>
              ${expChipHtml}
            </div>
            <div class="v354-io-val" id="v303-val-exp">${esc(fmtAmt(expense))}</div>
          </div>
        </div>

        <div class="v354-meter-wrap" aria-label="${esc(ratioLeftLbl)}">
          <div class="v354-meter-head">
            <span class="v354-meter-l">${esc(ratioLeftLbl)}</span>
            ${ratioRightLbl ? `<span class="v354-meter-r ${ratioCls}">${esc(ratioRightLbl)}</span>` : ''}
          </div>
          <div class="v354-meter-track">
            <div class="v354-meter-fill ${ratioCls}" style="width:${isPriv ? 0 : ratioPct}%;"></div>
          </div>
        </div>

        ${metaChips.length ? `
          <div class="v354-meta-row">
            ${metaChips.map((c) => `<span class="v303-meta-chip">${esc(c)}</span>`).join('')}
          </div>
        ` : ''}
      </div>
    `;

    sumBox.querySelectorAll('[data-hp]').forEach((b) => {
      b.onclick = () => {
        U().haptic(6);
        const target = b.getAttribute('data-hp');
        if (target === 'month') {
          if (homePeriod === 'month') {
            openMonthYearPickerSheet();
            return;
          }
          homePeriod = 'month';
        } else {
          homePeriod = target;
        }
        homeRenderLimit = 70;
        renderCalmSummaryCardOnly();
        renderCalmLedgerListOnly();
      };
    });

    const eyeB = document.getElementById('v303-home-eye');
    if (eyeB) {
      eyeB.onclick = async () => {
        U().haptic(8);
        if (App.UI && typeof App.UI.togglePrivacyMode === 'function') {
          App.UI.togglePrivacyMode();
        } else if (S() && typeof S().saveSetting === 'function') {
          await S().saveSetting('privacyMode', !isPriv);
        }
        renderCalmSummaryCardOnly();
        renderWalletsAndNotesStrip();
        renderCalmLedgerListOnly();
      };
    }

    const mcardOpenBtn = document.getElementById('v303-open-mcard');
    if (mcardOpenBtn) {
      mcardOpenBtn.onclick = () => {
        U().haptic(8);
        openMonthlyReportCardOverlay(curYM);
      };
    }

    sumBox.querySelectorAll('[data-cmp-open]').forEach((el) => {
      el.onclick = (ev) => {
        ev.stopPropagation();
        U().haptic(7);
        openPeriodComparisonModal(cmp, curYM);
      };
    });

    animateSummaryNumbers(income, expense, remaining, isPriv);
    if (typeof window.__olSyncPinnedHomeOffsets === 'function') {
      requestAnimationFrame(() => window.__olSyncPinnedHomeOffsets());
    }
  }

  function renderCalmHomeLedger() {
    const home = document.getElementById('view-home');
    if (!home || isHomeReorg) return;
    isHomeReorg = true;
    try {
      const prefs = getLedgerPrefs();
      let legacyHost = document.getElementById('v303-home-legacy-host');
      if (!legacyHost) {
        legacyHost = document.createElement('div');
        legacyHost.id = 'v303-home-legacy-host';
        home.appendChild(legacyHost);
      }

      /* Move legacy children safely into host without touching FABs */
      Array.from(home.children).forEach((ch) => {
        if (ch.id === 'v303-calm-home' || ch.id === 'v303-home-legacy-host') return;
        if (ch.matches && ch.matches('.fab, [id*="fab"], .floating-btn')) return;
        legacyHost.appendChild(ch);
      });

      let calmRoot = document.getElementById('v303-calm-home');
      if (!prefs.calmHomeLedger) {
        legacyHost.classList.remove('v303-hidden');
        if (calmRoot) calmRoot.style.display = 'none';
        return;
      }

      legacyHost.classList.add('v303-hidden');
      if (!calmRoot) {
        calmRoot = document.createElement('div');
        calmRoot.id = 'v303-calm-home';
        calmRoot.className = 'no-translate';
        calmRoot.innerHTML = `
          <div id="v303-sum-mount"></div>
          <div id="v308-slot-quickDock"></div>
          <div id="v308-slot-wallets"></div>
          <div id="v308-slot-quickEntry"></div>
          <div id="v308-slot-budget"></div>
          <div id="v308-slot-dues"></div>
          <div id="v308-slot-notes"></div>
          <div id="v308-ledger-section" style="display:flex;flex-direction:column;gap:12px;">
            <div class="v303-search-wrap">
              ${makeSvg(EXTRA_SVG_PATHS.search, '')}
              <input type="text" id="v303-home-search" autocomplete="off" placeholder="${L('লেনদেন, নোট বা ক্যাটাগরি খুঁজুন...', 'Search transactions, notes, categories...')}" />
              <button type="button" class="v303-search-clear" id="v303-home-search-clr" aria-label="Clear">×</button>
            </div>
            <div id="v353-type-filter-bar" class="v353-flt-bar" role="tablist" aria-label="Filter transactions"></div>
            <div id="v303-ledger-list"></div>
          </div>
        `;
        home.insertBefore(calmRoot, home.firstChild);

        const searchInp = document.getElementById('v303-home-search');
        const clrBtn = document.getElementById('v303-home-search-clr');
        let sTimer = null;
        searchInp.addEventListener('input', () => {
          homeSearchQuery = searchInp.value || '';
          clrBtn.classList.toggle('show', homeSearchQuery.length > 0);
          if (sTimer) clearTimeout(sTimer);
          sTimer = setTimeout(() => {
            homeRenderLimit = 70;
            renderCalmLedgerListOnly();
          }, 90);
        });
        clrBtn.onclick = () => {
          homeSearchQuery = '';
          searchInp.value = '';
          clrBtn.classList.remove('show');
          homeRenderLimit = 70;
          renderCalmLedgerListOnly();
          searchInp.focus();
        };
      }

      calmRoot.style.display = '';
      const sInp = document.getElementById('v303-home-search');
      if (sInp) sInp.placeholder = L('লেনদেন, নোট বা ক্যাটাগরি খুঁজুন...', 'Search transactions, notes, categories...');

      const sumEl = document.getElementById('v303-sum-mount');
      if (sumEl) sumEl.style.display = isHomeWidgetEnabled('summary') ? '' : 'none';
      const ledSec = document.getElementById('v308-ledger-section');
      if (ledSec) ledSec.style.display = isHomeWidgetEnabled('ledger') ? 'flex' : 'none';

      renderCalmSummaryCardOnly();
      renderQuickActionDock();
      renderWalletsAndNotesStrip();
      renderExtraWidgetsIntoCalmHome();
      renderCalmLedgerListOnly();
      applyHomeWidgetsOrder(calmRoot);
      if (App.V35 && typeof App.V35.refreshForecast === 'function') App.V35.refreshForecast();

      if (!homeObserver) {
        homeObserver = new MutationObserver(() => {
          if (isHomeReorg) return;
          const hasUnwrapped = Array.from(home.children).some((ch) =>
            ch.id !== 'v303-calm-home'
            && ch.id !== 'v303-home-legacy-host'
            && !(ch.matches && ch.matches('.fab, [id*="fab"], .floating-btn'))
          );
          if (hasUnwrapped) requestAnimationFrame(() => renderCalmHomeLedger());
        });
        homeObserver.observe(home, { childList: true });
      }
    } finally {
      if (homeObserver) { try { homeObserver.takeRecords(); } catch (_) {} }
      isHomeReorg = false;
    }
  }

  /* --- 3-Second Zero-Friction Entry Engine (Auto-Category + Quick Chips + Inline Calc) --- */
  function buildAutoCategoryHistoryIndex() {
    const allTx = (S() && typeof S().getAccountTransactions === 'function') ? S().getAccountTransactions() : [];
    const exactMap = new Map();
    const tokenMap = new Map();
    const freqNotes = new Map();

    allTx.forEach((t) => {
      if (!t || !t.note || !t.categoryId || t.type === 'transfer') return;
      const cleanNote = String(t.note).trim();
      const lower = cleanNote.toLowerCase();
      if (lower.length < 2) return;

      /* Track frequent notes for 1-tap quick chips */
      const fn = freqNotes.get(lower) || { note: cleanNote, count: 0, catId: t.categoryId, lastAmt: U().safeNum(t.amount), type: t.type };
      fn.count += 1;
      freqNotes.set(lower, fn);

      /* Exact phrase votes */
      const ex = exactMap.get(lower) || {};
      ex[t.categoryId] = (ex[t.categoryId] || 0) + 2;
      exactMap.set(lower, ex);

      /* Word token votes */
      lower.split(/[\s,.\-+/()]+/).filter((w) => w.length >= 2).forEach((w) => {
        const tk = tokenMap.get(w) || {};
        tk[t.categoryId] = (tk[t.categoryId] || 0) + 1;
        tokenMap.set(w, tk);
      });
    });

    const pickTop = (obj) => {
      let bestId = '';
      let bestScore = 0;
      Object.keys(obj || {}).forEach((cid) => {
        if (obj[cid] > bestScore) { bestScore = obj[cid]; bestId = cid; }
      });
      return bestId;
    };

    const topNotes = Array.from(freqNotes.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    return {
      predict(text) {
        const q = String(text || '').trim().toLowerCase();
        if (q.length < 2) return '';
        if (exactMap.has(q)) return pickTop(exactMap.get(q));
        const scores = {};
        q.split(/[\s,.\-+/()]+/).filter((w) => w.length >= 2).forEach((w) => {
          const m = tokenMap.get(w);
          if (m) {
            Object.keys(m).forEach((cid) => { scores[cid] = (scores[cid] || 0) + m[cid]; });
          }
        });
        /* Partial substring fallback against past exact notes */
        if (!Object.keys(scores).length && q.length >= 3) {
          for (const [k, votes] of exactMap.entries()) {
            if (k.includes(q) || q.includes(k)) {
              const c = pickTop(votes);
              if (c) return c;
            }
          }
        }
        return pickTop(scores);
      },
      topNotes
    };
  }

  function applyCategoryToModal(modalBody, catId) {
    if (!modalBody || !catId) return false;
    /* 1. Try <select> with matching option value */
    const selects = Array.from(modalBody.querySelectorAll('select'));
    for (const sel of selects) {
      const opt = Array.from(sel.options || []).find((o) => o.value === catId);
      if (opt) {
        if (sel.value !== catId) {
          sel.value = catId;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return true;
      }
    }
    /* 2. Try category pill/button grid ([data-cat], [data-category-id], [data-id]) */
    const btn = modalBody.querySelector(`[data-cat="${catId}"], [data-category-id="${catId}"], [data-cat-id="${catId}"], button[data-id="${catId}"]`);
    if (btn && typeof btn.click === 'function') {
      if (!btn.classList.contains('active') && !btn.classList.contains('selected')) {
        btn.click();
      }
      return true;
    }
    return false;
  }

  function enhanceTransactionModalIfDetected() {
    const modalOv = document.getElementById('modal-overlay');
    const modalBody = document.getElementById('modal-body');
    if (!modalOv || !modalBody || modalOv.classList.contains('hidden')) return;
    if (modalBody.dataset.v303SmartWired === '1') return;

    /* NEVER inject transaction helpers into Mess Manager, Tuition, or non-transaction forms! */
    if (modalBody.querySelector('#mess-bazar-form, #bz-items-container, #mess-guest-lock-form, #mess-guest-unlock-form, #mess-fixed-bill-form, #mess-deposit-form')) return;

    /* Detect ONLY actual transaction amount & note inputs */
    const amtInp = modalBody.querySelector('#tx-amount, #v303-qe-amt, input[name="amount"], input[id*="tx-amt"]');
    const noteInp = modalBody.querySelector('#tx-note, #v303-qe-note, input[name="note"]');
    if (!amtInp && !noteInp) return;

    const prefs = getLedgerPrefs();
    modalBody.dataset.v303SmartWired = '1';

    /* A. Inline Calculator Helper next to Amount Input */
    const hasBuiltInCalc = Array.from(modalBody.querySelectorAll('button')).some((b) => {
      const t = (b.textContent || '').trim();
      return t === '×' || t === '÷';
    });
    if (amtInp && prefs.inlineCalc && !hasBuiltInCalc && !modalBody.querySelector('#v303-calc-wrap')) {
      const wrap = document.createElement('div');
      wrap.id = 'v303-calc-wrap';
      wrap.className = 'no-translate';
      wrap.innerHTML = `
        <button type="button" class="v303-calc-trigger" id="v303-calc-toggle">
          ${makeSvg(EXTRA_SVG_PATHS.calcMini, '')}
          <span>${L('যোগ-বিয়োগ ক্যালকুলেটর (যেমন: 120+45)', 'Quick Math (e.g. 120+45)')}</span>
        </button>
        <div class="v303-calc-box" id="v303-calc-box">
          <input type="text" inputmode="text" class="v303-calc-inp" id="v303-calc-inp" placeholder="120+45+80" />
          <span class="v303-calc-res" id="v303-calc-res"></span>
          <button type="button" class="v303-calc-apply" id="v303-calc-apply">${L('বসান', 'Apply')}</button>
        </div>
      `;
      amtInp.insertAdjacentElement('afterend', wrap);

      const tog = document.getElementById('v303-calc-toggle');
      const box = document.getElementById('v303-calc-box');
      const cInp = document.getElementById('v303-calc-inp');
      const cRes = document.getElementById('v303-calc-res');
      const cApp = document.getElementById('v303-calc-apply');

      tog.onclick = () => {
        const opening = !box.classList.contains('open');
        box.classList.toggle('open', opening);
        if (opening) {
          if (amtInp.value && !cInp.value) cInp.value = `${amtInp.value}+`;
          cInp.focus();
        }
      };

      const commitCalc = () => {
        const val = safeEvalMathExpr(cInp.value);
        if (val !== null && val > 0) {
          amtInp.value = String(val);
          amtInp.dispatchEvent(new Event('input', { bubbles: true }));
          amtInp.dispatchEvent(new Event('change', { bubbles: true }));
          box.classList.remove('open');
          U().haptic(10);
        }
      };

      cInp.addEventListener('input', () => {
        const val = safeEvalMathExpr(cInp.value);
        cRes.textContent = val !== null ? `= ${getCurrencySym()}${val}` : '';
      });
      cInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitCalc();
        }
      });
      cApp.onclick = commitCalc;
    }

    /* B. Auto-Category Prediction + 1-Tap Frequent Note Chips */
    if (noteInp) {
      const idx = buildAutoCategoryHistoryIndex();
      let userManuallyChangedCat = false;

      modalBody.querySelectorAll('select, [data-cat], [data-category-id], [data-cat-id]').forEach((el) => {
        el.addEventListener('pointerdown', () => { userManuallyChangedCat = true; }, { passive: true });
      });

      const hintEl = document.createElement('div');
      hintEl.className = 'v303-autocat-hint no-translate';
      hintEl.id = 'v303-autocat-hint';
      noteInp.insertAdjacentElement('afterend', hintEl);

      const tryAutoPredict = (text) => {
        if (!prefs.autoCategory || userManuallyChangedCat) return;
        const predictedId = idx.predict(text);
        if (!predictedId) {
          hintEl.classList.remove('show');
          return;
        }
        const ok = applyCategoryToModal(modalBody, predictedId);
        if (ok) {
          const cName = ((S().getCategory && S().getCategory(predictedId)) || {}).name || '';
          if (cName) {
            hintEl.textContent = L(`অটো ক্যাটাগরি: ${cName}`, `Auto category: ${cName}`);
            hintEl.classList.add('show');
          }
        }
      };

      let autoTimer = null;
      noteInp.addEventListener('input', () => {
        if (autoTimer) clearTimeout(autoTimer);
        autoTimer = setTimeout(() => tryAutoPredict(noteInp.value), 140);
      });

      /* Frequent 1-tap note chips */
      if (idx.topNotes.length && !modalBody.querySelector('#v303-quick-note-chips')) {
        const chipRow = document.createElement('div');
        chipRow.id = 'v303-quick-note-chips';
        chipRow.className = 'v303-quick-chips no-translate';
        const esc = (s) => U().escapeHtml(String(s || ''));
        chipRow.innerHTML = idx.topNotes.slice(0, 6).map((item, i) =>
          `<button type="button" class="v303-qchip" data-qi="${i}">${esc(item.note)}</button>`
        ).join('');
        hintEl.insertAdjacentElement('afterend', chipRow);

        chipRow.querySelectorAll('.v303-qchip').forEach((btn) => {
          btn.onclick = () => {
            const item = idx.topNotes[Number(btn.getAttribute('data-qi'))];
            if (!item) return;
            U().haptic(8);
            noteInp.value = item.note;
            noteInp.dispatchEvent(new Event('input', { bubbles: true }));
            if (prefs.autoCategory && item.catId) {
              userManuallyChangedCat = false;
              tryAutoPredict(item.note);
            }
            if (amtInp && !amtInp.value && item.lastAmt > 0) {
              amtInp.value = String(item.lastAmt);
              amtInp.dispatchEvent(new Event('input', { bubbles: true }));
            }
          };
        });
      }
    }
  }

  function installSmartModalObserver() {
    const modalBody = document.getElementById('modal-body');
    const modalOv = document.getElementById('modal-overlay');
    if (!modalBody || !modalOv || modalOv.dataset.v303SmartObs) return;
    modalOv.dataset.v303SmartObs = '1';

    const obs = new MutationObserver(() => {
      if (!modalOv.classList.contains('hidden')) {
        setTimeout(() => {
          enhanceTransactionModalIfDetected();
          const saveLegacyBtn = Array.from(modalBody.querySelectorAll('button')).find((b) =>
            /পরিবর্তন সেভ|save changes|save widgets/i.test(b.textContent || '') && b.id !== 'v308-hw-save'
          );
          if (saveLegacyBtn && !saveLegacyBtn.dataset.v308Synced) {
            saveLegacyBtn.dataset.v308Synced = '1';
            saveLegacyBtn.addEventListener('click', () => syncFromLegacyWidgetModal(modalBody), true);
          }
        }, 60);
      } else {
        delete modalBody.dataset.v303SmartWired;
      }
    });
    obs.observe(modalBody, { childList: true });
    obs.observe(modalOv, { attributes: true, attributeFilter: ['class'] });
  }


  /* =========================================================
     12. PHASE 3 (v3.0.3 FINAL): DELIGHT, SWIPE & PRO FINISH
         • Swipe-to-Edit (Right) & Swipe-to-Delete + 5s Undo (Left)
         • Native Mobile Bottom Sheets + Spring Micro-Animations
         • Smooth Balance Number Roll Animation (260ms Cubic)
         • Shareable Monthly Summary Report Card (High-DPI PNG + Text)
         • Quick Feedback & Bug Report Modal in Settings
     ========================================================= */
  let prevSummaryNums = { inc: null, exp: null, rem: null };
  let summaryAnimRaf = null;

  function injectPhase3DelightStyles() {
    if (document.getElementById('v303-phase3-delight-style')) return;
    const st = document.createElement('style');
    st.id = 'v303-phase3-delight-style';
    st.textContent = `
      /* --- 1. SWIPE-TO-EDIT / SWIPE-TO-DELETE ROWS --- */
      .v303-swipe-item {
        position: relative;
        overflow: hidden;
        background: var(--surface);
      }
      .v303-swipe-item + .v303-swipe-item::before {
        content: '';
        position: absolute;
        top: 0;
        left: 14px;
        right: 14px;
        height: 1px;
        background: var(--v303-divider);
        z-index: 3;
      }
      .v303-swipe-item .v303-tx-row + .v303-tx-row::before {
        display: none;
      }
      .v303-swipe-bg {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        z-index: 1;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.12s ease;
      }
      .v303-swipe-item.swiping .v303-swipe-bg {
        opacity: 1;
      }
      .v303-sw-act {
        height: 100%;
        padding: 0 18px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 0.8rem;
        font-weight: 600;
        color: #ffffff;
      }
      .v303-sw-act svg {
        width: 16px;
        height: 16px;
      }
      .v303-sw-edit {
        background: #2563eb;
        border-top-right-radius: 10px;
        border-bottom-right-radius: 10px;
      }
      .v303-sw-del {
        background: #dc2626;
        border-top-left-radius: 10px;
        border-bottom-left-radius: 10px;
      }
      .v303-swipe-item .v303-tx-row {
        position: relative;
        z-index: 2;
        background: var(--surface);
        will-change: transform;
      }
      .v303-swipe-item .v303-tx-row.v303-sw-snap {
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
      }

      /* --- 2. NATIVE MOBILE BOTTOM SHEETS (ZERO CLIPPING, SINGLE HANDLE) --- */
      @media (max-width: 640px) {
        #modal-overlay:not(.hidden) {
          align-items: flex-end !important;
          justify-content: center !important;
          padding: calc(max(env(safe-area-inset-top, 0px), var(--ol-native-sat, 0px)) + 10px) 0 0 0 !important;
          box-sizing: border-box !important;
          background: rgba(15, 23, 42, 0.48) !important;
        }
        #modal-overlay:not(.hidden) > .modal,
        #modal-overlay:not(.hidden) > .modal-content,
        #modal-overlay:not(.hidden) > .modal-card,
        #modal-overlay:not(.hidden) > .modal-box,
        #modal-overlay:not(.hidden) > div {
          width: 100% !important;
          max-width: 100% !important;
          margin: 0 !important;
          border-radius: 22px 22px 0 0 !important;
          max-height: 100% !important;
          display: flex !important;
          flex-direction: column !important;
          overflow: hidden !important;
          border-bottom: none !important;
          padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 10px) !important;
          animation: v303ModalSheetUp 0.18s cubic-bezier(0.22, 1, 0.36, 1) !important;
          position: relative;
        }
        #modal-body {
          overflow-y: auto !important;
          -webkit-overflow-scrolling: touch !important;
          flex: 1 1 auto !important;
        }
        body.v30-kb-open #modal-overlay:not(.hidden) {
          align-items: flex-end !important;
          padding: calc(max(env(safe-area-inset-top, 0px), var(--ol-native-sat, 0px)) + 10px) 0 var(--v30-kb-inset, 0px) 0 !important;
        }
        body.v30-kb-open #modal-overlay:not(.hidden) > div {
          max-height: 100% !important;
        }
      }

      /* --- 2b. INSTANT NATIVE TAP FEEL (ZERO 300ms DELAY) & REAL FONT SCALING --- */
      button, a, [role="button"], .v303-row, .v303-tx-row, .segment-btn, .nav-item, input, select, label {
        touch-action: manipulation !important;
        -webkit-tap-highlight-color: transparent !important;
      }
      html[data-font="sm"] { font-size: 13.5px !important; }
      html[data-font="md"] { font-size: 15px !important; }
      html[data-font="lg"] { font-size: 16.5px !important; }
      html[data-font="xl"] { font-size: 18px !important; }

      /* Prevent FAB overlapping bottom buttons on Reports, Tools, Records, Settings */
      #view-reports, #view-tools, #view-records, #view-transactions, #view-more {
        padding-bottom: 104px !important;
      }

      /* Fix Giant Star Icon inside Monthly Report Card */
      .v303-rc-insight svg {
        width: 18px !important;
        height: 18px !important;
        flex-shrink: 0 !important;
      }

      /* Flat Home Top Bar Styling */
      .v304-home-brand {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        padding-left: 4px;
      }
      .v304-brand-mark {
        width: 30px;
        height: 30px;
        border-radius: 9px;
        background: var(--primary-soft, rgba(37, 99, 235, 0.14));
        color: var(--primary, #2563eb);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 1rem;
      }
      .v304-brand-text {
        font-size: 1.06rem;
        font-weight: 600;
        color: var(--text);
        letter-spacing: -0.01em;
      }
      .v304-home-actions {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      #v304-top-cloud,
      #v304-top-notif {
        position: relative;
      }
      .v304-notif-dot {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: #ef4444;
        border: 1.5px solid var(--surface);
        display: none;
      }
      .v304-notif-dot.show {
        display: block;
      }
      .v304-sync-dot {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: var(--text-muted);
        opacity: 0.45;
        border: 1.5px solid var(--surface);
      }
      .v304-sync-dot.on {
        background: #16a34a;
        opacity: 1;
      }
      .v304-top-avatar {
        width: 36px;
        height: 36px;
        flex-shrink: 0;
        margin-left: 0;
        border-radius: 999px;
        border: 1.5px solid var(--border);
        background: var(--surface);
        color: var(--text);
        font-size: 0.88rem;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        padding: 0;
        cursor: pointer;
      }
      .v304-top-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      /* Direct Month Caret + Month Picker Sheet */
      .v304-caret {
        display: inline-block;
        margin-left: 4px;
        font-size: 0.72rem;
        opacity: 0.85;
      }
      #v303-month-picker-overlay {
        position: fixed;
        inset: 0;
        z-index: 982;
        background: rgba(15, 23, 42, 0.42);
        display: none;
        align-items: flex-end;
        justify-content: center;
      }
      #v303-month-picker-overlay.open {
        display: flex;
      }
      .v304-mp-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 2px 6px 12px;
      }
      .v304-mp-year {
        font-size: 1.05rem;
        font-weight: 600;
        color: var(--text);
        font-variant-numeric: tabular-nums;
      }
      .v304-mp-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }
      .v304-mp-cell {
        min-height: 44px;
        border-radius: 12px;
        border: 1px solid var(--border);
        background: var(--surface-2);
        color: var(--text);
        font-size: 0.88rem;
        font-weight: 500;
        cursor: pointer;
      }
      .v304-mp-cell.active {
        background: #2563eb;
        border-color: #2563eb;
        color: #ffffff;
        font-weight: 600;
      }

      /* Home Wallets Balance Strip & Notes Quick Bar */
      #v304-wallets-notes-mount {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .v304-wallet-strip {
        display: flex;
        align-items: center;
        gap: 8px;
        overflow-x: auto;
        padding: 1px 0 2px;
        scrollbar-width: none;
      }
      .v304-wallet-strip::-webkit-scrollbar {
        display: none;
      }
      .v304-wal-pill {
        flex-shrink: 0;
        display: inline-flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
        padding: 8px 13px;
        border-radius: 13px;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text);
        box-shadow: var(--v303-shadow);
        cursor: pointer;
        min-width: 96px;
        transition: transform 0.1s ease, border-color 0.14s ease;
      }
      .v304-wal-pill:active {
        transform: scale(0.97);
      }
      .v304-wal-pill.active {
        border-color: #2563eb;
        background: rgba(37, 99, 235, 0.08);
      }
      html[data-theme="dark"] .v304-wal-pill.active {
        border-color: #60a5fa;
        background: rgba(59, 130, 246, 0.16);
      }
      .v304-wal-name {
        font-size: 0.74rem;
        color: var(--text-muted);
        white-space: nowrap;
      }
      .v304-wal-bal {
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--text);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .v304-notes-bar {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 10px 12px;
        border-radius: 13px;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text);
        box-shadow: var(--v303-shadow);
        cursor: pointer;
        text-align: left;
      }
      .v304-notes-bar:active {
        background: var(--surface-2);
      }
      .v304-notes-ico {
        width: 24px;
        height: 24px;
        border-radius: 7px;
        background: rgba(217, 119, 6, 0.12);
        color: #d97706;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .v304-notes-ico svg {
        width: 14px;
        height: 14px;
      }
      .v304-notes-txt {
        flex: 1;
        min-width: 0;
        font-size: 0.8rem;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .v304-notes-txt strong {
        color: var(--text);
        font-weight: 500;
        margin-right: 4px;
      }
      @keyframes v303ModalSheetUp {
        from { transform: translateY(34px); opacity: 0.72; }
        to { transform: translateY(0); opacity: 1; }
      }

      /* --- 3. TACTILE SPRING MICRO-INTERACTIONS --- */
      .v303-period-btn,
      .v303-mini-icon-btn,
      .v303-card-pill-btn,
      .v303-qchip,
      .v303-load-more,
      .v303-rc-btn {
        transition: transform 0.14s cubic-bezier(0.22, 1, 0.36, 1), background 0.15s ease, opacity 0.15s ease;
      }
      .v303-period-btn:active,
      .v303-mini-icon-btn:active,
      .v303-card-pill-btn:active,
      .v303-qchip:active,
      .v303-load-more:active,
      .v303-rc-btn:active {
        transform: scale(0.96);
      }

      .v303-card-pill-btn {
        height: 30px;
        padding: 0 10px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: var(--surface-2);
        color: var(--text);
        font-size: 0.74rem;
        font-weight: 500;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        cursor: pointer;
        white-space: nowrap;
      }
      .v303-card-pill-btn svg {
        width: 13px;
        height: 13px;
        color: #2563eb;
      }
      html[data-theme="dark"] .v303-card-pill-btn svg {
        color: #60a5fa;
      }

      .v303-day-block {
        animation: v303FadeLift 0.2s ease-out;
      }
      @keyframes v303FadeLift {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }

      /* --- 4. SHAREABLE MONTHLY REPORT CARD OVERLAY --- */
      #v303-report-card-overlay {
        position: fixed;
        inset: 0;
        z-index: 985;
        background: rgba(15, 23, 42, 0.52);
        display: none;
        align-items: flex-end;
        justify-content: center;
        padding: 0;
      }
      #v303-report-card-overlay.open {
        display: flex;
      }
      .v303-rc-sheet {
        width: 100%;
        max-width: 520px;
        max-height: 92vh;
        overflow-y: auto;
        background: var(--bg);
        border-top-left-radius: 22px;
        border-top-right-radius: 22px;
        padding: 10px 16px calc(env(safe-area-inset-bottom, 0px) + 20px);
        display: flex;
        flex-direction: column;
        gap: 14px;
        animation: v303ModalSheetUp 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .v303-rc-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .v303-rc-heading {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
      }
      .v303-rc-close {
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text-muted);
        font-size: 1.15rem;
        line-height: 1;
        cursor: pointer;
      }

      /* Visual Preview Card */
      .v303-rc-card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 20px;
        padding: 18px;
        box-shadow: var(--v303-shadow);
        display: flex;
        flex-direction: column;
        gap: 15px;
      }
      .v303-rc-brand-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .v303-rc-brand {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 0.92rem;
        font-weight: 600;
        color: var(--text);
      }
      .v303-rc-logo {
        width: 28px;
        height: 28px;
        border-radius: 9px;
        background: rgba(22, 163, 74, 0.14);
        color: var(--income, #16a34a);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
      }
      .v303-rc-month-pill {
        font-size: 0.78rem;
        font-weight: 500;
        padding: 4px 10px;
        border-radius: 999px;
        background: var(--surface-2);
        color: var(--text-muted);
      }
      .v303-rc-metrics {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        background: var(--surface-2);
        border-radius: 14px;
        padding: 12px 8px;
        text-align: center;
      }
      .v303-rc-m-lbl {
        font-size: 0.74rem;
        color: var(--text-muted);
      }
      .v303-rc-m-val {
        font-size: 0.98rem;
        font-weight: 600;
        margin-top: 3px;
        font-variant-numeric: tabular-nums;
      }
      .v303-rc-insight {
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(22, 163, 74, 0.09);
        color: var(--income, #16a34a);
        font-size: 0.82rem;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .v303-rc-insight.warn {
        background: rgba(217, 119, 6, 0.1);
        color: #d97706;
      }
      .v303-rc-cats {
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .v303-rc-cat-row {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .v303-rc-cat-head {
        display: flex;
        justify-content: space-between;
        font-size: 0.8rem;
        color: var(--text);
      }
      .v303-rc-bar-track {
        width: 100%;
        height: 6px;
        border-radius: 999px;
        background: var(--surface-2);
        overflow: hidden;
      }
      .v303-rc-bar-fill {
        height: 100%;
        border-radius: 999px;
        background: #2563eb;
      }
      .v303-rc-actions {
        display: grid;
        grid-template-columns: 1.3fr 1fr;
        gap: 9px;
      }
      .v303-rc-btn {
        min-height: 44px;
        border-radius: 13px;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text);
        font-size: 0.85rem;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        cursor: pointer;
      }
      .v303-rc-btn.primary {
        background: #2563eb;
        border-color: #2563eb;
        color: #ffffff;
      }
      .v303-rc-btn svg {
        width: 16px;
        height: 16px;
      }
    `;
    document.head.appendChild(st);
  }
  injectPhase3DelightStyles();

  /* --- Direct Edit / Delete Helpers for Swipe --- */
  function triggerDirectTxEdit(tx) {
    if (!tx) return;
    U().haptic(10);
    if (App.Core && typeof App.Core.openTxModal === 'function') {
      App.Core.openTxModal(tx.type, tx.id);
    } else if (App.UI && typeof App.UI.openTxModal === 'function') {
      App.UI.openTxModal(tx.type, tx.id);
    } else {
      openBuiltInQuickEditModal(tx);
    }
  }

  async function triggerDirectTxDelete(tx) {
    if (!tx) return;
    U().haptic(14);
    const backup = Object.assign({}, tx);
    try {
      if (App.Core && typeof App.Core.deleteTransaction === 'function') {
        await App.Core.deleteTransaction(tx.id);
      } else if (DB() && typeof DB().delete === 'function') {
        await DB().delete('transactions', tx.id);
        if (S() && typeof S().loadAll === 'function') await S().loadAll();
      }
      if (App.UI && typeof App.UI.refreshAll === 'function') App.UI.refreshAll();
      showDeleteUndoBar(backup);
    } catch (_) {}
  }

  function attachSwipeGestureToRow(row, tx) {
    if (!row || !tx || row.dataset.v303SwipeWired === '1') return;
    row.dataset.v303SwipeWired = '1';
    const wrapper = row.closest('.v303-swipe-item');
    if (!wrapper) return;

    let startX = 0;
    let startY = 0;
    let curDx = 0;
    let lock = null; // 'h' | 'v'
    let crossed = false;
    const THRESH = 72;

    row.addEventListener('touchstart', (e) => {
      if (!e.touches || e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      curDx = 0;
      lock = null;
      crossed = false;
      row.classList.remove('v303-sw-snap');
    }, { passive: true });

    row.addEventListener('touchmove', (e) => {
      if (!e.touches || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;

      if (!lock) {
        if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) {
          lock = 'v';
          return;
        }
        if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          lock = 'h';
          wrapper.classList.add('swiping');
        } else {
          return;
        }
      }
      if (lock !== 'h') return;

      /* Smooth elastic damping past threshold */
      const sign = dx < 0 ? -1 : 1;
      const abs = Math.abs(dx);
      const clamped = abs <= THRESH ? abs : THRESH + (abs - THRESH) * 0.35;
      curDx = sign * Math.min(110, clamped);
      row.style.transform = `translate3d(${curDx}px, 0, 0)`;

      if (!crossed && abs >= THRESH) {
        crossed = true;
        U().haptic(10);
      } else if (crossed && abs < THRESH - 10) {
        crossed = false;
      }
    }, { passive: true });

    const finishSwipe = () => {
      if (lock !== 'h') return;
      const finalDx = curDx;
      row.dataset.v303Swiped = '1';
      setTimeout(() => { delete row.dataset.v303Swiped; }, 260);
      row.classList.add('v303-sw-snap');

      if (finalDx >= THRESH) {
        row.style.transform = 'translate3d(0, 0, 0)';
        setTimeout(() => {
          wrapper.classList.remove('swiping');
          triggerDirectTxEdit(tx);
        }, 160);
      } else if (finalDx <= -THRESH) {
        row.style.transform = 'translate3d(-105%, 0, 0)';
        row.style.opacity = '0.2';
        setTimeout(() => {
          triggerDirectTxDelete(tx);
        }, 190);
      } else {
        row.style.transform = 'translate3d(0, 0, 0)';
        setTimeout(() => wrapper.classList.remove('swiping'), 210);
      }
      lock = null;
      curDx = 0;
    };

    row.addEventListener('touchend', finishSwipe, { passive: true });
    row.addEventListener('touchcancel', finishSwipe, { passive: true });
  }

  /* --- Smooth Balance Number Roll Animation --- */
  function animateSummaryNumbers(targetInc, targetExp, targetRem, isPriv) {
    if (summaryAnimRaf) {
      cancelAnimationFrame(summaryAnimRaf);
      summaryAnimRaf = null;
    }
    const elInc = document.getElementById('v303-val-inc');
    const elExp = document.getElementById('v303-val-exp');
    const elRem = document.getElementById('v303-val-rem');
    if (!elInc || !elExp || !elRem) return;

    if (isPriv) {
      prevSummaryNums = { inc: targetInc, exp: targetExp, rem: targetRem };
      return;
    }

    const fromInc = prevSummaryNums.inc === null ? targetInc : prevSummaryNums.inc;
    const fromExp = prevSummaryNums.exp === null ? targetExp : prevSummaryNums.exp;
    const fromRem = prevSummaryNums.rem === null ? targetRem : prevSummaryNums.rem;
    prevSummaryNums = { inc: targetInc, exp: targetExp, rem: targetRem };

    if (fromInc === targetInc && fromExp === targetExp && fromRem === targetRem) return;

    const startTs = performance.now();
    const duration = 260;

    const tick = (now) => {
      const p = Math.min(1, (now - startTs) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      const vInc = fromInc + (targetInc - fromInc) * ease;
      const vExp = fromExp + (targetExp - fromExp) * ease;
      const vRem = fromRem + (targetRem - fromRem) * ease;

      elInc.textContent = fmtAmt(vInc, false);
      elExp.textContent = fmtAmt(vExp, false);
      elRem.textContent = fmtAmt(vRem, false);

      if (p < 1) {
        summaryAnimRaf = requestAnimationFrame(tick);
      } else {
        elInc.textContent = fmtAmt(targetInc, false);
        elExp.textContent = fmtAmt(targetExp, false);
        elRem.textContent = fmtAmt(targetRem, false);
        summaryAnimRaf = null;
      }
    };
    summaryAnimRaf = requestAnimationFrame(tick);
  }

  /* --- Positive Monthly Insight Engine --- */
  function computeMonthlyAnalytics(ym) {
    const targetYM = ym || getCurMonthKeySafe();
    const prevYM = shiftMonthKey(targetYM, -1);
    const allTx = (S() && typeof S().getAccountTransactions === 'function') ? S().getAccountTransactions() : [];

    let inc = 0;
    let exp = 0;
    let prevExp = 0;
    let txCount = 0;
    const catTotals = new Map();

    allTx.forEach((t) => {
      const dt = String(t.date || '');
      const a = U().safeNum(t.amount);
      if (dt.startsWith(targetYM)) {
        txCount += 1;
        if (t.type === 'income') inc += a;
        else if (t.type === 'expense') {
          exp += a;
          const cName = ((S().getCategory && S().getCategory(t.categoryId)) || {}).name || L('অন্যান্য', 'Other');
          catTotals.set(cName, (catTotals.get(cName) || 0) + a);
        }
      } else if (dt.startsWith(prevYM) && t.type === 'expense') {
        prevExp += a;
      }
    });

    const net = Math.round((inc - exp) * 100) / 100;
    const savingsRate = inc > 0 ? Math.round(((inc - exp) / inc) * 100) : 0;
    const topCats = Array.from(catTotals.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, amount]) => ({
        name,
        amount: Math.round(amount * 100) / 100,
        pct: exp > 0 ? Math.round((amount / exp) * 100) : 0
      }));

    let insight = '';
    let isPositive = true;
    if (prevExp > 0 && exp > 0 && exp < prevExp) {
      const drop = Math.round(((prevExp - exp) / prevExp) * 100);
      if (drop >= 3) {
        insight = L(`গত মাসের চেয়ে খরচ ${drop}% কমেছে`, `Spending is down ${drop}% vs last month`);
      }
    }
    if (!insight && inc > 0 && savingsRate >= 15) {
      insight = L(`দারুণ! এই মাসে ${savingsRate}% সঞ্চয় হয়েছে`, `Great! You saved ${savingsRate}% this month`);
    } else if (!insight && inc > 0 && net >= 0) {
      insight = L(`এই মাসে আয়ের ভেতরেই আছেন (+${fmtAmt(net, false)})`, `Staying within budget (+${fmtAmt(net, false)})`);
    } else if (!insight && exp > inc && inc > 0) {
      isPositive = false;
      insight = L('এই মাসে ব্যয় আয়ের চেয়ে কিছুটা বেশি হয়েছে', 'Expenses exceeded income this month');
    } else if (!insight && txCount > 0) {
      insight = L(`মোট ${txCount}টি লেনদেন সুন্দরভাবে নথিভুক্ত হয়েছে`, `${txCount} transactions neatly tracked`);
    } else if (!insight) {
      insight = L('এই মাসের হিসাব লেখা শুরু করুন', 'Start tracking your finances this month');
    }

    return { ym: targetYM, label: getMonthYearLabel(targetYM), inc, exp, net, savingsRate, txCount, topCats, insight, isPositive };
  }

  function computePositiveMonthInsight(ym) {
    const a = computeMonthlyAnalytics(ym);
    if (!a.txCount || !a.isPositive) return '';
    return a.insight;
  }

  /* --- High-DPI Offline Canvas Renderer for Shareable Monthly Report Card --- */
  function renderMonthlyCardToBlob(data) {
    return new Promise((resolve) => {
      try {
        const canvas = document.createElement('canvas');
        const W = 1080;
        const H = 1320;
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

        const bg = isDark ? '#11151c' : '#f4f6fa';
        const card = isDark ? '#1a202c' : '#ffffff';
        const soft = isDark ? '#232b3a' : '#eef2f7';
        const text = isDark ? '#e2e8f0' : '#1e293b';
        const muted = isDark ? '#94a3b8' : '#64748b';
        const incC = isDark ? '#34d399' : '#16a34a';
        const expC = isDark ? '#f87171' : '#dc2626';
        const remC = isDark ? '#60a5fa' : '#2563eb';
        const border = isDark ? 'rgba(226,232,240,0.1)' : 'rgba(15,23,42,0.08)';
        const fontBase = "'Hind Siliguri', 'Noto Sans Bengali', sans-serif";

        const roundRect = (x, y, w, h, r) => {
          ctx.beginPath();
          ctx.moveTo(x + r, y);
          ctx.arcTo(x + w, y, x + w, y + h, r);
          ctx.arcTo(x + w, y + h, x, y + h, r);
          ctx.arcTo(x, y + h, x, y, r);
          ctx.arcTo(x, y, x + w, y, r);
          ctx.closePath();
        };

        /* Background */
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        /* Main Card */
        roundRect(64, 72, W - 128, H - 144, 42);
        ctx.fillStyle = card;
        ctx.fill();
        ctx.strokeStyle = border;
        ctx.lineWidth = 2;
        ctx.stroke();

        /* Brand Header */
        roundRect(114, 126, 68, 68, 20);
        ctx.fillStyle = isDark ? 'rgba(52,211,153,0.16)' : 'rgba(22,163,74,0.14)';
        ctx.fill();
        ctx.fillStyle = incC;
        ctx.font = `700 38px ${fontBase}`;
        ctx.textAlign = 'center';
        ctx.fillText(getCurrencySym(), 148, 173);

        ctx.textAlign = 'left';
        ctx.fillStyle = text;
        ctx.font = `600 38px ${fontBase}`;
        ctx.fillText('Ortho Lipi', 202, 160);
        ctx.fillStyle = muted;
        ctx.font = `400 24px ${fontBase}`;
        ctx.fillText(L('মাসিক আর্থিক সারাংশ', 'Monthly Financial Summary'), 202, 194);

        /* Month Badge */
        ctx.font = `500 26px ${fontBase}`;
        const mTxt = data.label;
        const mW = Math.max(190, ctx.measureText(mTxt).width + 52);
        roundRect(W - 114 - mW, 134, mW, 52, 26);
        ctx.fillStyle = soft;
        ctx.fill();
        ctx.fillStyle = muted;
        ctx.textAlign = 'center';
        ctx.fillText(mTxt, W - 114 - mW / 2, 169);

        /* 3-Column Metrics Box */
        roundRect(114, 244, W - 228, 210, 30);
        ctx.fillStyle = soft;
        ctx.fill();

        const cols = [
          { lbl: L('মোট আয়', 'Income'), val: fmtAmt(data.inc, false), col: incC, x: 256 },
          { lbl: L('মোট ব্যয়', 'Expense'), val: fmtAmt(data.exp, false), col: expC, x: 540 },
          { lbl: L('অবশিষ্ট', 'Remaining'), val: fmtAmt(data.net, false), col: remC, x: 824 }
        ];
        cols.forEach((c) => {
          ctx.textAlign = 'center';
          ctx.fillStyle = muted;
          ctx.font = `500 26px ${fontBase}`;
          ctx.fillText(c.lbl, c.x, 316);
          ctx.fillStyle = c.col;
          ctx.font = `700 36px ${fontBase}`;
          ctx.fillText(c.val, c.x, 384);
        });

        /* Insight Banner */
        roundRect(114, 492, W - 228, 92, 24);
        ctx.fillStyle = data.isPositive
          ? (isDark ? 'rgba(52,211,153,0.14)' : 'rgba(22,163,74,0.1)')
          : (isDark ? 'rgba(251,191,36,0.14)' : 'rgba(217,119,6,0.11)');
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = data.isPositive ? incC : '#d97706';
        ctx.font = `600 28px ${fontBase}`;
        ctx.fillText(data.insight, W / 2, 548);

        /* Top Spending Categories */
        ctx.textAlign = 'left';
        ctx.fillStyle = text;
        ctx.font = `600 30px ${fontBase}`;
        ctx.fillText(L('শীর্ষ খরচের খাত', 'Top Spending Categories'), 114, 658);

        if (!data.topCats.length) {
          ctx.fillStyle = muted;
          ctx.font = `400 26px ${fontBase}`;
          ctx.fillText(L('এই মাসে কোনো খরচের তথ্য নেই', 'No expense categories recorded this month'), 114, 720);
        } else {
          let y = 716;
          data.topCats.forEach((c) => {
            ctx.textAlign = 'left';
            ctx.fillStyle = text;
            ctx.font = `500 27px ${fontBase}`;
            ctx.fillText(c.name, 114, y);
            ctx.textAlign = 'right';
            ctx.fillStyle = muted;
            ctx.font = `500 26px ${fontBase}`;
            ctx.fillText(`${fmtAmt(c.amount, false)} (${c.pct}%)`, W - 114, y);

            roundRect(114, y + 20, W - 228, 18, 9);
            ctx.fillStyle = soft;
            ctx.fill();
            const fillW = Math.max(18, ((W - 228) * Math.min(100, c.pct)) / 100);
            roundRect(114, y + 20, fillW, 18, 9);
            ctx.fillStyle = remC;
            ctx.fill();
            y += 108;
          });
        }

        /* Footer */
        ctx.strokeStyle = border;
        ctx.beginPath();
        ctx.moveTo(114, H - 200);
        ctx.lineTo(W - 114, H - 200);
        ctx.stroke();

        const p = getProfileExt();
        ctx.textAlign = 'left';
        ctx.fillStyle = muted;
        ctx.font = `400 24px ${fontBase}`;
        ctx.fillText(p.name ? `${p.name} · ${L('মোট লেনদেন:', 'Entries:')} ${data.txCount}` : `${L('মোট লেনদেন:', 'Entries:')} ${data.txCount}`, 114, H - 140);

        ctx.textAlign = 'right';
        ctx.fillStyle = muted;
        ctx.font = `500 24px ${fontBase}`;
        ctx.fillText('Ortho Lipi LTS', W - 114, H - 140);

        canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
      } catch (_) {
        resolve(null);
      }
    });
  }

  function openMonthlyReportCardOverlay(ym) {
    let ov = document.getElementById('v303-report-card-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'v303-report-card-overlay';
      ov.className = 'no-translate';
      ov.onclick = (e) => { if (e.target === ov) ov.classList.remove('open'); };
      document.body.appendChild(ov);
    }

    let curYM = ym || homeMonthYM || getCurMonthKeySafe();
    const esc = (s) => U().escapeHtml(String(s || ''));

    const renderCard = () => {
      const data = computeMonthlyAnalytics(curYM);
      ov.innerHTML = `
        <div class="v303-rc-sheet">
          <div class="v303-sheet-handle" style="margin-bottom:4px;"></div>
          <div class="v303-rc-top">
            <div class="v303-rc-heading">${L('মাসিক রিপোর্ট কার্ড', 'Monthly Report Card')}</div>
            <div style="display:inline-flex;align-items:center;gap:6px;">
              <button type="button" class="v303-mini-icon-btn" id="v303-rc-prev" aria-label="Prev">${makeSvg(EXTRA_SVG_PATHS.chevronLeft, '')}</button>
              <button type="button" class="v303-mini-icon-btn" id="v303-rc-next" aria-label="Next">${makeSvg(EXTRA_SVG_PATHS.chevronRight, '')}</button>
              <button type="button" class="v303-rc-close" id="v303-rc-close" aria-label="Close">×</button>
            </div>
          </div>

          <div class="v303-rc-card">
            <div class="v303-rc-brand-row">
              <div class="v303-rc-brand">
                <span class="v303-rc-logo">${esc(getCurrencySym())}</span>
                <span>Ortho Lipi</span>
              </div>
              <span class="v303-rc-month-pill">${esc(data.label)}</span>
            </div>

            <div class="v303-rc-metrics">
              <div>
                <div class="v303-rc-m-lbl">${L('আয়', 'Income')}</div>
                <div class="v303-rc-m-val v303-c-inc">${esc(fmtAmt(data.inc, false))}</div>
              </div>
              <div>
                <div class="v303-rc-m-lbl">${L('ব্যয়', 'Expense')}</div>
                <div class="v303-rc-m-val v303-c-exp">${esc(fmtAmt(data.exp, false))}</div>
              </div>
              <div>
                <div class="v303-rc-m-lbl">${L('অবশিষ্ট', 'Remaining')}</div>
                <div class="v303-rc-m-val v303-c-rem">${esc(fmtAmt(data.net, false))}</div>
              </div>
            </div>

            <div class="v303-rc-insight ${data.isPositive ? '' : 'warn'}">
              ${makeSvg(data.isPositive ? EXTRA_SVG_PATHS.sparkles : EXTRA_SVG_PATHS.infoCircle, '')}
              <span>${esc(data.insight)}</span>
            </div>

            ${data.topCats.length ? `
              <div class="v303-rc-cats">
                <div style="font-size:0.8rem;font-weight:600;color:var(--text-muted);">${L('শীর্ষ খরচের খাত', 'Top Spending')}</div>
                ${data.topCats.map((c) => `
                  <div class="v303-rc-cat-row">
                    <div class="v303-rc-cat-head">
                      <span>${esc(c.name)}</span>
                      <span style="color:var(--text-muted);font-variant-numeric:tabular-nums;">${esc(fmtAmt(c.amount, false))} (${c.pct}%)</span>
                    </div>
                    <div class="v303-rc-bar-track"><div class="v303-rc-bar-fill" style="width:${Math.min(100, c.pct)}%;"></div></div>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="v303-rc-actions">
            <button type="button" class="v303-rc-btn primary" id="v303-rc-share-img">
              ${makeSvg(EXTRA_SVG_PATHS.share2, '')}
              <span>${L('কার্ড সেভ / শেয়ার', 'Save / Share Card')}</span>
            </button>
            <button type="button" class="v303-rc-btn" id="v303-rc-copy-txt">
              ${makeSvg(EXTRA_SVG_PATHS.copy, '')}
              <span>${L('টেক্সট কপি', 'Copy Text')}</span>
            </button>
          </div>
        </div>
      `;

      document.getElementById('v303-rc-close').onclick = () => ov.classList.remove('open');
      document.getElementById('v303-rc-prev').onclick = () => { curYM = shiftMonthKey(curYM, -1); renderCard(); };
      document.getElementById('v303-rc-next').onclick = () => { curYM = shiftMonthKey(curYM, 1); renderCard(); };

      document.getElementById('v303-rc-copy-txt').onclick = () => {
        const lines = [
          `Ortho Lipi — ${data.label}`,
          `${L('আয়', 'Income')}: ${fmtAmt(data.inc, false)}`,
          `${L('ব্যয়', 'Expense')}: ${fmtAmt(data.exp, false)}`,
          `${L('অবশিষ্ট', 'Remaining')}: ${fmtAmt(data.net, false)}`,
          data.insight
        ];
        copyTextSafe(lines.join('\n'), L('মাসিক সারাংশ', 'Monthly summary'));
      };

      document.getElementById('v303-rc-share-img').onclick = async () => {
        U().haptic(12);
        const blob = await renderMonthlyCardToBlob(data);
        if (!blob) {
          U().toast(L('কার্ড তৈরি করা যায়নি', 'Could not generate card image'));
          return;
        }
        const fname = `OrthoLipi-Report-${data.ym}.png`;
        try {
          const file = new File([blob], fname, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ title: `Ortho Lipi — ${data.label}`, files: [file] });
            return;
          }
        } catch (_) {}
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        U().toast(L('রিপোর্ট কার্ড ছবি সেভ হয়েছে', 'Report card image saved'));
      };
    };

    renderCard();
    ov.classList.add('open');
  }

  /* --- Rich Feedback, Bug Report & Direct Developer Contact Modal --- */
  function openFeedbackModal() {
    const ver = (App.NativeAndroid && typeof App.NativeAndroid.getInstalledAppVersion === 'function')
      ? App.NativeAndroid.getInstalledAppVersion()
      : (window.APP_VERSION || '3.6.4');
    const esc = (s) => U().escapeHtml(String(s || ''));
    const DEV_EMAIL = 'akashdas23033@gmail.com';
    const DEV_WA = '8801521723033';
    const DEV_TG = 'https://t.me/akash_das33';
    const DEV_FB = 'https://facebook.com/akashchandradas3033';

    U().openModal(
      L('মতামত, বাগ রিপোর্ট ও যোগাযোগ', 'Feedback, Bug Report & Contact'),
      `
        <div class="no-translate" style="display:flex;flex-direction:column;gap:12px;">
          <div style="font-size:0.8rem;color:var(--text-muted);line-height:1.45;">
            ${L('সরাসরি ডেভেলপারের সাথে যোগাযোগ করুন বা নিচে আপনার মতামত ও সমস্যার বিবরণ লিখে পাঠান:', 'Reach the developer directly or send your feedback & bug report below:')}
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <a href="https://wa.me/${DEV_WA}?text=${encodeURIComponent(`হ্যালো আকাশ, Ortho Lipi v${ver} সম্পর্কে কথা বলতে চাই:`)}" target="_blank" rel="noopener"
              class="v303-rc-btn" style="text-decoration:none;border-color:rgba(22,163,74,0.3);color:#16a34a;">
              ${makeSvg(EXTRA_SVG_PATHS.phone, '')}
              <span>WhatsApp</span>
            </a>
            <a href="${DEV_TG}" target="_blank" rel="noopener"
              class="v303-rc-btn" style="text-decoration:none;border-color:rgba(14,165,233,0.32);color:#0284c7;">
              ${makeSvg(EXTRA_SVG_PATHS.send, '')}
              <span>Telegram</span>
            </a>
            <a href="${DEV_FB}" target="_blank" rel="noopener"
              class="v303-rc-btn" style="text-decoration:none;border-color:rgba(37,99,235,0.3);color:#2563eb;">
              ${makeSvg(EXTRA_SVG_PATHS.globe, '')}
              <span>Facebook</span>
            </a>
            <a href="mailto:${DEV_EMAIL}?subject=${encodeURIComponent(`Ortho Lipi v${ver} Support`)}" target="_blank" rel="noopener"
              class="v303-rc-btn" style="text-decoration:none;border-color:rgba(124,58,237,0.3);color:#7c3aed;">
              ${makeSvg(EXTRA_SVG_PATHS.mail, '')}
              <span>Email</span>
            </a>
          </div>

          <div class="segment" style="margin:2px 0 0;">
            <button type="button" class="segment-btn active" data-fb-t="feedback">${L('পরামর্শ', 'Feedback')}</button>
            <button type="button" class="segment-btn" data-fb-t="bug">${L('বাগ রিপোর্ট', 'Bug Report')}</button>
            <button type="button" class="segment-btn" data-fb-t="feature">${L('নতুন ফিচার', 'Feature')}</button>
          </div>

          <div class="chip-bar" style="margin:0;">
            ${[
              L('ডিজাইন/UI', 'UI/Design'),
              L('ক্লাউড সিঙ্ক/ড্রাইভ', 'Cloud/Drive'),
              L('মেস ম্যানেজার', 'Mess Manager'),
              L('সিকিউরিটি/লক', 'Security/Lock')
            ].map((tag) => `<button type="button" class="chip v310-fb-tag" data-fb-tag="${esc(tag)}" style="font-size:0.74rem;padding:4px 9px;">${esc(tag)}</button>`).join('')}
          </div>

          <textarea id="v303-fb-msg" class="form-control" rows="4" placeholder="${L('বিস্তারিত এখানে লিখুন...', 'Describe your feedback or issue in detail...')}"></textarea>

          <div style="font-size:0.73rem;color:var(--text-muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
            <span>Ortho Lipi v${esc(ver)} · ${esc(navigator.onLine ? 'Online' : 'Offline')}</span>
            <span>${esc(DEV_EMAIL)}</span>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" class="btn btn-primary" id="v310-fb-wa">${L('WhatsApp-এ পাঠান', 'Send on WhatsApp')}</button>
            <button type="button" class="btn btn-secondary" id="v303-fb-send">${L('ইমেইল পাঠান', 'Send Email')}</button>
          </div>
          <button type="button" class="btn btn-secondary btn-block" id="v303-fb-copy">${L('রিপোর্ট টেক্সট কপি করুন', 'Copy Report Text')}</button>
        </div>
      `
    );

    setTimeout(() => {
      let fbType = 'Feedback';
      let fbTopic = '';
      document.querySelectorAll('[data-fb-t]').forEach((b) => {
        b.onclick = () => {
          document.querySelectorAll('[data-fb-t]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          const v = b.getAttribute('data-fb-t');
          fbType = v === 'bug' ? 'Bug Report' : (v === 'feature' ? 'Feature Request' : 'Feedback');
        };
      });
      document.querySelectorAll('.v310-fb-tag').forEach((b) => {
        b.onclick = () => {
          const isAct = b.classList.contains('active');
          document.querySelectorAll('.v310-fb-tag').forEach((x) => x.classList.remove('active'));
          if (!isAct) {
            b.classList.add('active');
            fbTopic = b.getAttribute('data-fb-tag') || '';
          } else {
            fbTopic = '';
          }
        };
      });
      const buildBody = () => {
        const msg = (document.getElementById('v303-fb-msg')?.value || '').trim();
        const topicLine = fbTopic ? `Topic: ${fbTopic}\n` : '';
        return `[Ortho Lipi v${ver} — ${fbType}]\n${topicLine}\n${msg || '(No message)'}`;
      };
      const copyBtn = document.getElementById('v303-fb-copy');
      if (copyBtn) copyBtn.onclick = () => copyTextSafe(buildBody(), L('রিপোর্ট', 'Report'));
      const waBtn = document.getElementById('v310-fb-wa');
      if (waBtn) {
        waBtn.onclick = () => {
          window.open(`https://wa.me/${DEV_WA}?text=${encodeURIComponent(buildBody())}`, '_blank');
          U().closeModal();
        };
      }
      const sendBtn = document.getElementById('v303-fb-send');
      if (sendBtn) {
        sendBtn.onclick = () => {
          const subject = encodeURIComponent(`Ortho Lipi v${ver} — ${fbType}`);
          const body = encodeURIComponent(buildBody());
          window.open(`mailto:${DEV_EMAIL}?subject=${subject}&body=${body}`, '_blank');
          U().closeModal();
        };
      }
    }, 30);
  }

  /* --- v3.1.0 REORDER TOOLS TAB BY DAILY USE PRIORITY (Student Special at Very Top!) --- */
  let toolsOrderObs = null;
  let isReorderingTools = false;
  function reorderToolsTabByPriority() {
    const tools = document.getElementById('view-tools');
    if (!tools || isReorderingTools) return;
    isReorderingTools = true;
    try {
      const studentBox = document.getElementById('student-hub-tools-box');
      const v35Sec = document.getElementById('v35-flagship-tools-section');
      const powerSec = document.getElementById('v30-power-tools-section');
      const collabSec = document.getElementById('v30-collab-tools-section');
      const v29Sec = document.getElementById('v29-pro-tools-section');

      /* Group core "প্রিমিয়াম আর্থিক ও দৈনন্দিন টুলস" header + grid into one movable wrapper */
      let dailyWrap = document.getElementById('v310-daily-tools-wrap');
      if (!dailyWrap) {
        const directChildren = Array.from(tools.children);
        const dailyHead = directChildren.find((c) => c.classList && c.classList.contains('section-header'));
        const dailyGrid = directChildren.find((c) => c.classList && c.classList.contains('tools-grid'));
        if (dailyHead && dailyGrid) {
          dailyWrap = document.createElement('div');
          dailyWrap.id = 'v310-daily-tools-wrap';
          dailyWrap.style.marginBottom = '16px';
          dailyWrap.appendChild(dailyHead);
          dailyWrap.appendChild(dailyGrid);
          tools.appendChild(dailyWrap);
        }
      }

      /* Strict Daily-Use Priority Order:
         1. Student Special (Mess Manager & Tuition)
         2. Daily Finance Tools (Wallets, Bazar, Budget, Dues, Notes, Tasks, Split, Calendar)
         3. Smart Money & Power Tools (Envelopes, Subscriptions, Heatmap, Net Worth, Wishlist)
         4. Collaboration, Export & Transfer (Live Room, Reminders, Bank PDF, QR Transfer)
         5. Lifestyle Extras (Tour, Savings Challenge, DPS/EMI, Warranty, Zakat) */
      const ordered = [studentBox, v35Sec, dailyWrap, powerSec, collabSec, v29Sec].filter((el) => el && el.parentNode === tools);
      const isAlreadyOrdered = ordered.length > 0 && ordered.every((el, idx) => tools.children[idx] === el);
      ordered.forEach((el, idx) => {
        const wantTop = idx === 0 ? '0px' : '16px';
        if (el.style.marginTop !== wantTop) el.style.marginTop = wantTop;
        if (el.style.marginBottom !== '0px') el.style.marginBottom = '0px';
        /* Only call appendChild when actually out of order — detaching nodes every frame cancels PC mouse clicks! */
        if (!isAlreadyOrdered) {
          tools.appendChild(el);
        }
      });

      if (!toolsOrderObs) {
        toolsOrderObs = new MutationObserver(() => {
          if (isReorderingTools) return;
          const direct = Array.from(tools.children);
          const hasRawDaily = !document.getElementById('v310-daily-tools-wrap')
            && direct.some((c) => c.classList && c.classList.contains('tools-grid'));
          const wantList = [
            document.getElementById('student-hub-tools-box'),
            document.getElementById('v35-flagship-tools-section'),
            document.getElementById('v310-daily-tools-wrap'),
            document.getElementById('v30-power-tools-section'),
            document.getElementById('v30-collab-tools-section'),
            document.getElementById('v29-pro-tools-section')
          ].filter((el) => el && el.parentNode === tools);
          const outOfOrder = wantList.some((el, idx) => tools.children[idx] !== el);
          if (hasRawDaily || outOfOrder) {
            requestAnimationFrame(() => reorderToolsTabByPriority());
          }
        });
        toolsOrderObs.observe(tools, { childList: true });
      }
    } finally {
      if (toolsOrderObs) { try { toolsOrderObs.takeRecords(); } catch (_) {} }
      isReorderingTools = false;
    }
  }

  /* =========================================================
     8. PUBLIC API & BOOTSTRAP
     ========================================================= */

  /* --- v3.5.1 Pinned Summary Card, Sticky Date Offset & Smart Auto-Hide FAB --- */
  function installPinnedHomeScrollEngine() {
    if (window.__olPinnedEngineInstalled) return;
    window.__olPinnedEngineInstalled = true;

    let lastScrollY = 0;
    let fabIdleTimer = null;
    let boundScrollEl = null;
    let boundLedgerEl = null;
    let rafSync = 0;

    function detectScrollEl() {
      const mc = document.getElementById('main-content');
      if (mc) {
        const cs = window.getComputedStyle(mc);
        const oy = cs.overflowY;
        const canScroll = (oy === 'auto' || oy === 'scroll') && (mc.scrollHeight > mc.clientHeight + 2 || mc.clientHeight < window.innerHeight - 10);
        if (canScroll) return mc;
      }
      return window;
    }

    function getScrollTop(el) {
      if (!el || el === window) return window.pageYOffset || document.documentElement.scrollTop || 0;
      return el.scrollTop || 0;
    }

    function syncPinnedOffsets() {
      rafSync = 0;
      const root = document.documentElement;
      const topbar = document.getElementById('v30-ctx-topbar');
      const sumMount = document.getElementById('v303-sum-mount');
      const mc = document.getElementById('main-content');
      if (mc) {
        const mcs = window.getComputedStyle(mc);
        const pl = parseFloat(mcs.paddingLeft) || 14;
        const pr = parseFloat(mcs.paddingRight) || 14;
        root.style.setProperty('--ol-mc-pl', `${pl}px`);
        root.style.setProperty('--ol-mc-pr', `${pr}px`);
      }
      const tbH = (topbar && topbar.offsetHeight > 0) ? Math.round(topbar.getBoundingClientRect().height) : 58;
      const sumH = (sumMount && sumMount.offsetHeight > 0) ? Math.round(sumMount.getBoundingClientRect().height) : 184;

      root.style.setProperty('--ol-topbar-h', `${tbH}px`);
      root.style.setProperty('--ol-sum-h', `${sumH}px`);
      root.style.setProperty('--ol-hero-total-h', `${tbH + sumH}px`);

      const sc = detectScrollEl();
      const isMcScroll = sc !== window;
      root.style.setProperty('--ol-sum-top', isMcScroll ? '0px' : `${tbH}px`);
      root.style.setProperty('--ol-day-top', `${(isMcScroll ? 0 : tbH) + sumH}px`);
      attachListeners(sc);
    }

    function queueSync() {
      if (!rafSync) rafSync = requestAnimationFrame(syncPinnedOffsets);
    }

    function onScrollEvent(ev) {
      const activeTab = (S() && S().activeTab) || document.documentElement.getAttribute('data-active-tab') || 'home';
      const target = ev && ev.target;
      const ledgerList = document.getElementById('v303-ledger-list');
      const isDesktopWide = document.body.classList.contains('v30-web-wide') && window.innerWidth >= 960;

      if (activeTab !== 'home') {
        document.body.classList.remove('ol-fab-hidden');
        return;
      }

      const sumMount = document.getElementById('v303-sum-mount');
      if (isDesktopWide && target === ledgerList && ledgerList) {
        if (sumMount) sumMount.classList.toggle('ol-is-stuck', ledgerList.scrollTop > 4);
        return;
      }

      const sc = boundScrollEl || detectScrollEl();
      const y = getScrollTop(sc);
      if (sumMount) sumMount.classList.toggle('ol-is-stuck', y > 4);

      if (!isDesktopWide) {
        const delta = y - lastScrollY;
        if (y < 40) {
          document.body.classList.remove('ol-fab-hidden');
        } else if (delta > 8 && y > 80) {
          document.body.classList.add('ol-fab-hidden');
        } else if (delta < -6) {
          document.body.classList.remove('ol-fab-hidden');
        }
        if (fabIdleTimer) clearTimeout(fabIdleTimer);
        fabIdleTimer = setTimeout(() => {
          document.body.classList.remove('ol-fab-hidden');
        }, 950);
      } else {
        document.body.classList.remove('ol-fab-hidden');
      }
      lastScrollY = y;
    }

    function attachListeners(sc) {
      if (boundScrollEl !== sc) {
        if (boundScrollEl) boundScrollEl.removeEventListener('scroll', onScrollEvent);
        boundScrollEl = sc;
        boundScrollEl.addEventListener('scroll', onScrollEvent, { passive: true });
      }
      const ll = document.getElementById('v303-ledger-list');
      if (ll && boundLedgerEl !== ll) {
        if (boundLedgerEl) boundLedgerEl.removeEventListener('scroll', onScrollEvent);
        boundLedgerEl = ll;
        boundLedgerEl.addEventListener('scroll', onScrollEvent, { passive: true });
      }
    }

    window.addEventListener('resize', queueSync, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(queueSync, 180), { passive: true });
    window.__olSyncPinnedHomeOffsets = queueSync;

    /* Reset FAB visibility when switching tabs */
    if (App.UI && typeof App.UI.switchTab === 'function' && !App.UI._olPinTabHook) {
      App.UI._olPinTabHook = true;
      const origSwPin = App.UI.switchTab.bind(App.UI);
      App.UI.switchTab = function (tab) {
        document.body.classList.remove('ol-fab-hidden');
        const res = origSwPin(tab);
        setTimeout(queueSync, 60);
        return res;
      };
    }

    setTimeout(queueSync, 120);
    setTimeout(queueSync, 600);
  }

  App.Design = {
    setThemeMode: setDisplayThemeMode,
    applyDisplayState: applyFintechDisplayState,
    setFontScale,
    openWhatsNew: openWhatsNewModal,
    closeSubpage: closeSettingsSubpage,
    openProfile: openProfileSubpage,
    syncNavLang: syncBottomNavLanguage,
    renderCalmHome: renderCalmHomeLedger,
    isHomeWidgetEnabled,
    syncPinnedOffsets: () => { if (typeof window.__olSyncPinnedHomeOffsets === 'function') window.__olSyncPinnedHomeOffsets(); },
    openAccountSettings: openAccountSettingsSubpage,
    openMonthlyReportCard: openMonthlyReportCardOverlay,
    openFeedback: openFeedbackModal,
    logSecurityEvent: recordSecAudit,
    refreshAccountUI: () => {
      try {
        homePeriod = 'month';
        homeMonthYM = '';
        homeSearchQuery = '';
        homeWalletFilter = 'all';
        homeTypeFilter = 'all';
        homeRenderLimit = 70;
        prevSummaryNums = { inc: null, exp: null, rem: null };
        lastUndoTx = null;
        if (undoTimer) { clearTimeout(undoTimer); undoTimer = null; }
        const undoBar = document.getElementById('v303-undo-bar');
        if (undoBar) undoBar.classList.remove('show');
        const sInp = document.getElementById('v303-home-search');
        if (sInp) sInp.value = '';
        const sClr = document.getElementById('v303-home-search-clr');
        if (sClr) sClr.classList.remove('show');
        applyFintechDisplayState();
        updateContextTopBar();
        if (App.Finance && typeof App.Finance.resetRecordsState === 'function') App.Finance.resetRecordsState();
        renderCalmHomeLedger();
        renderCalmSettingsHubOnly();
        if (activeSubpageId === 'profile') openProfileSubpage();
      } catch (_) {}
    },
    sweepEmojis: (root = document.body) => {
      sweepEmojisInTree(root);
      upgradeEmptyStates(root);
    }
  };


  /* =========================================================
     9. MOBILE KEYBOARD VISIBILITY GUARD (Android / Vivo WebView)
     ========================================================= */
  function installMobileKeyboardGuard() {
    let kbBlurTimer = null;
    const isEditable = (el) => {
      if (!el || el.nodeType !== 1) return false;
      const tag = (el.tagName || '').toUpperCase();
      if (tag === 'TEXTAREA') return true;
      if (tag === 'INPUT') {
        const t = (el.type || 'text').toLowerCase();
        return !['checkbox', 'radio', 'button', 'submit', 'file', 'color', 'range', 'hidden'].includes(t);
      }
      return Boolean(el.isContentEditable);
    };

    const syncViewportInset = () => {
      try {
        const vv = window.visualViewport;
        if (!vv) return;
        const diff = Math.max(0, Math.round(window.innerHeight - vv.height - (vv.offsetTop || 0)));
        document.documentElement.style.setProperty('--v30-kb-inset', diff > 60 ? `${diff}px` : '0px');
        if (diff > 100 && isEditable(document.activeElement)) {
          document.body.classList.add('v30-kb-open');
        }
      } catch (_) {}
    };

    const scrollActiveIntoView = (el) => {
      if (!el || !el.isConnected) return;
      try {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      } catch (_) {
        try { el.scrollIntoView(false); } catch (__) {}
      }
    };

    document.addEventListener('focusin', (e) => {
      if (!isEditable(e.target)) return;
      if (kbBlurTimer) { clearTimeout(kbBlurTimer); kbBlurTimer = null; }
      document.body.classList.add('v30-kb-open');
      syncViewportInset();
      const target = e.target;
      setTimeout(() => { syncViewportInset(); scrollActiveIntoView(target); }, 110);
      setTimeout(() => { syncViewportInset(); scrollActiveIntoView(target); }, 340);
    }, true);

    document.addEventListener('focusout', () => {
      if (kbBlurTimer) clearTimeout(kbBlurTimer);
      kbBlurTimer = setTimeout(() => {
        if (!isEditable(document.activeElement)) {
          document.body.classList.remove('v30-kb-open');
          document.documentElement.style.setProperty('--v30-kb-inset', '0px');
        }
      }, 180);
    }, true);

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => {
        syncViewportInset();
        if (isEditable(document.activeElement)) {
          setTimeout(() => scrollActiveIntoView(document.activeElement), 80);
        }
      });
    }
  }

  const syncPageVis = () => {
    document.documentElement.setAttribute('data-page-hidden', document.hidden ? 'true' : 'false');
  };
  document.addEventListener('visibilitychange', syncPageVis);
  window.addEventListener('pageshow', () => document.documentElement.setAttribute('data-page-hidden', 'false'));
  window.addEventListener('focus', () => document.documentElement.setAttribute('data-page-hidden', 'false'));
  syncPageVis();

  document.addEventListener('DOMContentLoaded', () => {
    try {
      document.documentElement.setAttribute('data-v303-ctx-bar', 'on');
      updateContextTopBar();
    } catch (_) {}
    installMobileKeyboardGuard();
    installSecurityRuntimeGuards();
    installFintechOnboarding();
    installPinnedHomeScrollEngine();

    if (App.UI && typeof App.UI.applyTheme === 'function') {
      const origApply = App.UI.applyTheme.bind(App.UI);
      App.UI.applyTheme = function () {
        origApply();
        applyFintechDisplayState();
      };
    }

    if (App.Vault && typeof App.Vault.setThemeMode === 'function') {
      const origVaultTm = App.Vault.setThemeMode.bind(App.Vault);
      App.Vault.setThemeMode = async function (mode) {
        if (mode === 'amoled') {
          await setDisplayThemeMode('amoled');
          return;
        }
        return origVaultTm(mode);
      };
    }

    if (App.Tools && typeof App.Tools.setFontSize === 'function') {
      App.Tools.setFontSize = setFontScale;
    }

    if (App.UI && typeof App.UI.renderHome === 'function') {
      const origHome = App.UI.renderHome.bind(App.UI);
      App.UI.renderHome = function () {
        origHome();
        polishHomeScreen();
      };
    }

    if (App.Tools && typeof App.Tools.renderMore === 'function') {
      const origMore = App.Tools.renderMore.bind(App.Tools);
      App.Tools.renderMore = function () {
        origMore();
        upgradeSettingsAppearance();
      };
    }

    const observer = new MutationObserver((mutations) => {
      if (isSweeping) return;
      for (const m of mutations) {
        if (m.type === 'childList' && m.addedNodes.length) {
          m.addedNodes.forEach((n) => {
            if (n.nodeType === 1 && !(n.closest && n.closest(SWEEP_SKIP_SEL))) {
              queueSweep(n);
            }
          });
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    if (App.UI && typeof App.UI.switchTab === 'function' && !App.UI._v303CtxHooked) {
      App.UI._v303CtxHooked = true;
      const origSwitchTab = App.UI.switchTab.bind(App.UI);
      App.UI.switchTab = function (tab) {
        const prevTab = (S() && S().activeTab) || document.documentElement.getAttribute('data-active-tab') || 'home';
        if (activeSubpageId && tab && tab !== prevTab) closeSettingsSubpage();
        const res = origSwitchTab(tab);
        const resolvedTab = (S() && S().activeTab) || tab;
        updateContextTopBar(resolvedTab);
        if (resolvedTab === 'reports') setTimeout(fixReportsEnglishRemnants, 120);
        if (resolvedTab === 'tools') setTimeout(reorderToolsTabByPriority, 60);
        syncBottomNavLanguage();
        return res;
      };
    }

    if (App.I18n && typeof App.I18n.setLang === 'function' && !App.I18n._v303LangHooked) {
      App.I18n._v303LangHooked = true;
      const origSetLang = App.I18n.setLang.bind(App.I18n);
      App.I18n.setLang = async function (lang) {
        const res = await origSetLang(lang);
        setTimeout(() => {
          syncBottomNavLanguage();
          updateContextTopBar();
          if (S() && S().activeTab === 'more') reorganizeSettingsIntoGroups();
          renderCalmHomeLedger();
        }, 120);
        return res;
      };
    }

    installSmartModalObserver();

    if (App.UI && typeof App.UI.refreshAll === 'function' && !App.UI._v303RefreshHooked) {
      App.UI._v303RefreshHooked = true;
      const origRefresh = App.UI.refreshAll.bind(App.UI);
      App.UI.refreshAll = function () {
        const res = origRefresh();
        setTimeout(() => renderCalmHomeLedger(), 30);
        return res;
      };
    }

    /* Route ALL legacy App.UI.openProfileModal calls to our ONE unified auto-syncing Profile! */
    if (App.UI && typeof App.UI.openProfileModal === 'function') {
      App.UI.openProfileModal = () => openProfileSubpage();
    }
    if (App.Tools && typeof App.Tools.renderTools === 'function') {
      const origRT = App.Tools.renderTools.bind(App.Tools);
      App.Tools.renderTools = function () {
        origRT();
        setTimeout(reorderToolsTabByPriority, 50);
        setTimeout(reorderToolsTabByPriority, 240);
      };
    }

    setTimeout(() => {
      applyFintechDisplayState();
      polishHomeScreen();
      syncBottomNavLanguage();
      updateContextTopBar();
      reorderToolsTabByPriority();
      if (S() && S().activeTab === 'more') upgradeSettingsAppearance();
      queueSweep(document.body);
    }, 320);
    setTimeout(() => {
      syncBottomNavLanguage();
      updateContextTopBar();
    }, 1100);

    setTimeout(() => {
      const seen = localStorage.getItem(WHATS_NEW_KEY);
      const pinLocked = !document.getElementById('pin-lock-screen')?.classList.contains('hidden');
      const obVisible = !document.getElementById('onboarding-screen')?.classList.contains('hidden');
      const modalOpen = !document.getElementById('modal-overlay')?.classList.contains('hidden');
      if (seen !== WHATS_NEW_VER && !pinLocked && !obVisible && !modalOpen && S() && S().settings && S().settings.onboardingDone) {
        openWhatsNewModal();
      }
    }, 1700);
  });
})();
