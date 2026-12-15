package tranning.learnJPN.reading.service;

import tranning.learnJPN.auth.entity.Level;
import tranning.learnJPN.reading.dto.ReadingDetailResponse;
import tranning.learnJPN.reading.dto.ReadingQuizResultResponse;
import tranning.learnJPN.reading.dto.ReadingSummaryResponse;
import tranning.learnJPN.reading.dto.SubmitReadingQuizRequest;

import java.util.List;

public interface ReadingService {

    List<ReadingSummaryResponse> searchPassages(Level level, String topic, String keyword, String userEmail);

    ReadingDetailResponse getPassageDetail(Long id, String userEmail);

    ReadingQuizResultResponse submitQuiz(Long id, SubmitReadingQuizRequest request, String userEmail);

    List<String> getAllTopics();
}

