package tranning.learnJPN.reading.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuestionResultDto {
    private Long questionId;
    private Integer questionNumber;
    private String questionText;
    private String userOption;
    private String correctOption;
    private Boolean isCorrect;
    private String explanation;
    private String evidenceSentence;
}

