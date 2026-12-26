import {
  ActionIcon,
  Anchor,
  Button,
  CloseButton,
  Input,
  Modal,
  Notification,
  Paper,
  Textarea,
  colorsTuple,
  createTheme,
  rem,
  type CSSVariablesResolver,
} from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { DESKTOP_MIN_WIDTH_PX } from "./breakpoints";
import paletteColors from "./palette.json";
import classes from "./components.module.css";

/**
 * The app palette: a cork notice board in daylight. The ONE place colors are defined (palette.json), because it is also
 * read by PostCSS (so CSS that loads before JavaScript, like boot.css, can use it as $color-<name>).
 * Each color becomes a Mantine theme color, so:
 *   - components accept it by name:        <Button color="leaf">
 *   - CSS modules read it as a variable:   var(--mantine-color-leaf-6)
 * (every color is a single flat value, so shade 6 is "the" color)
 *
 * What each one is for: paper = notices and sheets; cream = the top bar and the PWA theme color; cork = the board;
 * leaf = the one action color (post, took, selected); leafSoft = a selected chip; sun = small highlights (the cat's eyes);
 * ink = text; inkSoft = secondary text; danger = error text; userDot = "you are here"; overlay = the dark backdrop.
 * furniture ... other = one color per category (see lib/categories.ts): the push pin on the board and the pin on the map.
 */
export const palette = paletteColors;

/** Dialogs sit above the map and the sheets (1000), and below toasts (2000). */
export const MODAL_Z_INDEX = 1850;

const FONT_FAMILY = '"Heebo Variable", system-ui, "Segoe UI", Arial, sans-serif';

const colors = Object.fromEntries(Object.entries(palette).map(([name, color]) => [name, colorsTuple(color)]));

export const theme = createTheme({
  fontFamily: FONT_FAMILY,
  headings: { fontFamily: FONT_FAMILY, fontWeight: "800" },
  black: palette.ink,
  primaryColor: "leaf",
  primaryShade: 6,
  colors,

  // Sizes: use these names (fz="sm", radius="lg") instead of raw numbers
  fontSizes: { xs: rem(13), sm: rem(15), md: rem(16), lg: rem(17), xl: rem(19) },
  defaultRadius: "sm",
  radius: { xs: rem(4), sm: rem(6), md: rem(8), lg: rem(10), xl: rem(14) },
  // The desktop layout starts at "md". The number lives in breakpoints.json.
  breakpoints: { xs: "25em", sm: "40em", md: `${DESKTOP_MIN_WIDTH_PX / 16}em`, lg: "75em", xl: "88em" },
  focusRing: "auto",

  // Shared look for every instance of these components
  components: {
    Button: Button.extend({
      defaultProps: { color: "leaf", size: "md" },
      classNames: { root: classes.button, label: classes.buttonLabel },
    }),
    ActionIcon: ActionIcon.extend({
      defaultProps: { variant: "white", color: "ink" },
      classNames: { root: classes.actionIcon },
    }),
    CloseButton: CloseButton.extend({ defaultProps: { size: "xl" }, classNames: { root: classes.closeButton } }),
    Input: Input.extend({ classNames: { input: classes.input } }),
    InputWrapper: Input.Wrapper.extend({ classNames: { label: classes.fieldLabel } }),
    Textarea: Textarea.extend({ defaultProps: { autosize: true, minRows: 2, maxRows: 5 } }),
    Paper: Paper.extend({ classNames: { root: classes.paper } }),
    Modal: Modal.extend({
      defaultProps: {
        centered: true,
        radius: "md",
        zIndex: MODAL_Z_INDEX,
        overlayProps: { color: palette.overlay, backgroundOpacity: 0.55 },
      },
      classNames: { content: classes.modalContent, title: classes.modalTitle },
    }),
    // Toasts (see lib/toast.tsx): a stack at the top center, under the top bar, above sheets and dialogs
    Notifications: Notifications.extend({
      defaultProps: { position: "top-center", limit: 3, zIndex: 2000, containerWidth: 420, transitionDuration: 220 },
      classNames: { root: classes.notificationsRoot },
    }),
    Notification: Notification.extend({
      defaultProps: { radius: "md", withCloseButton: false },
      classNames: { root: classes.notification, icon: classes.notificationIcon, description: classes.notificationText },
    }),
    Anchor: Anchor.extend({ defaultProps: { c: "ink", underline: "always" } }),
  },
});

/**
 * Tokens that are not colors, as plain CSS variables for the CSS modules.
 * (Colors need no extra variables: they are `--mantine-color-<name>-6`.)
 */
export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {
    /** The thin line around controls and cards (never on photos) */
    "--app-outline": "1px solid color-mix(in srgb, var(--mantine-color-ink-6) 32%, transparent)",
    /** Neutral surface: a loading photo, a quiet block */
    "--app-soft": "color-mix(in srgb, var(--mantine-color-ink-6) 6%, transparent)",
    /** Paper on the board, and anything floating over the map */
    "--app-paper-shadow": "0 1px 1px rgb(60 40 15 / 0.22), 0 7px 14px -4px rgb(60 40 15 / 0.42)",
    "--app-float-shadow": "0 1px 2px rgb(40 30 15 / 0.2), 0 6px 18px -4px rgb(40 30 15 / 0.35)",
    "--app-panel-width": "400px",
  },
  light: {
    "--mantine-color-body": palette.paper,
    "--mantine-color-text": palette.ink,
    "--mantine-color-dimmed": palette.inkSoft,
    "--mantine-color-error": palette.danger,
  },
  dark: {},
});
