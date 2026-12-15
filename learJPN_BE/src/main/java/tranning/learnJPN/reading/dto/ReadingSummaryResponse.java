package tranning.learnJPN.reading.dto;

import lombok.*;
import tranning.learnJPN.auth.entity.Level;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReadingSummaryResponse {
    private Long id;
    private String titleJa;
    private String titleVi;
    private Level jlptLevel;
    private String topic;
    private Integer estimatedMinutes;
    private Integer questionCount;
    private Integer viewsCount;
    private Boolean isCompleted;
    private Integer bestScore;
}

