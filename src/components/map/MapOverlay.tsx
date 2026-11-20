import L from "leaflet";
import { type ReactNode, useEffect, useRef } from "react";

/**
 * Wraps buttons and bars drawn OVER the map. Without it, tapping them would also reach the map under them
 * (dragging it, or placing the new pin). `display: contents`: it adds no box, children position against the map.
 */
export default function MapOverlay({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    L.DomEvent.disableClickPropagation(ref.current);
    L.DomEvent.disableScrollPropagation(ref.current);
  }, []);
  return (
    <div ref={ref} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
