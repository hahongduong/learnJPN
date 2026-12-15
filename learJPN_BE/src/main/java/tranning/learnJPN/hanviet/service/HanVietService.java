package tranning.learnJPN.hanviet.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tranning.learnJPN.common.exception.BadRequestException;
import tranning.learnJPN.hanviet.dto.*;
import tranning.learnJPN.hanviet.service.HanVietPhonology.Rule;
import tranning.learnJPN.kanji.entity.Kanji;
import tranning.learnJPN.kanji.repository.KanjiRepository;
import tranning.learnJPN.vocabulary.entity.Vocabulary;
import tranning.learnJPN.vocabulary.repository.VocabularyRepository;

import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class HanVietService {

    private static final int MAX_EXAMPLES = 6;
    private static final int MAX_EXCEPTIONS = 4;

    private final KanjiRepository kanjiRepository;
    private final VocabularyRepository vocabularyRepository;

    /** Một chữ Kanji đã làm sạch: có âm Hán Việt (viết hoa) và danh sách âm On (katakana). */
    record Entry(String kanji, String hanViet, List<String> onyomi, String meaningVi) {

        KanjiExampleDto toDto() {
            return new KanjiExampleDto(kanji, hanViet, String.join("、", onyomi), meaningVi);
        }
    }

    // =====================================================================
    // 1. Bảng quy tắc kèm thống kê thật
    // =====================================================================

    @Transactional(readOnly = true)
    public List<RuleStatDto> getRules() {
        List<Entry> entries = withOnyomi(loadEntries());
        List<RuleStatDto> out = new ArrayList<>();
        for (Rule rule : HanVietPhonology.RULES) {
            List<KanjiExampleDto> examples = new ArrayList<>();
            List<KanjiExampleDto> exceptions = new ArrayList<>();
            int total = 0;
            int matched = 0;
            for (Entry e : entries) {
                if (!rule.appliesTo(HanVietPhonology.normalize(e.hanViet()))) continue;
                total++;
                if (rule.matches(e.onyomi())) {
                    matched++;
                    if (examples.size() < MAX_EXAMPLES) examples.add(e.toDto());
                } else if (exceptions.size() < MAX_EXCEPTIONS) {
                    exceptions.add(e.toDto());
                }
            }
            if (total == 0) continue; // kho chưa có chữ nào thuộc quy tắc này
            out.add(new RuleStatDto(rule.code(), rule.kind().name(), rule.title(), rule.hint(),
                    total, matched, percent(matched, total), examples, exceptions));
        }
        return out;
    }

    // =====================================================================
    // 2. Tra cứu: âm Hán Việt hoặc chữ Kanji
    // =====================================================================

    @Transactional(readOnly = true)
    public LookupResponse lookup(String query) {
        if (query == null || query.isBlank()) {
            throw new BadRequestException("Nhập một âm Hán Việt (vd: ĐÔNG) hoặc một chữ Kanji (vd: 東)");
        }
        String q = query.strip();
        if (q.length() > 20) {
            throw new BadRequestException("Chỉ tra một âm Hán Việt hoặc một chữ Kanji");
        }
        Map<String, Entry> byKanji = loadEntries();
        Map<String, Integer> accuracy = ruleAccuracy(withOnyomi(byKanji));

        // Tra bằng chữ Kanji: lấy âm Hán Việt của chữ đó rồi đối chiếu quy tắc với âm On thật
        String firstChar = q.substring(0, q.offsetByCodePoints(0, 1));
        Entry kanji = isKanji(firstChar) ? byKanji.get(firstChar) : null;
        if (isKanji(firstChar) && kanji == null) {
            throw new BadRequestException("Chữ " + firstChar + " chưa có âm Hán Việt trong kho Kanji");
        }
        if (kanji == null && !HanVietPhonology.normalize(q).matches("[a-zđ]+")) {
            throw new BadRequestException("Nhập một âm Hán Việt (vd: ĐÔNG) hoặc một chữ Kanji (vd: 東)");
        }
        String hanViet = kanji != null ? kanji.hanViet() : q.toUpperCase(Locale.ROOT);

        List<AppliedRuleDto> rules = new ArrayList<>();
        for (Rule r : HanVietPhonology.rulesFor(hanViet)) {
            Boolean matches = kanji != null && !kanji.onyomi().isEmpty() ? r.matches(kanji.onyomi()) : null;
            rules.add(new AppliedRuleDto(r.code(), r.kind().name(), r.title(), r.hint(),
                    accuracy.getOrDefault(r.code(), 0), matches));
        }
        // Phụ âm đầu trước, vần sau
        rules.sort(Comparator.comparing(AppliedRuleDto::kind, Comparator.reverseOrder()));

        // Cùng âm Hán Việt: ưu tiên khớp đúng cả dấu; người dùng gõ không dấu ("quoc") thì khớp bỏ dấu
        String target = firstSyllable(hanViet);
        String targetNoTone = HanVietPhonology.normalize(hanViet);
        List<Entry> others = byKanji.values().stream()
                .filter(e -> kanji == null || !e.kanji().equals(kanji.kanji()))
                .toList();
        List<KanjiExampleDto> sameSound = others.stream()
                .filter(e -> firstSyllable(e.hanViet()).equals(target))
                .map(Entry::toDto)
                .toList();
        if (sameSound.isEmpty() && kanji == null) {
            sameSound = others.stream()
                    .filter(e -> HanVietPhonology.normalize(e.hanViet()).equals(targetNoTone))
                    .map(Entry::toDto)
                    .toList();
        }

        return new LookupResponse(q, hanViet, kanji != null ? kanji.toDto() : null, rules, sameSound);
    }

    // =====================================================================
    // 3. Tách từ ghép theo Hán Việt
    // =====================================================================

    @Transactional(readOnly = true)
    public BreakdownResponse breakdown(String word) {
        if (word == null || word.isBlank() || word.length() > 30) {
            throw new BadRequestException("Từ cần tách không hợp lệ");
        }
        return breakdown(word.strip(), loadEntries());
    }

    private BreakdownResponse breakdown(String word, Map<String, Entry> byKanji) {
        List<BreakdownResponse.Part> parts = new ArrayList<>();
        boolean complete = true;
        for (String ch : codePoints(word)) {
            if (!isKanji(ch)) continue;
            Entry e = byKanji.get(ch);
            parts.add(new BreakdownResponse.Part(ch, e != null ? e.hanViet() : null));
            complete &= e != null;
        }
        String reading = complete && !parts.isEmpty()
                ? String.join(" ", parts.stream().map(p -> firstSyllable(p.hanViet())).toList())
                : null;
        return new BreakdownResponse(word, parts, reading);
    }

    // =====================================================================
    // 4. Quiz "đoán bằng Hán Việt"
    // =====================================================================

    @Transactional(readOnly = true)
    public List<QuizQuestionDto> quiz(int count) {
        int n = Math.max(1, Math.min(count, 30));
        ThreadLocalRandom rnd = ThreadLocalRandom.current();
        Map<String, Entry> byKanji = loadEntries();
        List<Entry> kanjiPool = new ArrayList<>(withOnyomi(byKanji));
        Collections.shuffle(kanjiPool, rnd);

        // Từ ghép >= 2 chữ Kanji, chữ nào cũng có âm Hán Việt
        List<Vocabulary> vocab = vocabularyRepository.findAll();
        List<String> allMeanings = vocab.stream().map(Vocabulary::getMeaningVi)
                .filter(Objects::nonNull).map(String::strip).filter(s -> !s.isEmpty()).distinct().toList();
        List<Vocabulary> compounds = new ArrayList<>(vocab.stream()
                .filter(v -> v.getWord() != null && v.getMeaningVi() != null)
                .filter(v -> {
                    BreakdownResponse b = breakdown(v.getWord(), byKanji);
                    return b.parts().size() >= 2 && b.reading() != null;
                })
                .toList());
        Collections.shuffle(compounds, rnd);

        List<QuizQuestionDto> out = new ArrayList<>();
        Iterator<Entry> ki = kanjiPool.iterator();
        Iterator<Vocabulary> ci = compounds.iterator();
        Set<String> seenWords = new HashSet<>();
        while (out.size() < n && (ki.hasNext() || ci.hasNext())) {
            // Xen kẽ 2 dạng câu hỏi
            if (out.size() % 2 == 0 && ki.hasNext()) {
                onyomiQuestion(ki.next(), kanjiPool, rnd).ifPresent(out::add);
            } else if (ci.hasNext()) {
                Vocabulary v = ci.next();
                if (seenWords.add(v.getWord())) {
                    compoundQuestion(v, byKanji, allMeanings, rnd).ifPresent(out::add);
                }
            } else if (ki.hasNext()) {
                onyomiQuestion(ki.next(), kanjiPool, rnd).ifPresent(out::add);
            }
        }
        return out;
    }

    private Optional<QuizQuestionDto> onyomiQuestion(Entry target, List<Entry> pool, Random rnd) {
        String correct = target.onyomi().get(0);
        List<String> distractors = new ArrayList<>(pool.stream()
                .map(e -> e.onyomi().get(0))
                .filter(r -> !target.onyomi().contains(r))
                .distinct()
                .toList());
        if (distractors.size() < 3) return Optional.empty();
        Collections.shuffle(distractors, rnd);

        List<String> options = new ArrayList<>(distractors.subList(0, 3));
        options.add(correct);
        Collections.shuffle(options, rnd);

        StringBuilder why = new StringBuilder(target.kanji() + " (" + target.hanViet() + ") đọc là "
                + String.join("、", target.onyomi()) + ".");
        for (Rule r : HanVietPhonology.rulesFor(target.hanViet())) {
            why.append("\n").append(r.matches(target.onyomi()) ? "✓ " : "✗ ngoại lệ: ").append(r.title());
        }
        return Optional.of(new QuizQuestionDto("ONYOMI",
                "Dựa vào âm Hán Việt, đoán âm On (音読み) của chữ này:",
                target.kanji(), target.hanViet(), options, options.indexOf(correct), why.toString()));
    }

    private Optional<QuizQuestionDto> compoundQuestion(Vocabulary v, Map<String, Entry> byKanji,
                                                      List<String> allMeanings, Random rnd) {
        String correct = v.getMeaningVi().strip();
        List<String> distractors = new ArrayList<>(allMeanings.stream()
                .filter(m -> !m.equalsIgnoreCase(correct))
                .toList());
        if (distractors.size() < 3) return Optional.empty();
        Collections.shuffle(distractors, rnd);

        List<String> options = new ArrayList<>(distractors.subList(0, 3));
        options.add(correct);
        Collections.shuffle(options, rnd);

        BreakdownResponse b = breakdown(v.getWord(), byKanji);
        String parts = String.join(" + ", b.parts().stream()
                .map(p -> p.kanji() + " (" + firstSyllable(p.hanViet()) + ")").toList());
        String why = parts + " → \"" + b.reading().toLowerCase(Locale.ROOT) + "\" → " + correct;
        return Optional.of(new QuizQuestionDto("COMPOUND",
                "Đọc âm Hán Việt rồi đoán nghĩa của từ:",
                v.getWord(), b.reading(), options, options.indexOf(correct), why));
    }

    // =====================================================================
    // Dữ liệu
    // =====================================================================

    /** Kanji theo chữ, bỏ trùng (bảng kanji có vài dòng trùng, dòng thiếu Hán Việt). */
    private Map<String, Entry> loadEntries() {
        Map<String, Entry> map = new LinkedHashMap<>();
        for (Kanji k : kanjiRepository.findAll()) {
            String ch = k.getKanji_char();
            String hv = k.getHanViet();
            if (ch == null || ch.isBlank() || hv == null || hv.isBlank()) continue;
            Entry e = new Entry(ch.strip(), hv.strip().toUpperCase(Locale.ROOT),
                    HanVietPhonology.parseOnyomi(k.getOnyomi()), k.getMeaningVi());
            Entry old = map.get(e.kanji());
            if (old == null || (old.onyomi().isEmpty() && !e.onyomi().isEmpty())) {
                map.put(e.kanji(), e);
            }
        }
        return map;
    }

    private static List<Entry> withOnyomi(Map<String, Entry> byKanji) {
        return byKanji.values().stream().filter(e -> !e.onyomi().isEmpty()).toList();
    }

    private static Map<String, Integer> ruleAccuracy(List<Entry> entries) {
        Map<String, Integer> acc = new HashMap<>();
        for (Rule r : HanVietPhonology.RULES) {
            int total = 0;
            int ok = 0;
            for (Entry e : entries) {
                if (r.appliesTo(HanVietPhonology.normalize(e.hanViet()))) {
                    total++;
                    if (r.matches(e.onyomi())) ok++;
                }
            }
            acc.put(r.code(), percent(ok, total));
        }
        return acc;
    }

    private static int percent(int part, int total) {
        return total == 0 ? 0 : Math.round(part * 100f / total);
    }

    private static String firstSyllable(String hanViet) {
        return hanViet == null ? "" : hanViet.strip().split("[\\s,/;、，()]+")[0].toUpperCase(Locale.ROOT);
    }

    private static boolean isKanji(String ch) {
        int cp = ch.codePointAt(0);
        return (cp >= 0x4E00 && cp <= 0x9FFF) || cp == 0x3005;
    }

    private static List<String> codePoints(String s) {
        return s.codePoints().mapToObj(Character::toString).toList();
    }
}
