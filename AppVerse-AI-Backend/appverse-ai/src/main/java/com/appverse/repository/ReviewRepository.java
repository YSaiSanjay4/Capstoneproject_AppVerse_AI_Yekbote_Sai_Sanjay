package com.appverse.repository;

import com.appverse.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    
    // Fetch all reviews for a single application
    List<Review> findByAppId(Long appId);
}
