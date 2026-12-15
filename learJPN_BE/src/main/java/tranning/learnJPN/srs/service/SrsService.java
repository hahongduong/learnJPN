package tranning.learnJPN.srs.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tranning.learnJPN.auth.entity.User;
import tranning.learnJPN.auth.repository.UserRepository;
import tranning.learnJPN.flashcards.entity.Flashcard;
import tranning.learnJPN.flashcards.entity.FlashcardSet;
import tranning.learnJPN.flashcards.entity.FlashcardStudyRecord;
import tranning.learnJPN.flashcards.repository.FlashcardRepository;
import tranning.learnJPN.flashcards.repository.FlashcardStudyRecordRepository;
import tranning.learnJPN.flashcards.repository.SavedFlashcardSetRepository;
import tranning.learnJPN.common.exception.BadRequestException;
import tranning.learnJPN.srs.algorithm.Fsrs;
import tranning.learnJPN.srs.algorithm.Fsrs.CardMemory;
import tranning.learnJPN.srs.algorithm.Fsrs.Rating;
import tranning.learnJPN.srs.dto.*;
import tranning.learnJPN.srs.entity.CardSrsState;
import tranning.learnJPN.srs.repository.CardSrsStateRepository;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class SrsService {

    /** Thẻ đang học theo phút được phép ôn sớm tối đa 20 phút (giống Anki), tránh phải ngồi chờ. */
    private static final Duration LEARN_AHEAD = Duration.ofMinutes(20);

    private final CardSrsStateRepository srsRepository;
    private final FlashcardRepository flashcardRepository;
    private final FlashcardStudyRecordRepository studyRecordRepository;
    private final SavedFlashcardSetRepository savedSetRepository;
    private final UserRepository userRepository;

    @Value("${srs.desired-retention:0.9}")
    private double desiredRetention;

    @Value("${srs.new-cards-per-day:10}")
    private int newCardsPerDay;

    private Fsrs fsrs() {
        return new Fsrs(Fsrs.DEFAULT_WEIGHTS, desiredRetention, 36500);
    }

    // =====================================================================
    // Ghi nhận một lượt ôn
    // =====================================================================

    /**
     * Cập nhật lịch ôn của thẻ theo đánh giá của người học.
     * Được gọi cả từ trang "Ôn tập hôm nay" lẫn từ phiên học bộ thẻ thông thường.
     */
    @Transactional
    public CardSrsState applyReview(User user, Flashcard card, Rating rating, LocalDateTime now) {
        CardSrsState st = srsRepository.findByUserIdAndCardId(user.getId(), card.getId())
                .orElseGet(() -> {
                    CardSrsState s = CardSrsState.builder().user(user).card(card).createdAt(now).build();
                    s.apply(CardMemory.newCard(now));
                    return s;
                });
        st.apply(fsrs().review(st.toMemory(), rating, now));
        return srsRepository.save(st);
    }

    @Transactional
    public SrsReviewResponse review(String principal, SrsReviewRequest request) {
        User user = getUser(principal);
        Rating rating = Rating.parse(request.getRating());
        if (rating == null) {
            throw new BadRequestException("rating phải là AGAIN, HARD, GOOD hoặc EASY");
        }
        Flashcard card = flashcardRepository.findById(request.getCardId())
                .orElseThrow(() -> new BadRequestException("Thẻ không tồn tại"));
        checkCanStudy(user, card.getFlashcardSet());

        LocalDateTime now = LocalDateTime.now();
        CardSrsState st = applyReview(user, card, rating, now);

        // Ghi lịch sử ôn để Dashboard / nhiệm vụ ngày tính cả lượt ôn SRS
        studyRecordRepository.save(FlashcardStudyRecord.builder()
                .user(user)
                .card(card)
                .rating(rating.name())
                .isCorrect(rating != Rating.AGAIN)
                .reviewedAt(now)
                .build());

        return SrsReviewResponse.builder()
                .cardId(card.getId())
                .state(st.getState().name())
                .due(st.getDue())
                .scheduledDays(st.getScheduledDays())
                .intervalText(formatInterval(now, st.getDue()))
                .build();
    }

    // =====================================================================
    // Hàng đợi ôn tập
    // =====================================================================

    @Transactional(readOnly = true)
    public SrsQueueResponse getQueue(String principal, int limit) {
        User user = getUser(principal);
        LocalDateTime now = LocalDateTime.now();
        int max = Math.max(1, Math.min(limit, 200));

        List<SrsQueueItem> items = new ArrayList<>();
        for (CardSrsState st : srsRepository.findDue(user.getId(), now.plus(LEARN_AHEAD), endOfToday(now),
                PageRequest.of(0, max))) {
            items.add(toItem(st.getCard(), st.toMemory(), false, now));
        }

        int newQuota = (int) Math.min(remainingNewToday(user, now), max - items.size());
        if (newQuota > 0) {
            for (Flashcard c : flashcardRepository.findNewSrsCards(user.getId(), PageRequest.of(0, newQuota))) {
                items.add(toItem(c, CardMemory.newCard(now), true, now));
            }
        }

        return SrsQueueResponse.builder()
                .items(items)
                .summary(buildSummary(user, now))
                .build();
    }

    @Transactional(readOnly = true)
    public SrsSummaryResponse getSummary(String principal) {
        return buildSummary(getUser(principal), LocalDateTime.now());
    }

    private SrsSummaryResponse buildSummary(User user, LocalDateTime now) {
        LocalDateTime startOfDay = now.toLocalDate().atStartOfDay();
        long newAvailable = flashcardRepository.countNewSrsCards(user.getId());
        return SrsSummaryResponse.builder()
                .dueCount(srsRepository.countDue(user.getId(), now.plus(LEARN_AHEAD), endOfToday(now)))
                .newCount(Math.min(newAvailable, remainingNewToday(user, now)))
                .newAvailable(newAvailable)
                .reviewedToday(srsRepository.countByUserIdAndLastReviewGreaterThanEqual(user.getId(), startOfDay))
                .totalTracked(srsRepository.countByUserId(user.getId()))
                .nextDueAt(srsRepository.findNextDue(user.getId()).orElse(null))
                .build();
    }

    private long remainingNewToday(User user, LocalDateTime now) {
        long introducedToday = srsRepository.countByUserIdAndCreatedAtGreaterThanEqual(
                user.getId(), now.toLocalDate().atStartOfDay());
        return Math.max(0, newCardsPerDay - introducedToday);
    }

    private SrsQueueItem toItem(Flashcard c, CardMemory memory, boolean isNew, LocalDateTime now) {
        Map<String, String> intervals = new LinkedHashMap<>();
        fsrs().previewAll(memory, now).forEach((rating, next) ->
                intervals.put(rating.name(), formatInterval(now, next.due())));

        FlashcardSet set = c.getFlashcardSet();
        return SrsQueueItem.builder()
                .cardId(c.getId())
                .setId(set != null ? set.getId() : null)
                .setTitle(set != null ? set.getTitle() : "")
                .frontText(c.getFrontText())
                .backText(c.getBackText())
                .exampleText(c.getExampleText())
                .cardType(c.getCardType())
                .state(memory.state().name())
                .newCard(isNew)
                .intervals(intervals)
                .build();
    }

    // =====================================================================
    // Tiện ích
    // =====================================================================

    /** Người học được ôn thẻ của bộ thẻ: của mình, công khai, hoặc đã lưu. */
    public void checkCanStudy(User user, FlashcardSet set) {
        if (set == null) {
            throw new AccessDeniedException("Thẻ không thuộc bộ thẻ nào");
        }
        boolean owner = set.getUser() != null && Objects.equals(set.getUser().getId(), user.getId());
        boolean saved = savedSetRepository.existsByUserAndFlashcardSet(user, set);
        if (!owner && !saved && !Boolean.TRUE.equals(set.getIsPublic())) {
            throw new AccessDeniedException("Bạn không có quyền ôn thẻ này");
        }
    }

    private User getUser(String principal) {
        return userRepository.findByEmail(principal)
                .or(() -> userRepository.findByUsername(principal))
                .orElseThrow(() -> new AccessDeniedException("Người dùng không tồn tại"));
    }

    private static LocalDateTime endOfToday(LocalDateTime now) {
        return now.toLocalDate().plusDays(1).atStartOfDay();
    }

    /** "1 phút", "6 phút", "3 ngày", "2.5 tháng", "1.2 năm" — nhãn hiển thị trên nút. */
    public static String formatInterval(LocalDateTime from, LocalDateTime to) {
        long minutes = Math.max(1, Duration.between(from, to).toMinutes());
        if (minutes < 60) {
            return minutes + " phút";
        }
        if (minutes < 24 * 60) {
            return Math.round(minutes / 60.0) + " giờ";
        }
        long days = Math.round(minutes / 1440.0);
        if (days < 30) {
            return days + " ngày";
        }
        if (days < 365) {
            return trim(days / 30.0) + " tháng";
        }
        return trim(days / 365.0) + " năm";
    }

    private static String trim(double v) {
        double r = Math.round(v * 10) / 10.0;
        return r == Math.floor(r) ? String.valueOf((long) r) : String.valueOf(r);
    }
}
