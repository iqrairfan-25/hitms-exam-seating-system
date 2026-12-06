package com.example.smartseating.dto;

import com.example.smartseating.model.Student;
import com.example.smartseating.model.StudentStatus;

public record StudentResponse(
        int id,
        String name,
        boolean needsAccessible,
        StudentStatus status,
        Integer hallNumber,
        Integer seatNumber
) {
    public static StudentResponse from(Student student) {
        return new StudentResponse(
                student.getId(),
                student.getName(),
                student.isNeedsAccessible(),
                student.getStatus(),
                student.getHallNumber(),
                student.getSeatNumber()
        );
    }
}
