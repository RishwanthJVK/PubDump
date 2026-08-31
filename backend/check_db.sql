SET PAGESIZE 100
SET LINESIZE 200
COLUMN username FORMAT A20
COLUMN password_hash FORMAT A100
SELECT user_id, username, password_hash, role, author_id FROM app_user;
SELECT author_id, first_name, last_name, email, orcid FROM author;
EXIT;
