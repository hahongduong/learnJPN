package tranning.learnJPN.srs.algorithm;

import org.junit.jupiter.api.Test;
import tranning.learnJPN.srs.algorithm.Fsrs.CardMemory;
import tranning.learnJPN.srs.algorithm.Fsrs.CardState;
import tranning.learnJPN.srs.algorithm.Fsrs.Rating;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class FsrsTest {

    private final Fsrs fsrs = new Fsrs();
    private final LocalDateTime t0 = LocalDateTime.of(2026, 1, 1, 9, 0);

    @Test
    void retrievabilityIs90PercentAfterStabilityDays() {
        assertEquals(0.9, fsrs.forgettingCurve(10, 10), 1e-9);
        assertEquals(1.0, fsrs.forgettingCurve(0, 10), 1e-9);
    }

    @Test
    void intervalEqualsStabilityAtDefaultRetention() {
        assertEquals(10, fsrs.nextIntervalDays(10));
        assertEquals(1, fsrs.nextIntervalDays(0.2)); // tối thiểu 1 ngày
        assertEquals(36500, fsrs.nextIntervalDays(1e9)); // trần
    }

    @Test
    void lowerRetentionGivesLongerIntervals() {
        Fsrs relaxed = new Fsrs(Fsrs.DEFAULT_WEIGHTS, 0.8, 36500);
        assertTrue(relaxed.nextIntervalDays(10) > fsrs.nextIntervalDays(10));
    }

    @Test
    void newCardButtons() {
        Map<Rating, CardMemory> p = fsrs.previewAll(CardMemory.newCard(t0), t0);

        assertEquals(CardState.LEARNING, p.get(Rating.AGAIN).state());
        assertEquals(t0.plusMinutes(1), p.get(Rating.AGAIN).due());
        assertEquals(t0.plus(Duration.ofSeconds(330)), p.get(Rating.HARD).due()); // (1p + 10p) / 2
        assertEquals(t0.plusMinutes(10), p.get(Rating.GOOD).due());

        CardMemory easy = p.get(Rating.EASY);
        assertEquals(CardState.REVIEW, easy.state());
        assertEquals(16, easy.scheduledDays()); // S0(EASY) = 15.69 ngày
    }

    @Test
    void goodThroughLearningStepsGraduatesToReview() {
        CardMemory c = fsrs.review(CardMemory.newCard(t0), Rating.GOOD, t0);      // bước 1 (10 phút)
        assertEquals(CardState.LEARNING, c.state());
        assertEquals(1, c.step());

        LocalDateTime t1 = c.due();
        c = fsrs.review(c, Rating.GOOD, t1);                                       // tốt nghiệp
        assertEquals(CardState.REVIEW, c.state());
        assertTrue(c.scheduledDays() >= 1);
        assertEquals(t1.plusDays(c.scheduledDays()), c.due());
    }

    @Test
    void againDuringLearningGoesBackToFirstStep() {
        CardMemory c = fsrs.review(CardMemory.newCard(t0), Rating.GOOD, t0);
        c = fsrs.review(c, Rating.AGAIN, c.due());
        assertEquals(CardState.LEARNING, c.state());
        assertEquals(0, c.step());
    }

    @Test
    void reviewButtonsAreOrderedAndAgainIsALapse() {
        CardMemory c = graduatedCard();
        LocalDateTime due = c.due();
        Map<Rating, CardMemory> p = fsrs.previewAll(c, due);

        assertTrue(p.get(Rating.HARD).scheduledDays() < p.get(Rating.GOOD).scheduledDays());
        assertTrue(p.get(Rating.GOOD).scheduledDays() < p.get(Rating.EASY).scheduledDays());

        CardMemory again = p.get(Rating.AGAIN);
        assertEquals(CardState.RELEARNING, again.state());
        assertEquals(c.lapses() + 1, again.lapses());
        assertTrue(again.stability() < c.stability());
        assertEquals(due.plusMinutes(10), again.due());
    }

    @Test
    void successfulReviewIncreasesStability() {
        CardMemory c = graduatedCard();
        CardMemory next = fsrs.review(c, Rating.GOOD, c.due());
        assertTrue(next.stability() > c.stability());
        assertTrue(next.scheduledDays() > c.scheduledDays());
    }

    @Test
    void difficultyMovesWithRatingAndStaysInRange() {
        double d = 5;
        assertTrue(fsrs.nextDifficulty(d, Rating.AGAIN) > d);
        assertTrue(fsrs.nextDifficulty(d, Rating.EASY) < d);
        assertTrue(fsrs.nextDifficulty(10, Rating.AGAIN) <= 10);
        assertTrue(fsrs.nextDifficulty(1, Rating.EASY) >= 1);
    }

    @Test
    void alwaysGoodGivesGrowingIntervals() {
        CardMemory c = graduatedCard();
        int prev = c.scheduledDays();
        for (int i = 0; i < 8; i++) {
            c = fsrs.review(c, Rating.GOOD, c.due());
            assertTrue(c.scheduledDays() > prev, "lần " + i + ": " + c.scheduledDays() + " <= " + prev);
            prev = c.scheduledDays();
        }
        assertTrue(prev > 180, "sau ~10 lần GOOD khoảng ôn phải > nửa năm, thực tế: " + prev);
    }

    @Test
    void parseRating() {
        assertEquals(Rating.GOOD, Rating.parse(" good "));
        assertNull(Rating.parse("PERFECT"));
        assertNull(Rating.parse(null));
    }

    /** Thẻ mới -> GOOD -> GOOD: đã vào lịch ôn theo ngày. */
    private CardMemory graduatedCard() {
        CardMemory c = fsrs.review(CardMemory.newCard(t0), Rating.GOOD, t0);
        return fsrs.review(c, Rating.GOOD, c.due());
    }
}
