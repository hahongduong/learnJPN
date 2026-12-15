package tranning.learnJPN.vocabulary.dto;

import lombok.*;
import tranning.learnJPN.auth.entity.Level;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VocabularyResponse {
    private Long id;
    private String word;
    private String hiragana;
    private String romaji;
    private String meaningVi;
    private String exampleSentence;
    private String exampleTranslation;
    private String partOfSpeech;
    private String topic;
    private String kanji;
    private Integer lessonNumber;
    private String lessonTitle;
    private Level jlptLevel;

    // Các alias getters để tương thích 100% với Frontend
    public String getMeaning() {
        return meaningVi;
    }

    public String getFurigana() {
        return hiragana;
    }

    public String getWordType() {
        return partOfSpeech;
    }

    public String getExample() {
        return exampleSentence;
    }

    public String getExampleMeaning() {
        return exampleTranslation;
    }

    public Level getLevel() {
        return jlptLevel;
    }
}
