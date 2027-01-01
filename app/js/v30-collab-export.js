/* =========================================================
   Ortho Lipi v3.0 — Phase 4: Collaboration, Exports & Security
   • Live Mess Room & Group Tour Sync (Firebase RTDB 6-Char Code)
   • 1-Tap WhatsApp Due Reminder Hub (Debts + Tuition + Mess)
   • Bank-Style Official A4 PDF Statement & Multi-Sheet Excel (.xls / .csv)
   • Decoy PIN Mode (Plausible Dummy Vault) + Wrong-PIN Lockout Guard
   • Offline Phone-to-Phone Transfer (Pure-JS QR Matrix + .olpak File)
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;

  const FIREBASE_DB_URL = 'https://hisabpro-ee4ec-default-rtdb.asia-southeast1.firebasedatabase.app';
  const LOCKOUT_KEY = 'ortholipi_v30_pin_lockout';
  const MY_ROOMS_KEY = 'ortholipi_v30_shared_rooms';
  const PAY_NUM_KEY = 'ortholipi_v30_pay_number';

  function isEn() {
    return Boolean(S() && S().settings && S().settings.appLang === 'en');
  }
  function L(bn, en) {
    return isEn() ? en : bn;
  }

  const I = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    table: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/>',
    qr: '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    refresh: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
    printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>'
  };

  function svg(name) {
    return `<svg class="v30-ce-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name] || I.fileText}</svg>`;
  }

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function normalizeBdPhone(phone) {
    const digits = String(phone || '').replace(/[^\d]/g, '');
    if (!digits) return '';
    if (digits.startsWith('01') && digits.length === 11) return '88' + digits;
    if (digits.startsWith('8801') && digits.length === 13) return digits;
    return digits;
  }

  async function withExplicitNet(fn) {
    const prev = window.__olAllowNetworkOnce;
    window.__olAllowNetworkOnce = true;
    try {
      return await fn();
    } finally {
      window.__olAllowNetworkOnce = prev;
    }
  }

  function copyTextQuick(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).then(() => true).catch(() => false);
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return Promise.resolve(ok);
    } catch (_) {
      return Promise.resolve(false);
    }
  }

  function genRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i += 1) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function getSavedRooms() {
    try {
      const arr = JSON.parse(localStorage.getItem(MY_ROOMS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveRoomBookmark(entry) {
    const list = getSavedRooms().filter((r) => r.code !== entry.code);
    list.unshift(entry);
    localStorage.setItem(MY_ROOMS_KEY, JSON.stringify(list.slice(0, 12)));
  }

  /* =========================================================
     1. LIVE MESS ROOM & GROUP TOUR SYNC (Firebase RTDB)
     ========================================================= */
  async function publishMessRoom(editPin = '') {
    if (!navigator.onLine) throw new Error('OFFLINE');
    if (!App.Mess || typeof App.Mess.load !== 'function') throw new Error('NO_MESS');
    await App.Mess.load();
    const ms = App.Mess._getState();
    const ym = ms.monthKey || U().currentMonthKey();
    const calc = App.Mess.calculateMonth(ym);

    const code = genRoomCode();
    const payload = {
      type: 'mess',
      code,
      title: (ms.config && ms.config.messName) || 'আমার মেস',
      manager: (ms.config && ms.config.managerName) || (S().settings && S().settings.profileName) || 'Manager',
      paymentNumber: (ms.config && ms.config.paymentNumber) || localStorage.getItem(PAY_NUM_KEY) || '',
      editPin: String(editPin || '').trim(),
      monthKey: ym,
      updatedAt: Date.now(),
      summary: {
        mealRate: calc.mealRate || 0,
        totalMealBazar: calc.totalMealBazar || 0,
        totalDeposits: calc.totalDeposits || 0,
        totalBilledMeals: calc.totalBilledMeals || 0,
        members: (calc.memberStats || []).map((st) => ({
          id: st.member.id,
          name: st.member.name,
          phone: st.member.phone || '',
          meals: st.meals || 0,
          deposit: st.deposit || 0,
          totalCost: st.totalCost || 0,
          balance: st.balance || 0
        }))
      },
      snapshot: {
        members: ms.members || [],
        meals: (ms.meals || []).filter((x) => x.monthKey === ym),
        deposits: (ms.deposits || []).filter((x) => x.monthKey === ym),
        bazar: (ms.bazar || []).filter((x) => x.monthKey === ym).map((b) => ({ ...b, receiptImage: '' })),
        fixedBills: (ms.fixedBills || []).filter((x) => x.monthKey === ym),
        config: ms.config || {}
      }
    };

    const res = await withExplicitNet(() =>
      fetch(`${FIREBASE_DB_URL}/sharedRooms/${encodeURIComponent(code)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    );
    if (res.status === 401 || res.status === 403) throw new Error('RULES_NEEDED');
    if (!res.ok) throw new Error('PUSH_FAILED');

    saveRoomBookmark({ code, type: 'mess', title: payload.title, isHost: true, updatedAt: payload.updatedAt });
    return payload;
  }

  async function publishTourRoom(tourId, editPin = '') {
    if (!navigator.onLine) throw new Error('OFFLINE');
    const tours = (S().settings && Array.isArray(S().settings.v29Tours)) ? S().settings.v29Tours : [];
    const tour = tours.find((t) => t.id === tourId);
    if (!tour) throw new Error('NO_TOUR');

    const code = tour.liveCode || genRoomCode();
    const payload = {
      type: 'tour',
      code,
      title: tour.name || 'Group Tour',
      manager: (S().settings && S().settings.profileName) || 'Host',
      editPin: String(editPin || '').trim(),
      updatedAt: Date.now(),
      tour: {
        id: tour.id,
        name: tour.name,
        startDate: tour.startDate || U().todayISO(),
        members: tour.members || [],
        expenses: tour.expenses || []
      }
    };

    const res = await withExplicitNet(() =>
      fetch(`${FIREBASE_DB_URL}/sharedRooms/${encodeURIComponent(code)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    );
    if (res.status === 401 || res.status === 403) throw new Error('RULES_NEEDED');
    if (!res.ok) throw new Error('PUSH_FAILED');

    tour.liveCode = code;
    await S().saveSetting('v29Tours', tours);
    saveRoomBookmark({ code, type: 'tour', title: payload.title, isHost: true, updatedAt: payload.updatedAt });
    return payload;
  }

  async function fetchSharedRoom(code) {
    if (!navigator.onLine) throw new Error('OFFLINE');
    const clean = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length < 4) throw new Error('INVALID_CODE');
    const res = await withExplicitNet(() =>
      fetch(`${FIREBASE_DB_URL}/sharedRooms/${encodeURIComponent(clean)}.json`, { cache: 'no-store' })
    );
    if (res.status === 401 || res.status === 403) throw new Error('RULES_NEEDED');
    if (!res.ok) throw new Error('FETCH_FAILED');
    const data = await res.json();
    if (!data || !data.type) throw new Error('NOT_FOUND');
    saveRoomBookmark({ code: clean, type: data.type, title: data.title || clean, isHost: false, updatedAt: data.updatedAt || Date.now() });
    return data;
  }

  async function addExpenseToLiveTour(room, title, amount, paidById, pinGiven) {
    if (room.editPin && String(pinGiven || '').trim() !== String(room.editPin)) {
      throw new Error('BAD_PIN');
    }
    const nextRoom = JSON.parse(JSON.stringify(room));
    nextRoom.tour = nextRoom.tour || { members: [], expenses: [] };
    nextRoom.tour.expenses = nextRoom.tour.expenses || [];
    nextRoom.tour.expenses.unshift({
      id: U().uid('tex'),
      title,
      amount: round2(amount),
      paidBy: paidById,
      date: U().todayISO(),
      splitAmong: (nextRoom.tour.members || []).map((m) => m.id)
    });
    nextRoom.updatedAt = Date.now();

    const res = await withExplicitNet(() =>
      fetch(`${FIREBASE_DB_URL}/sharedRooms/${encodeURIComponent(room.code)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextRoom)
      })
    );
    if (!res.ok) throw new Error('PUSH_FAILED');
    return nextRoom;
  }

  async function importLiveTourLocally(room) {
    if (!room || !room.tour) return;
    const tours = (S().settings && Array.isArray(S().settings.v29Tours)) ? [...S().settings.v29Tours] : [];
    const incoming = { ...room.tour, liveCode: room.code };
    const idx = tours.findIndex((t) => t.id === incoming.id || t.liveCode === room.code);
    if (idx >= 0) tours[idx] = incoming;
    else tours.unshift(incoming);
    await S().saveSetting('v29Tours', tours);
    U().toast(L('ট্যুর ডেটা ফোনে সেভ হয়েছে', 'Tour synced to your device'));
  }

  async function importLiveMessLocally(room) {
    if (!room || !room.snapshot) return;
    const snap = room.snapshot;
    const messId = `mess_live_${room.code}`;
    const listRow = await DB().get('settings', 'messList').catch(() => null);
    const messList = (listRow && Array.isArray(listRow.value)) ? [...listRow.value] : [{ id: 'mess_default', name: 'আমার মেস' }];
    if (!messList.some((m) => m.id === messId)) {
      messList.push({ id: messId, name: `${room.title || room.code} (Live)` });
      await DB().put('settings', { key: 'messList', value: messList });
    }
    await DB().put('settings', { key: 'activeMessId', value: messId });
    await DB().put('settings', { key: `${messId}::messConfig`, value: snap.config || { messName: room.title || room.code } });

    const putTagged = async (store, arr) => {
      for (const item of (arr || [])) {
        await DB().put(store, { ...item, id: `${messId}_${item.id}`, messId });
      }
    };
    await putTagged('messMembers', snap.members);
    await putTagged('messMeals', snap.meals);
    await putTagged('messDeposits', snap.deposits);
    await putTagged('messBazar', snap.bazar);
    await putTagged('messFixedBills', snap.fixedBills);

    if (App.Mess && typeof App.Mess.load === 'function') await App.Mess.load();
    U().toast(L('মেস ডেটা ফোনে ইম্পোর্ট হয়েছে', 'Mess room imported locally'));
  }

  function roomErrorMsg(code) {
    if (code === 'OFFLINE') return L('ইন্টারনেট চালু করুন', 'Internet connection required');
    if (code === 'RULES_NEEDED') return L('Firebase Rules-এ sharedRooms আপডেট করুন', 'Publish updated Firebase Rules for sharedRooms');
    if (code === 'NOT_FOUND' || code === 'INVALID_CODE') return L('এই কোডে কোনো রুম পাওয়া যায়নি', 'No live room found with this code');
    if (code === 'BAD_PIN') return L('এডিটর পিন সঠিক নয়', 'Incorrect Editor PIN');
    return L('সিঙ্ক করা যায়নি—আবার চেষ্টা করুন', 'Sync failed — please try again');
  }

  function openLiveRoomViewer(room) {
    const isMess = room.type === 'mess';
    let body = '';

    if (isMess) {
      const sum = room.summary || {};
      const members = Array.isArray(sum.members) ? sum.members : [];
      body = `
        <div class="v30-ce-hero">
          <div class="v30-ce-row">
            <div>
              <div style="font-weight:800;font-size:1rem;">${U().escapeHtml(room.title)}</div>
              <div class="setting-sub">${U().formatMonthBn(room.monthKey || U().currentMonthKey())} · ${L('ম্যানেজার:', 'Manager:')} ${U().escapeHtml(room.manager || '')}</div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="v30-lr-refresh">${svg('refresh')}</button>
          </div>
          <div class="v30-ce-code-box">
            <div>
              <div class="setting-sub">${L('রুম কোড', 'Room Code')}</div>
              <div class="v30-ce-code">${U().escapeHtml(room.code)}</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn-secondary btn-sm" id="v30-lr-copy">${svg('copy')}</button>
              <button type="button" class="btn btn-primary btn-sm" id="v30-lr-share">${svg('share')}</button>
            </div>
          </div>
          <div class="v30-sf-grid-3">
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('মিল রেট', 'Meal Rate')}</div>
              <div class="v30-sf-kpi-val is-pri">${U().formatMoneyVisible(sum.mealRate || 0)}</div>
            </div>
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('মোট বাজার', 'Bazar')}</div>
              <div class="v30-sf-kpi-val is-exp">${U().formatMoneyVisible(sum.totalMealBazar || 0)}</div>
            </div>
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('মোট জমা', 'Deposits')}</div>
              <div class="v30-sf-kpi-val is-inc">${U().formatMoneyVisible(sum.totalDeposits || 0)}</div>
            </div>
          </div>
        </div>

        <div class="v30-ce-card">
          <strong style="font-size:0.86rem;display:block;margin-bottom:6px;">${L('সদস্যদের লাইভ হিসাব', 'Live Member Balances')} (${U().toDigits(members.length)})</strong>
          ${members.length ? members.map((m) => `
            <div class="setting-row" style="padding:8px 0;">
              <div>
                <div style="font-weight:700;font-size:0.88rem;">${U().escapeHtml(m.name)}</div>
                <div class="setting-sub">${L('মিল:', 'Meals:')} ${U().toDigits(m.meals)} · ${L('জমা:', 'Dep:')} ${U().formatMoneyVisible(m.deposit)}</div>
              </div>
              <div style="text-align:right;font-weight:800;color:${m.balance < 0 ? 'var(--expense)' : 'var(--income)'};font-variant-numeric:tabular-nums;">
                ${m.balance < 0 ? `${L('বাকি', 'Due')} ${U().formatMoneyVisible(Math.abs(m.balance))}` : `+${U().formatMoneyVisible(m.balance)}`}
              </div>
            </div>
          `).join('') : `<div class="setting-sub">${L('কোনো সদস্য নেই', 'No members yet')}</div>`}
        </div>

        <button type="button" class="btn btn-primary btn-block" id="v30-lr-import">${svg('download')} <span>${L('এই ফোনের মেস ম্যানেজারে ইম্পোর্ট করুন', 'Import into My Mess Manager')}</span></button>
      `;
    } else {
      const tour = room.tour || {};
      const members = Array.isArray(tour.members) ? tour.members : [];
      const expenses = Array.isArray(tour.expenses) ? tour.expenses : [];
      const total = round2(expenses.reduce((s, e) => s + U().safeNum(e.amount), 0));
      const perHead = members.length ? round2(total / members.length) : 0;

      body = `
        <div class="v30-ce-hero">
          <div class="v30-ce-row">
            <div>
              <div style="font-weight:800;font-size:1rem;">${U().escapeHtml(room.title)}</div>
              <div class="setting-sub">${L('লাইভ গ্রুপ ট্যুর রুম', 'Live Group Tour Room')} · ${U().toDigits(members.length)} ${L('জন', 'members')}</div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="v30-lr-refresh">${svg('refresh')}</button>
          </div>
          <div class="v30-ce-code-box">
            <div>
              <div class="setting-sub">${L('ট্যুর কোড', 'Tour Code')}</div>
              <div class="v30-ce-code">${U().escapeHtml(room.code)}</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn-secondary btn-sm" id="v30-lr-copy">${svg('copy')}</button>
              <button type="button" class="btn btn-primary btn-sm" id="v30-lr-share">${svg('share')}</button>
            </div>
          </div>
          <div class="v30-sf-grid-2">
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('মোট খরচ', 'Total Spend')}</div>
              <div class="v30-sf-kpi-val is-exp">${U().formatMoneyVisible(total)}</div>
            </div>
            <div class="v30-sf-kpi">
              <div class="v30-sf-kpi-lbl">${L('জনপ্রতি গড়', 'Per Person')}</div>
              <div class="v30-sf-kpi-val is-pri">${U().formatMoneyVisible(perHead)}</div>
            </div>
          </div>
        </div>

        ${members.length ? `
          <form id="v30-lt-add-form" class="v30-ce-card">
            <strong style="font-size:0.85rem;display:block;margin-bottom:8px;">${L('লাইভ খরচ যোগ করুন', 'Add Live Expense')}</strong>
            <div class="form-row">
              <div class="form-group">
                <input type="text" id="v30-lt-title" class="form-control" placeholder="${L('খরচের বিবরণ', 'Description')}" required />
              </div>
              <div class="form-group">
                <input type="number" step="any" min="1" id="v30-lt-amt" class="form-control" placeholder="৳" required />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <select id="v30-lt-payer" class="form-control">
                  ${members.map((m) => `<option value="${m.id}">${U().escapeHtml(m.name)}</option>`).join('')}
                </select>
              </div>
              ${room.editPin ? `
                <div class="form-group">
                  <input type="password" id="v30-lt-pin" class="form-control" maxlength="6" placeholder="${L('এডিটর পিন', 'Editor PIN')}" required />
                </div>
              ` : ''}
            </div>
            <button type="submit" id="v30-lt-sub" class="btn btn-primary btn-block btn-sm">${L('সবাইকে লাইভ আপডেট দিন', 'Add & Sync Live')}</button>
          </form>
        ` : ''}

        <div class="v30-ce-card">
          <strong style="font-size:0.85rem;display:block;margin-bottom:6px;">${L('ট্যুর খরচ তালিকা', 'Tour Expenses')} (${U().toDigits(expenses.length)})</strong>
          ${expenses.length ? expenses.slice(0, 25).map((ex) => {
            const payer = members.find((m) => m.id === ex.paidBy);
            return `
              <div class="setting-row" style="padding:7px 0;">
                <div>
                  <div style="font-weight:600;font-size:0.86rem;">${U().escapeHtml(ex.title)}</div>
                  <div class="setting-sub">${L('দিয়েছেন:', 'Paid by:')} ${U().escapeHtml((payer && payer.name) || '—')} · ${U().formatDateBn(ex.date)}</div>
                </div>
                <strong style="color:var(--expense);font-variant-numeric:tabular-nums;">${U().formatMoneyVisible(ex.amount)}</strong>
              </div>
            `;
          }).join('') : `<div class="setting-sub">${L('এখনো কোনো খরচ যোগ হয়নি', 'No expenses yet')}</div>`}
        </div>

        <button type="button" class="btn btn-secondary btn-block" id="v30-lr-import">${svg('download')} <span>${L('এই ফোনে ট্যুর সেভ করুন', 'Save Tour to Device')}</span></button>
      `;
    }

    U().openModal(L('লাইভ রুম', 'Live Sync Room'), `<div class="v30-ce-wrap no-translate">${body}</div>`);

    document.getElementById('v30-lr-refresh').onclick = async () => {
      try {
        const fresh = await fetchSharedRoom(room.code);
        U().toast(L('সর্বশেষ ডেটা লোড হয়েছে', 'Refreshed'));
        openLiveRoomViewer(fresh);
      } catch (e) { U().toast(roomErrorMsg(e.message)); }
    };
    document.getElementById('v30-lr-copy').onclick = async () => {
      await copyTextQuick(room.code);
      U().toast(L('রুম কোড কপি হয়েছে', 'Room code copied'));
    };
    document.getElementById('v30-lr-share').onclick = () => {
      const msg = isMess
        ? `অর্থলিপি লাইভ মেস রুম: ${room.title}\nরুম কোড: ${room.code}\nঅর্থলিপি অ্যাপে "লাইভ রুম ও ট্যুর" খুলে এই কোড দিয়ে লাইভ মিল ও বাজারের হিসাব দেখুন।`
        : `অর্থলিপি লাইভ গ্রুপ ট্যুর: ${room.title}\nরুম কোড: ${room.code}\nঅর্থলিপি অ্যাপে কোডটি দিয়ে ট্যুরের লাইভ হিসাব দেখুন ও খরচ যোগ করুন।`;
      U().openShareBox(msg);
    };
    document.getElementById('v30-lr-import').onclick = async () => {
      if (isMess) await importLiveMessLocally(room);
      else await importLiveTourLocally(room);
    };

    const addForm = document.getElementById('v30-lt-add-form');
    if (addForm) {
      addForm.onsubmit = async (e) => {
        e.preventDefault();
        const btn = document.getElementById('v30-lt-sub');
        btn.disabled = true;
        try {
          const updated = await addExpenseToLiveTour(
            room,
            document.getElementById('v30-lt-title').value.trim(),
            document.getElementById('v30-lt-amt').value,
            document.getElementById('v30-lt-payer').value,
            document.getElementById('v30-lt-pin') ? document.getElementById('v30-lt-pin').value : ''
          );
          U().toast(L('খরচ লাইভ সিঙ্ক হয়েছে', 'Expense synced live'));
          openLiveRoomViewer(updated);
        } catch (err) {
          btn.disabled = false;
          U().toast(roomErrorMsg(err.message));
        }
      };
    }
  }

  function openLiveSyncHubModal(tab = 'join') {
    const rooms = getSavedRooms();
    const tours = (S().settings && Array.isArray(S().settings.v29Tours)) ? S().settings.v29Tours : [];

    U().openModal(L('লাইভ মেস ও গ্রুপ ট্যুর সিঙ্ক', 'Live Mess & Tour Sync'), `
      <div class="v30-ce-wrap no-translate">
        <div class="v30-ce-tabs">
          <button type="button" class="v30-ce-tab ${tab === 'join' ? 'active' : ''}" id="v30-ls-tab-join">${L('কোড দিয়ে যুক্ত হন', 'Join Room')}</button>
          <button type="button" class="v30-ce-tab ${tab === 'host' ? 'active' : ''}" id="v30-ls-tab-host">${L('নতুন রুম তৈরি', 'Create Room')}</button>
        </div>

        ${tab === 'join' ? `
          <form id="v30-ls-join-form" class="v30-ce-card">
            <div class="form-group">
              <label class="form-label">${L('৬ অক্ষরের রুম কোড লিখুন', 'Enter 6-Character Room Code')}</label>
              <input type="text" id="v30-ls-code-inp" class="form-control" placeholder="e.g. K7M4P2" maxlength="10" style="text-transform:uppercase;font-weight:800;letter-spacing:0.12em;text-align:center;" required />
            </div>
            <button type="submit" id="v30-ls-join-btn" class="btn btn-primary btn-block">${L('লাইভ হিসাব খুলুন', 'Open Live Room')}</button>
          </form>

          ${rooms.length ? `
            <div class="v30-ce-card">
              <strong style="font-size:0.84rem;display:block;margin-bottom:6px;">${L('আপনার সাম্প্রতিক রুম', 'Recent Rooms')}</strong>
              ${rooms.map((r) => `
                <div class="setting-row" style="padding:8px 0;cursor:pointer;" data-open-room="${U().escapeHtml(r.code)}">
                  <div>
                    <div style="font-weight:700;font-size:0.88rem;">${U().escapeHtml(r.title)}</div>
                    <div class="setting-sub">${r.type === 'mess' ? L('মেস রুম', 'Mess Room') : L('গ্রুপ ট্যুর', 'Group Tour')} · ${U().escapeHtml(r.code)}</div>
                  </div>
                  <span class="badge badge-primary">${L('খুলুন', 'Open')}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
        ` : `
          <div class="v30-ce-card">
            <div style="font-weight:700;font-size:0.93rem;margin-bottom:3px;">${L('সক্রিয় মেস লাইভ শেয়ার করুন', 'Publish Live Mess Room')}</div>
            <div class="setting-sub" style="margin-bottom:10px;">${L('সদস্যরা রুম কোড দিয়ে যেকোনো সময় লাইভ মিল রেট, জমা ও বাজারের হিসাব দেখতে পারবেন।', 'Members can view live meal rate, deposits, and balances with a 6-character code.')}</div>
            <button type="button" id="v30-ls-pub-mess" class="btn btn-primary btn-block btn-sm">${svg('users')} <span>${L('লাইভ মেস রুম তৈরি করুন', 'Create Live Mess Room')}</span></button>
          </div>

          <div class="v30-ce-card">
            <div style="font-weight:700;font-size:0.93rem;margin-bottom:3px;">${L('গ্রুপ ট্যুর লাইভ সিঙ্ক করুন', 'Publish Live Group Tour')}</div>
            <div class="setting-sub" style="margin-bottom:10px;">${L('বন্ধুরা সবাই একসাথে ট্যুরের খরচ যোগ ও লাইভ হিসাব দেখতে পারবে।', 'Friends can view live split expenses and add entries together.')}</div>
            ${tours.length ? `
              <div class="form-group">
                <select id="v30-ls-tour-sel" class="form-control">
                  ${tours.map((t) => `<option value="${t.id}">${U().escapeHtml(t.name)}${t.liveCode ? ` (${t.liveCode})` : ''}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <input type="password" id="v30-ls-tour-pin" class="form-control" maxlength="6" placeholder="${L('ঐচ্ছিক এডিটর পিন (খালি রাখলে সবাই যোগ করতে পারবে)', 'Optional Editor PIN (leave blank for open)')}" />
              </div>
              <button type="button" id="v30-ls-pub-tour" class="btn btn-primary btn-block btn-sm">${svg('share')} <span>${L('লাইভ ট্যুর রুম তৈরি / আপডেট', 'Publish / Update Tour Room')}</span></button>
            ` : `<div class="setting-sub">${L('আগে টুলস থেকে একটি ট্যুর তৈরি করুন।', 'Create a tour first in Tools -> Tour & Events.')}</div>`}
          </div>
        `}
      </div>
    `);

    document.getElementById('v30-ls-tab-join').onclick = () => openLiveSyncHubModal('join');
    document.getElementById('v30-ls-tab-host').onclick = () => openLiveSyncHubModal('host');

    const jForm = document.getElementById('v30-ls-join-form');
    if (jForm) {
      jForm.onsubmit = async (e) => {
        e.preventDefault();
        const btn = document.getElementById('v30-ls-join-btn');
        const code = document.getElementById('v30-ls-code-inp').value.trim();
        btn.disabled = true;
        btn.textContent = L('খোঁজা হচ্ছে...', 'Connecting...');
        try {
          const room = await fetchSharedRoom(code);
          openLiveRoomViewer(room);
        } catch (err) {
          btn.disabled = false;
          btn.textContent = L('লাইভ হিসাব খুলুন', 'Open Live Room');
          U().toast(roomErrorMsg(err.message));
        }
      };
    }

    document.querySelectorAll('[data-open-room]').forEach((el) => {
      el.onclick = async () => {
        try {
          const room = await fetchSharedRoom(el.getAttribute('data-open-room'));
          openLiveRoomViewer(room);
        } catch (err) { U().toast(roomErrorMsg(err.message)); }
      };
    });

    const pubMess = document.getElementById('v30-ls-pub-mess');
    if (pubMess) {
      pubMess.onclick = async () => {
        pubMess.disabled = true;
        try {
          const room = await publishMessRoom('');
          U().toast(L('লাইভ মেস রুম চালু হয়েছে', 'Live Mess Room published'));
          openLiveRoomViewer(room);
        } catch (err) {
          pubMess.disabled = false;
          U().toast(roomErrorMsg(err.message));
        }
      };
    }

    const pubTour = document.getElementById('v30-ls-pub-tour');
    if (pubTour) {
      pubTour.onclick = async () => {
        pubTour.disabled = true;
        try {
          const tid = document.getElementById('v30-ls-tour-sel').value;
          const pin = document.getElementById('v30-ls-tour-pin').value.trim();
          const room = await publishTourRoom(tid, pin);
          U().toast(L('লাইভ ট্যুর রুম চালু হয়েছে', 'Live Tour Room published'));
          openLiveRoomViewer(room);
        } catch (err) {
          pubTour.disabled = false;
          U().toast(roomErrorMsg(err.message));
        }
      };
    }
  }

  /* =========================================================
     2. 1-TAP WHATSAPP DUE REMINDER HUB (Debts + Tuition + Mess)
     ========================================================= */
  async function collectAllDues() {
    const items = [];

    /* A. Personal Receivables (Debts) */
    (S().debts || []).forEach((d) => {
      if (d.accountId !== S().activeAccountId || d.settled || d.type !== 'receivable') return;
      const rem = round2(U().safeNum(d.amount) - U().safeNum(d.paidAmount));
      if (rem > 0) {
        items.push({
          id: `debt_${d.id}`,
          source: 'debt',
          name: d.personName || 'Person',
          phone: d.phone || '',
          amount: rem,
          detail: d.note || (d.dueDate ? `${L('তারিখ:', 'Due:')} ${U().formatDateBn(d.dueDate)}` : L('ব্যক্তিগত পাওনা', 'Personal receivable'))
        });
      }
    });

    /* B. Tuition Student Dues */
    if (App.Tuition && typeof App.Tuition.load === 'function' && typeof App.Tuition.getMetrics === 'function') {
      try {
        await App.Tuition.load();
        const students = await DB().getAll('tuitionStudents');
        students.forEach((st) => {
          if (st.status === 'left' || st.active === false) return;
          const m = App.Tuition.getMetrics(st);
          const due = round2(U().safeNum(m && (m.dueAmount ?? m.due ?? 0)));
          if (due > 0) {
            items.push({
              id: `tui_${st.id}`,
              source: 'tuition',
              name: st.name || 'Student',
              phone: st.guardianPhone || st.phone || '',
              amount: due,
              detail: `${L('টিউশন ফি বকেয়া', 'Tuition fee due')}${st.batch ? ` (${st.batch})` : ''}`
            });
          }
        });
      } catch (_) {}
    }

    /* C. Mess Member Dues */
    if (App.Mess && typeof App.Mess.load === 'function' && typeof App.Mess.calculateMonth === 'function') {
      try {
        await App.Mess.load();
        const ms = App.Mess._getState();
        const ym = ms.monthKey || U().currentMonthKey();
        const calc = App.Mess.calculateMonth(ym);
        (calc.memberStats || []).forEach((st) => {
          const bal = round2(st.balance || 0);
          if (bal < -0.5) {
            items.push({
              id: `mess_${st.member.id}`,
              source: 'mess',
              name: st.member.name || 'Member',
              phone: st.member.phone || '',
              amount: Math.abs(bal),
              detail: `${(ms.config && ms.config.messName) || L('মেস', 'Mess')} · ${U().formatMonthBn(ym)}`
            });
          }
        });
      } catch (_) {}
    }

    return items.sort((a, b) => b.amount - a.amount);
  }

  function buildReminderMessage(item, tone, payNumber) {
    const amtStr = U().formatMoneyVisible(item.amount);
    const payLine = payNumber ? `\n${L('বিকাশ / নগদ:', 'bKash / Nagad:')} ${payNumber}` : '';
    const sender = (S().settings && S().settings.profileName && S().settings.profileName !== 'ব্যবহারকারী') ? S().settings.profileName : '';

    if (tone === 'short') {
      return isEn()
        ? `Hi ${item.name}, quick reminder: ${amtStr} is pending (${item.detail}).${payLine}`
        : `হাই ${item.name}, আপনার ${amtStr} বকেয়া রয়েছে (${item.detail})।${payLine}`;
    }
    if (tone === 'formal') {
      return isEn()
        ? `Dear ${item.name},\nThis is a reminder regarding your pending balance of ${amtStr} for ${item.detail}. Kindly settle at your convenience.${payLine}${sender ? `\nRegards, ${sender}` : ''}`
        : `আসসালামু আলাইকুম / নমস্কার ${item.name},\n${item.detail} বাবদ আপনার ${amtStr} বকেয়া রয়েছে। সুবিধামতো পরিশোধ করার জন্য অনুরোধ রইল।${payLine}${sender ? `\n— ${sender}` : ''}`;
    }
    return isEn()
      ? `Hi ${item.name}, hope you're doing well! Just a gentle reminder that ${amtStr} is due for ${item.detail}. Please clear it whenever convenient. Thanks!${payLine}`
      : `হাই ${item.name}, কেমন আছেন? ছোট্ট করে মনে করিয়ে দিলাম—${item.detail} বাবদ ${amtStr} বাকি আছে। সময় হলে পরিশোধ করে দিয়েন, ধন্যবাদ!${payLine}`;
  }

  let remFilter = 'all';
  let remTone = 'polite';

  async function openDueRemindersModal() {
    const all = await collectAllDues();
    const list = remFilter === 'all' ? all : all.filter((x) => x.source === remFilter);
    const totalDue = round2(list.reduce((s, x) => s + x.amount, 0));
    const payNum = localStorage.getItem(PAY_NUM_KEY) || '';

    U().openModal(L('১-ট্যাপ WhatsApp বকেয়া রিমাইন্ডার', '1-Tap Due Reminders'), `
      <div class="v30-ce-wrap no-translate">
        <div class="v30-ce-hero">
          <div class="v30-ce-row">
            <div>
              <div class="setting-sub">${L('মোট আদায়যোগ্য বকেয়া', 'Total Pending Dues')} (${U().toDigits(list.length)})</div>
              <div class="v30-sf-big" style="color:var(--income);">${U().formatMoney(totalDue)}</div>
            </div>
          </div>
          <div class="form-row" style="margin-top:10px;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">${L('মেসেজের ধরন', 'Tone')}</label>
              <select id="v30-rem-tone" class="form-control" style="min-height:36px;">
                <option value="polite" ${remTone === 'polite' ? 'selected' : ''}>${L('ভদ্র ও বন্ধুত্বপূর্ণ', 'Polite')}</option>
                <option value="formal" ${remTone === 'formal' ? 'selected' : ''}>${L('অফিশিয়াল / গার্ডিয়ান', 'Formal')}</option>
                <option value="short" ${remTone === 'short' ? 'selected' : ''}>${L('সংক্ষিপ্ত', 'Short')}</option>
              </select>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">${L('আপনার বিকাশ/নগদ নম্বর', 'Your Payment No.')}</label>
              <input type="text" id="v30-rem-paynum" class="form-control" style="min-height:36px;" placeholder="017XXXXXXXX" value="${U().escapeHtml(payNum)}" />
            </div>
          </div>
        </div>

        <div class="chip-bar">
          ${[
            ['all', L('সব', 'All')],
            ['debt', L('পাওনা', 'Debts')],
            ['tuition', L('টিউশন', 'Tuition')],
            ['mess', L('মেস', 'Mess')]
          ].map(([k, lbl]) => `<button type="button" class="chip ${remFilter === k ? 'active' : ''}" data-rf="${k}">${lbl}</button>`).join('')}
        </div>

        ${list.length ? list.map((it) => {
          const badgeLbl = it.source === 'mess' ? L('মেস', 'Mess') : (it.source === 'tuition' ? L('টিউশন', 'Tuition') : L('পাওনা', 'Debt'));
          return `
            <div class="v30-due-item">
              <div class="v30-due-top">
                <div style="min-width:0;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <strong style="font-size:0.92rem;">${U().escapeHtml(it.name)}</strong>
                    <span class="v30-due-src is-${it.source}">${badgeLbl}</span>
                  </div>
                  <div class="setting-sub">${U().escapeHtml(it.detail)}${it.phone ? ` · ${U().escapeHtml(it.phone)}` : ''}</div>
                </div>
                <strong style="color:var(--expense);font-size:0.96rem;font-variant-numeric:tabular-nums;">${U().formatMoneyVisible(it.amount)}</strong>
              </div>
              <div style="display:flex;gap:7px;">
                <button type="button" class="v30-wa-btn" style="flex:1;" data-wa-id="${U().escapeHtml(it.id)}">
                  ${svg('send')} <span>${L('WhatsApp-এ পাঠান', 'Send on WhatsApp')}</span>
                </button>
                <button type="button" class="btn btn-secondary btn-sm" data-cp-id="${U().escapeHtml(it.id)}">${svg('copy')}</button>
              </div>
            </div>
          `;
        }).join('') : `<div class="empty-state"><div class="empty-state-text">${L('কোনো বকেয়া পাওনা, টিউশন বা মেস বাকি নেই।', 'No pending dues across debts, tuition, or mess.')}</div></div>`}
      </div>
    `);

    const getCurPay = () => {
      const v = (document.getElementById('v30-rem-paynum')?.value || '').trim();
      localStorage.setItem(PAY_NUM_KEY, v);
      return v;
    };

    document.getElementById('v30-rem-tone').onchange = (e) => { remTone = e.target.value; };
    document.getElementById('v30-rem-paynum').onchange = getCurPay;
    document.querySelectorAll('[data-rf]').forEach((b) => {
      b.onclick = () => { remFilter = b.getAttribute('data-rf'); openDueRemindersModal(); };
    });

    document.querySelectorAll('[data-wa-id]').forEach((btn) => {
      btn.onclick = () => {
        const item = list.find((x) => x.id === btn.getAttribute('data-wa-id'));
        if (!item) return;
        const msg = buildReminderMessage(item, remTone, getCurPay());
        U().openShareBox(msg, normalizeBdPhone(item.phone));
      };
    });
    document.querySelectorAll('[data-cp-id]').forEach((btn) => {
      btn.onclick = async () => {
        const item = list.find((x) => x.id === btn.getAttribute('data-cp-id'));
        if (!item) return;
        const msg = buildReminderMessage(item, remTone, getCurPay());
        await copyTextQuick(msg);
        U().toast(L('রিমাইন্ডার মেসেজ কপি হয়েছে', 'Reminder copied'));
      };
    });
  }

  /* =========================================================
     3. BANK-STYLE OFFICIAL PDF STATEMENT & MULTI-SHEET EXCEL
     ========================================================= */
  function getExportTransactions(rangeKey, customFrom, customTo, walletFilter) {
    const today = U().todayISO();
    let from = customFrom || '';
    let to = customTo || '';
    if (rangeKey === 'month') {
      const r = S().getCycleRange(U().currentMonthKey());
      from = r.startISO || r.start || `${U().currentMonthKey()}-01`;
      to = r.endISO || r.end || today;
    } else if (rangeKey === 'last_month') {
      const [y, m] = U().currentMonthKey().split('-').map(Number);
      const d = new Date(y, m - 2, 1);
      const pm = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const r = S().getCycleRange(pm);
      from = r.startISO || r.start || `${pm}-01`;
      to = r.endISO || r.end || `${pm}-31`;
    } else if (rangeKey === '90d') {
      const d = new Date(); d.setDate(d.getDate() - 90);
      from = d.toISOString().slice(0, 10); to = today;
    } else if (rangeKey === 'year') {
      from = `${today.slice(0, 4)}-01-01`; to = today;
    } else if (rangeKey === 'all') {
      from = ''; to = '';
    }

    const list = S().getAccountTransactions().filter((t) => {
      if (walletFilter !== 'all' && t.walletId !== walletFilter && t.toWalletId !== walletFilter) return false;
      if (from && String(t.date || '') < from) return false;
      if (to && String(t.date || '') > to) return false;
      return true;
    }).sort((a, b) => String(a.date + a.createdAt).localeCompare(String(b.date + b.createdAt)));

    return { list, from: from || (list[0] && list[0].date) || today, to: to || today };
  }

  function buildBankStatementHTML(txList, fromDate, toDate, walletLabel) {
    const acc = (S().accounts || []).find((a) => a.id === S().activeAccountId);
    const holder = (S().settings && S().settings.profileName) || 'Account Holder';
    const curSym = (S().settings && S().settings.currencySymbol) || '৳';
    const fmt = (n) => `${Number(n) < 0 ? '-' : ''}${curSym} ${Math.abs(Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    let totalIn = 0;
    let totalOut = 0;
    const catTotals = {};
    txList.forEach((t) => {
      const a = U().safeNum(t.amount);
      if (t.type === 'income') totalIn = round2(totalIn + a);
      else if (t.type === 'expense') {
        totalOut = round2(totalOut + a);
        const cname = (S().getCategory(t.categoryId) || {}).name || 'Other';
        catTotals[cname] = round2((catTotals[cname] || 0) + a);
      }
    });
    const net = round2(totalIn - totalOut);
    const closingBal = S().getTotalBalance();

    let runBal = round2(closingBal - net);
    const rowsHtml = txList.map((t, idx) => {
      const a = U().safeNum(t.amount);
      const wal = (S().getWallet(t.walletId) || {}).name || '';
      const cat = t.type === 'transfer'
        ? `Transfer (${wal} -> ${(S().getWallet(t.toWalletId) || {}).name || ''})`
        : ((S().getCategory(t.categoryId) || {}).name || '');
      if (t.type === 'income') runBal = round2(runBal + a);
      else if (t.type === 'expense') runBal = round2(runBal - a);
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${U().escapeHtml(t.date || '')}</td>
          <td><strong>${U().escapeHtml(t.note || cat)}</strong><div class="sub">${U().escapeHtml(cat)} · ${U().escapeHtml(wal)}</div></td>
          <td class="num exp">${t.type === 'expense' ? fmt(a) : '—'}</td>
          <td class="num inc">${t.type === 'income' ? fmt(a) : '—'}</td>
          <td class="num">${fmt(runBal)}</td>
        </tr>
      `;
    }).join('');

    const catRows = Object.entries(catTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, val]) => `
        <tr>
          <td>${U().escapeHtml(name)}</td>
          <td class="num">${totalOut > 0 ? Math.round((val / totalOut) * 100) : 0}%</td>
          <td class="num exp">${fmt(val)}</td>
        </tr>
      `).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Ortho Lipi Statement (${fromDate} to ${toDate})</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', system-ui, 'Hind Siliguri', sans-serif; color: #0f172a; background: #ffffff; padding: 28px; font-size: 12px; line-height: 1.5; }
  .sheet { max-width: 820px; margin: 0 auto; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 14px; margin-bottom: 18px; }
  .brand { font-size: 20px; font-weight: 800; color: #059669; letter-spacing: -0.02em; }
  .brand-sub { font-size: 11px; color: #475569; margin-top: 2px; }
  .meta { text-align: right; font-size: 11px; color: #334155; }
  .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
  .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; background: #f8fafc; }
  .kpi-l { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 700; }
  .kpi-v { font-size: 15px; font-weight: 800; margin-top: 3px; font-variant-numeric: tabular-nums; }
  .inc { color: #059669; }
  .exp { color: #dc2626; }
  h3 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: #334155; margin: 16px 0 8px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
  th { background: #0f172a; color: #ffffff; text-align: left; padding: 7px 8px; font-size: 11px; }
  td { border-bottom: 1px solid #e2e8f0; padding: 7px 8px; vertical-align: top; }
  tr:nth-child(even) td { background: #f8fafc; }
  .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .sub { font-size: 10px; color: #64748b; }
  .foot { margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; display: flex; justify-content: space-between; font-size: 10px; color: #64748b; }
  .print-btn { position: fixed; right: 18px; bottom: 18px; background: #059669; color: #fff; border: 0; border-radius: 999px; padding: 10px 18px; font-weight: 700; cursor: pointer; box-shadow: 0 6px 18px rgba(0,0,0,0.2); }
  @media print { .print-btn { display: none; } body { padding: 0; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="head">
      <div>
        <div class="brand">Ortho Lipi — Account Statement</div>
        <div class="brand-sub">Account Holder: <strong>${U().escapeHtml(holder)}</strong> · Ledger: ${U().escapeHtml((acc && acc.name) || 'Personal')} · Scope: ${U().escapeHtml(walletLabel)}</div>
      </div>
      <div class="meta">
        <div><strong>Period:</strong> ${U().escapeHtml(fromDate)} to ${U().escapeHtml(toDate)}</div>
        <div><strong>Generated:</strong> ${U().todayISO()}</div>
        <div><strong>Entries:</strong> ${txList.length}</div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi"><div class="kpi-l">Total Credit (In)</div><div class="kpi-v inc">${fmt(totalIn)}</div></div>
      <div class="kpi"><div class="kpi-l">Total Debit (Out)</div><div class="kpi-v exp">${fmt(totalOut)}</div></div>
      <div class="kpi"><div class="kpi-l">Net Cashflow</div><div class="kpi-v">${fmt(net)}</div></div>
      <div class="kpi"><div class="kpi-l">Current Balance</div><div class="kpi-v">${fmt(closingBal)}</div></div>
    </div>

    ${catRows ? `
      <h3>Expense Breakdown</h3>
      <table>
        <thead><tr><th>Category</th><th class="num">Share</th><th class="num">Amount</th></tr></thead>
        <tbody>${catRows}</tbody>
      </table>
    ` : ''}

    <h3>Transaction Ledger</h3>
    <table>
      <thead>
        <tr><th style="width:34px;">#</th><th style="width:86px;">Date</th><th>Particulars</th><th class="num">Debit</th><th class="num">Credit</th><th class="num">Balance</th></tr>
      </thead>
      <tbody>${rowsHtml || '<tr><td colspan="6" style="text-align:center;color:#64748b;padding:16px;">No transactions in this period</td></tr>'}</tbody>
    </table>

    <div class="foot">
      <span>Computer-generated statement by Ortho Lipi</span>
      <span>Verified Offline Ledger</span>
    </div>
  </div>
  <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
</body>
</html>`;
  }

  function isNativeCap() {
    try {
      return Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
    } catch (_) {
      return false;
    }
  }

  async function saveOrShareBinary(filename, base64Data, mimeType) {
    const plugins = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : {};
    if (isNativeCap() && plugins.Filesystem && typeof plugins.Filesystem.writeFile === 'function') {
      try {
        const res = await plugins.Filesystem.writeFile({
          path: filename,
          data: base64Data,
          directory: 'CACHE'
        });
        if (plugins.Share && typeof plugins.Share.share === 'function' && res && res.uri) {
          await plugins.Share.share({
            title: filename,
            url: res.uri,
            dialogTitle: filename
          });
          return true;
        }
      } catch (_) {}
    }

    /* Browser / WebView fallback download */
    try {
      const bin = atob(base64Data);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
      const blob = new Blob([bytes], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
      return true;
    } catch (_) {
      return false;
    }
  }

  async function saveOrShareTextFile(filename, textContent, mimeType) {
    if (isNativeCap()) {
      try {
        const bytes = new TextEncoder().encode(textContent);
        let bin = '';
        for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
        const ok = await saveOrShareBinary(filename, btoa(bin), mimeType);
        if (ok) return true;
      } catch (_) {}
    }
    U().downloadFile(filename, textContent, mimeType);
    return true;
  }

  /* Pure-JS Multi-Page JPEG -> Standard PDF Builder (Zero Dependencies, Bangla-Safe via Canvas) */
  function buildPdfBase64FromJpegs(jpegDataUrls, pageW = 595.28, pageH = 841.89) {
    const enc = new TextEncoder();
    const chunks = [];
    let offset = 0;
    const offsets = [0];

    const pushBytes = (u8) => { chunks.push(u8); offset += u8.length; };
    const pushStr = (s) => pushBytes(enc.encode(s));

    pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

    const totalPages = jpegDataUrls.length;
    /* Obj 1: Catalog, Obj 2: Pages, then for each page i:
       imgObj = 3 + i*3, contentObj = 4 + i*3, pageObj = 5 + i*3 */
    const pageObjIds = [];
    for (let i = 0; i < totalPages; i += 1) pageObjIds.push(5 + i * 3);

    const startObj = (id) => {
      offsets[id] = offset;
      pushStr(`${id} 0 obj\n`);
    };

    startObj(1);
    pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    startObj(2);
    pushStr(`<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${totalPages} >>\nendobj\n`);

    for (let i = 0; i < totalPages; i += 1) {
      const { base64, width, height } = jpegDataUrls[i];
      const binStr = atob(base64);
      const jpgBytes = new Uint8Array(binStr.length);
      for (let k = 0; k < binStr.length; k += 1) jpgBytes[k] = binStr.charCodeAt(k);

      const imgId = 3 + i * 3;
      const cntId = 4 + i * 3;
      const pgId = 5 + i * 3;

      startObj(imgId);
      pushStr(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpgBytes.length} >>\nstream\n`);
      pushBytes(jpgBytes);
      pushStr('\nendstream\nendobj\n');

      const streamStr = `q\n${pageW.toFixed(2)} 0 0 ${pageH.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
      startObj(cntId);
      pushStr(`<< /Length ${streamStr.length} >>\nstream\n${streamStr}endstream\nendobj\n`);

      startObj(pgId);
      pushStr(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${cntId} 0 R >>\nendobj\n`);
    }

    const xrefPos = offset;
    const objCount = 3 + totalPages * 3;
    pushStr(`xref\n0 ${objCount}\n0000000000 65535 f \n`);
    for (let id = 1; id < objCount; id += 1) {
      pushStr(`${String(offsets[id] || 0).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size ${objCount} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

    const full = new Uint8Array(offset);
    let pos = 0;
    chunks.forEach((c) => { full.set(c, pos); pos += c.length; });
    let outBin = '';
    const step = 8192;
    for (let i = 0; i < full.length; i += step) {
      outBin += String.fromCharCode.apply(null, full.subarray(i, i + step));
    }
    return btoa(outBin);
  }

  function renderBankStatementPdfBase64(txList, fromDate, toDate, walletLabel) {
    const W = 1240;
    const H = 1754;
    const PAD = 68;
    const FONT = '"Hind Siliguri", "Noto Sans Bengali", "Segoe UI", sans-serif';
    const acc = (S().accounts || []).find((a) => a.id === S().activeAccountId);
    const holder = (S().settings && S().settings.profileName) || 'Account Holder';
    const curSym = (S().settings && S().settings.currencySymbol) || '৳';
    const fmt = (n) => `${Number(n) < 0 ? '-' : ''}${curSym} ${Math.abs(Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    let totalIn = 0;
    let totalOut = 0;
    txList.forEach((t) => {
      const a = U().safeNum(t.amount);
      if (t.type === 'income') totalIn = round2(totalIn + a);
      else if (t.type === 'expense') totalOut = round2(totalOut + a);
    });
    const net = round2(totalIn - totalOut);
    const closingBal = S().getTotalBalance();
    let runBal = round2(closingBal - net);

    const rows = txList.map((t, idx) => {
      const a = U().safeNum(t.amount);
      const wal = (S().getWallet(t.walletId) || {}).name || '';
      const cat = t.type === 'transfer'
        ? `Transfer (${wal})`
        : ((S().getCategory(t.categoryId) || {}).name || '');
      if (t.type === 'income') runBal = round2(runBal + a);
      else if (t.type === 'expense') runBal = round2(runBal - a);
      return {
        idx: idx + 1,
        date: t.date || '',
        title: String(t.note || cat).slice(0, 34),
        sub: `${cat} · ${wal}`.slice(0, 38),
        debit: t.type === 'expense' ? fmt(a) : '—',
        credit: t.type === 'income' ? fmt(a) : '—',
        bal: fmt(runBal)
      };
    });

    const pages = [];
    const newPage = (pageNum) => {
      const cv = document.createElement('canvas');
      cv.width = W;
      cv.height = H;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      /* Top Header Band */
      ctx.fillStyle = '#059669';
      ctx.font = `700 38px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText('Ortho Lipi — Account Statement', PAD, 96);

      ctx.fillStyle = '#475569';
      ctx.font = `500 20px ${FONT}`;
      ctx.fillText(`Account Holder: ${holder}  ·  ${(acc && acc.name) || 'Personal'}  ·  ${walletLabel}`, PAD, 132);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#334155';
      ctx.font = `600 19px ${FONT}`;
      ctx.fillText(`Period: ${fromDate} to ${toDate}`, W - PAD, 88);
      ctx.font = `500 18px ${FONT}`;
      ctx.fillText(`Generated: ${U().todayISO()}  ·  Page ${pageNum}`, W - PAD, 118);

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(PAD, 154);
      ctx.lineTo(W - PAD, 154);
      ctx.stroke();

      /* Footer */
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(PAD, H - 72);
      ctx.lineTo(W - PAD, H - 72);
      ctx.stroke();
      ctx.fillStyle = '#64748b';
      ctx.font = `500 17px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText('Computer-generated statement by Ortho Lipi', PAD, H - 40);
      ctx.textAlign = 'right';
      ctx.fillText('Verified Offline Ledger', W - PAD, H - 40);

      pages.push({ cv, ctx });
      return ctx;
    };

    const drawTableHeader = (ctx, y) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(PAD, y, W - PAD * 2, 46);
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 18px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText('#', PAD + 14, y + 30);
      ctx.fillText('Date', PAD + 62, y + 30);
      ctx.fillText('Particulars', PAD + 210, y + 30);
      ctx.textAlign = 'right';
      ctx.fillText('Debit', W - PAD - 340, y + 30);
      ctx.fillText('Credit', W - PAD - 175, y + 30);
      ctx.fillText('Balance', W - PAD - 14, y + 30);
      return y + 46;
    };

    let pageNum = 1;
    let ctx = newPage(pageNum);
    let y = 182;

    /* 4 KPI Cards on Page 1 */
    const kpis = [
      ['TOTAL CREDIT (IN)', fmt(totalIn), '#059669'],
      ['TOTAL DEBIT (OUT)', fmt(totalOut), '#dc2626'],
      ['NET CASHFLOW', fmt(net), '#0f172a'],
      ['CURRENT BALANCE', fmt(closingBal), '#0f172a']
    ];
    const gap = 18;
    const kw = (W - PAD * 2 - gap * 3) / 4;
    kpis.forEach(([lbl, val, col], idx) => {
      const x = PAD + idx * (kw + gap);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.fillRect(x, y, kw, 102);
      ctx.strokeRect(x, y, kw, 102);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748b';
      ctx.font = `700 15px ${FONT}`;
      ctx.fillText(lbl, x + 16, y + 34);
      ctx.fillStyle = col;
      ctx.font = `700 24px ${FONT}`;
      ctx.fillText(val, x + 16, y + 76);
    });
    y += 136;

    ctx.fillStyle = '#334155';
    ctx.font = `700 20px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`TRANSACTION LEDGER (${rows.length})`, PAD, y);
    y += 18;
    y = drawTableHeader(ctx, y);

    if (!rows.length) {
      ctx.fillStyle = '#64748b';
      ctx.font = `500 20px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('No transactions in this period', W / 2, y + 54);
    } else {
      const rowH = 62;
      rows.forEach((r, idx) => {
        if (y + rowH > H - 96) {
          pageNum += 1;
          ctx = newPage(pageNum);
          y = drawTableHeader(ctx, 182);
        }
        if (idx % 2 === 1) {
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(PAD, y, W - PAD * 2, rowH);
        }
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(PAD, y + rowH);
        ctx.lineTo(W - PAD, y + rowH);
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#475569';
        ctx.font = `600 17px ${FONT}`;
        ctx.fillText(String(r.idx), PAD + 14, y + 36);
        ctx.fillText(r.date, PAD + 62, y + 36);

        ctx.fillStyle = '#0f172a';
        ctx.font = `700 18px ${FONT}`;
        ctx.fillText(r.title, PAD + 210, y + 27);
        ctx.fillStyle = '#64748b';
        ctx.font = `500 15px ${FONT}`;
        ctx.fillText(r.sub, PAD + 210, y + 50);

        ctx.textAlign = 'right';
        ctx.font = `600 17px ${FONT}`;
        ctx.fillStyle = r.debit !== '—' ? '#dc2626' : '#94a3b8';
        ctx.fillText(r.debit, W - PAD - 340, y + 36);
        ctx.fillStyle = r.credit !== '—' ? '#059669' : '#94a3b8';
        ctx.fillText(r.credit, W - PAD - 175, y + 36);
        ctx.fillStyle = '#0f172a';
        ctx.fillText(r.bal, W - PAD - 14, y + 36);
        y += rowH;
      });
    }

    const jpgPages = pages.map(({ cv }) => ({
      base64: cv.toDataURL('image/jpeg', 0.88).split(',')[1],
      width: W,
      height: H
    }));
    return buildPdfBase64FromJpegs(jpgPages);
  }

  function closeStatementViewer() {
    const ov = document.getElementById('v30-pdf-viewer-overlay');
    if (ov) ov.remove();
  }

  function exportBankStatementPDF(rangeKey, customFrom, customTo, walletFilter) {
    const { list, from, to } = getExportTransactions(rangeKey, customFrom, customTo, walletFilter);
    const wLabel = walletFilter === 'all' ? 'All Wallets' : ((S().getWallet(walletFilter) || {}).name || 'Wallet');
    const cleanHtml = buildBankStatementHTML(list, from, to, wLabel)
      .replace('<button class="print-btn" onclick="window.print()">Print / Save PDF</button>', '');

    /* Open inside safe In-App Fullscreen Viewer Overlay (NEVER replaces Android WebView!) */
    closeStatementViewer();
    const ov = document.createElement('div');
    ov.id = 'v30-pdf-viewer-overlay';
    ov.className = 'v30-pdf-viewer-overlay no-translate';
    ov.innerHTML = `
      <div class="v30-pdf-topbar">
        <button type="button" class="v30-pdf-back-btn" id="v30-pdf-back-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
          <span>${L('ফিরে যান', 'Back')}</span>
        </button>
        <div class="v30-pdf-actions">
          <button type="button" class="btn btn-primary btn-sm" id="v30-pdf-save-btn">
            ${svg('download')} <span>${L('PDF সেভ / শেয়ার', 'Save / Share PDF')}</span>
          </button>
          ${!isNativeCap() ? `
            <button type="button" class="btn btn-secondary btn-sm" id="v30-pdf-print-btn">
              ${svg('printer')} <span>${L('প্রিন্ট', 'Print')}</span>
            </button>
          ` : ''}
        </div>
      </div>
      <iframe id="v30-pdf-frame" class="v30-pdf-frame" title="Bank Statement Preview"></iframe>
    `;
    document.body.appendChild(ov);

    const frame = document.getElementById('v30-pdf-frame');
    if (frame) frame.srcdoc = cleanHtml;

    document.getElementById('v30-pdf-back-btn').onclick = () => closeStatementViewer();

    document.getElementById('v30-pdf-save-btn').onclick = async () => {
      const btn = document.getElementById('v30-pdf-save-btn');
      btn.disabled = true;
      try {
        const b64 = renderBankStatementPdfBase64(list, from, to, wLabel);
        const fname = `OrthoLipi_Statement_${from}_to_${to}.pdf`;
        await saveOrShareBinary(fname, b64, 'application/pdf');
        U().toast(L('অফিশিয়াল PDF স্টেটমেন্ট তৈরি হয়েছে', 'Official PDF statement ready'));
      } catch (_) {
        U().toast(L('PDF তৈরি করা যায়নি—আবার চেষ্টা করুন', 'Could not generate PDF'));
      } finally {
        btn.disabled = false;
      }
    };

    const printBtn = document.getElementById('v30-pdf-print-btn');
    if (printBtn) {
      printBtn.onclick = () => {
        try {
          if (frame && frame.contentWindow) {
            frame.contentWindow.focus();
            frame.contentWindow.print();
          }
        } catch (_) {}
      };
    }
  }

  function xmlEsc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function exportExcelWorkbook(rangeKey, customFrom, customTo, walletFilter) {
    const { list, from, to } = getExportTransactions(rangeKey, customFrom, customTo, walletFilter);
    const wallets = S().getAccountWallets();

    let inc = 0;
    let exp = 0;
    list.forEach((t) => {
      if (t.type === 'income') inc = round2(inc + U().safeNum(t.amount));
      else if (t.type === 'expense') exp = round2(exp + U().safeNum(t.amount));
    });

    const txRowsXml = list.map((t) => {
      const cat = t.type === 'transfer' ? 'Transfer' : ((S().getCategory(t.categoryId) || {}).name || '');
      const wal = (S().getWallet(t.walletId) || {}).name || '';
      return `<Row>
        <Cell><Data ss:Type="String">${xmlEsc(t.date)}</Data></Cell>
        <Cell><Data ss:Type="String">${xmlEsc(t.type.toUpperCase())}</Data></Cell>
        <Cell><Data ss:Type="String">${xmlEsc(cat)}</Data></Cell>
        <Cell><Data ss:Type="String">${xmlEsc(wal)}</Data></Cell>
        <Cell><Data ss:Type="Number">${U().safeNum(t.amount)}</Data></Cell>
        <Cell><Data ss:Type="String">${xmlEsc(t.note || '')}</Data></Cell>
      </Row>`;
    }).join('');

    const walRowsXml = wallets.map((w) => `<Row>
      <Cell><Data ss:Type="String">${xmlEsc(w.name)}</Data></Cell>
      <Cell><Data ss:Type="Number">${U().safeNum(w.initialBalance)}</Data></Cell>
      <Cell><Data ss:Type="Number">${round2(S().getWalletBalance(w.id))}</Data></Cell>
    </Row>`).join('');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="hdr"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#059669" ss:Pattern="Solid"/></Style>
    <Style ss:ID="bold"><Font ss:Bold="1"/></Style>
  </Styles>
  <Worksheet ss:Name="Transactions">
    <Table>
      <Row ss:StyleID="hdr">
        <Cell><Data ss:Type="String">Date</Data></Cell>
        <Cell><Data ss:Type="String">Type</Data></Cell>
        <Cell><Data ss:Type="String">Category</Data></Cell>
        <Cell><Data ss:Type="String">Wallet</Data></Cell>
        <Cell><Data ss:Type="String">Amount</Data></Cell>
        <Cell><Data ss:Type="String">Note</Data></Cell>
      </Row>
      ${txRowsXml}
    </Table>
  </Worksheet>
  <Worksheet ss:Name="Summary">
    <Table>
      <Row ss:StyleID="hdr"><Cell><Data ss:Type="String">Metric</Data></Cell><Cell><Data ss:Type="String">Value</Data></Cell></Row>
      <Row><Cell><Data ss:Type="String">Period</Data></Cell><Cell><Data ss:Type="String">${xmlEsc(from)} to ${xmlEsc(to)}</Data></Cell></Row>
      <Row><Cell><Data ss:Type="String">Total Income</Data></Cell><Cell><Data ss:Type="Number">${inc}</Data></Cell></Row>
      <Row><Cell><Data ss:Type="String">Total Expense</Data></Cell><Cell><Data ss:Type="Number">${exp}</Data></Cell></Row>
      <Row ss:StyleID="bold"><Cell><Data ss:Type="String">Net Cashflow</Data></Cell><Cell><Data ss:Type="Number">${round2(inc - exp)}</Data></Cell></Row>
      <Row ss:StyleID="bold"><Cell><Data ss:Type="String">Current Total Balance</Data></Cell><Cell><Data ss:Type="Number">${round2(S().getTotalBalance())}</Data></Cell></Row>
    </Table>
  </Worksheet>
  <Worksheet ss:Name="Wallets">
    <Table>
      <Row ss:StyleID="hdr">
        <Cell><Data ss:Type="String">Wallet</Data></Cell>
        <Cell><Data ss:Type="String">Opening Balance</Data></Cell>
        <Cell><Data ss:Type="String">Current Balance</Data></Cell>
      </Row>
      ${walRowsXml}
    </Table>
  </Worksheet>
</Workbook>`;

    saveOrShareTextFile(`OrthoLipi_Excel_${from}_to_${to}.xls`, xml, 'application/vnd.ms-excel;charset=utf-8');
    U().toast(L('মাল্টি-শিট Excel ফাইল ডাউনলোড হয়েছে', 'Multi-sheet Excel file downloaded'));
  }

  function exportUtf8Csv(rangeKey, customFrom, customTo, walletFilter) {
    const { list, from, to } = getExportTransactions(rangeKey, customFrom, customTo, walletFilter);
    const esc = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const rows = [['Date', 'Type', 'Category', 'Wallet', 'Amount', 'Note'].map(esc).join(',')];
    list.forEach((t) => {
      const cat = t.type === 'transfer' ? 'Transfer' : ((S().getCategory(t.categoryId) || {}).name || '');
      const wal = (S().getWallet(t.walletId) || {}).name || '';
      rows.push([t.date, t.type, cat, wal, U().safeNum(t.amount), t.note || ''].map(esc).join(','));
    });
    saveOrShareTextFile(`OrthoLipi_CSV_${from}_to_${to}.csv`, '\uFEFF' + rows.join('\r\n'), 'text/csv;charset=utf-8');
    U().toast(L('CSV ফাইল ডাউনলোড হয়েছে', 'CSV downloaded'));
  }

  function openExportStudioModal() {
    const wallets = S().getAccountWallets();
    const today = U().todayISO();
    const monthStart = `${U().currentMonthKey()}-01`;

    U().openModal(L('ব্যাংক PDF ও Excel এক্সপোর্ট স্টুডিও', 'Bank PDF & Excel Export'), `
      <div class="v30-ce-wrap no-translate">
        <div class="v30-ce-card">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${L('সময়সীমা', 'Period')}</label>
              <select id="v30-ex-range" class="form-control">
                <option value="month">${L('এই মাস', 'This Month')}</option>
                <option value="last_month">${L('গত মাস', 'Last Month')}</option>
                <option value="90d">${L('গত ৩ মাস', 'Last 3 Months')}</option>
                <option value="year">${L('চলতি বছর', 'This Year')}</option>
                <option value="all">${L('সব সময়', 'All Time')}</option>
                <option value="custom">${L('কাস্টম তারিখ', 'Custom Range')}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${L('ওয়ালেট', 'Wallet')}</label>
              <select id="v30-ex-wal" class="form-control">
                <option value="all">${L('সব ওয়ালেট', 'All Wallets')}</option>
                ${wallets.map((w) => `<option value="${w.id}">${U().escapeHtml(w.name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div id="v30-ex-custom-dates" class="form-row hidden">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">${L('শুরু', 'From')}</label>
              <input type="date" id="v30-ex-from" class="form-control" value="${monthStart}" />
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">${L('শেষ', 'To')}</label>
              <input type="date" id="v30-ex-to" class="form-control" value="${today}" />
            </div>
          </div>
        </div>

        <button type="button" class="v30-exp-card" id="v30-ex-pdf-btn">
          <div class="v30-exp-ico" style="background:rgba(239,68,68,0.14);color:#ef4444;">${svg('printer')}</div>
          <div style="flex:1;">
            <div style="font-weight:700;font-size:0.92rem;">${L('ব্যাংক-স্টাইল অফিসিয়াল PDF স্টেটমেন্ট', 'Bank-Style Official PDF Statement')}</div>
            <div class="setting-sub">${L('A4 প্রিন্ট ও Save as PDF (রানিং ব্যালেন্স ও সামারিসহ)', 'A4 statement with running balance & breakdown')}</div>
          </div>
        </button>

        <button type="button" class="v30-exp-card" id="v30-ex-xls-btn">
          <div class="v30-exp-ico" style="background:rgba(16,185,129,0.14);color:#10b981;">${svg('table')}</div>
          <div style="flex:1;">
            <div style="font-weight:700;font-size:0.92rem;">${L('মাল্টি-শিট Excel ওয়ার্কবুক (.xls)', 'Multi-Sheet Excel Workbook (.xls)')}</div>
            <div class="setting-sub">${L('Transactions, Summary ও Wallets—৩টি আলাদা শিট (বাংলা UTF-8)', '3 separate sheets for MS Excel & Google Sheets')}</div>
          </div>
        </button>

        <button type="button" class="v30-exp-card" id="v30-ex-csv-btn">
          <div class="v30-exp-ico" style="background:rgba(59,130,246,0.14);color:#3b82f6;">${svg('fileText')}</div>
          <div style="flex:1;">
            <div style="font-weight:700;font-size:0.92rem;">${L('হালকা CSV ফাইল (.csv)', 'Clean CSV File (.csv)')}</div>
            <div class="setting-sub">${L('বাংলা অক্ষর ঠিক রেখে যেকোনো স্প্রেডশিটে ওপেন হবে', 'UTF-8 BOM compatible with Excel')}</div>
          </div>
        </button>
      </div>
    `);

    const rSel = document.getElementById('v30-ex-range');
    rSel.onchange = () => {
      document.getElementById('v30-ex-custom-dates').classList.toggle('hidden', rSel.value !== 'custom');
    };
    const getArgs = () => [
      rSel.value,
      document.getElementById('v30-ex-from').value,
      document.getElementById('v30-ex-to').value,
      document.getElementById('v30-ex-wal').value
    ];

    document.getElementById('v30-ex-pdf-btn').onclick = () => exportBankStatementPDF(...getArgs());
    document.getElementById('v30-ex-xls-btn').onclick = () => exportExcelWorkbook(...getArgs());
    document.getElementById('v30-ex-csv-btn').onclick = () => exportUtf8Csv(...getArgs());
  }

  /* =========================================================
     4. DECOY PIN MODE & WRONG-PIN LOCKOUT GUARD
     ========================================================= */
  let isDecoyActive = false;
  let lockoutTimer = null;

  function getLockoutState() {
    try {
      const s = JSON.parse(localStorage.getItem(LOCKOUT_KEY) || 'null');
      return (s && typeof s === 'object') ? { fails: Number(s.fails || 0), until: Number(s.until || 0) } : { fails: 0, until: 0 };
    } catch (_) {
      return { fails: 0, until: 0 };
    }
  }

  function saveLockoutState(st) {
    localStorage.setItem(LOCKOUT_KEY, JSON.stringify(st));
  }

  function enterDecoyMode() {
    isDecoyActive = true;
    const accId = S().activeAccountId || 'acc_personal';
    const today = U().todayISO();
    const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    /* Replace ONLY in-memory State (real IndexedDB remains 100% untouched & safe!) */
    S().wallets = [
      { id: 'decoy_cash', accountId: accId, name: isEn() ? 'Cash' : 'নগদ টাকা', icon: 'svg:wallet', initialBalance: 650 },
      { id: 'decoy_mob', accountId: accId, name: 'bKash', icon: 'svg:mobile', initialBalance: 420 }
    ];
    S().transactions = [
      { id: 'd_tx1', accountId: accId, type: 'expense', amount: 45, categoryId: 'cat_exp_food', walletId: 'decoy_cash', date: today, note: isEn() ? 'Tea & snacks' : 'চা ও নাস্তা', createdAt: new Date().toISOString() },
      { id: 'd_tx2', accountId: accId, type: 'expense', amount: 60, categoryId: 'cat_exp_transport', walletId: 'decoy_cash', date: yest, note: isEn() ? 'Rickshaw fare' : 'রিকশা ভাড়া', createdAt: new Date(Date.now() - 86400000).toISOString() },
      { id: 'd_tx3', accountId: accId, type: 'income', amount: 500, categoryId: 'cat_inc_family', walletId: 'decoy_mob', date: yest, note: isEn() ? 'Pocket money' : 'হাতখরচ', createdAt: new Date(Date.now() - 90000000).toISOString() }
    ];
    S().debts = [];
    S().savings = [];
    S().budgets = [];
    S().notes = [];

    if (App.UI) App.UI.refreshAll();
  }

  function installHardenedPinLock() {
    if (!App.UI || typeof App.UI.initPinLock !== 'function' || App.UI._v30PinHardened) return;
    App.UI._v30PinHardened = true;
    const origPinLock = App.UI.initPinLock.bind(App.UI);

    App.UI.initPinLock = function () {
      origPinLock();
      const overlay = document.getElementById('pin-lock-screen');
      const keypad = document.getElementById('pin-keypad');
      const errEl = document.getElementById('pin-error');
      if (!overlay || overlay.classList.contains('hidden') || !keypad) return;

      const dots = () => document.querySelectorAll('#pin-dots .pin-dot');
      let buf = '';

      const updateDots = () => dots().forEach((d, idx) => d.classList.toggle('filled', idx < buf.length));
      const renderLockoutUI = () => {
        if (lockoutTimer) { clearInterval(lockoutTimer); lockoutTimer = null; }
        const st = getLockoutState();
        const remMs = st.until - Date.now();
        let box = document.getElementById('v30-pin-lockout-box');
        if (remMs <= 0) {
          if (box) box.remove();
          keypad.style.opacity = '1';
          keypad.style.pointerEvents = 'auto';
          return false;
        }
        if (!box) {
          box = document.createElement('div');
          box.id = 'v30-pin-lockout-box';
          box.className = 'v30-lockout-box no-translate';
          errEl.insertAdjacentElement('beforebegin', box);
        }
        keypad.style.opacity = '0.4';
        keypad.style.pointerEvents = 'none';
        const tick = () => {
          const leftSec = Math.max(0, Math.ceil((getLockoutState().until - Date.now()) / 1000));
          if (leftSec <= 0) {
            clearInterval(lockoutTimer);
            lockoutTimer = null;
            if (box) box.remove();
            keypad.style.opacity = '1';
            keypad.style.pointerEvents = 'auto';
            errEl.textContent = '';
          } else {
            box.textContent = isEn()
              ? `Too many attempts — wait ${leftSec}s`
              : `অনেকবার ভুল পিন — ${U().toDigits(leftSec)} সেকেন্ড অপেক্ষা করুন`;
          }
        };
        tick();
        lockoutTimer = setInterval(tick, 500);
        return true;
      };

      renderLockoutUI();

      keypad.onclick = async (e) => {
        if (getLockoutState().until > Date.now()) return;
        const btn = e.target.closest('.pin-key');
        if (!btn) return;
        U().haptic(8);
        const key = btn.getAttribute('data-key');
        errEl.textContent = '';

        if (key === 'clear') buf = '';
        else if (key === 'back') buf = buf.slice(0, -1);
        else if (buf.length < 4) buf += key;
        updateDots();

        if (buf.length === 4) {
          const realPin = String(S().settings.pinCode || '');
          const decoyEnabled = Boolean(S().settings.decoyPinEnabled);
          const decoyPin = String(S().settings.decoyPinCode || '');

          if (buf === realPin) {
            saveLockoutState({ fails: 0, until: 0 });
            overlay.classList.add('hidden');
            overlay.setAttribute('aria-hidden', 'true');
            buf = '';
            updateDots();
            if (isDecoyActive) {
              isDecoyActive = false;
              await S().loadAll();
              App.UI.refreshAll();
            }
          } else if (decoyEnabled && /^\d{4}$/.test(decoyPin) && decoyPin !== realPin && buf === decoyPin) {
            saveLockoutState({ fails: 0, until: 0 });
            overlay.classList.add('hidden');
            overlay.setAttribute('aria-hidden', 'true');
            buf = '';
            updateDots();
            enterDecoyMode();
          } else {
            U().haptic(35);
            const cur = getLockoutState();
            const fails = cur.fails + 1;
            let until = 0;
            if (fails >= 5) {
              const penaltySec = fails >= 8 ? 120 : 30;
              until = Date.now() + (penaltySec * 1000);
            }
            saveLockoutState({ fails, until });
            buf = '';
            setTimeout(updateDots, 150);
            if (until > Date.now()) {
              renderLockoutUI();
            } else {
              const leftTries = Math.max(1, 5 - fails);
              if (typeof window.__recordSecAudit === 'function') {
                window.__recordSecAudit('pin_fail', isEn() ? `Wrong PIN attempt (${leftTries} left)` : `ভুল পিন চেষ্টা (${leftTries} সুযোগ বাকি)`);
              }
              errEl.textContent = isEn()
                ? `Incorrect PIN (${leftTries} attempts left)`
                : `পিন সঠিক নয় (${U().toDigits(leftTries)} বার সুযোগ বাকি)`;
            }
          }
        }
      };
    };
  }

  function openDecoyPinModal() {
    const st = S().settings || {};
    if (!st.pinEnabled || !/^\d{4}$/.test(String(st.pinCode || ''))) {
      U().toast(L('ডিকয় পিন চালু করতে আগে মূল ৪ সংখ্যার সিকিউরিটি পিন চালু করুন', 'Enable main 4-digit PIN lock first'));
      if (App.Tools && App.Tools.openPinSettingsModal) App.Tools.openPinSettingsModal();
      return;
    }

    U().openModal(L('ডিকয় পিন (ছদ্ম ভল্ট মোড)', 'Decoy PIN (Dummy Vault)'), `
      <div class="v30-ce-wrap no-translate">
        <div class="v30-ce-card">
          <div style="font-weight:700;font-size:0.9rem;margin-bottom:4px;">${L('কীভাবে কাজ করে?', 'How it works')}</div>
          <div class="setting-sub">${L('কেউ জোর করে অ্যাপ খুলতে চাইলে এই ডিকয় পিন দিলে আপনার আসল সব ব্যালেন্স ও লেনদেন গোপন থেকে একটি সাধারণ ডেমো হিসাব খুলবে। পরবর্তীতে মূল পিন দিলেই আপনার আসল হিসাব ফিরে আসবে।', 'Entering this alternate PIN opens a harmless dummy ledger while keeping your real balances untouched. Unlock with your real PIN anytime to return.')}</div>
        </div>
        <form id="v30-decoy-form" class="v30-ce-card">
          <div class="setting-row" style="padding:0 0 10px;">
            <div>
              <div class="setting-title">${L('ডিকয় পিন সক্রিয় রাখুন', 'Enable Decoy PIN')}</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="v30-decoy-on" ${st.decoyPinEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="form-group" style="margin-top:10px;">
            <label class="form-label">${L('৪ সংখ্যার ডিকয় পিন (মূল পিন থেকে ভিন্ন)', '4-Digit Decoy PIN (different from main PIN)')}</label>
            <input type="password" inputmode="numeric" maxlength="4" id="v30-decoy-code" class="form-control" placeholder="e.g. 0000" value="${U().escapeHtml(st.decoyPinCode || '')}" />
          </div>
          <button type="submit" class="btn btn-primary btn-block">${L('সেভ করুন', 'Save Decoy PIN')}</button>
        </form>
      </div>
    `);

    document.getElementById('v30-decoy-form').onsubmit = async (e) => {
      e.preventDefault();
      const on = document.getElementById('v30-decoy-on').checked;
      const code = document.getElementById('v30-decoy-code').value.trim();
      if (on) {
        if (!/^\d{4}$/.test(code)) { U().toast(L('সঠিক ৪ সংখ্যার পিন লিখুন', 'Enter a valid 4-digit PIN')); return; }
        if (code === String(st.pinCode)) { U().toast(L('ডিকয় পিন অবশ্যই মূল পিন থেকে ভিন্ন হতে হবে', 'Decoy PIN must differ from main PIN')); return; }
      }
      await S().saveSetting('decoyPinEnabled', on);
      if (code) await S().saveSetting('decoyPinCode', code);
      U().toast(on ? L('ডিকয় পিন চালু হয়েছে', 'Decoy PIN enabled') : L('ডিকয় পিন বন্ধ করা হয়েছে', 'Decoy PIN disabled'));
      U().closeModal();
    };
  }

  /* =========================================================
     5. OFFLINE PHONE-TO-PHONE TRANSFER (PURE-JS QR + .OLPAK)
     ========================================================= */
  /* Minimal self-contained Reed-Solomon GF(256) QR Code Encoder (Byte Mode, Version 1-10, EC Level L) */
  const QR = (function () {
    const EXP = new Uint8Array(512);
    const LOG = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i += 1) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];

    const gfMul = (a, b) => (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
    function rsPoly(deg) {
      let p = [1];
      for (let i = 0; i < deg; i += 1) {
        const next = new Array(p.length + 1).fill(0);
        for (let j = 0; j < p.length; j += 1) {
          next[j] ^= p[j];
          next[j + 1] ^= gfMul(p[j], EXP[i]);
        }
        p = next;
      }
      return p;
    }
    function rsEncode(data, ecLen) {
      const gen = rsPoly(ecLen);
      const res = new Uint8Array(data.length + ecLen);
      res.set(data);
      for (let i = 0; i < data.length; i += 1) {
        const coef = res[i];
        if (coef !== 0) {
          for (let j = 1; j < gen.length; j += 1) {
            res[i + j] ^= gfMul(gen[j], coef);
          }
        }
      }
      return res.slice(data.length);
    }

    /* Version specs (EC Level L): [version, totalCodewords, ecPerBlock, blocksG1, dataG1, blocksG2, dataG2, alignPos] */
    const VER = [
      null,
      [1, 26, 7, 1, 19, 0, 0, []],
      [2, 44, 10, 1, 34, 0, 0, [6, 18]],
      [3, 70, 15, 1, 55, 0, 0, [6, 22]],
      [4, 100, 20, 1, 80, 0, 0, [6, 26]],
      [5, 134, 26, 1, 108, 0, 0, [6, 30]],
      [6, 172, 18, 2, 68, 0, 0, [6, 34]],
      [7, 196, 20, 2, 78, 0, 0, [6, 22, 38]],
      [8, 242, 24, 2, 97, 0, 0, [6, 24, 42]],
      [9, 292, 30, 2, 116, 0, 0, [6, 26, 46]],
      [10, 346, 18, 2, 68, 2, 69, [6, 28, 50]]
    ];

    function makeMatrix(text) {
      const bytes = new TextEncoder().encode(text);
      let spec = null;
      for (let v = 1; v < VER.length; v += 1) {
        const cap = VER[v][3] * VER[v][4] + VER[v][5] * VER[v][6];
        const hdrBytes = v >= 10 ? 3 : 2;
        if (bytes.length + hdrBytes <= cap) { spec = VER[v]; break; }
      }
      if (!spec) return null;

      const [ver, , ecLen, b1, d1, b2, d2, align] = spec;
      const totalData = b1 * d1 + b2 * d2;
      const bits = [];
      const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i -= 1) bits.push((val >> i) & 1); };
      pushBits(4, 4); // Byte mode
      pushBits(bytes.length, ver >= 10 ? 16 : 8);
      for (let i = 0; i < bytes.length; i += 1) pushBits(bytes[i], 8);
      for (let i = 0; i < 4 && bits.length < totalData * 8; i += 1) bits.push(0);
      while (bits.length % 8 !== 0) bits.push(0);

      const dataCw = [];
      for (let i = 0; i < bits.length; i += 8) {
        let b = 0;
        for (let j = 0; j < 8; j += 1) b = (b << 1) | bits[i + j];
        dataCw.push(b);
      }
      let padToggle = 0;
      while (dataCw.length < totalData) {
        dataCw.push(padToggle % 2 === 0 ? 0xec : 0x11);
        padToggle += 1;
      }

      const dataBlocks = [];
      const ecBlocks = [];
      let offset = 0;
      for (let i = 0; i < b1; i += 1) {
        const blk = dataCw.slice(offset, offset + d1);
        dataBlocks.push(blk); ecBlocks.push(rsEncode(blk, ecLen)); offset += d1;
      }
      for (let i = 0; i < b2; i += 1) {
        const blk = dataCw.slice(offset, offset + d2);
        dataBlocks.push(blk); ecBlocks.push(rsEncode(blk, ecLen)); offset += d2;
      }

      const finalCw = [];
      const maxD = Math.max(d1, d2);
      for (let i = 0; i < maxD; i += 1) {
        for (let b = 0; b < dataBlocks.length; b += 1) if (i < dataBlocks[b].length) finalCw.push(dataBlocks[b][i]);
      }
      for (let i = 0; i < ecLen; i += 1) {
        for (let b = 0; b < ecBlocks.length; b += 1) finalCw.push(ecBlocks[b][i]);
      }

      const size = ver * 4 + 17;
      const mat = Array.from({ length: size }, () => new Int8Array(size));
      const func = Array.from({ length: size }, () => new Uint8Array(size));

      const setMod = (r, c, val, isFunc = true) => {
        if (r < 0 || c < 0 || r >= size || c >= size) return;
        mat[r][c] = val ? 1 : 0;
        if (isFunc) func[r][c] = 1;
      };
      const drawFinder = (r0, c0) => {
        for (let r = -1; r <= 7; r += 1) {
          for (let c = -1; c <= 7; c += 1) {
            const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
            const dark = inside && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
            setMod(r0 + r, c0 + c, dark);
          }
        }
      };
      drawFinder(0, 0);
      drawFinder(0, size - 7);
      drawFinder(size - 7, 0);

      for (let i = 8; i < size - 8; i += 1) {
        setMod(6, i, i % 2 === 0);
        setMod(i, 6, i % 2 === 0);
      }
      setMod(size - 8, 8, true);

      for (let i = 0; i < align.length; i += 1) {
        for (let j = 0; j < align.length; j += 1) {
          const ar = align[i];
          const ac = align[j];
          if (func[ar][ac]) continue;
          for (let dr = -2; dr <= 2; dr += 1) {
            for (let dc = -2; dc <= 2; dc += 1) {
              setMod(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
            }
          }
        }
      }

      /* Reserve format & version info cells */
      for (let i = 0; i < 9; i += 1) { func[8][i] = 1; func[i][8] = 1; }
      for (let i = 0; i < 8; i += 1) { func[8][size - 1 - i] = 1; func[size - 1 - i][8] = 1; }
      if (ver >= 7) {
        let rem = ver;
        for (let i = 0; i < 12; i += 1) rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
        const vbits = (ver << 12) | rem;
        for (let i = 0; i < 18; i += 1) {
          const bit = (vbits >> i) & 1;
          const a = Math.floor(i / 3);
          const b = size - 11 + (i % 3);
          setMod(a, b, bit); setMod(b, a, bit);
        }
      }

      /* Place data bits with Mask 0 ((r + c) % 2 === 0) */
      let bitIdx = 0;
      const totalBits = finalCw.length * 8;
      let up = true;
      for (let col = size - 1; col >= 1; col -= 2) {
        if (col === 6) col = 5;
        for (let step = 0; step < size; step += 1) {
          const row = up ? (size - 1 - step) : step;
          for (let dx = 0; dx < 2; dx += 1) {
            const c = col - dx;
            if (func[row][c]) continue;
            let bit = 0;
            if (bitIdx < totalBits) {
              bit = (finalCw[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
              bitIdx += 1;
            }
            if ((row + c) % 2 === 0) bit ^= 1;
            mat[row][c] = bit;
          }
        }
        up = !up;
      }

      /* Write Format Info for EC Level L (01) + Mask 0 (000) -> 0x77c4 */
      const fmt = 0x77c4;
      for (let i = 0; i <= 5; i += 1) setMod(8, i, (fmt >> i) & 1);
      setMod(8, 7, (fmt >> 6) & 1);
      setMod(8, 8, (fmt >> 7) & 1);
      setMod(7, 8, (fmt >> 8) & 1);
      for (let i = 9; i < 15; i += 1) setMod(14 - i, 8, (fmt >> i) & 1);
      for (let i = 0; i < 8; i += 1) setMod(size - 1 - i, 8, (fmt >> i) & 1);
      for (let i = 8; i < 15; i += 1) setMod(8, size - 15 + i, (fmt >> i) & 1);
      return mat;
    }

    function drawToCanvas(canvas, text) {
      const mat = makeMatrix(text);
      if (!mat || !canvas) return false;
      const n = mat.length;
      const scale = Math.max(3, Math.floor(204 / (n + 4)));
      const quiet = 2;
      const px = (n + quiet * 2) * scale;
      canvas.width = px;
      canvas.height = px;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, px, px);
      ctx.fillStyle = '#0f172a';
      for (let r = 0; r < n; r += 1) {
        for (let c = 0; c < n; c += 1) {
          if (mat[r][c]) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
      return true;
    }

    return { drawToCanvas };
  })();

  function encodeCompactTransfer(txList) {
    /* Ultra-compact format for QR: OLQ1|<base64 JSON array of [date, typeChar, amt, catId, walId, note]> */
    const arr = txList.slice(0, 12).map((t) => [
      t.date || U().todayISO(),
      t.type === 'income' ? 'i' : (t.type === 'transfer' ? 't' : 'e'),
      round2(U().safeNum(t.amount)),
      t.type === 'transfer' ? (t.toWalletId || '') : (t.categoryId || ''),
      t.walletId || '',
      String(t.note || '').slice(0, 24)
    ]);
    const json = JSON.stringify(arr);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    return 'OLQ1|' + btoa(bin);
  }

  async function importCompactTransferCode(rawCode) {
    const txt = String(rawCode || '').trim();
    if (!txt.startsWith('OLQ1|')) throw new Error('INVALID_QR');
    const b64 = txt.slice(5);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    const arr = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(arr) || !arr.length) throw new Error('INVALID_QR');

    const wallets = S().getAccountWallets();
    const defWal = (wallets[0] && wallets[0].id) || 'wal_cash';
    let added = 0;
    for (let i = 0; i < arr.length; i += 1) {
      if (!Array.isArray(arr[i])) continue;
      const [date, tc, amt, catOrToWal, walId, note] = arr[i];
      const numAmt = round2(U().safeNum(amt));
      if (numAmt <= 0) continue;
      let type = tc === 'i' ? 'income' : (tc === 't' ? 'transfer' : 'expense');
      const useWal = wallets.some((w) => w.id === walId) ? walId : defWal;
      let toWal = '';
      if (type === 'transfer') {
        const destMatch = wallets.find((w) => w.id === catOrToWal && w.id !== useWal)
          || wallets.find((w) => w.id !== useWal);
        if (destMatch) {
          toWal = destMatch.id;
        } else {
          /* Only 1 wallet exists: avoid vanishing balance by recording as expense with note */
          type = 'expense';
        }
      }
      await App.Core.saveTransaction({
        id: U().uid('tx'),
        accountId: S().activeAccountId,
        type,
        amount: numAmt,
        categoryId: type === 'transfer' ? '' : (catOrToWal || (type === 'income' ? 'cat_inc_other' : 'cat_exp_other')),
        walletId: useWal,
        toWalletId: toWal,
        date: date || U().todayISO(),
        note: note || '',
        tags: [],
        receiptImage: '',
        createdAt: new Date(Date.now() + i).toISOString()
      });
      added += 1;
    }
    if (App.UI) App.UI.refreshAll();
    return added;
  }

  async function exportOfflineTransferFile() {
    const exported = await DB().exportAllData();
    const packet = {
      app: 'OrthoLipi_Transfer_v3',
      exportedAt: new Date().toISOString(),
      data: exported.data
    };
    saveOrShareTextFile(`OrthoLipi_Transfer_${U().todayISO()}.olpak`, JSON.stringify(packet), 'application/json');
    U().toast(L('অফলাইন ট্রান্সফার ফাইল (.olpak) তৈরি হয়েছে', 'Offline transfer package (.olpak) downloaded'));
  }

  async function importOfflineTransferFile(file) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const data = parsed && parsed.data ? parsed.data : null;
    if (!data || typeof data !== 'object') throw new Error('BAD_FILE');

    if (App.CloudSync && typeof App.CloudSync.mergeVaultSnapshots === 'function') {
      const localExport = await DB().exportAllData();
      const merged = App.CloudSync.mergeVaultSnapshots({ data: localExport.data, tombstones: {} }, { data, tombstones: {} });
      await DB().importAllData({ app: 'HisabPro', version: 4, data: merged.mergedData });
    } else {
      await DB().importAllData({ app: 'HisabPro', version: 4, data });
    }
    await S().loadAll();
    try { if (App.Mess && typeof App.Mess.resetState === 'function') App.Mess.resetState(); } catch (_) {}
    try { if (App.Tuition && typeof App.Tuition.resetState === 'function') App.Tuition.resetState(); } catch (_) {}
    try { if (App.Finance && typeof App.Finance.resetState === 'function') App.Finance.resetState(); } catch (_) {}
    try { if (App.SmartFinance && typeof App.SmartFinance.resetState === 'function') App.SmartFinance.resetState(); } catch (_) {}
    if (App.UI) {
      App.UI.applyTheme();
      App.UI.refreshAll();
    }
    if (App.Design && typeof App.Design.refreshAccountUI === 'function') {
      App.Design.refreshAccountUI();
    }
    return true;
  }

  function openOfflineTransferModal(tab = 'send') {
    const recentTx = S().getAccountTransactions().slice(0, 6);
    const qrPayload = recentTx.length ? encodeCompactTransfer(recentTx) : '';
    const fitsQr = qrPayload && qrPayload.length <= 250;

    U().openModal(L('অফলাইন ফোন-টু-ফোন ট্রান্সফার', 'Offline Phone-to-Phone Transfer'), `
      <div class="v30-ce-wrap no-translate">
        <div class="v30-ce-tabs">
          <button type="button" class="v30-ce-tab ${tab === 'send' ? 'active' : ''}" id="v30-tr-send">${L('পাঠান (QR / ফাইল)', 'Send')}</button>
          <button type="button" class="v30-ce-tab ${tab === 'recv' ? 'active' : ''}" id="v30-tr-recv">${L('গ্রহণ করুন', 'Receive')}</button>
        </div>

        ${tab === 'send' ? `
          <div class="v30-qr-stage">
            <div style="font-weight:700;font-size:0.88rem;">${L('সাম্প্রতিক লেনদেন QR কোড', 'Quick Offline QR Transfer')}</div>
            ${fitsQr ? `
              <div class="v30-qr-frame"><canvas id="v30-qr-canvas"></canvas></div>
              <div class="setting-sub" style="text-align:center;">${L(`সর্বশেষ ${U().toDigits(recentTx.length)}টি লেনদেন QR-এ যুক্ত আছে—অন্য ফোনে স্ক্যান বা কোড পেস্ট করুন।`, `Contains latest ${recentTx.length} transactions — scan or copy transfer code.`)}</div>
              <button type="button" class="btn btn-secondary btn-sm" id="v30-qr-copy-code">${svg('copy')} <span>${L('ট্রান্সফার কোড কপি', 'Copy Transfer Code')}</span></button>
            ` : `<div class="setting-sub" style="text-align:center;">${L('QR তৈরি করতে কমপক্ষে ১টি লেনদেন থাকতে হবে, অথবা নিচের .olpak ফাইল পাঠান।', 'Add a transaction for QR, or use full .olpak file transfer below.')}</div>`}
          </div>

          <div class="v30-ce-card">
            <div style="font-weight:700;font-size:0.9rem;margin-bottom:3px;">${L('সম্পূর্ণ ডেটাবেস অফলাইন ট্রান্সফার (.olpak)', 'Full Offline Package (.olpak)')}</div>
            <div class="setting-sub" style="margin-bottom:10px;">${L('ইন্টারনেট ছাড়াই Bluetooth / Nearby Share দিয়ে সব হিসাব, মেস, টিউশন ও রিসিট অন্য ফোনে পাঠান।', 'Transfer your entire database over Bluetooth or Nearby Share without internet.')}</div>
            <button type="button" class="btn btn-primary btn-block btn-sm" id="v30-tr-export-pak">${svg('download')} <span>${L('.olpak ফাইল তৈরি করুন', 'Generate .olpak File')}</span></button>
          </div>
        ` : `
          <div class="v30-ce-card">
            <div style="font-weight:700;font-size:0.9rem;margin-bottom:6px;">${L('QR ছবি স্ক্যান বা কোড পেস্ট করুন', 'Scan QR Image or Paste Code')}</div>
            <textarea id="v30-tr-code-in" class="v30-code-ta" placeholder="OLQ1|..."></textarea>
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button type="button" class="btn btn-primary btn-sm" style="flex:1;" id="v30-tr-import-code">${L('কোড থেকে ইম্পোর্ট', 'Import Code')}</button>
              <label class="btn btn-secondary btn-sm" style="cursor:pointer;display:inline-flex;align-items:center;gap:5px;">
                ${svg('camera')} <span>${L('QR ছবি', 'QR Image')}</span>
                <input type="file" id="v30-tr-qr-img" accept="image/*" style="display:none;" />
              </label>
            </div>
          </div>

          <div class="v30-ce-card">
            <div style="font-weight:700;font-size:0.9rem;margin-bottom:4px;">${L('সম্পূর্ণ .olpak ফাইল মার্জ করুন', 'Merge .olpak File')}</div>
            <div class="setting-sub" style="margin-bottom:10px;">${L('আগের ডেটা না মুছেই অন্য ফোনের হিসাব স্মার্টলি একসাথে যুক্ত হবে।', 'Smartly merges incoming records with your current phone data.')}</div>
            <label class="btn btn-primary btn-block btn-sm" style="cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;">
              ${svg('upload')} <span>${L('.olpak ফাইল বেছে নিন', 'Select .olpak File')}</span>
              <input type="file" id="v30-tr-pak-in" accept=".olpak,.json,application/json" style="display:none;" />
            </label>
          </div>
        `}
      </div>
    `);

    document.getElementById('v30-tr-send').onclick = () => openOfflineTransferModal('send');
    document.getElementById('v30-tr-recv').onclick = () => openOfflineTransferModal('recv');

    if (tab === 'send') {
      const cvs = document.getElementById('v30-qr-canvas');
      if (cvs && fitsQr) QR.drawToCanvas(cvs, qrPayload);
      const cpBtn = document.getElementById('v30-qr-copy-code');
      if (cpBtn) cpBtn.onclick = async () => {
        await copyTextQuick(qrPayload);
        U().toast(L('ট্রান্সফার কোড কপি হয়েছে', 'Transfer code copied'));
      };
      document.getElementById('v30-tr-export-pak').onclick = () => exportOfflineTransferFile();
    } else {
      document.getElementById('v30-tr-import-code').onclick = async () => {
        try {
          const cnt = await importCompactTransferCode(document.getElementById('v30-tr-code-in').value);
          U().closeModal();
          U().toast(isEn() ? `Imported ${cnt} transactions` : `${U().toDigits(cnt)}টি লেনদেন যুক্ত হয়েছে`);
        } catch (_) {
          U().toast(L('সঠিক OLQ1 ট্রান্সফার কোড দিন', 'Invalid transfer code'));
        }
      };

      const qrImgInp = document.getElementById('v30-tr-qr-img');
      if (qrImgInp) {
        qrImgInp.onchange = async (e) => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          if (typeof window.BarcodeDetector !== 'function') {
            U().toast(L('এই ব্রাউজারে অটো QR রিডার নেই—ট্রান্সফার কোড পেস্ট করুন', 'Use Paste Transfer Code on this browser'));
            return;
          }
          try {
            const det = new window.BarcodeDetector({ formats: ['qr_code'] });
            const bmp = await createImageBitmap(f);
            const res = await det.detect(bmp);
            if (res && res[0] && res[0].rawValue) {
              document.getElementById('v30-tr-code-in').value = res[0].rawValue;
              U().toast(L('QR কোড শনাক্ত হয়েছে—এবার ইম্পোর্ট চাপুন', 'QR detected — tap Import'));
            } else {
              U().toast(L('ছবিতে QR কোড পাওয়া যায়নি', 'No QR code found in image'));
            }
          } catch (_) {
            U().toast(L('QR পড়া যায়নি—কোড পেস্ট করে চেষ্টা করুন', 'Could not read QR — paste code instead'));
          }
        };
      }

      const pakInp = document.getElementById('v30-tr-pak-in');
      if (pakInp) {
        pakInp.onchange = async (e) => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          try {
            await importOfflineTransferFile(f);
            U().closeModal();
            U().toast(L('সব ডেটা সফলভাবে মার্জ হয়েছে', 'All data merged seamlessly'));
          } catch (_) {
            U().toast(L('সঠিক .olpak ফাইল নির্বাচন করুন', 'Invalid .olpak file'));
          }
        };
      }
    }
  }

  /* =========================================================
     6. UI HOOKS (TOOLS TAB, REPORTS TAB & SECURITY SETTINGS)
     ========================================================= */
  function injectCollabToolsSection() {
    const toolsView = document.getElementById('view-tools');
    if (!toolsView || document.getElementById('v30-collab-tools-section')) return;

    const sec = document.createElement('div');
    sec.id = 'v30-collab-tools-section';
    sec.className = 'no-translate';
    sec.style.marginTop = '16px';
    sec.innerHTML = `
      <div class="section-header" style="margin-top:0;">
        <span class="section-title">${L('কোলাবরেশন, এক্সপোর্ট ও ট্রান্সফার', 'Collaboration, Export & Transfer')}</span>
      </div>
      <div class="tools-grid">
        <button type="button" class="tool-tile" onclick="App.CollabExport.openLiveSyncHubModal()">
          <div class="tool-tile-icon" style="background:rgba(16,185,129,0.14);color:#10b981;">${svg('users')}</div>
          <div class="tool-tile-title">${L('লাইভ রুম ও ট্যুর', 'Live Mess & Tour')}</div>
          <div class="tool-tile-sub">${L('৬-অক্ষর কোডে লাইভ সিঙ্ক', 'Sync live with room code')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.CollabExport.openDueRemindersModal()">
          <div class="tool-tile-icon" style="background:rgba(22,163,74,0.14);color:#16a34a;">${svg('send')}</div>
          <div class="tool-tile-title">${L('বকেয়া রিমাইন্ডার', 'Due Reminders')}</div>
          <div class="tool-tile-sub">${L('১-ট্যাপ WhatsApp রিমাইন্ডার', '1-tap WhatsApp reminders')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.CollabExport.openExportStudioModal()">
          <div class="tool-tile-icon" style="background:rgba(239,68,68,0.14);color:#ef4444;">${svg('printer')}</div>
          <div class="tool-tile-title">${L('ব্যাংক PDF ও Excel', 'Bank PDF & Excel')}</div>
          <div class="tool-tile-sub">${L('অফিশিয়াল স্টেটমেন্ট ও .xls', 'Official statement & .xls')}</div>
        </button>
        <button type="button" class="tool-tile" onclick="App.CollabExport.openOfflineTransferModal()">
          <div class="tool-tile-icon" style="background:rgba(59,130,246,0.14);color:#3b82f6;">${svg('qr')}</div>
          <div class="tool-tile-title">${L('অফলাইন QR ট্রান্সফার', 'Offline Transfer')}</div>
          <div class="tool-tile-sub">${L('QR ও .olpak ফোন-টু-ফোন', 'QR & .olpak phone-to-phone')}</div>
        </button>
      </div>
    `;

    const sfSec = document.getElementById('v30-power-tools-section');
    if (sfSec && sfSec.parentNode === toolsView) sfSec.insertAdjacentElement('afterend', sec);
    else toolsView.insertBefore(sec, toolsView.firstChild);
  }

  function injectReportsExportBar() {
    const rep = document.getElementById('view-reports');
    if (!rep || document.getElementById('v30-rep-export-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'v30-rep-export-bar';
    bar.className = 'v30-rep-export-bar no-print no-translate';
    bar.innerHTML = `
      <button type="button" class="btn btn-primary btn-sm" onclick="App.CollabExport.openExportStudioModal()">
        ${svg('printer')} <span>${L('ব্যাংক PDF / Excel', 'Bank PDF / Excel')}</span>
      </button>
      <button type="button" class="btn btn-secondary btn-sm" onclick="App.CollabExport.openDueRemindersModal()">
        ${svg('send')} <span>${L('বকেয়া রিমাইন্ডার', 'Due Reminders')}</span>
      </button>
    `;
    const firstSeg = rep.querySelector('.segment');
    if (firstSeg && firstSeg.parentNode === rep) firstSeg.insertAdjacentElement('afterend', bar);
    else rep.insertBefore(bar, rep.firstChild);
  }

  function hookSecurityPrivacyModal() {
    if (!App.Vault || typeof App.Vault.openSecurityPrivacyModal !== 'function' || App.Vault._v30SecHooked) return;
    App.Vault._v30SecHooked = true;
    const origSec = App.Vault.openSecurityPrivacyModal.bind(App.Vault);

    App.Vault.openSecurityPrivacyModal = function () {
      origSec();
      const body = document.getElementById('modal-body');
      const card = body && body.querySelector('.card');
      if (!card || document.getElementById('v30-decoy-pin-row')) return;

      const decoyOn = Boolean(S().settings && S().settings.decoyPinEnabled);
      const row = document.createElement('div');
      row.id = 'v30-decoy-pin-row';
      row.className = 'setting-row no-translate';
      row.style.cursor = 'pointer';
      row.onclick = () => openDecoyPinModal();
      row.innerHTML = `
        <div>
          <div class="setting-title">${L('ডিকয় পিন (ছদ্ম ভল্ট মোড)', 'Decoy PIN (Dummy Vault)')}</div>
          <div class="setting-sub">${L('জরুরি অবস্থায় বিকল্প পিনে ডেমো হিসাব দেখাবে + ৫ বার ভুলে লকআউট', 'Alternate PIN shows dummy ledger + 5-try lockout')}</div>
        </div>
        <span class="badge ${decoyOn ? 'badge-income' : 'badge-warning'}">${decoyOn ? L('চালু', 'On') : L('সেট করুন', 'Set')}</span>
      `;
      card.appendChild(row);
    };
  }

  App.CollabExport = {
    openLiveSyncHubModal,
    openDueRemindersModal,
    openExportStudioModal,
    openOfflineTransferModal,
    openDecoyPinModal,
    exportBankStatementPDF,
    closeStatementViewer,
    exportExcelWorkbook,
    exportUtf8Csv,
    drawQrToCanvas: QR.drawToCanvas
  };

  document.addEventListener('DOMContentLoaded', () => {
    installHardenedPinLock();
    hookSecurityPrivacyModal();

    if (App.Tools && typeof App.Tools.renderTools === 'function') {
      const origTools = App.Tools.renderTools.bind(App.Tools);
      App.Tools.renderTools = function () {
        origTools();
        injectCollabToolsSection();
      };
    }

    if (App.Finance && typeof App.Finance.renderReports === 'function') {
      const origRep = App.Finance.renderReports.bind(App.Finance);
      App.Finance.renderReports = function () {
        origRep();
        injectReportsExportBar();
      };
    }
  });
})();
