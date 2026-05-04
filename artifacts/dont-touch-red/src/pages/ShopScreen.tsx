import { motion } from "framer-motion";
import { useState } from "react";
import { useGameStore, SKINS, TRAILS, THEMES, type SkinId, type TrailId, type ThemeId } from "../store";
import type { GameScreen } from "../game/types";
import { Audio } from "../game/audioEngine";

interface ShopScreenProps {
  onNavigate: (screen: GameScreen) => void;
}

type Tab = "skins" | "trails" | "themes";

export default function ShopScreen({ onNavigate }: ShopScreenProps) {
  const {
    coins, unlockedSkins, equippedSkin, unlockedTrails, equippedTrail,
    unlockedThemes, equippedTheme, equipSkin, equipTrail, equipTheme,
    spendCoins, unlockSkin, unlockTrail, unlockTheme,
  } = useGameStore();
  const [tab, setTab] = useState<Tab>("skins");
  const [notification, setNotification] = useState<string | null>(null);

  const theme = THEMES[equippedTheme];

  function showNotif(msg: string) {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2200);
  }

  function handleSkin(id: SkinId) {
    const skin = SKINS[id];
    if (unlockedSkins.includes(id)) { equipSkin(id); Audio.menuClick(); showNotif(`Equipped ${skin.name}!`); }
    else if (spendCoins(skin.price)) { unlockSkin(id); equipSkin(id); Audio.shopBuy(); showNotif(`Unlocked ${skin.name}!`); }
    else { Audio.warning(); showNotif("Not enough coins 😭"); }
  }

  function handleTrail(id: TrailId) {
    const trail = TRAILS[id];
    if (unlockedTrails.includes(id)) { equipTrail(id); Audio.menuClick(); showNotif(`Equipped ${trail.name}!`); }
    else if (spendCoins(trail.price)) { unlockTrail(id); equipTrail(id); Audio.shopBuy(); showNotif(`Unlocked ${trail.name}!`); }
    else { Audio.warning(); showNotif("Not enough coins 😭"); }
  }

  function handleTheme(id: ThemeId) {
    const t = THEMES[id];
    if (unlockedThemes.includes(id)) { equipTheme(id); Audio.menuClick(); showNotif(`Theme: ${t.name}!`); }
    else if (spendCoins(t.price)) { unlockTheme(id); equipTheme(id); Audio.shopBuy(); showNotif(`Unlocked ${t.name}!`); }
    else { Audio.warning(); showNotif("Not enough coins 😭"); }
  }

  return (
    <div className="shop-screen" style={{ background: theme.bg }}>
      <div className="shop-header">
        <motion.button className="btn-back" onClick={() => { Audio.menuClick(); onNavigate("menu"); }} whileTap={{ scale: 0.95 }}>← BACK</motion.button>
        <h2 className="shop-title" style={{ color: theme.accent }}>SHOP</h2>
        <div className="shop-coins">⬡ {coins}</div>
      </div>

      <div className="shop-tabs">
        {(["skins","trails","themes"] as Tab[]).map((t) => (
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
            const [c1, c2] = skin.gradient;
            return (
              <motion.div key={id} className={`shop-item ${equipped ? "equipped" : ""} ${owned ? "owned" : ""}`}
                style={equipped ? { borderColor: theme.accent, boxShadow: `0 0 20px ${theme.accent}33` } : {}}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                onClick={() => handleSkin(id)} whileTap={{ scale: 0.94 }}>
                <div className="shop-orb-preview">
                  <motion.div className="shop-orb"
                    style={{ background: `radial-gradient(circle at 35% 35%, ${c1}, ${c2})`, boxShadow: `0 0 18px ${skin.glow}88, 0 0 36px ${skin.glow}33` }}
                    animate={{ boxShadow: [`0 0 14px ${skin.glow}66`, `0 0 28px ${skin.glow}cc`, `0 0 14px ${skin.glow}66`] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </div>
                <div className="shop-item-name">{skin.name}</div>
                <div className={`shop-item-status ${equipped ? "equipped-text" : owned ? "owned-text" : "price-text"}`} style={equipped ? { color: theme.accent } : {}}>
                  {equipped ? "✓ ON" : owned ? "EQUIP" : `⬡ ${skin.price}`}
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
            return (
              <motion.div key={id} className={`shop-item ${equipped ? "equipped" : ""} ${owned ? "owned" : ""}`}
                style={equipped ? { borderColor: theme.accent, boxShadow: `0 0 20px ${theme.accent}33` } : {}}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                onClick={() => handleTrail(id)} whileTap={{ scale: 0.94 }}>
                <div className="shop-trail-preview">
                  <span style={{ fontSize: 30 }}>{trail.emoji}</span>
                </div>
                <div className="shop-item-name">{trail.name}</div>
                <div className="shop-trail-desc">{trail.desc}</div>
                <div className={`shop-item-status ${equipped ? "equipped-text" : owned ? "owned-text" : "price-text"}`} style={equipped ? { color: theme.accent } : {}}>
                  {equipped ? "✓ ON" : owned ? "EQUIP" : trail.price === 0 ? "FREE" : `⬡ ${trail.price}`}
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
            return (
              <motion.div key={id} className={`shop-item theme-item ${equipped ? "equipped" : ""} ${owned ? "owned" : ""}`}
                style={{ background: t.bg, borderColor: equipped ? t.accent : "rgba(255,255,255,0.1)", boxShadow: equipped ? `0 0 24px ${t.accent}44` : "none" }}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                onClick={() => handleTheme(id)} whileTap={{ scale: 0.94 }}>
                <div className="theme-preview">
                  <div className="theme-dot" style={{ background: t.accent, boxShadow: `0 0 14px ${t.accent}` }} />
                  <div className="theme-dot small" style={{ background: "#ff0033", boxShadow: "0 0 8px #ff0033" }} />
                  <div className="theme-dot small" style={{ background: t.hud + "88" }} />
                </div>
                <div className="shop-item-name" style={{ color: t.accent }}>{t.name}</div>
                <div className="shop-trail-desc" style={{ color: "rgba(255,255,255,0.5)" }}>{t.desc}</div>
                <div className={`shop-item-status ${equipped ? "equipped-text" : owned ? "owned-text" : "price-text"}`} style={equipped ? { color: t.accent } : {}}>
                  {equipped ? "✓ ACTIVE" : owned ? "APPLY" : t.price === 0 ? "FREE" : `⬡ ${t.price}`}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {notification && (
        <motion.div className="shop-notification" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {notification}
        </motion.div>
      )}
    </div>
  );
}
