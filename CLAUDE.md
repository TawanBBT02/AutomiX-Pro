# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AutomiX Pro is a Smart Garage Operations OS — a single-page React app for managing an auto repair shop: Kanban repair pipeline, parts inventory, vehicle/customer records, quotations/billing, technician scheduling, and analytics. The UI is bilingual (Thai/English) with three theme modes (dark/light/midnight).

This is a **client-only demo application**. There is no backend — all data lives in React state and is persisted to `localStorage`. The project was scaffolded from an AI Studio template (note `metadata.json` and the `react-example` package name).

## Commands

- `bun install` — install dependencies (a `bun.lock` is present; npm/yarn also work)
- `bun run dev` — start Vite dev server on port 3000 (`0.0.0.0`)
- `bun run build` — production build to `dist/`
- `bun run lint` — type-check only (`tsc --noEmit`). There is no ESLint config and **no test runner is configured** — there are no test commands.
- `bun run clean` — remove `dist/` and `server.js`

Note: `vite.config.ts` disables HMR and file watching when `DISABLE_HMR=true` (set by AI Studio during agent edits). Do not modify this — it prevents flicker during automated edits.

## Architecture

### State: ShopContext (the single source of truth)

Everything flows through [src/context/ShopContext.tsx](src/context/ShopContext.tsx), a React Context wrapped by `ShopProvider` at the app root ([src/App.tsx](src/App.tsx)). Components consume it via the `useShop()` hook. The context holds:

- **Core data arrays**: `customers`, `vehicles`, `technicians`, `inventory`, `repairOrders`, `serviceHistory`, `notifications`, `toasts`
- **UI/navigation state**: `currentScreen` (a `ScreenType` union), modal/drawer open state, `currentRole`, `theme`, `language`
- **All mutating actions** (CRUD for jobs/parts/customers/vehicles/technicians, `moveJobStage`, `closeJobWithDeduction`, etc.) — these are where business logic lives, not in components.

When adding a new entity type or action, extend `ShopContextType`, implement the action here, and expose it via the Provider value. Components should not hold duplicate copies of this data.

### Persistence model

Each core data array initializes from `localStorage` (key prefix `autofix_hub_`) if present, otherwise from seed data in [src/data/initialData.ts](src/data/initialData.ts). Every array has a `useEffect` that writes changes back to `localStorage`. `resetToDefaultData()` clears storage and restores the seeds. **Important consequence**: changing seed data in `initialData.ts` will not affect users who already have cached `localStorage` — they must reset or clear storage to see new seeds.

### Cross-entity business logic

Closing a job (`closeJobWithDeduction`) is the key cascade: it deducts used `PartLineItem` quantities from `inventory` (recomputing `StockStatus`), sets the job to `Closed`, and auto-creates a `ServiceHistoryRecord` with computed totals and a default warranty. When adding new cascading behavior around job close, follow this same pattern of sequencing `setRepairOrders` → `setInventory` → `setServiceHistory` and emitting a toast.

### Types

All domain types are centralized in [src/types.ts](src/types.ts) (`RepairOrder`, `Vehicle`, `InventoryPart`, `Technician`, etc.). Type definitions and the `ShopContextType` interface are the contracts — keep them in sync when changing shapes. Note `RepairOrder.lineItems` is `{ parts: PartLineItem[]; labor: LaborLineItem[] }`.

### UI structure & theming

- [src/App.tsx](src/App.tsx) renders a `Sidebar` + `TopBar` + a `renderScreen()` switch over `currentScreen`. **All modals/drawers/toasts are mounted globally at the App level** (open state lives in context), so opening one is a context call, not local component state.
- Components are grouped by domain under `src/components/<domain>/` matching the screens (kanban, inventory, customers, billing, staff, reports, dashboard) plus `layout/` and `common/`.
- Styling is **Tailwind v4** (via `@tailwindcss/vite`, imported in [src/index.css](src/index.css)). Colors are driven by CSS variables (`--heat`, `--coolant`, `--volt`, etc.) and the signature `.blueprint-grid` / `.hazard-stripe` background textures. Light theme is applied via `[data-theme="light"]` CSS overrides that remap the dark palette using `!important` — when adding dark-specific utility classes, expect them to be overridden in light mode.
- The `t` translation object (from [src/i18n/translations.ts](src/i18n/translations.ts)) is exposed from context; use `t.key` rather than hardcoding Thai/English strings. The app defaults to Thai (`th`).

### Path alias

`@/*` resolves to the repo root (configured in both `tsconfig.json` and `vite.config.ts`). Note this points at the **root**, not `src/` — imports look like `@/src/components/...`.

## Environment

`.env.example` documents `GEMINI_API_KEY` and `APP_URL`. In the AI Studio environment these are injected at runtime; the app declares `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` in `metadata.json`, but the current client code does not make Gemini calls. If you add AI features, follow the AI Studio secrets pattern rather than committing keys.
