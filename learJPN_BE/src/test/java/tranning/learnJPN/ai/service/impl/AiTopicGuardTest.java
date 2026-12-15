package tranning.learnJPN.ai.service.impl;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class AiTopicGuardTest {

    @Test
    void rejectsBlankMessage() {
        assertEquals(AiTopicGuard.EMPTY_MESSAGE_REPLY, AiTopicGuard.validateInput("   ").orElseThrow());
        assertEquals(AiTopicGuard.EMPTY_MESSAGE_REPLY, AiTopicGuard.validateInput(null).orElseThrow());
    }

    @Test
    void rejectsTooLongMessage() {
        String longMsg = "あ".repeat(AiTopicGuard.MAX_MESSAGE_LENGTH + 1);
        assertEquals(AiTopicGuard.TOO_LONG_REPLY, AiTopicGuard.validateInput(longMsg).orElseThrow());
    }

    @Test
    void acceptsNormalJapaneseQuestion() {
        assertTrue(AiTopicGuard.validateInput("わたし nghĩa là gì?").isEmpty());
    }

    @Test
    void replacesOffTopicMarkerWithFixedRefusal() {
        assertEquals(AiTopicGuard.OFF_TOPIC_REPLY, AiTopicGuard.filterReply("[OFF_TOPIC]"));
        assertEquals(AiTopicGuard.OFF_TOPIC_REPLY, AiTopicGuard.filterReply("  [OFF_TOPIC]\n"));
        // Model lỡ trả lời kèm dấu => vẫn chặn, không lộ nội dung ngoài lề
        assertEquals(AiTopicGuard.OFF_TOPIC_REPLY, AiTopicGuard.filterReply("[OFF_TOPIC] Thủ đô Pháp là Paris"));
    }

    @Test
    void keepsOnTopicReply() {
        assertEquals("わたし = tôi", AiTopicGuard.filterReply("  わたし = tôi \n"));
    }

    @Test
    void extractsTextPartsAndSkipsThoughtsAndNonText() {
        Map<String, Object> response = Map.of("candidates", List.of(Map.of(
                "content", Map.of("parts", List.of(
                        Map.of("text", "suy nghĩ nội bộ", "thought", true),
                        Map.of("functionCall", Map.of()),
                        Map.of("text", "Phần 1. "),
                        Map.of("text", "Phần 2.", "thoughtSignature", "abc")
                ))
        )));
        assertEquals("Phần 1. Phần 2.", AiServiceImpl.extractText(response));
    }

    @Test
    void extractTextHandlesMissingCandidates() {
        assertNull(AiServiceImpl.extractText(null));
        assertNull(AiServiceImpl.extractText(Map.of("candidates", List.of())));
        assertNull(AiServiceImpl.extractText(Map.of("promptFeedback", Map.of("blockReason", "SAFETY"))));
    }
}
