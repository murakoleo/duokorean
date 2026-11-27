/* ===================================================
   Step 21: js/views/reviewView.js
   復習ハブ・SRS復習・ハート回復・マイ単語＆画像登録・単語帳検索
   =================================================== */

import { VOCAB_CATEGORIES } from "../data/vocabData.js";
import { hangulToRoman } from "../hangulUtils.js";
import { compressImageFileToDataUrl } from "../storage.js";
import { speakKorean, playSfx } from "../audio.js";
import { getDueSrsVocabIds } from "../gamification.js";
import { getAllVocab, generateLessonQuestions } from "../questionGenerator.js";
import { startLessonSession } from "../lessonEngine.js";

let appCtx = null;
let searchKeyword = "";

export function initReviewView(ctx) {
  appCtx = ctx;

  // 1. SRS忘却曲線復習開始
  const srsBtn = document.getElementById("btn-start-srs");
  if (srsBtn) {
    srsBtn.onclick = () => launchReviewLesson("srs");
  }

  // 2. 間違い直し（ハート+1回復）開始
  const mstBtn = document.getElementById("btn-start-mistakes");
  if (mstBtn) {
    mstBtn.onclick = () => launchReviewLesson("mistakes");
  }

  // 3. マイ単語スペシャル開始
  const customBtn = document.getElementById("btn-start-custom-vocab");
  if (customBtn) {
    customBtn.onclick = () => {
      const state = appCtx.getState();
      if ((state.customVocab || []).length === 0) {
        appCtx.showToast("まずは「＋ 単語を追加」からYouTubeで見つけた単語を登録しよう！", "info");
        openAddCustomVocabModal();
        return;
      }
      launchReviewLesson("custom");
    };
  }

  // 4. マイ単語追加モーダルボタン
  const addBtn = document.getElementById("btn-open-add-vocab");
  if (addBtn) {
    addBtn.onclick = () => openAddCustomVocabModal();
  }

  // 5. 単語検索入力
  const searchInput = document.getElementById("vocab-search-input");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchKeyword = searchInput.value.trim().toLowerCase();
      renderVocabList();
    });
  }
}

export function renderReviewView() {
  if (!appCtx) return;
  const state = appCtx.getState();

  const dueCount = getDueSrsVocabIds(state).length;
  const mistakeCount = (state.mistakes || []).length;
  const customCount = (state.customVocab || []).length;

  const srsText = document.getElementById("srs-due-count");
  if (srsText) {
    srsText.textContent = dueCount > 0 ? `復習待ち：${dueCount}語` : "復習待ち：0語（自由復習OK）";
  }

  const mstText = document.getElementById("mistakes-count");
  if (mstText) {
    mstText.textContent =
      mistakeCount > 0 ? `ストック：${mistakeCount}問` : "間違いなし！（挑戦で❤️+1）";
  }

  const cusText = document.getElementById("custom-vocab-count");
  if (cusText) {
    cusText.textContent = `登録数：${customCount}語`;
  }

  renderVocabList();
}

function launchReviewLesson(mode) {
  const state = appCtx.getState();
  const questions = generateLessonQuestions(state, { mode });
  startLessonSession({
    state,
    questions,
    mode,
    saveAndSync: appCtx.saveAndSync,
    onExit: () => appCtx.refreshAll(),
    showToast: appCtx.showToast
  });
}

// ===================================================
// 単語帳リスト描画
// ===================================================

function renderVocabList() {
  const state = appCtx.getState();
  const container = document.getElementById("vocab-list-container");
  if (!container) return;

  const all = getAllVocab(state);
  // マイ単語を一番上に並べ替え、検索ワードでフィルタ
  const sorted = [...all].sort((a, b) => (b.isCustom ? 1 : 0) - (a.isCustom ? 1 : 0));
  const filtered = sorted.filter((v) => {
    if (!searchKeyword) return true;
    return (
      (v.ko || "").toLowerCase().includes(searchKeyword) ||
      (v.ja || "").toLowerCase().includes(searchKeyword) ||
      (v.pron || "").toLowerCase().includes(searchKeyword)
    );
  });

  container.innerHTML = "";

  if (filtered.length === 0) {
    container.innerHTML = `<p style="text-align:center;color:#999;padding:20px;">該当する単語が見つかりませんでした</p>`;
    return;
  }

  filtered.forEach((v) => {
    const row = document.createElement("div");
    row.className = "vocab-item";

    const thumb = document.createElement("div");
    thumb.className = "vocab-thumb";
    if (v.img) {
      const img = document.createElement("img");
      img.src = v.img;
      img.alt = v.ko;
      img.onerror = () => {
        thumb.textContent = v.emoji || "💬";
      };
      thumb.appendChild(img);
    } else {
      thumb.textContent = v.emoji || "💬";
    }

    const srs = state.srsVocab?.[v.id];
    const srsLabel = srs ? `Lv.${srs.level}` : "未習";

    const info = document.createElement("div");
    info.className = "vocab-info";
    info.innerHTML = `
      <div class="vocab-ko-row">
        <span class="vocab-ko">${escapeHtml(v.ko)}</span>
        <span class="vocab-pron">${escapeHtml(v.pron || hangulToRoman(v.ko))}</span>
        ${v.isCustom ? '<span class="vocab-custom-tag">📺 マイ単語</span>' : ""}
      </div>
      <div class="vocab-ja">${escapeHtml(v.ja)}</div>
    `;

    const srsPill = document.createElement("span");
    srsPill.className = "vocab-srs-pill";
    srsPill.textContent = srsLabel;

    const actions = document.createElement("div");
    actions.className = "vocab-actions";

    const spkBtn = document.createElement("button");
    spkBtn.className = "vocab-mini-btn";
    spkBtn.title = "発音を聞く";
    spkBtn.textContent = "🔊";
    spkBtn.onclick = () => speakKorean(v.ko, 0.9);
    actions.appendChild(spkBtn);

    if (v.isCustom) {
      const delBtn = document.createElement("button");
      delBtn.className = "vocab-mini-btn";
      delBtn.title = "削除";
      delBtn.textContent = "🗑️";
      delBtn.onclick = () => {
        state.customVocab = state.customVocab.filter((item) => item.id !== v.id);
        playSfx("tap");
        appCtx.saveAndSync();
        renderReviewView();
        appCtx.showToast("マイ単語を削除しました", "info");
      };
      actions.appendChild(delBtn);
    }

    row.append(thumb, info, srsPill, actions);
    container.appendChild(row);
  });
}

// ===================================================
// マイ単語＆画像登録モーダル
// ===================================================

function openAddCustomVocabModal() {
  const wrap = document.createElement("div");
  let uploadedDataUrl = null;

  const catOptions = VOCAB_CATEGORIES.map(
    (c) => `<option value="${c.id}">${c.label}</option>`
  ).join("");

  wrap.innerHTML = `
    <div class="form-group">
      <label class="form-label">韓国語（ハングル）*</label>
      <div style="display:flex;gap:8px;">
        <input id="mv-ko" type="text" class="form-input" placeholder="例: 최고다 / 보고싶다 / 아이스크림">
        <button id="mv-test-speak" type="button" class="btn-3d btn-blue btn-sm" style="margin:0;flex-shrink:0;">🔊</button>
      </div>
    </div>

    <div class="form-group">
      <label class="form-label">日本語の意味 *</label>
      <input id="mv-ja" type="text" class="form-input" placeholder="例: 最高だ / 会いたい / アイス">
    </div>

    <div class="form-group">
      <label class="form-label">読み方（空欄なら自動でローマ字補完）</label>
      <input id="mv-pron" type="text" class="form-input" placeholder="例: choegoda (チェゴダ)">
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
      <div class="form-group">
        <label class="form-label">カテゴリ</label>
        <select id="mv-category" class="form-select">${catOptions}</select>
      </div>
      <div class="form-group">
        <label class="form-label">文自動生成タグ</label>
        <select id="mv-tag" class="form-select">
          <option value="kpop">推し活・汎用</option>
          <option value="drink">飲み物（〜を飲む文に参加）</option>
          <option value="food">食べ物（〜を食べる文に参加）</option>
          <option value="item">モノ・グッズ</option>
          <option value="person_both">人物（〜は/が文に参加）</option>
          <option value="place">場所（〜にある/行く文に参加）</option>
          <option value="adj_casual">感想・形容詞（진짜〜に参加）</option>
        </select>
      </div>
    </div>

    <div class="form-group">
      <label class="form-label">絵文字アイコン ＆ カード画像（任意）</label>
      <div class="image-upload-box">
        <div id="mv-img-preview" class="image-upload-preview">📺</div>
        <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
          <input id="mv-emoji" type="text" class="form-input" value="📺" maxlength="4" style="padding:6px 10px;">
          <input id="mv-file" type="file" accept="image/*" style="font-size:12px;">
        </div>
      </div>
    </div>
  `;

  const koInput = wrap.querySelector("#mv-ko");
  const jaInput = wrap.querySelector("#mv-ja");
  const pronInput = wrap.querySelector("#mv-pron");
  const catSelect = wrap.querySelector("#mv-category");
  const tagSelect = wrap.querySelector("#mv-tag");
  const emojiInput = wrap.querySelector("#mv-emoji");
  const fileInput = wrap.querySelector("#mv-file");
  const previewBox = wrap.querySelector("#mv-img-preview");

  wrap.querySelector("#mv-test-speak").onclick = () => {
    const val = koInput.value.trim();
    if (val) speakKorean(val, 0.9);
  };

  emojiInput.addEventListener("input", () => {
    if (!uploadedDataUrl) {
      previewBox.textContent = emojiInput.value || "📺";
    }
  });

  fileInput.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      uploadedDataUrl = await compressImageFileToDataUrl(file, 240);
      previewBox.innerHTML = `<img src="${uploadedDataUrl}" alt="preview">`;
    } catch (err) {
      appCtx.showToast(err.message || "画像の処理に失敗しました", "error");
    }
  });

  const footerBtn = document.createElement("button");
  footerBtn.className = "btn-3d btn-primary";
  footerBtn.textContent = "💾 マイ単語帳に保存する";
  footerBtn.onclick = () => {
    const ko = koInput.value.trim();
    const ja = jaInput.value.trim();
    if (!ko || !ja) {
      appCtx.showToast("韓国語と日本語の両方を入力してください", "warning");
      return;
    }

    const state = appCtx.getState();
    const newWord = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ko,
      ja,
      pron: pronInput.value.trim() || hangulToRoman(ko),
      unit: 1,
      category: catSelect.value,
      tags: [tagSelect.value],
      emoji: emojiInput.value.trim() || "📺",
      img: uploadedDataUrl || null,
      isImageQuizOk: true,
      isCustom: true
    };

    state.customVocab.unshift(newWord);
    playSfx("correct");
    appCtx.saveAndSync();
    appCtx.closeModal();
    renderReviewView();
    appCtx.showToast(`「${ko}」をマイ単語に追加しました！`, "success");
  };

  appCtx.openModal({
    title: "📺 YouTube・マイ単語を追加",
    bodyNode: wrap,
    footerNode: footerBtn
  });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}