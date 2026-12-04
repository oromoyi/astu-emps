// ASTU EPES Evaluations & Multi-Tier Feedback View Controller
// Compliant with ASTU CSE Bachelor Project Proposal Requirements (Self 10% + Peer 20% + Superior 70%)
let evaluationsList = [];
let currentWeights = { self: 10, peer: 20, superior: 70 };

async function renderEvaluations() {
  const container = document.getElementById('view-content');
  container.innerHTML = `
    <div class="flex items-center justify-center min-h-[50vh]">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  `;

  try {
    const user = API.getCurrentUser();
    const [evalsRes, weightsRes] = await Promise.all([
      API.get('/evaluations'),
      API.get('/evaluations/weights')
    ]);

    evaluationsList = evalsRes.evaluations || [];
    if (weightsRes && weightsRes.weights) {
      currentWeights = weightsRes.weights;
    }

    const isAdmin = user.role === 'admin';
    const isCandidate = user.role === 'candidate' || user.role === 'staff';
    const isPeer = user.role === 'evaluator';
    const isSuperior = user.role === 'superior' || user.role === 'head';

    container.innerHTML = `
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">${I18N.t('evaluationsTitle')}</h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Multi-tier scoring: Self (${currentWeights.self}%), Peer (${currentWeights.peer}%), Superior (${currentWeights.superior}%)</p>
          </div>
          <div class="flex items-center gap-2">
            ${isAdmin ? `
              <button onclick="openConfigureWeightsModal()" class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition">
                ⚙️ Configure Weights (${currentWeights.self}/${currentWeights.peer}/${currentWeights.superior})
              </button>
              <button onclick="openAssignEvaluationModal()" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-md shadow-blue-700/20 transition">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                ${I18N.t('newEvaluationBtn')}
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Formula Banner from Slide 5 -->
        <div class="p-4 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div class="text-[11px] font-bold text-amber-400 uppercase tracking-wider">ASTU CSE Scoring Model (Slide 5)</div>
            <div class="text-sm font-black tracking-tight mt-0.5">
              Final Score = (Self × ${currentWeights.self}%) + (Peer × ${currentWeights.peer}%) + (Superior × ${currentWeights.superior}%)
            </div>
            <div class="text-[11px] text-slate-300 mt-1">
              Rating bands: 90-100 Outstanding | 80-89 Very good | 70-79 Good | 60-69 Satisfactory | &lt;60 Needs improvement
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="px-3 py-1 rounded-xl text-xs font-bold bg-white/10 border border-white/20">
              Weights Sum: ${currentWeights.self + currentWeights.peer + currentWeights.superior}%
            </span>
          </div>
        </div>

        <!-- Confidentiality Notice Banner (Slide 4) -->
        <div class="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
          <span class="text-base">🔒</span>
          <div>
            <strong class="font-bold">Confidential Evaluation Feedback Policy (Slide 4):</strong>
            <p class="text-[11px] mt-0.5">${I18N.t('confidentialNotice')}</p>
          </div>
        </div>

        <!-- Filter tabs -->
        <div class="flex border-b border-slate-200 dark:border-slate-800 gap-6 text-xs font-bold">
          <button onclick="filterEvaluationsTab('all', this)" class="pb-3 border-b-2 border-blue-600 text-blue-600 dark:text-blue-400 eval-tab-btn">
            All Records (${evaluationsList.length})
          </button>
          <button onclick="filterEvaluationsTab('in_progress', this)" class="pb-3 border-b-2 border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 eval-tab-btn">
            In Progress (${evaluationsList.filter(e => e.status === 'in_progress').length})
          </button>
          <button onclick="filterEvaluationsTab('submitted', this)" class="pb-3 border-b-2 border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 eval-tab-btn">
            Ready for Approval (${evaluationsList.filter(e => e.status === 'submitted').length})
          </button>
          <button onclick="filterEvaluationsTab('approved', this)" class="pb-3 border-b-2 border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 eval-tab-btn">
            Final Approved (${evaluationsList.filter(e => e.status === 'approved').length})
          </button>
        </div>

        <!-- Evaluations Table -->
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th class="py-3 px-4">Candidate</th>
                  <th class="py-3 px-4">Period</th>
                  <th class="py-3 px-4 text-center">Self (10%)</th>
                  <th class="py-3 px-4 text-center">Peer (20%)</th>
                  <th class="py-3 px-4 text-center">Superior (70%)</th>
                  <th class="py-3 px-4 text-center">Final Score</th>
                  <th class="py-3 px-4 text-center">Status</th>
                  <th class="py-3 px-4 text-right">${I18N.t('actions')}</th>
                </tr>
              </thead>
              <tbody id="evaluations-table-body" class="divide-y divide-slate-100 dark:divide-slate-800">
                ${renderEvaluationRows(evaluationsList)}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div class="p-8 text-center text-rose-600 bg-rose-50 dark:bg-rose-950/30 rounded-2xl border border-rose-200">
        <p class="font-bold">Failed to load evaluations</p>
        <p class="text-xs text-slate-500 mt-1">${err.message}</p>
      </div>
    `;
  }
}

function renderEvaluationRows(list) {
  if (!list || list.length === 0) {
    return `<tr><td colspan="8" class="py-8 text-center text-slate-400">No evaluations found in this category.</td></tr>`;
  }

  const currentUser = API.getCurrentUser();

  return list.map(ev => {
    const isOwnCandidate = currentUser.employee_id === ev.candidate_id;
    const canSelf = (currentUser.role === 'candidate' || currentUser.role === 'staff' || currentUser.role === 'admin') && isOwnCandidate && ev.self_score === null;
    const canPeer = (currentUser.role === 'evaluator' || currentUser.role === 'admin') && (currentUser.id === ev.peer_evaluator_id || currentUser.role === 'admin') && ev.peer_score === null;
    const canSuperior = (currentUser.role === 'superior' || currentUser.role === 'head' || currentUser.role === 'admin') && (currentUser.id === ev.superior_id || currentUser.role === 'admin') && ev.superior_score === null;

    return `
      <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
        <td class="py-3 px-4">
          <div class="font-bold text-slate-800 dark:text-white">${ev.candidate_name}</div>
          <div class="text-[11px] text-slate-400">${ev.candidate_code || ''} • ${ev.candidate_department || ''}</div>
        </td>
        <td class="py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">
          ${ev.period}
        </td>
        <!-- Self 10% -->
        <td class="py-3 px-4 text-center">
          ${ev.self_score !== null ? `
            <span class="font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-800">
              ${ev.self_score}%
            </span>
          ` : `
            ${canSelf ? `
              <button onclick="openSelfEvaluationModal(${ev.id})" class="px-2 py-1 rounded bg-indigo-600 text-white font-bold text-[10px] hover:bg-indigo-700">
                Self (10%)
              </button>
            ` : '<span class="text-slate-400 italic text-[11px]">Pending</span>'}
          `}
        </td>
        <!-- Peer 20% -->
        <td class="py-3 px-4 text-center">
          ${ev.peer_score !== null ? `
            <span class="font-black text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-md border border-blue-200 dark:border-blue-800">
              ${ev.peer_score}%
            </span>
          ` : `
            ${canPeer ? `
              <button onclick="openPeerEvaluationModal(${ev.id})" class="px-2 py-1 rounded bg-blue-600 text-white font-bold text-[10px] hover:bg-blue-700">
                Peer (20%)
              </button>
            ` : '<span class="text-slate-400 italic text-[11px]">Pending</span>'}
          `}
        </td>
        <!-- Superior 70% -->
        <td class="py-3 px-4 text-center">
          ${ev.superior_score !== null ? `
            <span class="font-black text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 px-2 py-0.5 rounded-md border border-purple-200 dark:border-purple-800">
              ${ev.superior_score}%
            </span>
          ` : `
            ${canSuperior ? `
              <button onclick="openSuperiorEvaluationModal(${ev.id})" class="px-2 py-1 rounded bg-purple-600 text-white font-bold text-[10px] hover:bg-purple-700">
                Superior (70%)
              </button>
            ` : '<span class="text-slate-400 italic text-[11px]">Pending</span>'}
          `}
        </td>
        <!-- Final Score & Rating -->
        <td class="py-3 px-4 text-center">
          ${ev.final_score !== null ? `
            <div class="font-black text-slate-800 dark:text-white text-sm">${ev.final_score}%</div>
            <div>${UI.ratingBadge(ev.rating)}</div>
          ` : '<span class="text-slate-400 italic text-[11px]">Awaiting tiers</span>'}
        </td>
        <td class="py-3 px-4 text-center">
          ${UI.statusBadge(ev.status)}
        </td>
        <td class="py-3 px-4 text-right space-x-1">
          <button onclick="viewEvaluationDetails(${ev.id})" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition">
            Dossier
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function filterEvaluationsTab(status, btnElement) {
  document.querySelectorAll('.eval-tab-btn').forEach(b => {
    b.classList.remove('border-blue-600', 'text-blue-600', 'dark:text-blue-400');
    b.classList.add('border-transparent', 'text-slate-400');
  });
  btnElement.classList.add('border-blue-600', 'text-blue-600', 'dark:text-blue-400');
  btnElement.classList.remove('border-transparent', 'text-slate-400');

  const filtered = status === 'all'
    ? evaluationsList
    : evaluationsList.filter(e => e.status === status);

  document.getElementById('evaluations-table-body').innerHTML = renderEvaluationRows(filtered);
}

// 360-Degree Evaluation Detailed Dossier Modal with Strict Confidentiality
async function viewEvaluationDetails(evalId) {
  try {
    const res = await API.get(`/evaluations/${evalId}`);
    const { evaluation, weights } = res;
    const currentUser = API.getCurrentUser();
    const isAdmin = currentUser.role === 'admin';
    const isOwnCandidate = currentUser.employee_id === evaluation.candidate_id;

    const content = `
      <div class="space-y-6">
        <!-- Banner -->
        <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2">
              <h4 class="text-base font-extrabold text-slate-800 dark:text-white">${evaluation.candidate_name}</h4>
              ${UI.statusBadge(evaluation.status)}
            </div>
            <p class="text-xs text-slate-500 mt-1">${evaluation.candidate_position} • ${evaluation.candidate_department}</p>
            <p class="text-[11px] text-slate-400 mt-0.5">Academic Period: <span class="font-bold text-slate-700 dark:text-slate-200">${evaluation.period}</span></p>
          </div>
          <div class="text-right">
            <div class="text-2xl font-black text-blue-700 dark:text-blue-400">
              ${evaluation.final_score !== null ? evaluation.final_score + '%' : 'In Progress'}
            </div>
            <div>${UI.ratingBadge(evaluation.rating)}</div>
          </div>
        </div>

        <!-- 3-Tier Multi-Component Score Breakdown from Slide 5 -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <!-- Tier 1: Self Evaluation (10%) -->
          <div class="p-4 rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-950/20">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider">1. Self-Evaluation</span>
              <span class="text-xs font-extrabold text-indigo-700 dark:text-indigo-400">Weight: ${weights.self}%</span>
            </div>
            <div class="text-2xl font-black text-indigo-700 dark:text-indigo-300 mt-2">
              ${evaluation.self_score !== null ? evaluation.self_score + '%' : 'Pending'}
            </div>
            <p class="text-[11px] text-slate-600 dark:text-slate-400 mt-2 italic">
              "${evaluation.self_comments || 'No self-evaluation comments entered.'}"
            </p>
          </div>

          <!-- Tier 2: Peer Evaluation (20%) -->
          <div class="p-4 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider">2. Peer Evaluation</span>
              <span class="text-xs font-extrabold text-blue-700 dark:text-blue-400">Weight: ${weights.peer}%</span>
            </div>
            <div class="text-2xl font-black text-blue-700 dark:text-blue-300 mt-2">
              ${evaluation.peer_score !== null ? evaluation.peer_score + '%' : 'Pending'}
            </div>
            <div class="text-[10px] text-slate-400 mt-1">Evaluator: <strong class="text-slate-700 dark:text-slate-300">${evaluation.peer_name}</strong></div>
            <p class="text-[11px] text-slate-600 dark:text-slate-400 mt-2 italic">
              "${evaluation.peer_comments || 'No peer comments entered yet.'}"
            </p>
          </div>

          <!-- Tier 3: Superior Assessment (70%) -->
          <div class="p-4 rounded-xl border border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/20">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider">3. Superior Assessment</span>
              <span class="text-xs font-extrabold text-purple-700 dark:text-purple-400">Weight: ${weights.superior}%</span>
            </div>
            <div class="text-2xl font-black text-purple-700 dark:text-purple-300 mt-2">
              ${evaluation.superior_score !== null ? evaluation.superior_score + '%' : 'Pending'}
            </div>
            <div class="text-[10px] text-slate-400 mt-1">Superior: <strong class="text-slate-700 dark:text-slate-300">${evaluation.superior_name}</strong></div>
            <p class="text-[11px] text-slate-600 dark:text-slate-400 mt-2 italic">
              "${evaluation.superior_comments || 'No superior comments entered yet.'}"
            </p>
          </div>
        </div>

        <!-- Qualitative Strengths & Development -->
        ${evaluation.strengths || evaluation.areas_for_improvement ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div class="font-bold text-slate-700 dark:text-slate-200 mb-1">Key Strengths Demonstrated:</div>
              <p class="text-slate-600 dark:text-slate-300">${evaluation.strengths || 'None specified.'}</p>
            </div>
            <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
              <div class="font-bold text-slate-700 dark:text-slate-200 mb-1">Target Areas for Development:</div>
              <p class="text-slate-600 dark:text-slate-300">${evaluation.areas_for_improvement || 'None specified.'}</p>
            </div>
          </div>
        ` : ''}

        <!-- Employee Sign-off / Response -->
        ${evaluation.employee_response ? `
          <div class="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-slate-800/60 border border-emerald-200 dark:border-slate-700 text-xs">
            <div class="font-bold text-emerald-900 dark:text-emerald-300 mb-1">Candidate Sign-off & Feedback:</div>
            <p class="text-slate-700 dark:text-slate-300">${evaluation.employee_response}</p>
          </div>
        ` : ''}

        <!-- Actions -->
        <div class="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <div>
            ${isOwnCandidate && !evaluation.employee_response && evaluation.status === 'approved' ? `
              <button onclick="openCandidateResponseModal(${evaluation.id})" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20">
                ${I18N.t('respond')}
              </button>
            ` : ''}
          </div>

          <div class="flex items-center gap-2">
            <button onclick="UI.closeModal()" class="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-200">
              Close
            </button>
            ${isAdmin && evaluation.status !== 'approved' && evaluation.final_score !== null ? `
              <button onclick="handleApproveEvaluation(${evaluation.id})" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md shadow-emerald-500/20">
                ${I18N.t('approve')}
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;

    UI.openModal(`360° Evaluation Dossier: ${evaluation.candidate_name}`, content, 'max-w-3xl');
  } catch (err) {
    UI.showToast('Failed to load dossier: ' + err.message, 'error');
  }
}

// Modal 1: Candidate Self-Evaluation (Slide 4 & 5: 10%)
function openSelfEvaluationModal(evalId) {
  const content = `
    <form id="self-eval-form" onsubmit="handleSelfEvaluationSubmit(event, ${evalId})" class="space-y-4 text-xs">
      <div class="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200">
        <p class="font-bold">Tier 1: Self-Evaluation (Weight: ${currentWeights.self}%)</p>
        <p class="text-[11px] mt-0.5">Objectively rate your performance, syllabus delivery, and university contributions (0 - 100).</p>
      </div>

      <div>
        <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Self-Appraisal Score (0 - 100) *</label>
        <input type="number" name="score" min="0" max="100" value="85" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-sm" />
      </div>

      <div>
        <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Self-Assessment Notes & Key Accomplishments *</label>
        <textarea name="comments" rows="3" placeholder="Outline your key teaching achievements, research publications, or community services..." required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"></textarea>
      </div>

      <div class="flex justify-end gap-2 pt-2 border-t">
        <button type="button" onclick="UI.closeModal()" class="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
        <button type="submit" class="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md">Submit Self-Evaluation</button>
      </div>
    </form>
  `;
  UI.openModal('Complete Self-Evaluation (10%)', content, 'max-w-md');
}

async function handleSelfEvaluationSubmit(e, evalId) {
  e.preventDefault();
  const form = e.target;
  try {
    await API.post(`/evaluations/${evalId}/submit-self`, {
      score: Number(form.score.value),
      comments: form.comments.value
    });
    UI.closeModal();
    UI.showToast('Self-evaluation submitted successfully.', 'success');
    renderEvaluations();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

// Modal 2: Peer Evaluation (Slide 4 & 5: 20%)
function openPeerEvaluationModal(evalId) {
  const content = `
    <form id="peer-eval-form" onsubmit="handlePeerEvaluationSubmit(event, ${evalId})" class="space-y-4 text-xs">
      <div class="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200">
        <p class="font-bold">Tier 2: Peer Evaluation (Weight: ${currentWeights.peer}%)</p>
        <p class="text-[11px] mt-0.5">Submit peer score and comments for the assigned candidate. Your identity will remain confidential to the candidate.</p>
      </div>

      <div>
        <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Peer Score (0 - 100) *</label>
        <input type="number" name="score" min="0" max="100" value="82" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-sm" />
      </div>

      <div>
        <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Peer Feedback & Observations *</label>
        <textarea name="comments" rows="3" placeholder="Provide constructive feedback regarding colleague cooperation, committee work, and technical contribution..." required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"></textarea>
      </div>

      <div class="flex justify-end gap-2 pt-2 border-t">
        <button type="button" onclick="UI.closeModal()" class="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
        <button type="submit" class="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md">Submit Peer Evaluation</button>
      </div>
    </form>
  `;
  UI.openModal('Submit Peer Evaluation (20%)', content, 'max-w-md');
}

async function handlePeerEvaluationSubmit(e, evalId) {
  e.preventDefault();
  const form = e.target;
  try {
    await API.post(`/evaluations/${evalId}/submit-peer`, {
      score: Number(form.score.value),
      comments: form.comments.value
    });
    UI.closeModal();
    UI.showToast('Peer evaluation recorded successfully.', 'success');
    renderEvaluations();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

// Modal 3: Superior Assessment (Slide 4 & 5: 70%)
function openSuperiorEvaluationModal(evalId) {
  const content = `
    <form id="superior-eval-form" onsubmit="handleSuperiorEvaluationSubmit(event, ${evalId})" class="space-y-4 text-xs">
      <div class="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-200">
        <p class="font-bold">Tier 3: Superior Assessment (Weight: ${currentWeights.superior}%)</p>
        <p class="text-[11px] mt-0.5">Department Head / Supervisor performance assessment. Evaluates core responsibilities, deliverables, and ethics.</p>
      </div>

      <div>
        <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Superior Assessment Score (0 - 100) *</label>
        <input type="number" name="score" min="0" max="100" value="88" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-sm" />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Key Strengths Demonstrated</label>
          <textarea name="strengths" rows="2" placeholder="e.g. Excellent teaching and classroom engagement..." class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"></textarea>
        </div>
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Areas for Development</label>
          <textarea name="areas_for_improvement" rows="2" placeholder="e.g. Increase peer-reviewed research outputs..." class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"></textarea>
        </div>
      </div>

      <div>
        <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Superior Assessment Comments *</label>
        <textarea name="comments" rows="3" placeholder="Official supervisory evaluation remarks for the university record..." required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"></textarea>
      </div>

      <div class="flex justify-end gap-2 pt-2 border-t">
        <button type="button" onclick="UI.closeModal()" class="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
        <button type="submit" class="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md">Submit Superior Assessment</button>
      </div>
    </form>
  `;
  UI.openModal('Complete Superior Assessment (70%)', content, 'max-w-xl');
}

async function handleSuperiorEvaluationSubmit(e, evalId) {
  e.preventDefault();
  const form = e.target;
  try {
    await API.post(`/evaluations/${evalId}/submit-superior`, {
      score: Number(form.score.value),
      comments: form.comments.value,
      strengths: form.strengths.value,
      areas_for_improvement: form.areas_for_improvement.value
    });
    UI.closeModal();
    UI.showToast('Superior assessment recorded successfully.', 'success');
    renderEvaluations();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

// Modal 4: Configure Scoring Weights (Slide 5: "Administrator can configure them")
function openConfigureWeightsModal() {
  const content = `
    <form id="weights-form" onsubmit="handleUpdateWeights(event)" class="space-y-4 text-xs">
      <div class="p-3 rounded-xl bg-blue-50 dark:bg-slate-800 border border-blue-200 dark:border-slate-700">
        <p class="font-bold text-blue-900 dark:text-blue-300">Configurable Evaluation Weights (Slide 5)</p>
        <p class="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">The sum of all three components must equal exactly 100%.</p>
      </div>

      <div class="space-y-3">
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Self-Evaluation Weight (%)</label>
          <input type="number" id="w-self" name="self" min="0" max="100" value="${currentWeights.self}" oninput="updateWeightsTotal()" class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 font-bold" required />
        </div>
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Peer Evaluation Weight (%)</label>
          <input type="number" id="w-peer" name="peer" min="0" max="100" value="${currentWeights.peer}" oninput="updateWeightsTotal()" class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 font-bold" required />
        </div>
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Superior Assessment Weight (%)</label>
          <input type="number" id="w-sup" name="superior" min="0" max="100" value="${currentWeights.superior}" oninput="updateWeightsTotal()" class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 font-bold" required />
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-between font-bold">
        <span>Total Sum:</span>
        <span id="weights-sum-badge" class="px-2 py-0.5 rounded text-xs text-emerald-600 font-black">100% (Valid)</span>
      </div>

      <div class="flex justify-end gap-2 pt-2 border-t">
        <button type="button" onclick="UI.closeModal()" class="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
        <button type="submit" id="save-weights-btn" class="px-5 py-2 bg-blue-700 text-white font-bold rounded-xl shadow-md">Save Weights Configuration</button>
      </div>
    </form>
  `;
  UI.openModal('Configure Evaluation Scoring Model', content, 'max-w-md');
}

function updateWeightsTotal() {
  const self = Number(document.getElementById('w-self').value) || 0;
  const peer = Number(document.getElementById('w-peer').value) || 0;
  const sup = Number(document.getElementById('w-sup').value) || 0;
  const total = self + peer + sup;

  const badge = document.getElementById('weights-sum-badge');
  const btn = document.getElementById('save-weights-btn');
  if (total === 100) {
    badge.innerText = '100% (Valid)';
    badge.className = 'px-2 py-0.5 rounded text-xs text-emerald-600 font-black';
    btn.disabled = false;
  } else {
    badge.innerText = `${total}% (Must equal 100%)`;
    badge.className = 'px-2 py-0.5 rounded text-xs text-rose-600 font-black';
    btn.disabled = true;
  }
}

async function handleUpdateWeights(e) {
  e.preventDefault();
  const form = e.target;
  try {
    const res = await API.put('/evaluations/weights', {
      self: form.self.value,
      peer: form.peer.value,
      superior: form.superior.value
    });
    currentWeights = res.weights;
    UI.closeModal();
    UI.showToast('Weights updated to ' + currentWeights.self + '% / ' + currentWeights.peer + '% / ' + currentWeights.superior + '%', 'success');
    renderEvaluations();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

// Modal 5: Assign Evaluator & Superior (Slide 3: "Automate evaluator assignment")
async function openAssignEvaluationModal() {
  try {
    const [empRes, periodsRes] = await Promise.all([
      API.get('/employees'),
      API.get('/evaluations/periods')
    ]);
    const employees = empRes.employees || [];
    const periods = periodsRes.periods || [];

    const content = `
      <form id="assign-eval-form" onsubmit="handleAssignEvaluationSubmit(event)" class="space-y-4 text-xs">
        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Select Candidate to Evaluate *</label>
          <select name="candidate_id" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <option value="">-- Choose Candidate --</option>
            ${employees.map(e => `<option value="${e.id}">${e.name} (${e.emp_code}) - ${e.position}</option>`).join('')}
          </select>
        </div>

        <div>
          <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Evaluation Period *</label>
          <select name="period" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            ${periods.map(p => `<option value="${p.title}">${p.title} (${p.status})</option>`).join('')}
          </select>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Assign Peer Evaluator *</label>
            <select name="peer_evaluator_id" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
              <option value="3">Yonas Tadesse (Peer Evaluator)</option>
              <option value="4">Dr. Abebe Bekele</option>
              <option value="1">Mahlet Zena</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Assign Superior Assessor *</label>
            <select name="superior_id" required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
              <option value="4">Dr. Abebe Bekele (Department Head / Superior)</option>
              <option value="1">Mahlet Zena (HR Administrator)</option>
            </select>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t">
          <button type="button" onclick="UI.closeModal()" class="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
          <button type="submit" class="px-5 py-2 bg-blue-700 text-white font-bold rounded-xl shadow-md">Create Assignment</button>
        </div>
      </form>
    `;
    UI.openModal('Assign Candidate, Peer & Superior', content, 'max-w-lg');
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

async function handleAssignEvaluationSubmit(e) {
  e.preventDefault();
  const form = e.target;
  try {
    await API.post('/evaluations/assign', {
      candidate_id: Number(form.candidate_id.value),
      period: form.period.value,
      peer_evaluator_id: Number(form.peer_evaluator_id.value),
      superior_id: Number(form.superior_id.value)
    });
    UI.closeModal();
    UI.showToast('Evaluation assignment established.', 'success');
    renderEvaluations();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

// HR Approve Evaluation
async function handleApproveEvaluation(evalId) {
  if (!confirm('Are you sure you want to approve and finalize this staff performance evaluation?')) return;
  try {
    await API.post(`/evaluations/${evalId}/approve`, {});
    UI.closeModal();
    UI.showToast('Evaluation approved and officially finalized.', 'success');
    renderEvaluations();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

// Candidate Sign-off Response Modal
function openCandidateResponseModal(evalId) {
  const content = `
    <form id="cand-response-form" onsubmit="handleCandidateResponse(event, ${evalId})" class="space-y-4 text-xs">
      <div>
        <label class="block font-bold text-slate-700 dark:text-slate-200 mb-1">Candidate Sign-Off & Acknowledgment Comments *</label>
        <textarea name="response" rows="4" placeholder="Enter your comments or acknowledgment of the results..." required class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"></textarea>
      </div>
      <div class="flex justify-end gap-2">
        <button type="button" onclick="UI.closeModal()" class="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
        <button type="submit" class="px-5 py-2 bg-emerald-600 text-white font-bold rounded-xl shadow-md">Sign-Off & Submit</button>
      </div>
    </form>
  `;
  UI.openModal('Candidate Sign-off & Acknowledgment', content, 'max-w-md');
}

async function handleCandidateResponse(e, evalId) {
  e.preventDefault();
  const response = e.target.response.value;
  try {
    await API.post(`/evaluations/${evalId}/respond`, { response });
    UI.closeModal();
    UI.showToast('Acknowledgment response recorded.', 'success');
    renderEvaluations();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}
