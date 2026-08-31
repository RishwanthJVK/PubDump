package com.rpmas.service;

import com.rpmas.dto.AffiliationRequest;
import com.rpmas.dto.AuthorRequest;
import java.sql.Date;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthorService {

    private final JdbcTemplate jdbcTemplate;

    public AuthorService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Map<String, Object>> findAll(String query) {
        String sql = """
            SELECT
                a.author_id,
                a.first_name,
                a.last_name,
                a.first_name || ' ' || a.last_name AS full_name,
                a.email,
                a.orcid,
                a.country_code,
                COUNT(DISTINCT au.publication_id) AS publication_count,
                NVL(SUM(
                    (SELECT COUNT(*) FROM citation c WHERE c.cited_publication_id = au.publication_id)
                ), 0) AS citation_count
            FROM author a
            LEFT JOIN authorship au
                ON au.author_id = a.author_id
            """;
        
        String groupBy = " GROUP BY a.author_id, a.first_name, a.last_name, a.email, a.orcid, a.country_code ORDER BY full_name";

        if (query != null && !query.trim().isEmpty()) {
            String wildcard = "%" + query.trim() + "%";
            return jdbcTemplate.queryForList(sql + " WHERE LOWER(a.first_name || ' ' || a.last_name) LIKE LOWER(?) OR LOWER(a.email) LIKE LOWER(?) " + groupBy, wildcard, wildcard);
        } else {
            return jdbcTemplate.queryForList(sql + groupBy);
        }
    }

    @Transactional
    public void deleteAuthor(Long authorId) {
        jdbcTemplate.update("DELETE FROM affiliation WHERE author_id = ?", authorId);
        jdbcTemplate.update("DELETE FROM authorship WHERE author_id = ?", authorId);
        jdbcTemplate.update("DELETE FROM author WHERE author_id = ?", authorId);
    }

    public Map<String, Object> findById(Long authorId) {
        List<Map<String, Object>> authors = jdbcTemplate.queryForList("""
            SELECT
                a.author_id,
                a.first_name,
                a.last_name,
                a.first_name || ' ' || a.last_name AS full_name,
                a.email,
                a.orcid,
                a.country_code,
                COUNT(DISTINCT au.publication_id) AS publication_count,
                NVL(SUM(
                    (SELECT COUNT(*) FROM citation c WHERE c.cited_publication_id = au.publication_id)
                ), 0) AS citation_count
            FROM author a
            LEFT JOIN authorship au ON au.author_id = a.author_id
            WHERE a.author_id = ?
            GROUP BY a.author_id, a.first_name, a.last_name, a.email, a.orcid, a.country_code
            """, authorId);

        if (authors.isEmpty()) {
            throw new IllegalArgumentException("Author not found.");
        }

        Map<String, Object> response = new LinkedHashMap<>(authors.getFirst());
        response.put("affiliations", jdbcTemplate.queryForList("""
            SELECT
                af.affiliation_id,
                af.institution_id,
                i.institution_name,
                af.start_date,
                af.end_date,
                af.role_title,
                af.is_primary_affiliation
            FROM affiliation af
            JOIN institution i
                ON i.institution_id = af.institution_id
            WHERE af.author_id = ?
            ORDER BY af.start_date DESC
            """, authorId));

        response.put("publications", jdbcTemplate.queryForList("""
            SELECT
                p.publication_id,
                p.title,
                p.publication_year,
                p.publication_type,
                p.venue_name,
                (SELECT COUNT(*) FROM citation c WHERE c.cited_publication_id = p.publication_id) AS citation_count,
                p.link,
                au.author_order,
                au.status AS my_status,
                CASE WHEN EXISTS (SELECT 1 FROM authorship a3 WHERE a3.publication_id = p.publication_id AND a3.status = 'PENDING') THEN 'PENDING' ELSE 'APPROVED' END AS global_status
            FROM authorship au
            JOIN publication p
                ON p.publication_id = au.publication_id
            WHERE au.author_id = ?
            ORDER BY p.publication_year DESC, au.author_order
            """, authorId));

        return response;
    }

    @Transactional
    public Map<String, Object> updateAuthor(Long authorId, AuthorRequest request) {
        jdbcTemplate.update("""
            UPDATE author 
            SET first_name = ?, 
                last_name = ?, 
                email = ?, 
                orcid = ?, 
                country_code = ?
            WHERE author_id = ?
            """,
            request.firstName().trim(),
            request.lastName().trim(),
            nullable(request.email()),
            nullable(request.orcid()),
            uppercaseNullable(request.countryCode()),
            authorId
        );

        return findById(authorId);
    }

    @Transactional
    public Map<String, Object> createAuthor(AuthorRequest request) {
        Long authorId = nextId("seq_author");
        jdbcTemplate.update("""
            INSERT INTO author (author_id, first_name, last_name, email, orcid, country_code)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            authorId,
            request.firstName().trim(),
            request.lastName().trim(),
            nullable(request.email()),
            nullable(request.orcid()),
            uppercaseNullable(request.countryCode())
        );

        if (request.affiliations() != null) {
            for (AffiliationRequest affiliation : request.affiliations()) {
                jdbcTemplate.update("""
                    INSERT INTO affiliation (
                        affiliation_id, author_id, institution_id, start_date, end_date, role_title, is_primary_affiliation
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    nextId("seq_affiliation"),
                    authorId,
                    affiliation.institutionId(),
                    Date.valueOf(LocalDate.parse(affiliation.startDate())),
                    affiliation.endDate() == null || affiliation.endDate().isBlank() ? null : Date.valueOf(LocalDate.parse(affiliation.endDate())),
                    nullable(affiliation.roleTitle()),
                    normalizeFlag(affiliation.primaryAffiliation(), "Y")
                );
            }
        }

        return findById(authorId);
    }

    private Long nextId(String sequenceName) {
        return jdbcTemplate.queryForObject("SELECT " + sequenceName + ".NEXTVAL FROM dual", Long.class);
    }

    private String nullable(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String uppercaseNullable(String value) {
        String cleaned = nullable(value);
        return cleaned == null ? null : cleaned.toUpperCase();
    }

    private String normalizeFlag(String value, String defaultValue) {
        if (value == null || value.isBlank()) {
            return defaultValue;
        }
        return value.trim().toUpperCase();
    }

    @Transactional
    public void addAffiliation(Long authorId, AffiliationRequest request) {
        jdbcTemplate.update("""
            INSERT INTO affiliation (
                affiliation_id, author_id, institution_id, start_date, end_date, role_title, is_primary_affiliation
            ) VALUES (seq_affiliation.NEXTVAL, ?, ?, ?, ?, ?, ?)
            """,
            authorId,
            request.institutionId(),
            Date.valueOf(LocalDate.parse(request.startDate())),
            request.endDate() == null || request.endDate().isBlank() ? null : Date.valueOf(LocalDate.parse(request.endDate())),
            nullable(request.roleTitle()),
            normalizeFlag(request.primaryAffiliation(), "N")
        );
    }
}
