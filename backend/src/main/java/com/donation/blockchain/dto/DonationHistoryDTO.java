package com.donation.blockchain.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class DonationHistoryDTO {
    private Long id;
    private String transactionHash;
    private BigDecimal amount;
    private LocalDateTime timestamp;
    private String campaignTitle;
    private String ngoName;
    private String ngoWalletAddress;
    private String status;
    
    // For donor display
    public String getFormattedAmount() {
        return amount + " ETH";
    }
    
    public String getTimeAgo() {
        // Implementation for time ago display
        return "Recently";
    }
}