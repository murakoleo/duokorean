/* ===================================================
   Step 16: js/questionGenerator.js
   スマート出題スコアリング・スロット文展開・10種問題生成エンジン
   =================================================== */

import {
  BASIC_VOWELS,
  BASIC_CONSONANTS,
  CONFUSING_CHAR_SETS,
  HANGUL_BUILD_TARGETS
} from "./data/hangulData.js";
import { VOCAB_LIST } from "./data/vocabData.js";
import { SENTENCE_TEMPLATES, FIXED_SENTENCES } from "./data/courseData.js";
import { attachParticle, hangulToRoman } from "./hangulUtils.js";
import { getDueSrsVocabIds } from "./gamification.js";
import { isSpeechRecognitionSupported } from "./audio.js";

// ===================================================
// ヘルパー関数
// ===================================================

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 単語マスタ＋マイ単語＋追加パックを統合して返す
 */
export function getAllVocab(state) {
  const custom = (state.customVocab || []).map((v) => ({ ...v, isCustom: true }));
  const pack = state.customPacks?.vocab || [];
  return [...VOCAB_LIST, ...pack, ...custom];
}

export function getAllFixedSentences(state) {
  const pack = state.customPacks?.sentences || [];
  return [...FIXED_SENTENCES, ...pack];
}

/**
 * 単語の優先度スコア計算（未学習・苦手・復習期限・直近非出題を高優先）
 */
function pickWeightedItem(items, state, sessionUsedIds, idGetter = (x) => x.id) {
  if (!items || items.length === 0) return null;

  const recentSet = new Set(state.recentHistory || []);
  const freshItems = items.filter((item) => !sessionUsedIds.has(idGetter(item)));
  const candidates = freshItems.length > 0 ? freshItems : items;

  const scored = candidates.map((item) => {
    const id = idGetter(item);
    let weight = 10;

    if (recentSet.has(id)) weight -= 6;
    if (item.isCustom) weight += 4;

    const srs = state.srsVocab?.[id];
    if (!srs) {
      weight += 8; // まだ1度も触れていない単語は最優先！
    } else {
      weight += Math.max(0, 6 - (srs.level || 0));
      weight += Math.min(8, (srs.wrongCount || 0) * 3);
    }

    return { item, weight: Math.max(1, weight) + Math.random() * 6 };
  });

  scored.sort((a, b) => b.weight - a.weight);
  const picked = scored[0].item;
  sessionUsedIds.add(idGetter(picked));
  return picked;
}

/**
 * 直近履歴（最大20件）にIDを記録して連続重複を防止
 */
export function recordRecentIds(state, ids) {
  if (!Array.isArray(state.recentHistory)) state.recentHistory = [];
  ids.forEach((id) => {
    if (!id) return;
    state.recentHistory = state.recentHistory.filter((x) => x !== id);
    state.recentHistory.push(id);
  });
  if (state.recentHistory.length > 20) {
    state.recentHistory = state.recentHistory.slice(-20);
  }
}

// ===================================================
// スロットテンプレート展開エンジン
// ===================================================

function expandTemplate(template, vocabPool, state, sessionUsedVocabIds) {
  const koTokens = [];
  const koTokenObjects = [];
  const slotWordsForJa = [];
  const usedVocabIds = [];
  let blankCandidate = null;

  for (const part of template.parts) {
    if (part.slotTag) {
      // 該当タグを持ち、除外リストにない単語を探す
      let candidates = vocabPool.filter(
        (v) =>
          v.unit <= template.unit &&
          Array.isArray(v.tags) &&
          v.tags.includes(part.slotTag) &&
          !(part.excludeKo || []).includes(v.ko)
      );
      if (candidates.length === 0) {
        candidates = vocabPool.filter(
          (v) => Array.isArray(v.tags) && v.tags.includes(part.slotTag)
        );
      }
      if (candidates.length === 0) return null;

      const word = pickWeightedItem(candidates, state, sessionUsedVocabIds);
      usedVocabIds.push(word.id);

      let finalKo = word.ko;
      let finalPron = hangulToRoman(word.ko);
      // 日本語訳の括弧メモ（例："（タメ口）"）を取り除いて綺麗に文へ埋め込む
      const cleanJa = word.ja.split(" / ")[0].replace(/（.*?）/g, "").trim();
      slotWordsForJa.push(cleanJa);

      if (part.particle) {
        const pInfo = attachParticle(word.ko, part.particle);
        // 穴埋め用に「語幹＋空欄」の情報も記録（まだ他の穴埋め候補がなければ）
        if (!blankCandidate) {
          const beforeText = [...koTokens, word.ko].join(" ");
          blankCandidate = {
            before: beforeText,
            afterPlaceholderIdx: koTokens.length,
            answer: pInfo.particle,
            wrong: pInfo.wrongParticle,
            jaParticle: pInfo.jaParticle
          };
        }
        finalKo = pInfo.combined;
        finalPron = hangulToRoman(finalKo);
      } else if (part.suffixText) {
        finalKo = word.ko + part.suffixText;
        finalPron = hangulToRoman(finalKo);
      }

      koTokens.push(finalKo);
      koTokenObjects.push({ text: finalKo, pron: finalPron });
    } else if (part.text) {
      koTokens.push(part.text);
      koTokenObjects.push({ text: part.text, pron: part.pron || hangulToRoman(part.text) });
    }
  }

  let jaSentence = template.jaFormat;
  slotWordsForJa.forEach((jaWord, idx) => {
    jaSentence = jaSentence.replace(`{${idx}}`, jaWord);
  });

  if (blankCandidate) {
    const afterTokens = koTokens.slice(blankCandidate.afterPlaceholderIdx + 1);
    blankCandidate.after = afterTokens.join(" ");
    blankCandidate.fullSpeech = koTokens.join(" ");
    blankCandidate.jaTranslation = jaSentence;
  }

  return {
    id: `${template.id}_${usedVocabIds.join("_")}`,
    unit: template.unit,
    koTokens,
    koTokenObjects,
    jaTokens: jaSentence.split(/(?=[をがはにで、])|(?<=[をがはにで、])/).filter(Boolean),
    jaSentence,
    speech: koTokens.join(" "),
    pron: koTokenObjects.map((t) => t.pron).join(" "),
    distractorsKo: template.distractorsKo || [],
    blankCandidate,
    vocabIds: usedVocabIds
  };
}

// ===================================================
// 10種類の問題ビルダー
// ===================================================

// 1. 音声 → 似たハングル文字4択
export function buildListenSelectCharQuestion() {
  const set = CONFUSING_CHAR_SETS[Math.floor(Math.random() * CONFUSING_CHAR_SETS.length)];
  const answer = set[Math.floor(Math.random() * set.length)];
  const choices = shuffle(set).map((ch) => ({
    char: ch,
    roman: hangulToRoman(ch)
  }));

  return {
    id: `q_lchar_${answer}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    type: "listen_select_char",
    tag: "HANGUL",
    title: "聞こえたハングル文字を選んでください",
    speech: answer,
    answer,
    hangulChar: answer,
    choices
  };
}

// 2. ハングルパーツ組み立て（Unicode合体）
export function buildHangulAssembleQuestion(unit = 1) {
  const poolTargets =
    unit <= 1 ? HANGUL_BUILD_TARGETS.slice(0, 16) : HANGUL_BUILD_TARGETS;
  const target = poolTargets[Math.floor(Math.random() * poolTargets.length)];

  const allDummyJamo = ["ㄱ", "ㄴ", "ㄷ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅎ", "ㅏ", "ㅓ", "ㅗ", "ㅜ", "ㅡ", "ㅣ"];
  const dummies = shuffle(allDummyJamo.filter((j) => !target.parts.includes(j))).slice(0, 3);
  const partsPool = shuffle([...target.parts, ...dummies]);

  return {
    id: `q_build_${target.char}_${Math.random().toString(36).slice(2, 6)}`,
    type: "build_hangul",
    tag: "HANGUL",
    title: "パーツを順番に選んで文字を組み立てよう",
    speech: target.char,
    targetChar: target.char,
    roman: `${target.roman} (${target.kana})`,
    hint: target.hint,
    answerParts: target.parts,
    partsPool,
    hangulChar: target.char
  };
}

// 3. イラスト/画像＋音声カード選択（画像なし時は自動テキストカード）
export function buildSelectImageCardQuestion(targetVocab, allVocab, tag = "WORD") {
  // 同カテゴリから優先的に賢いダミーを3つ選ぶ
  let sameCat = allVocab.filter(
    (v) => v.id !== targetVocab.id && v.category === targetVocab.category
  );
  if (sameCat.length < 3) {
    const others = allVocab.filter(
      (v) => v.id !== targetVocab.id && !sameCat.some((s) => s.id === v.id)
    );
    sameCat = [...sameCat, ...shuffle(others)];
  }
  const dummies = shuffle(sameCat).slice(0, 3);
  const choices = shuffle([targetVocab, ...dummies]).map((v) => ({
    id: v.id,
    ko: v.ko,
    pron: v.pron || hangulToRoman(v.ko),
    emoji: v.emoji || "💬",
    img: v.img || null
  }));

  const cleanJa = targetVocab.ja.split(" / ")[0];
  return {
    id: `q_img_${targetVocab.id}`,
    type: "select_image_card",
    tag,
    title: `「${cleanJa}」はどれ？`,
    speech: targetVocab.ko,
    answer: targetVocab.ko,
    vocabId: targetVocab.id,
    choices
  };
}

// 4. ペアマッチ（日↔韓 または 音声↔文字）
export function buildMatchPairsQuestion(vocabCandidates, mode = "meaning") {
  if (mode === "audio") {
    const set = shuffle(CONFUSING_CHAR_SETS[Math.floor(Math.random() * CONFUSING_CHAR_SETS.length)]).slice(0, 4);
    const pairs = set.map((ch, idx) => ({
      id: `mp_a_${idx}`,
      leftText: "🔊 聞く",
      leftSpeech: ch,
      leftPron: "",
      rightText: ch,
      rightSub: hangulToRoman(ch),
      hangulChar: ch
    }));
    return {
      id: `q_match_audio_${Date.now()}`,
      type: "match_pairs",
      tag: "HANGUL",
      matchMode: "audio",
      title: "音声とハングル文字をマッチさせよう",
      pairs
    };
  }

  const picked = shuffle(vocabCandidates).slice(0, 5);
  const pairs = picked.map((v) => ({
    id: v.id,
    vocabId: v.id,
    leftText: v.ko,
    leftSpeech: v.ko,
    leftPron: v.pron || hangulToRoman(v.ko),
    rightText: v.ja.split(" / ")[0],
    rightSub: ""
  }));

  return {
    id: `q_match_meaning_${Date.now()}`,
    type: "match_pairs",
    tag: "MATCH",
    matchMode: "meaning",
    title: "同じ意味のペアをタップして消そう",
    pairs
  };
}

// 5. 画像フラッシュカード（思い出し復習）
export function buildFlashcardQuestion(targetVocab) {
  return {
    id: `q_flash_${targetVocab.id}`,
    type: "image_flashcard",
    tag: "FLASHCARD",
    title: "これ、韓国語で何て言う？（思い出してから確認！）",
    vocabId: targetVocab.id,
    ko: targetVocab.ko,
    ja: targetVocab.ja,
    pron: targetVocab.pron || hangulToRoman(targetVocab.ko),
    emoji: targetVocab.emoji || "💡",
    img: targetVocab.img || null,
    speech: targetVocab.ko
  };
}

// 6. 単語並び替え（日→韓 / 韓→日）
export function buildArrangeWordsQuestion(sentenceObj, direction = "ja2ko", vocabPool = []) {
  if (direction === "ja2ko" && sentenceObj.koTokens) {
    const ansTokens = sentenceObj.koTokens;
    const tokenObjs = sentenceObj.koTokenObjects || ansTokens.map((t) => ({ text: t, pron: hangulToRoman(t) }));

    // ダミー単語を2〜3個追加
    const dummyTexts = [...(sentenceObj.distractorsKo || [])];
    while (dummyTexts.length < 2 && vocabPool.length > 0) {
      const randV = vocabPool[Math.floor(Math.random() * vocabPool.length)];
      if (!ansTokens.includes(randV.ko) && !dummyTexts.includes(randV.ko)) {
        dummyTexts.push(randV.ko);
      }
    }
    const dummyObjs = dummyTexts.slice(0, 3).map((t) => ({ text: t, pron: hangulToRoman(t) }));

    return {
      id: `q_arr_${sentenceObj.id}_ja2ko`,
      type: "arrange_words",
      tag: "TRANSLATE",
      direction: "ja2ko",
      title: "韓国語に並べてください",
      promptText: sentenceObj.jaSentence || (sentenceObj.ja || []).join(" "),
      promptPron: "",
      speech: sentenceObj.speech || ansTokens.join(" "),
      answerTokens: ansTokens,
      choicesTokens: shuffle([...tokenObjs, ...dummyObjs]),
      vocabIds: sentenceObj.vocabIds || []
    };
  }

  // 韓→日（固定文などja配列がある場合）
  const ansJa = sentenceObj.ja || [sentenceObj.jaSentence];
  const dummyJa = (sentenceObj.distractorsJa || ["さようなら", "わかりません"]).slice(0, 2);
  return {
    id: `q_arr_${sentenceObj.id}_ko2ja`,
    type: "arrange_words",
    tag: "TRANSLATE",
    direction: "ko2ja",
    title: "日本語に訳してください",
    promptText: (sentenceObj.ko || sentenceObj.koTokens).join(" "),
    promptPron: sentenceObj.pron || "",
    speech: sentenceObj.speech || (sentenceObj.ko || sentenceObj.koTokens).join(" "),
    answerTokens: ansJa,
    choicesTokens: shuffle([...ansJa, ...dummyJa].map((t) => ({ text: t, pron: "" }))),
    vocabIds: sentenceObj.vocabIds || []
  };
}

// 7. 穴埋め選択（パッチム助詞・活用特化）
export function buildFillBlankQuestion(expandedSentence) {
  const b = expandedSentence.blankCandidate;
  if (!b) return null;

  const extraDummies = ["에", "도"].filter((x) => x !== b.answer && x !== b.wrong);
  const choices = shuffle([b.answer, b.wrong, extraDummies[0]]).map((t) => ({
    text: t,
    pron: hangulToRoman(t)
  }));

  return {
    id: `q_blank_${expandedSentence.id}`,
    type: "fill_blank",
    tag: "GRAMMAR",
    title: "パッチムに注意して空欄を埋めよう",
    beforeBlank: b.before,
    afterBlank: b.after,
    fullSpeech: b.fullSpeech,
    jaTranslation: b.jaTranslation,
    answer: b.answer,
    choices,
    vocabIds: expandedSentence.vocabIds || []
  };
}

// 8. リスニング並び替え（音声のみ）
export function buildListenArrangeQuestion(sentenceObj, vocabPool = []) {
  const ansTokens = sentenceObj.koTokens || sentenceObj.ko;
  const tokenObjs = sentenceObj.koTokenObjects || ansTokens.map((t) => ({ text: t, pron: hangulToRoman(t) }));

  const dummyTexts = [...(sentenceObj.distractorsKo || [])];
  while (dummyTexts.length < 2 && vocabPool.length > 0) {
    const randV = vocabPool[Math.floor(Math.random() * vocabPool.length)];
    if (!ansTokens.includes(randV.ko) && !dummyTexts.includes(randV.ko)) {
      dummyTexts.push(randV.ko);
    }
  }
  const dummyObjs = dummyTexts.slice(0, 2).map((t) => ({ text: t, pron: hangulToRoman(t) }));

  return {
    id: `q_larr_${sentenceObj.id}`,
    type: "listen_arrange",
    tag: "LISTENING",
    title: "音声を聞いて（🐢ゆっくり / 🐇YouTube速度も可）、文を作ろう",
    speech: sentenceObj.speech || ansTokens.join(" "),
    jaTranslation: sentenceObj.jaSentence || (sentenceObj.ja || []).join(" "),
    answerTokens: ansTokens,
    choicesTokens: shuffle([...tokenObjs, ...dummyObjs]),
    vocabIds: sentenceObj.vocabIds || []
  };
}

// 9. タイピング入力問題
export function buildTypeAnswerQuestion(targetKo, promptJa, pron, vocabId = null, assistLevel = 1) {
  return {
    id: `q_type_${vocabId || Date.now()}`,
    type: "type_answer",
    tag: "TYPING",
    title: "韓国語でタイピングしてみよう",
    promptJa,
    answerKo: targetKo,
    pron: pron || hangulToRoman(targetKo),
    speech: targetKo,
    assistLevel,
    vocabId
  };
}

// 10. スピーキング発音チェック
export function buildSpeakSentenceQuestion(targetKo, ja, pron, vocabId = null) {
  return {
    id: `q_spk_${vocabId || Date.now()}`,
    type: "speak_sentence",
    tag: "SPEAKING",
    title: "声に出して言ってみよう",
    targetKo,
    ja,
    pron: pron || hangulToRoman(targetKo),
    speech: targetKo,
    vocabId
  };
}

// ===================================================
// メイン：レッスン6問のスマート生成
// ===================================================

export function generateLessonQuestions(state, options = {}) {
  const {
    mode = "node", // "node" | "hangul" | "srs" | "mistakes" | "custom"
    unitId = 1,
    node = null,
    isLegendary = false
  } = options;

  const allVocab = getAllVocab(state);
  const allFixed = getAllFixedSentences(state);
  const sessionUsedVocabIds = new Set();
  const questions = [];

  // --- モードA：ハングルタブからの「文字レッスン6問」 ---
  if (mode === "hangul") {
    questions.push(buildListenSelectCharQuestion());
    questions.push(buildHangulAssembleQuestion(1));
    questions.push(buildListenSelectCharQuestion());
    questions.push(buildHangulAssembleQuestion(2));
    questions.push(buildMatchPairsQuestion([], "audio"));
    questions.push(buildListenSelectCharQuestion());
    return questions;
  }

  // --- モードB：間違い直し（ハート回復） ---
  if (mode === "mistakes") {
    const savedMistakes = [...(state.mistakes || [])];
    for (let i = 0; i < Math.min(6, savedMistakes.length); i++) {
      const m = savedMistakes[i];
      if (m.questionSnapshot) {
        questions.push({ ...m.questionSnapshot, tag: "MISTAKE", mistakeId: m.id });
      }
    }
    // 6問未満なら既存単語から補填
    while (questions.length < 6 && allVocab.length > 0) {
      const v = pickWeightedItem(allVocab, state, sessionUsedVocabIds);
      questions.push(buildSelectImageCardQuestion(v, allVocab, "REVIEW"));
    }
    return questions;
  }

  // --- モードC：SRS 忘却曲線復習 ---
  if (mode === "srs") {
    const dueIds = getDueSrsVocabIds(state);
    let targetPool = allVocab.filter((v) => dueIds.includes(v.id));
    if (targetPool.length < 4) {
      targetPool = [...targetPool, ...shuffle(allVocab).slice(0, 6)];
    }

    for (let i = 0; i < 6; i++) {
      const v = pickWeightedItem(targetPool, state, sessionUsedVocabIds);
      if (!v) break;
      if (i === 0 || i === 3) {
        questions.push(buildSelectImageCardQuestion(v, allVocab, "SRS REVIEW"));
      } else if (i === 1) {
        questions.push(buildMatchPairsQuestion(targetPool.length >= 5 ? targetPool : allVocab));
      } else if (i === 2 || i === 4) {
        questions.push(buildFlashcardQuestion(v));
      } else {
        questions.push(buildTypeAnswerQuestion(v.ko, v.ja.split(" / ")[0], v.pron, v.id, 1));
      }
    }
    return questions;
  }

  // --- モードD：マイ単語スペシャル ---
  if (mode === "custom") {
    const customList = state.customVocab || [];
    const pool = customList.length > 0 ? customList : allVocab;
    for (let i = 0; i < 6; i++) {
      const v = pickWeightedItem(pool, state, sessionUsedVocabIds);
      if (!v) break;
      if (i % 3 === 0) {
        questions.push(buildSelectImageCardQuestion(v, allVocab, "MY WORD"));
      } else if (i % 3 === 1) {
        questions.push(buildFlashcardQuestion(v));
      } else {
        questions.push(buildTypeAnswerQuestion(v.ko, v.ja.split(" / ")[0], v.pron, v.id, 1));
      }
    }
    return questions;
  }

  // --- モードE：通常パスノード / レジェンド挑戦（黄金比6問） ---
  const unitVocab = allVocab.filter((v) => v.unit === unitId);
  const learnedUpToUnit = allVocab.filter((v) => v.unit <= unitId);
  const currentPool = unitVocab.length > 0 ? unitVocab : allVocab;

  // Unit 1の最初（ハングル導入ノード）は文字中心で優しくスタート
  if (node?.modeHint === "intro_hangul" && !isLegendary) {
    questions.push(buildListenSelectCharQuestion());
    questions.push(buildHangulAssembleQuestion(1));
    const v1 = pickWeightedItem(currentPool, state, sessionUsedVocabIds);
    questions.push(buildSelectImageCardQuestion(v1, allVocab, "NEW"));
    questions.push(buildListenSelectCharQuestion());
    questions.push(buildMatchPairsQuestion(currentPool));
    const v2 = pickWeightedItem(currentPool, state, sessionUsedVocabIds);
    questions.push(buildFlashcardQuestion(v2));
    return questions;
  }

  // テンプレートを展開してバリエーション豊かな文を複数用意
  const unitTemplates = SENTENCE_TEMPLATES.filter((t) => t.unit <= unitId);
  const currentUnitTemplates = SENTENCE_TEMPLATES.filter((t) => t.unit === unitId);
  const activeTemplates = currentUnitTemplates.length > 0 ? currentUnitTemplates : unitTemplates;

  const getOneSentence = (preferCurrentUnit = true) => {
    const tList = preferCurrentUnit && activeTemplates.length > 0 ? activeTemplates : unitTemplates;
    if (tList.length > 0 && Math.random() < 0.75) {
      const tpl = tList[Math.floor(Math.random() * tList.length)];
      const expanded = expandTemplate(tpl, allVocab, state, sessionUsedVocabIds);
      if (expanded) return expanded;
    }
    const fList = allFixed.filter((f) => (preferCurrentUnit ? f.unit === unitId : f.unit <= unitId));
    const poolF = fList.length > 0 ? fList : allFixed;
    return poolF[Math.floor(Math.random() * poolF.length)];
  };

  // レジェンド挑戦時はタイピング＆リスニング中心の高難度6問
  if (isLegendary) {
    for (let i = 0; i < 6; i++) {
      const sent = getOneSentence(i < 4);
      if (i === 0 || i === 3) {
        questions.push(buildListenArrangeQuestion(sent, learnedUpToUnit));
      } else if (i === 1 && sent.blankCandidate) {
        questions.push(buildFillBlankQuestion(sent));
      } else if (i === 2 || i === 5) {
        const ko = sent.speech || sent.ko.join(" ");
        const ja = sent.jaSentence || sent.ja.join(" ");
        questions.push(buildTypeAnswerQuestion(ko, ja, sent.pron, sent.vocabIds?.[0], 2));
      } else {
        questions.push(buildArrangeWordsQuestion(sent, "ja2ko", learnedUpToUnit));
      }
    }
    return questions;
  }

  // 通常レッスンの黄金比 6問構成：
  // [1] 新出単語（イラストカード選択）
  const newWord1 = pickWeightedItem(currentPool, state, sessionUsedVocabIds);
  questions.push(buildSelectImageCardQuestion(newWord1, allVocab, "NEW WORD"));

  // [2] 新出文 or 穴埋め（スロット自動生成）
  const sent1 = getOneSentence(true);
  if (sent1?.blankCandidate && Math.random() < 0.65) {
    questions.push(buildFillBlankQuestion(sent1));
  } else if (sent1) {
    questions.push(buildArrangeWordsQuestion(sent1, "ja2ko", learnedUpToUnit));
  }

  // [3] ペアマッチ（現在Unit＋過去Unitミックス）
  questions.push(buildMatchPairsQuestion(learnedUpToUnit.length >= 5 ? learnedUpToUnit : allVocab));

  // [4] 過去の復習（リスニング並び替え or 韓→日訳）
  const pastSent = getOneSentence(false);
  if (pastSent) {
    questions.push(
      Math.random() < 0.55
        ? buildListenArrangeQuestion(pastSent, learnedUpToUnit)
        : buildArrangeWordsQuestion(pastSent, pastSent.ja ? "ko2ja" : "ja2ko", learnedUpToUnit)
    );
  }

  // [5] フラッシュカード または ハングル組立
  if (unitId <= 2 && Math.random() < 0.5) {
    questions.push(buildHangulAssembleQuestion(unitId));
  } else {
    const newWord2 = pickWeightedItem(currentPool, state, sessionUsedVocabIds);
    questions.push(buildFlashcardQuestion(newWord2));
  }

  // [6] 締め：タイピング（アシストLV1）または スピーキング（マイク対応環境なら時々出題）
  const lastWord = pickWeightedItem(currentPool, state, sessionUsedVocabIds);
  if (isSpeechRecognitionSupported() && Math.random() < 0.25) {
    questions.push(buildSpeakSentenceQuestion(lastWord.ko, lastWord.ja.split(" / ")[0], lastWord.pron, lastWord.id));
  } else {
    questions.push(
      buildTypeAnswerQuestion(lastWord.ko, lastWord.ja.split(" / ")[0], lastWord.pron, lastWord.id, 1)
    );
  }

  return questions.filter(Boolean);
}