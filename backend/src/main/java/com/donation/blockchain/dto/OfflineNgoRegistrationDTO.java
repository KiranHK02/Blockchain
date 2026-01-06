package com.donation.blockchain.dto;

import lombok.Data;

@Data
public class OfflineNgoRegistrationDTO {
    // Basic NGO Info
    private String name;
    private String email;
    private String description;
    private String phone;
    private String address;
    

    // Government Registration
    private String govtRegNumber;
    private String contactPerson;
    
    // Verification Details
    private String stateCode;
    private String verificationOffice;
    private String verifiedByAdmin;
    private String verificationNotes;
    
    // Wallet (optional - can be generated)
    private String walletAddress;
}