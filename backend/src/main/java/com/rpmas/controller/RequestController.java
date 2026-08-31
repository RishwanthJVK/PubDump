package com.rpmas.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/requests")
@CrossOrigin(origins = "*")
public class RequestController {
    private final JdbcTemplate jdbcTemplate;

    public RequestController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/pending/{authorId}")
    public List<Map<String, Object>> getPendingRequests(@PathVariable Long authorId) {
        return jdbcTemplate.queryForList("""
            SELECT au.publication_id, p.title, au.contribution_note, p.publication_year, 
                   p.venue_name, p.publication_type, p.doi, p.link,
                   (SELECT LISTAGG(a2.first_name || ' ' || a2.last_name, ', ') WITHIN GROUP (ORDER BY au2.author_order) 
                    FROM authorship au2 JOIN author a2 ON a2.author_id = au2.author_id 
                    WHERE au2.publication_id = p.publication_id) AS all_authors
            FROM authorship au 
            JOIN publication p ON p.publication_id = au.publication_id 
            WHERE au.author_id = ? AND au.status = 'PENDING'
            """, authorId);
    }

    @PostMapping("/{publicationId}/approve/{authorId}")
    public Map<String, Object> approveRequest(@PathVariable Long publicationId, @PathVariable Long authorId) {
        int rows = jdbcTemplate.update("UPDATE authorship SET status = 'APPROVED' WHERE publication_id = ? AND author_id = ?", publicationId, authorId);
        if (rows == 0) throw new RuntimeException("Request not found");
        return Map.of("success", true);
    }
}
