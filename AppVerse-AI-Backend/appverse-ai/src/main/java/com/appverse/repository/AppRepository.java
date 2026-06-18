package com.appverse.repository;

import com.appverse.model.App;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AppRepository extends JpaRepository<App, Long> {
    
    // For Module 2: Category filters
    List<App> findByCategory(String category);
    
    // For Module 2: Search functionality
    List<App> findByNameContainingIgnoreCase(String keyword);
    
    // For Module 4: Developer Console (fetch apps by a specific developer)
    List<App> findByDeveloperId(Long developerId);
    
    // For Module 3: Fetches the top 5 trending apps based on highest downloads
    List<App> findTop5ByOrderByDownloadCountDesc();
    
   
    
}