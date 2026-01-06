package com.donation.blockchain.dto;

import lombok.Data;
import java.math.BigDecimal;

import com.donation.blockchain.model.NGO;

@Data
public class NGOWithStatsDTO {
    private NGO ngo;
    private BigDecimal totalDonationsReceived;
    private Long totalCampaigns;
    private Long totalDonors;
    
    // Constructor
    public NGOWithStatsDTO(NGO ngo, BigDecimal totalDonations, Long totalCampaigns, Long totalDonors) {
        this.ngo = ngo;
        this.totalDonationsReceived = totalDonations != null ? totalDonations : BigDecimal.ZERO;
        this.totalCampaigns = totalCampaigns != null ? totalCampaigns : 0L;
        this.totalDonors = totalDonors != null ? totalDonors : 0L;
    }
}