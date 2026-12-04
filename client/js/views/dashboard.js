// Dashboard View Controller - ASTU CSE Employee Performance Evaluation System (EPES)
async function renderDashboard() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="flex items-center justify-center min-h-[50vh]">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  `;

  try {
    const [summaryRes, schoolsRes, distRes, rankRes, weightsRes] = await Promise.all([
      API.get('/analytics/summary'),
      API.get('/analytics/school-comparison'),
      API.get('/analytics/rating-distribution'),
      API.get('/analytics/rankings'),
      API.get('/evaluations/weights')
    ]);

    const s = summaryRes.summary;
    const schools = schoolsRes.schools;
    const dist = distRes.distribution;
    const { top_performers, needs_support } = rankRes;
    const weights = weightsRes.weights || { self: 10, peer: 20, superior: 70 };
    const user = API.getCurrentUser();

    container.innerHTML = `
      <div class="space-y-6">
        <!-- Welcome Banner with Department of Computer Science & Engineering Branding -->
        <div class="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-6 md:p-8 text-white shadow-xl">
          <div class="relative z-10 max-w-2xl">
            <span class="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/20 mb-3 backdrop-blur-sm text-amber-300">
              Department of Computer Science and Engineering • ASTU EPES
            </span>
            <h1 class="text-2xl md:text-3xl font-extrabold tracking-tight">
              ${I18N.t('welcome')}, ${user.name}
            </h1>
            <p class="mt-2 text-slate-300 text-sm leading-relaxed">
              Automated staff performance evaluation system collecting Self (10%), Peer (20%), and Superior (70%) structured feedback.
            </p>
          </div>
          <!-- Decorative geometric accent -->
          <div class="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-blue-500/10 blur-3xl pointer-events-none"></div>
        </div>

        <!-- Formula Banner from Slide 5 -->
        <div class="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div>
            <span class="font-extrabold text-blue-700 dark:text-blue-400 uppercase tracking-wider text-[11px]">Proposed Scoring Model (Slide 5):</span>
            <div class="text-slate-800 dark:text-slate-100 font-bold mt-0.5 text-sm">
              Final Score = (Self × ${weights.self}%) + (Peer × ${weights.peer}%) + (Superior × ${weights.superior}%)
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold">Self: ${weights.self}%</span>
            <span class="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold">Peer: ${weights.peer}%</span>
            <span class="px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold">Superior: ${weights.superior}%</span>
          </div>
        </div>

        <!-- KPI Metrics Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- Card 1 -->
          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">${I18N.t('totalEmployees')}</p>
              <h3 class="text-2xl font-black text-slate-800 dark:text-white mt-1">${s.total_employees}</h3>
              <span class="text-xs font-medium text-emerald-600 flex items-center gap-1 mt-1">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active Personnel
              </span>
            </div>
            <div class="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 flex items-center justify-center font-bold text-xl">
              👥
            </div>
          </div>

          <!-- Card 2 -->
          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">${I18N.t('averageScore')}</p>
              <h3 class="text-2xl font-black text-slate-800 dark:text-white mt-1">${s.average_score}%</h3>
              <span class="text-xs font-semibold text-blue-700 mt-1 block">
                ${s.average_score >= 80 ? 'Very good Band' : 'Institutional Target Met'}
              </span>
            </div>
            <div class="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xl">
              🎯
            </div>
          </div>

          <!-- Card 3 -->
          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">${I18N.t('pendingApprovals')}</p>
              <h3 class="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">${s.pending_approvals}</h3>
              <a href="#/evaluations" class="text-xs font-semibold text-amber-600 hover:underline mt-1 block">
                Review Evaluations &rarr;
              </a>
            </div>
            <div class="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xl">
              ⏳
            </div>
          </div>

          <!-- Card 4 -->
          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">${I18N.t('activePips')}</p>
              <h3 class="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">${s.active_pips}</h3>
              <a href="#/pip" class="text-xs font-semibold text-rose-600 hover:underline mt-1 block">
                Mentorship Active &rarr;
              </a>
            </div>
            <div class="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-xl">
              📈
            </div>
          </div>
        </div>

        <!-- Charts Section -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Department Benchmarks (2 cols) -->
          <div class="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="font-bold text-slate-800 dark:text-white text-base">${I18N.t('schoolComparison')}</h3>
                <p class="text-xs text-slate-400">Average evaluation score across departments</p>
              </div>
              <span class="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Current Academic Year
              </span>
            </div>

            <div class="space-y-4 pt-2">
              ${schools.map(school => {
                const pct = school.avg_score || 0;
                return `
                  <div>
                    <div class="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      <span class="truncate max-w-[280px]" title="${school.unit}">${school.unit}</span>
                      <span class="text-blue-700 dark:text-blue-400 font-extrabold">${pct}%</span>
                    </div>
                    <div class="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden flex">
                      <div class="bg-gradient-to-r from-blue-700 to-indigo-600 h-full rounded-full transition-all duration-500" style="width: ${pct}%"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- 5 Rating Categories Distribution from Slide 5 (1 col) -->
          <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <h3 class="font-bold text-slate-800 dark:text-white text-base">${I18N.t('ratingDistribution')}</h3>
              <p class="text-xs text-slate-400 mb-4">5 Performance categories (Slide 5)</p>

              <div class="space-y-2.5">
                ${[
                  { band: 'Outstanding', range: '90 – 100', color: 'bg-purple-500' },
                  { band: 'Very good', range: '80 – 89', color: 'bg-emerald-500' },
                  { band: 'Good', range: '70 – 79', color: 'bg-blue-500' },
                  { band: 'Satisfactory', range: '60 – 69', color: 'bg-amber-500' },
                  { band: 'Needs improvement', range: 'Below 60', color: 'bg-rose-500' }
                ].map(item => {
                  const count = dist[item.band] || 0;
                  return `
                    <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                      <div class="flex items-center gap-2">
                        <span class="w-3 h-3 rounded-full ${item.color}"></span>
                        <div>
                          <span class="text-xs font-bold text-slate-800 dark:text-slate-100 block">${item.band}</span>
                          <span class="text-[10px] text-slate-400">${item.range}</span>
                        </div>
                      </div>
                      <span class="text-xs font-black text-slate-800 dark:text-white px-2 py-0.5 rounded-md bg-white dark:bg-slate-700 shadow-sm">${count} staff</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <a href="#/evaluations" class="mt-4 block text-center py-2.5 px-4 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition">
              Explore All Evaluations &rarr;
            </a>
          </div>
        </div>

        <!-- Leaderboards Section -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Top Performers -->
          <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 class="font-bold text-slate-800 dark:text-white text-base mb-1 flex items-center gap-2">
              <span>🏆</span> ${I18N.t('topPerformers')}
            </h3>
            <p class="text-xs text-slate-400 mb-4">Highest final calculated scores</p>

            <div class="divide-y divide-slate-100 dark:divide-slate-800">
              ${top_performers.slice(0, 4).map((p, idx) => `
                <div class="py-3 flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <span class="w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 font-extrabold text-xs flex items-center justify-center">
                      #${idx + 1}
                    </span>
                    <div>
                      <div class="text-xs font-bold text-slate-800 dark:text-white">${p.name}</div>
                      <div class="text-[11px] text-slate-400">${p.department} • ${p.position}</div>
                    </div>
                  </div>
                  <div class="text-right">
                    <span class="text-sm font-black text-emerald-600 dark:text-emerald-400">${p.final_score}%</span>
                    <div class="text-[10px] text-slate-400">${p.rating}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Needs Support (<60%) -->
          <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 class="font-bold text-slate-800 dark:text-white text-base mb-1 flex items-center gap-2">
              <span>🛡️</span> ${I18N.t('needsSupport')}
            </h3>
            <p class="text-xs text-slate-400 mb-4">Staff enrolled in targeted faculty development & PIP</p>

            <div class="divide-y divide-slate-100 dark:divide-slate-800">
              ${needs_support.length === 0 ? `
                <p class="text-xs text-slate-400 py-6 text-center">All personnel currently meet institutional targets.</p>
              ` : needs_support.map(p => `
                <div class="py-3 flex items-center justify-between">
                  <div>
                    <div class="text-xs font-bold text-slate-800 dark:text-white">${p.name}</div>
                    <div class="text-[11px] text-slate-400">${p.department}</div>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 rounded-md border border-rose-200 dark:border-rose-800">
                      ${p.final_score}%
                    </span>
                    <a href="#/pip" class="px-2.5 py-1 text-xs font-semibold rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100">
                      View PIP
                    </a>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div class="p-8 text-center text-rose-600 bg-rose-50 dark:bg-rose-950/30 rounded-2xl border border-rose-200">
        <p class="font-bold">Failed to load dashboard data</p>
        <p class="text-xs text-slate-500 mt-1">${err.message}</p>
        <button onclick="renderDashboard()" class="mt-4 px-4 py-2 bg-blue-700 text-white rounded-xl text-xs font-bold">Retry</button>
      </div>
    `;
  }
}
