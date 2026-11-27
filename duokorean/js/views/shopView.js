/* ===================================================
   Step 22: js/views/shopView.js
   ショップ・SVGアバター着せ替え・クエスト・実績・バッジ・データ管理
   =================================================== */

import {
  SHOP_ITEMS,
  buyShopItem,
  getAchievementStatus,
  AVATAR_ITEMS,
  equipOrBuyAvatarItem,
  renderAvatarSvg
} from "../gamification.js";
import {
  exportStateToJsonFile,
  parseBackupJson,
  mergeExtraPackIntoState,
  clearAllSavedData,
  getMonthKey
} from "../storage.js";
import { playSfx } from "../audio.js";

let appCtx = null;

export function initShopView(ctx) {
  appCtx = ctx;

  // アバター着せ替えモーダル
  const customBtn = document.getElementById("btn-open-avatar-customizer");
  if (customBtn) {
    customBtn.onclick = () => openAvatarCustomizerModal();
  }

  // バックアップ保存
  const expBtn = document.getElementById("btn-export-data");
  if (expBtn) {
    expBtn.onclick = () => {
      exportStateToJsonFile(appCtx.getState());
      appCtx.showToast("📤 バックアップファイルを保存しました！", "success");
    };
  }

  // バックアップ復元
  const impBtn = document.getElementById("btn-import-data");
  const fileInput = document.getElementById("file-import-data");
  if (impBtn && fileInput) {
    impBtn.onclick = () => fileInput.click();
    fileInput.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const restored = parseBackupJson(ev.target.result);
          await appCtx.replaceState(restored);
          playSfx("complete");
          appCtx.showToast("📥 バックアップからデータを復元しました！", "success");
        } catch (err) {
          appCtx.showToast(err.message || "復元に失敗しました", "error");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    };
  }

  // 追加問題パック取込モーダル
  const packBtn = document.getElementById("btn-import-pack");
  if (packBtn) {
    packBtn.onclick = () => openImportPackModal();
  }

  // データ初期化確認
  const resetBtn = document.getElementById("btn-reset-data");
  if (resetBtn) {
    resetBtn.onclick = () => openResetConfirmModal();
  }
}

export function renderShopView() {
  if (!appCtx) return;
  const state = appCtx.getState();

  // 1. プロフィール＆アバター描画
  const avatarBox = document.getElementById("avatar-display-box");
  if (avatarBox) {
    avatarBox.innerHTML = renderAvatarSvg(state.user.avatar, 78);
  }

  const statsSum = document.getElementById("profile-stats-summary");
  if (statsSum) {
    const wordsCount = Object.keys(state.srsVocab || {}).length;
    const packCount =
      (state.customPacks?.vocab?.length || 0) + (state.customPacks?.sentences?.length || 0);
    statsSum.textContent = `総XP: ${state.user.totalXp} ／ 触れた単語: ${wordsCount}語${
      packCount > 0 ? ` ／ 追加パック: +${packCount}` : ""
    }`;
  }

  // 2. デイリークエスト＆今月のバッジ進捗
  const monthKey = getMonthKey();
  const mb = state.monthlyBadges?.[monthKey] || { questCount: 0, target: 20, unlocked: false };
  const mbPill = document.getElementById("monthly-badge-progress");
  if (mbPill) {
    mbPill.textContent = mb.unlocked
      ? "今月バッジ獲得済 🏅"
      : `今月クエスト: ${mb.questCount}/${mb.target}`;
  }

  const questsBox = document.getElementById("daily-quests-container");
  if (questsBox) {
    questsBox.innerHTML = "";
    (state.dailyQuests?.items || []).forEach((q) => {
      const pct = Math.min(100, Math.round((q.current / q.target) * 100));
      const card = document.createElement("div");
      card.className = "quest-card";
      card.innerHTML = `
        <div class="quest-info">
          <div class="quest-title">${q.title}</div>
          <div class="quest-bar-row">
            <div class="progress-bar-bg">
              <div class="progress-bar-fill" style="width:${pct}%"></div>
            </div>
            <span class="quest-progress-text">${q.current}/${q.target}</span>
          </div>
        </div>
        <div style="font-size:12px;font-weight:800;color:${q.claimed ? "#58a700" : "#1899d6"};flex-shrink:0;">
          ${q.claimed ? "✅ 受取済" : `💎 +${q.reward}`}
        </div>
      `;
      questsBox.appendChild(card);
    });
  }

  // 3. ショップアイテム描画
  const shopBox = document.getElementById("shop-items-container");
  if (shopBox) {
    shopBox.innerHTML = "";
    SHOP_ITEMS.forEach((item) => {
      const card = document.createElement("div");
      card.className = "shop-item-card";

      let statusNote = "";
      if (item.id === "freeze") {
        statusNote = `（所持: ${state.streak.freezes}/${state.streak.maxFreezes}）`;
      } else if (item.id === "heart_refill") {
        statusNote = `（現在: ${state.user.hearts}/${state.user.maxHearts}）`;
      }

      const info = document.createElement("div");
      info.className = "shop-item-info";
      info.innerHTML = `
        <div class="shop-item-name">${item.name} <span style="font-size:12px;color:#1cb0f6;">${statusNote}</span></div>
        <div class="shop-item-desc">${item.desc}</div>
      `;

      const buyBtn = document.createElement("button");
      buyBtn.className = "btn-3d btn-blue btn-sm";
      buyBtn.style.marginBottom = "0";
      buyBtn.textContent = `💎 ${item.price}`;
      buyBtn.onclick = () => {
        const res = buyShopItem(state, item.id);
        if (res.ok) {
          playSfx("chest");
          appCtx.saveAndSync();
          renderShopView();
          appCtx.showToast(res.message, "success");
        } else {
          playSfx("wrong");
          appCtx.showToast(res.message, "warning");
        }
      };

      const icon = document.createElement("div");
      icon.className = "shop-item-icon";
      icon.textContent = item.icon;

      card.append(icon, info, buyBtn);
      shopBox.appendChild(card);
    });
  }

  // 4. 段階式実績描画
  const achBox = document.getElementById("achievements-container");
  if (achBox) {
    achBox.innerHTML = "";
    getAchievementStatus(state).forEach((ach) => {
      const pct = Math.min(100, Math.round((ach.current / ach.nextTarget) * 100));
      const card = document.createElement("div");
      card.className = "achievement-card";
      card.innerHTML = `
        <div class="achievement-rank">
          <span>RANK</span>
          <span style="font-size:15px;">${ach.rank}/${ach.maxRank}</span>
        </div>
        <div class="quest-info">
          <div class="quest-title">${ach.title} <span style="font-size:11px;color:#777;">(${ach.desc})</span></div>
          <div class="quest-bar-row">
            <div class="progress-bar-bg">
              <div class="progress-bar-fill" style="width:${pct}%;background-color:var(--duo-yellow);"></div>
            </div>
            <span class="quest-progress-text">${ach.current}/${ach.nextTarget}</span>
          </div>
        </div>
      `;
      achBox.appendChild(card);
    });
  }

  // 5. 月間バッジ棚描画（今月＋これから先7ヶ月分の枠を表示）
  const badgesBox = document.getElementById("badges-grid");
  if (badgesBox) {
    badgesBox.innerHTML = "";
    const now = new Date();
    const displayMonths = new Set(Object.keys(state.monthlyBadges || {}));
    for (let i = 0; i < 8; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      displayMonths.add(getMonthKey(d));
    }

    const sortedKeys = Array.from(displayMonths).sort();
    sortedKeys.slice(0, 8).forEach((mKey) => {
      const data = state.monthlyBadges?.[mKey] || { questCount: 0, target: 20, unlocked: false };
      const [y, m] = mKey.split("-");
      const el = document.createElement("div");
      el.className = `monthly-badge-item ${data.unlocked ? "unlocked" : ""}`;
      el.innerHTML = `
        <div class="monthly-badge-icon">${data.unlocked ? "🏅" : "🔒"}</div>
        <div class="monthly-badge-label">${y.slice(2)}年${Number(m)}月</div>
        <div style="font-size:10px;color:#777;">${data.questCount}/${data.target}</div>
      `;
      badgesBox.appendChild(el);
    });
  }
}

// ===================================================
// SVGアバター着せ替えモーダル
// ===================================================

function openAvatarCustomizerModal() {
  const state = appCtx.getState();
  const wrap = document.createElement("div");

  const previewWrap = document.createElement("div");
  previewWrap.style.cssText =
    "display:flex;justify-content:center;padding:12px;background:#f4fbff;border-radius:16px;border:2px solid #84d8ff;";

  const grid = document.createElement("div");
  grid.className = "avatar-customizer-grid";

  const redraw = () => {
    previewWrap.innerHTML = renderAvatarSvg(state.user.avatar, 108);
    grid.innerHTML = "";

    AVATAR_ITEMS.forEach((item) => {
      const unlocked = state.unlockedAvatarItems.includes(item.id);
      const equipped = state.user.avatar[item.slot] === item.value;

      const btn = document.createElement("button");
      btn.className = `avatar-item-card ${equipped ? "equipped" : ""}`;
      btn.innerHTML = `
        <span style="font-size:26px;">${item.icon}</span>
        <span>${item.name}</span>
        <span style="color:${equipped ? "#58a700" : unlocked ? "#1899d6" : "#e5a400"};">
          ${equipped ? "装備中 ✓" : unlocked ? "着替える" : `💎 ${item.price}`}
        </span>
      `;
      btn.onclick = () => {
        const res = equipOrBuyAvatarItem(state, item.id);
        if (res.ok) {
          playSfx("match");
          appCtx.saveAndSync();
          redraw();
          renderShopView();
        } else {
          playSfx("wrong");
          appCtx.showToast(res.message, "warning");
        }
      };
      grid.appendChild(btn);
    });
  };

  wrap.append(previewWrap, grid);
  redraw();

  appCtx.openModal({
    title: "🦉 アバターの着せ替え",
    bodyNode: wrap
  });
}

// ===================================================
// 追加問題パック取込モーダル
// ===================================================

function openImportPackModal() {
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <p style="font-size:13px;color:#555;margin-bottom:10px;">
      AIなどで生成した追加の単語・フレーズパック（JSON）を貼り付けるだけで、アプリ本体を書き換えずに問題を無限に増やせます！
    </p>
    <div class="form-group">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <label class="form-label" style="margin:0;">パックJSONテキスト</label>
        <button id="btn-insert-pack-sample" type="button" class="btn-3d btn-sm" style="margin:0;padding:4px 8px;font-size:11px;">サンプル入力</button>
      </div>
      <textarea id="pack-json-textarea" class="form-textarea" rows="7" placeholder='{ "vocab": [ ... ], "sentences": [ ... ] }'></textarea>
    </div>
  `;

  const textarea = wrap.querySelector("#pack-json-textarea");
  wrap.querySelector("#btn-insert-pack-sample").onclick = () => {
    textarea.value = JSON.stringify(
      {
        vocab: [
          {
            ko: "아이스크림",
            ja: "アイスクリーム",
            pron: "aiseukeurim (アイスクリーム)",
            unit: 2,
            category: "food_drink",
            tags: ["food"],
            emoji: "🍦",
            isImageQuizOk: true
          }
        ],
        sentences: [
          {
            unit: 3,
            ko: ["오늘", "너무", "재밌었어"],
            ja: ["今日", "すごく", "楽しかった"],
            pron: "oneul neomu jaemisseosseo",
            distractorsKo: ["어제", "배고파"],
            distractorsJa: ["昨日", "眠い"]
          }
        ]
      },
      null,
      2
    );
  };

  const applyBtn = document.createElement("button");
  applyBtn.className = "btn-3d btn-primary";
  applyBtn.textContent = "📦 パックを取り込む";
  applyBtn.onclick = () => {
    const raw = textarea.value.trim();
    if (!raw) {
      appCtx.showToast("JSONデータを貼り付けてください", "warning");
      return;
    }
    try {
      const state = appCtx.getState();
      const { addedVocab, addedSentences } = mergeExtraPackIntoState(state, raw);
      playSfx("chest");
      appCtx.saveAndSync();
      appCtx.closeModal();
      renderShopView();
      appCtx.showToast(
        `📦 追加完了！単語 +${addedVocab}語 / フレーズ +${addedSentences}件`,
        "success"
      );
    } catch (err) {
      appCtx.showToast("JSON形式エラー: " + err.message, "error");
    }
  };

  appCtx.openModal({
    title: "📦 追加問題パック取込",
    bodyNode: wrap,
    footerNode: applyBtn
  });
}

// ===================================================
// データ初期化確認モーダル
// ===================================================

function openResetConfirmModal() {
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <p style="font-size:14px;color:#ea2b2b;font-weight:700;line-height:1.6;">
      本当にすべてのセーブデータ（連続記録・XP・覚えた単語・マイ単語）をリセットしますか？<br>
      ※この操作は取り消せません。事前に「バックアップ保存」をおすすめします。
    </p>
  `;

  const confirmBtn = document.createElement("button");
  confirmBtn.className = "btn-3d btn-red";
  confirmBtn.textContent = "🗑️ すべて初期化する";
  confirmBtn.onclick = async () => {
    const fresh = await clearAllSavedData();
    await appCtx.replaceState(fresh);
    appCtx.closeModal();
    appCtx.showToast("データを初期化しました", "info");
  };

  appCtx.openModal({
    title: "⚠️ データ初期化の確認",
    bodyNode: wrap,
    footerNode: confirmBtn
  });
}