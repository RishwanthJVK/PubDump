package com.rpmas.service;

import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class ReferenceService {

    private final JdbcTemplate jdbcTemplate;

    public ReferenceService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Map<String, Object>> institutions() {
        return jdbcTemplate.queryForList("""
            SELECT institution_id, institution_name, institution_type, country_code, city
            FROM institution
            ORDER BY institution_name
            """);
    }

    public List<Map<String, Object>> keywords() {
        return jdbcTemplate.queryForList("""
            SELECT keyword_id, keyword_name, normalized_keyword
            FROM keyword
            ORDER BY keyword_name
            """);
    }
}
