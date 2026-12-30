package com.example.smartseating.service;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.annotation.RequestScope;

/** Gives each request the SeatingManager of its session, so existing controllers stay unchanged. */
@Configuration
public class SessionConfig {

    @Bean
    @RequestScope
    public SeatingManager seatingManager(SessionRegistry registry, HttpServletRequest request) {
        return registry.managerFor(request.getHeader("X-Session-Id"));
    }
}
