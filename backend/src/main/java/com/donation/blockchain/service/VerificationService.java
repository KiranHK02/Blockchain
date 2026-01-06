package com.donation.blockchain.service;

import com.donation.blockchain.model.NGO;
import com.donation.blockchain.repository.NGORepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class VerificationService {
    
    private final NGORepository ngoRepository;
    
    public Map<String, Object> getVerificationSummary() {
        Map<String, Object> summary = new HashMap<>();
        
        long totalNgos = ngoRepository.count();
        long physicalVerified = ngoRepository.findByPhysicallyVerifiedTrue().size();
        long todayVerified = ngoRepository.findAll().stream()
                .filter(ngo -> ngo.getVerifiedDate() != null &&
                              ngo.getVerifiedDate().toLocalDate().equals(LocalDateTime.now().toLocalDate()))
                .count();
        
        summary.put("totalNgos", totalNgos);
        summary.put("physicalVerified", physicalVerified);
        summary.put("todayVerified", todayVerified);
        summary.put("verificationRate", totalNgos > 0 ? (physicalVerified * 100.0 / totalNgos) : 0);
        
        return summary;
    }
}