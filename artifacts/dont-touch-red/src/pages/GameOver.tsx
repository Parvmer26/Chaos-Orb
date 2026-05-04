import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { GameScreen } from "../game/types";
import { Audio } from "../game/audioEngine";

interface GameOverProps {
  score: number;
  highScore: number;
  coinsEarned: number;
  onNavigate: (screen: GameScreen) => void;
  onRestart: () => void;
}

const DEATH_MESSAGES = [
  "skill issue fr",
  "bro really 💀",
  "F in chat",
  "almost! (not really)",
  "try harder next time",
  "the game says L",
  "git gud",
  "it wasn't even that hard",
  "you played yourself",
  "rip bozo",
  "classic",
  "at least you tried... kinda",
  "your ancestors are disappointed",
  "one job",
];

export default function GameOver({ score, highScore, coinsEarned, onNavigate, onRestart }: GameOverProps) {
  const msg = DEATH_MESSAGES[Math.floor(Math.random() * DEATH_MESSAGES.length)];
  const isNewHighScore = score >= highScore && score > 0;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const particles: { x: number; y: number; vx: number; vy: number; life: number; color: string; r: number }[] = [];
    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      particles.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color: ["#ff0033", "#ff6600", "#ff00aa"][Math.floor(Math.random() * 3)],
        r: Math.random() * 6 + 2,
      });
    }

    function draw() {
      ctx.fillStyle = "rgba(0,0,0,0.15)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
        p.life -= 0.015;
        if (p.life <= 0) {
          p.x = canvas.width / 2;
          p.y = canvas.height / 2;
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 3 + 1;
          p.vx = Math.cos(angle) * speed;
          p.vy = Math.sin(angle) * speed;
          p.life = 1;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life * 0.8);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.1, p.r * p.life), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animRef.current = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  function handleRestart() {
    Audio.menuClick();
    onRestart();
  }

  function handleMenu() {
    Audio.menuClick();
    onNavigate("menu");
  }

  function handleShop() {
    Audio.menuClick();
    onNavigate("shop");
  }

  return (
    <div className="gameover-screen">
      <canvas ref={canvasRef} className="menu-bg-canvas" />

      <div className="gameover-content">
        <motion.div
          initial={{ scale: 2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="gameover-died"
        >
          💀 DEAD
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="gameover-msg"
        >
          "{msg}"
        </motion.div>

        {isNewHighScore && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1] }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="new-highscore"
          >
            ⭐ NEW BEST SCORE!
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.35, duration: 0.4 }}
          className="gameover-stats"
        >
          <div className="go-stat">
            <div className="go-stat-label">SCORE</div>
            <div className="go-stat-value neon-text">{score}</div>
          </div>
          <div className="go-stat">
            <div className="go-stat-label">BEST</div>
            <div className="go-stat-value" style={{ color: "#a855f7" }}>{highScore}</div>
          </div>
          <div className="go-stat">
            <div className="go-stat-label">EARNED</div>
            <div className="go-stat-value neon-yellow">⬡ {coinsEarned}</div>
          </div>
        </motion.div>

        <div className="gameover-buttons">
          <motion.button
            className="btn-play"
            onClick={handleRestart}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            whileTap={{ scale: 0.95 }}
          >
            ↻ RETRY
          </motion.button>

          <div className="go-secondary-btns">
            <motion.button
              className="btn-shop"
              onClick={handleShop}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              whileTap={{ scale: 0.95 }}
            >
              ⬡ SHOP
            </motion.button>
            <motion.button
              className="btn-menu"
              onClick={handleMenu}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              whileTap={{ scale: 0.95 }}
            >
              ⌂ MENU
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
