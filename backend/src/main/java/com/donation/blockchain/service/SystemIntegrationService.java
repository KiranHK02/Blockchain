package com.donation.blockchain.service;

import com.donation.blockchain.contract.MockDonationContract;
import com.donation.blockchain.model.DonationRequest;
import com.donation.blockchain.model.NGO;
import com.donation.blockchain.repository.DonationRequestRepository;
import com.donation.blockchain.repository.NGORepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.web3j.utils.Convert;

import java.math.BigDecimal;
import java.math.BigInteger;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class SystemIntegrationService {
    
    private final NGORepository ngoRepository;
    private final DonationRequestRepository donationRequestRepository;
    private final MockDonationContract donationContract;
    private final BlockchainService blockchainService;
    
    public Map<String, Object> getSystemHealth() {
        Map<String, Object> health = new HashMap<>();
        
        try {
            // Database health
            long ngoCount = ngoRepository.count();
            long requestCount = donationRequestRepository.count();
            
            // Blockchain health
            String blockchainVersion = blockchainService.testConnection();
            String walletBalance = blockchainService.getWalletBalance();
            
            health.put("database", "HEALTHY");
            health.put("blockchain", "HEALTHY");
            health.put("totalNGOs", ngoCount);
            health.put("totalRequests", requestCount);
            health.put("blockchainVersion", blockchainVersion);
            health.put("systemWalletBalance", walletBalance);
            health.put("timestamp", java.time.LocalDateTime.now().toString());
            
        } catch (Exception e) {
            health.put("status", "UNHEALTHY");
            health.put("error", e.getMessage());
        }
        
        return health;
    }
    
    public Map<String, Object> getRequestDetails(Long requestId) {
        Map<String, Object> details = new HashMap<>();
        
        try {
            DonationRequest request = donationRequestRepository.findById(requestId)
                    .orElseThrow(() -> new RuntimeException("Request not found"));
            
            NGO ngo = request.getNgo();
            
            // Database details
            details.put("requestId", request.getId());
            details.put("title", request.getTitle());
            details.put("goalAmount", request.getGoalAmount());
            details.put("status", request.getStatus());
            details.put("ngoName", ngo.getName());
            details.put("ngoWallet", ngo.getWalletAddress());
            
            // Blockchain details
            if (request.getBlockchainRequestId() != null) {
                BigDecimal blockchainDonations = Convert.fromWei(
                    donationContract.getTotalDonations(BigInteger.valueOf(request.getBlockchainRequestId())).toString(),
                    Convert.Unit.ETHER
                );
                
                details.put("blockchainRequestId", request.getBlockchainRequestId());
                details.put("blockchainDonations", blockchainDonations);
                details.put("progress", blockchainDonations.divide(request.getGoalAmount(), 4, BigDecimal.ROUND_HALF_UP));
            }
            
        } catch (Exception e) {
            details.put("error", e.getMessage());
        }
        
        return details;
    }
    
    public String syncBlockchainData(Long requestId) {
        try {
            DonationRequest request = donationRequestRepository.findById(requestId)
                    .orElseThrow(() -> new RuntimeException("Request not found"));
            
            if (request.getBlockchainRequestId() == null) {
                return "Request not yet created on blockchain";
            }
            
            BigDecimal blockchainDonations = Convert.fromWei(
                donationContract.getTotalDonations(BigInteger.valueOf(request.getBlockchainRequestId())).toString(),
                Convert.Unit.ETHER
            );
            
            return String.format("Synced: Request %d has %s ETH on blockchain", 
                requestId, blockchainDonations.toString());
            
        } catch (Exception e) {
            return "Sync failed: " + e.getMessage();
        }
    }
}