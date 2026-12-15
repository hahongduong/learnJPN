package tranning.learnJPN.kanji.dto;

import lombok.*;
import tranning.learnJPN.auth.entity.Level;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KanjiResponse {
    private Long id;
    private String kanji;
    private String onyomi;
    private String kunyomi;
    private String hanViet;
    private String meaningVi;
    private String exampleSentence;
    private String exampleTranslation;
    private Level jlptLevel;
    private String radical;
    private Integer strokeCount;
    private Integer lessonNumber;
    private String lessonTitle;

    // Các alias getters để tương thích 100% với mọi thuộc tính Frontend gọi
    public String getKanji_char() {
        return kanji;
    }

    public String getCharacter() {
        return kanji;
    }

    public Integer getStrokes() {
        return strokeCount;
    }

    public String getMeaning() {
        return meaningVi;
    }

    public Level getLevel() {
        return jlptLevel;
    }

    public String getExamples() {
        return exampleSentence;
    }

    public String getExampleMeaning() {
        return exampleTranslation;
    }
}
