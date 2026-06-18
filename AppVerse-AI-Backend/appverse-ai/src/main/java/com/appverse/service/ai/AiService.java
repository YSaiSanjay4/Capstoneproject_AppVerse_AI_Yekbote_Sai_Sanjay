package com.appverse.service.ai;

public interface AiService {
    
    /**
     * Requirement 1: Sentiment Analysis
     * Takes a raw user review and returns an AI-generated sentiment analysis (e.g., POSITIVE, NEGATIVE, SPAM).
     */
    String analyzeReviewSentiment(String reviewText);

    /**
     * Requirement 2: Recommendation Engine
     * Takes user preferences or app categories and returns a personalized list of app recommendations.
     */
    String generateAppRecommendations(String userPreferences);
    
 // Add this to your interface
    String getSimilarAppPredictions(String appName, String appDescription);
    String getTrendingAnalysis();
    
    String predictDownloads(String appName, String category, String description);
    /**
     * Translates a natural language question into a database query and returns the AI summary.
     */
    String askDatabase(String userQuestion);
}
