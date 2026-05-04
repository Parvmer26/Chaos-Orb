import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useGameStore, SKINS, TRAILS, THEMES, type SkinId, type TrailId, type ThemeId } from "../store";
import type { GameScreen } from "../game/types";
import { Audio } from "../game/audioEngine";
import { IconBack, IconCoin, IconCheck, IconLock } from "../components/Icons";

interface ShopScreenProps {
  onNavigate: (screen: GameScreen) => void;
}

type Tab = "skins" | "trails" | "themes";

function OrbPreviewCanvas({ skinId, trailId }: { skinId?: SkinId; trailId?: TrailId }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    canvas.width = 140; canvas.height = 140;
    const cx = 70, cy = 70, r = 26;
    const skin = skinId ? SKINS[skinId] : null;
    const trail: { x: number; y: number; alpha: number }[] = [];
    let t = 0;

    function draw() {
      t += 0.03;
      ctx.clearRect(0, 0, 140, 140);

      const orbX = cx + Math.cos(t * 0.7) * 18;
      const orbY = cy + Math.sin(t * 1.1) * 10;

      trail.unshift({ x: orbX, y: orbY, alpha: 1 });
      if (trail.length > 20) trail.pop();
      trail.forEach((p, i) => { p.alpha = 1 - i / trail.length; });

      // Trail
      if (trailId && trailId !== "none") {
        trail.forEach((p, i) => {
          if (i === 0) return;
          let tc = skin?.color ?? "#00d4ff";
          if (trailId === "rainbow") tc = `hsl(${(t * 300 + i * 15) % 360},100%,60%)`;
          else if (trailId === "hearts") tc = "#ff88aa";
          else if (trailId === "stars") tc = `hsl(${50 + Math.random() * 30},100%,80%)`;
          else if (trailId === "blazing") tc = `hsl(${10 + Math.random() * 40},100%,60%)`;
          else if (trailId === "lightning") tc = "#88aaff";
          const tr = Math.max(0.1, (r * 0.55) * p.alpha);
          ctx.save();
          ctx.globalAlpha = p.alpha * 0.5;
          ctx.shadowColor = tc; ctx.shadowBlur = 8; ctx.fillStyle = tc;
          ctx.beginPath(); ctx.arc(p.x, p.y, tr, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
      }

      if (skin) {
        const [c1, c2] = skin.gradient;
        // Outer glow ring
        ctx.save();
        ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 3);
        ctx.strokeStyle = skin.glow; ctx.lineWidth = 2;
        ctx.shadowColor = skin.glow; ctx.shadowBlur = 20;
        ctx.beginPath(); ctx.arc(orbX, orbY, r + 14, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        // Orb body
        ctx.save();
        ctx.shadowColor = skin.glow; ctx.shadowBlur = 30 + 10 * Math.sin(t * 3);
        const grad = ctx.createRadialGradient(orbX - r * 0.3, orbY - r * 0.3, 0, orbX, orbY, r);
        grad.addColorStop(0, "#ffffff"); grad.addColorStop(0.4, c1); grad.addColorStop(1, c2);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(orbX, orbY, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#ffffff55"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(orbX, orbY, r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        // Inner shine
        ctx.save();
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(orbX - r * 0.25, orbY - r * 0.3, r * 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      animRef.current = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [skinId, trailId]);

  return <canvas ref={canvasRef} className="orb-preview-canvas" />;
}

export default function ShopScreen({ onNavigate }: ShopScreenProps) {
  const {
    coins, unlockedSkins, equippedSkin, unlockedTrails, equippedTrail,
    unlockedThemes, equippedTheme, equipSkin, equipTrail, equipTheme,
    spendCoins, unlockSkin, unlockTrail, unlockTheme, equippedSkin: activeSkin,
  } = useGameStore();

  const [tab, setTab] = useState<Tab>("skins");
  const [notification, setNotification] = useState<string | null>(null);
  const [selectedSkin, setSelectedSkin] = useState<SkinId>(equippedSkin);
  const [selectedTrail, setSelectedTrail] = useState<TrailId>(equippedTrail);
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>(equippedTheme);

  const theme = THEMES[equippedTheme];

  function showNotif(msg: string) {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2200);
  }

  function handleSkin(id: SkinId) {
    setSelectedSkin(id);
    const skin = SKINS[id];
    if (unlockedSkins.includes(id)) { equipSkin(id); Audio.menuClick(); showNotif(`Equipped ${skin.name}!`); }
    else if (spendCoins(skin.price)) { unlockSkin(id); equipSkin(id); Audio.shopBuy(); showNotif(`Unlocked ${skin.name}!`); }
    else { Audio.warning(); showNotif("Not enough coins"); }
  }

  function handleTrail(id: TrailId) {
    setSelectedTrail(id);
    const trail = TRAILS[id];
    if (unlockedTrails.includes(id)) { equipTrail(id); Audio.menuClick(); showNotif(`Equipped ${trail.name}!`); }
    else if (spendCoins(trail.price)) { unlockTrail(id); equipTrail(id); Audio.shopBuy(); showNotif(`Unlocked ${trail.name}!`); }
    else { Audio.warning(); showNotif("Not enough coins"); }
  }

  function handleTheme(id: ThemeId) {
    setSelectedTheme(id);
    const t = THEMES[id];
    if (unlockedThemes.includes(id)) { equipTheme(id); Audio.menuClick(); showNotif(`Theme: ${t.name}!`); }
    else if (spendCoins(t.price)) { unlockTheme(id); equipTheme(id); Audio.shopBuy(); showNotif(`Unlocked ${t.name}!`); }
    else { Audio.warning(); showNotif("Not enough coins"); }
  }

  // Trail SVG icons
  const trailIcons: Record<string, React.ReactNode> = {
    none: <svg width="28" height="28" viewBox="0 0 28 28"><line x1="6" y1="22" x2="22" y2="6" stroke="rgba(255,255,255,0.4)" strokeWidth="2.5" strokeLinecap="round"/></svg>,
    sparkle: <svg width="28" height="28" viewBox="0 0 28 28"><path d="M14 4v4M14 20v4M4 14h4M20 14h4M7 7l2.8 2.8M18.2 18.2l2.8 2.8M7 21l2.8-2.8M18.2 9.8l2.8-2.8" stroke="#ffe600" strokeWidth="2" strokeLinecap="round"/><circle cx="14" cy="14" r="2.5" fill="#ffe600"/></svg>,
    comet: <svg width="28" height="28" viewBox="0 0 28 28"><circle cx="20" cy="8" r="4" fill="#ff6600"/><path d="M17 11L4 22" stroke="#ff6600" strokeWidth="2.5" strokeLinecap="round" opacity="0.6"/><path d="M14 13L4 24" stroke="#ffcc00" strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/></svg>,
    rainbow: <svg width="28" height="28" viewBox="0 0 28 28"><path d="M4 18 Q14 6 24 18" stroke="#ff0055" strokeWidth="2" fill="none"/><path d="M6 18 Q14 9 22 18" stroke="#ff9900" strokeWidth="2" fill="none"/><path d="M8 18 Q14 12 20 18" stroke="#33ff00" strokeWidth="2" fill="none"/><path d="M10 18 Q14 15 18 18" stroke="#0099ff" strokeWidth="2" fill="none"/></svg>,
    smoke: <svg width="28" height="28" viewBox="0 0 28 28"><path d="M14 22 Q10 18 12 14 Q14 10 12 6" stroke="rgba(200,200,200,0.7)" strokeWidth="2.5" fill="none" strokeLinecap="round"/><path d="M18 22 Q22 16 18 12" stroke="rgba(200,200,200,0.4)" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>,
    lightning: <svg width="28" height="28" viewBox="0 0 28 28"><path d="M17 4L10 15h6L9 24" stroke="#88aaff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>,
    hearts: <svg width="28" height="28" viewBox="0 0 28 28"><path d="M14 22 L7 14 C5 10 8 6 12 8 L14 10 L16 8 C20 6 23 10 21 14 Z" fill="#ff88aa"/></svg>,
    stars: <svg width="28" height="28" viewBox="0 0 28 28"><polygon points="14,5 16,11 22,11 17.5,15 19,21 14,17.5 9,21 10.5,15 6,11 12,11" fill="#ffe600"/></svg>,
    blazing: <svg width="28" height="28" viewBox="0 0 28 28"><path d="M14 24 C8 20 6 14 10 10 C10 14 13 15 13 12 C13 8 17 5 17 5 C17 10 20 12 18 16 C20 14 21 11 21 11 C23 18 20 24 14 24Z" fill="#ff6600"/><path d="M14 22 C11 18 11 15 13 14" stroke="#ffe600" strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>,
    bubbles: <svg width="28" height="28" viewBox="0 0 28 28"><circle cx="10" cy="18" r="4" fill="none" stroke="#88ddff" strokeWidth="1.5" opacity="0.7"/><circle cx="17" cy="12" r="5" fill="none" stroke="#88ddff" strokeWidth="1.5" opacity="0.6"/><circle cx="21" cy="20" r="3" fill="none" stroke="#88ddff" strokeWidth="1.5" opacity="0.5"/></svg>,
  };

  return (
    <div className="shop-screen" style={{ background: theme.bg }}>
      <div className="shop-header">
        <motion.button className="btn-back" onClick={() => { Audio.menuClick(); onNavigate("menu"); }} whileTap={{ scale: 0.95 }}>
          <IconBack size={16} color="rgba(255,255,255,0.7)" />
        </motion.button>
        <h2 className="shop-title" style={{ color: theme.accent }}>SHOP</h2>
        <div className="shop-coins"><IconCoin size={14} /> {coins}</div>
      </div>

      {/* Premium preview panel */}
      <div className="shop-preview-panel" style={{ borderColor: theme.accent + "33" }}>
        {tab === "skins" && (
          <motion.div className="preview-content" key={selectedSkin} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2 }}>
            <OrbPreviewCanvas skinId={selectedSkin} trailId={equippedTrail} />
            <div className="preview-info">
              <div className="preview-name" style={{ color: theme.accent }}>{SKINS[selectedSkin].name}</div>
              <div className="preview-sub">
                {unlockedSkins.includes(selectedSkin) ? (equippedSkin === selectedSkin ? "Currently equipped" : "Owned") : `${SKINS[selectedSkin].price} coins`}
              </div>
              <button className={`preview-action-btn ${equippedSkin === selectedSkin ? "equipped" : ""}`}
                style={{ borderColor: theme.accent, color: equippedSkin === selectedSkin ? theme.bg : theme.accent, background: equippedSkin === selectedSkin ? theme.accent : "transparent" }}
                onClick={() => handleSkin(selectedSkin)}>
                {equippedSkin === selectedSkin ? <><IconCheck size={13} color={theme.bg}/> EQUIPPED</> :
                 unlockedSkins.includes(selectedSkin) ? "EQUIP" :
                 <><IconCoin size={13} color={theme.accent}/> {SKINS[selectedSkin].price}</>}
              </button>
            </div>
          </motion.div>
        )}
        {tab === "trails" && (
          <motion.div className="preview-content" key={selectedTrail} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2 }}>
            <OrbPreviewCanvas skinId={activeSkin} trailId={selectedTrail} />
            <div className="preview-info">
              <div className="preview-name" style={{ color: theme.accent }}>{TRAILS[selectedTrail].name}</div>
              <div className="preview-sub">{TRAILS[selectedTrail].desc}</div>
              <button className={`preview-action-btn ${equippedTrail === selectedTrail ? "equipped" : ""}`}
                style={{ borderColor: theme.accent, color: equippedTrail === selectedTrail ? theme.bg : theme.accent, background: equippedTrail === selectedTrail ? theme.accent : "transparent" }}
                onClick={() => handleTrail(selectedTrail)}>
                {equippedTrail === selectedTrail ? <><IconCheck size={13} color={theme.bg}/> EQUIPPED</> :
                 unlockedTrails.includes(selectedTrail) ? "EQUIP" :
                 TRAILS[selectedTrail].price === 0 ? "FREE" :
                 <><IconCoin size={13} color={theme.accent}/> {TRAILS[selectedTrail].price}</>}
              </button>
            </div>
          </motion.div>
        )}
        {tab === "themes" && (
          <motion.div className="preview-content" key={selectedTheme} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2 }}>
            <div className="theme-big-preview" style={{ background: THEMES[selectedTheme].bg }}>
              <motion.div className="theme-preview-orb" style={{ background: `radial-gradient(circle at 35% 35%, #fff, ${THEMES[selectedTheme].accent})`, boxShadow: `0 0 30px ${THEMES[selectedTheme].accent}` }}
                animate={{ scale: [1, 1.1, 1], boxShadow: [`0 0 20px ${THEMES[selectedTheme].accent}`, `0 0 40px ${THEMES[selectedTheme].accent}`, `0 0 20px ${THEMES[selectedTheme].accent}`] }}
                transition={{ duration: 1.8, repeat: Infinity }} />
              <motion.div className="theme-preview-enemy" style={{ background: "#ff0033", boxShadow: "0 0 16px #ff0033" }}
                animate={{ x: [-15, 15, -15] }} transition={{ duration: 2, repeat: Infinity }} />
            </div>
            <div className="preview-info">
              <div className="preview-name" style={{ color: THEMES[selectedTheme].accent }}>{THEMES[selectedTheme].name}</div>
              <div className="preview-sub">{THEMES[selectedTheme].desc}</div>
              <button className={`preview-action-btn ${equippedTheme === selectedTheme ? "equipped" : ""}`}
                style={{ borderColor: THEMES[selectedTheme].accent, color: equippedTheme === selectedTheme ? THEMES[selectedTheme].bg : THEMES[selectedTheme].accent, background: equippedTheme === selectedTheme ? THEMES[selectedTheme].accent : "transparent" }}
                onClick={() => handleTheme(selectedTheme)}>
                {equippedTheme === selectedTheme ? <><IconCheck size={13} color={THEMES[selectedTheme].bg}/> ACTIVE</> :
                 unlockedThemes.includes(selectedTheme) ? "APPLY" :
                 THEMES[selectedTheme].price === 0 ? "FREE" :
                 <><IconCoin size={13} color={THEMES[selectedTheme].accent}/> {THEMES[selectedTheme].price}</>}
              </button>
            </div>
          </motion.div>
        )}
      </div>

      <div className="shop-tabs">
        {(["skins","trails","themes"] as Tab[]).map(t => (
          <motion.button key={t} className={`shop-tab ${tab === t ? "active" : ""}`}
            style={tab === t ? { color: theme.accent, borderBottomColor: theme.accent } : {}}
            onClick={() => setTab(t)} whileTap={{ scale: 0.95 }}>
            {t.toUpperCase()}
          </motion.button>
        ))}
      </div>

      {tab === "skins" && (
        <div className="shop-grid">
          {(Object.keys(SKINS) as SkinId[]).map((id, i) => {
            const skin = SKINS[id];
            const owned = unlockedSkins.includes(id);
            const equipped = equippedSkin === id;
            const selected = selectedSkin === id;
            const [c1, c2] = skin.gradient;
            return (
              <motion.div key={id} className={`shop-item ${equipped ? "equipped" : ""} ${selected ? "selected" : ""}`}
                style={selected ? { borderColor: theme.accent, boxShadow: `0 0 22px ${theme.accent}44` } : equipped ? { borderColor: theme.accent + "66" } : {}}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.025 }}
                onClick={() => { setSelectedSkin(id); if (owned) { handleSkin(id); } }}
                whileTap={{ scale: 0.93 }}>
                <div className="shop-orb-preview">
                  <motion.div className="shop-orb"
                    style={{ background: `radial-gradient(circle at 35% 35%, ${c1}, ${c2})`, boxShadow: `0 0 16px ${skin.glow}88` }}
                    animate={{ boxShadow: [`0 0 12px ${skin.glow}55`, `0 0 26px ${skin.glow}cc`, `0 0 12px ${skin.glow}55`] }}
                    transition={{ duration: 2, repeat: Infinity }} />
                </div>
                <div className="shop-item-name">{skin.name}</div>
                <div className={`shop-item-status ${equipped ? "equipped-text" : owned ? "owned-text" : "price-text"}`}
                  style={equipped ? { color: theme.accent } : {}}>
                  {equipped ? <><IconCheck size={10} color={theme.accent}/> ON</> :
                   owned ? "EQUIP" :
                   <><IconCoin size={10}/> {skin.price}</>}
                  {!owned && skin.price > 0 && <span className="lock-icon"><IconLock size={9}/></span>}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {tab === "trails" && (
        <div className="shop-grid">
          {(Object.keys(TRAILS) as TrailId[]).map((id, i) => {
            const trail = TRAILS[id];
            const owned = unlockedTrails.includes(id);
            const equipped = equippedTrail === id;
            const selected = selectedTrail === id;
            return (
              <motion.div key={id} className={`shop-item ${equipped ? "equipped" : ""} ${selected ? "selected" : ""}`}
                style={selected ? { borderColor: theme.accent, boxShadow: `0 0 22px ${theme.accent}44` } : equipped ? { borderColor: theme.accent + "66" } : {}}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                onClick={() => { setSelectedTrail(id); if (owned) handleTrail(id); }}
                whileTap={{ scale: 0.93 }}>
                <div className="shop-trail-preview">
                  {trailIcons[id] ?? <span style={{ fontSize: 28, opacity: 0.5 }}>?</span>}
                </div>
                <div className="shop-item-name">{trail.name}</div>
                <div className="shop-trail-desc">{trail.desc}</div>
                <div className={`shop-item-status ${equipped ? "equipped-text" : owned ? "owned-text" : "price-text"}`}
                  style={equipped ? { color: theme.accent } : {}}>
                  {equipped ? <><IconCheck size={10} color={theme.accent}/> ON</> :
                   owned ? "EQUIP" :
                   trail.price === 0 ? "FREE" :
                   <><IconCoin size={10}/> {trail.price}</>}
                  {!owned && trail.price > 0 && <span className="lock-icon"><IconLock size={9}/></span>}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {tab === "themes" && (
        <div className="shop-grid shop-grid-2">
          {(Object.keys(THEMES) as ThemeId[]).map((id, i) => {
            const t = THEMES[id];
            const owned = unlockedThemes.includes(id);
            const equipped = equippedTheme === id;
            const selected = selectedTheme === id;
            return (
              <motion.div key={id} className={`shop-item theme-item ${equipped ? "equipped" : ""} ${selected ? "selected" : ""}`}
                style={{ background: t.bg, borderColor: selected ? t.accent : equipped ? t.accent + "66" : "rgba(255,255,255,0.08)", boxShadow: selected ? `0 0 24px ${t.accent}55` : "none" }}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                onClick={() => { setSelectedTheme(id); if (owned) handleTheme(id); }}
                whileTap={{ scale: 0.93 }}>
                <div className="theme-preview">
                  <motion.div className="theme-dot" style={{ background: t.accent, boxShadow: `0 0 14px ${t.accent}` }}
                    animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 2, repeat: Infinity }} />
                  <div className="theme-dot small" style={{ background: "#ff0033" }} />
                  <div className="theme-dot small" style={{ background: t.hud + "88" }} />
                </div>
                <div className="shop-item-name" style={{ color: t.accent }}>{t.name}</div>
                <div className="shop-trail-desc" style={{ color: "rgba(255,255,255,0.45)" }}>{t.desc}</div>
                <div className={`shop-item-status ${equipped ? "equipped-text" : owned ? "owned-text" : "price-text"}`} style={equipped ? { color: t.accent } : {}}>
                  {equipped ? <><IconCheck size={10} color={t.accent}/> ACTIVE</> :
                   owned ? "APPLY" :
                   t.price === 0 ? "FREE" :
                   <><IconCoin size={10}/> {t.price}</>}
                  {!owned && t.price > 0 && <span className="lock-icon"><IconLock size={9}/></span>}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {notification && (
          <motion.div className="shop-notification" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {notification}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
