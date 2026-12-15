package tranning.learnJPN.hanviet.dto;

/** Quy tắc áp dụng cho một âm cụ thể; matches = null nếu chưa biết âm On thật để đối chiếu. */
public record AppliedRuleDto(String code, String kind, String title, String hint, int accuracy, Boolean matches) {
}
