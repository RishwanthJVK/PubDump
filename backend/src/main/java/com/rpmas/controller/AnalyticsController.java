package com.rpmas.controller;

import com.rpmas.service.AnalyticsService;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "*")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        return analyticsService.getSummary();
    }

    @GetMapping("/top-cited")
    public List<Map<String, Object>> topCited() {
        return analyticsService.topCitedPublications();
    }

    @GetMapping("/author-impact")
    public List<Map<String, Object>> authorImpact() {
        return analyticsService.authorImpactMetrics();
    }

    @GetMapping("/institution-collaborations")
    public List<Map<String, Object>> institutionCollaborations() {
        return analyticsService.institutionCollaborations();
    }

    @GetMapping("/keyword-trends")
    public List<Map<String, Object>> keywordTrends() {
        return analyticsService.keywordTrends();
    }

    @GetMapping("/publications-per-year")
    public List<Map<String, Object>> publicationsPerYear() {
        return analyticsService.publicationsPerYear();
    }

    @GetMapping("/h-index")
    public List<Map<String, Object>> hIndex() {
        return analyticsService.hIndex();
    }

    @GetMapping("/citation-count/{publicationId}")
    public Map<String, Object> citationCount(@PathVariable Long publicationId) {
        return analyticsService.getCitationCountByProcedure(publicationId);
    }

    @GetMapping("/top-authors-procedure")
    public List<Map<String, Object>> topAuthorsProcedure(@RequestParam(defaultValue = "5") Integer limit) {
        return analyticsService.getTopAuthorsByProcedure(limit);
    }

    @GetMapping("/coauthors/{authorId}")
    public List<Map<String, Object>> coauthors(@PathVariable Long authorId) {
        return analyticsService.getCoauthorNetwork(authorId);
    }
}
