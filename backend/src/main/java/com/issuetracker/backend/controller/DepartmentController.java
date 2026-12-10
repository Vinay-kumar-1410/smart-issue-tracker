package com.issuetracker.backend.controller;

import com.issuetracker.backend.dto.NameDescriptionRequest;
import com.issuetracker.backend.entity.Department;
import com.issuetracker.backend.exception.BadRequestException;
import com.issuetracker.backend.exception.ResourceNotFoundException;
import com.issuetracker.backend.repository.DepartmentRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController {

    private final DepartmentRepository departmentRepository;

    public DepartmentController(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    @GetMapping
    public ResponseEntity<List<Department>> getAll() {
        return ResponseEntity.ok(departmentRepository.findAll());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Department> create(@Valid @RequestBody NameDescriptionRequest req) {
        if (departmentRepository.existsByNameIgnoreCase(req.getName().trim())) {
            throw new BadRequestException("Department already exists: " + req.getName());
        }
        Department dept = new Department(req.getName().trim(), req.getDescription());
        return ResponseEntity.status(HttpStatus.CREATED).body(departmentRepository.save(dept));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!departmentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Department not found with id: " + id);
        }
        departmentRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}