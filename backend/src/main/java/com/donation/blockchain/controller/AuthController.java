// AuthController.java (Create this file)
package com.donation.blockchain.controller;

import com.donation.blockchain.dto.*;
import com.donation.blockchain.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    
    private final AuthService authService;
    
    @PostMapping("/register/ngo")
    public ResponseEntity<AuthResponse> registerNGO(@RequestBody NGORegistrationDTO registrationDTO) {
        AuthResponse response = authService.registerNGO(registrationDTO);
        return response.isSuccess() ? 
            ResponseEntity.ok(response) : 
            ResponseEntity.badRequest().body(response);
    }
    
    @PostMapping("/register/donor")
    public ResponseEntity<AuthResponse> registerDonor(@RequestBody LoginRequest registerRequest) {
        AuthResponse response = authService.registerDonor(registerRequest);
        return response.isSuccess() ? 
            ResponseEntity.ok(response) : 
            ResponseEntity.badRequest().body(response);
    }
    
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest loginRequest) {
        AuthResponse response = authService.login(loginRequest);
        return response.isSuccess() ? 
            ResponseEntity.ok(response) : 
            ResponseEntity.badRequest().body(response);
    }
}