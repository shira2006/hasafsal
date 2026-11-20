import { useOutletContext } from "react-router";
import type { AddBenchFlow } from "../hooks/add/useAddBenchFlow";
import type { useBenchesInView } from "../hooks/map/useBenchesInView";
import type { LatLng } from "../types";

/**
 * What MapPage shares with the panel that is open in it (bench, update, add).
 * MapPage owns the things the MAP also needs (the benches, the viewport, the add flow's pin), and the panels use them.
 */
export interface MapPageContext {
  /** Where the user is (GPS), or null */
  userPosition: LatLng | null;
  /** The benches on the map, and a way to add one (see useBench) */
  benches: Pick<ReturnType<typeof useBenchesInView>, "benchesById" | "rememberBench">;
  /** Move the map so a point is in view */
  focusOn: (position: LatLng) => void;
  /** The location side of adding a bench (the map shows its pin) */
  addFlow: AddBenchFlow;
  /** Open the "share this bench?" dialog */
  offerShare: (benchId: string, message: string) => void;
}

/** For the panels rendered inside MapPage's <Outlet />. */
export function useMapPageContext() {
  return useOutletContext<MapPageContext>();
}
