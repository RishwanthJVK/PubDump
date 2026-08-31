-- Sample data for demonstration, analytics, and trigger/procedure execution.

INSERT INTO institution (institution_id, institution_name, institution_type, country_code, city, website_url) VALUES
    (seq_institution.NEXTVAL, 'Massachusetts Institute of Technology', 'UNIVERSITY', 'US', 'Cambridge', 'https://www.mit.edu');
INSERT INTO institution (institution_id, institution_name, institution_type, country_code, city, website_url) VALUES
    (seq_institution.NEXTVAL, 'Stanford University', 'UNIVERSITY', 'US', 'Stanford', 'https://www.stanford.edu');
INSERT INTO institution (institution_id, institution_name, institution_type, country_code, city, website_url) VALUES
    (seq_institution.NEXTVAL, 'University of Oxford', 'UNIVERSITY', 'GB', 'Oxford', 'https://www.ox.ac.uk');
INSERT INTO institution (institution_id, institution_name, institution_type, country_code, city, website_url) VALUES
    (seq_institution.NEXTVAL, 'National University of Singapore', 'UNIVERSITY', 'SG', 'Singapore', 'https://www.nus.edu.sg');
INSERT INTO institution (institution_id, institution_name, institution_type, country_code, city, website_url) VALUES
    (seq_institution.NEXTVAL, 'Google Research', 'INDUSTRY', 'US', 'Mountain View', 'https://research.google');

INSERT INTO author (author_id, first_name, last_name, email, orcid, country_code) VALUES
    (seq_author.NEXTVAL, 'Alice', 'Morgan', 'alice.morgan@mit.edu', '0000-0001-2345-6789', 'US');
INSERT INTO author (author_id, first_name, last_name, email, orcid, country_code) VALUES
    (seq_author.NEXTVAL, 'Brian', 'Lee', 'brian.lee@stanford.edu', '0000-0002-3456-7890', 'US');
INSERT INTO author (author_id, first_name, last_name, email, orcid, country_code) VALUES
    (seq_author.NEXTVAL, 'Chloe', 'Patel', 'chloe.patel@ox.ac.uk', '0000-0003-4567-8901', 'GB');
INSERT INTO author (author_id, first_name, last_name, email, orcid, country_code) VALUES
    (seq_author.NEXTVAL, 'Daniel', 'Tan', 'daniel.tan@nus.edu.sg', '0000-0004-5678-9012', 'SG');
INSERT INTO author (author_id, first_name, last_name, email, orcid, country_code) VALUES
    (seq_author.NEXTVAL, 'Elena', 'Garcia', 'elena.garcia@google.com', '0000-0005-6789-0123', 'US');
INSERT INTO author (author_id, first_name, last_name, email, orcid, country_code) VALUES
    (seq_author.NEXTVAL, 'Farhan', 'Iqbal', 'farhan.iqbal@ox.ac.uk', '0000-0006-7890-1234', 'GB');

INSERT INTO affiliation (affiliation_id, author_id, institution_id, start_date, end_date, role_title, is_primary_affiliation) VALUES
    (seq_affiliation.NEXTVAL, 1, 1, DATE '2018-01-01', NULL, 'Associate Professor', 'Y');
INSERT INTO affiliation (affiliation_id, author_id, institution_id, start_date, end_date, role_title, is_primary_affiliation) VALUES
    (seq_affiliation.NEXTVAL, 2, 2, DATE '2019-08-01', NULL, 'Assistant Professor', 'Y');
INSERT INTO affiliation (affiliation_id, author_id, institution_id, start_date, end_date, role_title, is_primary_affiliation) VALUES
    (seq_affiliation.NEXTVAL, 3, 3, DATE '2017-04-01', NULL, 'Research Fellow', 'Y');
INSERT INTO affiliation (affiliation_id, author_id, institution_id, start_date, end_date, role_title, is_primary_affiliation) VALUES
    (seq_affiliation.NEXTVAL, 4, 4, DATE '2020-01-15', NULL, 'Senior Lecturer', 'Y');
INSERT INTO affiliation (affiliation_id, author_id, institution_id, start_date, end_date, role_title, is_primary_affiliation) VALUES
    (seq_affiliation.NEXTVAL, 5, 5, DATE '2021-06-01', NULL, 'Research Scientist', 'Y');
INSERT INTO affiliation (affiliation_id, author_id, institution_id, start_date, end_date, role_title, is_primary_affiliation) VALUES
    (seq_affiliation.NEXTVAL, 5, 2, DATE '2018-01-01', DATE '2021-05-31', 'Postdoctoral Researcher', 'N');
INSERT INTO affiliation (affiliation_id, author_id, institution_id, start_date, end_date, role_title, is_primary_affiliation) VALUES
    (seq_affiliation.NEXTVAL, 6, 3, DATE '2022-01-10', NULL, 'Doctoral Researcher', 'Y');

INSERT INTO publication (publication_id, title, abstract, publication_year, publication_date, publication_type, venue_name, doi, language_code, citation_count) VALUES
    (seq_publication.NEXTVAL, 'Graph-Aware Citation Modeling for Research Discovery', 'A graph-based method for identifying influential citation paths across academic corpora.', 2021, DATE '2021-03-10', 'JOURNAL', 'Journal of Scholarly Data Science', '10.1000/jsds.2021.001', 'en', 0);
INSERT INTO publication (publication_id, title, abstract, publication_year, publication_date, publication_type, venue_name, doi, language_code, citation_count) VALUES
    (seq_publication.NEXTVAL, 'Temporal Affiliation Mining in Global Research Networks', 'A temporal analytics framework for modeling author movement between institutions.', 2022, DATE '2022-06-18', 'CONFERENCE', 'International Conference on Research Analytics', '10.1000/icra.2022.014', 'en', 0);
INSERT INTO publication (publication_id, title, abstract, publication_year, publication_date, publication_type, venue_name, doi, language_code, citation_count) VALUES
    (seq_publication.NEXTVAL, 'Keyword Trend Forecasting with Publication Graph Embeddings', 'Forecasting keyword growth through publication graph embeddings and yearly topic shifts.', 2023, DATE '2023-09-05', 'JOURNAL', 'Knowledge Systems Review', '10.1000/ksr.2023.022', 'en', 0);
INSERT INTO publication (publication_id, title, abstract, publication_year, publication_date, publication_type, venue_name, doi, language_code, citation_count) VALUES
    (seq_publication.NEXTVAL, 'Cross-Institution Collaboration Signals in AI Research', 'An empirical study of collaboration strength, citation gain, and institutional diversity.', 2024, DATE '2024-02-20', 'REPORT', 'Open Science Collaboration Lab', '10.1000/oscl.2024.007', 'en', 0);
INSERT INTO publication (publication_id, title, abstract, publication_year, publication_date, publication_type, venue_name, doi, language_code, citation_count) VALUES
    (seq_publication.NEXTVAL, 'Benchmarking Publication Impact Metrics Across Disciplines', 'A benchmarking study comparing citation-derived impact indicators across disciplines.', 2024, DATE '2024-11-12', 'PREPRINT', 'arXiv', '10.1000/arxiv.2024.1112', 'en', 0);
INSERT INTO publication (publication_id, title, abstract, publication_year, publication_date, publication_type, venue_name, doi, language_code, citation_count) VALUES
    (seq_publication.NEXTVAL, 'Explainable Research Knowledge Graphs for University Strategy', 'A university-scale knowledge graph architecture for explainable research planning.', 2025, DATE '2025-01-24', 'JOURNAL', 'Decision Intelligence in Academia', '10.1000/dia.2025.003', 'en', 0);
INSERT INTO publication (publication_id, title, abstract, publication_year, publication_date, publication_type, venue_name, doi, language_code, citation_count) VALUES
    (seq_publication.NEXTVAL, 'Large-Scale Academic Trend Mining with Hybrid Scientometrics', 'Combines citation analytics, keyword momentum, and author mobility signals for institutional strategy.', 2025, DATE '2025-08-16', 'CONFERENCE', 'World Congress on Research Informatics', '10.1000/wcri.2025.0816', 'en', 0);

INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (1, 1, 1, 'Y', 'Graph modeling lead');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (1, 2, 2, 'N', 'Citation evaluation');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (2, 3, 1, 'Y', 'Temporal model design');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (2, 1, 2, 'N', 'Institutional analytics');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (2, 4, 3, 'N', 'Data preparation');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (3, 2, 1, 'Y', 'Embedding architecture');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (3, 5, 2, 'N', 'Trend forecasting');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (4, 4, 1, 'Y', 'Collaboration analysis');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (4, 2, 2, 'N', 'AI research data curation');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (4, 5, 3, 'N', 'Industry benchmarking');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (5, 5, 1, 'Y', 'Impact metrics design');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (5, 3, 2, 'N', 'Comparative analysis');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (6, 1, 1, 'Y', 'Knowledge graph design');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (6, 4, 2, 'N', 'Decision support evaluation');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (6, 5, 3, 'N', 'Explainability workflows');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (7, 6, 1, 'Y', 'Hybrid metric formulation');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (7, 2, 2, 'N', 'Scientometric validation');
INSERT INTO authorship (publication_id, author_id, author_order, corresponding_author, contribution_note) VALUES (7, 3, 3, 'N', 'Case study evaluation');

INSERT INTO keyword (keyword_id, keyword_name, normalized_keyword) VALUES (seq_keyword.NEXTVAL, 'citation analysis', 'citation analysis');
INSERT INTO keyword (keyword_id, keyword_name, normalized_keyword) VALUES (seq_keyword.NEXTVAL, 'knowledge graphs', 'knowledge graphs');
INSERT INTO keyword (keyword_id, keyword_name, normalized_keyword) VALUES (seq_keyword.NEXTVAL, 'research analytics', 'research analytics');
INSERT INTO keyword (keyword_id, keyword_name, normalized_keyword) VALUES (seq_keyword.NEXTVAL, 'institutional collaboration', 'institutional collaboration');
INSERT INTO keyword (keyword_id, keyword_name, normalized_keyword) VALUES (seq_keyword.NEXTVAL, 'trend forecasting', 'trend forecasting');
INSERT INTO keyword (keyword_id, keyword_name, normalized_keyword) VALUES (seq_keyword.NEXTVAL, 'graph embeddings', 'graph embeddings');
INSERT INTO keyword (keyword_id, keyword_name, normalized_keyword) VALUES (seq_keyword.NEXTVAL, 'scientometrics', 'scientometrics');
INSERT INTO keyword (keyword_id, keyword_name, normalized_keyword) VALUES (seq_keyword.NEXTVAL, 'author mobility', 'author mobility');

INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (1, 1, 97.50);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (1, 2, 88.00);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (1, 3, 90.25);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (2, 3, 95.00);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (2, 4, 92.10);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (2, 8, 89.25);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (3, 5, 96.40);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (3, 6, 93.30);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (3, 3, 85.50);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (4, 4, 98.00);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (4, 7, 91.75);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (5, 1, 83.10);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (5, 7, 94.25);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (6, 2, 96.80);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (6, 3, 87.45);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (6, 4, 82.95);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (7, 7, 96.20);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (7, 8, 91.40);
INSERT INTO publication_keyword (publication_id, keyword_id, relevance_score) VALUES (7, 3, 90.00);

INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (2, 1, 'Builds on citation-path extraction for temporal analytics.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (3, 1, 'Extends graph-aware citation modeling with embedding methods.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (3, 2, 'Adopts temporal affiliation features for forecasting.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (4, 1, 'Uses citation modeling as a baseline for collaboration analysis.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (4, 2, 'Incorporates temporal affiliation evidence.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (4, 3, 'Compares collaboration trends with keyword forecasting.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (5, 1, 'Benchmarks graph-based impact metrics against earlier work.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (5, 3, 'Evaluates forecasting-aware citation indicators.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (5, 4, 'Uses cross-institution collaboration metrics in evaluation.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (6, 1, 'Knowledge graph reasoning reuses prior citation graph structures.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (6, 2, 'Temporal affiliation logic informs institutional recommendations.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (6, 4, 'Collaboration signals are integrated into strategic planning.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (6, 5, 'Impact metric benchmarking informs explainability design.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (7, 1, 'Uses graph-aware citation baselines for hybrid analysis.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (7, 2, 'Extends temporal affiliation modeling.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (7, 3, 'Integrates keyword trend embeddings.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (7, 4, 'Benchmarks collaboration analytics.');
INSERT INTO citation (citing_publication_id, cited_publication_id, citation_context) VALUES (7, 6, 'Adopts explainable knowledge graph representations.');

UPDATE publication p
SET citation_count = (
    SELECT COUNT(*)
    FROM citation c
    WHERE c.cited_publication_id = p.publication_id
);

COMMIT;
