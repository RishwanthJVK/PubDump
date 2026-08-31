package com.rpmas.controller;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/institutions")
@CrossOrigin(origins = "*")
public class InstitutionController {
    private final JdbcTemplate jdbcTemplate;

    public InstitutionController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public List<Map<String, Object>> getAllInstitutions() {
        return jdbcTemplate.queryForList("SELECT institution_id, institution_name, institution_type, country_code FROM institution ORDER BY institution_name");
    }

    @PostMapping
    public Map<String, Object> createInstitution(@RequestBody Map<String, String> request) {
        String name = request.get("institutionName");
        String country = request.get("countryCode");
        String type = request.get("institutionType");
        if (type == null || type.isBlank()) type = "OTHER";

        if (name == null || name.isBlank() || country == null || country.isBlank()) {
            throw new IllegalArgumentException("Institution name and country code are required.");
        }

        // 1. Pre-check for existing institution (Case insensitive + space insensitive)
        Map<String, Object> existing = findExistingInstitution(name, country);
        if (existing != null) {
            return existing;
        }

        // 2. Attempt insert with broad collision safety
        try {
            Long id = jdbcTemplate.queryForObject("SELECT seq_institution.NEXTVAL FROM dual", Long.class);
            jdbcTemplate.update("INSERT INTO institution (institution_id, institution_name, institution_type, country_code) VALUES (?, ?, ?, ?)",
                    id, name.trim(), type.toUpperCase(), country.trim().toUpperCase());
            return Map.of("institutionId", id, "institutionName", name.trim());
        } catch (DataIntegrityViolationException e) {
            // This catches ORA-00001 even if findExistingInstitution missed it.
            // Perform one final lookup to find the colliding record.
            Map<String, Object> collisionRecord = findExistingInstitution(name, country);
            if (collisionRecord != null) {
                return collisionRecord;
            }
            // If we still can't find it, rethrow to be safe
            throw e;
        }
    }

    private Map<String, Object> findExistingInstitution(String name, String country) {
        // We match strictly on name and country (ignoring city for this resolution)
        List<Map<String, Object>> existing = jdbcTemplate.queryForList(
            "SELECT institution_id, institution_name FROM institution WHERE LOWER(TRIM(institution_name)) = LOWER(TRIM(?)) AND LOWER(TRIM(country_code)) = LOWER(TRIM(?))",
            name, country
        );

        if (!existing.isEmpty()) {
            // Return the first match found to resolve the conflict
            Map<String, Object> inst = existing.get(0);
            return Map.of(
                "institutionId", inst.get("INSTITUTION_ID") != null ? inst.get("INSTITUTION_ID") : inst.get("institution_id"),
                "institutionName", inst.get("INSTITUTION_NAME") != null ? inst.get("INSTITUTION_NAME") : inst.get("institution_name")
            );
        }
        return null;
    }
}
