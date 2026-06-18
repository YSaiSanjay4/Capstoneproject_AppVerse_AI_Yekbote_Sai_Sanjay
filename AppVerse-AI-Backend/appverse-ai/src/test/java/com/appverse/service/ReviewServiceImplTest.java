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
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;

import com.appverse.dto.ReviewDto;
import com.appverse.model.App;
import com.appverse.model.Review;
import com.appverse.model.User;
import com.appverse.repository.AppRepository;
import com.appverse.repository.ReviewRepository;
import com.appverse.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
public class ReviewServiceImplTest {

    @Mock
    private ReviewRepository reviewRepository;

    @Mock
    private AppRepository appRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ReviewServiceImpl reviewService;

    // We use this to hold dummy data for our tests
    private User dummyUser;
    private App dummyApp;

    @BeforeEach
    void setUp() {
        // This runs before every single test to give us fresh, clean dummy data
        dummyUser = new User();
        dummyUser.setId(1L);
        dummyUser.setEmail("vivek@gmail.com");

        dummyApp = new App();
        dummyApp.setId(100L);
        dummyApp.setAverageRating(0.0);
    }

    @Test
    void testAddReview_Success_And_CalculatesAverage() {
        // --- 1. ARRANGE (Set up the fake environment) ---
        
        // A. Fake the Security Login
        Authentication authentication = mock(Authentication.class);
        SecurityContext securityContext = mock(SecurityContext.class);
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getName()).thenReturn("vivek@gmail.com");
        SecurityContextHolder.setContext(securityContext);

        // B. Fake the Database lookups
        when(userRepository.findByEmail("vivek@gmail.com")).thenReturn(Optional.of(dummyUser));
        when(appRepository.findById(100L)).thenReturn(Optional.of(dummyApp));

        // C. Fake the list of reviews used to calculate the math (Let's pretend there are two 5-star reviews)
        Review r1 = new Review(); r1.setRating(5);
        Review r2 = new Review(); r2.setRating(5);
        when(reviewRepository.findByAppId(100L)).thenReturn(List.of(r1, r2));

        // D. Create the fake incoming request from the frontend
        ReviewDto request = new ReviewDto();
        request.setRating(5);
        request.setComment("Amazing app!");


        // --- 2. ACT (Run the actual service method) ---
        reviewService.addReview(100L, request);


        // --- 3. ASSERT (Verify the results) ---
        
        // Verify a new review was saved to the database
        verify(reviewRepository, times(1)).save(any(Review.class));
        
        // Verify the app's average rating was updated and saved
        verify(appRepository, times(1)).save(dummyApp);
        assertEquals(5.0, dummyApp.getAverageRating(), "The math should average out to exactly 5.0");
    }

    @Test
    void testDeleteReview_Success() {
        // ARRANGE: Tell the fake repository that review ID 1 DOES exist
        Long reviewId = 1L;
        when(reviewRepository.existsById(reviewId)).thenReturn(true);

        // ACT: Call the service method
        reviewService.deleteReview(reviewId);

        // ASSERT: Verify that the database delete command was triggered
        verify(reviewRepository, times(1)).deleteById(reviewId);
    }

    @Test
    void testDeleteReview_ThrowsExceptionWhenNotFound() {
        // ARRANGE: Tell the fake repository that review ID 99 DOES NOT exist
        Long reviewId = 99L;
        when(reviewRepository.existsById(reviewId)).thenReturn(false);

        // ACT & ASSERT: Try to delete it, and verify that our service throws an error
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            reviewService.deleteReview(reviewId);
        });

        assertEquals("Review not found with ID: " + reviewId, exception.getMessage());
        verify(reviewRepository, never()).deleteById(anyLong()); // Ensure delete was blocked
    }

    @Test
    void testGetReviewsByAppId_Success() {
        // ARRANGE
        Review r1 = new Review(); 
        r1.setId(10L); 
        r1.setApp(dummyApp); 
        r1.setUser(dummyUser);
        
        when(reviewRepository.findByAppId(100L)).thenReturn(List.of(r1));

        // ACT
        List<ReviewDto> results = reviewService.getReviewsByAppId(100L);

        // ASSERT
        assertNotNull(results);
        assertEquals(1, results.size(), "Should return exactly 1 review DTO");
        assertEquals(10L, results.get(0).getId(), "The DTO ID should match the database entity ID");
    }
}