package com.example.smartseating.dto;

public record SeatResponse(
        int hallNumber,
        int seatNumber,
        boolean accessible,
        boolean occupied,
        Integer studentId,
        String studentName
) {
}
