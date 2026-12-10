package com.issuetracker.backend.controller;

import com.issuetracker.backend.dto.NameDescriptionRequest;
import com.issuetracker.backend.entity.Category;
import com.issuetracker.backend.exception.BadRequestException;
import com.issuetracker.backend.exception.ResourceNotFoundException;
import com.issuetracker.backend.repository.CategoryRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryRepository categoryRepository;

    public CategoryController(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @GetMapping
    public ResponseEntity<List<Category>> getAll() {
        return ResponseEntity.ok(categoryRepository.findAll());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Category> create(@Valid @RequestBody NameDescriptionRequest req) {
        if (categoryRepository.existsByNameIgnoreCase(req.getName().trim())) {
            throw new BadRequestException("Category already exists: " + req.getName());
        }
        Category cat = new Category(req.getName().trim(), req.getDescription());
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryRepository.save(cat));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Category not found with id: " + id);
        }
        categoryRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}