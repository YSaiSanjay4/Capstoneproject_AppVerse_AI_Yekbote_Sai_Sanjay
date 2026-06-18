package com.appverse.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username;
    
    @Column(unique = true, nullable = false)
    private String email;
    
    private String password;

    @Enumerated(EnumType.STRING)
    private Role role; // Assuming you have a Role enum (e.g., USER, DEVELOPER, ADMIN)

    
    
    // --- Spring Security UserDetails Methods ---
    public String getDisplayName() {
        return this.username; 
    }
    
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        // Converts your Role enum into a format Spring Security understands
        return List.of(new SimpleGrantedAuthority(role.name()));
    }

    @Override
    public String getUsername() {
        // We use email as the login identifier
        return this.email; 
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}