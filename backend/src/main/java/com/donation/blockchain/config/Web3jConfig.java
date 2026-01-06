package com.donation.blockchain.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.web3j.crypto.Credentials;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.http.HttpService;
import org.web3j.tx.gas.DefaultGasProvider;


@Configuration
public class Web3jConfig {
    
    @Value("${blockchain.rpc-url:http://localhost:7545}")
    private String rpcUrl;
    
    @Value("${blockchain.private-key:}") // Now gets from environment
    private String privateKey;
    
    @Bean
    public Web3j web3j() {
        return Web3j.build(new HttpService(rpcUrl));
    }
    
    @Bean
    public Credentials credentials() {
        if (privateKey == null || privateKey.trim().isEmpty()) {
            throw new IllegalStateException("Private key not configured. Set BLOCKCHAIN_PRIVATE_KEY environment variable.");
        }
        return Credentials.create(privateKey);
    }
    
    @Bean
    public DefaultGasProvider gasProvider() {
        return new DefaultGasProvider();
    }
}