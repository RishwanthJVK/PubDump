-- Analytics views used by SQL scripts, backend APIs, and report screenshots.

CREATE OR REPLACE VIEW vw_top_cited_publications AS
SELECT
    p.publication_id,
    p.title,
    p.link,
    p.publication_year,
    p.publication_type,
    p.venue_name,
    p.citation_count,
    DENSE_RANK() OVER (ORDER BY p.citation_count DESC, p.publication_year DESC) AS citation_rank
FROM publication p;

CREATE OR REPLACE VIEW vw_author_impact_metrics AS
WITH author_citations AS (
    SELECT
        a.author_id,
        a.first_name || ' ' || a.last_name AS author_name,
        p.publication_id,
        p.citation_count
    FROM author a
    LEFT JOIN authorship au
        ON au.author_id = a.author_id
    LEFT JOIN publication p
        ON p.publication_id = au.publication_id
),
h_index_candidates AS (
    SELECT
        author_id,
        citation_count,
        ROW_NUMBER() OVER (PARTITION BY author_id ORDER BY citation_count DESC NULLS LAST) AS rn
    FROM author_citations
    WHERE publication_id IS NOT NULL
)
SELECT
    ac.author_id,
    ac.author_name,
    COUNT(DISTINCT ac.publication_id) AS publication_count,
    NVL(SUM(ac.citation_count), 0) AS total_citations,
    NVL(MAX(CASE WHEN hc.citation_count >= hc.rn THEN hc.rn END), 0) AS h_index
FROM author_citations ac
LEFT JOIN h_index_candidates hc
    ON hc.author_id = ac.author_id
GROUP BY
    ac.author_id,
    ac.author_name;

CREATE OR REPLACE VIEW vw_institution_collaboration_stats AS
SELECT
    LEAST(a1.institution_id, a2.institution_id) AS institution_id_1,
    GREATEST(a1.institution_id, a2.institution_id) AS institution_id_2,
    i1.institution_name AS institution_name_1,
    i2.institution_name AS institution_name_2,
    COUNT(DISTINCT au1.publication_id) AS joint_publication_count
FROM authorship au1
JOIN authorship au2
    ON au1.publication_id = au2.publication_id
   AND au1.author_id < au2.author_id
JOIN publication p
    ON p.publication_id = au1.publication_id
JOIN affiliation a1
    ON a1.author_id = au1.author_id
   AND a1.start_date <= NVL(p.publication_date, TO_DATE(p.publication_year || '-12-31', 'YYYY-MM-DD'))
   AND (a1.end_date IS NULL OR a1.end_date >= NVL(p.publication_date, TO_DATE(p.publication_year || '-12-31', 'YYYY-MM-DD')))
JOIN affiliation a2
    ON a2.author_id = au2.author_id
   AND a2.start_date <= NVL(p.publication_date, TO_DATE(p.publication_year || '-12-31', 'YYYY-MM-DD'))
   AND (a2.end_date IS NULL OR a2.end_date >= NVL(p.publication_date, TO_DATE(p.publication_year || '-12-31', 'YYYY-MM-DD')))
JOIN institution i1
    ON i1.institution_id = LEAST(a1.institution_id, a2.institution_id)
JOIN institution i2
    ON i2.institution_id = GREATEST(a1.institution_id, a2.institution_id)
WHERE a1.institution_id <> a2.institution_id
GROUP BY
    LEAST(a1.institution_id, a2.institution_id),
    GREATEST(a1.institution_id, a2.institution_id),
    i1.institution_name,
    i2.institution_name;

CREATE OR REPLACE VIEW vw_keyword_research_trends AS
SELECT
    p.publication_year,
    k.keyword_id,
    k.keyword_name,
    COUNT(*) AS publication_count,
    ROUND(AVG(pk.relevance_score), 2) AS avg_relevance
FROM publication_keyword pk
JOIN publication p
    ON p.publication_id = pk.publication_id
JOIN keyword k
    ON k.keyword_id = pk.keyword_id
GROUP BY
    p.publication_year,
    k.keyword_id,
    k.keyword_name;
