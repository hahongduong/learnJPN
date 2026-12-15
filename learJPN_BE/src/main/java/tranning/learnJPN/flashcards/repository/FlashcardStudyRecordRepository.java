package tranning.learnJPN.flashcards.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tranning.learnJPN.flashcards.entity.FlashcardStudyRecord;

import java.util.List;

@Repository
public interface FlashcardStudyRecordRepository
        extends JpaRepository<FlashcardStudyRecord, Long> {

    List<FlashcardStudyRecord> findBySessionId(Long sessionId);

    List<FlashcardStudyRecord> findBySessionIdAndIsCorrectFalse(Long sessionId);

    long countByUserId(Long userId);

    long countByUserIdAndReviewedAtAfter(Long userId, java.time.LocalDateTime reviewedAt);

    // Xóa lịch sử ôn của các thẻ / phiên học thuộc bộ thẻ (khi xóa bộ thẻ, tránh lỗi khóa ngoại)
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("""
            DELETE FROM FlashcardStudyRecord r
            WHERE r.card.id IN (SELECT c.id FROM Flashcard c WHERE c.flashcardSet.id = :setId)
               OR r.session.id IN (SELECT s.id FROM FlashcardStudySession s WHERE s.flashcardSet.id = :setId)
            """)
    void deleteByFlashcardSetId(@org.springframework.data.repository.query.Param("setId") Long setId);
}
