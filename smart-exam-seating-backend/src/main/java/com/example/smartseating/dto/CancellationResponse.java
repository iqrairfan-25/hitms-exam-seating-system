package com.example.smartseating.dto;

public record CancellationResponse(
        String message,
        StudentResponse withdrawnStudent,
        StudentResponse reassignedStudent,
        Integer releasedHallNumber,
        Integer releasedSeatNumber,
        boolean cancelledFromWaitingList
) {
}
