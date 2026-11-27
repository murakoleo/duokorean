/* ===================================================
   Step 11: js/data/courseData.js
   セクション・ユニット・ガイドブック・文テンプレート・フレーズ集
   =================================================== */

// セクション定義（将来Section 4, 5へ拡張可能）
export const SECTIONS = [
  {
    id: 1,
    title: "Section 1：ハングル＆K-POP超入門",
    desc: "文字と音に慣れ、あいさつやカフェ注文ができるようになります。",
    unitIds: [1, 2]
  },
  {
    id: 2,
    title: "Section 2：YouTubeリアクション＆パンマル",
    desc: "動画でよく出るタメ口（パンマル）の感情表現や推し活ワードを学びます。",
    unitIds: [3, 4]
  },
  {
    id: 3,
    title: "Section 3：つなぎ言葉＆会話マスター",
    desc: "「でも」「正直」などのつなぎ言葉と基本動詞で会話の7割を掴みます。",
    unitIds: [5, 6]
  }
];

// ユニット定義（S字パス・ガイドブック含む）
export const UNITS = [
  {
    id: 1,
    sectionId: 1,
    title: "ハングルと基本のあいさつ",
    theme: "theme-green",
    mascot: "🦉",
    guidebook: {
      note: "韓国語には「丁寧語（〜요 / 〜니다）」と「タメ口（パンマル）」の2種類があります。YouTubeではメンバー同士でタメ口、ファンやスタッフには丁寧語を使うので両方セットで覚えよう！",
      phrases: [
        { ko: "안녕하세요", pron: "annyeonghaseyo", ja: "こんにちは（丁寧）" },
        { ko: "안녕", pron: "annyeong", ja: "やあ / バイバイ（タメ口）" },
        { ko: "감사합니다", pron: "gamsahamnida", ja: "ありがとうございます" },
        { ko: "고마워", pron: "gomawo", ja: "ありがとう（タメ口）" },
        { ko: "화이팅!", pron: "hwaiting", ja: "がんばれ！ / ファイティン！" }
      ]
    },
    nodes: [
      { id: "u1_n1", type: "lesson", title: "文字とあいさつ1", totalSteps: 3, modeHint: "intro_hangul" },
      { id: "u1_n2", type: "lesson", title: "返事と基本単語", totalSteps: 3, modeHint: "vocab_mix" },
      { id: "u1_c1", type: "chest", title: "ごほうび宝箱", rewardGems: 25 },
      { id: "u1_n3", type: "review", title: "Unit 1 まとめ", totalSteps: 2, modeHint: "unit_review" }
    ]
  },
  {
    id: 2,
    sectionId: 1,
    title: "カフェ注文＆身近な外来語",
    theme: "theme-blue",
    mascot: "☕",
    guidebook: {
      note: "「커피（コーヒー）」「케이크（ケーキ）」「카메라（カメラ）」など、外来語は覚えたハングルをそのまま読めば意味がわかります！『〇〇 주세요（〜ください）』は魔法のフレーズです。",
      phrases: [
        { ko: "커피 주세요", pron: "keopi juseyo", ja: "コーヒーください" },
        { ko: "물 주세요", pron: "mul juseyo", ja: "お水ください" },
        { ko: "커피예요", pron: "keopiyeyo", ja: "コーヒーです（パッチムなし＋예요）" },
        { ko: "물이에요", pron: "murieyo", ja: "水です（パッチムあり＋이에요）" }
      ]
    },
    nodes: [
      { id: "u2_n1", type: "lesson", title: "カフェの注文", totalSteps: 3, modeHint: "vocab_mix" },
      { id: "u2_n2", type: "lesson", title: "食べ物とグッズ", totalSteps: 3, modeHint: "vocab_mix" },
      { id: "u2_c1", type: "chest", title: "ごほうび宝箱", rewardGems: 30 },
      { id: "u2_n3", type: "review", title: "Unit 2 まとめ", totalSteps: 2, modeHint: "unit_review" }
    ]
  },
  {
    id: 3,
    sectionId: 2,
    title: "YouTubeリアクション＆タメ口",
    theme: "theme-purple",
    mascot: "🤩",
    guidebook: {
      note: "アイドル動画の8割を占めるリアクション！「〜요」を取るとそのままタメ口（パンマル）になる形容詞がたくさんあります（예뻐요 → 예뻐 / 귀여워요 → 귀여워）。",
      phrases: [
        { ko: "진짜 대박!", pron: "jinjja daebak", ja: "マジでやばい！" },
        { ko: "완전 귀여워!", pron: "wanjeon gwiyeowo", ja: "超かわいい！" },
        { ko: "배고파", pron: "baegopa", ja: "お腹すいた（タメ口）" },
        { ko: "어떡해", pron: "eotteokae", ja: "どうしよう！" }
      ]
    },
    nodes: [
      { id: "u3_n1", type: "lesson", title: "リアクション基礎", totalSteps: 3, modeHint: "vocab_mix" },
      { id: "u3_n2", type: "lesson", title: "タメ口で感情表現", totalSteps: 4, modeHint: "sentence_mix" },
      { id: "u3_c1", type: "chest", title: "ごほうび宝箱", rewardGems: 35 },
      { id: "u3_n3", type: "review", title: "Unit 3 まとめ", totalSteps: 2, modeHint: "unit_review" }
    ]
  },
  {
    id: 4,
    sectionId: 2,
    title: "メンバー・場所・K-POP活動",
    theme: "theme-pink",
    mascot: "🎤",
    guidebook: {
      note: "韓国語の助詞「〜は（은/는）」「〜が（이/가）」は、前の文字の下にパッチムがあるかどうかで2パターンに変化します。アプリが自動で色々な単語で練習させてくれますよ！",
      phrases: [
        { ko: "친구는 카페에 있어요", pron: "chinguneun kapee isseoyo", ja: "友達はカフェにいます" },
        { ko: "무대가 기대돼요", pron: "mudaega gidaedwaeyo", ja: "ステージが楽しみです" },
        { ko: "우리 멤버 최고!", pron: "uri membeo choego", ja: "うちのメンバー最高！" }
      ]
    },
    nodes: [
      { id: "u4_n1", type: "lesson", title: "呼び方と場所", totalSteps: 3, modeHint: "vocab_mix" },
      { id: "u4_n2", type: "lesson", title: "ステージと撮影", totalSteps: 4, modeHint: "sentence_mix" },
      { id: "u4_c1", type: "chest", title: "ごほうび宝箱", rewardGems: 40 },
      { id: "u4_n3", type: "review", title: "Unit 4 まとめ", totalSteps: 2, modeHint: "unit_review" }
    ]
  },
  {
    id: 5,
    sectionId: 3,
    title: "会話のつなぎ言葉＆疑問詞",
    theme: "theme-orange",
    mascot: "💬",
    guidebook: {
      note: "YouTubeトークが聞き取れるようになる最大のコツは「근데（でも）」「그냥（ただ）」「솔직히（正直）」「약간（ちょっと）」の4つを耳でキャッチすること！話の方向性が一瞬でわかります。",
      phrases: [
        { ko: "근데 이거 뭐예요?", pron: "geunde igeo mwoyeyo", ja: "ところで、これ何ですか？" },
        { ko: "그냥 집에 있어요", pron: "geunyang jibe isseoyo", ja: "ただ家にいます" },
        { ko: "솔직히 진짜 배고파", pron: "soljiki jinjja baegopa", ja: "正直マジでお腹すいた" }
      ]
    },
    nodes: [
      { id: "u5_n1", type: "lesson", title: "つなぎ言葉4天王", totalSteps: 3, modeHint: "vocab_mix" },
      { id: "u5_n2", type: "lesson", title: "いつ・どこ・何", totalSteps: 4, modeHint: "sentence_mix" },
      { id: "u5_c1", type: "chest", title: "ごほうび宝箱", rewardGems: 45 },
      { id: "u5_n3", type: "review", title: "Unit 5 まとめ", totalSteps: 2, modeHint: "unit_review" }
    ]
  },
  {
    id: 6,
    sectionId: 3,
    title: "基本動詞＆推し活トーク",
    theme: "theme-green",
    mascot: "🎧",
    guidebook: {
      note: "「〜を（을/를）」を使って「コーヒーを飲みます（커피를 마셔요）」「歌が好きです（노래를 좋아해요）」と自然な文を作れるようになりましょう！",
      phrases: [
        { ko: "저는 커피를 마셔요", pron: "jeoneun keopireul masyeoyo", ja: "私はコーヒーを飲みます" },
        { ko: "나는 빵을 먹어", pron: "naneun ppangeul meogeo", ja: "私はパンを食べる（タメ口）" },
        { ko: "우리 팬 보고 싶어요", pron: "uri paen bogo sipeoyo", ja: "うちのファンに会いたいです" }
      ]
    },
    nodes: [
      { id: "u6_n1", type: "lesson", title: "食べる・飲む・行く", totalSteps: 3, modeHint: "sentence_mix" },
      { id: "u6_n2", type: "lesson", title: "好き・会いたい・撮影", totalSteps: 4, modeHint: "sentence_mix" },
      { id: "u6_c1", type: "chest", title: "セクション完了宝箱", rewardGems: 60 },
      { id: "u6_n3", type: "review", title: "総合チャレンジ", totalSteps: 3, modeHint: "unit_review" }
    ]
  }
];

/* ===================================================
   スロット自動置換テンプレート（丸暗記防止エンジン用）
   particle指定の種類:
     "TOPIC"         -> 은 / 는 (〜は)
     "SUBJ"          -> 이 / 가 (〜が)
     "OBJ"           -> 을 / 를 (〜を)
     "COPULA_POLITE" -> 이에요 / 예요 (〜です)
     "COPULA_CASUAL" -> 이야 / 야 (〜だよ)
   =================================================== */
export const SENTENCE_TEMPLATES = [
  // --- Unit 2: カフェ・注文・名詞文 ---
  {
    id: "tpl_u2_drink_order",
    unit: 2,
    parts: [
      { slotTag: "drink", particle: null },
      { text: "주세요", pron: "juseyo" }
    ],
    jaFormat: "{0}をください",
    distractorsKo: ["먹어요", "아니요", "빵"]
  },
  {
    id: "tpl_u2_food_order",
    unit: 2,
    parts: [
      { slotTag: "food", particle: null },
      { text: "주세요", pron: "juseyo" }
    ],
    jaFormat: "{0}をください",
    distractorsKo: ["물", "마이크", "고마워요"]
  },
  {
    id: "tpl_u2_copula_polite",
    unit: 2,
    parts: [
      { slotTag: "item", particle: "COPULA_POLITE" }
    ],
    jaFormat: "{0}です",
    distractorsKo: ["주세요", "커피", "네"]
  },

  // --- Unit 3: リアクション＆パンマル ---
  {
    id: "tpl_u3_really_adj",
    unit: 3,
    parts: [
      { text: "진짜", pron: "jinjja" },
      { slotTag: "adj_casual", excludeKo: ["배고파", "졸려", "잘생겼다"], particle: null }
    ],
    jaFormat: "マジで{0}",
    distractorsKo: ["헐", "배고파", "아니"]
  },
  {
    id: "tpl_u3_totally_adj",
    unit: 3,
    parts: [
      { text: "완전", pron: "wanjeon" },
      { slotTag: "adj_casual", excludeKo: ["배고파", "졸려", "잘생겼다"], particle: null }
    ],
    jaFormat: "超{0}",
    distractorsKo: ["어떡해", "근데", "물"]
  },
  {
    id: "tpl_u3_food_delicious",
    unit: 3,
    parts: [
      { slotTag: "food", particle: "SUBJ" },
      { text: "진짜", pron: "jinjja" },
      { text: "맛있어요", pron: "masisseoyo" }
    ],
    jaFormat: "{0}が本当においしいです",
    distractorsKo: ["귀여워요", "주세요", "마셔요"]
  },

  // --- Unit 4: 人物・場所・K-POP活動 ---
  {
    id: "tpl_u4_person_place",
    unit: 4,
    parts: [
      { slotTag: "person_both", particle: "TOPIC" },
      { slotTag: "place", suffixText: "에", suffixPron: "e", suffixJa: "に" },
      { text: "있어요", pron: "isseoyo" }
    ],
    jaFormat: "{0}は{1}にいます",
    distractorsKo: ["없어요", "가고", "어디"]
  },
  {
    id: "tpl_u4_event_excited",
    unit: 4,
    parts: [
      { slotTag: "kpop_event", particle: "SUBJ" },
      { text: "기대돼요", pron: "gidaedwaeyo" }
    ],
    jaFormat: "{0}が楽しみです",
    distractorsKo: ["긴장돼요", "어제", "없어요"]
  },
  {
    id: "tpl_u4_person_best",
    unit: 4,
    parts: [
      { text: "우리", pron: "uri" },
      { slotTag: "person_both", excludeKo: ["우리"], particle: "SUBJ" },
      { text: "최고예요", pron: "choegoyeyo" }
    ],
    jaFormat: "うちの{0}が最高です",
    distractorsKo: ["누구", "카페", "진짜"]
  },

  // --- Unit 5: つなぎ言葉・時間・疑問詞 ---
  {
    id: "tpl_u5_now_where",
    unit: 5,
    parts: [
      { text: "근데", pron: "geunde" },
      { slotTag: "person_both", excludeKo: ["우리"], particle: "TOPIC" },
      { text: "어디예요", pron: "eodiyeyo" }
    ],
    jaFormat: "ところで{0}はどこですか",
    distractorsKo: ["언제", "누구", "그냥"]
  },
  {
    id: "tpl_u5_just_place",
    unit: 5,
    parts: [
      { text: "그냥", pron: "geunyang" },
      { slotTag: "place", suffixText: "에", suffixPron: "e", suffixJa: "に" },
      { text: "있어요", pron: "isseoyo" }
    ],
    jaFormat: "ただ{0}にいます",
    distractorsKo: ["갑자기", "왜", "없어요"]
  },

  // --- Unit 6: 基本動詞・推し活文 ---
  {
    id: "tpl_u6_drink_polite",
    unit: 6,
    parts: [
      { text: "저는", pron: "jeoneun" },
      { slotTag: "drink", particle: "OBJ" },
      { text: "마셔요", pron: "masyeoyo" }
    ],
    jaFormat: "私は{0}を飲みます",
    distractorsKo: ["먹어요", "봐요", "가요"]
  },
  {
    id: "tpl_u6_drink_casual",
    unit: 6,
    parts: [
      { text: "나는", pron: "naneun" },
      { slotTag: "drink", particle: "OBJ" },
      { text: "마셔", pron: "masyeo" }
    ],
    jaFormat: "私は{0}を飲む（タメ口）",
    distractorsKo: ["먹어", "가", "봐"]
  },
  {
    id: "tpl_u6_eat_polite",
    unit: 6,
    parts: [
      { text: "오늘", pron: "oneul" },
      { slotTag: "food", particle: "OBJ" },
      { text: "먹어요", pron: "meogeoyo" }
    ],
    jaFormat: "今日{0}を食べます",
    distractorsKo: ["마셔요", "어제", "찍어요"]
  },
  {
    id: "tpl_u6_like_kpop",
    unit: 6,
    parts: [
      { slotTag: "person_both", particle: "SUBJ" },
      { slotTag: "kpop_art", particle: "OBJ" },
      { text: "좋아해요", pron: "joahaeyo" }
    ],
    jaFormat: "{0}が{1}を好きです",
    distractorsKo: ["몰라요", "마셔요", "언제"]
  },
  {
    id: "tpl_u6_go_place",
    unit: 6,
    parts: [
      { slotTag: "time", excludeKo: ["어제"], particle: null },
      { slotTag: "place", suffixText: "에", suffixPron: "e", suffixJa: "に" },
      { text: "가요", pron: "gayo" }
    ],
    jaFormat: "{0}、{1}に行きます",
    distractorsKo: ["와요", "있어요", "어제"]
  }
];

/* ===================================================
   固定フレーズ集（YouTubeでそのまま出る自然な言い回し）
   =================================================== */
export const FIXED_SENTENCES = [
  // Unit 1
  { id: "fx_u1_01", unit: 1, ko: ["안녕하세요", "감사합니다"], ja: ["こんにちは", "ありがとうございます"], pron: "annyeonghaseyo gamsahamnida", distractorsKo: ["아니요", "물", "미안해"], distractorsJa: ["いいえ", "さようなら", "ごめん"] },
  { id: "fx_u1_02", unit: 1, ko: ["아니요", "고마워요"], ja: ["いいえ", "ありがとう"], pron: "aniyo gomawoyo", distractorsKo: ["네", "사랑해", "밥"], distractorsJa: ["はい", "すみません", "水"] },
  { id: "fx_u1_03", unit: 1, ko: ["응", "고마워"], ja: ["うん", "ありがとう（タメ口）"], pron: "eung gomawo", distractorsKo: ["아니", "네", "미안해"], distractorsJa: ["ううん", "はい", "ごめん"] },

  // Unit 2
  { id: "fx_u2_01", unit: 2, ko: ["아메리카노", "주세요"], ja: ["アメリカーノ", "ください"], pron: "amerikano juseyo", distractorsKo: ["케이크", "안녕", "물"], distractorsJa: ["ケーキ", "ありがとう", "水"] },
  { id: "fx_u2_02", unit: 2, ko: ["이거", "커피예요"], ja: ["これ", "コーヒーです"], pron: "igeo keopiyeyo", distractorsKo: ["물", "라면", "주세요"], distractorsJa: ["あれ", "水です", "ください"] },

  // Unit 3
  { id: "fx_u3_01", unit: 3, ko: ["대박", "완전", "귀여워"], ja: ["やばい", "超", "かわいい"], pron: "daebak wanjeon gwiyeowo", distractorsKo: ["배고파", "졸려", "어떡해"], distractorsJa: ["お腹すいた", "眠い", "かっこいい"] },
  { id: "fx_u3_02", unit: 3, ko: ["헐", "진짜", "웃겨"], ja: ["えっ", "マジで", "ウケる"], pron: "heol jinjja utgyeo", distractorsKo: ["맛있어", "최고", "예뻐"], distractorsJa: ["おいしい", "最高", "眠い"] },
  { id: "fx_u3_03", unit: 3, ko: ["나", "지금", "배고파"], ja: ["私", "今", "お腹すいた"], pron: "na jigeum baegopa", distractorsKo: ["졸려", "좋아", "고마워"], distractorsJa: ["眠い", "昨日", "おいしい"] },

  // Unit 4
  { id: "fx_u4_01", unit: 4, ko: ["우리", "팬", "고마워요"], ja: ["うちの", "ファン", "ありがとう"], pron: "uri paen gomawoyo", distractorsKo: ["친구", "미안해", "카페"], distractorsJa: ["友達", "ごめん", "家"] },
  { id: "fx_u4_02", unit: 4, ko: ["오늘", "연습실에", "있어요"], ja: ["今日", "練習室に", "います"], pron: "oneul yeonseupsire isseoyo", distractorsKo: ["없어요", "집에", "콘서트"], distractorsJa: ["ありません", "家に", "明日"] },
  { id: "fx_u4_03", unit: 4, ko: ["오빠", "화이팅"], ja: ["オッパ", "がんばれ"], pron: "oppa hwaiting", distractorsKo: ["언니", "안녕", "사랑해"], distractorsJa: ["オンニ", "バイバイ", "ありがとう"] },

  // Unit 5
  { id: "fx_u5_01", unit: 5, ko: ["근데", "이거", "뭐예요"], ja: ["でも", "これ", "何ですか"], pron: "geunde igeo mwoyeyo", distractorsKo: ["저거", "왜", "누구"], distractorsJa: ["あれ", "どこ", "いつ"] },
  { id: "fx_u5_02", unit: 5, ko: ["솔직히", "약간", "긴장돼요"], ja: ["正直", "ちょっと", "緊張します"], pron: "soljiki yakgan ginjangdwaeyo", distractorsKo: ["그냥", "갑자기", "배고파"], distractorsJa: ["ただ", "急に", "幸せです"] },
  { id: "fx_u5_03", unit: 5, ko: ["아무튼", "오늘", "최고야"], ja: ["とにかく", "今日", "最高だよ"], pron: "amuteun oneul choegoya", distractorsKo: ["내일", "어제", "그치"], distractorsJa: ["明日", "昨日", "でしょ"] },

  // Unit 6
  { id: "fx_u6_01", unit: 6, ko: ["우리", "멤버", "보고 싶어"], ja: ["うちの", "メンバーに", "会いたい"], pron: "uri membeo bogo sipeo", distractorsKo: ["몰라", "먹어", "마셔"], distractorsJa: ["知らない", "食べる", "行く"] },
  { id: "fx_u6_02", unit: 6, ko: ["오늘", "진짜", "수고했어요"], ja: ["今日", "本当に", "お疲れ様でした"], pron: "oneul jinjja sugohaesseoyo", distractorsKo: ["내일", "기대돼요", "몰라요"], distractorsJa: ["明日", "楽しみです", "知っています"] },
  { id: "fx_u6_03", unit: 6, ko: ["내일", "카메라", "찍어요"], ja: ["明日", "カメラ", "撮ります"], pron: "naeil kamera jjigeoyo", distractorsKo: ["들어요", "봐요", "없어요"], distractorsJa: ["聞きます", "見ます", "行きます"] }
];