import { useEffect, useRef } from "react";
import { useMap } from "../../../stores/mapStore";
import { useBenchQuery } from "../../../hooks/api/benchQueries";
import { useLatestRef } from "../../../hooks/common/useLatestRef";
import { usePanel } from "../../../hooks/routing/usePanel";
import { focusOnPoint } from "../../../lib/mapCommands";
import { panelFocusKey } from "../../../lib/panelFocus";
import type { LatLng } from "../../../types";
import { useIsPlacing } from "../add/hooks/useNewBenchPick";
import { useNewBenchPoint } from "../add/hooks/useNewBenchSpot";

/**
 * Keeps the map on the place of the open panel: a bench, its update sheet, or the add sheet's pin. Whenever one of
 * them opens, the map moves there (see lib/panelFocus.ts for exactly when). The panel is chosen by the URL, so the map
 * follows the URL: no one has to send it a command. Use it under MapView.
 * `urlHasView`: the URL already says where the map looks (a copied address bar), so the panel that is open when the
 * app starts does not move it.
 */
export function useFocusPanel(urlHasView: boolean) {
  const map = useMap();
  const panel = usePanel();
  const { point: newBenchPoint, pick } = useNewBenchPoint();
  const { data: bench } = useBenchQuery(panel.benchId ?? undefined);

  const key = panelFocusKey(panel, pick, useIsPlacing());
  const target: LatLng | null = panel.kind === "add" ? newBenchPoint : bench ? [bench.lat, bench.lng] : null;
  const targetRef = useLatestRef(target);
  const hasTarget = target !== null;
  // The key the map already shows (so it is not moved again): none, or the one in a URL that has its own view
  const focusedKeyRef = useRef<string | null>(urlHasView ? key : null);

  useEffect(() => {
    if (key === null) {
      focusedKeyRef.current = null; // closed (or placing the pin): the next time it opens, the map moves again
      return;
    }
    if (!hasTarget || focusedKeyRef.current === key) return; // a bench that is still loading waits here
    focusedKeyRef.current = key;
    if (targetRef.current) focusOnPoint(map, targetRef.current);
  }, [map, key, hasTarget, targetRef]);
}
