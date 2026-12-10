package com.issuetracker.backend.dto;

public class DeveloperWorkloadDto {
    private Long developerId;
    private String developerName;
    private String email;
    private long activeCount;
    private long resolvedCount;
    private long totalAssigned;

    public DeveloperWorkloadDto(Long developerId, String developerName, String email,
                                long activeCount, long resolvedCount, long totalAssigned) {
        this.developerId = developerId;
        this.developerName = developerName;
        this.email = email;
        this.activeCount = activeCount;
        this.resolvedCount = resolvedCount;
        this.totalAssigned = totalAssigned;
    }

    public Long getDeveloperId() { return developerId; }
    public String getDeveloperName() { return developerName; }
    public String getEmail() { return email; }
    public long getActiveCount() { return activeCount; }
    public long getResolvedCount() { return resolvedCount; }
    public long getTotalAssigned() { return totalAssigned; }
}