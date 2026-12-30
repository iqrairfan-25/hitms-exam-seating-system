package com.example.smartseating.service;

import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.*;

@Component
public class SessionRegistry {

    public record ExamSession(String id, String course, String date, String timeSlot) {}

    private static final Path INDEX = Path.of("data", "sessions.txt");
    private final Map<String, ExamSession> sessions = new LinkedHashMap<>();
    private final Map<String, SeatingManager> managers = new HashMap<>();

    public SessionRegistry() throws IOException {
        sessions.put("default", new ExamSession("default", "General session", "", ""));
        if (Files.exists(INDEX)) {
            for (String line : Files.readAllLines(INDEX)) {
                String[] p = line.split("\\|", -1);
                if (p.length == 4) sessions.put(p[0], new ExamSession(p[0], p[1], p[2], p[3]));
            }
        }
    }

    public Path historyFile(String id) {
        return Path.of("data", id.equals("default") ? "seating-history.log" : "seating-" + id + ".log");
    }

    public synchronized SeatingManager managerFor(String id) {
        String key = id == null || id.isBlank() ? "default" : id;
        if (!sessions.containsKey(key)) throw new NoSuchElementException("Session was not found.");
        return managers.computeIfAbsent(key, k -> new SeatingManager(historyFile(k)));
    }

    /** Drops the in-memory state so the next request rebuilds it from the history file. */
    public synchronized void reload(String id) {
        managers.remove(id);
    }

    public synchronized List<ExamSession> list() {
        return List.copyOf(sessions.values());
    }

    public synchronized ExamSession save(String id, ExamSession input) {
        if (id != null && (id.equals("default") || !sessions.containsKey(id))) {
            throw new IllegalArgumentException("This session cannot be edited.");
        }
        String key = id != null ? id : "s" + System.currentTimeMillis();
        ExamSession session = new ExamSession(key, clean(input.course()),
                LocalDate.parse(clean(input.date())).toString(), clean(input.timeSlot()));
        sessions.put(key, session);
        persist();
        return session;
    }

    public synchronized void delete(String id) {
        if (id.equals("default") || sessions.remove(id) == null) {
            throw new IllegalArgumentException("This session cannot be deleted.");
        }
        managers.remove(id);
        persist();
    }

    private static String clean(String value) {
        if (value == null || value.isBlank()) throw new IllegalArgumentException("All session fields are required.");
        return value.replaceAll("[|\\r\\n]", " ").trim();
    }

    private void persist() {
        List<String> lines = sessions.values().stream()
                .filter(s -> !s.id().equals("default"))
                .map(s -> String.join("|", s.id(), s.course(), s.date(), s.timeSlot()))
                .toList();
        try {
            Files.createDirectories(INDEX.getParent());
            Files.write(INDEX, lines);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
