-- PL/SQL package exposing analytics-oriented procedures for Java integration.

CREATE OR REPLACE PACKAGE publication_analytics_pkg AS
    PROCEDURE get_publication_citation_count (
        p_publication_id IN NUMBER,
        p_citation_count OUT NUMBER
    );

    PROCEDURE get_top_authors_by_publication_count (
        p_limit IN NUMBER,
        p_result OUT SYS_REFCURSOR
    );

    PROCEDURE get_coauthor_network (
        p_author_id IN NUMBER,
        p_result OUT SYS_REFCURSOR
    );
END publication_analytics_pkg;
/

CREATE OR REPLACE PACKAGE BODY publication_analytics_pkg AS
    PROCEDURE get_publication_citation_count (
        p_publication_id IN NUMBER,
        p_citation_count OUT NUMBER
    ) AS
    BEGIN
        SELECT citation_count
        INTO p_citation_count
        FROM publication
        WHERE publication_id = p_publication_id;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            p_citation_count := 0;
    END get_publication_citation_count;

    PROCEDURE get_top_authors_by_publication_count (
        p_limit IN NUMBER,
        p_result OUT SYS_REFCURSOR
    ) AS
    BEGIN
        OPEN p_result FOR
            SELECT *
            FROM (
                SELECT
                    a.author_id,
                    a.first_name || ' ' || a.last_name AS author_name,
                    COUNT(au.publication_id) AS publication_count,
                    NVL(SUM(p.citation_count), 0) AS total_citations
                FROM author a
                LEFT JOIN authorship au
                    ON au.author_id = a.author_id
                LEFT JOIN publication p
                    ON p.publication_id = au.publication_id
                GROUP BY
                    a.author_id,
                    a.first_name,
                    a.last_name
                ORDER BY publication_count DESC, total_citations DESC, author_name
            )
            WHERE ROWNUM <= NVL(p_limit, 10);
    END get_top_authors_by_publication_count;

    PROCEDURE get_coauthor_network (
        p_author_id IN NUMBER,
        p_result OUT SYS_REFCURSOR
    ) AS
    BEGIN
        OPEN p_result FOR
            SELECT
                co.author_id AS coauthor_id,
                co.first_name || ' ' || co.last_name AS coauthor_name,
                COUNT(DISTINCT a1.publication_id) AS collaboration_count,
                LISTAGG(p.title, '; ') WITHIN GROUP (ORDER BY p.publication_year DESC, p.title) AS shared_publications
            FROM authorship a1
            JOIN authorship a2
                ON a1.publication_id = a2.publication_id
               AND a2.author_id <> a1.author_id
            JOIN author co
                ON co.author_id = a2.author_id
            JOIN publication p
                ON p.publication_id = a1.publication_id
            WHERE a1.author_id = p_author_id
            GROUP BY
                co.author_id,
                co.first_name,
                co.last_name
            ORDER BY collaboration_count DESC, coauthor_name;
    END get_coauthor_network;
END publication_analytics_pkg;
/
