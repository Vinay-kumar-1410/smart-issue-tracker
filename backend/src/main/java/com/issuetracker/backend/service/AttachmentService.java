package com.issuetracker.backend.service;

import com.issuetracker.backend.dto.AttachmentDto;
import com.issuetracker.backend.entity.Attachment;
import com.issuetracker.backend.entity.Issue;
import com.issuetracker.backend.entity.User;
import com.issuetracker.backend.exception.BadRequestException;
import com.issuetracker.backend.exception.ResourceNotFoundException;
import com.issuetracker.backend.repository.AttachmentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class AttachmentService {

    public record DownloadData(Attachment metadata, Resource resource) {}

    private final AttachmentRepository attachmentRepository;
    private final IssueService issueService;
    private final UserService userService;
    private final Path uploadRoot;

    public AttachmentService(AttachmentRepository attachmentRepository,
                             IssueService issueService,
                             UserService userService,
                             @Value("${app.upload-dir:uploads}") String uploadDir) throws IOException {
        this.attachmentRepository = attachmentRepository;
        this.issueService = issueService;
        this.userService = userService;
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(this.uploadRoot);
    }

    public AttachmentDto upload(Long issueId, MultipartFile file, String userEmail) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a non-empty file to upload.");
        }
        User user = userService.getByEmail(userEmail);
        Issue issue = issueService.findIssueAndVerifyAccess(issueId, user);

        String originalName = StringUtils.cleanPath(file.getOriginalFilename() == null ? "file" : file.getOriginalFilename());
        String safeName = originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
        String storedName = UUID.randomUUID() + "_" + safeName;
        Path target = uploadRoot.resolve(storedName).normalize();
        if (!target.startsWith(uploadRoot)) {
            throw new BadRequestException("Invalid file path.");
        }

        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

        Attachment att = new Attachment();
        att.setFileName(originalName);
        att.setFileType(file.getContentType());
        att.setFileSize(file.getSize());
        att.setFilePath(storedName);
        att.setIssue(issue);
        att.setUploadedBy(user);

        return toDto(attachmentRepository.save(att));
    }

    @Transactional(readOnly = true)
    public List<AttachmentDto> listForIssue(Long issueId, String userEmail) {
        issueService.findIssueAndVerifyAccess(issueId, userService.getByEmail(userEmail));
        return attachmentRepository.findByIssueIdOrderByUploadedAtDesc(issueId).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public DownloadData loadDownload(Long attachmentId, String userEmail) throws MalformedURLException {
        Attachment att = attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Attachment not found"));
        issueService.findIssueAndVerifyAccess(att.getIssue().getId(), userService.getByEmail(userEmail));

        Path filePath = uploadRoot.resolve(att.getFilePath()).normalize();
        Resource resource = new UrlResource(filePath.toUri());
        if (!resource.exists() || !resource.isReadable()) {
            throw new ResourceNotFoundException("File not found on disk.");
        }
        return new DownloadData(att, resource);
    }

    private AttachmentDto toDto(Attachment a) {
        AttachmentDto dto = new AttachmentDto();
        dto.setId(a.getId());
        dto.setFileName(a.getFileName());
        dto.setFileType(a.getFileType());
        dto.setFileSize(a.getFileSize());
        dto.setIssueId(a.getIssue().getId());
        dto.setUploadedByName(a.getUploadedBy().getFullName());
        dto.setUploadedAt(a.getUploadedAt());
        return dto;
    }
}