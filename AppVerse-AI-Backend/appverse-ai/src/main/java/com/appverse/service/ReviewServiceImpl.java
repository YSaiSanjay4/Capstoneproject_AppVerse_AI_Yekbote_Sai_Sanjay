package com.appverse.service;

import com.appverse.dto.ReviewDto;
import com.appverse.model.App;
import com.appverse.model.Review;
import com.appverse.model.User;
import com.appverse.repository.AppRepository;
import com.appverse.repository.ReviewRepository;
import com.appverse.repository.UserRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    // Injecting our database repositories
    private final ReviewRepository reviewRepository;
    private final AppRepository appRepository;
    private final UserRepository userRepository;

    @Override
    public void addReview(Long appId, ReviewDto request) {
        // 1. Get the currently logged-in user's email directly from the active JWT token
        String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        
        // Fetch the actual User entity from MySQL
        User user = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new RuntimeException("User not found in database"));

        // 2. Fetch the App they are trying to review
        App app = appRepository.findById(appId)
                .orElseThrow(() -> new RuntimeException("App not found with ID: " + appId));

        // 3. Create the new Review entity and map the data
        Review newReview = new Review();
        newReview.setComment(request.getComment());
        newReview.setRating(request.getRating());
        newReview.setUser(user); // Links the Foreign Key to the User table
        newReview.setApp(app);   // Links the Foreign Key to the App table
        newReview.setCreatedAt(LocalDateTime.now());

        // 4. Save to MySQL!
        reviewRepository.save(newReview);
        
        // =========================================
        // NEW STEP 5: Recalculate and update the App's Average Rating
        // =========================================
        
        // Fetch all reviews for this app (including the one we just saved)
        List<Review> allAppReviews = reviewRepository.findByAppId(appId);
        
        // Calculate the sum of all ratings
        double sum = 0;
        for (Review r : allAppReviews) {
            sum += r.getRating();
        }
        
        // Calculate the average (avoiding division by zero)
        double average = allAppReviews.isEmpty() ? 0 : (sum / allAppReviews.size());
        
        // Round to 1 decimal place (e.g., 4.567 becomes 4.6)
        double roundedAverage = Math.round(average * 10.0) / 10.0;
        
        // Update the app entity and save it back to the database
        app.setAverageRating(roundedAverage);
        appRepository.save(app);
    }

    @Override
    public void deleteReview(Long reviewId) {
        // 1. Verify the review exists before attempting to delete it
        if (!reviewRepository.existsById(reviewId)) {
            throw new RuntimeException("Review not found with ID: " + reviewId);
        }
        
        // 2. Delete it from MySQL!
        // Note: Our AppSecurityEvaluator already guaranteed that the person 
        // triggering this method actually owns this review.
        reviewRepository.deleteById(reviewId);
    }
    
    @Override
    public List<ReviewDto> getAllReviews() {
        return reviewRepository.findAll().stream()
                .map(this::mapToDto) 
                .collect(Collectors.toList());
    }

    @Override
    public List<ReviewDto> getReviewsByAppId(Long appId) {
        List<Review> rawReviews = reviewRepository.findByAppId(appId);
        return rawReviews.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // ==========================================
    // Helper method to map Database Entities to Frontend DTOs
    // ==========================================
    private ReviewDto mapToDto(Review review) {
        ReviewDto dto = new ReviewDto();
        dto.setId(review.getId());
        dto.setAppId(review.getApp().getId());
        dto.setUserId(review.getUser().getId()); 
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        return dto;
    }
}