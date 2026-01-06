package com.donation.blockchain.controller;

import com.donation.blockchain.dto.ApiResponse;
import com.donation.blockchain.dto.DonationHistoryDTO;
import com.donation.blockchain.service.DonationService;
import com.donation.blockchain.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/donations")
@RequiredArgsConstructor
public class DonationHistoryController {
    
    private final DonationService donationService;
    private final JwtUtil jwtUtil;
    
    @GetMapping("/donor/history")
    public ResponseEntity<ApiResponse<List<DonationHistoryDTO>>> getDonorHistory(
            @RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.substring(7);
            String donorWallet = jwtUtil.extractWalletAddress(token);
            
            if (donorWallet == null) {
                return ResponseEntity.badRequest().body(
                    ApiResponse.error("Donor wallet address not found in token")
                );
            }
            
            List<DonationHistoryDTO> history = donationService.getDonationHistoryForDonor(donorWallet);
            return ResponseEntity.ok(ApiResponse.success("Donation history retrieved", history));
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                ApiResponse.error("Failed to get donation history: " + e.getMessage())
            );
        }
    }
    
    @GetMapping("/campaign/{requestId}/donors")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getCampaignDonors(@PathVariable Long requestId) {
        try {
            List<Map<String, Object>> donors = donationService.getDonorsForCampaign(requestId).stream()
                .map(donation -> Map.<String, Object>of(
                    "donorWallet", donation.getDonorWalletAddress(),
                    "amount", donation.getAmount(),
                    "timestamp", donation.getTimestamp(),
                    "donorName", donation.getDonorName() != null ? donation.getDonorName() : "Anonymous",
                    "message", donation.getMessage() != null ? donation.getMessage() : ""
                ))
                .collect(Collectors.toList());
                
            return ResponseEntity.ok(ApiResponse.success("Campaign donors retrieved", donors));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                ApiResponse.error("Failed to get campaign donors: " + e.getMessage())
            );
        }
    }

}