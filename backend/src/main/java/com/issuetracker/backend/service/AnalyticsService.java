package com.issuetracker.backend.service;

import com.issuetracker.backend.dto.AnalyticsDto;
import com.issuetracker.backend.dto.DeveloperWorkloadDto;
import com.issuetracker.backend.entity.*;
import com.issuetracker.backend.repository.IssueRepository;
import com.issuetracker.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Duration;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class AnalyticsService {

    private final IssueRepository issueRepository;
    private final UserRepository userRepository;
    private final UserService userService;

    public AnalyticsService(IssueRepository issueRepository, UserRepository userRepository, UserService userService) {
        this.issueRepository = issueRepository;
        this.userRepository = userRepository;
        this.userService = userService;
    }

    public AnalyticsDto getDashboardAnalytics(String userEmail) {
        User current = userService.getByEmail(userEmail);
        List<Issue> issues;

        if (current.getRole() == Role.ADMIN) {
            issues = issueRepository.findAll();
        } else if (current.getRole() == Role.DEVELOPER) {
            issues = issueRepository.findByAssignedToIdOrderByCreatedAtDesc(current.getId());
        } else {
            issues = issueRepository.findByCreatedByIdOrderByCreatedAtDesc(current.getId());
        }

        AnalyticsDto dto = new AnalyticsDto();
        dto.setTotalIssues(issues.size());

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (IssueStatus s : IssueStatus.values()) byStatus.put(s.name(), 0L);

        Map<String, Long> byPriority = new LinkedHashMap<>();
        for (Priority p : Priority.values()) byPriority.put(p.name(), 0L);

        Map<String, Long> byCategory = new LinkedHashMap<>();
        Map<String, Long> byDepartment = new LinkedHashMap<>();

        long resolvedMinutes = 0;
        long resolvedCountForAvg = 0;

        for (Issue i : issues) {
            byStatus.merge(i.getStatus().name(), 1L, Long::sum);
            byPriority.merge(i.getPriority().name(), 1L, Long::sum);
            byCategory.merge(i.getCategory().getName(), 1L, Long::sum);
            String deptName = i.getDepartment() != null ? i.getDepartment().getName() : "Unassigned";
            byDepartment.merge(deptName, 1L, Long::sum);

            if (i.getResolvedAt() != null && i.getCreatedAt() != null) {
                resolvedMinutes += Math.max(0, Duration.between(i.getCreatedAt(), i.getResolvedAt()).toMinutes());
                resolvedCountForAvg++;
            }
        }

        dto.setOpenCount(byStatus.getOrDefault(IssueStatus.OPEN.name(), 0L));
        dto.setAssignedCount(byStatus.getOrDefault(IssueStatus.ASSIGNED.name(), 0L));
        dto.setInProgressCount(byStatus.getOrDefault(IssueStatus.IN_PROGRESS.name(), 0L));
        dto.setResolvedCount(byStatus.getOrDefault(IssueStatus.RESOLVED.name(), 0L));
        dto.setClosedCount(byStatus.getOrDefault(IssueStatus.CLOSED.name(), 0L));
        dto.setReopenedCount(byStatus.getOrDefault(IssueStatus.REOPENED.name(), 0L));

        double avgHours = resolvedCountForAvg == 0 ? 0.0 : (resolvedMinutes / 60.0) / resolvedCountForAvg;
        dto.setAvgResolutionHours(Math.round(avgHours * 10.0) / 10.0);
        dto.setByStatus(byStatus);
        dto.setByPriority(byPriority);
        dto.setByCategory(byCategory);
        dto.setByDepartment(byDepartment);

        if (current.getRole() == Role.ADMIN) {
            List<DeveloperWorkloadDto> workload = new ArrayList<>();
            for (User dev : userRepository.findByRoleAndActiveTrue(Role.DEVELOPER)) {
                List<Issue> devIssues = issueRepository.findByAssignedToIdOrderByCreatedAtDesc(dev.getId());
                long active = devIssues.stream().filter(i ->
                        i.getStatus() == IssueStatus.ASSIGNED ||
                        i.getStatus() == IssueStatus.IN_PROGRESS ||
                        i.getStatus() == IssueStatus.REOPENED).count();
                long resolved = devIssues.stream().filter(i ->
                        i.getStatus() == IssueStatus.RESOLVED ||
                        i.getStatus() == IssueStatus.CLOSED).count();
                workload.add(new DeveloperWorkloadDto(
                        dev.getId(), dev.getFullName(), dev.getEmail(), active, resolved, devIssues.size()));
            }
            dto.setDeveloperWorkload(workload);
        } else {
            dto.setDeveloperWorkload(List.of());
        }
        return dto;
    }
}