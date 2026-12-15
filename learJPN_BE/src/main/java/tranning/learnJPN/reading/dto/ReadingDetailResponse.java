package tranning.learnJPN.reading.dto;

import lombok.*;
import tranning.learnJPN.auth.entity.Level;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReadingDetailResponse {
    private Long id;
    private String titleJa;
    private String titleVi;
    private String contentJa;
    private String contentFurigana;
    private String translationVi;
    private Level jlptLevel;
    private String topic;
    private Integer estimatedMinutes;
    private Integer viewsCount;
    private Boolean isCompleted;
    private Integer bestScore;
    private List<ReadingQuestionDto> questions;
}

