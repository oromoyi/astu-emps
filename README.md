# ASTU Employee Performance Evaluation System (EPES)

![ASTU Logo](https://img.shields.io/badge/ASTU-Adama%20Science%20%26%20Technology%20University-blue)
![Department](https://img.shields.io/badge/Department-Computer%20Science%20%26%20Engineering-darkblue)
![Version](https://img.shields.io/badge/Release-Bachelor%20Project%202026-emerald)

**Bachelor Degree Project Proposal Implementation**  
**Department of Computer Science and Engineering**  
**College of Electrical Engineering and Computing**  
**Adama Science and Technology University (ASTU)**  
**Authors:** Mahlet Zena • Helen Demeke • Tsgereda Mulugeta • Deressa Fufa • Abdulhalim Aliye  
**Date:** November 2026 | Adama, Ethiopia  

---

## 🌟 PPT Specification Alignment Overview

This implementation matches the **ASTU CSE Bachelor Degree Project Proposal** slides:

| Feature / Requirement | Proposal Slide Specification | Implementation in Code |
|---|---|---|
| **System Roles** (Slide 4) | 4 Roles: **Administrator**, **Candidate**, **Evaluator (Peer)**, **Superior** | Implemented with scoped role-based access control (RBAC) in `auth.js` |
| **Confidential Feedback** (Slide 4) | Evaluator and superior identities are **strictly hidden** from candidates | Candidate view masks peer & superior names (`"Identity Protected / Confidential"`) while displaying scores & comments |
| **Scoring Model** (Slide 5) | **Self 10% + Peer 20% + Superior 70%** | Configured as default weights; dynamically calculated via `evaluations.routes.js` |
| **Formula** (Slide 5) | $\text{Final Score} = (\text{Self} \times 10\%) + (\text{Peer} \times 20\%) + (\text{Superior} \times 70\%)$ | Computed with 1 decimal precision across all evaluation records |
| **Configurable Weights** (Slide 5) | "Administrator can configure them" | Admin modal & REST API (`PUT /api/evaluations/weights`) to adjust weights |
| **5 Categories** (Slide 5) | **90–100**: Outstanding<br/>**80–89**: Very good<br/>**70–79**: Good<br/>**60–69**: Satisfactory<br/>**Below 60**: Needs improvement | Exact threshold classification implemented in `calculateCategory()` |
| **Languages** (Slide 3 & 8) | **English and Amharic (አማርኛ)** interface support | Trilingual switcher in navbar: English, Amharic, and Afaan Oromoo |
| **Automated Periods** (Slide 3) | Automate evaluation periods & evaluator assignments | `evaluation_periods` table and Admin Assignment Modal (`/api/evaluations/assign`) |
| **Technology Stack** (Slide 6) | React/Vite web UI + Node.js/Express REST backend | Node.js Express 5 REST API + Reactive UI with Tailwind CSS & SQLite |

---

## 🚀 How to Run the Application

### 1. Start the Server
Open PowerShell or Terminal and run:

```powershell
cd "c:\Users\User\OneDrive\Desktop\project1\employe perform\astu-epms-pro\server"
npm start
```

### 2. Access the Application in Your Browser
Navigate to:
👉 **[http://localhost:5000](http://localhost:5000)**

---

## 👥 Demo User Accounts (Matching Slide 4 Roles)

| Role from Proposal | Username | Password | Purpose & Scope |
|---|---|---|---|
| **1. Administrator** | `admin` | `admin123` | Manages users, periods, criteria, forms, weights, and assignments |
| **2. Candidate** | `candidate` | `candidate123` | Chaltu Gemechu (Lecturer): Completes self-evaluation (10%) & views confidential feedback |
| **3. Evaluator (Peer)** | `evaluator` | `peer123` | Yonas Tadesse (Assistant Professor): Submits peer score (20%) & comments |
| **4. Superior** | `superior` | `superior123` | Dr. Abebe Bekele (Dept Head): Completes superior assessment (70%) & reviews staff |

> *One-click login buttons for all 4 roles are available directly on the login screen and on the sidebar footer.*

---

## 🔒 Confidential Evaluation Feedback (Slide 4)

Per Slide 4:
> *"Confidential evaluation feedback: evaluator and superior identities will not be displayed to candidates; only their scores and comments will be shown."*

- When signed in as a **Candidate**, the system automatically masks the Peer Evaluator and Superior names as **`"Identity Protected / Confidential"`**.
- The candidate can review their **Self score**, **Peer score**, **Superior score**, and all constructive comments without knowing which specific peer or committee member submitted each score.
- Administrators and Superiors retain access to full audit records.

---

## 📊 Configurable Scoring Model (Slide 5)

The default formula:
$$\text{Final Score} = (\text{Self} \times 10\%) + (\text{Peer} \times 20\%) + (\text{Superior} \times 70\%)$$

Administrators can click **"Configure Weights"** in the Evaluations tab to adjust these percentages (e.g., 15% / 25% / 60%), provided they sum to 100%.

---

## 📁 Project Structure

```
astu-epms-pro/
├── client/                     # Presentation Layer (SPA)
│   ├── css/app.css             # Design tokens & print styles
│   ├── js/
│   │   ├── i18n.js             # English, Amharic, Afaan Oromoo localization
│   │   ├── api.js              # Fetch client with JWT authorization
│   │   ├── components.js       # Navbar, Sidebar, Modals, 5-tier Rating Badges
│   │   ├── main.js             # Router & fast demo role switchers
│   │   └── views/
│   │       ├── dashboard.js    # KPIs, benchmarks, 5 rating bands
│   │       ├── evaluations.js  # 3-tier feedback forms (Self 10%, Peer 20%, Superior 70%)
│   │       ├── employees.js    # Department staff directory
│   │       ├── pip.js          # Growth plans for staff below 60%
│   │       ├── goals.js        # Strategic goals & KPIs
│   │       ├── reports.js      # Printable Department & Senate report + CSV
│   │       ├── audit.js        # Chronological audit trail
│   │       └── login.js        # Login screen with 4 role buttons
│   └── index.html              # Shell page
│
└── server/                     # Backend Layer (Node.js & Express)
    ├── data/astu_epms.db       # SQLite relational database
    ├── src/
    │   ├── config/
    │   │   ├── db.js           # Database schemas & prepared queries
    │   │   └── seed.js         # ASTU CSE Department seed data
    │   ├── middleware/auth.js  # JWT verification & role guards
    │   ├── routes/
    │   │   ├── auth.routes.js        # Authentication & demo accounts
    │   │   ├── evaluations.routes.js # 3-tier scoring, weights, confidentiality
    │   │   ├── employees.routes.js   # Staff CRUD
    │   │   ├── export.routes.js      # CSV & official report
    │   │   ├── pips.routes.js        # Improvement plans
    │   │   ├── goals.routes.js       # Department goals
    │   │   └── analytics.routes.js   # Summaries & 5-tier distribution
    │   └── index.js            # Express server
    └── package.json
```
