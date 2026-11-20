import { Marker } from "react-leaflet";
import { useCenterOnFirstFix } from "../../hooks/map/useCenterOnFirstFix";
import { useUserPosition, useWatchUserLocation } from "../../stores/userLocationStore";
import { userPositionIcon } from "./mapIcons";

/** The user's blue dot. Starts the GPS watch, and centers the map on the first fix (unless the map already has its place). */
export default function UserLocationLayer({ mapHasItsPlace }: { mapHasItsPlace: boolean }) {
  useWatchUserLocation();
  useCenterOnFirstFix(mapHasItsPlace);
  const position = useUserPosition();
  return position ? <Marker position={position} icon={userPositionIcon} interactive={false} /> : null;
}
