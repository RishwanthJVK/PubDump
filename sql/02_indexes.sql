-- Performance-oriented secondary indexes for join-heavy analytics workloads.

CREATE INDEX idx_publication_year ON publication(publication_year);
CREATE INDEX idx_publication_type ON publication(publication_type);
CREATE INDEX idx_publication_citation_count ON publication(citation_count DESC);

CREATE INDEX idx_authorship_author ON authorship(author_id);
CREATE INDEX idx_authorship_publication_order ON authorship(publication_id, author_order);

CREATE INDEX idx_affiliation_author_dates ON affiliation(author_id, start_date, end_date);
CREATE INDEX idx_affiliation_institution ON affiliation(institution_id);

CREATE INDEX idx_citation_cited ON citation(cited_publication_id);
CREATE INDEX idx_citation_created_at ON citation(created_at);

CREATE INDEX idx_keyword_normalized ON keyword(normalized_keyword);
CREATE INDEX idx_publication_keyword_keyword ON publication_keyword(keyword_id);
