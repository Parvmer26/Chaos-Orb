import { useEffect, useRef, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore, SKINS, THEMES, DIFFICULTY_CONFIG } from "../store";
import type { Enemy, Particle, FloatingText, GameState, DangerColor } from "./types";
import { pickChaosEvent } from "./chaosEvents";
import { Audio } from "./audioEngine";
import Joystick from "./Joystick";

const COLOR_MAP: Record<DangerColor, string> = {
  red: "#ff0033", blue: "#00d4ff", green: "#39ff14", yellow: "#ffe600", purple: "#c71fff",
};
const ENEMY_COLORS: DangerColor[] = ["red", "blue", "green", "yellow", "purple"];

function createInitialGameState(): GameState {
  return {
    score: 0, survivalTime: 0, chaosMeter: 0, dangerColor: "red",
    controlsReversed: false, controlsRotated: 0, gravityPull: null,
    edgeDanger: false, screenZoom: 1, activeChaosEvents: [], isAlive: true,
    showFakePopup: false, showFakeWin: false, showFakePause: false,
    fakePopupText: "", screenShake: 0, slowMo: false, ruleText: "RED = DANGER",
    invisibleEnemies: false, duplicatePlayer: false,
  };
}

function createEnemy(id: number, w: number, h: number, speedMult = 1): Enemy {
  const radius = 18 + Math.random() * 14;
  const baseSpeed = (Math.random() * 3.5 + 1.2) * speedMult;
  const angle = Math.random() * Math.PI * 2;
  return {
    id, radius, opacity: 1, pulsePhase: Math.random() * Math.PI * 2,
    x: Math.random() * (w - radius * 2) + radius,
    y: Math.random() * (h - radius * 2) + radius,
    vx: Math.cos(angle) * baseSpeed,
    vy: Math.sin(angle) * baseSpeed,
    color: ENEMY_COLORS[Math.floor(Math.random() * ENEMY_COLORS.length)],
  };
}

let particleId = 0, floatId = 0;

interface GameCanvasProps { onDeath: (score: number, coinsEarned: number) => void; }

export default function GameCanvas({ onDeath }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const gameStateRef = useRef<GameState>(createInitialGameState());
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const tapTargetRef = useRef<{ x: number; y: number } | null>(null);
  const joystickDirRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const joystickActiveRef = useRef(false);
  const playerRef = useRef({ x: 200, y: 300, targetX: 200, targetY: 300, vx: 0, vy: 0 });
  const enemiesRef = useRef<Enemy[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const chaosTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const lastChaosTimeRef = useRef<number>(0);
  const deadRef = useRef(false);
  const startTimeRef = useRef<number>(Date.now());
  const lastScoreTimeRef = useRef<number>(0);
  const trailRef = useRef<{ x: number; y: number; alpha: number }[]>([]);
  const chaosEventsCountRef = useRef(0);
  const nearMissCountRef = useRef(0);
  const lastTensionUpdateRef = useRef(0);

  const {
    equippedSkin, equippedTrail, equippedTheme, controlMode,
    difficulty, graphicsMode, sensitivity,
    addCoins, recordGame, unlockAchievement, incrementAchievementProgress, gamesPlayed,
  } = useGameStore();

  const skin = SKINS[equippedSkin];
  const theme = THEMES[equippedTheme];
  const diffConfig = DIFFICULTY_CONFIG[difficulty];

  // Shadow blur scale based on graphics mode
  const shadowScale = graphicsMode === "low" ? 0 : graphicsMode === "medium" ? 0.5 : graphicsMode === "ultra" ? 1.6 : 1.0;
  const maxParticles = graphicsMode === "low" ? 30 : graphicsMode === "medium" ? 80 : graphicsMode === "ultra" ? 300 : 150;
  const trailLength = graphicsMode === "low" ? 8 : graphicsMode === "medium" ? 18 : 28;

  const [uiState, setUiState] = useState({
    score: 0, chaosMeter: 0, ruleText: "RED = DANGER",
    showFakePopup: false, showFakeWin: false, showFakePause: false,
    fakePopupText: "", chaosEventName: "", trollMessage: "", showTroll: false,
  });

  const addFloatingText = useCallback((x: number, y: number, text: string, color = "#fff", size = 16) => {
    floatingTextsRef.current.push({ id: floatId++, x, y, text, life: 1, maxLife: 1, color, size, vy: -1.2 });
    if (floatingTextsRef.current.length > 20) floatingTextsRef.current.shift();
  }, []);

  const spawnParticles = useCallback((x: number, y: number, color: string, count = 12) => {
    if (graphicsMode === "low") return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = Math.random() * 5 + 2;
      particlesRef.current.push({
        id: particleId++, x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 1, maxLife: 1, radius: Math.random() * 5 + 2, color, alpha: 1,
      });
    }
    if (particlesRef.current.length > maxParticles) particlesRef.current = particlesRef.current.slice(-maxParticles);
  }, [graphicsMode, maxParticles]);

  const triggerChaosEvent = useCallback((_canvas: HTMLCanvasElement) => {
    const gs = gameStateRef.current;
    const event = pickChaosEvent(gs.chaosMeter, gs.activeChaosEvents);
    if (!event) return;
    gs.activeChaosEvents = [...gs.activeChaosEvents, event.id];
    event.apply(gs);
    Audio.chaosGlitch();
    chaosEventsCountRef.current++;
    if (chaosEventsCountRef.current >= 5) unlockAchievement("mentally_broken");
    if (chaosEventsCountRef.current >= 10) unlockAchievement("chaos_magnet");
    setUiState((u) => ({
      ...u, chaosEventName: event.name,
      showFakePopup: gs.showFakePopup, showFakeWin: gs.showFakeWin,
      showFakePause: gs.showFakePause, fakePopupText: gs.fakePopupText,
      ruleText: gs.ruleText, trollMessage: event.getMessage(), showTroll: true,
    }));
    setTimeout(() => setUiState((u) => ({ ...u, chaosEventName: "", showTroll: false })), 3000);
    const timer = setTimeout(() => {
      if (event.remove) event.remove(gs);
      gs.activeChaosEvents = gs.activeChaosEvents.filter((id) => id !== event.id);
      setUiState((u) => ({ ...u, showFakePopup: gs.showFakePopup, showFakeWin: gs.showFakeWin, showFakePause: gs.showFakePause }));
      chaosTimersRef.current.delete(event.id);
    }, event.duration);
    chaosTimersRef.current.set(event.id, timer);
  }, [unlockAchievement]);

  const die = useCallback(() => {
    if (deadRef.current) return;
    deadRef.current = true;
    const gs = gameStateRef.current;
    gs.isAlive = false;
    Audio.death();
    Audio.stopTension();
    gs.screenShake = 25;
    spawnParticles(playerRef.current.x, playerRef.current.y, "#ff0033", 40);
    spawnParticles(playerRef.current.x, playerRef.current.y, "#ffffff", 20);
    const survivalTime = (Date.now() - startTimeRef.current) / 1000;
    const coinsEarned = Math.floor(gs.score / 10) + Math.floor(survivalTime * 2);
    recordGame(gs.score, survivalTime, coinsEarned);
    addCoins(0); // recorded via recordGame

    // Achievement checks
    unlockAchievement("first_blood");
    const colorblindTotal = incrementAchievementProgress("colorblind_count");
    if (colorblindTotal >= 10) unlockAchievement("colorblind");
    if (survivalTime < 3) unlockAchievement("speed_run");
    if (survivalTime >= 120) unlockAchievement("grandpa");
    if (difficulty === "breakdown" && survivalTime >= 30) unlockAchievement("breakdown_survivor");
    if (gamesPlayed + 1 >= 10) unlockAchievement("survivor_10");

    chaosTimersRef.current.forEach((t) => clearTimeout(t));
    chaosTimersRef.current.clear();
    setTimeout(() => { cancelAnimationFrame(animRef.current); onDeath(gs.score, coinsEarned); }, 1100);
  }, [addCoins, recordGame, onDeath, spawnParticles, unlockAchievement, incrementAchievementProgress, difficulty, gamesPlayed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      if (enemiesRef.current.length === 0) {
        const initCount = Math.round(6 * diffConfig.enemyCountMult);
        for (let i = 0; i < initCount; i++) enemiesRef.current.push(createEnemy(i, canvas.width, canvas.height, diffConfig.speedMult));
        playerRef.current = { x: canvas.width / 2, y: canvas.height / 2, targetX: canvas.width / 2, targetY: canvas.height / 2, vx: 0, vy: 0 };
        tapTargetRef.current = { x: canvas.width / 2, y: canvas.height / 2 };
      }
    };
    resize();
    window.addEventListener("resize", resize);

    // Start tension audio
    Audio.startTension(0);

    const getTrailColor = (trail: string, t: number): string => {
      if (trail === "sparkle") return `hsl(${(t * 200) % 360},100%,75%)`;
      if (trail === "rainbow") return `hsl(${(t * 300) % 360},100%,60%)`;
      if (trail === "lightning") return `hsl(${200 + Math.random() * 40},100%,80%)`;
      if (trail === "hearts") return "#ff88aa";
      if (trail === "stars") return `hsl(${50 + Math.random() * 30},100%,80%)`;
      if (trail === "blazing") return `hsl(${10 + Math.random() * 40},100%,60%)`;
      if (trail === "bubbles") return `hsla(${180 + Math.random() * 60},80%,70%,0.6)`;
      if (trail === "smoke") return `hsl(0,0%,${70 + Math.random() * 20}%)`;
      if (trail === "comet") return `hsl(${20 + Math.random() * 20},100%,60%)`;
      return skin.color;
    };

    const BASE_PLAYER_SPEED = 5;
    let t = 0;

    function draw() {
      const gs = gameStateRef.current;
      const dt = gs.slowMo ? 0.4 : 1;
      t += 0.016 * dt;

      if (gs.isAlive) {
        gs.survivalTime += 0.016 * dt;
        const now = Date.now();
        if (now - lastScoreTimeRef.current > 500 / dt) {
          gs.score += Math.floor((1 + gs.chaosMeter / 20) * diffConfig.scoreMult);
          lastScoreTimeRef.current = now;
        }
        gs.chaosMeter = Math.min(100, gs.survivalTime / 1.5);

        // Update tension
        if (now - lastTensionUpdateRef.current > 2000) {
          lastTensionUpdateRef.current = now;
          Audio.updateTension(gs.chaosMeter / 100);
          if (gs.chaosMeter > 80) Audio.bassPulse();
        }

        const baseInterval = Math.max(3000, 8000 - gs.chaosMeter * 40);
        const chaosInterval = baseInterval * diffConfig.chaosIntervalMult;
        if (now - lastChaosTimeRef.current > chaosInterval && gs.chaosMeter > 10) {
          lastChaosTimeRef.current = now;
          triggerChaosEvent(canvas);
        }
      }

      if (gs.screenShake > 0) gs.screenShake *= 0.88;
      const shakeX = gs.screenShake > 0.5 ? (Math.random() - 0.5) * gs.screenShake : 0;
      const shakeY = gs.screenShake > 0.5 ? (Math.random() - 0.5) * gs.screenShake : 0;

      ctx.save();
      ctx.translate(canvas.width / 2 + shakeX, canvas.height / 2 + shakeY);
      ctx.scale(gs.screenZoom, gs.screenZoom);
      ctx.translate(-canvas.width / 2, -canvas.height / 2);

      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Scanlines
      if (graphicsMode !== "low") {
        for (let y = 0; y < canvas.height; y += 4) { ctx.fillStyle = "rgba(0,0,0,0.07)"; ctx.fillRect(0, y, canvas.width, 1); }
      }

      // Grid
      if (graphicsMode === "high" || graphicsMode === "ultra") {
        ctx.fillStyle = "rgba(255,255,255,0.022)";
        for (let gx = 40; gx < canvas.width; gx += 60) for (let gy = 40; gy < canvas.height; gy += 60) {
          ctx.beginPath(); ctx.arc(gx, gy, 1.5, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Edge danger
      if (gs.edgeDanger) {
        const edgeW = 30, pulse = Math.sin(t * 6) * 0.3 + 0.7;
        if (shadowScale > 0) { ctx.shadowColor = "#ff0033"; ctx.shadowBlur = 20; }
        ctx.fillStyle = `rgba(255,0,51,${0.3 * pulse})`;
        ctx.fillRect(0, 0, edgeW, canvas.height); ctx.fillRect(canvas.width - edgeW, 0, edgeW, canvas.height);
        ctx.fillRect(0, 0, canvas.width, edgeW); ctx.fillRect(0, canvas.height - edgeW, canvas.width, edgeW);
        ctx.shadowBlur = 0;
      }

      // Enemies
      const targetCount = Math.min(20, Math.round((6 + Math.floor(gs.chaosMeter / 10)) * diffConfig.enemyCountMult));
      while (enemiesRef.current.length < targetCount) {
        enemiesRef.current.push(createEnemy(enemiesRef.current.length, canvas.width, canvas.height, diffConfig.speedMult));
      }

      enemiesRef.current.forEach((e) => {
        e.x += e.vx * dt; e.y += e.vy * dt; e.pulsePhase += 0.05;
        if (gs.gravityPull) {
          const ddx = gs.gravityPull.x - e.x, ddy = gs.gravityPull.y - e.y;
          const d = Math.sqrt(ddx * ddx + ddy * ddy) + 1;
          e.vx += (ddx / d) * 0.5 * dt; e.vy += (ddy / d) * 0.5 * dt;
        }
        // Breakdown mode: enemies slowly home in on player
        if (difficulty === "breakdown" && Math.random() < 0.008) {
          const ddx = playerRef.current.x - e.x, ddy = playerRef.current.y - e.y;
          const d = Math.sqrt(ddx * ddx + ddy * ddy) + 1;
          e.vx += (ddx / d) * 0.8; e.vy += (ddy / d) * 0.8;
        }
        const spd = Math.sqrt(e.vx * e.vx + e.vy * e.vy);
        const maxSpd = 7 * diffConfig.speedMult;
        if (spd > maxSpd) { e.vx *= maxSpd / spd; e.vy *= maxSpd / spd; }
        if (e.x - e.radius < 0) { e.x = e.radius; e.vx = Math.abs(e.vx); }
        if (e.x + e.radius > canvas.width) { e.x = canvas.width - e.radius; e.vx = -Math.abs(e.vx); }
        if (e.y - e.radius < 0) { e.y = e.radius; e.vy = Math.abs(e.vy); }
        if (e.y + e.radius > canvas.height) { e.y = canvas.height - e.radius; e.vy = -Math.abs(e.vy); }

        if (!gs.invisibleEnemies) {
          const color = COLOR_MAP[e.color];
          const pulse = 0.85 + Math.sin(e.pulsePhase) * 0.15;
          const eR = Math.max(0.1, e.radius * pulse);
          const isDanger = e.color === gs.dangerColor;
          ctx.save();
          if (shadowScale > 0) { ctx.shadowColor = color; ctx.shadowBlur = (isDanger ? 28 + Math.sin(e.pulsePhase) * 10 : 16) * shadowScale; }
          ctx.globalAlpha = e.opacity;
          const grad = ctx.createRadialGradient(e.x - e.radius * 0.3, e.y - e.radius * 0.3, 0, e.x, e.y, eR);
          grad.addColorStop(0, color + "ff"); grad.addColorStop(0.6, color + "88"); grad.addColorStop(1, color + "22");
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.arc(e.x, e.y, eR, 0, Math.PI * 2); ctx.fill();
          if (isDanger) {
            ctx.strokeStyle = color; ctx.lineWidth = 2;
            ctx.globalAlpha = 0.4 + Math.sin(t * 8) * 0.35;
            ctx.beginPath(); ctx.arc(e.x, e.y, eR + 7, 0, Math.PI * 2); ctx.stroke();
            if (graphicsMode !== "low") {
              ctx.globalAlpha = 0.2 + Math.sin(t * 6 + 1) * 0.15;
              ctx.beginPath(); ctx.arc(e.x, e.y, eR + 15, 0, Math.PI * 2); ctx.stroke();
            }
          }
          ctx.restore();
        }
      });

      // Player movement
      if (gs.isAlive) {
        const sens = sensitivity;
        const cm = controlMode;

        if (cm === "drag" && touchRef.current) {
          let tx = touchRef.current.x, ty = touchRef.current.y;
          if (gs.controlsReversed) { tx = canvas.width - tx; ty = canvas.height - ty; }
          if (gs.controlsRotated === 90) { const t2 = tx; tx = canvas.height - ty; ty = t2; }
          if (gs.gravityPull) {
            const d = Math.sqrt((tx - gs.gravityPull.x) ** 2 + (ty - gs.gravityPull.y) ** 2);
            if (d > 1) { tx += ((gs.gravityPull.x - tx) / d) * 40 * dt; ty += ((gs.gravityPull.y - ty) / d) * 40 * dt; }
          }
          const lerpF = Math.min(1, 0.18 * sens);
          playerRef.current.targetX = tx; playerRef.current.targetY = ty;
          playerRef.current.x += (playerRef.current.targetX - playerRef.current.x) * lerpF;
          playerRef.current.y += (playerRef.current.targetY - playerRef.current.y) * lerpF;

        } else if (cm === "joystick") {
          let { x: jx, y: jy } = joystickDirRef.current;
          if (gs.controlsReversed) { jx = -jx; jy = -jy; }
          if (gs.controlsRotated === 90) { const t2 = jx; jx = -jy; jy = t2; }
          if (joystickActiveRef.current) {
            playerRef.current.vx += jx * 1.2 * sens * dt;
            playerRef.current.vy += jy * 1.2 * sens * dt;
          }
          playerRef.current.vx *= 0.82;
          playerRef.current.vy *= 0.82;
          if (gs.gravityPull) {
            const d = Math.sqrt((gs.gravityPull.x - playerRef.current.x) ** 2 + (gs.gravityPull.y - playerRef.current.y) ** 2) + 1;
            playerRef.current.vx += ((gs.gravityPull.x - playerRef.current.x) / d) * 1.5 * dt;
            playerRef.current.vy += ((gs.gravityPull.y - playerRef.current.y) / d) * 1.5 * dt;
          }
          const speed = Math.sqrt(playerRef.current.vx ** 2 + playerRef.current.vy ** 2);
          const maxSpd = BASE_PLAYER_SPEED * sens;
          if (speed > maxSpd) { playerRef.current.vx *= maxSpd / speed; playerRef.current.vy *= maxSpd / speed; }
          playerRef.current.x = Math.max(16, Math.min(canvas.width - 16, playerRef.current.x + playerRef.current.vx));
          playerRef.current.y = Math.max(16, Math.min(canvas.height - 16, playerRef.current.y + playerRef.current.vy));

        } else if (cm === "tap" && tapTargetRef.current) {
          let tx = tapTargetRef.current.x, ty = tapTargetRef.current.y;
          if (gs.controlsReversed) { tx = canvas.width - tx; ty = canvas.height - ty; }
          const lerpF = Math.min(1, 0.1 * sens);
          playerRef.current.x += (tx - playerRef.current.x) * lerpF;
          playerRef.current.y += (ty - playerRef.current.y) * lerpF;
        }
      }

      const px = playerRef.current.x, py = playerRef.current.y, playerRadius = 16 * diffConfig.playerRadiusMult;

      // Trail
      trailRef.current.unshift({ x: px, y: py, alpha: 1 });
      if (trailRef.current.length > trailLength) trailRef.current.pop();
      trailRef.current.forEach((p, i) => { p.alpha = 1 - i / trailRef.current.length; });

      if (equippedTrail !== "none" && graphicsMode !== "low") {
        trailRef.current.forEach((p, i) => {
          if (i === 0) return;
          const tc = getTrailColor(equippedTrail, t + i * 0.08);
          const tr = Math.max(0.1, playerRadius * 0.65 * p.alpha);
          ctx.save();
          ctx.globalAlpha = p.alpha * 0.55;
          if (shadowScale > 0) { ctx.shadowColor = tc; ctx.shadowBlur = 10 * shadowScale; }
          ctx.fillStyle = tc;
          ctx.beginPath(); ctx.arc(p.x, p.y, tr, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
      }

      // Player
      if (gs.isAlive) {
        const pulseFactor = Math.max(0.1, 1 + Math.sin(t * 4) * 0.05);
        const drawPlayer = (x: number, y: number, alpha = 1) => {
          const pR = Math.max(0.1, playerRadius * pulseFactor);
          ctx.save(); ctx.globalAlpha = alpha;
          if (shadowScale > 0) { ctx.shadowColor = skin.glow; ctx.shadowBlur = Math.max(0, (28 + Math.sin(t * 4) * 8) * shadowScale); }
          const grad = ctx.createRadialGradient(x - playerRadius * 0.3, y - playerRadius * 0.3, 0, x, y, pR);
          grad.addColorStop(0, "#ffffff"); grad.addColorStop(0.4, skin.color); grad.addColorStop(1, skin.glow + "44");
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.arc(x, y, pR, 0, Math.PI * 2); ctx.fill();
          if (graphicsMode !== "low") {
            ctx.strokeStyle = "#ffffff88"; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(x, y, pR, 0, Math.PI * 2); ctx.stroke();
          }
          if (graphicsMode === "ultra") {
            ctx.globalAlpha = alpha * 0.3; ctx.strokeStyle = skin.glow;
            ctx.beginPath(); ctx.arc(x, y, pR + 8, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.restore();
        };
        drawPlayer(px, py);
        if (gs.duplicatePlayer) drawPlayer(px + Math.sin(t * 2) * 65, py + Math.cos(t * 1.5) * 65, 0.38);
        if (Math.random() < 0.3 && graphicsMode !== "low") spawnParticles(px + (Math.random() - 0.5) * 5, py + (Math.random() - 0.5) * 5, skin.color, 1);
      }

      // Particles
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0.02);
      particlesRef.current.forEach((p) => {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.1 * dt; p.vx *= 0.97; p.life -= 0.02 * dt;
        const pr = Math.max(0.1, p.radius * p.life);
        ctx.save(); ctx.globalAlpha = Math.max(0, p.life);
        if (shadowScale > 0) { ctx.shadowColor = p.color; ctx.shadowBlur = 6 * shadowScale; }
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, pr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      });

      // Floating text
      floatingTextsRef.current = floatingTextsRef.current.filter((f) => f.life > 0.01);
      floatingTextsRef.current.forEach((f) => {
        f.y += f.vy; f.life -= 0.012;
        ctx.save(); ctx.globalAlpha = f.life; ctx.fillStyle = f.color;
        if (shadowScale > 0) { ctx.shadowColor = f.color; ctx.shadowBlur = 12; }
        ctx.font = `bold ${f.size}px 'Orbitron', monospace`; ctx.textAlign = "center";
        ctx.fillText(f.text, f.x, f.y); ctx.restore();
      });
      ctx.restore();

      // Collision detection
      if (gs.isAlive) {
        const edgePad = 30;
        if (gs.edgeDanger && (px < edgePad || px > canvas.width - edgePad || py < edgePad || py > canvas.height - edgePad)) { die(); return; }
        for (const e of enemiesRef.current) {
          const dx = e.x - px, dy = e.y - py;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = e.radius + playerRadius - 4;
          if (dist < minDist && e.color === gs.dangerColor) {
            spawnParticles(px, py, COLOR_MAP[e.color], 15);
            die(); return;
          }
          if (dist < minDist + 28 && dist >= minDist && e.color === gs.dangerColor) {
            Audio.nearMissHeartbeat();
            nearMissCountRef.current++;
            if (nearMissCountRef.current >= 20) unlockAchievement("near_miss_king");
            gs.score += 5;
            addFloatingText(px, py - 36, "+5 NEAR MISS!", "#ffe600", 13);
          }
        }
      }

      setUiState((u) => ({
        ...u, score: gs.score, chaosMeter: gs.chaosMeter, ruleText: gs.ruleText,
        showFakePopup: gs.showFakePopup, showFakeWin: gs.showFakeWin,
        showFakePause: gs.showFakePause, fakePopupText: gs.fakePopupText,
      }));

      animRef.current = requestAnimationFrame(draw);
    }
    animRef.current = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener("resize", resize); Audio.stopTension(); };
  }, [die, triggerChaosEvent, spawnParticles, addFloatingText, equippedTrail, skin, theme, controlMode, diffConfig, difficulty, graphicsMode, shadowScale, trailLength, sensitivity, unlockAchievement]);

  const getCanvasPos = (clientX: number, clientY: number) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const pos = getCanvasPos(e.touches[0].clientX, e.touches[0].clientY);
    if (controlMode === "drag") touchRef.current = pos;
    else if (controlMode === "tap") tapTargetRef.current = pos;
    Audio.tap();
  }, [controlMode]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    if (controlMode === "drag") touchRef.current = getCanvasPos(e.touches[0].clientX, e.touches[0].clientY);
  }, [controlMode]);

  const handleTouchEnd = useCallback(() => { if (controlMode === "drag") touchRef.current = null; }, [controlMode]);
  const handleMouseMove = useCallback((e: React.MouseEvent) => { if (controlMode === "drag") touchRef.current = getCanvasPos(e.clientX, e.clientY); }, [controlMode]);
  const handleMouseClick = useCallback((e: React.MouseEvent) => { if (controlMode === "tap") tapTargetRef.current = getCanvasPos(e.clientX, e.clientY); }, [controlMode]);
  const handleMouseLeave = useCallback(() => { if (controlMode === "drag") touchRef.current = null; }, [controlMode]);
  const handleJoystickMove = useCallback((dx: number, dy: number) => { joystickDirRef.current = { x: dx, y: dy }; joystickActiveRef.current = true; }, []);
  const handleJoystickRelease = useCallback(() => { joystickDirRef.current = { x: 0, y: 0 }; joystickActiveRef.current = false; }, []);

  const gs = gameStateRef.current;
  const dangerHex = COLOR_MAP[gs.dangerColor];

  return (
    <div className="game-container">
      <canvas ref={canvasRef} className="game-canvas"
        onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}
        onMouseMove={controlMode !== "tap" ? handleMouseMove : undefined}
        onClick={controlMode === "tap" ? handleMouseClick : undefined}
        onMouseLeave={handleMouseLeave} />

      <div className="game-hud">
        <div className="hud-top">
          <div className="hud-score">
            <div className="hud-label">SCORE</div>
            <motion.div className="hud-value" key={Math.floor(uiState.score / 10)} style={{ color: theme.hud }}
              animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 0.1 }}>
              {uiState.score}
            </motion.div>
          </div>
          <div className="hud-rule-wrap">
            <motion.div className="hud-rule" key={uiState.ruleText}
              style={{ color: dangerHex, borderColor: dangerHex + "66", textShadow: `0 0 12px ${dangerHex}` }}
              initial={{ scale: 1.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              {uiState.ruleText}
            </motion.div>
          </div>
          <div className="hud-chaos">
            <div className="hud-label">CHAOS</div>
            <div className="hud-chaos-bar">
              <motion.div className="hud-chaos-fill" style={{
                width: `${uiState.chaosMeter}%`,
                background: uiState.chaosMeter > 75 ? `linear-gradient(90deg,#ff0033,#ff6600,#ff00aa)` :
                  uiState.chaosMeter > 40 ? `linear-gradient(90deg,#a855f7,#ff0033)` : `linear-gradient(90deg,${theme.accent},#a855f7)`,
              }} />
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {uiState.showTroll && (
          <motion.div className="chaos-banner" initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -80, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
            <div className="chaos-event-name">{uiState.chaosEventName}</div>
            <div className="chaos-troll-msg">"{uiState.trollMessage}"</div>
          </motion.div>
        )}
      </AnimatePresence>

      {controlMode === "tap" && <div className="tap-hint">TAP ANYWHERE TO MOVE</div>}
      {controlMode === "joystick" && (
        <div className="joystick-wrap">
          <Joystick onMove={handleJoystickMove} onRelease={handleJoystickRelease} />
        </div>
      )}

      <AnimatePresence>
        {uiState.showFakePopup && (
          <motion.div className="fake-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="fake-popup" initial={{ scale: 0.5 }} animate={{ scale: 1 }} exit={{ scale: 0.5 }}>
              <div className="fake-popup-title">ALERT</div>
              <div className="fake-popup-text">{uiState.fakePopupText}</div>
              <button className="fake-popup-btn" onClick={() => { gameStateRef.current.showFakePopup = false; setUiState((u) => ({ ...u, showFakePopup: false })); }}>OK</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {uiState.showFakeWin && (
          <motion.div className="fake-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="fake-win" initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: 10 }}>
              <div className="fake-win-title">YOU WIN!</div>
              <div className="fake-win-sub">Congratulations!</div>
              <div className="fake-win-jk">just kidding lol</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {uiState.showFakePause && (
          <motion.div className="fake-overlay fake-pause-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="fake-pause-text">PAUSED</div>
            <div className="fake-pause-sub">(not really)</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
