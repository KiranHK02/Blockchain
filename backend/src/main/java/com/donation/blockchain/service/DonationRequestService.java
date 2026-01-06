package com.donation.blockchain.service;


import com.donation.blockchain.dto.DonationRequestDTO;
import com.donation.blockchain.model.DonationRequest;
import com.donation.blockchain.model.NGO;
import com.donation.blockchain.model.RequestStatus;
import com.donation.blockchain.repository.DonationRequestRepository;
import com.donation.blockchain.repository.NGORepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import org.web3j.utils.Convert;

import java.math.BigDecimal;
import java.math.BigInteger;

@Service
@RequiredArgsConstructor
@Transactional
public class DonationRequestService {
    
    private final DonationRequestRepository donationRequestRepository;
    private final NGOService ngoService;
    private final NGORepository ngoRepository;
    private final RealBlockchainService realBlockchainService;
    
    private final RealBlockchainService blockchainService;
    
    public DonationRequest createRequest(DonationRequestDTO requestDTO, NGO authenticatedNgo) {
        // Use the authenticated NGO
        NGO ngo = authenticatedNgo;
        
        // Verify NGO is registered in our system and on blockchain
        if (!ngo.isVerified()) {
            throw new RuntimeException("NGO is not verified: " + ngo.getGovtRegNumber());
        }
        
        // Verify NGO is blockchain verified
        if (!realBlockchainService.isNgoVerified(ngo.getGovtRegNumber())) {
            throw new RuntimeException("NGO is not verified on blockchain: " + ngo.getGovtRegNumber());
        }
        
        // Create donation request on blockchain
        BigInteger goalAmountWei = Convert.toWei(requestDTO.getGoalAmount().toString(), Convert.Unit.ETHER).toBigInteger();
        BigInteger blockchainRequestId = realBlockchainService.createDonationRequest(
            ngo.getGovtRegNumber(),  // Use authenticated NGO's government ID
            requestDTO.getTitle(),
            requestDTO.getDescription(),
            goalAmountWei
        );
        
        // Create donation request in database
        DonationRequest request = new DonationRequest();
        request.setTitle(requestDTO.getTitle());
        request.setDescription(requestDTO.getDescription());
        request.setGoalAmount(requestDTO.getGoalAmount());
        request.setDeadline(requestDTO.getDeadline());
        request.setNgo(ngo);  // Use authenticated NGO
        request.setStatus(RequestStatus.ACTIVE);
        request.setBlockchainRequestId(blockchainRequestId.longValue());
        request.setCreationTransactionHash("mock-tx-hash");
        
        return donationRequestRepository.save(request);
    }
    // Add method to get blockchain donations
    public BigDecimal getBlockchainDonations(Long requestId) {
        DonationRequest request = donationRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        
        if (request.getBlockchainRequestId() == null) {
            return BigDecimal.ZERO;
        }
        
        BigInteger donationsWei = blockchainService.getTotalDonations(
            BigInteger.valueOf(request.getBlockchainRequestId())
        );
        
        return Convert.fromWei(donationsWei.toString(), Convert.Unit.ETHER);
    }


    
    public List<DonationRequest> getActiveRequests() {
        // ✅ FIXED: Use the method that ensures NGO wallet is loaded
        List<DonationRequest> requests = donationRequestRepository.findActiveRequestsWithNGO();
        
        // Debug: Print wallet addresses
        System.out.println("=== DEBUG: NGO WALLET ADDRESSES ===");
        for (DonationRequest request : requests) {
            if (request.getNgo() != null) {
                System.out.println("🏷️ Campaign: " + request.getTitle());
                System.out.println("🏢 NGO: " + request.getNgo().getName());
                System.out.println("💰 Wallet: " + request.getNgo().getWalletAddress());
                System.out.println("---");
            } else {
                System.out.println("❌ Campaign " + request.getTitle() + " has NULL NGO!");
            }
        }
        
        return requests;
    }
    
    public List<DonationRequest> getRequestsByNGO(String govtId) {
        return donationRequestRepository.findByNgoGovtId(govtId);
    }
}