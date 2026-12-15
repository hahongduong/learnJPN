package tranning.learnJPN.dashboard.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import tranning.learnJPN.auth.entity.Level;
import tranning.learnJPN.dashboard.dto.HomeResponse;
import tranning.learnJPN.dashboard.dto.UpdateLevelRequest;
import tranning.learnJPN.dashboard.service.HomeService;

@RestController
@RequestMapping("/api/home")
@RequiredArgsConstructor
@CrossOrigin("*")
public class HomeController {

    private final HomeService homeService;

    @GetMapping
    public HomeResponse getHomePage(
            @RequestParam(required = false) Level level,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        return homeService.getHomeData(level, email);
    }

    @PutMapping("/level")
    public HomeResponse updateTargetLevel(
            @RequestBody UpdateLevelRequest request,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        return homeService.updateTargetLevel(request.getLevel(), email);
    }

    @PostMapping("/missions/{id}/toggle")
    public HomeResponse toggleMission(
            @PathVariable Integer id,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        return homeService.toggleMission(id, email);
    }
}
