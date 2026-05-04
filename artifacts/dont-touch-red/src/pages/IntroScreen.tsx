import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Audio } from "../game/audioEngine";

interface IntroScreenProps {
  onDone: () => void;
}

type Phase = "black" | "warning" | "slam1" | "slam2" | "slam3" | "flash" | "hold" | "out";

const PHASE_TIMES: [Phase, number][] = [
  ["warning", 300],
  ["slam1",   900],
  ["slam2",   1500],
  ["slam3",   2100],
  ["flash",   2700],
  ["hold",    3100],
  ["out",     3900],
];

export default function IntroScreen({ onDone }: IntroScreenProps) {
  const [phase, setPhase] = useState<Phase>("black");
  const hasPlayedAudio = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    // Play impostor-style audio on first interaction or immediately
    const playAudio = () => {
      if (!hasPlayedAudio.current) {
        hasPlayedAudio.current = true;
        Audio.introStinger();
      }
    };
    // Try immediate, fallback to interaction
    setTimeout(playAudio, 50);
    document.addEventListener("touchstart", playAudio, { once: true });
    document.addEventListener("mousedown", playAudio, { once: true });

    const timers = PHASE_TIMES.map(([p, delay]) => setTimeout(() => setPhase(p), delay));
    timers.push(setTimeout(onDone, 4400));
    return () => {
      timers.forEach(clearTimeout);
      document.removeEventListener("touchstart", playAudio);
      document.removeEventListener("mousedown", playAudio);
    };
  }, [onDone]);

  // Scanline/noise canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let t = 0;
    function draw() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Scanlines
      for (let y = 0; y < canvas.height; y += 4) {
        ctx.fillStyle = `rgba(0,0,0,${0.08 + 0.04 * Math.sin(y * 0.1 + t)})`;
        ctx.fillRect(0, y, canvas.width, 1.5);
      }
      // Random noise pixels
      for (let i = 0; i < 80; i++) {
        ctx.fillStyle = `rgba(255,0,51,${Math.random() * 0.08})`;
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
      }
      t += 0.05;
      animRef.current = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  const isAfter = (p: Phase, target: Phase) => {
    const order: Phase[] = ["black","warning","slam1","slam2","slam3","flash","hold","out"];
    return order.indexOf(p) >= order.indexOf(target);
  };

  return (
    <motion.div
      className="intro-root"
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === "out" ? 0 : 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Noise overlay */}
      <canvas ref={canvasRef} className="intro-noise-canvas" />

      {/* Red vignette */}
      <AnimatePresence>
        {isAfter(phase, "warning") && (
          <motion.div
            className="intro-vignette"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.85, 0.5, 1, 0.65] }}
            transition={{ duration: 0.7, times: [0, 0.2, 0.4, 0.6, 1] }}
          />
        )}
      </AnimatePresence>

      {/* Horizontal sweep line */}
      <AnimatePresence>
        {phase === "warning" && (
          <motion.div
            className="intro-sweep"
            initial={{ scaleY: 0, y: "-50%" }}
            animate={{ y: "200%" }}
            transition={{ duration: 0.5, ease: "easeIn" }}
          />
        )}
      </AnimatePresence>

      {/* Centre glitch bars */}
      {isAfter(phase, "slam3") && phase !== "out" && (
        <div className="intro-glitch-bars">
          {[...Array(3)].map((_, i) => (
            <motion.div key={i} className="intro-glitch-bar"
              style={{ top: `${20 + i * 30}%` }}
              animate={{ scaleX: [0, 1, 0.4, 0], opacity: [1, 0.6, 0.8, 0] }}
              transition={{ duration: 0.35, delay: i * 0.07, repeat: 3, repeatDelay: 0.6 }}
            />
          ))}
        </div>
      )}

      {/* Main text */}
      <div className="intro-content">

        {/* SYSTEM ALERT */}
        <AnimatePresence>
          {isAfter(phase, "warning") && !isAfter(phase, "out") && (
            <motion.div className="intro-label"
              initial={{ opacity: 0, letterSpacing: "0.8em" }}
              animate={{ opacity: [0, 1, 0.7, 1], letterSpacing: "0.25em" }}
              transition={{ duration: 0.5 }}>
              ▲ IMPOSTOR DETECTED ▲
            </motion.div>
          )}
        </AnimatePresence>

        {/* DON'T */}
        <AnimatePresence>
          {isAfter(phase, "slam1") && (
            <motion.div className="intro-word intro-dont"
              initial={{ opacity: 0, y: -100, scale: 1.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 450, damping: 18 }}>
              DON'T
            </motion.div>
          )}
        </AnimatePresence>

        {/* TOUCH */}
        <AnimatePresence>
          {isAfter(phase, "slam2") && (
            <motion.div className="intro-word intro-touch"
              initial={{ opacity: 0, x: -150, scale: 1.4 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 16 }}>
              TOUCH
            </motion.div>
          )}
        </AnimatePresence>

        {/* RED — main impostor reveal */}
        <AnimatePresence>
          {isAfter(phase, "slam3") && (
            <motion.div className="intro-word intro-red"
              initial={{ opacity: 0, scale: 4, y: 60, filter: "blur(20px)" }}
              animate={{
                opacity: 1, scale: [4, 0.85, 1.06, 1], y: [60, 0, 0, 0],
                filter: ["blur(20px)", "blur(0px)", "blur(0px)", "blur(0px)"],
              }}
              transition={{ duration: 0.5, times: [0, 0.45, 0.7, 1] }}>
              <motion.span
                animate={{ textShadow: ["0 0 40px #ff0033,0 0 80px #ff0033","0 0 70px #ff0033,0 0 130px #ff003388","0 0 40px #ff0033,0 0 80px #ff0033"] }}
                transition={{ duration: 1.4, repeat: Infinity }}>
                RED
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtitle */}
        <AnimatePresence>
          {isAfter(phase, "hold") && (
            <motion.div className="intro-subtitle"
              initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} transition={{ duration: 0.3 }}>
              or whatever color is dangerous rn
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Red flash on slam */}
      <AnimatePresence>
        {phase === "flash" && (
          <motion.div className="intro-flash"
            initial={{ opacity: 0.95 }} animate={{ opacity: 0 }} transition={{ duration: 0.45 }} />
        )}
      </AnimatePresence>

      {/* Subtle corner text like Among Us */}
      {isAfter(phase, "slam3") && (
        <motion.div className="intro-corner-text"
          initial={{ opacity: 0 }} animate={{ opacity: 0.35 }} transition={{ delay: 0.3 }}>
          THE COLOR IS THE ENEMY
        </motion.div>
      )}
    </motion.div>
  );
}
