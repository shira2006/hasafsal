import { useCallback, useMemo } from "react";
import { type To, useLocation, useNavigate } from "react-router";
import { useLatestRef } from "../common/useLatestRef";
import { searchWithMapView } from "../../lib/mapUrl";
import { ROUTES } from "../../lib/routes";
import { usePanel } from "./usePanel";
import { useUrlMapView } from "./useUrlMapView";

/** Remembered in the history entry: the panel was opened from the map inside the app, so "Back" closes it. */
interface PanelState {
  fromMap: true;
}

/**
 * Opening and closing panels = changing the URL. This is the ONLY place that knows how (see lib/routes.ts).
 * The map's view (`?at=`) is carried along, so the map does not move when a panel opens or closes.
 *
 * History rules, so the Back button feels right:
 * - opening a panel from the plain map adds a history entry: Back closes the panel
 * - switching from one panel to another replaces the entry (tapping hearts one after another does not pile up history)
 * - closing goes Back if the panel was opened from the map inside the app, otherwise (a link) to the map
 */
export function usePanelNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const locationRef = useLatestRef(location); // read when something is tapped; the map moving must not change these callbacks
  const viewRef = useLatestRef(useUrlMapView().text);
  const isOnPanelRef = useLatestRef(usePanel().kind !== "none");

  const go = useCallback(
    (pathname: string) => {
      const current = locationRef.current;
      const search = searchWithMapView("", viewRef.current);
      const to: To = { pathname, search };
      if (isOnPanelRef.current) navigate(to, { replace: true, state: current.state }); // keeps "opened from the map"
      else navigate(to, { state: { fromMap: true } satisfies PanelState });
    },
    [navigate, locationRef, viewRef, isOnPanelRef]
  );

  const openBench = useCallback((benchId: string) => go(ROUTES.bench(benchId)), [go]);
  const openUpdate = useCallback((benchId: string) => go(ROUTES.update(benchId)), [go]);
  const openAdd = useCallback(() => go(ROUTES.add), [go]);

  const closePanel = useCallback(() => {
    if ((locationRef.current.state as PanelState | null)?.fromMap) {
      navigate(-1);
      return;
    }
    navigate({ pathname: ROUTES.map, search: searchWithMapView("", viewRef.current) }, { replace: true });
  }, [navigate, locationRef, viewRef]);

  // One stable object: it is safe to list it in an effect's dependencies
  return useMemo(() => ({ openBench, openUpdate, openAdd, closePanel }), [openBench, openUpdate, openAdd, closePanel]);
}
