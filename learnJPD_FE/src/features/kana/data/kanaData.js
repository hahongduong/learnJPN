// Dữ liệu toàn diện 2 bảng chữ cái tiếng Nhật Hiragana & Katakana
// Chuẩn theo giáo trình Tofugu & Minna no Nihongo

export const HIRAGANA_GROUPS = [
  {
    id: "a",
    name: "Hàng A (あ - お)",
    category: "main",
    items: [
      {
        hira: "あ", kata: "ア", romaji: "a", strokes: 3,
        strokeGuide: ["Nét 1: Nét ngang ngắn từ trái sang phải", "Nét 2: Nét sổ thẳng hơi cong từ trên xuống", "Nét 3: Vòng cung tròn khép lại ở bên phải"],
        mnemonic: "Chữ あ nhìn giống quả táo (Apple) có cuống và vòng thân tròn trĩnh.",
        exampleWord: "あめ (ame)", exampleMeaning: "Cơn mưa / Kẹo ngọt"
      },
      {
        hira: "い", kata: "イ", romaji: "i", strokes: 2,
        strokeGuide: ["Nét 1: Nét sổ cong bên trái có móc nhẹ lên", "Nét 2: Nét sổ ngắn hơn ở bên phải"],
        mnemonic: "Chữ い nhìn giống 2 con lươn (Eel) đang bơi song song với nhau.",
        exampleWord: "いぬ (inu)", exampleMeaning: "Con chó"
      },
      {
        hira: "う", kata: "ウ", romaji: "u", strokes: 2,
        strokeGuide: ["Nét 1: Chấm nhỏ hơi chéo ở trên", "Nét 2: Vòng cung cong xuống ở dưới"],
        mnemonic: "Chữ う giống một người đang cúi gập lưng gánh nặng kêu 'U-u!'.",
        exampleWord: "うみ (umi)", exampleMeaning: "Biển cả"
      },
      {
        hira: "え", kata: "エ", romaji: "e", strokes: 2,
        strokeGuide: ["Nét 1: Nét chấm chéo nhỏ", "Nét 2: Nét gãy dích dắc giống số 7 rồi lượn sóng"],
        mnemonic: "Chữ え nhìn giống chú chim bồ câu hoặc chú chim Exotic đang sải cánh.",
        exampleWord: "えき (eki)", exampleMeaning: "Nhà ga xe điện"
      },
      {
        hira: "お", kata: "オ", romaji: "o", strokes: 3,
        strokeGuide: ["Nét 1: Nét ngang ngắn", "Nét 2: Nét sổ thẳng uốn vòng cung sang trái", "Nét 3: Nét chấm chéo góc trên bên phải"],
        mnemonic: "Chữ お nhìn giống một người đang sút quả bóng vào lưới 'Ô vào rồi!'.",
        exampleWord: "おちゃ (ocha)", exampleMeaning: "Trà xanh Nhật Bản"
      }
    ]
  },
  {
    id: "ka",
    name: "Hàng Ka (か - こ)",
    category: "main",
    items: [
      {
        hira: "か", kata: "カ", romaji: "ka", strokes: 3,
        strokeGuide: ["Nét 1: Nét ngang móc cong xuống", "Nét 2: Nét sổ chéo cắt qua", "Nét 3: Dấu chấm nhỏ bên phải"],
        mnemonic: "Chữ か giống một vũ công đang nhảy múa dang tay hò reo.",
        exampleWord: "かさ (kasa)", exampleMeaning: "Cái ô dù"
      },
      {
        hira: "き", kata: "キ", romaji: "ki", strokes: 4,
        strokeGuide: ["Nét 1: Nét ngang trên", "Nét 2: Nét ngang dưới", "Nét 3: Nét sổ chéo", "Nét 4: Nét cung tròn bên dưới"],
        mnemonic: "Chữ き giống chiếc chìa khóa (Key) có các rãnh răng cưa.",
        exampleWord: "き (ki)", exampleMeaning: "Cây cối"
      },
      {
        hira: "く", kata: "ク", romaji: "ku", strokes: 1,
        strokeGuide: ["Nét 1: Nét gập một nét liền hình dấu bé '<'"],
        mnemonic: "Chữ く giống mỏ của chú chim cúc cu đang há to.",
        exampleWord: "くるま (kuruma)", exampleMeaning: "Xe ô tô"
      },
      {
        hira: "け", kata: "ケ", romaji: "ke", strokes: 3,
        strokeGuide: ["Nét 1: Nét sổ bên trái có móc", "Nét 2: Nét ngang ngắn bên phải", "Nét 3: Nét cong sổ từ trên xuống"],
        mnemonic: "Chữ け giống một thùng rượu sake bằng gỗ có gắn vòi.",
        exampleWord: "けさ (kesa)", exampleMeaning: "Sáng nay"
      },
      {
        hira: "こ", kata: "コ", romaji: "ko", strokes: 2,
        strokeGuide: ["Nét 1: Nét ngang trên hơi cong", "Nét 2: Nét ngang đáy uốn nhẹ lên"],
        mnemonic: "Chữ こ giống hai chú cá koi bơi đối diện nhau.",
        exampleWord: "こども (kodomo)", exampleMeaning: "Trẻ em, con nít"
      }
    ]
  },
  {
    id: "sa",
    name: "Hàng Sa (さ - そ)",
    category: "main",
    items: [
      {
        hira: "さ", kata: "サ", romaji: "sa", strokes: 3,
        strokeGuide: ["Nét 1: Nét ngang chéo nhẹ", "Nét 2: Nét sổ chéo qua", "Nét 3: Cung tròn mở ở dưới"],
        mnemonic: "Chữ さ giống người đang câu cá kéo cần câu lên khỏi mặt nước.",
        exampleWord: "さくら (sakura)", exampleMeaning: "Hoa anh đào"
      },
      {
        hira: "し", kata: "シ", romaji: "shi", strokes: 1,
        strokeGuide: ["Nét 1: Nét thẳng từ trên xuống rồi uốn cong móc sang phải"],
        mnemonic: "Chữ し giống chiếc lưỡi câu cá (Fishhook) uốn cong mảnh mai.",
        exampleWord: "しんぶん (shinbun)", exampleMeaning: "Tờ báo"
      },
      {
        hira: "す", kata: "ス", romaji: "su", strokes: 2,
        strokeGuide: ["Nét 1: Nét ngang dài", "Nét 2: Nét sổ xuyên qua rồi thắt một nút vòng tròn sang trái"],
        mnemonic: "Chữ す giống vòng dây thừng hoặc người đang nhào lộn làm xiếc.",
        exampleWord: "すし (sushi)", exampleMeaning: "Món cơm cuộn Sushi"
      },
      {
        hira: "せ", kata: "セ", romaji: "se", strokes: 3,
        strokeGuide: ["Nét 1: Nét ngang dài", "Nét 2: Nét đứng bên phải có móc", "Nét 3: Nét đứng bên trái uốn sang phải"],
        mnemonic: "Chữ せ giống người đang nói 'Sensei' cúi chào lịch thiệp.",
        exampleWord: "せんせい (sensei)", exampleMeaning: "Thầy cô giáo"
      },
      {
        hira: "そ", kata: "ソ", romaji: "so", strokes: 1,
        strokeGuide: ["Nét 1: Nét dích dắc chữ Z rồi uốn cong tròn như chữ C dưới đáy"],
        mnemonic: "Chữ そ giống đường kim mũi chỉ uốn lượn khi đang may vá (Sewing).",
        exampleWord: "そら (sora)", exampleMeaning: "Bầu trời xanh"
      }
    ]
  },
  {
    id: "ta",
    name: "Hàng Ta (た - と)",
    category: "main",
    items: [
      {
        hira: "た", kata: "タ", romaji: "ta", strokes: 4,
        strokeGuide: ["Nét 1: Nét ngang ngắn", "Nét 2: Nét sổ chéo", "Nét 3: Nét ngang nhỏ bên phải", "Nét 4: Nét cong nhỏ đáy"],
        mnemonic: "Chữ た trông gần giống như chữ 'ta' viết cách điệu trong tiếng Latinh.",
        exampleWord: "たべる (taberu)", exampleMeaning: "Ăn uống"
      },
      {
        hira: "ち", kata: "チ", romaji: "chi", strokes: 2,
        strokeGuide: ["Nét 1: Nét ngang hơi dốc lên", "Nét 2: Nét sổ đứng uốn tròn bụng sang phải giống số 5"],
        mnemonic: "Chữ ち giống một cô cổ động viên (Cheerleader) đang nhảy múa vui tươi.",
        exampleWord: "ちず (chizu)", exampleMeaning: "Bản đồ"
      },
      {
        hira: "つ", kata: "ツ", romaji: "tsu", strokes: 1,
        strokeGuide: ["Nét 1: Nét vòng cung lớn phồng sang phải rồi vuốt nhọn ở đuôi"],
        mnemonic: "Chữ つ nhìn giống một cơn sóng thần (Tsunami) cuộn trào.",
        exampleWord: "つき (tsuki)", exampleMeaning: "Mặt trăng"
      },
      {
        hira: "て", kata: "テ", romaji: "te", strokes: 1,
        strokeGuide: ["Nét 1: Nét ngang ngắn rồi uốn cong tròn sang phải"],
        mnemonic: "Chữ て nhìn giống bàn tay (Hand / Te) xòe ra đón nhận.",
        exampleWord: "て (te)", exampleMeaning: "Bàn tay"
      },
      {
        hira: "と", kata: "ト", romaji: "to", strokes: 2,
        strokeGuide: ["Nét 1: Nét sổ ngắn chéo nhẹ", "Nét 2: Nét cong tròn hình chữ C lớn"],
        mnemonic: "Chữ と giống ngón chân cái (Toe) bị chiếc dằm đâm trúng.",
        exampleWord: "ともだち (tomodachi)", exampleMeaning: "Bạn bè thân thiết"
      }
    ]
  },
  {
    id: "na",
    name: "Hàng Na (な - の)",
    category: "main",
    items: [
      {
        hira: "な", kata: "ナ", romaji: "na", strokes: 4,
        strokeGuide: ["Nét 1: Nét ngang ngắn", "Nét 2: Nét chéo xuyên qua", "Nét 3: Dấu phẩy nhỏ", "Nét 4: Nét sổ thắt nút vòng tròn"],
        mnemonic: "Chữ な giống một nữ tu (Nun) đang quỳ gối cầu nguyện trước cây thánh giá.",
        exampleWord: "なつ (natsu)", exampleMeaning: "Mùa hè"
      },
      {
        hira: "に", kata: "ニ", romaji: "ni", strokes: 3,
        strokeGuide: ["Nét 1: Nét đứng có móc", "Nét 2: Nét ngang trên", "Nét 3: Nét ngang dưới"],
        mnemonic: "Chữ に giống cây kim và sợi chỉ đang xâu qua nhau (Needle).",
        exampleWord: "にほん (nihon)", exampleMeaning: "Nhật Bản"
      },
      {
        hira: "ぬ", kata: "ヌ", romaji: "nu", strokes: 2,
        strokeGuide: ["Nét 1: Nét chéo từ trái sang", "Nét 2: Nét lượn vòng cung lớn có thắt nút đuôi bên phải"],
        mnemonic: "Chữ ぬ giống sợi mì sợi (Noodles) bị đũa gắp xoắn lại một vòng.",
        exampleWord: "いぬ (inu)", exampleMeaning: "Chú chó"
      },
      {
        hira: "ね", kata: "ネ", romaji: "ne", strokes: 2,
        strokeGuide: ["Nét 1: Nét đứng thẳng", "Nét 2: Nét zích zắc nối liền thắt nút ở đuôi"],
        mnemonic: "Chữ ね giống chú mèo con (Neko) với chiếc đuôi uốn cong.",
        exampleWord: "ねこ (neko)", exampleMeaning: "Con mèo"
      },
      {
        hira: "の", kata: "ノ", romaji: "no", strokes: 1,
        strokeGuide: ["Nét 1: Nét vẽ xoắn ốc một nét duy nhất từ trong ra ngoài"],
        mnemonic: "Chữ の giống biển báo cấm hình tròn có đường gạch chéo 'No smoking!'.",
        exampleWord: "のみもの (nomimono)", exampleMeaning: "Đồ uống"
      }
    ]
  },
  {
    id: "ha",
    name: "Hàng Ha (は - ほ)",
    category: "main",
    items: [
      {
        hira: "は", kata: "ハ", romaji: "ha", strokes: 3,
        strokeGuide: ["Nét 1: Nét đứng có móc", "Nét 2: Nét ngang trên", "Nét 3: Nét sổ thắt nút tròn"],
        mnemonic: "Chữ は giống chữ 'Ha' cười lớn với chiếc bụng tròn phệ.",
        exampleWord: "はな (hana)", exampleMeaning: "Bông hoa / Chiếc mũi"
      },
      {
        hira: "ひ", kata: "ヒ", romaji: "hi", strokes: 1,
        strokeGuide: ["Nét 1: Nét ngang rồi lượn vòng cung chữ U phồng to sang phải"],
        mnemonic: "Chữ ひ giống khuôn mặt đang toe toét cười hí hí 'Hi-hi!'.",
        exampleWord: "ひと (hito)", exampleMeaning: "Con người"
      },
      {
        hira: "ふ", kata: "フ", romaji: "fu", strokes: 4,
        strokeGuide: ["Nét 1: Nét chấm trên", "Nét 2: Nét cong ở giữa", "Nét 3: Nét phẩy bên trái", "Nét 4: Nét phẩy bên phải"],
        mnemonic: "Chữ ふ giống ngọn núi Phú Sĩ (Mt. Fuji) hùng vĩ phủ tuyết trắng.",
        exampleWord: "ふね (fune)", exampleMeaning: "Con tàu thủy"
      },
      {
        hira: "へ", kata: "ヘ", romaji: "he", strokes: 1,
        strokeGuide: ["Nét 1: Nét dốc lên rồi dốc dài xuống như ngọn đồi"],
        mnemonic: "Chữ へ giống đỉnh núi ngọn đồi (Hill) uốn lượn.",
        exampleWord: "へや (heya)", exampleMeaning: "Căn phòng"
      },
      {
        hira: "ほ", kata: "ホ", romaji: "ho", strokes: 4,
        strokeGuide: ["Nét 1: Nét đứng có móc", "Nét 2: Nét ngang trên", "Nét 3: Nét ngang dưới", "Nét 4: Nét sổ xuyên qua thắt nút"],
        mnemonic: "Chữ ほ giống người đội mũ cao chào 'Hô biến!'.",
        exampleWord: "ほん (hon)", exampleMeaning: "Quyển sách"
      }
    ]
  },
  {
    id: "ma",
    name: "Hàng Ma (ま - も)",
    category: "main",
    items: [
      {
        hira: "ま", kata: "マ", romaji: "ma", strokes: 3,
        strokeGuide: ["Nét 1: Nét ngang dài trên", "Nét 2: Nét ngang ngắn dưới", "Nét 3: Nét sổ thắt nút tròn"],
        mnemonic: "Chữ ま giống chiếc mặt nạ ảo thuật gia (Magic mask).",
        exampleWord: "まち (machi)", exampleMeaning: "Thành phố, phố thị"
      },
      {
        hira: "み", kata: "ミ", romaji: "mi", strokes: 2,
        strokeGuide: ["Nét 1: Nét ngang hơi dốc, quặt xuống thắt nút tròn sang phải", "Nét 2: Nét sổ chéo cắt qua"],
        mnemonic: "Chữ み giống nốt nhạc Mi vui nhộn trên khuông nhạc.",
        exampleWord: "みず (mizu)", exampleMeaning: "Nước uống"
      },
      {
        hira: "む", kata: "ム", romaji: "mu", strokes: 3,
        strokeGuide: ["Nét 1: Nét ngang", "Nét 2: Nét sổ thắt nút lớn rồi hất chếch lên", "Nét 3: Nét chấm nhỏ bên phải"],
        mnemonic: "Chữ む giống chú bò sữa kêu 'Mooo!'.",
        exampleWord: "むし (mushi)", exampleMeaning: "Côn trùng, sâu bọ"
      },
      {
        hira: "め", kata: "メ", romaji: "me", strokes: 2,
        strokeGuide: ["Nét 1: Nét chéo trái", "Nét 2: Nét vòng cung lớn bao quanh không có thắt nút"],
        mnemonic: "Chữ め giống đôi mắt (Me) to tròn long lanh.",
        exampleWord: "め (me)", exampleMeaning: "Đôi mắt"
      },
      {
        hira: "も", kata: "モ", romaji: "mo", strokes: 3,
        strokeGuide: ["Nét 1: Nét sổ cong móc sang phải", "Nét 2: Nét ngang trên", "Nét 3: Nét ngang dưới"],
        mnemonic: "Chữ も giống chiếc lưỡi câu bắt được nhiều cá hơn (More fish).",
        exampleWord: "もり (mori)", exampleMeaning: "Rừng cây xanh"
      }
    ]
  },
  {
    id: "ya",
    name: "Hàng Ya (や, ゆ, よ)",
    category: "main",
    items: [
      {
        hira: "や", kata: "ヤ", romaji: "ya", strokes: 3,
        strokeGuide: ["Nét 1: Nét cong móc sang phải", "Nét 2: Nét chấm chéo", "Nét 3: Nét sổ thẳng"],
        mnemonic: "Chữ や giống chú bò Tây Tạng (Yak) có sừng cong vút.",
        exampleWord: "やま (yama)", exampleMeaning: "Ngọn núi cao"
      },
      {
        hira: "ゆ", kata: "ユ", romaji: "yu", strokes: 2,
        strokeGuide: ["Nét 1: Nét cong tròn hình quả bí", "Nét 2: Nét sổ thẳng cắt qua"],
        mnemonic: "Chữ ゆ giống chú cá nhỏ bơi lội hoặc chiếc ấm đun nước sôi (Yu).",
        exampleWord: "ゆき (yuki)", exampleMeaning: "Bông tuyết trắng"
      },
      {
        hira: "よ", kata: "ヨ", romaji: "yo", strokes: 2,
        strokeGuide: ["Nét 1: Nét ngang ngắn", "Nét 2: Nét sổ thắt nút tròn sang trái"],
        mnemonic: "Chữ よ giống món đồ chơi Yo-yo đang xoay tròn trên dây.",
        exampleWord: "よる (yoru)", exampleMeaning: "Buổi đêm tối"
      }
    ]
  },
  {
    id: "ra",
    name: "Hàng Ra (ら - ろ)",
    category: "main",
    items: [
      {
        hira: "ら", kata: "ラ", romaji: "ra", strokes: 2,
        strokeGuide: ["Nét 1: Nét chấm nhỏ trên", "Nét 2: Nét cong lớn như số 5"],
        mnemonic: "Chữ ら giống chú lạc đà (Rabbit/Camel) đang thong dong bước đi.",
        exampleWord: "らいしゅう (raishuu)", exampleMeaning: "Tuần sau"
      },
      {
        hira: "り", kata: "リ", romaji: "ri", strokes: 2,
        strokeGuide: ["Nét 1: Nét sổ ngắn bên trái", "Nét 2: Nét sổ dài uốn cong nhẹ sang phải"],
        mnemonic: "Chữ り giống hai dải ruy băng (Ribbon) mềm mại tung bay.",
        exampleWord: "りんご (ringo)", exampleMeaning: "Quả táo đỏ"
      },
      {
        hira: "る", kata: "ル", romaji: "ru", strokes: 1,
        strokeGuide: ["Nét 1: Nét gập như số 3 nhưng có thắt nút tròn nhỏ ở đuôi"],
        mnemonic: "Chữ る giống số 3 có viên ngọc quý (Ruby) giấu ở chân.",
        exampleWord: "るす (rusu)", exampleMeaning: "Vắng nhà"
      },
      {
        hira: "れ", kata: "レ", romaji: "re", strokes: 2,
        strokeGuide: ["Nét 1: Nét đứng thẳng", "Nét 2: Nét zích zắc quặt đuôi cong sang phải ra ngoài"],
        mnemonic: "Chữ れ giống người đang ngồi nghỉ ngơi (Rest) dựa lưng thư giãn.",
        exampleWord: "れきし (rekishi)", exampleMeaning: "Lịch sử"
      },
      {
        hira: "ろ", kata: "ロ", romaji: "ro", strokes: 1,
        strokeGuide: ["Nét 1: Nét gập số 3 trơn tru không có thắt nút tròn"],
        mnemonic: "Chữ ろ giống con đường (Road) quanh co uốn lượn.",
        exampleWord: "ろうそく (rousoku)", exampleMeaning: "Cây nến sáp"
      }
    ]
  },
  {
    id: "wa",
    name: "Hàng Wa - Wo - N (わ, を, ん)",
    category: "main",
    items: [
      {
        hira: "わ", kata: "ワ", romaji: "wa", strokes: 2,
        strokeGuide: ["Nét 1: Nét đứng thẳng", "Nét 2: Nét zích zắc cuộn bụng tròn lớn"],
        mnemonic: "Chữ わ giống chú thiên nga trắng (White swan) vỗ cánh.",
        exampleWord: "わたし (watashi)", exampleMeaning: "Tôi, bản thân tôi"
      },
      {
        hira: "を", kata: "ヲ", romaji: "wo", strokes: 3,
        strokeGuide: ["Nét 1: Nét ngang ngắn", "Nét 2: Nét chéo gập chữ C", "Nét 3: Nét vòng ôm phía dưới"],
        mnemonic: "Trợ từ を dùng trong câu để chỉ tân ngữ (đọc là 'o').",
        exampleWord: "ほんをよむ (hon o yomu)", exampleMeaning: "Đọc sách (trợ từ を)"
      },
      {
        hira: "ん", kata: "ン", romaji: "n", strokes: 1,
        strokeGuide: ["Nét 1: Nét đứng chéo rồi lượn sóng vuốt nhọn lên trên giống chữ 'n'"],
        mnemonic: "Chữ ん trông y hệt chữ 'n' trong bảng chữ cái Latinh.",
        exampleWord: "にほん (nihon)", exampleMeaning: "Nhật Bản (âm ん đứng cuối)"
      }
    ]
  },

  // ==========================================
  // ÂM ĐỤC & BÁN ĐỤC (DAKUTEN & HANDAKUTEN)
  // ==========================================
  {
    id: "ga",
    name: "Âm đục Ga (が - ご)",
    category: "dakuten",
    items: [
      { hira: "が", kata: "ガ", romaji: "ga", strokes: 5, exampleWord: "がくせい (gakusei)", exampleMeaning: "Học sinh" },
      { hira: "ぎ", kata: "ギ", romaji: "gi", strokes: 6, exampleWord: "ぎんこう (ginkou)", exampleMeaning: "Ngân hàng" },
      { hira: "ぐ", kata: "グ", romaji: "gu", strokes: 3, exampleWord: "ぐんたい (guntai)", exampleMeaning: "Quân đội" },
      { hira: "げ", kata: "ゲ", romaji: "ge", strokes: 5, exampleWord: "げんき (genki)", exampleMeaning: "Khỏe mạnh" },
      { hira: "ご", kata: "ゴ", romaji: "go", strokes: 4, exampleWord: "ごはん (gohan)", exampleMeaning: "Bữa cơm" }
    ]
  },
  {
    id: "za",
    name: "Âm đục Za (ざ - ぞ)",
    category: "dakuten",
    items: [
      { hira: "ざ", kata: "ザ", romaji: "za", strokes: 5, exampleWord: "ざっし (zasshi)", exampleMeaning: "Tạp chí" },
      { hira: "じ", kata: "ジ", romaji: "ji", strokes: 3, exampleWord: "じかん (jikan)", exampleMeaning: "Thời gian" },
      { hira: "ず", kata: "ズ", romaji: "zu", strokes: 4, exampleWord: "みず (mizu)", exampleMeaning: "Nước uống" },
      { hira: "ぜ", kata: "ゼ", romaji: "ze", strokes: 5, exampleWord: "ぜんぶ (zenbu)", exampleMeaning: "Toàn bộ" },
      { hira: "ぞ", kata: "ゾ", romaji: "zo", strokes: 3, exampleWord: "ぞう (zou)", exampleMeaning: "Con voi" }
    ]
  },
  {
    id: "da",
    name: "Âm đục Da (だ - ど)",
    category: "dakuten",
    items: [
      { hira: "だ", kata: "ダ", romaji: "da", strokes: 6, exampleWord: "だいがく (daigaku)", exampleMeaning: "Đại học" },
      { hira: "ぢ", kata: "ヂ", romaji: "ji", strokes: 4, exampleWord: "はなぢ (hanaji)", exampleMeaning: "Chảy máu cam" },
      { hira: "づ", kata: "ヅ", romaji: "zu", strokes: 3, exampleWord: "つづく (tsuzuku)", exampleMeaning: "Tiếp tục" },
      { hira: "で", kata: "デ", romaji: "de", strokes: 3, exampleWord: "でんしゃ (densha)", exampleMeaning: "Tàu điện" },
      { hira: "ど", kata: "ド", romaji: "do", strokes: 4, exampleWord: "どこ (doko)", exampleMeaning: "Ở đâu" }
    ]
  },
  {
    id: "ba",
    name: "Âm đục Ba (ば - ぼ)",
    category: "dakuten",
    items: [
      { hira: "ば", kata: "バ", romaji: "ba", strokes: 5, exampleWord: "ばんごう (bangou)", exampleMeaning: "Số thứ tự" },
      { hira: "び", kata: "ビ", romaji: "bi", strokes: 3, exampleWord: "びょういん (byouin)", exampleMeaning: "Bệnh viện" },
      { hira: "ぶ", kata: "ブ", romaji: "bu", strokes: 6, exampleWord: "ぶた (buta)", exampleMeaning: "Con lợn/heo" },
      { hira: "べ", kata: "ベ", romaji: "be", strokes: 3, exampleWord: "べんとう (bentou)", exampleMeaning: "Cơm hộp bento" },
      { hira: "ぼ", kata: "ボ", romaji: "bo", strokes: 6, exampleWord: "ぼうし (boushi)", exampleMeaning: "Chiếc mũ/nón" }
    ]
  },
  {
    id: "pa",
    name: "Âm bán đục Pa (ぱ - ぽ)",
    category: "dakuten",
    items: [
      { hira: "ぱ", kata: "パ", romaji: "pa", strokes: 4, exampleWord: "ぱん (pan)", exampleMeaning: "Bánh mì" },
      { hira: "ぴ", kata: "ピ", romaji: "pi", strokes: 2, exampleWord: "ぴかぴか (pikapika)", exampleMeaning: "Lấp lánh, sáng bóng" },
      { hira: "ぷ", kata: "プ", romaji: "pu", strokes: 5, exampleWord: "ぷりん (purin)", exampleMeaning: "Bánh pudding" },
      { hira: "ぺ", kata: "ペ", romaji: "pe", strokes: 2, exampleWord: "ぺん (pen)", exampleMeaning: "Cây bút" },
      { hira: "ぽ", kata: "ポ", romaji: "po", strokes: 5, exampleWord: "ぽすと (posuto)", exampleMeaning: "Hòm thư bưu điện" }
    ]
  },

  // ==========================================
  // ÂM GHÉP (YOON / COMBINATION KANA)
  // ==========================================
  {
    id: "combo-kya",
    name: "Âm ghép Kya, Sha, Cha...",
    category: "combo",
    items: [
      { hira: "きゃ", kata: "キャ", romaji: "kya", exampleWord: "きゃく (kyaku)", exampleMeaning: "Khách hàng" },
      { hira: "きゅ", kata: "キュ", romaji: "kyu", exampleWord: "きゅう (kyuu)", exampleMeaning: "Số chín" },
      { hira: "きょ", kata: "キョ", romaji: "kyo", exampleWord: "きょう (kyou)", exampleMeaning: "Hôm nay" },
      { hira: "しゃ", kata: "シャ", romaji: "sha", exampleWord: "しゃしん (shashin)", exampleMeaning: "Bức ảnh" },
      { hira: "しゅ", kata: "シュ", romaji: "shu", exampleWord: "しゅくだい (shukudai)", exampleMeaning: "Bài tập về nhà" },
      { hira: "しょ", kata: "ショ", romaji: "sho", exampleWord: "しょくどう (shokudou)", exampleMeaning: "Nhà ăn" },
      { hira: "ちゃ", kata: "チャ", romaji: "cha", exampleWord: "おちゃ (ocha)", exampleMeaning: "Trà xanh" },
      { hira: "ちゅ", kata: "チュ", romaji: "chu", exampleWord: "ちゅうごく (chuugoku)", exampleMeaning: "Trung Quốc" },
      { hira: "ちょ", kata: "チョ", romaji: "cho", exampleWord: "ちょっと (chotto)", exampleMeaning: "Một chút" },
      { hira: "にゃ", kata: "ニャ", romaji: "nya", exampleWord: "にゃんこ (nyanko)", exampleMeaning: "Mèo con" },
      { hira: "にゅ", kata: "ニュ", romaji: "nyu", exampleWord: "ぎゅうにゅう (gyuunyuu)", exampleMeaning: "Sữa bò" },
      { hira: "にょ", kata: "ニョ", romaji: "nyo", exampleWord: "にょうぼう (nyoubou)", exampleMeaning: "Người vợ" },
      { hira: "ひゃ", kata: "ヒャ", romaji: "hya", exampleWord: "ひゃく (hyaku)", exampleMeaning: "Một trăm" },
      { hira: "ひゅ", kata: "ヒュ", romaji: "hyu", exampleWord: "ひゅうが (hyuuga)", exampleMeaning: "Nắng ấm" },
      { hira: "ひょ", kata: "ヒョ", romaji: "hyo", exampleWord: "ひょう (hyou)", exampleMeaning: "Bảng biểu" },
      { hira: "みゃ", kata: "ミャ", romaji: "mya", exampleWord: "みゃく (myaku)", exampleMeaning: "Mạch đập" },
      { hira: "みゅ", kata: "ミュ", romaji: "myu", exampleWord: "みゅーじっく (myuujikku)", exampleMeaning: "Âm nhạc" },
      { hira: "みょ", kata: "ミョ", romaji: "myo", exampleWord: "みょうじ (myouji)", exampleMeaning: "Họ tên" },
      { hira: "りゃ", kata: "リャ", romaji: "rya", exampleWord: "りゃく (ryaku)", exampleMeaning: "Viết tắt" },
      { hira: "りゅ", kata: "リュ", romaji: "ryu", exampleWord: "りゅうがく (ryuugaku)", exampleMeaning: "Du học" },
      { hira: "りょ", kata: "リョ", romaji: "ryo", exampleWord: "りょこう (ryokou)", exampleMeaning: "Du lịch" },
      { hira: "ぎゃ", kata: "ギャ", romaji: "gya", exampleWord: "ぎゃく (gyaku)", exampleMeaning: "Ngược lại" },
      { hira: "ぎゅ", kata: "ギュ", romaji: "gyu", exampleWord: "ぎゅうにく (gyuuniku)", exampleMeaning: "Thịt bò" },
      { hira: "ぎょ", kata: "ギョ", romaji: "gyo", exampleWord: "ぎょうざ (gyouza)", exampleMeaning: "Bánh sủi cảo" },
      { hira: "じゃ", kata: "ジャ", romaji: "ja", exampleWord: "じゃがいも (jagaimo)", exampleMeaning: "Củ khoai tây" },
      { hira: "じゅ", kata: "ジュ", romaji: "ju", exampleWord: "じゅぎょう (jugyou)", exampleMeaning: "Tiết học" },
      { hira: "じょ", kata: "ジョ", romaji: "jo", exampleWord: "じょせい (josei)", exampleMeaning: "Phụ nữ" },
      { hira: "びゃ", kata: "ビャ", romaji: "bya", exampleWord: "びゃくだん (byakudan)", exampleMeaning: "Gỗ đàn hương" },
      { hira: "びゅ", kata: "ビュ", romaji: "byu", exampleWord: "びゅー (byuu)", exampleMeaning: "Tầm nhìn đẹp" },
      { hira: "びょ", kata: "ビョ", romaji: "byo", exampleWord: "びょうき (byouki)", exampleMeaning: "Bị ốm, bệnh" },
      { hira: "ぴゃ", kata: "ピャ", romaji: "pya", exampleWord: "ろっぴゃく (roppyaku)", exampleMeaning: "Sáu trăm" },
      { hira: "ぴゅ", kata: "ピュ", romaji: "pyu", exampleWord: "ぴゅあ (pyua)", exampleMeaning: "Thuần khiết" },
      { hira: "ぴょ", kata: "ピョ", romaji: "pyo", exampleWord: "ぴょんぴょん (pyonpyon)", exampleMeaning: "Nhảy nhót" }
    ]
  }
];

// Danh sách tất cả các ký tự đơn lẻ để phục vụ quiz nhanh
export function getAllKanaFlatList(scriptType = "hiragana", category = "all") {
  const result = [];
  HIRAGANA_GROUPS.forEach(group => {
    if (category !== "all" && group.category !== category) return;
    group.items.forEach(item => {
      const char = scriptType === "katakana" ? item.kata : item.hira;
      result.push({
        ...item,
        char,
        scriptType,
        groupId: group.id,
        groupName: group.name,
      });
    });
  });
  return result;
}

// Kiểm tra đáp án Romaji hợp lệ (hỗ trợ nhiều biến thể như shi/si, tsu/tu, chi/ti, fu/fu...)
export function isRomajiAnswerCorrect(input, targetRomaji) {
  if (!input || !targetRomaji) return false;
  const cleanInput = input.trim().toLowerCase();
  const cleanTarget = targetRomaji.trim().toLowerCase();

  if (cleanInput === cleanTarget) return true;

  // Bản đồ các biến thể Hepburn vs Kunrei-shiki
  const aliases = {
    "shi": ["si", "shi"],
    "si": ["si", "shi"],
    "chi": ["ti", "chi"],
    "ti": ["ti", "chi"],
    "tsu": ["tu", "tsu"],
    "tu": ["tu", "tsu"],
    "fu": ["hu", "fu"],
    "hu": ["hu", "fu"],
    "ji": ["zi", "ji", "di"],
    "zi": ["zi", "ji"],
    "zu": ["du", "zu"],
    "du": ["du", "zu"],
    "wo": ["o", "wo"],
    "o": ["o", "wo"],
    "n": ["nn", "n"],
    "nn": ["nn", "n"],
    "ja": ["zya", "ja", "jya"],
    "ju": ["zyu", "ju", "jyu"],
    "jo": ["zyo", "jo", "jyo"],
    "sha": ["sya", "sha"],
    "shu": ["syu", "shu"],
    "sho": ["syo", "sho"],
    "cha": ["tya", "cha"],
    "chu": ["tyu", "chu"],
    "cho": ["tyo", "cho"]
  };

  const matchedAliases = aliases[cleanTarget];
  if (matchedAliases && matchedAliases.includes(cleanInput)) {
    return true;
  }

  return false;
}

