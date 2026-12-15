package tranning.learnJPN.reading.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import tranning.learnJPN.auth.entity.Level;
import tranning.learnJPN.reading.dto.ReadingDetailResponse;
import tranning.learnJPN.reading.dto.ReadingQuizResultResponse;
import tranning.learnJPN.reading.dto.ReadingSummaryResponse;
import tranning.learnJPN.reading.dto.SubmitReadingQuizRequest;
import tranning.learnJPN.reading.service.ReadingService;

import java.util.List;

@RestController
@RequestMapping("/api/reading")
@RequiredArgsConstructor
@CrossOrigin("*")
public class ReadingController {

    private final ReadingService readingService;

    @GetMapping
    public List<ReadingSummaryResponse> getPassages(
            @RequestParam(required = false) Level level,
            @RequestParam(required = false) String topic,
            @RequestParam(required = false) String keyword,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        return readingService.searchPassages(level, topic, keyword, email);
    }

    @GetMapping("/{id}")
    public ReadingDetailResponse getDetail(
            @PathVariable Long id,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        return readingService.getPassageDetail(id, email);
    }

    @PostMapping("/{id}/submit")
    public ReadingQuizResultResponse submitQuiz(
            @PathVariable Long id,
            @RequestBody SubmitReadingQuizRequest request,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        return readingService.submitQuiz(id, request, email);
    }

    @GetMapping("/topics")
    public List<String> getTopics() {
        return readingService.getAllTopics();
    }
}

