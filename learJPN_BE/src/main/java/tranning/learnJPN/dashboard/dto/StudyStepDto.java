package tranning.learnJPN.dashboard.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudyStepDto {
    private Integer step;
    private String duration;
    private String title;
    private String description;
    private String link;
    private String linkText;
    private String color;
}

