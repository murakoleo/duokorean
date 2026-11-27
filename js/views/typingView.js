/* ===================================================
   Step 20: js/views/typingView.js
   タイピング道場（光るガイド配列練習 ＆ 60秒 K-POP早打ち）
   =================================================== */

import {
  KEYBOARD_ROWS,
  KEY_TO_JAMO,
  JAMO_TO_KEY_INFO,
  HangulAutomata,
  getKeySequenceForText,
  hangulToRoman
} from "../hangulUtils.js";
import { HANGUL_BUILD_TARGETS } from "../data/hangulData.js";
import { getAllVocab } from "../questionGenerator.js";
import { speakKorean, playSfx } from "../audio.js";
import { recordStudyCompletion } from "../gamification.js";

let appCtx = null;
let mode = "guide"; // "guide" | "speed"
let isPlaying = false;
let useVirtualIme = true;
let shiftOn = false;

let timerId = null;
let timeLeft = 60;
let score = 0;
let combo = 0;
let clearedCount = 0;
let currentTarget = null;
let keydownBound = false;

const ime = new HangulAutomata();
const keyBtnMap = {};
let shiftBtnEl = null;
let bsBtnEl = null;

// DOM参照ヘルパー
const dom = {
  btnGuide: () => document.getElementById("btn-typing-mode-guide"),
  btnSpeed: () => document.getElementById("btn-typing-mode-speed"),
  chkVirtual: () => document.getElementById("chk-virtual-ime"),
  scoreBadge: () => document.getElementById("typing-score-badge"),
  timer: () => document.getElementById("typing-timer"),
  combo: () => document.getElementById("typing-combo"),
  points: () => document.getElementById("typing-points"),
  card: () => document.getElementById("typing-prompt-card"),
  meaning: () => document.getElementById("typing-target-meaning"),
  targetKo: () => document.getElementById("typing-target-ko"),
  targetPron: () => document.getElementById("typing-target-pron"),
  userDisplay: () => document.getElementById("typing-user-display"),
  btnStart: () => document.getElementById("btn-typing-start"),
  btnSpeak: () => document.getElementById("btn-typing-speak"),
  btnSkip: () => document.getElementById("btn-typing-skip"),
  nativeInput: () => document.getElementById("typing-native-input"),
  kbContainer: () => document.getElementById("typing-keyboard-container")
};

export function initTypingView(ctx) {
  appCtx = ctx;

  // モード切替ボタン
  dom.btnGuide().onclick = () => switchMode("guide");
  dom.btnSpeed().onclick = () => switchMode("speed");

  // 仮想IMEチェックボックス
  const chk = dom.chkVirtual();
  if (chk) {
    chk.onchange = () => {
      useVirtualIme = chk.checked;
      syncInputModeUI();
      if (isPlaying && !useVirtualIme) {
        dom.nativeInput().focus();
      }
    };
  }

  // スタート・音声・スキップボタン
  dom.btnStart().onclick = () => startTypingSession();
  dom.btnSpeak().onclick = () => {
    if (currentTarget) speakKorean(currentTarget.ko, 0.95);
  };
  dom.btnSkip().onclick = () => {
    if (!isPlaying) return;
    playSfx("tap");
    combo = 0;
    loadNextTarget();
  };

  // OS標準キーボード用Input監視
  const nativeIn = dom.nativeInput();
  if (nativeIn) {
    nativeIn.addEventListener("input", () => {
      if (!isPlaying || useVirtualIme || !currentTarget) return;
      const val = nativeIn.value;
      updateTargetHighlightAndDisplay(val);
      checkCompletion(val);
    });
  }

  // PC物理キーボード入力監視（タイピング画面が表示中＆プレイ中のみ動作）
  if (!keydownBound) {
    keydownBound = true;
    window.addEventListener("keydown", handlePhysicalKeyDown);
  }

  buildOnscreenKeyboard();
  renderTypingView();
}

export function renderTypingView() {
  if (!appCtx) return;
  const state = appCtx.getState();
  dom.scoreBadge().textContent = `BEST: ${state.achievements?.typing_best || 0}`;
  syncInputModeUI();
  if (!isPlaying) {
    resetIdleDisplay();
  }
}

/**
 * 他タブへ移動したときに安全にタイマー・プレイ状態を停止する
 */
export function stopTypingView() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
  isPlaying = false;
  clearKeyboardHighlights();
  resetIdleDisplay();
}

function switchMode(nextMode) {
  stopTypingView();
  mode = nextMode;
  dom.btnGuide().classList.toggle("active", mode === "guide");
  dom.btnSpeed().classList.toggle("active", mode === "speed");
  resetIdleDisplay();
}

function syncInputModeUI() {
  if (useVirtualIme) {
    dom.nativeInput().classList.add("hidden");
    dom.kbContainer().classList.remove("hidden");
  } else {
    dom.nativeInput().classList.remove("hidden");
    dom.kbContainer().classList.add("hidden");
  }
}

function resetIdleDisplay() {
  dom.timer().classList.remove("urgent");
  dom.timer().textContent = mode === "speed" ? "⏱️ 60秒" : "⏱️ ガイド";
  dom.combo().textContent = "🔥 0 コンボ";
  dom.points().textContent = mode === "speed" ? "⭐ 0 pt" : "📝 0/10 問";
  dom.meaning().textContent =
    mode === "guide"
      ? "光るキーを見ながら配列を指に覚えさせよう（10問）"
      : "K-POP＆YouTube頻出ワードを60秒で早打ち！";
  dom.targetKo().textContent = "화이팅!";
  dom.targetPron().textContent = "[hwaiting]";
  dom.userDisplay().innerHTML = `<span style="color:#afafaf;font-size:15px;">「練習スタート」を押してください</span>`;

  dom.btnStart().classList.remove("hidden");
  dom.btnSpeak().classList.add("hidden");
  dom.btnSkip().classList.add("hidden");
  clearKeyboardHighlights();
}

// ===================================================
// セッション開始・お題出題・タイマー
// ===================================================

function startTypingSession() {
  playSfx("tap");
  isPlaying = true;
  score = 0;
  combo = 0;
  clearedCount = 0;
  timeLeft = 60;
  ime.reset();

  dom.btnStart().classList.add("hidden");
  dom.btnSpeak().classList.remove("hidden");
  dom.btnSkip().classList.remove("hidden");

  if (!useVirtualIme) {
    dom.nativeInput().value = "";
    dom.nativeInput().focus();
  }

  if (timerId) clearInterval(timerId);
  if (mode === "speed") {
    dom.timer().textContent = `⏱️ ${timeLeft}秒`;
    timerId = setInterval(() => {
      timeLeft--;
      dom.timer().textContent = `⏱️ ${timeLeft}秒`;
      if (timeLeft <= 10) dom.timer().classList.add("urgent");
      if (timeLeft <= 0) {
        finishTypingSession();
      }
    }, 1000);
  } else {
    dom.timer().textContent = "⏱️ じっくり";
  }

  loadNextTarget();
}

function pickTypingTarget() {
  const state = appCtx.getState();
  if (mode === "guide") {
    // 最初の数問は1文字音節、後半は簡単な2〜3文字単語を混ぜる
    if (clearedCount < 5) {
      const item = HANGUL_BUILD_TARGETS[Math.floor(Math.random() * HANGUL_BUILD_TARGETS.length)];
      return {
        ko: item.char,
        ja: `文字練習「${item.kana}」`,
        pron: `${item.roman} (${item.kana})`
      };
    }
  }

  // 全単語プール（2〜6文字以内で打ちやすいもの優先）
  const vocab = getAllVocab(state).filter((v) => v.ko && v.ko.length <= 6 && !v.ko.includes(" "));
  const picked = vocab[Math.floor(Math.random() * vocab.length)] || {
    ko: "진짜",
    ja: "マジで / 本当に",
    pron: "jinjja"
  };

  return {
    ko: picked.ko,
    ja: picked.ja.split(" / ")[0],
    pron: picked.pron || hangulToRoman(picked.ko)
  };
}

function loadNextTarget() {
  currentTarget = pickTypingTarget();
  ime.reset();
  if (!useVirtualIme) {
    // IME確定文字残り対策として非同期でもクリア
    dom.nativeInput().value = "";
    setTimeout(() => {
      if (dom.nativeInput()) dom.nativeInput().value = "";
    }, 10);
  }

  dom.card().classList.remove("card-correct", "card-wrong");
  dom.meaning().textContent = currentTarget.ja;
  dom.targetPron().textContent = currentTarget.pron;
  dom.combo().textContent = `🔥 ${combo} コンボ`;
  dom.points().textContent = mode === "speed" ? `⭐ ${score} pt` : `📝 ${clearedCount}/10 問`;

  speakKorean(currentTarget.ko, 0.95);
  updateTargetHighlightAndDisplay("");
}

function updateTargetHighlightAndDisplay(userText) {
  if (!currentTarget) return;
  const target = currentTarget.ko;

  // お題の進捗色分け
  let matchedChars = 0;
  while (
    matchedChars < userText.length &&
    matchedChars < target.length &&
    userText[matchedChars] === target[matchedChars]
  ) {
    matchedChars++;
  }

  let html = "";
  for (let i = 0; i < target.length; i++) {
    if (i < matchedChars) {
      html += `<span class="typing-char-done">${target[i]}</span>`;
    } else if (i === matchedChars) {
      html += `<span class="typing-char-current">${target[i]}</span>`;
    } else {
      html += `<span>${target[i]}</span>`;
    }
  }
  dom.targetKo().innerHTML = html;

  // ユーザー入力欄表示
  dom.userDisplay().innerHTML = `${userText}<span class="typing-cursor"></span>`;

  // ガイドキーボードの「次の1打」を光らせる
  updateNextKeyHint(userText, target);
}

function checkCompletion(userText) {
  if (!currentTarget || !isPlaying) return;
  const norm = (s) => (s || "").replace(/[\s!?.,~]/g, "");

  if (norm(userText) === norm(currentTarget.ko)) {
    playSfx("match");
    dom.card().classList.add("card-correct");
    combo++;
    clearedCount++;
    score += 10 + Math.min(20, combo * 2);

    dom.combo().textContent = `🔥 ${combo} コンボ`;
    dom.points().textContent = mode === "speed" ? `⭐ ${score} pt` : `📝 ${clearedCount}/10 問`;

    if (mode === "guide" && clearedCount >= 10) {
      setTimeout(() => finishTypingSession(), 280);
      return;
    }

    setTimeout(() => {
      if (isPlaying) loadNextTarget();
    }, 220);
  }
}

function finishTypingSession() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
  isPlaying = false;
  clearKeyboardHighlights();
  playSfx("complete");

  const state = appCtx.getState();
  let isNewRecord = false;
  if (mode === "speed" && score > (state.achievements.typing_best || 0)) {
    state.achievements.typing_best = score;
    isNewRecord = true;
  }

  const xpEarned = mode === "speed" ? Math.max(10, Math.min(30, Math.round(score / 10))) : 12;
  const res = recordStudyCompletion(state, {
    xpEarned,
    isPerfect: clearedCount >= 8
  });

  appCtx.saveAndSync();
  resetIdleDisplay();
  renderTypingView();

  appCtx.openModal({
    title: mode === "speed" ? "⏱️ 60秒早打ち 結果発表！" : "⌨️ ガイド練習 完了！",
    bodyHtml: `
      <div style="text-align:center;">
        <div style="font-size:60px;margin-bottom:8px;">${isNewRecord ? "🏆" : "⌨️"}</div>
        <h3 style="font-size:22px;margin-bottom:6px;">
          ${mode === "speed" ? `${score} pt (${clearedCount}問クリア)` : "10問バッチリ完了！"}
        </h3>
        ${isNewRecord ? '<div class="badge-pill" style="margin-bottom:10px;">✨ NEW BEST RECORD!</div>' : ""}
        <p style="font-size:14px;color:#777;margin-bottom:14px;">
          獲得XP：<strong>+${xpEarned} XP</strong> ／ 連続記録：<strong>🔥 ${res.newStreakCount}日</strong>
        </p>
      </div>
    `
  });
}

// ===================================================
// オンスクリーン2ボル式ガイドキーボード＆物理キー入力
// ===================================================

function buildOnscreenKeyboard() {
  const container = dom.kbContainer();
  if (!container) return;
  container.innerHTML = "";

  KEYBOARD_ROWS.forEach((row, rIdx) => {
    const rowDiv = document.createElement("div");
    rowDiv.className = `kb-row row-${rIdx + 1}`;

    if (rIdx === 2) {
      const sBtn = document.createElement("button");
      sBtn.className = "kb-key key-special";
      sBtn.textContent = "⇧";
      sBtn.onclick = () => {
        shiftOn = !shiftOn;
        refreshShiftVisuals();
        if (isPlaying) updateNextKeyHint(ime.getText(), currentTarget?.ko || "");
      };
      shiftBtnEl = sBtn;
      rowDiv.appendChild(sBtn);
    }

    row.forEach((k) => {
      const btn = document.createElement("button");
      btn.className = `kb-key key-${k.type}`;
      btn.innerHTML = `
        <span class="kb-hangul">${k.normal}</span>
        <span class="kb-qwerty">${k.code}</span>
      `;
      btn.onclick = () => {
        if (!isPlaying || !useVirtualIme) return;
        playSfx("tap");
        const jamo = shiftOn ? k.shift : k.normal;
        ime.inputJamo(jamo);
        if (shiftOn) {
          shiftOn = false;
          refreshShiftVisuals();
        }
        const txt = ime.getText();
        updateTargetHighlightAndDisplay(txt);
        checkCompletion(txt);
      };
      keyBtnMap[k.code] = { btn, def: k };
      rowDiv.appendChild(btn);
    });

    if (rIdx === 2) {
      const bsBtn = document.createElement("button");
      bsBtn.className = "kb-key key-special";
      bsBtn.textContent = "⌫";
      bsBtn.onclick = () => {
        if (!isPlaying || !useVirtualIme) return;
        playSfx("tap");
        ime.backspace();
        const txt = ime.getText();
        updateTargetHighlightAndDisplay(txt);
      };
      bsBtnEl = bsBtn;
      rowDiv.appendChild(bsBtn);
    }

    container.appendChild(rowDiv);
  });
}

function refreshShiftVisuals() {
  if (shiftBtnEl) shiftBtnEl.classList.toggle("shift-active", shiftOn);
  Object.values(keyBtnMap).forEach(({ btn, def }) => {
    const span = btn.querySelector(".kb-hangul");
    if (span) span.textContent = shiftOn ? def.shift : def.normal;
  });
}

function clearKeyboardHighlights() {
  Object.values(keyBtnMap).forEach(({ btn }) => btn.classList.remove("key-next-hint", "key-wrong-flash"));
  if (shiftBtnEl) shiftBtnEl.classList.remove("key-next-hint");
  if (bsBtnEl) bsBtnEl.classList.remove("key-next-hint");
}

function updateNextKeyHint(userText, targetText) {
  clearKeyboardHighlights();
  if (!isPlaying || !targetText) return;

  // 早打ちモードでも薄いガイドを出すか？ガイドモード時のみ、または両方光らせて練習しやすく！
  const userSeq = getKeySequenceForText(userText);
  const targetSeq = getKeySequenceForText(targetText);

  // 入力済みシーケンスが目標の先頭と一致しているか検証
  let isPrefixMatch = userSeq.length <= targetSeq.length;
  if (isPrefixMatch) {
    for (let i = 0; i < userSeq.length; i++) {
      if (userSeq[i] !== targetSeq[i]) {
        isPrefixMatch = false;
        break;
      }
    }
  }

  if (!isPrefixMatch) {
    // 打ち間違えているときは「⌫ 消す」キーを光らせて教える！
    if (bsBtnEl) bsBtnEl.classList.add("key-next-hint");
    return;
  }

  if (mode === "guide" && userSeq.length < targetSeq.length) {
    const nextJamo = targetSeq[userSeq.length];
    const info = JAMO_TO_KEY_INFO[nextJamo];
    if (info && keyBtnMap[info.code]) {
      keyBtnMap[info.code].btn.classList.add("key-next-hint");
      if (info.shift && shiftBtnEl) {
        shiftBtnEl.classList.add("key-next-hint");
      }
    }
  }
}

function handlePhysicalKeyDown(e) {
  const typingView = document.getElementById("view-typing");
  if (!typingView || typingView.classList.contains("hidden")) return;
  if (!isPlaying || !useVirtualIme) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  // モーダルが開いているときは無視
  const modal = document.getElementById("modal-overlay");
  if (modal && !modal.classList.contains("hidden")) return;

  if (e.key === "Backspace") {
    e.preventDefault();
    playSfx("tap");
    ime.backspace();
    updateTargetHighlightAndDisplay(ime.getText());
    return;
  }

  if (KEY_TO_JAMO[e.key]) {
    e.preventDefault();
    playSfx("tap");
    const lower = e.key.toLowerCase();
    const btnObj = keyBtnMap[lower];
    if (btnObj) {
      btnObj.btn.classList.add("key-pressed");
      setTimeout(() => btnObj.btn.classList.remove("key-pressed"), 100);
    }

    ime.inputQwertyKey(e.key);
    const txt = ime.getText();
    updateTargetHighlightAndDisplay(txt);
    checkCompletion(txt);
  }
}