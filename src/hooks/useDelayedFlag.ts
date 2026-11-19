import { useEffect, useState } from "react";

/**
 * Returns true only after `flag` has stayed true for longer than `delayMs`.
 * Used so a loading indicator does not flash during fast loads.
 */
export function useDelayedFlag(flag: boolean, delayMs = 400): boolean {
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    if (!flag) {
      setIsShown(false);
      return;
    }
    const timer = setTimeout(() => setIsShown(true), delayMs);
    return () => clearTimeout(timer);
  }, [flag, delayMs]);

  return isShown;
}
