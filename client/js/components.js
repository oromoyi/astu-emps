// Reusable Components & UI Helpers for ASTU EPES
const UI = {
  // Toast notifications
  showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    const colorMap = {
      success: 'bg-emerald-600 text-white border-emerald-700',
      error: 'bg-rose-600 text-white border-rose-700',
      warning: 'bg-amber-600 text-white border-amber-700',
      info: 'bg-blue-600 text-white border-blue-700'
    };

    const iconMap = {
      success: `<svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`,
      error: `<svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>`,
      warning: `<svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`,
      info: `<svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`
    };

    toast.className = `toast-item px-4 py-3 rounded-xl shadow-lg border flex items-center gap-3 text-sm font-medium ${colorMap[type] || colorMap.info}`;
    toast.innerHTML = `
      ${iconMap[type] || iconMap.info}
      <span class="flex-1">${message}</span>
      <button onclick="this.parentElement.remove()" class="text-white/80 hover:text-white">&times;</button>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  },

  // 5 Performance categories from Slide 5:
  // 90 – 100: Outstanding
  // 80 – 89: Very good
  // 70 – 79: Good
  // 60 – 69: Satisfactory
  // Below 60: Needs improvement
  ratingBadge(rating) {
    if (!rating) return `<span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">In Progress</span>`;
    const r = rating.toLowerCase();
    if (r.includes('outstanding')) {
      return `<span class="px-2.5 py-1 text-xs font-bold rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800">★ Outstanding (90-100)</span>`;
    }
    if (r.includes('very good')) {
      return `<span class="px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">Very Good (80-89)</span>`;
    }
    if (r.includes('good')) {
      return `<span class="px-2.5 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800">Good (70-79)</span>`;
    }
    if (r.includes('satisfactory')) {
      return `<span class="px-2.5 py-1 text-xs font-bold rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">Satisfactory (60-69)</span>`;
    }
    return `<span class="px-2.5 py-1 text-xs font-bold rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800">Needs Improvement (<60)</span>`;
  },

  // Workflow status badge
  statusBadge(status) {
    const s = (status || '').toLowerCase();
    if (s === 'approved') {
      return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Approved</span>`;
    }
    if (s === 'submitted') {
      return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"><span class="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span> Ready for Approval</span>`;
    }
    if (s === 'in_progress') {
      return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"><span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Feedback In Progress</span>`;
    }
    return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"><span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span> Draft</span>`;
  },

  openModal(title, contentHtml, maxWidth = 'max-w-2xl') {
    this.closeModal();
    const modalWrapper = document.createElement('div');
    modalWrapper.id = 'active-modal';
    modalWrapper.className = 'fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 modal-backdrop';
    modalWrapper.innerHTML = `
      <div class="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <h3 class="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">${title}</h3>
          <button onclick="UI.closeModal()" class="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div class="p-6 overflow-y-auto flex-1">
          ${contentHtml}
        </div>
      </div>
    `;
    document.body.appendChild(modalWrapper);
  },

  closeModal() {
    const existing = document.getElementById('active-modal');
    if (existing) existing.remove();
  },

  renderNavbar(user) {
    const roleLabels = {
      admin: 'Administrator (HR/Dept)',
      candidate: 'Candidate (Faculty Staff)',
      evaluator: 'Peer Evaluator',
      superior: 'Superior (Dept Head / Supervisor)',
      head: 'Superior (Dept Head)',
      staff: 'Candidate'
    };

    return `
      <header id="navbar" class="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8">
        <div class="flex items-center gap-3">
          <button id="mobile-menu-toggle" class="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>
          <div class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-900 via-blue-700 to-amber-500 flex items-center justify-center text-white font-black text-xs shadow-md shadow-blue-900/20">
              ASTU
            </div>
            <div>
              <span class="font-extrabold text-slate-900 dark:text-white text-base tracking-tight leading-none block">ASTU EPES</span>
              <span class="text-[10px] text-blue-700 dark:text-blue-400 font-semibold tracking-wide">Dept. of Computer Science & Engineering</span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <!-- Language Selector: English and Amharic from Slide 3 -->
          <div class="relative">
            <select id="lang-select" onchange="I18N.setLang(this.value)" class="text-xs font-bold py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="en" ${I18N.currentLang === 'en' ? 'selected' : ''}>🇬🇧 English</option>
              <option value="am" ${I18N.currentLang === 'am' ? 'selected' : ''}>🇪🇹 አማርኛ (Amharic)</option>
              <option value="om" ${I18N.currentLang === 'om' ? 'selected' : ''}>🌳 Afaan Oromoo</option>
            </select>
          </div>

          <!-- Dark Mode Toggle -->
          <button id="theme-toggle" onclick="toggleTheme()" class="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            <svg class="w-5 h-5 hidden dark:block text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"/></svg>
            <svg class="w-5 h-5 block dark:hidden text-slate-600" fill="currentColor" viewBox="0 0 20 20"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"/></svg>
          </button>

          <!-- Notifications Bell -->
          <div class="relative" id="notifications-wrapper">
            <button onclick="toggleNotificationDropdown()" class="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
              <span id="notif-badge" class="hidden absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900"></span>
            </button>
            <div id="notif-dropdown" class="hidden absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-3 z-50">
              <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <span class="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">${I18N.t('notifications')}</span>
                <button onclick="markAllNotificationsRead()" class="text-xs text-blue-600 hover:underline">${I18N.t('markAllRead')}</button>
              </div>
              <div id="notif-list" class="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700 py-1">
                <p class="text-xs text-slate-400 py-3 text-center">${I18N.t('noNotifications')}</p>
              </div>
            </div>
          </div>

          <!-- User Profile & Sign Out -->
          <div class="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <div class="w-8 h-8 rounded-full bg-blue-700 text-white font-bold flex items-center justify-center text-xs shadow">
              ${(user.name || 'U').charAt(0)}
            </div>
            <div class="hidden sm:block text-left">
              <div class="text-xs font-bold text-slate-800 dark:text-white leading-tight">${user.name}</div>
              <div class="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">${roleLabels[user.role] || user.role}</div>
            </div>
            <button onclick="handleLogout()" title="${I18N.t('logout')}" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            </button>
          </div>
        </div>
      </header>
    `;
  },

  renderSidebar(currentRoute, role) {
    const navItems = [
      { id: 'dashboard', label: I18N.t('navDashboard'), icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
      { id: 'employees', label: I18N.t('navEmployees'), icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
      { id: 'evaluations', label: I18N.t('navEvaluations'), icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
      { id: 'pip', label: I18N.t('navPip'), icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
      { id: 'goals', label: I18N.t('navGoals'), icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
      { id: 'reports', label: I18N.t('navReports'), icon: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' }
    ];

    if (role === 'admin') {
      navItems.push({ id: 'audit', label: I18N.t('navAudit'), icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' });
    }

    return `
      <aside id="sidebar" class="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between p-4 fixed left-0 top-16 bottom-0 z-20 transition-all duration-300">
        <div class="space-y-1">
          <div class="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            ASTU CSE System Modules
          </div>
          ${navItems.map(item => {
      const isActive = currentRoute === item.id;
      return `
              <a href="#/${item.id}" class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${isActive
          ? 'bg-blue-700 text-white shadow-md shadow-blue-700/20'
          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
        }">
                <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${item.icon}"/></svg>
                <span>${item.label}</span>
              </a>
            `;
    }).join('')}
        </div>

        <!-- 4 Roles Quick Switcher Footer from Slide 4 -->
        <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
          <div class="font-bold text-slate-700 dark:text-slate-200 mb-1.5 flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
            Switch Role (Slide 4):
          </div>
          <div class="grid grid-cols-2 gap-1.5">
            <button onclick="quickLogin('admin')" class="px-2 py-1 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded text-[10px] font-bold border hover:border-blue-500 text-center">
              1. Admin
            </button>
            <button onclick="quickLogin('candidate')" class="px-2 py-1 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded text-[10px] font-bold border hover:border-blue-500 text-center">
              2. Candidate
            </button>
            <button onclick="quickLogin('evaluator')" class="px-2 py-1 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded text-[10px] font-bold border hover:border-blue-500 text-center">
              3. Peer Evaluator
            </button>
            <button onclick="quickLogin('superior')" class="px-2 py-1 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded text-[10px] font-bold border hover:border-blue-500 text-center">
              4. Superior Head
            </button>
          </div>
        </div>
      </aside>
    `;
  }
};
