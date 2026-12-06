package com.example.smartseating.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;

public record UpdateHallRequest(
        @Positive(message = "Hall number must be positive")
        int newHallNumber,

        @Min(value = 0, message = "Ordinary seats cannot be negative")
        int ordinarySeats,

        @Min(value = 0, message = "Accessible seats cannot be negative")
        int accessibleSeats
) {
}