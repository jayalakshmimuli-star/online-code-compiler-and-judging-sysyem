# 🏟️ CodeArena – AI-Powered Online Code Compiler & Judging System

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![FastAPI](https://img.shields.io/badge/backend-FastAPI-009688.svg)
![React](https://img.shields.io/badge/frontend-React%2018%20+%20Vite-61DAFB.svg)
![TailwindCSS](https://img.shields.io/badge/styling-Tailwind%20CSS-38B2AC.svg)
![Monaco](https://img.shields.io/badge/editor-Monaco%20Editor-1E1E1E.svg)
![Gemini AI](https://img.shields.io/badge/AI-Google%20Gemini%203.8%20Flash-8E75C4.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

> **"Code. Compete. Conquer."**  
> An enterprise-grade, full-stack algorithmic problem solving platform and automatic judging system combining the premier features of LeetCode, CodeChef, and HackerRank with an integrated Google Gemini AI Code Mentor.

---

## 📑 Table of Contents
1. [Platform Overview](#-platform-overview)
2. [Key Features](#-key-features)
3. [Technology Stack](#-technology-stack)
4. [System Architecture Diagram](#-system-architecture-diagram)
5. [Database Design & ER Diagram](#-database-design--er-diagram)
6. [Data Flow Diagrams (DFD)](#-data-flow-diagrams-dfd)
   - [DFD Level 0](#dfd-level-0--context-diagram)
   - [DFD Level 1](#dfd-level-1--system-breakdown)
7. [Use Case Diagram](#-use-case-diagram)
8. [Project Folder Structure](#-project-folder-structure)
9. [Installation & Setup Guide](#-installation--setup-guide)
   - [Prerequisites](#prerequisites)
   - [Backend Setup (FastAPI)](#1-backend-setup)
   - [Frontend Setup (React + Vite)](#2-frontend-setup)
   - [Database Seeding](#3-database-seeding)
10. [Docker Compose Deployment](#-docker-compose-deployment)
11. [Automatic Code Execution & Judging Engine](#-automatic-code-execution--judging-engine)
12. [AI Code Mentor Integration](#-ai-code-mentor-integration)
13. [API Documentation](#-api-documentation)
14. [Testing & Verification](#-testing--verification)
15. [Troubleshooting](#-troubleshooting)

---

## 🌟 Platform Overview

**CodeArena** is a production-oriented coding platform where developers, students, and engineers can:
- Practice **30+ algorithmic problems** spanning all major DSA topics (Arrays, Strings, Linked Lists, Stacks, Queues, Trees, Graphs, Dynamic Programming, Greedy, Binary Search, Sorting, Mathematics, Recursion, Backtracking).
- Code in a professional split-screen **Monaco Editor** supporting **Python 3, C++17, C, and Java 17**.
- Test programs using **Custom Standard Input (stdin)** or evaluate against **Sample & Hidden Test Cases**.
- Receive immediate automated verdicts: `Accepted`, `Wrong Answer`, `Compilation Error`, `Runtime Error`, and `Time Limit Exceeded (TLE)`.
- Request progressive assistance from the **Google Gemini AI Code Mentor** (Line-by-line explanation, Bug detector, Complexity analyzer, Optimization tips, Tiered hints).
- Compete in timed **Coding Contests** with live countdown timers and penalty-based leaderboards.
- Track personalized analytics with **GitHub-style practice heatmaps**, weekly trend charts, XP badges, and learning roadmaps.

---

## ⚡ Key Features

| Feature | Description |
| :--- | :--- |
| **Split-Screen Workspace** | Problem statement, constraints, and sample cases on the left; Monaco code editor and terminal console on the right. |
| **Multi-Language Support** | Full compilation and execution support for Python, C++, C, and Java with starter boilerplate templates. |
| **Isolated Execution Engine** | Non-blocking execution sandbox enforcing execution timeouts (2.0s) and memory caps (256MB). |
| **Hidden Test Case Protection** | Sample test cases display full inputs and outputs, while hidden test cases reveal only pass/fail status and execution metrics. |
| **AI Code Mentor** | Deep integration with Google Gemini 3.8 Flash (`google-genai` SDK) with robust local offline rule-engine fallback. |
| **Gamification & Roadmaps** | XP rewards (100–300 XP), Novice to Grandmaster rank tiers, 7-day streaks, and unlocked achievement badges. |
| **Daily Coding Challenge** | Automatically scheduled daily challenges awarding +50 XP bonus upon first verified solution. |
| **Admin Control Panel** | Protected dashboard for administrators to create problems, add hidden test cases, and manage platform users. |

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS (Dark SaaS navy palette `#080c14` with purple and cyan accents)
- **Editor**: `@monaco-editor/react` (VS Code core engine)
- **Icons**: Lucide React
- **Visualizations**: Recharts (Weekly activity bars, contribution heatmaps, analytics)
- **Routing**: React Router DOM v6
- **Notifications**: React Hot Toast
- **HTTP Client**: Axios with automatic JWT interceptors

### Backend
- **Framework**: Python 3.12 + FastAPI
- **ORM**: SQLAlchemy 2.0
- **Validation**: Pydantic v2
- **Authentication**: JWT (JSON Web Tokens) with HS256 & bcrypt password hashing
- **Execution Engine**: Subprocess and Docker isolated execution runners with `psutil` memory tracking
- **AI Integration**: Official `google-genai` SDK targeting `gemini-3.8-flash`

### Database
- **Primary**: MySQL 8.0+ (`codearena_db`)
- **Automatic Fallback**: SQLite (`codearena.db`) for instant zero-config local development without a running MySQL instance
- **Schema Management**: SQLAlchemy Declarative Models + MySQL 8.0 DDL (`database/schema.sql`)

---

## 📐 System Architecture Diagram

```mermaid
graph TD
    subgraph Client ["Frontend (React + Vite + Tailwind)"]
        UI[Monaco Editor & SaaS UI]
        Router[React Router DOM]
        State[Auth & Theme Context]
        Axios[Axios API Client]
        UI --> Router
        Router --> State
        State --> Axios
    end

    subgraph Server ["FastAPI Backend (Port 8000)"]
        API[FastAPI Gateway]
        AuthRouter["Auth Router (JWT / bcrypt)"]
        ProbRouter["Problems Router"]
        SubRouter["Submissions Router"]
        AIRouter["AI Mentor Router"]
        ContestRouter["Contests Router"]
        AdminRouter["Admin Router"]
        
        API --> AuthRouter
        API --> ProbRouter
        API --> SubRouter
        API --> AIRouter
        API --> ContestRouter
        API --> AdminRouter
    end

    subgraph Engine ["Code Execution & Judging Engine"]
        JudgeSvc[Judge Service]
        PyExec[Python Executor]
        CppExec["C++ / C Executor"]
        JavaExec[Java Executor]
        Norm[Output Normalizer & Verifier]
        
        JudgeSvc --> PyExec
        JudgeSvc --> CppExec
        JudgeSvc --> JavaExec
        PyExec --> Norm
        CppExec --> Norm
        JavaExec --> Norm
    end

    subgraph DataStore ["Database Layer"]
        MySQL[(MySQL 8.0 Primary)]
        SQLite[(SQLite Auto-Fallback)]
    end

    subgraph ExternalAI ["AI Provider"]
        Gemini[Google Gemini 3.8 Flash]
        FallbackAI[Local Rule-Engine Fallback]
    end

    Axios -->|HTTP REST / JWT| API
    SubRouter --> JudgeSvc
    AIRouter --> Gemini
    AIRouter -.->|If Offline| FallbackAI
    AuthRouter --> MySQL
    ProbRouter --> MySQL
    SubRouter --> MySQL
    MySQL -.->|On Connect Fail| SQLite
```

---

## 🗄️ Database Design & ER Diagram

The database structure features 17 normalized relational entities ensuring strict data integrity.

```mermaid
erDiagram
    users ||--o| user_profiles : "has"
    users ||--o{ submissions : "submits"
    users ||--o{ user_achievements : "earns"
    users ||--o{ user_activity : "records"
    users ||--o{ user_problem_progress : "tracks"
    users ||--o{ contest_participants : "joins"
    users ||--o{ refresh_tokens : "owns"

    problems ||--o{ test_cases : "contains"
    problems ||--o{ submissions : "evaluated on"
    problems ||--o{ problem_tags : "categorized by"
    tags ||--o{ problem_tags : "assigned to"
    problems ||--o{ contest_problems : "included in"
    contests ||--o{ contest_problems : "features"
    contests ||--o{ contest_participants : "registers"

    submissions ||--o{ submission_results : "produces"
    test_cases ||--o{ submission_results : "tested against"
    achievements ||--o{ user_achievements : "awarded as"
    problems ||--o| daily_challenges : "selected for"

    users {
        int id PK
        string username UK
        string email UK
        string hashed_password
        string role
        boolean is_active
        datetime created_at
    }

    user_profiles {
        int id PK
        int user_id FK
        string full_name
        text bio
        int total_xp
        string user_rank
        int current_streak
        int max_streak
        datetime last_activity_date
    }

    problems {
        int id PK
        string title
        string slug UK
        string difficulty
        string topic
        text description
        float time_limit
        int memory_limit
        int total_submissions
        int accepted_submissions
        boolean is_daily
    }

    test_cases {
        int id PK
        int problem_id FK
        text input_data
        text expected_output
        boolean is_sample
        int order_num
    }

    submissions {
        int id PK
        int user_id FK
        int problem_id FK
        string language
        text source_code
        string verdict
        float execution_time
        float memory_usage
        int test_cases_passed
        int total_test_cases
        datetime created_at
    }
```

---

## 🔄 Data Flow Diagrams (DFD)

### DFD Level 0 (Context Diagram)

```mermaid
graph LR
    User([Student / Developer])
    Admin([Platform Administrator])
    System[CodeArena Platform]
    AI([Google Gemini AI])

    User -->|Register / Login Credentials| System
    User -->|Source Code + Language| System
    User -->|Custom Input / Run Request| System
    User -->|AI Guidance Request| System
    System -->|Execution Verdict & Output| User
    System -->|AI Mentorship & Hints| User
    System -->|Personalized Analytics & Leaderboards| User

    Admin -->|Problem Definition & Test Cases| System
    Admin -->|Contest Scheduling & User Moderation| System
    System -->|Platform Analytics & Submissions Audit| Admin

    System -->|Source Code + Context| AI
    AI -->|Line-by-line Insights & Explanations| System
```

### DFD Level 1 (System Breakdown)

```mermaid
graph TD
    User([User])
    Admin([Admin])

    P1[1.0 Authentication & RBAC]
    P2[2.0 Problem & Catalog Service]
    P3[3.0 Code Execution & Judging Engine]
    P4[4.0 AI Code Mentorship Service]
    P5[5.0 Gamification & Analytics Engine]
    P6[6.0 Contest Coordinator]

    D1[(Users & Profiles)]
    D2[(Problems & Test Cases)]
    D3[(Submissions & Results)]
    D4[(Contests & Leaderboards)]
    D5[(Activity & Achievements)]

    User -->|Credentials| P1
    P1 -->|Read / Write| D1
    P1 -->|JWT Token| User

    User -->|Query Filters| P2
    P2 -->|Fetch Problems| D2
    P2 -->|Problem Details & Sample Cases| User

    User -->|Submit Source Code| P3
    P3 -->|Fetch Hidden & Sample Cases| D2
    P3 -->|Execute in Sandbox| P3
    P3 -->|Save Submission & Results| D3
    P3 -->|Notify Verdict| P5
    P3 -->|Return Verdict & Metrics| User

    User -->|Request Explanation / Hint| P4
    P4 -->|Call Gemini API| ExtAI([Gemini AI Engine])
    ExtAI -->|Structured Markdown Advice| P4
    P4 -->|Guidance Response| User

    P5 -->|Update XP & Streaks| D1
    P5 -->|Unlock Badges| D5
    P5 -->|Calculate Ranks| D4

    User -->|Register / Submit| P6
    P6 -->|Contest Scoring| D4
    Admin -->|Manage Problems & Test Cases| P2
```

---

## 👥 Use Case Diagram

```mermaid
graph LR
    subgraph Actors
        Coder["Developer / Student"]
        Administrator["Platform Administrator"]
        AI_Actor["Gemini AI System"]
    end

    subgraph "CodeArena Core Use Cases"
        UC1[Register & Authenticate]
        UC2[Browse & Filter Problems]
        UC3[Write Code in Monaco Editor]
        UC4[Run Code with Custom Input]
        UC5[Submit Code for Automated Judging]
        UC6[View Submission History]
        UC7[Request AI Code Explanation]
        UC8[Request AI Bug Debugging]
        UC9[Request AI Complexity Analysis]
        UC10[Request Progressive Hints]
        UC11[Join Coding Contests]
        UC12[View Global & Weekly Leaderboards]
        UC13[Manage Profile & Heatmap]
        
        UC14[Create / Edit Problems]
        UC15[Manage Sample & Hidden Test Cases]
        UC16[Schedule Coding Contests]
        UC17[Moderate User Accounts]
        UC18[View System Analytics]
    end

    Coder --> UC1
    Coder --> UC2
    Coder --> UC3
    Coder --> UC4
    Coder --> UC5
    Coder --> UC6
    Coder --> UC7
    Coder --> UC8
    Coder --> UC9
    Coder --> UC10
    Coder --> UC11
    Coder --> UC12
    Coder --> UC13

    Administrator --> UC1
    Administrator --> UC14
    Administrator --> UC15
    Administrator --> UC16
    Administrator --> UC17
    Administrator --> UC18

    UC7 -.-> AI_Actor
    UC8 -.-> AI_Actor
    UC9 -.-> AI_Actor
    UC10 -.-> AI_Actor
```

---

## 📁 Project Folder Structure

```
SE-PROJECT/
├── backend/
│   ├── app/
│   │   ├── api/                     # REST API route handlers
│   │   │   ├── auth.py              # Login, register, /me, token handling
│   │   │   ├── problems.py          # Problem catalog, daily challenge, detail
│   │   │   ├── submissions.py       # Code running and judging endpoints
│   │   │   ├── dashboard.py         # Analytics, heatmaps, recommendations
│   │   │   ├── ai.py                # Gemini AI mentor integrations
│   │   │   ├── leaderboard.py       # Global, weekly, monthly rankings
│   │   │   ├── contests.py          # Contest registration, problems, standings
│   │   │   ├── users.py             # Public profile and profile updates
│   │   │   └── admin.py             # Protected admin CRUD & moderation
│   │   ├── core/                    # Configurations & security
│   │   │   ├── config.py            # Pydantic environment settings
│   │   │   ├── security.py          # Bcrypt hashing & JWT encoders
│   │   │   └── dependencies.py      # Dependency injection (current user, admin)
│   │   ├── database/                # Database engine & sessions
│   │   │   └── database.py          # Primary MySQL with SQLite fallback
│   │   ├── models/                  # SQLAlchemy ORM models (17 entities)
│   │   │   └── models.py
│   │   ├── schemas/                 # Pydantic validation schemas
│   │   │   └── schemas.py
│   │   ├── services/                # Business logic services
│   │   │   ├── auth_service.py
│   │   │   ├── judge_service.py
│   │   │   ├── ai_service.py
│   │   │   ├── gamification_service.py
│   │   │   └── problem_service.py
│   │   └── main.py                  # FastAPI application entrypoint
│   ├── tests/                       # Automated Pytest suite
│   │   ├── test_judge.py            # Engine unit tests (verdicts, secrecy)
│   │   └── test_api.py              # End-to-end API integration tests
│   ├── Dockerfile                   # Production backend container definition
│   └── requirements.txt             # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                  # Reusable UI library (Button, Modal, Card, Badge, etc.)
│   │   │   ├── layout/              # Navbar, Sidebar, Footer
│   │   │   └── auth/                # ProtectedRoute & AdminRoute guards
│   │   ├── pages/                   # Application pages
│   │   │   ├── LandingPage.jsx      # High-converting commercial landing page
│   │   │   ├── LoginPage.jsx        # JWT authentication login
│   │   │   ├── RegisterPage.jsx     # Registration with strength indicator
│   │   │   ├── DashboardPage.jsx    # Analytics, streaks, heatmap, charts
│   │   │   ├── ProblemsPage.jsx     # Problem explorer with multi-filtering
│   │   │   ├── ProblemWorkspacePage.jsx # Monaco split-screen workspace & AI drawer
│   │   │   ├── SubmissionsPage.jsx  # Submission logs and code viewer
│   │   │   ├── LeaderboardPage.jsx  # Global & weekly competitive standings
│   │   │   ├── ContestsPage.jsx     # Contest list and countdown timers
│   │   │   ├── ContestDetailPage.jsx# Contest problems and live standings
│   │   │   ├── ProfilePage.jsx      # User profile, badges, editing
│   │   │   └── admin/               # Superuser management views
│   │   │       ├── AdminDashboardPage.jsx
│   │   │       ├── AdminProblemsPage.jsx
│   │   │       ├── AdminUsersPage.jsx
│   │   │       └── AdminContestsPage.jsx
│   │   ├── context/                 # AuthContext & ThemeContext
│   │   ├── services/                # Axios API services
│   │   ├── utils/                   # Constants, languages, starter code
│   │   ├── App.jsx                  # Main application routes
│   │   ├── main.jsx                 # React root render
│   │   └── index.css                # Tailwind base & custom animations
│   ├── Dockerfile                   # Multi-stage production Nginx container
│   ├── nginx.conf                   # Reverse proxy configuration
│   ├── tailwind.config.js           # Dark theme design system tokens
│   └── package.json                 # Frontend dependencies
│
├── judge/                           # Code execution engine
│   ├── executors/                   # Language-specific compilers & runners
│   │   ├── base.py                  # Normalization, memory & timeout monitor
│   │   ├── python_executor.py
│   │   ├── cpp_executor.py
│   │   ├── c_executor.py
│   │   └── java_executor.py
│   ├── dockerfiles/                 # Isolated Docker execution containers
│   │   ├── Dockerfile.python
│   │   ├── Dockerfile.cpp
│   │   ├── Dockerfile.c
│   │   └── Dockerfile.java
│   └── services/
│       └── judge_service.py         # Multi-case evaluator & secrecy filter
│
├── database/
│   ├── schema.sql                   # MySQL 8.0 DDL database script
│   └── seed_data.py                 # Seeds 30 problems, users, test cases, contests
│
├── docker-compose.yml               # Multi-container orchestration
├── .env.example                     # Environment variables template
├── .gitignore
└── README.md                        # Documentation
```

---

## 🚀 Installation & Setup Guide

### Prerequisites
- **Node.js**: v18.0 or higher
- **Python**: v3.11 or v3.12
- *(Optional)* **Docker & Docker Compose**: For containerized deployment
- *(Optional)* **MySQL 8.0**: If running an external MySQL instance (otherwise SQLite fallback works automatically)

---

### 1. Backend Setup

1. Open your terminal and navigate to the project root:
   ```bash
   cd c:\Users\admin\Desktop\SE-PROJECT
   ```

2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. Install backend dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```

4. Create your `.env` configuration file:
   ```bash
   cp .env.example .env
   ```
   *(Optional)* Add your Google Gemini API key into `.env` to enable live frontier AI reasoning:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

5. Seed the database with 30 algorithmic problems, demo accounts, and achievements:
   ```bash
   python database/seed_data.py
   ```

6. Start the FastAPI backend server:
   ```bash
   cd backend
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   Your backend is now running at `http://localhost:8000`.  
   Interactive Swagger API Documentation is live at `http://localhost:8000/api/docs`.

---

### 2. Frontend Setup

1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd c:\Users\admin\Desktop\SE-PROJECT\frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Your frontend is now live at `http://localhost:5173`.

---

### 3. Demo Login Credentials

The seed script preconfigures ready-to-test accounts:

| Role | Username | Email | Password |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `admin@codearena.com` | `Admin123!` |
| **Active Coder** | `alex_coder` | `alex@codearena.com` | `User123!` |
| **Grandmaster** | `dev_ninja` | `ninja@codearena.com` | `User123!` |

*(You can also register any new account instantly on the `/register` page.)*

---

## 🐳 Docker Compose Deployment

To deploy the entire CodeArena stack (MySQL 8.0, FastAPI backend, and React/Nginx frontend) in a single command:

```bash
docker-compose up --build
```

- **Frontend**: Accessible at `http://localhost:5173`
- **Backend API**: Accessible at `http://localhost:8000`
- **MySQL Database**: Running on port `3306` with persistent volume `mysql_data`

---

## ⚖️ Automatic Code Execution & Judging Engine

The judging engine is decoupled into modular executors (`judge/executors/`):

1. **Python Executor (`python_executor.py`)**: Executes in unbuffered mode (`python -u`), parsing Python AST syntax errors as `Compilation Error` and uncaught exceptions as `Runtime Error`.
2. **C++ Executor (`cpp_executor.py`)**: Compiles via `g++ -O2 -std=c++17`, returns compilation diagnostic errors if build fails, and runs the compiled binary under process supervision.
3. **C Executor (`c_executor.py`)**: Compiles via `gcc -O2 -lm`, enforcing memory limits and measuring peak memory via RSS counters.
4. **Java Executor (`java_executor.py`)**: Automatically detects the public class declaration, compiles with `javac`, and runs with memory caps `java -Xmx256m`.

### Output Normalization Policy
All outputs undergo deterministic normalization (`BaseExecutor.normalize_output`):
- Line endings are unified (`\r\n` and `\r` converted to `\n`).
- Trailing whitespace on individual lines is stripped.
- Trailing blank lines are stripped.
- Semantic values, internal formatting, and spaces are preserved.

### Strict Secrecy Policy
- **Sample Test Cases**: Full input, expected output, and actual output are delivered to the frontend for debugging.
- **Hidden Test Cases**: Input data and expected outputs are strictly masked as `[Hidden Test Case]`. Only the verdict (`Accepted`, `Wrong Answer`, etc.), execution time, and memory usage are returned.

---

## 🤖 AI Code Mentor Integration

The AI Code Mentor leverages Google's `gemini-3.8-flash` model via the modern `google-genai` SDK:

- **Explain My Code**: Generates a beginner-friendly line-by-line breakdown of the student's solution.
- **Find Bugs**: Analyzes code against runtime errors or wrong answers, pinpointing boundary conditions and off-by-one errors without giving away the full answer.
- **Optimize My Code**: Recommends algorithm enhancements (e.g. converting $O(N^2)$ brute-force lookups into $O(N)$ hash tables).
- **Complexity Analyzer**: Deduces asymptotic Big-O time and space complexity with formal justifications.
- **Progressive Hints**: Tiered hints that scale from high-level data structure intuition (Level 1) to algorithm direction (Level 2) and structured pseudo-code (Level 3).
- **Offline Rule Fallback**: If no Gemini API key is configured or the service is unreachable, a structured local heuristic engine activates, ensuring zero crashes or UI breaks during offline demonstrations.

---

## 📡 API Documentation

Interactive OpenAPI documentation is generated automatically:
- **Swagger UI**: [http://localhost:8000/api/docs](http://localhost:8000/api/docs)
- **ReDoc**: [http://localhost:8000/api/redoc](http://localhost:8000/api/redoc)

### Primary API Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Create a new user account | No |
| `POST` | `/api/auth/login` | Authenticate and obtain JWT token | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile & rank | Yes |
| `GET` | `/api/problems` | List problems with search, difficulty, & tags | No |
| `GET` | `/api/problems/{id}` | Get problem details & sample test cases | No |
| `GET` | `/api/problems/daily` | Get today's daily coding challenge | No |
| `POST` | `/api/submissions/run` | Run code against custom stdin | No |
| `POST` | `/api/submissions/submit` | Evaluate code against all hidden test cases | Yes |
| `GET` | `/api/submissions` | View submission history & verdict logs | Optional |
| `GET` | `/api/dashboard/overview` | Fetch user stats, heatmap, and recommendations | Yes |
| `POST` | `/api/ai/explain` | Line-by-line explanation of code | Yes |
| `POST` | `/api/ai/debug` | Identify bugs and runtime exceptions | Yes |
| `POST` | `/api/ai/hint` | Generate Level 1–3 progressive hints | Yes |
| `GET` | `/api/leaderboard/global` | Global XP ranking standings | No |
| `GET` | `/api/contests` | List upcoming and active contests | No |
| `POST` | `/api/contests/{id}/register` | Register for timed contest | Yes |
| `POST` | `/api/admin/problems` | Create new problem with test cases | Admin |
| `DELETE`| `/api/admin/problems/{id}` | Delete problem and cascade submissions | Admin |

---

## 🧪 Testing & Verification

Comprehensive test suites are included for both the judging engine and backend APIs:

### Run Judge Engine Tests
Verifies Python, compilation diagnostics, zero-division runtime errors, infinite loop timeouts, and test case secrecy:
```bash
pytest backend/tests/test_judge.py -v
```

### Run API Integration Tests
Verifies user registration, login, JWT authentication, problem catalog queries, custom code execution, and AI hint endpoints:
```bash
pytest backend/tests/test_api.py -v
```

### Build Frontend Verification
Verifies production bundle compilation with Rollup/Vite:
```bash
cd frontend
npm run build
```

---

## ❓ Troubleshooting

1. **MySQL Server is not running locally**
   - *Behavior*: Backend logs a warning: `Could not connect to primary database... Falling back to local SQLite`.
   - *Resolution*: This is an intended resilient feature! The platform automatically switches to SQLite (`codearena.db`) and functions identically with zero manual intervention.

2. **Bcrypt password length warning**
   - *Behavior*: In Python 3.12 with bcrypt >= 4.1, passwords longer than 72 bytes can raise a ValueError.
   - *Resolution*: CodeArena's `app/core/security.py` automatically slices password input to the 72-byte bcrypt standard before hashing.

3. **Monaco Editor not loading styling**
   - *Behavior*: The editor appears blank.
   - *Resolution*: Ensure internet connectivity during the initial load so Monaco can retrieve its worker bundles, or ensure Vite is serving assets correctly.

4. **Port 8000 or 5173 already in use**
   - *Backend*: Run `uvicorn app.main:app --port 8001` and update `VITE_API_URL` in `frontend/src/utils/constants.js`.
   - *Frontend*: Run `npm run dev -- --port 5174`.

---

## 📄 License

This project is licensed under the MIT License – see the LICENSE file for details.
