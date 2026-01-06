package com.donation.blockchain.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import com.fasterxml.jackson.annotation.JsonManagedReference;

@Entity
@Table(name = "users")
@Data
@JsonIdentityInfo(generator = ObjectIdGenerators.PropertyGenerator.class, property = "id")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserRole role;
    
    private String email;
    private String password;
    private String governmentId;
    private String walletAddress;
    
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime lastLogin;
    
    // FIXED: Use JsonManagedReference for the owning side
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ngo_id")
    @JsonManagedReference("user-ngo")
    private NGO ngo;
    
    public boolean isNGO() { return role == UserRole.NGO; }
    public boolean isDonor() { return role == UserRole.DONOR; }
    public boolean isAdmin() { return role == UserRole.ADMIN; }
}