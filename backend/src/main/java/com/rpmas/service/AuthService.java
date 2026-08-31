package com.rpmas.service;

import com.rpmas.dto.AuthRequest;
import com.rpmas.dto.AuthResponse;
import com.rpmas.dto.SignupRequest;
import com.rpmas.model.AppUser;
import com.rpmas.repository.UserRepository;
import org.mindrot.jbcrypt.BCrypt;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final JdbcTemplate jdbcTemplate;

    public AuthService(UserRepository userRepository, JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    public AuthResponse login(AuthRequest request) {
        Optional<AppUser> userOpt = userRepository.findByUsername(request.getUsername());
        if (userOpt.isPresent()) {
            AppUser user = userOpt.get();
            if (BCrypt.checkpw(request.getPassword(), user.getPasswordHash())) {
                String hash = user.getPasswordHash();
                String hashTag = hash.length() > 8 ? hash.substring(0, 8) : String.valueOf(hash.hashCode());
                String token = UUID.randomUUID().toString() + "|" + user.getUserId() + "|" + hashTag;
                return new AuthResponse(token, user.getUsername(), user.getRole(), user.getAuthorId());
            }
        }
        throw new RuntimeException("Invalid username or password");
    }

    @Transactional
    public AuthResponse signup(SignupRequest request) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new IllegalArgumentException("An account with same username already exists.");
        }
        
        // Check for duplicate ORCID
        if (request.getOrcid() != null && !request.getOrcid().isBlank()) {
            Integer orcidCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM author WHERE orcid = ?", Integer.class, request.getOrcid().trim());
            if (orcidCount != null && orcidCount > 0) {
                throw new IllegalArgumentException("An account with same ORCID already exists.");
            }
        }

        // Check for duplicate email
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            Integer emailCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM author WHERE LOWER(email) = LOWER(?)", Integer.class, request.getEmail().trim());
            if (emailCount != null && emailCount > 0) {
                throw new IllegalArgumentException("An account with email '" + request.getEmail() + "' already exists.");
            }
        }
        
        // 1. Insert into AUTHOR
        Long authorId = jdbcTemplate.queryForObject("SELECT seq_author.NEXTVAL FROM dual", Long.class);
        String sqlAuthor = "INSERT INTO author (author_id, first_name, last_name, email, orcid, country_code) VALUES (?, ?, ?, ?, ?, ?)";
        jdbcTemplate.update(sqlAuthor, authorId, request.getFirstName(), request.getLastName(), request.getEmail(), request.getOrcid(), request.getCountryCode());
        
        // 1.5 Create Affiliation if institution is provided
        if (request.getInstitutionId() != null) {
            String sqlAff = "INSERT INTO affiliation (affiliation_id, author_id, institution_id, start_date, role_title, is_primary_affiliation) VALUES (seq_affiliation.NEXTVAL, ?, ?, ?, ?, ?)";
            jdbcTemplate.update(sqlAff, authorId, request.getInstitutionId(), java.sql.Date.valueOf(java.time.LocalDate.now()), request.getRoleTitle(), "Y");
        }
        
        // 2. Insert into APP_USER
        AppUser newUser = new AppUser();
        newUser.setUsername(request.getUsername());
        
        // Hash password securely with BCrypt
        String hash = BCrypt.hashpw(request.getPassword(), BCrypt.gensalt(10));
        newUser.setPasswordHash(hash);
        newUser.setRole("AUTHOR");
        newUser.setAuthorId(authorId);
        
        Long userId = userRepository.save(newUser);
        
        // Stable token: UUID | userId | first 8 chars of hash (v3)
        String hashTag = hash.length() > 8 ? hash.substring(0, 8) : String.valueOf(hash.hashCode());
        String token = UUID.randomUUID().toString() + "|" + userId + "|" + hashTag;
        return new AuthResponse(token, newUser.getUsername(), newUser.getRole(), authorId);
    }
    public boolean verifyToken(String token) {
        try {
            if (token == null || token.isBlank()) return false;
            String[] parts = token.split("\\|");
            if (parts.length != 3) return false;
            Long userId = Long.parseLong(parts[1]);
            String hashTag = parts[2];
            
            AppUser u = jdbcTemplate.query("SELECT password_hash FROM app_user WHERE user_id = ?", 
               (rs, rowNum) -> {
                   AppUser appUser = new AppUser();
                   appUser.setPasswordHash(rs.getString("password_hash"));
                   return appUser;
               }, userId).stream().findFirst().orElse(null);
            
            if (u == null) return false;
            String actualHash = u.getPasswordHash();
            String actualTag = actualHash.length() > 8 ? actualHash.substring(0, 8) : String.valueOf(actualHash.hashCode());
            
            return actualTag.equals(hashTag);
        } catch(Exception e) {
            return false;
        }
    }
}
