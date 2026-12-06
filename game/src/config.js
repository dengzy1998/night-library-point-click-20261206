// The Night Library — constants: the room, its palette, its hotspots and the cipher.
// One job: every number the other files share lives here, so a tweak lands in one place.
export const VIEW = { width: 1280, height: 720 };

// The room is one painted library interior, 1280x720 logical pixels.
export const FLOOR_Y = 560; // top of the wooden floor
export const WALL_TOP = 0;

// Palette: candle-warm against midnight blue, so the lit corner reads at a glance.
export const PALETTE = {
  wall: '#241a33',
  wallDark: '#1a1226',
  floor: '#4a3220',
  floorDark: '#3a2718',
  wood: '#5d3f24',
  woodLight: '#7a5230',
  gold: '#d9a441',
  goldBright: '#f2c14e',
  parchment: '#f0e2c0',
  ink: '#2a2118',
  moon: '#e8ecff',
  ghost: '#9fd8e8',
  mara: '#3f7d4e',
  maraCloak: '#2e6b3e',
  danger: '#c0392b',
};

// The cipher: the clock stopped at 4, one candle burns on the desk, seven books
// stand tallest on the top shelf. The owl counts the hours: 4 - 1 - 7.
export const SAFE_CODE = [4, 1, 7];

// Hotspots: every clickable thing in the room, in logical coordinates.
// x, y, w, h is the painted hit box; label is the hover text; hint is Aldous's nudge.
export const HOTSPOTS = [
  { id: 'bookshelf', name: 'Tall bookshelf', x: 36, y: 96, w: 210, h: 380,
    label: 'Tall bookshelf — something glints between the spines',
    hint: 'The tall shelf hides what the library lost. Look between the spines.' },
  { id: 'drawer', name: 'Desk drawer', x: 560, y: 452, w: 150, h: 74,
    label: 'Desk drawer — locked tight',
    hint: 'The drawer is locked. A small brass key would turn it.' },
  { id: 'candle', name: 'Desk candle', x: 690, y: 380, w: 60, h: 76,
    label: 'Desk candle — unlit',
    hint: 'One candle burns, the dark corner answers. Light it.' },
  { id: 'portrait', name: 'Owl portrait', x: 850, y: 120, w: 150, h: 190,
    label: 'Portrait of the owl — its eyes follow you',
    hint: 'The owl watches the wall. Something sits behind its gaze.' },
  { id: 'clock', name: 'Grandfather clock', x: 1060, y: 130, w: 110, h: 360,
    label: 'Grandfather clock — stopped at four',
    hint: 'The clock stopped at four, the hour the codex vanished.' },
  { id: 'door', name: 'Oak door', x: 1170, y: 210, w: 96, h: 350,
    label: 'Oak door — sealed for the night',
    hint: 'The door opens only for the one who carries the codex.' },
  { id: 'aldous', name: 'Master Aldous', x: 415, y: 330, w: 110, h: 230,
    label: 'Master Aldous — the ghost librarian',
    hint: 'Ask the ghost. He remembers everything the library ever shelved.' },
];

// Inventory item definitions: id, display name, short description, draw colour.
export const ITEM_DEFS = {
  key: { name: 'Brass Key', blurb: 'Small, warm, and recently oiled.', color: '#d9a441' },
  matches: { name: 'Matches', blurb: 'A box of long matches, nearly full.', color: '#c96f3f' },
  note: { name: 'Torn Note', blurb: '"Four the clock struck. One candle burns. Seven books stand tallest."', color: '#f0e2c0' },
  cipher: { name: 'Cipher Note', blurb: '"The owl counts the hours. Turn the dials to what the room already told you."', color: '#e8d5a8' },
  candle: { name: 'Lit Candle', blurb: 'Its flame leans toward the portrait, as if pointing.', color: '#f2c14e' },
  codex: { name: 'Codex of Hours', blurb: 'The missing codex. Its cover is warm, like a held breath.', color: '#7fb069' },
};

// The safe's three dials and the win screen's fixed shot stats.
export const DIAL_COUNT = 3;
export const SHOT_WIN = { elapsedSeconds: 462, clicks: 23 };
