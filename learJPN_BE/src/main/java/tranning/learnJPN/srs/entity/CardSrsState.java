package tranning.learnJPN.srs.entity;

import jakarta.persistence.*;
import lombok.*;
import tranning.learnJPN.auth.entity.User;
import tranning.learnJPN.flashcards.entity.Flashcard;
import tranning.learnJPN.srs.algorithm.Fsrs;

import java.time.LocalDateTime;

/**
 * Trạng thái ghi nhớ (FSRS) của MỘT thẻ đối với MỘT người học.
 * Cùng một thẻ trong bộ thẻ công khai có lịch ôn riêng cho từng người.
 */
@Entity
@Table(
        name = "card_srs_states",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "card_id"}),
        indexes = @Index(name = "idx_srs_user_due", columnList = "user_id, due")
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CardSrsState {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_id", nullable = false)
    private Flashcard card;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Fsrs.CardState state;

    private double stability;

    private double difficulty;

    private int step;

    @Column(nullable = false)
    private LocalDateTime due;

    private LocalDateTime lastReview;

    private int reps;

    private int lapses;

    private int scheduledDays;

    /** Lần đầu thẻ được đưa vào lịch ôn (để giới hạn số thẻ mới mỗi ngày). */
    private LocalDateTime createdAt;

    public Fsrs.CardMemory toMemory() {
        return new Fsrs.CardMemory(state, stability, difficulty, step, due, lastReview, reps, lapses, scheduledDays);
    }

    public void apply(Fsrs.CardMemory m) {
        this.state = m.state();
        this.stability = m.stability();
        this.difficulty = m.difficulty();
        this.step = m.step();
        this.due = m.due();
        this.lastReview = m.lastReview();
        this.reps = m.reps();
        this.lapses = m.lapses();
        this.scheduledDays = m.scheduledDays();
    }
}
