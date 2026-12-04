// Employees Directory & Management View
let employeesData = [];

async function renderEmployees() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="flex items-center justify-center min-h-[50vh]">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  `;

  try {
    const user = API.getCurrentUser();
    const [empRes, unitsRes] = await Promise.all([
      API.get('/employees'),
      API.get('/employees/units/all')
    ]);

    employeesData = empRes.employees || [];
    const units = unitsRes.units || [];

    const isHrAdmin = user.role === 'admin';

    container.innerHTML = `
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">${I18N.t('navEmployees')}</h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Directory of ASTU academic faculties, administrative staff, and technical officers</p>
          </div>
          ${isHrAdmin ? `
            <button onclick="openAddEmployeeModal()" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              Register New Personnel
            </button>
          ` : ''}
        </div>

        <!-- Filter & Search Toolbar -->
        <div class="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3">
          <div class="relative flex-1">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            <input type="text" id="emp-search-input" oninput="filterEmployeesTable()" placeholder="${I18N.t('searchPlaceholder')}" class="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-xl text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div class="flex gap-2">
            <select id="emp-unit-filter" onchange="filterEmployeesTable()" class="py-2 px-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-xl text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">${I18N.t('filterAll')}</option>
              ${units.map(u => `<option value="${u}">${u}</option>`).join('')}
            </select>

            <select id="emp-type-filter" onchange="filterEmployeesTable()" class="py-2 px-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-xl text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">All Types</option>
              <option value="academic">Academic Faculty</option>
              <option value="admin">Administrative</option>
              <option value="technical">Technical Lab Staff</option>
            </select>
          </div>
        </div>

        <!-- Employees Table -->
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th class="py-3 px-4">Staff Member</th>
                  <th class="py-3 px-4">Code / Department</th>
                  <th class="py-3 px-4">School / Unit</th>
                  <th class="py-3 px-4">Position / Type</th>
                  <th class="py-3 px-4 text-center">Latest Appraisal</th>
                  <th class="py-3 px-4 text-right">${I18N.t('actions')}</th>
                </tr>
              </thead>
              <tbody id="employees-table-body" class="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                ${renderEmployeeRows(employeesData)}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div class="p-8 text-center text-rose-600 bg-rose-50 dark:bg-rose-950/30 rounded-2xl border border-rose-200">
        <p class="font-bold">Failed to load employee directory</p>
        <p class="text-xs text-slate-500 mt-1">${err.message}</p>
      </div>
    `;
  }
}

function renderEmployeeRows(list) {
  if (!list || list.length === 0) {
    return `<tr><td colspan="6" class="py-8 text-center text-slate-400">No staff members found matching criteria.</td></tr>`;
  }

  const typeLabels = {
    academic: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">Academic</span>',
    admin: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300">Administrative</span>',
    technical: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">Technical</span>'
  };

  return list.map(emp => {
    const evalData = emp.latest_evaluation;
    return `
      <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
        <td class="py-3 px-4">
          <div class="font-bold text-slate-800 dark:text-white">${emp.name}</div>
          <div class="text-[11px] text-slate-400">${emp.email}</div>
        </td>
        <td class="py-3 px-4">
          <div class="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">${emp.emp_code}</div>
          <div class="text-[11px] text-slate-400">${emp.department}</div>
        </td>
        <td class="py-3 px-4">
          <span class="text-slate-700 dark:text-slate-300 font-medium">${emp.unit}</span>
        </td>
        <td class="py-3 px-4">
          <div class="font-semibold text-slate-800 dark:text-slate-200">${emp.position}</div>
          <div>${typeLabels[emp.type] || emp.type}</div>
        </td>
        <td class="py-3 px-4 text-center">
          ${evalData ? `
            <div class="font-black text-slate-800 dark:text-white">${evalData.final_score}%</div>
            <div>${UI.ratingBadge(evalData.rating)}</div>
          ` : `
            <span class="text-[11px] text-slate-400 italic">No appraisal</span>
          `}
        </td>
        <td class="py-3 px-4 text-right">
          <button onclick="viewEmployeeProfile(${emp.id})" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition">
            360° Profile
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function filterEmployeesTable() {
  const search = document.getElementById('emp-search-input').value.toLowerCase().trim();
  const unit = document.getElementById('emp-unit-filter').value;
  const type = document.getElementById('emp-type-filter').value;

  const filtered = employeesData.filter(emp => {
    const matchSearch = !search ||
      emp.name.toLowerCase().includes(search) ||
      emp.emp_code.toLowerCase().includes(search) ||
      emp.department.toLowerCase().includes(search) ||
      emp.email.toLowerCase().includes(search);

    const matchUnit = !unit || emp.unit === unit;
    const matchType = !type || emp.type === type;

    return matchSearch && matchUnit && matchType;
  });

  document.getElementById('employees-table-body').innerHTML = renderEmployeeRows(filtered);
}

// 360-Degree Employee Profile Modal
async function viewEmployeeProfile(empId) {
  try {
    const res = await API.get(`/employees/${empId}`);
    const { employee, evaluations, goals, pips } = res;

    const content = `
      <div class="space-y-6">
        <!-- Profile Banner -->
        <div class="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800/80 border border-blue-100 dark:border-slate-700">
          <div class="w-14 h-14 rounded-2xl bg-blue-600 text-white font-black text-xl flex items-center justify-center shadow-md">
            ${employee.name.charAt(0)}
          </div>
          <div class="flex-1">
            <h4 class="text-base font-extrabold text-slate-800 dark:text-white">${employee.name}</h4>
            <p class="text-xs text-slate-500 dark:text-slate-400">${employee.position} • ${employee.department}</p>
            <div class="flex flex-wrap gap-2 mt-2">
              <span class="text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/40 px-2 py-0.5 rounded-md">${employee.emp_code}</span>
              <span class="text-[11px] text-slate-500">${employee.unit}</span>
              <span class="text-[11px] text-slate-500">• Joined: ${employee.hired_date}</span>
            </div>
          </div>
        </div>

        <!-- Historical Performance -->
        <div>
          <h5 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Performance Appraisal History</h5>
          ${evaluations.length === 0 ? `
            <p class="text-xs text-slate-400 italic py-2">No historical evaluations recorded yet.</p>
          ` : `
            <div class="divide-y divide-slate-100 dark:divide-slate-800 border rounded-xl overflow-hidden">
              ${evaluations.map(ev => `
                <div class="p-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <div>
                    <div class="font-bold text-xs text-slate-800 dark:text-white">${ev.period}</div>
                    <div class="text-[11px] text-slate-400">Evaluator: ${ev.evaluator_name || 'N/A'}</div>
                  </div>
                  <div class="flex items-center gap-3">
                    <div class="text-right">
                      <div class="text-sm font-black text-blue-600 dark:text-blue-400">${ev.final_score}%</div>
                      <div class="text-[10px] text-slate-400">${ev.rating}</div>
                    </div>
                    <div>${UI.statusBadge(ev.status)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <!-- Active Goals -->
        <div>
          <h5 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Assigned Institutional Goals & KPIs</h5>
          ${goals.length === 0 ? `
            <p class="text-xs text-slate-400 italic py-2">No active goals assigned.</p>
          ` : `
            <div class="space-y-2">
              ${goals.map(g => `
                <div class="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                  <div class="flex justify-between items-center text-xs font-bold text-slate-800 dark:text-white">
                    <span>${g.title}</span>
                    <span class="text-blue-600">${g.progress}%</span>
                  </div>
                  <div class="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 mt-2">
                    <div class="bg-blue-600 h-1.5 rounded-full" style="width: ${g.progress}%"></div>
                  </div>
                  <div class="text-[10px] text-slate-400 mt-1 flex justify-between">
                    <span>Target: ${g.target_date}</span>
                    <span class="uppercase font-semibold">${g.status}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <!-- PIP Status -->
        ${pips.length > 0 ? `
          <div class="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
            <h5 class="text-xs font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <span>⚠️</span> Active Performance Improvement Plan (PIP)
            </h5>
            <p class="text-xs text-rose-700 dark:text-rose-200 mt-1">${pips[0].title}</p>
            <div class="text-[11px] text-rose-600 mt-1">Mentor: ${pips[0].mentor_name} • Deadline: ${pips[0].deadline}</div>
          </div>
        ` : ''}

        <div class="flex justify-end pt-2">
          <button onclick="UI.closeModal()" class="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl hover:bg-slate-300 transition">
            Close
          </button>
        </div>
      </div>
    `;

    UI.openModal(`360° Staff Profile: ${employee.name}`, content, 'max-w-2xl');
  } catch (err) {
    UI.showToast('Failed to load profile: ' + err.message, 'error');
  }
}

// Add New Employee Modal (HR Admin only)
function openAddEmployeeModal() {
  const content = `
    <form id="add-emp-form" onsubmit="handleAddEmployee(event)" class="space-y-4 text-xs">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Employee Code *</label>
          <input type="text" name="emp_code" placeholder="e.g. ASTU-AC-305" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100" />
        </div>
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Full Name (with Title) *</label>
          <input type="text" name="name" placeholder="e.g. Dr. Almaz Tefera" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Institutional Email *</label>
          <input type="email" name="email" placeholder="almaz.tefera@astu.edu.et" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100" />
        </div>
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Personnel Type *</label>
          <select name="type" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100">
            <option value="academic">Academic Faculty</option>
            <option value="admin">Administrative</option>
            <option value="technical">Technical Lab Staff</option>
          </select>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">School / Directorate *</label>
          <select name="unit" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100">
            <option value="School of Electrical Engineering & Computing (SoEEC)">School of Electrical Engineering & Computing (SoEEC)</option>
            <option value="School of Civil Engineering & Architecture (SoCEA)">School of Civil Engineering & Architecture (SoCEA)</option>
            <option value="School of Mechanical, Chemical & Materials Engineering (SoMCME)">School of Mechanical, Chemical & Materials Engineering (SoMCME)</option>
            <option value="School of Applied Natural Sciences (SoANS)">School of Applied Natural Sciences (SoANS)</option>
            <option value="ICT & Computing Directorate">ICT & Computing Directorate</option>
            <option value="Human Resources Directorate">Human Resources Directorate</option>
          </select>
        </div>
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Department *</label>
          <input type="text" name="department" placeholder="e.g. Computer Science & Engineering" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Position / Rank *</label>
          <input type="text" name="position" placeholder="e.g. Assistant Professor" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100" />
        </div>
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Appointment Date *</label>
          <input type="date" name="hired_date" value="2023-09-01" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100" />
        </div>
      </div>

      <div class="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
        <button type="button" onclick="UI.closeModal()" class="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-200">
          ${I18N.t('cancel')}
        </button>
        <button type="submit" class="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-500/20">
          Save Personnel Record
        </button>
      </div>
    </form>
  `;

  UI.openModal('Register New University Personnel', content, 'max-w-xl');
}

async function handleAddEmployee(e) {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData.entries());

  try {
    await API.post('/employees', data);
    UI.closeModal();
    UI.showToast('Staff member registered successfully.', 'success');
    renderEmployees();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

