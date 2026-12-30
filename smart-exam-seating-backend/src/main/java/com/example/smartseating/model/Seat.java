package com.example.smartseating.model;

/**
 * A physical seat. Hall and seat numbers are one-based for easier display.
 */
public record Seat(int hallNumber, int seatNumber, boolean accessible) {
}
