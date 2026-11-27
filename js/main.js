/* ===================================================
   Step 23: js/main.js
   アプリ全体統合・起動処理・画面ルーティング・ステータス更新
   =================================================== */

import { loadState, saveState } from "./storage.js";
import { processDailyCheck, isStudiedToday } from "./gamification.js";
import { stopSpeaking, playSfx } from "./audio.js";
import { initPathView, renderPathView } from "./views/pathView.js";
import { initHangulView, renderHangulView } from "./views/hangulView.js";
import { initTypingView, renderTypingView, stopTypingView } from "./views/typingView.js";
import { initReviewView, renderReviewView } from "./views/reviewView.js";
import { initShopView, renderShopView } from "./views/shopView.js";

let appState = null;
let currentTab = "path";
let saveQueue = Promise.resolve();

// ===================================================
// 共有コンテキスト（全Viewへ渡すAPI）
// ===================================================

const appCtx = {
  getState: () => appState,

  saveAndSync: () => {
    if (!appState) return;
    // IndexedDBへの連続書き込みを直列化して競合を防止
    const snapshot = appState;
    saveQueue = saveQueue.then(() => saveState(snapshot)).catch((err) => {
      console.warn("Save error:", err);
    });
    updateTopBar();
  },

  replaceState: async (newState) => {
    appState = newState;
    await saveState(appState);
    refreshAll();
  },

  switchTab: (tabName) => switchTab(tabName),

  refreshAll: () => refreshAll(),

  openModal: (opts) => openModal(opts),

  closeModal: () => closeModal(),

  showToast: (message, type = "info") => showToast(message, type)
};

// ===================================================
// アプリ起動フロー
// ===================================================

async function bootApp() {
  appState = await loadState();

  // 日次チェック（ストリーク判定・フリーズ消費・月曜補充・クエスト生成）
  const dailyEvents = processDailyCheck(appState);
  await saveState(appState);

  // 各タブView初期化
  initPathView(appCtx);
  initHangulView(appCtx);
  initTypingView(appCtx);
  initReviewView(appCtx);
  initShopView(appCtx);

  bindGlobalNavigation();
  bindModalControls();

  updateTopBar();
  switchTab("path");

  // 起動時イベント通知（フリーズ発動・月曜補充など）
  handleDailyEvents(dailyEvents);

  // PWA Service Worker登録（Step 25導入後に有効化）
  if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // sw.js未配置時や開発環境では静かにスキップ
    });
  }
}

function handleDailyEvents(events) {
  if (!events || events.length === 0) return;

  for (const ev of events) {
    if (ev.type === "monday_refill") {
      showToast(`🎁 月曜ボーナス！連続フリーズが1個補充されました (残: ❄️${ev.freezes})`, "info");
    } else if (ev.type === "freeze_used") {
      openModal({
        title: "❄️ 連続フリーズが発動しました！",
        bodyHtml: `
          <div style="text-align:center;">
            <div style="font-size:64px;margin-bottom:10px;">❄️</div>
            <h3 style="font-size:19px;margin-bottom:8px;">連続記録が守られました！</h3>
            <p style="font-size:14px;color:#555;line-height:1.6;">
              お休みした ${ev.daysProtected}日分 を連続フリーズがカバーしました。<br>
              残りフリーズ：<strong>${ev.remainingFreezes}個</strong><br>
              今日も1レッスン（約90秒）進めて記録を伸ばそう！
            </p>
          </div>
        `
      });
    } else if (ev.type === "streak_broken") {
      openModal({
        title: "🔥 連続記録のリカバリーチャンス！",
        bodyHtml: `
          <div style="text-align:center;">
            <div style="font-size:60px;margin-bottom:10px;">🛠️</div>
            <h3 style="font-size:18px;margin-bottom:8px;">前回の ${ev.prevCount}日 記録を取り戻そう！</h3>
            <p style="font-size:14px;color:#555;line-height:1.6;">
              少し間が空いてしまいましたが大丈夫！<br>
              <strong>今日3回レッスン（またはタイピング）をクリア</strong>すると、前の連続記録が復活します！
            </p>
          </div>
        `
      });
    }
  }
}

// ===================================================
// タブ切り替え & トップステータスバー更新
// ===================================================

function bindGlobalNavigation() {
  // 下部ナビ5タブ
  document.querySelectorAll("#bottom-nav .nav-item").forEach((btn) => {
    btn.onclick = () => {
      const target = btn.dataset.target;
      if (target) {
        playSfx("tap");
        switchTab(target);
      }
    };
  });

  // 💎ジェムクリック -> ショップタブへ
  const gemsBtn = document.getElementById("btn-gems-status");
  if (gemsBtn) {
    gemsBtn.onclick = () => {
      playSfx("tap");
      switchTab("shop");
    };
  }

  // ❤️ハートクリック -> 回復ガイドモーダル
  const heartsBtn = document.getElementById("btn-hearts-status");
  if (heartsBtn) {
    heartsBtn.onclick = () => openHeartsStatusModal();
  }
}

function switchTab(tabName) {
  if (currentTab === "typing" && tabName !== "typing") {
    stopTypingView();
  }
  stopSpeaking();
  currentTab = tabName;

  // タブビュー表示切り替え
  document.querySelectorAll("#main-content .tab-view").forEach((sec) => {
    sec.classList.toggle("hidden", sec.dataset.tab !== tabName);
    sec.classList.toggle("active", sec.dataset.tab === tabName);
  });

  // 下部ナビアクティブ切り替え
  document.querySelectorAll("#bottom-nav .nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.target === tabName);
  });

  // スクロール位置を先頭へ
  const mc = document.getElementById("main-content");
  if (mc) mc.scrollTop = 0;

  renderActiveTab();
}

function renderActiveTab() {
  if (!appState) return;
  switch (currentTab) {
    case "path":
      renderPathView();
      break;
    case "hangul":
      renderHangulView();
      break;
    case "typing":
      renderTypingView();
      break;
    case "review":
      renderReviewView();
      break;
    case "shop":
      renderShopView();
      break;
    default:
      renderPathView();
      break;
  }
}

function refreshAll() {
  updateTopBar();
  renderActiveTab();
}

function updateTopBar() {
  if (!appState) return;

  const streakPill = document.getElementById("btn-streak-status");
  const streakCountEl = document.getElementById("nav-streak-count");
  const gemsCountEl = document.getElementById("nav-gems-count");
  const heartsCountEl = document.getElementById("nav-hearts-count");

  if (streakCountEl) streakCountEl.textContent = String(appState.streak.count || 0);
  if (streakPill) {
    streakPill.classList.toggle("active-today", isStudiedToday(appState));
  }
  if (gemsCountEl) gemsCountEl.textContent = String(appState.user.gems || 0);
  if (heartsCountEl) heartsCountEl.textContent = String(appState.user.hearts ?? 5);
}

function openHeartsStatusModal() {
  const hearts = appState.user.hearts;
  const max = appState.user.maxHearts;

  const body = document.createElement("div");
  body.className = "lesson-launch-box";
  body.innerHTML = `
    <div style="font-size:52px;margin-bottom:8px;">❤️ ${hearts} / ${max}</div>
    <p class="lesson-launch-desc">
      ${hearts >= max ? "ハートは満タンです！どんどんレッスンを進めよう！" : "ハートが減っています。「間違い直し」をクリアするとハートが1つ回復します（文字タブやタイピング道場はハート消費ゼロで遊べます）。"}
    </p>
  `;

  if (hearts < max) {
    const actions = document.createElement("div");
    actions.className = "lesson-launch-actions";

    const goReview = document.createElement("button");
    goReview.className = "btn-3d btn-red";
    goReview.textContent = "💪 復習ハブでハート回復する";
    goReview.onclick = () => {
      closeModal();
      switchTab("review");
    };

    const goShop = document.createElement("button");
    goShop.className = "btn-3d btn-blue";
    goShop.textContent = "🛒 ショップで回復する (💎 30)";
    goShop.onclick = () => {
      closeModal();
      switchTab("shop");
    };

    actions.append(goReview, goShop);
    body.appendChild(actions);
  }

  openModal({
    title: "❤️ ハートの状態",
    bodyNode: body
  });
}

// ===================================================
// 汎用モーダル ＆ トースト制御
// ===================================================

function bindModalControls() {
  const overlay = document.getElementById("modal-overlay");
  const closeBtn = document.getElementById("modal-close-btn");

  if (closeBtn) closeBtn.onclick = () => closeModal();
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

function openModal({ title = "", bodyHtml = "", bodyNode = null, footerNode = null }) {
  const overlay = document.getElementById("modal-overlay");
  const titleEl = document.getElementById("modal-title");
  const bodyEl = document.getElementById("modal-body");
  const footerEl = document.getElementById("modal-footer");
  if (!overlay || !titleEl || !bodyEl || !footerEl) return;

  titleEl.textContent = title;
  bodyEl.innerHTML = "";
  if (bodyNode) {
    bodyEl.appendChild(bodyNode);
  } else {
    bodyEl.innerHTML = bodyHtml;
  }

  footerEl.innerHTML = "";
  if (footerNode) {
    footerEl.appendChild(footerNode);
    footerEl.classList.remove("hidden");
  } else {
    footerEl.classList.add("hidden");
  }

  overlay.classList.remove("hidden");
}

function closeModal() {
  const overlay = document.getElementById("modal-overlay");
  if (overlay) overlay.classList.add("hidden");
}

function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.25s ease";
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 260);
  }, 2800);
}

// ===================================================
// エントリーポイント起動
// ===================================================
document.addEventListener("DOMContentLoaded", () => {
  bootApp().catch((err) => {
    console.error("Failed to boot DuoKorean:", err);
    showToast("起動エラーが発生しました: " + err.message, "error");
  });
});