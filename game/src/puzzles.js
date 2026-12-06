// The Night Library — puzzle logic. One job: what happens when Mara clicks a
// hotspot or uses an inventory item on one. No drawing here, only state changes.
import { SAFE_CODE } from './config.js';
import { BARKS, aldousLine, maraThought } from './dialogue.js';
import { addItem, hasItem, setDialogue, SCREEN_PLAY, SCREEN_SAFE, SCREEN_WIN } from './state.js';

// A silent sound board, used by the screenshot driver so staging makes no noise.
export const QUIET_SFX = { blip() {}, chime() {}, rustle() {}, thud() {}, error() {} };

function sfxOrQuiet(sfx) {
  return sfx || QUIET_SFX;
}

/** Walk Mara toward the hotspot, then let the caller run the action. */
export function walkToward(state, x) {
  state.mara.targetX = x;
  state.mara.walking = true;
  state.mara.face = x >= state.mara.x ? 1 : -1;
}

/** The default action of a hotspot when nothing is selected. */
export function clickHotspot(state, id, sfx) {
  const s = sfxOrQuiet(sfx);
  const f = state.flags;
  switch (id) {
    case 'bookshelf': {
      if (f.keyFound) {
        setDialogue(state, 'Mara', BARKS.shelfEmpty);
        s.blip();
        return;
      }
      if (!f.shelfGlanced) {
        f.shelfGlanced = true;
        setDialogue(state, 'Mara', BARKS.needKeyFirst);
        s.rustle();
        return;
      }
      f.keyFound = true;
      addItem(state, 'key');
      addItem(state, 'note');
      setDialogue(state, 'Mara', 'A brass key — and a torn note, in a careful hand: “Four the clock struck. One candle burns. Seven books stand tallest.”');
      s.chime();
      return;
    }
    case 'drawer': {
      if (f.drawerOpen) {
        setDialogue(state, 'Mara', BARKS.drawerEmpty);
        s.blip();
        return;
      }
      if (!hasItem(state, 'key')) {
        setDialogue(state, 'Mara', BARKS.drawerLocked);
        s.error();
        return;
      }
      f.drawerOpen = true;
      addItem(state, 'matches');
      addItem(state, 'cipher');
      setDialogue(state, 'Mara', 'The brass key turns — the drawer sighs open. Matches, and a cipher note: “The owl counts the hours.”');
      s.chime();
      return;
    }
    case 'candle': {
      if (f.candleLit) {
        setDialogue(state, 'Mara', BARKS.candleLitAlready);
        s.blip();
        return;
      }
      if (state.selected === 'matches' || hasItem(state, 'matches')) {
        lightCandle(state, s);
        return;
      }
      setDialogue(state, 'Mara', BARKS.candleUnlit);
      s.error();
      return;
    }
    case 'portrait': {
      if (!f.candleLit) {
        setDialogue(state, 'Mara', BARKS.portraitDark);
        s.error();
        return;
      }
      if (f.safeOpen) {
        setDialogue(state, 'Mara', BARKS.safeAlreadyOpen);
        s.blip();
        return;
      }
      f.safeRevealed = true;
      state.screen = SCREEN_SAFE;
      setDialogue(state, 'Aldous', '“Three dials. The room already told you the numbers — turn them in the order the owl counts them.”');
      s.rustle();
      return;
    }
    case 'clock': {
      setDialogue(state, 'Mara', BARKS.clockNote);
      state.toast = 'The clock stopped at 4 — the first number.';
      s.blip();
      return;
    }
    case 'door': {
      if (f.codexFound) {
        f.won = true;
        state.screen = SCREEN_WIN;
        setDialogue(state, 'Mara', BARKS.doorOpen);
        s.chime();
        return;
      }
      setDialogue(state, 'Mara', BARKS.doorLocked);
      s.thud();
      return;
    }
    case 'aldous': {
      setDialogue(state, 'Aldous', aldousLine(state));
      state.toast = maraThought(state);
      s.blip();
      return;
    }
    default:
      return;
  }
}

/** Using an inventory item on a hotspot: the combination puzzles. */
export function useItemOn(state, itemId, hotspotId, sfx) {
  const s = sfxOrQuiet(sfx);
  const f = state.flags;
  if (itemId === 'key' && hotspotId === 'drawer' && !f.drawerOpen) {
    clickHotspot(state, 'drawer', s);
    return true;
  }
  if (itemId === 'matches' && hotspotId === 'candle' && !f.candleLit) {
    lightCandle(state, s);
    return true;
  }
  if ((itemId === 'note' || itemId === 'cipher') && hotspotId === 'portrait' && f.candleLit && !f.safeOpen) {
    setDialogue(state, 'Mara', BARKS.useNoteOnSafe);
    state.screen = SCREEN_SAFE;
    s.rustle();
    return true;
  }
  if (itemId === 'codex' && hotspotId === 'door') {
    clickHotspot(state, 'door', s);
    return true;
  }
  return false;
}

function lightCandle(state, s) {
  state.flags.candleLit = true;
  state.flags.safeRevealed = true;
  addItem(state, 'candle');
  setDialogue(state, 'Mara', 'The match flares, the wick catches — and the dark corner behind the portrait wakes up. Something metal glints there: a safe.');
  s.chime();
}

/** Reading an inventory item: its blurb becomes Mara's dialogue line. */
export function examineItem(state, itemId, sfx) {
  const s = sfxOrQuiet(sfx);
  const defs = { key: 'Small, warm, and recently oiled. It smells faintly of cedar.',
    matches: 'A box of long matches, nearly full. One strike each — no waste.',
    note: '“Four the clock struck. One candle burns. Seven books stand tallest.”',
    cipher: '“The owl counts the hours. Turn the dials to what the room already told you.”',
    candle: 'Its flame leans toward the portrait, as if pointing.',
    codex: 'The missing codex. Its cover is warm, like a held breath.' };
  setDialogue(state, 'Mara', defs[itemId] || 'An ordinary thing, until the night makes it matter.');
  s.blip();
}

/** Turn one safe dial up or down (wraps 0–9). */
export function turnDial(state, index, delta, sfx) {
  const s = sfxOrQuiet(sfx);
  state.dials[index] = (state.dials[index] + delta + 10) % 10;
  s.blip();
}

/** Try the three dials against the room's code. */
export function tryCode(state, sfx) {
  const s = sfxOrQuiet(sfx);
  const right = state.dials.every((digit, i) => digit === SAFE_CODE[i]);
  if (!right) {
    state.dialFlash = 24;
    setDialogue(state, 'Aldous', BARKS.safeWrong);
    s.error();
    return false;
  }
  state.flags.safeOpen = true;
  state.flags.codexFound = true;
  addItem(state, 'codex');
  state.screen = SCREEN_PLAY;
  setDialogue(state, 'Aldous', '“The Codex of Hours! Take it to the oak door before dawn. And Mara — shelve me a kind word, when you write this down.”');
  s.chime();
  return true;
}

export function closeSafe(state) {
  state.screen = SCREEN_PLAY;
  setDialogue(state, 'Mara', 'The safe waits, its dials patient. The owl counts the hours.');
}
