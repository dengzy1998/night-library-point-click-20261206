// The Night Library — pointer and keyboard input. One job: turn a screen pixel
// into a logical game coordinate and say what the player just clicked.
import { HOTSPOTS, ITEM_DEFS } from './config.js';
import { SCREEN_SAFE, SCREEN_WIN } from './state.js';

/** Map a client pixel to the 1280x720 logical board, given the canvas box. */
export function toLogical(clientX, clientY, rect) {
  const scale = Math.min(rect.width / 1280, rect.height / 720);
  const ox = (rect.width - 1280 * scale) / 2;
  const oy = (rect.height - 720 * scale) / 2;
  return { x: (clientX - rect.left - ox) / scale, y: (clientY - rect.top - oy) / scale };
}

/** The scale the renderer must use to letterbox the board into the canvas box. */
export function fitScale(rect) {
  return Math.min(rect.width / 1280, rect.height / 720);
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/**
 * What lives under a logical point: a hotspot, an inventory slot, a safe dial or
 * button, the win screen's restart button, or nothing. The inventory slots sit
 * where render.js draws them: slot i starts at x = 110 + i * 108, y 672..712.
 */
export function hitTest(state, x, y) {
  if (state.screen === SCREEN_WIN) {
    if (inRect(x, y, { x: 540, y: 360, w: 200, h: 52 })) return { type: 'restart' };
    return { type: 'none' };
  }
  if (state.screen === SCREEN_SAFE) {
    for (let i = 0; i < 3; i += 1) {
      const cx = 510 + i * 130;
      if (inRect(x, y, { x: cx - 48, y: 240, w: 96, h: 110 })) {
        return { type: 'dial', index: i, dir: y < 295 ? 1 : -1 };
      }
    }
    if (inRect(x, y, { x: 560, y: 410, w: 160, h: 46 })) return { type: 'enter' };
    if (inRect(x, y, { x: 580, y: 460, w: 120, h: 30 })) return { type: 'closeSafe' };
    return { type: 'none' };
  }
  // Inventory strip first: it sits on top of the room's floor.
  if (y >= 664) {
    for (let i = 0; i < state.inventory.length; i += 1) {
      if (inRect(x, y, { x: 110 + i * 108, y: 672, w: 48, h: 40 })) return { type: 'item', id: state.inventory[i] };
    }
    return { type: 'none' };
  }
  if (y >= 596) return { type: 'none' }; // the dialogue bar is not clickable
  for (const h of HOTSPOTS) {
    if (inRect(x, y, h)) return { type: 'hotspot', id: h.id };
  }
  return { type: 'none' };
}

/** The hover label for a hit, or null: the cursor that says what answers back. */
export function hoverLabel(state, hit) {
  if (!hit || hit.type !== 'hotspot') return null;
  const h = HOTSPOTS.find((spot) => spot.id === hit.id);
  return h ? h.label : null;
}

/** Which inventory item names the player already carries, for the status line. */
export function inventoryNames(state) {
  return state.inventory.map((id) => ITEM_DEFS[id].name).join(', ') || 'nothing yet';
}
