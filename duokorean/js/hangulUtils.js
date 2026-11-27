/* ===================================================
   Step 12: js/hangulUtils.js
   ハングルUnicode結合/分解・パッチム判定・2ボル式仮想IME
   =================================================== */

// Unicode標準テーブル
export const CHOSUNG_LIST = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ",
  "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"
];

export const JUNGSUNG_LIST = [
  "ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅘ",
  "ㅙ", "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ", "ㅠ", "ㅡ", "ㅢ", "ㅣ"
];

export const JONGSUNG_LIST = [
  "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ",
  "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ",
  "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"
];

// ローマ字変換テーブル（反切表・簡易ルビ自動補完用）
const CHO_ROMAN = [
  "g", "kk", "n", "d", "tt", "r", "m", "b", "pp",
  "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"
];

const JUNG_ROMAN = [
  "a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa",
  "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"
];

const JONG_ROMAN = [
  "", "k", "k", "k", "n", "n", "n", "t", "l", "k",
  "m", "l", "l", "l", "p", "l", "m", "p", "p", "t",
  "t", "ng", "t", "t", "k", "t", "p", "t"
];

// 複合母音・複合パッチムの結合＆分解マップ
export const COMPOUND_VOWEL_MAP = {
  "ㅗㅏ": "ㅘ", "ㅗㅐ": "ㅙ", "ㅗㅣ": "ㅚ",
  "ㅜㅓ": "ㅝ", "ㅜㅔ": "ㅞ", "ㅜㅣ": "ㅟ",
  "ㅡㅣ": "ㅢ"
};

export const SPLIT_COMPOUND_VOWEL = {
  "ㅘ": ["ㅗ", "ㅏ"], "ㅙ": ["ㅗ", "ㅐ"], "ㅚ": ["ㅗ", "ㅣ"],
  "ㅝ": ["ㅜ", "ㅓ"], "ㅞ": ["ㅜ", "ㅔ"], "ㅟ": ["ㅜ", "ㅣ"],
  "ㅢ": ["ㅡ", "ㅣ"]
};

export const COMPOUND_JONG_MAP = {
  "ㄱㅅ": "ㄳ", "ㄴㅈ": "ㄵ", "ㄴㅎ": "ㄶ",
  "ㄹㄱ": "ㄺ", "ㄹㅁ": "ㄻ", "ㄹㅂ": "ㄼ", "ㄹㅅ": "ㄽ",
  "ㄹㅌ": "ㄾ", "ㄹㅍ": "ㄿ", "ㄹㅎ": "ㅀ", "ㅂㅅ": "ㅄ"
};

export const SPLIT_COMPOUND_JONG = {
  "ㄳ": ["ㄱ", "ㅅ"], "ㄵ": ["ㄴ", "ㅈ"], "ㄶ": ["ㄴ", "ㅎ"],
  "ㄺ": ["ㄹ", "ㄱ"], "ㄻ": ["ㄹ", "ㅁ"], "ㄼ": ["ㄹ", "ㅂ"], "ㄽ": ["ㄹ", "ㅅ"],
  "ㄾ": ["ㄹ", "ㅌ"], "ㄿ": ["ㄹ", "ㅍ"], "ㅀ": ["ㄹ", "ㅎ"], "ㅄ": ["ㅂ", "ㅅ"]
};

// 2ボル式 QWERTY キーボード配列定義（キーボードUI描画にも利用）
export const KEYBOARD_ROWS = [
  [
    { code: "q", normal: "ㅂ", shift: "ㅃ", type: "consonant" },
    { code: "w", normal: "ㅈ", shift: "ㅉ", type: "consonant" },
    { code: "e", normal: "ㄷ", shift: "ㄸ", type: "consonant" },
    { code: "r", normal: "ㄱ", shift: "ㄲ", type: "consonant" },
    { code: "t", normal: "ㅅ", shift: "ㅆ", type: "consonant" },
    { code: "y", normal: "ㅛ", shift: "ㅛ", type: "vowel" },
    { code: "u", normal: "ㅕ", shift: "ㅕ", type: "vowel" },
    { code: "i", normal: "ㅑ", shift: "ㅑ", type: "vowel" },
    { code: "o", normal: "ㅐ", shift: "ㅒ", type: "vowel" },
    { code: "p", normal: "ㅔ", shift: "ㅖ", type: "vowel" }
  ],
  [
    { code: "a", normal: "ㅁ", shift: "ㅁ", type: "consonant" },
    { code: "s", normal: "ㄴ", shift: "ㄴ", type: "consonant" },
    { code: "d", normal: "ㅇ", shift: "ㅇ", type: "consonant" },
    { code: "f", normal: "ㄹ", shift: "ㄹ", type: "consonant" },
    { code: "g", normal: "ㅎ", shift: "ㅎ", type: "consonant" },
    { code: "h", normal: "ㅗ", shift: "ㅗ", type: "vowel" },
    { code: "j", normal: "ㅓ", shift: "ㅓ", type: "vowel" },
    { code: "k", normal: "ㅏ", shift: "ㅏ", type: "vowel" },
    { code: "l", normal: "ㅣ", shift: "ㅣ", type: "vowel" }
  ],
  [
    { code: "z", normal: "ㅋ", shift: "ㅋ", type: "consonant" },
    { code: "x", normal: "ㅌ", shift: "ㅌ", type: "consonant" },
    { code: "c", normal: "ㅊ", shift: "ㅊ", type: "consonant" },
    { code: "v", normal: "ㅍ", shift: "ㅍ", type: "consonant" },
    { code: "b", normal: "ㅠ", shift: "ㅠ", type: "vowel" },
    { code: "n", normal: "ㅜ", shift: "ㅜ", type: "vowel" },
    { code: "m", normal: "ㅡ", shift: "ㅡ", type: "vowel" }
  ]
];

// 高速検索用マップ構築
export const KEY_TO_JAMO = {};
export const JAMO_TO_KEY_INFO = {};

KEYBOARD_ROWS.forEach((row) => {
  row.forEach((k) => {
    KEY_TO_JAMO[k.code] = k.normal;
    KEY_TO_JAMO[k.code.toUpperCase()] = k.shift;
    JAMO_TO_KEY_INFO[k.normal] = { code: k.code, shift: false };
    if (k.shift !== k.normal) {
      JAMO_TO_KEY_INFO[k.shift] = { code: k.code, shift: true };
    }
  });
});

// ===================================================
// 基本ハングル判定・結合・分解・ローマ字化
// ===================================================

export function isCompleteHangul(char) {
  if (!char) return false;
  const code = char.charCodeAt(0);
  return code >= 0xAC00 && code <= 0xD7A3;
}

export function isConsonant(jamo) {
  return CHOSUNG_LIST.includes(jamo) || JONGSUNG_LIST.includes(jamo);
}

export function isVowel(jamo) {
  return JUNGSUNG_LIST.includes(jamo);
}

/**
 * 初声・中声・終声から1文字のハングルを結合する
 */
export function composeHangul(cho, jung, jong = "") {
  const choIdx = CHOSUNG_LIST.indexOf(cho);
  const jungIdx = JUNGSUNG_LIST.indexOf(jung);
  const jongIdx = JONGSUNG_LIST.indexOf(jong);

  if (choIdx !== -1 && jungIdx !== -1 && jongIdx !== -1) {
    const code = 0xAC00 + choIdx * 588 + jungIdx * 28 + jongIdx;
    return String.fromCharCode(code);
  }
  if (cho && !jung) return cho;
  if (!cho && jung) return jung;
  return (cho || "") + (jung || "") + (jong || "");
}

/**
 * ハングル1文字を分解する -> { cho, jung, jong } または null
 */
export function decomposeHangul(char) {
  if (!isCompleteHangul(char)) return null;
  const offset = char.charCodeAt(0) - 0xAC00;
  const choIdx = Math.floor(offset / 588);
  const jungIdx = Math.floor((offset % 588) / 28);
  const jongIdx = offset % 28;
  return {
    cho: CHOSUNG_LIST[choIdx],
    jung: JUNGSUNG_LIST[jungIdx],
    jong: JONGSUNG_LIST[jongIdx]
  };
}

/**
 * 1文字または単語をローマ字に簡易変換（反切表・マイ単語の自動読み用）
 */
export function hangulToRoman(text) {
  if (!text) return "";
  let res = "";
  for (const ch of text) {
    const d = decomposeHangul(ch);
    if (d) {
      const cIdx = CHOSUNG_LIST.indexOf(d.cho);
      const vIdx = JUNGSUNG_LIST.indexOf(d.jung);
      const jIdx = JONGSUNG_LIST.indexOf(d.jong);
      res += CHO_ROMAN[cIdx] + JUNG_ROMAN[vIdx] + JONG_ROMAN[jIdx];
    } else {
      res += ch;
    }
  }
  return res;
}

/**
 * 単語の最後の文字にパッチムがあるか判定
 */
export function hasBatchim(word) {
  if (!word || typeof word !== "string") return false;
  const trimmed = word.trim();
  if (!trimmed) return false;
  const lastChar = trimmed[trimmed.length - 1];
  if (!isCompleteHangul(lastChar)) return false;
  const offset = lastChar.charCodeAt(0) - 0xAC00;
  return (offset % 28) !== 0;
}

/**
 * 単語＋助詞タイプから、パッチムに応じた正しい結合結果とダミー選択肢を返す
 * particleType: "TOPIC" | "SUBJ" | "OBJ" | "COPULA_POLITE" | "COPULA_CASUAL"
 */
export function attachParticle(word, particleType) {
  const batchim = hasBatchim(word);
  let correct = "";
  let wrong = "";
  let jaParticle = "";

  switch (particleType) {
    case "TOPIC":
      correct = batchim ? "은" : "는";
      wrong = batchim ? "는" : "은";
      jaParticle = "は";
      break;
    case "SUBJ":
      correct = batchim ? "이" : "가";
      wrong = batchim ? "가" : "이";
      jaParticle = "が";
      break;
    case "OBJ":
      correct = batchim ? "을" : "를";
      wrong = batchim ? "를" : "을";
      jaParticle = "を";
      break;
    case "COPULA_POLITE":
      correct = batchim ? "이에요" : "예요";
      wrong = batchim ? "예요" : "이에요";
      jaParticle = "です";
      break;
    case "COPULA_CASUAL":
      correct = batchim ? "이야" : "야";
      wrong = batchim ? "야" : "이야";
      jaParticle = "だよ";
      break;
    default:
      return { combined: word, stem: word, particle: "", wrongParticle: "", jaParticle: "", hasBatchim: batchim };
  }

  return {
    combined: word + correct,
    stem: word,
    particle: correct,
    wrongParticle: wrong,
    jaParticle,
    hasBatchim: batchim
  };
}

/**
 * 目標の韓国語テキストを打つための「1打鍵ごとのジャモ配列」を生成
 * （ガイドキーボードで次に押すべきキーを光らせる用）
 * 例: "와" -> ["ㅇ", "ㅗ", "ㅏ"], "한" -> ["ㅎ", "ㅏ", "ㄴ"]
 */
export function getKeySequenceForText(text) {
  const seq = [];
  for (const ch of text) {
    if (ch === " ") {
      seq.push(" ");
      continue;
    }
    const d = decomposeHangul(ch);
    if (d) {
      seq.push(d.cho);
      if (SPLIT_COMPOUND_VOWEL[d.jung]) {
        seq.push(...SPLIT_COMPOUND_VOWEL[d.jung]);
      } else {
        seq.push(d.jung);
      }
      if (d.jong) {
        if (SPLIT_COMPOUND_JONG[d.jong]) {
          seq.push(...SPLIT_COMPOUND_JONG[d.jong]);
        } else {
          seq.push(d.jong);
        }
      }
    } else {
      // ハングル以外の記号等
      seq.push(ch);
    }
  }
  return seq;
}

// ===================================================
// 2ボル式 仮想ハングルIMEオートマタ（鬼火現象対応）
// ===================================================
export class HangulAutomata {
  constructor() {
    this.reset();
  }

  reset() {
    this.committed = "";
    this.cho = "";
    this.jung = "";
    this.jong = "";
  }

  setText(str) {
    this.reset();
    this.committed = str || "";
  }

  getCurrentChar() {
    if (!this.cho && !this.jung && !this.jong) return "";
    return composeHangul(this.cho, this.jung, this.jong);
  }

  getText() {
    return this.committed + this.getCurrentChar();
  }

  flush() {
    const cur = this.getCurrentChar();
    if (cur) {
      this.committed += cur;
      this.cho = "";
      this.jung = "";
      this.jong = "";
    }
  }

  inputSpace() {
    this.flush();
    this.committed += " ";
  }

  inputCharRaw(ch) {
    this.flush();
    this.committed += ch;
  }

  /**
   * 1つの音素（ジャモ）を入力して状態遷移する
   */
  inputJamo(jamo) {
    if (jamo === " ") {
      this.inputSpace();
      return;
    }

    if (isVowel(jamo)) {
      this._handleVowel(jamo);
    } else if (isConsonant(jamo)) {
      this._handleConsonant(jamo);
    } else {
      this.inputCharRaw(jamo);
    }
  }

  /**
   * PC英字キー1文字から直接入力する
   */
  inputQwertyKey(key) {
    if (key === " ") {
      this.inputSpace();
      return true;
    }
    const jamo = KEY_TO_JAMO[key];
    if (jamo) {
      this.inputJamo(jamo);
      return true;
    }
    // 記号など（! ? .）
    if (/[!?.,0-9]/.test(key)) {
      this.inputCharRaw(key);
      return true;
    }
    return false;
  }

  _handleConsonant(c) {
    // 1. まだ何もない -> 初声へ
    if (!this.cho && !this.jung) {
      this.cho = c;
      return;
    }
    // 2. 子音単体がある（母音なし）-> 確定して新しい初声へ
    if (this.cho && !this.jung) {
      this.flush();
      this.cho = c;
      return;
    }
    // 3. 母音単体がある（初声なし）-> 確定して新しい初声へ
    if (!this.cho && this.jung) {
      this.flush();
      this.cho = c;
      return;
    }
    // 4. 初声＋中声があり、終声がない -> 終声（パッチム）に入れる（ただしㄸ,ㅃ,ㅉは不可）
    if (this.cho && this.jung && !this.jong) {
      if (JONGSUNG_LIST.includes(c) && c !== "") {
        this.jong = c;
      } else {
        this.flush();
        this.cho = c;
      }
      return;
    }
    // 5. 初声＋中声＋終声がある -> 複合パッチムになれれば合体、無理なら確定して次へ
    if (this.cho && this.jung && this.jong) {
      const combinedJong = COMPOUND_JONG_MAP[this.jong + c];
      if (combinedJong) {
        this.jong = combinedJong;
      } else {
        this.flush();
        this.cho = c;
      }
    }
  }

  _handleVowel(v) {
    // 1. 初声のみある -> 中声と合体！
    if (this.cho && !this.jung) {
      this.jung = v;
      return;
    }
    // 2. まだ何もない -> 母音単体として中声保持
    if (!this.cho && !this.jung) {
      this.jung = v;
      return;
    }
    // 3. 初声あり・中声あり・終声なし -> 複合母音になれば合体
    if (this.jung && !this.jong) {
      const combinedVowel = COMPOUND_VOWEL_MAP[this.jung + v];
      if (combinedVowel) {
        this.jung = combinedVowel;
      } else {
        this.flush();
        this.jung = v;
      }
      return;
    }
    // 4. 終声あり -> 【鬼火現象】パッチムを次の文字の初声へ移動！
    if (this.cho && this.jung && this.jong) {
      const split = SPLIT_COMPOUND_JONG[this.jong];
      if (split) {
        this.jong = split[0];
        this.flush();
        this.cho = split[1];
        this.jung = v;
      } else {
        const movedConsonant = this.jong;
        this.jong = "";
        this.flush();
        this.cho = movedConsonant;
        this.jung = v;
      }
    }
  }

  backspace() {
    if (this.jong) {
      const split = SPLIT_COMPOUND_JONG[this.jong];
      this.jong = split ? split[0] : "";
      return;
    }
    if (this.jung) {
      const split = SPLIT_COMPOUND_VOWEL[this.jung];
      this.jung = split ? split[0] : "";
      return;
    }
    if (this.cho) {
      this.cho = "";
      return;
    }
    if (this.committed.length > 0) {
      this.committed = this.committed.slice(0, -1);
    }
  }
}