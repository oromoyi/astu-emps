// ASTU EPMS Main Application Entry & Router

function initTheme() {
  const saved = localStorage.getItem('astu_epms_theme');
  if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('astu_epms_theme', isDark ? 'dark' : 'light');
}

async function quickLogin(role) {
  const accounts = {
    admin: { u: 'admin', p: 'admin123' },
    candidate: { u: 'candidate', p: 'candidate123' },
    evaluator: { u: 'evaluator', p: 'peer123' },
    superior: { u: 'superior', p: 'superior123' },
    head: { u: 'superior', p: 'superior123' },
    staff: { u: 'candidate', p: 'candidate123' }
  };
  const target = accounts[role];
  if (!target) return;

  try {
    const res = await API.post('/auth/login', { username: target.u, password: target.p });
    API.setToken(res.token);
    API.setCurrentUser(res.user);
    UI.showToast(`Switched account to: ${res.user.name} (${res.user.role})`, 'success');
    window.location.hash = '#/dashboard';
    router();
  } catch (err) {
    UI.showToast('Login failed: ' + err.message, 'error');
  }
}

function handleLogout() {
  API.setToken(null);
  API.setCurrentUser(null);
  UI.showToast('Signed out safely.', 'info');
  window.location.hash = '#/login';
}

// Router
async function router() {
  const hash = window.location.hash || '#/dashboard';
  const path = hash.replace('#/', '').split('?')[0] || 'dashboard';

  const user = API.getCurrentUser();
  const token = API.getToken();

  if (!token || !user) {
    if (path !== 'login') {
      window.location.hash = '#/login';
      return;
    }
    renderLogin();
    return;
  }

  if (path === 'login') {
    window.location.hash = '#/dashboard';
    return;
  }

  // Render Shell Layout if not already rendered
  let appShell = document.getElementById('app-shell');
  if (!appShell) {
    document.getElementById('app').innerHTML = `
      <div id="app-shell" class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col">
        ${UI.renderNavbar(user)}
        <div class="flex flex-1">
          ${UI.renderSidebar(path, user.role)}
          <main id="main-content" class="flex-1 lg:ml-64 p-4 lg:p-8 overflow-y-auto">
            <div id="view-content" class="max-w-7xl mx-auto"></div>
          </main>
        </div>
      </div>
    `;

    // Hook mobile menu toggle
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.toggle('hidden');
      });
    }

    loadNotifications();
  } else {
    // Update sidebar active link
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      sidebar.outerHTML = UI.renderSidebar(path, user.role);
    }
  }

  // Route Views
  switch (path) {
    case 'dashboard':
      await renderDashboard();
      break;
    case 'employees':
      await renderEmployees();
      break;
    case 'evaluations':
      await renderEvaluations();
      break;
    case 'pip':
      await renderPip();
      break;
    case 'goals':
      await renderGoals();
      break;
    case 'reports':
      await renderReports();
      break;
    case 'audit':
      if (user.role !== 'admin') {
        window.location.hash = '#/dashboard';
        return;
      }
      await renderAudit();
      break;
    default:
      await renderDashboard();
      break;
  }
}

// Notification Drawer Logic
async function loadNotifications() {
  try {
    const res = await API.get('/notifications');
    const badge = document.getElementById('notif-badge');
    const list = document.getElementById('notif-list');
    if (!badge || !list) return;

    if (res.unread_count > 0) {
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }

    if (!res.notifications || res.notifications.length === 0) {
      list.innerHTML = `<p class="text-xs text-slate-400 py-3 text-center">${I18N.t('noNotifications')}</p>`;
      return;
    }

    list.innerHTML = res.notifications.map(n => `
      <div class="p-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg cursor-pointer transition ${n.is_read ? 'opacity-60' : 'bg-blue-50/40 dark:bg-blue-950/20'}" onclick="handleNotificationClick(${n.id}, '${n.link || '#/dashboard'}')">
        <div class="font-bold text-xs text-slate-800 dark:text-white flex items-center justify-between">
          <span>${n.title}</span>
          ${!n.is_read ? '<span class="w-1.5 h-1.5 rounded-full bg-blue-600"></span>' : ''}
        </div>
        <p class="text-[11px] text-slate-500 dark:text-slate-300 mt-0.5">${n.message}</p>
        <span class="text-[9px] text-slate-400 block mt-1">${new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    `).join('');
  } catch (err) {
    // Silently continue if notifications fail
  }
}

function toggleNotificationDropdown() {
  const dd = document.getElementById('notif-dropdown');
  if (dd) dd.classList.toggle('hidden');
}

async function markAllNotificationsRead() {
  try {
    await API.put('/notifications/read-all');
    loadNotifications();
  } catch (err) {}
}

async function handleNotificationClick(id, link) {
  try {
    await API.put(`/notifications/${id}/read`);
    toggleNotificationDropdown();
    loadNotifications();
    if (link) window.location.hash = link;
  } catch (err) {}
}

// Global Event Listeners
window.addEventListener('hashchange', router);
window.addEventListener('lang-changed', () => {
  const user = API.getCurrentUser();
  if (user) {
    document.getElementById('app').innerHTML = ''; // Force re-render of shell
    router();
  }
});

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  router();
});

