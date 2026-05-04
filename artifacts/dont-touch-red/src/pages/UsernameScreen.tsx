import { useState } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "../store";
import { Audio } from "../game/audioEngine";

interface UsernameScreenProps {
  onDone: () => void;
}

const SUGGESTIONS = ["ShadowOrb", "NeonGhost", "RedAvoid", "ChaosKing", "VoidRunner", "XenoPulse"];

export default function UsernameScreen({ onDone }: UsernameScreenProps) {
  const { setUsername } = useGameStore();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [suggestion] = useState(() => SUGGESTIONS[Math.floor(Math.random() * SUGGESTIONS.length)]);

  function handleSubmit() {
    const trimmed = name.trim();
    if (!trimmed) { setError("Enter a name first"); return; }
    if (trimmed.length < 2) { setError("Too short (min 2 chars)"); return; }
    if (trimmed.length > 16) { setError("Too long (max 16 chars)"); return; }
    Audio.shopBuy();
    setUsername(trimmed);
    onDone();
  }

  function handleSuggestion() {
    setName(suggestion);
    setError("");
  }

  return (
    <div className="username-screen">
      <div className="username-bg-glow" />

      <motion.div
        className="username-card"
        initial={{ opacity: 0, scale: 0.85, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.1 }}
      >
        <motion.div
          className="username-icon"
          animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <svg width="56" height="56" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r="22" fill="none" stroke="#00d4ff" strokeWidth="2" opacity="0.4"/>
            <circle cx="28" cy="28" r="14" fill="url(#ug)" />
            <defs>
              <radialGradient id="ug" cx="35%" cy="35%">
                <stop offset="0%" stopColor="#ffffff"/>
                <stop offset="50%" stopColor="#00d4ff"/>
                <stop offset="100%" stopColor="#0044aa"/>
              </radialGradient>
            </defs>
          </svg>
        </motion.div>

        <h2 className="username-title">CHOOSE YOUR CODENAME</h2>
        <p className="username-sub">This is how you'll appear on the leaderboard</p>

        <div className="username-input-wrap">
          <input
            className="username-input"
            type="text"
            placeholder={suggestion}
            value={name}
            maxLength={16}
            onChange={(e) => { setName(e.target.value); setError(""); }}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            autoFocus
          />
          <div className="username-input-count">{name.length}/16</div>
        </div>

        {error && (
          <motion.div
            className="username-error"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {error}
          </motion.div>
        )}

        <button className="username-suggest" onClick={handleSuggestion}>
          Try "{suggestion}"
        </button>

        <motion.button
          className="btn-play username-confirm"
          onClick={handleSubmit}
          whileTap={{ scale: 0.96 }}
        >
          LET'S GO →
        </motion.button>
      </motion.div>
    </div>
  );
}
