package tranning.learnJPN.reading.dto;

import lombok.*;

import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SubmitReadingQuizRequest {
    // Map of questionId -> chosenOption ("A", "B", "C", "D")
    private Map<Long, String> answers;
}

