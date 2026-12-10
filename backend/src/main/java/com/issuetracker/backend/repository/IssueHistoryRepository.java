package com.issuetracker.backend.repository;

import com.issuetracker.backend.entity.IssueHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IssueHistoryRepository extends JpaRepository<IssueHistory, Long> {
    List<IssueHistory> findByIssueIdOrderByChangedAtDesc(Long issueId);
}