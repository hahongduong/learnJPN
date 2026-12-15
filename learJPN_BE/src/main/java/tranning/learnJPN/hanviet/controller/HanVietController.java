package tranning.learnJPN.hanviet.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import tranning.learnJPN.hanviet.dto.BreakdownResponse;
import tranning.learnJPN.hanviet.dto.LookupResponse;
import tranning.learnJPN.hanviet.dto.QuizQuestionDto;
import tranning.learnJPN.hanviet.dto.RuleStatDto;
import tranning.learnJPN.hanviet.service.HanVietService;

import java.util.List;

/** Học Kanji qua âm Hán Việt. Nội dung công khai, chỉ đọc (GET). */
@RestController
@RequestMapping("/api/han-viet")
@RequiredArgsConstructor
public class HanVietController {

    private final HanVietService hanVietService;

    @GetMapping("/rules")
    public List<RuleStatDto> rules() {
        return hanVietService.getRules();
    }

    @GetMapping("/lookup")
    public LookupResponse lookup(@RequestParam String q) {
        return hanVietService.lookup(q);
    }

    @GetMapping("/breakdown")
    public BreakdownResponse breakdown(@RequestParam String word) {
        return hanVietService.breakdown(word);
    }

    @GetMapping("/quiz")
    public List<QuizQuestionDto> quiz(@RequestParam(defaultValue = "10") int count) {
        return hanVietService.quiz(count);
    }
}
