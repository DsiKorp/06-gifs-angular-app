# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Angular 22 SPA (GifsApp) that browses the Giphy API: trending GIFs, text search, and a search history persisted in `localStorage`. Spanish-language course project; UI copy is Spanish, code identifiers are English.

`AGENTS.md` holds the binding Angular/TypeScript conventions for this repo (standalone components, signals, native control flow, `inject()`, etc.). Read it before writing component code.

## Commands

```bash
npm install          # install (Node ^22.22.3 / ^24.15.0 / >=26.0.0, npm >=8)
npm start            # dev server on http://localhost:4200 (hash routing: #/dashboard/trending)
npm run build        # production build -> dist/gifs-app-angular
npm test             # unit tests (Vitest via @angular/build:unit-test)
npm run watch        # dev build with watch mode
```

Single test / filtered run (builder options, not vitest CLI flags):

```bash
npx ng test --include="src/app/app.spec.ts"   # one file
npx ng test --filter="^App"                   # by suite/test name
```

There is no lint script. Formatting is Prettier (`printWidth: 100`, `singleQuote: true`, Angular parser for HTML): `npx prettier --write "src/**/*.{ts,html}"`. ~35 files currently deviate from the Prettier config — pre-existing, not caused by recent changes.

## Architecture

**Bootstrap** — `src/main.ts` → `app.config.ts` provides `provideBrowserGlobalErrorListeners()`, `provideRouter(routes)`, `provideHttpClient()` (FetchBackend is the default since Angular 22; `withFetch()` is deprecated), and `HashLocationStrategy`. There is no `zone.js` dependency, so the app runs zoneless: state changes must go through signals to trigger CD.

**Routing** (`app.routes.ts`) — `/dashboard` is a lazy `loadComponent` shell (`DashboardPage`) that renders the fixed side menu plus a child `<router-outlet>`; children `trending`, `search`, `history/:query` are also lazy. Unknown URLs redirect to `/dashboard/trending`.

**Domain layout** (`src/app/gifs/`)

| Path | Role |
|---|---|
| `services/gifs.service.ts` | Central singleton state: signals for trending/search results, paging counters, search history; HTTP calls to Giphy |
| `interfaces/giphy.interfaces.ts` | Raw Giphy API shapes |
| `interfaces/gif.interface.ts` | Internal `Gif` model (`id`, `title`, `url`, `width`, `height`) |
| `mapper/gif.mapper.ts` | Static mapper API response → `Gif[]` (also extracts the image dimensions) |
| `components/masonry-grid/` | True masonry layout (columns balanced by the real GIF height); scroll container, emits `scrolledToBottom` / `scrollPositionChange` |
| `components/gifs-side-menu/` | Fixed menu on desktop, drawer on mobile; header + options (history entries included) |
| `pages/` | `trending-page`, `search-page`, `gif-history-page` (all render `MasonryGrid`) |

**`GifsService` specifics** — constructor kicks off `loadTrendingGifs()`. It holds two parallel paging flows (`trendingPage` / `trendingPageSearch`) and two independent loading flags (`trendingGifsLoading` / `searchGifsLoading`), so a search is never blocked by the trending request. `searchGifs(query)` returns an `Observable<Gif[]>`; its `tap` side effect writes the query into `searchHistory` (a `Record<string, Gif[]>`) and appends to the results. A `computed` + `effect` pair mirrors `searchHistory` into `localStorage` under the key `gifs_history`, and it is rehydrated on service construction.

**Masonry layout** — `MasonryGrid` receives a flat `Gif[]` and does the layout itself: a `ResizeObserver` measures the container to pick the column count (2/3/4/5 by width), and each GIF is assigned to the shortest column using its real aspect ratio (`width`/`height` from the Giphy payload), so columns end up almost equal in height with no holes. Each tile reserves its space via `aspect-ratio`, so there is no layout shift while images load.

**Scroll behaviour** — every page renders `MasonryGrid`, which owns the scroll container and restores the offset from `ScrollStateService` (shared/services) once content is present; infinite scroll fires when `scrollTop + clientHeight + 300 >= scrollHeight`.

**Styling** — Tailwind CSS 4 via `@tailwindcss/postcss` (`.postcssrc.json`), no config file; `src/styles.css` holds the `@theme` tokens (dark surfaces `ink-*`, accent `brand-*`), the custom utilities (`glass`, `text-gradient`, `skeleton`) and a couple of unlayered rules (`.side-drawer`, `.nav-item.is-active`) that must stay outside a layer to win over utilities. Icons are Font Awesome classes.

**Environment** — `src/environments/environment.ts` (+ `.development.ts` swapped in the `development` configuration) holds the Giphy base URL and API key. The key is committed in the repo; do not add new secrets there.

## Gotchas

- **No `baseUrl`** — TypeScript 6 deprecates it and TypeScript 7 removes it. The `@environments/*` alias lives in `tsconfig.json` `paths` as a relative path (`./src/environments/*`); all other imports must be relative (`../../interfaces/gif.interface`). Adding a `baseUrl` back will break the build.
- **Dead duplicates were removed** — the old `pages/* copy/` folders and `components/gif-list/` (replaced by `MasonryGrid`) are gone. Keep it that way: `src/**/*.ts` is type-checked and bundled, so leftover copies break the build when an API changes.
- **`src/app/app.spec.ts`** checks that the `router-outlet` is rendered (the old `should render title` case expected the old scaffold `<h1>` and was fixed).
- Comments in this repo are written in Spanish; keep that convention for comments and UI copy.
