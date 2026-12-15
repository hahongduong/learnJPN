// Từ điển từ ghép và mẹo ghi nhớ Kanji N5 & N4 chuẩn JLPT
export const KANJI_COMPOUNDS_MAP = {
  "一": {
    mnemonic: "Một nét ngang tượng trưng cho ngón tay hoặc que tính nằm ngang biểu thị số một.",
    compounds: [
      { word: "一つ", reading: "ひとつ", meaning: "1 cái (đơn vị đếm)", romaji: "hitotsu" },
      { word: "一人", reading: "ひとり", meaning: "1 người, một mình", romaji: "hitori" },
      { word: "一日", reading: "ついたち / いちにち", meaning: "Mùng 1 / một ngày", romaji: "tsuitachi / ichinichi" },
      { word: "一番", reading: "いちばん", meaning: "Nhất, số một, tuyệt nhất", romaji: "ichiban" },
    ]
  },
  "二": {
    mnemonic: "Hai nét ngang song song tượng trưng cho hai que tính biểu thị số hai.",
    compounds: [
      { word: "二つ", reading: "ふたつ", meaning: "2 cái", romaji: "futatsu" },
      { word: "二人", reading: "ふたり", meaning: "2 người, hai ta", romaji: "futari" },
      { word: "二日", reading: "ふつか", meaning: "Mùng 2 / hai ngày", romaji: "futsuka" },
      { word: "二月", reading: "にがつ", meaning: "Tháng 2", romaji: "nigatsu" },
    ]
  },
  "三": {
    mnemonic: "Ba nét ngang xếp chồng lên nhau biểu thị số ba.",
    compounds: [
      { word: "三つ", reading: "みっつ", meaning: "3 cái", romaji: "mittsu" },
      { word: "三人", reading: "さんにん", meaning: "3 người", romaji: "sannin" },
      { word: "三日", reading: "みっか", meaning: "Mùng 3 / ba ngày", romaji: "mikka" },
      { word: "三月", reading: "さんがつ", meaning: "Tháng 3", romaji: "sangatsu" },
    ]
  },
  "四": {
    mnemonic: "Hình cửa sổ có hai bức rèm rủ xuống chia thành bốn phần.",
    compounds: [
      { word: "四つ", reading: "よっつ", meaning: "4 cái", romaji: "yottsu" },
      { word: "四人", reading: "よにん", meaning: "4 người", romaji: "yonin" },
      { word: "四日", reading: "よっか", meaning: "Mùng 4 / bốn ngày", romaji: "yokka" },
      { word: "四季", reading: "しき", meaning: "Bốn mùa xuân hạ thu đông", romaji: "shiki" },
    ]
  },
  "五": {
    mnemonic: "Hai nét ngang trên dưới và nét đan chéo biểu thị năm ngón tay.",
    compounds: [
      { word: "五つ", reading: "いつつ", meaning: "5 cái", romaji: "itsutsu" },
      { word: "五人", reading: "ごにん", meaning: "5 người", romaji: "gonin" },
      { word: "五日", reading: "いつか", meaning: "Mùng 5 / năm ngày", romaji: "itsuka" },
      { word: "五円", reading: "ごえん", meaning: "Đồng 5 yên (có duyên)", romaji: "goen" },
    ]
  },
  "六": {
    mnemonic: "Hình người đang dang rộng hai tay hai chân tạo thế số sáu.",
    compounds: [
      { word: "六つ", reading: "むっつ", meaning: "6 cái", romaji: "muttsu" },
      { word: "六人", reading: "ろくにん", meaning: "6 người", romaji: "rokunin" },
      { word: "六日", reading: "むいか", meaning: "Mùng 6 / sáu ngày", romaji: "muika" },
      { word: "六角形", reading: "ろっかくけい", meaning: "Hình lục giác", romaji: "rokkakukei" },
    ]
  },
  "七": {
    mnemonic: "Hình tượng chiếc kéo cắt đôi một đường nét để tạo thành số bảy.",
    compounds: [
      { word: "七つ", reading: "ななつ", meaning: "7 cái", romaji: "nanatsu" },
      { word: "七人", reading: "ななにん / しちにん", meaning: "7 người", romaji: "nananin" },
      { word: "七日", reading: "なのか", meaning: "Mùng 7 / bảy ngày", romaji: "nanoka" },
      { word: "七夕", reading: "たなばた", meaning: "Lễ Thất Tịch ngưu lang chức nữ", romaji: "tanabata" },
    ]
  },
  "八": {
    mnemonic: "Hai nét phẩy mở rộng ra phía dưới tượng trưng cho sự phát đạt (bát phát).",
    compounds: [
      { word: "八つ", reading: "やっつ", meaning: "8 cái", romaji: "yattsu" },
      { word: "八人", reading: "はちにん", meaning: "8 người", romaji: "hachinin" },
      { word: "八日", reading: "ようか", meaning: "Mùng 8 / tám ngày", romaji: "youka" },
      { word: "八百屋", reading: "やおや", meaning: "Cửa hàng bán rau quả", romaji: "yaoya" },
    ]
  },
  "九": {
    mnemonic: "Hình cánh tay uốn cong khoẻ mạnh biểu thị số chín.",
    compounds: [
      { word: "九つ", reading: "ここのつ", meaning: "9 cái", romaji: "kokonotsu" },
      { word: "九人", reading: "きゅうにん / くにん", meaning: "9 người", romaji: "kyuunin" },
      { word: "九日", reading: "ここのか", meaning: "Mùng 9 / chín ngày", romaji: "kokonoka" },
      { word: "九月", reading: "くがつ", meaning: "Tháng 9 mùa thu", romaji: "kugatsu" },
    ]
  },
  "十": {
    mnemonic: "Một nét đứng và một nét ngang giao nhau trọn vẹn mười phân vẹn mười.",
    compounds: [
      { word: "十", reading: "とお / じゅう", meaning: "10 cái / Số mười", romaji: "too / juu" },
      { word: "十日", reading: "とおか", meaning: "Mùng 10 / mười ngày", romaji: "tooka" },
      { word: "十分", reading: "じゅうぶん", meaning: "Đầy đủ, sung túc", romaji: "juubun" },
      { word: "十人十色", reading: "じゅうにんといろ", meaning: "Mười người mười ý", romaji: "juunintoiro" },
    ]
  },
  "百": {
    mnemonic: "Một nét ngang trên chữ Bạch (trắng) tạo thành một trăm.",
    compounds: [
      { word: "百", reading: "ひゃく", meaning: "100", romaji: "hyaku" },
      { word: "百円", reading: "ひゃくえん", meaning: "100 Yên Nhật", romaji: "hyakuen" },
      { word: "三百", reading: "さんびゃく", meaning: "300", romaji: "sanbyaku" },
      { word: "百貨店", reading: "ひゃっかてん", meaning: "Trung tâm thương mại bách hóa", romaji: "hyakkaten" },
    ]
  },
  "千": {
    mnemonic: "Chữ Thập có thêm một nét phẩy trên đầu biểu thị một nghìn.",
    compounds: [
      { word: "千", reading: "せん", meaning: "1.000", romaji: "sen" },
      { word: "千円", reading: "せんえん", meaning: "1.000 Yên Nhật", romaji: "sen'en" },
      { word: "三千", reading: "さんぜん", meaning: "3.000", romaji: "sanzen" },
      { word: "千羽鶴", reading: "せんばづる", meaning: "Một nghìn con hạc giấy cầu may", romaji: "senbadzuru" },
    ]
  },
  "万": {
    mnemonic: "Hình vẽ tượng trưng cho số vạn (10.000), vạn vật bao la.",
    compounds: [
      { word: "一万", reading: "いちまん", meaning: "1 vạn (10.000)", romaji: "ichiman" },
      { word: "一万円", reading: "いちまんえん", meaning: "Tờ 1 vạn yên", romaji: "ichiman'en" },
      { word: "万博", reading: "ばんぱく", meaning: "Triển lãm thế giới Expo", romaji: "banpaku" },
      { word: "万年筆", reading: "まんねんひつ", meaning: "Bút máy vạn niên", romaji: "mannenhitsu" },
    ]
  },
  "円": {
    mnemonic: "Hình dáng đồng xu tròn trịa, biểu tượng tiền tệ Yên Nhật.",
    compounds: [
      { word: "円", reading: "えん", meaning: "Đồng Yên Nhật / Hình tròn", romaji: "en" },
      { word: "円高", reading: "えんだか", meaning: "Yên tăng giá", romaji: "endaka" },
      { word: "円安", reading: "えんやす", meaning: "Yên giảm giá", romaji: "enyasu" },
      { word: "円満", reading: "えんまん", meaning: "Viên mãn, tốt đẹp", romaji: "enman" },
    ]
  },
  "日": {
    mnemonic: "Hình vẽ mặt trời tròn có một vệt sáng ở giữa, tượng trưng cho ngày và nước Nhật.",
    compounds: [
      { word: "日曜日", reading: "にちようび", meaning: "Chủ nhật", romaji: "nichiyoubi" },
      { word: "日本", reading: "にほん / にっぽん", meaning: "Nhật Bản (đất nước mặt trời mọc)", romaji: "nihon" },
      { word: "毎日", reading: "まいにち", meaning: "Mỗi ngày, hàng ngày", romaji: "mainichi" },
      { word: "誕生日", reading: "たんじょうび", meaning: "Ngày sinh nhật", romaji: "tanjoubi" },
    ]
  },
  "月": {
    mnemonic: "Hình vẽ mặt trăng lưỡi liềm trên bầu trời đêm.",
    compounds: [
      { word: "月曜日", reading: "げつようび", meaning: "Thứ hai", romaji: "getsuyoubi" },
      { word: "今月", reading: "こんげつ", meaning: "Tháng này", romaji: "kongetsu" },
      { word: "来月", reading: "らいげつ", meaning: "Tháng sau", romaji: "raigetsu" },
      { word: "毎月", reading: "まいつき", meaning: "Hàng tháng", romaji: "maitsuki" },
    ]
  },
  "火": {
    mnemonic: "Hình ngọn lửa đang bốc cháy với các tia lửa bắn ra xung quanh.",
    compounds: [
      { word: "火曜日", reading: "かようび", meaning: "Thứ ba", romaji: "kayoubi" },
      { word: "火", reading: "ひ", meaning: "Ngọn lửa", romaji: "hi" },
      { word: "火事", reading: "かじ", meaning: "Đám cháy, hỏa hoạn", romaji: "kaji" },
      { word: "花火", reading: "はなび", meaning: "Pháo hoa", romaji: "hanabi" },
    ]
  },
  "水": {
    mnemonic: "Dòng nước chảy cuồn cuộn có những giọt nước bắn ra hai bên.",
    compounds: [
      { word: "水曜日", reading: "すいようび", meaning: "Thứ tư", romaji: "suiyoubi" },
      { word: "水", reading: "みず", meaning: "Nước uống, nước lã", romaji: "mizu" },
      { word: "水泳", reading: "すいえい", meaning: "Môn bơi lội", romaji: "suiei" },
      { word: "水道", reading: "すいどう", meaning: "Hệ thống nước máy", romaji: "suidou" },
    ]
  },
  "木": {
    mnemonic: "Hình cây thân thẳng đứng có cành tỏa ra hai bên và rễ bám sâu vào lòng đất.",
    compounds: [
      { word: "木曜日", reading: "もくようび", meaning: "Thứ năm", romaji: "mokuyoubi" },
      { word: "木", reading: "き", meaning: "Cây cối, gỗ", romaji: "ki" },
      { word: "木製", reading: "もくせい", meaning: "Làm bằng gỗ", romaji: "mokusei" },
      { word: "大木", reading: "たいぼく", meaning: "Cây đại thụ to lớn", romaji: "taiboku" },
    ]
  },
  "金": {
    mnemonic: "Đất (thổ) tích tụ quặng kim loại quý giá và vàng bên dưới mái nhà che chắn.",
    compounds: [
      { word: "金曜日", reading: "きんようび", meaning: "Thứ sáu", romaji: "kin'youbi" },
      { word: "お金", reading: "おかね", meaning: "Tiền bạc", romaji: "okane" },
      { word: "金持ち", reading: "かねもち", meaning: "Người giàu có, đại gia", romaji: "kanemochi" },
      { word: "料金", reading: "りょうきん", meaning: "Giá cước, tiền phí", romaji: "ryoukin" },
    ]
  },
  "土": {
    mnemonic: "Cây non đâm chồi nhú lên từ bề mặt mặt đất phì nhiêu.",
    compounds: [
      { word: "土曜日", reading: "どようび", meaning: "Thứ bảy", romaji: "doyoubi" },
      { word: "土", reading: "つち", meaning: "Đất đai, thổ nhưỡng", romaji: "tsuchi" },
      { word: "土地", reading: "とち", meaning: "Mảnh đất, bất động sản", romaji: "tochi" },
      { word: "お土産", reading: "おみやげ", meaning: "Quà lưu niệm đặc sản", romaji: "omiyage" },
    ]
  },
  "年": {
    mnemonic: "Mùa lúa chín vàng thu hoạch theo từng chu kỳ một năm.",
    compounds: [
      { word: "今年", reading: "ことし", meaning: "Năm nay", romaji: "kotoshi" },
      { word: "去年", reading: "きょねん", meaning: "Năm ngoái", romaji: "kyonen" },
      { word: "来年", reading: "らいねん", meaning: "Năm sau", romaji: "rainen" },
      { word: "毎年", reading: "まいとし / まいねん", meaning: "Hàng năm", romaji: "maitoshi" },
    ]
  },
  "人": {
    mnemonic: "Hình dáng một con người đang đứng thẳng vững chãi với hai chân dang rộng.",
    compounds: [
      { word: "日本人", reading: "にほんじん", meaning: "Người Nhật Bản", romaji: "nihonjin" },
      { word: "大人", reading: "おとな", meaning: "Người lớn, người trưởng thành", romaji: "otona" },
      { word: "外国人", reading: "がいこくじん", meaning: "Người nước ngoài", romaji: "gaikokujin" },
      { word: "人口", reading: "じんこう", meaning: "Dân số", romaji: "jinkou" },
    ]
  },
  "大": {
    mnemonic: "Một người dang rộng tay chân hết cỡ để biểu thị sự to lớn.",
    compounds: [
      { word: "大きい", reading: "おおきい", meaning: "To lớn, bự", romaji: "ookii" },
      { word: "大学", reading: "だいがく", meaning: "Trường đại học", romaji: "daigaku" },
      { word: "大変", reading: "たいへん", meaning: "Vất vả, khó khăn, nghiêm trọng", romaji: "taihen" },
      { word: "大切", reading: "たいせつ", meaning: "Quan trọng, quý giá", romaji: "taisetsu" },
    ]
  },
  "小": {
    mnemonic: "Một vật nhỏ bị phân chia làm ba mảnh nhỏ li ti.",
    compounds: [
      { word: "小さい", reading: "ちいさい", meaning: "Nhỏ bé, bé tí", romaji: "chiisai" },
      { word: "小学校", reading: "しょうがっこう", meaning: "Trường tiểu học", romaji: "shougakkou" },
      { word: "小説", reading: "しょうせつ", meaning: "Tiểu thuyết", romaji: "shousetsu" },
      { word: "小銭", reading: "こぜに", meaning: "Tiền lẻ, tiền xu", romaji: "kozeni" },
    ]
  },
  "学": {
    mnemonic: "Đứa trẻ ngồi dưới mái nhà trường chăm chỉ học tập mở mang trí tuệ.",
    compounds: [
      { word: "学生", reading: "がくせい", meaning: "Học sinh, sinh viên", romaji: "gakusei" },
      { word: "学校", reading: "がっこう", meaning: "Trường học", romaji: "gakkou" },
      { word: "勉強", reading: "べんきょう", meaning: "Học tập, nghiên cứu", romaji: "benkyou" },
      { word: "留学", reading: "りゅうがく", meaning: "Du học", romaji: "ryuugaku" },
    ]
  },
  "先": {
    mnemonic: "Một người đang cất bước chân đi trước dẫn đường.",
    compounds: [
      { word: "先生", reading: "せんせい", meaning: "Thầy cô giáo, bác sĩ (tiên sinh)", romaji: "sensei" },
      { word: "先週", reading: "せんしゅう", meaning: "Tuần trước", romaji: "senshuu" },
      { word: "先月", reading: "せんげつ", meaning: "Tháng trước", romaji: "sengetsu" },
      { word: "お先に", reading: "おさきに", meaning: "Xin phép đi trước", romaji: "osakini" },
    ]
  },
  "生": {
    mnemonic: "Một mầm cây non đâm chồi sống động sinh sôi nảy nở.",
    compounds: [
      { word: "生きる", reading: "いきる", meaning: "Sống, tồn tại", romaji: "ikiru" },
      { word: "生まれる", reading: "うまれる", meaning: "Được sinh ra", romaji: "umareru" },
      { word: "生活", reading: "せいかつ", meaning: "Đời sống, sinh hoạt", romaji: "seikatsu" },
      { word: "一生", reading: "いっしょう", meaning: "Cả cuộc đời", romaji: "isshou" },
    ]
  },
  "校": {
    mnemonic: "Ngôi trường bằng gỗ nơi mọi người kết bạn giao lưu tri thức.",
    compounds: [
      { word: "学校", reading: "がっこう", meaning: "Trường học", romaji: "gakkou" },
      { word: "高校", reading: "こうこう", meaning: "Trường cấp 3", romaji: "koukou" },
      { word: "校長", reading: "こうちょう", meaning: "Thầy hiệu trưởng", romaji: "kouchou" },
      { word: "母校", reading: "ぼこう", meaning: "Trường xưa mẹ yêu", romaji: "bokou" },
    ]
  },
  "本": {
    mnemonic: "Thân cây gỗ có đánh dấu nét ngang ở gốc rễ - cội nguồn tri thức (quyển sách).",
    compounds: [
      { word: "本", reading: "ほん", meaning: "Quyển sách", romaji: "hon" },
      { word: "日本", reading: "にほん", meaning: "Nhật Bản", romaji: "nihon" },
      { word: "本日", reading: "ほんじつ", meaning: "Hôm nay (trang trọng)", romaji: "honjitsu" },
      { word: "本当", reading: "ほんとう", meaning: "Sự thật, thực sự", romaji: "hontou" },
    ]
  }
};

/**
 * Lấy danh sách từ ghép và mẹo nhớ cho một chữ Kanji bất kỳ.
 * Nếu không có trong danh bạ chuẩn, tự động trích xuất từ câu ví dụ.
 */
export function getKanjiInfoExtended(kanjiChar, exampleSentence, exampleTranslation) {
  const char = (kanjiChar || "").trim();
  if (KANJI_COMPOUNDS_MAP[char]) {
    return KANJI_COMPOUNDS_MAP[char];
  }

  // Tự động phân tích từ câu ví dụ nếu chưa có trong map
  const compounds = [];
  if (exampleSentence) {
    compounds.push({
      word: exampleSentence.split(/[、。！？\s]/)[0] || char,
      reading: "Ví dụ trong câu",
      meaning: exampleTranslation || "Từ ghép ứng dụng thực tế",
      romaji: "—"
    });
  }

  return {
    mnemonic: `Chữ Hán "${char}" gồm các nét bút chuẩn theo quy tắc viết từ trên xuống dưới, từ trái sang phải.`,
    compounds
  };
}

