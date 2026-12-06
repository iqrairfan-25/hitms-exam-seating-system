package com.example.smartseating.controller;

import com.example.smartseating.dto.DashboardResponse;
import com.example.smartseating.service.SeatingManager;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final SeatingManager seatingManager;

    public DashboardController(SeatingManager seatingManager) {
        this.seatingManager = seatingManager;
    }

    @GetMapping
    public DashboardResponse getDashboard() {
        return seatingManager.getDashboard();
    }
}
