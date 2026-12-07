// Pointer and keyboard input: hover glow, cursor words, item selection and
// the clicks themselves. It never changes the world; it asks the world what
// a click means and hands the answer (and its sound) back to main.js.
import { HOTSPOTS, INVENTORY_HEIGHT, MIN_CLICK_DRAG, STAGE, TOBIN } from './config.js';

export const ACTION_TALK = 'talk';
export const ACTION_ACT = 'act';
export const ACTION_DESELECT = 'deselect';
export const ACTION_RESTART = 'restart';

const INVENTORY_TOP = STAGE.height - INVENTORY_HEIGHT;
const SLOT = { x: 24, y: INVENTORY_TOP + 12, w: 120, h: 62, gap: 12 };

/** Where the two inventory slots sit, so the renderer and input agree. */
export function inventorySlotRect(index) {
  return {
    x: SLOT.x + index * (SLOT.w + SLOT.gap),
    y: SLOT.y,
    w: SLOT.w,
    h: SLOT.h,
  };
}

function inRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** The label the cursor shows at a point, or null for plain floor. */
export function hoverLabel(world, x, y) {
  const picked = world.pick(x, y);
  if (picked === 'tobin') return 'Old Tobin — talk';
  if (picked) {
    const spot = HOTSPOTS.find((entry) => entry.id === picked);
    return spot ? `${spot.label} — ${spot.hint}` : null;
  }
  return null;
}

/**
 * Wire the canvas up. `onEvent` receives { kind, ... } for every meaningful
 * click or key; the caller owns the world and the sounds.
 */
export function createInput(canvas, world, onEvent) {
  let hover = { x: -1, y: -1 };
  let downAt = null;

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return { x: -1, y: -1 };
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
      y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
    };
  }

  function refreshCursor() {
    const picked = world.pick(hover.x, hover.y);
    const overSlot = world.state.inventory.some((_, index) => inRect(hover.x, hover.y, inventorySlotRect(index)));
    canvas.style.cursor = picked || overSlot ? 'pointer' : 'default';
  }

  function clickAt(x, y) {
    for (let index = 0; index < world.state.inventory.length; index += 1) {
      if (inRect(x, y, inventorySlotRect(index))) {
        const item = world.state.inventory[index];
        onEvent({ kind: 'select', itemId: item.id });
        return;
      }
    }
    const picked = world.pick(x, y);
    if (picked === 'tobin') onEvent({ kind: ACTION_TALK });
    else if (picked) onEvent({ kind: ACTION_ACT, hotspotId: picked });
    else onEvent({ kind: ACTION_DESELECT });
  }

  canvas.addEventListener('pointermove', (event) => {
    hover = toGameCoords(event);
    refreshCursor();
  });
  canvas.addEventListener('pointerdown', (event) => {
    downAt = toGameCoords(event);
  });
  canvas.addEventListener('pointerup', (event) => {
    if (!downAt) return;
    const up = toGameCoords(event);
    const moved = Math.hypot(up.x - downAt.x, up.y - downAt.y);
    downAt = null;
    if (moved < MIN_CLICK_DRAG) clickAt(up.x, up.y);
  });
  canvas.addEventListener('pointerleave', () => {
    hover = { x: -1, y: -1 };
    canvas.style.cursor = 'default';
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') onEvent({ kind: ACTION_DESELECT });
    else if (event.key === '1' || event.key === '2') {
      const item = world.state.inventory[Number(event.key) - 1];
      if (item) onEvent({ kind: 'select', itemId: item.id });
    } else if (event.key === 'r' || event.key === 'R') {
      onEvent({ kind: ACTION_RESTART });
    } else if (event.key === 'm' || event.key === 'M') {
      onEvent({ kind: 'mute' });
    }
  });

  return {
    /** The current hover point in game coordinates, for the glow and label. */
    get hover() {
      return hover;
    },
    /** Which hotspot (or 'tobin') the pointer rests on, if any. */
    hovered() {
      return world.pick(hover.x, hover.y);
    },
  };
}
