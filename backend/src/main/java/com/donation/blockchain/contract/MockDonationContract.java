package com.donation.blockchain.contract;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;

import java.math.BigInteger;
import java.util.HashMap;
import java.util.Map;

/**
 * Mock implementation for development
 * Will be replaced with real contract later
 */

@Service
//@Profile("dev") // Only active in development
@Slf4j
public class MockDonationContract {
    
    private final Map<String, Boolean> verifiedNGOs = new HashMap<>();
    private final Map<BigInteger, DonationRequest> donationRequests = new HashMap<>();
    private BigInteger requestCounter = BigInteger.ZERO;
    
    public MockDonationContract() {
        // Pre-verify some NGOs for testing
        verifiedNGOs.put("NGO123456", true);
        verifiedNGOs.put("NGO789012", true);
        log.info("MockDonationContract initialized with pre-verified NGOs");
    }
    
    public boolean isNgoVerified(String govtId) {
        log.info("Mock: Checking if NGO {} is verified", govtId);
        return verifiedNGOs.getOrDefault(govtId, false);
    }
    
    public void verifyNGO(String govtId, String walletAddress) {
        log.info("Mock: Verifying NGO {} with wallet {}", govtId, walletAddress);
        verifiedNGOs.put(govtId, true);
    }
    
    public BigInteger createDonationRequest(String govtId, String title, String description, BigInteger goalAmount) {
        if (!isNgoVerified(govtId)) {
            throw new RuntimeException("NGO not verified: " + govtId);
        }
        
        requestCounter = requestCounter.add(BigInteger.ONE);
        DonationRequest request = new DonationRequest(requestCounter, govtId, title, description, goalAmount, BigInteger.ZERO, true);
        donationRequests.put(requestCounter, request);
        
        log.info("Mock: Created donation request ID {} for NGO {}", requestCounter, govtId);
        return requestCounter;
    }
    
    public BigInteger getTotalDonations(BigInteger requestId) {
        DonationRequest request = donationRequests.get(requestId);
        return request != null ? request.getCollectedAmount() : BigInteger.ZERO;
    }
    
    public String donate(BigInteger requestId, BigInteger amount) {
        DonationRequest request = donationRequests.get(requestId);
        if (request == null) {
            throw new RuntimeException("Donation request not found: " + requestId);
        }
        
        request.setCollectedAmount(request.getCollectedAmount().add(amount));
        log.info("Mock: Donated {} to request {}", amount, requestId);
        return "MockTransactionHash-" + System.currentTimeMillis();
    }
    
    // Helper class for mock data
    private static class DonationRequest {
        private BigInteger id;
        private String govtId;
        private String title;
        private String description;
        private BigInteger goalAmount;
        private BigInteger collectedAmount;
        private boolean isActive;
        
        public DonationRequest(BigInteger id, String govtId, String title, String description, 
                              BigInteger goalAmount, BigInteger collectedAmount, boolean isActive) {
            this.id = id;
            this.govtId = govtId;
            this.title = title;
            this.description = description;
            this.goalAmount = goalAmount;
            this.collectedAmount = collectedAmount;
            this.isActive = isActive;
        }
        
        // Getters and setters
        public BigInteger getCollectedAmount() { return collectedAmount; }
        public void setCollectedAmount(BigInteger collectedAmount) { this.collectedAmount = collectedAmount; }
    }
}