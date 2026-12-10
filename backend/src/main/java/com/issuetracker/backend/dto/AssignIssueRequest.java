package com.issuetracker.backend.dto;

import jakarta.validation.constraints.NotNull;

public class AssignIssueRequest {

    @NotNull(message = "Developer ID is required")
    private Long developerId;

    public Long getDeveloperId() { return developerId; }
    public void setDeveloperId(Long developerId) { this.developerId = developerId; }
}