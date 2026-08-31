-- Analytics query bank for the academic report and demo walkthrough.

-- 1. Citation count per publication
SELECT
    publication_id,
    title,
    publication_year,
    citation_count
FROM publication
ORDER BY citation_count DESC, publication_year DESC;

-- 2. h-index approximation per author
WITH ranked_publications AS (
    SELECT
        a.author_id,
        a.first_name || ' ' || a.last_name AS author_name,
        p.citation_count,
        ROW_NUMBER() OVER (
            PARTITION BY a.author_id
            ORDER BY p.citation_count DESC
        ) AS citation_rank
    FROM author a
    JOIN authorship au
        ON au.author_id = a.author_id
    JOIN publication p
        ON p.publication_id = au.publication_id
)
SELECT
    author_id,
    author_name,
    MAX(CASE WHEN citation_count >= citation_rank THEN citation_rank END) AS h_index
FROM ranked_publications
GROUP BY
    author_id,
    author_name
ORDER BY h_index DESC NULLS LAST, author_name;

-- 3. Cross-institution collaborations
SELECT
    institution_name_1,
    institution_name_2,
    joint_publication_count
FROM vw_institution_collaboration_stats
ORDER BY joint_publication_count DESC, institution_name_1, institution_name_2;

-- 4. Keyword-based research trends
SELECT
    publication_year,
    keyword_name,
    publication_count,
    avg_relevance
FROM vw_keyword_research_trends
ORDER BY publication_year, publication_count DESC, keyword_name;

-- 5. Publications per year
SELECT
    publication_year,
    COUNT(*) AS publications_count
FROM publication
GROUP BY publication_year
ORDER BY publication_year;

-- 6. Stored procedure demo: citation count
VARIABLE p_count NUMBER;
EXEC publication_analytics_pkg.get_publication_citation_count(1, :p_count);
PRINT p_count;

-- 7. Stored procedure demo: top authors
VARIABLE rc REFCURSOR;
EXEC publication_analytics_pkg.get_top_authors_by_publication_count(5, :rc);
PRINT rc;

-- 8. Stored procedure demo: co-author network
VARIABLE rc2 REFCURSOR;
EXEC publication_analytics_pkg.get_coauthor_network(1, :rc2);
PRINT rc2;
