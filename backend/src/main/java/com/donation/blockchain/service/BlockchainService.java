package com.donation.blockchain.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.core.DefaultBlockParameterName;
import org.web3j.protocol.core.methods.response.Web3ClientVersion;
import org.web3j.crypto.Credentials;
import org.web3j.utils.Convert;

import java.math.BigInteger;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class BlockchainService {
    
    private final Web3j web3j;
    private final Credentials credentials;
    
    public String testConnection() {
        try {
            Web3ClientVersion web3ClientVersion = web3j.web3ClientVersion().send();
            String version = web3ClientVersion.getWeb3ClientVersion();
            log.info("Connected to blockchain: {}", version);
            return version;
        } catch (Exception e) {
            log.error("Blockchain connection failed: {}", e.getMessage());
            return "Blockchain connection failed: " + e.getMessage();
        }
    }
    
    // Fixed method to get wallet balance
    public String getWalletBalance() {
        try {
            // Use credentials.getAddress() - this is the correct method
            BigInteger balance = web3j.ethGetBalance(credentials.getAddress(), DefaultBlockParameterName.LATEST)
                                    .send()
                                    .getBalance();
            String ethBalance = Convert.fromWei(balance.toString(), Convert.Unit.ETHER).toString();
            return "Balance: " + balance + " WEI (" + ethBalance + " ETH)";
        } catch (Exception e) {
            return "Failed to get balance: " + e.getMessage();
        }
    }
    
    // Fixed method to get network info
    public Map<String, Object> getNetworkInfo() {
        Map<String, Object> info = new HashMap<>();
        try {
            info.put("clientVersion", web3j.web3ClientVersion().send().getWeb3ClientVersion());
            info.put("walletAddress", credentials.getAddress()); // Fixed: getAddress() not getaddress()
            info.put("networkId", web3j.netVersion().send().getNetVersion());
            info.put("blockNumber", web3j.ethBlockNumber().send().getBlockNumber());
            info.put("gasPrice", web3j.ethGasPrice().send().getGasPrice());
            return info;
        } catch (Exception e) {
            info.put("error", e.getMessage());
            return info;
        }
    }
    
    // Additional method: Get current gas price
    public String getGasPrice() {
        try {
            BigInteger gasPrice = web3j.ethGasPrice().send().getGasPrice();
            return "Current Gas Price: " + gasPrice + " WEI";
        } catch (Exception e) {
            return "Failed to get gas price: " + e.getMessage();
        }
    }
    
    // Additional method: Check if wallet is valid
    public Map<String, Object> getWalletInfo() {
        Map<String, Object> walletInfo = new HashMap<>();
        try {
            walletInfo.put("address", credentials.getAddress());
            walletInfo.put("isValid", credentials.getEcKeyPair().getPrivateKey() != null);
            
            // Get balance
            BigInteger balance = web3j.ethGetBalance(credentials.getAddress(), DefaultBlockParameterName.LATEST)
                                    .send()
                                    .getBalance();
            walletInfo.put("balanceWei", balance);
            walletInfo.put("balanceEth", Convert.fromWei(balance.toString(), Convert.Unit.ETHER));
            
            return walletInfo;
        } catch (Exception e) {
            walletInfo.put("error", e.getMessage());
            return walletInfo;
        }
    }
}