# Repository Guidelines

## Project Structure & Module Organization

MQTT Studio is a local-first Electron desktop MQTT client. The app lives in `app/`.

- `app/electron/` owns MQTT connections, SQLite persistence, exports, and IPC handlers. Keep broker, database, and filesystem access in the main process. Expose renderer operations through the typed `window.api` in `preload.ts`.
- `app/shared/` holds the IPC contract and Zod schemas. Match connection form fields to `schema.ts`.
- `app/src/` contains the React renderer. Put feature code in `features/connection/` or `features/explorer/`, reusable UI in `components/`, and TanStack Router routes in `routes/`. The router plugin generates `routeTree.gen.ts` during development and builds.
- Renderer assets live in `app/src/assets/` and `app/public/`. Packaging icons live in `app/build/`.

## Build, Test, and Development Commands

Run these commands from `app/` with Node.js 20 or later.

- `npm ci` installs the locked dependencies. Run `npm run rebuild-deps` afterward to rebuild `better-sqlite3` for Electron.
- `npm run dev` launches Electron in development mode.
- `npm run build` bundles the main process, preload, and renderer into `out/`. `npm run preview` launches the built app.
- `npm run dist` packages installers for the current platform in `release/`. Use `dist:mac`, `dist:win`, or `dist:linux` for a specific platform.

## Coding Style & Naming Conventions

Use TypeScript with two-space indentation. Match surrounding quote and semicolon style. Use PascalCase for React component names, `use*` for hooks, and follow nearby filenames, such as `use-bridge.ts` and `GeneralTab.tsx`. Use `@/` for renderer imports and `@shared/` for shared modules. `app/eslint.config.js` describes lint rules, but the project has no npm lint script.

## Testing Guidelines

The repository has no automated test suite or coverage target. Run `npx tsc -p tsconfig.app.json --noEmit` for the renderer and `npx tsc -p tsconfig.node.json --noEmit` for Electron and shared code. Smoke-test affected flows with a test broker, including connect, subscribe, publish, and live updates as relevant.

## Commit & Pull Request Guidelines

Use short, imperative subjects with prefixes common in history, such as `fix: preserve broker reconnect settings`. In PRs, describe the change, link related issues, list checks performed, and include screenshots for visible UI changes.
