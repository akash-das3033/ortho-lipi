/* =========================================================
   অর্থলিপি (OrthoLipi) — Tools Hub (14 Premium Tools), Notes,
   Tasks (with Undo), Settings (Font Size, Bengali Digits,
   Salary Cycle, Haptics, PIN + Recovery & Backup/Restore)
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;
  const IC = () => App.Icons;

  const THEME_LIST = [
    { key: 'emerald', name: 'এমেরাল্ড', color: '#059669' },
    { key: 'ocean', name: 'ওশান ব্লু', color: '#2563eb' },
    { key: 'purple', name: 'রয়্যাল পার্পল', color: '#7c3aed' },
    { key: 'sunset', name: 'সানসেট অরেঞ্জ', color: '#ea580c' },
    { key: 'teal', name: 'টিল গ্রিন', color: '#0d9488' },
    { key: 'rose', name: 'রোজ রেড', color: '#e11d48' }
  ];

  const noteState = { search: '' };
  const taskState = { filter: 'all' };

  function sortNotes() {
    S().notes.sort((a, b) => {
      const pinDiff = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
      if (pinDiff !== 0) return pinDiff;
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });
  }

  function sortTasks() {
    S().tasks.sort((a, b) => {
      if (Boolean(a.completed) !== Boolean(b.completed)) return a.completed ? 1 : -1;
      if (a.priority !== b.priority) return a.priority === 'high' ? -1 : 1;
      return String(a.dueDate || '9999-12-31').localeCompare(String(b.dueDate || '9999-12-31'));
    });
  }

  App.Tools = {
    /* =======================================================
       1. TOOLS TAB (১৪টি প্রিমিয়াম টুলস)
       ======================================================= */
    renderTools() {
      const el = document.getElementById('view-tools');
      const curMonth = U().currentMonthKey();

      const walletCount = S().getAccountWallets().length;
      const bazarPending = S().bazarList.filter((i) => !i.checked).length;
      const budgetCount = S().budgets.filter((b) => b.accountId === S().activeAccountId && b.monthKey === curMonth).length;
      const savingsCount = S().savings.filter((g) => g.accountId === S().activeAccountId).length;
      const openDebtCount = S().debts.filter((d) => d.accountId === S().activeAccountId && !d.settled).length;
      const recCount = S().recurring.filter((r) => r.accountId === S().activeAccountId && r.enabled).length;
      const noteCount = S().notes.length;
      const pendingTaskCount = S().tasks.filter((t) => !t.completed).length;

      const isEn = Boolean(S() && S().settings && S().settings.appLang === 'en');
      const T = (bn, en) => (isEn ? en : bn);
      const tiles = [
        { icon: 'svg:wallet', title: T('ওয়ালেট ও সিঙ্ক', 'Wallets & Sync'), sub: T(`${U().toDigits(walletCount)}টি ওয়ালেট • ব্যালেন্স মেলান`, `${walletCount} wallets • Balance sync`), fn: 'App.UI.openWalletsModal()' },
        { icon: 'svg:bazar', title: T('বাজার চেকলিস্ট', 'Bazar Checklist'), sub: bazarPending ? T(`${U().toDigits(bazarPending)}টি পণ্য বাকি`, `${bazarPending} items left`) : T('লিস্ট থেকে ১ ক্লিকে খরচ', '1-Click Expense from List'), fn: 'App.Premium.openBazarModal()' },
        { icon: 'svg:split', title: T('বন্ধুদের বিল স্প্লিট', 'Bill Split'), sub: T('ট্যুর ও আড্ডার বিল ভাগ', 'Split Trip & Hangout Bills'), fn: 'App.Premium.openBillSplitModal()' },
        { icon: 'svg:calendar', title: T('আয়-ব্যয় ক্যালেন্ডার', 'Expense Calendar'), sub: T('দিনভিত্তিক মাসিক ভিউ', 'Daily Monthly View'), fn: 'App.Premium.openCalendarModal()' },
        { icon: 'svg:tag', title: T('#ট্যাগ হিসাব', '#Tag Tracker'), sub: T('ইভেন্ট বা ট্যুরের মোট খরচ', 'Total Event or Trip Spending'), fn: 'App.Premium.openTagsModal()' },
        { icon: 'svg:budget', title: T('বাজেট ম্যানেজমেন্ট', 'Budget Manager'), sub: T(`${U().toDigits(budgetCount)}টি মাসিক বাজেট`, `${budgetCount} Monthly Budgets`), fn: 'App.Finance.openBudgetsModal()' },
        { icon: 'svg:savings', title: T('সঞ্চয় ট্র্যাকার', 'Savings Goals'), sub: T(`${U().toDigits(savingsCount)}টি সঞ্চয় লক্ষ্য`, `${savingsCount} Savings Goals`), fn: 'App.Finance.openSavingsModal()' },
        { icon: 'svg:debt', title: T('দেনা-পাওনা রেকর্ড', 'Debt & Loans'), sub: T(`${U().toDigits(openDebtCount)}টি চলমান হিসাব`, `${openDebtCount} Active Records`), fn: 'App.Finance.openDebtsModal()' },
        { icon: 'svg:note', title: T('নোটপ্যাড', 'Notepad'), sub: T(`${U().toDigits(noteCount)}টি নোট সংরক্ষিত`, `${noteCount} Notes Saved`), fn: 'App.Tools.openNotesModal()' },
        { icon: 'svg:task', title: T('টাস্ক ম্যানেজমেন্ট', 'Task Manager'), sub: T(`${U().toDigits(pendingTaskCount)}টি কাজ বাকি`, `${pendingTaskCount} Tasks Remaining`), fn: 'App.Tools.openTasksModal()' },
        { icon: 'svg:repeat', title: T('রিপিট ট্রানজেকশন', 'Recurring Rules'), sub: T(`${U().toDigits(recCount)}টি অটো নিয়ম`, `${recCount} Auto Rules`), fn: 'App.UI.openRecurringModal()' },
        { icon: 'svg:bolt', title: T('কুইক এন্ট্রি', 'Quick Entry'), sub: T(`${U().toDigits(S().quickTemplates.length)}টি দ্রুত শর্টকাট`, `${S().quickTemplates.length} Quick Shortcuts`), fn: 'App.UI.openQuickEntryModal()' },
        { icon: 'svg:other', title: T('ক্যাটাগরি', 'Category'), sub: T(`${U().toDigits(S().categories.length)}টি আয়-ব্যয় খাত`, `${S().categories.length} Income-Expense Categories`), fn: 'App.UI.openCategoriesModal()' },
        { icon: 'svg:folder', title: T('মাল্টি একাউন্ট', 'Multi Accounts'), sub: T(`${U().toDigits(S().accounts.length)}টি আলাদা খাতা`, `${S().accounts.length} Separate Ledgers`), fn: 'App.UI.openAccountModal()' }
      ];

      el.innerHTML = `
        <div class="section-header" style="margin-top:0;">
          <span class="section-title">প্রিমিয়াম আর্থিক ও দৈনন্দিন টুলস</span>
        </div>
        <div class="tools-grid">
          ${tiles.map((t) => `
            <button type="button" class="tool-tile" onclick="${t.fn}">
              <div class="tool-tile-icon">${IC().render(t.icon)}</div>
              <div class="tool-tile-title">${t.title}</div>
              <div class="tool-tile-sub">${t.sub}</div>
            </button>
          `).join('')}
        </div>
      `;
    },

    /* =======================================================
       2. NOTES MANAGER (WITH UNDO)
       ======================================================= */
    openNotesModal() {
      sortNotes();
      const q = noteState.search.trim().toLowerCase();
      const filtered = S().notes.filter((n) => {
        if (!q) return true;
        return (n.title || '').toLowerCase().includes(q) || (n.content || '').toLowerCase().includes(q);
      });

      const html = `
        <div style="display:flex;gap:8px;margin-bottom:12px;">
          <input type="search" id="note-search-input" class="form-control" placeholder="নোট খুঁজুন..." value="${U().escapeHtml(noteState.search)}" style="min-height:40px;" />
          <button type="button" class="btn btn-primary btn-sm" style="flex-shrink:0;" onclick="App.Tools.openNoteForm()">+ নতুন</button>
        </div>

        ${filtered.length ? filtered.map((n) => `
          <div class="card" style="padding:12px;${n.pinned ? 'border-color:var(--primary);' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:4px;">
              <div style="font-weight:700;font-size:0.98rem;cursor:pointer;flex:1;" onclick="App.Tools.openNoteForm('${n.id}')">
                ${n.pinned ? '<span class="badge badge-primary" style="font-size:0.64rem;margin-right:4px;">Pinned</span>' : ''}${U().escapeHtml(n.title || 'শিরোনামহীন নোট')}
              </div>
              <div style="display:flex;gap:6px;flex-shrink:0;">
                <button type="button" class="btn btn-secondary btn-sm" style="padding:3px 8px;min-height:28px;" onclick="App.Tools.togglePinNote('${n.id}')">${n.pinned ? 'আনপিন' : 'পিন'}</button>
                <button type="button" class="btn btn-secondary btn-sm" style="padding:3px 8px;min-height:28px;" onclick="App.Tools.openNoteForm('${n.id}')">এডিট</button>
              </div>
            </div>
            <div style="font-size:0.9rem;color:var(--text-muted);white-space:pre-wrap;word-break:break-word;margin-bottom:6px;">${U().escapeHtml(n.content)}</div>
            <div style="font-size:0.76rem;color:var(--text-muted);">আপডেট: ${U().formatDateBn(String(n.updatedAt || '').slice(0, 10))}</div>
          </div>
        `).join('') : '<div class="empty-state"><div class="empty-state-text">কোনো নোট পাওয়া যায়নি। নতুন নোট যোগ করুন।</div></div>'}
      `;

      U().openModal('নোটপ্যাড', html);

      const input = document.getElementById('note-search-input');
      if (input) {
        input.oninput = (e) => {
          noteState.search = e.target.value;
          this.openNotesModal();
          const fresh = document.getElementById('note-search-input');
          if (fresh) {
            fresh.focus();
            fresh.setSelectionRange(fresh.value.length, fresh.value.length);
          }
        };
      }
    },

    openNoteForm(noteId = null) {
      const existing = noteId ? S().notes.find((n) => n.id === noteId) : null;
      const html = `
        <form id="note-form">
          <div class="form-group">
            <label class="form-label">শিরোনাম</label>
            <input type="text" id="nt-title" class="form-control" placeholder="যেমন: বাজারের তালিকা, জরুরি হিসাব" required value="${existing ? U().escapeHtml(existing.title) : ''}" />
          </div>
          <div class="form-group">
            <label class="form-label">বিস্তারিত নোট</label>
            <textarea id="nt-content" class="form-control" style="min-height:130px;" placeholder="এখানে লিখুন..." required>${existing ? U().escapeHtml(existing.content) : ''}</textarea>
          </div>
          <label style="display:flex;align-items:center;gap:8px;margin-bottom:14px;cursor:pointer;font-size:0.9rem;">
            <input type="checkbox" id="nt-pinned" ${existing && existing.pinned ? 'checked' : ''} style="width:18px;height:18px;" />
            <span>নোটটি উপরে পিন করে রাখুন</span>
          </label>
          <div style="display:flex;gap:10px;">
            ${existing ? `<button type="button" id="nt-delete-btn" class="btn btn-danger" style="flex:0 0 100px;">মুছুন</button>` : ''}
            <button type="submit" class="btn btn-primary btn-block">সেভ করুন</button>
          </div>
        </form>
      `;
      U().openModal(existing ? 'নোট এডিট করুন' : 'নতুন নোট লিখুন', html);

      if (existing) {
        document.getElementById('nt-delete-btn').onclick = async () => {
          const removed = { ...existing };
          await DB().delete('notes', existing.id);
          S().notes = S().notes.filter((n) => n.id !== existing.id);
          this.openNotesModal();
          if (S().activeTab === 'tools') this.renderTools();
          U().toast('নোট মুছে ফেলা হয়েছে', async () => {
            await DB().put('notes', removed);
            S().notes.unshift(removed);
            sortNotes();
            if (S().activeTab === 'tools') this.renderTools();
            U().toast('নোট ফিরিয়ে আনা হয়েছে');
          });
        };
      }

      document.getElementById('note-form').onsubmit = async (e) => {
        e.preventDefault();
        const title = document.getElementById('nt-title').value.trim();
        const content = document.getElementById('nt-content').value.trim();
        if (!title || !content) return;

        const now = new Date().toISOString();
        const item = {
          id: existing ? existing.id : U().uid('note'),
          title,
          content,
          pinned: document.getElementById('nt-pinned').checked,
          createdAt: existing ? existing.createdAt : now,
          updatedAt: now
        };
        await DB().put('notes', item);
        const idx = S().notes.findIndex((n) => n.id === item.id);
        if (idx >= 0) S().notes[idx] = item;
        else S().notes.unshift(item);

        sortNotes();
        U().toast('নোট সেভ হয়েছে');
        this.openNotesModal();
        if (S().activeTab === 'tools') this.renderTools();
      };
    },

    async togglePinNote(noteId) {
      const note = S().notes.find((n) => n.id === noteId);
      if (!note) return;
      note.pinned = !note.pinned;
      note.updatedAt = new Date().toISOString();
      await DB().put('notes', note);
      sortNotes();
      U().toast(note.pinned ? 'নোট পিন করা হয়েছে' : 'নোট আনপিন করা হয়েছে');
      this.openNotesModal();
    },

    /* =======================================================
       3. TASK MANAGEMENT (WITH UNDO & HAPTIC)
       ======================================================= */
    openTasksModal() {
      sortTasks();
      const list = S().tasks.filter((t) => {
        if (taskState.filter === 'pending') return !t.completed;
        if (taskState.filter === 'completed') return t.completed;
        if (taskState.filter === 'high') return !t.completed && t.priority === 'high';
        return true;
      });

      const html = `
        <form id="task-quick-form" class="card" style="padding:12px;">
          <div class="form-group" style="margin-bottom:8px;">
            <input type="text" id="tk-title" class="form-control" placeholder="নতুন কাজের নাম লিখুন..." required />
          </div>
          <div class="form-row" style="margin-bottom:8px;">
            <select id="tk-priority" class="form-control" style="min-height:38px;">
              <option value="normal">সাধারণ অগ্রাধিকার</option>
              <option value="high">জরুরি কাজ</option>
            </select>
            <input type="date" id="tk-date" class="form-control" style="min-height:38px;" value="${U().todayISO()}" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm btn-block">+ টাস্ক যোগ করুন</button>
        </form>

        <div class="chip-bar">
          ${[
            ['all', 'সব'],
            ['pending', 'বাকি'],
            ['high', 'জরুরি'],
            ['completed', 'সম্পন্ন']
          ].map(([k, lbl]) => `
            <button type="button" class="chip ${taskState.filter === k ? 'active' : ''}" onclick="App.Tools.setTaskFilter('${k}')">${lbl}</button>
          `).join('')}
        </div>

        ${list.length ? `<div class="tx-list">
          ${list.map((t) => `
            <div class="tx-item" style="${t.completed ? 'opacity:0.65;' : ''}">
              <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="App.Tools.toggleTask('${t.id}')" style="width:20px;height:20px;flex-shrink:0;cursor:pointer;" />
              <div class="tx-info">
                <div class="tx-title" style="${t.completed ? 'text-decoration:line-through;' : ''}">${U().escapeHtml(t.title)}</div>
                <div class="tx-meta">
                  ${t.dueDate ? U().formatDateBn(t.dueDate) : 'তারিখ নেই'}
                  ${t.priority === 'high' ? ' • <span style="color:var(--expense);font-weight:700;">জরুরি</span>' : ''}
                </div>
              </div>
              <button type="button" class="btn btn-danger btn-sm" style="padding:4px 9px;min-height:30px;" onclick="App.Tools.deleteTask('${t.id}')">✕</button>
            </div>
          `).join('')}
        </div>` : '<div class="empty-state"><div class="empty-state-text">এই তালিকায় কোনো টাস্ক নেই।</div></div>'}
      `;

      U().openModal('টাস্ক ম্যানেজমেন্ট', html);

      document.getElementById('task-quick-form').onsubmit = async (e) => {
        e.preventDefault();
        const title = document.getElementById('tk-title').value.trim();
        if (!title) return;
        const item = {
          id: U().uid('task'),
          title,
          priority: document.getElementById('tk-priority').value,
          dueDate: document.getElementById('tk-date').value,
          completed: false,
          createdAt: new Date().toISOString()
        };
        await DB().put('tasks', item);
        S().tasks.unshift(item);
        U().haptic(10);
        U().toast('নতুন টাস্ক যুক্ত হয়েছে');
        this.openTasksModal();
        App.UI.renderHome();
        if (S().activeTab === 'tools') this.renderTools();
      };
    },

    setTaskFilter(f) { taskState.filter = f; this.openTasksModal(); },

    async toggleTask(taskId) {
      const task = S().tasks.find((t) => t.id === taskId);
      if (!task) return;
      U().haptic(14);
      task.completed = !task.completed;
      await DB().put('tasks', task);
      this.openTasksModal();
      App.UI.renderHome();
      if (S().activeTab === 'tools') this.renderTools();
    },

    async deleteTask(taskId) {
      const removed = S().tasks.find((t) => t.id === taskId);
      if (!removed) return;
      await DB().delete('tasks', taskId);
      S().tasks = S().tasks.filter((t) => t.id !== taskId);
      this.openTasksModal();
      App.UI.renderHome();
      if (S().activeTab === 'tools') this.renderTools();

      U().toast('টাস্ক মুছে ফেলা হয়েছে', async () => {
        await DB().put('tasks', removed);
        S().tasks.unshift(removed);
        App.UI.refreshAll();
        U().toast('টাস্ক ফিরিয়ে আনা হয়েছে');
      });
    },

    /* =======================================================
       4. SETTINGS / MORE TAB (FULL PREMIUM SETTINGS)
       ======================================================= */
    renderMore() {
      const el = document.getElementById('view-more');
      const st = S().settings;
      const avatar = st.profileAvatar;
      const totalTxAll = S().transactions.length;
      const monthDays = Array.from({ length: 28 }, (_, i) => i + 1);

      el.innerHTML = `
        <!-- প্রোফাইল কার্ড -->
        <div class="card" style="display:flex;align-items:center;gap:14px;cursor:pointer;" onclick="App.UI.openProfileModal()">
          <div style="width:56px;height:56px;border-radius:50%;background:var(--primary-soft);color:var(--primary);display:grid;place-items:center;font-size:22px;font-weight:700;overflow:hidden;flex-shrink:0;border:2px solid var(--primary);">
            ${avatar ? `<img src="${U().escapeHtml(avatar)}" style="width:100%;height:100%;object-fit:cover;object-position:top center;" />` : U().escapeHtml((st.profileName || 'ব').charAt(0))}
          </div>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:700;font-size:1.05rem;">${U().escapeHtml(st.profileName || 'ব্যবহারকারী')}</div>
            <div class="setting-sub">${U().escapeHtml(st.profileBio || 'প্রোফাইল এডিট করতে ট্যাপ করুন')}</div>
          </div>
          <span class="badge badge-primary">এডিট</span>
        </div>

        <!-- অ্যাপিয়ারেন্স ও পড়ার স্বাচ্ছন্দ্য -->
        <div class="card">
          <div class="section-title" style="margin-bottom:6px;">অ্যাপিয়ারেন্স ও ডিসপ্লে</div>

          <div class="setting-row">
            <div>
              <div class="setting-title">ডার্ক মোড</div>
              <div class="setting-sub">চোখের আরামের জন্য অন্ধকার থিম</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="settings-dark-toggle" ${st.theme === 'dark' ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row" style="flex-direction:column;align-items:flex-start;">
            <div>
              <div class="setting-title">অ্যাপবার রঙ নির্বাচন</div>
              <div class="setting-sub">৬টি প্রিমিয়াম থিম থেকে বেছে নিন</div>
            </div>
            <div class="theme-swatches">
              ${THEME_LIST.map((th) => `
                <button type="button" class="swatch ${st.accent === th.key ? 'active' : ''}"
                  style="background:${th.color};" title="${th.name}"
                  onclick="App.Tools.setAccentTheme('${th.key}')"></button>
              `).join('')}
            </div>
          </div>

          <div class="setting-row" style="flex-direction:column;align-items:stretch;">
            <div style="margin-bottom:6px;">
              <div class="setting-title">লেখার সাইজ (বড়দের জন্য আরামদায়ক)</div>
            </div>
            <div class="segment" style="margin-bottom:0;">
              <button type="button" class="segment-btn ${st.fontSize === 'sm' ? 'active' : ''}" onclick="App.Tools.setFontSize('sm')">ছোট</button>
              <button type="button" class="segment-btn ${(st.fontSize || 'md') === 'md' ? 'active' : ''}" onclick="App.Tools.setFontSize('md')">মাঝারি</button>
              <button type="button" class="segment-btn ${st.fontSize === 'lg' ? 'active' : ''}" onclick="App.Tools.setFontSize('lg')">বড়</button>
            </div>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">বাংলা সংখ্যা (৳ ১,৫০০)</div>
              <div class="setting-sub">বন্ধ করলে ইংরেজি সংখ্যা (৳ 1,500) দেখাবে</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="settings-bn-digits" ${st.bnDigits !== false ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">হালকা ভাইব্রেশন</div>
              <div class="setting-sub">বাটন ও সোয়াইপে নেটিভ অনুভূতি</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="settings-haptic" ${st.hapticEnabled !== false ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
        </div>

        <!-- হিসাবের নিয়ম ও নিরাপত্তা -->
        <div class="card">
          <div class="section-title" style="margin-bottom:4px;">হিসাবের সাইকেল ও নিরাপত্তা</div>

          <div class="setting-row">
            <div>
              <div class="setting-title">মাস শুরুর তারিখ</div>
              <div class="setting-sub">বেতন বা হাতখরচ পাওয়ার দিন অনুযায়ী</div>
            </div>
            <select id="settings-cycle-day" class="form-control" style="width:112px;min-height:36px;padding:4px 8px;">
              ${monthDays.map((d) => `<option value="${d}" ${Number(st.monthStartDay || 1) === d ? 'selected' : ''}>${U().toDigits(d)} তারিখ</option>`).join('')}
            </select>
          </div>

          <div class="setting-row" style="cursor:pointer;" onclick="App.Tools.openPinSettingsModal()">
            <div>
              <div class="setting-title">সিকিউরিটি পিন লক ও রিকভারি</div>
              <div class="setting-sub">${st.pinEnabled ? '৪ সংখ্যার পিন চালু আছে' : 'অ্যাপ সুরক্ষিত রাখতে পিন সেট করুন'}</div>
            </div>
            <span class="badge ${st.pinEnabled ? 'badge-income' : 'badge-warning'}">${st.pinEnabled ? 'চালু' : 'বন্ধ'}</span>
          </div>

          <div class="setting-row" style="cursor:pointer;" onclick="App.UI.openWidgetCustomizerModal()">
            <div>
              <div class="setting-title">হোম উইজেট কাস্টমাইজ</div>
              <div class="setting-sub">ড্যাশবোর্ডের কার্ড চালু/বন্ধ ও সাজানো</div>
            </div>
            <span>›</span>
          </div>

          <div class="setting-row" style="cursor:pointer;" onclick="App.Premium.startOnboarding()">
            <div>
              <div class="setting-title">ওয়েলকাম সেটআপ আবার দেখুন</div>
              <div class="setting-sub">নাম, রঙ ও শুরুর ব্যালেন্স দ্রুত সাজান</div>
            </div>
            <span>›</span>
          </div>
        </div>

        <!-- ডেটা ব্যাকআপ ও রিস্টোর -->
        <div class="card">
          <div class="section-title" style="margin-bottom:4px;">ডেটা ব্যাকআপ ও রিস্টোর</div>
          <p class="setting-sub" style="margin-bottom:12px;">
            ${st.lastBackupAt ? `সর্বশেষ ব্যাকআপ: ${U().formatDateBn(String(st.lastBackupAt).slice(0, 10))}` : 'আপনার সকল হিসাব সম্পূর্ণ অফলাইনে ফোনেই সুরক্ষিত থাকে।'}
          </p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <button type="button" class="btn btn-primary btn-sm" onclick="App.Tools.exportBackup()">ব্যাকআপ নিন (.json)</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              রিস্টোর করুন
              <input type="file" id="backup-restore-input" accept=".json,application/json" style="display:none;" />
            </label>
          </div>
          <button type="button" class="btn btn-danger btn-sm btn-block" onclick="App.Tools.factoryReset()">সব ডেটা মুছে নতুন শুরু করুন</button>
        </div>

        <!-- অ্যাপ তথ্য -->
        <div class="card" style="text-align:center;padding:16px 14px;">
          <div style="display:inline-flex;align-items:center;gap:8px;margin-bottom:4px;">
            <span style="font-weight:700;color:var(--text);font-size:1.1rem;">অর্থলিপি</span>
            <span class="badge badge-primary">v${window.APP_VERSION || '2.8'}</span>
          </div>
          <div class="setting-sub">অফলাইন ব্যক্তিগত হিসাব ব্যবস্থাপক</div>
          <div style="margin-top:6px;font-size:0.82rem;color:var(--text-muted);">মোট সংরক্ষিত লেনদেন: <strong>${U().toDigits(totalTxAll)}টি</strong></div>
        </div>
      `;

      document.getElementById('settings-dark-toggle').onchange = async (e) => {
        await S().saveSetting('theme', e.target.checked ? 'dark' : 'light');
        App.UI.applyTheme();
      };

      document.getElementById('settings-bn-digits').onchange = async (e) => {
        await S().saveSetting('bnDigits', e.target.checked);
        App.UI.refreshAll();
      };

      document.getElementById('settings-haptic').onchange = async (e) => {
        await S().saveSetting('hapticEnabled', e.target.checked);
        if (e.target.checked) U().haptic(15);
      };

      document.getElementById('settings-cycle-day').onchange = async (e) => {
        await S().saveSetting('monthStartDay', Number(e.target.value) || 1);
        U().toast(`প্রতি মাসের ${U().toDigits(e.target.value)} তারিখ থেকে নতুন হিসাব শুরু হবে`);
        App.UI.refreshAll();
      };

      document.getElementById('backup-restore-input').onchange = (e) => {
        const file = e.target.files[0];
        if (file) this.importBackup(file);
        e.target.value = '';
      };
    },

    async setAccentTheme(accentKey) {
      U().haptic(10);
      await S().saveSetting('accent', accentKey);
      App.UI.applyTheme();
      this.renderMore();
      U().toast('অ্যাপবার থিম পরিবর্তন হয়েছে');
    },

    async setFontSize(size) {
      U().haptic(10);
      await S().saveSetting('fontSize', size);
      App.UI.applyTheme();
      this.renderMore();
      U().toast('লেখার সাইজ পরিবর্তন হয়েছে');
    },

    /* =======================================================
       5. SECURITY PIN + RECOVERY QUESTION SETUP
       ======================================================= */
    openPinSettingsModal() {
      const enabled = Boolean(S().settings.pinEnabled);
      const html = `
        <form id="pin-setup-form">
          <p class="setting-sub" style="margin-bottom:12px;">
            ৪ সংখ্যার পিনের সাথে একটি গোপন প্রশ্ন সেট করে রাখুন, যাতে ভবিষ্যতে পিন ভুলে গেলেও ডেটা না হারিয়েই আনলক করতে পারেন।
          </p>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">নতুন ৪ সংখ্যার পিন</label>
              <input type="password" inputmode="numeric" maxlength="4" id="pin-new-1" class="form-control" placeholder="যেমন: 1234" required />
            </div>
            <div class="form-group">
              <label class="form-label">পুনরায় পিন লিখুন</label>
              <input type="password" inputmode="numeric" maxlength="4" id="pin-new-2" class="form-control" placeholder="আবার লিখুন" required />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">গোপন রিকভারি প্রশ্ন (পিন ভুলে গেলে কাজে লাগবে)</label>
            <input type="text" id="pin-rec-q" class="form-control" placeholder="${(S().settings && S().settings.appLang === 'en') ? 'e.g. What is my favorite color?' : 'যেমন: আমার প্রিয় রঙ কী?'}" value="${U().escapeHtml((S().settings && S().settings.appLang === 'en' && (!S().settings.pinRecoveryQuestion || S().settings.pinRecoveryQuestion === 'আমার প্রিয় রঙ কী?')) ? 'What is my favorite color?' : (S().settings.pinRecoveryQuestion || 'আমার প্রিয় রঙ কী?'))}" required />
          </div>

          <div class="form-group">
            <label class="form-label">গোপন প্রশ্নের উত্তর</label>
            <input type="text" id="pin-rec-a" class="form-control" placeholder="যেমন: নীল" value="${U().escapeHtml(S().settings.pinRecoveryAnswer || '')}" required />
          </div>

          <button type="submit" class="btn btn-primary btn-block">${enabled ? 'পিন ও রিকভারি আপডেট করুন' : 'পিন লক চালু করুন'}</button>

          ${enabled ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;">
              <button type="button" id="pin-lock-now-btn" class="btn btn-secondary btn-sm">এখনই লক করুন</button>
              <button type="button" id="pin-disable-btn" class="btn btn-danger btn-sm">পিন বন্ধ করুন</button>
            </div>
          ` : ''}
        </form>
      `;
      U().openModal('সিকিউরিটি পিন ও রিকভারি', html);

      if (enabled) {
        document.getElementById('pin-lock-now-btn').onclick = () => {
          U().closeModal();
          App.UI.initPinLock();
        };

        document.getElementById('pin-disable-btn').onclick = async () => {
          const ok = await U().confirm('পিন লক বন্ধ করবেন?', 'পিন বন্ধ করলে সরাসরি অ্যাপ খোলা যাবে।');
          if (!ok) return;
          await S().saveSetting('pinEnabled', false);
          await S().saveSetting('pinCode', '');
          U().closeModal();
          if (typeof window.__recordSecAudit === 'function') window.__recordSecAudit('pin_off', (S().settings && S().settings.appLang === 'en') ? 'PIN Lock disabled' : 'সিকিউরিটি পিন বন্ধ করা হয়েছে');
          U().toast('সিকিউরিটি পিন বন্ধ করা হয়েছে');
          this.renderMore();
        };
      }

      document.getElementById('pin-setup-form').onsubmit = async (e) => {
        e.preventDefault();
        const p1 = U().normalizeDigits(document.getElementById('pin-new-1').value.trim());
        const p2 = U().normalizeDigits(document.getElementById('pin-new-2').value.trim());
        const q = document.getElementById('pin-rec-q').value.trim();
        const a = document.getElementById('pin-rec-a').value.trim();

        if (!/^\d{4}$/.test(p1)) {
          U().toast('অনুগ্রহ করে ঠিক ৪টি সংখ্যা লিখুন');
          return;
        }
        if (p1 !== p2) {
          U().toast('দুটি পিন এক হয়নি, আবার লিখুন');
          return;
        }
        if (!q || !a) {
          U().toast('গোপন প্রশ্ন ও উত্তর লিখুন');
          return;
        }

        await S().saveSetting('pinCode', p1);
        await S().saveSetting('pinRecoveryQuestion', q);
        await S().saveSetting('pinRecoveryAnswer', a);
        if (typeof window.__recordSecAudit === 'function') window.__recordSecAudit('pin_set', (S().settings && S().settings.appLang === 'en') ? '4-digit PIN & recovery saved' : '৪ সংখ্যার পিন ও রিকভারি সেভ');
        await S().saveSetting('pinEnabled', true);
        U().haptic(16);
        U().closeModal();
        U().toast('সিকিউরিটি পিন ও রিকভারি চালু হয়েছে');
        this.renderMore();
      };
    },

    /* =======================================================
       6. JSON BACKUP, RESTORE & FACTORY RESET
       ======================================================= */
    async exportBackup() {
      try {
        await S().saveSetting('lastBackupAt', new Date().toISOString());
        const payload = await DB().exportAllData();
        const json = JSON.stringify(payload, null, 2);
        U().downloadFile(`OrthoLipi_Backup_${U().todayISO()}.json`, json, 'application/json');
        U().toast('ব্যাকআপ ফাইল সফলভাবে ডাউনলোড হয়েছে');
        App.UI.refreshAll();
      } catch (err) {
        console.error(err);
        U().toast('ব্যাকআপ তৈরি করতে সমস্যা হয়েছে');
      }
    },

    async importBackup(file) {
      const ok = await U().confirm(
        'ব্যাকআপ রিস্টোর করবেন?',
        'রিস্টোর করলে বর্তমান ডেটার জায়গায় ব্যাকআপ ফাইলের ডেটা বসে যাবে।'
      );
      if (!ok) return;

      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          await DB().importAllData(parsed);
          await S().loadAll();
          App.UI.refreshAll();
          U().toast('সকল ডেটা সফলভাবে রিস্টোর হয়েছে!');
        } catch (err) {
          console.error(err);
          U().toast('সঠিক OrthoLipi ব্যাকআপ (.json) ফাইল নির্বাচন করুন');
        }
      };
      reader.readAsText(file);
    },

    async factoryReset() {
      const ok = await U().confirm(
        'সব ডেটা মুছে ফেলবেন?',
        'সতর্কতা: আপনার সকল আয়-ব্যয়, ওয়ালেট, বাজার লিস্ট, নোট ও টাস্ক স্থায়ীভাবে মুছে যাবে!'
      );
      if (!ok) return;

      for (const storeName of DB().STORES) {
        await DB().clearStore(storeName);
      }
      await S().loadAll();
      App.UI.switchTab('home');
      App.UI.refreshAll();
      U().toast('অ্যাপ সম্পূর্ণ রিসেট করা হয়েছে');
    }
  };
})();