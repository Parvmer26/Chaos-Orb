import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface IntroScreenProps {
  onDone: () => void;
}

type Phase = "black" | "warning" | "slam1" | "slam2" | "slam3" | "flash" | "hold" | "out";

export default function IntroScreen({ onDone }: IntroScreenProps) {
  const [phase, setPhase] = useState<Phase>("black");

  useEffect(() => {
    const seq: [Phase, number][] = [
      ["warning", 400],
      ["slam1",   900],
      ["slam2",   1500],
      ["slam3",   2100],
      ["flash",   2700],
      ["hold",    3100],
      ["out",     3900],
    ];

    const timers: ReturnType<typeof setTimeout>[] = [];
    seq.forEach(([p, delay]) => {
      timers.push(setTimeout(() => setPhase(p), delay));
    });
    timers.push(setTimeout(onDone, 4400));
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  const isAfter = (p: Phase, target: Phase) => {
    const order: Phase[] = ["black", "warning", "slam1", "slam2", "slam3", "flash", "hold", "out"];
    return order.indexOf(p) >= order.indexOf(target);
  };

  return (
    <motion.div
      className="intro-root"
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === "out" ? 0 : 1 }}
      transition={{ duration: 0.5 }}
      onAnimationComplete={() => { if (phase === "out") onDone(); }}
    >
      {/* Animated red vignette */}
      <AnimatePresence>
        {isAfter(phase, "warning") && (
          <motion.div
            className="intro-vignette"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.8, 0.5, 0.9, 0.6] }}
            transition={{ duration: 0.6, times: [0, 0.2, 0.4, 0.6, 1] }}
          />
        )}
      </AnimatePresence>

      {/* Scan lines */}
      {isAfter(phase, "warning") && (
        <div className="intro-scanlines" />
      )}

      {/* Red horizontal sweep line */}
      <AnimatePresence>
        {phase === "warning" && (
          <motion.div
            className="intro-sweep"
            initial={{ scaleY: 0, y: "-100%" }}
            animate={{ scaleY: 1, y: "200%" }}
            transition={{ duration: 0.4, ease: "easeIn" }}
          />
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="intro-content">

        {/* SYSTEM ALERT label */}
        <AnimatePresence>
          {isAfter(phase, "warning") && !isAfter(phase, "out") && (
            <motion.div
              className="intro-label"
              initial={{ opacity: 0, letterSpacing: "0.8em" }}
              animate={{ opacity: [0, 1, 0.7, 1], letterSpacing: "0.3em" }}
              transition={{ duration: 0.4 }}
            >
              ⚠ SYSTEM ALERT ⚠
            </motion.div>
          )}
        </AnimatePresence>

        {/* DON'T */}
        <AnimatePresence>
          {isAfter(phase, "slam1") && (
            <motion.div
              className="intro-word intro-dont"
              initial={{ opacity: 0, y: -80, scale: 1.6 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
            >
              DON'T
            </motion.div>
          )}
        </AnimatePresence>

        {/* TOUCH */}
        <AnimatePresence>
          {isAfter(phase, "slam2") && (
            <motion.div
              className="intro-word intro-touch"
              initial={{ opacity: 0, x: -120, scale: 1.4 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 350, damping: 16 }}
            >
              TOUCH
            </motion.div>
          )}
        </AnimatePresence>

        {/* RED */}
        <AnimatePresence>
          {isAfter(phase, "slam3") && (
            <motion.div
              className="intro-word intro-red"
              initial={{ opacity: 0, scale: 3, y: 40 }}
              animate={{
                opacity: 1,
                scale: [3, 0.9, 1.05, 1],
                y: [40, 0, 0, 0],
              }}
              transition={{ duration: 0.45, times: [0, 0.5, 0.75, 1] }}
            >
              RED
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtitle */}
        <AnimatePresence>
          {isAfter(phase, "hold") && (
            <motion.div
              className="intro-subtitle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              transition={{ duration: 0.3 }}
            >
              or whatever color is dangerous rn
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Full flash on RED slam */}
      <AnimatePresence>
        {phase === "flash" && (
          <motion.div
            className="intro-flash"
            initial={{ opacity: 0.9 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
