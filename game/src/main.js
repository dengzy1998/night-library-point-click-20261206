// The Night Library — boot, frame loop and wiring. One job: own the canvas, the
// clock and the event handlers, and hand everything else to the single-job files.
import { VIEW } from './config.js';
import { createState, SCREEN_PLAY, SCREEN_SAFE, SCREEN_TITLE, SCREEN_WIN, setDialogue } from './state.js';
import { aldousLine, maraThought } from './dialogue.js';
import { clickHotspot, closeSafe, examineItem, tryCode, turnDial, useItemOn, walkToward } from './puzzles.js';
import { hitTest, toLogical } from './input.js';
import { render } from './render.js';
import { SHOT_NOW, stageShot } from './shots.js';
import { isMuted, setMuted, sfx, startDrone } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed') || '1');

let state;
let ui = { now: 0, hoverId: null, mouseX: undefined, mouseY: undefined, shotLabels: [] };

function nowSeconds() {
  return performance.now() / 1000;
}

function startGame() {
  state.screen = SCREEN_PLAY;
  state.startedAt = nowSeconds();
  state.elapsedSeconds = 0;
  setDialogue(state, 'Mara', 'Locked in after closing. The codex is gone, the door is sealed, and something in here is watching me read.');
  startDrone();
}

function restart() {
  const muted = state.muted;
  state = createState();
  state.muted = muted;
  setMuted(muted);
  ui.hoverId = null;
  startGame();
}

function announce() {
  if (!statusEl) return;
  const inv = state.inventory.length ? ` Carrying ${state.inventory.length} item${state.inventory.length > 1 ? 's' : ''}.` : '';
  statusEl.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}${inv}`;
}

function update(dt) {
  // Mara walks toward her target, then stands still.
  const m = state.mara;
  if (m.walking) {
    const speed = 300 * dt;
    const dx = m.targetX - m.x;
    if (Math.abs(dx) <= speed) {
      m.x = m.targetX;
      m.walking = false;
    } else {
      m.x += Math.sign(dx) * speed;
      m.face = Math.sign(dx);
    }
  }
  if (state.screen === SCREEN_PLAY || state.screen === SCREEN_SAFE) {
    if (state.startedAt > 0) state.elapsedSeconds = nowSeconds() - state.startedAt;
  }
  if (state.dialFlash > 0) state.dialFlash = Math.max(0, state.dialFlash - dt * 60);
}

function frame() {
  const now = nowSeconds();
  ui.now = now;
  update(1 / 60);
  render(ctx, state, ui);
  announce();
  requestAnimationFrame(frame);
}

function onPointerMove(event) {
  const rect = canvas.getBoundingClientRect();
  const p = toLogical(event.clientX, event.clientY, rect);
  ui.mouseX = p.x;
  ui.mouseY = p.y;
  const hit = hitTest(state, p.x, p.y);
  ui.hoverId = hit.type === 'hotspot' ? hit.id : null;
  canvas.style.cursor = hit.type === 'none' ? 'default' : 'pointer';
}

function onPointerDown(event) {
  const rect = canvas.getBoundingClientRect();
  const p = toLogical(event.clientX, event.clientY, rect);
  state.clicks += 1;
  startDrone();
  if (state.screen === SCREEN_TITLE) {
    startGame();
    return;
  }
  const hit = hitTest(state, p.x, p.y);
  switch (hit.type) {
    case 'restart':
      restart();
      return;
    case 'item': {
      if (state.selected === hit.id) examineItem(state, hit.id, sfx);
      else state.selected = hit.id;
      return;
    }
    case 'dial':
      turnDial(state, hit.index, hit.dir, sfx);
      return;
    case 'enter':
      tryCode(state, sfx);
      return;
    case 'closeSafe':
      closeSafe(state);
      return;
    case 'hotspot': {
      walkToward(state, hotspotCentreX(hit.id));
      if (state.selected) {
        const used = useItemOn(state, state.selected, hit.id, sfx);
        state.selected = null;
        if (used) return;
      }
      clickHotspot(state, hit.id, sfx);
      return;
    }
    default:
      state.selected = null;
  }
}

function hotspotCentreX(id) {
  const centres = { bookshelf: 141, drawer: 635, candle: 720, portrait: 925, clock: 1115, door: 1218, aldous: 400 };
  return centres[id] ?? 640;
}

function onKeyDown(event) {
  if (event.key === 'm' || event.key === 'M') {
    setMuted(!isMuted());
    state.muted = isMuted();
    state.toast = isMuted() ? 'Sound off.' : 'Sound on.';
    return;
  }
  if (event.key === 'r' || event.key === 'R') {
    if (state.screen === SCREEN_PLAY || state.screen === SCREEN_WIN) restart();
    return;
  }
  if (event.key === 'Escape' && state.screen === SCREEN_SAFE) {
    closeSafe(state);
    return;
  }
  if (event.key === 'Enter') {
    if (state.screen === SCREEN_TITLE) startGame();
    else if (state.screen === SCREEN_SAFE) tryCode(state, sfx);
  }
}

// ---- boot ---------------------------------------------------------------------

if (shotName) {
  // Screenshot mode: stage the named scene, paint one frame at a fixed clock,
  // and signal the driver. No loop, no clock, no randomness past this point.
  const staged = stageShot(shotName);
  state = staged.state;
  ui = staged.ui;
  ui.now = SHOT_NOW;
  render(ctx, state, ui);
  announce();
  window.__shotReady = true;
  document.title = `The Night Library — shot ${shotName} (seed ${seedParam})`;
} else {
  state = createState();
  state.muted = false;
  // A read-only hook for automated play-testing; the game never reads it back.
  window.__nightLibrary = { get state() { return state; } };
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerleave', () => { ui.hoverId = null; });
  window.addEventListener('keydown', onKeyDown);
  requestAnimationFrame(frame);
}
