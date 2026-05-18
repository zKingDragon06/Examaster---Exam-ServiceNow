import { useState, useEffect, useRef, useCallback } from "react";

/**
 * Countdown timer hook.
 * @param {number} totalSeconds - Time limit in seconds
 * @param {Function} onExpire - Callback when timer reaches 0
 */
export function useTimer(totalSeconds, onExpire) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  const start = useCallback(() => setRunning(true), []);
  const pause = useCallback(() => setRunning(false), []);
  const reset = useCallback(() => { setElapsed(0); setRunning(false); }, []);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setElapsed((e) => {
        const next = e + 1;
        if (next >= totalSeconds) {
          clearInterval(intervalRef.current);
          setRunning(false);
          onExpire?.();
          return totalSeconds;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running, totalSeconds, onExpire]);

  const remaining = Math.max(0, totalSeconds - elapsed);
  const pct = (elapsed / totalSeconds) * 100;

  const format = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return {
    elapsed,
    remaining,
    pct,
    formatted: format(remaining),
    isWarning: remaining <= 300, // last 5 min
    isDanger: remaining <= 60,
    start,
    pause,
    reset,
  };
}
