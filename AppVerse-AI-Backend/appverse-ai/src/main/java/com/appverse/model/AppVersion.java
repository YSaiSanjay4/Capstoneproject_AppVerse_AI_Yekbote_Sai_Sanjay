package com.appverse.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "app_versions")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AppVersion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Link back to the parent App
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "app_id", nullable = false)
    private App app;

    @Column(nullable = false)
    private String versionNumber; // e.g., "1.0.1", "2.0.0"

    @Column(columnDefinition = "TEXT")
    private String releaseNotes; // e.g., "Fixed bug with login screen"

    @Column(updatable = false)
    private LocalDateTime releaseDate;

    @PrePersist
    protected void onCreate() {
        this.releaseDate = LocalDateTime.now();
    }
}
