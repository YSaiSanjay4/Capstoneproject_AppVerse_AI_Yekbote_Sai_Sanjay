package com.appverse.service.ai;

import org.springframework.stereotype.Service;

// Notice the different key here
@Service("openai")
public class OpenAiServiceImpl implements AiService {

    @Override
    public String analyzeReviewSentiment(String reviewText) {
        return "[OPENAI ENGINE] Analysis of: '" + reviewText + "' -> HIGHLY POSITIVE";
    }

    @Override
    public String generateAppRecommendations(String userPreferences) {
        return "[OPENAI ENGINE] Recommendations for: '" + userPreferences + "' -> 1. Pro Camera, 2. Data Visualizer";
    }
    @Override
    public String getSimilarAppPredictions(String appName, String appDescription) {
        // Just a mock response to satisfy the interface contract
        return "[OPENAI ENGINE] Similar apps for '" + appName + "': 1. Mock App A, 2. Mock App B";
    }
}
