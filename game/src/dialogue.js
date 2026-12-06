// The Night Library — every spoken line. One job: what Mara thinks and what the
// ghost librarian remembers, keyed to how far the mystery has got.
import { progressStage } from './state.js';

// Aldous remembers what Mara did: his line changes with the progress stage, so the
// NPC is never a jukebox repeating one hint.
export function aldousLine(state) {
  switch (progressStage(state)) {
    case 0:
      return '“The codex left its shelf at four o\u2019clock, and the room has kept its secrets since. Start where the books stand tallest.”';
    case 1:
      return '“A brass key! The desk drawer has waited fifty years for that key. Turn it gently — the wood remembers rough hands.”';
    case 2:
      return '“Matches. Good. One candle burns in this room, and the dark corner behind my portrait only answers to flame.”';
    case 3:
      return '“The owl counts the hours, child. The clock, the candle, the tall books — the room already told you the numbers.”';
    case 4:
      return '“The Codex of Hours! Take it to the oak door before dawn. And Mara — shelve me a kind word, when you write this down.”';
    default:
      return '“The library keeps what it is given. Give it a good ending.”';
  }
}

export function maraThought(state) {
  switch (progressStage(state)) {
    case 0:
      return 'Locked in after closing. The codex is gone, the door is sealed, and something in here is watching me read.';
    case 1:
      return 'A key, and a torn note. “Four the clock struck…” — the room is talking in numbers.';
    case 2:
      return 'Matches and a cipher note. The drawer gave up more than it kept.';
    case 3:
      return 'The candle leans toward the portrait. Behind the owl — a safe, with three dials.';
    case 4:
      return 'The codex. It is warm, like a held breath. The door, now — before dawn.';
    default:
      return 'Almost dawn. Almost home.';
  }
}

// Short barks for failed or redundant actions, so a wrong click still answers.
export const BARKS = {
  drawerLocked: 'Locked tight. The keyhole is small and brass — a small brass key would turn it.',
  drawerEmpty: 'The drawer is open and empty now. It gave up its matches and its cipher.',
  shelfEmpty: 'Dust, and the gap where the key was. The shelf has nothing left to give.',
  candleUnlit: 'The candle is cold. It needs a flame — matches, and a steady hand.',
  candleLitAlready: 'The candle burns steady, leaning toward the portrait.',
  portraitDark: 'Too dark behind the owl to see anything. The corner needs candlelight.',
  safeWrong: 'The dials click, refuse, and settle back. Wrong numbers — the room already told you the right ones.',
  safeAlreadyOpen: 'The safe stands open. The codex is in my hands.',
  doorLocked: 'Sealed for the night. The door opens only for the one who carries the codex.',
  doorOpen: 'The codex hums against the seal — and the oak door swings open.',
  clockNote: 'Stopped at four. The hour the codex vanished — the first number.',
  needKeyFirst: 'Something glints between the spines, just out of reach. I need to look closer — click the shelf again.',
  useKeyOnDrawer: 'The brass key turns with a soft click. The drawer sighs open.',
  useMatchesOnCandle: 'The match flares, the wick catches — and the dark corner behind the portrait wakes up.',
  useNoteOnSafe: '“The owl counts the hours.” The clock, the candle, the tall books… 4 — 1 — 7.',
};
