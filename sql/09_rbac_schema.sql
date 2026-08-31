-- RBAC updates and Authorship status

-- 1. Link app_user to an author
ALTER TABLE app_user ADD author_id NUMBER;
ALTER TABLE app_user ADD CONSTRAINT fk_user_author FOREIGN KEY (author_id) REFERENCES author(author_id) ON DELETE CASCADE;

-- 2. Add status to authorship for the Co-author request workflow
ALTER TABLE authorship ADD status VARCHAR2(20) DEFAULT 'APPROVED';

-- Drop the views if they reference authorship using SELECT *
-- (usually not a problem unless they use SELECT * but we'll recreate them if needed. Our views use explicit columns)
COMMIT;
