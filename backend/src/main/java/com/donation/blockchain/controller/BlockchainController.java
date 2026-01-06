package com.donation.blockchain.controller;

import com.donation.blockchain.dto.ApiResponse;
import com.donation.blockchain.service.BlockchainService;
import com.donation.blockchain.service.RealBlockchainService;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/blockchain")
@RequiredArgsConstructor
public class BlockchainController {
    
    private final BlockchainService blockchainService;
    private final RealBlockchainService realBlockChainService;
    
    
    @GetMapping("/test-connection")
    public ResponseEntity<ApiResponse<String>> testConnection() {
        try {
            String result = blockchainService.testConnection();
            return ResponseEntity.ok(ApiResponse.success("Blockchain connection test", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Blockchain test failed: " + e.getMessage()));
        }
    }
    
    @GetMapping("/wallet-balance")
    public ResponseEntity<ApiResponse<String>> getWalletBalance() {
        try {
            String balance = blockchainService.getWalletBalance();
            return ResponseEntity.ok(ApiResponse.success("Wallet balance", balance));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to get balance: " + e.getMessage()));
        }
    }
    
    @GetMapping("/network-info")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getNetworkInfo() {
        try {
            Map<String, Object> networkInfo = blockchainService.getNetworkInfo();
            return ResponseEntity.ok(ApiResponse.success("Network information", networkInfo));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to get network info: " + e.getMessage()));
        }
    }
    
    @GetMapping("/gas-price")
    public ResponseEntity<ApiResponse<String>> getGasPrice() {
        try {
            String gasPrice = blockchainService.getGasPrice();
            return ResponseEntity.ok(ApiResponse.success("Current gas price", gasPrice));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to get gas price: " + e.getMessage()));
        }
    }
    
    @GetMapping("/wallet-info")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getWalletInfo() {
        try {
            Map<String, Object> walletInfo = blockchainService.getWalletInfo();
            return ResponseEntity.ok(ApiResponse.success("Wallet information", walletInfo));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to get wallet info: " + e.getMessage()));
        }
    }
    @GetMapping("/check-contract-functions")
    public ResponseEntity<ApiResponse<String>> checkContractFunctions() {
        try {
            String result = realBlockChainService.checkContractFunctions();
            return ResponseEntity.ok(ApiResponse.success("Contract functions check", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Check failed: " + e.getMessage()));
        }
    }
}