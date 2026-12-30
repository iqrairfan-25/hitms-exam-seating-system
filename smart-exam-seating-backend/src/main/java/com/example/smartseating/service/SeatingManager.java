package com.example.smartseating.service;

import com.example.smartseating.algorithms.MergeSort;
import com.example.smartseating.dto.DashboardResponse;
import com.example.smartseating.dto.HallResponse;
import com.example.smartseating.dto.SeatResponse;
import com.example.smartseating.exception.DuplicateStudentException;
import com.example.smartseating.model.Seat;
import com.example.smartseating.model.Student;
import com.example.smartseating.model.StudentStatus;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.Iterator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.NoSuchElementException;
import java.util.Optional;

public class SeatingManager {

    private final Path dataFile;

    private final HashMap<Integer, Student> studentsById = new HashMap<>();
    private final ArrayList<Student> registrationOrder = new ArrayList<>();
    private final LinkedHashSet<Integer> ordinaryWaitlist = new LinkedHashSet<>();
    private final LinkedHashSet<Integer> accessibleWaitlist = new LinkedHashSet<>();
    private final ArrayDeque<Seat> freeOrdinarySeats = new ArrayDeque<>();
    private final ArrayDeque<Seat> freeAccessibleSeats = new ArrayDeque<>();
    private final ArrayList<HallState> halls = new ArrayList<>();

    private boolean isReplaying = false;

    public SeatingManager() {
        this(Path.of("data", "seating-history.log"));
    }

    public SeatingManager(Path dataFile) {
        this.dataFile = dataFile;
        initializeDefaultHalls();
        loadHistory();
    }

    private void initializeDefaultHalls() {
        createHallInternal(1, 2, 1);
        createHallInternal(2, 2, 1);
        createHallInternal(3, 1, 1);
    }

    private HallState createHallInternal(int hallNumber, int ordinaryCount, int accessibleCount) {
        HallState hall = new HallState(hallNumber);
        int seatNum = 1;
        for (int i = 0; i < ordinaryCount; i++) {
            SeatSlot slot = new SeatSlot(seatNum++, false);
            hall.seats.add(slot);
            assignWaiterOrEnqueue(hall.hallNumber, slot);
        }
        for (int i = 0; i < accessibleCount; i++) {
            SeatSlot slot = new SeatSlot(seatNum++, true);
            hall.seats.add(slot);
            assignWaiterOrEnqueue(hall.hallNumber, slot);
        }
        halls.add(hall);
        return hall;
    }

    private void assignWaiterOrEnqueue(int hallNumber, SeatSlot slot) {
        Seat seat = new Seat(hallNumber, slot.seatNumber, slot.accessible);
        LinkedHashSet<Integer> waitlist = matchingWaitlist(slot.accessible);
        Iterator<Integer> iterator = waitlist.iterator();
        if (iterator.hasNext()) {
            int nextStudentId = iterator.next();
            iterator.remove();
            Student nextStudent = studentsById.get(nextStudentId);
            if (nextStudent != null && nextStudent.getStatus() == StudentStatus.WAITING) {
                slot.ownerStudentId = nextStudent.getId();
                nextStudent.assignSeat(seat);
                return;
            }
        }
        matchingFreeSeatQueue(slot.accessible).addLast(seat);
    }

    private void removeSeatFromQueue(int hallNumber, int seatNumber, boolean accessible) {
        matchingFreeSeatQueue(accessible).removeIf(
                s -> s.hallNumber() == hallNumber && s.seatNumber() == seatNumber
        );
    }

    private void updateQueueHallNumber(int oldHallNumber, int newHallNumber) {
        replaceHallInQueue(freeOrdinarySeats, oldHallNumber, newHallNumber);
        replaceHallInQueue(freeAccessibleSeats, oldHallNumber, newHallNumber);
    }

    private void replaceHallInQueue(ArrayDeque<Seat> queue, int oldHallNumber, int newHallNumber) {
        ArrayList<Seat> items = new ArrayList<>(queue.size());
        while (!queue.isEmpty()) {
            Seat s = queue.pollFirst();
            if (s.hallNumber() == oldHallNumber) {
                items.add(new Seat(newHallNumber, s.seatNumber(), s.accessible()));
            } else {
                items.add(s);
            }
        }
        for (Seat s : items) {
            queue.addLast(s);
        }
    }

    private HallState findHall(int hallNumber) {
        for (HallState hall : halls) {
            if (hall.hallNumber == hallNumber) {
                return hall;
            }
        }
        throw new NoSuchElementException("Hall " + hallNumber + " was not found.");
    }

    private boolean hallExists(int hallNumber) {
        for (HallState hall : halls) {
            if (hall.hallNumber == hallNumber) {
                return true;
            }
        }
        return false;
    }

    private SeatSlot findSeat(HallState hall, int seatNumber) {
        for (SeatSlot slot : hall.seats) {
            if (slot.seatNumber == seatNumber) {
                return slot;
            }
        }
        throw new NoSuchElementException(
                "Seat " + seatNumber + " in Hall " + hall.hallNumber + " was not found."
        );
    }

    private int nextHallNumber() {
        int max = 0;
        for (HallState hall : halls) {
            if (hall.hallNumber > max) {
                max = hall.hallNumber;
            }
        }
        return max + 1;
    }

    private int nextSeatNumber(HallState hall) {
        int max = 0;
        for (SeatSlot slot : hall.seats) {
            if (slot.seatNumber > max) {
                max = slot.seatNumber;
            }
        }
        return max + 1;
    }

    public synchronized HallResponse addHall(Integer requestedHallNumber, int ordinarySeats, int accessibleSeats) {
        if (ordinarySeats < 0 || accessibleSeats < 0) {
            throw new IllegalArgumentException("Seat counts cannot be negative.");
        }
        if (ordinarySeats + accessibleSeats == 0) {
            throw new IllegalArgumentException("A hall must have at least 1 seat.");
        }

        int targetHallNumber = (requestedHallNumber != null && requestedHallNumber > 0)
                ? requestedHallNumber
                : nextHallNumber();

        if (hallExists(targetHallNumber)) {
            throw new IllegalArgumentException("Hall " + targetHallNumber + " already exists.");
        }

        HallState created = createHallInternal(targetHallNumber, ordinarySeats, accessibleSeats);
        appendHistory("ADD_HALL|" + targetHallNumber + "|" + ordinarySeats + "|" + accessibleSeats);
        return buildHallResponse(created);
    }

    public synchronized HallResponse updateHall(
            int hallNumber,
            int newHallNumber,
            int ordinarySeats,
            int accessibleSeats) {
        if (newHallNumber <= 0) {
            throw new IllegalArgumentException("Hall number must be positive.");
        }
        if (ordinarySeats < 0 || accessibleSeats < 0) {
            throw new IllegalArgumentException("Seat counts cannot be negative.");
        }
        if (ordinarySeats + accessibleSeats == 0) {
            throw new IllegalArgumentException("A hall must have at least 1 seat.");
        }

        HallState hall = findHall(hallNumber);
        if (newHallNumber != hallNumber && hallExists(newHallNumber)) {
            throw new IllegalArgumentException("Hall " + newHallNumber + " already exists.");
        }

        int currentOrd = 0;
        int currentAcc = 0;
        int occupiedOrd = 0;
        int occupiedAcc = 0;
        for (SeatSlot slot : hall.seats) {
            if (slot.accessible) {
                currentAcc++;
                if (slot.ownerStudentId != 0) occupiedAcc++;
            } else {
                currentOrd++;
                if (slot.ownerStudentId != 0) occupiedOrd++;
            }
        }

        if (ordinarySeats < occupiedOrd || accessibleSeats < occupiedAcc) {
            throw new IllegalArgumentException(
                    "Cannot reduce seats below currently occupied seats ("
                            + occupiedOrd + " ordinary, " + occupiedAcc + " accessible)."
            );
        }

        if (newHallNumber != hallNumber) {
            hall.hallNumber = newHallNumber;
            updateQueueHallNumber(hallNumber, newHallNumber);
            for (SeatSlot slot : hall.seats) {
                if (slot.ownerStudentId != 0) {
                    Student s = studentsById.get(slot.ownerStudentId);
                    if (s != null) {
                        s.assignSeat(new Seat(newHallNumber, slot.seatNumber, slot.accessible));
                    }
                }
            }
        }

        // Adjust ordinary seats
        while (currentOrd < ordinarySeats) {
            SeatSlot added = new SeatSlot(nextSeatNumber(hall), false);
            hall.seats.add(added);
            assignWaiterOrEnqueue(hall.hallNumber, added);
            currentOrd++;
        }
        while (currentOrd > ordinarySeats) {
            SeatSlot toRemove = findLastEmptySeat(hall, false);
            hall.seats.remove(toRemove);
            removeSeatFromQueue(hall.hallNumber, toRemove.seatNumber, false);
            currentOrd--;
        }

        // Adjust accessible seats
        while (currentAcc < accessibleSeats) {
            SeatSlot added = new SeatSlot(nextSeatNumber(hall), true);
            hall.seats.add(added);
            assignWaiterOrEnqueue(hall.hallNumber, added);
            currentAcc++;
        }
        while (currentAcc > accessibleSeats) {
            SeatSlot toRemove = findLastEmptySeat(hall, true);
            hall.seats.remove(toRemove);
            removeSeatFromQueue(hall.hallNumber, toRemove.seatNumber, true);
            currentAcc--;
        }

        appendHistory("UPDATE_HALL|" + hallNumber + "|" + newHallNumber + "|" + ordinarySeats + "|" + accessibleSeats);
        return buildHallResponse(hall);
    }

    private SeatSlot findLastEmptySeat(HallState hall, boolean accessible) {
        for (int i = hall.seats.size() - 1; i >= 0; i--) {
            SeatSlot slot = hall.seats.get(i);
            if (slot.accessible == accessible && slot.ownerStudentId == 0) {
                return slot;
            }
        }
        throw new IllegalStateException("No empty seat found to remove.");
    }

    public synchronized void deleteHall(int hallNumber) {
        HallState hall = findHall(hallNumber);
        for (SeatSlot slot : hall.seats) {
            if (slot.ownerStudentId != 0) {
                throw new IllegalArgumentException(
                        "Cannot delete Hall " + hallNumber + " while students are seated in it. Cancel their registrations first."
                );
            }
        }
        for (SeatSlot slot : hall.seats) {
            removeSeatFromQueue(hallNumber, slot.seatNumber, slot.accessible);
        }
        halls.remove(hall);
        appendHistory("DELETE_HALL|" + hallNumber);
    }

    public synchronized SeatResponse updateSeat(
            int hallNumber,
            int seatNumber,
            int newSeatNumber,
            boolean accessible) {
        if (newSeatNumber <= 0) {
            throw new IllegalArgumentException("Seat number must be positive.");
        }

        HallState hall = findHall(hallNumber);
        SeatSlot slot = findSeat(hall, seatNumber);

        if (newSeatNumber != seatNumber) {
            for (SeatSlot other : hall.seats) {
                if (other.seatNumber == newSeatNumber) {
                    throw new IllegalArgumentException(
                            "Seat " + newSeatNumber + " already exists in Hall " + hallNumber + "."
                    );
                }
            }
        }

        if (slot.ownerStudentId != 0) {
            if (slot.accessible != accessible) {
                throw new IllegalArgumentException(
                        "Cannot change seat type while a student is seated here. Cancel the student first."
                );
            }
            slot.seatNumber = newSeatNumber;
            Student owner = studentsById.get(slot.ownerStudentId);
            if (owner != null) {
                owner.assignSeat(new Seat(hallNumber, newSeatNumber, slot.accessible));
            }
        } else {
            removeSeatFromQueue(hallNumber, seatNumber, slot.accessible);
            slot.seatNumber = newSeatNumber;
            slot.accessible = accessible;
            assignWaiterOrEnqueue(hallNumber, slot);
        }

        appendHistory("UPDATE_SEAT|" + hallNumber + "|" + seatNumber + "|" + newSeatNumber + "|" + accessible);
        return buildSeatResponse(hallNumber, slot);
    }

    public synchronized void deleteSeat(int hallNumber, int seatNumber) {
        HallState hall = findHall(hallNumber);
        SeatSlot slot = findSeat(hall, seatNumber);
        if (slot.ownerStudentId != 0) {
            throw new IllegalArgumentException(
                    "Cannot delete Seat " + seatNumber + " in Hall " + hallNumber + " while it is occupied. Cancel the student first."
            );
        }
        removeSeatFromQueue(hallNumber, seatNumber, slot.accessible);
        hall.seats.remove(slot);
        appendHistory("DELETE_SEAT|" + hallNumber + "|" + seatNumber);
    }

    private void loadHistory() {
        if (!Files.exists(dataFile)) {
            return;
        }
        isReplaying = true;
        try {
            List<String> lines = Files.readAllLines(dataFile);
            for (String line : lines) {
                if (line.isBlank()) {
                    continue;
                }
                try {
                String[] parts = line.split("\\|");
                switch (parts[0]) {
                    case "REGISTER" -> {
                        if (parts.length == 4) {
                            registerStudent(Integer.parseInt(parts[1]), parts[2], Boolean.parseBoolean(parts[3]));
                        }
                    }
                    case "CANCEL" -> {
                        if (parts.length == 2) {
                            cancelStudent(Integer.parseInt(parts[1]));
                        }
                    }
                    case "ADD_HALL" -> {
                        if (parts.length == 3) {
                            addHall(null, Integer.parseInt(parts[1]), Integer.parseInt(parts[2]));
                        } else if (parts.length == 4) {
                            addHall(Integer.parseInt(parts[1]), Integer.parseInt(parts[2]), Integer.parseInt(parts[3]));
                        }
                    }
                    case "UPDATE_HALL" -> {
                        if (parts.length == 5) {
                            updateHall(
                                    Integer.parseInt(parts[1]),
                                    Integer.parseInt(parts[2]),
                                    Integer.parseInt(parts[3]),
                                    Integer.parseInt(parts[4])
                            );
                        }
                    }
                    case "DELETE_HALL" -> {
                        if (parts.length == 2) {
                            deleteHall(Integer.parseInt(parts[1]));
                        }
                    }
                    case "UPDATE_SEAT" -> {
                        if (parts.length == 5) {
                            updateSeat(
                                    Integer.parseInt(parts[1]),
                                    Integer.parseInt(parts[2]),
                                    Integer.parseInt(parts[3]),
                                    Boolean.parseBoolean(parts[4])
                            );
                        }
                    }
                    case "DELETE_SEAT" -> {
                        if (parts.length == 3) {
                            deleteSeat(Integer.parseInt(parts[1]), Integer.parseInt(parts[2]));
                        }
                    }
                    default -> { }
                }
                } catch (RuntimeException e) {
                    System.err.println("Skipped history line \"" + line + "\": " + e.getMessage());
                }
            }
        } catch (IOException | RuntimeException e) {
            System.err.println("Could not reload seating history: " + e.getMessage());
        } finally {
            isReplaying = false;
        }
    }

    private void appendHistory(String entry) {
        if (isReplaying) {
            return;
        }
        try {
            Files.createDirectories(dataFile.getParent());
            Files.writeString(
                    dataFile,
                    entry + System.lineSeparator(),
                    StandardOpenOption.CREATE,
                    StandardOpenOption.APPEND
            );
        } catch (IOException e) {
            throw new IllegalStateException("Failed to save seating record to disk.", e);
        }
    }

    public synchronized Student registerStudent(int id, String name, boolean needsAccessible) {
        if (id <= 0) {
            throw new IllegalArgumentException("Student ID must be a positive number.");
        }
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Student name is required.");
        }
        if (studentsById.containsKey(id)) {
            throw new DuplicateStudentException("Student ID " + id + " is already registered.");
        }

        Student student = new Student(id, name, needsAccessible);
        studentsById.put(id, student);
        registrationOrder.add(student);

        ArrayDeque<Seat> matchingQueue = matchingFreeSeatQueue(needsAccessible);
        Seat availableSeat = matchingQueue.pollFirst();
        if (availableSeat == null) {
            student.markWaiting();
            matchingWaitlist(needsAccessible).add(id);
            appendHistory("REGISTER|" + id + "|" + student.getName().replaceAll("[|\\r\\n]", " ") + "|" + needsAccessible);
            return student;
        }

        assignSeatToStudent(student, availableSeat);
        appendHistory("REGISTER|" + id + "|" + student.getName().replaceAll("[|\\r\\n]", " ") + "|" + needsAccessible);
        return student;
    }

    public synchronized Optional<Student> findStudentById(int id) {
        return Optional.ofNullable(studentsById.get(id));
    }

    public synchronized List<Student> getAllStudentsInRegistrationOrder() {
        return new ArrayList<>(registrationOrder);
    }

    public synchronized List<Student> getStudentsSortedBySurname() {
        ArrayList<Student> sorted = new ArrayList<>(registrationOrder);
        Comparator<Student> surnameComparator = Comparator.comparing(
                student -> extractSurname(student.getName()),
                String.CASE_INSENSITIVE_ORDER
        );
        MergeSort.sort(sorted, surnameComparator);
        return sorted;
    }

    public synchronized List<Student> getWaitingList(boolean accessible) {
        LinkedHashSet<Integer> waitlist = matchingWaitlist(accessible);
        ArrayList<Student> result = new ArrayList<>(waitlist.size());
        for (Integer id : waitlist) {
            Student student = studentsById.get(id);
            if (student != null) {
                result.add(student);
            }
        }
        return result;
    }

    public synchronized CancellationResult cancelStudent(int id) {
        Student student = studentsById.get(id);
        if (student == null) {
            throw new NoSuchElementException("Student ID " + id + " was not found.");
        }
        if (student.getStatus() == StudentStatus.WITHDRAWN) {
            throw new IllegalArgumentException("This student is already withdrawn.");
        }

        if (student.getStatus() == StudentStatus.WAITING) {
            boolean removed = matchingWaitlist(student.isNeedsAccessible()).remove(id);
            if (!removed) {
                throw new IllegalStateException("Waiting-list invariant failed for student " + id + ".");
            }
            student.withdraw();
            appendHistory("CANCEL|" + id);
            return new CancellationResult(student, null, null, true);
        }

        int hallNumber = student.getHallNumber();
        int seatNumber = student.getSeatNumber();
        HallState hall = findHall(hallNumber);
        SeatSlot slot = findSeat(hall, seatNumber);

        if (slot.ownerStudentId != id) {
            throw new IllegalStateException(
                    "Seat-owner check failed. The seat is not recorded as belonging to this student."
            );
        }

        Seat releasedSeat = new Seat(hallNumber, seatNumber, slot.accessible);
        slot.ownerStudentId = 0;
        student.withdraw();

        LinkedHashSet<Integer> waitlist = matchingWaitlist(releasedSeat.accessible());
        Iterator<Integer> iterator = waitlist.iterator();
        if (!iterator.hasNext()) {
            matchingFreeSeatQueue(releasedSeat.accessible()).addLast(releasedSeat);
            appendHistory("CANCEL|" + id);
            return new CancellationResult(student, null, releasedSeat, false);
        }

        int nextStudentId = iterator.next();
        iterator.remove();

        Student nextStudent = studentsById.get(nextStudentId);
        if (nextStudent == null
                || nextStudent.getStatus() != StudentStatus.WAITING
                || nextStudent.isNeedsAccessible() != releasedSeat.accessible()) {
            throw new IllegalStateException("Waiting-list data is inconsistent for student " + nextStudentId + ".");
        }

        assignSeatToStudent(nextStudent, releasedSeat);
        appendHistory("CANCEL|" + id);
        return new CancellationResult(student, nextStudent, releasedSeat, false);
    }

    private void assignSeatToStudent(Student student, Seat seat) {
        HallState hall = findHall(seat.hallNumber());
        SeatSlot slot = findSeat(hall, seat.seatNumber());

        if (slot.ownerStudentId != 0) {
            throw new IllegalStateException("Attempted to assign an occupied seat.");
        }
        if (slot.accessible != student.isNeedsAccessible()) {
            throw new IllegalStateException("Attempted to assign an incompatible seat.");
        }

        slot.ownerStudentId = student.getId();
        student.assignSeat(seat);
    }

    private LinkedHashSet<Integer> matchingWaitlist(boolean accessible) {
        return accessible ? accessibleWaitlist : ordinaryWaitlist;
    }

    private ArrayDeque<Seat> matchingFreeSeatQueue(boolean accessible) {
        return accessible ? freeAccessibleSeats : freeOrdinarySeats;
    }

    private String extractSurname(String fullName) {
        String trimmed = fullName.trim();
        int lastSpace = trimmed.lastIndexOf(' ');
        return (lastSpace >= 0 ? trimmed.substring(lastSpace + 1) : trimmed)
                .toLowerCase(Locale.ROOT);
    }

    private SeatResponse buildSeatResponse(int hallNumber, SeatSlot slot) {
        Student owner = slot.ownerStudentId == 0 ? null : studentsById.get(slot.ownerStudentId);
        return new SeatResponse(
                hallNumber,
                slot.seatNumber,
                slot.accessible,
                slot.ownerStudentId != 0,
                slot.ownerStudentId == 0 ? null : slot.ownerStudentId,
                owner == null ? null : owner.getName()
        );
    }

    private HallResponse buildHallResponse(HallState hall) {
        ArrayList<SeatResponse> seatResponses = new ArrayList<>(hall.seats.size());
        for (SeatSlot slot : hall.seats) {
            seatResponses.add(buildSeatResponse(hall.hallNumber, slot));
        }
        return new HallResponse(hall.hallNumber, List.copyOf(seatResponses));
    }

    public synchronized List<HallResponse> getSeatMap() {
        ArrayList<HallResponse> response = new ArrayList<>(halls.size());
        for (HallState hall : halls) {
            response.add(buildHallResponse(hall));
        }
        return List.copyOf(response);
    }

    public synchronized DashboardResponse getDashboard() {
        int assigned = 0;
        int waiting = 0;
        int withdrawn = 0;

        for (Student student : registrationOrder) {
            switch (student.getStatus()) {
                case ASSIGNED -> assigned++;
                case WAITING -> waiting++;
                case WITHDRAWN -> withdrawn++;
            }
        }

        int active = assigned + waiting;
        int totalSeats = 0;
        for (HallState hall : halls) {
            totalSeats += hall.seats.size();
        }

        return new DashboardResponse(
                active,
                assigned,
                waiting,
                withdrawn,
                freeOrdinarySeats.size(),
                freeAccessibleSeats.size(),
                totalSeats
        );
    }

    public synchronized List<String> validateState() {
        ArrayList<String> problems = new ArrayList<>();
        HashMap<Integer, Integer> occupiedSeatCountByStudent = new HashMap<>();

        for (HallState hall : halls) {
            for (SeatSlot slot : hall.seats) {
                int ownerId = slot.ownerStudentId;
                if (ownerId == 0) {
                    continue;
                }

                Student owner = studentsById.get(ownerId);
                if (owner == null) {
                    problems.add("Seat has unknown student ID " + ownerId + ".");
                    continue;
                }
                if (owner.getStatus() != StudentStatus.ASSIGNED
                        || owner.getHallNumber() != hall.hallNumber
                        || owner.getSeatNumber() != slot.seatNumber) {
                    problems.add("Seat ownership does not match student " + ownerId + ".");
                }
                occupiedSeatCountByStudent.put(
                        ownerId,
                        occupiedSeatCountByStudent.getOrDefault(ownerId, 0) + 1
                );
            }
        }

        for (Student student : registrationOrder) {
            int occupiedCount = occupiedSeatCountByStudent.getOrDefault(student.getId(), 0);
            if (student.getStatus() == StudentStatus.ASSIGNED && occupiedCount != 1) {
                problems.add("Assigned student " + student.getId() + " must own exactly one seat.");
            }
            if (student.getStatus() != StudentStatus.ASSIGNED && occupiedCount != 0) {
                problems.add("Non-assigned student " + student.getId() + " owns a seat.");
            }
            if (student.getStatus() == StudentStatus.WAITING) {
                LinkedHashSet<Integer> expected = matchingWaitlist(student.isNeedsAccessible());
                if (!expected.contains(student.getId())) {
                    problems.add("Waiting student " + student.getId() + " is missing from their waitlist.");
                }
            }
        }

        if (!problems.isEmpty()) {
            return List.copyOf(problems);
        }
        return List.of("OK: seat ownership and waiting-list records are consistent.");
    }

    private static class HallState {
        int hallNumber;
        final ArrayList<SeatSlot> seats = new ArrayList<>();

        HallState(int hallNumber) {
            this.hallNumber = hallNumber;
        }
    }

    private static class SeatSlot {
        int seatNumber;
        boolean accessible;
        int ownerStudentId;

        SeatSlot(int seatNumber, boolean accessible) {
            this.seatNumber = seatNumber;
            this.accessible = accessible;
            this.ownerStudentId = 0;
        }
    }

    public record CancellationResult(
            Student withdrawnStudent,
            Student reassignedStudent,
            Seat releasedSeat,
            boolean cancelledFromWaitingList
    ) {
    }
}