# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Tetris in vanilla JS + HTML5 Canvas. No dependencies, no build, no tests, no linter. README.md (Spanish) documents controls and customization.

## Run

Open `index.html` directly, or serve statically: `python3 -m http.server 8000` (then http://localhost:8000).

## Architecture

Three files, all logic in `game.js` (single script, global scope, `'use strict'`):

- `index.html` — fixed DOM ids that `game.js` looks up at load (`board`, `next-canvas`, `score`, `lines`, `level`, `overlay`, `overlay-title`, `overlay-score`, `restart-btn`). Renaming an id breaks the game. Canvas size (300×600) must equal `COLS*BLOCK` × `ROWS*BLOCK`.
- `style.css` — layout/theme only.
- `game.js` — state lives in module-level `let` variables (`board`, `current`, `next`, `score`, ...), reset by `init()`.
  - Pieces are numeric matrices; the cell value (1–7) is both the piece type and the index into `COLORS`. `0` = empty. The board stores these values after `merge()`.
  - Flow: `loop(ts)` (requestAnimationFrame, accumulates `dropAccum` vs `dropInterval`) → `lockPiece()` = `merge()` → `clearLines()` (updates score/level/`dropInterval`) → `spawn()` (promotes `next`, game over if spawn collides).
  - Pause/game over cancel the rAF (`animId`); resume/restart re-enter via `loop`/`init`. Input is a single `keydown` handler that is ignored while `paused || gameOver`.
  - `collide(shape, ox, oy)` is the shared collision check (used by movement, rotation wall kicks, ghost, drop). Rotation is `rotateCW` + horizontal kicks `[0,-1,1,-2,2]`.
  - Scoring: `LINE_SCORES[cleared] * level`; soft drop +1/cell, hard drop +2/cell; level = `floor(lines/10)+1`; `dropInterval = max(100, 1000 - (level-1)*90)`.
