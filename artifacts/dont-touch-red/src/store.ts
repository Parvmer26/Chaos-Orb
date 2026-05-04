import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SkinId = "default" | "ice" | "fire" | "ghost" | "galaxy" | "gold";
export type TrailId = "none" | "sparkle" | "comet" | "rainbow" | "smoke";
export type ThemeId = "dark" | "synthwave" | "matrix" | "void";

export interface GameStore {
  highScore: number;
  coins: number;
  unlockedSkins: SkinId[];
  equippedSkin: SkinId;
  unlockedTrails: TrailId[];
  equippedTrail: TrailId;
  unlockedThemes: ThemeId[];
  equippedTheme: ThemeId;
  gamesPlayed: number;
  totalSurvivalTime: number;
  dailyRewardClaimed: boolean;
  dailyRewardDate: string;

  updateHighScore: (score: number) => void;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  unlockSkin: (skin: SkinId) => void;
  equipSkin: (skin: SkinId) => void;
  unlockTrail: (trail: TrailId) => void;
  equipTrail: (trail: TrailId) => void;
  unlockTheme: (theme: ThemeId) => void;
  equipTheme: (theme: ThemeId) => void;
  recordGame: (score: number, survivalTime: number) => void;
  claimDailyReward: () => number;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      highScore: 0,
      coins: 0,
      unlockedSkins: ["default"],
      equippedSkin: "default",
      unlockedTrails: ["none"],
      equippedTrail: "none",
      unlockedThemes: ["dark"],
      equippedTheme: "dark",
      gamesPlayed: 0,
      totalSurvivalTime: 0,
      dailyRewardClaimed: false,
      dailyRewardDate: "",

      updateHighScore: (score) =>
        set((s) => ({ highScore: Math.max(s.highScore, score) })),

      addCoins: (amount) => set((s) => ({ coins: s.coins + amount })),

      spendCoins: (amount) => {
        const { coins } = get();
        if (coins < amount) return false;
        set((s) => ({ coins: s.coins - amount }));
        return true;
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

      recordGame: (score, survivalTime) =>
        set((s) => ({
          gamesPlayed: s.gamesPlayed + 1,
          totalSurvivalTime: s.totalSurvivalTime + survivalTime,
          highScore: Math.max(s.highScore, score),
        })),

      claimDailyReward: () => {
        const today = new Date().toDateString();
        const { dailyRewardDate } = get();
        if (dailyRewardDate === today) return 0;
        const reward = 50 + Math.floor(Math.random() * 100);
        set({ dailyRewardClaimed: true, dailyRewardDate: today, coins: get().coins + reward });
        return reward;
      },
    }),
    { name: "dont-touch-red-save" }
  )
);

export const SKINS: Record<SkinId, { name: string; color: string; glow: string; price: number }> = {
  default: { name: "Classic", color: "#00d4ff", glow: "#00d4ff", price: 0 },
  ice: { name: "Ice", color: "#a8e6ff", glow: "#a8e6ff", price: 150 },
  fire: { name: "Fire", color: "#ff6a00", glow: "#ff6a00", price: 200 },
  ghost: { name: "Ghost", color: "#ffffff", glow: "#ccccff", price: 250 },
  galaxy: { name: "Galaxy", color: "#9b59b6", glow: "#e056ff", price: 400 },
  gold: { name: "Gold", color: "#ffd700", glow: "#ffb347", price: 500 },
};

export const TRAILS: Record<TrailId, { name: string; price: number }> = {
  none: { name: "None", price: 0 },
  sparkle: { name: "Sparkle", price: 100 },
  comet: { name: "Comet", price: 150 },
  rainbow: { name: "Rainbow", price: 200 },
  smoke: { name: "Smoke", price: 120 },
};
