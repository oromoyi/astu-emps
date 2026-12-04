const jwt = require('jsonwebtoken');
const { getOne, runQuery } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'astu_epms_super_secret_jwt_key_2026';

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await getOne(
      `SELECT u.id, u.username, u.role, u.name, u.email, u.unit, u.employee_id, e.department, e.position
       FROM users u
       LEFT JOIN employees e ON u.employee_id = e.id
       WHERE u.id = ?`,
      [decoded.userId]
    );

    if (!user) {
      return res.status(401).json({ success: false, message: 'User associated with token no longer exists.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
  }
};

const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access requires one of [${allowedRoles.join(', ')}] role.`
      });
    }
    next();
  };
};

const recordAudit = async (req, action, entityType, entityId, details) => {
  try {
    const userId = req.user ? req.user.id : null;
    const username = req.user ? req.user.username : 'system';
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';

    await runQuery(
      `INSERT INTO audit_logs (user_id, username, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, username, action, entityType, entityId, typeof details === 'object' ? JSON.stringify(details) : String(details), ip]
    );
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
};

module.exports = {
  JWT_SECRET,
  authenticate,
  requireRole,
  recordAudit
};

