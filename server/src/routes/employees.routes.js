const express = require('express');
const { getAll, getOne, runQuery } = require('../config/db');
const { authenticate, requireRole, recordAudit } = require('../middleware/auth');

const router = express.Router();

// GET /api/employees
router.get('/', authenticate, async (req, res) => {
  try {
    const { search, unit, department, status, type } = req.query;

    let sql = 'SELECT * FROM employees WHERE 1=1';
    const params = [];

    // Role-based scoping: school head only sees employees in their unit
    if (req.user.role === 'head') {
      sql += ' AND unit = ?';
      params.push(req.user.unit);
    } else if (req.user.role === 'staff') {
      // Staff only sees themselves in employee detail or directory
      if (req.user.employee_id) {
        sql += ' AND id = ?';
        params.push(req.user.employee_id);
      }
    } else if (unit) {
      sql += ' AND unit = ?';
      params.push(unit);
    }

    if (department) {
      sql += ' AND department = ?';
      params.push(department);
    }

    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (type) {
      sql += ' AND type = ?';
      params.push(type);
    }

    if (search) {
      sql += ' AND (name LIKE ? OR emp_code LIKE ? OR email LIKE ? OR department LIKE ?)';
      const s = `%${search.trim()}%`;
      params.push(s, s, s, s);
    }

    sql += ' ORDER BY name ASC';

    const employees = await getAll(sql, params);

    // Attach latest evaluation summary to each employee
    for (const emp of employees) {
      const latestEval = await getOne(
        `SELECT period, final_score, rating, status
         FROM evaluations
         WHERE employee_id = ?
         ORDER BY id DESC LIMIT 1`,
        [emp.id]
      );
      emp.latest_evaluation = latestEval || null;
    }

    res.json({ success: true, employees });
  } catch (err) {
    console.error('Fetch employees error:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve employee records.' });
  }
});

// GET /api/employees/units
router.get('/units/all', authenticate, async (req, res) => {
  try {
    const units = await getAll('SELECT DISTINCT unit FROM employees ORDER BY unit ASC');
    const departments = await getAll('SELECT DISTINCT unit, department FROM employees ORDER BY department ASC');
    res.json({
      success: true,
      units: units.map(u => u.unit),
      departments
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch academic units.' });
  }
});

// GET /api/employees/:id
router.get('/:id', authenticate, async (req, res) => {
  try {
    const empId = req.params.id;

    // Head check
    const emp = await getOne('SELECT * FROM employees WHERE id = ?', [empId]);
    if (!emp) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    if (req.user.role === 'head' && emp.unit !== req.user.unit) {
      return res.status(403).json({ success: false, message: 'Access denied: outside your school unit.' });
    }

    if (req.user.role === 'staff' && req.user.employee_id !== emp.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    // Historical evaluations
    const evaluations = await getAll(
      `SELECT e.*, u.name as evaluator_name
       FROM evaluations e
       LEFT JOIN users u ON e.evaluator_id = u.id
       WHERE e.employee_id = ? ${req.user.role === 'staff' ? "AND e.status = 'approved'" : ''}
       ORDER BY e.id DESC`,
      [empId]
    );

    // Active goals
    const goals = await getAll(
      'SELECT * FROM goals WHERE employee_id = ? ORDER BY target_date ASC',
      [empId]
    );

    // Active PIP
    const pips = await getAll(
      'SELECT * FROM pip_records WHERE employee_id = ? ORDER BY id DESC',
      [empId]
    );

    res.json({
      success: true,
      employee: emp,
      evaluations,
      goals,
      pips
    });
  } catch (err) {
    console.error('Fetch employee detail error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch employee details.' });
  }
});

// POST /api/employees (HR Admin only)
router.post('/', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const { emp_code, name, email, unit, department, position, type, hired_date, status } = req.body;

    if (!emp_code || !name || !email || !unit || !department || !position || !type || !hired_date) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const existing = await getOne('SELECT id FROM employees WHERE emp_code = ? OR email = ?', [emp_code, email]);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Employee code or email already in use.' });
    }

    const result = await runQuery(
      `INSERT INTO employees (emp_code, name, email, unit, department, position, type, hired_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [emp_code.trim(), name.trim(), email.trim(), unit, department, position, type, hired_date, status || 'active']
    );

    await recordAudit(req, 'CREATE_EMPLOYEE', 'Employee', result.lastID, `Created employee record for ${name} (${emp_code})`);

    res.status(201).json({
      success: true,
      id: result.lastID,
      message: 'Employee record created successfully.'
    });
  } catch (err) {
    console.error('Create employee error:', err);
    res.status(500).json({ success: false, message: 'Failed to create employee.' });
  }
});

// PUT /api/employees/:id (HR Admin only)
router.put('/:id', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const empId = req.params.id;
    const { name, email, unit, department, position, type, hired_date, status } = req.body;

    const emp = await getOne('SELECT id FROM employees WHERE id = ?', [empId]);
    if (!emp) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    await runQuery(
      `UPDATE employees
       SET name = ?, email = ?, unit = ?, department = ?, position = ?, type = ?, hired_date = ?, status = ?
       WHERE id = ?`,
      [name, email, unit, department, position, type, hired_date, status, empId]
    );

    await recordAudit(req, 'UPDATE_EMPLOYEE', 'Employee', empId, `Updated employee ${name}`);

    res.json({ success: true, message: 'Employee updated successfully.' });
  } catch (err) {
    console.error('Update employee error:', err);
    res.status(500).json({ success: false, message: 'Failed to update employee.' });
  }
});

// DELETE /api/employees/:id (HR Admin only)
router.delete('/:id', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const empId = req.params.id;
    const emp = await getOne('SELECT name FROM employees WHERE id = ?', [empId]);
    if (!emp) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    await runQuery('DELETE FROM employees WHERE id = ?', [empId]);
    await recordAudit(req, 'DELETE_EMPLOYEE', 'Employee', empId, `Deleted employee ${emp.name}`);

    res.json({ success: true, message: 'Employee removed successfully.' });
  } catch (err) {
    console.error('Delete employee error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete employee.' });
  }
});

module.exports = router;

