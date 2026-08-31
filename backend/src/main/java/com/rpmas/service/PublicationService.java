package com.rpmas.service;

import com.rpmas.dto.CitationRequest;
import com.rpmas.dto.PublicationAuthorRequest;
import com.rpmas.dto.PublicationRequest;
import java.sql.Date;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PublicationService {

    private final JdbcTemplate jdbcTemplate;

    public PublicationService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Map<String, Object>> findAll(String query) {
        String sql = """
            SELECT
                p.publication_id,
                p.title,
                p.publication_year,
                p.publication_type,
                p.venue_name,
                p.doi,
                p.citation_count,
                p.link,
                LISTAGG(a.first_name || ' ' || a.last_name, ', ')
                    WITHIN GROUP (ORDER BY au.author_order) AS authors,
                LISTAGG(TO_CHAR(au.author_id), ', ')
                    WITHIN GROUP (ORDER BY au.author_order) AS author_ids
            FROM publication p
            LEFT JOIN authorship au
                ON au.publication_id = p.publication_id
            LEFT JOIN author a
                ON a.author_id = au.author_id
            """;
        
        String groupBy = " GROUP BY p.publication_id, p.title, p.publication_year, p.publication_type, p.venue_name, p.doi, p.citation_count, p.link ORDER BY p.publication_year DESC, p.title";

        if (query != null && !query.trim().isEmpty()) {
            String wildcard = "%" + query.trim() + "%";
            return jdbcTemplate.queryForList(sql + " WHERE LOWER(p.title) LIKE LOWER(?) OR LOWER(p.venue_name) LIKE LOWER(?) OR LOWER(p.publication_type) LIKE LOWER(?) " + groupBy, wildcard, wildcard, wildcard);
        } else {
            return jdbcTemplate.queryForList(sql + groupBy);
        }
    }

    public List<Map<String, Object>> findByAuthorId(Long authorId) {
        String sql = """
            SELECT
                p.publication_id,
                p.title,
                p.publication_year,
                p.publication_type,
                p.venue_name,
                p.doi,
                p.citation_count,
                p.link,
                LISTAGG(a.first_name || ' ' || a.last_name, ', ')
                    WITHIN GROUP (ORDER BY au2.author_order) AS authors,
                LISTAGG(TO_CHAR(au2.author_id), ', ')
                    WITHIN GROUP (ORDER BY au2.author_order) AS author_ids,
                my_au.status AS my_status,
                CASE WHEN EXISTS (SELECT 1 FROM authorship a3 WHERE a3.publication_id = p.publication_id AND a3.status = 'PENDING') THEN 'PENDING' ELSE 'APPROVED' END AS global_status
            FROM publication p
            JOIN authorship my_au ON my_au.publication_id = p.publication_id AND my_au.author_id = ?
            LEFT JOIN authorship au2 ON au2.publication_id = p.publication_id
            LEFT JOIN author a ON a.author_id = au2.author_id
            GROUP BY p.publication_id, p.title, p.publication_year, p.publication_type, p.venue_name, p.doi, p.citation_count, p.link, my_au.status
            ORDER BY p.publication_year DESC, p.title
            """;
        return jdbcTemplate.queryForList(sql, authorId);
    }

    @Transactional
    public void deletePublication(Long publicationId) {
        jdbcTemplate.update("DELETE FROM citation WHERE citing_publication_id = ? OR cited_publication_id = ?", publicationId, publicationId);
        jdbcTemplate.update("DELETE FROM publication_keyword WHERE publication_id = ?", publicationId);
        jdbcTemplate.update("DELETE FROM authorship WHERE publication_id = ?", publicationId);
        jdbcTemplate.update("DELETE FROM publication WHERE publication_id = ?", publicationId);
    }

    public Map<String, Object> findById(Long publicationId) {
        List<Map<String, Object>> publications = jdbcTemplate.queryForList("""
            SELECT
                publication_id,
                title,
                abstract,
                publication_year,
                publication_date,
                publication_type,
                venue_name,
                doi,
                isbn,
                language_code,
                citation_count,
                link
            FROM publication
            WHERE publication_id = ?
            """, publicationId);

        if (publications.isEmpty()) {
            throw new IllegalArgumentException("Publication not found.");
        }

        Map<String, Object> response = new LinkedHashMap<>(publications.getFirst());
        response.put("authors", jdbcTemplate.queryForList("""
            SELECT
                au.author_id,
                a.first_name || ' ' || a.last_name AS author_name,
                au.author_order,
                au.corresponding_author,
                au.contribution_note
            FROM authorship au
            JOIN author a
                ON a.author_id = au.author_id
            WHERE au.publication_id = ?
            ORDER BY au.author_order
            """, publicationId));

        response.put("citations", jdbcTemplate.queryForList("""
            SELECT
                c.cited_publication_id,
                p.title AS cited_title,
                c.citation_context
            FROM citation c
            JOIN publication p
                ON p.publication_id = c.cited_publication_id
            WHERE c.citing_publication_id = ?
            ORDER BY p.publication_year DESC, p.title
            """, publicationId));

        return response;
    }

    public List<Map<String, Object>> findAllCitations() {
        return jdbcTemplate.queryForList("""
            SELECT
                c.citing_publication_id,
                source.title AS citing_title,
                c.cited_publication_id,
                target.title AS cited_title,
                c.citation_context,
                c.created_at
            FROM citation c
            JOIN publication source
                ON source.publication_id = c.citing_publication_id
            JOIN publication target
                ON target.publication_id = c.cited_publication_id
            ORDER BY c.created_at DESC
            """);
    }

    @Transactional
    public Map<String, Object> createPublication(PublicationRequest request, Long submittedByAuthorId) {
        // Validation: No duplicate authors
        long distinctAuthorCount = request.authors().stream()
                .map(PublicationAuthorRequest::authorId)
                .distinct()
                .count();

        if (distinctAuthorCount < request.authors().size()) {
            throw new IllegalArgumentException("A publication cannot have the same author more than once.");
        }

        // DOI uniqueness check
        if (request.doi() != null && !request.doi().isBlank()) {
            Integer doiCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM publication WHERE LOWER(doi) = LOWER(?)", Integer.class, request.doi().trim());
            if (doiCount != null && doiCount > 0) {
                throw new IllegalArgumentException("A publication with same DOI already exists.");
            }
        }

        // Year/Date consistency check
        if (request.publicationDate() != null && !request.publicationDate().isBlank()) {
            try {
                LocalDate date = LocalDate.parse(request.publicationDate());
                if (date.getYear() != request.publicationYear()) {
                    throw new IllegalArgumentException("Publication date (" + date.getYear() + ") must match the publication year (" + request.publicationYear() + ").");
                }
            } catch (Exception e) {
                if (e instanceof IllegalArgumentException) throw e;
                throw new IllegalArgumentException("Invalid publication date format. Please use YYYY-MM-DD.");
            }
        }

        Long publicationId = nextId("seq_publication");
        jdbcTemplate.update("""
            INSERT INTO publication (
                publication_id, title, abstract, publication_year, publication_date, publication_type,
                venue_name, doi, isbn, language_code, citation_count, link
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
            """,
            publicationId,
            request.title().trim(),
            nullable(request.abstractText()),
            request.publicationYear(),
            request.publicationDate() == null || request.publicationDate().isBlank() ? null : Date.valueOf(LocalDate.parse(request.publicationDate())),
            request.publicationType().trim().toUpperCase(),
            nullable(request.venueName()),
            nullable(request.doi()),
            nullable(request.isbn()),
            request.languageCode() == null || request.languageCode().isBlank() ? "en" : request.languageCode().trim(),
            request.link()
        );

        for (PublicationAuthorRequest author : request.authors()) {
            String initialStatus = author.authorId().equals(submittedByAuthorId) ? "APPROVED" : "PENDING";
            jdbcTemplate.update("""
                INSERT INTO authorship (
                    publication_id, author_id, author_order, corresponding_author, contribution_note, status
                ) VALUES (?, ?, ?, ?, ?, ?)
                """,
                publicationId,
                author.authorId(),
                author.authorOrder(),
                normalizeFlag(author.correspondingAuthor(), "N"),
                nullable(author.contributionNote()),
                initialStatus
            );
        }

        if (request.citations() != null) {
            for (CitationRequest citation : request.citations()) {
                jdbcTemplate.update("""
                    INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context)
                    VALUES (?, ?, ?)
                    """,
                    publicationId,
                    citation.citedPublicationId(),
                    nullable(citation.citationContext())
                );
            }
        }

        return findById(publicationId);
    }

    private Long nextId(String sequenceName) {
        return jdbcTemplate.queryForObject("SELECT " + sequenceName + ".NEXTVAL FROM dual", Long.class);
    }

    private String nullable(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String normalizeFlag(String value, String defaultValue) {
        if (value == null || value.isBlank()) {
            return defaultValue;
        }
        return value.trim().toUpperCase();
    }
}
