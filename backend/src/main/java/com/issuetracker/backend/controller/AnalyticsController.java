package com.issuetracker.backend.controller;

import com.issuetracker.backend.dto.AnalyticsDto;
import com.issuetracker.backend.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AnalyticsDto> dashboard(Authentication auth) {
        return ResponseEntity.ok(analyticsService.getDashboardAnalytics(auth.getName()));
    }
}