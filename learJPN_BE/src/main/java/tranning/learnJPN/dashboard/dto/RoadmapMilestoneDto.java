package tranning.learnJPN.dashboard.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoadmapMilestoneDto {
    private String label;
    private Boolean done;
    private String progressDetail;
}
