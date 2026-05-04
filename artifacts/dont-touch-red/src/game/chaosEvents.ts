import type { GameState, DangerColor } from "./types";

export const TROLL_MESSAGES = [
  "skill issue",
  "trust me bro",
  "red isn't red anymore",
  "bro really? 💀",
  "that was obvious 💀",
  "why would you touch that 😭",
  "good luck surviving this",
  "you fell for it",
  "lmaooo",
  "not even close",
  "still alive? impressive",
  "this is fine",
  "hold up—",
  "wait that's not right either",
  "bro is cooked 💀",
  "no way you're still going",
  "just give up",
  "the game is lying to you",
  "or is it?",
  "I'm not telling you",
  "ok that one was my fault",
  "actually nevermind",
  "new rule just dropped",
  "the rules have changed",
  "oops",
  "you sure about that?",
  "ggs",
];

const ALL_COLORS: DangerColor[] = ["red", "blue", "green", "yellow", "purple"];

function randomColor(exclude?: DangerColor): DangerColor {
  const options = ALL_COLORS.filter((c) => c !== exclude);
  return options[Math.floor(Math.random() * options.length)];
}

export interface ChaosEventDef {
  id: string;
  name: string;
  getMessage: () => string;
  duration: number;
  minChaos: number;
  weight: number;
  apply: (state: GameState) => void;
  remove?: (state: GameState) => void;
}

export const CHAOS_EVENTS: ChaosEventDef[] = [
  {
    id: "controls_reverse",
    name: "CONTROLS REVERSED",
    getMessage: () => "your brain is reversed now 🔄",
    duration: 6000,
    minChaos: 20,
    weight: 3,
    apply: (s) => { s.controlsReversed = true; },
    remove: (s) => { s.controlsReversed = false; },
  },
  {
    id: "color_change",
    name: "NEW DANGER",
    getMessage: () => "wait which one was dangerous again?",
    duration: 8000,
    minChaos: 10,
    weight: 4,
    apply: (s) => {
      const newColor = randomColor(s.dangerColor);
      s.dangerColor = newColor;
      s.ruleText = `${newColor.toUpperCase()} = DANGER`;
    },
    remove: () => {},
  },
  {
    id: "screen_shake",
    name: "EARTHQUAKE",
    getMessage: () => "the earth said no",
    duration: 3000,
    minChaos: 15,
    weight: 2,
    apply: (s) => { s.screenShake = 12; },
    remove: (s) => { s.screenShake = 0; },
  },
  {
    id: "edge_danger",
    name: "EDGE DANGER",
    getMessage: () => "don't touch the walls either 💀",
    duration: 7000,
    minChaos: 30,
    weight: 2,
    apply: (s) => { s.edgeDanger = true; },
    remove: (s) => { s.edgeDanger = false; },
  },
  {
    id: "fake_popup",
    name: "SYSTEM ALERT",
    getMessage: () => "definitely not a fake popup",
    duration: 4000,
    minChaos: 25,
    weight: 2,
    apply: (s) => {
      s.showFakePopup = true;
      const msgs = [
        "CONGRATULATIONS! You won $1000!",
        "WARNING: Virus detected! Tap OK",
        "Your battery is at 1%",
        "New rule: touching blue gives +50 pts",
        "ERROR: You are playing incorrectly",
        "SECRET: The answer is 42",
        "ALERT: Red is safe now. Trust me.",
      ];
      s.fakePopupText = msgs[Math.floor(Math.random() * msgs.length)];
    },
    remove: (s) => { s.showFakePopup = false; },
  },
  {
    id: "fake_win",
    name: "YOU WIN?",
    getMessage: () => "lol jk",
    duration: 2500,
    minChaos: 40,
    weight: 1,
    apply: (s) => { s.showFakeWin = true; },
    remove: (s) => { s.showFakeWin = false; },
  },
  {
    id: "invisible_enemies",
    name: "NOW YOU SEE ME",
    getMessage: () => "the balls have left the chat",
    duration: 5000,
    minChaos: 50,
    weight: 1,
    apply: (s) => { s.invisibleEnemies = true; },
    remove: (s) => { s.invisibleEnemies = false; },
  },
  {
    id: "duplicate_player",
    name: "WHICH ONE IS REAL",
    getMessage: () => "I forgor which one is you",
    duration: 6000,
    minChaos: 35,
    weight: 2,
    apply: (s) => { s.duplicatePlayer = true; },
    remove: (s) => { s.duplicatePlayer = false; },
  },
  {
    id: "zoom_in",
    name: "ZOOM ZOOM",
    getMessage: () => "getting a closer look 🔍",
    duration: 4000,
    minChaos: 20,
    weight: 2,
    apply: (s) => { s.screenZoom = 1.4; },
    remove: (s) => { s.screenZoom = 1; },
  },
  {
    id: "gravity",
    name: "GRAVITY SHIFT",
    getMessage: () => "physics said nah",
    duration: 5000,
    minChaos: 30,
    weight: 2,
    apply: (s) => {
      const dirs = [
        { x: 0, y: 200 },
        { x: 0, y: -200 },
        { x: 200, y: 0 },
        { x: -200, y: 0 },
      ];
      s.gravityPull = dirs[Math.floor(Math.random() * dirs.length)];
    },
    remove: (s) => { s.gravityPull = null; },
  },
  {
    id: "fake_lag",
    name: "DISCONNECTING...",
    getMessage: () => "buffering... still there?",
    duration: 3000,
    minChaos: 25,
    weight: 2,
    apply: (s) => { s.slowMo = true; },
    remove: (s) => { s.slowMo = false; },
  },
  {
    id: "safe_becomes_danger",
    name: "RULE FLIP",
    getMessage: () => "the good one became bad LOL",
    duration: 9000,
    minChaos: 40,
    weight: 2,
    apply: (s) => {
      const safeColors = ALL_COLORS.filter((c) => c !== s.dangerColor);
      s.dangerColor = safeColors[Math.floor(Math.random() * safeColors.length)];
      s.ruleText = `${s.dangerColor.toUpperCase()} = DANGER now`;
    },
    remove: () => {},
  },
  {
    id: "controls_rotate",
    name: "ROTATED CONTROLS",
    getMessage: () => "up is right, right is down, good luck",
    duration: 5000,
    minChaos: 45,
    weight: 1,
    apply: (s) => { s.controlsRotated = 90; },
    remove: (s) => { s.controlsRotated = 0; },
  },
  {
    id: "fake_pause",
    name: "PAUSED?",
    getMessage: () => "jk not actually paused",
    duration: 2000,
    minChaos: 35,
    weight: 1,
    apply: (s) => { s.showFakePause = true; },
    remove: (s) => { s.showFakePause = false; },
  },
];

export function pickChaosEvent(chaosMeter: number, activeChaosEvents: string[]): ChaosEventDef | null {
  const available = CHAOS_EVENTS.filter(
    (e) => e.minChaos <= chaosMeter && !activeChaosEvents.includes(e.id)
  );
  if (available.length === 0) return null;
  const totalWeight = available.reduce((sum, e) => sum + e.weight, 0);
  let r = Math.random() * totalWeight;
  for (const e of available) {
    r -= e.weight;
    if (r <= 0) return e;
  }
  return available[available.length - 1];
}

export function randomTrollMessage(): string {
  return TROLL_MESSAGES[Math.floor(Math.random() * TROLL_MESSAGES.length)];
}
