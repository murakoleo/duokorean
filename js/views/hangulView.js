/* ===================================================
   Step 19: js/views/hangulView.js
   ハングル文字タブ（反切表・詳細インスペクター・文字レッスン起動）
   =================================================== */

import {
  BASIC_VOWELS,
  BASIC_CONSONANTS,
  TENSE_CONSONANTS,
  COMPOUND_VOWELS,
  BATCHIM_GROUPS
} from "../data/hangulData.js";
import { composeHangul, hangulToRoman } from "../hangulUtils.js";
import { speakKorean, playSfx } from "../audio.js";
import { generateLessonQuestions } from "../questionGenerator.js";
import { startLessonSession } from "../lessonEngine.js";

let appCtx = null;
let currentSubTab = "basic";
let selectedKey = null;

export function initHangulView(ctx) {
  appCtx = ctx;

  // 文字レッスン起動ボタン
  const startBtn = document.getElementById("btn-start-hangul-lesson");
  if (startBtn) {
    startBtn.onclick = () => {
      const state = appCtx.getState();
      const questions = generateLessonQuestions(state, { mode: "hangul" });
      startLessonSession({
        state,
        questions,
        mode: "hangul",
        saveAndSync: appCtx.saveAndSync,
        onExit: () => appCtx.refreshAll(),
        showToast: appCtx.showToast
      });
    };
  }

  // タイピング道場へ移動ボタン
  const goTypingBtn = document.getElementById("btn-go-typing-from-hangul");
  if (goTypingBtn) {
    goTypingBtn.onclick = () => {
      appCtx.switchTab("typing");
    };
  }

  // サブタブ切替
  const subTabs = document.getElementById("hangul-sub-tabs");
  if (subTabs) {
    subTabs.querySelectorAll(".sub-tab-btn").forEach((btn) => {
      btn.onclick = () => {
        playSfx("tap");
        currentSubTab = btn.dataset.hangulTab || "basic";
        subTabs.querySelectorAll(".sub-tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderHangulView();
      };
    });
  }
}

export function renderHangulView() {
  if (!appCtx) return;
  const state = appCtx.getState();
  const container = document.getElementById("hangul-chart-container");
  if (!container) return;

  container.innerHTML = "";

  if (currentSubTab === "basic") {
    renderBasicTab(container, state);
  } else if (currentSubTab === "extra") {
    renderExtraTab(container, state);
  } else if (currentSubTab === "batchim") {
    renderBatchimTab(container, state);
  }
}

// ===================================================
// サブタブ1：基本母音・基本子音・反切表（14×10）
// ===================================================

function renderBasicTab(container, state) {
  // 1. 基本母音 10個
  container.appendChild(
    createSectionBlock(
      "基本母音（10個）",
      "母音は縦棒と横棒の組み合わせ。まずは「아・어・오・우」を聞き分けよう！",
      createSingleGrid(
        BASIC_VOWELS.map((v) => ({
          id: `v_${v.char}`,
          char: v.char,
          sub: `${v.roman} / ${v.kana}`,
          speech: v.speechChar,
          masteryKey: v.speechChar,
          reading: `${v.roman} (${v.kana})`,
          formula: `発音例：${v.speechChar}（子音ㅇ＋${v.char}）`,
          hint: v.hint
        })),
        state
      )
    )
  );

  // 2. 基本子音 14個
  container.appendChild(
    createSectionBlock(
      "基本子音（14個）",
      "子音は単独では発音せず、母音「ㅏ」をつけた音（가, 나, 다...）で覚えるのがコツ！",
      createSingleGrid(
        BASIC_CONSONANTS.map((c) => ({
          id: `c_${c.char}`,
          char: c.char,
          sub: `${c.roman} (${c.kana})`,
          speech: c.speechChar,
          masteryKey: c.speechChar,
          reading: `${c.roman} / ${c.kana}`,
          formula: `文字名：${c.name} ｜ 音例：${c.speechChar}`,
          hint: c.hint
        })),
        state
      )
    )
  );

  // 3. 14×10 反切表（スクロール対応マトリクス）
  const matrixWrap = document.createElement("div");
  matrixWrap.className = "hangul-matrix-wrap";

  const table = document.createElement("table");
  table.className = "hangul-matrix-table";

  // ヘッダー行（母音）
  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  const corner = document.createElement("th");
  corner.className = "matrix-corner";
  corner.textContent = "子＼母";
  headRow.appendChild(corner);

  BASIC_VOWELS.forEach((v) => {
    const th = document.createElement("th");
    th.className = "matrix-col-header";
    th.innerHTML = `${v.char}<span class="matrix-header-sub">${v.roman}</span>`;
    th.onclick = () => {
      speakKorean(v.speechChar, 0.85);
      showInspector({
        id: `mh_v_${v.char}`,
        char: v.char,
        reading: `${v.roman} (${v.kana})`,
        formula: `母音 ${v.char}（発音：${v.speechChar}）`,
        hint: v.hint,
        speech: v.speechChar
      });
    };
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);

  // ボディ（子音ごとの行）
  const tbody = document.createElement("tbody");
  BASIC_CONSONANTS.forEach((c) => {
    const tr = document.createElement("tr");

    const th = document.createElement("th");
    th.className = "matrix-row-header";
    th.innerHTML = `${c.char}<span class="matrix-header-sub">${c.initialRom || "-"}</span>`;
    th.onclick = () => {
      speakKorean(c.speechChar, 0.85);
      showInspector({
        id: `mh_c_${c.char}`,
        char: c.char,
        reading: `${c.roman} (${c.kana})`,
        formula: `子音 ${c.char}（${c.name}）`,
        hint: c.hint,
        speech: c.speechChar
      });
    };
    tr.appendChild(th);

    BASIC_VOWELS.forEach((v) => {
      const td = document.createElement("td");
      const combined = composeHangul(c.char, v.char);
      const rom = hangulToRoman(combined);
      const mastery = state.progress.hangulMastery[combined] || 0;

      const cellBtn = document.createElement("button");
      cellBtn.className = "matrix-cell-btn";
      if (mastery >= 100) cellBtn.classList.add("mastered");
      else if (mastery > 0) cellBtn.classList.add("practiced");
      if (selectedKey === `mx_${combined}`) cellBtn.classList.add("selected");

      cellBtn.innerHTML = `
        <span class="matrix-char">${combined}</span>
        <span class="matrix-rom">${rom}</span>
      `;
      cellBtn.onclick = () => {
        playSfx("tap");
        speakKorean(combined, 0.85);
        selectedKey = `mx_${combined}`;
        document.querySelectorAll(".matrix-cell-btn, .hangul-tile").forEach((el) => el.classList.remove("selected"));
        cellBtn.classList.add("selected");
        showInspector({
          id: selectedKey,
          char: combined,
          reading: `${rom}`,
          formula: `${c.char} (${c.kana}) ＋ ${v.char} (${v.kana}) ＝ ${combined}`,
          hint: `習熟度：${mastery}% ｜ 子音「${c.char}」と母音「${v.char}」の組み合わせです。`,
          speech: combined
        });
      };

      td.appendChild(cellBtn);
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  matrixWrap.appendChild(table);

  container.appendChild(
    createSectionBlock(
      "ハングル反切表（14子音 × 10母音）",
      "横へスクロールできます。気になる文字をタップして発音を聞いてみよう！",
      matrixWrap
    )
  );
}

// ===================================================
// サブタブ2：激音・濃音・合成母音
// ===================================================

function renderExtraTab(container, state) {
  // 濃音 5個
  container.appendChild(
    createSectionBlock(
      "濃音（5個）",
      "息を出さず喉をグッと詰めて発音する「ッ」の強い音（까, 따, 빠, 싸, 짜）",
      createSingleGrid(
        TENSE_CONSONANTS.map((c) => ({
          id: `t_${c.char}`,
          char: c.char,
          sub: `${c.roman} / ${c.kana}`,
          speech: c.speechChar,
          masteryKey: c.speechChar,
          reading: `${c.roman} (${c.kana})`,
          formula: `文字名：${c.name} ｜ 音例：${c.speechChar}`,
          hint: c.hint
        })),
        state
      )
    )
  );

  // 激音 4個
  const aspirated = BASIC_CONSONANTS.filter((c) => ["ㅋ", "ㅌ", "ㅍ", "ㅊ"].includes(c.char));
  container.appendChild(
    createSectionBlock(
      "激音（4個）",
      "ティッシュが揺れるくらい息を「ハッ！」と強く吐き出しながら発音します",
      createSingleGrid(
        aspirated.map((c) => ({
          id: `a_${c.char}`,
          char: c.char,
          sub: `${c.roman} / ${c.kana}`,
          speech: c.speechChar,
          masteryKey: c.speechChar,
          reading: `${c.roman} (${c.kana})`,
          formula: `文字名：${c.name} ｜ 音例：${c.speechChar}`,
          hint: c.hint
        })),
        state
      )
    )
  );

  // 合成母音 11個
  container.appendChild(
    createSectionBlock(
      "合成母音・二重母音（11個）",
      "基本母音を2つ組み合わせた音。「왜（なぜ）」「뭐（何）」などK-POP会話に必須！",
      createSingleGrid(
        COMPOUND_VOWELS.map((v) => ({
          id: `cv_${v.char}`,
          char: v.char,
          sub: `${v.roman} / ${v.kana}`,
          speech: v.speechChar,
          masteryKey: v.speechChar,
          reading: `${v.roman} (${v.kana})`,
          formula: `組み合わせ：${v.formula} ＝ ${v.char}`,
          hint: v.hint
        })),
        state
      )
    )
  );
}

// ===================================================
// サブタブ3：パッチム（7つの代表音）
// ===================================================

function renderBatchimTab(container, state) {
  const wrap = document.createElement("div");
  wrap.className = "batchim-groups";

  BATCHIM_GROUPS.forEach((grp) => {
    const card = document.createElement("div");
    card.className = "batchim-group-card";

    card.innerHTML = `
      <div class="batchim-group-head">
        <span class="batchim-rep-sound">${grp.repSound}</span>
        <span style="font-size:13px;font-weight:800;color:#555;">対象: ${grp.chars.join(" ")}</span>
      </div>
      <p class="batchim-tip" style="margin-bottom:10px;">${grp.tip}</p>
    `;

    const exRow = document.createElement("div");
    exRow.className = "batchim-examples-row";

    grp.examples.forEach((ex) => {
      const btn = document.createElement("button");
      btn.className = "hangul-tile";
      btn.innerHTML = `
        <span class="tile-char">${ex.word}</span>
        <span class="tile-sub">${ex.kana} (${ex.meaning})</span>
      `;
      btn.onclick = () => {
        playSfx("tap");
        speakKorean(ex.word, 0.85);
        document.querySelectorAll(".hangul-tile").forEach((t) => t.classList.remove("selected"));
        btn.classList.add("selected");
        showInspector({
          id: `bat_${ex.word}`,
          char: ex.word,
          reading: `${ex.roman} / ${ex.kana}`,
          formula: `意味：${ex.meaning} ｜ グループ：${grp.repSound}`,
          hint: grp.tip,
          speech: ex.word
        });
      };
      exRow.appendChild(btn);
    });

    card.appendChild(exRow);
    wrap.appendChild(card);
  });

  container.appendChild(
    createSectionBlock(
      "パッチム（終声）の7つの代表音",
      "文字の下につく子音（パッチム）は、たくさん種類があっても実際の音はこの7パターンだけ！",
      wrap
    )
  );
}

// ===================================================
// 共通UI生成＆インスペクター更新
// ===================================================

function createSectionBlock(title, desc, contentNode) {
  const sec = document.createElement("div");
  const head = document.createElement("div");
  head.className = "hangul-section-header";
  head.innerHTML = `
    <div class="hangul-section-title">${title}</div>
    <div class="hangul-section-desc">${desc}</div>
  `;
  sec.append(head, contentNode);
  return sec;
}

function createSingleGrid(items, state) {
  const grid = document.createElement("div");
  grid.className = "hangul-single-grid";

  items.forEach((item) => {
    const mastery = state.progress.hangulMastery[item.masteryKey] || 0;
    const btn = document.createElement("button");
    btn.className = "hangul-tile";
    if (mastery >= 100) btn.classList.add("mastered");
    if (selectedKey === item.id) btn.classList.add("selected");

    btn.innerHTML = `
      <span class="tile-char">${item.char}</span>
      <span class="tile-sub">${item.sub}</span>
      <div class="tile-mastery-bar">
        <div class="tile-mastery-fill" style="width:${mastery}%"></div>
      </div>
    `;

    btn.onclick = () => {
      playSfx("tap");
      speakKorean(item.speech, 0.85);
      selectedKey = item.id;
      document.querySelectorAll(".matrix-cell-btn, .hangul-tile").forEach((el) => el.classList.remove("selected"));
      btn.classList.add("selected");
      showInspector(item);
    };

    grid.appendChild(btn);
  });

  return grid;
}

function showInspector(info) {
  const box = document.getElementById("hangul-inspector");
  if (!box) return;

  box.classList.remove("hidden");
  document.getElementById("inspector-char").textContent = info.char;
  document.getElementById("inspector-reading").textContent = info.reading;
  document.getElementById("inspector-formula").textContent = info.formula;
  document.getElementById("inspector-hint").textContent = info.hint;

  const spkBtn = document.getElementById("inspector-speak-btn");
  if (spkBtn) {
    spkBtn.onclick = () => speakKorean(info.speech, 0.85);
  }
}