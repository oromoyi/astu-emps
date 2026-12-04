const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getOne, runQuery, getAll } = require('../config/db');
const { JWT_SECRET, authenticate, recordAudit } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    const user = await getOne(
      `SELECT u.*, e.department, e.position, e.emp_code
       FROM users u
       LEFT JOIN employees e ON u.employee_id = e.id
       WHERE LOWER(u.username) = LOWER(?)`,
      [username.trim()]
    );

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    await recordAudit(
      { user, headers: req.headers, socket: req.socket },
      'USER_LOGIN',
      'User',
      user.id,
      `User ${user.username} logged in successfully`
    );

    const safeUser = {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      unit: user.unit,
      employee_id: user.employee_id,
      department: user.department,
      position: user.position,
      emp_code: user.emp_code
    };

    res.json({
      success: true,
      token,
      user: safeUser,
      message: 'Authentication successful.'
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  res.json({ success: true, user: req.user });
});

// POST /api/auth/change-password
router.post('/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    const user = await getOne('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(newPassword, salt);

    await runQuery('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, req.user.id]);
    await recordAudit(req, 'PASSWORD_CHANGE', 'User', req.user.id, 'User changed their password');

    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Password change error:', err);
    res.status(500).json({ success: false, message: 'Failed to update password.' });
  }
});

// GET /api/auth/demo-accounts
router.get('/demo-accounts', (req, res) => {
  res.json({
    success: true,
    accounts: [
      { role: 'Administrator', username: 'admin', password: 'admin123', scope: 'Manages users, periods, criteria, forms, and assignments (Slide 4)' },
      { role: 'Candidate', username: 'candidate', password: 'candidate123', scope: 'Chaltu Gemechu: Completes self-evaluation (10%) and views confidential feedback' },
      { role: 'Evaluator (Peer)', username: 'evaluator', password: 'peer123', scope: 'Yonas Tadesse: Submits peer scores and comments (20%) for assigned candidates' },
      { role: 'Superior (Supervisor)', username: 'superior', password: 'superior123', scope: 'Dr. Abebe Bekele: Completes superior assessment (70%) and reviews employee performance' }
    ]
  });
});

module.exports = router;

