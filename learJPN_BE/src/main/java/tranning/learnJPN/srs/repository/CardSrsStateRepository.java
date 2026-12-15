package tranning.learnJPN.srs.repository;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tranning.learnJPN.srs.entity.CardSrsState;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface CardSrsStateRepository extends JpaRepository<CardSrsState, Long> {

    Optional<CardSrsState> findByUserIdAndCardId(Long userId, Long cardId);

    /**
     * Thẻ đến hạn: thẻ đang học (theo phút) đến hạn trước {@code learnAhead},
     * thẻ ôn theo ngày đến hạn trước hết ngày hôm nay.
     */
    @Query("""
            SELECT s FROM CardSrsState s
            JOIN FETCH s.card c JOIN FETCH c.flashcardSet
            WHERE s.user.id = :userId
              AND ((s.state IN (tranning.learnJPN.srs.algorithm.Fsrs.CardState.LEARNING,
                                tranning.learnJPN.srs.algorithm.Fsrs.CardState.RELEARNING) AND s.due <= :learnAhead)
                OR (s.state = tranning.learnJPN.srs.algorithm.Fsrs.CardState.REVIEW AND s.due < :endOfDay))
            ORDER BY s.due ASC
            """)
    List<CardSrsState> findDue(@Param("userId") Long userId,
                               @Param("learnAhead") LocalDateTime learnAhead,
                               @Param("endOfDay") LocalDateTime endOfDay,
                               Pageable pageable);

    @Query("""
            SELECT COUNT(s) FROM CardSrsState s
            WHERE s.user.id = :userId
              AND ((s.state IN (tranning.learnJPN.srs.algorithm.Fsrs.CardState.LEARNING,
                                tranning.learnJPN.srs.algorithm.Fsrs.CardState.RELEARNING) AND s.due <= :learnAhead)
                OR (s.state = tranning.learnJPN.srs.algorithm.Fsrs.CardState.REVIEW AND s.due < :endOfDay))
            """)
    long countDue(@Param("userId") Long userId,
                  @Param("learnAhead") LocalDateTime learnAhead,
                  @Param("endOfDay") LocalDateTime endOfDay);

    /** Lần đến hạn gần nhất (để báo "quay lại sau X phút"). */
    @Query("SELECT MIN(s.due) FROM CardSrsState s WHERE s.user.id = :userId")
    Optional<LocalDateTime> findNextDue(@Param("userId") Long userId);

    long countByUserId(Long userId);

    long countByUserIdAndCreatedAtGreaterThanEqual(Long userId, LocalDateTime from);

    long countByUserIdAndLastReviewGreaterThanEqual(Long userId, LocalDateTime from);

    /** Xóa lịch ôn của mọi thẻ trong bộ thẻ (gọi trước khi xóa bộ thẻ để không vướng khóa ngoại). */
    @Modifying
    @Query("DELETE FROM CardSrsState s WHERE s.card.id IN (SELECT c.id FROM Flashcard c WHERE c.flashcardSet.id = :setId)")
    void deleteByFlashcardSetId(@Param("setId") Long setId);
}
