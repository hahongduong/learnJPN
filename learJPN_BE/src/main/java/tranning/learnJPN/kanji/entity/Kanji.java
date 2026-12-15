package tranning.learnJPN.kanji.entity;

import jakarta.persistence.*;
import lombok.*;
import tranning.learnJPN.auth.entity.Level;

@Entity
@Table(name = "kanji")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Kanji {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Cột trong database là kanji_char
    @Column(name = "kanji_char")
    private String kanji_char;

    // Âm ON
    private String onyomi;

    // Âm KUN
    private String kunyomi;

    // Âm Hán Việt
    @Column(name = "han_viet")
    private String hanViet;

    // Nghĩa tiếng Việt
    @Column(name = "meaning_vi", columnDefinition = "TEXT")
    private String meaningVi;

    // Ví dụ tiếng Nhật
    @Column(name = "example_sentence", columnDefinition = "TEXT")
    private String exampleSentence;

    // Dịch ví dụ
    @Column(name = "example_translation", columnDefinition = "TEXT")
    private String exampleTranslation;

    // JLPT
    @Enumerated(EnumType.STRING)
    @Column(name = "jlpt_level")
    private Level jlptLevel;

    // Bộ thủ
    private String radical;

    // Số nét
    @Column(name = "stroke_count")
    private Integer strokeCount;

    // Bài học
    @Column(name = "lesson_number")
    private Integer lessonNumber;

    @Column(name = "lesson_title")
    private String lessonTitle;

    // Getter & Setter alias tương thích với getKanji() / setKanji()
    public String getKanji() {
        return this.kanji_char;
    }

    public void setKanji(String kanji) {
        this.kanji_char = kanji;
    }

    // Builder mở rộng hỗ trợ cả .kanji("...") và .kanji_char("...")
    public static class KanjiBuilder {
        public KanjiBuilder kanji(String kanji) {
            this.kanji_char = kanji;
            return this;
        }
    }
}
