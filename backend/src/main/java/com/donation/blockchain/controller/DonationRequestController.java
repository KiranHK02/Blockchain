package com.donation.blockchain.controller;


import com.donation.blockchain.dto.ApiResponse;
import com.donation.blockchain.dto.DonationRequestDTO;
import com.donation.blockchain.model.DonationRequest;
import com.donation.blockchain.model.NGO;
import com.donation.blockchain.model.User;
import com.donation.blockchain.model.UserRole;
import com.donation.blockchain.repository.DonationRequestRepository;
import com.donation.blockchain.repository.NGORepository;
import com.donation.blockchain.repository.UserRepository;
import com.donation.blockchain.service.DonationRequestService;
import com.donation.blockchain.service.RealBlockchainService;
import com.donation.blockchain.util.JwtUtil;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.web3j.utils.Convert;

import java.math.BigDecimal;
import java.math.BigInteger;
import java.util.List;

@RestController
@RequestMapping("/api/requests")
@RequiredArgsConstructor
public class DonationRequestController {
    
    private final DonationRequestService donationRequestService;
    private final RealBlockchainService realBlockChainService;
    private final DonationRequestRepository donationRequestRepository;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final NGORepository ngoRepository;
    
    
    @PostMapping
    public ResponseEntity<ApiResponse<DonationRequest>> createRequest(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody DonationRequestDTO requestDTO) {
        
        try {
            // Extract and validate JWT token
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body(ApiResponse.error("Missing or invalid authorization token"));
            }
            
            String token = authHeader.substring(7);
            
            if (!jwtUtil.validateToken(token)) {
                return ResponseEntity.status(401).body(ApiResponse.error("Invalid or expired token"));
            }
            
            // Extract user info from token
            String userEmail = jwtUtil.extractEmail(token);
            String userRole = jwtUtil.extractRole(token);
            
            // ONLY NGOs can create donation requests (not even admins)
            if (!"NGO".equals(userRole)) {
                return ResponseEntity.status(403).body(
                    ApiResponse.error("Only NGOs can create donation requests")
                );
            }
            
            // Get NGO user from database
            User user = userRepository.findByEmail(userEmail)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            // Get the NGO associated with this user
            NGO ngo = user.getNgo();
            if (ngo == null) {
                return ResponseEntity.status(403).body(
                    ApiResponse.error("NGO profile not found for user")
                );
            }
            
            // Call service with authenticated NGO
            DonationRequest request = donationRequestService.createRequest(requestDTO, ngo);
            return ResponseEntity.ok(ApiResponse.success("Donation request created successfully", request));
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<DonationRequest>>> getActiveRequests() {
        try {
            List<DonationRequest> requests = donationRequestService.getActiveRequests();
            return ResponseEntity.ok(ApiResponse.success("Active requests retrieved", requests));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @GetMapping("/ngo/{govtId}")
    public ResponseEntity<ApiResponse<List<DonationRequest>>> getRequestsByNGO(@PathVariable String govtId) {
        try {
            List<DonationRequest> requests = donationRequestService.getRequestsByNGO(govtId);
            return ResponseEntity.ok(ApiResponse.success("NGO requests retrieved", requests));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @PostMapping("/{requestId}/donate")
    public ResponseEntity<ApiResponse<String>> donateToRequest(
            @PathVariable Long requestId, 
            @RequestParam BigDecimal amount) {
        try {
            // This will be replaced with real blockchain transaction later
            String transactionHash = "mock-donation-tx"; // Placeholder
            
            return ResponseEntity.ok(ApiResponse.success(
                "Donation initiated", 
                "Transaction Hash: " + transactionHash
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Donation failed: " + e.getMessage()));
        }
    }

    @GetMapping("/{requestId}/blockchain-donations")
    public ResponseEntity<ApiResponse<BigDecimal>> getBlockchainDonations(@PathVariable Long requestId) {
        try {
            BigDecimal blockchainDonations = donationRequestService.getBlockchainDonations(requestId);
            return ResponseEntity.ok(ApiResponse.success("Blockchain donations", blockchainDonations));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to get donations: " + e.getMessage()));
        }
    }
    @PostMapping("/{requestId}/fix-blockchain-id")
    public ResponseEntity<ApiResponse<String>> fixBlockchainId(@PathVariable Long requestId) {
        try {
            DonationRequest request = donationRequestRepository.findById(requestId)
                    .orElseThrow(() -> new RuntimeException("Request not found"));
            
            if (request.getBlockchainRequestId() == null) {
                // Create on blockchain
                BigInteger goalAmountWei = Convert.toWei(request.getGoalAmount().toString(), Convert.Unit.ETHER).toBigInteger();
                BigInteger blockchainId = realBlockChainService.createDonationRequest(
                    request.getNgo().getGovtRegNumber(),
                    request.getTitle(),
                    request.getDescription(),
                    goalAmountWei
                );
                
                request.setBlockchainRequestId(blockchainId.longValue());
                donationRequestRepository.save(request);
                
                return ResponseEntity.ok(ApiResponse.success("Fixed blockchain ID", "New ID: " + blockchainId));
            }
            
            return ResponseEntity.ok(ApiResponse.success("Already has blockchain ID", request.getBlockchainRequestId().toString()));
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Fix failed: " + e.getMessage()));
        }
    }
 // In DonationRequestController.java - Add this endpoint
    @GetMapping("/active-with-wallets")
    public ResponseEntity<ApiResponse<List<DonationRequest>>> getActiveRequestsWithWallets() {
        try {
            List<DonationRequest> requests = donationRequestService.getActiveRequests();
            
            // Log for debugging
            System.out.println("🔄 Fetching active requests with wallets...");
            for (DonationRequest request : requests) {
                System.out.println("📋 Campaign: " + request.getTitle() + 
                                 " | NGO: " + (request.getNgo() != null ? request.getNgo().getName() : "NULL") +
                                 " | Wallet: " + (request.getNgo() != null ? request.getNgo().getWalletAddress() : "NULL"));
            }
            
            return ResponseEntity.ok(ApiResponse.success("Active requests with wallets retrieved", requests));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}