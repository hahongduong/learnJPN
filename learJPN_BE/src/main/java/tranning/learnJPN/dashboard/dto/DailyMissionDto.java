package tranning.learnJPN.dashboard.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DailyMissionDto {
    private Integer id;
    private String title;
    private Integer xp;
    private Boolean completed;
    private String link;
    private String icon;
    private String progressText;
    private Integer currentCount;
    private Integer targetCount;
}
