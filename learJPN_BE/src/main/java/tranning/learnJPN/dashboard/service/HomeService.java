package tranning.learnJPN.dashboard.service;

import tranning.learnJPN.auth.entity.Level;
import tranning.learnJPN.dashboard.dto.HomeResponse;

public interface HomeService {
    HomeResponse getHomeData();
    HomeResponse getHomeData(Level level, String userEmail);
    HomeResponse updateTargetLevel(Level level, String userEmail);
    HomeResponse toggleMission(Integer missionId, String userEmail);
}
