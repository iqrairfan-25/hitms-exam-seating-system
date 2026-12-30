package com.example.smartseating.dto;

import jakarta.validation.constraints.Positive;

public record UpdateSeatRequest(
        @Positive(message = "Seat number must be positive")
        int newSeatNumber,

        boolean accessible
) {
}