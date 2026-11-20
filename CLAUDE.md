# הספסל (hasafsal)

Hebrew, right-to-left, map-based mobile + desktop web app (PWA, installable) for finding and posting items that people leave on benches or on the street for others to take. Must work well on both phone and desktop.

## Product
- Purpose: a way to share a photo, a location and a description of something left on the street so it is NOT thrown away but reaches the right hands. Sharing is the main step: right after publishing (and after an update) a global dialog tells the user to share the link in neighbourhood WhatsApp/Facebook groups (`openShareDialog`, a Mantine modal). The shared message holds description + address + link.
- Expiry: a bench leaves the map 5 hours after it is posted, but the clock does NOT run on Saturday (Israel time): the city clears the streets about 5 hours later; posted Friday 22:00 it stays until Sunday 03:00. The database decides (`expires_at`, set by a trigger from `bench_expires_at()` in migration `bench_expiry`; the RLS read policy is `expires_at > now()`, so expired benches are invisible everywhere, also by id and in Realtime). The client only displays it (`lib/expiry.ts`) and drops expired hearts and an open panel by itself (`useBenchExpiry`, `useNow`). Expired rows and their photos are NOT deleted yet (a cleanup job is a next step; Supabase blocks deleting storage files from SQL). `replaceItem` inserts a new row, so an update restarts the clock.
- Map around the user's location with heart pins for items.
- Item view: photo (tap = full-size modal), description, location card (address, distance, "ניווט לשם"), and the main action "לקחתי" (deletes the item for everyone via Realtime).
- Add flow ("מצאת ספסל?"): photo (optional), one description (items + where exactly), location (default current location; type an address, or choose on the map). A photo or a description is required.
- "עוד על הספסל" page (`#/about`; navbar tab "עוד על הספסל", the map tab is "תצוגת מפה"; same name as the page title) with a short story and a suggestions form (stored in the `suggestions` table in Supabase, no email/notification; readable only in Supabase Studio, not through the public API).
- Item view has three actions: "לקחתי" (asks "נשאר משהו על הספסל?": no = bench removed; yes = update sheet), "הוספתי לספסל" (update sheet right away, bench stays) and "זה לא כאן" (drawn sad face; removes the bench). Benches are NOT permanent entities. The update sheet keeps the same location/address and REPLACES the bench: `replaceItem()` in `src/lib/items.ts` inserts the new row first, then deletes the old row (and its photo file unless reused). After "לקחתי" the update starts without the old photo; after "הוספתי" the old photo is kept until replaced. No DB change is needed for this.
- Photo picking (`PhotoPicker`): the main button "הוספת תמונה" (camera icon) opens the camera directly (`capture=environment`, because Android's plain file input often shows only the gallery); on touch devices a small "או בחירה מהגלריה" link opens the gallery. Loader shows only while a real photo is loading; no photo = bench drawing + note immediately.
- PWA/install look: manifest + `<meta theme-color>` use the cream colour (#ffefd6); icons in `public/icons` are generated from the logo with `tools/make-icons.cjs` (not part of the build). `index.html` shows a first-paint bench-drawing loader until React mounts (replaced by the app). Its markup is generated at build time from `src/assets/bench-loader-paths.json` (`bootLoaderPlugin` in `vite.config.ts`, the same file `BenchLoader` uses) and styled by `src/theme/boot.css` (palette colours via PostCSS `$color-*`). No inline `<style>` or SVG paths in `index.html`.
- All UI text is Hebrew, RTL. Tone: friendly, neighbourly. No emoji as UI icons (use SVG).

## Stack and architecture
- Frontend: React 18 + TypeScript + Vite + TanStack Query 5 + Zustand 5 + Mantine 7 (UI components and theme; Mantine 8+ needs React 19, so stay on 7 until React is upgraded). Map: Leaflet via react-leaflet, OpenStreetMap tiles (softened with a CSS filter).
- Code layout: `src/App.tsx` only wires hooks and lays out the screen. All logic lives in custom hooks in `src/hooks/` (one hook per file). Folders: `src/pages/` = what a route renders: `MapPage` (the layout that owns the map; `BenchPage`, `UpdatePage` and `AddPage` are its panels, drawn into its `<Outlet />`) and `AboutPage` (a page of its own, so the map is removed while it is open). `src/components/` = UI pieces grouped by feature (`bench/`, `add/`, `update/`, `form/`, `map/`, `dialogs/`, `layout/` for the navbar, `common/` for generic pieces). `src/hooks/<domain>/` = logic, one hook per file with its test next to it: `common/` (generic utilities), `routing/`, `map/`, `bench/`, `add/`, `share/`. `src/queries/` = TanStack Query hooks and cache helpers; `src/stores/` = zustand stores. `src/lib/` = plain functions, no React components. Hooks never import from components; types live in `src/types.ts`; user-facing toast/error texts live in `src/lib/messages.ts` (screen labels stay in their components). Code, names and comments in English; only UI text is Hebrew. Prefer `@mantine/hooks` (useDisclosure, useMediaQuery, useWindowEvent, useDocumentVisibility...) over hand-written listeners.
- State rules: store the minimum and derive the rest (store `benchId`, not the bench object; `isOpen`, labels and `canSubmit` are computed). Refs for values that listeners/timers read but that must not re-render (`useLatestRef`). Each kind of state has ONE owner: the URL = which screen is open AND where the map looks (React Router 7, `HashRouter`, because GitHub Pages only serves files). Like Zillow, every map URL can carry the view: `#/?at=lat,lng,zoom`, `#/b/<id>?at=...` (`lib/mapUrl.ts`), so a copied address bar shows exactly what you see; `MapUrlSync` keeps map and URL the same place both ways (map moved = replace the entry; URL changed = move the map), and the plain share link `#/b/<id>` (no `at`) centers on the bench. There is NO custom route parser: the layout (`MapPage`, route `/`) reads react-router directly: `useOutlet()` = is a panel open, `useParams()`/`useOpenBenchId` = the open bench id (a layout sees its child's params), `useMatch(ROUTES.add)` etc. URLs are built in `lib/routes.ts` (`ROUTES`, `ROUTE_PATTERNS`); writing = `usePanelNavigation` (the only place that knows the history rules and carries `at` along; the history entry remembers `fromMap`, so Back closes a panel opened from the map); server data = the TanStack Query cache (`src/queries/`: `benchQueries`, `benchCache` helpers `addBenchToCache`/`removeBenchFromCache`, `addressQueries`, `useBenchesRealtime`); small shared client state = zustand stores in `src/stores/` (`userLocationStore` = the GPS, read from anywhere; `newBenchStore` = the user's own pick of the new bench's spot and placing mode; the point, address and label are DERIVED in `useNewBenchSpot`: pick ?? stable GPS); dialogs are Mantine `modals.open(...)` (`openShareDialog`), not state in a component; context only for app-wide values (theme). A panel is derived from data: a deleted or expired bench becomes `null` in the cache and `BenchUnavailable` closes the panel. Map: `MapPage` has no state and passes nothing down; `components/map/MapView` is a list of layers (`UserLocationLayer`, `BenchMarkersLayer`, `NewBenchLayer`, `FollowSelectedBench`, `MapControls`...) that use react-leaflet's `useMap()` and read the URL, stores and cache themselves. Moving the map = plain functions in `lib/mapCommands.ts` (`focusOnPoint`, `fitToPoints`, `centerOnPoint`, which also mark the move as made by the app). The map is removed when the About page opens, so every map move is remembered (`lib/lastMapView.ts`) and the next map starts there. Repeated async "busy" logic goes through `useAsyncAction`; add and update sheets share `useBenchForm` + `BenchFormSheet`.
- Checks: `npm run lint` (Biome; hook dependency rules are errors, no suppressions without a reason), `npm test` (Vitest + jsdom, tests next to the code as `*.test.ts`), `npm run build`. CI on PRs to `main` runs all three. typescript-eslint does not support TypeScript 7 yet, which is why Biome is used.
- Backend: Supabase only (Postgres, Storage bucket `item-photos`, Realtime). No custom server, no ORM. The browser talks to Supabase directly with the publishable (anon) key; RLS protects data.
- Data access: `src/lib/items.ts`, `src/lib/suggestions.ts`. Address search/lookup: `src/lib/geocode.ts` (public Nominatim: user-triggered requests only, no autocomplete; Israel only). Auth is a stub in `src/lib/auth.ts`.
- Schema: `supabase/migrations/` (idempotent). Demo data: `supabase/seed.sql`. Config: `supabase/config.toml`.
- Items load only for the visible bounds (a cached query per rounded area). Realtime is subscribed only while the tab is visible; the list is refetched on resume.
- No login yet. RLS lets anyone select, insert and delete (intentional for the MVP).
- Items table notes: `photo_url` nullable (check: photo or description), `address` saved at posting (older items fall back to a cached reverse lookup), `location_note` is legacy (no longer written; shown after the description for old items).

## Design system (src/theme/)
- Text direction is set ONCE, in `index.html` (`<html lang="he" dir="rtl">`); Mantine's `DirectionProvider` (main.tsx) reads it, so direction-aware components (Tooltip, Popover, Menu, Tabs, Slider...) work. For a second language later: change `lang`/`dir` through `useDirection().setDirection(...)` and move the screen labels into a messages file like `lib/messages.ts`.
- Colours live ONCE in `src/theme/palette.json`; `src/theme/theme.ts` turns them into the Mantine theme and PostCSS exposes them to plain CSS as `$color-<name>` (only `boot.css` needs that). Two copies cannot read the JSON (the `theme-color` meta in `index.html` and `public/manifest.webmanifest`); `palette.test.ts` fails if they drift from `cream`. After editing `palette.json`, `breakpoints.json` or `postcss.config.cjs`, RESTART the dev server (Vite caches the PostCSS config). `palette` (paper/cream/peach/butter/sage/sky/lilac, ink, one theme pink for hearts and selected icons, ...) becomes Mantine theme colors: use `color="sage"` / `c="dimmed"` on components and `var(--mantine-color-sage-6)` in CSS modules (every color is one flat value, shade 6). The only `--app-*` variables are non-colour tokens (`--app-outline`, `--app-soft`, `--app-float-shadow`, `--app-panel-width`). Shared component looks (dark outline on buttons/inputs/cards, ink text on pastel fills, modals) are set once in the theme `components` + `src/theme/components.module.css`.
- Sizes: use theme names (`fz="sm"`, `radius="lg"`) not raw numbers. Breakpoints are defined once in `src/theme/breakpoints.json` and shared by the theme, PostCSS (`$desktop`, `$mobile-max`, `$short-height`) and TS (`MEDIA_QUERIES`).
- Styling: use Mantine components and props first; layout-specific styles go in a `*.module.css` next to the component. The only global CSS is `src/theme/global.css` (font, page size, Leaflet tweaks). No hard-coded colours in components (use theme colors, `color-mix` for tints). Mantine CSS is imported per component in `src/theme/mantineStyles.ts`: when you use a new Mantine component and it looks unstyled, add its stylesheet there.
- Fonts: Varela Round (OFL, bundled in `src/assets/fonts`, single weight: hierarchy by size/colour; field labels use a thin text-stroke). Dana Yad (alefalefalef, free licence) is used ONLY inside the logo, converted to outlines: never commit the font files, never embed the font (licence forbids redistribution). Credit line lives on the mission page.
- Logo: `src/assets/logo.svg` (pencil bench with the word). Generic bench drawing: `src/assets/bench-generic.svg`.
- Responsive: mobile = bottom sheet over the map; desktop (>=900px) = side panel next to the map. Compact rules for short windows (`$short-height`) so the bench sheet needs no scrollbar.
- Notifications: `toast.success/error/info(text)` from `src/lib/toast.tsx`, built on `@mantine/notifications` (the `<Notifications />` container is mounted in `main.tsx`; position under the navbar, max 3 visible, look and z-index are set in the theme). Just import `toast`: no provider or hook. The text is the notification id, so the same message is never shown twice at once; errors stay 6s, others 3.5s; a tap dismisses. Show user errors through `friendlyError()` (Hebrew, never raw technical text). The map shows a small "טוענים ספסלים..." pill (BenchLoader `once`) only if loading takes >0.4s, never for app-driven map moves (heart tap, recenter, panel resize), and it stays until its animation finishes. No per-move search toast, location toast or "no benches" toast (decided against).
- Loading: `BenchLoader` (bench drawn stroke by stroke). Errors: `ErrorBoundary` (crash screen); failed loads/actions use friendly toasts.
- Add the dark outline to cards, none on photos/images. Keep it minimal and avoid a different colour per block.

## Environments
- dev = local only (Supabase CLI + Docker). Production = GitHub Pages (GitHub Actions) + one cloud Supabase project.
- Env values go in `.env.local` (gitignored). `.env.example` is only a template: never put real values in it. `.env.production` holds the public publishable key. Never put secret/service_role keys in the repo.
- Local analytics (Logflare) is disabled in `config.toml` (fails its health check on Windows).
- Production URL: https://www.hasafsal.net (GitHub Pages custom domain, base "/"). Dev server: http://localhost:5173/ .
- Dev-only helpers (not in production builds): `?mockLoc=lat,lng[,accuracyMeters]` fakes the GPS position; a small `dev:` line under the location field shows pin/GPS coordinates.

## Commands
```
npm install
npm run db:start     # local Supabase (Docker must be running)
npm run db:status    # API URL and publishable key for .env.local
npm run db:reset     # rebuild local DB from ALL migrations + seed (also proves they apply from scratch)
npm run db:stop
npm run dev          # http://localhost:5173/
npm run build        # tsc --noEmit + vite build
npm run lint         # Biome (hook dependency rules)
npm test             # Vitest
npm run db:push:dry  # preview production migrations (needs `npx supabase login` + `link`)
npm run db:push      # PRODUCTION (supabase db push --remote). Never run without asking.
```
New DB change: `npx supabase migration new <name>`, write idempotent SQL. NOTE: in Supabase CLI v3, `db push` without `--remote` targets the LOCAL database.

## Workflow rules
- Branches: `dev` and `main`. `main` is production. Do NOT push to `main` unless explicitly asked.
- Work on branches from `dev`, open PRs into `dev`. Small, reviewable commits. Ask before big decisions.
- Never edit existing migrations; add new files.
- CI on PRs to `main`: build + a job that starts a temporary Supabase and applies every migration from scratch. No workflows for `dev`.
- Deploy on push to `main` (`deploy.yml`): job `migrate` runs `supabase db push --remote` against production FIRST, then `build`, then `deploy`. If migrating fails, nothing deploys. Needs GitHub secrets `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_ID` (set by the owner in GitHub; never ask for or print their values). Migrations therefore reach production automatically on merge: keep them additive and review them in PRs.
- Do not run `db:push` manually, change GitHub settings/secrets, or touch production without asking.
- The user is new to GitHub and this stack (comes from GitLab; PR = merge request): explain briefly.

## Git notes for this machine (Windows)
- `gh` is not installed: PRs are opened by the user in the browser (e.g. `https://github.com/shira2006/hasafsal/compare/dev...<branch>?expand=1`).
- The global git config has an empty `credential.helper` (disables Git Credential Manager) and TLS verification is disabled (git warns about it). Pushing from a Bash/PowerShell tool fails with "could not read Username". Push from the app's Terminal panel instead: `$env:GCM_GITHUB_AUTHMODES = 'browser'; git -c credential.helper=manager push -u origin <branch>`; the user completes the browser sign-in (on the organization page choose "Continue", do not authorize the org; the repo is personal).

## Free-tier limits
About 200 concurrent Realtime connections, 1 GB storage. Public OpenStreetMap tiles and the public Nominatim service are not meant for heavy traffic.

## Next steps
1. Google login via Supabase Auth, then tighten RLS (only the poster can delete, posting limits).
2. Spam/abuse protection and a way to report an item.
3. Error monitoring (Sentry) and privacy-friendly analytics.
4. Before public launch: a proper map-tile provider and geocoder (MapTiler/Mapbox) with live address suggestions in Hebrew.
5. Custom domain: change `base` in `vite.config.ts` and `start_url`/`scope` in `public/manifest.webmanifest` (done: the site is served from the root of https://www.hasafsal.net; apex hasafsal.net and the old github.io address redirect there; see README "דומיין").
6. Generate DB types with `supabase gen types typescript` instead of hand-written `src/types.ts`.
