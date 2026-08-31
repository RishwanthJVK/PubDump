package com.rpmas.controller;

import com.rpmas.service.ReferenceService;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reference")
public class ReferenceController {

    private final ReferenceService referenceService;

    public ReferenceController(ReferenceService referenceService) {
        this.referenceService = referenceService;
    }

    @GetMapping("/institutions")
    public List<Map<String, Object>> institutions() {
        return referenceService.institutions();
    }

    @GetMapping("/keywords")
    public List<Map<String, Object>> keywords() {
        return referenceService.keywords();
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "UP", "application", "Research Publication Management and Analytics System");
    }
}
