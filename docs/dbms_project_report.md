# DBMS Project Report: Research Publication Management and Analytics System

This report summarizes the core database components and connectivity implementation of the project based on the schema and application source code.

---

## 1. Database Connectivity

The application connects to an **Oracle Database** using Java Spring Boot's JDBC starter. The connectivity is managed through the `application.properties` configuration file, utilizing the `ojdbc11` driver.

**Connection Configuration** (`application.properties`):
```properties
spring.datasource.url=${DB_URL:jdbc:oracle:thin:@localhost:1521/XEPDB1}
spring.datasource.username=${DB_USERNAME:system}
spring.datasource.password=${DB_PASSWORD:dbs123}
spring.datasource.driver-class-name=oracle.jdbc.OracleDriver
```

Through Spring Boot's dependency injection (`spring-boot-starter-jdbc`), database connections are automatically pooled and managed, exposing a `JdbcTemplate` to the backend repository layer to securely execute the SQL statements and procedures listed below.

---

## 2. Basic Queries

These queries perform standard filtering, aggregation, and sorting directly from the tables.

**Q1: Publications per Year (Aggregation)**
```sql
SELECT
    publication_year,
    COUNT(*) AS publications_count
FROM publication
GROUP BY publication_year
ORDER BY publication_year;
```

**Q2: Discover Citation Counts per Publication**
```sql
SELECT
    publication_id,
    title,
    publication_year,
    citation_count
FROM publication
ORDER BY citation_count DESC, publication_year DESC;
```

---

## 3. Complex Queries

Complex queries in this project utilize Common Table Expressions (CTEs), multi-table JOINs, and Advanced Window Functions.

**Q3: Author h-index Approximation**
This query uses a Window Function (`ROW_NUMBER() OVER`) grouped by authors along with a `WITH` clause to determine an author's h-index score.
```sql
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
    JOIN authorship au ON au.author_id = a.author_id
    JOIN publication p ON p.publication_id = au.publication_id
)
SELECT
    author_id,
    author_name,
    MAX(CASE WHEN citation_count >= citation_rank THEN citation_rank END) AS h_index
FROM ranked_publications
GROUP BY author_id, author_name
ORDER BY h_index DESC NULLS LAST, author_name;
```

---

## 4. Stored Procedures (PL/SQL)

The project encapsulates its core analytical functions into a structured Oracle package called `publication_analytics_pkg`. 

### A) `get_top_authors_by_publication_count`
Fetches a dynamically limited leaderboard of authors depending on how many papers they have been associated with.
```sql
PROCEDURE get_top_authors_by_publication_count (
    p_limit IN NUMBER,
    p_result OUT SYS_REFCURSOR
) AS
BEGIN
    OPEN p_result FOR
        SELECT * FROM (
            SELECT
                a.author_id,
                a.first_name || ' ' || a.last_name AS author_name,
                COUNT(au.publication_id) AS publication_count,
                NVL(SUM(p.citation_count), 0) AS total_citations
            FROM author a
            LEFT JOIN authorship au ON au.author_id = a.author_id
            LEFT JOIN publication p ON p.publication_id = au.publication_id
            GROUP BY a.author_id, a.first_name, a.last_name
            ORDER BY publication_count DESC, total_citations DESC, author_name
        )
        WHERE ROWNUM <= NVL(p_limit, 10);
END;
```

### B) `get_coauthor_network`
A complex network analysis procedure that returns a cursor containing all authors who have collaborated with a specific target author, along with the specific publications they share in common.
```sql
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
        JOIN authorship a2 ON a1.publication_id = a2.publication_id AND a2.author_id <> a1.author_id
        JOIN author co ON co.author_id = a2.author_id
        JOIN publication p ON p.publication_id = a1.publication_id
        WHERE a1.author_id = p_author_id
        GROUP BY co.author_id, co.first_name, co.last_name
        ORDER BY collaboration_count DESC, coauthor_name;
END;
```

---

## 5. Triggers

The system relies heavily on declarative triggers to enforce complex business constraints and automate data synchronization that cannot safely be handled via standard `CHECK` constraints. 

**Trigger 1: `trg_validate_affiliation_dates` (Data Integrity)**
Prevents an author from having overlapping affiliation periods with the same institution, and ensures an `end_date` does not precede a `start_date`.
```sql
CREATE OR REPLACE TRIGGER trg_validate_affiliation_dates
    BEFORE INSERT OR UPDATE ON affiliation
    FOR EACH ROW
DECLARE
    v_overlap_count NUMBER;
BEGIN
    IF :NEW.end_date IS NOT NULL AND :NEW.end_date < :NEW.start_date THEN
        RAISE_APPLICATION_ERROR(-20001, 'Affiliation end date cannot be earlier than start date.');
    END IF;

    SELECT COUNT(*) INTO v_overlap_count FROM affiliation a
    WHERE a.author_id = :NEW.author_id AND a.institution_id = :NEW.institution_id
      AND a.affiliation_id <> NVL(:NEW.affiliation_id, -1)
      AND :NEW.start_date <= NVL(a.end_date, DATE '9999-12-31')
      AND NVL(:NEW.end_date, DATE '9999-12-31') >= a.start_date;

    IF v_overlap_count > 0 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Overlapping affiliation periods are not allowed.');
    END IF;
END;
```

**Trigger 2: `trg_prevent_self_citation` (Logic Validation)**
A before-insert block that strictly enforces academics cannot inflate their metrics by having a publication cite itself.
```sql
CREATE OR REPLACE TRIGGER trg_prevent_self_citation
    BEFORE INSERT OR UPDATE ON citation
    FOR EACH ROW
BEGIN
    IF :NEW.citing_publication_id = :NEW.cited_publication_id THEN
        RAISE_APPLICATION_ERROR(-20003, 'A publication cannot cite itself.');
    END IF;
END;
```

**Trigger 3: `trg_sync_citation_count` (Task Automation)**
Automatically keeps the materialized `citation_count` column inside the `publication` table synchronized whenever a new record is added to or deleted from the `citation` relationship table.
```sql
CREATE OR REPLACE TRIGGER trg_sync_citation_count
    AFTER INSERT OR DELETE ON citation
    FOR EACH ROW
BEGIN
    IF INSERTING THEN
        UPDATE publication SET citation_count = citation_count + 1 WHERE publication_id = :NEW.cited_publication_id;
    ELSIF DELETING THEN
        UPDATE publication SET citation_count = GREATEST(citation_count - 1, 0) WHERE publication_id = :OLD.cited_publication_id;
    END IF;
END;
```
