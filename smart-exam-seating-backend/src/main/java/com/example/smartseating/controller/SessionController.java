package com.example.smartseating.controller;

import com.example.smartseating.service.SessionRegistry;
import com.example.smartseating.service.SessionRegistry.ExamSession;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SessionRegistry registry;

    public SessionController(SessionRegistry registry) {
        this.registry = registry;
    }

    @GetMapping
    public List<ExamSession> list() {
        return registry.list();
    }

    @PostMapping
    public ExamSession create(@RequestBody ExamSession session) {
        return registry.save(null, session);
    }

    @PutMapping("/{id}")
    public ExamSession update(@PathVariable("id") String id, @RequestBody ExamSession session) {
        return registry.save(id, session);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable("id") String id) {
        registry.delete(id);
    }
}
