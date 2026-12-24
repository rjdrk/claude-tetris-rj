'use strict';

const COLS = 10;
const ROWS = 20;
const BLOCK = 30;

const COLORS = [
  null,
  '#4dd0e1', // I - cyan
  '#ffd54f', // O - yellow
  '#ba68c8', // T - purple
  '#81c784', // S - green
  '#e57373', // Z - red
  '#8ab4f8', // J - pale blue
  '#ffb74d', // L - orange
  '#f06292', // + - pink
  '#a1887f', // U - brown
  '#dce775', // Y - lime
  '#26a69a', // 1×1 - teal
  '#90a4ae', // 3×3 hueca - blue grey
  '#7e57c2', // comodín
  '#757575', // basura / bloque fijo
  '#ef5350', // bomba
  '#fbc02d', // rayo
  '#ec407a', // tinte
  '#8d6e63', // gravedad
  '#29b6f6', // congelar
];

const PIECES = [
  null,
  [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], // I
  [[2,2],[2,2]],                               // O
  [[0,3,0],[3,3,3],[0,0,0]],                  // T
  [[0,4,4],[4,4,0],[0,0,0]],                  // S
  [[5,5,0],[0,5,5],[0,0,0]],                  // Z
  [[6,0,0],[6,6,6],[0,0,0]],                  // J
  [[0,0,7],[7,7,7],[0,0,0]],                  // L
  [[0,8,0],[8,8,8],[0,8,0]],                  // +
  [[9,0,9],[9,9,9],[0,0,0]],                  // U
  [[0,0,0,0],[10,10,10,10],[0,10,0,0],[0,0,0,0]], // Y
  [[11]],                                     // 1×1
  [[12,12,12],[12,0,12],[12,12,12]],          // 3×3 hueca
  null,                                       // comodín (solo en tablero)
  null,                                       // basura / bloque fijo (solo en tablero)
  [[15]], [[16]], [[17]], [[18]], [[19]],     // power-ups
];

const LINE_SCORES = [0, 100, 300, 500, 800];
const TSPIN_SCORES = [400, 800, 1200, 1600]; // por 0-3 líneas
const EXTRA_ROW_SCORE = 200; // por cada fila a partir de la quinta
const B2B_MULTIPLIER = 1.5;
const PERFECT_CLEAR_SCORE = 2000;
const FLASH_MS = 200;
const POPUP_MS = 1000;
const T_TYPE = 3;
const STANDARD_TYPES = 7;
const PENTOMINO_TYPES = [8, 9, 10];
const SINGLE_TYPE = 11; // recompensa tras un Tetris
const HOLLOW_TYPE = 12;
const WILDCARD = 13; // una fila con comodín se limpia aunque le falte 1 hueco
const BOMB = 15, RAY = 16, TINT = 17, GRAVITY = 18, FREEZE = 19;
const POWERUPS = { [BOMB]: 'BOMBA', [RAY]: 'RAYO', [TINT]: 'TINTE', [GRAVITY]: 'GRAVEDAD', [FREEZE]: 'CONGELAR' };
const ICONS = { [WILDCARD]: '★', [BOMB]: '💣', [RAY]: '⚡', [TINT]: '🎨', [GRAVITY]: '⬇', [FREEZE]: '❄' };
const LINES_PER_POWERUP = 5; // solo en Arcade
const BLOCK_SCORE = 10; // por bloque destruido con bomba o rayo
const FREEZE_MS = 5000;
const ENERGY_PER_LINE = 10; // % de la barra, solo en Arcade
const MAX_ENERGY = 100;
const PREVIEW_PIECES = 10;
const SLOW_MS = 10000;
const GARBAGE = 14;
const CHALLENGES = {
  sprint: { name: 'Sprint', goal: '40 líneas en 2:00', lines: 40, timeLimit: 120000 },
  garbage: { name: 'Basura', goal: 'Sobrevive 2:00', survive: 120000, garbageEvery: 10000 },
  blocks: { name: 'Bloques fijos', goal: 'Elimina los bloques grises', fixedBlocks: true },
  invisible: { name: 'Invisible', goal: '20 líneas a ciegas', lines: 20, invisible: true },
  reverse: { name: 'Rotación inversa', goal: '40 líneas', lines: 40, startLevel: 5, reverseFrom: 7 },
};
// Filas inferiores del desafío "Bloques fijos"
const FIXED_LAYOUT = ['#........#', '##..##..##', '###.##.###', '##.####.##', '####..####'];
const PENTOMINO_CHANCE = 0.12; // solo en Arcade
const HOLLOW_CHANCE = 0.03;
const QUEUE_SIZE = 5;
const MAX_FRAME_MS = 100; // evita saltos tras cambiar de pestaña

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextCtx = nextCanvas.getContext('2d');
const holdCanvas = document.getElementById('hold-canvas');
const holdCtx = holdCanvas.getContext('2d');
const scoreEl = document.getElementById('score');
const linesEl = document.getElementById('lines');
const levelEl = document.getElementById('level');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayScore = document.getElementById('overlay-score');
const restartBtn = document.getElementById('restart-btn');
const menuBtn = document.getElementById('menu-btn');
const menuActions = document.getElementById('menu-actions');
const gameActions = document.getElementById('game-actions');
const themeToggle = document.getElementById('theme-toggle');
const root = document.documentElement;
const comboEl = document.getElementById('combo');
const b2bEl = document.getElementById('b2b');
const soundToggle = document.getElementById('sound-toggle');
const abilityActions = document.getElementById('ability-actions');
const challengeActions = document.getElementById('challenge-actions');
const objectiveSection = document.getElementById('objective-section');
const objectiveLabel = document.getElementById('objective-label');
const objectiveValue = document.getElementById('objective-value');
const objectiveNote = document.getElementById('objective-note');
const undoBtn = document.getElementById('undo-btn');
const energySection = document.getElementById('energy-section');
const energyFill = document.getElementById('energy-fill');
const energyHint = document.getElementById('energy-hint');
const previewSection = document.getElementById('preview-section');
const previewLabel = document.getElementById('preview-label');
const extraCanvas = document.getElementById('extra-canvas');
const extraCtx = extraCanvas.getContext('2d');
const recordsSection = document.getElementById('records-section');
const recordsNew = document.getElementById('records-new');
const recordsForm = document.getElementById('records-form');
const recordsName = document.getElementById('records-name');
const recordsBody = document.getElementById('records-body');
const recordsStats = document.getElementById('records-stats');
const recordsReset = document.getElementById('records-reset');

let board, current, queue, score, lines, level, lastTime, dropAccum, dropInterval, animId;
let hold, holdUsed; // tipo de pieza guardada; holdUsed bloquea hasta asentar
let combo = 0, b2b = false, lastRotate = false; // lastRotate: la última acción fue rotar
let maxCombo = 0; // mejor combo de la partida
let recordId = 0; // entrada del top que creó la última partida terminada
let flash = null, popup = null;
let nextPowerAt, freezeMs = 0;
let energy = 0, previewLeft = 0, slowMs = 0;
let snapshot = null, dropPoints = 0; // para deshacer la última colocación
let audioCtx, muted = false;
let mode = 'classic'; // 'classic' | 'arcade' | 'challenge'
let challenge, rules = {}; // rules: CHALLENGES[challenge] mientras se juega un desafío
let elapsed = 0, garbageMs = 0;
let screen = 'menu'; // 'menu' | 'playing' | 'paused' | 'ability' | 'over'

function createBoard() {
  return Array.from({ length: ROWS }, () => new Array(COLS).fill(0));
}

function randomPiece() {
  if (mode === 'arcade') {
    const roll = Math.random();
    if (roll < HOLLOW_CHANCE) return makePiece(HOLLOW_TYPE);
    if (roll < HOLLOW_CHANCE + PENTOMINO_CHANCE)
      return makePiece(PENTOMINO_TYPES[Math.floor(Math.random() * PENTOMINO_TYPES.length)]);
  }
  return makePiece(Math.floor(Math.random() * STANDARD_TYPES) + 1);
}

function makePiece(type) {
  const shape = PIECES[type].map(row => [...row]);
  return { type, shape, x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2), y: 0 };
}

function collide(shape, ox, oy) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const nx = ox + c;
      const ny = oy + r;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

function rotateCW(shape) {
  const rows = shape.length, cols = shape[0].length;
  const result = Array.from({ length: cols }, () => new Array(rows).fill(0));
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      result[c][rows - 1 - r] = shape[r][c];
  return result;
}

function isReversed() {
  return rules.reverseFrom !== undefined && level >= rules.reverseFrom;
}

function setLevel() {
  level = (rules.startLevel || 1) + Math.floor(lines / 10);
  dropInterval = Math.max(100, 1000 - (level - 1) * 90);
}

function tryRotate() {
  let rotated = rotateCW(current.shape);
  if (isReversed()) rotated = rotateCW(rotateCW(rotated)); // tres giros = antihorario
  const kicks = [0, -1, 1, -2, 2];
  for (const kick of kicks) {
    if (!collide(rotated, current.x + kick, current.y)) {
      current.shape = rotated;
      current.x += kick;
      lastRotate = true;
      return;
    }
  }
}

function merge() {
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      if (current.shape[r][c])
        board[current.y + r][current.x + c] = current.shape[r][c];
}

function clearLines() {
  const rows = [];
  board.forEach((row, r) => {
    const gaps = row.filter(v => !v).length;
    if (gaps === 0 || (gaps === 1 && row.includes(WILDCARD))) rows.push(r);
  });
  for (const r of rows) {
    board.splice(r, 1);
    board.unshift(new Array(COLS).fill(0));
  }
  return rows;
}

// T rotada en último lugar y con 3 de las 4 esquinas de su caja ocupadas
function isTSpin() {
  if (current.type !== T_TYPE || !lastRotate) return false;
  const corners = [[0, 0], [2, 0], [0, 2], [2, 2]].filter(([dx, dy]) => collide([[1]], current.x + dx, current.y + dy));
  return corners.length >= 3;
}

function mostFrequentColor() {
  const count = {};
  for (const v of board.flat())
    if (v && v !== WILDCARD) count[v] = (count[v] || 0) + 1;
  return Number(Object.keys(count).sort((a, b) => count[b] - count[a])[0]) || 0;
}

// El bloque del power-up ya está en board[y][x]; desaparece al activarse
function activatePowerUp(type, x, y) {
  board[y][x] = 0;
  let destroyed = 0;
  const destroy = (r, c) => {
    if (board[r]?.[c]) { board[r][c] = 0; destroyed++; }
  };

  if (type === BOMB) {
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++) destroy(y + dr, x + dc);
  } else if (type === RAY) {
    for (let r = 0; r < ROWS; r++) destroy(r, x);
    for (let c = 0; c < COLS; c++) destroy(y, c);
    board.splice(y, 1);
    board.unshift(new Array(COLS).fill(0));
  } else if (type === TINT) {
    let target = board[y + 1]?.[x];
    if (!target || target === WILDCARD) target = mostFrequentColor();
    if (target) board = board.map(row => row.map(v => v === target ? WILDCARD : v));
  } else if (type === GRAVITY) {
    for (let c = 0; c < COLS; c++) {
      const stack = board.map(row => row[c]).filter(v => v);
      for (let r = ROWS - 1; r >= 0; r--) board[r][c] = stack.pop() || 0;
    }
  } else if (type === FREEZE) {
    freezeMs = FREEZE_MS;
  }

  const points = destroyed * BLOCK_SCORE * level;
  score += points;
  showPopup(points ? [POWERUPS[type], `+${points.toLocaleString()}`] : [POWERUPS[type]]);
  playTones([220, 165, 330]);

  const rows = clearLines();
  if (rows.length) scoreLock(rows, false);
  else updateHUD(); // sin líneas no corta el combo
}

function scoreLock(rows, tspin) {
  const n = rows.length;
  if (!n) {
    combo = 0;
    if (tspin) {
      const points = TSPIN_SCORES[0] * level;
      score += points;
      showPopup(['T-SPIN', `+${points.toLocaleString()}`]);
      playTones([440, 660]);
    }
    updateHUD();
    return;
  }

  combo++;
  maxCombo = Math.max(maxCombo, combo);
  const difficult = tspin || n >= 4;
  const chained = difficult && b2b;
  b2b = difficult;
  const base = tspin ? TSPIN_SCORES[n]
    : n <= 4 ? LINE_SCORES[n]
    : LINE_SCORES[4] + (n - 4) * EXTRA_ROW_SCORE;
  let points = Math.round(base * level * combo * (chained ? B2B_MULTIPLIER : 1));
  const perfect = board.every(row => row.every(v => !v));
  if (perfect) points += PERFECT_CLEAR_SCORE * level;

  score += points;
  lines += n;
  if (mode === 'arcade') energy = Math.min(MAX_ENERGY, energy + n * ENERGY_PER_LINE);
  setLevel();
  updateHUD();

  // splice en 1: la 1×1 se ve en NEXT sin reemplazar la pieza ya anunciada
  if (mode === 'arcade' && n >= 4) queue.splice(1, 0, makePiece(SINGLE_TYPE));

  while (mode === 'arcade' && lines >= nextPowerAt) {
    const types = Object.keys(POWERUPS);
    queue.splice(1, 0, makePiece(Number(types[Math.floor(Math.random() * types.length)])));
    nextPowerAt += LINES_PER_POWERUP;
  }

  flash = { rows, ms: FLASH_MS };
  const labels = [];
  if (tspin) labels.push('T-SPIN');
  else if (n >= 4) labels.push('TETRIS');
  if (chained) labels.push('BACK-TO-BACK');
  if (combo > 1) labels.push(`COMBO x${combo}`);
  if (perfect) labels.push('PERFECT CLEAR');
  if (labels.length) showPopup([...labels, `+${points.toLocaleString()}`]);

  const note = 330 * 2 ** (Math.min(combo - 1, 12) / 6); // sube con el combo
  const notes = [note, note * 1.25];
  if (difficult) notes.push(note * 1.5, note * 2);
  if (perfect) notes.push(note * 2.5, note * 3);
  playTones(notes);
}

function showPopup(labels) {
  popup = { labels, ms: POPUP_MS };
}

function playTones(freqs) {
  if (muted || typeof AudioContext === 'undefined') return;
  audioCtx = audioCtx || new AudioContext();
  audioCtx.resume();
  freqs.forEach((freq, i) => {
    const start = audioCtx.currentTime + i * 0.07;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.05, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + 0.12);
  });
}

function ghostY() {
  let gy = current.y;
  while (!collide(current.shape, current.x, gy + 1)) gy++;
  return gy;
}

function hardDrop() {
  const gy = ghostY();
  score += (gy - current.y) * 2;
  dropPoints += (gy - current.y) * 2;
  if (gy > current.y) lastRotate = false;
  current.y = gy;
  lockPiece();
}

function softDrop() {
  if (!collide(current.shape, current.x, current.y + 1)) {
    current.y++;
    score += 1;
    dropPoints += 1;
    lastRotate = false;
    updateHUD();
  } else {
    lockPiece();
  }
}

function lockPiece() {
  // La basura puede empujar la pieza por encima del tablero
  if (current.shape.some((row, r) => current.y + r < 0 && row.some(v => v))) {
    endGame();
    return;
  }
  const tspin = isTSpin();
  saveSnapshot();
  merge();
  if (current.type in POWERUPS) activatePowerUp(current.type, current.x, current.y);
  else scoreLock(clearLines(), tspin);
  if (goalReached()) {
    current = null;
    updateHUD();
    endGame(true);
    return;
  }
  holdUsed = false;
  if (previewLeft > 0) previewLeft--;
  spawn();
  drawHold();
  updateHUD();
}

function goalReached() {
  if (rules.lines) return lines >= rules.lines;
  if (rules.fixedBlocks) return !board.some(row => row.includes(GARBAGE));
  return false;
}

function fixedBoard() {
  const empty = createBoard().slice(FIXED_LAYOUT.length);
  return empty.concat(FIXED_LAYOUT.map(row => [...row].map(cell => cell === '#' ? GARBAGE : 0)));
}

// Sube una fila de basura con un hueco
function addGarbage() {
  const row = new Array(COLS).fill(GARBAGE);
  row[Math.floor(Math.random() * COLS)] = 0;
  const overflow = board[0].some(v => v);
  board.shift();
  board.push(row);
  if (overflow) endGame();
  else if (collide(current.shape, current.x, current.y)) current.y--;
}

function tickChallenge(dt) {
  elapsed += dt;
  if (rules.garbageEvery) {
    garbageMs += dt;
    if (garbageMs >= rules.garbageEvery) {
      garbageMs -= rules.garbageEvery;
      addGarbage();
      if (screen !== 'playing') return;
    }
  }
  if (rules.survive && elapsed >= rules.survive) endGame(true);
  else if (rules.timeLimit && elapsed >= rules.timeLimit) endGame(false, 'Tiempo agotado');
  updateObjective();
}

function formatTime(ms) {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function updateObjective() {
  const active = mode === 'challenge' && screen !== 'menu';
  objectiveSection.classList.toggle('hidden', !active);
  if (!active) return;
  objectiveLabel.textContent = rules.name.toUpperCase();
  let value = '', note = '';
  if (rules.lines) value = `${Math.min(lines, rules.lines)}/${rules.lines}`;
  if (rules.timeLimit) note = `QUEDAN ${formatTime(Math.max(0, rules.timeLimit - elapsed))}`;
  if (rules.survive) {
    value = formatTime(Math.max(0, rules.survive - elapsed));
    note = `BASURA EN ${formatTime(rules.garbageEvery - garbageMs)}`;
  }
  if (rules.fixedBlocks) {
    value = String(board.flat().filter(v => v === GARBAGE).length);
    note = 'BLOQUES';
  }
  if (isReversed()) note = '↺ GIRO INVERSO';
  objectiveValue.textContent = value;
  objectiveNote.textContent = note;
}

function completedChallenges() {
  try { return JSON.parse(localStorage.getItem('challenges')) || []; } catch (e) { return []; }
}

function markCompleted(id) {
  const done = completedChallenges();
  if (done.includes(id)) return;
  try { localStorage.setItem('challenges', JSON.stringify([...done, id])); } catch (e) {}
}

const MAX_RECORDS = 5;
const DEFAULT_NAME = 'Jugador';
const MODE_NAMES = { classic: 'Clásico', arcade: 'Arcade', challenge: 'Desafío' };

// Lo guardado puede venir corrupto o editado a mano: solo se acepta la forma esperada
function loadRecords() {
  let data = null;
  try { data = JSON.parse(localStorage.getItem('records')); } catch (e) {}
  const count = v => Number.isInteger(v) && v > 0 ? v : 0;
  const top = Array.isArray(data?.top) ? data.top : [];
  return {
    top: top.filter(r => r && typeof r.name === 'string' && count(r.score))
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_RECORDS),
    combo: count(data?.combo),
    lines: count(data?.lines),
    name: typeof data?.name === 'string' && data.name ? data.name : DEFAULT_NAME,
  };
}

function saveRecords(records) {
  try { localStorage.setItem('records', JSON.stringify(records)); } catch (e) {}
}

// Se guarda ya al terminar, para que reiniciar sin pulsar "Guardar" no pierda la puntuación
function recordGame() {
  const records = loadRecords();
  records.combo = Math.max(records.combo, maxCombo);
  records.lines = Math.max(records.lines, lines);
  recordId = Date.now();
  if (score > 0) {
    const entry = { id: recordId, name: records.name, score, mode };
    const index = records.top.findIndex(r => score > r.score);
    records.top.splice(index < 0 ? records.top.length : index, 0, entry);
    records.top.length = Math.min(records.top.length, MAX_RECORDS);
  }
  saveRecords(records);
}

function renderRecords() {
  const visible = screen === 'menu' || screen === 'over';
  recordsSection.classList.toggle('hidden', !visible);
  if (!visible) return;
  const { top, combo: bestCombo, lines: maxLines } = loadRecords();
  const current = screen === 'over' ? top.find(r => r.id === recordId) : undefined;
  recordsNew.classList.toggle('hidden', !current);
  recordsForm.classList.toggle('hidden', !current);
  if (current) recordsName.value = current.name;

  const rows = top.map((r, i) => {
    const row = document.createElement('tr');
    if (r === current) row.className = 'current';
    for (const text of [`${i + 1}.`, r.name, MODE_NAMES[r.mode] || '', r.score.toLocaleString()])
      row.insertCell().textContent = text;
    return row;
  });
  if (!rows.length) {
    const row = document.createElement('tr');
    row.insertCell().textContent = 'Sin récords todavía';
    rows.push(row);
  }
  recordsBody.replaceChildren(...rows);
  recordsStats.textContent = `Mejor combo: ${bestCombo ? `x${bestCombo}` : '—'} · Máx. líneas: ${maxLines}`;
  recordsReset.textContent = 'Resetear récords';
}

function showChallenges() {
  const done = completedChallenges();
  challengeActions.innerHTML = Object.entries(CHALLENGES).map(([id, c]) =>
    `<button type="button" class="btn" data-challenge="${id}">${done.includes(id) ? '✓ ' : ''}${c.name}<small>${c.goal}</small></button>`
  ).join('') + '<button type="button" class="btn" data-challenge="">Volver</button>';
  overlayTitle.textContent = 'DESAFÍOS';
  recordsSection.classList.add('hidden');
  menuActions.classList.add('hidden');
  challengeActions.classList.remove('hidden');
}

// Estado previo a asentar la pieza actual, sin los puntos de su caída
function saveSnapshot() {
  snapshot = {
    board: board.map(row => [...row]),
    queue: queue.map(p => p.type),
    piece: current.type,
    score: score - dropPoints,
    lines, level, dropInterval, combo, b2b, hold, holdUsed, previewLeft, nextPowerAt, freezeMs, maxCombo,
  };
  dropPoints = 0;
}

function undo() {
  ({ board, score, lines, level, dropInterval, combo, b2b, hold, holdUsed, previewLeft, nextPowerAt, freezeMs, maxCombo } = snapshot);
  queue = snapshot.queue.map(makePiece);
  current = makePiece(snapshot.piece);
  snapshot = null;
  flash = null;
  popup = null;
  lastRotate = false;
  dropAccum = 0;
}

function openAbilities() {
  if (energy < MAX_ENERGY) return;
  screen = 'ability';
  cancelAnimationFrame(animId);
  undoBtn.disabled = !snapshot;
  showOverlay('HABILIDAD', '');
}

// 1 ver 5 piezas · 2 cambiar pieza · 3 ralentizar · 4 deshacer
function useAbility(n) {
  if (n === 1) {
    previewLeft = PREVIEW_PIECES;
  } else if (n === 2) {
    const options = Array.from({ length: STANDARD_TYPES }, (_, i) => i + 1)
      .filter(type => type !== current.type)
      .map(makePiece)
      .filter(p => !collide(p.shape, p.x, p.y));
    if (!options.length) return;
    current = options[Math.floor(Math.random() * options.length)];
    lastRotate = false;
    dropAccum = 0;
  } else if (n === 3) {
    slowMs = SLOW_MS;
  } else if (n === 4 && snapshot) {
    undo();
  } else {
    return;
  }
  energy = 0;
  updateHUD();
  drawNext();
  drawHold();
  resume();
}

function holdPiece() {
  if (holdUsed) return;
  const stored = hold;
  hold = current.type;
  holdUsed = true;
  dropAccum = 0;
  lastRotate = false;
  if (stored === null) {
    spawn();
  } else {
    current = makePiece(stored);
    if (collide(current.shape, current.x, current.y)) endGame();
  }
  drawHold();
}

function fillQueue() {
  while (queue.length < QUEUE_SIZE) queue.push(randomPiece());
}

function spawn() {
  current = queue.shift();
  fillQueue();
  lastRotate = false;
  if (collide(current.shape, current.x, current.y)) {
    endGame();
  }
  drawNext();
}

function updateHUD() {
  scoreEl.textContent = score.toLocaleString();
  linesEl.textContent = lines;
  levelEl.textContent = level;
  comboEl.textContent = combo ? `x${combo}` : '—';
  b2bEl.textContent = b2b ? 'B2B listo' : '';
  energySection.classList.toggle('hidden', mode !== 'arcade' || screen === 'menu');
  energyFill.style.width = `${energy}%`;
  energyHint.textContent = energy >= MAX_ENERGY ? 'PULSA E' : `${energy}%`;
  updateObjective();
}

function drawBlock(context, x, y, colorIndex, size, alpha) {
  if (!colorIndex) return;
  const color = COLORS[colorIndex];
  context.globalAlpha = alpha ?? 1;
  context.fillStyle = color;
  context.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
  // highlight
  context.fillStyle = 'rgba(255,255,255,0.12)';
  context.fillRect(x * size + 1, y * size + 1, size - 2, 4);
  if (ICONS[colorIndex]) {
    context.save();
    context.font = `${size * 0.6}px system-ui, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#fff';
    context.fillText(ICONS[colorIndex], (x + 0.5) * size, (y + 0.55) * size);
    context.restore();
  }
  context.globalAlpha = 1;
}

function drawGrid() {
  ctx.strokeStyle = getComputedStyle(root).getPropertyValue('--grid').trim();
  ctx.lineWidth = 0.5;
  for (let c = 1; c < COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * BLOCK, 0);
    ctx.lineTo(c * BLOCK, ROWS * BLOCK);
    ctx.stroke();
  }
  for (let r = 1; r < ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * BLOCK);
    ctx.lineTo(COLS * BLOCK, r * BLOCK);
    ctx.stroke();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  if (screen === 'menu') return;

  // board (en "Invisible" solo se revela al terminar)
  if (!rules.invisible || screen === 'over')
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
        drawBlock(ctx, c, r, board[r][c], BLOCK);

  if (current) {
    // ghost: delataría las piezas ocultas en "Invisible"
    if (!rules.invisible) {
      const gy = ghostY();
      for (let r = 0; r < current.shape.length; r++)
        for (let c = 0; c < current.shape[r].length; c++)
          if (current.shape[r][c])
            drawBlock(ctx, current.x + c, gy + r, current.shape[r][c], BLOCK, 0.2);
    }

    // current piece
    for (let r = 0; r < current.shape.length; r++)
      for (let c = 0; c < current.shape[r].length; c++)
        drawBlock(ctx, current.x + c, current.y + r, current.shape[r][c], BLOCK);
  }

  drawEffects();
}

function drawEffects() {
  if (!flash && !popup && freezeMs <= 0 && slowMs <= 0) return;
  const css = getComputedStyle(root);
  const accent = css.getPropertyValue('--accent').trim();
  if (flash) {
    ctx.globalAlpha = 0.6 * flash.ms / FLASH_MS;
    ctx.fillStyle = accent;
    for (const r of flash.rows) ctx.fillRect(0, r * BLOCK, COLS * BLOCK, BLOCK);
  }
  const status = [];
  if (freezeMs > 0) status.push(`❄ ${Math.ceil(freezeMs / 1000)}s`);
  if (slowMs > 0) status.push(`🐢 ${Math.ceil(slowMs / 1000)}s`);
  if (status.length) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'left'; // en la esquina, para no tapar la pieza al aparecer
    ctx.fillStyle = accent;
    status.forEach((text, i) => ctx.fillText(text, 8, 22 + i * 20));
  }
  if (popup) {
    const t = popup.ms / POPUP_MS; // 1 → 0
    ctx.globalAlpha = Math.min(1, t * 2);
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = css.getPropertyValue('--board-bg').trim();
    ctx.fillStyle = accent;
    popup.labels.forEach((label, i) => {
      const y = canvas.height / 3 + i * 28 + t * 20;
      ctx.strokeText(label, canvas.width / 2, y);
      ctx.fillText(label, canvas.width / 2, y);
    });
  }
  ctx.globalAlpha = 1;
}

function drawPreview(context, shape, size = 30, cellX = 0, cellY = 0) {
  const offX = Math.floor((4 - shape[0].length) / 2);
  const offY = Math.floor((4 - shape.length) / 2);
  for (let r = 0; r < shape.length; r++)
    for (let c = 0; c < shape[r].length; c++)
      drawBlock(context, cellX + offX + c, cellY + offY + r, shape[r][c], size);
}

function drawNext() {
  nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
  drawExtra();
  if (screen === 'menu') return;
  drawPreview(nextCtx, queue[0].shape);
}

// Habilidad "ver 5 piezas": las 4 que siguen a NEXT
function drawExtra() {
  const active = screen !== 'menu' && previewLeft > 0;
  previewSection.classList.toggle('hidden', !active);
  extraCtx.clearRect(0, 0, extraCanvas.width, extraCanvas.height);
  if (!active) return;
  previewLabel.textContent = `SIGUIENTES (${previewLeft})`;
  queue.slice(1, 5).forEach((p, i) => drawPreview(extraCtx, p.shape, 15, (i % 2) * 4, Math.floor(i / 2) * 4));
}

function drawHold() {
  holdCtx.clearRect(0, 0, holdCanvas.width, holdCanvas.height);
  holdCanvas.classList.toggle('locked', screen !== 'menu' && holdUsed);
  if (screen === 'menu' || !hold) return;
  drawPreview(holdCtx, PIECES[hold]);
}

function showOverlay(title, detail) {
  const isMenu = screen === 'menu';
  const isAbility = screen === 'ability';
  renderRecords();
  overlayTitle.textContent = title;
  overlayScore.textContent = detail;
  overlayTitle.classList.toggle('menu-title', isMenu || isAbility);
  overlay.classList.toggle('reveal', screen === 'over' && !!rules.invisible);
  challengeActions.classList.add('hidden');
  menuActions.classList.toggle('hidden', !isMenu);
  abilityActions.classList.toggle('hidden', !isAbility);
  gameActions.classList.toggle('hidden', isMenu || isAbility);
  overlay.classList.remove('hidden');
}

function showMenu() {
  cancelAnimationFrame(animId);
  screen = 'menu';
  rules = {};
  score = 0;
  lines = 0;
  level = 1;
  combo = 0;
  b2b = false;
  updateHUD();
  draw();
  drawNext();
  drawHold();
  showOverlay('ELIGE MODO', '');
}

function endGame(won = false, reason = '') {
  screen = 'over';
  cancelAnimationFrame(animId);
  recordGame();
  if (won) {
    markCompleted(challenge);
    reason = `Tiempo: ${formatTime(elapsed)}`;
  }
  draw();
  showOverlay(won ? '¡SUPERADO!' : 'GAME OVER',
    [reason, `Puntuación: ${score.toLocaleString()}`].filter(Boolean).join(' · '));
  if (won) overlayTitle.classList.add('menu-title');
}

function togglePause() {
  if (screen === 'playing') {
    screen = 'paused';
    cancelAnimationFrame(animId);
    showOverlay('PAUSA', '');
  } else if (screen === 'paused') {
    resume();
  }
}

function resume() {
  screen = 'playing';
  overlay.classList.add('hidden');
  lastTime = performance.now();
  loop(lastTime);
}

function loop(ts) {
  const dt = Math.min(ts - lastTime, MAX_FRAME_MS);
  lastTime = ts;
  if (freezeMs > 0) freezeMs -= dt;
  else dropAccum += dt;
  if (flash && (flash.ms -= dt) <= 0) flash = null;
  if (popup && (popup.ms -= dt) <= 0) popup = null;
  if (slowMs > 0) slowMs -= dt;
  if (mode === 'challenge') {
    tickChallenge(dt);
    if (screen !== 'playing') return;
  }
  if (dropAccum >= (slowMs > 0 ? dropInterval * 2 : dropInterval)) {
    dropAccum = 0;
    if (!collide(current.shape, current.x, current.y + 1)) {
      current.y++;
      lastRotate = false;
    } else {
      lockPiece();
    }
  }
  draw();
  if (screen === 'playing') animId = requestAnimationFrame(loop);
}

function init() {
  cancelAnimationFrame(animId);
  screen = 'playing';
  overlay.classList.add('hidden');
  rules = mode === 'challenge' ? CHALLENGES[challenge] : {};
  board = rules.fixedBlocks ? fixedBoard() : createBoard();
  score = 0;
  lines = 0;
  setLevel();
  elapsed = 0;
  garbageMs = 0;
  dropAccum = 0;
  combo = 0;
  b2b = false;
  flash = null;
  popup = null;
  nextPowerAt = LINES_PER_POWERUP;
  freezeMs = 0;
  energy = 0;
  previewLeft = 0;
  slowMs = 0;
  snapshot = null;
  dropPoints = 0;
  maxCombo = 0;
  lastTime = performance.now();
  queue = [];
  fillQueue();
  hold = null;
  holdUsed = false;
  spawn();
  drawHold();
  updateHUD();
  animId = requestAnimationFrame(loop);
}

document.addEventListener('keydown', e => {
  if (e.code === 'KeyM') { setMuted(!muted); return; }
  if (e.code === 'KeyP') { togglePause(); return; }
  if (screen === 'ability') {
    if (e.code === 'Escape' || e.code === 'KeyE') resume();
    else useAbility(Number(e.code.match(/^(?:Digit|Numpad)([1-4])$/)?.[1]));
    return;
  }
  if (screen !== 'playing') return;
  switch (e.code) {
    case 'ArrowLeft':
      if (!collide(current.shape, current.x - 1, current.y)) { current.x--; lastRotate = false; }
      break;
    case 'ArrowRight':
      if (!collide(current.shape, current.x + 1, current.y)) { current.x++; lastRotate = false; }
      break;
    case 'ArrowDown':
      softDrop();
      break;
    case 'ArrowUp':
    case 'KeyX':
      tryRotate();
      break;
    case 'Space':
      e.preventDefault();
      hardDrop();
      break;
    case 'KeyC':
    case 'ShiftLeft':
    case 'ShiftRight':
      holdPiece();
      break;
    case 'KeyE':
      openAbilities();
      break;
  }
  updateHUD();
});

restartBtn.addEventListener('click', init);
abilityActions.addEventListener('click', e => {
  const button = e.target.closest('[data-ability]');
  if (!button) return;
  const n = Number(button.dataset.ability);
  if (n) useAbility(n);
  else resume(); // 0 = cancelar
});
menuBtn.addEventListener('click', showMenu);
menuActions.addEventListener('click', e => {
  const button = e.target.closest('[data-mode]');
  if (!button) return;
  if (button.dataset.mode === 'challenge') {
    showChallenges();
    return;
  }
  mode = button.dataset.mode;
  init();
});
challengeActions.addEventListener('click', e => {
  const button = e.target.closest('[data-challenge]');
  if (!button) return;
  if (!button.dataset.challenge) {
    showMenu();
    return;
  }
  mode = 'challenge';
  challenge = button.dataset.challenge;
  init();
});
// M y P son atajos globales: al escribir el nombre no deben llegar al juego
recordsName.addEventListener('keydown', e => e.stopPropagation());
// También al salir del campo, para no perder el nombre al pulsar "Reiniciar" o "Menú"
function saveName() {
  const records = loadRecords();
  const entry = records.top.find(r => r.id === recordId);
  if (!entry) return;
  entry.name = records.name = recordsName.value.trim() || DEFAULT_NAME;
  saveRecords(records);
  renderRecords();
}
recordsName.addEventListener('change', saveName);
recordsForm.addEventListener('submit', e => {
  e.preventDefault();
  saveName();
  document.activeElement.blur(); // devuelve las teclas al juego
});
recordsReset.addEventListener('click', e => {
  if (e.detail > 1) return; // un doble clic no cuenta como confirmación
  if (recordsReset.textContent !== '¿Seguro?') {
    recordsReset.textContent = '¿Seguro?';
    return;
  }
  saveRecords({ top: [], combo: 0, lines: 0, name: loadRecords().name });
  renderRecords();
});

function applyTheme(theme) {
  const light = theme === 'light';
  if (light) root.dataset.theme = 'light';
  else delete root.dataset.theme;
  themeToggle.setAttribute('aria-checked', String(light));
  themeToggle.setAttribute('aria-label', light ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
  themeToggle.textContent = light ? '🌙 Oscuro' : '☀️ Claro';
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
  // Repintar aunque el juego esté en el menú, en pausa o terminado
  draw();
  drawNext();
}

themeToggle.addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
  themeToggle.blur(); // evita que Space/Enter reactiven el botón
});

function setMuted(value) {
  muted = value;
  soundToggle.setAttribute('aria-checked', String(!muted));
  soundToggle.textContent = muted ? '🔇 Silencio' : '🔊 Sonido';
  try { localStorage.setItem('muted', String(muted)); } catch (e) {}
}

soundToggle.addEventListener('click', () => {
  setMuted(!muted);
  soundToggle.blur();
});

showMenu();

let savedMuted = null;
try { savedMuted = localStorage.getItem('muted'); } catch (e) {}
setMuted(savedMuted === 'true');

let savedTheme = null;
try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
applyTheme(savedTheme === 'light' ? 'light' : 'dark');
