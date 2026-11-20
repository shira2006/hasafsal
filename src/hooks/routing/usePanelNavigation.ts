import { useCallback } from "react";
import { type To, useLocation, useMatch, useNavigate } from "react-router";
import { useLatestRef } from "../common/useLatestRef";
import { mapViewInSearch, searchWithMapView } from "../../lib/mapUrl";
import { OPEN_BENCH_PATTERN, ROUTES, UPDATE_MODE_PARAM } from "../../lib/routes";
import type { UpdateMode } from "../../types";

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
  const isBenchOpen = useMatch(OPEN_BENCH_PATTERN) !== null;
  const isAddOpen = useMatch(ROUTES.add) !== null;
  const isOnPanel = isBenchOpen || isAddOpen;
  const isOnPanelRef = useLatestRef(isOnPanel);

  const go = useCallback(
    (pathname: string, extra?: Record<string, string>) => {
      const current = locationRef.current;
      const search = searchWithMapView(new URLSearchParams(extra).toString(), mapViewInSearch(current.search));
      const to: To = { pathname, search };
      if (isOnPanelRef.current) navigate(to, { replace: true, state: current.state }); // keeps "opened from the map"
      else navigate(to, { state: { fromMap: true } satisfies PanelState });
    },
    [navigate, locationRef, isOnPanelRef]
  );

  const openBench = useCallback((benchId: string) => go(ROUTES.bench(benchId)), [go]);
  const openUpdate = useCallback(
    (benchId: string, mode: UpdateMode) => go(ROUTES.update(benchId), { [UPDATE_MODE_PARAM]: mode }),
    [go]
  );
  const openAdd = useCallback(() => go(ROUTES.add), [go]);

  const closePanel = useCallback(() => {
    const current = locationRef.current;
    if ((current.state as PanelState | null)?.fromMap) {
      navigate(-1);
      return;
    }
    navigate({ pathname: ROUTES.map, search: searchWithMapView("", mapViewInSearch(current.search)) }, { replace: true });
  }, [navigate, locationRef]);

  return { openBench, openUpdate, openAdd, closePanel };
}
