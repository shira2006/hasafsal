import { useEffect, useRef, useState } from "react";

/**
 * True while `flag` is true. Once `flag` turns off, stays true until at least `minimumMs`
 * have passed since it first appeared, so an animation has time to finish.
 */
export function useMinimumVisibleTime(flag: boolean, minimumMs: number): boolean {
  const [isVisible, setIsVisible] = useState(false);
  const shownAtRef = useRef(0);

  useEffect(() => {
    if (flag) {
      if (!isVisible) {
        shownAtRef.current = Date.now();
        setIsVisible(true);
      }
      return;
    }
    if (!isVisible) return;

    const elapsedMs = Date.now() - shownAtRef.current;
    const timer = setTimeout(() => setIsVisible(false), Math.max(0, minimumMs - elapsedMs));
    return () => clearTimeout(timer);
  }, [flag, minimumMs, isVisible]);

  return isVisible;
}
