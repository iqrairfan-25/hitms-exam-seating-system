# HITMS Examination Seating System

**Smart University Examination & Seating System** developed for **Data Structures & Algorithms (CCP — CLO-3)** at **Hyderabad Institute for Technology and Management Sciences (HITMS)**.

* **Group Members:** Iqra Irfan (`25BSCS001`), Mutaiba Faisal (`25BSCS019`)

* **Section:** CS-A

* **Instructor:** Ms. Rashida Sohail

## Project Structure

```
hitms-exam-seating-system/
├── README.md
├── .gitignore
├── smart-exam-seating-backend/     # Java 25 + Spring Boot REST API & DSA Engine
└── smart-exam-seating-frontend/    # React + Vite + Bootstrap 5 Web Interface

```

## Core Data Structures & Algorithms

| Structure / Algorithm | Purpose | Time Complexity | 
| ----- | ----- | ----- | 
| `HashMap<Integer, Student>` | Primary student index & duplicate-ID check | Expected `O(1)` | 
| `ArrayDeque<Seat>` (2 queues) | Separate ordinary and accessible free-seat queues | `O(1)` | 
| `LinkedHashSet<Integer>` (2 lists) | FIFO ordinary and accessible waiting lists | Expected `O(1)` | 
| `ArrayList<Student>` & `ArrayList<HallState>` | Registration order & dynamic hall/seat storage | `O(1)` append | 
| `MergeSort` | Stable surname sorting on a roster copy | `O(N log N)` | 
| `validateState()` | Diagnostic seat-ownership & waitlist consistency scan | `O(N + S)` | 

## Tech Stack

* **Backend:** Java 25, Spring Boot 4.2.0 (`spring-boot-starter-webmvc`, `spring-boot-starter-validation`), Apache Maven Wrapper

* **Frontend:** React 19, Vite, Bootstrap 5, Bootstrap Icons

* **Persistence:** Append-only session history log (`data/seating-history.log`) replayed on backend startup

## Getting Started

### Prerequisites

* **JDK 25**

* **Node.js (LTS)** and **npm**

### 1. Run the Backend (`http://localhost:8080`)

```
cd smart-exam-seating-backend
# Windows
.\mvnw.cmd spring-boot:run
# macOS / Linux
./mvnw spring-boot:run

```

### 2. Run the Frontend (`http://localhost:5173`)

Open a second terminal:

```
cd smart-exam-seating-frontend
npm install
npm run dev

```

Open `http://localhost:5173` in your browser.

## REST API Endpoints

| Method | Endpoint | Description | 
| ----- | ----- | ----- | 
| `GET` | `/api/dashboard` | Live student and seat summary counts | 
| `POST` | `/api/students` | Register a student and assign a compatible seat | 
| `GET` | `/api/students` | Registration-order student roster | 
| `GET` | `/api/students/{id}` | Expected `O(1)` student lookup by ID | 
| `GET` | `/api/students/sorted-by-surname` | Roster sorted via stable Merge Sort | 
| `GET` | `/api/students/waiting?accessible=false|true` | Ordinary or accessible FIFO waiting list | 
| `DELETE` | `/api/students/{id}` | Cancel registration and reassign released seat | 
| `GET` | `/api/seats` | Hall-by-hall live seat map | 
| `POST` | `/api/seats/halls` | Add a new examination hall | 
| `PUT` | `/api/seats/halls/{hallNumber}` | Update hall number or seat capacities | 
| `DELETE` | `/api/seats/halls/{hallNumber}` | Delete an empty examination hall | 
| `PUT` | `/api/seats/halls/{hallNumber}/seats/{seatNumber}` | Update seat number or accessibility type | 
| `DELETE` | `/api/seats/halls/{hallNumber}/seats/{seatNumber}` | Delete an empty seat | 
| `GET` | `/api/system/validate` | Run `O(N + S)` system consistency check | 
