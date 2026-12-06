package com.example.smartseating.controller;

import com.example.smartseating.service.SeatingManager;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/system")
public class SystemController {

    private final SeatingManager seatingManager;

    public SystemController(SeatingManager seatingManager) {
        this.seatingManager = seatingManager;
    }

    @GetMapping("/validate")
    public List<String> validateState() {
        return seatingManager.validateState();
    }
}
