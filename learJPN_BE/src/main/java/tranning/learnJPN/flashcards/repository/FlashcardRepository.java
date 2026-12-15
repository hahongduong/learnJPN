package tranning.learnJPN.flashcards.repository;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import tranning.learnJPN.flashcards.entity.Flashcard;

import java.util.List;

@Repository
public interface FlashcardRepository
        extends JpaRepository<Flashcard, Long> {

    List<Flashcard> findByFlashcardSetId(Long flashcardSetId);

    /**
     * Thẻ MỚI cho lịch ôn SRS: thuộc bộ thẻ của chính người học hoặc bộ thẻ họ đã lưu,
     * và chưa từng vào lịch ôn của người đó.
     */
    @Query("""
            SELECT c FROM Flashcard c JOIN FETCH c.flashcardSet fs
            WHERE (fs.user.id = :userId
                   OR fs.id IN (SELECT sv.flashcardSet.id FROM SavedFlashcardSet sv WHERE sv.user.id = :userId))
              AND NOT EXISTS (SELECT 1 FROM CardSrsState st WHERE st.card = c AND st.user.id = :userId)
            ORDER BY fs.createdAt ASC, c.id ASC
            """)
    List<Flashcard> findNewSrsCards(@Param("userId") Long userId, Pageable pageable);

    @Query("""
            SELECT COUNT(c) FROM Flashcard c JOIN c.flashcardSet fs
            WHERE (fs.user.id = :userId
                   OR fs.id IN (SELECT sv.flashcardSet.id FROM SavedFlashcardSet sv WHERE sv.user.id = :userId))
              AND NOT EXISTS (SELECT 1 FROM CardSrsState st WHERE st.card = c AND st.user.id = :userId)
            """)
    long countNewSrsCards(@Param("userId") Long userId);
}
