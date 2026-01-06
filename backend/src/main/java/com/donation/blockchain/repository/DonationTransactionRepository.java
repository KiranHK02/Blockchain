package com.donation.blockchain.repository;

import com.donation.blockchain.model.DonationTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.math.BigDecimal;

public interface DonationTransactionRepository extends JpaRepository<DonationTransaction, Long> {

    
    @Query("SELECT SUM(d.amount) FROM DonationTransaction d WHERE d.donationRequest.id = ?1")
    BigDecimal sumDonationsByRequestId(Long requestId);
    
    boolean existsByTransactionHash(String transactionHash);
    List<DonationTransaction> findByDonorEmail(String donorEmail);
    

    
    // NEW: Get donations by donor wallet address
   
    
    // NEW: Get donations for a specific request
    @Query("SELECT dt FROM DonationTransaction dt WHERE dt.donationRequest.id = ?1")
    List<DonationTransaction> findByRequestId(Long requestId);
    

    
    // NEW: Get donation count by request

    // NEW: Get donations by NGO ID
    @Query("SELECT dt FROM DonationTransaction dt WHERE dt.donationRequest.ngo.id = ?1")
    List<DonationTransaction> findByNgoId(Long ngoId);
    
    // NEW: Get total donations received by an NGO
    @Query("SELECT COALESCE(SUM(dt.amount), 0) FROM DonationTransaction dt WHERE dt.donationRequest.ngo.id = ?1")
    BigDecimal getTotalDonationsByNgoId(Long ngoId);
    
    // NEW: Count donations by request ID
    @Query("SELECT COUNT(dt) FROM DonationTransaction dt WHERE dt.donationRequest.id = ?1")
    Long countByRequestId(Long requestId);
    
    // Existing: Get donations by donor wallet address
    List<DonationTransaction> findByDonorWalletAddress(String donorWalletAddress);
    
    // Existing: Get donations by request ID
    List<DonationTransaction> findByDonationRequestId(Long requestId);
}