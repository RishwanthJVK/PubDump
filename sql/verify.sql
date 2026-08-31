ALTER TABLE app_user ADD author_id NUMBER;
ALTER TABLE app_user ADD CONSTRAINT fk_user_author FOREIGN KEY (author_id) REFERENCES author(author_id) ON DELETE CASCADE;
ALTER TABLE authorship ADD status VARCHAR2(20) DEFAULT 'APPROVED';
EXIT;
