package com.donation.blockchain.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;

/*@Entity
@Table(name = "ngos")
@Data
@JsonIdentityInfo(generator = ObjectIdGenerators.PropertyGenerator.class, property = "id")
public class NGO {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    // BASIC NGO INFO
    @Column(nullable = false)
    private String name;
    
    private String email;
    private String description;
    
    // FIXED: Map to correct column names
    @Column(name = "govt_id", unique = true, nullable = false)
    private String govtRegNumber;
    
    @Column(name = "contact_person")
    private String contactPerson;
    
    private String phone;
    private String address;
    
    // BLOCKCHAIN IDENTIFICATION
    @Column(name = "blockchain_ngo_id", unique = true)
    private String blockchainNgoId;
    
    @Column(name = "wallet_address")
    private String walletAddress;
    
    // FIXED: Changed from "is_verified" to "verified"
    @Column(name = "verified")
    private boolean isVerified = false;
    
    @Column(name = "physically_verified")
    private boolean physicallyVerified = false;
    
    // OFFLINE VERIFICATION DETAILS
    @Column(name = "verified_by_admin")
    private String verifiedByAdmin;
    
    @Column(name = "verified_date")
    private LocalDateTime verifiedDate;
    
    @Column(name = "verification_office")
    private String verificationOffice;
    
    @Column(name = "verification_notes")
    private String verificationNotes;
    
    // TIMESTAMPS
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
    
    // FIXED: Use JsonManagedReference to handle bidirectional relationship
    @OneToMany(mappedBy = "ngo", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonManagedReference("ngo-requests")
    private List<DonationRequest> donationRequests = new ArrayList<>();
    
    // FIXED: Use JsonIgnore to prevent circular reference
    @OneToOne(mappedBy = "ngo", fetch = FetchType.LAZY)
    @JsonIgnore
    private User user;
}*/
//In NGO.java - Fix JSON serialization
@Entity
@Table(name = "ngos")
@Data
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"}) // Add this
public class NGO {
 @Id
 @GeneratedValue(strategy = GenerationType.IDENTITY)
 private Long id;
 
 @Column(nullable = false)
 private String name;
 
 private String email;
 private String description;
 
 @Column(name = "govt_id", unique = true, nullable = false)
 private String govtRegNumber;
 
 @Column(name = "contact_person")
 private String contactPerson;
 
 private String phone;
 private String address;
 
 // BLOCKCHAIN IDENTIFICATION
 @Column(name = "blockchain_ngo_id", unique = true)
 private String blockchainNgoId;
 
 @Column(name = "wallet_address")
 private String walletAddress; // ✅ This MUST be populated
 
 @Column(name = "verified")
 private boolean isVerified = false;
 
 @Column(name = "physically_verified")
 private boolean physicallyVerified = false;
 
 // OFFLINE VERIFICATION DETAILS
 @Column(name = "verified_by_admin")
 private String verifiedByAdmin;
 
 @Column(name = "verified_date")
 private LocalDateTime verifiedDate;
 
 @Column(name = "verification_office")
 private String verificationOffice;
 
 @Column(name = "verification_notes")
 private String verificationNotes;
 
 @Column(name = "created_at")
 private LocalDateTime createdAt = LocalDateTime.now();
 
 @Column(name = "updated_at")
 private LocalDateTime updatedAt = LocalDateTime.now();
 
 @PreUpdate
 public void preUpdate() {
     this.updatedAt = LocalDateTime.now();
 }
 
 // ✅ FIXED: Use @JsonIgnore to prevent circular reference
 @OneToMany(mappedBy = "ngo", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
 @JsonIgnore
 private List<DonationRequest> donationRequests = new ArrayList<>();
 
 @OneToOne(mappedBy = "ngo", fetch = FetchType.LAZY)
 @JsonIgnore
 private User user;
}