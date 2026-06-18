package com.appverse.security;

import com.appverse.model.Review;
import com.appverse.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component("reviewSecurity") // We will call this exact name in our Controller
@RequiredArgsConstructor
public class ReviewSecurityEvaluator {

    private final ReviewRepository reviewRepository;

    public boolean isReviewOwner(Authentication authentication, Long reviewId) {
        // 1. Get the email of the logged-in user from the JWT
        String currentUserEmail = authentication.getName();

        // 2. Fetch the review from the database
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        // 3. Verify the logged-in user is the actual author of the review
        return review.getUser().getEmail().equals(currentUserEmail);
    }
}
