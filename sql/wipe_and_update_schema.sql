-- 1. Wipe all data except admin user
DELETE FROM citation;
DELETE FROM publication_keyword;
DELETE FROM keyword;
DELETE FROM authorship;
DELETE FROM affiliation;
DELETE FROM publication;
DELETE FROM author;

-- Keep only admin user, delete all others
DELETE FROM app_user WHERE username != 'admin';

-- 2. Schema Updates
-- Add link column if it doesn't exist
DECLARE
  v_count NUMBER;
BEGIN
  SELECT count(*) INTO v_count FROM user_tab_columns WHERE table_name = 'PUBLICATION' AND column_name = 'LINK';
  IF v_count = 0 THEN
    EXECUTE IMMEDIATE 'ALTER TABLE publication ADD link VARCHAR2(500 CHAR)';
  END IF;
END;
/

-- Make DOI NOT NULL
-- We must ensure all current records have a value before doing this (though we just deleted them all, so it's safe)
ALTER TABLE publication MODIFY doi NOT NULL;

-- 3. Reset Sequences
DECLARE
  PROCEDURE reset_seq(p_seq_name IN VARCHAR2) IS
  BEGIN
    EXECUTE IMMEDIATE 'DROP SEQUENCE ' || p_seq_name;
    EXECUTE IMMEDIATE 'CREATE SEQUENCE ' || p_seq_name || ' START WITH 1 INCREMENT BY 1 NOCACHE';
  EXCEPTION WHEN OTHERS THEN NULL;
  END;
BEGIN
  reset_seq('seq_app_user');
  -- Since we kept admin, we should actually start seq_app_user after existing admin count or just let it be. 
  -- Actually, let's just DROP and RECREATE seq_app_user and starting from 100 for safety to not collide with ID 1
  EXECUTE IMMEDIATE 'DROP SEQUENCE seq_app_user';
  EXECUTE IMMEDIATE 'CREATE SEQUENCE seq_app_user START WITH 100 INCREMENT BY 1 NOCACHE';
  
  reset_seq('seq_author');
  reset_seq('seq_institution');
  reset_seq('seq_publication');
  reset_seq('seq_affiliation');
  reset_seq('seq_keyword');
END;
/

COMMIT;
