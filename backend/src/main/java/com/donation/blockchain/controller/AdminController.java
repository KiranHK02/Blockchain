package com.donation.blockchain.controller;

import com.donation.blockchain.dto.ApiResponse;
import com.donation.blockchain.dto.OfflineNgoRegistrationDTO;
import com.donation.blockchain.model.NGO;
import com.donation.blockchain.service.AdminService;
import com.donation.blockchain.service.AdminAuthService;
import com.donation.blockchain.service.RealBlockchainService;
import com.donation.blockchain.service.VerificationService;
import com.donation.blockchain.util.JwtUtil;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Slf4j
public class AdminController {
    
    private final RealBlockchainService realBlockchainService;
    private final VerificationService verificationService;
    private final AdminService adminService;
    private final AdminAuthService adminAuthService;
    private final JwtUtil jwtUtil;
    
    /**
     * JWT-PROTECTED: Register NGO offline
     */
    @PostMapping("/register-ngo-offline")
    public ResponseEntity<ApiResponse<NGO>> registerNgoOffline(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody OfflineNgoRegistrationDTO dto) {
        
        try {
            log.info("🔐 ADMIN ACTION: Attempting to register NGO - {}", dto.getGovtRegNumber());
            
            // STEP 1: Verify JWT Admin Authorization
            if (!validateAdminAuthorization(authHeader)) {
                return ResponseEntity.status(403).body(
                    ApiResponse.error("❌ Access denied: Invalid or expired admin token")
                );
            }
            
            // STEP 2: Extract admin info from JWT for logging
            String token = authHeader.substring(7);
            String adminEmail = jwtUtil.extractEmail(token);
            
            log.info("✅ ADMIN AUTHORIZED: {} registering NGO", adminEmail);
            
            // STEP 3: Register the NGO
            NGO ngo = adminService.registerNgoOffline(dto);
            
            return ResponseEntity.ok(ApiResponse.success(
                "✅ NGO registered successfully by admin " + adminEmail + "! ID: " + ngo.getBlockchainNgoId(), 
                ngo
            ));
            
        } catch (Exception e) {
            log.error("❌ Registration failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(
                ApiResponse.error("Registration failed: " + e.getMessage())
            );
        }
    }
    
    /**
     * JWT-PROTECTED: Verify NGO on blockchain
     */
    @PostMapping("/verify-ngo")
    public ResponseEntity<ApiResponse<String>> verifyNgoOnBlockchain(
            @RequestHeader("Authorization") String authHeader,
            @RequestParam String govtId,
            @RequestParam String walletAddress) {
        
        try {
            log.info("🔐 ADMIN ACTION ATTEMPT: Verifying NGO {} with wallet {}", govtId, walletAddress);
            
            // STEP 1: Verify JWT Admin Authorization
            if (!validateAdminAuthorization(authHeader)) {
                log.warn("🚫 UNAUTHORIZED ACCESS ATTEMPT: Invalid admin token");
                return ResponseEntity.status(403).body(
                    ApiResponse.error("ACCESS DENIED: Invalid admin token")
                );
            }
            
            // STEP 2: Verify blockchain contract ownership
            if (!realBlockchainService.isContractOwner()) {
                log.warn("🚫 UNAUTHORIZED: Admin is not contract owner");
                return ResponseEntity.status(403).body(
                    ApiResponse.error("ACCESS DENIED: Only contract owner can verify NGOs")
                );
            }
            
            // STEP 3: Extract admin info for logging
            String token = authHeader.substring(7);
            String adminEmail = jwtUtil.extractEmail(token);
            
            log.info("🔐 ADMIN VERIFIED: {} proceeding with NGO verification", adminEmail);
            String result = realBlockchainService.verifyNgo(govtId, walletAddress);
            
            return ResponseEntity.ok(ApiResponse.success("NGO verified by admin " + adminEmail, result));
            
        } catch (Exception e) {
            log.error("Admin verification failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(
                ApiResponse.error("Admin verification failed: " + e.getMessage())
            );
        }
    }
    
    /**
     * Check if current JWT token represents an admin
     */
    @GetMapping("/verify-token")
    public ResponseEntity<ApiResponse<Map<String, String>>> verifyAdminToken(
            @RequestHeader("Authorization") String authHeader) {
        
        try {
            if (!validateAdminAuthorization(authHeader)) {
                return ResponseEntity.status(403).body(
                    ApiResponse.error("Invalid or non-admin token")
                );
            }
            
            String token = authHeader.substring(7);
            Map<String, String> adminInfo = Map.of(
                "email", jwtUtil.extractEmail(token),
                "role", jwtUtil.extractRole(token),
                "status", "valid_admin"
            );
            
            return ResponseEntity.ok(ApiResponse.success("✅ Valid admin token", adminInfo));
            
        } catch (Exception e) {
            return ResponseEntity.status(403).body(
                ApiResponse.error("Token verification failed: " + e.getMessage())
            );
        }
    }
    
    /**
     * Check if current configured account is contract owner (ADMIN)
     */
    @GetMapping("/verify-identity")
    public ResponseEntity<ApiResponse<Boolean>> verifyAdminIdentity(
            @RequestHeader("Authorization") String authHeader) {
        
        try {
            // Verify JWT first
            if (!validateAdminAuthorization(authHeader)) {
                return ResponseEntity.status(403).body(
                    ApiResponse.error("Invalid admin token")
                );
            }
            
            boolean isOwner = realBlockchainService.isContractOwner();
            String message = isOwner ? 
                "✅ You are the contract owner (ADMIN)" : 
                "❌ You are NOT the contract owner";
            
            return ResponseEntity.ok(ApiResponse.success(message, isOwner));
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                ApiResponse.error("Identity verification failed: " + e.getMessage())
            );
        }
    }
    
    /**
     * Check if an NGO is verified on blockchain
     */
 @GetMapping("/check-verification")
    public ResponseEntity<ApiResponse<Boolean>> checkNgoVerification(
            @RequestHeader("Authorization") String authHeader,
            @RequestParam String govtId) {
        
        if (!validateAdminAuthorization(authHeader)) {
            return ResponseEntity.status(403).body(ApiResponse.error("Access denied: Invalid admin token"));
        }
        
        try {
            boolean isVerified = realBlockchainService.isNgoVerified(govtId);
            String message = isVerified ? 
                "✅ NGO is verified on blockchain" : 
                "❌ NGO is NOT verified on blockchain";
            
            return ResponseEntity.ok(ApiResponse.success(message, isVerified));
            
        } catch (Exception e) {
            log.error("Verification check failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(
                ApiResponse.error("Verification check failed: " + e.getMessage())
            );
        }
    }

    @GetMapping("/physical-ngos")
    public ResponseEntity<ApiResponse<List<NGO>>> getPhysicalNgos(
            @RequestHeader("Authorization") String authHeader) {
        
        if (!validateAdminAuthorization(authHeader)) {
            return ResponseEntity.status(403).body(ApiResponse.error("Access denied: Invalid admin token"));
        }
        
        try {
            List<NGO> ngos = adminService.getAllPhysicallyVerifiedNgos();
            return ResponseEntity.ok(ApiResponse.success("Physical NGOs retrieved", ngos));
        } catch (Exception e) {
            log.error("Failed to get NGOs: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to get NGOs: " + e.getMessage()));
        }
    }

    @GetMapping("/ngo/{blockchainNgoId}")
    public ResponseEntity<ApiResponse<NGO>> getNgoByBlockchainId(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable String blockchainNgoId) {
        
        if (!validateAdminAuthorization(authHeader)) {
            return ResponseEntity.status(403).body(ApiResponse.error("Access denied: Invalid admin token"));
        }
        
        try {
            NGO ngo = adminService.getNgoByBlockchainId(blockchainNgoId);
            return ResponseEntity.ok(ApiResponse.success("NGO details", ngo));
        } catch (Exception e) {
            log.error("Failed to get NGO by blockchain ID: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @GetMapping("/verification-stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVerificationStats(
            @RequestHeader("Authorization") String authHeader) {
        
        if (!validateAdminAuthorization(authHeader)) {
            return ResponseEntity.status(403).body(ApiResponse.error("Access denied: Invalid admin token"));
        }
        
        try {
            Map<String, Object> stats = verificationService.getVerificationSummary();
            return ResponseEntity.ok(ApiResponse.success("Verification statistics", stats));
        } catch (Exception e) {
            log.error("Failed to get verification stats: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @GetMapping("/physical-ngos/export")
    public ResponseEntity<List<NGO>> exportPhysicalNgos(
            @RequestHeader("Authorization") String authHeader) {
        
        if (!validateAdminAuthorization(authHeader)) {
            return ResponseEntity.status(403).build();
        }
        
        try {
            List<NGO> ngos = adminService.getAllPhysicallyVerifiedNgos();
            return ResponseEntity.ok(ngos);
        } catch (Exception e) {
            log.error("Failed to export NGOs: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * FIXED: Consistent authorization validation helper method
     */
    private boolean validateAdminAuthorization(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            log.warn("🚫 Missing or invalid Authorization header");
            return false;
        }
        return adminAuthService.verifyAdminAuthorization(authHeader);
    }
    
    
}