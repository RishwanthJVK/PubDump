-- Rename pdf_url to link or add link if pdf_url doesn't exist
ALTER TABLE publication ADD (link VARCHAR2(1000));
UPDATE publication SET link = pdf_url WHERE pdf_url IS NOT NULL;
ALTER TABLE publication DROP COLUMN pdf_url;

COMMIT;
EXIT;
