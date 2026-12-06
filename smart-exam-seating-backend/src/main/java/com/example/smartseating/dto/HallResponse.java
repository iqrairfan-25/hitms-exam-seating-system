package com.example.smartseating.dto;

import java.util.List;

public record HallResponse(int hallNumber, List<SeatResponse> seats) {
}
