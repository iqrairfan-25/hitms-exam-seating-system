package com.example.smartseating.controller;

import com.example.smartseating.service.SessionRegistry;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.*;

@RestController
@RequestMapping("/api/activity")
public class ActivityController {

    private final SessionRegistry registry;

    public ActivityController(SessionRegistry registry) {
        this.registry = registry;
    }

    @GetMapping
    public synchronized List<String> recent(
            @RequestHeader(name = "X-Session-Id", defaultValue = "default") String session) throws IOException {
        List<String> lines = history(session);
        Collections.reverse(lines);
        return lines.stream().limit(30).toList();
    }

    @PostMapping("/undo")
    public synchronized void undo(
            @RequestHeader(name = "X-Session-Id", defaultValue = "default") String session) throws IOException {
        List<String> lines = history(session);
        if (lines.isEmpty()) throw new IllegalArgumentException("There is nothing to undo.");
        String last = lines.remove(lines.size() - 1);
        Files.write(registry.historyFile(session), lines);

        // A removed registration must not leave its course and section behind.
        Path groups = Path.of("data", "groups-" + session + ".txt");
        if (last.startsWith("REGISTER|") && Files.exists(groups)) {
            String prefix = last.split("\\|")[1] + "|";
            Files.write(groups, Files.readAllLines(groups).stream().filter(l -> !l.startsWith(prefix)).toList());
        }
        registry.reload(session);
    }

    @PostMapping("/reset")
    public synchronized void reset(
            @RequestHeader(name = "X-Session-Id", defaultValue = "default") String session) throws IOException {
        registry.managerFor(session);
        Path file = registry.historyFile(session);
        if (Files.exists(file)) {
            Path backup = file.resolveSibling(file.getFileName() + "." + System.currentTimeMillis() + ".bak");
            Files.move(file, backup, StandardCopyOption.REPLACE_EXISTING);
        }
        Files.deleteIfExists(Path.of("data", "groups-" + session + ".txt"));
        registry.reload(session);
    }

    private List<String> history(String session) throws IOException {
        registry.managerFor(session); // rejects unknown sessions
        Path file = registry.historyFile(session);
        if (!Files.exists(file)) return new ArrayList<>();
        return new ArrayList<>(Files.readAllLines(file).stream().filter(l -> !l.isBlank()).toList());
    }
}
