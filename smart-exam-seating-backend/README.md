# Smart Exam Seating System — Java DSA Backend

This is an in-memory Spring Boot REST backend based on the Smart University Examination & Seating System case study.

## Requirements

- JDK 25 (GA)
- Maven 3.9+ (or use the Maven Wrapper from a Spring Initializr-generated project)
- VS Code with the Extension Pack for Java and Spring Boot Extension Pack

## Project package

`com.example.smartseating`

## Main DSA structures

- `HashMap<Integer, Student> studentsById`: expected O(1) student-ID lookup and duplicate checking.
- `ArrayList<Student> registrationOrder`: preserves registration order for the roster.
- `LinkedHashSet<Integer>` ordinary/accessibility waiting lists: preserves FIFO iteration order and supports expected O(1) removal by ID.
- `ArrayDeque<Seat>` ordinary/accessibility free-seat queues: provides the next compatible seat without scanning the seat map.
- `int[][] seatOwner`: 0 means empty; otherwise the cell stores the occupying student ID.
- `boolean[][] accessibleSeat`: defines which seats are accessible.
- `MergeSort`: stable O(N log N) surname sorting on a separate copy of the roster.

## Hall setup

This implementation follows the case-study example:

- Hall 1: 3 seats; seat 3 is accessible.
- Hall 2: 3 seats; seat 3 is accessible.
- Hall 3: 2 seats; seat 2 is accessible.

Total: 8 seats, consisting of 5 ordinary seats and 3 accessible seats.

## Run

From the folder containing `pom.xml`:

```bash
mvn spring-boot:run
```

If you generated the project through Spring Initializr and it contains the Maven Wrapper, on Windows use:

```powershell
.\mvnw.cmd spring-boot:run
```

The API starts at `http://localhost:8080`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/dashboard` | Dashboard counts |
| POST | `/api/students` | Register a student |
| GET | `/api/students` | Registration-order roster |
| GET | `/api/students/{id}` | HashMap lookup by ID |
| GET | `/api/students/sorted-by-surname` | Merge Sort on a roster copy |
| GET | `/api/students/waiting?accessible=false` | Ordinary waiting list |
| GET | `/api/students/waiting?accessible=true` | Accessible waiting list |
| DELETE | `/api/students/{id}` | Cancel registration and reassign a seat |
| GET | `/api/seats` | Hall-by-hall seat map |
| GET | `/api/system/validate` | O(N + S) diagnostic consistency scan |

## Example requests

Register an ordinary student:

```http
POST http://localhost:8080/api/students
Content-Type: application/json

{
  "id": 1001,
  "name": "Ali Ahmed",
  "needsAccessible": false
}
```

Register a student requiring accessible seating:

```http
POST http://localhost:8080/api/students
Content-Type: application/json

{
  "id": 2001,
  "name": "Sara Khan",
  "needsAccessible": true
}
```

Search:

```http
GET http://localhost:8080/api/students/1001
```

Cancel:

```http
DELETE http://localhost:8080/api/students/1001
```

## Suggested demonstration sequence

1. Register ordinary IDs 1001–1006. The first five receive ordinary seats; 1006 waits.
2. Register accessible IDs 2001–2004. The first three receive accessible seats; 2004 waits.
3. Search for 1003. The backend uses `studentsById.get(1003)`.
4. Cancel 1002. The released ordinary seat should be assigned to 1006.
5. Cancel 2001. The released accessible seat should be assigned to 2004.
6. Register duplicate ID 1003. The API should reject it with HTTP 409.
7. Call `/api/system/validate`. It should return an OK message.

## Important design notes

- This is an academic, single-application, in-memory demonstration. All data resets when the application restarts.
- The synchronized service methods prevent overlapping updates inside this one running Java process. This is not a substitute for database transactions or distributed locking in a production multi-instance system.
- `validateState()` is a diagnostic O(N + S) scan. It is not called during normal registration/search/cancellation, so it does not change the stated expected O(1) complexity of the core HashMap/queue operations.
- Student IDs are never reused during a session, including after withdrawal, because the student record stays in the HashMap and duplicate IDs are rejected.
- The UI can call these REST endpoints. DSA decisions remain in `SeatingManager`.
