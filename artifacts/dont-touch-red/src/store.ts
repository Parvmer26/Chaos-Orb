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
export type Difficulty = "easy" | "medium" | "hard" | "breakdown";
export type GraphicsMode = "low" | "medium" | "high" | "ultra";
export type AchievementId =
  | "first_blood" | "trust_issues" | "colorblind" | "mentally_broken"
  | "speed_run" | "grandpa" | "coin_collector" | "chaos_magnet" | "near_miss_king"
  | "shopaholic" | "survivor_10" | "breakdown_survivor";

export interface Achievement {
  id: AchievementId;
  name: string;
  desc: string;
  secret?: boolean;
}

export const ACHIEVEMENTS: Record<AchievementId, Achievement> = {
  first_blood:       { id: "first_blood",       name: "First Blood",        desc: "Play your first game" },
  trust_issues:      { id: "trust_issues",       name: "Trust Issues",       desc: "Die from what looked like a safe color" },
  colorblind:        { id: "colorblind",         name: "Colorblind",         desc: "Touch the wrong color 10 times total" },
  mentally_broken:   { id: "mentally_broken",    name: "Mentally Broken",    desc: "Survive 5 chaos events in one game" },
  speed_run:         { id: "speed_run",          name: "Speed Runner",       desc: "Die within 3 seconds" },
  grandpa:           { id: "grandpa",            name: "Old Man Mode",       desc: "Survive for 120 seconds" },
  coin_collector:    { id: "coin_collector",     name: "Coin Goblin",        desc: "Collect 500 coins total" },
  chaos_magnet:      { id: "chaos_magnet",       name: "Chaos Magnet",       desc: "Trigger 10 chaos events in one game" },
  near_miss_king:    { id: "near_miss_king",     name: "Near Miss King",     desc: "Get 20 near misses in one game" },
  shopaholic:        { id: "shopaholic",         name: "Shopaholic",         desc: "Spend 1000 coins in the shop" },
  survivor_10:       { id: "survivor_10",        name: "Persistent",         desc: "Play 10 games" },
  breakdown_survivor:{ id: "breakdown_survivor", name: "Masochist",          desc: "Survive 30 seconds on Mental Breakdown", secret: true },
};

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
  difficulty: Difficulty;
  graphicsMode: GraphicsMode;
  sensitivity: number;
  musicVolume: number;
  sfxVolume: number;
  gamesPlayed: number;
  totalSurvivalTime: number;
  totalCoinsEarned: number;
  totalSpent: number;
  dailyRewardDate: string;
  streakDays: number;
  skinShards: number;
  achievements: AchievementId[];
  achievementProgress: Partial<Record<string, number>>;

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
  setDifficulty: (d: Difficulty) => void;
  setGraphicsMode: (g: GraphicsMode) => void;
  setSensitivity: (s: number) => void;
  setMusicVolume: (v: number) => void;
  setSfxVolume: (v: number) => void;
  recordGame: (score: number, survivalTime: number, coinsEarned: number) => void;
  claimDailyReward: () => { coins: number; shards: number; streakDays: number };
  unlockAchievement: (id: AchievementId) => boolean;
  incrementAchievementProgress: (key: string, amount?: number) => number;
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
      difficulty: "medium",
      graphicsMode: "high",
      sensitivity: 1.0,
      musicVolume: 0.4,
      sfxVolume: 0.7,
      gamesPlayed: 0,
      totalSurvivalTime: 0,
      totalCoinsEarned: 0,
      totalSpent: 0,
      dailyRewardDate: "",
      streakDays: 0,
      skinShards: 0,
      achievements: [],
      achievementProgress: {},

      setUsername: (name) => set({ username: name }),

      updateHighScore: (score) =>
        set((s) => ({ highScore: Math.max(s.highScore, score) })),

      addCoins: (amount) =>
        set((s) => ({ coins: s.coins + amount, totalCoinsEarned: s.totalCoinsEarned + amount })),

      spendCoins: (amount) => {
        if (get().coins < amount) return false;
        set((s) => ({ coins: s.coins - amount, totalSpent: s.totalSpent + amount }));
        return true;
      },

      addXP: (amount) => {
        const { xp, level } = get();
        const newXP = xp + amount;
        const newLevel = Math.max(level, Math.floor(newXP / 100) + 1);
        set({ xp: newXP, level: newLevel });
      },

      unlockSkin: (skin) =>
        set((s) => ({ unlockedSkins: s.unlockedSkins.includes(skin) ? s.unlockedSkins : [...s.unlockedSkins, skin] })),
      equipSkin: (skin) => set({ equippedSkin: skin }),

      unlockTrail: (trail) =>
        set((s) => ({ unlockedTrails: s.unlockedTrails.includes(trail) ? s.unlockedTrails : [...s.unlockedTrails, trail] })),
      equipTrail: (trail) => set({ equippedTrail: trail }),

      unlockTheme: (theme) =>
        set((s) => ({ unlockedThemes: s.unlockedThemes.includes(theme) ? s.unlockedThemes : [...s.unlockedThemes, theme] })),
      equipTheme: (theme) => set({ equippedTheme: theme }),

      setControlMode: (mode) => set({ controlMode: mode }),
      setDifficulty: (d) => set({ difficulty: d }),
      setGraphicsMode: (g) => set({ graphicsMode: g }),
      setSensitivity: (s) => set({ sensitivity: s }),
      setMusicVolume: (v) => set({ musicVolume: v }),
      setSfxVolume: (v) => set({ sfxVolume: v }),

      recordGame: (score, survivalTime, coinsEarned) =>
        set((s) => {
          const xpGained = Math.floor(score / 5) + Math.floor(survivalTime * 2);
          const newXP = s.xp + xpGained;
          const newLevel = Math.max(s.level, Math.floor(newXP / 100) + 1);
          return {
            gamesPlayed: s.gamesPlayed + 1,
            totalSurvivalTime: s.totalSurvivalTime + survivalTime,
            highScore: Math.max(s.highScore, score),
            coins: s.coins + coinsEarned,
            totalCoinsEarned: s.totalCoinsEarned + coinsEarned,
            xp: newXP, level: newLevel,
          };
        }),

      claimDailyReward: () => {
        const today = new Date().toDateString();
        const s = get();
        if (s.dailyRewardDate === today) return { coins: 0, shards: 0, streakDays: s.streakDays };
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        const isConsecutive = s.dailyRewardDate === yesterday;
        const newStreak = isConsecutive ? s.streakDays + 1 : 1;
        const baseCoins = 50 + Math.floor(Math.random() * 60);
        const streakBonus = Math.min(newStreak * 15, 150);
        const totalCoins = baseCoins + streakBonus;
        const shards = (newStreak % 3 === 0) ? 1 : 0;
        set((st) => ({
          dailyRewardDate: today, streakDays: newStreak,
          coins: st.coins + totalCoins,
          skinShards: st.skinShards + shards,
        }));
        return { coins: totalCoins, shards, streakDays: newStreak };
      },

      unlockAchievement: (id) => {
        if (get().achievements.includes(id)) return false;
        set((s) => ({ achievements: [...s.achievements, id] }));
        return true;
      },

      incrementAchievementProgress: (key, amount = 1) => {
        const current = get().achievementProgress[key] ?? 0;
        const next = current + amount;
        set((s) => ({ achievementProgress: { ...s.achievementProgress, [key]: next } }));
        return next;
      },
    }),
    { name: "dont-touch-red-v3" }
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

export const TRAILS: Record<TrailId, { name: string; price: number; desc: string }> = {
  none:      { name: "None",      price: 0,   desc: "Clean look" },
  sparkle:   { name: "Sparkle",   price: 100, desc: "Glittering stars" },
  comet:     { name: "Comet",     price: 150, desc: "Blazing comet tail" },
  rainbow:   { name: "Rainbow",   price: 200, desc: "Full spectrum" },
  smoke:     { name: "Smoke",     price: 120, desc: "Wispy smoke" },
  lightning: { name: "Lightning", price: 250, desc: "Electric bolts" },
  hearts:    { name: "Hearts",    price: 150, desc: "Floating hearts" },
  stars:     { name: "Stars",     price: 200, desc: "Shooting stars" },
  blazing:   { name: "Blazing",   price: 300, desc: "Fire trail" },
  bubbles:   { name: "Bubbles",   price: 180, desc: "Rising bubbles" },
};

export const THEMES: Record<ThemeId, { name: string; price: number; bg: string; accent: string; hud: string; desc: string }> = {
  dark:        { name: "Dark",      price: 0,   bg: "#000008", accent: "#00d4ff", hud: "#00d4ff", desc: "Classic dark mode" },
  synthwave:   { name: "Synthwave", price: 300, bg: "#0d0028", accent: "#ff00ff", hud: "#ff44ff", desc: "Retrowave vibes" },
  matrix:      { name: "Matrix",    price: 400, bg: "#000d00", accent: "#00ff44", hud: "#39ff14", desc: "Green code rain" },
  crimson:     { name: "Crimson",   price: 350, bg: "#0d0000", accent: "#ff2244", hud: "#ff4466", desc: "Blood red darkness" },
  arctic:      { name: "Arctic",    price: 350, bg: "#000d18", accent: "#88ddff", hud: "#aaeeff", desc: "Frozen tundra" },
  toxic_theme: { name: "Toxic",     price: 400, bg: "#050d00", accent: "#80ff00", hud: "#aaff44", desc: "Radioactive glow" },
};

export const DIFFICULTY_CONFIG: Record<Difficulty, {
  label: string; speedMult: number; enemyCountMult: number;
  chaosIntervalMult: number; playerRadiusMult: number; scoreMult: number; desc: string;
}> = {
  easy:      { label: "Easy",             speedMult: 0.6,  enemyCountMult: 0.7, chaosIntervalMult: 2.0, playerRadiusMult: 1.25, scoreMult: 0.8,  desc: "Chill mode" },
  medium:    { label: "Medium",           speedMult: 1.0,  enemyCountMult: 1.0, chaosIntervalMult: 1.0, playerRadiusMult: 1.0,  scoreMult: 1.0,  desc: "Classic experience" },
  hard:      { label: "Hard",             speedMult: 1.55, enemyCountMult: 1.4, chaosIntervalMult: 0.6, playerRadiusMult: 0.9,  scoreMult: 1.6,  desc: "For the brave" },
  breakdown: { label: "Mental Breakdown", speedMult: 2.2,  enemyCountMult: 2.0, chaosIntervalMult: 0.25,playerRadiusMult: 0.8,  scoreMult: 2.5,  desc: "Pure chaos" },
};

export function getLevelTitle(level: number): string {
  if (level < 5)  return "ROOKIE";
  if (level < 10) return "SURVIVOR";
  if (level < 20) return "VETERAN";
  if (level < 35) return "ELITE";
  if (level < 50) return "LEGEND";
  return "CHAOS GOD";
}

export function xpProgress(xp: number, level: number): number {
  const base = (level - 1) * 100;
  return Math.min(1, (xp - base) / 100);
}
