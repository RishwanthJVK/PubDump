-- Research Publication Management and Analytics System
-- Fully normalized Oracle schema designed to satisfy 3NF requirements.

CREATE SEQUENCE seq_author START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_institution START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_publication START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_affiliation START WITH 1 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_keyword START WITH 1 INCREMENT BY 1 NOCACHE;

CREATE TABLE author (
    author_id NUMBER PRIMARY KEY,
    first_name VARCHAR2(100 CHAR) NOT NULL,
    last_name VARCHAR2(100 CHAR) NOT NULL,
    email VARCHAR2(255 CHAR),
    orcid VARCHAR2(19 CHAR),
    country_code CHAR(2 CHAR),
    created_at TIMESTAMP DEFAULT SYSTIMESTAMP NOT NULL,
    CONSTRAINT uq_author_email UNIQUE (email),
    CONSTRAINT uq_author_orcid UNIQUE (orcid),
    CONSTRAINT chk_author_email CHECK (email IS NULL OR REGEXP_LIKE(email, '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
    CONSTRAINT chk_author_orcid CHECK (orcid IS NULL OR REGEXP_LIKE(orcid, '^[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9X]{4}$')),
    CONSTRAINT chk_author_country CHECK (country_code IS NULL OR REGEXP_LIKE(country_code, '^[A-Z]{2}$'))
);

CREATE TABLE institution (
    institution_id NUMBER PRIMARY KEY,
    institution_name VARCHAR2(255 CHAR) NOT NULL,
    institution_type VARCHAR2(40 CHAR) NOT NULL,
    country_code CHAR(2 CHAR) NOT NULL,
    city VARCHAR2(120 CHAR),
    website_url VARCHAR2(500 CHAR),
    created_at TIMESTAMP DEFAULT SYSTIMESTAMP NOT NULL,
    CONSTRAINT uq_institution_name UNIQUE (institution_name, country_code, city),
    CONSTRAINT chk_institution_type CHECK (
        institution_type IN ('UNIVERSITY', 'RESEARCH_CENTER', 'LAB', 'INDUSTRY', 'GOVERNMENT', 'OTHER')
    ),
    CONSTRAINT chk_institution_country CHECK (REGEXP_LIKE(country_code, '^[A-Z]{2}$'))
);

CREATE TABLE publication (
    publication_id NUMBER PRIMARY KEY,
    title VARCHAR2(500 CHAR) NOT NULL,
    abstract CLOB,
    publication_year NUMBER(4) NOT NULL,
    publication_date DATE,
    publication_type VARCHAR2(40 CHAR) NOT NULL,
    venue_name VARCHAR2(255 CHAR),
    doi VARCHAR2(255 CHAR),
    isbn VARCHAR2(20 CHAR),
    language_code VARCHAR2(10 CHAR) DEFAULT 'en' NOT NULL,
    citation_count NUMBER DEFAULT 0 NOT NULL,
    created_at TIMESTAMP DEFAULT SYSTIMESTAMP NOT NULL,
    CONSTRAINT uq_publication_doi UNIQUE (doi),
    CONSTRAINT uq_publication_isbn UNIQUE (isbn),
    CONSTRAINT chk_publication_year CHECK (publication_year BETWEEN 1900 AND 2100),
    CONSTRAINT chk_publication_type CHECK (
        publication_type IN ('JOURNAL', 'CONFERENCE', 'BOOK', 'THESIS', 'REPORT', 'PREPRINT', 'OTHER')
    ),
    CONSTRAINT chk_publication_date CHECK (
        publication_date IS NULL OR EXTRACT(YEAR FROM publication_date) = publication_year
    ),
    CONSTRAINT chk_citation_count CHECK (citation_count >= 0)
);

CREATE TABLE authorship (
    publication_id NUMBER NOT NULL,
    author_id NUMBER NOT NULL,
    author_order NUMBER(3) NOT NULL,
    corresponding_author CHAR(1 CHAR) DEFAULT 'N' NOT NULL,
    contribution_note VARCHAR2(255 CHAR),
    created_at TIMESTAMP DEFAULT SYSTIMESTAMP NOT NULL,
    CONSTRAINT pk_authorship PRIMARY KEY (publication_id, author_id),
    CONSTRAINT fk_authorship_publication FOREIGN KEY (publication_id) REFERENCES publication(publication_id),
    CONSTRAINT fk_authorship_author FOREIGN KEY (author_id) REFERENCES author(author_id),
    CONSTRAINT uq_authorship_order UNIQUE (publication_id, author_order),
    CONSTRAINT chk_authorship_order CHECK (author_order > 0),
    CONSTRAINT chk_corresponding_author CHECK (corresponding_author IN ('Y', 'N'))
);

CREATE TABLE affiliation (
    affiliation_id NUMBER PRIMARY KEY,
    author_id NUMBER NOT NULL,
    institution_id NUMBER NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    role_title VARCHAR2(150 CHAR),
    is_primary_affiliation CHAR(1 CHAR) DEFAULT 'Y' NOT NULL,
    created_at TIMESTAMP DEFAULT SYSTIMESTAMP NOT NULL,
    CONSTRAINT fk_affiliation_author FOREIGN KEY (author_id) REFERENCES author(author_id),
    CONSTRAINT fk_affiliation_institution FOREIGN KEY (institution_id) REFERENCES institution(institution_id),
    CONSTRAINT uq_affiliation UNIQUE (author_id, institution_id, start_date),
    CONSTRAINT chk_affiliation_dates CHECK (end_date IS NULL OR end_date >= start_date),
    CONSTRAINT chk_primary_affiliation CHECK (is_primary_affiliation IN ('Y', 'N'))
);

CREATE TABLE keyword (
    keyword_id NUMBER PRIMARY KEY,
    keyword_name VARCHAR2(150 CHAR) NOT NULL,
    normalized_keyword VARCHAR2(150 CHAR) NOT NULL,
    created_at TIMESTAMP DEFAULT SYSTIMESTAMP NOT NULL,
    CONSTRAINT uq_keyword_name UNIQUE (normalized_keyword)
);

CREATE TABLE publication_keyword (
    publication_id NUMBER NOT NULL,
    keyword_id NUMBER NOT NULL,
    relevance_score NUMBER(5,2) DEFAULT 1 NOT NULL,
    created_at TIMESTAMP DEFAULT SYSTIMESTAMP NOT NULL,
    CONSTRAINT pk_publication_keyword PRIMARY KEY (publication_id, keyword_id),
    CONSTRAINT fk_publication_keyword_pub FOREIGN KEY (publication_id) REFERENCES publication(publication_id),
    CONSTRAINT fk_publication_keyword_keyword FOREIGN KEY (keyword_id) REFERENCES keyword(keyword_id),
    CONSTRAINT chk_keyword_relevance CHECK (relevance_score BETWEEN 0 AND 100)
);

CREATE TABLE citation (
    citing_publication_id NUMBER NOT NULL,
    cited_publication_id NUMBER NOT NULL,
    citation_context VARCHAR2(1000 CHAR),
    created_at TIMESTAMP DEFAULT SYSTIMESTAMP NOT NULL,
    CONSTRAINT pk_citation PRIMARY KEY (citing_publication_id, cited_publication_id),
    CONSTRAINT fk_citation_citing FOREIGN KEY (citing_publication_id) REFERENCES publication(publication_id),
    CONSTRAINT fk_citation_cited FOREIGN KEY (cited_publication_id) REFERENCES publication(publication_id)
);
