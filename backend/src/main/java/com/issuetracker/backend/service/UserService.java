package com.issuetracker.backend.service;

import com.issuetracker.backend.dto.CreateUserRequest;
import com.issuetracker.backend.dto.UserDto;
import com.issuetracker.backend.entity.Department;
import com.issuetracker.backend.entity.IssueStatus;
import com.issuetracker.backend.entity.Role;
import com.issuetracker.backend.entity.User;
import com.issuetracker.backend.exception.BadRequestException;
import com.issuetracker.backend.exception.ResourceNotFoundException;
import com.issuetracker.backend.repository.DepartmentRepository;
import com.issuetracker.backend.repository.IssueRepository;
import com.issuetracker.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final IssueRepository issueRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       DepartmentRepository departmentRepository,
                       IssueRepository issueRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.issueRepository = issueRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public User getByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    @Transactional(readOnly = true)
    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<UserDto> getActiveDevelopers() {
        return userRepository.findByRoleAndActiveTrue(Role.DEVELOPER).stream().map(this::toDto).toList();
    }

    public UserDto createUserByAdmin(CreateUserRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.getEmail())) {
            throw new BadRequestException("Email is already registered: " + req.getEmail());
        }
        User user = new User();
        user.setFullName(req.getFullName().trim());
        user.setEmail(req.getEmail().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setRole(req.getRole());
        user.setActive(true);
        if (req.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(req.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
            user.setDepartment(dept);
        }
        return toDto(userRepository.save(user));
    }

    public UserDto updateRole(Long userId, Role role) {
        User user = getById(userId);
        user.setRole(role);
        return toDto(userRepository.save(user));
    }

    public UserDto toggleActive(Long userId) {
        User user = getById(userId);
        user.setActive(!user.isActive());
        return toDto(userRepository.save(user));
    }

    public UserDto toDto(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        dto.setActive(user.isActive());
        dto.setCreatedAt(user.getCreatedAt());
        if (user.getDepartment() != null) {
            dto.setDepartmentId(user.getDepartment().getId());
            dto.setDepartmentName(user.getDepartment().getName());
        }
        if (user.getRole() == Role.DEVELOPER) {
            long workload = issueRepository.countByAssignedToIdAndStatusIn(
                    user.getId(), List.of(IssueStatus.ASSIGNED, IssueStatus.IN_PROGRESS, IssueStatus.REOPENED));
            dto.setActiveAssignedIssues(workload);
        }
        return dto;
    }
}