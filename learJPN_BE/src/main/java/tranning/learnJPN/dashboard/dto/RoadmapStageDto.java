package tranning.learnJPN.dashboard.dto;

import lombok.*;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoadmapStageDto {
    private Integer id;
    private String title;
    private String duration;
    private String badge;
    private String badgeColor;
    private Integer progress;
    private String description;
    private List<RoadmapMilestoneDto> milestones;
    private String methodology;
}

