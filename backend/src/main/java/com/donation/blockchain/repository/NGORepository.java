package com.donation.blockchain.repository;

import com.donation.blockchain.model.NGO;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface NGORepository extends JpaRepository<NGO, Long> {

    // ✅ NEW: Find NGO by user email (optional, depends on your user–NGO mapping)
    @Query("SELECT n FROM NGO n WHERE n.email = ?1")
    Optional<NGO> findByEmail(String email);

    // ✅ NEW: Get all NGOs with their campaigns and donations (for admin dashboard)
    @Query("SELECT DISTINCT n FROM NGO n LEFT JOIN FETCH n.donationRequests")
    List<NGO> findAllWithCampaigns();

    // ✅ Existing: Find by government registration number (physical documents)
    Optional<NGO> findByGovtRegNumber(String govtRegNumber);
    boolean existsByGovtRegNumber(String govtRegNumber);

    // ✅ Existing: Find by blockchain ID (our generated ID)
    Optional<NGO> findByBlockchainNgoId(String blockchainNgoId);
    boolean existsByBlockchainNgoId(String blockchainNgoId);

    // ✅ Existing: Find by wallet address
    Optional<NGO> findByWalletAddress(String walletAddress);

    // ✅ Existing: Find all physically verified NGOs
    List<NGO> findByPhysicallyVerifiedTrue();

    // ✅ Existing: Find NGOs by verification office
    List<NGO> findByVerificationOffice(String verificationOffice);

    // ✅ Existing: Generate next NGO blockchain ID sequence
    @Query("SELECT MAX(CAST(SUBSTRING(n.blockchainNgoId, 12, 3) AS long)) " +
           "FROM NGO n WHERE n.blockchainNgoId LIKE CONCAT('NGO_', :stateCode, '_', :year, '_%')")
    Long findMaxSequenceByStateAndYear(@Param("stateCode") String stateCode,
                                       @Param("year") String year);
}
