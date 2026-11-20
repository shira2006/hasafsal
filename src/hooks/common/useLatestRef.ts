import { useEffect, useRef } from "react";

/**
 * A ref that always holds the latest value from the last committed render.
 * Use it inside long-lived callbacks (event listeners, Realtime handlers, timers)
 * that must read fresh values without re-subscribing every time the value changes.
 * The ref is updated in an effect, not during render, as React recommends.
 */
export function useLatestRef<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}
