// Login View - ASTU CSE Employee Performance Evaluation System (EPES)
function renderLogin() {
  const root = document.getElementById('app');
  root.innerHTML = `
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div class="max-w-lg w-full bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 p-8 space-y-6">
        <!-- University & Department Header -->
        <div class="text-center space-y-2">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-900 via-blue-700 to-amber-500 text-white font-black text-2xl shadow-xl shadow-blue-900/30">
            ASTU
          </div>
          <h1 class="text-xl font-black text-slate-800 dark:text-white tracking-tight">Employee Performance Evaluation System</h1>
          <p class="text-xs text-blue-700 dark:text-blue-400 font-bold uppercase tracking-wider">Department of Computer Science and Engineering</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">College of Electrical Engineering and Computing<br/>Adama Science and Technology University</p>
        </div>

        <!-- Language Picker: English & Amharic (Slide 3) -->
        <div class="flex justify-center">
          <select id="login-lang-select" onchange="I18N.setLang(this.value); renderLogin();" class="text-xs font-bold py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer">
            <option value="en" ${I18N.currentLang === 'en' ? 'selected' : ''}>🇬🇧 English</option>
            <option value="am" ${I18N.currentLang === 'am' ? 'selected' : ''}>🇪🇹 አማርኛ (Amharic)</option>
            <option value="om" ${I18N.currentLang === 'om' ? 'selected' : ''}>🌳 Afaan Oromoo</option>
          </select>
        </div>

        <!-- Login Form -->
        <form id="login-form" onsubmit="handleLoginSubmit(event)" class="space-y-4 text-xs">
          <div>
            <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Username / University Account ID</label>
            <input type="text" id="login-username" name="username" value="admin" required placeholder="admin, candidate, evaluator, or superior" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium" />
          </div>

          <div>
            <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Password</label>
            <input type="password" id="login-password" name="password" value="admin123" required placeholder="••••••••" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium" />
          </div>

          <button type="submit" id="login-btn" class="w-full py-3 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-sm shadow-lg shadow-blue-700/25 transition flex items-center justify-center gap-2">
            Sign In to EPES
          </button>
        </form>

        <!-- 4 Roles Fast Demo Switcher from PPT Slide 4 -->
        <div class="pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
          <p class="font-bold text-slate-500 dark:text-slate-400 mb-2 text-center uppercase tracking-wider text-[10px]">Select Role from Proposal (Slide 4):</p>
          <div class="grid grid-cols-2 gap-2">
            <!-- 1. Administrator -->
            <button onclick="fillLogin('admin', 'admin123')" class="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-left border border-slate-200 dark:border-slate-700 hover:border-blue-500 transition">
              <span class="block text-blue-700 dark:text-blue-400 font-extrabold text-[11px]">1. Administrator</span>
              <span class="text-[9px] text-slate-400 font-normal">Manages users, periods & weights</span>
            </button>
            <!-- 2. Candidate -->
            <button onclick="fillLogin('candidate', 'candidate123')" class="p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-left border border-slate-200 dark:border-slate-700 hover:border-indigo-500 transition">
              <span class="block text-indigo-700 dark:text-indigo-400 font-extrabold text-[11px]">2. Candidate</span>
              <span class="text-[9px] text-slate-400 font-normal">Self-evaluates (10%) & views results</span>
            </button>
            <!-- 3. Evaluator (Peer) -->
            <button onclick="fillLogin('evaluator', 'peer123')" class="p-2.5 rounded-xl bg-slate-50 hover:bg-cyan-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-left border border-slate-200 dark:border-slate-700 hover:border-cyan-500 transition">
              <span class="block text-cyan-700 dark:text-cyan-400 font-extrabold text-[11px]">3. Evaluator (Peer)</span>
              <span class="text-[9px] text-slate-400 font-normal">Submits peer scores & comments (20%)</span>
            </button>
            <!-- 4. Superior -->
            <button onclick="fillLogin('superior', 'superior123')" class="p-2.5 rounded-xl bg-slate-50 hover:bg-purple-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-left border border-slate-200 dark:border-slate-700 hover:border-purple-500 transition">
              <span class="block text-purple-700 dark:text-purple-400 font-extrabold text-[11px]">4. Superior (Head)</span>
              <span class="text-[9px] text-slate-400 font-normal">Superior assessment & review (70%)</span>
            </button>
          </div>
        </div>

        <!-- Project Team Members Citation from Slide 1 -->
        <div class="text-[10px] text-slate-400 text-center pt-2">
          Prepared by: Mahlet Zena • Helen Demeke • Tsgereda Mulugeta • Deressa Fufa • Abdulhalim Aliye<br/>
          November 2026 | Adama, Ethiopia
        </div>
      </div>
    </div>
  `;
}

function fillLogin(u, p) {
  document.getElementById('login-username').value = u;
  document.getElementById('login-password').value = p;
  document.getElementById('login-form').dispatchEvent(new Event('submit', { cancelable: true }));
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;
  const btn = document.getElementById('login-btn');

  btn.disabled = true;
  btn.innerText = 'Verifying credentials...';

  try {
    const res = await API.post('/auth/login', { username, password });
    API.setToken(res.token);
    API.setCurrentUser(res.user);
    UI.showToast(`Welcome back, ${res.user.name}`, 'success');
    window.location.hash = '#/dashboard';
  } catch (err) {
    UI.showToast(err.message, 'error');
    btn.disabled = false;
    btn.innerText = 'Sign In to EPES';
  }
}
