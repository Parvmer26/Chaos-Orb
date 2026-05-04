import { useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useGameStore, SKINS } from "../store";
import type { Enemy, Particle, FloatingText, GameState, DangerColor } from "./types";
import { CHAOS_EVENTS, pickChaosEvent, randomTrollMessage } from "./chaosEvents";
import { Audio } from "./audioEngine";

const COLOR_MAP: Record<DangerColor, string> = {
  red: "#ff0033",
  blue: "#00d4ff",
  green: "#39ff14",
  yellow: "#ffe600",
  purple: "#c71fff",
};

const ENEMY_COLORS: DangerColor[] = ["red", "blue", "green", "yellow", "purple"];

interface GameCanvasProps {
  onDeath: (score: number, coinsEarned: number) => void;
}

function createInitialGameState(): GameState {
  return {
    score: 0,
    survivalTime: 0,
    chaosMeter: 0,
    dangerColor: "red",
    controlsReversed: false,
    controlsRotated: 0,
    gravityPull: null,
    edgeDanger: false,
    screenZoom: 1,
    activeChaosEvents: [],
    isAlive: true,
    showFakePopup: false,
    showFakeWin: false,
    showFakePause: false,
    fakePopupText: "",
    screenShake: 0,
    slowMo: false,
    ruleText: "RED = DANGER",
    invisibleEnemies: false,
    duplicatePlayer: false,
  };
}

function createEnemy(id: number, w: number, h: number): Enemy {
  const radius = 18 + Math.random() * 14;
  const colors = [...ENEMY_COLORS];
  return {
    id,
    x: Math.random() * (w - radius * 2) + radius,
    y: Math.random() * (h - radius * 2) + radius,
    vx: (Math.random() - 0.5) * 4,
    vy: (Math.random() - 0.5) * 4,
    radius,
    color: colors[Math.floor(Math.random() * colors.length)],
    opacity: 1,
    pulsePhase: Math.random() * Math.PI * 2,
  };
}

let particleId = 0;
let floatId = 0;

export default function GameCanvas({ onDeath }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const gameStateRef = useRef<GameState>(createInitialGameState());
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const playerRef = useRef({ x: 200, y: 300, targetX: 200, targetY: 300 });
  const enemiesRef = useRef<Enemy[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const chaosTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const lastChaosTimeRef = useRef<number>(0);
  const deadRef = useRef(false);
  const startTimeRef = useRef<number>(Date.now());
  const lastScoreTimeRef = useRef<number>(0);
  const trailRef = useRef<{ x: number; y: number; alpha: number }[]>([]);
  const { equippedSkin, equippedTrail, addCoins, recordGame, highScore } = useGameStore();
  const skin = SKINS[equippedSkin];

  const [uiState, setUiState] = useState<{
    score: number;
    chaosMeter: number;
    ruleText: string;
    showFakePopup: boolean;
    showFakeWin: boolean;
    showFakePause: boolean;
    fakePopupText: string;
    chaosEventName: string;
    trollMessage: string;
    showTroll: boolean;
  }>({
    score: 0,
    chaosMeter: 0,
    ruleText: "RED = DANGER",
    showFakePopup: false,
    showFakeWin: false,
    showFakePause: false,
    fakePopupText: "",
    chaosEventName: "",
    trollMessage: "",
    showTroll: false,
  });

  const addFloatingText = useCallback((x: number, y: number, text: string, color = "#fff", size = 16) => {
    floatingTextsRef.current.push({
      id: floatId++,
      x,
      y,
      text,
      life: 1,
      maxLife: 1,
      color,
      size,
      vy: -1.2,
    });
    if (floatingTextsRef.current.length > 20) floatingTextsRef.current.shift();
  }, []);

  const spawnParticles = useCallback((x: number, y: number, color: string, count = 12) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = Math.random() * 5 + 2;
      particlesRef.current.push({
        id: particleId++,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        maxLife: 1,
        radius: Math.random() * 5 + 2,
        color,
        alpha: 1,
      });
    }
    if (particlesRef.current.length > 200) {
      particlesRef.current = particlesRef.current.slice(-200);
    }
  }, []);

  const triggerChaosEvent = useCallback((canvas: HTMLCanvasElement) => {
    const gs = gameStateRef.current;
    const event = pickChaosEvent(gs.chaosMeter, gs.activeChaosEvents);
    if (!event) return;

    gs.activeChaosEvents = [...gs.activeChaosEvents, event.id];
    event.apply(gs);
    Audio.chaosEvent();

    setUiState((u) => ({
      ...u,
      chaosEventName: event.name,
      showFakePopup: gs.showFakePopup,
      showFakeWin: gs.showFakeWin,
      showFakePause: gs.showFakePause,
      fakePopupText: gs.fakePopupText,
      ruleText: gs.ruleText,
      trollMessage: event.getMessage(),
      showTroll: true,
    }));
    setTimeout(() => setUiState((u) => ({ ...u, chaosEventName: "", showTroll: false })), 3000);

    const timer = setTimeout(() => {
      if (event.remove) event.remove(gs);
      gs.activeChaosEvents = gs.activeChaosEvents.filter((id) => id !== event.id);
      setUiState((u) => ({
        ...u,
        showFakePopup: gs.showFakePopup,
        showFakeWin: gs.showFakeWin,
        showFakePause: gs.showFakePause,
      }));
      chaosTimersRef.current.delete(event.id);
    }, event.duration);

    chaosTimersRef.current.set(event.id, timer);
  }, []);

  const die = useCallback(() => {
    if (deadRef.current) return;
    deadRef.current = true;
    const gs = gameStateRef.current;
    gs.isAlive = false;
    Audio.death();
    gs.screenShake = 25;

    const canvas = canvasRef.current;
    if (canvas) {
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      spawnParticles(playerRef.current.x, playerRef.current.y, "#ff0033", 40);
      spawnParticles(playerRef.current.x, playerRef.current.y, "#ffffff", 20);
      addFloatingText(cx, cy - 80, "💀 DEAD", "#ff0033", 36);
    }

    const survivalTime = (Date.now() - startTimeRef.current) / 1000;
    const coinsEarned = Math.floor(gs.score / 10) + Math.floor(survivalTime * 2);
    addCoins(coinsEarned);
    recordGame(gs.score, survivalTime);

    chaosTimersRef.current.forEach((timer) => clearTimeout(timer));
    chaosTimersRef.current.clear();

    setTimeout(() => {
      cancelAnimationFrame(animRef.current);
      onDeath(gs.score, coinsEarned);
    }, 1200);
  }, [addCoins, recordGame, onDeath, spawnParticles, addFloatingText]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;

      if (enemiesRef.current.length === 0) {
        for (let i = 0; i < 6; i++) {
          enemiesRef.current.push(createEnemy(i, canvas.width, canvas.height));
        }
        playerRef.current = {
          x: canvas.width / 2,
          y: canvas.height / 2,
          targetX: canvas.width / 2,
          targetY: canvas.height / 2,
        };
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const getTrailColors = (trail: string, t: number): string => {
      if (trail === "sparkle") return `hsl(${t * 100 % 360}, 100%, 70%)`;
      if (trail === "comet") return skin.color;
      if (trail === "rainbow") return `hsl(${(t * 200) % 360}, 100%, 60%)`;
      if (trail === "smoke") return "#aaaaaa";
      return skin.color;
    };

    let t = 0;
    function draw() {
      const gs = gameStateRef.current;
      if (!gs.isAlive && !deadRef.current) return;

      const dt = gs.slowMo ? 0.4 : 1;
      t += 0.016 * dt;

      // Update survival time & score
      const now = Date.now();
      if (gs.isAlive) {
        gs.survivalTime += 0.016 * dt;
        if (now - lastScoreTimeRef.current > 500 / dt) {
          const basePoints = Math.floor(1 + gs.chaosMeter / 20);
          gs.score += basePoints;
          lastScoreTimeRef.current = now;
        }

        gs.chaosMeter = Math.min(100, gs.survivalTime / 1.5);

        if (now - lastChaosTimeRef.current > 5000 && gs.chaosMeter > 10) {
          const interval = Math.max(3000, 8000 - gs.chaosMeter * 40);
          if (now - lastChaosTimeRef.current > interval) {
            lastChaosTimeRef.current = now;
            triggerChaosEvent(canvas);
          }
        }
      }

      // Decay screen shake
      if (gs.screenShake > 0) gs.screenShake *= 0.88;

      const shakeX = gs.screenShake > 0.5 ? (Math.random() - 0.5) * gs.screenShake : 0;
      const shakeY = gs.screenShake > 0.5 ? (Math.random() - 0.5) * gs.screenShake : 0;
      const zoom = gs.screenZoom;

      ctx.save();
      ctx.translate(canvas.width / 2 + shakeX, canvas.height / 2 + shakeY);
      ctx.scale(zoom, zoom);
      ctx.translate(-canvas.width / 2, -canvas.height / 2);

      // Background
      ctx.fillStyle = "#000008";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Scanlines effect
      for (let y = 0; y < canvas.height; y += 4) {
        ctx.fillStyle = "rgba(0,0,0,0.12)";
        ctx.fillRect(0, y, canvas.width, 1);
      }

      // Edge danger
      if (gs.edgeDanger) {
        const edgeW = 30;
        const pulse = Math.sin(t * 6) * 0.3 + 0.7;
        ctx.shadowColor = "#ff0033";
        ctx.shadowBlur = 20;
        ctx.fillStyle = `rgba(255,0,51,${0.3 * pulse})`;
        ctx.fillRect(0, 0, edgeW, canvas.height);
        ctx.fillRect(canvas.width - edgeW, 0, edgeW, canvas.height);
        ctx.fillRect(0, 0, canvas.width, edgeW);
        ctx.fillRect(0, canvas.height - edgeW, canvas.width, edgeW);
        ctx.shadowBlur = 0;
      }

      // Update & draw enemies
      enemiesRef.current.forEach((e) => {
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.pulsePhase += 0.05;

        if (gs.gravityPull) {
          const dx = gs.gravityPull.x - e.x;
          const dy = gs.gravityPull.y - e.y;
          const dist = Math.sqrt(dx * dx + dy * dy) + 1;
          e.vx += (dx / dist) * 0.5 * dt;
          e.vy += (dy / dist) * 0.5 * dt;
        }

        const speed = Math.sqrt(e.vx * e.vx + e.vy * e.vy);
        if (speed > 6) { e.vx *= 0.95; e.vy *= 0.95; }

        if (e.x - e.radius < 0) { e.x = e.radius; e.vx = Math.abs(e.vx); }
        if (e.x + e.radius > canvas.width) { e.x = canvas.width - e.radius; e.vx = -Math.abs(e.vx); }
        if (e.y - e.radius < 0) { e.y = e.radius; e.vy = Math.abs(e.vy); }
        if (e.y + e.radius > canvas.height) { e.y = canvas.height - e.radius; e.vy = -Math.abs(e.vy); }

        if (!gs.invisibleEnemies) {
          const color = COLOR_MAP[e.color];
          const pulse = 0.85 + Math.sin(e.pulsePhase) * 0.15;

          ctx.save();
          ctx.shadowColor = color;
          ctx.shadowBlur = 20 + Math.sin(e.pulsePhase) * 8;
          ctx.globalAlpha = e.opacity;

          const eGradR = Math.max(0.1, e.radius * pulse);
          const gradient = ctx.createRadialGradient(
            e.x - e.radius * 0.3, e.y - e.radius * 0.3, 0,
            e.x, e.y, eGradR
          );
          gradient.addColorStop(0, color + "ff");
          gradient.addColorStop(0.6, color + "88");
          gradient.addColorStop(1, color + "22");

          const eRadius = Math.max(0.1, e.radius * pulse);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(e.x, e.y, eRadius, 0, Math.PI * 2);
          ctx.fill();

          // Danger ring for danger color
          if (e.color === gs.dangerColor) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.5 + Math.sin(t * 8) * 0.3;
            ctx.beginPath();
            ctx.arc(e.x, e.y, eRadius + 6, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }
      });

      // Add more enemies over time
      const targetEnemyCount = Math.min(16, 6 + Math.floor(gs.chaosMeter / 10));
      while (enemiesRef.current.length < targetEnemyCount) {
        enemiesRef.current.push(createEnemy(enemiesRef.current.length, canvas.width, canvas.height));
      }

      // Update player position
      if (touchRef.current && gs.isAlive) {
        let tx = touchRef.current.x;
        let ty = touchRef.current.y;

        if (gs.controlsReversed) {
          tx = canvas.width - tx;
          ty = canvas.height - ty;
        }

        if (gs.controlsRotated === 90) {
          const tempX = tx;
          tx = canvas.height - ty;
          ty = tempX;
        }

        if (gs.gravityPull) {
          const gx = gs.gravityPull.x;
          const gy = gs.gravityPull.y;
          const dist = Math.sqrt((tx - gx) ** 2 + (ty - gy) ** 2);
          if (dist > 1) {
            tx += ((gx - tx) / dist) * 40 * dt;
            ty += ((gy - ty) / dist) * 40 * dt;
          }
        }

        playerRef.current.targetX = tx;
        playerRef.current.targetY = ty;
      }

      const lerpSpeed = 0.18;
      playerRef.current.x += (playerRef.current.targetX - playerRef.current.x) * lerpSpeed;
      playerRef.current.y += (playerRef.current.targetY - playerRef.current.y) * lerpSpeed;

      const px = playerRef.current.x;
      const py = playerRef.current.y;
      const playerRadius = 16;

      // Trail
      trailRef.current.unshift({ x: px, y: py, alpha: 1 });
      if (trailRef.current.length > 25) trailRef.current.pop();
      trailRef.current.forEach((p, i) => { p.alpha = 1 - i / trailRef.current.length; });

      if (equippedTrail !== "none") {
        trailRef.current.forEach((p, i) => {
          if (i === 0) return;
          const trailColor = getTrailColors(equippedTrail, t + i * 0.1);
          ctx.save();
          ctx.globalAlpha = p.alpha * 0.5;
          ctx.shadowColor = trailColor;
          ctx.shadowBlur = 8;
          ctx.fillStyle = trailColor;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.1, playerRadius * 0.6 * p.alpha), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      // Draw player
      if (gs.isAlive) {
        const pulseFactor = 1 + Math.sin(t * 4) * 0.05;
        const drawPlayer = (x: number, y: number, alpha = 1) => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.shadowColor = skin.glow;
          ctx.shadowBlur = 28 + Math.sin(t * 4) * 8;

          const grad = ctx.createRadialGradient(
            x - playerRadius * 0.3, y - playerRadius * 0.3, 0,
            x, y, Math.max(0.1, playerRadius * pulseFactor)
          );
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.4, skin.color);
          grad.addColorStop(1, skin.glow + "44");

          const pRadius = Math.max(0.1, playerRadius * pulseFactor);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, pRadius, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#ffffff88";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(x, y, pRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        };

        drawPlayer(px, py);

        if (gs.duplicatePlayer) {
          const dx = Math.sin(t * 2) * 60;
          const dy = Math.cos(t * 1.5) * 60;
          drawPlayer(px + dx, py + dy, 0.4);
        }
      }

      // Update particles
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0.02);
      particlesRef.current.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.1 * dt;
        p.vx *= 0.97;
        p.life -= 0.02 * dt;

        const pr = Math.max(0.1, p.radius * p.life);
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Spawn trail particles
      if (gs.isAlive && Math.random() < 0.4) {
        spawnParticles(px + (Math.random() - 0.5) * 4, py + (Math.random() - 0.5) * 4, skin.color, 1);
      }

      // Draw floating texts
      floatingTextsRef.current = floatingTextsRef.current.filter((f) => f.life > 0.01);
      floatingTextsRef.current.forEach((f) => {
        f.y += f.vy;
        f.life -= 0.012;

        ctx.save();
        ctx.globalAlpha = f.life;
        ctx.fillStyle = f.color;
        ctx.shadowColor = f.color;
        ctx.shadowBlur = 12;
        ctx.font = `bold ${f.size}px 'Orbitron', monospace`;
        ctx.textAlign = "center";
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      });

      ctx.restore();

      // Collision detection
      if (gs.isAlive) {
        const edgePad = 30;
        if (gs.edgeDanger) {
          if (px < edgePad || px > canvas.width - edgePad || py < edgePad || py > canvas.height - edgePad) {
            die();
            return;
          }
        }

        for (const e of enemiesRef.current) {
          const dx = e.x - px;
          const dy = e.y - py;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = e.radius + playerRadius - 4;

          if (dist < minDist && e.color === gs.dangerColor) {
            spawnParticles(px, py, COLOR_MAP[e.color], 15);
            die();
            return;
          }

          if (dist < minDist + 20 && e.color === gs.dangerColor && dist >= minDist) {
            Audio.nearMiss();
            const pts = 5;
            gs.score += pts;
            addFloatingText(px, py - 30, `+${pts} NEAR MISS!`, "#ffe600", 14);
          }
        }
      }

      // Update UI periodically
      setUiState((u) => ({
        ...u,
        score: gs.score,
        chaosMeter: gs.chaosMeter,
        ruleText: gs.ruleText,
        showFakePopup: gs.showFakePopup,
        showFakeWin: gs.showFakeWin,
        showFakePause: gs.showFakePause,
        fakePopupText: gs.fakePopupText,
      }));

      animRef.current = requestAnimationFrame(draw);
    }

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [die, triggerChaosEvent, spawnParticles, addFloatingText, equippedTrail, skin]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvasRef.current!.getBoundingClientRect();
    touchRef.current = { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
    Audio.tap();
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvasRef.current!.getBoundingClientRect();
    touchRef.current = { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
  }, []);

  const handleTouchEnd = useCallback(() => {
    touchRef.current = null;
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    touchRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }, []);

  const handleMouseLeave = useCallback(() => {
    touchRef.current = null;
  }, []);

  const gs = gameStateRef.current;
  const dangerColor = gs.dangerColor;
  const dangerHex = COLOR_MAP[dangerColor];

  return (
    <div className="game-container">
      <canvas
        ref={canvasRef}
        className="game-canvas"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />

      {/* HUD */}
      <div className="game-hud">
        <div className="hud-top">
          <div className="hud-score">
            <div className="hud-label">SCORE</div>
            <motion.div
              key={uiState.score}
              className="hud-value"
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 0.1 }}
            >
              {uiState.score}
            </motion.div>
          </div>

          <div className="hud-rule-wrap">
            <motion.div
              className="hud-rule"
              style={{ color: dangerHex, borderColor: dangerHex + "66", textShadow: `0 0 12px ${dangerHex}` }}
              key={uiState.ruleText}
              initial={{ scale: 1.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              {uiState.ruleText}
            </motion.div>
          </div>

          <div className="hud-chaos">
            <div className="hud-label">CHAOS</div>
            <div className="hud-chaos-bar">
              <motion.div
                className="hud-chaos-fill"
                style={{
                  width: `${uiState.chaosMeter}%`,
                  background: uiState.chaosMeter > 75
                    ? `linear-gradient(90deg, #ff0033, #ff6600, #ff00aa)`
                    : uiState.chaosMeter > 40
                    ? `linear-gradient(90deg, #a855f7, #ff0033)`
                    : `linear-gradient(90deg, #00d4ff, #a855f7)`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Troll message / Chaos event banner */}
      <AnimatePresence>
        {uiState.showTroll && (
          <motion.div
            className="chaos-banner"
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <div className="chaos-event-name">{uiState.chaosEventName}</div>
            <div className="chaos-troll-msg">"{uiState.trollMessage}"</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fake Popup */}
      <AnimatePresence>
        {uiState.showFakePopup && (
          <motion.div
            className="fake-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="fake-popup"
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.5 }}
            >
              <div className="fake-popup-title">⚠️ ALERT</div>
              <div className="fake-popup-text">{uiState.fakePopupText}</div>
              <button className="fake-popup-btn" onClick={() => {
                gameStateRef.current.showFakePopup = false;
                setUiState((u) => ({ ...u, showFakePopup: false }));
              }}>
                OK
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fake Win */}
      <AnimatePresence>
        {uiState.showFakeWin && (
          <motion.div
            className="fake-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="fake-win"
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 10 }}
            >
              <div className="fake-win-title">🏆 YOU WIN!</div>
              <div className="fake-win-sub">Congratulations!</div>
              <div className="fake-win-jk">just kidding lol 💀</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fake Pause */}
      <AnimatePresence>
        {uiState.showFakePause && (
          <motion.div
            className="fake-overlay fake-pause-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="fake-pause-text">⏸ PAUSED</div>
            <div className="fake-pause-sub">(not really)</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
