package com.appverse.controller;

import com.appverse.dto.AppRequestDto;
import com.appverse.dto.AppResponseDto;
import com.appverse.service.AppMarketplaceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/apps")
@RequiredArgsConstructor
// @CrossOrigin(origins = "http://localhost:3000") 
public class AppController {

    private final AppMarketplaceService appMarketplaceService;
    
    // Add the Logger
    private static final Logger logger = LoggerFactory.getLogger(AppController.class);

    // 1. Publish a new App: ONLY Developers and Admins
    @PreAuthorize("hasAnyAuthority('DEVELOPER', 'ADMIN')")
    @PostMapping("/publish")
    public ResponseEntity<AppResponseDto> publishApp(@Valid @RequestBody AppRequestDto requestDto) {
        logger.info("Received request to publish a new app.");
        AppResponseDto newApp = appMarketplaceService.publishApp(requestDto);
        logger.info("Successfully published new app.");
        return new ResponseEntity<>(newApp, HttpStatus.CREATED); 
    }

    // 2. Delete an App: ONLY the original Developer who owns it, OR an Admin
    @PreAuthorize("@appSecurity.isAppOwner(authentication, #id) or hasAuthority('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteApp(@PathVariable Long id) {
        logger.info("Received request to delete app with ID: {}", id);
        appMarketplaceService.deleteApp(id);
        logger.info("App with ID: {} successfully deleted.", id);
        return ResponseEntity.ok("App successfully deleted!");
    }

    // ========================================================================
    // PUBLIC / BROWSING ENDPOINTS
    // ========================================================================

    // 3. Get all Apps
    @GetMapping
    public ResponseEntity<List<AppResponseDto>> getAllApps() {
        return ResponseEntity.ok(appMarketplaceService.getAllApps());
    }

    // 4. Get Apps by Category
    @GetMapping("/category/{categoryName}")
    public ResponseEntity<List<AppResponseDto>> getAppsByCategory(@PathVariable String categoryName) {
        logger.debug("Fetching apps for category: {}", categoryName);
        return ResponseEntity.ok(appMarketplaceService.getAppsByCategory(categoryName));
    }

    // 5. Search Apps
    @GetMapping("/search")
    public ResponseEntity<List<AppResponseDto>> searchApps(@RequestParam String keyword) {
        logger.info("User searching for apps with keyword: {}", keyword);
        return ResponseEntity.ok(appMarketplaceService.searchApps(keyword));
    }

    // 6. Get App Details by ID
    @GetMapping("/{id}")
    public ResponseEntity<AppResponseDto> getAppById(@PathVariable Long id) {
        return ResponseEntity.ok(appMarketplaceService.getAppById(id));
    }

    // 7. Trigger an App Download
    @PostMapping("/{id}/download")
    public ResponseEntity<String> downloadApp(@PathVariable Long id) {
        logger.info("Download triggered for app ID: {}", id);
        String response = appMarketplaceService.triggerAppDownload(id);
        return ResponseEntity.ok(response);
    }

    // Fetch all apps published by a specific developer
    @GetMapping("/developer/{developerId}")
    public ResponseEntity<List<AppResponseDto>> getDeveloperApps(@PathVariable Long developerId) {
        return ResponseEntity.ok(appMarketplaceService.getDeveloperApps(developerId));
    }
    
    // PUSH A NEW VERSION
    @PreAuthorize("hasAuthority('DEVELOPER')") 
    @PostMapping("/{id}/version")
    public ResponseEntity<String> pushNewVersion(
            @PathVariable Long id, 
            @RequestParam String version, 
            @RequestParam String releaseNotes) {
        
        logger.info("Pushing new version '{}' for app ID: {}", version, id);
        appMarketplaceService.pushNewAppVersion(id, version, releaseNotes);
        return ResponseEntity.ok("New version (" + version + ") published successfully!");
    }
}