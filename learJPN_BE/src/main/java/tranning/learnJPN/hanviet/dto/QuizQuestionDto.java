package tranning.learnJPN.hanviet.dto;

import java.util.List;

/**
 * @param type        ONYOMI (đoán âm On từ Hán Việt) hoặc COMPOUND (đoán nghĩa từ ghép qua Hán Việt)
 * @param subject     chữ / từ được hỏi (東, 学生)
 * @param answerIndex vị trí đáp án đúng trong options
 * @param explanation giải thích hiện sau khi trả lời
 */
public record QuizQuestionDto(String type, String prompt, String subject, String hanViet,
                              List<String> options, int answerIndex, String explanation) {
}
