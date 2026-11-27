/* ===================================================
   Step 18: js/views/pathView.js
   S字学習パス・ガイドブック・宝箱・レジェンド挑戦・カレンダー
   =================================================== */

import { SECTIONS, UNITS } from "../data/courseData.js";
import { openChestNode } from "../gamification.js";
import { generateLessonQuestions } from "../questionGenerator.js";
import { startLessonSession } from "../lessonEngine.js";
import { playSfx, speakKorean } from "../audio.js";
import { getTodayStr } from "../storage.js";

let appCtx = null;
let currentBannerUnitId = 1;
let scrollBound = false;

export function initPathView(ctx) {
  appCtx = ctx;

  // ガイドブックボタン
  const guideBtn = document.getElementById("btn-open-guidebook");
  if (guideBtn) {
    guideBtn.onclick = () => {
      const unit = UNITS.find((u) => u.id === currentBannerUnitId) || UNITS[0];
      openGuidebookModal(unit);
    };
  }

  // セクション切り替えボタン
  const secBtn = document.getElementById("btn-section-select");
  if (secBtn) {
    secBtn.onclick = () => openSectionSelectModal();
  }

  // ストリークピルクリックでカレンダーモーダル
  const streakBtn = document.getElementById("btn-streak-status");
  if (streakBtn) {
    streakBtn.onclick = () => openStreakCalendarModal();
  }

  // スクロールでユニットバナー自動切り替え
  if (!scrollBound) {
    scrollBound = true;
    const mainContent = document.getElementById("main-content");
    if (mainContent) {
      mainContent.addEventListener("scroll", () => {
        const pathView = document.getElementById("view-path");
        if (!pathView || pathView.classList.contains("hidden")) return;
        updateBannerOnScroll(mainContent);
      });
    }
  }
}

export function renderPathView() {
  if (!appCtx) return;
  const state = appCtx.getState();
  const container = document.getElementById("path-container");
  if (!container) return;

  const sectionId = state.progress.currentSection || 1;
  const section = SECTIONS.find((s) => s.id === sectionId) || SECTIONS[0];
  const sectionUnits = UNITS.filter((u) => section.unitIds.includes(u.id));

  // トップバーのセクション表示更新
  const navSecLabel = document.getElementById("nav-section-label");
  if (navSecLabel) navSecLabel.textContent = `Sec ${section.id}`;

  container.innerHTML = "";

  // 現在挑戦中（最初の未完了アンロックノード）を探す
  let firstActiveNodeId = null;
  for (const unit of sectionUnits) {
    for (const node of unit.nodes) {
      const isUnlocked = state.progress.unlockedNodeIds.includes(node.id);
      if (!isUnlocked) continue;
      if (node.type === "chest") {
        if (!state.progress.openedChests.includes(node.id)) {
          firstActiveNodeId = node.id;
          break;
        }
      } else {
        const np = state.progress.nodes[node.id] || { completedSteps: 0, totalSteps: node.totalSteps || 3 };
        if (np.completedSteps < np.totalSteps) {
          firstActiveNodeId = node.id;
          break;
        }
      }
    }
    if (firstActiveNodeId) break;
  }

  const sOffsets = [0, 44, 66, 44, 0, -44, -66, -44];
  let globalNodeIndex = 0;

  sectionUnits.forEach((unit, uIdx) => {
    const unitBlock = document.createElement("div");
    unitBlock.className = `unit-block ${unit.theme || "theme-green"}`;
    unitBlock.dataset.unitId = String(unit.id);
    unitBlock.style.width = "100%";
    unitBlock.style.display = "flex";
    unitBlock.style.flexDirection = "column";
    unitBlock.style.alignItems = "center";

    // 2つ目以降のユニットには区切り見出しを表示
    if (uIdx > 0) {
      const divider = document.createElement("div");
      divider.className = "unit-divider";
      const divBtn = document.createElement("button");
      divBtn.className = "unit-divider-btn";
      divBtn.textContent = `Unit ${unit.id}：${unit.title} 📖`;
      divBtn.onclick = () => openGuidebookModal(unit);
      divider.appendChild(divBtn);
      unitBlock.appendChild(divider);
    }

    unit.nodes.forEach((node, nIdx) => {
      const offsetX = sOffsets[globalNodeIndex % sOffsets.length];
      globalNodeIndex++;

      const isUnlocked = state.progress.unlockedNodeIds.includes(node.id);
      const prog = state.progress.nodes[node.id] || {
        completedSteps: 0,
        totalSteps: node.totalSteps || 3,
        isLegendary: false
      };
      const isChest = node.type === "chest";
      const isChestOpened = isChest && state.progress.openedChests.includes(node.id);
      const isCompleted = isChest ? isChestOpened : prog.completedSteps >= prog.totalSteps;
      const isActiveTarget = node.id === firstActiveNodeId;

      const wrap = document.createElement("div");
      wrap.className = "path-node-wrap";
      wrap.style.transform = `translateX(${offsetX}px)`;

      // ユニット2番目のノード横にマスコット装飾を添える
      if (nIdx === 1 && unit.mascot) {
        const mascot = document.createElement("div");
        mascot.className = `path-side-mascot ${offsetX >= 0 ? "left" : "right"}`;
        mascot.textContent = unit.mascot;
        wrap.appendChild(mascot);
      }

      // 現在地の「スタート！」吹き出し
      if (isActiveTarget) {
        const tooltip = document.createElement("div");
        tooltip.className = "node-start-tooltip";
        tooltip.textContent = isChest ? "あける！" : "スタート！";
        wrap.appendChild(tooltip);
      }

      const ringBox = document.createElement("div");
      ringBox.className = "node-ring-box";

      // 通常・復習ノードの円形プログレスSVG
      if (!isChest) {
        const r = 41;
        const circ = 2 * Math.PI * r;
        const ratio = isUnlocked ? Math.min(1, prog.completedSteps / prog.totalSteps) : 0;
        const offset = circ * (1 - ratio);

        const svgNs = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNs, "svg");
        svg.setAttribute("class", "node-progress-ring");
        svg.setAttribute("viewBox", "0 0 92 92");

        const track = document.createElementNS(svgNs, "circle");
        track.setAttribute("class", "ring-track");
        track.setAttribute("cx", "46");
        track.setAttribute("cy", "46");
        track.setAttribute("r", String(r));

        const fill = document.createElementNS(svgNs, "circle");
        fill.setAttribute("class", "ring-fill");
        fill.setAttribute("cx", "46");
        fill.setAttribute("cy", "46");
        fill.setAttribute("r", String(r));
        fill.setAttribute("stroke-dasharray", circ.toFixed(2));
        fill.setAttribute("stroke-dashoffset", offset.toFixed(2));
        if (prog.isLegendary) {
          fill.style.stroke = "#ffc800";
        }

        svg.append(track, fill);
        ringBox.appendChild(svg);
      }

      const btn = document.createElement("button");
      btn.className = "path-node";

      if (!isUnlocked) {
        btn.classList.add("node-locked");
        btn.textContent = isChest ? "🎁" : "🔒";
      } else if (isChest) {
        btn.classList.add("node-chest", isChestOpened ? "chest-opened" : "chest-ready");
        btn.textContent = isChestOpened ? "✓" : "🎁";
      } else if (prog.isLegendary) {
        btn.classList.add("node-legendary");
        btn.textContent = "👑";
      } else if (isCompleted) {
        btn.classList.add("node-completed");
        btn.textContent = "✓";
      } else {
        btn.textContent = node.type === "review" ? "⚒️" : "★";
      }

      btn.onclick = () => handleNodeClick(unit, node, isUnlocked, isCompleted, prog);
      ringBox.appendChild(btn);
      wrap.appendChild(ringBox);

      const caption = document.createElement("div");
      caption.className = "node-caption";
      if (isChest) {
        caption.textContent = isChestOpened ? "受取済み" : "宝箱";
      } else if (isUnlocked) {
        caption.textContent = prog.isLegendary
          ? `${node.title} (👑)`
          : `${node.title} (${prog.completedSteps}/${prog.totalSteps})`;
      } else {
        caption.textContent = node.title;
      }
      wrap.appendChild(caption);

      unitBlock.appendChild(wrap);
    });

    container.appendChild(unitBlock);
  });

  // 初期ユニットバナーを先頭ユニットに設定
  if (sectionUnits.length > 0) {
    applyUnitBanner(sectionUnits[0]);
  }
}

function updateBannerOnScroll(scrollContainer) {
  const blocks = document.querySelectorAll("#path-container .unit-block");
  const containerTop = scrollContainer.getBoundingClientRect().top;
  let activeUnitId = null;

  blocks.forEach((b) => {
    const rect = b.getBoundingClientRect();
    if (rect.top - containerTop <= 130) {
      activeUnitId = Number(b.dataset.unitId);
    }
  });

  if (activeUnitId && activeUnitId !== currentBannerUnitId) {
    const unit = UNITS.find((u) => u.id === activeUnitId);
    if (unit) applyUnitBanner(unit);
  }
}

function applyUnitBanner(unit) {
  currentBannerUnitId = unit.id;
  const banner = document.getElementById("sticky-unit-banner");
  const label = document.getElementById("banner-unit-label");
  const title = document.getElementById("banner-unit-title");
  if (!banner) return;

  banner.className = `unit-banner ${unit.theme || "theme-green"}`;
  if (label) label.textContent = `SECTION ${unit.sectionId}, UNIT ${unit.id}`;
  if (title) title.textContent = unit.title;
}

// ===================================================
// ノードクリック処理（開始モーダル・宝箱・ロック通知）
// ===================================================

function handleNodeClick(unit, node, isUnlocked, isCompleted, prog) {
  const state = appCtx.getState();

  if (!isUnlocked) {
    playSfx("wrong");
    appCtx.showToast("🔒 前のレッスンをクリアすると解放されます！", "info");
    return;
  }

  // 宝箱ノード
  if (node.type === "chest") {
    const res = openChestNode(state, node);
    if (res.alreadyOpened) {
      appCtx.showToast("この宝箱はすでに受け取り済みです", "info");
      return;
    }
    playSfx("chest");
    appCtx.saveAndSync();
    renderPathView();
    appCtx.openModal({
      title: "🎁 ごほうび宝箱オープン！",
      bodyHtml: `
        <div class="lesson-launch-box">
          <div style="font-size: 64px; margin-bottom: 10px;">💎</div>
          <div class="lesson-launch-title">+${res.rewardGems} ジェム獲得！</div>
          <p class="lesson-launch-desc">ショップで連続フリーズやアバターの着せ替えに使えます。</p>
        </div>
      `
    });
    return;
  }

  // 通常・復習ノード：開始モーダルを開く
  const stepLabel = prog.isLegendary
    ? "👑 レジェンド達成済み！"
    : isCompleted
    ? "コンプリート済み！レジェンドに挑戦しよう"
    : `ステップ ${prog.completedSteps} / ${prog.totalSteps}`;

  const bodyEl = document.createElement("div");
  bodyEl.className = "lesson-launch-box";
  bodyEl.innerHTML = `
    <div style="font-size: 46px; margin-bottom: 8px;">${unit.mascot || "🦉"}</div>
    <div class="lesson-launch-title">Unit ${unit.id}：${node.title}</div>
    <p class="lesson-launch-desc">${stepLabel}（全6問・約90秒）</p>
  `;

  const actions = document.createElement("div");
  actions.className = "lesson-launch-actions";

  const startBtn = document.createElement("button");
  startBtn.className = "btn-3d btn-primary";
  startBtn.textContent = isCompleted ? "▶ 復習レッスンを開始 (+15 XP)" : "▶ レッスン開始 (+15 XP)";
  startBtn.onclick = () => {
    appCtx.closeModal();
    launchLesson(unit, node, false);
  };
  actions.appendChild(startBtn);

  if (isCompleted) {
    const legBtn = document.createElement("button");
    legBtn.className = "btn-3d btn-gold";
    legBtn.textContent = prog.isLegendary
      ? "👑 レジェンド再挑戦 (+30 XP)"
      : "👑 レジェンド挑戦で金色にする (+30 XP)";
    legBtn.onclick = () => {
      appCtx.closeModal();
      launchLesson(unit, node, true);
    };
    actions.appendChild(legBtn);
  }

  bodyEl.appendChild(actions);

  appCtx.openModal({
    title: `Unit ${unit.id} レッスン`,
    bodyNode: bodyEl
  });
}

function launchLesson(unit, node, isLegendary) {
  const state = appCtx.getState();
  const questions = generateLessonQuestions(state, {
    mode: "node",
    unitId: unit.id,
    node,
    isLegendary
  });

  startLessonSession({
    state,
    questions,
    mode: "node",
    unitId: unit.id,
    node,
    isLegendary,
    saveAndSync: appCtx.saveAndSync,
    onExit: () => appCtx.refreshAll(),
    showToast: appCtx.showToast
  });
}

// ===================================================
// ガイドブックモーダル
// ===================================================

export function openGuidebookModal(unit) {
  if (!unit || !unit.guidebook) return;
  const wrap = document.createElement("div");

  const note = document.createElement("div");
  note.className = "guidebook-note";
  note.textContent = unit.guidebook.note;
  wrap.appendChild(note);

  const list = document.createElement("div");
  list.className = "guidebook-phrase-list";

  (unit.guidebook.phrases || []).forEach((p) => {
    const row = document.createElement("div");
    row.className = "guidebook-phrase";

    const left = document.createElement("div");
    left.innerHTML = `
      <div class="guidebook-ko">${p.ko}</div>
      <div class="guidebook-pron">${p.pron}</div>
      <div class="guidebook-ja">${p.ja}</div>
    `;

    const spkBtn = document.createElement("button");
    spkBtn.className = "speak-btn-circle";
    spkBtn.textContent = "🔊";
    spkBtn.onclick = () => speakKorean(p.ko, 0.9);

    row.append(left, spkBtn);
    list.appendChild(row);
  });

  wrap.appendChild(list);

  appCtx.openModal({
    title: `📖 Unit ${unit.id} ガイドブック`,
    bodyNode: wrap
  });
}

// ===================================================
// セクション切り替えモーダル
// ===================================================

function openSectionSelectModal() {
  const state = appCtx.getState();
  const wrap = document.createElement("div");
  wrap.className = "section-list";

  SECTIONS.forEach((sec) => {
    const isCurrent = state.progress.currentSection === sec.id;
    const card = document.createElement("button");
    card.className = `section-card ${isCurrent ? "active" : ""}`;
    card.innerHTML = `
      <div class="section-card-header">
        <span>${sec.title}</span>
        <span>${isCurrent ? "選択中 ✓" : "移動 →"}</span>
      </div>
      <div class="section-card-desc">${sec.desc}</div>
    `;

    card.onclick = () => {
      state.progress.currentSection = sec.id;
      // 選んだセクションの最初のノードが未解放なら、先取り学習できるようにアンロック
      const firstUnit = UNITS.find((u) => u.id === sec.unitIds[0]);
      const firstNode = firstUnit?.nodes?.[0];
      if (firstNode && !state.progress.unlockedNodeIds.includes(firstNode.id)) {
        state.progress.unlockedNodeIds.push(firstNode.id);
        state.progress.nodes[firstNode.id] = {
          completedSteps: 0,
          totalSteps: firstNode.totalSteps || 3,
          isLegendary: false
        };
      }
      appCtx.saveAndSync();
      appCtx.closeModal();
      renderPathView();
    };

    wrap.appendChild(card);
  });

  appCtx.openModal({
    title: "🇰🇷 セクションを選択",
    bodyNode: wrap
  });
}

// ===================================================
// ストリーク詳細＆今月カレンダーモーダル
// ===================================================

export function openStreakCalendarModal() {
  const state = appCtx.getState();
  const todayStr = getTodayStr();
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = firstDay.getDay(); // 0:日

  const wrap = document.createElement("div");

  let repairNotice = "";
  if (state.streak.repairAvailable) {
    repairNotice = `
      <div style="margin-top:10px;padding:10px;border-radius:12px;background:#fff0d6;color:#cc7800;font-size:13px;font-weight:800;">
        🛠️ 記録復活チャレンジ中：今日あと ${state.streak.repairTargetCount - state.streak.repairProgress}回 クリアで ${state.streak.prevCountBeforeBreak}日 記録が復活！
      </div>
    `;
  }

  wrap.innerHTML = `
    <div class="streak-modal-hero">
      <div class="streak-big-num">🔥 ${state.streak.count}日</div>
      <div style="font-size:13px; color:#777; font-weight:700; margin-top:4px;">
        最高記録: ${state.streak.bestCount}日 ／ ❄️ 連続フリーズ残: ${state.streak.freezes}/${state.streak.maxFreezes}個
      </div>
      ${repairNotice}
    </div>
    <div style="font-size:14px;font-weight:800;margin-bottom:4px;">${year}年 ${month + 1}月</div>
  `;

  const grid = document.createElement("div");
  grid.className = "streak-calendar-grid";
  ["日", "月", "火", "水", "木", "金", "土"].forEach((w) => {
    const h = document.createElement("div");
    h.className = "cal-day-header";
    h.textContent = w;
    grid.appendChild(h);
  });

  for (let i = 0; i < startWeekday; i++) {
    grid.appendChild(document.createElement("div"));
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const st = state.streak.history[dStr];
    const cell = document.createElement("div");
    cell.className = "cal-day-cell";
    if (st === "completed") cell.classList.add("completed");
    if (st === "freeze_used") cell.classList.add("freeze");
    if (dStr === todayStr) cell.classList.add("today");
    cell.textContent = st === "freeze_used" ? "❄️" : String(day);
    grid.appendChild(cell);
  }

  wrap.appendChild(grid);

  appCtx.openModal({
    title: "🔥 連続学習カレンダー",
    bodyNode: wrap
  });
}