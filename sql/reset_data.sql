-- Full Data Reset
-- Deleting data in reverse dependency order

-- 1. Junction and leaf tables
DELETE FROM citation;
DELETE FROM publication_keyword;
DELETE FROM keyword;
DELETE FROM authorship;
DELETE FROM affiliation;

-- 2. Core tables
DELETE FROM publication;
DELETE FROM app_user;
DELETE FROM author;
DELETE FROM institution;

-- 3. Reset Sequences
PURGE RECYCLEBIN;

DECLARE
  PROCEDURE reset_seq(p_seq_name IN VARCHAR2) IS
  BEGIN
    EXECUTE IMMEDIATE 'DROP SEQUENCE ' || p_seq_name;
    EXECUTE IMMEDIATE 'CREATE SEQUENCE ' || p_seq_name || ' START WITH 1 INCREMENT BY 1 NOCACHE';
  EXCEPTION WHEN OTHERS THEN NULL;
  END;
BEGIN
  reset_seq('seq_app_user');
  reset_seq('seq_author');
  reset_seq('seq_institution');
  reset_seq('seq_publication');
  reset_seq('seq_affiliation');
  reset_seq('seq_keyword');
END;
/

COMMIT;
