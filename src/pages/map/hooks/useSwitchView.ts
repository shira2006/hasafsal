import type { Map as MapLibreMap } from "maplibre-gl";
import { type RefObject, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import type { View } from "../../../hooks/routing/useView";
import type { NearbyBench } from "../../../lib/boardList";
import { mainCategory } from "../../../lib/categories";
import { type Box, type Flight, flyNotices, prefersMotion } from "../../../lib/flyNotices";
import { DEFAULT_MAP_CENTER } from "../../../lib/geo";
import { CENTER_ZOOM, toLngLat } from "../../../lib/mapCommands";
import { formatMapView, searchWithMapView } from "../../../lib/mapUrl";
import { noticeText } from "../../../lib/noticeText";
import { ROUTES } from "../../../lib/routes";
import { useMapStore } from "../../../stores/mapStore";
import { useOrigin } from "../../../stores/userLocationStore";
import { palette } from "../../../theme/theme";
import { viewOf } from "./useMapUrlSync";

/** Remembered in the history entry: the map was opened from the board, so going back to the board is really Back. */
export interface MapState {
  fromBoard: true;
  /** Nobody knew yet where to look: when the GPS answers, the map goes there */
  isGuess: boolean;
}

const PIN_PX = 40;
/** More than this at once is a mess, not a movement */
const MAX_FLIGHTS = 14;

/** The notices that can be seen now, each with its place on the board and its place on the map. */
function planFlights(board: HTMLElement, map: MapLibreMap, shown: NearbyBench[], to: View): Flight[] {
  // Where the board rests when it is open (right now it may be up, out of the screen)
  const boardShift = board.getBoundingClientRect().top - (board.offsetParent?.getBoundingClientRect().top ?? 0) - board.offsetTop;
  const mapBox = map.getContainer().getBoundingClientRect();
  const flights: Flight[] = [];

  for (const { bench } of shown) {
    const notice = board.querySelector<HTMLElement>(`[data-bench-id="${bench.id}"]`);
    if (!notice || flights.length >= MAX_FLIGHTS) continue;
    const photo = notice.querySelector<HTMLElement>("[data-fly]");
    const rect = (photo ?? notice).getBoundingClientRect();
    const onBoard: Box = { x: rect.left, y: rect.top - boardShift, width: rect.width, height: rect.height };
    const point = map.project(toLngLat([bench.lat, bench.lng]));
    const onMap: Box = { x: mapBox.left + point.x - PIN_PX / 2, y: mapBox.top + point.y - PIN_PX - 7, width: PIN_PX, height: PIN_PX };

    const isOnBoardScreen = onBoard.y + onBoard.height > mapBox.top && onBoard.y < window.innerHeight;
    const isOnMapScreen = point.x > 0 && point.y > 0 && point.x < mapBox.width && point.y < mapBox.height;
    if (!isOnBoardScreen || !isOnMapScreen) continue;
    flights.push({
      from: to === "map" ? onBoard : onMap,
      to: to === "map" ? onMap : onBoard,
      photoUrl: photo ? bench.photo_url : null,
      title: noticeText(bench).title,
      pinColor: palette[mainCategory(bench)],
      isLeavingBoard: to === "map",
    });
  }
  return flights;
}

/**
 * Switching between the board and the map: changes the URL (`?at=` = the map), and the notices fly between their places.
 * `boardRef` = the element that slides away.
 */
export function useSwitchView(boardRef: RefObject<HTMLElement | null>, shown: NearbyBench[]) {
  const navigate = useNavigate();
  const location = useLocation();
  const origin = useOrigin();
  const isFlyingRef = useRef(false);

  return function switchView(to: View) {
    if (isFlyingRef.current) return;
    const { map } = useMapStore.getState();
    const board = boardRef.current;
    const flights = map && board && prefersMotion() ? planFlights(board, map, shown, to) : [];

    if (to === "map") {
      const view = map ? viewOf(map) : formatMapView({ center: origin ?? DEFAULT_MAP_CENTER, zoom: CENTER_ZOOM });
      navigate({ pathname: ROUTES.map, search: searchWithMapView("", view) }, { state: { fromBoard: true, isGuess: !map && !origin } satisfies MapState });
    } else if ((location.state as MapState | null)?.fromBoard) navigate(-1);
    else navigate(ROUTES.map, { replace: true });

    if (!map || flights.length === 0) return;
    isFlyingRef.current = true;
    const container = map.getContainer();
    container.dataset.flying = "";
    flyNotices(flights).finally(() => {
      delete container.dataset.flying;
      isFlyingRef.current = false;
    });
  };
}
