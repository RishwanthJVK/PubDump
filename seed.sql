INSERT INTO app_user (user_id, username, password_hash, role) VALUES (seq_app_user.NEXTVAL, 'admin', '$2a$10$WqB4Ieb1v4j8vR1a8eL/e.rA8Ewv68N9FkZ4N.kE8bV8D8X8c4w2q', 'ADMIN');
COMMIT;
EXIT;
