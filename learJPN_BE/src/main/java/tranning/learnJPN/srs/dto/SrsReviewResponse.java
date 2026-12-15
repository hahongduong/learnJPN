package tranning.learnJPN.srs.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SrsReviewResponse {

    private Long cardId;
    private String state;
    private LocalDateTime due;
    private int scheduledDays;

    // vd: "10 phút", "3 ngày"
    private String intervalText;
}
