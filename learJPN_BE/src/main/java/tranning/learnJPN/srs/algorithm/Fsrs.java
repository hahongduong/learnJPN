package tranning.learnJPN.srs.algorithm;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * Thuật toán lặp lại ngắt quãng FSRS-5 (Free Spaced Repetition Scheduler),
 * cùng thuật toán Anki đang dùng. Class thuần Java, không phụ thuộc Spring/DB.
 *
 * Mô hình bộ nhớ mỗi thẻ có 2 biến:
 *  - Stability S (ngày): sau S ngày, xác suất còn nhớ giảm còn 90%.
 *  - Difficulty D (1..10): thẻ càng khó, S tăng càng chậm.
 * Khoảng ôn tiếp theo được chọn sao cho xác suất nhớ lúc ôn = desiredRetention (mặc định 90%).
 *
 * Thẻ mới / vừa quên đi qua các "bước học" ngắn (phút) trước khi sang lịch theo ngày.
 */
public class Fsrs {

    /** Tham số mặc định của FSRS-5 (huấn luyện trên dữ liệu ôn tập của hàng trăm triệu lượt Anki). */
    public static final double[] DEFAULT_WEIGHTS = {
            0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046,
            1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315,
            2.9898, 0.51655, 0.6621
    };

    private static final double DECAY = -0.5;
    private static final double FACTOR = 19.0 / 81.0; // để R(S, S) = 0.9

    private static final List<Duration> LEARNING_STEPS = List.of(Duration.ofMinutes(1), Duration.ofMinutes(10));
    private static final List<Duration> RELEARNING_STEPS = List.of(Duration.ofMinutes(10));

    private final double[] w;
    private final double desiredRetention;
    private final int maximumIntervalDays;

    public Fsrs() {
        this(DEFAULT_WEIGHTS, 0.9, 36500);
    }

    public Fsrs(double[] weights, double desiredRetention, int maximumIntervalDays) {
        if (weights.length != 19) {
            throw new IllegalArgumentException("FSRS-5 cần đúng 19 tham số");
        }
        if (desiredRetention <= 0 || desiredRetention >= 1) {
            throw new IllegalArgumentException("desiredRetention phải trong (0, 1)");
        }
        this.w = weights.clone();
        this.desiredRetention = desiredRetention;
        this.maximumIntervalDays = maximumIntervalDays;
    }

    // =====================================================================
    // API chính
    // =====================================================================

    /** Tính trạng thái mới của thẻ sau khi người học chấm {@code rating} tại thời điểm {@code now}. */
    public CardMemory review(CardMemory card, Rating rating, LocalDateTime now) {
        return previewAll(card, now).get(rating);
    }

    /** Kết quả của cả 4 nút bấm (để hiển thị "1 phút / 10 phút / 3 ngày / 8 ngày" trên nút). */
    public Map<Rating, CardMemory> previewAll(CardMemory card, LocalDateTime now) {
        Map<Rating, CardMemory> result = new EnumMap<>(Rating.class);
        switch (card.state()) {
            case NEW -> {
                for (Rating r : Rating.values()) {
                    result.put(r, fromNew(r, now));
                }
            }
            case LEARNING, RELEARNING -> {
                for (Rating r : Rating.values()) {
                    result.put(r, fromLearning(card, r, now));
                }
            }
            case REVIEW -> result.putAll(fromReview(card, now));
        }
        return result;
    }

    /** Xác suất còn nhớ thẻ tại thời điểm {@code now} (0..1). */
    public double retrievability(CardMemory card, LocalDateTime now) {
        if (card.state() == CardState.NEW || card.lastReview() == null) {
            return 0;
        }
        return forgettingCurve(elapsedDays(card.lastReview(), now), card.stability());
    }

    // =====================================================================
    // Chuyển trạng thái
    // =====================================================================

    private CardMemory fromNew(Rating r, LocalDateTime now) {
        double s = initStability(r);
        double d = initDifficulty(r);
        if (r == Rating.EASY) {
            return graduate(s, d, 1, 0, now);
        }
        // AGAIN -> bước 0, HARD -> ở lại bước 0 (lâu hơn chút), GOOD -> sang bước 1
        int step = r == Rating.GOOD ? 1 : 0;
        Duration delay = r == Rating.HARD ? hardDelay(LEARNING_STEPS, 0) : LEARNING_STEPS.get(step);
        return new CardMemory(CardState.LEARNING, s, d, step, now.plus(delay), now, 1, 0, 0);
    }

    private CardMemory fromLearning(CardMemory c, Rating r, LocalDateTime now) {
        List<Duration> steps = c.state() == CardState.RELEARNING ? RELEARNING_STEPS : LEARNING_STEPS;
        double s = shortTermStability(c.stability(), r);
        double d = nextDifficulty(c.difficulty(), r);
        int reps = c.reps() + 1;

        switch (r) {
            case AGAIN -> {
                return new CardMemory(c.state(), s, d, 0, now.plus(steps.get(0)), now, reps, c.lapses(), 0);
            }
            case HARD -> {
                int step = Math.min(c.step(), steps.size() - 1);
                return new CardMemory(c.state(), s, d, step, now.plus(hardDelay(steps, step)), now, reps, c.lapses(), 0);
            }
            case GOOD -> {
                int next = c.step() + 1;
                if (next < steps.size()) {
                    return new CardMemory(c.state(), s, d, next, now.plus(steps.get(next)), now, reps, c.lapses(), 0);
                }
                return graduate(s, d, reps, c.lapses(), now);
            }
            default -> { // EASY: tốt nghiệp ngay, ít nhất lâu hơn GOOD 1 ngày
                CardMemory good = graduate(shortTermStability(c.stability(), Rating.GOOD), d, reps, c.lapses(), now);
                CardMemory easy = graduate(s, d, reps, c.lapses(), now);
                if (easy.scheduledDays() <= good.scheduledDays()) {
                    easy = withInterval(easy, good.scheduledDays() + 1, now);
                }
                return easy;
            }
        }
    }

    private Map<Rating, CardMemory> fromReview(CardMemory c, LocalDateTime now) {
        double elapsed = elapsedDays(c.lastReview(), now);
        double retr = forgettingCurve(elapsed, c.stability());
        int reps = c.reps() + 1;
        Map<Rating, CardMemory> out = new EnumMap<>(Rating.class);

        // Quên: giảm stability, vào bước học lại
        double sFail = Math.min(forgetStability(c.difficulty(), c.stability(), retr), c.stability());
        out.put(Rating.AGAIN, new CardMemory(CardState.RELEARNING, sFail, nextDifficulty(c.difficulty(), Rating.AGAIN),
                0, now.plus(RELEARNING_STEPS.get(0)), now, reps, c.lapses() + 1, 0));

        // Nhớ: tăng stability. Nếu ôn lại ngay trong ngày thì dùng công thức ngắn hạn.
        boolean sameDay = elapsed < 1;
        int prevDays = 0;
        for (Rating r : List.of(Rating.HARD, Rating.GOOD, Rating.EASY)) {
            double s = sameDay ? shortTermStability(c.stability(), r)
                    : recallStability(c.difficulty(), c.stability(), retr, r);
            CardMemory m = graduate(s, nextDifficulty(c.difficulty(), r), reps, c.lapses(), now);
            // Giữ thứ tự HARD < GOOD < EASY (giống Anki) để nút bấm luôn hợp lý
            if (m.scheduledDays() <= prevDays) {
                m = withInterval(m, prevDays + 1, now);
            }
            prevDays = m.scheduledDays();
            out.put(r, m);
        }
        return out;
    }

    private CardMemory graduate(double s, double d, int reps, int lapses, LocalDateTime now) {
        int days = nextIntervalDays(s);
        return new CardMemory(CardState.REVIEW, s, d, 0, now.plusDays(days), now, reps, lapses, days);
    }

    private CardMemory withInterval(CardMemory m, int days, LocalDateTime now) {
        int capped = Math.min(days, maximumIntervalDays);
        return new CardMemory(m.state(), m.stability(), m.difficulty(), m.step(), now.plusDays(capped),
                m.lastReview(), m.reps(), m.lapses(), capped);
    }

    private static Duration hardDelay(List<Duration> steps, int step) {
        // HARD ở bước đầu: trung bình 2 bước đầu (1p,10p -> ~6p); không có bước sau thì x1.5
        if (step == 0 && steps.size() > 1) {
            return steps.get(0).plus(steps.get(1)).dividedBy(2);
        }
        return Duration.ofSeconds((long) (steps.get(step).getSeconds() * 1.5));
    }

    // =====================================================================
    // Công thức FSRS-5
    // =====================================================================

    double forgettingCurve(double elapsedDays, double stability) {
        return Math.pow(1 + FACTOR * elapsedDays / stability, DECAY);
    }

    int nextIntervalDays(double stability) {
        double ivl = stability / FACTOR * (Math.pow(desiredRetention, 1 / DECAY) - 1);
        return (int) Math.max(1, Math.min(Math.round(ivl), maximumIntervalDays));
    }

    double initStability(Rating r) {
        return Math.max(w[r.grade() - 1], 0.1);
    }

    double initDifficulty(Rating r) {
        return clampDifficulty(rawInitDifficulty(r));
    }

    private double rawInitDifficulty(Rating r) {
        return w[4] - Math.exp(w[5] * (r.grade() - 1)) + 1;
    }

    double nextDifficulty(double d, Rating r) {
        double delta = -w[6] * (r.grade() - 3);
        double damped = d + delta * (10 - d) / 9;          // càng gần 10 càng khó tăng thêm
        double reverted = w[7] * rawInitDifficulty(Rating.EASY) + (1 - w[7]) * damped; // kéo dần về trung bình
        return clampDifficulty(reverted);
    }

    double recallStability(double d, double s, double r, Rating rating) {
        double hardPenalty = rating == Rating.HARD ? w[15] : 1;
        double easyBonus = rating == Rating.EASY ? w[16] : 1;
        return s * (1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9])
                * (Math.exp(w[10] * (1 - r)) - 1) * hardPenalty * easyBonus);
    }

    double forgetStability(double d, double s, double r) {
        return w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp(w[14] * (1 - r));
    }

    double shortTermStability(double s, Rating r) {
        return Math.max(s * Math.exp(w[17] * (r.grade() - 3 + w[18])), 0.01);
    }

    private static double clampDifficulty(double d) {
        return Math.min(Math.max(d, 1), 10);
    }

    private static double elapsedDays(LocalDateTime from, LocalDateTime to) {
        if (from == null) {
            return 0;
        }
        return Math.max(0, Duration.between(from, to).toMinutes() / 1440.0);
    }

    // =====================================================================
    // Kiểu dữ liệu
    // =====================================================================

    public enum Rating {
        AGAIN(1), HARD(2), GOOD(3), EASY(4);

        private final int grade;

        Rating(int grade) {
            this.grade = grade;
        }

        public int grade() {
            return grade;
        }

        /** Đọc rating dạng chữ từ FE; trả null nếu không hợp lệ. */
        public static Rating parse(String value) {
            if (value == null) {
                return null;
            }
            try {
                return Rating.valueOf(value.trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                return null;
            }
        }
    }

    public enum CardState { NEW, LEARNING, REVIEW, RELEARNING }

    /**
     * Trạng thái bộ nhớ của một thẻ đối với một người học.
     *
     * @param step          bước học hiện tại (chỉ dùng khi LEARNING / RELEARNING)
     * @param scheduledDays số ngày tới lần ôn kế tiếp (0 nếu đang ở bước học theo phút)
     */
    public record CardMemory(CardState state, double stability, double difficulty, int step,
                             LocalDateTime due, LocalDateTime lastReview, int reps, int lapses,
                             int scheduledDays) {

        public static CardMemory newCard(LocalDateTime now) {
            return new CardMemory(CardState.NEW, 0, 0, 0, now, null, 0, 0, 0);
        }
    }
}
