const express = require('express');
const { getAll, getOne, runQuery } = require('../config/db');
const { authenticate, requireRole, recordAudit } = require('../middleware/auth');

const router = express.Router();

// GET /api/pip
router.get('/', authenticate, async (req, res) => {
  try {
    let sql = `
      SELECT p.*,
             emp.name as employee_name, emp.emp_code, emp.department, emp.unit as employee_unit, emp.position
      FROM pip_records p
      JOIN employees emp ON p.employee_id = emp.id
      WHERE 1=1
    `;
    const params = [];

    if (req.user.role === 'staff') {
      sql += ' AND p.employee_id = ?';
      params.push(req.user.employee_id || -1);
    } else if (req.user.role === 'head') {
      sql += ' AND emp.unit = ?';
      params.push(req.user.unit);
    }

    sql += ' ORDER BY p.id DESC';

    const pips = await getAll(sql, params);

    // Parse JSON fields
    const parsed = pips.map(p => ({
      ...p,
      weak_criteria: JSON.parse(p.weak_criteria || '[]'),
      recommended_trainings: JSON.parse(p.recommended_trainings || '[]')
    }));

    res.json({ success: true, pips: parsed });
  } catch (err) {
    console.error('Fetch PIPs error:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve improvement plans.' });
  }
});

// POST /api/pip
router.post('/', authenticate, requireRole(['admin', 'head']), async (req, res) => {
  try {
    const { employee_id, title, weak_criteria, recommended_trainings, action_plan, mentor_name, deadline } = req.body;

    if (!employee_id || !title || !action_plan || !deadline) {
      return res.status(400).json({ success: false, message: 'Employee, title, action plan, and deadline are required.' });
    }

    const emp = await getOne('SELECT * FROM employees WHERE id = ?', [employee_id]);
    if (!emp) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    const resDb = await runQuery(
      `INSERT INTO pip_records (
        employee_id, title, weak_criteria, recommended_trainings, action_plan, mentor_name, deadline, progress, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'active')`,
      [
        employee_id,
        title.trim(),
        JSON.stringify(weak_criteria || []),
        JSON.stringify(recommended_trainings || []),
        action_plan.trim(),
        mentor_name || 'Department Academic Committee',
        deadline
      ]
    );

    await recordAudit(req, 'CREATE_PIP', 'PIP', resDb.lastID, `Created improvement plan for ${emp.name}`);

    // Notify employee
    const empUser = await getOne('SELECT id FROM users WHERE employee_id = ?', [employee_id]);
    if (empUser) {
      await runQuery(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES (?, ?, ?, 'warning', '#/pip')`,
        [empUser.id, 'New Growth & Support Plan Assigned', `A PIP plan "${title}" has been scheduled with assigned mentor.`]
      );
    }

    res.status(201).json({ success: true, id: resDb.lastID, message: 'Performance Improvement Plan created.' });
  } catch (err) {
    console.error('Create PIP error:', err);
    res.status(500).json({ success: false, message: 'Failed to create improvement plan.' });
  }
});

// PUT /api/pip/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const pipId = req.params.id;
    const { progress, status, action_plan, mentor_name } = req.body;

    const pip = await getOne('SELECT * FROM pip_records WHERE id = ?', [pipId]);
    if (!pip) {
      return res.status(404).json({ success: false, message: 'PIP record not found.' });
    }

    await runQuery(
      `UPDATE pip_records
       SET progress = COALESCE(?, progress),
           status = COALESCE(?, status),
           action_plan = COALESCE(?, action_plan),
           mentor_name = COALESCE(?, mentor_name)
       WHERE id = ?`,
      [progress, status, action_plan, mentor_name, pipId]
    );

    res.json({ success: true, message: 'Improvement plan updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update plan.' });
  }
});

module.exports = router;

