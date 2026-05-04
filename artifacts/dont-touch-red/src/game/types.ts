export type GameScreen = "menu" | "game" | "shop" | "gameover";

export type DangerColor = "red" | "blue" | "green" | "yellow" | "purple";

export interface Vec2 {
  x: number;
  y: number;
}

export interface Enemy {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: DangerColor;
  opacity: number;
  pulsePhase: number;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  color: string;
  alpha: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  vy: number;
}

export interface ChaosEvent {
  id: string;
  name: string;
  message: string;
  duration: number;
  apply: (state: GameState) => void;
  remove?: (state: GameState) => void;
}

export interface GameState {
  score: number;
  survivalTime: number;
  chaosMeter: number;
  dangerColor: DangerColor;
  controlsReversed: boolean;
  controlsRotated: number;
  gravityPull: Vec2 | null;
  edgeDanger: boolean;
  screenZoom: number;
  activeChaosEvents: string[];
  isAlive: boolean;
  showFakePopup: boolean;
  showFakeWin: boolean;
  showFakePause: boolean;
  fakePopupText: string;
  screenShake: number;
  slowMo: boolean;
  ruleText: string;
  invisibleEnemies: boolean;
  duplicatePlayer: boolean;
}
