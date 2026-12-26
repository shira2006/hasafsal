// PostCSS for Mantine: rem() helper, light/dark mixins, and shared variables.
// Use them in any .css file, for example:
//   @media (min-width: $desktop) { ... }      layout breakpoints
//   background: $color-cream;                 palette colors (for CSS that loads before JavaScript, like boot.css)
// The numbers and colors come from JSON files in src/theme, the same files the TypeScript code uses.
const breakpoints = require("./src/theme/breakpoints.json");
const palette = require("./src/theme/palette.json");

const paletteVariables = Object.fromEntries(Object.entries(palette).map(([name, color]) => [`color-${name}`, color]));

module.exports = {
  plugins: {
    "postcss-preset-mantine": {},
    "postcss-simple-vars": {
      variables: {
        ...paletteVariables,
        // Desktop layout: side panel next to the map
        desktop: `${breakpoints.desktop}px`,
        // Below this: mobile layout (bottom sheet over the map)
        "mobile-max": `${breakpoints.desktop - 1}px`,
        // Short windows: compact rules so the bench sheet needs no scrollbar
        "short-height": `${breakpoints.shortHeight}px`,
      },
    },
  },
};
