package tranning.learnJPN.dashboard.dto;

import lombok.*;
import tranning.learnJPN.auth.entity.Level;
import tranning.learnJPN.grammar.dto.GrammarResponse;
import tranning.learnJPN.kanji.dto.KanjiResponse;
import tranning.learnJPN.vocabulary.dto.VocabularyResponse;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HomeResponse {

    private Level targetLevel;

    private List<String> availableLevels;

    private Integer streak;

    private Integer xp;

    private Integer totalVocabulary;

    private Integer totalKanji;

    private Integer totalGrammar;

    // Tổng toàn kho (mọi cấp độ) — dùng cho trang giới thiệu
    private Integer libraryVocabulary;

    private Integer libraryKanji;

    private Integer libraryGrammar;

    private Integer totalFlashcards;

    private Integer learnedWords;

    private Integer totalUsers;

    private Integer overallLevelProgress;

    private List<RoadmapStageDto> roadmap;

    private List<DailyMissionDto> dailyMissions;

    private List<StudyStepDto> dailyStudyLoop;

    private List<VocabularyResponse> featuredWords;

    private List<KanjiResponse> featuredKanji;

    private List<GrammarResponse> featuredGrammar;
}
