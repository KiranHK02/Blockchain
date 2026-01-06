package com.donation.blockchain.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class NGOResponseDTO {
    private Long id;
    private String name;
    private String description;
    private String blockchainNgoId;
    private boolean physicallyVerified;
    private String verificationOffice;
    private LocalDateTime verifiedDate;
    private String contactPerson;
    private String phone;
    
    // For donor display
    public String getVerificationBadge() {
        if (physicallyVerified) {
            return "✅ Physically Verified at " + verificationOffice;
        }
        return "⚠️ Verification Pending";
    }
}