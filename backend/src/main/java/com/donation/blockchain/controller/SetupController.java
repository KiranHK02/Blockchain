package com.donation.blockchain.controller;

import com.donation.blockchain.dto.ApiResponse;
import com.donation.blockchain.service.RealBlockchainService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/setup")
@RequiredArgsConstructor
public class SetupController {
    
    private final RealBlockchainService blockchainService;
    
    @PostMapping("/init-test-data")
    public ResponseEntity<ApiResponse<String>> initializeTestData() {
        try {
            blockchainService.setupTestNGOs();
            return ResponseEntity.ok(ApiResponse.success("Test data initialization started", "Check logs for details"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Setup failed: " + e.getMessage()));
        }
    }
}