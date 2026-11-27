/* ===================================================
   Step 15: js/gamification.js
   ストリーク・フリーズ・クエスト・バッジ・実績・SRS・アバターSVG
   =================================================== */

import {
  getTodayStr,
  getMonthKey,
  addDaysToDateStr,
  diffDaysBetween,
  getThisMondayStr
} from "./storage.js";

// 忘却曲線（SRS）復習間隔（日数）
const SRS_INTERVALS = [1, 3, 7, 14, 30, 60];

// ===================================================
// 1. アプリ起動時の日次チェック（ストリーク・月曜補充・クエスト生成）
// ===================================================

export function processDailyCheck(state) {
  const events = [];
  const today = getTodayStr();
  const monthKey = getMonthKey();

  // 月間バッジ枠がなければ作成
  if (!state.monthlyBadges[monthKey]) {
    state.monthlyBadges[monthKey] = { questCount: 0, target: 20, unlocked: false };
  }

  // 1) 毎週月曜日のフリーズ自動補充（ゆる継続ボーナス）
  const thisMonday = getThisMondayStr();
  if (state.streak.lastMondayRefill !== thisMonday) {
    state.streak.lastMondayRefill = thisMonday;
    if (state.streak.freezes < state.streak.maxFreezes) {
      state.streak.freezes += 1;
      events.push({ type: "monday_refill", freezes: state.streak.freezes });
    }
  }

  // 2) ストリークの日数経過チェック（昨日〜過去の未記録日を1日ずつ検証して二重消費防止）
  const lastDate = state.streak.lastStudiedDate;
  if (lastDate && state.streak.count > 0) {
    const diff = diffDaysBetween(lastDate, today);
    if (diff > 1) {
      let freezesUsedToday = 0;
      let broken = false;

      // lastDateの翌日から、昨日の日付まで1日ずつ確認
      for (let d = 1; d < diff; d++) {
        const checkDate = addDaysToDateStr(lastDate, d);
        const status = state.streak.history[checkDate];
        if (status === "completed" || status === "freeze_used") {
          continue; // すでに処理済み
        }
        if (state.streak.freezes > 0) {
          state.streak.freezes -= 1;
          state.streak.history[checkDate] = "freeze_used";
          freezesUsedToday++;
        } else {
          broken = true;
          break;
        }
      }

      if (freezesUsedToday > 0 && !broken) {
        events.push({
          type: "freeze_used",
          daysProtected: freezesUsedToday,
          remainingFreezes: state.streak.freezes
        });
      }

      if (broken) {
        const oldCount = state.streak.count;
        state.streak.prevCountBeforeBreak = oldCount;
        state.streak.repairAvailable = true;
        state.streak.repairProgress = 0;
        state.streak.count = 0;
        events.push({ type: "streak_broken", prevCount: oldCount });
      }
    }
  }

  // 3) 昨日の修復チャレンジが未完了ならリセット
  if (state.streak.repairAvailable && lastDate) {
    const diffFromLast = diffDaysBetween(lastDate, today);
    if (diffFromLast > 3) {
      state.streak.repairAvailable = false;
    }
  }

  // 4) デイリークエストの日替わりリセット
  ensureDailyQuests(state);

  return events;
}

export function ensureDailyQuests(state) {
  const today = getTodayStr();
  if (state.dailyQuests.date !== today || state.dailyQuests.items.length === 0) {
    // 日替わりでターゲット値を少し変化させる
    const dayNum = new Date().getDate();
    const xpTarget = dayNum % 2 === 0 ? 20 : 30;
    const lessonTarget = dayNum % 3 === 0 ? 2 : 1;

    state.dailyQuests = {
      date: today,
      todayXp: 0,
      todayLessons: 0,
      perfectLessons: 0,
      items: [
        {
          id: "q_xp",
          title: `今日 ${xpTarget} XP を稼ぐ`,
          type: "xp",
          target: xpTarget,
          current: 0,
          claimed: false,
          reward: 10
        },
        {
          id: "q_lesson",
          title: `レッスンかタイピングを ${lessonTarget}回 完了`,
          type: "lesson",
          target: lessonTarget,
          current: 0,
          claimed: false,
          reward: 10
        },
        {
          id: "q_perfect",
          title: "ノーミス（または好成績）で1回クリア",
          type: "perfect",
          target: 1,
          current: 0,
          claimed: false,
          reward: 15
        }
      ]
    };
  }
}

export function isStudiedToday(state) {
  return state.streak.history[getTodayStr()] === "completed";
}

// ===================================================
// 2. 学習完了時の報酬・ストリーク・クエスト更新
// ===================================================

/**
 * レッスンまたはタイピング道場完了時に呼ぶ
 */
export function recordStudyCompletion(state, { xpEarned = 10, isPerfect = false }) {
  const today = getTodayStr();
  const monthKey = getMonthKey();
  ensureDailyQuests(state);

  state.user.totalXp += xpEarned;

  // ストリーク更新
  let streakExtendedToday = false;
  let streakRepaired = false;

  if (state.streak.history[today] !== "completed") {
    state.streak.history[today] = "completed";
    state.streak.lastStudiedDate = today;
    state.streak.count += 1;
    streakExtendedToday = true;

    if (state.streak.count > state.streak.bestCount) {
      state.streak.bestCount = state.streak.count;
    }
    state.achievements.streak_days = Math.max(
      state.achievements.streak_days || 0,
      state.streak.count
    );
  }

  // ストリーク修復チャレンジ進行
  if (state.streak.repairAvailable) {
    state.streak.repairProgress += 1;
    if (state.streak.repairProgress >= state.streak.repairTargetCount) {
      state.streak.count = Math.max(state.streak.count, state.streak.prevCountBeforeBreak + 1);
      if (state.streak.count > state.streak.bestCount) {
        state.streak.bestCount = state.streak.count;
      }
      state.streak.repairAvailable = false;
      state.streak.repairProgress = 0;
      streakRepaired = true;
    }
  }

  // デイリークエスト進行
  state.dailyQuests.todayXp += xpEarned;
  state.dailyQuests.todayLessons += 1;
  if (isPerfect) state.dailyQuests.perfectLessons += 1;

  const newlyCompletedQuests = [];
  if (!state.monthlyBadges[monthKey]) {
    state.monthlyBadges[monthKey] = { questCount: 0, target: 20, unlocked: false };
  }

  state.dailyQuests.items.forEach((q) => {
    if (q.type === "xp") q.current = Math.min(q.target, state.dailyQuests.todayXp);
    if (q.type === "lesson") q.current = Math.min(q.target, state.dailyQuests.todayLessons);
    if (q.type === "perfect") q.current = Math.min(q.target, state.dailyQuests.perfectLessons);

    if (q.current >= q.target && !q.claimed) {
      q.claimed = true;
      state.user.gems += q.reward;
      state.monthlyBadges[monthKey].questCount += 1;
      newlyCompletedQuests.push(q);
    }
  });

  // 月間バッジ解放チェック
  let unlockedMonthlyBadge = false;
  const mb = state.monthlyBadges[monthKey];
  if (mb.questCount >= mb.target && !mb.unlocked) {
    mb.unlocked = true;
    state.user.gems += 50; // 月間バッジ達成ボーナス
    unlockedMonthlyBadge = true;
  }

  // 実績カウント更新
  state.achievements.lessons_completed = (state.achievements.lessons_completed || 0) + 1;
  state.achievements.words_learned = Object.keys(state.srsVocab || {}).length;

  return {
    xpEarned,
    streakExtendedToday,
    streakRepaired,
    newStreakCount: state.streak.count,
    newlyCompletedQuests,
    unlockedMonthlyBadge
  };
}

// ===================================================
// 3. パス進行（ノード完了・次ノード解放・宝箱）
// ===================================================

export function completePathNode(state, nodeId, units, isLegendaryAttempt = false) {
  const flatNodes = [];
  units.forEach((u) => {
    u.nodes.forEach((n) => flatNodes.push({ ...n, unitId: u.id }));
  });

  const idx = flatNodes.findIndex((n) => n.id === nodeId);
  if (idx === -1) return { nodeCompletedNow: false, unlockedIds: [] };

  const targetNode = flatNodes[idx];
  if (!state.progress.nodes[nodeId]) {
    state.progress.nodes[nodeId] = {
      completedSteps: 0,
      totalSteps: targetNode.totalSteps || 3,
      isLegendary: false
    };
  }

  const prog = state.progress.nodes[nodeId];
  let nodeCompletedNow = false;

  if (isLegendaryAttempt) {
    prog.isLegendary = true;
    prog.completedSteps = prog.totalSteps;
  } else {
    if (prog.completedSteps < prog.totalSteps) {
      prog.completedSteps += 1;
      if (prog.completedSteps >= prog.totalSteps) {
        nodeCompletedNow = true;
      }
    }
  }

  const unlockedIds = [];
  // ノードを初めて完全クリアしたら、次のノード（宝箱があればその次も）をアンロック
  if (prog.completedSteps >= prog.totalSteps) {
    for (let nextIdx = idx + 1; nextIdx < flatNodes.length; nextIdx++) {
      const nextNode = flatNodes[nextIdx];
      if (!state.progress.unlockedNodeIds.includes(nextNode.id)) {
        state.progress.unlockedNodeIds.push(nextNode.id);
        unlockedIds.push(nextNode.id);
        if (!state.progress.nodes[nextNode.id] && nextNode.type !== "chest") {
          state.progress.nodes[nextNode.id] = {
            completedSteps: 0,
            totalSteps: nextNode.totalSteps || 3,
            isLegendary: false
          };
        }
      }
      // 宝箱ならその次のレッスンノードも同時に進めるようにアンロックしておく
      if (nextNode.type !== "chest") break;
    }
  }

  return { nodeCompletedNow, unlockedIds };
}

export function openChestNode(state, node) {
  if (state.progress.openedChests.includes(node.id)) {
    return { alreadyOpened: true, rewardGems: 0 };
  }
  const rewardGems = node.rewardGems || 25;
  state.progress.openedChests.push(node.id);
  state.user.gems += rewardGems;
  return { alreadyOpened: false, rewardGems };
}

// ===================================================
// 4. 忘却曲線 SRS ＆ ハングル文字習熟度
// ===================================================

export function updateVocabSrs(state, vocabId, isCorrect) {
  if (!vocabId) return;
  const today = getTodayStr();
  const prev = state.srsVocab[vocabId] || {
    level: 0,
    nextReviewDate: today,
    correctCount: 0,
    wrongCount: 0,
    lastSeenAt: 0
  };

  if (isCorrect) {
    const nextLevel = Math.min(SRS_INTERVALS.length - 1, (prev.level || 0) + 1);
    const days = SRS_INTERVALS[nextLevel];
    state.srsVocab[vocabId] = {
      level: nextLevel,
      nextReviewDate: addDaysToDateStr(today, days),
      correctCount: (prev.correctCount || 0) + 1,
      wrongCount: prev.wrongCount || 0,
      lastSeenAt: Date.now()
    };
  } else {
    state.srsVocab[vocabId] = {
      level: 0,
      nextReviewDate: addDaysToDateStr(today, 1),
      correctCount: prev.correctCount || 0,
      wrongCount: (prev.wrongCount || 0) + 1,
      lastSeenAt: Date.now()
    };
  }

  state.achievements.words_learned = Object.keys(state.srsVocab).length;
}

export function getDueSrsVocabIds(state) {
  const today = getTodayStr();
  return Object.entries(state.srsVocab || {})
    .filter(([, data]) => data.nextReviewDate <= today)
    .sort((a, b) => (a[1].level || 0) - (b[1].level || 0))
    .map(([id]) => id);
}

export function addHangulMastery(state, char, delta = 25) {
  if (!char) return;
  const cur = state.progress.hangulMastery[char] || 0;
  state.progress.hangulMastery[char] = Math.max(0, Math.min(100, cur + delta));
}

// ===================================================
// 5. ショップ・段階式実績・SVGアバター着せ替え
// ===================================================

export const SHOP_ITEMS = [
  {
    id: "freeze",
    name: "連続フリーズ",
    icon: "❄️",
    desc: "1日お休みしてもストリークが途切れません（最大2個まで所持）。",
    price: 50
  },
  {
    id: "heart_refill",
    name: "ハート全回復",
    icon: "❤️",
    desc: "減ってしまったハートを最大（5個）まで一気に回復します。",
    price: 30
  }
];

export function buyShopItem(state, itemId) {
  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, message: "アイテムが見つかりません" };
  if (state.user.gems < item.price) {
    return { ok: false, message: "ジェム（💎）が足りません！" };
  }

  if (itemId === "freeze") {
    if (state.streak.freezes >= state.streak.maxFreezes) {
      return { ok: false, message: "連続フリーズはすでに満タン（2個）です！" };
    }
    state.user.gems -= item.price;
    state.streak.freezes += 1;
    return { ok: true, message: "❄️ 連続フリーズを1個装備しました！" };
  }

  if (itemId === "heart_refill") {
    if (state.user.hearts >= state.user.maxHearts) {
      return { ok: false, message: "ハートはすでに満タンです！" };
    }
    state.user.gems -= item.price;
    state.user.hearts = state.user.maxHearts;
    return { ok: true, message: "❤️ ハートを全回復しました！" };
  }

  return { ok: false, message: "購入できませんでした" };
}

// 段階式実績定義
export const ACHIEVEMENT_DEFS = [
  {
    key: "streak_days",
    title: "🔥 炎の守護者",
    desc: "連続学習日数",
    tiers: [3, 7, 30, 100, 365, 730]
  },
  {
    key: "words_learned",
    title: "📚 単語マスター",
    desc: "触れた韓国語の単語数",
    tiers: [10, 30, 80, 200, 500, 1000]
  },
  {
    key: "lessons_completed",
    title: "🎯 コツコツ名人",
    desc: "クリアしたレッスン＆道場回数",
    tiers: [5, 20, 50, 150, 365, 730]
  },
  {
    key: "typing_best",
    title: "⌨️ 光速タイピスト",
    desc: "60秒早打ちハイスコア",
    tiers: [50, 120, 250, 400, 600, 900]
  }
];

export function getAchievementStatus(state) {
  return ACHIEVEMENT_DEFS.map((def) => {
    const val = state.achievements[def.key] || 0;
    let rank = 0;
    let nextTarget = def.tiers[0];
    for (let i = 0; i < def.tiers.length; i++) {
      if (val >= def.tiers[i]) {
        rank = i + 1;
        nextTarget = def.tiers[i + 1] || def.tiers[i];
      } else {
        nextTarget = def.tiers[i];
        break;
      }
    }
    return { ...def, current: val, rank, maxRank: def.tiers.length, nextTarget };
  });
}

// アバター着せ替えカタログ
export const AVATAR_ITEMS = [
  // 帽子
  { id: "hat_none", slot: "hat", value: "none", name: "帽子なし", icon: "🚫", price: 0 },
  { id: "hat_cap", slot: "hat", value: "cap", name: "キャップ", icon: "🧢", price: 40 },
  { id: "hat_beret", slot: "hat", value: "beret", name: "ベレー帽", icon: "🎨", price: 60 },
  { id: "hat_crown", slot: "hat", value: "crown", name: "王冠", icon: "👑", price: 120 },
  // メガネ
  { id: "glasses_none", slot: "glasses", value: "none", name: "メガネなし", icon: "🚫", price: 0 },
  { id: "glasses_sun", slot: "glasses", value: "sun", name: "サングラス", icon: "🕶️", price: 50 },
  { id: "glasses_star", slot: "glasses", value: "star", name: "アイドル眼鏡", icon: "🤩", price: 90 },
  // 首元
  { id: "scarf_none", slot: "scarf", value: "none", name: "装飾なし", icon: "🚫", price: 0 },
  { id: "scarf_red", slot: "scarf", value: "red", name: "赤マフラー", icon: "🧣", price: 40 },
  { id: "scarf_ribbon", slot: "scarf", value: "ribbon", name: "ステージ蝶ネクタイ", icon: "🎀", price: 70 }
];

export function equipOrBuyAvatarItem(state, itemId) {
  const item = AVATAR_ITEMS.find((a) => a.id === itemId);
  if (!item) return { ok: false, message: "アイテムが見つかりません" };

  if (!state.unlockedAvatarItems.includes(item.id)) {
    if (state.user.gems < item.price) {
      return { ok: false, message: `ジェムが足りません（必要: 💎${item.price}）` };
    }
    state.user.gems -= item.price;
    state.unlockedAvatarItems.push(item.id);
  }

  state.user.avatar[item.slot] = item.value;
  return { ok: true, message: `「${item.name}」を装備しました！` };
}

/**
 * カスタム着せ替え可能なフクロウSVGを生成
 */
export function renderAvatarSvg(avatar = {}, size = 76) {
  const hat = avatar.hat || "none";
  const glasses = avatar.glasses || "none";
  const scarf = avatar.scarf || "none";

  let hatSvg = "";
  if (hat === "cap") {
    hatSvg = `<path d="M22 26 C22 10, 78 10, 78 26 Z" fill="#1cb0f6"/><rect x="20" y="22" width="66" height="7" rx="3.5" fill="#1899d6"/>`;
  } else if (hat === "beret") {
    hatSvg = `<ellipse cx="48" cy="18" rx="28" ry="11" fill="#ce82ff" transform="rotate(-8 48 18)"/><rect x="46" y="4" width="4" height="6" rx="2" fill="#a55eea"/>`;
  } else if (hat === "crown") {
    hatSvg = `<polygon points="28,24 32,7 43,17 50,5 57,17 68,7 72,24" fill="#ffc800" stroke="#e5a400" stroke-width="2" stroke-linejoin="round"/>`;
  }

  let glassesSvg = "";
  if (glasses === "sun") {
    glassesSvg = `
      <rect x="24" y="34" width="22" height="15" rx="5" fill="#222"/>
      <rect x="54" y="34" width="22" height="15" rx="5" fill="#222"/>
      <line x1="46" y1="40" x2="54" y2="40" stroke="#222" stroke-width="3"/>
    `;
  } else if (glasses === "star") {
    glassesSvg = `
      <circle cx="35" cy="42" r="11" fill="none" stroke="#ff4b4b" stroke-width="3.5"/>
      <circle cx="65" cy="42" r="11" fill="none" stroke="#ff4b4b" stroke-width="3.5"/>
      <line x1="46" y1="42" x2="54" y2="42" stroke="#ff4b4b" stroke-width="3"/>
    `;
  }

  let scarfSvg = "";
  if (scarf === "red") {
    scarfSvg = `<rect x="26" y="68" width="48" height="11" rx="5" fill="#ff4b4b"/><rect x="56" y="72" width="12" height="20" rx="4" fill="#ea2b2b"/>`;
  } else if (scarf === "ribbon") {
    scarfSvg = `<polygon points="50,74 34,66 34,82" fill="#ce82ff"/><polygon points="50,74 66,66 66,82" fill="#ce82ff"/><circle cx="50" cy="74" r="5" fill="#a55eea"/>`;
  }

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <!-- 体と耳 -->
      <path d="M22 25 L34 32 L66 32 L78 25 L80 65 C80 86, 20 86, 20 65 Z" fill="#58cc02"/>
      <!-- お腹 -->
      <ellipse cx="50" cy="68" rx="20" ry="16" fill="#a5ed6e"/>
      <!-- 目白 -->
      <circle cx="35" cy="42" r="13" fill="#ffffff"/>
      <circle cx="65" cy="42" r="13" fill="#ffffff"/>
      <!-- 黒目 -->
      <circle cx="37" cy="42" r="6" fill="#2b2b2b"/>
      <circle cx="63" cy="42" r="6" fill="#2b2b2b"/>
      <circle cx="39" cy="40" r="2" fill="#ffffff"/>
      <circle cx="65" cy="40" r="2" fill="#ffffff"/>
      <!-- くちばし -->
      <polygon points="45,49 55,49 50,58" fill="#ff9600"/>
      ${glassesSvg}
      ${scarfSvg}
      ${hatSvg}
    </svg>
  `;
}