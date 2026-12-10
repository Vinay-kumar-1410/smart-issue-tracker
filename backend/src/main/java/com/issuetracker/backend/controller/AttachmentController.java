package com.issuetracker.backend.controller;

import com.issuetracker.backend.dto.AttachmentDto;
import com.issuetracker.backend.service.AttachmentService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.net.MalformedURLException;
import java.util.List;

@RestController
@RequestMapping("/api")
public class AttachmentController {

    private final AttachmentService attachmentService;

    public AttachmentController(AttachmentService attachmentService) {
        this.attachmentService = attachmentService;
    }

    @PostMapping("/issues/{issueId}/attachments")
    public ResponseEntity<AttachmentDto> upload(@PathVariable Long issueId,
                                                @RequestParam("file") MultipartFile file,
                                                Authentication auth) throws IOException {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(attachmentService.upload(issueId, file, auth.getName()));
    }

    @GetMapping("/issues/{issueId}/attachments")
    public ResponseEntity<List<AttachmentDto>> list(@PathVariable Long issueId, Authentication auth) {
        return ResponseEntity.ok(attachmentService.listForIssue(issueId, auth.getName()));
    }

    @GetMapping("/attachments/{id}/download")
    public ResponseEntity<Resource> download(@PathVariable Long id, Authentication auth) throws MalformedURLException {
        AttachmentService.DownloadData data = attachmentService.loadDownload(id, auth.getName());
        String contentType = data.metadata().getFileType() != null && !data.metadata().getFileType().isBlank()
                ? data.metadata().getFileType()
                : MediaType.APPLICATION_OCTET_STREAM_VALUE;

        String safeFileName = data.metadata().getFileName().replace("\"", "");
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + safeFileName + "\"")
                .body(data.resource());
    }
}