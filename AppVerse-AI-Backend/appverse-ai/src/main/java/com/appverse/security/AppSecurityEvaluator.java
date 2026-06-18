package com.appverse.security;

import com.appverse.model.App;
import com.appverse.repository.AppRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component("appSecurity") // We name this component so we can call it in our annotations!
@RequiredArgsConstructor
public class AppSecurityEvaluator {

    private final AppRepository appRepository;

    public boolean isAppOwner(Authentication authentication, Long appId) {
        // 1. Get the email of the currently logged-in user from their JWT token
        String currentUserEmail = authentication.getName();

        // 2. Fetch the app from the database
        App app = appRepository.findById(appId)
                .orElseThrow(() -> new RuntimeException("App not found"));

        // 3. Check if the logged-in user's email matches the app developer's email
        return app.getDeveloper().getEmail().equals(currentUserEmail);
    }
}
