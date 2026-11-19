import {
  ActionIcon,
  Anchor,
  Button,
  CloseButton,
  Input,
  Modal,
  Paper,
  Textarea,
  colorsTuple,
  createTheme,
  rem,
  type CSSVariablesResolver,
} from "@mantine/core";
import classes from "./components.module.css";

/**
 * The app palette: pastel, illustrated. ONE source of truth for colors:
 * Mantine gets them as theme colors (so `color="sage"` works on any component),
 * and plain CSS gets them as `--app-*` variables (see `cssVariablesResolver` below).
 */
export const palette = {
  paper: "#fff7ea", // page and sheet background
  cream: "#ffefd6", // navbar, PWA theme color
  peach: "#f8c3ae", // main buttons, active tab, "not here"
  butter: "#f9e3a0", // helper buttons (navigation, photo)
  sage: "#bfdcb8", // positive actions (took, publish)
  sky: "#bee1e6", // "added to bench", share
  lilac: "#dccfea",
  pinkSoft: "#f4a0b8", // hearts on the map
  pink: "#ee7d9c", // selected heart and selected icons
  ink: "#3b4a52", // text and outlines
  inkSoft: "#6b7b82", // secondary text
  error: "#9b2c2c",
  userDot: "#5aa7d8", // "you are here" dot on the map
} as const;

const FONT_FAMILY = '"Varela Round", system-ui, "Segoe UI", Arial, sans-serif';

export const theme = createTheme({
  fontFamily: FONT_FAMILY,
  // The font has a single weight, so hierarchy comes from size and color
  headings: { fontFamily: FONT_FAMILY, fontWeight: "400" },
  black: palette.ink,
  primaryColor: "peach",
  primaryShade: 6,
  // Each pastel is one flat color: the same value for all 10 shades
  colors: {
    peach: colorsTuple(palette.peach),
    butter: colorsTuple(palette.butter),
    sage: colorsTuple(palette.sage),
    sky: colorsTuple(palette.sky),
    lilac: colorsTuple(palette.lilac),
    pink: colorsTuple(palette.pink),
    paper: colorsTuple(palette.paper),
    ink: colorsTuple(palette.ink),
  },
  defaultRadius: "md",
  radius: { sm: rem(8), md: rem(12), lg: rem(18), xl: rem(22) },
  // Desktop layout (side panel next to the map) starts at 900px
  breakpoints: { xs: "25em", sm: "40em", md: "56.25em", lg: "75em", xl: "88em" },
  shadows: { xs: "none", sm: "none", md: "0 2px 6px rgba(59, 74, 82, .28)" },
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
          : { root: { "--button-color": palette.ink, "--button-hover-color": palette.ink, "--button-bd": `2px solid ${palette.ink}` } },
    }),
    ActionIcon: ActionIcon.extend({
      defaultProps: { variant: "white", color: "ink" },
      classNames: { root: classes.actionIcon },
      // Outlined round icon buttons (floating map buttons). Subtle ones (inside fields) have no outline.
      vars: (_theme, props) =>
        props.variant === "subtle" || props.variant === "transparent"
          ? { root: {} }
          : { root: { "--ai-bd": `2px solid ${palette.ink}` } },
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
        zIndex: 1850,
        overlayProps: { color: "rgb(35, 45, 50)", backgroundOpacity: 0.5 },
      },
      classNames: { content: classes.modalContent, title: classes.modalTitle },
    }),
    Anchor: Anchor.extend({ defaultProps: { c: "ink", underline: "always" } }),
  },
});

/** Exposes the palette and a few layout tokens as plain CSS variables (`--app-*`) for CSS modules. */
export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {
    "--app-paper": palette.paper,
    "--app-cream": palette.cream,
    "--app-peach": palette.peach,
    "--app-butter": palette.butter,
    "--app-sage": palette.sage,
    "--app-sky": palette.sky,
    "--app-pink-soft": palette.pinkSoft,
    "--app-pink": palette.pink,
    "--app-ink": palette.ink,
    "--app-ink-soft": palette.inkSoft,
    "--app-error": palette.error,
    "--app-user-dot": palette.userDot,
    /** Neutral surface for cards: no separate color per block */
    "--app-soft": "rgba(59, 74, 82, .06)",
    /** The dark outline used on controls and cards (never on photos) */
    "--app-outline": `2px solid ${palette.ink}`,
    /** Only for buttons that float over the map */
    "--app-float-shadow": "0 2px 6px rgba(59, 74, 82, .28)",
    "--app-panel-width": "380px",
  },
  light: {
    "--mantine-color-body": palette.paper,
    "--mantine-color-text": palette.ink,
    "--mantine-color-dimmed": palette.inkSoft,
    "--mantine-color-error": palette.error,
  },
  dark: {},
});
