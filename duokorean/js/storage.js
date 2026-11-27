/* ===================================================
   Step 13: js/storage.js
   IndexedDB大容量保存・localStorageフォールバック・
   日付ユーティリティ・バックアップ入出力・拡張パック取込
   =================================================== */

const DB_NAME = "DuoKoreanDB";
const DB_VERSION = 1;
const STORE_NAME = "appState";
const STATE_KEY = "mainState";
const LS_FALLBACK_KEY = "duokorean_backup_fallback_v1";

// ===================================================
// ローカル時間基準の正確な日付ユーティリティ
// ===================================================

/**
 * 今日の日付を "YYYY-MM-DD" で取得（UTCズレ防止）
 */
export function getTodayStr(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * 今日の年月を "YYYY-MM" で取得（月間バッジ用）
 */
export function getMonthKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

/**
 * 基準日（"YYYY-MM-DD"）から N日後の日付文字列を取得
 */
export function addDaysToDateStr(dateStr, days) {
  const base = new Date(`${dateStr}T12:00:00Z`);
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

/**
 * 2つの日付文字列の差（dateB - dateA の日数）を計算
 */
export function diffDaysBetween(dateA, dateB) {
  if (!dateA || !dateB) return 9999;
  const a = new Date(`${dateA}T12:00:00Z`).getTime();
  const b = new Date(`${dateB}T12:00:00Z`).getTime();
  return Math.round((b - a) / 86400000);
}

/**
 * 直近の月曜日の日付文字列を取得（週1フリーズ自動補充用）
 */
export function getThisMondayStr(dateObj = new Date()) {
  const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const dayOfWeek = d.getDay(); // 0:日, 1:月 ... 6:土
  const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  d.setDate(d.getDate() + diffToMon);
  return getTodayStr(d);
}

// ===================================================
// デフォルトセーブデータ生成 ＆ マイグレーション
// ===================================================

export function createDefaultState() {
  const today = getTodayStr();
  const monthKey = getMonthKey();
  return {
    version: 1,
    user: {
      gems: 100,
      hearts: 5,
      maxHearts: 5,
      totalXp: 0,
      showRomanization: true,
      avatar: {
        hat: "none",
        glasses: "none",
        scarf: "none"
      }
    },
    streak: {
      count: 0,
      bestCount: 0,
      lastStudiedDate: null,
      freezes: 2,
      maxFreezes: 2,
      lastMondayRefill: getThisMondayStr(),
      repairAvailable: false,
      repairTargetCount: 3,
      repairProgress: 0,
      prevCountBeforeBreak: 0,
      history: {}
    },
    dailyQuests: {
      date: today,
      todayXp: 0,
      todayLessons: 0,
      perfectLessons: 0,
      items: []
    },
    monthlyBadges: {
      [monthKey]: { questCount: 0, target: 20, unlocked: false }
    },
    achievements: {
      streak_days: 0,
      words_learned: 0,
      lessons_completed: 0,
      typing_best: 0
    },
    progress: {
      currentSection: 1,
      unlockedNodeIds: ["u1_n1"],
      nodes: {
        u1_n1: { completedSteps: 0, totalSteps: 3, isLegendary: false }
      },
      openedChests: [],
      hangulMastery: {}
    },
    srsVocab: {},
    customVocab: [],
    customPacks: {
      vocab: [],
      sentences: []
    },
    mistakes: [],
    recentHistory: [],
    unlockedAvatarItems: ["hat_none", "glasses_none", "scarf_none"]
  };
}

/**
 * 読み込んだデータに不足キーがあればデフォルトで安全に補完する
 */
export function mergeWithDefaults(saved) {
  const def = createDefaultState();
  if (!saved || typeof saved !== "object") return def;

  return {
    version: saved.version || def.version,
    user: {
      ...def.user,
      ...(saved.user || {}),
      avatar: { ...def.user.avatar, ...(saved.user?.avatar || {}) }
    },
    streak: {
      ...def.streak,
      ...(saved.streak || {}),
      history: { ...(saved.streak?.history || {}) }
    },
    dailyQuests: {
      ...def.dailyQuests,
      ...(saved.dailyQuests || {}),
      items: Array.isArray(saved.dailyQuests?.items) ? saved.dailyQuests.items : []
    },
    monthlyBadges: {
      ...def.monthlyBadges,
      ...(saved.monthlyBadges || {})
    },
    achievements: {
      ...def.achievements,
      ...(saved.achievements || {})
    },
    progress: {
      ...def.progress,
      ...(saved.progress || {}),
      unlockedNodeIds: Array.isArray(saved.progress?.unlockedNodeIds)
        ? saved.progress.unlockedNodeIds
        : def.progress.unlockedNodeIds,
      nodes: { ...def.progress.nodes, ...(saved.progress?.nodes || {}) },
      openedChests: Array.isArray(saved.progress?.openedChests) ? saved.progress.openedChests : [],
      hangulMastery: { ...(saved.progress?.hangulMastery || {}) }
    },
    srsVocab: { ...(saved.srsVocab || {}) },
    customVocab: Array.isArray(saved.customVocab) ? saved.customVocab : [],
    customPacks: {
      vocab: Array.isArray(saved.customPacks?.vocab) ? saved.customPacks.vocab : [],
      sentences: Array.isArray(saved.customPacks?.sentences) ? saved.customPacks.sentences : []
    },
    mistakes: Array.isArray(saved.mistakes) ? saved.mistakes : [],
    recentHistory: Array.isArray(saved.recentHistory) ? saved.recentHistory : [],
    unlockedAvatarItems: Array.isArray(saved.unlockedAvatarItems)
      ? saved.unlockedAvatarItems
      : def.unlockedAvatarItems
  };
}

// ===================================================
// IndexedDB 操作ラッパー（失敗時はlocalStorageフォールバック）
// ===================================================

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB not supported"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadState() {
  try {
    const db = await openDatabase();
    const data = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    if (data) {
      return mergeWithDefaults(data);
    }
  } catch (err) {
    console.warn("IndexedDB load fallback to localStorage:", err);
  }

  // フォールバック: localStorageから読み込み
  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) {
      return mergeWithDefaults(JSON.parse(raw));
    }
  } catch (e) {
    console.warn("localStorage read failed:", e);
  }

  return createDefaultState();
}

export async function saveState(state) {
  let savedToIdb = false;
  try {
    const db = await openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(state, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    savedToIdb = true;
  } catch (err) {
    console.warn("IndexedDB save fallback to localStorage:", err);
  }

  // 容量制限（約5MB）内で収まる場合はlocalStorageにも二重保存しておく
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(state));
  } catch (e) {
    if (!savedToIdb) {
      console.error("Failed to save state:", e);
    }
  }
}

export async function clearAllSavedData() {
  const def = createDefaultState();
  await saveState(def);
  return def;
}

// ===================================================
// JSON バックアップ書き出し・復元・拡張パック取込
// ===================================================

export function exportStateToJsonFile(state) {
  const json = JSON.stringify(state, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `duokorean_backup_${getTodayStr()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseBackupJson(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== "object" || (!parsed.user && !parsed.streak && !parsed.progress)) {
    throw new Error("正しいDuoKoreanバックアップファイルではありません。");
  }
  return mergeWithDefaults(parsed);
}

/**
 * 追加問題パック（JSON）を取り込んでstate.customPacksへ安全にマージ
 * 対応形式:
 *   1) { vocab: [...], sentences: [...] }
 *   2) 単語の配列 [...]
 */
export function mergeExtraPackIntoState(state, jsonText) {
  const parsed = JSON.parse(jsonText);
  let addedVocab = 0;
  let addedSentences = 0;

  const vocabArray = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.vocab) ? parsed.vocab : []);
  const sentenceArray = Array.isArray(parsed?.sentences) ? parsed.sentences : [];

  const existingVocabIds = new Set(state.customPacks.vocab.map(v => v.id));
  const existingSentIds = new Set(state.customPacks.sentences.map(s => s.id));

  vocabArray.forEach((v, idx) => {
    if (v && v.ko && v.ja) {
      const id = v.id || `pack_v_${Date.now()}_${idx}`;
      if (!existingVocabIds.has(id)) {
        state.customPacks.vocab.push({
          id,
          ko: String(v.ko).trim(),
          ja: String(v.ja).trim(),
          pron: v.pron || "",
          unit: Number(v.unit) || 1,
          category: v.category || "kpop",
          tags: Array.isArray(v.tags) ? v.tags : ["kpop"],
          emoji: v.emoji || "✨",
          img: v.img || null,
          isImageQuizOk: Boolean(v.isImageQuizOk)
        });
        existingVocabIds.add(id);
        addedVocab++;
      }
    }
  });

  sentenceArray.forEach((s, idx) => {
    if (s && Array.isArray(s.ko) && Array.isArray(s.ja)) {
      const id = s.id || `pack_s_${Date.now()}_${idx}`;
      if (!existingSentIds.has(id)) {
        state.customPacks.sentences.push({
          id,
          unit: Number(s.unit) || 3,
          ko: s.ko,
          ja: s.ja,
          pron: s.pron || "",
          distractorsKo: Array.isArray(s.distractorsKo) ? s.distractorsKo : [],
          distractorsJa: Array.isArray(s.distractorsJa) ? s.distractorsJa : []
        });
        existingSentIds.add(id);
        addedSentences++;
      }
    }
  });

  if (addedVocab === 0 && addedSentences === 0) {
    throw new Error("取り込める新しい単語または例文データが見つかりませんでした。");
  }

  return { addedVocab, addedSentences };
}

/**
 * マイ単語用にアップロードされた画像を軽量なDataURLに圧縮リサイズ
 */
export function compressImageFileToDataUrl(file, maxSize = 240) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("画像ファイルを選択してください。"));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width;
        let h = img.height;
        if (w > h && w > maxSize) {
          h = Math.round((h * maxSize) / w);
          w = maxSize;
        } else if (h >= w && h > maxSize) {
          w = Math.round((w * maxSize) / h);
          h = maxSize;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("画像の読み込みに失敗しました。"));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("ファイルの読み込みに失敗しました。"));
    reader.readAsDataURL(file);
  });
}