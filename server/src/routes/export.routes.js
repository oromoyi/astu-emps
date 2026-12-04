const express = require('express');
const { getAll } = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/export/csv - Export CSV matching Slide 5 scoring breakdown
router.get('/csv', authenticate, async (req, res) => {
  try {
    const { period } = req.query;

    let sql = `
      SELECT e.id, c.emp_code, c.name, c.unit, c.department, c.position, c.type,
             e.period, e.self_score, e.peer_score, e.superior_score, e.final_score, e.rating, e.status,
             e.approved_at
      FROM evaluations e
      JOIN employees c ON e.candidate_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (period) {
      sql += ' AND e.period = ?';
      params.push(period);
    }

    sql += ' ORDER BY e.final_score DESC';

    const rows = await getAll(sql, params);

    // CSV headers matching Slide 5 scoring components
    const headers = [
      'Evaluation ID',
      'Employee Code',
      'Staff Name',
      'College / Division',
      'Department',
      'Position',
      'Period',
      'Self Evaluation (10%)',
      'Peer Evaluation (20%)',
      'Superior Assessment (70%)',
      'Final Score (%)',
      'Performance Category',
      'Status',
      'Approval Date'
    ];

    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const csvLines = [headers.join(',')];

    for (const r of rows) {
      csvLines.push([
        r.id,
        escapeCsv(r.emp_code),
        escapeCsv(r.name),
        escapeCsv(r.unit),
        escapeCsv(r.department),
        escapeCsv(r.position),
        escapeCsv(r.period),
        r.self_score !== null ? r.self_score : 'Pending',
        r.peer_score !== null ? r.peer_score : 'Pending',
        r.superior_score !== null ? r.superior_score : 'Pending',
        r.final_score !== null ? r.final_score : 'Pending',
        escapeCsv(r.rating || 'In Progress'),
        escapeCsv(r.status),
        escapeCsv(r.approved_at || 'Pending')
      ].join(','));
    }

    const csvContent = csvLines.join('\r\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="ASTU_EPES_Report_${period || 'All'}.csv"`);
    res.status(200).send(csvContent);
  } catch (err) {
    console.error('CSV export error:', err);
    res.status(500).json({ success: false, message: 'Failed to generate CSV export.' });
  }
});

// GET /api/export/senate-report - Official Department & Senate Report dossier
router.get('/senate-report', authenticate, async (req, res) => {
  try {
    const { period } = req.query;

    const evaluations = await getAll(`
      SELECT c.emp_code, c.name, c.unit, c.department, c.position,
             e.period, e.self_score, e.peer_score, e.superior_score, e.final_score, e.rating, e.status,
             appr.name as approved_by_name
      FROM evaluations e
      JOIN employees c ON e.candidate_id = c.id
      LEFT JOIN users appr ON e.approved_by = appr.id
      WHERE e.status = 'approved' ${period ? 'AND e.period = ?' : ''}
      ORDER BY e.final_score DESC
    `, period ? [period] : []);

    const criteria = await getAll('SELECT * FROM criteria ORDER BY display_order ASC');

    res.json({
      success: true,
      report: {
        institution: 'Adama Science and Technology University (ASTU)',
        college: 'College of Electrical Engineering and Computing',
        department: 'Department of Computer Science and Engineering',
        title: 'Employee Performance Evaluation System (EPES) Official Report',
        authors: 'Mahlet Zena, Helen Demeke, Tsgereda Mulugeta, Deressa Fufa, Abdulhalim Aliye',
        date: 'November 2026 | Adama, Ethiopia',
        scoring_model: 'Final Score = (Self × 10%) + (Peer × 20%) + (Superior × 70%)',
        period: period || 'Academic Year 2024/2025 – 2025/2026',
        criteria,
        records: evaluations
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to generate report.' });
  }
});

module.exports = router;
