package com.issuetracker.backend.service;

import com.issuetracker.backend.dto.NotificationDto;
import com.issuetracker.backend.entity.Issue;
import com.issuetracker.backend.entity.Notification;
import com.issuetracker.backend.entity.Role;
import com.issuetracker.backend.entity.User;
import com.issuetracker.backend.exception.ResourceNotFoundException;
import com.issuetracker.backend.exception.UnauthorizedException;
import com.issuetracker.backend.repository.NotificationRepository;
import com.issuetracker.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    public void notify(User user, Issue issue, String message) {
        if (user == null) return;
        notificationRepository.save(new Notification(user, issue, message));
    }

    public void notifyAdmins(Issue issue, String message) {
        for (User admin : userRepository.findByRole(Role.ADMIN)) {
            if (admin.isActive()) {
                notificationRepository.save(new Notification(admin, issue, message));
            }
        }
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> getMyNotifications(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return notificationRepository.countByUserIdAndReadFalse(user.getId());
    }

    public NotificationDto markAsRead(Long id, String email) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!n.getUser().getEmail().equalsIgnoreCase(email)) {
            throw new UnauthorizedException("Cannot modify another user's notification");
        }
        n.setRead(true);
        return toDto(notificationRepository.save(n));
    }

    public void markAllAsRead(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        List<Notification> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        for (Notification n : list) {
            n.setRead(true);
        }
        notificationRepository.saveAll(list);
    }

    private NotificationDto toDto(Notification n) {
        NotificationDto dto = new NotificationDto();
        dto.setId(n.getId());
        dto.setIssueId(n.getIssue() != null ? n.getIssue().getId() : null);
        dto.setMessage(n.getMessage());
        dto.setRead(n.isRead());
        dto.setCreatedAt(n.getCreatedAt());
        return dto;
    }
}