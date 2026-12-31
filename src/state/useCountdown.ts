import { useEffect, useRef, useState } from 'react';
import { tick, type TimerState } from '../logic/timer';

/**
 * Counts down by wall-clock deltas; does not advance while paused or the tab is hidden.
 * Remount the consuming component (change its `key`) to restart with a new total.
 */
export function useCountdown(totalSeconds: number, paused: boolean, onExpire: () => void): TimerState {
  const [t, setT] = useState<TimerState>({ remaining: totalSeconds, total: totalSeconds });
  const expire = useRef(onExpire);
  const fired = useRef(false);

  useEffect(() => {
    expire.current = onExpire;
  });

  useEffect(() => {
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      const hidden = typeof document !== 'undefined' && document.hidden;
      setT((cur) => tick(cur, Math.min(dt, 1), paused || hidden));
    }, 250);
    return () => clearInterval(id);
  }, [paused]);

  useEffect(() => {
    if (t.remaining <= 0 && !fired.current) {
      fired.current = true;
      expire.current();
    }
  }, [t.remaining]);

  return t;
}
