# ER Diagram

## Textual ER Description

- `Author` stores researcher identity attributes such as name, email, ORCID, and country.
- `Institution` stores universities, labs, research centers, and industry organizations.
- `Publication` stores scholarly outputs including title, type, venue, year, DOI, and derived `citation_count`.
- `Authorship` resolves the many-to-many relationship between `Author` and `Publication` and records author order plus corresponding-author status.
- `Affiliation` resolves the many-to-many relationship between `Author` and `Institution` and adds time-bound attributes `start_date`, `end_date`, and `role_title`.
- `Keyword` stores reusable research topics in normalized form.
- `Publication_Keyword` resolves the many-to-many relationship between `Publication` and `Keyword` with a `relevance_score`.
- `Citation` models the recursive relationship where one publication cites another publication.

## Mermaid ER Diagram

```mermaid
erDiagram
    AUTHOR ||--o{ AUTHORSHIP : writes
    PUBLICATION ||--o{ AUTHORSHIP : has
    AUTHOR ||--o{ AFFILIATION : holds
    INSTITUTION ||--o{ AFFILIATION : hosts
    PUBLICATION ||--o{ PUBLICATION_KEYWORD : tagged_with
    KEYWORD ||--o{ PUBLICATION_KEYWORD : describes
    PUBLICATION ||--o{ CITATION : cites_from
    PUBLICATION ||--o{ CITATION : cites_to

    AUTHOR {
        number author_id PK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar orcid UK
        char country_code
    }

    INSTITUTION {
        number institution_id PK
        varchar institution_name
        varchar institution_type
        char country_code
        varchar city
    }

    PUBLICATION {
        number publication_id PK
        varchar title
        clob abstract
        number publication_year
        date publication_date
        varchar publication_type
        varchar venue_name
        varchar doi UK
        number citation_count
    }

    AUTHORSHIP {
        number publication_id PK, FK
        number author_id PK, FK
        number author_order
        char corresponding_author
        varchar contribution_note
    }

    AFFILIATION {
        number affiliation_id PK
        number author_id FK
        number institution_id FK
        date start_date
        date end_date
        varchar role_title
    }

    KEYWORD {
        number keyword_id PK
        varchar keyword_name
        varchar normalized_keyword UK
    }

    PUBLICATION_KEYWORD {
        number publication_id PK, FK
        number keyword_id PK, FK
        number relevance_score
    }

    CITATION {
        number citing_publication_id PK, FK
        number cited_publication_id PK, FK
        varchar citation_context
    }
```
