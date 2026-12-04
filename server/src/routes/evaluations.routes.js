const express = require('express');
const { getAll, getOne, runQuery } = require('../config/db');
const { authenticate, requireRole, recordAudit } = require('../middleware/auth');

const router = express.Router();

// Helper to determine Performance Category from Slide 5
const calculateCategory = (score) => {
  if (score >= 90) return 'Outstanding';
  if (score >= 80) return 'Very good';
  if (score >= 70) return 'Good';
  if (score >= 60) return 'Satisfactory';
  return 'Needs improvement';
};

// GET /api/evaluations/weights - Retrieve current configurable weights (Default: 10 / 20 / 70)
router.get('/weights', authenticate, async (req, res) => {
  try {
    const rows = await getAll("SELECT key, value FROM settings WHERE key LIKE 'weight_%'");
    const weights = {
      self: 10,
      peer: 20,
      superior: 70
    };
    rows.forEach(r => {
      if (r.key === 'weight_self') weights.self = Number(r.value);
      if (r.key === 'weight_peer') weights.peer = Number(r.value);
      if (r.key === 'weight_superior') weights.superior = Number(r.value);
    });
    res.json({ success: true, weights });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve evaluation weights.' });
  }
});

// PUT /api/evaluations/weights - Admin updates weights (Slide 5: "Administrator can configure them")
router.put('/weights', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const { self, peer, superior } = req.body;
    const wSelf = Number(self);
    const wPeer = Number(peer);
    const wSup = Number(superior);

    if (wSelf + wPeer + wSup !== 100) {
      return res.status(400).json({ success: false, message: 'The sum of Self, Peer, and Superior weights must equal 100%.' });
    }

    await runQuery("INSERT OR REPLACE INTO settings (key, value) VALUES ('weight_self', ?)", [String(wSelf)]);
    await runQuery("INSERT OR REPLACE INTO settings (key, value) VALUES ('weight_peer', ?)", [String(wPeer)]);
    await runQuery("INSERT OR REPLACE INTO settings (key, value) VALUES ('weight_superior', ?)", [String(wSup)]);

    await recordAudit(req, 'UPDATE_WEIGHTS', 'Settings', 1, `Updated weights: Self ${wSelf}%, Peer ${wPeer}%, Superior ${wSup}%`);

    res.json({ success: true, message: 'Evaluation weights updated successfully.', weights: { self: wSelf, peer: wPeer, superior: wSup } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update weights.' });
  }
});

// GET /api/evaluations/periods - List evaluation periods (Slide 3)
router.get('/periods', authenticate, async (req, res) => {
  try {
    const periods = await getAll('SELECT * FROM evaluation_periods ORDER BY id DESC');
    res.json({ success: true, periods });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve periods.' });
  }
});

// POST /api/evaluations/periods - Create evaluation period (Admin only)
router.post('/periods', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const { title, academic_year, start_date, end_date } = req.body;
    if (!title || !academic_year) {
      return res.status(400).json({ success: false, message: 'Title and academic year are required.' });
    }
    await runQuery(
      `INSERT INTO evaluation_periods (title, academic_year, start_date, end_date, status)
       VALUES (?, ?, ?, ?, 'active')`,
      [title, academic_year, start_date, end_date]
    );
    await recordAudit(req, 'CREATE_PERIOD', 'Period', null, `Created period ${title}`);
    res.status(201).json({ success: true, message: 'Period created successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create period: ' + err.message });
  }
});

// GET /api/evaluations/criteria
router.get('/criteria', authenticate, async (req, res) => {
  try {
    const criteria = await getAll('SELECT * FROM criteria ORDER BY display_order ASC');
    res.json({ success: true, criteria });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve criteria.' });
  }
});

// GET /api/evaluations - List evaluations with role-based visibility & CONFIDENTIALITY ENFORCEMENT
router.get('/', authenticate, async (req, res) => {
  try {
    const { period, status } = req.query;
    const user = req.user;

    let sql = `
      SELECT e.*,
             c.name as candidate_name, c.emp_code as candidate_code, c.department as candidate_department, c.position as candidate_position, c.unit as candidate_unit,
             p.name as peer_name,
             s.name as superior_name,
             appr.name as approved_by_name
      FROM evaluations e
      JOIN employees c ON e.candidate_id = c.id
      LEFT JOIN users p ON e.peer_evaluator_id = p.id
      LEFT JOIN users s ON e.superior_id = s.id
      LEFT JOIN users appr ON e.approved_by = appr.id
      WHERE 1=1
    `;
    const params = [];

    // Role-based filtering
    if (user.role === 'candidate' || user.role === 'staff') {
      sql += ' AND (e.candidate_id = ?)';
      params.push(user.employee_id || -1);
    } else if (user.role === 'evaluator') {
      sql += ' AND (e.peer_evaluator_id = ? OR e.candidate_id = ?)';
      params.push(user.id, user.employee_id || -1);
    } else if (user.role === 'superior' || user.role === 'head') {
      sql += ' AND (e.superior_id = ? OR c.unit = ?)';
      params.push(user.id, user.unit);
    }

    if (period) {
      sql += ' AND e.period = ?';
      params.push(period);
    }
    if (status) {
      sql += ' AND e.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY e.id DESC';

    const rawEvaluations = await getAll(sql, params);

    // CONFIDENTIALITY RULE ENFORCEMENT (Slide 4):
    // "Confidential evaluation feedback: evaluator and superior identities will not be displayed to candidates; only their scores and comments will be shown."
    const isCandidateViewing = (user.role === 'candidate' || user.role === 'staff');

    const sanitizedEvaluations = rawEvaluations.map(ev => {
      const isOwnCandidateRecord = ev.candidate_id === user.employee_id;
      if (isCandidateViewing && isOwnCandidateRecord) {
        return {
          ...ev,
          peer_evaluator_id: null,
          peer_name: 'Peer Evaluator (Identity Protected / Confidential)',
          superior_id: null,
          superior_name: 'Superior Assessor (Identity Protected / Confidential)'
        };
      }
      return ev;
    });

    res.json({ success: true, evaluations: sanitizedEvaluations });
  } catch (err) {
    console.error('Fetch evaluations error:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve evaluations.' });
  }
});

// GET /api/evaluations/:id - Single Evaluation Dossier with Confidentiality Check
router.get('/:id', authenticate, async (req, res) => {
  try {
    const evalId = req.params.id;
    const user = req.user;

    const evaluation = await getOne(
      `SELECT e.*,
              c.name as candidate_name, c.emp_code as candidate_code, c.department as candidate_department, c.position as candidate_position, c.unit as candidate_unit, c.email as candidate_email,
              p.name as peer_name,
              s.name as superior_name,
              appr.name as approved_by_name
       FROM evaluations e
       JOIN employees c ON e.candidate_id = c.id
       LEFT JOIN users p ON e.peer_evaluator_id = p.id
       LEFT JOIN users s ON e.superior_id = s.id
       LEFT JOIN users appr ON e.approved_by = appr.id
       WHERE e.id = ?`,
      [evalId]
    );

    if (!evaluation) {
      return res.status(404).json({ success: false, message: 'Evaluation not found.' });
    }

    // Confidentiality enforcement for candidates
    const isOwnCandidate = user.employee_id === evaluation.candidate_id;
    if (isOwnCandidate && (user.role === 'candidate' || user.role === 'staff')) {
      evaluation.peer_evaluator_id = null;
      evaluation.peer_name = 'Peer Evaluator (Identity Protected / Confidential)';
      evaluation.superior_id = null;
      evaluation.superior_name = 'Superior Assessor (Identity Protected / Confidential)';
    }

    // Get current configured weights
    const weightRows = await getAll("SELECT key, value FROM settings WHERE key LIKE 'weight_%'");
    const weights = { self: 10, peer: 20, superior: 70 };
    weightRows.forEach(r => {
      if (r.key === 'weight_self') weights.self = Number(r.value);
      if (r.key === 'weight_peer') weights.peer = Number(r.value);
      if (r.key === 'weight_superior') weights.superior = Number(r.value);
    });

    res.json({ success: true, evaluation, weights });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch evaluation details.' });
  }
});

// Helper to recalculate final score using weights: (Self * w_self + Peer * w_peer + Superior * w_superior) / 100
const recalculateEvaluation = async (evalId) => {
  const ev = await getOne('SELECT * FROM evaluations WHERE id = ?', [evalId]);
  if (!ev) return;

  const weightRows = await getAll("SELECT key, value FROM settings WHERE key LIKE 'weight_%'");
  let wSelf = 10, wPeer = 20, wSup = 70;
  weightRows.forEach(r => {
    if (r.key === 'weight_self') wSelf = Number(r.value);
    if (r.key === 'weight_peer') wPeer = Number(r.value);
    if (r.key === 'weight_superior') wSup = Number(r.value);
  });

  // Calculate only if components are present
  const selfVal = ev.self_score !== null ? ev.self_score : 0;
  const peerVal = ev.peer_score !== null ? ev.peer_score : 0;
  const supVal = ev.superior_score !== null ? ev.superior_score : 0;

  // Final score formula: Final Score = (Self * w_self%) + (Peer * w_peer%) + (Superior * w_superior%)
  const finalScore = Math.round(((selfVal * (wSelf / 100)) + (peerVal * (wPeer / 100)) + (supVal * (wSup / 100))) * 10) / 10;
  const rating = calculateCategory(finalScore);

  let newStatus = ev.status;
  if (ev.self_score !== null && ev.peer_score !== null && ev.superior_score !== null) {
    if (newStatus !== 'approved') {
      newStatus = 'submitted';
    }
  }

  await runQuery(
    `UPDATE evaluations
     SET final_score = ?, rating = ?, status = ?
     WHERE id = ?`,
    [finalScore, rating, newStatus, evalId]
  );
};

// POST /api/evaluations/assign - Admin assigns Candidate, Peer Evaluator, Superior (Slide 3 & 4)
router.post('/assign', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const { candidate_id, peer_evaluator_id, superior_id, period } = req.body;

    if (!candidate_id || !period) {
      return res.status(400).json({ success: false, message: 'Candidate and Period are required.' });
    }

    const existing = await getOne(
      'SELECT id FROM evaluations WHERE candidate_id = ? AND period = ?',
      [candidate_id, period]
    );

    if (existing) {
      await runQuery(
        `UPDATE evaluations
         SET peer_evaluator_id = COALESCE(?, peer_evaluator_id),
             superior_id = COALESCE(?, superior_id)
         WHERE id = ?`,
        [peer_evaluator_id, superior_id, existing.id]
      );
      return res.json({ success: true, message: 'Assignment updated for candidate in this period.' });
    }

    const result = await runQuery(
      `INSERT INTO evaluations (
        candidate_id, employee_id, peer_evaluator_id, superior_id, evaluator_id,
        period, status
      ) VALUES (?, ?, ?, ?, ?, ?, 'in_progress')`,
      [candidate_id, candidate_id, peer_evaluator_id, superior_id, superior_id, period]
    );

    await recordAudit(req, 'ASSIGN_EVALUATION', 'Evaluation', result.lastID, `Assigned evaluation for candidate #${candidate_id} (${period})`);

    // Notify Peer Evaluator if assigned
    if (peer_evaluator_id) {
      await runQuery(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES (?, 'Peer Evaluation Assignment', 'You have been assigned to evaluate a colleague for ${period}.', 'action_required', '#/evaluations')`,
        [peer_evaluator_id]
      );
    }

    // Notify Superior if assigned
    if (superior_id) {
      await runQuery(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES (?, 'Superior Assessment Assignment', 'You have been assigned as superior evaluator for ${period}.', 'action_required', '#/evaluations')`,
        [superior_id]
      );
    }

    res.status(201).json({ success: true, message: 'Evaluation assignment recorded successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to assign evaluation: ' + err.message });
  }
});

// POST /api/evaluations/:id/submit-self - Candidate completes Self-Evaluation (Slide 4 & 5: 10%)
router.post('/:id/submit-self', authenticate, async (req, res) => {
  try {
    const evalId = req.params.id;
    const { score, comments } = req.body;
    const user = req.user;

    const evaluation = await getOne('SELECT * FROM evaluations WHERE id = ?', [evalId]);
    if (!evaluation) return res.status(404).json({ success: false, message: 'Evaluation not found.' });

    // Validate permission
    if (user.role === 'candidate' && user.employee_id !== evaluation.candidate_id) {
      return res.status(403).json({ success: false, message: 'You can only submit self-evaluation for your own dossier.' });
    }

    const numScore = Math.min(100, Math.max(0, Number(score)));

    await runQuery(
      `UPDATE evaluations
       SET self_score = ?, self_comments = ?, self_submitted_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [numScore, comments || '', evalId]
    );

    await recalculateEvaluation(evalId);
    await recordAudit(req, 'SUBMIT_SELF_EVALUATION', 'Evaluation', evalId, `Self score: ${numScore}%`);

    // Notify Superior that self-evaluation is ready
    if (evaluation.superior_id) {
      await runQuery(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES (?, 'Self-Evaluation Submitted', 'Candidate has submitted self-evaluation for ${evaluation.period}.', 'info', '#/evaluations')`,
        [evaluation.superior_id]
      );
    }

    res.json({ success: true, message: 'Self-evaluation recorded successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to record self-evaluation: ' + err.message });
  }
});

// POST /api/evaluations/:id/submit-peer - Peer completes Peer Evaluation (Slide 4 & 5: 20%)
router.post('/:id/submit-peer', authenticate, async (req, res) => {
  try {
    const evalId = req.params.id;
    const { score, comments } = req.body;
    const user = req.user;

    const evaluation = await getOne('SELECT * FROM evaluations WHERE id = ?', [evalId]);
    if (!evaluation) return res.status(404).json({ success: false, message: 'Evaluation not found.' });

    if (user.role === 'evaluator' && evaluation.peer_evaluator_id !== user.id && user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You are not the designated peer evaluator for this candidate.' });
    }

    const numScore = Math.min(100, Math.max(0, Number(score)));

    await runQuery(
      `UPDATE evaluations
       SET peer_score = ?, peer_comments = ?, peer_submitted_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [numScore, comments || '', evalId]
    );

    await recalculateEvaluation(evalId);
    await recordAudit(req, 'SUBMIT_PEER_EVALUATION', 'Evaluation', evalId, `Peer score: ${numScore}%`);

    res.json({ success: true, message: 'Peer evaluation recorded successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to record peer evaluation: ' + err.message });
  }
});

// POST /api/evaluations/:id/submit-superior - Superior completes Superior Assessment (Slide 4 & 5: 70%)
router.post('/:id/submit-superior', authenticate, async (req, res) => {
  try {
    const evalId = req.params.id;
    const { score, comments, strengths, areas_for_improvement } = req.body;
    const user = req.user;

    const evaluation = await getOne('SELECT * FROM evaluations WHERE id = ?', [evalId]);
    if (!evaluation) return res.status(404).json({ success: false, message: 'Evaluation not found.' });

    if (user.role === 'superior' && evaluation.superior_id !== user.id && user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You are not the designated superior for this candidate.' });
    }

    const numScore = Math.min(100, Math.max(0, Number(score)));

    await runQuery(
      `UPDATE evaluations
       SET superior_score = ?, superior_comments = ?, strengths = ?, areas_for_improvement = ?,
           superior_submitted_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [numScore, comments || '', strengths || '', areas_for_improvement || '', evalId]
    );

    await recalculateEvaluation(evalId);
    await recordAudit(req, 'SUBMIT_SUPERIOR_EVALUATION', 'Evaluation', evalId, `Superior score: ${numScore}%`);

    // Notify Administrator that evaluation is ready for review
    const admins = await getAll("SELECT id FROM users WHERE role = 'admin'");
    for (const a of admins) {
      await runQuery(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES (?, 'Evaluation Ready for Approval', 'Superior assessment submitted for period ${evaluation.period}.', 'action_required', '#/evaluations')`,
        [a.id]
      );
    }

    res.json({ success: true, message: 'Superior assessment recorded successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to record superior assessment: ' + err.message });
  }
});

// POST /api/evaluations/:id/approve - Administrator approves & finalizes evaluation (Slide 4)
router.post('/:id/approve', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const evalId = req.params.id;
    const evaluation = await getOne(
      `SELECT e.*, c.name as candidate_name, c.id as cand_id
       FROM evaluations e
       JOIN employees c ON e.candidate_id = c.id
       WHERE e.id = ?`,
      [evalId]
    );

    if (!evaluation) return res.status(404).json({ success: false, message: 'Evaluation not found.' });

    await runQuery(
      `UPDATE evaluations
       SET status = 'approved', approved_at = CURRENT_TIMESTAMP, approved_by = ?
       WHERE id = ?`,
      [req.user.id, evalId]
    );

    await recordAudit(req, 'APPROVE_EVALUATION', 'Evaluation', evalId, `Final score: ${evaluation.final_score}% (${evaluation.rating})`);

    // Notify Candidate that results are published
    const candUser = await getOne('SELECT id FROM users WHERE employee_id = ?', [evaluation.candidate_id]);
    if (candUser) {
      await runQuery(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES (?, 'Evaluation Approved', 'Your official performance results for ${evaluation.period} have been finalized.', 'success', '#/evaluations')`,
        [candUser.id]
      );
    }

    // Automated Performance Improvement Plan (PIP) if category is "Needs improvement" (< 60)
    if (evaluation.final_score !== null && evaluation.final_score < 60) {
      await runQuery(
        `INSERT INTO pip_records (
          employee_id, evaluation_id, title, weak_criteria, recommended_trainings,
          action_plan, mentor_name, deadline, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, date('now', '+60 days'), 'active')`,
        [
          evaluation.candidate_id,
          evalId,
          `Academic Performance Growth Plan (${evaluation.period})`,
          JSON.stringify(['Teaching Pedagogy', 'Coursework Organization']),
          JSON.stringify([
            'ASTU Faculty Professional Development Program (FPDP)',
            'Research Publication & Grant Writing Workshop'
          ]),
          'Weekly milestone check-ins with Department Technical Committee.',
          'Assigned Senior Faculty Mentor'
        ]
      );
    }

    res.json({ success: true, message: 'Evaluation successfully approved and finalized.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Approval failed: ' + err.message });
  }
});

// POST /api/evaluations/:id/respond - Candidate sign-off & feedback comments (Slide 4)
router.post('/:id/respond', authenticate, async (req, res) => {
  try {
    const evalId = req.params.id;
    const { response } = req.body;
    const user = req.user;

    const evaluation = await getOne('SELECT * FROM evaluations WHERE id = ?', [evalId]);
    if (!evaluation) return res.status(404).json({ success: false, message: 'Evaluation not found.' });

    if (user.role === 'candidate' && user.employee_id !== evaluation.candidate_id) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    await runQuery(
      'UPDATE evaluations SET employee_response = ? WHERE id = ?',
      [response, evalId]
    );

    await recordAudit(req, 'CANDIDATE_RESPONSE', 'Evaluation', evalId, 'Candidate submitted acknowledgment comments');

    res.json({ success: true, message: 'Response recorded successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to record response.' });
  }
});

module.exports = router;
