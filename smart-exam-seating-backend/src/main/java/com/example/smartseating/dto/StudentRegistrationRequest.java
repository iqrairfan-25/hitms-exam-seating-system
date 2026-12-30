package com.example.smartseating.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public record StudentRegistrationRequest(
        @Positive(message = "Student ID must be a positive number")
        int id,

        @NotBlank(message = "Student name is required")
        String name,

        boolean needsAccessible
) {
}
