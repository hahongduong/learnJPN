package tranning.learnJPN.srs.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SrsQueueItem {

    private Long cardId;
    private Long setId;
    private String setTitle;
    private String frontText;
    private String backText;
    private String exampleText;
    private String cardType;

    // NEW, LEARNING, REVIEW, RELEARNING
    private String state;
    // Lombok + Jackson: tránh tên "isNew" (sẽ bị đổi thành "new" trong JSON)
    private boolean newCard;

    // Nhãn khoảng ôn hiển thị trên 4 nút: {"AGAIN": "1 phút", "GOOD": "3 ngày", ...}
    private Map<String, String> intervals;
}
