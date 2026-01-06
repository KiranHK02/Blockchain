package com.donation.blockchain.service;

import com.donation.blockchain.model.DonationTransaction;
import com.donation.blockchain.model.NGO;
import com.donation.blockchain.model.DonationRequest;
import com.donation.blockchain.repository.DonationRequestRepository;
import com.donation.blockchain.repository.DonationTransactionRepository;
import com.donation.blockchain.repository.NGORepository;
import com.donation.blockchain.contract.MockDonationContract;
import com.donation.blockchain.dto.DonationHistoryDTO;
import com.donation.blockchain.dto.NGODonationAnalyticsDTO;
import com.donation.blockchain.dto.NGOWithStatsDTO;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.web3j.utils.Convert;

import java.math.BigDecimal;
import java.math.BigInteger;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class DonationService {

    private final DonationTransactionRepository donationTransactionRepository;
    private final DonationRequestRepository donationRequestRepository;
    private final BlockchainService blockchainService;
    private final RealBlockchainService realBlockchainService;
    private final EmailService emailService; 
    private final NGORepository ngoRepository;// ✅ Add EmailService dependency

    /**
     * Process a donation and send it to the NGO via blockchain.
     * Includes full transactional safety and email notification.
     */
    @Transactional(rollbackFor = Exception.class)
    public DonationTransaction processDonation(
            Long requestId,
            String donorPrivateKey,
            String donorWallet,
            BigDecimal amount,
            String donorName,
            String message) {

        try {
            log.info("🔄 Starting donation process for request ID: {}", requestId);

            // 1️⃣ Validate request
            DonationRequest request = donationRequestRepository.findById(requestId)
                    .orElseThrow(() -> new RuntimeException("Donation request not found: " + requestId));

            NGO ngo = request.getNgo();
            if (ngo == null || ngo.getWalletAddress() == null || ngo.getWalletAddress().isEmpty()) {
                throw new RuntimeException("NGO wallet address not configured");
            }

            log.info("🎯 Donation details - NGO: {}, Amount: {} ETH, Donor: {}", ngo.getName(), amount, donorWallet);

            // 2️⃣ Prepare transaction details
            BigInteger amountWei = Convert.toWei(amount.toString(), Convert.Unit.ETHER).toBigInteger();

            // 3️⃣ Save donation in DB before blockchain transaction (will roll back if blockchain fails)
            DonationTransaction donation = new DonationTransaction();
            donation.setDonorWalletAddress(donorWallet);
            donation.setAmount(amount);
            donation.setDonorName(donorName);
            donation.setMessage(message);
            donation.setTimestamp(LocalDateTime.now());
            donation.setDonationRequest(request);

            DonationTransaction savedDonation = donationTransactionRepository.save(donation);

            // 4️⃣ Execute blockchain transfer
            String transactionHash = realBlockchainService.directTransferToNgo(
                    ngo.getWalletAddress(),
                    donorPrivateKey,
                    donorWallet,
                    amountWei
            );

            // 5️⃣ Update DB after successful blockchain transaction
            savedDonation.setTransactionHash(transactionHash);
            savedDonation.setConfirmed(true);
            donationTransactionRepository.save(savedDonation);

            // 6️⃣ Update request total
            request.setCollectedAmount(request.getCollectedAmount().add(amount));
            donationRequestRepository.save(request);

            log.info("✅ Donation successful! {} ETH sent from {} to NGO {}. TxHash: {}",
                    amount, donorWallet, ngo.getWalletAddress(), transactionHash);

            // 7️⃣ Send confirmation email (if donor email available)
            String donorEmail = savedDonation.getDonorEmail(); // assuming DonationTransaction has donorEmail field
            if (donorEmail != null && !donorEmail.isEmpty()) {
                try {
                    emailService.sendDonationConfirmation(
                            donorEmail,
                            donorName,
                            amount,
                            request.getTitle(),
                            transactionHash
                    );
                    log.info("📧 Donation confirmation email sent to {}", donorEmail);
                } catch (Exception emailEx) {
                    log.warn("⚠️ Failed to send donation confirmation email: {}", emailEx.getMessage());
                }
            }

            return savedDonation;

        } catch (Exception e) {
            log.error("❌ Donation processing failed for request {}: {}", requestId, e.getMessage(), e);
            // Transaction will automatically roll back
            throw new RuntimeException("Donation failed: " + e.getMessage());
        }
    }

    /**
     * Fetch total donations recorded on blockchain for a given request.
     */
    public BigDecimal getTotalDonationsOnBlockchain(Long requestId) {
        try {
            BigInteger donationsWei = realBlockchainService.getTotalDonations(BigInteger.valueOf(requestId));
            return Convert.fromWei(donationsWei.toString(), Convert.Unit.ETHER);
        } catch (Exception e) {
            log.error("❌ Failed to get blockchain donations: {}", e.getMessage());
            return BigDecimal.ZERO;
        }
    }

    /**
     * Compare total donations on blockchain vs database for verification.
     */
    public String getDonationStats(Long requestId) {
        try {
            BigDecimal blockchainDonations = getTotalDonationsOnBlockchain(requestId);
            DonationRequest request = donationRequestRepository.findById(requestId).orElse(null);
            BigDecimal dbDonations = request != null ? request.getCollectedAmount() : BigDecimal.ZERO;

            return String.format("Blockchain: %s ETH | Database: %s ETH",
                    blockchainDonations.toString(), dbDonations.toString());
        } catch (Exception e) {
            return "Error retrieving donation stats: " + e.getMessage();
        }
    }
    
    public List<DonationHistoryDTO> getDonationHistoryForDonor(String donorWalletAddress) {
        try {
            List<DonationTransaction> donations = donationTransactionRepository
                .findByDonorWalletAddress(donorWalletAddress);
            
            return donations.stream().map(donation -> {
                DonationHistoryDTO dto = new DonationHistoryDTO();
                dto.setId(donation.getId());
                dto.setTransactionHash(donation.getTransactionHash());
                dto.setAmount(donation.getAmount());
                dto.setTimestamp(donation.getTimestamp());
                dto.setStatus(donation.isConfirmed() ? "Confirmed" : "Pending");
                
                if (donation.getDonationRequest() != null) {
                    dto.setCampaignTitle(donation.getDonationRequest().getTitle());
                    if (donation.getDonationRequest().getNgo() != null) {
                        dto.setNgoName(donation.getDonationRequest().getNgo().getName());
                        dto.setNgoWalletAddress(donation.getDonationRequest().getNgo().getWalletAddress());
                    }
                }
                
                return dto;
            }).collect(Collectors.toList());
            
        } catch (Exception e) {
            log.error("Error fetching donation history for donor: {}", e.getMessage());
            return Collections.emptyList();
        }
    }
    
    // NEW: Get NGO donation analytics
    public NGODonationAnalyticsDTO getNGODonationAnalytics(Long ngoId) {
        try {
            NGO ngo = ngoRepository.findById(ngoId)
                .orElseThrow(() -> new RuntimeException("NGO not found"));
            
            // Get all campaigns for this NGO
            List<DonationRequest> campaigns = donationRequestRepository.findByNgoIdWithDonations(ngoId);
            
            // Calculate total donations
            BigDecimal totalDonations = donationTransactionRepository.getTotalDonationsByNgoId(ngoId);
            
            // Prepare campaign data
            List<NGODonationAnalyticsDTO.CampaignDonationDTO> campaignData = campaigns.stream().map(campaign -> {
                NGODonationAnalyticsDTO.CampaignDonationDTO campaignDTO = new NGODonationAnalyticsDTO.CampaignDonationDTO();
                campaignDTO.setCampaign(campaign);
                campaignDTO.setTotalRaised(campaign.getCollectedAmount());
                campaignDTO.setDonorCount(donationTransactionRepository.countByRequestId(campaign.getId()));
                campaignDTO.setDonations(campaign.getDonations());
                return campaignDTO;
            }).collect(Collectors.toList());
            
            // Count unique donors
            Long totalDonors = campaigns.stream()
                .flatMap(campaign -> campaign.getDonations().stream())
                .map(DonationTransaction::getDonorWalletAddress)
                .distinct()
                .count();
            
            NGODonationAnalyticsDTO analytics = new NGODonationAnalyticsDTO();
            analytics.setNgo(ngo);
            analytics.setTotalDonationsReceived(totalDonations != null ? totalDonations : BigDecimal.ZERO);
            analytics.setTotalCampaigns((long) campaigns.size());
            analytics.setTotalDonors(totalDonors);
            analytics.setCampaigns(campaignData);
            
            return analytics;
            
        } catch (Exception e) {
            log.error("Error fetching NGO donation analytics: {}", e.getMessage());
            throw new RuntimeException("Failed to fetch NGO analytics: " + e.getMessage());
        }
    }
    
    // NEW: Get donors for a specific campaign
    public List<DonationTransaction> getDonorsForCampaign(Long requestId) {
        try {
            return donationTransactionRepository.findByRequestId(requestId);
        } catch (Exception e) {
            log.error("Error fetching donors for campaign: {}", e.getMessage());
            return Collections.emptyList();
        }
    }
    
    // NEW: Get all NGOs with their donation statistics (for admin)
    public List<NGOWithStatsDTO> getAllNGOsWithDonationStats() {
        try {
            List<NGO> ngos = ngoRepository.findAll();
            
            return ngos.stream().map(ngo -> {
                BigDecimal totalDonations = donationTransactionRepository.getTotalDonationsByNgoId(ngo.getId());
                Long campaignCount = donationRequestRepository.countByNgoId(ngo.getId());
                
                // Count unique donors for this NGO
                Long totalDonors = donationTransactionRepository.findByNgoId(ngo.getId()).stream()
                    .map(DonationTransaction::getDonorWalletAddress)
                    .distinct()
                    .count();
                
                return new NGOWithStatsDTO(ngo, totalDonations, campaignCount, totalDonors);
            }).collect(Collectors.toList());
            
        } catch (Exception e) {
            log.error("Error fetching NGOs with donation stats: {}", e.getMessage());
            return Collections.emptyList();
        }
    }
}
