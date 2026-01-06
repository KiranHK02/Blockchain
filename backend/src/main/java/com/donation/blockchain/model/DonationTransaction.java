package com.donation.blockchain.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import com.fasterxml.jackson.annotation.JsonBackReference;

@Entity
@Table(name = "donation_transactions")
@Data
@JsonIdentityInfo(generator = ObjectIdGenerators.PropertyGenerator.class, property = "id")
public class DonationTransaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String transactionHash;
    
    @Column(nullable = false)
    private String donorWalletAddress;
    
    @Column(nullable = false)
    private BigDecimal amount;
    
    private LocalDateTime timestamp = LocalDateTime.now();
    
    // Optional donor information
    private String donorName;
    private String donorEmail;
    private String message;
    
    // Blockchain confirmation data
    private Long blockNumber;
    private String blockHash;
    private boolean confirmed = false;
    
    @Enumerated(EnumType.STRING)
    private TransactionStatus status = TransactionStatus.PENDING;
    
    // FIXED: Use JsonBackReference to prevent circular serialization
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "request_id", nullable = false)
    @JsonBackReference("request-transactions")
    private DonationRequest donationRequest;
}

enum TransactionStatus {
    PENDING, CONFIRMED, FAILED
}