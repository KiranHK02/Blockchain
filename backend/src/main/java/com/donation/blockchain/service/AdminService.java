package com.donation.blockchain.service;

import com.donation.blockchain.dto.OfflineNgoRegistrationDTO;
import com.donation.blockchain.model.NGO;
import com.donation.blockchain.repository.NGORepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {
    
    private final NGORepository ngoRepository;
    private final RealBlockchainService blockchainService;
    
 // In AdminService.java - Update registerNgoOffline method
    public NGO registerNgoOffline(OfflineNgoRegistrationDTO dto) {
        // Check if NGO already registered with this government number
        if (ngoRepository.existsByGovtRegNumber(dto.getGovtRegNumber())) {
            throw new RuntimeException("NGO with registration number " + dto.getGovtRegNumber() + " already exists");
        }
        
        // ✅ NEW: Validate wallet address
        if (dto.getWalletAddress() == null || dto.getWalletAddress().trim().isEmpty()) {
            throw new RuntimeException("Wallet address is required for NGO registration");
        }
        
        if (!dto.getWalletAddress().startsWith("0x") || dto.getWalletAddress().length() != 42) {
            throw new RuntimeException("Invalid wallet address format. Must start with '0x' and be 42 characters long");
        }
        
        // Generate unique blockchain NGO ID
        String blockchainNgoId = generateBlockchainNgoId(dto.getStateCode());
        
        // Create NGO entity
        NGO ngo = new NGO();
        
        // Basic Info
        ngo.setName(dto.getName());
        ngo.setEmail(dto.getEmail());
        ngo.setDescription(dto.getDescription());
        ngo.setPhone(dto.getPhone());
        ngo.setAddress(dto.getAddress());
        
        // Government Registration
        ngo.setGovtRegNumber(dto.getGovtRegNumber());
        ngo.setContactPerson(dto.getContactPerson());
        
        // ✅ FIXED: Blockchain Identification - Use provided wallet address
        ngo.setBlockchainNgoId(blockchainNgoId);
        ngo.setWalletAddress(dto.getWalletAddress()); // Use the provided wallet
        
        // Verification Status
        ngo.setVerified(true);
        ngo.setPhysicallyVerified(true);
        ngo.setVerifiedByAdmin(dto.getVerifiedByAdmin());
        ngo.setVerifiedDate(LocalDateTime.now());
        ngo.setVerificationOffice(dto.getVerificationOffice());
        ngo.setVerificationNotes(dto.getVerificationNotes());
        
        // Save to database
        NGO savedNgo = ngoRepository.save(ngo);
        
        // Verify on blockchain (optional)
        try {
            blockchainService.verifyNgo(savedNgo.getBlockchainNgoId(), savedNgo.getWalletAddress());
        } catch (Exception e) {
            System.out.println("⚠️ Blockchain verification failed: " + e.getMessage());
            // Continue anyway - NGO is registered in database
        }
        
        return savedNgo;
    }
    
    private String generateBlockchainNgoId(String stateCode) {
        String year = String.valueOf(LocalDate.now().getYear());
        Long lastSequence = ngoRepository.findMaxSequenceByStateAndYear(stateCode, year);
        Long nextSequence = (lastSequence == null) ? 1 : lastSequence + 1;
        return String.format("NGO_%s_%s_%03d", stateCode, year, nextSequence);
    }
    
    private String generateWalletAddress() {
        // Generate a simple wallet address for demo
        // In production, you'd use proper wallet generation
        return "0x" + System.currentTimeMillis() + "NGO";
    }
    
    public List<NGO> getAllPhysicallyVerifiedNgos() {
        return ngoRepository.findByPhysicallyVerifiedTrue();
    }
    
    public NGO getNgoByBlockchainId(String blockchainNgoId) {
        return ngoRepository.findByBlockchainNgoId(blockchainNgoId)
                .orElseThrow(() -> new RuntimeException("NGO not found: " + blockchainNgoId));
    }
}