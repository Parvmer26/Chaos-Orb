import { useRef, useEffect, useCallback } from "react";

interface JoystickProps {
  onMove: (dx: number, dy: number) => void;
  onRelease: () => void;
  size?: number;
  thumbSize?: number;
}

export default function Joystick({
  onMove,
  onRelease,
  size = 110,
  thumbSize = 44,
}: JoystickProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(false);
  const touchIdRef = useRef<number | null>(null);
  const basePosRef = useRef({ x: 0, y: 0 });
  const maxDist = size / 2 - thumbSize / 2 - 4;

  const updateThumb = useCallback((cx: number, cy: number) => {
    const { x: bx, y: by } = basePosRef.current;
    let dx = cx - bx;
    let dy = cy - by;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > maxDist) {
      dx = (dx / dist) * maxDist;
      dy = (dy / dist) * maxDist;
    }
    if (thumbRef.current) {
      thumbRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    onMove(dx / maxDist, dy / maxDist);
  }, [maxDist, onMove]);

  const resetThumb = useCallback(() => {
    if (thumbRef.current) {
      thumbRef.current.style.transform = "translate(0px, 0px)";
    }
    onRelease();
    activeRef.current = false;
    touchIdRef.current = null;
  }, [onRelease]);

  useEffect(() => {
    const base = baseRef.current;
    if (!base) return;

    function getCenter() {
      const r = base!.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    function onTouchStart(e: TouchEvent) {
      e.preventDefault();
      if (activeRef.current) return;
      const t = e.changedTouches[0];
      touchIdRef.current = t.identifier;
      activeRef.current = true;
      basePosRef.current = getCenter();
      updateThumb(t.clientX, t.clientY);
    }

    function onTouchMove(e: TouchEvent) {
      e.preventDefault();
      if (!activeRef.current) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === touchIdRef.current) {
          updateThumb(t.clientX, t.clientY);
        }
      }
    }

    function onTouchEnd(e: TouchEvent) {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchIdRef.current) {
          resetThumb();
        }
      }
    }

    function onMouseDown(e: MouseEvent) {
      e.preventDefault();
      activeRef.current = true;
      basePosRef.current = getCenter();
      updateThumb(e.clientX, e.clientY);
    }

    function onMouseMove(e: MouseEvent) {
      if (!activeRef.current) return;
      updateThumb(e.clientX, e.clientY);
    }

    function onMouseUp() {
      if (activeRef.current) resetThumb();
    }

    base.addEventListener("touchstart", onTouchStart, { passive: false });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    base.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      base.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      base.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [updateThumb, resetThumb]);

  return (
    <div
      ref={baseRef}
      className="joystick-base"
      style={{ width: size, height: size }}
    >
      <div
        ref={thumbRef}
        className="joystick-thumb"
        style={{ width: thumbSize, height: thumbSize }}
      />
    </div>
  );
}
