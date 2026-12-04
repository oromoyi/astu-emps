const bcrypt = require('bcryptjs');
const { runQuery, getOne, getAll } = require('./db');

const seedData = async () => {
  try {
    // Check if users already seeded with new roles
    const candidateUser = await getOne("SELECT COUNT(*) as count FROM users WHERE role = 'candidate'");
    if (candidateUser && candidateUser.count > 0) {
      console.log('Database already populated with ASTU EPES specification. Skipping initial seed.');
      return;
    }

    console.log('Seeding ASTU EPES CSE Department specification dataset...');

    // Clear old tables to guarantee clean schema match
    await runQuery('DELETE FROM evaluation_scores');
    await runQuery('DELETE FROM evaluations');
    await runQuery('DELETE FROM goals');
    await runQuery('DELETE FROM pip_records');
    await runQuery('DELETE FROM notifications');
    await runQuery('DELETE FROM audit_logs');
    await runQuery('DELETE FROM users');
    await runQuery('DELETE FROM employees');
    await runQuery('DELETE FROM criteria');
    await runQuery('DELETE FROM evaluation_periods');
    await runQuery('DELETE FROM settings');

    // 1. System Settings: Default Weights from PPT Slide 5
    // Self: 10%, Peer: 20%, Superior: 70%
    const defaultSettings = [
      { key: 'weight_self', value: '10' },
      { key: 'weight_peer', value: '20' },
      { key: 'weight_superior', value: '70' },
      { key: 'current_period', value: '2025/26 - Sem I' },
      { key: 'university_name', value: 'Adama Science and Technology University (ASTU)' },
      { key: 'college_name', value: 'College of Electrical Engineering and Computing' },
      { key: 'department_name', value: 'Department of Computer Science and Engineering' }
    ];

    for (const s of defaultSettings) {
      await runQuery('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [s.key, s.value]);
    }

    // 2. Evaluation Periods (Slide 3: Automate evaluation periods)
    const periods = [
      { title: '2025/26 - Sem I', academic_year: '2025/2026', start_date: '2025-09-15', end_date: '2026-02-10', status: 'active' },
      { title: '2024/25 - Sem II', academic_year: '2024/2025', start_date: '2025-02-15', end_date: '2025-07-10', status: 'closed' },
      { title: '2024/25 - Sem I', academic_year: '2024/2025', start_date: '2024-09-15', end_date: '2025-02-10', status: 'closed' }
    ];

    for (const p of periods) {
      await runQuery(
        `INSERT INTO evaluation_periods (title, academic_year, start_date, end_date, status)
         VALUES (?, ?, ?, ?, ?)`,
        [p.title, p.academic_year, p.start_date, p.end_date, p.status]
      );
    }

    // 3. Criteria (Structured evaluation criteria)
    const criteria = [
      { id: 'teaching', name: 'Curriculum Delivery & Teaching Quality', desc: 'Syllabus coverage, lecture preparedness, student guidance, and practical sessions', weight: 25, order: 1 },
      { id: 'research', name: 'Research, Publications & Innovation', desc: 'Peer-reviewed research output, grant applications, and technology development', weight: 25, order: 2 },
      { id: 'community', name: 'University & Community Service', desc: 'Participation in departmental committees, institutional development, and outreach', weight: 20, order: 3 },
      { id: 'teamwork', name: 'Professional Conduct & Collaboration', desc: 'Constructive collegiality, punctuality, adherence to university regulations and ethics', weight: 15, order: 4 },
      { id: 'initiative', name: 'Problem Solving & Initiative', desc: 'Demonstrating proactive solutions in academic and lab challenges', weight: 15, order: 5 }
    ];

    for (const c of criteria) {
      await runQuery(
        'INSERT INTO criteria (id, name, description, weight, display_order) VALUES (?, ?, ?, ?, ?)',
        [c.id, c.name, c.desc, c.weight, c.order]
      );
    }

    // 4. Employees in ASTU CSE Department
    const employees = [
      {
        emp_code: 'ASTU-CSE-001',
        name: 'Chaltu Gemechu',
        email: 'chaltu.gemechu@astu.edu.et',
        unit: 'College of Electrical Engineering and Computing',
        department: 'Department of Computer Science and Engineering',
        position: 'Lecturer',
        type: 'academic',
        hired_date: '2021-02-15',
        status: 'active'
      },
      {
        emp_code: 'ASTU-CSE-002',
        name: 'Dr. Abebe Bekele',
        email: 'abebe.bekele@astu.edu.et',
        unit: 'College of Electrical Engineering and Computing',
        department: 'Department of Computer Science and Engineering',
        position: 'Department Head & Associate Professor',
        type: 'academic',
        hired_date: '2017-09-01',
        status: 'active'
      },
      {
        emp_code: 'ASTU-CSE-003',
        name: 'Yonas Tadesse',
        email: 'yonas.tadesse@astu.edu.et',
        unit: 'College of Electrical Engineering and Computing',
        department: 'Department of Computer Science and Engineering',
        position: 'Assistant Professor (Peer Colleague)',
        type: 'academic',
        hired_date: '2019-10-10',
        status: 'active'
      },
      {
        emp_code: 'ASTU-CSE-004',
        name: 'Biniyam Girma',
        email: 'biniyam.girma@astu.edu.et',
        unit: 'College of Electrical Engineering and Computing',
        department: 'Department of Computer Science and Engineering',
        position: 'Senior Computing Systems Administrator',
        type: 'technical',
        hired_date: '2020-08-20',
        status: 'active'
      },
      {
        emp_code: 'ASTU-ADM-101',
        name: 'Mahlet Zena (HR Administrator)',
        email: 'mahlet.zena@astu.edu.et',
        unit: 'Human Resources & Academic Staff Development',
        department: 'Central HR Directorate',
        position: 'Lead HR Evaluation Officer',
        type: 'admin',
        hired_date: '2018-05-12',
        status: 'active'
      }
    ];

    const empIdMap = {};
    for (const emp of employees) {
      const res = await runQuery(
        `INSERT INTO employees (emp_code, name, email, unit, department, position, type, hired_date, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [emp.emp_code, emp.name, emp.email, emp.unit, emp.department, emp.position, emp.type, emp.hired_date, emp.status]
      );
      empIdMap[emp.emp_code] = res.lastID;
    }

    // 5. Users matching Slide 4 Roles:
    // - Administrator
    // - Candidate
    // - Evaluator (Peer)
    // - Superior (Department Head)
    const salt = await bcrypt.genSalt(10);
    const pass = await bcrypt.hash('admin123', salt);
    const candPass = await bcrypt.hash('candidate123', salt);
    const peerPass = await bcrypt.hash('peer123', salt);
    const supPass = await bcrypt.hash('superior123', salt);

    const users = [
      {
        username: 'admin',
        password_hash: pass,
        role: 'admin',
        name: 'Mahlet Zena (EPES Administrator)',
        email: 'mahlet.zena@astu.edu.et',
        unit: 'Central HR Directorate',
        employee_id: empIdMap['ASTU-ADM-101']
      },
      {
        username: 'candidate',
        password_hash: candPass,
        role: 'candidate',
        name: 'Chaltu Gemechu (Candidate)',
        email: 'chaltu.gemechu@astu.edu.et',
        unit: 'Department of Computer Science and Engineering',
        employee_id: empIdMap['ASTU-CSE-001']
      },
      {
        username: 'evaluator',
        password_hash: peerPass,
        role: 'evaluator',
        name: 'Yonas Tadesse (Peer Evaluator)',
        email: 'yonas.tadesse@astu.edu.et',
        unit: 'Department of Computer Science and Engineering',
        employee_id: empIdMap['ASTU-CSE-003']
      },
      {
        username: 'superior',
        password_hash: supPass,
        role: 'superior',
        name: 'Dr. Abebe Bekele (Department Head / Superior)',
        email: 'abebe.bekele@astu.edu.et',
        unit: 'Department of Computer Science and Engineering',
        employee_id: empIdMap['ASTU-CSE-002']
      },
      // Aliases to ensure backward compatibility
      {
        username: 'head',
        password_hash: supPass,
        role: 'superior',
        name: 'Dr. Abebe Bekele (Superior)',
        email: 'abebe.bekele@astu.edu.et',
        unit: 'Department of Computer Science and Engineering',
        employee_id: empIdMap['ASTU-CSE-002']
      },
      {
        username: 'staff',
        password_hash: candPass,
        role: 'candidate',
        name: 'Chaltu Gemechu (Candidate)',
        email: 'chaltu.gemechu@astu.edu.et',
        unit: 'Department of Computer Science and Engineering',
        employee_id: empIdMap['ASTU-CSE-001']
      }
    ];

    const userIdMap = {};
    for (const u of users) {
      const res = await runQuery(
        `INSERT INTO users (username, password_hash, role, name, email, unit, employee_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [u.username, u.password_hash, u.role, u.name, u.email, u.unit, u.employee_id]
      );
      userIdMap[u.username] = res.lastID;
    }

    // Helper for 5 Performance Categories from Slide 5:
    // 90 - 100: Outstanding
    // 80 - 89: Very good
    // 70 - 79: Good
    // 60 - 69: Satisfactory
    // Below 60: Needs improvement
    const calculateCategory = (score) => {
      if (score >= 90) return 'Outstanding';
      if (score >= 80) return 'Very good';
      if (score >= 70) return 'Good';
      if (score >= 60) return 'Satisfactory';
      return 'Needs improvement';
    };

    // 6. Evaluations:
    // Formula: Final Score = (Self * 10%) + (Peer * 20%) + (Superior * 70%)
    //
    // Candidate 1: Chaltu Gemechu (Completed & Approved in 2024/25 - Sem II)
    // Self: 88, Peer: 84, Superior: 86
    // Final = (88 * 0.10) + (84 * 0.20) + (86 * 0.70) = 8.8 + 16.8 + 60.2 = 85.8 ("Very good")
    const self1 = 88;
    const peer1 = 84;
    const sup1 = 86;
    const final1 = Math.round(((self1 * 0.10) + (peer1 * 0.20) + (sup1 * 0.70)) * 10) / 10;
    const cat1 = calculateCategory(final1);

    const eval1Res = await runQuery(
      `INSERT INTO evaluations (
        candidate_id, employee_id, peer_evaluator_id, superior_id, evaluator_id,
        period, status, self_score, self_comments, self_submitted_at,
        peer_score, peer_comments, peer_submitted_at,
        superior_score, superior_comments, superior_submitted_at,
        final_score, rating, employee_response, strengths, areas_for_improvement,
        approved_at, approved_by
      ) VALUES (?, ?, ?, ?, ?, ?, 'approved', ?, ?, datetime('now', '-40 days'), ?, ?, datetime('now', '-35 days'), ?, ?, datetime('now', '-30 days'), ?, ?, ?, ?, ?, datetime('now', '-25 days'), ?)`,
      [
        empIdMap['ASTU-CSE-001'],
        empIdMap['ASTU-CSE-001'],
        userIdMap['evaluator'],
        userIdMap['superior'],
        userIdMap['superior'],
        '2024/25 - Sem II',
        self1,
        'Maintained 100% syllabus coverage and mentored undergraduate senior projects in machine learning.',
        peer1,
        'Great team player in curriculum review; consistently shares teaching materials and lab guides with peers.',
        sup1,
        'Exemplary dedication to teaching and department academic activities. Well received by students.',
        final1,
        cat1,
        'Thank you for the fair assessment. I look forward to contributing more to peer-reviewed publications.',
        'High student engagement, strong lab preparation, collegial cooperation.',
        'Expand submissions to SCOPUS-indexed international journals.',
        userIdMap['admin']
      ]
    );

    // Candidate 2: Chaltu Gemechu (Current Active Period: 2025/26 - Sem I)
    // Self submitted (90), Peer pending, Superior pending
    await runQuery(
      `INSERT INTO evaluations (
        candidate_id, employee_id, peer_evaluator_id, superior_id, evaluator_id,
        period, status, self_score, self_comments, self_submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'in_progress', ?, ?, datetime('now', '-2 days'))`,
      [
        empIdMap['ASTU-CSE-001'],
        empIdMap['ASTU-CSE-001'],
        userIdMap['evaluator'],
        userIdMap['superior'],
        userIdMap['superior'],
        '2025/26 - Sem I',
        90,
        'Completed full course modules for Advanced Software Engineering with automated GitHub testing labs.'
      ]
    );

    // Candidate 3: Technical Staff Biniyam Girma (Needs support case: Final = 58.6%)
    // Self: 65, Peer: 62, Superior: 56
    // Final = (65 * 0.10) + (62 * 0.20) + (56 * 0.70) = 6.5 + 12.4 + 39.2 = 58.1 ("Needs improvement")
    const self3 = 65;
    const peer3 = 62;
    const sup3 = 56;
    const final3 = Math.round(((self3 * 0.10) + (peer3 * 0.20) + (sup3 * 0.70)) * 10) / 10;
    const cat3 = calculateCategory(final3);

    const eval3Res = await runQuery(
      `INSERT INTO evaluations (
        candidate_id, employee_id, peer_evaluator_id, superior_id, evaluator_id,
        period, status, self_score, self_comments, self_submitted_at,
        peer_score, peer_comments, peer_submitted_at,
        superior_score, superior_comments, superior_submitted_at,
        final_score, rating, employee_response, strengths, areas_for_improvement,
        approved_at, approved_by
      ) VALUES (?, ?, ?, ?, ?, ?, 'approved', ?, ?, datetime('now', '-60 days'), ?, ?, datetime('now', '-55 days'), ?, ?, datetime('now', '-50 days'), ?, ?, ?, ?, ?, datetime('now', '-45 days'), ?)`,
      [
        empIdMap['ASTU-CSE-004'],
        empIdMap['ASTU-CSE-004'],
        userIdMap['evaluator'],
        userIdMap['superior'],
        userIdMap['superior'],
        '2024/25 - Sem II',
        self3,
        'Maintained network servers during lab hours.',
        peer3,
        'Needs to improve response time for faculty lab workstation issues.',
        sup3,
        'Routine server logging and preventative lab maintenance procedures require substantial enhancement.',
        final3,
        cat3,
        'I acknowledge the areas of concern and commit to completing the recommended lab protocol training.',
        'Willingness to assist during student practical examination hours.',
        'Timeliness of server maintenance logs and lab equipment inventory updates.',
        userIdMap['admin']
      ]
    );

    // 7. Performance Improvement Plan (PIP) for Biniyam Girma
    await runQuery(
      `INSERT INTO pip_records (
        employee_id, evaluation_id, title, weak_criteria, recommended_trainings,
        action_plan, mentor_name, deadline, progress, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, '2026-12-30', 50, 'in_progress')`,
      [
        empIdMap['ASTU-CSE-004'],
        eval3Res.lastID,
        'ASTU Lab Workstation & Infrastructure Protocol Enhancement',
        JSON.stringify(['Preventative Maintenance', 'Inventory Accuracy', 'Response Timeliness']),
        JSON.stringify([
          'ASTU ISO-standard Laboratory Operating Procedures',
          'Linux Server System Administration & Security Hardening',
          'Academic Helpdesk Service Level Agreement (SLA) Training'
        ]),
        'Weekly log audit with Department Technical Chair; complete certification in ASTU Lab Safety within 60 days.',
        'Dr. Abebe Bekele (Department Head)'
      ]
    );

    // 8. Goals & KPIs
    await runQuery(
      `INSERT INTO goals (employee_id, created_by, title, description, category, target_date, progress, status)
       VALUES (?, ?, ?, ?, ?, '2026-12-20', 80, 'on_track')`,
      [
        empIdMap['ASTU-CSE-001'],
        userIdMap['superior'],
        'Curriculum Modernization: Cloud & DevOps Coursework',
        'Integrate modern containerization and CI/CD pipelines into the 4th-year curriculum.',
        'Teaching Quality'
      ]
    );

    // 9. Initial Notifications
    await runQuery(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES (?, 'Evaluation Period Active: 2025/26 - Sem I', 'Evaluation period 2025/26 - Sem I is now open. Please complete pending evaluations.', 'info', '#/evaluations')`,
      [userIdMap['admin']]
    );
    await runQuery(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES (?, 'Peer Evaluation Request', 'You have been assigned to evaluate peer candidate Chaltu Gemechu for 2025/26 - Sem I.', 'action_required', '#/evaluations')`,
      [userIdMap['evaluator']]
    );
    await runQuery(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES (?, 'Superior Assessment Pending', 'Candidate Chaltu Gemechu has submitted self-evaluation for 2025/26 - Sem I.', 'action_required', '#/evaluations')`,
      [userIdMap['superior']]
    );

    // 10. Audit Logs
    await runQuery(
      `INSERT INTO audit_logs (user_id, username, action, entity_type, entity_id, details, ip_address)
       VALUES (?, 'admin', 'SYSTEM_INITIALIZATION', 'System', 1, 'ASTU EPES initialized according to CSE Department specifications', '127.0.0.1')`,
      [userIdMap['admin']]
    );

    console.log('ASTU EPES specification seed completed successfully.');
  } catch (err) {
    console.error('Error in seedData:', err);
  }
};

module.exports = { seedData };
