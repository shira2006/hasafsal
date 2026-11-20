import L from "leaflet";
import { HEART_PATH } from "../../../components/common/icons";
import classes from "./MapView.module.css";

// Bench pin: a pink heart (community and giving), its bottom tip points at the location.
// Leaflet icons are plain HTML strings, so we build them with the CSS-module class names.
const HEART_SVG = `<svg viewBox="0 0 32 30" width="34" height="32" aria-hidden="true"><path d="${HEART_PATH}"/></svg>`;

const heartIcon = (extraClasses: string[]) =>
  L.divIcon({
    className: "",
    html: `<div class="${[classes.pin, ...extraClasses].join(" ")}">${HEART_SVG}</div>`,
    iconSize: [34, 32],
    iconAnchor: [17, 30],
  });

export const benchPinIcon = heartIcon([]);
export const selectedBenchPinIcon = heartIcon([classes.selected]);
/** The pin of the bench being added (bobs gently) */
export const newBenchPinIcon = heartIcon([classes.selected, classes.newBench]);

/** "You are here" blue dot */
export const userPositionIcon = L.divIcon({
  className: "",
  html: `<div class="${classes.userDot}"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});
