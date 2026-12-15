package tranning.learnJPN.dashboard.dto;

import lombok.*;
import tranning.learnJPN.auth.entity.Level;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateLevelRequest {
    private Level level;
}

