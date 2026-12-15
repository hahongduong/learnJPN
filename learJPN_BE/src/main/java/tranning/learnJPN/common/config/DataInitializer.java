package tranning.learnJPN.common.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import tranning.learnJPN.auth.entity.Level;
import tranning.learnJPN.grammar.entity.Grammar;
import tranning.learnJPN.grammar.repository.GrammarRepository;
import tranning.learnJPN.kanji.entity.Kanji;
import tranning.learnJPN.kanji.repository.KanjiRepository;
import tranning.learnJPN.vocabulary.entity.Vocabulary;
import tranning.learnJPN.vocabulary.repository.VocabularyRepository;

import tranning.learnJPN.reading.entity.ReadingPassage;
import tranning.learnJPN.reading.entity.ReadingQuestion;
import tranning.learnJPN.reading.repository.ReadingPassageRepository;

import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

        private final VocabularyRepository vocabularyRepository;
        private final GrammarRepository grammarRepository;
        private final KanjiRepository kanjiRepository;
        private final ReadingPassageRepository readingPassageRepository;

        @Override
        public void run(String... args) {
                initVocabularyData();
                initGrammarData();
                initKanjiData();
                initReadingData();
        }

        private void initVocabularyData() {
                if (vocabularyRepository.count() == 0) {
                        log.info("Kho từ vựng trống. Đang tự động nạp dữ liệu từ vựng mẫu chia theo Bài học...");

                        List<Vocabulary> sampleVocabs = List.of(
                                        // ===== BÀI 1: CHÀO HỎI & LÀM QUEN =====
                                        Vocabulary.builder()
                                                        .word("わたし")
                                                        .hiragana("わたし")
                                                        .romaji("watashi")
                                                        .meaningVi("Tôi, bản thân tôi")
                                                        .partOfSpeech("Đại từ")
                                                        .topic("Chào hỏi")
                                                        .lessonNumber(1)
                                                        .lessonTitle("Bài 1: Chào hỏi & Làm quen")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("わたしはアンと申します。")
                                                        .exampleTranslation("Tôi tên là An.")
                                                        .build(),

                                        Vocabulary.builder()
                                                        .word("先生")
                                                        .hiragana("せんせい")
                                                        .romaji("sensei")
                                                        .meaningVi("Thầy cô giáo, bác sĩ")
                                                        .partOfSpeech("Danh từ")
                                                        .topic("Trường học")
                                                        .kanji("先 (Tiên) + 生 (Sinh)")
                                                        .lessonNumber(1)
                                                        .lessonTitle("Bài 1: Chào hỏi & Làm quen")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("田中先生は日本語を教えます。")
                                                        .exampleTranslation("Thầy Tanaka dạy tiếng Nhật.")
                                                        .build(),

                                        Vocabulary.builder()
                                                        .word("学生")
                                                        .hiragana("がくせい")
                                                        .romaji("gakusei")
                                                        .meaningVi("Học sinh, sinh viên")
                                                        .partOfSpeech("Danh từ")
                                                        .topic("Trường học")
                                                        .kanji("学 (Học) + 生 (Sinh)")
                                                        .lessonNumber(1)
                                                        .lessonTitle("Bài 1: Chào hỏi & Làm quen")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("わたしはハノイ大学の学生です。")
                                                        .exampleTranslation("Tôi là sinh viên trường Đại học Hà Nội.")
                                                        .build(),

                                        Vocabulary.builder()
                                                        .word("会社員")
                                                        .hiragana("かいしゃいん")
                                                        .romaji("kaishain")
                                                        .meaningVi("Nhân viên công ty")
                                                        .partOfSpeech("Danh từ")
                                                        .topic("Công việc")
                                                        .kanji("会 (Hội) + 社 (Xã) + 員 (Viên)")
                                                        .lessonNumber(1)
                                                        .lessonTitle("Bài 1: Chào hỏi & Làm quen")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("父はIT会社の会社員です。")
                                                        .exampleTranslation(
                                                                        "Bố tôi là nhân viên một công ty công nghệ.")
                                                        .build(),

                                        // ===== BÀI 2: ĐỒ VẬT XUNG QUANH =====
                                        Vocabulary.builder()
                                                        .word("本")
                                                        .hiragana("ほん")
                                                        .romaji("hon")
                                                        .meaningVi("Quyển sách")
                                                        .partOfSpeech("Danh từ")
                                                        .topic("Đồ vật")
                                                        .kanji("本 (Bản/Bổn)")
                                                        .lessonNumber(2)
                                                        .lessonTitle("Bài 2: Đồ vật xung quanh")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("これは日本語の本です。")
                                                        .exampleTranslation("Đây là cuốn sách tiếng Nhật.")
                                                        .build(),

                                        Vocabulary.builder()
                                                        .word("辞書")
                                                        .hiragana("じしょ")
                                                        .romaji("jisho")
                                                        .meaningVi("Từ điển")
                                                        .partOfSpeech("Danh từ")
                                                        .topic("Đồ vật")
                                                        .kanji("辞 (Từ) + 書 (Thư)")
                                                        .lessonNumber(2)
                                                        .lessonTitle("Bài 2: Đồ vật xung quanh")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("電子辞書を使っています。")
                                                        .exampleTranslation("Tôi đang dùng từ điển điện tử.")
                                                        .build(),

                                        Vocabulary.builder()
                                                        .word("傘")
                                                        .hiragana("かさ")
                                                        .romaji("kasa")
                                                        .meaningVi("Cái ô, dù")
                                                        .partOfSpeech("Danh từ")
                                                        .topic("Đồ vật")
                                                        .kanji("傘 (Tản)")
                                                        .lessonNumber(2)
                                                        .lessonTitle("Bài 2: Đồ vật xung quanh")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("雨が降るので、傘を持って行きます。")
                                                        .exampleTranslation("Vì trời mưa nên tôi mang theo ô.")
                                                        .build(),

                                        // ===== BÀI 3: SINH HOẠT & ĂN UỐNG =====
                                        Vocabulary.builder()
                                                        .word("食べる")
                                                        .hiragana("たべる")
                                                        .romaji("taberu")
                                                        .meaningVi("Ăn")
                                                        .partOfSpeech("Động từ nhóm 2")
                                                        .topic("Ẩm thực")
                                                        .kanji("食 (Thực)")
                                                        .lessonNumber(3)
                                                        .lessonTitle("Bài 3: Sinh hoạt & Ăn uống")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("毎朝パンを食べます。")
                                                        .exampleTranslation("Mỗi sáng tôi đều ăn bánh mì.")
                                                        .build(),

                                        Vocabulary.builder()
                                                        .word("飲む")
                                                        .hiragana("のむ")
                                                        .romaji("nomu")
                                                        .meaningVi("Uống")
                                                        .partOfSpeech("Động từ nhóm 1")
                                                        .topic("Ẩm thực")
                                                        .kanji("飲 (Ẩm)")
                                                        .lessonNumber(3)
                                                        .lessonTitle("Bài 3: Sinh hoạt & Ăn uống")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("水をたくさん飲みましょう。")
                                                        .exampleTranslation("Hãy uống thật nhiều nước nhé.")
                                                        .build(),

                                        Vocabulary.builder()
                                                        .word("美味しい")
                                                        .hiragana("おいしい")
                                                        .romaji("oishii")
                                                        .meaningVi("Ngon miệng")
                                                        .partOfSpeech("Tính từ đuôi い")
                                                        .topic("Ẩm thực")
                                                        .kanji("美 (Mỹ) + 味 (Vị)")
                                                        .lessonNumber(3)
                                                        .lessonTitle("Bài 3: Sinh hoạt & Ăn uống")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("このラーメンは本当に美味しいです。")
                                                        .exampleTranslation("Món mì ramen này thật sự rất ngon.")
                                                        .build(),

                                        // ===== BÀI 4: DU LỊCH & TRẢI NGHIỆM (N4) =====
                                        Vocabulary.builder()
                                                        .word("旅行")
                                                        .hiragana("りょこう")
                                                        .romaji("ryokou")
                                                        .meaningVi("Chuyến đi du lịch")
                                                        .partOfSpeech("Danh từ / Động từ nhóm 3")
                                                        .topic("Du lịch")
                                                        .kanji("旅 (Lữ) + 行 (Hành)")
                                                        .lessonNumber(4)
                                                        .lessonTitle("Bài 4: Du lịch & Trải nghiệm")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("来月京都へ旅行に行きたいです。")
                                                        .exampleTranslation("Tháng sau tôi muốn đi du lịch Kyoto.")
                                                        .build(),

                                        Vocabulary.builder()
                                                        .word("経験")
                                                        .hiragana("けいけん")
                                                        .romaji("keiken")
                                                        .meaningVi("Kinh nghiệm, trải nghiệm")
                                                        .partOfSpeech("Danh từ / Động từ nhóm 3")
                                                        .topic("Công việc")
                                                        .kanji("経 (Kinh) + 験 (Nghiệm)")
                                                        .lessonNumber(4)
                                                        .lessonTitle("Bài 4: Du lịch & Trải nghiệm")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("日本でのアルバイトはいい経験になりました。")
                                                        .exampleTranslation(
                                                                        "Làm thêm tại Nhật Bản đã trở thành trải nghiệm rất tốt.")
                                                        .build());

                        vocabularyRepository.saveAll(sampleVocabs);
                        log.info("Đã nạp thành công {} từ vựng mẫu chia theo bài học!", sampleVocabs.size());
                }

                // Tự động nạp từ vựng N4 theo bài học Minna II (Bài 26 -> Bài 30)
                if (vocabularyRepository.countByJlptLevel(Level.N4) == 0) {
                        log.info("Chưa có từ vựng N4. Đang tự động nạp từ vựng N4 theo bài học (Bài 26 - 30)...");
                        List<Vocabulary> n4Vocabs = List.of(
                                        // ===== BÀI 26: TÂM SỰ & GIẢI THÍCH LÝ DO (N4) =====
                                        Vocabulary.builder()
                                                        .word("探します")
                                                        .hiragana("さがします")
                                                        .romaji("sagashimasu")
                                                        .meaningVi("Tìm kiếm (đồ vật, công việc)")
                                                        .partOfSpeech("Động từ nhóm 1")
                                                        .topic("Sinh hoạt")
                                                        .kanji("探 (Thám)")
                                                        .lessonNumber(26)
                                                        .lessonTitle("Bài 26: Giải thích lý do & Tâm sự")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("鍵をなくしたので、探しています。")
                                                        .exampleTranslation("Vì làm mất chìa khoá nên tôi đang tìm.")
                                                        .build(),
                                        Vocabulary.builder()
                                                        .word("間に合います")
                                                        .hiragana("まにあいます")
                                                        .romaji("maniaimasu")
                                                        .meaningVi("Kịp thời gian, kịp giờ")
                                                        .partOfSpeech("Động từ nhóm 1")
                                                        .topic("Thời gian")
                                                        .kanji("間 (Gian) + 合 (Hợp)")
                                                        .lessonNumber(26)
                                                        .lessonTitle("Bài 26: Giải thích lý do & Tâm sự")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("急げば電車に間に合います。")
                                                        .exampleTranslation("Nếu khẩn trương sẽ kịp chuyến tàu điện.")
                                                        .build(),
                                        Vocabulary.builder()
                                                        .word("連絡します")
                                                        .hiragana("れんらくします")
                                                        .romaji("renrakushimasu")
                                                        .meaningVi("Liên lạc, thông báo")
                                                        .partOfSpeech("Động từ nhóm 3")
                                                        .topic("Giao tiếp")
                                                        .kanji("連 (Liên) + 絡 (Lạc)")
                                                        .lessonNumber(26)
                                                        .lessonTitle("Bài 26: Giải thích lý do & Tâm sự")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("遅れる場合は先生に連絡してください。")
                                                        .exampleTranslation(
                                                                        "Trường hợp đến muộn hãy liên lạc với thầy giáo nhé.")
                                                        .build(),

                                        // ===== BÀI 27: THỂ KHẢ NĂNG & SỞ THÍCH (N4) =====
                                        Vocabulary.builder()
                                                        .word("飼います")
                                                        .hiragana("かいます")
                                                        .romaji("kaimasu")
                                                        .meaningVi("Nuôi (thú cưng, động vật)")
                                                        .partOfSpeech("Động từ nhóm 1")
                                                        .topic("Động vật")
                                                        .kanji("飼 (Tự)")
                                                        .lessonNumber(27)
                                                        .lessonTitle("Bài 27: Khả năng & Sinh hoạt")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("うちで可愛い猫を飼っています。")
                                                        .exampleTranslation(
                                                                        "Nhà tôi đang nuôi một chú mèo rất đáng yêu.")
                                                        .build(),
                                        Vocabulary.builder()
                                                        .word("聞こえます")
                                                        .hiragana("きこえます")
                                                        .romaji("kikoemasu")
                                                        .meaningVi("Nghe thấy (âm thanh tự nhiên lọt vào tai)")
                                                        .partOfSpeech("Động từ nhóm 2")
                                                        .topic("Giác quan")
                                                        .kanji("聞 (Văn)")
                                                        .lessonNumber(27)
                                                        .lessonTitle("Bài 27: Khả năng & Sinh hoạt")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("隣の部屋からピアノの音が聞こえます。")
                                                        .exampleTranslation(
                                                                        "Nghe thấy tiếng đàn piano từ phòng bên cạnh vọng sang.")
                                                        .build(),
                                        Vocabulary.builder()
                                                        .word("見えます")
                                                        .hiragana("みえます")
                                                        .romaji("miemasu")
                                                        .meaningVi("Nhìn thấy (hình ảnh tự nhiên lọt vào mắt)")
                                                        .partOfSpeech("Động từ nhóm 2")
                                                        .topic("Giác quan")
                                                        .kanji("見 (Kiến)")
                                                        .lessonNumber(27)
                                                        .lessonTitle("Bài 27: Khả năng & Sinh hoạt")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("窓から富士山が見えます。")
                                                        .exampleTranslation("Từ cửa sổ có thể nhìn thấy núi Phú Sĩ.")
                                                        .build(),

                                        // ===== BÀI 28: THÓI QUEN & SONG HÀNH (N4) =====
                                        Vocabulary.builder()
                                                        .word("売れます")
                                                        .hiragana("うれます")
                                                        .romaji("uremasu")
                                                        .meaningVi("Bán chạy, được tiêu thụ tốt")
                                                        .partOfSpeech("Động từ nhóm 2")
                                                        .topic("Mua bán")
                                                        .kanji("売 (Mại)")
                                                        .lessonNumber(28)
                                                        .lessonTitle("Bài 28: Thói quen & Song hành")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("このパンはとても人気があって、よく売れます。")
                                                        .exampleTranslation(
                                                                        "Bánh mì này rất được yêu thích nên bán rất chạy.")
                                                        .build(),
                                        Vocabulary.builder()
                                                        .word("選びます")
                                                        .hiragana("えらびます")
                                                        .romaji("erabimasu")
                                                        .meaningVi("Chọn lựa, tuyển chọn")
                                                        .partOfSpeech("Động từ nhóm 1")
                                                        .topic("Sinh hoạt")
                                                        .kanji("選 (Tuyển)")
                                                        .lessonNumber(28)
                                                        .lessonTitle("Bài 28: Thói quen & Song hành")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("メニューから好きな料理を選んでください。")
                                                        .exampleTranslation(
                                                                        "Xin mời chọn món ăn yêu thích từ thực đơn.")
                                                        .build(),
                                        Vocabulary.builder()
                                                        .word("通います")
                                                        .hiragana("かよいます")
                                                        .romaji("kayoimasu")
                                                        .meaningVi("Đi lại thường xuyên (đi làm, đi học)")
                                                        .partOfSpeech("Động từ nhóm 1")
                                                        .topic("Giao thông")
                                                        .kanji("通 (Thông)")
                                                        .lessonNumber(28)
                                                        .lessonTitle("Bài 28: Thói quen & Song hành")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("毎週末、日本語学校に通っています。")
                                                        .exampleTranslation(
                                                                        "Mỗi cuối tuần tôi đều đến trường học tiếng Nhật.")
                                                        .build(),

                                        // ===== BÀI 29: TRẠNG THÁI & TỰ ĐỘNG TỪ (N4) =====
                                        Vocabulary.builder()
                                                        .word("開きます")
                                                        .hiragana("あきます")
                                                        .romaji("akimasu")
                                                        .meaningVi("(Cửa) tự mở")
                                                        .partOfSpeech("Động từ nhóm 1")
                                                        .topic("Trạng thái")
                                                        .kanji("開 (Khai)")
                                                        .lessonNumber(29)
                                                        .lessonTitle("Bài 29: Trạng thái & Tự động từ")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("ドアが開いています。")
                                                        .exampleTranslation("Cánh cửa đang mở.")
                                                        .build(),
                                        Vocabulary.builder()
                                                        .word("閉まります")
                                                        .hiragana("しまります")
                                                        .romaji("shimarimasu")
                                                        .meaningVi("(Cửa) tự đóng")
                                                        .partOfSpeech("Động từ nhóm 1")
                                                        .topic("Trạng thái")
                                                        .kanji("閉 (Bế)")
                                                        .lessonNumber(29)
                                                        .lessonTitle("Bài 29: Trạng thái & Tự động từ")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("雨が降っているので、窓が閉まっています。")
                                                        .exampleTranslation("Vì trời đang mưa nên cửa sổ đang đóng.")
                                                        .build(),
                                        Vocabulary.builder()
                                                        .word("壊れます")
                                                        .hiragana("こわれます")
                                                        .romaji("kowaremasu")
                                                        .meaningVi("(Máy móc, đồ vật) bị hỏng")
                                                        .partOfSpeech("Động từ nhóm 2")
                                                        .topic("Hỏng hóc")
                                                        .kanji("壊 (Hoại)")
                                                        .lessonNumber(29)
                                                        .lessonTitle("Bài 29: Trạng thái & Tự động từ")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("このパソコンは壊れています。")
                                                        .exampleTranslation("Chiếc máy vi tính này đang bị hỏng.")
                                                        .build(),

                                        // ===== BÀI 30: DỰ ĐỊNH & CHUẨN BỊ (N4) =====
                                        Vocabulary.builder()
                                                        .word("飾ります")
                                                        .hiragana("かざります")
                                                        .romaji("kazarimasu")
                                                        .meaningVi("Trang trí, bày biện")
                                                        .partOfSpeech("Động từ nhóm 1")
                                                        .topic("Trang trí")
                                                        .kanji("飾 (Sức)")
                                                        .lessonNumber(30)
                                                        .lessonTitle("Bài 30: Dự định & Chuẩn bị")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("テーブルの上に花が飾ってあります。")
                                                        .exampleTranslation(
                                                                        "Trên bàn có cắm sẵn những bông hoa trang trí.")
                                                        .build(),
                                        Vocabulary.builder()
                                                        .word("戻します")
                                                        .hiragana("もどします")
                                                        .romaji("modoshimasu")
                                                        .meaningVi("Để lại chỗ cũ, trả lại")
                                                        .partOfSpeech("Động từ nhóm 1")
                                                        .topic("Sắp xếp")
                                                        .kanji("戻 (Lệ)")
                                                        .lessonNumber(30)
                                                        .lessonTitle("Bài 30: Dự định & Chuẩn bị")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("使った道具は元の場所に戻してください。")
                                                        .exampleTranslation(
                                                                        "Dụng cụ đã dùng xong xin hãy để lại chỗ cũ.")
                                                        .build());
                        vocabularyRepository.saveAll(n4Vocabs);
                        log.info("Đã nạp thành công {} từ vựng N4 theo bài học!", n4Vocabs.size());
                }
        }

        private void initGrammarData() {
                if (grammarRepository.count() == 0) {
                        log.info("Kho ngữ pháp trống. Đang tự động nạp dữ liệu ngữ pháp mẫu chia theo Bài học...");

                        List<Grammar> sampleGrammar = List.of(
                                        // ===== BÀI 1: CÂU KHẲNG ĐỊNH, PHỦ ĐỊNH CƠ BẢN =====
                                        Grammar.builder()
                                                        .title("N1 は N2 です")
                                                        .structure("N1 は + N2 です")
                                                        .meaningVi("N1 là N2 (Khẳng định lịch sự)")
                                                        .jlptLevel(Level.N5)
                                                        .topic("Khẳng định cơ bản")
                                                        .lessonNumber(1)
                                                        .lessonTitle("Bài 1: Khẳng định & Giới thiệu bản thân")
                                                        .explanation("Cấu trúc cơ bản nhất trong tiếng Nhật, dùng để xác định danh tính, nghề nghiệp, quốc tịch của chủ ngữ.")
                                                        .cautionNotes("Trợ từ は viết là 'ha' nhưng luôn đọc là 'wa'.")
                                                        .examples("• わたしは学生です。(Tôi là học sinh)\n• 田中さんは先生です。(Anh Tanaka là giáo viên)")
                                                        .build(),

                                        Grammar.builder()
                                                        .title("N1 は N2 じゃありません / ではありません")
                                                        .structure("N1 は + N2 じゃありません")
                                                        .meaningVi("N1 không phải là N2 (Phủ định lịch sự)")
                                                        .jlptLevel(Level.N5)
                                                        .topic("Phủ định cơ bản")
                                                        .lessonNumber(1)
                                                        .lessonTitle("Bài 1: Khẳng định & Giới thiệu bản thân")
                                                        .explanation("Thể phủ định của です. Trong văn nói hàng ngày thường dùng じゃありません, trong văn viết trang trọng dùng ではありません.")
                                                        .cautionNotes("Không dùng じゃありません với tính từ đuôi い.")
                                                        .examples("• わたしは医者じゃありません。(Tôi không phải là bác sĩ)\n• あの人は日本人ではありません。(Người đó không phải người Nhật)")
                                                        .build(),

                                        // ===== BÀI 2: ĐẠI TỪ CHỈ ĐỊNH =====
                                        Grammar.builder()
                                                        .title("これ / それ / あれ は N です")
                                                        .structure("これ/それ/あれ + は + N です")
                                                        .meaningVi("Cái này / Cái đó / Cái kia là N")
                                                        .jlptLevel(Level.N5)
                                                        .topic("Chỉ định đồ vật")
                                                        .lessonNumber(2)
                                                        .lessonTitle("Bài 2: Đồ vật & Sở hữu")
                                                        .explanation("これ: vật ở gần người nói. それ: vật ở gần người nghe. あれ: vật ở xa cả hai người.")
                                                        .cautionNotes("Sau これ/それ/あれ là trợ từ は, không đi trực tiếp với danh từ.")
                                                        .examples("• これはわたしの傘です。(Cái này là ô của tôi)\n• それは日本語の辞書です。(Cái đó là từ điển tiếng Nhật)")
                                                        .build(),

                                        // ===== BÀI 3: QUY TẮC & CHO PHÉP =====
                                        Grammar.builder()
                                                        .title("〜てはいけません")
                                                        .structure("V-て + はいけません")
                                                        .meaningVi("Không được làm... (Cấm đoán nhẹ nhàng, lịch sự)")
                                                        .jlptLevel(Level.N5)
                                                        .topic("Cấm đoán & Quy tắc")
                                                        .lessonNumber(3)
                                                        .lessonTitle("Bài 3: Thể Te, Quy tắc & Xin phép")
                                                        .explanation("Dùng khi thông báo quy tắc, nội quy cấm một hành vi nào đó ở nơi công cộng hoặc người trên nhắc nhở người dưới.")
                                                        .cautionNotes("Không dùng với cấp trên hoặc người lớn tuổi hơn vì mang tính áp đặt quy tắc.")
                                                        .examples("• ここで写真を撮ってはいけません。(Không được chụp ảnh ở đây)\n• テスト中に話してはいけません。(Trong giờ kiểm tra không được nói chuyện)")
                                                        .build(),

                                        Grammar.builder()
                                                        .title("〜てもいいです")
                                                        .structure("V-て + もいいです")
                                                        .meaningVi("Làm... cũng được / Có thể làm... (Cho phép)")
                                                        .jlptLevel(Level.N5)
                                                        .topic("Cho phép & Quyền lợi")
                                                        .lessonNumber(3)
                                                        .lessonTitle("Bài 3: Thể Te, Quy tắc & Xin phép")
                                                        .explanation("Dùng để cho phép đối phương làm gì, hoặc khi thêm trợ từ か thành câu hỏi xin phép: 〜てもいいですか (Tôi có thể... được không?).")
                                                        .cautionNotes("Khi trả lời đồng ý cho câu hỏi xin phép, có thể nói 'ええ、いいですよ'.")
                                                        .examples("• タバコを吸ってもいいですか。(Tôi có thể hút thuốc ở đây được không?)\n• この本を借りてもいいです。(Bạn có thể mượn cuốn sách này)")
                                                        .build(),

                                        // ===== BÀI 4: KINH NGHIỆM & LỜI KHUYÊN (N4) =====
                                        Grammar.builder()
                                                        .title("〜たことがあります")
                                                        .structure("V-た + ことがあります")
                                                        .meaningVi("Đã từng làm... (Nói về kinh nghiệm trong quá khứ)")
                                                        .jlptLevel(Level.N5)
                                                        .topic("Kinh nghiệm")
                                                        .lessonNumber(4)
                                                        .lessonTitle("Bài 4: Trải nghiệm & Lời khuyên")
                                                        .explanation("Dùng để biểu thị một hành động đã từng xảy ra như một trải nghiệm trong đời, không dùng cho các thói quen hàng ngày.")
                                                        .cautionNotes("Khác với thì quá khứ đơn thuần (V-ました). V-ました chỉ nói hành động xảy ra lúc nào, còn V-たことがあります nhấn mạnh việc từng có kinh nghiệm đó.")
                                                        .examples("• 富士山に登ったことがあります。(Tôi đã từng leo núi Phú Sĩ)\n• 寿司を食べたことがありません。(Tôi chưa từng ăn món Sushi bao giờ)")
                                                        .build(),

                                        Grammar.builder()
                                                        .title("〜ほうがいいです")
                                                        .structure("V-た / V-ない + ほうがいいです")
                                                        .meaningVi("Nên làm... / Không nên làm... (Lời khuyên)")
                                                        .jlptLevel(Level.N4)
                                                        .topic("Lời khuyên")
                                                        .lessonNumber(4)
                                                        .lessonTitle("Bài 4: Trải nghiệm & Lời khuyên")
                                                        .explanation("Dùng khi đưa ra lời khuyên cụ thể trong một tình huống nhất định cho đối phương.")
                                                        .cautionNotes("Khuyên nên làm thì chia thể V-た, khuyên không nên làm thì chia thể V-ない (chứ không dùng V-る).")
                                                        .examples("• 病院へ行ったほうがいいですよ。(Bạn nên đi bệnh viện khám đi nhé)\n• 夜遅くお酒を飲まないほうがいいです。(Không nên uống rượu bia quá khuya)")
                                                        .build());

                        grammarRepository.saveAll(sampleGrammar);
                        log.info("Đã nạp thành công {} điểm ngữ pháp mẫu chia theo bài học!", sampleGrammar.size());
                }

                // Tự động nạp ngữ pháp N4 theo bài học Minna II (Bài 26 -> Bài 30)
                if (grammarRepository.countByJlptLevel(Level.N4) == 0) {
                        log.info("Chưa có ngữ pháp N4. Đang tự động nạp ngữ pháp N4 theo bài học (Bài 26 - 30)...");
                        List<Grammar> n4Grammar = List.of(
                                        // ===== BÀI 26: MẪU CÂU 〜んです / 〜んですが (N4) =====
                                        Grammar.builder()
                                                        .title("〜んです / 〜んですが")
                                                        .structure("Thể thông thường (普通形) + んです / んですが")
                                                        .meaningVi("Giải thích lý do, xác nhận nguyên nhân hoặc mở đầu câu chuyện cần giúp đỡ")
                                                        .jlptLevel(Level.N4)
                                                        .topic("Giải thích & Nhấn mạnh")
                                                        .lessonNumber(26)
                                                        .lessonTitle("Bài 26: Giải thích lý do & Tâm sự")
                                                        .explanation("Dùng để nhấn mạnh lý do, giải thích cho một sự việc mà người nghe đang nhìn thấy hoặc thắc mắc. Khi dùng 〜んですが ở giữa câu là cách mở đầu câu chuyện một cách khéo léo để nhờ vả.")
                                                        .cautionNotes("Với Danh từ và Tính từ đuôi な ở thì hiện tại khẳng định, thêm な trước んです (Ví dụ: 暇なんです, 病気なんです).")
                                                        .examples("• どうして遅れたんですか。(Tại sao bạn lại đến muộn thế?)\n• バスが来なかったんです。(Vì xe buýt đã không tới ạ)\n• 日本語で手紙を書いたんですが、ちょっと見ていただけませんか。(Tôi đã viết thư bằng tiếng Nhật, bạn xem giúp tôi một chút được không?)")
                                                        .build(),
                                        Grammar.builder()
                                                        .title("V-ていただけませんか")
                                                        .structure("V-て + いただけませんか")
                                                        .meaningVi("Làm ơn... giúp tôi có được không? (Nhờ vả rất lịch sự)")
                                                        .jlptLevel(Level.N4)
                                                        .topic("Nhờ vả lịch sự")
                                                        .lessonNumber(26)
                                                        .lessonTitle("Bài 26: Giải thích lý do & Tâm sự")
                                                        .explanation("Mẫu câu nhờ vả có mức độ lịch sự cao hơn V-てください và V-てもらえませんか, thường dùng khi nhờ người trên hoặc người mới quen.")
                                                        .cautionNotes("Chỉ dùng khi người nói muốn người nghe làm hành động giúp mình.")
                                                        .examples("• コピー機の使い方が分からないんですが、教えていただけませんか。(Tôi không biết cách dùng máy photo, bạn chỉ giúp tôi được không?)")
                                                        .build(),

                                        // ===== BÀI 27: ĐỘNG TỪ THỂ KHẢ NĂNG (N4) =====
                                        Grammar.builder()
                                                        .title("Động từ thể khả năng (可能形)")
                                                        .structure("Nhóm 1: u → e + ます | Nhóm 2: bỏ る + られます | Nhóm 3: できます / こられます")
                                                        .meaningVi("Có thể làm... (Biểu thị năng lực hoặc điều kiện cho phép)")
                                                        .jlptLevel(Level.N4)
                                                        .topic("Khả năng")
                                                        .lessonNumber(27)
                                                        .lessonTitle("Bài 27: Thể khả năng & Điều kiện")
                                                        .explanation("Dùng để biểu thị khả năng của chủ thể hoặc hoàn cảnh cho phép thực hiện hành động. Trợ từ を của tân ngữ thông thường sẽ đổi thành が.")
                                                        .cautionNotes("Các động từ bản thân đã mang nghĩa khả năng như 分かる, 見える, 聞こえる không chia thể khả năng.")
                                                        .examples("• わたしは漢字が書けます。(Tôi có thể viết được chữ Hán)\n• この銀行でドルが両替できますか。(Ở ngân hàng này có thể đổi tiền đô la được không?)")
                                                        .build(),
                                        Grammar.builder()
                                                        .title("〜が見えます / 〜が聞こえます")
                                                        .structure("Danh từ + が + 見えます / 聞こえます")
                                                        .meaningVi("Nhìn thấy... / Nghe thấy... (Tự nhiên lọt vào mắt/tai)")
                                                        .jlptLevel(Level.N4)
                                                        .topic("Giác quan")
                                                        .lessonNumber(27)
                                                        .lessonTitle("Bài 27: Thể khả năng & Điều kiện")
                                                        .explanation("Phân biệt với 見られます (có thể xem có chủ đích, ví dụ xem phim ở rạp) và 聞けます (có thể nghe có chủ đích, ví dụ nghe nhạc). 見えます và 聞こえます là cảnh vật/âm thanh tự nhiên đập vào mắt và tai.")
                                                        .cautionNotes("Chỉ dùng trợ từ が, không dùng を.")
                                                        .examples("• ここから海が見えます。(Từ đây có thể nhìn thấy biển)\n• 隣の部屋から赤ちゃんの声が聞こえます。(Nghe thấy tiếng em bé từ phòng bên cạnh)")
                                                        .build(),

                                        // ===== BÀI 28: THÓI QUEN & SONG HÀNH (N4) =====
                                        Grammar.builder()
                                                        .title("V1-ながら V2 (Vừa làm... vừa làm...)")
                                                        .structure("V1-ます (bỏ ます) + ながら + V2")
                                                        .meaningVi("Vừa làm hành động 1 vừa làm hành động 2 cùng lúc")
                                                        .jlptLevel(Level.N4)
                                                        .topic("Song hành")
                                                        .lessonNumber(28)
                                                        .lessonTitle("Bài 28: Thói quen & Đa nhiệm")
                                                        .explanation("Biểu thị hai hành động xảy ra đồng thời. Hành động thứ hai (V2) là hành động chính cần tập trung.")
                                                        .cautionNotes("Cả hai hành động phải do cùng MỘT chủ ngữ thực hiện.")
                                                        .examples("• 音楽を聞きながら勉強します。(Tôi vừa nghe nhạc vừa học bài)\n• 運転しながら電話をかけてはいけません。(Không được vừa lái xe vừa gọi điện thoại)")
                                                        .build(),
                                        Grammar.builder()
                                                        .title("〜し、〜し (Liệt kê lý do)")
                                                        .structure("Thể thông thường (普通形) + し、...")
                                                        .meaningVi("Vừa... lại vừa... nên... (Liệt kê hai hay nhiều lý do)")
                                                        .jlptLevel(Level.N4)
                                                        .topic("Liệt kê lý do")
                                                        .lessonNumber(28)
                                                        .lessonTitle("Bài 28: Thói quen & Đa nhiệm")
                                                        .explanation("Dùng để nối các mệnh đề chỉ lý do, nguyên nhân tương đồng, đưa đến một kết luận ở vế sau.")
                                                        .cautionNotes("Với Tính từ đuôi な và Danh từ thì thêm だ trước し.")
                                                        .examples("• この店は値段も安いし、味も美味しいですから、いつも混んでいます。(Quán này giá vừa rẻ, vị lại ngon nên lúc nào cũng đông khách)")
                                                        .build(),

                                        // ===== BÀI 29: TRẠNG THÁI & TỰ ĐỘNG TỪ (N4) =====
                                        Grammar.builder()
                                                        .title("N が [Tự động từ] ています")
                                                        .structure("Danh từ + が + Tự động từ-ています")
                                                        .meaningVi("Cái N đang ở trạng thái... (Kết quả của một hành động tự xảy ra)")
                                                        .jlptLevel(Level.N4)
                                                        .topic("Trạng thái")
                                                        .lessonNumber(29)
                                                        .lessonTitle("Bài 29: Tự động từ & Trạng thái")
                                                        .explanation("Diễn tả trạng thái hiện tại của sự vật là kết quả còn lại sau một biến đổi hoặc sự cố nào đó.")
                                                        .cautionNotes("Chủ ngữ đi với trợ từ が, động từ phải là TỰ ĐỘNG TỪ (Ví dụ: ドアが開いています, chứ không phải 開けています).")
                                                        .examples("• 窓が割れています。(Cửa sổ đang bị vỡ)\n• 電気がついています。(Đèn đang sáng)")
                                                        .build(),
                                        Grammar.builder()
                                                        .title("V-てしまいました")
                                                        .structure("V-て + しまいました")
                                                        .meaningVi("Đã lỡ... làm mất rồi / Đã hoàn thành toàn bộ")
                                                        .jlptLevel(Level.N4)
                                                        .topic("Hối tiếc & Hoàn thành")
                                                        .lessonNumber(29)
                                                        .lessonTitle("Bài 29: Tự động từ & Trạng thái")
                                                        .explanation("Diễn tả tâm trạng tiếc nuối, hối hận khi xảy ra sự cố ngoài ý muốn, hoặc diễn tả việc gì đó đã được làm xong toàn bộ một cách trọn vẹn.")
                                                        .cautionNotes("Trong văn nói thân mật hàng ngày, てしまう biến thành ちゃう, でしまう biến thành じゃう.")
                                                        .examples("• パスポートをなくしてしまいました。(Tôi đã lỡ làm mất hộ chiếu mất rồi!)\n• この本を全部読んでしまいました。(Tôi đã đọc xong hết cuốn sách này rồi)")
                                                        .build(),

                                        // ===== BÀI 30: THA ĐỘNG TỪ & SỰ CHUẨN BỊ (N4) =====
                                        Grammar.builder()
                                                        .title("N が [Tha động từ] てあります")
                                                        .structure("Danh từ + が + Tha động từ-てあります")
                                                        .meaningVi("Cái N đang được... sẵn (Trạng thái có chủ đích của con người)")
                                                        .jlptLevel(Level.N4)
                                                        .topic("Chuẩn bị có chủ đích")
                                                        .lessonNumber(30)
                                                        .lessonTitle("Bài 30: Tha động từ & Sự chuẩn bị")
                                                        .explanation("Diễn tả trạng thái của đồ vật là kết quả của một hành động do con người cố ý thực hiện nhằm một mục đích nhất định.")
                                                        .cautionNotes("Đi với trợ từ が, động từ bắt buộc là THA ĐỘNG TỪ (Ví dụ: カレンダーに予定が書いてあります).")
                                                        .examples("• 壁にカレンダーがかけてあります。(Trên tường có treo sẵn một cuốn lịch)\n• 机の上にメモが置いてあります。(Trên bàn có để sẵn tờ giấy ghi chú)")
                                                        .build(),
                                        Grammar.builder()
                                                        .title("V-ておきます")
                                                        .structure("V-て + おきます")
                                                        .meaningVi("Làm sẵn... để chuẩn bị trước / Giữ nguyên hiện trạng")
                                                        .jlptLevel(Level.N4)
                                                        .topic("Chuẩn bị trước")
                                                        .lessonNumber(30)
                                                        .lessonTitle("Bài 30: Tha động từ & Sự chuẩn bị")
                                                        .explanation("1. Làm một việc gì trước để chuẩn bị cho lần sau. 2. Làm một việc cần thiết sau khi đã xong việc. 3. Giữ nguyên trạng thái sẵn có.")
                                                        .cautionNotes("Trong văn nói hàng ngày, ておきます thường rút gọn thành ときます (Ví dụ: 買っとく).")
                                                        .examples("• 旅行の前に切符を買っておきます。(Trước chuyến đi tôi sẽ mua sẵn vé tàu)\n• ハサミを使ったら、元の場所に戻しておいてください。(Dùng kéo xong hãy để sẵn lại chỗ cũ nhé)")
                                                        .build());
                        grammarRepository.saveAll(n4Grammar);
                        log.info("Đã nạp thành công {} điểm ngữ pháp N4 theo bài học!", n4Grammar.size());
                }
        }

        private void initKanjiData() {
                if (kanjiRepository.count() == 0) {
                        log.info("Kho Kanji trống. Đang tự động nạp dữ liệu chữ Hán mẫu chia theo Bài học...");

                        List<Kanji> sampleKanji = List.of(
                                        // ===== BÀI 1: CHỮ SỐ CƠ BẢN =====
                                        Kanji.builder()
                                                        .kanji_char("一")
                                                        .hanViet("NHẤT")
                                                        .onyomi("イチ (ichi), イツ (itsu)")
                                                        .kunyomi("ひと (hito), ひとつ (hitotsu)")
                                                        .meaningVi("Số một, một mình, đứng đầu")
                                                        .radical("一 (Nhất)")
                                                        .strokeCount(1)
                                                        .lessonNumber(1)
                                                        .lessonTitle("Bài 1: Chữ số cơ bản")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("一人で旅行に行きます。")
                                                        .exampleTranslation("Tôi đi du lịch một mình.")
                                                        .build(),

                                        Kanji.builder()
                                                        .kanji_char("二")
                                                        .hanViet("NHỊ")
                                                        .onyomi("ニ (ni), ジ (ji)")
                                                        .kunyomi("ふた (futa), ふたつ (futatsu)")
                                                        .meaningVi("Số hai, thứ hai, lặp lại")
                                                        .radical("二 (Nhị)")
                                                        .strokeCount(2)
                                                        .lessonNumber(1)
                                                        .lessonTitle("Bài 1: Chữ số cơ bản")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("リンゴを二つ買いました。")
                                                        .exampleTranslation("Tôi đã mua hai quả táo.")
                                                        .build(),

                                        Kanji.builder()
                                                        .kanji_char("三")
                                                        .hanViet("TAM")
                                                        .onyomi("サン (san)")
                                                        .kunyomi("み (mi), みつ (mitsu), みっつ (mittsu)")
                                                        .meaningVi("Số ba, thứ ba")
                                                        .radical("一 (Nhất)")
                                                        .strokeCount(3)
                                                        .lessonNumber(1)
                                                        .lessonTitle("Bài 1: Chữ số cơ bản")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("三月は桜の季節です。")
                                                        .exampleTranslation("Tháng ba là mùa hoa anh đào nở.")
                                                        .build(),

                                        // ===== BÀI 2: THỜI GIAN & THIÊN NHIÊN =====
                                        Kanji.builder()
                                                        .kanji_char("日")
                                                        .hanViet("NHẬT")
                                                        .onyomi("ニチ (nichi), ジツ (jitsu)")
                                                        .kunyomi("ひ (hi), び (bi), か (ka)")
                                                        .meaningVi("Mặt trời, ngày, nước Nhật")
                                                        .radical("日 (Nhật)")
                                                        .strokeCount(4)
                                                        .lessonNumber(2)
                                                        .lessonTitle("Bài 2: Thời gian & Thiên nhiên")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("日曜日が好きです。")
                                                        .exampleTranslation("Tôi rất thích ngày chủ nhật.")
                                                        .build(),

                                        Kanji.builder()
                                                        .kanji_char("月")
                                                        .hanViet("NGUYỆT")
                                                        .onyomi("ゲツ (getsu), ガツ (gatsu)")
                                                        .kunyomi("つき (tsuki)")
                                                        .meaningVi("Mặt trăng, tháng")
                                                        .radical("月 (Nguyệt)")
                                                        .strokeCount(4)
                                                        .lessonNumber(2)
                                                        .lessonTitle("Bài 2: Thời gian & Thiên nhiên")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("今夜の月はとても綺麗です。")
                                                        .exampleTranslation("Mặt trăng tối nay thật là đẹp.")
                                                        .build(),

                                        Kanji.builder()
                                                        .kanji_char("山")
                                                        .hanViet("SƠN / SAN")
                                                        .onyomi("サン (san), セン (sen)")
                                                        .kunyomi("やま (yama)")
                                                        .meaningVi("Núi, ngọn núi")
                                                        .radical("山 (Sơn)")
                                                        .strokeCount(3)
                                                        .lessonNumber(2)
                                                        .lessonTitle("Bài 2: Thời gian & Thiên nhiên")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("休日に山へ登ります。")
                                                        .exampleTranslation("Tôi đi leo núi vào ngày nghỉ.")
                                                        .build(),

                                        // ===== BÀI 3: CON NGƯỜI & HÀNH ĐỘNG =====
                                        Kanji.builder()
                                                        .kanji_char("人")
                                                        .hanViet("NHÂN")
                                                        .onyomi("ジン (jin), ニン (nin)")
                                                        .kunyomi("ひと (hito)")
                                                        .meaningVi("Con người, người")
                                                        .radical("人 (Nhân)")
                                                        .strokeCount(2)
                                                        .lessonNumber(3)
                                                        .lessonTitle("Bài 3: Con người & Hành động")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("あの人はベトナム人です。")
                                                        .exampleTranslation("Người kia là người Việt Nam.")
                                                        .build(),

                                        Kanji.builder()
                                                        .kanji_char("食")
                                                        .hanViet("THỰC")
                                                        .onyomi("ショク (shoku), ジキ (jiki)")
                                                        .kunyomi("た・べる (taberu), く・う (kuu)")
                                                        .meaningVi("Ăn, thức ăn, ẩm thực")
                                                        .radical("食 (Thực)")
                                                        .strokeCount(9)
                                                        .lessonNumber(3)
                                                        .lessonTitle("Bài 3: Con người & Hành động")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("日本料理を毎日食べます。")
                                                        .exampleTranslation("Tôi ăn món Nhật mỗi ngày.")
                                                        .build(),

                                        Kanji.builder()
                                                        .kanji_char("生")
                                                        .hanViet("SINH")
                                                        .onyomi("セイ (sei), ショウ (shou)")
                                                        .kunyomi("い・きる (ikiru), う・まれる (umareru)")
                                                        .meaningVi("Sống, sinh sôi, học trò")
                                                        .radical("生 (Sinh)")
                                                        .strokeCount(5)
                                                        .lessonNumber(3)
                                                        .lessonTitle("Bài 3: Con người & Hành động")
                                                        .jlptLevel(Level.N5)
                                                        .exampleSentence("先生はいつも元気です。")
                                                        .exampleTranslation(
                                                                        "Thầy giáo lúc nào cũng tràn đầy năng lượng.")
                                                        .build());

                        kanjiRepository.saveAll(sampleKanji);
                        log.info("Đã nạp thành công {} chữ Kanji mẫu chia theo bài học!", sampleKanji.size());
                }

                // Tự động nạp Kanji N4 chia theo bài học (Bài 1 -> Bài 5)
                if (kanjiRepository.countByJlptLevel(Level.N4) == 0) {
                        log.info("Chưa có Kanji N4. Đang tự động nạp Kanji N4 chia theo bài học (Bài 1 - 5)...");
                        List<Kanji> n4Kanji = List.of(
                                        // ===== BÀI 1: GIAO THÔNG & ĐỊA ĐIỂM (N4) =====
                                        Kanji.builder()
                                                        .kanji_char("駅")
                                                        .hanViet("DỊCH")
                                                        .onyomi("エキ (eki)")
                                                        .kunyomi("-")
                                                        .meaningVi("Nhà ga xe điện")
                                                        .radical("馬 (Mã)")
                                                        .strokeCount(14)
                                                        .lessonNumber(1)
                                                        .lessonTitle("Bài 1: Giao thông & Nơi chốn")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("駅の前で友達と待ち合わせます。")
                                                        .exampleTranslation("Tôi hẹn gặp bạn ở trước nhà ga.")
                                                        .build(),
                                        Kanji.builder()
                                                        .kanji_char("車")
                                                        .hanViet("XA")
                                                        .onyomi("シャ (sha)")
                                                        .kunyomi("くるま (kuruma)")
                                                        .meaningVi("Xe hơi, xe cộ")
                                                        .radical("車 (Xa)")
                                                        .strokeCount(7)
                                                        .lessonNumber(1)
                                                        .lessonTitle("Bài 1: Giao thông & Nơi chốn")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("新しい車を買いました。")
                                                        .exampleTranslation("Tôi vừa mới mua chiếc xe hơi mới.")
                                                        .build(),
                                        Kanji.builder()
                                                        .kanji_char("道")
                                                        .hanViet("ĐẠO")
                                                        .onyomi("ドウ (dou)")
                                                        .kunyomi("みち (michi)")
                                                        .meaningVi("Con đường, lối đi")
                                                        .radical("辶 (Sước)")
                                                        .strokeCount(12)
                                                        .lessonNumber(1)
                                                        .lessonTitle("Bài 1: Giao thông & Nơi chốn")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("この道を真っ直ぐ行くと駅に着きます。")
                                                        .exampleTranslation("Đi thẳng con đường này sẽ đến nhà ga.")
                                                        .build(),

                                        // ===== BÀI 2: GIA ĐÌNH & THÂN NHÂN (N4) =====
                                        Kanji.builder()
                                                        .kanji_char("父")
                                                        .hanViet("PHỤ")
                                                        .onyomi("フ (fu)")
                                                        .kunyomi("ちち (chichi), とう (tou)")
                                                        .meaningVi("Bố, người cha")
                                                        .radical("父 (Phụ)")
                                                        .strokeCount(4)
                                                        .lessonNumber(2)
                                                        .lessonTitle("Bài 2: Gia đình & Thân nhân")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("父は毎朝早く会社へ行きます。")
                                                        .exampleTranslation("Bố tôi mỗi sáng đều đến công ty rất sớm.")
                                                        .build(),
                                        Kanji.builder()
                                                        .kanji_char("母")
                                                        .hanViet("MẪU")
                                                        .onyomi("ボ (bo)")
                                                        .kunyomi("はは (haha), かあ (kaa)")
                                                        .meaningVi("Mẹ, mẫu thân")
                                                        .radical("毋 (Vô/Mẫu)")
                                                        .strokeCount(5)
                                                        .lessonNumber(2)
                                                        .lessonTitle("Bài 2: Gia đình & Thân nhân")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("母の手料理はとても美味しいです。")
                                                        .exampleTranslation("Món mẹ tôi nấu thật sự rất ngon.")
                                                        .build(),
                                        Kanji.builder()
                                                        .kanji_char("兄")
                                                        .hanViet("HUYNH")
                                                        .onyomi("ケイ (kei), キョウ (kyou)")
                                                        .kunyomi("あに (ani), にい (nii)")
                                                        .meaningVi("Anh trai")
                                                        .radical("儿 (Nhi)")
                                                        .strokeCount(5)
                                                        .lessonNumber(2)
                                                        .lessonTitle("Bài 2: Gia đình & Thân nhân")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("兄は東京の大学に通っています。")
                                                        .exampleTranslation(
                                                                        "Anh trai tôi đang theo học đại học ở Tokyo.")
                                                        .build(),

                                        // ===== BÀI 3: THỜI TIẾT & BỐN MÙA (N4) =====
                                        Kanji.builder()
                                                        .kanji_char("春")
                                                        .hanViet("XUÂN")
                                                        .onyomi("シュン (shun)")
                                                        .kunyomi("はる (haru)")
                                                        .meaningVi("Mùa xuân")
                                                        .radical("日 (Nhật)")
                                                        .strokeCount(9)
                                                        .lessonNumber(3)
                                                        .lessonTitle("Bài 3: Thời tiết & Bốn mùa")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("春になると桜が咲きます。")
                                                        .exampleTranslation("Khi mùa xuân đến hoa anh đào sẽ nở rộ.")
                                                        .build(),
                                        Kanji.builder()
                                                        .kanji_char("夏")
                                                        .hanViet("HẠ")
                                                        .onyomi("カ (ka), ゲ (ge)")
                                                        .kunyomi("なつ (natsu)")
                                                        .meaningVi("Mùa hè")
                                                        .radical("夂 (Tuy)")
                                                        .strokeCount(10)
                                                        .lessonNumber(3)
                                                        .lessonTitle("Bài 3: Thời tiết & Bốn mùa")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("日本の夏はとても暑いです。")
                                                        .exampleTranslation("Mùa hè ở Nhật Bản rất oi bức.")
                                                        .build(),
                                        Kanji.builder()
                                                        .kanji_char("雨")
                                                        .hanViet("VŨ")
                                                        .onyomi("ウ (u)")
                                                        .kunyomi("あめ (ame), あま (ama)")
                                                        .meaningVi("Cơn mưa, hạt mưa")
                                                        .radical("雨 (Vũ)")
                                                        .strokeCount(8)
                                                        .lessonNumber(3)
                                                        .lessonTitle("Bài 3: Thời tiết & Bốn mùa")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("午後は雨が降るでしょう。")
                                                        .exampleTranslation("Buổi chiều có lẽ trời sẽ mưa.")
                                                        .build(),

                                        // ===== BÀI 4: TÍNH CHẤT & MÀU SẮC (N4) =====
                                        Kanji.builder()
                                                        .kanji_char("新")
                                                        .hanViet("TÂN")
                                                        .onyomi("シン (shin)")
                                                        .kunyomi("あたら・しい (atarashii), あら・た (arata)")
                                                        .meaningVi("Mới mẻ, tươi mới")
                                                        .radical("斤 (Cân)")
                                                        .strokeCount(13)
                                                        .lessonNumber(4)
                                                        .lessonTitle("Bài 4: Tính chất & Màu sắc")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("新しい携帯電話を買いました。")
                                                        .exampleTranslation("Tôi đã mua điện thoại di động mới.")
                                                        .build(),
                                        Kanji.builder()
                                                        .kanji_char("白")
                                                        .hanViet("BẠCH")
                                                        .onyomi("ハク (haku), ビャク (byaku)")
                                                        .kunyomi("しろ (shiro), しろ・い (shiroi)")
                                                        .meaningVi("Màu trắng, trong sáng")
                                                        .radical("白 (Bạch)")
                                                        .strokeCount(5)
                                                        .lessonNumber(4)
                                                        .lessonTitle("Bài 4: Tính chất & Màu sắc")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("白いシャツを着ています。")
                                                        .exampleTranslation("Tôi đang mặc chiếc áo sơ mi trắng.")
                                                        .build(),

                                        // ===== BÀI 5: CÔNG VIỆC & HOẠT ĐỘNG (N4) =====
                                        Kanji.builder()
                                                        .kanji_char("作")
                                                        .hanViet("TÁC")
                                                        .onyomi("サク (saku), サ (sa)")
                                                        .kunyomi("つく・る (tsukuru)")
                                                        .meaningVi("Làm ra, chế tạo, sáng tác")
                                                        .radical("亻 (Nhân đứng)")
                                                        .strokeCount(7)
                                                        .lessonNumber(5)
                                                        .lessonTitle("Bài 5: Công việc & Hoạt động")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("晩ご飯に美味しいカレーを作りました。")
                                                        .exampleTranslation(
                                                                        "Tôi đã nấu món cà ri rất ngon cho bữa tối.")
                                                        .build(),
                                        Kanji.builder()
                                                        .kanji_char("使")
                                                        .hanViet("SỬ")
                                                        .onyomi("シ (shi)")
                                                        .kunyomi("つか・う (tsukau)")
                                                        .meaningVi("Dùng, sử dụng")
                                                        .radical("亻 (Nhân đứng)")
                                                        .strokeCount(8)
                                                        .lessonNumber(5)
                                                        .lessonTitle("Bài 5: Công việc & Hoạt động")
                                                        .jlptLevel(Level.N4)
                                                        .exampleSentence("辞書を使って日本語を調べます。")
                                                        .exampleTranslation("Sử dụng từ điển để tra cứu tiếng Nhật.")
                                                        .build());
                        kanjiRepository.saveAll(n4Kanji);
                        log.info("Đã nạp thành công {} chữ Kanji N4 theo bài học!", n4Kanji.size());
                }
        }

        private void initReadingData() {
                if (readingPassageRepository.count() > 0) {
                        return;
                }

                log.info("Kho bài đọc hiểu trống. Đang tự động nạp dữ liệu bài đọc hiểu Dokkai N5...");

                List<ReadingPassage> passages = new ArrayList<>();

                // ===== BÀI ĐỌC 1: NGÀY CHỦ NHẬT CỦA TANAKA =====
                ReadingPassage p1 = ReadingPassage.builder()
                                .titleJa("たなかさんの 日曜日")
                                .titleVi("Ngày chủ nhật của anh Tanaka")
                                .jlptLevel(Level.N5)
                                .topic("Sinh hoạt hàng ngày")
                                .estimatedMinutes(5)
                                .viewsCount(28)
                                .contentJa("たなかさんは 日本人です。東京の 会社で 働いています。日曜日、たなかさんは 朝 ８時に 起きます。朝ごはんを 食べて、コーヒーを 飲みます。それから、公園へ 行って、散歩を します。午後は 部屋で 日本語の本を 読みます。晩ごはんは 友達と 一緒に レストランで 寿司を 食べます。たなかさんの 日曜日は とても 楽しいです。")
                                .contentFurigana(
                                                "<ruby>田中<rt>たなか</rt></ruby>さんは <ruby>日本人<rt>にほんじん</rt></ruby>です。<ruby>東京<rt>とうきょう</rt></ruby>の <ruby>会社<rt>かいしゃ</rt></ruby>で <ruby>働<rt>はたら</rt></ruby>いています。<ruby>日曜日<rt>にちようび</rt></ruby>、田中さんは <ruby>朝<rt>あさ</rt></ruby> ８<ruby>時<rt>じ</rt></ruby>に <ruby>起<rt>お</rt></ruby>きます。<ruby>朝<rt>あさ</rt></ruby>ごはんを <ruby>食<rt>た</rt></ruby>べて、コーヒーを <ruby>飲<rt>の</rt></ruby>みます。それから、<ruby>公園<rt>こうえん</rt></ruby>へ <ruby>行<rt>い</rt></ruby>って、<ruby>散歩<rt>さんぽ</rt></ruby>を します。<ruby>午後<rt>ごご</rt></ruby>は <ruby>部屋<rt>へや</rt></ruby>で <ruby>日本語<rt>にほんご</rt></ruby>の <ruby>本<rt>ほん</rt></ruby>を <ruby>読<rt>よ</rt></ruby>みます。<ruby>晩<rt>ばん</rt></ruby>ごはんは <ruby>友達<rt>ともだち</rt></ruby>と <ruby>一緒<rt>いっしょ</rt></ruby>に レストランで <ruby>寿司<rt>すし</rt></ruby>を <ruby>食<rt>た</rt></ruby>べます。田中さんの 日曜日は とても <ruby>楽<rt>たの</rt></ruby>しいです。")
                                .translationVi("Anh Tanaka là người Nhật Bản. Anh ấy đang làm việc tại một công ty ở Tokyo. Vào ngày chủ nhật, anh Tanaka thức dậy lúc 8 giờ sáng. Anh ăn sáng và uống cà phê. Sau đó, anh ấy đi đến công viên và đi dạo. Buổi chiều, anh đọc sách tiếng Nhật trong phòng. Bữa tối, anh cùng bạn bè ăn sushi ở một nhà hàng. Ngày chủ nhật của anh Tanaka rất vui vẻ.")
                                .questions(new ArrayList<>())
                                .build();

                p1.getQuestions().add(ReadingQuestion.builder()
                                .readingPassage(p1)
                                .questionNumber(1)
                                .questionText("たなかさんは 日曜日 朝 何時に 起きますか。")
                                .optionA("７時")
                                .optionB("８時")
                                .optionC("９時")
                                .optionD("６時")
                                .correctOption("B")
                                .evidenceSentence("日曜日、たなかさんは 朝 ８時に 起きます。")
                                .explanation("Trong bài đọc nêu rõ: '日曜日、たなかさんは 朝 ８時に 起きます' (Chủ nhật, anh Tanaka thức dậy lúc 8 giờ sáng).")
                                .build());

                p1.getQuestions().add(ReadingQuestion.builder()
                                .readingPassage(p1)
                                .questionNumber(2)
                                .questionText("たなかさんは 午後 部屋で 何を しますか。")
                                .optionA("公園で 散歩を します")
                                .optionB("日本語の 本を 読みます")
                                .optionC("会社で 働きます")
                                .optionD("コーヒーを 作ります")
                                .correctOption("B")
                                .evidenceSentence("午後は 部屋で 日本語の本を 読みます。")
                                .explanation("Câu '午後は 部屋で 日本語の本を 読みます' cho thấy buổi chiều anh Tanaka đọc sách trong phòng.")
                                .build());

                p1.getQuestions().add(ReadingQuestion.builder()
                                .readingPassage(p1)
                                .questionNumber(3)
                                .questionText("晩ごはんについて 正しいものは どれですか。")
                                .optionA("一人で 部屋で 食べます")
                                .optionB("友達と 一緒に レストランで 寿司を 食べます")
                                .optionC("朝ごはんと 同じものを 食べます")
                                .optionD("会社の 人と 食べます")
                                .correctOption("B")
                                .evidenceSentence("晩ごはんは 友達と 一緒に レストランで 寿司を 食べます。")
                                .explanation("Câu trích dẫn khẳng định anh Tanaka cùng bạn bè ăn sushi ở nhà hàng vào bữa tối.")
                                .build());

                passages.add(p1);

                // ===== BÀI ĐỌC 2: ĐI KYOTO BẰNG SHINKANSEN =====
                ReadingPassage p2 = ReadingPassage.builder()
                                .titleJa("新幹線で 京都へ")
                                .titleVi("Đi Kyoto bằng tàu Shinkansen")
                                .jlptLevel(Level.N5)
                                .topic("Du lịch & Đi lại")
                                .estimatedMinutes(6)
                                .viewsCount(42)
                                .contentJa("先週の 土曜日、マイさんは 友達の リンさんと 一緒に 京都へ 行きました。東京駅から 新幹線に 乗りました。新幹線は とても 速くて、きれいです。２時間半で 京都に 着きました。京都で 有名な 金閣寺と 清水寺を 見ました。天気が よくて、写真も たくさん 撮りました。夕方、お土産に 八ツ橋という お菓子を 買いました。とても 素晴らしい 旅行でした。")
                                .contentFurigana(
                                                "<ruby>先週<rt>せんしゅう</rt></ruby>の <ruby>土曜日<rt>どようび</rt></ruby>、マイさんは <ruby>友達<rt>ともだち</rt></ruby>の リンさんと <ruby>一緒<rt>いっしょ</rt></ruby>に <ruby>京都<rt>きょうと</rt></ruby>へ <ruby>行<rt>い</rt></ruby>きました。<ruby>東京駅<rt>とうきょうえき</rt></ruby>から <ruby>新幹線<rt>しんかんせん</rt></ruby>に <ruby>乗<rt>の</rt></ruby>りました。新幹線は とても <ruby>速<rt>はや</rt></ruby>くて、きれいです。２<ruby>時間半<rt>じかんはん</rt></ruby>で 京都に <ruby>着<rt>つ</rt></ruby>きました。京都で <ruby>有名<rt>ゆうめい</rt></ruby>な <ruby>金閣寺<rt>きんかくじ</rt></ruby>と <ruby>清水寺<rt>きよみずでら</rt></ruby>を <ruby>見<rt>み</rt></ruby>ました。<ruby>天気<rt>てんき</rt></ruby>が よくて、<ruby>写真<rt>しゃしん</rt></ruby>も たくさん <ruby>撮<rt>と</rt></ruby>りました。<ruby>夕方<rt>ゆうがた</rt></ruby>、お<ruby>土産<rt>みやげ</rt></ruby>に <ruby>八ツ橋<rt>やつはし</rt></ruby>という お<ruby>菓子<rt>かし</rt></ruby>を <ruby>買<rt>か</rt></ruby>いました。とても <ruby>素晴<rt>すば</rt></ruby>らしい <ruby>旅行<rt>りょこう</rt></ruby>でした。")
                                .translationVi("Thứ Bảy tuần trước, bạn Mai đã cùng bạn Linh đi đến Kyoto. Họ lên tàu Shinkansen từ ga Tokyo. Tàu Shinkansen rất nhanh và sạch sẽ. Mất 2 tiếng rưỡi là đến Kyoto. Ở Kyoto, họ đã tham quan chùa Kinkakuji (Chùa Vàng) và chùa Kiyomizudera nổi tiếng. Thời tiết đẹp và họ đã chụp rất nhiều ảnh. Buổi chiều tối, họ đã mua một loại bánh kẹo tên là Yatsuhashi làm quà lưu niệm. Đó là một chuyến du lịch vô cùng tuyệt vời.")
                                .questions(new ArrayList<>())
                                .build();

                p2.getQuestions().add(ReadingQuestion.builder()
                                .readingPassage(p2)
                                .questionNumber(1)
                                .questionText("マイさんは 何で 京都へ 行きましたか。")
                                .optionA("バス")
                                .optionB("飛行機")
                                .optionC("新幹線")
                                .optionD("自転車")
                                .correctOption("C")
                                .evidenceSentence("東京駅から 新幹線に 乗りました。")
                                .explanation("Bài đọc chỉ rõ hai bạn di chuyển bằng tàu cao tốc Shinkansen xuất phát từ ga Tokyo.")
                                .build());

                p2.getQuestions().add(ReadingQuestion.builder()
                                .readingPassage(p2)
                                .questionNumber(2)
                                .questionText("東京駅から 京都まで どのくらい かかりましたか。")
                                .optionA("１時間")
                                .optionB("２時間半")
                                .optionC("３時間半")
                                .optionD("半日")
                                .correctOption("B")
                                .evidenceSentence("２時間半で 京都に 着きました。")
                                .explanation("Cụm từ '２時間半で 京都に 着きました' chứng minh thời gian đi tàu là 2 tiếng rưỡi.")
                                .build());

                p2.getQuestions().add(ReadingQuestion.builder()
                                .readingPassage(p2)
                                .questionNumber(3)
                                .questionText("マイさんは 夕方 何を 買いましたか。")
                                .optionA("カメラ")
                                .optionB("お土産の お菓子（八ツ橋）")
                                .optionC("お寺の 切符")
                                .optionD("着物")
                                .correctOption("B")
                                .evidenceSentence("夕方、お土産に 八ツ橋という お菓子を 買いました。")
                                .explanation("Mai đã mua bánh kẹo truyền thống Yatsuhashi để làm quà lưu niệm.")
                                .build());

                passages.add(p2);

                // ===== BÀI ĐỌC 3: QUY TẮC BÀN ĂN CỦA NGƯỜI NHẬT =====
                ReadingPassage p3 = ReadingPassage.builder()
                                .titleJa("日本の 食事の マナー")
                                .titleVi("Quy tắc trên bàn ăn của người Nhật")
                                .jlptLevel(Level.N5)
                                .topic("Văn hóa & Đời sống")
                                .estimatedMinutes(6)
                                .viewsCount(35)
                                .contentJa("日本では 食事を 始める 前に「いただきます」と 言います。これは 料理を作った 人や 命に 感謝する 言葉です。そして、食事が 終わった 後は「ごちそうさまでした」と 言います。また、箸の 使い方にも ルールが あります。箸で 料理を 刺しては いけません。箸から 箸へ 食べ物を 渡すことも してはいけません。日本の 食事の マナーを 知ると、もっと 美味しく ごはんを 食べることが できます。")
                                .contentFurigana(
                                                "<ruby>日本<rt>にほん</rt></ruby>では <ruby>食事<rt>しょくじ</rt></ruby>を <ruby>始<rt>はじ</rt></ruby>める <ruby>前<rt>まえ</rt></ruby>に「いただきます」と <ruby>言<rt>い</rt></ruby>います。これは <ruby>料理<rt>りょうり</rt></ruby>を <ruby>作<rt>つく</rt></ruby>った <ruby>人<rt>ひと</rt></ruby>や <ruby>命<rt>いのち</rt></ruby>に <ruby>感謝<rt>かんしゃ</rt></ruby>する <ruby>言葉<rt>ことば</rt></ruby>です。そして、食事が <ruby>終<rt>お</rt></ruby>わった <ruby>後<rt>あと</rt></ruby>は「ごちそうさまでした」と 言います。また、<ruby>箸<rt>はし</rt></ruby>の <ruby>使<rt>つか</rt></ruby>い<ruby>方<rt>かた</rt></ruby>にも ルールが あります。箸で 料理を <ruby>刺<rt>さ</rt></ruby>しては いけません。箸から 箸へ <ruby>食<rt>た</rt></ruby>べ<ruby>物<rt>もの</rt></ruby>を <ruby>渡<rt>わた</rt></ruby>すことも してはいけません。日本の 食事の マナーを <ruby>知<rt>し</rt></ruby>ると、もっと <ruby>美味<rt>おい</rt></ruby>しく ごはんを 食べることが できます。")
                                .translationVi("Ở Nhật Bản, trước khi bắt đầu ăn cơm, người ta nói 'Itadakimasu'. Đây là lời cảm ơn gửi tới người đã nấu món ăn và cảm tạ sinh mệnh thức ăn. Và sau khi dùng bữa xong, họ sẽ nói 'Gochisousama deshita'. Ngoài ra, cách dùng đũa cũng có các quy tắc. Bạn không được dùng đũa để xiên thức ăn. Việc gắp thức ăn từ đũa sang đũa cũng tuyệt đối không được làm. Khi hiểu biết về văn hóa bàn ăn Nhật Bản, bạn sẽ thưởng thức bữa ăn ngon miệng hơn nhiều.")
                                .questions(new ArrayList<>())
                                .build();

                p3.getQuestions().add(ReadingQuestion.builder()
                                .readingPassage(p3)
                                .questionNumber(1)
                                .questionText("日本では 食事を 始める 前に 何と 言いますか。")
                                .optionA("ごちそうさまでした")
                                .optionB("いただきます")
                                .optionC("いってきます")
                                .optionD("おやすみなさい")
                                .correctOption("B")
                                .evidenceSentence("日本では 食事を 始める 前に「いただきます」と 言います。")
                                .explanation("Trước khi dùng bữa, người Nhật nói 'いただきます' (Itadakimasu) để bày tỏ lòng biết ơn.")
                                .build());

                p3.getQuestions().add(ReadingQuestion.builder()
                                .readingPassage(p3)
                                .questionNumber(2)
                                .questionText("箸の 使い方で してはいけないことは どれですか。")
                                .optionA("料理を 刺すこと")
                                .optionB("右手で 箸を 持つこと")
                                .optionC("箸で ごはんを 食べること")
                                .optionD("魚を 食べること")
                                .correctOption("A")
                                .evidenceSentence("箸で 料理を 刺しては いけません。")
                                .explanation("Dùng đũa xiên qua thức ăn là hành vi cấm kỵ trong văn hóa ẩm thực Nhật Bản.")
                                .build());

                p3.getQuestions().add(ReadingQuestion.builder()
                                .readingPassage(p3)
                                .questionNumber(3)
                                .questionText("「いただきます」は どんな 意味ですか。")
                                .optionA("お腹が すいたという 意味")
                                .optionB("料理を 作った人や 命に 感謝する 言葉")
                                .optionC("料理が 美味しくないという 意味")
                                .optionD("早く 帰りたいという 意味")
                                .correctOption("B")
                                .evidenceSentence("これは 料理を作った 人や 命に 感謝する 言葉です。")
                                .explanation("Đoạn văn giải thích rõ câu 'いただきます' là lời cảm tạ người nấu và sinh mệnh vạn vật.")
                                .build());

                passages.add(p3);

                readingPassageRepository.saveAll(passages);
                log.info("Đã nạp thành công {} bài đọc hiểu Dokkai N5 kèm câu hỏi và lời giải chi tiết!",
                                passages.size());
        }
}
