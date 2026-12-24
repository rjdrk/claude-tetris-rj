# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Tetris in vanilla JS + HTML5 Canvas. No dependencies, no build, no tests, no linter. README.md (Spanish) documents controls and customization.

## Run

Open `index.html` directly, or serve statically: `python3 -m http.server 8000` (then http://localhost:8000).

## Architecture

Three files, all logic in `game.js` (single script, global scope, `'use strict'`):

- `index.html` — fixed DOM ids that `game.js` looks up at load (`board`, `next-canvas`, `hold-canvas`, `combo`, `b2b`, `sound-toggle`, `ability-actions`, `challenge-actions`, `objective-section`, `objective-label`, `objective-value`, `objective-note`, `undo-btn`, `energy-section`, `energy-fill`, `energy-hint`, `preview-section`, `preview-label`, `extra-canvas`, `score`, `lines`, `level`, `overlay`, `overlay-title`, `overlay-score`, `restart-btn`, `menu-btn`, `menu-actions`, `game-actions`). Renaming an id breaks the game. Canvas size (300×600) must equal `COLS*BLOCK` × `ROWS*BLOCK`.
- `style.css` — layout/theme only.
- `game.js` — state lives in module-level `let` variables (`board`, `current`, `queue`, `score`, ...), reset by `init()`. `screen` (`menu`/`playing`/`paused`/`ability`/`over`) decides what runs; the page starts in `showMenu()`.
  - Pieces are numeric matrices; the cell value (1–7 standard, 8–12 Arcade pieces, 13 wildcard, 14 garbage, 15–19 power-ups) is both the piece type and the index into `COLORS`; `ICONS` adds the glyph. `mode` (`classic`/`arcade`/`challenge`) gates the extra pieces; challenge rules live in the `CHALLENGES` table and are read through `rules`. `0` = empty. The board stores these values after `merge()`.
  - Flow: `loop(ts)` (requestAnimationFrame, accumulates `dropAccum` vs `dropInterval`) → `lockPiece()` = `merge()` → `scoreLock(clearLines(), isTSpin())` (combo, B2B, score/level/`dropInterval`, effects) → `spawn()` (shifts `queue`, refills it to `QUEUE_SIZE`, game over if spawn collides).
  - Hold stores only the piece type (`hold`), so it returns in spawn orientation; `holdUsed` is cleared in `lockPiece()`.
  - Pause/game over cancel the rAF (`animId`); resume/restart re-enter via `loop`/`init`. Input is a single `keydown` handler that is ignored unless `screen === 'playing'` (except `M`, `P`/`Escape` and the ability screen, where `Escape` cancels); after `resume()`, auto-repeat events are ignored until a fresh keypress. The pause menu (`#pause-actions`, `resume-btn`, `controls-btn`, `pause-controls` filled with a clone of the side panel's list, `start-level`) sets `startLevel`, which `init()` copies to `runStartLevel` for the next Classic/Arcade game; challenges keep their own level. `dt` is capped at `MAX_FRAME_MS`.
  - A power-up lock runs `activatePowerUp()` (which then calls `clearLines`) instead of the normal scoring path.
  - Undo relies on `saveSnapshot()` in `lockPiece()`: new per-game state that a placement changes must be added there.
  - `collide(shape, ox, oy)` is the shared collision check (used by movement, rotation wall kicks, ghost, drop). Rotation is `rotateCW` + horizontal kicks `[0,-1,1,-2,2]`.
  - Scoring: `LINE_SCORES[cleared]` (or `TSPIN_SCORES`) `* level * combo`, ×1.5 on back-to-back, plus Perfect Clear; soft drop +1/cell, hard drop +2/cell; level = `floor(lines/10)+1` (offset by a challenge's `startLevel`); `dropInterval = max(100, 1000 - (level-1)*90)`.
