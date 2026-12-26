/**
 * The app's line icons (SVG, drawn in the current text color). No emoji as UI icons.
 */

interface IconProps {
  size?: number;
}

const lineProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** The heart used for pins and the "nearest bench" button. Same path as the map pins. */
export const HEART_PATH =
  "M16 28.5C6 20.5 2 14.5 2 9.2 2 4.8 5.4 2 9.4 2c3 0 5.5 1.7 6.6 4.5C17.1 3.7 19.6 2 22.6 2 26.6 2 30 4.8 30 9.2c0 5.3-4 11.3-14 19.3Z";

export function HeartIcon({ size = 24 }: IconProps) {
  return (
    <svg viewBox="0 0 32 30" width={size} height={(size * 30) / 32} fill="currentColor" aria-hidden="true">
      <path d={HEART_PATH} />
    </svg>
  );
}

export function ShareIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...lineProps}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
    </svg>
  );
}

/** "My location" crosshair. */
export function LocateIcon({ size = 24, strokeWidth = 2 }: IconProps & { strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...lineProps} strokeWidth={strokeWidth}>
      <circle cx="12" cy="12" r="6.5" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  );
}

/** Folded map: "choose on the map". */
export function MapIcon({ size = 20, strokeWidth = 2 }: IconProps & { strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...lineProps} strokeWidth={strokeWidth}>
      <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </svg>
  );
}

export function PlusIcon({ size = 26 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...lineProps} strokeWidth={2.4}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function CameraIcon({ size = 18 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...lineProps}>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

/** A drawn sad face, for "זה לא כאן" (instead of an emoji). */
export function SadFaceIcon({ size = 22 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...lineProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9.6v.4M15 9.6v.4" strokeWidth="2.6" />
      <path d="M8.6 16.2c1-1.5 2.1-2.2 3.4-2.2s2.4.7 3.4 2.2" />
    </svg>
  );
}
