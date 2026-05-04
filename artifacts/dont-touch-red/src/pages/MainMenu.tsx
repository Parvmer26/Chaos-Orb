import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useGameStore, getLevelTitle, xpProgress, THEMES } from "../store";
import type { GameScreen } from "../game/types";
import { Audio } from "../game/audioEngine";

interface MainMenuProps {
  onNavigate: (screen: GameScreen) => void;
  dailyRewardAmount: number;
  onDailyRewardClaim: () => void;
}

export default function MainMenu({ onNavigate, onDailyRewardClaim }: MainMenuProps) {
  const { highScore, coins, username, level, xp, dailyRewardDate, controlMode, setControlMode, equippedTheme } = useGameStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [rewardClaimed, setRewardClaimed] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  const theme = THEMES[equippedTheme];
  const canClaimDaily = dailyRewardDate !== new Date().toDateString();
  const xpPct = xpProgress(xp, level) * 100;

  useEffect(() => {
    if (canClaimDaily) setTimeout(() => setShowDailyReward(true), 600);
  }, [canClaimDaily]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);

    const colors = ["#ff0033", theme.accent, "#a855f7", "#39ff14", "#ff6b00"];
    const particles = Array.from({ length: 50 }, () => ({
      x: Math.random() * 800, y: Math.random() * 600,
      vx: (Math.random() - 0.5) * 0.7, vy: (Math.random() - 0.5) * 0.7,
      r: Math.random() * 4 + 1,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.6 + 0.2,
      phase: Math.random() * Math.PI * 2,
    }));

    let t = 0;
    function draw() {
      t += 0.012;
      ctx.fillStyle = "rgba(0,0,0,0.15)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x = (p.x + p.vx + canvas.width) % canvas.width;
        p.y = (p.y + p.vy + canvas.height) % canvas.height;
        ctx.save();
        ctx.globalAlpha = p.alpha * (0.55 + 0.45 * Math.sin(t * 2 + p.phase));
        ctx.shadowColor = p.color; ctx.shadowBlur = 14;
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      animRef.current = requestAnimationFrame(draw);
    }
    draw();
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener("resize", resize); };
  }, [theme.accent]);

  function handlePlay() { Audio.menuClick(); onNavigate("game"); }
  function handleShop() { Audio.menuClick(); onNavigate("shop"); }

  function handleDailyReward() {
    onDailyRewardClaim();
    const store = useGameStore.getState();
    const amount = store.coins;
    void amount;
    setRewardClaimed(50 + Math.floor(Math.random() * 100));
    setShowDailyReward(false);
    Audio.dailyReward();
  }

  return (
    <div className="menu-screen" style={{ background: theme.bg }}>
      <canvas ref={canvasRef} className="menu-bg-canvas" />

      <div className="menu-content">
        {/* Profile strip */}
        <motion.div
          className="menu-profile"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="profile-avatar">
            <svg width="36" height="36" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="16" fill="none" stroke={theme.accent} strokeWidth="1.5" opacity="0.5"/>
              <circle cx="18" cy="18" r="10" fill={`url(#pg-${equippedTheme})`}/>
              <defs>
                <radialGradient id={`pg-${equippedTheme}`} cx="38%" cy="35%">
                  <stop offset="0%" stopColor="#fff"/>
                  <stop offset="60%" stopColor={theme.accent}/>
                  <stop offset="100%" stopColor={theme.accent + "44"}/>
                </radialGradient>
              </defs>
            </svg>
          </div>
          <div className="profile-info">
            <div className="profile-name" style={{ color: theme.accent }}>{username}</div>
            <div className="profile-level">
              <span className="level-badge" style={{ borderColor: theme.accent + "66", color: theme.accent }}>
                LV {level}
              </span>
              <span className="level-title">{getLevelTitle(level)}</span>
            </div>
          </div>
          <div className="profile-xp-bar">
            <motion.div className="profile-xp-fill" style={{ width: `${xpPct}%`, background: theme.accent }} />
          </div>

          <button className="btn-settings" onClick={() => setShowSettings(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </button>
        </motion.div>

        {/* Title */}
        <motion.div className="menu-header" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, delay: 0.15 }}>
          <div className="menu-title-wrap">
            <motion.div className="menu-dont" animate={{ color: ["#fff", "#ff0033", "#fff"] }} transition={{ duration: 2.5, repeat: Infinity }}>DON'T</motion.div>
            <motion.div className="menu-touch" animate={{ color: ["#fff", theme.accent, "#fff"] }} transition={{ duration: 2.5, repeat: Infinity, delay: 0.4 }}>TOUCH</motion.div>
            <motion.div className="menu-red"
              animate={{ color: ["#ff0033", "#ff6600", "#ff0033"], scale: [1, 1.04, 1], textShadow: ["0 0 30px #ff0033,0 0 60px #ff003388","0 0 50px #ff6600,0 0 80px #ff003388","0 0 30px #ff0033,0 0 60px #ff003388"] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            >RED</motion.div>
          </div>
          <motion.div className="menu-tagline" animate={{ opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 3, repeat: Infinity }}>
            (or whatever color is dangerous rn)
          </motion.div>
        </motion.div>

        {/* Stats */}
        <motion.div className="menu-stats" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
          <div className="stat-item">
            <span className="stat-label">BEST</span>
            <span className="stat-value" style={{ color: theme.accent }}>{highScore}</span>
          </div>
          <div className="stat-divider"/>
          <div className="stat-item">
            <span className="stat-label">COINS</span>
            <span className="stat-value neon-yellow">⬡ {coins}</span>
          </div>
        </motion.div>

        {/* Buttons */}
        <div className="menu-buttons">
          <motion.button className="btn-play" onClick={handlePlay}
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} whileTap={{ scale: 0.96 }}>
            <motion.span animate={{ textShadow: ["0 0 10px #fff","0 0 25px #fff,0 0 50px #ff0033","0 0 10px #fff"] }} transition={{ duration: 2, repeat: Infinity }}>
              ▶ PLAY
            </motion.span>
          </motion.button>

          <motion.button className="btn-shop" style={{ borderColor: theme.accent, color: theme.accent }}
            onClick={handleShop} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} whileTap={{ scale: 0.96 }}>
            ⬡ SHOP
          </motion.button>
        </div>

        <motion.div className="menu-hint" initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} transition={{ delay: 1 }}>
          {controlMode === "joystick" ? "joystick controls" : controlMode === "tap" ? "tap to move" : "drag to move"} • don't touch the dangerous color • survive
        </motion.div>
      </div>

      {/* Settings modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div className="settings-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowSettings(false)}>
            <motion.div className="settings-card" initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.85, y: 30 }}
              onClick={(e) => e.stopPropagation()}>
              <div className="settings-title">SETTINGS</div>
              <div className="settings-section">
                <div className="settings-label">CONTROL MODE</div>
                <div className="control-mode-btns">
                  {(["drag","joystick","tap"] as const).map((m) => (
                    <button key={m} className={`ctrl-btn ${controlMode === m ? "active" : ""}`}
                      style={controlMode === m ? { borderColor: theme.accent, color: theme.accent } : {}}
                      onClick={() => { setControlMode(m); Audio.menuClick(); }}>
                      {m === "drag" ? "👆 DRAG" : m === "joystick" ? "🕹 JOYSTICK" : "👇 TAP"}
                    </button>
                  ))}
                </div>
              </div>
              <button className="btn-shop" style={{ width: "100%", marginTop: 8 }} onClick={() => setShowSettings(false)}>CLOSE</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Daily reward */}
      <AnimatePresence>
        {showDailyReward && (
          <motion.div className="daily-reward-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="daily-reward-card" initial={{ scale: 0.5, y: 60 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.5, y: 60 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
              <div className="dr-title">🎁 DAILY REWARD</div>
              <div className="dr-amount">FREE COINS!</div>
              <div className="dr-subtitle">Welcome back!</div>
              <motion.button className="btn-claim" onClick={handleDailyReward} whileTap={{ scale: 0.95 }}>CLAIM NOW</motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {rewardClaimed > 0 && (
        <motion.div className="reward-toast" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          ⬡ +{rewardClaimed} coins claimed!
        </motion.div>
      )}
    </div>
  );
}
