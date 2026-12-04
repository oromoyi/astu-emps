const express = require('express');
const { getAll } = require('../config/db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/audit (HR Admin only)
router.get('/', authenticate, requireRole(['admin']), async (req, res) => {
  try {
    const { action, entity_type } = req.query;

    let sql = 'SELECT * FROM audit_logs WHERE 1=1';
    const params = [];

    if (action) {
      sql += ' AND action = ?';
      params.push(action);
    }

    if (entity_type) {
      sql += ' AND entity_type = ?';
      params.push(entity_type);
    }

    sql += ' ORDER BY id DESC LIMIT 100';

    const logs = await getAll(sql, params);
    res.json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to retrieve audit logs.' });
  }
});

module.exports = router;

