package com.donation.blockchain.dto;

import lombok.Data;

@Data
public class NGORegistrationDTO {
    private String governmentId;
    private String name;           // Add this
    private String email;
    private String description;    // Add this  
    private String walletAddress;  // Add this
    private String password;
    private String confirmPassword;
}