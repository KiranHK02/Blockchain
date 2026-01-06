package com.donation.blockchain.service;

import com.donation.blockchain.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminAuthService {
    
    private final JwtUtil jwtUtil;
    private final RealBlockchainService realBlockchainService;
    
    /**
     * Complete JWT admin verification
     */
    public boolean verifyAdminAuthorization(String authHeader) {
        try {
            // Step 1: Extract and validate JWT
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                log.warn("❌ Missing or invalid Authorization header");
                return false;
            }
            
            String token = authHeader.substring(7);
            
            if (!jwtUtil.validateAdminToken(token)) {
                log.warn("❌ Invalid or non-admin JWT token");
                return false;
            }
            
            // Step 2: Extract admin info from JWT
            String adminEmail = jwtUtil.extractEmail(token);
            String adminRole = jwtUtil.extractRole(token);
            
            log.info("🔐 JWT Admin Verified: {} ({})", adminEmail, adminRole);
            
            log.info("✅ Admin fully authorized via JWT");
            return true;
            
        } catch (Exception e) {
            log.error("❌ Admin authorization failed: {}", e.getMessage());
            return false;
        }
    }
    
    /**
     * Simple JWT-only admin verification
     */
    public boolean verifyAdminByJwtOnly(String authHeader) {
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return false;
            }
            
            String token = authHeader.substring(7);
            return jwtUtil.validateAdminToken(token);
            
        } catch (Exception e) {
            return false;
        }
    }
    
    /**
     * Get admin email from JWT
     */
    public String getAdminEmailFromToken(String authHeader) {
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return null;
            }
            
            String token = authHeader.substring(7);
            return jwtUtil.extractEmail(token);
            
        } catch (Exception e) {
            return null;
        }
    }
}