import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router";
import { ROUTES, isPanelRoute, parseRoute } from "../../lib/routes";
import type { UpdateMode } from "../../types";

/**
 * Opening and closing panels = changing the URL. This is the ONLY place that knows how (see lib/routes.ts).
 *
 * History rules, so the Back button feels right:
 * - opening a panel from the plain map adds a history entry: Back closes the panel
 * - switching from one panel to another replaces the entry (tapping hearts one after another does not pile up history)
 * - closing goes Back if we got here inside the app, otherwise (opened straight from a link) to the map
 */
export function usePanelNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const isOnPanel = isPanelRoute(parseRoute(location.pathname, location.search));
  const hasInAppHistory = location.key !== "default";

  const openBench = useCallback((benchId: string) => navigate(ROUTES.bench(benchId), { replace: isOnPanel }), [navigate, isOnPanel]);

  const openUpdate = useCallback(
    (benchId: string, mode: UpdateMode) => navigate(ROUTES.update(benchId, mode), { replace: true }),
    [navigate]
  );

  const openAdd = useCallback(() => navigate(ROUTES.add, { replace: isOnPanel }), [navigate, isOnPanel]);

  const closePanel = useCallback(() => {
    if (hasInAppHistory) navigate(-1);
    else navigate(ROUTES.map, { replace: true });
  }, [navigate, hasInAppHistory]);

  return { openBench, openUpdate, openAdd, closePanel };
}
