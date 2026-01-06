package com.donation.blockchain.service;

import java.math.BigInteger;

public interface BlockchainContractService {
    boolean isNgoVerified(String govtId);
    boolean isContractOwner();
    String verifyNgo(String govtId, String walletAddress);
    BigInteger createDonationRequest(String govtId, String title, String description, BigInteger goalAmount);
    String donate(BigInteger requestId, BigInteger amountWei);
    BigInteger getTotalDonations(BigInteger requestId);
    String getContractAddress();
}