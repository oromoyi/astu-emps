// Goals & KPIs Hub View
let goalsList = [];

async function renderGoals() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="flex items-center justify-center min-h-[50vh]">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  `;

  try {
    const user = API.getCurrentUser();
    const res = await API.get('/goals');
    goalsList = res.goals || [];

    const canCreate = user.role === 'admin' || user.role === 'head';

    container.innerHTML = `
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">${I18N.t('navGoals')}</h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Institutional objectives, research milestones, and curriculum modernization tracking</p>
          </div>
          ${canCreate ? `
            <button onclick="openNewGoalModal()" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              Assign New Goal / KPI
            </button>
          ` : ''}
        </div>

        <!-- Goals Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${goalsList.length === 0 ? `
            <div class="col-span-2 bg-white dark:bg-slate-900 rounded-2xl border p-12 text-center text-slate-400 text-xs">
              No goals currently assigned.
            </div>
          ` : goalsList.map(goal => {
            const statusColors = {
              on_track: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
              at_risk: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
              delayed: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
              completed: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
            };

            return `
              <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <div class="flex items-start justify-between gap-2">
                    <span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      ${goal.category || 'Strategic Objective'}
                    </span>
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusColors[goal.status] || ''}">
                      ${goal.status.replace('_', ' ')}
                    </span>
                  </div>

                  <h3 class="text-sm font-bold text-slate-800 dark:text-white mt-2">${goal.title}</h3>
                  <p class="text-xs text-slate-500 mt-1">${goal.description || ''}</p>
                </div>

                <div class="space-y-2">
                  <div class="flex justify-between items-center text-xs">
                    <span class="text-slate-400">Assigned: <strong class="text-slate-700 dark:text-slate-200">${goal.employee_name}</strong></span>
                    <span class="font-extrabold text-blue-600 dark:text-blue-400">${goal.progress}%</span>
                  </div>
                  <div class="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div class="bg-blue-600 h-2 rounded-full transition-all" style="width: ${goal.progress}%"></div>
                  </div>

                  <div class="flex items-center justify-between pt-2 text-[11px] text-slate-400 border-t border-slate-100 dark:border-slate-800">
                    <span>Due: ${goal.target_date}</span>
                    <div class="flex gap-1">
                      <button onclick="incrementGoalProgress(${goal.id}, ${goal.progress}, 10)" class="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded font-bold text-slate-700 dark:text-slate-300">
                        +10%
                      </button>
                      <button onclick="incrementGoalProgress(${goal.id}, ${goal.progress}, 25)" class="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded font-bold text-slate-700 dark:text-slate-300">
                        +25%
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div class="p-8 text-center text-rose-600 bg-rose-50 rounded-2xl">
        <p class="font-bold">Failed to load goals</p>
        <p class="text-xs mt-1">${err.message}</p>
      </div>
    `;
  }
}

async function incrementGoalProgress(id, current, delta) {
  const next = Math.min(100, current + delta);
  const status = next === 100 ? 'completed' : 'on_track';
  try {
    await API.put(`/goals/${id}`, { progress: next, status });
    UI.showToast(`Progress updated to ${next}%`, 'success');
    renderGoals();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

async function openNewGoalModal() {
  try {
    const empRes = await API.get('/employees');
    const employees = empRes.employees || [];

    const content = `
      <form id="new-goal-form" onsubmit="handleCreateGoal(event)" class="space-y-4 text-xs">
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Assign to Staff Member *</label>
          <select name="employee_id" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            ${employees.map(e => `<option value="${e.id}">${e.name} (${e.emp_code})</option>`).join('')}
          </select>
        </div>

        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Goal / KPI Title *</label>
          <input type="text" name="title" placeholder="e.g. Publish SCOPUS-indexed research paper" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700" />
        </div>

        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Strategic Category</label>
          <select name="category" class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <option value="Research & Innovation">Research & Innovation</option>
            <option value="Academic Quality & Teaching">Academic Quality & Teaching</option>
            <option value="Community & Industry Outreach">Community & Industry Outreach</option>
            <option value="Technical Lab Operations">Technical Lab Operations</option>
          </select>
        </div>

        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Description & Expected Key Results</label>
          <textarea name="description" rows="2" class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"></textarea>
        </div>

        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Target Completion Date *</label>
          <input type="date" name="target_date" value="2026-12-31" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700" />
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
          <button type="submit" class="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl shadow-md">Assign Goal</button>
        </div>
      </form>
    `;

    UI.openModal('Assign University Strategic Goal', content, 'max-w-md');
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

async function handleCreateGoal(e) {
  e.preventDefault();
  const form = e.target;
  try {
    await API.post('/goals', {
      employee_id: Number(form.employee_id.value),
      title: form.title.value,
      category: form.category.value,
      description: form.description.value,
      target_date: form.target_date.value,
      progress: 0,
      status: 'on_track'
    });
    UI.closeModal();
    UI.showToast('Goal assigned successfully.', 'success');
    renderGoals();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

