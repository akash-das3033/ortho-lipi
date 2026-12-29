/* =========================================================
   অর্থলিপি v2.9 Final — Security & Native Bridge Module
   • Firebase Email/Password Admin Auth + Anonymous User Auth
   • Biometric / Fingerprint Unlock (Capacitor NativeBiometric)
   • App Icon Long-Press Shortcuts Deep-Link Handler
   • Android Home Screen Widget Live Data Sync Bridge
   • Mobile Virtual Keyboard Modal Scroll Fix
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;

  /* Firebase Console -> Project Settings -> General -> Web API Key এখানে বসান */
  const FIREBASE_WEB_API_KEY = 'AIzaSyDKqCkkb5pDR22LmHHkDj8REcudci3F91w';
  const FIREBASE_DB_URL = 'https://hisabpro-ee4ec-default-rtdb.asia-southeast1.firebasedatabase.app';

  const ADMIN_SESSION_KEY = 'ortholipi_fb_admin_session_v29';
  const ANON_SESSION_KEY = 'ortholipi_fb_anon_session_v29';

  function hasValidApiKey() {
    return Boolean(FIREBASE_WEB_API_KEY && !FIREBASE_WEB_API_KEY.includes('PASTE_YOUR'));
  }

  function getPlugins() {
    return (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : {};
  }

  /* =======================================================
     1. FIREBASE AUTH ENGINE (ADMIN EMAIL/PASS + USER ANON)
     ======================================================= */
  let adminSession = null;
  let anonSession = null;

  try { adminSession = JSON.parse(sessionStorage.getItem(ADMIN_SESSION_KEY) || 'null'); } catch (_) {}
  try { anonSession = JSON.parse(localStorage.getItem(ANON_SESSION_KEY) || 'null'); } catch (_) {}

  function isTokenFresh(sess) {
    return Boolean(sess && sess.idToken && sess.expiresAt && Date.now() < (sess.expiresAt - 60000));
  }

  async function refreshIdToken(refreshToken) {
    const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refreshToken)}`
    });
    if (!res.ok) throw new Error('Token refresh failed');
    const data = await res.json();
    return {
      idToken: data.id_token,
      refreshToken: data.refresh_token || refreshToken,
      uid: data.user_id,
      expiresAt: Date.now() + (Number(data.expires_in || 3600) * 1000)
    };
  }

  async function ensureAnonymousAuth() {
    if (!hasValidApiKey() || !navigator.onLine) return null;
    if (isTokenFresh(anonSession)) return anonSession;

    try {
      if (anonSession && anonSession.refreshToken) {
        anonSession = await refreshIdToken(anonSession.refreshToken);
        localStorage.setItem(ANON_SESSION_KEY, JSON.stringify(anonSession));
        return anonSession;
      }
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnSecureToken: true })
      });
      if (!res.ok) return null;
      const data = await res.json();
      anonSession = {
        idToken: data.idToken,
        refreshToken: data.refreshToken,
        uid: data.localId,
        expiresAt: Date.now() + (Number(data.expiresIn || 3600) * 1000)
      };
      localStorage.setItem(ANON_SESSION_KEY, JSON.stringify(anonSession));
      return anonSession;
    } catch (_) {
      return null;
    }
  }

  async function signInAdminEmailPassword(email, password) {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    });
    const data = await res.json();
    if (!res.ok || !data.idToken) {
      throw new Error((data && data.error && data.error.message) || 'লগইন ব্যর্থ হয়েছে');
    }
    adminSession = {
      email: data.email || email,
      uid: data.localId,
      idToken: data.idToken,
      refreshToken: data.refreshToken,
      expiresAt: Date.now() + (Number(data.expiresIn || 3600) * 1000)
    };
    sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminSession));
    return adminSession;
  }

  /* প্রতিটি Firebase Realtime DB রিকোয়েস্টে অটো ?auth=<idToken> যুক্ত করা */
  function installFirebaseAuthFetchBridge() {
    if (!window.fetch || window._v29AuthFetchPatched) return;
    window._v29AuthFetchPatched = true;
    const prevFetch = window.fetch.bind(window);

    window.fetch = async function (input, init) {
      const url = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      if (hasValidApiKey() && url.startsWith(FIREBASE_DB_URL) && !url.includes('auth=')) {
        try {
          let token = '';
          if (adminSession) {
            if (!isTokenFresh(adminSession) && adminSession.refreshToken) {
              adminSession = { ...adminSession, ...(await refreshIdToken(adminSession.refreshToken)) };
              sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminSession));
            }
            if (isTokenFresh(adminSession)) token = adminSession.idToken;
          }
          if (!token && App.CloudAuth && typeof App.CloudAuth.getActiveIdToken === 'function' && App.CloudAuth.isSignedIn()) {
            const userTok = await App.CloudAuth.getActiveIdToken();
            if (userTok) token = userTok;
          }
          if (!token) {
            const anon = await ensureAnonymousAuth();
            if (anon && anon.idToken) token = anon.idToken;
          }
          if (token) {
            const sep = url.includes('?') ? '&' : '?';
            const nextUrl = `${url}${sep}auth=${encodeURIComponent(token)}`;
            return prevFetch(typeof input === 'string' ? nextUrl : new Request(nextUrl, input), init);
          }
        } catch (_) {}
      }
      return prevFetch(input, init);
    };
  }

  /* হার্ডকোডেড পিন (3033) সরিয়ে Firebase Email/Password অ্যাডমিন লগইন */
  function installSecureAdminLogin() {
    const openFirebaseAdminLogin = () => {
      if (!hasValidApiKey()) {
        U().openModal('অ্যাডমিন সিকিউরিটি সেটআপ', `
          <div class="card" style="padding:12px;font-size:0.85rem;line-height:1.6;">
            <strong>🔐 Firebase Auth এখনো সংযুক্ত নয়</strong>
            <p class="setting-sub" style="margin-top:6px;">
              হার্ডকোডেড পিন নিরাপত্তা ঝুঁকি তৈরি করে। নিরাপদ অ্যাডমিন অ্যাক্সেসের জন্য:
            </p>
            <ol style="padding-left:18px;margin:8px 0;color:var(--text-muted);">
              <li>Firebase Console → Authentication → Email/Password এবং Anonymous চালু করুন।</li>
              <li>আপনার ডেভেলপার ইমেইল ও পাসওয়ার্ড দিয়ে ১টি Admin ইউজার তৈরি করুন।</li>
              <li><code>js/v29-security-native.js</code> ফাইলে <code>FIREBASE_WEB_API_KEY</code> বসিয়ে নিন।</li>
            </ol>
          </div>
          <button type="button" class="btn btn-primary btn-block" onclick="App.Utils.closeModal()">বুঝেছি</button>
        `);
        return;
      }

      if (isTokenFresh(adminSession)) {
        if (App.CommunityAdmin) {
          App.CommunityAdmin._authVerified = true;
          App.CommunityAdmin.openAdminDashboard();
        }
        return;
      }

      U().openModal('সিকিউর অ্যাডমিন লগইন (Firebase Auth)', `
        <form id="v29-admin-auth-form">
          <div class="form-group">
            <label class="form-label">অ্যাডমিন ইমেইল *</label>
            <input type="email" id="v29-adm-email" class="form-control" value="${U().escapeHtml((adminSession && adminSession.email) || '')}" placeholder="admin@email.com" required autofocus />
          </div>
          <div class="form-group">
            <label class="form-label">অ্যাডমিন পাসওয়ার্ড *</label>
            <input type="password" id="v29-adm-pass" class="form-control" placeholder="পাসওয়ার্ড লিখুন..." required />
          </div>
          <button type="submit" id="v29-adm-submit" class="btn btn-primary btn-block">🔐 Firebase দিয়ে লগইন করুন</button>
        </form>
      `);

      document.getElementById('v29-admin-auth-form').onsubmit = async (e) => {
        e.preventDefault();
        if (!navigator.onLine) { U().toast('অ্যাডমিন লগইনের জন্য ইন্টারনেট চালু করুন'); return; }
        const btn = document.getElementById('v29-adm-submit');
        const email = document.getElementById('v29-adm-email').value.trim();
        const pass = document.getElementById('v29-adm-pass').value;
        btn.disabled = true;
        btn.textContent = 'যাচাই হচ্ছে...';
        try {
          await signInAdminEmailPassword(email, pass);
          U().haptic(16);
          U().toast('✅ সিকিউর অ্যাডমিন লগইন সফল!');
          if (App.CommunityAdmin) {
            App.CommunityAdmin._authVerified = true;
            /* CommunityAdmin-এর ভেতরের adminUnlocked ফ্ল্যাগ সক্রিয় না থাকলেও সরাসরি ড্যাশবোর্ড খোলা */
            const origOpenDash = App.CommunityAdmin.openAdminDashboard.bind(App.CommunityAdmin);
            origOpenDash();
          }
        } catch (err) {
          btn.disabled = false;
          btn.textContent = '🔐 Firebase দিয়ে লগইন করুন';
          U().toast('ইমেইল বা পাসওয়ার্ড সঠিক হয়নি');
        }
      };
    };

    if (App.CommunityAdmin) {
      App.CommunityAdmin.openAdminPinPrompt = openFirebaseAdminLogin;
      const origOpenDash = App.CommunityAdmin.openAdminDashboard.bind(App.CommunityAdmin);
      App.CommunityAdmin.openAdminDashboard = async function () {
        if (hasValidApiKey() && !isTokenFresh(adminSession)) {
          openFirebaseAdminLogin();
          return;
        }
        return origOpenDash();
      };
    }
    if (App.Finish) {
      App.Finish.openSecretUserMonitor = openFirebaseAdminLogin;
    }
  }

  /* =======================================================
     2. BIOMETRIC / FINGERPRINT UNLOCK (CAPACITOR NATIVE)
     ======================================================= */
  async function tryBiometricUnlock() {
    const plugins = getPlugins();
    const bio = plugins.NativeBiometric || plugins.BiometricAuth;
    if (!bio) {
      U().toast('এই ডিভাইসে বায়োমেট্রিক প্লাগইন উপলব্ধ নয়—পিন দিয়ে আনলক করুন');
      return false;
    }

    try {
      const avail = typeof bio.isAvailable === 'function' ? await bio.isAvailable() : { isAvailable: true };
      if (avail && avail.isAvailable === false) {
        U().toast('ফোনে ফিঙ্গারপ্রিন্ট সেট করা নেই');
        return false;
      }

      if (typeof bio.verifyIdentity === 'function') {
        await bio.verifyIdentity({
          reason: 'অর্থলিপি আনলক করতে আপনার ফিঙ্গারপ্রিন্ট দিন',
          title: 'অর্থলিপি সিকিউরিটি',
          subtitle: 'বায়োমেট্রিক যাচাইকরণ',
          negativeButtonText: 'পিন ব্যবহার করুন'
        });
      } else if (typeof bio.authenticate === 'function') {
        await bio.authenticate({ reason: 'অর্থলিপি আনলক করুন', allowDeviceCredential: false });
      }

      const overlay = document.getElementById('pin-lock-screen');
      if (overlay) {
        overlay.classList.add('hidden');
        overlay.setAttribute('aria-hidden', 'true');
      }
      U().haptic(15);
      return true;
    } catch (_) {
      return false;
    }
  }

  function installBiometricLockHook() {
    if (!App.UI || typeof App.UI.initPinLock !== 'function') return;
    const origPinLock = App.UI.initPinLock.bind(App.UI);

    App.UI.initPinLock = function () {
      origPinLock();
      const overlay = document.getElementById('pin-lock-screen');
      if (!overlay || overlay.classList.contains('hidden')) return;
      if (!S() || !S().settings || !S().settings.biometricEnabled) return;

      const card = overlay.querySelector('.pin-card');
      const isEnLang = Boolean((S() && S().settings && S().settings.appLang === 'en') || document.documentElement.getAttribute('lang') === 'en');
      const bioHtml = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4"/><path d="M5 19.5C5.5 18 6 15 6 12c0-.7.12-1.37.34-2"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M9 6.8a6 6 0 0 1 9 5.2c0 .47 0 1.17-.02 2"/></svg><span>' + (isEnLang ? 'Unlock with Fingerprint' : 'ফিঙ্গারপ্রিন্ট দিয়ে আনলক করুন') + '</span>';
      let bioBtn = document.getElementById('v29-bio-unlock-btn');
      if (card && !bioBtn) {
        bioBtn = document.createElement('button');
        bioBtn.type = 'button';
        bioBtn.id = 'v29-bio-unlock-btn';
        bioBtn.className = 'btn btn-secondary btn-sm';
        bioBtn.style.cssText = 'margin-top:14px;width:100%;border-color:var(--primary);color:var(--primary);display:inline-flex;align-items:center;justify-content:center;gap:8px;';
        bioBtn.onclick = () => tryBiometricUnlock();
        card.appendChild(bioBtn);
      }
      if (bioBtn) bioBtn.innerHTML = bioHtml;

      /* নেটিভ অ্যাপে লক স্ক্রিন খোলামাত্রই তাৎক্ষণিক ফিঙ্গারপ্রিন্ট প্রম্পট */
      const plugins = getPlugins();
      if (plugins.NativeBiometric || plugins.BiometricAuth) {
        setTimeout(() => tryBiometricUnlock(), 50);
      }
    };
  }

  /* =======================================================
     3. APP ICON LONG-PRESS SHORTCUTS & DEEP-LINK ROUTER
     ======================================================= */
  function routeShortcutAction(rawUrlOrAction) {
    const str = String(rawUrlOrAction || '').toLowerCase();
    let action = '';
    if (str.includes('add_tx') || str.includes('quick_add') || /action=add(?:$|&)/.test(str)) action = 'add_tx';
    else if (str.includes('tab=reports') || str.includes('reports')) action = 'reports';
    else if (str.includes('tuition')) action = 'tuition';
    else if (str.includes('mess')) action = 'mess';
    else if (str.includes('search')) action = 'search';
    if (!action) return;

    setTimeout(() => {
      const pinLocked = !document.getElementById('pin-lock-screen')?.classList.contains('hidden');
      const messLocked = Boolean(App.Mess && typeof App.Mess._getState === 'function' && App.Mess._getState().guestLock);
      if (pinLocked || messLocked) return;
      if (action === 'add_tx' && App.UI) App.UI.openTransactionModal();
      else if (action === 'reports' && App.UI && typeof App.UI.switchTab === 'function') App.UI.switchTab('reports');
      else if (action === 'tuition' && App.Tuition) App.Tuition.open();
      else if (action === 'mess' && App.Mess) App.Mess.open();
      else if (action === 'search' && App.V28) App.V28.openSearchModal();
    }, 450);
  }

  function installShortcutRouter() {
    /* URL Query (?action=add_tx / tuition / mess) */
    try {
      const params = new URLSearchParams(window.location.search || '');
      const act = params.get('action') || window.location.hash;
      if (act) routeShortcutAction(act);
    } catch (_) {}

    /* Capacitor Native Deep Link / App Shortcut Intent */
    const plugins = getPlugins();
    if (plugins.App && typeof plugins.App.addListener === 'function') {
      plugins.App.addListener('appUrlOpen', (ev) => {
        if (ev && ev.url) routeShortcutAction(ev.url);
      });
    }
  }

  /* =======================================================
     4. ANDROID HOME SCREEN WIDGET LIVE DATA SYNC BRIDGE
     ======================================================= */
  async function syncHomeWidgetData() {
    if (!S() || !U()) return;
    try {
      const curMonth = U().currentMonthKey();
      const todayISO = U().todayISO();
      const sum = S().getMonthSummary(curMonth);
      let todayExp = 0;
      S().getAccountTransactions().forEach((t) => {
        if (t.date === todayISO && t.type === 'expense') todayExp += U().safeNum(t.amount);
      });

      const payload = {
        balance: U().formatMoneyVisible(S().getTotalBalance()),
        todayExpense: U().formatMoneyVisible(todayExp),
        monthIncome: U().formatMoneyVisible(sum.income),
        monthExpense: U().formatMoneyVisible(sum.expense),
        monthLabel: U().formatMonthBn(curMonth),
        updatedAt: new Date().toISOString()
      };

      localStorage.setItem('ortholipi_widget_snapshot', JSON.stringify(payload));

      /* Capacitor Preferences (Android SharedPreferences: CapacitorStorage) */
      const plugins = getPlugins();
      if (plugins.Preferences && typeof plugins.Preferences.set === 'function') {
        await plugins.Preferences.set({ key: 'ortholipi_widget_data', value: JSON.stringify(payload) });
      }
      if (plugins.WidgetBridge && typeof plugins.WidgetBridge.refresh === 'function') {
        await plugins.WidgetBridge.refresh(payload);
      }
    } catch (_) {}
  }

  /* =======================================================
     5. MOBILE VIRTUAL KEYBOARD MODAL SCROLL FIX
     ======================================================= */
  function installKeyboardScrollFix() {
    document.addEventListener('focusin', (e) => {
      const el = e.target;
      if (!el || !el.closest || !el.closest('.modal-body')) return;
      if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return;
      setTimeout(() => {
        try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
      }, 260);
    });
  }

  App.Security = {
    hasValidApiKey,
    tryBiometricUnlock,
    syncHomeWidgetData,
    routeShortcutAction,
    logoutAdmin() {
      adminSession = null;
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      U().toast('অ্যাডমিন লগআউট সম্পন্ন হয়েছে');
    }
  };

  /* Bootstrap */
  installFirebaseAuthFetchBridge();

  document.addEventListener('DOMContentLoaded', () => {
    installSecureAdminLogin();
    installBiometricLockHook();
    installShortcutRouter();
    installKeyboardScrollFix();

    if (App.UI && typeof App.UI.refreshAll === 'function') {
      const origRef = App.UI.refreshAll.bind(App.UI);
      App.UI.refreshAll = function () {
        origRef();
        syncHomeWidgetData();
      };
    }

    setTimeout(() => {
      ensureAnonymousAuth();
      syncHomeWidgetData();
    }, 1200);
  });
})();