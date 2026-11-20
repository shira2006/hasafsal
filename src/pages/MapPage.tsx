import { useOutlet } from "react-router";
import { useNewBenchStore } from "../stores/newBenchStore";
import MapView from "../components/map/MapView";
import classes from "./MapPage.module.css";

/**
 * The layout of the map's screens: the map, and the panel for the current URL (bench, update or add) drawn next to it.
 * While the URL changes between screens it stays mounted. The About page is a separate page (App.tsx).
 * It has no state and passes nothing down: the map's layers and the panels read what they need themselves
 * (the URL, the stores, the query cache). The two flags only let the CSS hide the floating buttons.
 */
export default function MapPage() {
  // react-router gives us the open panel, or null at "/": that is all "is a panel open?" needs
  const panel = useOutlet();
  const isPlacing = useNewBenchStore((state) => state.isPlacing);

  return (
    <div className={classes.stage} data-has-sheet={panel !== null || undefined} data-placing={isPlacing || undefined}>
      <div className={classes.mapArea}>
        <MapView />
      </div>
      {panel}
    </div>
  );
}
