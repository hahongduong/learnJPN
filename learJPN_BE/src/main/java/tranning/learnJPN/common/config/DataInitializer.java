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

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;

import java.io.IOException;
import java.io.InputStream;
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

        /*
         * Dữ liệu học N5–N3 nằm trong src/main/resources/seed/*.json:
         *  - N5 (bài 1–25) và N4 (bài 26–50): theo giáo trình Minna no Nihongo
         *  - N3: ngữ pháp theo nhóm chức năng (kiểu Shin Kanzen Master), từ vựng theo Unit/từ loại (kiểu Mimikara Oboeru)
         * Chỉ nạp khi bảng tương ứng đang trống.
         */
        private static final ObjectMapper SEED_MAPPER = new ObjectMapper()
                        .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

        private <T> List<T> readSeed(String file, Class<T> type) {
                try (InputStream in = new ClassPathResource("seed/" + file).getInputStream()) {
                        return SEED_MAPPER.readValue(in,
                                        SEED_MAPPER.getTypeFactory().constructCollectionType(List.class, type));
                } catch (IOException e) {
                        throw new IllegalStateException("Không đọc được file seed/" + file, e);
                }
        }

        private void initVocabularyData() {
                if (vocabularyRepository.count() == 0) {
                        List<Vocabulary> items = readSeed("vocabulary.json", Vocabulary.class);
                        vocabularyRepository.saveAll(items);
                        log.info("Đã nạp {} từ vựng N5–N3", items.size());
                }
        }

        private void initGrammarData() {
                if (grammarRepository.count() == 0) {
                        List<Grammar> items = readSeed("grammar.json", Grammar.class);
                        grammarRepository.saveAll(items);
                        log.info("Đã nạp {} mẫu ngữ pháp N5–N3", items.size());
                }
        }

        private void initKanjiData() {
                if (kanjiRepository.count() == 0) {
                        List<Kanji> items = readSeed("kanji.json", Kanji.class);
                        kanjiRepository.saveAll(items);
                        log.info("Đã nạp {} chữ Kanji N5–N3", items.size());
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
