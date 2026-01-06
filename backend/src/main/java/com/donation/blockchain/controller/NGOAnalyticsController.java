package com.donation.blockchain.controller;

import com.donation.blockchain.dto.ApiResponse;
import com.donation.blockchain.dto.NGODonationAnalyticsDTO;
import com.donation.blockchain.service.DonationService;
import com.donation.blockchain.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ngo")
@RequiredArgsConstructor
public class NGOAnalyticsController {
    
    private final DonationService donationService;
    private final JwtUtil jwtUtil;
    
    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<NGODonationAnalyticsDTO>> getNGOAnalytics(
            @RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.substring(7);
            String email = jwtUtil.extractEmail(token);
            
            // In real implementation, you'd get NGO ID from user association
            // For now, we'll use a simplified approach
            // You need to implement logic to get NGO ID from user email
            
            // This is a placeholder - implement based on your user-NGO relationship
            Long ngoId = getNgoIdFromUserEmail(email);
            
            NGODonationAnalyticsDTO analytics = donationService.getNGODonationAnalytics(ngoId);
            return ResponseEntity.ok(ApiResponse.success("NGO analytics retrieved", analytics));
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                ApiResponse.error("Failed to get NGO analytics: " + e.getMessage())
            );
        }
    }
    
    private Long getNgoIdFromUserEmail(String email) {
        // Implement this method based on your user-NGO relationship
        // This is a placeholder implementation
        return 1L; // You need to query your database to get the actual NGO ID
    }
}