package com.rpmas;

import org.mindrot.jbcrypt.BCrypt;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataInitializer implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    public DataInitializer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        System.out.println("[DataInitializer] Initializing final clean slate and synchronizing sequences...");
        
        try {
            // 1. Schema Upgrades (Ensures LINK exists and DOI is NOT NULL)
            ensureColumnsAndConstraints();

            // 2. Ensure Admin User (Keep seed data)
            ensureAdminUser();

            // 3. Synchronize All Sequences
            syncAllSequences();

            System.out.println("[DataInitializer] Clean slate complete. Admin user ready. All ID collisions resolved.");
        } catch (Exception e) {
            System.err.println("[DataInitializer] Error during initialization: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private void ensureColumnsAndConstraints() {
        // Add LINK column if missing
        jdbcTemplate.execute("""
            DECLARE
                v_count NUMBER;
            BEGIN
                SELECT count(*) INTO v_count FROM user_tab_columns WHERE table_name = 'PUBLICATION' AND column_name = 'LINK';
                IF v_count = 0 THEN
                    EXECUTE IMMEDIATE 'ALTER TABLE publication ADD link VARCHAR2(500 CHAR)';
                END IF;
            END;
        """);

        // Make DOI NOT NULL
        try {
             jdbcTemplate.execute("ALTER TABLE publication MODIFY doi NOT NULL");
        } catch (Exception e) {
             System.out.println("[DataInitializer] Note: Could not apply NOT NULL to DOI, possibly due to existing NULL rows.");
        }
    }

    private void ensureAdminUser() {
        System.out.println("[DataInitializer] Ensuring admin user exists...");
        // Ensure admin password is reset to admin123
        String adminPasswordHash = BCrypt.hashpw("admin123", BCrypt.gensalt(10));
        var adminCount = jdbcTemplate.queryForObject("SELECT count(*) FROM app_user WHERE username = 'admin'", Integer.class);
        if (adminCount == 0) {
            // No admin? Create one.
            jdbcTemplate.update("INSERT INTO app_user (user_id, username, password_hash, role) VALUES (1, 'admin', ?, 'ADMIN')", adminPasswordHash);
        } else {
            jdbcTemplate.update("UPDATE app_user SET password_hash = ? WHERE username = 'admin'", adminPasswordHash);
        }
    }

    private void syncAllSequences() {
        System.out.println("[DataInitializer] Synchronizing all sequence IDs...");
        
        syncSequence("seq_author", "author", "author_id");
        syncSequence("seq_institution", "institution", "institution_id");
        syncSequence("seq_publication", "publication", "publication_id");
        syncSequence("seq_affiliation", "affiliation", "affiliation_id");
        syncSequence("seq_keyword", "keyword", "keyword_id");
        syncSequence("seq_app_user", "app_user", "user_id");
    }

    private void syncSequence(String seqName, String tableName, String idCol) {
        try {
            // Get max ID currently in table
            Long maxId = jdbcTemplate.queryForObject("SELECT COALESCE(MAX(" + idCol + "), 0) FROM " + tableName, Long.class);
            long nextVal = maxId + 1;
            
            // Recreate sequence starting after max ID
            jdbcTemplate.execute("DROP SEQUENCE " + seqName);
            jdbcTemplate.execute("CREATE SEQUENCE " + seqName + " START WITH " + nextVal + " INCREMENT BY 1 NOCACHE");
            
            System.out.println("[DataInitializer] Synced " + seqName + " to start at " + nextVal);
        } catch (Exception e) {
            System.err.println("[DataInitializer] Failed to sync " + seqName + ": " + e.getMessage());
        }
    }
}
