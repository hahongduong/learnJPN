package tranning.learnJPN.reading.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tranning.learnJPN.reading.entity.ReadingQuestion;

import java.util.List;

@Repository
public interface ReadingQuestionRepository extends JpaRepository<ReadingQuestion, Long> {

    List<ReadingQuestion> findByReadingPassageIdOrderByQuestionNumberAsc(Long readingPassageId);
}

