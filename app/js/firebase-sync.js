/* =========================================================
   অর্থলিপি (Ortho Lipi) v2.8 — Profile-Only Smart Firebase Sync
   (Compressed Avatar Thumbnail + Bandwidth Saver + Admin Bridge)
   ========================================================= */
window.App = window.App || {};

(function () {
  const FIREBASE_DB_URL = 'https://hisabpro-ee4ec-default-rtdb.asia-southeast1.firebasedatabase.app';
  const SYNC_INTERVAL_MS = 12 * 60 * 60 * 1000; // ১২ ঘণ্টায় সর্বোচ্চ ১ বার ব্যাকগ্রাউন্ড সিঙ্ক

  const S = () => App.State;

  function getDeviceId() {
    let id = localStorage.getItem('hisabpro_device_id');
    if (!id) {
      id = 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
      localStorage.setItem('hisabpro_device_id', id);
    }
    return id;
  }

  /* প্রোফাইল ছবিকে খুব হালকা থাম্বনেইলে (96x96 ~4KB) কম্প্রেস করা */
  function compressAvatarThumb(dataUrl) {
    return new Promise((resolve) => {
      if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image')) {
        resolve('');
        return;
      }
      if (dataUrl.length <= 7500) {
        resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const size = 96;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = Math.min((img.height - minSide) / 4, (img.height - minSide) / 2);
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.58));
        } catch (_) {
          resolve('');
        }
      };
      img.onerror = () => resolve('');
      img.src = dataUrl;
    });
  }

  /* শুধুমাত্র প্রোফাইল তথ্য Firebase-এ সিঙ্ক (কোনো আয়-ব্যয় ডেটা নয়) */
  async function syncProfileToFirebase(force = false) {
    if (!FIREBASE_DB_URL || !navigator.onLine || !S() || !S().settings) return;

    const lastSynced = Number(localStorage.getItem('ortholipi_last_profile_sync_v28') || 0);
    if (!force && lastSynced && (Date.now() - lastSynced) < SYNC_INTERVAL_MS) {
      return;
    }

    const st = S().settings;
    const deviceId = getDeviceId();
    let firstOpened = localStorage.getItem('hisabpro_first_open');
    if (!firstOpened) {
      firstOpened = new Date().toISOString();
      localStorage.setItem('hisabpro_first_open', firstOpened);
    }

    const avatarThumb = await compressAvatarThumb(st.profileAvatar || '');

    const payload = {
      name: st.profileName || 'ব্যবহারকারী',
      phone: st.profilePhone || '',
      email: st.profileEmail || '',
      district: st.profileDistrict || '',
      age: st.profileAge || '',
      gender: st.profileGender || '',
      profession: st.profileProfession || '',
      blood: st.profileBlood || '',
      avatar: avatarThumb,
      appVersion: window.APP_VERSION || '3.5.3',
      firstOpened: firstOpened,
      lastActive: new Date().toISOString()
    };

    try {
      const res = await fetch(`${FIREBASE_DB_URL}/users/${deviceId}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        localStorage.setItem('ortholipi_last_profile_sync_v28', String(Date.now()));
      }
    } catch (_) {}
  }

  App.Analytics = {
    getDeviceId,
    dbUrl: FIREBASE_DB_URL,
    sync: syncProfileToFirebase,
    openAdmin() {
      if (App.CommunityAdmin && typeof App.CommunityAdmin.openAdminPinPrompt === 'function') {
        App.CommunityAdmin.openAdminPinPrompt();
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => syncProfileToFirebase(false), 2600);

    if (S() && typeof S().saveSetting === 'function') {
      const origSave = S().saveSetting.bind(S());
      let timer = null;
      S().saveSetting = async function (key, value) {
        const res = await origSave(key, value);
        if (String(key).startsWith('profile') || key === 'onboardingDone') {
          clearTimeout(timer);
          timer = setTimeout(() => syncProfileToFirebase(true), 1100);
        }
        return res;
      };
    }
  });
})();
