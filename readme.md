# HITMS Examination Seating System

**Smart University Examination & Seating System** — a full-stack Data Structures & Algorithms (CCP — CLO-3) project built at **Hyderabad Institute for Technology and Management Sciences (HITMS)**.

Manage isolated examination sessions, student registrations (single & bulk CSV), compatible seat allocation, FIFO waiting lists, dynamic hall/seat layouts, visual activity timelines, and admin security from one cohesive control console.

---

## Key Features

- **Letter Portal Entrance** — Scroll-zoom `HITMS` editorial portal opening straight into the console (with *Skip* and *Replay Letter Portal* controls).
- **Admin Authorization & 15-Min Idle Lock** — Token-based login (`X-Admin-Token`) with a sliding **15-minute inactivity timer** (`POST /api/auth/heartbeat`) that resets automatically on any user interaction and auto-locks when left unattended.
- **Multi-Session Exam Scheduling** — Create, edit, switch, and delete isolated exam sessions (`X-Session-Id`), each with its own halls, students, groups, and history log.
- **Smart Seat Allocation & Waitlists** — Automatic matching for **Ordinary** and **Accessible** seats using separate `ArrayDeque` queues and `LinkedHashSet` FIFO waiting lists.
- **Bulk CSV Import & Roster Export** — Upload CSV rosters with pre-import validation, download a sample CSV template, filter/sort rosters by surname (`MergeSort`), export filtered CSVs, and print attendance sheets.
- **Course/Section Grouping & Conflict Detection** — Assign optional course and section tags per student and flag adjacent same-group seats on the live seating map.
- **Digital Seat Slips** — Look up any student to inspect waitlist rank or print an official admission/seat slip.
- **Live Seating Map** — Add, edit, and delete examination halls and individual seats with equal-height aligned desk grids, occupancy gauges, and protection guards for occupied slots.
- **Visual Activity Timeline & Undo** — Segmented **Activity Mix** chart, interactive filter pills, vertical icon timeline (up to 30 recent events), **LIFO Undo**, one-click sample data seeding, and **Session Reset** (archives previous logs as `.bak`).
- **Editorial Theme & Dark Mode** — Light mode (**Warm Ivory, Midnight Indigo, Emerald & Brass Gold**) and **Obsidian Blueprint** dark mode paired with **Fraunces**, **Plus Jakarta Sans**, and **JetBrains Mono**.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java 25, Spring Boot 4.2.0 (WebMVC, Validation), Apache Maven Wrapper (`mvnw.cmd`) |
| **Frontend** | React 19.3.1, Vite 8.4.0, Bootstrap 5.3.9, Bootstrap Icons 1.13.2, Lucide React 1.87.0 |
| **Typography** | Fraunces (display serif), Plus Jakarta Sans (UI), JetBrains Mono (IDs & metrics) |
| **Persistence** | Per-session append-only history logs (`data/seating-history*.log`) & group files (`data/groups-*.txt`) |

---

## Data Structures & Complexity

| Data Structure | Role | Complexity |
| :--- | :--- | :--- |
| `HashMap<Integer, Student>` | Primary student index & duplicate-ID check | Expected **O(1)** lookup / insert |
| `ArrayDeque<Seat>` (2 queues) | Free ordinary and accessible seat queues | **O(1)** poll / return |
| `LinkedHashSet<Integer>` (2 lists) | FIFO waiting lists with no duplicates | Expected **O(1)** add / remove |
| `ArrayList<Student>` / `HallState` | Registration order & dynamic hall/seat storage | **O(1)** amortized append |
| `MergeSort` | Stable surname sorting on a roster copy | **O(N log N)** time, **O(N)** aux |
| `Map<String, SeatingManager>` | Isolated exam session routing (`SessionRegistry`) | Expected **O(1)** lookup |
| `HashMap<Integer, Group>` | Course & section tracking per student | Expected **O(1)** lookup / update |
| `ConcurrentHashMap<String, Long>` | Admin token & sliding 15-min idle expiry | Expected **O(1)** validation |
| Append-only Log (LIFO Undo) | Reverses latest action via log replay | **O(L)** where `L` = log length |

---

## Project Structure

```text
hitms-exam-seating-system/
├── smart-exam-seating-backend/
│   ├── src/main/java/com/example/smartseating/
│   │   ├── algorithms/       # MergeSort.java
│   │   ├── config/           # CorsConfig.java
│   │   ├── controller/       # Auth, Session, Student, Seat, Group, Activity, Dashboard, System
│   │   ├── dto/              # Request / response records
│   │   ├── exception/        # ApiExceptionHandler, DuplicateStudentException
│   │   ├── model/            # Student, Seat, StudentStatus
│   │   └── service/          # SeatingManager, SessionRegistry, SessionConfig
│   ├── src/main/resources/application.properties
│   └── mvnw.cmd / pom.xml
├── smart-exam-seating-frontend/
│   ├── index.html
│   ├── src/
│   │   ├── api/seatingApi.js
│   │   ├── components/       # LetterPortal, AdminLoginGate, Sidebar, HeroOverview,
│   │   │                     # ActivityPanel, SessionsPage, RegisterStudentCard,
│   │   │                     # BulkCsvImport, LookupCancelCard, HallSeatingMap,
│   │   │                     # RosterTabsCard, OccupancyRing, ConfirmModal
│   │   ├── styles/theme.css
│   │   ├── utils/            # documents.js, groups.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── README.md
```

---

## Getting Started (Windows PowerShell)

### 1. Start the Backend

```powershell
cd smart-exam-seating-backend
.\mvnw.cmd spring-boot:run
```

Runs on **`http://localhost:8080`**.

### 2. Start the Frontend

```powershell
cd smart-exam-seating-frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

### Default Admin Credentials

Configured in `smart-exam-seating-backend/src/main/resources/application.properties`:

- **Username:** `admin`
- **Password:** `hitms2026`
- **Inactivity Timeout:** `15` minutes (`hitms.admin.session-minutes=15`)

> Change these default credentials in `application.properties` before deploying outside local coursework.

---

## Key REST API Endpoints

| Endpoint | Description |
| :--- | :--- |
| `POST /api/auth/login` | Authenticate admin and receive `X-Admin-Token` |
| `POST /api/auth/heartbeat` | Refresh sliding 15-minute idle timer |
| `POST /api/auth/logout` | Invalidate active admin token |
| `GET /api/auth/status` | Check token validity & remaining idle time |
| `GET/POST/PUT/DELETE /api/sessions` | Manage isolated exam sessions |
| `GET/POST/DELETE /api/students` | List, register, lookup, sort, waitlist, or cancel students |
| `GET/POST/PUT/DELETE /api/seats` | View layout and add/update/delete halls or seats |
| `GET/PUT /api/groups` | Store optional course and section per student |
| `GET /api/activity` | Fetch up to 30 most recent session events |
| `POST /api/activity/undo` | Reverse the latest recorded action |
| `POST /api/activity/reset` | Reset session and archive previous log as `.bak` |
| `GET /api/dashboard` | Retrieve live occupancy & student KPIs |
| `GET /api/system/validate` | Run consistency diagnostic across halls and records |

---

## Course & Team Information

- **Institution:** Hyderabad Institute for Technology and Management Sciences (HITMS)
- **Course:** Data Structure & Algorithms — Complex Computing Problem (CCP — CLO-3)
- **Program / Section:** BSCS / BSSW — 3rd Semester, Section `CS-A`
- **Instructor:** Ms. Rashida Sohail
- **Members:**
  - **Iqra Irfan** (`25BSCS001`)
  - **Mutaiba Faisal** (`25BSCS019`)
- **Repository:** [https://github.com/iqrairfan-25/hitms-exam-seating-system](https://github.com/iqrairfan-25/hitms-exam-seating-system)
