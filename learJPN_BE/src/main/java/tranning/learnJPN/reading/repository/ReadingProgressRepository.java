package tranning.learnJPN.reading.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tranning.learnJPN.reading.entity.ReadingProgress;

import java.util.Optional;

@Repository
public interface ReadingProgressRepository extends JpaRepository<ReadingProgress, Long> {

    Optional<ReadingProgress> findByUserIdAndReadingPassageId(Long userId, Long readingPassageId);

    long countByUserIdAndIsCompletedTrue(Long userId);

    long countByUserIdAndIsCompletedTrueAndLastSubmittedAtAfter(Long userId, java.time.LocalDateTime lastSubmittedAt);
}

