package tranning.learnJPN.srs.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SrsReviewRequest {

    private Long cardId;

    // AGAIN, HARD, GOOD, EASY
    private String rating;
}
