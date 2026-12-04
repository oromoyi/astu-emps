// ASTU EPES Official Department & Senate Report View
let reportsData = null;

async function renderReports() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="flex items-center justify-center min-h-[50vh]">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  `;

  try {
    const res = await API.get('/export/senate-report');
    reportsData = res.report;

    container.innerHTML = `
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div>
            <h1 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">${I18N.t('navReports')}</h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Official staff performance evaluation dossiers, CSV export, and print registers</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="downloadCsvExport()" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              ${I18N.t('exportCsvBtn')}
            </button>
            <button onclick="window.print()" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-md shadow-blue-700/20 transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
              ${I18N.t('printReportBtn')}
            </button>
          </div>
        </div>

        <!-- Official ASTU Document Shell (Formatted for Screen & Print) -->
        <div class="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm print:p-0 print:border-none print:shadow-none space-y-6">
          <!-- Institutional Header (University Letterhead matching Proposal Slide 1 & 8) -->
          <div class="text-center pb-6 border-b-2 border-blue-900 dark:border-slate-700">
            <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-900 text-white font-black text-xl mb-2 shadow">
              ASTU
            </div>
            <h2 class="text-lg font-black text-slate-900 dark:text-white uppercase tracking-wider">
              Adama Science and Technology University
            </h2>
            <h3 class="text-xs font-bold text-blue-800 dark:text-blue-300 uppercase tracking-widest mt-0.5">
              College of Electrical Engineering and Computing • Department of Computer Science and Engineering
            </h3>
            <p class="text-sm font-extrabold text-slate-800 dark:text-slate-200 mt-2">
              Employee Performance Evaluation System (EPES) — Official Report
            </p>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Scoring Model: <strong class="text-slate-800 dark:text-slate-200">${reportsData.scoring_model}</strong>
            </div>
            <div class="flex items-center justify-center gap-3 text-[10px] text-slate-400 mt-2">
              <span>Period: <strong>${reportsData.period}</strong></span>
              <span>•</span>
              <span>Team: <strong>${reportsData.authors}</strong></span>
              <span>•</span>
              <span>Date: <strong>${reportsData.date}</strong></span>
            </div>
          </div>

          <!-- Official Evaluation Summary Table with 3-Tier Components -->
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-300 text-[10px] uppercase tracking-wider">
                  <th class="py-2.5 px-3">#</th>
                  <th class="py-2.5 px-3">Code</th>
                  <th class="py-2.5 px-3">Staff Name</th>
                  <th class="py-2.5 px-3">Position</th>
                  <th class="py-2.5 px-3 text-center">Self (10%)</th>
                  <th class="py-2.5 px-3 text-center">Peer (20%)</th>
                  <th class="py-2.5 px-3 text-center">Superior (70%)</th>
                  <th class="py-2.5 px-3 text-center">Final Score</th>
                  <th class="py-2.5 px-3 text-center">Category (Slide 5)</th>
                  <th class="py-2.5 px-3 text-center">Approved By</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                ${reportsData.records.map((r, idx) => `
                  <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td class="py-2.5 px-3 font-mono text-slate-400">${idx + 1}</td>
                    <td class="py-2.5 px-3 font-mono font-bold text-slate-700 dark:text-slate-300">${r.emp_code}</td>
                    <td class="py-2.5 px-3 font-bold text-slate-800 dark:text-white">${r.name}</td>
                    <td class="py-2.5 px-3 text-slate-500">${r.position}</td>
                    <td class="py-2.5 px-3 text-center font-bold text-indigo-600">${r.self_score !== null ? r.self_score + '%' : '-'}</td>
                    <td class="py-2.5 px-3 text-center font-bold text-blue-600">${r.peer_score !== null ? r.peer_score + '%' : '-'}</td>
                    <td class="py-2.5 px-3 text-center font-bold text-purple-600">${r.superior_score !== null ? r.superior_score + '%' : '-'}</td>
                    <td class="py-2.5 px-3 text-center font-black text-slate-900 dark:text-white text-sm">${r.final_score !== null ? r.final_score + '%' : '-'}</td>
                    <td class="py-2.5 px-3 text-center">${UI.ratingBadge(r.rating)}</td>
                    <td class="py-2.5 px-3 text-center text-slate-500">${r.approved_by_name || 'Administrator'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <!-- Official Signatory Block from Slide 8 -->
          <div class="pt-12 mt-12 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-6 text-xs text-center">
            <div>
              <div class="border-b border-slate-400 pb-1 font-bold text-slate-800 dark:text-white">
                Mahlet Zena
              </div>
              <p class="text-[11px] text-slate-500 mt-1">EPES Administrator / Project Lead</p>
              <p class="text-[10px] text-slate-400">Date: ____ / ____ / ________</p>
            </div>
            <div>
              <div class="border-b border-slate-400 pb-1 font-bold text-slate-800 dark:text-white">
                Dr. Abebe Bekele
              </div>
              <p class="text-[11px] text-slate-500 mt-1">Head, Dept. of Computer Science & Eng.</p>
              <p class="text-[10px] text-slate-400">Date: ____ / ____ / ________</p>
            </div>
            <div>
              <div class="border-b border-slate-400 pb-1 font-bold text-slate-800 dark:text-white">
                Dean, College of EEC
              </div>
              <p class="text-[11px] text-slate-500 mt-1">Academic Affairs Endorsement</p>
              <p class="text-[10px] text-slate-400">Date: ____ / ____ / ________</p>
            </div>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div class="p-8 text-center text-rose-600 bg-rose-50 rounded-2xl">
        <p class="font-bold">Failed to load reports</p>
        <p class="text-xs mt-1">${err.message}</p>
      </div>
    `;
  }
}

async function downloadCsvExport() {
  try {
    const token = API.getToken();
    window.open(`/api/export/csv?token=${token}`, '_blank');
    UI.showToast('CSV export downloaded successfully.', 'success');
  } catch (err) {
    UI.showToast('Export failed: ' + err.message, 'error');
  }
}
