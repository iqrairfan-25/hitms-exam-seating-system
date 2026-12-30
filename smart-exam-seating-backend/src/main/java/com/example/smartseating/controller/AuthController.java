package com.example.smartseating.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final String adminUsername;
    private final String adminPassword;
    private final long idleTimeoutSeconds;
    // Maps token -> last activity epoch second (sliding idle timeout)
    private final Map<String, Long> lastActivity = new ConcurrentHashMap<>();

    public AuthController(
            @Value("${hitms.admin.username:admin}") String adminUsername,
            @Value("${hitms.admin.password:hitms2026}") String adminPassword,
            @Value("${hitms.admin.session-minutes:15}") long sessionMinutes) {
        this.adminUsername = adminUsername;
        this.adminPassword = adminPassword;
        this.idleTimeoutSeconds = Math.max(60, sessionMinutes * 60L);
    }

    public record LoginRequest(String username, String password) {}

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        String user = req.username() == null ? "" : req.username().trim();
        String pass = req.password() == null ? "" : req.password();

        if (!adminUsername.equals(user) || !adminPassword.equals(pass)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid admin username or password."));
        }

        String token = UUID.randomUUID().toString();
        lastActivity.put(token, Instant.now().getEpochSecond());

        return ResponseEntity.ok(Map.of(
                "token", token,
                "username", adminUsername,
                "role", "ADMIN",
                "idleTimeoutSeconds", idleTimeoutSeconds,
                "remainingSeconds", idleTimeoutSeconds
        ));
    }

    @PostMapping("/heartbeat")
    public ResponseEntity<?> heartbeat(
            @RequestHeader(name = "X-Admin-Token", required = false) String token) {
        if (token == null || !isValid(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Session expired due to inactivity. Please sign in again."));
        }
        lastActivity.put(token, Instant.now().getEpochSecond());
        return ResponseEntity.ok(Map.of(
                "idleTimeoutSeconds", idleTimeoutSeconds,
                "remainingSeconds", idleTimeoutSeconds
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            @RequestHeader(name = "X-Admin-Token", required = false) String token) {
        if (token != null) {
            lastActivity.remove(token);
        }
        return ResponseEntity.ok(Map.of("message", "Signed out."));
    }

    @GetMapping("/status")
    public ResponseEntity<?> status(
            @RequestHeader(name = "X-Admin-Token", required = false) String token) {
        if (token == null || !isValid(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("authenticated", false));
        }
        long now = Instant.now().getEpochSecond();
        long elapsed = now - lastActivity.get(token);
        long remaining = Math.max(0, idleTimeoutSeconds - elapsed);
        lastActivity.put(token, now);
        return ResponseEntity.ok(Map.of(
                "authenticated", true,
                "username", adminUsername,
                "role", "ADMIN",
                "idleTimeoutSeconds", idleTimeoutSeconds,
                "remainingSeconds", remaining
        ));
    }

    private boolean isValid(String token) {
        Long last = lastActivity.get(token);
        if (last == null) return false;
        if (Instant.now().getEpochSecond() - last >= idleTimeoutSeconds) {
            lastActivity.remove(token);
            return false;
        }
        return true;
    }
}
