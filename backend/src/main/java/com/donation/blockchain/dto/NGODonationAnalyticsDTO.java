package com.donation.blockchain.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import com.donation.blockchain.model.DonationRequest;
import com.donation.blockchain.model.DonationTransaction;
import com.donation.blockchain.model.NGO;

@Data
public class NGODonationAnalyticsDTO {
    private NGO ngo;
    private BigDecimal totalDonationsReceived;
    private Long totalCampaigns;
    private Long totalDonors;
    private List<CampaignDonationDTO> campaigns;
    
    @Data
    public static class CampaignDonationDTO {
        private DonationRequest campaign;
        private BigDecimal totalRaised;
        private Long donorCount;
        private List<DonationTransaction> donations;
    }
}