package com.example.smartseating.dto;

public record DashboardResponse(
        int activeStudents,
        int assignedStudents,
        int waitingStudents,
        int withdrawnStudents,
        int availableOrdinarySeats,
        int availableAccessibleSeats,
        int totalPhysicalSeats
) {
}
