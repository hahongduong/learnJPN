package tranning.learnJPN.hanviet.dto;

import java.util.List;

/**
 * Một quy tắc chuyển âm kèm thống kê tính từ kho Kanji thật.
 *
 * @param total    số Kanji có âm Hán Việt thuộc quy tắc này
 * @param matched  số Kanji có âm On đúng như dự đoán
 * @param accuracy matched / total (%)
 */
public record RuleStatDto(String code, String kind, String title, String hint,
                          int total, int matched, int accuracy,
                          List<KanjiExampleDto> examples, List<KanjiExampleDto> exceptions) {
}
