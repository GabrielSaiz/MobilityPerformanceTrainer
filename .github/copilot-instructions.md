# Copilot instructions

## Project shape

- This is a browser-only React 18 and TypeScript application built with Vite. It has no application server or account system; active progress and history stay in the browser's LocalStorage. The Vite PWA plugin provides installability and offline support.
- `src/App.tsx` owns the current page and application state, coordinates session lifecycle and persistence, and renders the page components. Navigation is local state, not a URL router.
- `src/types/training.ts` defines shared exercise and workout shapes; `src/types/mobility.ts` extends them with mobility-specific exercise, routine, and progress types.
- The data model is linked by stable IDs: `src/data/mobilityExercises.ts` is the exercise catalog, `src/data/mobilityRoutines.ts` defines blocks and prescriptions referencing exercise IDs, and `src/data/sessions.ts` composes routines into sessions. Keep those references consistent when editing data; IDs also appear in saved progress. Sessions are fixed, and their equipment lists are derived from the exercise catalog.
- `src/pages/` contains the main screens; reusable UI and timer behavior live in `src/components/`. `src/services/storage.ts` validates and reads/writes versioned LocalStorage state. `src/services/historyTransfer.ts` validates JSON exports and merges imported history by session ID without replacing the active session.
- Routine and session elapsed times are derived from saved timestamps, so they survive navigation and reloads. The exercise/rest countdown is separate transient UI state in `src/components/RestTimer.tsx`; it uses deadlines rather than assuming interval callbacks run on time.
- The workspace-root `.mcp.json` configures Playwright MCP for interactive browser checks; VS Code/Copilot may ask you to approve starting the server.

## Commands

Use Node.js 20+ or 22.12+ with npm. `npm ci` installs the locked dependencies.

```bash
npm run dev
npm test
npm test -- src/App.test.tsx
npm test -- src/App.test.tsx -t "shows each routine's exercises"
npm run build
```

The build runs the TypeScript project check (`tsc -b`) before `vite build`. With Node.js 25+, run tests as `NODE_OPTIONS=--no-experimental-webstorage npm test`.

## Code and data conventions

- The interface and exercise descriptions are in Spanish; follow that language for user-facing text and exercise data. Keep TypeScript identifiers and code in English.
- Keep exercise content in the catalog and session prescriptions in routine data rather than duplicating them in page components. Routine exercises reference catalog entries by `exerciseId`; each referenced exercise must exist.
- `docs/matriz-ejercicios.md` records which exercises belong to which blocks and sessions. Update it when changing those assignments. Unassigned catalog exercises are intentionally not part of a routine yet.
- Persisted state is versioned and validated from `unknown` before use. If changing its shape or IDs, account for existing LocalStorage data and keep invalid or incompatible data from being silently overwritten. Surface storage and import failures to the user.
- Test with Vitest in jsdom and React Testing Library. App tests clear LocalStorage; use Vitest fake timers for elapsed-time and countdown behavior. Relevant existing tests include `src/App.test.tsx`, `src/pages/MobilityPage.test.tsx`, `src/components/RestTimer.test.tsx`, and `src/data/mobility.test.ts`.

## GitHub Pages

`.github/workflows/deploy-pages.yml` runs tests and builds on pushes to `main` (or manual dispatch). It passes `BASE_PATH` from the Pages configuration; `vite.config.ts` uses it for the app base path and PWA manifest. Preserve this configuration so project-page deployments and offline asset paths continue to work.
