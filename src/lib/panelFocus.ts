import type { Panel } from "../hooks/routing/usePanel";
import { formatPoint, type Pick } from "./newBenchUrl";

/**
 * Says WHEN the map should move to the open panel's place. The map moves when this text changes (and is not null):
 *  - a bench or its update sheet opens (the bench's place); going from one to the other moves it again, so the map is
 *    back on the bench after the user looked around
 *  - the add sheet opens (the pin's place), and again when the place changes: a typed address, back to "current
 *    location", or a spot confirmed on the map (the sheet comes back up and would cover it)
 * null = do not move: no panel, or the user is dragging the pin / tapping the map (it must not jump under their finger).
 */
export function panelFocusKey(panel: Panel, pick: Pick | null, isPlacing = false): string | null {
  switch (panel.kind) {
    case "none":
      return null;
    case "bench":
    case "update":
      return `${panel.kind}:${panel.benchId}`;
    case "add":
      if (isPlacing) return null;
      return `add:${pick ? formatPoint(pick.point) : "current"}`;
  }
}
