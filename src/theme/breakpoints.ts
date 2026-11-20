import breakpoints from "./breakpoints.json";

/**
 * The layout breakpoints, defined ONCE in breakpoints.json and shared by:
 * - the Mantine theme (theme.ts)
 * - CSS modules, as the PostCSS variables $desktop / $mobile-max / $short-height (postcss.config.cjs)
 * - JavaScript media queries (below)
 */
export const DESKTOP_MIN_WIDTH_PX = breakpoints.desktop;
export const SHORT_WINDOW_MAX_HEIGHT_PX = breakpoints.shortHeight;

export const MEDIA_QUERIES = {
  /** Side panel next to the map */
  desktopLayout: `(min-width: ${DESKTOP_MIN_WIDTH_PX}px)`,
  /** Bottom sheet over the map */
  mobileLayout: `(max-width: ${DESKTOP_MIN_WIDTH_PX - 1}px)`,
  /** Short windows get compact rules, so the bench sheet needs no scrollbar */
  shortWindow: `(max-height: ${SHORT_WINDOW_MAX_HEIGHT_PX}px)`,
  /** Phones and tablets */
  touchDevice: "(pointer: coarse)",
} as const;
