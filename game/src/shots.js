// The Night Library — screenshot staging. One job: drive the real rules forward
// from a fresh world along a fixed script, so each ?shot= frame is what a short
// game really looks like and the same seed always gives the same frame.
import { SHOT_WIN } from './config.js';
import { createState, SCREEN_PLAY, SCREEN_TITLE, setDialogue } from './state.js';
import { aldousLine } from './dialogue.js';
import { QUIET_SFX, clickHotspot, tryCode } from './puzzles.js';

// The fixed clock every shot renders at, so dust, flames and blinks never vary.
export const SHOT_NOW = 12.34;

/** Play the opening moves: glance the shelf, take the key, open the drawer. */
function openingMoves(state) {
  clickHotspot(state, 'bookshelf', QUIET_SFX);
  clickHotspot(state, 'bookshelf', QUIET_SFX);
  clickHotspot(state, 'drawer', QUIET_SFX);
}

/** Stage the named scene and return the state plus the frame's UI hints. */
export function stageShot(name) {
  const state = createState();
  state.screen = SCREEN_PLAY;
  state.startedAt = 0;
  const ui = { now: SHOT_NOW, hoverId: null, mouseX: undefined, mouseY: undefined, shotLabels: [] };

  if (name === 'title') {
    state.screen = SCREEN_TITLE;
    state.elapsedSeconds = 0;
    return { state, ui };
  }

  if (name === 'puzzle') {
    openingMoves(state);
    clickHotspot(state, 'candle', QUIET_SFX);
    clickHotspot(state, 'portrait', QUIET_SFX);
    state.dials = [4, 1, 0];
    state.elapsedSeconds = 301;
    state.clicks = 17;
    state.mara.x = 880;
    state.mara.targetX = 880;
    setDialogue(state, 'Aldous', '“Three dials. The room already told you the numbers — turn them in the order the owl counts them.”');
    ui.mouseX = 640;
    ui.mouseY = 300;
    return { state, ui };
  }

  if (name === 'win') {
    openingMoves(state);
    clickHotspot(state, 'candle', QUIET_SFX);
    clickHotspot(state, 'portrait', QUIET_SFX);
    state.dials = [4, 1, 7];
    tryCode(state, QUIET_SFX);
    clickHotspot(state, 'door', QUIET_SFX);
    state.elapsedSeconds = SHOT_WIN.elapsedSeconds;
    state.clicks = SHOT_WIN.clicks;
    state.mara.x = 1180;
    state.mara.targetX = 1180;
    return { state, ui };
  }

  // The cover: the busiest honest moment — key, note, matches and cipher in the
  // satchel, the candle lit, the safe revealed, Mara at the portrait, Aldous
  // mid-hint, three hotspots labelled.
  openingMoves(state);
  clickHotspot(state, 'candle', QUIET_SFX);
  state.elapsedSeconds = 243;
  state.clicks = 14;
  state.mara.x = 880;
  state.mara.targetX = 880;
  state.mara.face = 1;
  setDialogue(state, 'Aldous', aldousLine(state));
  ui.hoverId = 'portrait';
  ui.mouseX = 925;
  ui.mouseY = 200;
  ui.shotLabels = ['bookshelf', 'portrait', 'door'];
  return { state, ui };
}

export function shotNames() {
  return ['cover', 'title', 'puzzle', 'win'];
}
