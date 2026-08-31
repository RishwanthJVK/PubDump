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

COMMIT;
EXIT;
