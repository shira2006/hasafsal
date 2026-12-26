import { useEffect, useRef, useState } from "react";

interface Options {
  /** The result turns true only after the flag stayed true this long (so a loading indicator does not flash) */
  showAfterMs?: number;
  /** Once true, the result stays true at least this long after it appeared (so an animation can finish) */
  minimumVisibleMs?: number;
}

/**
 * A flag that is calmer than the one it follows: it appears late (`showAfterMs`) and leaves late (`minimumVisibleMs`).
 * Used for the "loading benches" pill: nothing for a fast load, and a slow one never disappears mid-animation.
 */
export function useTimedFlag(flag: boolean, { showAfterMs = 0, minimumVisibleMs = 0 }: Options = {}): boolean {
  const [isShown, setIsShown] = useState(false);
  const shownAtRef = useRef(0);

  useEffect(() => {
    if (flag && !isShown) {
      const show = () => {
        shownAtRef.current = Date.now();
        setIsShown(true);
      };
      if (showAfterMs <= 0) return show();
      const timer = setTimeout(show, showAfterMs);
      return () => clearTimeout(timer);
    }
    if (!flag && isShown) {
      const waitMs = minimumVisibleMs - (Date.now() - shownAtRef.current);
      if (waitMs <= 0) return setIsShown(false);
      const timer = setTimeout(() => setIsShown(false), waitMs);
      return () => clearTimeout(timer);
    }
  }, [flag, isShown, showAfterMs, minimumVisibleMs]);

  return isShown;
}
