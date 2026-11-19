// PostCSS for Mantine: rem() helper, light/dark mixins, and shared breakpoint variables.
// Use them in any .css file, for example: @media (min-width: $desktop) { ... }
module.exports = {
  plugins: {
    "postcss-preset-mantine": {},
    "postcss-simple-vars": {
      variables: {
        // Desktop layout: side panel next to the map (keep in sync with `breakpoints.md` in src/theme/theme.ts)
        desktop: "900px",
        // Below this: mobile layout (bottom sheet over the map)
        "mobile-max": "899px",
        // Short windows: compact rules so the bench sheet needs no scrollbar
        "short-height": "700px",
      },
    },
  },
};
