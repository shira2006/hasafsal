// PostCSS for Mantine: rem() helper, light/dark mixins, and shared breakpoint variables.
// Use them in any .css file, for example: @media (min-width: $desktop) { ... }
// The numbers come from src/theme/breakpoints.json (the same file the TypeScript code uses).
const breakpoints = require("./src/theme/breakpoints.json");

module.exports = {
  plugins: {
    "postcss-preset-mantine": {},
    "postcss-simple-vars": {
      variables: {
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
