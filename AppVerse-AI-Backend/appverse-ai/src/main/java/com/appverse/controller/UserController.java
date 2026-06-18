package com.appverse.controller;

import com.appverse.model.User;
import com.appverse.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    // 1. FETCH ALL USERS (Strictly Admin Only)
    @PreAuthorize("hasAuthority('ADMIN')")
    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        // Fetches every single user registered in the database
        return ResponseEntity.ok(userRepository.findAll());
    }

    // 2. DELETE A USER (Strictly Admin Only)
    @PreAuthorize("hasAuthority('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.badRequest().body("User not found!");
        }
        userRepository.deleteById(id);
        return ResponseEntity.ok("User permanently deleted.");
    }
}