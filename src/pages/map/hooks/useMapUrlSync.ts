import type L from "leaflet";
import { useEffect } from "react";
import { useMap, useMapEvents } from "react-leaflet";
import { useLocation, useNavigate } from "react-router";
import { markAppMove } from "../../../lib/mapCommands";
import { formatMapView, mapViewInSearch, parseMapView, searchWithMapView } from "../../../lib/mapUrl";
import { useLatestRef } from "../../../hooks/common/useLatestRef";

const viewOf = (map: L.Map) => formatMapView({ center: [map.getCenter().lat, map.getCenter().lng], zoom: map.getZoom() });

/**
 * Keeps the map and the address bar the same place, both ways (see lib/mapUrl.ts). Use it inside <MapContainer>.
 * - the map moved: write its view into the URL (replacing the history entry, so panning does not fill the history)
 * - the URL changed (a pasted link, Back, Forward): move the map there
 * Both directions compare the text of the view, so one never triggers the other again.
 */
export function useMapUrlSync() {
  const map = useMap();
  const location = useLocation();
  const navigate = useNavigate();
  const urlView = mapViewInSearch(location.search);
  const urlViewRef = useLatestRef(urlView);
  const locationRef = useLatestRef(location);

  function writeMapView() {
    const view = viewOf(map);
    if (view === urlViewRef.current) return;
    const { pathname, search, state } = locationRef.current;
    // replace: panning does not fill the history. The state is kept: it is what the panel remembers ("opened from the map")
    navigate({ pathname, search: searchWithMapView(search, view) }, { replace: true, state });
  }

  useMapEvents({ moveend: writeMapView });
  // A map that was just built shows its place in the URL right away
  const writeMapViewRef = useLatestRef(writeMapView);
  useEffect(() => writeMapViewRef.current(), [writeMapViewRef]);

  useEffect(() => {
    const view = parseMapView(urlView);
    if (!view || formatMapView(view) === viewOf(map)) return;
    markAppMove();
    map.setView(view.center, view.zoom);
  }, [map, urlView]);
}
