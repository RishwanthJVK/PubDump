package com.rpmas.dto;

public class AuthResponse {
    private String token;
    private String username;
    private String role;
    private Long authorId;

    public AuthResponse() {}

    public AuthResponse(String token, String username, String role, Long authorId) {
        this.token = token;
        this.username = username;
        this.role = role;
        this.authorId = authorId;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    
    public Long getAuthorId() { return authorId; }
    public void setAuthorId(Long authorId) { this.authorId = authorId; }
}
