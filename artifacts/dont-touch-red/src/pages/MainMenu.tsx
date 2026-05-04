import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  useGameStore, getLevelTitle, xpProgress, THEMES,
  DIFFICULTY_CONFIG, type Difficulty, type GraphicsMode, type ControlMode
} from "../store";
import { ACHIEVEMENTS, type AchievementId } from "../store";
import type { GameScreen } from "../game/types";
import { Audio } from "../game/audioEngine";
import {
  IconSettings, IconTrophy, IconCoin, IconStar,
  IconAchievement, IconSensitivity, IconGraphics, IconMusic, IconSfx,
  IconEasy, IconMedium, IconHard, IconBreakdown, IconStreak
} from "../components/Icons";

interface MainMenuProps {
  onNavigate: (screen: GameScreen) => void;
}

export default function MainMenu({ onNavigate }: MainMenuProps) {
  const store = useGameStore();
  const {
    highScore, coins, username, level, xp, dailyRewardDate,
    controlMode, setControlMode, equippedTheme, difficulty, setDifficulty,
    graphicsMode, setGraphicsMode, sensitivity, setSensitivity,
    musicVolume, setMusicVolume, sfxVolume, setSfxVolume,
    achievements, claimDailyReward, streakDays, skinShards,
  } = store;

  const theme = THEMES[equippedTheme];
  const canClaimDaily = dailyRewardDate !== new Date().toDateString();
  const xpPct = xpProgress(xp, level) * 100;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const mousePosRef = useRef({ x: -999, y: -999 });
  const touchParticlesRef = useRef<{ x: number; y: number; vx: number; vy: number; life: number; color: string }[]>([]);

  const [showSettings, setShowSettings] = useState(false);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [rewardInfo, setRewardInfo] = useState<{ coins: number; shards: number; streakDays: number } | null>(null);
  const [settingsTab, setSettingsTab] = useState<"game" | "graphics" | "audio">("game");

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 40, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 40, damping: 20 });

  useEffect(() => {
    if (canClaimDaily) setTimeout(() => setShowDailyReward(true), 700);
  }, [canClaimDaily]);

  const handleMouseMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    let cx: number, cy: number;
    if ("touches" in e) {
      cx = e.touches[0].clientX; cy = e.touches[0].clientY;
    } else {
      cx = e.clientX; cy = e.clientY;
    }
    mousePosRef.current = { x: cx, y: cy };
    // Parallax
    mouseX.set((cx - window.innerWidth / 2) * 0.015);
    mouseY.set((cy - window.innerHeight / 2) * 0.012);
    // Spawn touch particles
    const colors = [theme.accent, "#ff0033", "#a855f7", "#ffe600"];
    for (let i = 0; i < 3; i++) {
      touchParticlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 20,
        y: cy + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 2.5,
        vy: (Math.random() - 0.5) * 2.5 - 1,
        life: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }, [mouseX, mouseY, theme.accent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);

    // Background particles
    const bgColors = ["#ff0033", theme.accent, "#a855f7", "#39ff14", "#ff6b00"];
    const bgParticles = Array.from({ length: 55 }, () => ({
      x: Math.random() * 800, y: Math.random() * 600,
      vx: (Math.random() - 0.5) * 0.55, vy: (Math.random() - 0.5) * 0.55,
      r: Math.random() * 3.5 + 1,
      color: bgColors[Math.floor(Math.random() * bgColors.length)],
      alpha: Math.random() * 0.5 + 0.15,
      phase: Math.random() * Math.PI * 2,
    }));

    // Floating blobs
    const blobs = Array.from({ length: 5 }, () => ({
      x: Math.random() * 800, y: Math.random() * 600,
      r: 80 + Math.random() * 120,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      color: bgColors[Math.floor(Math.random() * bgColors.length)],
      phase: Math.random() * Math.PI * 2,
    }));

    let t = 0;
    function draw() {
      t += 0.012;
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Blobs (large blurred shapes)
      blobs.forEach((b) => {
        b.x = (b.x + b.vx + canvas.width) % canvas.width;
        b.y = (b.y + b.vy + canvas.height) % canvas.height;
        const alpha = (0.03 + 0.02 * Math.sin(t + b.phase));
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, Math.max(0.1, b.r));
        grad.addColorStop(0, b.color + Math.round(alpha * 255).toString(16).padStart(2,"0"));
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
      });

      // Background dots
      bgParticles.forEach((p) => {
        p.x = (p.x + p.vx + canvas.width) % canvas.width;
        p.y = (p.y + p.vy + canvas.height) % canvas.height;
        ctx.save();
        ctx.globalAlpha = p.alpha * (0.5 + 0.5 * Math.sin(t * 2 + p.phase));
        ctx.shadowColor = p.color; ctx.shadowBlur = 12; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      // Touch-reactive particles
      touchParticlesRef.current = touchParticlesRef.current.filter((p) => p.life > 0.02);
      touchParticlesRef.current.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.life -= 0.025;
        const r = Math.max(0.1, 4 * p.life);
        ctx.save();
        ctx.globalAlpha = p.life * 0.8;
        ctx.shadowColor = p.color; ctx.shadowBlur = 14; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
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
    const info = claimDailyReward();
    if (info.coins > 0) {
      setRewardInfo(info);
      setShowDailyReward(false);
      Audio.dailyReward();
      setTimeout(() => setRewardInfo(null), 3500);
    }
  }

  const diffIcons = { easy: <IconEasy size={14}/>, medium: <IconMedium size={14}/>, hard: <IconHard size={14}/>, breakdown: <IconBreakdown size={14}/> };

  return (
    <div className="menu-screen" style={{ background: theme.bg }}
      onMouseMove={handleMouseMove} onTouchMove={handleMouseMove}>
      <canvas ref={canvasRef} className="menu-bg-canvas" />

      <motion.div className="menu-content" style={{ x: springX, y: springY }}>
        {/* Profile strip */}
        <motion.div className="menu-profile" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="profile-avatar">
            <svg width="36" height="36" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="16" fill="none" stroke={theme.accent} strokeWidth="1.5" opacity="0.5"/>
              <circle cx="18" cy="18" r="10" fill={`url(#pg)`}/>
              <defs>
                <radialGradient id="pg" cx="38%" cy="35%">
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
              <span className="level-badge" style={{ borderColor: theme.accent + "66", color: theme.accent }}>LV {level}</span>
              <span className="level-title">{getLevelTitle(level)}</span>
            </div>
          </div>
          <div className="profile-xp-bar">
            <motion.div className="profile-xp-fill" style={{ width: `${xpPct}%`, background: theme.accent }} />
          </div>
          <button className="btn-icon" onClick={() => { Audio.menuClick(); setShowAchievements(true); }}>
            <IconTrophy size={18} color="#ffe600" />
          </button>
          <button className="btn-icon" onClick={() => { Audio.menuClick(); setShowSettings(true); }}>
            <IconSettings size={18} color="rgba(255,255,255,0.5)" />
          </button>
        </motion.div>

        {/* Title */}
        <motion.div className="menu-header" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, delay: 0.15 }}>
          <div className="menu-title-wrap">
            <motion.div className="menu-dont" animate={{ color: ["#fff", "#ff0033", "#fff"] }} transition={{ duration: 2.5, repeat: Infinity }}>DON'T</motion.div>
            <motion.div className="menu-touch" animate={{ color: ["#fff", theme.accent, "#fff"] }} transition={{ duration: 2.5, repeat: Infinity, delay: 0.4 }}>TOUCH</motion.div>
            <motion.div className="menu-red"
              animate={{ color: ["#ff0033","#ff6600","#ff0033"], scale: [1,1.04,1], textShadow: ["0 0 30px #ff0033,0 0 60px #ff003388","0 0 55px #ff6600,0 0 90px #ff003388","0 0 30px #ff0033,0 0 60px #ff003388"] }}
              transition={{ duration: 1.8, repeat: Infinity }}>
              RED
            </motion.div>
          </div>
          <motion.div className="menu-tagline" animate={{ opacity: [0.35, 0.75, 0.35] }} transition={{ duration: 3, repeat: Infinity }}>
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
            <span className="stat-value" style={{ color: "#ffe600", display:"flex", alignItems:"center", gap:3 }}>
              <IconCoin size={14}/>{coins}
            </span>
          </div>
          <div className="stat-divider"/>
          <div className="stat-item">
            <span className="stat-label">STREAK</span>
            <span className="stat-value" style={{ color: "#ff6600", display:"flex", alignItems:"center", gap:3 }}>
              <IconStreak size={14} color="#ff6600"/>{streakDays}d
            </span>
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
            <IconCoin size={15} color={theme.accent} /> SHOP
          </motion.button>
        </div>

        {/* Difficulty badge */}
        <motion.div className="menu-diff-badge" initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} transition={{ delay: 0.7 }}>
          {diffIcons[difficulty]}
          <span style={{ color: theme.accent, fontSize: 11 }}>{DIFFICULTY_CONFIG[difficulty].label}</span>
        </motion.div>

        <motion.div className="menu-hint" initial={{ opacity: 0 }} animate={{ opacity: 0.3 }} transition={{ delay: 1 }}>
          {controlMode === "joystick" ? "joystick" : controlMode === "tap" ? "tap to move" : "drag to move"} · avoid the danger color · survive
        </motion.div>
      </motion.div>

      {/* ═══ SETTINGS MODAL ═══ */}
      <AnimatePresence>
        {showSettings && (
          <motion.div className="settings-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowSettings(false)}>
            <motion.div className="settings-card settings-card-lg" initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.85, y: 30 }} onClick={e => e.stopPropagation()}>
              <div className="settings-title">SETTINGS</div>

              {/* Tabs */}
              <div className="settings-tabs">
                {(["game","graphics","audio"] as const).map(t => (
                  <button key={t} className={`settings-tab ${settingsTab === t ? "active" : ""}`}
                    style={settingsTab === t ? { color: theme.accent, borderBottomColor: theme.accent } : {}}
                    onClick={() => setSettingsTab(t)}>
                    {t.toUpperCase()}
                  </button>
                ))}
              </div>

              {settingsTab === "game" && (
                <div className="settings-body">
                  {/* Difficulty */}
                  <div className="settings-section">
                    <div className="settings-label">DIFFICULTY</div>
                    <div className="difficulty-grid">
                      {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map(d => (
                        <button key={d} className={`diff-btn ${difficulty === d ? "active" : ""}`}
                          style={difficulty === d ? { borderColor: theme.accent, color: theme.accent, background: theme.accent + "15" } : {}}
                          onClick={() => { setDifficulty(d); Audio.menuClick(); }}>
                          {diffIcons[d]}
                          <div className="diff-btn-name">{DIFFICULTY_CONFIG[d].label}</div>
                          <div className="diff-btn-desc">{DIFFICULTY_CONFIG[d].desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Control Mode */}
                  <div className="settings-section">
                    <div className="settings-label">CONTROL MODE</div>
                    <div className="control-mode-btns">
                      {(["drag","joystick","tap"] as ControlMode[]).map(m => (
                        <button key={m} className={`ctrl-btn ${controlMode === m ? "active" : ""}`}
                          style={controlMode === m ? { borderColor: theme.accent, color: theme.accent } : {}}
                          onClick={() => { setControlMode(m); Audio.menuClick(); }}>
                          {m === "drag" ? "DRAG" : m === "joystick" ? "JOYSTICK" : "TAP"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sensitivity */}
                  <div className="settings-section">
                    <div className="settings-label-row">
                      <span className="settings-label"><IconSensitivity size={12}/> SENSITIVITY</span>
                      <span className="settings-value-label" style={{ color: theme.accent }}>{sensitivity.toFixed(1)}x</span>
                    </div>
                    <input type="range" className="settings-slider" min="0.3" max="2.0" step="0.1"
                      value={sensitivity}
                      style={{ "--accent": theme.accent } as React.CSSProperties}
                      onChange={e => setSensitivity(Number(e.target.value))} />
                    <div className="slider-labels"><span>Slow</span><span>Fast</span></div>
                  </div>
                </div>
              )}

              {settingsTab === "graphics" && (
                <div className="settings-body">
                  <div className="settings-section">
                    <div className="settings-label"><IconGraphics size={12}/> GRAPHICS MODE</div>
                    <div className="graphics-grid">
                      {(["low","medium","high","ultra"] as GraphicsMode[]).map(g => (
                        <button key={g} className={`graphics-btn ${graphicsMode === g ? "active" : ""}`}
                          style={graphicsMode === g ? { borderColor: theme.accent, color: theme.accent, background: theme.accent + "15" } : {}}
                          onClick={() => { setGraphicsMode(g); Audio.menuClick(); }}>
                          <div className="graphics-btn-name">{g.toUpperCase()}</div>
                          <div className="graphics-btn-fps">{g === "low" ? "60+ FPS" : g === "medium" ? "50+ FPS" : g === "high" ? "40+ FPS" : "MAX"}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {settingsTab === "audio" && (
                <div className="settings-body">
                  <div className="settings-section">
                    <div className="settings-label-row">
                      <span className="settings-label"><IconMusic size={12}/> MUSIC</span>
                      <span className="settings-value-label" style={{ color: theme.accent }}>{Math.round(musicVolume * 100)}%</span>
                    </div>
                    <input type="range" className="settings-slider" min="0" max="1" step="0.05"
                      value={musicVolume}
                      style={{ "--accent": theme.accent } as React.CSSProperties}
                      onChange={e => { setMusicVolume(Number(e.target.value)); Audio.setVolumes(sfxVolume, Number(e.target.value)); }} />
                  </div>
                  <div className="settings-section">
                    <div className="settings-label-row">
                      <span className="settings-label"><IconSfx size={12}/> SFX</span>
                      <span className="settings-value-label" style={{ color: theme.accent }}>{Math.round(sfxVolume * 100)}%</span>
                    </div>
                    <input type="range" className="settings-slider" min="0" max="1" step="0.05"
                      value={sfxVolume}
                      style={{ "--accent": theme.accent } as React.CSSProperties}
                      onChange={e => { setSfxVolume(Number(e.target.value)); Audio.setVolumes(Number(e.target.value), musicVolume); }} />
                  </div>
                  <div className="settings-section">
                    <div className="settings-label" style={{ color: "rgba(255,255,255,0.3)", fontSize: 10 }}>Test sounds after adjusting</div>
                    <button className="ctrl-btn" onClick={() => Audio.shopBuy()} style={{ width: "100%", marginTop: 4 }}>
                      Test SFX
                    </button>
                  </div>
                </div>
              )}

              <button className="btn-shop" style={{ width: "100%", marginTop: 8 }} onClick={() => setShowSettings(false)}>CLOSE</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ ACHIEVEMENTS MODAL ═══ */}
      <AnimatePresence>
        {showAchievements && (
          <motion.div className="settings-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAchievements(false)}>
            <motion.div className="settings-card settings-card-lg" initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.85, y: 30 }} onClick={e => e.stopPropagation()}>
              <div className="settings-title" style={{ display:"flex", alignItems:"center", gap:8, justifyContent:"center" }}>
                <IconTrophy size={18} color="#ffe600"/> ACHIEVEMENTS
              </div>
              <div className="achievements-count" style={{ color: theme.accent }}>
                {achievements.length} / {Object.keys(ACHIEVEMENTS).length} unlocked
              </div>
              <div className="achievements-grid">
                {(Object.values(ACHIEVEMENTS) as typeof ACHIEVEMENTS[AchievementId][]).map(a => {
                  const unlocked = achievements.includes(a.id);
                  return (
                    <div key={a.id} className={`achievement-card ${unlocked ? "unlocked" : ""}`}
                      style={unlocked ? { borderColor: "#ffe60044", background: "rgba(255,230,0,0.05)" } : {}}>
                      <div className="achievement-icon">
                        <IconAchievement size={20} color={unlocked ? "#ffe600" : "rgba(255,255,255,0.2)"} />
                      </div>
                      <div className="achievement-name" style={unlocked ? { color: "#ffe600" } : {}}>
                        {a.secret && !unlocked ? "???" : a.name}
                      </div>
                      <div className="achievement-desc">
                        {a.secret && !unlocked ? "Secret achievement" : a.desc}
                      </div>
                    </div>
                  );
                })}
              </div>
              {skinShards > 0 && (
                <div className="shards-info" style={{ color: "#a855f7" }}>
                  You have {skinShards} skin shard{skinShards > 1 ? "s" : ""}!
                  {skinShards >= 3 && " (3 = free random skin)"}
                </div>
              )}
              <button className="btn-shop" style={{ width: "100%", marginTop: 10 }} onClick={() => setShowAchievements(false)}>CLOSE</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ DAILY REWARD MODAL ═══ */}
      <AnimatePresence>
        {showDailyReward && (
          <motion.div className="daily-reward-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="daily-reward-card" initial={{ scale: 0.5, y: 60 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.5, y: 60 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
              <div className="dr-title">DAILY REWARD</div>
              <div className="dr-streak">
                <IconStreak size={16} color="#ff6600" />
                <span style={{ color: "#ff6600" }}>Day {streakDays + 1} Streak</span>
              </div>
              <div className="dr-amount"><IconCoin size={20}/> FREE COINS!</div>
              <div className="dr-subtitle">Come back daily for streak bonuses</div>
              <motion.button className="btn-claim" onClick={handleDailyReward} whileTap={{ scale: 0.95 }}>CLAIM NOW</motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reward toast */}
      <AnimatePresence>
        {rewardInfo && (
          <motion.div className="reward-toast" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <IconCoin size={14}/> +{rewardInfo.coins} coins
            {rewardInfo.shards > 0 && ` · +${rewardInfo.shards} shard!`}
            {" "}· {rewardInfo.streakDays}d streak
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
