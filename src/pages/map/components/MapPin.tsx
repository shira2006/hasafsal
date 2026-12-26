import { Marker } from "maplibre-gl";
import { type ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLatestRef } from "../../../hooks/common/useLatestRef";
import { toLngLat } from "../../../lib/mapCommands";
import { useMap } from "../../../stores/mapStore";
import type { LatLng } from "../../../types";

interface Props {
  point: LatLng;
  children: ReactNode;
  /** Which part of the drawing touches the point */
  anchor?: "center" | "bottom";
  /** Pixels to move it from the point */
  offset?: [number, number];
  /** Drawn above the other pins */
  isOnTop?: boolean;
  /** The user can drag it; called with where it was left */
  onDragEnd?: (point: LatLng) => void;
}

/** Anything drawn at a place on the map: its children are ordinary React, in an element the map keeps in position. */
export default function MapPin({ point, children, anchor = "bottom", offset, isOnTop = false, onDragEnd }: Props) {
  const map = useMap();
  const [element] = useState(() => document.createElement("div"));
  const [marker] = useState(() => new Marker({ element, anchor, draggable: onDragEnd !== undefined }));
  const onDragEndRef = useLatestRef(onDragEnd);
  const [lat, lng] = point;
  const [x, y] = offset ?? [0, 0];

  // The position comes first: a marker cannot be added to the map without one
  useEffect(() => {
    marker.setLngLat(toLngLat([lat, lng])).setOffset([x, y]);
  }, [marker, lat, lng, x, y]);

  useEffect(() => {
    marker.addTo(map);
    // The library labels every marker "Map marker"; ours have their own buttons and labels inside
    element.removeAttribute("aria-label");
    element.removeAttribute("role");
    element.removeAttribute("tabindex");
    return () => {
      marker.remove();
    };
  }, [map, marker, element]);

  useEffect(() => {
    const onEnd = () => {
      const place = marker.getLngLat();
      onDragEndRef.current?.([place.lat, place.lng]);
    };
    marker.on("dragend", onEnd);
    return () => {
      marker.off("dragend", onEnd);
    };
  }, [marker, onDragEndRef]);

  useEffect(() => {
    element.style.zIndex = isOnTop ? "5" : "";
  }, [element, isOnTop]);

  return createPortal(children, element);
}
