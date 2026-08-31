package com.rpmas.repository;

import com.rpmas.model.AppUser;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class UserRepository {
    private final JdbcTemplate jdbcTemplate;

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<AppUser> rowMapper = (rs, rowNum) -> {
        AppUser user = new AppUser();
        user.setUserId(rs.getLong("user_id"));
        user.setUsername(rs.getString("username"));
        user.setPasswordHash(rs.getString("password_hash"));
        user.setRole(rs.getString("role"));
        if(rs.getTimestamp("created_at") != null){
            user.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
        }
        long authorId = rs.getLong("author_id");
        if (!rs.wasNull()) {
            user.setAuthorId(authorId);
        }
        return user;
    };

    public Optional<AppUser> findByUsername(String username) {
        String sql = "SELECT * FROM app_user WHERE username = ?";
        return jdbcTemplate.query(sql, rowMapper, username).stream().findFirst();
    }

    public Long save(AppUser user) {
        Long id = jdbcTemplate.queryForObject("SELECT seq_app_user.NEXTVAL FROM dual", Long.class);
        String sql = "INSERT INTO app_user (user_id, username, password_hash, role, author_id) VALUES (?, ?, ?, ?, ?)";
        jdbcTemplate.update(sql, id, user.getUsername(), user.getPasswordHash(), user.getRole(), user.getAuthorId());
        return id;
    }
}
