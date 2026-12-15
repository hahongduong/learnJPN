package tranning.learnJPN.flashcards.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tranning.learnJPN.flashcards.entity.FlashcardStudySession;

import java.util.List;
import java.util.Optional;

@Repository
public interface FlashcardStudySessionRepository
        extends JpaRepository<FlashcardStudySession, Long> {

    // Tìm phiên học gần nhất đang dang dở để tiếp tục
    Optional<FlashcardStudySession> findTopByUserIdAndFlashcardSetIdAndIsCompletedFalseOrderByStartedAtDesc(
            Long userId,
            Long setId
    );

    List<FlashcardStudySession> findByUserIdOrderByStartedAtDesc(Long userId);

    long countByUserIdAndIsCompletedTrue(Long userId);

    long countByUserIdAndIsCompletedTrueAndCompletedAtAfter(Long userId, java.time.LocalDateTime completedAt);

    // Xóa mọi phiên học của bộ thẻ (khi xóa bộ thẻ)
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM FlashcardStudySession s WHERE s.flashcardSet.id = :setId")
    void deleteByFlashcardSetIdBulk(@org.springframework.data.repository.query.Param("setId") Long setId);
}
