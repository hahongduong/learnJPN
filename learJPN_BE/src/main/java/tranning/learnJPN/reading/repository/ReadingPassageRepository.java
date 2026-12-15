package tranning.learnJPN.reading.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import tranning.learnJPN.auth.entity.Level;
import tranning.learnJPN.reading.entity.ReadingPassage;

import java.util.List;

@Repository
public interface ReadingPassageRepository extends JpaRepository<ReadingPassage, Long> {

    @Query("SELECT DISTINCT r.topic FROM ReadingPassage r WHERE r.topic IS NOT NULL AND r.topic <> ''")
    List<String> findDistinctTopics();

    long countByJlptLevel(Level level);

    @Query("SELECT r FROM ReadingPassage r WHERE " +
           "(:level IS NULL OR r.jlptLevel = :level) AND " +
           "(:topic IS NULL OR :topic = '' OR r.topic = :topic) AND " +
           "(:keyword IS NULL OR :keyword = '' OR " +
           "LOWER(r.titleJa) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(r.titleVi) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(r.contentJa) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "ORDER BY r.id ASC")
    List<ReadingPassage> searchPassages(
            @Param("level") Level level,
            @Param("topic") String topic,
            @Param("keyword") String keyword
    );
}

