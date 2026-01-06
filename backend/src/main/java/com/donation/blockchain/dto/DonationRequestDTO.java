package com.donation.blockchain.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class DonationRequestDTO {
    private String title;
    private String description;
    private BigDecimal goalAmount;
    private LocalDateTime deadline;
    // Add donor authentication fields
    private String donorPrivateKey;  // Donor's private key for signing
    private String donorWalletAddress; // Donor's wallet address
}