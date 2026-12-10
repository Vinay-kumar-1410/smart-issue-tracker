package com.issuetracker.backend.dto;

import com.issuetracker.backend.entity.Role;
import java.time.LocalDateTime;

public class UserDto {
    private Long id;
    private String fullName;
    private String email;
    private Role role;
    private Long departmentId;
    private String departmentName;
    private boolean active;
    private long activeAssignedIssues;
    private LocalDateTime createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public long getActiveAssignedIssues() { return activeAssignedIssues; }
    public void setActiveAssignedIssues(long activeAssignedIssues) { this.activeAssignedIssues = activeAssignedIssues; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}