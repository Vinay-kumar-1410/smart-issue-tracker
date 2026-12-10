package com.issuetracker.backend.service;

import com.issuetracker.backend.dto.*;
import com.issuetracker.backend.entity.*;
import com.issuetracker.backend.exception.BadRequestException;
import com.issuetracker.backend.exception.ResourceNotFoundException;
import com.issuetracker.backend.repository.*;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class IssueService {

    private final IssueRepository issueRepository;
    private final CategoryRepository categoryRepository;
    private final DepartmentRepository departmentRepository;
    private final CommentRepository commentRepository;
    private final IssueHistoryRepository historyRepository;
    private final UserService userService;
    private final NotificationService notificationService;

    public IssueService(IssueRepository issueRepository,
                        CategoryRepository categoryRepository,
                        DepartmentRepository departmentRepository,
                        CommentRepository commentRepository,
                        IssueHistoryRepository historyRepository,
                        UserService userService,
                        NotificationService notificationService) {
        this.issueRepository = issueRepository;
        this.categoryRepository = categoryRepository;
        this.departmentRepository = departmentRepository;
        this.commentRepository = commentRepository;
        this.historyRepository = historyRepository;
        this.userService = userService;
        this.notificationService = notificationService;
    }

    public IssueDto createIssue(CreateIssueRequest req, String userEmail) {
        User reporter = userService.getByEmail(userEmail);
        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Department dept = null;
        if (req.getDepartmentId() != null) {
            dept = departmentRepository.findById(req.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        } else {
            dept = reporter.getDepartment();
        }

        Issue issue = new Issue();
        issue.setTitle(req.getTitle().trim());
        issue.setDescription(req.getDescription().trim());
        issue.setPriority(req.getPriority());
        issue.setStatus(IssueStatus.OPEN);
        issue.setCreatedBy(reporter);
        issue.setCategory(category);
        issue.setDepartment(dept);

        Issue saved = issueRepository.save(issue);
        logHistory(saved, reporter, "STATUS", null, IssueStatus.OPEN.name());
        notificationService.notifyAdmins(saved, "New " + saved.getPriority() + " issue #" + saved.getId() + ": " + saved.getTitle());
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<IssueDto> getIssues(String userEmail, String keyword, IssueStatus status,
                                    Priority priority, Long categoryId, Long departmentId) {
        User current = userService.getByEmail(userEmail);

        Specification<Issue> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (current.getRole() == Role.EMPLOYEE) {
                predicates.add(cb.equal(root.get("createdBy").get("id"), current.getId()));
            } else if (current.getRole() == Role.DEVELOPER) {
                predicates.add(cb.equal(root.get("assignedTo").get("id"), current.getId()));
            }

            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern)
                ));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (priority != null) {
                predicates.add(cb.equal(root.get("priority"), priority));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (departmentId != null) {
                predicates.add(cb.equal(root.get("department").get("id"), departmentId));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return issueRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public IssueDto getIssueById(Long id, String userEmail) {
        Issue issue = findIssueAndVerifyAccess(id, userService.getByEmail(userEmail));
        return toDto(issue);
    }

    public IssueDto assignIssue(Long id, Long developerId, String adminEmail) {
        User admin = userService.getByEmail(adminEmail);
        Issue issue = getRawIssue(id);
        User developer = userService.getById(developerId);

        if (developer.getRole() != Role.DEVELOPER || !developer.isActive()) {
            throw new BadRequestException("Selected user must be an active DEVELOPER.");
        }

        String oldAssignee = issue.getAssignedTo() != null ? issue.getAssignedTo().getFullName() : "Unassigned";
        String oldStatus = issue.getStatus().name();

        issue.setAssignedTo(developer);
        if (issue.getStatus() == IssueStatus.OPEN || issue.getStatus() == IssueStatus.REOPENED) {
            issue.setStatus(IssueStatus.ASSIGNED);
        }

        Issue saved = issueRepository.save(issue);
        logHistory(saved, admin, "ASSIGNED_TO", oldAssignee, developer.getFullName());
        if (!oldStatus.equals(saved.getStatus().name())) {
            logHistory(saved, admin, "STATUS", oldStatus, saved.getStatus().name());
        }

        notificationService.notify(developer, saved, "Issue #" + saved.getId() + " has been assigned to you.");
        notificationService.notify(saved.getCreatedBy(), saved, "Your issue #" + saved.getId() + " was assigned to " + developer.getFullName());
        return toDto(saved);
    }

    public IssueDto acceptAssignment(Long id, String devEmail) {
        User dev = userService.getByEmail(devEmail);
        Issue issue = getRawIssue(id);
        verifyDeveloperAssigned(issue, dev);

        if (issue.getStatus() != IssueStatus.ASSIGNED && issue.getStatus() != IssueStatus.REOPENED) {
            throw new BadRequestException("Only ASSIGNED or REOPENED issues can be accepted.");
        }

        String oldStatus = issue.getStatus().name();
        issue.setStatus(IssueStatus.IN_PROGRESS);
        Issue saved = issueRepository.save(issue);
        logHistory(saved, dev, "STATUS", oldStatus, IssueStatus.IN_PROGRESS.name());
        notificationService.notify(saved.getCreatedBy(), saved, dev.getFullName() + " started working on issue #" + saved.getId());
        return toDto(saved);
    }

    public IssueDto rejectAssignment(Long id, String reason, String devEmail) {
        User dev = userService.getByEmail(devEmail);
        Issue issue = getRawIssue(id);
        verifyDeveloperAssigned(issue, dev);

        if (issue.getStatus() != IssueStatus.ASSIGNED && issue.getStatus() != IssueStatus.REOPENED) {
            throw new BadRequestException("You can only reject an ASSIGNED or REOPENED issue before resolving it.");
        }

        String oldStatus = issue.getStatus().name();
        issue.setAssignedTo(null);
        issue.setStatus(IssueStatus.OPEN);
        Issue saved = issueRepository.save(issue);

        logHistory(saved, dev, "ASSIGNED_TO", dev.getFullName(), "Unassigned (Rejected)");
        logHistory(saved, dev, "STATUS", oldStatus, IssueStatus.OPEN.name());
        String msg = "Developer " + dev.getFullName() + " rejected issue #" + saved.getId()
                + (reason != null && !reason.isBlank() ? ": " + reason : "");
        notificationService.notifyAdmins(saved, msg);
        return toDto(saved);
    }

    public IssueDto updateStatus(Long id, UpdateStatusRequest req, String userEmail) {
        User actor = userService.getByEmail(userEmail);
        Issue issue = findIssueAndVerifyAccess(id, actor);
        IssueStatus next = req.getStatus();

        if (actor.getRole() == Role.EMPLOYEE) {
            if (next != IssueStatus.CLOSED && next != IssueStatus.REOPENED) {
                throw new AccessDeniedException("Employees can only CLOSE or REOPEN their issues.");
            }
        } else if (actor.getRole() == Role.DEVELOPER) {
            verifyDeveloperAssigned(issue, actor);
            if (next != IssueStatus.IN_PROGRESS && next != IssueStatus.RESOLVED) {
                throw new AccessDeniedException("Developers can only set status to IN_PROGRESS or RESOLVED.");
            }
        }

        if (next == IssueStatus.RESOLVED) {
            if (req.getResolutionNotes() == null || req.getResolutionNotes().isBlank()) {
                throw new BadRequestException("Resolution notes are required when marking an issue RESOLVED.");
            }
            issue.setResolutionNotes(req.getResolutionNotes().trim());
            issue.setResolvedAt(LocalDateTime.now());
        } else if (next == IssueStatus.REOPENED) {
            issue.setResolvedAt(null);
        }

        String oldStatus = issue.getStatus().name();
        issue.setStatus(next);
        Issue saved = issueRepository.save(issue);
        logHistory(saved, actor, "STATUS", oldStatus, next.name());

        if (!saved.getCreatedBy().getId().equals(actor.getId())) {
            notificationService.notify(saved.getCreatedBy(), saved, "Issue #" + saved.getId() + " status changed to " + next);
        }
        if (saved.getAssignedTo() != null && !saved.getAssignedTo().getId().equals(actor.getId())) {
            notificationService.notify(saved.getAssignedTo(), saved, "Issue #" + saved.getId() + " status changed to " + next);
        }
        if (next == IssueStatus.REOPENED) {
            notificationService.notifyAdmins(saved, "Issue #" + saved.getId() + " was REOPENED by " + actor.getFullName());
        }
        return toDto(saved);
    }

    public IssueDto updatePriority(Long id, Priority priority, String adminEmail) {
        User admin = userService.getByEmail(adminEmail);
        Issue issue = getRawIssue(id);
        String old = issue.getPriority().name();
        issue.setPriority(priority);
        Issue saved = issueRepository.save(issue);
        logHistory(saved, admin, "PRIORITY", old, priority.name());
        return toDto(saved);
    }

    public IssueDto reopenIssue(Long id, String reason, String empEmail) {
        User emp = userService.getByEmail(empEmail);
        Issue issue = findIssueAndVerifyAccess(id, emp);
        if (issue.getStatus() != IssueStatus.RESOLVED && issue.getStatus() != IssueStatus.CLOSED) {
            throw new BadRequestException("Only RESOLVED or CLOSED issues can be reopened.");
        }
        String oldStatus = issue.getStatus().name();
        issue.setStatus(IssueStatus.REOPENED);
        issue.setResolvedAt(null);
        Issue saved = issueRepository.save(issue);
        logHistory(saved, emp, "STATUS", oldStatus, IssueStatus.REOPENED.name());

        if (reason != null && !reason.isBlank()) {
            Comment c = new Comment();
            c.setIssue(saved);
            c.setUser(emp);
            c.setContent("[Reopen Reason] " + reason.trim());
            commentRepository.save(c);
        }
        notificationService.notifyAdmins(saved, "Issue #" + saved.getId() + " was reopened by " + emp.getFullName());
        if (saved.getAssignedTo() != null) {
            notificationService.notify(saved.getAssignedTo(), saved, "Issue #" + saved.getId() + " was reopened by " + emp.getFullName());
        }
        return toDto(saved);
    }

    public CommentDto addComment(Long issueId, CommentRequest req, String userEmail) {
        User author = userService.getByEmail(userEmail);
        Issue issue = findIssueAndVerifyAccess(issueId, author);

        Comment comment = new Comment();
        comment.setIssue(issue);
        comment.setUser(author);
        comment.setContent(req.getContent().trim());
        Comment saved = commentRepository.save(comment);

        if (!issue.getCreatedBy().getId().equals(author.getId())) {
            notificationService.notify(issue.getCreatedBy(), issue, author.getFullName() + " commented on issue #" + issue.getId());
        }
        if (issue.getAssignedTo() != null && !issue.getAssignedTo().getId().equals(author.getId())) {
            notificationService.notify(issue.getAssignedTo(), issue, author.getFullName() + " commented on issue #" + issue.getId());
        }
        return toCommentDto(saved);
    }

    @Transactional(readOnly = true)
    public List<CommentDto> getComments(Long issueId, String userEmail) {
        findIssueAndVerifyAccess(issueId, userService.getByEmail(userEmail));
        return commentRepository.findByIssueIdOrderByCreatedAtAsc(issueId).stream().map(this::toCommentDto).toList();
    }

    @Transactional(readOnly = true)
    public List<IssueHistoryDto> getHistory(Long issueId, String userEmail) {
        findIssueAndVerifyAccess(issueId, userService.getByEmail(userEmail));
        return historyRepository.findByIssueIdOrderByChangedAtDesc(issueId).stream().map(this::toHistoryDto).toList();
    }

    public Issue findIssueAndVerifyAccess(Long id, User user) {
        Issue issue = getRawIssue(id);
        if (user.getRole() == Role.ADMIN) return issue;
        if (user.getRole() == Role.EMPLOYEE && issue.getCreatedBy().getId().equals(user.getId())) return issue;
        if (user.getRole() == Role.DEVELOPER && issue.getAssignedTo() != null
                && issue.getAssignedTo().getId().equals(user.getId())) return issue;
        throw new AccessDeniedException("You do not have access to issue #" + id);
    }

    private Issue getRawIssue(Long id) {
        return issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found with id: " + id));
    }

    private void verifyDeveloperAssigned(Issue issue, User dev) {
        if (issue.getAssignedTo() == null || !issue.getAssignedTo().getId().equals(dev.getId())) {
            throw new AccessDeniedException("This issue is not assigned to you.");
        }
    }

    private void logHistory(Issue issue, User actor, String field, String oldVal, String newVal) {
        historyRepository.save(new IssueHistory(issue, actor, field, oldVal, newVal));
    }

    private IssueDto toDto(Issue i) {
        IssueDto dto = new IssueDto();
        dto.setId(i.getId());
        dto.setTitle(i.getTitle());
        dto.setDescription(i.getDescription());
        dto.setPriority(i.getPriority());
        dto.setStatus(i.getStatus());
        dto.setResolutionNotes(i.getResolutionNotes());
        dto.setCreatedById(i.getCreatedBy().getId());
        dto.setCreatedByName(i.getCreatedBy().getFullName());
        dto.setCreatedByEmail(i.getCreatedBy().getEmail());
        if (i.getAssignedTo() != null) {
            dto.setAssignedToId(i.getAssignedTo().getId());
            dto.setAssignedToName(i.getAssignedTo().getFullName());
        }
        dto.setCategoryId(i.getCategory().getId());
        dto.setCategoryName(i.getCategory().getName());
        if (i.getDepartment() != null) {
            dto.setDepartmentId(i.getDepartment().getId());
            dto.setDepartmentName(i.getDepartment().getName());
        }
        dto.setCreatedAt(i.getCreatedAt());
        dto.setUpdatedAt(i.getUpdatedAt());
        dto.setResolvedAt(i.getResolvedAt());
        return dto;
    }

    private CommentDto toCommentDto(Comment c) {
        CommentDto dto = new CommentDto();
        dto.setId(c.getId());
        dto.setContent(c.getContent());
        dto.setIssueId(c.getIssue().getId());
        dto.setUserId(c.getUser().getId());
        dto.setUserName(c.getUser().getFullName());
        dto.setUserRole(c.getUser().getRole());
        dto.setCreatedAt(c.getCreatedAt());
        return dto;
    }

    private IssueHistoryDto toHistoryDto(IssueHistory h) {
        IssueHistoryDto dto = new IssueHistoryDto();
        dto.setId(h.getId());
        dto.setFieldChanged(h.getFieldChanged());
        dto.setOldValue(h.getOldValue());
        dto.setNewValue(h.getNewValue());
        dto.setChangedByName(h.getChangedBy().getFullName());
        dto.setChangedAt(h.getChangedAt());
        return dto;
    }
}