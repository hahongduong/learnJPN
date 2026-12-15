package tranning.learnJPN.reading.entity;

import jakarta.persistence.*;
import lombok.*;
import tranning.learnJPN.auth.entity.User;

import java.time.LocalDateTime;

@Entity
@Table(name = "reading_progress")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReadingProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reading_passage_id")
    private ReadingPassage readingPassage;

    private Integer score;

    private Integer totalQuestions;

    private Boolean isCompleted;

    private LocalDateTime lastSubmittedAt;

    @PrePersist
    @PreUpdate
    public void preUpdate() {
        lastSubmittedAt = LocalDateTime.now();
    }
}

