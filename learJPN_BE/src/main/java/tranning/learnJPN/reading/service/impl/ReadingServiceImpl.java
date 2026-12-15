package tranning.learnJPN.reading.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tranning.learnJPN.auth.entity.Level;
import tranning.learnJPN.auth.entity.User;
import tranning.learnJPN.auth.repository.UserRepository;
import tranning.learnJPN.reading.dto.*;
import tranning.learnJPN.reading.entity.ReadingPassage;
import tranning.learnJPN.reading.entity.ReadingProgress;
import tranning.learnJPN.reading.entity.ReadingQuestion;
import tranning.learnJPN.reading.repository.ReadingPassageRepository;
import tranning.learnJPN.reading.repository.ReadingProgressRepository;
import tranning.learnJPN.reading.repository.ReadingQuestionRepository;
import tranning.learnJPN.reading.service.ReadingService;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReadingServiceImpl implements ReadingService {

    private final ReadingPassageRepository readingPassageRepository;
    private final ReadingQuestionRepository readingQuestionRepository;
    private final ReadingProgressRepository readingProgressRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ReadingSummaryResponse> searchPassages(Level level, String topic, String keyword, String userEmail) {
        List<ReadingPassage> passages = readingPassageRepository.searchPassages(level, topic, keyword);

        User user = null;
        if (userEmail != null && !userEmail.isBlank()) {
            user = userRepository.findByEmail(userEmail).orElse(null);
        }

        final User finalUser = user;
        return passages.stream().map(p -> {
            boolean isCompleted = false;
            Integer bestScore = null;

            if (finalUser != null) {
                Optional<ReadingProgress> progressOpt = readingProgressRepository.findByUserIdAndReadingPassageId(finalUser.getId(), p.getId());
                if (progressOpt.isPresent()) {
                    ReadingProgress prog = progressOpt.get();
                    isCompleted = Boolean.TRUE.equals(prog.getIsCompleted());
                    bestScore = prog.getScore();
                }
            }

            int questionCount = p.getQuestions() != null ? p.getQuestions().size() : 0;

            return ReadingSummaryResponse.builder()
                    .id(p.getId())
                    .titleJa(p.getTitleJa())
                    .titleVi(p.getTitleVi())
                    .jlptLevel(p.getJlptLevel())
                    .topic(p.getTopic())
                    .estimatedMinutes(p.getEstimatedMinutes())
                    .questionCount(questionCount)
                    .viewsCount(p.getViewsCount())
                    .isCompleted(isCompleted)
                    .bestScore(bestScore)
                    .build();
        }).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ReadingDetailResponse getPassageDetail(Long id, String userEmail) {
        ReadingPassage passage = readingPassageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài đọc ID: " + id));

        // Tăng lượt xem
        passage.setViewsCount(passage.getViewsCount() != null ? passage.getViewsCount() + 1 : 1);
        readingPassageRepository.save(passage);

        User user = null;
        if (userEmail != null && !userEmail.isBlank()) {
            user = userRepository.findByEmail(userEmail).orElse(null);
        }

        boolean isCompleted = false;
        Integer bestScore = null;
        if (user != null) {
            Optional<ReadingProgress> progressOpt = readingProgressRepository.findByUserIdAndReadingPassageId(user.getId(), passage.getId());
            if (progressOpt.isPresent()) {
                isCompleted = Boolean.TRUE.equals(progressOpt.get().getIsCompleted());
                bestScore = progressOpt.get().getScore();
            }
        }

        List<ReadingQuestionDto> questionDtos = passage.getQuestions() != null
                ? passage.getQuestions().stream().map(q -> ReadingQuestionDto.builder()
                        .id(q.getId())
                        .questionNumber(q.getQuestionNumber())
                        .questionText(q.getQuestionText())
                        .optionA(q.getOptionA())
                        .optionB(q.getOptionB())
                        .optionC(q.getOptionC())
                        .optionD(q.getOptionD())
                        .build()).collect(Collectors.toList())
                : new ArrayList<>();

        return ReadingDetailResponse.builder()
                .id(passage.getId())
                .titleJa(passage.getTitleJa())
                .titleVi(passage.getTitleVi())
                .contentJa(passage.getContentJa())
                .contentFurigana(passage.getContentFurigana())
                .translationVi(passage.getTranslationVi())
                .jlptLevel(passage.getJlptLevel())
                .topic(passage.getTopic())
                .estimatedMinutes(passage.getEstimatedMinutes())
                .viewsCount(passage.getViewsCount())
                .isCompleted(isCompleted)
                .bestScore(bestScore)
                .questions(questionDtos)
                .build();
    }

    @Override
    @Transactional
    public ReadingQuizResultResponse submitQuiz(Long id, SubmitReadingQuizRequest request, String userEmail) {
        ReadingPassage passage = readingPassageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài đọc ID: " + id));

        List<ReadingQuestion> questions = readingQuestionRepository.findByReadingPassageIdOrderByQuestionNumberAsc(id);
        Map<Long, String> userAnswers = request != null && request.getAnswers() != null ? request.getAnswers() : Map.of();

        int score = 0;
        int totalQuestions = questions.size();
        List<QuestionResultDto> details = new ArrayList<>();

        for (ReadingQuestion q : questions) {
            String userOption = userAnswers.get(q.getId());
            boolean isCorrect = userOption != null && userOption.equalsIgnoreCase(q.getCorrectOption());
            if (isCorrect) {
                score++;
            }

            details.add(QuestionResultDto.builder()
                    .questionId(q.getId())
                    .questionNumber(q.getQuestionNumber())
                    .questionText(q.getQuestionText())
                    .userOption(userOption)
                    .correctOption(q.getCorrectOption())
                    .isCorrect(isCorrect)
                    .explanation(q.getExplanation())
                    .evidenceSentence(q.getEvidenceSentence())
                    .build());
        }

        boolean isPassed = totalQuestions > 0 && ((double) score / totalQuestions >= 0.5);
        int xpEarned = score * 15;

        // Lưu tiến độ người dùng
        if (userEmail != null && !userEmail.isBlank()) {
            User user = userRepository.findByEmail(userEmail).orElse(null);
            if (user != null) {
                ReadingProgress progress = readingProgressRepository
                        .findByUserIdAndReadingPassageId(user.getId(), passage.getId())
                        .orElse(ReadingProgress.builder()
                                .user(user)
                                .readingPassage(passage)
                                .build());

                int currentBest = progress.getScore() != null ? progress.getScore() : 0;
                progress.setScore(Math.max(currentBest, score));
                progress.setTotalQuestions(totalQuestions);
                progress.setIsCompleted(isPassed || Boolean.TRUE.equals(progress.getIsCompleted()));
                progress.setLastSubmittedAt(LocalDateTime.now());
                readingProgressRepository.save(progress);

                // Thưởng XP
                int currentXp = user.getXp() != null ? user.getXp() : 0;
                user.setXp(currentXp + xpEarned);
                userRepository.save(user);
            }
        }

        return ReadingQuizResultResponse.builder()
                .passageId(id)
                .score(score)
                .totalQuestions(totalQuestions)
                .xpEarned(xpEarned)
                .isPassed(isPassed)
                .details(details)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> getAllTopics() {
        return readingPassageRepository.findDistinctTopics();
    }
}

