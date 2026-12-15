package tranning.learnJPN.vocabulary.entity;

import jakarta.persistence.*;
import lombok.*;
import tranning.learnJPN.auth.entity.Level;

@Entity
@Table(name = "vocabulary")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Vocabulary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String word;

    private String hiragana;

    private String romaji;

    @Column(name = "meaning_vi", columnDefinition = "TEXT")
    private String meaningVi;

    @Column(name = "example_sentence", columnDefinition = "TEXT")
    private String exampleSentence;

    @Column(name = "example_translation", columnDefinition = "TEXT")
    private String exampleTranslation;

    @Column(name = "part_of_speech")
    private String partOfSpeech;

    private String topic;

    private String kanji;

    @Column(name = "lesson_number")
    private Integer lessonNumber;

    @Column(name = "lesson_title")
    private String lessonTitle;

    @Enumerated(EnumType.STRING)
    @Column(name = "jlpt_level")
    private Level jlptLevel;
}
