/* =========================================================
   Ortho Lipi — Phase 6: Native Android Capacitor 6 Bridge
   • Native Android BiometricPrompt (Device Fingerprint Unlock)
   • Hardware Back Button (Palette -> Modal -> Home -> Double-Tap Exit)
   • Dynamic AMOLED / Dark / Light Android StatusBar Sync
   • Native Google Sign-In + Google Drive AppData Initialization
   • Clean Splash Screen Hiding & Native Sign-Out Reset
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;

  const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
  const LOCKOUT_KEY = 'ortholipi_v30_pin_lockout';

  function isNativeAndroid() {
    try {
      return Boolean(
        window.Capacitor
        && typeof window.Capacitor.isNativePlatform === 'function'
        && window.Capacitor.isNativePlatform()
      );
    } catch (_) {
      return false;
    }
  }

  function getPlugins() {
    return (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : {};
  }

  function isEn() {
    return Boolean(S() && S().settings && S().settings.appLang === 'en');
  }
  function L(bn, en) {
    return isEn() ? en : bn;
  }

  /* =========================================================
     1. NATIVE ANDROID BIOMETRIC FINGERPRINT UNLOCK
     ========================================================= */
  let bioPromptBusy = false;

  function unlockPinOverlayNow() {
    const overlay = document.getElementById('pin-lock-screen');
    if (overlay) {
      overlay.classList.add('hidden');
      overlay.setAttribute('aria-hidden', 'true');
    }
    const errEl = document.getElementById('pin-error');
    if (errEl) errEl.textContent = '';
    const lockBox = document.getElementById('v30-pin-lockout-box');
    if (lockBox) lockBox.remove();
    try { localStorage.setItem(LOCKOUT_KEY, JSON.stringify({ fails: 0, until: 0 })); } catch (_) {}
  }

  let customBioCallback = null;

  window.__onNativeBioResult = function (ok, errMsg) {
    bioPromptBusy = false;
    if (typeof customBioCallback === 'function') {
      const cb = customBioCallback;
      customBioCallback = null;
      try { cb(Boolean(ok), errMsg || ''); } catch (_) {}
      return;
    }
    if (ok) {
      if (U() && typeof U().haptic === 'function') U().haptic(14);
      unlockPinOverlayNow();
    } else if (errMsg && !/cancel|negative|pin/i.test(String(errMsg))) {
      const errEl = document.getElementById('pin-error');
      if (errEl) errEl.textContent = L('ফিঙ্গারপ্রিন্ট মেলেনি—আবার চেষ্টা করুন বা পিন দিন', 'Fingerprint did not match — retry or use PIN');
    }
  };

  function verifyNativeFingerprint(title, subtitle) {
    return new Promise((resolve) => {
      const nativeBridge = window.OrthoBiometric;
      if (nativeBridge && typeof nativeBridge.authenticate === 'function') {
        try {
          if (typeof nativeBridge.isAvailable === 'function' && !nativeBridge.isAvailable()) {
            resolve({ ok: false, unavailable: true, error: 'Not enrolled' });
            return;
          }
          customBioCallback = (ok, err) => resolve({ ok, error: err || '' });
          bioPromptBusy = true;
          nativeBridge.authenticate(
            title || L('ফিঙ্গারপ্রিন্ট যাচাই করুন', 'Verify Fingerprint'),
            subtitle || L('নিশ্চিত করতে ফিঙ্গারপ্রিন্ট দিন', 'Touch the fingerprint sensor to confirm')
          );
          return;
        } catch (e) {
          customBioCallback = null;
          bioPromptBusy = false;
          resolve({ ok: false, error: (e && e.message) || 'Error' });
          return;
        }
      }
      const plugins = getPlugins();
      const bioPlugin = plugins.NativeBiometric || plugins.BiometricAuth;
      if (bioPlugin && typeof bioPlugin.verifyIdentity === 'function') {
        bioPlugin.verifyIdentity({
          title: title || L('ফিঙ্গারপ্রিন্ট যাচাই করুন', 'Verify Fingerprint'),
          subtitle: subtitle || L('নিশ্চিত করতে ফিঙ্গারপ্রিন্ট দিন', 'Touch sensor')
        }).then(() => resolve({ ok: true })).catch((e) => resolve({ ok: false, error: (e && e.message) || 'Canceled' }));
        return;
      }
      resolve({ ok: false, unavailable: true, error: 'Unsupported' });
    });
  }

  function triggerNativeFingerprint() {
    if (bioPromptBusy) return true;
    const nativeBridge = window.OrthoBiometric;
    if (nativeBridge && typeof nativeBridge.authenticate === 'function') {
      try {
        if (typeof nativeBridge.isAvailable === 'function' && !nativeBridge.isAvailable()) {
          if (U() && typeof U().toast === 'function') {
            U().toast(L('এই ফোনে ফিঙ্গারপ্রিন্ট বা স্ক্রিন লক সেট করা নেই', 'No fingerprint or screen lock enrolled on this phone'));
          }
          return true;
        }
        bioPromptBusy = true;
        nativeBridge.authenticate(
          L('অর্থলিপি আনলক করুন', 'Unlock Ortho Lipi'),
          L('আপনার ফোনের ফিঙ্গারপ্রিন্ট দিন', 'Touch the fingerprint sensor')
        );
        return true;
      } catch (_) {
        bioPromptBusy = false;
      }
    }

    /* Secondary fallback: Capacitor NativeBiometric plugin if present */
    const plugins = getPlugins();
    const bioPlugin = plugins.NativeBiometric || plugins.BiometricAuth;
    if (bioPlugin && typeof bioPlugin.verifyIdentity === 'function') {
      bioPromptBusy = true;
      bioPlugin.verifyIdentity({
        title: L('অর্থলিপি আনলক করুন', 'Unlock Ortho Lipi'),
        subtitle: L('আপনার ফোনের ফিঙ্গারপ্রিন্ট দিন', 'Touch the fingerprint sensor')
      }).then(() => {
        window.__onNativeBioResult(true, '');
      }).catch((e) => {
        window.__onNativeBioResult(false, e && e.message ? e.message : 'Canceled');
      });
      return true;
    }

    return false;
  }

  function installFingerprintButtonBridge() {
    /* Capture-phase click listener guarantees our native BiometricPrompt fires cleanly */
    document.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('#pin-lock-screen button') : null;
      if (!btn) return;
      const id = String(btn.id || '').toLowerCase();
      const txt = String(btn.textContent || '').toLowerCase();
      const isBioBtn = id.includes('bio') || id.includes('finger')
        || txt.includes('ফিঙ্গারপ্রিন্ট') || txt.includes('fingerprint') || txt.includes('biometric');
      if (!isBioBtn) return;

      if (window.OrthoBiometric || isNativeAndroid()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const handled = triggerNativeFingerprint();
        if (!handled && U() && typeof U().toast === 'function') {
          U().toast(L('নতুন APK আপডেট ইনস্টল করলে নেটিভ ফিঙ্গারপ্রিন্ট কাজ করবে', 'Install updated APK for native fingerprint'));
        }
      }
    }, true);

    /* Auto-prompt fingerprint once when PIN screen opens and biometric is enabled */
    if (App.UI && typeof App.UI.initPinLock === 'function') {
      const origInitPin = App.UI.initPinLock.bind(App.UI);
      App.UI.initPinLock = function () {
        origInitPin();
        const overlay = document.getElementById('pin-lock-screen');
        const bioOn = Boolean(S() && S().settings && S().settings.biometricEnabled);
        if (bioOn && overlay && !overlay.classList.contains('hidden') && window.OrthoBiometric) {
          setTimeout(() => {
            if (!overlay.classList.contains('hidden')) triggerNativeFingerprint();
          }, 40);
        }
      };
    }
  }

  /* =========================================================
     2. INITIALIZE NATIVE GOOGLE AUTH (with Google Drive AppData)
     ========================================================= */
  function initNativeGoogleAuth() {
    const plugins = getPlugins();
    if (!plugins.GoogleAuth || typeof plugins.GoogleAuth.initialize !== 'function') return;
    try {
      const cfg = {
        scopes: ['profile', 'email', DRIVE_SCOPE],
        grantOfflineAccess: true
      };
      if (window.ORTHOLIPI_GOOGLE_CLIENT_ID) {
        cfg.clientId = String(window.ORTHOLIPI_GOOGLE_CLIENT_ID).trim();
      }
      plugins.GoogleAuth.initialize(cfg);
    } catch (_) {}
  }

  /* =========================================================
     3. DYNAMIC AMOLED / DARK / LIGHT ANDROID STATUS BAR SYNC
     ========================================================= */
  function syncNativeStatusBar() {
    if (!isNativeAndroid()) return;
    const plugins = getPlugins();
    const sb = plugins.StatusBar;
    if (!sb) return;

    const root = document.documentElement;
    /* Both Light (Royal Sapphire-Teal) & Dark/AMOLED (Midnight Indigo Aurora) heroes are deep vibrant gradients -> crisp white icons */
    const applySafeTopDp = () => {
      try {
        const dp = (window.OrthoWidget && typeof window.OrthoWidget.getStatusBarDp === 'function')
          ? Number(window.OrthoWidget.getStatusBarDp()) || 0
          : 0;
        if (dp > 0 && dp <= 64) {
          root.style.setProperty('--ol-native-sat', `${dp}px`);
          if (typeof window.__olSyncPinnedHomeOffsets === 'function') {
            requestAnimationFrame(() => window.__olSyncPinnedHomeOffsets());
          }
        }
      } catch (_) {}
    };

    try {
      if (typeof sb.setOverlaysWebView === 'function') {
        sb.setOverlaysWebView({ overlay: true }).then(applySafeTopDp).catch(() => {});
      }
      if (typeof sb.setBackgroundColor === 'function') {
        sb.setBackgroundColor({ color: '#00000000' }).catch(() => {});
      }
      if (typeof sb.setStyle === 'function') {
        /* Capacitor 6 StatusBar: DARK = crisp white icons over rich dark/colored hero */
        sb.setStyle({ style: 'DARK' }).catch(() => {});
      }
    } catch (_) {}
  }

  /* =========================================================
     4. ANDROID HARDWARE BACK BUTTON HANDLER (v3.0.4 MASTER FIX)
        • Clears/blocks rogue legacy backButton listeners
        • Never jumps to Home while any Subpage/Sheet/Modal is open
        • Clean step-by-step back navigation across all layers
     ========================================================= */
  let lastBackPress = 0;
  let lastBackHandledAt = 0;
  let lastOverlayClosedAt = 0;
  let blockHomeJumpUntil = 0;
  let masterBackInstalled = false;

  function markOverlayClosed() {
    const now = Date.now();
    lastOverlayClosedAt = now;
    blockHomeJumpUntil = Math.max(blockHomeJumpUntil, now + 650);
  }

  function hasAnyOpenOverlay() {
    const isVisible = (id) => {
      const el = document.getElementById(id);
      return Boolean(el && !el.classList.contains('hidden'));
    };
    const isOpen = (id) => {
      const el = document.getElementById(id);
      return Boolean(el && el.classList.contains('open'));
    };
    return isVisible('v30-pdf-viewer-overlay')
      || isVisible('hisab-share-overlay')
      || isVisible('v30-cmd-overlay')
      || isVisible('confirm-overlay')
      || isVisible('modal-overlay')
      || isOpen('v303-month-picker-overlay')
      || isOpen('v303-report-card-overlay')
      || isOpen('v303-tx-menu-overlay')
      || isOpen('v30-subpage-overlay');
  }

  function isMessGuestLocked() {
    try {
      return Boolean(App.Mess && typeof App.Mess._getState === 'function' && App.Mess._getState().guestLock);
    } catch (_) {
      return false;
    }
  }

  function closeTopmostOverlayIfAny() {
    /* Strict Security Guard: NEVER bypass Mess-Only Guest Lock via Back button! */
    if (isMessGuestLocked()) {
      if (document.getElementById('mess-guest-unlock-form')) {
        if (App.Mess && typeof App.Mess.render === 'function') App.Mess.render(false);
      } else if (App.Mess && typeof App.Mess.promptGuestUnlock === 'function') {
        App.Mess.promptGuestUnlock();
      }
      return true;
    }
    /* 0. In-App Update Banner */
    const updBanner = document.getElementById('v30-inapp-update-banner');
    if (updBanner && !isUpdateDownloading) {
      markOverlayClosed();
      closeUpdateBanner(false);
      return true;
    }

    /* 1. Bank PDF Statement Viewer */
    const pdfOv = document.getElementById('v30-pdf-viewer-overlay');
    if (pdfOv && !pdfOv.classList.contains('hidden')) {
      markOverlayClosed();
      if (App.CollabExport && typeof App.CollabExport.closeStatementViewer === 'function') {
        App.CollabExport.closeStatementViewer();
      } else {
        pdfOv.remove();
      }
      return true;
    }

    /* 2. Smart Share Overlay */
    const shareOv = document.getElementById('hisab-share-overlay');
    if (shareOv && !shareOv.classList.contains('hidden')) {
      markOverlayClosed();
      shareOv.classList.add('hidden');
      return true;
    }

    /* 3. Spotlight Command Palette */
    const cmdOv = document.getElementById('v30-cmd-overlay');
    if (cmdOv && !cmdOv.classList.contains('hidden')) {
      markOverlayClosed();
      cmdOv.classList.add('hidden');
      return true;
    }

    /* 4. Confirm Dialog */
    const confOv = document.getElementById('confirm-overlay');
    if (confOv && !confOv.classList.contains('hidden')) {
      markOverlayClosed();
      const cancelBtn = document.getElementById('confirm-cancel');
      if (cancelBtn) cancelBtn.click();
      else confOv.classList.add('hidden');
      return true;
    }

    /* 5. Modal Overlay (stays on current tab or open Settings subpage!) */
    const modalOv = document.getElementById('modal-overlay');
    if (modalOv && !modalOv.classList.contains('hidden')) {
      markOverlayClosed();
      const backBtn = document.getElementById('v30-modal-back-btn');
      if (backBtn && !backBtn.classList.contains('hidden')) {
        backBtn.click();
      } else if (U() && typeof U().closeModal === 'function') {
        U().closeModal();
      } else {
        modalOv.classList.add('hidden');
      }
      return true;
    }

    /* 6. Month Picker Sheet */
    const mpOv = document.getElementById('v303-month-picker-overlay');
    if (mpOv && mpOv.classList.contains('open')) {
      markOverlayClosed();
      mpOv.classList.remove('open');
      return true;
    }

    /* 7. Monthly Report Card Sheet */
    const rcOv = document.getElementById('v303-report-card-overlay');
    if (rcOv && rcOv.classList.contains('open')) {
      markOverlayClosed();
      rcOv.classList.remove('open');
      return true;
    }

    /* 8. Quick Transaction Action Sheet */
    const txMenuOv = document.getElementById('v303-tx-menu-overlay');
    if (txMenuOv && txMenuOv.classList.contains('open')) {
      markOverlayClosed();
      txMenuOv.classList.remove('open');
      return true;
    }

    /* 9. Grouped Settings Sub-Page Overlay (STAY on Settings tab!) */
    const subOv = document.getElementById('v30-subpage-overlay');
    if (subOv && subOv.classList.contains('open')) {
      markOverlayClosed();
      if (App.Design && typeof App.Design.closeSubpage === 'function') {
        App.Design.closeSubpage();
      } else {
        subOv.classList.remove('open');
      }
      return true;
    }

    return false;
  }

  function installBackOverlayTrackers() {
    /* Track explicit user clicks on bottom nav or top-bar back arrow */
    if (!window.__v304NavClickTracked) {
      window.__v304NavClickTracked = true;
      document.addEventListener('click', (e) => {
        const t = e.target && e.target.closest ? e.target.closest('.bottom-nav button, .bottom-nav .nav-item, #bottom-nav button, #v303-ctx-back') : null;
        if (t) window.__v304ExplicitTabTapAt = Date.now();
      }, true);
    }

    /* Wrap U().closeModal so closing a modal sets the home-jump guard */
    if (U() && typeof U().closeModal === 'function' && !U()._v30CloseTracked) {
      U()._v30CloseTracked = true;
      const origClose = U().closeModal.bind(U());
      U().closeModal = function () {
        const modalOv = document.getElementById('modal-overlay');
        if (modalOv && !modalOv.classList.contains('hidden')) {
          markOverlayClosed();
        }
        return origClose();
      };
    }

    /* Guard App.UI.switchTab('home') against rogue legacy back/popstate jumps */
    if (App.UI && typeof App.UI.switchTab === 'function' && !App.UI._v30TabGuard) {
      App.UI._v30TabGuard = true;
      const origSwitch = App.UI.switchTab.bind(App.UI);
      App.UI.switchTab = function (tab) {
        const now = Date.now();
        const isExplicitTap = (now - (window.__v304ExplicitTabTapAt || 0)) < 350;
        if (tab === 'home' && !isExplicitTap) {
          if (now < blockHomeJumpUntil) return;
          if (hasAnyOpenOverlay()) {
            closeTopmostOverlayIfAny();
            return;
          }
        }
        return origSwitch(tab);
      };
    }

    /* Track direct modal close button / backdrop clicks so trailing history.back() popstate NEVER closes subpage underneath! */
    if (!window.__v308ModalClickTracked) {
      window.__v308ModalClickTracked = true;
      document.addEventListener('click', (e) => {
        const modalOv = document.getElementById('modal-overlay');
        if (!modalOv || modalOv.classList.contains('hidden')) return;
        const t = e.target;
        if (!t) return;
        const isBackdrop = (t === modalOv);
        const isCloseBtn = t.closest && t.closest('#modal-close, .modal-close, #v30-modal-back-btn, [onclick*="closeModal"], [aria-label="Close"], [aria-label="বন্ধ"]');
        if (isBackdrop || isCloseBtn) {
          markOverlayClosed();
        }
      }, true);

      /* Observe #modal-overlay hiding via ANY code path (Save buttons, scripts, etc.) */
      const mOv = document.getElementById('modal-overlay');
      if (mOv && !mOv.dataset.v308HideObs) {
        mOv.dataset.v308HideObs = '1';
        let wasOpen = !mOv.classList.contains('hidden');
        new MutationObserver(() => {
          const isOpen = !mOv.classList.contains('hidden');
          if (wasOpen && !isOpen) markOverlayClosed();
          wasOpen = isOpen;
        }).observe(mOv, { attributes: true, attributeFilter: ['class'] });
      }
    }

    /* Capture popstate before legacy handlers:
       - If a modal JUST closed (< 650ms ago), swallow the trailing history.back() echo so the subpage underneath stays OPEN!
       - Otherwise close only the single topmost overlay cleanly. */
    if (!window.__v304PopTracked) {
      window.__v304PopTracked = true;
      window.addEventListener('popstate', (e) => {
        if (isMessGuestLocked()) {
          e.stopImmediatePropagation();
          if (!document.getElementById('mess-guest-unlock-form') && App.Mess && typeof App.Mess.promptGuestUnlock === 'function') {
            App.Mess.promptGuestUnlock();
          }
          return;
        }
        const now = Date.now();
        if (now - lastOverlayClosedAt < 650 || now - lastBackHandledAt < 450) {
          e.stopImmediatePropagation();
          return;
        }
        if (hasAnyOpenOverlay()) {
          e.stopImmediatePropagation();
          lastBackHandledAt = now;
          closeTopmostOverlayIfAny();
        }
      }, true);
    }
  }

  function handleMasterHardwareBack() {
    const now = Date.now();
    if (now - lastBackHandledAt < 280) return;

    /* Step 0: If PIN Lock Screen is active, never switch tabs or close modals behind it — only double-tap exit */
    const pinOv = document.getElementById('pin-lock-screen');
    if (pinOv && !pinOv.classList.contains('hidden')) {
      lastBackHandledAt = now;
      const capApp = getPlugins().App;
      if (now - lastBackPress < 2000) {
        if (capApp && typeof capApp.exitApp === 'function') capApp.exitApp();
      } else {
        lastBackPress = now;
        if (U() && typeof U().toast === 'function') {
          U().toast(L('বের হতে আবার ব্যাক বাটন চাপুন', 'Press back again to exit'));
        }
      }
      return;
    }

    /* Step 1: Close any open banner / modal / sheet / Settings sub-page */
    if (closeTopmostOverlayIfAny()) {
      lastBackHandledAt = now;
      return;
    }

    /* Step 2: Ignore residual events right after an overlay closed */
    if (now - lastOverlayClosedAt < 500) {
      lastBackHandledAt = now;
      return;
    }

    /* Step 3: If on another tab (Records / Reports / Tools / Settings), go to Home */
    const curTab = (S() && S().activeTab) || document.documentElement.getAttribute('data-active-tab') || 'home';
    if (curTab !== 'home' && App.UI && typeof App.UI.switchTab === 'function') {
      lastBackHandledAt = now;
      window.__v304ExplicitTabTapAt = now;
      App.UI.switchTab('home');
      return;
    }

    /* Step 4: On Home tab: double-tap Back within 2s to exit cleanly */
    lastBackHandledAt = now;
    const capApp = getPlugins().App;
    if (now - lastBackPress < 2000) {
      if (capApp && typeof capApp.exitApp === 'function') capApp.exitApp();
    } else {
      lastBackPress = now;
      if (U() && typeof U().toast === 'function') {
        U().toast(L('বের হতে আবার ব্যাক বাটন চাপুন', 'Press back again to exit'));
      }
    }
  }

  function installHardwareBackButton() {
    if (!isNativeAndroid() || masterBackInstalled) return;
    masterBackInstalled = true;
    installBackOverlayTrackers();

    const capApp = getPlugins().App;
    if (!capApp || typeof capApp.addListener !== 'function') return;

    const attachMasterListeners = () => {
      try {
        /* Clear any rogue legacy backButton listeners registered by older scripts */
        if (typeof capApp.removeAllListeners === 'function') {
          capApp.removeAllListeners();
        }
      } catch (_) {}

      const rawAdd = capApp._v304RawAddListener || capApp.addListener.bind(capApp);
      capApp._v304RawAddListener = rawAdd;

      /* Register OUR single master backButton handler */
      rawAdd('backButton', handleMasterHardwareBack);

      /* Register appStateChange for resume update check + status bar re-sync */
      rawAdd('appStateChange', (state) => {
        if (state && state.isActive) {
          syncNativeStatusBar();
          setTimeout(() => checkForAppUpdate('resume'), 1200);
        }
      });

      /* Prevent any later-loading script from attaching a second conflicting backButton listener */
      if (!capApp._v304Guarded) {
        capApp._v304Guarded = true;
        capApp.addListener = function (eventName, cb) {
          if (eventName === 'backButton') {
            return Promise.resolve({ remove: () => {} });
          }
          return rawAdd(eventName, cb);
        };
      }
    };

    attachMasterListeners();
    /* Re-assert once after late scripts finish DOMContentLoaded */
    setTimeout(attachMasterListeners, 900);
  }

  /* =========================================================
     5. NATIVE GOOGLE SIGN-OUT RESET
     ========================================================= */
  function hookNativeSignOut() {
    if (!isNativeAndroid() || !App.CloudAuth || typeof App.CloudAuth.signOut !== 'function') return;
    const origSignOut = App.CloudAuth.signOut.bind(App.CloudAuth);
    App.CloudAuth.signOut = async function () {
      const res = await origSignOut();
      const plugins = getPlugins();
      if (plugins.GoogleAuth && typeof plugins.GoogleAuth.signOut === 'function') {
        try { await plugins.GoogleAuth.signOut(); } catch (_) {}
      }
      return res;
    };
  }


  /* =========================================================
     6. IN-APP SELF-UPDATER (GitHub Releases -> Native Download & Install)
     ========================================================= */
  const UPDATE_REPO = 'akash-das3033/ortho-lipi';
  const UPDATE_API_URL = `https://api.github.com/repos/${UPDATE_REPO}/releases/latest`;
  const UPDATE_DISMISS_KEY = 'ortholipi_v30_dismissed_ver';
  const UPDATE_LAST_CHK_KEY = 'ortholipi_v30_last_upd_chk';
  let activeUpdateRelease = null;
  let isUpdateDownloading = false;

  function parseSemver(v) {
    const clean = String(v || '0').trim().replace(/^v/i, '').split('-')[0];
    const parts = clean.split('.').map((n) => {
      const x = parseInt(n, 10);
      return Number.isFinite(x) ? x : 0;
    });
    while (parts.length < 3) parts.push(0);
    return parts.slice(0, 3);
  }

  function compareSemver(a, b) {
    const pa = parseSemver(a);
    const pb = parseSemver(b);
    for (let i = 0; i < 3; i += 1) {
      if (pa[i] > pb[i]) return 1;
      if (pa[i] < pb[i]) return -1;
    }
    return 0;
  }

  let cachedNativeVer = '';
  function getInstalledAppVersion() {
    if (cachedNativeVer) return cachedNativeVer;
    let nativeVer = '';
    try {
      if (window.OrthoUpdater && typeof window.OrthoUpdater.getInstalledVersion === 'function') {
        nativeVer = String(window.OrthoUpdater.getInstalledVersion() || '').trim().replace(/^v/i, '');
      }
    } catch (_) {}
    const webVer = String(window.APP_VERSION || '').trim().replace(/^v/i, '');
    if (nativeVer) { cachedNativeVer = nativeVer; return nativeVer; }
    return webVer || '3.5.5';
  }

  /* Permanently purge any legacy PWA Service Worker & CacheStorage inside Android APK (100% data-safe) */
  function purgeLegacyAndroidWebCache() {
    if (!isNativeAndroid()) return;
    try {
      const hadController = Boolean(navigator.serviceWorker && navigator.serviceWorker.controller);
      if (navigator.serviceWorker && typeof navigator.serviceWorker.getRegistrations === 'function') {
        navigator.serviceWorker.getRegistrations().then((regs) => {
          if (!regs || !regs.length) return;
          Promise.all(regs.map((r) => r.unregister().catch(() => false))).then(() => {
            if (hadController && !sessionStorage.getItem('ortholipi_sw_purged_once')) {
              try { sessionStorage.setItem('ortholipi_sw_purged_once', '1'); } catch (_) {}
              window.location.reload();
            }
          });
        }).catch(() => {});
      }
      if (window.caches && typeof window.caches.keys === 'function') {
        window.caches.keys().then((keys) => {
          (keys || []).forEach((k) => window.caches.delete(k).catch(() => {}));
        }).catch(() => {});
      }
    } catch (_) {}
  }

  function ensureUpdaterStyles() {
    if (document.getElementById('v30-updater-style')) return;
    const st = document.createElement('style');
    st.id = 'v30-updater-style';
    st.textContent = `
      .v30-upd-banner {
        position: fixed;
        left: 12px;
        right: 12px;
        bottom: calc(env(safe-area-inset-bottom, 0px) + 74px);
        z-index: 9920;
        background: var(--surface, #0f172a);
        color: var(--text, #f8fafc);
        border: 1px solid rgba(16, 185, 129, 0.45);
        border-radius: 16px;
        padding: 13px 14px;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.35);
        display: flex;
        flex-direction: column;
        gap: 9px;
        animation: v30UpdSlideIn 0.24s ease-out;
      }
      @keyframes v30UpdSlideIn {
        from { opacity: 0; transform: translateY(18px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .v30-upd-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
      }
      .v30-upd-title-wrap {
        display: flex;
        align-items: center;
        gap: 9px;
        min-width: 0;
      }
      .v30-upd-icon {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        background: rgba(16, 185, 129, 0.16);
        color: #10b981;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .v30-upd-title {
        font-size: 0.92rem;
        font-weight: 800;
        line-height: 1.25;
      }
      .v30-upd-sub {
        font-size: 0.76rem;
        opacity: 0.78;
        margin-top: 2px;
        line-height: 1.35;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .v30-upd-close {
        border: none;
        background: transparent;
        color: var(--text-muted, #94a3b8);
        font-size: 1.1rem;
        line-height: 1;
        padding: 4px 6px;
        cursor: pointer;
      }
      .v30-upd-prog-wrap {
        display: none;
        flex-direction: column;
        gap: 5px;
      }
      .v30-upd-prog-wrap.show {
        display: flex;
      }
      .v30-upd-prog-track {
        width: 100%;
        height: 7px;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.22);
        overflow: hidden;
      }
      .v30-upd-prog-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: linear-gradient(90deg, #10b981, #059669);
        transition: width 0.16s linear;
      }
      .v30-upd-prog-meta {
        display: flex;
        justify-content: space-between;
        font-size: 0.74rem;
        opacity: 0.82;
      }
      .v30-upd-actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .v30-upd-btn-main {
        flex: 1;
        min-height: 38px;
        border: none;
        border-radius: 11px;
        background: #10b981;
        color: #ffffff;
        font-size: 0.84rem;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }
      .v30-upd-btn-main:disabled {
        opacity: 0.65;
      }
      .v30-upd-btn-later {
        min-height: 38px;
        padding: 0 13px;
        border: 1px solid var(--border, rgba(148, 163, 184, 0.28));
        border-radius: 11px;
        background: transparent;
        color: var(--text, #e2e8f0);
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
      }
      #v30-version-bar {
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 8px !important;
      }
      #v30-version-bar > span {
        white-space: nowrap !important;
      }
      .v30-chk-upd-pill {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        margin-left: 0;
        padding: 7px 14px;
        border-radius: 999px;
        border: 1px solid rgba(37, 99, 235, 0.34);
        background: rgba(37, 99, 235, 0.11);
        color: #1d4ed8;
        font-size: 0.78rem;
        font-weight: 700;
        white-space: nowrap;
        cursor: pointer;
        transition: background 0.15s ease, transform 0.12s ease;
      }
      html[data-theme="dark"] .v30-chk-upd-pill {
        border-color: rgba(96, 165, 250, 0.42);
        background: rgba(59, 130, 246, 0.18);
        color: #93c5fd;
      }
      .v30-chk-upd-pill:active { transform: scale(0.96); }
    `;
    document.head.appendChild(st);
  }

  function closeUpdateBanner(rememberDismiss) {
    if (isUpdateDownloading && window.OrthoUpdater && typeof window.OrthoUpdater.cancelDownload === 'function') {
      try { window.OrthoUpdater.cancelDownload(); } catch (_) {}
    }
    isUpdateDownloading = false;
    if (rememberDismiss && activeUpdateRelease && activeUpdateRelease.version) {
      try {
        localStorage.setItem(UPDATE_DISMISS_KEY, JSON.stringify({
          ver: activeUpdateRelease.version,
          until: Date.now() + 12 * 60 * 60 * 1000
        }));
      } catch (_) {}
    }
    const el = document.getElementById('v30-inapp-update-banner');
    if (el) el.remove();
  }

  function setBannerProgress(pct, label, sub) {
    const wrap = document.getElementById('v30-upd-prog-wrap');
    const fill = document.getElementById('v30-upd-prog-fill');
    const lbl = document.getElementById('v30-upd-prog-lbl');
    const meta = document.getElementById('v30-upd-prog-pct');
    if (wrap) wrap.classList.add('show');
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, Number(pct) || 0))}%`;
    if (lbl && label) lbl.textContent = label;
    if (meta) meta.textContent = sub || `${Math.round(pct)}%`;
  }

  window.__onNativeUpdateProgress = function (pct, status, msg) {
    const mainBtn = document.getElementById('v30-upd-go-btn');
    const laterBtn = document.getElementById('v30-upd-later-btn');
    if (status === 'downloading') {
      isUpdateDownloading = true;
      setBannerProgress(
        pct,
        L('আপডেট ডাউনলোড হচ্ছে...', 'Downloading update...'),
        msg ? `${pct}% · ${msg}` : `${pct}%`
      );
      if (mainBtn) {
        mainBtn.disabled = true;
        mainBtn.textContent = L(`ডাউনলোড হচ্ছে (${pct}%)`, `Downloading (${pct}%)`);
      }
      if (laterBtn) laterBtn.textContent = L('বাতিল', 'Cancel');
    } else if (status === 'permission_required') {
      isUpdateDownloading = false;
      setBannerProgress(100, L('অনুমতি চালু করে ফিরে আসুন—অটো ইনস্টল হবে', 'Allow permission & return to install'), '100%');
      if (mainBtn) {
        mainBtn.disabled = false;
        mainBtn.textContent = L('ইনস্টল চালু করুন', 'Install Now');
      }
    } else if (status === 'installing') {
      isUpdateDownloading = false;
      setBannerProgress(100, L('ইনস্টলার খোলা হচ্ছে—Update চাপুন', 'Opening installer — tap Update'), '100%');
      if (mainBtn) {
        mainBtn.disabled = false;
        mainBtn.textContent = L('আবার ইনস্টল চাপুন', 'Tap to Install');
      }
      if (laterBtn) laterBtn.textContent = L('বন্ধ', 'Close');
    } else if (status === 'canceled') {
      isUpdateDownloading = false;
      closeUpdateBanner(false);
    } else if (status === 'error') {
      isUpdateDownloading = false;
      if (mainBtn) {
        mainBtn.disabled = false;
        mainBtn.textContent = L('আবার চেষ্টা করুন', 'Retry Update');
      }
      setBannerProgress(0, L('ডাউনলোড ব্যর্থ হয়েছে—ইন্টারনেট দেখে আবার চাপুন', 'Download failed — retry'), String(msg || ''));
    }
  };

  function showInAppUpdateBanner(rel) {
    ensureUpdaterStyles();
    activeUpdateRelease = rel;
    const old = document.getElementById('v30-inapp-update-banner');
    if (old) old.remove();

    const esc = (s) => (U() && typeof U().escapeHtml === 'function')
      ? U().escapeHtml(String(s || ''))
      : String(s || '').replace(/[<>&"]/g, '');

    const cleanNote = String(rel.notes || '')
      .replace(/[#*`_]/g, '')
      .split('\n')
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 2)
      .join(' · ');

    const banner = document.createElement('div');
    banner.id = 'v30-inapp-update-banner';
    banner.className = 'v30-upd-banner no-translate';
    banner.innerHTML = `
      <div class="v30-upd-top">
        <div class="v30-upd-title-wrap">
          <div class="v30-upd-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </div>
          <div>
            <div class="v30-upd-title">${L(`নতুন আপডেট v${esc(rel.version)} প্রস্তুত`, `Update v${esc(rel.version)} Ready`)}</div>
            <div class="v30-upd-sub">${esc(cleanNote || L('অ্যাপের ভেতর থেকেই ১ ক্লিকে আপডেট করুন—সব ডেটা অক্ষত থাকবে।', 'Update inside the app in 1 tap — all data stays safe.'))}</div>
          </div>
        </div>
        <button type="button" class="v30-upd-close" id="v30-upd-x-btn" aria-label="Close">×</button>
      </div>
      <div class="v30-upd-prog-wrap" id="v30-upd-prog-wrap">
        <div class="v30-upd-prog-track"><div class="v30-upd-prog-fill" id="v30-upd-prog-fill"></div></div>
        <div class="v30-upd-prog-meta">
          <span id="v30-upd-prog-lbl">${L('প্রস্তুত হচ্ছে...', 'Preparing...')}</span>
          <span id="v30-upd-prog-pct">0%</span>
        </div>
      </div>
      <div class="v30-upd-actions">
        <button type="button" class="v30-upd-btn-main" id="v30-upd-go-btn">
          ${L('এখনই আপডেট করুন', 'Update Now')}
        </button>
        <button type="button" class="v30-upd-btn-later" id="v30-upd-later-btn">
          ${L('পরে', 'Later')}
        </button>
      </div>
    `;
    document.body.appendChild(banner);

    document.getElementById('v30-upd-x-btn').onclick = () => closeUpdateBanner(true);
    document.getElementById('v30-upd-later-btn').onclick = () => closeUpdateBanner(!isUpdateDownloading);
    document.getElementById('v30-upd-go-btn').onclick = () => {
      if (window.OrthoUpdater && typeof window.OrthoUpdater.downloadAndInstall === 'function') {
        window.OrthoUpdater.downloadAndInstall(rel.apkUrl);
      } else {
        window.open(rel.apkUrl || rel.htmlUrl, '_blank');
      }
    };
  }

  function nativeCheckLatestRelease(repoSlug) {
    return new Promise((resolve) => {
      if (!window.OrthoUpdater || typeof window.OrthoUpdater.checkLatestRelease !== 'function') {
        resolve(null);
        return;
      }
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve({ ok: false, error: 'Timeout' });
        }
      }, 15000);
      window.__onNativeUpdateCheckResult = function (jsonStr) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try {
          resolve(JSON.parse(String(jsonStr || '{}')));
        } catch (_) {
          resolve({ ok: false, error: 'Parse error' });
        }
      };
      try {
        window.OrthoUpdater.checkLatestRelease(repoSlug);
      } catch (e) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve({ ok: false, error: (e && e.message) || 'Bridge error' });
        }
      }
    });
  }

  async function fetchLatestReleaseMeta() {
    /* 1. Native Android Java bridge (Zero CORS, Zero GitHub API rate-limit via 302 redirect fallback) */
    const nativeRes = await nativeCheckLatestRelease(UPDATE_REPO);
    if (nativeRes && nativeRes.ok && nativeRes.tag) {
      return {
        tag: nativeRes.tag,
        apkUrl: nativeRes.apkUrl || `https://github.com/${UPDATE_REPO}/releases/latest/download/OrthoLipi-v3.0-release.apk`,
        htmlUrl: nativeRes.htmlUrl || `https://github.com/${UPDATE_REPO}/releases/latest`,
        notes: nativeRes.notes || ''
      };
    }

    /* 2. Simple CORS-safe fetch (NO custom headers or cache:no-store to avoid WebView preflight block) */
    const resp = await fetch(`${UPDATE_API_URL}?t=${Date.now()}`);
    if (!resp.ok) {
      const errDetail = (nativeRes && nativeRes.error) ? nativeRes.error : `HTTP ${resp.status}`;
      throw new Error(errDetail);
    }
    const data = await resp.json();
    const assets = Array.isArray(data.assets) ? data.assets : [];
    const apkAsset = assets.find((a) => a && typeof a.name === 'string' && a.name.toLowerCase().endsWith('.apk'));
    return {
      tag: String(data.tag_name || '').trim(),
      apkUrl: (apkAsset && apkAsset.browser_download_url)
        || `https://github.com/${UPDATE_REPO}/releases/latest/download/OrthoLipi-v3.0-release.apk`,
      htmlUrl: data.html_url || `https://github.com/${UPDATE_REPO}/releases/latest`,
      notes: data.body || ''
    };
  }

  async function checkForAppUpdate(manual) {
    if (!navigator.onLine) {
      if (manual === true && U() && typeof U().toast === 'function') {
        U().toast(L('আপডেট যাচাই করতে ইন্টারনেট সংযোগ প্রয়োজন', 'Internet required to check updates'));
      }
      return null;
    }

    if (manual === 'resume') {
      try {
        const last = Number(localStorage.getItem(UPDATE_LAST_CHK_KEY) || 0);
        if (Date.now() - last < 15 * 60 * 1000) return null;
      } catch (_) {}
    }

    try {
      const meta = await fetchLatestReleaseMeta();
      try { localStorage.setItem(UPDATE_LAST_CHK_KEY, String(Date.now())); } catch (_) {}

      const latestVer = String(meta.tag || '').replace(/^v/i, '').trim();
      const installedVer = getInstalledAppVersion();
      if (!latestVer) throw new Error('Empty tag');

      const isNewer = compareSemver(latestVer, installedVer) > 0;
      if (!isNewer) {
        const staleBanner = document.getElementById('v30-inapp-update-banner');
        if (staleBanner && !isUpdateDownloading) staleBanner.remove();
        try { localStorage.removeItem(UPDATE_DISMISS_KEY); } catch (_) {}
        if (manual === true && U() && typeof U().toast === 'function') {
          U().toast(L(`আপনার অ্যাপটি সর্বশেষ ভার্সনে আছে (v${installedVer})`, `You are on the latest version (v${installedVer})`));
        }
        return { upToDate: true, installedVer, latestVer };
      }

      if (manual !== true) {
        try {
          const raw = localStorage.getItem(UPDATE_DISMISS_KEY);
          if (raw) {
            if (raw === latestVer) return null;
            const parsed = JSON.parse(raw);
            if (parsed && parsed.ver === latestVer && Date.now() < Number(parsed.until || 0)) return null;
          }
        } catch (_) {}
      }

      const rel = {
        version: latestVer,
        apkUrl: meta.apkUrl,
        htmlUrl: meta.htmlUrl,
        notes: meta.notes
      };
      showInAppUpdateBanner(rel);
      return rel;
    } catch (err) {
      if (manual === true && U() && typeof U().toast === 'function') {
        const reason = err && err.message ? ` (${err.message})` : '';
        U().toast(L(`আপডেট চেক করা যায়নি${reason}`, `Update check failed${reason}`));
      }
      return null;
    }
  }

  function injectManualUpdateButton() {
    ensureUpdaterStyles();
    const attach = () => {
      const verBar = document.getElementById('v30-version-bar');
      if (!verBar) return;
      const verSpan = verBar.querySelector('span');
      const realVer = getInstalledAppVersion();
      if (verSpan && realVer) {
        const want = `Ortho Lipi v${realVer} LTS`;
        if (verSpan.textContent !== want) verSpan.textContent = want;
      }
      if (document.getElementById('v30-manual-upd-btn')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'v30-manual-upd-btn';
      btn.className = 'v30-chk-upd-pill no-translate';
      btn.textContent = L('আপডেট চেক করুন', 'Check Update');
      btn.onclick = async () => {
        btn.disabled = true;
        btn.textContent = L('চেক হচ্ছে...', 'Checking...');
        await checkForAppUpdate(true);
        btn.disabled = false;
        btn.textContent = L('আপডেট চেক করুন', 'Check Update');
      };
      verBar.appendChild(btn);
    };
    attach();
    setTimeout(attach, 1200);
    let attachRaf = 0;
    const scheduleAttach = () => {
      if (attachRaf) return;
      attachRaf = requestAnimationFrame(() => {
        attachRaf = 0;
        if (!document.getElementById('v30-manual-upd-btn')) attach();
      });
    };
    const moreView = document.getElementById('view-more') || document.body;
    const obs = new MutationObserver(scheduleAttach);
    obs.observe(moreView, { childList: true, subtree: moreView === document.body });
  }

  App.NativeAndroid = {
    checkForAppUpdate,
    getInstalledAppVersion,
    isNativeAndroid,
    syncNativeStatusBar,
    initNativeGoogleAuth,
    triggerNativeFingerprint,
    verifyNativeFingerprint
  };

  document.addEventListener('DOMContentLoaded', () => {
    installFingerprintButtonBridge();
    if (!isNativeAndroid()) return;

    purgeLegacyAndroidWebCache();
    initNativeGoogleAuth();
    installHardwareBackButton();
    hookNativeSignOut();

    /* Watch data-theme / data-amoled / data-accent so StatusBar stays synced & never turns accent pink */
    const themeObs = new MutationObserver(() => {
      syncNativeStatusBar();
      setTimeout(syncNativeStatusBar, 90);
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-amoled', 'data-accent'] });

    if (App.UI && typeof App.UI.applyTheme === 'function') {
      const origApply = App.UI.applyTheme.bind(App.UI);
      App.UI.applyTheme = function () {
        origApply();
        syncNativeStatusBar();
        setTimeout(syncNativeStatusBar, 90);
      };
    }

    injectManualUpdateButton();

    syncNativeStatusBar();
    const initPlugins = getPlugins();
    if (initPlugins.SplashScreen && typeof initPlugins.SplashScreen.hide === 'function') {
      initPlugins.SplashScreen.hide().catch(() => {});
    }

    setTimeout(() => syncNativeStatusBar(), 1300);
    setTimeout(() => syncNativeStatusBar(), 2600);

    setTimeout(() => {
      checkForAppUpdate(false);
    }, 1800);
  });
})();
