package com.issuetracker.backend.repository;

import com.issuetracker.backend.entity.Issue;
import com.issuetracker.backend.entity.IssueStatus;
import com.issuetracker.backend.entity.Priority;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.List;

public interface IssueRepository extends JpaRepository<Issue, Long>, JpaSpecificationExecutor<Issue> {
    List<Issue> findByCreatedByIdOrderByCreatedAtDesc(Long userId);
    List<Issue> findByAssignedToIdOrderByCreatedAtDesc(Long developerId);
    long countByStatus(IssueStatus status);
    long countByPriority(Priority priority);
    long countByAssignedToIdAndStatusIn(Long developerId, List<IssueStatus> statuses);
}