package tranning.learnJPN.reading.entity;

import jakarta.persistence.*;
import lombok.*;
import tranning.learnJPN.auth.entity.Level;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "reading_passages")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReadingPassage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titleJa;

    private String titleVi;

    @Column(columnDefinition = "TEXT")
    private String contentJa;

    @Column(columnDefinition = "TEXT")
    private String contentFurigana;

    @Column(columnDefinition = "TEXT")
    private String translationVi;

    @Enumerated(EnumType.STRING)
    private Level jlptLevel;

    private String topic;

    private Integer estimatedMinutes;

    private Integer viewsCount;

    private LocalDateTime createdAt;

    @Builder.Default
    @OneToMany(
            mappedBy = "readingPassage",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @OrderBy("questionNumber ASC")
    private List<ReadingQuestion> questions = new ArrayList<>();

    @PrePersist
    public void prePersist() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (viewsCount == null) viewsCount = 0;
        if (estimatedMinutes == null) estimatedMinutes = 5;
    }
}

