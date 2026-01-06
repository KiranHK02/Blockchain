package com.donation.blockchain.dto;

import com.donation.blockchain.model.UserRole;
import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private boolean success;
    private String message;
    private String token;
    private UserRole role;
    private String email;
    private String governmentId;
    private Object userData;
    
    // Constructor for success case
    public static AuthResponse success(String message, String token, UserRole role, String email, String governmentId, Object userData) {
        return new AuthResponse(true, message, token, role, email, governmentId, userData);
    }
    
    // Constructor for error case
    public static AuthResponse error(String message) {
        return new AuthResponse(false, message, null, null, null, null, null);
    }
}