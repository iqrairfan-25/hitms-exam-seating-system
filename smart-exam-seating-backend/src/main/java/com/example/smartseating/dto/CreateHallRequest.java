package com.example.smartseating.dto;

import jakarta.validation.constraints.Min;

public record CreateHallRequest(
        Integer hallNumber,

        @Min(value = 0, message = "Ordinary seats cannot be negative")
        int ordinarySeats,

        @Min(value = 0, message = "Accessible seats cannot be negative")
        int accessibleSeats
) {
}