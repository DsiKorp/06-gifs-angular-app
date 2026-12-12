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
| `interfaces/gif.interface.ts` | Internal `Gif` model (`id`, `title`, `url`) |
| `mapper/gif.mapper.ts` | Static mapper API response → `Gif[]` |
| `components/masonry-grid/` | Scroll container + 3-per-row grid, emits `scrolledToBottom` / `scrollPositionChange` |
| `components/gif-list/` | Simple list + item used only by the history page |
| `components/gifs-side-menu/` | Fixed menu; header + options (dynamic history entries are commented out) |
| `pages/` | `trending-page`, `search-page`, `gif-history-page` |

**`GifsService` specifics** — constructor kicks off `loadTrendingGifs()`. It holds two parallel paging flows (`trendingPage` / `trendingPageSearch`) and two "groups" computeds (`trendingGifGroup`, `trendingGifSearchGroup`) that slice results 3-by-3 for the grid layout. `searchGifs(query)` returns an `Observable<Gif[]>`; its `tap` side effect writes the query into `searchHistory` (a `Record<string, Gif[]>`) and appends to the results. A `computed` + `effect` pair mirrors `searchHistory` into `localStorage` under the key `gifs_history`, and it is rehydrated on service construction. The trending and search flows share the same `trendingGifsLoading` flag, so one blocks the other.

**Scroll behaviour** — `TrendingPage`/`SearchPage` keep their own scroll offset in `ScrollStateService` (shared/services) and restore it in `ngAfterViewInit`; infinite scroll fires when `scrollTop + clientHeight + 300 >= scrollHeight`. `MasonryGrid` encapsulates the same logic, but the two pages still duplicate it inline and do not use the component yet.

**Styling** — Tailwind CSS 4 via `@tailwindcss/postcss` (`.postcssrc.json`), no config file; `src/styles.css` only has `@import "tailwindcss"`. Icons are Font Awesome classes.

**Environment** — `src/environments/environment.ts` (+ `.development.ts` swapped in the `development` configuration) holds the Giphy base URL and API key. The key is committed in the repo; do not add new secrets there.

## Gotchas

- **No `baseUrl`** — TypeScript 6 deprecates it and TypeScript 7 removes it. The `@environments/*` alias lives in `tsconfig.json` `paths` as a relative path (`./src/environments/*`); all other imports must be relative (`../../interfaces/gif.interface`). Adding a `baseUrl` back will break the build.
- **`src/app/gifs/pages/* copy/` and `src/app/gifs/services/gifs.service copy.ts`** are dead duplicates committed by mistake. They are still type-checked and bundled (the `src/**/*.ts` include in `tsconfig.app.json`), so edits to them must keep compiling — but they are unreferenced; prefer deleting them over maintaining them.
- **`src/app/app.spec.ts`** has a failing case: `should render title` still expects the scaffold `<h1>Hello, gifs-app-angular</h1>`, but `app.html` only contains `<router-outlet />`. Fix the spec (not the template) if you need a green suite.
- Comments in this repo are written in Spanish; keep that convention for comments and UI copy.
