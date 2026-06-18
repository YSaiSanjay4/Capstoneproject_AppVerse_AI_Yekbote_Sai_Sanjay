package com.appverse.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.appverse.dto.ReviewDto;
import com.appverse.service.ReviewService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    
    // Add the Logger
    private static final Logger logger = LoggerFactory.getLogger(ReviewController.class);

    @PreAuthorize("hasAuthority('ADMIN')")
    @GetMapping
    public ResponseEntity<List<ReviewDto>> getAllReviews() {
        return ResponseEntity.ok(reviewService.getAllReviews());
    }

    // Fetch all reviews for a specific app
    @GetMapping("/app/{appId}")
    public ResponseEntity<List<ReviewDto>> getAppReviews(@PathVariable Long appId) {
        return ResponseEntity.ok(reviewService.getReviewsByAppId(appId));
    }
    
    // 1. ADDING REVIEWS
    @PreAuthorize("hasAnyAuthority('USER', 'ADMIN')")
    @PostMapping("/{appId}")
    public ResponseEntity<String> addReview(@PathVariable Long appId, @RequestBody ReviewDto request) {
        logger.info("Received request to add a new review for app ID: {}", appId);
        reviewService.addReview(appId, request);
        logger.info("Review successfully saved for app ID: {}", appId);
        return ResponseEntity.ok("Review successfully posted!");
    }

    // 2. DELETING REVIEWS
    @PreAuthorize("@reviewSecurity.isReviewOwner(authentication, #reviewId) or hasAuthority('ADMIN')")
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<String> deleteReview(@PathVariable Long reviewId) {
        logger.info("Received request to delete review ID: {}", reviewId);
        reviewService.deleteReview(reviewId);
        logger.info("Review ID: {} successfully deleted.", reviewId);
        return ResponseEntity.ok("Review successfully deleted!");
    }
}