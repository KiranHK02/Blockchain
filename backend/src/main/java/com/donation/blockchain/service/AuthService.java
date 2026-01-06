package com.donation.blockchain.service;

import com.donation.blockchain.dto.*;
import com.donation.blockchain.model.NGO;
import com.donation.blockchain.model.User;
import com.donation.blockchain.model.UserRole;
import com.donation.blockchain.repository.NGORepository;
import com.donation.blockchain.repository.UserRepository;
import com.donation.blockchain.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.web3j.crypto.Credentials;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {
    
    private final UserRepository userRepository;
    private final NGORepository ngoRepository;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;
    private final RealBlockchainService blockchainService;
    
    // CHANGED: Now using private keys instead of addresses
    @Value("${admin.private-keys}")
    private String adminPrivateKeysConfig;
    
 // In AuthService.java - Update registerNGO method
    public AuthResponse registerNGO(NGORegistrationDTO registrationDTO) {
        try {
            // Validate government ID exists in NGO table (physical verification)
            Optional<NGO> existingNGO = ngoRepository.findByGovtRegNumber(registrationDTO.getGovernmentId());
            if (existingNGO.isEmpty()) {
                return AuthResponse.error("Government ID not found. Please visit government office for physical verification.");
            }
            
            // ✅ NEW: Validate wallet address is provided and valid
            if (registrationDTO.getWalletAddress() == null || registrationDTO.getWalletAddress().trim().isEmpty()) {
                return AuthResponse.error("Wallet address is required for NGO registration");
            }
            
            if (!registrationDTO.getWalletAddress().startsWith("0x") || registrationDTO.getWalletAddress().length() != 42) {
                return AuthResponse.error("Invalid wallet address format. Must start with '0x' and be 42 characters long");
            }
            
            // Check if NGO already registered as user
            if (userRepository.existsByGovernmentId(registrationDTO.getGovernmentId())) {
                return AuthResponse.error("NGO already registered with this Government ID");
            }
            
            // Check email availability
            if (userRepository.existsByEmail(registrationDTO.getEmail())) {
                return AuthResponse.error("Email already registered");
            }
            
            // Validate password
            if (!registrationDTO.getPassword().equals(registrationDTO.getConfirmPassword())) {
                return AuthResponse.error("Passwords do not match");
            }
            
            // ✅ NEW: Update the NGO with wallet address (FIX THE CORE ISSUE)
            NGO ngo = existingNGO.get();
            ngo.setWalletAddress(registrationDTO.getWalletAddress()); // This was missing!
            ngo.setEmail(registrationDTO.getEmail());
            ngo.setName(registrationDTO.getName());
            ngo.setDescription(registrationDTO.getDescription());
            NGO updatedNGO = ngoRepository.save(ngo); // Save the updated NGO with wallet
            
            // Create user
            User user = new User();
            user.setRole(UserRole.NGO);
            user.setEmail(registrationDTO.getEmail());
            user.setPassword(passwordEncoder.encode(registrationDTO.getPassword()));
            user.setGovernmentId(registrationDTO.getGovernmentId());
            user.setNgo(updatedNGO); // Use the updated NGO
            
            User savedUser = userRepository.save(user);
            
            // Generate token
            String token = jwtUtil.generateToken(savedUser.getEmail(), UserRole.NGO.name());
            
            return AuthResponse.success(
                "NGO registered successfully",
                token,
                UserRole.NGO,
                savedUser.getEmail(),
                savedUser.getGovernmentId(),
                updatedNGO
            );
            
        } catch (Exception e) {
            return AuthResponse.error("Registration failed: " + e.getMessage());
        }
    }
    
    public AuthResponse registerDonor(LoginRequest registerRequest) {
        try {
            // Check email availability
            if (userRepository.existsByEmail(registerRequest.getEmail())) {
                return AuthResponse.error("Email already registered");
            }
            
            // Create donor user
            User user = new User();
            user.setRole(UserRole.DONOR);
            user.setEmail(registerRequest.getEmail());
            user.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
            
            User savedUser = userRepository.save(user);
            
            // Generate token
            String token = jwtUtil.generateToken(savedUser.getEmail(), UserRole.DONOR.name());
            
            return AuthResponse.success(
                "Donor registered successfully",
                token,
                UserRole.DONOR,
                savedUser.getEmail(),
                null, // governmentId is null for donors
                null  // userData is null for donors
            );
            
        } catch (Exception e) {
            return AuthResponse.error("Registration failed: " + e.getMessage());
        }
    }
    
    public AuthResponse login(LoginRequest loginRequest) {
        try {
            switch (loginRequest.getRole()) {
                case NGO:
                    return loginNGO(loginRequest);
                case DONOR:
                    return loginDonor(loginRequest);
                case ADMIN:
                    return loginAdmin(loginRequest);
                default:
                    return AuthResponse.error("Invalid role");
            }
        } catch (Exception e) {
            return AuthResponse.error("Login failed: " + e.getMessage());
        }
    }
    
    private AuthResponse loginNGO(LoginRequest loginRequest) {
        // NGO can login with government ID OR email
        Optional<User> user;
        if (loginRequest.getGovernmentId() != null && !loginRequest.getGovernmentId().isEmpty()) {
            user = userRepository.findByGovernmentId(loginRequest.getGovernmentId());
        } else {
            user = userRepository.findByEmail(loginRequest.getEmail());
        }
        
        if (user.isEmpty() || user.get().getRole() != UserRole.NGO) {
            return AuthResponse.error("Invalid NGO credentials");
        }
        
        if (!passwordEncoder.matches(loginRequest.getPassword(), user.get().getPassword())) {
            return AuthResponse.error("Invalid password");
        }
        
        String token = jwtUtil.generateToken(user.get().getEmail(), UserRole.NGO.name());
        
        return AuthResponse.success(
            "NGO login successful",
            token,
            UserRole.NGO,
            user.get().getEmail(),
            user.get().getGovernmentId(),
            user.get().getNgo()
        );
    }
    
    private AuthResponse loginDonor(LoginRequest loginRequest) {
        Optional<User> user = userRepository.findByEmail(loginRequest.getEmail());
        
        if (user.isEmpty() || user.get().getRole() != UserRole.DONOR) {
            return AuthResponse.error("Invalid donor credentials");
        }
        
        if (!passwordEncoder.matches(loginRequest.getPassword(), user.get().getPassword())) {
            return AuthResponse.error("Invalid password");
        }
        
        String token = jwtUtil.generateToken(user.get().getEmail(), UserRole.DONOR.name());
        
        return AuthResponse.success(
            "Donor login successful",
            token,
            UserRole.DONOR,
            user.get().getEmail(),
            null, // governmentId is null for donors
            null  // userData is null for donors
        );
    }
    
    private AuthResponse loginAdmin(LoginRequest loginRequest) {
        try {
            // Verify private key is provided
            if (loginRequest.getPrivateKey() == null || loginRequest.getPrivateKey().isEmpty()) {
                return AuthResponse.error("Private key required for admin login");
            }
            
            String submittedPrivateKey = loginRequest.getPrivateKey().trim();
            
            // Get admin private keys from application.properties
            List<String> adminPrivateKeys = Arrays.asList(adminPrivateKeysConfig.split(","));
            
            // Clean up the private keys (remove whitespace)
            adminPrivateKeys = adminPrivateKeys.stream()
                .map(String::trim)
                .toList();
            
            log.info("🔐 Admin login attempt with private key: {}...", submittedPrivateKey.substring(0, 10) + "...");
            log.info("📋 Configured admin private keys: {}", adminPrivateKeys.stream()
                .map(key -> key.substring(0, 10) + "...")
                .toList());
            
            // Verify the private key is in the admin list
            boolean isAdmin = adminPrivateKeys.stream()
                .anyMatch(adminKey -> adminKey.equalsIgnoreCase(submittedPrivateKey));
            
            if (!isAdmin) {
                log.warn("🚫 Unauthorized admin access attempt with private key: {}...", submittedPrivateKey.substring(0, 10) + "...");
                log.info("📋 Allowed admin private keys: {}...", adminPrivateKeys.stream()
                    .map(key -> key.substring(0, 10) + "...")
                    .toList());
                return AuthResponse.error("Access denied: Not an authorized admin");
            }
            
            log.info("✅ Admin verification successful for private key: {}...", submittedPrivateKey.substring(0, 10) + "...");
            
            // Create credentials from the valid private key
            Credentials credentials = Credentials.create(submittedPrivateKey);
            String walletAddress = credentials.getAddress();
            log.info("💰 Derived wallet address: {}", walletAddress);
            
            // Check if admin user exists, if not create one
            Optional<User> existingUser = userRepository.findByWalletAddress(walletAddress);
            User adminUser;
            
            if (existingUser.isPresent()) {
                adminUser = existingUser.get();
                log.info("👤 Found existing admin user: {}", adminUser.getEmail());
            } else {
                adminUser = new User();
                adminUser.setRole(UserRole.ADMIN);
                adminUser.setWalletAddress(walletAddress);
                adminUser.setEmail(walletAddress.toLowerCase() + "@admin.blockchain");
                adminUser.setPassword(passwordEncoder.encode("blockchain-admin-" + System.currentTimeMillis()));
                adminUser = userRepository.save(adminUser);
                log.info("👤 Created new admin user: {}", adminUser.getEmail());
            }
            
            // Generate JWT token
            String token = jwtUtil.generateAdminToken(adminUser.getEmail(), walletAddress);

            return AuthResponse.success(
                "Admin login successful",
                token,
                UserRole.ADMIN,
                adminUser.getEmail(),
                null, // governmentId is null for admin
                Map.of("walletAddress", walletAddress, "isContractOwner", true)
            );
            
        } catch (Exception e) {
            log.error("❌ Admin login failed: {}", e.getMessage());
            return AuthResponse.error("Admin login failed: " + e.getMessage());
        }
    }
}