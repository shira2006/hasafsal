import { Outlet } from "react-router";
import { useActiveRoute } from "../hooks/routing/useActiveRoute";
import { isPanelRoute } from "../lib/routes";
import { useNewBenchStore } from "../stores/newBenchStore";
import MapView from "../components/map/MapView";
import classes from "./MapPage.module.css";

/**
 * The layout of the map's screens: the map, and the panel for the current URL drawn into the <Outlet />.
 * While the URL changes between screens (map, a bench, update, add) it stays mounted. The About page is a separate
 * page (App.tsx). It has no state and passes nothing down: the map's layers and the panels read what they need
 * themselves (the URL, the stores, the query cache). The two flags only let the CSS hide the floating buttons.
 */
export default function MapPage() {
  const route = useActiveRoute();
  const isPlacing = useNewBenchStore((state) => state.isPlacing);

  return (
    <div className={classes.stage} data-has-sheet={isPanelRoute(route) || undefined} data-placing={isPlacing || undefined}>
      <div className={classes.mapArea}>
        <MapView />
      </div>

      {/* The panel for the current URL (bench, update or add); nothing at "/" */}
      <Outlet />
    </div>
  );
}
