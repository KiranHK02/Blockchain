package com.donation.blockchain.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;

/*@Entity
@Table(name = "donation_requests")
@Data
@JsonIdentityInfo(generator = ObjectIdGenerators.PropertyGenerator.class, property = "id")
public class DonationRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String title;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(nullable = false)
    private BigDecimal goalAmount;
    
    private BigDecimal collectedAmount = BigDecimal.ZERO;
    
    @Enumerated(EnumType.STRING)
    private RequestStatus status = RequestStatus.ACTIVE;
    
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime deadline;
    
    // Blockchain fields
    private Long blockchainRequestId;
    private String creationTransactionHash;
    
    // FIXED: Use JsonBackReference to prevent circular serialization
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ngo_id", nullable = false)
    @JsonBackReference("ngo-requests")
    private NGO ngo;
    
    // FIXED: Use JsonManagedReference for the transactions side
    @OneToMany(mappedBy = "donationRequest", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonManagedReference("request-transactions")
    private List<DonationTransaction> donations = new ArrayList<>();
}*/
//In DonationRequest.java - Fix the JSON serialization
@Entity
@Table(name = "donation_requests")
@Data
public class DonationRequest {
 @Id
 @GeneratedValue(strategy = GenerationType.IDENTITY)
 private Long id;
 
 @Column(nullable = false)
 private String title;
 
 @Column(columnDefinition = "TEXT")
 private String description;
 
 @Column(nullable = false)
 private BigDecimal goalAmount;
 
 private BigDecimal collectedAmount = BigDecimal.ZERO;
 
 @Enumerated(EnumType.STRING)
 private RequestStatus status = RequestStatus.ACTIVE;
 
 private LocalDateTime createdAt = LocalDateTime.now();
 private LocalDateTime deadline;
 
 // Blockchain fields
 private Long blockchainRequestId;
 private String creationTransactionHash;
 
 // ✅ FIXED: Remove @JsonBackReference and use @JsonIgnoreProperties
 @ManyToOne(fetch = FetchType.EAGER) // Changed to EAGER to ensure NGO is loaded
 @JoinColumn(name = "ngo_id", nullable = false)
 @JsonIgnoreProperties({"donationRequests", "user"}) // Prevent circular reference
 private NGO ngo;
 
 @OneToMany(mappedBy = "donationRequest", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
 @JsonIgnore
 private List<DonationTransaction> donations = new ArrayList<>();
}