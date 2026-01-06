// UserRepository.java (Create this file)
package com.donation.blockchain.repository;

import com.donation.blockchain.model.User;
import com.donation.blockchain.model.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByGovernmentId(String governmentId);
    Optional<User> findByWalletAddress(String walletAddress);
    boolean existsByEmail(String email);
    boolean existsByGovernmentId(String governmentId);
    boolean existsByWalletAddress(String walletAddress);
}