package com.donation.blockchain.controller;

import com.donation.blockchain.dto.ApiResponse;
import com.donation.blockchain.model.DonationRequest;
import com.donation.blockchain.model.DonationTransaction;
import com.donation.blockchain.model.NGO;
import com.donation.blockchain.repository.DonationRequestRepository;
import com.donation.blockchain.service.DonationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/donations")
@RequiredArgsConstructor
public class DonationController {
    
    private final DonationService donationService;
    private final DonationRequestRepository donationRequestRepository; // This should be injected
    
    @PostMapping("/donate")
    public ResponseEntity<ApiResponse<Map<String, String>>> makeDonation(
            @RequestParam Long requestId,
            @RequestParam String donorPrivateKey,
            @RequestParam String donorWallet,
            @RequestParam BigDecimal amount,
            @RequestParam(required = false) String donorName,
            @RequestParam(required = false) String message) {
        
        try {
            DonationTransaction donation = donationService.processDonation(
                requestId, donorPrivateKey, donorWallet, amount, donorName, message
            );
            
            // Get NGO details for response
            DonationRequest request = donationRequestRepository.findById(requestId).orElseThrow();
            NGO ngo = request.getNgo();
            
            return ResponseEntity.ok(ApiResponse.success(
                "Donation processed successfully - ETH sent directly to NGO wallet",
                Map.of(
                    "transactionHash", donation.getTransactionHash(),
                    "amount", donation.getAmount().toString() + " ETH",
                    "donorWallet", donation.getDonorWalletAddress(),
                    "ngoWallet", ngo.getWalletAddress(),  // Show where ETH was sent
                    "status", "confirmed"
                )
            ));
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Donation failed: " + e.getMessage()));
        }
    }
    @GetMapping("/request/{requestId}/stats")
    public ResponseEntity<ApiResponse<String>> getDonationStats(@PathVariable Long requestId) {
        try {
            String stats = donationService.getDonationStats(requestId);
            return ResponseEntity.ok(ApiResponse.success("Donation statistics", stats));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to get stats: " + e.getMessage()));
        }
    }
    
    @GetMapping("/request/{requestId}/blockchain-total")
    public ResponseEntity<ApiResponse<BigDecimal>> getBlockchainTotal(@PathVariable Long requestId) {
        try {
            BigDecimal blockchainTotal = donationService.getTotalDonationsOnBlockchain(requestId);
            return ResponseEntity.ok(ApiResponse.success("Blockchain donation total", blockchainTotal));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to get blockchain total: " + e.getMessage()));
        }
    }
    @GetMapping("/debug/request/{requestId}")
    public ResponseEntity<String> debugRequest(@PathVariable Long requestId) {
        try {
            boolean exists = donationRequestRepository.existsById(requestId);
            long totalRequests = donationRequestRepository.count();
            
            String debugInfo = String.format(
                "Request ID: %d | Exists: %s | Total requests in DB: %d",
                requestId, exists, totalRequests
            );
            
            return ResponseEntity.ok(debugInfo);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Debug error: " + e.getMessage());
        }
    }
    @GetMapping("/debug/all-requests")
    public ResponseEntity<String> debugAllRequests() {
        try {
            List<DonationRequest> allRequests = donationRequestRepository.findAll();
            StringBuilder response = new StringBuilder();
            response.append("Total requests: ").append(allRequests.size()).append("\n");
            
            for (DonationRequest request : allRequests) {
                response.append(String.format("ID: %d | Title: %s | NGO: %s\n", 
                    request.getId(), request.getTitle(), request.getNgo().getGovtRegNumber()));
            }
            
            return ResponseEntity.ok(response.toString());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Debug error: " + e.getMessage());
        }
    }
    
}