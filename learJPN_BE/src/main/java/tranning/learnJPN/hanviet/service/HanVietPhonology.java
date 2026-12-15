package tranning.learnJPN.hanviet.service;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Quy luật tương ứng âm Hán Việt ↔ âm On (音読み) của Kanji.
 *
 * Âm Hán Việt và âm On cùng bắt nguồn từ tiếng Hán trung cổ nên có quy luật khá đều, ví dụ:
 *   vần -n/-m  → ン   (TAM サン, NAM ナン, VĂN ブン)
 *   vần -ng    → ウ   (ĐÔNG トウ, TRUNG チュウ)
 *   vần -c/-ch → ク/キ (HỌC ガク, XÍCH セキ)
 *   phụ âm H-  → hàng K/G (HỌC ガク, HẢI カイ)
 *
 * Đây là quy luật THỐNG KÊ (có ngoại lệ); độ chính xác thực tế được tính từ dữ liệu Kanji trong DB.
 * Class thuần, không phụ thuộc Spring để dễ test.
 */
public final class HanVietPhonology {

    private HanVietPhonology() {
    }

    // =====================================================================
    // Phân tích âm Hán Việt
    // =====================================================================

    /** Phụ âm đầu, xét chuỗi dài trước ("ngh" trước "ng" trước "n"). */
    private static final List<String> INITIALS = List.of(
            "ngh", "ng", "nh", "kh", "ph", "th", "tr", "ch", "gi", "qu", "gh",
            "đ", "b", "c", "d", "g", "h", "k", "l", "m", "n", "p", "r", "s", "t", "v", "x");

    private static final String VOWELS = "aeiouy";

    /** Bỏ dấu thanh và dấu phụ (ư→u, ơ→o, â→a...), giữ "đ"; chỉ lấy âm tiết đầu tiên. */
    public static String normalize(String hanViet) {
        if (hanViet == null) {
            return "";
        }
        String first = hanViet.trim().split("[\\s,/;、，()]+")[0].toLowerCase(Locale.ROOT);
        String noMarks = Normalizer.normalize(first, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return noMarks.replace('Đ', 'đ');
    }

    public static String initialOf(String normalized) {
        for (String i : INITIALS) {
            // "gi" chỉ là phụ âm đầu khi theo sau là nguyên âm (gian, giáo); "gi" đứng một mình là g + i
            if (normalized.startsWith(i) && normalized.length() > i.length()) {
                return i;
            }
        }
        return "";
    }

    public enum Final { N, NG, NH, C, T, P, U_GLIDE, I_GLIDE, OPEN }

    public static Final finalOf(String normalized) {
        String rhyme = normalized.substring(initialOf(normalized).length());
        if (rhyme.endsWith("nh")) return Final.NH;
        if (rhyme.endsWith("ng")) return Final.NG;
        if (rhyme.endsWith("ch") || rhyme.endsWith("c")) return Final.C;
        if (rhyme.endsWith("t")) return Final.T;
        if (rhyme.endsWith("p")) return Final.P;
        if (rhyme.endsWith("m") || rhyme.endsWith("n")) return Final.N;
        if (rhyme.length() >= 2) {
            char last = rhyme.charAt(rhyme.length() - 1);
            char prev = rhyme.charAt(rhyme.length() - 2);
            if (last == 'u' && VOWELS.indexOf(prev) >= 0) return Final.U_GLIDE;      // au, âu, iu, ưu, iêu
            if (last == 'o' && (prev == 'a' || prev == 'e')) return Final.U_GLIDE;   // ao, eo
            if ((last == 'i' || last == 'y') && "aou".indexOf(prev) >= 0) return Final.I_GLIDE; // ai, ay, ôi, ơi, ui
        }
        return Final.OPEN;
    }

    // =====================================================================
    // Phân tích âm On (katakana)
    // =====================================================================

    /** Tách chuỗi âm On trong DB ("ニチ、ジツ", "ドウ (dou)") thành danh sách katakana. */
    public static List<String> parseOnyomi(String onyomi) {
        if (onyomi == null || onyomi.isBlank()) {
            return List.of();
        }
        String noRomaji = onyomi.replaceAll("\\([^)]*\\)", " ");
        List<String> out = new ArrayList<>();
        for (String part : noRomaji.split("[,、，/・\\s]+")) {
            String k = toKatakana(part.trim().replace("-", ""));
            if (!k.isEmpty() && k.codePoints().allMatch(cp -> cp >= 0x30A0 && cp <= 0x30FF)) {
                out.add(k);
            }
        }
        return out;
    }

    private static String toKatakana(String s) {
        StringBuilder sb = new StringBuilder();
        s.codePoints().forEach(cp -> sb.appendCodePoint(cp >= 0x3041 && cp <= 0x3096 ? cp + 0x60 : cp));
        return sb.toString();
    }

    private static final String[][] ROWS = {
            {"k", "カキクケコ"}, {"g", "ガギグゲゴ"}, {"s", "サシスセソ"}, {"z", "ザジズゼゾ"},
            {"t", "タチツテト"}, {"d", "ダヂヅデド"}, {"n", "ナニヌネノ"}, {"h", "ハヒフヘホ"},
            {"b", "バビブベボ"}, {"p", "パピプペポ"}, {"m", "マミムメモ"}, {"y", "ヤユヨ"},
            {"r", "ラリルレロ"}, {"w", "ワヲ"}, {"vowel", "アイウエオ"}
    };

    /** Hàng phụ âm của âm On: "k", "g", "s"... hoặc "vowel". */
    public static String rowOf(String katakana) {
        if (katakana.isEmpty()) return "";
        String first = katakana.substring(0, 1);
        for (String[] row : ROWS) {
            if (row[1].contains(first)) return row[0];
        }
        return "";
    }

    /** Âm cuối của âm On: "n" (ン), "u" (ウ), "i" (イ), "ku", "ki", "tsu", "chi" hoặc "open". */
    public static String endingOf(String katakana) {
        if (katakana.isEmpty()) return "";
        char last = katakana.charAt(katakana.length() - 1);
        return switch (last) {
            case 'ン' -> "n";
            case 'ウ' -> "u";
            case 'イ' -> "i";
            case 'ク' -> "ku";
            case 'キ' -> "ki";
            case 'ツ', 'ッ' -> "tsu";
            case 'チ' -> "chi";
            default -> "open";
        };
    }

    // =====================================================================
    // Bộ quy tắc
    // =====================================================================

    public enum Kind { INITIAL, FINAL }

    /**
     * @param code      mã quy tắc (vd "F_N", "I_H")
     * @param title     hiển thị, vd "Vần -n / -m → ン"
     * @param hint      giải thích ngắn
     * @param initials  phụ âm đầu Hán Việt áp dụng (rỗng = bắt đầu bằng nguyên âm) — chỉ với INITIAL
     * @param fin       vần Hán Việt áp dụng — chỉ với FINAL
     * @param expected  hàng (INITIAL) hoặc âm cuối (FINAL) dự đoán của âm On
     */
    public record Rule(String code, Kind kind, String title, String hint,
                       Set<String> initials, Final fin, Set<String> expected) {

        public boolean appliesTo(String normalizedHanViet) {
            if (kind == Kind.INITIAL) {
                return initials.contains(initialOf(normalizedHanViet));
            }
            return finalOf(normalizedHanViet) == fin;
        }

        /** Âm On có khớp dự đoán không (khớp nếu BẤT KỲ cách đọc nào khớp). */
        public boolean matches(List<String> onyomiReadings) {
            return onyomiReadings.stream().anyMatch(this::matchesReading);
        }

        public boolean matchesReading(String katakana) {
            return expected.contains(kind == Kind.INITIAL ? rowOf(katakana) : endingOf(katakana));
        }
    }

    private static Rule fin(String code, Final f, String title, String hint, String... expected) {
        return new Rule(code, Kind.FINAL, title, hint, Set.of(), f, Set.of(expected));
    }

    private static Rule ini(String code, String title, String hint, Set<String> initials, String... rows) {
        return new Rule(code, Kind.INITIAL, title, hint, initials, null, Set.of(rows));
    }

    public static final List<Rule> RULES = List.of(
            // ----- Vần (âm cuối): quy luật mạnh nhất -----
            fin("F_N", Final.N, "Vần -n / -m → ン (-n)",
                    "Âm Hán Việt kết thúc bằng n hoặc m thì âm On gần như luôn kết thúc bằng ン.", "n"),
            fin("F_NG", Final.NG, "Vần -ng → ウ (-ou / -uu)",
                    "Kết thúc bằng ng thì âm On kéo dài bằng ウ: トウ, チュウ, ジョウ...", "u"),
            fin("F_NH", Final.NH, "Vần -nh → イ (-ei) hoặc ウ (-you)",
                    "Kết thúc bằng nh thường thành -ei (セイ, メイ, ケイ), đôi khi -you (ショウ).", "i", "u"),
            fin("F_C", Final.C, "Vần -c / -ch → ク / キ (-ku / -ki)",
                    "Kết thúc bằng c, ch thì âm On kết thúc bằng ク hoặc キ.", "ku", "ki"),
            fin("F_T", Final.T, "Vần -t → ツ / チ (-tsu / -chi)",
                    "Kết thúc bằng t thì âm On kết thúc bằng ツ hoặc チ.", "tsu", "chi"),
            fin("F_P", Final.P, "Vần -p → ウ (hoặc ツ)",
                    "Kết thúc bằng p (âm cổ -fu) thường thành ウ kéo dài: ジュウ, ニュウ.", "u", "tsu"),
            fin("F_U", Final.U_GLIDE, "Vần -ao / -au / -iêu / -ưu → ウ",
                    "Vần có bán âm u/o cuối thì âm On kéo dài bằng ウ: コウ, ドウ, キュウ.", "u"),
            fin("F_I", Final.I_GLIDE, "Vần -ai / -ay / -ôi → イ",
                    "Vần có bán âm i/y cuối thì âm On kết thúc bằng イ: ダイ, カイ, マイ.", "i"),
            fin("F_OPEN", Final.OPEN, "Vần mở (không phụ âm cuối) → âm On ngắn",
                    "Không có phụ âm cuối thì âm On thường là 1 âm tiết ngắn: ニ, ゴ, カ, シ.", "open"),

            // ----- Phụ âm đầu -----
            ini("I_H", "H- / Kh- / C- / K- / Qu- / Gi- → hàng K/G (カ/ガ)",
                    "Nhóm âm cuống họng của Hán Việt tương ứng hàng カ/ガ: HỌC ガク, KHÍ キ, QUỐC コク.",
                    Set.of("h", "kh", "c", "k", "qu", "gi"), "k", "g"),
            ini("I_NG", "Ng- / Ngh- → hàng G (ガ)",
                    "NGŨ ゴ, NGỮ ゴ, NGOẠI ガイ, NGUYỆT ゲツ.", Set.of("ng", "ngh"), "g"),
            ini("I_NH", "Nh- → hàng N hoặc J (ニ/ジ)",
                    "NHỊ ニ, NHẬT ニチ, NHÂN ジン, NHĨ ジ.", Set.of("nh"), "n", "z"),
            ini("I_T", "T- / X- / S- → hàng S/Z (サ/ザ)",
                    "TAM サン, TIÊN セン, XUẤT シュツ, SƠN サン.", Set.of("t", "x", "s"), "s", "z"),
            ini("I_TH", "Th- / Ch- → hàng S/Z hoặc T/D",
                    "THỦY スイ, THẬP ジュウ, THIÊN テン.", Set.of("th", "ch"), "s", "z", "t", "d"),
            ini("I_TR", "Tr- → hàng T/D hoặc S/Z (チ/ジ)",
                    "TRUNG チュウ, TRƯỜNG チョウ.", Set.of("tr"), "t", "d", "s", "z"),
            ini("I_D", "Đ- → hàng T/D (タ/ダ)",
                    "ĐÔNG トウ, ĐẠI ダイ, ĐIỆN デン.", Set.of("đ"), "t", "d"),
            ini("I_B", "B- / Ph- → hàng H/B/P (ハ/バ/パ)",
                    "BẠCH ハク, BẮC ホク, PHÂN ブン, PHỤ フ.", Set.of("b", "ph"), "h", "b", "p"),
            ini("I_M", "M- → hàng M/B (マ/バ)",
                    "MỘC モク, MỖI マイ, MẪU ボ, MÃI バイ.", Set.of("m"), "m", "b"),
            ini("I_V", "V- → hàng M/B, hoặc bắt đầu bằng nguyên âm",
                    "VĂN ブン, VẠN マン; nhưng chữ gốc âm w- thì mất phụ âm đầu: VIÊN エン, VŨ ウ.",
                    Set.of("v"), "m", "b", "vowel", "w"),
            ini("I_L", "L- → hàng R (ラ)",
                    "LỤC ロク, LAI ライ, LỰC リョク.", Set.of("l"), "r"),
            ini("I_N", "N- → hàng N/D (ナ/ダ)",
                    "NAM ナン, NIÊN ネン, NỮ ニョ.", Set.of("n"), "n", "d"),
            ini("I_VOWEL", "Bắt đầu bằng nguyên âm → hàng ア/ヤ",
                    "AN アン, ẨM イン, ẤN イン.", Set.of(""), "vowel", "y")
    );

    /** Các quy tắc áp dụng cho một âm Hán Việt (tối đa 1 quy tắc phụ âm đầu + 1 quy tắc vần). */
    public static List<Rule> rulesFor(String hanViet) {
        String n = normalize(hanViet);
        if (n.isEmpty()) {
            return List.of();
        }
        return RULES.stream().filter(r -> r.appliesTo(n)).toList();
    }
}
