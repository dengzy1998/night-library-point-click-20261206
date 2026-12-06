// The Night Library — game state. One job: the single object every other file
// reads and writes, plus the small helpers that keep it consistent.
import { DIAL_COUNT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_SAFE = 'safe';
export const SCREEN_WIN = 'win';

/** A fresh game: Mara at the door end of the rug, nothing found yet, dawn far off. */
export function createState() {
  return {
    screen: SCREEN_TITLE,
    // Puzzle flags, in the order the story solves them.
    flags: {
      keyFound: false,
      drawerOpen: false,
      matchesFound: false,
      candleLit: false,
      safeRevealed: false,
      safeOpen: false,
      codexFound: false,
      won: false,
    },
    inventory: [], // item ids, in the order found
    selected: null, // the inventory item currently in Mara's hand
    dials: [0, 0, 0], // the safe's three wheels
    dialFlash: 0, // frames left of the red shake on a wrong code
    clicks: 0,
    elapsedSeconds: 0,
    startedAt: 0, // performance.now() seconds when play began, 0 until then
    mara: { x: 1080, y: 470, targetX: 1080, walking: false, face: -1 },
    dialogue: { speaker: 'Mara', text: '' },
    toast: '', // one-line feedback shown under the dialogue bar
    hoverId: null,
    muted: false,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
}

/** How far through the mystery Mara is: 0 before the key, 4 with the codex. */
export function progressStage(state) {
  const f = state.flags;
  if (f.codexFound) return 4;
  if (f.candleLit) return 3;
  if (f.drawerOpen) return 2;
  if (f.keyFound) return 1;
  return 0;
}

/** Solved puzzles, for the win screen: key, drawer, candle, safe. */
export function puzzlesSolved(state) {
  const f = state.flags;
  return (f.keyFound ? 1 : 0) + (f.drawerOpen ? 1 : 0) + (f.candleLit ? 1 : 0) + (f.safeOpen ? 1 : 0);
}

export function setDialogue(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function resetDials(state) {
  state.dials = Array.from({ length: DIAL_COUNT }, () => 0);
}
