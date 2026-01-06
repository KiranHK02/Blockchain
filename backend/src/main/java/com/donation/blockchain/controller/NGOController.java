package com.donation.blockchain.controller;

import com.donation.blockchain.dto.ApiResponse;
import com.donation.blockchain.dto.NGORegistrationDTO;
import com.donation.blockchain.model.NGO;
import com.donation.blockchain.service.NGOService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ngo")
@RequiredArgsConstructor
public class NGOController {
    
    private final NGOService ngoService;
    
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<NGO>> registerNGO(@RequestBody NGORegistrationDTO registrationDTO) {
        try {
            NGO ngo = ngoService.registerNGO(registrationDTO);
            return ResponseEntity.ok(ApiResponse.success("NGO registered successfully", ngo));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @GetMapping("/{govtId}")
    public ResponseEntity<ApiResponse<NGO>> getNGO(@PathVariable String govtId) {
        try {
            NGO ngo = ngoService.getNGOByGovtId(govtId);
            return ResponseEntity.ok(ApiResponse.success("NGO found", ngo));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
 // In NGOController.java - Add endpoint to get NGO by ID with wallet
    @GetMapping("/with-wallet/{govtId}")
    public ResponseEntity<ApiResponse<NGO>> getNGOWithWallet(@PathVariable String govtId) {
        try {
            NGO ngo = ngoService.getNGOByGovtId(govtId);
            if (ngo.getWalletAddress() == null) {
                return ResponseEntity.badRequest().body(
                    ApiResponse.error("NGO wallet address not configured")
                );
            }
            return ResponseEntity.ok(ApiResponse.success("NGO found with wallet", ngo));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}