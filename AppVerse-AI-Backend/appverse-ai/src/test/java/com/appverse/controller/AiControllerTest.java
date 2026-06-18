package com.appverse.controller;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import com.appverse.service.ai.AiService;
import com.appverse.service.ai.AiServiceFactory;

@ExtendWith(MockitoExtension.class)
public class AiControllerTest {

    // 1. Mock the Factory that creates the AI Service
    @Mock
    private AiServiceFactory aiServiceFactory;

    // 2. Mock the AI Service itself (The Gemini API)
    @Mock
    private AiService aiService;

    // 3. Inject them into the Controller we want to test
    @InjectMocks
    private AiController aiController;

    @BeforeEach
    void setUp() {
        // Teach the fake factory to return our fake AI service whenever asked
        lenient().when(aiServiceFactory.getAiService()).thenReturn(aiService);
    }

    // ====================================================================
    // 1. Chat / App Recommendations Tests
    // ====================================================================
    @Test
    void testChatWithAi_Success() {
        // ARRANGE
        Map<String, String> request = Map.of("message", "I want a racing game");
        when(aiService.generateAppRecommendations("I want a racing game"))
                .thenReturn("Here are top 3 racing games.");

        // ACT
        ResponseEntity<Map<String, String>> response = aiController.chatWithAi(request);

        // ASSERT
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Here are top 3 racing games.", response.getBody().get("reply"));
    }

    @Test
    void testChatWithAi_HandlesException() {
        // ARRANGE: Simulate Gemini API crashing
        Map<String, String> request = Map.of("message", "Hello");
        when(aiService.generateAppRecommendations(anyString()))
                .thenThrow(new RuntimeException("Gemini Timeout"));

        // ACT
        ResponseEntity<Map<String, String>> response = aiController.chatWithAi(request);

        // ASSERT: Notice your code returns a 200 OK with a "System Error" string for this specific endpoint
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(response.getBody().get("reply").contains("System Error: Gemini Timeout"));
    }

    // ====================================================================
    // 2. Review Sentiment Tests
    // ====================================================================
    @Test
    void testAnalyzeReview_Success() {
        // ARRANGE
        Map<String, String> request = Map.of("reviewText", "This app is terrible and crashes.");
        when(aiService.analyzeReviewSentiment("This app is terrible and crashes."))
                .thenReturn("NEGATIVE");

        // ACT
        ResponseEntity<Map<String, String>> response = aiController.analyzeReview(request);

        // ASSERT
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("NEGATIVE", response.getBody().get("analysis"));
    }

    @Test
    void testAnalyzeReview_HandlesException() {
        // ARRANGE
        Map<String, String> request = Map.of("reviewText", "Test");
        when(aiService.analyzeReviewSentiment(anyString()))
                .thenThrow(new RuntimeException("API Error"));

        // ACT
        ResponseEntity<Map<String, String>> response = aiController.analyzeReview(request);

        // ASSERT: This endpoint correctly throws a 400 Bad Request on failure
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("API Error", response.getBody().get("error"));
    }

    // ====================================================================
    // 3. Similar App Prediction Tests
    // ====================================================================
    @Test
    void testGetSimilarApps_Success() {
        // ARRANGE
        Map<String, String> request = Map.of(
                "appName", "PhotoShop",
                "appDescription", "Edit photos"
        );
        when(aiService.getSimilarAppPredictions("PhotoShop", "Edit photos"))
                .thenReturn("GIMP, Canva");

        // ACT
        ResponseEntity<Map<String, String>> response = aiController.getSimilarApps(request);

        // ASSERT
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("GIMP, Canva", response.getBody().get("predictions"));
    }

    // ====================================================================
    // 4. Trending Analysis Tests
    // ====================================================================
    @Test
    void testGetMarketTrends_Success() {
        // ARRANGE
        when(aiService.getTrendingAnalysis()).thenReturn("Productivity apps are trending up 20%.");

        // ACT
        ResponseEntity<Map<String, String>> response = aiController.getMarketTrends();

        // ASSERT
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Productivity apps are trending up 20%.", response.getBody().get("trends"));
    }

    // ====================================================================
    // 5. Download Prediction Tests
    // ====================================================================
    @Test
    void testPredictDownloads_Success() {
        // ARRANGE
        Map<String, String> request = Map.of(
                "appName", "FitTrack",
                "category", "Health",
                "description", "Track your daily runs"
        );
        when(aiService.predictDownloads("FitTrack", "Health", "Track your daily runs"))
                .thenReturn("Expected 5000 downloads in 6 months.");

        // ACT
        ResponseEntity<Map<String, String>> response = aiController.predictDownloads(request);

        // ASSERT
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Expected 5000 downloads in 6 months.", response.getBody().get("prediction"));
    }

    // ====================================================================
    // 6. Natural Language Database Query Tests
    // ====================================================================
    @Test
    void testAskDatabase_Success() {
        // ARRANGE
        Map<String, String> request = Map.of("question", "How many total users do we have?");
        when(aiService.askDatabase("How many total users do we have?"))
                .thenReturn("SELECT COUNT(*) FROM users; -> 150 Users");

        // ACT
        ResponseEntity<Map<String, String>> response = aiController.askDatabase(request);

        // ASSERT
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("SELECT COUNT(*) FROM users; -> 150 Users", response.getBody().get("answer"));
    }
}