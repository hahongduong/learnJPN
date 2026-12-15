package tranning.learnJPN.hanviet.dto;

import java.util.List;

/**
 * Tách từ thành từng chữ Kanji kèm âm Hán Việt: 学生 = 学 (HỌC) + 生 (SINH).
 *
 * @param reading âm Hán Việt cả từ ("HỌC SINH"); null nếu có chữ chưa có âm Hán Việt trong kho
 */
public record BreakdownResponse(String word, List<Part> parts, String reading) {

    public record Part(String kanji, String hanViet) {
    }
}
