package com.appverse.service;

import java.util.List;

import org.jspecify.annotations.Nullable;

import com.appverse.dto.ReviewDto;

public interface ReviewService {
    
    void addReview(Long appId, ReviewDto request);
    
    void deleteReview(Long reviewId);

	@Nullable
	List<ReviewDto> getReviewsByAppId(Long appId);
	
	List<ReviewDto> getAllReviews();


    
}
