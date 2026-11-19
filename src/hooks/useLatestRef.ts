import { useRef } from "react";

/**
 * A ref that always holds the latest value from the last render.
 * Use it inside long-lived callbacks (event listeners, Realtime handlers, timers)
 * that must read fresh state without re-subscribing every time the value changes.
 */
export function useLatestRef<T>(value: T) {
  const ref = useRef(value);
  ref.current = value;
  return ref;
}
