package com.appverse.controller;

import com.appverse.config.JwtUtil;
import com.appverse.model.Role;
import com.appverse.model.User;
import com.appverse.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    // 1. UPDATED DTOs: UserDto now requires the ID
    public record RegisterRequest(String name, String email, String password, Role role) {}
    public record LoginRequest(String email, String password) {}
    public record UserDto(Long id, String name, String email, String role) {} 
    public record AuthResponse(String token, UserDto user) {}

    // 2. Registration Endpoint
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        
        // Build the new user and encrypt their password BEFORE saving
        User user = new User();
       
        user.setUsername(request.name());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(request.role());

        // We MUST save the user first so the database generates the ID!
        user = userRepository.save(user);

        // Generate the JWT token
        String jwtToken = jwtUtil.generateToken(user);
        
        // Create the safe UserDto to send back to React (ADDED user.getId() HERE)
        UserDto userDto = new UserDto(user.getId(), user.getUsername(), user.getEmail(), user.getRole().name());
        
        // Return BOTH the token and the user data
        return ResponseEntity.ok(new AuthResponse(jwtToken, userDto));
    }

    // 3. Login Endpoint
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        
        // This physically checks the database to ensure the password is correct
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        // If the above line doesn't throw an exception, the user is valid
        User user = userRepository.findByEmail(request.email()).orElseThrow();
        
        // Generate a fresh token
        String jwtToken = jwtUtil.generateToken(user);
        
        // Create the safe UserDto to send back to React (ADDED user.getId() HERE)
        UserDto userDto = new UserDto(user.getId(), user.getUsername(), user.getEmail(), user.getRole().name());
        
        // Return BOTH the token and the user data
        return ResponseEntity.ok(new AuthResponse(jwtToken, userDto));
    }
}