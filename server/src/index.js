require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb } = require('./config/db');
const { seedData } = require('./config/seed');

// Import routes
const authRoutes = require('./routes/auth.routes');
const employeeRoutes = require('./routes/employees.routes');
const evaluationRoutes = require('./routes/evaluations.routes');
const goalRoutes = require('./routes/goals.routes');
const pipRoutes = require('./routes/pips.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const notificationRoutes = require('./routes/notifications.routes');
const auditRoutes = require('./routes/audit.routes');
const exportRoutes = require('./routes/export.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
const publicDir = path.join(__dirname, '..', '..', 'client');
app.use(express.static(publicDir));

// API health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'ASTU Employee Performance Management System (EPMS)',
    version: '2.5.0-Enterprise',
    timestamp: new Date().toISOString()
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/evaluations', evaluationRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/pip', pipRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/export', exportRoutes);

const fs = require('fs');

// Fallback for single-page app (SPA) routing
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, message: `API endpoint not found: ${req.method} ${req.path}` });
  }
  const indexPath = path.join(publicDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  next();
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    message: 'An unexpected internal server error occurred.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
const startServer = async () => {
  try {
    await initDb();
    await seedData();

    app.listen(PORT, () => {
      console.log('========================================================');
      console.log(`🚀 ASTU EPMS Enterprise Server running on port ${PORT}`);
      console.log(`🌐 Web Interface: http://localhost:${PORT}`);
      console.log(`📡 API Base:      http://localhost:${PORT}/api`);
      console.log('========================================================');
    });
  } catch (err) {
    console.error('Fatal initialization error:', err);
    process.exit(1);
  }
};

startServer();
