import { useMemo } from "react";
import { useLocation } from "react-router";
import { type AppRoute, parseRoute } from "../../lib/routes";

/** Which screen the URL stands for right now (the map, a bench, the update sheet, the add sheet, About). */
export function useActiveRoute(): AppRoute {
  const { pathname, search } = useLocation();
  return useMemo(() => parseRoute(pathname, search), [pathname, search]);
}
