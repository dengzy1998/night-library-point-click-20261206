// The Night Library — everything the eye sees. One job: paint the room, Mara, the
// ghost, the HUD, the dialogue bar, the inventory strip, the safe and the screens,
// from state alone. Every picture is drawn in code; no image files exist.
import { FLOOR_Y, HOTSPOTS, ITEM_DEFS, PALETTE, VIEW } from './config.js';
import { SCREEN_PLAY, SCREEN_SAFE, SCREEN_TITLE, SCREEN_WIN, puzzlesSolved } from './state.js';
import { roomRandom } from './random.js';

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Trebuchet MS', Verdana, sans-serif";

// Fixed-seed decoration: book-spine colours, stars and dust, identical every run.
const DECOR = (() => {
  const rnd = roomRandom();
  const spines = Array.from({ length: 64 }, () => ({
    color: ['#7a3b2e', '#2e5d4b', '#31456e', '#6e3a5e', '#8a6d2f', '#4a6741'][Math.floor(rnd() * 6)],
    tall: 0.75 + rnd() * 0.25,
  }));
  const stars = Array.from({ length: 26 }, () => ({ x: 280 + rnd() * 180, y: 78 + rnd() * 150, r: 0.8 + rnd() * 1.6 }));
  const dust = Array.from({ length: 40 }, () => ({ x: 60 + rnd() * 1160, y: 60 + rnd() * 430, r: 0.7 + rnd() * 1.4, p: rnd() * 6.28 }));
  return { spines, stars, dust };
})();

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id);
}

/** The whole frame: room first, then the screen on top of it. */
export function render(ctx, state, ui) {
  const now = ui.now || 0;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawRoom(ctx, state, now);
  drawMara(ctx, state, now);
  drawAldous(ctx, state, now);
  if (state.screen === SCREEN_PLAY || state.screen === SCREEN_SAFE) {
    drawHotspotHints(ctx, state, ui, now);
    drawHud(ctx, state);
    drawDialogueBar(ctx, state);
    drawInventory(ctx, state, ui);
    drawToast(ctx, state);
  }
  if (state.screen === SCREEN_TITLE) drawTitle(ctx, state, now);
  if (state.screen === SCREEN_SAFE) drawSafe(ctx, state, ui);
  if (state.screen === SCREEN_WIN) drawWin(ctx, state);
}

// ---- the room -----------------------------------------------------------------

function drawRoom(ctx, state, now) {
  // Wall and floor.
  const wallGrad = ctx.createLinearGradient(0, 40, 0, 520);
  wallGrad.addColorStop(0, PALETTE.wall);
  wallGrad.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 40, VIEW.width, 480);
  const floorGrad = ctx.createLinearGradient(0, 520, 0, 600);
  floorGrad.addColorStop(0, PALETTE.floor);
  floorGrad.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 520, VIEW.width, 80);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 86) {
    ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(x - 24, 600); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(VIEW.width, 560); ctx.stroke();

  drawWindow(ctx, now);
  drawBookshelf(ctx, 36, 96, 210, 380, 0);
  drawDesk(ctx, state, now);
  drawPortrait(ctx, state, now);
  drawClock(ctx, now);
  drawDoor(ctx, state, now);
  drawRug(ctx);
  drawDust(ctx, now);
}

function drawWindow(ctx, now) {
  // Arched window with the moon, stars and a sill.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(280, 300);
  ctx.lineTo(280, 140);
  ctx.quadraticCurveTo(375, 55, 470, 140);
  ctx.lineTo(470, 300);
  ctx.closePath();
  const sky = ctx.createLinearGradient(0, 70, 0, 300);
  sky.addColorStop(0, '#0e1a3a');
  sky.addColorStop(1, '#2c4a7a');
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath(); ctx.arc(400, 130, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(14,26,58,0.85)';
  ctx.beginPath(); ctx.arc(388, 122, 30, 0, Math.PI * 2); ctx.fill();
  for (const s of DECOR.stars) {
    ctx.fillStyle = `rgba(232,236,255,${0.5 + 0.4 * Math.sin(now * 1.4 + s.x)})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#1a1226';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(375, 70); ctx.lineTo(375, 300); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(280, 185); ctx.lineTo(470, 185); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 6;
  ctx.strokeRect(280, 96, 190, 204);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(268, 300, 214, 14);
}

function drawBookshelf(ctx, x, y, w, h, spineOffset) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x - 6, y - 8, w + 12, 12);
  const rows = 4;
  const rowH = (h - 16) / rows;
  for (let r = 0; r < rows; r += 1) {
    const ry = y + 8 + r * rowH;
    ctx.fillStyle = '#160f1e';
    ctx.fillRect(x + 8, ry, w - 16, rowH - 10);
    let bx = x + 12;
    let i = spineOffset + r * 16;
    while (bx < x + w - 22) {
      const spine = DECOR.spines[i % DECOR.spines.length];
      const bw = 9 + ((i * 7) % 8);
      const bh = (rowH - 14) * spine.tall;
      ctx.fillStyle = spine.color;
      ctx.fillRect(bx, ry + rowH - 10 - bh, bw, bh);
      ctx.fillStyle = 'rgba(240,226,192,0.75)';
      ctx.fillRect(bx + 2, ry + rowH - 10 - bh + 6, bw - 4, 2);
      bx += bw + 2;
      i += 1;
    }
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(x + 4, ry + rowH - 10, w - 8, 8);
  }
  // The glint: a brass key winking between the spines until it is found.
  ctx.fillStyle = PALETTE.goldBright;
  ctx.beginPath(); ctx.arc(x + 52, y + 96, 4, 0, Math.PI * 2); ctx.fill();
}

function drawDesk(ctx, state, now) {
  // Desk body and top.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(520, 452, 240, 68);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(512, 444, 256, 14);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(520, 452, 240, 68);
  // Drawer front, with a brass keyhole that glints while locked.
  ctx.fillStyle = state.flags.drawerOpen ? '#241a12' : '#6b4527';
  ctx.fillRect(560, 462, 150, 52);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(560, 462, 150, 52);
  if (!state.flags.drawerOpen) {
    ctx.fillStyle = PALETTE.goldBright;
    ctx.beginPath(); ctx.arc(635, 488, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(633, 488, 4, 10);
  } else {
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(580, 478, 110, 22);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '13px Georgia, serif';
    ctx.fillText('…the owl counts…', 586, 493);
  }
  // A stack of books and an inkwell on the desk.
  ctx.fillStyle = '#31456e'; ctx.fillRect(540, 424, 64, 12);
  ctx.fillStyle = '#7a3b2e'; ctx.fillRect(544, 412, 56, 12);
  ctx.fillStyle = '#2e5d4b'; ctx.fillRect(548, 400, 48, 12);
  ctx.fillStyle = '#14101c'; ctx.fillRect(726, 432, 18, 20);
  // The candle.
  const cx = 720;
  ctx.fillStyle = '#f5ecd2';
  ctx.fillRect(cx - 7, 414, 14, 38);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(cx - 10, 450, 20, 4);
  if (state.flags.candleLit) {
    const flick = Math.sin(now * 9) * 2 + Math.sin(now * 23) * 1.2;
    const glow = ctx.createRadialGradient(cx, 402, 2, cx, 402, 90);
    glow.addColorStop(0, 'rgba(242,193,78,0.55)');
    glow.addColorStop(1, 'rgba(242,193,78,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, 402, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd977';
    ctx.beginPath();
    ctx.moveTo(cx, 382 + flick * 0.4);
    ctx.quadraticCurveTo(cx + 7, 396, cx, 408);
    ctx.quadraticCurveTo(cx - 7, 396, cx, 382 + flick * 0.4);
    ctx.fill();
  } else {
    ctx.fillStyle = '#8a8578';
    ctx.fillRect(cx - 1, 406, 2, 8);
  }
}

function drawPortrait(ctx, state, now) {
  const revealed = state.flags.safeRevealed;
  ctx.save();
  ctx.translate(925, 215);
  if (revealed) ctx.translate(46, 0); // the portrait has swung aside on its hinge
  ctx.rotate(revealed ? 0.06 : 0);
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(-78, -98, 156, 196);
  ctx.fillStyle = '#1c2f22';
  ctx.fillRect(-70, -90, 140, 180);
  // The owl: two great eyes, a beak, feathered shoulders.
  ctx.fillStyle = '#5d4a2f';
  ctx.beginPath(); ctx.ellipse(0, 20, 52, 62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5c38';
  ctx.beginPath(); ctx.ellipse(-22, -18, 20, 26, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(22, -18, 20, 26, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(-20, -30, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(20, -30, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14101c';
  const blink = Math.sin(now * 0.7) > 0.96 ? 1.5 : 4.5;
  ctx.beginPath(); ctx.arc(-20, -30, blink, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(20, -30, blink, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.goldBright;
  ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(-7, -4); ctx.lineTo(7, -4); ctx.closePath(); ctx.fill();
  ctx.restore();
  // The safe, hidden behind the portrait until candlelight finds it.
  if (revealed) {
    ctx.fillStyle = '#2c2f38';
    ctx.fillRect(846, 150, 96, 120);
    ctx.strokeStyle = '#9aa0ad';
    ctx.lineWidth = 3;
    ctx.strokeRect(846, 150, 96, 120);
    ctx.fillStyle = '#c8ccd6';
    ctx.beginPath(); ctx.arc(894, 210, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c2f38';
    ctx.beginPath(); ctx.arc(894, 210, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9aa0ad';
    ctx.beginPath(); ctx.arc(894, 210, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c8ccd6';
    ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('— — —', 894, 256);
    ctx.textAlign = 'left';
  }
}

function drawClock(ctx, now) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(1060, 130, 110, 390);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(1054, 122, 122, 14);
  ctx.fillStyle = PALETTE.parchment;
  ctx.beginPath(); ctx.arc(1115, 190, 42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let h = 0; h < 12; h += 1) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(1115 + Math.cos(a) * 34, 190 + Math.sin(a) * 34);
    ctx.lineTo(1115 + Math.cos(a) * 39, 190 + Math.sin(a) * 39);
    ctx.stroke();
  }
  // Stopped at four: both hands point at the 4.
  const a4 = (4 / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath(); ctx.moveTo(1115, 190);
  ctx.lineTo(1115 + Math.cos(a4) * 26, 190 + Math.sin(a4) * 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1115, 190);
  ctx.lineTo(1115 + Math.cos(a4) * 18, 190 + Math.sin(a4) * 18); ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(1115, 190, 4, 0, Math.PI * 2); ctx.fill();
  // Pendulum, frozen mid-swing.
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1115, 250); ctx.lineTo(1115, 330); ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.arc(1115, 342, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(1054, 516, 122, 10);
}

function drawDoor(ctx, state, now) {
  const open = state.flags.won;
  ctx.fillStyle = '#3a2718';
  ctx.fillRect(1170, 210, 96, 350);
  if (open) {
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(1178, 220, 80, 330);
    ctx.fillStyle = 'rgba(242,193,78,0.25)';
    ctx.fillRect(1140, 210, 140, 350);
  } else {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(1178, 220, 80, 330);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2;
    for (let y = 230; y < 540; y += 46) {
      ctx.strokeRect(1186, y, 64, 36);
    }
    ctx.fillStyle = PALETTE.goldBright;
    ctx.beginPath(); ctx.arc(1244, 390, 7, 0, Math.PI * 2); ctx.fill();
    // The night keeper's seal: a wax owl over the lock.
    ctx.fillStyle = '#8e2f26';
    ctx.beginPath(); ctx.arc(1218, 390, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f0e2c0';
    ctx.beginPath(); ctx.arc(1213, 387, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1223, 387, 2.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRug(ctx) {
  ctx.fillStyle = '#6e2f35';
  ctx.fillRect(380, 524, 520, 70);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(392, 532, 496, 54);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.arc(640, 559, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e2f35';
  ctx.beginPath(); ctx.arc(640, 559, 9, 0, Math.PI * 2); ctx.fill();
}

function drawDust(ctx, now) {
  for (const d of DECOR.dust) {
    const a = 0.12 + 0.14 * Math.sin(now * 0.8 + d.p);
    ctx.fillStyle = `rgba(240,226,192,${a.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
  }
}

// ---- the people ---------------------------------------------------------------

function drawMara(ctx, state, now) {
  const m = state.mara;
  const bob = m.walking ? Math.abs(Math.sin(now * 10)) * 3 : Math.sin(now * 1.8) * 1.2;
  const x = m.x;
  const feetY = 556 - bob;
  ctx.save();
  ctx.translate(x, feetY);
  if (m.face < 0) ctx.scale(-1, 1);
  // Lantern glow in her hand.
  const glow = ctx.createRadialGradient(26, -58, 2, 26, -58, 60);
  glow.addColorStop(0, 'rgba(242,193,78,0.35)');
  glow.addColorStop(1, 'rgba(242,193,78,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(26, -58, 60, 0, Math.PI * 2); ctx.fill();
  // Cloak.
  ctx.fillStyle = PALETTE.maraCloak;
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(16, -92, 14, -52);
  ctx.lineTo(20, -6);
  ctx.lineTo(-20, -6);
  ctx.lineTo(-14, -52);
  ctx.quadraticCurveTo(-16, -92, 0, -96);
  ctx.fill();
  ctx.fillStyle = PALETTE.mara;
  ctx.fillRect(-14, -52, 28, 8);
  // Head, hair bun, face.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -108, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.arc(0, -114, 13, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -122, 6, 0, Math.PI * 2); ctx.fill();
  // Lantern.
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, -66, 12, 16);
  ctx.fillStyle = '#ffd977';
  ctx.fillRect(22, -63, 8, 10);
  // Boots.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(-14, -8, 10, 8);
  ctx.fillRect(4, -8, 10, 8);
  ctx.restore();
  // Name tag.
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillStyle = 'rgba(240,226,192,0.9)';
  ctx.textAlign = 'center';
  ctx.fillText('Mara', x, feetY - 132);
  ctx.textAlign = 'left';
}

function drawAldous(ctx, state, now) {
  const floatY = Math.sin(now * 1.1) * 5;
  const x = 470;
  const feetY = 556 + floatY;
  ctx.save();
  ctx.globalAlpha = 0.82;
  const glow = ctx.createRadialGradient(x, feetY - 90, 4, x, feetY - 90, 110);
  glow.addColorStop(0, 'rgba(159,216,232,0.28)');
  glow.addColorStop(1, 'rgba(159,216,232,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, feetY - 90, 110, 0, Math.PI * 2); ctx.fill();
  // Robe.
  ctx.fillStyle = 'rgba(190,225,238,0.85)';
  ctx.beginPath();
  ctx.moveTo(x, feetY - 150);
  ctx.quadraticCurveTo(x + 26, -140 + feetY, x + 22, feetY - 40);
  ctx.lineTo(x + 30, feetY - 2);
  ctx.lineTo(x - 30, feetY - 2);
  ctx.lineTo(x - 22, feetY - 40);
  ctx.quadraticCurveTo(x - 26, -140 + feetY, x, feetY - 150);
  ctx.fill();
  // Beard and head.
  ctx.fillStyle = 'rgba(232,240,244,0.95)';
  ctx.beginPath(); ctx.arc(x, feetY - 164, 15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 12, feetY - 156);
  ctx.quadraticCurveTo(x, feetY - 118, x + 12, feetY - 156);
  ctx.quadraticCurveTo(x, feetY - 148, x - 12, feetY - 156);
  ctx.fill();
  // Spectacles.
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x - 6, feetY - 166, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 6, feetY - 166, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillStyle = 'rgba(159,216,232,0.95)';
  ctx.textAlign = 'center';
  ctx.fillText('Master Aldous', x, feetY - 190);
  ctx.textAlign = 'left';
}

// ---- HUD, dialogue, inventory -----------------------------------------------

function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(13,10,20,0.92)';
  ctx.fillRect(0, 0, VIEW.width, 40);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('THE NIGHT LIBRARY', 16, 27);
  const solved = puzzlesSolved(state);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Puzzles ${solved} / 4   ·   Inventory ${state.inventory.length} items   ·   Clicks ${state.clicks}`, 640, 26);
  const mm = String(Math.floor(state.elapsedSeconds / 60)).padStart(2, '0');
  const ss = String(Math.floor(state.elapsedSeconds % 60)).padStart(2, '0');
  ctx.textAlign = 'right';
  ctx.fillText(`Night ${mm}:${ss}`, 1264, 26);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 40, VIEW.width, 2);
}

function drawDialogueBar(ctx, state) {
  ctx.fillStyle = 'rgba(20,14,28,0.94)';
  rr(ctx, 24, 596, 1232, 66, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  rr(ctx, 24, 596, 1232, 66, 8);
  ctx.stroke();
  ctx.fillStyle = state.dialogue.speaker === 'Aldous' ? PALETTE.ghost : PALETTE.goldBright;
  ctx.font = 'bold 14px Verdana, sans-serif';
  ctx.fillText(state.dialogue.speaker, 44, 616);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '15px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, 1150);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 44, 640 + i * 18));
}

function drawInventory(ctx, state, ui) {
  ctx.fillStyle = 'rgba(13,10,20,0.92)';
  ctx.fillRect(0, 664, VIEW.width, 56);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 664, VIEW.width, 2);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = 'bold 14px Verdana, sans-serif';
  ctx.fillText('SATCHEL', 16, 698);
  let x = 110;
  for (const id of state.inventory) {
    const def = ITEM_DEFS[id];
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#3a2c14' : '#241a33';
    rr(ctx, x, 672, 48, 40, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.goldBright : 'rgba(217,164,65,0.45)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, x, 672, 48, 40, 6);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 24, 692);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '11px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(def.name, x + 24, 708);
    ctx.textAlign = 'left';
    x += 108;
  }
  if (state.inventory.length === 0) {
    ctx.fillStyle = 'rgba(240,226,192,0.6)';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('Empty — the shelf hides a key.', 110, 698);
  }
  ctx.fillStyle = 'rgba(240,226,192,0.75)';
  ctx.font = '13px Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click an item to carry it · click a hotspot to look · R restarts', 1264, 698);
  ctx.textAlign = 'left';
}

function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  switch (id) {
    case 'key':
      ctx.strokeStyle = PALETTE.goldBright;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-6, 0, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, 0); ctx.moveTo(10, 0); ctx.lineTo(10, 6); ctx.moveTo(14, 0); ctx.lineTo(14, 6); ctx.stroke();
      break;
    case 'matches':
      ctx.fillStyle = '#8a4a2a';
      ctx.fillRect(-10, -6, 20, 12);
      ctx.strokeStyle = '#f0e2c0';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(6, 3); ctx.moveTo(6, -3); ctx.lineTo(-6, 3); ctx.stroke();
      break;
    case 'note':
    case 'cipher':
      ctx.fillStyle = PALETTE.parchment;
      ctx.fillRect(-9, -8, 18, 16);
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.2;
      for (let i = -4; i <= 4; i += 4) { ctx.beginPath(); ctx.moveTo(-6, i); ctx.lineTo(6, i); ctx.stroke(); }
      break;
    case 'candle':
      ctx.fillStyle = '#f5ecd2';
      ctx.fillRect(-4, -2, 8, 12);
      ctx.fillStyle = '#ffd977';
      ctx.beginPath(); ctx.arc(0, -7, 4, 0, Math.PI * 2); ctx.fill();
      break;
    case 'codex':
      ctx.fillStyle = '#7fb069';
      ctx.fillRect(-10, -8, 20, 16);
      ctx.fillStyle = PALETTE.goldBright;
      ctx.fillRect(-10, -8, 20, 3);
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      break;
    default:
      break;
  }
  ctx.restore();
}

function drawToast(ctx, state) {
  if (!state.toast) return;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = 'rgba(242,193,78,0.95)';
  ctx.textAlign = 'center';
  ctx.fillText(state.toast, 640, 592);
  ctx.textAlign = 'left';
}

// ---- hotspot affordances ------------------------------------------------------

function drawHotspotHints(ctx, state, ui, now) {
  const labelled = new Set(ui.shotLabels || []);
  if (ui.hoverId) labelled.add(ui.hoverId);
  for (const h of HOTSPOTS) {
    const pulse = 0.5 + 0.5 * Math.sin(now * 2.4 + h.x);
    // A small gold sparkle marks every usable hotspot, brighter while hovered.
    const hovered = ui.hoverId === h.id;
    ctx.fillStyle = hovered ? PALETTE.goldBright : `rgba(242,193,78,${(0.35 + 0.4 * pulse).toFixed(3)})`;
    const sx = h.x + h.w - 14;
    const sy = h.y + 12;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(Math.PI / 4);
    const r = hovered ? 7 : 5;
    ctx.fillRect(-r, -1.5, r * 2, 3);
    ctx.fillRect(-1.5, -r, 3, r * 2);
    ctx.restore();
    if (hovered) {
      ctx.strokeStyle = PALETTE.goldBright;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      rr(ctx, h.x, h.y, h.w, h.h, 8);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (labelled.has(h.id)) {
      ctx.font = 'bold 13px Verdana, sans-serif';
      const tw = ctx.measureText(h.name).width;
      const lx = Math.max(8, Math.min(VIEW.width - tw - 28, h.x + 8));
      const ly = h.y - 26 < 44 ? h.y + h.h + 8 : h.y - 26;
      ctx.fillStyle = 'rgba(13,10,20,0.92)';
      rr(ctx, lx - 6, ly - 4, tw + 12, 22, 5);
      ctx.fill();
      ctx.fillStyle = PALETTE.goldBright;
      ctx.fillText(h.name, lx, ly + 12);
    }
  }
  // The cursor's own label, drawn beside the pointer.
  if (ui.hoverId && ui.mouseX !== undefined) {
    const h = hotspotById(ui.hoverId);
    if (h) {
      ctx.font = '13px Verdana, sans-serif';
      const tw = ctx.measureText(h.label).width;
      const lx = Math.max(8, Math.min(VIEW.width - tw - 20, ui.mouseX + 16));
      const ly = Math.max(48, Math.min(648, ui.mouseY + 18));
      ctx.fillStyle = 'rgba(13,10,20,0.95)';
      rr(ctx, lx - 6, ly - 4, tw + 12, 22, 5);
      ctx.fill();
      ctx.fillStyle = PALETTE.parchment;
      ctx.fillText(h.label, lx, ly + 12);
    }
  }
}

// ---- screens ------------------------------------------------------------------

function drawTitle(ctx, state, now) {
  ctx.fillStyle = 'rgba(10,7,16,0.72)';
  ctx.fillRect(0, 40, VIEW.width, 560);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('THE NIGHT LIBRARY', 640, 210);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('A point-and-click mystery — locked in after closing', 640, 258);
  ctx.fillStyle = PALETTE.ghost;
  ctx.font = '18px Verdana, sans-serif';
  ctx.fillText('3 puzzles  ·  7 hotspots  ·  1 ghost librarian  ·  1 missing codex', 640, 306);
  const blink = 0.65 + 0.35 * Math.sin(now * 3);
  ctx.fillStyle = `rgba(242,193,78,${blink.toFixed(3)})`;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click to begin —', 640, 372);
  ctx.fillStyle = 'rgba(240,226,192,0.75)';
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillText('Find the Codex of Hours before dawn. Combine what you find; the room answers in numbers.', 640, 420);
  ctx.fillText('An original game · painted in code · no network · sound on for the full hush (M to mute)', 640, 448);
  ctx.textAlign = 'left';
}

function drawSafe(ctx, state, ui) {
  ctx.fillStyle = 'rgba(10,7,16,0.66)';
  ctx.fillRect(0, 40, VIEW.width, 560);
  const shake = state.dialFlash > 0 ? Math.sin(state.dialFlash * 1.4) * 6 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  ctx.fillStyle = '#1c1426';
  rr(ctx, 390, 120, 500, 380, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.5;
  rr(ctx, 390, 120, 500, 380, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('THE OWL\u2019S SAFE', 640, 168);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('“The owl counts the hours.” The clock, the candle, the tall books…', 640, 200);
  for (let i = 0; i < 3; i += 1) {
    const cx = 510 + i * 130;
    ctx.fillStyle = '#241a33';
    rr(ctx, cx - 48, 240, 96, 110, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    rr(ctx, cx - 48, 240, 96, 110, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.fillText('▲', cx, 262);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'bold 56px Georgia, serif';
    ctx.fillText(String(state.dials[i]), cx, 322);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.fillText('▼', cx, 344);
  }
  ctx.fillStyle = state.dialFlash > 0 ? PALETTE.danger : PALETTE.parchment;
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillText(state.dialFlash > 0 ? 'The dials refuse — wrong numbers.' : 'Click a dial to turn it · then press ENTER', 640, 386);
  ctx.fillStyle = '#3f7d4e';
  rr(ctx, 560, 410, 160, 46, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px Verdana, sans-serif';
  ctx.fillText('ENTER', 640, 440);
  ctx.fillStyle = 'rgba(240,226,192,0.8)';
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillText('Close (Esc)', 640, 484);
  ctx.restore();
  ctx.textAlign = 'left';
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(10,7,16,0.78)';
  ctx.fillRect(0, 40, VIEW.width, 560);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('DAWN BREAKS', 640, 180);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The Codex of Hours is home — and so are you.', 640, 226);
  ctx.fillStyle = PALETTE.ghost;
  ctx.font = '18px Verdana, sans-serif';
  ctx.fillText('Master Aldous bows, and the library lets the morning in.', 640, 262);
  const mm = String(Math.floor(state.elapsedSeconds / 60)).padStart(2, '0');
  const ss = String(Math.floor(state.elapsedSeconds % 60)).padStart(2, '0');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillText(`Solved 4 / 4 puzzles   ·   Time ${mm}:${ss}   ·   Clicks ${state.clicks}`, 640, 320);
  ctx.fillStyle = '#3f7d4e';
  rr(ctx, 540, 360, 200, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillText('Play again  (R)', 640, 393);
  ctx.fillStyle = 'rgba(240,226,192,0.75)';
  ctx.font = '15px Verdana, sans-serif';
  ctx.fillText('The night library thanks you for reading it to the end.', 640, 452);
  ctx.textAlign = 'left';
}
