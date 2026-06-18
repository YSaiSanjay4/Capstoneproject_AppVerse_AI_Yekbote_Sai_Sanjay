package com.appverse.controller;

import com.appverse.service.ai.AiService;
import com.appverse.service.ai.AiServiceFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiServiceFactory aiServiceFactory;

    // 1. Personalized App Suggestions
    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> chatWithAi(@RequestBody Map<String, String> request) {
        try {
            AiService aiService = aiServiceFactory.getAiService();
            String aiResponse = aiService.generateAppRecommendations(request.get("message"));
            return ResponseEntity.ok(Map.of("reply", aiResponse));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("reply", "System Error: " + e.getMessage()));
        }
    }

    // 2. Review Sentiment, Rating, and Fake Detection
    @PostMapping("/analyze-review")
    public ResponseEntity<Map<String, String>> analyzeReview(@RequestBody Map<String, String> request) {
        try {
            String aiResponse = aiServiceFactory.getAiService().analyzeReviewSentiment(request.get("reviewText"));
            return ResponseEntity.ok(Map.of("analysis", aiResponse));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // 3. Similar App Prediction
    @PostMapping("/similar-apps")
    public ResponseEntity<Map<String, String>> getSimilarApps(@RequestBody Map<String, String> request) {
        try {
            String appName = request.get("appName");
            String appDesc = request.get("appDescription");
            String aiResponse = aiServiceFactory.getAiService().getSimilarAppPredictions(appName, appDesc);
            return ResponseEntity.ok(Map.of("predictions", aiResponse));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // 4. Trending Analysis
    @GetMapping("/trends")
    public ResponseEntity<Map<String, String>> getMarketTrends() {
        try {
            String aiResponse = aiServiceFactory.getAiService().getTrendingAnalysis();
            return ResponseEntity.ok(Map.of("trends", aiResponse));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    // 5. AI Download Prediction (Module 6)
    @PostMapping("/predict-downloads")
    public ResponseEntity<Map<String, String>> predictDownloads(@RequestBody Map<String, String> request) {
        try {
            String aiResponse = aiServiceFactory.getAiService().predictDownloads(
                request.get("appName"), 
                request.get("category"), 
                request.get("description")
            );
            return ResponseEntity.ok(Map.of("prediction", aiResponse));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
 // 6. Natural Language Database Query (Text-to-SQL)
    @PostMapping("/ask-database")
    public ResponseEntity<Map<String, String>> askDatabase(@RequestBody Map<String, String> request) {
        try {
            String question = request.get("question");
            String aiResponse = aiServiceFactory.getAiService().askDatabase(question);
            return ResponseEntity.ok(Map.of("answer", aiResponse));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}