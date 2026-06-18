package com.appverse.service.ai;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AiServiceFactory {

    private final Map<String, AiService> aiServices;
    private final String activeAiProvider;

    // Spring magically injects ALL implementations of AiService here.
    // The Map 'Key' is the string we put in the @Service("gemini") annotation!
    public AiServiceFactory(
            Map<String, AiService> aiServices,
            @Value("${appverse.ai.provider:gemini}") String activeAiProvider) {
        
        this.aiServices = aiServices;
        this.activeAiProvider = activeAiProvider.toLowerCase();
    }

    // When our controllers need AI, they call this method to get the active one
    public AiService getAiService() {
        AiService service = aiServices.get(activeAiProvider);
        
        if (service == null) {
            throw new IllegalArgumentException("Unknown AI provider selected in properties: " + activeAiProvider);
        }
        
        return service;
    }
}
