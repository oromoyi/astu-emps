const express = require('express');
const { getAll, getOne, runQuery } = require('../config/db');
const { authenticate, recordAudit } = require('../middleware/auth');

const router = express.Router();

// GET /api/goals
router.get('/', authenticate, async (req, res) => {
  try {
    let sql = `
      SELECT g.*, 
             emp.name as employee_name, emp.emp_code, emp.department, emp.unit as employee_unit,
             u.name as creator_name
      FROM goals g
      JOIN employees emp ON g.employee_id = emp.id
      JOIN users u ON g.created_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (req.user.role === 'staff') {
      sql += ' AND g.employee_id = ?';
      params.push(req.user.employee_id || -1);
    } else if (req.user.role === 'head') {
      sql += ' AND emp.unit = ?';
      params.push(req.user.unit);
    }

    sql += ' ORDER BY g.target_date ASC';

    const goals = await getAll(sql, params);
    res.json({ success: true, goals });
  } catch (err) {
    console.error('Fetch goals error:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve goals.' });
  }
});

// POST /api/goals
router.post('/', authenticate, async (req, res) => {
  try {
    const { employee_id, title, description, category, target_date, progress, status } = req.body;

    if (!employee_id || !title || !target_date) {
      return res.status(400).json({ success: false, message: 'Employee, goal title, and target date are required.' });
    }

    const emp = await getOne('SELECT * FROM employees WHERE id = ?', [employee_id]);
    if (!emp) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    if (req.user.role === 'head' && emp.unit !== req.user.unit) {
      return res.status(403).json({ success: false, message: 'Cannot assign goals outside your school.' });
    }

    const result = await runQuery(
      `INSERT INTO goals (employee_id, created_by, title, description, category, target_date, progress, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        employee_id,
        req.user.id,
        title.trim(),
        description || '',
        category || 'Institutional',
        target_date,
        progress || 0,
        status || 'on_track'
      ]
    );

    await recordAudit(req, 'CREATE_GOAL', 'Goal', result.lastID, `Created goal "${title}" for ${emp.name}`);

    res.status(201).json({ success: true, id: result.lastID, message: 'Goal assigned successfully.' });
  } catch (err) {
    console.error('Create goal error:', err);
    res.status(500).json({ success: false, message: 'Failed to create goal.' });
  }
});

// PUT /api/goals/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const goalId = req.params.id;
    const { title, description, category, target_date, progress, status } = req.body;

    const goal = await getOne('SELECT * FROM goals WHERE id = ?', [goalId]);
    if (!goal) {
      return res.status(404).json({ success: false, message: 'Goal not found.' });
    }

    if (req.user.role === 'staff' && goal.employee_id !== req.user.employee_id) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    await runQuery(
      `UPDATE goals
       SET title = COALESCE(?, title),
           description = COALESCE(?, description),
           category = COALESCE(?, category),
           target_date = COALESCE(?, target_date),
           progress = COALESCE(?, progress),
           status = COALESCE(?, status)
       WHERE id = ?`,
      [title, description, category, target_date, progress, status, goalId]
    );

    res.json({ success: true, message: 'Goal updated successfully.' });
  } catch (err) {
    console.error('Update goal error:', err);
    res.status(500).json({ success: false, message: 'Failed to update goal.' });
  }
});

// DELETE /api/goals/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const goalId = req.params.id;
    const goal = await getOne('SELECT * FROM goals WHERE id = ?', [goalId]);
    if (!goal) {
      return res.status(404).json({ success: false, message: 'Goal not found.' });
    }

    if (req.user.role === 'staff') {
      return res.status(403).json({ success: false, message: 'Only evaluators or HR can delete goals.' });
    }

    await runQuery('DELETE FROM goals WHERE id = ?', [goalId]);
    res.json({ success: true, message: 'Goal removed.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete goal.' });
  }
});

module.exports = router;

