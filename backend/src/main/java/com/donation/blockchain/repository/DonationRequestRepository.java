package com.donation.blockchain.repository;

import com.donation.blockchain.model.DonationRequest;
import com.donation.blockchain.model.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DonationRequestRepository extends JpaRepository<DonationRequest, Long> {

    // ✅ FIXED: Use JOIN FETCH to ensure NGO is loaded with wallet
    @Query("SELECT DISTINCT dr FROM DonationRequest dr JOIN FETCH dr.ngo WHERE dr.status = :status")
    List<DonationRequest> findByStatusWithNGO(@Param("status") RequestStatus status);

    // ✅ Helper method to quickly get active requests with NGO info
    default List<DonationRequest> findActiveRequestsWithNGO() {
        return findByStatusWithNGO(RequestStatus.ACTIVE);
    }

    // ✅ NEW: Count campaigns by NGO ID
    @Query("SELECT COUNT(dr) FROM DonationRequest dr WHERE dr.ngo.id = ?1")
    Long countByNgoId(Long ngoId);

    // ✅ NEW: Get requests by NGO ID with donations
    @Query("SELECT DISTINCT dr FROM DonationRequest dr LEFT JOIN FETCH dr.donations WHERE dr.ngo.id = ?1")
    List<DonationRequest> findByNgoIdWithDonations(Long ngoId);

    // ✅ NEW: Get all requests with NGO and donation details
    @Query("SELECT DISTINCT dr FROM DonationRequest dr JOIN FETCH dr.ngo LEFT JOIN FETCH dr.donations")
    List<DonationRequest> findAllWithNgoAndDonations();

    // ✅ Existing query methods
    List<DonationRequest> findByStatus(RequestStatus status);

    List<DonationRequest> findByNgoGovtRegNumber(String govtRegNumber);

    @Query("SELECT dr FROM DonationRequest dr WHERE dr.ngo.govtRegNumber = :govtId")
    List<DonationRequest> findByNgoGovtId(@Param("govtId") String govtId);

    boolean existsByBlockchainRequestId(Long blockchainRequestId);
}
