-- Fix admin password: update to a valid BCrypt hash for 'admin123'
-- This hash was generated with BCrypt cost 10 for the string 'admin123'
UPDATE app_user SET password_hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWq' WHERE username = 'admin';
COMMIT;
EXIT;
