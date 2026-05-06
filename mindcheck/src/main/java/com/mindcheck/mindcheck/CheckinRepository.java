package com.mindcheck.mindcheck;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CheckinRepository extends MongoRepository<CheckinEntry, String> {

    List<CheckinEntry> findByUserIdOrderByCreatedAtDesc(String userId);

    List<CheckinEntry> findTop7ByUserIdOrderByCreatedAtDesc(String userId);

    boolean existsByUserIdAndCreatedAtBetween(String userId,
        LocalDateTime start,
        LocalDateTime end);
}