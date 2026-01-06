// LoginRequest.java (Create this file)
package com.donation.blockchain.dto;

import com.donation.blockchain.model.UserRole;
import lombok.Data;

@Data
public class LoginRequest {
    private String email;
    private String password;
    private String governmentId;
    private String privateKey;
    private UserRole role;
}