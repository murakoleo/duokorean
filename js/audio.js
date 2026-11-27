/* ===================================================
   Step 14: js/audio.js
   韓国語音声合成 (TTS 3段階速度)・Web Audio効果音・音声認識
   =================================================== */

let cachedKoreanVoice = null;
let sfxMuted = false;

// AudioContext（必要になった瞬間に安全に初期化）
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

// ===================================================
// 1. 韓国語ボイス初期化 & 読み上げ (TTS + MP3フォールバック)
// ===================================================

function findKoreanVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  // ko-KR または ko_KR を優先的に探す
  const exact = voices.find((v) => v.lang && v.lang.toLowerCase().replace("_", "-") === "ko-kr");
  if (exact) return exact;
  return voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ko")) || null;
}

if ("speechSynthesis" in window) {
  cachedKoreanVoice = findKoreanVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    cachedKoreanVoice = findKoreanVoice();
  };
}

/**
 * 韓国語を読み上げる
 * @param {string} text - 読み上げる韓国語テキスト
 * @param {number} rate - 速度 (🐢 0.65 / 🔊 0.95 / 🐇 1.25)
 * @param {string|null} audioPath - 同梱MP3がある場合のパス
 */
export function speakKorean(text, rate = 0.95, audioPath = null) {
  if (!text) return;

  // MP3ファイルが指定されている場合は先にそちらを試す
  if (audioPath) {
    try {
      const audio = new Audio(audioPath);
      audio.playbackRate = rate;
      audio.play().catch(() => {
        speakViaTts(text, rate);
      });
      return;
    } catch (e) {
      // フォールバックしてTTSへ
    }
  }

  speakViaTts(text, rate);
}

function speakViaTts(text, rate = 0.95) {
  if (!("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const uttr = new SpeechSynthesisUtterance(text);
    uttr.lang = "ko-KR";
    uttr.rate = rate;
    uttr.pitch = 1.0;

    if (!cachedKoreanVoice) {
      cachedKoreanVoice = findKoreanVoice();
    }
    if (cachedKoreanVoice) {
      uttr.voice = cachedKoreanVoice;
    }

    window.speechSynthesis.speak(uttr);
  } catch (err) {
    console.warn("TTS playback error:", err);
  }
}

export function stopSpeaking() {
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      // ignore
    }
  }
}

// ===================================================
// 2. Web Audio API 効果音エンジン（6種類）
// ===================================================

export function setSfxMuted(muted) {
  sfxMuted = Boolean(muted);
}

export function isSfxMuted() {
  return sfxMuted;
}

function ensureAudioContext() {
  if (!AudioCtx) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(ctx, freq, startTime, duration, type = "sine", volume = 0.14) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

/**
 * 効果音を鳴らす
 * type: "tap" | "correct" | "wrong" | "match" | "chest" | "complete"
 */
export function playSfx(type) {
  if (sfxMuted) return;
  try {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    switch (type) {
      case "tap":
        playTone(ctx, 640, now, 0.045, "sine", 0.05);
        break;

      case "correct":
        // 本家風の明るく軽快な2音チャイム
        playTone(ctx, 523.25, now, 0.12, "triangle", 0.15);        // C5
        playTone(ctx, 783.99, now + 0.08, 0.28, "triangle", 0.18); // G5
        break;

      case "wrong":
        // やさしく分かる低い2音
        playTone(ctx, 220, now, 0.16, "triangle", 0.16);
        playTone(ctx, 165, now + 0.13, 0.28, "triangle", 0.16);
        break;

      case "match":
        // ペアマッチ成功のピコン♪
        playTone(ctx, 659.25, now, 0.09, "sine", 0.13);       // E5
        playTone(ctx, 987.77, now + 0.07, 0.18, "sine", 0.14); // B5
        break;

      case "chest":
        // 宝箱キラキラ上昇音
        playTone(ctx, 523.25, now, 0.12, "sine", 0.14);        // C5
        playTone(ctx, 659.25, now + 0.09, 0.12, "sine", 0.14); // E5
        playTone(ctx, 783.99, now + 0.18, 0.12, "sine", 0.14); // G5
        playTone(ctx, 1046.5, now + 0.27, 0.35, "sine", 0.18); // C6
        break;

      case "complete":
        // レッスン完了ファンファーレ！
        playTone(ctx, 523.25, now, 0.12, "triangle", 0.16);        // C5
        playTone(ctx, 659.25, now + 0.11, 0.12, "triangle", 0.16); // E5
        playTone(ctx, 783.99, now + 0.22, 0.12, "triangle", 0.16); // G5
        playTone(ctx, 1046.5, now + 0.35, 0.45, "triangle", 0.20); // C6
        break;

      default:
        break;
    }
  } catch (err) {
    console.warn("Audio SFX error:", err);
  }
}

// ===================================================
// 3. マイク音声認識エンジン（スピーキング問題用）
// ===================================================

let activeRecognition = null;

export function isSpeechRecognitionSupported() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function stopSpeechRecognition() {
  if (activeRecognition) {
    try {
      activeRecognition.abort();
    } catch (e) {
      // ignore
    }
    activeRecognition = null;
  }
}

/**
 * 韓国語の発話認識を開始
 */
export function startKoreanRecognition({ onStart, onResult, onError, onEnd }) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    if (onError) onError("お使いのブラウザは音声認識に対応していません（Chrome推奨）");
    return;
  }

  stopSpeechRecognition();

  const rec = new Recognition();
  rec.lang = "ko-KR";
  rec.interimResults = true;
  rec.maxAlternatives = 3;
  activeRecognition = rec;

  rec.onstart = () => {
    if (onStart) onStart();
  };

  rec.onresult = (event) => {
    const results = [];
    for (let i = 0; i < event.results.length; i++) {
      const res = event.results[i];
      for (let j = 0; j < res.length; j++) {
        results.push(res[j].transcript);
      }
    }
    const isFinal = event.results[event.results.length - 1]?.isFinal || false;
    if (onResult) onResult({ transcripts: results, primary: results[0] || "", isFinal });
  };

  rec.onerror = (event) => {
    if (onError) onError(event.error || "認識エラー");
  };

  rec.onend = () => {
    activeRecognition = null;
    if (onEnd) onEnd();
  };

  try {
    rec.start();
  } catch (e) {
    if (onError) onError("マイクを起動できませんでした");
  }
}

/**
 * 音声認識のゆるめ一致判定（スペース・記号除去＋70%以上一致で合格）
 */
export function isKoreanSpeechMatch(transcripts, targetText) {
  const normalize = (s) => (s || "").replace(/[\s!?.,~]/g, "");
  const targetNorm = normalize(targetText);
  if (!targetNorm) return false;

  for (const t of transcripts) {
    const spokenNorm = normalize(t);
    if (!spokenNorm) continue;
    if (spokenNorm === targetNorm || spokenNorm.includes(targetNorm) || targetNorm.includes(spokenNorm)) {
      return true;
    }
    // 文字単位のゆる一致率チェック（1〜2文字の誤認識を許容）
    let matchCount = 0;
    for (const ch of targetNorm) {
      if (spokenNorm.includes(ch)) matchCount++;
    }
    if (matchCount / targetNorm.length >= 0.7) {
      return true;
    }
  }
  return false;
}