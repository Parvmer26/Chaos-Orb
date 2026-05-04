import { useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import MainMenu from "./pages/MainMenu";
import ShopScreen from "./pages/ShopScreen";
import GameOver from "./pages/GameOver";
import GameCanvas from "./game/GameCanvas";
import IntroScreen from "./pages/IntroScreen";
import UsernameScreen from "./pages/UsernameScreen";
import type { GameScreen } from "./game/types";
import { useGameStore } from "./store";

export default function App() {
  const { username, hasSeenIntro, markIntroSeen } = useGameStore();

  const getInitialScreen = (): "intro" | "username" | GameScreen => {
    if (!hasSeenIntro) return "intro";
    if (!username) return "username";
    return "menu";
  };

  const [screen, setScreen] = useState<"intro" | "username" | GameScreen>(getInitialScreen);
  const [gameKey, setGameKey] = useState(0);
  const [lastScore, setLastScore] = useState(0);
  const [lastCoins, setLastCoins] = useState(0);
  const { highScore, claimDailyReward } = useGameStore();
  const [dailyRewardAmount, setDailyRewardAmount] = useState(0);

  const handleIntroDone = useCallback(() => {
    markIntroSeen();
    if (!username) setScreen("username");
    else setScreen("menu");
  }, [markIntroSeen, username]);

  const handleUsernameDone = useCallback(() => {
    setScreen("menu");
  }, []);

  const handleDeath = useCallback((score: number, coins: number) => {
    setLastScore(score);
    setLastCoins(coins);
    setScreen("gameover");
  }, []);

  const handleRestart = useCallback(() => {
    setGameKey((k) => k + 1);
    setScreen("game");
  }, []);

  const handleNavigate = useCallback((s: GameScreen) => {
    setScreen(s);
    if (s === "game") setGameKey((k) => k + 1);
  }, []);

  const handleDailyRewardClaim = useCallback(() => {
    const amount = claimDailyReward();
    setDailyRewardAmount(amount);
  }, [claimDailyReward]);

  return (
    <div className="app-root">
      <AnimatePresence mode="wait">
        {screen === "intro" && (
          <motion.div key="intro" className="screen-wrap" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <IntroScreen onDone={handleIntroDone} />
          </motion.div>
        )}

        {screen === "username" && (
          <motion.div key="username" className="screen-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <UsernameScreen onDone={handleUsernameDone} />
          </motion.div>
        )}

        {screen === "menu" && (
          <motion.div key="menu" className="screen-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}>
            <MainMenu onNavigate={handleNavigate} dailyRewardAmount={dailyRewardAmount} onDailyRewardClaim={handleDailyRewardClaim} />
          </motion.div>
        )}

        {screen === "game" && (
          <motion.div key={`game-${gameKey}`} className="screen-wrap" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <GameCanvas key={gameKey} onDeath={handleDeath} />
          </motion.div>
        )}

        {screen === "gameover" && (
          <motion.div key="gameover" className="screen-wrap" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, type: "spring" }}>
            <GameOver score={lastScore} highScore={highScore} coinsEarned={lastCoins} onNavigate={handleNavigate} onRestart={handleRestart} />
          </motion.div>
        )}

        {screen === "shop" && (
          <motion.div key="shop" className="screen-wrap" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ duration: 0.2 }}>
            <ShopScreen onNavigate={handleNavigate} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
