/* ===================================================
   Step 10: js/data/vocabData.js
   K-POP・YouTube特化＋韓国語基礎 単語マスタ（120語）
   =================================================== */

// カテゴリ一覧（マイ単語追加時の選択肢にも使用）
export const VOCAB_CATEGORIES = [
  { id: "greeting", label: "あいさつ・返事" },
  { id: "food_drink", label: "食べ物・飲み物" },
  { id: "item", label: "モノ・推し活グッズ" },
  { id: "reaction", label: "YouTubeリアクション・感情" },
  { id: "person", label: "人物・呼び方" },
  { id: "kpop", label: "K-POP・撮影・活動" },
  { id: "place", label: "場所・国" },
  { id: "connector", label: "つなぎ言葉・時間・疑問詞" },
  { id: "verb", label: "基本動詞・表現" }
];

// 単語マスタ配列
export const VOCAB_LIST = [
  // ===================================================
  // Unit 1: あいさつ・返事・超基礎（16語）
  // ===================================================
  { id: "v_u1_01", ko: "안녕하세요", ja: "こんにちは", pron: "annyeonghaseyo (アンニョンハセヨ)", unit: 1, category: "greeting", tags: ["greeting"], emoji: "👋", img: null, isImageQuizOk: true },
  { id: "v_u1_02", ko: "안녕", ja: "やあ / バイバイ（タメ口）", pron: "annyeong (アンニョン)", unit: 1, category: "greeting", tags: ["greeting", "casual"], emoji: "✌️", img: null, isImageQuizOk: true },
  { id: "v_u1_03", ko: "감사합니다", ja: "ありがとうございます", pron: "gamsahamnida (カムサハムニダ)", unit: 1, category: "greeting", tags: ["greeting"], emoji: "🙇", img: null, isImageQuizOk: true },
  { id: "v_u1_04", ko: "고마워요", ja: "ありがとう（丁寧）", pron: "gomawoyo (コマウォヨ)", unit: 1, category: "greeting", tags: ["greeting"], emoji: "💐", img: null, isImageQuizOk: false },
  { id: "v_u1_05", ko: "고마워", ja: "ありがとう（タメ口）", pron: "gomawo (コマウォ)", unit: 1, category: "greeting", tags: ["greeting", "casual"], emoji: "😊", img: null, isImageQuizOk: false },
  { id: "v_u1_06", ko: "죄송합니다", ja: "すみません / ごめんなさい", pron: "joesonghamnida (チェソンハムニダ)", unit: 1, category: "greeting", tags: ["greeting"], emoji: "🙏", img: null, isImageQuizOk: true },
  { id: "v_u1_07", ko: "미안해", ja: "ごめん（タメ口）", pron: "mianhae (ミアネ)", unit: 1, category: "greeting", tags: ["greeting", "casual"], emoji: "💦", img: null, isImageQuizOk: false },
  { id: "v_u1_08", ko: "네", ja: "はい", pron: "ne (ネ)", unit: 1, category: "greeting", tags: ["reply"], emoji: "⭕", img: null, isImageQuizOk: false },
  { id: "v_u1_09", ko: "아니요", ja: "いいえ", pron: "aniyo (アニヨ)", unit: 1, category: "greeting", tags: ["reply"], emoji: "❌", img: null, isImageQuizOk: false },
  { id: "v_u1_10", ko: "응", ja: "うん（タメ口）", pron: "eung (ウン)", unit: 1, category: "greeting", tags: ["reply", "casual"], emoji: "👌", img: null, isImageQuizOk: false },
  { id: "v_u1_11", ko: "아니", ja: "ううん / いや（タメ口）", pron: "ani (アニ)", unit: 1, category: "greeting", tags: ["reply", "casual"], emoji: "🙅", img: null, isImageQuizOk: false },
  { id: "v_u1_12", ko: "사랑해", ja: "愛してる（タメ口）", pron: "saranghae (サランヘ)", unit: 1, category: "reaction", tags: ["casual"], emoji: "💖", img: null, isImageQuizOk: true },
  { id: "v_u1_13", ko: "화이팅", ja: "がんばれ！ / ファイティン", pron: "hwaiting (ファイティン)", unit: 1, category: "reaction", tags: ["kpop"], emoji: "🔥", img: null, isImageQuizOk: true },
  { id: "v_u1_14", ko: "물", ja: "水", pron: "mul (ムル)", unit: 1, category: "food_drink", tags: ["drink"], emoji: "💧", img: null, isImageQuizOk: true },
  { id: "v_u1_15", ko: "밥", ja: "ご飯", pron: "bap (パプ)", unit: 1, category: "food_drink", tags: ["food"], emoji: "🍚", img: null, isImageQuizOk: true },
  { id: "v_u1_16", ko: "빵", ja: "パン", pron: "ppang (パン)", unit: 1, category: "food_drink", tags: ["food"], emoji: "🍞", img: null, isImageQuizOk: true },

  // ===================================================
  // Unit 2: カフェ・食べ物・K-POP身近な外来語（17語）
  // ===================================================
  { id: "v_u2_01", ko: "커피", ja: "コーヒー", pron: "keopi (コピ)", unit: 2, category: "food_drink", tags: ["drink"], emoji: "☕", img: null, isImageQuizOk: true },
  { id: "v_u2_02", ko: "아메리카노", ja: "アメリカーノ", pron: "amerikano (アメリカーノ)", unit: 2, category: "food_drink", tags: ["drink"], emoji: "🧋", img: null, isImageQuizOk: true },
  { id: "v_u2_03", ko: "우유", ja: "牛乳", pron: "uyu (ウユ)", unit: 2, category: "food_drink", tags: ["drink"], emoji: "🥛", img: null, isImageQuizOk: true },
  { id: "v_u2_04", ko: "주스", ja: "ジュース", pron: "juseu (チュス)", unit: 2, category: "food_drink", tags: ["drink"], emoji: "🧃", img: null, isImageQuizOk: true },
  { id: "v_u2_05", ko: "케이크", ja: "ケーキ", pron: "keikeu (ケイク)", unit: 2, category: "food_drink", tags: ["food"], emoji: "🍰", img: null, isImageQuizOk: true },
  { id: "v_u2_06", ko: "사과", ja: "りんご", pron: "sagwa (サグァ)", unit: 2, category: "food_drink", tags: ["food"], emoji: "🍎", img: null, isImageQuizOk: true },
  { id: "v_u2_07", ko: "바나나", ja: "バナナ", pron: "banana (バナナ)", unit: 2, category: "food_drink", tags: ["food"], emoji: "🍌", img: null, isImageQuizOk: true },
  { id: "v_u2_08", ko: "라면", ja: "ラーメン", pron: "ramyeon (ラミョン)", unit: 2, category: "food_drink", tags: ["food"], emoji: "🍜", img: null, isImageQuizOk: true },
  { id: "v_u2_09", ko: "김치", ja: "キムチ", pron: "gimchi (キムチ)", unit: 2, category: "food_drink", tags: ["food"], emoji: "🥬", img: null, isImageQuizOk: true },
  { id: "v_u2_10", ko: "치킨", ja: "チキン", pron: "chikin (チキン)", unit: 2, category: "food_drink", tags: ["food"], emoji: "🍗", img: null, isImageQuizOk: true },
  { id: "v_u2_11", ko: "카메라", ja: "カメラ", pron: "kamera (カメラ)", unit: 2, category: "item", tags: ["item"], emoji: "📷", img: null, isImageQuizOk: true },
  { id: "v_u2_12", ko: "마이크", ja: "マイク", pron: "maikeu (マイク)", unit: 2, category: "item", tags: ["item"], emoji: "🎤", img: null, isImageQuizOk: true },
  { id: "v_u2_13", ko: "버스", ja: "バス", pron: "beoseu (ボス)", unit: 2, category: "item", tags: ["vehicle"], emoji: "🚌", img: null, isImageQuizOk: true },
  { id: "v_u2_14", ko: "택시", ja: "タクシー", pron: "taeksi (テクシ)", unit: 2, category: "item", tags: ["vehicle"], emoji: "🚕", img: null, isImageQuizOk: true },
  { id: "v_u2_15", ko: "핸드폰", ja: "スマホ / 携帯", pron: "haendeupon (ヘンドゥポン)", unit: 2, category: "item", tags: ["item"], emoji: "📱", img: null, isImageQuizOk: true },
  { id: "v_u2_16", ko: "가방", ja: "カバン", pron: "gabang (カバン)", unit: 2, category: "item", tags: ["item"], emoji: "🎒", img: null, isImageQuizOk: true },
  { id: "v_u2_17", ko: "주세요", ja: "ください", pron: "juseyo (チュセヨ)", unit: 2, category: "verb", tags: ["polite_end"], emoji: "🤲", img: null, isImageQuizOk: false },

  // ===================================================
  // Unit 3: YouTubeリアクション＆パンマル感情（19語）
  // ===================================================
  { id: "v_u3_01", ko: "진짜", ja: "マジで / 本当に", pron: "jinjja (チンチャ)", unit: 3, category: "reaction", tags: ["adverb"], emoji: "😲", img: null, isImageQuizOk: false },
  { id: "v_u3_02", ko: "대박", ja: "やばい / すごい", pron: "daebak (テバク)", unit: 3, category: "reaction", tags: ["reaction"], emoji: "🤩", img: null, isImageQuizOk: false },
  { id: "v_u3_03", ko: "완전", ja: "完全に / 超", pron: "wanjeon (ワンジョン)", unit: 3, category: "reaction", tags: ["adverb"], emoji: "💯", img: null, isImageQuizOk: false },
  { id: "v_u3_04", ko: "헐", ja: "えっ / うそ", pron: "heol (ホル)", unit: 3, category: "reaction", tags: ["reaction"], emoji: "😱", img: null, isImageQuizOk: false },
  { id: "v_u3_05", ko: "귀여워", ja: "かわいい（タメ口）", pron: "gwiyeowo (クィヨウォ)", unit: 3, category: "reaction", tags: ["adj_casual"], emoji: "🥰", img: null, isImageQuizOk: false },
  { id: "v_u3_06", ko: "귀여워요", ja: "かわいいです", pron: "gwiyeowoyo (クィヨウォヨ)", unit: 3, category: "reaction", tags: ["adj_polite"], emoji: "🥰", img: null, isImageQuizOk: false },
  { id: "v_u3_07", ko: "예뻐", ja: "きれい / 可愛い（タメ口）", pron: "yeppeo (イェッポ)", unit: 3, category: "reaction", tags: ["adj_casual"], emoji: "✨", img: null, isImageQuizOk: false },
  { id: "v_u3_08", ko: "예뻐요", ja: "きれいです", pron: "yeppeoyo (イェッポヨ)", unit: 3, category: "reaction", tags: ["adj_polite"], emoji: "✨", img: null, isImageQuizOk: false },
  { id: "v_u3_09", ko: "멋있어", ja: "かっこいい（タメ口）", pron: "meosisseo (モシッソ)", unit: 3, category: "reaction", tags: ["adj_casual"], emoji: "😎", img: null, isImageQuizOk: false },
  { id: "v_u3_10", ko: "잘생겼다", ja: "イケメンだ", pron: "jalsaenggyeotda (チャルセンギョッタ)", unit: 3, category: "reaction", tags: ["adj_casual"], emoji: "🌟", img: null, isImageQuizOk: false },
  { id: "v_u3_11", ko: "맛있어", ja: "おいしい（タメ口）", pron: "masisseo (マシッソ)", unit: 3, category: "reaction", tags: ["adj_casual"], emoji: "😋", img: null, isImageQuizOk: false },
  { id: "v_u3_12", ko: "맛있어요", ja: "おいしいです", pron: "masisseoyo (マシッソヨ)", unit: 3, category: "reaction", tags: ["adj_polite"], emoji: "😋", img: null, isImageQuizOk: false },
  { id: "v_u3_13", ko: "웃겨", ja: "ウケる / おもしろい", pron: "utgyeo (ウッキョ)", unit: 3, category: "reaction", tags: ["adj_casual"], emoji: "🤣", img: null, isImageQuizOk: false },
  { id: "v_u3_14", ko: "재밌어", ja: "楽しい / おもしろい", pron: "jaemisseo (チェミッソ)", unit: 3, category: "reaction", tags: ["adj_casual"], emoji: "😆", img: null, isImageQuizOk: false },
  { id: "v_u3_15", ko: "배고파", ja: "お腹すいた（タメ口）", pron: "baegopa (ペゴパ)", unit: 3, category: "reaction", tags: ["adj_casual"], emoji: "🤤", img: null, isImageQuizOk: false },
  { id: "v_u3_16", ko: "졸려", ja: "眠い（タメ口）", pron: "jollyeo (チョルリョ)", unit: 3, category: "reaction", tags: ["adj_casual"], emoji: "😴", img: null, isImageQuizOk: true },
  { id: "v_u3_17", ko: "좋아", ja: "いいね / 好き（タメ口）", pron: "joa (チョア)", unit: 3, category: "reaction", tags: ["adj_casual"], emoji: "👍", img: null, isImageQuizOk: false },
  { id: "v_u3_18", ko: "최고", ja: "最高", pron: "choego (チェゴ)", unit: 3, category: "reaction", tags: ["noun"], emoji: "🏆", img: null, isImageQuizOk: true },
  { id: "v_u3_19", ko: "어떡해", ja: "どうしよう", pron: "eotteokae (オットケ)", unit: 3, category: "reaction", tags: ["reaction"], emoji: "😵", img: null, isImageQuizOk: false },

  // ===================================================
  // Unit 4: 人物・K-POP活動・場所（25語）
  // ===================================================
  { id: "v_u4_01", ko: "저", ja: "私（丁寧）", pron: "jeo (チョ)", unit: 4, category: "person", tags: ["person_polite"], emoji: "🙋", img: null, isImageQuizOk: false },
  { id: "v_u4_02", ko: "나", ja: "私 / 俺（タメ口）", pron: "na (ナ)", unit: 4, category: "person", tags: ["person_casual"], emoji: "🙋‍♂️", img: null, isImageQuizOk: false },
  { id: "v_u4_03", ko: "너", ja: "君 / お前（タメ口）", pron: "neo (ノ)", unit: 4, category: "person", tags: ["person_casual"], emoji: "👉", img: null, isImageQuizOk: false },
  { id: "v_u4_04", ko: "우리", ja: "私たち / うちの", pron: "uri (ウリ)", unit: 4, category: "person", tags: ["person_both"], emoji: "👥", img: null, isImageQuizOk: false },
  { id: "v_u4_05", ko: "친구", ja: "友達", pron: "chingu (チング)", unit: 4, category: "person", tags: ["person_both"], emoji: "🧑‍🤝‍🧑", img: null, isImageQuizOk: true },
  { id: "v_u4_06", ko: "멤버", ja: "メンバー", pron: "membeo (メンボ)", unit: 4, category: "person", tags: ["person_both"], emoji: "🕺", img: null, isImageQuizOk: true },
  { id: "v_u4_07", ko: "팬", ja: "ファン", pron: "paen (ペン)", unit: 4, category: "person", tags: ["person_both"], emoji: "📣", img: null, isImageQuizOk: true },
  { id: "v_u4_08", ko: "오빠", ja: "お兄さん（女性から）", pron: "oppa (オッパ)", unit: 4, category: "person", tags: ["person_both"], emoji: "👦", img: null, isImageQuizOk: false },
  { id: "v_u4_09", ko: "언니", ja: "お姉さん（女性から）", pron: "eonni (オンニ)", unit: 4, category: "person", tags: ["person_both"], emoji: "👧", img: null, isImageQuizOk: false },
  { id: "v_u4_10", ko: "형", ja: "お兄さん（男性から）", pron: "hyeong (ヒョン)", unit: 4, category: "person", tags: ["person_both"], emoji: "🧑", img: null, isImageQuizOk: false },
  { id: "v_u4_11", ko: "누나", ja: "お姉さん（男性から）", pron: "nuna (ヌナ)", unit: 4, category: "person", tags: ["person_both"], emoji: "👩", img: null, isImageQuizOk: false },
  { id: "v_u4_12", ko: "컴백", ja: "カムバック", pron: "keombaek (コムベク)", unit: 4, category: "kpop", tags: ["kpop_event"], emoji: "💿", img: null, isImageQuizOk: true },
  { id: "v_u4_13", ko: "무대", ja: "ステージ", pron: "mudae (ムデ)", unit: 4, category: "kpop", tags: ["kpop_event"], emoji: "🪩", img: null, isImageQuizOk: true },
  { id: "v_u4_14", ko: "연습", ja: "練習", pron: "yeonseup (ヨンスプ)", unit: 4, category: "kpop", tags: ["kpop_event"], emoji: "💦", img: null, isImageQuizOk: false },
  { id: "v_u4_15", ko: "노래", ja: "歌", pron: "norae (ノレ)", unit: 4, category: "kpop", tags: ["kpop_art"], emoji: "🎵", img: null, isImageQuizOk: true },
  { id: "v_u4_16", ko: "춤", ja: "ダンス", pron: "chum (チュム)", unit: 4, category: "kpop", tags: ["kpop_art"], emoji: "💃", img: null, isImageQuizOk: true },
  { id: "v_u4_17", ko: "콘서트", ja: "コンサート", pron: "konseoteu (コンソトゥ)", unit: 4, category: "kpop", tags: ["kpop_event", "place"], emoji: "🏟️", img: null, isImageQuizOk: true },
  { id: "v_u4_18", ko: "촬영", ja: "撮影", pron: "chwaryeong (チャリョン)", unit: 4, category: "kpop", tags: ["kpop_event"], emoji: "🎬", img: null, isImageQuizOk: true },
  { id: "v_u4_19", ko: "녹음", ja: "録音 / レコーディング", pron: "nogeum (ノグム)", unit: 4, category: "kpop", tags: ["kpop_event"], emoji: "🎧", img: null, isImageQuizOk: true },
  { id: "v_u4_20", ko: "연습실", ja: "練習室", pron: "yeonseupsil (ヨンスプシル)", unit: 4, category: "place", tags: ["place"], emoji: "🪞", img: null, isImageQuizOk: false },
  { id: "v_u4_21", ko: "집", ja: "家", pron: "jip (チプ)", unit: 4, category: "place", tags: ["place"], emoji: "🏠", img: null, isImageQuizOk: true },
  { id: "v_u4_22", ko: "한국", ja: "韓国", pron: "hanguk (ハングク)", unit: 4, category: "place", tags: ["place"], emoji: "🇰🇷", img: null, isImageQuizOk: true },
  { id: "v_u4_23", ko: "일본", ja: "日本", pron: "ilbon (イルボン)", unit: 4, category: "place", tags: ["place"], emoji: "🇯🇵", img: null, isImageQuizOk: true },
  { id: "v_u4_24", ko: "서울", ja: "ソウル", pron: "seoul (ソウル)", unit: 4, category: "place", tags: ["place"], emoji: "🏙️", img: null, isImageQuizOk: true },
  { id: "v_u4_25", ko: "카페", ja: "カフェ", pron: "kape (カペ)", unit: 4, category: "place", tags: ["place"], emoji: "🏪", img: null, isImageQuizOk: true },

  // ===================================================
  // Unit 5: YouTubeつなぎ言葉・時間・疑問詞（19語）
  // ===================================================
  { id: "v_u5_01", ko: "근데", ja: "でも / ところで", pron: "geunde (クンデ)", unit: 5, category: "connector", tags: ["connector"], emoji: "💬", img: null, isImageQuizOk: false },
  { id: "v_u5_02", ko: "그래서", ja: "だから", pron: "geuraeseo (クレソ)", unit: 5, category: "connector", tags: ["connector"], emoji: "➡️", img: null, isImageQuizOk: false },
  { id: "v_u5_03", ko: "그냥", ja: "ただ / なんとなく", pron: "geunyang (クニャン)", unit: 5, category: "connector", tags: ["adverb"], emoji: "🤷", img: null, isImageQuizOk: false },
  { id: "v_u5_04", ko: "솔직히", ja: "正直", pron: "soljiki (ソルチキ)", unit: 5, category: "connector", tags: ["adverb"], emoji: "🤫", img: null, isImageQuizOk: false },
  { id: "v_u5_05", ko: "약간", ja: "ちょっと / なんか", pron: "yakgan (ヤッカン)", unit: 5, category: "connector", tags: ["adverb"], emoji: "🤏", img: null, isImageQuizOk: false },
  { id: "v_u5_06", ko: "아무튼", ja: "とにかく", pron: "amuteun (アムトゥン)", unit: 5, category: "connector", tags: ["connector"], emoji: "🌀", img: null, isImageQuizOk: false },
  { id: "v_u5_07", ko: "갑자기", ja: "急に / いきなり", pron: "gapjagi (カプチャギ)", unit: 5, category: "connector", tags: ["adverb"], emoji: "⚡", img: null, isImageQuizOk: false },
  { id: "v_u5_08", ko: "지금", ja: "今", pron: "jigeum (チグム)", unit: 5, category: "connector", tags: ["time"], emoji: "⌚", img: null, isImageQuizOk: false },
  { id: "v_u5_09", ko: "오늘", ja: "今日", pron: "oneul (オヌル)", unit: 5, category: "connector", tags: ["time"], emoji: "📅", img: null, isImageQuizOk: false },
  { id: "v_u5_10", ko: "내일", ja: "明日", pron: "naeil (ネイル)", unit: 5, category: "connector", tags: ["time"], emoji: "🌅", img: null, isImageQuizOk: false },
  { id: "v_u5_11", ko: "어제", ja: "昨日", pron: "eoje (オジェ)", unit: 5, category: "connector", tags: ["time"], emoji: "⏮️", img: null, isImageQuizOk: false },
  { id: "v_u5_12", ko: "뭐", ja: "何", pron: "mwo (ムォ)", unit: 5, category: "connector", tags: ["question"], emoji: "❓", img: null, isImageQuizOk: false },
  { id: "v_u5_13", ko: "왜", ja: "なぜ / どうして", pron: "wae (ウェ)", unit: 5, category: "connector", tags: ["question"], emoji: "❔", img: null, isImageQuizOk: false },
  { id: "v_u5_14", ko: "어디", ja: "どこ", pron: "eodi (오ディ -> オディ)".replace("오ディ -> ", ""), unit: 5, category: "connector", tags: ["question"], emoji: "📍", img: null, isImageQuizOk: false },
  { id: "v_u5_15", ko: "언제", ja: "いつ", pron: "eonje (オンジェ)", unit: 5, category: "connector", tags: ["question"], emoji: "🕒", img: null, isImageQuizOk: false },
  { id: "v_u5_16", ko: "누구", ja: "誰", pron: "nugu (ヌグ)", unit: 5, category: "connector", tags: ["question"], emoji: "👤", img: null, isImageQuizOk: false },
  { id: "v_u5_17", ko: "이거", ja: "これ", pron: "igeo (イゴ)", unit: 5, category: "connector", tags: ["thing"], emoji: "👇", img: null, isImageQuizOk: false },
  { id: "v_u5_18", ko: "저거", ja: "あれ", pron: "jeogeo (チョゴ)", unit: 5, category: "connector", tags: ["thing"], emoji: "👉", img: null, isImageQuizOk: false },
  { id: "v_u5_19", ko: "그치", ja: "でしょ？ / そうだよね", pron: "geuchi (クチ)", unit: 5, category: "connector", tags: ["reaction"], emoji: "🤝", img: null, isImageQuizOk: false },

  // ===================================================
  // Unit 6: 基本動詞・推し活フレーズ（24語）
  // ===================================================
  { id: "v_u6_01", ko: "먹어요", ja: "食べます", pron: "meogeoyo (モゴヨ)", unit: 6, category: "verb", tags: ["verb_eat_polite"], emoji: "🍽️", img: null, isImageQuizOk: false },
  { id: "v_u6_02", ko: "먹어", ja: "食べる（タメ口）", pron: "meogeo (モゴ)", unit: 6, category: "verb", tags: ["verb_eat_casual"], emoji: "🍽️", img: null, isImageQuizOk: false },
  { id: "v_u6_03", ko: "마셔요", ja: "飲みます", pron: "masyeoyo (マショヨ)", unit: 6, category: "verb", tags: ["verb_drink_polite"], emoji: "🥤", img: null, isImageQuizOk: false },
  { id: "v_u6_04", ko: "마셔", ja: "飲む（タメ口）", pron: "masyeo (マショ)", unit: 6, category: "verb", tags: ["verb_drink_casual"], emoji: "🥤", img: null, isImageQuizOk: false },
  { id: "v_u6_05", ko: "가요", ja: "行きます", pron: "gayo (カヨ)", unit: 6, category: "verb", tags: ["verb_go_polite"], emoji: "🚶", img: null, isImageQuizOk: false },
  { id: "v_u6_06", ko: "가", ja: "行く（タメ口）", pron: "ga (カ)", unit: 6, category: "verb", tags: ["verb_go_casual"], emoji: "🚶", img: null, isImageQuizOk: false },
  { id: "v_u6_07", ko: "와요", ja: "来ます", pron: "wayo (ワヨ)", unit: 6, category: "verb", tags: ["verb_come_polite"], emoji: "🏃", img: null, isImageQuizOk: false },
  { id: "v_u6_08", ko: "봐요", ja: "見ます", pron: "bwayo (パヨ)", unit: 6, category: "verb", tags: ["verb_see_polite"], emoji: "👀", img: null, isImageQuizOk: false },
  { id: "v_u6_09", ko: "봐", ja: "見る（タメ口）", pron: "bwa (パ)", unit: 6, category: "verb", tags: ["verb_see_casual"], emoji: "👀", img: null, isImageQuizOk: false },
  { id: "v_u6_10", ko: "들어요", ja: "聞きます", pron: "deureoyo (トゥロヨ)", unit: 6, category: "verb", tags: ["verb_listen_polite"], emoji: "👂", img: null, isImageQuizOk: false },
  { id: "v_u6_11", ko: "좋아해요", ja: "好きです", pron: "joahaeyo (チョアヘヨ)", unit: 6, category: "verb", tags: ["verb_like_polite"], emoji: "❤️", img: null, isImageQuizOk: false },
  { id: "v_u6_12", ko: "좋아해", ja: "好き（タメ口）", pron: "joahae (チョアヘ)", unit: 6, category: "verb", tags: ["verb_like_casual"], emoji: "❤️", img: null, isImageQuizOk: false },
  { id: "v_u6_13", ko: "보고 싶어요", ja: "会いたいです / 見たいです", pron: "bogo sipeoyo (ポゴシポヨ)", unit: 6, category: "verb", tags: ["phrase"], emoji: "🥺", img: null, isImageQuizOk: false },
  { id: "v_u6_14", ko: "보고 싶어", ja: "会いたい / 見たい（タメ口）", pron: "bogo sipeo (ポゴシポ)", unit: 6, category: "verb", tags: ["phrase", "casual"], emoji: "🥺", img: null, isImageQuizOk: false },
  { id: "v_u6_15", ko: "있어요", ja: "あります / います", pron: "isseoyo (イッソヨ)", unit: 6, category: "verb", tags: ["verb_exist"], emoji: "🙆", img: null, isImageQuizOk: false },
  { id: "v_u6_16", ko: "없어요", ja: "ありません / いません", pron: "eopseoyo (オプソヨ)", unit: 6, category: "verb", tags: ["verb_exist"], emoji: "🙅", img: null, isImageQuizOk: false },
  { id: "v_u6_17", ko: "알아요", ja: "知っています / わかります", pron: "arayo (アラヨ)", unit: 6, category: "verb", tags: ["verb_know"], emoji: "💡", img: null, isImageQuizOk: false },
  { id: "v_u6_18", ko: "몰라요", ja: "知りません / わかりません", pron: "mollayo (モルラヨ)", unit: 6, category: "verb", tags: ["verb_know"], emoji: "🤷‍♀️", img: null, isImageQuizOk: false },
  { id: "v_u6_19", ko: "몰라", ja: "知らない（タメ口）", pron: "molla (モルラ)", unit: 6, category: "verb", tags: ["verb_know", "casual"], emoji: "🤷‍♀️", img: null, isImageQuizOk: false },
  { id: "v_u6_20", ko: "찍어요", ja: "撮ります", pron: "jjigeoyo (ッチゴヨ)", unit: 6, category: "verb", tags: ["verb_photo"], emoji: "📸", img: null, isImageQuizOk: false },
  { id: "v_u6_21", ko: "기대돼요", ja: "楽しみです", pron: "gidaedwaeyo (キデドゥェヨ)", unit: 6, category: "verb", tags: ["emotion"], emoji: "🤩", img: null, isImageQuizOk: false },
  { id: "v_u6_22", ko: "긴장돼요", ja: "緊張します", pron: "ginjangdwaeyo (キンジャンドゥェヨ)", unit: 6, category: "verb", tags: ["emotion"], emoji: "💓", img: null, isImageQuizOk: false },
  { id: "v_u6_23", ko: "행복해요", ja: "幸せです", pron: "haengbokaeyo (ヘンボケヨ)", unit: 6, category: "verb", tags: ["emotion"], emoji: "🍀", img: null, isImageQuizOk: false },
  { id: "v_u6_24", ko: "수고했어요", ja: "お疲れ様でした", pron: "sugohaesseoyo (スゴヘッソヨ)", unit: 6, category: "verb", tags: ["greeting"], emoji: "👏", img: null, isImageQuizOk: false }
];