/* ===================================================
   Step 17: js/lessonEngine.js
   10種問題UI描画・正誤判定・仮想IMEタイピング・3枚カードリザルト
   =================================================== */

import {
  KEYBOARD_ROWS,
  KEY_TO_JAMO,
  JAMO_TO_KEY_INFO,
  HangulAutomata,
  getKeySequenceForText,
  hangulToRoman
} from "./hangulUtils.js";
import {
  speakKorean,
  stopSpeaking,
  playSfx,
  startKoreanRecognition,
  stopSpeechRecognition,
  isKoreanSpeechMatch
} from "./audio.js";
import {
  recordStudyCompletion,
  completePathNode,
  updateVocabSrs,
  addHangulMastery,
  renderAvatarSvg
} from "./gamification.js";
import { recordRecentIds } from "./questionGenerator.js";
import { getTodayStr, addDaysToDateStr } from "./storage.js";
import { UNITS } from "./data/courseData.js";

// セッション内部状態
let session = null;
let activeCleanupFn = null;

// DOM参照キャッシュ
const el = {
  mainShell: () => document.getElementById("main-shell"),
  lessonScreen: () => document.getElementById("lesson-screen"),
  resultScreen: () => document.getElementById("result-screen"),
  progressFill: () => document.getElementById("lesson-progress-fill"),
  heartsCount: () => document.getElementById("lesson-hearts-count"),
  tagBadge: () => document.getElementById("lesson-tag-badge"),
  toggleRomanBtn: () => document.getElementById("toggle-roman-btn"),
  lessonBody: () => document.getElementById("lesson-body"),
  lessonFooter: () => document.getElementById("lesson-footer"),
  lessonFeedback: () => document.getElementById("lesson-feedback"),
  feedbackIcon: () => document.getElementById("feedback-icon"),
  feedbackTitle: () => document.getElementById("feedback-title"),
  feedbackDetail: () => document.getElementById("feedback-detail"),
  skipBtn: () => document.getElementById("lesson-skip-btn"),
  actionBtn: () => document.getElementById("lesson-action-btn"),
  closeBtn: () => document.getElementById("lesson-close-btn"),
  resultContainer: () => document.getElementById("result-card-container"),
  resultDots: () => document.getElementById("result-dots"),
  resultNextBtn: () => document.getElementById("result-next-btn")
};

function cleanupQuestionListeners() {
  if (typeof activeCleanupFn === "function") {
    activeCleanupFn();
    activeCleanupFn = null;
  }
  stopSpeechRecognition();
}

/**
 * レッスンセッションを開始する
 */
export function startLessonSession({
  state,
  questions,
  mode = "node",
  unitId = 1,
  node = null,
  isLegendary = false,
  saveAndSync,
  onExit,
  showToast
}) {
  if (!questions || questions.length === 0) {
    if (showToast) showToast("出題できる問題がありませんでした", "warning");
    return;
  }

  // 通常パス挑戦時にハートが0なら警告して復習を促す
  if (mode === "node" && state.user.hearts <= 0) {
    if (showToast) {
      showToast("❤️ ハートがありません！「復習」タブの間違い直しやショップで回復しよう", "error");
    }
    return;
  }

  cleanupQuestionListeners();
  stopSpeaking();

  session = {
    state,
    mode,
    unitId,
    node,
    isLegendary,
    saveAndSync,
    onExit,
    showToast,
    queue: [...questions],
    totalCount: questions.length,
    completedCount: 0,
    totalAttempts: 0,
    correctFirstTryCount: 0,
    wrongQuestionIds: new Set(),
    startedAt: Date.now(),
    isChecked: false,
    currentVerifier: null, // () => { isCorrect, correctDisplay, speakAfter }
    currentOnSkip: null
  };

  // 画面切り替え
  el.mainShell().classList.add("hidden");
  el.resultScreen().classList.add("hidden");
  el.lessonScreen().classList.remove("hidden");

  syncRomanToggleUI();
  bindGlobalLessonButtons();
  updateLessonHeader();
  renderNextQuestion();
}

function bindGlobalLessonButtons() {
  el.closeBtn().onclick = () => {
    cleanupQuestionListeners();
    stopSpeaking();
    el.lessonScreen().classList.add("hidden");
    el.mainShell().classList.remove("hidden");
    if (session?.onExit) session.onExit();
  };

  el.toggleRomanBtn().onclick = () => {
    if (!session) return;
    session.state.user.showRomanization = !session.state.user.showRomanization;
    syncRomanToggleUI();
    session.saveAndSync();
  };

  el.skipBtn().onclick = () => {
    if (!session || session.isChecked) return;
    if (typeof session.currentOnSkip === "function") {
      session.currentOnSkip();
    } else {
      handleSkipCurrent();
    }
  };

  el.actionBtn().onclick = () => {
    if (!session) return;
    if (!session.isChecked) {
      submitCurrentAnswer();
    } else {
      advanceAfterFeedback();
    }
  };
}

function syncRomanToggleUI() {
  const show = Boolean(session?.state?.user?.showRomanization);
  const btn = el.toggleRomanBtn();
  const screen = el.lessonScreen();
  if (show) {
    screen.classList.remove("hide-roman");
    btn.classList.add("active");
    btn.textContent = "あ 読み方 ON";
  } else {
    screen.classList.add("hide-roman");
    btn.classList.remove("active");
    btn.textContent = "あ 読み方 OFF";
  }
}

function updateLessonHeader() {
  if (!session) return;
  const pct = Math.min(100, Math.round((session.completedCount / session.totalCount) * 100));
  el.progressFill().style.width = `${pct}%`;

  const 무한Hearts = session.mode === "hangul" || session.mode === "mistakes";
  el.heartsCount().textContent = 무한Hearts ? "∞" : String(session.state.user.hearts);
}

// ===================================================
// 共通UI生成パーツ
// ===================================================

function createSpeedAudioBar(speechText, autoPlay = false) {
  const bar = document.createElement("div");
  bar.className = "q-audio-bar";

  const btnNormal = document.createElement("button");
  btnNormal.className = "speed-btn";
  btnNormal.innerHTML = "🔊 通常";
  btnNormal.onclick = () => speakKorean(speechText, 0.95);

  const btnSlow = document.createElement("button");
  btnSlow.className = "speed-btn turtle";
  btnSlow.innerHTML = "🐢 ゆっくり";
  btnSlow.onclick = () => speakKorean(speechText, 0.65);

  const btnFast = document.createElement("button");
  btnFast.className = "speed-btn rabbit";
  btnFast.innerHTML = "🐇 YouTube速";
  btnFast.onclick = () => speakKorean(speechText, 1.25);

  bar.append(btnNormal, btnSlow, btnFast);

  if (autoPlay && speechText) {
    setTimeout(() => speakKorean(speechText, 0.95), 120);
  }
  return bar;
}

function createPromptRow({ text, roman = "", speech = null, autoPlay = false }) {
  const row = document.createElement("div");
  row.className = "q-prompt-row";

  const mascot = document.createElement("div");
  mascot.className = "q-mascot";
  mascot.innerHTML = renderAvatarSvg(session?.state?.user?.avatar || {}, 54);

  const bubble = document.createElement("div");
  bubble.className = "q-bubble";

  const mainLine = document.createElement("div");
  mainLine.className = "q-bubble-main";

  const textWrap = document.createElement("div");
  textWrap.className = "q-prompt-text-wrap";

  const textEl = document.createElement("div");
  textEl.className = "q-prompt-text";
  textEl.textContent = text;
  textWrap.appendChild(textEl);

  if (roman) {
    const romEl = document.createElement("span");
    romEl.className = "roman-sub";
    romEl.textContent = roman;
    textWrap.appendChild(romEl);
  }

  mainLine.appendChild(textWrap);
  bubble.appendChild(mainLine);

  if (speech) {
    bubble.appendChild(createSpeedAudioBar(speech, autoPlay));
  }

  row.append(mascot, bubble);
  return row;
}

function createMediaElement(item) {
  const media = document.createElement("div");
  media.className = "card-media";
  if (item.img) {
    const img = document.createElement("img");
    img.className = "card-img";
    img.src = item.img;
    img.alt = item.ko || "";
    img.onerror = () => {
      media.innerHTML = `<span class="card-emoji">${item.emoji || "💬"}</span>`;
    };
    media.appendChild(img);
  } else {
    media.innerHTML = `<span class="card-emoji">${item.emoji || "💬"}</span>`;
  }
  return media;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ===================================================
// 問題の描画ディスパッチャ（10種類）
// ===================================================

function renderNextQuestion() {
  cleanupQuestionListeners();
  if (!session || session.queue.length === 0) {
    showLessonResult();
    return;
  }

  const q = session.queue[0];
  session.isChecked = false;
  session.currentVerifier = null;
  session.currentOnSkip = null;

  // フッター初期化
  el.lessonFooter().className = "lesson-footer";
  el.lessonFeedback().classList.add("hidden");
  el.skipBtn().classList.remove("hidden");
  el.skipBtn().disabled = false;
  el.actionBtn().classList.remove("hidden");
  el.actionBtn().textContent = "確認";
  el.actionBtn().disabled = true;

  el.tagBadge().textContent = q.tag || "PRACTICE";

  const body = el.lessonBody();
  body.innerHTML = "";

  const titleEl = document.createElement("h2");
  titleEl.className = "q-title";
  titleEl.textContent = q.title;
  body.appendChild(titleEl);

  switch (q.type) {
    case "listen_select_char":
      renderListenSelectChar(q, body);
      break;
    case "build_hangul":
      renderBuildHangul(q, body);
      break;
    case "select_image_card":
      renderSelectImageCard(q, body);
      break;
    case "match_pairs":
      renderMatchPairs(q, body);
      break;
    case "image_flashcard":
      renderImageFlashcard(q, body);
      break;
    case "arrange_words":
      renderArrangeWords(q, body);
      break;
    case "fill_blank":
      renderFillBlank(q, body);
      break;
    case "listen_arrange":
      renderListenArrange(q, body);
      break;
    case "type_answer":
      renderTypeAnswer(q, body);
      break;
    case "speak_sentence":
      renderSpeakSentence(q, body);
      break;
    default:
      renderSelectImageCard(q, body);
      break;
  }
}

// --- 1. 音声 → 文字選択 ---
function renderListenSelectChar(q, body) {
  let selectedChar = null;

  const hero = document.createElement("div");
  hero.className = "listen-hero-box";
  const bigBtn = document.createElement("button");
  bigBtn.className = "listen-big-btn";
  bigBtn.textContent = "🔊";
  bigBtn.onclick = () => speakKorean(q.speech, 0.9);
  const slowBtn = document.createElement("button");
  slowBtn.className = "speed-btn turtle";
  slowBtn.textContent = "🐢 ゆっくり";
  slowBtn.onclick = () => speakKorean(q.speech, 0.6);
  hero.append(bigBtn, slowBtn);
  body.appendChild(hero);

  setTimeout(() => speakKorean(q.speech, 0.9), 150);

  const grid = document.createElement("div");
  grid.className = "card-grid-2x2";

  q.choices.forEach((c) => {
    const btn = document.createElement("button");
    btn.className = "btn-3d choice-card";
    btn.innerHTML = `
      <span class="card-char-big">${escapeHtml(c.char)}</span>
      <span class="roman-sub">${escapeHtml(c.roman)}</span>
    `;
    btn.onclick = () => {
      if (session.isChecked) return;
      playSfx("tap");
      speakKorean(c.char, 0.9);
      grid.querySelectorAll(".choice-card").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      selectedChar = c.char;
      el.actionBtn().disabled = false;
    };
    grid.appendChild(btn);
  });

  body.appendChild(grid);

  session.currentVerifier = () => ({
    isCorrect: selectedChar === q.answer,
    correctDisplay: q.answer,
    speakAfter: q.speech
  });
}

// --- 2. ハングルパーツ組み立て（Unicodeリアルタイム合体） ---
function renderBuildHangul(q, body) {
  body.appendChild(
    createPromptRow({
      text: `音「${q.roman}」を作ろう`,
      roman: q.hint,
      speech: q.speech,
      autoPlay: true
    })
  );

  const stage = document.createElement("div");
  stage.className = "hangul-build-stage";

  const preview = document.createElement("div");
  preview.className = "build-preview-box";
  preview.textContent = "?";

  const clearBtn = document.createElement("button");
  clearBtn.className = "btn-3d btn-sm";
  clearBtn.textContent = "⌫ 1つ戻す";

  stage.append(preview, clearBtn);
  body.appendChild(stage);

  const pool = document.createElement("div");
  pool.className = "build-parts-pool";

  const pickedIndices = [];
  const partButtons = [];

  const updatePreview = () => {
    if (pickedIndices.length === 0) {
      preview.textContent = "?";
      preview.classList.remove("has-char");
      el.actionBtn().disabled = true;
      return;
    }
    const ime = new HangulAutomata();
    pickedIndices.forEach((idx) => ime.inputJamo(q.partsPool[idx]));
    preview.textContent = ime.getText();
    preview.classList.add("has-char");
    el.actionBtn().disabled = false;
  };

  q.partsPool.forEach((jamo, idx) => {
    const btn = document.createElement("button");
    btn.className = "btn-3d part-btn";
    btn.textContent = jamo;
    btn.onclick = () => {
      if (session.isChecked || btn.classList.contains("used")) return;
      playSfx("tap");
      btn.classList.add("used");
      pickedIndices.push(idx);
      updatePreview();
    };
    partButtons.push(btn);
    pool.appendChild(btn);
  });

  clearBtn.onclick = () => {
    if (session.isChecked || pickedIndices.length === 0) return;
    const lastIdx = pickedIndices.pop();
    if (partButtons[lastIdx]) partButtons[lastIdx].classList.remove("used");
    updatePreview();
  };

  body.appendChild(pool);

  session.currentVerifier = () => {
    const ime = new HangulAutomata();
    pickedIndices.forEach((idx) => ime.inputJamo(q.partsPool[idx]));
    const built = ime.getText();
    return {
      isCorrect: built === q.targetChar,
      correctDisplay: `${q.targetChar} (${q.answerParts.join(" + ")})`,
      speakAfter: q.targetChar
    };
  };
}

// --- 3. イラスト/画像カード4択 ---
function renderSelectImageCard(q, body) {
  let selectedKo = null;

  const grid = document.createElement("div");
  grid.className = "card-grid-2x2";

  q.choices.forEach((c) => {
    const btn = document.createElement("button");
    btn.className = "btn-3d choice-card";
    btn.appendChild(createMediaElement(c));

    const label = document.createElement("span");
    label.className = "card-label";
    label.textContent = c.ko;
    btn.appendChild(label);

    const rom = document.createElement("span");
    rom.className = "roman-sub";
    rom.textContent = c.pron || "";
    btn.appendChild(rom);

    btn.onclick = () => {
      if (session.isChecked) return;
      playSfx("tap");
      speakKorean(c.ko, 0.95);
      grid.querySelectorAll(".choice-card").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      selectedKo = c.ko;
      el.actionBtn().disabled = false;
    };

    grid.appendChild(btn);
  });

  body.appendChild(grid);

  session.currentVerifier = () => ({
    isCorrect: selectedKo === q.answer,
    correctDisplay: q.answer,
    speakAfter: q.speech
  });
}

// --- 4. ペアマッチ（5組タップで消去） ---
function renderMatchPairs(q, body) {
  const cols = document.createElement("div");
  cols.className = "match-columns";

  const leftCol = document.createElement("div");
  leftCol.className = "match-col";
  const rightCol = document.createElement("div");
  rightCol.className = "match-col";

  const shuffleLocal = (arr) => [...arr].sort(() => Math.random() - 0.5);
  const leftItems = shuffleLocal(q.pairs);
  const rightItems = shuffleLocal(q.pairs);

  let selectedLeft = null;
  let selectedRight = null;
  let matchedCount = 0;
  let mistakeCount = 0;

  const tryMatch = () => {
    if (!selectedLeft || !selectedRight) return;
    if (selectedLeft.pair.id === selectedRight.pair.id) {
      playSfx("match");
      selectedLeft.btn.classList.remove("selected");
      selectedRight.btn.classList.remove("selected");
      selectedLeft.btn.classList.add("matched");
      selectedRight.btn.classList.add("matched");
      selectedLeft = null;
      selectedRight = null;
      matchedCount++;

      if (matchedCount >= q.pairs.length) {
        // すべて消えたら即座に正解確定画面へ！
        finalizeQuestionResult(true, "", q.pairs[0]?.leftSpeech || "");
      }
    } else {
      playSfx("wrong");
      mistakeCount++;
      const lBtn = selectedLeft.btn;
      const rBtn = selectedRight.btn;
      lBtn.classList.remove("selected");
      rBtn.classList.remove("selected");
      lBtn.classList.add("wrong-state", "anim-shake");
      rBtn.classList.add("wrong-state", "anim-shake");
      selectedLeft = null;
      selectedRight = null;
      setTimeout(() => {
        lBtn.classList.remove("wrong-state", "anim-shake");
        rBtn.classList.remove("wrong-state", "anim-shake");
      }, 400);
    }
  };

  leftItems.forEach((p) => {
    const btn = document.createElement("button");
    btn.className = "btn-3d match-btn";
    btn.innerHTML = `
      <span>${escapeHtml(p.leftText)}</span>
      ${p.leftPron ? `<span class="roman-sub">${escapeHtml(p.leftPron)}</span>` : ""}
    `;
    btn.onclick = () => {
      if (session.isChecked || btn.classList.contains("matched")) return;
      if (p.leftSpeech) speakKorean(p.leftSpeech, 0.95);
      leftCol.querySelectorAll(".match-btn").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      selectedLeft = { pair: p, btn };
      tryMatch();
    };
    leftCol.appendChild(btn);
  });

  rightItems.forEach((p) => {
    const btn = document.createElement("button");
    btn.className = "btn-3d match-btn";
    btn.innerHTML = `
      <span>${escapeHtml(p.rightText)}</span>
      ${p.rightSub ? `<span class="roman-sub">${escapeHtml(p.rightSub)}</span>` : ""}
    `;
    btn.onclick = () => {
      if (session.isChecked || btn.classList.contains("matched")) return;
      playSfx("tap");
      rightCol.querySelectorAll(".match-btn").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      selectedRight = { pair: p, btn };
      tryMatch();
    };
    rightCol.appendChild(btn);
  });

  cols.append(leftCol, rightCol);
  body.appendChild(cols);

  // ペアマッチ中は確認ボタンの代わりに案内を出す
  el.actionBtn().disabled = true;
  el.actionBtn().textContent = "ペアを全部つなごう";
  session.currentVerifier = () => ({
    isCorrect: mistakeCount < 4,
    correctDisplay: "",
    speakAfter: ""
  });
}

// --- 5. 画像フラッシュカード ---
function renderImageFlashcard(q, body) {
  let revealed = false;

  const wrap = document.createElement("div");
  wrap.className = "flashcard-wrap";

  const card = document.createElement("div");
  card.className = "flashcard-card";
  card.appendChild(createMediaElement(q));

  const jaLabel = document.createElement("div");
  jaLabel.className = "q-prompt-text";
  jaLabel.textContent = q.ja;
  card.appendChild(jaLabel);

  const revealArea = document.createElement("div");
  revealArea.className = "flashcard-answer-reveal hidden";
  revealArea.innerHTML = `
    <div class="flashcard-ko">${escapeHtml(q.ko)}</div>
    <div class="roman-sub">${escapeHtml(q.pron)}</div>
  `;
  revealArea.appendChild(createSpeedAudioBar(q.speech, false));
  card.appendChild(revealArea);

  const revealBtn = document.createElement("button");
  revealBtn.className = "btn-3d btn-blue";
  revealBtn.textContent = "👀 答えをめくる";

  wrap.append(card, revealBtn);
  body.appendChild(wrap);

  el.skipBtn().textContent = "まだ不安";
  el.actionBtn().textContent = "覚えてた！";
  el.actionBtn().disabled = true;

  revealBtn.onclick = () => {
    if (revealed) return;
    revealed = true;
    playSfx("tap");
    revealArea.classList.remove("hidden");
    revealBtn.classList.add("hidden");
    speakKorean(q.speech, 0.95);
    el.actionBtn().disabled = false;
  };

  session.currentVerifier = () => ({
    isCorrect: true,
    correctDisplay: q.ko,
    speakAfter: q.speech
  });

  session.currentOnSkip = () => {
    // 「まだ不安」なら間違い扱いにせず後ろにもう1回だけ入れて次へ
    if (!revealed) speakKorean(q.speech, 0.95);
    session.queue.push(session.queue.shift());
    el.skipBtn().textContent = "スキップ";
    renderNextQuestion();
  };
}

// --- 6. 単語並び替え（日→韓 / 韓→日） ---
function renderArrangeWords(q, body) {
  // 日本語→韓国語のときは問題提示時に韓国語音声を出さない（答えがバレるため）
  const allowPromptSpeech = q.direction === "ko2ja";
  body.appendChild(
    createPromptRow({
      text: q.promptText,
      roman: q.promptPron,
      speech: allowPromptSpeech ? q.speech : null,
      autoPlay: allowPromptSpeech
    })
  );

  renderWordBankCommon(q, body, q.direction === "ja2ko");
}

// --- 8. リスニング並び替え（文字なし音声のみ） ---
function renderListenArrange(q, body) {
  const hero = document.createElement("div");
  hero.className = "listen-hero-box";
  const bigBtn = document.createElement("button");
  bigBtn.className = "listen-big-btn";
  bigBtn.textContent = "🔊";
  bigBtn.onclick = () => speakKorean(q.speech, 0.95);

  const speeds = document.createElement("div");
  speeds.style.display = "flex";
  speeds.style.flexDirection = "column";
  speeds.style.gap = "8px";
  const slowBtn = document.createElement("button");
  slowBtn.className = "speed-btn turtle";
  slowBtn.textContent = "🐢 0.65x";
  slowBtn.onclick = () => speakKorean(q.speech, 0.65);

  const fastBtn = document.createElement("button");
  fastBtn.className = "speed-btn rabbit";
  fastBtn.textContent = "🐇 1.25x";
  fastBtn.onclick = () => speakKorean(q.speech, 1.25);

  speeds.append(slowBtn, fastBtn);
  hero.append(bigBtn, speeds);
  body.appendChild(hero);

  setTimeout(() => speakKorean(q.speech, 0.95), 150);

  renderWordBankCommon(q, body, true);
}

function renderWordBankCommon(q, body, speakChips) {
  const answerSlots = document.createElement("div");
  answerSlots.className = "answer-slots-area";

  const wordBank = document.createElement("div");
  wordBank.className = "word-bank-area";

  const selectedList = [];
  const poolButtons = [];

  const redrawSlots = () => {
    answerSlots.innerHTML = "";
    selectedList.forEach((item, pos) => {
      const btn = document.createElement("button");
      btn.className = "btn-3d word-chip";
      btn.innerHTML = `
        <span>${escapeHtml(item.token.text)}</span>
        ${item.token.pron ? `<span class="roman-sub">${escapeHtml(item.token.pron)}</span>` : ""}
      `;
      btn.onclick = () => {
        if (session.isChecked) return;
        playSfx("tap");
        selectedList.splice(pos, 1);
        poolButtons[item.poolIdx]?.classList.remove("used");
        redrawSlots();
        el.actionBtn().disabled = selectedList.length === 0;
      };
      answerSlots.appendChild(btn);
    });
  };

  q.choicesTokens.forEach((token, idx) => {
    const btn = document.createElement("button");
    btn.className = "btn-3d word-chip";
    btn.innerHTML = `
      <span>${escapeHtml(token.text)}</span>
      ${token.pron ? `<span class="roman-sub">${escapeHtml(token.pron)}</span>` : ""}
    `;
    btn.onclick = () => {
      if (session.isChecked || btn.classList.contains("used")) return;
      playSfx("tap");
      if (speakChips) speakKorean(token.text, 0.95);
      btn.classList.add("used");
      selectedList.push({ poolIdx: idx, token });
      redrawSlots();
      el.actionBtn().disabled = selectedList.length === 0;
    };
    poolButtons.push(btn);
    wordBank.appendChild(btn);
  });

  body.append(answerSlots, wordBank);

  session.currentVerifier = () => {
    const userStr = selectedList.map((x) => x.token.text).join(" ");
    const ansStr = q.answerTokens.join(" ");
    return {
      isCorrect: userStr === ansStr,
      correctDisplay: q.jaTranslation ? `${ansStr}（${q.jaTranslation}）` : ansStr,
      speakAfter: q.speech
    };
  };
}

// --- 7. パッチム・助詞穴埋め選択 ---
function renderFillBlank(q, body) {
  let selectedChoice = null;

  const sentBox = document.createElement("div");
  sentBox.className = "blank-sentence-box";
  sentBox.innerHTML = `
    <div>
      <span>${escapeHtml(q.beforeBlank)}</span>
      <span id="lesson-blank-slot" class="blank-slot">___</span>
      <span>${escapeHtml(q.afterBlank)}</span>
    </div>
    <div style="font-size: 13px; color: #777; margin-top: 6px;">${escapeHtml(q.jaTranslation)}</div>
  `;
  body.appendChild(sentBox);

  const list = document.createElement("div");
  list.className = "choice-list-col";

  q.choices.forEach((c) => {
    const btn = document.createElement("button");
    btn.className = "btn-3d choice-row-btn";
    btn.innerHTML = `
      <span style="font-size:19px;">${escapeHtml(c.text)}</span>
      <span class="roman-sub" style="display:inline; margin-left:8px;">(${escapeHtml(c.pron)})</span>
    `;
    btn.onclick = () => {
      if (session.isChecked) return;
      playSfx("tap");
      list.querySelectorAll(".choice-row-btn").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      selectedChoice = c.text;
      const slot = document.getElementById("lesson-blank-slot");
      if (slot) slot.textContent = c.text;
      el.actionBtn().disabled = false;
    };
    list.appendChild(btn);
  });

  body.appendChild(list);

  session.currentVerifier = () => ({
    isCorrect: selectedChoice === q.answer,
    correctDisplay: `${q.beforeBlank}${q.answer} ${q.afterBlank}`.trim(),
    speakAfter: q.fullSpeech
  });
}

// --- 9. タイピング解答（仮想IME＋光るガイドキーボード＋ゆる判定） ---
function renderTypeAnswer(q, body) {
  body.appendChild(
    createPromptRow({
      text: q.promptJa,
      roman: q.assistLevel === 1 ? `ヒント読み: ${q.pron}` : "",
      speech: null
    })
  );

  const ime = new HangulAutomata();
  let shiftOn = false;
  let guideOn = q.assistLevel === 1;
  const targetSeq = getKeySequenceForText(q.answerKo);

  const box = document.createElement("div");
  box.className = "type-answer-box";

  const displayBox = document.createElement("div");
  displayBox.className = "type-display-box";

  const displayTextSpan = document.createElement("span");
  displayTextSpan.id = "type-user-text";
  displayTextSpan.innerHTML = `<span style="color:#afafaf;font-size:16px;">下のキーかPCキーボードで入力...</span>`;

  const hintBtn = document.createElement("button");
  hintBtn.className = "btn-3d btn-sm";
  hintBtn.style.marginBottom = "0";
  hintBtn.textContent = "💡 1文字";
  displayBox.append(displayTextSpan, hintBtn);

  const hintRow = document.createElement("div");
  hintRow.className = "type-hint-row";
  hintRow.innerHTML = `
    <label class="toggle-label">
      <input type="checkbox" id="chk-lesson-guide" ${guideOn ? "checked" : ""}>
      <span>ガイドキーを光らせる</span>
    </label>
    <span>空白(スペース)のズレはOK！</span>
  `;

  const kbMount = document.createElement("div");
  kbMount.className = "lesson-keyboard-mount";

  box.append(displayBox, hintRow, kbMount);
  body.appendChild(box);

  const chkGuide = hintRow.querySelector("#chk-lesson-guide");
  chkGuide.onchange = () => {
    guideOn = chkGuide.checked;
    updateDisplayAndGuide();
  };

  // 自作ガイドキーボードを描画
  const kbEl = document.createElement("div");
  kbEl.className = "keyboard-container";
  const keyButtonMap = {};

  KEYBOARD_ROWS.forEach((row, rIdx) => {
    const rowDiv = document.createElement("div");
    rowDiv.className = `kb-row row-${rIdx + 1}`;

    if (rIdx === 2) {
      const shiftBtn = document.createElement("button");
      shiftBtn.className = "kb-key key-special";
      shiftBtn.id = "lesson-kb-shift";
      shiftBtn.textContent = "⇧";
      shiftBtn.onclick = () => {
        shiftOn = !shiftOn;
        refreshShiftLabels();
        updateDisplayAndGuide();
      };
      rowDiv.appendChild(shiftBtn);
    }

    row.forEach((k) => {
      const keyBtn = document.createElement("button");
      keyBtn.className = `kb-key key-${k.type}`;
      keyBtn.innerHTML = `
        <span class="kb-hangul">${k.normal}</span>
        <span class="kb-qwerty">${k.code}</span>
      `;
      keyBtn.onclick = () => {
        if (session.isChecked) return;
        playSfx("tap");
        const jamo = shiftOn ? k.shift : k.normal;
        ime.inputJamo(jamo);
        if (shiftOn) {
          shiftOn = false;
          refreshShiftLabels();
        }
        updateDisplayAndGuide();
      };
      keyButtonMap[k.code] = { btn: keyBtn, def: k };
      rowDiv.appendChild(keyBtn);
    });

    if (rIdx === 2) {
      const bsBtn = document.createElement("button");
      bsBtn.className = "kb-key key-special";
      bsBtn.textContent = "⌫";
      bsBtn.onclick = () => {
        if (session.isChecked) return;
        playSfx("tap");
        ime.backspace();
        updateDisplayAndGuide();
      };
      rowDiv.appendChild(bsBtn);
    }
    kbEl.appendChild(rowDiv);
  });

  // スペース行
  const row4 = document.createElement("div");
  row4.className = "kb-row";
  const spaceBtn = document.createElement("button");
  spaceBtn.className = "kb-key key-space";
  spaceBtn.textContent = "スペース (띄어쓰기)";
  spaceBtn.onclick = () => {
    if (session.isChecked) return;
    playSfx("tap");
    ime.inputSpace();
    updateDisplayAndGuide();
  };
  keyButtonMap[" "] = { btn: spaceBtn };
  row4.appendChild(spaceBtn);
  kbEl.appendChild(row4);
  kbMount.appendChild(kbEl);

  const refreshShiftLabels = () => {
    const sBtn = document.getElementById("lesson-kb-shift");
    if (sBtn) sBtn.classList.toggle("shift-active", shiftOn);
    Object.values(keyButtonMap).forEach(({ btn, def }) => {
      if (!def) return;
      const span = btn.querySelector(".kb-hangul");
      if (span) span.textContent = shiftOn ? def.shift : def.normal;
    });
  };

  const updateDisplayAndGuide = () => {
    const curText = ime.getText();
    if (curText.length > 0) {
      displayTextSpan.textContent = curText;
      el.actionBtn().disabled = false;
    } else {
      displayTextSpan.innerHTML = `<span style="color:#afafaf;font-size:16px;">下のキーかPCキーボードで入力...</span>`;
      el.actionBtn().disabled = true;
    }

    // ガイド発光更新
    Object.values(keyButtonMap).forEach(({ btn }) => btn.classList.remove("key-next-hint"));
    const shiftBtn = document.getElementById("lesson-kb-shift");
    if (shiftBtn) shiftBtn.classList.remove("key-next-hint");

    if (guideOn && !session.isChecked) {
      const curSeq = getKeySequenceForText(curText);
      const nextIdx = curSeq.length;
      if (nextIdx < targetSeq.length) {
        const nextJamo = targetSeq[nextIdx];
        if (nextJamo === " ") {
          keyButtonMap[" "]?.btn.classList.add("key-next-hint");
        } else {
          const info = JAMO_TO_KEY_INFO[nextJamo];
          if (info && keyButtonMap[info.code]) {
            keyButtonMap[info.code].btn.classList.add("key-next-hint");
            if (info.shift && shiftBtn) shiftBtn.classList.add("key-next-hint");
          }
        }
      }
    }
  };

  // 「1文字ヒント」ボタン：次の完成1文字を自動補完
  hintBtn.onclick = () => {
    if (session.isChecked) return;
    const cur = ime.getText();
    let idx = 0;
    while (idx < cur.length && idx < q.answerKo.length && cur[idx] === q.answerKo[idx]) {
      idx++;
    }
    if (idx < q.answerKo.length) {
      const nextChar = q.answerKo[idx];
      const prefix = q.answerKo.slice(0, idx + 1);
      ime.setText(prefix);
      updateDisplayAndGuide();
    }
  };

  // PC物理キーボードイベント連携
  const onKeyDown = (e) => {
    if (!session || session.isChecked) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === "Enter") {
      if (!el.actionBtn().disabled) {
        e.preventDefault();
        submitCurrentAnswer();
      }
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      ime.backspace();
      updateDisplayAndGuide();
      return;
    }
    if (e.key === " " || KEY_TO_JAMO[e.key]) {
      e.preventDefault();
      ime.inputQwertyKey(e.key);
      updateDisplayAndGuide();
    }
  };

  window.addEventListener("keydown", onKeyDown);
  activeCleanupFn = () => {
    window.removeEventListener("keydown", onKeyDown);
  };

  updateDisplayAndGuide();

  session.currentVerifier = () => {
    const normalizeLoose = (s) => (s || "").replace(/[\s!?.,~]/g, "");
    const userRaw = ime.getText().trim();
    const isCorrect = normalizeLoose(userRaw) === normalizeLoose(q.answerKo);

    let extraNote = q.answerKo;
    if (isCorrect && userRaw !== q.answerKo) {
      extraNote = `分かち書き例：${q.answerKo}`;
    }

    return {
      isCorrect,
      correctDisplay: extraNote,
      speakAfter: q.speech
    };
  };
}

// --- 10. スピーキング（発音チェック） ---
function renderSpeakSentence(q, body) {
  body.appendChild(
    createPromptRow({
      text: `${q.targetKo}（${q.ja}）`,
      roman: q.pron,
      speech: q.speech,
      autoPlay: true
    })
  );

  const box = document.createElement("div");
  box.className = "speak-mic-box";

  const micBtn = document.createElement("button");
  micBtn.className = "btn-3d btn-blue mic-record-btn";
  micBtn.textContent = "🎙️ タップして話す";

  const transcriptView = document.createElement("div");
  transcriptView.className = "mic-transcript";
  transcriptView.textContent = "マイクに向かって韓国語で話してみよう";

  box.append(micBtn, transcriptView);
  body.appendChild(box);

  el.skipBtn().textContent = "今は話せない";
  el.actionBtn().classList.add("hidden");

  let listening = false;

  micBtn.onclick = () => {
    if (session.isChecked) return;
    if (listening) {
      stopSpeechRecognition();
      return;
    }
    startKoreanRecognition({
      onStart: () => {
        listening = true;
        micBtn.classList.add("listening");
        micBtn.textContent = "🔴 聞いています...（タップで停止）";
        transcriptView.textContent = "...";
      },
      onResult: ({ transcripts, primary, isFinal }) => {
        transcriptView.textContent = `認識: 「${primary}」`;
        if (isKoreanSpeechMatch(transcripts, q.targetKo)) {
          stopSpeechRecognition();
          finalizeQuestionResult(true, `ばっちり！「${primary}」`, q.speech);
        } else if (isFinal) {
          transcriptView.textContent = `「${primary}」と聞こえました。もう一度試すかスキップできます！`;
        }
      },
      onError: (err) => {
        listening = false;
        micBtn.classList.remove("listening");
        micBtn.textContent = "🎙️ もう一度話す";
        transcriptView.textContent = `マイク待機 (${err}) ※下のボタンでスキップ可能`;
      },
      onEnd: () => {
        listening = false;
        micBtn.classList.remove("listening");
        micBtn.textContent = "🎙️ タップして話す";
      }
    });
  };

  session.currentOnSkip = () => {
    stopSpeechRecognition();
    el.skipBtn().textContent = "スキップ";
    el.actionBtn().classList.remove("hidden");
    session.completedCount++;
    session.queue.shift();
    updateLessonHeader();
    renderNextQuestion();
  };
}

// ===================================================
// 解答の確定・スキップ・進行・ハート0処理
// ===================================================

function handleSkipCurrent() {
  if (!session) return;
  const q = session.queue[0];
  playSfx("tap");
  // スキップはハートを減らさず最後に回す（またはそのまま送る）
  session.queue.push(session.queue.shift());
  renderNextQuestion();
}

function submitCurrentAnswer() {
  if (!session || !session.currentVerifier) return;
  const { isCorrect, correctDisplay, speakAfter } = session.currentVerifier();
  finalizeQuestionResult(isCorrect, correctDisplay, speakAfter);
}

function finalizeQuestionResult(isCorrect, correctDisplay, speakAfter) {
  if (!session || session.isChecked) return;
  session.isChecked = true;
  session.totalAttempts++;

  const q = session.queue[0];
  const state = session.state;

  // ツールバー・ボタン表示更新
  el.skipBtn().classList.add("hidden");
  el.skipBtn().textContent = "スキップ";
  el.actionBtn().classList.remove("hidden");
  el.actionBtn().textContent = "次へ";
  el.actionBtn().disabled = false;
  el.lessonFeedback().classList.remove("hidden");

  // 単語SRS・ハングル習熟度・直近履歴を更新
  const idsToRecord = [...(q.vocabIds || [])];
  if (q.vocabId) idsToRecord.push(q.vocabId);
  recordRecentIds(state, idsToRecord);
  idsToRecord.forEach((vid) => updateVocabSrs(state, vid, isCorrect));
  if (q.hangulChar) {
    addHangulMastery(state, q.hangulChar, isCorrect ? 25 : 5);
  }

  if (isCorrect) {
    playSfx("correct");
    if (speakAfter) {
      setTimeout(() => speakKorean(speakAfter, 0.95), 220);
    }
    el.lessonFooter().classList.add("correct");
    el.feedbackIcon().textContent = "✓";
    const praises = ["すごい！", "完璧！", "대박! (テバク)", "その調子！", "ナイス！"];
    el.feedbackTitle().textContent = praises[Math.floor(Math.random() * praises.length)];
    el.feedbackDetail().textContent = correctDisplay || "";

    if (!session.wrongQuestionIds.has(q.id)) {
      session.correctFirstTryCount++;
    }

    // 間違い直しモードだった場合、正解したら間違いリストから削除
    if (q.mistakeId) {
      state.mistakes = state.mistakes.filter((m) => m.id !== q.mistakeId);
    }

    session.completedCount++;
    session.queue.shift();
  } else {
    playSfx("wrong");
    el.lessonFooter().classList.add("wrong");
    el.feedbackIcon().textContent = "✕";
    el.feedbackTitle().textContent = "正解はこちら：";
    el.feedbackDetail().textContent = correctDisplay || "もう一度確認しよう";

    session.wrongQuestionIds.add(q.id);

    // 間違いリスト（復習ハブ用）に保存
    if (!q.mistakeId && q.type !== "match_pairs" && q.type !== "image_flashcard") {
      const exists = state.mistakes.some((m) => m.questionSnapshot?.id === q.id);
      if (!exists) {
        state.mistakes.push({
          id: `mst_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          questionSnapshot: q,
          addedAt: Date.now()
        });
        if (state.mistakes.length > 40) state.mistakes.shift();
      }
    }

    // 通常レッスン・レジェンド時はハート消費
    if (session.mode !== "hangul" && session.mode !== "mistakes") {
      state.user.hearts = Math.max(0, state.user.hearts - 1);
    }

    // 間違えた問題をキューの最後に回す
    session.queue.push(session.queue.shift());
  }

  updateLessonHeader();
  session.saveAndSync();
}

function advanceAfterFeedback() {
  if (!session) return;
  const state = session.state;

  // ハート0でゲームオーバー（文字モード・間違い直しモード以外）
  if (session.mode !== "hangul" && session.mode !== "mistakes" && state.user.hearts <= 0) {
    showHeartOutResult();
    return;
  }

  if (session.queue.length === 0) {
    showLessonResult();
  } else {
    renderNextQuestion();
  }
}

// ===================================================
// レッスン完了：3枚カード型リザルト演出 & ハート切れ画面
// ===================================================

function showHeartOutResult() {
  cleanupQuestionListeners();
  stopSpeaking();
  el.lessonScreen().classList.add("hidden");
  el.resultScreen().classList.remove("hidden");

  el.resultDots().innerHTML = "";
  el.resultContainer().innerHTML = `
    <div class="result-card">
      <div class="result-emoji-hero">💔</div>
      <h2 class="result-heading" style="color: var(--duo-red);">ハートがなくなりました</h2>
      <p class="result-subtext">
        でも大丈夫！「復習」タブの<strong>間違い直し（ハート回復）</strong>や「ハングル・タイピング道場」ならハートなしで練習＆回復できます！
      </p>
    </div>
  `;
  el.resultNextBtn().textContent = "ホームへ戻る";
  el.resultNextBtn().onclick = () => {
    el.resultScreen().classList.add("hidden");
    el.mainShell().classList.remove("hidden");
    if (session?.onExit) session.onExit();
  };
}

function showLessonResult() {
  cleanupQuestionListeners();
  stopSpeaking();
  playSfx("complete");

  const state = session.state;
  const elapsedSec = Math.max(5, Math.round((Date.now() - session.startedAt) / 1000));
  const accuracy = Math.round((session.correctFirstTryCount / Math.max(1, session.totalCount)) * 100);
  const isPerfect = accuracy === 100;

  // XP計算
  let xpEarned = session.isLegendary ? 30 : 15;
  if (isPerfect) xpEarned += 5;

  // 間違い直しモード完了でハート+1回復！
  let heartRecovered = false;
  if (session.mode === "mistakes" && state.user.hearts < state.user.maxHearts) {
    state.user.hearts += 1;
    heartRecovered = true;
  }

  // パスノード進捗更新
  let nodeResult = null;
  if (session.mode === "node" && session.node) {
    nodeResult = completePathNode(state, session.node.id, UNITS, session.isLegendary);
  }

  // ストリーク＆デイリークエスト更新
  const gamifyRes = recordStudyCompletion(state, { xpEarned, isPerfect });
  session.saveAndSync();

  // 3枚カードを生成
  const cards = buildResultCards({
    xpEarned,
    accuracy,
    elapsedSec,
    isPerfect,
    heartRecovered,
    nodeResult,
    gamifyRes,
    state
  });

  el.lessonScreen().classList.add("hidden");
  el.resultScreen().classList.remove("hidden");

  let cardIndex = 0;

  const renderCardStep = () => {
    el.resultContainer().innerHTML = "";
    el.resultContainer().appendChild(cards[cardIndex]);

    // ドット更新
    el.resultDots().innerHTML = "";
    cards.forEach((_, idx) => {
      const dot = document.createElement("span");
      dot.className = `result-dot ${idx === cardIndex ? "active" : ""}`;
      el.resultDots().appendChild(dot);
    });

    el.resultNextBtn().textContent = cardIndex < cards.length - 1 ? "つづける" : "ホームへ戻る";
  };

  el.resultNextBtn().onclick = () => {
    playSfx("tap");
    if (cardIndex < cards.length - 1) {
      cardIndex++;
      renderCardStep();
    } else {
      el.resultScreen().classList.add("hidden");
      el.mainShell().classList.remove("hidden");
      if (session?.onExit) session.onExit();
    }
  };

  renderCardStep();
}

function buildResultCards({
  xpEarned,
  accuracy,
  elapsedSec,
  isPerfect,
  heartRecovered,
  nodeResult,
  gamifyRes,
  state
}) {
  // --- カード1：結果サマリー ---
  const c1 = document.createElement("div");
  c1.className = "result-card";
  const min = Math.floor(elapsedSec / 60);
  const sec = elapsedSec % 60;
  const timeStr = min > 0 ? `${min}:${String(sec).padStart(2, "0")}` : `${sec}秒`;

  c1.innerHTML = `
    <div class="result-emoji-hero">${isPerfect ? "🏆" : "🎉"}</div>
    <h2 class="result-heading">${session.isLegendary ? "レジェンド達成！" : "レッスン完了！"}</h2>
    <p class="result-subtext">
      ${heartRecovered ? "❤️ 復習効果でハートが1つ回復しました！" : isPerfect ? "ノーミス！완벽해요!（完璧です！）" : "ナイスファイト！毎日少しずつ進んでいこう！"}
      ${nodeResult?.nodeCompletedNow ? "<br>✨ 次のステージが解放されました！" : ""}
    </p>
    <div class="result-stat-grid">
      <div class="result-stat-box">
        <div class="result-stat-label">獲得XP</div>
        <div class="result-stat-val">+${xpEarned}</div>
      </div>
      <div class="result-stat-box accuracy">
        <div class="result-stat-label">正答率</div>
        <div class="result-stat-val">${accuracy}%</div>
      </div>
      <div class="result-stat-box speed">
        <div class="result-stat-label">タイム</div>
        <div class="result-stat-val">${timeStr}</div>
      </div>
    </div>
  `;

  // --- カード2：ストリーク＆週間カレンダー ---
  const c2 = document.createElement("div");
  c2.className = "result-card";
  const today = getTodayStr();
  const weekLabels = ["日", "月", "火", "水", "木", "金", "土"];
  let weekHtml = "";
  for (let offset = -6; offset <= 0; offset++) {
    const dStr = addDaysToDateStr(today, offset);
    const dObj = new Date(`${dStr}T12:00:00Z`);
    const wName = weekLabels[dObj.getUTCDay()];
    const st = state.streak.history[dStr];
    const cls = st === "completed" ? "done" : st === "freeze_used" ? "freeze" : "";
    const icon = st === "completed" ? "✓" : st === "freeze_used" ? "❄️" : "";
    weekHtml += `
      <div class="week-day-col">
        <span>${wName}</span>
        <div class="week-circle ${cls}">${icon}</div>
      </div>
    `;
  }

  c2.innerHTML = `
    <div class="result-emoji-hero" style="animation: pulseFlame 1.5s infinite;">🔥</div>
    <h2 class="result-heading" style="color: var(--duo-orange);">${gamifyRes.newStreakCount}日 連続記録！</h2>
    <p class="result-subtext">
      ${gamifyRes.streakRepaired ? "🔥 お帰りなさい！連続記録が復活しました！" : gamifyRes.streakExtendedToday ? "今日も連続記録を伸ばしました！素晴らしい継続力！" : "今日もコツコツ積み上げています！"}
    </p>
    <div class="result-week-row">${weekHtml}</div>
  `;

  // --- カード3：デイリークエスト＆月間バッジ ---
  const c3 = document.createElement("div");
  c3.className = "result-card";
  const questsHtml = state.dailyQuests.items
    .map((q) => {
      const pct = Math.min(100, Math.round((q.current / q.target) * 100));
      return `
        <div class="quest-card" style="text-align:left;">
          <div class="quest-info">
            <div class="quest-title">${escapeHtml(q.title)} ${q.claimed ? "✅ (+💎" + q.reward + ")" : ""}</div>
            <div class="quest-bar-row">
              <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
              <span class="quest-progress-text">${q.current}/${q.target}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  c3.innerHTML = `
    <div class="result-emoji-hero">🎯</div>
    <h2 class="result-heading" style="color: var(--duo-blue);">今日のクエスト</h2>
    <p class="result-subtext">
      ${gamifyRes.newlyCompletedQuests.length > 0 ? `💎 クエスト報酬を獲得しました！` : "毎日の小さな達成がジェムにつながります！"}
      ${gamifyRes.unlockedMonthlyBadge ? "<br>🏅 今月のスペシャルバッジを獲得しました！" : ""}
    </p>
    <div class="quests-container">${questsHtml}</div>
  `;

  return [c1, c2, c3];
}