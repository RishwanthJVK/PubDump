package com.rpmas.controller;

import com.rpmas.dto.PublicationRequest;
import com.rpmas.service.PublicationService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class PublicationController {

    private final PublicationService publicationService;

    public PublicationController(PublicationService publicationService) {
        this.publicationService = publicationService;
    }

    @GetMapping("/publications")
    public List<Map<String, Object>> getPublications(@org.springframework.web.bind.annotation.RequestParam(required = false) String query) {
        return publicationService.findAll(query);
    }

    @GetMapping("/publications/my")
    public List<Map<String, Object>> getMyPublications(@org.springframework.web.bind.annotation.RequestParam Long authorId) {
        return publicationService.findByAuthorId(authorId);
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/publications/{publicationId}")
    public void deletePublication(@PathVariable Long publicationId) {
        publicationService.deletePublication(publicationId);
    }

    @GetMapping("/publications/{publicationId}")
    public Map<String, Object> getPublication(@PathVariable Long publicationId) {
        return publicationService.findById(publicationId);
    }

    @PostMapping("/publications")
    public Map<String, Object> createPublication(@Valid @RequestBody PublicationRequest request,
            @org.springframework.web.bind.annotation.RequestParam(required = false) Long authorId) {
        return publicationService.createPublication(request, authorId);
    }

    @GetMapping("/citations")
    public List<Map<String, Object>> getCitations() {
        return publicationService.findAllCitations();
    }
}
