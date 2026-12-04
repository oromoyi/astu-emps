const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', '..', 'data', 'astu_epms.db');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', DB_PATH);
  }
});

// Promisified query helpers
const runQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

const getOne = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const getAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Database schema initialization
const initDb = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // 1. Users table (Administrator, Candidate, Evaluator/Peer, Superior)
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL CHECK(role IN ('admin', 'candidate', 'evaluator', 'superior', 'head', 'staff')),
          name TEXT NOT NULL,
          email TEXT,
          unit TEXT NOT NULL,
          employee_id INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 2. Employees table
      db.run(`
        CREATE TABLE IF NOT EXISTS employees (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          emp_code TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          unit TEXT NOT NULL,
          department TEXT NOT NULL,
          position TEXT NOT NULL,
          type TEXT NOT NULL CHECK(type IN ('academic', 'admin', 'technical')),
          hired_date TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'on_leave', 'terminated')),
          avatar_url TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 3. Evaluation Periods (Automated periods managed by Admin)
      db.run(`
        CREATE TABLE IF NOT EXISTS evaluation_periods (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT UNIQUE NOT NULL,
          academic_year TEXT NOT NULL,
          start_date TEXT,
          end_date TEXT,
          status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'closed')),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 4. Criteria
      db.run(`
        CREATE TABLE IF NOT EXISTS criteria (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          description TEXT,
          weight REAL NOT NULL,
          display_order INTEGER DEFAULT 0
        )
      `);

      // 5. 360 Evaluations (Self 10% + Peer 20% + Superior 70% model)
      db.run(`
        CREATE TABLE IF NOT EXISTS evaluations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          candidate_id INTEGER NOT NULL REFERENCES employees(id),
          employee_id INTEGER REFERENCES employees(id),
          peer_evaluator_id INTEGER REFERENCES users(id),
          superior_id INTEGER REFERENCES users(id),
          evaluator_id INTEGER REFERENCES users(id),
          period TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'in_progress' CHECK(status IN ('in_progress', 'draft', 'submitted', 'approved')),
          self_score REAL DEFAULT NULL,
          self_comments TEXT,
          self_submitted_at DATETIME,
          peer_score REAL DEFAULT NULL,
          peer_comments TEXT,
          peer_submitted_at DATETIME,
          superior_score REAL DEFAULT NULL,
          superior_comments TEXT,
          superior_submitted_at DATETIME,
          final_score REAL DEFAULT NULL,
          rating TEXT,
          employee_response TEXT,
          strengths TEXT,
          areas_for_improvement TEXT,
          approved_at DATETIME,
          approved_by INTEGER REFERENCES users(id),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(candidate_id, period)
        )
      `);

      // 6. Itemized Criteria Scores per Evaluation
      db.run(`
        CREATE TABLE IF NOT EXISTS evaluation_scores (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          evaluation_id INTEGER NOT NULL REFERENCES evaluations(id) ON DELETE CASCADE,
          criterion_id TEXT NOT NULL,
          score_type TEXT NOT NULL CHECK(score_type IN ('self', 'peer', 'superior')),
          score REAL NOT NULL,
          notes TEXT
        )
      `);

      // 7. Goals & KPIs
      db.run(`
        CREATE TABLE IF NOT EXISTS goals (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          employee_id INTEGER NOT NULL REFERENCES employees(id),
          created_by INTEGER NOT NULL REFERENCES users(id),
          title TEXT NOT NULL,
          description TEXT,
          category TEXT,
          target_date TEXT NOT NULL,
          progress INTEGER DEFAULT 0 CHECK(progress >= 0 AND progress <= 100),
          status TEXT DEFAULT 'on_track' CHECK(status IN ('on_track', 'at_risk', 'delayed', 'completed')),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 8. Performance Improvement Plans (PIP) & Training
      db.run(`
        CREATE TABLE IF NOT EXISTS pip_records (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          employee_id INTEGER NOT NULL REFERENCES employees(id),
          evaluation_id INTEGER REFERENCES evaluations(id),
          title TEXT NOT NULL,
          weak_criteria TEXT NOT NULL,
          recommended_trainings TEXT NOT NULL,
          action_plan TEXT NOT NULL,
          mentor_name TEXT,
          deadline TEXT NOT NULL,
          progress INTEGER DEFAULT 0 CHECK(progress >= 0 AND progress <= 100),
          status TEXT DEFAULT 'active' CHECK(status IN ('active', 'in_progress', 'completed', 'unsuccessful')),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 9. In-App & Email Notifications (Nodemailer simulation)
      db.run(`
        CREATE TABLE IF NOT EXISTS notifications (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL REFERENCES users(id),
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          type TEXT DEFAULT 'info' CHECK(type IN ('info', 'success', 'warning', 'action_required')),
          link TEXT,
          is_read INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 10. Audit Logs
      db.run(`
        CREATE TABLE IF NOT EXISTS audit_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER REFERENCES users(id),
          username TEXT,
          action TEXT NOT NULL,
          entity_type TEXT NOT NULL,
          entity_id INTEGER,
          details TEXT,
          ip_address TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 11. Configurable System Settings (Weights: Self 10%, Peer 20%, Superior 70%)
      db.run(`
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) {
          console.error('Error creating database tables:', err);
          reject(err);
        } else {
          console.log('Database schema successfully initialized.');
          resolve();
        }
      });
    });
  });
};

module.exports = {
  db,
  runQuery,
  getOne,
  getAll,
  initDb,
  DB_PATH
};
