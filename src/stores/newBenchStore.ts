import { create } from "zustand";
import type { LatLng } from "../types";

/** A spot the user picked themselves, instead of the default "current location". */
export type Pick = { kind: "map"; point: LatLng } | { kind: "search"; point: LatLng; address: string };

/**
 * The part of "adding a bench" that the map and the add sheet SHARE: the user's own pick, and placing mode.
 * Everything else (the default location, the address, the label) is derived from this plus the GPS: see useNewBenchSpot.
 */
interface NewBenchState {
  /** The user's own pick, or null = "current location" */
  pick: Pick | null;
  /** Placing mode: the user drags the heart (or taps the map) to set the exact spot */
  isPlacing: boolean;
  pickOnMap: (point: LatLng) => void;
  pickSearchResult: (point: LatLng, address: string) => void;
  /** Back to "current location" */
  clearPick: () => void;
  setPlacing: (isPlacing: boolean) => void;
  /** Forget everything: the add sheet opened or closed */
  reset: () => void;
}

export const useNewBenchStore = create<NewBenchState>((set) => ({
  pick: null,
  isPlacing: false,
  pickOnMap: (point) => set({ pick: { kind: "map", point } }),
  pickSearchResult: (point, address) => set({ pick: { kind: "search", point, address } }),
  clearPick: () => set({ pick: null }),
  setPlacing: (isPlacing) => set({ isPlacing }),
  reset: () => set({ pick: null, isPlacing: false }),
}));
