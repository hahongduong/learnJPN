package tranning.learnJPN.dashboard.service.impl;

import lombok.Builder;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tranning.learnJPN.auth.entity.Level;
import tranning.learnJPN.auth.entity.User;
import tranning.learnJPN.auth.repository.UserRepository;
import tranning.learnJPN.dashboard.dto.*;
import tranning.learnJPN.dashboard.service.HomeService;
import tranning.learnJPN.flashcards.repository.FlashcardSetRepository;
import tranning.learnJPN.flashcards.repository.FlashcardStudyRecordRepository;
import tranning.learnJPN.flashcards.repository.FlashcardStudySessionRepository;
import tranning.learnJPN.grammar.dto.GrammarResponse;
import tranning.learnJPN.grammar.entity.Grammar;
import tranning.learnJPN.grammar.repository.GrammarRepository;
import tranning.learnJPN.kanji.dto.KanjiResponse;
import tranning.learnJPN.kanji.entity.Kanji;
import tranning.learnJPN.kanji.repository.KanjiRepository;
import tranning.learnJPN.reading.repository.ReadingProgressRepository;
import tranning.learnJPN.vocabulary.dto.VocabularyResponse;
import tranning.learnJPN.vocabulary.entity.Vocabulary;
import tranning.learnJPN.vocabulary.repository.VocabularyRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HomeServiceImpl implements HomeService {

    private final VocabularyRepository vocabularyRepository;
    private final KanjiRepository kanjiRepository;
    private final GrammarRepository grammarRepository;
    private final UserRepository userRepository;
    private final FlashcardSetRepository flashcardSetRepository;
    private final FlashcardStudyRecordRepository flashcardStudyRecordRepository;
    private final FlashcardStudySessionRepository flashcardStudySessionRepository;
    private final ReadingProgressRepository readingProgressRepository;

    @Getter
    @Builder
    private static class UserStudyStats {
        private long totalReviewedCards;
        private long cardsReviewedToday;
        private long completedSessions;
        private long sessionsCompletedToday;
        private long completedReadings;
        private long readingsCompletedToday;
        private long userSetsCount;
        private int userXp;
        private int streak;
    }

    @Override
    public HomeResponse getHomeData() {
        return getHomeData(null, null);
    }

    @Override
    public HomeResponse getHomeData(Level requestedLevel, String userEmail) {
        // 1. Xác định User & Level ưu tiên
        User user = null;
        if (userEmail != null && !userEmail.isBlank()) {
            user = userRepository.findByEmail(userEmail).orElse(null);
        }

        Level targetLevel = requestedLevel;
        if (targetLevel == null) {
            if (user != null && user.getCurrentLevel() != null) {
                targetLevel = user.getCurrentLevel();
            } else {
                targetLevel = Level.N5; // Mặc định là N5
            }
        }

        // 2. Thu thập dữ liệu học tập THỰC TẾ của học viên từ CSDL
        LocalDateTime startOfToday = LocalDate.now().atStartOfDay();
        long totalReviewedCards = 0;
        long cardsReviewedToday = 0;
        long completedSessions = 0;
        long sessionsCompletedToday = 0;
        long completedReadings = 0;
        long readingsCompletedToday = 0;
        long userSetsCount = 0;
        int userXp = 0;
        int streak = 0;

        if (user != null) {
            Long uid = user.getId();
            totalReviewedCards = flashcardStudyRecordRepository.countByUserId(uid);
            cardsReviewedToday = flashcardStudyRecordRepository.countByUserIdAndReviewedAtAfter(uid, startOfToday);
            completedSessions = flashcardStudySessionRepository.countByUserIdAndIsCompletedTrue(uid);
            sessionsCompletedToday = flashcardStudySessionRepository.countByUserIdAndIsCompletedTrueAndCompletedAtAfter(uid, startOfToday);
            completedReadings = readingProgressRepository.countByUserIdAndIsCompletedTrue(uid);
            readingsCompletedToday = readingProgressRepository.countByUserIdAndIsCompletedTrueAndLastSubmittedAtAfter(uid, startOfToday);
            userSetsCount = flashcardSetRepository.countByUserId(uid);
            userXp = user.getXp() != null ? user.getXp() : 0;
            streak = user.getStreakDays() != null ? user.getStreakDays() : 0;
        }

        UserStudyStats stats = UserStudyStats.builder()
                .totalReviewedCards(totalReviewedCards)
                .cardsReviewedToday(cardsReviewedToday)
                .completedSessions(completedSessions)
                .sessionsCompletedToday(sessionsCompletedToday)
                .completedReadings(completedReadings)
                .readingsCompletedToday(readingsCompletedToday)
                .userSetsCount(userSetsCount)
                .userXp(userXp)
                .streak(streak)
                .build();

        // 3. Lấy số liệu KPI thực tế theo Level đã chọn
        int vocabCount = (int) vocabularyRepository.countByJlptLevel(targetLevel);
        if (vocabCount == 0 && targetLevel == Level.N5) {
            vocabCount = (int) vocabularyRepository.count();
        }

        int kanjiCount = (int) kanjiRepository.countByJlptLevel(targetLevel);
        if (kanjiCount == 0 && targetLevel == Level.N5) {
            kanjiCount = (int) kanjiRepository.count();
        }

        int grammarCount = (int) grammarRepository.countByJlptLevel(targetLevel);
        if (grammarCount == 0 && targetLevel == Level.N5) {
            grammarCount = (int) grammarRepository.count();
        }

        int userCount = (int) userRepository.count();

        int flashcardCount = (int) userSetsCount;
        if (flashcardCount == 0) {
            flashcardCount = (int) flashcardSetRepository.count();
        }

        int learnedWords = (int) Math.min(vocabCount, totalReviewedCards);

        // 4. Featured data theo Level
        List<VocabularyResponse> words = vocabularyRepository.findTop5ByJlptLevelOrderByIdAsc(targetLevel)
                .stream()
                .map(this::mapVocabToResponse)
                .collect(Collectors.toList());
        if (words.isEmpty()) {
            words = vocabularyRepository.findAll().stream().limit(5).map(this::mapVocabToResponse).collect(Collectors.toList());
        }

        List<KanjiResponse> kanjis = kanjiRepository.findTop5ByJlptLevelOrderByIdAsc(targetLevel)
                .stream()
                .map(this::mapKanjiToResponse)
                .collect(Collectors.toList());
        if (kanjis.isEmpty()) {
            kanjis = kanjiRepository.findAll().stream().limit(5).map(this::mapKanjiToResponse).collect(Collectors.toList());
        }

        List<GrammarResponse> grammars = grammarRepository.findTop5ByJlptLevelOrderByIdAsc(targetLevel)
                .stream()
                .map(this::mapGrammarToResponse)
                .collect(Collectors.toList());
        if (grammars.isEmpty()) {
            grammars = grammarRepository.findAll().stream().limit(5).map(this::mapGrammarToResponse).collect(Collectors.toList());
        }

        // 5. Sinh lộ trình 4 chặng TÍNH TOÁN THEO TIẾN ĐỘ THẬT
        List<RoadmapStageDto> roadmap = buildRoadmapForLevel(targetLevel, stats);
        int overallProgress = calculateOverallProgress(roadmap);

        // 6. Sinh nhiệm vụ hàng ngày TÍNH TOÁN THEO HOẠT ĐỘNG THẬT TRONG NGÀY
        List<DailyMissionDto> missions = buildDailyMissions(targetLevel, stats);

        // 7. Sinh chu trình học 25 phút
        List<StudyStepDto> studyLoop = buildDailyStudyLoop(targetLevel);

        List<String> availableLevels = Arrays.stream(Level.values())
                .map(Enum::name)
                .collect(Collectors.toList());

        return HomeResponse.builder()
                .targetLevel(targetLevel)
                .availableLevels(availableLevels)
                .streak(streak)
                .xp(userXp)
                .totalVocabulary(vocabCount)
                .totalKanji(kanjiCount)
                .totalGrammar(grammarCount)
                .libraryVocabulary((int) vocabularyRepository.count())
                .libraryKanji((int) kanjiRepository.count())
                .libraryGrammar((int) grammarRepository.count())
                .totalFlashcards(flashcardCount)
                .learnedWords(learnedWords)
                .totalUsers(userCount)
                .overallLevelProgress(overallProgress)
                .roadmap(roadmap)
                .dailyMissions(missions)
                .dailyStudyLoop(studyLoop)
                .featuredWords(words)
                .featuredKanji(kanjis)
                .featuredGrammar(grammars)
                .build();
    }

    @Override
    public HomeResponse updateTargetLevel(Level level, String userEmail) {
        if (level == null) {
            level = Level.N5;
        }

        if (userEmail != null && !userEmail.isBlank()) {
            User user = userRepository.findByEmail(userEmail).orElse(null);
            if (user != null) {
                user.setCurrentLevel(level);
                userRepository.save(user);
            }
        }

        return getHomeData(level, userEmail);
    }

    @Override
    public HomeResponse toggleMission(Integer missionId, String userEmail) {
        // Nhiệm vụ bây giờ chỉ được hoàn thành khi HỌC THẬT trong hệ thống,
        // không cho phép tích thủ công để nhận XP giả.
        return getHomeData(null, userEmail);
    }

    // =========================================================================
    // PRIVATE HELPERS: MAPPERS & BUSINESS LOGIC BUILDERS
    // =========================================================================

    private int calculateOverallProgress(List<RoadmapStageDto> stages) {
        if (stages == null || stages.isEmpty()) return 0;
        int total = 0;
        for (RoadmapStageDto stage : stages) {
            total += (stage.getProgress() != null ? stage.getProgress() : 0);
        }
        return Math.round((float) total / stages.size());
    }

    /**
     * Xây dựng Lộ trình 4 giai đoạn dựa trên DỮ LIỆU HỌC TẬP THẬT của User trong DB
     */
    private List<RoadmapStageDto> buildRoadmapForLevel(Level level, UserStudyStats stats) {
        List<RoadmapStageDto> list = new ArrayList<>();

        long cards = stats.getTotalReviewedCards();
        long sessions = stats.getCompletedSessions();
        long readings = stats.getCompletedReadings();
        int xp = stats.getUserXp();

        if (level == Level.N5) {
            // Chặng 1: Bảng chữ cái & Ngữ âm chuẩn (50 Kanji vỡ lòng)
            List<RoadmapMilestoneDto> m1 = List.of(
                    RoadmapMilestoneDto.builder()
                            .label("Làm quen bảng chữ cái Hiragana & Biến âm")
                            .done(cards >= 5 || stats.getUserSetsCount() >= 1)
                            .progressDetail(cards >= 5 ? "Đã đạt (" + cards + " thẻ)" : "Cần ôn tập ít nhất 5 thẻ (" + cards + "/5 thẻ)")
                            .build(),
                    RoadmapMilestoneDto.builder()
                            .label("Bảng chữ Katakana, Trường âm & Âm ngắt")
                            .done(cards >= 15 || sessions >= 1)
                            .progressDetail(cards >= 15 ? "Đã đạt (" + cards + " thẻ)" : "Tiến độ: " + Math.min(cards, 15) + "/15 thẻ ôn")
                            .build(),
                    RoadmapMilestoneDto.builder()
                            .label("50 chữ Hán Kanji vỡ lòng (Số đếm, Ngày tháng, Phương hướng)")
                            .done(cards >= 30 || xp >= 100)
                            .progressDetail(cards >= 30 ? "Đã đạt" : "Tiến độ: " + Math.min(cards, 30) + "/30 thẻ ôn")
                            .build(),
                    RoadmapMilestoneDto.builder()
                            .label("Hoàn thành bài luyện tập Flashcard đầu tiên")
                            .done(sessions >= 1)
                            .progressDetail(sessions >= 1 ? "Đã hoàn thành (" + sessions + " phiên)" : "Cần hoàn thành 1 phiên lật thẻ (0/1)")
                            .build()
            );
            int p1 = computeProgress(m1);
            list.add(createStageDto(1, "Chặng 1: Bảng chữ cái & Ngữ âm chuẩn", "Tuần 1 - Tuần 2", p1,
                    "Làm chủ Hiragana, Katakana, biến âm, âm ghép và 50 chữ Hán tượng hình vỡ lòng.",
                    "Khoa học: Dual Coding Theory (Kép hoá thị giác - âm thanh) giúp não bộ ghi nhận chữ tượng hình nhanh gấp 2 lần.",
                    m1));

            // Chặng 2: Minna no Nihongo 1 - 12 (Sơ cấp 1)
            List<RoadmapMilestoneDto> m2 = List.of(
                    RoadmapMilestoneDto.builder()
                            .label("Bài 1 - 4: Chào hỏi, Danh từ & Động từ ます")
                            .done(cards >= 45 && sessions >= 1)
                            .progressDetail(cards >= 45 ? "Đã đạt" : "Cần ôn tập 45 thẻ (" + Math.min(cards, 45) + "/45 thẻ)")
                            .build(),
                    RoadmapMilestoneDto.builder()
                            .label("Bài 5 - 8: Di chuyển, Hành động, Tính từ い & な")
                            .done(cards >= 90 && sessions >= 2)
                            .progressDetail(cards >= 90 ? "Đã đạt" : "Tiến độ: " + Math.min(cards, 90) + "/90 thẻ ôn")
                            .build(),
                    RoadmapMilestoneDto.builder()
                            .label("Bài 9 - 10: Sự tồn tại あります/います & Sở thích")
                            .done(cards >= 130 && xp >= 250)
                            .progressDetail(cards >= 130 ? "Đã đạt" : "Tiến độ: " + Math.min(cards, 130) + "/130 thẻ ôn")
                            .build(),
                    RoadmapMilestoneDto.builder()
                            .label("Bài 11 - 12: Đếm số lượng, So sánh & Thể て (Hoàn thành 1 bài đọc)")
                            .done(readings >= 1 && cards >= 160)
                            .progressDetail(readings >= 1 ? "Đã hoàn thành 1 bài đọc" : "Cần hoàn thành 1 bài đọc hiểu Dokkai (" + readings + "/1)")
                            .build()
            );
            int p2 = computeProgress(m2);
            list.add(createStageDto(2, "Chặng 2: Minna no Nihongo 1 - 12 (Sơ cấp 1)", "Tuần 3 - Tuần 8", p2,
                    "Nạp 350+ từ vựng cốt lõi, nắm vững trợ từ は、が、を、に、で, câu danh từ, câu tính từ và thể Te.",
                    "Khoa học: Comprehensible Input (Krashen i+1) - Học từ vựng và ngữ pháp đặt trọn vẹn trong câu ví dụ sinh hoạt.",
                    m2));

            // Chặng 3: Minna no Nihongo 13 - 25 (Sơ cấp 2 & Các thể biến đổi)
            List<RoadmapMilestoneDto> m3 = List.of(
                    RoadmapMilestoneDto.builder()
                            .label("Bài 13 - 16: Thể mong muốn 〜たい & Cho phép/Cấm đoán")
                            .done(cards >= 220 && readings >= 1)
                            .progressDetail(cards >= 220 ? "Đã đạt" : "Tiến độ: " + Math.min(cards, 220) + "/220 thẻ")
                            .build(),
                    RoadmapMilestoneDto.builder()
                            .label("Bài 17 - 20: Thể ない (Nai) & Thể từ điển 辞書形 (Jisho)")
                            .done(cards >= 300 && sessions >= 4)
                            .progressDetail(cards >= 300 ? "Đã đạt" : "Tiến độ: " + Math.min(cards, 300) + "/300 thẻ")
                            .build(),
                    RoadmapMilestoneDto.builder()
                            .label("Bài 21 - 23: Ý kiến 〜と思います & Bổ nghĩa mệnh đề")
                            .done(cards >= 400 && xp >= 500)
                            .progressDetail(cards >= 400 ? "Đã đạt" : "Tiến độ: " + Math.min(cards, 400) + "/400 thẻ")
                            .build(),
                    RoadmapMilestoneDto.builder()
                            .label("Bài 24 - 25: Cho - Nhận & Câu điều kiện 〜たら (2 bài đọc Dokkai)")
                            .done(cards >= 500 && readings >= 2)
                            .progressDetail(readings >= 2 ? "Đã đạt (" + readings + " bài)" : "Cần làm 2 bài đọc hiểu Dokkai (" + readings + "/2)")
                            .build()
            );
            int p3 = computeProgress(m3);
            list.add(createStageDto(3, "Chặng 3: Minna no Nihongo 13 - 25 (Sơ cấp 2)", "Tuần 9 - Tuần 14", p3,
                    "Chinh phục toàn bộ các thể biến đổi động từ then chốt (Thể Nai, Jisho, Ta, Tari) và 100 chữ Kanji N5.",
                    "Khoa học: Chunking & Systematic Conjugation - Bẻ khóa quy tắc chia thể động từ 3 nhóm không học vẹt.",
                    m3));

            // Chặng 4: Luyện đề Mock Test & Tổng ôn JLPT N5
            List<RoadmapMilestoneDto> m4 = List.of(
                    RoadmapMilestoneDto.builder()
                            .label("Quét sạch lỗ hổng từ vựng & Kanji qua 600 thẻ ôn tập")
                            .done(cards >= 600)
                            .progressDetail(cards >= 600 ? "Đã đạt" : "Tiến độ: " + Math.min(cards, 600) + "/600 thẻ")
                            .build(),
                    RoadmapMilestoneDto.builder()
                            .label("Luyện đọc hiểu Dokkai thành thạo (Tối thiểu 3 bài đọc đạt điểm)")
                            .done(readings >= 3)
                            .progressDetail(readings >= 3 ? "Đã đạt (" + readings + " bài)" : "Tiến độ: " + readings + "/3 bài đọc")
                            .build(),
                    RoadmapMilestoneDto.builder()
                            .label("Luyện đề thi thử (Tối thiểu 6 phiên học kiểm tra)")
                            .done(sessions >= 6 && xp >= 600)
                            .progressDetail(sessions >= 6 ? "Đã đạt (" + sessions + " phiên)" : "Tiến độ: " + sessions + "/6 phiên học")
                            .build(),
                    RoadmapMilestoneDto.builder()
                            .label("Sẵn sàng kỳ thi JLPT N5 chính thức")
                            .done(cards >= 600 && readings >= 3 && sessions >= 6)
                            .progressDetail((cards >= 600 && readings >= 3 && sessions >= 6) ? "Sẵn sàng thi!" : "Cần hoàn thành 3 mục tiêu trên")
                            .build()
            );
            int p4 = computeProgress(m4);
            list.add(createStageDto(4, "Chặng 4: Luyện đề Mock Test & Tổng ôn JLPT N5", "Tuần 15 - Tuần 16", p4,
                    "Luyện giải đề thi thật N5 bấm giờ 105 phút, tăng tốc độ đọc hiểu Dokkai, kỹ năng nghe bắt từ khóa.",
                    "Khoa học: Active Retrieval & Testing Effect (Karpicke & Roediger) - Làm bài kiểm tra giúp cố định kiến thức dài hạn.",
                    m4));

        } else {
            // Cho các cấp độ khác (N4, N3, N2, N1) theo tiến độ thật
            List<RoadmapMilestoneDto> m1 = List.of(
                    RoadmapMilestoneDto.builder().label("Nạp 50 từ vựng trọng tâm giai đoạn đầu " + level.name())
                            .done(cards >= 50)
                            .progressDetail(cards >= 50 ? "Đã đạt" : "Tiến độ: " + Math.min(cards, 50) + "/50 thẻ").build(),
                    RoadmapMilestoneDto.builder().label("Nắm vững các cấu trúc ngữ pháp then chốt")
                            .done(sessions >= 2)
                            .progressDetail(sessions >= 2 ? "Đã đạt" : "Tiến độ: " + sessions + "/2 phiên học").build(),
                    RoadmapMilestoneDto.builder().label("Hoàn thành bài đọc hiểu ngữ cảnh " + level.name())
                            .done(readings >= 1)
                            .progressDetail(readings >= 1 ? "Đã đạt" : "Tiến độ: " + readings + "/1 bài").build()
            );
            int p1 = computeProgress(m1);
            list.add(createStageDto(1, "Chặng 1: Nền tảng cấu trúc " + level.name(), "Tuần 1 - Tuần 4", p1,
                    "Nạp từ vựng, Kanji và các cấu trúc ngữ pháp trọng điểm giai đoạn 1 của cấp độ " + level.name() + ".",
                    "Khoa học: Incremental Difficulty Scaffolding - Nâng dần độ khó có cấu trúc.",
                    m1));

            List<RoadmapMilestoneDto> m2 = List.of(
                    RoadmapMilestoneDto.builder().label("Ôn tập 150 thẻ")
                            .done(cards >= 150)
                            .progressDetail(cards >= 150 ? "Đã đạt" : "Tiến độ: " + Math.min(cards, 150) + "/150 thẻ").build(),
                    RoadmapMilestoneDto.builder().label("Luyện đọc hiểu 3 bài Dokkai")
                            .done(readings >= 3)
                            .progressDetail(readings >= 3 ? "Đã đạt" : "Tiến độ: " + readings + "/3 bài").build()
            );
            int p2 = computeProgress(m2);
            list.add(createStageDto(2, "Chặng 2: Nâng cao ngữ nghĩa & Ngữ cảnh " + level.name(), "Tuần 5 - Tuần 8", p2,
                    "Phân biệt các mẫu ngữ pháp tương đồng, kính ngữ và từ đồng nghĩa dễ nhầm lẫn.",
                    "Khoa học: Schema Building & Syntax Mapping - Xây dựng mạng lưới liên kết ngữ nghĩa.",
                    m2));

            List<RoadmapMilestoneDto> m3 = List.of(
                    RoadmapMilestoneDto.builder().label("Tích lũy tối thiểu 600 XP học tập")
                            .done(xp >= 600)
                            .progressDetail(xp >= 600 ? "Đã đạt" : "Tiến độ: " + xp + "/600 XP").build(),
                    RoadmapMilestoneDto.builder().label("Hoàn thành 5 bài đọc hiểu Dokkai")
                            .done(readings >= 5)
                            .progressDetail(readings >= 5 ? "Đã đạt" : "Tiến độ: " + readings + "/5 bài").build()
            );
            int p3 = computeProgress(m3);
            list.add(createStageDto(3, "Chặng 3: Luyện đọc hiểu & Nghe hiểu", "Tuần 9 - Tuần 12", p3,
                    "Kỹ thuật skim & scan bài đọc dài, bắt từ khóa câu hỏi trong phần nghe.",
                    "Khoa học: Metacognitive Reading Strategies.",
                    m3));

            List<RoadmapMilestoneDto> m4 = List.of(
                    RoadmapMilestoneDto.builder().label("Hoàn thành tổng ôn các đề thi thử " + level.name())
                            .done(sessions >= 10 && cards >= 300)
                            .progressDetail((sessions >= 10 && cards >= 300) ? "Đã sẵn sàng" : "Tiến độ: " + sessions + "/10 phiên học").build()
            );
            int p4 = computeProgress(m4);
            list.add(createStageDto(4, "Chặng 4: Luyện đề Mock Test " + level.name(), "Tuần 13 - Tuần 14", p4,
                    "Luyện giải đề thi thật có bấm giờ, rà soát lỗ hổng và củng cố tâm lý thi cử.",
                    "Khoa học: Deliberate Practice & Testing Effect.",
                    m4));
        }

        return list;
    }

    private int computeProgress(List<RoadmapMilestoneDto> milestones) {
        if (milestones == null || milestones.isEmpty()) return 0;
        long done = milestones.stream().filter(m -> Boolean.TRUE.equals(m.getDone())).count();
        return (int) Math.round(((double) done / milestones.size()) * 100);
    }

    private RoadmapStageDto createStageDto(int id, String title, String duration, int progress,
                                           String description, String methodology, List<RoadmapMilestoneDto> milestones) {
        String badge = progress == 100 ? "Đã hoàn thành" : progress > 0 ? "Đang học" : "Chưa mở khóa";
        String badgeColor = progress == 100 ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                progress > 0 ? "bg-indigo-50 text-indigo-700 border-indigo-200" :
                        "bg-slate-100 text-slate-700 border-slate-200";

        return RoadmapStageDto.builder()
                .id(id)
                .title(title)
                .duration(duration)
                .progress(progress)
                .badge(badge)
                .badgeColor(badgeColor)
                .description(description)
                .methodology(methodology)
                .milestones(milestones)
                .build();
    }

    /**
     * Sinh danh sách Nhiệm vụ hôm nay TỰ ĐỘNG TÍNH TOÁN theo hoạt động học thật trong ngày
     */
    private List<DailyMissionDto> buildDailyMissions(Level level, UserStudyStats stats) {
        long cardsToday = stats.getCardsReviewedToday();
        long readingsToday = stats.getReadingsCompletedToday();
        long sessionsToday = stats.getSessionsCompletedToday();
        int xp = stats.getUserXp();

        // 1. Ôn tập 10 thẻ Flashcard
        int targetCards = 10;
        boolean doneCards = cardsToday >= targetCards;
        String textCards = Math.min(cardsToday, targetCards) + "/" + targetCards + " thẻ";

        // 2. Hoàn thành 1 bài đọc hiểu Dokkai
        int targetReadings = 1;
        boolean doneReadings = readingsToday >= targetReadings;
        String textReadings = Math.min(readingsToday, targetReadings) + "/" + targetReadings + " bài";

        // 3. Hoàn thành 1 phiên luyện Flashcard / Quiz
        int targetSessions = 1;
        boolean doneSessions = sessionsToday >= targetSessions;
        String textSessions = Math.min(sessionsToday, targetSessions) + "/" + targetSessions + " phiên";

        // 4. Tích lũy điểm XP hôm nay (hoặc đạt ngưỡng tối thiểu 50 XP)
        int targetXp = 50;
        boolean doneXp = xp >= targetXp;
        String textXp = Math.min(xp, targetXp) + "/" + targetXp + " XP";

        return List.of(
                DailyMissionDto.builder()
                        .id(1)
                        .title("Ôn tập 10 thẻ hôm nay")
                        .xp(30)
                        .completed(doneCards)
                        .currentCount((int) cardsToday)
                        .targetCount(targetCards)
                        .progressText(textCards)
                        .link("/flashcards")
                        .icon("🃏")
                        .build(),
                DailyMissionDto.builder()
                        .id(2)
                        .title("Hoàn thành 1 bài đọc hiểu Dokkai (" + level.name() + ")")
                        .xp(25)
                        .completed(doneReadings)
                        .currentCount((int) readingsToday)
                        .targetCount(targetReadings)
                        .progressText(textReadings)
                        .link("/reading")
                        .icon("📰")
                        .build(),
                DailyMissionDto.builder()
                        .id(3)
                        .title("Hoàn thành 1 phiên luyện tập Flashcard / Quiz")
                        .xp(20)
                        .completed(doneSessions)
                        .currentCount((int) sessionsToday)
                        .targetCount(targetSessions)
                        .progressText(textSessions)
                        .link("/flashcards")
                        .icon("⏱️")
                        .build(),
                DailyMissionDto.builder()
                        .id(4)
                        .title("Tích lũy tối thiểu 50 điểm XP học tập")
                        .xp(15)
                        .completed(doneXp)
                        .currentCount(Math.min(xp, targetXp))
                        .targetCount(targetXp)
                        .progressText(textXp)
                        .link("/vocabulary")
                        .icon("🌟")
                        .build()
        );
    }

    private List<StudyStepDto> buildDailyStudyLoop(Level level) {
        return List.of(
                StudyStepDto.builder()
                        .step(1)
                        .duration("5m")
                        .title("1. Ôn tập thẻ đến hạn")
                        .description("Lật thẻ từ vựng và Kanji đã học để chặn đứng đường cong quên 70% sau 24h.")
                        .link("/flashcards")
                        .linkText("Ôn ngay →")
                        .color("rose")
                        .build(),
                StudyStepDto.builder()
                        .step(2)
                        .duration("10m")
                        .title("2. Nạp từ vựng & Kanji mới (" + level.name() + ")")
                        .description("Học từ vựng và Kanji kèm câu ví dụ ngữ cảnh.")
                        .link("/vocabulary")
                        .linkText("Vào học →")
                        .color("indigo")
                        .build(),
                StudyStepDto.builder()
                        .step(3)
                        .duration("5m")
                        .title("3. Đọc hiểu Dokkai & Shadowing câu ngữ pháp")
                        .description("Đọc đoạn văn ngắn hoặc nghe audio và nhại lại để kích hoạt phản xạ thính giác.")
                        .link("/reading")
                        .linkText("Luyện đọc →")
                        .color("emerald")
                        .build(),
                StudyStepDto.builder()
                        .step(4)
                        .duration("5m")
                        .title("4. Làm bài kiểm tra nhanh")
                        .description("Tạo bài kiểm tra trắc nghiệm từ bộ thẻ để cố định kiến thức vào trí nhớ dài hạn.")
                        .link("/flashcards")
                        .linkText("Tạo Quiz →")
                        .color("purple")
                        .build()
        );
    }

    private VocabularyResponse mapVocabToResponse(Vocabulary v) {
        return VocabularyResponse.builder()
                .id(v.getId())
                .word(v.getWord())
                .hiragana(v.getHiragana())
                .romaji(v.getRomaji())
                .meaningVi(v.getMeaningVi())
                .exampleSentence(v.getExampleSentence())
                .exampleTranslation(v.getExampleTranslation())
                .partOfSpeech(v.getPartOfSpeech())
                .topic(v.getTopic())
                .kanji(v.getKanji())
                .lessonNumber(v.getLessonNumber())
                .lessonTitle(v.getLessonTitle())
                .jlptLevel(v.getJlptLevel())
                .build();
    }

    private KanjiResponse mapKanjiToResponse(Kanji k) {
        return KanjiResponse.builder()
                .id(k.getId())
                .kanji(k.getKanji_char())
                .onyomi(k.getOnyomi())
                .kunyomi(k.getKunyomi())
                .hanViet(k.getHanViet())
                .meaningVi(k.getMeaningVi())
                .exampleSentence(k.getExampleSentence())
                .exampleTranslation(k.getExampleTranslation())
                .jlptLevel(k.getJlptLevel())
                .radical(k.getRadical())
                .strokeCount(k.getStrokeCount())
                .lessonNumber(k.getLessonNumber())
                .lessonTitle(k.getLessonTitle())
                .build();
    }

    private GrammarResponse mapGrammarToResponse(Grammar g) {
        return GrammarResponse.builder()
                .id(g.getId())
                .title(g.getTitle())
                .structure(g.getStructure())
                .meaningVi(g.getMeaningVi())
                .jlptLevel(g.getJlptLevel())
                .topic(g.getTopic())
                .lessonNumber(g.getLessonNumber())
                .lessonTitle(g.getLessonTitle())
                .explanation(g.getExplanation())
                .cautionNotes(g.getCautionNotes())
                .examples(g.getExamples())
                .build();
    }
}
