package com.issuetracker.backend.controller;

import com.issuetracker.backend.dto.*;
import com.issuetracker.backend.entity.IssueStatus;
import com.issuetracker.backend.entity.Priority;
import com.issuetracker.backend.service.IssueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/issues")
public class IssueController {

    private final IssueService issueService;

    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'ADMIN')")
    public ResponseEntity<IssueDto> create(@Valid @RequestBody CreateIssueRequest request, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(issueService.createIssue(request, auth.getName()));
    }

    @GetMapping
    public ResponseEntity<List<IssueDto>> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) IssueStatus status,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long departmentId,
            Authentication auth) {
        return ResponseEntity.ok(issueService.getIssues(auth.getName(), keyword, status, priority, categoryId, departmentId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<IssueDto> getOne(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(issueService.getIssueById(id, auth.getName()));
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<IssueDto> assign(@PathVariable Long id, @Valid @RequestBody AssignIssueRequest req, Authentication auth) {
        return ResponseEntity.ok(issueService.assignIssue(id, req.getDeveloperId(), auth.getName()));
    }

    @PatchMapping("/{id}/accept")
    @PreAuthorize("hasRole('DEVELOPER')")
    public ResponseEntity<IssueDto> accept(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(issueService.acceptAssignment(id, auth.getName()));
    }

    @PatchMapping("/{id}/reject")
    @PreAuthorize("hasRole('DEVELOPER')")
    public ResponseEntity<IssueDto> reject(@PathVariable Long id,
                                           @RequestBody(required = false) Map<String, String> body,
                                           Authentication auth) {
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(issueService.rejectAssignment(id, reason, auth.getName()));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<IssueDto> updateStatus(@PathVariable Long id,
                                                 @Valid @RequestBody UpdateStatusRequest req,
                                                 Authentication auth) {
        return ResponseEntity.ok(issueService.updateStatus(id, req, auth.getName()));
    }

    @PatchMapping("/{id}/priority")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<IssueDto> updatePriority(@PathVariable Long id,
                                                   @RequestBody Map<String, String> body,
                                                   Authentication auth) {
        Priority priority = Priority.valueOf(body.get("priority").toUpperCase());
        return ResponseEntity.ok(issueService.updatePriority(id, priority, auth.getName()));
    }

    @PatchMapping("/{id}/reopen")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'ADMIN')")
    public ResponseEntity<IssueDto> reopen(@PathVariable Long id,
                                           @RequestBody(required = false) Map<String, String> body,
                                           Authentication auth) {
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(issueService.reopenIssue(id, reason, auth.getName()));
    }

    @GetMapping("/{id}/comments")
    public ResponseEntity<List<CommentDto>> getComments(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(issueService.getComments(id, auth.getName()));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<CommentDto> addComment(@PathVariable Long id,
                                                 @Valid @RequestBody CommentRequest req,
                                                 Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(issueService.addComment(id, req, auth.getName()));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<List<IssueHistoryDto>> getHistory(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(issueService.getHistory(id, auth.getName()));
    }
}