const express = require('express');
const { getAll, getOne } = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/analytics/summary
router.get('/summary', authenticate, async (req, res) => {
  try {
    const isHead = req.user.role === 'head';
    const unitFilter = isHead ? 'WHERE unit = ?' : '';
    const unitParam = isHead ? [req.user.unit] : [];

    // Total employees
    const empCount = await getOne(`SELECT COUNT(*) as count FROM employees ${unitFilter}`, unitParam);

    // Evaluations stats
    let evalSql = `
      SELECT COUNT(*) as total_evals,
             AVG(CASE WHEN e.status = 'approved' THEN e.final_score END) as avg_score,
             SUM(CASE WHEN e.status = 'submitted' THEN 1 ELSE 0 END) as pending_approvals,
             SUM(CASE WHEN e.status = 'approved' THEN 1 ELSE 0 END) as approved_count,
             SUM(CASE WHEN e.status = 'approved' AND e.final_score >= 90 THEN 1 ELSE 0 END) as outstanding_count,
             SUM(CASE WHEN e.status = 'approved' AND e.final_score < 70 THEN 1 ELSE 0 END) as needs_support_count
      FROM evaluations e
      JOIN employees emp ON e.employee_id = emp.id
    `;
    if (isHead) {
      evalSql += ' WHERE emp.unit = ?';
    }
    const evalStats = await getOne(evalSql, unitParam);

    // Active PIPs
    let pipSql = `
      SELECT COUNT(*) as count
      FROM pip_records p
      JOIN employees emp ON p.employee_id = emp.id
      WHERE p.status IN ('active', 'in_progress')
    `;
    if (isHead) {
      pipSql += ' AND emp.unit = ?';
    }
    const pipCount = await getOne(pipSql, unitParam);

    // Active Goals
    let goalSql = `
      SELECT COUNT(*) as count,
             AVG(g.progress) as avg_progress
      FROM goals g
      JOIN employees emp ON g.employee_id = emp.id
      WHERE g.status != 'completed'
    `;
    if (isHead) {
      goalSql += ' AND emp.unit = ?';
    }
    const goalStats = await getOne(goalSql, unitParam);

    res.json({
      success: true,
      summary: {
        total_employees: empCount.count,
        total_evaluations: evalStats.total_evals || 0,
        approved_evaluations: evalStats.approved_count || 0,
        pending_approvals: evalStats.pending_approvals || 0,
        average_score: evalStats.avg_score ? Math.round(evalStats.avg_score * 10) / 10 : 0,
        outstanding_count: evalStats.outstanding_count || 0,
        needs_support_count: evalStats.needs_support_count || 0,
        active_pips: pipCount.count || 0,
        active_goals: goalStats.count || 0,
        avg_goal_progress: goalStats.avg_progress ? Math.round(goalStats.avg_progress) : 0
      }
    });
  } catch (err) {
    console.error('Analytics summary error:', err);
    res.status(500).json({ success: false, message: 'Failed to compute analytics summary.' });
  }
});

// GET /api/analytics/school-comparison
router.get('/school-comparison', authenticate, async (req, res) => {
  try {
    const schoolStats = await getAll(`
      SELECT emp.unit,
             COUNT(DISTINCT emp.id) as staff_count,
             COUNT(CASE WHEN e.status = 'approved' THEN e.id END) as evaluated_count,
             AVG(CASE WHEN e.status = 'approved' THEN e.final_score END) as avg_score
      FROM employees emp
      LEFT JOIN evaluations e ON emp.id = e.employee_id
      GROUP BY emp.unit
      ORDER BY avg_score DESC
    `);

    const formatted = schoolStats.map(s => ({
      unit: s.unit,
      staff_count: s.staff_count,
      evaluated_count: s.evaluated_count,
      avg_score: s.avg_score ? Math.round(s.avg_score * 10) / 10 : 0
    }));

    res.json({ success: true, schools: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve school benchmarks.' });
  }
});

// GET /api/analytics/rating-distribution
router.get('/rating-distribution', authenticate, async (req, res) => {
  try {
    const isHead = req.user.role === 'head';
    let sql = `
      SELECT e.rating, COUNT(*) as count
      FROM evaluations e
      JOIN employees emp ON e.employee_id = emp.id
      WHERE e.status = 'approved'
    `;
    const params = [];
    if (isHead) {
      sql += ' AND emp.unit = ?';
      params.push(req.user.unit);
    }
    sql += ' GROUP BY e.rating';

    const rows = await getAll(sql, params);
    const bands = {
      'Outstanding': 0,
      'Very Good': 0,
      'Good': 0,
      'Satisfactory': 0,
      'Needs Improvement': 0
    };

    rows.forEach(r => {
      if (bands[r.rating] !== undefined) {
        bands[r.rating] = r.count;
      }
    });

    res.json({ success: true, distribution: bands });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve distribution.' });
  }
});

// GET /api/analytics/criteria-performance
router.get('/criteria-performance', authenticate, async (req, res) => {
  try {
    const isHead = req.user.role === 'head';
    let sql = `
      SELECT c.name, c.weight, AVG(es.evaluator_score) as avg_score, AVG(es.self_score) as avg_self_score
      FROM criteria c
      JOIN evaluation_scores es ON c.id = es.criterion_id
      JOIN evaluations e ON es.evaluation_id = e.id
      JOIN employees emp ON e.employee_id = emp.id
      WHERE e.status = 'approved'
    `;
    const params = [];
    if (isHead) {
      sql += ' AND emp.unit = ?';
      params.push(req.user.unit);
    }
    sql += ' GROUP BY c.id ORDER BY c.display_order ASC';

    const rows = await getAll(sql, params);
    const result = rows.map(r => ({
      name: r.name,
      weight: r.weight,
      avg_evaluator: r.avg_score ? Math.round(r.avg_score * 10) / 10 : 0,
      avg_self: r.avg_self_score ? Math.round(r.avg_self_score * 10) / 10 : 0
    }));

    res.json({ success: true, criteria: result });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve criteria stats.' });
  }
});

// GET /api/analytics/rankings
router.get('/rankings', authenticate, async (req, res) => {
  try {
    const isHead = req.user.role === 'head';
    let sql = `
      SELECT emp.id, emp.name, emp.emp_code, emp.unit, emp.department, emp.position,
             e.period, e.final_score, e.rating
      FROM evaluations e
      JOIN employees emp ON e.employee_id = emp.id
      WHERE e.status = 'approved'
    `;
    const params = [];
    if (isHead) {
      sql += ' AND emp.unit = ?';
      params.push(req.user.unit);
    }
    sql += ' ORDER BY e.final_score DESC';

    const ranked = await getAll(sql, params);
    res.json({
      success: true,
      top_performers: ranked.slice(0, 5),
      needs_support: ranked.filter(r => r.final_score < 70)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch rankings.' });
  }
});

module.exports = router;

