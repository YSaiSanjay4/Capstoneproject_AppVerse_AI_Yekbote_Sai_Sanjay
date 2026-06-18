package com.appverse.service;

import com.appverse.dto.AppRequestDto;
import com.appverse.dto.AppResponseDto;
import java.util.List;

public interface AppMarketplaceService {
    
    // Developer actions
    AppResponseDto publishApp(AppRequestDto requestDto);
    
    // User exploration actions
    List<AppResponseDto> getAllApps();
    List<AppResponseDto> getAppsByCategory(String category);
    List<AppResponseDto> searchApps(String keyword);
    AppResponseDto getAppById(Long id);
    
	void deleteApp(Long id);
	String triggerAppDownload(Long appId);
	
	List<AppResponseDto> getDeveloperApps(Long developerId);
	
	void pushNewAppVersion(Long appId, String newVersion, String releaseNotes);
}

