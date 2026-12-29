/* =========================================================
   অর্থলিপি (Ortho Lipi) v2.9 Final — Community & Admin Suite
   • Clean Play-Store Style Reviews, Feature Voting & Support
   • Firebase Auth (_authVerified) Compatible Admin Dashboard
   • Smart Notice Board (Global + Personal Notices with Seen ✓)
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;

  const FIREBASE_DB_URL = 'https://hisabpro-ee4ec-default-rtdb.asia-southeast1.firebasedatabase.app';
  const ADMIN_PIN = '';

  const SUPPORT = {
    whatsapp: '8801521723033',
    telegram: 'https://t.me/akash_das33',
    email: 'akashdas23033@gmail.com'
  };

  const QUICK_TAGS = [
    'ডিজাইন দারুণ',
    'অফলাইনে ফাস্ট',
    'টিউশন ফিচার সেরা',
    'মেস হিসাব সহজ',
    'বাগ আছে'
  ];

  const FEATURE_STATUSES = {
    open: { label: 'উন্মুক্ত', cls: 'badge-primary' },
    planned: { label: 'পরিকল্পিত', cls: 'badge-warning' },
    in_progress: { label: 'কাজ চলছে', cls: 'badge-primary' },
    done: { label: 'যুক্ত হয়েছে ✅', cls: 'badge-income' }
  };

  const NOTICE_TYPES = {
    info: { label: 'তথ্য ℹ️', icon: 'ℹ️' },
    update: { label: 'নতুন আপডেট 🚀', icon: '🚀' },
    urgent: { label: 'জরুরি ⚠️', icon: '⚠️' },
    greeting: { label: 'শুভেচ্ছা 🎉', icon: '🎉' }
  };

  const CACHE_REVIEWS = 'ortholipi_cache_reviews_v28';
  const CACHE_FEATURES = 'ortholipi_cache_features_v28';
  const CACHE_NOTICES = 'ortholipi_cache_notices_v28';
  const DISMISSED_NOTICES_KEY = 'ortholipi_dismissed_notices_v28';
  const HELPFUL_KEY = 'ortholipi_helpful_reviews_v28';
  const VOTED_FEATURES_KEY = 'ortholipi_voted_features_v28';
  const RATING_PROMPT_KEY = 'ortholipi_rating_prompt_done_v28';

  const state = {
    hubTab: 'reviews',
    reviewFilter: 'latest',
    pickedStars: 5,
    pickedTags: [],
    reviews: [],
    features: [],
    notices: { global: [], personal: [] },
    adminUnlocked: false,
    adminTab: 'users',
    adminUsers: [],
    adminSearch: '',
    adminGlobalNotices: [],
    adminPersonalNotices: []
  };

  function isAdmin() {
    return Boolean(state.adminUnlocked || (App.CommunityAdmin && App.CommunityAdmin._authVerified));
  }

  function getDeviceId() {
    if (App.Analytics && typeof App.Analytics.getDeviceId === 'function') return App.Analytics.getDeviceId();
    let id = localStorage.getItem('hisabpro_device_id');
    if (!id) {
      id = 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
      localStorage.setItem('hisabpro_device_id', id);
    }
    return id;
  }

  function loadLS(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || '') ?? fallback; } catch (_) { return fallback; }
  }
  function saveLS(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function starsHTML(count) {
    const n = Math.max(0, Math.min(5, Math.round(Number(count) || 0)));
    return `<span class="rating-stars-gold">${'★'.repeat(n)}</span><span style="color:var(--border);">${'★'.repeat(5 - n)}</span>`;
  }

  async function fbGet(path) {
    const res = await fetch(`${FIREBASE_DB_URL}/${path}.json`, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }
  async function fbPut(path, body) {
    const res = await fetch(`${FIREBASE_DB_URL}/${path}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }
  async function fbPatch(path, body) {
    const res = await fetch(`${FIREBASE_DB_URL}/${path}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }
  async function fbDelete(path) {
    const res = await fetch(`${FIREBASE_DB_URL}/${path}.json`, { method: 'DELETE' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return true;
  }

  /* =======================================================
     SMART NOTICE BOARD (HOME)
     ======================================================= */
  async function fetchActiveNotices() {
    const deviceId = getDeviceId();
    state.notices = loadLS(CACHE_NOTICES, { global: [], personal: [] });
    if (!navigator.onLine) { renderHomeNotices(); return; }

    try {
      const [gRaw, pRaw] = await Promise.all([
        fbGet('notices/global').catch(() => null),
        fbGet(`notices/personal/${deviceId}`).catch(() => null)
      ]);
      const globalList = gRaw && typeof gRaw === 'object'
        ? Object.entries(gRaw).map(([id, v]) => ({ id, scope: 'global', ...(v || {}) }))
        : [];
      const personalList = pRaw && typeof pRaw === 'object'
        ? Object.entries(pRaw).map(([id, v]) => ({ id, scope: 'personal', ...(v || {}) }))
        : [];

      state.notices = { global: globalList, personal: personalList };
      saveLS(CACHE_NOTICES, state.notices);
      renderHomeNotices();

      const today = U().todayISO();
      personalList.forEach((n) => {
        if (!n.seen && (!n.expiresAt || n.expiresAt >= today)) {
          fbPatch(`notices/personal/${deviceId}/${n.id}`, { seen: true, seenAt: new Date().toISOString() }).catch(() => {});
        }
      });
    } catch (_) {}
  }

  function renderHomeNotices() {
    const home = document.getElementById('view-home');
    if (!home) return;
    const old = document.getElementById('v28-notice-board-wrap');
    if (old) old.remove();

    const today = U().todayISO();
    const dismissed = new Set(loadLS(DISMISSED_NOTICES_KEY, []));

    const activeAll = [...(state.notices.personal || []), ...(state.notices.global || [])]
      .filter((n) => n && n.message && !dismissed.has(`${n.scope}_${n.id}`) && (!n.expiresAt || n.expiresAt >= today))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    const cardsHtml = activeAll.map((n) => {
      const meta = NOTICE_TYPES[n.category] || NOTICE_TYPES.info;
      const isPersonal = n.scope === 'personal';
      return `
        <div class="v28-notice-card type-${U().escapeHtml(n.category || 'info')}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
                <strong style="font-size:0.88rem;">${meta.icon} ${U().escapeHtml(n.title || meta.label)}</strong>
                ${isPersonal ? '<span class="badge badge-primary" style="font-size:0.66rem;">ব্যক্তিগত বার্তা</span>' : ''}
              </div>
              <div style="font-size:0.84rem;color:var(--text);line-height:1.45;white-space:pre-wrap;">${U().escapeHtml(n.message)}</div>
              ${n.actionUrl ? `<a href="${U().escapeHtml(n.actionUrl)}" target="_blank" class="btn btn-primary btn-sm" style="margin-top:8px;min-height:30px;padding:4px 12px;font-size:0.78rem;text-decoration:none;">${U().escapeHtml(n.actionLabel || 'বিস্তারিত দেখুন')} ↗</a>` : ''}
            </div>
            <button type="button" class="btn btn-secondary btn-sm" style="padding:2px 8px;min-height:26px;flex-shrink:0;" onclick="App.CommunityAdmin.dismissNotice('${n.scope}','${n.id}')">✕</button>
          </div>
        </div>
      `;
    }).join('');

    let ratingPromptHtml = '';
    if (!localStorage.getItem(RATING_PROMPT_KEY)) {
      const firstOpen = localStorage.getItem('hisabpro_first_open');
      const daysUsed = firstOpen ? Math.floor((Date.now() - new Date(firstOpen).getTime()) / 86400000) : 0;
      const txCount = (S() && S().transactions) ? S().transactions.length : 0;
      if (txCount >= 15 || daysUsed >= 5) {
        ratingPromptHtml = `
          <div class="card" id="v28-rating-prompt" style="padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;background:var(--primary-soft);border-color:var(--primary);">
            <div style="font-size:0.82rem;">
              <strong>⭐ অর্থলিপি কেমন লাগছে?</strong>
              <div class="setting-sub">আপনার মতামত আমাদের আরও ভালো করতে সাহায্য করবে</div>
            </div>
            <div style="display:flex;gap:5px;flex-shrink:0;">
              <button type="button" class="btn btn-primary btn-sm" style="min-height:30px;padding:4px 10px;" onclick="App.CommunityAdmin.openHub('reviews');App.CommunityAdmin.dismissRatingPrompt();">রেটিং দিন</button>
              <button type="button" class="btn btn-secondary btn-sm" style="min-height:30px;padding:2px 8px;" onclick="App.CommunityAdmin.dismissRatingPrompt()">✕</button>
            </div>
          </div>
        `;
      }
    }

    if (cardsHtml || ratingPromptHtml) {
      const wrap = document.createElement('div');
      wrap.id = 'v28-notice-board-wrap';
      wrap.innerHTML = cardsHtml + ratingPromptHtml;
      home.prepend(wrap);
    }
  }

  /* =======================================================
     COMMUNITY HUB (REVIEWS, VOTING & CLEAN SUPPORT)
     ======================================================= */
  async function loadCommunityData() {
    state.reviews = loadLS(CACHE_REVIEWS, []);
    state.features = loadLS(CACHE_FEATURES, []);
    if (!navigator.onLine) return;

    try {
      const [revRaw, featRaw] = await Promise.all([
        fbGet('reviews').catch(() => null),
        fbGet('featureRequests').catch(() => null)
      ]);
      if (revRaw && typeof revRaw === 'object') {
        state.reviews = Object.entries(revRaw).map(([id, v]) => ({ id, ...(v || {}) })).filter((r) => r && r.rating);
        saveLS(CACHE_REVIEWS, state.reviews);
      } else if (revRaw === null) {
        state.reviews = [];
        saveLS(CACHE_REVIEWS, []);
      }

      if (featRaw && typeof featRaw === 'object') {
        state.features = Object.entries(featRaw).map(([id, v]) => ({ id, ...(v || {}) })).filter((f) => f && f.title);
        saveLS(CACHE_FEATURES, state.features);
      } else if (featRaw === null) {
        state.features = [];
        saveLS(CACHE_FEATURES, []);
      }
    } catch (_) {}
  }

  function renderReviewsTabHTML() {
    const devId = getDeviceId();
    const myReview = state.reviews.find((r) => r.id === devId);
    const total = state.reviews.length;
    const avg = total ? (state.reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / total) : 0;

    const counts = [0, 0, 0, 0, 0, 0];
    state.reviews.forEach((r) => {
      const st = Math.max(1, Math.min(5, Math.round(Number(r.rating || 5))));
      counts[st]++;
    });

    const helpfulSet = new Set(loadLS(HELPFUL_KEY, []));
    let sorted = [...state.reviews];
    if (state.reviewFilter === 'highest') {
      sorted.sort((a, b) => (b.rating - a.rating) || String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    } else if (state.reviewFilter === 'five') {
      sorted = sorted.filter((r) => Number(r.rating) === 5).sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    } else {
      sorted.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    }

    return `
      <div class="card" style="padding:13px;">
        <div class="rating-overview">
          <div class="rating-big-score">
            <div class="rating-big-num">${total ? avg.toFixed(1) : '5.0'}</div>
            <div style="font-size:0.9rem;margin:2px 0;">${starsHTML(total ? avg : 5)}</div>
            <div class="setting-sub">${total} রিভিউ</div>
          </div>
          <div>
            ${[5, 4, 3, 2, 1].map((st) => {
              const pct = total ? Math.round((counts[st] / total) * 100) : 0;
              return `
                <div class="rating-bar-row">
                  <span>${st}★</span>
                  <div class="rating-bar-track"><div class="rating-bar-fill" style="width:${pct}%"></div></div>
                  <span style="text-align:right;color:var(--text-muted);">${counts[st]}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <form id="v28-review-form" class="card" style="padding:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:0.9rem;">${myReview ? 'আপনার রিভিউ আপডেট করুন' : 'আপনার রেটিং ও মতামত দিন'}</strong>
          ${isAdmin() ? '<span class="badge badge-expense">Admin</span>' : ''}
        </div>
        <div class="star-picker" id="v28-star-picker">
          ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-pick-btn ${n <= state.pickedStars ? 'active' : ''}" data-star="${n}">★</button>`).join('')}
        </div>
        <div class="chip-bar" style="padding-bottom:6px;">
          ${QUICK_TAGS.map((tg) => `<button type="button" class="chip ${state.pickedTags.includes(tg) ? 'active' : ''}" onclick="App.CommunityAdmin.toggleReviewTag('${tg}')">${tg}</button>`).join('')}
        </div>
        <div class="form-group" style="margin-bottom:8px;">
          <input type="text" id="v28-rev-name" class="form-control" style="min-height:38px;" placeholder="আপনার নাম" value="${U().escapeHtml((myReview && myReview.name) || (S().settings && S().settings.profileName) || '')}" required />
        </div>
        <div class="form-group" style="margin-bottom:8px;">
          <textarea id="v28-rev-comment" class="form-control" style="min-height:70px;" placeholder="অ্যাপটি কেমন লাগছে লিখুন (ঐচ্ছিক)...">${U().escapeHtml((myReview && myReview.comment) || '')}</textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-sm btn-block">${myReview ? 'রিভিউ আপডেট করুন' : 'রিভিউ প্রকাশ করুন'}</button>
      </form>

      <div class="chip-bar" style="margin-bottom:6px;">
        <button type="button" class="chip ${state.reviewFilter === 'latest' ? 'active' : ''}" onclick="App.CommunityAdmin.setReviewFilter('latest')">সর্বশেষ</button>
        <button type="button" class="chip ${state.reviewFilter === 'highest' ? 'active' : ''}" onclick="App.CommunityAdmin.setReviewFilter('highest')">সর্বোচ্চ রেটিং</button>
        <button type="button" class="chip ${state.reviewFilter === 'five' ? 'active' : ''}" onclick="App.CommunityAdmin.setReviewFilter('five')">5 স্টার</button>
      </div>

      ${sorted.length ? sorted.map((r) => {
        const isHelpful = helpfulSet.has(r.id);
        const tags = Array.isArray(r.tags) ? r.tags : [];
        return `
          <div class="card" style="padding:11px 12px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
              <div>
                <strong style="font-size:0.92rem;">${U().escapeHtml(r.name || 'ব্যবহারকারী')}</strong>
                <div style="font-size:0.78rem;">${starsHTML(r.rating)} <span style="color:var(--text-muted);">• ${r.updatedAt ? U().formatDateBn(String(r.updatedAt).slice(0, 10)) : ''}</span></div>
              </div>
              <span class="badge badge-primary" style="font-size:0.68rem;">v${U().escapeHtml(r.appVersion || '2.9')}</span>
            </div>
            ${tags.length ? `<div class="tx-tags-inline" style="margin-top:5px;">${tags.map((tg) => `<span class="tag-pill">${U().escapeHtml(tg)}</span>`).join('')}</div>` : ''}
            ${r.comment ? `<div style="font-size:0.86rem;margin-top:6px;white-space:pre-wrap;word-break:break-word;">${U().escapeHtml(r.comment)}</div>` : ''}
            ${r.devReply ? `
              <div class="dev-reply-box">
                <div style="font-weight:700;color:var(--primary);font-size:0.76rem;margin-bottom:2px;">Developer (Akash)</div>
                <div>${U().escapeHtml(r.devReply)}</div>
              </div>
            ` : ''}
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;padding-top:6px;border-top:1px solid var(--border);">
              <button type="button" class="btn btn-secondary btn-sm" style="min-height:28px;padding:3px 10px;font-size:0.76rem;${isHelpful ? 'border-color:var(--primary);color:var(--primary);' : ''}" onclick="App.CommunityAdmin.toggleHelpful('${r.id}')">
                👍 উপকারী (${r.helpfulCount || 0})
              </button>
              ${isAdmin() ? `
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-primary btn-sm" style="min-height:28px;padding:3px 9px;font-size:0.74rem;" onclick="App.CommunityAdmin.openReplyReviewModal('${r.id}')">রিপ্লাই</button>
                  <button type="button" class="btn btn-danger btn-sm" style="min-height:28px;padding:3px 9px;font-size:0.74rem;" onclick="App.CommunityAdmin.deleteReview('${r.id}')">ডিলিট</button>
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }).join('') : '<div class="empty-state"><div class="empty-state-text">এখনো কোনো রিভিউ নেই। আপনিই প্রথম রিভিউ দিন!</div></div>'}
    `;
  }

  function renderVotingTabHTML() {
    const votedSet = new Set(loadLS(VOTED_FEATURES_KEY, []));
    const list = [...state.features].sort((a, b) => (Number(b.votes || 0) - Number(a.votes || 0)));

    return `
      <form id="v28-feature-form" class="card" style="padding:12px;">
        <strong style="display:block;font-size:0.9rem;margin-bottom:8px;">নতুন ফিচারের পরামর্শ দিন</strong>
        <div class="form-group" style="margin-bottom:8px;">
          <input type="text" id="v28-ft-title" class="form-control" style="min-height:38px;" placeholder="কী ফিচার চান লিখুন..." required />
        </div>
        <div class="form-group" style="margin-bottom:8px;">
          <input type="text" id="v28-ft-desc" class="form-control" style="min-height:38px;" placeholder="সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)" />
        </div>
        <button type="submit" class="btn btn-primary btn-sm btn-block">+ পরামর্শ যুক্ত করুন</button>
      </form>

      ${list.length ? list.map((f) => {
        const stMeta = FEATURE_STATUSES[f.status] || FEATURE_STATUSES.open;
        const voted = votedSet.has(f.id);
        return `
          <div class="card" style="padding:11px 12px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <strong style="font-size:0.92rem;">${U().escapeHtml(f.title)}</strong>
                  <span class="badge ${stMeta.cls}" style="font-size:0.68rem;">${stMeta.label}</span>
                </div>
                ${f.description ? `<div class="setting-sub" style="margin-top:3px;">${U().escapeHtml(f.description)}</div>` : ''}
                <div class="setting-sub" style="margin-top:4px;">${U().escapeHtml(f.authorName || 'ব্যবহারকারী')}</div>
              </div>
              <button type="button" class="btn ${voted ? 'btn-primary' : 'btn-secondary'} btn-sm" style="flex-direction:column;min-height:46px;min-width:52px;padding:4px 8px;gap:1px;" onclick="App.CommunityAdmin.toggleFeatureVote('${f.id}')">
                <span>👍</span>
                <strong>${f.votes || 0}</strong>
              </button>
            </div>
            ${isAdmin() ? `
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;padding-top:7px;border-top:1px solid var(--border);">
                <button type="button" class="btn btn-secondary btn-sm" style="min-height:26px;padding:2px 8px;font-size:0.72rem;" onclick="App.CommunityAdmin.setFeatureStatus('${f.id}','planned')">পরিকল্পিত</button>
                <button type="button" class="btn btn-secondary btn-sm" style="min-height:26px;padding:2px 8px;font-size:0.72rem;" onclick="App.CommunityAdmin.setFeatureStatus('${f.id}','in_progress')">কাজ চলছে</button>
                <button type="button" class="btn btn-primary btn-sm" style="min-height:26px;padding:2px 8px;font-size:0.72rem;" onclick="App.CommunityAdmin.setFeatureStatus('${f.id}','done')">যুক্ত ✅</button>
                <button type="button" class="btn btn-danger btn-sm" style="min-height:26px;padding:2px 8px;font-size:0.72rem;" onclick="App.CommunityAdmin.deleteFeature('${f.id}')">ডিলিট</button>
              </div>
            ` : ''}
          </div>
        `;
      }).join('') : '<div class="empty-state"><div class="empty-state-text">এখনো কোনো ফিচার পরামর্শ নেই।</div></div>'}
    `;
  }

  /* #4. প্লে-স্টোর মানের ক্লিন সাপোর্ট হাব */
  function renderSupportTabHTML() {
    return `
      <div class="card" style="padding:12px;">
        <strong style="display:block;font-size:0.94rem;margin-bottom:8px;">সরাসরি যোগাযোগ ও সহায়তা</strong>
        <div class="form-group">
          <label class="form-label">বিষয় নির্বাচন করুন</label>
          <select id="v28-sup-type" class="form-control">
            <option value="সমস্যা রিপোর্ট">কোনো সমস্যা বা বাগ রিপোর্ট</option>
            <option value="নতুন পরামর্শ">নতুন ফিচারের পরামর্শ</option>
            <option value="সাধারণ জিজ্ঞাসা">সাধারণ জিজ্ঞাসা</option>
          </select>
        </div>
        <div class="form-group" style="margin-bottom:12px;">
          <label class="form-label">আপনার বার্তা</label>
          <textarea id="v28-sup-msg" class="form-control" style="min-height:95px;" placeholder="আপনার কথা বা সমস্যাটি বিস্তারিত লিখুন..."></textarea>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;">
          <button type="button" class="btn btn-primary btn-sm" style="background:#16a34a;" onclick="App.CommunityAdmin.sendSupport('wa')">WhatsApp</button>
          <button type="button" class="btn btn-primary btn-sm" style="background:#0088cc;" onclick="App.CommunityAdmin.sendSupport('tg')">Telegram</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="App.CommunityAdmin.sendSupport('mail')">Email</button>
        </div>
      </div>

      <div class="card" style="padding:12px;">
        <strong style="display:block;font-size:0.92rem;margin-bottom:8px;">সাধারণ প্রশ্ন ও উত্তর</strong>
        <details style="padding:6px 0;border-bottom:1px solid var(--border);font-size:0.84rem;">
          <summary style="font-weight:700;cursor:pointer;">আমার হিসাব কি অনলাইনে সংরক্ষিত হয়?</summary>
          <p class="setting-sub" style="margin-top:4px;">না। আপনার সব আয়-ব্যয়, টিউশন, মেস ও নোট সম্পূর্ণ অফলাইনে শুধুমাত্র আপনার ফোনেই সংরক্ষিত থাকে।</p>
        </details>
        <details style="padding:6px 0;border-bottom:1px solid var(--border);font-size:0.84rem;">
          <summary style="font-weight:700;cursor:pointer;">ফোন বদলালে পুরোনো হিসাব কীভাবে নেব?</summary>
          <p class="setting-sub" style="margin-top:4px;">সেটিংস → ডেটা ব্যাকআপ ও রিস্টোর থেকে JSON ব্যাকআপ ফাইল সেভ করে নতুন ফোনে রিস্টোর করলেই সব হিসাব ফিরে আসবে।</p>
        </details>
        <details style="padding:6px 0;border-bottom:1px solid var(--border);font-size:0.84rem;">
          <summary style="font-weight:700;cursor:pointer;">অ্যাপের পিন ভুলে গেলে কী করব?</summary>
          <p class="setting-sub" style="margin-top:4px;">লক স্ক্রিনের নিচে “পিন ভুলে গেছেন?” বাটনে চেপে আপনার গোপন প্রশ্নের উত্তর দিলেই পিন রিসেট হয়ে যাবে।</p>
        </details>
        <details style="padding:6px 0;font-size:0.84rem;">
          <summary style="font-weight:700;cursor:pointer;">নতুন আপডেট কীভাবে পাব?</summary>
          <p class="setting-sub" style="margin-top:4px;">নতুন আপডেট এলেই হোম স্ক্রিনে বার্তা দেখাবে। সেখান থেকে সরাসরি আপডেট নিতে পারবেন।</p>
        </details>
      </div>
    `;
  }

  function renderHubModal() {
    const devId = getDeviceId();
    const myRev = state.reviews.find((r) => r.id === devId);
    if (myRev && !state._formTouched) {
      state.pickedStars = Number(myRev.rating) || 5;
      state.pickedTags = Array.isArray(myRev.tags) ? [...myRev.tags] : [];
    }

    let body = '';
    if (state.hubTab === 'reviews') body = renderReviewsTabHTML();
    else if (state.hubTab === 'voting') body = renderVotingTabHTML();
    else body = renderSupportTabHTML();

    const html = `
      <div id="v28-hub-secret-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;user-select:none;cursor:pointer;">
        <span class="setting-sub">অর্থলিপি কমিউনিটি ও সহায়তা</span>
        ${isAdmin()
          ? `<button type="button" class="btn btn-primary btn-sm" style="min-height:28px;padding:2px 10px;font-size:0.74rem;" onclick="App.CommunityAdmin.openAdminDashboard()">অ্যাডমিন প্যানেল</button>`
          : ''}
      </div>

      <div class="segment" style="margin-bottom:12px;">
        <button type="button" class="segment-btn ${state.hubTab === 'reviews' ? 'active' : ''}" onclick="App.CommunityAdmin.setHubTab('reviews')">রেটিং ও রিভিউ</button>
        <button type="button" class="segment-btn ${state.hubTab === 'voting' ? 'active' : ''}" onclick="App.CommunityAdmin.setHubTab('voting')">ফিচার ভোট</button>
        <button type="button" class="segment-btn ${state.hubTab === 'support' ? 'active' : ''}" onclick="App.CommunityAdmin.setHubTab('support')">সহায়তা</button>
      </div>

      ${body}
    `;

    U().openModal('রেটিং ও সাপোর্ট হাব', html);

    const secHdr = document.getElementById('v28-hub-secret-header');
    if (secHdr) {
      let taps = 0, tm = null;
      secHdr.onclick = (e) => {
        if (e.target.closest('button')) return;
        taps++;
        clearTimeout(tm);
        tm = setTimeout(() => { taps = 0; }, 1600);
        if (taps >= 5) {
          taps = 0;
          App.CommunityAdmin.openAdminPinPrompt();
        }
      };
    }

    const picker = document.getElementById('v28-star-picker');
    if (picker) {
      picker.onclick = (e) => {
        const btn = e.target.closest('.star-pick-btn');
        if (!btn) return;
        state._formTouched = true;
        state.pickedStars = Number(btn.getAttribute('data-star')) || 5;
        picker.querySelectorAll('.star-pick-btn').forEach((b) => {
          b.classList.toggle('active', Number(b.getAttribute('data-star')) <= state.pickedStars);
        });
      };
    }

    const revForm = document.getElementById('v28-review-form');
    if (revForm) {
      revForm.onsubmit = async (e) => {
        e.preventDefault();
        if (!navigator.onLine) {
          U().toast('রিভিউ দিতে ইন্টারনেট সংযোগ চালু করুন');
          return;
        }
        const name = document.getElementById('v28-rev-name').value.trim() || 'ব্যবহারকারী';
        const comment = document.getElementById('v28-rev-comment').value.trim();
        const existing = state.reviews.find((r) => r.id === devId);
        const payload = {
          name,
          rating: state.pickedStars || 5,
          comment,
          tags: state.pickedTags,
          appVersion: window.APP_VERSION || '2.9',
          helpfulCount: existing ? Number(existing.helpfulCount || 0) : 0,
          devReply: existing ? (existing.devReply || '') : '',
          createdAt: existing ? existing.createdAt : new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        try {
          await fbPut(`reviews/${devId}`, payload);
          localStorage.setItem(RATING_PROMPT_KEY, '1');
          U().toast('আপনার মূল্যবান রিভিউ প্রকাশিত হয়েছে!');
          await loadCommunityData();
          renderHubModal();
        } catch (_) {
          U().toast('রিভিউ পাঠানো যায়নি, একটু পর আবার চেষ্টা করুন।');
        }
      };
    }

    const ftForm = document.getElementById('v28-feature-form');
    if (ftForm) {
      ftForm.onsubmit = async (e) => {
        e.preventDefault();
        if (!navigator.onLine) {
          U().toast('পরামর্শ দিতে ইন্টারনেট সংযোগ চালু করুন');
          return;
        }
        const title = document.getElementById('v28-ft-title').value.trim();
        const description = document.getElementById('v28-ft-desc').value.trim();
        if (!title) return;
        const id = U().uid('ft');
        const payload = {
          title,
          description,
          authorName: (S().settings && S().settings.profileName) || 'ব্যবহারকারী',
          authorId: devId,
          votes: 1,
          status: 'open',
          createdAt: new Date().toISOString()
        };
        try {
          await fbPut(`featureRequests/${id}`, payload);
          const voted = new Set(loadLS(VOTED_FEATURES_KEY, []));
          voted.add(id);
          saveLS(VOTED_FEATURES_KEY, Array.from(voted));
          U().toast('আপনার পরামর্শ যুক্ত হয়েছে!');
          await loadCommunityData();
          renderHubModal();
        } catch (_) {
          U().toast('এই মুহূর্তে পাঠানো যায়নি, একটু পর আবার চেষ্টা করুন।');
        }
      };
    }
  }

  /* =======================================================
     #5. ADMIN DASHBOARD (REAL USER PROFILES)
     ======================================================= */
  async function loadAdminData() {
    const [usersRaw, gNoticeRaw, pNoticeRaw] = await Promise.all([
      fbGet('users').catch(() => null),
      fbGet('notices/global').catch(() => null),
      fbGet('notices/personal').catch(() => null)
    ]);

    state.adminUsers = usersRaw && typeof usersRaw === 'object'
      ? Object.entries(usersRaw)
          .map(([id, info]) => ({ id, ...(info || {}) }))
          .sort((a, b) => String(b.lastActive || '').localeCompare(String(a.lastActive || '')))
      : [];

    state.adminGlobalNotices = gNoticeRaw && typeof gNoticeRaw === 'object'
      ? Object.entries(gNoticeRaw).map(([id, v]) => ({ id, scope: 'global', ...(v || {}) }))
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      : [];

    const personalFlat = [];
    if (pNoticeRaw && typeof pNoticeRaw === 'object') {
      Object.entries(pNoticeRaw).forEach(([uid, userMap]) => {
        if (!userMap || typeof userMap !== 'object') return;
        const userObj = state.adminUsers.find((u) => u.id === uid);
        Object.entries(userMap).forEach(([nid, nVal]) => {
          personalFlat.push({
            id: nid,
            scope: 'personal',
            targetUserId: uid,
            targetUserName: (userObj && userObj.name) || 'ব্যবহারকারী',
            ...(nVal || {})
          });
        });
      });
    }
    state.adminPersonalNotices = personalFlat.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  }

  function renderAdminUsersHTML() {
    const todayISO = U().todayISO();
    const weekAgoMs = Date.now() - 7 * 86400000;
    const total = state.adminUsers.length;
    const activeToday = state.adminUsers.filter((u) => String(u.lastActive || '').startsWith(todayISO)).length;
    const activeWeek = state.adminUsers.filter((u) => u.lastActive && new Date(u.lastActive).getTime() >= weekAgoMs).length;

    const distCount = {};
    state.adminUsers.forEach((u) => {
      const d = String(u.district || '').trim();
      if (d) distCount[d] = (distCount[d] || 0) + 1;
    });
    const topDistEntry = Object.entries(distCount).sort((a, b) => b[1] - a[1])[0];
    const topDist = topDistEntry ? `${topDistEntry[0]} (${topDistEntry[1]})` : '—';

    const q = state.adminSearch.trim().toLowerCase();
    const filtered = state.adminUsers.filter((u) => {
      if (!q) return true;
      return [u.name, u.phone, u.email, u.district, u.profession, u.gender, u.age]
        .some((v) => String(v || '').toLowerCase().includes(q));
    });

    return `
      <div class="v310-mess-hero-card" style="padding:12px;margin-bottom:10px;">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;text-align:center;margin-bottom:8px;">
          <div style="background:rgba(255,255,255,0.16);padding:8px 4px;border-radius:10px;">
            <div style="font-size:0.7rem;opacity:0.9;">মোট ইউজার</div>
            <div style="font-size:1.25rem;font-weight:700;">${total}</div>
          </div>
          <div style="background:rgba(255,255,255,0.16);padding:8px 4px;border-radius:10px;">
            <div style="font-size:0.7rem;opacity:0.9;">আজ সক্রিয়</div>
            <div style="font-size:1.25rem;font-weight:700;">${activeToday}</div>
          </div>
          <div style="background:rgba(255,255,255,0.16);padding:8px 4px;border-radius:10px;">
            <div style="font-size:0.7rem;opacity:0.9;">7 দিনে সক্রিয়</div>
            <div style="font-size:1.25rem;font-weight:700;">${activeWeek}</div>
          </div>
        </div>
        <div style="font-size:0.76rem;text-align:center;background:rgba(0,0,0,0.2);padding:4px 8px;border-radius:8px;">
          📍 শীর্ষ জেলা: <strong>${U().escapeHtml(topDist)}</strong>
        </div>
      </div>

      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <input type="search" id="v28-adm-search" class="form-control" style="min-height:38px;" placeholder="নাম, নম্বর, ইমেইল বা জেলা খুঁজুন..." value="${U().escapeHtml(state.adminSearch)}" />
        <button type="button" class="btn btn-primary btn-sm" style="flex-shrink:0;" onclick="App.CommunityAdmin.refreshAdmin()">রিফ্রেশ</button>
      </div>

      ${filtered.length ? filtered.map((u) => {
        const cleanPhone = String(u.phone || '').replace(/[^\d]/g, '');
        const waPhone = cleanPhone.startsWith('01') ? `88${cleanPhone}` : cleanPhone;
        const lastDate = u.lastActive ? U().formatDateBn(String(u.lastActive).slice(0, 10)) : 'অজানা';
        const metaChips = [
          u.district ? `📍 ${u.district}` : '',
          u.age ? `${u.age} বছর` : '',
          u.gender || '',
          u.profession || '',
          u.blood ? `রক্ত: ${u.blood}` : ''
        ].filter(Boolean);

        return `
          <div class="admin-user-card">
            <div style="display:flex;gap:10px;align-items:flex-start;">
              <div class="admin-user-avatar">
                ${u.avatar ? `<img src="${U().escapeHtml(u.avatar)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()" />` : U().escapeHtml((u.name || 'ব').charAt(0))}
              </div>
              <div style="min-width:0;flex:1;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <div style="font-weight:700;font-size:0.94rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${U().escapeHtml(u.name || 'ব্যবহারকারী')}</div>
                  <span class="badge badge-primary" style="font-size:0.66rem;flex-shrink:0;">v${U().escapeHtml(u.appVersion || '2.6')}</span>
                </div>
                ${u.phone ? `<div class="setting-sub">📞 ${U().escapeHtml(u.phone)}</div>` : ''}
                ${u.email ? `<div class="setting-sub" style="overflow:hidden;text-overflow:ellipsis;">✉️ ${U().escapeHtml(u.email)}</div>` : ''}
                <div class="setting-sub">সর্বশেষ সক্রিয়: ${lastDate}</div>
                ${metaChips.length ? `<div class="tx-tags-inline" style="margin-top:4px;">${metaChips.map((c) => `<span class="tag-pill">${U().escapeHtml(c)}</span>`).join('')}</div>` : ''}
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;margin-top:8px;padding-top:7px;border-top:1px solid var(--border);">
              ${cleanPhone.length >= 10 ? `<a href="tel:${U().escapeHtml(u.phone)}" class="btn btn-secondary btn-sm" style="min-height:28px;padding:2px 9px;font-size:0.74rem;text-decoration:none;">📞 কল</a>` : ''}
              ${cleanPhone.length >= 10 ? `<a href="https://api.whatsapp.com/send?phone=${waPhone}" target="_blank" class="btn btn-secondary btn-sm" style="min-height:28px;padding:2px 9px;font-size:0.74rem;text-decoration:none;color:#16a34a;">💬 WA</a>` : ''}
              <button type="button" class="btn btn-primary btn-sm" style="min-height:28px;padding:2px 10px;font-size:0.74rem;" onclick="App.CommunityAdmin.openNoticeComposer('personal','${u.id}')">📩 নোটিশ পাঠান</button>
            </div>
          </div>
        `;
      }).join('') : '<div class="empty-state"><div class="empty-state-text">কোনো ইউজার পাওয়া যায়নি।</div></div>'}
    `;
  }

  function renderAdminNoticesHTML() {
    const allSent = [...state.adminGlobalNotices, ...state.adminPersonalNotices]
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
        <button type="button" class="btn btn-primary btn-sm" onclick="App.CommunityAdmin.openNoticeComposer('global','')">📢 সবাইকে নোটিশ</button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="App.CommunityAdmin.openNoticeComposer('personal','')">📩 নির্দিষ্ট একজনকে</button>
      </div>

      ${allSent.length ? allSent.map((n) => {
        const meta = NOTICE_TYPES[n.category] || NOTICE_TYPES.info;
        const isPersonal = n.scope === 'personal';
        return `
          <div class="card" style="padding:11px 12px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
              <div>
                <strong style="font-size:0.9rem;">${meta.icon} ${U().escapeHtml(n.title || meta.label)}</strong>
                <div class="setting-sub">
                  ${isPersonal ? `👤 প্রাপক: <strong>${U().escapeHtml(n.targetUserName)}</strong>` : '🌍 সবার জন্য (Global)'}
                  ${n.expiresAt ? ` • মেয়াদ: ${U().formatDateBn(n.expiresAt)}` : ''}
                </div>
              </div>
              ${isPersonal ? `<span class="badge ${n.seen ? 'badge-income' : 'badge-warning'}" style="font-size:0.68rem;">${n.seen ? 'Seen ✓' : 'অদেখা'}</span>` : '<span class="badge badge-primary" style="font-size:0.68rem;">Global</span>'}
            </div>
            <div style="font-size:0.84rem;margin:6px 0;white-space:pre-wrap;">${U().escapeHtml(n.message)}</div>
            <div style="display:flex;justify-content:flex-end;gap:6px;">
              <button type="button" class="btn btn-secondary btn-sm" style="min-height:28px;padding:2px 9px;font-size:0.74rem;" onclick="App.CommunityAdmin.openNoticeComposer('${n.scope}','${n.targetUserId || ''}','${n.id}')">এডিট</button>
              <button type="button" class="btn btn-danger btn-sm" style="min-height:28px;padding:2px 9px;font-size:0.74rem;" onclick="App.CommunityAdmin.deleteAdminNotice('${n.scope}','${n.id}','${n.targetUserId || ''}')">ডিলিট</button>
            </div>
          </div>
        `;
      }).join('') : '<div class="empty-state"><div class="empty-state-text">এখনো কোনো নোটিশ পাঠানো হয়নি।</div></div>'}
    `;
  }

  function renderAdminDashboardModal() {
    const body = state.adminTab === 'users' ? renderAdminUsersHTML() : renderAdminNoticesHTML();
    const html = `
      <div class="segment" style="margin-bottom:12px;">
        <button type="button" class="segment-btn ${state.adminTab === 'users' ? 'active' : ''}" onclick="App.CommunityAdmin.setAdminTab('users')">ইউজার (${state.adminUsers.length})</button>
        <button type="button" class="segment-btn ${state.adminTab === 'notices' ? 'active' : ''}" onclick="App.CommunityAdmin.setAdminTab('notices')">নোটিশ বোর্ড</button>
        <button type="button" class="segment-btn" onclick="App.CommunityAdmin.openHub('reviews')">রিভিউ/ভোট</button>
      </div>
      ${body}
    `;
    U().openModal('অ্যাডমিন কন্ট্রোল প্যানেল', html);

    const searchEl = document.getElementById('v28-adm-search');
    if (searchEl) {
      searchEl.oninput = (e) => {
        state.adminSearch = e.target.value;
        renderAdminDashboardModal();
        const fresh = document.getElementById('v28-adm-search');
        if (fresh) { fresh.focus(); fresh.setSelectionRange(fresh.value.length, fresh.value.length); }
      };
    }
  }

  function injectHubCardInSettings() {
    const more = document.getElementById('view-more');
    if (!more || document.getElementById('v28-support-hub-card')) return;

    const hubCard = document.createElement('div');
    hubCard.id = 'v28-support-hub-card';
    hubCard.className = 'card';
    hubCard.style.cssText = 'cursor:pointer;border-color:var(--primary);background:linear-gradient(135deg,var(--surface) 0%,var(--primary-soft) 100%);padding:12px 14px;';
    hubCard.onclick = () => App.CommunityAdmin.openHub('reviews');
    hubCard.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <div style="display:flex;align-items:center;gap:11px;">
          <div style="width:40px;height:40px;border-radius:12px;background:var(--primary);color:#fff;display:grid;place-items:center;font-size:19px;flex-shrink:0;">⭐</div>
          <div>
            <div style="font-weight:700;font-size:0.95rem;">রেটিং, রিভিউ ও সাপোর্ট</div>
            <div class="setting-sub">রেটিং দিন • ফিচার ভোট • সরাসরি যোগাযোগ</div>
          </div>
        </div>
        <span class="badge badge-primary">খুলুন ›</span>
      </div>
    `;

    const accCard = document.getElementById('v28-settings-account-card');
    if (accCard && accCard.parentNode === more) accCard.insertAdjacentElement('afterend', hubCard);
    else {
      const firstCard = more.querySelector('.card');
      if (firstCard) firstCard.insertAdjacentElement('afterend', hubCard);
      else more.prepend(hubCard);
    }
  }

  /* =======================================================
     PUBLIC API: App.CommunityAdmin
     ======================================================= */
  App.CommunityAdmin = {
    async openHub(tab = 'reviews') {
      state.hubTab = tab;
      state._formTouched = false;
      U().openModal('রেটিং ও সাপোর্ট হাব', '<div class="empty-state"><div class="empty-state-text">লোড হচ্ছে...</div></div>');
      await loadCommunityData();
      renderHubModal();
    },

    setHubTab(tab) { state.hubTab = tab; renderHubModal(); },
    setReviewFilter(f) { state.reviewFilter = f; renderHubModal(); },

    toggleReviewTag(tag) {
      state._formTouched = true;
      state.pickedTags = state.pickedTags.includes(tag)
        ? state.pickedTags.filter((t) => t !== tag)
        : [...state.pickedTags, tag];
      renderHubModal();
    },

    async toggleHelpful(reviewId) {
      if (!navigator.onLine) { U().toast('ইন্টারনেট সংযোগ চালু করুন'); return; }
      const rev = state.reviews.find((r) => r.id === reviewId);
      if (!rev) return;
      const set = new Set(loadLS(HELPFUL_KEY, []));
      let nextCount = Number(rev.helpfulCount || 0);
      if (set.has(reviewId)) { set.delete(reviewId); nextCount = Math.max(0, nextCount - 1); }
      else { set.add(reviewId); nextCount += 1; }
      saveLS(HELPFUL_KEY, Array.from(set));
      rev.helpfulCount = nextCount;
      renderHubModal();
      fbPatch(`reviews/${reviewId}`, { helpfulCount: nextCount }).catch(() => {});
    },

    async toggleFeatureVote(featureId) {
      if (!navigator.onLine) { U().toast('ইন্টারনেট সংযোগ চালু করুন'); return; }
      const ft = state.features.find((f) => f.id === featureId);
      if (!ft) return;
      const set = new Set(loadLS(VOTED_FEATURES_KEY, []));
      let nextVotes = Number(ft.votes || 0);
      if (set.has(featureId)) { set.delete(featureId); nextVotes = Math.max(0, nextVotes - 1); }
      else { set.add(featureId); nextVotes += 1; }
      saveLS(VOTED_FEATURES_KEY, Array.from(set));
      ft.votes = nextVotes;
      renderHubModal();
      fbPatch(`featureRequests/${featureId}`, { votes: nextVotes }).catch(() => {});
    },

    sendSupport(channel) {
      const type = (document.getElementById('v28-sup-type') || {}).value || 'সহায়তা';
      const msg = ((document.getElementById('v28-sup-msg') || {}).value || '').trim();
      if (!msg) { U().toast('অনুগ্রহ করে আপনার বার্তাটি লিখুন'); return; }

      const fullText = `অর্থলিপি (${type})\n\n${msg}`;
      if (channel === 'wa') {
        window.open(`https://wa.me/${SUPPORT.whatsapp}?text=${encodeURIComponent(fullText)}`, '_blank');
      } else if (channel === 'tg') {
        window.open(`${SUPPORT.telegram}?text=${encodeURIComponent(fullText)}`, '_blank');
      } else {
        const subject = encodeURIComponent(`Ortho Lipi — ${type}`);
        window.location.href = `mailto:${SUPPORT.email}?subject=${subject}&body=${encodeURIComponent(fullText)}`;
      }
    },

    dismissNotice(scope, id) {
      const list = loadLS(DISMISSED_NOTICES_KEY, []);
      const key = `${scope}_${id}`;
      if (!list.includes(key)) { list.push(key); saveLS(DISMISSED_NOTICES_KEY, list.slice(-60)); }
      if (scope === 'personal' && navigator.onLine) {
        fbPatch(`notices/personal/${getDeviceId()}/${id}`, { seen: true, seenAt: new Date().toISOString() }).catch(() => {});
      }
      renderHomeNotices();
    },

    dismissRatingPrompt() {
      localStorage.setItem(RATING_PROMPT_KEY, '1');
      const el = document.getElementById('v28-rating-prompt');
      if (el) el.remove();
    },

    openAdminPinPrompt() {
      if (isAdmin()) { this.openAdminDashboard(); return; }
      const html = `
        <form id="v28-admin-pin-form">
          <div class="form-group">
            <label class="form-label">অ্যাডমিন পিন দিন</label>
            <input type="password" inputmode="numeric" maxlength="6" id="v28-admin-pin-input" class="form-control" placeholder="গোপন পিন লিখুন..." required autofocus />
          </div>
          <button type="submit" class="btn btn-primary btn-block">প্রবেশ করুন</button>
        </form>
      `;
      U().openModal('অ্যাডমিন ভেরিফিকেশন', html);
      document.getElementById('v28-admin-pin-form').onsubmit = (e) => {
        e.preventDefault();
        const pin = U().normalizeDigits(document.getElementById('v28-admin-pin-input').value.trim());
        if (!ADMIN_PIN || pin !== ADMIN_PIN) { U().toast('পিন সঠিক হয়নি'); return; }
        state.adminUnlocked = true;
        U().toast('অ্যাডমিন মোড চালু হয়েছে');
        this.openAdminDashboard();
      };
    },

    async openAdminDashboard() {
      if (!isAdmin()) { this.openAdminPinPrompt(); return; }
      if (!navigator.onLine) { U().toast('ইন্টারনেট সংযোগ চালু করুন'); return; }
      U().openModal('অ্যাডমিন কন্ট্রোল প্যানেল', '<div class="empty-state"><div class="empty-state-text">ডেটা লোড হচ্ছে...</div></div>');
      await loadAdminData();
      renderAdminDashboardModal();
    },

    setAdminTab(tab) { state.adminTab = tab; renderAdminDashboardModal(); },

    async refreshAdmin() {
      await this.openAdminDashboard();
      U().toast('তথ্য আপডেট হয়েছে');
    },

    openReplyReviewModal(reviewId) {
      const rev = state.reviews.find((r) => r.id === reviewId);
      if (!rev) return;
      const html = `
        <form id="v28-reply-form">
          <div class="card" style="background:var(--surface-2);padding:10px;margin-bottom:10px;font-size:0.84rem;">
            <strong>${U().escapeHtml(rev.name || 'ব্যবহারকারী')}</strong> (${rev.rating}★)
            <div style="margin-top:4px;">${U().escapeHtml(rev.comment || 'কোনো মন্তব্য নেই')}</div>
          </div>
          <div class="form-group">
            <label class="form-label">ডেভেলপার রিপ্লাই</label>
            <textarea id="v28-reply-text" class="form-control" style="min-height:95px;" placeholder="আপনার উত্তর লিখুন..." required>${U().escapeHtml(rev.devReply || '')}</textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-block">রিপ্লাই প্রকাশ করুন</button>
        </form>
      `;
      U().openModal('রিভিউয়ে রিপ্লাই দিন', html);
      document.getElementById('v28-reply-form').onsubmit = async (e) => {
        e.preventDefault();
        const reply = document.getElementById('v28-reply-text').value.trim();
        try {
          await fbPatch(`reviews/${reviewId}`, { devReply: reply, devReplyAt: new Date().toISOString() });
          U().toast('রিপ্লাই প্রকাশিত হয়েছে');
          await loadCommunityData();
          renderHubModal();
        } catch (_) { U().toast('রিপ্লাই পাঠানো যায়নি'); }
      };
    },

    async deleteReview(reviewId) {
      if (!(await U().confirm('রিভিউ মুছবেন?', 'এই রিভিউটি মুছে যাবে।'))) return;
      try {
        await fbDelete(`reviews/${reviewId}`);
        U().toast('রিভিউ মুছে ফেলা হয়েছে');
        await loadCommunityData();
        renderHubModal();
      } catch (_) { U().toast('মুছে ফেলা যায়নি'); }
    },

    async setFeatureStatus(featureId, status) {
      try {
        await fbPatch(`featureRequests/${featureId}`, { status });
        U().toast('স্ট্যাটাস আপডেট হয়েছে');
        await loadCommunityData();
        renderHubModal();
      } catch (_) { U().toast('আপডেট করা যায়নি'); }
    },

    async deleteFeature(featureId) {
      if (!(await U().confirm('পরামর্শ মুছবেন?', 'এই পরামর্শটি তালিকা থেকে মুছে যাবে।'))) return;
      try {
        await fbDelete(`featureRequests/${featureId}`);
        U().toast('পরামর্শ মুছে ফেলা হয়েছে');
        await loadCommunityData();
        renderHubModal();
      } catch (_) { U().toast('মুছে ফেলা যায়নি'); }
    },

    openNoticeComposer(scope = 'global', targetUserId = '', editNoticeId = '') {
      const isPersonal = scope === 'personal';
      const existing = editNoticeId
        ? (isPersonal
            ? state.adminPersonalNotices.find((n) => n.id === editNoticeId && n.targetUserId === targetUserId)
            : state.adminGlobalNotices.find((n) => n.id === editNoticeId))
        : null;

      const userSelectHtml = isPersonal ? `
        <div class="form-group">
          <label class="form-label">প্রাপক ইউজার নির্বাচন করুন *</label>
          <select id="v28-nt-user" class="form-control" required>
            <option value="">ইউজার বেছে নিন...</option>
            ${state.adminUsers.map((u) => `
              <option value="${u.id}" ${targetUserId === u.id ? 'selected' : ''}>
                ${U().escapeHtml(u.name || 'ব্যবহারকারী')} ${u.district ? `(${U().escapeHtml(u.district)})` : ''} ${u.phone ? `— ${U().escapeHtml(u.phone)}` : ''}
              </option>
            `).join('')}
          </select>
        </div>
      ` : '';

      const html = `
        <form id="v28-notice-compose-form">
          ${userSelectHtml}
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">ধরন</label>
              <select id="v28-nt-cat" class="form-control">
                ${Object.entries(NOTICE_TYPES).map(([k, v]) => `<option value="${k}" ${(existing && existing.category === k) ? 'selected' : ''}>${v.label}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">মেয়াদ</label>
              <input type="date" id="v28-nt-exp" class="form-control" value="${U().escapeHtml((existing && existing.expiresAt) || '')}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">শিরোনাম *</label>
            <input type="text" id="v28-nt-title" class="form-control" placeholder="যেমন: নতুন আপডেট এসেছে!" required value="${U().escapeHtml((existing && existing.title) || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label">বিস্তারিত বার্তা *</label>
            <textarea id="v28-nt-msg" class="form-control" style="min-height:95px;" placeholder="নোটিশটি লিখুন..." required>${U().escapeHtml((existing && existing.message) || '')}</textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">বাটন লেখা (ঐচ্ছিক)</label>
              <input type="text" id="v28-nt-act-lbl" class="form-control" placeholder="যেমন: আপডেট নিন" value="${U().escapeHtml((existing && existing.actionLabel) || '')}" />
            </div>
            <div class="form-group">
              <label class="form-label">বাটন লিংক (ঐচ্ছিক)</label>
              <input type="url" id="v28-nt-act-url" class="form-control" placeholder="https://..." value="${U().escapeHtml((existing && existing.actionUrl) || '')}" />
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">${existing ? 'নোটিশ আপডেট করুন' : (isPersonal ? 'ব্যক্তিগত নোটিশ পাঠান' : 'সবাইকে নোটিশ পাঠান')}</button>
        </form>
      `;
      U().openModal(isPersonal ? 'ব্যক্তিগত নোটিশ' : 'সবার জন্য নোটিশ', html);

      document.getElementById('v28-notice-compose-form').onsubmit = async (e) => {
        e.preventDefault();
        const uid = isPersonal ? document.getElementById('v28-nt-user').value : '';
        if (isPersonal && !uid) { U().toast('প্রাপক ইউজার নির্বাচন করুন'); return; }
        const nid = existing ? existing.id : U().uid('nt');
        const payload = {
          title: document.getElementById('v28-nt-title').value.trim(),
          message: document.getElementById('v28-nt-msg').value.trim(),
          category: document.getElementById('v28-nt-cat').value,
          expiresAt: document.getElementById('v28-nt-exp').value,
          actionLabel: document.getElementById('v28-nt-act-lbl').value.trim(),
          actionUrl: document.getElementById('v28-nt-act-url').value.trim(),
          seen: existing ? Boolean(existing.seen) : false,
          createdAt: existing ? existing.createdAt : new Date().toISOString()
        };
        const path = isPersonal ? `notices/personal/${uid}/${nid}` : `notices/global/${nid}`;
        try {
          await fbPut(path, payload);
          U().toast(isPersonal ? 'ব্যক্তিগত নোটিশ পাঠানো হয়েছে!' : 'নোটিশ প্রকাশিত হয়েছে!');
          state.adminTab = 'notices';
          await loadAdminData();
          renderAdminDashboardModal();
          fetchActiveNotices();
        } catch (_) { U().toast('নোটিশ পাঠানো যায়নি, একটু পর চেষ্টা করুন।'); }
      };
    },

    async deleteAdminNotice(scope, id, targetUserId = '') {
      if (!(await U().confirm('নোটিশ মুছবেন?', 'এই নোটিশটি সবার স্ক্রিন থেকে সরে যাবে।'))) return;
      const path = scope === 'personal' ? `notices/personal/${targetUserId}/${id}` : `notices/global/${id}`;
      try {
        await fbDelete(path);
        U().toast('নোটিশ মুছে ফেলা হয়েছে');
        await loadAdminData();
        renderAdminDashboardModal();
        fetchActiveNotices();
      } catch (_) { U().toast('মুছে ফেলা যায়নি'); }
    }
  };

  /* =======================================================
     HOOKS (INCLUDING 5-TAP DEVELOPER PROFILE OVERRIDE)
     ======================================================= */
  document.addEventListener('DOMContentLoaded', () => {
    if (App.UI && typeof App.UI.renderHome === 'function') {
      const origHome = App.UI.renderHome.bind(App.UI);
      App.UI.renderHome = function () {
        origHome();
        renderHomeNotices();
      };
    }

    if (App.Tools && typeof App.Tools.renderMore === 'function') {
      const origMore = App.Tools.renderMore.bind(App.Tools);
      App.Tools.renderMore = function () {
        origMore();
        injectHubCardInSettings();
      };
    }

    /* ডেভেলপার পরিচিতি ব্যানারে ৫ বার ট্যাপ করলেই সরাসরি নতুন অ্যাডমিন ড্যাশবোর্ড */
    if (App.Finish && typeof App.Finish.openDeveloperModal === 'function') {
      const origDevModal = App.Finish.openDeveloperModal.bind(App.Finish);
      App.Finish.openDeveloperModal = function () {
        origDevModal();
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
              App.CommunityAdmin.openAdminPinPrompt();
            }
          };
        }
      };
      App.Finish.openSecretUserMonitor = () => App.CommunityAdmin.openAdminPinPrompt();
    }

    setTimeout(() => fetchActiveNotices(), 1800);
  });
})();