package tranning.learnJPN.hanviet.dto;

import java.util.List;

/**
 * Tra một âm Hán Việt (vd "ĐÔNG") hoặc một chữ Kanji (vd "東").
 *
 * @param kanji     chữ Kanji tìm được (nếu tra bằng Kanji), null nếu tra bằng âm Hán Việt
 * @param sameSound các Kanji trong kho có cùng âm Hán Việt — thường có cùng âm On
 */
public record LookupResponse(String query, String hanViet, KanjiExampleDto kanji,
                             List<AppliedRuleDto> rules, List<KanjiExampleDto> sameSound) {
}
