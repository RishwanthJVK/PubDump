-- Add pdf_url column to publication table (if it doesn't exist)
ALTER TABLE publication ADD (pdf_url VARCHAR2(500) DEFAULT 'blank.pdf');

-- Update all existing publications to have a blank pdf reference
UPDATE publication SET pdf_url = 'blank.pdf' WHERE pdf_url IS NULL;

COMMIT;
EXIT;
