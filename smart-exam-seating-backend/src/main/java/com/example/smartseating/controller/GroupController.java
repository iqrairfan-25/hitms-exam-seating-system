package com.example.smartseating.controller;

import com.example.smartseating.service.SeatingManager;
import com.example.smartseating.service.SessionRegistry;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

/** Optional course and section for each student, stored per exam session. */
@RestController
@RequestMapping("/api/groups")
public class GroupController {

    public record Group(String course, String section) {}

    private final SeatingManager seatingManager;
    private final SessionRegistry registry;

    public GroupController(SeatingManager seatingManager, SessionRegistry registry) {
        this.seatingManager = seatingManager;
        this.registry = registry;
    }

    @GetMapping
    public synchronized Map<Integer, Group> list(
            @RequestHeader(name = "X-Session-Id", defaultValue = "default") String session) throws IOException {
        registry.managerFor(session); // rejects unknown sessions
        Map<Integer, Group> groups = new HashMap<>();
        Path file = file(session);
        if (Files.exists(file)) {
            for (String line : Files.readAllLines(file)) {
                String[] p = line.split("\\|", -1);
                if (p.length == 3) groups.put(Integer.parseInt(p[0]), new Group(p[1], p[2]));
            }
        }
        return groups;
    }

    @PutMapping("/{studentId}")
    public synchronized Group save(
            @PathVariable("studentId") int studentId,
            @RequestHeader(name = "X-Session-Id", defaultValue = "default") String session,
            @RequestBody Group group) throws IOException {
        if (seatingManager.findStudentById(studentId).isEmpty()) {
            throw new NoSuchElementException("Student ID " + studentId + " was not found.");
        }
        Map<Integer, Group> groups = list(session);
        Group saved = new Group(clean(group.course()), clean(group.section()));
        groups.put(studentId, saved);
        Files.createDirectories(Path.of("data"));
        Files.write(file(session), groups.entrySet().stream()
                .map(e -> e.getKey() + "|" + e.getValue().course() + "|" + e.getValue().section())
                .toList());
        return saved;
    }

    private static Path file(String session) {
        return Path.of("data", "groups-" + session + ".txt");
    }

    private static String clean(String value) {
        return value == null ? "" : value.replaceAll("[|\\r\\n]", " ").trim();
    }
}
