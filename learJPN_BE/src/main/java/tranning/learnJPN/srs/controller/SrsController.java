package tranning.learnJPN.srs.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import tranning.learnJPN.srs.dto.SrsQueueResponse;
import tranning.learnJPN.srs.dto.SrsReviewRequest;
import tranning.learnJPN.srs.dto.SrsReviewResponse;
import tranning.learnJPN.srs.dto.SrsSummaryResponse;
import tranning.learnJPN.srs.service.SrsService;

/** Ôn tập lặp lại ngắt quãng (FSRS). Bắt buộc đăng nhập (SecurityConfig: anyRequest().authenticated()). */
@RestController
@RequestMapping("/api/srs")
@RequiredArgsConstructor
public class SrsController {

    private final SrsService srsService;

    @GetMapping("/summary")
    public SrsSummaryResponse summary(Authentication authentication) {
        return srsService.getSummary(authentication.getName());
    }

    @GetMapping("/queue")
    public SrsQueueResponse queue(@RequestParam(defaultValue = "50") int limit, Authentication authentication) {
        return srsService.getQueue(authentication.getName(), limit);
    }

    @PostMapping("/review")
    public SrsReviewResponse review(@RequestBody SrsReviewRequest request, Authentication authentication) {
        return srsService.review(authentication.getName(), request);
    }
}
