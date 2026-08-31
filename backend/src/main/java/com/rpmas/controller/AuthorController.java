package com.rpmas.controller;

import com.rpmas.dto.AffiliationRequest;
import com.rpmas.dto.AuthorRequest;
import com.rpmas.service.AuthorService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/authors")
@CrossOrigin(origins = "*")
public class AuthorController {

    private final AuthorService authorService;

    public AuthorController(AuthorService authorService) {
        this.authorService = authorService;
    }

    @GetMapping
    public List<Map<String, Object>> getAuthors(@org.springframework.web.bind.annotation.RequestParam(required = false) String query) {
        return authorService.findAll(query);
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/{authorId}")
    public void deleteAuthor(@PathVariable Long authorId) {
        authorService.deleteAuthor(authorId);
    }

    @GetMapping("/{authorId}")
    public Map<String, Object> getAuthor(@PathVariable Long authorId) {
        return authorService.findById(authorId);
    }

    @PostMapping
    public Map<String, Object> createAuthor(@Valid @RequestBody AuthorRequest request) {
        return authorService.createAuthor(request);
    }

    @org.springframework.web.bind.annotation.PutMapping("/{authorId}")
    public Map<String, Object> updateAuthor(@PathVariable Long authorId, @Valid @RequestBody AuthorRequest request) {
        return authorService.updateAuthor(authorId, request);
    }

    @PostMapping("/{authorId}/affiliations")
    public void addAffiliation(@PathVariable Long authorId, @Valid @RequestBody AffiliationRequest request) {
        authorService.addAffiliation(authorId, request);
    }
}
