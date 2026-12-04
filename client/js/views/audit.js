// System Audit Trail View (HR Admin Only)
async function renderAudit() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="flex items-center justify-center min-h-[50vh]">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  `;

  try {
    const res = await API.get('/audit');
    const logs = res.logs || [];

    container.innerHTML = `
      <div class="space-y-6">
        <div>
          <h1 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">${I18N.t('navAudit')}</h1>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Tamper-evident chronological log of all appraisal submissions, approvals, role changes, and system access</p>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th class="py-3 px-4">Timestamp</th>
                  <th class="py-3 px-4">Actor</th>
                  <th class="py-3 px-4">Action Event</th>
                  <th class="py-3 px-4">Entity</th>
                  <th class="py-3 px-4">Audit Details</th>
                  <th class="py-3 px-4">IP Address</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                ${logs.map(log => `
                  <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td class="py-3 px-4 font-mono text-[11px] text-slate-500">${log.created_at}</td>
                    <td class="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">${log.username}</td>
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 border border-slate-200 dark:border-slate-700">
                        ${log.action}
                      </span>
                    </td>
                    <td class="py-3 px-4 text-slate-600 dark:text-slate-400">${log.entity_type} #${log.entity_id || '-'}</td>
                    <td class="py-3 px-4 text-slate-700 dark:text-slate-300">${log.details}</td>
                    <td class="py-3 px-4 font-mono text-slate-400 text-[11px]">${log.ip_address}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div class="p-8 text-center text-rose-600 bg-rose-50 rounded-2xl">
        <p class="font-bold">Failed to load audit logs</p>
        <p class="text-xs mt-1">${err.message}</p>
      </div>
    `;
  }
}

