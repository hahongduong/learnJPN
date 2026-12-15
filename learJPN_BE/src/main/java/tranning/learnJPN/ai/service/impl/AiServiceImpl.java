package tranning.learnJPN.ai.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.util.retry.Retry;
import tranning.learnJPN.ai.service.AiService;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiServiceImpl implements AiService {

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent";

    private static final String BUSY_REPLY =
            "Sensei đang có nhiều học viên hỏi quá, bạn đợi một lát rồi hỏi lại nhé! 😅";
    private static final String ERROR_REPLY =
            "Sensei đang gặp trục trặc kỹ thuật, bạn thử lại sau giây lát nhé! 🌸";

    @Value("${gemini.api.key:}")
    private String apiKey;

    // Đổi model trong application.properties (gemini.model) mà không cần sửa code
    @Value("${gemini.model:gemini-3.5-flash-lite}")
    private String model;

    private final WebClient.Builder webClientBuilder;

    @Override
    public String askAi(String userMessage) {

        Optional<String> rejected = AiTopicGuard.validateInput(userMessage);
        if (rejected.isPresent()) {
            return rejected.get();
        }

        if (apiKey == null || apiKey.isBlank()) {
            log.error("Chưa cấu hình gemini.api.key");
            return ERROR_REPLY;
        }

        // Câu hỏi của người dùng nằm riêng trong "contents", không ghép vào chỉ dẫn hệ thống,
        // để người dùng khó chèn lệnh ghi đè quy tắc chủ đề.
        Map<String, Object> requestBody = Map.of(
                "systemInstruction", Map.of(
                        "parts", List.of(Map.of("text", AiTopicGuard.SYSTEM_INSTRUCTION))
                ),
                "contents", List.of(Map.of(
                        "role", "user",
                        "parts", List.of(Map.of("text", userMessage.strip()))
                )),
                "generationConfig", Map.of(
                        // Gồm cả token "suy nghĩ" của Gemini 3.x nên để rộng tay
                        "maxOutputTokens", 4096,
                        // Mặc định "medium" làm câu hỏi khó phân loại mất > 60s; "low" đủ cho trợ lý học
                        "thinkingConfig", Map.of("thinkingLevel", "low")
                )
        );

        try {
            Map<?, ?> response = webClientBuilder
                    .build()
                    .post()
                    .uri(String.format(GEMINI_URL, model))
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(Map.class)
                    // Gemini hay trả 503 "high demand" trong chốc lát => thử lại tối đa 2 lần (chờ ~1s, ~2s)
                    .retryWhen(Retry.backoff(2, Duration.ofSeconds(1))
                            .filter(AiServiceImpl::isTransientError)
                            .onRetryExhaustedThrow((spec, signal) -> signal.failure()))
                    .block(Duration.ofSeconds(90));

            String reply = extractText(response);
            if (reply == null || reply.isBlank()) {
                log.warn("Gemini trả về rỗng: {}", response);
                return ERROR_REPLY;
            }
            return AiTopicGuard.filterReply(reply);

        } catch (WebClientResponseException e) {
            log.error("Gemini lỗi HTTP {}: {}", e.getStatusCode().value(), e.getResponseBodyAsString());
            int status = e.getStatusCode().value();
            return (status == 429 || status == 503) ? BUSY_REPLY : ERROR_REPLY;
        } catch (Exception e) {
            log.error("Gọi Gemini thất bại", e);
            return ERROR_REPLY;
        }
    }

    /** Lỗi tạm thời phía Google (quá tải / lỗi nội bộ), đáng để gọi lại. */
    static boolean isTransientError(Throwable ex) {
        return ex instanceof WebClientResponseException w
                && (w.getStatusCode().value() == 503 || w.getStatusCode().value() == 500);
    }

    /** Ghép các phần text của candidates[0].content.parts (bỏ qua phần không có text). */
    static String extractText(Map<?, ?> response) {
        if (response == null || !(response.get("candidates") instanceof List<?> candidates) || candidates.isEmpty()) {
            return null;
        }
        if (!(candidates.get(0) instanceof Map<?, ?> candidate)
                || !(candidate.get("content") instanceof Map<?, ?> content)
                || !(content.get("parts") instanceof List<?> parts)) {
            return null;
        }
        StringBuilder sb = new StringBuilder();
        for (Object p : parts) {
            if (p instanceof Map<?, ?> part
                    && !Boolean.TRUE.equals(part.get("thought"))
                    && part.get("text") instanceof String text) {
                sb.append(text);
            }
        }
        return sb.toString();
    }
}
