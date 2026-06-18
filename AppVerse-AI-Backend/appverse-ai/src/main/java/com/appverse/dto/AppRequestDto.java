package com.appverse.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AppRequestDto {

    @NotBlank(message = "App name is required")
    private String name;

    @NotBlank(message = "Description cannot be empty")
    private String description;

    @NotBlank(message = "Category must be specified")
    private String category;

    @NotBlank(message = "Version is required")
    private String version;

    @NotBlank(message = "Price type must be specified")
    private String priceType;
    
    @NotNull(message = "Developer ID is required")
    private Long developerId;
    
    private Double priceAmount;
}

