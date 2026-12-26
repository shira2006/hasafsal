import { useUrlMapView } from "./useUrlMapView";

export type View = "board" | "map";

/** Which of the two views is open: a URL that says where the map looks (`?at=`) is the map, any other is the board. */
export const useView = (): View => (useUrlMapView().text ? "map" : "board");
