package com.appverse.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.appverse.dto.AppRequestDto;
import com.appverse.dto.AppResponseDto;
import com.appverse.model.App;
import com.appverse.model.User;
import com.appverse.repository.AppRepository;
import com.appverse.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
public class AppMarketplaceServiceImplTest {

    @Mock
    private AppRepository appRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AppMarketplaceServiceImpl appMarketplaceService;

    // Dummy data for tests
    private User dummyDeveloper;
    private App dummyApp;

    @BeforeEach
    void setUp() {
        // Create a dummy developer
        dummyDeveloper = new User();
        dummyDeveloper.setId(1L);
        dummyDeveloper.setEmail("developer@appverse.com");
        dummyDeveloper.setUsername("AppVerse Dev Studios");

        // Create a dummy app
        dummyApp = new App();
        dummyApp.setId(100L);
        dummyApp.setName("AI Photo Editor");
        dummyApp.setCategory("Photography");
        dummyApp.setVersion("1.0.0");
        dummyApp.setPriceType("FREE");
        dummyApp.setPriceAmount(0.0);
        dummyApp.setAverageRating(4.5);
        dummyApp.setDownloadCount(100);
        dummyApp.setDeveloper(dummyDeveloper);
        
        // Initialize the version history list to prevent NullPointerExceptions during tests
        dummyApp.setVersionHistory(new ArrayList<>());
    }

    @Test
    void testPublishApp_Success() {
        // ARRANGE: Set up the incoming request
        AppRequestDto requestDto = new AppRequestDto();
        requestDto.setName("New Game");
        requestDto.setDescription("A fun new game");
        requestDto.setCategory("Gaming");
        requestDto.setVersion("1.0");
        requestDto.setPriceType("PAID");
        requestDto.setPriceAmount(4.99);
        requestDto.setDeveloperId(1L);

        // Tell Mockito what to return when the database is queried
        when(userRepository.findById(1L)).thenReturn(Optional.of(dummyDeveloper));
        when(appRepository.save(any(App.class))).thenAnswer(invocation -> {
            App savedApp = invocation.getArgument(0);
            savedApp.setId(200L); // Simulate database assigning an ID
            return savedApp;
        });

        // ACT: Call the service method
        AppResponseDto response = appMarketplaceService.publishApp(requestDto);

        // ASSERT: Check if the logic worked correctly
        assertNotNull(response);
        assertEquals("New Game", response.getName());
        assertEquals(200L, response.getId());
        assertEquals("AppVerse Dev Studios", response.getDeveloperName());
        verify(appRepository, times(1)).save(any(App.class));
    }

    @Test
    void testPublishApp_ThrowsExceptionWhenDeveloperNotFound() {
        // ARRANGE: Pretend the developer ID doesn't exist
        AppRequestDto requestDto = new AppRequestDto();
        requestDto.setDeveloperId(99L);

        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        // ACT & ASSERT: Ensure the service stops and throws an error
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            appMarketplaceService.publishApp(requestDto);
        });

        assertEquals("Developer not found with ID: 99", exception.getMessage());
        verify(appRepository, never()).save(any(App.class));
    }

    @Test
    void testGetAppById_Success() {
        // ARRANGE
        when(appRepository.findById(100L)).thenReturn(Optional.of(dummyApp));

        // ACT
        AppResponseDto response = appMarketplaceService.getAppById(100L);

        // ASSERT
        assertNotNull(response);
        assertEquals("AI Photo Editor", response.getName());
        assertEquals(4.5, response.getAverageRating());
    }

    @Test
    void testTriggerAppDownload_Success() {
        // ARRANGE
        when(appRepository.findById(100L)).thenReturn(Optional.of(dummyApp));
        assertEquals(100, dummyApp.getDownloadCount()); // Starts at 100

        // ACT
        String resultMessage = appMarketplaceService.triggerAppDownload(100L);

        // ASSERT
        assertEquals("Download triggered successfully for AI Photo Editor", resultMessage);
        assertEquals(101, dummyApp.getDownloadCount(), "Download count should increment by 1");
        verify(appRepository, times(1)).save(dummyApp);
    }

    @Test
    void testPushNewAppVersion_Success() {
        // ARRANGE
        when(appRepository.findById(100L)).thenReturn(Optional.of(dummyApp));

        // ACT
        appMarketplaceService.pushNewAppVersion(100L, "1.1.0", "Fixed bugs and added filters");

        // ASSERT
        assertEquals("1.1.0", dummyApp.getVersion(), "Main app version should update");
        assertEquals(1, dummyApp.getVersionHistory().size(), "History table should get 1 new entry");
        assertEquals("Fixed bugs and added filters", dummyApp.getVersionHistory().get(0).getReleaseNotes());
        verify(appRepository, times(1)).save(dummyApp);
    }

    @Test
    void testDeleteApp_Success() {
        // ARRANGE
        when(appRepository.existsById(100L)).thenReturn(true);

        // ACT
        appMarketplaceService.deleteApp(100L);

        // ASSERT
        verify(appRepository, times(1)).deleteById(100L);
    }

    @Test
    void testGetAllApps_ReturnsList() {
        // ARRANGE
        when(appRepository.findAll()).thenReturn(List.of(dummyApp));

        // ACT
        List<AppResponseDto> allApps = appMarketplaceService.getAllApps();

        // ASSERT
        assertEquals(1, allApps.size());
        assertEquals("AI Photo Editor", allApps.get(0).getName());
        verify(appRepository, times(1)).findAll();
    }
}