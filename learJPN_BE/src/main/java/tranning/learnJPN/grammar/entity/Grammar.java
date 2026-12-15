package tranning.learnJPN.grammar.entity;

import jakarta.persistence.*;
import lombok.*;
import tranning.learnJPN.auth.entity.Level;

@Entity
@Table(name = "grammar")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Grammar {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    private String structure;

    @Column(name = "meaning_vi", columnDefinition = "TEXT")
    private String meaningVi;

    @Enumerated(EnumType.STRING)
    @Column(name = "jlpt_level")
    private Level jlptLevel;

    private String topic;

    @Column(name = "lesson_number")
    private Integer lessonNumber;

    @Column(name = "lesson_title")
    private String lessonTitle;

    @Column(columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "caution_notes", columnDefinition = "TEXT")
    private String cautionNotes;

    @Column(columnDefinition = "TEXT")
    private String examples;
}
