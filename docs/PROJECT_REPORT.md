# ADAMA SCIENCE AND TECHNOLOGY UNIVERSITY (ASTU)
## College of Electrical Engineering and Computing
### Department of Computer Science and Engineering

---

# BACHELOR DEGREE PROJECT PROPOSAL REPORT
## Employee Performance Evaluation System (EPES)

**Project Team Members:**
1. **Mahlet Zena**
2. **Helen Demeke**
3. **Tsgereda Mulugeta**
4. **Deressa Fufa**
5. **Abdulhalim Aliye**

**Academic Year:** 2024/2025 – 2025/2026  
**Location:** Adama, Ethiopia  
**Date:** November 2026  

---

## 1. Introduction & Background
Staff evaluation at universities is often conducted using paper forms, spreadsheets, and manual calculations. This conventional methodology is slow, error-prone, hard to audit, and susceptible to subjective bias. 

The **Employee Performance Evaluation System (EPES)** automates staff evaluation for an objective, fair, transparent, and efficient assessment process across the **Department of Computer Science and Engineering** and ASTU schools.

---

## 2. Core Project Objectives

### General Objective
Develop a web-based system that automates staff evaluation for a fair, transparent, and efficient assessment process.

### Specific Objectives
1. Automate evaluation periods, evaluator assignment, forms, and weighted scoring.
2. Collect **self**, **peer**, and **superior** feedback through structured forms.
3. Calculate and present transparent evaluation results.
4. Provide role-based dashboards, reports, email notifications, and security.
5. Support **English and Amharic (አማርኛ)** interfaces.
6. Enforce confidential evaluation feedback where peer and superior identities are not exposed to candidates.

---

## 3. System Roles & Responsibilities (Slide 4)

| Role | Responsibilities & Access Scope |
|---|---|
| **Administrator** | Manages users, evaluation periods, criteria, forms, scoring weights, and assignments |
| **Candidate** | Completes self-evaluation (10%), views transparent evaluation results & feedback |
| **Evaluator (Peer)** | Submits peer scores and constructive comments (20%) for assigned candidates |
| **Superior (Supervisor)** | Completes superior assessment (70%) and reviews employee performance |

### Confidentiality Policy (Slide 4)
> *"Confidential evaluation feedback: evaluator and superior identities will not be displayed to candidates; only their scores and comments will be shown."*

The candidate can see their exact breakdown:
- Self-Evaluation Score: **88%**
- Peer Evaluation Score: **84%** (Evaluator name is masked: `Peer Evaluator (Identity Protected / Confidential)`)
- Superior Assessment Score: **86%** (Superior name is masked: `Superior Assessor (Identity Protected / Confidential)`)

---

## 4. Weighted Scoring Model (Slide 5)

### Component Weights
- **Self-Evaluation:** 10%
- **Peer Evaluation:** 20%
- **Superior Assessment:** 70%

$$\text{Final Score} = (\text{Self} \times 10\%) + (\text{Peer} \times 20\%) + (\text{Superior} \times 70\%)$$

*(Weights are fully configurable by the Administrator in System Settings).*

### Five Performance Rating Categories (Slide 5)
- **90 – 100:** Outstanding
- **80 – 89:** Very good
- **70 – 79:** Good
- **60 – 69:** Satisfactory
- **Below 60:** Needs improvement (Triggers Performance Improvement Plan)

---

## 5. Technology Stack & Implementation (Slide 6)

- **Frontend:** React.js / Vite SPA architecture styled with Tailwind CSS, supporting English and Amharic.
- **Backend:** Node.js with Express 5 RESTful API, structured into controllers, routes, and middleware.
- **Data Persistence:** Relational database storage with prepared queries, transactions, and foreign key integrity.
- **Authentication:** JWT tokens with bcrypt password hashing and role-based route guards.
- **Reporting & Notifications:** In-app notification center and official printable evaluation report dossiers with ASTU letterhead.

---

## 6. Project Limitations (Slide 9)
1. The system does not cover payroll, recruitment, attendance, leave, or promotion management.
2. Employee data and evaluation questionnaires are entered or imported by authorized staff.
3. The system supports evaluation and reporting; university officials make final administrative decisions.
4. Testing and demonstrations use simulated roles and representative university datasets.
