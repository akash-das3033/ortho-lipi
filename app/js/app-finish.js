/* =========================================================
   OrthoLipi (অর্থলিপি) — Production Finish Module (v2.7)
   Includes: Global Version, 64 Districts, dev.jpg, 5-Tap Secret Monitor,
   3-Way Update Modal (Drive/TG/WA), Smart Back-Button & Offline .PDF
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;

  const APP_VERSION = window.APP_VERSION || '2.7';
  const SECRET_ADMIN_CODE = '';
  const FIREBASE_DB_URL = 'https://hisabpro-ee4ec-default-rtdb.asia-southeast1.firebasedatabase.app';

  const DEVELOPER_INFO = {
    name: 'Akash Das',
    roleBn: 'অ্যাপ নির্মাতা ও ডেভেলপার',
    roleEn: 'App Creator & Developer',
    education: 'Honors (1st Year), Department of Physics',
    bioBn: 'দৈনন্দিন আয়-ব্যয়, টিউশন ও মেসের হিসাব সহজ, নির্ভুল ও সম্পূর্ণ অফলাইনে রাখার জন্য "অর্থলিপি" (OrthoLipi) তৈরি করা হয়েছে।',
    bioEn: '"OrthoLipi" is built as a completely ad-free, offline personal finance app to track daily income, expenses, tuition, and mess accounts accurately.',
    whatsapp: '+8801521723033',
    facebook: 'https://www.facebook.com/akashchandradas3033',
    telegram: 'https://t.me/akash_das33',
    email: 'akashdas23033@gmail.com',
    appShareLink: 'https://drive.google.com/drive/folders/1x7LSSf2bk6e_nY51tsYx8hfCb06QvO0-'
  };

  /* বাংলাদেশের ৬৪ জেলার বাংলা ও ইংরেজি তালিকা */
  const BD_DISTRICTS = [
    { bn: 'ঢাকা', en: 'Dhaka' }, { bn: 'গাজীপুর', en: 'Gazipur' }, { bn: 'নারায়ণগঞ্জ', en: 'Narayanganj' },
    { bn: 'নরসিংদী', en: 'Narsingdi' }, { bn: 'মুন্সীগঞ্জ', en: 'Munshiganj' }, { bn: 'মানিকগঞ্জ', en: 'Manikganj' },
    { bn: 'টাঙ্গাইল', en: 'Tangail' }, { bn: 'কিশোরগঞ্জ', en: 'Kishoreganj' }, { bn: 'ফরিদপুর', en: 'Faridpur' },
    { bn: 'গোপালগঞ্জ', en: 'Gopalganj' }, { bn: 'মাদারীপুর', en: 'Madaripur' }, { bn: 'রাজবাড়ী', en: 'Rajbari' },
    { bn: 'শরীয়তপুর', en: 'Shariatpur' }, { bn: 'ময়মনসিংহ', en: 'Mymensingh' }, { bn: 'নেত্রকোনা', en: 'Netrokona' },
    { bn: 'জামালপুর', en: 'Jamalpur' }, { bn: 'শেরপুর', en: 'Sherpur' }, { bn: 'চট্টগ্রাম', en: 'Chattogram' },
    { bn: 'কক্সবাজার', en: "Cox's Bazar" }, { bn: 'কুমিল্লা', en: 'Cumilla' }, { bn: 'ব্রাহ্মণবাড়িয়া', en: 'Brahmanbaria' },
    { bn: 'চাঁদপুর', en: 'Chandpur' }, { bn: 'নোয়াখালী', en: 'Noakhali' }, { bn: 'ফেনী', en: 'Feni' },
    { bn: 'লক্ষ্মীপুর', en: 'Lakshmipur' }, { bn: 'রাঙ্গামাটি', en: 'Rangamati' }, { bn: 'খাগড়াছড়ি', en: 'Khagrachari' },
    { bn: 'বান্দরবান', en: 'Bandarban' }, { bn: 'রাজশাহী', en: 'Rajshahi' }, { bn: 'বগুড়া', en: 'Bogura' },
    { bn: 'পাবনা', en: 'Pabna' }, { bn: 'সিরাজগঞ্জ', en: 'Sirajganj' }, { bn: 'নাটোর', en: 'Natore' },
    { bn: 'নওগাঁ', en: 'Naogaon' }, { bn: 'চাঁপাইনবাবগঞ্জ', en: 'Chapainawabganj' }, { bn: 'জয়পুরহাট', en: 'Joypurhat' },
    { bn: 'খুলনা', en: 'Khulna' }, { bn: 'যশোর', en: 'Jashore' }, { bn: 'সাতক্ষীরা', en: 'Satkhira' },
    { bn: 'বাগেরহাট', en: 'Bagerhat' }, { bn: 'কুষ্টিয়া', en: 'Kushtia' }, { bn: 'ঝিনাইদহ', en: 'Jhenaidah' },
    { bn: 'মাগুরা', en: 'Magura' }, { bn: 'নড়াইল', en: 'Narail' }, { bn: 'চুয়াডাঙ্গা', en: 'Chuadanga' },
    { bn: 'মেহেরপুর', en: 'Meherpur' }, { bn: 'বরিশাল', en: 'Barishal' }, { bn: 'পটুয়াখালী', en: 'Patuakhali' },
    { bn: 'ভোলা', en: 'Bhola' }, { bn: 'পিরোজপুর', en: 'Pirojpur' }, { bn: 'ঝালকাঠি', en: 'Jhalokati' },
    { bn: 'বরগুনা', en: 'Barguna' }, { bn: 'সিলেট', en: 'Sylhet' }, { bn: 'মৌলভীবাজার', en: 'Moulvibazar' },
    { bn: 'হবিগঞ্জ', en: 'Habiganj' }, { bn: 'সুনামগঞ্জ', en: 'Sunamganj' }, { bn: 'রংপুর', en: 'Rangpur' },
    { bn: 'দিনাজপুর', en: 'Dinajpur' }, { bn: 'গাইবান্ধা', en: 'Gaibandha' }, { bn: 'কুড়িগ্রাম', en: 'Kurigram' },
    { bn: 'লালমনিরহাট', en: 'Lalmonirhat' }, { bn: 'নীলফামারী', en: 'Nilphamari' }, { bn: 'পঞ্চগড়', en: 'Panchagarh' },
    { bn: 'ঠাকুরগাঁও', en: 'Thakurgaon' }
  ];

  const ACCENT_HEX = {
    emerald: '#059669', ocean: '#2563eb', purple: '#7c3aed',
    sunset: '#ea580c', teal: '#0d9488', rose: '#e11d48'
  };

  let remoteConfigCache = null;

  function isEn() {
    return Boolean(S() && S().settings && S().settings.appLang === 'en');
  }

  function calcAgeFromDOB(dobISO) {
    if (!dobISO) return '';
    const [y, m, d] = String(dobISO).split('-').map(Number);
    if (!y || !m || !d) return '';
    const today = new Date();
    let age = today.getFullYear() - y;
    const mDiff = (today.getMonth() + 1) - m;
    if (mDiff < 0 || (mDiff === 0 && today.getDate() < d)) age--;
    return age > 0 && age < 130 ? String(age) : '';
  }

  function isCapacitorNative() {
    return Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  }

  function getPlugins() {
    return (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : {};
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = String(reader.result || '');
        const idx = res.indexOf(',');
        resolve(idx >= 0 ? res.slice(idx + 1) : res);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  function compareVersions(v1, v2) {
    const a = String(v1 || '0').split('.').map(Number);
    const b = String(v2 || '0').split('.').map(Number);
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if ((a[i] || 0) > (b[i] || 0)) return 1;
      if ((a[i] || 0) < (b[i] || 0)) return -1;
    }
    return 0;
  }

  /* =======================================================
     1. EXPANDED USER PROFILE (64 DISTRICTS + FULL EN/BN)
     ======================================================= */
  function installExpandedProfile() {
    if (!App.UI) return;

    App.UI.openProfileModal = function () {
      const en = isEn();
      const st = S().settings;
      const avatar = st.profileAvatar || '';
      const gender = st.profileGender || '';
      const dob = st.profileDob || '';
      const age = st.profileAge || calcAgeFromDOB(dob);
      const profession = st.profileProfession || '';
      const blood = st.profileBlood || '';
      const phone = st.profilePhone || '';
      const email = st.profileEmail || '';
      const district = st.profileDistrict || '';
      const bio = st.profileBio || '';

      const genderOpts = [
        ['পুরুষ', en ? 'Male' : 'পুরুষ'],
        ['নারী', en ? 'Female' : 'নারী'],
        ['অন্যান্য', en ? 'Other' : 'অন্যান্য']
      ];
      const profOpts = [
        ['শিক্ষার্থী', en ? 'Student' : 'শিক্ষার্থী'],
        ['চাকরিজীবী', en ? 'Job Holder' : 'চাকরিজীবী'],
        ['ব্যবসায়ী', en ? 'Business' : 'ব্যবসায়ী'],
        ['শিক্ষক', en ? 'Teacher' : 'শিক্ষক'],
        ['ফ্রিল্যান্সার', en ? 'Freelancer' : 'ফ্রিল্যান্সার'],
        ['গৃহিণী', en ? 'Homemaker' : 'গৃহিণী'],
        ['অন্যান্য', en ? 'Other' : 'অন্যান্য']
      ];

      const html = `
        <form id="profile-full-form">
          <div style="text-align:center;margin-bottom:14px;">
            <div id="profile-preview" style="width:86px;height:86px;margin:0 auto 10px;border-radius:50%;background:var(--primary-soft);color:var(--primary);display:grid;place-items:center;font-size:30px;font-weight:700;overflow:hidden;border:3px solid var(--primary);">
              ${avatar ? `<img src="${U().escapeHtml(avatar)}" style="width:100%;height:100%;object-fit:cover;object-position:top center;" />` : U().escapeHtml((st.profileName || 'U').charAt(0))}
            </div>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              ${en ? 'Change Photo' : 'ছবি পরিবর্তন করুন'}
              <input type="file" id="profile-photo-input" accept="image/*" style="display:none;" />
            </label>
            ${avatar ? `<button type="button" id="profile-remove-photo" class="btn btn-danger btn-sm" style="margin-left:6px;">${en ? 'Remove' : 'ছবি মুছুন'}</button>` : ''}
          </div>

          <div class="form-group">
            <label class="form-label">${en ? 'Full Name *' : 'আপনার পূর্ণ নাম *'}</label>
            <input type="text" id="prof-name" class="form-control" required value="${U().escapeHtml(st.profileName || '')}" placeholder="${en ? 'Enter your name' : 'আপনার নাম লিখুন'}" />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${en ? 'Gender' : 'লিঙ্গ'}</label>
              <select id="prof-gender" class="form-control">
                <option value="">${en ? 'Select' : 'নির্বাচন করুন'}</option>
                ${genderOpts.map(([val, lbl]) => `<option value="${val}" ${gender === val ? 'selected' : ''}>${lbl}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${en ? 'Age (Years)' : 'বয়স (বছর)'}</label>
              <input type="number" min="5" max="120" id="prof-age" class="form-control" value="${U().escapeHtml(age)}" placeholder="${en ? 'e.g. 20' : 'যেমন: ২০'}" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${en ? 'Date of Birth' : 'জন্মতারিখ'}</label>
              <input type="date" id="prof-dob" class="form-control" value="${U().escapeHtml(dob)}" />
            </div>
            <div class="form-group">
              <label class="form-label">${en ? 'Blood Group' : 'রক্তের গ্রুপ'}</label>
              <select id="prof-blood" class="form-control">
                <option value="">${en ? 'Select' : 'নির্বাচন করুন'}</option>
                ${['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => `<option value="${bg}" ${blood === bg ? 'selected' : ''}>${bg}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${en ? 'Profession' : 'পেশা'}</label>
              <select id="prof-prof" class="form-control">
                <option value="">${en ? 'Select' : 'নির্বাচন করুন'}</option>
                ${profOpts.map(([val, lbl]) => `<option value="${val}" ${profession === val ? 'selected' : ''}>${lbl}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="position:relative;">
              <label class="form-label">${en ? 'District / City' : 'জেলা / শহর'}</label>
              <input type="text" id="prof-district" class="form-control" autocomplete="off" value="${U().escapeHtml(district)}" placeholder="${en ? 'Type e.g. Netro...' : 'লিখুন যেমন: নেত্র...'}" />
              <div id="district-suggestions" class="hidden" style="position:absolute;top:100%;left:0;right:0;z-index:50;background:var(--surface);border:1px solid var(--primary);border-radius:10px;max-height:170px;overflow-y:auto;box-shadow:var(--shadow-md);margin-top:4px;"></div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${en ? 'Mobile Number' : 'মোবাইল নম্বর'}</label>
              <input type="tel" id="prof-phone" class="form-control" value="${U().escapeHtml(phone)}" placeholder="017..." />
            </div>
            <div class="form-group">
              <label class="form-label">${en ? 'Email (Optional)' : 'ইমেইল (ঐচ্ছিক)'}</label>
              <input type="email" id="prof-email" class="form-control" value="${U().escapeHtml(email)}" placeholder="name@email.com" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">${en ? 'Bio / Financial Goal' : 'বায়ো / আর্থিক লক্ষ্য'}</label>
            <input type="text" id="prof-bio" class="form-control" value="${U().escapeHtml(bio)}" placeholder="${en ? 'e.g. Save 20% every month' : 'যেমন: প্রতি মাসে ২০% সঞ্চয় করতে চাই'}" />
          </div>

          <button type="submit" class="btn btn-primary btn-block">${en ? 'Save Profile' : 'প্রোফাইল সেভ করুন'}</button>
        </form>
      `;

      U().openModal(en ? 'Detailed Profile' : 'বিস্তারিত প্রোফাইল', html);

      const distInput = document.getElementById('prof-district');
      const distBox = document.getElementById('district-suggestions');
      const renderDistSuggestions = (q) => {
        const query = String(q || '').trim().toLowerCase();
        if (!query) { distBox.classList.add('hidden'); return; }
        const matches = BD_DISTRICTS.filter((d) =>
          d.en.toLowerCase().includes(query) || d.bn.includes(query)
        ).slice(0, 8);
        if (!matches.length) { distBox.classList.add('hidden'); return; }
        distBox.innerHTML = matches.map((d) => `
          <div class="dist-opt" data-val="${en ? d.en : d.bn}" style="padding:9px 12px;cursor:pointer;border-bottom:1px solid var(--border);font-size:0.88rem;display:flex;justify-content:space-between;">
            <strong>${en ? d.en : d.bn}</strong>
            <span style="color:var(--text-muted);font-size:0.8rem;">${en ? d.bn : d.en}</span>
          </div>
        `).join('');
        distBox.classList.remove('hidden');
        distBox.querySelectorAll('.dist-opt').forEach((item) => {
          item.onclick = () => {
            distInput.value = item.getAttribute('data-val');
            distBox.classList.add('hidden');
          };
        });
      };
      distInput.oninput = (e) => renderDistSuggestions(e.target.value);
      distInput.onblur = () => setTimeout(() => distBox.classList.add('hidden'), 180);

      let pendingAvatar = avatar;
      document.getElementById('prof-dob').onchange = (e) => {
        const computed = calcAgeFromDOB(e.target.value);
        if (computed) document.getElementById('prof-age').value = computed;
      };

      document.getElementById('profile-photo-input').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const size = 200;
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = Math.min((img.height - minSide) / 4, (img.height - minSide) / 2);
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            pendingAvatar = canvas.toDataURL('image/jpeg', 0.85);
            document.getElementById('profile-preview').innerHTML = `<img src="${U().escapeHtml(pendingAvatar)}" style="width:100%;height:100%;object-fit:cover;object-position:top center;" />`;
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      };

      const rmBtn = document.getElementById('profile-remove-photo');
      if (rmBtn) {
        rmBtn.onclick = () => {
          pendingAvatar = '';
          const pName = document.getElementById('prof-name').value.trim() || 'U';
          document.getElementById('profile-preview').innerHTML = U().escapeHtml(pName.charAt(0));
        };
      }

      document.getElementById('profile-full-form').onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('prof-name').value.trim() || (en ? 'User' : 'ব্যবহারকারী');
        await S().saveSetting('profileName', name);
        await S().saveSetting('profileGender', document.getElementById('prof-gender').value);
        await S().saveSetting('profileAge', document.getElementById('prof-age').value.trim());
        await S().saveSetting('profileDob', document.getElementById('prof-dob').value);
        await S().saveSetting('profileBlood', document.getElementById('prof-blood').value);
        await S().saveSetting('profileProfession', document.getElementById('prof-prof').value);
        await S().saveSetting('profileDistrict', document.getElementById('prof-district').value.trim());
        await S().saveSetting('profilePhone', document.getElementById('prof-phone').value.trim());
        await S().saveSetting('profileEmail', document.getElementById('prof-email').value.trim());
        await S().saveSetting('profileBio', document.getElementById('prof-bio').value.trim());
        await S().saveSetting('profileAvatar', pendingAvatar);

        U().haptic(15);
        U().closeModal();
        U().toast(en ? 'Profile updated successfully' : 'প্রোফাইল সফলভাবে আপডেট হয়েছে');
        App.UI.refreshAll();
      };
    };
  }

  /* =======================================================
     2. REMOTE NOTICE & AUTO UPDATE CHECKER (DRIVE / TG / WA)
     ======================================================= */
  async function fetchRemoteConfig() {
    if (!navigator.onLine || !FIREBASE_DB_URL) return;
    try {
      const res = await fetch(`${FIREBASE_DB_URL}/appConfig.json`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data && typeof data === 'object') {
        remoteConfigCache = data;
        injectHomeBanners();
      }
    } catch (_) {}
  }

  function injectHomeBanners() {
    const home = document.getElementById('view-home');
    if (!home || !remoteConfigCache) return;
    const oldWrap = document.getElementById('remote-config-banners');
    if (oldWrap) oldWrap.remove();

    const parts = [];
    const latest = remoteConfigCache.latestVersion;
    if (latest && compareVersions(latest, APP_VERSION) > 0) {
      parts.push(`
        <div class="card" style="border:1px solid var(--primary);background:var(--primary-soft);padding:12px;cursor:pointer;" onclick="App.Finish.openUpdateOptionsModal()">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <div style="font-weight:700;font-size:0.92rem;color:var(--primary);">${isEn() ? `New Update Available (v${U().escapeHtml(latest)})` : `নতুন আপডেট এসেছে (v${U().escapeHtml(latest)})`}</div>
              <div class="setting-sub">${U().escapeHtml(remoteConfigCache.updateNote || (isEn() ? 'Tap to update via Drive, Telegram or WhatsApp.' : 'ড্রাইভ, টেলিগ্রাম বা হোয়াটসঅ্যাপ থেকে আপডেট নিন।'))}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" style="flex-shrink:0;">${isEn() ? 'Update' : 'আপডেট নিন'}</button>
          </div>
        </div>
      `);
    }

    const notice = String(remoteConfigCache.notice || '').trim();
    const dismissedNotice = localStorage.getItem('hisabpro_dismissed_notice') || '';
    if (notice && notice !== dismissedNotice) {
      parts.push(`
        <div class="card" id="remote-notice-card" style="border-left:4px solid var(--warning);padding:11px 12px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <div style="font-size:0.86rem;">
            <strong style="color:var(--warning);">📢 ${isEn() ? 'Notice' : 'ঘোষণা'}</strong>
            <div style="margin-top:2px;">${U().escapeHtml(notice)}</div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" style="padding:2px 8px;min-height:28px;" onclick="App.Finish.dismissNotice()">✕</button>
        </div>
      `);
    }

    if (parts.length) {
      const wrap = document.createElement('div');
      wrap.id = 'remote-config-banners';
      wrap.innerHTML = parts.join('');
      home.prepend(wrap);
    }
  }

  /* =======================================================
     3. OFFLINE DAILY REMINDER NOTIFICATION
     ======================================================= */
  async function syncDailyReminder(enabled, timeStr = '21:00') {
    const en = isEn();
    const plugins = getPlugins();
    if (!plugins.LocalNotifications) {
      U().toast(enabled
        ? (en ? `Daily reminder saved for ${timeStr}` : `প্রতিদিন ${U().toDigits(timeStr)} টায় রিমাইন্ডার সেভ হয়েছে`)
        : (en ? 'Daily reminder turned off' : 'দৈনিক রিমাইন্ডার বন্ধ করা হয়েছে'));
      return;
    }

    try {
      await plugins.LocalNotifications.cancel({ notifications: [{ id: 1001 }] });
      if (!enabled) {
        U().toast(en ? 'Daily reminder turned off' : 'দৈনিক রিমাইন্ডার বন্ধ করা হয়েছে');
        return;
      }

      const perm = await plugins.LocalNotifications.requestPermissions();
      if (perm.display !== 'granted') {
        U().toast(en ? 'Notification permission denied' : 'নোটিফিকেশন অনুমতি দেওয়া হয়নি');
        return;
      }

      const [hh, mm] = String(timeStr || '21:00').split(':').map(Number);
      await plugins.LocalNotifications.schedule({
        notifications: [{
          id: 1001,
          title: en ? 'OrthoLipi — Daily Reminder' : 'অর্থলিপি — দৈনিক রিমাইন্ডার',
          body: en ? 'Have you recorded today\'s income and expenses?' : 'আজকের আয়-ব্যয়, টিউশন বা মেসের হিসাব কি লিখেছেন?',
          schedule: { on: { hour: Number.isFinite(hh) ? hh : 21, minute: Number.isFinite(mm) ? mm : 0 }, repeats: true }
        }]
      });
      U().toast(en ? `Daily reminder set for ${timeStr}` : `প্রতিদিন ${U().toDigits(timeStr)} টায় রিমাইন্ডার সেট হয়েছে`);
    } catch (err) {
      console.warn('LocalNotifications error:', err);
    }
  }

  /* =======================================================
     4. SETTINGS ENHANCEMENTS
     ======================================================= */
  function installSettingsEnhancements() {
    if (App.UI && typeof App.UI.renderHome === 'function') {
      const origHome = App.UI.renderHome.bind(App.UI);
      App.UI.renderHome = function () {
        origHome();
        injectHomeBanners();
      };
    }

    if (App.UI && typeof App.UI.applyTheme === 'function') {
      const origTheme = App.UI.applyTheme.bind(App.UI);
      App.UI.applyTheme = function () {
        origTheme();
        syncNativeStatusBar();
      };
    }

    if (!App.Tools || typeof App.Tools.renderMore !== 'function') return;
    const origRenderMore = App.Tools.renderMore.bind(App.Tools);

    App.Tools.renderMore = function () {
      origRenderMore();
      const moreView = document.getElementById('view-more');
      if (!moreView) return;

      const en = isEn();
      const st = S().settings;
      const gMap = { 'পুরুষ': 'Male', 'নারী': 'Female', 'অন্যান্য': 'Other' };
      const pMap = { 'শিক্ষার্থী': 'Student', 'চাকরিজীবী': 'Job Holder', 'ব্যবসায়ী': 'Business', 'শিক্ষক': 'Teacher', 'ফ্রিল্যান্সার': 'Freelancer', 'গৃহিণী': 'Homemaker', 'অন্যান্য': 'Other' };

      const metaBits = [
        en ? (gMap[st.profileGender] || st.profileGender) : st.profileGender,
        st.profileAge ? (en ? `${st.profileAge} yrs` : `${U().toDigits(st.profileAge)} বছর`) : '',
        en ? (pMap[st.profileProfession] || st.profileProfession) : st.profileProfession,
        st.profileBlood ? (en ? `Blood: ${st.profileBlood}` : `রক্ত: ${st.profileBlood}`) : '',
        st.profileDistrict
      ].filter(Boolean);

      const firstCard = moreView.querySelector('.card');
      if (firstCard && metaBits.length && !document.getElementById('prof-meta-chips')) {
        const chipRow = document.createElement('div');
        chipRow.id = 'prof-meta-chips';
        chipRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;';
        chipRow.innerHTML = metaBits.map((b) => `<span class="tag-pill">${U().escapeHtml(b)}</span>`).join('');
        const infoDiv = firstCard.children[1];
        if (infoDiv) infoDiv.appendChild(chipRow);
      }

      if (document.getElementById('hisab-extra-settings-card')) return;

      const remEnabled = Boolean(st.dailyReminderEnabled);
      const remTime = st.dailyReminderTime || '21:00';

      const extraCard = document.createElement('div');
      extraCard.id = 'hisab-extra-settings-card';
      extraCard.className = 'card';
      extraCard.innerHTML = `
        <div class="section-title" style="margin-bottom:4px;">${en ? 'Reminder, Share & Policy' : 'রিমাইন্ডার, শেয়ার ও নীতিমালা'}</div>

        <div class="setting-row">
          <div>
            <div class="setting-title">${en ? 'Daily Expense Reminder' : 'দৈনিক হিসাব রিমাইন্ডার'}</div>
            <div class="setting-sub">${en ? 'Daily local notification' : 'প্রতিদিন নির্দিষ্ট সময়ে নোটিফিকেশন'}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <input type="time" id="settings-rem-time" class="form-control" value="${U().escapeHtml(remTime)}" style="width:105px;min-height:34px;padding:2px 6px;font-size:0.84rem;" />
            <label class="switch">
              <input type="checkbox" id="settings-rem-toggle" ${remEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
        </div>

        <div class="setting-row" style="cursor:pointer;" onclick="App.Finish.openPrivacyPolicy()">
          <div>
            <div class="setting-title">${en ? 'Privacy Policy' : 'গোপনীয়তা নীতি'}</div>
            <div class="setting-sub">${en ? 'Offline privacy, Cloud Sync & Google Drive details' : 'অফলাইন সুরক্ষা, ক্লাউড সিঙ্ক ও Google Drive নীতিমালা'}</div>
          </div>
          <span>›</span>
        </div>
      `;
      moreView.appendChild(extraCard);

      const remToggle = document.getElementById('settings-rem-toggle');
      const remTimeEl = document.getElementById('settings-rem-time');
      const handleRemChange = async () => {
        const on = remToggle.checked;
        const tm = remTimeEl.value || '21:00';
        await S().saveSetting('dailyReminderEnabled', on);
        await S().saveSetting('dailyReminderTime', tm);
        await syncDailyReminder(on, tm);
      };
      remToggle.onchange = handleRemChange;
      remTimeEl.onchange = handleRemChange;
    };
  }

  /* =======================================================
     5. NATIVE CAPACITOR BRIDGE
     ======================================================= */
  async function syncNativeStatusBar() {
    if (!isCapacitorNative()) return;
    /* v3.4.1: Delegate exclusively to App.NativeAndroid so legacy accent hex (#059669) NEVER flashes green on StatusBar! */
    if (App.NativeAndroid && typeof App.NativeAndroid.syncNativeStatusBar === 'function') {
      App.NativeAndroid.syncNativeStatusBar();
      return;
    }
    if (document.documentElement.getAttribute('data-v303-ctx-bar') === 'on' || document.getElementById('v30-ctx-topbar')) {
      return;
    }
    const plugins = getPlugins();
    if (!plugins.StatusBar) return;
    try {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const isAmoled = document.documentElement.getAttribute('data-amoled') === 'true';
      const bgHex = isAmoled ? '#090d16' : (isDark ? '#151e30' : '#e8f1ff');
      await plugins.StatusBar.setOverlaysWebView({ overlay: false });
      await plugins.StatusBar.setBackgroundColor({ color: bgHex });
      await plugins.StatusBar.setStyle({ style: isDark ? 'DARK' : 'LIGHT' });
    } catch (_) {}
  }

  function installCapacitorBridge() {
    if (!isCapacitorNative()) return;
    const plugins = getPlugins();
    syncNativeStatusBar();

    if (plugins.SplashScreen && typeof plugins.SplashScreen.hide === 'function') {
      plugins.SplashScreen.hide().catch(() => {});
    }

    if (plugins.Filesystem && plugins.Share) {
      const origDownload = U().downloadFile.bind(U());
      U().downloadFile = async function (filename, content, mimeType) {
        try {
          const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
          const base64Data = await blobToBase64(blob);
          const written = await plugins.Filesystem.writeFile({ path: filename, data: base64Data, directory: 'CACHE' });
          await plugins.Share.share({ title: filename, url: written.uri, dialogTitle: 'Save or Share File' });
        } catch (err) {
          origDownload(filename, content, mimeType);
        }
      };
    }

    if (plugins.App && typeof plugins.App.addListener === 'function') {
      let lastBackTime = 0;
      plugins.App.addListener('backButton', () => {
        const modalOv = document.getElementById('modal-overlay');
        if (modalOv && !modalOv.classList.contains('hidden')) { U().closeModal(); return; }
        const confirmOv = document.getElementById('confirm-overlay');
        if (confirmOv && !confirmOv.classList.contains('hidden')) {
          const c = document.getElementById('confirm-cancel'); if (c) c.click(); return;
        }
        const shareOv = document.getElementById('hisab-share-overlay');
        if (shareOv && !shareOv.classList.contains('hidden')) { shareOv.classList.add('hidden'); return; }
        if (S().activeTab !== 'home') { App.UI.switchTab('home'); return; }

        const now = Date.now();
        if (now - lastBackTime < 2000) plugins.App.exitApp();
        else {
          lastBackTime = now;
          U().toast(isEn() ? 'Press back again to exit' : 'অ্যাপ থেকে বের হতে আবার ব্যাক চাপুন');
        }
      });
    }
  }

  /* =======================================================
     6. SECRET REALTIME USER MONITOR (5-TAP ON DEV BANNER)
     ======================================================= */
  function openSecretCodePrompt() {
    const html = `
      <form id="secret-admin-form">
        <div class="form-group">
          <label class="form-label">অ্যাডমিন সিক্রেট কোড দিন</label>
          <input type="password" inputmode="numeric" id="secret-code-input" class="form-control" placeholder="সিক্রেট কোড লিখুন..." required autofocus />
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary" onclick="App.Finish.openDeveloperModal()">ফিরুন</button>
          <button type="submit" class="btn btn-primary btn-block">প্রবেশ করুন</button>
        </div>
      </form>
    `;
    U().openModal('অ্যাডমিন ভেরিফিকেশন', html);

    document.getElementById('secret-admin-form').onsubmit = (e) => {
      e.preventDefault();
      const val = document.getElementById('secret-code-input').value.trim();
      if (val !== SECRET_ADMIN_CODE) {
        U().haptic(25);
        U().toast('ভুল সিক্রেট কোড!');
        return;
      }
      loadRealtimeUserMonitor();
    };
  }

  async function loadRealtimeUserMonitor() {
    U().openModal(
      'রিয়েল-টাইম ইউজার মনিটর',
      '<div class="setting-sub" style="text-align:center;padding:18px;">Firebase Realtime Database থেকে লাইভ তথ্য আনা হচ্ছে...</div>'
    );

    if (!navigator.onLine) {
      U().openModal(
        'রিয়েল-টাইম ইউজার মনিটর',
        '<div class="empty-state"><div class="empty-state-text">লাইভ ইউজার দেখতে ইন্টারনেট সংযোগ চালু করুন।</div></div>'
      );
      return;
    }

    try {
      const res = await fetch(`${FIREBASE_DB_URL}/users.json`, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();

      const entries = (data && typeof data === 'object') ? Object.entries(data) : [];
      const totalCount = entries.length;
      const nowMs = Date.now();

      const active24h = entries.filter(([, val]) => {
        if (!val || typeof val !== 'object') return false;
        const ts = val.lastSeen || val.updatedAt || val.lastActive || val.timestamp || 0;
        const parsed = typeof ts === 'number' ? ts : Date.parse(ts);
        return Number.isFinite(parsed) && (nowMs - parsed) < 24 * 60 * 60 * 1000;
      }).length;

      const listHtml = entries.slice(0, 20).map(([key, val]) => {
        const name = (val && typeof val === 'object' && (val.name || val.profileName || val.email || val.phone))
          ? String(val.name || val.profileName || val.email || val.phone)
          : String(key);
        const meta = (val && typeof val === 'object')
          ? [val.district, val.profession, val.appVersion || val.version].filter(Boolean).join(' • ') || 'Active User'
          : 'Synced User';
        return `
          <div class="tx-item" style="cursor:default;padding:8px 10px;">
            <div class="tx-info">
              <div class="tx-title">${U().escapeHtml(name)}</div>
              <div class="tx-meta">${U().escapeHtml(meta)}</div>
            </div>
            <span class="badge badge-primary">${U().escapeHtml(String(key).slice(0, 10))}</span>
          </div>
        `;
      }).join('');

      U().openModal(
        'রিয়েল-টাইম ইউজার মনিটর',
        `
          <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:center;padding:12px;">
            <div>
              <div class="setting-sub">মোট ইউজার</div>
              <div style="font-size:1.5rem;font-weight:700;color:var(--primary);">${U().toDigits(totalCount)} জন</div>
            </div>
            <div>
              <div class="setting-sub">সক্রিয় (২৪ ঘণ্টা)</div>
              <div style="font-size:1.5rem;font-weight:700;color:var(--income);">${U().toDigits(active24h)} জন</div>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="section-title" style="margin:0;">ইউজার তালিকা (${U().toDigits(Math.min(20, totalCount))}/${U().toDigits(totalCount)})</span>
            <button type="button" class="section-action" onclick="App.Finish.openSecretUserMonitor()">রিফ্রেশ</button>
          </div>
          ${listHtml ? `<div class="tx-list">${listHtml}</div>` : '<div class="empty-state"><div class="empty-state-text">এখনো কোনো ইউজার রেকর্ড নেই।</div></div>'}
        `
      );
    } catch (_) {
      U().openModal(
        'রিয়েল-টাইম ইউজার মনিটর',
        '<div class="empty-state"><div class="empty-state-text">Firebase থেকে ডেটা লোড করা যায়নি। ইন্টারনেট ও Database Rules চেক করুন।</div></div>'
      );
    }
  }

  /* =======================================================
     7. PUBLIC ACTIONS (UPDATE MODAL, SHARE, FEEDBACK, PRIVACY, DEV)
     ======================================================= */
  App.Finish = {
    openSecretUserMonitor: loadRealtimeUserMonitor,
    syncDailyReminder,

    openUpdateOptionsModal() {
      const en = isEn();
      const cfg = remoteConfigCache || {};
      const latest = cfg.latestVersion || APP_VERSION;
      const driveUrl = cfg.downloadUrl || DEVELOPER_INFO.appShareLink;
      const tgUrl = cfg.telegramUrl || DEVELOPER_INFO.telegram;
      const cleanWa = DEVELOPER_INFO.whatsapp.replace(/[^\d]/g, '');
      const waMsg = encodeURIComponent(
        en ? `Hi, please send me the OrthoLipi v${latest} APK update.` : `আসসালামু আলাইকুম, আমাকে অর্থলিপি v${latest} আপডেট APK ফাইলটি দিন।`
      );
      const waUrl = cfg.whatsappUrl || `https://api.whatsapp.com/send?phone=${cleanWa}&text=${waMsg}`;

      const html = `
        <div style="font-size:0.88rem;color:var(--text-muted);margin-bottom:12px;">
          ${en
            ? `Choose your preferred option to download <strong>OrthoLipi v${U().escapeHtml(latest)}</strong>:`
            : `<strong>অর্থলিপি v${U().escapeHtml(latest)}</strong> আপডেট করতে আপনার পছন্দের মাধ্যম বেছে নিন:`}
        </div>
        ${cfg.updateNote ? `<div class="card" style="background:var(--surface-2);padding:10px 12px;font-size:0.84rem;margin-bottom:12px;">✨ ${U().escapeHtml(cfg.updateNote)}</div>` : ''}
        <div style="display:flex;flex-direction:column;gap:9px;">
          <a href="${U().escapeHtml(driveUrl)}" target="_blank" class="btn btn-primary btn-block" style="text-decoration:none;">
            📁 ${en ? 'Download from Google Drive' : 'গুগল ড্রাইভ থেকে ডাউনলোড'}
          </a>
          <a href="${U().escapeHtml(tgUrl)}" target="_blank" class="btn btn-secondary btn-block" style="text-decoration:none;border-color:#0088cc;color:#0088cc;">
            ✈️ ${en ? 'Get Update on Telegram' : 'টেলিগ্রাম থেকে আপডেট নিন'}
          </a>
          <a href="${U().escapeHtml(waUrl)}" target="_blank" class="btn btn-secondary btn-block" style="text-decoration:none;border-color:#25d366;color:#16a34a;">
            💬 ${en ? 'Get Update on WhatsApp' : 'হোয়াটসঅ্যাপ থেকে আপডেট নিন'}
          </a>
        </div>
      `;
      U().openModal(en ? `Update to v${latest}` : `নতুন আপডেট (v${latest})`, html);
    },

    dismissNotice() {
      if (remoteConfigCache && remoteConfigCache.notice) {
        localStorage.setItem('hisabpro_dismissed_notice', String(remoteConfigCache.notice).trim());
      }
      const el = document.getElementById('remote-notice-card');
      if (el) el.remove();
    },

    async shareApp() {
      const en = isEn();
      const link = (remoteConfigCache && remoteConfigCache.downloadUrl) || DEVELOPER_INFO.appShareLink;
      const msg = en ? [
        '📱 *OrthoLipi* — 100% Offline & Ad-Free Personal Finance App!',
        '✅ Daily Income, Expense & Budget Tracking',
        '✅ Tuition & Mess Manager',
        `\n⬇️ Download & Install APK: ${link}`
      ].join('\n') : [
        '📱 *অর্থলিপি (OrthoLipi)* — সম্পূর্ণ অফলাইন ও বিজ্ঞাপনমুক্ত ব্যক্তিগত হিসাব খাতা!',
        '✅ দৈনিক আয়-ব্যয়, বাজেট ও সঞ্চয়',
        '✅ টিউশন ও মেস ম্যানেজার',
        `\n⬇️ অ্যাপ ডাউনলোড ও ইনস্টল লিংক: ${link}`
      ].join('\n');

      const plugins = getPlugins();
      if (isCapacitorNative() && plugins.Share) {
        try {
          await plugins.Share.share({ title: 'OrthoLipi', text: msg, dialogTitle: en ? 'Share OrthoLipi' : 'বন্ধুদের সাথে শেয়ার করুন' });
          return;
        } catch (_) {}
      }
      if (U().openShareBox) U().openShareBox(msg, '');
    },

    reportBug() {
      const en = isEn();
      const html = `
        <form id="feedback-pro-form">
          <div class="form-group">
            <label class="form-label">${en ? 'Feedback Type' : 'মতামতের ধরন'}</label>
            <select id="fb-type" class="form-control">
              <option value="Bug Report">${en ? '🐛 Report a Bug / Issue' : '🐛 কোনো সমস্যা / বাগ রিপোর্ট'}</option>
              <option value="Feature Request">${en ? '💡 New Feature Idea' : '💡 নতুন ফিচারের পরামর্শ'}</option>
              <option value="General Feedback">${en ? '⭐ General Feedback' : '⭐ সাধারণ মতামত'}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">${en ? 'Your Message' : 'বিস্তারিত লিখুন'}</label>
            <textarea id="fb-msg" class="form-control" style="min-height:110px;" required placeholder="${en ? 'Write your feedback or issue clearly...' : 'আপনার মতামত বা সমস্যাটি বিস্তারিত লিখুন...'}"></textarea>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <button type="button" id="fb-send-wa" class="btn btn-primary">${en ? 'Send via WhatsApp' : 'হোয়াটসঅ্যাপে পাঠান'}</button>
            <button type="button" id="fb-send-mail" class="btn btn-secondary">${en ? 'Send via Email' : 'ইমেইলে পাঠান'}</button>
          </div>
        </form>
      `;
      U().openModal(en ? 'Feedback & Bug Report' : 'মতামত বা সমস্যা জানান', html);

      const getPayload = () => {
        const type = document.getElementById('fb-type').value;
        const msg = document.getElementById('fb-msg').value.trim();
        if (!msg) { U().toast(en ? 'Please write a message first' : 'অনুগ্রহ করে আপনার বার্তা লিখুন'); return null; }
        return `OrthoLipi v${APP_VERSION} [${type}]\n\n${msg}`;
      };

      document.getElementById('fb-send-wa').onclick = () => {
        const text = getPayload();
        if (!text) return;
        const clean = DEVELOPER_INFO.whatsapp.replace(/[^\d]/g, '');
        U().closeModal();
        window.open(`https://wa.me/${clean}?text=${encodeURIComponent(text)}`, '_blank');
      };

      document.getElementById('fb-send-mail').onclick = () => {
        const text = getPayload();
        if (!text) return;
        const subject = encodeURIComponent(`OrthoLipi v${APP_VERSION} Feedback`);
        U().closeModal();
        window.location.href = `mailto:${DEVELOPER_INFO.email}?subject=${subject}&body=${encodeURIComponent(text)}`;
      };
    },

    openPrivacyPolicy() {
      const en = isEn();
      const curVer = U().escapeHtml(window.APP_VERSION || APP_VERSION || '3.7.1');
      const html = en ? `
        <div style="font-size:0.88rem;line-height:1.65;color:var(--text);">
          <p style="margin-bottom:10px;"><strong>Last Updated:</strong> January 2027 • <strong>Ortho Lipi v${curVer} LTS</strong></p>
          <p style="margin-bottom:10px;"><strong>1. Offline-First Local Storage:</strong> By default, all your income, expenses, wallets, debts, tuition, and mess records stay privately on your own device (IndexedDB).</p>
          <p style="margin-bottom:10px;"><strong>2. Optional Private Cloud &amp; Google Drive Backup:</strong> Cloud Sync (Firebase) and 15 GB Google Drive Backup (<code>appDataFolder</code>) only run if you sign in and turn them on. Your vault is private to your account — Ortho Lipi never reads your other Drive files, never sells data, and shows zero ads.</p>
          <p style="margin-bottom:10px;"><strong>3. Permissions:</strong> Biometrics unlock the app locally, Notifications run only if Daily Reminders are enabled, and Storage/Share works only when you export or share reports.</p>
          <p style="margin-bottom:14px;"><strong>4. Complete User Control:</strong> You can sign out, export a local JSON backup, disconnect Google Drive, or permanently delete your cloud account and local data anytime from Settings.</p>
          <button type="button" class="btn btn-primary btn-block" onclick="App.Utils.closeModal()">Got it</button>
        </div>
      ` : `
        <div style="font-size:0.88rem;line-height:1.65;color:var(--text);">
          <p style="margin-bottom:10px;"><strong>সর্বশেষ আপডেট:</strong> ডিসেম্বর ২০২৬ • <strong>অর্থলিপি v${curVer} LTS</strong></p>
          <p style="margin-bottom:10px;"><strong>১. অফলাইন-ফার্স্ট লোকাল স্টোরেজ:</strong> ডিফল্টভাবে আপনার সব আয়-ব্যয়, ওয়ালেট, দেনা-পাওনা, টিউশন ও মেসের হিসাব আপনার নিজের ফোনের ভেতরেই (IndexedDB) সংরক্ষিত থাকে।</p>
          <p style="margin-bottom:10px;"><strong>২. ঐচ্ছিক প্রাইভেট ক্লাউড ও Google Drive ব্যাকআপ:</strong> আপনি নিজে লগইন করে চালু করলেই কেবল আপনার ব্যক্তিগত Firebase ক্লাউড ভল্ট ও Google Drive-এর নিজস্ব গোপন ফোল্ডারে (<code>appDataFolder</code>) ব্যাকআপ সেভ হয়। অর্থলিপি আপনার Drive-এর অন্য কোনো ফাইল বা ছবি দেখে না, ডেটা বিক্রি করে না এবং অ্যাপটি সম্পূর্ণ বিজ্ঞাপনমুক্ত।</p>
          <p style="margin-bottom:10px;"><strong>৩. অ্যাপ পারমিশন:</strong> ফিঙ্গারপ্রিন্ট কেবল ফোনে আনলকের জন্য, নোটিফিকেশন দৈনিক রিমাইন্ডারের জন্য এবং শেয়ার পারমিশন কেবল রিপোর্ট/ব্যাকআপ পাঠানোর সময় ব্যবহৃত হয়।</p>
          <p style="margin-bottom:14px;"><strong>৪. সম্পূর্ণ নিয়ন্ত্রণ আপনার হাতে:</strong> আপনি যেকোনো সময় লগআউট করতে, অফলাইন JSON ব্যাকআপ নিতে, Google Drive বিচ্ছিন্ন করতে অথবা আপনার অ্যাকাউন্ট ও ডেটা স্থায়ীভাবে মুছে ফেলতে পারবেন।</p>
          <button type="button" class="btn btn-primary btn-block" onclick="App.Utils.closeModal()">বুঝেছি</button>
        </div>
      `;
      U().openModal(en ? 'Privacy Policy' : 'গোপনীয়তা নীতি', html);
    },

    openDeveloperModal() {
      const en = isEn();
      const cleanWa = DEVELOPER_INFO.whatsapp.replace(/[^\d]/g, '');

      const html = `
        <div id="dev-secret-banner" style="text-align:center;padding:6px 0 12px;user-select:none;cursor:pointer;">
          <div style="width:94px;height:94px;margin:0 auto 12px;border-radius:50%;background:var(--appbar-bg);color:#fff;display:grid;place-items:center;font-size:34px;font-weight:700;overflow:hidden;border:3px solid var(--primary);box-shadow:var(--shadow-md);">
            <img src="dev.jpg" alt="Akash Das" style="width:100%;height:100%;object-fit:cover;object-position:top center;" onerror="this.style.display='none';this.parentElement.textContent='A';" />
          </div>
          <div style="font-size:1.18rem;font-weight:700;color:var(--text);">${U().escapeHtml(DEVELOPER_INFO.name)}</div>
          <div style="font-size:0.86rem;color:var(--primary);font-weight:600;margin-top:2px;">${en ? DEVELOPER_INFO.roleEn : DEVELOPER_INFO.roleBn}</div>
          <div style="font-size:0.82rem;color:var(--text-muted);margin-top:6px;">🎓 ${U().escapeHtml(DEVELOPER_INFO.education)}</div>
        </div>

        <div class="card" style="background:var(--surface-2);font-size:0.86rem;line-height:1.55;color:var(--text-muted);margin-bottom:14px;">
          ${en ? DEVELOPER_INFO.bioEn : DEVELOPER_INFO.bioBn}
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <a href="https://api.whatsapp.com/send?phone=${cleanWa}" target="_blank" class="btn btn-primary btn-sm" style="text-decoration:none;">${en ? 'WhatsApp' : 'হোয়াটসঅ্যাপ'}</a>
          <a href="${U().escapeHtml(DEVELOPER_INFO.facebook)}" target="_blank" class="btn btn-secondary btn-sm" style="text-decoration:none;">${en ? 'Facebook' : 'ফেসবুক'}</a>
          <a href="${U().escapeHtml(DEVELOPER_INFO.telegram)}" target="_blank" class="btn btn-secondary btn-sm" style="text-decoration:none;">${en ? 'Telegram' : 'টেলিগ্রাম'}</a>
          <a href="mailto:${U().escapeHtml(DEVELOPER_INFO.email)}" class="btn btn-secondary btn-sm" style="text-decoration:none;">${en ? 'Email' : 'ইমেইল'}</a>
        </div>
      `;
      U().openModal(en ? 'About Developer' : 'ডেভেলপার পরিচিতি', html);

      /* ডেভেলপার ব্যানারে ৫ বার ট্যাপ ডিটেক্টর */
      const banner = document.getElementById('dev-secret-banner');
      if (banner) {
        let taps = 0;
        let timer = null;
        banner.onclick = () => {
          taps++;
          clearTimeout(timer);
          timer = setTimeout(() => { taps = 0; }, 1600);
          if (taps >= 5) {
            taps = 0;
            clearTimeout(timer);
            U().haptic(20);
            openSecretCodePrompt();
          }
        };
      }
    }
  };

  installExpandedProfile();
  installSettingsEnhancements();
  document.addEventListener('DOMContentLoaded', () => {
    installCapacitorBridge();
    setTimeout(fetchRemoteConfig, 2200);
  });
})();

/* =========================================================
   Smart Modal Back-Button & History Stack (v2.7)
   টিউশন, মেস ও সব টুলের ভেতরে ধাপে ধাপে ব্যাক করার সিস্টেম
   ========================================================= */
(function () {
  let modalStack = [];
  let currentModal = null;
  let isGoingBack = false;
  let forceClose = false;

  function ensureBackBtn() {
    const header = document.querySelector('#modal-sheet .modal-header');
    if (!header) return null;
    let btn = document.getElementById('modal-smart-back-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'modal-smart-back-btn';
      btn.className = 'modal-close hidden';
      btn.setAttribute('aria-label', 'পেছনে যান');
      btn.style.cssText = 'margin-right:8px;font-size:1.35rem;font-weight:700;flex-shrink:0;';
      btn.textContent = '‹';
      btn.onclick = () => stepBackModal();
      header.insertBefore(btn, header.firstChild);
    }
    return btn;
  }

  function updateBackBtnUI() {
    const btn = ensureBackBtn();
    if (btn) btn.classList.toggle('hidden', modalStack.length === 0);
  }

  function stepBackModal() {
    if (!modalStack.length) {
      forceClose = true;
      App.Utils.closeModal();
      return;
    }
    const prev = modalStack.pop();
    isGoingBack = true;
    App.Utils.openModal(prev.title, '');
    isGoingBack = false;
    // Re-attach the original nodes so their click/submit handlers still work
    const body = document.getElementById('modal-body');
    body.textContent = '';
    body.appendChild(prev.nodes);
    body.scrollTop = prev.scroll || 0;
    currentModal = prev;
    updateBackBtnUI();
    if (App.Utils && App.Utils.haptic) App.Utils.haptic(8);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!App.Utils || App.Utils._smartBackInstalled) return;
    App.Utils._smartBackInstalled = true;

    const origOpen = App.Utils.openModal.bind(App.Utils);
    const origClose = App.Utils.closeModal.bind(App.Utils);

    const closeBtn = document.getElementById('modal-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => { forceClose = true; }, true);
    }
    const overlayEl = document.getElementById('modal-overlay');
    if (overlayEl) {
      overlayEl.addEventListener('click', (e) => {
        if (e.target.id === 'modal-overlay') forceClose = true;
      }, true);
    }

    App.Utils.openModal = function (title, htmlContent) {
      const ov = document.getElementById('modal-overlay');
      const isVisible = ov && !ov.classList.contains('hidden');

      if (!isGoingBack && isVisible && currentModal && currentModal.title !== title) {
        const body = document.getElementById('modal-body');
        currentModal.scroll = body.scrollTop;
        currentModal.nodes = document.createDocumentFragment();
        while (body.firstChild) currentModal.nodes.appendChild(body.firstChild);
        modalStack.push(currentModal);
        if (modalStack.length > 15) modalStack.shift();
      } else if (!isVisible) {
        modalStack = [];
      }

      currentModal = { title };
      origOpen(title, htmlContent);
      updateBackBtnUI();
    };

    App.Utils.closeModal = function () {
      if (!forceClose && modalStack.length > 0) {
        stepBackModal();
        return;
      }
      forceClose = false;
      modalStack = [];
      currentModal = null;
      updateBackBtnUI();
      origClose();
    };

    if (App.Finish) App.Finish.modalBack = stepBackModal;
  });
})();

/* =========================================================
   Direct Offline .PDF Generator (Zero Library, Bangla-Safe)
   ========================================================= */
(function () {
  function jpegToPdfBlob(jpegDataUrl, imgW, imgH) {
    const binStr = atob(jpegDataUrl.split(',')[1]);
    const jpgBytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) jpgBytes[i] = binStr.charCodeAt(i);

    const pdfW = 595.28; // A4 প্রস্থ (pt)
    const pdfH = Math.round((pdfW * imgH / imgW) * 100) / 100;

    const enc = new TextEncoder();
    const parts = [];
    const offsets = [0];
    let len = 0;

    const pushStr = (s) => { const b = enc.encode(s); parts.push(b); len += b.length; };
    const pushBytes = (b) => { parts.push(b); len += b.length; };
    const startObj = (n) => { offsets[n] = len; pushStr(`${n} 0 obj\n`); };

    pushStr('%PDF-1.4\n');
    startObj(1); pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    startObj(2); pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    startObj(3); pushStr(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfW} ${pdfH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);
    startObj(4);
    pushStr(`<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpgBytes.length} >>\nstream\n`);
    pushBytes(jpgBytes);
    pushStr('\nendstream\nendobj\n');

    const stream = `q\n${pdfW} 0 0 ${pdfH} 0 0 cm\n/Im0 Do\nQ\n`;
    startObj(5);
    pushStr(`<< /Length ${stream.length} >>\nstream\n${stream}endstream\nendobj\n`);

    const xrefPos = len;
    pushStr('xref\n0 6\n0000000000 65535 f \n');
    for (let i = 1; i <= 5; i++) {
      pushStr(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
    }
    pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  window.print = function () {
    const U = App.Utils;
    const S = App.State;
    if (!U || !S) return;

    const ym = (document.getElementById('rep-month-picker') || {}).value || U.currentMonthKey();
    const summary = S.getMonthSummary(ym);
    const monthTx = S.getMonthTransactions(ym);

    const catMap = {};
    monthTx.forEach((t) => {
      if (t.type !== 'expense') return;
      const c = S.getCategory(t.categoryId);
      if (!catMap[c.id]) catMap[c.id] = { name: c.name, color: c.color || '#ef4444', amount: 0 };
      catMap[c.id].amount += U.safeNum(t.amount);
    });
    const topCats = Object.values(catMap).sort((a, b) => b.amount - a.amount).slice(0, 8);

    const W = 1240;
    const H = Math.max(1500, 680 + topCats.length * 88 + 140);
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    /* হেডার */
    ctx.fillStyle = '#059669';
    ctx.fillRect(0, 0, W, 220);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px "Hind Siliguri", sans-serif';
    ctx.fillText('অর্থলিপি (OrthoLipi) — আর্থিক রিপোর্ট', 64, 96);
    ctx.font = '600 30px "Hind Siliguri", sans-serif';
    ctx.fillText(`মাস: ${U.formatMonthBn(ym)}  •  ব্যবহারকারী: ${S.settings.profileName || 'ব্যবহারকারী'}`, 64, 158);

    /* আয়, ব্যয় ও নিট বক্স */
    const boxes = [
      { lbl: 'মোট আয়', val: U.formatMoneyVisible(summary.income), col: '#059669' },
      { lbl: 'মোট ব্যয়', val: U.formatMoneyVisible(summary.expense), col: '#dc2626' },
      { lbl: 'নিট উদ্বৃত্ত', val: U.formatMoneyVisible(summary.net), col: '#0f172a' }
    ];
    boxes.forEach((b, i) => {
      const x = 64 + i * 380;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, 265, 352, 150);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, 265, 352, 150);
      ctx.fillStyle = '#64748b';
      ctx.font = '600 26px "Hind Siliguri", sans-serif';
      ctx.fillText(b.lbl, x + 24, 318);
      ctx.fillStyle = b.col;
      ctx.font = 'bold 36px "Hind Siliguri", sans-serif';
      ctx.fillText(b.val, x + 24, 378);
    });

    /* খাতভিত্তিক ব্যয় তালিকা */
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 34px "Hind Siliguri", sans-serif';
    ctx.fillText('খাতভিত্তিক ব্যয়ের বিবরণী', 64, 495);

    if (topCats.length && summary.expense > 0) {
      topCats.forEach((cat, idx) => {
        const y = 565 + idx * 88;
        const pct = Math.round((cat.amount / summary.expense) * 100);
        ctx.fillStyle = '#1e293b';
        ctx.font = '600 28px "Hind Siliguri", sans-serif';
        ctx.fillText(cat.name, 64, y);
        ctx.textAlign = 'right';
        ctx.fillText(`${U.formatMoneyVisible(cat.amount)} (${U.toDigits(pct)}%)`, W - 64, y);
        ctx.textAlign = 'left';

        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(64, y + 18, W - 128, 16);
        ctx.fillStyle = cat.color;
        ctx.fillRect(64, y + 18, Math.max(20, ((W - 128) * pct) / 100), 16);
      });
    } else {
      ctx.fillStyle = '#64748b';
      ctx.font = '500 28px "Hind Siliguri", sans-serif';
      ctx.fillText('এই মাসে এখনো কোনো ব্যয়ের হিসাব নেই।', 64, 565);
    }

    /* ফুটার */
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'center';
    ctx.font = '600 24px "Hind Siliguri", sans-serif';
    ctx.fillText(`মোট লেনদেন: ${U.toDigits(summary.count)}টি  •  তৈরির তারিখ: ${U.formatDateBn(U.todayISO())}`, W / 2, H - 55);

    const jpegUrl = canvas.toDataURL('image/jpeg', 0.92);
    const pdfBlob = jpegToPdfBlob(jpegUrl, W, H);
    U.downloadFile(`OrthoLipi_Report_${ym}.pdf`, pdfBlob, 'application/pdf');
    U.toast('PDF রিপোর্ট তৈরি হয়েছে!');
  };
})();