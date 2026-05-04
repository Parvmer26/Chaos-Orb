import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SkinId =
  | "default" | "ice" | "fire" | "ghost" | "galaxy" | "gold"
  | "plasma" | "toxic" | "blood" | "ocean" | "solar" | "void"
  | "neon" | "cherry" | "cobalt" | "aurora" | "shadow";

export type TrailId =
  | "none" | "sparkle" | "comet" | "rainbow" | "smoke"
  | "lightning" | "hearts" | "stars" | "blazing" | "bubbles";

export type ThemeId = "dark" | "synthwave" | "matrix" | "crimson" | "arctic" | "toxic_theme";
export type ControlMode = "drag" | "joystick" | "tap";

export interface GameStore {
  username: string;
  highScore: number;
  coins: number;
  xp: number;
  level: number;
  unlockedSkins: SkinId[];
  equippedSkin: SkinId;
  unlockedTrails: TrailId[];
  equippedTrail: TrailId;
  unlockedThemes: ThemeId[];
  equippedTheme: ThemeId;
  controlMode: ControlMode;
  gamesPlayed: number;
  totalSurvivalTime: number;
  dailyRewardDate: string;
  hasSeenIntro: boolean;

  setUsername: (name: string) => void;
  updateHighScore: (score: number) => void;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  addXP: (amount: number) => void;
  unlockSkin: (skin: SkinId) => void;
  equipSkin: (skin: SkinId) => void;
  unlockTrail: (trail: TrailId) => void;
  equipTrail: (trail: TrailId) => void;
  unlockTheme: (theme: ThemeId) => void;
  equipTheme: (theme: ThemeId) => void;
  setControlMode: (mode: ControlMode) => void;
  recordGame: (score: number, survivalTime: number) => void;
  claimDailyReward: () => number;
  markIntroSeen: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      username: "",
      highScore: 0,
      coins: 0,
      xp: 0,
      level: 1,
      unlockedSkins: ["default"],
      equippedSkin: "default",
      unlockedTrails: ["none"],
      equippedTrail: "none",
      unlockedThemes: ["dark"],
      equippedTheme: "dark",
      controlMode: "drag",
      gamesPlayed: 0,
      totalSurvivalTime: 0,
      dailyRewardDate: "",
      hasSeenIntro: false,

      setUsername: (name) => set({ username: name }),
      markIntroSeen: () => set({ hasSeenIntro: true }),

      updateHighScore: (score) =>
        set((s) => ({ highScore: Math.max(s.highScore, score) })),

      addCoins: (amount) => set((s) => ({ coins: s.coins + amount })),

      spendCoins: (amount) => {
        if (get().coins < amount) return false;
        set((s) => ({ coins: s.coins - amount }));
        return true;
      },

      addXP: (amount) => {
        const { xp, level } = get();
        const newXP = xp + amount;
        const xpPerLevel = 100;
        const newLevel = Math.max(level, Math.floor(newXP / xpPerLevel) + 1);
        set({ xp: newXP, level: newLevel });
      },

      unlockSkin: (skin) =>
        set((s) => ({
          unlockedSkins: s.unlockedSkins.includes(skin)
            ? s.unlockedSkins
            : [...s.unlockedSkins, skin],
        })),
      equipSkin: (skin) => set({ equippedSkin: skin }),

      unlockTrail: (trail) =>
        set((s) => ({
          unlockedTrails: s.unlockedTrails.includes(trail)
            ? s.unlockedTrails
            : [...s.unlockedTrails, trail],
        })),
      equipTrail: (trail) => set({ equippedTrail: trail }),

      unlockTheme: (theme) =>
        set((s) => ({
          unlockedThemes: s.unlockedThemes.includes(theme)
            ? s.unlockedThemes
            : [...s.unlockedThemes, theme],
        })),
      equipTheme: (theme) => set({ equippedTheme: theme }),

      setControlMode: (mode) => set({ controlMode: mode }),

      recordGame: (score, survivalTime) =>
        set((s) => {
          const xpGained = Math.floor(score / 5) + Math.floor(survivalTime * 2);
          const newXP = s.xp + xpGained;
          const newLevel = Math.max(s.level, Math.floor(newXP / 100) + 1);
          return {
            gamesPlayed: s.gamesPlayed + 1,
            totalSurvivalTime: s.totalSurvivalTime + survivalTime,
            highScore: Math.max(s.highScore, score),
            xp: newXP,
            level: newLevel,
          };
        }),

      claimDailyReward: () => {
        const today = new Date().toDateString();
        if (get().dailyRewardDate === today) return 0;
        const reward = 50 + Math.floor(Math.random() * 100);
        set((s) => ({ dailyRewardDate: today, coins: s.coins + reward }));
        return reward;
      },
    }),
    { name: "dont-touch-red-v2" }
  )
);

export const SKINS: Record<SkinId, { name: string; color: string; glow: string; price: number; gradient: string[] }> = {
  default:  { name: "Classic",  color: "#00d4ff", glow: "#00d4ff", price: 0,   gradient: ["#00d4ff", "#0077ff"] },
  ice:      { name: "Glacier",  color: "#a8e6ff", glow: "#caf0ff", price: 150, gradient: ["#e0f7ff", "#a8e6ff"] },
  fire:     { name: "Inferno",  color: "#ff6a00", glow: "#ff2200", price: 200, gradient: ["#ffcc00", "#ff6a00"] },
  ghost:    { name: "Phantom",  color: "#e0ddff", glow: "#b8b0ff", price: 250, gradient: ["#ffffff", "#c9c0ff"] },
  galaxy:   { name: "Galaxy",   color: "#c471ff", glow: "#e056ff", price: 400, gradient: ["#e056ff", "#7b2fff"] },
  gold:     { name: "Gilded",   color: "#ffd700", glow: "#ffb347", price: 500, gradient: ["#fff176", "#ffd700"] },
  plasma:   { name: "Plasma",   color: "#ff00cc", glow: "#ff44ff", price: 300, gradient: ["#ff88ff", "#cc00cc"] },
  toxic:    { name: "Toxic",    color: "#39ff14", glow: "#80ff00", price: 250, gradient: ["#aaff44", "#39ff14"] },
  blood:    { name: "Crimson",  color: "#cc0000", glow: "#ff2244", price: 350, gradient: ["#ff4444", "#8b0000"] },
  ocean:    { name: "Ocean",    color: "#006fe6", glow: "#00b4ff", price: 200, gradient: ["#00b4ff", "#006994"] },
  solar:    { name: "Solar",    color: "#ff8c00", glow: "#ffcc00", price: 300, gradient: ["#ffe066", "#ff8c00"] },
  void:     { name: "Void",     color: "#aaaacc", glow: "#ffffff", price: 600, gradient: ["#ffffff", "#444466"] },
  neon:     { name: "Neon",     color: "#00ff88", glow: "#00ffcc", price: 300, gradient: ["#00ffcc", "#00ff44"] },
  cherry:   { name: "Cherry",   color: "#ff0077", glow: "#ff44aa", price: 350, gradient: ["#ff88bb", "#cc0055"] },
  cobalt:   { name: "Cobalt",   color: "#4488ff", glow: "#88aaff", price: 200, gradient: ["#88aaff", "#2244cc"] },
  aurora:   { name: "Aurora",   color: "#00ffcc", glow: "#88ffee", price: 450, gradient: ["#00ffcc", "#00aaff"] },
  shadow:   { name: "Shadow",   color: "#888888", glow: "#aaaaaa", price: 200, gradient: ["#aaaaaa", "#444444"] },
};

export const TRAILS: Record<TrailId, { name: string; price: number; emoji: string; desc: string }> = {
  none:      { name: "None",      price: 0,   emoji: "✕",  desc: "No trail" },
  sparkle:   { name: "Sparkle",   price: 100, emoji: "✨", desc: "Glittering stars" },
  comet:     { name: "Comet",     price: 150, emoji: "☄️", desc: "Blazing comet" },
  rainbow:   { name: "Rainbow",   price: 200, emoji: "🌈", desc: "Full spectrum" },
  smoke:     { name: "Smoke",     price: 120, emoji: "💨", desc: "Wispy smoke" },
  lightning: { name: "Lightning", price: 250, emoji: "⚡", desc: "Electric bolts" },
  hearts:    { name: "Hearts",    price: 150, emoji: "💗", desc: "Floating hearts" },
  stars:     { name: "Stars",     price: 200, emoji: "⭐", desc: "Shooting stars" },
  blazing:   { name: "Blazing",   price: 300, emoji: "🔥", desc: "Fire trail" },
  bubbles:   { name: "Bubbles",   price: 180, emoji: "🫧", desc: "Rising bubbles" },
};

export const THEMES: Record<ThemeId, { name: string; price: number; bg: string; accent: string; hud: string; desc: string }> = {
  dark:        { name: "Dark",      price: 0,   bg: "#000008", accent: "#00d4ff", hud: "#00d4ff", desc: "Classic dark mode" },
  synthwave:   { name: "Synthwave", price: 300, bg: "#0d0028", accent: "#ff00ff", hud: "#ff44ff", desc: "Retrowave vibes" },
  matrix:      { name: "Matrix",    price: 400, bg: "#000d00", accent: "#00ff44", hud: "#39ff14", desc: "Green code rain" },
  crimson:     { name: "Crimson",   price: 350, bg: "#0d0000", accent: "#ff2244", hud: "#ff4466", desc: "Blood red darkness" },
  arctic:      { name: "Arctic",    price: 350, bg: "#000d18", accent: "#88ddff", hud: "#aaeeff", desc: "Frozen tundra" },
  toxic_theme: { name: "Toxic",     price: 400, bg: "#050d00", accent: "#80ff00", hud: "#aaff44", desc: "Radioactive glow" },
};

export function getLevelTitle(level: number): string {
  if (level < 5)  return "ROOKIE";
  if (level < 10) return "SURVIVOR";
  if (level < 20) return "VETERAN";
  if (level < 35) return "ELITE";
  if (level < 50) return "LEGEND";
  return "CHAOS GOD";
}

export function xpForNextLevel(level: number): number {
  return level * 100;
}

export function xpProgress(xp: number, level: number): number {
  const base = (level - 1) * 100;
  const next = level * 100;
  return Math.min(1, (xp - base) / (next - base));
}
