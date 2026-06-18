package com.appverse.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReviewDto {
    
    // The unique ID of the review itself
    private Long id;
    
    // The ID of the app being reviewed (This fixes your STS error!)
    private Long appId;
    
    // The ID of the user who wrote the review
    private Long userId;

    // The text content of the review
    private String comment;
    
    // A star rating (e.g., 1 to 5)
    private Integer rating;
    
}