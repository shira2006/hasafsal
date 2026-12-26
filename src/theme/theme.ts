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
 * The app palette: pastel, illustrated. The ONE place colors are defined (palette.json), because it is also read
 * by PostCSS (so CSS that loads before JavaScript, like boot.css, can use it as $color-<name>).
 * Each color becomes a Mantine theme color, so:
 *   - components accept it by name:        <Button color="sage">
 *   - CSS modules read it as a variable:   var(--mantine-color-sage-6)
 * (every color is a single flat value, so shade 6 is "the" color)
 *
 * What each one is for: paper = page and sheet background; cream = navbar and PWA theme color;
 * peach = main buttons, active tab; butter = helper buttons; sage = positive actions (took, publish);
 * sky = "added to bench", share; pinkSoft = hearts on the map; pink = selected heart and icons;
 * ink = text and outlines; inkSoft = secondary text; danger = error text; userDot = "you are here";
 * overlay = dark backdrop behind dialogs and the full-size photo.
 */
export const palette = paletteColors;

/** Dialogs sit above the map (its layers go up to 700) and the bench sheet (1000), and below toasts (2000). */
export const MODAL_Z_INDEX = 1850;

const FONT_FAMILY = '"Varela Round", system-ui, "Segoe UI", Arial, sans-serif';
const INK = "var(--mantine-color-ink-6)";

export const theme = createTheme({
  fontFamily: FONT_FAMILY,
  // The font has a single weight, so hierarchy comes from size and color
  headings: { fontFamily: FONT_FAMILY, fontWeight: "400" },
  black: palette.ink,
  primaryColor: "peach",
  primaryShade: 6,
  colors: {
    peach: colorsTuple(palette.peach),
    butter: colorsTuple(palette.butter),
    sage: colorsTuple(palette.sage),
    sky: colorsTuple(palette.sky),
    lilac: colorsTuple(palette.lilac),
    cream: colorsTuple(palette.cream),
    paper: colorsTuple(palette.paper),
    pink: colorsTuple(palette.pink),
    pinkSoft: colorsTuple(palette.pinkSoft),
    ink: colorsTuple(palette.ink),
    danger: colorsTuple(palette.danger),
    userDot: colorsTuple(palette.userDot),
  },

  // Sizes: use these names (fz="sm", radius="lg") instead of raw numbers
  fontSizes: { xs: rem(13), sm: rem(15), md: rem(16), lg: rem(17), xl: rem(19) },
  defaultRadius: "md",
  radius: { xs: rem(8), sm: rem(10), md: rem(12), lg: rem(18), xl: rem(20) },
  // The desktop layout (side panel next to the map) starts at "md". The number lives in breakpoints.json.
  breakpoints: { xs: "25em", sm: "40em", md: `${DESKTOP_MIN_WIDTH_PX / 16}em`, lg: "75em", xl: "88em" },
  shadows: { xs: "none", sm: "none", md: `0 2px 6px color-mix(in srgb, ${palette.ink} 28%, transparent)` },
  focusRing: "auto",

  // Shared look for every instance of these components: dark outline, ink text, flat pastel fill
  components: {
    Button: Button.extend({
      defaultProps: { color: "peach", size: "md" },
      classNames: { root: classes.button, label: classes.buttonLabel },
      // Pastel fills need dark text, and every button gets the dark outline
      vars: (_theme, props) =>
        props.variant === "subtle" || props.variant === "transparent"
          ? { root: {} }
          : { root: { "--button-color": INK, "--button-hover-color": INK, "--button-bd": "var(--app-outline)" } },
    }),
    ActionIcon: ActionIcon.extend({
      defaultProps: { variant: "white", color: "ink" },
      classNames: { root: classes.actionIcon },
      // Outlined round icon buttons (floating map buttons). Subtle ones (inside fields) have no outline.
      vars: (_theme, props) =>
        props.variant === "subtle" || props.variant === "transparent"
          ? { root: {} }
          : { root: { "--ai-bd": "var(--app-outline)" } },
    }),
    CloseButton: CloseButton.extend({
      defaultProps: { size: "lg" },
      classNames: { root: classes.closeButton },
    }),
    Input: Input.extend({ classNames: { input: classes.input } }),
    InputWrapper: Input.Wrapper.extend({ classNames: { label: classes.fieldLabel } }),
    Textarea: Textarea.extend({ defaultProps: { autosize: true, minRows: 2, maxRows: 5 } }),
    Paper: Paper.extend({ classNames: { root: classes.paper } }),
    Modal: Modal.extend({
      defaultProps: {
        centered: true,
        radius: "lg",
        zIndex: MODAL_Z_INDEX,
        overlayProps: { color: palette.overlay, backgroundOpacity: 0.5 },
      },
      classNames: { content: classes.modalContent, title: classes.modalTitle },
    }),
    // Toasts (see lib/toast.tsx): a stack at the top center, under the navbar, above sheets and dialogs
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
    /** The dark outline used on controls and cards (never on photos) */
    "--app-outline": `2px solid ${INK}`,
    /** Neutral surface for cards: no separate color per block */
    "--app-soft": `color-mix(in srgb, ${INK} 6%, transparent)`,
    /** Only for buttons that float over the map */
    "--app-float-shadow": `0 2px 6px color-mix(in srgb, ${INK} 28%, transparent)`,
    "--app-panel-width": "380px",
  },
  light: {
    "--mantine-color-body": palette.paper,
    "--mantine-color-text": palette.ink,
    "--mantine-color-dimmed": palette.inkSoft,
    "--mantine-color-error": palette.danger,
  },
  dark: {},
});
