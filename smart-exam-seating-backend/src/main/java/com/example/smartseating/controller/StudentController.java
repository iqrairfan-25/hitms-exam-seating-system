package com.example.smartseating.controller;

import com.example.smartseating.dto.CancellationResponse;
import com.example.smartseating.dto.RegistrationResponse;
import com.example.smartseating.dto.StudentRegistrationRequest;
import com.example.smartseating.dto.StudentResponse;
import com.example.smartseating.model.Student;
import com.example.smartseating.model.StudentStatus;
import com.example.smartseating.service.SeatingManager;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final SeatingManager seatingManager;

    public StudentController(SeatingManager seatingManager) {
        this.seatingManager = seatingManager;
    }

    @PostMapping
    public ResponseEntity<RegistrationResponse> registerStudent(
            @Valid @RequestBody StudentRegistrationRequest request) {

        Student student = seatingManager.registerStudent(
                request.id(), request.name(), request.needsAccessible()
        );

        String message = student.getStatus() == StudentStatus.ASSIGNED
                ? "Student registered and a compatible seat was assigned."
                : "Student registered and added to the compatible waiting list.";

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new RegistrationResponse(message, StudentResponse.from(student)));
    }

    @GetMapping("/{id}")
    public StudentResponse searchStudent(@PathVariable int id) {
        Student student = seatingManager.findStudentById(id)
                .orElseThrow(() -> new NoSuchElementException("Student ID " + id + " was not found."));
        return StudentResponse.from(student);
    }

    @GetMapping
    public List<StudentResponse> getAllStudents() {
        return seatingManager.getAllStudentsInRegistrationOrder()
                .stream().map(StudentResponse::from).toList();
    }

    @GetMapping("/sorted-by-surname")
    public List<StudentResponse> getStudentsSortedBySurname() {
        return seatingManager.getStudentsSortedBySurname()
                .stream().map(StudentResponse::from).toList();
    }

    @GetMapping("/waiting")
    public List<StudentResponse> getWaitingList(
            @RequestParam(defaultValue = "false") boolean accessible) {
        return seatingManager.getWaitingList(accessible)
                .stream().map(StudentResponse::from).toList();
    }

    @DeleteMapping("/{id}")
    public CancellationResponse cancelStudent(@PathVariable int id) {
        SeatingManager.CancellationResult result = seatingManager.cancelStudent(id);

        String message;
        if (result.cancelledFromWaitingList()) {
            message = "Waiting student cancelled and removed from the waiting list.";
        } else if (result.reassignedStudent() != null) {
            message = "Registration cancelled. The released seat was assigned to the first compatible waiting student.";
        } else {
            message = "Registration cancelled. The released seat is now available.";
        }

        return new CancellationResponse(
                message,
                StudentResponse.from(result.withdrawnStudent()),
                result.reassignedStudent() == null ? null : StudentResponse.from(result.reassignedStudent()),
                result.releasedSeat() == null ? null : result.releasedSeat().hallNumber(),
                result.releasedSeat() == null ? null : result.releasedSeat().seatNumber(),
                result.cancelledFromWaitingList()
        );
    }
}
