package com.example.smartseating.controller;

import com.example.smartseating.dto.CreateHallRequest;
import com.example.smartseating.dto.HallResponse;
import com.example.smartseating.dto.SeatResponse;
import com.example.smartseating.dto.UpdateHallRequest;
import com.example.smartseating.dto.UpdateSeatRequest;
import com.example.smartseating.service.SeatingManager;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/seats")
public class SeatController {

    private final SeatingManager seatingManager;

    public SeatController(SeatingManager seatingManager) {
        this.seatingManager = seatingManager;
    }

    @GetMapping
    public List<HallResponse> getSeatMap() {
        return seatingManager.getSeatMap();
    }

    @PostMapping("/halls")
    public ResponseEntity<HallResponse> addHall(@Valid @RequestBody CreateHallRequest request) {
        HallResponse created = seatingManager.addHall(
                request.hallNumber(),
                request.ordinarySeats(),
                request.accessibleSeats()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/halls/{hallNumber}")
    public HallResponse updateHall(
            @PathVariable int hallNumber,
            @Valid @RequestBody UpdateHallRequest request) {
        return seatingManager.updateHall(
                hallNumber,
                request.newHallNumber(),
                request.ordinarySeats(),
                request.accessibleSeats()
        );
    }

    @DeleteMapping("/halls/{hallNumber}")
    public ResponseEntity<Void> deleteHall(@PathVariable int hallNumber) {
        seatingManager.deleteHall(hallNumber);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/halls/{hallNumber}/seats/{seatNumber}")
    public SeatResponse updateSeat(
            @PathVariable int hallNumber,
            @PathVariable int seatNumber,
            @Valid @RequestBody UpdateSeatRequest request) {
        return seatingManager.updateSeat(
                hallNumber,
                seatNumber,
                request.newSeatNumber(),
                request.accessible()
        );
    }

    @DeleteMapping("/halls/{hallNumber}/seats/{seatNumber}")
    public ResponseEntity<Void> deleteSeat(
            @PathVariable int hallNumber,
            @PathVariable int seatNumber) {
        seatingManager.deleteSeat(hallNumber, seatNumber);
        return ResponseEntity.noContent().build();
    }
}