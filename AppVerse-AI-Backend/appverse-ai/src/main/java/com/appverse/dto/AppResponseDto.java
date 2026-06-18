package com.appverse.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AppResponseDto {
    private Long id;
    private String name;
    private String description;
    private String category;
    private String version;
    private Double averageRating;
    private Integer downloadCount;
    private String priceType;
    private Double priceAmount;
    // We only send the developer's name to the frontend, not their email, password, or role
    private String developerName; 
    
    private LocalDateTime createdAt;
}