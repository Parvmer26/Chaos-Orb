import { motion } from "framer-motion";
import { useState } from "react";
import { useGameStore, SKINS, TRAILS, type SkinId, type TrailId } from "../store";
import type { GameScreen } from "../game/types";
import { Audio } from "../game/audioEngine";

interface ShopScreenProps {
  onNavigate: (screen: GameScreen) => void;
}

type Tab = "skins" | "trails";

const SKIN_COLORS: Record<SkinId, string[]> = {
  default: ["#00d4ff", "#0088ff"],
  ice: ["#a8e6ff", "#e0f7ff"],
  fire: ["#ff6a00", "#ff0000"],
  ghost: ["#ffffff", "#ccccff"],
  galaxy: ["#9b59b6", "#e056ff"],
  gold: ["#ffd700", "#ffb347"],
};

export default function ShopScreen({ onNavigate }: ShopScreenProps) {
  const {
    coins,
    unlockedSkins,
    equippedSkin,
    unlockedTrails,
    equippedTrail,
    equipSkin,
    equipTrail,
    spendCoins,
    unlockSkin,
    unlockTrail,
  } = useGameStore();
  const [tab, setTab] = useState<Tab>("skins");
  const [notification, setNotification] = useState<string | null>(null);

  function showNotif(msg: string) {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2000);
  }

  function handleBuySkin(id: SkinId) {
    const skin = SKINS[id];
    if (unlockedSkins.includes(id)) {
      equipSkin(id);
      Audio.menuClick();
      showNotif(`Equipped ${skin.name}!`);
    } else {
      if (spendCoins(skin.price)) {
        unlockSkin(id);
        equipSkin(id);
        Audio.shopBuy();
        showNotif(`Unlocked ${skin.name}!`);
      } else {
        Audio.warning();
        showNotif("Not enough coins 😭");
      }
    }
  }

  function handleBuyTrail(id: TrailId) {
    const trail = TRAILS[id];
    if (unlockedTrails.includes(id)) {
      equipTrail(id);
      Audio.menuClick();
      showNotif(`Equipped ${trail.name} trail!`);
    } else {
      if (spendCoins(trail.price)) {
        unlockTrail(id);
        equipTrail(id);
        Audio.shopBuy();
        showNotif(`Unlocked ${trail.name} trail!`);
      } else {
        Audio.warning();
        showNotif("Not enough coins 😭");
      }
    }
  }

  return (
    <div className="shop-screen">
      <div className="shop-header">
        <motion.button
          className="btn-back"
          onClick={() => { Audio.menuClick(); onNavigate("menu"); }}
          whileTap={{ scale: 0.95 }}
        >
          ← BACK
        </motion.button>
        <h2 className="shop-title">SHOP</h2>
        <div className="shop-coins">⬡ {coins}</div>
      </div>

      <div className="shop-tabs">
        {(["skins", "trails"] as Tab[]).map((t) => (
          <motion.button
            key={t}
            className={`shop-tab ${tab === t ? "active" : ""}`}
            onClick={() => setTab(t)}
            whileTap={{ scale: 0.95 }}
          >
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
            const colors = SKIN_COLORS[id];

            return (
              <motion.div
                key={id}
                className={`shop-item ${equipped ? "equipped" : ""} ${owned ? "owned" : ""}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => handleBuySkin(id)}
                whileTap={{ scale: 0.95 }}
              >
                <div className="shop-orb-preview">
                  <motion.div
                    className="shop-orb"
                    style={{
                      background: `radial-gradient(circle at 35% 35%, ${colors[0]}, ${colors[1]})`,
                      boxShadow: `0 0 20px ${colors[0]}88, 0 0 40px ${colors[0]}44`,
                    }}
                    animate={{
                      boxShadow: [
                        `0 0 15px ${colors[0]}88`,
                        `0 0 30px ${colors[0]}cc`,
                        `0 0 15px ${colors[0]}88`,
                      ],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </div>
                <div className="shop-item-name">{skin.name}</div>
                <div className={`shop-item-status ${equipped ? "equipped-text" : owned ? "owned-text" : "price-text"}`}>
                  {equipped ? "✓ EQUIPPED" : owned ? "TAP TO EQUIP" : `⬡ ${skin.price}`}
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
              <motion.div
                key={id}
                className={`shop-item ${equipped ? "equipped" : ""} ${owned ? "owned" : ""}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => handleBuyTrail(id)}
                whileTap={{ scale: 0.95 }}
              >
                <div className="shop-trail-preview">
                  {id === "none" && <span style={{ color: "#555", fontSize: 24 }}>✕</span>}
                  {id === "sparkle" && <span style={{ fontSize: 24 }}>✨</span>}
                  {id === "comet" && <span style={{ fontSize: 24 }}>☄️</span>}
                  {id === "rainbow" && <span style={{ fontSize: 24 }}>🌈</span>}
                  {id === "smoke" && <span style={{ fontSize: 24 }}>💨</span>}
                </div>
                <div className="shop-item-name">{trail.name}</div>
                <div className={`shop-item-status ${equipped ? "equipped-text" : owned ? "owned-text" : "price-text"}`}>
                  {equipped ? "✓ EQUIPPED" : owned ? "TAP TO EQUIP" : trail.price === 0 ? "FREE" : `⬡ ${trail.price}`}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {notification && (
        <motion.div
          className="shop-notification"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          {notification}
        </motion.div>
      )}
    </div>
  );
}
