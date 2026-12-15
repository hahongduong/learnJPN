package tranning.learnJPN.hanviet.service;

import org.junit.jupiter.api.Test;
import tranning.learnJPN.hanviet.service.HanVietPhonology.Final;
import tranning.learnJPN.hanviet.service.HanVietPhonology.Rule;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static tranning.learnJPN.hanviet.service.HanVietPhonology.*;

class HanVietPhonologyTest {

    @Test
    void normalizeRemovesTonesKeepsDStroke() {
        assertEquals("nguyet", normalize("NGUYỆT"));
        assertEquals("đong", normalize("ĐÔNG"));
        assertEquals("thuong", normalize("THƯỢNG"));
        assertEquals("hanh", normalize("HÀNH, HẠNH")); // chỉ lấy âm đầu tiên
        assertEquals("", normalize(null));
    }

    @Test
    void initials() {
        assertEquals("ngh", initialOf("nghia"));
        assertEquals("ng", initialOf("ngu"));
        assertEquals("nh", initialOf("nhat"));
        assertEquals("gi", initialOf("gian"));
        assertEquals("qu", initialOf("quoc"));
        assertEquals("ch", initialOf("chi"));
        assertEquals("đ", initialOf("đai"));
        assertEquals("", initialOf("an"));
    }

    @Test
    void finals() {
        assertEquals(Final.N, finalOf(normalize("TAM")));
        assertEquals(Final.N, finalOf(normalize("VĂN")));
        assertEquals(Final.NG, finalOf(normalize("ĐÔNG")));
        assertEquals(Final.NH, finalOf(normalize("SINH")));
        assertEquals(Final.NH, finalOf(normalize("HUYNH")));
        assertEquals(Final.C, finalOf(normalize("HỌC")));
        assertEquals(Final.C, finalOf(normalize("BẠCH")));
        assertEquals(Final.T, finalOf(normalize("NHẬT")));
        assertEquals(Final.P, finalOf(normalize("THẬP")));
        assertEquals(Final.U_GLIDE, finalOf(normalize("CAO")));
        assertEquals(Final.U_GLIDE, finalOf(normalize("CỬU")));
        assertEquals(Final.U_GLIDE, finalOf(normalize("TIỂU")));
        assertEquals(Final.I_GLIDE, finalOf(normalize("ĐẠI")));
        assertEquals(Final.I_GLIDE, finalOf(normalize("TÂY")));
        assertEquals(Final.I_GLIDE, finalOf(normalize("NGOẠI")));
        assertEquals(Final.OPEN, finalOf(normalize("NHỊ")));
        assertEquals(Final.OPEN, finalOf(normalize("TỨ")));
    }

    @Test
    void parseOnyomiHandlesDbFormats() {
        assertEquals(List.of("ニチ", "ジツ"), parseOnyomi("ニチ、ジツ"));
        assertEquals(List.of("イチ", "イツ"), parseOnyomi("イチ, イツ"));
        assertEquals(List.of("ハク", "ビャク"), parseOnyomi("ハク (haku), ビャク (byaku)"));
        assertEquals(List.of("ジッ"), parseOnyomi("ジッ"));
        assertEquals(List.of(), parseOnyomi(null));
    }

    @Test
    void rowsAndEndings() {
        assertEquals("g", rowOf("ガク"));
        assertEquals("z", rowOf("ジン"));
        assertEquals("vowel", rowOf("アン"));
        assertEquals("n", endingOf("サン"));
        assertEquals("u", endingOf("チュウ"));
        assertEquals("i", endingOf("セイ"));
        assertEquals("ku", endingOf("コク"));
        assertEquals("tsu", endingOf("ゲツ"));
        assertEquals("chi", endingOf("ニチ"));
        assertEquals("open", endingOf("ニ"));
    }

    @Test
    void rulesPredictRealKanji() {
        assertAllRulesMatch("HỌC", "ガク");   // H- -> K/G ; -c -> ク
        assertAllRulesMatch("ĐÔNG", "トウ");  // Đ- -> T/D ; -ng -> ウ
        assertAllRulesMatch("TAM", "サン");   // T- -> S/Z ; -m -> ン
        assertAllRulesMatch("NGUYỆT", "ゲツ"); // Ng- -> G ; -t -> ツ
        assertAllRulesMatch("SINH", "セイ");  // S- -> S ; -nh -> イ
        assertAllRulesMatch("ĐẠI", "ダイ");   // Đ- -> D ; -ai -> イ
        assertAllRulesMatch("AN", "アン");    // nguyên âm ; -n -> ン
    }

    @Test
    void ruleReportsMismatch() {
        // MẪU ボ: M- -> hàng M/B khớp, nhưng vần -âu lẽ ra -> ウ thì lại không (ngoại lệ)
        List<Rule> rules = rulesFor("MẪU");
        Rule initial = rules.stream().filter(r -> r.kind() == Kind.INITIAL).findFirst().orElseThrow();
        Rule fin = rules.stream().filter(r -> r.kind() == Kind.FINAL).findFirst().orElseThrow();
        assertTrue(initial.matches(List.of("ボ")));
        assertFalse(fin.matches(List.of("ボ")));
    }

    @Test
    void vInitialCoversLostConsonantReadings() {
        // Chữ gốc âm w- mất phụ âm đầu trong tiếng Nhật: VIÊN エン, VŨ ウ; còn VĂN ブン giữ hàng B
        Rule v = rulesFor("VIÊN").stream().filter(r -> r.kind() == Kind.INITIAL).findFirst().orElseThrow();
        assertEquals("I_V", v.code());
        assertTrue(v.matches(List.of("エン")));
        assertTrue(v.matches(List.of("ブン")));
    }

    @Test
    void everySyllableGetsAtMostOneInitialAndOneFinalRule() {
        for (String hv : List.of("HỌC", "ĐÔNG", "NHẬT", "QUỐC", "GIAN", "AN", "THỦY", "TRUNG", "XUÂN", "LỤC")) {
            List<Rule> rules = rulesFor(hv);
            assertEquals(1, rules.stream().filter(r -> r.kind() == Kind.INITIAL).count(), hv);
            assertEquals(1, rules.stream().filter(r -> r.kind() == Kind.FINAL).count(), hv);
        }
    }

    private static void assertAllRulesMatch(String hanViet, String onyomi) {
        List<Rule> rules = rulesFor(hanViet);
        assertEquals(2, rules.size(), hanViet + " phải có 1 quy tắc phụ âm đầu + 1 quy tắc vần");
        for (Rule r : rules) {
            assertTrue(r.matchesReading(onyomi), hanViet + " / " + onyomi + " không khớp quy tắc " + r.code());
        }
    }
}
