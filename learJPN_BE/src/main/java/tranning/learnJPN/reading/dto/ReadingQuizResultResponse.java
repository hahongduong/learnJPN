package tranning.learnJPN.reading.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReadingQuizResultResponse {
    private Long passageId;
    private Integer score;
    private Integer totalQuestions;
    private Integer xpEarned;
    private Boolean isPassed;
    private List<QuestionResultDto> details;
}

