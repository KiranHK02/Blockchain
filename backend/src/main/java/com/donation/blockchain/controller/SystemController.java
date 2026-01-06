package com.donation.blockchain.controller;

import com.donation.blockchain.dto.ApiResponse;
import com.donation.blockchain.service.SystemIntegrationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/system")
@RequiredArgsConstructor
public class SystemController {
    
    private final SystemIntegrationService systemIntegrationService;
    
    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSystemHealth() {
        try {
            Map<String, Object> health = systemIntegrationService.getSystemHealth();
            return ResponseEntity.ok(ApiResponse.success("System health check", health));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Health check failed: " + e.getMessage()));
        }
    }
    
    @GetMapping("/request/{requestId}/details")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRequestDetails(@PathVariable Long requestId) {
        try {
            Map<String, Object> details = systemIntegrationService.getRequestDetails(requestId);
            return ResponseEntity.ok(ApiResponse.success("Request details", details));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to get details: " + e.getMessage()));
        }
    }
    
    @PostMapping("/request/{requestId}/sync")
    public ResponseEntity<ApiResponse<String>> syncBlockchainData(@PathVariable Long requestId) {
        try {
            String result = systemIntegrationService.syncBlockchainData(requestId);
            return ResponseEntity.ok(ApiResponse.success("Blockchain sync", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Sync failed: " + e.getMessage()));
        }
    }
}