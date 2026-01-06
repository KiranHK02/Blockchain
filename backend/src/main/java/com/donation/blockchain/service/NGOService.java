package com.donation.blockchain.service;

import com.donation.blockchain.dto.NGORegistrationDTO;
import com.donation.blockchain.model.NGO;
import com.donation.blockchain.repository.NGORepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Transactional
public class NGOService {
    private final NGORepository ngoRepository;
    private final RealBlockchainService blockchainService;

    public NGO registerNGO(NGORegistrationDTO registrationDTO) {
        // Check if NGO already exists - use governmentId instead of govtId
        if (ngoRepository.existsByGovtRegNumber(registrationDTO.getGovernmentId())) {
            throw new RuntimeException("NGO with this Government ID already exists");
        }
        // Verify NGO on blockchain
        boolean isVerified = blockchainService.isNgoVerified(registrationDTO.getGovernmentId());
        if (!isVerified) {
            throw new RuntimeException("NGO is not verified on blockchain. Contact administrator.");
        }
        // Create new NGO
        NGO ngo = new NGO();
        ngo.setGovtRegNumber(registrationDTO.getGovernmentId());
        ngo.setName(registrationDTO.getName()); // You need to add 'name' field to NGORegistrationDTO
        ngo.setEmail(registrationDTO.getEmail());
        ngo.setDescription(registrationDTO.getDescription()); // You need to add 'description' field
        ngo.setWalletAddress(registrationDTO.getWalletAddress()); // You need to add 'walletAddress' field
        ngo.setVerified(true);

        return ngoRepository.save(ngo);
    }

    public NGO getNGOByGovtId(String govtId) {
        return ngoRepository.findByGovtRegNumber(govtId)
            .orElseThrow(() -> new RuntimeException("NGO not found"));
    }
}