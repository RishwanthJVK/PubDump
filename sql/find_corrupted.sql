-- Check ORCIDs that don't match the pattern
SELECT author_id, orcid FROM author
WHERE orcid IS NOT NULL 
  AND NOT REGEXP_LIKE(orcid, '^[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9X]{4}$');

-- Check DOIs (basic check, usually start with 10.)
SELECT publication_id, doi FROM publication
WHERE doi IS NOT NULL 
  AND NOT REGEXP_LIKE(doi, '^10\..+');
