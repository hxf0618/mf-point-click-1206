// Everything drawn: the attic itself, Tobin, the moth, the hotspot glow, the
// dialogue bar, the inventory strip and the ending. All art is painted here
// in code — no image files, no fonts from the network.
import { DIALOGUE_HEIGHT, HOTSPOTS, INVENTORY_HEIGHT, PALETTE, SCENE_BOTTOM, STAGE, TOBIN } from './config.js';
import { progressCount } from './world.js';
import { inventorySlotRect } from './input.js';

const DIALOGUE_TOP = SCENE_BOTTOM;
const INVENTORY_TOP = STAGE.height - INVENTORY_HEIGHT;

/** Wrap text to fit a width, at most three lines. */
function wrapLines(ctx, text, maxWidth) {
  if (!(maxWidth > 0)) return [text];
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width <= maxWidth || line === '') line = trial;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== '') lines.push(line);
  return lines.slice(0, 3);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

/** Where the moth is now: in the jar, flying, or perched on the clock. */
export function mothPosition(state) {
  const jar = { x: 1062, y: 306 };
  const perch = { x: 640, y: 66 };
  if (!state.mothFree) return { ...jar, flying: false };
  const t = state.mothT;
  const control = { x: 860, y: 110 };
  const x = (1 - t) * (1 - t) * jar.x + 2 * (1 - t) * t * control.x + t * t * perch.x;
  const y = (1 - t) * (1 - t) * jar.y + 2 * (1 - t) * t * control.y + t * t * perch.y;
  return { x, y, flying: t < 1 };
}

export function createRenderer(canvas, dust) {
  const ctx = canvas.getContext('2d');
  let view = { scale: 1, ox: 0, oy: 0 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    const scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
    view = {
      scale,
      ox: (canvas.width - STAGE.width * scale) / 2,
      oy: (canvas.height - STAGE.height * scale) / 2,
    };
  }

  function drawMoth(x, y, time, glow, scale = 1) {
    const flap = Math.sin(time * 18) * 0.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (glow) {
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 46);
      halo.addColorStop(0, 'rgba(255, 215, 106, 0.55)');
      halo.addColorStop(1, 'rgba(255, 215, 106, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 46, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.mothWing;
    ctx.save();
    ctx.rotate(-0.5 - flap * 0.4);
    ellipse(ctx, -9, -6, 11, 7);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.rotate(0.5 + flap * 0.4);
    ellipse(ctx, 9, -6, 11, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#5a4632';
    ellipse(ctx, 0, 2, 3, 8);
    ctx.fill();
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-2, -5);
    ctx.quadraticCurveTo(-6, -12, -9, -13);
    ctx.moveTo(2, -5);
    ctx.quadraticCurveTo(6, -12, 9, -13);
    ctx.stroke();
    ctx.restore();
  }

  function drawRoom(state, time) {
    // Walls and floor.
    const wall = ctx.createLinearGradient(0, 0, 0, SCENE_BOTTOM);
    wall.addColorStop(0, PALETTE.wallTop);
    wall.addColorStop(1, PALETTE.wallBottom);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, STAGE.width, SCENE_BOTTOM);
    const floor = ctx.createLinearGradient(0, 470, 0, SCENE_BOTTOM);
    floor.addColorStop(0, PALETTE.floorTop);
    floor.addColorStop(1, PALETTE.floorBottom);
    ctx.fillStyle = floor;
    ctx.fillRect(0, 470, STAGE.width, SCENE_BOTTOM - 470);
    ctx.fillStyle = PALETTE.beam;
    ctx.fillRect(0, 466, STAGE.width, 6);
    // Slanted roof beams.
    ctx.save();
    ctx.strokeStyle = PALETTE.beam;
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(300, 150);
    ctx.moveTo(STAGE.width, 0);
    ctx.lineTo(980, 150);
    ctx.stroke();
    ctx.restore();

    // Round window with the moon, stars and hills.
    ctx.save();
    ctx.beginPath();
    ctx.arc(1062, 190, 96, 0, Math.PI * 2);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 94, 0, 286);
    sky.addColorStop(0, '#1c2340');
    sky.addColorStop(1, '#4a3a5e');
    ctx.fillStyle = sky;
    ctx.fillRect(966, 94, 192, 192);
    ctx.fillStyle = '#e8e4c8';
    for (const star of dust.stars) {
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(time * star.speed + star.phase));
      ctx.fillRect(966 + star.x, 94 + star.y, 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(1096, 150, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9cfa5';
    ctx.beginPath();
    ctx.arc(1086, 142, 6, 0, Math.PI * 2);
    ctx.arc(1106, 160, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c3350';
    ctx.beginPath();
    ctx.moveTo(966, 286);
    ctx.quadraticCurveTo(1030, 230, 1090, 268);
    ctx.quadraticCurveTo(1130, 292, 1158, 286);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(1062, 190, 96, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1062, 94);
    ctx.lineTo(1062, 286);
    ctx.moveTo(966, 190);
    ctx.lineTo(1158, 190);
    ctx.stroke();

    // Bookshelf, left wall.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(36, 120, 180, 210);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(36, 120, 180, 10);
    const bookColors = ['#7a2e2e', '#2e5a7a', '#5d7a3a', '#8a6420', '#6b3a6b', '#2e6b4f'];
    for (let shelf = 0; shelf < 3; shelf += 1) {
      const y = 148 + shelf * 58;
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(44, y + 44, 164, 6);
      let bx = 46;
      for (let b = 0; b < 7; b += 1) {
        const bw = 16 + ((shelf * 7 + b * 3) % 9);
        ctx.fillStyle = bookColors[(shelf * 3 + b) % bookColors.length];
        ctx.fillRect(bx, y + 6, bw, 38);
        bx += bw + 3;
        if (bx > 196) break;
      }
    }

    // Rug and the sleeping cat, on the visible strip of floor.
    ctx.fillStyle = PALETTE.rug;
    roundRect(ctx, 496, 470, 308, 44, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.rugTrim;
    ctx.lineWidth = 3;
    roundRect(ctx, 508, 478, 284, 28, 8);
    ctx.stroke();
    const breathe = 1 + Math.sin(time * 1.2) * 0.02;
    ctx.save();
    ctx.translate(650, 492);
    ctx.scale(breathe, breathe);
    ctx.fillStyle = PALETTE.cat;
    ellipse(ctx, 0, 0, 46, 20);
    ctx.fill();
    ellipse(ctx, -34, -12, 14, 11);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-46, -20);
    ctx.lineTo(-40, -30);
    ctx.lineTo(-34, -20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-28, -22);
    ctx.lineTo(-24, -31);
    ctx.lineTo(-18, -21);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.cat;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(40, 6);
    ctx.quadraticCurveTo(58, 2, 52, -14);
    ctx.stroke();
    ctx.strokeStyle = '#8a8494';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-38, -10);
    ctx.quadraticCurveTo(-34, -8, -30, -10);
    ctx.stroke();
    ctx.restore();

    drawDesk(state);
    drawClock(state, time);
    drawJar(state, time);
    drawTobin(state, time);
    drawLantern(time);
    drawDust(time);
  }

  function drawDesk(state) {
    // The desk with the locked drawer, left of Tobin.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(96, 420, 240, 16);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(104, 436, 12, 76);
    ctx.fillRect(316, 436, 12, 76);
    // Drawer front.
    ctx.fillStyle = state.drawerOpen ? '#7d5a38' : PALETTE.wood;
    const drawerY = state.drawerOpen ? 452 : 440;
    ctx.fillRect(118, drawerY, 192, 72);
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(118, drawerY, 192, 72);
    if (state.drawerOpen) {
      ctx.fillStyle = '#f5ecd7';
      ctx.save();
      ctx.translate(214, drawerY + 36);
      ctx.rotate(-0.06);
      ctx.fillRect(-34, -20, 68, 40);
      ctx.strokeStyle = '#8a7a5a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-26, -8);
      ctx.lineTo(26, -8);
      ctx.moveTo(-26, 2);
      ctx.lineTo(18, 2);
      ctx.moveTo(-26, 12);
      ctx.lineTo(26, 12);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(214, drawerY + 36, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.beginPath();
      ctx.arc(214, drawerY + 36, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Gears and papers on the desk.
    ctx.fillStyle = PALETTE.brassDark;
    for (const [gx, gy, gr] of [[140, 408, 12], [168, 406, 9], [300, 408, 10]]) {
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.brassLight;
      ctx.beginPath();
      ctx.arc(gx, gy, gr * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
    }
    ctx.fillStyle = '#e8e2d2';
    ctx.save();
    ctx.translate(250, 410);
    ctx.rotate(0.08);
    ctx.fillRect(-22, -12, 44, 24);
    ctx.restore();
  }

  function drawClock(state, time) {
    const cx = 640;
    const cy = 168;
    // Case and face.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.arc(cx, cy, 98, 0, Math.PI * 2);
    ctx.fill();
    const face = ctx.createRadialGradient(cx - 20, cy - 24, 10, cx, cy, 88);
    face.addColorStop(0, '#f7ecd0');
    face.addColorStop(1, '#d9c49a');
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(cx, cy, 88, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 88, 0, Math.PI * 2);
    ctx.stroke();
    // Roman numerals.
    ctx.fillStyle = '#4a3018';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(numerals[i], cx + Math.cos(angle) * 68, cy + Math.sin(angle) * 68);
    }
    // Hands: frozen at midnight until oiled, then they walk.
    const tick = state.clockOiled ? time * 0.05 : 0;
    const minuteAngle = -Math.PI / 2 + tick;
    const hourAngle = -Math.PI / 2 + tick / 12;
    ctx.strokeStyle = '#2c1d12';
    ctx.lineCap = 'round';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(hourAngle) * 42, cy + Math.sin(hourAngle) * 42);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(minuteAngle) * 62, cy + Math.sin(minuteAngle) * 62);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
    // Pendulum, swinging once the clock is oiled.
    const swing = state.clockOiled ? Math.sin(time * 2.4) * 0.35 : 0;
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 92);
    ctx.lineTo(cx + Math.sin(swing) * 34, cy + 150);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(swing) * 34, cy + 152, 12, 0, Math.PI * 2);
    ctx.fill();
    // A small brass bell on top, where the moth will perch.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx, 62, 12, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - 2, 50, 4, 8);
  }

  function drawJar(state, time) {
    const x = 1062;
    const y = 322;
    // Windowsill.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(968, 396, 188, 12);
    // Glass jar.
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = PALETTE.glass;
    roundRect(ctx, x - 52, y - 74, 104, 118, 14);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(191, 227, 234, 0.7)';
    ctx.lineWidth = 2;
    roundRect(ctx, x - 52, y - 74, 104, 118, 14);
    ctx.stroke();
    // Rusty lid, loosened once oiled.
    ctx.fillStyle = state.jarOiled ? PALETTE.brass : '#7a5a34';
    ctx.save();
    ctx.translate(x, y - 78);
    ctx.rotate(state.jarOiled ? -0.22 : 0);
    roundRect(ctx, -56, -10, 112, 16, 6);
    ctx.fill();
    ctx.restore();
    if (!state.mothFree) {
      const bob = Math.sin(time * 1.6) * 3;
      drawMoth(x, y - 12 + bob, time, true, 0.9);
    }
  }

  function drawTobin(state, time) {
    const x = TOBIN.x;
    const y = TOBIN.y;
    const happy = state.mothFree || state.ended;
    // Shadow.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ellipse(ctx, x, y + 128, 74, 12);
    ctx.fill();
    // Coat and apron.
    ctx.fillStyle = PALETTE.tobinCoat;
    ctx.beginPath();
    ctx.moveTo(x - 62, y + 126);
    ctx.quadraticCurveTo(x - 66, y - 10, x - 34, y - 34);
    ctx.lineTo(x + 34, y - 34);
    ctx.quadraticCurveTo(x + 66, y - 10, x + 62, y + 126);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.tobinApron;
    ctx.beginPath();
    ctx.moveTo(x - 30, y - 20);
    ctx.lineTo(x + 30, y - 20);
    ctx.lineTo(x + 40, y + 126);
    ctx.lineTo(x - 40, y + 126);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    for (const by of [0, 34, 68]) {
      ctx.beginPath();
      ctx.arc(x, y + by, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Arms: one rests, one holds a tiny gear.
    ctx.strokeStyle = PALETTE.tobinCoat;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 40, y - 10);
    ctx.quadraticCurveTo(x - 66, y + 40, x - 52, y + 78);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 40, y - 10);
    ctx.quadraticCurveTo(x + 64, y + 30, x + 46, y + 62);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 48, y + 70, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(x + 48, y + 70, 4, 0, Math.PI * 2);
    ctx.fill();
    // Head, beard, cap, spectacles.
    ctx.fillStyle = PALETTE.tobinSkin;
    ctx.beginPath();
    ctx.arc(x, y - 62, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.tobinBeard;
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 58);
    ctx.quadraticCurveTo(x - 30, y - 6, x, y + 2);
    ctx.quadraticCurveTo(x + 30, y - 6, x + 28, y - 58);
    ctx.quadraticCurveTo(x, y - 40, x - 28, y - 58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2b3f';
    ctx.beginPath();
    ctx.arc(x, y - 88, 30, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - 34, y - 92, 68, 8);
    // Spectacles with a glint.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x - 12, y - 64, 9, 0, Math.PI * 2);
    ctx.arc(x + 12, y - 64, 9, 0, Math.PI * 2);
    ctx.moveTo(x - 3, y - 64);
    ctx.lineTo(x + 3, y - 64);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(x - 15, y - 67, 2, 0, Math.PI * 2);
    ctx.arc(x + 9, y - 67, 2, 0, Math.PI * 2);
    ctx.fill();
    // Eyes look up at the clock once the moth is free.
    const lookY = happy ? -4 : 0;
    ctx.fillStyle = '#2c1d12';
    ctx.beginPath();
    ctx.arc(x - 12, y - 64 + lookY, 2.4, 0, Math.PI * 2);
    ctx.arc(x + 12, y - 64 + lookY, 2.4, 0, Math.PI * 2);
    ctx.fill();
    // Smile: a small line, or a broad one at the end.
    ctx.strokeStyle = '#7a5a4a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (happy) ctx.arc(x, y - 44, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    else ctx.arc(x, y - 40, 6, 0.25 * Math.PI, 0.75 * Math.PI);
    ctx.stroke();
  }

  function drawLantern(time) {
    const x = 820;
    const flicker = 0.82 + Math.sin(time * 2.5) * 0.08 + Math.sin(time * 7.3) * 0.05;
    const glow = ctx.createRadialGradient(x, 96, 6, x, 96, 150);
    glow.addColorStop(0, `rgba(255, 179, 71, ${0.22 * flicker})`);
    glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, 96, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1210';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 62);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    roundRect(ctx, x - 18, 62, 36, 52, 6);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 199, 110, ${flicker})`;
    roundRect(ctx, x - 12, 68, 24, 40, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(x - 18, 114);
    ctx.lineTo(x + 18, 114);
    ctx.lineTo(x + 10, 124);
    ctx.lineTo(x - 10, 124);
    ctx.closePath();
    ctx.fill();
  }

  function drawDust(time) {
    for (const mote of dust.motes) {
      const mx = mote.x + Math.sin(time * mote.speed + mote.phase) * 8;
      const my = mote.y + Math.cos(time * mote.speed * 0.7 + mote.phase) * 5;
      ctx.fillStyle = `rgba(245, 236, 215, ${0.12 + 0.12 * Math.sin(time * mote.speed + mote.phase)})`;
      ctx.beginPath();
      ctx.arc(mx, my, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHotspotGlow(state, time, hovered) {
    for (const spot of HOTSPOTS) {
      const isHovered = hovered === spot.id;
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.2 + spot.shape.x);
      ctx.save();
      if (spot.shape.kind === 'circle') {
        const { x, y, r } = spot.shape;
        ctx.strokeStyle = isHovered ? 'rgba(244, 205, 109, 0.95)' : `rgba(244, 205, 109, ${0.35 + 0.35 * pulse})`;
        ctx.lineWidth = isHovered ? 3.5 : 2;
        ctx.setLineDash([8, 7]);
        ctx.beginPath();
        ctx.arc(x, y, r + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = isHovered ? 'rgba(244, 205, 109, 0.9)' : `rgba(244, 205, 109, ${0.5 + 0.3 * pulse})`;
        ctx.beginPath();
        ctx.arc(x + r * 0.7, y - r * 0.7, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const { x, y, w, h } = spot.shape;
        ctx.strokeStyle = isHovered ? 'rgba(244, 205, 109, 0.95)' : `rgba(244, 205, 109, ${0.35 + 0.35 * pulse})`;
        ctx.lineWidth = isHovered ? 3.5 : 2;
        ctx.setLineDash([8, 7]);
        roundRect(ctx, x - 6, y - 6, w + 12, h + 12, 8);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
    if (hovered === 'tobin') {
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 205, 109, 0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 7]);
      ellipse(ctx, TOBIN.x, TOBIN.y, TOBIN.w / 2 + 8, TOBIN.h / 2 + 8);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawHud(state) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'italic 600 26px Georgia, serif';
    ctx.fillStyle = PALETTE.brassLight;
    ctx.fillText('The Brass Moth', 24, 40);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = PALETTE.inkDim;
    ctx.fillText('a point-and-click tale', 24, 60);
    // Objective with three dots.
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText('Free the moth · Wake the clock', 980, 36);
    const done = progressCount(state);
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < done ? PALETTE.brassLight : 'rgba(245, 236, 215, 0.25)';
      ctx.beginPath();
      ctx.arc(992 + i * 22, 52, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = PALETTE.inkDim;
    ctx.fillText(`${done} of 3`, 1064, 57);
  }

  function drawDialogue(state) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, DIALOGUE_TOP, STAGE.width, DIALOGUE_HEIGHT);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, DIALOGUE_TOP, STAGE.width, 3);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillStyle = PALETTE.brassLight;
    ctx.fillText(state.dialogue.speaker, 28, DIALOGUE_TOP + 30);
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = PALETTE.ink;
    const lines = wrapLines(ctx, state.dialogue.text, STAGE.width - 56);
    lines.forEach((line, index) => {
      ctx.fillText(line, 28, DIALOGUE_TOP + 62 + index * 26);
    });
  }

  function drawInventory(state) {
    ctx.fillStyle = '#120d14';
    ctx.fillRect(0, INVENTORY_TOP, STAGE.width, INVENTORY_HEIGHT);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, INVENTORY_TOP, STAGE.width, 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillStyle = PALETTE.inkDim;
    ctx.fillText('I N V E N T O R Y', 24, INVENTORY_TOP + 22);
    state.inventory.forEach((item, index) => {
      const rect = inventorySlotRect(index);
      const selected = state.selectedItem === item.id;
      ctx.fillStyle = selected ? '#3a2b1a' : '#241a26';
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.brassLight : PALETTE.panelEdge;
      ctx.lineWidth = selected ? 3 : 1.5;
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
      ctx.stroke();
      ctx.save();
      ctx.translate(rect.x + 26, rect.y + 30);
      if (item.id === 'key') drawKeyIcon();
      else drawOilIcon();
      ctx.restore();
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = item.used ? PALETTE.inkDim : PALETTE.ink;
      ctx.fillText(item.name, rect.x + 48, rect.y + 26);
      ctx.font = '11px Georgia, serif';
      ctx.fillStyle = PALETTE.inkDim;
      ctx.fillText(item.used ? 'used ✓' : `press ${index + 1}`, rect.x + 48, rect.y + 44);
    });
    const selected = state.inventory.find((item) => item.id === state.selectedItem);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = PALETTE.inkDim;
    ctx.textAlign = 'right';
    if (selected) ctx.fillText(`${selected.name} selected — click a hotspot to use it (Esc to put away)`, STAGE.width - 24, INVENTORY_TOP + 34);
    else ctx.fillText('Click an item, then click where it belongs · Click Tobin to talk', STAGE.width - 24, INVENTORY_TOP + 34);
    ctx.textAlign = 'left';
  }

  function drawKeyIcon() {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.fillStyle = PALETTE.brassLight;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-8, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(20, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 7);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 7);
    ctx.stroke();
  }

  function drawOilIcon() {
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(6, -8);
    ctx.lineTo(10, 10);
    ctx.lineTo(-12, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(6, -4);
    ctx.lineTo(18, -12);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-4, -12, 5, Math.PI, 0);
    ctx.stroke();
  }

  function drawHoverLabelText(label, hover) {
    if (!label || hover.x < 0) return;
    ctx.font = '14px Georgia, serif';
    const width = ctx.measureText(label).width + 20;
    const x = Math.min(Math.max(8, hover.x + 16), STAGE.width - width - 8);
    const y = Math.min(Math.max(8, hover.y - 34), SCENE_BOTTOM - 30);
    ctx.fillStyle = 'rgba(18, 13, 20, 0.92)';
    roundRect(ctx, x, y, width, 26, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1;
    roundRect(ctx, x, y, width, 26, 6);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(label, x + 10, y + 18);
  }

  function drawEnding(state) {
    ctx.fillStyle = 'rgba(12, 8, 14, 0.62)';
    ctx.fillRect(0, 0, STAGE.width, SCENE_BOTTOM);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = 'italic 600 64px Georgia, serif';
    ctx.fillText('The End', STAGE.width / 2, 250);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '22px Georgia, serif';
    ctx.fillText('The moth is free. The clock sings again.', STAGE.width / 2, 300);
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText('Somewhere, Ada smiles.', STAGE.width / 2, 334);
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = '15px Georgia, serif';
    ctx.fillText(`Solved in ${state.moves} clicks · click anywhere to play again`, STAGE.width / 2, 384);
    ctx.textAlign = 'left';
  }

  return {
    resize,
    draw(state, time, hover, hovered, label) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#0d0a10';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
      drawRoom(state, time);
      const moth = mothPosition(state);
      if (state.mothFree && moth.flying) {
        drawMoth(moth.x, moth.y, time, true, 1);
      } else if (state.ended) {
        drawMoth(640, 58 + Math.sin(time * 1.4) * 2, time, true, 1);
      }
      drawHotspotGlow(state, time, hovered);
      drawHud(state);
      drawDialogue(state);
      drawInventory(state);
      drawHoverLabelText(label, hover);
      if (state.ended) drawEnding(state);
    },
  };
}
