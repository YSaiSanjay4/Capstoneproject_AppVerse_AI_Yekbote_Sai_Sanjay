package com.appverse.service;

import com.appverse.dto.AppRequestDto;
import com.appverse.dto.AppResponseDto;
import com.appverse.model.App;
import com.appverse.model.AppVersion;
import com.appverse.model.User;
import com.appverse.repository.AppRepository;
import com.appverse.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AppMarketplaceServiceImpl implements AppMarketplaceService {

    // Lombok's @RequiredArgsConstructor automatically injects these dependencies
    private final AppRepository appRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public AppResponseDto publishApp(AppRequestDto requestDto) {
        // 1. Verify the developer exists
        User developer = userRepository.findById(requestDto.getDeveloperId())
                .orElseThrow(() -> new RuntimeException("Developer not found with ID: " + requestDto.getDeveloperId()));

        // 2. Map DTO to Entity
        App app = new App();
        app.setName(requestDto.getName());
        app.setDescription(requestDto.getDescription());
        app.setCategory(requestDto.getCategory());
        app.setVersion(requestDto.getVersion());
        app.setPriceType(requestDto.getPriceType());
        app.setDeveloper(developer);
        app.setPriceAmount(requestDto.getPriceAmount());

        // 3. Save to database
        App savedApp = appRepository.save(app);

        // 4. Return as Response DTO
        return mapToResponseDto(savedApp);
    }

    @Override
    public List<AppResponseDto> getAllApps() {
        return appRepository.findAll().stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<AppResponseDto> getAppsByCategory(String category) {
        return appRepository.findByCategory(category).stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<AppResponseDto> searchApps(String keyword) {
        return appRepository.findByNameContainingIgnoreCase(keyword).stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public AppResponseDto getAppById(Long id) {
        App app = appRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("App not found with ID: " + id));
        return mapToResponseDto(app);
    }
    
    @Override
    public void deleteApp(Long id) {
        // 1. Verify the app actually exists before trying to delete
        if (!appRepository.existsById(id)) {
            throw new RuntimeException("App not found with ID: " + id);
        }
        
        // 2. Delete it from the database
        appRepository.deleteById(id);
    }
    
    @Override
    public List<AppResponseDto> getDeveloperApps(Long developerId) {
        // Fetches apps for this specific developer and converts them to DTOs
        return appRepository.findByDeveloperId(developerId).stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }
    
 // Add this to your AppMarketplaceServiceImpl

    @Transactional // Ensures the database saves the increment safely
    public String triggerAppDownload(Long appId) {
        App app = appRepository.findById(appId)
                .orElseThrow(() -> new RuntimeException("App not found with ID: " + appId));

        // Increment the download count
        app.setDownloadCount(app.getDownloadCount() + 1);
        
        // Save the updated app back to the database
        appRepository.save(app);

        return "Download triggered successfully for " + app.getName();
    }
    
    @Override
    public void pushNewAppVersion(Long appId, String newVersion, String releaseNotes) {
        // 1. Find the app
        App app = appRepository.findById(appId)
                .orElseThrow(() -> new RuntimeException("App not found"));

        // 2. Update the main app's version string
        app.setVersion(newVersion);

        // 3. Create a record in your AppVersion table!
        AppVersion historyEntry = new AppVersion();
        historyEntry.setVersionNumber(newVersion);
        historyEntry.setReleaseNotes(releaseNotes);
        historyEntry.setApp(app);

        // 4. Save it
        app.getVersionHistory().add(historyEntry);
        appRepository.save(app); 
    }

    // Helper method to keep code DRY (Don't Repeat Yourself)
    private AppResponseDto mapToResponseDto(App app) {
        AppResponseDto dto = new AppResponseDto();
        dto.setId(app.getId());
        dto.setName(app.getName());
        dto.setDescription(app.getDescription());
        dto.setCategory(app.getCategory());
        dto.setVersion(app.getVersion());
        dto.setPriceType(app.getPriceType());
        dto.setAverageRating(app.getAverageRating());
        dto.setDownloadCount(app.getDownloadCount());
        dto.setDeveloperName(app.getDeveloper().getDisplayName()); 
        dto.setCreatedAt(app.getCreatedAt());
        dto.setPriceAmount(app.getPriceAmount());
        return dto;
    }
}
