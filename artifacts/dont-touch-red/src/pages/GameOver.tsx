import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { GameScreen } from "../game/types";
import { Audio } from "../game/audioEngine";
import { IconSkull, IconCoin, IconRetry, IconHome, IconShop, IconStar } from "../components/Icons";

interface GameOverProps {
  score: number;
  highScore: number;
  coinsEarned: number;
  onNavigate: (screen: GameScreen) => void;
  onRestart: () => void;
}

const RAGE_QUOTES = [
  "skill issue. certified.",
  "RED. LITERALLY RED. HOW.",
  "bro thought he was built different",
  "average don't touch red player",
  "you had ONE job. ONE. singular.",
  "L + ratio + touched red",
  "even my grandma avoids red better",
  "sir this is a tutorial difficulty",
  "your neurons must be glitching",
  "404: skill not found",
  "try using eyes next time",
  "the red was GLOWING. GLOWING.",
  "new meta: touching the danger color",
  "deleted by a circle. a CIRCLE.",
  "the orb said no.",
  "maybe try a different game",
  "certified broke moment",
  "BROOOO 💀💀💀",
  "imagine not touching red... couldn't be you",
  "cringe. absolute cringe.",
  "you played yourself. beautifully.",
  "i've seen rocks with better reflexes",
  "the game is literally called DON'T TOUCH RED",
  "close your eyes. now open them. still bad.",
  "you are the chaos event.",
  "statistically, this shouldn't be possible.",
  "RED ≠ SAFE. basic concept. you failed.",
  "your doctor called. it's terminal.",
  "at least you're consistent... consistently bad.",
  "the enemies were rooting for you. still died.",
];

export default function GameOver({ score, highScore, coinsEarned, onNavigate, onRestart }: GameOverProps) {
  const quoteIdx = useRef(Math.floor(Math.random() * RAGE_QUOTES.length));
  const msg = RAGE_QUOTES[quoteIdx.current];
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
    for (let i = 0; i < 70; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      particles.push({
        x: canvas.width / 2, y: canvas.height / 2,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 1, color: ["#ff0033", "#ff6600", "#ff00aa", "#cc0000"][Math.floor(Math.random() * 4)],
        r: Math.random() * 7 + 2,
      });
    }

    function draw() {
      ctx.fillStyle = "rgba(0,0,0,0.14)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.life -= 0.014;
        if (p.life <= 0) {
          p.x = canvas.width / 2; p.y = canvas.height / 2;
          const angle = Math.random() * Math.PI * 2;
          p.vx = Math.cos(angle) * (Math.random() * 4 + 1);
          p.vy = Math.sin(angle) * (Math.random() * 4 + 1);
          p.life = 1;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life * 0.8);
        ctx.shadowColor = p.color; ctx.shadowBlur = 10; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.1, p.r * p.life), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      animRef.current = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <div className="gameover-screen">
      <canvas ref={canvasRef} className="menu-bg-canvas" />

      <div className="gameover-content">
        <motion.div
          initial={{ scale: 2.5, opacity: 0, rotate: -15 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 180, damping: 14 }}
          className="gameover-died"
        >
          <IconSkull size={36} color="#ff0033" />
          <span>DEAD</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="gameover-rage"
        >
          <div className="rage-quote">"{msg}"</div>
          <div className="rage-from">— the game, probably</div>
        </motion.div>

        {isNewHighScore && (
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: [0, 1.3, 1], rotate: [0, 5, 0] }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="new-highscore"
          >
            <IconStar size={16} color="#ffe600" />
            <span>NEW BEST SCORE!</span>
            <IconStar size={16} color="#ffe600" />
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
            <div className="go-stat-value" style={{ color: "#ffe600", display: "flex", alignItems: "center", gap: 4 }}>
              <IconCoin size={14} /> {coinsEarned}
            </div>
          </div>
        </motion.div>

        <div className="gameover-buttons">
          <motion.button
            className="btn-play"
            onClick={() => { Audio.menuClick(); onRestart(); }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            whileTap={{ scale: 0.95 }}
          >
            <IconRetry size={18} color="#fff" />
            <span>RETRY</span>
          </motion.button>

          <div className="go-secondary-btns">
            <motion.button
              className="btn-shop"
              onClick={() => { Audio.menuClick(); onNavigate("shop"); }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              whileTap={{ scale: 0.95 }}
            >
              <IconShop size={15} color="currentColor" />
              <span>SHOP</span>
            </motion.button>
            <motion.button
              className="btn-menu"
              onClick={() => { Audio.menuClick(); onNavigate("menu"); }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              whileTap={{ scale: 0.95 }}
            >
              <IconHome size={15} color="currentColor" />
              <span>MENU</span>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
