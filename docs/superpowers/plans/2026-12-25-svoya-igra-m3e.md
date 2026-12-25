# «Своя Игра» (M3 Expressive Edition) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a smooth, offline-first, one-click USB-portable «Своя Игра» web game in Material 3 Expressive (M3E) style with locally bundled `Unbounded` typography, custom SVG icons (zero emojis), 3-team default live scoring, and an editable `pack.js` + `media/` folder for meme questions.

**Architecture:** React 19 + TypeScript + Vite + Motion (`motion/react`) + CSS custom properties for 4 M3E tonal palettes (dark & light modes). Game logic lives in pure TypeScript reducers/modules tested with Vitest. The production build uses `vite-plugin-singlefile` and classic inline output targeting `portable/index.html` alongside editable `portable/pack.js` (`window.SVOYA_IGRA_PACK`) and `portable/media/`, ensuring zero CORS issues on `file://`.

**Tech Stack:** React 19, TypeScript 5, Vite 6, `motion` (`motion/react`), `@fontsource/unbounded`, `vite-plugin-singlefile`, Vitest, Web Audio API.

**Spec:** `docs/superpowers/specs/2026-12-25-svoya-igra-design.md`

## Global Constraints

- Style: Material 3 Expressive (M3E) tonal elevation surfaces, shape morphing (20px->14px tiles, pill->16px buttons), 4 dynamic color seeds (Iris, Matcha, Coral, Lagoon), Dark default + Light toggle.
- Font: `Unbounded` (weights 400, 500, 600, 700, 800) bundled locally via `@fontsource/unbounded` with `tabular-nums` for scores and values. Zero external CDN font calls.
- Icons: 100% custom inline SVG icons. Zero Unicode emojis anywhere in UI, demo pack, or copy.
- Layout: Game board strictly fits inside `100dvh` (`overflow: hidden`) from 1280×720 to 1920×1080+ without scrolling.
- Offline USB Portability: `portable/index.html` must open directly via `file://` in one click with zero CORS errors, reading `portable/pack.js` via `<script src="./pack.js"></script>` and loading images/video/audio from `portable/media/`.
- Teams: Default 3 teams (editable 2–6), inline name editing, SVG shape badges, live scoring, manual score adjustment, Undo (up to 20 actions), and `localStorage` autosave.
- Motion: GPU-only transitions (`transform`, `opacity`), M3E spatial/effects springs, `layoutId` shared-element expansion from grid tile to question overlay, `prefers-reduced-motion` support.

## Review Focus

1. **`file://` launch & missing/broken `pack.js`:** Opening `portable/index.html` directly from disk when `window.SVOYA_IGRA_PACK` is missing, malformed, or lacks a final round must gracefully fall back to the built-in demo pack with a clear Russian banner and never crash.
2. **Negative/zero scores during Auction and Final Round:** When a team has `score <= 0`, auction max bid must fall back to the question nominal value and final round must allow a friendly classroom bid (1–100) so no team is locked out or causes `NaN` / negative bids.
3. **Media playback cleanup:** Closing a question, revealing an answer, or switching rounds must immediately pause and reset any playing `<audio>` or `<video>` elements so meme audio never leaks onto the board.
4. **Undo consistency across tile states & scores:** Undoing a correct/wrong answer or manual score change must restore both the exact previous team scores, active turn, and tile played state without corrupting history.
5. **Corrupt or schema-mismatched `localStorage` state:** Loading stale/corrupted JSON from `localStorage` (or a different pack ID) must safely ignore it and start cleanly without crashing the lobby.

---

## File Structure

- `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html` — Project setup, Vite singlefile build outputting to `portable/`, and test config.
- `public/pack.js` & `public/media/demo-meme-cat.svg`, `public/media/demo-meme-brain.svg` — Editable pack template and clean vector placeholder media copied into `portable/`.
- `src/types/game.ts` — All TypeScript interfaces for packs, rounds, questions, teams, settings, history, and game phases.
- `src/data/demoPack.ts` — Built-in fallback demo pack (2 rounds × 5×5 + Final round with 5 themes, showcasing text, image, audio/video slots, Cat-in-a-Bag, and Auction).
- `src/engine/packLoader.ts` — Validates and normalizes `window.SVOYA_IGRA_PACK` or uploaded JSON with graceful fallback and error diagnostics.
- `src/engine/gameReducer.ts` — Pure state machine for lobby setup, board navigation, question scoring (normal/cat/auction), manual score adjustments, final round elimination/wagers/resolution, Undo stack, and `localStorage` persistence.
- `src/engine/sound.ts` — Zero-dependency Web Audio API synthesizer for soft M3E UI feedback sounds (tile open, correct, wrong, special, timer tick, finish fanfare).
- `src/styles/tokens.css` & `src/styles/global.css` — M3E 4-palette dark/light CSS variables, `Unbounded` imports, morphing button/tile primitives, projector-safe `100dvh` layout rules, reduced-motion media queries.
- `src/components/Icons.tsx` — Complete custom SVG icon set + 6 M3E expressive team shape emblems (0 emojis).
- `src/components/AnimatedNumber.tsx` — Smooth tabular-nums animated score counter.
- `src/components/LobbyScreen.tsx` — Start screen with 3 default editable team cards, badge/color picker, timer/sound toggles, pack upload/status, resume button.
- `src/components/TopBar.tsx` — Compact M3E header with round selector, theme dark/light toggle, 4-palette picker, sound, fullscreen, Undo, and host menu.
- `src/components/GameBoard.tsx` — Full-viewport non-scrolling category + price tile grid with `layoutId` shared-element cards and host shift-click reopen.
- `src/components/TeamDock.tsx` — Bottom 3-team (2–6) live scoreboard with active turn highlight, leader crown SVG, floating score delta pills, quick `±100` controls, and direct score editing.
- `src/components/QuestionStage.tsx` — Shared-element expanded question overlay: Cat-in-a-Bag & Auction pre-screens, wavy SVG progress timer, image/video/audio/text stage with guaranteed media stop on unmount, revealable answer card, and 1–6 keyboard-shortcut team scoring bar.
- `src/components/FinalRound.tsx` — 3-step final round: theme elimination grid, friendly classroom wager entry, final question + per-team correct/wrong resolution.
- `src/components/PodiumScreen.tsx` — Animated M3E winners podium with SVG medals, stats, and replay/lobby actions.
- `src/App.tsx` & `src/main.tsx` — Root orchestrator tying state, autosave, theme/palette persistence, and `MotionConfig` (`reducedMotion="user"`).
- `tests/packLoader.test.ts` & `tests/gameReducer.test.ts` — Vitest unit tests covering all game logic and all 5 Review Focus items.

---

### Task 1: Project Scaffold, Vite Singlefile Portable Pipeline, and `pack.js` Template

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`
- Create: `public/pack.js`, `public/media/demo-meme-cat.svg`, `public/media/demo-meme-brain.svg`
- Create: `scripts/verify-portable.mjs`

- [ ] **Step 1:** Initialize `package.json` with React 19, TypeScript, Vite, `motion`, `@fontsource/unbounded`, `vite-plugin-singlefile`, and Vitest, then install packages via `npm.cmd install`.
- [ ] **Step 2:** Configure `vite.config.ts` with `viteSingleFile({ removeViteModuleLoader: true })` and `build.outDir = 'portable'` so `npm.cmd run build` emits a self-contained `portable/index.html` alongside `portable/pack.js` and `portable/media/`, with `<script src="./pack.js"></script>` in `index.html`.
- [ ] **Step 3:** Create `public/pack.js` with well-commented Russian schema (`window.SVOYA_IGRA_PACK`) and custom vector placeholder SVGs in `public/media/`.
- [ ] **Step 4:** Verify `npm.cmd run build` succeeds and produces `portable/index.html` + `portable/pack.js` + `portable/media/`.

---

### Task 2: Types, Pack Loader, and Game Engine State Machine (TDD)

**Files:**
- Create: `src/types/game.ts`, `src/data/demoPack.ts`, `src/engine/packLoader.ts`, `src/engine/gameReducer.ts`, `src/engine/sound.ts`
- Test: `tests/packLoader.test.ts`, `tests/gameReducer.test.ts`

- [ ] **Step 1:** Define TypeScript types in `src/types/game.ts` and built-in fallback pack in `src/data/demoPack.ts` (zero emojis).
- [ ] **Step 2:** Write failing tests in `tests/packLoader.test.ts` covering valid pack parsing, missing/malformed `window.SVOYA_IGRA_PACK` fallback, missing final round handling, and JSON upload validation.
- [ ] **Step 3:** Implement `src/engine/packLoader.ts` (`loadPackFromGlobal`, `parsePackJson`, `validatePack`) and verify tests pass.
- [ ] **Step 4:** Write failing tests in `tests/gameReducer.test.ts` covering 3-team initialization, team rename/add/remove (clamped 2–6), normal scoring (correct/wrong/pass), Cat-in-a-Bag & Auction bids (including `score <= 0` fallback), manual score edits, Undo stack restoration, Final Round elimination/wagers/resolution (including `score <= 0` friendly classroom bid), and corrupt `localStorage` hydration fallback.
- [ ] **Step 5:** Implement `src/engine/gameReducer.ts` and `src/engine/sound.ts`, run `npm.cmd test`, and verify all tests pass.

---

### Task 3: M3 Expressive Design System, `Unbounded` Typography, and Custom SVG Icons

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`, `src/components/Icons.tsx`, `src/components/AnimatedNumber.tsx`

- [ ] **Step 1:** Implement `src/styles/tokens.css` with all 4 M3E tonal palettes (`iris`, `matcha`, `coral`, `lagoon`) in both `dark` and `light` themes, semantic success/error/special tokens, M3E radii, and spring timing custom properties.
- [ ] **Step 2:** Implement `src/styles/global.css` importing `@fontsource/unbounded/{400,500,600,700,800}.css`, strict `100dvh` projector layout, M3E button/tile morph classes, tabular-nums helpers, and `prefers-reduced-motion` support.
- [ ] **Step 3:** Implement `src/components/Icons.tsx` (all UI icons + 6 expressive M3E team shape emblems, zero emojis) and `src/components/AnimatedNumber.tsx`.

---

### Task 4: Lobby, TopBar, GameBoard, and TeamDock

**Files:**
- Create: `src/components/LobbyScreen.tsx`, `src/components/TopBar.tsx`, `src/components/GameBoard.tsx`, `src/components/TeamDock.tsx`

- [ ] **Step 1:** Build `LobbyScreen.tsx` with 3 default inline-editable team cards, SVG shape/color pickers, add/remove teams (2–6), timer/sound toggles, pack info + `.json` file loader, and Continue/Start buttons.
- [ ] **Step 2:** Build `TopBar.tsx` with round switcher, next-round CTA when round completes, dark/light toggle, 4-color palette popover, sound toggle, fullscreen toggle, Undo button, and host menu (reset/lobby/rename).
- [ ] **Step 3:** Build `GameBoard.tsx` with responsive `100dvh` non-scrolling category + value grid, `motion.button` with `layoutId={`tile-${question.id}`}` for smooth shared-element expansion, subtle spent-tile state, and `Shift+Click` reopen for host.
- [ ] **Step 4:** Build `TeamDock.tsx` with 3-team live scoreboard, active turn tonal container, SVG crown on leader, animated rolling score + floating `+300`/`-300` delta pills, hover `±100` controls, and click-to-edit exact score popover.

---

### Task 5: QuestionStage (Media + Special Questions), FinalRound, Podium, and App Wiring

**Files:**
- Create: `src/components/QuestionStage.tsx`, `src/components/FinalRound.tsx`, `src/components/PodiumScreen.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`

- [ ] **Step 1:** Build `QuestionStage.tsx` with `layoutId` expansion, Cat-in-a-Bag & Auction M3E pre-screens, wavy SVG progress timer (`Space` pause/resume), text/image/video/audio media renderers (image click-to-zoom, audio custom equalizer player, strict cleanup pausing all media on close/unmount), answer reveal (`Enter`), and bottom 1–6 team scoring bar (`1`–`6`, `+`, `-`, `Esc`).
- [ ] **Step 2:** Build `FinalRound.tsx` (theme elimination -> friendly classroom wagers -> final question & per-team check) and `PodiumScreen.tsx` (animated M3E podium + stats + replay).
- [ ] **Step 3:** Wire everything in `src/App.tsx` and `src/main.tsx` with `MotionConfig reducedMotion="user"`, `localStorage` autosave, theme/palette persistence, and keyboard navigation.

---

### Task 6: Portable USB Build, Automated Tests, and Live Visual + `file://` Verification

**Files:**
- Verify: `portable/index.html`, `portable/pack.js`, `portable/media/*`

- [ ] **Step 1:** Run `npm.cmd test` and `npx.cmd tsc --noEmit` — confirm 0 TypeScript errors and 100% passing unit tests.
- [ ] **Step 2:** Run `npm.cmd run build` and verify `portable/index.html` contains zero external font/CDN URLs, zero external ES module scripts, and embeds `@fontsource/unbounded` offline.
- [ ] **Step 3:** Open `file:///d:/Игры/portable/index.html` in a real headless/webview check (or dev server + `file://` verification) to inspect Lobby, Board, Question expansion, Special Question, Light/Dark themes, and Podium visually and verify zero console/CORS errors.
