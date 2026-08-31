# Research Publication Management and Analytics System

## Abstract

The Research Publication Management and Analytics System is a DBMS-focused academic application built around a highly normalized Oracle relational database for managing scholarly publications, authors, institutions, affiliations, citations, and keywords. The project emphasizes database design quality, integrity enforcement, advanced SQL analytics, PL/SQL programming, and live Java-to-Oracle connectivity through a Spring Boot backend. A lightweight React frontend exposes the major workflows required for demonstration: adding authors, adding publications, viewing publication records, and exploring analytics dashboards based on views, aggregate queries, stored procedures, and triggers.

## Problem Statement

Academic publication data is naturally relational and analytics-heavy. Real-world systems must handle many-to-many author-publication links, time-bound institutional affiliations, recursive citation networks, and reusable keyword vocabularies while preserving integrity and supporting fast analytical queries. The problem addressed by this project is to design a normalized Oracle schema and full-stack application that models these relationships cleanly, prevents inconsistent data, and supports meaningful research intelligence metrics such as citation counts, h-index approximation, collaboration analysis, and keyword trends.

## Objectives

1. Design a 3NF Oracle schema for research publication management.
2. Enforce integrity using primary keys, foreign keys, unique constraints, checks, and triggers.
3. Implement advanced SQL analytics using views and complex aggregate queries.
4. Expose PL/SQL procedures through a Java Spring Boot backend.
5. Deliver a basic but presentable frontend for CRUD and analytics demonstration.

## Normalization Summary

- **First Normal Form (1NF):** Repeating groups such as authors, keywords, institutions, and citations are separated into their own relations.
- **Second Normal Form (2NF):** Composite bridge tables (`AUTHORSHIP`, `PUBLICATION_KEYWORD`, `CITATION`) store only attributes fully dependent on their keys.
- **Third Normal Form (3NF):** Descriptive attributes are stored only in their home entities, and derived analytical values such as `citation_count` are maintained centrally for performance while remaining dependent only on `PUBLICATION`.

## ER Diagram

- Textual explanation: [ER_DIAGRAM.md](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/docs/ER_DIAGRAM.md)
- Mermaid diagram included in the ER document for report export.

## Relational Schema

- `AUTHOR(author_id PK, first_name, last_name, email UK, orcid UK, country_code, created_at)`
- `INSTITUTION(institution_id PK, institution_name, institution_type, country_code, city, website_url, created_at)`
- `PUBLICATION(publication_id PK, title, abstract, publication_year, publication_date, publication_type, venue_name, doi UK, isbn UK, language_code, citation_count, created_at)`
- `AUTHORSHIP(publication_id PK/FK, author_id PK/FK, author_order, corresponding_author, contribution_note, created_at)`
- `AFFILIATION(affiliation_id PK, author_id FK, institution_id FK, start_date, end_date, role_title, is_primary_affiliation, created_at)`
- `KEYWORD(keyword_id PK, keyword_name, normalized_keyword UK, created_at)`
- `PUBLICATION_KEYWORD(publication_id PK/FK, keyword_id PK/FK, relevance_score, created_at)`
- `CITATION(citing_publication_id PK/FK, cited_publication_id PK/FK, citation_context, created_at)`

## SQL Script Inventory

- Schema: [01_schema.sql](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/sql/01_schema.sql)
- Indexes: [02_indexes.sql](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/sql/02_indexes.sql)
- Sample data: [03_seed_data.sql](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/sql/03_seed_data.sql)
- Views: [04_views.sql](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/sql/04_views.sql)
- Procedures: [05_procedures.sql](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/sql/05_procedures.sql)
- Triggers: [06_triggers.sql](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/sql/06_triggers.sql)
- Analytics queries: [07_analytics_queries.sql](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/sql/07_analytics_queries.sql)

## Advanced Database Features

### Views

- `vw_top_cited_publications` ranks highly cited publications.
- `vw_author_impact_metrics` reports publication count, total citations, and h-index approximation.
- `vw_institution_collaboration_stats` captures cross-institution joint publications.
- `vw_keyword_research_trends` shows keyword popularity by year.

### PL/SQL Procedures

- `get_publication_citation_count` returns the citation count of a selected paper.
- `get_top_authors_by_publication_count` returns a ranked author list as a ref cursor.
- `get_coauthor_network` returns the co-author network of a selected author.

### Triggers

- `trg_sync_citation_count` automatically updates `publication.citation_count` whenever a citation is inserted or deleted.
- `trg_validate_affiliation_dates` validates date order and prevents overlapping author-institution affiliation periods.
- `trg_prevent_self_citation` blocks invalid self-citations.

## Frontend and UI Screens

- Dashboard mockup: [dashboard-mockup.svg](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/docs/screenshots/dashboard-mockup.svg)
- Add author mockup: [add-author-mockup.svg](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/docs/screenshots/add-author-mockup.svg)
- Add publication mockup: [add-publication-mockup.svg](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/docs/screenshots/add-publication-mockup.svg)
- Analytics mockup: [analytics-mockup.svg](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/docs/screenshots/analytics-mockup.svg)

## Java Integration Explanation

The backend uses Spring Boot with `JdbcTemplate` for direct Oracle interaction. Sequence-based key generation keeps insert logic explicit and Oracle-friendly. REST APIs are provided for author creation, publication creation, publication listing, citation listing, and analytics retrieval. Stored procedures are executed through JDBC `CallableStatement` objects, including Oracle ref cursor handling for ranked author lists and co-author network results. This architecture demonstrates end-to-end database connectivity while keeping the academic focus on SQL and PL/SQL rather than heavy ORM abstraction.

## Demo Walkthrough

1. Run the Oracle scripts from `sql/00_run_all.sql`.
2. Start the Spring Boot backend and confirm `/api/reference/health`.
3. Open the frontend and add a new author with an affiliation.
4. Add a new publication with authors, keywords, and citations.
5. Open the publication page to show recursive citation records.
6. Open the analytics dashboard to demonstrate views and stored-procedure-backed results.
7. Execute `sql/07_analytics_queries.sql` in SQL*Plus or SQL Developer for direct DBMS proof.

## References

1. Oracle Database SQL Language Reference.
2. Oracle PL/SQL Language Reference.
3. Spring Boot Reference Documentation.
4. JDBC API Documentation.
