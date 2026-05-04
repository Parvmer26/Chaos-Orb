import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useGameStore } from "../store";
import type { GameScreen } from "../game/types";
import { Audio } from "../game/audioEngine";

interface MainMenuProps {
  onNavigate: (screen: GameScreen) => void;
  dailyRewardAmount: number;
  onDailyRewardClaim: () => void;
}

export default function MainMenu({ onNavigate, dailyRewardAmount, onDailyRewardClaim }: MainMenuProps) {
  const { highScore, coins, dailyRewardDate } = useGameStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [rewardAmount, setRewardAmount] = useState(0);

  const canClaimDaily = dailyRewardDate !== new Date().toDateString();

  useEffect(() => {
    if (canClaimDaily) {
      setTimeout(() => setShowDailyReward(true), 800);
    }
  }, [canClaimDaily]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles: { x: number; y: number; vx: number; vy: number; r: number; color: string; alpha: number }[] = [];
    const colors = ["#ff0033", "#00d4ff", "#a855f7", "#39ff14", "#ff6b00"];

    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        r: Math.random() * 4 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.6 + 0.2,
      });
    }

    let t = 0;
    function draw() {
      t += 0.01;
      ctx.fillStyle = "rgba(0,0,0,0.15)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.save();
        ctx.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(t * 2 + p.x));
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animRef.current = requestAnimationFrame(draw);
    }

    draw();
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  function handlePlay() {
    Audio.menuClick();
    onNavigate("game");
  }

  function handleShop() {
    Audio.menuClick();
    onNavigate("shop");
  }

  function handleDailyReward() {
    const amount = onDailyRewardClaim ? (onDailyRewardClaim(), useGameStore.getState().coins) : 0;
    void amount;
    setRewardAmount(dailyRewardAmount || 75);
    setShowDailyReward(false);
    Audio.dailyReward();
  }

  return (
    <div className="menu-screen">
      <canvas ref={canvasRef} className="menu-bg-canvas" />

      <div className="menu-content">
        <motion.div
          className="menu-header"
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="menu-title-wrap">
            <motion.div
              className="menu-dont"
              animate={{ color: ["#ffffff", "#ff0033", "#ffffff"], textShadow: ["0 0 20px #ff0033", "0 0 40px #ff0033", "0 0 20px #ff0033"] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              DON'T
            </motion.div>
            <motion.div
              className="menu-touch"
              animate={{ color: ["#ffffff", "#00d4ff", "#ffffff"] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
            >
              TOUCH
            </motion.div>
            <motion.div
              className="menu-red"
              animate={{
                color: ["#ff0033", "#ff6600", "#ff0033"],
                textShadow: ["0 0 30px #ff0033, 0 0 60px #ff0033", "0 0 50px #ff6600, 0 0 80px #ff0033", "0 0 30px #ff0033, 0 0 60px #ff0033"],
                scale: [1, 1.05, 1],
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              RED
            </motion.div>
          </div>
          <motion.div
            className="menu-tagline"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
          >
            (or whatever color is dangerous rn)
          </motion.div>
        </motion.div>

        <motion.div
          className="menu-stats"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <div className="stat-item">
            <span className="stat-label">BEST</span>
            <span className="stat-value neon-text">{highScore}</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-label">COINS</span>
            <span className="stat-value neon-yellow">⬡ {coins}</span>
          </div>
        </motion.div>

        <div className="menu-buttons">
          <motion.button
            className="btn-play"
            onClick={handlePlay}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.span
              animate={{ textShadow: ["0 0 10px #fff", "0 0 20px #fff, 0 0 40px #00d4ff", "0 0 10px #fff"] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              ▶ PLAY
            </motion.span>
          </motion.button>

          <motion.button
            className="btn-shop"
            onClick={handleShop}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            whileTap={{ scale: 0.95 }}
          >
            ⬡ SHOP
          </motion.button>
        </div>

        <motion.div
          className="menu-hint"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 1, duration: 1 }}
        >
          drag to move • don't touch the dangerous color • survive
        </motion.div>
      </div>

      <AnimatePresence>
        {showDailyReward && (
          <motion.div
            className="daily-reward-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="daily-reward-card"
              initial={{ scale: 0.5, y: 60 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.5, y: 60 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <div className="dr-title">🎁 DAILY REWARD</div>
              <div className="dr-amount">⬡ FREE COINS</div>
              <div className="dr-subtitle">You came back! Here's a gift</div>
              <motion.button
                className="btn-claim"
                onClick={handleDailyReward}
                whileTap={{ scale: 0.95 }}
              >
                CLAIM NOW
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
