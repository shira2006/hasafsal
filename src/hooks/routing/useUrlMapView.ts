import { useMemo } from "react";
import { useLocation } from "react-router";
import { mapViewInSearch, parseMapView } from "../../lib/mapUrl";
import type { MapLook } from "../../types";

/**
 * Where the URL says the map looks (`?at=`, see lib/mapUrl.ts).
 * `text` is the view as written in the URL (equal text = the same place), `look` the same as a center and zoom.
 * Both are null when the URL has no valid view. The result changes only when the VIEW changes, not for other
 * parameters (like the new bench's pin).
 */
export function useUrlMapView(): { text: string | null; look: MapLook | null } {
  const text = mapViewInSearch(useLocation().search);
  return useMemo(() => ({ text, look: parseMapView(text) }), [text]);
}
