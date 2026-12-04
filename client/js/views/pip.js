// Performance Improvement Plans (PIP) & Targeted Training Center
let pipsList = [];

async function renderPip() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="flex items-center justify-center min-h-[50vh]">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  `;

  try {
    const user = API.getCurrentUser();
    const res = await API.get('/pip');
    pipsList = res.pips || [];

    const canCreate = user.role === 'admin' || user.role === 'head';

    container.innerHTML = `
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">${I18N.t('navPip')}</h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Structured growth interventions, faculty development training modules, and mentorship tracking</p>
          </div>
          ${canCreate ? `
            <button onclick="openNewPipModal()" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-500/20 transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              Initiate Support Plan (PIP)
            </button>
          ` : ''}
        </div>

        <!-- PIP List Cards -->
        ${pipsList.length === 0 ? `
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
            <div class="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3 text-xl">✓</div>
            <h3 class="text-base font-bold text-slate-800 dark:text-white">No Personnel Currently on Support Plans</h3>
            <p class="text-xs text-slate-400 mt-1">All evaluated personnel meet or exceed institutional benchmark standards.</p>
          </div>
        ` : `
          <div class="grid grid-cols-1 gap-4">
            ${pipsList.map(pip => `
              <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div class="flex items-center gap-2">
                      <h3 class="text-base font-black text-slate-800 dark:text-white">${pip.title}</h3>
                      <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        pip.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }">
                        ${pip.status === 'completed' ? 'Resolved / Completed' : 'Active Growth Plan'}
                      </span>
                    </div>
                    <p class="text-xs text-slate-500 mt-1">
                      Staff: <span class="font-bold text-slate-800 dark:text-slate-200">${pip.employee_name}</span> (${pip.emp_code}) • ${pip.department}
                    </p>
                  </div>

                  <div class="flex items-center gap-3">
                    <div class="text-right">
                      <span class="text-xs text-slate-400">Milestone Progress:</span>
                      <div class="text-lg font-black text-rose-600 dark:text-rose-400">${pip.progress}%</div>
                    </div>
                    <button onclick="openUpdatePipModal(${pip.id}, ${pip.progress}, '${pip.status}')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition">
                      Update Progress
                    </button>
                  </div>
                </div>

                <!-- Progress Bar -->
                <div class="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div class="bg-gradient-to-r from-rose-500 to-amber-500 h-2.5 rounded-full" style="width: ${pip.progress}%"></div>
                </div>

                <!-- Targeted Training & Action Plan Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                  <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                    <div class="font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                      <span>🎯</span> Action Plan & Milestones:
                    </div>
                    <p class="text-slate-600 dark:text-slate-300 leading-relaxed">${pip.action_plan}</p>
                    <div class="mt-3 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-200/50 dark:border-slate-700/50">
                      <span>Mentor: <strong class="text-slate-700 dark:text-slate-200">${pip.mentor_name}</strong></span>
                      <span>Target: <strong class="text-rose-600">${pip.deadline}</strong></span>
                    </div>
                  </div>

                  <div class="p-3 rounded-xl bg-blue-50/50 dark:bg-slate-800/40 border border-blue-100 dark:border-slate-800">
                    <div class="font-bold text-blue-900 dark:text-blue-300 mb-1 flex items-center gap-1.5">
                      <span>📚</span> Recommended Development Modules:
                    </div>
                    <ul class="space-y-1 text-slate-600 dark:text-slate-300 list-disc list-inside">
                      ${pip.recommended_trainings.map(t => `<li>${t}</li>`).join('')}
                    </ul>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div class="p-8 text-center text-rose-600 bg-rose-50 rounded-2xl">
        <p class="font-bold">Failed to load PIP records</p>
        <p class="text-xs mt-1">${err.message}</p>
      </div>
    `;
  }
}

// Update PIP Progress Modal
function openUpdatePipModal(pipId, currentProgress, currentStatus) {
  const content = `
    <form id="update-pip-form" onsubmit="handleUpdatePip(event, ${pipId})" class="space-y-4 text-xs">
      <div>
        <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Milestone Completion Progress (%)</label>
        <div class="flex items-center gap-3">
          <input type="range" min="0" max="100" value="${currentProgress}" oninput="document.getElementById('pip-pct-val').innerText = this.value + '%'" name="progress" class="flex-1 accent-rose-600" />
          <span id="pip-pct-val" class="font-black text-rose-600 text-sm w-12">${currentProgress}%</span>
        </div>
      </div>

      <div>
        <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Support Plan Status</label>
        <select name="status" class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100">
          <option value="active" ${currentStatus === 'active' ? 'selected' : ''}>Active - Under Mentorship</option>
          <option value="in_progress" ${currentStatus === 'in_progress' ? 'selected' : ''}>In Progress - Training Underway</option>
          <option value="completed" ${currentStatus === 'completed' ? 'selected' : ''}>Completed - Performance Criteria Met</option>
        </select>
      </div>

      <div class="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <button type="button" onclick="UI.closeModal()" class="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
        <button type="submit" class="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl shadow-md">Update Record</button>
      </div>
    </form>
  `;
  UI.openModal('Update Performance Improvement Plan', content, 'max-w-md');
}

async function handleUpdatePip(e, pipId) {
  e.preventDefault();
  const form = e.target;
  try {
    await API.put(`/pip/${pipId}`, {
      progress: Number(form.progress.value),
      status: form.status.value
    });
    UI.closeModal();
    UI.showToast('PIP progress updated successfully.', 'success');
    renderPip();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

// Initiate Support Plan Modal
async function openNewPipModal() {
  try {
    const empRes = await API.get('/employees');
    const employees = empRes.employees || [];

    const content = `
      <form id="new-pip-form" onsubmit="handleCreatePip(event)" class="space-y-4 text-xs">
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Select Staff Member *</label>
          <select name="employee_id" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            ${employees.map(e => `<option value="${e.id}">${e.name} (${e.emp_code}) - ${e.department}</option>`).join('')}
          </select>
        </div>

        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Plan Title *</label>
          <input type="text" name="title" placeholder="e.g. Research Publishing & Lab Protocol Development" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700" />
        </div>

        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Action Plan & Milestones *</label>
          <textarea name="action_plan" rows="3" placeholder="Specify weekly check-ins, deliverables, and targets..." required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"></textarea>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Assigned Senior Mentor</label>
            <input type="text" name="mentor_name" placeholder="e.g. Prof. Tadesse Kebede" class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700" />
          </div>
          <div>
            <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Target Completion Date *</label>
            <input type="date" name="deadline" value="2026-12-31" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700" />
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
          <button type="submit" class="px-5 py-2 bg-rose-600 text-white font-bold rounded-xl shadow-md">Initiate Support Plan</button>
        </div>
      </form>
    `;

    UI.openModal('Initiate Faculty Growth & Support Plan (PIP)', content, 'max-w-xl');
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

async function handleCreatePip(e) {
  e.preventDefault();
  const form = e.target;
  try {
    await API.post('/pip', {
      employee_id: Number(form.employee_id.value),
      title: form.title.value,
      action_plan: form.action_plan.value,
      mentor_name: form.mentor_name.value,
      deadline: form.deadline.value,
      weak_criteria: ['Job Quality', 'Initiative'],
      recommended_trainings: [
        'ASTU Faculty Professional Development Program (FPDP)',
        'Research Grant Writing & Scholarly Publishing Workshop'
      ]
    });
    UI.closeModal();
    UI.showToast('Growth plan initiated successfully.', 'success');
    renderPip();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

