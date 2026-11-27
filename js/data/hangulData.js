/* ===================================================
   Step 9: js/data/hangulData.js
   ハングル基礎データ（母音・子音・合成母音・パッチム・混同ペア）
   =================================================== */

// 基本母音 10個（反切表の横軸にも使用）
export const BASIC_VOWELS = [
  {
    char: "ㅏ",
    speechChar: "아",
    roman: "a",
    kana: "ア",
    hint: "縦棒の右に1本。口を大きく開けて明るく「ア」！"
  },
  {
    char: "ㅑ",
    speechChar: "야",
    roman: "ya",
    kana: "ヤ",
    hint: "「ㅏ(ア)」に棒が1本増えて「ヤ」（yが足されるルール）"
  },
  {
    char: "ㅓ",
    speechChar: "어",
    roman: "eo",
    kana: "オ(口縦)",
    hint: "左向き。「ア」の口のまま喉の奥から「オ」と言う感じ"
  },
  {
    char: "ㅕ",
    speechChar: "여",
    roman: "yeo",
    kana: "ヨ(口縦)",
    hint: "「ㅓ(オ)」に棒が1本増えて「ヨ」"
  },
  {
    char: "ㅗ",
    speechChar: "오",
    roman: "o",
    kana: "オ(口丸)",
    hint: "横棒の上。唇を丸くすぼめて「オ」！（日本語のオに近い）"
  },
  {
    char: "ㅛ",
    speechChar: "요",
    roman: "yo",
    kana: "ヨ(口丸)",
    hint: "「ㅗ(オ)」に棒が1本増えて「ヨ」（〜해요のヨ！）"
  },
  {
    char: "ㅜ",
    speechChar: "우",
    roman: "u",
    kana: "ウ(口丸)",
    hint: "横棒の下に垂れる。唇を丸く突き出して「ウ」"
  },
  {
    char: "ㅠ",
    speechChar: "유",
    roman: "yu",
    kana: "ユ",
    hint: "「ㅜ(ウ)」に棒が1本増えて「ユ」（泣き顔ㅠㅠでもおなじみ）"
  },
  {
    char: "ㅡ",
    speechChar: "으",
    roman: "eu",
    kana: "ウ(口横)",
    hint: "真横の棒そのまま！口を横に「イー」の形に引いたまま「ウ」"
  },
  {
    char: "ㅣ",
    speechChar: "이",
    roman: "i",
    kana: "イ",
    hint: "まっすぐ縦棒。漢字の「一」を縦にした「イ」"
  }
];

// 基本子音 14個（反切表の縦軸にも使用）
export const BASIC_CONSONANTS = [
  {
    char: "ㄱ",
    speechChar: "가",
    name: "기역",
    roman: "g/k",
    kana: "カ・ガ",
    initialRom: "g",
    hint: "カタカナの「カ」の左上に似てる！語頭は「カ」、語中は「ガ」"
  },
  {
    char: "ㄴ",
    speechChar: "나",
    name: "니은",
    roman: "n",
    kana: "ナ",
    initialRom: "n",
    hint: "アルファベット「L」の形だけど、舌先が上の歯裏につく「N(ナ行)」"
  },
  {
    char: "ㄷ",
    speechChar: "다",
    name: "디귿",
    roman: "d/t",
    kana: "タ・ダ",
    initialRom: "d",
    hint: "カタカナの「コ」を反対向きに。語頭は「タ」、語中は「ダ」"
  },
  {
    char: "ㄹ",
    speechChar: "라",
    name: "리을",
    roman: "r/l",
    kana: "ラ",
    initialRom: "r",
    hint: "カタカナの「ラ」をぐにゃっと曲げた形＝「ラ行」"
  },
  {
    char: "ㅁ",
    speechChar: "마",
    name: "미음",
    roman: "m",
    kana: "マ",
    initialRom: "m",
    hint: "「口（마음・口の形）」の四角＝口を閉じて出す「M(マ行)」"
  },
  {
    char: "ㅂ",
    speechChar: "바",
    name: "비읍",
    roman: "b/p",
    kana: "パ・バ",
    initialRom: "b",
    hint: "バケツの形＝バケツの「B/P(パ・バ行)」"
  },
  {
    char: "ㅅ",
    speechChar: "사",
    name: "시옷",
    roman: "s",
    kana: "サ",
    initialRom: "s",
    hint: "漢字の「人」。「사랑(サラン)」の「S(サ行)」！"
  },
  {
    char: "ㅇ",
    speechChar: "아",
    name: "이응",
    roman: "-/ng",
    kana: "ア行",
    initialRom: "",
    hint: "丸は「ゼロ（無音）」。最初にくると後ろの母音そのまま（ア行）"
  },
  {
    char: "ㅈ",
    speechChar: "자",
    name: "지읒",
    roman: "j",
    kana: "チャ・ジャ",
    initialRom: "j",
    hint: "「ㅅ」の上に屋根がついた形。語頭は「チャ」、語中は「ジャ」"
  },
  {
    char: "ㅊ",
    speechChar: "차",
    name: "치읓",
    roman: "ch",
    kana: "チャ(息強)",
    initialRom: "ch",
    hint: "「ㅈ」の上にちょん！息を強く吐き出す「チャ行」"
  },
  {
    char: "ㅋ",
    speechChar: "카",
    name: "키읔",
    roman: "k",
    kana: "カ(息強)",
    initialRom: "k",
    hint: "「ㄱ」に横線が1本追加。息を強く出す「K(カ行)」"
  },
  {
    char: "ㅌ",
    speechChar: "타",
    name: "티읕",
    roman: "t",
    kana: "タ(息強)",
    initialRom: "t",
    hint: "アルファベット「E」に似てるけど息が強い「T(タ行)」"
  },
  {
    char: "ㅍ",
    speechChar: "파",
    name: "피읖",
    roman: "p",
    kana: "パ(息強)",
    initialRom: "p",
    hint: "ギリシャ文字のπ(パイ)に似てる！息が強い「P(パ行)」"
  },
  {
    char: "ㅎ",
    speechChar: "하",
    name: "히읗",
    roman: "h",
    kana: "ハ",
    initialRom: "h",
    hint: "帽子をかぶった「ㅇ」。「하하하(ハハハ)」の「H(ハ行)」"
  }
];

// 濃音 5個（息を出さず喉を詰まらせて強く発音）
export const TENSE_CONSONANTS = [
  {
    char: "ㄲ",
    speechChar: "까",
    name: "쌍기역",
    roman: "kk",
    kana: "ッカ",
    initialRom: "kk",
    hint: "ㄱが2つ！息を出さずに「ッカ」（例：까만색 黒色）"
  },
  {
    char: "ㄸ",
    speechChar: "따",
    name: "쌍디귿",
    roman: "tt",
    kana: "ッタ",
    initialRom: "tt",
    hint: "ㄷが2つ！小さい「ッ」が前につくような「ッタ」（例：또 また）"
  },
  {
    char: "ㅃ",
    speechChar: "빠",
    name: "쌍비읍",
    roman: "pp",
    kana: "ッパ",
    initialRom: "pp",
    hint: "ㅂが2つ！口を強く弾く「ッパ」（例：오빠 オッパ）"
  },
  {
    char: "ㅆ",
    speechChar: "싸",
    name: "쌍시옷",
    roman: "ss",
    kana: "ッサ",
    initialRom: "ss",
    hint: "ㅅが2つ！強い「ッサ」（例：비싸요 高いです）"
  },
  {
    char: "ㅉ",
    speechChar: "짜",
    name: "쌍지읒",
    roman: "jj",
    kana: "ッチャ",
    initialRom: "jj",
    hint: "ㅈが2つ！強い「ッチャ」（例：진짜 マジで）"
  }
];

// 合成母音（二重母音）11個
export const COMPOUND_VOWELS = [
  { char: "ㅐ", speechChar: "애", roman: "ae", kana: "エ", formula: "ㅏ + ㅣ", hint: "「애(エ)」口を少し大きめに開けるエ（現代ではㅔとほぼ同じ音）" },
  { char: "ㅔ", speechChar: "에", roman: "e", kana: "エ", formula: "ㅓ + ㅣ", hint: "「에(エ)」助詞「〜에（〜に）」でも超頻出！" },
  { char: "ㅒ", speechChar: "얘", roman: "yae", kana: "イェ", formula: "ㅑ + ㅣ", hint: "「얘(イェ)」例：얘기(話)" },
  { char: "ㅖ", speechChar: "예", roman: "ye", kana: "イェ", formula: "ㅕ + ㅣ", hint: "「예(イェ)」例：예뻐요(かわいい/きれい)" },
  { char: "ㅘ", speechChar: "와", roman: "wa", kana: "ワ", formula: "ㅗ + ㅏ", hint: "「ㅗ(オ)＋ㅏ(ア)」を速く言うと「와(ワ)」！（와 대박!）" },
  { char: "ㅙ", speechChar: "왜", roman: "wae", kana: "ウェ", formula: "ㅗ + ㅐ", hint: "「왜(ウェ)」＝『なんで？／どうして？』でYouTube超頻出！" },
  { char: "ㅚ", speechChar: "외", roman: "oe", kana: "ウェ", formula: "ㅗ + ㅣ", hint: "「외(ウェ)」例：외국(外国)" },
  { char: "ㅝ", speechChar: "워", roman: "wo", kana: "ウォ", formula: "ㅜ + ㅓ", hint: "「ㅜ(ウ)＋ㅓ(オ)」＝「워(ウォ)」（귀여워 かわいい / 고마워 ありがとう）" },
  { char: "ㅞ", speechChar: "웨", roman: "we", kana: "ウェ", formula: "ㅜ + ㅔ", hint: "「웨(ウェ)」例：웨딩(ウェディング)" },
  { char: "ㅟ", speechChar: "위", roman: "wi", kana: "ウィ", formula: "ㅜ + ㅣ", hint: "「위(ウィ)」例：위(上)" },
  { char: "ㅢ", speechChar: "의", roman: "ui", kana: "ウィ/エ", formula: "ㅡ + ㅣ", hint: "「의(ウィ)」文字の最初はウィ、語中ではイ、助詞『〜の』の時はエと読む！" }
];

// パッチム（終声）代表音 7グループ
export const BATCHIM_GROUPS = [
  {
    repSound: "[k] (ㄱグループ)",
    chars: ["ㄱ", "ㅋ", "ㄲ"],
    tip: "息を止めて喉の奥を閉じる「小さいッ」に似た音（クとは言わない）",
    examples: [
      { word: "책", roman: "chaek", kana: "チェク", meaning: "本" },
      { word: "한국", roman: "hanguk", kana: "ハングク", meaning: "韓国" },
      { word: "밖", roman: "bak", kana: "パク", meaning: "外" }
    ]
  },
  {
    repSound: "[n] (ㄴグループ)",
    chars: ["ㄴ"],
    tip: "舌先を上の歯ぐきにペタッとつけて止める「ン」",
    examples: [
      { word: "산", roman: "san", kana: "サン", meaning: "山" },
      { word: "눈", roman: "nun", kana: "ヌン", meaning: "目 / 雪" },
      { word: "팬", roman: "paen", kana: "ペン", meaning: "ファン" }
    ]
  },
  {
    repSound: "[t] (ㄷグループ)",
    chars: ["ㄷ", "ㅌ", "ㅅ", "ㅆ", "ㅈ", "ㅊ", "ㅎ"],
    tip: "文字は色々あるけど、下のパッチムに来たら全部「ッ」と舌先で息を止める音！",
    examples: [
      { word: "옷", roman: "ot", kana: "オッ", meaning: "服" },
      { word: "꽃", roman: "kkot", kana: "ッコッ", meaning: "花" },
      { word: "맛", roman: "mat", kana: "マッ", meaning: "味" }
    ]
  },
  {
    repSound: "[l] (ㄹグループ)",
    chars: ["ㄹ"],
    tip: "舌先を上の歯の後ろに丸めてくっつける「ル」（Lの音）",
    examples: [
      { word: "물", roman: "mul", kana: "ムル", meaning: "水" },
      { word: "별", roman: "byeol", kana: "ピョル", meaning: "星" },
      { word: "말", roman: "mal", kana: "マル", meaning: "言葉" }
    ]
  },
  {
    repSound: "[m] (ㅁグループ)",
    chars: ["ㅁ"],
    tip: "上下の唇をしっかり閉じて鼻から響かせる「ン（ム）」",
    examples: [
      { word: "밤", roman: "bam", kana: "パム", meaning: "夜" },
      { word: "꿈", roman: "kkum", kana: "ックム", meaning: "夢" },
      { word: "심장", roman: "simjang", kana: "シムジャン", meaning: "心臓" }
    ]
  },
  {
    repSound: "[p] (ㅂグループ)",
    chars: ["ㅂ", "ㅍ"],
    tip: "唇をパッと閉じたまま息を止める「ッ（プ）」",
    examples: [
      { word: "밥", roman: "bap", kana: "パプ", meaning: "ご飯" },
      { word: "집", roman: "jip", kana: "チプ", meaning: "家" },
      { word: "앞", roman: "ap", kana: "アプ", meaning: "前" }
    ]
  },
  {
    repSound: "[ng] (ㅇグループ)",
    chars: ["ㅇ"],
    tip: "口を開けたまま喉の奥から響かせる「ン」（英語の-ingのng）",
    examples: [
      { word: "방", roman: "bang", kana: "パン", meaning: "部屋" },
      { word: "짱", roman: "jjang", kana: "ッチャン", meaning: "最高" },
      { word: "사랑", roman: "sarang", kana: "サラン", meaning: "愛" }
    ]
  }
];

// 音の聞き分け・混同しやすい文字グループ（4択問題で賢いダミーを作る用）
export const CONFUSING_CHAR_SETS = [
  // 母音系
  ["아", "어", "오", "우"],
  ["야", "여", "요", "유"],
  ["오", "우", "으", "이"],
  ["아", "야", "어", "여"],
  ["애", "에", "이", "예"],
  ["와", "워", "왜", "위"],
  // 平音・激音・濃音（最重要！）
  ["가", "카", "까", "하"],
  ["다", "타", "따", "라"],
  ["바", "파", "빠", "마"],
  ["자", "차", "짜", "사"],
  ["사", "싸", "자", "아"],
  ["고", "코", "꼬", "구"],
  ["보", "포", "뽀", "모"],
  // パッチム聞き分け系
  ["간", "강", "감", "갈"],
  ["밤", "방", "밥", "발"],
  ["산", "상", "삼", "살"],
  ["안", "앙", "암", "알"],
  ["문", "물", "몸", "목"]
];

// 文字ブロック組み立て（build_hangul）練習用の単音節セット
export const HANGUL_BUILD_TARGETS = [
  { char: "가", parts: ["ㄱ", "ㅏ"], roman: "ga", kana: "カ", hint: "ㄱ(k) + ㅏ(a)" },
  { char: "나", parts: ["ㄴ", "ㅏ"], roman: "na", kana: "ナ", hint: "ㄴ(n) + ㅏ(a) ＝『私』の나!" },
  { char: "다", parts: ["ㄷ", "ㅏ"], roman: "da", kana: "タ", hint: "ㄷ(d) + ㅏ(a)" },
  { char: "라", parts: ["ㄹ", "ㅏ"], roman: "ra", kana: "ラ", hint: "ㄹ(r) + ㅏ(a)" },
  { char: "마", parts: ["ㅁ", "ㅏ"], roman: "ma", kana: "マ", hint: "ㅁ(m) + ㅏ(a)" },
  { char: "바", parts: ["ㅂ", "ㅏ"], roman: "ba", kana: "パ", hint: "ㅂ(b) + ㅏ(a)" },
  { char: "사", parts: ["ㅅ", "ㅏ"], roman: "sa", kana: "サ", hint: "ㅅ(s) + ㅏ(a)" },
  { char: "자", parts: ["ㅈ", "ㅏ"], roman: "ja", kana: "チャ", hint: "ㅈ(j) + ㅏ(a)" },
  { char: "하", parts: ["ㅎ", "ㅏ"], roman: "ha", kana: "ハ", hint: "ㅎ(h) + ㅏ(a)" },
  { char: "너", parts: ["ㄴ", "ㅓ"], roman: "neo", kana: "ノ", hint: "ㄴ(n) + ㅓ(eo) ＝『君』の너!" },
  { char: "고", parts: ["ㄱ", "ㅗ"], roman: "go", kana: "コ", hint: "ㄱ(g) + ㅗ(o) 横母音は下に書く！" },
  { char: "노", parts: ["ㄴ", "ㅗ"], roman: "no", kana: "ノ", hint: "ㄴ(n) + ㅗ(o)" },
  { char: "두", parts: ["ㄷ", "ㅜ"], roman: "du", kana: "トゥ", hint: "ㄷ(d) + ㅜ(u)" },
  { char: "무", parts: ["ㅁ", "ㅜ"], roman: "mu", kana: "ム", hint: "ㅁ(m) + ㅜ(u)" },
  { char: "스", parts: ["ㅅ", "ㅡ"], roman: "seu", kana: "ス", hint: "ㅅ(s) + ㅡ(eu)" },
  { char: "미", parts: ["ㅁ", "ㅣ"], roman: "mi", kana: "ミ", hint: "ㅁ(m) + ㅣ(i)" },
  // パッチム（3パーツ合体）練習
  { char: "한", parts: ["ㅎ", "ㅏ", "ㄴ"], roman: "han", kana: "ハン", hint: "ㅎ + ㅏ + ㄴ（韓国の한！）" },
  { char: "국", parts: ["ㄱ", "ㅜ", "ㄱ"], roman: "guk", kana: "クク", hint: "ㄱ + ㅜ + ㄱ（韓国の국！）" },
  { char: "물", parts: ["ㅁ", "ㅜ", "ㄹ"], roman: "mul", kana: "ムル", hint: "ㅁ + ㅜ + ㄹ（水）" },
  { char: "밥", parts: ["ㅂ", "ㅏ", "ㅂ"], roman: "bap", kana: "パプ", hint: "ㅂ + ㅏ + ㅂ（ご飯）" },
  { char: "방", parts: ["ㅂ", "ㅏ", "ㅇ"], roman: "bang", kana: "パン", hint: "ㅂ + ㅏ + ㅇ（部屋 / バン）" },
  { char: "별", parts: ["ㅂ", "ㅕ", "ㄹ"], roman: "byeol", kana: "ピョル", hint: "ㅂ + ㅕ + ㄹ（星）" },
  { char: "팬", parts: ["ㅍ", "ㅐ", "ㄴ"], roman: "paen", kana: "ペン", hint: "ㅍ + ㅐ + ㄴ（ファン）" },
  { char: "꿈", parts: ["ㄲ", "ㅜ", "ㅁ"], roman: "kkum", kana: "ックム", hint: "ㄲ + ㅜ + ㅁ（夢）" },
  { char: "짱", parts: ["ㅉ", "ㅏ", "ㅇ"], roman: "jjang", kana: "ッチャン", hint: "ㅉ + ㅏ + ㅇ（最高！）" },
  { char: "심", parts: ["ㅅ", "ㅣ", "ㅁ"], roman: "sim", kana: "シム", hint: "ㅅ + ㅣ + ㅁ" }
];