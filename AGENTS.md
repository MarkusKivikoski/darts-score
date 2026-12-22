# Dartshub — agent guide

## What this repo is

A mobile-first X01 darts scorekeeper: per-dart entry, official out-rules,
bust logic, checkout suggestions, legs/sets formats. It started life as a tool
inside the `toolbox` repo and was split out on 2026-12-19 because it outgrew it.

Today there is no backend, no auth and no database. Everything runs
client-side and persists in `localStorage`. The site is a statically exported
Next.js app (`output: "export"`) deployed to Netlify by GitHub Actions.

## Roadmap / open decisions

- Deferred features: per-player statistics, a dartboard hot-zone view.
- End goal: light user accounts + a real database (log in on a friend's
  phone). That means dropping static export and adding a backend — an
  explicit architecture decision to raise with the user before starting.
- While building stats, keep data shaped so it can later sync to a backend:
  stable player identity, a per-dart log (a turn's starting score can be
  replayed from `turns`).
- Haptics use the Vibration API, which iPhone Safari doesn't support.

## Layout

Four layers. Imports only ever go down the list — ESLint enforces it
(`eslint.config.mjs`):

1. `app/` — the only route, plus `app/_components/`: `DartsTracker` (which
   screen is showing) and `AppHeader`.
2. `features/` — one folder per area of the app. Features never import each
   other.
   - `setup/` — choosing players, mode and rules.
   - `play/` — the game in progress: `GameView` and `useDartsGame`, then
     `x01/` and `killer/` for each mode's screen, `common/` for what both
     use (keypad, status, actions) and `effects/` for the animations.
   - `stats/` — `match/` (one game), `lifetime/` (all games), `common/`.
   - `history/` — finished games and their backup.
   - `settings/` — theme, language, clearing data.
3. `domain/` — game logic with zero React imports, unit-tested next to it.
   - `core/` — darts, players and game identity, shared by every mode.
   - `x01/`, `killer/` — each mode's rules (`*Rules`), state machine
     (`*Game`) and text (`*Copy`).
   - `game/` — `gameMode.ts`, the `Game` union (X01 | Killer) and the
     per-mode dispatch for create / throw / normalize / rematch. A new mode
     plugs in here.
   - `history/` — saved games and the lifetime stats computed from them.
   - `testing/` — fixtures for the unit tests.
4. `shared/` — knows nothing about darts: `ui/` (generic controls,
   `styles.ts`), `hooks/`, `storage/`, `i18n/` (all user-facing text),
   `lib/` (generic helpers).

Where does new code go?

- Used by one feature → in that feature, next to what uses it. Hooks, helpers,
  constants and tests sit beside their component; there are no `components/`
  or `hooks/` subfolders inside a feature.
- Needs the spec to explain _why_ it does what it does (e.g. "checkout
  suggestions follow official out-rules") → `domain/`.
- Could be pasted into an unrelated project unchanged and is used by several
  features → `shared/`.
- Don't add catch-all files (`utils.ts`, `constants.ts`). Name the file after
  what it holds.
- Never let two files in a folder differ only by letter case or extension
  (`Dartboard.tsx` / `dartboard.ts`): on Windows they resolve to each other.

## Workflow

Before writing implementation code for anything non-trivial, propose a file
breakdown (component tree + hooks + what state/logic lives where) as a short
list. Wait for confirmation, then implement file by file, not as one giant
component.

Checks: `npm test`, `npm run lint`, `npm run build`.

## Component structure

- No component file should exceed ~150 lines unless absolutely necessary. If
  one is trending past that, stop, think whether it needs to be this big, and
  split if needed before continuing.
- A function component defined inline inside another component's file
  (rather than at module scope and exported) is a smell — give it its own
  file next to it, even if only used once today.
- Stateful logic that isn't rendering (persistence, drag/reorder,
  subscriptions, polling) belongs in a custom hook in its own file, named
  `use<Thing>`, not inlined in the component body.
- Two near-duplicate JSX blocks gated by a mode/variant should be split into
  two named components, not left as inline branches.
- Config/copy objects (labels, tone maps, static text per mode) live in their
  own file, not at the top of the component file.
- One default export per file, named to match the filename.
- Custom hooks return either a single value/tuple (`useX(): [state, setState]`)
  or a named object (`useX(): { value, setValue }`) — never a bare positional
  array with more than 2 elements.
- No `useEffect` for derived state — if a value can be computed from
  props/state during render (or via `useMemo`), it's not an effect.
- No barrel (`index.ts` re-export) files; import from the file itself.

## Naming & readability

- Never use single-letter or otherwise non-semantic variable names, even in
  short callbacks. Write the noun.

```ts
// Bad
players.map((p) => p.name);

// Good
players.map((player) => player.name);
```

This applies everywhere: `.map`, `.filter`, `.reduce`, destructuring, loop
variables — not just top-level variables.

- No abbreviations in identifiers unless truly universal (`id`, `url`,
  `props` are fine; `btn`, `usr`, `cfg` are not).
- Boolean props/state are prefixed `is`/`has`/`should` (`isLoading`,
  `hasError`, `shouldReset`) — never a bare adjective. Reserve bare `error`
  for the actual error object/message, not a boolean flag.
- Event handler props are named `onX`; the implementations they're wired to
  are named `handleX` (`onSubmit={handleSubmit}`, not `onSubmit={submit}`).

## No slop code

- No module-level mutable counters or globals used to fake unique IDs. Use
  `crypto.randomUUID()` for IDs generated outside render, or React's
  `useId()` when the ID is tied to a specific component instance. Don't wrap
  an ID counter in `useState` either.
- No `any`. If a type is genuinely unknown at that point, use `unknown` and
  narrow it before use.
- No magic numbers or magic strings. Any literal that isn't self-evidently a
  one-off — timeouts, thresholds, breakpoints, animation durations, debounce
  delays, `maxLength`, retry counts, storage key versions — gets hoisted to a
  named `const`: at module scope, or in a file named after what it holds once
  several files need it.

```ts
// Bad
setTimeout(() => setConfirmReset(false), 3000);

// Good
const RESET_CONFIRM_TIMEOUT_MS = 3000;
setTimeout(() => setConfirmReset(false), RESET_CONFIRM_TIMEOUT_MS);
```

Same applies to a repeated Tailwind class string that encodes a design
decision (a specific "danger" border color, a specific shadow) — pull it into
a constant or design-token map instead of repeating the literal.

- Prefer discriminated unions over optional-field soup for variant state.

## Types

- Derive types from Zod schemas (or similar) at I/O boundaries — form input,
  localStorage reads, any external data — rather than hand-writing parallel
  interfaces that can drift from validation.
- `normalizeXxx()` migration functions should return the validated/derived
  type, not `any`/`unknown` cast through.

## localStorage persistence

Use `useLocalStorageState` from `@/shared/storage/useLocalStorageState` (built on
`useSyncExternalStore`; its React-free core lives in
`localStorageStore.ts` next to it and is unit-tested). Do **not** hand-roll a
two-effect "hydration guard" — synchronous `setState` in a mount effect trips
`react-hooks/set-state-in-effect`.

```ts
const { value, setValue, hydrated } = useLocalStorageState({
  storageKey: "darts-score.<purpose>.v<n>",
  defaultValue: DEFAULT_THING,        // module-level const
  normalize: normalizeStoredThing,    // module-level const
  legacy: { storageKey: OLD_KEY, migrate: fromLegacy }, // optional old-key fallback
});
```

- `defaultValue`, `normalize` and `legacy` must be stable module-level values
  — `defaultValue` doubles as the prerender snapshot.
- The prerender and hydration render see `defaultValue`; use `hydrated`
  (false until after hydration) to gate a `Loading…` placeholder.
- Writes happen synchronously in `setValue` (which also accepts updater
  functions). Edits in another tab propagate via the `storage` event.

Key naming convention: `darts-score.<purpose>.v<n>`, kept in
`shared/storage/storageKeys.ts`. When a stored schema
gains fields, extend the `normalizeXxx()` function so it backfills defaults at
load time; for a key/shape change, bump `v<n>` and read the old key via the
`legacy` option.

## Styling

- Tailwind v4 (PostCSS-based) — no config file, utilities only.
- Mobile-first: base styles for mobile, `sm:`/`lg:` for wider screens. This
  is used one-handed at the oche, so the keypad stays fixed to the bottom.
- Palette: zinc neutrals, emerald accent (primary actions / active state),
  amber warnings/undo.
- Cards: `rounded-2xl border bg-white dark:bg-zinc-900` — always support dark
  mode via `dark:` prefix.
- Numbers: `tabular-nums` on any figure that changes value at runtime.

## Path alias

`@/*` maps to the repo root. Use it for all cross-folder imports, and `./` within
a folder. `../` is a lint error.

---

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may
all differ from your training data. Read the relevant guide in
`node_modules/next/dist/docs/` before writing any code. Heed deprecation
notices.
