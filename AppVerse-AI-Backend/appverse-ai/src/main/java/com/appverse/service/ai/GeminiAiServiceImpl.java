package com.appverse.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service("gemini")
public class GeminiAiServiceImpl implements AiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    // Initialized directly at the field level to avoid constructor conflicts
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Automatically wired by Spring Boot without needing a manual constructor
    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public String analyzeReviewSentiment(String reviewText) {
        String prompt = "You are an App Store AI Moderator. Analyze the following user review and reply strictly with these 3 bullet points:\n" +
                        "1. Sentiment: (POSITIVE, NEGATIVE, or NEUTRAL)\n" +
                        "2. Predicted Rating: (Predict a number from 1 to 5 stars based on their tone)\n" +
                        "3. Fake/Spam Detection: (Determine if this looks SAFE or FAKE/SPAM, and give a 1-sentence reason why)\n\n" +
                        "Review to analyze: '" + reviewText + "'";
                        
        return callGeminiApi(prompt);
    }

    @Override
    public String generateAppRecommendations(String userPreferences) {
        String prompt = "Based on these user preferences, recommend 3 specific categories of apps they might enjoy. Keep it brief. Preferences: " + userPreferences;
        return callGeminiApi(prompt);
    }
    
    @Override
    public String getSimilarAppPredictions(String appName, String appDescription) {
        String prompt = "Act as an App Store AI. An app is named '" + appName + "' with this description: '" + appDescription + "'. Predict 3 similar types of apps or specific existing market competitors that a user might also like. Keep your response brief and formatted as a numbered list.";
        return callGeminiApi(prompt);
    }
    
    @Override
    public String getTrendingAnalysis() {
        String prompt = "Act as an App Store Market Analyst. Based on the current global software landscape, identify 3 trending app categories (e.g., AI tools, fintech, health-tech). For each trend, give a 1-sentence explanation of why it is growing. Format as a numbered list.";
        return callGeminiApi(prompt);
    }
    
    @Override
    public String predictDownloads(String appName, String category, String description) {
        String prompt = String.format(
            "Act as an App Store Market Analyst. Analyze the app '%s' in the '%s' category with the description: '%s'. Predict the expected number of downloads in the first 6 months and briefly justify the estimation. Format exactly as: 'Predicted Downloads: [Number] | Justification: [1 sentence reason]'.",
            appName, category, description
        );
        return callGeminiApi(prompt);
    }

    @Override
    public String askDatabase(String userQuestion) {
        // 1. Define Database Blueprint (Schema) so Gemini understands the tables
        String schema = "Table: apps (columns: id, name, category, version, price_type, price_amount, average_rating, download_count, developer_id). " +
                        "Table: users (columns: id, name, email, roles).";

        // 2. Instruct Gemini to translate English into a clean MySQL SELECT query
        String sqlPrompt = String.format(
            "You are an expert MySQL database administrator. Given this database schema: [%s], write a valid MySQL query to answer the user's question: '%s'. " +
            "CRITICAL RULES: Return ONLY the raw SQL query. Do not include markdown formatting, backticks, or any explanations. ONLY use the columns provided.",
            schema, userQuestion
        );

        String generatedSql = callGeminiApi(sqlPrompt).trim();

        // Safeguard: Clean up any accidental markdown backticks from the AI response
        generatedSql = generatedSql.replace("```sql", "").replace("```", "").trim();
        
        // Security Safeguard: Prevent destructive operations (DROP, DELETE, UPDATE)
        if (!generatedSql.toUpperCase().startsWith("SELECT")) {
            return "Security Alert: Unsafe query signature intercepted. Only read operations are permitted.";
        }

        try {
            // 3. Execute the dynamically generated SQL query against the real database
            List<Map<String, Object>> dbResults = jdbcTemplate.queryForList(generatedSql);

            // 4. Hand the raw record results back to Gemini for a human-readable summary
            String finalPrompt = String.format(
                "The user asked: '%s'. The database returned this raw text/JSON data: %s. " +
                "Write a friendly, concise, 1-to-2 sentence summary answering the user's question using this data.",
                userQuestion, dbResults.toString()
            );

            return callGeminiApi(finalPrompt);

        } catch (Exception e) {
            return "Failed to parse query. The AI generated an invalid database dialect statement: " + generatedSql;
        }
    }

    // The core connection engine talking to Google Gemini API
    private String callGeminiApi(String prompt) {
        try {
            String fullUrl = apiUrl + apiKey;
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(
                            Map.of("parts", List.of(
                                    Map.of("text", prompt)
                            ))
                    )
            );

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(fullUrl, request, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
            return root.path("candidates").get(0)
                       .path("content")
                       .path("parts").get(0)
                       .path("text").asText().trim();

        } catch (Exception e) {
            return "AI Request Failed: " + e.getMessage();
        }
    }
}