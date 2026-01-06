package com.donation.blockchain.service;

import java.math.BigDecimal;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import lombok.extern.slf4j.Slf4j;

//EmailService.java
@Service
@Slf4j
public class EmailService {
 
 @Value("${spring.mail.host}")
 private String mailHost;
 
 @Value("${spring.mail.port}")
 private String mailPort;
 
 @Async
 public void sendDonationConfirmation(String donorEmail, String donorName, 
                                    BigDecimal amount, String campaignTitle, 
                                    String transactionHash) {
     try {
         // Simple logging for now - integrate with email service like SendGrid, AWS SES, etc.
         log.info("📧 SENDING DONATION CONFIRMATION EMAIL");
         log.info("To: {}", donorEmail);
         log.info("Subject: Donation Confirmation - {} ETH to {}", amount, campaignTitle);
         log.info("Message: Thank you {} for your donation of {} ETH. Transaction: {}", 
                 donorName, amount, transactionHash);
         
         // TODO: Integrate with real email service
         // For now, we'll log it and you can implement your preferred email service
         
     } catch (Exception e) {
         log.error("Failed to send donation email: {}", e.getMessage());
     }
 }
}
