import L from "leaflet";
import { type ReactNode, useEffect, useRef } from "react";

/**
 * A wrapper for things drawn OVER the map (buttons, bars). It stops taps and scrolling on them from also reaching the
 * map under them (dragging it, or placing the new pin). `display: contents` means it adds no box, so the children
 * position themselves against the map.
 */
export default function OverlayLayer({ children }: { children: ReactNode }) {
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
