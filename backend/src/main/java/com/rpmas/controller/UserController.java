package com.rpmas.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.mindrot.jbcrypt.BCrypt;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {
    private final JdbcTemplate jdbcTemplate;

    public UserController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public List<Map<String, Object>> getAllUsers(@RequestParam(value = "query", required = false) String query) {
        String sql = "SELECT user_id, username, role, created_at, author_id FROM app_user";
        if (query != null && !query.trim().isEmpty()) {
            String wildcard = "%" + query.trim().toLowerCase() + "%";
            return jdbcTemplate.queryForList(sql + " WHERE LOWER(username) LIKE ? ORDER BY created_at DESC", new Object[]{wildcard});
        }
        return jdbcTemplate.queryForList(sql + " ORDER BY created_at DESC");
    }

    @PostMapping("/{userId}/password")
    public Map<String, Object> updatePassword(@PathVariable Long userId, @RequestBody Map<String, String> payload) {
        String newPassword = payload.get("newPassword");
        if (newPassword == null || newPassword.isBlank()) {
            throw new IllegalArgumentException("Password cannot be empty");
        }
        String hash = BCrypt.hashpw(newPassword, BCrypt.gensalt(10));
        jdbcTemplate.update("UPDATE app_user SET password_hash = ? WHERE user_id = ?", hash, userId);
        return Map.of("success", true, "message", "Password updated successfully");
    }

    @DeleteMapping("/{userId}")
    @org.springframework.transaction.annotation.Transactional
    public Map<String, Object> deleteUser(@PathVariable Long userId) {
        // 1. Find the author_id associated with this user
        List<Map<String, Object>> users = jdbcTemplate.queryForList("SELECT author_id FROM app_user WHERE user_id = ?", userId);
        if (users.isEmpty()) {
            throw new IllegalArgumentException("User not found");
        }
        
        Object authorIdObj = users.get(0).get("author_id");
        if (authorIdObj != null) {
            Long authorId = ((Number) authorIdObj).longValue();
            
            // 2. Identify all publications linked to this author
            List<Long> publicationIds = jdbcTemplate.queryForList(
                "SELECT DISTINCT publication_id FROM authorship WHERE author_id = ?", Long.class, authorId);
            
            // 3. Delete each publication (cascading)
            for (Long pubId : publicationIds) {
                jdbcTemplate.update("DELETE FROM citation WHERE citing_publication_id = ? OR cited_publication_id = ?", pubId, pubId);
                jdbcTemplate.update("DELETE FROM publication_keyword WHERE publication_id = ?", pubId);
                jdbcTemplate.update("DELETE FROM authorship WHERE publication_id = ?", pubId);
                jdbcTemplate.update("DELETE FROM publication WHERE publication_id = ?", pubId);
            }
            
            // 4. Delete author metadata (affiliations, author record)
            jdbcTemplate.update("DELETE FROM affiliation WHERE author_id = ?", authorId);
            jdbcTemplate.update("DELETE FROM author WHERE author_id = ?", authorId);
        }
        
        // 5. Finally delete the user account
        jdbcTemplate.update("DELETE FROM app_user WHERE user_id = ?", userId);
        
        return Map.of("success", true, "message", "Account and all associated data deleted successfully");
    }
}
